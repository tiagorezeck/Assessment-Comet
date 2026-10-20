import React, { useMemo } from 'react';
import {
  Palette,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';

export interface CromaticasChartProps {
  personName: string;
  scores: {
    D: number;
    I: number;
    S: number;
    C: number;
  };
  natural?: {
    D: number;
    I: number;
    S: number;
    C: number;
  };
  adapted?: {
    D: number;
    I: number;
    S: number;
    C: number;
  };
  current?: {
    D: number;
    I: number;
    S: number;
    C: number;
  };
  showCardWrapper?: boolean;
}

// Cores base calibradas para os 4 cantos da matriz 5x5
// Top-Left (0,0): Vermelho Carmim (D - Dominância)
// Top-Right (0,4): Amarelo Âmbar (I - Influência)
// Bottom-Left (4,0): Azul Cobalto (C - Conformidade)
// Bottom-Right (4,4): Verde Esmeralda (S - Estabilidade)
const CORNER_COLORS = {
  TL: { r: 239, g: 68, b: 68, hex: '#EF4444', label: 'Dominância (D)', colorName: 'Vermelho Carmim' },
  TR: { r: 245, g: 158, b: 11, hex: '#F59E0B', label: 'Influência (I)', colorName: 'Amarelo Âmbar' },
  BL: { r: 59, g: 130, b: 246, hex: '#3B82F6', label: 'Conformidade (C)', colorName: 'Azul Cobalto' },
  BR: { r: 16, g: 185, b: 129, hex: '#10B981', label: 'Estabilidade (S)', colorName: 'Verde Esmeralda' },
};

/** Calcula as coordenadas da matriz 5x5 (row, col) e valores contínuos (-1 a +1) */
function calculateChromaticCoords(scores: { D: number; I: number; S: number; C: number }) {
  const { D = 25, I = 25, S = 25, C = 25 } = scores;
  const total = D + I + S + C || 1;

  // Eixo Vertical: topo [D+I] (-1) até base [C+S] (+1)
  const verticalScore = (C + S - (D + I)) / total;
  const row = Math.max(0, Math.min(4, Math.round(((verticalScore + 1) / 2) * 4)));

  // Eixo Horizontal: esq [D+C] (-1) até dir [I+S] (+1)
  const horizontalScore = (I + S - (D + C)) / total;
  const col = Math.max(0, Math.min(4, Math.round(((horizontalScore + 1) / 2) * 4)));

  // Percentuais de inclinação polar
  // Ritmo: Assertivo (D+I) vs Receptivo (C+S)
  const assertivoPct = Math.round(((D + I) / total) * 100);
  const receptivoPct = 100 - assertivoPct;

  // Orientação: Controlado/Tarefas (D+C) vs Aberto/Pessoas (I+S)
  const controladoPct = Math.round(((D + C) / total) * 100);
  const abertoPct = 100 - controladoPct;

  return {
    row,
    col,
    verticalScore,
    horizontalScore,
    assertivoPct,
    receptivoPct,
    controladoPct,
    abertoPct,
  };
}

/** Interpolação bilinear de cor na matriz */
function getInterpolatedCell(r: number, c: number) {
  const u = c / 4; // 0 (esq) a 1 (dir)
  const v = r / 4; // 0 (topo) a 1 (base)

  const topR = CORNER_COLORS.TL.r * (1 - u) + CORNER_COLORS.TR.r * u;
  const topG = CORNER_COLORS.TL.g * (1 - u) + CORNER_COLORS.TR.g * u;
  const topB = CORNER_COLORS.TL.b * (1 - u) + CORNER_COLORS.TR.b * u;

  const botR = CORNER_COLORS.BL.r * (1 - u) + CORNER_COLORS.BR.r * u;
  const botG = CORNER_COLORS.BL.g * (1 - u) + CORNER_COLORS.BR.g * u;
  const botB = CORNER_COLORS.BL.b * (1 - u) + CORNER_COLORS.BR.b * u;

  const finalR = Math.round(topR * (1 - v) + botR * v);
  const finalG = Math.round(topG * (1 - v) + botG * v);
  const finalB = Math.round(topB * (1 - v) + botB * v);

  const hex = `#${((1 << 24) + (finalR << 16) + (finalG << 8) + finalB).toString(16).slice(1).toUpperCase()}`;

  // Nome interpretativo do polo
  const horizontalPole = c < 2 ? 'Controlado' : c > 2 ? 'Aberto' : 'Equilibrado';
  const verticalPole = r < 2 ? 'Assertivo' : r > 2 ? 'Receptivo' : 'Equilibrado';
  const label = `${horizontalPole} – ${verticalPole}`;

  return { r: finalR, g: finalG, b: finalB, hex, horizontalPole, verticalPole, label };
}

export const CromaticasChart: React.FC<CromaticasChartProps> = ({
  scores,
  current,
}) => {
  // Scores efetivos (usando current ou scores)
  const effectiveScores = current || scores;

  // Coordenadas calculadas
  const activeCalc = useMemo(() => calculateChromaticCoords(effectiveScores), [effectiveScores]);

  // Matriz 5x5 pré-calculada
  const matrix = useMemo(() => {
    const grid = [];
    for (let r = 0; r < 5; r++) {
      const rowList = [];
      for (let c = 0; c < 5; c++) {
        rowList.push(getInterpolatedCell(r, c));
      }
      grid.push(rowList);
    }
    return grid;
  }, []);

  // Célula ativa do participante
  const activeCell = matrix[activeCalc.row][activeCalc.col];

  return (
    <div className="relative w-full max-w-[540px] mx-auto select-none font-sans bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs dark:shadow-2xl overflow-hidden flex flex-col justify-between transition-colors">
      {/* GLOW DE FUNDO SUAVE NOS 4 CANTOS */}
      <div className="absolute top-0 left-0 w-36 h-36 bg-rose-500/5 dark:bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-36 h-36 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* CABEÇALHO COMPACTO: TÍTULO E RESULTADO NO TOPO (sem subtítulo com nome) */}
      <div className="relative z-10 px-4 py-3 border-b border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Palette className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">
              Matriz Cromática DISC
            </h3>
          </div>
          {/* RESULTADO NO TOPO JUNTO COM O TÍTULO */}
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 text-[11px] font-black tracking-wide shadow-2xs">
            {activeCell.label}
          </span>
        </div>
      </div>

      {/* ÁREA CENTRAL DO GRÁFICO (MATRIZ + POLOS DIRECIONAIS EXTERNOS) */}
      <div className="relative px-2.5 py-3 sm:px-3 sm:py-3.5 flex flex-col items-center justify-center">
        {/* POLO SUPERIOR: ASSERTIVO (FORA DO GRÁFICO) */}
        <div className="flex flex-col items-center mb-1.5 text-center">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 shadow-2xs">
            <ArrowUp className="w-3 h-3 text-amber-500 dark:text-amber-400" />
            <span>ASSERTIVO</span>
            <span className="text-[9px] font-semibold text-amber-600 dark:text-amber-400/80 font-mono">({activeCalc.assertivoPct}%)</span>
          </div>
          <span className="text-[8.5px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Ritmo Rápido • Proatividade • Decisão</span>
        </div>

        {/* CONTAINER COM POLOS LATERAIS VERTICAIS FORA DA MATRIZ */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 w-full">
          {/* POLO ESQUERDO: CONTROLADO (VERTICAL, FORA DA MATRIZ) */}
          <div className="flex flex-col items-center justify-between py-2 sm:py-3 px-1 sm:px-1.5 rounded-xl bg-blue-50/90 dark:bg-blue-500/10 border border-blue-200/80 dark:border-blue-500/20 text-blue-700 dark:text-blue-300 shadow-2xs self-stretch w-7 sm:w-8.5 shrink-0 select-none">
            <ArrowLeft className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 shrink-0" />
            <div className="flex flex-col items-center justify-center flex-1 my-1">
              <span
                style={{ writingMode: 'vertical-rl' }}
                className="text-[9.5px] sm:text-[10px] font-black uppercase tracking-widest rotate-180 py-1"
              >
                CONTROLADO
              </span>
              <span className="text-[8.5px] font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                {activeCalc.controladoPct}%
              </span>
            </div>
            <span
              style={{ writingMode: 'vertical-rl' }}
              className="text-[7.5px] sm:text-[8px] text-slate-500 dark:text-slate-400 font-medium rotate-180 tracking-tight opacity-90"
            >
              Tarefas • Lógica • Métodos
            </span>
          </div>

          {/* MATRIZ DE FUNDO 5x5 */}
          <div className="relative p-2.5 sm:p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 shadow-inner shrink-0">
            {/* RÓTULOS DOS CANTOS (QUADRANTES DISC) */}
            <div className="absolute top-1 left-2 text-[8px] font-black uppercase tracking-wider text-rose-500 dark:text-rose-400 flex items-center gap-1 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> D
            </div>
            <div className="absolute top-1 right-2 text-[8px] font-black uppercase tracking-wider text-amber-500 dark:text-amber-400 flex items-center gap-1 pointer-events-none">
              I <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            </div>
            <div className="absolute bottom-1 left-2 text-[8px] font-black uppercase tracking-wider text-blue-500 dark:text-blue-400 flex items-center gap-1 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> C
            </div>
            <div className="absolute bottom-1 right-2 text-[8px] font-black uppercase tracking-wider text-emerald-500 dark:text-emerald-400 flex items-center gap-1 pointer-events-none">
              S <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>

            {/* LINHAS GUIA CROSSHAIR PARA A CÉLULA ATIVA */}
            <div
              className="absolute pointer-events-none z-10 transition-all duration-300"
              style={{
                top: `${(activeCalc.row / 4) * 78 + 11}%`,
                left: '6%',
                right: '6%',
                height: '1px',
                background: 'linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.45) 50%, transparent)',
              }}
            />
            <div
              className="absolute pointer-events-none z-10 transition-all duration-300"
              style={{
                left: `${(activeCalc.col / 4) * 78 + 11}%`,
                top: '6%',
                bottom: '6%',
                width: '1px',
                background: 'linear-gradient(180deg, transparent, rgba(148, 163, 184, 0.45) 50%, transparent)',
              }}
            />

            {/* GRID 5x5 DE CÉLULAS ESFÉRICAS CROMÁTICAS */}
            <div className="grid grid-cols-5 gap-2 sm:gap-2.5 my-2 relative z-10">
              {matrix.map((rowArr, rIdx) =>
                rowArr.map((cell, cIdx) => {
                  const isSelected = rIdx === activeCalc.row && cIdx === activeCalc.col;

                  return (
                    <div
                      key={`cell-${rIdx}-${cIdx}`}
                      className="relative flex items-center justify-center p-0.5"
                    >
                      {/* O CÍRCULO CROMÁTICO */}
                      <div
                        style={{
                          backgroundColor: cell.hex,
                          borderRadius: '50%',
                          aspectRatio: '1 / 1',
                          boxShadow: isSelected
                            ? `0 0 14px ${cell.hex}, 0 0 4px #FFFFFF`
                            : undefined,
                        }}
                        className={`w-6.5 h-6.5 sm:w-7.5 sm:h-7.5 shrink-0 transition-all duration-200 relative ${
                          isSelected
                            ? 'scale-125 z-30 ring-2.5 ring-slate-900 dark:ring-white border-2 border-white dark:border-slate-950'
                            : 'opacity-90 hover:opacity-100 hover:scale-105 border border-black/10 dark:border-white/10'
                        }`}
                        title={`[${rIdx}, ${cIdx}] ${cell.label}`}
                      >
                        {/* Brilho interno 3D suave */}
                        <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-black/20 via-transparent to-white/40 pointer-events-none" />
                      </div>

                      {/* MARCADOR PRINCIPAL DA POSIÇÃO ATIVA COM ONDAS E BADGE */}
                      {isSelected && (
                        <>
                          {/* Anel de Radar / Ping Animation */}
                          <span
                            className="absolute w-9 h-9 sm:w-10 sm:h-10 rounded-full animate-ping pointer-events-none z-10 opacity-35"
                            style={{ backgroundColor: cell.hex }}
                          />

                          {/* Tag Flutuante "Você" */}
                          <div className="absolute -bottom-4 sm:-bottom-4.5 z-40 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-900 text-white dark:bg-slate-900/95 dark:text-white border border-slate-200 dark:border-white/60 shadow-md text-[8px] sm:text-[8.5px] font-black whitespace-nowrap pointer-events-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Você</span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* POLO DIREITO: ABERTO (VERTICAL, FORA DA MATRIZ) */}
          <div className="flex flex-col items-center justify-between py-2 sm:py-3 px-1 sm:px-1.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 shadow-2xs self-stretch w-7 sm:w-8.5 shrink-0 select-none">
            <ArrowRight className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
            <div className="flex flex-col items-center justify-center flex-1 my-1">
              <span
                style={{ writingMode: 'vertical-rl' }}
                className="text-[9.5px] sm:text-[10px] font-black uppercase tracking-widest rotate-180 py-1"
              >
                ABERTO
              </span>
              <span className="text-[8.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {activeCalc.abertoPct}%
              </span>
            </div>
            <span
              style={{ writingMode: 'vertical-rl' }}
              className="text-[7.5px] sm:text-[8px] text-slate-500 dark:text-slate-400 font-medium rotate-180 tracking-tight opacity-90"
            >
              Pessoas • Relações • Flexibilidade
            </span>
          </div>
        </div>

        {/* POLO INFERIOR: RECEPTIVO (FORA DO GRÁFICO) */}
        <div className="flex flex-col items-center mt-1.5 text-center">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-300 shadow-2xs">
            <ArrowDown className="w-3 h-3 text-blue-500 dark:text-blue-400" />
            <span>RECEPTIVO</span>
            <span className="text-[9px] font-semibold text-blue-600 dark:text-blue-400/80 font-mono">({activeCalc.receptivoPct}%)</span>
          </div>
          <span className="text-[8.5px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Ritmo Reflexivo • Escuta Atenta • Ponderação</span>
        </div>
      </div>

      {/* MEDIDORES BIPOLARES DE EQUILÍBRIO DOS 2 GRANDES EIXOS */}
      <div className="relative z-10 bg-slate-50/80 dark:bg-slate-900/90 border-t border-slate-100 dark:border-slate-800/80 p-3 sm:p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {/* EIXO 1: ASSERTIVO VS RECEPTIVO */}
          <div className="p-2 sm:p-2.5 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/70 shadow-2xs space-y-1">
            <div className="flex justify-between items-center text-[9.5px] font-black uppercase tracking-wider">
              <span className="text-amber-600 dark:text-amber-400">Assertivo ({activeCalc.assertivoPct}%)</span>
              <span className="text-blue-600 dark:text-blue-400">Receptivo ({activeCalc.receptivoPct}%)</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                style={{ width: `${activeCalc.assertivoPct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                style={{ width: `${activeCalc.receptivoPct}%` }}
              />
            </div>
            <span className="text-[8.5px] text-slate-500 dark:text-slate-400 block text-center font-medium">
              Ritmo: {activeCalc.assertivoPct >= 50 ? 'Orientação Proativa e Acelerada' : 'Orientação Reflexiva e Cautelosa'}
            </span>
          </div>

          {/* EIXO 2: CONTROLADO VS ABERTO */}
          <div className="p-2 sm:p-2.5 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/70 shadow-2xs space-y-1">
            <div className="flex justify-between items-center text-[9.5px] font-black uppercase tracking-wider">
              <span className="text-blue-600 dark:text-blue-400">Controlado ({activeCalc.controladoPct}%)</span>
              <span className="text-emerald-600 dark:text-emerald-400">Aberto ({activeCalc.abertoPct}%)</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500"
                style={{ width: `${activeCalc.controladoPct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${activeCalc.abertoPct}%` }}
              />
            </div>
            <span className="text-[8.5px] text-slate-500 dark:text-slate-400 block text-center font-medium">
              Foco: {activeCalc.controladoPct >= 50 ? 'Processos e Métodos' : 'Relações e Pessoas'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CromaticasChart;
