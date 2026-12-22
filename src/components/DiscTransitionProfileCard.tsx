import React, { useState, useEffect, useId } from 'react';
import { DiscStyle } from '../types/disc';
import { T } from '../data/discData';
import { isAboveEnergyLine, isBelowEnergyLine, isNeutralEnergyLine } from '../utils/discScale';

interface DiscTransitionProfileCardProps {
  scores: Record<DiscStyle, number>;
}

export const DiscTransitionProfileCard: React.FC<DiscTransitionProfileCardProps> = ({ scores }) => {
  const clipId = useId();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const updateTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    updateTheme();
    window.addEventListener('themechange', updateTheme);
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      window.removeEventListener('themechange', updateTheme);
      observer.disconnect();
    };
  }, []);

  // Dimensions
  const width = 264;
  const height = 200;
  const topY = 24;
  const bottomY = 148;
  const midY = (topY + bottomY) / 2; // 86
  const colWidth = 38;

  const keys: DiscStyle[] = ['D', 'I', 'S', 'C'];
  const xPositions: Record<DiscStyle, number> = {
    D: 48,
    I: 104,
    S: 160,
    C: 216,
  };

  const colors: Record<DiscStyle, string> = {
    D: '#EF4444',
    I: '#EAB308',
    S: '#22C55E',
    C: '#2563EB',
  };

  // Separação metodológica real em torno da Linha de Energia 50:
  // Acima (>= 56) | Zona Neutra (45–55) | Abaixo (<= 44)
  const highTraits = keys
    .filter((k) => isAboveEnergyLine(scores[k] ?? 50))
    .sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));

  const neutralTraits = keys
    .filter((k) => isNeutralEnergyLine(scores[k] ?? 50))
    .sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));

  const lowTraits = keys
    .filter((k) => isBelowEnergyLine(scores[k] ?? 50))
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
    <div
      className={`w-full rounded-2xl p-3.5 sm:p-4 border flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 select-none transition-colors ${
        isDark
          ? 'bg-transparent text-white border-white/20'
          : 'bg-white/95 text-slate-900 border-slate-200 shadow-sm'
      }`}
    >
      {/* Caixa Esquerda: "É caracterizado por:" */}
      <div className="w-full sm:flex-1 sm:min-w-[220px] space-y-1.5">
        <h4 className={`text-xs font-black uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}>
          É caracterizado por:
        </h4>

        <div
          className={`rounded-xl p-3 space-y-2 ${
            isDark
              ? 'border-2 border-rose-400 bg-red-500/15 backdrop-blur-xs'
              : 'border border-slate-200 bg-white shadow-2xs text-slate-900'
          }`}
        >
          {/* Alto nível */}
          <div>
            <div className={`text-xs font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Alto nível de:
            </div>
            {highTraits.length > 0 ? (
              <ul className="space-y-1">
                {highTraits.map((k) => (
                  <li key={k} className={`flex items-center justify-between gap-2 text-xs font-medium pl-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    <span className="flex items-center gap-1.5">
                      <span className={isDark ? 'text-white/60' : 'text-slate-500'}>–</span>
                      <span className={isDark ? 'text-white' : 'text-slate-900 font-semibold'}>{T[k].label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className={`font-mono tabular-nums text-[11px] font-bold ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                        {scores[k]}%
                      </span>
                      <span
                        style={{ backgroundColor: colors[k] }}
                        className="w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 shadow-2xs"
                      >
                        <span className={k === 'I' ? 'text-black font-extrabold' : 'text-white'}>{k}</span>
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={`text-[11px] pl-2 ${isDark ? 'text-white/60' : 'text-slate-500'}`}>– Nenhum</div>
            )}
          </div>

          {/* Zona Neutra / Linha 50 */}
          {neutralTraits.length > 0 && (
            <div className={`pt-1.5 border-t ${isDark ? 'border-rose-400/30' : 'border-slate-200'}`}>
              <div className={`text-xs font-bold mb-1 ${isDark ? 'text-white/90' : 'text-slate-700'}`}>
                Linha de Energia 50 (Neutro):
              </div>
              <ul className="space-y-1">
                {neutralTraits.map((k) => (
                  <li key={k} className={`flex items-center justify-between gap-2 text-xs font-medium pl-1 ${isDark ? 'text-white/90' : 'text-slate-700'}`}>
                    <span className="flex items-center gap-1.5">
                      <span className={isDark ? 'text-white/60' : 'text-slate-400'}>–</span>
                      <span>{T[k].label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className={`font-mono tabular-nums text-[11px] font-bold ${isDark ? 'text-slate-200' : 'text-slate-500'}`}>
                        {scores[k]}
                      </span>
                      <span
                        style={{ backgroundColor: colors[k] }}
                        className="w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 shadow-2xs opacity-85"
                      >
                        <span className={k === 'I' ? 'text-black font-extrabold' : 'text-white'}>{k}</span>
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Abaixo da Linha 50 (Pólo oposto) */}
          <div className={`pt-1.5 border-t ${isDark ? 'border-rose-400/30' : 'border-slate-200'}`}>
            <div className={`text-xs font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Abaixo de 50 (Baixo):
            </div>
            {lowTraits.length > 0 ? (
              <ul className="space-y-1">
                {lowTraits.map((k) => (
                  <li key={k} className={`flex items-center justify-between gap-2 text-xs font-medium pl-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    <span className="flex items-center gap-1.5">
                      <span className={isDark ? 'text-white/60' : 'text-slate-500'}>–</span>
                      <span className={isDark ? 'text-white' : 'text-slate-900 font-semibold'}>{T[k].label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className={`font-mono tabular-nums text-[11px] font-bold ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                        {scores[k]}
                      </span>
                      <span
                        style={{ backgroundColor: colors[k] }}
                        className="w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 shadow-2xs"
                      >
                        <span className={k === 'I' ? 'text-black font-extrabold' : 'text-white'}>{k}</span>
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={`text-[11px] pl-2 ${isDark ? 'text-white/60' : 'text-slate-500'}`}>– Nenhum</div>
            )}
          </div>
        </div>
      </div>

      {/* Gráfico Vertical DISC com Linha Contínua */}
      <div className="relative shrink-0">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible select-none max-w-full">
          <defs>
            {keys.map((k) => (
              <React.Fragment key={k}>
                <linearGradient id={`grad-high-${k}-${clipId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors[k]} stopOpacity="0.85" />
                  <stop offset="100%" stopColor={colors[k]} stopOpacity="0.15" />
                </linearGradient>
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
            stroke={isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(100, 116, 139, 0.4)'}
            strokeWidth={1.5}
          />

          {/* Linha Horizontal Média (Zero / 50%) */}
          <line
            x1={10}
            y1={midY}
            x2={width - 10}
            y2={midY}
            stroke={isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(100, 116, 139, 0.4)'}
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
            stroke={isDark ? '#FFFFFF' : '#334155'}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Pontos Circulares com Borda Escura e Valor */}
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
              <text
                x={p.x}
                y={p.val >= 50 ? p.y - 9 : p.y + 15}
                fill={isDark ? '#f8fafc' : '#0f172a'}
                fontSize={10}
                fontWeight={800}
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                {p.val}%
              </text>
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
