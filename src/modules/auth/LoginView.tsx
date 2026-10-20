import React, { useState } from 'react';
import { AuthUser, Company, UserRole } from '../../types/auth';
import { DEMO_USERS, getStoredCompanies } from './authStore';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { ShieldCheck, Building2, User, ArrowRight, Sparkles, CheckCircle2, Lock, Mail, Phone, Briefcase } from 'lucide-react';

interface LoginViewProps {
  onLogin: (user: AuthUser) => void;
  onCancel?: () => void;
  initialRole?: UserRole;
  invitedCompanyName?: string;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLogin,
  onCancel,
  initialRole = 'pessoal',
  invitedCompanyName,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [profissao, setProfissao] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState('empresa_nexus');
  const companies = getStoredCompanies();

  // Se houver empresa convidada, preenche automaticamente
  const [empresaInput, setEmpresaInput] = useState(invitedCompanyName || '');

  const handleQuickDemoLogin = (role: UserRole) => {
    onLogin(DEMO_USERS[role]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCompany = invitedCompanyName || empresaInput || undefined;

    if (selectedRole === 'admin') {
      onLogin({
        id: 'admin_custom',
        name: name || 'Administrador',
        email: email || 'admin@sistema.com',
        role: 'admin',
        profissao: profissao || 'Administrador de Sistemas',
        companyName: finalCompany,
      });
    } else if (selectedRole === 'empresa') {
      const comp = companies.find((c) => c.id === selectedCompanyId) || companies[0];
      onLogin({
        id: `empresa_user_${comp.id}`,
        name: name || `Gestor RH - ${comp.name}`,
        email: email || `contato@${comp.id}.com.br`,
        role: 'empresa',
        companyId: comp.id,
        companyName: finalCompany || comp.name,
        profissao: profissao || 'Gestor de Recursos Humanos',
      });
    } else {
      onLogin({
        id: `user_pessoal_${Date.now()}`,
        name: name || 'Participante Individual',
        email: email || 'usuario@pessoal.com',
        role: 'pessoal',
        profissao: profissao || 'Analista / Especialista',
        companyName: finalCompany,
        whatsapp: whatsapp || undefined,
      });
    }
  };

  return (
    <div style={{ fontFamily: SANS }} className="min-h-screen bg-[#F7F8FC] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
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
        <h2 style={{ fontFamily: FONT, color: NAVY }} className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Acesso ao Sistema Assessment COMET
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
          Preencha seus dados cadastrais para realizar o mapeamento comportamental e o Fit de Carreira
        </p>

        {invitedCompanyName && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Vinculado automaticamente à empresa: <strong>{invitedCompanyName}</strong></span>
          </div>
        )}
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-slate-200/80">
          {/* Seletor de Módulos */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              Selecione o Módulo:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Pessoal */}
              <button
                type="button"
                onClick={() => setSelectedRole('pessoal')}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedRole === 'pessoal'
                    ? 'border-indigo-900 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-900">
                      <User className="w-4 h-4" />
                    </div>
                    {selectedRole === 'pessoal' && <CheckCircle2 className="w-4 h-4 text-indigo-900" />}
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-tight">Pessoal</div>
                  <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                    Autoconhecimento e relatório individual.
                  </div>
                </div>
              </button>

              {/* Empresa */}
              <button
                type="button"
                onClick={() => setSelectedRole('empresa')}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedRole === 'empresa'
                    ? 'border-emerald-700 bg-emerald-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800">
                      <Building2 className="w-4 h-4" />
                    </div>
                    {selectedRole === 'empresa' && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-tight">Empresa</div>
                  <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                    Link corporativo e relatórios.
                  </div>
                </div>
              </button>

              {/* Admin */}
              <button
                type="button"
                onClick={() => setSelectedRole('admin')}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedRole === 'admin'
                    ? 'border-rose-700 bg-rose-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center text-rose-800">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    {selectedRole === 'admin' && <CheckCircle2 className="w-4 h-4 text-rose-700" />}
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-tight">Admin</div>
                  <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                    Acesso total ao sistema.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Acesso rápido demo */}
          <div className="mb-6 p-3 rounded-2xl bg-slate-50 border border-slate-200/85">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Acesso Rápido de Demonstração (1 Clique):
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('pessoal')}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold hover:bg-indigo-100 transition-colors cursor-pointer"
              >
                Entrar como Pessoal
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('empresa')}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                Entrar como Empresa
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('admin')}
                className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
              >
                Entrar como Admin
              </button>
            </div>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-bold">Ou preencha seus dados de cadastro</span>
            </div>
          </div>

          {/* Formulário de Cadastro Obrigatório com os campos solicitados */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nome Completo */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Profissão */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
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
                  placeholder="Ex: Médico, Engenheiro, Desenvolvedor, Advogado..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Empresa (automático se via link, senão opcional) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Empresa {invitedCompanyName ? '(Vinculada)' : '(Opcional):'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Building2 className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={invitedCompanyName || empresaInput}
                  disabled={Boolean(invitedCompanyName)}
                  onChange={(e) => setEmpresaInput(e.target.value)}
                  placeholder="Nome da sua empresa (opcional)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 disabled:bg-slate-100 disabled:text-slate-600"
                />
              </div>
            </div>

            {/* E-mail */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Whatsapp */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Whatsapp: <span className="text-slate-400 font-normal">(Opcional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Senha */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-6"
              style={{
                backgroundColor:
                  selectedRole === 'pessoal' ? '#0f172a' : selectedRole === 'empresa' ? '#047857' : '#be123c',
              }}
            >
              <span>Entrar no Módulo {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {onCancel && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={onCancel}
                className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
              >
                Voltar para tela anterior
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
