import React, { useState } from 'react';
import {
  DiagnosticResult,
  TESTE_AVANCADO_DATA,
  OPCOES_RESPOSTA,
  DIMENSOES_META,
  DimensionId,
} from '../data/assessmentData';
import { RadarChart } from './RadarChart';
import { CartesianMatrix } from './CartesianMatrix';
import { DimensionBars } from './DimensionBars';
import { TheoryView } from './TheoryView';
import {
  EARNED_SECURITY_PILLARS,
  buildDimensionMicroHabits,
  getPartnerDynamicsForStyle,
} from '../data/earnedSecurityData';
import {
  AlertCircle,
  TrendingUp,
  HeartHandshake,
  Compass,
  FileText,
  BarChart3,
  BookOpen,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
} from '../../../components/report-standard';

interface ReportViewProps {
  diagnostic: DiagnosticResult;
  respostas: Record<number, number>;
  participantName?: string;
  onEditAnswers: () => void;
  onRestartTest: () => void;
  onClose?: () => void;
  canViewAudit?: boolean;
}

export const ReportView: React.FC<ReportViewProps> = ({
  diagnostic,
  respostas,
  participantName = 'Participante',
  onEditAnswers,
  onRestartTest,
  onClose,
  canViewAudit = false,
}) => {
  const [filterDim, setFilterDim] = useState<DimensionId | 'ALL'>('ALL');
  const { medias, estilo, coordenadas, totalRespondidas, percentualConclusao } = diagnostic;
  const microHabits = buildDimensionMicroHabits(medias);
  const partnerDynamics = getPartnerDynamicsForStyle(estilo.id);

  const filteredQuestions =
    filterDim === 'ALL'
      ? TESTE_AVANCADO_DATA
      : TESTE_AVANCADO_DATA.filter((q) => q.dimensao === filterDim);

  const sections: StandardReportSection[] = [
    {
      id: 'graficos',
      orderLabel: '1',
      label: 'Radar & Matriz 2D',
      title: 'Gráfico de Radar e Matriz Cartesiana de Apego Adulto',
      subtitle: 'Comparativo das 3 subescalas e posicionamento bidimensional (Evasão × Ansiedade)',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#3B82F6',
      render: () => (
        <div className="space-y-6">
          {totalRespondidas < 36 && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200 no-print">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  Atenção: Você respondeu {totalRespondidas} de 36 questões ({percentualConclusao}%). Este relatório é uma prévia preliminar.
                </span>
              </div>
              <button
                type="button"
                onClick={onEditAnswers}
                className="font-bold underline text-amber-950 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 shrink-0 cursor-pointer"
              >
                Completar teste
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    1. Gráfico de Radar das 3 Subescalas
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">1.0 a 5.0</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Comparação da sua pontuação real contra a média segura de referência.
                </p>
              </div>

              <div className="py-2 flex items-center justify-center">
                <RadarChart scores={medias} showBenchmark={true} />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="font-bold text-slate-900 dark:text-white">
                  Como interpretar o triângulo (Collins &amp; Read)
                </div>
                <p>
                  A linha <strong>pontilhada cinza</strong> indica a faixa de referência segura (Confiança ≥ 3,80 · Conforto ≥ 3,90 · Ansiedade ≤ 2,10). Quanto mais o seu polígono azul expande nos vértices superiores (<strong>Confiança {medias.DEPEND.toFixed(2)}</strong> e <strong>Intimidade {medias.CLOSE.toFixed(2)}</strong>) e recolhe na base (<strong>Ansiedade {medias.ANXIETY.toFixed(2)}</strong>), maior a sua estabilidade relacional.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Confiança · Ansiedade · Conforto com Intimidade</span>
                <span className="font-mono">36 Itens</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    2. Matriz Cartesiana de Apego Adulto
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Bartholomew &amp; Horowitz</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Equilíbrio entre Evasão da Intimidade (eixo X) e Ansiedade de Abandono (eixo Y).
                </p>
              </div>

              <div className="py-2 flex items-center justify-center">
                <CartesianMatrix
                  evasaoX={coordenadas.evasaoX}
                  ansiedadeY={coordenadas.ansiedadeY}
                  estiloAtivo={estilo.id}
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="font-bold text-slate-900 dark:text-white">
                  Leitura dos 2 Eixos e do seu Quadrante
                </div>
                <p>
                  O eixo horizontal mede a <strong>Evasão da Intimidade ({coordenadas.evasaoX.toFixed(2)})</strong> — visão do outro e abertura emocional — enquanto o eixo vertical mede a <strong>Ansiedade de Abandono ({coordenadas.ansiedadeY.toFixed(2)})</strong> — visão de si e medo de rejeição. O cruzamento posiciona você em <strong>{estilo.nome}</strong> ({estilo.cartesianZone}).
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Estilo dominante</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{estilo.nome}</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'dimensoes',
      orderLabel: '2',
      label: 'Dimensões',
      title: 'Detalhamento das Dimensões Psicométricas',
      subtitle: 'Médias aritméticas calculadas com correção de itens invertidos (escala de 1.00 a 5.00)',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#3B82F6',
      render: () => (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xs">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Detalhamento das Dimensões Psicométricas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Médias aritméticas calculadas com correção de itens invertidos (escala de 1.00 a 5.00)
            </p>
          </div>
          <DimensionBars medias={medias} />
        </section>
      ),
    },
    {
      id: 'clinica',
      orderLabel: '3',
      label: 'Análise Clínica',
      title: 'Análise Clínica Estrutural: Origem, Dinâmica e Mecanismos',
      subtitle: 'Raízes relacionais na infância, manifestações adultas, gatilhos e defesas automáticas',
      icon: <HeartHandshake className="w-4 h-4" />,
      accentColor: '#3B82F6',
      render: () => (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-2">
              <Compass className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>01. Origem na Primeira Infância &amp; Relação com Cuidadores</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {estilo.origemInfancia}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-2">
              <HeartHandshake className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>02. Manifestação nos Relacionamentos Adultos</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {estilo.dinamicaAdulto}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Gatilhos Emocionais Típicos</span>
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                {estilo.gatilhosEmocionais.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-amber-600 dark:text-amber-400 font-mono shrink-0">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-500" />
                <span>Mecanismos de Defesa Automáticos</span>
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                {estilo.mecanismosDefesa.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-slate-500 dark:text-slate-400 font-mono shrink-0">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'crescimento',
      orderLabel: '4',
      label: 'Apego Seguro',
      title: 'Estratégias Terapêuticas para o Apego Seguro Adquirido',
      subtitle: 'Pilares clínicos, micro-hábitos de regulação e guia prático de convivência com cada estilo',
      icon: <TrendingUp className="w-4 h-4" />,
      accentColor: '#3B82F6',
      render: () => (
        <div className="space-y-6">
          {/* 1. Pilares Clínicos da Segurança Adquirida */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
            <div>
              <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-1.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Pilares Clínicos do Apego Seguro Adquirido (Earned Security)</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {estilo.id === 'seguro'
                  ? 'Seu perfil já opera com base segura predominante. Estes quatro pilares sustentam essa estabilidade diante de pressões, conflitos e convivência com estilos mais ansiosos ou distantes.'
                  : 'O estilo de apego não é imutável. A neurociência e os estudos longitudinais de Apego Seguro Adquirido (Roisman et al.) demonstram que vínculos consistentes e práticas conscientes reorganizam esses quatro pilares:'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EARNED_SECURITY_PILLARS.map((pillar) => (
                <div
                  key={pillar.id}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      PILAR {pillar.code}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {pillar.theoryRef}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60 text-[11px] text-emerald-800 dark:text-emerald-300">
                    <strong>Na prática:</strong> {pillar.practiceCue}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Micro-hábitos por Dimensão */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
            <div>
              <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-1.5">
                <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Micro-hábitos Diários por Dimensão Psicométrica</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Ações calibradas às suas médias reais em Confiança ({medias.DEPEND.toFixed(2)}), Ansiedade ({medias.ANXIETY.toFixed(2)}) e Conforto com Intimidade ({medias.CLOSE.toFixed(2)}).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {microHabits.map((item) => (
                <div
                  key={item.dimensionId}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </div>
                  <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                    {item.subtitle}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                    {item.microHabit}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                    {item.whyItWorks}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Dinâmica Relacional com Outros Estilos */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
            <div>
              <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-1.5">
                <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Dinâmica de Convivência: Seu Perfil ({estilo.nome}) × Outros Estilos</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Como o seu padrão interage com parceiros, amigos ou colegas de cada quadrante de Bartholomew &amp; Horowitz.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partnerDynamics.map((dyn) => (
                <div
                  key={dyn.partnerStyleId}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {dyn.partnerName}
                    </h4>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {dyn.axisTag}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold text-amber-700 dark:text-amber-400">Atrito típico: </span>
                    {dyn.commonFriction}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/60">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">Postura segura: </span>
                    {dyn.secureResponse}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Diretrizes Prioritárias do Perfil */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Roteiro Prioritário para o {estilo.nome}</span>
            </div>
            <div className="space-y-3">
              {estilo.caminhosCrescimento.map((rec, i) => (
                <div
                  key={i}
                  className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center font-mono font-bold shrink-0 text-xs">
                    {i + 1}
                  </span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      ),
    },
    {
      id: 'teoria',
      orderLabel: '5',
      label: 'Base Teórica',
      title: 'A Ciência por Trás do Inventário de Apego (36 Itens)',
      subtitle: 'Fundamentação científica de Collins & Read, Bartholomew e Segurança Adquirida',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#3B82F6',
      render: () => <TheoryView />,
    },
    ...(canViewAudit
      ? [
          {
            id: 'auditoria',
            orderLabel: '6',
            label: '36 Itens',
            title: 'Detalhamento dos 36 Itens e Cálculo dos Resultados',
            subtitle: 'Conferência completa das respostas, inversão de escala e pontuação final',
            icon: <FileText className="w-4 h-4" />,
            accentColor: '#3B82F6',
            render: (ctx) => {
        const itemsToRender = ctx.isCompleteMode ? TESTE_AVANCADO_DATA : filteredQuestions;
        return (
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xs">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Detalhamento dos 36 Itens e Cálculo dos Resultados
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Confira cada resposta original, a regra de itens invertidos e a nota final de cada pergunta.
              </p>
            </div>

            {!ctx.isCompleteMode && (
              <div className="flex flex-wrap items-center gap-2 mb-4 no-print">
                <span className="text-xs text-slate-400 dark:text-slate-500 mr-2">Filtrar Dimensão:</span>
                <button
                  type="button"
                  onClick={() => setFilterDim('ALL')}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    filterDim === 'ALL'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  Todos os Itens (36)
                </button>
                {(['DEPEND', 'ANXIETY', 'CLOSE'] as DimensionId[]).map((dim) => {
                  const rotulos: Record<DimensionId, string> = {
                    DEPEND: 'Confiança',
                    ANXIETY: 'Ansiedade',
                    CLOSE: 'Intimidade',
                  };
                  return (
                    <button
                      key={dim}
                      type="button"
                      onClick={() => setFilterDim(dim)}
                      className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        filterDim === dim
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {rotulos[dim]} (12)
                    </button>
                  );
                })}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-mono">
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Dimensão</th>
                    <th className="py-2.5 px-3">Enunciado da Pergunta</th>
                    <th className="py-2.5 px-3 text-center">Invertido?</th>
                    <th className="py-2.5 px-3 text-center">Resposta Bruta</th>
                    <th className="py-2.5 px-3 text-right">Nota Final</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {itemsToRender.map((item) => {
                    const raw = respostas[item.id] ?? 3;
                    const finalScore = item.inverter ? 6 - raw : raw;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-500 dark:text-slate-400">
                          {item.id.toString().padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-blue-700 dark:text-blue-400">
                          {DIMENSOES_META[item.dimensao].title}
                        </td>
                        <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200 max-w-md">
                          {item.pergunta}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">
                          {item.inverter ? (
                            <span className="text-amber-700 dark:text-amber-400 font-semibold">Sim (6 - X)</span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">Não</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                          {raw} ({OPCOES_RESPOSTA[raw]?.short})
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {finalScore}.00
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      },
    } as StandardReportSection,
        ]
      : []),
  ];

  return (
    <StandardReportShell
      testId="apego"
      testName="Origem e Apego Adulto — Vínculos e Padrões Afetivos"
      instrumentLabel="Origem e Apego Adulto — Vínculos e Padrões Afetivos"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={participantName}
      accentHex="#3B82F6"
      completeSubtitle="Relatório Completo · Origem e Apego Adulto — Vínculos e Padrões Afetivos"
      onRetake={onRestartTest}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#3B82F6"
          participantName={participantName}
          badgeText="Diagnóstico Clínico de Apego"
          profileCode={estilo.cartesianZone}
          profileTitle={estilo.nome}
          scoreBadges={[
            { label: 'Confiança', value: medias.DEPEND.toFixed(2), colorHex: '#2563EB' },
            { label: 'Ansiedade', value: medias.ANXIETY.toFixed(2), colorHex: '#D97706' },
            { label: 'Intimidade', value: medias.CLOSE.toFixed(2), colorHex: '#059669' },
          ]}
          summarySubtitle={estilo.subtitulo}
          summaryQuote={`${totalRespondidas}/36 itens · Evasão ${coordenadas.evasaoX.toFixed(2)} | Ansiedade ${coordenadas.ansiedadeY.toFixed(2)}`}
          summaryText={`Seu perfil no teste de Apego Adulto é ${estilo.nome} (${estilo.cartesianZone}), com média ${medias.DEPEND.toFixed(2)}/5 em Confiança no Suporte, ${medias.ANXIETY.toFixed(2)}/5 em Ansiedade de Abandono e ${medias.CLOSE.toFixed(2)}/5 em Conforto com Intimidade. ${estilo.resumoClinico}`}
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="w-full bg-slate-50/90 dark:bg-slate-950/70 rounded-2xl p-4 border border-slate-200 dark:border-white/15 flex justify-center">
              <CartesianMatrix
                evasaoX={coordenadas.evasaoX}
                ansiedadeY={coordenadas.ansiedadeY}
                estiloAtivo={estilo.id}
              />
            </div>
          }
        />
      )}
    />
  );
};
