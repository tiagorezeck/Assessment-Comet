import React from 'react';
import { Scores } from '../../types/disc';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { PROFILES, T } from '../../data/discData';
import { FONT, SANS } from '../../data/discData';

interface DiscExecutiveHeaderBannerProps {
  personName: string;
  scores: Scores;
  profileCode: string;
}

export const DiscExecutiveHeaderBanner: React.FC<DiscExecutiveHeaderBannerProps> = ({
  personName,
  scores,
  profileCode,
}) => {
  const catalogItem = PROFILES_CATALOG[profileCode] || PROFILES_CATALOG['ID'] || PROFILES_CATALOG['D'];
  const primaryKey = (profileCode[0] as keyof Scores) || 'D';
  const prof = PROFILES[primaryKey] || PROFILES.D;

  const d = scores.D ?? 50;
  const i = scores.I ?? 50;
  const s = scores.S ?? 50;
  const c = scores.C ?? 50;

  // Fatores com pontuação > 50% (ordenados do maior para o menor)
  const factors = [
    { key: 'I', label: 'Influência', score: i, color: '#eab308' },
    { key: 'D', label: 'Dominância', score: d, color: '#ef4444' },
    { key: 'S', label: 'Estabilidade', score: s, color: '#10b981' },
    { key: 'C', label: 'Conformidade', score: c, color: '#3b82f6' },
  ].sort((a, b) => b.score - a.score);

  const highFactors = factors.filter((f) => f.score >= 50);
  const lowFactors = factors.filter((f) => f.score < 50);

  // Normalização de altura para o mini-gráfico (escala 0-100 para altura px 0-70)
  const maxH = 65;
  const hD = Math.max(10, Math.min(maxH, (d / 100) * maxH));
  const hI = Math.max(10, Math.min(maxH, (i / 100) * maxH));
  const hS = Math.max(10, Math.min(maxH, (s / 100) * maxH));
  const hC = Math.max(10, Math.min(maxH, (c / 100) * maxH));

  // Coordenadas dos pontos na linha SVG
  // 4 barras com centros em: x = 16, 44, 72, 100
  const pD = { x: 16, y: maxH - hD + 8 };
  const pI = { x: 44, y: maxH - hI + 8 };
  const pS = { x: 72, y: maxH - hS + 8 };
  const pC = { x: 100, y: maxH - hC + 8 };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="w-full rounded-2xl bg-gradient-to-r from-[#0b1329] via-[#0f172a] to-[#1e1b4b] text-white p-5 sm:p-6 border border-slate-800 shadow-lg space-y-4"
    >
      {/* ── LINHA SUPERIOR DO BANNER EXECUTIVO ── */}
      <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6">
        
        {/* Lado Esquerdo: Identificação & Dados */}
        <div className="space-y-3 flex-1">
          {/* Logo COMET e Metodologia */}
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Assessment COMET"
              className="h-9 w-auto object-contain"
            />
            <div className="border-l border-slate-700 pl-3">
              <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400 block leading-tight">
                Mapeamento Comportamental
              </span>
              <span className="text-[8px] text-slate-500 font-medium">
                Comportamento · Origem · Mentalidade · Emocional · Temperamento
              </span>
            </div>
          </div>

          {/* Badge: Relatório Executivo */}
          <div>
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/10 text-cyan-300 border border-white/15">
              RELATÓRIO EXECUTIVO MULTIDIMENSIONAL
            </span>
          </div>

          {/* Nome da Pessoa Avaliada */}
          <h2
            style={{ fontFamily: FONT }}
            className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase"
          >
            {personName}
          </h2>

          {/* Badges de Perfil e Arquétipo */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-[#eab308] text-slate-950 font-black text-[9px] flex items-center justify-center">
                {profileCode[0]}
              </span>
              {profileCode.length > 1 && (
                <span className="w-4 h-4 rounded-full bg-[#ef4444] text-white font-black text-[9px] flex items-center justify-center -ml-1">
                  {profileCode[1]}
                </span>
              )}
              <span className="font-extrabold">{profileCode}</span>
              <span className="text-slate-400">·</span>
              <span>{catalogItem.title}</span>
            </span>
          </div>

          {/* Fatores DISC em Pills Coloridas */}
          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <div className="px-3 py-1 rounded-lg bg-rose-600/90 text-white text-xs font-bold flex items-center gap-1 shadow-xs">
              <span className="font-black">D:</span>
              <span>{d}%</span>
            </div>
            <div className="px-3 py-1 rounded-lg bg-amber-500/90 text-slate-950 text-xs font-black flex items-center gap-1 shadow-xs">
              <span>I:</span>
              <span>{i}%</span>
            </div>
            <div className="px-3 py-1 rounded-lg bg-emerald-600/90 text-white text-xs font-bold flex items-center gap-1 shadow-xs">
              <span className="font-black">S:</span>
              <span>{s}%</span>
            </div>
            <div className="px-3 py-1 rounded-lg bg-blue-600/90 text-white text-xs font-bold flex items-center gap-1 shadow-xs">
              <span className="font-black">C:</span>
              <span>{c}%</span>
            </div>
          </div>
        </div>

        {/* Lado Direito: É CARACTERIZADO POR & MINI-GRÁFICO */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col sm:flex-row items-center gap-5 shrink-0">
          
          {/* Card: Alto Nível e Baixo Nível */}
          <div className="space-y-2 min-w-[170px]">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-300 block">
              É CARACTERIZADO POR:
            </span>
            <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs space-y-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-300 block">
                  Alto nível de:
                </span>
                <ul className="text-xs font-semibold text-white space-y-0.5 mt-0.5">
                  {highFactors.length > 0 ? (
                    highFactors.map((f) => (
                      <li key={f.key} className="flex items-center gap-1">
                        <span className="text-slate-400">—</span>
                        <span>{f.label}</span>
                        <span
                          className="w-3.5 h-3.5 rounded-full text-[9px] font-bold text-white flex items-center justify-center shrink-0"
                          style={{ backgroundColor: f.color }}
                        >
                          {f.key}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-400">— Nenhum</li>
                  )}
                </ul>
              </div>

              <div className="border-t border-rose-500/20 pt-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-300 block">
                  Baixo nível de:
                </span>
                <ul className="text-xs font-semibold text-slate-300 space-y-0.5 mt-0.5">
                  {lowFactors.length > 0 ? (
                    lowFactors.map((f) => (
                      <li key={f.key} className="flex items-center gap-1">
                        <span className="text-slate-400">—</span>
                        <span>{f.label}</span>
                        <span
                          className="w-3.5 h-3.5 rounded-full text-[9px] font-bold text-white flex items-center justify-center shrink-0"
                          style={{ backgroundColor: f.color }}
                        >
                          {f.key}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-400">— Nenhum</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Mini Gráfico de Linha e Barras DISC */}
          <div className="flex flex-col items-center">
            <div className="relative w-[120px] h-[78px] flex items-end justify-between px-1 border-b border-slate-600 pb-1">
              {/* Linha horizontal tracejada central */}
              <div className="absolute top-[40px] left-0 right-0 h-px border-b border-dashed border-slate-500/60" />

              {/* 4 Barras Verticais */}
              <div
                className="w-5 rounded-t bg-rose-500/80 shadow-xs"
                style={{ height: `${hD}px` }}
              />
              <div
                className="w-5 rounded-t bg-amber-500/80 shadow-xs"
                style={{ height: `${hI}px` }}
              />
              <div
                className="w-5 rounded-t bg-emerald-500/80 shadow-xs"
                style={{ height: `${hS}px` }}
              />
              <div
                className="w-5 rounded-t bg-blue-500/80 shadow-xs"
                style={{ height: `${hC}px` }}
              />

              {/* Curva SVG conectando os pontos */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <polyline
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={`${pD.x},${pD.y} ${pI.x},${pI.y} ${pS.x},${pS.y} ${pC.x},${pC.y}`}
                />
                {/* Pontos brancos com borda */}
                <circle cx={pD.x} cy={pD.y} r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
                <circle cx={pI.x} cy={pI.y} r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
                <circle cx={pS.x} cy={pS.y} r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
                <circle cx={pC.x} cy={pC.y} r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
              </svg>
            </div>

            {/* Letras DISC abaixo */}
            <div className="w-[120px] flex items-center justify-between px-1 pt-1.5 text-[10px] font-black">
              <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center">D</span>
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center">I</span>
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">S</span>
              <span className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center">C</span>
            </div>
          </div>

        </div>

      </div>

      {/* ── LINHA INFERIOR: SÍNTESE E CITAÇÃO ARQUETÍPICA ── */}
      <div className="pt-3 border-t border-slate-700/80 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-cyan-400">
            {catalogItem.subtitle || 'Padrão Comportamental de Alta Performance'}
          </span>
          <span className="text-xs italic text-amber-200/90 font-serif">
            "{catalogItem.quote || 'Transformação contínua com clareza e ação.'}"
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {catalogItem.summary || prof.summary}
        </p>
      </div>

    </div>
  );
};
