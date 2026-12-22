import React from 'react';
import { DiscStyle, ProfileBreakdown, Scores } from '../../types/disc';
import { FONT, PROFILES, SANS, T } from '../../data/discData';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { computePressureAndBlindSpots, getBlend, getPrimary } from '../../utils/scoring';
import { classifyDiscBand } from '../../utils/discScale';
import { DiscVerticalBarCard } from '../DiscVerticalBarCard';
import { ArrowRight, Lock, Printer, RefreshCw, ShieldCheck, AlertTriangle, EyeOff } from 'lucide-react';

export interface DiscNaturalFreeReportProps {
  name: string;
  naturalScores: Scores;
  breakdown?: ProfileBreakdown;
  canContinueComplete: boolean;
  onContinueComplete: () => void;
  onRetakeNatural: () => void;
  onClose?: () => void;
}

const FACTORS: DiscStyle[] = ['D', 'I', 'S', 'C'];

export const DiscNaturalFreeReport: React.FC<DiscNaturalFreeReportProps> = ({
  name,
  naturalScores,
  breakdown,
  canContinueComplete,
  onContinueComplete,
  onRetakeNatural,
  onClose,
}) => {
  const rawMost = breakdown?.rawMostNatural || breakdown?.rawMost;
  const primary = getPrimary(naturalScores, { rawMost, natural: naturalScores });
  const blend = getBlend(naturalScores, { rawMost, natural: naturalScores });
  const code = blend ? `${blend[0]}${blend[1]}` : primary;
  const catalogDetails = PROFILES_CATALOG[code] || PROFILES_CATALOG[primary];
  const prof = PROFILES[primary];
  const insight = computePressureAndBlindSpots(naturalScores, undefined, { rawMost });
  const primaryColor = T[primary]?.hex || '#0F172A';

  return (
    <div
      style={{ fontFamily: SANS }}
      className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-6 sm:py-10 px-4 print:bg-white print:py-0"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Barra superior de ações simples */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Etapa 1 de 4 concluída · Somente Perfil Natural (Gratuita)
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                Voltar ao Painel
              </button>
            )}
          </div>
        </div>

        {/* FOLHA ÚNICA: Relatório Básico do Perfil Natural */}
        <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-7 print:border-0 print:p-4">
          {/* Cabeçalho */}
          <header className="border-b border-slate-100 dark:border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Relatório Básico Gratuito · {name || 'Participante'}
              </p>
              <h1
                style={{ fontFamily: FONT }}
                className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight text-balance"
              >
                Perfil Natural {code} — {catalogDetails?.title || T[primary].label}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                {catalogDetails?.summary || prof.summary}
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right tabular-nums">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Fator predominante
              </div>
              <div
                className="text-2xl font-bold leading-none mt-1"
                style={{ color: primaryColor }}
              >
                {primary} · {naturalScores[primary]}
              </div>
            </div>
          </header>

          {/* Gráfico único: Somente Perfil Natural (Linha de Energia 50) */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6">
              <DiscVerticalBarCard
                title="Perfil Natural"
                subtitle="Seu jeito espontâneo (escala simétrica · Linha 50)"
                scores={naturalScores}
              />
            </div>

            <div className="md:col-span-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Leitura rápida dos 4 fatores
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Acima da Linha 50 indica maior energia natural no fator; abaixo de 50 indica preferência pelo pólo comportamental oposto.
              </p>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
                {FACTORS.map((f) => {
                  const val = naturalScores[f];
                  const band = classifyDiscBand(val);
                  return (
                    <div
                      key={f}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-6 h-6 rounded-md text-white text-xs font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: T[f].hex }}
                        >
                          {f}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white truncate">
                          {T[f].label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {band.label}
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white w-8 text-right">
                          {val}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3 Blocos Essenciais: Forças · Sob Pressão · Pontos Cegos */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Principais Forças</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-disc list-inside">
                {prof.strengths.slice(0, 3).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Sob Pressão</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {insight.underPressureSummary}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <EyeOff className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Pontos Cegos</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-disc list-inside">
                {insight.blindSpots.slice(0, 2).map((spot, idx) => (
                  <li key={idx}>{spot.title}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Rodapé de Desbloqueio do Completo (aproveitando as 24 respostas já salvas!) */}
          <footer className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Complete sem repetir o que já respondeu</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Suas 24 respostas do Perfil Natural já estão salvas. Ao continuar para o DISC Completo, você responde apenas as 88 questões restantes para liberar Adaptado, Atual, Esforço Adaptativo, 12 Traços, Força & Liderança e Coerência.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onRetakeNatural}
                className="px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refazer Natural</span>
              </button>
              <button
                type="button"
                onClick={onContinueComplete}
                className="px-4 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <span>
                  {canContinueComplete
                    ? 'Continuar DISC Completo (+88)'
                    : 'Desbloquear DISC Completo'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};
