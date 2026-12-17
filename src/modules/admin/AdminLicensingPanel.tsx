import React, { useEffect, useState } from 'react';
import {
  Company,
  CompanyPlan,
  CompanyQuotaLedger,
  InviteLink,
  LeadPackage,
  LeadPackagePricingMode,
  LeadPackageSelectionRule,
  TestReleaseRule,
} from '../../types/auth';
import { ALL_DIMENSIONS_ORDER, AVAILABLE_TESTS, CORE_TESTS, getTestDefinition } from '../tests/registry';
import {
  buildInviteUrl,
  calculateCashDiscountPrice,
  calculateInstallmentValue,
  createAdminFreeInviteLink,
  deleteCompanyPlan,
  deleteInviteLink,
  deleteLeadPackage,
  getAllCompanyLedgers,
  getCompanyPlans,
  getInviteLinks,
  getLeadPackages,
  getTestReleaseRules,
  grantCompanyCustomCredits,
  LICENSING_EVENT,
  purchaseCompanyPlan,
  saveCompanyPlan,
  saveLeadPackage,
  toggleInviteLinkActive,
  updateTestReleaseRule,
} from '../auth/licensingStore';
import { FONT, SANS } from '../../data/discData';
import {
  Building2,
  Check,
  CheckCheck,
  Copy,
  Gift,
  Layers,
  Link2,
  Lock,
  Package,
  Play,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sliders,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';

interface AdminLicensingPanelProps {
  companies: Company[];
  onTestInviteUrl?: (inviteUrl: string) => void;
  initialSubTab?: SubTab;
  initialCompanyId?: string;
}

type SubTab = 'rules' | 'lead_packages' | 'company_plans' | 'free_links';

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const AdminLicensingPanel: React.FC<AdminLicensingPanelProps> = ({
  companies,
  onTestInviteUrl,
  initialSubTab,
  initialCompanyId,
}) => {
  const [subTab, setSubTab] = useState<SubTab>(initialSubTab || 'rules');
  const [rules, setRules] = useState<TestReleaseRule[]>(() => getTestReleaseRules());
  const [leadPackages, setLeadPackages] = useState<LeadPackage[]>(() => getLeadPackages());
  const [companyPlans, setCompanyPlans] = useState<CompanyPlan[]>(() => getCompanyPlans());
  const [ledgers, setLedgers] = useState<Record<string, CompanyQuotaLedger>>(() =>
    getAllCompanyLedgers()
  );
  const [inviteLinks, setInviteLinks] = useState<InviteLink[]>(() => getInviteLinks());

  // Filters for rules
  const [ruleSearch, setRuleSearch] = useState('');
  const [ruleDimension, setRuleDimension] = useState<string>('all');

  // Lead package builder modal/form
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgName, setPkgName] = useState('');
  const [pkgContentSummary, setPkgContentSummary] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgPrice, setPkgPrice] = useState('358');
  const [pkgPriceLabel, setPkgPriceLabel] = useState('');
  const [pkgPricingMode, setPkgPricingMode] = useState<LeadPackagePricingMode>('fixed');
  const [pkgSelectionRule, setPkgSelectionRule] = useState<LeadPackageSelectionRule>('fixed');
  const [pkgInstallmentCount, setPkgInstallmentCount] = useState('12');
  const [pkgCashDiscountPercent, setPkgCashDiscountPercent] = useState('0');
  const [pkgUnlimitedApps, setPkgUnlimitedApps] = useState(false);
  const [pkgIncludesBonus, setPkgIncludesBonus] = useState(false);
  const [pkgTestIds, setPkgTestIds] = useState<string[]>(['disc']);
  const [pkgHighlighted, setPkgHighlighted] = useState(false);

  // Company plan builder form
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planName, setPlanName] = useState('');
  const [planContentSummary, setPlanContentSummary] = useState('');
  const [planDesc, setPlanDesc] = useState('');
  const [planPrice, setPlanPrice] = useState('1997');
  const [planBillingCycle, setPlanBillingCycle] = useState<'anual' | 'mensal' | 'avulso'>('anual');
  const [planInstallmentCount, setPlanInstallmentCount] = useState('12');
  const [planCashDiscountPercent, setPlanCashDiscountPercent] = useState('0');
  const [planMonthlyPeopleLimit, setPlanMonthlyPeopleLimit] = useState('10');
  const [planUnlimitedPeople, setPlanUnlimitedPeople] = useState(false);
  const [planIncludesBonus, setPlanIncludesBonus] = useState(false);
  const [planQuotas, setPlanQuotas] = useState<Record<string, number>>({ disc: 10 });
  const [planHighlighted, setPlanHighlighted] = useState(false);

  // Direct company grant state
  const [grantCompanyId, setGrantCompanyId] = useState<string>(
    initialCompanyId || companies[0]?.id || ''
  );
  const [grantTestId, setGrantTestId] = useState<string>('disc');
  const [grantQty, setGrantQty] = useState<string>('20');
  const [grantFeedback, setGrantFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (initialCompanyId) {
      setGrantCompanyId(initialCompanyId);
    } else if (!grantCompanyId && companies[0]?.id) {
      setGrantCompanyId(companies[0].id);
    }
  }, [initialCompanyId, companies, grantCompanyId]);

  // Free link builder state
  const [freeLabel, setFreeLabel] = useState('');
  const [freeTestIds, setFreeTestIds] = useState<string[]>(['disc']);
  const [freeMaxUses, setFreeMaxUses] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedLinkId, setExpandedLinkId] = useState<string | null>(null);

  const syncAll = () => {
    setRules(getTestReleaseRules());
    setLeadPackages(getLeadPackages());
    setCompanyPlans(getCompanyPlans());
    setLedgers(getAllCompanyLedgers());
    setInviteLinks(getInviteLinks());
  };

  useEffect(() => {
    const handler = () => syncAll();
    window.addEventListener(LICENSING_EVENT, handler);
    return () => window.removeEventListener(LICENSING_EVENT, handler);
  }, []);

  useEffect(() => {
    if (!grantCompanyId && companies.length > 0) {
      setGrantCompanyId(companies[0].id);
    }
  }, [companies, grantCompanyId]);

  const adminFreeLinks = inviteLinks.filter((l) => l.type === 'admin_free');

  const filteredTestsForRules = AVAILABLE_TESTS.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(ruleSearch.toLowerCase()) ||
      t.shortName.toLowerCase().includes(ruleSearch.toLowerCase());
    const matchesDim = ruleDimension === 'all' || t.dimensionId === ruleDimension;
    return matchesSearch && matchesDim;
  });

  const handleOpenNewPkg = () => {
    setEditingPkgId(null);
    setPkgName('');
    setPkgContentSummary('');
    setPkgDesc('');
    setPkgPrice('358');
    setPkgPriceLabel('');
    setPkgPricingMode('fixed');
    setPkgSelectionRule('fixed');
    setPkgInstallmentCount('12');
    setPkgCashDiscountPercent('0');
    setPkgUnlimitedApps(false);
    setPkgIncludesBonus(false);
    setPkgTestIds(['disc']);
    setPkgHighlighted(false);
    setShowPkgForm(true);
  };

  const handleEditPkg = (pkg: LeadPackage) => {
    setEditingPkgId(pkg.id);
    setPkgName(pkg.name);
    setPkgContentSummary(pkg.contentSummary || '');
    setPkgDesc(pkg.description);
    setPkgPrice(String(pkg.price));
    setPkgPriceLabel(pkg.priceLabel || '');
    setPkgPricingMode(pkg.pricingMode || 'fixed');
    setPkgSelectionRule(pkg.selectionRule || 'fixed');
    setPkgInstallmentCount(pkg.installmentCount ? String(pkg.installmentCount) : '0');
    setPkgCashDiscountPercent(String(pkg.cashDiscountPercent ?? 0));
    setPkgUnlimitedApps(pkg.maxApplicationsPerTest === null);
    setPkgIncludesBonus(Boolean(pkg.includesBonusTests));
    setPkgTestIds([...pkg.testIds]);
    setPkgHighlighted(Boolean(pkg.highlighted));
    setShowPkgForm(true);
  };

  const handleSavePkg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim() || pkgTestIds.length === 0) return;
    const existing = editingPkgId ? leadPackages.find((p) => p.id === editingPkgId) : undefined;
    const derivedPriceLabel =
      pkgPricingMode === 'integral_single'
        ? pkgPriceLabel.trim() || 'Valor integral do teste'
        : pkgPricingMode === 'variable_discount_5'
        ? pkgPriceLabel.trim() || '10% de desconto a cada 5 testes'
        : undefined;

    const parsedInstallments = parseInt(pkgInstallmentCount, 10);
    const parsedCashDiscount = Math.min(95, Math.max(0, Number(pkgCashDiscountPercent) || 0));

    const pkg: LeadPackage = {
      id: editingPkgId || `pkg_${Date.now()}`,
      name: pkgName.trim(),
      contentSummary:
        pkgContentSummary.trim() ||
        `${pkgTestIds.length} ${pkgTestIds.length === 1 ? 'teste' : 'testes'} incluído(s)`,
      description:
        pkgDesc.trim() ||
        `Liberação automática de ${pkgTestIds.length} teste(s) no painel do participante.`,
      testIds: pkgTestIds,
      price: pkgPricingMode === 'fixed' ? Math.max(0, Number(pkgPrice) || 0) : 0,
      priceLabel: derivedPriceLabel,
      pricingMode: pkgPricingMode,
      selectionRule: pkgSelectionRule,
      installmentCount: parsedInstallments > 1 ? parsedInstallments : null,
      cashDiscountPercent: parsedCashDiscount,
      maxApplicationsPerTest: pkgUnlimitedApps ? null : 1,
      includesBonusTests: pkgIncludesBonus,
      footnote: existing?.footnote,
      active: existing ? existing.active : true,
      highlighted: pkgHighlighted,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    saveLeadPackage(pkg);
    setShowPkgForm(false);
    syncAll();
  };

  const handleOpenNewPlan = () => {
    setEditingPlanId(null);
    setPlanName('');
    setPlanContentSummary('');
    setPlanDesc('');
    setPlanPrice('1997');
    setPlanBillingCycle('anual');
    setPlanInstallmentCount('12');
    setPlanCashDiscountPercent('0');
    setPlanMonthlyPeopleLimit('10');
    setPlanUnlimitedPeople(false);
    setPlanIncludesBonus(false);
    setPlanQuotas({ disc: 10, bigfive: 10, ancoras: 10, ie: 10, temperamento: 10 });
    setPlanHighlighted(false);
    setShowPlanForm(true);
  };

  const handleEditPlan = (plan: CompanyPlan) => {
    setEditingPlanId(plan.id);
    setPlanName(plan.name);
    setPlanContentSummary(plan.contentSummary || '');
    setPlanDesc(plan.description);
    const isMensal = plan.billingCycle === 'mensal';
    const displayPrice = isMensal && plan.price > 1000 ? Math.round(plan.price / 12) : plan.price;
    setPlanPrice(String(displayPrice));
    setPlanBillingCycle(plan.billingCycle || 'anual');
    setPlanInstallmentCount(isMensal ? '12' : (plan.installmentCount ? String(plan.installmentCount) : '12'));
    setPlanCashDiscountPercent(String(plan.cashDiscountPercent ?? 0));
    const isUnlim = plan.monthlyPeopleLimit === null;
    setPlanUnlimitedPeople(isUnlim);
    setPlanMonthlyPeopleLimit(isUnlim ? '50' : String(plan.monthlyPeopleLimit ?? 10));
    setPlanIncludesBonus(Boolean(plan.includesBonusTests));
    setPlanQuotas({ ...plan.quotas });
    setPlanHighlighted(Boolean(plan.highlighted));
    setShowPlanForm(true);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedQuotas: Record<string, number> = {};
    Object.entries(planQuotas).forEach(([k, v]) => {
      if (v > 0) cleanedQuotas[k] = planUnlimitedPeople ? 9999 : v;
    });
    if (!planName.trim() || Object.keys(cleanedQuotas).length === 0) return;
    const existing = editingPlanId ? companyPlans.find((p) => p.id === editingPlanId) : undefined;
    const testCount = Object.keys(cleanedQuotas).length;
    const peopleLimit = planUnlimitedPeople
      ? null
      : Math.max(1, parseInt(planMonthlyPeopleLimit, 10) || 10);
    const rawPrice = Math.max(0, Number(planPrice) || 0);
    const finalPrice = planBillingCycle === 'mensal' ? rawPrice * 12 : rawPrice;
    const parsedInstallments = planBillingCycle === 'mensal' ? 12 : (parseInt(planInstallmentCount, 10) > 1 ? parseInt(planInstallmentCount, 10) : null);
    const parsedCashDiscount = Math.min(95, Math.max(0, Number(planCashDiscountPercent) || 0));

    const plan: CompanyPlan = {
      id: editingPlanId || `plan_${Date.now()}`,
      name: planName.trim(),
      contentSummary:
        planContentSummary.trim() ||
        `${testCount >= CORE_TESTS.length ? `Todos os ${CORE_TESTS.length} testes` : `${testCount} testes`}${
          planIncludesBonus ? ' + testes bônus' : ''
        }`,
      description: planDesc.trim() || 'Plano corporativo com créditos por teste.',
      price: finalPrice,
      billingCycle: planBillingCycle,
      installmentCount: parsedInstallments,
      cashDiscountPercent: parsedCashDiscount,
      monthlyPeopleLimit: peopleLimit,
      allowedTestCount: testCount,
      includesBonusTests: planIncludesBonus,
      quotas: cleanedQuotas,
      active: existing ? existing.active : true,
      highlighted: planHighlighted,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    saveCompanyPlan(plan);
    setShowPlanForm(false);
    syncAll();
  };

  const handleDirectCompanyGrant = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(grantQty, 10);
    if (!grantCompanyId || !grantTestId || !qty || qty <= 0) return;
    const compName = companies.find((c) => c.id === grantCompanyId)?.name || 'Empresa';
    const testDef = getTestDefinition(grantTestId);
    grantCompanyCustomCredits(
      grantCompanyId,
      { [grantTestId]: qty },
      `Liberação Admin: +${qty}x ${testDef?.shortName || grantTestId}`
    );
    setGrantFeedback(`+${qty} créditos de ${testDef?.shortName || grantTestId} liberados para ${compName}.`);
    setTimeout(() => setGrantFeedback(null), 4000);
    syncAll();
  };

  const handleApplyPlanToCompany = (plan: CompanyPlan) => {
    if (!grantCompanyId) return;
    const compName = companies.find((c) => c.id === grantCompanyId)?.name || 'Empresa';
    purchaseCompanyPlan(grantCompanyId, plan, true);
    setGrantFeedback(`Plano "${plan.name}" liberado automaticamente para ${compName}.`);
    setTimeout(() => setGrantFeedback(null), 4000);
    syncAll();
  };

  const handleCreateFreeLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (freeTestIds.length === 0) return;
    const maxUsesNum = freeMaxUses.trim() ? Math.max(1, parseInt(freeMaxUses, 10) || 1) : null;
    createAdminFreeInviteLink({
      label: freeLabel,
      testIds: freeTestIds,
      maxUses: maxUsesNum,
    });
    setFreeLabel('');
    setFreeMaxUses('');
    syncAll();
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // ignore
    }
  };

  const paidRulesCount = rules.filter((r) => r.enabled && r.accessMode === 'paid').length;
  const freeRulesCount = rules.filter((r) => r.enabled && r.accessMode === 'free').length;

  return (
    <div style={{ fontFamily: SANS }} className="space-y-6">
      {/* Cabeçalho da Central de Liberação */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#F26522] mb-1">
            Regras Comerciais & Liberação Automática
          </div>
          <h2 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Liberação de Testes, Pacotes & Planos
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Configure quais testes exigem compra, monte pacotes individuais (1, 2 ou mais testes) para leads, crie planos com cotas corporativas para empresas e gere links gratuitos com cadastro obrigatório.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 text-left">
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Exigem Compra
            </div>
            <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {paidRulesCount}
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Abertos Grátis
            </div>
            <div className="text-lg font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {freeRulesCount}
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pacotes Lead
            </div>
            <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {leadPackages.filter((p) => p.active).length}
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Links Gratuitos
            </div>
            <div className="text-lg font-extrabold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
              {adminFreeLinks.filter((l) => l.active).length}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navegação limpa */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit">
        <button
          type="button"
          onClick={() => setSubTab('rules')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            subTab === 'rules'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>1. Regras por Teste ({AVAILABLE_TESTS.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('lead_packages')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            subTab === 'lead_packages'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>2. Planos Individuais ({leadPackages.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('company_plans')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            subTab === 'company_plans'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>3. Planos Empresariais ({companyPlans.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('free_links')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            subTab === 'free_links'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Gift className="w-3.5 h-3.5" />
          <span>4. Links Gratuitos ({adminFreeLinks.length})</span>
        </button>
      </div>

      {/* ── SUB-ABA 1: REGRAS DE DISPONIBILIDADE POR TESTE ── */}
      {subTab === 'rules' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white">
                Disponibilidade e Regra de Compra por Instrumento
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Defina se cada teste está ativo na plataforma, se exige compra (pacote/avulso/plano) ou se fica aberto gratuitamente.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={ruleSearch}
                  onChange={(e) => setRuleSearch(e.target.value)}
                  placeholder="Filtrar teste..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={ruleDimension}
                onChange={(e) => setRuleDimension(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <option value="all">Todas as Dimensões</option>
                {ALL_DIMENSIONS_ORDER.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-5">Teste</th>
                  <th className="py-3 px-4">Dimensão</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Regra para Leads</th>
                  <th className="py-3 px-4">Preço Avulso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTestsForRules.map((test) => {
                  const rule = rules.find((r) => r.testId === test.id) || {
                    testId: test.id,
                    enabled: true,
                    accessMode: 'paid' as const,
                    standalonePrice: test.defaultPrice,
                  };

                  return (
                    <tr
                      key={test.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          {test.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                          {test.questionCount} questões · ~{test.estimatedMinutes} min
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {test.dimensionName}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            updateTestReleaseRule(test.id, { enabled: !rule.enabled })
                          }
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            rule.enabled
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {rule.enabled ? 'Ativo' : 'Desativado'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800/80">
                          <button
                            type="button"
                            onClick={() =>
                              updateTestReleaseRule(test.id, { accessMode: 'paid' })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                              rule.accessMode === 'paid'
                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <Lock className="w-3 h-3" />
                            <span>Exige Compra</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateTestReleaseRule(test.id, { accessMode: 'free' })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                              rule.accessMode === 'free'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Gratuito Aberto</span>
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400 text-[11px]">R$</span>
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={rule.standalonePrice}
                            onChange={(e) =>
                              updateTestReleaseRule(test.id, {
                                standalonePrice: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-20 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── SUB-ABA 2: PLANOS INDIVIDUAIS COMET ── */}
      {subTab === 'lead_packages' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
                Planos Individuais (Pessoa Física & Leads)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Catálogo oficial dos planos individuais COMET. Quando o cliente adquire um plano na loja pessoal, os testes incluídos são liberados automaticamente.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenNewPkg}
              className="px-4 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs shrink-0 w-fit whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Criar Plano Individual</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-5">Plano</th>
                    <th className="py-3.5 px-4">Conteúdo</th>
                    <th className="py-3.5 px-4 text-right">Valor</th>
                    <th className="py-3.5 px-4 text-right">Parcelamento</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {leadPackages.map((pkg) => {
                    const testNames =
                      pkg.selectionRule === 'single_choice'
                        ? '1 teste à escolha do participante'
                        : pkg.selectionRule === 'free_choice'
                        ? 'Escolha livre no catálogo (10% desc. a cada 5)'
                        : pkg.testIds.length >= CORE_TESTS.length
                        ? `Todos os ${CORE_TESTS.length} testes das 5 dimensões`
                        : pkg.testIds
                            .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase())
                            .join(' · ');

                    const isFixed = pkg.pricingMode === 'fixed' || !pkg.pricingMode;
                    const priceDisplay =
                      pkg.pricingMode === 'integral_single'
                        ? pkg.priceLabel || 'Valor integral do teste'
                        : pkg.pricingMode === 'variable_discount_5'
                        ? pkg.priceLabel || '10% de desconto a cada 5 testes'
                        : `${formatBRL(pkg.price)}${pkg.footnote ? '*' : ''}`;

                    const installment = isFixed
                      ? calculateInstallmentValue(pkg.price, pkg.installmentCount)
                      : null;
                    const cashInfo = calculateCashDiscountPrice(pkg.price, pkg.cashDiscountPercent);

                    return (
                      <tr
                        key={pkg.id}
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                          !pkg.active ? 'opacity-60' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5 align-top">
                          <div className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{pkg.name}</span>
                            {pkg.highlighted && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F26522]">
                                · Destaque
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                            {pkg.maxApplicationsPerTest === null
                              ? 'Aplicações ilimitadas'
                              : '1 aplicação por teste'}
                            {pkg.includesBonusTests ? ' · + Testes bônus' : ''}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top max-w-xs">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {pkg.contentSummary || pkg.description}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {testNames}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                          <div
                            className={`font-black font-mono tabular-nums ${
                              isFixed
                                ? 'text-sm text-[#F26522]'
                                : 'text-xs text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {priceDisplay}
                          </div>
                          {cashInfo.discountPercent > 0 && (
                            <div className="text-[11px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                              {isFixed
                                ? `À vista (-${cashInfo.discountPercent}%): ${formatBRL(cashInfo.cashPrice)}`
                                : `À vista: -${cashInfo.discountPercent}%`}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                          <div className="text-xs font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200">
                            {installment
                              ? `${installment.count}x de ${formatBRL(installment.installmentValue)}`
                              : '—'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <button
                            type="button"
                            onClick={() => saveLeadPackage({ ...pkg, active: !pkg.active })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
                              pkg.active
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {pkg.active ? 'Ativo' : 'Pausado'}
                          </button>
                        </td>

                        <td className="py-3.5 px-5 align-top text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditPkg(pkg)}
                              className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLeadPackage(pkg.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              title="Excluir plano"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {leadPackages.some((p) => p.footnote) && (
              <div className="px-5 py-3 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                {leadPackages
                  .filter((p) => p.footnote)
                  .map((p) => (
                    <div key={p.id}>{p.footnote}</div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SUB-ABA 3: PLANOS EMPRESARIAIS ── */}
      {subTab === 'company_plans' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
                Planos Empresariais — Planos Anuais & Corporativos
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Planos anuais com parcelamento em até 12x, limite mensal de pessoas e opção de desconto à vista. Ao aplicar à empresa selecionada ou contratar no painel Empresa, os créditos são ativados automaticamente.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <select
                value={grantCompanyId}
                onChange={(e) => setGrantCompanyId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                title="Empresa alvo para aplicar plano rapidamente"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    Empresa: {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleOpenNewPlan}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Plano Empresa</span>
              </button>
            </div>
          </div>

          {grantFeedback && (
            <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              {grantFeedback}
            </div>
          )}

          {/* Tabela Oficial dos Planos Empresariais */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-5">Plano</th>
                    <th className="py-3.5 px-4">Conteúdo</th>
                    <th className="py-3.5 px-4">Limite mensal</th>
                    <th className="py-3.5 px-4 text-right">Valor anual</th>
                    <th className="py-3.5 px-4 text-right">Parcelamento</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {companyPlans.map((plan) => {
                    const testCount = Object.keys(plan.quotas).length;
                    const limitLabel =
                      plan.monthlyPeopleLimit === null
                        ? '∞'
                        : plan.monthlyPeopleLimit
                        ? `${plan.monthlyPeopleLimit} pessoas`
                        : `${Math.max(...Object.values(plan.quotas), 0)} créditos`;
                    const installment = calculateInstallmentValue(plan.price, plan.installmentCount);
                    const cashInfo = calculateCashDiscountPrice(plan.price, plan.cashDiscountPercent);

                    return (
                      <tr
                        key={plan.id}
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                          !plan.active ? 'opacity-60' : ''
                        }`}
                      >
                        <td className="py-4 px-5 align-top">
                          <div className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{plan.name}</span>
                            {plan.highlighted && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                · Recomendado
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 max-w-md">
                            {plan.description}
                          </div>
                        </td>

                        <td className="py-4 px-4 align-top">
                          <div className="font-bold text-slate-800 dark:text-slate-200">
                            {plan.contentSummary || `${testCount} teste(s)`}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {testCount >= CORE_TESTS.length
                              ? (plan.includesBonusTests ? `Catálogo completo (${CORE_TESTS.length} + Bônus)` : `Catálogo completo (${CORE_TESTS.length} testes)`)
                              : Object.keys(plan.quotas)
                                  .slice(0, 5)
                                  .map((tId) => getTestDefinition(tId)?.shortName || tId)
                                  .join(' · ') + (testCount > 5 ? ` +${testCount - 5}` : '')}
                          </div>
                        </td>

                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <span
                            className={`font-mono tabular-nums font-extrabold text-xs ${
                              plan.monthlyPeopleLimit === null
                                ? 'text-indigo-600 dark:text-indigo-400'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {limitLabel}
                          </span>
                        </td>

                        <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                          <div className="text-sm font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                            {formatBRL(plan.price)}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {plan.billingCycle === 'mensal'
                              ? 'assinatura mensal'
                              : plan.billingCycle === 'avulso'
                              ? 'pagamento único'
                              : 'plano anual'}
                          </div>
                          {cashInfo.discountPercent > 0 && (
                            <div className="text-[11px] font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                              À vista (-{cashInfo.discountPercent}%): {formatBRL(cashInfo.cashPrice)}
                            </div>
                          )}
                        </td>

                        <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                          <div className="text-xs font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200">
                            {installment
                              ? `${installment.count}x de ${formatBRL(installment.installmentValue)}`
                              : '—'}
                          </div>
                        </td>

                        <td className="py-4 px-4 align-top">
                          <button
                            type="button"
                            onClick={() => saveCompanyPlan({ ...plan, active: !plan.active })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
                              plan.active
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {plan.active ? 'Ativo' : 'Pausado'}
                          </button>
                        </td>

                        <td className="py-4 px-5 align-top text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleApplyPlanToCompany(plan)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                              title="Creditar este plano na empresa selecionada"
                            >
                              Aplicar à Empresa
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditPlan(plan)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCompanyPlan(plan.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                              title="Excluir plano"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Liberação Direta & Saldo Atual das Empresas */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h4 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white">
                  Saldo de Créditos & Liberação Direta para Empresas
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Selecione uma empresa para liberar quantidades avulsas de testes ou acompanhar o consumo por colaboradores.
                </p>
              </div>
            </div>

            <form onSubmit={handleDirectCompanyGrant} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Empresa
                </label>
                <select
                  value={grantCompanyId}
                  onChange={(e) => setGrantCompanyId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Teste
                </label>
                <select
                  value={grantTestId}
                  onChange={(e) => setGrantTestId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                >
                  {AVAILABLE_TESTS.map((t) => (
                    <option key={t.id} value={t.id} title={t.name}>
                      {t.shortName} ({t.dimensionName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Quantidade de Créditos
                </label>
                <input
                  type="number"
                  min={1}
                  value={grantQty}
                  onChange={(e) => setGrantQty(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs hover:opacity-90 transition-opacity cursor-pointer"
              >
                + Liberar Créditos
              </button>
            </form>

            {/* Tabela de Saldos por Empresa */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {companies.map((comp) => {
                const ledger = ledgers[comp.id];
                const entries = ledger ? Object.entries(ledger.allocated) : [];
                const unlimitedSet = new Set(ledger?.unlimitedTests || []);

                return (
                  <div
                    key={comp.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {comp.name}
                        </div>
                        {ledger?.activePlanName && (
                          <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                            {ledger.activePlanName}
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">{comp.accessCode}</span>
                    </div>

                    {entries.length === 0 ? (
                      <div className="text-[11px] text-slate-400 py-2">
                        Nenhum crédito contratado ainda.
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {entries.map(([tId, total]) => {
                          const used = ledger.used[tId] || 0;
                          const isUnlim = unlimitedSet.has(tId);
                          const rem = Math.max(0, total - used);
                          const def = getTestDefinition(tId);
                          return (
                            <div
                              key={tId}
                              className="flex items-center justify-between text-[11px]"
                            >
                              <span className="text-slate-600 dark:text-slate-300 truncate" title={def?.name || tId}>
                                {def?.shortName || tId}
                              </span>
                              <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                                {isUnlim ? (
                                  <span className="text-base leading-none text-indigo-600 dark:text-indigo-400" title="Ilimitado">
                                    ∞
                                  </span>
                                ) : (
                                  `${rem}/${total} disp.`
                                )}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── SUB-ABA 4: GERADOR DE LINKS GRATUITOS (ADMIN) ── */}
      {subTab === 'free_links' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateFreeLink}
            className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5"
          >
            <div>
              <h3 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white">
                Gerar Link Gratuito com Cadastro Obrigatório
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Escolha 1 ou mais testes para liberar gratuitamente. Ao acessar o link, a pessoa realiza seu cadastro individual completo e recebe o(s) teste(s) desbloqueado(s) imediatamente.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Nome da Campanha / Link (Opcional)
                </label>
                <input
                  type="text"
                  value={freeLabel}
                  onChange={(e) => setFreeLabel(e.target.value)}
                  placeholder="Ex: Imersão Liderança Novembro — DISC Grátis"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Limite de Usos (Vazio = Ilimitado)
                </label>
                <input
                  type="number"
                  min={1}
                  value={freeMaxUses}
                  onChange={(e) => setFreeMaxUses(e.target.value)}
                  placeholder="Ilimitado"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Testes Liberados Gratuitamente por este Link ({freeTestIds.length} selecionado{freeTestIds.length === 1 ? '' : 's'})
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setFreeTestIds(AVAILABLE_TESTS.map((t) => t.id))}
                    className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Selecionar todos
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={() => setFreeTestIds(['disc'])}
                    className="font-bold text-slate-500 hover:underline cursor-pointer"
                  >
                    Apenas DISC
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                {AVAILABLE_TESTS.map((t) => {
                  const selected = freeTestIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setFreeTestIds((prev) =>
                          prev.includes(t.id)
                            ? prev.filter((id) => id !== t.id)
                            : [...prev, t.id]
                        )
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                        selected
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-950 dark:text-indigo-100'
                          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-sm flex items-center justify-center shrink-0 border ${
                          selected
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate" title={t.name}>{t.shortName}</div>
                        <div className="text-[10px] text-slate-400 truncate">{t.dimensionName}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={freeTestIds.length === 0}
                className="px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-40 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Link2 className="w-4 h-4" />
                <span>Gerar Link Gratuito</span>
              </button>
            </div>
          </form>

          {/* Links Gratuitos Gerados */}
          <div className="space-y-3">
            {adminFreeLinks.map((link) => {
              const url = buildInviteUrl(link);
              const isCopied = copiedId === link.id;
              const isExpanded = expandedLinkId === link.id;
              const testSummary = link.testIds
                .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase())
                .join(' · ');

              return (
                <div
                  key={link.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                          {link.label}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {link.token}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            link.active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          · {link.active ? 'Ativo' : 'Pausado'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Testes liberados: <strong className="text-slate-800 dark:text-slate-200">{testSummary}</strong> ·{' '}
                        <span className="font-mono tabular-nums">
                          {link.usedCount}
                          {link.maxUses !== null ? ` / ${link.maxUses}` : ''} cadastro(s)
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(url, link.id)}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar Link</span>
                          </>
                        )}
                      </button>

                      <a
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                          `Olá! Segue seu convite gratuito para realizar a avaliação (${testSummary}) na plataforma COMET. Basta acessar e completar seu cadastro: ${url}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      {onTestInviteUrl && (
                        <button
                          type="button"
                          onClick={() => onTestInviteUrl(url)}
                          className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          title="Simular a abertura deste link como um novo usuário"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Testar Cadastro</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleInviteLinkActive(link.id)}
                        className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer"
                      >
                        {link.active ? 'Pausar' : 'Reativar'}
                      </button>

                      {link.redeemedUsers.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedLinkId(isExpanded ? null : link.id)}
                          className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Cadastros ({link.redeemedUsers.length})</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteInviteLink(link.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        title="Excluir link"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate">
                    {url}
                  </div>

                  {isExpanded && link.redeemedUsers.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Pessoas cadastradas por este link
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {link.redeemedUsers.map((ru, i) => (
                          <div
                            key={`${ru.userId}_${i}`}
                            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-xs flex items-center justify-between"
                          >
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white">{ru.name}</div>
                              <div className="text-[11px] text-slate-500">{ru.email}</div>
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                              {new Date(ru.redeemedAt).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── MODAL CRIAR / EDITAR PLANO INDIVIDUAL ── */}
      {showPkgForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 style={{ fontFamily: FONT }} className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingPkgId ? 'Editar Plano Individual' : 'Novo Plano Individual COMET'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPkgForm(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePkg} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Nome do Plano *
                  </label>
                  <input
                    type="text"
                    required
                    value={pkgName}
                    onChange={(e) => setPkgName(e.target.value)}
                    placeholder="Ex: COMET Conduct"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Modo de Preço
                  </label>
                  <select
                    value={pkgPricingMode}
                    onChange={(e) => setPkgPricingMode(e.target.value as LeadPackagePricingMode)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    <option value="fixed">Valor Fixo (R$)</option>
                    <option value="integral_single">Valor integral do teste</option>
                    <option value="variable_discount_5">Variável (10% desc. / 5 testes)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Conteúdo (Resumo na Tabela)
                  </label>
                  <input
                    type="text"
                    value={pkgContentSummary}
                    onChange={(e) => setPkgContentSummary(e.target.value)}
                    placeholder="Ex: Todos os 4 testes de Comportamento"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                {pkgPricingMode === 'fixed' ? (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                      Valor (R$) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={pkgPrice}
                      onChange={(e) => setPkgPrice(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                      Rótulo de Valor
                    </label>
                    <input
                      type="text"
                      value={pkgPriceLabel}
                      onChange={(e) => setPkgPriceLabel(e.target.value)}
                      placeholder={
                        pkgPricingMode === 'integral_single'
                          ? 'Valor integral do teste'
                          : 'Variável'
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Descrição Comercial
                </label>
                <input
                  type="text"
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  placeholder="Descreva os benefícios e regras do plano..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              {/* Condições de Pagamento: Parcelamento e Desconto à Vista (%) */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Condições de Pagamento (Parcelamento & Desconto à Vista)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Parcelamento (Nº de parcelas, 0 = sem)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={24}
                      value={pkgInstallmentCount}
                      onChange={(e) => setPkgInstallmentCount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Desconto à vista (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={95}
                      step={0.5}
                      value={pkgCashDiscountPercent}
                      onChange={(e) => setPkgCashDiscountPercent(e.target.value)}
                      placeholder="Ex: 10"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                {pkgPricingMode === 'fixed' && (() => {
                  const numPrice = Math.max(0, Number(pkgPrice) || 0);
                  const inst = calculateInstallmentValue(numPrice, parseInt(pkgInstallmentCount, 10));
                  const cash = calculateCashDiscountPrice(numPrice, Number(pkgCashDiscountPercent));
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] font-mono tabular-nums">
                      <span className="text-slate-600 dark:text-slate-300">
                        Parcelamento:{' '}
                        <strong className="text-slate-900 dark:text-white">
                          {inst ? `${inst.count}x de ${formatBRL(inst.installmentValue)}` : '—'}
                        </strong>
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        À vista {cash.discountPercent > 0 ? `(-${cash.discountPercent}%)` : '(sem desc.)'}:{' '}
                        <strong>{formatBRL(cash.cashPrice)}</strong>
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pkgUnlimitedApps}
                    onChange={(e) => setPkgUnlimitedApps(e.target.checked)}
                  />
                  <span>Aplicações ilimitadas por teste</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pkgIncludesBonus}
                    onChange={(e) => setPkgIncludesBonus(e.target.checked)}
                  />
                  <span>Inclui testes bônus</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={pkgHighlighted}
                    onChange={(e) => setPkgHighlighted(e.target.checked)}
                  />
                  <span>Destacar plano como recomendado na loja do participante</span>
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Testes Base ({pkgTestIds.length} selecionado{pkgTestIds.length === 1 ? '' : 's'}) *
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPkgTestIds(AVAILABLE_TESTS.map((t) => t.id))}
                      className="font-bold text-indigo-600 dark:text-indigo-400 cursor-pointer"
                    >
                      Todos ({AVAILABLE_TESTS.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPkgTestIds([])}
                      className="font-bold text-slate-400 cursor-pointer"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {AVAILABLE_TESTS.map((t) => {
                    const checked = pkgTestIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setPkgTestIds((prev) =>
                            prev.includes(t.id)
                              ? prev.filter((id) => id !== t.id)
                              : [...prev, t.id]
                          )
                        }
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer ${
                          checked
                            ? 'bg-orange-50 dark:bg-orange-950/40 border-[#F26522] text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-sm flex items-center justify-center border shrink-0 ${
                            checked
                              ? 'bg-[#F26522] border-[#F26522] text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate" title={t.name}>{t.shortName}</div>
                          <div className="text-[10px] text-slate-400 truncate">{t.dimensionName}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPkgForm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!pkgName.trim() || pkgTestIds.length === 0}
                  className="px-5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
                >
                  Salvar Plano Individual
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL CRIAR / EDITAR PLANO EMPRESARIAL ── */}
      {showPlanForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 style={{ fontFamily: FONT }} className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingPlanId ? 'Editar Plano Empresarial' : 'Novo Plano Empresarial'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPlanForm(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Nome do Plano *
                  </label>
                  <input
                    type="text"
                    required
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="Ex: COMET Professional"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Cobrança
                  </label>
                  <select
                    value={planBillingCycle}
                    onChange={(e) => {
                      const newCycle = e.target.value as 'anual' | 'mensal' | 'avulso';
                      setPlanBillingCycle(newCycle);
                      if (newCycle === 'mensal') {
                        setPlanInstallmentCount('12');
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    <option value="anual">Anual</option>
                    <option value="mensal">Mensal</option>
                    <option value="avulso">Avulso</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    {planBillingCycle === 'anual'
                      ? 'Valor Anual (R$) *'
                      : planBillingCycle === 'mensal'
                      ? 'Valor Mensal (R$) *'
                      : 'Valor (R$) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                  />
                  {planBillingCycle === 'mensal' && (
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                      ℹ️ Valor anual automático: {(Number(planPrice || 0) * 12).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} (12x de {Number(planPrice || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}).
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Conteúdo (Ex: 5 testes / Todos os 25 testes + bônus)
                  </label>
                  <input
                    type="text"
                    value={planContentSummary}
                    onChange={(e) => setPlanContentSummary(e.target.value)}
                    placeholder="Ex: 5 testes"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Limite Mensal (Pessoas)
                  </label>
                  <input
                    type={planUnlimitedPeople ? 'text' : 'number'}
                    min={1}
                    disabled={planUnlimitedPeople}
                    value={planUnlimitedPeople ? '∞' : planMonthlyPeopleLimit}
                    onChange={(e) => setPlanMonthlyPeopleLimit(e.target.value)}
                    placeholder={planUnlimitedPeople ? '∞' : '10'}
                    className={`w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white ${
                      planUnlimitedPeople ? 'text-center text-base leading-none text-emerald-600 dark:text-emerald-400 opacity-90' : 'disabled:opacity-50'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Descrição
                </label>
                <input
                  type="text"
                  value={planDesc}
                  onChange={(e) => setPlanDesc(e.target.value)}
                  placeholder="Plano anual corporativo..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              {/* Condições de Pagamento: Parcelamento e Desconto à Vista (%) */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Condições de Pagamento (Parcelamento & Desconto à Vista)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Parcelamento (Nº de parcelas, 0 = sem)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={24}
                      value={planInstallmentCount}
                      onChange={(e) => setPlanInstallmentCount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Desconto à vista (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={95}
                      step={0.5}
                      value={planCashDiscountPercent}
                      onChange={(e) => setPlanCashDiscountPercent(e.target.value)}
                      placeholder="Ex: 10"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                {(() => {
                  const numPrice = Math.max(0, Number(planPrice) || 0);
                  const inst = calculateInstallmentValue(numPrice, parseInt(planInstallmentCount, 10));
                  const cash = calculateCashDiscountPrice(numPrice, Number(planCashDiscountPercent));
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] font-mono tabular-nums">
                      <span className="text-slate-600 dark:text-slate-300">
                        Parcelamento:{' '}
                        <strong className="text-slate-900 dark:text-white">
                          {inst ? `${inst.count}x de ${formatBRL(inst.installmentValue)}` : '—'}
                        </strong>
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        À vista {cash.discountPercent > 0 ? `(-${cash.discountPercent}%)` : '(sem desc.)'}:{' '}
                        <strong>{formatBRL(cash.cashPrice)}</strong>
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planUnlimitedPeople}
                    onChange={(e) => {
                      const isChecked = e.target.checked;
                      setPlanUnlimitedPeople(isChecked);
                      const fallbackQty = Math.max(1, parseInt(planMonthlyPeopleLimit, 10) || 10);
                      setPlanQuotas((prev) => {
                        const next: Record<string, number> = {};
                        Object.entries(prev).forEach(([k, v]) => {
                          if (v > 0) {
                            next[k] = isChecked ? 9999 : (v >= 9999 ? fallbackQty : v);
                          }
                        });
                        return next;
                      });
                    }}
                  />
                  <span>Limite mensal ilimitado de pessoas</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planIncludesBonus}
                    onChange={(e) => setPlanIncludesBonus(e.target.checked)}
                  />
                  <span>Inclui testes bônus</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planHighlighted}
                    onChange={(e) => setPlanHighlighted(e.target.checked)}
                  />
                  <span>Destacar plano</span>
                </label>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Testes e Créditos Mensais por Instrumento
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        const qty = planUnlimitedPeople
                          ? 9999
                          : Math.max(1, parseInt(planMonthlyPeopleLimit, 10) || 10);
                        const next: Record<string, number> = {};
                        (planIncludesBonus ? AVAILABLE_TESTS : CORE_TESTS).forEach((t) => {
                          next[t.id] = qty;
                        });
                        setPlanQuotas(next);
                      }}
                      className="font-bold text-emerald-600 dark:text-emerald-400 cursor-pointer"
                    >
                      {planIncludesBonus ? `Aplicar limite a todos (${AVAILABLE_TESTS.length} testes)` : `Aplicar limite aos ${CORE_TESTS.length} testes core`}
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => setPlanQuotas({})}
                      className="font-bold text-slate-400 cursor-pointer"
                    >
                      Zerar
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {AVAILABLE_TESTS.map((t) => {
                    const qty = planQuotas[t.id] || 0;
                    const isIncluded = qty > 0;
                    return (
                      <div
                        key={t.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                          isIncluded
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate" title={t.name}>
                            {t.shortName}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{t.dimensionName}</div>
                        </div>

                        {planUnlimitedPeople ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPlanQuotas((prev) => ({
                                ...prev,
                                [t.id]: isIncluded ? 0 : 9999,
                              }))
                            }
                            title={isIncluded ? 'Ilimitado (clique para remover)' : 'Clique para incluir como ilimitado'}
                            className={`w-20 py-1 px-2.5 rounded-lg border text-center font-mono font-black transition-colors cursor-pointer shrink-0 ${
                              isIncluded
                                ? 'bg-emerald-600/10 dark:bg-emerald-500/20 border-emerald-400 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300 text-base leading-none'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400 text-xs'
                            }`}
                          >
                            {isIncluded ? '∞' : '—'}
                          </button>
                        ) : (
                          <input
                            type="number"
                            min={0}
                            step={5}
                            value={qty}
                            onChange={(e) =>
                              setPlanQuotas((prev) => ({
                                ...prev,
                                [t.id]: Math.max(0, parseInt(e.target.value, 10) || 0),
                              }))
                            }
                            className="w-20 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono tabular-nums font-bold text-right text-slate-900 dark:text-white shrink-0"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPlanForm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                >
                  Salvar Plano Empresarial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
