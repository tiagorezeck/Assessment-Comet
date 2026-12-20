import type { CompletedTestRecord } from '../../types/auth';
import type { CometDatabaseSnapshot } from './cometDatabaseEngine';
import type { TenantScope } from './tenantIsolation';
import { apiFetch } from './memoryCloudStore';

export interface LocalFolderCheckpointEntry {
  id: string;
  name: string;
  fileName: string;
  kind: 'json' | 'xls' | 'spreadsheet';
  size: number;
  lastUpdated: number;
  source: 'folder_handle' | 'server_disk' | 'server_local' | 'browser_fallback';
  scope?: string;
  tenantFolder?: string;
  locationLabel?: string;
}

export interface LocalFolderStatus {
  supported: boolean;
  connected: boolean;
  needsPermission?: boolean;
  inRestrictedIframe: boolean;
  permissionState: 'granted' | 'prompt' | 'denied' | 'unsupported';
  folderName: string | null;
  lastSavedAt?: string | null;
}

export interface FolderActionResult {
  ok: boolean;
  restrictedByIframe?: boolean;
  message: string;
}

function escapeXml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildXmlSheet(name: string, headers: string[], rows: unknown[][]): string {
  const headerXml = `<Row>${headers
    .map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`)
    .join('')}</Row>`;
  const bodyXml = rows
    .map(
      (r) =>
        `<Row>${r
          .map((cell) => {
            const isNum = typeof cell === 'number' && Number.isFinite(cell);
            return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(cell)}</Data></Cell>`;
          })
          .join('')}</Row>`
    )
    .join('');
  return `<Worksheet ss:Name="${escapeXml(name.slice(0, 31))}"><Table>${headerXml}${bodyXml}</Table></Worksheet>`;
}

export function buildCometSpreadsheetXmlWorkbook(
  snapshot: CometDatabaseSnapshot
): string {
  const cols = snapshot?.collections || ({} as any);
  const tests: CompletedTestRecord[] = Array.isArray(cols.completedTests) ? cols.completedTests : [];
  const companies: any[] = Array.isArray(cols.companies) ? cols.companies : [];
  const users: any[] = Array.isArray(cols.managedUsers) ? cols.managedUsers : [];

  const avalSheet = buildXmlSheet(
    'AVALIACOES',
    ['ID', 'Teste', 'Titulo', 'Participante', 'Email', 'Empresa', 'Departamento', 'ConcluidoEm'],
    tests.map((t) => [
      t.id,
      t.testType,
      t.testTitle,
      t.participantName,
      t.participantEmail || '',
      t.companyName || '',
      t.department || '',
      t.completedAt,
    ])
  );
  const empSheet = buildXmlSheet(
    'EMPRESAS',
    ['ID', 'Nome', 'CNPJ', 'Codigo', 'CriadoEm'],
    companies.map((c) => [c.id, c.name, c.cnpj || '', c.accessCode || '', c.createdAt || ''])
  );
  const usrSheet = buildXmlSheet(
    'USUARIOS',
    ['ID', 'Nome', 'Email', 'Perfil', 'Status', 'Empresa'],
    users.map((u) => [u.id, u.name, u.email, u.role, u.status, u.companyName || ''])
  );

  return `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${avalSheet}${empSheet}${usrSheet}</Workbook>`;
}

export function buildTenantSpreadsheetXmlWorkbook(
  snapshot: CometDatabaseSnapshot,
  _scope?: TenantScope | null
): string {
  return buildCometSpreadsheetXmlWorkbook(snapshot);
}

export function triggerJsonDownload(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.json') ? filename : `${filename}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function triggerSpreadsheetDownload(filename: string, xmlContent: string): void {
  const blob = new Blob([xmlContent], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportCompletedTestsToExcel(
  tests: CompletedTestRecord[],
  filename = 'Relatorios_Assessment_COMET.xls'
): void {
  const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${buildXmlSheet(
    'AVALIACOES',
    ['ID', 'Teste', 'Titulo', 'Participante', 'Email', 'Empresa', 'Departamento', 'Perfil', 'ConcluidoEm'],
    (tests || []).map((t) => [
      t.id,
      t.testType,
      t.testTitle,
      t.participantName,
      t.participantEmail || '',
      t.companyName || '',
      t.department || '',
      t.primaryStyle || '',
      t.completedAt,
    ])
  )}</Workbook>`;
  triggerSpreadsheetDownload(filename, xml);
}

export function exportCompletedTestsToJson(
  tests: CompletedTestRecord[],
  filename = 'Relatorios_Assessment_COMET.json'
): void {
  triggerJsonDownload(filename, tests || []);
}

export async function getLocalFolderStatus(): Promise<LocalFolderStatus> {
  return {
    supported: false,
    connected: false,
    needsPermission: false,
    inRestrictedIframe: false,
    permissionState: 'unsupported',
    folderName: null,
    lastSavedAt: null,
  };
}

export async function selectLocalBackupFolder(): Promise<FolderActionResult> {
  return {
    ok: false,
    restrictedByIframe: false,
    message: 'Pastas locais desativadas: o sistema opera 100% em nuvem (Google Drive/Sheets).',
  };
}

export async function pickLocalBackupFolder(): Promise<FolderActionResult> {
  return selectLocalBackupFolder();
}

export async function authorizeExistingBackupFolder(): Promise<FolderActionResult> {
  return selectLocalBackupFolder();
}

export async function clearSavedBackupFolder(): Promise<void> {
  // noop
}

export function hasLocalBackupFolderHandle(): boolean {
  return false;
}

export function getSavedLocalFolderName(): string {
  return '';
}

export function getLocalFolderCheckpoints(): LocalFolderCheckpointEntry[] {
  return [];
}

export async function readLocalFolderCheckpoint(
  _entry: LocalFolderCheckpointEntry | string
): Promise<CometDatabaseSnapshot | null> {
  return null;
}

export async function writeSnapshotToLocalFolder(
  _snapshot: CometDatabaseSnapshot,
  _options?: {
    createCheckpoint?: boolean;
    createSpreadsheetBackup?: boolean;
    promptPermission?: boolean;
    saveToServer?: boolean;
    checkpointName?: string;
    scope?: TenantScope | null;
    tenantScope?: TenantScope | null;
  }
): Promise<{
  ok: boolean;
  savedTo: 'folder_handle' | 'server_disk' | 'browser_fallback';
  fileName: string;
  message: string;
}> {
  return {
    ok: false,
    savedTo: 'server_disk',
    fileName: '',
    message: 'Backups locais estão desativados. Todos os dados são salvos em tempo real no servidor/Drive.',
  };
}

export async function listLocalFolderBackups(
  _scope?: TenantScope | null
): Promise<LocalFolderCheckpointEntry[]> {
  return [];
}

export async function listServerLocalBackups(
  scope?: TenantScope | null
): Promise<LocalFolderCheckpointEntry[]> {
  try {
    const query = scope?.folderSlug
      ? `?tenantFolder=${encodeURIComponent(scope.folderSlug)}`
      : '';
    const res = await apiFetch(`/api/local-backup/list${query}`, { method: 'GET' });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.files)) return [];
    return data.files.map((f: any) => {
      const name = String(f.fileName || f.name || '');
      return {
        id: name,
        name,
        fileName: name,
        kind: name.endsWith('.xls') || name.endsWith('.xlsx') ? 'spreadsheet' : 'json',
        size: Number(f.size || 0),
        lastUpdated: Number(f.lastUpdated || Date.now()),
        source: 'server_local' as const,
        scope: f.scope,
        tenantFolder: f.tenantFolder,
        locationLabel: f.locationLabel || 'Servidor',
      };
    });
  } catch {
    return [];
  }
}

export async function restoreServerLocalBackup(
  _fileName: string,
  _scope?: TenantScope | string | null
): Promise<CometDatabaseSnapshot | null> {
  return null;
}
