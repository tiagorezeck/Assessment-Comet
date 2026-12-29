import type { Express, Request, Response } from 'express';
import {
  bootstrapAdminCredential,
  buildCompanyTenantScope,
  buildServerTenantScope,
  checkScopeVersion,
  clearSessionCookie,
  createRateLimiter,
  findInviteResultForUser,
  getAuthBootstrapStatus,
  getCompanyMotorStatus,
  getCredentialByEmail,
  getDirectLoginLinks,
  getScopeDelta,
  getScopeSnapshotAndKv,
  getStorageBackendMode,
  hashPassword,
  lookupDirectLoginLink,
  lookupInviteMetadata,
  mutateScopeKv,
  mutateScopeRecord,
  normalizeEmail,
  processCompanyInboxNow,
  readSessionFromRequest,
  requireAdmin,
  requireAuth,
  resetRealDatabaseAdmin,
  getOrProvisionCompanyWorkspace,
  listMasterLeads,
  saveCompanyMotorConfig,
  saveDirectLoginLinksConfig,
  saveInviteResultToCompanyAndUser,
  setSessionCookie,
  toggleDirectLoginLink,
  upsertCredential,
  upsertMasterLead,
  verifyEnvMasterOverride,
  verifyPassword,
  verifyRequestOrigin,
  type SessionPayload,
  type UserRole,
} from './backendEngine.js';

const authLimiter = createRateLimiter({ windowMs: 60_000, max: 20, keyPrefix: 'auth' });
const pollLimiter = createRateLimiter({ windowMs: 60_000, max: 120, keyPrefix: 'poll' });
const inviteLimiter = createRateLimiter({ windowMs: 60_000, max: 40, keyPrefix: 'invite' });

function sessionToClientUser(session: SessionPayload) {
  return {
    id: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
    companyId: session.companyId,
    companyName: session.companyName,
    profissao: session.profissao,
    whatsapp: session.whatsapp,
    birthDate: session.birthDate,
    tenantKey: session.tenantKey,
    folderSlug: session.folderSlug,
  };
}

export function registerAuthAndDataRoutes(app: Express): void {
  // Status de sessão e bootstrap (sempre seguro para consulta pública)
  app.get('/api/auth/session', async (req: Request, res: Response) => {
    try {
      const session = readSessionFromRequest(req);
      const status = await getAuthBootstrapStatus();
      if (!session) {
        return res.json({
          authenticated: false,
          user: null,
          needsInitialAdminSetup: status.needsInitialAdminSetup,
          storageBackend: status.storageBackend,
          databaseWarning: status.databaseWarning,
        });
      }
      // Sessão deslizante: renova o cookie automaticamente para evitar desconexão inesperada
      const { exp: _exp, ...sessionPayload } = session;
      const refreshed = setSessionCookie(res, sessionPayload, req);
      return res.json({
        authenticated: true,
        user: sessionToClientUser(refreshed),
        needsInitialAdminSetup: false,
        storageBackend: status.storageBackend,
        databaseWarning: status.databaseWarning,
      });
    } catch (err: any) {
      return res.status(500).json({
        authenticated: false,
        user: null,
        error: 'Não foi possível verificar a sessão no servidor.',
      });
    }
  });

  // Configuração inicial única do Administrador Master (bloqueada após primeira criação ou quando ADMIN_MASTER_PASSWORD está definida)
  app.post('/api/auth/bootstrap-admin', authLimiter, async (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const email = normalizeEmail(body.email);
      const name = String(body.name || 'Administrador Master').trim();
      const password = String(body.password || '');

      if (!email || !email.includes('@')) {
        return res.status(400).json({ error: 'Informe um e-mail válido.' });
      }
      if (password.length < 8) {
        return res.status(400).json({ error: 'A senha deve ter pelo menos 8 caracteres.' });
      }

      const result = await bootstrapAdminCredential({ email, name, password });
      if (!result.ok || !result.user) {
        return res.status(409).json({ error: result.error || 'Setup inicial já foi concluído.' });
      }

      const scope = buildServerTenantScope({
        userId: result.user.userId,
        email: result.user.email,
        name: result.user.name,
        role: 'admin',
      });

      const session = setSessionCookie(
        res,
        {
          userId: result.user.userId,
          email: result.user.email,
          name: result.user.name,
          role: 'admin',
          tenantKey: scope.tenantKey,
          folderSlug: scope.folderSlug,
        },
        req
      );

      return res.status(201).json({
        authenticated: true,
        user: sessionToClientUser(session),
        storageBackend: getStorageBackendMode(),
        message: 'Administrador Master criado e autenticado.',
      });
    } catch (err: any) {
      return res.status(500).json({ error: 'Erro ao concluir configuração inicial do Administrador.' });
    }
  });

  // Login real verificado no servidor com hash scrypt ou ADMIN_MASTER_PASSWORD
  app.post('/api/auth/login', authLimiter, async (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const email = normalizeEmail(body.email);
      const password = String(body.password || '');

      if (!email || !password) {
        return res.status(400).json({ error: 'Informe e-mail e senha.' });
      }

      let matched = await verifyEnvMasterOverride(email, password);
      if (!matched) {
        const stored = await getCredentialByEmail(email);
        if (!stored || stored.status === 'bloqueado') {
          const status = await getAuthBootstrapStatus().catch(() => null);
          if (status?.storageBackend === 'memory' && status?.needsInitialAdminSetup) {
            return res.status(401).json({
              error:
                'Nenhuma conta está cadastrada neste servidor ainda (modo memória temporária). Clique em "Admin" para cadastrar o acesso inicial ou configure GAS_WEBAPP_URL no servidor.',
            });
          }
          if (!email.includes('@')) {
            return res.status(401).json({
              error: 'Use o e-mail completo cadastrado (não apenas o primeiro nome).',
            });
          }
          return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
        }
        const ok = verifyPassword(password, stored.passwordHash, stored.passwordSalt);
        if (!ok) {
          return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
        }
        matched = stored;
        await upsertCredential({ ...stored, lastLoginAt: new Date().toISOString() }).catch(() => {});
      }

      const scope = buildServerTenantScope({
        userId: matched.userId,
        email: matched.email,
        name: matched.name,
        role: matched.role,
        companyId: matched.companyId,
        companyName: matched.companyName,
      });

      const session = setSessionCookie(
        res,
        {
          userId: matched.userId,
          email: matched.email,
          name: matched.name,
          role: matched.role,
          companyId: matched.companyId,
          companyName: matched.companyName,
          profissao: matched.profissao,
          whatsapp: matched.whatsapp,
          birthDate: matched.birthDate,
          tenantKey: scope.tenantKey,
          folderSlug: scope.folderSlug,
        },
        req
      );

      return res.json({
        authenticated: true,
        user: sessionToClientUser(session),
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.includes('GAS_UNAUTHORIZED') || msg.includes('Apps Script')) {
        return res.status(502).json({
          error: msg.replace('GAS_UNAUTHORIZED: ', ''),
        });
      }
      return res.status(500).json({ error: 'Erro interno ao autenticar.' });
    }
  });

  // Cadastro público (sempre perfil 'pessoal' — nunca permite auto-atribuir 'admin' ou 'empresa')
  app.post('/api/auth/register', authLimiter, async (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const email = normalizeEmail(body.email);
      const name = String(body.name || '').trim();
      const password = String(body.password || '');
      const profissao = body.profissao ? String(body.profissao).trim().slice(0, 120) : undefined;
      const rawWhatsapp = body.whatsapp ? String(body.whatsapp).trim().slice(0, 40) : '';
      let phoneDigits = rawWhatsapp.replace(/\D/g, '');
      if ((phoneDigits.length === 12 || phoneDigits.length === 13) && phoneDigits.startsWith('55')) {
        phoneDigits = phoneDigits.slice(2);
      }
      const whatsapp =
        phoneDigits.length === 11
          ? `(${phoneDigits.slice(0, 2)}) ${phoneDigits.slice(2, 7)}-${phoneDigits.slice(7, 11)}`
          : phoneDigits.length === 10
          ? `(${phoneDigits.slice(0, 2)}) ${phoneDigits.slice(2, 6)}-${phoneDigits.slice(6, 10)}`
          : rawWhatsapp || undefined;
      const birthDate = body.birthDate ? String(body.birthDate).trim().slice(0, 20) : undefined;
      const companyId = body.companyId ? String(body.companyId).trim().slice(0, 80) : undefined;
      const companyName = body.companyName ? String(body.companyName).trim().slice(0, 160) : undefined;
      const rawAvatar = typeof body.avatarUrl === 'string' ? body.avatarUrl.trim() : '';
      const avatarUrl =
        rawAvatar && rawAvatar.length <= 280000 && /^(https?:\/\/|data:image\/)/i.test(rawAvatar)
          ? rawAvatar
          : undefined;
      const city = body.city ? String(body.city).trim().slice(0, 80) : undefined;
      const rawState = body.state ? String(body.state).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) : '';
      const state = rawState || undefined;
      const document = body.document ? String(body.document).trim().slice(0, 40) : undefined;
      const rawWebsite = body.website ? String(body.website).trim().slice(0, 200) : '';
      const website = rawWebsite || undefined;

      if (!name || name.length < 2) {
        return res.status(400).json({ error: 'Informe seu nome completo.' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return res.status(400).json({ error: 'Informe um e-mail válido no padrão nome@dominio.com.' });
      }
      if (rawWhatsapp && (phoneDigits.length !== 10 && phoneDigits.length !== 11 || /^(\d)\1+$/.test(phoneDigits))) {
        return res.status(400).json({ error: 'Informe um WhatsApp/telefone válido no padrão (00) 00000-0000.' });
      }
      if (rawWebsite && !rawWebsite.startsWith('@') && !/^(https?:\/\/)?[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+([/?#].*)?$/i.test(rawWebsite)) {
        return res.status(400).json({ error: 'Informe um site/rede válido (ex: https://site.com.br ou @perfil).' });
      }
      if (password.length < 8) {
        return res.status(400).json({ error: 'A senha deve ter pelo menos 8 caracteres.' });
      }

      const existing = await getCredentialByEmail(email);
      if (existing) {
        return res.status(409).json({ error: 'Este e-mail já está cadastrado. Use a aba "Já tenho conta (Entrar)".' });
      }

      const { hash, salt } = hashPassword(password);
      const now = new Date().toISOString();
      const userId = `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const role: UserRole = 'pessoal';

      await upsertCredential({
        userId,
        email,
        name,
        role,
        status: 'ativo',
        companyId,
        companyName,
        profissao,
        whatsapp,
        birthDate,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: now,
        updatedAt: now,
      });

      const userRecord = {
        id: userId,
        name,
        email,
        role,
        status: 'active',
        companyId,
        companyName,
        profissao,
        avatarUrl,
        city,
        state,
        document,
        website,
        whatsapp,
        birthDate,
        createdAt: now,
      };

      const scope = buildServerTenantScope({ userId, email, name, role, companyId, companyName });
      await mutateScopeRecord(scope, {
        op: 'upsert',
        collection: 'managedUsers',
        id: userId,
        record: userRecord,
      }).catch(() => {});

      // Quando o cadastro vem de um link corporativo, registra o colaborador no banco exclusivo da empresa
      if (companyId) {
        const companyScope = buildCompanyTenantScope(companyId, companyName);
        await mutateScopeRecord(companyScope, {
          op: 'upsert',
          collection: 'managedUsers',
          id: userId,
          record: userRecord,
        }).catch(() => {});
      }

      // Captura automática no Banco Total de Leads (conectado ao banco original mestre)
      await upsertMasterLead({
        userId,
        email,
        name,
        whatsapp,
        birthDate,
        roleTitle: profissao,
        companyId,
        companyName,
        source: companyId ? 'convite_empresa' : 'cadastro_pessoal',
        originTenantKey: companyId ? `pj_${companyId}` : scope.tenantKey,
        activityAt: now,
      }).catch(() => {});

      const session = setSessionCookie(
        res,
        {
          userId,
          email,
          name,
          role,
          companyId,
          companyName,
          profissao,
          whatsapp,
          birthDate,
          tenantKey: scope.tenantKey,
          folderSlug: scope.folderSlug,
        },
        req
      );

      return res.status(201).json({
        authenticated: true,
        user: sessionToClientUser(session),
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
      return res.status(500).json({ error: 'Erro ao criar conta.' });
    }
  });

  // Cadastro de usuário gerenciado (restrito ao Admin Master)
  app.post('/api/auth/admin/provision-user', requireAdmin, async (req: Request, res: Response) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const email = normalizeEmail(body.email);
      const name = String(body.name || '').trim();
      const password = String(body.password || '');
      const role: UserRole =
        body.role === 'admin' || body.role === 'empresa' ? body.role : 'pessoal';
      const companyId = body.companyId ? String(body.companyId).trim() : undefined;
      const companyName = body.companyName ? String(body.companyName).trim() : undefined;

      if (!email || !name || password.length < 8) {
        return res.status(400).json({ error: 'Nome, e-mail e senha (mín. 8 caracteres) são obrigatórios.' });
      }

      const existing = await getCredentialByEmail(email);
      const { hash, salt } = hashPassword(password);
      const now = new Date().toISOString();
      const userId = existing?.userId || `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

      await upsertCredential({
        userId,
        email,
        name,
        role,
        status: body.status === 'bloqueado' ? 'bloqueado' : 'ativo',
        companyId,
        companyName,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      });

      return res.json({ status: 'success', userId, email, role });
    } catch (err: any) {
      return res.status(500).json({ error: 'Erro ao provisionar usuário.' });
    }
  });

  // Logout
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearSessionCookie(res, req);
    return res.json({ authenticated: false, status: 'logged_out' });
  });

  // Troca de senha do usuário autenticado
  app.post('/api/auth/change-password', requireAuth, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');

      if (newPassword.length < 8) {
        return res.status(400).json({ error: 'A nova senha deve ter pelo menos 8 caracteres.' });
      }

      const stored = await getCredentialByEmail(session.email);
      if (!stored) {
        return res.status(404).json({ error: 'Credencial gerenciada por variável de ambiente não pode ser alterada pela tela.' });
      }
      if (!verifyPassword(currentPassword, stored.passwordHash, stored.passwordSalt)) {
        return res.status(401).json({ error: 'Senha atual incorreta.' });
      }

      const { hash, salt } = hashPassword(newPassword);
      await upsertCredential({
        ...stored,
        passwordHash: hash,
        passwordSalt: salt,
        updatedAt: new Date().toISOString(),
      });

      return res.json({ status: 'success', message: 'Senha atualizada com sucesso.' });
    } catch (err: any) {
      return res.status(500).json({ error: 'Erro ao atualizar senha.' });
    }
  });

  // =========================================================================
  // MOTOR DE TEMPO REAL (VERSÃO, DELTA, BOOTSTRAP, CRUD GRANULAR & KV)
  // =========================================================================

  app.get('/api/data/bootstrap', requireAuth, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const scope = buildServerTenantScope(session);
      const data = await getScopeSnapshotAndKv(scope);
      return res.json({
        status: 'success',
        tenantKey: scope.tenantKey,
        storageBackend: data.storageBackend,
        revision: Number(data.snapshot?.revision || 0),
        updatedAt: data.snapshot?.updatedAt || '',
        snapshot: data.snapshot,
        kv: data.kv,
      });
    } catch (err: any) {
      return res.status(502).json({ error: 'Erro ao carregar dados da nuvem.' });
    }
  });

  app.get('/api/data/version', requireAuth, pollLimiter, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const scope = buildServerTenantScope(session);
      const ver = await checkScopeVersion(scope);
      return res.json({
        status: 'success',
        tenantKey: scope.tenantKey,
        revision: Number(ver?.revision || 0),
        updatedAt: ver?.updatedAt || '',
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
      return res.status(502).json({ error: 'Erro ao consultar versão remota.' });
    }
  });

  app.get('/api/data/delta', requireAuth, pollLimiter, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const scope = buildServerTenantScope(session);
      const since = Math.max(0, Number(req.query.since || 0) || 0);
      const delta = await getScopeDelta(scope, since);
      return res.json({
        ...delta,
        tenantKey: scope.tenantKey,
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
      return res.status(502).json({ error: 'Erro ao carregar atualizações incrementais.' });
    }
  });

  app.post('/api/data/mutate', requireAuth, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const scope = buildServerTenantScope(session);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const op = body.op === 'delete' ? 'delete' : 'upsert';
      const collection = String(body.collection || '').trim();
      const id = String(body.id || '').trim();

      // Restrições de coleção para perfis não-admin
      const adminOnlyCollections = new Set([
        'platformSettings',
        'releaseRules',
        'leadPackages',
        'companyPlans',
      ]);
      if (session.role !== 'admin' && adminOnlyCollections.has(collection)) {
        return res.status(403).json({ error: 'Coleção restrita ao Administrador Master.' });
      }
      if (collection === 'inviteLinks' && session.role === 'pessoal') {
        return res.status(403).json({ error: 'Apenas Administrador ou Empresa pode alterar links de convite.' });
      }

      const result = await mutateScopeRecord(scope, {
        op,
        collection,
        id,
        record: body.record,
      });

      // Espelha metadados da própria empresa/links no índice mestre para que links de convite abram em qualquer navegador
      if (
        session.role === 'empresa' &&
        session.companyId &&
        (collection === 'inviteLinks' || collection === 'companies') &&
        id
      ) {
        const rec = body.record && typeof body.record === 'object' ? (body.record as Record<string, any>) : null;
        const ownsRecord =
          (collection === 'companies' && (id === session.companyId || rec?.id === session.companyId)) ||
          (collection === 'inviteLinks' && rec?.companyId === session.companyId);
        if (ownsRecord) {
          const masterScope = buildServerTenantScope({
            userId: 'system_master',
            email: 'system@comet',
            name: 'Master Index',
            role: 'admin',
          });
          await mutateScopeRecord(masterScope, {
            op,
            collection,
            id,
            record: body.record,
          }).catch(() => {});
        }
      }

      // Espelha testes concluídos de qualquer conta (Pessoal ou Empresa) no Banco Total Mestre + Leads
      if (op === 'upsert' && collection === 'completedTests' && body.record && typeof body.record === 'object') {
        const rec = body.record as Record<string, any>;
        const masterScope = buildServerTenantScope({
          userId: 'system_master',
          email: 'system@comet',
          name: 'Master Index',
          role: 'admin',
        });
        const mergedRecord = {
          ...rec,
          companyId: rec.companyId || session.companyId,
          companyName: rec.companyName || session.companyName,
          participantEmail: normalizeEmail(rec.participantEmail || session.email),
          participantName: String(rec.participantName || session.name || 'Participante'),
        };
        if (session.role !== 'admin') {
          await mutateScopeRecord(masterScope, {
            op: 'upsert',
            collection: 'completedTests',
            id: id || String(rec.id || `rec_${Date.now()}`),
            record: mergedRecord,
          }).catch(() => {});
        }
        await upsertMasterLead({
          userId: String(rec.participantId || session.userId),
          email: String(mergedRecord.participantEmail || session.email),
          name: mergedRecord.participantName,
          whatsapp: rec.participantWhatsapp || session.whatsapp,
          birthDate: rec.participantBirthDate || session.birthDate,
          roleTitle: rec.participantRole || rec.department || session.profissao,
          companyId: mergedRecord.companyId,
          companyName: mergedRecord.companyName,
          source: mergedRecord.companyId ? 'convite_empresa' : 'teste_direto',
          originTenantKey: scope.tenantKey,
          testId: id || String(rec.id || ''),
          testType: String(rec.testType || 'disc'),
          testTitle: String(rec.testTitle || rec.testType || 'Avaliação'),
          profileSummary: String(rec.blendKey || rec.primaryStyle || ''),
          activityAt: String(rec.completedAt || new Date().toISOString()),
        }).catch(() => {});
      }

      return res.json({
        ...result,
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Erro ao gravar registro.' });
    }
  });

  app.post('/api/data/kv', requireAuth, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const scope = buildServerTenantScope(session);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const op = body.op === 'delete' ? 'delete' : 'save';
      const namespace = String(body.namespace || '').trim().slice(0, 64);
      const key = String(body.key || '').trim().slice(0, 128);

      const result = await mutateScopeKv(scope, {
        op,
        namespace,
        key,
        value: body.value,
      });
      return res.json({
        ...result,
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Erro ao salvar estado na nuvem.' });
    }
  });

  app.post('/api/data/reset-real', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const result = await resetRealDatabaseAdmin();
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: 'Erro ao zerar base real.' });
    }
  });

  // =========================================================================
  // LINKS DE TESTE CORPORATIVOS (PÁGINA EXPLICATIVA, SUBMISSÃO E REABERTURA)
  // =========================================================================

  // Consulta pública segura (apenas metadados da empresa/teste — zero PII ou relatórios)
  app.get('/api/invites/lookup', inviteLimiter, async (req: Request, res: Response) => {
    try {
      const info = await lookupInviteMetadata({
        token: typeof req.query.token === 'string' ? req.query.token : undefined,
        companyId: typeof req.query.companyId === 'string' ? req.query.companyId : undefined,
        testId: typeof req.query.testId === 'string' ? req.query.testId : undefined,
        pathname: typeof req.query.pathname === 'string' ? req.query.pathname : undefined,
      });
      return res.json({ status: 'success', invite: info });
    } catch {
      return res.status(500).json({ error: 'Não foi possível consultar o link de avaliação.' });
    }
  });

  // Salva o resultado concluído no banco específico da empresa + histórico do colaborador
  app.post('/api/invites/submit-result', requireAuth, inviteLimiter, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const companyId = String(body.companyId || session.companyId || '').trim();
      const companyName = body.companyName ? String(body.companyName).trim() : session.companyName;
      const inviteToken = body.inviteToken ? String(body.inviteToken).trim() : undefined;
      const record = body.record && typeof body.record === 'object' ? body.record : null;

      if (!companyId || !record) {
        return res.status(400).json({ error: 'Dados da empresa e do resultado são obrigatórios.' });
      }

      const saved = await saveInviteResultToCompanyAndUser({
        session,
        record,
        companyId,
        companyName,
        inviteToken,
      });

      return res.json({
        status: 'success',
        ...saved,
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Erro ao gravar resultado na empresa.' });
    }
  });

  // Busca o relatório já concluído pelo colaborador autenticado para este link/empresa
  app.get('/api/invites/my-result', requireAuth, inviteLimiter, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      const record = await findInviteResultForUser({
        session,
        companyId: typeof req.query.companyId === 'string' ? req.query.companyId : undefined,
        testType: typeof req.query.testType === 'string' ? req.query.testType : undefined,
        inviteToken: typeof req.query.token === 'string' ? req.query.token : undefined,
      });
      return res.json({
        status: 'success',
        found: Boolean(record),
        record: record || null,
      });
    } catch {
      return res.status(500).json({ error: 'Erro ao consultar relatório salvo.' });
    }
  });

  // =========================================================================
  // BANCO TOTAL DE LEADS (ADMIN MASTER) + WORKSPACE DRIVE/SHEETS INDIVIDUAL
  // =========================================================================

  app.get('/api/admin/leads', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const data = await listMasterLeads();
      return res.json({
        status: 'success',
        ...data,
        storageBackend: getStorageBackendMode(),
      });
    } catch {
      return res.status(500).json({ error: 'Erro ao consultar base total de leads.' });
    }
  });

  const csvSafeCell = (raw: unknown): string => {
    let str = String(raw ?? '').replace(/\r?\n/g, ' ').trim();
    if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
    return `"${str.replace(/"/g, '""')}"`;
  };

  app.get('/api/admin/leads/export-csv', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const data = await listMasterLeads();
      const headers = [
        'Nome',
        'E-mail',
        'WhatsApp',
        'Data de Nascimento',
        'Cargo',
        'Empresa',
        'Origem',
        'Testes Concluídos',
        'Último Teste',
        'Último Perfil',
        'Primeiro Registro',
        'Última Atividade',
      ];
      const rows = data.leads.map((l) => [
        l.name,
        l.email,
        l.whatsapp || '',
        l.birthDate || '',
        l.roleTitle || '',
        l.companyName || 'Pessoal',
        l.source === 'convite_empresa' ? 'Convite Empresa' : l.source === 'cadastro_pessoal' ? 'Cadastro Pessoal' : 'Teste Direto',
        l.testsCompleted,
        l.lastTestTitle || l.lastTestType || '',
        l.lastProfileSummary || '',
        l.firstSeenAt,
        l.lastActivityAt,
      ]);
      const csv =
        '\uFEFF' +
        [headers.map(csvSafeCell).join(';'), ...rows.map((r) => r.map(csvSafeCell).join(';'))].join('\r\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="COMET_Base_Total_Leads.csv"');
      return res.send(csv);
    } catch {
      return res.status(500).json({ error: 'Erro ao exportar CSV de leads.' });
    }
  });

  app.get('/api/company/workspace/status', requireAuth, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      if (session.role !== 'empresa' && session.role !== 'admin') {
        return res.status(403).json({ error: 'Acesso restrito a contas Empresa ou Admin Master.' });
      }
      const companyId =
        session.role === 'admin' && typeof req.query.companyId === 'string' && req.query.companyId.trim()
          ? req.query.companyId.trim()
          : session.companyId || session.userId;
      const companyName =
        session.role === 'admin' && typeof req.query.companyName === 'string' && req.query.companyName.trim()
          ? req.query.companyName.trim()
          : session.companyName || session.name;
      const rawOrgType = typeof req.query.organizationType === 'string' ? req.query.organizationType.trim() : '';
      const organizationType =
        rawOrgType === 'profissional' || rawOrgType === 'recrutador' || rawOrgType === 'instituicao' || rawOrgType === 'empresa'
          ? rawOrgType
          : undefined;
      const workspace = await getOrProvisionCompanyWorkspace({
        companyId,
        companyName,
        organizationType,
        provisionNow: false,
      });
      return res.json({ status: 'success', workspace });
    } catch {
      return res.status(500).json({ error: 'Erro ao consultar espaço individual da empresa.' });
    }
  });

  app.post('/api/company/workspace/provision', requireAuth, async (req: Request, res: Response) => {
    try {
      const session = (req as any).cometSession as SessionPayload;
      if (session.role !== 'empresa' && session.role !== 'admin') {
        return res.status(403).json({ error: 'Acesso restrito a contas Empresa ou Admin Master.' });
      }
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const companyId =
        session.role === 'admin' && body.companyId
          ? String(body.companyId).trim()
          : session.companyId || session.userId;
      const companyName =
        session.role === 'admin' && body.companyName
          ? String(body.companyName).trim()
          : session.companyName || session.name;
      const rawOrgType = typeof body.organizationType === 'string' ? body.organizationType.trim() : '';
      const organizationType =
        rawOrgType === 'profissional' || rawOrgType === 'recrutador' || rawOrgType === 'instituicao' || rawOrgType === 'empresa'
          ? rawOrgType
          : undefined;
      const workspace = await getOrProvisionCompanyWorkspace({
        companyId,
        companyName,
        organizationType,
        provisionNow: true,
      });
      return res.json({ status: 'success', workspace });
    } catch {
      return res.status(500).json({ error: 'Erro ao provisionar Drive e Planilha individuais.' });
    }
  });

  // =========================================================================
  // MOTOR DRIVE DEDICADO POR EMPRESA/PROFISSIONAL + FILA INBOX (v7.0)
  // =========================================================================

  app.get('/api/admin/company/:companyId/motor', requireAdmin, async (req: Request, res: Response) => {
    try {
      const companyId = String(req.params.companyId || '').trim();
      if (!companyId) return res.status(400).json({ error: 'ID da empresa obrigatório.' });
      const rawOrgType = typeof req.query.organizationType === 'string' ? req.query.organizationType.trim() : '';
      const organizationType =
        rawOrgType === 'profissional' || rawOrgType === 'recrutador' || rawOrgType === 'instituicao' || rawOrgType === 'empresa'
          ? rawOrgType
          : undefined;
      const motor = await getCompanyMotorStatus({
        companyId,
        companyName: typeof req.query.companyName === 'string' ? req.query.companyName.trim() : undefined,
        organizationType,
      });
      return res.json({ status: 'success', motor });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Erro ao consultar Motor Drive da organização.' });
    }
  });

  app.post('/api/admin/company/:companyId/motor', requireAdmin, async (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    try {
      const companyId = String(req.params.companyId || '').trim();
      if (!companyId) return res.status(400).json({ error: 'ID da empresa obrigatório.' });
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const mode: 'global' | 'dedicated' = body.mode === 'dedicated' ? 'dedicated' : 'global';
      const rawOrgType = typeof body.organizationType === 'string' ? body.organizationType.trim() : '';
      const organizationType =
        rawOrgType === 'profissional' || rawOrgType === 'recrutador' || rawOrgType === 'instituicao' || rawOrgType === 'empresa'
          ? rawOrgType
          : undefined;
      const motor = await saveCompanyMotorConfig({
        companyId,
        companyName: typeof body.companyName === 'string' ? body.companyName.trim() : undefined,
        organizationType,
        mode,
        dedicatedGasUrl: typeof body.dedicatedGasUrl === 'string' ? body.dedicatedGasUrl.trim() : undefined,
        dedicatedSecret: typeof body.dedicatedSecret === 'string' ? body.dedicatedSecret.trim() : undefined,
        clearSecret: Boolean(body.clearSecret),
      });
      return res.json({ status: 'success', motor });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Erro ao salvar configuração do Motor Drive.' });
    }
  });

  app.post('/api/admin/company/:companyId/inbox/process', requireAdmin, async (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    try {
      const companyId = String(req.params.companyId || '').trim();
      if (!companyId) return res.status(400).json({ error: 'ID da empresa obrigatório.' });
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const rawOrgType = typeof body.organizationType === 'string' ? body.organizationType.trim() : '';
      const organizationType =
        rawOrgType === 'profissional' || rawOrgType === 'recrutador' || rawOrgType === 'instituicao' || rawOrgType === 'empresa'
          ? rawOrgType
          : undefined;
      const result = await processCompanyInboxNow({
        companyId,
        companyName: typeof body.companyName === 'string' ? body.companyName.trim() : undefined,
        organizationType,
      });
      return res.json({ status: result.ok ? 'success' : 'error', result });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Erro ao processar fila Inbox.' });
    }
  });

  // =========================================================================
  // LINKS DE ACESSO DIRETO (LOGIN) — PERSISTIDOS NO BANCO DE DADOS
  // =========================================================================

  const resolveRequestOrigin = (req: Request): string => {
    const xfProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const xfHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
    const proto = xfProto || req.protocol || 'https';
    const host = xfHost || req.get('host') || '';
    return host ? `${proto}://${host}` : '';
  };

  // Consulta pública segura (apenas metadados do link de login — sem senhas ou chaves)
  app.get('/api/auth/direct-links/lookup', inviteLimiter, async (req: Request, res: Response) => {
    try {
      const key = typeof req.query.acesso === 'string' ? req.query.acesso : 'login';
      const info = await lookupDirectLoginLink(key, resolveRequestOrigin(req));
      return res.json({ status: 'success', link: info });
    } catch {
      return res.status(500).json({ error: 'Não foi possível validar o link de acesso direto.' });
    }
  });

  app.get('/api/admin/direct-links', requireAdmin, async (req: Request, res: Response) => {
    try {
      const data = await getDirectLoginLinks(resolveRequestOrigin(req));
      return res.json({ status: 'success', ...data });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Erro ao carregar links de login do banco.' });
    }
  });

  app.post('/api/admin/direct-links/save', requireAdmin, async (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await saveDirectLoginLinksConfig({
        baseUrl: typeof body.baseUrl === 'string' ? body.baseUrl : undefined,
        links: Array.isArray(body.links) ? body.links : undefined,
        fallbackOrigin: resolveRequestOrigin(req),
      });
      return res.json({ status: 'success', ...data });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Erro ao salvar links de login no banco.' });
    }
  });

  app.post('/api/admin/direct-links/toggle', requireAdmin, async (req: Request, res: Response) => {
    if (!verifyRequestOrigin(req)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await toggleDirectLoginLink({
        key: String(body.key || ''),
        fallbackOrigin: resolveRequestOrigin(req),
      });
      return res.json({ status: 'success', ...data });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Erro ao atualizar status do link de login.' });
    }
  });
}
