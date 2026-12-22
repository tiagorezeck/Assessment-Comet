import React from 'react';
import { DiscStyle, ForcedQuestion, ForcedWordOption } from '../../types/disc';
import { Minus, Plus } from 'lucide-react';

export interface DiscForcedChoicePanelProps {
  mode: 'natural' | 'adapted';
  question: ForcedQuestion;
  currentIndex: number;
  totalInRound: number;
  participantName?: string;
  selectedMost: DiscStyle | null;
  selectedLeast: DiscStyle | null;
  selectedMi: number | null;
  selectedLi: number | null;
  onSelectMost: (word: ForcedWordOption, index: number) => void;
  onSelectLeast: (word: ForcedWordOption, index: number) => void;
}

export const DiscForcedChoicePanel: React.FC<DiscForcedChoicePanelProps> = ({
  mode,
  question,
  currentIndex,
  totalInRound,
  selectedMost,
  selectedLeast,
  selectedMi,
  selectedLi,
  onSelectMost,
  onSelectLeast,
}) => {
  const isNatural = mode === 'natural';
  const answeredBoth = Boolean(selectedMost && selectedLeast && selectedMost !== selectedLeast);

  const contextHeadline = isNatural
    ? 'Como você realmente é (sem pressão)'
    : 'Como o trabalho exige que você aja';

  const shortInstruction = isNatural
    ? 'Marque 1 Mais (+) e 1 Menos (−) pelo seu jeito espontâneo.'
    : 'Marque 1 Mais (+) e 1 Menos (−) pelo que o ambiente cobra.';

  return (
    <div className="flex flex-col gap-2 sm:gap-2.5 w-full">
      {/* Cabeçalho compacto sem duplicar nome/progresso do shell */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 px-0.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold leading-none">
            <span
              className={
                isNatural
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }
            >
              {isNatural ? 'Natural' : 'Adaptado'}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              Grupo {currentIndex + 1} de {totalInRound}
            </span>
          </div>
          <h2 className="text-[15px] sm:text-lg font-bold text-slate-900 dark:text-white leading-tight mt-0.5">
            {contextHeadline}
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug">
            {shortInstruction}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-[11px] shrink-0">
          <span
            className={
              answeredBoth
                ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                : 'text-amber-700 dark:text-amber-400 font-medium'
            }
          >
            {answeredBoth ? 'Pronto para avançar' : 'Selecione 1 Mais e 1 Menos'}
          </span>
          <span className="font-mono text-slate-400">
            [A–D] · [← / →]
          </span>
        </div>
      </div>

      {/* 4 Linhas Horizontais compactas — sempre 1 tela no mobile e desktop */}
      <div className="flex flex-col gap-1.5 sm:gap-2">
        {question.words.map((word, idx) => {
          const isMost = selectedMost === word.s || selectedMi === idx;
          const isLeast = selectedLeast === word.s || selectedLi === idx;
          const letter = String.fromCharCode(65 + idx);

          return (
            <div
              key={`${question.id}-${word.s}-${idx}`}
              className={`rounded-xl border px-2.5 py-2 sm:px-4 sm:py-2.5 transition-colors duration-150 flex flex-row items-center justify-between gap-2 sm:gap-4 ${
                isMost
                  ? 'border-emerald-500 bg-emerald-50/75 dark:bg-emerald-950/35'
                  : isLeast
                  ? 'border-rose-500 bg-rose-50/75 dark:bg-rose-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Esquerda: letra + palavra + explicação curta */}
              <div className="flex items-start gap-2 sm:gap-2.5 min-w-0 flex-1">
                <span
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center text-[11px] sm:text-xs font-bold shrink-0 mt-0.5 tabular-nums ${
                    isMost
                      ? 'bg-emerald-600 text-white'
                      : isLeast
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {letter}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] sm:text-[15px] font-bold text-slate-900 dark:text-white leading-tight">
                    {word.w}
                  </div>
                  {word.desc && (
                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                      {word.desc}
                    </p>
                  )}
                </div>
              </div>

              {/* Direita: botões compactos na mesma linha (44px touch target no mobile) */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectMost(word, idx)}
                  aria-pressed={isMost}
                  aria-label={`Mais: ${word.w}`}
                  className={`min-w-[46px] h-[44px] sm:min-w-0 sm:h-[38px] sm:px-3.5 rounded-lg text-[10px] sm:text-xs font-bold transition-colors cursor-pointer inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                    isMost
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0 stroke-[2.75]" />
                  <span>{isMost ? 'Mais' : 'Mais'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectLeast(word, idx)}
                  aria-pressed={isLeast}
                  aria-label={`Menos: ${word.w}`}
                  className={`min-w-[46px] h-[44px] sm:min-w-0 sm:h-[38px] sm:px-3.5 rounded-lg text-[10px] sm:text-xs font-bold transition-colors cursor-pointer inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
                    isLeast
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5 shrink-0 stroke-[2.75]" />
                  <span>{isLeast ? 'Menos' : 'Menos'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
