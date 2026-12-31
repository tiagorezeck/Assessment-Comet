import React, { useEffect, useState } from 'react';
import {
  AuthUser,
  Company,
  CompanyPlan,
  CompanyQuotaLedger,
  InviteLink,
  TestReleaseRule,
} from '../../types/auth';
import { AVAILABLE_TESTS, CORE_TESTS, getTestDefinition } from '../tests/registry';
import {
  buildInviteUrl,
  calculateCashDiscountPrice,
  calculateInstallmentValue,
  getCompanyPlans,
  getCompanyQuotaLedger,
  getCompanyTestBalance,
  getInviteLinks,
  getTestReleaseRules,
  LICENSING_EVENT,
  purchaseCompanyPlan,
} from '../auth/licensingStore';
import { FINANCIAL_EVENT } from '../auth/financialStore';
import { USERS_ADMIN_EVENT } from '../auth/userAdminStore';
import { getUserPaymentAccessStatus } from '../auth/paymentAccessStore';
import { FONT, SANS } from '../../data/discData';
import { TestEmblem, EmblemState } from '../personal/TestEmblem';
import { PhaseDetailModal } from '../personal/PhaseDetailModal';
import type { TrackPhase } from '../personal/PersonalDashboard';
import type { CompanyAnalyticsSnapshot } from '../interrelations/multiTestEnricher';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Check,
  CheckCheck,
  Clock,
  Compass,
  Copy,
  CreditCard,
  HeartPulse,
  Info,
  Link2,
  Lock,
  Milestone,
  PackageCheck,
  Play,
  Send,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

interface CompanyTestsLinksPanelProps {
  company: Company;
  analytics?: CompanyAnalyticsSnapshot;
  onTestInviteUrl?: (inviteUrl: string) => void;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const CompanyTestsLinksPanel: React.FC<CompanyTestsLinksPanelProps> = ({
  company,
  analytics,
  onTestInviteUrl,
}) => {
  const [rules, setRules] = useState<TestReleaseRule[]>(() => getTestReleaseRules());
  const [plans, setPlans] = useState<CompanyPlan[]>(() => getCompanyPlans());
  const [ledger, setLedger] = useState<CompanyQuotaLedger>(() =>
    getCompanyQuotaLedger(company.id)
  );
  const [inviteLinks, setInviteLinks] = useState<InviteLink[]>(() => getInviteLinks());

  const [viewSection, setViewSection] = useState<'tests' | 'plans'>('tests');
  const [focusedTrackId, setFocusedTrackId] = useState<string>('disc');
  const [selectedPhaseForModal, setSelectedPhaseForModal] = useState<string | null>(null);
  const [activeInfoModal, setActiveInfoModal] = useState<TrackPhase | null>(null);
  const [showSavedLinksDrawer, setShowSavedLinksDrawer] = useState(false);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const [confirmPlan, setConfirmPlan] = useState<CompanyPlan | null>(null);
  const [confirmSelectedTests, setConfirmSelectedTests] = useState<string[]>([]);
  const [confirmPaymentMode, setConfirmPaymentMode] = useState<'installment' | 'cash'>('installment');
  const [purchaseBanner, setPurchaseBanner] = useState<string | null>(null);

  const syncAll = () => {
    setRules(getTestReleaseRules());
    setPlans(getCompanyPlans());
    setLedger(getCompanyQuotaLedger(company.id));
    setInviteLinks(getInviteLinks());
  };

  useEffect(() => {
    syncAll();
    const handler = () => syncAll();
    window.addEventListener(LICENSING_EVENT, handler);
    window.addEventListener(FINANCIAL_EVENT, handler);
    window.addEventListener(USERS_ADMIN_EVENT, handler);
    return () => {
      window.removeEventListener(LICENSING_EVENT, handler);
      window.removeEventListener(FINANCIAL_EVENT, handler);
      window.removeEventListener(USERS_ADMIN_EVENT, handler);
    };
  }, [company.id]);

  const activeTests = AVAILABLE_TESTS.filter((t) => {
    const rule = rules.find((r) => r.testId === t.id);
    return rule ? rule.enabled : t.status === 'active';
  });

  const activePlans = plans.filter((p) => p.active);

  const hasUnlimitedTests = Boolean(ledger.unlimitedTests && ledger.unlimitedTests.length > 0);
  const totalAllocated = Object.values(ledger.allocated).reduce((acc, v) => acc + (v || 0), 0);
  const totalUsed = Object.values(ledger.used).reduce((acc, v) => acc + (v || 0), 0);
  const totalRemaining = Math.max(0, totalAllocated - totalUsed);

  const companyInviteLinks = inviteLinks.filter(
    (l) => l.type === 'company' && l.companyId === company.id && l.active
  );

  const companyViewerUser: AuthUser = {
    id: `company_mgr_${company.id}`,
    name: company.name,
    email: '',
    role: 'empresa',
    companyId: company.id,
    companyName: company.name,
  };
  const companyPaymentAccess = getUserPaymentAccessStatus(companyViewerUser);
  const isReadOnlyLocalMode = companyPaymentAccess.isReadOnlyLocalMode;

  // Mesmas 6 fases da Jornada Pessoal COMET, com leitura de créditos corporativos por dimensão
  const tracks: TrackPhase[] = [
    {
      id: 'disc',
      trackId: 'comportamento',
      trackName: 'Comportamento',
      phaseNumber: 'Fase 01',
      stepIndex: 1,
      trackDesc: 'Como o colaborador age, decide, se comunica e reage sob pressão.',
      badgeLabel: 'DISC',
      icon: <Users className="w-4 h-4" />,
      accentColor: '#F26522',
      accentBg: 'bg-[#F26522]/10 text-[#F26522] border-[#F26522]/30',
      accentGlow: 'rgba(242, 101, 34, 0.35)',
      testName: 'DISC — Perfil Comportamental',
      estimatedMinutes: 30,
      testDesc: 'Mapeia os 4 fatores universais (D, I, S, C) e a dispersão dos 12 traços essenciais.',
      methodologyInfo:
        'Fundamentado na teoria de William Moulton Marston com metodologia proprietária COMET de 12 traços integrados e matriz cromática de alta dispersão.',
    },
    {
      id: 'bigfive',
      trackId: 'origem',
      trackName: 'Origem',
      phaseNumber: 'Fase 02',
      stepIndex: 2,
      trackDesc: 'Estrutura profunda da personalidade, estabilidade emocional e padrões fundamentais.',
      badgeLabel: 'BIG SIX',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      accentBg: 'bg-purple-500/10 text-purple-500 border-purple-500/30',
      accentGlow: 'rgba(139, 92, 246, 0.35)',
      testName: 'BIG SIX — Traços de Personalidade',
      estimatedMinutes: 17,
      testDesc: 'Avalia Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade com 34 facetas científicas.',
      methodologyInfo:
        'Fundamentado no modelo Big Six (OCEAN-H), combinando os 120 itens do IPIP-NEO-120 com os 16 itens de Honestidade-Humildade, padrão-ouro da psicometria científica mundial.',
    },
    {
      id: 'mapamental',
      trackId: 'mentalidade',
      trackName: 'Mentalidade',
      phaseNumber: 'Fase 03',
      stepIndex: 3,
      trackDesc: 'Mapeamento cognitivo dos 4 quadrantes cerebrais e estilos de raciocínio.',
      badgeLabel: 'Mapa do Perfil Mental',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#06B6D4',
      accentBg: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/30',
      accentGlow: 'rgba(6, 182, 212, 0.35)',
      testName: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
      estimatedMinutes: 25,
      testDesc: 'Integra os quadrantes T, L, E e R (25 itens) ao SEI 360° (VARK, Kolb e Gardner — 75 itens) com cruzamento Cérebro × SEI.',
      methodologyInfo:
        'Fundamentado na dominância cerebral de Herrmann/Benziger integrada aos modelos VARK (Fleming), Aprendizagem Experiencial (Kolb) e Inteligências Múltiplas (Gardner).',
    },
    {
      id: 'ie',
      trackId: 'emocional',
      trackName: 'Emocional',
      phaseNumber: 'Fase 04',
      stepIndex: 4,
      trackDesc: 'Autoconsciência, gestão emocional, automotivação, empatia e habilidades sociais.',
      badgeLabel: 'IE',
      icon: <HeartPulse className="w-4 h-4" />,
      accentColor: '#F43F5E',
      accentBg: 'bg-rose-500/10 text-rose-500 border-rose-500/30',
      accentGlow: 'rgba(244, 63, 94, 0.35)',
      testName: 'IE — Inteligência Emocional',
      estimatedMinutes: 10,
      testDesc: 'Instrumento de 40 questões em 5 dimensões com gráfico radar e Plano de Desenvolvimento Individual (PDI).',
      methodologyInfo:
        'Inspirado nas cinco dimensões de Daniel Goleman: Autoconsciência, Gestão das Emoções, Automotivação, Empatia e Habilidades Sociais.',
    },
    {
      id: 'temperamento',
      trackId: 'temperamento',
      trackName: 'Temperamento',
      phaseNumber: 'Fase 05',
      stepIndex: 5,
      trackDesc: 'Tendências inatas, ritmos psicofísicos e reatividade natural.',
      badgeLabel: '4 Temperamentos',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#10B981',
      accentBg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
      accentGlow: 'rgba(16, 185, 129, 0.35)',
      testName: '4 Temperamentos — Perfil dos Temperamentos',
      estimatedMinutes: 16,
      testDesc: 'Mapeia os 4 Temperamentos Clássicos (40) integrado ao Relatório Cromático Typix Discovery (50).',
      methodologyInfo:
        'Integra a tipologia clássica dos quatro temperamentos (colérico, sanguíneo, fleumático, melancólico) ao mapeamento cromático Typix Discovery de expressão comportamental.',
    },
    {
      id: 'bonus_hub',
      trackId: 'bonus',
      trackName: 'Bônus',
      phaseNumber: 'Fase Bônus',
      stepIndex: 6,
      trackDesc: 'Autoconhecimento complementar (7) e aplicação profissional CRP/CRM (13).',
      badgeLabel: '20 Módulos Bônus',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#D97706',
      accentBg: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
      accentGlow: 'rgba(217, 119, 6, 0.35)',
      testName: 'Autoconhecimento (7) & Aplicação Profissional (13)',
      estimatedMinutes: 10,
      testDesc: 'Brief COPE, Resiliência, Propósito, Lócus, Autoestima, Conexão e 13 protocolos CRP/CRM.',
      methodologyInfo:
        '20 módulos funcionais sem duplicações com os 25 testes centrais, organizados entre Autoconhecimento Complementar (7) e Aplicação Profissional CRP/CRM (13).',
    },
  ];

  const getPhaseCreditStats = (dimensionId: string) => {
    const dimTests = activeTests.filter((t) => t.dimensionId === dimensionId);
    let availableCount = 0;
    let usedCount = 0;
    let isUnlimited = false;
    dimTests.forEach((t) => {
      const bal = getCompanyTestBalance(company.id, t.id);
      if (bal.isUnlimited) isUnlimited = true;
      if (bal.remaining > 0) availableCount += 1;
      usedCount += bal.used;
    });
    return {
      totalCount: dimTests.length,
      availableCount,
      usedCount,
      isUnlimited,
      hasCredits: availableCount > 0,
    };
  };

  const fundedPhasesCount = tracks.filter((tr) => getPhaseCreditStats(tr.trackId).hasCredits).length;
  const totalFundedTests = activeTests.filter(
    (t) => getCompanyTestBalance(company.id, t.id).remaining > 0
  ).length;
  const fundedPercent =
    activeTests.length > 0 ? Math.round((totalFundedTests / activeTests.length) * 100) : 0;
  const firstFundedTrack =
    tracks.find((tr) => getPhaseCreditStats(tr.trackId).hasCredits) || tracks[0];

  const handleCopySavedLink = async (link: InviteLink) => {
    if (isReadOnlyLocalMode) {
      setViewSection('plans');
      return;
    }
    const url = buildInviteUrl(link);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    setCopiedLinkId(link.id);
    setTimeout(() => setCopiedLinkId(null), 2400);
  };

  const handleOpenConfirmPlan = (plan: CompanyPlan) => {
    setConfirmPlan(plan);
    setConfirmSelectedTests(Object.keys(plan.quotas));
    setConfirmPaymentMode('installment');
  };

  const handleConfirmPurchasePlan = (plan: CompanyPlan) => {
    const customIds =
      plan.allowedTestCount && plan.allowedTestCount < CORE_TESTS.length
        ? confirmSelectedTests
        : undefined;
    const cashInfo = calculateCashDiscountPrice(plan.price, plan.cashDiscountPercent);
    const chosenPrice =
      cashInfo.discountPercent > 0 && confirmPaymentMode === 'cash'
        ? cashInfo.cashPrice
        : plan.price;
    purchaseCompanyPlan(company.id, plan, false, customIds, chosenPrice);
    setConfirmPlan(null);
    setPurchaseBanner(
      `Plano "${plan.name}" contratado (${formatBRL(chosenPrice)})! Os créditos foram liberados automaticamente para geração de links.`
    );
    setTimeout(() => setPurchaseBanner(null), 5000);
    setViewSection('tests');
    syncAll();
  };

  return (
    <div style={{ fontFamily: SANS }} className="space-y-6">
      {/* Banner Superior: Visão de Créditos & Alternador Testes / Planos */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <Link2 className="w-3.5 h-3.5" />
            <span>Central Corporativa de Links & Cotas</span>
          </div>
          <h2 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Testes Disponíveis para Envio aos Colaboradores
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Navegue pelas 6 fases igual à Jornada Pessoal. Ao abrir qualquer teste, em vez de iniciar na hora, você visualiza a explicação completa e gera o link padrão{' '}
            <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
              /assessmentcomet-...
            </span>{' '}
            para enviar ao colaborador.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {hasUnlimitedTests ? 'Plano Ativo' : 'Saldo Disponível'}
            </div>
            <div className="text-lg font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {hasUnlimitedTests ? (
                <span className="text-2xl leading-none" title="Ilimitado">∞</span>
              ) : (
                <>
                  {totalRemaining}{' '}
                  <span className="text-xs font-normal text-slate-400">/ {totalAllocated}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewSection('tests')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewSection === 'tests'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Testes & Links ({activeTests.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewSection('plans')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewSection === 'plans'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Planos Empresa ({activePlans.length})</span>
            </button>
          </div>
        </div>
      </div>

      {purchaseBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{purchaseBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setPurchaseBanner(null)}
            className="p-1 text-emerald-600 hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── SEÇÃO 1: JORNADA CORPORATIVA EM 6 FASES (IGUAL AO PAINEL PESSOAL) ── */}
      {viewSection === 'tests' && (
        <div className="space-y-6">
          {isReadOnlyLocalMode && (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="font-bold">Links pausados por regularização pendente.</span>
              </div>
              <button
                type="button"
                onClick={() => setViewSection('plans')}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                Regularizar Plano
              </button>
            </div>
          )}
          {/* Mapa Visual Conectado das 6 Dimensões */}
          <section className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-md dark:shadow-xl relative overflow-hidden transition-colors">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#F26522]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Barra Superior */}
            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F26522] animate-pulse" />
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#F26522]">
                    Mapa Corporativo de Avaliações
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {fundedPhasesCount} de {tracks.length} dimensões com saldo
                  </span>
                </div>
                <h2
                  style={{ fontFamily: FONT }}
                  className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight"
                >
                  Jornada de Avaliações — {company.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 max-w-2xl">
                  Clique em qualquer fase para explorar os testes disponíveis, consultar a metodologia completa e copiar o link direto para enviar aos colaboradores.
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSavedLinksDrawer((prev) => !prev)}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/90 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-500 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
                  title="Ver links corporativos já gerados"
                >
                  <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Links Gerados</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-[#F26522] text-[10px] font-black">
                    {companyInviteLinks.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Gaveta opcional de Links Gerados */}
            {showSavedLinksDrawer && (
              <div className="relative z-10 mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Link2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Links Padrão Gerados ({companyInviteLinks.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSavedLinksDrawer(false)}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {companyInviteLinks.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nenhum link foi gerado ainda. Clique em qualquer fase abaixo para escolher um teste e gerar o link padrão para seus colaboradores.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {companyInviteLinks.map((lnk) => {
                      const url = buildInviteUrl(lnk);
                      const isCopied = copiedLinkId === lnk.id;
                      const testNames = lnk.testIds
                        .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase())
                        .join(' + ');
                      return (
                        <div
                          key={lnk.id}
                          className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div
                              className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5"
                              title={lnk.testIds.map((id) => getTestDefinition(id)?.name || id.toUpperCase()).join(' + ')}
                            >
                              <span className="truncate">{testNames}</span>
                              {lnk.department && (
                                <span className="shrink-0 px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-[9px] font-bold">
                                  {lnk.department}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 truncate">
                              {url}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isReadOnlyLocalMode ? (
                              <button
                                type="button"
                                onClick={() => setViewSection('plans')}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Lock className="w-3 h-3" />
                                <span>Regularizar</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleCopySavedLink(lnk)}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  {isCopied ? (
                                    <CheckCheck className="w-3 h-3" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                  <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                                </button>
                                <a
                                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                                    `Olá! A ${company.name} convidou você para realizar a avaliação "${testNames}". Acesse o link e faça seu cadastro individual: ${url}`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                  title="Enviar via WhatsApp"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                </a>
                                {onTestInviteUrl && (
                                  <button
                                    type="button"
                                    onClick={() => onTestInviteUrl(url)}
                                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                                    title="Testar link na visão do colaborador"
                                  >
                                    <Play className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Trilha Visual das 6 Fases */}
            <div className="relative z-10 pt-6 pb-2">
              <div className="hidden xl:block absolute top-[68px] left-[8%] right-[8%] h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#F26522] via-indigo-500 to-emerald-500 rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.max((fundedPhasesCount / (tracks.length - 1 || 1)) * 100, 0)}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 relative z-10">
                {tracks.map((track) => {
                  const stats = getPhaseCreditStats(track.trackId);
                  const isFocused = focusedTrackId === track.id;
                  const emblemState: EmblemState = stats.hasCredits ? 'completed' : 'available';
                  const resultBadge = stats.hasCredits
                    ? stats.isUnlimited
                      ? track.badgeLabel
                      : `${stats.availableCount}/${stats.totalCount} c/ saldo`
                    : undefined;

                  return (
                    <div
                      key={track.id}
                      onClick={() => {
                        setFocusedTrackId(track.id);
                        setSelectedPhaseForModal(track.id);
                      }}
                      className={`flex flex-col items-center text-center p-3 rounded-2xl transition-all cursor-pointer group hover:scale-[1.02] ${
                        isFocused
                          ? 'bg-slate-100 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700/90 shadow-md ring-1 ring-slate-400/40 dark:ring-slate-600/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 border border-transparent'
                      }`}
                      title={`Clique para abrir os testes e links de ${track.trackName}`}
                    >
                      <div className="flex items-center gap-1.5 mb-2.5">
                        <span
                          style={{
                            borderColor: stats.hasCredits ? track.accentColor : undefined,
                            color: stats.hasCredits ? track.accentColor : undefined,
                          }}
                          className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            stats.hasCredits
                              ? 'bg-slate-100 dark:bg-slate-900 border-opacity-40'
                              : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 group-hover:border-[#F26522]/50 group-hover:text-[#F26522]'
                          }`}
                        >
                          {track.phaseNumber}
                        </span>
                      </div>

                      <div className="mb-3 relative">
                        <TestEmblem
                          testId={track.id}
                          state={emblemState}
                          accentColor={track.accentColor}
                          size="md"
                          resultBadge={resultBadge}
                        />
                      </div>

                      <h3
                        style={{ fontFamily: FONT }}
                        className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors leading-tight"
                      >
                        {track.trackName}
                      </h3>

                      <span className="block w-full text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[160px]">
                        {track.testName.split('—')[0].trim()}
                      </span>

                      <div className="mt-2">
                        {stats.hasCredits ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/40">
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>
                              {stats.isUnlimited
                                ? 'Liberado ∞'
                                : `${stats.availableCount}/${stats.totalCount} com saldo`}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 group-hover:bg-[#F26522]/15 group-hover:text-[#F26522] group-hover:border-[#F26522]/40 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 transition-colors">
                            <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                            <span>Sem saldo</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Barra Inferior da Jornada & CTA para Central das Fases */}
            <div className="relative z-10 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-full sm:w-56 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#F26522] via-amber-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(fundedPercent, 4)}%` }}
                  />
                </div>
                <span className="text-xs font-black text-amber-600 dark:text-amber-400 shrink-0">
                  {hasUnlimitedTests
                    ? `100% Liberado (${activeTests.length} testes)`
                    : `${fundedPercent}% Liberado (${totalFundedTests} de ${activeTests.length} testes)`}
                </span>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
                <button
                  type="button"
                  onClick={() => setSelectedPhaseForModal(firstFundedTrack.id)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md active:scale-95"
                >
                  <span>Abrir Central das Fases</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* As 6 Trilhas Detalhadas em Grade (Mesmo padrão visual do Pessoal) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Milestone className="w-4 h-4 text-[#F26522]" />
                <h2
                  style={{ fontFamily: FONT }}
                  className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider"
                >
                  Fases da Jornada em Detalhe
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                {totalFundedTests} testes com saldo · {Math.max(0, activeTests.length - totalFundedTests)} sem saldo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 items-stretch">
              {tracks.map((track) => {
                const stats = getPhaseCreditStats(track.trackId);

                return (
                  <div
                    key={track.id}
                    onMouseEnter={() => setFocusedTrackId(track.id)}
                    className={`rounded-3xl border transition-all duration-300 flex flex-col justify-between p-4 sm:p-4.5 relative overflow-hidden group ${
                      stats.hasCredits
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-300/80 dark:border-emerald-800/60 shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-[#F26522]/50 dark:hover:border-[#F26522]/40 shadow-2xs hover:shadow-md'
                    }`}
                  >
                    <div
                      style={{ backgroundColor: track.accentColor }}
                      className="absolute top-0 left-0 right-0 h-1"
                    />

                    <div>
                      <div className="flex items-center justify-between mb-3 pt-1">
                        <span
                          style={{ borderColor: `${track.accentColor}40` }}
                          className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg border bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300"
                        >
                          {track.phaseNumber}
                        </span>

                        <button
                          type="button"
                          onClick={() => setActiveInfoModal(track)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          title={`Metodologia de ${track.trackName}`}
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        className="py-2.5 flex flex-col items-center justify-center cursor-pointer group-hover:scale-105 transition-transform"
                        title="Clique para abrir os testes e gerar links desta fase"
                      >
                        <TestEmblem
                          testId={track.id}
                          state={stats.hasCredits ? 'completed' : 'available'}
                          accentColor={track.accentColor}
                          size="sm"
                        />

                        <h3
                          style={{ fontFamily: FONT }}
                          className="text-sm font-extrabold text-slate-900 dark:text-white mt-2 leading-tight text-center group-hover:text-[#F26522] transition-colors"
                        >
                          {track.trackName}
                        </h3>

                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>~{track.estimatedMinutes} min</span>
                        </div>
                      </div>

                      <div
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-850/90 border border-slate-200/70 dark:border-slate-800/80 space-y-1.5 my-2 cursor-pointer hover:border-[#F26522]/40 transition-colors"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          {track.testName}
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2 min-h-[26px]">
                          {track.testDesc}
                        </p>

                        <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-1 flex-wrap">
                          {stats.hasCredits ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                              <Link2 className="w-2.5 h-2.5" />
                              <span>
                                {stats.isUnlimited
                                  ? 'Ilimitado'
                                  : `${stats.availableCount}/${stats.totalCount} c/ saldo`}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100/70 dark:bg-amber-950/50 px-2 py-0.5 rounded-md">
                              <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                              <span>Sem saldo</span>
                            </span>
                          )}

                          <span className="text-[9px] text-slate-400 font-mono tabular-nums">
                            {stats.usedCount} feito(s)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        style={{ backgroundColor: track.accentColor }}
                        className="w-full py-2.5 px-3 rounded-xl font-black text-xs text-white transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95 active:scale-95"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Abrir Fase & Links</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        className="w-full py-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>Ver Explicações ({stats.totalCount})</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Termômetro de Adesão às 6 Fases & Links Ativos */}
          {analytics && (
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    <BarChart3 className="w-4 h-4" />
                    <span>Termômetro de Adesão às 6 Fases</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Acompanhe quantos colaboradores únicos já concluíram cada dimensão — quanto mais fases aplicadas, mais precisas ficam as leituras de Interrelações e Clima.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                    Links ativos: <strong>{companyInviteLinks.length}</strong>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 font-semibold text-emerald-800 dark:text-emerald-300 tabular-nums">
                    Resgates via link: <strong>{analytics.totalInviteRedemptions}</strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                {analytics.phaseAdherence.map((phase) => (
                  <div
                    key={phase.dimensionId}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[11px] font-extrabold truncate"
                        style={{ color: phase.color }}
                      >
                        {phase.name}
                      </span>
                      <span className="text-xs font-black font-mono tabular-nums text-slate-900 dark:text-white">
                        {phase.adherencePct}%
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(phase.adherencePct, phase.uniqueEmployeesCompleted > 0 ? 8 : 0)}%`,
                          backgroundColor: phase.color,
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        {phase.uniqueEmployeesCompleted}/{analytics.totalUniqueCollaborators} pessoas
                      </span>
                      <span>{phase.totalExecutions} exec.</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Modal Rápido de Metodologia da Fase */}
      {activeInfoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  style={{ color: activeInfoModal.accentColor }}
                  className="text-[10px] font-black uppercase tracking-widest"
                >
                  {activeInfoModal.phaseNumber} · {activeInfoModal.trackName}
                </span>
                <h3 style={{ fontFamily: FONT }} className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {activeInfoModal.testName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveInfoModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeInfoModal.methodologyInfo}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveInfoModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = activeInfoModal.id;
                  setActiveInfoModal(null);
                  setSelectedPhaseForModal(target);
                }}
                style={{ backgroundColor: activeInfoModal.accentColor }}
                className="px-4 py-2 rounded-xl text-xs font-extrabold text-white cursor-pointer"
              >
                Abrir Testes & Links
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Central das Fases em Modo Corporativo (Explicações + Links Padrão /assessmentcomet-...) */}
      {selectedPhaseForModal && (
        <PhaseDetailModal
          currentUser={companyViewerUser}
          initialPhaseId={selectedPhaseForModal}
          tracks={tracks}
          testsByType={{}}
          allUserTests={[]}
          companyShareContext={{
            companyId: company.id,
            companyName: company.name,
            departmentList: company.departmentList,
            onGoToPlans: () => {
              setSelectedPhaseForModal(null);
              setViewSection('plans');
            },
            onTestInviteUrl,
          }}
          onClose={() => setSelectedPhaseForModal(null)}
          onStartPhase={() => {}}
          onViewReport={() => {}}
        />
      )}

      {/* ── SEÇÃO 2: PLANOS EMPRESA — VALOR ANUAL & PARCELAMENTO ── */}
      {viewSection === 'plans' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {activePlans.map((plan) => {
              const limitText =
                plan.monthlyPeopleLimit === null
                  ? '∞'
                  : plan.monthlyPeopleLimit
                  ? `${plan.monthlyPeopleLimit} pessoas/mês`
                  : `${Math.max(...Object.values(plan.quotas), 0)} créditos`;
              const testCount = Object.keys(plan.quotas).length;
              const installmentInfo = calculateInstallmentValue(plan.price, plan.installmentCount);
              const cashInfo = calculateCashDiscountPrice(plan.price, plan.cashDiscountPercent);
              const cycleText =
                plan.billingCycle === 'anual'
                  ? 'Valor anual'
                  : plan.billingCycle === 'mensal'
                  ? 'Valor mensal'
                  : 'Pagamento único';

              return (
                <div
                  key={plan.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-6 border flex flex-col justify-between gap-5 ${
                    plan.highlighted
                      ? 'border-emerald-500 dark:border-emerald-600 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 shadow-2xs'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {plan.highlighted && (
                          <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>Recomendado</span>
                          </div>
                        )}
                        <h3 style={{ fontFamily: FONT }} className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                          {plan.name}
                        </h3>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                          {cycleText}
                        </div>
                        <div className="text-lg font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                          {formatBRL(plan.price)}
                        </div>
                        {installmentInfo && (
                          <div className="text-[11px] font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300">
                            {installmentInfo.count}x de {formatBRL(installmentInfo.installmentValue)}
                          </div>
                        )}
                        {cashInfo.discountPercent > 0 && (
                          <div className="text-[10px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                            À vista (-{cashInfo.discountPercent}%): {formatBRL(cashInfo.cashPrice)}
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {plan.description}
                    </p>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Conteúdo</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {plan.contentSummary || `${testCount} testes`}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Limite mensal</span>
                        <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                          {limitText}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenConfirmPlan(plan)}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Contratar & Liberar Créditos</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Histórico de Contratações da Empresa */}
          {ledger.purchaseHistory.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
              <h4 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white">
                Histórico de Planos & Liberações de {company.name}
              </h4>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {ledger.purchaseHistory.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{item.planName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.monthlyPeopleLimit === null
                          ? 'Todos os testes liberados · Limite mensal ilimitado'
                          : Object.entries(item.quotas)
                              .slice(0, 6)
                              .map(([tId, qty]) => `${qty}x ${getTestDefinition(tId)?.shortName || tId}`)
                              .join(' · ') +
                            (Object.keys(item.quotas).length > 6
                              ? ` +${Object.keys(item.quotas).length - 6} testes`
                              : '')}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {item.grantedByAdmin ? 'Liberação Admin' : formatBRL(item.price)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                        {new Date(item.purchasedAt).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal de Confirmação de Contratação de Plano Empresa */}
      {confirmPlan && (() => {
        const needsCustomPick =
          Boolean(confirmPlan.allowedTestCount) &&
          (confirmPlan.allowedTestCount ?? 20) < CORE_TESTS.length;
        const requiredCount = confirmPlan.allowedTestCount || Object.keys(confirmPlan.quotas).length;
        const isValidSelection = !needsCustomPick || confirmSelectedTests.length === requiredCount;
        const installmentInfo = calculateInstallmentValue(confirmPlan.price, confirmPlan.installmentCount);
        const cashInfo = calculateCashDiscountPrice(confirmPlan.price, confirmPlan.cashDiscountPercent);
        const finalConfirmPrice =
          cashInfo.discountPercent > 0 && confirmPaymentMode === 'cash'
            ? cashInfo.cashPrice
            : confirmPlan.price;
        const cycleLabel =
          confirmPlan.billingCycle === 'anual'
            ? 'Plano Anual Corporativo'
            : confirmPlan.billingCycle === 'mensal'
            ? 'Assinatura Mensal Corporativa'
            : 'Pacote Corporativo Avulso';

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {cycleLabel}
                  </div>
                  <h3 style={{ fontFamily: FONT }} className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                    Confirmar Contratação — {confirmPlan.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmPlan(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {confirmPlan.name}
                    </span>
                    <div className="text-right">
                      <div className="font-mono tabular-nums font-black text-emerald-600 dark:text-emerald-400">
                        {formatBRL(finalConfirmPrice)}
                        {confirmPlan.billingCycle === 'anual'
                          ? '/ano'
                          : confirmPlan.billingCycle === 'mensal'
                          ? '/mês'
                          : ''}
                      </div>
                      {installmentInfo && (
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          ou {installmentInfo.count}x de {formatBRL(installmentInfo.installmentValue)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
                    <span>
                      Empresa: <strong className="text-slate-800 dark:text-slate-200">{company.name}</strong>
                    </span>
                    <span>·</span>
                    <span>
                      Limite mensal:{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {confirmPlan.monthlyPeopleLimit === null
                          ? '∞'
                          : `${confirmPlan.monthlyPeopleLimit} pessoas`}
                      </strong>
                    </span>
                  </div>
                </div>

                {cashInfo.discountPercent > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Forma de Pagamento
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmPaymentMode('installment')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          confirmPaymentMode === 'installment'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="text-xs font-extrabold">
                          {installmentInfo ? `Parcelado em ${installmentInfo.count}x` : 'Valor Padrão'}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                          {installmentInfo
                            ? `${installmentInfo.count}x de ${formatBRL(installmentInfo.installmentValue)}`
                            : formatBRL(confirmPlan.price)}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmPaymentMode('cash')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          confirmPaymentMode === 'cash'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                          À vista (-{cashInfo.discountPercent}% OFF)
                        </div>
                        <div className="text-[11px] font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                          {formatBRL(cashInfo.cashPrice)}
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {needsCustomPick ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        Escolha os {requiredCount} testes deste plano
                      </span>
                      <span
                        className={`font-mono tabular-nums font-bold ${
                          isValidSelection ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'
                        }`}
                      >
                        {confirmSelectedTests.length}/{requiredCount}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                      {(confirmPlan.includesBonusTests ? AVAILABLE_TESTS : CORE_TESTS).map((t) => {
                        const selected = confirmSelectedTests.includes(t.id);
                        const disabledAdd = !selected && confirmSelectedTests.length >= requiredCount;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            disabled={disabledAdd}
                            onClick={() =>
                              setConfirmSelectedTests((prev) =>
                                prev.includes(t.id)
                                  ? prev.filter((id) => id !== t.id)
                                  : [...prev, t.id]
                              )
                            }
                            className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer disabled:opacity-40 ${
                              selected
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 font-bold text-slate-900 dark:text-white'
                                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <div className="truncate">{t.shortName}</div>
                            <div className="text-[10px] text-slate-400 truncate">{t.dimensionName}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Todos os 20 instrumentos COMET{confirmPlan.includesBonusTests ? ' + testes bônus' : ''} serão liberados automaticamente para geração de links individuais aos colaboradores.
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmPlan(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!isValidSelection}
                  onClick={() => handleConfirmPurchasePlan(confirmPlan)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs cursor-pointer shadow-xs"
                >
                  Confirmar ({formatBRL(finalConfirmPrice)})
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
