import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AuthUser } from '../../types/auth';
import { FONT, SANS } from '../../data/discData';
import {
  GasDatabaseConfig,
  getGlobalGasConfig,
  saveGlobalGasConfig,
} from '../../config/gasConfig';
import { COMET_APPS_SCRIPT_CODE } from '../database/cometAppsScriptCode';
import {
  buildCometDatabaseSnapshot,
  clearOfflineQueue,
  CloudFileInfo,
  COMET_DB_SYNC_EVENT,
  CometDatabaseSnapshot,
  CometSyncMetaState,
  createCloudCheckpoint,
  exportCloudSpreadsheetBackup,
  flushSimultaneousSave,
  getCachedCloudTenants,
  getCometSyncMeta,
  getCombinedLocalBackups,
  getOfflineQueue,
  hydrateCometDatabaseSnapshot,
  listCloudCheckpoints,
  listCloudTenants,
  OfflineMutationEntry,
  pullSnapshotFromCloud,
  pushSnapshotToCloud,
  restoreCloudCheckpoint,
  syncAllCloudTenants,
  syncBidirectionalNow,
  testCometCloudConnection,
  updateCloudApiSecret,
} from '../database/cometDatabaseEngine';
import {
  authorizeExistingBackupFolder,
  buildCometSpreadsheetXmlWorkbook,
  buildTenantSpreadsheetXmlWorkbook,
  clearSavedBackupFolder,
  getLocalFolderStatus,
  LocalFolderCheckpointEntry,
  LocalFolderStatus,
  readLocalFolderCheckpoint,
  selectLocalBackupFolder,
  triggerJsonDownload,
  triggerSpreadsheetDownload,
} from '../database/localFolderBackupService';
import {
  partitionSnapshotIntoTenantBundles,
  slugifyFolderLabel,
  TenantRegistryEntry,
} from '../database/tenantIsolation';
import { COMET_VAULT_EVENT, getVaultStats, VaultStats } from '../database/testVaultDb';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderCheck,
  FolderOpen,
  HardDrive,
  History,
  KeyRound,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Users,
  Wallet,
  Wifi,
  WifiOff,
  FileCheck2,
} from 'lucide-react';

function formatTimestampBr(ts: number | null): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface AdminDatabasePanelProps {
  currentUser: AuthUser | null;
}

export const AdminDatabasePanel: React.FC<AdminDatabasePanelProps> = ({ currentUser }) => {
  const isAdminMaster = currentUser?.role === 'admin';
  const [config, setConfig] = useState<GasDatabaseConfig>(() => getGlobalGasConfig());
  const [urlInput, setUrlInput] = useState(() => getGlobalGasConfig().webappUrl);
  const [tokenInput, setTokenInput] = useState(() => getGlobalGasConfig().apiToken);

  const [syncMeta, setSyncMeta] = useState<CometSyncMetaState>(() => getCometSyncMeta());
  const [offlineQueue, setOfflineQueue] = useState<OfflineMutationEntry[]>(() =>
    getOfflineQueue()
  );
  const [vaultStats, setVaultStats] = useState<VaultStats>({
    available: true,
    testsCount: 0,
    hasSnapshot: false,
    lastUpdatedAt: null,
  });

  const [folderStatus, setFolderStatus] = useState<LocalFolderStatus>({
    supported: false,
    connected: false,
    folderName: null,
    permissionState: 'unsupported',
    inRestrictedIframe: false,
  });
  const [localBackups, setLocalBackups] = useState<LocalFolderCheckpointEntry[]>([]);
  const [cloudFiles, setCloudFiles] = useState<CloudFileInfo[]>([]);
  const [cloudTenants, setCloudTenants] = useState<TenantRegistryEntry[]>(() =>
    getCachedCloudTenants()
  );

  const [historyTab, setHistoryTab] = useState<'sheets' | 'tenants' | 'checkpoints' | 'cloud'>('sheets');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [exportXlsxUrl, setExportXlsxUrl] = useState<string | null>(null);

  const fileImportRef = useRef<HTMLInputElement | null>(null);

  const snapshotSummary = useMemo(() => {
    const snap = buildCometDatabaseSnapshot();
    const col = snap.collections;
    return {
      companies: col.companies.length,
      users: col.managedUsers.length,
      tests: col.completedTests.length,
      financial: col.contracts.length + col.invoices.length,
    };
  }, [syncMeta.lastHash, syncMeta.lastSyncedAt, offlineQueue.length]);

  const refreshLocalStorageState = async () => {
    const [status, combined, vStats] = await Promise.all([
      getLocalFolderStatus(),
      getCombinedLocalBackups(),
      getVaultStats(),
    ]);
    setFolderStatus(status);
    setLocalBackups(combined);
    setVaultStats(vStats);
  };

  useEffect(() => {
    void refreshLocalStorageState();

    const handleSyncUpdate = () => {
      setSyncMeta(getCometSyncMeta());
      setOfflineQueue(getOfflineQueue());
      setConfig(getGlobalGasConfig());
      setCloudTenants(getCachedCloudTenants());
      void refreshLocalStorageState();
    };

    const handleVaultUpdate = () => {
      void getVaultStats().then(setVaultStats);
    };

    window.addEventListener(COMET_DB_SYNC_EVENT, handleSyncUpdate);
    window.addEventListener(COMET_VAULT_EVENT, handleVaultUpdate);
    return () => {
      window.removeEventListener(COMET_DB_SYNC_EVENT, handleSyncUpdate);
      window.removeEventListener(COMET_VAULT_EVENT, handleVaultUpdate);
    };
  }, []);

  const notify = (type: 'success' | 'error' | 'info', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleSaveCloudSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const next = saveGlobalGasConfig({
      webappUrl: urlInput,
      apiToken: tokenInput,
      storageMode: urlInput.trim() ? 'hybrid' : 'local',
    });
    setConfig(next);
    setUrlInput(next.webappUrl);
    notify('success', 'Configuração salva.');
  };

  const handleTestConnection = async () => {
    setBusyAction('ping');
    try {
      const res = await testCometCloudConnection(urlInput, tokenInput);
      setConfig(getGlobalGasConfig());
      if (res.success) {
        if (res.exportXlsxUrl) setExportXlsxUrl(res.exportXlsxUrl);
        notify('success', res.message);
        try {
          const [files, tenantRes] = await Promise.all([
            listCloudCheckpoints(),
            listCloudTenants().catch(() => null),
          ]);
          setCloudFiles(files);
          if (tenantRes?.tenants) setCloudTenants(tenantRes.tenants);
        } catch {
          // ignore
        }
      } else {
        notify('error', res.message);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handlePushNow = async () => {
    setBusyAction('push');
    try {
      saveGlobalGasConfig({ webappUrl: urlInput, apiToken: tokenInput, storageMode: 'hybrid' });
      const res = await pushSnapshotToCloud({ forceOverwrite: false });
      notify(res.ok ? 'success' : 'error', res.message);
      await refreshLocalStorageState();
    } finally {
      setBusyAction(null);
    }
  };

  const handlePullNow = async () => {
    setBusyAction('pull');
    try {
      saveGlobalGasConfig({ webappUrl: urlInput, apiToken: tokenInput, storageMode: 'hybrid' });
      const res = await pullSnapshotFromCloud({ nocache: true, forceApply: true });
      notify(res.ok ? 'success' : 'error', res.message);
      await refreshLocalStorageState();
    } finally {
      setBusyAction(null);
    }
  };

  const handleBidirectionalSync = async () => {
    setBusyAction('sync');
    try {
      await flushSimultaneousSave({
        source: 'Sincronização Manual',
        summary: 'Sincronização completa local + nuvem + planilha',
        immediateCloud: true,
        createCheckpoint: true,
        createSpreadsheetBackup: true,
      });
      const res = await syncBidirectionalNow({ nocache: true });
      notify(res.ok ? 'success' : 'info', res.message || 'Backup local e planilhas atualizados.');
      await refreshLocalStorageState();
    } finally {
      setBusyAction(null);
    }
  };

  const handleApplyApiSecret = async () => {
    setBusyAction('secret');
    try {
      saveGlobalGasConfig({ webappUrl: urlInput, apiToken: tokenInput });
      const msg = await updateCloudApiSecret(tokenInput);
      notify('success', msg);
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao aplicar chave.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCloudSpreadsheetBackup = async () => {
    setBusyAction('cloud_sheet');
    try {
      const msg = await exportCloudSpreadsheetBackup();
      notify('success', msg);
      try {
        const files = await listCloudCheckpoints();
        setCloudFiles(files);
      } catch {
        // ignore
      }
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao gerar backup da planilha no Drive.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateCloudCheckpoint = async () => {
    setBusyAction('cloud_ck');
    try {
      const msg = await createCloudCheckpoint();
      notify('success', msg);
      const files = await listCloudCheckpoints();
      setCloudFiles(files);
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao criar checkpoint no Drive.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRefreshCloudList = async () => {
    setBusyAction('cloud_list');
    try {
      const files = await listCloudCheckpoints();
      setCloudFiles(files);
      notify('info', `${files.length} arquivo(s) na nuvem.`);
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao listar arquivos no Drive.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRefreshTenants = async () => {
    setBusyAction('tenants_list');
    try {
      const res = await listCloudTenants();
      setCloudTenants(res.tenants);
      if (res.exportXlsxUrl) setExportXlsxUrl(res.exportXlsxUrl);
      notify('info', `${res.tenants.length} conta(s) isolada(s) encontrada(s).`);
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao listar contas no Drive.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleProvisionAllTenants = async () => {
    setBusyAction('tenants_sync');
    try {
      const res = await syncAllCloudTenants();
      setCloudTenants(res.tenants);
      if (res.exportXlsxUrl) setExportXlsxUrl(res.exportXlsxUrl);
      notify('success', res.message);
      await refreshLocalStorageState();
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao provisionar pastas isoladas.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadTenantExcel = (tenantKey: string, folderName: string) => {
    const snap = buildCometDatabaseSnapshot();
    const bundles = partitionSnapshotIntoTenantBundles(snap);
    const match = bundles.find((b) => b.scope.tenantKey === tenantKey);
    if (!match) {
      notify('error', 'Dados locais desta conta não encontrados para exportação.');
      return;
    }
    const xml = buildTenantSpreadsheetXmlWorkbook(match.snapshot, match.scope);
    const dateTag = new Date().toISOString().slice(0, 10);
    const safeTitle = slugifyFolderLabel(match.scope.displayName || folderName, 32);
    triggerSpreadsheetDownload(`COMET_Dados_${safeTitle}-${dateTag}.xls`, xml);
    notify('success', `Planilha isolada (${safeTitle}) baixada.`);
  };

  const handleRestoreCloudFile = async (fileName: string) => {
    setBusyAction(`restore_cloud_${fileName}`);
    try {
      const msg = await restoreCloudCheckpoint(fileName);
      notify('success', msg);
      await refreshLocalStorageState();
    } catch (err: any) {
      notify('error', err?.message || 'Falha ao restaurar nuvem.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSelectFolder = async () => {
    setBusyAction('folder');
    try {
      const res = await selectLocalBackupFolder();
      if (res.ok) {
        await flushSimultaneousSave({
          source: 'Pasta Local',
          summary: 'Backup inicial em pasta física',
          immediateCloud: false,
          createCheckpoint: true,
          createSpreadsheetBackup: true,
        });
        notify('success', res.message);
      } else {
        notify(res.restrictedByIframe ? 'info' : 'error', res.message);
      }
      await refreshLocalStorageState();
    } finally {
      setBusyAction(null);
    }
  };

  const handleReauthorizeFolder = async () => {
    const granted = await authorizeExistingBackupFolder();
    await refreshLocalStorageState();
    notify(granted ? 'success' : 'error', granted ? 'Pasta reautorizada.' : 'Permissão negada.');
  };

  const handleDisconnectFolder = async () => {
    await clearSavedBackupFolder();
    await refreshLocalStorageState();
    notify('info', 'Pasta desconectada.');
  };

  const handleFullSimultaneousBackup = async () => {
    setBusyAction('local_save');
    try {
      await flushSimultaneousSave({
        source: 'Backup Geral',
        summary: 'Snapshot + Excel + Checkpoint simultâneos',
        immediateCloud: true,
        createCheckpoint: true,
        createSpreadsheetBackup: true,
      });
      await refreshLocalStorageState();
      notify('success', 'Backup geral (.xls + .json) salvo.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadLiveExcel = () => {
    const snap = buildCometDatabaseSnapshot();
    const xml = buildCometSpreadsheetXmlWorkbook(snap);
    const dateTag = new Date().toISOString().slice(0, 10);
    triggerSpreadsheetDownload(`COMET-Banco-Completo-${dateTag}.xls`, xml);
    notify('success', 'Planilha Excel (.xls) baixada.');
  };

  const handleExportJson = () => {
    const snap = buildCometDatabaseSnapshot();
    const dateStr = new Date().toISOString().slice(0, 10);
    triggerJsonDownload(`COMET-Banco-${dateStr}.json`, JSON.stringify(snap, null, 2));
    notify('success', 'JSON exportado.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusyAction('import');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as CometDatabaseSnapshot;
      if (!parsed || !parsed.collections) {
        throw new Error('JSON inválido.');
      }
      hydrateCometDatabaseSnapshot(parsed, { mergeWithLocalPending: false });
      await flushSimultaneousSave({
        source: 'Importação JSON',
        summary: `Importado ${file.name}`,
        immediateCloud: true,
        createCheckpoint: true,
        createSpreadsheetBackup: true,
      });
      await refreshLocalStorageState();
      notify('success', `Backup ${file.name} restaurado.`);
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao importar JSON.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRestoreLocalCheckpoint = async (entry: LocalFolderCheckpointEntry) => {
    setBusyAction(`restore_${entry.id}`);
    try {
      const parsed = await readLocalFolderCheckpoint(entry);
      if (!parsed || !parsed.collections) {
        throw new Error('Checkpoint inválido.');
      }
      hydrateCometDatabaseSnapshot(parsed, { mergeWithLocalPending: false });
      await flushSimultaneousSave({
        source: 'Restauração Local',
        summary: `Restaurado ${entry.name}`,
        immediateCloud: true,
        createCheckpoint: false,
        createSpreadsheetBackup: true,
      });
      await refreshLocalStorageState();
      notify('success', `${entry.name} restaurado.`);
    } catch (err: any) {
      notify('error', err?.message || 'Erro ao restaurar.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(COMET_APPS_SCRIPT_CODE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      notify('error', 'Copie manualmente o código.');
    }
  };

  const sheetBackups = useMemo(
    () => localBackups.filter((b) => b.kind === 'xls'),
    [localBackups]
  );
  const checkpointBackups = useMemo(
    () => localBackups.filter((b) => b.kind !== 'xls'),
    [localBackups]
  );

  const displayTenants = useMemo(() => {
    const snap = buildCometDatabaseSnapshot();
    const localBundles = partitionSnapshotIntoTenantBundles(snap);
    const cloudByKey = new Map<string, TenantRegistryEntry>();
    cloudTenants.forEach((ct) => cloudByKey.set(ct.tenantKey, ct));

    const merged: TenantRegistryEntry[] = [];
    const seen = new Set<string>();

    localBundles.forEach((lb) => {
      seen.add(lb.scope.tenantKey);
      const remote = cloudByKey.get(lb.scope.tenantKey);
      merged.push({
        tenantKey: lb.scope.tenantKey,
        accountType: lb.scope.accountType === 'pj' ? 'pj' : 'pf',
        displayName: remote?.displayName || lb.scope.displayName,
        ownerEmail: remote?.ownerEmail || lb.scope.userEmail,
        companyId: remote?.companyId || lb.scope.companyId,
        userId: remote?.userId || lb.scope.userId,
        folderId: remote?.folderId,
        folderName: remote?.folderName || lb.scope.folderSlug,
        folderUrl: remote?.folderUrl,
        spreadsheetId: remote?.spreadsheetId,
        spreadsheetName: remote?.spreadsheetName,
        spreadsheetUrl: remote?.spreadsheetUrl,
        exportXlsxUrl: remote?.exportXlsxUrl,
        testsCount: Math.max(
          lb.snapshot.collections.completedTests.length,
          Number(remote?.testsCount || 0)
        ),
        unlockedTestsCount: Number(remote?.unlockedTestsCount || 0),
        lastUpdatedAt: remote?.lastUpdatedAt || lb.snapshot.updatedAt,
      });
    });

    cloudTenants.forEach((ct) => {
      if (!seen.has(ct.tenantKey)) {
        merged.push(ct);
      }
    });

    return merged.sort((a, b) => a.accountType.localeCompare(b.accountType) || b.testsCount - a.testsCount);
  }, [cloudTenants, syncMeta.lastHash, syncMeta.lastSyncedAt]);

  const statusPill = useMemo(() => {
    if (!syncMeta.isOnline || syncMeta.syncStatus === 'offline') {
      return {
        label: 'Offline (Local Ativo)',
        cls: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        icon: <WifiOff className="w-3.5 h-3.5" />,
      };
    }
    if (syncMeta.syncStatus === 'synced' && config.webappUrl) {
      return {
        label: 'Nuvem + Local Ativos',
        cls: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        icon: <Wifi className="w-3.5 h-3.5" />,
      };
    }
    if (offlineQueue.length > 0) {
      return {
        label: `Fila (${offlineQueue.length})`,
        cls: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        icon: <Cloud className="w-3.5 h-3.5" />,
      };
    }
    return {
      label: 'Local Ativo',
      cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700',
      icon: <HardDrive className="w-3.5 h-3.5" />,
    };
  }, [syncMeta.isOnline, syncMeta.syncStatus, config.webappUrl, offlineQueue.length]);

  if (!isAdminMaster) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-xs text-slate-500">
        Acesso exclusivo do Administrador Master.
      </div>
    );
  }

  return (
    <div style={{ fontFamily: SANS }} className="space-y-4">
      {/* Barra de Status + Sincronização */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-slate-800 text-[#F26522] flex items-center justify-center shrink-0">
            <Database className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white">
                Motor de Banco de Dados
              </h2>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${statusPill.cls}`}>
                {statusPill.icon}
                <span>{statusPill.label}</span>
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-3 flex-wrap mt-0.5 font-mono">
              <span>Nuvem: {formatTimestampBr(syncMeta.lastSyncedAt)}</span>
              <span>Local: {formatTimestampBr(syncMeta.lastLocalBackupAt)}</span>
              {syncMeta.remoteRevision > 0 && <span>Rev #{syncMeta.remoteRevision}</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {offlineQueue.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearOfflineQueue();
                setOfflineQueue([]);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Limpar Fila ({offlineQueue.length})
            </button>
          )}
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleFullSimultaneousBackup}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5 text-emerald-600" />
            <span>Backup Geral</span>
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleBidirectionalSync}
            className="px-4 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'sync' ? 'animate-spin' : ''}`} />
            <span>Sincronizar Tudo</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : feedback.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 4 KPIs Numéricos Compactos */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Empresas</div>
            <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {snapshotSummary.companies}
            </div>
          </div>
          <Building2 className="w-4 h-4 text-emerald-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Usuários</div>
            <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {snapshotSummary.users}
            </div>
          </div>
          <Users className="w-4 h-4 text-indigo-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Testes Salvos</div>
            <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {snapshotSummary.tests}
            </div>
          </div>
          <FileCheck2 className="w-4 h-4 text-[#F26522]" />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Financeiro</div>
            <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {snapshotSummary.financial}
            </div>
          </div>
          <Wallet className="w-4 h-4 text-amber-600" />
        </div>
      </div>

      {/* Dois Blocos Principais: Nuvem (Script/Sheets/Drive) + Local & Planilhas */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Card 1: Nuvem Google Apps Script / Sheets / Drive */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {config.webappUrl ? (
                <Cloud className="w-4 h-4 text-emerald-600" />
              ) : (
                <CloudOff className="w-4 h-4 text-slate-400" />
              )}
              <h3 style={{ fontFamily: FONT }} className="text-sm font-bold text-slate-900 dark:text-white">
                Nuvem (Apps Script · Sheets · Drive)
              </h3>
            </div>
            {exportXlsxUrl && (
              <a
                href={exportXlsxUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
              >
                <span>Planilha Google</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <form onSubmit={handleSaveCloudSettings} className="space-y-3">
            <div className="space-y-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
              />
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="API_SECRET (opcional)"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  disabled={busyAction !== null || !urlInput.trim()}
                  onClick={handleApplyApiSecret}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                >
                  Aplicar Chave
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={config.autoSync}
                  onChange={(e) =>
                    setConfig(saveGlobalGasConfig({ autoSync: e.target.checked }))
                  }
                  className="rounded accent-[#F26522]"
                />
                <span>Auto-sync</span>
              </label>

              <div className="flex items-center gap-2">
                <select
                  value={config.syncIntervalMs}
                  onChange={(e) =>
                    setConfig(saveGlobalGasConfig({ syncIntervalMs: Number(e.target.value) }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <option value={10000}>10s</option>
                  <option value={15000}>15s</option>
                  <option value={30000}>30s</option>
                  <option value={60000}>1 min</option>
                  <option value={300000}>5 min</option>
                </select>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={busyAction !== null || !urlInput.trim()}
              onClick={handleTestConnection}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              Testar
            </button>
            <button
              type="button"
              disabled={busyAction !== null || !urlInput.trim()}
              onClick={handlePushNow}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Enviar</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null || !urlInput.trim()}
              onClick={handlePullNow}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null || !config.webappUrl}
              onClick={handleCloudSpreadsheetBackup}
              className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Backup Planilha Drive</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null || !config.webappUrl}
              onClick={handleCreateCloudCheckpoint}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              Checkpoint Drive
            </button>
            <button
              type="button"
              onClick={() => setShowScriptCode((v) => !v)}
              className="ml-auto px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5 text-[#F26522]" />
              <span>Code.gs</span>
              {showScriptCode ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showScriptCode && (
            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedScript ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerJsonDownload('COMET_Code_gs.txt', COMET_APPS_SCRIPT_CODE)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Baixar</span>
                </button>
              </div>
              <pre className="max-h-56 overflow-auto rounded-xl bg-slate-950 text-slate-200 p-3 text-[11px] font-mono leading-relaxed">
                {COMET_APPS_SCRIPT_CODE}
              </pre>
            </div>
          )}
        </section>

        {/* Card 2: Cofre Local + Servidor + Planilhas Excel */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-indigo-600" />
                <h3 style={{ fontFamily: FONT }} className="text-sm font-bold text-slate-900 dark:text-white">
                  Local &amp; Planilhas (IndexedDB · Servidor · Excel)
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Cofre IndexedDB</div>
                <div className="font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                  {vaultStats.testsCount} testes
                </div>
              </div>
              <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Servidor Local</div>
                <div className="font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Ativo (./local_backups)
                </div>
              </div>
              <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Pasta Física</div>
                <div className="font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {folderStatus.connected && folderStatus.folderName
                    ? folderStatus.folderName
                    : 'Opcional'}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadLiveExcel}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Baixar Excel (.xls)</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileImportRef.current?.click()}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Importar JSON</span>
              </button>
              <input
                ref={fileImportRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!folderStatus.connected ? (
                <button
                  type="button"
                  disabled={!folderStatus.supported || folderStatus.inRestrictedIframe || busyAction !== null}
                  onClick={handleSelectFolder}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Vincular Pasta Local</span>
                </button>
              ) : (
                <>
                  {folderStatus.permissionState !== 'granted' && (
                    <button
                      type="button"
                      onClick={handleReauthorizeFolder}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Reautorizar Pasta
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDisconnectFolder}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FolderCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Desvincular ({folderStatus.folderName})</span>
                  </button>
                </>
              )}

              {folderStatus.inRestrictedIframe && (
                <span className="text-[11px] text-slate-400">
                  Pasta física requer guia fora de iframe; servidor local e cofre seguem ativos.
                </span>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Histórico Unificado com Abas Limpas */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#F26522]" />
            <h3 style={{ fontFamily: FONT }} className="text-sm font-bold text-slate-900 dark:text-white">
              Backups &amp; Planilhas Salvas
            </h3>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setHistoryTab('sheets')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                historyTab === 'sheets'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Planilhas .xls ({sheetBackups.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('tenants')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                historyTab === 'tenants'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Contas Isoladas ({displayTenants.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('checkpoints')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                historyTab === 'checkpoints'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Checkpoints .json ({checkpointBackups.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('cloud')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                historyTab === 'cloud'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Drive ({cloudFiles.length})
            </button>

            {historyTab === 'tenants' && config.webappUrl && (
              <>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleRefreshTenants}
                  className="ml-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                >
                  Atualizar
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleProvisionAllTenants}
                  className="px-3 py-1.5 rounded-lg bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Provisionar Pastas &amp; Sheets
                </button>
              </>
            )}

            {historyTab === 'cloud' && config.webappUrl && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleRefreshCloudList}
                className="ml-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Atualizar
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          {historyTab === 'sheets' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-bold">
                <tr>
                  <th className="py-2.5 px-5">Arquivo</th>
                  <th className="py-2.5 px-4">Origem</th>
                  <th className="py-2.5 px-4">Tamanho</th>
                  <th className="py-2.5 px-4">Data</th>
                  <th className="py-2.5 px-5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sheetBackups.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-5 text-center text-slate-400">
                      Nenhum backup de planilha registrado ainda.
                    </td>
                  </tr>
                ) : (
                  sheetBackups.map((entry) => {
                    const dlQuery = entry.tenantFolder
                      ? `?tenantFolder=${encodeURIComponent(entry.tenantFolder)}`
                      : '';
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-5 font-mono font-semibold text-slate-800 dark:text-slate-100">
                          {entry.name}
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                          {entry.locationLabel}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                          {formatBytes(entry.size)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                          {formatTimestampBr(entry.lastUpdated)}
                        </td>
                        <td className="py-3 px-5 text-right">
                          {entry.source === 'server_local' && entry.scope ? (
                            <a
                              href={`/api/local-backup/download/${encodeURIComponent(entry.scope)}/${encodeURIComponent(entry.name)}${dlQuery}`}
                              download={entry.name}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]"
                            >
                              <Download className="w-3 h-3" />
                              <span>Baixar</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={handleDownloadLiveExcel}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Baixar Atual</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {historyTab === 'tenants' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-bold">
                <tr>
                  <th className="py-2.5 px-5">Tipo</th>
                  <th className="py-2.5 px-4">Conta / Titular</th>
                  <th className="py-2.5 px-4">Pasta Isolada</th>
                  <th className="py-2.5 px-4">Testes</th>
                  <th className="py-2.5 px-5 text-right">Drive &amp; Planilha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {displayTenants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-5 text-center text-slate-400">
                      Nenhuma empresa ou conta individual registrada ainda.
                    </td>
                  </tr>
                ) : (
                  displayTenants.map((tenant) => (
                    <tr key={tenant.tenantKey} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-5">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            tenant.accountType === 'pj'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                          }`}
                        >
                          {tenant.accountType}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {tenant.displayName}
                        </div>
                        {tenant.ownerEmail && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                            {tenant.ownerEmail}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {tenant.folderName}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold tabular-nums text-slate-800 dark:text-slate-100">
                        {tenant.testsCount}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                          {tenant.folderUrl && (
                            <a
                              href={tenant.folderUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px] hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                              <FolderOpen className="w-3 h-3 text-amber-600" />
                              <span>Drive</span>
                            </a>
                          )}
                          {tenant.spreadsheetUrl && (
                            <a
                              href={tenant.spreadsheetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Sheets</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownloadTenantExcel(tenant.tenantKey, tenant.folderName)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>.xls</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {historyTab === 'checkpoints' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-bold">
                <tr>
                  <th className="py-2.5 px-5">Checkpoint</th>
                  <th className="py-2.5 px-4">Origem</th>
                  <th className="py-2.5 px-4">Tamanho</th>
                  <th className="py-2.5 px-4">Data</th>
                  <th className="py-2.5 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {checkpointBackups.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-5 text-center text-slate-400">
                      Nenhum checkpoint JSON registrado ainda.
                    </td>
                  </tr>
                ) : (
                  checkpointBackups.map((entry) => {
                    const dlQuery = entry.tenantFolder
                      ? `?tenantFolder=${encodeURIComponent(entry.tenantFolder)}`
                      : '';
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-5 font-mono font-semibold text-slate-800 dark:text-slate-100">
                          {entry.name}
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                          {entry.locationLabel}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                          {formatBytes(entry.size)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                          {formatTimestampBr(entry.lastUpdated)}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {entry.source === 'server_local' && entry.scope && (
                              <a
                                href={`/api/local-backup/download/${encodeURIComponent(entry.scope)}/${encodeURIComponent(entry.name)}${dlQuery}`}
                                download={entry.name}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px]"
                              >
                                <Download className="w-3 h-3" />
                                <span>Baixar</span>
                              </a>
                            )}
                            <button
                              type="button"
                              disabled={busyAction !== null}
                              onClick={() => handleRestoreLocalCheckpoint(entry)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restaurar</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {historyTab === 'cloud' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-bold">
                <tr>
                  <th className="py-2.5 px-5">Arquivo no Drive</th>
                  <th className="py-2.5 px-4">Tamanho</th>
                  <th className="py-2.5 px-4">Atualizado</th>
                  <th className="py-2.5 px-5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {cloudFiles.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-5 text-center text-slate-400">
                      {config.webappUrl
                        ? 'Clique em Atualizar para listar os backups no Drive.'
                        : 'Configure a URL do Apps Script acima.'}
                    </td>
                  </tr>
                ) : (
                  cloudFiles.map((cf) => (
                    <tr key={cf.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-5 font-mono font-semibold text-slate-800 dark:text-slate-100">
                        {cf.name}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                        {formatBytes(cf.size)}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                        {cf.lastUpdated
                          ? formatTimestampBr(new Date(cf.lastUpdated).getTime())
                          : '—'}
                      </td>
                      <td className="py-3 px-5 text-right">
                        {cf.name.toLowerCase().endsWith('.json') ? (
                          <button
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() => handleRestoreCloudFile(cf.name)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restaurar</span>
                          </button>
                        ) : (
                          cf.url && (
                            <a
                              href={cf.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px]"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Abrir</span>
                            </a>
                          )
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
