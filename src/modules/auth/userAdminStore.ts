import { AuthUser, ManagedUserRecord, UserRole, UserStatus } from '../../types/auth';
import {
  DEMO_ACCESS_CREDENTIALS,
  DEMO_USERS,
  DemoAccessCredential,
  getStoredCompanies,
  getStoredTests,
} from './authStore';
import { isDemoSessionActive, readStoreItem, writeStoreItem } from './demoSessionStore';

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
    username: DEMO_USERS.admin.username || 'Admin',
    email: DEMO_USERS.admin.email,
    role: 'admin',
    status: 'active',
    password: DEMO_ACCESS_CREDENTIALS.admin.password,
    profissao: 'Administrador Master',
    createdAt: '2026-01-10T09:00:00Z',
    notes: 'Conta principal de governança da plataforma.',
  };
}

function buildSeededUsers(): ManagedUserRecord[] {
  const companies = getStoredCompanies();
  const nexus = companies.find((c) => c.id === 'empresa_nexus');
  const tech = companies.find((c) => c.id === 'empresa_tech');
  const acme = companies.find((c) => c.id === 'empresa_acme');

  const base: ManagedUserRecord[] = [
    {
      ...buildAdminMasterRecord(),
      lastLoginAt: '2026-11-17T08:30:00Z',
    },
    {
      id: DEMO_USERS.empresa.id,
      name: DEMO_USERS.empresa.name,
      username: DEMO_USERS.empresa.username || 'Nexus',
      email: DEMO_USERS.empresa.email,
      role: 'empresa',
      status: 'active',
      password: DEMO_ACCESS_CREDENTIALS.empresa.password,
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
      username: 'Tech',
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
      username: 'Acme',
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
      username: DEMO_USERS.pessoal.username || 'Carlos',
      email: DEMO_USERS.pessoal.email,
      role: 'pessoal',
      status: 'active',
      password: DEMO_ACCESS_CREDENTIALS.pessoal.password,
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
    const raw = readStoreItem(STORAGE_KEY_MANAGED_USERS);
    if (raw) {
      const parsed: ManagedUserRecord[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let changed = false;
        const normalized = parsed.map((u) => {
          if (u.id === DEMO_USERS.admin.id || u.email.toLowerCase() === DEMO_USERS.admin.email.toLowerCase()) {
            const nextUsername = u.username || DEMO_USERS.admin.username || 'Admin';
            const nextPassword =
              u.password === 'comet@admin2026' ? DEMO_ACCESS_CREDENTIALS.admin.password : u.password;
            if (nextUsername !== u.username || nextPassword !== u.password) {
              changed = true;
              return { ...u, username: nextUsername, password: nextPassword };
            }
          }
          if (u.id === DEMO_USERS.empresa.id) {
            const nextUsername = u.username || DEMO_USERS.empresa.username || 'Nexus';
            const nextPassword =
              u.password === 'nexus@rh2026' ? DEMO_ACCESS_CREDENTIALS.empresa.password : u.password;
            if (nextUsername !== u.username || nextPassword !== u.password) {
              changed = true;
              return { ...u, username: nextUsername, password: nextPassword };
            }
          }
          if (u.id === DEMO_USERS.pessoal.id) {
            const nextUsername = u.username || DEMO_USERS.pessoal.username || 'Carlos';
            const nextPassword =
              u.password === 'carlos@123' ? DEMO_ACCESS_CREDENTIALS.pessoal.password : u.password;
            if (nextUsername !== u.username || nextPassword !== u.password) {
              changed = true;
              return { ...u, username: nextUsername, password: nextPassword };
            }
          }
          return u;
        });
        if (changed) {
          writeStoreItem(STORAGE_KEY_MANAGED_USERS, JSON.stringify(normalized));
        }
        return normalized;
      }
    }
  } catch {
    // ignore
  }
  const initial = isDemoSessionActive() ? buildSeededUsers() : [buildAdminMasterRecord()];
  writeStoreItem(STORAGE_KEY_MANAGED_USERS, JSON.stringify(initial));
  return initial;
}

export function saveAllManagedUsers(list: ManagedUserRecord[]): ManagedUserRecord[] {
  writeStoreItem(STORAGE_KEY_MANAGED_USERS, JSON.stringify(list));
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

function matchesUserIdentifier(
  u: { email?: string; username?: string },
  normalizedIdentifier: string
): boolean {
  const e = (u.email || '').trim().toLowerCase();
  const usr = (u.username || '').trim().toLowerCase();
  return Boolean(normalizedIdentifier && (e === normalizedIdentifier || (usr && usr === normalizedIdentifier)));
}

function toDemoManagedRecord(cred: DemoAccessCredential): ManagedUserRecord {
  return {
    id: cred.user.id,
    name: cred.user.name,
    username: cred.username,
    email: cred.email,
    role: cred.role,
    status: 'active',
    password: cred.password,
    companyId: cred.user.companyId,
    companyName: cred.user.companyName,
    profissao: cred.user.profissao,
    createdAt: '2026-01-10T09:00:00Z',
  };
}

export function validateUserCredentialsOnLogin(
  identifier: string,
  password: string,
  options?: { mode?: 'login' | 'signup' | 'auto'; expectedRole?: UserRole }
): {
  allowed: boolean;
  reason?: string;
  matchedUser?: ManagedUserRecord;
  isDemoCredential?: boolean;
  demoCredential?: DemoAccessCredential;
} {
  const mode = options?.mode || 'auto';
  const expectedRole = options?.expectedRole;
  const normalized = identifier.trim().toLowerCase();

  if (!normalized) {
    if (mode === 'auto') return { allowed: true };
    return {
      allowed: false,
      reason: mode === 'signup' ? 'Informe um endereço de e-mail válido.' : 'Informe seu e-mail ou usuário.',
    };
  }

  const current = getManagedUsers();
  const matched = current.find((u) => matchesUserIdentifier(u, normalized));

  const demoCred = Object.values(DEMO_ACCESS_CREDENTIALS).find(
    (d) =>
      d.username.toLowerCase() === normalized ||
      d.email.toLowerCase() === normalized
  );

  if (mode === 'signup') {
    if (!normalized.includes('@')) {
      return {
        allowed: false,
        reason: 'Informe um endereço de e-mail válido para criar seu cadastro.',
      };
    }
    if (matched) {
      return {
        allowed: false,
        reason: 'Este e-mail já possui cadastro. Acesse a aba "Entrar" para fazer login com sua senha.',
        matchedUser: matched,
      };
    }
    return { allowed: true };
  }

  if (mode === 'login') {
    // Suporte direto aos logins Demo (Carlos / Nexus) mesmo com base limpa zerada
    if (demoCred && (demoCred.role === 'pessoal' || demoCred.role === 'empresa')) {
      if (expectedRole === 'admin') {
        return {
          allowed: false,
          reason: 'Esta conta Demo não possui permissão de Administrador Master. Use o perfil correspondente ou entre com Admin.',
        };
      }
      if (password === demoCred.password) {
        return {
          allowed: true,
          matchedUser: matched || toDemoManagedRecord(demoCred),
          isDemoCredential: true,
          demoCredential: demoCred,
        };
      }
      if (!matched) {
        return {
          allowed: false,
          reason: `Senha incorreta para o acesso demo "${demoCred.username}".`,
        };
      }
    }

    if (!matched) {
      return {
        allowed: false,
        reason:
          expectedRole === 'admin'
            ? 'Credenciais de Administrador não encontradas. Verifique o usuário/e-mail e a senha.'
            : 'Usuário ou e-mail não cadastrado neste sistema. Use um acesso Demo ou clique em "Criar Cadastro".',
      };
    }
    if (expectedRole === 'admin' && matched.role !== 'admin') {
      return {
        allowed: false,
        reason: 'Esta conta não possui permissão de Administrador Master.',
      };
    }
    if (!password || (matched.password && matched.password !== password)) {
      return {
        allowed: false,
        reason: 'Senha incorreta para este usuário ou e-mail cadastrado. Verifique ou solicite redefinição ao Administrador.',
        matchedUser: matched,
      };
    }
    return { allowed: true, matchedUser: matched };
  }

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
      reason: 'Senha incorreta para este usuário ou e-mail cadastrado. Verifique ou solicite redefinição ao Administrador.',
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
            username: user.username || u.username,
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
      username: user.username,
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
