import React, { useMemo, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, Clock, Sparkles, TrendingUp } from 'lucide-react';
import { UnifiedLeadershipReport } from '../types/quiz';

export type PillarKey =
  | 'tecnico'
  | 'feedback'
  | 'delegacao'
  | 'conflito'
  | 'comunicacao'
  | 'visao';

export interface PillarSourceDetail {
  quizId: string;
  label: string;
  percentage: number;
}

export interface LeadershipPillar {
  key: PillarKey;
  label: string;
  shortDesc: string;
  percentage: number;
  status: 'complete' | 'pending';
  levelLabel: string;
  tone: 'high' | 'moderate' | 'low' | 'pending';
  sources: PillarSourceDetail[];
  interpretation: string;
  tip: string;
  isBlindSpot: boolean;
  isStrongest: boolean;
}

export interface LeadershipPillarsSummary {
  pillars: LeadershipPillar[];
  strongest: LeadershipPillar | null;
  blindSpot: LeadershipPillar | null;
  completedCount: number;
  averageScore: number | null;
}

function getDimPercentage(
  report: UnifiedLeadershipReport,
  quizId: string,
  dimKey: string
): number | null {
  const rep = report.quizReports[quizId];
  if (!rep) return null;
  const dim = rep.dimensions.find((d) => d.key === dimKey);
  if (!dim || typeof dim.percentage !== 'number' || Number.isNaN(dim.percentage)) return null;
  return Math.max(0, Math.min(100, Math.round(dim.percentage)));
}

function buildPillarNarrative(
  key: PillarKey,
  percentage: number,
  status: 'complete' | 'pending'
): { levelLabel: string; tone: LeadershipPillar['tone']; interpretation: string; tip: string } {
  if (status === 'pending') {
    return {
      levelLabel: 'Pendente',
      tone: 'pending',
      interpretation: 'Complete os blocos correspondentes para calcular esta competência.',
      tip: 'Avance pelas etapas pendentes para destravar a leitura completa.',
    };
  }

  const levelLabel =
    percentage >= 80 ? 'Ponto forte' : percentage >= 65 ? 'Em equilíbrio' : 'Ponto de atenção';
  const tone: LeadershipPillar['tone'] =
    percentage >= 80 ? 'high' : percentage >= 65 ? 'moderate' : 'low';

  const copy: Record<PillarKey, { high: [string, string]; mid: [string, string]; low: [string, string] }> = {
    tecnico: {
      high: [
        'Você demonstra domínio consistente de métodos, processos e diagnóstico do trabalho.',
        'Use esse repertório para orientar critérios claros sem assumir a execução do time.',
      ],
      mid: [
        'Base técnica funcional, capaz de diferenciar rotinas operacionais de desafios complexos.',
        'Reforce sua revisão de processos-chave e atualize referências com especialistas da área.',
      ],
      low: [
        'Há espaço para fortalecer a clareza operacional e o domínio prático sobre entregas.',
        'Reserve tempo para mapear gargalos recorrentes e validar critérios técnicos com pares.',
      ],
    },
    feedback: {
      high: [
        'Você escuta pontos de vista diversos, oferece apoio e sustenta conversas construtivas.',
        'Mantenha cadência de retornos objetivos vinculando comportamento e impacto.',
      ],
      mid: [
        'Boa disposição para ouvir e apoiar, embora o retorno possa oscilar sob pressão.',
        'Torne o feedback semanal e equilibrado: reconheça acertos e nomeie ajustes cedo.',
      ],
      low: [
        'Conversas de retorno e escuta equilibrada aparecem como oportunidade prioritária.',
        'Agende conversas individuais curtas e peça retorno aberto sobre como você lidera.',
      ],
    },
    delegacao: {
      high: [
        'Você empodera pessoas, distribui autonomia e devolve a responsabilidade a quem executa.',
        'Acompanhe marcos combinados para sustentar confiança sem microgerenciar.',
      ],
      mid: [
        'Você compartilha responsabilidades, mas pode centralizar decisões em cenários críticos.',
        'Defina o resultado esperado, o limite de decisão e deixe o "como" com o colaborador.',
      ],
      low: [
        'Tendência a absorver tarefas ou centralizar soluções que poderiam desenvolver a equipe.',
        'Escolha duas entregas por semana para repassar com contexto claro e autonomia real.',
      ],
    },
    conflito: {
      high: [
        'Você lida com tensões preservando vínculos e garantindo espaço para vozes divergentes.',
        'Continue conduzindo conversas difíceis com foco em fatos e acordos duradouros.',
      ],
      mid: [
        'Capacidade moderada de manter calma e ouvir divergências antes de decidir.',
        'Quando a tensão subir, desacelere o debate e explicite os interesses em comum.',
      ],
      low: [
        'Este eixo aparece como ponto sensível: regular desconforto e acolher divergências exige atenção.',
        'Evite abafar atritos ou decidir às pressas; ouça os lados separados e firme combinados claros.',
      ],
    },
    comunicacao: {
      high: [
        'Comunicação clara, transparente e empática, facilitando alinhamento e confiança no grupo.',
        'Aproveite essa força para simplificar decisões estratégicas e dar sentido às prioridades.',
      ],
      mid: [
        'Você se expressa bem no dia a dia, mas pode ganhar precisão em momentos ambíguos.',
        'Confirme o entendimento ao final das reuniões pedindo que o time resuma os próximos passos.',
      ],
      low: [
        'Há oportunidade para ampliar escuta ativa, transparência e clareza na facilitação.',
        'Troque mensagens longas por acordos diretos: contexto, decisão, responsável e prazo.',
      ],
    },
    visao: {
      high: [
        'Forte capacidade de enxergar o todo, antecipar cenários e inspirar direção de futuro.',
        'Traduza grandes ideias em metas trimestrais para que o time veja o caminho concreto.',
      ],
      mid: [
        'Você alterna entre visão ampla e urgências do cotidiano, com espaço para mais foco estratégico.',
        'Bloqueie uma janela semanal para revisar tendências, riscos e prioridades de longo prazo.',
      ],
      low: [
        'O dia a dia pode estar consumindo energia demais e reduzindo o tempo para visão sistêmica.',
        'Afaste-se da operação periodicamente para avaliar o impacto das decisões nos próximos meses.',
      ],
    },
  };

  const bucket = percentage >= 80 ? 'high' : percentage >= 65 ? 'mid' : 'low';
  const [interpretation, tip] = copy[key][bucket];
  return { levelLabel, tone, interpretation, tip };
}

interface PillarDefinition {
  key: PillarKey;
  label: string;
  shortDesc: string;
  components: Array<{ quizId: string; dimKey: string; label: string }>;
}

const PILLAR_DEFS: PillarDefinition[] = [
  {
    key: 'tecnico',
    label: 'Técnico',
    shortDesc: 'Domínio prático, métodos e clareza operacional',
    components: [
      { quizId: 'quiz_3', dimKey: 'technical', label: 'Habilidade Técnica (Cap. 3)' },
      { quizId: 'quiz_1', dimKey: 'skill', label: 'Ênfase em Habilidade (Cap. 1)' },
      { quizId: 'quiz_11', dimKey: 'identify', label: 'Diagnóstico de Desafios (Cap. 11)' },
    ],
  },
  {
    key: 'feedback',
    label: 'Feedback',
    shortDesc: 'Escuta equilibrada, apoio e retornos construtivos',
    components: [
      { quizId: 'quiz_9', dimKey: 'balancedProcessing', label: 'Processamento Equilibrado (Cap. 9)' },
      { quizId: 'quiz_12', dimKey: 'oneOnOne', label: 'Diálogo 1:1 Inclusivo (Cap. 12)' },
      { quizId: 'quiz_6', dimKey: 'supportive', label: 'Liderança Apoiadora (Cap. 6)' },
    ],
  },
  {
    key: 'delegacao',
    label: 'Delegação',
    shortDesc: 'Empoderamento e devolução de autonomia ao time',
    components: [
      { quizId: 'quiz_10', dimKey: 'empowering', label: 'Empoderamento (Cap. 10)' },
      { quizId: 'quiz_11', dimKey: 'giveWorkBack', label: 'Devolver o Trabalho (Cap. 11)' },
    ],
  },
  {
    key: 'conflito',
    label: 'Conflito',
    shortDesc: 'Regulação emocional, mediação e vozes divergentes',
    components: [
      { quizId: 'quiz_11', dimKey: 'regulate', label: 'Regular o Desconforto (Cap. 11)' },
      { quizId: 'quiz_11', dimKey: 'protectVoices', label: 'Proteger Vozes (Cap. 11)' },
      { quizId: 'quiz_4', dimKey: 'relationship', label: 'Foco em Relacionamento (Cap. 4)' },
    ],
  },
  {
    key: 'comunicacao',
    label: 'Comunicação',
    shortDesc: 'Clareza interpessoal, transparência e facilitação',
    components: [
      { quizId: 'quiz_3', dimKey: 'human', label: 'Habilidade Humana (Cap. 3)' },
      { quizId: 'quiz_9', dimKey: 'relationalTransparency', label: 'Transparência Relacional (Cap. 9)' },
      { quizId: 'quiz_12', dimKey: 'teamsFacilitator', label: 'Facilitação em Equipe (Cap. 12)' },
    ],
  },
  {
    key: 'visao',
    label: 'Visão',
    shortDesc: 'Leitura sistêmica, propósito e pensamento estratégico',
    components: [
      { quizId: 'quiz_3', dimKey: 'conceptual', label: 'Habilidade Conceitual (Cap. 3)' },
      { quizId: 'quiz_8', dimKey: 'transformational', label: 'Liderança Transformacional (Cap. 8)' },
      { quizId: 'quiz_11', dimKey: 'balcony', label: 'Subir ao Balcão (Cap. 11)' },
    ],
  },
];

export function computeLeadershipPillars(
  report: UnifiedLeadershipReport
): LeadershipPillarsSummary {
  const basePillars: LeadershipPillar[] = PILLAR_DEFS.map((def) => {
    const sources: PillarSourceDetail[] = [];
    for (const comp of def.components) {
      const pct = getDimPercentage(report, comp.quizId, comp.dimKey);
      if (pct !== null) {
        sources.push({ quizId: comp.quizId, label: comp.label, percentage: pct });
      }
    }
    const status: 'complete' | 'pending' = sources.length > 0 ? 'complete' : 'pending';
    const percentage =
      sources.length > 0
        ? Math.round(sources.reduce((sum, s) => sum + s.percentage, 0) / sources.length)
        : 0;
    const narrative = buildPillarNarrative(def.key, percentage, status);
    return {
      key: def.key,
      label: def.label,
      shortDesc: def.shortDesc,
      percentage,
      status,
      levelLabel: narrative.levelLabel,
      tone: narrative.tone,
      sources,
      interpretation: narrative.interpretation,
      tip: narrative.tip,
      isBlindSpot: false,
      isStrongest: false,
    };
  });

  const completed = basePillars.filter((p) => p.status === 'complete');
  let strongest: LeadershipPillar | null = null;
  let blindSpot: LeadershipPillar | null = null;

  if (completed.length >= 1) {
    const sortedDesc = [...completed].sort((a, b) => b.percentage - a.percentage);
    strongest = sortedDesc[0];
    if (completed.length >= 2) {
      blindSpot = sortedDesc[sortedDesc.length - 1];
    }
  }

  const pillars = basePillars.map((p) => ({
    ...p,
    isStrongest: strongest ? p.key === strongest.key : false,
    isBlindSpot: blindSpot ? p.key === blindSpot.key : false,
  }));

  const averageScore =
    completed.length > 0
      ? Math.round(completed.reduce((sum, p) => sum + p.percentage, 0) / completed.length)
      : null;

  return {
    pillars,
    strongest: strongest ? pillars.find((p) => p.key === strongest!.key) || null : null,
    blindSpot: blindSpot ? pillars.find((p) => p.key === blindSpot!.key) || null : null,
    completedCount: completed.length,
    averageScore,
  };
}

interface LeadershipPillarsRadarProps {
  summary: LeadershipPillarsSummary;
  compact?: boolean;
  hideHint?: boolean;
  onSelectPillar?: (key: PillarKey) => void;
  onHoverPillar?: (key: PillarKey | null) => void;
}

export const LeadershipPillarsRadar: React.FC<LeadershipPillarsRadarProps> = ({
  summary,
  compact = false,
  hideHint = false,
  onSelectPillar,
  onHoverPillar,
}) => {
  const [hoveredKey, setHoveredKey] = useState<PillarKey | null>(null);

  const handleHover = (key: PillarKey | null) => {
    setHoveredKey(key);
    onHoverPillar?.(key);
  };

  const viewW = compact ? 380 : 460;
  const viewH = compact ? 290 : 360;
  const cx = viewW / 2;
  const cy = viewH / 2 + (compact ? 2 : 2);
  const radius = compact ? 90 : 116;
  const levels = [0.25, 0.5, 0.75, 1];

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
      angle,
    };
  };

  const makeHexPath = (ratio: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const p = getPoint(i, ratio);
      return `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }).join(' ') + ' Z';

  const dataPoints = useMemo(
    () =>
      summary.pillars.map((pillar, i) => {
        const ratio = pillar.status === 'complete' ? Math.max(0.08, pillar.percentage / 100) : 0.05;
        return { pillar, i, ...getPoint(i, ratio), outer: getPoint(i, 1) };
      }),
    [summary.pillars, radius, cx, cy]
  );

  const dataPolygonPath =
    dataPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ') + ' Z';

  const blindSpotPoint = dataPoints.find((pt) => pt.pillar.isBlindSpot) || null;
  const activePillar = hoveredKey
    ? summary.pillars.find((p) => p.key === hoveredKey) || null
    : null;

  // Smart placement for the curved arrow + "ponto cego" pill so it stays cleanly inside viewBox
  const calloutGeometry = useMemo(() => {
    if (!blindSpotPoint) return null;
    const { x: tx, y: ty } = blindSpotPoint;
    const isRightHalf = tx >= cx;
    const badgeW = compact ? 92 : 104;
    const badgeH = compact ? 24 : 28;
    const bx = isRightHalf
      ? Math.min(viewW - badgeW - 6, Math.max(cx + 12, tx + (compact ? 22 : 28)))
      : Math.max(6, Math.min(cx - badgeW - 12, tx - badgeW - (compact ? 22 : 28)));
    const by =
      ty > cy + 25
        ? Math.min(viewH - badgeH - (compact ? 26 : 34), ty - badgeH / 2 + (compact ? 12 : 16))
        : Math.max(compact ? 26 : 34, ty - badgeH / 2 - (compact ? 10 : 14));

    const startX = isRightHalf ? bx + 2 : bx + badgeW - 2;
    const startY = by + badgeH / 2;
    const endX = tx + (isRightHalf ? 10 : -10);
    const endY = ty + (startY > ty ? 7 : -7);
    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.min(startY, endY) - 10;

    return { bx, by, badgeW, badgeH, startX, startY, endX, endY, ctrlX, ctrlY };
  }, [blindSpotPoint, cx, cy, viewW, viewH, compact]);

  const gradId = compact ? 'comet-pillars-grad-sm' : 'comet-pillars-grad-lg';
  const arrowMarkerId = compact ? 'comet-blind-arrow-sm' : 'comet-blind-arrow-lg';

  return (
    <div className="flex flex-col items-center w-full">
      <svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        className={`w-full h-auto select-none ${compact ? 'max-w-[380px]' : 'max-w-[460px]'}`}
        role="img"
        aria-label="Radar hexagonal das 6 características centrais do líder: Técnico, Feedback, Delegação, Conflito, Comunicação e Visão"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.16" />
          </linearGradient>
          <marker
            id={arrowMarkerId}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#F59E0B" />
          </marker>
        </defs>

        {/* Subtle outer reference ring (echoes reference geometry in restrained COMET tone) */}
        <circle
          cx={cx}
          cy={cy}
          r={radius + (compact ? 14 : 18)}
          fill="none"
          className="stroke-indigo-200/80 dark:stroke-indigo-500/25"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Concentric hexagonal grid */}
        {levels.map((lv) => (
          <path
            key={lv}
            d={makeHexPath(lv)}
            fill="none"
            className={
              lv === 1
                ? 'stroke-indigo-300 dark:stroke-indigo-500/45'
                : 'stroke-slate-200 dark:stroke-slate-700/80'
            }
            strokeWidth={lv === 1 ? 1.5 : 1}
          />
        ))}

        {/* Radial spokes */}
        {dataPoints.map(({ i, outer }) => (
          <line
            key={`spoke-${i}`}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            className="stroke-slate-200 dark:stroke-slate-700/80"
            strokeWidth="1"
          />
        ))}

        {/* Outer corner anchor dots */}
        {dataPoints.map(({ pillar, outer }) => (
          <circle
            key={`corner-${pillar.key}`}
            cx={outer.x}
            cy={outer.y}
            r={compact ? 2.5 : 3}
            className="fill-indigo-300 dark:fill-indigo-400/70"
          />
        ))}

        {/* Leader data polygon */}
        {summary.completedCount > 0 && (
          <path
            d={dataPolygonPath}
            fill={`url(#${gradId})`}
            stroke="#4F46E5"
            strokeWidth={compact ? 2 : 2.25}
            strokeLinejoin="round"
            className="dark:stroke-indigo-400 transition-all duration-300"
          />
        )}

        {/* Data vertex nodes */}
        {dataPoints.map(({ pillar, x, y }) => {
          const isHovered = hoveredKey === pillar.key;
          const isBlind = pillar.isBlindSpot;
          return (
            <g
              key={`node-${pillar.key}`}
              className="cursor-pointer"
              onMouseEnter={() => handleHover(pillar.key)}
              onMouseLeave={() => handleHover(null)}
              onClick={() => onSelectPillar?.(pillar.key)}
            >
              {isBlind && (
                <>
                  <circle cx={x} cy={y} r={compact ? 11 : 14} fill="#F59E0B" fillOpacity="0.18" />
                  <circle
                    cx={x}
                    cy={y}
                    r={compact ? 7.5 : 9}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                    strokeOpacity="0.65"
                  />
                </>
              )}
              {isHovered && !isBlind && (
                <circle cx={x} cy={y} r={compact ? 9 : 11} fill="#6366F1" fillOpacity="0.2" />
              )}
              <circle
                cx={x}
                cy={y}
                r={isBlind ? (compact ? 4.8 : 5.6) : isHovered ? 5.2 : compact ? 3.8 : 4.5}
                fill={
                  pillar.status === 'pending'
                    ? '#94A3B8'
                    : isBlind
                      ? '#F59E0B'
                      : '#4F46E5'
                }
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* Curved amber arrow + "ponto cego" callout pill */}
        {blindSpotPoint && calloutGeometry && (
          <g className="pointer-events-none">
            <path
              d={`M ${calloutGeometry.startX} ${calloutGeometry.startY} Q ${calloutGeometry.ctrlX} ${calloutGeometry.ctrlY} ${calloutGeometry.endX} ${calloutGeometry.endY}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd={`url(#${arrowMarkerId})`}
            />
            <rect
              x={calloutGeometry.bx}
              y={calloutGeometry.by}
              width={calloutGeometry.badgeW}
              height={calloutGeometry.badgeH}
              rx={calloutGeometry.badgeH / 2}
              className="fill-amber-50 dark:fill-amber-950/90 stroke-amber-400 dark:stroke-amber-500"
              strokeWidth="1.25"
            />
            {/* Crisp mini warning triangle */}
            <g
              transform={`translate(${calloutGeometry.bx + 9}, ${calloutGeometry.by + (calloutGeometry.badgeH - 13) / 2})`}
            >
              <path
                d="M6.5 1.2L12.2 11.4H0.8L6.5 1.2Z"
                fill="#F59E0B"
                stroke="#D97706"
                strokeWidth="0.6"
                strokeLinejoin="round"
              />
              <rect x="6" y="4.6" width="1" height="3.6" rx="0.5" fill="#FFFFFF" />
              <circle cx="6.5" cy="9.7" r="0.65" fill="#FFFFFF" />
            </g>
            <text
              x={calloutGeometry.bx + 26}
              y={calloutGeometry.by + calloutGeometry.badgeH / 2 + 3.5}
              className="fill-amber-900 dark:fill-amber-200 font-bold"
              style={{ fontSize: compact ? '10px' : '11px' }}
            >
              ponto cego
            </text>
          </g>
        )}

        {/* Axis Labels + Percentages */}
        {dataPoints.map(({ pillar, i }) => {
          const distRatio = compact ? 1.24 : 1.23;
          const lp = getPoint(i, distRatio);
          const cos = Math.cos(lp.angle);
          const textAnchor = cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle';
          const yOffset = Math.sin(lp.angle) < -0.6 ? -4 : Math.sin(lp.angle) > 0.6 ? 6 : 0;
          const isBlind = pillar.isBlindSpot;

          return (
            <g
              key={`lbl-${pillar.key}`}
              className="cursor-pointer"
              onMouseEnter={() => handleHover(pillar.key)}
              onMouseLeave={() => handleHover(null)}
              onClick={() => onSelectPillar?.(pillar.key)}
            >
              <text
                x={lp.x}
                y={lp.y + yOffset - (compact ? 2 : 3)}
                textAnchor={textAnchor}
                className={
                  isBlind
                    ? 'fill-amber-700 dark:fill-amber-300 font-bold'
                    : 'fill-slate-800 dark:fill-slate-100 font-bold'
                }
                style={{ fontSize: compact ? '11.5px' : '13px' }}
              >
                {pillar.label}
              </text>
              <text
                x={lp.x}
                y={lp.y + yOffset + (compact ? 11 : 12)}
                textAnchor={textAnchor}
                className={
                  pillar.status === 'pending'
                    ? 'fill-slate-400 font-mono'
                    : isBlind
                      ? 'fill-amber-600 dark:fill-amber-400 font-mono font-bold'
                      : 'fill-indigo-600 dark:fill-indigo-300 font-mono font-bold'
                }
                style={{ fontSize: compact ? '10px' : '11px' }}
              >
                {pillar.status === 'pending' ? '—' : `${pillar.percentage}%`}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Subtle interactive detail readout */}
      {!hideHint && (
        <div className="w-full min-h-[28px] mt-1 px-2 text-center">
          {activePillar ? (
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
              <strong className="text-slate-900 dark:text-white">{activePillar.label}:</strong>{' '}
              {activePillar.status === 'complete' ? (
                <>
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">
                    {activePillar.percentage}%
                  </span>{' '}
                  · {activePillar.sources.map((s) => `${s.label.split(' (')[0]} (${s.percentage}%)`).join(' · ')}
                </>
              ) : (
                'aguardando preenchimento dos blocos deste eixo.'
              )}
            </p>
          ) : (
            summary.blindSpot && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Passe o mouse sobre um vértice para ver a composição · Menor índice:{' '}
                <strong className="text-amber-700 dark:text-amber-300">
                  {summary.blindSpot.label} ({summary.blindSpot.percentage}%)
                </strong>
              </p>
            )
          )}
        </div>
      )}
    </div>
  );
};

interface LeadershipPillarsOverviewCardProps {
  summary: LeadershipPillarsSummary;
}

export const LeadershipPillarsOverviewCard: React.FC<LeadershipPillarsOverviewCardProps> = ({
  summary,
}) => {
  const [selectedKey, setSelectedKey] = useState<PillarKey | null>(null);

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-xs space-y-6">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-3.5 h-3.5" />
            Mapa das 6 Características Essenciais do Líder
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Equilíbrio entre Técnica, Pessoas e Visão
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Este radar reúne os resultados reais dos blocos concluídos em 6 competências práticas do dia a dia de liderança.
            Quanto mais aberta a figura, mais equilibrado está o seu repertório; o destaque em âmbar sinaliza seu principal ponto cego atual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {summary.averageScore !== null && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Média Geral
              </div>
              <div className="font-mono text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                {summary.averageScore}%
              </div>
            </div>
          )}
          {summary.blindSpot && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <div className="leading-tight">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Ponto cego
                </div>
                <div className="text-xs font-extrabold text-amber-950 dark:text-amber-100">
                  {summary.blindSpot.label} ({summary.blindSpot.percentage}%)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-center">
        {/* Left: Hexagonal Radar Chart */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <LeadershipPillarsRadar
            summary={summary}
            onSelectPillar={(key) => setSelectedKey((prev) => (prev === key ? null : key))}
          />
          <div className="flex flex-wrap items-center justify-center gap-4 mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 w-full text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
              Repertório atual
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              Ponto cego (menor eixo)
            </span>
          </div>
        </div>

        {/* Right: 6 Characteristic Cards */}
        <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
          {summary.pillars.map((pillar) => {
            const isSelected = selectedKey === pillar.key;
            const badgeStyle =
              pillar.status === 'pending'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                : pillar.isBlindSpot
                  ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200'
                  : pillar.tone === 'high'
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200'
                    : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200';

            const barColor =
              pillar.status === 'pending'
                ? '#CBD5E1'
                : pillar.isBlindSpot
                  ? '#F59E0B'
                  : pillar.tone === 'high'
                    ? '#10B981'
                    : '#4F46E5';

            return (
              <div
                key={pillar.key}
                onClick={() => setSelectedKey((prev) => (prev === pillar.key ? null : pillar.key))}
                className={`rounded-xl border p-4 space-y-2.5 transition-all cursor-pointer ${
                  pillar.isBlindSpot
                    ? 'border-amber-300 dark:border-amber-700/80 bg-amber-50/40 dark:bg-amber-950/20'
                    : isSelected
                      ? 'border-indigo-400 dark:border-indigo-500 bg-indigo-50/30 dark:bg-indigo-950/25'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {pillar.label}
                      </h3>
                      {pillar.isStrongest && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 dark:bg-emerald-900/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-200">
                          <Award className="w-2.5 h-2.5" />
                          Destaque
                        </span>
                      )}
                      {pillar.isBlindSpot && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-200">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          Ponto cego
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {pillar.shortDesc}
                    </p>
                  </div>
                  <span
                    className={`rounded-lg px-2 py-1 font-mono text-xs font-extrabold tabular-nums shrink-0 ${badgeStyle}`}
                  >
                    {pillar.status === 'pending' ? '—' : `${pillar.percentage}%`}
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pillar.status === 'pending' ? 0 : pillar.percentage}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {pillar.interpretation}
                </p>

                <div className="flex items-start gap-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-400">
                  {pillar.status === 'pending' ? (
                    <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
                  ) : pillar.isBlindSpot ? (
                    <TrendingUp className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span>
                    <strong className="text-slate-800 dark:text-slate-200">Próximo passo:</strong>{' '}
                    {pillar.tip}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
