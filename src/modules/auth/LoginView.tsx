import React, { useState } from 'react';
import { AuthUser, PendingInviteContext, UserRole } from '../../types/auth';
import { DEMO_USERS, getStoredCompanies } from './authStore';
import { syncUserOnAuth, validateUserCredentialsOnLogin } from './userAdminStore';
import { getPlatformSettings } from './settingsStore';
import { getTestDefinition } from '../tests/registry';
import { FONT, SANS } from '../../data/discData';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Gift,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';

interface LoginViewProps {
  onLogin: (user: AuthUser) => void;
  onCancel?: () => void;
  initialRole?: UserRole;
  invitedCompanyName?: string;
  pendingInvite?: PendingInviteContext | null;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLogin,
  onCancel,
  initialRole = 'pessoal',
  invitedCompanyName,
  pendingInvite,
}) => {
  const isInviteRegistration = Boolean(pendingInvite);
  const [selectedRole, setSelectedRole] = useState<UserRole>(
    isInviteRegistration ? 'pessoal' : initialRole
  );
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [profissao, setProfissao] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState('empresa_nexus');
  const [authError, setAuthError] = useState<string | null>(null);
  const companies = getStoredCompanies();
  const platformSettings = getPlatformSettings();

  const effectiveCompanyName = pendingInvite?.companyName || invitedCompanyName || '';
  const [empresaInput, setEmpresaInput] = useState(effectiveCompanyName);

  const inviteBlocked = Boolean(
    pendingInvite?.quotaExhausted || pendingInvite?.expiredOrInactive
  );

  const inviteTestsLabel = pendingInvite?.testIds
    .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase())
    .join(' · ');

  const handleQuickDemoLogin = (role: UserRole) => {
    setAuthError(null);
    onLogin(DEMO_USERS[role]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (inviteBlocked) return;

    const credCheck = validateUserCredentialsOnLogin(email, password);
    if (!credCheck.allowed) {
      setAuthError(credCheck.reason || 'Não foi possível validar suas credenciais.');
      return;
    }

    const finalCompany = effectiveCompanyName || empresaInput || undefined;
    const finalCompanyId = pendingInvite?.companyId || undefined;

    let loggedUser: AuthUser;
    if (selectedRole === 'admin' && !isInviteRegistration) {
      loggedUser = {
        id: credCheck.matchedUser?.id || 'admin_custom',
        name: name || credCheck.matchedUser?.name || 'Administrador',
        email: email || 'admin@sistema.com',
        role: 'admin',
        profissao: profissao || 'Administrador de Sistemas',
        companyName: finalCompany,
      };
    } else if (selectedRole === 'empresa' && !isInviteRegistration) {
      const comp = companies.find((c) => c.id === selectedCompanyId) || companies[0];
      loggedUser = {
        id: credCheck.matchedUser?.id || `empresa_user_${comp.id}`,
        name: name || credCheck.matchedUser?.name || `Gestor RH - ${comp.name}`,
        email: email || `contato@${comp.id}.com.br`,
        role: 'empresa',
        companyId: credCheck.matchedUser?.companyId || comp.id,
        companyName: finalCompany || credCheck.matchedUser?.companyName || comp.name,
        profissao: profissao || 'Gestor de Recursos Humanos',
      };
    } else {
      loggedUser = {
        id: credCheck.matchedUser?.id || `user_pessoal_${Date.now()}`,
        name: name.trim() || credCheck.matchedUser?.name || 'Participante Individual',
        email: email.trim() || `participante.${Date.now()}@comet.com`,
        role: 'pessoal',
        profissao: profissao.trim() || credCheck.matchedUser?.profissao || 'Colaborador / Profissional',
        companyId: finalCompanyId || credCheck.matchedUser?.companyId,
        companyName: finalCompany || credCheck.matchedUser?.companyName,
        whatsapp: whatsapp.trim() || credCheck.matchedUser?.whatsapp,
      };
    }

    syncUserOnAuth(loggedUser, password);
    onLogin(loggedUser);
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="min-h-screen bg-[#F7F8FC] dark:bg-slate-950 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors"
    >
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center mb-6">
        <div className="flex justify-center mb-4">
          <div className="bg-[#0F0C29] px-4 py-3 rounded-2xl shadow-lg border border-slate-800 inline-flex items-center justify-center">
            <img
              src="/logo.png"
              alt="Assessment COMET"
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </div>
        </div>

        <h2
          style={{ fontFamily: FONT }}
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          {isInviteRegistration
            ? 'Cadastro Individual para Avaliação'
            : 'Acesso ao Sistema Assessment COMET'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
          {isInviteRegistration
            ? 'Complete seu cadastro individual abaixo para liberar e iniciar imediatamente sua avaliação.'
            : 'Preencha seus dados cadastrais para acessar o sistema e gerar seus relatórios.'}
        </p>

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
                  Ao concluir seu cadastro individual, será liberado automaticamente o teste:{' '}
                  <strong className="text-slate-900 dark:text-white">{inviteTestsLabel}</strong>.
                </p>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-[#F26522] text-xs font-bold">
                  <Gift className="w-4 h-4 shrink-0" />
                  <span>Convite Gratuito COMET{pendingInvite.label ? ` · ${pendingInvite.label}` : ''}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Ao finalizar seu cadastro normal, você receberá acesso gratuito ao(s) teste(s):{' '}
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
                Vinculado automaticamente à empresa: <strong>{invitedCompanyName}</strong>
              </span>
            </div>
          )
        )}
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-slate-200/80 dark:border-slate-800">
          {/* Seletor de Módulos + Acesso Demo (ocultos em links de convite para obrigar cadastro individual) */}
          {!isInviteRegistration && (
            <>
              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2.5">
                  Selecione o Módulo:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('pessoal')}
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
                        Autoconhecimento e relatório individual.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('empresa')}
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
                        Links corporativos e relatórios.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('admin')}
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
                        Acesso total ao sistema.
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {selectedRole === 'empresa' && (
                <div className="mb-5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Empresa Corporativa:
                  </label>
                  <select
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.accessCode})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Acesso rápido demo */}
              <div className="mb-6 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/85 dark:border-slate-700">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Acesso Rápido de Demonstração (1 Clique):
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('pessoal')}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 text-xs font-bold hover:bg-indigo-100 transition-colors cursor-pointer"
                  >
                    Entrar como Pessoal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('empresa')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    Entrar como Empresa
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('admin')}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
                  >
                    Entrar como Admin
                  </button>
                </div>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-slate-900 px-3 text-slate-400 font-bold">
                    Ou preencha seus dados de cadastro
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Formulário de Cadastro Obrigatório */}
          <form onSubmit={handleSubmit} className="space-y-4">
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
                Profissão / Cargo Atual: <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Briefcase className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={profissao}
                  onChange={(e) => setProfissao(e.target.value)}
                  placeholder="Ex: Analista, Coordenador, Engenheiro, Vendedor..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Empresa {effectiveCompanyName ? '(Vinculada)' : '(Opcional):'}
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
                  placeholder="Nome da sua empresa (opcional)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-600 dark:disabled:text-slate-300"
                />
              </div>
            </div>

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
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@dominio.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Whatsapp:{' '}
                {platformSettings.requireWhatsappOnSignup ? (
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
                  type="text"
                  required={platformSettings.requireWhatsappOnSignup}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(00) 00000-0000"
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
                  ? 'Concluir Cadastro e Liberar Avaliação'
                  : `Entrar no Módulo ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {onCancel && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={onCancel}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white underline cursor-pointer"
              >
                {isInviteRegistration ? 'Cancelar simulação e voltar ao sistema' : 'Voltar para tela anterior'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
