import { memoryStore, pushRecordToCloud } from '../database/memoryCloudStore';
import {
  AuthUser,
  CompanyPlan,
  CompanyQuotaLedger,
  InviteLink,
  LeadPackage,
  TestReleaseRule,
  UserEntitlements,
} from '../../types/auth';
import { AVAILABLE_TESTS, getTestDefinition } from '../tests/registry';
import { getStoredCompanies } from './authStore';
import { recordAutomatedPurchaseInvoice } from './financialStore';
import { getPlatformSettings } from './settingsStore';
import {
  isDemoSessionActive,
  readStoreItem,
  writeStoreItem,
} from './demoSessionStore';
import {
  getUserPaymentAccessStatus,
  reactivateClientAccessOnPayment,
} from './paymentAccessStore';

import { getRunnableBonusCatalogEntries } from '../bonus/data/catalog';
import { BONUS_BLOCK_BATTERIES } from '../bonus/data/clusterBatteries';
import { toCometBonusTestId } from '../bonus/types/bonus';

const STORAGE_KEY_RULES = 'comet_test_release_rules_v1';
const STORAGE_KEY_LEAD_PACKAGES = 'comet_lead_packages_v4';
const STORAGE_KEY_COMPANY_PLANS = 'comet_company_plans_v4';
const STORAGE_KEY_COMPANY_LEDGERS = 'comet_company_ledgers_v1';
const STORAGE_KEY_INVITE_LINKS = 'comet_invite_links_v1';
const STORAGE_KEY_USER_ENTITLEMENTS = 'comet_user_entitlements_v1';

export const LICENSING_EVENT = 'comet_licensing_change';

function emitLicensingChange() {
  try {
    window.dispatchEvent(new CustomEvent(LICENSING_EVENT));
  } catch {
    // ignore
  }
}

export function normalizeTestId(testId: string): string {
  if (testId === 'anchors') return 'ancoras';
  if (testId === 'mindset') return 'mindset_top';
  if (testId === 'mentalidade') return 'mapamental';
  if (testId === 'enneagram') return 'eneagrama';
  if (testId === 'mbti') return 'mbti_integrado';
  if (testId === 'via' || testId === 'forcas') return 'ipip_via_r';
  if (testId === 'lideranca' || testId === 'competencia-lideranca') return 'competencia_lideranca';
  return testId;
}

function getUserLookupKey(user: Pick<AuthUser, 'id' | 'email'>): string {
  const email = (user.email || '').trim().toLowerCase();
  if (email) return `email:${email}`;
  return `id:${user.id}`;
}

// ── 1. REGRAS GLOBAIS DE DISPONIBILIDADE E COMPRA POR TESTE ──
function getDefaultRules(): TestReleaseRule[] {
  return AVAILABLE_TESTS.map((t) => ({
    testId: t.id,
    enabled: t.status === 'active',
    // DISC aberto como amostra ou pago configurável pelo Admin; demais exigem compra de pacote/plano ou link gratuito
    accessMode: t.id === 'disc' ? 'free' : 'paid',
    standalonePrice: t.defaultPrice,
  }));
}

export function getTestReleaseRules(): TestReleaseRule[] {
  try {
    const raw = memoryStore.getItem(STORAGE_KEY_RULES);
    if (raw) {
      const parsed: TestReleaseRule[] = JSON.parse(raw);
      // Merge any newly added tests
      const map = new Map(parsed.map((r) => [r.testId, r]));
      return AVAILABLE_TESTS.map((t) => {
        const existing = map.get(t.id);
        return (
          existing || {
            testId: t.id,
            enabled: t.status === 'active',
            accessMode: t.id === 'disc' ? 'free' : 'paid',
            standalonePrice: t.defaultPrice,
          }
        );
      });
    }
  } catch {
    // ignore
  }
  return getDefaultRules();
}

export function saveTestReleaseRules(rules: TestReleaseRule[]) {
  try {
    memoryStore.setItem(STORAGE_KEY_RULES, JSON.stringify(rules));
  } catch {
    // ignore
  }
  emitLicensingChange();
  return rules;
}

export function updateTestReleaseRule(
  testId: string,
  patch: Partial<Omit<TestReleaseRule, 'testId'>>
): TestReleaseRule[] {
  const norm = normalizeTestId(testId);
  const rules = getTestReleaseRules();
  const updated = rules.map((r) => (r.testId === norm ? { ...r, ...patch } : r));
  return saveTestReleaseRules(updated);
}

export function getRuleForTest(testId: string): TestReleaseRule | undefined {
  const norm = normalizeTestId(testId);
  return getTestReleaseRules().find((r) => r.testId === norm);
}

export function getEffectiveStandalonePrice(testId: string): number {
  const norm = normalizeTestId(testId);
  const rule = getRuleForTest(norm);
  if (rule && typeof rule.standalonePrice === 'number') return rule.standalonePrice;
  return getTestDefinition(norm)?.defaultPrice ?? 89;
}

export function calculateCometSelectionPricing(testIds: string[]): {
  rawTotal: number;
  discountAmount: number;
  finalTotal: number;
  discountedBlocks: number;
  discountedCount: number;
} {
  const uniqueIds = Array.from(new Set(testIds.map(normalizeTestId)));
  const prices = uniqueIds.map((id) => getEffectiveStandalonePrice(id));
  const rawTotal = prices.reduce((acc, p) => acc + p, 0);
  const discountedBlocks = Math.floor(uniqueIds.length / 5);
  const discountedCount = discountedBlocks * 5;
  const discountableSubtotal = prices
    .slice(0, discountedCount)
    .reduce((acc, p) => acc + p, 0);
  const discountAmount = Math.round(discountableSubtotal * 0.1 * 100) / 100;
  const finalTotal = Math.max(0, Math.round((rawTotal - discountAmount) * 100) / 100);
  return {
    rawTotal,
    discountAmount,
    finalTotal,
    discountedBlocks,
    discountedCount,
  };
}

export function calculateInstallmentValue(
  totalPrice: number,
  installmentCount?: number | null
): { count: number; installmentValue: number } | null {
  if (!totalPrice || totalPrice <= 0 || !installmentCount || installmentCount <= 1) {
    return null;
  }
  return {
    count: installmentCount,
    installmentValue: Math.round((totalPrice / installmentCount) * 100) / 100,
  };
}

export function calculateCashDiscountPrice(
  totalPrice: number,
  cashDiscountPercent?: number
): { discountPercent: number; cashPrice: number; savings: number } {
  const pct = Math.min(95, Math.max(0, Number(cashDiscountPercent) || 0));
  if (!totalPrice || totalPrice <= 0 || pct <= 0) {
    return { discountPercent: 0, cashPrice: Math.max(0, totalPrice || 0), savings: 0 };
  }
  const cashPrice = Math.round(totalPrice * (1 - pct / 100) * 100) / 100;
  const savings = Math.max(0, Math.round((totalPrice - cashPrice) * 100) / 100);
  return { discountPercent: pct, cashPrice, savings };
}

// ── 2. PLANOS INDIVIDUAIS COMET (LEADS) ──
const ALL_CORE_TEST_IDS = AVAILABLE_TESTS.filter((t) => t.dimensionId !== 'bonus').map((t) => t.id);

const INITIAL_LEAD_PACKAGES: LeadPackage[] = [
  {
    id: 'comet_one',
    name: 'COMET One',
    contentSummary: '1 teste à escolha, sem desconto',
    description: 'Escolha 1 teste do catálogo COMET pelo valor integral do instrumento, com liberação imediata.',
    testIds: ['disc'],
    price: 0,
    priceLabel: 'Valor integral do teste',
    pricingMode: 'integral_single',
    selectionRule: 'single_choice',
    installmentCount: null,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    createdAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 'comet_five',
    name: 'COMET FIVE',
    contentSummary: '5 testes principais, um de cada área',
    description:
      'Os 5 testes principais — um representante de cada área COMET (Comportamento, Origem, Mentalidade, Emocional e Temperamento).',
    footnote: '*Valor anteriormente sugerido para o pacote de cinco testes principais.',
    testIds: ['disc', 'bigfive', 'ancoras', 'ie', 'temperamento'],
    price: 698,
    pricingMode: 'fixed',
    selectionRule: 'five_one_per_area',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    highlighted: true,
    createdAt: '2026-02-02T10:00:00Z',
  },
  {
    id: 'comet_selection',
    name: 'COMET Selection',
    contentSummary: 'Escolha livre; a cada 5 testes, 10% de desconto',
    description:
      'Escolha livremente os testes desejados. A cada bloco completo de 5 testes selecionados, aplica-se 10% de desconto automático.',
    testIds: ['disc', 'scarf', 'bigfive', 'ie', 'temperamento'],
    price: 0,
    priceLabel: '10% de desconto a cada 5 testes',
    pricingMode: 'variable_discount_5',
    selectionRule: 'free_choice',
    installmentCount: null,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    createdAt: '2026-02-03T10:00:00Z',
  },
  {
    id: 'comet_conduct',
    name: 'COMET Conduct',
    contentSummary: 'Todos os 5 testes de Comportamento',
    description: 'Trilha completa de Comportamento: DISC, SCARF, TKI, Liderança e MBTI Integrado.',
    testIds: ['disc', 'scarf', 'tki', 'competencia_lideranca', 'mbti_integrado'],
    price: 398,
    pricingMode: 'fixed',
    selectionRule: 'fixed',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    createdAt: '2026-02-04T10:00:00Z',
  },
  {
    id: 'comet_origin',
    name: 'COMET Origin',
    contentSummary: 'Todos os 5 testes de Origem',
    description: 'Trilha completa de Origem: BIG SIX, YSQ-S3, Origem e Apego Adulto, SD3 e ORIGEM DISC.',
    testIds: ['bigfive', 'ysq', 'apego', 'triade', 'origem_disc'],
    price: 398,
    pricingMode: 'fixed',
    selectionRule: 'fixed',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    createdAt: '2026-02-05T10:00:00Z',
  },
  {
    id: 'comet_mindset',
    name: 'COMET Mindset',
    contentSummary: 'Todos os 5 testes de Mentalidade',
    description: 'Trilha completa de Mentalidade: Mapa do Perfil Mental, Mindset de Crescimento, MAAS Sabotadores, P³ e VIA 24.',
    testIds: ['mapamental', 'mindset_top', 'sabotadores', 'ancoras', 'ipip_via_r'],
    price: 418,
    pricingMode: 'fixed',
    selectionRule: 'fixed',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    createdAt: '2026-02-06T10:00:00Z',
  },
  {
    id: 'comet_emotion',
    name: 'COMET Emotion',
    contentSummary: 'Todos os 5 testes de Emocional',
    description: 'Trilha completa Emocional: IE — Inteligência Emocional, Autorregulação DERS-36, PEAP, PERMA e Eneagrama.',
    testIds: ['ie', 'ders', 'peap', 'perma', 'eneagrama'],
    price: 368,
    pricingMode: 'fixed',
    selectionRule: 'fixed',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    createdAt: '2026-02-07T10:00:00Z',
  },
  {
    id: 'comet_temperament',
    name: 'COMET Temperament',
    contentSummary: 'Todos os 5 testes de Temperamento',
    description:
      'Trilha completa de Temperamento: 4 Temperamentos, TCI, KTS-II, Frustração e Perfil Neurotemperamental (BIS/BAS).',
    testIds: ['temperamento', 'tci', 'kts', 'reacao', 'neurotemperamento'],
    price: 348,
    pricingMode: 'fixed',
    selectionRule: 'fixed',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    createdAt: '2026-02-08T10:00:00Z',
  },
  {
    id: 'comet_imersao',
    name: 'COMET Imersão',
    contentSummary: 'Todos os 25 testes, uma única aplicação de cada',
    description:
      'Imersão completa nas 5 dimensões COMET com todos os 25 testes oficiais liberados para 1 aplicação de cada.',
    testIds: ALL_CORE_TEST_IDS,
    price: 1697,
    pricingMode: 'fixed',
    selectionRule: 'fixed',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: 1,
    includesBonusTests: false,
    active: true,
    highlighted: true,
    createdAt: '2026-02-09T10:00:00Z',
  },
  {
    id: 'comet_infinity',
    name: 'COMET Infinity',
    contentSummary: 'Todos os 25 testes + 20 módulos bônus, com aplicações ilimitadas',
    description:
      'Acesso total aos 25 testes das 5 dimensões + 20 módulos da Área Bônus (Autoconhecimento e Aplicação Profissional), com aplicações ilimitadas.',
    testIds: ALL_CORE_TEST_IDS,
    price: 1997,
    pricingMode: 'fixed',
    selectionRule: 'fixed',
    installmentCount: 12,
    cashDiscountPercent: 0,
    maxApplicationsPerTest: null,
    includesBonusTests: true,
    active: true,
    highlighted: true,
    createdAt: '2026-02-10T10:00:00Z',
  },
];

export function getLeadPackages(): LeadPackage[] {
  try {
    const raw = memoryStore.getItem(STORAGE_KEY_LEAD_PACKAGES);
    if (raw) {
      const parsed: LeadPackage[] = JSON.parse(raw);
      return parsed.map((pkg) => ({
        ...pkg,
        testIds: Array.from(
          new Set(
            (pkg.testIds || []).map((id) =>
              id === 'sei' ? 'competencia_lideranca' : normalizeTestId(id)
            )
          )
        ),
        description:
          pkg.id === 'comet_conduct' && pkg.description.includes('SEI 360°')
            ? pkg.description.replace('SEI 360°', 'Liderança — Perfil de Competências')
            : pkg.description,
      }));
    }
  } catch {
    // ignore
  }
  try {
    memoryStore.setItem(STORAGE_KEY_LEAD_PACKAGES, JSON.stringify(INITIAL_LEAD_PACKAGES));
  } catch {
    // ignore
  }
  return INITIAL_LEAD_PACKAGES;
}

export function saveLeadPackage(pkg: LeadPackage): LeadPackage[] {
  const current = getLeadPackages();
  const exists = current.some((p) => p.id === pkg.id);
  const updated = exists ? current.map((p) => (p.id === pkg.id ? pkg : p)) : [pkg, ...current];
  try {
    memoryStore.setItem(STORAGE_KEY_LEAD_PACKAGES, JSON.stringify(updated));
  } catch {
    // ignore
  }
  emitLicensingChange();
  return updated;
}

export function deleteLeadPackage(packageId: string): LeadPackage[] {
  const updated = getLeadPackages().filter((p) => p.id !== packageId);
  try {
    memoryStore.setItem(STORAGE_KEY_LEAD_PACKAGES, JSON.stringify(updated));
  } catch {
    // ignore
  }
  emitLicensingChange();
  return updated;
}

// ── 3. PLANOS EMPRESARIAIS — ASSINATURA MENSAL ──
function buildUniformQuotas(testIds: string[], qtyPerTest: number): Record<string, number> {
  const q: Record<string, number> = {};
  testIds.forEach((id) => {
    q[id] = qtyPerTest;
  });
  return q;
}

const INITIAL_COMPANY_PLANS: CompanyPlan[] = [
  {
    id: 'comet_emp_professional',
    name: 'COMET Professional',
    contentSummary: '5 testes',
    description: 'Plano anual corporativo com 5 testes liberados e limite de até 10 pessoas por mês.',
    price: 1997,
    billingCycle: 'anual',
    installmentCount: 12,
    cashDiscountPercent: 0,
    monthlyPeopleLimit: 10,
    allowedTestCount: 5,
    includesBonusTests: false,
    quotas: buildUniformQuotas(['disc', 'bigfive', 'ancoras', 'ie', 'temperamento'], 10),
    active: true,
    highlighted: false,
    createdAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 'comet_emp_evolution',
    name: 'COMET Evolution',
    contentSummary: '10 testes',
    description: 'Plano anual corporativo com 10 testes liberados e limite de até 20 pessoas por mês.',
    price: 2497,
    billingCycle: 'anual',
    installmentCount: 12,
    cashDiscountPercent: 0,
    monthlyPeopleLimit: 20,
    allowedTestCount: 10,
    includesBonusTests: false,
    quotas: buildUniformQuotas(
      ['disc', 'scarf', 'tki', 'bigfive', 'ysq', 'mapamental', 'ancoras', 'ie', 'peap', 'temperamento'],
      20
    ),
    active: true,
    highlighted: true,
    createdAt: '2026-02-05T10:00:00Z',
  },
  {
    id: 'comet_emp_performance',
    name: 'COMET Performance',
    contentSummary: 'Todos os 25 testes',
    description: 'Plano anual com todos os 25 testes das 5 dimensões COMET e limite de até 50 pessoas por mês.',
    price: 2997,
    billingCycle: 'anual',
    installmentCount: 12,
    cashDiscountPercent: 0,
    monthlyPeopleLimit: 50,
    allowedTestCount: 25,
    includesBonusTests: false,
    quotas: buildUniformQuotas(ALL_CORE_TEST_IDS, 50),
    active: true,
    highlighted: false,
    createdAt: '2026-02-10T10:00:00Z',
  },
  {
    id: 'comet_emp_excellence',
    name: 'COMET Excellence',
    contentSummary: 'Todos os 25 testes + 20 módulos bônus',
    description:
      'Plano anual enterprise com todos os 25 testes + 20 módulos da Área Bônus e limite mensal ilimitado de colaboradores.',
    price: 3594,
    billingCycle: 'anual',
    installmentCount: 12,
    cashDiscountPercent: 0,
    monthlyPeopleLimit: null,
    allowedTestCount: 25,
    includesBonusTests: true,
    quotas: buildUniformQuotas(ALL_CORE_TEST_IDS, 9999),
    active: true,
    highlighted: true,
    createdAt: '2026-02-15T10:00:00Z',
  },
];

export function getCompanyPlans(): CompanyPlan[] {
  try {
    const raw = memoryStore.getItem(STORAGE_KEY_COMPANY_PLANS);
    if (raw) {
      const parsed: CompanyPlan[] = JSON.parse(raw);
      return parsed.map((plan) => {
        if (!plan.quotas || !('sei' in plan.quotas)) return plan;
        const nextQuotas = { ...plan.quotas };
        if (nextQuotas.competencia_lideranca === undefined) {
          nextQuotas.competencia_lideranca = nextQuotas.sei;
        }
        delete nextQuotas.sei;
        return { ...plan, quotas: nextQuotas };
      });
    }
  } catch {
    // ignore
  }
  try {
    memoryStore.setItem(STORAGE_KEY_COMPANY_PLANS, JSON.stringify(INITIAL_COMPANY_PLANS));
  } catch {
    // ignore
  }
  return INITIAL_COMPANY_PLANS;
}

export function saveCompanyPlan(plan: CompanyPlan): CompanyPlan[] {
  const current = getCompanyPlans();
  const exists = current.some((p) => p.id === plan.id);
  const updated = exists ? current.map((p) => (p.id === plan.id ? plan : p)) : [plan, ...current];
  try {
    memoryStore.setItem(STORAGE_KEY_COMPANY_PLANS, JSON.stringify(updated));
  } catch {
    // ignore
  }
  emitLicensingChange();
  return updated;
}

export function deleteCompanyPlan(planId: string): CompanyPlan[] {
  const updated = getCompanyPlans().filter((p) => p.id !== planId);
  try {
    memoryStore.setItem(STORAGE_KEY_COMPANY_PLANS, JSON.stringify(updated));
  } catch {
    // ignore
  }
  emitLicensingChange();
  return updated;
}

// ── 4. SALDOS & COTAS POR EMPRESA ──
const INITIAL_COMPANY_LEDGERS: Record<string, CompanyQuotaLedger> = {
  empresa_nexus: {
    companyId: 'empresa_nexus',
    allocated: {
      disc: 50,
      scarf: 25,
      tki: 20,
      ie: 20,
      perma: 15,
      peap: 15,
      bigfive: 10,
    },
    used: {
      disc: 8,
      scarf: 1,
      perma: 1,
    },
    purchaseHistory: [
      {
        id: 'cp_init_1',
        planId: 'plan_team_pro',
        planName: 'Plano Liderança & Sinergia (50x DISC + 25x SCARF + 25x TKI)',
        quotas: { disc: 50, scarf: 25, tki: 20, ie: 20, perma: 15, peap: 15, bigfive: 10 },
        price: 4290,
        purchasedAt: '2026-10-01T09:00:00Z',
      },
    ],
  },
  empresa_tech: {
    companyId: 'empresa_tech',
    allocated: { disc: 30, scarf: 15 },
    used: {},
    purchaseHistory: [
      {
        id: 'cp_init_2',
        planId: 'plan_disc_50',
        planName: 'Crédito Inicial Corporativo (30x DISC + 15x SCARF)',
        quotas: { disc: 30, scarf: 15 },
        price: 1850,
        purchasedAt: '2026-10-05T14:00:00Z',
      },
    ],
  },
};

export function getAllCompanyLedgers(): Record<string, CompanyQuotaLedger> {
  try {
    const raw = readStoreItem(STORAGE_KEY_COMPANY_LEDGERS);
    if (raw) {
      const parsed: Record<string, CompanyQuotaLedger> = JSON.parse(raw);
      Object.keys(parsed).forEach((cid) => {
        const ledger = parsed[cid];
        if (!ledger) return;
        if (ledger.allocated && 'sei' in ledger.allocated && ledger.allocated.competencia_lideranca === undefined) {
          ledger.allocated.competencia_lideranca = ledger.allocated.sei;
        }
        if (ledger.used && 'sei' in ledger.used && ledger.used.competencia_lideranca === undefined) {
          ledger.used.competencia_lideranca = ledger.used.sei;
        }
        if (ledger.unlimitedTests?.includes('sei') && !ledger.unlimitedTests.includes('competencia_lideranca')) {
          ledger.unlimitedTests = [...ledger.unlimitedTests, 'competencia_lideranca'];
        }
      });
      return parsed;
    }
  } catch {
    // ignore
  }
  if (!isDemoSessionActive()) {
    return {};
  }
  writeStoreItem(STORAGE_KEY_COMPANY_LEDGERS, JSON.stringify(INITIAL_COMPANY_LEDGERS));
  return INITIAL_COMPANY_LEDGERS;
}

function saveAllCompanyLedgers(ledgers: Record<string, CompanyQuotaLedger>) {
  writeStoreItem(STORAGE_KEY_COMPANY_LEDGERS, JSON.stringify(ledgers));
  emitLicensingChange();
}

export function getCompanyQuotaLedger(companyId: string): CompanyQuotaLedger {
  const all = getAllCompanyLedgers();
  return (
    all[companyId] || {
      companyId,
      allocated: {},
      used: {},
      purchaseHistory: [],
    }
  );
}

export function getCompanyTestBalance(companyId: string, testId: string): {
  allocated: number;
  used: number;
  remaining: number;
  isUnlimited: boolean;
} {
  const norm = normalizeTestId(testId);
  const coreAlias = CORE_PROMOTED_BONUS_ALIASES[norm];
  const ledger = getCompanyQuotaLedger(companyId);
  const effectiveId =
    coreAlias && !(norm in ledger.allocated) && !(ledger.unlimitedTests || []).includes(norm)
      ? coreAlias
      : norm;

  const isBonus =
    effectiveId.startsWith('bonus_') || getTestDefinition(effectiveId)?.dimensionId === 'bonus';
  const hasGlobalUnlimitedPlan =
    ledger.monthlyPeopleLimit === null &&
    ((ledger.unlimitedTests && ledger.unlimitedTests.length > 0) || Boolean(ledger.includesBonusTests));

  const isUnlimited = Boolean(
    ledger.unlimitedTests?.includes(effectiveId) ||
      (isBonus && ledger.includesBonusTests && hasGlobalUnlimitedPlan)
  );
  const allocated = ledger.allocated[effectiveId] || 0;
  const used = ledger.used[effectiveId] || 0;
  return {
    allocated,
    used,
    remaining: isUnlimited ? 999999 : Math.max(0, allocated - used),
    isUnlimited,
  };
}

export function purchaseCompanyPlan(
  companyId: string,
  plan: CompanyPlan,
  grantedByAdmin = false,
  customSelectedTestIds?: string[],
  overridePrice?: number
): CompanyQuotaLedger {
  const all = getAllCompanyLedgers();
  const current = getCompanyQuotaLedger(companyId);
  const nextAllocated = { ...current.allocated };
  const isUnlimited = plan.monthlyPeopleLimit === null;

  const effectiveQuotas: Record<string, number> =
    customSelectedTestIds && customSelectedTestIds.length > 0
      ? buildUniformQuotas(
          customSelectedTestIds.map(normalizeTestId),
          isUnlimited ? 9999 : Math.max(1, plan.monthlyPeopleLimit ?? 10)
        )
      : { ...plan.quotas };

  if ((!customSelectedTestIds || customSelectedTestIds.length === 0) && plan.includesBonusTests) {
    AVAILABLE_TESTS.filter((t) => t.dimensionId === 'bonus').forEach((bonusTest) => {
      if (!(bonusTest.id in effectiveQuotas)) {
        effectiveQuotas[bonusTest.id] = isUnlimited ? 9999 : Math.max(1, plan.monthlyPeopleLimit ?? 10);
      }
    });
  }

  const nextUnlimited = new Set(current.unlimitedTests || []);
  Object.entries(effectiveQuotas).forEach(([rawTestId, qty]) => {
    const tId = normalizeTestId(rawTestId);
    if (isUnlimited) {
      nextUnlimited.add(tId);
      nextAllocated[tId] = Math.max(nextAllocated[tId] || 0, qty || 9999);
    } else if (qty > 0) {
      nextAllocated[tId] = (nextAllocated[tId] || 0) + qty;
    }
  });

  const finalPrice =
    grantedByAdmin
      ? 0
      : typeof overridePrice === 'number'
      ? overridePrice
      : plan.price;

  const nextLedger: CompanyQuotaLedger = {
    ...current,
    companyId,
    allocated: nextAllocated,
    unlimitedTests: Array.from(nextUnlimited),
    activePlanName: plan.name,
    monthlyPeopleLimit: plan.monthlyPeopleLimit,
    includesBonusTests: Boolean(current.includesBonusTests || plan.includesBonusTests),
    purchaseHistory: [
      {
        id: `cp_${Date.now()}`,
        planId: plan.id,
        planName: plan.name,
        quotas: effectiveQuotas,
        price: finalPrice,
        billingCycle: plan.billingCycle || 'anual',
        monthlyPeopleLimit: plan.monthlyPeopleLimit,
        includesBonusTests: plan.includesBonusTests,
        purchasedAt: new Date().toISOString(),
        grantedByAdmin,
      },
      ...current.purchaseHistory,
    ],
  };

  all[companyId] = nextLedger;
  saveAllCompanyLedgers(all);

  if (!grantedByAdmin && finalPrice > 0) {
    const cycleLabel =
      plan.billingCycle === 'anual'
        ? 'Plano Anual'
        : plan.billingCycle === 'mensal'
        ? 'Assinatura Mensal'
        : 'Compra Automática';
    recordAutomatedPurchaseInvoice({
      clientType: 'empresa',
      clientId: companyId,
      clientName: companyId,
      description: `${cycleLabel} · ${plan.name}`,
      amount: finalPrice,
      paymentMethod: 'PIX',
    });
  }

  reactivateClientAccessOnPayment({ clientId: companyId, companyId });
  return nextLedger;
}

export function grantCompanyCustomCredits(
  companyId: string,
  quotas: Record<string, number>,
  label = 'Liberação Manual pelo Administrador'
): CompanyQuotaLedger {
  const all = getAllCompanyLedgers();
  const current = getCompanyQuotaLedger(companyId);
  const nextAllocated = { ...current.allocated };

  Object.entries(quotas).forEach(([rawTestId, qty]) => {
    const tId = normalizeTestId(rawTestId);
    if (qty > 0) {
      nextAllocated[tId] = (nextAllocated[tId] || 0) + qty;
    }
  });

  const nextLedger: CompanyQuotaLedger = {
    ...current,
    companyId,
    allocated: nextAllocated,
    purchaseHistory: [
      {
        id: `cp_admin_${Date.now()}`,
        planName: label,
        quotas: { ...quotas },
        price: 0,
        purchasedAt: new Date().toISOString(),
        grantedByAdmin: true,
      },
      ...current.purchaseHistory,
    ],
  };

  all[companyId] = nextLedger;
  saveAllCompanyLedgers(all);
  return nextLedger;
}

export function purchaseCompanyStandaloneTestCredits(
  companyId: string,
  companyName: string,
  testId: string,
  testName: string,
  quantity: number,
  unitPrice: number
): CompanyQuotaLedger {
  const all = getAllCompanyLedgers();
  const current = getCompanyQuotaLedger(companyId);
  const tId = normalizeTestId(testId);
  const qty = Math.max(1, Math.round(quantity));
  const totalPrice = Math.max(0, Math.round(unitPrice * qty * 100) / 100);
  const nextAllocated = {
    ...current.allocated,
    [tId]: (current.allocated[tId] || 0) + qty,
  };

  const nextLedger: CompanyQuotaLedger = {
    ...current,
    companyId,
    allocated: nextAllocated,
    purchaseHistory: [
      {
        id: `cp_single_${Date.now()}`,
        planName: `Créditos Avulsos · ${qty}x ${testName}`,
        quotas: { [tId]: qty },
        price: totalPrice,
        billingCycle: 'avulso',
        purchasedAt: new Date().toISOString(),
        grantedByAdmin: false,
      },
      ...current.purchaseHistory,
    ],
  };

  all[companyId] = nextLedger;
  saveAllCompanyLedgers(all);

  if (totalPrice > 0) {
    recordAutomatedPurchaseInvoice({
      clientType: 'empresa',
      clientId: companyId,
      clientName: companyName || companyId,
      description: `Compra Avulsa (${qty}x) · ${testName}`,
      amount: totalPrice,
      paymentMethod: 'PIX',
    });
  }

  reactivateClientAccessOnPayment({ clientId: companyId, companyId });
  return nextLedger;
}

export function consumeCompanyCredits(companyId: string, testIds: string[]): boolean {
  const all = getAllCompanyLedgers();
  const current = getCompanyQuotaLedger(companyId);
  const nextUsed = { ...current.used };
  const unlimitedSet = new Set(current.unlimitedTests || []);
  const hasGlobalUnlimitedBonus =
    Boolean(current.includesBonusTests) &&
    current.monthlyPeopleLimit === null &&
    unlimitedSet.size > 0;

  // Verify availability for all requested tests
  for (const rawId of testIds) {
    const norm = normalizeTestId(rawId);
    const coreAlias = CORE_PROMOTED_BONUS_ALIASES[norm];
    const tId =
      coreAlias && !(norm in current.allocated) && !unlimitedSet.has(norm)
        ? coreAlias
        : norm;
    const isBonus = tId.startsWith('bonus_') || getTestDefinition(tId)?.dimensionId === 'bonus';
    const isUnlimited = unlimitedSet.has(tId) || (isBonus && hasGlobalUnlimitedBonus);
    const alloc = current.allocated[tId] || 0;
    const used = nextUsed[tId] || 0;
    if (!isUnlimited && alloc - used <= 0) {
      return false;
    }
    nextUsed[tId] = used + 1;
  }

  all[companyId] = {
    ...current,
    used: nextUsed,
  };
  saveAllCompanyLedgers(all);
  return true;
}

const ALL_SYSTEM_TEST_IDS = Array.from(
  new Set([
    ...ALL_CORE_TEST_IDS,
    ...getRunnableBonusCatalogEntries().map((item) => toCometBonusTestId(item.id)),
  ])
);

const CORE_PROMOTED_BONUS_ALIASES: Record<string, string> = {
  bonus_oejts12: 'mbti_integrado',
  bonus_mbti40: 'mbti_integrado',
  bonus_ipip_via_r: 'ipip_via_r',
  bonus_ipip_bis_bas: 'neurotemperamento',
  bonus_comet_impulso: 'neurotemperamento',
  bonus_comet_sensibilidade: 'neurotemperamento',
};

// ── 5. ENTITLEMENTS DOS LEADS (LIBERAÇÃO AUTOMÁTICA NA COMPRA OU POR LINK) ──
const INITIAL_ENTITLEMENTS: Record<string, UserEntitlements> = {
  'email:carlos.silva@email.com': {
    userKey: 'email:carlos.silva@email.com',
    unlockedTestIds: ALL_SYSTEM_TEST_IDS,
    bonusTestsUnlocked: true,
    redeemedInviteTokens: [],
    purchaseHistory: [
      {
        id: 'lp_init_1',
        packageId: 'pkg_all_unlimited',
        packageName: 'Pleno Acesso — Todos os Testes & Relatórios COMET',
        testIds: ALL_SYSTEM_TEST_IDS,
        price: 299,
        purchasedAt: '2026-10-08T19:00:00Z',
      },
    ],
  },
};

function getAllUserEntitlements(): Record<string, UserEntitlements> {
  try {
    const raw = readStoreItem(STORAGE_KEY_USER_ENTITLEMENTS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  if (!isDemoSessionActive()) {
    return {};
  }
  writeStoreItem(STORAGE_KEY_USER_ENTITLEMENTS, JSON.stringify(INITIAL_ENTITLEMENTS));
  return INITIAL_ENTITLEMENTS;
}

function saveAllUserEntitlements(map: Record<string, UserEntitlements>) {
  writeStoreItem(STORAGE_KEY_USER_ENTITLEMENTS, JSON.stringify(map));
  emitLicensingChange();
}

export function getUserEntitlements(user: Pick<AuthUser, 'id' | 'email'>): UserEntitlements {
  const all = getAllUserEntitlements();
  const key = getUserLookupKey(user);
  const base = all[key] || {
    userKey: key,
    unlockedTestIds: [],
    redeemedInviteTokens: [],
    purchaseHistory: [],
  };

  if (
    isDemoSessionActive() &&
    (user?.email === 'carlos.silva@email.com' || user?.id === 'user_pessoal_carlos')
  ) {
    return {
      ...base,
      unlockedTestIds: ALL_SYSTEM_TEST_IDS,
      bonusTestsUnlocked: true,
    };
  }

  return base;
}

export function isTestUnlockedForUser(user: AuthUser | null, testId: string): boolean {
  const norm = normalizeTestId(testId);
  const coreAlias = CORE_PROMOTED_BONUS_ALIASES[norm];
  const rule = getRuleForTest(norm) || (coreAlias ? getRuleForTest(coreAlias) : undefined);
  const def = getTestDefinition(norm) || (coreAlias ? getTestDefinition(coreAlias) : undefined);

  // If disabled globally by Admin (unless admin role), cannot run
  if (rule && !rule.enabled && user?.role !== 'admin') {
    return false;
  }

  // Admin master always has access to test anything
  if (user?.role === 'admin') return true;

  // Usuário bloqueado/inadimplente perde acesso web aos testes (mantém leitura dos resultados locais)
  if (user && !isDemoSessionActive() && !getUserPaymentAccessStatus(user).hasWebTestAccess) {
    return false;
  }

  // If rule is free/open to everyone
  if (rule && rule.accessMode === 'free') return true;
  if (!rule && !coreAlias) return true;

  if (!user) return false;

  const ent = getUserEntitlements(user);
  if (ent.unlockedTestIds.includes(norm)) return true;
  if (coreAlias && ent.unlockedTestIds.includes(coreAlias)) return true;

  // Área Bônus liberada por plano individual com bônus ou plano empresarial com bônus
  if (def?.dimensionId === 'bonus' || norm.startsWith('bonus_')) {
    if (ent.bonusTestsUnlocked) return true;
    if (user.companyId && getCompanyQuotaLedger(user.companyId).includesBonusTests) {
      return true;
    }
  }

  return false;
}

export function isBonusAreaVisibleForUser(user: AuthUser | null): boolean {
  if (user?.role === 'admin') return true;
  if (user) {
    const ent = getUserEntitlements(user);
    if (ent.bonusTestsUnlocked) return true;
    if (user.companyId && getCompanyQuotaLedger(user.companyId).includesBonusTests) {
      return true;
    }
  }
  const bonusTests = AVAILABLE_TESTS.filter((t) => t.dimensionId === 'bonus');
  if (bonusTests.length === 0) return false;
  return bonusTests.some((t) => {
    const rule = getRuleForTest(t.id);
    if (rule && !rule.enabled) return false;
    return isTestUnlockedForUser(user, t.id);
  });
}

export function purchaseLeadPackageForUser(
  user: Pick<AuthUser, 'id' | 'email'>,
  pkg: LeadPackage,
  options?: { overrideTestIds?: string[]; overridePrice?: number }
): UserEntitlements {
  const all = getAllUserEntitlements();
  const key = getUserLookupKey(user);
  const current = getUserEntitlements(user);
  const chosenIds =
    options?.overrideTestIds && options.overrideTestIds.length > 0
      ? options.overrideTestIds
      : pkg.testIds;
  const normalizedIds = Array.from(new Set(chosenIds.map(normalizeTestId)));
  const merged = Array.from(new Set([...current.unlockedTestIds, ...normalizedIds]));
  const finalPrice =
    typeof options?.overridePrice === 'number' ? options.overridePrice : pkg.price;

  const nextLimits: Record<string, number | null> = { ...(current.applicationLimits || {}) };
  normalizedIds.forEach((id) => {
    if (pkg.maxApplicationsPerTest === null) {
      nextLimits[id] = null;
    } else if (nextLimits[id] !== null) {
      const existing = nextLimits[id] ?? 0;
      nextLimits[id] = existing + (pkg.maxApplicationsPerTest ?? 1);
    }
  });

  const updated: UserEntitlements = {
    ...current,
    userKey: key,
    unlockedTestIds: merged,
    applicationLimits: nextLimits,
    bonusTestsUnlocked: Boolean(current.bonusTestsUnlocked || pkg.includesBonusTests),
    purchaseHistory: [
      {
        id: `lp_${Date.now()}`,
        packageId: pkg.id,
        packageName: pkg.name,
        testIds: normalizedIds,
        price: finalPrice,
        purchasedAt: new Date().toISOString(),
      },
      ...current.purchaseHistory,
    ],
  };

  all[key] = updated;
  saveAllUserEntitlements(all);

  if (finalPrice > 0) {
    recordAutomatedPurchaseInvoice({
      clientType: 'pessoal',
      clientId: user.id,
      clientName: user.email || user.id,
      clientEmail: user.email,
      description: `Compra Online · ${pkg.name}`,
      amount: finalPrice,
      paymentMethod: 'Cartão',
    });
  }

  reactivateClientAccessOnPayment({
    clientId: user.id,
    clientEmail: user.email,
  });

  return updated;
}

export function setUserUnlockedTests(
  user: Pick<AuthUser, 'id' | 'email'>,
  testIds: string[]
): UserEntitlements {
  const all = getAllUserEntitlements();
  const key = getUserLookupKey(user);
  const current = getUserEntitlements(user);
  const normalizedIds = Array.from(new Set(testIds.map(normalizeTestId)));

  const updated: UserEntitlements = {
    ...current,
    userKey: key,
    unlockedTestIds: normalizedIds,
  };

  all[key] = updated;
  saveAllUserEntitlements(all);
  return updated;
}

export function purchaseStandaloneTestForUser(
  user: Pick<AuthUser, 'id' | 'email'>,
  testId: string,
  testName: string,
  price: number
): UserEntitlements {
  const norm = normalizeTestId(testId);
  return purchaseLeadPackageForUser(user, {
    id: `avulso_${norm}`,
    name: `Liberação Individual — ${testName}`,
    description: 'Compra avulsa de teste individual',
    testIds: [norm],
    price,
    active: true,
    createdAt: new Date().toISOString(),
  });
}

// ── 6. LINKS GRATUITOS (ADMIN) & LINKS CORPORATIVOS (EMPRESA) ──
const INITIAL_INVITE_LINKS: InviteLink[] = [
  {
    id: 'inv_admin_free_scarf',
    token: 'FREE-SCARF-2026',
    type: 'admin_free',
    label: 'Campanha Gratuita — SCARF — Motivadores Sociais',
    testIds: ['scarf'],
    maxUses: 100,
    usedCount: 0,
    active: true,
    createdAt: '2026-10-12T10:00:00Z',
    redeemedUsers: [],
  },
  {
    id: 'inv_company_nexus_disc',
    token: 'NEXUS-DISC-2026',
    type: 'company',
    label: 'Nexus Inovação — Avaliação DISC',
    testIds: ['disc'],
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    maxUses: null,
    usedCount: 8,
    active: true,
    createdAt: '2026-10-01T10:00:00Z',
    redeemedUsers: [],
  },
];

export function getInviteLinks(): InviteLink[] {
  try {
    const raw = readStoreItem(STORAGE_KEY_INVITE_LINKS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  if (!isDemoSessionActive()) {
    return [];
  }
  writeStoreItem(STORAGE_KEY_INVITE_LINKS, JSON.stringify(INITIAL_INVITE_LINKS));
  return INITIAL_INVITE_LINKS;
}

function saveInviteLinks(links: InviteLink[]) {
  writeStoreItem(STORAGE_KEY_INVITE_LINKS, JSON.stringify(links));
  emitLicensingChange();
  return links;
}

export async function syncInviteLinkToCloud(link: InviteLink): Promise<{ ok: boolean; error?: string }> {
  if (isDemoSessionActive()) return { ok: true };
  return pushRecordToCloud({
    op: 'upsert',
    collection: 'inviteLinks',
    id: link.id,
    record: link,
  });
}

function generateToken(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${rand}`;
}

export function createAdminFreeInviteLink(params: {
  label: string;
  testIds: string[];
  maxUses?: number | null;
  paymentMode?: 'free' | 'paid';
  amountPaid?: number;
  recipientName?: string;
  paymentNotes?: string;
  audience?: 'colaborador' | 'candidato';
  jobTitle?: string;
  requirePhoto?: boolean;
}): InviteLink {
  const normalizedIds = params.testIds.map(normalizeTestId);
  const firstCode = (normalizedIds[0] || 'COMET').toUpperCase().slice(0, 6);
  const parsedAmount = Number(params.amountPaid || 0);
  const isPaid = params.paymentMode === 'paid' && Number.isFinite(parsedAmount) && parsedAmount > 0;
  const audience = params.audience === 'candidato' ? 'candidato' : 'colaborador';
  const prefix = isPaid ? `PAGO-${firstCode}` : audience === 'candidato' ? `CAND-${firstCode}` : `FREE-${firstCode}`;
  const defaultLabel = isPaid
    ? `Link Avulso Pago (R$ ${parsedAmount.toFixed(2).replace('.', ',')}) — ${normalizedIds.length} teste${normalizedIds.length > 1 ? 's' : ''}`
    : `Convite Gratuito (${normalizedIds.length} teste${normalizedIds.length > 1 ? 's' : ''})`;
  const newLink: InviteLink = {
    id: `inv_free_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    token: generateToken(prefix),
    type: 'admin_free',
    label: params.label.trim() || defaultLabel,
    testIds: normalizedIds,
    // Link direto do Admin não tem limite de uso (nunca fica esgotado)
    maxUses: null,
    usedCount: 0,
    active: true,
    createdAt: new Date().toISOString(),
    redeemedUsers: [],
    paymentMode: isPaid ? 'paid' : 'free',
    amountPaid: isPaid ? Number(parsedAmount.toFixed(2)) : undefined,
    recipientName: params.recipientName?.trim() || undefined,
    paymentNotes: params.paymentNotes?.trim() || undefined,
    isDirectAdminLink: true,
    audience,
    jobTitle: audience === 'candidato' ? params.jobTitle?.trim() || undefined : undefined,
    requirePhoto: Boolean(params.requirePhoto),
  };
  saveInviteLinks([newLink, ...getInviteLinks()]);
  if (!isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'upsert',
      collection: 'inviteLinks',
      id: newLink.id,
      record: newLink,
    });
  }
  return newLink;
}

export function slugifyInviteSegment(input: string): string {
  return (input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getCompanyUrlSlug(company: {
  id?: string;
  name?: string;
  accessCode?: string;
}): string {
  if (company.id && company.id.startsWith('empresa_')) {
    const suffix = company.id.slice('empresa_'.length);
    if (suffix && !/^\d+$/.test(suffix)) {
      const clean = slugifyInviteSegment(suffix);
      if (clean) return clean;
    }
  }
  if (company.accessCode) {
    const cleanCode = slugifyInviteSegment(company.accessCode.replace(/-20\d{2}$/i, ''));
    if (cleanCode) return cleanCode;
  }
  const cleanName = slugifyInviteSegment(company.name || '');
  if (cleanName) {
    return cleanName.split('-').slice(0, 2).join('-') || cleanName;
  }
  return slugifyInviteSegment(company.id || 'empresa') || 'empresa';
}

export function getTestUrlSlug(testId: string): string {
  if (testId.startsWith('bat:')) {
    return slugifyInviteSegment(testId.replace(':', '-'));
  }
  const norm = normalizeTestId(testId);
  return slugifyInviteSegment(norm);
}

const TEST_SLUG_ALIASES: Record<string, string> = {
  disc: 'disc',
  scarf: 'scarf',
  tki: 'tki',
  sei: 'sei',
  lideranca: 'competencia_lideranca',
  'competencia-lideranca': 'competencia_lideranca',
  competencia_lideranca: 'competencia_lideranca',
  mbti: 'mbti_integrado',
  'mbti-integrado': 'mbti_integrado',
  bigfive: 'bigfive',
  bigsix: 'bigfive',
  'big-six': 'bigfive',
  ysq: 'ysq',
  apego: 'apego',
  triade: 'triade',
  'origem-disc': 'origem_disc',
  mapamental: 'mapamental',
  mentalidade: 'mapamental',
  'perfil-mental': 'mapamental',
  'mindset-top': 'mindset_top',
  mindset: 'mindset_top',
  sabotadores: 'sabotadores',
  ancoras: 'ancoras',
  anchors: 'ancoras',
  'ipip-via-r': 'ipip_via_r',
  via: 'ipip_via_r',
  forcas: 'ipip_via_r',
  ie: 'ie',
  ders: 'ders',
  peap: 'peap',
  perma: 'perma',
  eneagrama: 'eneagrama',
  enneagram: 'eneagrama',
  temperamento: 'temperamento',
  tci: 'tci',
  kts: 'kts',
  reacao: 'reacao',
  neurotemperamento: 'neurotemperamento',
};

function buildKnownTestSlugEntries(): Array<{ slug: string; testIds: string[]; batteryId?: string }> {
  const entries: Array<{ slug: string; testIds: string[]; batteryId?: string }> = [];
  const seen = new Set<string>();

  const pushEntry = (slug: string, testIds: string[], batteryId?: string) => {
    const clean = slugifyInviteSegment(slug);
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    entries.push({ slug: clean, testIds, batteryId });
  };

  Object.entries(TEST_SLUG_ALIASES).forEach(([slug, tid]) => {
    pushEntry(slug, [tid]);
  });

  AVAILABLE_TESTS.forEach((t) => {
    pushEntry(getTestUrlSlug(t.id), [t.id]);
  });

  getRunnableBonusCatalogEntries().forEach((item) => {
    const bonusId = toCometBonusTestId(item.id);
    pushEntry(getTestUrlSlug(bonusId), [bonusId]);
  });

  BONUS_BLOCK_BATTERIES.forEach((bat) => {
    pushEntry(
      getTestUrlSlug(bat.id),
      bat.instrumentIds.map(toCometBonusTestId),
      bat.id
    );
  });

  return entries.sort((a, b) => b.slug.length - a.slug.length);
}

export function resolveCompanyCleanInvitePath(pathname: string): {
  companyId: string;
  companyName: string;
  testIds: string[];
  link?: InviteLink;
} | null {
  const cleaned = (pathname || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!cleaned.startsWith('assessmentcomet-')) return null;

  const rest = cleaned.slice('assessmentcomet-'.length);
  if (!rest) return null;

  const companies = getStoredCompanies();
  const slugEntries = buildKnownTestSlugEntries();

  for (const entry of slugEntries) {
    const suffix = `-${entry.slug}`;
    if (!rest.endsWith(suffix)) continue;
    const companySlugCandidate = rest.slice(0, rest.length - suffix.length);
    if (!companySlugCandidate) continue;

    const matchedCompany = companies.find((c) => {
      const primarySlug = getCompanyUrlSlug(c);
      const fullNameSlug = slugifyInviteSegment(c.name);
      const idSlug = slugifyInviteSegment(c.id);
      const codeSlug = slugifyInviteSegment(c.accessCode);
      const codePrefixSlug = slugifyInviteSegment(c.accessCode.replace(/-20\d{2}$/i, ''));
      return (
        primarySlug === companySlugCandidate ||
        fullNameSlug === companySlugCandidate ||
        idSlug === companySlugCandidate ||
        codeSlug === companySlugCandidate ||
        codePrefixSlug === companySlugCandidate
      );
    });

    if (matchedCompany) {
      const normalizedIds = entry.testIds.map(normalizeTestId);
      const existingLink = getInviteLinks().find(
        (l) =>
          l.type === 'company' &&
          l.companyId === matchedCompany.id &&
          l.active &&
          l.testIds.length === normalizedIds.length &&
          normalizedIds.every((id) => l.testIds.map(normalizeTestId).includes(id))
      );

      return {
        companyId: matchedCompany.id,
        companyName: matchedCompany.name,
        testIds: normalizedIds,
        link: existingLink,
      };
    }
  }

  return null;
}

export function createCompanyTestInviteLink(params: {
  companyId: string;
  companyName: string;
  testId?: string;
  testIds?: string[];
  label?: string;
  audience?: 'colaborador' | 'candidato';
  jobTitle?: string;
  department?: string;
  requirePhoto?: boolean;
}): InviteLink {
  const rawList =
    params.testIds && params.testIds.length > 0
      ? params.testIds
      : params.testId
      ? [params.testId]
      : ['disc'];
  const normalizedIds = Array.from(new Set(rawList.map(normalizeTestId)));
  const audience = params.audience === 'candidato' ? 'candidato' : 'colaborador';
  const jobTitle = audience === 'candidato' ? params.jobTitle?.trim() || undefined : undefined;
  const department = params.department?.trim() || undefined;
  const requirePhoto = Boolean(params.requirePhoto);

  const existing = getInviteLinks().find(
    (l) =>
      l.type === 'company' &&
      l.companyId === params.companyId &&
      l.active &&
      (l.audience || 'colaborador') === audience &&
      Boolean(l.requirePhoto) === requirePhoto &&
      (l.jobTitle || '') === (jobTitle || '') &&
      (l.department || '') === (department || '') &&
      l.testIds.length === normalizedIds.length &&
      normalizedIds.every((id) => l.testIds.map(normalizeTestId).includes(id))
  );
  if (existing) return existing;

  const firstSlug = normalizedIds[0] || 'disc';
  const prefix = audience === 'candidato' ? 'CAND' : 'EMP';
  const newLink: InviteLink = {
    id: `inv_emp_${Date.now()}_${firstSlug}_${Math.random().toString(36).slice(2, 5)}`,
    token: generateToken(`${prefix}-${firstSlug.toUpperCase().slice(0, 5)}`),
    type: 'company',
    label:
      params.label ||
      `${params.companyName} — ${firstSlug.toUpperCase()}${department ? ` · ${department}` : ''}${audience === 'candidato' ? ` (Candidato${jobTitle ? `: ${jobTitle}` : ''})` : ''}`,
    testIds: normalizedIds,
    companyId: params.companyId,
    companyName: params.companyName,
    maxUses: null,
    usedCount: 0,
    active: true,
    createdAt: new Date().toISOString(),
    redeemedUsers: [],
    audience,
    jobTitle,
    department,
    requirePhoto,
  };
  saveInviteLinks([newLink, ...getInviteLinks()]);
  if (!isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'upsert',
      collection: 'inviteLinks',
      id: newLink.id,
      record: newLink,
    });
  }
  return newLink;
}

export function toggleInviteLinkActive(linkId: string): InviteLink[] {
  const updated = getInviteLinks().map((l) => (l.id === linkId ? { ...l, active: !l.active } : l));
  const saved = saveInviteLinks(updated);
  const toggled = saved.find((l) => l.id === linkId);
  if (toggled && !isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'upsert',
      collection: 'inviteLinks',
      id: toggled.id,
      record: toggled,
    });
  }
  return saved;
}

export function deleteInviteLink(linkId: string): InviteLink[] {
  const updated = getInviteLinks().filter((l) => l.id !== linkId);
  const saved = saveInviteLinks(updated);
  if (!isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'delete',
      collection: 'inviteLinks',
      id: linkId,
    });
  }
  return saved;
}

export function getInviteLinkByToken(token: string): InviteLink | undefined {
  return getInviteLinks().find((l) => l.token === token);
}

export function buildCompanyCleanInviteUrl(params: {
  companyId: string;
  companyName?: string;
  testIds: string[];
}): string {
  const configuredBase = getPlatformSettings().inviteBaseUrl?.trim();
  const baseHref = configuredBase || window.location.origin;
  let url: URL;
  try {
    url = new URL(baseHref, window.location.origin);
  } catch {
    url = new URL(window.location.origin);
  }

  const company = getStoredCompanies().find(
    (c) => c.id === params.companyId || c.accessCode === params.companyId
  );
  const companySlug = getCompanyUrlSlug({
    id: params.companyId,
    name: company?.name || params.companyName,
    accessCode: company?.accessCode,
  });

  const normalizedIds = params.testIds.map(normalizeTestId);
  let testSlug = getTestUrlSlug(normalizedIds[0] || 'disc');
  if (normalizedIds.length > 1) {
    const matchedBattery = BONUS_BLOCK_BATTERIES.find((bat) => {
      const batIds = bat.instrumentIds.map(toCometBonusTestId);
      return (
        batIds.length === normalizedIds.length &&
        batIds.every((id) => normalizedIds.includes(id))
      );
    });
    if (matchedBattery) {
      testSlug = getTestUrlSlug(matchedBattery.id);
    }
  }

  const basePath =
    url.pathname && url.pathname !== '/' ? url.pathname.replace(/\/+$/, '') : '';
  url.pathname = `${basePath}/assessmentcomet-${companySlug}-${testSlug}`;
  url.search = '';
  url.hash = '';
  return url.toString();
}

export function buildInviteUrl(link: InviteLink): string {
  const hasCustomOptions =
    link.audience === 'candidato' || Boolean(link.requirePhoto) || Boolean(link.jobTitle);
  if (link.type === 'company' && link.companyId && link.testIds.length > 0 && !hasCustomOptions) {
    return buildCompanyCleanInviteUrl({
      companyId: link.companyId,
      companyName: link.companyName,
      testIds: link.testIds,
    });
  }

  const configuredBase = getPlatformSettings().inviteBaseUrl?.trim();
  const baseHref = configuredBase || window.location.origin + window.location.pathname;
  let url: URL;
  try {
    url = new URL(baseHref);
  } catch {
    url = new URL(window.location.origin + window.location.pathname);
  }
  url.searchParams.set('convite', link.token);
  if (link.testIds[0]) {
    url.searchParams.set('teste', link.testIds[0]);
  }
  return url.toString();
}

export function redeemInviteOnRegistration(params: {
  user: AuthUser;
  token?: string;
  testIds: string[];
  companyId?: string;
}): { ok: boolean; reason?: string; unlockedTestIds: string[] } {
  const normalizedTests = params.testIds.map(normalizeTestId);
  const allLinks = getInviteLinks();
  const link = params.token ? allLinks.find((l) => l.token === params.token) : undefined;

  if (link) {
    if (!link.active) {
      return { ok: false, reason: 'Este link de convite foi desativado.', unlockedTestIds: [] };
    }
    if (link.type === 'company' && link.maxUses !== null && link.usedCount >= link.maxUses) {
      return { ok: false, reason: 'Este link de convite atingiu o limite máximo de cadastros.', unlockedTestIds: [] };
    }
  }

  // If company invite, check company payment status & consume 1 credit per assigned test
  if (params.companyId) {
    const companyAccess = getUserPaymentAccessStatus({
      id: `company_check_${params.companyId}`,
      name: '',
      email: '',
      role: 'empresa',
      companyId: params.companyId,
    });
    if (!companyAccess.hasWebTestAccess) {
      return {
        ok: false,
        reason: 'O acesso corporativo desta empresa está suspenso ou pendente de regularização financeira.',
        unlockedTestIds: [],
      };
    }

    const consumed = consumeCompanyCredits(params.companyId, normalizedTests);
    if (!consumed) {
      return {
        ok: false,
        reason: 'A empresa não possui saldo disponível para este teste no momento.',
        unlockedTestIds: [],
      };
    }
  }

  // Unlock tests in user's entitlements
  const allEnt = getAllUserEntitlements();
  const key = getUserLookupKey(params.user);
  const currentEnt = getUserEntitlements(params.user);
  const mergedTests = Array.from(new Set([...currentEnt.unlockedTestIds, ...normalizedTests]));
  const mergedTokens = params.token
    ? Array.from(new Set([...currentEnt.redeemedInviteTokens, params.token]))
    : currentEnt.redeemedInviteTokens;

  allEnt[key] = {
    ...currentEnt,
    userKey: key,
    unlockedTestIds: mergedTests,
    redeemedInviteTokens: mergedTokens,
  };
  saveAllUserEntitlements(allEnt);

  // Record redemption on the invite link
  if (link) {
    const updatedLinks = allLinks.map((l) =>
      l.id === link.id
        ? {
            ...l,
            usedCount: l.usedCount + 1,
            redeemedUsers: [
              {
                userId: params.user.id,
                name: params.user.name,
                email: params.user.email,
                redeemedAt: new Date().toISOString(),
              },
              ...l.redeemedUsers,
            ],
          }
        : l
    );
    saveInviteLinks(updatedLinks);
    const updatedLink = updatedLinks.find((l) => l.id === link.id);
    if (
      updatedLink &&
      !isDemoSessionActive() &&
      (params.user.role === 'admin' || params.user.role === 'empresa')
    ) {
      void pushRecordToCloud({
        op: 'upsert',
        collection: 'inviteLinks',
        id: updatedLink.id,
        record: updatedLink,
      });
    }
  }

  return { ok: true, unlockedTestIds: normalizedTests };
}
