import React, { useEffect, useState } from 'react';
import { AuthUser, LeadPackage, TestReleaseRule } from '../../types/auth';
import { AVAILABLE_TESTS, CORE_TESTS, DIMENSIONS_ORDER, getTestDefinition } from '../tests/registry';
import {
  calculateCashDiscountPrice,
  calculateCometSelectionPricing,
  calculateInstallmentValue,
  getEffectiveStandalonePrice,
  getLeadPackages,
  getRuleForTest,
  getUserEntitlements,
  isTestUnlockedForUser,
  LICENSING_EVENT,
  normalizeTestId,
  purchaseLeadPackageForUser,
  purchaseStandaloneTestForUser,
} from '../auth/licensingStore';
import { FONT, SANS } from '../../data/discData';
import {
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  Package,
  Play,
  ShoppingBag,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';

interface PersonalStoreModalProps {
  currentUser: AuthUser;
  highlightTestId?: string | null;
  onClose: () => void;
  onStartUnlockedTest?: (testId: string) => void;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const PersonalStoreModal: React.FC<PersonalStoreModalProps> = ({
  currentUser,
  highlightTestId,
  onClose,
  onStartUnlockedTest,
}) => {
  const [packages, setPackages] = useState<LeadPackage[]>(() =>
    getLeadPackages().filter((p) => p.active)
  );
  const [unlockedIds, setUnlockedIds] = useState<string[]>(
    () => getUserEntitlements(currentUser).unlockedTestIds
  );
  const [justUnlockedMsg, setJustUnlockedMsg] = useState<string | null>(null);
  const [purchasedTestReady, setPurchasedTestReady] = useState<string | null>(null);

  // Configurator modal state for COMET One / COMET FIVE / COMET Selection
  const [configuringPkg, setConfiguringPkg] = useState<LeadPackage | null>(null);
  const [customTestIds, setCustomTestIds] = useState<string[]>([]);
  const [configPaymentMode, setConfigPaymentMode] = useState<'installment' | 'cash'>('installment');
  const [cardPayCashMap, setCardPayCashMap] = useState<Record<string, boolean>>({});

  const normHighlight = highlightTestId ? normalizeTestId(highlightTestId) : null;
  const highlightedDef = normHighlight ? getTestDefinition(normHighlight) : undefined;
  const highlightedRule: TestReleaseRule | undefined = normHighlight
    ? getRuleForTest(normHighlight)
    : undefined;

  const sync = () => {
    setPackages(getLeadPackages().filter((p) => p.active));
    setUnlockedIds(getUserEntitlements(currentUser).unlockedTestIds);
  };

  useEffect(() => {
    const handler = () => sync();
    window.addEventListener(LICENSING_EVENT, handler);
    return () => window.removeEventListener(LICENSING_EVENT, handler);
  }, [currentUser.id, currentUser.email]);

  const handleOpenConfigure = (pkg: LeadPackage) => {
    setConfiguringPkg(pkg);
    setConfigPaymentMode('installment');
    if (pkg.selectionRule === 'single_choice') {
      setCustomTestIds([normHighlight || pkg.testIds[0] || 'disc']);
    } else if (pkg.selectionRule === 'five_one_per_area') {
      const defaults = DIMENSIONS_ORDER.map((dim) => {
        if (normHighlight) {
          const hDef = getTestDefinition(normHighlight);
          if (hDef?.dimensionId === dim.id) return normHighlight;
        }
        const matchFromPkg = pkg.testIds.find(
          (id) => getTestDefinition(id)?.dimensionId === dim.id
        );
        return (
          matchFromPkg ||
          AVAILABLE_TESTS.find((t) => t.dimensionId === dim.id)?.id ||
          'disc'
        );
      });
      setCustomTestIds(defaults);
    } else {
      const initial = normHighlight
        ? Array.from(new Set([normHighlight, ...pkg.testIds])).slice(0, 5)
        : [...pkg.testIds];
      setCustomTestIds(initial);
    }
  };

  const handleBuyPackage = (
    pkg: LeadPackage,
    overrideTestIds?: string[],
    overridePrice?: number
  ) => {
    purchaseLeadPackageForUser(currentUser, pkg, { overrideTestIds, overridePrice });
    const finalIds = overrideTestIds || pkg.testIds;
    setJustUnlockedMsg(
      `Plano "${pkg.name}" adquirido! ${finalIds.length} teste(s) liberado(s) automaticamente na sua conta.`
    );
    if (normHighlight && finalIds.map(normalizeTestId).includes(normHighlight)) {
      setPurchasedTestReady(normHighlight);
    } else if (finalIds.length === 1) {
      setPurchasedTestReady(normalizeTestId(finalIds[0]));
    }
    setConfiguringPkg(null);
    sync();
  };

  const handleBuyStandalone = () => {
    if (!normHighlight || !highlightedDef) return;
    const price = highlightedRule?.standalonePrice ?? highlightedDef.defaultPrice;
    purchaseStandaloneTestForUser(currentUser, normHighlight, highlightedDef.shortName, price);
    setJustUnlockedMsg(
      `Teste "${highlightedDef.shortName}" adquirido e liberado automaticamente!`
    );
    setPurchasedTestReady(normHighlight);
    sync();
  };

  const sortedPackages = [...packages].sort((a, b) => {
    if (!normHighlight) return 0;
    const aHas = a.testIds.map(normalizeTestId).includes(normHighlight) ? 1 : 0;
    const bHas = b.testIds.map(normalizeTestId).includes(normHighlight) ? 1 : 0;
    return bHas - aHas;
  });

  const isHighlightedAlreadyUnlocked = normHighlight
    ? isTestUnlockedForUser(currentUser, normHighlight)
    : false;

  return (
    <div
      style={{ fontFamily: SANS }}
      className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F26522]/15 text-[#F26522] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
                Loja & Liberação Automática
              </div>
              <h2 style={{ fontFamily: FONT }} className="text-lg sm:text-xl font-extrabold leading-tight">
                {highlightedDef
                  ? `Liberar ${highlightedDef.shortName} ou Escolher Plano COMET`
                  : 'Planos Individuais COMET'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {justUnlockedMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{justUnlockedMsg}</span>
              </div>
              {purchasedTestReady && onStartUnlockedTest && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartUnlockedTest(purchasedTestReady);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Iniciar Teste Agora</span>
                </button>
              )}
            </div>
          )}

          {/* Compra Avulsa do Teste em Destaque */}
          {highlightedDef && !isHighlightedAlreadyUnlocked && (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  COMET One · Valor integral do teste · {highlightedDef.dimensionName}
                </div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {highlightedDef.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {highlightedDef.description}
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatBRL(highlightedRule?.standalonePrice ?? highlightedDef.defaultPrice)}
                </div>
                <button
                  type="button"
                  onClick={handleBuyStandalone}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Comprar e Liberar</span>
                </button>
              </div>
            </div>
          )}

          {/* Lista de Planos Individuais COMET */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 style={{ fontFamily: FONT }} className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Planos Individuais Disponíveis (Liberação Automática)
              </h3>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {unlockedIds.length} teste(s) já liberado(s) na sua conta
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedPackages.map((pkg) => {
                const isConfigurable =
                  pkg.selectionRule === 'single_choice' ||
                  pkg.selectionRule === 'free_choice' ||
                  pkg.selectionRule === 'five_one_per_area';

                const includesHighlight = normHighlight
                  ? pkg.testIds.map(normalizeTestId).includes(normHighlight)
                  : false;

                const allOwned =
                  !isConfigurable &&
                  pkg.maxApplicationsPerTest !== null &&
                  pkg.testIds.every((id) => isTestUnlockedForUser(currentUser, id));

                const testsLabel =
                  pkg.selectionRule === 'single_choice'
                    ? 'Escolha livre de 1 teste do catálogo COMET'
                    : pkg.selectionRule === 'free_choice'
                    ? 'Escolha livre · 10% de desconto a cada 5 testes selecionados'
                    : pkg.testIds.length >= CORE_TESTS.length
                    ? `Todos os ${CORE_TESTS.length} testes das 5 dimensões${
                        pkg.includesBonusTests ? ' + testes bônus' : ''
                      }`
                    : pkg.testIds
                        .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase())
                        .join(' · ');

                const isFixedPricing = pkg.pricingMode === 'fixed' || !pkg.pricingMode;
                const priceDisplay =
                  pkg.pricingMode === 'integral_single'
                    ? pkg.priceLabel || 'Valor integral do teste'
                    : pkg.pricingMode === 'variable_discount_5'
                    ? pkg.priceLabel || '10% de desconto a cada 5 testes'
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
                    className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 transition-all ${
                      includesHighlight
                        ? 'border-[#F26522] bg-orange-50/30 dark:bg-orange-950/15 shadow-sm'
                        : pkg.highlighted
                        ? 'border-indigo-400 dark:border-indigo-700 bg-white dark:bg-slate-900'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono tabular-nums flex items-center gap-1.5">
                            <Package className="w-3.5 h-3.5 text-[#F26522]" />
                            <span>
                              {pkg.maxApplicationsPerTest === null
                                ? 'Aplicações ilimitadas'
                                : '1 aplicação por teste'}
                            </span>
                            {pkg.includesBonusTests && (
                              <span className="text-indigo-600 dark:text-indigo-400">· + Bônus</span>
                            )}
                          </div>
                          <h4 className="font-extrabold text-base text-slate-900 dark:text-white mt-0.5 leading-snug">
                            {pkg.name}
                          </h4>
                        </div>
                        <div className="shrink-0 text-right">
                          <div
                            className={`font-black font-mono tabular-nums ${
                              isFixedPricing
                                ? 'text-lg text-[#F26522]'
                                : 'text-xs text-slate-800 dark:text-slate-200 pt-1'
                            }`}
                          >
                            {priceDisplay}
                          </div>
                          {installmentInfo && (
                            <div className="text-[11px] font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300">
                              {installmentInfo.count}x de {formatBRL(installmentInfo.installmentValue)}
                            </div>
                          )}
                          {cashInfo.discountPercent > 0 && (
                            <div className="text-[10px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                              À vista (-{cashInfo.discountPercent}%): {formatBRL(cashInfo.cashPrice)}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {pkg.contentSummary || pkg.description}
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        <strong className="text-slate-500 dark:text-slate-400">Conteúdo: </strong>
                        {testsLabel}
                      </div>
                    </div>

                    {allOwned ? (
                      <div className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5">
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Todos os testes já liberados</span>
                      </div>
                    ) : isConfigurable ? (
                      <button
                        type="button"
                        onClick={() => handleOpenConfigure(pkg)}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white hover:opacity-90 text-white dark:text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-opacity"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />
                        <span>
                          {pkg.selectionRule === 'single_choice'
                            ? 'Escolher 1 Teste & Comprar'
                            : pkg.selectionRule === 'five_one_per_area'
                            ? 'Confirmar 5 Testes (1 por Área)'
                            : 'Montar Seleção & Calcular'}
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
                              className={`py-1.5 px-2 rounded-lg border font-bold cursor-pointer transition-colors ${
                                !useCashOnCard
                                  ? 'border-[#F26522] bg-orange-50 dark:bg-orange-950/40 text-slate-900 dark:text-white'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {installmentInfo
                                ? `${installmentInfo.count}x ${formatBRL(installmentInfo.installmentValue)}`
                                : formatBRL(pkg.price)}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setCardPayCashMap((prev) => ({ ...prev, [pkg.id]: true }))
                              }
                              className={`py-1.5 px-2 rounded-lg border font-bold cursor-pointer transition-colors ${
                                useCashOnCard
                                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              À vista {formatBRL(cashInfo.cashPrice)}
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handleBuyPackage(
                              pkg,
                              undefined,
                              useCashOnCard ? cardFinalPrice : undefined
                            )
                          }
                          className="w-full py-2.5 px-4 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            Adquirir & Liberar ({formatBRL(cardFinalPrice)})
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {packages.some((p) => p.footnote) && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                {packages
                  .filter((p) => p.footnote)
                  .map((p) => (
                    <div key={p.id}>{p.footnote}</div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Sub-modal Configurator for COMET One / COMET FIVE / COMET Selection */}
        {configuringPkg && (() => {
          const rule = configuringPkg.selectionRule;
          const isSingle = rule === 'single_choice';
          const isFiveArea = rule === 'five_one_per_area';
          const isFree = rule === 'free_choice';

          const pricingSummary = isSingle
            ? {
                rawTotal: getEffectiveStandalonePrice(customTestIds[0] || 'disc'),
                discountAmount: 0,
                finalTotal: getEffectiveStandalonePrice(customTestIds[0] || 'disc'),
                discountedBlocks: 0,
                discountedCount: 0,
              }
            : isFiveArea
            ? {
                rawTotal: configuringPkg.price,
                discountAmount: 0,
                finalTotal: configuringPkg.price,
                discountedBlocks: 0,
                discountedCount: 0,
              }
            : calculateCometSelectionPricing(customTestIds);

          const configInstallment = calculateInstallmentValue(
            pricingSummary.finalTotal,
            configuringPkg.installmentCount
          );
          const configCash = calculateCashDiscountPrice(
            pricingSummary.finalTotal,
            configuringPkg.cashDiscountPercent
          );
          const configPayTotal =
            configCash.discountPercent > 0 && configPaymentMode === 'cash'
              ? configCash.cashPrice
              : pricingSummary.finalTotal;

          return (
            <div className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#F26522]">
                      Configurar Plano Individual
                    </div>
                    <h3 style={{ fontFamily: FONT }} className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {configuringPkg.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfiguringPkg(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-4 flex-1">
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {configuringPkg.description}
                  </p>

                  {isFiveArea ? (
                    <div className="space-y-3">
                      {DIMENSIONS_ORDER.map((dim) => {
                        const areaTests = AVAILABLE_TESTS.filter((t) => t.dimensionId === dim.id);
                        const selectedInArea =
                          customTestIds.find(
                            (id) => getTestDefinition(id)?.dimensionId === dim.id
                          ) || areaTests[0]?.id;

                        return (
                          <div
                            key={dim.id}
                            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              {dim.name}
                            </div>
                            <select
                              value={selectedInArea}
                              onChange={(e) => {
                                const nextId = e.target.value;
                                setCustomTestIds((prev) => [
                                  ...prev.filter(
                                    (id) => getTestDefinition(id)?.dimensionId !== dim.id
                                  ),
                                  nextId,
                                ]);
                              }}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
                            >
                              {areaTests.map((t) => (
                                <option key={t.id} value={t.id} title={t.name}>
                                  {t.shortName}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                      {AVAILABLE_TESTS.filter(
                        (t) => getRuleForTest(t.id)?.enabled !== false && t.dimensionId !== 'bonus'
                      ).map((t) => {
                        const selected = customTestIds.includes(t.id);
                        const unitPrice = getEffectiveStandalonePrice(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              if (isSingle) {
                                setCustomTestIds([t.id]);
                              } else {
                                setCustomTestIds((prev) =>
                                  prev.includes(t.id)
                                    ? prev.filter((id) => id !== t.id)
                                    : [...prev, t.id]
                                );
                              }
                            }}
                            className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                              selected
                                ? 'bg-orange-50 dark:bg-orange-950/40 border-[#F26522] text-slate-900 dark:text-white'
                                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-4 h-4 rounded-sm flex items-center justify-center border shrink-0 ${
                                  selected
                                    ? 'bg-[#F26522] border-[#F26522] text-white'
                                    : 'border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" />}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold truncate" title={t.name}>{t.shortName}</div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {t.dimensionName}
                                </div>
                              </div>
                            </div>

                            <span className="text-[11px] font-mono tabular-nums font-bold text-slate-500 dark:text-slate-400 shrink-0">
                              {formatBRL(unitPrice)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {configCash.discountPercent > 0 && pricingSummary.finalTotal > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfigPaymentMode('installment')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          configPaymentMode === 'installment'
                            ? 'bg-orange-50 dark:bg-orange-950/40 border-[#F26522] text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="text-xs font-extrabold">
                          {configInstallment ? `Parcelado em ${configInstallment.count}x` : 'Valor Padrão'}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                          {configInstallment
                            ? `${configInstallment.count}x de ${formatBRL(configInstallment.installmentValue)}`
                            : formatBRL(pricingSummary.finalTotal)}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfigPaymentMode('cash')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          configPaymentMode === 'cash'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                          À vista (-{configCash.discountPercent}% OFF)
                        </div>
                        <div className="text-[11px] font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                          {formatBRL(configCash.cashPrice)}
                        </div>
                      </button>
                    </div>
                  )}

                  {/* Pricing breakdown */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">
                        Testes selecionados
                      </span>
                      <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {customTestIds.length}
                      </span>
                    </div>
                    {isFree && pricingSummary.discountAmount > 0 && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500 dark:text-slate-400">Subtotal integral</span>
                          <span className="font-mono tabular-nums text-slate-500 line-through">
                            {formatBRL(pricingSummary.rawTotal)}
                          </span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                          <span>
                            Desconto ({pricingSummary.discountedBlocks}x bloco de 5 testes · 10% off)
                          </span>
                          <span className="font-mono tabular-nums">
                            -{formatBRL(pricingSummary.discountAmount)}
                          </span>
                        </div>
                      </>
                    )}
                    {configCash.discountPercent > 0 && configPaymentMode === 'cash' && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                        <span>Desconto à vista ({configCash.discountPercent}%)</span>
                        <span className="font-mono tabular-nums">
                          -{formatBRL(configCash.savings)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1.5 border-t border-slate-200 dark:border-slate-700 text-sm font-black">
                      <span>Total a pagar</span>
                      <span className="font-mono tabular-nums text-[#F26522]">
                        {formatBRL(configPayTotal)}
                      </span>
                    </div>
                    {configInstallment && configPaymentMode !== 'cash' && (
                      <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Parcelamento</span>
                        <span className="font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200">
                          {configInstallment.count}x de {formatBRL(configInstallment.installmentValue)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfiguringPkg(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={customTestIds.length === 0}
                    onClick={() =>
                      handleBuyPackage(
                        configuringPkg,
                        customTestIds,
                        configPayTotal
                      )
                    }
                    className="px-5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
                  >
                    Confirmar Compra ({formatBRL(configPayTotal)})
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between text-xs shrink-0">
          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>Liberação instantânea vinculada a {currentUser.email}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
