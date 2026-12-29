import React, { useEffect, useMemo, useState } from 'react';
import { COMMON_ROLE_OPTIONS, Company, ManagedUserRecord, UserRole, UserStatus } from '../../types/auth';
import { ImageUploadAdjuster } from '../../components/ui/ImageUploadAdjuster';
import { WhatsAppWebLink } from '../../components/ui/WhatsAppWebLink';
import {
  formatCpfOrCnpj,
  formatPhoneBR,
  isValidCpfOrCnpj,
  isValidEmail,
  isValidPhoneBR,
  isValidStateUF,
  isValidWebsiteOrSocial,
  normalizeStateUF,
  normalizeWebsiteOrSocial,
} from '../../utils/contactValidation';
import { ALL_DIMENSIONS_ORDER, AVAILABLE_TESTS } from '../tests/registry';
import {
  getUserEntitlements,
  LICENSING_EVENT,
  setUserUnlockedTests,
} from '../auth/licensingStore';
import {
  deleteManagedUser,
  getManagedUsers,
  saveManagedUser,
  toggleUserStatus,
  updateUserPassword,
  USERS_ADMIN_EVENT,
} from '../auth/userAdminStore';
import { FONT, SANS } from '../../data/discData';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Trash2,
  Unlock,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

interface AdminUsersPanelProps {
  companies: Company[];
  onOpenPersonTrack?: (user: ManagedUserRecord) => void;
}

export const AdminUsersPanel: React.FC<AdminUsersPanelProps> = ({ companies, onOpenPersonTrack }) => {
  const [users, setUsers] = useState<ManagedUserRecord[]>(() => getManagedUsers());
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal: Criar / Editar Usuário
  const [editingUser, setEditingUser] = useState<ManagedUserRecord | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [formName, setFormName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('pessoal');
  const [formStatus, setFormStatus] = useState<UserStatus>('active');
  const [formCompanyId, setFormCompanyId] = useState('');
  const [formProfissao, setFormProfissao] = useState('');
  const [formWhatsapp, setFormWhatsapp] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formAvatarUrl, setFormAvatarUrl] = useState<string | undefined>(undefined);
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formDocument, setFormDocument] = useState('');
  const [formWebsite, setFormWebsite] = useState('');
  const [userFormError, setUserFormError] = useState<string | null>(null);

  // Modal: Alterar Senha
  const [passwordTarget, setPasswordTarget] = useState<ManagedUserRecord | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [showPassPlain, setShowPassPlain] = useState(true);
  const [copiedPassId, setCopiedPassId] = useState<string | null>(null);

  // Modal: Gerenciar Testes Liberados do Usuário
  const [testsTarget, setTestsTarget] = useState<ManagedUserRecord | null>(null);
  const [selectedTestIds, setSelectedTestIds] = useState<string[]>([]);

  // Versão para re-renderizar contagem de testes liberados quando licensing muda
  const [, setLicensingTick] = useState(0);

  useEffect(() => {
    const refreshUsers = () => setUsers(getManagedUsers());
    const refreshLicensing = () => setLicensingTick((v) => v + 1);
    window.addEventListener(USERS_ADMIN_EVENT, refreshUsers);
    window.addEventListener(LICENSING_EVENT, refreshLicensing);
    return () => {
      window.removeEventListener(USERS_ADMIN_EVENT, refreshUsers);
      window.removeEventListener(LICENSING_EVENT, refreshLicensing);
    };
  }, []);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const stats = useMemo(() => {
    return {
      total: users.length,
      empresa: users.filter((u) => u.role === 'empresa').length,
      pessoal: users.filter((u) => u.role === 'pessoal').length,
      blocked: users.filter((u) => u.status === 'blocked').length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (companyFilter !== 'all') {
        if (companyFilter === 'none' && u.companyId) return false;
        if (companyFilter !== 'none' && u.companyId !== companyFilter) return false;
      }
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        (u.username || '').toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.companyName || '').toLowerCase().includes(q) ||
        (u.profissao || '').toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, statusFilter, companyFilter, searchTerm]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormUsername('');
    setFormEmail('');
    setFormRole('pessoal');
    setFormStatus('active');
    setFormCompanyId('');
    setFormProfissao('');
    setFormWhatsapp('');
    setFormPassword('comet@2026');
    setFormNotes('');
    setFormAvatarUrl(undefined);
    setFormCity('');
    setFormState('');
    setFormDocument('');
    setFormWebsite('');
    setUserFormError(null);
    setShowUserModal(true);
  };

  const openEditModal = (u: ManagedUserRecord) => {
    setEditingUser(u);
    setFormName(u.name);
    setFormUsername(u.username || '');
    setFormEmail(u.email);
    setFormRole(u.role);
    setFormStatus(u.status);
    setFormCompanyId(u.companyId || '');
    setFormProfissao(u.profissao || '');
    setFormWhatsapp(formatPhoneBR(u.whatsapp || ''));
    setFormPassword(u.password || 'comet@2026');
    setFormNotes(u.notes || '');
    setFormAvatarUrl(u.avatarUrl || undefined);
    setFormCity(u.city || '');
    setFormState(normalizeStateUF(u.state || ''));
    setFormDocument(u.document ? formatCpfOrCnpj(u.document) : '');
    setFormWebsite(u.website || '');
    setUserFormError(null);
    setShowUserModal(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setUserFormError(null);

    if (!formName.trim() || formName.trim().length < 2) {
      setUserFormError('Informe o nome completo do usuário.');
      return;
    }

    const cleanEmail = formEmail.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setUserFormError('Informe um e-mail válido no padrão nome@dominio.com.');
      return;
    }

    const cleanPhone = formWhatsapp.trim();
    if (cleanPhone && !isValidPhoneBR(cleanPhone)) {
      setUserFormError('Informe um WhatsApp/telefone válido no padrão (00) 00000-0000 ou (00) 0000-0000.');
      return;
    }

    const cleanDoc = formDocument.trim();
    if (cleanDoc && !isValidCpfOrCnpj(cleanDoc)) {
      setUserFormError('CPF/CNPJ inválido. Use o padrão 000.000.000-00 ou 00.000.000/0001-00.');
      return;
    }

    const cleanUf = normalizeStateUF(formState);
    if (cleanUf && !isValidStateUF(cleanUf)) {
      setUserFormError('Informe uma UF brasileira válida (ex: SP, RJ, MG).');
      return;
    }

    const cleanWebsite = formWebsite.trim();
    if (cleanWebsite && !isValidWebsiteOrSocial(cleanWebsite)) {
      setUserFormError('Site/rede inválido. Informe um link válido (ex: https://site.com.br) ou @perfil.');
      return;
    }

    const comp = formCompanyId ? companies.find((c) => c.id === formCompanyId) : undefined;
    const record: ManagedUserRecord = {
      id: editingUser?.id || `user_${formRole}_${Date.now()}`,
      name: formName.trim(),
      username: formUsername.trim() || undefined,
      email: cleanEmail,
      role: formRole,
      status: formStatus,
      password: formPassword.trim() || 'comet@2026',
      companyId: comp?.id || (formRole === 'empresa' ? companies[0]?.id : undefined),
      companyName: comp?.name || (formRole === 'empresa' ? companies[0]?.name : undefined),
      profissao: formProfissao.trim() || undefined,
      whatsapp: cleanPhone ? formatPhoneBR(cleanPhone) : undefined,
      createdAt: editingUser?.createdAt || new Date().toISOString(),
      lastLoginAt: editingUser?.lastLoginAt,
      notes: formNotes.trim() || undefined,
      avatarUrl: formAvatarUrl || undefined,
      city: formCity.trim() || undefined,
      state: cleanUf || undefined,
      document: cleanDoc ? formatCpfOrCnpj(cleanDoc) : undefined,
      website: cleanWebsite ? normalizeWebsiteOrSocial(cleanWebsite) : undefined,
    };

    const next = saveManagedUser(record);
    setUsers(next);
    setShowUserModal(false);
    showToast(editingUser ? `Usuário "${record.name}" atualizado.` : `Usuário "${record.name}" criado.`);
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#';
    let pass = 'Comet@';
    for (let i = 0; i < 6; i++) {
      pass += chars[Math.floor(Math.random() * chars.length)];
    }
    setNewPasswordInput(pass);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTarget || !newPasswordInput.trim()) return;
    const next = updateUserPassword(passwordTarget.id, newPasswordInput.trim());
    setUsers(next);
    showToast(`Senha redefinida para ${passwordTarget.name}.`);
    setPasswordTarget(null);
    setNewPasswordInput('');
  };

  const handleToggleBlock = (u: ManagedUserRecord) => {
    const next = toggleUserStatus(u.id);
    setUsers(next);
    showToast(
      u.status === 'active'
        ? `Acesso bloqueado para ${u.name}.`
        : `Acesso liberado para ${u.name}.`
    );
  };

  const handleOpenTestsModal = (u: ManagedUserRecord) => {
    const ent = getUserEntitlements({ id: u.id, email: u.email });
    setSelectedTestIds(ent.unlockedTestIds);
    setTestsTarget(u);
  };

  const handleSaveUserTests = () => {
    if (!testsTarget) return;
    setUserUnlockedTests({ id: testsTarget.id, email: testsTarget.email }, selectedTestIds);
    showToast(`Permissões de ${selectedTestIds.length} teste(s) salvas para ${testsTarget.name}.`);
    setTestsTarget(null);
  };

  const handleCopyPassword = async (u: ManagedUserRecord) => {
    try {
      await navigator.clipboard.writeText(u.password);
      setCopiedPassId(u.id);
      setTimeout(() => setCopiedPassId(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ fontFamily: SANS }} className="space-y-6">
      {/* Feedback */}
      {feedback && (
        <div className="px-4 py-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* KPIs de Usuários */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>Total de Contas</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.total}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Usuários registrados no sistema
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>Gestores Empresa</span>
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {stats.empresa}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Contas corporativas (RH / Liderança)
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>Usuários Pessoal</span>
            <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
            {stats.pessoal}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Leads individuais &amp; colaboradores
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
            <span>Contas Bloqueadas</span>
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-rose-600 dark:text-rose-400">
            {stats.blocked}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Acesso suspenso pelo administrador
          </div>
        </div>
      </div>

      {/* Barra de Filtros & Ação Principal */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'empresa', label: 'Empresa' },
                { id: 'pessoal', label: 'Pessoal' },
                { id: 'admin', label: 'Admin' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoleFilter(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  roleFilter === item.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
            <div className="relative flex-1 sm:flex-initial sm:w-64 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar nome, e-mail ou empresa..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-300"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | UserStatus)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="all">Todos os status</option>
              <option value="active">Somente ativos</option>
              <option value="blocked">Somente bloqueados</option>
            </select>

            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="all">Todas as empresas</option>
              <option value="none">Sem vínculo empresarial</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-bold text-xs flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Usuário</span>
            </button>
          </div>
        </div>

        {/* Tabela Desktop/Notebook */}
        <div className="hidden md:block overflow-x-auto border-t border-slate-100 dark:border-slate-800 -mx-4 sm:-mx-5">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
              <tr>
                <th className="py-3 px-5">Usuário</th>
                <th className="py-3 px-4">Perfil / Vínculo</th>
                <th className="py-3 px-4">Testes Liberados</th>
                <th className="py-3 px-4">Situação</th>
                <th className="py-3 px-4">Último Acesso</th>
                <th className="py-3 px-5 text-right">Ações de Controle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((u) => {
                const ent = getUserEntitlements({ id: u.id, email: u.email });
                const isBlocked = u.status === 'blocked';
                return (
                  <tr
                    key={u.id}
                    className={`transition-colors ${
                      isBlocked
                        ? 'bg-rose-50/40 dark:bg-rose-950/10'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        {u.avatarUrl ? (
                          <img
                            src={u.avatarUrl}
                            alt={u.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs flex items-center justify-center shrink-0">
                            {(u.name || 'U').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{u.name}</div>
                          <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate">
                            {u.username ? <span className="font-semibold text-slate-700 dark:text-slate-300">@{u.username} · </span> : null}
                            {u.email}
                            {u.profissao ? ` · ${u.profissao}` : ''}
                          </div>
                          {u.whatsapp && (
                            <div className="mt-0.5 text-[11px]">
                              <WhatsAppWebLink phone={u.whatsapp} contactName={u.name} />
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {u.role === 'admin'
                          ? 'Administrador'
                          : u.role === 'empresa'
                          ? 'Empresa (Gestor)'
                          : 'Pessoal (Individual)'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {u.companyName || 'Conta autônoma'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      {u.role === 'admin' ? (
                        <span className="text-slate-500 dark:text-slate-400">Acesso Total</span>
                      ) : u.role === 'empresa' ? (
                        <span className="text-slate-500 dark:text-slate-400">Via Plano Corporativo</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenTestsModal(u)}
                          className="text-indigo-700 dark:text-indigo-300 hover:underline font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>{ent.unlockedTestIds.length} teste(s)</span>
                        </button>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {isBlocked ? (
                        <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-bold">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Bloqueado</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Ativo</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleDateString('pt-BR')
                        : 'Nunca acessou'}
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyPassword(u)}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Copiar senha atual"
                        >
                          {copiedPassId === u.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPasswordTarget(u);
                            setNewPasswordInput(u.password || '');
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                          title="Alterar senha do usuário"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Senha</span>
                        </button>

                        {u.role === 'pessoal' && onOpenPersonTrack && (
                          <button
                            type="button"
                            onClick={() => onOpenPersonTrack(u)}
                            className="px-2.5 py-1.5 rounded-lg border border-orange-200 dark:border-orange-800/70 text-[#F26522] hover:bg-orange-50 dark:hover:bg-orange-950/40 font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                            title="Abrir trilha e todos os relatórios desta pessoa"
                          >
                            <Compass className="w-3.5 h-3.5" />
                            <span>Trilha</span>
                          </button>
                        )}

                        {u.role === 'pessoal' && (
                          <button
                            type="button"
                            onClick={() => handleOpenTestsModal(u)}
                            className="px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                            title="Liberar ou bloquear testes para este usuário"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>Testes</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleBlock(u)}
                          disabled={u.id === 'user_admin'}
                          className={`px-2.5 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isBlocked
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                          }`}
                          title={isBlocked ? 'Desbloquear acesso' : 'Bloquear acesso'}
                        >
                          {isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          <span>{isBlocked ? 'Liberar' : 'Bloquear'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Editar dados"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {u.id !== 'user_admin' && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = deleteManagedUser(u.id);
                              setUsers(next);
                              showToast(`Usuário "${u.name}" removido.`);
                            }}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            title="Remover usuário"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 dark:text-slate-400">
                    Nenhum usuário encontrado com os filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Lista Mobile/Tablet Compacta */}
        <div className="md:hidden space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          {filteredUsers.map((u) => {
            const isBlocked = u.status === 'blocked';
            const ent = getUserEntitlements({ id: u.id, email: u.email });
            return (
              <div
                key={u.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{u.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.email}</div>
                    {u.whatsapp && (
                      <div className="text-[11px] mt-0.5">
                        <WhatsAppWebLink phone={u.whatsapp} contactName={u.name} />
                      </div>
                    )}
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {u.role === 'empresa' ? 'Empresa' : u.role === 'admin' ? 'Admin' : 'Pessoal'}
                      {u.companyName ? ` · ${u.companyName}` : ''}
                    </div>
                  </div>
                  {isBlocked ? (
                    <span className="text-xs font-bold text-rose-600 dark:text-rose-400 shrink-0">Bloqueado</span>
                  ) : (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">Ativo</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordTarget(u);
                      setNewPasswordInput(u.password || '');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Alterar Senha
                  </button>
                  {u.role === 'pessoal' && (
                    <button
                      type="button"
                      onClick={() => handleOpenTestsModal(u)}
                      className="px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer"
                    >
                      Testes ({ent.unlockedTestIds.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleToggleBlock(u)}
                    disabled={u.id === 'user_admin'}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-40"
                  >
                    {isBlocked ? 'Liberar' : 'Bloquear'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(u)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Editar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Criar / Editar Usuário */}
      {showUserModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 style={{ fontFamily: FONT }} className="text-xl font-bold">
                {editingUser ? 'Editar Usuário' : 'Cadastrar Novo Usuário'}
              </h3>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4 text-xs">
              {userFormError && (
                <div className="p-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{userFormError}</span>
                </div>
              )}
              <ImageUploadAdjuster
                value={formAvatarUrl}
                onChange={setFormAvatarUrl}
                label="Foto de Perfil"
                helperText="Envie uma foto ou cole um link (URL) e ajuste o zoom/posição."
                defaultShape="circle"
                compact
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Usuário de Login (Opcional)
                  </label>
                  <input
                    type="text"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    placeholder="Ex: Carlos, Nexus, Admin"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  E-mail de Acesso *
                </label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Tipo de Conta
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="pessoal">Pessoal (Participante / Lead)</option>
                    <option value="empresa">Empresa (Gestor RH)</option>
                    <option value="admin">Administrador Master</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Status do Acesso
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as UserStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="active">Ativo (Liberado)</option>
                    <option value="blocked">Bloqueado (Suspenso)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Empresa Vinculada {formRole === 'empresa' ? '*' : '(Opcional)'}
                </label>
                <select
                  value={formCompanyId}
                  onChange={(e) => setFormCompanyId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="">Sem vínculo corporativo</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.accessCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Cargo / Profissão
                  </label>
                  <input
                    type="text"
                    list="comet-role-options"
                    value={formProfissao}
                    onChange={(e) => setFormProfissao(e.target.value)}
                    placeholder="Ex: Empresário, Gestor, Líder, Analista de RH..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <datalist id="comet-role-options">
                    {COMMON_ROLE_OPTIONS.filter((o) => o !== 'Outro').map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    WhatsApp / Contato
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={formWhatsapp}
                    onChange={(e) => setFormWhatsapp(formatPhoneBR(e.target.value))}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="Ex: São Paulo"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    UF
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={formState}
                    onChange={(e) => setFormState(normalizeStateUF(e.target.value))}
                    placeholder="SP"
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white uppercase"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    CPF / CNPJ (Opcional)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formDocument}
                    onChange={(e) => setFormDocument(formatCpfOrCnpj(e.target.value))}
                    placeholder="000.000.000-00"
                    maxLength={18}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  LinkedIn / Instagram / Site (Opcional)
                </label>
                <input
                  type="text"
                  value={formWebsite}
                  onChange={(e) => setFormWebsite(e.target.value)}
                  placeholder="https://... ou @perfil"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Senha de Acesso
                </label>
                <input
                  type="text"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Observações Internas
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-bold cursor-pointer"
                >
                  Salvar Usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Redefinir Senha */}
      {passwordTarget && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-[11px] font-bold text-[#F26522]">Segurança de Acesso</div>
                <h3 style={{ fontFamily: FONT }} className="text-lg font-bold">
                  Alterar Senha · {passwordTarget.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPasswordTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Nova Senha
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showPassPlain ? 'text' : 'password'}
                      required
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      className="w-full pr-9 pl-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassPlain((v) => !v)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassPlain ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={generateRandomPassword}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Gerar</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                  A nova senha passa a valer imediatamente no próximo login de {passwordTarget.email}.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold cursor-pointer"
                >
                  Salvar Nova Senha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Gerenciar Testes Liberados do Usuário Pessoal */}
      {testsTarget && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  Liberação Individual de Instrumentos
                </div>
                <h3 style={{ fontFamily: FONT }} className="text-lg font-bold">
                  Testes Liberados · {testsTarget.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTestsTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-slate-600 dark:text-slate-300">
                  <strong className="font-mono tabular-nums">{selectedTestIds.length}</strong> de {AVAILABLE_TESTS.length} testes selecionados
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTestIds(AVAILABLE_TESTS.map((t) => t.id))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Liberar Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTestIds([])}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Limpar Seleção
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {ALL_DIMENSIONS_ORDER.map((dim) => {
                  const dimTests = AVAILABLE_TESTS.filter((t) => t.dimensionId === dim.id);
                  return (
                    <div key={dim.id} className="space-y-2">
                      <div className="font-bold text-slate-700 dark:text-slate-200">
                        {dim.name}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {dimTests.map((t) => {
                          const checked = selectedTestIds.includes(t.id);
                          return (
                            <label
                              key={t.id}
                              className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                                checked
                                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
                                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    setSelectedTestIds((prev) =>
                                      prev.includes(t.id)
                                        ? prev.filter((id) => id !== t.id)
                                        : [...prev, t.id]
                                    );
                                  }}
                                  className="rounded accent-indigo-600"
                                />
                                <span className="font-semibold truncate">{t.shortName}</span>
                              </div>
                              <span className="text-[11px] text-slate-400 font-mono tabular-nums shrink-0">
                                {checked ? 'Liberado' : 'Bloqueado'}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTestsTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveUserTests}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Aplicar Liberações</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
