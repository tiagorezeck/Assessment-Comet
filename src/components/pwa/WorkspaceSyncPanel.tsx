import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  FileSpreadsheet,
  FolderCheck,
  FolderOpen,
  FolderX,
  HardDriveDownload,
  Loader2,
  RefreshCw,
  Search,
  Smartphone,
  Users,
} from 'lucide-react';
import type { CompletedTestRecord } from '../../types/auth';
import { apiFetch } from '../../modules/database/memoryCloudStore';
import { PWAInstallButton } from './PWAInstallButton';
import { WhatsAppWebLink } from '../ui/WhatsAppWebLink';
import {
  applyFullAppUpdate,
  checkForAppUpdate,
  usePWAUpdateState,
} from '../../utils/pwaUpdater';
import {
  connectLocalDocumentsFolder,
  disconnectLocalDocumentsFolder,
  exportLocalBackupSummary,
  getLocalDocumentsStatus,
  LOCAL_DOCUMENTS_EVENT,
  LocalDocumentsStatus,
  setAutoDownloadFallback,
} from '../../utils/localDocumentsSync';

interface WorkspaceInfo {
  tenantKey: string;
  folderSlug: string;
  driveFolderPath: string;
  spreadsheetName: string;
  connectedToMaster: boolean;
  masterBankName: string;
  storageBackend: 'gas' | 'memory';
  gasSynced: boolean;
  completedTests: number;
  collaborators: number;
  lastSyncedAt: string;
  message: string;
}

interface MasterLeadItem {
  id: string;
  name: string;
  email: string;
  whatsapp?: string;
  birthDate?: string;
  roleTitle?: string;
  companyName?: string;
  source: 'convite_empresa' | 'cadastro_pessoal' | 'teste_direto';
  testsCompleted: number;
  lastTestTitle?: string;
  lastTestType?: string;
  lastProfileSummary?: string;
  lastActivityAt: string;
}

interface LeadsSummary {
  totalLeads: number;
  withWhatsapp: number;
  totalTestsLinked: number;
  companiesRepresented: number;
  byCompany: Array<{ companyId: string; companyName: string; leads: number; tests: number }>;
}

export interface WorkspaceSyncPanelProps {
  mode: 'personal' | 'empresa' | 'admin';
  companyId?: string;
  companyName?: string;
  testsForBackup?: CompletedTestRecord[];
}

export const WorkspaceSyncPanel: React.FC<WorkspaceSyncPanelProps> = ({
  mode,
  companyId,
  companyName,
  testsForBackup = [],
}) => {
  const [localStatus, setLocalStatus] = useState<LocalDocumentsStatus>(() => getLocalDocumentsStatus());
  const [localFeedback, setLocalFeedback] = useState<string | null>(null);
  const [isExportingLocal, setIsExportingLocal] = useState(false);
  const pwaUpdate = usePWAUpdateState();

  const [workspace, setWorkspace] = useState<WorkspaceInfo | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [provisioning, setProvisioning] = useState(false);
  const [workspaceMsg, setWorkspaceMsg] = useState<string | null>(null);

  const [leads, setLeads] = useState<MasterLeadItem[]>([]);
  const [leadsSummary, setLeadsSummary] = useState<LeadsSummary | null>(null);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');

  useEffect(() => {
    const onLocal = (ev: Event) => {
      const customEv = ev as CustomEvent<LocalDocumentsStatus>;
      if (customEv.detail) setLocalStatus(customEv.detail);
      else setLocalStatus(getLocalDocumentsStatus());
    };
    window.addEventListener(LOCAL_DOCUMENTS_EVENT, onLocal);
    return () => window.removeEventListener(LOCAL_DOCUMENTS_EVENT, onLocal);
  }, []);

  const loadWorkspaceStatus = async () => {
    if (mode === 'personal') return;
    setLoadingWorkspace(true);
    try {
      const qs = new URLSearchParams();
      if (mode === 'admin' && companyId) qs.set('companyId', companyId);
      if (mode === 'admin' && companyName) qs.set('companyName', companyName);
      const res = await apiFetch(`/api/company/workspace/status?${qs.toString()}`, { method: 'GET' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.workspace) {
        setWorkspace(data.workspace);
      }
    } finally {
      setLoadingWorkspace(false);
    }
  };

  const loadMasterLeads = async () => {
    if (mode !== 'admin') return;
    setLoadingLeads(true);
    try {
      const res = await apiFetch('/api/admin/leads', { method: 'GET' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setLeads(Array.isArray(data.leads) ? data.leads : []);
        setLeadsSummary(data.summary || null);
      }
    } finally {
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    if (mode !== 'personal') {
      void loadWorkspaceStatus();
    }
    if (mode === 'admin') {
      void loadMasterLeads();
    }
  }, [mode, companyId]);

  const handleConnectFolder = async () => {
    setLocalFeedback(null);
    const res = await connectLocalDocumentsFolder();
    if (res.ok) {
      setLocalFeedback(`Pasta conectada com sucesso: ${res.folderName}`);
    } else if (res.error) {
      setLocalFeedback(res.error);
    }
  };

  const handleExportLocalNow = async () => {
    setIsExportingLocal(true);
    setLocalFeedback(null);
    try {
      const res = await exportLocalBackupSummary(
        testsForBackup,
        companyName ? `Testes_${companyName}` : 'Meus_Testes_COMET'
      );
      setLocalFeedback(
        res.method === 'folder'
          ? `Backup salvo direto em Documentos/Assessment COMET/${res.fileName}`
          : `Cópia baixada no dispositivo: ${res.fileName}`
      );
    } finally {
      setIsExportingLocal(false);
    }
  };

  const handleProvisionWorkspace = async () => {
    setProvisioning(true);
    setWorkspaceMsg(null);
    try {
      const res = await apiFetch('/api/company/workspace/provision', {
        method: 'POST',
        body: JSON.stringify({
          companyId: companyId || undefined,
          companyName: companyName || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.workspace) {
        setWorkspace(data.workspace);
        setWorkspaceMsg(data.workspace.message);
      } else {
        setWorkspaceMsg(data?.error || 'Não foi possível sincronizar o workspace agora.');
      }
    } finally {
      setProvisioning(false);
    }
  };

  const handleDownloadLeadsCsv = () => {
    const a = document.createElement('a');
    a.href = '/api/admin/leads/export-csv';
    a.download = 'COMET_Base_Total_Leads.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return leads.filter((l) => {
      if (companyFilter !== 'all') {
        const compLabel = l.companyName || 'Pessoal';
        if (compLabel !== companyFilter) return false;
      }
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.whatsapp || '').toLowerCase().includes(q) ||
        (l.companyName || '').toLowerCase().includes(q) ||
        (l.roleTitle || '').toLowerCase().includes(q)
      );
    });
  }, [leads, leadSearch, companyFilter]);

  return (
    <div className="space-y-6">
      {/* LINHA SUPERIOR: PWA + PASTA LOCAL DOCUMENTOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* 1. Instalar & Atualizar App (PWA) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F26522]">
                <Smartphone className="w-4 h-4" />
                <span>Aplicativo Instalável (PWA)</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                v{pwaUpdate.currentVersion} · ícone v{pwaUpdate.iconVersion}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              Instale e mantenha o app atualizado
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Adicione o Assessment COMET à tela inicial do celular ou computador. Quando houver ajustes novos, clique em atualizar para limpar o cache antigo e aplicar todas as melhorias.
            </p>
            {pwaUpdate.updateAvailable && (
              <div className="text-xs font-bold text-indigo-800 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-700 rounded-xl px-3 py-2">
                Nova versão pronta! Clique em &ldquo;Atualizar app agora&rdquo; abaixo para aplicar.
              </div>
            )}
            {!pwaUpdate.updateAvailable && pwaUpdate.lastCheckMessage && (
              <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-2">
                {pwaUpdate.lastCheckMessage}
              </div>
            )}
          </div>
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <PWAInstallButton variant="card" />
              <button
                type="button"
                disabled={pwaUpdate.isUpdating}
                onClick={() => void applyFullAppUpdate()}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors disabled:opacity-60 ${
                  pwaUpdate.updateAvailable
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                    : 'border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                {pwaUpdate.isUpdating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {pwaUpdate.isUpdating
                    ? 'Atualizando...'
                    : pwaUpdate.updateAvailable
                    ? 'Atualizar app agora'
                    : 'Atualizar / limpar cache'}
                </span>
              </button>
              <button
                type="button"
                disabled={pwaUpdate.isChecking || pwaUpdate.isUpdating}
                onClick={() => void checkForAppUpdate({ manual: true })}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer transition-colors disabled:opacity-60"
              >
                {pwaUpdate.isChecking ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{pwaUpdate.isChecking ? 'Verificando...' : 'Verificar'}</span>
              </button>
            </div>
            {pwaUpdate.isStandalone && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Se o atalho da tela inicial ainda exibir o ícone antigo com fundo branco, remova o atalho e adicione novamente para o sistema operacional atualizar a miniatura.
              </p>
            )}
          </div>
        </div>

        {/* 2. Salvamento Automático na Pasta Documentos */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {localStatus.connected ? (
                <FolderCheck className="w-4 h-4 text-emerald-500" />
              ) : (
                <FolderOpen className="w-4 h-4" />
              )}
              <span>Backup Automático no Dispositivo</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              Salvar automaticamente em Documentos
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {localStatus.supported
                ? 'Escolha sua pasta Documentos uma vez nesta sessão. Uma subpasta "Assessment COMET" será criada e cada teste concluído será salvo automaticamente lá.'
                : 'No celular ou em navegadores sem acesso direto a pastas, ative o download automático para salvar cada teste concluído direto no dispositivo.'}
            </p>
            {localStatus.connected && (
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-2">
                Pasta ativa: {localStatus.folderName}
                {localStatus.savedCount > 0 ? ` · ${localStatus.savedCount} arquivo(s) salvo(s)` : ''}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {localStatus.supported && !localStatus.connected && (
                <button
                  type="button"
                  onClick={handleConnectFolder}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Conectar pasta Documentos</span>
                </button>
              )}
              {localStatus.connected && (
                <button
                  type="button"
                  onClick={disconnectLocalDocumentsFolder}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <FolderX className="w-3.5 h-3.5" />
                  <span>Desconectar pasta</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleExportLocalNow}
                disabled={isExportingLocal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {isExportingLocal ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <HardDriveDownload className="w-3.5 h-3.5" />
                )}
                <span>Salvar testes agora ({testsForBackup.length})</span>
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={localStatus.autoDownloadFallback}
                onChange={(e) => setAutoDownloadFallback(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Baixar cópia automática no dispositivo ao concluir cada teste (ideal para celular)</span>
            </label>

            {localFeedback && (
              <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-2">
                {localFeedback}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. EMPRESA & ADMIN: DRIVE/SHEETS INDIVIDUAL + CONEXÃO COM O BANCO TOTAL MESTRE */}
      {mode !== 'personal' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <Cloud className="w-4 h-4" />
                <span>Drive &amp; Sheets Individual + Conexão Mestre</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Espaço isolado sempre conectado ao Banco Total
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                Cada empresa recebe automaticamente sua própria pasta e planilha individual, enquanto todos os testes concluídos também alimentam o banco mestre central em tempo real — mantendo a base total consolidada sem misturar os dados entre empresas.
              </p>
            </div>
            <button
              type="button"
              onClick={handleProvisionWorkspace}
              disabled={provisioning}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold cursor-pointer shrink-0 shadow-xs transition-colors"
            >
              {provisioning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>{provisioning ? 'Sincronizando...' : 'Criar / Sincronizar Drive & Sheets'}</span>
            </button>
          </div>

          {loadingWorkspace && !workspace ? (
            <div className="text-xs text-slate-500 flex items-center gap-2 py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Consultando espaço individual...</span>
            </div>
          ) : workspace ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Pasta Individual (Drive)</div>
                <div className="text-xs font-mono font-bold text-slate-900 dark:text-white break-all">
                  {workspace.driveFolderPath}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Planilha Individual (Sheets)</div>
                <div className="text-xs font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1.5 break-all">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{workspace.spreadsheetName}</span>
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/35 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase">Conexão com o Original</div>
                <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Conectado ao Banco Total</span>
                </div>
                <div className="text-[10px] font-mono text-emerald-700/80 dark:text-emerald-300/80 truncate">
                  {workspace.masterBankName}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Resumo do Escopo</div>
                <div className="text-sm font-black text-slate-900 dark:text-white">
                  {workspace.completedTests} testes · {workspace.collaborators} pessoas
                </div>
                <div className="text-[10px] text-slate-500">
                  Modo: {workspace.storageBackend === 'gas' ? 'Drive/Sheets ativo' : 'Servidor central ativo'}
                </div>
              </div>
            </div>
          ) : null}

          {workspaceMsg && (
            <div className="text-xs text-slate-700 dark:text-slate-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 rounded-xl px-3.5 py-2.5">
              {workspaceMsg}
            </div>
          )}
        </div>
      )}

      {/* 4. SOMENTE ADMIN MASTER: BASE TOTAL DE LEADS CONSOLIDADA */}
      {mode === 'admin' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <Database className="w-4 h-4" />
                <span>Base Total de Leads (Banco Original Mestre)</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Todos os participantes e contatos vindos de empresas e cadastros pessoais
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={loadMasterLeads}
                disabled={loadingLeads}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLeads ? 'animate-spin' : ''}`} />
                <span>Atualizar</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadLeadsCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold cursor-pointer hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar CSV de Leads</span>
              </button>
            </div>
          </div>

          {leadsSummary && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
                <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Total de Leads
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {leadsSummary.totalLeads}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Com WhatsApp</div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                  {leadsSummary.withWhatsapp}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Testes Vinculados</div>
                <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                  {leadsSummary.totalTestsLinked}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
                <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Empresas
                </div>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                  {leadsSummary.companiesRepresented}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Buscar por nome, e-mail, WhatsApp, cargo ou empresa..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-white"
            >
              <option value="all">Todas as origens</option>
              {(leadsSummary?.byCompany || []).map((c) => (
                <option key={c.companyId} value={c.companyName}>
                  {c.companyName} ({c.leads})
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/70 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3 font-bold">Nome</th>
                  <th className="py-2.5 px-3 font-bold">E-mail</th>
                  <th className="py-2.5 px-3 font-bold">WhatsApp</th>
                  <th className="py-2.5 px-3 font-bold">Cargo</th>
                  <th className="py-2.5 px-3 font-bold">Empresa / Origem</th>
                  <th className="py-2.5 px-3 font-bold">Testes</th>
                  <th className="py-2.5 px-3 font-bold">Último Perfil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      {loadingLeads
                        ? 'Carregando base total de leads...'
                        : 'Nenhum lead registrado ainda com esse filtro.'}
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {lead.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {lead.email}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {lead.whatsapp ? (
                          <WhatsAppWebLink phone={lead.whatsapp} contactName={lead.name} />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {lead.roleTitle || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {lead.companyName || 'Pessoal'}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-indigo-600 dark:text-indigo-400">
                        {lead.testsCompleted}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {lead.lastProfileSummary || lead.lastTestType || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
