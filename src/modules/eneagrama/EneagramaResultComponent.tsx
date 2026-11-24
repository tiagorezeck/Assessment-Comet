import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Share2,
  Printer,
  RotateCcw,
  Sun,
  Moon,
  TrendingUp,
  AlertTriangle,
  Target,
  Compass,
  Award,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  ENNEAGRAM_CENTRES_META,
  ENNEAGRAM_RESPONSE_STYLE_NOTES,
  ENNEAGRAM_SEPARATION_TEMPLATES,
  ENNEAGRAM_SHAPE_CONTENT,
  ENNEAGRAM_TYPES_META,
  EnneagramResult,
} from './eneagramaData';
import { EnneagramDiagramSvg } from './EnneagramDiagramSvg';

interface EneagramaResultComponentProps {
  result: EnneagramResult;
  participantName: string;
  completedAtLabel?: string;
  onBack?: () => void;
  onRetake?: () => void;
}

export const EneagramaResultComponent: React.FC<EneagramaResultComponentProps> = ({
  result,
  participantName,
  completedAtLabel,
  onBack,
  onRetake,
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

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
      window.dispatchEvent(new CustomEvent('themechange'));
    }
  };

  const domMeta = ENNEAGRAM_TYPES_META[result.dominant];
  const wingMeta = ENNEAGRAM_TYPES_META[result.wing];
  const runnerMeta = ENNEAGRAM_TYPES_META[result.runnerUp];
  const growthMeta = ENNEAGRAM_TYPES_META[result.growthTarget];
  const stressMeta = ENNEAGRAM_TYPES_META[result.stressTarget];
  const centreMeta = ENNEAGRAM_CENTRES_META[result.dominantCentre];
  const shapeInfo = ENNEAGRAM_SHAPE_CONTENT[result.spreadBand];
  const separationText = ENNEAGRAM_SEPARATION_TEMPLATES[result.separationBand]
    .replace('{first}', `Tipo ${result.dominant} (${domMeta.shortName})`)
    .replace('{second}', `Tipo ${result.runnerUp} (${runnerMeta.shortName})`)
    .replace('{gap}', String(result.separationGap));

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `Meu resultado no Eneagrama COMET: Tipo ${result.wingCode} — ${domMeta.name} (${result.percentages[result.dominant]}%), com Asa ${result.wing} (${wingMeta.shortName}).`
      );
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-3 sm:p-6 lg:p-8 transition-colors">
      <div className="w-full max-w-6xl mx-auto space-y-6">
        {/* Barra Superior de Ações */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm print:hidden">
          <div className="flex items-center gap-3">
            <div className="bg-slate-950 dark:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl flex items-center justify-center">
              <img src="/logo.png" alt="Assessment COMET" className="h-7 w-auto object-contain" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                Eneagrama das Personalidades · Bônus
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {participantName} {completedAtLabel ? `· ${completedAtLabel}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-end">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              title={isDark ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                <span>Voltar ao COMET</span>
              </button>
            )}

            <div className="px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Salvo</span>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{isCopied ? 'Copiado!' : 'Compartilhar'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-slate-400" />
              <span>Imprimir / PDF</span>
            </button>

            {onRetake && (
              <button
                type="button"
                onClick={onRetake}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refazer</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Principal: Tipo Dominante + Asa */}
        <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Área Bônus · Síntese do Eneagrama</span>
                <span aria-hidden="true">·</span>
                <span>{centreMeta.label}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                Tipo {result.wingCode} — {domMeta.name}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-slate-600 dark:text-slate-300">
                {domMeta.subtitle} · Asa {result.wing} ({wingMeta.name})
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0 text-center">
              <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <div className="text-[10px] font-bold uppercase text-slate-500">Dominante</div>
                <div className="text-lg font-black font-mono tabular-nums" style={{ color: domMeta.color }}>
                  Tipo {result.dominant} ({result.percentages[result.dominant]}%)
                </div>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <div className="text-[10px] font-bold uppercase text-slate-500">Asa</div>
                <div className="text-lg font-black font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  Asa {result.wing}
                </div>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <div className="text-[10px] font-bold uppercase text-slate-500">2º Lugar</div>
                <div className="text-lg font-black font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  Tipo {result.runnerUp} ({result.percentages[result.runnerUp]}%)
                </div>
              </div>
            </div>
          </div>

          {/* Grid 2 Colunas: Diagrama 9 Pontas (Esquerda) + Ranking dos 9 Tipos (Direita) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
              <EnneagramDiagramSvg result={result} size={320} />
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Distribuição por Tipo (1 a 9)
                </h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  Intensidade normalizada · 50 questões
                </span>
              </div>

              <div className="space-y-2.5">
                {result.ranking.map((tNum, idx) => {
                  const meta = ENNEAGRAM_TYPES_META[tNum];
                  const pct = result.percentages[tNum];
                  const intensityPct = Math.round(result.intensities[tNum] * 100);
                  const isDom = idx === 0;
                  return (
                    <div key={tNum} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-6 h-6 rounded-lg flex items-center justify-center font-mono text-[11px] font-black text-white shrink-0"
                            style={{ backgroundColor: meta.color }}
                          >
                            {tNum}
                          </span>
                          <span className={`truncate ${isDom ? 'font-black text-slate-900 dark:text-white' : 'font-semibold text-slate-700 dark:text-slate-300'}`}>
                            {meta.name}
                          </span>
                          {tNum === result.wing && (
                            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                              · Asa
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                          <span className="text-[11px] text-slate-400">
                            Int. {intensityPct}%
                          </span>
                          <span className="font-black text-slate-900 dark:text-white w-9 text-right">
                            {pct}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Nota de Estilo de Resposta se aplicável */}
        {result.responseStyle && (
          <div className="p-4 rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <span>{ENNEAGRAM_RESPONSE_STYLE_NOTES[result.responseStyle]}</span>
          </div>
        )}

        {/* Centro de Inteligência, Forma do Perfil & Separação */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <div className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5" style={{ color: centreMeta.color }}>
              <Compass className="w-4 h-4" />
              <span>Centro Dominante</span>
            </div>
            <div className="text-sm font-black text-slate-900 dark:text-white">
              {centreMeta.label}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {centreMeta.description}
            </p>
            <div className="pt-1 flex items-center gap-3 text-[11px] font-mono tabular-nums text-slate-500">
              <span>Instintivo: {result.centrePercentages.gut}%</span>
              <span>·</span>
              <span>Coração: {result.centrePercentages.heart}%</span>
              <span>·</span>
              <span>Mental: {result.centrePercentages.head}%</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>{shapeInfo.label}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {shapeInfo.description}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Target className="w-4 h-4" />
              <span>Separação do Líder</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {separationText}
            </p>
          </div>
        </div>

        {/* Motivações, Medo Central & Dinâmica Crescimento vs Estresse */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Motivação Nuclear · Tipo {result.dominant}
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">
                {domMeta.motivation}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Receio / Ponto Sensível Central
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">
                {domMeta.fear}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                Traços Característicos
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {domMeta.traits.map((tr) => (
                  <li key={tr} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <span>{tr}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 space-y-1">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                <span>Linha de Integração / Crescimento (→ Tipo {result.growthTarget} · {growthMeta.shortName})</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Quando em segurança e maturidade, o Tipo {result.dominant} incorpora as qualidades saudáveis do <strong>{growthMeta.name}</strong>: {growthMeta.traits[0].toLowerCase()}.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-800/60 space-y-1">
              <div className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Linha de Desintegração / Estresse (→ Tipo {result.stressTarget} · {stressMeta.shortName})</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Sob pressão prolongada, o Tipo {result.dominant} tende a acessar padrões reativos ligados ao <strong>{stressMeta.name}</strong>: {stressMeta.traits[2].toLowerCase()}.
              </p>
            </div>

            <div className="pt-1">
              <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                Recomendações Práticas de Evolução
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {domMeta.growth.map((gr) => (
                  <li key={gr} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <span>{gr}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EneagramaResultComponent;
