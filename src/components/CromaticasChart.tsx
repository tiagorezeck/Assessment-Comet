import React, { useMemo } from 'react';
import {
  Palette,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  CHROMATIC_COLORS_META,
  ChromaticColorKey,
  resolveUnifiedChromaticPosition,
} from '../modules/temperamentos/typixDiscoveryData';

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
  sourceMode?: 'disc' | 'typix';
  typixPercentages?: {
    Red: number;
    Yellow: number;
    Blue: number;
    Green: number;
  };
}

// Cores base calibradas para os 4 cantos da matriz 5x5
// Top-Left (0,0): Colérico / Vermelho (D)
// Top-Right (0,4): Sanguíneo / Amarelo (I)
// Bottom-Left (4,0): Melancólico / Azul (C)
// Bottom-Right (4,4): Fleumático / Verde (S)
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
  sourceMode = 'disc',
  typixPercentages,
}) => {
  const isTypix = sourceMode === 'typix';

  // Scores efetivos (usando Typix se modo typix, senão current ou scores)
  const effectiveScores = useMemo(
    () =>
      isTypix && typixPercentages
        ? {
            D: typixPercentages.Red,
            I: typixPercentages.Yellow,
            S: typixPercentages.Green,
            C: typixPercentages.Blue,
          }
        : current || scores,
    [isTypix, typixPercentages, current, scores]
  );

  // Coordenadas calculadas
  const activeCalc = useMemo(() => calculateChromaticCoords(effectiveScores), [effectiveScores]);

  // Posição unificada compartilhada com a Roda Cromática (8 arquétipos)
  const unified = useMemo(() => {
    const pctInput: Record<ChromaticColorKey, number> =
      isTypix && typixPercentages
        ? typixPercentages
        : {
            Red: effectiveScores.D,
            Yellow: effectiveScores.I,
            Green: effectiveScores.S,
            Blue: effectiveScores.C,
          };
    return resolveUnifiedChromaticPosition(pctInput);
  }, [isTypix, typixPercentages, effectiveScores]);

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

  const activeRow = isTypix ? unified.row : activeCalc.row;
  const activeCol = isTypix ? unified.col : activeCalc.col;
  const activeCell = matrix[activeRow][activeCol];
  const dominantColorMeta = CHROMATIC_COLORS_META[unified.archetype.colorKey];

  return (
    <div className="relative w-full max-w-[600px] mx-auto select-none font-sans bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col justify-between transition-colors">
      {/* CABEÇALHO COMPACTO: TÍTULO + ARQUÉTIPO UNIFICADO */}
      <div className="relative z-10 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
              <Palette className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-bold tracking-wide text-slate-900 dark:text-white truncate">
                {isTypix ? 'Matriz Cromática · 4 Temperamentos' : 'Matriz Cromática DISC'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isTypix
                  ? `${unified.archetype.temperamentLabel} (${dominantColorMeta.short}) · Eixos ${activeCell.label}`
                  : activeCell.label}
              </p>
            </div>
          </div>

          <div
            className="px-2.5 py-1 rounded-lg border text-xs font-extrabold tracking-tight shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: `${unified.hex}18`,
              borderColor: `${unified.hex}55`,
              color: dominantColorMeta.hex,
            }}
          >
            {isTypix ? unified.archetype.label : activeCell.label}
          </div>
        </div>
      </div>

      {/* ÁREA CENTRAL DO GRÁFICO (MATRIZ + POLOS DIRECIONAIS EXTERNOS) */}
      <div className="relative px-3 py-4 flex flex-col items-center justify-center">
        {/* POLO SUPERIOR: ASSERTIVO */}
        <div className="flex flex-col items-center mb-2 text-center">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <ArrowUp className="w-3 h-3 text-amber-500 dark:text-amber-400" />
            <span>Assertivo</span>
            <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {activeCalc.assertivoPct}%
            </span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            Ritmo Rápido · Proatividade · Decisão
          </span>
        </div>

        {/* CONTAINER COM POLOS LATERAIS VERTICAIS FORA DA MATRIZ */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 w-full">
          {/* POLO ESQUERDO: CONTROLADO */}
          <div className="flex flex-col items-center justify-between py-2.5 px-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-blue-700 dark:text-blue-300 self-stretch w-8 shrink-0 select-none">
            <ArrowLeft className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 shrink-0" />
            <div className="flex flex-col items-center justify-center flex-1 my-1">
              <span
                style={{ writingMode: 'vertical-rl' }}
                className="text-[10px] font-bold uppercase tracking-wider rotate-180 py-1"
              >
                Controlado
              </span>
              <span className="text-[9px] font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                {activeCalc.controladoPct}%
              </span>
            </div>
            <span
              style={{ writingMode: 'vertical-rl' }}
              className="text-[8px] text-slate-500 dark:text-slate-400 font-medium rotate-180 tracking-tight"
            >
              Tarefas · Lógica · Métodos
            </span>
          </div>

          {/* MATRIZ DE FUNDO 5x5 */}
          <div className="relative p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shrink-0">
            {/* RÓTULOS DOS 4 CANTOS (TEMPERAMENTO + COR) */}
            <div className="absolute top-1.5 left-2.5 text-[9px] font-bold tracking-wide text-rose-600 dark:text-rose-400 pointer-events-none">
              {isTypix ? 'Colérico · Vermelho' : 'D · Vermelho'}
            </div>
            <div className="absolute top-1.5 right-2.5 text-[9px] font-bold tracking-wide text-amber-600 dark:text-amber-400 pointer-events-none">
              {isTypix ? 'Sanguíneo · Amarelo' : 'I · Amarelo'}
            </div>
            <div className="absolute bottom-1.5 left-2.5 text-[9px] font-bold tracking-wide text-blue-600 dark:text-blue-400 pointer-events-none">
              {isTypix ? 'Melancólico · Azul' : 'C · Azul'}
            </div>
            <div className="absolute bottom-1.5 right-2.5 text-[9px] font-bold tracking-wide text-emerald-600 dark:text-emerald-400 pointer-events-none">
              {isTypix ? 'Fleumático · Verde' : 'S · Verde'}
            </div>

            {/* LINHAS GUIA CROSSHAIR PARA A CÉLULA ATIVA */}
            <div
              className="absolute pointer-events-none z-10 transition-all duration-200"
              style={{
                top: `${(activeRow / 4) * 74 + 13}%`,
                left: '8%',
                right: '8%',
                height: '1px',
                background: 'linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.5) 50%, transparent)',
              }}
            />
            <div
              className="absolute pointer-events-none z-10 transition-all duration-200"
              style={{
                left: `${(activeCol / 4) * 74 + 13}%`,
                top: '8%',
                bottom: '8%',
                width: '1px',
                background: 'linear-gradient(180deg, transparent, rgba(148, 163, 184, 0.5) 50%, transparent)',
              }}
            />

            {/* GRID 5x5 DE CÉLULAS ESFÉRICAS CROMÁTICAS */}
            <div className="grid grid-cols-5 gap-2.5 sm:gap-4 my-4 relative z-10">
              {matrix.map((rowArr, rIdx) =>
                rowArr.map((cell, cIdx) => {
                  const isSelected = rIdx === activeRow && cIdx === activeCol;
                  const sphereHex = isSelected && isTypix ? unified.hex : cell.hex;

                  return (
                    <div
                      key={`cell-${rIdx}-${cIdx}`}
                      className="relative flex items-center justify-center p-0.5"
                    >
                      <div
                        style={{
                          backgroundColor: sphereHex,
                          borderRadius: '50%',
                          aspectRatio: '1 / 1',
                          boxShadow: isSelected
                            ? `0 0 12px ${sphereHex}`
                            : undefined,
                        }}
                        className={`w-7 h-7 sm:w-10 sm:h-10 shrink-0 transition-transform duration-200 relative ${
                          isSelected
                            ? 'scale-120 z-30 ring-2 ring-slate-900 dark:ring-white border-2 border-white dark:border-slate-950'
                            : 'opacity-90 hover:opacity-100 hover:scale-105 border border-black/10 dark:border-white/10'
                        }`}
                        title={
                          isTypix
                            ? `${unified.archetype.label} (${cell.label})`
                            : `[${rIdx}, ${cIdx}] ${cell.label}`
                        }
                      >
                        <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-black/15 via-transparent to-white/35 pointer-events-none" />
                      </div>

                      {isSelected && (
                        <div className="absolute -bottom-4.5 z-40 px-1.5 py-0.5 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-950 border border-slate-700 dark:border-slate-300 shadow-sm text-[9px] font-bold whitespace-nowrap pointer-events-none">
                          {isTypix ? unified.archetype.label : 'Você'}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* POLO DIREITO: ABERTO */}
          <div className="flex flex-col items-center justify-between py-2.5 px-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-emerald-700 dark:text-emerald-300 self-stretch w-8 shrink-0 select-none">
            <ArrowRight className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
            <div className="flex flex-col items-center justify-center flex-1 my-1">
              <span
                style={{ writingMode: 'vertical-rl' }}
                className="text-[10px] font-bold uppercase tracking-wider rotate-180 py-1"
              >
                Aberto
              </span>
              <span className="text-[9px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {activeCalc.abertoPct}%
              </span>
            </div>
            <span
              style={{ writingMode: 'vertical-rl' }}
              className="text-[8px] text-slate-500 dark:text-slate-400 font-medium rotate-180 tracking-tight"
            >
              Pessoas · Relações · Flexibilidade
            </span>
          </div>
        </div>

        {/* POLO INFERIOR: RECEPTIVO */}
        <div className="flex flex-col items-center mt-2 text-center">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            <ArrowDown className="w-3 h-3 text-blue-500 dark:text-blue-400" />
            <span>Receptivo</span>
            <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
              {activeCalc.receptivoPct}%
            </span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            Ritmo Reflexivo · Escuta Atenta · Ponderação
          </span>
        </div>
      </div>

      {/* MEDIDORES BIPOLARES DE EQUILÍBRIO DOS 2 GRANDES EIXOS */}
      <div className="relative z-10 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {/* EIXO 1: ASSERTIVO VS RECEPTIVO */}
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider font-mono tabular-nums">
              <span className="text-amber-600 dark:text-amber-400">Assertivo {activeCalc.assertivoPct}%</span>
              <span className="text-blue-600 dark:text-blue-400">Receptivo {activeCalc.receptivoPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-300"
                style={{ width: `${activeCalc.assertivoPct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                style={{ width: `${activeCalc.receptivoPct}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block text-center">
              Ritmo: {activeCalc.assertivoPct >= 50 ? 'Orientação Proativa e Acelerada' : 'Orientação Reflexiva e Cautelosa'}
            </span>
          </div>

          {/* EIXO 2: CONTROLADO VS ABERTO */}
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider font-mono tabular-nums">
              <span className="text-blue-600 dark:text-blue-400">Controlado {activeCalc.controladoPct}%</span>
              <span className="text-emerald-600 dark:text-emerald-400">Aberto {activeCalc.abertoPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                style={{ width: `${activeCalc.controladoPct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                style={{ width: `${activeCalc.abertoPct}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block text-center">
              Foco: {activeCalc.controladoPct >= 50 ? 'Processos e Métodos' : 'Relações e Pessoas'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CromaticasChart;

