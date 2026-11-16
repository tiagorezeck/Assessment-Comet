import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import { Temperament, Scores, ClienteData } from './types';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';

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
  onFinish: (scores: Scores) => void;
  onProgress?: (answeredCount: number) => void;
  resetKey?: number;
  accentColor?: string;
}

const TesteDeTemperamentoPage: FC<TesteDeTemperamentoPageProps> = ({
  cliente,
  onFinish,
  onProgress,
  resetKey = 0,
  accentColor = '#10B981',
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [answers, setAnswers] = useState<Record<number, Temperament>>({});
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
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setAnswers({});
    setIsFinishing(false);
    setValidationNotice(null);
    onProgress?.(0);
  }, [resetKey]);

  const randomizedQuestions = useMemo(() => {
    const shuffle = <T,>(arr: readonly T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    return shuffle(questions).map((q) => shuffle(q));
  }, [resetKey]);

  const navigateToIndex = (nextIdx: number) => {
    clearAdvanceTimer();
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentQuestionIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentQuestionIndex(nextIdx);
  };

  const handleFinishWithValidation = (ansMap: Record<number, Temperament>) => {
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
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissing + 1}.`
      );
      navigateToIndex(firstMissing);
      return;
    }

    setValidationNotice(null);
    setIsFinishing(true);
    const scores: Scores = { sanguineo: 0, colerico: 0, melancolico: 0, fleumatico: 0 };
    Object.values(ansMap).forEach((val) => {
      if (val) scores[val]++;
    });
    window.setTimeout(() => {
      setIsFinishing(false);
      onFinish(scores);
    }, 150);
  };

  const handleAnswerSelect = (t: Temperament) => {
    if (isFinishing) return;
    clearAdvanceTimer();
    setValidationNotice(null);

    const newAnswers = { ...answers, [currentQuestionIndex]: t };
    setAnswers(newAnswers);
    onProgress?.(Object.keys(newAnswers).length);

    if (currentQuestionIndex < randomizedQuestions.length - 1) {
      const target = currentQuestionIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

  const q = randomizedQuestions[currentQuestionIndex];
  const selectedTemperament = answers[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = randomizedQuestions.length;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const opt = q?.[Number(e.key) - 1];
        if (opt) handleAnswerSelect(opt.temperament);
      } else if (e.key === 'ArrowRight') {
        if (currentQuestionIndex < totalQuestions - 1) navigateToIndex(currentQuestionIndex + 1);
        else handleFinishWithValidation(answers);
      } else if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
        navigateToIndex(currentQuestionIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestionIndex, q, answers, totalQuestions]);

  const questionStatuses = buildQuestionStatuses(
    totalQuestions,
    currentQuestionIndex,
    visitedIndices,
    (idx) => Boolean(answers[idx])
  );

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => navigateToIndex(Math.max(0, currentQuestionIndex - 1))}
        disabled={currentQuestionIndex === 0 || isFinishing}
        className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Anterior</span>
      </button>

      {currentQuestionIndex < totalQuestions - 1 ? (
        <button
          type="button"
          onClick={() => navigateToIndex(Math.min(totalQuestions - 1, currentQuestionIndex + 1))}
          className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-colors shadow-sm cursor-pointer"
        >
          <span>{selectedTemperament ? 'Próxima' : 'Pular / Próxima'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => handleFinishWithValidation(answers)}
          disabled={isFinishing}
          className={`inline-flex items-center gap-2 px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold text-white transition-all shadow-md cursor-pointer ${
            answeredCount === totalQuestions
              ? 'bg-emerald-600 hover:bg-emerald-500'
              : 'bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Finalizar e Ver Relatório</span>
        </button>
      )}
    </div>
  );

  return (
    <QuestionnaireShell
      title="Matriz dos 4 Temperamentos Clássicos"
      subtitle="ESCOLHA A PALAVRA QUE MELHOR DESCREVE SUA NATUREZA ESPONTÂNEA"
      currentIndex={currentQuestionIndex + 1}
      totalItems={totalQuestions}
      categoryTag="Temperamentos Clássicos"
      participantName={cliente.nome}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        setValidationNotice(null);
        navigateToIndex(idx);
      }}
      footerNav={footerNav}
    >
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
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Escolha a característica mais próxima da sua tendência natural.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
        {q.map((opt, idx) => {
          const isSelected = selectedTemperament === opt.temperament;
          return (
            <button
              key={opt.text}
              type="button"
              onClick={() => handleAnswerSelect(opt.temperament)}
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
                  {idx + 1}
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

      {isFinishing && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Calculando perfil dos 4 temperamentos...</span>
        </div>
      )}
    </QuestionnaireShell>
  );
};

export default TesteDeTemperamentoPage;
