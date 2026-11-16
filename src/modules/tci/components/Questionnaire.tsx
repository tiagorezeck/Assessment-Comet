import React, { useState, useEffect } from 'react';
import { TCI_QUESTIONS, TCI_DIMENSION_META } from '../data/tciQuestions';
import { TciResult } from '../types/tci';
import {
  calculateTciScores,
  matchClosestArchetype,
  buildTciPsychometricAnalysis,
} from '../utils/scoring';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface QuestionnaireProps {
  participantName: string;
  initialAnswers?: Record<number, number>;
  onComplete: (result: TciResult) => void;
  onCancel?: () => void;
}

const LIKERT_OPTIONS = [
  { val: 1, label: 'Discordo Totalmente' },
  { val: 2, label: 'Discordo Parcialmente' },
  { val: 3, label: 'Neutro / Indiferente' },
  { val: 4, label: 'Concordo Parcialmente' },
  { val: 5, label: 'Concordo Totalmente' },
];

export const Questionnaire: React.FC<QuestionnaireProps> = ({
  participantName,
  initialAnswers = {},
  onComplete,
  onCancel,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>(initialAnswers);
  const [validationError, setValidationError] = useState('');

  const currentQuestion = TCI_QUESTIONS[currentIndex];
  const totalQuestions = TCI_QUESTIONS.length;
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((answeredCount / totalQuestions) * 100);
  const dimMeta = TCI_DIMENSION_META[currentQuestion.dimension];

  const handleSelectOption = (value: number) => {
    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);
    if (validationError) setValidationError('');

    if (currentIndex < totalQuestions - 1) {
      setTimeout(() => {
        setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1));
      }, 180);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        handleSelectOption(Number(e.key));
      } else if (e.key === 'ArrowRight' && currentIndex < totalQuestions - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentQuestion, answers]);

  const handleFinish = () => {
    if (answeredCount < totalQuestions) {
      const missingIdx = TCI_QUESTIONS.findIndex((q) => answers[q.id] === undefined);
      setValidationError(
        `Faltam ${totalQuestions - answeredCount} questão(ões) para responder antes de gerar seu perfil TCI completo.`
      );
      if (missingIdx !== -1) {
        setCurrentIndex(missingIdx);
      }
      return;
    }

    const scores = calculateTciScores(answers);
    const matchedArchetype = matchClosestArchetype(scores);
    const analysis = buildTciPsychometricAnalysis(scores, matchedArchetype);

    const result: TciResult = {
      id: `tci_${Date.now()}`,
      name: participantName || 'Participante',
      date: new Date().toLocaleDateString('pt-BR'),
      completedAt: new Date().toISOString(),
      scores,
      archetype: matchedArchetype.name,
      answers: { ...answers },
      analysis,
    };

    onComplete(result);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-5">
      {/* Top Progress Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Inventário Psicobiológico de Cloninger · {dimMeta.group}
            </span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Progresso: {answeredCount} de {totalQuestions} questões ({progress}%)
            </h2>
          </div>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer shrink-0"
            >
              Cancelar
            </button>
          )}
        </div>

        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Question Jump Grid */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1 flex-wrap">
          {TCI_QUESTIONS.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  isCurrent
                    ? 'ring-2 ring-emerald-400 bg-emerald-600 text-white shadow-sm'
                    : isAnswered
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                title={`Questão ${idx + 1} (${q.dimension})`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {validationError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-700 dark:text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <p>{validationError}</p>
        </div>
      )}

      {/* Active Question Card */}
      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-5 flex-wrap">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 rounded-md font-semibold">
            {dimMeta.fullLabel}
          </span>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Questão {currentIndex + 1} de {totalQuestions}
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-7 leading-snug">
          {currentQuestion.text}
        </h3>

        <div className="space-y-3 mb-8">
          {LIKERT_OPTIONS.map((opt) => {
            const isSelected = answers[currentQuestion.id] === opt.val;
            return (
              <button
                key={opt.val}
                type="button"
                onClick={() => handleSelectOption(opt.val)}
                className={`w-full text-left px-5 py-3.5 rounded-xl border transition-all flex items-center justify-between font-medium text-sm cursor-pointer ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-950 dark:text-white shadow-sm ring-1 ring-emerald-500/40'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                    isSelected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {opt.val}
                </span>
              </button>
            );
          })}
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 gap-3">
          <button
            type="button"
            onClick={() => currentIndex > 0 && setCurrentIndex(currentIndex - 1)}
            disabled={currentIndex === 0}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              currentIndex === 0
                ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          {answeredCount === totalQuestions || currentIndex === totalQuestions - 1 ? (
            <button
              type="button"
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md flex items-center gap-2 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Gerar Meu Perfil TCI</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => currentIndex < totalQuestions - 1 && setCurrentIndex(currentIndex + 1)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors cursor-pointer"
            >
              <span>Próxima</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
