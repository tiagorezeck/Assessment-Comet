import React, { useState } from 'react';

// Tipos de dados esperados pelo componente
export interface TalentScoreResult {
  talentId: string;
  name: string;
  domain: 'EXECUTING' | 'INFLUENCING' | 'RELATIONSHIP_BUILDING' | 'STRATEGIC_THINKING';
  rawScore?: number;
  theta?: number;
  percentile: number; // PR de 1 a 99
  rank: number; // 1 a 12
  tier?: 'DOMINANT' | 'SUPPORTING' | 'LESSER' | string;
  standardError?: number;
  reliability?: number;
  // Compatibilidade com TalentScore
  id?: string;
  score?: number;
  icon?: string;
}

// Metadados dos Domínios Gallup
export const DOMAINS: Record<string, { name: string; shortName: string; color: string }> = {
  EXECUTING: { name: 'Execução', shortName: 'Execução', color: '#8B5CF6' },
  INFLUENCING: { name: 'Influência', shortName: 'Influência', color: '#F97316' },
  RELATIONSHIP_BUILDING: { name: 'Construção de Relacionamentos', shortName: 'Relacionamento', color: '#0284C7' },
  STRATEGIC_THINKING: { name: 'Pensamento Estratégico', shortName: 'Estratégia', color: '#059669' },
};

// Descrições breves dos talentos (para o tooltip)
export const TALENTS: Record<string, { headline: string }> = {
  T1: { headline: 'Mapeamento metódico de etapas, cronogramas e processos' },
  T2: { headline: 'Atenção meticulosa aos detalhes e busca da perfeição' },
  T3: { headline: 'Experimentação contínua, pensamento lateral e inovação' },
  T4: { headline: 'Tomada de decisão baseada em dados e modelos lógicos' },
  T5: { headline: 'Comunicação persuasiva, presença executiva e mobilização' },
  T6: { headline: 'Construção de pontes interpessoais e união do time' },
  T7: { headline: 'Obsessão pela experiência do cliente e geração de valor' },
  T8: { headline: 'Evolução contínua, mentalidade de crescimento e mentoria' },
  T9: { headline: 'Ética inegociável e estabilidade de palavra' },
  T10: { headline: 'Serenidade em tempestades e clareza sob estresse' },
  T11: { headline: 'Desatar impasses e negociar acordos ganha-ganha' },
  T12: { headline: 'Accountability total e compromisso até o fim' },
};

export interface DnaHelixVisualizerProps {
  talents: (TalentScoreResult | any)[];
}

export const DnaHelixVisualizer: React.FC<DnaHelixVisualizerProps> = ({ talents }) => {
  const [hoveredTalent, setHoveredTalent] = useState<TalentScoreResult | null>(null);

  // Normalizar talentos para suportar tanto TalentScoreResult quanto TalentScore
  const normalizedTalents: TalentScoreResult[] = (talents || []).map((t: any) => ({
    talentId: t.talentId || t.id || 'T1',
    name: t.name || '',
    domain: t.domain || 'EXECUTING',
    rawScore: t.rawScore ?? t.score ?? 50,
    theta: t.theta ?? Number((((t.score ?? t.percentile ?? 50) / 25) - 2).toFixed(2)),
    percentile: t.percentile ?? t.score ?? 50,
    rank: t.rank ?? 1,
    tier: t.tier ?? 'SUPPORTING',
    standardError: t.standardError ?? 0.28,
    reliability: t.reliability ?? 0.89,
    icon: t.icon,
  }));

  // Ordenar talentos por ranking (1 a 12)
  const sortedTalents = [...normalizedTalents].sort((a, b) => a.rank - b.rank);

  const width = 640;
  const height = 480;
  const centerX = width / 2;
  const topPadding = 40;
  const bottomPadding = 40;
  const usableHeight = height - topPadding - bottomPadding;
  const stepY = usableHeight / 11;
  const amplitude = 140;

  // Gerar coordenadas dos 12 nós para as duas fitas da hélice (Strand A e Strand B)
  const nodes = sortedTalents.map((talent, i) => {
    const y = topPadding + i * stepY;
    const angle = (i / 11) * Math.PI * 2.5; // ~2.5 voltas helicoidais
    const xA = centerX + Math.sin(angle) * amplitude;
    const xB = centerX - Math.sin(angle) * amplitude;
    const zIndexRatio = (Math.cos(angle) + 1) / 2; // Profundidade 3D simulada (0 a 1)

    // Raio do nó baseado no percentil (de 8px a 20px)
    const baseRadius = 8 + (talent.percentile / 100) * 12;
    const nodeRadius = baseRadius * (0.8 + zIndexRatio * 0.4);

    const domainColor = DOMAINS[talent.domain]?.color || '#4F46E5';

    return {
      talent,
      y,
      xA,
      xB,
      zIndexRatio,
      nodeRadius,
      domainColor,
    };
  });

  // Construir caminhos SVG suaves das duas fitas (Backbone de DNA)
  const pathStrandA = nodes.reduce((acc, curr, idx) => {
    if (idx === 0) return `M ${curr.xA} ${curr.y}`;
    const prev = nodes[idx - 1];
    const cpY1 = prev.y + stepY * 0.5;
    const cpY2 = curr.y - stepY * 0.5;
    return `${acc} C ${prev.xA} ${cpY1}, ${curr.xA} ${cpY2}, ${curr.xA} ${curr.y}`;
  }, '');

  const pathStrandB = nodes.reduce((acc, curr, idx) => {
    if (idx === 0) return `M ${curr.xB} ${curr.y}`;
    const prev = nodes[idx - 1];
    const cpY1 = prev.y + stepY * 0.5;
    const cpY2 = curr.y - stepY * 0.5;
    return `${acc} C ${prev.xB} ${cpY1}, ${curr.xB} ${cpY2}, ${curr.xB} ${curr.y}`;
  }, '');

  return (
    <div className="relative w-full flex flex-col items-center bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 text-slate-900 dark:text-white overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800 transition-colors">
      {/* Luz ambiente de fundo (suave no claro, brilhante no escuro) */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-purple-500/10 dark:bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-sky-500/10 dark:bg-sky-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Cabeçalho do DNA */}
      <div className="w-full flex flex-wrap items-center justify-between gap-4 mb-3 z-10 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
            Hélice Dupla do DNA de Forças (McKinsey Style)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Mapeamento tridimensional dos 12 talentos. O diâmetro do nó reflete a intensidade do seu percentil (PR).
          </p>
        </div>

        {/* Legenda de Domínios */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {Object.values(DOMAINS).map((dom) => (
            <div
              key={dom.shortName}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-2xs"
            >
              <span className="w-2.5 h-2.5 rounded-full shadow-xs" style={{ backgroundColor: dom.color }} />
              <span className="text-slate-700 dark:text-slate-300 font-medium">{dom.shortName}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SVG Canvas da Hélice */}
      <div className="relative w-full max-w-2xl h-[440px] flex items-center justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full select-none"
          style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.18))' }}
        >
          <defs>
            <linearGradient id="dnaStrandA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#0284C7" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.75" />
            </linearGradient>
            <linearGradient id="dnaStrandB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#EC4899" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.75" />
            </linearGradient>
            <filter id="glowEffect" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Pontes de Hidrogênio (Rungs) conectando os dois filamentos */}
          {nodes.map((node, idx) => (
            <g key={`rung-${idx}`}>
              <line
                x1={node.xA}
                y1={node.y}
                x2={node.xB}
                y2={node.y}
                stroke={node.domainColor}
                strokeWidth={hoveredTalent?.talentId === node.talent.talentId ? 3 : 1.5}
                strokeOpacity={hoveredTalent?.talentId === node.talent.talentId ? 0.95 : 0.4}
                strokeDasharray="4 4"
              />
            </g>
          ))}

          {/* Fitas principais */}
          <path d={pathStrandA} fill="none" stroke="url(#dnaStrandA)" strokeWidth="3" opacity="0.7" />
          <path d={pathStrandB} fill="none" stroke="url(#dnaStrandB)" strokeWidth="3" opacity="0.7" />

          {/* Nós dos Talentos posicionados na hélice */}
          {nodes.map((node) => {
            const isHovered = hoveredTalent?.talentId === node.talent.talentId;
            const isTop4 = node.talent.rank <= 4;

            return (
              <g
                key={node.talent.talentId}
                className="cursor-pointer transition-transform duration-200"
                onMouseEnter={() => setHoveredTalent(node.talent)}
                onMouseLeave={() => setHoveredTalent(null)}
              >
                {/* Halo de destaque para o Top 4 ou Hover */}
                {(isTop4 || isHovered) && (
                  <circle
                    cx={node.xA}
                    cy={node.y}
                    r={node.nodeRadius + (isHovered ? 8 : 5)}
                    fill={node.domainColor}
                    opacity={isHovered ? 0.4 : 0.22}
                    filter="url(#glowEffect)"
                  />
                )}

                {/* Nó Principal da fita A */}
                <circle
                  cx={node.xA}
                  cy={node.y}
                  r={node.nodeRadius}
                  fill={node.domainColor}
                  className="stroke-white dark:stroke-slate-900 transition-colors"
                  strokeWidth={isHovered ? 3 : 2}
                  style={{ filter: isTop4 ? 'url(#glowEffect)' : undefined }}
                />

                {/* Ponto espelhado na fita B para criar efeito volumétrico */}
                <circle
                  cx={node.xB}
                  cy={node.y}
                  r={Math.max(4, node.nodeRadius * 0.45)}
                  fill={node.domainColor}
                  opacity={0.4}
                />

                {/* Rótulo de texto do Talento ao lado (adaptado modo claro e modo escuro) */}
                <text
                  x={node.xA > centerX ? node.xA + node.nodeRadius + 8 : node.xA - node.nodeRadius - 8}
                  y={node.y + 4}
                  textAnchor={node.xA > centerX ? 'start' : 'end'}
                  fontSize={isHovered ? 12 : 11}
                  fontWeight={isTop4 || isHovered ? '700' : '500'}
                  className={`select-none transition-colors duration-150 ${
                    isHovered
                      ? 'fill-slate-950 dark:fill-white font-black'
                      : isTop4
                      ? 'fill-slate-900 dark:fill-slate-100 font-bold'
                      : 'fill-slate-600 dark:fill-slate-400 font-medium'
                  }`}
                >
                  #{node.talent.rank} {node.talent.name} (PR {node.talent.percentile})
                </text>
              </g>
            );
          })}
        </svg>

        {/* Tooltip flutuante interativo (com suporte a modo claro e modo escuro) */}
        {hoveredTalent && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-xl text-center shadow-2xl pointer-events-none max-w-sm z-20 transition-all">
            <div className="flex items-center justify-center gap-2 mb-1">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: DOMAINS[hoveredTalent.domain]?.color }}
              />
              <span className="text-xs uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-300">
                {DOMAINS[hoveredTalent.domain]?.name}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Rank #{hoveredTalent.rank}</span>
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{hoveredTalent.name}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
              {TALENTS[hoveredTalent.talentId]?.headline || (hoveredTalent as any).description}
            </p>
            <div className="flex items-center justify-center gap-3 mt-2 pt-2 border-t border-slate-200 dark:border-slate-700/60 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Percentil:{' '}
                <strong className="text-slate-900 dark:text-white font-mono">PR {hoveredTalent.percentile}</strong>
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                Theta: <strong className="text-slate-900 dark:text-white font-mono">{hoveredTalent.theta}</strong>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="w-full text-center text-xs text-slate-500 dark:text-slate-400 mt-1 border-t border-slate-200 dark:border-slate-800 pt-2.5">
        💡 Passe o mouse ou toque nos nós para ver o desdobramento de cada talento e sua posição no DNA.
      </div>
    </div>
  );
};
