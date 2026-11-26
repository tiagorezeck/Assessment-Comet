import React from 'react';
import { DomainScoreResult } from '../types/ysq';
import { ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';

interface DomainCardProps {
  domainResult: DomainScoreResult;
}

export const DomainCard: React.FC<DomainCardProps> = ({ domainResult }) => {
  const { domain, averageScore, activeSchemasCount, schemas, severity } = domainResult;

  const percentage = Math.min(100, Math.round(((averageScore - 1) / 5) * 100));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white shadow-sm shrink-0"
            style={{ backgroundColor: domain.color }}
          >
            {domain.code}
          </span>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-white text-base leading-snug">{domain.name}</h4>
            {domain.plainName && (
              <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 mt-0.5">{domain.plainName}</p>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{domain.description}</p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
            severity === 'high' || severity === 'very_high'
              ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
              : severity === 'moderate'
              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
              : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
          }`}
        >
          {severity === 'high' || severity === 'very_high' ? (
            <ShieldAlert className="w-3.5 h-3.5" />
          ) : severity === 'moderate' ? (
            <AlertTriangle className="w-3.5 h-3.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          {severity === 'high' || severity === 'very_high'
            ? 'Ativação Forte'
            : severity === 'moderate'
            ? 'Ativação Moderada'
            : 'Equilibrado'} ({averageScore.toFixed(1)})
        </span>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
          <span>Nível de Ativação no Domínio</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">{percentage}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${percentage}%`,
              backgroundColor: domain.color,
            }}
          />
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
        <p className="text-slate-600 dark:text-slate-300">
          <strong className="text-slate-800 dark:text-white font-semibold">O que faltou ou foi ferido:</strong>{' '}
          {domain.coreUnmetNeed}
        </p>
        <p className="text-indigo-700 dark:text-indigo-300">
          <strong className="text-indigo-900 dark:text-indigo-200 font-semibold">Caminho para o equilíbrio:</strong>{' '}
          {domain.healthyGoal}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {schemas.map((s) => (
          <span
            key={s.schema.id}
            title={`${s.schema.name} (Média ${s.averageScore})`}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              s.severity === 'high' || s.severity === 'very_high'
                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-semibold'
                : s.severity === 'moderate'
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {s.schema.code}: {s.averageScore.toFixed(1)}
            {s.highItemsCount > 0 && ` (${s.highItemsCount}★)`}
          </span>
        ))}
      </div>
    </div>
  );
};
