import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  Lightbulb,
  Printer,
  RefreshCw,
  Target,
  TrendingUp,
} from 'lucide-react';
import { FONT, SANS } from '../../../data/discData';
import { AREA_EXPLANATIONS } from '../data/lifeWheelData';
import { COMPETENCES } from '../data/competenciesData';
import type {
  CompetenceLevel,
  LifeWheelLevel,
  RodaVidaCompetenciasResult,
} from '../types';
import { RadarWheelChart } from './RadarWheelChart';

interface RodaVidaCompetenciasReportProps {
  result: RodaVidaCompetenciasResult;
  participantName: string;
  completedAt?: string;
  onBack?: () => void;
  onRetake?: () => void;
}

type ReportTab = 'resumo' | 'vida' | 'competencias' | 'pdi';

function lifeLevelBadgeClass(level: LifeWheelLevel): string {
  switch (level) {
    case 'Forte':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    case 'Bom':
      return 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
    case 'Atenção':
      return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    default:
      return 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
  }
}

function compLevelBadgeClass(level: CompetenceLevel): string {
  switch (level) {
    case 'Destaque':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    case 'Consistente':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800';
    default:
      return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  }
}

function shortCompetenceLabel(name: string): string {
  const map: Record<string, string> = {
    'Pensamento Analítico e Resolução de Problemas': 'Pens. Analítico',
    'Tomada de Decisão': 'Decisão',
    'Pensamento Criativo e Inovação': 'Criatividade',
    'Planejamento, Organização e Orientação para Resultados': 'Planejamento',
    'Comunicação Assertiva e Influência': 'Comunicação',
    'Inteligência Emocional e Gestão de Conflitos': 'Int. Emocional',
    'Empatia e Compreensão Interpessoal': 'Empatia',
    'Colaboração, Cooperação e Construção de Vínculos': 'Colaboração',
    'Liderança e Desenvolvimento de Pessoas': 'Liderança',
    'Adaptabilidade e Gestão de Mudanças': 'Adaptabilidade',
    'Proatividade e Iniciativa': 'Proatividade',
    'Aprendizagem Contínua': 'Aprendizagem',
  };
  return map[name] || name;
}

export const RodaVidaCompetenciasReport: React.FC<RodaVidaCompetenciasReportProps> = ({
  result,
  participantName,
  completedAt,
  onBack,
  onRetake,
}) => {
  const [tab, setTab] = useState<ReportTab>('resumo');
  const dateLabel = new Date(completedAt || result.completedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const lifeRadarData = result.wheelScores.map((s) => ({
    key: s.key,
    label: s.label,
    score: s.score,
    level: s.level,
  }));

  const compRadarData = result.competenceScores.map((s) => ({
    key: `comp-${s.competenceId}`,
    label: s.name,
    shortLabel: shortCompetenceLabel(s.name),
    score: s.finalScore,
    level: s.level,
  }));

  return (
    <div style={{ fontFamily: SANS }} className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Barra de Ações */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onRetake && (
            <button
              type="button"
              onClick={onRetake}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refazer Autoavaliação</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Cabeçalho Executivo (Padrão COMET) */}
      <div className="rounded-3xl bg-linear-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-lg border border-indigo-900/50 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-black uppercase tracking-widest text-rose-300 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Bônus · Nível 3 · Autoavaliação Integrada</span>
            </div>
            <h1 style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Roda da Vida &amp; Roda das Competências
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Participante: <strong className="text-white">{participantName}</strong> · Concluído em {dateLabel}
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 shrink-0 w-fit">
            96 itens avaliados · 2 rodas integradas
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-4xl">
          {result.overallSummary}
        </p>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-rose-200 font-semibold">Média Roda da Vida</div>
            <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums mt-0.5">
              {result.wheelAverage.toFixed(1)}
              <span className="text-sm text-slate-300 font-normal"> /10</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">12 pilares da vida</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-emerald-200 font-semibold">Índice de Harmonia</div>
            <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums mt-0.5">
              {result.harmonyScore.toFixed(1)}
              <span className="text-sm text-slate-300 font-normal"> /10</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">Equilíbrio entre áreas</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-indigo-200 font-semibold">Média Competências</div>
            <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums mt-0.5">
              {result.competenceAverage.toFixed(1)}
              <span className="text-sm text-slate-300 font-normal"> /10</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">12 competências-chave</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-amber-200 font-semibold">Competências em Destaque</div>
            <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums mt-0.5">
              {result.competenceStrengths.length}
              <span className="text-sm text-slate-300 font-normal"> /12</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              {result.competenceDevelopment.length} em desenvolvimento
            </div>
          </div>
        </div>
      </div>

      {/* Navegação por Abas */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit print:hidden">
        {(
          [
            { id: 'resumo', label: 'Resumo & Gráficos' },
            { id: 'vida', label: 'Roda da Vida (12 Áreas)' },
            { id: 'competencias', label: 'Roda das Competências (12)' },
            { id: 'pdi', label: 'Plano de Ação (PDI)' },
          ] as { id: ReportTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ABA 1: RESUMO & GRÁFICOS */}
      {tab === 'resumo' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800">
              <RadarWheelChart
                data={lifeRadarData}
                accentColor="#E11D48"
                title="Roda da Vida — 12 Pilares (0 a 10)"
              />
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800">
              <RadarWheelChart
                data={compRadarData}
                accentColor="#4F46E5"
                title="Roda das Competências — 12 Eixos (0 a 10)"
              />
            </div>
          </div>

          {/* Destaques e Pontos de Atenção Lado a Lado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" />
                <span>Pilares mais Fortes da Roda da Vida</span>
              </h3>
              <div className="space-y-2">
                {result.wheelStrengths.map((s) => (
                  <div key={s.key} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{s.label}</span>
                    <span className="font-mono font-extrabold text-xs text-emerald-700 dark:text-emerald-300">
                      {s.score.toFixed(1)} / 10
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-rose-600" />
                <span>Prioridades de Atenção na Vida</span>
              </h3>
              <div className="space-y-2">
                {result.wheelAttentionAreas.map((s) => (
                  <div key={s.key} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/60">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{s.label}</span>
                    <span className="font-mono font-extrabold text-xs text-rose-700 dark:text-rose-300">
                      {s.score.toFixed(1)} / 10
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Leituras Cruzadas */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>Leitura Integrada (Vida × Competências)</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {result.competenceSynthesis}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.crossInsights.map((ins, i) => {
                const style =
                  ins.type === 'alerta'
                    ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                    : ins.type === 'forca'
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                    : 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900/60 text-sky-900 dark:text-sky-200';
                return (
                  <div key={i} className={`p-4 rounded-xl border space-y-1 ${style}`}>
                    <div className="text-xs font-extrabold flex items-center gap-1.5">
                      {ins.type === 'alerta' ? (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      ) : ins.type === 'forca' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{ins.title}</span>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90">{ins.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: RODA DA VIDA DETALHADA */}
      {tab === 'vida' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800">
            <div className="lg:col-span-6">
              <RadarWheelChart
                data={lifeRadarData}
                accentColor="#E11D48"
                title="Mapa da Roda da Vida"
              />
            </div>
            <div className="lg:col-span-6 space-y-2.5">
              <h3 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Pontuação das 12 Áreas
              </h3>
              {[...result.wheelScores]
                .sort((a, b) => b.score - a.score)
                .map((s) => (
                  <div key={s.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{s.label}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${lifeLevelBadgeClass(s.level)}`}>
                          {s.level}
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white w-8 text-right">
                          {s.score.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-rose-600 transition-all"
                        style={{ width: `${Math.max(2, s.score * 10)}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.wheelScores.map((s) => {
              const exp = AREA_EXPLANATIONS[s.key];
              return (
                <div key={s.key} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 style={{ fontFamily: FONT }} className="text-sm font-bold text-slate-900 dark:text-white">
                        {s.label}
                      </h4>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${lifeLevelBadgeClass(s.level)}`}>
                        {s.level}
                      </span>
                    </div>
                    <span className="font-mono text-lg font-extrabold text-rose-600 dark:text-rose-400">
                      {s.score.toFixed(1)}
                    </span>
                  </div>
                  {exp ? (
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                      <p><strong className="text-slate-800 dark:text-slate-100">O que avalia:</strong> {exp.whatItIs}</p>
                      <p>
                        <strong className="text-slate-800 dark:text-slate-100">
                          {s.score < 7 ? 'Impacto quando está baixa:' : 'Impacto quando está fortalecida:'}
                        </strong>{' '}
                        {s.score < 7 ? exp.lowScoreImpact : exp.highScoreImpact}
                      </p>
                      <p><strong className="text-slate-800 dark:text-slate-100">Foco recomendado:</strong> {exp.recommendedFocus}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 dark:text-slate-300">{s.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ABA 3: RODA DAS COMPETÊNCIAS DETALHADA */}
      {tab === 'competencias' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800">
            <div className="lg:col-span-6">
              <RadarWheelChart
                data={compRadarData}
                accentColor="#4F46E5"
                title="Mapa da Roda das Competências"
              />
            </div>
            <div className="lg:col-span-6 space-y-2.5">
              <h3 style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Pontuação das 12 Competências (Escala 0 a 10)
              </h3>
              {[...result.competenceScores]
                .sort((a, b) => b.finalScore - a.finalScore)
                .map((s) => (
                  <div key={s.competenceId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {s.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${compLevelBadgeClass(s.level)}`}>
                          {s.level}
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white w-8 text-right">
                          {s.displayScore}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${Math.max(2, s.finalScore * 10)}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.competenceScores.map((s) => {
              const info = COMPETENCES.find((c) => c.id === s.competenceId);
              const recText =
                s.level === 'Destaque'
                  ? info?.recommendations.destaque
                  : s.level === 'Consistente'
                  ? info?.recommendations.consistente
                  : info?.recommendations.emDesenvolvimento;
              return (
                <div key={s.competenceId} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 style={{ fontFamily: FONT }} className="text-sm font-bold text-slate-900 dark:text-white">
                        {s.name}
                      </h4>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${compLevelBadgeClass(s.level)}`}>
                        {s.level}
                      </span>
                    </div>
                    <span className="font-mono text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                      {s.displayScore}
                    </span>
                  </div>
                  {info && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                      <p><strong className="text-slate-800 dark:text-slate-100">O que é:</strong> {info.whatItIs}</p>
                      <p><strong className="text-slate-800 dark:text-slate-100">Por que importa:</strong> {info.whyImportant}</p>
                      <p><strong className="text-slate-800 dark:text-slate-100">Recomendação para seu nível:</strong> {recText}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ABA 4: PLANO DE AÇÃO (PDI) */}
      {tab === 'pdi' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
              Prioridades da Roda da Vida (3 Áreas de Foco)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.wheelPdiPriorities.map((p) => (
                <div key={p.areaKey} className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900 dark:text-white">{p.areaLabel}</span>
                    <span className="font-mono font-bold text-rose-700 dark:text-rose-300">{p.score.toFixed(1)}</span>
                  </div>
                  <div className="font-bold text-rose-800 dark:text-rose-200">{p.title}</div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{p.actionPlan}</p>
                  <div className="pt-2 border-t border-rose-200/60 dark:border-rose-900/50 text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5">
                    <div><strong>Frequência:</strong> {p.frequency}</div>
                    <div><strong>Indicador:</strong> {p.metric}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
              Prioridades da Roda das Competências (Top 3 Ações)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.competenceActionPlan.map((p) => (
                <div key={p.competenceId} className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900 dark:text-white">{shortCompetenceLabel(p.name)}</span>
                    <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">{p.displayScore}</span>
                  </div>
                  <div className="font-bold text-indigo-800 dark:text-indigo-200">{p.objective}</div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{p.action}</p>
                  <div className="pt-2 border-t border-indigo-200/60 dark:border-indigo-900/50 text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5">
                    <div><strong>Frequência:</strong> {p.frequency}</div>
                    <div><strong>Indicador:</strong> {p.indicator}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
