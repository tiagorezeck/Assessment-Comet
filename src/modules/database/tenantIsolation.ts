import { AuthUser, CompletedTestRecord } from '../../types/auth';
import type {
  CometDatabaseCollections,
  CometDatabaseSnapshot,
} from './cometDatabaseEngine';

export type TenantAccountType = 'admin' | 'pj' | 'pf';

export interface TenantScope {
  role: 'admin' | 'empresa' | 'pessoal';
  accountType: TenantAccountType;
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
  tenantKey: string;
  displayName: string;
  folderSlug: string;
  userId?: string;
  userEmail?: string;
  companyId?: string;
}

export interface TenantRegistryEntry {
  tenantKey: string;
  accountType: 'pj' | 'pf';
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
  displayName: string;
  ownerEmail?: string;
  companyId?: string;
  userId?: string;
  folderId?: string;
  folderName: string;
  driveFolderPath?: string;
  folderUrl?: string;
  spreadsheetId?: string;
  spreadsheetName?: string;
  spreadsheetUrl?: string;
  exportXlsxUrl?: string;
  testsCount: number;
  unlockedTestsCount: number;
  lastUpdatedAt: string;
}

export interface PartitionedTenantBundle {
  scope: TenantScope;
  snapshot: CometDatabaseSnapshot;
}

export function sanitizeIdentifier(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'conta';
}

export function slugifyFolderLabel(raw: string, maxLen = 28): string {
  const normalized = String(raw || 'Conta')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return (normalized || 'Conta').slice(0, maxLen);
}

function normalizeEmail(raw?: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function buildPjTenantScope(params: {
  companyId: string;
  companyName?: string;
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
  ownerEmail?: string;
  userId?: string;
}): TenantScope {
  const cid = sanitizeIdentifier(params.companyId);
  const label = params.companyName || params.companyId || 'Empresa';
  const slug = slugifyFolderLabel(label, 28);
  const isProf = params.organizationType === 'profissional';
  const prefix = isProf ? 'PROF_' : 'PJ_';
  return {
    role: 'empresa',
    accountType: 'pj',
    organizationType: params.organizationType || 'empresa',
    tenantKey: `pj_${cid}`,
    displayName: label,
    folderSlug: `${prefix}${slug}__${cid.slice(0, 24)}`,
    companyId: params.companyId,
    userEmail: params.ownerEmail,
    userId: params.userId,
  };
}

export function buildPfTenantScope(params: {
  userId?: string;
  email?: string;
  name?: string;
}): TenantScope {
  const emailLow = normalizeEmail(params.email);
  const rawIdentity = emailLow || params.userId || 'usuario';
  const idPart = sanitizeIdentifier(rawIdentity);
  const label = params.name || emailLow || params.userId || 'Usuario';
  const slug = slugifyFolderLabel(label, 28);
  return {
    role: 'pessoal',
    accountType: 'pf',
    tenantKey: `pf_${idPart.slice(0, 48)}`,
    displayName: label,
    folderSlug: `PF_${slug}__${idPart.slice(0, 24)}`,
    userId: params.userId,
    userEmail: emailLow || undefined,
  };
}

/**
 * Resolve o escopo isolado do usuário autenticado:
 * - Admin -> '_Admin_Master' (visão total)
 * - Empresa (PJ) -> 'PJ_<Empresa>__<companyId>'
 * - Pessoa Física (PF) -> 'PF_<Nome>__<emailOrId>'
 */
export function resolveTenantScopeForUser(
  user: AuthUser | null | undefined
): TenantScope | null {
  if (!user) return null;

  if (user.role === 'admin') {
    return {
      role: 'admin',
      accountType: 'admin',
      tenantKey: '_admin_master',
      displayName: user.name || 'Administrador Master',
      folderSlug: '_Admin_Master',
      userId: user.id,
      userEmail: user.email,
    };
  }

  if (user.role === 'empresa') {
    const cid = user.companyId || sanitizeIdentifier(user.email || user.id);
    return buildPjTenantScope({
      companyId: cid,
      companyName: user.companyName || user.name,
      ownerEmail: user.email,
      userId: user.id,
    });
  }

  return buildPfTenantScope({
    userId: user.id,
    email: user.email,
    name: user.name,
  });
}

function recordBelongsToPfUser(
  rec: CompletedTestRecord,
  userId?: string,
  emailLow?: string
): boolean {
  if (userId && rec.participantId && rec.participantId === userId) return true;
  if (
    emailLow &&
    rec.participantEmail &&
    normalizeEmail(rec.participantEmail) === emailLow
  ) {
    return true;
  }
  return false;
}

/**
 * Filtra um snapshot completo para conter ESTRITAMENTE os dados permitidos ao usuário atual.
 * Garante que contas PF e PJ nunca enviem ou recebam registros de outras empresas/pessoas.
 */
export function filterSnapshotForUser(
  snap: CometDatabaseSnapshot,
  user: AuthUser | null | undefined
): CometDatabaseSnapshot {
  if (!user || user.role === 'admin') {
    return snap;
  }

  const col = snap.collections;
  const emailLow = normalizeEmail(user.email);

  if (user.role === 'empresa') {
    const cid = user.companyId || '';
    const companyUsers = col.managedUsers.filter(
      (u) =>
        (cid && u.companyId === cid) ||
        u.id === user.id ||
        (emailLow && normalizeEmail(u.email) === emailLow)
    );
    const allowedUserKeys = new Set<string>();
    companyUsers.forEach((u) => {
      if (u.email) allowedUserKeys.add(`email:${normalizeEmail(u.email)}`);
      if (u.id) allowedUserKeys.add(`id:${u.id}`);
    });
    if (emailLow) allowedUserKeys.add(`email:${emailLow}`);
    if (user.id) allowedUserKeys.add(`id:${user.id}`);

    const filteredEntitlements: Record<string, any> = {};
    Object.entries(col.userEntitlements || {}).forEach(([k, v]) => {
      if (allowedUserKeys.has(k.toLowerCase()) || allowedUserKeys.has(k)) {
        filteredEntitlements[k] = v;
      }
    });

    const filteredLedgers: Record<string, any> = {};
    if (cid && col.companyLedgers?.[cid]) {
      filteredLedgers[cid] = col.companyLedgers[cid];
    }

    const filteredCollections: CometDatabaseCollections = {
      companies: cid ? col.companies.filter((c) => c.id === cid) : [],
      completedTests: cid
        ? col.completedTests.filter((t) => t.companyId === cid)
        : col.completedTests.filter((t) =>
            recordBelongsToPfUser(t, user.id, emailLow)
          ),
      managedUsers: companyUsers,
      platformSettings: col.platformSettings,
      releaseRules: col.releaseRules,
      leadPackages: col.leadPackages,
      companyPlans: col.companyPlans,
      companyLedgers: filteredLedgers,
      inviteLinks: cid
        ? col.inviteLinks.filter((lk) => lk.companyId === cid)
        : [],
      userEntitlements: filteredEntitlements,
      contracts: col.contracts.filter(
        (ct) =>
          (cid && ct.clientId === cid) ||
          ct.clientId === user.id ||
          (emailLow && normalizeEmail(ct.clientEmail) === emailLow)
      ),
      invoices: col.invoices.filter(
        (inv) =>
          (cid && inv.clientId === cid) ||
          inv.clientId === user.id ||
          (emailLow && normalizeEmail(inv.clientEmail) === emailLow)
      ),
    };

    return {
      ...snap,
      collections: filteredCollections,
    };
  }

  // Perfil Pessoal (PF): estritamente seus próprios testes, compras, contratos e perfil
  const myUserKeys = new Set<string>();
  if (emailLow) myUserKeys.add(`email:${emailLow}`);
  if (user.id) myUserKeys.add(`id:${user.id}`);

  const myEntitlements: Record<string, any> = {};
  Object.entries(col.userEntitlements || {}).forEach(([k, v]) => {
    if (myUserKeys.has(k.toLowerCase()) || myUserKeys.has(k)) {
      myEntitlements[k] = v;
    }
  });

  const pfCollections: CometDatabaseCollections = {
    companies: user.companyId
      ? col.companies.filter((c) => c.id === user.companyId)
      : [],
    completedTests: col.completedTests.filter((t) =>
      recordBelongsToPfUser(t, user.id, emailLow)
    ),
    managedUsers: col.managedUsers.filter(
      (u) =>
        u.id === user.id ||
        (emailLow && normalizeEmail(u.email) === emailLow)
    ),
    platformSettings: col.platformSettings,
    releaseRules: col.releaseRules,
    leadPackages: col.leadPackages,
    companyPlans: col.companyPlans,
    companyLedgers: {},
    inviteLinks: [],
    userEntitlements: myEntitlements,
    contracts: col.contracts.filter(
      (ct) =>
        ct.clientId === user.id ||
        (emailLow && normalizeEmail(ct.clientEmail) === emailLow)
    ),
    invoices: col.invoices.filter(
      (inv) =>
        inv.clientId === user.id ||
        (emailLow && normalizeEmail(inv.clientEmail) === emailLow)
    ),
  };

  return {
    ...snap,
    collections: pfCollections,
  };
}

/**
 * Particiona o snapshot completo em pastas/planilhas individuais (1 por Empresa PJ + 1 por Usuário PF).
 * Garante que todos os testes da empresa (2 ou 1.000) caiam na mesma pasta PJ e os do usuário PF na sua pasta PF.
 */
export function partitionSnapshotIntoTenantBundles(
  masterSnap: CometDatabaseSnapshot
): PartitionedTenantBundle[] {
  const col = masterSnap.collections;
  const bundles: PartitionedTenantBundle[] = [];

  // 1. Contas Empresariais (PJ) — 1 pasta + 1 planilha por empresa
  const companyIdsHandled = new Set<string>();
  const companyList = Array.isArray(col.companies) ? col.companies : [];

  companyList.forEach((comp) => {
    if (!comp || !comp.id) return;
    companyIdsHandled.add(comp.id);

    const managerUser = col.managedUsers.find(
      (u) => u.role === 'empresa' && u.companyId === comp.id
    );
    const scope = buildPjTenantScope({
      companyId: comp.id,
      companyName: comp.name,
      ownerEmail: managerUser?.email,
      userId: managerUser?.id,
    });

    const companyTests = col.completedTests.filter((t) => t.companyId === comp.id);
    const companyUsers = col.managedUsers.filter((u) => u.companyId === comp.id);
    const companyLinks = col.inviteLinks.filter((lk) => lk.companyId === comp.id);
    const companyLedger = col.companyLedgers?.[comp.id];

    const compEmails = new Set<string>();
    companyUsers.forEach((u) => {
      if (u.email) compEmails.add(normalizeEmail(u.email));
    });
    if (managerUser?.email) compEmails.add(normalizeEmail(managerUser.email));

    const compEnts: Record<string, any> = {};
    Object.entries(col.userEntitlements || {}).forEach(([k, v]) => {
      const kLow = k.toLowerCase();
      const emailPart = kLow.startsWith('email:') ? kLow.slice(6) : '';
      if (
        (emailPart && compEmails.has(emailPart)) ||
        (managerUser?.id && k === `id:${managerUser.id}`)
      ) {
        compEnts[k] = v;
      }
    });

    const compContracts = col.contracts.filter(
      (ct) =>
        ct.clientId === comp.id ||
        (managerUser?.id && ct.clientId === managerUser.id) ||
        (ct.clientEmail && compEmails.has(normalizeEmail(ct.clientEmail)))
    );
    const compInvoices = col.invoices.filter(
      (inv) =>
        inv.clientId === comp.id ||
        (managerUser?.id && inv.clientId === managerUser.id) ||
        (inv.clientEmail && compEmails.has(normalizeEmail(inv.clientEmail)))
    );

    bundles.push({
      scope,
      snapshot: {
        ...masterSnap,
        collections: {
          companies: [comp],
          completedTests: companyTests,
          managedUsers: companyUsers,
          platformSettings: col.platformSettings,
          releaseRules: col.releaseRules,
          leadPackages: col.leadPackages,
          companyPlans: col.companyPlans,
          companyLedgers: companyLedger ? { [comp.id]: companyLedger } : {},
          inviteLinks: companyLinks,
          userEntitlements: compEnts,
          contracts: compContracts,
          invoices: compInvoices,
        },
      },
    });
  });

  // 2. Contas Individuais (PF) — 1 pasta + 1 planilha por usuário pessoal independente
  const pfIndex = new Map<
    string,
    {
      scope: TenantScope;
      emails: Set<string>;
      userIds: Set<string>;
    }
  >();

  const registerPfAccount = (params: {
    userId?: string;
    email?: string;
    name?: string;
  }) => {
    const scope = buildPfTenantScope(params);
    let entry = pfIndex.get(scope.tenantKey);
    if (!entry) {
      entry = {
        scope,
        emails: new Set<string>(),
        userIds: new Set<string>(),
      };
      pfIndex.set(scope.tenantKey, entry);
    }
    if (params.email) entry.emails.add(normalizeEmail(params.email));
    if (params.userId) entry.userIds.add(params.userId);
    return entry;
  };

  col.managedUsers.forEach((u) => {
    if (u.role === 'admin' || u.role === 'empresa') return;
    registerPfAccount({ userId: u.id, email: u.email, name: u.name });
  });

  col.completedTests.forEach((t) => {
    if (t.companyId && companyIdsHandled.has(t.companyId)) return;
    if (t.participantEmail || t.participantId || t.participantName) {
      registerPfAccount({
        userId: t.participantId,
        email: t.participantEmail,
        name: t.participantName,
      });
    }
  });

  Object.keys(col.userEntitlements || {}).forEach((k) => {
    if (k.startsWith('email:')) {
      const email = k.slice(6);
      const isCompanyManager = col.managedUsers.some(
        (u) => u.role === 'empresa' && normalizeEmail(u.email) === normalizeEmail(email)
      );
      if (!isCompanyManager) {
        registerPfAccount({ email, name: email.split('@')[0] });
      }
    }
  });

  pfIndex.forEach((entry) => {
    const { scope, emails, userIds } = entry;
    const pfTests = col.completedTests.filter((t) => {
      if (t.participantId && userIds.has(t.participantId)) return true;
      if (t.participantEmail && emails.has(normalizeEmail(t.participantEmail))) return true;
      return false;
    });
    const pfUsers = col.managedUsers.filter(
      (u) =>
        (u.id && userIds.has(u.id)) ||
        (u.email && emails.has(normalizeEmail(u.email)))
    );
    const pfEnts: Record<string, any> = {};
    Object.entries(col.userEntitlements || {}).forEach(([k, v]) => {
      const low = k.toLowerCase();
      if (
        (low.startsWith('email:') && emails.has(low.slice(6))) ||
        (low.startsWith('id:') && userIds.has(k.slice(3)))
      ) {
        pfEnts[k] = v;
      }
    });
    const pfContracts = col.contracts.filter(
      (ct) =>
        (ct.clientId && userIds.has(ct.clientId)) ||
        (ct.clientEmail && emails.has(normalizeEmail(ct.clientEmail)))
    );
    const pfInvoices = col.invoices.filter(
      (inv) =>
        (inv.clientId && userIds.has(inv.clientId)) ||
        (inv.clientEmail && emails.has(normalizeEmail(inv.clientEmail)))
    );

    bundles.push({
      scope,
      snapshot: {
        ...masterSnap,
        collections: {
          companies: [],
          completedTests: pfTests,
          managedUsers: pfUsers,
          platformSettings: col.platformSettings,
          releaseRules: col.releaseRules,
          leadPackages: col.leadPackages,
          companyPlans: col.companyPlans,
          companyLedgers: {},
          inviteLinks: [],
          userEntitlements: pfEnts,
          contracts: pfContracts,
          invoices: pfInvoices,
        },
      },
    });
  });

  return bundles;
}
