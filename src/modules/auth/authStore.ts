import { AuthUser, Company, CompletedTestRecord, UserRole } from '../../types/auth';
import { buildCarlosCompletedTests } from './carlosMockReports';
import {
  isDemoSessionActive,
  readStoreItem,
  removeStoreItem,
  writeStoreItem,
} from './demoSessionStore';
import {
  deleteTestFromIndexedDbVault,
  mirrorTestToIndexedDbVault,
} from '../database/testVaultDb';
import {
  apiFetch,
  emitCloudDataUpdated,
  pushRecordToCloud,
} from '../database/memoryCloudStore';
import { saveTestToLocalDocuments } from '../../utils/localDocumentsSync';
import {
  enqueueOfflineTestSubmission,
  notifySubmissionState,
} from '../database/offlineSubmissionQueue';

const STORAGE_KEY_USER = 'disc_current_user';
const STORAGE_KEY_COMPANIES = 'disc_companies_data';
const STORAGE_KEY_TESTS = 'disc_completed_tests';
export const AUTH_STORE_EVENT = 'comet_auth_store_change';
export const COMET_TEST_COMPLETED_EVENT = 'comet_test_completed_immediate';

export function emitAuthStoreChange() {
  try {
    window.dispatchEvent(new CustomEvent(AUTH_STORE_EVENT));
  } catch {
    // ignore
  }
}

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'empresa_nexus',
    name: 'Nexus Inovação Corporativa',
    cnpj: '12.345.678/0001-90',
    accessCode: 'NEXUS-2026',
    departmentList: ['Liderança', 'Operações & Diaconato', 'Louvor & Mídia', 'Kids & Famílias', 'Tesouraria & Governança', 'Secretaria'],
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'empresa_tech',
    name: 'Tech Solutions Brasil',
    cnpj: '98.765.432/0001-10',
    accessCode: 'TECH-2026',
    departmentList: ['Engenharia', 'Produto', 'Marketing', 'Atendimento'],
    createdAt: '2026-02-01T14:30:00Z',
  },
  {
    id: 'empresa_acme',
    name: 'Acme Global Consultoria',
    cnpj: '45.123.890/0001-55',
    accessCode: 'ACME-2026',
    departmentList: ['Projetos', 'Jurídico', 'Administrativo'],
    createdAt: '2026-03-10T09:15:00Z',
  },
];

export const DEMO_USERS: Record<UserRole, AuthUser> = {
  admin: {
    id: 'user_admin',
    name: 'Administrador Master',
    username: 'Admin',
    email: 'admin@sistema.com',
    role: 'admin',
  },
  empresa: {
    id: 'user_empresa_nexus',
    name: 'Diretoria de Gente - Nexus',
    username: 'Nexus',
    email: 'rh@nexuscorp.com.br',
    role: 'empresa',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
  },
  pessoal: {
    id: 'user_pessoal_carlos',
    name: 'Carlos Eduardo Silva',
    username: 'Carlos',
    email: 'carlos.silva@email.com',
    role: 'pessoal',
    profissao: 'Programador',
  },
};

export interface DemoAccessCredential {
  role: UserRole;
  label: string;
  username: string;
  email: string;
  password: string;
  description: string;
  user: AuthUser;
}

export const DEMO_ACCESS_CREDENTIALS: Record<UserRole, DemoAccessCredential> = {
  pessoal: {
    role: 'pessoal',
    label: 'Demonstração Pessoal (Carlos)',
    username: 'Carlos',
    email: 'carlos.silva@demo.local',
    password: '',
    description: 'Perfil de apresentação do Carlos com relatórios completos em memória isolada.',
    user: DEMO_USERS.pessoal,
  },
  empresa: {
    role: 'empresa',
    label: 'Demonstração Empresa (Nexus)',
    username: 'Nexus',
    email: 'rh@demo.local',
    password: '',
    description: 'Painel corporativo de demonstração em memória isolada.',
    user: DEMO_USERS.empresa,
  },
  admin: {
    role: 'admin',
    label: 'Administrador Master',
    username: 'Admin',
    email: 'proftiagorezeck@gmail.com',
    password: '',
    description: 'Acesso exclusivo por autenticação real verificada no servidor.',
    user: DEMO_USERS.admin,
  },
};

export const INITIAL_TESTS: CompletedTestRecord[] = [
  {
    id: 'rec_1',
    testType: 'disc',
    testTitle: 'DISC — Perfil Comportamental',
    participantId: 'emp_101',
    participantName: 'Pr. Carlos Eduardo',
    participantEmail: 'carlos.eduardo@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Pastor Presidente / Diretor Geral',
    completedAt: '2026-10-10T14:22:00Z',
    scores: { D: 94, I: 76, S: 38, C: 42 },
    primaryStyle: 'D',
    blendKey: 'DI',
  },
  {
    id: 'rec_2',
    testType: 'disc',
    testTitle: 'Avaliação de Perfil DISC',
    participantId: 'emp_102',
    participantName: 'Gabriel Santos',
    participantEmail: 'gabriel.santos@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Líder de Louvor & Mídia',
    completedAt: '2026-10-11T09:15:00Z',
    scores: { D: 72, I: 95, S: 44, C: 32 },
    primaryStyle: 'I',
    blendKey: 'ID',
  },
  {
    id: 'rec_3',
    testType: 'disc',
    testTitle: 'Avaliação de Perfil DISC',
    participantId: 'emp_103',
    participantName: 'Mariana Lima',
    participantEmail: 'mariana.lima@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Coordenadora de Kids & Famílias',
    completedAt: '2026-10-11T16:40:00Z',
    scores: { D: 32, I: 91, S: 86, C: 40 },
    primaryStyle: 'I',
    blendKey: 'IS',
  },
  {
    id: 'rec_4',
    testType: 'disc',
    testTitle: 'Avaliação de Perfil DISC',
    participantId: 'emp_104',
    participantName: 'Lucas Oliveira',
    participantEmail: 'lucas.oliveira@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Líder de Operações & Diaconato',
    completedAt: '2026-10-12T11:05:00Z',
    scores: { D: 74, I: 40, S: 92, C: 48 },
    primaryStyle: 'S',
    blendKey: 'SD',
  },
  {
    id: 'rec_5',
    testType: 'disc',
    testTitle: 'Avaliação de Perfil DISC',
    participantId: 'emp_105',
    participantName: 'Beatriz Costa',
    participantEmail: 'beatriz.costa@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Acolhimento & Grupos Pequenos',
    completedAt: '2026-10-12T12:30:00Z',
    scores: { D: 28, I: 78, S: 96, C: 45 },
    primaryStyle: 'S',
    blendKey: 'SI',
  },
  {
    id: 'rec_6',
    testType: 'disc',
    testTitle: 'Avaliação de Perfil DISC',
    participantId: 'emp_106',
    participantName: 'Ricardo Mendes',
    participantEmail: 'ricardo.mendes@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Tesouraria & Governança',
    completedAt: '2026-10-12T14:15:00Z',
    scores: { D: 70, I: 35, S: 42, C: 96 },
    primaryStyle: 'C',
    blendKey: 'CD',
  },
  {
    id: 'rec_7',
    testType: 'disc',
    testTitle: 'Avaliação de Perfil DISC',
    participantId: 'emp_107',
    participantName: 'Fernanda Rocha',
    participantEmail: 'fernanda.rocha@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Secretaria & Escalas Ministeriais',
    completedAt: '2026-10-12T15:20:00Z',
    scores: { D: 30, I: 38, S: 75, C: 94 },
    primaryStyle: 'C',
    blendKey: 'CS',
  },
  {
    id: 'rec_8',
    testType: 'disc',
    testTitle: 'Avaliação de Perfil DISC',
    participantId: 'emp_108',
    participantName: 'Renata Valença',
    participantEmail: 'renata.valenca@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Comunicação Estratégica & Expansão',
    completedAt: '2026-10-12T16:45:00Z',
    scores: { D: 72, I: 55, S: 46, C: 68 },
    primaryStyle: 'D',
    blendKey: 'DC',
  },
  ...buildCarlosCompletedTests(),
  {
    id: 'rec_nexus_carlos_scarf',
    testType: 'scarf',
    testTitle: 'SCARF — Motivadores Sociais',
    participantId: 'emp_101',
    participantName: 'Pr. Carlos Eduardo',
    participantEmail: 'carlos.eduardo@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Pastor Presidente / Diretor Geral',
    completedAt: '2026-10-14T10:30:00Z',
    scores: { D: 82, I: 54, S: 46, C: 65 },
    primaryStyle: 'D',
    blendKey: 'SCARF',
    scarfResult: {
      id: 'scarf_emp_101',
      name: 'Pr. Carlos Eduardo',
      email: 'carlos.eduardo@nexuscorp.com.br',
      created_at: '2026-10-14T10:30:00Z',
      answers: {},
      scores: {
        autonomia: 25,
        status: 23,
        justica: 20,
        certeza: 16,
        relacionamento: 14,
      },
      ranking: ['autonomia', 'status', 'justica', 'certeza', 'relacionamento'],
    },
  },
  {
    id: 'rec_nexus_mariana_perma',
    testType: 'perma',
    testTitle: 'PERMA — Bem-Estar e Florescimento',
    participantId: 'emp_103',
    participantName: 'Mariana Lima',
    participantEmail: 'mariana.lima@nexuscorp.com.br',
    companyId: 'empresa_nexus',
    companyName: 'Nexus Inovação Corporativa',
    department: 'Coordenadora de Kids & Famílias',
    completedAt: '2026-10-15T15:10:00Z',
    scores: { D: 48, I: 90, S: 84, C: 52 },
    primaryStyle: 'I',
    blendKey: 'PERMA 8.4',
    permaResult: {
      id: 'perma_emp_103',
      overallWellbeing: 8.4,
      pillars: { P: 8.7, E: 8.2, R: 9.1, M: 8.6, A: 7.8 },
      negativeEmotion: 2.3,
      health: 8.1,
      loneliness: 1.5,
      happiness: 8.8,
      completedAt: '2026-10-15T15:10:00Z',
    },
  },
];

export function getStoredCurrentUser(): AuthUser | null {
  try {
    const raw = readStoreItem(STORAGE_KEY_USER);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

export function setStoredCurrentUser(user: AuthUser | null) {
  try {
    if (user) {
      writeStoreItem(STORAGE_KEY_USER, JSON.stringify(user));
    } else {
      removeStoreItem(STORAGE_KEY_USER);
    }
  } catch {
    // ignore
  }
}

export function getStoredCompanies(): Company[] {
  try {
    const raw = readStoreItem(STORAGE_KEY_COMPANIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  if (isDemoSessionActive()) {
    writeStoreItem(STORAGE_KEY_COMPANIES, JSON.stringify(INITIAL_COMPANIES));
    return INITIAL_COMPANIES;
  }
  return [];
}

export function saveCompany(company: Company) {
  const current = getStoredCompanies();
  const exists = current.findIndex((c) => c.id === company.id);
  let updated: Company[];
  if (exists >= 0) {
    updated = current.map((c) => (c.id === company.id ? company : c));
  } else {
    updated = [company, ...current];
  }
  writeStoreItem(STORAGE_KEY_COMPANIES, JSON.stringify(updated));
  if (!isDemoSessionActive()) {
    void pushRecordToCloud({
      op: 'upsert',
      collection: 'companies',
      id: company.id,
      record: company,
    });
  }
  emitAuthStoreChange();
  return updated;
}

export function getStoredTests(): CompletedTestRecord[] {
  let parsed: CompletedTestRecord[] | null = null;
  try {
    const raw = readStoreItem(STORAGE_KEY_TESTS);
    if (raw) {
      const json = JSON.parse(raw);
      if (Array.isArray(json)) parsed = json;
    }
  } catch {
    // ignore
  }

  if (!isDemoSessionActive()) {
    return parsed ?? [];
  }

  if (!parsed || parsed.length === 0) {
    const seeded = [...INITIAL_TESTS];
    writeStoreItem(STORAGE_KEY_TESTS, JSON.stringify(seeded));
    return seeded;
  }

  const carlosInit = INITIAL_TESTS.filter((t) => t.participantId === 'user_pessoal_carlos');
  for (const ci of carlosInit) {
    const idx = parsed.findIndex(
      (p) => p.id === ci.id || (p.participantId === 'user_pessoal_carlos' && p.testType === ci.testType)
    );
    if (idx >= 0) {
      const isOutdatedCarlosDiscDemo =
        ci.id === 'rec_9' &&
        parsed[idx].id === 'rec_9' &&
        !parsed[idx].discAdaptedAnswers;

      if (isOutdatedCarlosDiscDemo) {
        parsed[idx] = { ...ci };
        continue;
      }

      parsed[idx] = {
        ...ci,
        ...parsed[idx],
        breakdown: parsed[idx].breakdown || ci.breakdown,
        strengthsResult: parsed[idx].strengthsResult || ci.strengthsResult,
        bigfiveResult: parsed[idx].bigfiveResult || ci.bigfiveResult,
        ysqResult: parsed[idx].ysqResult || ci.ysqResult,
        apegoResult: parsed[idx].apegoResult || ci.apegoResult,
        triadeResult: parsed[idx].triadeResult || ci.triadeResult,
        mapaMentalResult: parsed[idx].mapaMentalResult || ci.mapaMentalResult,
        mindsetTopResult: parsed[idx].mindsetTopResult || ci.mindsetTopResult,
        sabotadoresResult: parsed[idx].sabotadoresResult || ci.sabotadoresResult,
        maasResult: parsed[idx].maasResult || ci.maasResult,
        ancorasResult: parsed[idx].ancorasResult || ci.ancorasResult,
        ieResult: parsed[idx].ieResult || ci.ieResult,
        dersResult: parsed[idx].dersResult || ci.dersResult,
        autorregulacaoResult: parsed[idx].autorregulacaoResult || ci.autorregulacaoResult,
        peapResult: parsed[idx].peapResult || ci.peapResult,
        permaResult: parsed[idx].permaResult || ci.permaResult,
        tciResult: parsed[idx].tciResult || ci.tciResult,
        ktsResult: parsed[idx].ktsResult || ci.ktsResult,
        reacaoResult: parsed[idx].reacaoResult || ci.reacaoResult,
        seiResult: parsed[idx].seiResult || ci.seiResult,
        liderancaResult: parsed[idx].liderancaResult || ci.liderancaResult,
        tkiResult: parsed[idx].tkiResult || ci.tkiResult,
        eneagramaResult: parsed[idx].eneagramaResult || ci.eneagramaResult,
        origemDiscResult: parsed[idx].origemDiscResult || ci.origemDiscResult,
        typixDiscoveryResult: parsed[idx].typixDiscoveryResult || ci.typixDiscoveryResult,
        scarfResult: parsed[idx].scarfResult || ci.scarfResult,
        bonusResult: parsed[idx].bonusResult?.report?.methodologyReference
          ? parsed[idx].bonusResult
          : ci.bonusResult || parsed[idx].bonusResult,
      };
    } else {
      parsed.unshift(ci);
    }
  }
  return parsed;
}

export function saveCompletedTest(test: CompletedTestRecord) {
  const current = getStoredTests();
  const updated = [test, ...current.filter((t) => t.id !== test.id)];
  writeStoreItem(STORAGE_KEY_TESTS, JSON.stringify(updated));
  if (!isDemoSessionActive()) {
    void mirrorTestToIndexedDbVault(test);
    void saveTestToLocalDocuments(test);
    notifySubmissionState('saving', {
      record: test,
      message: 'Enviando para o servidor com proteção contra perda de dados...',
    });
    if (test.companyId) {
      void (async () => {
        try {
          const res = await apiFetch('/api/invites/submit-result', {
            method: 'POST',
            body: JSON.stringify({
              companyId: test.companyId,
              companyName: test.companyName,
              inviteToken: test.inviteToken,
              record: test,
            }),
          });
          if (!res.ok) {
            if (res.status >= 500 || res.status === 429) {
              await enqueueOfflineTestSubmission(test, {
                companyId: test.companyId,
                companyName: test.companyName,
                inviteToken: test.inviteToken,
                lastError: `Servidor temporariamente ocupado (${res.status})`,
              });
              return;
            }
            await pushRecordToCloud({
              op: 'upsert',
              collection: 'completedTests',
              id: test.id,
              record: test,
            });
            notifySubmissionState('saved', {
              record: test,
              pendingCount: 0,
              message: 'Salvo com segurança! Você pode baixar uma cópia offline se desejar.',
            });
            return;
          }
          emitCloudDataUpdated({
            source: 'test_upload',
            message: 'Novo teste enviado na hora e salvo na base de dados!',
            collections: ['completedTests'],
            newTestsCount: 1,
          });
          try {
            window.dispatchEvent(new CustomEvent('comet_database_sync_updated'));
          } catch {
            // ignore
          }
          notifySubmissionState('saved', {
            record: test,
            pendingCount: 0,
            message: 'Recebido com segurança e protegido contra sobrescrita.',
          });
        } catch (err: any) {
          await enqueueOfflineTestSubmission(test, {
            companyId: test.companyId,
            companyName: test.companyName,
            inviteToken: test.inviteToken,
            lastError: err?.message || 'Falha de conexão',
          });
        }
      })();
    } else {
      void (async () => {
        try {
          await pushRecordToCloud({
            op: 'upsert',
            collection: 'completedTests',
            id: test.id,
            record: test,
          });
          notifySubmissionState('saved', {
            record: test,
            pendingCount: 0,
            message: 'Salvo com segurança! Você pode baixar uma cópia offline se desejar.',
          });
        } catch (err: any) {
          await enqueueOfflineTestSubmission(test, {
            lastError: err?.message || 'Falha de conexão',
          });
        }
      })();
    }
  }
  emitAuthStoreChange();
  if (!isDemoSessionActive()) {
    try {
      window.dispatchEvent(
        new CustomEvent(COMET_TEST_COMPLETED_EVENT, { detail: { test } })
      );
    } catch {
      // ignore
    }
  }
  return updated;
}

export function deleteCompletedTest(testId: string) {
  const current = getStoredTests();
  const updated = current.filter((t) => t.id !== testId);
  writeStoreItem(STORAGE_KEY_TESTS, JSON.stringify(updated));
  if (!isDemoSessionActive()) {
    void deleteTestFromIndexedDbVault(testId);
    void pushRecordToCloud({
      op: 'delete',
      collection: 'completedTests',
      id: testId,
    });
  }
  emitAuthStoreChange();
  return updated;
}

export function updateCompletedTestsDepartment(
  updates: Array<{ id: string; department: string }>
): CompletedTestRecord[] {
  if (!updates.length) return getStoredTests();
  const map = new Map<string, string>();
  updates.forEach((u) => map.set(u.id, u.department.trim() || 'Geral'));
  const current = getStoredTests();
  const changed: CompletedTestRecord[] = [];
  const updated = current.map((t) => {
    if (!map.has(t.id)) return t;
    const nextDept = map.get(t.id)!;
    if ((t.department || '').trim() === nextDept) return t;
    const nextRec: CompletedTestRecord = { ...t, department: nextDept };
    changed.push(nextRec);
    return nextRec;
  });
  if (changed.length === 0) return current;
  writeStoreItem(STORAGE_KEY_TESTS, JSON.stringify(updated));
  if (!isDemoSessionActive()) {
    changed.forEach((rec) => {
      void mirrorTestToIndexedDbVault(rec);
      void pushRecordToCloud({
        op: 'upsert',
        collection: 'completedTests',
        id: rec.id,
        record: rec,
      });
    });
  }
  emitAuthStoreChange();
  return updated;
}

export function generateCompanyInviteLink(companyId: string, testType = 'disc', token?: string): string {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('empresa', companyId);
  url.searchParams.set('teste', testType);
  if (token) {
    url.searchParams.set('convite', token);
  }
  return url.toString();
}
