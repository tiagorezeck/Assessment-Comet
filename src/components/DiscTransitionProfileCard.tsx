import React, { useId } from 'react';
import { DiscStyle } from '../types/disc';
import { T } from '../data/discData';

interface DiscTransitionProfileCardProps {
  scores: Record<DiscStyle, number>;
}

export const DiscTransitionProfileCard: React.FC<DiscTransitionProfileCardProps> = ({ scores }) => {
  const clipId = useId();

  // Dimensions
  const width = 230;
  const height = 185;
  const topY = 15;
  const bottomY = 135;
  const midY = (topY + bottomY) / 2; // 75
  const colWidth = 34;

  const keys: DiscStyle[] = ['D', 'I', 'S', 'C'];
  const xPositions: Record<DiscStyle, number> = {
    D: 44,
    I: 90,
    S: 136,
    C: 182,
  };

  const colors: Record<DiscStyle, string> = {
    D: '#EF4444',
    I: '#EAB308',
    S: '#22C55E',
    C: '#2563EB',
  };

  // High traits (> 50) and Low traits (<= 50) ordenados sempre do maior para o menor escore
  const highTraits = keys
    .filter((k) => (scores[k] ?? 0) > 50)
    .sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));

  const lowTraits = keys
    .filter((k) => (scores[k] ?? 0) <= 50)
    .sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));

  // Compute (x, y) for each key
  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    return bottomY - (clamped / 100) * (bottomY - topY);
  };

  const points = keys.map((k) => ({
    key: k,
    x: xPositions[k],
    y: getY(scores[k] ?? 0),
    val: scores[k] ?? 0,
    color: colors[k],
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="bg-transparent text-white rounded-2xl p-3 sm:p-3.5 border border-white/20 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 select-none">
      {/* Caixa Esquerda: "É caracterizado por:" com borda vermelha e fundo translúcido */}
      <div className="w-full sm:w-52 space-y-1.5 shrink-0">
        <h4 className="text-xs font-black uppercase tracking-wider text-white">
          É caracterizado por:
        </h4>

        <div className="border-2 border-red-400 rounded-xl p-3 bg-red-500/10 backdrop-blur-xs space-y-2">
          {/* Alto nível */}
          <div>
            <div className="text-xs font-bold text-white mb-1">
              Alto nível de:
            </div>
            {highTraits.length > 0 ? (
              <ul className="space-y-1">
                {highTraits.map((k) => (
                  <li key={k} className="flex items-center gap-1.5 text-xs text-white font-medium pl-1">
                    <span className="text-white/60">–</span>
                    <span>{T[k].label}</span>
                    <span
                      style={{ backgroundColor: colors[k] }}
                      className="w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 shadow-2xs"
                    >
                      <span className={k === 'I' ? 'text-black font-extrabold' : 'text-white'}>{k}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-[11px] text-white/60 pl-2">– Nenhum</div>
            )}
          </div>

          {/* Baixo nível */}
          <div className="pt-1.5 border-t border-red-400/30">
            <div className="text-xs font-bold text-white mb-1">
              Baixo nível de:
            </div>
            {lowTraits.length > 0 ? (
              <ul className="space-y-1">
                {lowTraits.map((k) => (
                  <li key={k} className="flex items-center gap-1.5 text-xs text-white font-medium pl-1">
                    <span className="text-white/60">–</span>
                    <span>{T[k].label}</span>
                    <span
                      style={{ backgroundColor: colors[k] }}
                      className="w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 shadow-2xs"
                    >
                      <span className={k === 'I' ? 'text-black font-extrabold' : 'text-white'}>{k}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-[11px] text-white/60 pl-2">– Nenhum</div>
            )}
          </div>
        </div>
      </div>

      {/* Gráfico Vertical DISC com Linha Contínua */}
      <div className="relative shrink-0">
        <svg width={width} height={height} className="overflow-visible select-none">
          <defs>
            {keys.map((k) => (
              <React.Fragment key={k}>
                {/* Gradiente para Alto Nível (Acima da Linha Média) */}
                <linearGradient id={`grad-high-${k}-${clipId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors[k]} stopOpacity="0.85" />
                  <stop offset="100%" stopColor={colors[k]} stopOpacity="0.15" />
                </linearGradient>
                {/* Gradiente para Baixo Nível (Abaixo da Linha Média) */}
                <linearGradient id={`grad-low-${k}-${clipId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors[k]} stopOpacity="0.15" />
                  <stop offset="100%" stopColor={colors[k]} stopOpacity="0.85" />
                </linearGradient>
              </React.Fragment>
            ))}
          </defs>

          {/* Eixo Vertical à esquerda */}
          <line
            x1={18}
            y1={topY - 5}
            x2={18}
            y2={bottomY + 5}
            stroke="rgba(255, 255, 255, 0.6)"
            strokeWidth={1.5}
          />

          {/* Linha Horizontal Média (Zero / 50%) */}
          <line
            x1={10}
            y1={midY}
            x2={width - 10}
            y2={midY}
            stroke="rgba(255, 255, 255, 0.6)"
            strokeWidth={1.5}
          />

          {/* Preenchimento das Colunas Verticais */}
          {points.map((p) => {
            const isHigh = p.val > 50;
            const barX = p.x - colWidth / 2;
            const barY = isHigh ? topY : midY;
            const barHeight = isHigh ? midY - topY : bottomY - midY;

            return (
              <rect
                key={`bar-${p.key}`}
                x={barX}
                y={barY}
                width={colWidth}
                height={barHeight}
                fill={`url(#${isHigh ? `grad-high-${p.key}-${clipId}` : `grad-low-${p.key}-${clipId}`})`}
                rx={1}
              />
            );
          })}

          {/* Linha Contínua Conectando os 4 Pontos */}
          <path
            d={linePath}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Pontos Circulares com Borda Escura */}
          {points.map((p) => (
            <g key={`pt-${p.key}`}>
              <circle
                cx={p.x}
                cy={p.y}
                r={4.5}
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth={2}
              />
            </g>
          ))}

          {/* Círculos com Letras D, I, S, C na Base */}
          {points.map((p) => (
            <g key={`badge-${p.key}`}>
              <circle
                cx={p.x}
                cy={bottomY + 24}
                r={13}
                fill={p.color}
                className="shadow-xs"
              />
              <text
                x={p.x}
                y={bottomY + 29}
                fill={p.key === 'I' ? '#000000' : '#ffffff'}
                fontWeight={900}
                fontSize={13}
                textAnchor="middle"
              >
                {p.key}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default DiscTransitionProfileCard;
