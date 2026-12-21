import React, { useEffect, useState } from 'react';
import { AuthUser, COMMON_ROLE_OPTIONS, PendingInviteContext, UserRole } from '../../types/auth';
import { ImageUploadAdjuster } from '../../components/ui/ImageUploadAdjuster';
import {
  formatCnpj,
  formatPhoneBR,
  isValidEmail,
  isValidPhoneBR,
  isValidStateUF,
  isValidWebsiteOrSocial,
  normalizeStateUF,
  normalizeWebsiteOrSocial,
} from '../../utils/contactValidation';
import {
  DEMO_ACCESS_CREDENTIALS,
  getStoredCompanies,
} from './authStore';
import { activateLocalDemoSession } from './demoSessionStore';
import { syncUserOnAuth } from './userAdminStore';
import { getPlatformSettings } from './settingsStore';
import { getTestDefinition } from '../tests/registry';
import {
  apiFetch,
  bootstrapFromCloud,
  setAuthMetaState,
  startRealtimePolling,
} from '../database/memoryCloudStore';
import { FONT, SANS } from '../../data/discData';
import { CometBrandLogo } from '../../components/CometBrandLogo';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Gift,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';

interface LoginViewProps {
  onLogin: (user: AuthUser) => void;
  onCancel?: () => void;
  onBackToLanding?: () => void;
  initialRole?: UserRole;
  invitedCompanyName?: string;
  pendingInvite?: PendingInviteContext | null;
  demoNotice?: string | null;
  initialAuthMode?: 'login' | 'signup';
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLogin,
  onCancel,
  onBackToLanding,
  initialRole = 'pessoal',
  invitedCompanyName,
  pendingInvite,
  demoNotice,
  initialAuthMode,
}) => {
  const isInviteRegistration = Boolean(pendingInvite);
  const companies = getStoredCompanies();
  const platformSettings = getPlatformSettings();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    isInviteRegistration ? 'pessoal' : initialRole
  );
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(
    initialAuthMode || (isInviteRegistration ? 'signup' : 'login')
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [profissao, setProfissao] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [city, setCity] = useState('');
  const [stateUf, setStateUf] = useState('');
  const [website, setWebsite] = useState('');

  // Company signup / selection state
  const [companySelectionMode, setCompanySelectionMode] = useState<'new' | 'existing'>(
    companies.length > 0 ? 'existing' : 'new'
  );
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(
    companies[0]?.id || ''
  );
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyCnpj, setNewCompanyCnpj] = useState('');

  const effectiveCompanyName = pendingInvite?.companyName || invitedCompanyName || '';
  const [empresaInput, setEmpresaInput] = useState(effectiveCompanyName);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [bootstrapName, setBootstrapName] = useState('Administrador Master');
  const [bootstrapEmail, setBootstrapEmail] = useState('proftiagorezeck@gmail.com');
  const [bootstrapPassword, setBootstrapPassword] = useState('');
  const [storageBackend, setStorageBackend] = useState<'gas' | 'memory' | 'unknown'>('unknown');
  const [databaseWarning, setDatabaseWarning] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void apiFetch(`/api/auth/session?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!active) return;
        const need = Boolean(data.needsInitialAdminSetup);
        setNeedsBootstrap(need);
        setStorageBackend(data.storageBackend || 'unknown');
        setDatabaseWarning(data.databaseWarning ? String(data.databaseWarning) : null);
        setAuthMetaState({
          authenticated: Boolean(data.authenticated),
          needsInitialAdminSetup: need,
          storageBackend: data.storageBackend,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const effectiveMode: 'login' | 'signup' = selectedRole === 'admin' ? 'login' : authMode;

  const inviteBlocked = Boolean(
    pendingInvite?.quotaExhausted || pendingInvite?.expiredOrInactive
  );

  const inviteTestsLabel = pendingInvite?.testIds
    .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase())
    .join(' · ');

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setAuthError(null);
    if (role === 'admin') {
      setAuthMode('login');
    }
  };

  const handleBootstrapAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!isValidEmail(bootstrapEmail)) {
      setAuthError('Informe um e-mail válido no padrão nome@dominio.com.');
      return;
    }
    if (bootstrapPassword.length < 8) {
      setAuthError('Escolha uma senha forte com pelo menos 8 caracteres.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify({
          name: bootstrapName.trim() || 'Administrador Master',
          email: bootstrapEmail.trim().toLowerCase(),
          password: bootstrapPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.user) {
        setAuthError(data?.error || 'Não foi possível concluir a configuração inicial.');
        return;
      }
      setNeedsBootstrap(false);
      setAuthMetaState({
        authenticated: true,
        needsInitialAdminSetup: false,
        storageBackend: data.storageBackend,
      });
      await bootstrapFromCloud();
      startRealtimePolling();
      const loggedUser: AuthUser = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
      };
      syncUserOnAuth(loggedUser);
      onLogin(loggedUser);
    } catch {
      setAuthError('Erro de conexão com o servidor ao configurar o Administrador Master.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (inviteBlocked) return;

    if (
      effectiveMode === 'signup' &&
      isInviteRegistration &&
      pendingInvite?.requirePhoto &&
      !avatarUrl
    ) {
      setAuthError('A foto de perfil é obrigatória para iniciar esta avaliação. Anexe e ajuste sua foto acima.');
      return;
    }

    if (effectiveMode === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        setAuthError('Informe seu nome completo.');
        return;
      }
      if (!isValidEmail(email)) {
        setAuthError('Informe um e-mail válido no padrão nome@dominio.com.');
        return;
      }
      const cleanPhone = whatsapp.trim();
      const phoneRequired = isInviteRegistration || platformSettings.requireWhatsappOnSignup;
      if (phoneRequired && !cleanPhone) {
        setAuthError('Informe seu número de WhatsApp no padrão (00) 00000-0000.');
        return;
      }
      if (cleanPhone && !isValidPhoneBR(cleanPhone)) {
        setAuthError('WhatsApp inválido. Use o padrão (00) 00000-0000 ou (00) 0000-0000.');
        return;
      }
      if (stateUf.trim() && !isValidStateUF(stateUf)) {
        setAuthError('Informe uma UF brasileira válida (ex: SP, RJ, MG).');
        return;
      }
      if (website.trim() && !isValidWebsiteOrSocial(website)) {
        setAuthError('Site/rede inválido. Informe um link válido (ex: https://site.com.br) ou @perfil.');
        return;
      }
    } else if (email.includes('@') && !isValidEmail(email)) {
      setAuthError('Informe um e-mail válido no padrão nome@dominio.com.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = effectiveMode === 'signup' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        effectiveMode === 'signup'
          ? {
              name: name.trim(),
              email: email.trim().toLowerCase(),
              password,
              birthDate: birthDate.trim() || undefined,
              profissao: profissao.trim() || undefined,
              whatsapp: whatsapp.trim() ? formatPhoneBR(whatsapp) : undefined,
              avatarUrl:
                isInviteRegistration && !pendingInvite?.requirePhoto ? undefined : avatarUrl || undefined,
              city: city.trim() || undefined,
              state: normalizeStateUF(stateUf) || undefined,
              website: website.trim() ? normalizeWebsiteOrSocial(website) : undefined,
              companyId: pendingInvite?.companyId || undefined,
              companyName: effectiveCompanyName || empresaInput.trim() || undefined,
            }
          : {
              email: email.trim().toLowerCase(),
              password,
            };

      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.user) {
        setAuthError(data?.error || 'Credenciais inválidas.');
        return;
      }

      if (selectedRole === 'admin' && data.user.role !== 'admin') {
        await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
        setAuthError('Esta conta não possui permissão de Administrador Master.');
        return;
      }

      setAuthMetaState({
        authenticated: true,
        needsInitialAdminSetup: false,
        storageBackend: data.storageBackend,
      });
      await bootstrapFromCloud();
      startRealtimePolling();

      const loggedUser: AuthUser = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        companyId: data.user.companyId || pendingInvite?.companyId || undefined,
        companyName:
          data.user.companyName || effectiveCompanyName || empresaInput.trim() || undefined,
        profissao: data.user.profissao || profissao.trim() || undefined,
        whatsapp: data.user.whatsapp || whatsapp.trim() || undefined,
        birthDate: data.user.birthDate || birthDate.trim() || undefined,
        avatarUrl:
          data.user.avatarUrl ||
          (isInviteRegistration && !pendingInvite?.requirePhoto ? undefined : avatarUrl),
        city: data.user.city || city.trim() || undefined,
        state: data.user.state || stateUf.trim().toUpperCase() || undefined,
        website: data.user.website || website.trim() || undefined,
      };
      syncUserOnAuth(loggedUser);
      onLogin(loggedUser);
    } catch {
      setAuthError('Erro de conexão com o servidor. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnterDemoDirect = (role: 'pessoal' | 'empresa') => {
    const cred = DEMO_ACCESS_CREDENTIALS[role];
    setAuthError(null);
    activateLocalDemoSession(cred.label);
    syncUserOnAuth(cred.user);
    onLogin(cred.user);
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="min-h-screen bg-[#F7F8FC] dark:bg-slate-950 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors"
    >
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center mb-6">
        <div className="flex justify-center mb-5">
          <CometBrandLogo
            variant="full"
            tone="auto"
            className="h-14 sm:h-18 w-auto mx-auto"
          />
        </div>

        <h2
          style={{ fontFamily: FONT }}
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          {isInviteRegistration
            ? 'Cadastro Individual para Avaliação'
            : effectiveMode === 'signup'
            ? 'Criar Conta no Assessment COMET'
            : 'Entrar no Assessment COMET'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
          {isInviteRegistration
            ? 'Complete seu cadastro individual abaixo para iniciar imediatamente o teste enviado.'
            : effectiveMode === 'signup'
            ? 'Crie seu acesso individual ou corporativo para visualizar ofertas, pacotes e realizar avaliações.'
            : 'Acesse sua conta com e-mail ou usuário e senha cadastrados.'}
        </p>

        {demoNotice && (
          <div className="mt-4 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-bold flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{demoNotice}</span>
          </div>
        )}

        {/* Banner de Convite Gratuito ou Corporativo */}
        {pendingInvite ? (
          <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs text-left space-y-1.5">
            {inviteBlocked ? (
              <div className="flex items-start gap-2.5 text-rose-600 dark:text-rose-400 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {pendingInvite.quotaExhausted
                    ? 'A empresa não possui créditos disponíveis para este teste no momento. Solicite ao gestor a contratação de novos créditos.'
                    : 'Este link de convite está inativo ou atingiu o limite máximo de participantes.'}
                </span>
              </div>
            ) : pendingInvite.type === 'company' ? (
              <>
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Convite Corporativo · {pendingInvite.companyName}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Ao concluir seu cadastro individual, o sistema inicia automaticamente o teste:{' '}
                  <strong className="text-slate-900 dark:text-white">{inviteTestsLabel}</strong>.
                </p>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-[#F26522] text-xs font-bold">
                  <Gift className="w-4 h-4 shrink-0" />
                  <span>
                    Convite COMET{pendingInvite.label ? ` · ${pendingInvite.label}` : ''}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Ao concluir seu cadastro, você responde imediatamente ao(s) teste(s):{' '}
                  <strong className="text-slate-900 dark:text-white">{inviteTestsLabel}</strong>.
                </p>
              </>
            )}
          </div>
        ) : (
          invitedCompanyName && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                Vinculado à empresa: <strong>{invitedCompanyName}</strong>
              </span>
            </div>
          )
        )}
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-slate-200/80 dark:border-slate-800">
          {databaseWarning && (
            <div className="mb-5 p-3.5 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 flex items-start gap-2.5 text-left text-xs font-semibold text-rose-800 dark:text-rose-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>{databaseWarning}</span>
            </div>
          )}

          {!databaseWarning && storageBackend === 'memory' && !isInviteRegistration && (
            <div className="mb-5 p-3 rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 flex items-start gap-2 text-left text-[11px] font-medium text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>Servidor em memória temporária:</strong> logins cadastrados aqui são apagados ao reiniciar. Para usar o mesmo login e senha em todos os dispositivos, configure{' '}
                <code className="font-mono font-bold">GAS_WEBAPP_URL</code> nas variáveis de ambiente do servidor.
              </span>
            </div>
          )}

          {needsBootstrap && !isInviteRegistration && selectedRole !== 'admin' && (
            <div className="mb-5 p-3.5 rounded-2xl border border-amber-300 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/40 flex flex-wrap items-center justify-between gap-2.5 text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200 min-w-0">
                <ShieldCheck className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>Primeiro acesso detectado: nenhum Administrador Master cadastrado ainda.</span>
              </div>
              <button
                type="button"
                onClick={() => handleSelectRole('admin')}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold cursor-pointer shrink-0 transition-colors"
              >
                Cadastrar Admin
              </button>
            </div>
          )}

          {!isInviteRegistration && (
            <>
              {/* Seletor de Perfil de Acesso */}
              <div className="mb-5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2.5">
                  Perfil de Acesso:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectRole('pessoal')}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedRole === 'pessoal'
                        ? 'border-indigo-900 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-900 dark:text-indigo-300">
                          <User className="w-4 h-4" />
                        </div>
                        {selectedRole === 'pessoal' && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-900 dark:text-indigo-400" />
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        Pessoal
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Autoconhecimento e relatórios individuais.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRole('empresa')}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedRole === 'empresa'
                        ? 'border-emerald-700 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/40 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-800 dark:text-emerald-300">
                          <Building2 className="w-4 h-4" />
                        </div>
                        {selectedRole === 'empresa' && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        Empresa
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Equipes, créditos e links corporativos.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRole('admin')}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedRole === 'admin'
                        ? 'border-rose-700 dark:border-rose-400 bg-rose-50/50 dark:bg-rose-950/40 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950 flex items-center justify-center text-rose-800 dark:text-rose-300">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        {selectedRole === 'admin' && (
                          <CheckCircle2 className="w-4 h-4 text-rose-700 dark:text-rose-400" />
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        Admin
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Gestão master, planos e banco.
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Abas Entrar vs Cadastrar-se (para Pessoal e Empresa) */}
              {selectedRole !== 'admin' ? (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Já tenho conta (Entrar)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthError(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Criar Cadastro</span>
                  </button>
                </div>
              ) : needsBootstrap ? (
                <div className="mb-5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 font-semibold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>Primeiro Acesso: crie abaixo a senha do seu Administrador Master.</span>
                </div>
              ) : (
                <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-800 dark:text-rose-200 font-semibold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>Acesso do Administrador Master com e-mail e senha.</span>
                </div>
              )}
            </>
          )}

          {isInviteRegistration && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  authMode === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Primeiro Acesso</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Já respondi (Entrar)</span>
              </button>
            </div>
          )}

          {/* Formulário: quando primeiro acesso no perfil Admin, exibe diretamente o cadastro Master */}
          {needsBootstrap && !isInviteRegistration && selectedRole === 'admin' ? (
            <form onSubmit={handleBootstrapAdmin} className="space-y-4">
              <div className="p-4 rounded-2xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 space-y-3 text-left">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Configurar Administrador Master</span>
                </div>
                <p className="text-[11px] text-amber-900/85 dark:text-amber-200/85 leading-relaxed">
                  A base real está zerada. Defina nome, e-mail e senha inicial (mínimo 8 caracteres). Após ativar, este formulário de primeiro acesso é bloqueado automaticamente.
                </p>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Nome do Administrador <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={bootstrapName}
                      onChange={(e) => setBootstrapName(e.target.value)}
                      placeholder="Nome do Administrador"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300/80 dark:border-amber-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      E-mail do Administrador <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={bootstrapEmail}
                      onChange={(e) => setBootstrapEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300/80 dark:border-amber-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Criar Senha Master (mín. 8 caracteres) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={bootstrapPassword}
                      onChange={(e) => setBootstrapPassword(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300/80 dark:border-amber-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </div>

              {authError && (
                <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{submitting ? 'Ativando...' : 'Ativar Administrador Master'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Bloco Empresa quando cadastrando em Empresa */}
            {effectiveMode === 'signup' && selectedRole === 'empresa' && !isInviteRegistration && (
              <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Dados da Empresa</span>
                  </span>

                  {companies.length > 0 && (
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setCompanySelectionMode('new')}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          companySelectionMode === 'new'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        Nova Empresa
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompanySelectionMode('existing')}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          companySelectionMode === 'existing'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        Empresa Existente
                      </button>
                    </div>
                  )}
                </div>

                {companySelectionMode === 'existing' && companies.length > 0 ? (
                  <select
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.accessCode})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Razão Social / Nome da Empresa <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={newCompanyName}
                        onChange={(e) => setNewCompanyName(e.target.value)}
                        placeholder="Ex: Nexus Consultoria Ltda"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        CNPJ (Opcional)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={newCompanyCnpj}
                        onChange={(e) => setNewCompanyCnpj(formatCnpj(e.target.value))}
                        placeholder="00.000.000/0001-00"
                        maxLength={18}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Campos de Cadastro (apenas quando em mode === 'signup') */}
            {effectiveMode === 'signup' && (
              <>
                {isInviteRegistration && pendingInvite?.audience === 'candidato' && (
                  <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-xs text-sky-900 dark:text-sky-200 font-bold flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>
                      Cadastro de Candidato à Vaga
                      {pendingInvite.jobTitle ? ` · ${pendingInvite.jobTitle}` : ''}
                    </span>
                  </div>
                )}

                {/* REGRA ESTRITA DE FOTO: em links de convite, SÓ aparece se requirePhoto === true */}
                {(!isInviteRegistration || Boolean(pendingInvite?.requirePhoto)) && (
                  <ImageUploadAdjuster
                    value={avatarUrl}
                    onChange={setAvatarUrl}
                    label={
                      selectedRole === 'empresa' && !isInviteRegistration
                        ? 'Foto do Responsável ou Logo'
                        : 'Foto de Perfil'
                    }
                    helperText={
                      isInviteRegistration && pendingInvite?.requirePhoto
                        ? 'Foto obrigatória para iniciar esta avaliação. Envie ou cole um link e ajuste o enquadramento.'
                        : 'Opcional — envie uma foto ou cole um link (URL) e ajuste o zoom.'
                    }
                    required={Boolean(isInviteRegistration && pendingInvite?.requirePhoto)}
                    defaultShape="circle"
                    compact
                  />
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Nome Completo: <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Seu Nome Completo"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Data de Nascimento: <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      type="date"
                      required
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {isInviteRegistration ? 'Cargo:' : 'Profissão / Cargo Atual:'}{' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      list="signup-role-suggestions"
                      required
                      value={profissao}
                      onChange={(e) => setProfissao(e.target.value)}
                      placeholder="Ex: Empresário, Gestor, Líder, Analista de RH..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                    />
                    <datalist id="signup-role-suggestions">
                      {COMMON_ROLE_OPTIONS.filter((o) => o !== 'Outro').map((opt) => (
                        <option key={opt} value={opt} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {selectedRole === 'pessoal' && !isInviteRegistration && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Empresa {effectiveCompanyName ? '(Vinculada pelo Link)' : '(Opcional)'}:
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={effectiveCompanyName || empresaInput}
                        disabled={Boolean(effectiveCompanyName)}
                        onChange={(e) => setEmpresaInput(e.target.value)}
                        placeholder="Nome da sua empresa ou grupo (opcional)"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-600 dark:disabled:text-slate-300"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    WhatsApp:{' '}
                    {isInviteRegistration || platformSettings.requireWhatsappOnSignup ? (
                      <span className="text-rose-500">*</span>
                    ) : (
                      <span className="text-slate-400 font-normal">(Opcional)</span>
                    )}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      inputMode="tel"
                      required={isInviteRegistration || platformSettings.requireWhatsappOnSignup}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(formatPhoneBR(e.target.value))}
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                    />
                  </div>
                </div>

                {!isInviteRegistration && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                        Cidade <span className="text-slate-400 font-normal">(Opcional)</span>
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ex: São Paulo"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm bg-slate-50/50 dark:bg-slate-800/60"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                        UF
                      </label>
                      <input
                        type="text"
                        maxLength={2}
                        value={stateUf}
                        onChange={(e) => setStateUf(normalizeStateUF(e.target.value))}
                        placeholder="SP"
                        className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm uppercase bg-slate-50/50 dark:bg-slate-800/60"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                        LinkedIn / Site <span className="text-slate-400 font-normal">(Opcional)</span>
                      </label>
                      <input
                        type="text"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://... ou @perfil"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm bg-slate-50/50 dark:bg-slate-800/60"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* E-mail e Senha (sempre visíveis) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                E-mail: <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  autoComplete={effectiveMode === 'login' ? 'username' : 'email'}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Senha: <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                />
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={inviteBlocked}
              className="w-full py-3.5 px-4 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-6 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isInviteRegistration
                  ? '#F26522'
                  : selectedRole === 'pessoal'
                  ? '#0f172a'
                  : selectedRole === 'empresa'
                  ? '#047857'
                  : '#be123c',
              }}
            >
              <span>
                {isInviteRegistration
                  ? effectiveMode === 'login'
                    ? 'Acessar Meu Relatório'
                    : 'Concluir Cadastro e Responder Teste'
                  : effectiveMode === 'signup'
                  ? `Criar Cadastro ${selectedRole === 'empresa' ? 'Empresarial' : 'Pessoal'}`
                  : `Entrar no Módulo ${
                      selectedRole === 'admin'
                        ? 'Admin'
                        : selectedRole === 'empresa'
                        ? 'Empresa'
                        : 'Pessoal'
                    }`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
          )}

          {!isInviteRegistration && effectiveMode === 'login' && (
            <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Apresentação Comercial (Modo Demo Isolado)</span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {storageBackend === 'gas' ? 'Drive/Sheets ativo' : 'Sem gravar na base real'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(['pessoal', 'empresa'] as const).map((role) => {
                  const cred = DEMO_ACCESS_CREDENTIALS[role];
                  const accentClass =
                    role === 'pessoal'
                      ? 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20'
                      : 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20';
                  const btnClass =
                    role === 'pessoal'
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white';

                  return (
                    <div
                      key={role}
                      className={`p-3 rounded-xl border ${accentClass} flex flex-col justify-between gap-2`}
                    >
                      <div className="min-w-0 text-left">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {cred.label}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                          {cred.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEnterDemoDirect(role)}
                        className={`w-full px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${btnClass}`}
                      >
                        Explorar Demo
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(onCancel || onBackToLanding) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-center">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white underline cursor-pointer"
                >
                  {isInviteRegistration
                    ? 'Cancelar convite e voltar'
                    : 'Voltar para tela anterior'}
                </button>
              )}
              {onBackToLanding && !isInviteRegistration && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline cursor-pointer font-medium"
                >
                  Voltar para a página inicial (Planos)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
