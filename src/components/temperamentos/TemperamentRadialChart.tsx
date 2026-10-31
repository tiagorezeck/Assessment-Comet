import React, { useState } from 'react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
} from '../../modules/temperamentos/original/temperamentProfilesData';
import {
  TraitScore,
  getTop5HighlightedTraits,
} from '../../modules/temperamentos/temperamentAlgorithm';
import { Sparkles, AlertCircle, Award, CheckCircle2, ShieldAlert } from 'lucide-react';

interface TemperamentRadialChartProps {
  title: string;
  subtitle: string;
  mode: 'qualidades' | 'debilidades';
  traits: TraitScore[];
  primary?: TemperamentKey;
  secondary?: TemperamentKey;
  width?: number;
  height?: number;
  showLegend?: boolean;
}

// Configuração Visual dos Quadrantes (Referência Visual da Imagem ChatGPT)
export const TEMPERAMENT_COLORS: Record<
  TemperamentKey,
  {
    name: string;
    element: string;
    stroke: string;
    fill: string;
    bgSector: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
  }
> = {
  colerico: {
    name: 'Colérico',
    element: 'Fogo',
    stroke: '#EF4444', // Vermelho (#FF3B30 / #EF4444)
    fill: '#EF4444',
    bgSector: 'rgba(239, 68, 68, 0.12)',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/40',
    badgeText: 'text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-300 dark:border-rose-800',
  },
  sanguineo: {
    name: 'Sanguíneo',
    element: 'Ar',
    stroke: '#F59E0B', // Amarelo Dourado (#FFC107 / #F59E0B)
    fill: '#F59E0B',
    bgSector: 'rgba(245, 158, 11, 0.12)',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/40',
    badgeText: 'text-amber-700 dark:text-amber-300',
    badgeBorder: 'border-amber-300 dark:border-amber-800',
  },
  fleumatico: {
    name: 'Fleumático',
    element: 'Água',
    stroke: '#10B981', // Verde (#22C55E / #10B981)
    fill: '#10B981',
    bgSector: 'rgba(16, 185, 129, 0.12)',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-300 dark:border-emerald-800',
  },
  melancolico: {
    name: 'Melancólico',
    element: 'Terra',
    stroke: '#3B82F6', // Azul (#3B82F6)
    fill: '#3B82F6',
    bgSector: 'rgba(59, 130, 246, 0.12)',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/40',
    badgeText: 'text-blue-700 dark:text-blue-300',
    badgeBorder: 'border-blue-300 dark:border-blue-800',
  },
};

export const TemperamentRadialChart: React.FC<TemperamentRadialChartProps> = ({
  title,
  subtitle,
  mode,
  traits,
  primary = 'colerico',
  secondary = 'sanguineo',
  width = 820,
  height = 680,
  showLegend = true,
}) => {
  const [activeTrait, setActiveTrait] = useState<TraitScore | null>(null);

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.25; // Raio proporcional otimizado

  // Ordem sequencial dos 4 quadrantes (Top: Colérico, Right: Sanguíneo, Bottom: Fleumático, Left: Melancólico)
  const tempOrder: TemperamentKey[] = ['colerico', 'sanguineo', 'fleumatico', 'melancolico'];

  // Agrupa os traços por temperamento
  const groupedTraits: Record<TemperamentKey, TraitScore[]> = {
    colerico: traits.filter((t) => t.temperament === 'colerico'),
    sanguineo: traits.filter((t) => t.temperament === 'sanguineo'),
    fleumatico: traits.filter((t) => t.temperament === 'fleumatico'),
    melancolico: traits.filter((t) => t.temperament === 'melancolico'),
  };

  // Mapeia ângulos e coordenadas exatas com escalonamento em 3 níveis de raio (1.14x, 1.34x, 1.54x)
  // garantindo ZERO sobreposição de palavras (Resoluto/Independente, Decidido/Líder, Cumpridor/Tranquilo, etc.)
  const traitAnglesAndCoords: Array<
    TraitScore & {
      x: number;
      y: number;
      angle: number;
      labelX: number;
      labelY: number;
      labelRadius: number;
      kIndex: number;
    }
  > = [];

  const radiusStaggerTiers = [1.14, 1.34, 1.54];

  tempOrder.forEach((temp, k) => {
    const list = groupedTraits[temp] || [];
    const count = list.length;
    const baseAngle = -Math.PI / 2 + k * (Math.PI / 2); // -90°, 0°, 90°, 180°
    const spanAngle = Math.PI * 0.44; // ~79° de amplitude dentro de cada quadrante

    list.forEach((t, i) => {
      const angleOffset = count > 1 ? (i / (count - 1) - 0.5) * spanAngle : 0;
      const angle = baseAngle + angleOffset;
      const r = (t.value / 100) * radius;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);

      // Aplica o padrão em 3 níveis para desviar completamente rótulos adjacentes em 33px de raio
      const staggerMultiplier = radiusStaggerTiers[i % radiusStaggerTiers.length];
      const labelRadius = radius * staggerMultiplier;
      const labelX = cx + labelRadius * Math.cos(angle);
      const labelY = cy + labelRadius * Math.sin(angle);

      traitAnglesAndCoords.push({
        ...t,
        x,
        y,
        angle,
        labelX,
        labelY,
        labelRadius,
        kIndex: k,
      });
    });
  });

  // Calcula os 5 destaques (3 do 1º temperamento + 2 do 2º temperamento)
  const highlighted = getTop5HighlightedTraits(traits, primary, secondary);

  // Informações dos dois temperamentos em evidência
  const pInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.colerico;
  const sInfo = TEMPERAMENTS_BASE[secondary] || TEMPERAMENTS_BASE.sanguineo;
  const pColor = TEMPERAMENT_COLORS[primary] || TEMPERAMENTS_BASE.colerico;
  const sColor = TEMPERAMENT_COLORS[secondary] || TEMPERAMENTS_BASE.sanguineo;

  // Anéis de grade circulares (25%, 50%, 75%, 100%)
  const gridRings = [25, 50, 75, 100];

  return (
    <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 backdrop-blur-xl shadow-xl flex flex-col justify-between space-y-6 select-none">
      {/* ── HEADER DO GRÁFICO ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
            {mode === 'qualidades' ? (
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
            )}
            <span>Mapeamento Radial · {mode === 'qualidades' ? '36 Qualidades' : '32 Debilidades'}</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        {/* Indicador do Traço Selecionado ao passar o mouse */}
        {activeTrait && (
          <div className="px-3.5 py-1.5 rounded-2xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/40 text-xs font-bold text-amber-800 dark:text-amber-300 animate-in fade-in duration-150 shrink-0">
            {activeTrait.label}: <strong className="font-mono text-sm">{activeTrait.value}%</strong> (
            {TEMPERAMENT_COLORS[activeTrait.temperament].name})
          </div>
        )}
      </div>

      {/* ── CORPO PRINCIPAL: GRÁFICO RADAR (8 COLS ESQUERDA) + CARDS DE DESTAQUE (4 COLS DIREITA) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* COLUNA ESQUERDA: GRÁFICO RADAR DE 4 QUADRANTES COLORIDOS */}
        <div className="lg:col-span-8 flex flex-col items-center justify-center relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto max-w-[760px] overflow-visible"
          >
            <defs>
              {/* Radial Gradients per Temperament */}
              <radialGradient id="grad-colerico" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0.30" />
              </radialGradient>
              <radialGradient id="grad-sanguineo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.30" />
              </radialGradient>
              <radialGradient id="grad-fleumatico" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.30" />
              </radialGradient>
              <radialGradient id="grad-melancolico" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.30" />
              </radialGradient>
            </defs>

            {/* 1. ANÉIS DE GRADE CIRCULARES (4 NÍVEIS CONCÊNTRICOS) */}
            {gridRings.map((rPct) => {
              const r = (rPct / 100) * radius;
              return (
                <g key={rPct}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke="#94a3b8"
                    strokeDasharray={rPct === 100 ? 'none' : '3 3'}
                    strokeWidth={rPct === 100 ? 1.5 : 0.8}
                    opacity={rPct === 100 ? 0.45 : 0.25}
                  />
                  <text
                    x={cx + 5}
                    y={cy - r + 3}
                    fontSize="10"
                    fontWeight="800"
                    fill="#94a3b8"
                    className="font-mono select-none"
                  >
                    {rPct}%
                  </text>
                </g>
              );
            })}

            {/* 2. LINHAS DOS EIXOS PRINCIPAIS (CRUZ VERTICAL/HORIZONTAL) */}
            <line x1={cx} y1={cy - radius * 1.08} x2={cx} y2={cy + radius * 1.08} stroke="#cbd5e1" strokeWidth="1.2" opacity="0.4" />
            <line x1={cx - radius * 1.08} y1={cy} x2={cx + radius * 1.08} y2={cy} stroke="#cbd5e1" strokeWidth="1.2" opacity="0.4" />

            {/* 3. PÉTALAS POLIGONAIS DE CADA UM DOS 4 QUADRANTES COLORIDOS */}
            {tempOrder.map((temp) => {
              const items = traitAnglesAndCoords.filter((t) => t.temperament === temp);
              if (items.length === 0) return null;

              // Constrói o caminho de pétala preenchida do quadrante: (cx, cy) -> pontos do quadrante -> (cx, cy)
              const pointsStr =
                `${cx},${cy} ` +
                items.map((t) => `${t.x},${t.y}`).join(' ') +
                ` ${cx},${cy}`;

              const color = TEMPERAMENT_COLORS[temp];

              return (
                <polygon
                  key={`sector_polygon_${temp}`}
                  points={pointsStr}
                  fill={`url(#grad-${temp})`}
                  fillOpacity={mode === 'qualidades' ? 0.85 : 0.75}
                  stroke={color.stroke}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  className="transition-all duration-300 hover:fill-opacity-95"
                />
              );
            })}

            {/* 4. LINHAS DE GUIA TRACEJADAS PARA RÓTULOS ESCALONADOS */}
            {traitAnglesAndCoords.map((t) => {
              const color = TEMPERAMENT_COLORS[t.temperament].stroke;
              // Desenha linha de guia se o rótulo estiver deslocado radially
              if (t.labelRadius <= radius * 1.16) return null;

              // Ponto inicial na borda do radar (ou ponto do traço)
              const guideStartX = cx + radius * Math.cos(t.angle);
              const guideStartY = cy + radius * Math.sin(t.angle);

              return (
                <line
                  key={`guide_${t.id}`}
                  x1={guideStartX}
                  y1={guideStartY}
                  x2={t.labelX}
                  y2={t.labelY}
                  stroke={color}
                  strokeWidth="0.9"
                  strokeDasharray="2 2"
                  opacity="0.45"
                />
              );
            })}

            {/* 5. VÉRTICES E PONTOS DO RADAR COM MOUSEOVER */}
            {traitAnglesAndCoords.map((t) => {
              const color = TEMPERAMENT_COLORS[t.temperament].stroke;
              const isHovered = activeTrait?.id === t.id;

              return (
                <circle
                  key={`dot_${t.id}`}
                  cx={t.x}
                  cy={t.y}
                  r={isHovered ? 7.5 : 4.5}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="1.8"
                  className="cursor-pointer transition-all duration-150 hover:scale-125"
                  onMouseEnter={() => setActiveTrait(t)}
                  onMouseLeave={() => setActiveTrait(null)}
                />
              );
            })}

            {/* 6. RÓTULOS ANGULARES DAS CARACTERÍSTICAS (ORGANIZAÇÃO PERFEITA SEM SOBREPOSIÇÃO) */}
            {traitAnglesAndCoords.map((t) => {
              const cos = Math.cos(t.angle);
              const sin = Math.sin(t.angle);

              let textAnchor: 'start' | 'end' | 'middle' = 'middle';
              let dominantBaseline: 'central' | 'auto' | 'hanging' = 'central';

              if (cos > 0.05) textAnchor = 'start';
              else if (cos < -0.05) textAnchor = 'end';
              else textAnchor = 'middle';

              if (sin < -0.35) dominantBaseline = 'auto';
              else if (sin > 0.35) dominantBaseline = 'hanging';
              else dominantBaseline = 'central';

              const isHovered = activeTrait?.id === t.id;
              const colorInfo = TEMPERAMENT_COLORS[t.temperament];

              return (
                <text
                  key={`label_${t.id}`}
                  x={t.labelX}
                  y={t.labelY}
                  textAnchor={textAnchor}
                  dominantBaseline={dominantBaseline}
                  fontSize={isHovered ? '13.5' : '11.5'}
                  fontWeight={isHovered ? '900' : '800'}
                  fill={colorInfo.stroke}
                  className="transition-all cursor-pointer font-sans select-none tracking-tight"
                  onMouseEnter={() => setActiveTrait(t)}
                  onMouseLeave={() => setActiveTrait(null)}
                >
                  {t.label}
                </text>
              );
            })}

            {/* 7. RÓTULOS PRINCIPAIS DOS QUADRANTES (POSICIONADOS E DESTACADOS) */}
            {/* Colérico - Top */}
            <text
              x={cx}
              y={cy - radius * 1.76}
              textAnchor="middle"
              fontSize="15"
              fontWeight="900"
              fill="#EF4444"
              className="uppercase font-serif tracking-widest"
            >
              COLÉRICO (FOGO)
            </text>

            {/* Sanguíneo - Right */}
            <text
              x={cx + radius * 1.94}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="15"
              fontWeight="900"
              fill="#F59E0B"
              writingMode="vertical-rl"
              style={{ writingMode: 'vertical-rl' }}
              className="uppercase font-serif tracking-widest"
            >
              SANGUÍNEO (AR)
            </text>

            {/* Fleumático - Bottom */}
            <text
              x={cx}
              y={cy + radius * 1.76}
              textAnchor="middle"
              fontSize="15"
              fontWeight="900"
              fill="#10B981"
              className="uppercase font-serif tracking-widest"
            >
              FLEUMÁTICO (ÁGUA)
            </text>

            {/* Melancólico - Left */}
            <text
              x={cx - radius * 1.94}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="15"
              fontWeight="900"
              fill="#3B82F6"
              writingMode="vertical-rl"
              style={{ writingMode: 'vertical-rl' }}
              className="uppercase font-serif tracking-widest"
            >
              MELANCÓLICO (TERRA)
            </text>
          </svg>
        </div>

        {/* COLUNA DIREITA: CARDS DE DESTAQUE DOS 5 TRAÇOS (3 PRIMÁRIO + 2 SECUNDÁRIO) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  5 Características em Destaque
                </h4>
              </div>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                3 {pInfo.name} + 2 {sInfo.name}
              </span>
            </div>

            {/* Bloco 1: 3 do Temperamento Primário */}
            <div className="space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider flex items-center justify-between" style={{ color: pColor.stroke }}>
                <span>1. Temperamento Primário ({pInfo.name})</span>
                <span className="text-[10px] font-mono text-slate-400">Top 3</span>
              </div>
              <div className="space-y-2">
                {highlighted.primaryTop3.map((item) => (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-xl border ${pColor.badgeBg} ${pColor.badgeBorder} flex items-center justify-between text-xs transition-all hover:scale-[1.01]`}
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: pColor.stroke }} />
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {item.label}
                      </span>
                    </div>
                    <span className="font-mono font-black text-sm" style={{ color: pColor.stroke }}>
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bloco 2: 2 do Temperamento Secundário */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-black uppercase tracking-wider flex items-center justify-between" style={{ color: sColor.stroke }}>
                <span>2. Temperamento Secundário ({sInfo.name})</span>
                <span className="text-[10px] font-mono text-slate-400">Top 2</span>
              </div>
              <div className="space-y-2">
                {highlighted.secondaryTop2.map((item) => (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-xl border ${sColor.badgeBg} ${sColor.badgeBorder} flex items-center justify-between text-xs transition-all hover:scale-[1.01]`}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: sColor.stroke }} />
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {item.label}
                      </span>
                    </div>
                    <span className="font-mono font-black text-sm" style={{ color: sColor.stroke }}>
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── LEGENDA NO RODAPÉ DO GRÁFICO (EXATA DA IMAGEM DE REFERÊNCIA) ── */}
      {showLegend && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          {/* Colérico (Fogo) */}
          <div className="p-3 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-rose-600 dark:text-rose-400 font-serif">C</span>
              <div>
                <span className="text-xs font-black text-slate-900 dark:text-white block">
                  COLÉRICO
                </span>
                <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold block">
                  🔥 Fogo · Ação & Liderança
                </span>
              </div>
            </div>
          </div>

          {/* Sanguíneo (Ar) */}
          <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-amber-600 dark:text-amber-400 font-serif">S</span>
              <div>
                <span className="text-xs font-black text-slate-900 dark:text-white block">
                  SANGUÍNEO
                </span>
                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold block">
                  💨 Ar · Conexão & Entusiasmo
                </span>
              </div>
            </div>
          </div>

          {/* Fleumático (Água) */}
          <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400 font-serif">F</span>
              <div>
                <span className="text-xs font-black text-slate-900 dark:text-white block">
                  FLEUMÁTICO
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">
                  🌊 Água · Serenidade & Paz
                </span>
              </div>
            </div>
          </div>

          {/* Melancólico (Terra) */}
          <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-blue-600 dark:text-blue-400 font-serif">M</span>
              <div>
                <span className="text-xs font-black text-slate-900 dark:text-white block">
                  MELANCÓLICO
                </span>
                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold block">
                  ⛰️ Terra · Rigor & Perfeição
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
