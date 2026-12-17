import React from 'react';
import {
  ArrowUpRight,
  Compass,
  ExternalLink,
  FileText,
  Layers,
  Target,
  Users,
} from 'lucide-react';
import { T } from '../../../data/discData';
import { DiscStyle } from '../../../types/disc';
import {
  IanAction,
  IanContextSnapshot,
  IanVisualWidgetType,
} from '../types';

interface IanVisualInsightsProps {
  widget: IanVisualWidgetType;
  snapshot: IanContextSnapshot;
  onExecuteAction: (action: IanAction) => void;
}

export const IanVisualInsights: React.FC<IanVisualInsightsProps> = ({
  widget,
  snapshot,
  onExecuteAction,
}) => {
  if (!widget || widget === 'none') return null;

  if (widget === 'results_overview') {
    const recent = snapshot.completedRecords.slice(0, 4);
    if (recent.length === 0) {
      return (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <FileText className="w-3.5 h-3.5 text-[#F26522]" />
              <span>Painel de Resultados Reais</span>
            </div>
            <span className="text-xs font-mono tabular-nums text-zinc-500">0 concluídos</span>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Você ainda não possui avaliações concluídas registradas neste perfil. Assim que finalizar seu primeiro instrumento, seus gráficos e relatórios aparecerão aqui.
          </p>
          {snapshot.unlockedTestIds.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onExecuteAction({
                  id: 'vis_launch_first',
                  type: 'launch_test',
                  label: `Iniciar ${snapshot.unlockedTestIds[0].toUpperCase()}`,
                  testId: snapshot.unlockedTestIds[0],
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#dc5618] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Começar avaliação liberada</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
            <FileText className="w-4 h-4 text-[#F26522]" />
            <span>Avaliações Concluídas ({snapshot.completedRecords.length})</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onExecuteAction({
                id: 'vis_all_results',
                type: 'open_my_results',
                label: 'Ver todos os resultados',
              })
            }
            className="text-xs font-bold text-[#F26522] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Abrir lista completa</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {recent.map((rec) => (
            <div
              key={rec.recordId}
              className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    {rec.shortName} · {rec.dimensionName}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-zinc-400">
                    {new Date(rec.completedAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5 truncate">
                  {rec.keyInsight}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onExecuteAction({
                    id: `vis_open_${rec.recordId}`,
                    type: 'open_report',
                    label: `Abrir ${rec.shortName}`,
                    recordId: rec.recordId,
                    testId: rec.testId,
                  })
                }
                className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center cursor-pointer"
              >
                <span>Ver relatório</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (widget === 'dimension_progress') {
    return (
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
            <Layers className="w-4 h-4 text-[#F26522]" />
            <span>Mapa das Dimensões COMET</span>
          </div>
          <span className="text-[11px] font-mono tabular-nums text-zinc-500">
            {snapshot.dimensionProgress.reduce((s, d) => s + d.completedCount, 0)} instrumento(s) concluído(s)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {snapshot.dimensionProgress.map((dim) => {
            const pct =
              dim.totalActiveCount > 0
                ? Math.round((dim.completedCount / dim.totalActiveCount) * 100)
                : 0;
            return (
              <button
                key={dim.dimensionId}
                type="button"
                onClick={() =>
                  onExecuteAction({
                    id: `vis_dim_${dim.dimensionId}`,
                    type: 'open_area',
                    label: `Explorar ${dim.dimensionName}`,
                    areaId: dim.dimensionId,
                  })
                }
                className="text-left p-3 rounded-xl border border-zinc-200/90 dark:border-zinc-800 hover:border-[#F26522]/60 bg-zinc-50/70 dark:bg-zinc-950/60 transition-colors cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    {dim.dimensionName}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {dim.completedCount}/{dim.totalActiveCount}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F26522] transition-all"
                    style={{ width: `${Math.max(pct, dim.completedCount > 0 ? 8 : 0)}%` }}
                  />
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                  <span>{dim.unlockedCount} liberado(s)</span>
                  <span className="text-[#F26522] font-semibold inline-flex items-center gap-0.5">
                    Abrir <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (widget === 'pdi_summary') {
    const disc = snapshot.latestDiscRecord;
    return (
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
            <Target className="w-4 h-4 text-[#F26522]" />
            <span>Plano de Desenvolvimento Individual (PDI)</span>
          </div>
          {snapshot.hasAnyPdi && (
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Disponível nos seus relatórios
            </span>
          )}
        </div>

        {disc ? (
          <div className="space-y-3">
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Baseado no perfil <strong>{disc.primaryStyle}</strong>
              {disc.blendKey ? ` (${disc.blendKey})` : ''} de {disc.participantName} — D:
              <span className="font-mono tabular-nums"> {disc.scores.D}%</span> · I:
              <span className="font-mono tabular-nums"> {disc.scores.I}%</span> · S:
              <span className="font-mono tabular-nums"> {disc.scores.S}%</span> · C:
              <span className="font-mono tabular-nums"> {disc.scores.C}%</span>.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onExecuteAction({
                    id: 'vis_open_pdi_disc',
                    type: 'open_pdi',
                    label: 'Abrir meu PDI agora',
                    recordId: disc.id,
                    testId: 'disc',
                  })
                }
                className="px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#dc5618] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Abrir PDI no Relatório DISC</span>
              </button>
              {snapshot.latestIeRecord && (
                <button
                  type="button"
                  onClick={() =>
                    onExecuteAction({
                      id: 'vis_open_pdi_ie',
                      type: 'open_report',
                      label: 'Abrir PDI Emocional (IE)',
                      recordId: snapshot.latestIeRecord!.id,
                      testId: 'ie',
                    })
                  }
                  className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Abrir PDI de Inteligência Emocional</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Seu PDI estruturado nasce automaticamente após concluir o DISC ou instrumentos como Inteligência Emocional (IE) e Reação à Frustração.
            </p>
            <button
              type="button"
              onClick={() =>
                onExecuteAction({
                  id: 'vis_pdi_start_disc',
                  type: 'launch_test',
                  label: 'Iniciar Avaliação DISC',
                  testId: 'disc',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Iniciar DISC para gerar meu PDI</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (widget === 'team_overview' && snapshot.permissions.canManageTeam && snapshot.teamSummary) {
    const team = snapshot.teamSummary;
    const totalDisc = team.uniqueDiscCount || 0;
    return (
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
            <Users className="w-4 h-4 text-[#F26522]" />
            <span>Panorama Real do Time · {team.companyName}</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-zinc-500">
            {team.totalUniqueCollaborators} pessoas · {team.totalCompanyTests} testes
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((style) => {
            const count = team.styleCounts[style] || 0;
            const pct = totalDisc > 0 ? Math.round((count / totalDisc) * 100) : 0;
            return (
              <div
                key={style}
                className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60"
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span style={{ color: T[style].hex }}>
                    {style} · {T[style].label}
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span
                    className="text-lg font-extrabold font-mono tabular-nums"
                    style={{ color: T[style].hex }}
                  >
                    {count}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-zinc-500">
                    ({pct}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() =>
              onExecuteAction({
                id: 'vis_team_matrix',
                type: 'navigate_section',
                label: 'Avaliação DISC do Time',
                sectionId: 'matrix',
              })
            }
            className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Abrir Matriz do Time</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onExecuteAction({
                id: 'vis_team_inter',
                type: 'navigate_section',
                label: 'Interrelações do Time',
                sectionId: 'interrelations',
              })
            }
            className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Abrir Interrelações</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onExecuteAction({
                id: 'vis_team_leaders',
                type: 'navigate_section',
                label: 'Liderança',
                sectionId: 'leaders',
              })
            }
            className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Diagnóstico de Liderança</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return null;
};
