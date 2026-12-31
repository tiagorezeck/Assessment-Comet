import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  Copy,
  CreditCard,
  Crown,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  GitFork,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Stethoscope,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  AuthUser,
  Company,
  CompletedTestRecord,
  getOrganizationKind,
  InviteLink,
  ManagedUserRecord,
  ORGANIZATION_KIND_LABELS,
  OrganizationKind,
} from '../../types/auth';
import { FONT, SANS, T } from '../../data/discData';
import {
  ALL_DIMENSIONS_ORDER,
  getOfficialTestDisplayName,
  getTestDefinition,
} from '../tests/registry';
import {
  computeCompanyAnalytics,
  getCollaboratorCanonicalKey,
} from '../interrelations/multiTestEnricher';
import { TeamMatrixView } from '../../components/team/TeamMatrixView';
import { CollaboratorsListCard } from '../../components/team/CollaboratorsListCard';
import { CandidatesPanel } from '../../components/team/CandidatesPanel';
import { InterrelationsTab } from '../interrelations/InterrelationsTab';
import { LeadershipDiagnosis } from '../../components/team/LeadershipDiagnosis';
import { ChallengeMap } from '../personal/challenge-map/ChallengeMap';
import { WhatsAppWebLink } from '../../components/ui/WhatsAppWebLink';
import { AdminCompanyMotorCard } from './AdminCompanyMotorCard';
import {
  CompanyAreasBar,
  CompanyAreasManagerModal,
} from '../../components/team/CompanyAreasManager';

export type CadastrosMode = 'companies' | 'professionals' | 'people';
type OrgWorkspaceTab = 'collaborators' | 'matrix' | 'interrelations' | 'leaders' | 'tests' | 'candidates';

interface AdminCadastrosPanelProps {
  mode: CadastrosMode;
  companies: Company[];
  tests: CompletedTestRecord[];
  managedUsers: ManagedUserRecord[];
  inviteLinks: InviteLink[];
  companyLedgers: Record<string, any>;
  onViewReport: (record: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
  initialSelectedPersonKey?: string | null;
  initialSelectedDimensionId?: string;
  onPersonSelectionChange?: (personKey: string | null, dimensionId: string) => void;
  onStartTest: (companyId?: string) => void;
  onAddMemberToCompany: (companyId: string, newMember: CompletedTestRecord) => void;
  onDeleteTest: (testId: string) => void;
  onOpenNewOrgModal: (defaultKind: OrganizationKind) => void;
  onEditOrgModal: (comp: Company) => void;
  onOpenQuickLinks: (companyId?: string) => void;
  onOpenLicensing: (companyId?: string) => void;
  onCopyOrgInviteLink: (comp: Company) => void;
  copiedCompanyId: string | null;
  getOrgInviteUrl: (comp: Company) => string;
  onTestInviteUrl?: (url: string) => void;
  onProvisionOrgWorkspace?: (
    comp: Company
  ) => Promise<{ ok: boolean; message: string; workspace?: any }>;
  onCompanyMotorUpdated?: (
    companyId: string,
    info: {
      mode: 'global' | 'dedicated';
      inboxPendingCount: number;
      driveFolderPath?: string;
      driveFolderUrl?: string;
      spreadsheetUrl?: string;
    }
  ) => void;
  onUpdateCompanyDepartments?: (companyId: string, nextDepartments: string[]) => void;
  onUpdateTestsDepartment?: (updates: Array<{ id: string; department: string }>) => void;
}

const DIMENSION_TAGLINES: Record<string, string> = {
  comportamento: 'Como a pessoa age, decide, negocia e lidera no cotidiano.',
  origem: 'Traços estruturais de personalidade, crenças e padrões de vínculo.',
  mentalidade: 'Estilo cognitivo, âncoras de carreira e padrões de pensamento.',
  emocional: 'Inteligência emocional, autorregulação e bem-estar.',
  temperamento: 'Base psicobiológica, temperamentos e padrões de reação.',
  bonus: 'Biblioteca complementar de autoestima, bem-estar, Roda da Vida & Competências e protocolos clínicos.',
};

interface PersonSummary {
  key: string;
  id: string;
  name: string;
  email: string;
  whatsapp?: string;
  profissao?: string;
  avatarUrl?: string;
  city?: string;
  state?: string;
  status: 'active' | 'blocked';
  tests: CompletedTestRecord[];
  dimensionsCompleted: number;
  lastActivityAt?: string;
}

function orgKindBadge(kind: OrganizationKind): { label: string; cls: string; icon: React.ReactNode } {
  switch (kind) {
    case 'profissional':
      return {
        label: 'Profissional Liberal',
        cls: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800',
        icon: <Stethoscope className="w-3 h-3" />,
      };
    case 'recrutador':
      return {
        label: 'Recrutador',
        cls: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
        icon: <Briefcase className="w-3 h-3" />,
      };
    case 'instituicao':
      return {
        label: 'Instituição / Escola',
        cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
        icon: <Building2 className="w-3 h-3" />,
      };
    default:
      return {
        label: 'Empresa',
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
        icon: <Building2 className="w-3 h-3" />,
      };
  }
}

export const AdminCadastrosPanel: React.FC<AdminCadastrosPanelProps> = ({
  mode,
  companies,
  tests,
  managedUsers,
  inviteLinks,
  companyLedgers,
  onViewReport,
  initialSelectedPersonKey = null,
  initialSelectedDimensionId = 'comportamento',
  onPersonSelectionChange,
  onStartTest,
  onAddMemberToCompany,
  onDeleteTest,
  onOpenNewOrgModal,
  onEditOrgModal,
  onOpenQuickLinks,
  onOpenLicensing,
  onCopyOrgInviteLink,
  copiedCompanyId,
  getOrgInviteUrl,
  onTestInviteUrl,
  onProvisionOrgWorkspace,
  onCompanyMotorUpdated,
  onUpdateCompanyDepartments,
  onUpdateTestsDepartment,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'empresa' | 'instituicao' | 'recrutador'>('all');

  // Selected Company / Professional workspace state
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [orgWorkspaceTab, setOrgWorkspaceTab] = useState<OrgWorkspaceTab>('collaborators');
  const [orgSelectedArea, setOrgSelectedArea] = useState<string>('all');
  const [showOrgAreasManager, setShowOrgAreasManager] = useState(false);

  useEffect(() => {
    setOrgSelectedArea('all');
    setShowOrgAreasManager(false);
  }, [selectedOrgId]);
  const [syncingOrgId, setSyncingOrgId] = useState<string | null>(null);
  const [orgSyncFeedback, setOrgSyncFeedback] = useState<{
    companyId: string;
    ok: boolean;
    message: string;
  } | null>(null);

  // Selected Person trail state
  const [selectedPersonKey, setSelectedPersonKey] = useState<string | null>(initialSelectedPersonKey);
  const [selectedDimensionId, setSelectedDimensionId] = useState<string>(initialSelectedDimensionId);
  const [personTestSearch, setPersonTestSearch] = useState('');
  const [personDimFilter, setPersonDimFilter] = useState<string>('all');

  const selectPerson = (key: string | null, dimId = 'comportamento') => {
    setSelectedPersonKey(key);
    setSelectedDimensionId(dimId);
    setPersonTestSearch('');
    setPersonDimFilter('all');
    onPersonSelectionChange?.(key, dimId);
  };

  const selectPersonDimension = (dimId: string) => {
    setSelectedDimensionId(dimId);
    onPersonSelectionChange?.(selectedPersonKey, dimId);
  };

  React.useEffect(() => {
    if (mode === 'people' && initialSelectedPersonKey && initialSelectedPersonKey !== selectedPersonKey) {
      setSelectedPersonKey(initialSelectedPersonKey);
      setSelectedDimensionId(initialSelectedDimensionId || 'comportamento');
    }
  }, [mode, initialSelectedPersonKey, initialSelectedDimensionId]);

  // Reset detail selection when switching between Empresas / Profissionais / Pessoas (unless deep-linking to a person)
  const prevModeRef = React.useRef<CadastrosMode>(mode);
  React.useEffect(() => {
    if (prevModeRef.current === mode) return;
    prevModeRef.current = mode;
    setSelectedOrgId(null);
    if (!(mode === 'people' && initialSelectedPersonKey)) {
      selectPerson(null, 'comportamento');
    }
    setSearch('');
    setKindFilter('all');
    setOrgSyncFeedback(null);
  }, [mode]);

  const handleTriggerOrgSync = async (comp: Company) => {
    if (!onProvisionOrgWorkspace || syncingOrgId === comp.id) return;
    setSyncingOrgId(comp.id);
    setOrgSyncFeedback(null);
    try {
      const result = await onProvisionOrgWorkspace(comp);
      setOrgSyncFeedback({
        companyId: comp.id,
        ok: result.ok,
        message: result.message,
      });
    } finally {
      setSyncingOrgId(null);
    }
  };

  const orgsForMode = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies.filter((c) => {
      const kind = getOrganizationKind(c);
      if (mode === 'professionals') {
        if (kind !== 'profissional') return false;
      } else {
        if (kind === 'profissional') return false;
        if (kindFilter !== 'all' && kind !== kindFilter) return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.cnpj && c.cnpj.toLowerCase().includes(q)) ||
        (c.specialty && c.specialty.toLowerCase().includes(q)) ||
        c.accessCode.toLowerCase().includes(q)
      );
    });
  }, [companies, mode, kindFilter, search]);

  const selectedOrg = useMemo(
    () => (selectedOrgId ? companies.find((c) => c.id === selectedOrgId) : undefined),
    [companies, selectedOrgId]
  );

  const selectedOrgAllTests = useMemo(
    () => (selectedOrg ? tests.filter((t) => t.companyId === selectedOrg.id) : []),
    [tests, selectedOrg]
  );

  const selectedOrgTests = useMemo(
    () => selectedOrgAllTests.filter((t) => t.audience !== 'candidato'),
    [selectedOrgAllTests]
  );

  const selectedOrgCandidates = useMemo(
    () => selectedOrgAllTests.filter((t) => t.audience === 'candidato'),
    [selectedOrgAllTests]
  );

  const selectedOrgAnalytics = useMemo(() => {
    if (!selectedOrg) return null;
    return computeCompanyAnalytics(selectedOrgTests, selectedOrg, inviteLinks);
  }, [selectedOrg, selectedOrgTests, inviteLinks]);

  // Consolidated People list (all personal accounts + all test participants matched reliably by email, id, or canonical key)
  const peopleList: PersonSummary[] = useMemo(() => {
    const map = new Map<string, PersonSummary>();
    const keyById = new Map<string, string>();
    const keyByEmail = new Map<string, string>();

    managedUsers
      .filter((u) => u.role === 'pessoal')
      .forEach((u) => {
        const cleanEmail = (u.email || '').trim().toLowerCase();
        const key = cleanEmail || u.id.toLowerCase();
        map.set(key, {
          key,
          id: u.id,
          name: u.name,
          email: u.email,
          whatsapp: u.whatsapp,
          profissao: u.profissao,
          avatarUrl: u.avatarUrl,
          city: u.city,
          state: u.state,
          status: u.status,
          tests: [],
          dimensionsCompleted: 0,
          lastActivityAt: u.lastLoginAt || u.createdAt,
        });
        if (u.id) keyById.set(u.id, key);
        if (cleanEmail) keyByEmail.set(cleanEmail, key);
      });

    tests.forEach((t) => {
      const cleanEmail = (t.participantEmail || '').trim().toLowerCase();
      const matchedKey =
        (cleanEmail && keyByEmail.get(cleanEmail)) ||
        (t.participantId && keyById.get(t.participantId)) ||
        undefined;

      let entryKey = matchedKey;
      if (!entryKey) {
        // Cria entrada avulsa para participantes sem conta cadastrada (sem perder testes feitos via link/avulsos)
        if (t.companyId && !cleanEmail && !t.participantId) return;
        const fallbackKey = (cleanEmail || t.participantId || getCollaboratorCanonicalKey(t)).toLowerCase();
        entryKey = fallbackKey;
      }

      let entry = map.get(entryKey);
      if (!entry) {
        // Se tem empresa vinculada e ainda não pertence a uma conta pessoal cadastrada, mantém visível apenas se não houver empresa ou se for pesquisado diretamente
        entry = {
          key: entryKey,
          id: t.participantId || `person_${entryKey}`,
          name: t.participantName,
          email: t.participantEmail || 'Sem e-mail',
          whatsapp: t.participantWhatsapp,
          profissao: t.participantRole,
          avatarUrl: t.avatarUrl,
          status: 'active',
          tests: [],
          dimensionsCompleted: 0,
          lastActivityAt: t.completedAt,
        };
        map.set(entryKey, entry);
        if (t.participantId) keyById.set(t.participantId, entryKey);
        if (cleanEmail) keyByEmail.set(cleanEmail, entryKey);
      }

      if (!entry.avatarUrl && t.avatarUrl) entry.avatarUrl = t.avatarUrl;
      if (!entry.tests.some((existing) => existing.id === t.id)) {
        entry.tests.push(t);
      }
      if (!entry.lastActivityAt || t.completedAt > entry.lastActivityAt) {
        entry.lastActivityAt = t.completedAt;
      }
    });

    map.forEach((entry) => {
      entry.tests.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
      const dims = new Set<string>();
      entry.tests.forEach((t) => {
        const def = getTestDefinition(t.testType || 'disc');
        if (def?.dimensionId) dims.add(def.dimensionId);
        else if (String(t.testType || '').startsWith('bonus_')) dims.add('bonus');
      });
      entry.dimensionsCompleted = dims.size;
    });

    const q = search.trim().toLowerCase();
    return Array.from(map.values())
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q) ||
          (p.profissao && p.profissao.toLowerCase().includes(q))
      )
      .sort((a, b) => b.tests.length - a.tests.length || a.name.localeCompare(b.name));
  }, [managedUsers, tests, search]);

  const selectedPerson = useMemo(
    () =>
      selectedPersonKey
        ? peopleList.find(
            (p) => p.key === selectedPersonKey || p.id.toLowerCase() === selectedPersonKey
          )
        : undefined,
    [peopleList, selectedPersonKey]
  );

  const selectedPersonTestsByType = useMemo(() => {
    const map: Record<string, CompletedTestRecord> = {};
    if (!selectedPerson) return map;
    const sorted = [...selectedPerson.tests].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    sorted.forEach((rec) => {
      const key = (rec.testType || 'disc').toLowerCase();
      if (!map[key]) map[key] = rec;
    });
    return map;
  }, [selectedPerson]);

  // ── VISÃO DETALHADA: EMPRESA / PROFISSIONAL (EXATAMENTE COMO NO PAINEL DA EMPRESA) ──
  if ((mode === 'companies' || mode === 'professionals') && selectedOrg && selectedOrgAnalytics) {
    const kind = getOrganizationKind(selectedOrg);
    const badge = orgKindBadge(kind);
    const cleanUrl = getOrgInviteUrl(selectedOrg);
    const isCopied = copiedCompanyId === selectedOrg.id;
    const ledger = companyLedgers[selectedOrg.id];

    const workspaceButtons: Array<{
      id: OrgWorkspaceTab;
      label: string;
      icon: React.ReactNode;
      count?: number;
    }> = [
      {
        id: 'collaborators',
        label: kind === 'profissional' ? 'Clientes / Pacientes' : 'Colaboradores',
        icon: <Users className="w-4 h-4" />,
        count: selectedOrgAnalytics.totalUniqueCollaborators,
      },
      {
        id: 'matrix',
        label: 'Avaliações DISC',
        icon: <Sparkles className="w-4 h-4" />,
        count: selectedOrgAnalytics.uniqueDiscMembers.length,
      },
      {
        id: 'interrelations',
        label: 'Interrelações',
        icon: <GitFork className="w-4 h-4" />,
      },
      {
        id: 'leaders',
        label: 'Liderança',
        icon: <Crown className="w-4 h-4" />,
      },
      {
        id: 'tests',
        label: 'Testes',
        icon: <ClipboardList className="w-4 h-4" />,
        count: selectedOrgTests.length,
      },
      {
        id: 'candidates',
        label: 'Candidatos',
        icon: <UserPlus className="w-4 h-4" />,
        count: selectedOrgCandidates.length,
      },
    ];

    return (
      <div style={{ fontFamily: SANS }} className="space-y-5">
        {/* Cabeçalho da Organização Selecionada */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSelectedOrgId(null)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar</span>
              </button>
              {selectedOrg.logoUrl ? (
                <img
                  src={selectedOrg.logoUrl}
                  alt={selectedOrg.name}
                  className={`w-12 h-12 object-cover border border-slate-200 dark:border-slate-700 shrink-0 ${
                    kind === 'profissional' ? 'rounded-full' : 'rounded-xl'
                  }`}
                />
              ) : (
                <div
                  className={`w-12 h-12 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-extrabold text-sm flex items-center justify-center shrink-0 ${
                    kind === 'profissional' ? 'rounded-full' : 'rounded-xl'
                  }`}
                >
                  {(selectedOrg.name || 'E').slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${badge.cls}`}>
                    {badge.icon}
                    <span>{badge.label}</span>
                  </span>
                  {selectedOrg.specialty && (
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      {selectedOrg.specialty}
                    </span>
                  )}
                  <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {selectedOrg.accessCode}
                  </span>
                </div>
                <h2 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 truncate">
                  {selectedOrg.name}
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedOrg.responsibleName && (
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                      <UserCheck className="w-3 h-3 text-indigo-500" />
                      {selectedOrg.responsibleName}
                      {selectedOrg.responsibleRole ? ` (${selectedOrg.responsibleRole})` : ''}
                    </span>
                  )}
                  {selectedOrg.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {selectedOrg.email}
                    </span>
                  )}
                  {selectedOrg.phone && (
                    <WhatsAppWebLink
                      phone={selectedOrg.phone}
                      contactName={selectedOrg.responsibleName || selectedOrg.name}
                    />
                  )}
                  {(selectedOrg.city || selectedOrg.state) && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {[selectedOrg.city, selectedOrg.state].filter(Boolean).join(' / ')}
                    </span>
                  )}
                  <span>
                    {selectedOrg.cnpj ? `Doc: ${selectedOrg.cnpj} · ` : ''}
                    {ledger?.activePlanName ? `Plano: ${ledger.activePlanName}` : 'Sem plano ativo'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                onClick={() => onEditOrgModal(selectedOrg)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                onClick={() => onCopyOrgInviteLink(selectedOrg)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Link DISC</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onOpenQuickLinks(selectedOrg.id)}
                className="px-3 py-2 rounded-xl border border-[#F26522]/40 bg-orange-50 dark:bg-orange-950/30 text-[#c94e14] dark:text-orange-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Links</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenLicensing(selectedOrg.id)}
                className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5 text-[#F26522]" />
                <span>Planos &amp; Créditos</span>
              </button>
              {onTestInviteUrl && (
                <button
                  type="button"
                  onClick={() => onTestInviteUrl(cleanUrl)}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Testar</span>
                </button>
              )}
            </div>
          </div>

          {/* Barra Google Drive & Planilha Individual (Pasta isolada da Empresa / Profissional) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="min-w-0 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <FolderOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="min-w-0 truncate">
                <span className="font-bold text-slate-800 dark:text-slate-100">Pasta &amp; Planilha isoladas: </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedOrg.driveFolderPath ||
                    `Assessment COMET/Clientes/${kind === 'profissional' ? 'Profissionais' : 'Empresas'}/...`}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {selectedOrg.spreadsheetUrl && (
                <a
                  href={selectedOrg.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Abrir Planilha</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              )}
              {selectedOrg.driveFolderUrl && (
                <a
                  href={selectedOrg.driveFolderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Pasta Drive</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              )}
              {onProvisionOrgWorkspace && (
                <button
                  type="button"
                  disabled={syncingOrgId === selectedOrg.id}
                  onClick={() => void handleTriggerOrgSync(selectedOrg)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {syncingOrgId === selectedOrg.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {selectedOrg.spreadsheetUrl ? 'Sincronizar Drive & Sheets' : 'Criar / Sincronizar Drive & Sheets'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {orgSyncFeedback && orgSyncFeedback.companyId === selectedOrg.id && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 border ${
                orgSyncFeedback.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{orgSyncFeedback.message}</span>
            </div>
          )}

          <AdminCompanyMotorCard
            company={selectedOrg}
            onMotorUpdated={(info) => onCompanyMotorUpdated?.(selectedOrg.id, info)}
          />

          {/* Botões exatamente iguais à visão da Empresa */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            {workspaceButtons.map((btn) => {
              const active = orgWorkspaceTab === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setOrgWorkspaceTab(btn.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className={active ? 'text-[#F26522]' : 'text-slate-400'}>{btn.icon}</span>
                  <span>{btn.label}</span>
                  {btn.count !== undefined && (
                    <span className={`font-mono tabular-nums text-[11px] ${active ? 'opacity-80' : 'text-slate-400'}`}>
                      {btn.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conteúdo da aba selecionada dentro da Empresa / Profissional */}
        {orgWorkspaceTab === 'collaborators' && (
          <div className="space-y-4">
            <CompanyAreasBar
              company={selectedOrg}
              tests={selectedOrgTests}
              selectedArea={orgSelectedArea}
              onSelectArea={setOrgSelectedArea}
              onOpenManager={() => setShowOrgAreasManager(true)}
              onOpenInterrelationsForArea={(area) => {
                setOrgSelectedArea(area);
                setOrgWorkspaceTab('interrelations');
              }}
            />
            <CollaboratorsListCard
              members={selectedOrgTests}
              companyName={selectedOrg.name}
              companyAreas={selectedOrg.departmentList}
              selectedArea={orgSelectedArea}
              onChangeEmployeeDepartment={
                onUpdateTestsDepartment
                  ? (ids, nextArea) =>
                      onUpdateTestsDepartment(ids.map((id) => ({ id, department: nextArea })))
                  : undefined
              }
              onViewReport={onViewReport}
              onDeleteMember={onDeleteTest}
              onAddMember={() => onStartTest(selectedOrg.id)}
            />
          </div>
        )}

        {orgWorkspaceTab === 'matrix' && (
          <TeamMatrixView
            members={selectedOrgAnalytics.uniqueDiscMembers}
            allTests={selectedOrgTests}
            companyName={selectedOrg.name}
            companyCnpj={selectedOrg.cnpj}
            companyDepartments={selectedOrg.departmentList}
            analytics={selectedOrgAnalytics}
            onViewReport={onViewReport}
            onAddMember={(m) => onAddMemberToCompany(selectedOrg.id, m)}
            onDeleteMember={onDeleteTest}
            onOpenTestsLinks={() => onOpenLicensing(selectedOrg.id)}
          />
        )}

        {orgWorkspaceTab === 'interrelations' && (
          <InterrelationsTab
            members={selectedOrgTests}
            companyName={selectedOrg.name}
            companyDepartments={selectedOrg.departmentList}
            selectedDepartment={orgSelectedArea}
            onSelectDepartment={setOrgSelectedArea}
            onManageAreas={() => setShowOrgAreasManager(true)}
          />
        )}

        {showOrgAreasManager && (
          <CompanyAreasManagerModal
            company={selectedOrg}
            tests={selectedOrgTests}
            onClose={() => setShowOrgAreasManager(false)}
            onSaveDepartments={(nextList) => {
              onUpdateCompanyDepartments?.(selectedOrg.id, nextList);
            }}
            onRenameDepartment={(oldName, newName) => {
              const currentList = (selectedOrg.departmentList || [])
                .map((d) => d.trim())
                .filter(Boolean);
              const replaced = currentList.map((d) => (d === oldName ? newName : d));
              if (!replaced.includes(newName)) replaced.push(newName);
              onUpdateCompanyDepartments?.(selectedOrg.id, Array.from(new Set(replaced)));
              const updates = selectedOrgTests
                .filter((t) => ((t.department || 'Geral').trim() || 'Geral') === oldName)
                .map((t) => ({ id: t.id, department: newName }));
              if (updates.length > 0) onUpdateTestsDepartment?.(updates);
              if (orgSelectedArea === oldName) setOrgSelectedArea(newName);
            }}
            onDeleteDepartment={(areaName, moveToArea) => {
              const target = moveToArea.trim() || 'Geral';
              const currentList = (selectedOrg.departmentList || [])
                .map((d) => d.trim())
                .filter(Boolean);
              const nextList = currentList.filter((d) => d !== areaName);
              const updates = selectedOrgTests
                .filter((t) => ((t.department || 'Geral').trim() || 'Geral') === areaName)
                .map((t) => ({ id: t.id, department: target }));
              if (updates.length > 0) {
                onUpdateTestsDepartment?.(updates);
                if (!nextList.includes(target)) nextList.push(target);
              }
              onUpdateCompanyDepartments?.(selectedOrg.id, Array.from(new Set(nextList)));
              if (orgSelectedArea === areaName) setOrgSelectedArea('all');
            }}
            onOpenInterrelationsForArea={(area) => {
              setOrgSelectedArea(area);
              setOrgWorkspaceTab('interrelations');
            }}
          />
        )}

        {orgWorkspaceTab === 'leaders' && (
          <LeadershipDiagnosis members={selectedOrgAnalytics.uniqueDiscMembers} />
        )}

        {orgWorkspaceTab === 'tests' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
                  Testes de {selectedOrg.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedOrgTests.length} avaliação(ões) concluída(s) vinculada(s) a este cadastro
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenQuickLinks(selectedOrg.id)}
                className="px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Enviar Link de Teste</span>
              </button>
            </div>
            {selectedOrgTests.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhum teste concluído para esta conta ainda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                    <tr>
                      <th className="py-3 px-5">Participante</th>
                      <th className="py-3 px-5">Teste</th>
                      <th className="py-3 px-5">Síntese</th>
                      <th className="py-3 px-5">Concluído em</th>
                      <th className="py-3 px-5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedOrgTests.map((rec) => {
                      const isDisc = (rec.testType || 'disc') === 'disc';
                      return (
                        <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-slate-900 dark:text-white">{rec.participantName}</div>
                            <div className="text-[11px] text-slate-400">{rec.participantEmail || '—'}</div>
                          </td>
                          <td className="py-3.5 px-5 font-semibold text-slate-800 dark:text-slate-200">
                            {getOfficialTestDisplayName(rec.testType, rec.testTitle)}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-[11px]">
                            {isDisc ? (
                              <>
                                <span style={{ color: T.D.hex }}>D:{rec.scores.D}%</span>{' '}
                                <span style={{ color: T.I.hex }}>I:{rec.scores.I}%</span>{' '}
                                <span style={{ color: T.S.hex }}>S:{rec.scores.S}%</span>{' '}
                                <span style={{ color: T.C.hex }}>C:{rec.scores.C}%</span>
                              </>
                            ) : (
                              rec.blendKey || '—'
                            )}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-slate-500 whitespace-nowrap">
                            {new Date(rec.completedAt).toLocaleDateString('pt-BR')}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onViewReport(rec)}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                              >
                                <span>Ver Relatório</span>
                                <ExternalLink className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteTest(rec.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {orgWorkspaceTab === 'candidates' && (
          <CandidatesPanel
            candidates={selectedOrgCandidates}
            companyName={selectedOrg.name}
            onViewReport={onViewReport}
            onDeleteRecord={onDeleteTest}
            onPromoteToCollaborator={(rec) =>
              onAddMemberToCompany(selectedOrg.id, { ...rec, audience: 'colaborador' })
            }
            onOpenCandidateLinkGenerator={() => onOpenQuickLinks(selectedOrg.id)}
          />
        )}
      </div>
    );
  }

  // ── VISÃO DETALHADA: PESSOA (TODOS OS TESTES + RELATÓRIOS + TRILHA COMPLETA) ──
  if (mode === 'people' && selectedPerson) {
    const activeDim =
      ALL_DIMENSIONS_ORDER.find((d) => d.id === selectedDimensionId) || ALL_DIMENSIONS_ORDER[0];
    const personAuthUser: AuthUser = {
      id: selectedPerson.id,
      name: selectedPerson.name,
      email: selectedPerson.email,
      role: 'pessoal',
      profissao: selectedPerson.profissao,
      whatsapp: selectedPerson.whatsapp,
    };

    const pSearch = personTestSearch.trim().toLowerCase();
    const filteredPersonTests = selectedPerson.tests.filter((t) => {
      const def = getTestDefinition(t.testType || 'disc');
      const dimId =
        def?.dimensionId ||
        (String(t.testType || '').startsWith('bonus_') ? 'bonus' : 'comportamento');
      if (personDimFilter !== 'all' && dimId !== personDimFilter) return false;
      if (!pSearch) return true;
      const label = getOfficialTestDisplayName(t.testType, t.testTitle).toLowerCase();
      return (
        label.includes(pSearch) ||
        String(t.blendKey || '').toLowerCase().includes(pSearch) ||
        String(t.companyName || '').toLowerCase().includes(pSearch)
      );
    });

    return (
      <div style={{ fontFamily: SANS }} className="space-y-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => selectPerson(null)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar</span>
              </button>
              <div className="min-w-0">
                <h2 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white truncate">
                  {selectedPerson.name}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
                  <span>{selectedPerson.email}</span>
                  {selectedPerson.whatsapp && (
                    <WhatsAppWebLink
                      phone={selectedPerson.whatsapp}
                      contactName={selectedPerson.name}
                    />
                  )}
                  {selectedPerson.profissao && <span>{selectedPerson.profissao}</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-mono">
                {selectedPerson.tests.length} teste(s) concluído(s)
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-mono">
                {selectedPerson.dimensionsCompleted}/6 dimensões
              </span>
            </div>
          </div>

          {/* Seletor das 6 Dimensões (idêntico à trilha do Pessoal) */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            {ALL_DIMENSIONS_ORDER.map((dim) => {
              const active = selectedDimensionId === dim.id;
              const dimCount = selectedPerson.tests.filter((t) => {
                const def = getTestDefinition(t.testType || 'disc');
                return (def?.dimensionId || (String(t.testType || '').startsWith('bonus_') ? 'bonus' : 'comportamento')) === dim.id;
              }).length;
              return (
                <button
                  key={dim.id}
                  type="button"
                  onClick={() => selectPersonDimension(dim.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'text-white shadow-xs border-transparent'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                  style={active ? { backgroundColor: dim.color } : undefined}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#fff' : dim.color }}
                  />
                  <span>{dim.name}</span>
                  <span className="font-mono text-[11px] opacity-85">{dimCount}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lista direta de TODOS os testes concluídos pela pessoa com acesso imediato aos relatórios */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                Todos os Testes e Relatórios de {selectedPerson.name} ({filteredPersonTests.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clique em <strong>Ver Relatório</strong> em qualquer avaliação para abrir o resultado completo (incluindo tentativas anteriores e testes bônus).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={personTestSearch}
                  onChange={(e) => setPersonTestSearch(e.target.value)}
                  placeholder="Filtrar teste..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <select
                value={personDimFilter}
                onChange={(e) => setPersonDimFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="all">Todas as dimensões</option>
                {ALL_DIMENSIONS_ORDER.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredPersonTests.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              {selectedPerson.tests.length === 0
                ? 'Esta pessoa ainda não possui avaliações concluídas.'
                : 'Nenhum teste encontrado para o filtro atual.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                  <tr>
                    <th className="py-3 px-5">Teste</th>
                    <th className="py-3 px-5">Dimensão</th>
                    <th className="py-3 px-5">Origem</th>
                    <th className="py-3 px-5">Síntese / Perfil</th>
                    <th className="py-3 px-5">Concluído em</th>
                    <th className="py-3 px-5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredPersonTests.map((rec) => {
                    const testType = (rec.testType || 'disc').toLowerCase();
                    const def = getTestDefinition(testType);
                    const dimId =
                      def?.dimensionId ||
                      (testType.startsWith('bonus_') ? 'bonus' : 'comportamento');
                    const dim = ALL_DIMENSIONS_ORDER.find((d) => d.id === dimId);
                    const isDisc = testType === 'disc';
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3.5 px-5 font-bold text-slate-900 dark:text-white">
                          {getOfficialTestDisplayName(rec.testType, rec.testTitle)}
                        </td>
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold text-white"
                            style={{ backgroundColor: dim?.color || '#475569' }}
                          >
                            {dim?.name || 'Geral'}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {rec.companyName ? rec.companyName : 'Pessoal'}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-[11px] whitespace-nowrap">
                          {isDisc ? (
                            <>
                              <span style={{ color: T.D.hex }}>D:{rec.scores.D}%</span>{' '}
                              <span style={{ color: T.I.hex }}>I:{rec.scores.I}%</span>{' '}
                              <span style={{ color: T.S.hex }}>S:{rec.scores.S}%</span>{' '}
                              <span style={{ color: T.C.hex }}>C:{rec.scores.C}%</span>
                            </>
                          ) : (
                            <span className="font-sans font-medium text-slate-600 dark:text-slate-300">
                              {rec.blendKey || `${rec.primaryStyle}`}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {new Date(rec.completedAt).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(rec.completedAt).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewReport(rec)}
                              className="px-3 py-1.5 rounded-lg bg-[#F26522] hover:bg-[#d95517] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Ver Relatório</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTest(rec.id)}
                              title="Excluir registro de avaliação"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <ChallengeMap
          currentUser={personAuthUser}
          dimensionId={activeDim.id}
          dimensionName={activeDim.name}
          dimensionColor={activeDim.color}
          dimensionTagline={DIMENSION_TAGLINES[activeDim.id] || ''}
          testsByType={selectedPersonTestsByType}
          allUserTests={selectedPerson.tests}
          onStartTest={() => {}}
          onViewReport={(rec) => onViewReport(rec)}
          onViewBonusReport={(rec) => onViewReport(rec)}
          adminViewMode
        />
      </div>
    );
  }

  // ── BARRA DE FILTRO, BUSCA E ALTERNÂNCIA CARD / LISTA ──
  const modeTitle =
    mode === 'companies'
      ? 'Empresas, Instituições & Recrutadores'
      : mode === 'professionals'
      ? 'Profissionais (Psicólogos, Psicanalistas, Coaches & Autônomos)'
      : 'Pessoas (Contas Individuais & Trilhas)';

  return (
    <div style={{ fontFamily: SANS }} className="space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 style={{ fontFamily: FONT }} className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {modeTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {mode === 'people'
              ? `${peopleList.length} pessoa(s) encontrada(s) · Clique para abrir a trilha completa do usuário`
              : `${orgsForMode.length} cadastro(s) · Clique no card ou na linha para abrir o painel completo`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={mode === 'people' ? 'Buscar pessoa...' : 'Buscar nome, doc ou código...'}
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white w-48 sm:w-56"
            />
          </div>

          {mode === 'companies' && (
            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <option value="all">Todos os Tipos</option>
              <option value="empresa">Empresas</option>
              <option value="instituicao">Instituições / Escolas</option>
              <option value="recrutador">Recrutadores</option>
            </select>
          )}

          {/* Alternância Card / Lista */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
              title="Visualizar em cards"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
              title="Visualizar em lista"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lista</span>
            </button>
          </div>

          {mode !== 'people' && (
            <button
              type="button"
              onClick={() => onOpenNewOrgModal(mode === 'professionals' ? 'profissional' : 'empresa')}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{mode === 'professionals' ? 'Novo Profissional' : 'Nova Empresa'}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── LISTAGEM DE EMPRESAS OU PROFISSIONAIS ── */}
      {mode !== 'people' && (
        orgsForMode.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {mode === 'professionals'
                ? 'Nenhum profissional liberal / autônomo cadastrado ainda.'
                : 'Nenhuma empresa encontrada com esse filtro.'}
            </p>
            <button
              type="button"
              onClick={() => onOpenNewOrgModal(mode === 'professionals' ? 'profissional' : 'empresa')}
              className="px-4 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {mode === 'professionals'
                  ? 'Cadastrar Primeiro Profissional'
                  : 'Cadastrar Nova Empresa'}
              </span>
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {orgsForMode.map((comp) => {
              const kind = getOrganizationKind(comp);
              const badge = orgKindBadge(kind);
              const compTests = tests.filter((t) => t.companyId === comp.id);
              const compPeople = new Set(compTests.map((t) => getCollaboratorCanonicalKey(t))).size;
              const ledger = companyLedgers[comp.id];
              const isCopied = copiedCompanyId === comp.id;

              return (
                <div
                  key={comp.id}
                  onClick={() => {
                    setSelectedOrgId(comp.id);
                    setOrgWorkspaceTab('collaborators');
                  }}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-[#F26522]/70 transition-colors flex flex-col justify-between gap-4 cursor-pointer shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[10px] font-bold ${badge.cls}`}>
                        {badge.icon}
                        <span>{badge.label}</span>
                      </span>
                      <span className="text-[11px] font-bold font-mono text-indigo-600 dark:text-indigo-400">
                        {comp.accessCode}
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      {comp.logoUrl ? (
                        <img
                          src={comp.logoUrl}
                          alt={comp.name}
                          className={`w-12 h-12 object-cover border border-slate-200 dark:border-slate-700 shrink-0 ${
                            kind === 'profissional' ? 'rounded-full' : 'rounded-xl'
                          }`}
                        />
                      ) : (
                        <div
                          className={`w-12 h-12 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-extrabold text-sm flex items-center justify-center shrink-0 ${
                            kind === 'profissional' ? 'rounded-full' : 'rounded-xl'
                          }`}
                        >
                          {(comp.name || 'E').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug truncate">
                          {comp.name}
                        </h4>
                        {comp.specialty && (
                          <div className="text-xs font-semibold text-violet-600 dark:text-violet-400 mt-0.5 truncate">
                            {comp.specialty}
                          </div>
                        )}
                        {comp.responsibleName && (
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                            Resp.: <strong>{comp.responsibleName}</strong>
                            {comp.responsibleRole ? ` · ${comp.responsibleRole}` : ''}
                          </div>
                        )}
                        {(comp.phone || comp.email || comp.city) && (
                          <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            {comp.phone && (
                              <WhatsAppWebLink
                                phone={comp.phone}
                                contactName={comp.responsibleName || comp.name}
                              />
                            )}
                            {comp.email && <span className="truncate">{comp.email}</span>}
                            {(comp.city || comp.state) && (
                              <span className="truncate">
                                {[comp.city, comp.state].filter(Boolean).join('/')}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>{kind === 'profissional' ? 'Clientes / Testes' : 'Colaboradores / Testes'}</span>
                        <strong className="font-mono text-slate-900 dark:text-white">
                          {compPeople} pessoas · {compTests.length} testes
                        </strong>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Plano</span>
                        <strong className="text-emerald-700 dark:text-emerald-400 truncate max-w-[160px]">
                          {ledger?.activePlanName || 'Sem plano ativo'}
                        </strong>
                      </div>
                      {(comp.spreadsheetUrl || comp.driveFolderUrl || comp.motorMode === 'dedicated') && (
                        <div className="flex flex-wrap items-center gap-2 pt-1.5" onClick={(e) => e.stopPropagation()}>
                          {comp.motorMode === 'dedicated' && (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold text-indigo-700 dark:text-indigo-300"
                              title="Utiliza Motor Drive / Apps Script próprio"
                            >
                              <span>Drive Próprio</span>
                            </span>
                          )}
                          {comp.spreadsheetUrl && (
                            <a
                              href={comp.spreadsheetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                              title="Abrir planilha Google Sheets deste cadastro"
                            >
                              <FileSpreadsheet className="w-3 h-3" />
                              <span>Planilha</span>
                            </a>
                          )}
                          {comp.driveFolderUrl && (
                            <a
                              href={comp.driveFolderUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-100"
                              title="Abrir pasta no Google Drive"
                            >
                              <FolderOpen className="w-3 h-3" />
                              <span>Drive</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrgId(comp.id);
                        setOrgWorkspaceTab('collaborators');
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer hover:opacity-90"
                    >
                      Abrir Painel
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyOrgInviteLink(comp)}
                      className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                      title="Copiar Link DISC"
                    >
                      {isCopied ? <CheckCheck className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditOrgModal(comp)}
                      className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                      title="Editar Cadastro"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                  <tr>
                    <th className="py-3 px-5">Nome</th>
                    <th className="py-3 px-5">Tipo</th>
                    <th className="py-3 px-5">Código / Doc</th>
                    <th className="py-3 px-5">Pessoas / Testes</th>
                    <th className="py-3 px-5">Plano</th>
                    <th className="py-3 px-5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {orgsForMode.map((comp) => {
                    const kind = getOrganizationKind(comp);
                    const badge = orgKindBadge(kind);
                    const compTests = tests.filter((t) => t.companyId === comp.id);
                    const compPeople = new Set(compTests.map((t) => getCollaboratorCanonicalKey(t))).size;
                    const ledger = companyLedgers[comp.id];

                    return (
                      <tr
                        key={comp.id}
                        onClick={() => {
                          setSelectedOrgId(comp.id);
                          setOrgWorkspaceTab('collaborators');
                        }}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer"
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-2.5">
                            {comp.logoUrl ? (
                              <img
                                src={comp.logoUrl}
                                alt={comp.name}
                                className={`w-8 h-8 object-cover border border-slate-200 dark:border-slate-700 shrink-0 ${
                                  kind === 'profissional' ? 'rounded-full' : 'rounded-lg'
                                }`}
                              />
                            ) : (
                              <div
                                className={`w-8 h-8 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                  kind === 'profissional' ? 'rounded-full' : 'rounded-lg'
                                }`}
                              >
                                {(comp.name || 'E').slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white truncate">{comp.name}</div>
                              {comp.responsibleName && (
                                <div className="text-[11px] text-slate-500 truncate">
                                  {comp.responsibleName}
                                  {comp.responsibleRole ? ` · ${comp.responsibleRole}` : ''}
                                </div>
                              )}
                              {!comp.responsibleName && comp.specialty && (
                                <div className="text-[11px] text-violet-600 dark:text-violet-400 truncate">{comp.specialty}</div>
                              )}
                              {comp.phone && (
                                <div className="text-[11px] mt-0.5">
                                  <WhatsAppWebLink
                                    phone={comp.phone}
                                    contactName={comp.responsibleName || comp.name}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-bold ${badge.cls}`}>
                            {badge.icon}
                            <span>{ORGANIZATION_KIND_LABELS[kind]}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-slate-600 dark:text-slate-300">
                          <div>{comp.accessCode}</div>
                          {comp.cnpj && <div className="text-[10px] text-slate-400">{comp.cnpj}</div>}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-slate-800 dark:text-slate-200">
                          {compPeople} pessoas · {compTests.length} testes
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-emerald-700 dark:text-emerald-400">
                          {ledger?.activePlanName || 'Sem plano'}
                        </td>
                        <td className="py-3.5 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1.5">
                            {comp.motorMode === 'dedicated' && (
                              <span
                                className="inline-flex items-center px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold"
                                title="Utiliza Motor Drive / Apps Script próprio"
                              >
                                Drive Próprio
                              </span>
                            )}
                            {comp.spreadsheetUrl && (
                              <a
                                href={comp.spreadsheetUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                                title="Abrir Planilha"
                              >
                                <FileSpreadsheet className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {comp.driveFolderUrl && (
                              <a
                                href={comp.driveFolderUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300"
                                title="Abrir Pasta Drive"
                              >
                                <FolderOpen className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrgId(comp.id);
                                setOrgWorkspaceTab('collaborators');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs cursor-pointer"
                            >
                              Abrir
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditOrgModal(comp)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                              title="Editar"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* ── LISTAGEM DE PESSOAS ── */}
      {mode === 'people' && (
        peopleList.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-xs text-slate-500">
            Nenhuma pessoa cadastrada ainda.
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {peopleList.map((p) => (
              <div
                key={p.key}
                onClick={() => selectPerson(p.key, 'comportamento')}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-[#F26522]/70 transition-colors flex flex-col justify-between gap-3 cursor-pointer shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {p.avatarUrl ? (
                        <img
                          src={p.avatarUrl}
                          alt={p.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#F26522] font-extrabold text-xs flex items-center justify-center shrink-0">
                          {(p.name || 'P').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                          {p.name}
                        </h4>
                        {p.profissao && (
                          <div className="text-[11px] font-semibold text-slate-500 truncate">{p.profissao}</div>
                        )}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${
                        p.status === 'blocked'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      }`}
                    >
                      {p.status === 'blocked' ? 'Bloqueado' : 'Ativo'}
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3 h-3 shrink-0" />
                      <span className="truncate">{p.email}</span>
                    </div>
                    {p.whatsapp && (
                      <div className="flex items-center gap-1.5">
                        <WhatsAppWebLink phone={p.whatsapp} contactName={p.name} />
                      </div>
                    )}
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                    {p.tests.length} testes · {p.dimensionsCompleted}/6 dim.
                  </span>
                  <span className="font-bold text-[#F26522]">Ver Trilha →</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                  <tr>
                    <th className="py-3 px-5">Pessoa</th>
                    <th className="py-3 px-5">Contato</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5">Progresso na Trilha</th>
                    <th className="py-3 px-5 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {peopleList.map((p) => (
                    <tr
                      key={p.key}
                      onClick={() => selectPerson(p.key, 'comportamento')}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          {p.avatarUrl ? (
                            <img
                              src={p.avatarUrl}
                              alt={p.name}
                              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#F26522] font-bold text-[10px] flex items-center justify-center shrink-0">
                              {(p.name || 'P').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">{p.name}</div>
                            {p.profissao && <div className="text-[11px] text-slate-400 truncate">{p.profissao}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                        <div>{p.email}</div>
                        {p.whatsapp && (
                          <div className="text-[11px] mt-0.5">
                            <WhatsAppWebLink phone={p.whatsapp} contactName={p.name} />
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            p.status === 'blocked'
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                          }`}
                        >
                          {p.status === 'blocked' ? 'Bloqueado' : 'Ativo'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-slate-800 dark:text-slate-200">
                        {p.tests.length} testes · {p.dimensionsCompleted}/6 dimensões
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectPerson(p.key, 'comportamento');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Ver Trilha
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
};
