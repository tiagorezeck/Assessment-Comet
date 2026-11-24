import { AuthUser, ManagedUserRecord, UserRole, UserStatus } from '../../types/auth';
import { DEMO_USERS, getStoredCompanies, getStoredTests } from './authStore';

const STORAGE_KEY_MANAGED_USERS = 'comet_managed_users_v1';
export const USERS_ADMIN_EVENT = 'comet_users_admin_change';

function emitUsersChange() {
  try {
    window.dispatchEvent(new CustomEvent(USERS_ADMIN_EVENT));
  } catch {
    // ignore
  }
}

function buildSeededUsers(): ManagedUserRecord[] {
  const companies = getStoredCompanies();
  const nexus = companies.find((c) => c.id === 'empresa_nexus');
  const tech = companies.find((c) => c.id === 'empresa_tech');
  const acme = companies.find((c) => c.id === 'empresa_acme');

  const base: ManagedUserRecord[] = [
    {
      id: DEMO_USERS.admin.id,
      name: DEMO_USERS.admin.name,
      email: DEMO_USERS.admin.email,
      role: 'admin',
      status: 'active',
      password: 'comet@admin2026',
      profissao: 'Administrador Master',
      createdAt: '2026-01-10T09:00:00Z',
      lastLoginAt: '2026-11-17T08:30:00Z',
      notes: 'Conta principal de governança da plataforma.',
    },
    {
      id: DEMO_USERS.empresa.id,
      name: DEMO_USERS.empresa.name,
      email: DEMO_USERS.empresa.email,
      role: 'empresa',
      status: 'active',
      password: 'nexus@rh2026',
      companyId: nexus?.id || 'empresa_nexus',
      companyName: nexus?.name || 'Nexus Inovação Corporativa',
      profissao: 'Diretoria de Pessoas & RH',
      whatsapp: '(11) 99210-4400',
      createdAt: '2026-01-15T10:30:00Z',
      lastLoginAt: '2026-11-16T17:15:00Z',
      notes: 'Gestor corporativo com acesso aos links e relatórios da Nexus.',
    },
    {
      id: 'user_empresa_tech',
      name: 'Coordenação RH - Tech Solutions',
      email: 'people@techsolutions.com.br',
      role: 'empresa',
      status: 'active',
      password: 'tech@rh2026',
      companyId: tech?.id || 'empresa_tech',
      companyName: tech?.name || 'Tech Solutions Brasil',
      profissao: 'People Analytics Lead',
      whatsapp: '(11) 98422-1190',
      createdAt: '2026-02-01T15:00:00Z',
      lastLoginAt: '2026-11-12T11:20:00Z',
    },
    {
      id: 'user_empresa_acme',
      name: 'Gestão de Talentos - Acme Global',
      email: 'talentos@acmeglobal.com.br',
      role: 'empresa',
      status: 'blocked',
      password: 'acme@2026',
      companyId: acme?.id || 'empresa_acme',
      companyName: acme?.name || 'Acme Global Consultoria',
      profissao: 'Consultora de RH',
      whatsapp: '(21) 97730-8812',
      createdAt: '2026-03-10T09:45:00Z',
      lastLoginAt: '2026-10-02T14:00:00Z',
      notes: 'Acesso temporariamente suspenso aguardando regularização financeira.',
    },
    {
      id: DEMO_USERS.pessoal.id,
      name: DEMO_USERS.pessoal.name,
      email: DEMO_USERS.pessoal.email,
      role: 'pessoal',
      status: 'active',
      password: 'carlos@123',
      profissao: DEMO_USERS.pessoal.profissao || 'Programador',
      whatsapp: '(11) 98765-4321',
      createdAt: '2026-10-08T19:00:00Z',
      lastLoginAt: '2026-11-15T20:10:00Z',
      notes: 'Lead pessoal com combo comportamento adquirido.',
    },
  ];

  // Sincroniza colaboradores/participantes reais presentes nos testes salvos
  const existingKeys = new Set(base.map((u) => u.email.toLowerCase()));
  const tests = getStoredTests();
  tests.forEach((rec) => {
    const email = (rec.participantEmail || `${rec.participantId || rec.id}@comet.com`).toLowerCase();
    if (existingKeys.has(email)) return;
    existingKeys.add(email);
    base.push({
      id: rec.participantId || `user_${rec.id}`,
      name: rec.participantName,
      email,
      role: 'pessoal',
      status: 'active',
      password: 'comet@2026',
      companyId: rec.companyId,
      companyName: rec.companyName,
      profissao: rec.department || 'Participante',
      createdAt: rec.completedAt,
      lastLoginAt: rec.completedAt,
    });
  });

  return base;
}

export function getManagedUsers(): ManagedUserRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MANAGED_USERS);
    if (raw) {
      const parsed: ManagedUserRecord[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  const seeded = buildSeededUsers();
  try {
    localStorage.setItem(STORAGE_KEY_MANAGED_USERS, JSON.stringify(seeded));
  } catch {
    // ignore
  }
  return seeded;
}

function saveAllManagedUsers(list: ManagedUserRecord[]): ManagedUserRecord[] {
  try {
    localStorage.setItem(STORAGE_KEY_MANAGED_USERS, JSON.stringify(list));
  } catch {
    // ignore
  }
  emitUsersChange();
  return list;
}

export function saveManagedUser(user: ManagedUserRecord): ManagedUserRecord[] {
  const current = getManagedUsers();
  const idx = current.findIndex(
    (u) => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase()
  );
  const updated =
    idx >= 0
      ? current.map((u, i) => (i === idx ? { ...u, ...user } : u))
      : [user, ...current];
  return saveAllManagedUsers(updated);
}

export function updateUserPassword(userId: string, newPassword: string): ManagedUserRecord[] {
  const current = getManagedUsers();
  const updated = current.map((u) =>
    u.id === userId ? { ...u, password: newPassword } : u
  );
  return saveAllManagedUsers(updated);
}

export function toggleUserStatus(userId: string): ManagedUserRecord[] {
  const current = getManagedUsers();
  const updated = current.map((u) =>
    u.id === userId
      ? { ...u, status: (u.status === 'active' ? 'blocked' : 'active') as UserStatus }
      : u
  );
  return saveAllManagedUsers(updated);
}

export function setUserRoleAndCompany(
  userId: string,
  role: UserRole,
  companyId?: string,
  companyName?: string
): ManagedUserRecord[] {
  const current = getManagedUsers();
  const updated = current.map((u) =>
    u.id === userId
      ? {
          ...u,
          role,
          companyId: companyId || undefined,
          companyName: companyName || undefined,
        }
      : u
  );
  return saveAllManagedUsers(updated);
}

export function deleteManagedUser(userId: string): ManagedUserRecord[] {
  const current = getManagedUsers();
  const updated = current.filter((u) => u.id !== userId);
  return saveAllManagedUsers(updated);
}

export function validateUserCredentialsOnLogin(
  email: string,
  password: string
): { allowed: boolean; reason?: string; matchedUser?: ManagedUserRecord } {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return { allowed: true };

  const current = getManagedUsers();
  const matched = current.find((u) => u.email.toLowerCase() === normalized);
  if (!matched) {
    return { allowed: true };
  }

  if (matched.status === 'blocked') {
    return {
      allowed: false,
      reason: 'Este usuário está bloqueado pelo Administrador. Entre em contato com o suporte para reativação.',
      matchedUser: matched,
    };
  }

  if (password && matched.password && matched.password !== password) {
    return {
      allowed: false,
      reason: 'Senha incorreta para este e-mail cadastrado. Verifique ou solicite redefinição ao Administrador.',
      matchedUser: matched,
    };
  }

  return { allowed: true, matchedUser: matched };
}

export function isAuthUserBlocked(user: AuthUser | null): boolean {
  if (!user) return false;
  const normalized = (user.email || '').trim().toLowerCase();
  const current = getManagedUsers();
  const matched = current.find(
    (u) => u.id === user.id || (normalized && u.email.toLowerCase() === normalized)
  );
  return matched?.status === 'blocked';
}

export function syncUserOnAuth(user: AuthUser, password?: string) {
  const current = getManagedUsers();
  const normalized = (user.email || '').trim().toLowerCase();
  const idx = current.findIndex(
    (u) => u.id === user.id || (normalized && u.email.toLowerCase() === normalized)
  );
  const now = new Date().toISOString();

  if (idx >= 0) {
    const updated = current.map((u, i) =>
      i === idx
        ? {
            ...u,
            name: user.name || u.name,
            profissao: user.profissao || u.profissao,
            whatsapp: user.whatsapp || u.whatsapp,
            companyId: user.companyId || u.companyId,
            companyName: user.companyName || u.companyName,
            password: password || u.password,
            lastLoginAt: now,
          }
        : u
    );
    saveAllManagedUsers(updated);
  } else {
    const newRecord: ManagedUserRecord = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: 'active',
      password: password || 'comet@2026',
      companyId: user.companyId,
      companyName: user.companyName,
      profissao: user.profissao,
      whatsapp: user.whatsapp,
      createdAt: now,
      lastLoginAt: now,
    };
    saveAllManagedUsers([newRecord, ...current]);
  }
}
