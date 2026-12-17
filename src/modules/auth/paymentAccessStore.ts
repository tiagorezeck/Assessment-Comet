import { AuthUser } from '../../types/auth';
import { getManagedUsers, saveAllManagedUsers } from './userAdminStore';
import { getContracts, getInvoices, saveAllContracts, saveAllInvoices } from './financialStore';
import { getPlatformSettings } from './settingsStore';
import { isDemoSessionActive } from './demoSessionStore';

export type PaymentBlockReason =
  | 'active'
  | 'user_blocked'
  | 'contract_suspended'
  | 'invoice_overdue'
  | 'none';

export interface PaymentAccessStatus {
  hasWebTestAccess: boolean;
  isReadOnlyLocalMode: boolean;
  reasonType: PaymentBlockReason;
  reasonLabel: string | null;
  overdueAmount?: number;
  overdueInvoicesCount?: number;
}

function isPastGracePeriod(dueDateStr: string, graceDays: number): boolean {
  if (!dueDateStr) return false;
  const due = new Date(`${dueDateStr}T23:59:59`);
  if (Number.isNaN(due.getTime())) return false;
  const limitMs = due.getTime() + Math.max(0, graceDays) * 24 * 60 * 60 * 1000;
  return Date.now() > limitMs;
}

export function getUserPaymentAccessStatus(user: AuthUser | null): PaymentAccessStatus {
  if (!user) {
    return {
      hasWebTestAccess: false,
      isReadOnlyLocalMode: false,
      reasonType: 'none',
      reasonLabel: null,
    };
  }

  // Administrador Master e Sessão Demo isolada mantêm acesso pleno à plataforma web
  if (user.role === 'admin' || isDemoSessionActive()) {
    return {
      hasWebTestAccess: true,
      isReadOnlyLocalMode: false,
      reasonType: 'active',
      reasonLabel: null,
    };
  }

  const normalizedEmail = (user.email || '').trim().toLowerCase();
  const companyId = user.companyId;
  const managedUsers = getManagedUsers();
  const matchedUser = managedUsers.find(
    (u) => u.id === user.id || (normalizedEmail && u.email.toLowerCase() === normalizedEmail)
  );

  if (matchedUser?.status === 'blocked') {
    return {
      hasWebTestAccess: false,
      isReadOnlyLocalMode: true,
      reasonType: 'user_blocked',
      reasonLabel: 'Acesso web bloqueado · Modo somente leitura dos resultados locais.',
    };
  }

  const contracts = getContracts();
  const invoices = getInvoices();
  const settings = getPlatformSettings();
  const graceDays = Number(settings?.graceDaysOverdue ?? 5);

  const matchesAccount = (clientId?: string, clientEmail?: string) => {
    if (clientId && (clientId === user.id || (companyId && clientId === companyId))) {
      return true;
    }
    if (normalizedEmail && clientEmail && clientEmail.trim().toLowerCase() === normalizedEmail) {
      return true;
    }
    return false;
  };

  const accountContracts = contracts.filter((c) => matchesAccount(c.clientId, c.clientEmail));
  const accountInvoices = invoices.filter((inv) => matchesAccount(inv.clientId, inv.clientEmail));

  const suspendedContract = accountContracts.find(
    (c) => c.status === 'suspenso' || c.status === 'encerrado'
  );
  if (suspendedContract) {
    return {
      hasWebTestAccess: false,
      isReadOnlyLocalMode: true,
      reasonType: 'contract_suspended',
      reasonLabel:
        suspendedContract.status === 'encerrado'
          ? 'Contrato encerrado · Acesso web desativado (resultados locais preservados).'
          : 'Assinatura suspensa · Acesso web desativado (resultados locais preservados).',
    };
  }

  const overdueInvoices = accountInvoices.filter(
    (inv) =>
      inv.status === 'em_debito' ||
      (inv.status === 'pendente' && isPastGracePeriod(inv.dueDate, graceDays))
  );

  if (overdueInvoices.length > 0) {
    const overdueAmount = overdueInvoices.reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);
    return {
      hasWebTestAccess: false,
      isReadOnlyLocalMode: true,
      reasonType: 'invoice_overdue',
      overdueAmount,
      overdueInvoicesCount: overdueInvoices.length,
      reasonLabel:
        'Pagamento pendente/em débito · Novos testes bloqueados; resultados locais liberados para consulta.',
    };
  }

  return {
    hasWebTestAccess: true,
    isReadOnlyLocalMode: false,
    reasonType: 'active',
    reasonLabel: null,
  };
}

/**
 * Regulariza imediatamente assinatura/acesso após pagamento online em Ofertas ou Loja.
 */
export function reactivateClientAccessOnPayment(params: {
  clientId?: string;
  clientEmail?: string;
  companyId?: string;
}) {
  const emailLower = (params.clientEmail || '').trim().toLowerCase();
  const matches = (id?: string, email?: string) => {
    if (id && (id === params.clientId || (params.companyId && id === params.companyId))) return true;
    if (emailLower && email && email.trim().toLowerCase() === emailLower) return true;
    return false;
  };

  // 1. Reativa usuário caso estivesse bloqueado por inadimplência
  const users = getManagedUsers();
  let usersChanged = false;
  const nextUsers = users.map((u) => {
    if (u.status === 'blocked' && matches(u.id, u.email)) {
      usersChanged = true;
      return { ...u, status: 'active' as const };
    }
    return u;
  });
  if (usersChanged) {
    saveAllManagedUsers(nextUsers);
  }

  // 2. Reativa contratos suspensos do cliente/empresa
  const contracts = getContracts();
  let contractsChanged = false;
  const nextContracts = contracts.map((c) => {
    if ((c.status === 'suspenso' || c.status === 'encerrado') && matches(c.clientId, c.clientEmail)) {
      contractsChanged = true;
      return { ...c, status: 'ativo' as const };
    }
    return c;
  });
  if (contractsChanged) {
    saveAllContracts(nextContracts);
  }

  // 3. Quita eventuais faturas em débito anteriores quando o usuário conclui nova compra de regularização
  const invoices = getInvoices();
  let invoicesChanged = false;
  const paidAt = new Date().toISOString();
  const nextInvoices = invoices.map((inv) => {
    if (inv.status === 'em_debito' && matches(inv.clientId, inv.clientEmail)) {
      invoicesChanged = true;
      return { ...inv, status: 'pago' as const, paidAt };
    }
    return inv;
  });
  if (invoicesChanged) {
    saveAllInvoices(nextInvoices);
  }
}
