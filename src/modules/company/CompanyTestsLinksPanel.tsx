import React, { useEffect, useState } from 'react';
import {
  Company,
  CompanyPlan,
  CompanyQuotaLedger,
  InviteLink,
  TestReleaseRule,
} from '../../types/auth';
import { ALL_DIMENSIONS_ORDER, AVAILABLE_TESTS, CORE_TESTS, getTestDefinition } from '../tests/registry';
import {
  buildInviteUrl,
  calculateCashDiscountPrice,
  calculateInstallmentValue,
  createCompanyTestInviteLink,
  getCompanyPlans,
  getCompanyQuotaLedger,
  getCompanyTestBalance,
  getInviteLinks,
  getTestReleaseRules,
  LICENSING_EVENT,
  purchaseCompanyPlan,
} from '../auth/licensingStore';
import { FONT, SANS } from '../../data/discData';
import {
  Building2,
  CheckCheck,
  Clock,
  Copy,
  CreditCard,
  Link2,
  PackageCheck,
  Play,
  Send,
  ShoppingBag,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';

interface CompanyTestsLinksPanelProps {
  company: Company;
  onTestInviteUrl?: (inviteUrl: string) => void;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const CompanyTestsLinksPanel: React.FC<CompanyTestsLinksPanelProps> = ({
  company,
  onTestInviteUrl,
}) => {
  const [rules, setRules] = useState<TestReleaseRule[]>(() => getTestReleaseRules());
  const [plans, setPlans] = useState<CompanyPlan[]>(() => getCompanyPlans());
  const [ledger, setLedger] = useState<CompanyQuotaLedger>(() =>
    getCompanyQuotaLedger(company.id)
  );
  const [inviteLinks, setInviteLinks] = useState<InviteLink[]>(() => getInviteLinks());

  const [selectedDimension, setSelectedDimension] = useState<string>('all');
  const [viewSection, setViewSection] = useState<'tests' | 'plans'>('tests');
  const [copiedTestId, setCopiedTestId] = useState<string | null>(null);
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
    return () => window.removeEventListener(LICENSING_EVENT, handler);
  }, [company.id]);

  const activeTests = AVAILABLE_TESTS.filter((t) => {
    const rule = rules.find((r) => r.testId === t.id);
    return rule ? rule.enabled : t.status === 'active';
  });

  const filteredTests = activeTests.filter(
    (t) => selectedDimension === 'all' || t.dimensionId === selectedDimension
  );

  const activePlans = plans.filter((p) => p.active);

  const hasUnlimitedTests = Boolean(ledger.unlimitedTests && ledger.unlimitedTests.length > 0);
  const totalAllocated = Object.values(ledger.allocated).reduce((acc, v) => acc + (v || 0), 0);
  const totalUsed = Object.values(ledger.used).reduce((acc, v) => acc + (v || 0), 0);
  const totalRemaining = Math.max(0, totalAllocated - totalUsed);

  const getExistingCompanyLink = (testId: string): InviteLink | undefined =>
    inviteLinks.find(
      (l) =>
        l.type === 'company' &&
        l.companyId === company.id &&
        l.active &&
        l.testIds.length === 1 &&
        l.testIds[0] === testId
    );

  const handleGenerateAndCopy = async (testId: string, testName: string) => {
    const link = createCompanyTestInviteLink({
      companyId: company.id,
      companyName: company.name,
      testId,
      label: `${company.name} — ${testName}`,
    });
    const url = buildInviteUrl(link);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    setCopiedTestId(testId);
    setTimeout(() => setCopiedTestId(null), 2400);
    syncAll();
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
      {/* Banner Superior: Visão de Créditos & Cadastro Obrigatório */}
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
            Diferente do painel individual, aqui a empresa gera e copia links exclusivos de cada teste para enviar aos colaboradores. Ao abrir o link, <strong>cada colaborador realiza seu cadastro individual</strong> antes de executar o teste.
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

      {/* ── SEÇÃO 1: GRADE DE TESTES PARA GERAR LINKS ── */}
      {viewSection === 'tests' && (
        <div className="space-y-5">
          {/* Filtro por Dimensão */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDimension('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedDimension === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                Todas as Dimensões ({activeTests.length})
              </button>
              {ALL_DIMENSIONS_ORDER.filter((dim) =>
                activeTests.some((t) => t.dimensionId === dim.id)
              ).map((dim) => (
                <button
                  key={dim.id}
                  type="button"
                  onClick={() => setSelectedDimension(dim.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedDimension === dim.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {dim.name}
                </button>
              ))}
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Cadastro individual obrigatório em todos os links</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTests.map((test) => {
              const balance = getCompanyTestBalance(company.id, test.id);
              const hasCredit = balance.remaining > 0;
              const existingLink = getExistingCompanyLink(test.id);
              const linkUrl = existingLink ? buildInviteUrl(existingLink) : null;
              const isCopied = copiedTestId === test.id;

              return (
                <div
                  key={test.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-all ${
                    hasCredit
                      ? 'border-slate-200 dark:border-slate-800 shadow-2xs'
                      : 'border-slate-200/70 dark:border-slate-800/70 opacity-90'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {test.dimensionName} · {test.questionCount} questões
                        </div>
                        <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-snug mt-0.5">
                          {test.name}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`font-mono tabular-nums font-black ${
                            balance.isUnlimited ? 'text-lg leading-none' : 'text-xs'
                          } ${
                            hasCredit
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {balance.isUnlimited
                            ? '∞'
                            : `${balance.remaining}/${balance.allocated}`}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {balance.isUnlimited ? 'ilimitado' : 'disponíveis'}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {test.description}
                    </p>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
                      <Clock className="w-3 h-3" />
                      <span>~{test.estimatedMinutes} min</span>
                      <span>·</span>
                      <span>{balance.used} realizado(s)</span>
                    </div>

                    {linkUrl && (
                      <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 font-mono text-[10px] text-slate-500 dark:text-slate-300 truncate">
                        {linkUrl}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    {hasCredit ? (
                      <>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleGenerateAndCopy(test.id, test.shortName)}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                          >
                            {isCopied ? (
                              <>
                                <CheckCheck className="w-3.5 h-3.5" />
                                <span>Link Copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>{existingLink ? 'Copiar Link' : 'Gerar & Copiar Link'}</span>
                              </>
                            )}
                          </button>

                          {linkUrl && (
                            <a
                              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                                `Olá! A ${company.name} convidou você para realizar a avaliação "${test.shortName}". Acesse o link e faça seu cadastro individual: ${linkUrl}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                              title="Enviar link via WhatsApp"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        {onTestInviteUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              const link = createCompanyTestInviteLink({
                                companyId: company.id,
                                companyName: company.name,
                                testId: test.id,
                                label: `${company.name} — ${test.shortName}`,
                              });
                              onTestInviteUrl(buildInviteUrl(link));
                            }}
                            className="w-full py-1.5 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>Abrir Link (Testar Cadastro do Colaborador)</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setViewSection('plans')}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Adquirir Plano com {test.shortName}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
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
