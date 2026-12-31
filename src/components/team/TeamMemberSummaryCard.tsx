import React, { useId, useMemo } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';
import { PROFILES, SANS, T } from '../../data/discData';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { calculateUserValuesAndRisks } from '../../data/discValuesData';
import { resolveDiscProfileCode } from '../../utils/scoring';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Star,
  User,
  X,
} from 'lucide-react';

interface TeamMemberSummaryCardProps {
  member: CompletedTestRecord;
  companyName?: string;
  onClose: () => void;
  onOpenReport?: (member: CompletedTestRecord) => void;
}

const DISC_BAR_META: Array<{
  key: DiscStyle;
  color: string;
  soft: string;
}> = [
  { key: 'D', color: '#EF4444', soft: '#FEE2E2' },
  { key: 'I', color: '#F59E0B', soft: '#FEF3C7' },
  { key: 'S', color: '#22C55E', soft: '#DCFCE7' },
  { key: 'C', color: '#2563EB', soft: '#DBEAFE' },
];

function computeAgeFromBirthDate(birthDate?: string): number | null {
  if (!birthDate) return null;
  const raw = birthDate.trim();
  let year: number;
  let month: number;
  let day: number;

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const br = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else if (br) {
    day = Number(br[1]);
    month = Number(br[2]);
    year = Number(br[3]);
  } else {
    return null;
  }

  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const today = new Date();
  let age = today.getFullYear() - year;
  const mDiff = today.getMonth() + 1 - month;
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const DiscMidlineChart: React.FC<{ scores: Scores }> = ({ scores }) => {
  const uid = useId().replace(/:/g, '');
  const clampPct = (v: number) => Math.max(0, Math.min(100, Math.round(v || 0)));

  const width = 256;
  const height = 139;
  const topY = 18;
  const bottomY = 104;
  const plotH = bottomY - topY;
  const midY = topY + plotH / 2;
  const axisX = 26;
  const endX = 248;
  const barW = 34;
  const colXs = [58, 112, 166, 220];

  const yFor = (val: number) => topY + ((100 - val) / 100) * plotH;

  const items = DISC_BAR_META.map((meta, idx) => {
    const val = clampPct(scores[meta.key]);
    const cx = colXs[idx];
    const py = yFor(val);
    return { ...meta, val, cx, py };
  });

  const polylinePoints = items.map((it) => `${it.cx},${it.py}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-[214px] sm:w-[240px] h-auto shrink-0 overflow-visible"
      aria-label={`Gráfico DISC: ${items.map((it) => `${it.key} ${it.val}%`).join(', ')}`}
    >
      <defs>
        {items.map((it) => {
          const isUp = it.val >= 50;
          return (
            <linearGradient
              key={it.key}
              id={`${uid}-grad-${it.key}`}
              x1="0%"
              y1={isUp ? '0%' : '100%'}
              x2="0%"
              y2={isUp ? '100%' : '0%'}
            >
              <stop offset="0%" stopColor={it.color} stopOpacity="0.92" />
              <stop offset="100%" stopColor={it.color} stopOpacity="0.14" />
            </linearGradient>
          );
        })}
      </defs>

      {/* Y Axis Line */}
      <line
        x1={axisX}
        y1={topY - 4}
        x2={axisX}
        y2={bottomY + 4}
        className="stroke-slate-300 dark:stroke-slate-600"
        strokeWidth={1.6}
      />

      {/* Y Axis Ticks */}
      <text
        x={axisX - 6}
        y={topY + 4}
        textAnchor="end"
        className="fill-slate-400 dark:fill-slate-400 text-[9.5px] font-bold font-mono"
      >
        100
      </text>
      <text
        x={axisX - 6}
        y={midY + 3.5}
        textAnchor="end"
        className="fill-slate-400 dark:fill-slate-400 text-[9.5px] font-bold font-mono"
      >
        50
      </text>
      <text
        x={axisX - 6}
        y={bottomY + 3}
        textAnchor="end"
        className="fill-slate-400 dark:fill-slate-400 text-[9.5px] font-bold font-mono"
      >
        0
      </text>

      {/* Background Tracks (0–100) */}
      {items.map((it) => (
        <rect
          key={`track-${it.key}`}
          x={it.cx - barW / 2}
          y={topY}
          width={barW}
          height={plotH}
          rx={5}
          className="fill-slate-100/90 dark:fill-slate-800/60"
        />
      ))}

      {/* Gradient Midline Bars */}
      {items.map((it) => {
        const isUp = it.val >= 50;
        const barY = isUp ? it.py : midY;
        const barH = Math.max(2, Math.abs(it.py - midY));
        return (
          <rect
            key={`bar-${it.key}`}
            x={it.cx - barW / 2}
            y={barY}
            width={barW}
            height={barH}
            rx={4}
            fill={`url(#${uid}-grad-${it.key})`}
          />
        );
      })}

      {/* Horizontal 50% Midline */}
      <line
        x1={axisX}
        y1={midY}
        x2={endX}
        y2={midY}
        className="stroke-slate-400/80 dark:stroke-slate-500"
        strokeWidth={1.5}
      />

      {/* Connected Line */}
      <polyline
        points={polylinePoints}
        fill="none"
        className="stroke-slate-700 dark:stroke-slate-200"
        strokeWidth={2.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Nodes + Value Labels */}
      {items.map((it) => {
        const isUp = it.val >= 50;
        const labelY =
          isUp || it.val <= 12
            ? Math.max(10, it.py - 10)
            : Math.min(bottomY + 6, it.py + 16);
        return (
          <g key={`node-${it.key}`}>
            <circle
              cx={it.cx}
              cy={it.py}
              r={5}
              className="fill-white stroke-slate-700 dark:fill-[#0B1F42] dark:stroke-slate-100"
              strokeWidth={2.4}
            />
            <text
              x={it.cx}
              y={labelY}
              textAnchor="middle"
              className="fill-slate-900 dark:fill-white text-[10.5px] font-black font-mono"
            >
              {it.val}%
            </text>
          </g>
        );
      })}

      {/* Bottom Colored Circle Badges (D / I / S / C) */}
      {items.map((it) => (
        <g key={`badge-${it.key}`}>
          <circle cx={it.cx} cy={124} r={10.5} fill={it.color} />
          <text
            x={it.cx}
            y={128}
            textAnchor="middle"
            className="fill-white text-[10.5px] font-black"
          >
            {it.key}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const TeamMemberSummaryCard: React.FC<TeamMemberSummaryCardProps> = ({
  member,
  companyName,
  onClose,
  onOpenReport,
}) => {
  const effectiveScores: Scores = member.breakdown?.current || member.scores;

  const profileData = useMemo(() => {
    const resolved = resolveDiscProfileCode(effectiveScores, {
      rawMost: member.breakdown?.rawMost,
      natural: member.breakdown?.natural,
    });
    const primary = resolved.primary;
    const code = resolved.code;
    const details =
      PROFILES_CATALOG[code] || PROFILES_CATALOG[primary] || PROFILES_CATALOG.D;
    const baseProfile = PROFILES[primary];
    const codeLabels = (code.split('') as DiscStyle[])
      .filter((k) => T[k])
      .map((k) => T[k].label)
      .join(' + ');
    const topValues = calculateUserValuesAndRisks(effectiveScores).top5.slice(0, 3);

    return {
      primary,
      code,
      codeLabels,
      details,
      strengths: baseProfile.strengths.slice(0, 5),
      attentionPoints: baseProfile.develop.slice(0, 5),
      topValues,
    };
  }, [effectiveScores, member.breakdown?.rawMost, member.breakdown?.natural]);

  const roleLabel =
    member.jobTitle?.trim() ||
    (member.participantRole?.trim() && member.participantRole.trim().toLowerCase() !== 'geral'
      ? member.participantRole.trim()
      : '');
  const deptLabel =
    member.department?.trim() && member.department.trim().toLowerCase() !== 'geral'
      ? member.department.trim()
      : '';
  const orgLabel = member.companyName?.trim() || companyName?.trim() || '';
  const age = computeAgeFromBirthDate(member.participantBirthDate);

  const initials = getInitials(member.participantName);
  const accentHex = T[profileData.primary].hex;

  return (
    <div
      style={{ fontFamily: SANS }}
      className="h-full w-full flex flex-col justify-between gap-2 bg-gradient-to-br from-white via-slate-50/80 to-white dark:from-[#0B1F42] dark:via-[#0A1935] dark:to-[#071226] text-slate-900 dark:text-slate-100 rounded-3xl p-3.5 sm:p-4 overflow-y-auto select-text"
    >
      {/* ── CABEÇALHO INTEGRADO: COLABORADOR + RESULTADO DISC (GRÁFICO DE BARRAS/LINHA) ── */}
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-200/80 dark:border-sky-400/15 shrink-0">
        {/* Ações topo direito */}
        <div className="absolute top-0 right-0 flex items-center gap-1.5 z-10">
          {onOpenReport && (
            <button
              type="button"
              onClick={() => onOpenReport(member)}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 dark:bg-white/10 dark:hover:bg-sky-500/25 dark:text-slate-200 dark:hover:text-sky-200 transition-colors cursor-pointer"
              title="Abrir Relatório Completo DISC"
              aria-label="Abrir Relatório Completo DISC"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 dark:bg-white/10 dark:hover:bg-white/20 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
            title="Voltar ao Equilíbrio das 4 Dimensões"
            aria-label="Fechar card do colaborador"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Coluna Esquerda: Avatar + Nome + Dados + Selo de Perfil */}
        <div className="flex items-start gap-2.5 min-w-0 flex-1 pr-14 sm:pr-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl dark:rounded-full overflow-hidden shrink-0 shadow-md ring-2 ring-white dark:ring-sky-400/70 dark:shadow-[0_0_16px_rgba(56,189,248,0.3)] flex items-center justify-center bg-slate-200 dark:bg-slate-800">
            {member.avatarUrl ? (
              <img
                src={member.avatarUrl}
                alt={member.participantName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                style={{
                  background: `linear-gradient(135deg, ${accentHex}28, ${accentHex}55)`,
                  color: accentHex,
                }}
                className="w-full h-full flex items-center justify-center font-black text-lg dark:text-white"
              >
                {initials}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              {member.participantName}
            </h3>

            {roleLabel && (
              <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-200/80 text-slate-700 dark:bg-sky-200/90 dark:text-slate-900 truncate max-w-full">
                {roleLabel}
              </span>
            )}

            <div className="space-y-0.5 text-[11.5px] sm:text-xs text-slate-600 dark:text-slate-300">
              {deptLabel && (
                <div className="flex items-center gap-1.5 truncate">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500 dark:text-sky-300 shrink-0" />
                  <span className="truncate">
                    <strong className="text-slate-800 dark:text-white">Área:</strong> {deptLabel}
                  </span>
                </div>
              )}
              {orgLabel && (
                <div className="flex items-center gap-1.5 truncate">
                  <Building2 className="w-3.5 h-3.5 text-slate-500 dark:text-sky-300 shrink-0" />
                  <span className="truncate">
                    <strong className="text-slate-800 dark:text-white">Empresa:</strong> {orgLabel}
                  </span>
                </div>
              )}
              {age !== null && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <User className="w-3.5 h-3.5 text-slate-500 dark:text-sky-300 shrink-0" />
                  <span>
                    <strong className="text-slate-800 dark:text-white">Idade:</strong> {age} anos
                  </span>
                </div>
              )}
            </div>

            <div className="pt-0.5 flex flex-col gap-0.5">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200/75 text-slate-800 dark:bg-sky-900/60 dark:text-sky-100 border border-slate-300/60 dark:border-sky-400/25 w-fit max-w-full">
                <Star className="w-3 h-3 fill-slate-600 text-slate-600 dark:fill-sky-300 dark:text-sky-300 shrink-0" />
                <span className="truncate">
                  Perfil {profileData.code} ({profileData.codeLabels})
                </span>
              </div>
              <p className="text-[11px] sm:text-[11.5px] leading-snug text-slate-600 dark:text-slate-300 line-clamp-2 font-medium">
                {profileData.details.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Coluna Direita: Gráfico DISC (Barras + Linha na Média 50%) */}
        <div className="flex items-center justify-center sm:pt-5 shrink-0">
          <DiscMidlineChart scores={effectiveScores} />
        </div>
      </div>

      {/* ── RESUMO DO PERFIL DISC ── */}
      <div className="space-y-0.5 shrink-0">
        <div className="text-[11px] sm:text-[11.5px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          Resumo do Perfil DISC
        </div>
        <p className="text-xs sm:text-[12.5px] leading-snug text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-sky-950/35 border border-slate-200/90 dark:border-sky-400/20 rounded-xl px-3 py-1.5">
          {profileData.details.summary}
        </p>
      </div>

      {/* ── 5 PONTOS FORTES ── */}
      <div className="space-y-0.5 shrink-0">
        <div className="text-[11px] sm:text-[11.5px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          5 Pontos Fortes
        </div>
        <ul className="space-y-0.5">
          {profileData.strengths.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs sm:text-[12.5px] leading-[1.28] text-slate-700 dark:text-slate-200"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── 5 PONTOS DE ATENÇÃO ── */}
      <div className="space-y-0.5 shrink-0">
        <div className="text-[11px] sm:text-[11.5px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          5 Pontos de Atenção
        </div>
        <ul className="space-y-0.5">
          {profileData.attentionPoints.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs sm:text-[12.5px] leading-[1.28] text-slate-700 dark:text-slate-200"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── 3 VALORES INEGOCIÁVEIS (TOP 3 DO RELATÓRIO DISC) ── */}
      <div className="space-y-0.5 shrink-0">
        <div className="text-[11px] sm:text-[11.5px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          3 Valores Principais do Perfil
        </div>
        <div className="grid grid-cols-3 divide-x divide-amber-300/60 dark:divide-amber-400/20 rounded-xl bg-amber-100/75 dark:bg-[#0D2144]/90 border border-amber-200/80 dark:border-amber-400/25 px-2 py-1.5">
          {profileData.topValues.map((val) => (
            <div key={val.id} className="px-2 flex items-center gap-1.5 min-w-0">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 dark:text-amber-400 shrink-0" />
              <span className="text-[11.5px] sm:text-xs font-bold leading-tight text-slate-800 dark:text-amber-50 line-clamp-2">
                {val.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamMemberSummaryCard;
