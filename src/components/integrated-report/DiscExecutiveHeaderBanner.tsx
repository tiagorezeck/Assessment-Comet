import React from 'react';
import { Scores } from '../../types/disc';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { PROFILES } from '../../data/discData';
import { FONT, SANS, T } from '../../data/discData';
import { buildDiscPlainSummary } from '../../utils/discPlainSummary';
import { classifyDiscBand, DISC_ENERGY_LINE } from '../../utils/discScale';
import { CometBrandLogo } from '../CometBrandLogo';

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
  const primaryKey = (profileCode[0] as keyof Scores) || 'D';
  const catalogItem = PROFILES_CATALOG[profileCode] || PROFILES_CATALOG[primaryKey] || PROFILES_CATALOG['D'];
  const prof = PROFILES[primaryKey] || PROFILES.D;

  const d = scores.D ?? 50;
  const i = scores.I ?? 50;
  const s = scores.S ?? 50;
  const c = scores.C ?? 50;

  // Fatores classificados de forma simétrica em torno da Linha de Energia 50
  const factors = [
    { key: 'I', label: 'Influência', score: i, color: '#eab308' },
    { key: 'D', label: 'Dominância', score: d, color: '#ef4444' },
    { key: 'S', label: 'Estabilidade', score: s, color: '#10b981' },
    { key: 'C', label: 'Conformidade', score: c, color: '#3b82f6' },
  ].sort((a, b) => b.score - a.score);

  const highFactors = factors.filter((f) => f.score > DISC_ENERGY_LINE);
  const neutralFactors = factors.filter((f) => Math.round(f.score) === DISC_ENERGY_LINE);
  const lowFactors = factors.filter((f) => f.score < DISC_ENERGY_LINE);

  // Normalização exata de altura para o mini-gráfico (plot 0–100 → 0–56px)
  const plotH = 56;
  const clampPct = (v: number) => Math.max(0, Math.min(100, v));
  const hD = (clampPct(d) / 100) * plotH;
  const hI = (clampPct(i) / 100) * plotH;
  const hS = (clampPct(s) / 100) * plotH;
  const hC = (clampPct(c) / 100) * plotH;

  // Coordenadas em % para alinhamento exato com barras e linha 50
  const pD = { x: 12.5, y: 100 - clampPct(d) };
  const pI = { x: 37.5, y: 100 - clampPct(i) };
  const pS = { x: 62.5, y: 100 - clampPct(s) };
  const pC = { x: 87.5, y: 100 - clampPct(c) };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="w-full rounded-2xl bg-white dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white p-4 sm:p-5 shadow-sm dark:shadow-md space-y-3 transition-colors"
    >
      {/* ── LINHA SUPERIOR DO BANNER EXECUTIVO ── */}
      <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4">
        
        {/* Lado Esquerdo: Identificação & Dados */}
        <div className="space-y-2 flex-1 min-w-0">
          {/* Logo COMET e Botão de Retorno */}
          <div className="flex items-center justify-between">
            <CometBrandLogo
              variant="compact"
              tone="auto"
              className="h-11 sm:h-12 w-auto"
            />
            <button
              type="button"
              data-target-page="2"
              onClick={() => {
                const summaryEl = document.getElementById('report-summary') || document.querySelector('[data-page-number="2"]');
                summaryEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="btn-return-summary group inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:text-[#F26522] dark:hover:text-[#F26522] bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-all border border-slate-200 dark:border-white/15 cursor-pointer"
              title="Clique para retornar ao Sumário Digital"
            >
              <span className="text-[#F26522]">↵</span>
              <span>Sumário</span>
            </button>
          </div>

          {/* Nome da Pessoa Avaliada */}
          <h2
            style={{ fontFamily: FONT }}
            className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase break-words"
          >
            {personName}
          </h2>

          {/* Badges de Perfil e Arquétipo */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-[11px] font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              {(profileCode.split('') as Array<keyof Scores>).map((letter, idx) => (
                <span
                  key={`${letter}-${idx}`}
                  style={{ backgroundColor: T[letter]?.hex || '#2563eb' }}
                  className={`w-3.5 h-3.5 rounded-full font-black text-[8px] flex items-center justify-center ${
                    letter === 'I' ? 'text-slate-950' : 'text-white'
                  } ${idx > 0 ? '-ml-1' : ''}`}
                >
                  {letter}
                </span>
              ))}
              <span className="font-extrabold">{profileCode}</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-700 dark:text-slate-300">{catalogItem.title}</span>
            </span>
          </div>

          {/* Fatores DISC em Pills Coloridas */}
          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
            <div className="px-2.5 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-xs">
              <span className="font-black">D:</span>
              <span>{d}%</span>
            </div>
            <div className="px-2.5 py-0.5 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-black flex items-center gap-1 shadow-xs">
              <span>I:</span>
              <span>{i}%</span>
            </div>
            <div className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-xs">
              <span className="font-black">S:</span>
              <span>{s}%</span>
            </div>
            <div className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-xs">
              <span className="font-black">C:</span>
              <span>{c}%</span>
            </div>
          </div>
        </div>

        {/* Lado Direito: É CARACTERIZADO POR & MINI-GRÁFICO */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md flex flex-col sm:flex-row items-center gap-4 shrink-0">
          
          {/* Card: Alto Nível e Baixo Nível */}
          <div className="space-y-1.5 min-w-[185px]">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
              É CARACTERIZADO POR:
            </span>
            <div className="p-2.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-rose-500/10 text-[11px] space-y-1.5">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-700 dark:text-slate-300 block">
                  Acima de 50% (Ativos):
                </span>
                <ul className="text-[11px] font-semibold text-slate-900 dark:text-white space-y-0.5 mt-0.5">
                  {highFactors.length > 0 ? (
                    highFactors.map((f) => (
                      <li key={f.key} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1">
                          <span className="text-slate-400">—</span>
                          <span>{f.label}</span>
                          <span className="text-[8px] font-normal text-slate-400">
                            ({classifyDiscBand(f.score).shortLabel})
                          </span>
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <span className="font-mono tabular-nums text-[10px] text-slate-600 dark:text-slate-300">
                            {f.score}%
                          </span>
                          <span
                            className={`w-3.5 h-3.5 rounded-full text-[8px] font-bold flex items-center justify-center shrink-0 ${f.key === 'I' ? 'text-slate-950' : 'text-white'}`}
                            style={{ backgroundColor: f.color }}
                          >
                            {f.key}
                          </span>
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-500">— Nenhum</li>
                  )}
                </ul>
              </div>

              {neutralFactors.length > 0 && (
                <div className="border-t border-rose-200 dark:border-rose-500/20 pt-1">
                  <span className="text-[9px] uppercase font-bold text-slate-600 dark:text-slate-300 block">
                    Na linha 50% (Neutro):
                  </span>
                  <ul className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 space-y-0.5 mt-0.5">
                    {neutralFactors.map((f) => (
                      <li key={f.key} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1">
                          <span className="text-slate-400">—</span>
                          <span>{f.label}</span>
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <span className="font-mono tabular-nums text-[10px] text-slate-500 dark:text-slate-400">
                            {f.score}%
                          </span>
                          <span
                            className={`w-3.5 h-3.5 rounded-full text-[8px] font-bold flex items-center justify-center shrink-0 opacity-85 ${f.key === 'I' ? 'text-slate-950' : 'text-white'}`}
                            style={{ backgroundColor: f.color }}
                          >
                            {f.key}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-rose-200 dark:border-rose-500/20 pt-1">
                <span className="text-[9px] uppercase font-bold text-slate-700 dark:text-slate-300 block">
                  Abaixo de 50% (Pólo oposto):
                </span>
                <ul className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 space-y-0.5 mt-0.5">
                  {lowFactors.length > 0 ? (
                    lowFactors.map((f) => (
                      <li key={f.key} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1">
                          <span className="text-slate-400">—</span>
                          <span>{f.label}</span>
                          <span className="text-[8px] font-normal text-slate-400">
                            ({classifyDiscBand(f.score).shortLabel})
                          </span>
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <span className="font-mono tabular-nums text-[10px] text-slate-500 dark:text-slate-400">
                            {f.score}%
                          </span>
                          <span
                            className={`w-3.5 h-3.5 rounded-full text-[8px] font-bold flex items-center justify-center shrink-0 ${f.key === 'I' ? 'text-slate-950' : 'text-white'}`}
                            style={{ backgroundColor: f.color }}
                          >
                            {f.key}
                          </span>
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-500">— Nenhum</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Mini Gráfico de Linha e Barras DISC */}
          <div className="flex flex-col items-center">
            <div className="relative w-[120px] h-[56px] border-b border-slate-300 dark:border-slate-600">
              {/* Linha horizontal tracejada exatamente em 50% */}
              <div className="absolute bottom-1/2 left-0 right-0 h-0 border-t border-dashed border-slate-400 dark:border-slate-400/80 z-20 pointer-events-none" />

              {/* 4 Barras Verticais */}
              <div className="relative z-10 h-full grid grid-cols-4 items-end justify-items-center">
                <div className="w-4 rounded-t bg-rose-500/80 shadow-xs" style={{ height: `${hD}px` }} />
                <div className="w-4 rounded-t bg-amber-500/80 shadow-xs" style={{ height: `${hI}px` }} />
                <div className="w-4 rounded-t bg-emerald-500/80 shadow-xs" style={{ height: `${hS}px` }} />
                <div className="w-4 rounded-t bg-blue-500/80 shadow-xs" style={{ height: `${hC}px` }} />
              </div>

              {/* Curva SVG conectando os pontos exatamente nos topos das barras */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible">
                <line x1={`${pD.x}%`} y1={`${pD.y}%`} x2={`${pI.x}%`} y2={`${pI.y}%`} stroke="currentColor" className="text-slate-700 dark:text-white" strokeWidth="1.8" strokeLinecap="round" />
                <line x1={`${pI.x}%`} y1={`${pI.y}%`} x2={`${pS.x}%`} y2={`${pS.y}%`} stroke="currentColor" className="text-slate-700 dark:text-white" strokeWidth="1.8" strokeLinecap="round" />
                <line x1={`${pS.x}%`} y1={`${pS.y}%`} x2={`${pC.x}%`} y2={`${pC.y}%`} stroke="currentColor" className="text-slate-700 dark:text-white" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx={`${pD.x}%`} cy={`${pD.y}%`} r="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
                <circle cx={`${pI.x}%`} cy={`${pI.y}%`} r="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
                <circle cx={`${pS.x}%`} cy={`${pS.y}%`} r="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
                <circle cx={`${pC.x}%`} cy={`${pC.y}%`} r="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Letras DISC abaixo */}
            <div className="w-[120px] flex items-center justify-between px-1.5 pt-1 text-[9px] font-black">
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center">D</span>
              <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center">I</span>
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">S</span>
              <span className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center">C</span>
            </div>
          </div>

        </div>

      </div>

      {/* ── LINHA INFERIOR: SÍNTESE E CITAÇÃO ARQUETÍPICA (DENTRO DO CARD COMO NA IMAGEM 2) ── */}
      <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-cyan-300">
            {catalogItem.subtitle || 'Padrão Comportamental de Alta Performance'}
          </span>
          <span className="text-[10px] italic text-amber-700 dark:text-amber-200/90 font-serif">
            "{catalogItem.quote || 'Transformação contínua com clareza e ação.'}"
          </span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug">
          {buildDiscPlainSummary(scores, profileCode)}
        </p>
      </div>

    </div>
  );
};

