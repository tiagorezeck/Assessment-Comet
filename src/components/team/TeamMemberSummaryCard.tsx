import React, { useMemo } from 'react';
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

const SQUARE_COLORS: Record<DiscStyle, string> = {
  D: '#DC2626',
  I: '#F59E0B',
  S: '#22C55E',
  C: '#0284C7',
};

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

const MiniDiscRadar: React.FC<{ scores: Scores }> = ({ scores }) => {
  const size = 148;
  const cx = size / 2;
  const cy = size / 2;
  const r = 44;

  const clampPct = (v: number) => Math.max(0, Math.min(100, Math.round(v || 0)));
  const sD = clampPct(scores.D);
  const sI = clampPct(scores.I);
  const sS = clampPct(scores.S);
  const sC = clampPct(scores.C);

  // D (top), C (right), S (bottom), I (left) — matches mockup orientation
  const pt = (angleDeg: number, ratio: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * r * ratio,
      y: cy + Math.sin(rad) * r * ratio,
    };
  };

  const pD = pt(-90, sD / 100);
  const pC = pt(0, sC / 100);
  const pS = pt(90, sS / 100);
  const pI = pt(180, sI / 100);

  const polygonPoints = `${pD.x},${pD.y} ${pC.x},${pC.y} ${pS.x},${pS.y} ${pI.x},${pI.y}`;

  const ringLevels = [0.25, 0.5, 0.75, 1];
  const outerR = r + 5;

  const arcPath = (startDeg: number, endDeg: number, radius: number) => {
    const a1 = (startDeg * Math.PI) / 180;
    const a2 = (endDeg * Math.PI) / 180;
    const x1 = cx + Math.cos(a1) * radius;
    const y1 = cy + Math.sin(a1) * radius;
    const x2 = cx + Math.cos(a2) * radius;
    const y2 = cy + Math.sin(a2) * radius;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`;
  };

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-[126px] h-[126px] sm:w-[136px] sm:h-[136px] shrink-0 overflow-visible"
      aria-label={`Radar DISC Atual: D ${sD}%, I ${sI}%, S ${sS}%, C ${sC}%`}
    >
      <defs>
        <linearGradient id="tmc-radar-light" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
          <stop offset="35%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="70%" stopColor="#22C55E" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.42" />
        </linearGradient>
        <radialGradient id="tmc-radar-dark" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0.22" />
        </radialGradient>
      </defs>

      {/* Outer segmented color ring (Light Mode) */}
      <g className="dark:opacity-25">
        <path d={arcPath(-132, -48, outerR)} fill="none" stroke="#EF4444" strokeWidth={2.5} strokeLinecap="round" />
        <path d={arcPath(-42, 42, outerR)} fill="none" stroke="#0284C7" strokeWidth={2.5} strokeLinecap="round" />
        <path d={arcPath(48, 132, outerR)} fill="none" stroke="#22C55E" strokeWidth={2.5} strokeLinecap="round" />
        <path d={arcPath(138, 222, outerR)} fill="none" stroke="#F59E0B" strokeWidth={2.5} strokeLinecap="round" />
      </g>

      {/* Concentric circular grid */}
      {ringLevels.map((lvl) => (
        <circle
          key={lvl}
          cx={cx}
          cy={cy}
          r={r * lvl}
          fill="none"
          className="stroke-slate-300/70 dark:stroke-sky-400/25"
          strokeWidth={lvl === 1 ? 1.1 : 0.75}
        />
      ))}

      {/* Axis crosshairs */}
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} className="stroke-slate-300/80 dark:stroke-sky-400/30" strokeWidth={0.9} />
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} className="stroke-slate-300/80 dark:stroke-sky-400/30" strokeWidth={0.9} />

      {/* Polygon Fill — Light Mode */}
      <polygon
        points={polygonPoints}
        fill="url(#tmc-radar-light)"
        stroke="#DC2626"
        strokeWidth={1.6}
        strokeLinejoin="round"
        className="dark:hidden"
      />
      {/* Polygon Fill — Dark Mode */}
      <polygon
        points={polygonPoints}
        fill="url(#tmc-radar-dark)"
        stroke="#38BDF8"
        strokeWidth={1.8}
        strokeLinejoin="round"
        className="hidden dark:block"
      />

      {/* Vertex Dots */}
      {[
        { p: pD, color: SQUARE_COLORS.D },
        { p: pC, color: SQUARE_COLORS.C },
        { p: pS, color: SQUARE_COLORS.S },
        { p: pI, color: SQUARE_COLORS.I },
      ].map((dot, idx) => (
        <circle
          key={idx}
          cx={dot.p.x}
          cy={dot.p.y}
          r={3}
          fill={dot.color}
          className="stroke-white dark:fill-sky-300 dark:stroke-[#0B1E40]"
          strokeWidth={1.2}
        />
      ))}

      {/* Axis Labels */}
      <text x={cx} y={cy - r - 18} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-black">
        D
      </text>
      <text x={cx} y={cy - r - 9} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold font-mono">
        {sD}%
      </text>

      <text x={cx} y={cy + r + 15} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-black">
        S
      </text>
      <text x={cx} y={cy + r + 24} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold font-mono">
        {sS}%
      </text>

      <text x={cx - r - 16} y={cy - 1} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-black">
        I
      </text>
      <text x={cx - r - 16} y={cy + 9} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold font-mono">
        {sI}%
      </text>

      <text x={cx + r + 16} y={cy - 1} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-black">
        C
      </text>
      <text x={cx + r + 16} y={cy + 9} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold font-mono">
        {sC}%
      </text>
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
      className="h-full w-full flex flex-col justify-between gap-2.5 bg-gradient-to-br from-white via-slate-50/80 to-white dark:from-[#0B1F42] dark:via-[#0A1935] dark:to-[#071226] text-slate-900 dark:text-slate-100 rounded-3xl p-4 sm:p-5 overflow-y-auto select-text"
    >
      {/* ── CABEÇALHO DO COLABORADOR ── */}
      <div className="relative flex items-start gap-3 pb-2.5 border-b border-slate-200/80 dark:border-sky-400/15 shrink-0">
        {/* Foto / Avatar */}
        <div
          className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl dark:rounded-full overflow-hidden shrink-0 shadow-md ring-2 ring-white dark:ring-sky-400/70 dark:shadow-[0_0_16px_rgba(56,189,248,0.3)] flex items-center justify-center bg-slate-200 dark:bg-slate-800"
        >
          {member.avatarUrl ? (
            <img
              src={member.avatarUrl}
              alt={member.participantName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              style={{ background: `linear-gradient(135deg, ${accentHex}28, ${accentHex}55)`, color: accentHex }}
              className="w-full h-full flex items-center justify-center font-black text-lg dark:text-white"
            >
              {initials}
            </div>
          )}
        </div>

        {/* Nome + Metadados */}
        <div className="min-w-0 flex-1 pr-14">
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
            {member.participantName}
          </h3>
          {roleLabel && (
            <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200/80 text-slate-700 dark:bg-sky-200/90 dark:text-slate-900 truncate max-w-full">
              {roleLabel}
            </span>
          )}
          <div className="mt-1.5 space-y-0.5 text-[10.5px] text-slate-600 dark:text-slate-300">
            {deptLabel && (
              <div className="flex items-center gap-1.5 truncate">
                <Briefcase className="w-3 h-3 text-slate-500 dark:text-sky-300 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-800 dark:text-white">Área:</strong> {deptLabel}
                </span>
              </div>
            )}
            {orgLabel && (
              <div className="flex items-center gap-1.5 truncate">
                <Building2 className="w-3 h-3 text-slate-500 dark:text-sky-300 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-800 dark:text-white">Empresa:</strong> {orgLabel}
                </span>
              </div>
            )}
            {age !== null && (
              <div className="flex items-center gap-1.5 truncate">
                <User className="w-3 h-3 text-slate-500 dark:text-sky-300 shrink-0" />
                <span>
                  <strong className="text-slate-800 dark:text-white">Idade:</strong> {age} anos
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Ações topo direito */}
        <div className="absolute top-0 right-0 flex items-center gap-1">
          {onOpenReport && (
            <button
              type="button"
              onClick={() => onOpenReport(member)}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 dark:bg-white/10 dark:hover:bg-sky-500/25 dark:text-slate-200 dark:hover:text-sky-200 transition-colors cursor-pointer"
              title="Abrir Relatório Completo DISC"
              aria-label="Abrir Relatório Completo DISC"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 dark:bg-white/10 dark:hover:bg-white/20 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
            title="Voltar ao Equilíbrio das 4 Dimensões"
            aria-label="Fechar card do colaborador"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── RESULTADO DISC + MINI RADAR ── */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
            Resultado DISC
          </div>
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-slate-200/75 text-slate-800 dark:bg-sky-900/60 dark:text-sky-100 border border-slate-300/60 dark:border-sky-400/25 max-w-full">
            <Star className="w-2.5 h-2.5 fill-slate-600 text-slate-600 dark:fill-sky-300 dark:text-sky-300 shrink-0" />
            <span className="truncate">
              Perfil {profileData.code} ({profileData.codeLabels})
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 max-w-[196px]">
            {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => (
              <div key={k} className="flex flex-col items-center">
                <div
                  style={{ backgroundColor: SQUARE_COLORS[k] }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-white font-black text-base flex items-center justify-center shadow-xs"
                >
                  {k}
                </div>
                <span className="mt-0.5 text-[10.5px] font-black font-mono text-slate-800 dark:text-white">
                  {Math.round(effectiveScores[k] || 0)}%
                </span>
              </div>
            ))}
          </div>

          <p className="text-[10px] leading-snug text-slate-600 dark:text-slate-300 line-clamp-2">
            {profileData.details.subtitle}
          </p>
        </div>

        <MiniDiscRadar scores={effectiveScores} />
      </div>

      {/* ── RESUMO DO PERFIL DISC ── */}
      <div className="space-y-1 shrink-0">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          Resumo do Perfil DISC
        </div>
        <p className="text-[10px] leading-snug text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-sky-950/35 border border-slate-200/90 dark:border-sky-400/20 rounded-xl px-2.5 py-2 line-clamp-3">
          {profileData.details.summary}
        </p>
      </div>

      {/* ── 5 PONTOS FORTES ── */}
      <div className="space-y-1 shrink-0">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          5 Pontos Fortes
        </div>
        <ul className="space-y-0.5">
          {profileData.strengths.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-1.5 text-[10px] leading-snug text-slate-700 dark:text-slate-200"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── 5 PONTOS DE ATENÇÃO ── */}
      <div className="space-y-1 shrink-0">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          5 Pontos de Atenção
        </div>
        <ul className="space-y-0.5">
          {profileData.attentionPoints.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-1.5 text-[10px] leading-snug text-slate-700 dark:text-slate-200"
            >
              <AlertTriangle className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── 3 VALORES INEGOCIÁVEIS (TOP 3 DO RELATÓRIO DISC) ── */}
      <div className="space-y-1 shrink-0 mt-auto">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
          3 Valores Principais do Perfil
        </div>
        <div className="grid grid-cols-3 divide-x divide-amber-300/60 dark:divide-amber-400/20 rounded-xl bg-amber-100/75 dark:bg-[#0D2144]/90 border border-amber-200/80 dark:border-amber-400/25 px-1.5 py-2">
          {profileData.topValues.map((val) => (
            <div key={val.id} className="px-1.5 flex items-center gap-1 min-w-0">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 dark:text-amber-400 shrink-0" />
              <span className="text-[9.5px] font-bold leading-tight text-slate-800 dark:text-amber-50 line-clamp-2">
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
