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
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  ENNEAGRAM_CENTRES_META,
  ENNEAGRAM_RESPONSE_STYLE_NOTES,
  ENNEAGRAM_SEPARATION_TEMPLATES,
  ENNEAGRAM_SHAPE_CONTENT,
  ENNEAGRAM_TYPES_META,
  EnneagramResult,
} from './eneagramaData';
import {
  ENNEAGRAM_CLASSICAL_META,
  ENNEAGRAM_WING_DETAILS,
  HORNEVIAN_GROUPS_META,
  HARMONIC_GROUPS_META,
} from './eneagramaClassicalData';
import { EnneagramDiagramSvg } from './EnneagramDiagramSvg';
import { EneagramaCentresAndTriadsCharts } from './EneagramaCharts';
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
  const classicalMeta = ENNEAGRAM_CLASSICAL_META[result.dominant];
  const wingDetail = ENNEAGRAM_WING_DETAILS[result.wingCode];
  const hornevianMeta = HORNEVIAN_GROUPS_META[classicalMeta.hornevianGroup];
  const harmonicMeta = HARMONIC_GROUPS_META[classicalMeta.harmonicGroup];

  const separationText = ENNEAGRAM_SEPARATION_TEMPLATES[result.separationBand]
    .replace('{first}', `Tipo ${result.dominant} (${domMeta.shortName})`)
    .replace('{second}', `Tipo ${result.runnerUp} (${runnerMeta.shortName})`)
    .replace('{gap}', String(result.separationGap));

  const sections: StandardReportSection[] = [
    {
      id: 'diagrama',
      orderLabel: '01',
      label: 'Diagrama & Ranking',
      title: 'Diagrama das 9 Pontas, Asa & Distribuição Completa',
      subtitle: 'Mapeamento visual dos 9 eneatipos, dinâmica da asa XwY e intensidade normalizada',
      icon: <PieChart className="w-4 h-4" />,
      accentColor: '#D97706',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                  <EnneagramDiagramSvg result={result} size={320} />
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <div className="font-bold text-slate-900 dark:text-white">
                    Como ler o Diagrama das 9 Pontas
                  </div>
                  <p>
                    O círculo conecta o seu núcleo <strong>Tipo {result.dominant} ({domMeta.shortName})</strong> à sua{' '}
                    <strong>Asa {result.wing} ({wingMeta.shortName})</strong>, que traz nuances complementares ao seu estilo. A{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">seta verde</strong> aponta para a linha de{' '}
                    <strong>Integração (Tipo {result.growthTarget})</strong> em momentos de maturidade, enquanto a{' '}
                    <strong className="text-rose-700 dark:text-rose-400">seta vermelha tracejada</strong> indica a tendência de{' '}
                    <strong>Estresse (Tipo {result.stressTarget})</strong> sob pressão prolongada.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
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

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <div className="font-bold text-slate-900 dark:text-white">
                    Diferença entre Intensidade (Int.) e Distribuição (%)
                  </div>
                  <p>
                    <strong>Int. %</strong> mede o seu grau direto de identificação dentro das questões daquele tipo específico (de 0% a 100%). Já o{' '}
                    <strong>percentual à direita</strong> distribui os 9 estilos em um total proporcional de 100%, revelando o peso relativo de cada padrão. Seu perfil tem formato{' '}
                    <strong>{shapeInfo.label}</strong> (diferença de {result.separationGap} p.p. entre o 1º e o 2º lugar), com predominância no{' '}
                    <strong>{centreMeta.label}</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {wingDetail && (
            <div className="p-6 rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Combinação Específica da Asa · {wingDetail.wingCode}
                  </div>
                  <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                    {wingDetail.wingCode} — {wingDetail.title}
                  </h4>
                </div>
                <span className="text-xs font-mono tabular-nums font-bold text-amber-700 dark:text-amber-300">
                  Núcleo T{result.dominant} + Influência T{result.wing}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {wingDetail.summary}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-emerald-700 dark:text-emerald-400">
                    Alavanca da Asa {wingDetail.wingCode}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {wingDetail.strengths}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-rose-700 dark:text-rose-400">
                    Ponto de Atenção da Asa
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {wingDetail.watchout}
                  </p>
                </div>
              </div>
            </div>
          )}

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
      label: 'Centros & Tríades',
      title: 'Centros de Inteligência, Tríades Clássicas & Forma do Perfil',
      subtitle: 'Equilíbrio Instintivo/Emocional/Mental, Grupos Hornevianos e Grupos Harmônicos',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => (
        <div className="space-y-6">
          <EneagramaCentresAndTriadsCharts result={result} />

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
        </div>
      ),
    },
    {
      id: 'dinamica',
      orderLabel: '03',
      label: 'Psicodinâmica & Traços',
      title: `Estrutura Psicológica Profunda do Tipo ${result.dominant} (${result.wingCode})`,
      subtitle: 'Paixão emocional, virtude integradora, fixação mental, ideia santa e níveis de manifestação',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/50 space-y-1.5">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Motivação Central · Tipo {result.dominant}
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {domMeta.motivation}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-800/50 space-y-1.5">
                <div className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  Medo Básico / Ponto Sensível
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {domMeta.fear}
                </p>
              </div>
            </div>

            {/* Eixo Clássico: Paixão vs Virtude + Fixação vs Ideia Santa */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Estrutura Clássica (Naranjo &amp; Ichazo): Paixão × Virtude · Fixação × Ideia Santa</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Paixão Emocional (Reatividade)
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {classicalMeta.passion}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {classicalMeta.passionExplanation}
                  </p>
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-500">Fixação Mental:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {classicalMeta.fixation}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Virtude Integradora (Maturidade)
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {classicalMeta.virtue}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {classicalMeta.virtueExplanation}
                  </p>
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-500">Ideia Santa:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {classicalMeta.holyIdea}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tríades Pertencentes do Tipo Dominante */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">
                Assinatura nas 3 Tríades do Tipo {result.dominant}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="font-bold text-slate-500">Centro de Inteligência</div>
                  <div className="font-black text-slate-900 dark:text-white">
                    {ENNEAGRAM_CENTRES_META[domMeta.centre].label}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    Tema: {ENNEAGRAM_CENTRES_META[domMeta.centre].emotion}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="font-bold text-slate-500">Grupo Horneviano (Postura Social)</div>
                  <div className="font-black text-slate-900 dark:text-white">
                    {hornevianMeta.name}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {hornevianMeta.axisLabel}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="font-bold text-slate-500">Grupo Harmônico (Sob Frustração)</div>
                  <div className="font-black text-slate-900 dark:text-white">
                    {harmonicMeta.name}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {harmonicMeta.axisLabel}
                  </div>
                </div>
              </div>
            </div>

            {/* Níveis de Manifestação (Saudável, Médio, Sob Tensão) */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Níveis de Manifestação Comportamental (Riso-Hudson)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/50 space-y-1">
                  <div className="font-black uppercase tracking-wider text-[11px] text-emerald-700 dark:text-emerald-400">
                    Nível Saudável (Alta Consciência)
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {classicalMeta.healthyState}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="font-black uppercase tracking-wider text-[11px] text-slate-700 dark:text-slate-300">
                    Nível Médio (Rotina &amp; Hábitos)
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {classicalMeta.averageState}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-800/50 space-y-1">
                  <div className="font-black uppercase tracking-wider text-[11px] text-rose-700 dark:text-rose-400">
                    Sob Tensão / Estresse Crônico
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {classicalMeta.unhealthyState}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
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
                saudáveis do <strong>{growthMeta.name}</strong>: {growthMeta.traits[0].toLowerCase()}. O caminho de crescimento convida a desenvolver a virtude da{' '}
                <strong>{classicalMeta.virtue}</strong>.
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
                ligados ao <strong>{stressMeta.name}</strong>: {stressMeta.traits[2].toLowerCase()}, amplificando a paixão de{' '}
                <strong>{classicalMeta.passion}</strong>.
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
      testName="Eneagrama — Personalidade e Autoconhecimento"
      instrumentLabel="Eneagrama — Personalidade e Autoconhecimento"
      reportSubtitle="Relatório Psicométrico Individual · 9 Tipos, Asas XwY & Tríades"
      participantName={participantName || 'Participante'}
      generationDate={completedAtLabel}
      accentHex="#D97706"
      completeSubtitle="Relatório Completo · Eneagrama — Personalidade e Autoconhecimento"
      onRetake={onRetake}
      onClose={onBack}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#D97706"
          participantName={participantName || 'Participante'}
          badgeText={`Área Bônus · ${centreMeta.label}`}
          profileCode={`Tipo ${result.wingCode}`}
          profileTitle={`${domMeta.name} · ${wingDetail ? wingDetail.title : `Asa ${result.wing} (${wingMeta.name})`}`}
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
              label: `Virtude`,
              value: classicalMeta.virtue,
              colorHex: '#059669',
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
          summaryQuote={`Asa ${result.wingCode} · Virtude: ${classicalMeta.virtue} · Integração → Tipo ${result.growthTarget} (${growthMeta.shortName})`}
          summaryText={`Seu tipo central no Eneagrama é ${result.dominant} (${domMeta.name}, ${result.percentages[result.dominant]}%) com asa ${result.wing} (${wingDetail?.title || wingMeta.shortName}), pertencente ao ${centreMeta.label.toLowerCase()}. Na psicodinâmica clássica, sua paixão emocional de alerta é ${classicalMeta.passion.toLowerCase()} e sua virtude de amadurecimento é a ${classicalMeta.virtue.toLowerCase()}, crescendo ao integrar qualidades do Tipo ${result.growthTarget} (${growthMeta.shortName}).`}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};

export default EneagramaResultComponent;

