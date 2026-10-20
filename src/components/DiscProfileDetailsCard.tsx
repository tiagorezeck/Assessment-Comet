import React from 'react';
import { Zap, Briefcase, Quote, Award } from 'lucide-react';
import { ProfileDetails } from '../types/disc';

interface DiscProfileDetailsCardProps {
  profile: ProfileDetails;
  badgeLabel?: string;
}

export const DiscProfileDetailsCard: React.FC<DiscProfileDetailsCardProps> = ({
  profile,
  badgeLabel,
}) => {
  if (!profile) return null;

  return (
    <div className="p-6 md:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md space-y-4 text-slate-900 dark:text-slate-100">
      {/* Top Header com Traço Primário, Título, Subtítulo e Citação */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-md border border-blue-200/60 dark:border-blue-900/50">
              {profile.primaryTrait}
            </span>
            {badgeLabel && (
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-1">
                <Award className="w-3 h-3" />
                {badgeLabel}
              </span>
            )}
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              Código: {profile.code}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            {profile.title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic">
            {profile.subtitle}
          </p>
        </div>

        {/* Citação de impacto */}
        <div className="lg:max-w-xs text-xs text-slate-600 dark:text-slate-300 font-medium bg-slate-50 dark:bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs shrink-0 flex items-start gap-2">
          <Quote className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <span className="italic leading-relaxed">"{profile.quote}"</span>
        </div>
      </div>

      {/* Resumo comportamental */}
      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
        {profile.summary}
      </p>

      {/* Subcards: Forças e Funções Compatíveis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        {/* Forças Naturais / Superpoderes */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mb-2.5">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            Principais Forças & Superpoderes:
          </span>
          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            {profile.superpowers.map((s, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-blue-500 font-bold shrink-0">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Funções Altamente Compatíveis */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-2.5">
            <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
            Funções Altamente Compatíveis:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {profile.compatibleRoles.map((r, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-2xs"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscProfileDetailsCard;
