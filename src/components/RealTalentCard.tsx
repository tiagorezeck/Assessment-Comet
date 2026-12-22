import React, { useState } from 'react';
import { DiscStyle, ProfileBreakdown, Scores } from '../types/disc';
import { BLENDS, FONT, NAVY, PROFILES, SANS, T } from '../data/discData';
import { deriveBreakdownFromScores, getBlend, getPrimary } from '../utils/scoring';
import { classifyDiscBand, DISC_BAND_LIMITS, getDiscBandColor } from '../utils/discScale';
import {
  Sparkles,
  Award,
  Zap,
  CheckCircle2,
  TrendingUp,
  Target,
  ChevronDown,
  ChevronUp,
  Brain,
  Layers,
  Compass,
  Briefcase,
  Flame,
  Shield,
  Star,
  Activity,
  HeartHandshake,
  BarChart2,
} from 'lucide-react';

interface RealTalentCardProps {
  scores: Scores;
  breakdown?: ProfileBreakdown;
  name?: string;
  date?: string;
  className?: string;
  onViewFullReport?: () => void;
}

export const RealTalentCard: React.FC<RealTalentCardProps> = ({
  scores,
  breakdown: propBreakdown,
  name = 'Participante',
  date,
  className = '',
  onViewFullReport,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState<'talents' | 'current' | 'style'>('talents');

  const breakdown = propBreakdown || deriveBreakdownFromScores(scores);
  const natural = breakdown.natural;
  const adapted = breakdown.adapted;
  const current = breakdown.current;

  const primary = getPrimary(scores);
  const blendKeys = getBlend(scores);
  const prof = PROFILES[primary];
  const { hex, light, label, tag } = T[primary];

  const secondary = blendKeys && blendKeys[1] ? blendKeys[1] : null;

  // Título executivo do perfil comportamental RealTalent
  const getExecutiveTitle = (p: DiscStyle, s: DiscStyle | null) => {
    if (!s || p === s) {
      if (p === 'D') return 'Executor Determinado';
      if (p === 'I') return 'Comunicador Influenciador';
      if (p === 'S') return 'Planejador Pacificador';
      return 'Analista Estrategista';
    }
    const combo = `${p}${s}`;
    const titles: Record<string, string> = {
      DI: 'Executor Comunicador (Empreendedor)',
      DS: 'Executor Moderado (Direcionador)',
      DC: 'Executor Analítico (Produtor)',
      ID: 'Comunicador Assertivo (Promotor)',
      IS: 'Comunicador Integrador (Harmonizador)',
      IC: 'Comunicador Crítico (Negociador)',
      SD: 'Planejador Firme (Orientador)',
      SI: 'Planejador Empático (Conselheiro)',
      SC: 'Planejador Metódico (Especialista)',
      CD: 'Analista Focado (Perfeccionista Direto)',
      CI: 'Analista Expressivo (Avaliador)',
      CS: 'Analista Sistemático (Auditor)',
    };
    return titles[combo] || `${T[p].tag} · ${T[s].tag}`;
  };

  const executiveTitle = getExecutiveTitle(primary, secondary);

  // Mapeamento de Competências e Talentos Chave RealTalent (0-100%)
  const talents = [
    {
      name: 'Comunicação & Persuasão',
      score: Math.min(98, Math.round(scores.I * 0.75 + scores.D * 0.25)),
      disc: 'I',
      desc: 'Habilidade de encantar, conectar pessoas e vender ideias.',
    },
    {
      name: 'Empatia & Trabalho em Equipe',
      score: Math.min(98, Math.round(scores.S * 0.60 + scores.I * 0.40)),
      disc: 'S/I',
      desc: 'Escuta ativa, acolhimento de membros e gestão do clima organizacional.',
    },
    {
      name: 'Liderança & Direcionamento',
      score: Math.min(98, Math.round(scores.D * 0.65 + scores.I * 0.35)),
      disc: 'D',
      desc: 'Capacidade de assumir a frente, cobrar metas e acelerar resultados.',
    },
    {
      name: 'Planejamento & Consistência',
      score: Math.min(98, Math.round(scores.S * 0.65 + scores.C * 0.35)),
      disc: 'S',
      desc: 'Organização de fluxos contínuos, ritmo estável e paciência.',
    },
    {
      name: 'Precisão & Rigor Técnico',
      score: Math.min(98, Math.round(scores.C * 0.75 + scores.S * 0.25)),
      disc: 'C',
      desc: 'Atenção aos detalhes, controle de qualidade e lógica analítica.',
    },
    {
      name: 'Resolução Sob Pressão',
      score: Math.min(98, Math.round(scores.D * 0.60 + scores.C * 0.40)),
      disc: 'D/C',
      desc: 'Firmeza diante de crises e problemas operacionais complexos.',
    },
  ].sort((a, b) => a.name.localeCompare(b.name));

  // Cálculo do Nível de Esforço Adaptativo (distância Euclidiana entre Natural e Adaptado)
  const adaptationGap = Math.round(
    Math.sqrt(
      Math.pow(natural.D - adapted.D, 2) +
      Math.pow(natural.I - adapted.I, 2) +
      Math.pow(natural.S - adapted.S, 2) +
      Math.pow(natural.C - adapted.C, 2)
    ) / 2
  );

  const getAdaptationLevel = (gap: number) => {
    if (gap < 12) return { label: 'Baixo Esforço', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', desc: 'Comportamento atual flui muito próximo à sua essência natural.' };
    if (gap < 24) return { label: 'Adaptação Moderada', color: 'text-amber-700 bg-amber-50 border-amber-200', desc: 'Adaptação saudável às demandas normais do ambiente de trabalho.' };
    return { label: 'Alta Exigência Adaptativa', color: 'text-rose-700 bg-rose-50 border-rose-200', desc: 'O ambiente atual está exigindo esforço considerável de ajuste comportamental.' };
  };

  const adaptInfo = getAdaptationLevel(adaptationGap);

  return (
    <div
      style={{ fontFamily: SANS }}
      className={`bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-200 ${className}`}
    >
      {/* ── TOPO EXECUTIVO REALTALENT ── */}
      <div
        style={{
          background: `linear-gradient(135deg, ${NAVY} 0%, #1e1b4b 60%, ${hex} 100%)`,
        }}
        className="p-6 sm:p-7 text-white relative overflow-hidden"
      >
        {/* Glow de fundo */}
        <div
          className="absolute -right-16 -top-16 w-56 h-56 rounded-full blur-2xl pointer-events-none opacity-25"
          style={{ background: hex }}
        />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            {/* Avatar / Badge de Perfil RealTalent */}
            <div className="relative">
              <div
                style={{
                  background: `linear-gradient(135deg, ${hex}, #ffffff22)`,
                  borderColor: '#ffffff40',
                }}
                className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl text-white shadow-lg border-2"
              >
                {primary}
              </div>
              {secondary && (
                <div
                  style={{ background: T[secondary].hex }}
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg border-2 border-white flex items-center justify-center text-[10px] font-black text-white shadow-xs"
                  title={`Secundário: ${secondary} (${T[secondary].label})`}
                >
                  {secondary}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 text-white border border-white/25">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  Cartão RealTalent™ DISC
                </span>
                {date && (
                  <span className="text-[11px] text-white/60">
                    {new Date(date).toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>

              <h2 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                {name}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-amber-300 mt-0.5 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>{executiveTitle}</span>
              </p>
            </div>
          </div>

          {/* Selos de Perfil e Botões */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-right">
              <div className="text-[10px] uppercase font-bold text-white/70">Estilo Primário</div>
              <div className="text-xs font-black text-white">{label} ({scores[primary]}%)</div>
            </div>

            {onViewFullReport && (
              <button
                onClick={onViewFullReport}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs transition-colors shadow-xs cursor-pointer flex items-center gap-1"
              >
                <span>Ver Relatório</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── DISTRIBUIÇÃO DOS 4 PILARES DISC REALTALENT ── */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/60">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Grade Comportamental DISC RealTalent
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-medium">
            Intensidade consolidada
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => {
            const val = scores[k];
            const band = classifyDiscBand(val);
            const isHigh = val >= DISC_BAND_LIMITS.ALTO_MIN;
            const isMid = band.isNeutral;
            const levelTag = band.shortLabel;
            const tok = T[k];

            return (
              <div
                key={k}
                className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ background: tok.hex }}
                      className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-white"
                    >
                      {k}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{tok.label}</span>
                  </div>
                  <span className="text-xs font-extrabold text-slate-900">{val}%</span>
                </div>

                {/* Barra de progresso */}
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    style={{
                      width: `${val}%`,
                      background: tok.hex,
                    }}
                    className="h-full rounded-full transition-all duration-500"
                  />
                </div>

                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400 font-medium">{tok.tag}</span>
                  <span
                    style={{
                      color: isHigh ? tok.hex : '#64748b',
                      background: isHigh ? tok.light : '#f1f5f9',
                    }}
                    className="px-1.5 py-0.2 rounded font-bold"
                  >
                    {levelTag}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── ABAS INTERNAS DO CARD REALTALENT ── */}
      <div className="px-6 pt-4 border-b border-slate-100 flex items-center gap-2">
        <button
          onClick={() => setActiveSection('talents')}
          className={`flex items-center gap-1.5 pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeSection === 'talents'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>Talentos & Competências</span>
        </button>

        <button
          onClick={() => setActiveSection('current')}
          className={`flex items-center gap-1.5 pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeSection === 'current'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Desenvolvimento Hoje (Atual)</span>
        </button>

        <button
          onClick={() => setActiveSection('style')}
          className={`flex items-center gap-1.5 pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeSection === 'style'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Estilo & Ação RealTalent</span>
        </button>
      </div>

      {/* ── CORPO DA SEÇÃO ATIVA ── */}
      <div className="p-6">
        {/* SEÇÃO 1: TALENTOS E COMPETÊNCIAS */}
        {activeSection === 'talents' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Mapeamento dos 6 Talentos Chave no Ambiente Profissional:</span>
              <span className="font-semibold text-slate-700">Índice RealTalent 0 a 100</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {talents.map((t, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-800">{t.name}</span>
                    <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {t.score}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                    <div
                      style={{
                        width: `${t.score}%`,
                        background: getDiscBandColor(t.score),
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 leading-snug">
                    {t.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SEÇÃO 2: DESENVOLVIMENTO HOJE (PERFIL ATUAL & ESFORÇO ADAPTATIVO) */}
        {activeSection === 'current' && (
          <div className="space-y-4">
            {/* Bloco de síntese do momento atual */}
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  Diagnóstico Situacional Atual
                </div>
                <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                  Como está seu desenvolvimento no momento presente
                </h4>
                <p className="text-xs text-slate-600 mt-0.5 max-w-xl">
                  O Perfil Atual reflete a síntese entre sua identidade básica (Natural) e o que você sente que seu trabalho e cargo exigem hoje (Adaptado).
                </p>
              </div>

              <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${adaptInfo.color} shrink-0`}>
                {adaptInfo.label}
              </div>
            </div>

            {/* Comparativo de energias com marco zero em 50% */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="text-xs font-bold text-slate-800 mb-2">
                Foco de Energia Comportamental Hoje (Marco Zero em 50%):
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => {
                  const val = current[k];
                  const diff = val - 50;
                  const isActive = val > 52;
                  const isLow = val < 48;
                  const status = isActive ? 'Expressão Ativa' : isLow ? 'Contenção / Baixa Exigência' : 'Equilíbrio';

                  return (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            style={{ background: T[k].hex }}
                            className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-white"
                          >
                            {k}
                          </span>
                          <span className="text-xs font-bold text-slate-800">{T[k].label}</span>
                        </div>
                        <span className="text-xs font-bold font-mono text-slate-900">
                          {val}% ({diff >= 0 ? `+${diff}%` : `${diff}%`})
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 mt-1">
                        Status: <strong className="text-slate-700">{status}</strong>
                        {isActive && ': você está usando este traço de forma ativa para conduzir ou resolver desafios.'}
                        {isLow && ': este traço está mais contido ou menos exigido no seu momento atual.'}
                        {!isActive && !isLow && ': uso equilibrado e sem desgaste aparente.'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/60">
              {adaptInfo.desc}
            </p>
          </div>
        )}

        {/* SEÇÃO 3: ESTILO & AÇÃO REALTALENT */}
        {activeSection === 'style' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Estilo de Gestão e Liderança */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-2 mb-2 text-indigo-600">
                  <Award className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Estilo de Ação & Liderança
                  </h4>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {prof.leadership}
                </p>
              </div>

              {/* Ambiente Ideal */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-2 mb-2 text-emerald-600">
                  <Briefcase className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Ambiente de Alta Performance
                  </h4>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {prof.environment}
                </p>
              </div>

              {/* Principais Motivadores */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-2 mb-2 text-amber-600">
                  <Zap className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Gatilhos de Motivação
                  </h4>
                </div>
                <ul className="space-y-1">
                  {prof.motivators.slice(0, 3).map((m, i) => (
                    <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                      <span className="text-amber-500 font-bold mt-0.5">•</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sob Pressão */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-2 mb-2 text-rose-600">
                  <Flame className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Reação Sob Pressão
                  </h4>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {prof.underPressure}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── EXPANSOR DE FORTALEZAS & PDI COMPLETO REALTALENT ── */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1.5 cursor-pointer py-1 px-2 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            <span>{expanded ? 'Recolher Detalhes Executivos' : 'Expandir Fortalezas & Alavancas RealTalent'}</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <span className="text-[11px] text-slate-400">
            RealTalent Metodologia Integrada
          </span>
        </div>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
            {/* Fortalezas Chave */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>Fortalezas Comportamentais Naturais</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {prof.strengths.slice(0, 4).map((s, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs text-emerald-950 font-medium">{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alavancas de Desenvolvimento */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                <span>Alavancas de Crescimento e PDI</span>
              </div>
              <div className="space-y-2">
                {prof.develop.slice(0, 3).map((d, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-xs text-slate-700">{d}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface TalentosCompetenciasCardProps {
  scores: Scores;
  breakdown?: ProfileBreakdown;
  className?: string;
}

/**
 * Mapeamento dos 6 Talentos Chave no Ambiente Profissional (Exibido na aba Talentos)
 */
export const TalentosCompetenciasCard: React.FC<TalentosCompetenciasCardProps> = ({
  scores,
  className = '',
}) => {
  // Mapeamento dos 6 Talentos Chave no Ambiente Profissional (0-100%)
  const talents = [
    {
      name: 'Liderança & Direcionamento',
      score: Math.min(98, Math.round(scores.D * 0.65 + scores.I * 0.35)),
      disc: 'D',
      desc: 'Capacidade de assumir a frente, cobrar metas e acelerar resultados.',
    },
    {
      name: 'Comunicação & Persuasão',
      score: Math.min(98, Math.round(scores.I * 0.75 + scores.D * 0.25)),
      disc: 'I',
      desc: 'Habilidade de encantar, conectar pessoas e vender ideias.',
    },
    {
      name: 'Planejamento & Consistência',
      score: Math.min(98, Math.round(scores.S * 0.65 + scores.C * 0.35)),
      disc: 'S',
      desc: 'Organização de fluxos contínuos, ritmo estável e paciência.',
    },
    {
      name: 'Precisão & Rigor Técnico',
      score: Math.min(98, Math.round(scores.C * 0.75 + scores.S * 0.25)),
      disc: 'C',
      desc: 'Atenção aos detalhes, controle de qualidade e lógica analítica.',
    },
    {
      name: 'Resolução Sob Pressão',
      score: Math.min(98, Math.round(scores.D * 0.60 + scores.C * 0.40)),
      disc: 'D/C',
      desc: 'Firmeza diante de crises e problemas operacionais complexos.',
    },
    {
      name: 'Empatia & Trabalho em Equipe',
      score: Math.min(98, Math.round(scores.S * 0.60 + scores.I * 0.40)),
      disc: 'S/I',
      desc: 'Escuta ativa, acolhimento de membros e gestão do clima organizacional.',
    },
  ];

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-1 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Talentos & Competências: 6 Talentos Principais
          </span>
        </div>
        <span className="font-semibold text-slate-700 dark:text-slate-300">Índice 0 a 100</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {[...talents].sort((a, b) => a.name.localeCompare(b.name)).map((t, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{t.name}</span>
              <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
                {t.score}%
              </span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden mb-2">
              <div
                style={{
                  width: `${t.score}%`,
                  background: getDiscBandColor(t.score),
                }}
                className="h-full rounded-full transition-all duration-300"
              />
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {t.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Estilo & Ação Comportamental (Exibido na aba Adaptação)
 * Adaptado a partir dos padrões comportamentais, sem a marca RealTalent
 */
export const EstiloAcaoCard: React.FC<{ scores: Scores; className?: string }> = ({
  scores,
  className = '',
}) => {
  const primary = getPrimary(scores);
  const prof = PROFILES[primary];

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-4 ${className}`}>
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <Brain className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
          Estilo & Ação Comportamental
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Estilo de Ação & Liderança */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2 text-indigo-600 dark:text-indigo-400">
            <Award className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Estilo de Ação & Liderança
            </h4>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {prof.leadership}
          </p>
        </div>

        {/* Ambiente de Alta Performance */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2 text-emerald-600 dark:text-emerald-400">
            <Briefcase className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Ambiente de Alta Performance
            </h4>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {prof.environment}
          </p>
        </div>

        {/* Gatilhos de Motivação */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2 text-amber-600 dark:text-amber-400">
            <Zap className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Gatilhos de Motivação
            </h4>
          </div>
          <ul className="space-y-1">
            {prof.motivators.slice(0, 3).map((m, i) => (
              <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                <span className="text-amber-500 font-bold mt-0.5">•</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Reação Sob Pressão */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2 text-rose-600 dark:text-rose-400">
            <Flame className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Reação Sob Pressão
            </h4>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {prof.underPressure}
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * NOTA IMPORTANTE — INTEGRAÇÃO PDI:
 * O componente DesenvolvimentoHojeCard foi mantido intacto no sistema,
 * mas temporariamente oculto da interface por solicitação do usuário.
 * 
 * RETORNO PLANEJADO: Reativar e conectar este componente assim que a etapa
 * de estruturação e execução do PDI (Plano de Desenvolvimento Individual)
 * estiver sendo implementada.
 * ============================================================================
 */
export const DesenvolvimentoHojeCard: React.FC<{
  scores: Scores;
  breakdown?: ProfileBreakdown;
  className?: string;
}> = ({ scores, breakdown: propBreakdown, className = '' }) => {
  const breakdown = propBreakdown || deriveBreakdownFromScores(scores);
  const natural = breakdown.natural;
  const adapted = breakdown.adapted;
  const current = breakdown.current;

  // Cálculo do Nível de Esforço Adaptativo
  const adaptationGap = Math.round(
    Math.sqrt(
      Math.pow(natural.D - adapted.D, 2) +
      Math.pow(natural.I - adapted.I, 2) +
      Math.pow(natural.S - adapted.S, 2) +
      Math.pow(natural.C - adapted.C, 2)
    ) / 2
  );

  const getAdaptationLevel = (gap: number) => {
    if (gap < 12) return { label: 'Baixo Esforço', color: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800', desc: 'Comportamento atual flui muito próximo à sua essência natural.' };
    if (gap < 24) return { label: 'Adaptação Moderada', color: 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800', desc: 'Adaptação saudável às demandas normais do ambiente de trabalho.' };
    return { label: 'Alta Exigência Adaptativa', color: 'text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800', desc: 'O ambiente atual está exigindo esforço considerável de ajuste comportamental.' };
  };

  const adaptInfo = getAdaptationLevel(adaptationGap);

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" />
            Diagnóstico Situacional Atual
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
            Como está seu desenvolvimento no momento presente
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 max-w-xl">
            O Perfil Atual reflete a síntese entre sua identidade básica (Natural) e o que você sente que seu trabalho e cargo exigem hoje (Adaptado).
          </p>
        </div>

        <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${adaptInfo.color} shrink-0`}>
          {adaptInfo.label}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
          Foco de Energia Comportamental Hoje (Marco Zero em 50%):
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => {
            const val = current[k];
            const diff = val - 50;
            const isActive = val > 52;
            const isLow = val < 48;
            const status = isActive ? 'Expressão Ativa' : isLow ? 'Contenção / Baixa Exigência' : 'Equilíbrio';

            return (
              <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/60">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      style={{ background: T[k].hex }}
                      className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-white"
                    >
                      {k}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{T[k].label}</span>
                  </div>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-slate-100">
                    {val}% ({diff >= 0 ? `+${diff}%` : `${diff}%`})
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Status: <strong className="text-slate-700 dark:text-slate-300">{status}</strong>
                  {isActive && ': você está usando este traço de forma ativa para conduzir ou resolver desafios.'}
                  {isLow && ': este traço está mais contido ou menos exigido no seu momento atual.'}
                  {!isActive && !isLow && ': uso equilibrado e sem desgaste aparente.'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
        {adaptInfo.desc}
      </p>
    </div>
  );
};
