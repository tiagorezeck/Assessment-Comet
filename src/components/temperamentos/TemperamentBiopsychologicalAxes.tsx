import React from 'react';
import { TemperamentKey, TEMPERAMENTS_BASE } from '../../modules/temperamentos/original/temperamentProfilesData';
import { Flame, Wind, Mountain, Waves, Compass, Activity } from 'lucide-react';

interface TemperamentBiopsychologicalAxesProps {
  scores: Record<TemperamentKey, number>;
  percentages: Record<TemperamentKey, number>;
  primary: TemperamentKey;
  secondary?: TemperamentKey;
}

export const TemperamentBiopsychologicalAxes: React.FC<TemperamentBiopsychologicalAxesProps> = ({
  scores,
  percentages,
  primary,
  secondary,
}) => {
  // Cálculo dos eixos biopsicológicos:
  // Temperatura: Quente (Colérico + Sanguíneo) vs Frio (Melancólico + Fleumático)
  const quenteScore = (scores.colerico || 0) + (scores.sanguineo || 0);
  const frioScore = (scores.melancolico || 0) + (scores.fleumatico || 0);
  const totalTemp = quenteScore + frioScore || 1;
  const tempRatio = (quenteScore - frioScore) / totalTemp; // Range [-1.0, 1.0]

  // Umidade: Úmido (Sanguíneo + Fleumático) vs Seco (Colérico + Melancólico)
  const umidoScore = (scores.sanguineo || 0) + (scores.fleumatico || 0);
  const secoScore = (scores.colerico || 0) + (scores.melancolico || 0);
  const totalUmid = umidoScore + secoScore || 1;
  const umidRatio = (umidoScore - secoScore) / totalUmid; // Range [-1.0, 1.0]

  // Dimensões do gráfico SVG
  const width = 540;
  const height = 480;
  const cx = width / 2;
  const cy = height / 2;
  const plotWidth = 380;
  const plotHeight = 340;

  // Mapeia -1.0 .. +1.0 para coordenadas SVG (Y invertido)
  // X: Seco (-1.0) -> Esquerda, Úmido (+1.0) -> Direita
  // Y: Frio (-1.0) -> Baixo, Quente (+1.0) -> Cima
  const markerX = cx + umidRatio * (plotWidth / 2);
  const markerY = cy - tempRatio * (plotHeight / 2);

  const primaryInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;

  return (
    <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 backdrop-blur-xl shadow-xl flex flex-col justify-between space-y-6 select-none">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
            <Compass className="w-3.5 h-3.5 text-red-500" />
            <span>Matriz Biopsicológica Clássica</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
            Eixos Constitucionais (Quente/Frio & Seco/Úmido)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Mapeamento da velocidade de reação (Temperatura) e retenção de impressões (Umidade)
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-bold shrink-0">
          <Activity className="w-4 h-4 text-amber-500 animate-pulse" />
          <span>Posição Mapeada: {primaryInfo.name}</span>
        </div>
      </div>

      {/* ── GRÁFICO DOS EIXOS EM GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* COLUNA ESQUERDA: SVG DOS 4 QUADRANTES COM MARCADOR */}
        <div className="lg:col-span-8 flex flex-col items-center justify-center relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto max-w-[540px] overflow-visible"
          >
            {/* Definição dos gradientes de fundo dos 4 quadrantes */}
            <defs>
              <linearGradient id="quad-colerico" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="quad-sanguineo" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="quad-melancolico" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="quad-fleumatico" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.04" />
              </linearGradient>
              <filter id="glow-marker" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Fundo de Moldura dos Quadrantes */}
            <rect
              x={cx - plotWidth / 2}
              y={cy - plotHeight / 2}
              width={plotWidth}
              height={plotHeight}
              rx="20"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="2"
            />

            {/* 4 Quadrantes Coloridos Internos */}
            {/* Top-Left: COLÉRICO (Fogo, Quente + Seco) */}
            <rect
              x={cx - plotWidth / 2}
              y={cy - plotHeight / 2}
              width={plotWidth / 2}
              height={plotHeight / 2}
              fill="url(#quad-colerico)"
              rx="16"
            />
            {/* Top-Right: SANGUÍNEO (Ar, Quente + Úmido) */}
            <rect
              x={cx}
              y={cy - plotHeight / 2}
              width={plotWidth / 2}
              height={plotHeight / 2}
              fill="url(#quad-sanguineo)"
              rx="16"
            />
            {/* Bottom-Left: MELANCÓLICO (Terra, Frio + Seco) */}
            <rect
              x={cx - plotWidth / 2}
              y={cy}
              width={plotWidth / 2}
              height={plotHeight / 2}
              fill="url(#quad-melancolico)"
              rx="16"
            />
            {/* Bottom-Right: FLEUMÁTICO (Água, Frio + Úmido) */}
            <rect
              x={cx}
              y={cy}
              width={plotWidth / 2}
              height={plotHeight / 2}
              fill="url(#quad-fleumatico)"
              rx="16"
            />

            {/* Linhas de Grade Internas Secundárias */}
            {[-0.5, 0.5].map((val) => (
              <React.Fragment key={val}>
                <line
                  x1={cx + val * (plotWidth / 2)}
                  y1={cy - plotHeight / 2}
                  x2={cx + val * (plotWidth / 2)}
                  y2={cy + plotHeight / 2}
                  stroke="#334155"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                  opacity="0.5"
                />
                <line
                  x1={cx - plotWidth / 2}
                  y1={cy + val * (plotHeight / 2)}
                  x2={cx + plotWidth / 2}
                  y2={cy + val * (plotHeight / 2)}
                  stroke="#334155"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                  opacity="0.5"
                />
              </React.Fragment>
            ))}

            {/* EIXOS PRINCIPAIS (Cruz Central Branca) */}
            <line
              x1={cx}
              y1={cy - plotHeight / 2 - 12}
              x2={cx}
              y2={cy + plotHeight / 2 + 12}
              stroke="#64748b"
              strokeWidth="2.5"
            />
            <line
              x1={cx - plotWidth / 2 - 12}
              y1={cy}
              x2={cx + plotWidth / 2 + 12}
              y2={cy}
              stroke="#64748b"
              strokeWidth="2.5"
            />

            {/* RÓTULOS DOS EIXOS (TOP, BOTTOM, LEFT, RIGHT) */}
            {/* Top: QUENTE */}
            <g transform={`translate(${cx}, ${cy - plotHeight / 2 - 25})`}>
              <rect x="-45" y="-12" width="90" height="24" rx="12" fill="#ef4444" />
              <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" className="uppercase font-mono">
                QUENTE
              </text>
            </g>

            {/* Bottom: FRIO */}
            <g transform={`translate(${cx}, ${cy + plotHeight / 2 + 25})`}>
              <rect x="-40" y="-12" width="80" height="24" rx="12" fill="#3b82f6" />
              <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" className="uppercase font-mono">
                FRIO
              </text>
            </g>

            {/* Left: SECO */}
            <g transform={`translate(${cx - plotWidth / 2 - 35}, ${cy})`}>
              <rect x="-35" y="-12" width="70" height="24" rx="12" fill="#64748b" />
              <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" className="uppercase font-mono">
                SECO
              </text>
            </g>

            {/* Right: ÚMIDO */}
            <g transform={`translate(${cx + plotWidth / 2 + 35}, ${cy})`}>
              <rect x="-40" y="-12" width="80" height="24" rx="12" fill="#f59e0b" />
              <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" className="uppercase font-mono">
                ÚMIDO
              </text>
            </g>

            {/* NOMES E ÍCONES DOS TEMPERAMENTOS NOS QUADRANTES */}
            {/* Top-Left: COLÉRICO (Fogo) */}
            <g transform={`translate(${cx - plotWidth / 4}, ${cy - plotHeight / 4})`}>
              <text textAnchor="middle" fontSize="13" fontWeight="900" fill="#ef4444" opacity="0.8" className="uppercase font-serif">
                COLÉRICO 🔥
              </text>
              <text y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8" opacity="0.7">
                Quente + Seco
              </text>
            </g>

            {/* Top-Right: SANGUÍNEO (Ar) */}
            <g transform={`translate(${cx + plotWidth / 4}, ${cy - plotHeight / 4})`}>
              <text textAnchor="middle" fontSize="13" fontWeight="900" fill="#f59e0b" opacity="0.8" className="uppercase font-serif">
                SANGUÍNEO 💨
              </text>
              <text y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8" opacity="0.7">
                Quente + Úmido
              </text>
            </g>

            {/* Bottom-Left: MELANCÓLICO (Terra) */}
            <g transform={`translate(${cx - plotWidth / 4}, ${cy + plotHeight / 4})`}>
              <text textAnchor="middle" fontSize="13" fontWeight="900" fill="#3b82f6" opacity="0.8" className="uppercase font-serif">
                MELANCÓLICO ⛰️
              </text>
              <text y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8" opacity="0.7">
                Frio + Seco
              </text>
            </g>

            {/* Bottom-Right: FLEUMÁTICO (Água) */}
            <g transform={`translate(${cx + plotWidth / 4}, ${cy + plotHeight / 4})`}>
              <text textAnchor="middle" fontSize="13" fontWeight="900" fill="#10b981" opacity="0.8" className="uppercase font-serif">
                FLEUMÁTICO 🌊
              </text>
              <text y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8" opacity="0.7">
                Frio + Úmido
              </text>
            </g>

            {/* MARCADOR PULSANTE DA POSIÇÃO DO PARTICIPANTE */}
            <g filter="url(#glow-marker)">
              {/* Anel Pulsante Externo */}
              <circle
                cx={markerX}
                cy={markerY}
                r="18"
                fill="#f59e0b"
                fillOpacity="0.25"
                stroke="#f59e0b"
                strokeWidth="2"
                className="animate-ping"
              />
              {/* Circulo Interno */}
              <circle
                cx={markerX}
                cy={markerY}
                r="10"
                fill="#fbbf24"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <circle cx={markerX} cy={markerY} r="4" fill="#78350f" />
            </g>
          </svg>
        </div>

        {/* COLUNA DIREITA: EXPLICAÇÃO DOS EIXOS E PONTUAÇÃO */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
              Análise de Dinâmica Biopsicológica
            </h4>

            {/* Eixo 1: Temperatura */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">Eixo Temperatura</span>
                <span className={quenteScore >= frioScore ? 'text-red-500 font-mono font-black' : 'text-blue-500 font-mono font-black'}>
                  {quenteScore >= frioScore ? 'QUENTE (Ativo)' : 'FRIO (Reflexivo)'}
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-red-500 transition-all duration-500"
                  style={{ width: `${Math.round((quenteScore / totalTemp) * 100)}%` }}
                  title="Quente"
                />
                <div
                  className="h-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${Math.round((frioScore / totalTemp) * 100)}%` }}
                  title="Frio"
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Quente: {Math.round((quenteScore / totalTemp) * 100)}%</span>
                <span>Frio: {Math.round((frioScore / totalTemp) * 100)}%</span>
              </div>
            </div>

            {/* Eixo 2: Umidade */}
            <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">Eixo Umidade</span>
                <span className={umidoScore >= secoScore ? 'text-amber-500 font-mono font-black' : 'text-slate-400 font-mono font-black'}>
                  {umidoScore >= secoScore ? 'ÚMIDO (Conectado)' : 'SECO (Focado)'}
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-slate-500 transition-all duration-500"
                  style={{ width: `${Math.round((secoScore / totalUmid) * 100)}%` }}
                  title="Seco"
                />
                <div
                  className="h-full bg-amber-500 transition-all duration-500"
                  style={{ width: `${Math.round((umidoScore / totalUmid) * 100)}%` }}
                  title="Úmido"
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Seco: {Math.round((secoScore / totalUmid) * 100)}%</span>
                <span>Úmido: {Math.round((umidoScore / totalUmid) * 100)}%</span>
              </div>
            </div>

            {/* Resumo Interpretativo */}
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>{primaryInfo.name}:</strong> Possui reação{' '}
              <span className="text-amber-600 dark:text-amber-400 font-bold">{primaryInfo.reacao}</span>. Sua constituição natural favorece{' '}
              {primaryInfo.eixoTemperatura.toLowerCase()} e {primaryInfo.eixoUmidade.toLowerCase()}.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
