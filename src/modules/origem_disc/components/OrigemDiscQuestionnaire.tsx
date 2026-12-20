import { memoryStore } from '../../database/memoryCloudStore';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';
import {
  ALL_ORIGEM_DISC_QUESTIONS,
  BLOCK_A_QUESTIONS,
  BLOCK_B_QUESTIONS,
  BLOCK_C_QUESTIONS,
  BLOCK_D_QUESTIONS,
  BlockAQuestion,
  BlockBQuestion,
  BlockCQuestion,
  BlockDQuestion,
} from '../data/questions';
import {
  BlockASituationAnswer,
  CustomGuardian,
  DiscFactor,
  GuardianPrimaryChoice,
  OrigemDiscAnswers,
  OrigemDiscDraft,
  RetrievedDiscSummary,
} from '../types';

export interface OrigemDiscQuestionnaireProps {
  participantName: string;
  userId: string;
  discSnapshot: RetrievedDiscSummary;
  onFinish: (payload: {
    answers: OrigemDiscAnswers;
    customGuardians: CustomGuardian[];
  }) => void;
  onProgress?: (answeredCount: number) => void;
  resetKey?: number;
  accentColor?: string;
  disabled?: boolean;
}

const PRIMARY_GUARDIAN_OPTIONS: Array<{
  id: GuardianPrimaryChoice;
  label: string;
  shortLabel: string;
}> = [
  { id: 'pai', label: 'Pai', shortLabel: 'Pai' },
  { id: 'mae', label: 'Mãe', shortLabel: 'Mãe' },
  { id: 'ambos', label: 'Ambos', shortLabel: 'Ambos' },
  { id: 'nenhum', label: 'Nenhum / Não identifico', shortLabel: 'Nenhum' },
  { id: 'nao_lembro', label: 'Não me lembro', shortLabel: 'Não lembro' },
];

const QUICK_RELATIONS = [
  'Avó',
  'Avô',
  'Padrasto',
  'Madrasta',
  'Tio(a)',
  'Irmão(ã)',
  'Cuidador(a)',
];

const BLOCK_BADGES: Record<'A' | 'B' | 'C' | 'D', { label: string; color: string }> = {
  A: { label: 'Bloco A · Referências Familiares (até 18 anos)', color: '#6366F1' },
  B: { label: 'Bloco B · Reações na Infância e Adolescência', color: '#F59E0B' },
  C: { label: 'Bloco C · Comportamento Atual', color: '#10B981' },
  D: { label: 'Bloco D · Percepção Consciente das Influências', color: '#06B6D4' },
};

function makeEmptyAnswers(): OrigemDiscAnswers {
  return {
    blockA: {},
    blockB: {},
    blockC: {},
    blockD: {},
  };
}

function getDraftStorageKey(userId: string): string {
  return `comet_origem_disc_draft_v1_${userId || 'anon'}`;
}

export function clearOrigemDiscDraft(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    memoryStore.removeItem(getDraftStorageKey(userId));
  } catch {
    // ignore storage quota errors
  }
}

function isBlockAQuestionComplete(
  q: BlockAQuestion,
  ans?: BlockASituationAnswer
): boolean {
  if (!ans || !ans.byFactor) return false;
  return q.alternatives.every((alt) => Boolean(ans.byFactor[alt.factor]?.primary));
}

function isBlockDQuestionComplete(
  q: BlockDQuestion,
  answers: OrigemDiscAnswers
): boolean {
  const entry = answers.blockD[q.id];
  return Boolean(entry && entry.selectedOptionIds.length > 0);
}

export const OrigemDiscQuestionnaire: React.FC<OrigemDiscQuestionnaireProps> = ({
  participantName,
  userId,
  discSnapshot,
  onFinish,
  onProgress,
  resetKey = 0,
  accentColor = '#6366F1',
  disabled = false,
}) => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [answers, setAnswers] = useState<OrigemDiscAnswers>(makeEmptyAnswers);
  const [customGuardians, setCustomGuardians] = useState<CustomGuardian[]>([]);
  const [showOtherGuardianForm, setShowOtherGuardianForm] = useState<boolean>(false);
  const [newGuardianLabel, setNewGuardianLabel] = useState<string>('');
  const [newGuardianRelation, setNewGuardianRelation] = useState<string>('Avó');
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [draftRestoredNotice, setDraftRestoredNotice] = useState<boolean>(false);
  const [isFinishing, setIsFinishing] = useState<boolean>(false);

  const advanceTimerRef = useRef<number | null>(null);
  const hasLoadedDraftRef = useRef<boolean>(false);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  // Carrega rascunho existente apenas na montagem inicial
  useEffect(() => {
    if (hasLoadedDraftRef.current || typeof window === 'undefined') return;
    hasLoadedDraftRef.current = true;
    try {
      const raw = memoryStore.getItem(getDraftStorageKey(userId));
      if (!raw) return;
      const parsed = JSON.parse(raw) as OrigemDiscDraft;
      if (parsed && parsed.discRecordId === discSnapshot.recordId && parsed.answers) {
        setAnswers({
          blockA: parsed.answers.blockA || {},
          blockB: parsed.answers.blockB || {},
          blockC: parsed.answers.blockC || {},
          blockD: parsed.answers.blockD || {},
        });
        setCustomGuardians(Array.isArray(parsed.customGuardians) ? parsed.customGuardians : []);
        const restoredIdx = Math.min(
          ALL_ORIGEM_DISC_QUESTIONS.length - 1,
          Math.max(0, parsed.currentQuestionIndex || 0)
        );
        setCurrentIdx(restoredIdx);
        setVisitedIndices(new Set(Array.from({ length: restoredIdx + 1 }, (_, i) => i)));
        setDraftRestoredNotice(true);
      }
    } catch {
      // ignore corrupted draft
    }
  }, [userId, discSnapshot.recordId]);

  // Reset explícito quando resetKey muda (>0)
  const prevResetKeyRef = useRef<number>(resetKey);
  useEffect(() => {
    if (prevResetKeyRef.current === resetKey) return;
    prevResetKeyRef.current = resetKey;
    clearAdvanceTimer();
    clearOrigemDiscDraft(userId);
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    setAnswers(makeEmptyAnswers());
    setCustomGuardians([]);
    setValidationNotice(null);
    setShowReviewModal(false);
    setDraftRestoredNotice(false);
    setIsFinishing(false);
    onProgress?.(0);
  }, [resetKey, userId]);

  const totalQuestions = ALL_ORIGEM_DISC_QUESTIONS.length; // 32
  const currentQ = ALL_ORIGEM_DISC_QUESTIONS[currentIdx];

  const completionByIndex = useMemo(() => {
    return ALL_ORIGEM_DISC_QUESTIONS.map((q) => {
      if (q.block === 'A') return isBlockAQuestionComplete(q, answers.blockA[q.id]);
      if (q.block === 'B') return Boolean(answers.blockB[q.id]);
      if (q.block === 'C') return Boolean(answers.blockC[q.id]);
      return isBlockDQuestionComplete(q, answers);
    });
  }, [answers]);

  const answeredCount = useMemo(
    () => completionByIndex.filter(Boolean).length,
    [completionByIndex]
  );

  // Notifica progresso + salva rascunho automático
  useEffect(() => {
    onProgress?.(answeredCount);
    if (typeof window === 'undefined') return;
    try {
      const draft: OrigemDiscDraft = {
        userId,
        discRecordId: discSnapshot.recordId,
        currentQuestionIndex: currentIdx,
        customGuardians,
        answers,
        updatedAt: new Date().toISOString(),
      };
      memoryStore.setItem(getDraftStorageKey(userId), JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [answeredCount, answers, customGuardians, currentIdx, userId, discSnapshot.recordId]);

  const blockStats = useMemo(() => {
    const aDone = BLOCK_A_QUESTIONS.filter((q) =>
      isBlockAQuestionComplete(q, answers.blockA[q.id])
    ).length;
    const bDone = BLOCK_B_QUESTIONS.filter((q) => Boolean(answers.blockB[q.id])).length;
    const cDone = BLOCK_C_QUESTIONS.filter((q) => Boolean(answers.blockC[q.id])).length;
    const dDone = BLOCK_D_QUESTIONS.filter((q) =>
      isBlockDQuestionComplete(q, answers)
    ).length;
    return {
      A: { done: aDone, total: BLOCK_A_QUESTIONS.length },
      B: { done: bDone, total: BLOCK_B_QUESTIONS.length },
      C: { done: cDone, total: BLOCK_C_QUESTIONS.length },
      D: { done: dDone, total: BLOCK_D_QUESTIONS.length },
    };
  }, [answers]);

  const navigateTo = (nextIdx: number) => {
    clearAdvanceTimer();
    const clamped = Math.max(0, Math.min(totalQuestions - 1, nextIdx));
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentIdx, clamped);
      updated.add(clamped);
      return updated;
    });
    setCurrentIdx(clamped);
    setValidationNotice(null);
  };

  // Handlers Bloco A (independente por alternativa — sem distribuição forçada)
  const handleSelectBlockAPrimary = (
    questionId: string,
    factor: DiscFactor,
    choice: GuardianPrimaryChoice
  ) => {
    if (isFinishing) return;
    setValidationNotice(null);
    setDraftRestoredNotice(false);
    setAnswers((prev) => {
      const prevQuestion = prev.blockA[questionId]?.byFactor || {};
      const prevAlt = prevQuestion[factor] || { primary: choice, otherGuardianIds: [] };
      return {
        ...prev,
        blockA: {
          ...prev.blockA,
          [questionId]: {
            byFactor: {
              ...prevQuestion,
              [factor]: {
                primary: choice,
                otherGuardianIds: choice === 'nao_lembro' ? [] : prevAlt.otherGuardianIds || [],
              },
            },
          },
        },
      };
    });
  };

  const handleToggleOtherGuardianOnAlt = (
    questionId: string,
    factor: DiscFactor,
    guardianId: string
  ) => {
    if (isFinishing) return;
    setValidationNotice(null);
    setAnswers((prev) => {
      const prevQuestion = prev.blockA[questionId]?.byFactor || {};
      const prevAlt = prevQuestion[factor] || {
        primary: 'nenhum' as GuardianPrimaryChoice,
        otherGuardianIds: [],
      };
      if (prevAlt.primary === 'nao_lembro') return prev;
      const existing = prevAlt.otherGuardianIds || [];
      const nextIds = existing.includes(guardianId)
        ? existing.filter((id) => id !== guardianId)
        : [...existing, guardianId];
      return {
        ...prev,
        blockA: {
          ...prev.blockA,
          [questionId]: {
            byFactor: {
              ...prevQuestion,
              [factor]: {
                ...prevAlt,
                otherGuardianIds: nextIds,
              },
            },
          },
        },
      };
    });
  };

  const handleAddCustomGuardian = () => {
    const label = newGuardianLabel.trim();
    const relation = newGuardianRelation.trim() || 'Responsável';
    if (!label) return;
    const id = `other_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setCustomGuardians((prev) => [...prev, { id, label, relation }]);
    setNewGuardianLabel('');
    setShowOtherGuardianForm(false);
  };

  const handleRemoveCustomGuardian = (guardianId: string) => {
    setCustomGuardians((prev) => prev.filter((g) => g.id !== guardianId));
    setAnswers((prev) => {
      const nextBlockA = { ...prev.blockA };
      Object.keys(nextBlockA).forEach((qId) => {
        const byFactor = { ...nextBlockA[qId].byFactor };
        (Object.keys(byFactor) as DiscFactor[]).forEach((f) => {
          const item = byFactor[f];
          if (item && item.otherGuardianIds.includes(guardianId)) {
            byFactor[f] = {
              ...item,
              otherGuardianIds: item.otherGuardianIds.filter((id) => id !== guardianId),
            };
          }
        });
        nextBlockA[qId] = { byFactor };
      });
      return { ...prev, blockA: nextBlockA };
    });
  };

  // Handlers Bloco B e C
  const handleSelectBlockB = (questionId: string, val: DiscFactor | 'nao_lembro') => {
    if (isFinishing) return;
    clearAdvanceTimer();
    setValidationNotice(null);
    setDraftRestoredNotice(false);
    setAnswers((prev) => ({
      ...prev,
      blockB: { ...prev.blockB, [questionId]: val },
    }));
    if (currentIdx < totalQuestions - 1) {
      const target = currentIdx + 1;
      advanceTimerRef.current = window.setTimeout(() => navigateTo(target), 200);
    }
  };

  const handleSelectBlockC = (questionId: string, val: DiscFactor) => {
    if (isFinishing) return;
    clearAdvanceTimer();
    setValidationNotice(null);
    setDraftRestoredNotice(false);
    setAnswers((prev) => ({
      ...prev,
      blockC: { ...prev.blockC, [questionId]: val },
    }));
    if (currentIdx < totalQuestions - 1) {
      const target = currentIdx + 1;
      advanceTimerRef.current = window.setTimeout(() => navigateTo(target), 200);
    }
  };

  // Handlers Bloco D (múltipla escolha + observação opcional)
  const handleToggleBlockDOption = (q: BlockDQuestion, optionId: string) => {
    if (isFinishing) return;
    setValidationNotice(null);
    setDraftRestoredNotice(false);
    const clickedOpt = q.options.find((o) => o.id === optionId);
    if (!clickedOpt) return;

    setAnswers((prev) => {
      const currentEntry = prev.blockD[q.id] || { selectedOptionIds: [], note: '' };
      const existing = currentEntry.selectedOptionIds;
      const neutralIds = q.options.filter((o) => o.isNeutral).map((o) => o.id);

      let nextSelected: string[];
      if (existing.includes(optionId)) {
        nextSelected = existing.filter((id) => id !== optionId);
      } else if (clickedOpt.isNeutral) {
        nextSelected = [optionId];
      } else {
        nextSelected = [...existing.filter((id) => !neutralIds.includes(id)), optionId];
      }

      return {
        ...prev,
        blockD: {
          ...prev.blockD,
          [q.id]: {
            ...currentEntry,
            selectedOptionIds: nextSelected,
          },
        },
      };
    });
  };

  const handleBlockDNoteChange = (questionId: string, note: string) => {
    setAnswers((prev) => {
      const currentEntry = prev.blockD[questionId] || { selectedOptionIds: [], note: '' };
      return {
        ...prev,
        blockD: {
          ...prev.blockD,
          [questionId]: {
            ...currentEntry,
            note,
          },
        },
      };
    });
  };

  const firstMissingIdx = completionByIndex.findIndex((done) => !done);
  const missingIndices = completionByIndex
    .map((done, idx) => (done ? -1 : idx))
    .filter((idx) => idx !== -1);

  const handleRequestFinish = () => {
    if (disabled || isFinishing) return;
    if (firstMissingIdx !== -1) {
      setShowReviewModal(true);
      setValidationNotice(
        `Ainda ${
          missingIndices.length === 1
            ? 'falta 1 questão incompleta'
            : `faltam ${missingIndices.length} questões incompletas`
        }. Complete-as antes de gerar o relatório.`
      );
      return;
    }
    setShowReviewModal(true);
  };

  const handleConfirmFinish = () => {
    if (firstMissingIdx !== -1) {
      setShowReviewModal(false);
      navigateTo(firstMissingIdx);
      return;
    }
    setShowReviewModal(false);
    setIsFinishing(true);
    clearOrigemDiscDraft(userId);
    window.setTimeout(() => {
      setIsFinishing(false);
      onFinish({ answers, customGuardians });
    }, 150);
  };

  const questionStatuses = buildQuestionStatuses(
    totalQuestions,
    currentIdx,
    visitedIndices,
    (idx) => completionByIndex[idx]
  );

  const blockMeta = BLOCK_BADGES[currentQ.block];
  const isCurrentComplete = completionByIndex[currentIdx];

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => navigateTo(currentIdx - 1)}
        disabled={currentIdx === 0 || isFinishing}
        className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Anterior</span>
      </button>

      <div className="hidden sm:flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        <span>A: {blockStats.A.done}/12</span>
        <span>·</span>
        <span>B: {blockStats.B.done}/8</span>
        <span>·</span>
        <span>C: {blockStats.C.done}/8</span>
        <span>·</span>
        <span>D: {blockStats.D.done}/4</span>
      </div>

      {currentIdx < totalQuestions - 1 ? (
        <button
          type="button"
          onClick={() => navigateTo(currentIdx + 1)}
          className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-colors shadow-sm cursor-pointer"
        >
          <span>{isCurrentComplete ? 'Próxima' : 'Pular / Próxima'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleRequestFinish}
          disabled={isFinishing}
          className={`inline-flex items-center gap-2 px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold text-white transition-all shadow-md cursor-pointer ${
            answeredCount === totalQuestions
              ? 'bg-emerald-600 hover:bg-emerald-500'
              : 'bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Revisar e Finalizar</span>
        </button>
      )}
    </div>
  );

  // ── RENDERIZADORES ESPECÍFICOS POR BLOCO (ZERO EXPOSIÇÃO DE CÓDIGOS D/I/S/C) ──
  const renderBlockA = (q: BlockAQuestion) => {
    const qAns = answers.blockA[q.id]?.byFactor || {};
    const answeredAlts = q.alternatives.filter((a) => Boolean(qAns[a.factor]?.primary)).length;

    return (
      <div className="space-y-4">
        {/* Gerenciador opcional de Outros Responsáveis */}
        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              <UserPlus className="w-3.5 h-3.5 text-indigo-500" />
              <span>Outros responsáveis na sua criação até os 18 anos (opcional)</span>
            </div>
            <button
              type="button"
              onClick={() => setShowOtherGuardianForm((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>{showOtherGuardianForm ? 'Fechar' : 'Adicionar responsável'}</span>
            </button>
          </div>

          {customGuardians.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {customGuardians.map((g) => (
                <span
                  key={g.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                >
                  <span>
                    {g.label} <span className="text-slate-400">({g.relation})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomGuardian(g.id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                    title="Remover responsável"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {showOtherGuardianForm && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_RELATIONS.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => setNewGuardianRelation(rel)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                      newGuardianRelation === rel
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {rel}
                  </button>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newGuardianLabel}
                  onChange={(e) => setNewGuardianLabel(e.target.value)}
                  placeholder="Nome ou apelido (ex.: Avó Lúcia, Padrasto Carlos)"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={newGuardianRelation}
                  onChange={(e) => setNewGuardianRelation(e.target.value)}
                  placeholder="Vínculo (ex.: Avó materna)"
                  className="sm:w-44 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddCustomGuardian}
                  disabled={!newGuardianLabel.trim()}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Status das 4 alternativas */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Avalie cada alternativa de forma <strong>independente</strong> (não há limite de escolhas).
          </span>
          <span
            className={`font-mono font-bold px-2 py-0.5 rounded-md ${
              answeredAlts === 4
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {answeredAlts}/4 alternativas
          </span>
        </div>

        <div className="space-y-3">
          {q.alternatives.map((alt, idx) => {
            const currentAlt = qAns[alt.factor];
            const selectedPrimary = currentAlt?.primary;
            const selectedOthers = currentAlt?.otherGuardianIds || [];

            return (
              <div
                key={alt.factor}
                className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-2.5 ${
                  selectedPrimary
                    ? 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50/30 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                    {alt.text}
                  </p>
                </div>

                {/* Botões independentes: Pai | Mãe | Ambos | Nenhum | Não lembro */}
                <div className="flex flex-wrap gap-1.5 pl-0 sm:pl-8">
                  {PRIMARY_GUARDIAN_OPTIONS.map((opt) => {
                    const isActive = selectedPrimary === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectBlockAPrimary(q.id, alt.factor, opt.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer inline-flex items-center gap-1 ${
                          isActive
                            ? opt.id === 'nao_lembro'
                              ? 'bg-slate-700 text-white border-slate-700 dark:bg-slate-200 dark:text-slate-900'
                              : opt.id === 'nenhum'
                              ? 'bg-slate-600 text-white border-slate-600'
                              : 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-white dark:bg-slate-950/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-500'
                        }`}
                      >
                        {isActive && <Check className="w-3 h-3" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Seleção opcional de outros responsáveis para esta alternativa */}
                {customGuardians.length > 0 && selectedPrimary !== 'nao_lembro' && (
                  <div className="flex flex-wrap items-center gap-1.5 pl-0 sm:pl-8 pt-1 border-t border-slate-200/60 dark:border-slate-800/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                      Também observado em:
                    </span>
                    {customGuardians.map((g) => {
                      const isOtherActive = selectedOthers.includes(g.id);
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => handleToggleOtherGuardianOnAlt(q.id, alt.factor, g.id)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                            isOtherActive
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                          }`}
                        >
                          {g.label} ({g.relation})
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderBlockB = (q: BlockBQuestion) => {
    const selected = answers.blockB[q.id];
    const letters = ['A', 'B', 'C', 'D'];
    return (
      <div className="space-y-2.5">
        {q.alternatives.map((alt, idx) => {
          const isSelected = selected === alt.factor;
          return (
            <button
              key={alt.factor}
              type="button"
              onClick={() => handleSelectBlockB(q.id, alt.factor)}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                isSelected
                  ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-950/30 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-amber-400 dark:hover:border-amber-600'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                  isSelected
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {letters[idx]}
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed flex-1">
                {alt.text}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handleSelectBlockB(q.id, 'nao_lembro')}
          className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center gap-3 cursor-pointer ${
            selected === 'nao_lembro'
              ? 'border-slate-700 dark:border-slate-300 bg-slate-200/70 dark:bg-slate-800'
              : 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/30 hover:border-slate-400'
          }`}
        >
          <span className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-black flex items-center justify-center shrink-0">
            ?
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
            Não me lembro com clareza dessa fase
          </span>
        </button>
      </div>
    );
  };

  const renderBlockC = (q: BlockCQuestion) => {
    const selected = answers.blockC[q.id];
    const letters = ['A', 'B', 'C', 'D'];
    return (
      <div className="space-y-2.5">
        {q.alternatives.map((alt, idx) => {
          const isSelected = selected === alt.factor;
          return (
            <button
              key={alt.factor}
              type="button"
              onClick={() => handleSelectBlockC(q.id, alt.factor)}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-950/30 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-emerald-400 dark:hover:border-emerald-600'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                  isSelected
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {letters[idx]}
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed flex-1">
                {alt.text}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderBlockD = (q: BlockDQuestion) => {
    const entry = answers.blockD[q.id] || { selectedOptionIds: [], note: '' };
    return (
      <div className="space-y-4">
        <p className="text-xs text-slate-500 dark:text-slate-400">{q.helperText}</p>
        <div className="space-y-2.5">
          {q.options.map((opt) => {
            const isChecked = entry.selectedOptionIds.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleToggleBlockDOption(q, opt.id)}
                className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                  isChecked
                    ? opt.isNeutral
                      ? 'border-slate-600 bg-slate-100 dark:bg-slate-800/80'
                      : 'border-cyan-500 bg-cyan-500/10 dark:bg-cyan-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-cyan-400 dark:hover:border-cyan-600'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    isChecked
                      ? opt.isNeutral
                        ? 'bg-slate-700 border-slate-700 text-white'
                        : 'bg-cyan-600 border-cyan-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
                <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed flex-1">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        {q.allowNote && (
          <div className="space-y-1.5 pt-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Observação complementar opcional
            </label>
            <textarea
              rows={2}
              value={entry.note || ''}
              onChange={(e) => handleBlockDNoteChange(q.id, e.target.value)}
              placeholder={q.notePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <QuestionnaireShell
        title="ORIGEM DISC · Influências Familiares & Formação"
        subtitle="INVESTIGAÇÃO EXPLORATÓRIA SOBRE REFERÊNCIAS FAMILIARES E FORMAÇÃO COMPORTAMENTAL"
        currentIndex={currentIdx + 1}
        totalItems={totalQuestions}
        categoryTag={blockMeta.label}
        participantName={participantName}
        accentColor={accentColor}
        questionStatuses={questionStatuses}
        onJumpToQuestion={(idx) => navigateTo(idx)}
        footerNav={footerNav}
      >
        {draftRestoredNotice && (
          <div className="p-2.5 sm:p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-200 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              Progresso salvo anteriormente restaurado automaticamente ({answeredCount}/32 concluídas).
            </span>
            <button
              type="button"
              onClick={() => setDraftRestoredNotice(false)}
              className="text-[11px] font-bold underline cursor-pointer"
            >
              Ok
            </button>
          </div>
        )}

        {validationNotice && (
          <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{validationNotice}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-xs font-black uppercase tracking-wider"
              style={{ color: blockMeta.color }}
            >
              Questão {currentIdx + 1} de {totalQuestions} · {currentQ.context}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              DISC vinculado: {discSnapshot.blendKey} (somente leitura)
            </span>
          </div>
          <h2 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            {currentQ.prompt}
          </h2>
        </div>

        {currentQ.block === 'A' && renderBlockA(currentQ)}
        {currentQ.block === 'B' && renderBlockB(currentQ)}
        {currentQ.block === 'C' && renderBlockC(currentQ)}
        {currentQ.block === 'D' && renderBlockD(currentQ)}
      </QuestionnaireShell>

      {/* Modal de Revisão e Confirmação antes de gerar o relatório */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Revisão antes de gerar o relatório
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Confira o preenchimento dos 4 blocos investigativos do ORIGEM DISC.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ['A', 'Referências Familiares'],
                  ['B', 'Reações Históricas'],
                  ['C', 'Comportamento Atual'],
                  ['D', 'Percepção Consciente'],
                ] as const
              ).map(([bKey, label]) => {
                const st = blockStats[bKey];
                const complete = st.done === st.total;
                return (
                  <div
                    key={bKey}
                    className={`p-3 rounded-xl border ${
                      complete
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20'
                        : 'border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20'
                    }`}
                  >
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Bloco {bKey}
                    </div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {label}
                    </div>
                    <div className="text-sm font-black font-mono tabular-nums mt-1 text-slate-900 dark:text-white">
                      {st.done} / {st.total}
                    </div>
                  </div>
                );
              })}
            </div>

            {missingIndices.length > 0 ? (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                  Existem {missingIndices.length} questões pendentes. Clique para ir direto à primeira pendente:
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {missingIndices.map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setShowReviewModal(false);
                        navigateTo(idx);
                      }}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-[11px] font-bold text-amber-700 dark:text-amber-300 cursor-pointer"
                    >
                      Q{idx + 1} ({ALL_ORIGEM_DISC_QUESTIONS[idx].id})
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
                Todas as 32 questões foram respondidas. Ao confirmar, o sistema processará os blocos separadamente e integrará seu DISC ({discSnapshot.blendKey}) em modo somente leitura.
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Voltar e Revisar
              </button>
              {missingIndices.length === 0 && (
                <button
                  type="button"
                  onClick={handleConfirmFinish}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-md cursor-pointer inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar e Gerar Relatório</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrigemDiscQuestionnaire;
