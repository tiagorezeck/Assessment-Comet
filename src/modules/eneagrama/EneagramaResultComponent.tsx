import React from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Target,
  Compass,
  Award,
  Sparkles,
  Info,
  PieChart,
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
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../components/report-standard';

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

  const sections: StandardReportSection[] = [
    {
      id: 'diagrama',
      orderLabel: '01',
      label: 'Diagrama & Ranking',
      title: 'Diagrama das 9 Pontas & Distribuição Completa',
      subtitle: 'Mapeamento visual dos 9 eneatipos, asas e intensidade normalizada',
      icon: <PieChart className="w-4 h-4" />,
      accentColor: '#D97706',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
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
                            <span
                              className={`truncate ${
                                isDom
                                  ? 'font-black text-slate-900 dark:text-white'
                                  : 'font-semibold text-slate-700 dark:text-slate-300'
                              }`}
                            >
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
                        <StandardPrecisionRuler
                          value={pct}
                          accentColor={meta.color}
                          ticks={[25, 50, 75]}
                          size="sm"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {result.responseStyle && (
            <div className="p-4 rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <span>{ENNEAGRAM_RESPONSE_STYLE_NOTES[result.responseStyle]}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'centros',
      orderLabel: '02',
      label: 'Centros & Forma',
      title: 'Centros de Inteligência, Forma do Perfil & Separação',
      subtitle: 'Equilíbrio entre centro instintivo, emocional e mental',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-xs">
            <div
              className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
              style={{ color: centreMeta.color }}
            >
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

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-xs">
            <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>{shapeInfo.label}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {shapeInfo.description}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-xs">
            <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Target className="w-4 h-4" />
              <span>Separação do Líder</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {separationText}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'dinamica',
      orderLabel: '03',
      label: 'Motivações & Traços',
      title: `Motivações Centrais & Traços do Tipo ${result.dominant}`,
      subtitle: 'Impulso principal, ponto sensível e características mais marcantes deste tipo',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 shadow-xs">
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Motivação Central · Tipo {result.dominant}
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
              {domMeta.motivation}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Receio / Ponto Sensível Central
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
              {domMeta.fear}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">
              Traços Característicos
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {domMeta.traits.map((tr) => (
                <li
                  key={tr}
                  className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span>{tr}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'evolucao',
      orderLabel: '04',
      label: 'Crescimento & Estresse',
      title: 'Linhas de Integração, Estresse & Recomendações Práticas',
      subtitle: 'Movimentos dinâmicos sob segurança e pressão, e diretrizes de evolução pessoal',
      icon: <TrendingUp className="w-4 h-4" />,
      accentColor: '#059669',
      render: () => (
        <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                <span>
                  Linha de Integração / Crescimento (→ Tipo {result.growthTarget} ·{' '}
                  {growthMeta.shortName})
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Quando em segurança e maturidade, o Tipo {result.dominant} incorpora as qualidades
                saudáveis do <strong>{growthMeta.name}</strong>: {growthMeta.traits[0].toLowerCase()}.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-800/60 space-y-1.5">
              <div className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>
                  Linha de Desintegração / Estresse (→ Tipo {result.stressTarget} ·{' '}
                  {stressMeta.shortName})
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Sob pressão prolongada, o Tipo {result.dominant} tende a acessar padrões reativos
                ligados ao <strong>{stressMeta.name}</strong>: {stressMeta.traits[2].toLowerCase()}.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">
              Recomendações Práticas de Evolução
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {domMeta.growth.map((gr) => (
                <li
                  key={gr}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <span>{gr}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="eneagrama"
      testName="Eneagrama das Personalidades"
      instrumentLabel="ENEAGRAMA · ÁREA BÔNUS COMET"
      reportSubtitle="Relatório Psicométrico Individual · 9 Tipos & Asas"
      participantName={participantName || 'Participante'}
      generationDate={completedAtLabel}
      accentHex="#D97706"
      completeSubtitle="Eneagrama das Personalidades · Diagrama, Centros & Linhas Dinâmicas"
      onRetake={onRetake}
      onClose={onBack}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#D97706"
          participantName={participantName || 'Participante'}
          badgeText={`Área Bônus · ${centreMeta.label}`}
          profileCode={`Tipo ${result.wingCode}`}
          profileTitle={`${domMeta.name} · Asa ${result.wing} (${wingMeta.name})`}
          scoreBadges={[
            {
              label: `Tipo ${result.dominant}`,
              value: `${result.percentages[result.dominant]}%`,
              colorHex: domMeta.color,
            },
            {
              label: `Asa`,
              value: `${result.wing}`,
              colorHex: '#D97706',
            },
            {
              label: `2º Tipo ${result.runnerUp}`,
              value: `${result.percentages[result.runnerUp]}%`,
              colorHex: '#475569',
            },
          ]}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Centros de Inteligência (%)
              </div>
              <div className="space-y-1.5">
                {[
                  { label: 'Instintivo (8, 9, 1)', pct: result.centrePercentages.gut, color: '#EF4444' },
                  { label: 'Coração (2, 3, 4)', pct: result.centrePercentages.heart, color: '#F59E0B' },
                  { label: 'Mental (5, 6, 7)', pct: result.centrePercentages.head, color: '#3B82F6' },
                ].map((c) => (
                  <div key={c.label} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {c.label}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-300 shrink-0">
                        {c.pct}%
                      </span>
                    </div>
                    <StandardPrecisionRuler
                      value={c.pct}
                      accentColor={c.color}
                      ticks={[25, 50, 75]}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          }
          summarySubtitle={`SÍNTESE EXECUTIVA · ${domMeta.subtitle}`}
          summaryQuote={`Linha de Crescimento: Tipo ${result.growthTarget} (${growthMeta.shortName})`}
          summaryText={`Seu tipo central no Eneagrama é ${result.dominant} (${domMeta.name}, ${result.percentages[result.dominant]}%) com asa ${result.wing} (${wingMeta.shortName}), no centro ${centreMeta.label.toLowerCase()}. Na prática, você busca ${domMeta.motivation.charAt(0).toLowerCase() + domMeta.motivation.slice(1)} e costuma agir de forma ${domMeta.traits.slice(0, 2).join(' e ').toLowerCase()}, evoluindo quando incorpora ${growthMeta.traits[0]?.toLowerCase() || `qualidades do Tipo ${result.growthTarget}`} (Tipo ${result.growthTarget}).`}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};

export default EneagramaResultComponent;
