import React, { useState, useMemo } from 'react';
import { DiscScores, calcular12Tracos, TraitResult } from './ReguaTracosDISC';
import {
  calcularRadarPontosFortes,
  calcularRadarPontosFracos,
  RadarCharacteristicItem,
} from '../utils/discRadarScores';
import {
  Check,
  RotateCcw,
  Info,
  SlidersHorizontal,
  Eye,
  Sparkles,
  AlertTriangle,
  Compass,
  Layers,
} from 'lucide-react';

export interface RadarDiscCometProps {
  personName?: string;
  natural: DiscScores;
  adapted: DiscScores;
  current: DiscScores;
  sectionsToShow?: ('comet' | 'fortes' | 'fracos')[];
  hideTopTabs?: boolean;
}

export type RadarCategory = 'comet' | 'fortes' | 'fracos' | 'all';

interface GenericAxisItem {
  key: string;
  label: string;
  subtitle: string;
  factorTag?: 'D' | 'I' | 'S' | 'C';
  formula?: string;
  natural: number;
  adapted: number;
  current: number;
  delta: number; // adapted - natural
  description?: string;
  areaNome?: string;
}

export const RadarDiscComet: React.FC<RadarDiscCometProps> = ({
  personName = 'Participante',
  natural,
  adapted,
  current,
  sectionsToShow,
  hideTopTabs = false,
}) => {
  // Aba principal de radar: Perfil Geral, Pontos Fortes, Pontos Fracos ou Todos
  const [activeTab, setActiveTab] = useState<RadarCategory>('all');

  // Sub-modo do Radar Geral: 12 Características Comportamentais ou 4 Fatores DISC
  const [cometMode, setCometMode] = useState<'12traits' | '4disc'>('12traits');

  // Controles independentes de visualização das 3 séries (Default: todas ativas)
  const [showNatural, setShowNatural] = useState<boolean>(true);
  const [showAdapted, setShowAdapted] = useState<boolean>(true);
  const [showCurrent, setShowCurrent] = useState<boolean>(true);

  // Hover state para tooltip e inspeção
  const [hoveredAxis, setHoveredAxis] = useState<{ sectionId: string; index: number } | null>(null);

  // 1. Dados dos 12 traços do radar geral
  const tracos12 = useMemo(() => {
    return calcular12Tracos(natural, adapted);
  }, [natural, adapted]);

  // 2. Dados dos 28 Pontos Fortes (7 por fator DISC)
  const pontosFortes = useMemo(() => {
    return calcularRadarPontosFortes(natural, adapted, current);
  }, [natural, adapted, current]);

  // 3. Dados dos 28 Pontos Fracos (7 por fator DISC)
  const pontosFracos = useMemo(() => {
    return calcularRadarPontosFracos(natural, adapted, current);
  }, [natural, adapted, current]);

  // Eixos do Radar Geral
  const cometAxes: GenericAxisItem[] = useMemo(() => {
    if (cometMode === '4disc') {
      return [
        {
          key: 'D',
          label: 'Dominância (D)',
          subtitle: 'Assertividade & Ação',
          factorTag: 'D',
          natural: natural.D,
          adapted: adapted.D,
          current: current.D,
          delta: adapted.D - natural.D,
          description: 'Foco em resultados, tomada de decisão rápida, superação de obstáculos e iniciativa.',
        },
        {
          key: 'I',
          label: 'Influência (I)',
          subtitle: 'Comunicação & Otimismo',
          factorTag: 'I',
          natural: natural.I,
          adapted: adapted.I,
          current: current.I,
          delta: adapted.I - natural.I,
          description: 'Habilidade de persuasão, empatia, conexão interpessoal e motivação de equipes.',
        },
        {
          key: 'S',
          label: 'Estabilidade (S)',
          subtitle: 'Constância & Cooperação',
          factorTag: 'S',
          natural: natural.S,
          adapted: adapted.S,
          current: current.S,
          delta: adapted.S - natural.S,
          description: 'Paciência, lealdade, segurança em processos estruturados, cooperação e serenidade.',
        },
        {
          key: 'C',
          label: 'Conformidade (C)',
          subtitle: 'Rigor & Precisão',
          factorTag: 'C',
          natural: natural.C,
          adapted: adapted.C,
          current: current.C,
          delta: adapted.C - natural.C,
          description: 'Atenção aos detalhes, análise técnica criteriosa, padrões elevados de qualidade e conformidade.',
        },
      ];
    }

    return tracos12.map((t: TraitResult) => ({
      key: t.key,
      label: t.nome,
      subtitle: '',
      formula: t.formula,
      natural: t.u,
      adapted: t.m,
      current: t.atual,
      delta: t.delta,
      description: t.descricao,
      areaNome: t.areaNome,
    }));
  }, [cometMode, tracos12, natural, adapted, current]);

  // Eixos do Radar de Pontos Fortes (28 características, 7 por fator DISC)
  const fortesAxes: GenericAxisItem[] = useMemo(() => {
    return pontosFortes.map((p: RadarCharacteristicItem) => ({
      key: `pf-${p.order}`,
      label: p.caracteristica,
      subtitle: '',
      factorTag: p.perfil,
      formula: p.formula,
      natural: p.natural,
      adapted: p.adapted,
      current: p.current,
      delta: p.delta,
      description: p.descricao,
    }));
  }, [pontosFortes]);

  // Eixos do Radar de Pontos Fracos (28 características, 7 por fator DISC)
  const fracosAxes: GenericAxisItem[] = useMemo(() => {
    return pontosFracos.map((p: RadarCharacteristicItem) => ({
      key: `pfr-${p.order}`,
      label: p.caracteristica,
      subtitle: '',
      factorTag: p.perfil,
      formula: p.formula,
      natural: p.natural,
      adapted: p.adapted,
      current: p.current,
      delta: p.delta,
      description: p.descricao,
    }));
  }, [pontosFracos]);

  // Eixos atualmente ativos de acordo com a aba selecionada
  const currentAxes: GenericAxisItem[] = useMemo(() => {
    if (activeTab === 'fortes') return fortesAxes;
    if (activeTab === 'fracos') return fracosAxes;
    return cometAxes;
  }, [activeTab, fortesAxes, fracosAxes, cometAxes]);

  // Verificação de se há pelo menos um perfil selecionado
  const hasSelection = showNatural || showAdapted || showCurrent;

  // Restaurar padrão: todos ativos
  const handleResetDefaults = () => {
    setShowNatural(true);
    setShowAdapted(true);
    setShowCurrent(true);
  };

  // Cores de apoio por perfil DISC
  const getFactorColor = (tag?: 'D' | 'I' | 'S' | 'C') => {
    switch (tag) {
      case 'D':
        return { bg: 'bg-red-500', text: 'text-red-600 dark:text-red-400', border: 'border-red-300 dark:border-red-800' };
      case 'I':
        return { bg: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-300 dark:border-amber-800' };
      case 'S':
        return { bg: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-300 dark:border-emerald-800' };
      case 'C':
        return { bg: 'bg-blue-600', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-300 dark:border-blue-800' };
      default:
        return { bg: 'bg-indigo-600', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-300 dark:border-indigo-800' };
    }
  };

const LABEL_BREAKS: Record<string, [string, string]> = {
  'Agressividade na comunicação': ['Agressividade na', 'comunicação'],
  'Necessidade excessiva de controle': ['Necessidade de controle', 'excessivo'],
  'Dificuldade de ouvir opiniões contrárias': ['Dificuldade de ouvir', 'opiniões contrárias'],
  'Falar sem avaliar consequências': ['Falar sem avaliar', 'consequências'],
  'Prometer mais do que consegue cumprir': ['Prometer mais do que', 'consegue cumprir'],
  'Dificuldade de manter o foco': ['Dificuldade de', 'manter o foco'],
  'Resistência a mudanças': ['Resistência a', 'mudanças'],
  'Dificuldade de confrontação': ['Dificuldade de', 'confrontação'],
  'Dificuldade de dizer não': ['Dificuldade de', 'dizer não'],
  'Dependência excessiva de segurança': ['Dependência excessiva', 'de segurança'],
  'Excesso de análise': ['Excesso de', 'análise'],
  'Criticismo excessivo': ['Criticismo', 'excessivo'],
  'Excesso de cautela': ['Excesso de', 'cautela'],
  'Dificuldade de agir com informações incompletas': ['Dificuldade de agir c/', 'dados incompletos'],
  'Foco excessivo nos detalhes': ['Foco excessivo', 'nos detalhes'],
};

function splitLabel(label: string): string[] {
  if (LABEL_BREAKS[label]) return LABEL_BREAKS[label];
  if (label.length > 16 && label.includes(' ')) {
    const words = label.split(' ');
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }
  return [label];
}

  /**
   * Renderizador de Gráfico de Radar SVG
   * Suporta 12 traços ou 28 eixos (Pontos Fortes e Pontos Fracos).
   * Raio maximizado para preencher todo o card útil sem cortes ou sobreposições.
   */
  const renderRadarSvg = (
    axesList: GenericAxisItem[],
    options: {
      sectionId?: string;
      hoverIndex?: number | null;
      onHover?: (idx: number | null) => void;
      primaryTheme?: 'indigo' | 'emerald' | 'rose' | 'purple';
      customRMax?: number;
    } = {}
  ) => {
    const nAxes = axesList.length;
    const is28 = nAxes >= 28;
    const w = is28 ? 1040 : 920;
    const h = is28 ? 920 : 800;
    const cx = w / 2;
    const cy = h / 2;

    // Raio maximizado para preencher o espaço útil do card mantendo os rótulos delimitados
    const rMax = options.customRMax || (is28 ? 350 : 255);

    const getCoords = (idx: number, val: number) => {
      const angle = ((idx * (360 / nAxes) - 90) * Math.PI) / 180;
      const r = (Math.max(0, Math.min(100, val)) / 100) * rMax;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        angleDeg: idx * (360 / nAxes) - 90,
      };
    };

    const getLabelCoords = (idx: number) => {
      const angle = ((idx * (360 / nAxes) - 90) * Math.PI) / 180;
      const r = rMax + (is28 ? 20 : 24);
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        cos: Math.cos(angle),
        sin: Math.sin(angle),
      };
    };

    const polyNat = axesList.map((a, i) => `${getCoords(i, a.natural).x},${getCoords(i, a.natural).y}`).join(' ');
    const polyAdp = axesList.map((a, i) => `${getCoords(i, a.adapted).x},${getCoords(i, a.adapted).y}`).join(' ');
    const polyCur = axesList.map((a, i) => `${getCoords(i, a.current).x},${getCoords(i, a.current).y}`).join(' ');

    const themeGlow =
      options.primaryTheme === 'emerald'
        ? '#10B981'
        : options.primaryTheme === 'rose'
        ? '#F43F5E'
        : options.primaryTheme === 'purple'
        ? '#8B5CF6'
        : '#6366F1';

    // Setores dos 4 grupos DISC para 28 eixos (7 eixos cada = 90° exatos por grupo)
    const discSectors = is28
      ? [
          { factor: 'D', name: 'Dominância (D)', color: '#DC2626', fill: 'rgba(239, 68, 68, 0.05)', startDeg: -96.4286, endDeg: -6.4286 },
          { factor: 'I', name: 'Influência (I)', color: '#D97706', fill: 'rgba(245, 158, 11, 0.05)', startDeg: -6.4286, endDeg: 83.5714 },
          { factor: 'S', name: 'Estabilidade (S)', color: '#059669', fill: 'rgba(16, 185, 129, 0.05)', startDeg: 83.5714, endDeg: 173.5714 },
          { factor: 'C', name: 'Conformidade (C)', color: '#2563EB', fill: 'rgba(37, 99, 235, 0.05)', startDeg: 173.5714, endDeg: 263.5714 },
        ]
      : [];

    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-full overflow-visible font-sans select-none"
      >
        <defs>
          <radialGradient id={`glow-${options.primaryTheme || 'ind'}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={themeGlow} stopOpacity="0.08" />
            <stop offset="70%" stopColor={themeGlow} stopOpacity="0.02" />
            <stop offset="100%" stopColor={themeGlow} stopOpacity="0" />
          </radialGradient>
          <filter id="pointShadowLarge" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Fundo circular suave */}
        <circle cx={cx} cy={cy} r={rMax} fill={`url(#glow-${options.primaryTheme || 'ind'})`} className="stroke-none" />

        {/* Setores de separação visual clara entre os 4 grupos DISC (D, I, S, C) */}
        {is28 &&
          discSectors.map((sector) => {
            const a1 = (sector.startDeg * Math.PI) / 180;
            const a2 = (sector.endDeg * Math.PI) / 180;
            const x1 = cx + rMax * Math.cos(a1);
            const y1 = cy + rMax * Math.sin(a1);
            const x2 = cx + rMax * Math.cos(a2);
            const y2 = cy + rMax * Math.sin(a2);
            const d = `M ${cx} ${cy} L ${x1} ${y1} A ${rMax} ${rMax} 0 0 1 ${x2} ${y2} Z`;

            return (
              <path
                key={`sector-${sector.factor}`}
                d={d}
                fill={sector.fill}
                className="transition-colors pointer-events-none"
              />
            );
          })}

        {/* Linhas de Grade Poligonais Concêntricas (20, 40, 60, 80, 100) */}
        {[20, 40, 60, 80, 100].map((lvl) => {
          const r = (lvl / 100) * rMax;
          const pts = axesList
            .map((_, i) => {
              const angle = ((i * (360 / nAxes) - 90) * Math.PI) / 180;
              return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
            })
            .join(' ');

          const isOuter = lvl === 100;
          const isMid = lvl === 60;

          return (
            <g key={lvl}>
              <polygon
                points={pts}
                fill={lvl === 20 ? 'rgba(148, 163, 184, 0.05)' : 'none'}
                stroke={isOuter ? '#94A3B8' : isMid ? '#CBD5E1' : '#E2E8F0'}
                strokeWidth={isOuter ? 1.5 : 1}
                strokeDasharray={lvl % 40 === 0 ? undefined : '3 3'}
                className="dark:stroke-slate-700 transition-colors"
              />
              <text
                x={cx + 5}
                y={cy - r + 3}
                fontSize="9.5"
                fontWeight="bold"
                fill="#94A3B8"
                className="dark:fill-slate-500 font-mono"
              >
                {lvl}
              </text>
            </g>
          );
        })}

        {/* Linhas divisorias setoriais entre os 4 grupos DISC */}
        {is28 &&
          discSectors.map((sector) => {
            const rad = (sector.startDeg * Math.PI) / 180;
            const xEnd = cx + (rMax + 10) * Math.cos(rad);
            const yEnd = cy + (rMax + 10) * Math.sin(rad);

            return (
              <line
                key={`divider-${sector.factor}`}
                x1={cx}
                y1={cy}
                x2={xEnd}
                y2={yEnd}
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                className="dark:stroke-slate-600 pointer-events-none opacity-60"
              />
            );
          })}

        {/* Eixos Radiais */}
        {axesList.map((axis, i) => {
          const end = getCoords(i, 100);
          const isHovered = options.hoverIndex === i;

          const factorColor =
            axis.factorTag === 'D'
              ? '#DC2626'
              : axis.factorTag === 'I'
              ? '#D97706'
              : axis.factorTag === 'S'
              ? '#059669'
              : axis.factorTag === 'C'
              ? '#2563EB'
              : '#CBD5E1';

          return (
            <g
              key={`axis-${axis.key}`}
              onMouseEnter={() => options.onHover?.(i)}
              onMouseLeave={() => options.onHover?.(null)}
              className="cursor-pointer"
            >
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke={isHovered ? themeGlow : is28 ? factorColor : '#CBD5E1'}
                strokeOpacity={isHovered ? 1 : is28 ? 0.35 : 0.8}
                strokeWidth={isHovered ? 2.5 : 1}
                className="transition-all"
              />
            </g>
          );
        })}

        {/* Polígono Série Natural (Azul) */}
        {showNatural && (
          <g className="transition-opacity duration-300">
            <polygon
              points={polyNat}
              fill="rgba(37, 99, 235, 0.16)"
              stroke="#2563EB"
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {axesList.map((a, i) => {
              const pt = getCoords(i, a.natural);
              const isHov = options.hoverIndex === i;
              return (
                <circle
                  key={`nat-pt-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={isHov ? 5.0 : 3.0}
                  fill="#2563EB"
                  stroke="#FFFFFF"
                  strokeWidth={isHov ? 2 : 1.5}
                  filter="url(#pointShadowLarge)"
                  className="transition-all duration-150"
                />
              );
            })}
          </g>
        )}

        {/* Polígono Série Adaptado (Âmbar) */}
        {showAdapted && (
          <g className="transition-opacity duration-300">
            <polygon
              points={polyAdp}
              fill="rgba(245, 158, 11, 0.18)"
              stroke="#F59E0B"
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {axesList.map((a, i) => {
              const pt = getCoords(i, a.adapted);
              const isHov = options.hoverIndex === i;
              return (
                <circle
                  key={`adp-pt-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={isHov ? 6.5 : 4.8}
                  fill="#F59E0B"
                  stroke="#FFFFFF"
                  strokeWidth={isHov ? 2.2 : 1.8}
                  filter="url(#pointShadowLarge)"
                  className="transition-all duration-150"
                />
              );
            })}
          </g>
        )}

        {/* Polígono Série Atual (Verde Esmeralda / Rosa) */}
        {showCurrent && (
          <g className="transition-opacity duration-300">
            <polygon
              points={polyCur}
              fill={
                options.primaryTheme === 'rose'
                  ? 'rgba(244, 63, 94, 0.22)'
                  : 'rgba(16, 185, 129, 0.22)'
              }
              stroke={options.primaryTheme === 'rose' ? '#E11D48' : '#10B981'}
              strokeWidth={2.75}
              strokeLinejoin="round"
            />
            {axesList.map((a, i) => {
              const pt = getCoords(i, a.current);
              const isHov = options.hoverIndex === i;
              return (
                <circle
                  key={`cur-pt-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={isHov ? 8.5 : 6.6}
                  fill={options.primaryTheme === 'rose' ? '#E11D48' : '#10B981'}
                  stroke="#FFFFFF"
                  strokeWidth={isHov ? 2.8 : 2.0}
                  filter="url(#pointShadowLarge)"
                  className="transition-all duration-150"
                />
              );
            })}
          </g>
        )}

        {/* Rótulos Radiais Externos: Rótulos legíveis com quebra inteligente e sem sobreposição */}
        {axesList.map((axis, i) => {
          const lblPt = getLabelCoords(i);
          const isHov = options.hoverIndex === i;

          let textAnchor: 'middle' | 'start' | 'end' = 'middle';
          let offsetX = 0;
          let offsetY = 0;

          if (lblPt.cos > 0.16) {
            textAnchor = 'start';
            offsetX = is28 ? 8 : 10;
            offsetY = lblPt.sin * 4;
          } else if (lblPt.cos < -0.16) {
            textAnchor = 'end';
            offsetX = is28 ? -8 : -10;
            offsetY = lblPt.sin * 4;
          } else {
            textAnchor = 'middle';
            offsetY = lblPt.sin < 0 ? -12 : 16;
          }

          const factorColor =
            axis.factorTag === 'D'
              ? '#DC2626'
              : axis.factorTag === 'I'
              ? '#D97706'
              : axis.factorTag === 'S'
              ? '#059669'
              : axis.factorTag === 'C'
              ? '#2563EB'
              : undefined;

          const fontSize = is28 ? 17 : 13;
          const lines = is28 ? splitLabel(axis.label) : [axis.label];

          return (
            <g
              key={`lbl-${axis.key}`}
              onMouseEnter={() => options.onHover?.(i)}
              onMouseLeave={() => options.onHover?.(null)}
              className="cursor-pointer group"
            >
              {lines.length === 1 ? (
                <text
                  x={lblPt.x + offsetX}
                  y={lblPt.y + offsetY}
                  textAnchor={textAnchor}
                  dominantBaseline="central"
                  fontSize={fontSize}
                  fontWeight={isHov ? '900' : '700'}
                  fill={isHov ? themeGlow : factorColor || '#0F172A'}
                  className="transition-colors"
                  style={{ letterSpacing: '-0.01em' }}
                >
                  {lines[0]}
                </text>
              ) : (
                <text
                  x={lblPt.x + offsetX}
                  y={lblPt.y + offsetY - 6}
                  textAnchor={textAnchor}
                  fontSize={fontSize}
                  fontWeight={isHov ? '900' : '700'}
                  fill={isHov ? themeGlow : factorColor || '#0F172A'}
                  className="transition-colors"
                  style={{ letterSpacing: '-0.01em' }}
                >
                  <tspan x={lblPt.x + offsetX} dy="0">{lines[0]}</tspan>
                  <tspan x={lblPt.x + offsetX} dy="1.18em">{lines[1]}</tspan>
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  /**
   * Card Explicativo Superior (Como Interpretar ou Inspeção Interativa do Ponto em Hover)
   */
  const renderExplanatoryCard = (
    axes: GenericAxisItem[],
    theme: 'indigo' | 'emerald' | 'rose',
    sectionId: string
  ) => {
    const isHovered = hoveredAxis?.sectionId === sectionId && hoveredAxis.index !== null && axes[hoveredAxis.index];
    const item = isHovered ? axes[hoveredAxis.index] : null;

    if (item) {
      return (
        <div
          className={`p-4 sm:p-5 rounded-2xl border space-y-3 transition-all animate-fadeIn flex-1 flex flex-col justify-between ${
            theme === 'emerald'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
              : theme === 'rose'
              ? 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
              : 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800'
          }`}
        >
          <div className="space-y-1.5">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider ${
                theme === 'emerald'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : theme === 'rose'
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-indigo-600 dark:text-indigo-400'
              }`}
            >
              {theme === 'emerald'
                ? 'Ponto Forte em Análise'
                : theme === 'rose'
                ? 'Ponto Fraco / Risco'
                : item.areaNome
                ? `Traço em Foco · ${item.areaNome}`
                : 'Traço em Foco'}
            </span>
            <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              {item.factorTag && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-bold text-white ${
                    getFactorColor(item.factorTag).bg
                  }`}
                >
                  {item.factorTag}
                </span>
              )}
              <span>{item.label}</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Tabela de Pontuações Comparativas */}
          <div className="space-y-1.5 pt-2 text-xs">
            <div className="grid grid-cols-3 gap-2">
              {showNatural && (
                <div className="p-2 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-center">
                  <span className="block text-[10px] font-bold text-blue-900 dark:text-blue-300">Natural</span>
                  <span className="font-extrabold text-blue-700 dark:text-blue-200 font-mono text-sm">
                    {item.natural} pts
                  </span>
                </div>
              )}
              {showAdapted && (
                <div className="p-2 rounded-lg bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-center">
                  <span className="block text-[10px] font-bold text-amber-900 dark:text-amber-300">Adaptado</span>
                  <span className="font-extrabold text-amber-700 dark:text-amber-200 font-mono text-sm">
                    {item.adapted} pts
                  </span>
                </div>
              )}
              {showCurrent && (
                <div
                  className={`p-2 rounded-lg border text-center ${
                    theme === 'rose'
                      ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60'
                      : 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60'
                  }`}
                >
                  <span
                    className={`block text-[10px] font-bold ${
                      theme === 'rose' ? 'text-rose-900 dark:text-rose-300' : 'text-emerald-900 dark:text-emerald-300'
                    }`}
                  >
                    Atual
                  </span>
                  <span
                    className={`font-extrabold font-mono text-sm ${
                      theme === 'rose' ? 'text-rose-700 dark:text-rose-200' : 'text-emerald-700 dark:text-emerald-200'
                    }`}
                  >
                    {item.current} pts
                  </span>
                </div>
              )}
            </div>

            {/* Tensão Adaptativa */}
            {showNatural && showAdapted && (
              <div className="flex items-center justify-between pt-1 px-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                <span>Tensão Adaptativa (Δ Adaptado − Natural):</span>
                <span
                  className={`font-mono px-2 py-0.5 rounded ${
                    item.delta > 5
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                      : item.delta < -5
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {item.delta > 0 ? `+${item.delta}` : item.delta} pts
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <Info className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>
              {theme === 'emerald'
                ? 'Como Interpretar os Pontos Fortes'
                : theme === 'rose'
                ? 'Como Interpretar os Pontos Fracos'
                : 'Como Interpretar os 12 Traços'}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {theme === 'emerald'
              ? 'O gráfico apresenta 28 competências comportamentais positivas organizadas nos 4 fatores DISC (7 por fator). Pontuações elevadas indicam forças distintivas já consolidadas na atuação da pessoa.'
              : theme === 'rose'
              ? 'O gráfico mapeia 28 possíveis excessos e riscos comportamentais organizados nos 4 fatores DISC (7 por fator) que tendem a emergir sob estresse. Pontuações elevadas sinalizam pontos de atenção prioritários para o PDI.'
              : 'O gráfico mapeia os 12 traços essenciais de personalidade derivados da integração DISC. Compare as curvas de Natural, Adaptado e Atual para identificar variações adaptativas e padrões de conduta.'}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
            <span><strong>Natural</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span><strong>Adaptado</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                theme === 'rose' ? 'bg-rose-600' : 'bg-emerald-500'
              }`}
            />
            <span><strong>Atual</strong></span>
          </div>
        </div>
      </div>
    );
  };

  /**
   * Card de Principais Resultados Inferior
   */
  const renderHighlightsCard = (
    axes: GenericAxisItem[],
    theme: 'indigo' | 'emerald' | 'rose',
    sectionId: string
  ) => {
    return (
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
            {theme === 'emerald'
              ? 'Principais Forças em Destaque'
              : theme === 'rose'
              ? 'Principais Pontos de Atenção'
              : 'Principais Variações Adaptativas'}
          </span>
          <div className="space-y-1.5">
            {[...axes]
              .sort((a, b) =>
                theme === 'emerald' || theme === 'rose'
                  ? b.current - a.current
                  : Math.abs(b.delta) - Math.abs(a.delta)
              )
              .slice(0, 3)
              .map((item) => (
                <div
                  key={`top-item-${item.key}`}
                  onClick={() => {
                    const idx = axes.findIndex((a) => a.key === item.key);
                    if (idx !== -1) setHoveredAxis({ sectionId, index: idx });
                  }}
                  onMouseEnter={() => {
                    const idx = axes.findIndex((a) => a.key === item.key);
                    if (idx !== -1) setHoveredAxis({ sectionId, index: idx });
                  }}
                  onMouseLeave={() => setHoveredAxis(null)}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-indigo-50/70 dark:bg-slate-800/50 dark:hover:bg-indigo-950/40 text-xs transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200 leading-tight pr-1.5 flex-1 flex items-start gap-1.5 text-[11px]">
                    {item.factorTag && (
                      <span className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0 ${getFactorColor(item.factorTag).bg}`} />
                    )}
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      theme === 'emerald'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : theme === 'rose'
                        ? 'text-rose-600 dark:text-rose-400'
                        : item.delta > 0
                        ? 'text-amber-600 dark:text-amber-400'
                        : item.delta < 0
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {theme === 'emerald' || theme === 'rose'
                      ? `${item.current} pts`
                      : item.delta > 0
                      ? `+${item.delta} pts`
                      : `${item.delta} pts`}
                  </span>
                </div>
              ))}
          </div>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1">
          Passe o cursor sobre os itens para destacá-los diretamente no gráfico.
        </p>
      </div>
    );
  };

  return (
    <div className="w-full max-w-full space-y-4 sm:space-y-6">
      {/* ── BARRA UNIFICADA DE TÍTULO E CONTROLES (NA MESMA RÉGUA) ── */}
      {!hideTopTabs && (
        <div className="w-full bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Título à esquerda */}
          <div className="shrink-0">
            <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Gráfico Comportamental Integrado
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {activeTab === 'comet'
                ? '12 Traços'
                : activeTab === 'fortes'
                ? 'Pontos Fortes'
                : activeTab === 'fracos'
                ? 'Pontos Fracos'
                : 'Todos os Gráficos'}
            </h3>
          </div>

          {/* Controles à direita na mesma régua */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Séries (Natural, Adaptado, Atual) */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setShowNatural((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold transition-all border cursor-pointer ${
                  showNatural
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                    : 'bg-transparent text-slate-400 border-slate-200 dark:border-slate-800 opacity-60'
                }`}
                title="Série Natural"
              >
                <span className={`w-2.5 h-2.5 rounded-sm flex items-center justify-center border ${showNatural ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-400'}`}>
                  {showNatural && <Check className="w-2 h-2 stroke-[3]" />}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                <span>Nat</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAdapted((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold transition-all border cursor-pointer ${
                  showAdapted
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                    : 'bg-transparent text-slate-400 border-slate-200 dark:border-slate-800 opacity-60'
                }`}
                title="Série Adaptada"
              >
                <span className={`w-2.5 h-2.5 rounded-sm flex items-center justify-center border ${showAdapted ? 'bg-amber-500 border-amber-500 text-white' : 'border-slate-400'}`}>
                  {showAdapted && <Check className="w-2 h-2 stroke-[3]" />}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Adp</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold transition-all border cursor-pointer ${
                  showCurrent
                    ? activeTab === 'fracos'
                      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700'
                      : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                    : 'bg-transparent text-slate-400 border-slate-200 dark:border-slate-800 opacity-60'
                }`}
                title="Série Atual"
              >
                <span className={`w-2.5 h-2.5 rounded-sm flex items-center justify-center border ${showCurrent ? (activeTab === 'fracos' ? 'bg-rose-600 border-rose-600 text-white' : 'bg-emerald-500 border-emerald-500 text-white') : 'border-slate-400'}`}>
                  {showCurrent && <Check className="w-2 h-2 stroke-[3]" />}
                </span>
                <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'fracos' ? 'bg-rose-600' : 'bg-emerald-500'}`} />
                <span>Atu</span>
              </button>
            </div>

            {/* Abas Principais (12 Traços, Pontos Fortes, Pontos Fracos, Todos) */}
            <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => { setActiveTab('comet'); setHoveredAxis(null); }}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'comet'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Compass className="w-3 h-3" />
                <span>12 Traços</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('fortes'); setHoveredAxis(null); }}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'fortes'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Fortes</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('fracos'); setHoveredAxis(null); }}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'fracos'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <AlertTriangle className="w-3 h-3" />
                <span>Fracos</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('all'); setHoveredAxis(null); }}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'all'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>Todos</span>
              </button>
            </div>

            {/* Restaurar */}
            <button
              type="button"
              onClick={handleResetDefaults}
              className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl transition-all cursor-pointer flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Restaurar padrão"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ── CORPO PRINCIPAL DO GRÁFICO ── */}
      {!hasSelection ? (
        <div className="py-12 flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-900 shadow-xs">
          <Eye className="w-8 h-8 text-slate-400 mb-2" />
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            Selecione pelo menos uma série para visualizar o gráfico
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1 mb-3">
            Ative Natural, Adaptado ou Atual nos botões acima para comparar as curvas e os pontos comportamentais.
          </p>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Restaurar todas as séries
          </button>
        </div>
      ) : activeTab === 'all' ? (
        /* ── MODO TODOS: ESTRUTURA INDEPENDENTE E RESPONSIVA COM 3 CARDS POR SEÇÃO ── */
        <div className="space-y-8 sm:space-y-10">
          {[
            {
              id: 'comet',
              axes: cometAxes,
              theme: 'indigo' as const,
              title: '1. 12 Traços — Traços de Personalidade DISC',
              icon: Compass,
              iconColor: 'text-indigo-600 dark:text-indigo-400',
            },
            {
              id: 'fortes',
              axes: fortesAxes,
              theme: 'emerald' as const,
              title: '2. Pontos Fortes — 28 Características Positivas (7 por fator DISC)',
              icon: Sparkles,
              iconColor: 'text-emerald-600 dark:text-emerald-400',
            },
            {
              id: 'fracos',
              axes: fracosAxes,
              theme: 'rose' as const,
              title: '3. Pontos Fracos — 28 Características de Riscos e Excessos (7 por fator DISC)',
              icon: AlertTriangle,
              iconColor: 'text-rose-600 dark:text-rose-400',
            },
          ]
            .filter((section) => !sectionsToShow || sectionsToShow.includes(section.id as any))
            .map((section) => (
            <div key={section.id} className="space-y-3">
              {/* Título de Seção com Ícone */}
              <div className="flex items-center gap-2 px-1">
                <section.icon className={`w-4 h-4 ${section.iconColor}`} />
                <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  {section.title}
                </h4>
              </div>

              {/* Grid 3 Cards Independentes: Gráfico (68%) e 2 Cards Explicativos (32%) */}
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.125fr)_minmax(240px,1fr)] gap-3.5 sm:gap-4 items-stretch">
                {/* Card 1: Gráfico Radar Ampliado */}
                <div className="min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-3 sm:p-5 flex flex-col items-center justify-center">
                  <div className={`w-full flex items-center justify-center ${section.axes.length >= 28 ? 'aspect-[1040/920]' : 'aspect-[920/800]'}`}>
                    {renderRadarSvg(section.axes, {
                      sectionId: section.id,
                      hoverIndex: hoveredAxis?.sectionId === section.id ? hoveredAxis.index : null,
                      onHover: (idx) => setHoveredAxis(idx !== null ? { sectionId: section.id, index: idx } : null),
                      primaryTheme: section.theme,
                    })}
                  </div>
                </div>

                {/* Coluna Direita: 2 Cards Independentes */}
                <div className="w-full flex flex-col gap-3.5 sm:gap-4 h-full min-w-0">
                  {renderExplanatoryCard(section.axes, section.theme, section.id)}
                  {renderHighlightsCard(section.axes, section.theme, section.id)}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ── MODO INDIVIDUAL: ESTRUTURA GRID COM 3 CARDS INDEPENDENTES ── */
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.125fr)_minmax(240px,1fr)] gap-3.5 sm:gap-4 items-stretch">
          {/* Card 1: Gráfico Radar Ampliado */}
          <div className="min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-3 sm:p-5 flex flex-col items-center justify-center">
            <div className={`w-full flex items-center justify-center ${currentAxes.length >= 28 ? 'aspect-[1040/920]' : 'aspect-[920/800]'}`}>
              {renderRadarSvg(currentAxes, {
                sectionId: activeTab,
                hoverIndex: hoveredAxis?.sectionId === activeTab ? hoveredAxis.index : null,
                onHover: (idx) => setHoveredAxis(idx !== null ? { sectionId: activeTab, index: idx } : null),
                primaryTheme:
                  activeTab === 'fortes'
                    ? 'emerald'
                    : activeTab === 'fracos'
                    ? 'rose'
                    : 'indigo',
              })}
            </div>
          </div>

          {/* Coluna Direita: 2 Cards Independentes */}
          <div className="w-full flex flex-col gap-3.5 sm:gap-4 h-full min-w-0">
            {renderExplanatoryCard(
              currentAxes,
              activeTab === 'fortes' ? 'emerald' : activeTab === 'fracos' ? 'rose' : 'indigo',
              activeTab
            )}
            {renderHighlightsCard(
              currentAxes,
              activeTab === 'fortes' ? 'emerald' : activeTab === 'fracos' ? 'rose' : 'indigo',
              activeTab
            )}
          </div>
        </div>
      )}
    </div>
  );
};


export default RadarDiscComet;
