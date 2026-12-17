import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Palette,
  Layers,
} from 'lucide-react';
import { Temperament, Scores, ClienteData } from './types';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';
import {
  TYPIX_DISCOVERY_QUESTIONS,
  ChromaticOptionValue,
  TypixDiscoveryResult,
  scoreTypixDiscovery,
} from '../typixDiscoveryData';

type QuestionOption = { text: string; temperament: Temperament };
type Question = QuestionOption[];

const questions: Question[] = [
  // --- FORÇAS ---
  [
    { text: 'Animado', temperament: 'sanguineo' },
    { text: 'Aventureiro', temperament: 'colerico' },
    { text: 'Analítico', temperament: 'melancolico' },
    { text: 'Adaptável', temperament: 'fleumatico' },
  ],
  [
    { text: 'Brincalhão', temperament: 'sanguineo' },
    { text: 'Persuasivo', temperament: 'colerico' },
    { text: 'Persistente', temperament: 'melancolico' },
    { text: 'Sereno', temperament: 'fleumatico' },
  ],
  [
    { text: 'Sociável', temperament: 'sanguineo' },
    { text: 'Energético', temperament: 'colerico' },
    { text: 'Abnegado', temperament: 'melancolico' },
    { text: 'Submisso', temperament: 'fleumatico' },
  ],
  [
    { text: 'Convincente', temperament: 'sanguineo' },
    { text: 'Competitivo', temperament: 'colerico' },
    { text: 'Atencioso', temperament: 'melancolico' },
    { text: 'Controlado', temperament: 'fleumatico' },
  ],
  [
    { text: 'Tranquilo', temperament: 'sanguineo' },
    { text: 'Habilidoso', temperament: 'colerico' },
    { text: 'Respeitoso', temperament: 'melancolico' },
    { text: 'Reservado', temperament: 'fleumatico' },
  ],
  [
    { text: 'Espirituoso', temperament: 'sanguineo' },
    { text: 'Autossuficiente', temperament: 'colerico' },
    { text: 'Sensível', temperament: 'melancolico' },
    { text: 'Satisfeito', temperament: 'fleumatico' },
  ],
  [
    { text: 'Estimulador', temperament: 'sanguineo' },
    { text: 'Positivo', temperament: 'colerico' },
    { text: 'Planejador', temperament: 'melancolico' },
    { text: 'Paciente', temperament: 'fleumatico' },
  ],
  [
    { text: 'Espontâneo', temperament: 'sanguineo' },
    { text: 'Seguro', temperament: 'colerico' },
    { text: 'Organizado', temperament: 'melancolico' },
    { text: 'Tímido', temperament: 'fleumatico' },
  ],
  [
    { text: 'Otimista', temperament: 'sanguineo' },
    { text: 'Franco', temperament: 'colerico' },
    { text: 'Ordeiro', temperament: 'melancolico' },
    { text: 'Serviçal', temperament: 'fleumatico' },
  ],
  [
    { text: 'Engraçado', temperament: 'sanguineo' },
    { text: 'Vigoroso', temperament: 'colerico' },
    { text: 'Fiel', temperament: 'melancolico' },
    { text: 'Amigável', temperament: 'fleumatico' },
  ],
  [
    { text: 'Encantador', temperament: 'sanguineo' },
    { text: 'Audacioso', temperament: 'colerico' },
    { text: 'Minucioso', temperament: 'melancolico' },
    { text: 'Diplomático', temperament: 'fleumatico' },
  ],
  [
    { text: 'Alegre', temperament: 'sanguineo' },
    { text: 'Confiante', temperament: 'colerico' },
    { text: 'Culto', temperament: 'melancolico' },
    { text: 'Consistente', temperament: 'fleumatico' },
  ],
  [
    { text: 'Inspirado', temperament: 'sanguineo' },
    { text: 'Independente', temperament: 'colerico' },
    { text: 'Idealista', temperament: 'melancolico' },
    { text: 'Inofensivo', temperament: 'fleumatico' },
  ],
  [
    { text: 'Demonstrativo', temperament: 'sanguineo' },
    { text: 'Decidido', temperament: 'colerico' },
    { text: 'Profundo', temperament: 'melancolico' },
    { text: 'Irônico', temperament: 'fleumatico' },
  ],
  [
    { text: 'Desembaraçado', temperament: 'sanguineo' },
    { text: 'Ativo', temperament: 'colerico' },
    { text: 'Musical', temperament: 'melancolico' },
    { text: 'Mediador', temperament: 'fleumatico' },
  ],
  [
    { text: 'Conversador', temperament: 'sanguineo' },
    { text: 'Tenaz', temperament: 'colerico' },
    { text: 'Pensativo', temperament: 'melancolico' },
    { text: 'Tolerante', temperament: 'fleumatico' },
  ],
  [
    { text: 'Vivo', temperament: 'sanguineo' },
    { text: 'Líder', temperament: 'colerico' },
    { text: 'Leal', temperament: 'melancolico' },
    { text: 'Ouvinte', temperament: 'fleumatico' },
  ],
  [
    { text: 'Atraente', temperament: 'sanguineo' },
    { text: 'Chefe', temperament: 'colerico' },
    { text: 'Detalhista', temperament: 'melancolico' },
    { text: 'Contente', temperament: 'fleumatico' },
  ],
  [
    { text: 'Popular', temperament: 'sanguineo' },
    { text: 'Produtivo', temperament: 'colerico' },
    { text: 'Perfeccionista', temperament: 'melancolico' },
    { text: 'Agradável', temperament: 'fleumatico' },
  ],
  [
    { text: 'Vivaz', temperament: 'sanguineo' },
    { text: 'Valente', temperament: 'colerico' },
    { text: 'Comportado', temperament: 'melancolico' },
    { text: 'Equilibrado', temperament: 'fleumatico' },
  ],
  // --- FRAQUEZAS ---
  [
    { text: 'Metido', temperament: 'sanguineo' },
    { text: 'Mandão', temperament: 'colerico' },
    { text: 'Acanhado', temperament: 'melancolico' },
    { text: 'Vazio', temperament: 'fleumatico' },
  ],
  [
    { text: 'Indisciplinado', temperament: 'sanguineo' },
    { text: 'Insensível', temperament: 'colerico' },
    { text: 'Rancoroso', temperament: 'melancolico' },
    { text: 'Desinteressado', temperament: 'fleumatico' },
  ],
  [
    { text: 'Repetitivo', temperament: 'sanguineo' },
    { text: 'Inflexível', temperament: 'colerico' },
    { text: 'Ressentido', temperament: 'melancolico' },
    { text: 'Relutante', temperament: 'fleumatico' },
  ],
  [
    { text: 'Esquecido', temperament: 'sanguineo' },
    { text: 'Franco', temperament: 'colerico' },
    { text: 'Complicado', temperament: 'melancolico' },
    { text: 'Medroso', temperament: 'fleumatico' },
  ],
  [
    { text: 'Inoportuno', temperament: 'sanguineo' },
    { text: 'Impaciente', temperament: 'colerico' },
    { text: 'Inseguro', temperament: 'melancolico' },
    { text: 'Indeciso', temperament: 'fleumatico' },
  ],
  [
    { text: 'Imprevisível', temperament: 'sanguineo' },
    { text: 'Frio', temperament: 'colerico' },
    { text: 'Impopular', temperament: 'melancolico' },
    { text: 'Desligado', temperament: 'fleumatico' },
  ],
  [
    { text: 'Casual', temperament: 'sanguineo' },
    { text: 'Teimoso', temperament: 'colerico' },
    { text: 'Insatisfeito', temperament: 'melancolico' },
    { text: 'Hesitante', temperament: 'fleumatico' },
  ],
  [
    { text: 'Permissivo', temperament: 'sanguineo' },
    { text: 'Orgulhoso', temperament: 'colerico' },
    { text: 'Pessimista', temperament: 'melancolico' },
    { text: 'Simples', temperament: 'fleumatico' },
  ],
  [
    { text: 'Esquentado', temperament: 'sanguineo' },
    { text: 'Combativo', temperament: 'colerico' },
    { text: 'Alienado', temperament: 'melancolico' },
    { text: 'Incerto', temperament: 'fleumatico' },
  ],
  [
    { text: 'Ingênuo', temperament: 'sanguineo' },
    { text: 'Corajoso', temperament: 'colerico' },
    { text: 'Negativo', temperament: 'melancolico' },
    { text: 'Indiferente', temperament: 'fleumatico' },
  ],
  [
    { text: 'Egoísta', temperament: 'sanguineo' },
    { text: 'Workaholic', temperament: 'colerico' },
    { text: 'Retraído', temperament: 'melancolico' },
    { text: 'Preocupado', temperament: 'fleumatico' },
  ],
  [
    { text: 'Tagarela', temperament: 'sanguineo' },
    { text: 'Indelicado', temperament: 'colerico' },
    { text: 'Sensível demais', temperament: 'melancolico' },
    { text: 'Tímido', temperament: 'fleumatico' },
  ],
  [
    { text: 'Desorganizado', temperament: 'sanguineo' },
    { text: 'Imperioso', temperament: 'colerico' },
    { text: 'Deprimido', temperament: 'melancolico' },
    { text: 'Confuso', temperament: 'fleumatico' },
  ],
  [
    { text: 'Inconstante', temperament: 'sanguineo' },
    { text: 'Birrento', temperament: 'colerico' },
    { text: 'Introvertido', temperament: 'melancolico' },
    { text: 'Ansioso', temperament: 'fleumatico' },
  ],
  [
    { text: 'Desordenado', temperament: 'sanguineo' },
    { text: 'Intolerante', temperament: 'colerico' },
    { text: 'Triste', temperament: 'melancolico' },
    { text: 'Resmungão', temperament: 'fleumatico' },
  ],
  [
    { text: 'Convencido', temperament: 'sanguineo' },
    { text: 'Manipulador', temperament: 'colerico' },
    { text: 'Cético', temperament: 'melancolico' },
    { text: 'Lento', temperament: 'fleumatico' },
  ],
  [
    { text: 'Barulhento', temperament: 'sanguineo' },
    { text: 'Obstinado', temperament: 'colerico' },
    { text: 'Desconfiado', temperament: 'melancolico' },
    { text: 'Preguiçoso', temperament: 'fleumatico' },
  ],
  [
    { text: 'Distraído', temperament: 'sanguineo' },
    { text: 'Tirânico', temperament: 'colerico' },
    { text: 'Vingativo', temperament: 'melancolico' },
    { text: 'Vagaroso', temperament: 'fleumatico' },
  ],
  [
    { text: 'Agitado', temperament: 'sanguineo' },
    { text: 'Imprudente', temperament: 'colerico' },
    { text: 'Crítico', temperament: 'melancolico' },
    { text: 'Relutante', temperament: 'fleumatico' },
  ],
  [
    { text: 'Instável', temperament: 'sanguineo' },
    { text: 'Astuto', temperament: 'colerico' },
    { text: 'Solitário', temperament: 'melancolico' },
    { text: 'Acomodado', temperament: 'fleumatico' },
  ],
];

export interface TesteDeTemperamentoPageProps {
  cliente: ClienteData;
  onFinish: (scores: Scores, typixResult: TypixDiscoveryResult) => void;
  onProgress?: (answeredCount: number) => void;
  resetKey?: number;
  accentColor?: string;
  disabled?: boolean;
}

const TesteDeTemperamentoPage: FC<TesteDeTemperamentoPageProps> = ({
  cliente,
  onFinish,
  onProgress,
  resetKey = 0,
  accentColor = '#10B981',
  disabled = false,
}) => {
  // Etapa 1: 40 blocos 4 Temperamentos | Etapa 2: 50 questões Typix Discovery
  const [stage, setStage] = useState<1 | 2>(1);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [answers, setAnswers] = useState<Record<number, Temperament>>({});

  const [typixIndex, setTypixIndex] = useState(0);
  const [typixVisitedIndices, setTypixVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [typixAnswers, setTypixAnswers] = useState<Record<number, ChromaticOptionValue>>({});

  const [isFinishing, setIsFinishing] = useState(false);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  useEffect(() => {
    clearAdvanceTimer();
    setStage(1);
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setAnswers({});
    setTypixIndex(0);
    setTypixVisitedIndices(new Set([0]));
    setTypixAnswers({});
    setIsFinishing(false);
    setValidationNotice(null);
    onProgress?.(0);
  }, [resetKey]);

  const shuffle = <T,>(arr: readonly T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const randomizedQuestions = useMemo(() => {
    return shuffle(questions).map((q) => shuffle(q));
  }, [resetKey]);

  const randomizedTypixQuestions = useMemo(() => {
    return TYPIX_DISCOVERY_QUESTIONS.map((q) => ({
      ...q,
      options: shuffle(q.options),
    }));
  }, [resetKey]);

  const reportCombinedProgress = (
    nextS1: Record<number, Temperament>,
    nextS2: Record<number, ChromaticOptionValue>
  ) => {
    onProgress?.(Object.keys(nextS1).length + Object.keys(nextS2).length);
  };

  const navigateStage1 = (nextIdx: number) => {
    clearAdvanceTimer();
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentQuestionIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentQuestionIndex(nextIdx);
  };

  const navigateStage2 = (nextIdx: number) => {
    clearAdvanceTimer();
    setTypixVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, typixIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setTypixIndex(nextIdx);
  };

  const handleAdvanceToStage2 = (ansMap: Record<number, Temperament>) => {
    const total = randomizedQuestions.length;
    let firstMissing = -1;
    let missingCount = 0;
    for (let i = 0; i < total; i++) {
      if (!ansMap[i]) {
        if (firstMissing === -1) firstMissing = i;
        missingCount++;
      }
    }
    if (firstMissing !== -1) {
      setValidationNotice(
        `Na Etapa 1, ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissing + 1}.`
      );
      navigateStage1(firstMissing);
      return;
    }

    clearAdvanceTimer();
    setValidationNotice(null);
    setStage(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishAllWithValidation = (
    s1Answers: Record<number, Temperament>,
    s2Answers: Record<number, ChromaticOptionValue>
  ) => {
    // Primeiro verifica Etapa 1
    for (let i = 0; i < randomizedQuestions.length; i++) {
      if (!s1Answers[i]) {
        setStage(1);
        setValidationNotice(
          `Ainda falta responder à questão ${i + 1} da Etapa 1 (4 Temperamentos) antes de concluir.`
        );
        navigateStage1(i);
        return;
      }
    }

    // Depois verifica Etapa 2
    const total2 = randomizedTypixQuestions.length;
    let firstMissing2 = -1;
    let missingCount2 = 0;
    for (let i = 0; i < total2; i++) {
      const qId = randomizedTypixQuestions[i].id;
      if (!s2Answers[qId]) {
        if (firstMissing2 === -1) firstMissing2 = i;
        missingCount2++;
      }
    }
    if (firstMissing2 !== -1) {
      setValidationNotice(
        `Ainda ${missingCount2 === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount2} questões sem resposta`} na Etapa 2 (Typix Discovery). Direcionamos você para a questão ${firstMissing2 + 1}.`
      );
      navigateStage2(firstMissing2);
      return;
    }

    setValidationNotice(null);
    setIsFinishing(true);
    const scores: Scores = { sanguineo: 0, colerico: 0, melancolico: 0, fleumatico: 0 };
    Object.values(s1Answers).forEach((val) => {
      if (val) scores[val]++;
    });
    const typixResult = scoreTypixDiscovery(s2Answers);

    window.setTimeout(() => {
      setIsFinishing(false);
      onFinish(scores, typixResult);
    }, 150);
  };

  const handleStage1AnswerSelect = (t: Temperament) => {
    if (isFinishing) return;
    clearAdvanceTimer();
    setValidationNotice(null);

    const newAnswers = { ...answers, [currentQuestionIndex]: t };
    setAnswers(newAnswers);
    reportCombinedProgress(newAnswers, typixAnswers);

    if (currentQuestionIndex < randomizedQuestions.length - 1) {
      const target = currentQuestionIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateStage1(target);
      }, 170);
    }
  };

  const handleStage2AnswerSelect = (questionId: number, val: ChromaticOptionValue) => {
    if (isFinishing) return;
    clearAdvanceTimer();
    setValidationNotice(null);

    const newTypix = { ...typixAnswers, [questionId]: val };
    setTypixAnswers(newTypix);
    reportCombinedProgress(answers, newTypix);

    if (typixIndex < randomizedTypixQuestions.length - 1) {
      const target = typixIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateStage2(target);
      }, 170);
    }
  };

  const q1 = randomizedQuestions[currentQuestionIndex];
  const selectedTemperament = answers[currentQuestionIndex];
  const answeredCount1 = Object.keys(answers).length;
  const totalQuestions1 = randomizedQuestions.length;

  const q2 = randomizedTypixQuestions[typixIndex];
  const selectedChromatic = q2 ? typixAnswers[q2.id] : undefined;
  const answeredCount2 = Object.keys(typixAnswers).length;
  const totalQuestions2 = randomizedTypixQuestions.length;

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(e.key.toUpperCase());

      if (stage === 1) {
        if (letterIdx !== -1) {
          const opt = q1?.[letterIdx];
          if (opt) {
            e.preventDefault();
            handleStage1AnswerSelect(opt.temperament);
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (currentQuestionIndex < totalQuestions1 - 1) navigateStage1(currentQuestionIndex + 1);
          else handleAdvanceToStage2(answers);
        } else if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
          e.preventDefault();
          navigateStage1(currentQuestionIndex - 1);
        }
      } else {
        if (letterIdx !== -1 && q2) {
          const opt = q2.options[letterIdx];
          if (opt) {
            e.preventDefault();
            handleStage2AnswerSelect(q2.id, opt.value);
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (typixIndex < totalQuestions2 - 1) navigateStage2(typixIndex + 1);
          else handleFinishAllWithValidation(answers, typixAnswers);
        } else if (e.key === 'ArrowLeft' && typixIndex > 0) {
          e.preventDefault();
          navigateStage2(typixIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, stage, currentQuestionIndex, typixIndex, q1, q2, answers, typixAnswers, totalQuestions1, totalQuestions2]);

  if (stage === 1) {
    const questionStatuses1 = buildQuestionStatuses(
      totalQuestions1,
      currentQuestionIndex,
      visitedIndices,
      (idx) => Boolean(answers[idx])
    );

    const footerNav1 = (
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateStage1(Math.max(0, currentQuestionIndex - 1))}
          disabled={currentQuestionIndex === 0 || isFinishing}
          className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        {currentQuestionIndex < totalQuestions1 - 1 ? (
          <button
            type="button"
            onClick={() => navigateStage1(Math.min(totalQuestions1 - 1, currentQuestionIndex + 1))}
            className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-colors shadow-sm cursor-pointer"
          >
            <span>{selectedTemperament ? 'Próxima' : 'Pular / Próxima'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleAdvanceToStage2(answers)}
            disabled={isFinishing}
            className={`inline-flex items-center gap-2 px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold text-white transition-all shadow-md cursor-pointer ${
              answeredCount1 === totalQuestions1
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Ir para Etapa 2 · Typix Discovery</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    );

    return (
      <QuestionnaireShell
        title="Etapa 1 de 2 · 4 Temperamentos — Perfil dos Temperamentos"
        subtitle="ESCOLHA A PALAVRA QUE MELHOR DESCREVE SUA NATUREZA ESPONTÂNEA (40 DE 90 QUESTÕES)"
        currentIndex={currentQuestionIndex + 1}
        totalItems={totalQuestions1}
        categoryTag="Etapa 1 · 4 Temperamentos"
        participantName={cliente.nome}
        accentColor={accentColor}
        questionStatuses={questionStatuses1}
        onJumpToQuestion={(idx) => {
          setValidationNotice(null);
          navigateStage1(idx);
        }}
        footerNav={footerNav1}
      >
        <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs">
          <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-200">
            <Layers className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Etapa 1 de 2: 4 Temperamentos ({answeredCount1}/{totalQuestions1}) · Etapa 2: Typix Discovery (50 questões)</span>
          </div>
          {answeredCount1 === totalQuestions1 && (
            <button
              type="button"
              onClick={() => handleAdvanceToStage2(answers)}
              className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ir para Etapa 2 →
            </button>
          )}
        </div>

        {validationNotice && (
          <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{validationNotice}</span>
          </div>
        )}

        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            Qual destas palavras melhor descreve você?
          </h2>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Escolha a característica mais próxima da sua tendência natural.
            </p>
            <span className="hidden sm:inline font-mono text-[11px] text-slate-400 shrink-0">
              Atalhos: [A–D] · [← / →]
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
          {q1.map((opt, idx) => {
            const isSelected = selectedTemperament === opt.temperament;
            const letter = ['A', 'B', 'C', 'D'][idx] || String.fromCharCode(65 + idx);
            return (
              <button
                key={opt.text}
                type="button"
                onClick={() => handleStage1AnswerSelect(opt.temperament)}
                disabled={isFinishing}
                className={`rounded-xl sm:rounded-2xl border-2 px-4 py-3.5 sm:px-5 sm:py-4.5 text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:opacity-60 ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-white ring-2 ring-emerald-500/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 hover:border-emerald-400 dark:hover:border-emerald-500/60 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="font-bold text-sm sm:text-base lg:text-lg">{opt.text}</span>
                </div>

                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </button>
            );
          })}
        </div>
      </QuestionnaireShell>
    );
  }

  // ── ETAPA 2: TYPIX DISCOVERY (50 QUESTÕES CROMÁTICAS) ──
  const questionStatuses2 = buildQuestionStatuses(
    totalQuestions2,
    typixIndex,
    typixVisitedIndices,
    (idx) => {
      const qObj = randomizedTypixQuestions[idx];
      return Boolean(qObj && typixAnswers[qObj.id]);
    }
  );

  const footerNav2 = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => {
          if (typixIndex === 0) {
            setValidationNotice(null);
            setStage(1);
          } else {
            navigateStage2(Math.max(0, typixIndex - 1));
          }
        }}
        disabled={isFinishing}
        className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{typixIndex === 0 ? 'Etapa 1' : 'Anterior'}</span>
      </button>

      {typixIndex < totalQuestions2 - 1 ? (
        <button
          type="button"
          onClick={() => navigateStage2(Math.min(totalQuestions2 - 1, typixIndex + 1))}
          className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold transition-colors shadow-sm cursor-pointer"
        >
          <span>{selectedChromatic ? 'Próxima' : 'Pular / Próxima'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => handleFinishAllWithValidation(answers, typixAnswers)}
          disabled={isFinishing}
          className={`inline-flex items-center gap-2 px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold text-white transition-all shadow-md cursor-pointer ${
            answeredCount2 === totalQuestions2
              ? 'bg-emerald-600 hover:bg-emerald-500'
              : 'bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Finalizar e Ver Relatório Completo</span>
        </button>
      )}
    </div>
  );

  return (
    <QuestionnaireShell
      title="Etapa 2 de 2 · Inventário Cromático Typix Discovery"
      subtitle="SELECIONE A CONDUTA QUE MELHOR RETRATA SUA ENERGIA NO DIA A DIA (50 QUESTÕES)"
      currentIndex={typixIndex + 1}
      totalItems={totalQuestions2}
      categoryTag="Etapa 2 · Typix Discovery"
      participantName={cliente.nome}
      accentColor="#E11D48"
      questionStatuses={questionStatuses2}
      onJumpToQuestion={(idx) => {
        setValidationNotice(null);
        navigateStage2(idx);
      }}
      footerNav={footerNav2}
    >
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs">
        <div className="flex items-center gap-2 font-semibold text-rose-800 dark:text-rose-200">
          <Palette className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>Etapa 1 concluída ({answeredCount1}/{totalQuestions1}) · Etapa 2: Typix Discovery ({answeredCount2}/{totalQuestions2})</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setValidationNotice(null);
            setStage(1);
          }}
          className="text-xs font-extrabold text-rose-700 dark:text-rose-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Revisar Etapa 1
        </button>
      </div>

      {validationNotice && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{validationNotice}</span>
        </div>
      )}

      <div className="space-y-1">
        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
          {q2.text}
        </h2>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Marque a reação mais autêntica e espontânea no seu comportamento habitual.
          </p>
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400 shrink-0">
            Atalhos: [A–D] · [← / →]
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
        {q2.options.map((opt, idx) => {
          const isSelected = selectedChromatic === opt.value;
          const letter = ['A', 'B', 'C', 'D'][idx] || String.fromCharCode(65 + idx);
          return (
            <button
              key={`${q2.id}-${opt.value}`}
              type="button"
              onClick={() => handleStage2AnswerSelect(q2.id, opt.value)}
              disabled={isFinishing}
              className={`rounded-xl sm:rounded-2xl border-2 px-4 py-3.5 sm:px-5 sm:py-4.5 text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:opacity-60 ${
                isSelected
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-white ring-2 ring-rose-500/30 shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 hover:border-rose-400 dark:hover:border-rose-500/60 hover:bg-rose-50/40 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                    isSelected
                      ? 'bg-rose-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {letter}
                </span>
                <span className="font-semibold text-sm sm:text-base leading-snug">{opt.text}</span>
              </div>

              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  isSelected
                    ? 'border-rose-500 bg-rose-500'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              >
                {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
            </button>
          );
        })}
      </div>

      {isFinishing && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Consolidando 4 Temperamentos e Relatório Cromático Typix Discovery...</span>
        </div>
      )}
    </QuestionnaireShell>
  );
};

export default TesteDeTemperamentoPage;
