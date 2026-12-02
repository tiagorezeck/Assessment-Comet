import React, { useMemo } from 'react';
import { TemperamentKey, TEMPERAMENTS_BASE } from './temperamentProfilesData';
import { calculateTraitScores } from '../temperamentAlgorithm';
import { StandardPrecisionRuler } from '../../../components/report-standard';
import { TemperamentCircularMap } from '../../../components/temperamentos/TemperamentCircularMap';

interface TemperamentRadarSectionProps {
  scores: Record<TemperamentKey, number>;
  percentages: Record<TemperamentKey, number>;
  primary: TemperamentKey;
  secondary?: TemperamentKey;
}

export const TemperamentRadarSection: React.FC<TemperamentRadarSectionProps> = ({
  scores,
  percentages,
  primary,
  secondary,
}) => {
  const primaryInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;

  const resolvedSecondary: TemperamentKey | undefined =
    secondary && secondary !== primary
      ? secondary
      : (Object.entries(percentages) as Array<[TemperamentKey, number]>)
          .slice()
          .sort((a, b) => b[1] - a[1])
          .find(([k, v]) => k !== primary && v > 0)?.[0];

  const traitAnalysis = useMemo(
    () =>
      calculateTraitScores({
        colerico: Number(scores?.colerico ?? 0),
        sanguineo: Number(scores?.sanguineo ?? 0),
        melancolico: Number(scores?.melancolico ?? 0),
        fleumatico: Number(scores?.fleumatico ?? 0),
      }),
    [scores]
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── PRIMEIRO GRÁFICO DO RELATÓRIO: MAPA CIRCULAR DOS 4 TEMPERAMENTOS ── */}
      <TemperamentCircularMap
        percentages={percentages}
        primary={primary}
        secondary={resolvedSecondary}
        qualitiesScores={traitAnalysis.qualities}
        defectsScores={traitAnalysis.debilidades}
      />

      {/* ── DISTRIBUIÇÃO DO SEU PERFIL & EIXOS CONSTITUCIONAIS ── */}
      <div className="p-4 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
              Distribuição do seu Perfil
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Porcentagem relativa de cada matriz clássica e eixos constitucionais
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                EIXO TEMPERATURA
              </div>
              <div className="text-xs font-extrabold text-red-600 dark:text-red-400">
                {primaryInfo.eixoTemperatura}
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                EIXO UMIDADE
              </div>
              <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                {primaryInfo.eixoUmidade}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Barras de Progresso em grid 2x2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Sanguíneo */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span>Sanguíneo (Ar)</span>
              <span className="font-mono tabular-nums text-orange-600 dark:text-orange-400 font-black">
                {percentages.sanguineo}%
              </span>
            </div>
            <StandardPrecisionRuler
              value={percentages.sanguineo}
              accentColor="#F59E0B"
              ticks={[25, 50, 75]}
            />
          </div>

          {/* Colérico */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span>Colérico (Fogo)</span>
              <span className="font-mono tabular-nums text-red-600 dark:text-red-400 font-black">
                {percentages.colerico}%
              </span>
            </div>
            <StandardPrecisionRuler
              value={percentages.colerico}
              accentColor="#EF4444"
              ticks={[25, 50, 75]}
            />
          </div>

          {/* Melancólico */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span>Melancólico (Terra)</span>
              <span className="font-mono tabular-nums text-green-600 dark:text-green-400 font-black">
                {percentages.melancolico}%
              </span>
            </div>
            <StandardPrecisionRuler
              value={percentages.melancolico}
              accentColor="#16A34A"
              ticks={[25, 50, 75]}
            />
          </div>

          {/* Fleumático */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span>Fleumático (Água)</span>
              <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400 font-black">
                {percentages.fleumatico}%
              </span>
            </div>
            <StandardPrecisionRuler
              value={percentages.fleumatico}
              accentColor="#2563EB"
              ticks={[25, 50, 75]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
