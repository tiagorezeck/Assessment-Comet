import React, { useId, useMemo } from 'react';
import {
  Palette,
  Compass,
  Zap,
  AlertTriangle,
  TrendingUp,
  Sun,
  Award,
  Layers,
  Info,
  Grid3X3,
} from 'lucide-react';
import {
  CHROMATIC_BALANCE_CONTENT,
  CHROMATIC_COLORS_META,
  CHROMATIC_EIGHT_ARCHETYPES,
  CHROMATIC_SEPARATION_TEMPLATES,
  ChromaticColorKey,
  TypixDiscoveryResult,
  interpolateWheelHex,
  resolveUnifiedChromaticPosition,
} from '../../modules/temperamentos/typixDiscoveryData';
import { CromaticasChart } from '../CromaticasChart';

interface TypixChromaticReportTabProps {
  result: TypixDiscoveryResult;
  personName: string;
  compact?: boolean;
  sectionMode?: 'all' | 'wheel-page' | 'matrix-page';
}

const TEMPERAMENT_ORDER: readonly ChromaticColorKey[] = ['Red', 'Yellow', 'Green', 'Blue'] as const;

/** Roda cromática de 8 posições em degradê contínuo alinhada à Matriz 5x5 */
export const TypixDiscoveryWheelSvg: React.FC<{
  result: TypixDiscoveryResult;
  size?: number;
}> = ({ result, size = 320 }) => {
  const uid = useId().replace(/:/g, '');
  const radialGradId = `typix-wheel-radial-${uid}`;

  const cx = 200;
  const cy = 170;
  const outerR = 114;
  const innerR = 48;
  const labelR = 128;

  const unified = useMemo(
    () => resolveUnifiedChromaticPosition(result.percentages),
    [result.percentages]
  );

  const polarToXY = (deg: number, r: number) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const donutArc = (startDeg: number, endDeg: number, rIn: number, rOut: number) => {
    const p1 = polarToXY(startDeg, rOut);
    const p2 = polarToXY(endDeg, rOut);
    const p3 = polarToXY(endDeg, rIn);
    const p4 = polarToXY(startDeg, rIn);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${rOut} ${rOut} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${rIn} ${rIn} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} Z`;
  };

  // 96 fatias angulares (3.75° cada) interpoladas no mesmo espaço RGB da Matriz 5x5
  const gradientSlices = useMemo(() => {
    const count = 96;
    const step = 360 / count;
    const items: Array<{ d: string; fill: string; key: number }> = [];
    for (let i = 0; i < count; i++) {
      const startDeg = i * step;
      const endDeg = startDeg + step + 0.45; // leve sobreposição para evitar costuras subpixel
      const midDeg = startDeg + step / 2;
      items.push({
        key: i,
        d: donutArc(startDeg, endDeg, innerR, outerR),
        fill: interpolateWheelHex(midDeg, 0.96),
      });
    }
    return items;
  }, []);

  // Posição do marcador no mesmo referencial 2D (x: Controlado->Aberto, y: Assertivo->Receptivo)
  const dotRadius =
    innerR + (outerR - innerR) * Math.max(0.18, Math.min(0.88, unified.radius * 1.45));
  const dotX = cx + Math.cos(unified.angleRad) * dotRadius;
  const dotY = cy + Math.sin(unified.angleRad) * dotRadius;
  const dominantMeta = CHROMATIC_COLORS_META[unified.archetype.colorKey];

  return (
    <svg
      viewBox="0 0 400 340"
      style={{ width: '100%', maxWidth: `${size}px`, height: 'auto' }}
      className="mx-auto select-none"
      role="img"
      aria-label={`Roda Cromática em Degradê — Arquétipo ${unified.archetype.label}`}
    >
      <defs>
        {/* Suavização radial do centro para a borda, espelhando o centro equilibrado da Matriz */}
        <radialGradient id={radialGradId} cx="50%" cy="50%" r="50%">
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.46" />
          <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Anel base sutil */}
      <circle
        cx={cx}
        cy={cy}
        r={outerR + 3}
        className="fill-slate-100 dark:fill-slate-800/80"
      />

      {/* Degradê contínuo de 360° */}
      <g>
        {gradientSlices.map((s) => (
          <path key={s.key} d={s.d} fill={s.fill} stroke={s.fill} strokeWidth={0.4} />
        ))}
      </g>

      {/* Suavização radial interna */}
      <path
        d={`${donutArc(0, 180, innerR, outerR)} ${donutArc(180, 360, innerR, outerR)}`}
        fill={`url(#${radialGradId})`}
        pointerEvents="none"
      />

      {/* Realce sutil no arco externo do arquétipo ativo */}
      <path
        d={donutArc(unified.archetype.startDeg, unified.archetype.endDeg, outerR - 4, outerR + 1.5)}
        fill={dominantMeta.hex}
        fillOpacity={0.95}
        stroke="#FFFFFF"
        strokeWidth={1.2}
      />

      {/* Divisores dos 4 quadrantes (0°, 90°, 180°, 270°) e dos 8 arquétipos (45°) */}
      {CHROMATIC_EIGHT_ARCHETYPES.map((arch) => {
        const isMajorAxis = arch.startDeg % 90 === 0;
        const pIn = polarToXY(arch.startDeg, innerR);
        const pOut = polarToXY(arch.startDeg, outerR);
        const pLabel = polarToXY(arch.centerDeg, labelR);
        const cos = Math.cos((arch.centerDeg * Math.PI) / 180);
        const textAnchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle';
        const isActive = arch.id === unified.archetype.id;
        const archColor = CHROMATIC_COLORS_META[arch.colorKey];

        return (
          <g key={arch.id}>
            <line
              x1={pIn.x}
              y1={pIn.y}
              x2={pOut.x}
              y2={pOut.y}
              stroke={isMajorAxis ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.42)'}
              strokeWidth={isMajorAxis ? 1.8 : 1.1}
              strokeDasharray={isMajorAxis ? undefined : '3 3'}
            />
            <text
              x={pLabel.x}
              y={pLabel.y}
              textAnchor={textAnchor}
              dominantBaseline="middle"
              className={
                isActive
                  ? 'font-extrabold'
                  : 'fill-slate-600 dark:fill-slate-300 font-semibold'
              }
              style={{
                fontSize: isActive ? '10px' : '9px',
                letterSpacing: '0.03em',
                fill: isActive ? archColor.hex : undefined,
              }}
            >
              {arch.label.toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* Borda interna e círculo central */}
      <circle
        cx={cx}
        cy={cy}
        r={innerR}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2}
      />
      <circle
        cx={cx}
        cy={cy}
        r={innerR - 2}
        className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700"
        strokeWidth={1.5}
      />

      <text
        x={cx}
        y={cy - 10}
        textAnchor="middle"
        className="font-black"
        style={{ fontSize: '15px', fill: dominantMeta.hex }}
      >
        {result.percentages[unified.archetype.colorKey]}%
      </text>
      <text
        x={cx}
        y={cy + 5}
        textAnchor="middle"
        className="fill-slate-900 dark:fill-white font-bold"
        style={{ fontSize: '9.5px', letterSpacing: '0.02em' }}
      >
        {unified.archetype.label.toUpperCase()}
      </text>
      <text
        x={cx}
        y={cy + 17}
        textAnchor="middle"
        className="fill-slate-500 dark:fill-slate-400 font-medium"
        style={{ fontSize: '8px' }}
      >
        {unified.archetype.temperamentLabel}
      </text>

      {/* Marcador de posição do participante com a cor exata interpolada */}
      <circle cx={dotX} cy={dotY} r={10.5} fill="#FFFFFF" fillOpacity={0.96} />
      <circle
        cx={dotX}
        cy={dotY}
        r={7.5}
        fill={unified.hex}
        stroke="#0F172A"
        strokeWidth={2}
      />
    </svg>
  );
};

export const TypixChromaticReportTab: React.FC<TypixChromaticReportTabProps> = ({
  result,
  personName,
  compact = false,
  sectionMode = 'all',
}) => {
  const unified = useMemo(
    () => resolveUnifiedChromaticPosition(result.percentages),
    [result.percentages]
  );

  const dominantMeta = CHROMATIC_COLORS_META[result.dominant];
  const secondaryMeta = CHROMATIC_COLORS_META[result.secondary];
  const weakestKey = result.ranking[result.ranking.length - 1];
  const weakestMeta = CHROMATIC_COLORS_META[weakestKey];
  const archetypeColorMeta = CHROMATIC_COLORS_META[unified.archetype.colorKey];

  const balanceInfo = CHROMATIC_BALANCE_CONTENT[result.spreadBand];
  const separationText = CHROMATIC_SEPARATION_TEMPLATES[result.separationBand]
    .replace('{first}', `${dominantMeta.temperamentLabel} (${dominantMeta.short})`)
    .replace('{second}', `${secondaryMeta.temperamentLabel} (${secondaryMeta.short})`)
    .replace('{gap}', String(result.separationGap));

  const showBridgeAndWheel = sectionMode === 'all' || sectionMode === 'wheel-page';
  const showMatrixBlock = sectionMode === 'all' || sectionMode === 'matrix-page';

  return (
    <div className={compact ? 'space-y-3' : 'space-y-6'}>
      {result.isFallbackProjection && showBridgeAndWheel && (
        <div className="p-3 rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <span>
            Este registro foi realizado antes da unificação do questionário cromático (50 questões). Os percentuais abaixo exibem uma projeção calibrada a partir dos 4 Temperamentos; ao refazer a avaliação, o inventário completo será aplicado.
          </span>
        </div>
      )}

      {/* 1. HERO CROMÁTICO + PONTE COM OS 4 TEMPERAMENTOS */}
      {showBridgeAndWheel && (
        <div className={`${compact ? 'p-4 space-y-3.5' : 'p-5 sm:p-6 space-y-5'} rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Palette className="w-4 h-4 shrink-0" style={{ color: archetypeColorMeta.hex }} />
                <span>Relatório Cromático &amp; 4 Temperamentos</span>
                <span aria-hidden="true">·</span>
                <span>{personName}</span>
                <span aria-hidden="true">·</span>
                <span>{unified.axesLabel}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                {unified.archetype.label} — {archetypeColorMeta.temperamentLabel} ({archetypeColorMeta.label})
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                {unified.archetype.description} {dominantMeta.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 shrink-0 text-center">
              <div className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <div className="text-[10px] font-bold uppercase text-slate-500">Dominante</div>
                <div className="text-xs sm:text-sm font-black tabular-nums" style={{ color: dominantMeta.hex }}>
                  {dominantMeta.temperamentLabel} {result.percentages[result.dominant]}%
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <div className="text-[10px] font-bold uppercase text-slate-500">Secundário</div>
                <div className="text-xs sm:text-sm font-black tabular-nums" style={{ color: secondaryMeta.hex }}>
                  {secondaryMeta.temperamentLabel} {result.percentages[result.secondary]}%
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <div className="text-[10px] font-bold uppercase text-slate-500">Menor Uso</div>
                <div className="text-xs sm:text-sm font-black tabular-nums text-slate-700 dark:text-slate-300">
                  {weakestMeta.temperamentLabel} {result.percentages[weakestKey]}%
                </div>
              </div>
            </div>
          </div>

          {/* Mapeamento nos 4 Temperamentos Clássicos */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Correspondência nos 4 Temperamentos e 8 Arquétipos
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                Arquétipo ativo: <strong style={{ color: archetypeColorMeta.hex }}>{unified.archetype.label}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TEMPERAMENT_ORDER.map((colorKey) => {
                const meta = CHROMATIC_COLORS_META[colorKey];
                const pct = result.percentages[colorKey];
                const dev = pct - 25;
                const isActiveTemp = unified.archetype.colorKey === colorKey;
                const pairLabels = meta.archetypePair.map(
                  (id) => CHROMATIC_EIGHT_ARCHETYPES.find((a) => a.id === id)
                );

                return (
                  <div
                    key={colorKey}
                    className="p-3.5 rounded-xl border transition-colors space-y-2 bg-slate-50/70 dark:bg-slate-950/50"
                    style={{
                      borderColor: isActiveTemp ? meta.hex : undefined,
                      boxShadow: isActiveTemp ? `inset 0 0 0 1px ${meta.hex}35` : undefined,
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {meta.temperamentLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {meta.short} · {meta.element}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-lg font-black leading-none" style={{ color: meta.hex }}>
                          {pct}%
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {dev >= 0 ? `+${dev}%` : `${dev}%`}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-1 text-[11px]">
                      {pairLabels.map((arch) => {
                        if (!arch) return null;
                        const isArchActive = arch.id === unified.archetype.id;
                        return (
                          <span
                            key={arch.id}
                            className={`px-2 py-0.5 rounded-md font-semibold truncate ${
                              isArchActive
                                ? 'text-white font-bold'
                                : 'text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                            }`}
                            style={isArchActive ? { backgroundColor: meta.hex } : undefined}
                          >
                            {arch.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. RODA CROMÁTICA DEGRADÊ + MATRIZ CROMÁTICA 5×5 (LADO A LADO E MAIORES NO MODO PAISAGEM) */}
      {(showBridgeAndWheel || showMatrixBlock) && (
        <div
          className={
            sectionMode === 'all'
              ? 'grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch'
              : 'space-y-4'
          }
        >
          {/* RODA CROMÁTICA DEGRADÊ (8 ARQUÉTIPOS) */}
          {showBridgeAndWheel && (
            <div
              className={`${
                compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'
              } rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 flex flex-col justify-between`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 shrink-0" style={{ color: archetypeColorMeta.hex }} />
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Roda Cromática Degradê (8 Posições)
                  </h4>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Arquétipo:</span>
                  <span
                    className="px-2.5 py-0.5 rounded-md font-extrabold border"
                    style={{
                      backgroundColor: `${unified.hex}18`,
                      borderColor: `${unified.hex}55`,
                      color: archetypeColorMeta.hex,
                    }}
                  >
                    {unified.archetype.label}
                  </span>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center py-3">
                <TypixDiscoveryWheelSvg
                  result={result}
                  size={compact ? 380 : 520}
                />
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2">
                {/* Informação relevante adicional acima do card do Observador */}
                <div className="grid grid-cols-2 gap-2 pb-2 mb-2 border-b border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Eixos Comportamentais:</span>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{unified.axesLabel}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Nitidez do Arquétipo:</span>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{Math.round(unified.radius * 100)}% de Coerência Vetorial</div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                      style={{ backgroundColor: unified.hex }}
                    />
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {unified.archetype.label}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      · {unified.archetype.subtitle}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {unified.archetype.temperamentLabel} +{' '}
                    {unified.archetype.secondaryTemperamentLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {unified.archetype.description}
                </p>
              </div>
            </div>
          )}

          {/* MATRIZ CROMÁTICA 5x5 (EIXOS DOS 4 TEMPERAMENTOS) */}
          {showMatrixBlock && (
            <div
              className={`${
                compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'
              } rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 flex flex-col justify-between`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4 shrink-0" style={{ color: archetypeColorMeta.hex }} />
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    Matriz Cromática 5×5
                  </h4>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Arquétipo:</span>
                  <span
                    className="px-2.5 py-0.5 rounded-md font-extrabold border"
                    style={{
                      backgroundColor: `${unified.hex}18`,
                      borderColor: `${unified.hex}55`,
                      color: archetypeColorMeta.hex,
                    }}
                  >
                    {unified.archetype.label}
                  </span>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center py-2">
                <CromaticasChart
                  personName={personName}
                  sourceMode="typix"
                  typixPercentages={result.percentages}
                  scores={{
                    D: result.percentages.Red,
                    I: result.percentages.Yellow,
                    S: result.percentages.Green,
                    C: result.percentages.Blue,
                  }}
                />
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-1">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Posição Sincronizada na Matriz
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  A Matriz posiciona sua mistura dos 4 Temperamentos em{' '}
                  <strong style={{ color: archetypeColorMeta.hex }}>
                    {unified.archetype.label}
                  </strong>{' '}
                  ({unified.archetype.temperamentLabel} com traço{' '}
                  {unified.archetype.secondaryTemperamentLabel}), preservando a mesma cor e orientação da Roda Cromática.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. DISTRIBUIÇÃO DAS 4 ENERGIAS (EXIBIDA EM ALL OU WHEEL-PAGE) */}
      {showBridgeAndWheel && (
        <div className={`${compact ? 'p-4 space-y-2.5' : 'p-5 space-y-3.5'} rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80`}>
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" />
              <span>Distribuição das 4 Energias Cromáticas &amp; Temperamentos</span>
            </h4>
            <span className="text-[11px] font-mono text-slate-500 tabular-nums">
              Base: {result.answered} questões
            </span>
          </div>

          <div className="space-y-3">
            {result.ranking.map((colorKey) => {
              const meta = CHROMATIC_COLORS_META[colorKey];
              const pct = result.percentages[colorKey];
              const mean = result.means[colorKey];
              const deviation = pct - 25;
              return (
                <div key={colorKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.hex }}
                      />
                      <span className="font-bold text-slate-900 dark:text-white">
                        {meta.temperamentLabel} · {meta.label}
                      </span>
                      <span className="text-slate-400 text-[11px] hidden sm:inline">
                        · {meta.archetypeHint}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="text-[11px] text-slate-500">
                        {deviation >= 0 ? `+${deviation}%` : `${deviation}%`} vs 25%
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {mean.toFixed(1)}/6
                      </span>
                      <span className="font-black text-slate-900 dark:text-white w-9 text-right">
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: meta.hex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. FORMA DO PERFIL & SEPARAÇÃO (EXIBIDA EM ALL OU MATRIX-PAGE) */}
      {showMatrixBlock && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>Forma do Perfil · {balanceInfo.label}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {balanceInfo.description}
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              <span>Separação entre Energias</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {separationText}
            </p>
          </div>
        </div>
      )}

      {/* 6. FORÇAS, RISCOS, ALAVANCAS & DIA IDEAL (COMPACTO EM MATRIX-PAGE, COMPLETO EM ALL) */}
      {showMatrixBlock && (!compact || sectionMode === 'matrix-page') && (
        <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}>
          <div className="p-4 sm:p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              <span>Forças ({dominantMeta.temperamentLabel} · {dominantMeta.short})</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {dominantMeta.strengths.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold" aria-hidden="true">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {!compact && (
            <div className="p-4 sm:p-5 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Riscos &amp; Pontos Cegos</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                {dominantMeta.pitfalls.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-rose-600 dark:text-rose-400 font-bold" aria-hidden="true">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-4 sm:p-5 rounded-2xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              <span>Alavancas de Desenvolvimento</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {dominantMeta.development.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold" aria-hidden="true">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {!compact && showMatrixBlock && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Sun className="w-4 h-4" />
              <span>Em Um Bom Dia ({dominantMeta.temperamentLabel} · {dominantMeta.label})</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {dominantMeta.goodDay}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>No Seu Dia de Alta Performance</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {dominantMeta.strongDay}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TypixChromaticReportTab;

