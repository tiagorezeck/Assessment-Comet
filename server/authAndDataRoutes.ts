import type { Express, Request, Response } from 'express';
import {
  bootstrapAdminCredential,
  buildServerTenantScope,
  checkScopeVersion,
  clearSessionCookie,
  createRateLimiter,
  getAuthBootstrapStatus,
  getCredentialByEmail,
  getScopeDelta,
  getScopeSnapshotAndKv,
  getStorageBackendMode,
  hashPassword,
  mutateScopeKv,
  mutateScopeRecord,
  normalizeEmail,
  readSessionFromRequest,
  requireAdmin,
  requireAuth,
  resetRealDatabaseAdmin,
  setSessionCookie,
  upsertCredential,
  verifyEnvMasterOverride,
  verifyPassword,
  verifyRequestOrigin,
  type SessionPayload,
  type UserRole,
} from './backendEngine.js';

const authLimiter = createRateLimiter({ windowMs: 60_000, max: 20, keyPrefix: 'auth' });
const pollLimiter = createRateLimiter({ windowMs: 60_000, max: 120, keyPrefix: 'poll' });

function sessionToClientUser(session: SessionPayload) {
  return {
    id: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
    companyId: session.companyId,
    companyName: session.companyName,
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
        });
      }
      return res.json({
        authenticated: true,
        user: sessionToClientUser(session),
        needsInitialAdminSetup: false,
        storageBackend: status.storageBackend,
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

      const session = setSessionCookie(res, {
        userId: result.user.userId,
        email: result.user.email,
        name: result.user.name,
        role: 'admin',
        tenantKey: scope.tenantKey,
        folderSlug: scope.folderSlug,
      });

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

      const session = setSessionCookie(res, {
        userId: matched.userId,
        email: matched.email,
        name: matched.name,
        role: matched.role,
        companyId: matched.companyId,
        companyName: matched.companyName,
        tenantKey: scope.tenantKey,
        folderSlug: scope.folderSlug,
      });

      return res.json({
        authenticated: true,
        user: sessionToClientUser(session),
        storageBackend: getStorageBackendMode(),
      });
    } catch (err: any) {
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

      if (!name || name.length < 2) {
        return res.status(400).json({ error: 'Informe seu nome completo.' });
      }
      if (!email || !email.includes('@')) {
        return res.status(400).json({ error: 'Informe um e-mail válido.' });
      }
      if (password.length < 8) {
        return res.status(400).json({ error: 'A senha deve ter pelo menos 8 caracteres.' });
      }

      const existing = await getCredentialByEmail(email);
      if (existing) {
        return res.status(409).json({ error: 'Este e-mail já está cadastrado.' });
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
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: now,
        updatedAt: now,
      });

      const scope = buildServerTenantScope({ userId, email, name, role });
      await mutateScopeRecord(scope, {
        op: 'upsert',
        collection: 'managedUsers',
        id: userId,
        record: { id: userId, name, email, role, status: 'ativo', createdAt: now },
      }).catch(() => {});

      const session = setSessionCookie(res, {
        userId,
        email,
        name,
        role,
        tenantKey: scope.tenantKey,
        folderSlug: scope.folderSlug,
      });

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
  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    clearSessionCookie(res);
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

      const result = await mutateScopeRecord(scope, {
        op,
        collection,
        id,
        record: body.record,
      });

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
}
