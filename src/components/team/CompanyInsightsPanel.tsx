import React, { useMemo, useState } from 'react';
import { DiscStyle, Scores } from '../../types/disc';
import { FONT, SANS, T } from '../../data/discData';
import {
  CompanyAnalyticsSnapshot,
  TARGET_ROLE_PRESETS,
  computeRoleFitRanking,
} from '../../modules/interrelations/multiTestEnricher';
import {
  Building2,
  Target,
  HeartPulse,
  ShieldAlert,
  CheckCircle2,
  Sliders,
  Sparkles,
  ArrowRight,
  Users,
} from 'lucide-react';

interface CompanyInsightsPanelProps {
  analytics: CompanyAnalyticsSnapshot;
  onSelectDepartmentFilter?: (department: string) => void;
  selectedDepartment?: string;
  onOpenTestsLinks?: () => void;
}

export const CompanyInsightsPanel: React.FC<CompanyInsightsPanelProps> = ({
  analytics,
  onSelectDepartmentFilter,
  selectedDepartment = 'all',
  onOpenTestsLinks,
}) => {
  const [activeSubView, setActiveSubView] = useState<'departments' | 'rolefit' | 'psychosocial'>('departments');

  // Estado da Calculadora Perfil x Cargo
  const [selectedPresetId, setSelectedPresetId] = useState<string>(TARGET_ROLE_PRESETS[0].id);
  const [customTarget, setCustomTarget] = useState<Scores>(TARGET_ROLE_PRESETS[0].targetScores);

  const activeTargetScores = useMemo(() => {
    if (selectedPresetId === 'custom') return customTarget;
    return (
      TARGET_ROLE_PRESETS.find((p) => p.id === selectedPresetId)?.targetScores ||
      TARGET_ROLE_PRESETS[0].targetScores
    );
  }, [selectedPresetId, customTarget]);

  const roleFitRanking = useMemo(() => {
    return computeRoleFitRanking(analytics.uniqueDiscMembers, activeTargetScores);
  }, [analytics.uniqueDiscMembers, activeTargetScores]);

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const found = TARGET_ROLE_PRESETS.find((p) => p.id === id);
    if (found) setCustomTarget(found.targetScores);
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6"
    >
      {/* Cabeçalho e Navegação Interna */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Inteligência Estratégica da Empresa</span>
          </div>
          <h3 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Setores, Fit de Cargos &amp; Clima Organizacional
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Diagnóstico progressivo: os comparativos por setor e fit de vaga funcionam já com o DISC; os indicadores psicossociais são enriquecidos automaticamente conforme outros testes são aplicados.
          </p>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-x-auto no-scrollbar shrink-0">
          <button
            type="button"
            onClick={() => setActiveSubView('departments')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubView === 'departments'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Setores ({analytics.departments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubView('rolefit')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubView === 'rolefit'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Fit Cargo × Perfil</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubView('psychosocial')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeSubView === 'psychosocial'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Clima &amp; Psicossocial</span>
          </button>
        </div>
      </div>

      {/* ── SUBVISÃO 1: COMPARATIVO POR SETOR / DEPARTAMENTO ── */}
      {activeSubView === 'departments' && (
        <div className="space-y-4">
          {analytics.departments.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
              Ainda não há colaboradores com avaliação DISC concluída para segmentar por setor.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {analytics.departments.map((dept) => {
                const isSelected = selectedDepartment === dept.department;
                return (
                  <div
                    key={dept.department}
                    onClick={() =>
                      onSelectDepartmentFilter?.(isSelected ? 'all' : dept.department)
                    }
                    className={`p-5 rounded-2xl border transition-all space-y-3.5 ${
                      onSelectDepartmentFilter ? 'cursor-pointer' : ''
                    } ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 shadow-sm'
                        : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {dept.department}
                        </h4>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Users className="w-3 h-3" />
                          <span>
                            {dept.count} {dept.count === 1 ? 'colaborador' : 'colaboradores'}
                          </span>
                          <span>·</span>
                          <span style={{ color: T[dept.dominantStyle].hex }} className="font-bold">
                            Predomínio {dept.dominantStyle}
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shrink-0">
                        Equilíbrio {dept.balanceScore}%
                      </span>
                    </div>

                    {/* Barra Segmentada DISC do Setor */}
                    <div className="h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                      {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((st) => {
                        const pct = dept.percentages[st];
                        if (pct === 0) return null;
                        return (
                          <div
                            key={st}
                            style={{ width: `${pct}%`, background: T[st].hex }}
                            title={`${T[st].label} (${st}): ${pct}%`}
                          />
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
                      {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((st) => (
                        <div
                          key={st}
                          className="py-1 px-1.5 rounded-lg bg-white dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800"
                        >
                          <span className="font-black" style={{ color: T[st].hex }}>
                            {st}
                          </span>{' '}
                          <span className="font-mono text-slate-600 dark:text-slate-300">
                            {dept.percentages[st]}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── SUBVISÃO 2: ADERÊNCIA PERFIL × CARGO (FIT DA VAGA) ── */}
      {activeSubView === 'rolefit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Configuração do Cargo Alvo */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                Cargo ou Função de Referência
              </label>
              <select
                value={selectedPresetId}
                onChange={(e) => handleSelectPreset(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                {TARGET_ROLE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
                <option value="custom">Personalizado (Ajustar Réguas)</option>
              </select>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                {selectedPresetId === 'custom'
                  ? 'Ajuste manualmente a intensidade ideal de cada fator DISC para a função desejada.'
                  : TARGET_ROLE_PRESETS.find((p) => p.id === selectedPresetId)?.description}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Régua Comportamental Ideal</span>
                </span>
                <span className="font-mono text-slate-400">0–100%</span>
              </div>

              {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((dim) => (
                <div key={dim} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold" style={{ color: T[dim].hex }}>
                      {dim} · {T[dim].label}
                    </span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {activeTargetScores[dim]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={95}
                    value={activeTargetScores[dim]}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSelectedPresetId('custom');
                      setCustomTarget((prev) => ({ ...prev, [dim]: val }));
                    }}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Ranking de Aderência dos Colaboradores */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Ranking de Aderência da Equipe ({roleFitRanking.length} avaliados)
              </span>
              <span className="text-[11px] text-slate-400">Calculado pela proximidade aos 4 eixos DISC</span>
            </div>

            <div className="max-h-[360px] overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
              {roleFitRanking.map((item, idx) => {
                const st = item.member.primaryStyle;
                const badgeColor =
                  item.fitPercent >= 78
                    ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                    : item.fitPercent >= 62
                    ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800'
                    : 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800';

                return (
                  <div
                    key={item.member.id}
                    className="p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono font-black text-slate-400 w-5 shrink-0">
                        #{idx + 1}
                      </span>
                      <span
                        style={{ background: T[st].hex }}
                        className="w-8 h-8 rounded-xl text-white text-xs font-black flex items-center justify-center shrink-0"
                      >
                        {item.member.blendKey || st}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                          {item.member.participantName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.member.department || 'Geral'} · Maior sintonia em{' '}
                          <strong style={{ color: T[item.strongestMatchDim].hex }}>
                            {item.strongestMatchDim}
                          </strong>{' '}
                          · Maior diferença em{' '}
                          <strong style={{ color: T[item.biggestGapDim].hex }}>
                            {item.biggestGapDim}
                          </strong>{' '}
                          ({item.biggestGapValue} pts)
                        </div>
                      </div>
                    </div>

                    <div className={`px-3 py-1 rounded-xl border text-xs font-black font-mono tabular-nums shrink-0 ${badgeColor}`}>
                      {item.fitPercent}% Fit
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── SUBVISÃO 3: CLIMA & RISCOS PSICOSSOCIAIS (PROGRESSIVO) ── */}
      {activeSubView === 'psychosocial' && (
        <div className="space-y-4">
          {!analytics.psychosocial.hasAnyData ? (
            <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                  <HeartPulse className="w-4 h-4" />
                  <span>Painel Pronto para Ativação Progressiva</span>
                </div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Sua empresa está utilizando apenas o DISC no momento
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Quando colaboradores concluírem os testes de <strong>PERMA (Bem-Estar &amp; Florescimento)</strong>, <strong>DERS-36 (Regulação Emocional)</strong> ou <strong>SCARF (Neurociência Social)</strong>, esta área exibirá automaticamente médias coletivas de clima, sinais de desgaste e principais gatilhos sociais do time — sem expor diagnósticos clínicos individuais.
                </p>
              </div>
              {onOpenTestsLinks && (
                <button
                  type="button"
                  onClick={onOpenTestsLinks}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shrink-0 shadow-xs"
                >
                  <span>Enviar Testes em Testes e Links</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Termômetro Geral */}
              <div
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 flex-wrap ${
                  analytics.psychosocial.overallClimateLevel === 'saudavel'
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                }`}
              >
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  {analytics.psychosocial.overallClimateLevel === 'saudavel' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <span>
                    {analytics.psychosocial.overallClimateLevel === 'saudavel'
                      ? 'Clima Organizacional Saudável com base nas avaliações complementares recebidas.'
                      : 'Sinais de Atenção Psicossocial detectados nas médias coletivas — recomenda-se escuta ativa e revisão de cargas.'}
                  </span>
                </div>
                <span className="text-[11px] font-mono font-semibold opacity-80">
                  Leitura agregada e anônima de equipe
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* PERMA */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                      PERMA · Bem-Estar
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {analytics.psychosocial.permaCount} resp.
                    </span>
                  </div>
                  {analytics.psychosocial.permaAvgWellbeing !== null ? (
                    <>
                      <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                        {analytics.psychosocial.permaAvgWellbeing} <span className="text-xs font-normal text-slate-400">/ 10</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                        <div>Emoção Negativa Média: <strong>{analytics.psychosocial.permaAvgNegativeEmotion}</strong> / 10</div>
                        <div>Solidão Média: <strong>{analytics.psychosocial.permaAvgLoneliness}</strong> / 10</div>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-400 py-2">Nenhuma resposta PERMA ainda.</div>
                  )}
                </div>

                {/* DERS-36 */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                      DERS-36 · Regulação
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {analytics.psychosocial.dersCount} resp.
                    </span>
                  </div>
                  {analytics.psychosocial.dersAvgDysregulationPct !== null ? (
                    <>
                      <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                        {analytics.psychosocial.dersAvgDysregulationPct}%{' '}
                        <span className="text-xs font-normal text-slate-400">desregulação</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {analytics.psychosocial.dersHighRiskCount === 0
                          ? 'Nenhum colaborador com sobrecarga emocional alta.'
                          : `${analytics.psychosocial.dersHighRiskCount} indicador(es) em faixa de atenção.`}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-400 py-2">Nenhuma resposta DERS-36 ainda.</div>
                  )}
                </div>

                {/* SCARF */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      SCARF · Drivers Sociais
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {analytics.psychosocial.scarfCount} resp.
                    </span>
                  </div>
                  {analytics.psychosocial.scarfTopDomains.length > 0 ? (
                    <div className="space-y-1.5 pt-1">
                      {analytics.psychosocial.scarfTopDomains.slice(0, 3).map((d, i) => (
                        <div key={d.domain} className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {i + 1}. {d.label}
                          </span>
                          <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                            {d.avgScore} pts
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 py-2">Nenhuma resposta SCARF ainda.</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
