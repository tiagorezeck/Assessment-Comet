import React, { useMemo, useState, useEffect } from 'react';
import {
  Award,
  Share2,
  Printer,
  RotateCcw,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
  BLEND_PROFILES,
  getBlendKey,
} from './temperamentProfilesData';
import { TemperamentHeroArt } from './TemperamentHeroArt';
import { TemperamentRadarSection } from './TemperamentRadarSection';
import { TemperamentTabsSection } from './TemperamentTabsSection';

export interface TemperamentScores {
  sanguineo: number;
  colerico: number;
  melancolico: number;
  fleumatico: number;
}

export interface TemperamentResultProps {
  scores: TemperamentScores;
  clienteNome: string;
  dataRealizacao: string;
  onBackToComet?: () => void;
  onRetakeTest?: () => void;
  branding?: {
    brandName: string;
    logoUrl: string | null;
    logoBackground: 'dark' | 'light';
    heroTitle: string;
    heroDescription: string;
  } | null;
}

export default function TemperamentResultComponent({
  scores,
  clienteNome,
  dataRealizacao,
  onBackToComet,
  onRetakeTest,
}: TemperamentResultProps) {
  const [isCopied, setIsCopied] = useState(false);

  // Controle de Tema Claro / Escuro sincronizado com o sistema
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true;
  });

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('disc_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('disc_theme', 'light');
      }
    }
  };

  // Cálculo rigoroso de porcentagens respeitando respostas zeradas (0%)
  const { percentages, primary, secondary, primaryPercent, secondaryPercent, blend } =
    useMemo(() => {
      const s = Number(scores?.sanguineo ?? 0);
      const c = Number(scores?.colerico ?? 0);
      const m = Number(scores?.melancolico ?? 0);
      const f = Number(scores?.fleumatico ?? 0);

      const total = s + c + m + f;
      if (total <= 0) {
        return {
          percentages: { sanguineo: 0, colerico: 0, melancolico: 0, fleumatico: 0 },
          primary: 'fleumatico' as TemperamentKey,
          secondary: 'fleumatico' as TemperamentKey,
          primaryPercent: 0,
          secondaryPercent: 0,
          blend: BLEND_PROFILES['fleumatico-fleumatico'],
        };
      }

      // Cálculo rigoroso de porcentagens respeitando respostas zeradas (0%)
      let pS = s > 0 ? Math.round((s / total) * 100) : 0;
      let pC = c > 0 ? Math.round((c / total) * 100) : 0;
      let pM = m > 0 ? Math.round((m / total) * 100) : 0;
      let pF = f > 0 ? Math.round((f / total) * 100) : 0;

      // Ajuste de arredondamento aplicado exclusivamente nas categorias que tiveram pontos
      const sum = pS + pC + pM + pF;
      const diff = 100 - sum;
      if (diff !== 0) {
        const nonZeros: Array<{ key: TemperamentKey; val: number }> = [];
        if (s > 0) nonZeros.push({ key: 'sanguineo', val: pS });
        if (c > 0) nonZeros.push({ key: 'colerico', val: pC });
        if (m > 0) nonZeros.push({ key: 'melancolico', val: pM });
        if (f > 0) nonZeros.push({ key: 'fleumatico', val: pF });

        if (nonZeros.length > 0) {
          nonZeros.sort((a, b) => b.val - a.val);
          const topKey = nonZeros[0].key;
          if (topKey === 'sanguineo') pS += diff;
          else if (topKey === 'colerico') pC += diff;
          else if (topKey === 'melancolico') pM += diff;
          else if (topKey === 'fleumatico') pF += diff;
        }
      }

      const percs: Record<TemperamentKey, number> = {
        sanguineo: Math.max(0, pS),
        colerico: Math.max(0, pC),
        melancolico: Math.max(0, pM),
        fleumatico: Math.max(0, pF),
      };

      const sorted = (Object.entries(percs) as Array<[TemperamentKey, number]>).sort(
        (a, b) => b[1] - a[1]
      );

      const pKey = sorted[0][0];
      const sKey = sorted[1][1] > 0 ? sorted[1][0] : sorted[0][0];
      const blendKey = getBlendKey(pKey, sKey);
      const blendProf =
        BLEND_PROFILES[blendKey] ||
        BLEND_PROFILES[`${pKey}-${pKey}`] ||
        BLEND_PROFILES['fleumatico-fleumatico'];

      return {
        percentages: percs,
        primary: pKey,
        secondary: sKey,
        primaryPercent: sorted[0][1],
        secondaryPercent: sorted[1][1],
        blend: blendProf,
      };
    }, [scores]);

  const pInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `Meu perfil no Assessment COMET é ${blend.title} ("${blend.subtitle}"). Dominância: ${pInfo.name} (${primaryPercent}%)!`
      );
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-3 sm:p-6 lg:p-8 select-none transition-colors duration-200">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* ── BARRA SUPERIOR DE AÇÕES (IMAGEM 8) COM SELETOR DE TEMA ── */}
        <div className="p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md dark:shadow-xl">
          <div className="flex items-center gap-3">
            <div className="bg-slate-950 dark:bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl flex items-center justify-center shadow-xs">
              <img src="/logo.png" alt="Assessment COMET" className="h-7 w-auto object-contain" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                Resultado Concluído
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Avaliação calculada com sucesso · {clienteNome}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-end">
            {/* Toggle Tema Claro / Escuro */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors shadow-2xs"
              title={isDark ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {onBackToComet && (
              <button
                onClick={onBackToComet}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Voltar ao COMET</span>
              </button>
            )}

            <div className="px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              <span>Salvo no Histórico</span>
            </div>

            <button
              onClick={handleShare}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{isCopied ? 'Link Copiado!' : 'Compartilhar'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-slate-400" />
              <span>Imprimir / PDF</span>
            </button>

            {onRetakeTest && (
              <button
                onClick={onRetakeTest}
                className="px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95316] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refazer</span>
              </button>
            )}
          </div>
        </div>

        {/* ── CARD PRINCIPAL HERO: PERFIL DE TEMPERAMENTO (IMAGEM 8) ── */}
        <div className="p-6 sm:p-8 lg:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-lg dark:shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Coluna Esquerda: Textos, Superpoder e Atenção */}
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Seu Perfil de Temperamento Principal</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white font-serif tracking-tight leading-none">
                  {blend.title}
                </h1>
                <div className="text-base sm:text-lg font-bold text-amber-600 dark:text-amber-400 mt-2 font-serif">
                  "{blend.subtitle}"
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {blend.description}
              </p>

              {/* Dois Callouts: Superpoder & Ponto de Atenção */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-4 rounded-2xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 space-y-1.5 shadow-2xs">
                  <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>MAIOR SUPERPODER</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {blend.superpower}
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-300 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 space-y-1.5 shadow-2xs">
                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <span>⚠️</span>
                    <span>PRINCIPAL PONTO DE ATENÇÃO</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {blend.attentionPoint}
                  </p>
                </div>
              </div>

              {/* Metadados: Elemento, Temperatura, Umidade, Reação */}
              <div className="pt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                <span>Elemento: <strong className="text-slate-900 dark:text-white">{pInfo.elementIcon} {pInfo.element}</strong></span>
                <span>·</span>
                <span>{pInfo.eixoTemperatura.split(' ')[0]} & {pInfo.eixoUmidade.split(' ')[0]}</span>
                <span>·</span>
                <span>{pInfo.reacao}</span>
              </div>
            </div>

            {/* Coluna Direita: Obra Artística Original + Frase de Efeito (Imagem 6) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              <TemperamentHeroArt
                primary={primary}
                secondary={secondary}
                primaryPercent={primaryPercent}
                secondaryPercent={secondaryPercent}
              />

              {/* Frase de Efeito do Temperamento (Imagem 6: Abaixo da Imagem) */}
              <div className="mt-4 w-full max-w-[280px] sm:max-w-[320px] p-4 rounded-2xl bg-amber-50/90 dark:bg-slate-900/90 border border-amber-300/80 dark:border-amber-500/30 shadow-md transition-colors">
                <div className="text-[10px] font-black tracking-wider uppercase text-amber-600 dark:text-amber-400 mb-1.5 flex items-center justify-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Frase de Efeito · {pInfo.name}</span>
                </div>
                <blockquote className="italic text-xs sm:text-sm font-serif text-slate-800 dark:text-slate-200 text-center leading-relaxed">
                  {pInfo.fraseDeEfeito}
                </blockquote>
              </div>
            </div>
          </div>
        </div>

        {/* ── SEÇÃO 2: GRÁFICO DE RADAR & DISTRIBUIÇÃO DO PERFIL (IMAGEM 6) ── */}
        <TemperamentRadarSection
          scores={scores}
          percentages={percentages}
          primary={primary}
        />

        {/* ── SEÇÃO 3: AS 6 ABAS INTERATIVAS (INCLUINDO GUIA DE COMPATIBILIDADES) ── */}
        <TemperamentTabsSection
          primary={primary}
          secondary={secondary}
          blend={blend}
          clienteNome={clienteNome}
          scores={scores}
        />
      </div>
    </div>
  );
}
