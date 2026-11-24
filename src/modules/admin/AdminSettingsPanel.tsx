import React, { useState } from 'react';
import { PlatformSettings } from '../../types/auth';
import {
  getPlatformSettings,
  resetPlatformSettings,
  savePlatformSettings,
} from '../auth/settingsStore';
import { getManagedUsers } from '../auth/userAdminStore';
import { getContracts, getInvoices } from '../auth/financialStore';
import { getStoredCompanies, getStoredTests } from '../auth/authStore';
import { FONT, SANS } from '../../data/discData';
import {
  CheckCircle2,
  Download,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Wallet,
} from 'lucide-react';

export const AdminSettingsPanel: React.FC = () => {
  const [form, setForm] = useState<PlatformSettings>(() => getPlatformSettings());
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    savePlatformSettings(form);
    setSavedNotice('Configurações salvas e aplicadas em toda a plataforma.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleReset = () => {
    const defaults = resetPlatformSettings();
    setForm(defaults);
    setConfirmReset(false);
    setSavedNotice('Configurações restauradas para os valores padrão.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleExportSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings: form,
      companies: getStoredCompanies(),
      users: getManagedUsers().map((u) => ({ ...u, password: '***' })),
      contracts: getContracts(),
      invoices: getInvoices(),
      completedTestsCount: getStoredTests().length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <form style={{ fontFamily: SANS }} onSubmit={handleSave} className="space-y-6">
      {savedNotice && (
        <div className="px-4 py-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Identidade & Suporte */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Settings className="w-4 h-4 text-[#F26522]" />
            <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
              Identidade &amp; Canais de Suporte
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Nome da Plataforma
              </label>
              <input
                type="text"
                value={form.platformName}
                onChange={(e) => setForm({ ...form, platformName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  E-mail de Suporte
                </label>
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  WhatsApp Comercial / Suporte
                </label>
                <input
                  type="text"
                  value={form.supportWhatsapp}
                  onChange={(e) => setForm({ ...form, supportWhatsapp: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Domínio Base para Links de Convite (Opcional)
              </label>
              <input
                type="text"
                value={form.inviteBaseUrl}
                onChange={(e) => setForm({ ...form, inviteBaseUrl: e.target.value })}
                placeholder="Padrão: domínio atual do navegador"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </section>

        {/* Segurança & Cadastro */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
              Regras de Acesso &amp; Cadastro
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.requireIndividualRegistrationOnLinks}
                onChange={(e) =>
                  setForm({ ...form, requireIndividualRegistrationOnLinks: e.target.checked })
                }
                className="mt-0.5 accent-[#F26522]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Cadastro individual obrigatório em links corporativos e gratuitos
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Todo colaborador ou convidado precisa preencher nome, cargo e e-mail antes de iniciar o teste.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.allowOpenLeadRegistration}
                onChange={(e) =>
                  setForm({ ...form, allowOpenLeadRegistration: e.target.checked })
                }
                className="mt-0.5 accent-[#F26522]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Permitir auto-cadastro direto de leads na tela inicial
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Leads podem criar conta pessoal diretamente e adquirir pacotes na loja integrada.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.requireWhatsappOnSignup}
                onChange={(e) =>
                  setForm({ ...form, requireWhatsappOnSignup: e.target.checked })
                }
                className="mt-0.5 accent-[#F26522]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Tornar WhatsApp obrigatório no formulário de cadastro
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Facilita o acompanhamento comercial e cobrança financeira.
                </div>
              </div>
            </label>

            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Tempo Máximo Padrão por Sessão de Avaliação (minutos)
              </label>
              <input
                type="number"
                min="10"
                max="120"
                value={form.defaultSessionMinutes}
                onChange={(e) =>
                  setForm({ ...form, defaultSessionMinutes: Number(e.target.value) || 35 })
                }
                className="w-40 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Parâmetros Financeiros */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
              Parâmetros Financeiros &amp; Contratos
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Prefixo dos Contratos
              </label>
              <input
                type="text"
                value={form.contractPrefix}
                onChange={(e) => setForm({ ...form, contractPrefix: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                E-mail Cópia Financeira
              </label>
              <input
                type="email"
                value={form.billingCopyEmail}
                onChange={(e) => setForm({ ...form, billingCopyEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Carência antes de Débito (dias)
              </label>
              <input
                type="number"
                min="0"
                max="30"
                value={form.graceDaysOverdue}
                onChange={(e) =>
                  setForm({ ...form, graceDaysOverdue: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Multa Padrão por Atraso (%)
              </label>
              <input
                type="number"
                min="0"
                max="20"
                step="0.5"
                value={form.lateFeePercent}
                onChange={(e) =>
                  setForm({ ...form, lateFeePercent: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Exportação & Manutenção */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              Backup &amp; Governança de Dados
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Exporte um snapshot consolidado com configurações da plataforma, empresas cadastradas, usuários gerenciados e registros financeiros.
            </p>
            <button
              type="button"
              onClick={handleExportSnapshot}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Backup Consolidado (JSON)</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Padrões</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-rose-600 dark:text-rose-400 font-bold">Confirmar restauração?</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Configurações</span>
            </button>
          </div>
        </section>
      </div>
    </form>
  );
};
