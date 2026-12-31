import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Crown,
  ExternalLink,
  LayoutGrid,
  Link2,
  List,
  Mail,
  Phone,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, SANS, T } from '../../data/discData';
import { getOfficialTestDisplayName } from '../../modules/tests/registry';
import {
  classificarInterrelacao,
  INTERRELATION_CATEGORIES,
} from '../../modules/interrelations/interrelationsLogic';
import { WhatsAppWebLink } from '../ui/WhatsAppWebLink';

interface CandidatesPanelProps {
  candidates: CompletedTestRecord[];
  teamMembers?: CompletedTestRecord[];
  companyName: string;
  onViewReport: (record: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
  onDeleteRecord: (recordId: string) => void;
  onPromoteToCollaborator?: (record: CompletedTestRecord) => void;
  onOpenCandidateLinkGenerator?: () => void;
}

export const CandidatesPanel: React.FC<CandidatesPanelProps> = ({
  candidates,
  teamMembers = [],
  companyName,
  onViewReport,
  onDeleteRecord,
  onPromoteToCollaborator,
  onOpenCandidateLinkGenerator,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState<string>('all');
  const [matchLeaderId, setMatchLeaderId] = useState<string>('');
  const [matchArea, setMatchArea] = useState<string>('all');
  const [sortByMatch, setSortByMatch] = useState<boolean>(false);

  const discTeamMembers = useMemo(
    () =>
      teamMembers.filter(
        (m) => (m.testType || 'disc').toLowerCase() === 'disc' && m.primaryStyle && m.scores
      ),
    [teamMembers]
  );

  const teamAreas = useMemo(() => {
    const s = new Set<string>();
    discTeamMembers.forEach((m) => {
      const dept = (m.department || 'Geral').trim() || 'Geral';
      s.add(dept);
    });
    return Array.from(s).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [discTeamMembers]);

  const referenceTeam = useMemo(() => {
    if (matchArea === 'all') return discTeamMembers;
    return discTeamMembers.filter(
      (m) => ((m.department || 'Geral').trim() || 'Geral') === matchArea
    );
  }, [discTeamMembers, matchArea]);

  const selectedLeader = useMemo(
    () => discTeamMembers.find((m) => m.id === matchLeaderId) || null,
    [discTeamMembers, matchLeaderId]
  );

  const computeMatch = (rec: CompletedTestRecord) => {
    const isDisc = (rec.testType || 'disc').toLowerCase() === 'disc' && rec.primaryStyle && rec.scores;
    if (!isDisc || discTeamMembers.length === 0) return null;

    const leaderRel = selectedLeader ? classificarInterrelacao(selectedLeader, rec) : null;
    const teamRels = referenceTeam.map((m) => classificarInterrelacao(m, rec));
    const avgSynergy =
      teamRels.length > 0
        ? Math.round(teamRels.reduce((acc, r) => acc + r.synergyScore, 0) / teamRels.length)
        : null;

    const styleCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
    referenceTeam.forEach((m) => {
      if (m.primaryStyle) styleCounts[m.primaryStyle] += 1;
    });
    const fillsGap = referenceTeam.length >= 2 && styleCounts[rec.primaryStyle] === 0;
    const score = leaderRel ? leaderRel.synergyScore : avgSynergy ?? 0;

    return { leaderRel, avgSynergy, fillsGap, score };
  };

  const uniqueJobs = useMemo(() => {
    const set = new Set<string>();
    candidates.forEach((c) => {
      const jt = (c.jobTitle || c.participantRole || '').trim();
      if (jt && jt !== 'Geral') set.add(jt);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [candidates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates
      .filter((c) => {
        if (jobFilter !== 'all') {
          const jt = (c.jobTitle || c.participantRole || '').trim();
          if (jt !== jobFilter) return false;
        }
        if (!q) return true;
        return (
          c.participantName.toLowerCase().includes(q) ||
          (c.participantEmail || '').toLowerCase().includes(q) ||
          (c.jobTitle || '').toLowerCase().includes(q) ||
          (c.participantRole || '').toLowerCase().includes(q) ||
          getOfficialTestDisplayName(c.testType, c.testTitle).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortByMatch && discTeamMembers.length > 0) {
          const ma = computeMatch(a)?.score ?? -1;
          const mb = computeMatch(b)?.score ?? -1;
          if (mb !== ma) return mb - ma;
        }
        return b.completedAt.localeCompare(a.completedAt);
      });
  }, [candidates, search, jobFilter, sortByMatch, discTeamMembers, matchLeaderId, matchArea]);

  const uniqueCandidatesCount = useMemo(() => {
    const keys = new Set(
      candidates.map((c) => (c.participantEmail || c.participantId || c.participantName).toLowerCase().trim())
    );
    return keys.size;
  }, [candidates]);

  const discCount = useMemo(
    () => candidates.filter((c) => (c.testType || 'disc').toLowerCase() === 'disc').length,
    [candidates]
  );

  return (
    <div style={{ fontFamily: SANS }} className="space-y-5">
      {/* KPIs de Candidatos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase mb-1.5">
            <span>Candidatos</span>
            <UserPlus className="w-4 h-4 text-sky-500" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {uniqueCandidatesCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            em processo seletivo
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase mb-1.5">
            <span>Testes</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {candidates.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            avaliações de candidatos
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase mb-1.5">
            <span>Vagas / Cargos</span>
            <Briefcase className="w-4 h-4 text-[#F26522]" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {uniqueJobs.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            posições avaliadas
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase mb-1.5">
            <span>Perfil DISC</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {discCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            mapeamentos DISC concluídos
          </div>
        </div>
      </div>

      {/* Barra de Busca, Filtro de Vaga e Card/Lista */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
            Candidatos — {companyName}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Testes feitos por candidatos a vaga de emprego ficam separados dos colaboradores ativos da equipe.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar candidato ou vaga..."
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white w-48 sm:w-56"
            />
          </div>

          {uniqueJobs.length > 0 && (
            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="all">Todas as vagas</option>
              {uniqueJobs.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-400'
              }`}
              title="Visualizar em Cards"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-400'
              }`}
              title="Visualizar em Lista"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {onOpenCandidateLinkGenerator && (
            <button
              type="button"
              onClick={onOpenCandidateLinkGenerator}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Gerar Link de Candidato</span>
            </button>
          )}
        </div>
      </div>

      {/* Barra de Match com Líder / Time */}
      {discTeamMembers.length > 0 && (
        <div className="bg-indigo-50/70 dark:bg-indigo-950/30 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-indigo-900 dark:text-indigo-200">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Match DISC com a Equipe:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <select
                value={matchLeaderId}
                onChange={(e) => setMatchLeaderId(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <option value="">Média com o Time</option>
                {discTeamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    Líder: {m.participantName} ({m.primaryStyle})
                  </option>
                ))}
              </select>
            </div>
            {teamAreas.length > 0 && (
              <select
                value={matchArea}
                onChange={(e) => setMatchArea(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <option value="all">Toda a Empresa ({discTeamMembers.length})</option>
                {teamAreas.map((a) => (
                  <option key={a} value={a}>
                    Área: {a}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setSortByMatch((p) => !p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                sortByMatch
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
              }`}
            >
              {sortByMatch ? 'Ordenado por Maior Fit ✓' : 'Ordenar por Fit'}
            </button>
          </div>
        </div>
      )}

      {/* Estado Vazio */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto">
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white">
              Nenhum teste de candidato encontrado
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Ao gerar um link de teste, selecione a opção <strong>&ldquo;Candidato (Vaga de Emprego)&rdquo;</strong>. Todos os resultados concluídos aparecerão automaticamente aqui, separados dos seus colaboradores.
            </p>
          </div>
          {onOpenCandidateLinkGenerator && (
            <button
              type="button"
              onClick={onOpenCandidateLinkGenerator}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Ir para Links e Gerar para Candidato</span>
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((rec) => {
            const isDisc = (rec.testType || 'disc').toLowerCase() === 'disc';
            const initials = (rec.participantName || 'C')
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() || '')
              .join('');
            return (
              <div
                key={rec.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-sky-400/70 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    {rec.avatarUrl ? (
                      <img
                        src={rec.avatarUrl}
                        alt={rec.participantName}
                        className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-extrabold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {rec.participantName}
                      </div>
                      <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1 mt-0.5">
                        <Briefcase className="w-3 h-3 shrink-0" />
                        <span className="truncate">{rec.jobTitle || rec.participantRole || 'Candidato à vaga'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {rec.participantEmail && (
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3 h-3 shrink-0" />
                        <span className="truncate">{rec.participantEmail}</span>
                      </div>
                    )}
                    {rec.participantWhatsapp && (
                      <div className="flex items-center gap-1.5">
                        <WhatsAppWebLink
                          phone={rec.participantWhatsapp}
                          contactName={rec.participantName}
                          message={`Olá ${rec.participantName}, tudo bem? Sobre o processo seletivo${rec.jobTitle ? ` para a vaga de ${rec.jobTitle}` : ''} na ${companyName}:`}
                        />
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {getOfficialTestDisplayName(rec.testType, rec.testTitle)}
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      {isDisc ? (
                        <span className="font-mono font-bold">
                          <span style={{ color: T.D.hex }}>D:{rec.scores?.D ?? 0}%</span>{' '}
                          <span style={{ color: T.I.hex }}>I:{rec.scores?.I ?? 0}%</span>{' '}
                          <span style={{ color: T.S.hex }}>S:{rec.scores?.S ?? 0}%</span>{' '}
                          <span style={{ color: T.C.hex }}>C:{rec.scores?.C ?? 0}%</span>
                        </span>
                      ) : (
                        <span className="font-mono text-slate-500">{rec.blendKey || 'Concluído'}</span>
                      )}
                      <span className="font-mono text-slate-400">
                        {new Date(rec.completedAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>

                  {(() => {
                    const match = computeMatch(rec);
                    if (!match) return null;
                    const catMeta = match.leaderRel
                      ? INTERRELATION_CATEGORIES[match.leaderRel.category]
                      : null;
                    return (
                      <div className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/60 flex items-center justify-between gap-2 text-[11px]">
                        <div className="min-w-0">
                          {match.leaderRel && catMeta ? (
                            <span className="font-bold text-slate-800 dark:text-slate-100">
                              Líder: <span style={{ color: catMeta.colorHex }}>{catMeta.label}</span> ({match.leaderRel.synergyScore}%)
                            </span>
                          ) : (
                            <span className="font-bold text-slate-800 dark:text-slate-100">
                              Sinergia média: <span className="text-indigo-600 dark:text-indigo-400">{match.avgSynergy}%</span>
                            </span>
                          )}
                        </div>
                        {match.fillsGap && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[9px] font-bold">
                            Preenche lacuna {rec.primaryStyle}
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onViewReport(rec)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Ver Relatório</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  {onPromoteToCollaborator && (
                    <button
                      type="button"
                      onClick={() => onPromoteToCollaborator(rec)}
                      className="px-2.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      title="Contratar / Mover para Colaboradores"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Efetivar</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title="Excluir teste"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
                  <th className="py-3 px-5">Candidato</th>
                  <th className="py-3 px-5">Vaga / Cargo</th>
                  <th className="py-3 px-5">Teste</th>
                  <th className="py-3 px-5">Síntese</th>
                  <th className="py-3 px-5">Match</th>
                  <th className="py-3 px-5">Data</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((rec) => {
                  const isDisc = (rec.testType || 'disc').toLowerCase() === 'disc';
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2.5">
                          {rec.avatarUrl ? (
                            <img
                              src={rec.avatarUrl}
                              alt={rec.participantName}
                              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[11px] font-bold flex items-center justify-center shrink-0">
                              {(rec.participantName || 'C')[0]?.toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              {rec.participantName}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {rec.participantEmail || '—'}
                            </div>
                            {rec.participantWhatsapp && (
                              <div className="text-[11px] mt-0.5">
                                <WhatsAppWebLink
                                  phone={rec.participantWhatsapp}
                                  contactName={rec.participantName}
                                  message={`Olá ${rec.participantName}, tudo bem? Sobre o processo seletivo${rec.jobTitle ? ` para a vaga de ${rec.jobTitle}` : ''} na ${companyName}:`}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-5 font-semibold text-sky-700 dark:text-sky-300">
                        {rec.jobTitle || rec.participantRole || '—'}
                      </td>
                      <td className="py-3 px-5 font-semibold text-slate-800 dark:text-slate-200">
                        {getOfficialTestDisplayName(rec.testType, rec.testTitle)}
                      </td>
                      <td className="py-3 px-5 font-mono text-[11px]">
                        {isDisc ? (
                          <>
                            <span style={{ color: T.D.hex }}>D:{rec.scores?.D ?? 0}%</span>{' '}
                            <span style={{ color: T.I.hex }}>I:{rec.scores?.I ?? 0}%</span>{' '}
                            <span style={{ color: T.S.hex }}>S:{rec.scores?.S ?? 0}%</span>{' '}
                            <span style={{ color: T.C.hex }}>C:{rec.scores?.C ?? 0}%</span>
                          </>
                        ) : (
                          rec.blendKey || '—'
                        )}
                      </td>
                      <td className="py-3 px-5 whitespace-nowrap">
                        {(() => {
                          const match = computeMatch(rec);
                          if (!match) return <span className="text-slate-400">—</span>;
                          const catMeta = match.leaderRel
                            ? INTERRELATION_CATEGORIES[match.leaderRel.category]
                            : null;
                          return (
                            <div className="flex flex-col gap-0.5">
                              {match.leaderRel && catMeta ? (
                                <span className="text-[11px] font-bold">
                                  <span style={{ color: catMeta.colorHex }}>{catMeta.label}</span>{' '}
                                  <span className="font-mono text-slate-600 dark:text-slate-300">
                                    ({match.leaderRel.synergyScore}%)
                                  </span>
                                </span>
                              ) : (
                                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                                  {match.avgSynergy}%
                                </span>
                              )}
                              {match.fillsGap && (
                                <span className="inline-block w-fit px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[9px] font-bold">
                                  Lacuna {rec.primaryStyle}
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="py-3 px-5 font-mono text-slate-500 whitespace-nowrap">
                        {new Date(rec.completedAt).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewReport(rec)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Relatório</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                          {onPromoteToCollaborator && (
                            <button
                              type="button"
                              onClick={() => onPromoteToCollaborator(rec)}
                              className="px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                              title="Efetivar como Colaborador"
                            >
                              Efetivar
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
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
        </div>
      )}
    </div>
  );
};
