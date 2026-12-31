import React, { useId } from 'react';

export type DISCKey = 'D' | 'I' | 'S' | 'C';

export interface DISCScores {
  D: number;
  I: number;
  S: number;
  C: number;
}

export interface AutoimagemCardProps {
  scoresNatural: DISCScores;
  scoresAdaptado: DISCScores;
  radarSize?: number;
  compact?: boolean;
}

export const profileColors: Record<DISCKey, string> = {
  D: '#ef4444',
  I: '#f59e0b',
  S: '#10b981',
  C: '#06b6d4',
};

export const profileNames: Record<DISCKey, string> = {
  D: 'Dominância',
  I: 'Influência',
  S: 'Estabilidade',
  C: 'Conformidade',
};

const DISC_AXES: DISCKey[] = ['D', 'I', 'S', 'C'];

export function getComparativoText(natScores: DISCScores, adpScores: DISCScores): string {
  const totNat = Object.values(natScores).reduce((a, b) => a + b, 0) || 1;
  const totAdp = Object.values(adpScores).reduce((a, b) => a + b, 0) || 1;

  const natPct: Record<DISCKey, number> = {
    D: Math.round((natScores.D / totNat) * 100),
    I: Math.round((natScores.I / totNat) * 100),
    S: Math.round((natScores.S / totNat) * 100),
    C: Math.round((natScores.C / totNat) * 100),
  };

  const adpPct: Record<DISCKey, number> = {
    D: Math.round((adpScores.D / totAdp) * 100),
    I: Math.round((adpScores.I / totAdp) * 100),
    S: Math.round((adpScores.S / totAdp) * 100),
    C: Math.round((adpScores.C / totAdp) * 100),
  };

  const topNat = (Object.entries(natPct) as [DISCKey, number][]).sort((a, b) => b[1] - a[1])[0][0];
  const topAdp = (Object.entries(adpPct) as [DISCKey, number][]).sort((a, b) => b[1] - a[1])[0][0];

  if (topNat === topAdp) {
    return `Há coerência entre como você se vê e como sente que o ambiente espera que você atue: o traço ${profileNames[topNat]} (${topNat}) aparece em primeiro plano nas duas visões. Isso mostra que seu comportamento no trabalho fica bem próximo do que você sente por dentro, algo que costuma gerar confiança e previsibilidade nas relações profissionais.`;
  }

  if (topAdp === 'D') {
    return `Seu estilo natural tende mais para ${profileNames[topNat]} (${topNat}), mas hoje você percebe que o trabalho pede uma postura mais firme, direta e voltada a resultados rápidos, típica de Dominância (D). Essa flexibilidade mostra capacidade de adaptação, mas vale observar o cansaço que esse ritmo cobra ao longo do tempo.`;
  }

  if (topAdp === 'I') {
    return `Embora sua base natural seja ${profileNames[topNat]} (${topNat}), você sente que o contexto atual pede mais comunicação, construção de vínculos e entusiasmo, características de Influência (I). Isso ajuda a ampliar contatos e visibilidade, desde que você reserve pausas para recarregar sua energia no seu ritmo natural.`;
  }

  if (topAdp === 'S') {
    return `Você tem traço forte em ${profileNames[topNat]} (${topNat}), mas o ambiente atual exige mais paciência, escuta, constância e mediação de conflitos, qualidades típicas de Estabilidade (S). Esse ajuste traz equilíbrio às decisões em grupo e fortalece laços de confiança na equipe.`;
  }

  return `Seu padrão natural se apoia mais em ${profileNames[topNat]} (${topNat}), porém as demandas de hoje pedem maior rigor técnico, análise detalhada de riscos e atenção às normas de Conformidade (C). Esse cuidado ajuda a aumentar a precisão e a confiabilidade das suas entregas.`;
}

export const RadarSvg: React.FC<{
  scoresNat: DISCScores;
  scoresAdp: DISCScores;
  pctNat: Record<DISCKey, number>;
  pctAdp: Record<DISCKey, number>;
  size?: number;
}> = ({ pctNat, pctAdp, size = 330 }) => {
  const center = size / 2;
  const radius = center - 42;
  const clipId = useId();

  const getCoordinates = (index: number, valuePct: number) => {
    const normalized = Math.max(0.08, Math.min(valuePct / 70, 1));
    const angle = ((index * 90 - 90) * Math.PI) / 180;
    const r = radius * normalized;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const polyNat = DISC_AXES.map((k, i) => {
    const pt = getCoordinates(i, pctNat[k]);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  const polyAdp = DISC_AXES.map((k, i) => {
    const pt = getCoordinates(i, pctAdp[k]);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  return (
    <svg
      viewBox={`-16 -16 ${size + 32} ${size + 32}`}
      className="w-full h-auto select-none mx-auto"
      style={{ maxWidth: size }}
    >
      <defs>
        <radialGradient id={`radar-glow-${clipId}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={center} cy={center} r={radius} fill={`url(#radar-glow-${clipId})`} />

      {[0.25, 0.5, 0.75, 1].map((lvl, idx) => (
        <circle
          key={idx}
          cx={center}
          cy={center}
          r={radius * lvl}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth="1"
          strokeDasharray={lvl === 1 ? 'none' : '3 3'}
        />
      ))}

      <line x1={center} y1={center - radius} x2={center} y2={center + radius} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1.2" />
      <line x1={center - radius} y1={center} x2={center + radius} y2={center} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1.2" />

      <polygon points={polyNat} fill="rgba(129, 140, 248, 0.3)" stroke="#818cf8" strokeWidth="2.5" />
      <polygon points={polyAdp} fill="rgba(251, 191, 36, 0.2)" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 3" />

      {DISC_AXES.map((k, i) => {
        const pt = getCoordinates(i, pctNat[k]);
        return <circle key={`nat-pt-${k}`} cx={pt.x} cy={pt.y} r="4.5" fill="#818cf8" stroke="#ffffff" strokeWidth="1.5" />;
      })}

      {DISC_AXES.map((k, i) => {
        const pt = getCoordinates(i, pctAdp[k]);
        return <circle key={`adp-pt-${k}`} cx={pt.x} cy={pt.y} r="4.5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />;
      })}

      {DISC_AXES.map((k, i) => {
        const angle = ((i * 90 - 90) * Math.PI) / 180;
        const labelRadius = radius + 24;
        const lx = center + labelRadius * Math.cos(angle);
        const ly = center + labelRadius * Math.sin(angle);
        return (
          <g key={`label-${k}`}>
            <circle cx={lx} cy={ly} r="13" fill="currentColor" className="text-white dark:text-slate-900 shadow-sm" />
            <circle cx={lx} cy={ly} r="13" fill="none" stroke={profileColors[k]} strokeWidth="2" />
            <text x={lx} y={ly} dy="4" textAnchor="middle" fill={profileColors[k]} className="text-[12px] font-bold" style={{ fontWeight: 900 }}>
              {k}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const AutoimagemVsPercebidaCard: React.FC<AutoimagemCardProps> = ({
  scoresNatural,
  scoresAdaptado,
  radarSize,
  compact = false,
}) => {
  const totNat = Object.values(scoresNatural).reduce((a, b) => a + b, 0) || 1;
  const totAdp = Object.values(scoresAdaptado).reduce((a, b) => a + b, 0) || 1;

  const pctNat: Record<DISCKey, number> = {
    D: Math.round((scoresNatural.D / totNat) * 100),
    I: Math.round((scoresNatural.I / totNat) * 100),
    S: Math.round((scoresNatural.S / totNat) * 100),
    C: Math.round((scoresNatural.C / totNat) * 100),
  };

  const pctAdp: Record<DISCKey, number> = {
    D: Math.round((scoresAdaptado.D / totAdp) * 100),
    I: Math.round((scoresAdaptado.I / totAdp) * 100),
    S: Math.round((scoresAdaptado.S / totAdp) * 100),
    C: Math.round((scoresAdaptado.C / totAdp) * 100),
  };

  const comparativoText = getComparativoText(scoresNatural, scoresAdaptado);
  const effectiveRadarSize = radarSize || (compact ? 220 : 330);

  return (
    <div className={`bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 ${compact ? 'p-3 space-y-2.5' : 'p-6 space-y-6'}`}>
      <div className={`flex items-center justify-between border-b border-slate-100 dark:border-slate-800 ${compact ? 'pb-1.5' : 'pb-3'}`}>
        <div>
          <h3 className={`${compact ? 'text-xs' : 'text-sm'} font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100`}>
            Autoimagem x Imagem Percebida
          </h3>
          <p className={`${compact ? 'text-[10px]' : 'text-xs'} text-slate-500 dark:text-slate-400 mt-0.5`}>
            Como você se vê genuinamente vs. Como acredita que o ambiente exige
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
            <span className="text-[11px] text-slate-700 dark:text-slate-300">Natural</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
            <span className="text-[11px] text-slate-700 dark:text-slate-300">Adaptado</span>
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-12 ${compact ? 'gap-4' : 'gap-6'} items-start`}>
        {/* Coluna Esquerda: Gráfico Radar (Máximo Ampliado) */}
        <div className="lg:col-span-7 flex justify-center items-center py-2">
          <RadarSvg
            scoresNat={scoresNatural}
            scoresAdp={scoresAdaptado}
            pctNat={pctNat}
            pctAdp={pctAdp}
            size={radarSize || (compact ? 240 : 380)}
          />
        </div>

        {/* Coluna Direita: Barras Comparativas + Card de Alinhamento abaixo */}
        <div className={`lg:col-span-5 ${compact ? 'space-y-2' : 'space-y-3'}`}>
          <div className={compact ? 'space-y-1.5' : 'space-y-2.5'}>
            {DISC_AXES.map((k) => {
              const aPct = pctNat[k];
              const bPct = pctAdp[k];
              return (
                <div key={k} className={`rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 ${compact ? 'p-1.5 px-2.5 space-y-0.5' : 'p-2.5 px-3 space-y-1'}`}>
                  <div className="flex items-center justify-between">
                    <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5`}>
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: profileColors[k] }} />
                      {k} ({profileNames[k]})
                    </span>
                    <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                      Nat: <strong className="text-indigo-600 dark:text-indigo-400">{aPct}%</strong> | Adp: <strong className="text-amber-500 dark:text-amber-400">{bPct}%</strong>
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {/* Bar Natural */}
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 w-11">Natural</span>
                      <div className={`flex-1 bg-slate-200 dark:bg-slate-700 ${compact ? 'h-1.5' : 'h-1.5'} rounded-full overflow-hidden p-0.5`}>
                        <div
                          className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(4, aPct)}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 w-7 text-right">{aPct}%</span>
                    </div>
                    {/* Bar Adaptado */}
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 w-11">Adaptado</span>
                      <div className={`flex-1 bg-slate-200 dark:bg-slate-700 ${compact ? 'h-1.5' : 'h-1.5'} rounded-full overflow-hidden p-0.5`}>
                        <div
                          className="bg-amber-400 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(4, bPct)}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 w-7 text-right">{bPct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Card de Alinhamento Abaixo das Réguas do Lado Direito */}
          <div className={`rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 ${compact ? 'p-2 space-y-0.5' : 'p-3.5 space-y-1.5'}`}>
            <div className="text-[10px] font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wide">
              Análise de Alinhamento e Adaptação
            </div>
            <p className={`${compact ? 'text-[10px] leading-tight' : 'text-xs leading-relaxed'} text-slate-700 dark:text-slate-300`}>
              {comparativoText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutoimagemVsPercebidaCard;
