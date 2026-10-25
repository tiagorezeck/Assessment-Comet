import React from 'react';
import { Scores } from '../types/disc';
import { calculateUserValuesAndRisks, PriorityValue, BehaviorRisk } from '../data/discValuesData';
import { Sparkles, AlertTriangle, ShieldCheck, Compass, CheckCircle2 } from 'lucide-react';

interface ReportValuesSectionProps {
  scores: Scores;
}

export const ReportValuesSection: React.FC<ReportValuesSectionProps> = ({ scores }) => {
  const { top5, top10, risks } = calculateUserValuesAndRisks(scores);

  const getFactorBadge = (factor: 'D' | 'I' | 'S' | 'C') => {
    switch (factor) {
      case 'D':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">Fator D (Executor)</span>;
      case 'I':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">Fator I (Comunicador)</span>;
      case 'S':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Fator S (Planejador)</span>;
      case 'C':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">Fator C (Analista)</span>;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
      {/* Cabeçalho da Seção */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider">
            Valores & Motivadores Prioritários
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          O que impulsiona suas prioridades, decisões e comportamentos.
        </p>
      </div>

      {/* Bloco 1 — Top 5 */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          <Sparkles className="w-4 h-4" />
          <span>Bloco 1 — Top 5 Valores Prioritários</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {top5.map((val, idx) => (
            <div
              key={val.id}
              className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex flex-col justify-between space-y-2 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                {getFactorBadge(val.factor)}
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                  {val.name}
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                  {val.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bloco 2 — Top 10 */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Bloco 2 — Top 10 Valores Prioritários (Ranking Geral)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {top10.map((val, idx) => (
            <div
              key={val.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                idx < 5
                  ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono font-bold text-slate-400 w-5 text-right">
                  {idx + 1}.
                </span>
                <span className="truncate">{val.name}</span>
              </div>
              <div className="shrink-0">{getFactorBadge(val.factor)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bloco 3 — Riscos de desequilíbrio */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
          <AlertTriangle className="w-4 h-4" />
          <span>Bloco 3 — Riscos de Desequilíbrio Comportamental</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {risks.map((risk) => (
            <div
              key={risk.id}
              className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/50 space-y-2.5 flex flex-col justify-between shadow-2xs"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs sm:text-sm text-rose-900 dark:text-rose-200">
                    {risk.name}
                  </h4>
                  {getFactorBadge(risk.factor)}
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                  {risk.description}
                </p>
              </div>
              <div className="pt-2 border-t border-rose-200/50 dark:border-rose-950 text-[11px] text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white block mb-0.5">Orientação de Desenvolvimento:</strong>
                {risk.developmentGuidance}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transparência dos Resultados */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed italic">
        * Os resultados representam tendências associadas ao perfil comportamental DISC. Não determinam os valores pessoais reais nem comprovam a presença dos riscos apresentados. A confirmação das prioridades individuais exige avaliação específica.
      </div>
    </div>
  );
};
