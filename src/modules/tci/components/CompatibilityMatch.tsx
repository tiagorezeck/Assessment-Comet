import React, { useState, useMemo } from 'react';
import { TciResult, ReferenceProfile, Archetype } from '../types/tci';
import { REFERENCE_PROFILES, TCI_ARCHETYPES } from '../data/archetypes';
import { calculateTciCompatibility } from '../utils/scoring';
import { CheckCircle, HeartHandshake, ShieldAlert } from 'lucide-react';

interface CompatibilityMatchProps {
  userProfile: TciResult;
}

export const CompatibilityMatch: React.FC<CompatibilityMatchProps> = ({ userProfile }) => {
  const comparisonTargets: Array<{
    id: string;
    name: string;
    subtitle: string;
    target: ReferenceProfile | Archetype;
  }> = useMemo(
    () => [
      ...TCI_ARCHETYPES.map((arch) => ({
        id: `arch_${arch.id}`,
        name: arch.name,
        subtitle: arch.subtitle,
        target: arch,
      })),
      ...REFERENCE_PROFILES.map((ref) => ({
        id: `ref_${ref.id}`,
        name: ref.name,
        subtitle: ref.archetype,
        target: ref,
      })),
    ],
    []
  );

  const [selectedId, setSelectedId] = useState<string>(comparisonTargets[0].id);

  const selectedEntry =
    comparisonTargets.find((c) => c.id === selectedId) || comparisonTargets[0];

  const compatibility = useMemo(
    () => calculateTciCompatibility(userProfile, selectedEntry.target),
    [userProfile, selectedEntry]
  );

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
          <HeartHandshake className="w-4 h-4" />
          <span>Matriz de Afinidade TCI</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">
          Comparador de Sinergia & Relacionamentos
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Compare o seu perfil ({userProfile.name}) com qualquer arquétipo Cloninger ou perfil de
          referência para analisar compatibilidade de temperamento e caráter.
        </p>

        <div className="mt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Selecione o Perfil ou Arquétipo para Comparação
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {comparisonTargets.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-500/15 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm truncate">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Calculated Compatibility Result */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-50 dark:bg-slate-800/60 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Índice Geral de Afinidade TCI
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {userProfile.name} & {selectedEntry.name}
            </h3>
          </div>
          <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-6 py-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
            <span className="text-4xl font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
              {compatibility.compatibilidadeGeral}%
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
              Afinidade
              <br />
              TCI
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Resumo da Dinâmica
          </h4>
          <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
            {compatibility.resumoNarrativo}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Pontos Fortes na Sinergia
            </h4>
            <ul className="space-y-2">
              {compatibility.pontosFortes.map((pf, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pf}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Pontos de Atenção & Atrito
            </h4>
            <ul className="space-y-2">
              {compatibility.pontosAtencao.map((pa, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{pa}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 bg-emerald-50/70 dark:bg-emerald-500/10 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
            Conselho Prático de Comunicação
          </h4>
          <p className="text-sm text-emerald-950 dark:text-emerald-100">
            {compatibility.conselhoComunicacao}
          </p>
        </div>
      </div>
    </div>
  );
};
