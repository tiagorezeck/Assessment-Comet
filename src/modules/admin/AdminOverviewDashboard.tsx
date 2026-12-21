import React, { useMemo } from 'react';
import {
  Briefcase,
  Building2,
  CreditCard,
  FileCheck2,
  Layers,
  Link2,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  Company,
  CompletedTestRecord,
  ContractRecord,
  getOrganizationKind,
  InviteLink,
  InvoiceRecord,
  ManagedUserRecord,
} from '../../types/auth';
import { ALL_DIMENSIONS_ORDER, AVAILABLE_TESTS, CORE_TESTS, getTestDefinition } from '../tests/registry';
import { getCollaboratorCanonicalKey } from '../interrelations/multiTestEnricher';
import { FONT, SANS } from '../../data/discData';

interface AdminOverviewDashboardProps {
  companies: Company[];
  tests: CompletedTestRecord[];
  managedUsers: ManagedUserRecord[];
  inviteLinks: InviteLink[];
  contracts: ContractRecord[];
  invoices: InvoiceRecord[];
  companyLedgers: Record<string, { activePlanName?: string } | undefined>;
  onNavigate: (
    section:
      | 'companies'
      | 'professionals'
      | 'people'
      | 'tests'
      | 'quickLinks'
      | 'standaloneLinks'
      | 'financial'
      | 'users'
      | 'settings'
  ) => void;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export const AdminOverviewDashboard: React.FC<AdminOverviewDashboardProps> = ({
  companies,
  tests,
  managedUsers,
  inviteLinks,
  contracts,
  invoices,
  companyLedgers,
  onNavigate,
}) => {
  const stats = useMemo(() => {
    const companiesOnly = companies.filter((c) => {
      const k = getOrganizationKind(c);
      return k === 'empresa' || k === 'instituicao';
    });
    const recruiters = companies.filter((c) => getOrganizationKind(c) === 'recrutador');
    const professionals = companies.filter((c) => getOrganizationKind(c) === 'profissional');

    const companyIdsSet = new Set(companiesOnly.map((c) => c.id));
    const recruiterIdsSet = new Set(recruiters.map((c) => c.id));
    const professionalIdsSet = new Set(professionals.map((c) => c.id));

    const personalUsers = managedUsers.filter((u) => u.role === 'pessoal');
    const personalTestParticipants = new Set(
      tests.filter((t) => !t.companyId).map((t) => getCollaboratorCanonicalKey(t))
    );
    const personalKeys = new Set<string>();
    personalUsers.forEach((u) => personalKeys.add((u.email || u.id).toLowerCase()));
    personalTestParticipants.forEach((k) => personalKeys.add(k));

    const companyCollaborators = new Set(
      tests
        .filter((t) => t.companyId && companyIdsSet.has(t.companyId))
        .map((t) => getCollaboratorCanonicalKey(t))
    ).size;
    const recruiterCandidates = new Set(
      tests
        .filter((t) => t.companyId && recruiterIdsSet.has(t.companyId))
        .map((t) => getCollaboratorCanonicalKey(t))
    ).size;
    const professionalClients = new Set(
      tests
        .filter((t) => t.companyId && professionalIdsSet.has(t.companyId))
        .map((t) => getCollaboratorCanonicalKey(t))
    ).size;

    const totalUsersTracked =
      personalKeys.size +
      companiesOnly.length +
      companyCollaborators +
      recruiters.length +
      recruiterCandidates +
      professionals.length +
      professionalClients;

    // Testes por área (dimensão)
    const testsByDimension: Record<string, number> = {};
    ALL_DIMENSIONS_ORDER.forEach((d) => {
      testsByDimension[d.id] = 0;
    });
    tests.forEach((t) => {
      const def = getTestDefinition(t.testType || 'disc');
      const dimId = def?.dimensionId || (String(t.testType || '').startsWith('bonus_') ? 'bonus' : 'comportamento');
      testsByDimension[dimId] = (testsByDimension[dimId] || 0) + 1;
    });

    const dimensionBreakdown = ALL_DIMENSIONS_ORDER.map((d) => ({
      ...d,
      count: testsByDimension[d.id] || 0,
      percent: tests.length > 0 ? Math.round(((testsByDimension[d.id] || 0) / tests.length) * 100) : 0,
    }));

    // Financeiro geral e por área
    const paidInvoices = invoices.filter((i) => i.status === 'pago');
    const pendingInvoices = invoices.filter((i) => i.status === 'pendente');
    const overdueInvoices = invoices.filter((i) => i.status === 'em_debito');

    const paidFromInvoices = paidInvoices.reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const pendingTotal = pendingInvoices.reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const overdueTotal = overdueInvoices.reduce((s, i) => s + (Number(i.amount) || 0), 0);

    const paidStandaloneLinks = inviteLinks.filter(
      (l) => l.type === 'admin_free' && l.paymentMode === 'paid' && (Number(l.amountPaid) || 0) > 0
    );
    const freeStandaloneLinks = inviteLinks.filter(
      (l) => l.type === 'admin_free' && l.paymentMode !== 'paid'
    );
    const standaloneRevenue = paidStandaloneLinks.reduce(
      (s, l) => s + (Number(l.amountPaid) || 0) * Math.max(1, l.usedCount || 1),
      0
    );

    const activeContractsTotal = contracts
      .filter((c) => c.status === 'ativo' || c.status === 'renovacao')
      .reduce((s, c) => s + (Number(c.value) || 0), 0);

    // Financeiro por área (Empresas, Profissionais, Recrutadores, Pessoal, Links Avulsos)
    const finByArea = {
      empresas: 0,
      profissionais: 0,
      recrutadores: 0,
      pessoal: 0,
      linksAvulsos: standaloneRevenue,
    };

    paidInvoices.forEach((inv) => {
      const amt = Number(inv.amount) || 0;
      if (inv.clientType === 'pessoal') {
        finByArea.pessoal += amt;
      } else if (professionalIdsSet.has(inv.clientId)) {
        finByArea.profissionais += amt;
      } else if (recruiterIdsSet.has(inv.clientId)) {
        finByArea.recrutadores += amt;
      } else {
        finByArea.empresas += amt;
      }
    });

    const totalReceived = paidFromInvoices + standaloneRevenue;
    const totalProjected = totalReceived + pendingTotal + overdueTotal;
    const activePlansCount = companies.filter((c) => Boolean(companyLedgers[c.id]?.activePlanName)).length;
    const totalLinkUses = inviteLinks.reduce((s, l) => s + (l.usedCount || 0), 0);

    return {
      personalCount: personalKeys.size,
      personalAccountsCount: personalUsers.length,
      companiesCount: companiesOnly.length,
      companyCollaborators,
      recruitersCount: recruiters.length,
      recruiterCandidates,
      professionalsCount: professionals.length,
      professionalClients,
      totalUsersTracked,
      dimensionBreakdown,
      totalReceived,
      paidFromInvoices,
      pendingTotal,
      overdueTotal,
      standaloneRevenue,
      activeContractsTotal,
      totalProjected,
      overdueCount: overdueInvoices.length,
      pendingCount: pendingInvoices.length,
      activePlansCount,
      paidStandaloneCount: paidStandaloneLinks.length,
      freeStandaloneCount: freeStandaloneLinks.length,
      totalLinkUses,
      finAreas: [
        {
          id: 'empresas',
          label: 'Empresas & Instituições',
          value: finByArea.empresas,
          color: '#059669',
          detail: `${companiesOnly.length} org. · ${companyCollaborators} colaboradores`,
        },
        {
          id: 'profissionais',
          label: 'Profissionais (Psic. / Coaches / Autônomos)',
          value: finByArea.profissionais,
          color: '#7C3AED',
          detail: `${professionals.length} prof. · ${professionalClients} clientes`,
        },
        {
          id: 'recrutadores',
          label: 'Recrutadores',
          value: finByArea.recrutadores,
          color: '#0284C7',
          detail: `${recruiters.length} recr. · ${recruiterCandidates} candidatos`,
        },
        {
          id: 'pessoal',
          label: 'Pessoal (Pacotes & Contratos)',
          value: finByArea.pessoal,
          color: '#F26522',
          detail: `${personalKeys.size} pessoa(s) na base`,
        },
        {
          id: 'linksAvulsos',
          label: 'Links Avulsos Pagos (Admin)',
          value: finByArea.linksAvulsos,
          color: '#D97706',
          detail: `${paidStandaloneLinks.length} link(s) pagos · ${freeStandaloneLinks.length} gratuitos`,
        },
      ],
    };
  }, [companies, tests, managedUsers, inviteLinks, contracts, invoices, companyLedgers]);

  const maxDimCount = Math.max(1, ...stats.dimensionBreakdown.map((d) => d.count));
  const finBase = Math.max(1, stats.totalReceived);

  return (
    <div style={{ fontFamily: SANS }} className="space-y-6">
      {/* BLOCO 1: USUÁRIOS POR SEGMENTO */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 style={{ fontFamily: FONT }} className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Usuários por Área &amp; Perfil
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stats.totalUsersTracked} registros consolidados entre contas, organizações e participantes avaliados
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('users')}
            className="text-xs font-bold text-[#F26522] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Gerenciar Usuários</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('people')}
            className="text-left bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-[#F26522]/60 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Pessoal</span>
              <span className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#F26522] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {stats.personalCount}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {stats.personalAccountsCount} conta(s) direta(s) · Ver trilha individual
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('companies')}
            className="text-left bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Empresas &amp; Instituições</span>
              <span className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </span>
            </div>
            <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {stats.companiesCount}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {stats.companyCollaborators} colaborador(es) vinculado(s)
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('companies')}
            className="text-left bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Recrutadores</span>
              <span className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
            </div>
            <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {stats.recruitersCount}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {stats.recruiterCandidates} candidato(s) avaliado(s)
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('professionals')}
            className="text-left bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-violet-500/60 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Profissionais</span>
              <span className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <Stethoscope className="w-4 h-4" />
              </span>
            </div>
            <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              {stats.professionalsCount}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Psicólogos, psicanalistas, coaches · {stats.professionalClients} cliente(s)
            </div>
          </button>
        </div>
      </section>

      {/* BLOCO 2: TESTES POR ÁREA + FINANCEIRO TOTAL */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Testes Realizados por Área */}
        <section className="xl:col-span-6 bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 style={{ fontFamily: FONT }} className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Testes Realizados por Área</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total geral: <strong className="font-mono text-slate-900 dark:text-white">{tests.length}</strong> avaliações concluídas ({CORE_TESTS.length} core + {AVAILABLE_TESTS.length - CORE_TESTS.length} Bônus)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tests')}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              Ver Todos
            </button>
          </div>

          <div className="space-y-3">
            {stats.dimensionBreakdown.map((dim) => (
              <div key={dim.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: dim.color }}
                    />
                    <span>{dim.name}</span>
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    {dim.count} <span className="text-slate-400 font-normal">({dim.percent}%)</span>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(dim.count > 0 ? 4 : 0, Math.round((dim.count / maxDimCount) * 100))}%`,
                      backgroundColor: dim.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Financeiro por Área & Total */}
        <section className="xl:col-span-6 bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 style={{ fontFamily: FONT }} className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Financeiro por Área e Total</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Receita recebida, contratos ativos, pendências e links avulsos pagos
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('financial')}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              Abrir Financeiro
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60">
              <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Recebido</span>
              </div>
              <div className="font-mono tabular-nums font-extrabold text-sm text-emerald-900 dark:text-emerald-200 mt-1">
                {formatBRL(stats.totalReceived)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/60">
              <div className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                <span>Contratos</span>
              </div>
              <div className="font-mono tabular-nums font-extrabold text-sm text-indigo-900 dark:text-indigo-200 mt-1">
                {formatBRL(stats.activeContractsTotal)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60">
              <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Pendente ({stats.pendingCount})</span>
              </div>
              <div className="font-mono tabular-nums font-extrabold text-sm text-amber-900 dark:text-amber-200 mt-1">
                {formatBRL(stats.pendingTotal)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60">
              <div className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-400 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                <span>Débito ({stats.overdueCount})</span>
              </div>
              <div className="font-mono tabular-nums font-extrabold text-sm text-rose-900 dark:text-rose-200 mt-1">
                {formatBRL(stats.overdueTotal)}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {stats.finAreas.map((area) => {
              const pct = stats.totalReceived > 0 ? Math.round((area.value / finBase) * 100) : 0;
              return (
                <div key={area.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{area.label}</span>
                      <span className="text-[10px] text-slate-400 ml-2">{area.detail}</span>
                    </div>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                      {formatBRL(area.value)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${area.value > 0 ? Math.max(4, pct) : 0}%`,
                        backgroundColor: area.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* BLOCO 3: INDICADORES OPERACIONAIS & ATALHOS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Catálogo Ativo</span>
            <Layers className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {AVAILABLE_TESTS.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {CORE_TESTS.length} core + {AVAILABLE_TESTS.length - CORE_TESTS.length} módulos Bônus
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('standaloneLinks')}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover:border-[#F26522]/50 transition-colors cursor-pointer space-y-1"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Links Avulsos</span>
            <CreditCard className="w-4 h-4 text-[#F26522]" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.paidStandaloneCount + stats.freeStandaloneCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {stats.freeStandaloneCount} gratuitos · {stats.paidStandaloneCount} pagos
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quickLinks')}
          className="text-left bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 transition-colors cursor-pointer space-y-1"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Usos de Links</span>
            <Link2 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.totalLinkUses}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {inviteLinks.length} link(s) gerados na base
          </div>
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Planos Ativos</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {stats.activePlansCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            de {companies.length} organização(ões) cadastrada(s)
          </div>
        </div>
      </div>
    </div>
  );
};
