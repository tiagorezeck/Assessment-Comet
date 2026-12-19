import React, { useEffect, useMemo, useState } from 'react';
import { AuthUser, CompanyPlan, LeadPackage } from '../../types/auth';
import {
  ALL_DIMENSIONS_ORDER,
  AVAILABLE_TESTS,
  CORE_TESTS,
  getTestDefinition,
} from '../tests/registry';
import {
  calculateCashDiscountPrice,
  calculateCometSelectionPricing,
  calculateInstallmentValue,
  getCompanyPlans,
  getCompanyQuotaLedger,
  getLeadPackages,
  getTestReleaseRules,
  getUserEntitlements,
  isTestUnlockedForUser,
  normalizeTestId,
  purchaseCompanyPlan,
  purchaseCompanyStandaloneTestCredits,
  purchaseLeadPackageForUser,
  purchaseStandaloneTestForUser,
} from '../auth/licensingStore';
import { CometBrandLogo } from '../../components/CometBrandLogo';
import { FONT, SANS } from '../../data/discData';
import {
  IanWorkspace,
  clearIanLiveBridge,
  registerIanLiveBridge,
} from '../ian';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Eye,
  Lock,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Unlock,
  User,
  X,
} from 'lucide-react';

interface OffersScreenProps {
  currentUser: AuthUser;
  onContinueToSystem: () => void;
  onStartUnlockedTest?: (testId: string) => void;
  hideIan?: boolean;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const OffersScreen: React.FC<OffersScreenProps> = ({
  currentUser,
  onContinueToSystem,
  onStartUnlockedTest,
  hideIan = false,
}) => {
  const isCompany = currentUser.role === 'empresa';
  const companyId = currentUser.companyId || `empresa_${currentUser.id}`;
  const companyName = currentUser.companyName || currentUser.name;

  const [activeTab, setActiveTab] = useState<'packages' | 'individual'>('packages');
  const bridgeHandlersRef = React.useRef<{
    onLaunchTest: (tid: string) => void;
    onNavigateSection: (sec: string) => void;
    onOpenMyResults: () => void;
  } | null>(null);
  bridgeHandlersRef.current = {
    onLaunchTest: (tid) => onStartUnlockedTest?.(tid),
    onNavigateSection: (sec) => {
      if (sec === 'packages' || sec === 'individual') {
        setActiveTab(sec);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    onOpenMyResults: onContinueToSystem,
  };

  useEffect(() => {
    if (!hideIan) return;
    registerIanLiveBridge({
      source: 'offers',
      navigationContext: {
        area: 'offers',
        offersTab: activeTab,
        pageLabel:
          activeTab === 'packages'
            ? 'Ofertas & Planos · Pacotes'
            : 'Ofertas & Planos · Testes Individuais',
      },
      onLaunchTest: (tid) => bridgeHandlersRef.current?.onLaunchTest(tid),
      onNavigateSection: (sec) => bridgeHandlersRef.current?.onNavigateSection(sec),
      onOpenMyResults: () => bridgeHandlersRef.current?.onOpenMyResults(),
    });
  }, [hideIan, activeTab]);

  useEffect(() => {
    if (!hideIan) return;
    return () => clearIanLiveBridge('offers');
  }, [hideIan]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dimFilter, setDimFilter] = useState<string>('all');
  const [purchaseNotice, setPurchaseNotice] = useState<string | null>(null);
  const [purchasedTestReady, setPurchasedTestReady] = useState<string | null>(null);
  const [, setRefreshTick] = useState(0);

  // Personal state
  const packages = getLeadPackages().filter((p) => p.active);
  const rules = getTestReleaseRules();
  const [cardPayCashMap, setCardPayCashMap] = useState<Record<string, boolean>>({});
  const [configuringPkg, setConfiguringPkg] = useState<LeadPackage | null>(null);
  const [customTestIds, setCustomTestIds] = useState<string[]>([]);
  const [configPaymentMode, setConfigPaymentMode] = useState<'installment' | 'cash'>('installment');

  // Company state
  const companyPlans = getCompanyPlans().filter((p) => p.active);
  const [confirmCompanyPlan, setConfirmCompanyPlan] = useState<CompanyPlan | null>(null);
  const [confirmCompanyTests, setConfirmCompanyTests] = useState<string[]>([]);
  const [companyPaymentMode, setCompanyPaymentMode] = useState<'installment' | 'cash'>('installment');
  const [creditQuantities, setCreditQuantities] = useState<Record<string, number>>({});

  const entitlements = getUserEntitlements(currentUser);
  const companyLedger = isCompany ? getCompanyQuotaLedger(companyId) : null;

  const activeTests = useMemo(
    () =>
      AVAILABLE_TESTS.filter((t) => {
        const r = rules.find((rule) => rule.testId === t.id);
        return r ? r.enabled : t.status === 'active';
      }),
    [rules]
  );

  const filteredIndividualTests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activeTests.filter((t) => {
      if (dimFilter !== 'all' && t.dimensionId !== dimFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.dimensionName.toLowerCase().includes(q)
      );
    });
  }, [activeTests, dimFilter, searchTerm]);

  const getRuleFor = (testId: string) =>
    rules.find((r) => normalizeTestId(r.testId) === normalizeTestId(testId));

  const getEffectivePrice = (testId: string) => {
    const def = getTestDefinition(testId);
    const r = getRuleFor(testId);
    return r?.standalonePrice ?? def?.defaultPrice ?? 97;
  };

  // ── Personal Handlers ──
  const handleBuyPersonalPackage = (
    pkg: LeadPackage,
    overrideIds?: string[],
    overridePrice?: number
  ) => {
    purchaseLeadPackageForUser(currentUser, pkg, {
      overrideTestIds: overrideIds,
      overridePrice,
    });
    const finalIds = overrideIds && overrideIds.length > 0 ? overrideIds : pkg.testIds;
    setPurchasedTestReady(finalIds[0] || null);
    setPurchaseNotice(
      `Plano "${pkg.name}" adquirido com sucesso! Os testes selecionados já estão liberados para você.`
    );
    setConfiguringPkg(null);
    setRefreshTick((v) => v + 1);
  };

  const handleBuyPersonalStandalone = (testId: string) => {
    const def = getTestDefinition(testId);
    if (!def) return;
    const price = getEffectivePrice(testId);
    purchaseStandaloneTestForUser(currentUser, def.id, def.name, price);
    setPurchasedTestReady(def.id);
    setPurchaseNotice(
      `Teste "${def.shortName}" adquirido por ${formatBRL(price)} e liberado automaticamente na sua conta!`
    );
    setRefreshTick((v) => v + 1);
  };

  const handleOpenPersonalConfig = (pkg: LeadPackage) => {
    setConfiguringPkg(pkg);
    setConfigPaymentMode('installment');
    if (pkg.selectionRule === 'single_choice') {
      setCustomTestIds([CORE_TESTS[0]?.id || 'disc']);
    } else if (pkg.selectionRule === 'five_one_per_area') {
      const fiveDefaults = ALL_DIMENSIONS_ORDER.map(
        (d) => CORE_TESTS.find((t) => t.dimensionId === d.id)?.id || ''
      ).filter(Boolean);
      setCustomTestIds(fiveDefaults);
    } else {
      setCustomTestIds(['disc', 'bigfive', 'mapamental', 'ie', 'temperamento']);
    }
  };

  const toggleCustomPersonalTest = (testId: string, rule?: LeadPackage['selectionRule']) => {
    const norm = normalizeTestId(testId);
    if (rule === 'single_choice') {
      setCustomTestIds([norm]);
      return;
    }
    if (rule === 'five_one_per_area') {
      const targetDim = getTestDefinition(norm)?.dimensionId;
      if (!targetDim) return;
      setCustomTestIds((prev) => {
        const withoutSameArea = prev.filter((id) => getTestDefinition(id)?.dimensionId !== targetDim);
        return [...withoutSameArea, norm];
      });
      return;
    }
    setCustomTestIds((prev) =>
      prev.includes(norm) ? prev.filter((x) => x !== norm) : [...prev, norm]
    );
  };

  // ── Company Handlers ──
  const handleOpenCompanyPlanModal = (plan: CompanyPlan) => {
    setConfirmCompanyPlan(plan);
    setConfirmCompanyTests(Object.keys(plan.quotas));
    setCompanyPaymentMode('installment');
  };

  const handleConfirmCompanyPlanPurchase = (plan: CompanyPlan) => {
    const customIds =
      plan.allowedTestCount && plan.allowedTestCount < CORE_TESTS.length
        ? confirmCompanyTests
        : undefined;
    const cashInfo = calculateCashDiscountPrice(plan.price, plan.cashDiscountPercent);
    const chosenPrice =
      cashInfo.discountPercent > 0 && companyPaymentMode === 'cash'
        ? cashInfo.cashPrice
        : plan.price;

    purchaseCompanyPlan(companyId, plan, false, customIds, chosenPrice);
    setConfirmCompanyPlan(null);
    setPurchaseNotice(
      `Plano Corporativo "${plan.name}" contratado (${formatBRL(chosenPrice)})! Créditos liberados para geração de links na empresa ${companyName}.`
    );
    setRefreshTick((v) => v + 1);
  };

  const handleBuyCompanyStandalone = (testId: string) => {
    const def = getTestDefinition(testId);
    if (!def) return;
    const qty = Math.max(1, creditQuantities[testId] || 5);
    const unitPrice = getEffectivePrice(testId);
    purchaseCompanyStandaloneTestCredits(
      companyId,
      companyName,
      def.id,
      def.name,
      qty,
      unitPrice
    );
    setPurchaseNotice(
      `${qty} crédito(s) de "${def.shortName}" adquiridos (${formatBRL(unitPrice * qty)}) e liberados para envio por link!`
    );
    setRefreshTick((v) => v + 1);
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="min-h-screen bg-[#F7F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <CometBrandLogo variant="compact" tone="auto" className="h-9 sm:h-10 w-auto shrink-0" />
          <div className="pl-3 border-l border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-black uppercase tracking-widest text-[#F26522] flex items-center gap-1.5">
              {isCompany ? <Building2 className="w-3 h-3" /> : <User className="w-3 h-3" />}
              <span>
                {isCompany ? `Ofertas Empresariais · ${companyName}` : `Ofertas Individuais · ${currentUser.name}`}
              </span>
            </div>
            <h1 style={{ fontFamily: FONT }} className="text-base sm:text-lg font-black leading-tight">
              Escolha seu Plano, Pacote ou Teste Avulso
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinueToSystem}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Eye className="w-4 h-4 text-slate-500" />
          <span>Pular e explorar os testes (Modo Visualização)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Intro Explainer Banner */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 text-[#F26522] text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>{isCompany ? 'Créditos & Planos Corporativos' : 'Acesso Imediato Pessoal'}</span>
            </div>
            <h2 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {isCompany
                ? 'Equipe sua empresa com avaliações individuais ou planos completos'
                : 'Libere testes avulsos ou adquira pacotes completos das 5 dimensões'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {isCompany
                ? 'Adquira um plano anual corporativo ou compre créditos avulsos por instrumento para gerar links exclusivos aos seus colaboradores.'
                : 'Você pode adquirir testes avulsos, montar pacotes personalizados ou pular esta etapa para explorar gratuitamente o que cada metodologia avalia (testes pagos ficam bloqueados em visualização até a compra).'}
            </p>
          </div>

          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={() => setActiveTab('packages')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                activeTab === 'packages'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Package className="w-4 h-4 text-[#F26522]" />
              <span>{isCompany ? 'Planos Empresariais' : 'Pacotes & Planos'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('individual')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                activeTab === 'individual'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
              <span>{isCompany ? 'Créditos Avulsos' : 'Testes Avulsos'}</span>
            </button>
          </div>
        </div>

        {/* Purchase Feedback */}
        {purchaseNotice && (
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{purchaseNotice}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {purchasedTestReady && !isCompany && onStartUnlockedTest && (
                <button
                  type="button"
                  onClick={() => onStartUnlockedTest(purchasedTestReady)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Responder Teste Agora</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onContinueToSystem}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>Ir para o Painel</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: PACKAGES / PLANS */}
        {activeTab === 'packages' && !isCompany && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => {
              const isConfigurable =
                pkg.selectionRule === 'single_choice' ||
                pkg.selectionRule === 'free_choice' ||
                pkg.selectionRule === 'five_one_per_area';

              const allOwned =
                !isConfigurable &&
                pkg.maxApplicationsPerTest !== null &&
                pkg.testIds.length > 0 &&
                pkg.testIds.every((id) => isTestUnlockedForUser(currentUser, id));

              const isFixedPricing = pkg.pricingMode === 'fixed' || !pkg.pricingMode;
              const priceDisplay =
                pkg.pricingMode === 'integral_single'
                  ? pkg.priceLabel || 'Valor integral do teste'
                  : pkg.pricingMode === 'variable_discount_5'
                  ? pkg.priceLabel || '10% desc. a cada 5 testes'
                  : `${formatBRL(pkg.price)}${pkg.footnote ? '*' : ''}`;

              const installmentInfo = isFixedPricing
                ? calculateInstallmentValue(pkg.price, pkg.installmentCount)
                : null;
              const cashInfo = isFixedPricing
                ? calculateCashDiscountPrice(pkg.price, pkg.cashDiscountPercent)
                : { discountPercent: 0, cashPrice: pkg.price, savings: 0 };
              const useCashOnCard = Boolean(cardPayCashMap[pkg.id]) && cashInfo.discountPercent > 0;
              const cardFinalPrice = useCashOnCard ? cashInfo.cashPrice : pkg.price;

              return (
                <div
                  key={pkg.id}
                  className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all ${
                    pkg.highlighted
                      ? 'border-[#F26522] bg-white dark:bg-slate-900 shadow-md ring-1 ring-[#F26522]/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#F26522] flex items-center gap-1">
                          <Package className="w-3.5 h-3.5" />
                          <span>
                            {pkg.maxApplicationsPerTest === null
                              ? 'Aplicações Ilimitadas'
                              : 'Liberação Individual'}
                          </span>
                        </span>
                        <h3 style={{ fontFamily: FONT }} className="text-base font-black mt-0.5">
                          {pkg.name}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-black font-mono tabular-nums text-lg text-[#F26522]">
                          {priceDisplay}
                        </div>
                        {installmentInfo && (
                          <div className="text-[11px] font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300">
                            {installmentInfo.count}x de {formatBRL(installmentInfo.installmentValue)}
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {pkg.contentSummary || pkg.description}
                    </p>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                      {pkg.includesBonusTests
                        ? 'Inclui 25 testes centrais + 20 módulos bônus.'
                        : pkg.testIds.length >= CORE_TESTS.length
                        ? `Todos os ${CORE_TESTS.length} testes das 5 dimensões COMET.`
                        : pkg.description}
                    </div>
                  </div>

                  {allOwned ? (
                    <div className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5">
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Já liberado na sua conta</span>
                    </div>
                  ) : isConfigurable ? (
                    <button
                      type="button"
                      onClick={() => handleOpenPersonalConfig(pkg)}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white hover:opacity-90 text-white dark:text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />
                      <span>
                        {pkg.selectionRule === 'single_choice'
                          ? 'Escolher 1 Teste'
                          : pkg.selectionRule === 'five_one_per_area'
                          ? 'Selecionar 5 (1 por Área)'
                          : 'Montar Seleção Personalizada'}
                      </span>
                    </button>
                  ) : (
                    <div className="space-y-2">
                      {cashInfo.discountPercent > 0 && (
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() =>
                              setCardPayCashMap((prev) => ({ ...prev, [pkg.id]: false }))
                            }
                            className={`py-1.5 px-2 rounded-lg border font-bold cursor-pointer ${
                              !useCashOnCard
                                ? 'border-[#F26522] bg-orange-50 dark:bg-orange-950/40 text-slate-900 dark:text-white'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500'
                            }`}
                          >
                            Parcelado
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCardPayCashMap((prev) => ({ ...prev, [pkg.id]: true }))
                            }
                            className={`py-1.5 px-2 rounded-lg border font-bold cursor-pointer ${
                              useCashOnCard
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500'
                            }`}
                          >
                            À vista (-{cashInfo.discountPercent}%)
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleBuyPersonalPackage(
                            pkg,
                            undefined,
                            useCashOnCard ? cardFinalPrice : undefined
                          )
                        }
                        className="w-full py-2.5 px-4 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Adquirir ({formatBRL(cardFinalPrice)})</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 1: COMPANY PLANS */}
        {activeTab === 'packages' && isCompany && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {companyPlans.map((plan) => {
              const installment = calculateInstallmentValue(plan.price, plan.installmentCount || 12);
              const isCurrent = companyLedger?.activePlanName === plan.name;
              return (
                <div
                  key={plan.id}
                  className={`p-5 sm:p-6 rounded-3xl border flex flex-col justify-between gap-4 transition-all ${
                    plan.highlighted
                      ? 'border-emerald-500 bg-white dark:bg-slate-900 shadow-md ring-1 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          {plan.monthlyPeopleLimit === null
                            ? 'Colaboradores Ilimitados/mês'
                            : `Até ${plan.monthlyPeopleLimit} pessoas/mês`}
                        </span>
                        <h3 style={{ fontFamily: FONT }} className="text-lg font-black mt-0.5">
                          {plan.name}
                        </h3>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xl font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                          {formatBRL(plan.price)}
                        </div>
                        {installment && (
                          <div className="text-[11px] font-mono tabular-nums text-slate-500">
                            {installment.count}x de {formatBRL(installment.installmentValue)}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {plan.contentSummary}
                      {plan.includesBonusTests ? ' + 20 Módulos Bônus' : ''}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenCompanyPlanModal(plan)}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>
                      {isCurrent
                        ? 'Renovar ou Adicionar Créditos deste Plano'
                        : `Contratar ${plan.name}`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: INDIVIDUAL TESTS / STANDALONE CREDITS */}
        {activeTab === 'individual' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar instrumento por nome, área ou palavra-chave..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setDimFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                    dimFilter === 'all'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Todas ({activeTests.length})
                </button>
                {ALL_DIMENSIONS_ORDER.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDimFilter(d.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                      dimFilter === d.id
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredIndividualTests.map((t) => {
                const rule = getRuleFor(t.id);
                const isFree = rule?.accessMode === 'free';
                const unitPrice = getEffectivePrice(t.id);
                const isOwnedPersonal =
                  !isCompany &&
                  (isFree || entitlements.unlockedTestIds.includes(normalizeTestId(t.id)));
                const qty = creditQuantities[t.id] || 5;

                return (
                  <div
                    key={t.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3 shadow-2xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {t.dimensionName}
                        </span>
                        <span className="text-xs font-mono font-black text-[#F26522]">
                          {isFree ? 'Gratuito' : formatBRL(unitPrice)}
                        </span>
                      </div>
                      <h4 style={{ fontFamily: FONT }} className="text-sm font-extrabold leading-snug">
                        {t.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {t.description}
                      </p>
                    </div>

                    {isCompany ? (
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-slate-500 font-bold">Qtd:</span>
                          <select
                            value={qty}
                            onChange={(e) =>
                              setCreditQuantities((prev) => ({
                                ...prev,
                                [t.id]: Number(e.target.value),
                              }))
                            }
                            className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                          >
                            {[1, 5, 10, 20, 50].map((n) => (
                              <option key={n} value={n}>
                                {n}x
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBuyCompanyStandalone(t.id)}
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Comprar ({formatBRL(unitPrice * qty)})</span>
                        </button>
                      </div>
                    ) : isOwnedPersonal ? (
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          <Unlock className="w-3.5 h-3.5" />
                          <span>{isFree ? 'Gratuito na plataforma' : 'Já liberado'}</span>
                        </span>
                        {onStartUnlockedTest && (
                          <button
                            type="button"
                            onClick={() => onStartUnlockedTest(t.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                          >
                            Iniciar
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                          <Lock className="w-3 h-3" />
                          <span>Individual</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleBuyPersonalStandalone(t.id)}
                          className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer hover:opacity-90 flex items-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Comprar Teste</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Skip Bar */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span>
            No Modo Visualização você conhece a metodologia de todos os testes e responde apenas os gratuitos ou liberados.
          </span>
          <button
            type="button"
            onClick={onContinueToSystem}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:opacity-90 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>Pular e entrar no sistema</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </main>

      {/* Personal Configurable Package Modal */}
      {configuringPkg && (() => {
        const rule = configuringPkg.selectionRule;
        const isSingle = rule === 'single_choice';
        const isFiveArea = rule === 'five_one_per_area';
        const pricing = isSingle
          ? { finalTotal: getEffectivePrice(customTestIds[0] || 'disc'), discountedCount: 0 }
          : isFiveArea
          ? { finalTotal: configuringPkg.price, discountedCount: 0 }
          : calculateCometSelectionPricing(customTestIds);
        const cash = calculateCashDiscountPrice(
          pricing.finalTotal,
          configuringPkg.cashDiscountPercent
        );
        const payTotal =
          cash.discountPercent > 0 && configPaymentMode === 'cash'
            ? cash.cashPrice
            : pricing.finalTotal;

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#F26522]">
                    Personalizar Pacote
                  </div>
                  <h3 style={{ fontFamily: FONT }} className="text-lg font-extrabold">
                    {configuringPkg.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setConfiguringPkg(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CORE_TESTS.map((t) => {
                    const selected = customTestIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleCustomPersonalTest(t.id, rule)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          selected
                            ? 'border-[#F26522] bg-orange-50/70 dark:bg-orange-950/30'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase text-slate-400">
                            {t.dimensionName}
                          </div>
                          <div className="text-xs font-extrabold truncate" title={t.name}>{t.shortName}</div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#F26522] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-slate-500">
                    {customTestIds.length} teste(s) selecionado(s)
                  </div>
                  <div className="text-lg font-black font-mono text-[#F26522]">
                    {formatBRL(payTotal)}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={customTestIds.length === 0}
                  onClick={() => handleBuyPersonalPackage(configuringPkg, customTestIds, payTotal)}
                  className="px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
                >
                  Confirmar Compra e Liberar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Company Plan Confirmation Modal */}
      {confirmCompanyPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  Contratar Plano Empresarial
                </div>
                <h3 style={{ fontFamily: FONT }} className="text-lg font-extrabold">
                  {confirmCompanyPlan.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmCompanyPlan(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {confirmCompanyPlan.description}
              </p>

              {confirmCompanyPlan.allowedTestCount &&
                confirmCompanyPlan.allowedTestCount < CORE_TESTS.length && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold">
                      Escolha {confirmCompanyPlan.allowedTestCount} testes para incluir ({confirmCompanyTests.length}/{confirmCompanyPlan.allowedTestCount}):
                    </div>
                    <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                      {CORE_TESTS.map((t) => {
                        const checked = confirmCompanyTests.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setConfirmCompanyTests((prev) => {
                                if (prev.includes(t.id)) {
                                  return prev.filter((x) => x !== t.id);
                                }
                                if (prev.length >= (confirmCompanyPlan.allowedTestCount || 5)) {
                                  return prev;
                                }
                                return [...prev, t.id];
                              });
                            }}
                            className={`p-2 rounded-xl border text-left text-xs font-bold cursor-pointer flex items-center justify-between ${
                              checked
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                                : 'border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <span className="truncate" title={t.name}>{t.shortName}</span>
                            {checked && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
              <div className="text-lg font-black font-mono text-emerald-600">
                {formatBRL(confirmCompanyPlan.price)}
              </div>
              <button
                type="button"
                onClick={() => handleConfirmCompanyPlanPurchase(confirmCompanyPlan)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
              >
                Confirmar e Ativar Créditos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MENTOR IAN NA TELA DE OFERTAS: OPORTUNIDADES EM TEMPO REAL ── */}
      {!hideIan && (
        <IanWorkspace
          currentUser={currentUser}
          companyId={isCompany ? companyId : undefined}
          navigationContext={{
            area: 'offers',
            offersTab: activeTab,
          }}
          onLaunchTest={(tid) => {
            onStartUnlockedTest?.(tid);
          }}
          onNavigateSection={(sec) => {
            if (sec === 'packages' || sec === 'individual') {
              setActiveTab(sec);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onOpenMyResults={onContinueToSystem}
        />
      )}
    </div>
  );
};
