import { AuthUser, ManagedUserRecord, UserRole, UserStatus } from '../../types/auth';
import {
  DEMO_USERS,
  getStoredCompanies,
  getStoredTests,
} from './authStore';
import { isDemoSessionActive, readStoreItem, writeStoreItem } from './demoSessionStore';
import { pushRecordToCloud } from '../database/memoryCloudStore';

const STORAGE_KEY_MANAGED_USERS = 'comet_managed_users_v1';
export const USERS_ADMIN_EVENT = 'comet_users_admin_change';

function emitUsersChange() {
  try {
    window.dispatchEvent(new CustomEvent(USERS_ADMIN_EVENT));
  } catch {
    // ignore
  }
}

export function buildAdminMasterRecord(): ManagedUserRecord {
  return {
    id: DEMO_USERS.admin.id,
    name: DEMO_USERS.admin.name,
    username: 'Admin',
    email: 'proftiagorezeck@gmail.com',
    role: 'admin',
    status: 'active',
    password: '',
    profissao: 'Administrador Master',
    createdAt: new Date().toISOString(),
    notes: 'Conta principal de governança (autenticação validada no servidor).',
  };
}

function buildSeededDemoUsers(): ManagedUserRecord[] {
  const companies = getStoredCompanies();
  const nexus = companies.find((c) => c.id === 'empresa_nexus');

  const base: ManagedUserRecord[] = [
    {
      id: DEMO_USERS.empresa.id,
      name: DEMO_USERS.empresa.name,
      username: 'Nexus',
      email: DEMO_USERS.empresa.email,
      role: 'empresa',
      status: 'active',
      password: '',
      companyId: nexus?.id || 'empresa_nexus',
      companyName: nexus?.name || 'Nexus Inovação Corporativa',
      profissao: 'Diretoria de Pessoas & RH',
      createdAt: '2026-01-15T10:30:00Z',
      notes: 'Conta de demonstração isolada.',
    },
    {
      id: DEMO_USERS.pessoal.id,
      name: DEMO_USERS.pessoal.name,
      username: 'Carlos',
      email: DEMO_USERS.pessoal.email,
      role: 'pessoal',
      status: 'active',
      password: '',
      profissao: DEMO_USERS.pessoal.profissao || 'Programador',
      createdAt: '2026-10-08T19:00:00Z',
      notes: 'Lead pessoal de demonstração isolada.',
    },
  ];

  const existingKeys = new Set(base.map((u) => u.email.toLowerCase()));
  const tests = getStoredTests();
  tests.forEach((rec) => {
    const email = (rec.participantEmail || `${rec.participantId || rec.id}@demo.local`).toLowerCase();
    if (existingKeys.has(email)) return;
    existingKeys.add(email);
    base.push({
      id: rec.participantId || `user_${rec.id}`,
      name: rec.participantName,
      email,
      role: 'pessoal',
      status: 'active',
      password: '',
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
    const raw = readStoreItem(STORAGE_KEY_MANAGED_USERS);
    if (raw) {
      const parsed: ManagedUserRecord[] = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  if (isDemoSessionActive()) {
    const initial = buildSeededDemoUsers();
    writeStoreItem(STORAGE_KEY_MANAGED_USERS, JSON.stringify(initial));
    return initial;
  }
  return [];
}

export function saveAllManagedUsers(list: ManagedUserRecord[]): ManagedUserRecord[] {
  // Nunca mantém senhas em texto simples na store de interface
  const sanitized = list.map((u) => ({ ...u, password: '' }));
  writeStoreItem(STORAGE_KEY_MANAGED_USERS, JSON.stringify(sanitized));
  emitUsersChange();
  return sanitized;
}

export function saveManagedUser(user: ManagedUserRecord): ManagedUserRecord[] {
  const cleanUser: ManagedUserRecord = { ...user, password: '' };
  const current = getManagedUsers();
  const idx = current.findIndex(
    (u) => u.id === cleanUser.id || u.email.toLowerCase() === cleanUser.email.toLowerCase()
  );
  const updated =
    idx >= 0
      ? current.map((u, i) => (i === idx ? { ...u, ...cleanUser } : u))
      : [cleanUser, ...current];
  const saved = saveAllManagedUsers(updated);
  if (!isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'upsert',
      collection: 'managedUsers',
      id: cleanUser.id,
      record: cleanUser,
    });
  }
  return saved;
}

export function updateUserPassword(_userId: string, _newPassword: string): ManagedUserRecord[] {
  // Troca de senha real ocorre exclusivamente via /api/auth/change-password ou /api/auth/admin/provision-user
  return getManagedUsers();
}

export function toggleUserStatus(userId: string): ManagedUserRecord[] {
  const current = getManagedUsers();
  let toggled: ManagedUserRecord | undefined;
  const updated = current.map((u) => {
    if (u.id === userId) {
      toggled = { ...u, status: (u.status === 'active' ? 'blocked' : 'active') as UserStatus };
      return toggled;
    }
    return u;
  });
  const saved = saveAllManagedUsers(updated);
  if (toggled && !isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'upsert',
      collection: 'managedUsers',
      id: toggled.id,
      record: toggled,
    });
  }
  return saved;
}

export function setUserRoleAndCompany(
  userId: string,
  role: UserRole,
  companyId?: string,
  companyName?: string
): ManagedUserRecord[] {
  const current = getManagedUsers();
  let changed: ManagedUserRecord | undefined;
  const updated = current.map((u) => {
    if (u.id === userId) {
      changed = {
        ...u,
        role,
        companyId: companyId || undefined,
        companyName: companyName || undefined,
      };
      return changed;
    }
    return u;
  });
  const saved = saveAllManagedUsers(updated);
  if (changed && !isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'upsert',
      collection: 'managedUsers',
      id: changed.id,
      record: changed,
    });
  }
  return saved;
}

export function deleteManagedUser(userId: string): ManagedUserRecord[] {
  const current = getManagedUsers();
  const updated = current.filter((u) => u.id !== userId);
  const saved = saveAllManagedUsers(updated);
  if (!isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'delete',
      collection: 'managedUsers',
      id: userId,
    });
  }
  return saved;
}

export function validateUserCredentialsOnLogin(
  _identifier: string,
  _password: string,
  _options?: { mode?: 'login' | 'signup' | 'auto'; expectedRole?: UserRole }
): {
  allowed: boolean;
  reason?: string;
  matchedUser?: ManagedUserRecord;
} {
  // Autenticação real é executada somente no servidor (/api/auth/login) com cookie HttpOnly
  return { allowed: false, reason: 'Use a autenticação segura do servidor.' };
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

export function syncUserOnAuth(user: AuthUser, _password?: string) {
  const current = getManagedUsers();
  const normalized = (user.email || '').trim().toLowerCase();
  const idx = current.findIndex(
    (u) => u.id === user.id || (normalized && u.email.toLowerCase() === normalized)
  );
  const now = new Date().toISOString();

  if (idx >= 0) {
    const updatedRec: ManagedUserRecord = {
      ...current[idx],
      name: user.name || current[idx].name,
      username: user.username || current[idx].username,
      profissao: user.profissao || current[idx].profissao,
      whatsapp: user.whatsapp || current[idx].whatsapp,
      companyId: user.companyId || current[idx].companyId,
      companyName: user.companyName || current[idx].companyName,
      password: '',
      lastLoginAt: now,
    };
    saveManagedUser(updatedRec);
  } else {
    const newRecord: ManagedUserRecord = {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      status: 'active',
      password: '',
      companyId: user.companyId,
      companyName: user.companyName,
      profissao: user.profissao,
      whatsapp: user.whatsapp,
      createdAt: now,
      lastLoginAt: now,
    };
    saveManagedUser(newRecord);
  }
}
