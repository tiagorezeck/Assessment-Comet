import React, { useState, useMemo } from 'react';
import {
  Zap,
  Briefcase,
  Heart,
  Dna,
  MessageSquare,
  Sparkles,
  Check,
  AlertTriangle,
  Send,
  Loader2,
  Users,
  Lightbulb,
  Award,
  BarChart3,
  CheckCircle2,
  Palette,
} from 'lucide-react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
  BlendProfile,
  getCompatibility,
} from './temperamentProfilesData';
import { TemperamentRadialChart } from '../../../components/temperamentos/TemperamentRadialChart';
import { TemperamentBiopsychologicalAxes } from '../../../components/temperamentos/TemperamentBiopsychologicalAxes';
import { TemperamentInteractionRuler } from '../../../components/temperamentos/TemperamentInteractionRuler';
import { TypixChromaticReportTab } from '../../../components/temperamentos/TypixChromaticReportTab';
import { TemperamentElementsSection } from '../../../components/temperamentos/TemperamentElementsSection';
import {
  deriveFallbackTypixFromTemperaments,
  TypixDiscoveryResult,
} from '../typixDiscoveryData';
import {
  calculateGlobalPercentages,
  classifyTemperament,
  calculateTraitScores,
  RawScores,
  TraitScore,
} from '../temperamentAlgorithm';
import { CompleteReportSectionHeader } from '../../../components/complete-report/CompleteReportSectionHeader';
import { REPORT_LAYOUT_STANDARD } from '../../../config/reportLayoutConfig';

export type TemperamentTabKey =
  | 'visao_geral'
  | 'painel'
  | 'elementos'
  | 'cromatico'
  | 'forcas'
  | 'compatibilidade'
  | 'carreira'
  | 'relacionamentos'
  | 'mentor';

interface TemperamentTabsSectionProps {
  primary: TemperamentKey;
  secondary: TemperamentKey;
  blend: BlendProfile;
  clienteNome: string;
  scores?: RawScores;
  typixResult?: TypixDiscoveryResult | null;
  isCompleteMode?: boolean;
  stickyTopClass?: string;
  radarSection?: React.ReactNode;
  onTabChange?: (tab: TemperamentTabKey) => void;
  controlledTab?: TemperamentTabKey;
  hideTabBar?: boolean;
  hideCompleteHeaders?: boolean;
}

export const TemperamentTabsSection: React.FC<TemperamentTabsSectionProps> = ({
  primary,
  secondary,
  blend,
  clienteNome,
  scores = { colerico: 40, sanguineo: 30, melancolico: 20, fleumatico: 10 },
  typixResult = null,
  isCompleteMode = false,
  radarSection,
  onTabChange,
  controlledTab,
  hideTabBar = false,
  hideCompleteHeaders = false,
}) => {
  const [activeTab, setActiveTab] = useState<TemperamentTabKey>('visao_geral');
  const resolvedTab = controlledTab ?? activeTab;

  const effectiveTypixResult = useMemo(
    () => typixResult || deriveFallbackTypixFromTemperaments(scores),
    [typixResult, scores]
  );

  // Cálculo algorítmico centralizado (Seções 6, 7, 8)
  const globalPercentages = useMemo(() => calculateGlobalPercentages(scores), [scores]);
  const classification = useMemo(
    () => classifyTemperament(globalPercentages),
    [globalPercentages]
  );
  const traitAnalysis = useMemo(() => calculateTraitScores(scores), [scores]);

  // Seleção de temperamento secundário no Guia de Compatibilidades (default: o segundo temperamento do usuário)
  const [selectedPartnerTemp, setSelectedPartnerTemp] = useState<TemperamentKey>(
    secondary !== primary ? secondary : 'colerico'
  );

  const pInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;
  const sInfo = TEMPERAMENTS_BASE[secondary] || TEMPERAMENTS_BASE.colerico;

  const currentCompat = getCompatibility(primary, selectedPartnerTemp);
  const partnerInfo = TEMPERAMENTS_BASE[selectedPartnerTemp];

  // Estado para o Chat do Mentor AI (Imagem 5)
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: `Olá, ${clienteNome}! Sou seu **Mentor de Temperamentos AI** ✨. Vi que seu temperamento primário é **${pInfo.name}** e o secundário é **${sInfo.name}** (${blend.title} — "${blend.subtitle}").\n\nComo posso ajudar você hoje? Pode me perguntar sobre como lidar com conflitos no trabalho, melhorar relacionamentos afetivos ou superar fraquezas específicas.`,
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || chatInput).trim();
    if (!text) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = '';
      const lower = text.toLowerCase();
      if (lower.includes('estresse') || lower.includes('trabalho') || lower.includes('pressão')) {
        reply = `Para o perfil **${blend.title}**, o estresse costuma surgir quando há lentidão excessiva de processos ou perda de autonomia. Sua válvula de escape é criar pequenas metas de entrega rápida e praticar uma pausa de 10 minutos para respiração consciente antes de responder a e-mails críticos.`;
      } else if (
        lower.includes('amor') ||
        lower.includes('casal') ||
        lower.includes('relacionamento') ||
        lower.includes('compatibilidade')
      ) {
        reply = `Na convivência a dois, seu lado **${pInfo.name}** valoriza muito a conexão calorosa, enquanto seu lado **${sInfo.name}** cobra atitude e resolutividade. O segredo é praticar a escuta ativa sem tentar resolver o problema do parceiro de forma precipitada.`;
      } else if (lower.includes('procrastina') || lower.includes('foco') || lower.includes('rotina')) {
        reply = `A combinação **${blend.title}** tende a ter excelentes inícios e sofrer na sustentação da rotina diária. A melhor técnica é a regra dos "20 minutos sem distração": elimine abas secundárias, silencie notificações e feche um ciclo completo antes de mudar de tarefa.`;
      } else {
        reply = `Excelente reflexão! Considerando seu perfil **${blend.title}**, sua maior alavanca é equilibrar o carisma nato com disciplina de execução. Concentre-se em identificar qual é o próximo passo prático que destravará esse desafio hoje mesmo.`;
      }

      setMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
      setIsTyping(false);
    }, 700);
  };

  const isSectionVisible = (tabId: TemperamentTabKey) => {
    if (controlledTab !== undefined) {
      return (
        controlledTab === tabId ||
        (tabId === 'painel' && controlledTab === 'visao_geral') ||
        (tabId === 'visao_geral' && controlledTab === 'painel')
      );
    }
    return (
      isCompleteMode ||
      resolvedTab === tabId ||
      (tabId === 'painel' && resolvedTab === 'visao_geral') ||
      (tabId === 'visao_geral' && resolvedTab === 'painel')
    );
  };

  const handleSelectTab = (tabId: TemperamentTabKey) => {
    setActiveTab(tabId);
    onTabChange?.(tabId);
  };

  const useStandaloneCompleteWrapper = isCompleteMode && !hideCompleteHeaders;

  return (
    <div className={useStandaloneCompleteWrapper ? 'space-y-6 sm:space-y-8' : ''}>
      {/* ── BARRA DE NAVEGAÇÃO DAS ABAS (PADRÃO DISC STICKY FULL-WIDTH) ── */}
      {!isCompleteMode && !hideTabBar && (
        <div
          className="print:hidden border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky top-[56px] z-50 shadow-sm overflow-x-auto"
        >
          <div className="flex lg:grid lg:grid-cols-8 gap-0.5 px-2 md:px-4 w-full mx-auto min-w-max lg:min-w-0">
            {[
              { id: 'painel' as const, label: 'Painel', icon: <Zap className="w-4 h-4 text-cyan-500" /> },
              { id: 'elementos' as const, label: 'Elementos', icon: <Sparkles className="w-4 h-4 text-orange-500" /> },
              { id: 'cromatico' as const, label: 'Cromático', icon: <Palette className="w-4 h-4 text-rose-500" /> },
              { id: 'forcas' as const, label: 'Forças', icon: <Sparkles className="w-4 h-4 text-emerald-500" /> },
              {
                id: 'compatibilidade' as const,
                label: 'Compatibilidade',
                icon: <Users className="w-4 h-4 text-amber-500 dark:text-amber-400" />,
              },
              { id: 'carreira' as const, label: 'Carreira', icon: <Briefcase className="w-4 h-4 text-blue-500" /> },
              { id: 'relacionamentos' as const, label: 'Relações', icon: <Heart className="w-4 h-4 text-rose-500" /> },
              { id: 'mentor' as const, label: 'Mentor IA', icon: <MessageSquare className="w-4 h-4 text-purple-400" /> },
            ].map((tab) => {
              const isActive = resolvedTab === tab.id || (tab.id === 'painel' && resolvedTab === 'visao_geral');
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-3 px-3 sm:px-2 text-[11px] sm:text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/60 dark:bg-amber-950/30'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                  title={tab.label}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── CONTEÚDO DAS SEÇÕES ── */}
      <div className={hideTabBar ? 'space-y-6 sm:space-y-8' : isCompleteMode ? 'space-y-6 sm:space-y-8' : REPORT_LAYOUT_STANDARD.containers.tabbedBodyClass}>
        {/* ── 01. VISÃO GERAL & RADAR ── */}
        {isSectionVisible('visao_geral') && (
          <div
            className={
              useStandaloneCompleteWrapper
                ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
                : 'space-y-6 sm:space-y-8 animate-in fade-in duration-200'
            }
          >
            {useStandaloneCompleteWrapper && (
              <CompleteReportSectionHeader
                id="complete-temp-visao-geral"
                orderNumber={1}
                title="Visão Geral, Radar & Eixos"
                subtitle="Mapeamento radar, distribuição relativa, qualidades/debilidades e matriz biopsicológica"
                icon={<Zap className="w-4 h-4" />}
                accentColor="#0891b2"
              />
            )}
            {radarSection}
          {/* 1. PAINEL DE CLASSIFICAÇÃO ALGORÍTMICA DO PERFIL (REGRAS A - F) */}
          <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-900/80 dark:to-slate-950 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white font-serif">
                    {classification.summaryTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Análise oficial de predominância e intensidade relativa
                  </p>
                </div>
              </div>

              {classification.relativePair && (
                <div className="px-3.5 py-1.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-extrabold flex items-center gap-2">
                  <span>Proporção Relativa da Dupla:</span>
                  <span className="font-mono text-sm">
                    {classification.relativePair.primaryRelativePercent}% –{' '}
                    {classification.relativePair.secondaryRelativePercent}%
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {classification.summaryDescription}
            </p>

            {classification.hasSecondThirdTie && (
              <div className="p-3 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>{classification.tieNotes || 'Atenção: Houve aproximação técnica entre a segunda e terceira posições globais.'}</span>
              </div>
            )}
          </div>

          {/* 2. OS DOIS GRÁFICOS RADIAIS COMPORTAMENTAIS EMPILHADOS (QUALIDADES E DEBILIDADES) */}
          <div className="grid grid-cols-1 gap-8">
            {/* GRÁFICO 1: QUALIDADES */}
            <TemperamentRadialChart
              title="Gráfico 1: QUALIDADES"
              subtitle="Mapeamento radial de 36 características positivas organizadas nos 4 temperamentos"
              mode="qualidades"
              traits={traitAnalysis.qualities}
              primary={primary}
              secondary={secondary}
            />

            {/* GRÁFICO 2: DEBILIDADES */}
            <TemperamentRadialChart
              title="Gráfico 2: DEBILIDADES"
              subtitle="Mapeamento radial das 32 tendências comportamentais e pontos de atenção"
              mode="debilidades"
              traits={traitAnalysis.debilidades}
              primary={primary}
              secondary={secondary}
            />
          </div>

          {/* 3. DESTAQUE DOS COMPORTAMENTOS MAIS LATENTES E DE ATENÇÃO */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Qualidades Mais Latentes */}
            <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-md space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Qualidades com Maior Expressão no Perfil</span>
              </div>
              <div className="space-y-2 pt-1">
                {traitAnalysis.topQualities.map((item: TraitScore) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Debilidades de Atenção */}
            <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-md space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>Tendências Comportamentais de Atenção</span>
              </div>
              <div className="space-y-2 pt-1">
                {traitAnalysis.topDebilidades.map((item: TraitScore) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    <span className="font-mono font-black text-rose-600 dark:text-rose-400">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. GRÁFICO DOS EIXOS BIOPSICOLÓGICOS (QUENTE/FRIO & SECO/ÚMIDO) */}
          <TemperamentBiopsychologicalAxes
            scores={scores}
            percentages={globalPercentages}
            primary={primary}
            secondary={secondary}
          />

          {/* 5. TEORIA DOS 4 ELEMENTOS (ÁGUA, TERRA, AR E FOGO) */}
          <TemperamentElementsSection
            percentages={globalPercentages}
            primary={primary}
            secondary={secondary}
          />

          {/* 6. CARD DE ESSÊNCIA DO TEMPERAMENTO PRIMÁRIO */}
          <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-md dark:shadow-xl space-y-4">
            <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 font-serif">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>A Essência do Temperamento {pInfo.name}</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {blend.description}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] uppercase font-bold text-slate-400">Elemento Regente</div>
                <div className="text-sm font-extrabold text-slate-800 dark:text-white mt-0.5 flex items-center gap-1.5">
                  <span>{pInfo.elementIcon}</span>
                  <span>{pInfo.element}</span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] uppercase font-bold text-slate-400">Padrão de Reação</div>
                <div className="text-sm font-extrabold text-slate-800 dark:text-white mt-0.5">
                  {pInfo.reacao}
                </div>
              </div>
            </div>
          </div>

          {/* Comunicação Natural do Temperamento */}
          <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-md dark:shadow-xl space-y-3">
            <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white uppercase tracking-wider font-serif flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-500" />
              <span>Estilo Comunicativo e Postura</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {pInfo.comunicacao}
            </p>
          </div>
        </div>
      )}

      {/* ── ELEMENTOS (TEORIA DOS 4 ELEMENTOS) ── */}
      {isSectionVisible('elementos') && (
        <div
          className={
            useStandaloneCompleteWrapper
              ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
              : 'animate-in fade-in duration-200'
          }
        >
          {useStandaloneCompleteWrapper && (
            <CompleteReportSectionHeader
              id="complete-temp-elementos"
              orderNumber={2}
              title="Dinâmica Elemental"
              subtitle="Teoria dos 4 Elementos (Água, Terra, Ar e Fogo), losango elemental e polaridade"
              icon={<Sparkles className="w-4 h-4" />}
              accentColor="#f97316"
            />
          )}
          <TemperamentElementsSection
            percentages={globalPercentages}
            primary={primary}
            secondary={secondary}
          />
        </div>
      )}

      {/* ── 02. RELATÓRIO CROMÁTICO ── */}
      {isSectionVisible('cromatico') && (
        <div
          className={
            useStandaloneCompleteWrapper
              ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
              : 'animate-in fade-in duration-200'
          }
        >
          {useStandaloneCompleteWrapper && (
            <CompleteReportSectionHeader
              id="complete-temp-cromatico"
              orderNumber={2}
              title="Relatório Cromático"
              subtitle="Ponte 4 Temperamentos × 8 Arquétipos, Roda Degradê e Matriz Cromática 5×5"
              icon={<Palette className="w-4 h-4" />}
              accentColor="#e11d48"
            />
          )}
          <TypixChromaticReportTab
            result={effectiveTypixResult}
            personName={clienteNome}
          />
        </div>
      )}

      {/* ── 03. FORÇAS & DESAFIOS ── */}
      {isSectionVisible('forcas') && (
        <div
          className={
            useStandaloneCompleteWrapper
              ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
              : 'space-y-6 animate-in fade-in duration-200'
          }
        >
          {useStandaloneCompleteWrapper && (
            <CompleteReportSectionHeader
              id="complete-temp-forcas"
              orderNumber={3}
              title="Forças & Desafios"
              subtitle="Traços de maior expressão, forças nativas, áreas de melhoria e práticas"
              icon={<Sparkles className="w-4 h-4" />}
              accentColor="#10b981"
            />
          )}
          {/* Card de Análise Direta do Radar de Qualidades e Debilidades */}
          <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 backdrop-blur-xl shadow-xl space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-wider mb-1.5">
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Análise Direta do Mapeamento Radial</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-serif">
                Comportamentos Identificados no Seu Radar
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Explicação simples, objetiva e direcionada sobre os resultados de qualidades e debilidades
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Top Qualidades do Radar */}
              <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Forças de Maior Expressão ({traitAnalysis.topQualities.length} Traços)</span>
                </div>
                <div className="space-y-2">
                  {traitAnalysis.topQualities.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-emerald-100 dark:border-emerald-900/40 flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-extrabold text-slate-900 dark:text-white block">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block leading-relaxed">
                          Comportamento inato de alta alavancagem que fortalece sua atuação diária.
                        </span>
                      </div>
                      <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 shrink-0 text-sm">
                        {item.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Debilidades do Radar */}
              <div className="p-5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <span>Desafios e Pontos de Atenção ({traitAnalysis.topDebilidades.length} Traços)</span>
                </div>
                <div className="space-y-2">
                  {traitAnalysis.topDebilidades.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-rose-100 dark:border-rose-900/40 flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-extrabold text-slate-900 dark:text-white block">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block leading-relaxed">
                          Tendência de atenção para evitar desgastes ou exageros no ambiente.
                        </span>
                      </div>
                      <span className="font-mono font-black text-rose-600 dark:text-rose-400 shrink-0 text-sm">
                        {item.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Forças Nativas */}
            <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-md dark:shadow-xl space-y-4">
              <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 font-serif">
                <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                <span>Forças Nativas ({pInfo.name})</span>
              </h4>
              <ul className="space-y-3 pt-1">
                {pInfo.forcas.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <Check className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Áreas de Desenvolvimento */}
            <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-md dark:shadow-xl space-y-4">
              <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 font-serif">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Áreas de Desenvolvimento</span>
              </h4>
              <ul className="space-y-3 pt-1">
                {pInfo.desafios.map((d, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 shrink-0 mt-2" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Dicas de Práticas de Autodesenvolvimento (Imagem 7) */}
          <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-md dark:shadow-xl space-y-4">
            <h4 className="text-sm sm:text-base font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider font-serif">
              Dicas de Práticas de Autodesenvolvimento
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {pInfo.dicas.map((dica) => (
                <div
                  key={dica.num}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/60 space-y-2"
                >
                  <div className="text-sm font-black text-amber-600 dark:text-amber-400 font-mono">
                    {dica.num}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dica.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 04. GUIA DE COMPATIBILIDADES ── */}
      {isSectionVisible('compatibilidade') && (
        <div
          className={
            useStandaloneCompleteWrapper
              ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
              : 'space-y-6 animate-in fade-in duration-200'
          }
        >
          {useStandaloneCompleteWrapper && (
            <CompleteReportSectionHeader
              id="complete-temp-compatibilidade"
              orderNumber={4}
              title="Guia de Compatibilidades"
              subtitle="Dinâmica entre temperamentos, forças relacionais e pontos de atrito"
              icon={<Users className="w-4 h-4" />}
              accentColor="#d97706"
            />
          )}
          {/* Módulos de Compatibilidade e Interação dos Temperamentos e Elementos */}
          <TemperamentInteractionRuler
            classification={classification}
            percentages={globalPercentages}
            traitAnalysis={traitAnalysis}
          />

          {/* Seletor de Parceiro para Testar Compatibilidade */}
          <div className="p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Comparar Seu Perfil ({pInfo.name}) com outro Temperamento:
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Selecione o temperamento do seu cônjuge, sócio, liderado ou parceiro
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {(['sanguineo', 'colerico', 'melancolico', 'fleumatico'] as TemperamentKey[]).map(
                (tKey) => {
                  const tData = TEMPERAMENTS_BASE[tKey];
                  const isSelected = selectedPartnerTemp === tKey;
                  return (
                    <button
                      key={tKey}
                      onClick={() => setSelectedPartnerTemp(tKey)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm font-black'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-750'
                      }`}
                    >
                      <span>{tData.elementIcon}</span>
                      <span>{tData.name}</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Card Principal da Compatibilidade (Fiel à Imagem 5) */}
          <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 backdrop-blur-xl shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                {/* Dois Avatares Circulares Sobrepostos */}
                <div className="flex items-center -space-x-4">
                  <div className="w-14 h-14 rounded-full border-2 border-white dark:border-slate-900 overflow-hidden shadow-md">
                    <img
                      src={pInfo.imageSrc}
                      alt={pInfo.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-14 h-14 rounded-full border-2 border-white dark:border-slate-900 overflow-hidden shadow-md">
                    <img
                      src={partnerInfo.imageSrc}
                      alt={partnerInfo.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
                    {pInfo.name} + {partnerInfo.name}
                  </h3>
                  <div className="text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                    {currentCompat.subtitle}
                  </div>
                </div>
              </div>

              {/* Box de Compatibilidade em Porcentagem (Imagem 5) */}
              <div className="px-5 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center shrink-0">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  COMPATIBILIDADE
                </div>
                <div className="text-2xl font-black text-amber-500 dark:text-amber-400 font-mono">
                  {currentCompat.scorePercent}%
                </div>
              </div>
            </div>

            {/* Pontos Fortes e Pontos de Atrito (Imagem 5) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {/* Pontos Fortes da Relação */}
              <div className="p-5 sm:p-6 rounded-2xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span>PONTOS FORTES DA RELAÇÃO</span>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {currentCompat.pontosFortes.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pontos de Atrito Potenciais */}
              <div className="p-5 sm:p-6 rounded-2xl border border-amber-300 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>PONTOS DE ATRITO POTENCIAIS</span>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {currentCompat.pontosAtrito.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Conselho Prático para Convivência (Imagem 5) */}
            <div className="p-5 sm:p-6 rounded-2xl border border-sky-300 dark:border-sky-500/30 bg-sky-50/50 dark:bg-sky-950/20 space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-sky-500" />
                <span>CONSELHO PRÁTICO PARA CONVIVÊNCIA</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                {currentCompat.conselho}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── 05. CARREIRA & LIDERANÇA ── */}
      {isSectionVisible('carreira') && (
        <div
          className={
            useStandaloneCompleteWrapper
              ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
              : 'space-y-6 animate-in fade-in duration-200'
          }
        >
          {useStandaloneCompleteWrapper && (
            <CompleteReportSectionHeader
              id="complete-temp-carreira"
              orderNumber={5}
              title="Carreira & Liderança"
              subtitle="Ambientes recomendados e estilo natural de condução de equipes"
              icon={<Briefcase className="w-4 h-4" />}
              accentColor="#2563eb"
            />
          )}
          <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-sm space-y-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
              Carreira & Estilo de Liderança Ideal
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Ambientes profissionais e alavancas onde seu perfil atinge o ápice de produtividade
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              PROFISSÕES E AMBIENTES RECOMENDADOS
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {pInfo.carreiras.map((c) => (
                <span
                  key={c}
                  className="px-4 py-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 shadow-xs"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 space-y-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Estilo de Liderança
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              Como {blend.title}, sua liderança é guiada por <strong>{blend.superpower}</strong>.
              Equipes sob seu comando costumam responder com agilidade, desde que haja alinhamento
              claro de expectativas.
            </p>
          </div>
          </div>
        </div>
      )}

      {/* ── 06. RELACIONAMENTOS ── */}
      {isSectionVisible('relacionamentos') && (
        <div
          className={
            useStandaloneCompleteWrapper
              ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
              : 'space-y-6 animate-in fade-in duration-200'
          }
        >
          {useStandaloneCompleteWrapper && (
            <CompleteReportSectionHeader
              id="complete-temp-relacionamentos"
              orderNumber={6}
              title="Relacionamentos & Comunicação"
              subtitle="Estilo comunicativo, padrões afetivos e convivência diária"
              icon={<Heart className="w-4 h-4" />}
              accentColor="#e11d48"
            />
          )}
          <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-sm space-y-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
              Comunicação & Dinâmica de Relacionamento
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Mapeamento de padrões afetivos, interpessoais e convivência diária
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
              ESTILO DE COMUNICAÇÃO
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {pInfo.comunicacao}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
            <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              CONSELHO PARA CASAL & CONVIVÊNCIA
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {pInfo.conselhoCasal}
            </p>
          </div>
          </div>
        </div>
      )}

      {/* ── 07. SÍNTESE NEUROCOMPORTAMENTAL & MENTOR IA ── */}
      {isSectionVisible('mentor') && (
        <div
          className={
            useStandaloneCompleteWrapper
              ? REPORT_LAYOUT_STANDARD.containers.completeBlockClass
              : 'space-y-6 animate-in fade-in duration-200'
          }
        >
          {useStandaloneCompleteWrapper && (
            <CompleteReportSectionHeader
              id="complete-temp-mentor"
              orderNumber={7}
              title="Síntese Neurocomportamental & Sinergia"
              subtitle={`Dinâmica combinada ${blend.title} (${blend.subtitle}) e atuação em equipe`}
              icon={<Dna className="w-4 h-4" />}
              accentColor="#7c3aed"
            />
          )}

          {/* Síntese Neurocomportamental (visível tanto no Relatório Completo quanto acima do Mentor na aba) */}
          <div className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold shrink-0">
                <Dna className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
                  Síntese Neurocomportamental da Combinação {blend.title}
                </h3>
                <p className="text-xs text-purple-600 dark:text-purple-300">
                  Cruzamento algorítmico entre {pInfo.name} ({pInfo.element}) e {sInfo.name} ({sInfo.element})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/50 dark:bg-purple-950/20 space-y-2">
                <h5 className="text-xs font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                  Padrão Neurocomportamental Inato
                </h5>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  A dinâmica entre {pInfo.elementIcon} {pInfo.name} ({pInfo.element}) e{' '}
                  {sInfo.elementIcon} {sInfo.name} ({sInfo.element}) produz velocidade de resposta
                  adaptativa alinhada à sua assinatura {blend.subtitle}.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-2">
                <h5 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Impacto em Equipes de Alta Performance
                </h5>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  Seu temperamento principal ({pInfo.name}) impulsiona iniciativa e presença, enquanto o
                  secundário ({sInfo.name}) modula o ritmo de entrega e a sinergia complementar com o time.
                </p>
              </div>
            </div>
          </div>

          {/* Chat interativo apenas no modo de abas (oculto no Relatório Completo/PDF) */}
          {!isCompleteMode && (
            <div className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-sm space-y-5">
          {/* Header do Chat */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center text-white font-black shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-serif flex items-center gap-2">
                <span>Mentor dos Temperamentos AI</span>
                <span className="text-amber-500 text-xs">✨</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pergunte qualquer dúvida sobre seu perfil ({blend.title})
              </p>
            </div>
          </div>

          {/* Área de Mensagens */}
          <div className="min-h-[220px] max-h-[360px] overflow-y-auto space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex gap-3 text-xs sm:text-sm leading-relaxed ${
                  m.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {m.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-xl bg-purple-600/30 border border-purple-500/40 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
                    🤖
                  </div>
                )}
                <div
                  className={`p-3.5 sm:p-4 rounded-2xl max-w-[85%] whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 shadow-xs'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 italic">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                <span>O Mentor está digitando...</span>
              </div>
            )}
          </div>

          {/* Chips de Sugestões de Perguntas (Imagem 5) */}
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { label: '💡 Lidar com estresse no trabalho', q: 'Como lidar com o estresse no trabalho?' },
              { label: '❤️ Compatibilidade amorosa ideal', q: 'Qual a minha compatibilidade amorosa ideal?' },
              { label: '🚀 Vencer a procrastinação', q: 'Como vencer a procrastinação no meu perfil?' },
            ].map((chip) => (
              <button
                key={chip.label}
                onClick={() => handleSendMessage(chip.q)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Campo de Entrada de Pergunta com Envio */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Escreva sua pergunta para o Mentor..."
              className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500 transition-colors"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!chatInput.trim() || isTyping}
              className="w-11 h-11 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 flex items-center justify-center font-bold cursor-pointer transition-colors shadow-md"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};
