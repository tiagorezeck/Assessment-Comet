import React from 'react';
import { Saboteur } from '../data/saboteurs';
import { TIERS, getTierForPercentage } from '../data/saboteurLevels';
import { StandardPrecisionRuler } from '../../../components/report-standard';
import { Compass, Layers, BarChart3, Sparkles, Crown } from 'lucide-react';
import { wrapMultiWordSvgLabel } from '../../../utils/svgLabelWrap';

export interface SaboteurScoreItem {
  saboteur: Saboteur;
  score: number;
  percentage: number;
}

interface SaboteursPanelChartsProps {
  scores: SaboteurScoreItem[];
  isDark?: boolean;
}

interface MotivationGroup {
  id: 'acceptance' | 'control' | 'protection';
  title: string;
  subtitle: string;
  chamineBasis: string;
  accentHex: string;
  keys: string[];
}

const MOTIVATION_GROUPS: MotivationGroup[] = [
  {
    id: 'acceptance',
    title: 'Conquista de Aceitação & Afeição',
    subtitle: 'Vínculo buscado por agrado, resgate ou expressão de dor',
    chamineBasis:
      'Segundo Shirzad Chamine, estes sabotadores tentam garantir pertencimento e afeto de forma indireta.',
    accentHex: '#F59E0B',
    keys: ['pleaser', 'victim'],
  },
  {
    id: 'control',
    title: 'Controle, Ordem & Desempenho',
    subtitle: 'Segurança apoiada em comando, perfeição ou entregas contínuas',
    chamineBasis:
      'Buscam reduzir incertezas dominando o ambiente, eliminando erros ou provando valor por conquistas.',
    accentHex: '#EF4444',
    keys: ['controller', 'stickler', 'hyper-achiever'],
  },
  {
    id: 'protection',
    title: 'Proteção pela Razão, Alerta ou Fuga',
    subtitle: 'Defesa emocional via análise, vigilância, evitação ou agitação',
    chamineBasis:
      'Afastam vulnerabilidade e conflitos pela hiper-racionalidade, antecipação de perigos ou fuga do desconforto.',
    accentHex: '#3B82F6',
    keys: ['hyper-rational', 'hyper-vigilant', 'avoider', 'restless'],
  },
];

const SHORT_SABOTEUR_LABELS: Record<string, string> = {
  avoider: 'O Esquivo',
  controller: 'Controlador',
  'hyper-achiever': 'Hiper-Realizador',
  victim: 'A Vítima',
  'hyper-rational': 'Hiper-Racional',
  'hyper-vigilant': 'Hipervigilante',
  restless: 'O Inquieto',
  pleaser: 'O Prestativo',
  stickler: 'O Insistente',
};

const TIER_HEX: Record<string, string> = {
  critical: '#EF4444',
  high: '#F97316',
  moderate: '#F59E0B',
  low: '#38BDF8',
  dormant: '#94A3B8',
};

export const SaboteursPanelCharts: React.FC<SaboteursPanelChartsProps> = ({
  scores,
  isDark = false,
}) => {
  // Ordered consistently around the radar in canonical Chamine grouping
  const orderedKeys = [
    'controller',
    'stickler',
    'hyper-achiever',
    'pleaser',
    'victim',
    'avoider',
    'restless',
    'hyper-vigilant',
    'hyper-rational',
  ];

  const byKey = new Map<string, SaboteurScoreItem>();
  scores.forEach((s) => byKey.set(s.saboteur.key, s));

  const radarItems = orderedKeys
    .map((k) => byKey.get(k))
    .filter((item): item is SaboteurScoreItem => Boolean(item));

  const top1 = scores[0];
  const top2 = scores[1];

  // Radar SVG Geometry (wide padding so labels never clip on mobile/desktop)
  const svgW = 540;
  const svgH = 410;
  const cx = svgW / 2;
  const cy = svgH / 2 + 4;
  const maxR = 110;
  const count = radarItems.length;

  const getPolar = (index: number, pct: number, radiusOverride?: number) => {
    const angle = ((Math.PI * 2) / count) * index - Math.PI / 2;
    const r = radiusOverride !== undefined ? radiusOverride : (Math.min(100, Math.max(0, pct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  const radarPolygon = radarItems
    .map((item, i) => {
      const pt = getPolar(i, item.percentage);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  // Motivation groups calculation
  const groupStats = MOTIVATION_GROUPS.map((grp) => {
    const members = grp.keys
      .map((k) => byKey.get(k))
      .filter((m): m is SaboteurScoreItem => Boolean(m))
      .sort((a, b) => b.percentage - a.percentage);
    const avgPct =
      members.length > 0
        ? Math.round(members.reduce((sum, m) => sum + m.percentage, 0) / members.length)
        : 0;
    const maxMember = members[0];
    return { ...grp, members, avgPct, maxMember };
  }).sort((a, b) => b.avgPct - a.avgPct);

  const dominantGroup = groupStats[0];

  // Tier distribution (Critical -> Dormant)
  const tierDistribution = [...TIERS]
    .reverse()
    .map((tier) => {
      const matched = scores.filter((s) => getTierForPercentage(s.percentage).key === tier.key);
      return {
        tier,
        count: matched.length,
        items: matched,
        sharePct: Math.round((matched.length / 9) * 100),
      };
    });

  // Overall average saboteur interference vs Sage calm margin
  const avgSaboteurPct =
    scores.length > 0
      ? Math.round(scores.reduce((sum, s) => sum + s.percentage, 0) / scores.length)
      : 0;
  const sageMarginPct = Math.max(0, 100 - avgSaboteurPct);
  const activeCount = scores.filter((s) => s.percentage >= 60).length;

  const donutR = 54;
  const donutCirc = 2 * Math.PI * donutR;
  const saboteurArc = (avgSaboteurPct / 100) * donutCirc;

  return (
    <div className="space-y-6">
      {/* Row 1: Radar + Motivação Emocional */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Chart 1: Radar dos 9 Sabotadores */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <Compass className="w-3.5 h-3.5" />
                <span>1. Radar dos 9 Sabotadores</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                Mapa Radial de Intensidade (%)
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
              0% a 100%
            </span>
          </div>

          <div className="flex items-center justify-center w-full">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full max-w-[460px] h-auto select-none"
              role="img"
              aria-label="Gráfico de Radar dos 9 Sabotadores da Mente"
            >
              {[20, 40, 60, 80, 100].map((lvl) => {
                const pts = radarItems
                  .map((_, i) => {
                    const p = getPolar(i, lvl);
                    return `${p.x},${p.y}`;
                  })
                  .join(' ');
                const isThreshold = lvl === 60;
                return (
                  <g key={lvl}>
                    <polygon
                      points={pts}
                      fill="none"
                      stroke={
                        isThreshold
                          ? isDark
                            ? 'rgba(245, 158, 11, 0.5)'
                            : 'rgba(217, 119, 6, 0.45)'
                          : isDark
                          ? '#1e293b'
                          : '#e2e8f0'
                      }
                      strokeWidth={isThreshold ? '1.3' : '1'}
                      strokeDasharray={isThreshold ? '4 3' : undefined}
                    />
                    <text
                      x={cx + 4}
                      y={cy - (lvl / 100) * maxR + 9}
                      fontSize="8.5"
                      fontFamily="monospace"
                      fill={isDark ? '#64748b' : '#94a3b8'}
                    >
                      {lvl}%
                    </text>
                  </g>
                );
              })}

              {radarItems.map((_, i) => {
                const edge = getPolar(i, 100);
                return (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={edge.x}
                    y2={edge.y}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                    strokeWidth="1"
                  />
                );
              })}

              <polygon
                points={radarPolygon}
                fill={isDark ? 'rgba(245, 158, 11, 0.24)' : 'rgba(245, 158, 11, 0.2)'}
                stroke="#F59E0B"
                strokeWidth="2.4"
              />

              {radarItems.map((item, i) => {
                const pt = getPolar(i, item.percentage);
                const isLeader =
                  item.saboteur.key === top1.saboteur.key || item.saboteur.key === top2.saboteur.key;
                return (
                  <circle
                    key={item.saboteur.key}
                    cx={pt.x}
                    cy={pt.y}
                    r={isLeader ? '5' : '3.8'}
                    fill={isLeader ? '#EF4444' : '#F59E0B'}
                    stroke={isDark ? '#0f172a' : '#ffffff'}
                    strokeWidth="1.8"
                  />
                );
              })}

              {radarItems.map((item, i) => {
                const pt = getPolar(i, 100, maxR + 22);
                const cosA = Math.cos(pt.angle);
                const sinA = Math.sin(pt.angle);
                let anchor: 'start' | 'middle' | 'end' = 'middle';
                if (cosA > 0.25) anchor = 'start';
                else if (cosA < -0.25) anchor = 'end';

                const baseY = sinA > 0.55 ? pt.y + 6 : sinA < -0.55 ? pt.y - 12 : pt.y - 4;
                const isLeader =
                  item.saboteur.key === top1.saboteur.key || item.saboteur.key === top2.saboteur.key;
                const label = SHORT_SABOTEUR_LABELS[item.saboteur.key] || item.saboteur.name;
                const lines = wrapMultiWordSvgLabel(label);
                const lineHeight = 12;
                const startY = baseY - (lines.length - 1) * lineHeight * (sinA < -0.55 ? 1 : 0.5);

                return (
                  <g key={`lbl-${item.saboteur.key}`}>
                    <text
                      x={pt.x}
                      y={startY}
                      textAnchor={anchor}
                      fontSize="10.5"
                      fontWeight={isLeader ? '800' : '600'}
                      fill={
                        isLeader
                          ? isDark
                            ? '#FCD34D'
                            : '#B45309'
                          : isDark
                          ? '#CBD5E1'
                          : '#334155'
                      }
                    >
                      {lines.map((line, lineIdx) => (
                        <tspan key={lineIdx} x={pt.x} dy={lineIdx === 0 ? 0 : lineHeight}>
                          {line}
                        </tspan>
                      ))}
                      <tspan
                        x={pt.x}
                        dy={lineHeight + 1}
                        textAnchor={anchor}
                        fontSize="9.5"
                        fontFamily="monospace"
                        fontWeight="700"
                        fill={isLeader ? '#EF4444' : isDark ? '#94A3B8' : '#64748B'}
                      >
                        {item.percentage}% ({item.score}/25)
                      </tspan>
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong>Leitura do Radar:</strong> A linha tracejada marca o limiar de <strong>60%</strong> (zona em que o sabotador passa a interferir na rotina). Seus maiores picos estão em{' '}
            <strong className="text-amber-700 dark:text-amber-300">{top1.saboteur.name} ({top1.percentage}%)</strong> e{' '}
            <strong className="text-amber-700 dark:text-amber-300">{top2.saboteur.name} ({top2.percentage}%)</strong>.
          </div>
        </div>

        {/* Chart 2: Agrupamento por Motivação Emocional (Chamine) */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  <Layers className="w-3.5 h-3.5" />
                  <span>2. Motivação Emocional (Chamine)</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  De Onde Nascem Seus Impulsos Automáticos
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                3 Eixos
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Na metodologia de Inteligência Positiva, os 9 cúmplices respondem a três estratégias emocionais de sobrevivência.
            </p>
          </div>

          <div className="space-y-3.5">
            {groupStats.map((grp, idx) => (
              <div
                key={grp.id}
                className={`p-4 rounded-xl border space-y-2.5 ${
                  idx === 0
                    ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-700/60'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {grp.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {grp.subtitle}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-lg font-black font-mono tabular-nums text-slate-900 dark:text-white">
                      {grp.avgPct}%
                    </span>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                      Média do eixo
                    </span>
                  </div>
                </div>

                <StandardPrecisionRuler
                  value={grp.avgPct}
                  accentColor={grp.accentHex}
                  ticks={[25, 50, 75]}
                  size="sm"
                />

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {grp.members.map((m) => (
                    <span
                      key={m.saboteur.key}
                      className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 tabular-nums"
                    >
                      {SHORT_SABOTEUR_LABELS[m.saboteur.key] || m.saboteur.name}: {m.percentage}%
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong>Eixo Predominante:</strong> <strong>{dominantGroup.title} ({dominantGroup.avgPct}%)</strong>. {dominantGroup.chamineBasis}
          </div>
        </div>
      </div>

      {/* Row 2: Distribuição por Faixas de Intensidade + Carga Saboteadora vs Margem do Sábio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Chart 3: Faixas Oficiais de Intensidade */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>3. Distribuição por Faixas de Risco</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Quantos Sabotadores Estão em Cada Faixa
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                {activeCount}/9 ativos (≥60%)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Classificação pelas cinco faixas oficiais de intensidade do inventário (de Dormente a Crítico).
            </p>
          </div>

          <div className="space-y-3">
            {tierDistribution.map(({ tier, count: tierCount, items }) => {
              const barHex = TIER_HEX[tier.key] || '#94A3B8';
              const widthPct = Math.round((tierCount / 9) * 100);
              return (
                <div
                  key={tier.key}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: barHex }}
                      />
                      <span className="font-bold text-slate-900 dark:text-white">{tier.label}</span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        ({tier.minPct}%–{tier.maxPct}%)
                      </span>
                    </div>
                    <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {tierCount} {tierCount === 1 ? 'sabotador' : 'sabotadores'}
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${tierCount > 0 ? Math.max(8, widthPct) : 0}%`,
                        backgroundColor: barHex,
                      }}
                    />
                  </div>

                  {items.length > 0 && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug pt-0.5">
                      {items.map((it) => `${it.saboteur.name} (${it.percentage}%)`).join(' · ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 4: Interferência Média vs Margem do Sábio + Papel do Crítico */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>4. Sabotadores × Mente Sábia</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Carga Saboteadora Média &amp; Espaço do Sábio
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                Inteligência Positiva
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Relação entre a pressão média dos 9 sabotadores medidos e a margem livre para respostas conscientes do Sábio.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
            {/* Donut SVG */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={donutR}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="14"
                  strokeOpacity={isDark ? 0.3 : 0.22}
                />
                <circle
                  cx="70"
                  cy="70"
                  r={donutR}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="14"
                  strokeDasharray={`${saboteurArc} ${donutCirc}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white leading-none">
                  {sageMarginPct}%
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mt-1">
                  Margem Sábio
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-amber-900 dark:text-amber-300 block">
                    Carga Média dos 9 Sabotadores
                  </span>
                  <span className="text-[11px] text-amber-800/80 dark:text-amber-200/80">
                    Média aritmética das 45 respostas
                  </span>
                </div>
                <span className="text-lg font-black font-mono tabular-nums text-amber-700 dark:text-amber-300">
                  {avgSaboteurPct}%
                </span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-emerald-900 dark:text-emerald-300 block">
                    Margem Disponível para o Sábio
                  </span>
                  <span className="text-[11px] text-emerald-800/80 dark:text-emerald-200/80">
                    Espaço mental sem interferência automática
                  </span>
                </div>
                <span className="text-lg font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                  {sageMarginPct}%
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
              <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>O Papel Universal d'O Crítico (The Judge)</span>
            </div>
            <p>
              Este teste pontua os <strong>9 Sabotadores Cúmplices</strong>. Na metodologia de Shirzad Chamine,{' '}
              <strong>O Crítico</strong> é o Sabotador Mestre presente em todas as pessoas — ele dispara a autocrítica e ativa seus líderes ({top1.saboteur.name} e {top2.saboteur.name}). Ao notar o julgamento e acionar o Sábio (curiosidade, empatia e ação calma), sua margem prática de clareza cresce rapidamente.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
