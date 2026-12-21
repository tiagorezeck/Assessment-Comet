import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCheck, Copy, Globe2, PauseCircle, PlayCircle } from 'lucide-react';
import { getPlatformSettings } from '../auth/settingsStore';
import { apiFetch, getCloudMetaSnapshot } from '../database/memoryCloudStore';
import { FONT } from '../../data/discData';

interface DirectLoginLinkItem {
  id: string;
  key: 'login' | 'empresa' | 'admin';
  label: string;
  role: string;
  baseUrl: string;
  url: string;
  active: boolean;
  updatedAt: string;
}

/**
 * Links de acesso direto (Login Geral, Empresa e Admin Master) persistidos no banco de dados.
 * Posicionado dentro de Configurações > Banco de Dados.
 */
export const DirectAccessLinksCard: React.FC = () => {
  const directAccessBaseUrl = useMemo(() => {
    const configured = getPlatformSettings().inviteBaseUrl?.trim();
    const raw = configured || (typeof window !== 'undefined' ? window.location.origin : '');
    return raw.replace(/\/+$/, '');
  }, []);

  const cloudMeta = getCloudMetaSnapshot();
  const [dbDirectLinks, setDbDirectLinks] = useState<DirectLoginLinkItem[]>([]);
  const [directBaseUrlInput, setDirectBaseUrlInput] = useState<string>('');
  const [directDbLoading, setDirectDbLoading] = useState<boolean>(false);
  const [directDbSaving, setDirectDbSaving] = useState<boolean>(false);
  const [directDbBackend, setDirectDbBackend] = useState<'gas' | 'memory'>(
    cloudMeta.storageBackend === 'gas' ? 'gas' : 'memory'
  );
  const [directDbFeedback, setDirectDbFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedDirectKey, setCopiedDirectKey] = useState<string | null>(null);

  const fallbackDirectLinks = useMemo<DirectLoginLinkItem[]>(
    () => [
      {
        id: 'direct_login_login',
        key: 'login',
        label: 'Login Geral (Pessoal / Empresa / Admin)',
        role: 'pessoal',
        baseUrl: directAccessBaseUrl,
        url: `${directAccessBaseUrl}/?acesso=login`,
        active: true,
        updatedAt: '',
      },
      {
        id: 'direct_login_empresa',
        key: 'empresa',
        label: 'Acesso Direto — Empresa',
        role: 'empresa',
        baseUrl: directAccessBaseUrl,
        url: `${directAccessBaseUrl}/?acesso=empresa`,
        active: true,
        updatedAt: '',
      },
      {
        id: 'direct_login_admin',
        key: 'admin',
        label: 'Acesso Direto — Admin Master',
        role: 'admin',
        baseUrl: directAccessBaseUrl,
        url: `${directAccessBaseUrl}/?acesso=admin`,
        active: true,
        updatedAt: '',
      },
    ],
    [directAccessBaseUrl]
  );

  const directAccessLinks = dbDirectLinks.length > 0 ? dbDirectLinks : fallbackDirectLinks;

  const loadDirectLinksFromDb = useCallback(async () => {
    setDirectDbLoading(true);
    try {
      const res = await apiFetch('/api/admin/direct-links', { method: 'GET' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.links)) {
        setDbDirectLinks(data.links);
        setDirectBaseUrlInput(String(data.baseUrl || directAccessBaseUrl));
        if (data.storageBackend === 'gas' || data.storageBackend === 'memory') {
          setDirectDbBackend(data.storageBackend);
        }
      }
    } catch {
      // mantém fallback visual caso sem conexão momentânea
    } finally {
      setDirectDbLoading(false);
    }
  }, [directAccessBaseUrl]);

  useEffect(() => {
    void loadDirectLinksFromDb();
  }, [loadDirectLinksFromDb]);

  const handleSaveDirectLinksBaseUrl = async () => {
    setDirectDbSaving(true);
    setDirectDbFeedback(null);
    try {
      const res = await apiFetch('/api/admin/direct-links/save', {
        method: 'POST',
        body: JSON.stringify({ baseUrl: directBaseUrlInput.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.links)) {
        setDirectDbFeedback({
          type: 'err',
          text: data?.error || 'Não foi possível salvar os links no banco de dados.',
        });
        return;
      }
      setDbDirectLinks(data.links);
      setDirectBaseUrlInput(String(data.baseUrl || ''));
      if (data.storageBackend === 'gas' || data.storageBackend === 'memory') {
        setDirectDbBackend(data.storageBackend);
      }
      setDirectDbFeedback({
        type: 'ok',
        text: 'Links de login salvos no banco de dados!',
      });
      setTimeout(() => setDirectDbFeedback(null), 3200);
    } catch {
      setDirectDbFeedback({
        type: 'err',
        text: 'Erro de conexão ao salvar os links no banco de dados.',
      });
    } finally {
      setDirectDbSaving(false);
    }
  };

  const handleToggleDirectLoginLink = async (key: 'login' | 'empresa' | 'admin') => {
    setDirectDbSaving(true);
    setDirectDbFeedback(null);
    try {
      const res = await apiFetch('/api/admin/direct-links/toggle', {
        method: 'POST',
        body: JSON.stringify({ key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.links)) {
        setDirectDbFeedback({
          type: 'err',
          text: data?.error || 'Erro ao alterar status do link de login.',
        });
        return;
      }
      setDbDirectLinks(data.links);
      setDirectDbFeedback({
        type: 'ok',
        text: 'Status atualizado no banco de dados!',
      });
      setTimeout(() => setDirectDbFeedback(null), 2600);
    } catch {
      setDirectDbFeedback({
        type: 'err',
        text: 'Erro de conexão ao atualizar status no banco.',
      });
    } finally {
      setDirectDbSaving(false);
    }
  };

  const handleCopyDirectAccess = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedDirectKey(key);
      setTimeout(() => setCopiedDirectKey(null), 2400);
    } catch {
      setDirectDbFeedback({
        type: 'err',
        text: `Não foi possível copiar automaticamente. Link: ${url}`,
      });
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 style={{ fontFamily: FONT }} className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Link de Acesso Direto (Outro Dispositivo)</span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Estes links ficam salvos no banco de dados e abrem direto no login com e-mail e senha. Nenhuma senha ou chave vai na URL.
          </p>
        </div>
        <span
          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 w-fit ${
            directDbBackend === 'gas'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800'
          }`}
        >
          {directDbLoading
            ? 'Sincronizando com o banco...'
            : directDbBackend === 'gas'
            ? 'Salvos no banco · Apps Script'
            : 'Salvos no banco (servidor)'}
        </span>
      </div>

      {/* Configuração do domínio salvo no banco */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <input
          type="url"
          value={directBaseUrlInput}
          onChange={(e) => setDirectBaseUrlInput(e.target.value)}
          placeholder="https://assessment-comet.vercel.app"
          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs font-mono text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="button"
          disabled={directDbSaving}
          onClick={() => void handleSaveDirectLinksBaseUrl()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
        >
          {directDbSaving ? 'Salvando...' : 'Salvar Domínio no Banco'}
        </button>
      </div>

      {directDbFeedback && (
        <div
          className={`px-3 py-2 rounded-xl border text-[11px] font-bold ${
            directDbFeedback.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {directDbFeedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {directAccessLinks.map((item) => (
          <div
            key={item.key}
            className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 transition-colors ${
              item.active
                ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80'
                : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60 opacity-80'
            }`}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                  {item.label}
                </div>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                    item.active
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                  }`}
                >
                  {item.active ? 'Ativo' : 'Pausado'}
                </span>
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate select-all">
                {item.url}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleCopyDirectAccess(item.key, item.url)}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-900 dark:bg-white hover:opacity-90 text-white dark:text-slate-950 text-[11px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 transition-opacity"
              >
                {copiedDirectKey === item.key ? (
                  <>
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={directDbSaving}
                onClick={() => void handleToggleDirectLoginLink(item.key)}
                title={item.active ? 'Pausar este link de login no banco' : 'Reativar este link de login no banco'}
                className="py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer inline-flex items-center justify-center transition-colors disabled:opacity-50"
              >
                {item.active ? (
                  <PauseCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <PlayCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
