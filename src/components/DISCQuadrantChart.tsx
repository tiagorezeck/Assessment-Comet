import React, { useMemo } from 'react';

export type DISCType = 'D' | 'I' | 'S' | 'C';

export interface DISCQuadrantChartProps {
  /** Nome exibido na tag central do marcador */
  personName: string;
  /** Pontuações D, I, S, C de 0 a 100 (opcional se você passar coordinates) */
  scores?: {
    D: number;
    I: number;
    S: number;
    C: number;
  };
  /** Tipo predominante ('D' | 'I' | 'S' | 'C'). Se não informado, calcula automaticamente */
  primaryType?: DISCType;
  /** Coordenadas manuais de -100 a +100 (opcional se você passar scores) */
  coordinates?: {
    x: number;
    y: number;
  };
  /** Rótulo do modo ativo exibido na tag ('Atual', 'Natural', 'Adaptado') */
  modeLabel?: string;
  /** Marcadores de referência para outros perfis */
  ghostMarkers?: {
    current?: { x: number; y: number; label?: string };
    natural?: { x: number; y: number; label?: string };
    adapted?: { x: number; y: number; label?: string };
  };
  /** Idioma dos textos ('pt' ou 'en') */
  lang?: 'pt' | 'en';
  /** Exibir o cabeçalho e container em card escuro */
  showCardWrapper?: boolean;
}

/**
 * Converte pontuações D, I, S, C nos eixos X e Y:
 * - Eixo X: Tarefas (-100) <---> Pessoas (+100)
 * - Eixo Y: Reflexivo (-100) <---> Ativo (+100)
 */
export function calculateCoordinatesFromScores(scores: { D: number; I: number; S: number; C: number }) {
  const peopleScore = (scores.I || 0) + (scores.S || 0);
  const taskScore = (scores.D || 0) + (scores.C || 0);
  const activeScore = (scores.D || 0) + (scores.I || 0);
  const reflectiveScore = (scores.S || 0) + (scores.C || 0);

  const totalHorizontal = peopleScore + taskScore || 1;
  const totalVertical = activeScore + reflectiveScore || 1;

  const rawX = ((peopleScore - taskScore) / totalHorizontal) * 100;
  const rawY = ((activeScore - reflectiveScore) / totalVertical) * 100;

  // Normalização e trava entre -85 e +85 para não vazar a borda do SVG
  const x = Math.max(-85, Math.min(85, Math.round(rawX * 1.5)));
  const y = Math.max(-85, Math.min(85, Math.round(rawY * 1.5)));

  return { x, y };
}

export const DISCQuadrantChart: React.FC<DISCQuadrantChartProps> = ({
  personName,
  scores,
  primaryType: customPrimaryType,
  coordinates: customCoordinates,
  modeLabel,
  ghostMarkers,
  lang = 'pt',
  showCardWrapper = true,
}) => {
  const isPt = lang === 'pt';

  // Determina o tipo dominante caso não tenha sido passado
  const primaryType = useMemo<DISCType>(() => {
    if (customPrimaryType) return customPrimaryType;
    if (scores) {
      const entries: [DISCType, number][] = [
        ['D', scores.D || 0],
        ['I', scores.I || 0],
        ['S', scores.S || 0],
        ['C', scores.C || 0],
      ];
      entries.sort((a, b) => b[1] - a[1]);
      return entries[0][0];
    }
    return 'D';
  }, [customPrimaryType, scores]);

  // Calcula ou obtém as coordenadas (X: -100 a +100, Y: -100 a +100)
  const coords = useMemo(() => {
    if (customCoordinates) return customCoordinates;
    if (scores) return calculateCoordinatesFromScores(scores);
    return { x: 0, y: 0 };
  }, [customCoordinates, scores]);

  // Mapeia para o viewBox SVG de 400x400 (centro em 200, 200)
  // X: -100 -> 40, 0 -> 200, +100 -> 360
  // Y: +100 -> 40 (Topo = Ativo), 0 -> 200, -100 -> 360 (Base = Reflexivo)
  const svgX = 200 + (coords.x / 100) * 160;
  const svgY = 200 - (coords.y / 100) * 160;

  const getPrimaryColor = () => {
    switch (primaryType) {
      case 'D': return '#EF4444'; // Vermelho
      case 'I': return '#F59E0B'; // Amarelo/Âmbar
      case 'S': return '#10B981'; // Verde Esmeralda
      case 'C': return '#3B82F6'; // Azul
      default: return '#6366F1';
    }
  };

  const tagWidth = modeLabel ? 134 : 110;
  const tagText = modeLabel
    ? `${personName.slice(0, 12)} (${modeLabel})`
    : personName.slice(0, 18);

  const chartContent = (
    <div className="relative w-full max-w-[460px] mx-auto select-none font-sans">
      {/* Rótulo Superior */}
      <div className="text-center mb-1 text-xs font-semibold tracking-wider uppercase text-amber-300/90 flex items-center justify-center gap-1">
        <span>▲ {isPt ? 'ATIVO / EXTROVERTIDO / RÁPIDO' : 'ACTIVE / FAST-PACED / OUTGOING'}</span>
      </div>

      <div className="flex items-center">
        {/* Rótulo Esquerdo */}
        <div className="w-6 -rotate-90 origin-center text-[10px] font-semibold tracking-wider uppercase text-rose-300/90 whitespace-nowrap text-center -ml-3">
          <span>◀ {isPt ? 'FOCO EM TAREFAS & METAS' : 'TASK & GOAL FOCUSED'}</span>
        </div>

        {/* Canvas SVG */}
        <div className="flex-1 aspect-square relative rounded-2xl overflow-hidden border border-slate-700/60 bg-slate-900/90 shadow-2xl backdrop-blur-sm">
          <svg viewBox="0 0 400 400" className="w-full h-full">
            {/* Fundos dos Quadrantes */}
            {/* Top-Left: Dominância (D) */}
            <rect
              x="0"
              y="0"
              width="200"
              height="200"
              className="fill-rose-500/10 hover:fill-rose-500/20 transition-colors"
            />
            {/* Top-Right: Influência (I) */}
            <rect
              x="200"
              y="0"
              width="200"
              height="200"
              className="fill-amber-500/10 hover:fill-amber-500/20 transition-colors"
            />
            {/* Bottom-Right: Estabilidade (S) */}
            <rect
              x="200"
              y="200"
              width="200"
              height="200"
              className="fill-emerald-500/10 hover:fill-emerald-500/20 transition-colors"
            />
            {/* Bottom-Left: Conformidade (C) */}
            <rect
              x="0"
              y="200"
              width="200"
              height="200"
              className="fill-blue-500/10 hover:fill-blue-500/20 transition-colors"
            />

            {/* Anéis de Referência Radar */}
            <circle cx="200" cy="200" r="60" fill="none" stroke="currentColor" className="text-slate-700/40" strokeDasharray="3 3" />
            <circle cx="200" cy="200" r="120" fill="none" stroke="currentColor" className="text-slate-700/40" strokeDasharray="4 4" />
            <circle cx="200" cy="200" r="175" fill="none" stroke="currentColor" className="text-slate-700/30" />

            {/* Eixos Centrais */}
            <line x1="200" y1="10" x2="200" y2="390" stroke="currentColor" className="text-slate-600/80" strokeWidth="1.5" />
            <line x1="10" y1="200" x2="390" y2="200" stroke="currentColor" className="text-slate-600/80" strokeWidth="1.5" />

            {/* Letras Grandes de Fundo */}
            <g className="font-bold opacity-30 select-none">
              <text x="50" y="70" className="fill-rose-400 text-4xl font-extrabold">D</text>
              <text x="350" y="70" textAnchor="end" className="fill-amber-400 text-4xl font-extrabold">I</text>
              <text x="350" y="360" textAnchor="end" className="fill-emerald-400 text-4xl font-extrabold">S</text>
              <text x="50" y="360" className="fill-blue-400 text-4xl font-extrabold">C</text>
            </g>

            {/* Textos dos Quadrantes */}
            <text x="30" y="105" className="fill-rose-300/80 text-[11px] font-bold tracking-wide">
              {isPt ? 'DOMINÂNCIA' : 'DOMINANCE'}
            </text>
            <text x="30" y="122" className="fill-slate-400 text-[9px]">
              {isPt ? 'Direto & Decisivo' : 'Direct & Results'}
            </text>

            <text x="370" y="105" textAnchor="end" className="fill-amber-300/80 text-[11px] font-bold tracking-wide">
              {isPt ? 'INFLUÊNCIA' : 'INFLUENCE'}
            </text>
            <text x="370" y="122" textAnchor="end" className="fill-slate-400 text-[9px]">
              {isPt ? 'Entusiasta & Conector' : 'Enthusiastic & People'}
            </text>

            <text x="370" y="300" textAnchor="end" className="fill-emerald-300/80 text-[11px] font-bold tracking-wide">
              {isPt ? 'ESTABILIDADE' : 'STEADINESS'}
            </text>
            <text x="370" y="317" textAnchor="end" className="fill-slate-400 text-[9px]">
              {isPt ? 'Paciente & Leal' : 'Patient & Supportive'}
            </text>

            <text x="30" y="300" className="fill-blue-300/80 text-[11px] font-bold tracking-wide">
              {isPt ? 'CONFORMIDADE' : 'CONSCIENTIOUSNESS'}
            </text>
            <text x="30" y="317" className="fill-slate-400 text-[9px]">
              {isPt ? 'Analítico & Preciso' : 'Analytical & Quality'}
            </text>

            {/* Marcadores fantasmas/secundários para comparação se existirem */}
            {ghostMarkers && (
              <g className="transition-opacity duration-500">
                {ghostMarkers.natural && modeLabel !== 'Natural' && (
                  <g opacity="0.6">
                    <circle
                      cx={200 + (ghostMarkers.natural.x / 100) * 160}
                      cy={200 - (ghostMarkers.natural.y / 100) * 160}
                      r="5"
                      fill="#6366F1"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={200 + (ghostMarkers.natural.x / 100) * 160}
                      y={200 - (ghostMarkers.natural.y / 100) * 160 - 8}
                      textAnchor="middle"
                      fill="#A5B4FC"
                      className="text-[8.5px] font-bold"
                    >
                      Natural
                    </text>
                  </g>
                )}
                {ghostMarkers.adapted && modeLabel !== 'Adaptado' && (
                  <g opacity="0.6">
                    <circle
                      cx={200 + (ghostMarkers.adapted.x / 100) * 160}
                      cy={200 - (ghostMarkers.adapted.y / 100) * 160}
                      r="5"
                      fill="#F59E0B"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={200 + (ghostMarkers.adapted.x / 100) * 160}
                      y={200 - (ghostMarkers.adapted.y / 100) * 160 - 8}
                      textAnchor="middle"
                      fill="#FCD34D"
                      className="text-[8.5px] font-bold"
                    >
                      Adaptado
                    </text>
                  </g>
                )}
                {ghostMarkers.current && modeLabel !== 'Atual' && (
                  <g opacity="0.6">
                    <circle
                      cx={200 + (ghostMarkers.current.x / 100) * 160}
                      cy={200 - (ghostMarkers.current.y / 100) * 160}
                      r="5"
                      fill="#10B981"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={200 + (ghostMarkers.current.x / 100) * 160}
                      y={200 - (ghostMarkers.current.y / 100) * 160 - 8}
                      textAnchor="middle"
                      fill="#6EE7B7"
                      className="text-[8.5px] font-bold"
                    >
                      Atual
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* Marcador do Participante com Pulso e Eixos */}
            <g className="transition-all duration-700 ease-out">
              {/* Pulso animado */}
              <circle
                cx={svgX}
                cy={svgY}
                r="22"
                fill={getPrimaryColor()}
                fillOpacity="0.25"
                className="animate-ping origin-center"
              />
              {/* Aura estática */}
              <circle
                cx={svgX}
                cy={svgY}
                r="16"
                fill={getPrimaryColor()}
                fillOpacity="0.4"
              />
              {/* Ponto central */}
              <circle
                cx={svgX}
                cy={svgY}
                r="8"
                fill={getPrimaryColor()}
                stroke="#FFFFFF"
                strokeWidth="2.5"
                className="shadow-lg"
              />
              {/* Linhas pontilhadas até os eixos centrais */}
              <line
                x1={svgX}
                y1={svgY}
                x2={200}
                y2={svgY}
                stroke={getPrimaryColor()}
                strokeWidth="1"
                strokeDasharray="2 2"
                strokeOpacity="0.7"
              />
              <line
                x1={svgX}
                y1={svgY}
                x2={svgX}
                y2={200}
                stroke={getPrimaryColor()}
                strokeWidth="1"
                strokeDasharray="2 2"
                strokeOpacity="0.7"
              />

              {/* Tag com o Nome da Pessoa e Modo Ativo */}
              <rect
                x={svgX - tagWidth / 2}
                y={svgY > 200 ? svgY - 32 : svgY + 12}
                width={tagWidth}
                height="22"
                rx="11"
                fill="#0F172A"
                stroke={getPrimaryColor()}
                strokeWidth="1.2"
                className="shadow-md"
              />
              <text
                x={svgX}
                y={svgY > 200 ? svgY - 17 : svgY + 27}
                textAnchor="middle"
                fill="#FFFFFF"
                className="text-[10px] font-bold tracking-tight"
              >
                {tagText}
              </text>
            </g>
          </svg>
        </div>

        {/* Rótulo Direito */}
        <div className="w-6 rotate-90 origin-center text-[10px] font-semibold tracking-wider uppercase text-emerald-300/90 whitespace-nowrap text-center -mr-3">
          <span>{isPt ? 'FOCO EM PESSOAS & RELAÇÕES' : 'PEOPLE & RELATIONSHIP FOCUSED'} ▶</span>
        </div>
      </div>

      {/* Rótulo Inferior */}
      <div className="text-center mt-1 text-xs font-semibold tracking-wider uppercase text-blue-300/90 flex items-center justify-center gap-1">
        <span>▼ {isPt ? 'REFLEXIVO / CAUTELOSO / METÓDICO' : 'REFLECTIVE / DELIBERATE / CALM'}</span>
      </div>
    </div>
  );

  if (!showCardWrapper) {
    return chartContent;
  }

  return (
    <div className="w-full max-w-xl mx-auto rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 flex flex-col justify-between shadow-2xl backdrop-blur-md">
      <div className="mb-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 mb-1 flex items-center gap-2">
          {/* Ícone de fita/medalha em SVG puro */}
          <svg className="w-4 h-4 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="8" r="7" />
            <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
          </svg>
          {isPt ? 'MAPEAMENTO NOS QUADRANTES DISC' : 'DISC QUADRANT MAPPING'}
        </h3>
        <p className="text-xs text-slate-400">
          {isPt
            ? 'Posição do perfil nos eixos Tarefas vs Pessoas e Ativo vs Reflexivo'
            : 'Profile coordinate across Tasks vs People & Active vs Reflective axes'}
        </p>
      </div>

      {chartContent}
    </div>
  );
};

export default DISCQuadrantChart;
