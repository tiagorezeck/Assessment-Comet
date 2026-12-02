import React from 'react';
import { Info, AlertCircle } from 'lucide-react';
import { AutoimagemVsPercebidaCard } from '../../../components/AutoimagemVsPercebidaCard';
import { StandardPrecisionRuler } from '../../../components/report-standard';
import {
  DiscFactor,
  EvidenceLevel,
  OrigemDiscResult,
} from '../types';
import {
  DISC_FACTOR_META,
  DISC_FACTORS,
  EVIDENCE_LEVEL_META,
} from '../utils/scoring';

interface ChartCardProps {
  title: string;
  subtitle: string;
  interpretation?: string;
  legend?: React.ReactNode;
  children: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  interpretation,
  legend,
  children,
}) => (
  <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
      <div>
        <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
          {title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
          {subtitle}
        </p>
      </div>
      {legend && <div className="flex flex-wrap items-center gap-3 shrink-0">{legend}</div>}
    </div>

    <div>{children}</div>

    {interpretation && (
      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2">
        <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
        <span>{interpretation}</span>
      </div>
    )}
  </div>
);

const InsufficientDataBox: React.FC<{ message: string }> = ({ message }) => (
  <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 text-center space-y-2">
    <AlertCircle className="w-7 h-7 text-slate-400 mx-auto" />
    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
      Dados insuficientes para exibição gráfica confiável
    </div>
    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
      {message}
    </p>
  </div>
);

const EvidencePill: React.FC<{ level: EvidenceLevel; score?: number }> = ({
  level,
  score,
}) => {
  const meta = EVIDENCE_LEVEL_META[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${meta.badgeClass}`}
    >
      <span
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      <span>{meta.label}</span>
      {typeof score === 'number' && level !== 'insuficiente' && (
        <span className="font-mono tabular-nums opacity-80">
          · Índice {score}%
        </span>
      )}
    </span>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 1: REFERÊNCIAS FAMILIARES COMPARATIVO (PAI VS. MÃE + OUTROS)
// ─────────────────────────────────────────────────────────────────────────────
export const FamilyComparisonChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const hasEnough = result.sharedReferences.totalValidAlternatives >= 12;

  return (
    <ChartCard
      title="Gráfico 1 · Referências Comportamentais Familiares (Pai vs. Mãe)"
      subtitle="Percentual de reconhecimento de cada dimensão comportamental nas respostas válidas do Bloco A (excluindo 'Não me lembro')."
      legend={
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className="w-3 h-2.5 rounded-sm bg-indigo-600 inline-block" />
            Pai
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className="w-3 h-2.5 rounded-sm bg-amber-500 inline-block" />
            Mãe
          </span>
          {result.otherGuardianSummaries.map((og) => (
            <span
              key={og.guardianId}
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200"
            >
              <span className="w-3 h-2.5 rounded-sm bg-teal-500 inline-block" />
              {og.label}
            </span>
          ))}
        </div>
      }
      interpretation={result.texts.sec2ComparativeAnalysis}
    >
      {!hasEnough ? (
        <InsufficientDataBox message="A maioria das alternativas sobre referências familiares foi marcada como 'Não me lembro'. Sem um mínimo de lembranças válidas, o gráfico comparativo não é estimado artificialmente." />
      ) : (
        <div className="space-y-4">
          {DISC_FACTORS.map((f) => {
            const meta = DISC_FACTOR_META[f];
            const pai = result.paiSummary.factors[f];
            const mae = result.maeSummary.factors[f];
            const validF = result.sharedReferences.validCounts[f];

            return (
              <div
                key={f}
                className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-md text-white text-xs font-black flex items-center justify-center shrink-0"
                      style={{ backgroundColor: meta.color }}
                    >
                      {f}
                    </span>
                    <div>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {meta.name}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-2">
                        ({meta.shortDesc})
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {validF}/12 situações válidas
                  </span>
                </div>

                {/* Barra Pai */}
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 w-24 truncate">
                    Pai
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                      style={{ width: `${Math.max(pai.percentage > 0 ? 3 : 0, pai.percentage)}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white w-20 text-right">
                    {pai.percentage}% ({pai.count})
                  </span>
                </div>

                {/* Barra Mãe */}
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 w-24 truncate">
                    Mãe
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-500"
                      style={{ width: `${Math.max(mae.percentage > 0 ? 3 : 0, mae.percentage)}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white w-20 text-right">
                    {mae.percentage}% ({mae.count})
                  </span>
                </div>

                {/* Outros Responsáveis (quando cadastrados) */}
                {result.otherGuardianSummaries.map((og) => {
                  const ogFactor = og.factors[f];
                  return (
                    <div key={og.guardianId} className="flex items-center gap-3">
                      <span
                        className="text-[11px] font-bold text-teal-700 dark:text-teal-300 w-24 truncate"
                        title={`${og.label} (${og.relation})`}
                      >
                        {og.label}
                      </span>
                      <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-500 transition-all duration-500"
                          style={{
                            width: `${Math.max(ogFactor.percentage > 0 ? 3 : 0, ogFactor.percentage)}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white w-20 text-right">
                        {ogFactor.percentage}% ({ogFactor.count})
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 2: COMPORTAMENTOS COMPARTILHADOS VS. ESPECÍFICOS (BLOCO A)
// ─────────────────────────────────────────────────────────────────────────────
export const SharedBehaviorsChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const sr = result.sharedReferences;
  const total = sr.totalAlternatives || 48;

  const segments = [
    { label: 'Ambos (Pai e Mãe)', count: sr.totalAmbos, color: '#8b5cf6' },
    { label: 'Apenas Pai', count: sr.totalOnlyPai, color: '#4f46e5' },
    { label: 'Apenas Mãe', count: sr.totalOnlyMae, color: '#f59e0b' },
    ...(sr.otherOnlyCounts &&
    sr.otherOnlyCounts.D + sr.otherOnlyCounts.I + sr.otherOnlyCounts.S + sr.otherOnlyCounts.C > 0
      ? [
          {
            label: 'Outros Responsáveis',
            count:
              sr.otherOnlyCounts.D +
              sr.otherOnlyCounts.I +
              sr.otherOnlyCounts.S +
              sr.otherOnlyCounts.C,
            color: '#14b8a6',
          },
        ]
      : []),
    { label: 'Nenhum / Não identifico', count: sr.totalNenhum, color: '#94a3b8' },
    { label: 'Não me lembro (excluído dos %)', count: sr.totalNaoLembro, color: '#cbd5e1' },
  ];

  return (
    <ChartCard
      title="Gráfico 2 · Distribuição de Reconhecimento e Comportamentos Compartilhados"
      subtitle="Proporção das 48 alternativas do Bloco A entre comportamentos reconhecidos em ambos, em apenas um responsável, ausentes ou sem lembrança."
      interpretation={result.texts.sec3SharedAnalysis}
    >
      <div className="space-y-4">
        {/* Barra Empilhada Geral */}
        <div className="space-y-2">
          <div className="h-6 rounded-xl overflow-hidden flex border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
            {segments.map((seg) => {
              const pct = (seg.count / total) * 100;
              if (seg.count === 0) return null;
              return (
                <div
                  key={seg.label}
                  style={{ width: `${pct}%`, backgroundColor: seg.color }}
                  className="h-full flex items-center justify-center text-[10px] font-black text-white px-1 truncate"
                  title={`${seg.label}: ${seg.count} (${Math.round(pct)}%)`}
                >
                  {pct >= 9 ? `${Math.round(pct)}%` : ''}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
            {segments.map((seg) => {
              const pct = Math.round((seg.count / total) * 100);
              return (
                <div
                  key={seg.label}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="truncate">{seg.label}</span>
                  </div>
                  <div className="mt-1 text-sm font-mono font-black tabular-nums text-slate-900 dark:text-white">
                    {seg.count} <span className="text-[11px] font-normal text-slate-500">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quebra por Fator de Comportamentos Compartilhados ("Ambos") */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {DISC_FACTORS.map((f) => {
            const validF = sr.validCounts[f];
            const ambosF = sr.ambosCounts[f];
            const pct = validF > 0 ? Math.round((ambosF / validF) * 100) : 0;
            return (
              <div
                key={f}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span style={{ color: DISC_FACTOR_META[f].color }}>
                    {f} · {DISC_FACTOR_META[f].name}
                  </span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {pct}%
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  Ambos em {ambosF} de {validF} válidas
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 3: REAÇÕES NA INFÂNCIA E ADOLESCÊNCIA (BLOCO B)
// ─────────────────────────────────────────────────────────────────────────────
export const HistoricalReactionsChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const hist = result.historicalReactions;
  const hasEnough = hist.validCount >= 4;

  return (
    <ChartCard
      title="Gráfico 3 · Reações Mais Frequentes na Infância e Adolescência (Bloco B)"
      subtitle={`Distribuição percentual sobre ${hist.validCount} respostas válidas de 8 situações (${hist.naoLembroCount} marcada(s) como "Não me lembro").`}
      interpretation={result.texts.sec4HistoricalAnalysis}
    >
      {!hasEnough ? (
        <InsufficientDataBox message="Foram registradas menos de 4 respostas válidas no Bloco B (muitas marcações de 'Não me lembro'). Para evitar interpretações forçadas sobre sua infância, o gráfico permanece bloqueado." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DISC_FACTORS.map((f) => {
            const meta = DISC_FACTOR_META[f];
            const pct = hist.percentages[f];
            const count = hist.counts[f];
            const isDom = hist.dominantFactor === f;
            return (
              <div
                key={f}
                className={`p-4 rounded-xl border ${
                  isDom
                    ? 'border-indigo-400 dark:border-indigo-500/70 bg-indigo-50/40 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                } space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-md text-white text-xs font-black flex items-center justify-center"
                      style={{ backgroundColor: meta.color }}
                    >
                      {f}
                    </span>
                    <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                      {meta.name}
                    </span>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {pct}%
                    </span>
                    <span className="text-[11px] text-slate-500 ml-1">({count}/{hist.validCount})</span>
                  </div>
                </div>
                <StandardPrecisionRuler
                  value={pct}
                  accentColor={meta.color}
                  ticks={[25, 50, 75]}
                  size="sm"
                />
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Tendência histórica a {meta.behavioralVerb}.
                </p>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 4: COMPORTAMENTO ATUAL RELATADO (BLOCO C) VS. REAÇÕES HISTÓRICAS
// ─────────────────────────────────────────────────────────────────────────────
export const CurrentBehaviorChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const cur = result.currentBehavior;
  const hist = result.historicalReactions;
  const hasHistory = hist.validCount >= 4;

  return (
    <ChartCard
      title="Gráfico 4 · Comportamento Atual Relatado (Bloco C) vs. Linha Histórica (Bloco B)"
      subtitle="Comparação direta entre como você relata reagir hoje em situações cotidianas e suas reações durante a formação."
      legend={
        <div className="flex items-center gap-3 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className="w-3 h-2.5 rounded-sm bg-emerald-600 inline-block" />
            Comportamento Atual (Bloco C)
          </span>
          {hasHistory && (
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span className="w-3 h-2.5 rounded-sm bg-slate-400 inline-block" />
              Infância/Adolescência (Bloco B)
            </span>
          )}
        </div>
      }
      interpretation={result.texts.sec5CurrentVsDiscAnalysis}
    >
      {cur.validCount < 5 ? (
        <InsufficientDataBox message="Respostas do Bloco C insuficientes para representar o comportamento atual." />
      ) : (
        <div className="space-y-3">
          {DISC_FACTORS.map((f) => {
            const meta = DISC_FACTOR_META[f];
            const cPct = cur.percentages[f];
            const hPct = hist.percentages[f];
            const diff = cPct - hPct;
            return (
              <div
                key={f}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded text-[11px] font-black text-white flex items-center justify-center"
                      style={{ backgroundColor: meta.color }}
                    >
                      {f}
                    </span>
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {meta.name}
                    </span>
                  </div>
                  {hasHistory && (
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      Variação formação → hoje:{' '}
                      <strong
                        className={
                          diff > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : diff < 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-600 dark:text-slate-300'
                        }
                      >
                        {diff > 0 ? `+${diff}` : diff} p.p.
                      </strong>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 w-24">
                    Atual (Bl. C)
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(cPct > 0 ? 3 : 0, cPct)}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono font-black tabular-nums w-16 text-right text-slate-900 dark:text-white">
                    {cPct}% ({cur.counts[f]})
                  </span>
                </div>

                {hasHistory && (
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 w-24">
                      Formação (Bl. B)
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-400 dark:bg-slate-500"
                        style={{ width: `${Math.max(hPct > 0 ? 3 : 0, hPct)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono tabular-nums w-16 text-right text-slate-500 dark:text-slate-400">
                      {hPct}% ({hist.counts[f]})
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 5: DISC NATURAL × ADAPTADO RECUPERADO + CONFRONTO COM BLOCO C
// ─────────────────────────────────────────────────────────────────────────────
export const DiscNaturalAdaptedComparisonChart: React.FC<{
  result: OrigemDiscResult;
}> = ({ result }) => {
  const { discSnapshot, currentBehavior } = result;

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-indigo-700 dark:text-indigo-300">
            Referência Recuperada do Teste DISC Original (Somente Leitura)
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200">
            Perfil <strong>{discSnapshot.blendKey}</strong> · Realizado em{' '}
            <strong>{new Date(discSnapshot.completedAt).toLocaleDateString('pt-BR')}</strong>. Os indicadores abaixo vêm diretamente do seu teste DISC original, preservados sem qualquer recálculo.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs tabular-nums shrink-0">
          {DISC_FACTORS.map((f) => (
            <span
              key={f}
              className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
              style={{ color: DISC_FACTOR_META[f].color }}
            >
              {f}: {discSnapshot.scores[f]}%
            </span>
          ))}
        </div>
      </div>

      {/* Gráfico Oficial DISC Natural x Adaptado do COMET */}
      <AutoimagemVsPercebidaCard
        scoresNatural={discSnapshot.natural}
        scoresAdaptado={discSnapshot.adapted}
      />

      {/* Quadro Comparativo: Natural DISC vs Adaptado DISC vs Comportamento Atual (Bloco C) */}
      <ChartCard
        title="Gráfico 5 · Confronto Comparativo: DISC Natural × DISC Adaptado × Comportamento Atual (Bloco C)"
        subtitle="Leitura lado a lado sem substituir os escores do DISC original (escala 0–100 DISC vs. distribuição de frequência no Bloco C)."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DISC_FACTORS.map((f) => {
            const meta = DISC_FACTOR_META[f];
            const nat = Math.round(discSnapshot.natural[f]);
            const adp = Math.round(discSnapshot.adapted[f]);
            const cPct = currentBehavior.percentages[f];
            return (
              <div
                key={f}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black" style={{ color: meta.color }}>
                    {f} · {meta.name}
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-mono tabular-nums">
                    <span className="text-slate-600 dark:text-slate-400">DISC Natural</span>
                    <strong className="text-indigo-600 dark:text-indigo-400">{nat}%</strong>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${nat}%` }} />
                  </div>

                  <div className="flex items-center justify-between font-mono tabular-nums pt-1">
                    <span className="text-slate-600 dark:text-slate-400">DISC Adaptado</span>
                    <strong className="text-amber-600 dark:text-amber-400">{adp}%</strong>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: `${adp}%` }} />
                  </div>

                  <div className="flex items-center justify-between font-mono tabular-nums pt-1">
                    <span className="text-slate-600 dark:text-slate-400">Atual (Bloco C)</span>
                    <strong className="text-emerald-600 dark:text-emerald-400">{cPct}%</strong>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${cPct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ChartCard>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 6: CONVERGÊNCIAS E POSSÍVEIS ESPELHAMENTOS
// ─────────────────────────────────────────────────────────────────────────────
export const MirroringConvergenceChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const { espelhamento } = result;

  return (
    <ChartCard
      title="Gráfico 6 · Mapa de Convergências e Sinais de Espelhamento"
      subtitle="Cruza referências observadas na família, reações na infância/adolescência, padrão atual + DISC e reconhecimento consciente."
      legend={
        <EvidencePill
          level={espelhamento.level}
          score={espelhamento.exploratoryScore}
        />
      }
      interpretation={espelhamento.summary}
    >
      {espelhamento.level === 'insuficiente' ? (
        <InsufficientDataBox message="Sem respostas válidas suficientes nas etapas históricas e familiares para avaliar espelhamento comportamental com critério." />
      ) : (
        <div className="space-y-3">
          {espelhamento.details.byFactor.map((item) => {
            const meta = DISC_FACTOR_META[item.factor];
            return (
              <div
                key={item.factor}
                className={`p-4 rounded-xl border space-y-2.5 ${
                  item.isMirroringCandidate
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-md text-white text-xs font-black flex items-center justify-center"
                      style={{ backgroundColor: meta.color }}
                    >
                      {item.factor}
                    </span>
                    <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                      {meta.name}
                    </span>
                    {item.isMirroringCandidate && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black uppercase">
                        Convergência Multi-Fonte
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono font-bold tabular-nums text-slate-700 dark:text-slate-300">
                    Índice exploratório: {item.convergenceScore}% · Origem: {item.dominantSourceLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono tabular-nums">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-500 dark:text-slate-400 font-sans">Ref. Familiar Máx.</div>
                    <div className="font-black text-slate-900 dark:text-white">{item.familyMaxPct}%</div>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-500 dark:text-slate-400 font-sans">Formação (Bl. B)</div>
                    <div className="font-black text-slate-900 dark:text-white">{item.blockBPct}%</div>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-500 dark:text-slate-400 font-sans">Atual / DISC Nat.</div>
                    <div className="font-black text-slate-900 dark:text-white">
                      {item.blockCPct}% / {item.discNatural}%
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-500 dark:text-slate-400 font-sans">Percepção (Bl. D)</div>
                    <div className="font-black text-slate-900 dark:text-white">
                      {item.consciousSupportCount > 0 ? `${item.consciousSupportCount} marcação(ões)` : 'Sem marcação'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 7: DIFERENÇAS E POSSÍVEIS CONTRARIEDADES
// ─────────────────────────────────────────────────────────────────────────────
export const OppositionDivergenceChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const { contrariedade } = result;

  return (
    <ChartCard
      title="Gráfico 7 · Diferenças Comportamentais vs. Oposição Consciente (Contrariedade)"
      subtitle="Separa claramente diferenças simples de estilo da contrariedade sustentada por decisão consciente de não repetir padrões."
      legend={
        <EvidencePill
          level={contrariedade.level}
          score={contrariedade.exploratoryScore}
        />
      }
      interpretation={contrariedade.summary}
    >
      {contrariedade.level === 'insuficiente' ? (
        <InsufficientDataBox message="Sem respostas válidas suficientes para distinguir com clareza diferença de estilo de oposição comportamental." />
      ) : (
        <div className="space-y-3">
          {contrariedade.details.byFactor.map((item) => {
            const meta = DISC_FACTOR_META[item.factor];
            const badge =
              item.classification === 'oposicao_sustentada'
                ? {
                    text: 'Oposição Consciente / Sustentada',
                    cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
                  }
                : item.classification === 'diferenciacao_simples'
                ? {
                    text: 'Diferença Simples (Sem Rejeição Ativa)',
                    cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
                  }
                : {
                    text: 'Sem Divergência Relevante',
                    cls: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
                  };

            return (
              <div
                key={item.factor}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-md text-white text-xs font-black flex items-center justify-center"
                      style={{ backgroundColor: meta.color }}
                    >
                      {item.factor}
                    </span>
                    <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                      {meta.name}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-md border text-[10px] font-extrabold ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Referência Familiar ({item.dominantFamilySource})</span>
                      <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                        {item.familyMaxPct}%
                      </strong>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-slate-500 rounded-full"
                        style={{ width: `${item.familyMaxPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Seu Padrão Atual (Bl. C / DISC Nat.)</span>
                      <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                        {item.blockCPct}% / {item.discNatural}%
                      </strong>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.round(item.blockCPct * 0.55 + item.discNatural * 0.45)}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">Marcadores Bloco D (Não repetir)</span>
                    <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                      {item.consciousRejectionCount}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 8: VISUALIZAÇÃO DAS ESTRATÉGIAS DE ADAPTAÇÃO
// ─────────────────────────────────────────────────────────────────────────────
export const AdaptationStrategiesChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const { adaptacao } = result;

  const statusLabels: Record<string, { label: string; cls: string }> = {
    persistente: {
      label: 'Presente desde a formação até hoje',
      cls: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    },
    historica: {
      label: 'Mais marcante na formação',
      cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    },
    atual: {
      label: 'Fortalecida na fase atual',
      cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    },
    nao_evidenciada: {
      label: 'Baixa evidência',
      cls: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
    },
  };

  return (
    <ChartCard
      title="Gráfico 8 · Estratégias Comportamentais de Adaptação (Formação vs. Atual)"
      subtitle="Mapeia 8 estratégias funcionais desenvolvidas para lidar com o ambiente familiar e transições adultas."
      legend={
        <EvidencePill
          level={adaptacao.level}
          score={adaptacao.exploratoryScore}
        />
      }
      interpretation={adaptacao.summary}
    >
      {adaptacao.level === 'insuficiente' ? (
        <InsufficientDataBox message="Sem respostas válidas suficientes nos blocos histórico e atual para mapear estratégias adaptativas." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {adaptacao.details.strategies.map((st) => {
            const badge = statusLabels[st.temporalStatus] || statusLabels.nao_evidenciada;
            return (
              <div
                key={st.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                    {st.label}
                  </span>
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  {st.description}
                </p>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="w-16 text-slate-500 dark:text-slate-400">Histórica</span>
                    <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-slate-500 rounded-full"
                        style={{ width: `${st.historicalIntensity}%` }}
                      />
                    </div>
                    <span className="w-9 text-right font-mono font-bold tabular-nums text-slate-700 dark:text-slate-200">
                      {st.historicalIntensity}%
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="w-16 text-emerald-700 dark:text-emerald-300 font-semibold">
                      Atual
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${st.currentIntensity}%` }}
                      />
                    </div>
                    <span className="w-9 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {st.currentIntensity}%
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{st.evidenceNote}</span>
                  {st.relatedFactors.length > 0 && (
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                      Ref.: {st.relatedFactors.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GRÁFICO 9: MAPA INTEGRADO DE FORMAÇÃO COMPORTAMENTAL (SEÇÃO 9)
// ─────────────────────────────────────────────────────────────────────────────
export const IntegratedFormationMapChart: React.FC<{ result: OrigemDiscResult }> = ({
  result,
}) => {
  const {
    paiSummary,
    maeSummary,
    historicalReactions,
    currentBehavior,
    discSnapshot,
    espelhamento,
    contrariedade,
    adaptacao,
    influenciaCombinada,
    diferenciacaoIndividual,
  } = result;

  const formatTop = (factors: DiscFactor[]) =>
    factors.length > 0
      ? factors.map((f) => `${f} (${DISC_FACTOR_META[f].name})`).join(' · ')
      : 'Sem predominância marcada';

  return (
    <ChartCard
      title="Gráfico 9 · Mapa Integrado de Formação Comportamental"
      subtitle="Visão unificada conectando referências familiares, reações históricas, comportamento atual, DISC recuperado e as cinco lentes exploratórias."
      interpretation={result.texts.sec9IntegratedSynthesis}
    >
      <div className="space-y-5">
        {/* Linha Longitudinal: Passado -> Formação -> Presente */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              1. Referências Familiares (Bloco A)
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-200 space-y-1">
              <p>
                <strong>Pai:</strong> {formatTop(paiSummary.topFactors)}
              </p>
              <p>
                <strong>Mãe:</strong> {formatTop(maeSummary.topFactors)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Compartilhados (&ldquo;Ambos&rdquo;): {result.sharedReferences.totalAmbos} registros
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
              2. Reações na Formação (Bloco B)
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-200 space-y-1">
              <p>
                <strong>Principal reação:</strong>{' '}
                {historicalReactions.dominantFactor
                  ? `${historicalReactions.dominantFactor} (${DISC_FACTOR_META[historicalReactions.dominantFactor].name}) — ${historicalReactions.percentages[historicalReactions.dominantFactor]}%`
                  : 'Evidência insuficiente'}
              </p>
              <p>
                <strong>Secundária:</strong>{' '}
                {historicalReactions.secondaryFactor
                  ? `${historicalReactions.secondaryFactor} (${DISC_FACTOR_META[historicalReactions.secondaryFactor].name}) — ${historicalReactions.percentages[historicalReactions.secondaryFactor]}%`
                  : 'Não destacada'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Respostas válidas: {historicalReactions.validCount}/8
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              3. Expressão Atual &amp; DISC Oficial
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-200 space-y-1">
              <p>
                <strong>Bloco C (Hoje):</strong>{' '}
                {currentBehavior.dominantFactor
                  ? `${currentBehavior.dominantFactor} (${DISC_FACTOR_META[currentBehavior.dominantFactor].name}) — ${currentBehavior.percentages[currentBehavior.dominantFactor]}%`
                  : 'N/A'}
              </p>
              <p>
                <strong>DISC Natural / Adaptado:</strong>{' '}
                <span className="font-mono font-bold">
                  {discSnapshot.blendKey}
                </span>{' '}
                (D{discSnapshot.natural.D}·I{discSnapshot.natural.I}·S{discSnapshot.natural.S}·C{discSnapshot.natural.C} / Adp D{discSnapshot.adapted.D}·I{discSnapshot.adapted.I}·S{discSnapshot.adapted.S}·C{discSnapshot.adapted.C})
              </p>
            </div>
          </div>
        </div>

        {/* Cinco Dimensões Analíticas Independentes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Espelhamento
            </div>
            <EvidencePill
              level={espelhamento.level}
              score={espelhamento.exploratoryScore}
            />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
              {espelhamento.details.matchedFactors.length > 0
                ? `Fatores em convergência: ${espelhamento.details.matchedFactors.join(', ')}`
                : 'Sem convergência múltipla dominante.'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Contrariedade
            </div>
            <EvidencePill
              level={contrariedade.level}
              score={contrariedade.exploratoryScore}
            />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
              {contrariedade.details.sustainedOppositionFactors.length > 0
                ? `Oposição consciente em: ${contrariedade.details.sustainedOppositionFactors.join(', ')}`
                : 'Sem sinais marcados de oposição consciente.'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Adaptação
            </div>
            <EvidencePill
              level={adaptacao.level}
              score={adaptacao.exploratoryScore}
            />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
              {adaptacao.details.primaryStrategies[0] || 'Estratégias funcionais moderadas.'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Influência Combinada
            </div>
            <EvidencePill level={influenciaCombinada.level} />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
              {influenciaCombinada.sharedFactors.length > 0
                ? `Compartilhado: ${influenciaCombinada.sharedFactors.join(', ')}`
                : 'Estilos familiares distintos ou complementares.'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Diferenciação Autoral
            </div>
            <EvidencePill level={diferenciacaoIndividual.level} />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
              {diferenciacaoIndividual.autonomousFactors.length > 0
                ? `Autonomia atual em: ${diferenciacaoIndividual.autonomousFactors.join(', ')}`
                : 'Traços alinhados ao histórico ou adaptação.'}
            </p>
          </div>
        </div>
      </div>
    </ChartCard>
  );
};
