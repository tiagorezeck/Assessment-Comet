import React from 'react';
import {
  ENNEAGRAM_TYPES_LIST,
  ENNEAGRAM_TYPES_META,
  EnneagramResult,
  EnneagramTypeNumber,
} from './eneagramaData';

interface EnneagramDiagramSvgProps {
  result: EnneagramResult;
  size?: number;
}

const CX = 180;
const CY = 180;
const CIRCLE_R = 122;

/** Posição angular canônica do Eneagrama: Tipo 9 no topo (-90 deg), avançando de 40 em 40 deg */
function getNodeCoords(type: EnneagramTypeNumber, radius = CIRCLE_R) {
  const index = type === 9 ? 0 : type;
  const deg = -90 + index * 40;
  const rad = (deg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

export const EnneagramDiagramSvg: React.FC<EnneagramDiagramSvgProps> = ({
  result,
  size = 340,
}) => {
  const dominant = result.dominant;
  const wing = result.wing;
  const growthTarget = result.growthTarget;
  const stressTarget = result.stressTarget;

  const trianglePoints = ([9, 3, 6] as EnneagramTypeNumber[])
    .map((t) => {
      const p = getNodeCoords(t);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  const hexadPoints = ([1, 4, 2, 8, 5, 7] as EnneagramTypeNumber[])
    .map((t) => {
      const p = getNodeCoords(t);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  const pDom = getNodeCoords(dominant);
  const pGrowth = getNodeCoords(growthTarget);
  const pStress = getNodeCoords(stressTarget);

  // Encurta levemente a reta para a seta parar antes da borda do nó
  const shortenLine = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    padStart = 20,
    padEnd = 22
  ) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    return {
      x1: from.x + ux * padStart,
      y1: from.y + uy * padStart,
      x2: to.x - ux * padEnd,
      y2: to.y - uy * padEnd,
    };
  };

  const growthLine = shortenLine(pDom, pGrowth);
  const stressLine = shortenLine(pDom, pStress);

  return (
    <div className="flex flex-col items-center space-y-3">
      <svg
        viewBox="0 0 360 360"
        style={{ width: '100%', maxWidth: `${size}px`, height: 'auto' }}
        className="mx-auto select-none"
        role="img"
        aria-label={`Diagrama do Eneagrama destacando o Tipo ${dominant}`}
      >
        <defs>
          <marker
            id="arrow-growth"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#10B981" />
          </marker>
          <marker
            id="arrow-stress"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EF4444" />
          </marker>
        </defs>

        {/* Círculo Externo */}
        <circle
          cx={CX}
          cy={CY}
          r={CIRCLE_R}
          fill="none"
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth={2}
        />

        {/* Triângulo Interno (9-3-6) */}
        <polygon
          points={trianglePoints}
          fill="none"
          className="stroke-slate-300/75 dark:stroke-slate-700/75"
          strokeWidth={1.35}
        />

        {/* Hexade Interna (1-4-2-8-5-7) */}
        <polygon
          points={hexadPoints}
          fill="none"
          className="stroke-slate-300/75 dark:stroke-slate-700/75"
          strokeWidth={1.35}
        />

        {/* Seta de Estresse / Desintegração */}
        <line
          x1={stressLine.x1}
          y1={stressLine.y1}
          x2={stressLine.x2}
          y2={stressLine.y2}
          stroke="#EF4444"
          strokeWidth={2.4}
          strokeDasharray="5 4"
          markerEnd="url(#arrow-stress)"
        />

        {/* Seta de Crescimento / Integração */}
        <line
          x1={growthLine.x1}
          y1={growthLine.y1}
          x2={growthLine.x2}
          y2={growthLine.y2}
          stroke="#10B981"
          strokeWidth={2.6}
          markerEnd="url(#arrow-growth)"
        />

        {/* Nós de 1 a 9 */}
        {ENNEAGRAM_TYPES_LIST.map((t) => {
          const coords = getNodeCoords(t);
          const labelCoords = getNodeCoords(t, CIRCLE_R + 30);
          const meta = ENNEAGRAM_TYPES_META[t];
          const isDom = t === dominant;
          const isWing = t === wing;
          const isGrowth = t === growthTarget;
          const isStress = t === stressTarget;

          let fillClass = 'fill-white dark:fill-slate-900';
          let strokeColor = '#94A3B8';
          let textColor = undefined;

          if (isDom) {
            strokeColor = meta.color;
          } else if (isWing) {
            strokeColor = '#F59E0B';
          } else if (isGrowth) {
            strokeColor = '#10B981';
          } else if (isStress) {
            strokeColor = '#EF4444';
          }

          return (
            <g key={t}>
              {isDom && (
                <circle
                  cx={coords.x}
                  cy={coords.y}
                  r={24}
                  fill={meta.color}
                  fillOpacity={0.18}
                />
              )}
              <circle
                cx={coords.x}
                cy={coords.y}
                r={isDom ? 19 : 15.5}
                className={isDom ? undefined : fillClass}
                fill={isDom ? meta.color : undefined}
                stroke={strokeColor}
                strokeWidth={isDom || isWing ? 2.8 : 1.8}
              />
              <text
                x={coords.x}
                y={coords.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                className={isDom ? 'fill-white font-black' : 'fill-slate-800 dark:fill-slate-100 font-bold'}
                style={{ fontSize: isDom ? '14px' : '12px', fill: textColor }}
              >
                {t}
              </text>

              {/* Nome curto externo */}
              <text
                x={labelCoords.x}
                y={labelCoords.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className={
                  isDom
                    ? 'fill-slate-900 dark:fill-white font-black'
                    : isWing
                    ? 'fill-amber-600 dark:fill-amber-400 font-bold'
                    : 'fill-slate-500 dark:fill-slate-400 font-medium'
                }
                style={{ fontSize: '9px' }}
              >
                {meta.shortName}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legenda limpa em texto */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: ENNEAGRAM_TYPES_META[dominant].color }}
          />
          <span>Dominante (Tipo {dominant})</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border-2 border-amber-500 bg-white dark:bg-slate-900" />
          <span>Asa ({wing})</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-emerald-500 inline-block" />
          <span>Crescimento (→ {growthTarget})</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-rose-500 inline-block" />
          <span>Estresse (→ {stressTarget})</span>
        </span>
      </div>
    </div>
  );
};

export default EnneagramDiagramSvg;
