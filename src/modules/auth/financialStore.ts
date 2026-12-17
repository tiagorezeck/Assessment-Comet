import {
  BillingCycle,
  ContractRecord,
  ContractStatus,
  InvoiceRecord,
  InvoiceStatus,
  PaymentMethod,
} from '../../types/auth';
import {
  isDemoSessionActive,
  readStoreItem,
  writeStoreItem,
} from './demoSessionStore';

const STORAGE_KEY_CONTRACTS = 'comet_financial_contracts_v1';
const STORAGE_KEY_INVOICES = 'comet_financial_invoices_v1';
export const FINANCIAL_EVENT = 'comet_financial_change';

function emitFinancialChange() {
  try {
    window.dispatchEvent(new CustomEvent(FINANCIAL_EVENT));
  } catch {
    // ignore
  }
}

const INITIAL_CONTRACTS: ContractRecord[] = [
  {
    id: 'ct_nexus_01',
    contractNumber: 'CT-2026-001',
    clientType: 'empresa',
    clientId: 'empresa_nexus',
    clientName: 'Nexus Inovação Corporativa',
    clientEmail: 'rh@nexuscorp.com.br',
    planOrPackageName: 'Plano Liderança & Sinergia (50x DISC + 25x SCARF + 25x TKI)',
    value: 4290,
    billingCycle: 'mensal',
    startDate: '2026-01-15',
    endDate: '2027-01-15',
    dueDay: 10,
    status: 'ativo',
    autoRenew: true,
    notes: 'Contrato corporativo anual com faturamento mensal recorrente.',
  },
  {
    id: 'ct_tech_02',
    contractNumber: 'CT-2026-002',
    clientType: 'empresa',
    clientId: 'empresa_tech',
    clientName: 'Tech Solutions Brasil',
    clientEmail: 'people@techsolutions.com.br',
    planOrPackageName: 'Pacote Corporativo DISC 50 Avaliações',
    value: 1990,
    billingCycle: 'mensal',
    startDate: '2026-02-01',
    endDate: '2026-12-31',
    dueDay: 5,
    status: 'renovacao',
    autoRenew: true,
    notes: 'Em negociação para upgrade para plano completo 25 testes.',
  },
  {
    id: 'ct_acme_03',
    contractNumber: 'CT-2026-003',
    clientType: 'empresa',
    clientId: 'empresa_acme',
    clientName: 'Acme Global Consultoria',
    clientEmail: 'talentos@acmeglobal.com.br',
    planOrPackageName: 'Plano Bem-Estar & Realização (30x PERMA + IE + PEAP)',
    value: 2890,
    billingCycle: 'mensal',
    startDate: '2026-03-10',
    endDate: '2027-03-10',
    dueDay: 10,
    status: 'suspenso',
    autoRenew: false,
    notes: 'Suspenso automaticamente após 2 faturas vencidas sem baixa.',
  },
  {
    id: 'ct_lead_carlos',
    contractNumber: 'CT-2026-004',
    clientType: 'pessoal',
    clientId: 'user_pessoal_carlos',
    clientName: 'Carlos Eduardo Silva',
    clientEmail: 'carlos.silva@email.com',
    planOrPackageName: 'Combo Duplo — Comportamento & Neurociência',
    value: 149,
    billingCycle: 'avulso',
    startDate: '2026-10-08',
    endDate: '2027-10-08',
    dueDay: 8,
    status: 'ativo',
    autoRenew: false,
  },
];

const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv_2026_101',
    invoiceNumber: 'FAT-2026-101',
    contractId: 'ct_nexus_01',
    clientType: 'empresa',
    clientId: 'empresa_nexus',
    clientName: 'Nexus Inovação Corporativa',
    clientEmail: 'rh@nexuscorp.com.br',
    description: 'Mensalidade Setembro/2026 · Plano Liderança & Sinergia',
    amount: 4290,
    dueDate: '2026-09-10',
    paidAt: '2026-09-09T14:20:00Z',
    paymentMethod: 'PIX',
    status: 'pago',
  },
  {
    id: 'inv_2026_102',
    invoiceNumber: 'FAT-2026-102',
    contractId: 'ct_nexus_01',
    clientType: 'empresa',
    clientId: 'empresa_nexus',
    clientName: 'Nexus Inovação Corporativa',
    clientEmail: 'rh@nexuscorp.com.br',
    description: 'Mensalidade Outubro/2026 · Plano Liderança & Sinergia',
    amount: 4290,
    dueDate: '2026-10-10',
    paidAt: '2026-10-10T10:12:00Z',
    paymentMethod: 'Boleto',
    status: 'pago',
  },
  {
    id: 'inv_2026_103',
    invoiceNumber: 'FAT-2026-103',
    contractId: 'ct_nexus_01',
    clientType: 'empresa',
    clientId: 'empresa_nexus',
    clientName: 'Nexus Inovação Corporativa',
    clientEmail: 'rh@nexuscorp.com.br',
    description: 'Mensalidade Novembro/2026 · Plano Liderança & Sinergia',
    amount: 4290,
    dueDate: '2026-11-10',
    paidAt: '2026-11-08T16:40:00Z',
    paymentMethod: 'PIX',
    status: 'pago',
  },
  {
    id: 'inv_2026_104',
    invoiceNumber: 'FAT-2026-104',
    contractId: 'ct_tech_02',
    clientType: 'empresa',
    clientId: 'empresa_tech',
    clientName: 'Tech Solutions Brasil',
    clientEmail: 'people@techsolutions.com.br',
    description: 'Mensalidade Outubro/2026 · Pacote DISC 50',
    amount: 1990,
    dueDate: '2026-10-05',
    paidAt: '2026-10-05T11:00:00Z',
    paymentMethod: 'Transferência',
    status: 'pago',
  },
  {
    id: 'inv_2026_105',
    invoiceNumber: 'FAT-2026-105',
    contractId: 'ct_tech_02',
    clientType: 'empresa',
    clientId: 'empresa_tech',
    clientName: 'Tech Solutions Brasil',
    clientEmail: 'people@techsolutions.com.br',
    description: 'Mensalidade Novembro/2026 · Pacote DISC 50',
    amount: 1990,
    dueDate: '2026-11-25',
    paymentMethod: 'Boleto',
    status: 'pendente',
  },
  {
    id: 'inv_2026_106',
    invoiceNumber: 'FAT-2026-106',
    contractId: 'ct_acme_03',
    clientType: 'empresa',
    clientId: 'empresa_acme',
    clientName: 'Acme Global Consultoria',
    clientEmail: 'talentos@acmeglobal.com.br',
    description: 'Mensalidade Outubro/2026 · Plano Bem-Estar & Realização',
    amount: 2890,
    dueDate: '2026-10-10',
    paymentMethod: 'Boleto',
    status: 'em_debito',
  },
  {
    id: 'inv_2026_107',
    invoiceNumber: 'FAT-2026-107',
    contractId: 'ct_acme_03',
    clientType: 'empresa',
    clientId: 'empresa_acme',
    clientName: 'Acme Global Consultoria',
    clientEmail: 'talentos@acmeglobal.com.br',
    description: 'Mensalidade Novembro/2026 · Plano Bem-Estar & Realização',
    amount: 2890,
    dueDate: '2026-11-10',
    paymentMethod: 'Boleto',
    status: 'em_debito',
  },
  {
    id: 'inv_2026_108',
    invoiceNumber: 'FAT-2026-108',
    contractId: 'ct_lead_carlos',
    clientType: 'pessoal',
    clientId: 'user_pessoal_carlos',
    clientName: 'Carlos Eduardo Silva',
    clientEmail: 'carlos.silva@email.com',
    description: 'Compra Avulsa · Combo Duplo DISC + SCARF',
    amount: 149,
    dueDate: '2026-10-08',
    paidAt: '2026-10-08T19:05:00Z',
    paymentMethod: 'Cartão',
    status: 'pago',
  },
  {
    id: 'inv_2026_109',
    invoiceNumber: 'FAT-2026-109',
    clientType: 'pessoal',
    clientId: 'lead_patricia_m',
    clientName: 'Patrícia Menezes',
    clientEmail: 'patricia.menezes@consultoria.com',
    description: 'Pacote Jornada Completa COMET (20 Avaliações)',
    amount: 497,
    dueDate: '2026-11-04',
    paymentMethod: 'Boleto',
    status: 'em_debito',
  },
  {
    id: 'inv_2026_110',
    invoiceNumber: 'FAT-2026-110',
    clientType: 'pessoal',
    clientId: 'lead_henrique_v',
    clientName: 'Henrique Vasconcelos',
    clientEmail: 'henrique.v@lideranca.br',
    description: 'Trilha Completa de Inteligência Emocional',
    amount: 279,
    dueDate: '2026-11-14',
    paidAt: '2026-11-14T15:30:00Z',
    paymentMethod: 'PIX',
    status: 'pago',
  },
];

export function getContracts(): ContractRecord[] {
  try {
    const raw = readStoreItem(STORAGE_KEY_CONTRACTS);
    if (raw) {
      const parsed: ContractRecord[] = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  if (!isDemoSessionActive()) {
    return [];
  }
  writeStoreItem(STORAGE_KEY_CONTRACTS, JSON.stringify(INITIAL_CONTRACTS));
  return INITIAL_CONTRACTS;
}

export function saveAllContracts(list: ContractRecord[]): ContractRecord[] {
  writeStoreItem(STORAGE_KEY_CONTRACTS, JSON.stringify(list));
  emitFinancialChange();
  return list;
}

export function saveContract(contract: ContractRecord): ContractRecord[] {
  const current = getContracts();
  const exists = current.some((c) => c.id === contract.id);
  const updated = exists
    ? current.map((c) => (c.id === contract.id ? contract : c))
    : [contract, ...current];
  return saveAllContracts(updated);
}

export function updateContractStatus(contractId: string, status: ContractStatus): ContractRecord[] {
  const current = getContracts();
  return saveAllContracts(
    current.map((c) => (c.id === contractId ? { ...c, status } : c))
  );
}

export function deleteContract(contractId: string): ContractRecord[] {
  const current = getContracts();
  return saveAllContracts(current.filter((c) => c.id !== contractId));
}

export function getInvoices(): InvoiceRecord[] {
  try {
    const raw = readStoreItem(STORAGE_KEY_INVOICES);
    if (raw) {
      const parsed: InvoiceRecord[] = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  if (!isDemoSessionActive()) {
    return [];
  }
  writeStoreItem(STORAGE_KEY_INVOICES, JSON.stringify(INITIAL_INVOICES));
  return INITIAL_INVOICES;
}

export function saveAllInvoices(list: InvoiceRecord[]): InvoiceRecord[] {
  writeStoreItem(STORAGE_KEY_INVOICES, JSON.stringify(list));
  emitFinancialChange();
  return list;
}

export function saveInvoice(invoice: InvoiceRecord): InvoiceRecord[] {
  const current = getInvoices();
  const exists = current.some((i) => i.id === invoice.id);
  const updated = exists
    ? current.map((i) => (i.id === invoice.id ? invoice : i))
    : [invoice, ...current];
  return saveAllInvoices(updated);
}

export function updateInvoiceStatus(
  invoiceId: string,
  status: InvoiceStatus,
  paymentMethod?: PaymentMethod
): InvoiceRecord[] {
  const current = getInvoices();
  const updated = current.map((inv) => {
    if (inv.id !== invoiceId) return inv;
    return {
      ...inv,
      status,
      paymentMethod: paymentMethod || inv.paymentMethod,
      paidAt: status === 'pago' ? inv.paidAt || new Date().toISOString() : undefined,
    };
  });
  return saveAllInvoices(updated);
}

export function deleteInvoice(invoiceId: string): InvoiceRecord[] {
  const current = getInvoices();
  return saveAllInvoices(current.filter((inv) => inv.id !== invoiceId));
}

export function recordAutomatedPurchaseInvoice(params: {
  clientType: 'empresa' | 'pessoal';
  clientId: string;
  clientName: string;
  clientEmail?: string;
  description: string;
  amount: number;
  paymentMethod?: PaymentMethod;
}) {
  if (params.amount <= 0) return;
  const current = getInvoices();
  const num = 111 + current.length;
  const nowIso = new Date().toISOString();
  const inv: InvoiceRecord = {
    id: `inv_auto_${Date.now()}`,
    invoiceNumber: `FAT-2026-${num}`,
    clientType: params.clientType,
    clientId: params.clientId,
    clientName: params.clientName,
    clientEmail: params.clientEmail,
    description: params.description,
    amount: params.amount,
    dueDate: nowIso.slice(0, 10),
    paidAt: nowIso,
    paymentMethod: params.paymentMethod || 'PIX',
    status: 'pago',
  };
  saveAllInvoices([inv, ...current]);
}

export function createInvoiceFromContract(contract: ContractRecord): InvoiceRecord[] {
  const current = getInvoices();
  const num = 111 + current.length;
  const today = new Date();
  const dueDate = new Date(today.getFullYear(), today.getMonth(), Math.min(28, Math.max(1, contract.dueDay || 10)));
  const inv: InvoiceRecord = {
    id: `inv_${Date.now()}`,
    invoiceNumber: `FAT-${today.getFullYear()}-${num}`,
    contractId: contract.id,
    clientType: contract.clientType,
    clientId: contract.clientId,
    clientName: contract.clientName,
    clientEmail: contract.clientEmail,
    description: `${contract.planOrPackageName} (${contract.contractNumber})`,
    amount: contract.value,
    dueDate: dueDate.toISOString().slice(0, 10),
    paymentMethod: 'Boleto',
    status: 'pendente',
  };
  return saveAllInvoices([inv, ...current]);
}

export interface FinancialSummaryMetrics {
  totalPaid: number;
  totalOverdue: number;
  totalPending: number;
  activeMrr: number;
  activeContractsCount: number;
  overdueClientsCount: number;
  defaultRatePercent: number;
  avgTicket: number;
  monthlySeries: { month: string; recebido: number; emDebito: number; pendente: number }[];
  originBreakdown: { name: string; value: number }[];
}

export function computeFinancialSummary(
  contracts: ContractRecord[],
  invoices: InvoiceRecord[]
): FinancialSummaryMetrics {
  const paidInvoices = invoices.filter((i) => i.status === 'pago');
  const overdueInvoices = invoices.filter((i) => i.status === 'em_debito');
  const pendingInvoices = invoices.filter((i) => i.status === 'pendente');

  const totalPaid = paidInvoices.reduce((acc, i) => acc + i.amount, 0);
  const totalOverdue = overdueInvoices.reduce((acc, i) => acc + i.amount, 0);
  const totalPending = pendingInvoices.reduce((acc, i) => acc + i.amount, 0);

  const activeContracts = contracts.filter((c) => c.status === 'ativo' || c.status === 'renovacao');
  const activeMrr = activeContracts.reduce((acc, c) => {
    const cycle: BillingCycle = c.billingCycle;
    if (cycle === 'mensal') return acc + c.value;
    if (cycle === 'anual') return acc + c.value / 12;
    return acc;
  }, 0);

  const overdueClientsCount = new Set(overdueInvoices.map((i) => i.clientName)).size;
  const totalBilled = totalPaid + totalOverdue + totalPending;
  const defaultRatePercent = totalBilled > 0 ? Math.round((totalOverdue / totalBilled) * 1000) / 10 : 0;
  const avgTicket = paidInvoices.length > 0 ? totalPaid / paidInvoices.length : 0;

  const monthLabels: Record<string, string> = {
    '06': 'Jun',
    '07': 'Jul',
    '08': 'Ago',
    '09': 'Set',
    '10': 'Out',
    '11': 'Nov',
    '12': 'Dez',
  };

  const monthBuckets = new Map<string, { month: string; recebido: number; emDebito: number; pendente: number }>();
  ['09', '10', '11'].forEach((m) => {
    monthBuckets.set(m, { month: `${monthLabels[m]}/26`, recebido: 0, emDebito: 0, pendente: 0 });
  });

  invoices.forEach((inv) => {
    const monthKey = (inv.dueDate || '').slice(5, 7);
    if (!monthKey) return;
    if (!monthBuckets.has(monthKey)) {
      monthBuckets.set(monthKey, {
        month: `${monthLabels[monthKey] || monthKey}/26`,
        recebido: 0,
        emDebito: 0,
        pendente: 0,
      });
    }
    const bucket = monthBuckets.get(monthKey)!;
    if (inv.status === 'pago') bucket.recebido += inv.amount;
    else if (inv.status === 'em_debito') bucket.emDebito += inv.amount;
    else if (inv.status === 'pendente') bucket.pendente += inv.amount;
  });

  const empresaTotal = paidInvoices
    .filter((i) => i.clientType === 'empresa')
    .reduce((acc, i) => acc + i.amount, 0);
  const pessoalTotal = paidInvoices
    .filter((i) => i.clientType === 'pessoal')
    .reduce((acc, i) => acc + i.amount, 0);

  return {
    totalPaid,
    totalOverdue,
    totalPending,
    activeMrr,
    activeContractsCount: activeContracts.length,
    overdueClientsCount,
    defaultRatePercent,
    avgTicket,
    monthlySeries: Array.from(monthBuckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v),
    originBreakdown: [
      { name: 'Empresas (B2B)', value: empresaTotal },
      { name: 'Pessoal & Leads (B2C)', value: pessoalTotal },
    ],
  };
}
