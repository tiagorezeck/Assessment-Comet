import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Inbox,
  KeyRound,
  Loader2,
  RefreshCw,
  Server,
  Settings2,
  ShieldCheck,
} from 'lucide-react';
import { Company, getOrganizationKind } from '../../types/auth';
import { apiFetch } from '../database/memoryCloudStore';

interface TenantMotorStatus {
  companyId: string;
  mode: 'global' | 'dedicated';
  dedicatedGasUrl: string;
  dedicatedSecretConfigured: boolean;
  gasConfigured: boolean;
  pendingInboxCount: number;
  processedCount: number;
  lastConsolidatedAt: string | null;
  driveFolderPath?: string;
  folderUrl?: string;
  updatedAt: string | null;
  message?: string;
}

interface AdminCompanyMotorCardProps {
  company: Company;
  onMotorUpdated?: (info: {
    mode: 'global' | 'dedicated';
    inboxPendingCount: number;
    driveFolderPath?: string;
    driveFolderUrl?: string;
    spreadsheetUrl?: string;
  }) => void;
}

export const AdminCompanyMotorCard: React.FC<AdminCompanyMotorCardProps> = ({
  company,
  onMotorUpdated,
}) => {
  const kind = getOrganizationKind(company);
  const [status, setStatus] = useState<TenantMotorStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);

  const [modeDraft, setModeDraft] = useState<'global' | 'dedicated'>(
    company.motorMode || 'global'
  );
  const [urlDraft, setUrlDraft] = useState('');
  const [secretDraft, setSecretDraft] = useState('');
  const [clearSecret, setClearSecret] = useState(false);

  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        companyName: company.name,
        organizationType: kind,
      });
      const res = await apiFetch(
        `/api/admin/company/${encodeURIComponent(company.id)}/motor?${qs.toString()}`
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.motor) {
        const m = data.motor as TenantMotorStatus;
        setStatus(m);
        setModeDraft(m.mode);
        setUrlDraft(m.dedicatedGasUrl || '');
        onMotorUpdated?.({
          mode: m.mode,
          inboxPendingCount: m.pendingInboxCount,
          driveFolderPath: m.driveFolderPath,
          driveFolderUrl: m.folderUrl,
        });
      }
    } catch {
      // mantém estado atual
    } finally {
      setLoading(false);
    }
  }, [company.id, company.name, kind]);

  useEffect(() => {
    setFeedback(null);
    setConfigOpen(false);
    setSecretDraft('');
    setClearSecret(false);
    void loadStatus();
  }, [company.id, loadStatus]);

  const handleSaveMotor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await apiFetch(
        `/api/admin/company/${encodeURIComponent(company.id)}/motor`,
        {
          method: 'POST',
          body: JSON.stringify({
            companyName: company.name,
            organizationType: kind,
            mode: modeDraft,
            dedicatedGasUrl: urlDraft.trim(),
            dedicatedSecret: secretDraft.trim() || undefined,
            clearSecret,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.motor) {
        setFeedback({
          ok: false,
          text: data?.error || 'Não foi possível salvar a configuração do Motor Drive.',
        });
        return;
      }
      const m = data.motor as TenantMotorStatus;
      setStatus(m);
      setSecretDraft('');
      setClearSecret(false);
      setConfigOpen(false);
      setFeedback({
        ok: true,
        text:
          m.mode === 'dedicated'
            ? 'Motor Drive próprio ativado! Todas as leituras, gravações e fila Inbox desta conta agora usam o Drive dedicado.'
            : 'Motor global restaurado para esta conta.',
      });
      onMotorUpdated?.({
        mode: m.mode,
        inboxPendingCount: m.pendingInboxCount,
        driveFolderPath: m.driveFolderPath,
        driveFolderUrl: m.folderUrl,
      });
    } catch {
      setFeedback({ ok: false, text: 'Erro de comunicação ao salvar o Motor Drive.' });
    } finally {
      setSaving(false);
    }
  };

  const handleProcessInboxNow = async () => {
    if (processing) return;
    setProcessing(true);
    setFeedback(null);
    try {
      const res = await apiFetch(
        `/api/admin/company/${encodeURIComponent(company.id)}/inbox/process`,
        {
          method: 'POST',
          body: JSON.stringify({
            companyName: company.name,
            organizationType: kind,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      const r = data?.result;
      if (!res.ok || !r?.ok) {
        setFeedback({
          ok: false,
          text: r?.message || data?.error || 'Não foi possível processar a fila Inbox agora.',
        });
        return;
      }
      setFeedback({ ok: true, text: r.message });
      onMotorUpdated?.({
        mode: status?.mode || modeDraft,
        inboxPendingCount: r.pendingRemaining ?? 0,
        driveFolderUrl: r.folderUrl,
        spreadsheetUrl: r.spreadsheetUrl,
      });
      void loadStatus();
    } catch {
      setFeedback({ ok: false, text: 'Erro de comunicação ao consolidar a fila Inbox.' });
    } finally {
      setProcessing(false);
    }
  };

  const isDedicated = (status?.mode || company.motorMode) === 'dedicated';
  const pendingCount = status?.pendingInboxCount ?? company.inboxPendingCount ?? 0;

  return (
    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold ${
              isDedicated
                ? 'bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {isDedicated ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : (
              <Server className="w-3.5 h-3.5" />
            )}
            <span>{isDedicated ? 'Motor Drive Próprio' : 'Motor Global'}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold ${
              pendingCount > 0
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>
              {loading
                ? 'Consultando fila...'
                : pendingCount > 0
                ? `${pendingCount} na fila Inbox`
                : 'Fila Inbox vazia'}
            </span>
          </span>

          {status?.lastConsolidatedAt && (
            <span className="text-[11px] text-slate-400 font-mono">
              Última consolidação:{' '}
              {new Date(status.lastConsolidatedAt).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={processing}
            onClick={() => void handleProcessInboxNow()}
            className="px-3 py-1.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            title="Consolida imediatamente os arquivos pendentes da pasta Inbox/ na planilha e no banco principal"
          >
            {processing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>Processar Fila Agora</span>
          </button>

          <button
            type="button"
            onClick={() => setConfigOpen((prev) => !prev)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>{configOpen ? 'Fechar Config.' : 'Configurar Motor Drive'}</span>
          </button>
        </div>
      </div>

      {status?.message && !feedback && (
        <div className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
          {status.message}
        </div>
      )}

      {feedback && (
        <div
          className={`text-xs font-semibold rounded-xl px-3.5 py-2.5 border flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {configOpen && (
        <form
          onSubmit={handleSaveMotor}
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60 p-4 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <Database className="w-4 h-4 text-violet-600 dark:text-violet-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Roteamento de Motor Drive &amp; Apps Script (v7.0)
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Use o Motor Global ou conecte uma URL <span className="font-mono">/exec</span> dedicada no Google Drive próprio deste cliente para dividir cota de execução e reforçar privacidade/LGPD.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setModeDraft('global')}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                modeDraft === 'global'
                  ? 'border-slate-900 dark:border-white bg-white dark:bg-slate-900 shadow-2xs'
                  : 'border-slate-200 dark:border-slate-700 bg-transparent hover:bg-white/60 dark:hover:bg-slate-900/40'
              }`}
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">Motor Global</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Usa o Drive central em pasta isolada ({kind === 'profissional' ? 'Profissionais' : 'Empresas'}).
              </div>
            </button>
            <button
              type="button"
              onClick={() => setModeDraft('dedicated')}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                modeDraft === 'dedicated'
                  ? 'border-violet-600 bg-violet-50/70 dark:bg-violet-950/40 shadow-2xs'
                  : 'border-slate-200 dark:border-slate-700 bg-transparent hover:bg-white/60 dark:hover:bg-slate-900/40'
              }`}
            >
              <div className="text-xs font-bold text-violet-800 dark:text-violet-300">
                Drive Próprio (Dedicado)
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Roteia direto para o Apps Script na conta Google do cliente.
              </div>
            </button>
          </div>

          {modeDraft === 'dedicated' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                  URL do Web App Apps Script (/exec) *
                </label>
                <input
                  type="url"
                  required
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound className="w-3 h-3 text-slate-400" />
                    Token API_SECRET (opcional)
                  </span>
                  {status?.dedicatedSecretConfigured && !clearSecret && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      Token salvo no servidor
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  value={secretDraft}
                  onChange={(e) => {
                    setSecretDraft(e.target.value);
                    if (e.target.value) setClearSecret(false);
                  }}
                  placeholder={
                    status?.dedicatedSecretConfigured
                      ? 'Deixe em branco para manter o atual'
                      : 'Mesmo API_SECRET do script dedicado'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-white"
                />
                {status?.dedicatedSecretConfigured && (
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={clearSecret}
                      onChange={(e) => setClearSecret(e.target.checked)}
                    />
                    <span>Remover token salvo</span>
                  </label>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setConfigOpen(false)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Salvar Motor Drive</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
