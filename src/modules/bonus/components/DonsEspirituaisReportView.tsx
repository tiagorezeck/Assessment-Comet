import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Compass,
  GitMerge,
  Info,
  Layers,
  ListChecks,
  Network,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  StandardPrecisionRuler,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardReportShell,
  useReportTheme,
} from '../../../components/report-standard';
import type { BonusAssessmentResult, InstrumentCatalogEntry } from '../types/bonus';
import {
  DONS_GROUPS,
  DONS_INTERPRETATION_BANDS,
  DONS_MATURITY_CAUTIONS,
  DONS_METADATA,
  DONS_MINISTERIAL_PATHS,
  DONS_ORDERED_CODES,
  type DomCode,
  type DomGroupId,
} from '../data/donsEspirituaisData';
import {
  evaluateDonsEspirituais,
  selectRelevantComplementarities,
  type DonsGiftScore,
} from '../engine/donsEspirituaisScoring';
import { BonusDossierModal } from './BonusDossierModal';
import { DonsNetworkGraph } from './DonsNetworkGraph';

interface DonsEspirituaisReportViewProps {
  result: BonusAssessmentResult;
  catalogEntry: InstrumentCatalogEntry | null;
  onRetake?: () => void;
  onClose?: () => void;
}

const GROUP_COLOR: Record<DomGroupId, string> = {
  espirituais: '#4F46E5',
  ministeriais: '#0F766E',
  operacionais: '#D97706',
};

const BAND_BAR_COLOR: Record<string, string> = {
  baixa: '#94A3B8',
  discreta: '#64748B',
  moderada: '#F59E0B',
  elevada: '#0F766E',
  muito_elevada: '#059669',
};

function getBandBadgeClass(bandId: string): string {
  switch (bandId) {
    case 'muito_elevada':
    case 'elevada':
      return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    case 'moderada':
      return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  }
}

export const DonsEspirituaisReportView: React.FC<DonsEspirituaisReportViewProps> = ({
  result,
  catalogEntry,
  onRetake,
  onClose,
}) => {
  const { isDark } = useReportTheme();
  const accentHex = '#D97706';
  const [dossierOpen, setDossierOpen] = useState(false);
  const [groupFilter, setGroupFilter] = useState<'all' | DomGroupId>('all');

  const evalData = useMemo(() => {
    try {
      return evaluateDonsEspirituais(result.answers || {});
    } catch {
      return null;
    }
  }, [result.answers]);

  const generationDate = useMemo(() => {
    try {
      return new Date(result.completedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return undefined;
    }
  }, [result.completedAt]);

  const complementarities = useMemo(
    () => (evalData ? selectRelevantComplementarities(evalData.gifts) : []),
    [evalData]
  );

  const giftByCode = useMemo(() => {
    const map = new Map<DomCode, DonsGiftScore>();
    evalData?.gifts.forEach((g) => map.set(g.code, g));
    return map;
  }, [evalData]);

  const highlightedCodes = useMemo(
    () => new Set<DomCode>(evalData?.highlightedGifts.map((g) => g.code) ?? []),
    [evalData]
  );

  const filteredAllGifts = useMemo(() => {
    if (!evalData) return [];
    if (groupFilter === 'all') return evalData.gifts;
    return evalData.gifts.filter((g) => g.groupId === groupFilter);
  }, [evalData, groupFilter]);

  const chartData = useMemo(() => {
    if (!evalData) return [];
    return evalData.gifts.map((g) => ({
      code: g.code,
      label: `${g.code} · ${g.name}`,
      short: g.name,
      score: g.rawScore,
      pct: Math.round(g.percentage * 100) / 100,
      pctLabel: g.percentageFormatted,
      band: g.bandLabel,
      rank: g.rank,
      isTied: g.isTied,
      isHighlighted: highlightedCodes.has(g.code),
      refs: DONS_METADATA[g.code].biblicalReferences.map((r) => r.reference).join(' · '),
      color: GROUP_COLOR[g.groupId],
    }));
  }, [evalData, highlightedCodes]);

  // Radar 1: 5 eixos teológicos (média descritiva % apenas para visualização de tendência por categoria)
  const theologicalRadarData = useMemo(() => {
    if (!evalData) return [];
    const avgPct = (codes: DomCode[]) => {
      const items = codes
        .map((c) => giftByCode.get(c))
        .filter((x): x is DonsGiftScore => Boolean(x));
      if (!items.length) return 0;
      return Math.round((items.reduce((s, x) => s + x.percentage, 0) / items.length) * 10) / 10;
    };
    return [
      { axis: 'Revelação\n(1 Co 12)', label: 'Revelação (R, Q, P)', value: avgPct(['R', 'Q', 'P']), fullMark: 100 },
      { axis: 'Poder\n(1 Co 12)', label: 'Poder (O, N, M)', value: avgPct(['O', 'N', 'M']), fullMark: 100 },
      { axis: 'Vocais\n(1 Co 12)', label: 'Vocais (H, L, K)', value: avgPct(['H', 'L', 'K']), fullMark: 100 },
      { axis: 'Ministeriais\n(Ef 4)', label: 'Ministeriais (J, T, I, G, S)', value: avgPct(['J', 'T', 'I', 'G', 'S']), fullMark: 100 },
      { axis: 'Operacionais\n(Rm 12)', label: 'Operacionais (F, E, D, C, B, A)', value: avgPct(['F', 'E', 'D', 'C', 'B', 'A']), fullMark: 100 },
    ];
  }, [evalData, giftByCode]);

  // Radar 2: Top 8 dons individuais
  const top8RadarData = useMemo(() => {
    if (!evalData) return [];
    return evalData.gifts.slice(0, 8).map((g) => ({
      axis: g.name.length > 15 ? `${g.name.slice(0, 14)}…` : g.name,
      fullName: `${g.code} · ${g.name}`,
      score: g.rawScore,
      pct: Math.round(g.percentage * 100) / 100,
      pctLabel: g.percentageFormatted,
      fullMark: 15,
    }));
  }, [evalData]);

  // Distribuição pelas 5 faixas operacionais COMET
  const bandDistributionData = useMemo(() => {
    if (!evalData) return [];
    return DONS_INTERPRETATION_BANDS.map((b) => {
      const items = evalData.gifts.filter((g) => g.bandId === b.id);
      return {
        id: b.id,
        range: `${b.min}–${b.max} pts`,
        label: b.label,
        count: items.length,
        names: items.map((i) => i.name).join(', ') || 'Nenhum',
        color: BAND_BAR_COLOR[b.id] || '#64748B',
      };
    });
  }, [evalData]);

  if (!evalData) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 flex items-center justify-center">
        <div className="max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            Respostas incompletas para gerar o relatório
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            O relatório de Dons Espirituais exige todas as 100 respostas válidas (valores inteiros de 0 a 3, cinco respostas por dom).
          </p>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-extrabold cursor-pointer"
            >
              Voltar
            </button>
          )}
        </div>
      </div>
    );
  }

  const {
    gifts,
    topGifts,
    topScore,
    highlightedGifts,
    highlightMode,
    highlightRuleLabel,
    tiedGroups,
    tieNote,
  } = evalData;

  const recommendedPaths = DONS_MINISTERIAL_PATHS.map((path) => {
    const scores = path.relatedCodes
      .map((c) => giftByCode.get(c))
      .filter((x): x is DonsGiftScore => Boolean(x));
    const avg = scores.length
      ? scores.reduce((sum, s) => sum + s.rawScore, 0) / scores.length
      : 0;
    const peak = scores.length ? Math.max(...scores.map((s) => s.rawScore)) : 0;
    const refs = Array.from(
      new Set(
        path.relatedCodes.flatMap((c) => DONS_METADATA[c].biblicalReferences.map((r) => r.reference))
      )
    ).slice(0, 3);
    return { ...path, related: scores, avg, peak, refs };
  }).sort((a, b) => b.avg - a.avg || b.peak - a.peak);

  const heroBadges = [
    {
      label: highlightMode === 'above_80' ? `Dons > 80% (${highlightedGifts.length})` : `Top 5 Dons (${highlightedGifts.length})`,
      value:
        highlightedGifts.length === 1
          ? `${highlightedGifts[0].name} (${highlightedGifts[0].rawScore}/15)`
          : `${highlightedGifts[0].rawScore}/15 a ${highlightedGifts[highlightedGifts.length - 1].rawScore}/15`,
      colorHex: accentHex,
    },
    ...highlightedGifts.slice(0, 3).map((g) => ({
      label: `${g.rank}º · ${g.groupName.split(' ')[1]}`,
      value: `${g.name} (${g.percentageFormatted})`,
      colorHex: GROUP_COLOR[g.groupId],
    })),
  ];

  const axisTickColor = isDark ? '#CBD5E1' : '#334155';
  const gridColor = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(100,116,139,0.22)';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#CBD5E1',
    borderRadius: '12px',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  const sections: StandardReportSection[] = [
    {
      id: 'cap01_identificacao',
      orderLabel: '01',
      label: 'Identificação',
      title: 'Capítulo 1 — Identificação',
      subtitle: 'Dados do participante, escopo do instrumento e orientações de leitura',
      icon: <Info className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Ficha da Avaliação
              </div>
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">Participante</dt>
                  <dd className="font-bold text-slate-900 dark:text-white text-right">{result.participantName}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">Data da avaliação</dt>
                  <dd className="font-bold text-slate-900 dark:text-white text-right">{generationDate || '—'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">Instrumento</dt>
                  <dd className="font-bold text-slate-900 dark:text-white text-right">DONS ESPIRITUAIS</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">Estrutura</dt>
                  <dd className="font-mono font-bold text-slate-900 dark:text-white text-right">100 itens · 20 dons</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Objetivo do Teste
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Auxiliar no autoconhecimento espiritual e na identificação das manifestações dos 20 dons distribuídos entre espirituais (1 Coríntios 12), ministeriais (Efésios 4) e operacionais (Romanos 12), oferecendo clareza para reflexão e desenvolvimento no serviço cristão.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 p-5 space-y-2">
            <div className="text-xs font-black text-amber-900 dark:text-amber-200 uppercase tracking-wider">
              Orientações de Interpretação e Regra de Destaque
            </div>
            <ul className="text-xs sm:text-sm text-amber-950/90 dark:text-amber-100/90 space-y-1.5 list-disc pl-5">
              <li>Cada dom é avaliado individualmente de <strong>0 a 15 pontos</strong> (5 perguntas × escala 0–3: NADA=0, POUCO=1, ÀS VEZES=2, MUITO=3).</li>
              <li><strong>Critério de destaque dos dons:</strong> dons com pontuação <strong>acima de 80% (13 a 15 pontos)</strong> são destacados como forte identificação; <strong>caso nenhum ultrapasse 80%</strong>, destacam-se os <strong>5 maiores em pontuação</strong> (preservando empates na 5ª posição).</li>
              <li><strong>Não existe pontuação geral de espiritualidade</strong> — os 20 dons nunca são somados para classificar maturidade ou fé.</li>
              <li><strong>Empates são preservados</strong> na mesma posição, sem desempate artificial.</li>
              <li>Pontuação baixa <strong>não significa ausência do dom</strong>; pontuação alta <strong>não equivale a maturidade espiritual</strong>.</li>
              <li>As faixas interpretativas são <strong>parâmetros operacionais do Assessment COMET</strong> — não são classificações bíblicas nem normas cientificamente validadas.</li>
              <li>Este instrumento é <strong>independente</strong> e não deve ser cruzado automaticamente com testes de personalidade (DISC, Big Five, SCARF ou outros).</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              <strong>Transparência sobre a fonte:</strong> As 100 perguntas, a escala Likert, a matriz A–T e os 3 grupos teológicos seguem fielmente as especificações da <em>Apostila Atualizada Escola de Dons</em>. Como o arquivo PDF completo (págs. 1–78) não foi anexado ao ambiente, as descrições e orientações abaixo distinguem claramente as <strong>referências bíblicas</strong> das <strong>sínteses operacionais do Assessment COMET</strong>, sem atribuir citações literais inexistentes à autora.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'cap02_compreendendo',
      orderLabel: '02',
      label: '3 Grupos',
      title: 'Capítulo 2 — Compreendendo os Dons',
      subtitle: 'Dons Espirituais (1 Co 12), Dons Ministeriais (Ef 4) e Dons Operacionais (Rm 12)',
      icon: <Layers className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-5">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Os dons são concedidos por Deus para a <strong>edificação do Corpo de Cristo</strong>, o aperfeiçoamento mútuo e o serviço cristão em amor (1 Coríntios 12:7; Efésios 4:12; 1 Pedro 4:10). A organização utilizada neste instrumento preserva separadamente os <strong>20 dons</strong> em três grupos bíblicos distintos — sem fundir dons semelhantes como <em>Profecia</em> e <em>Profeta</em>, nem <em>Ensino</em> e <em>Mestre</em>.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {DONS_GROUPS.map((grp) => (
              <div
                key={grp.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-1 rounded-lg text-[11px] font-black text-white"
                    style={{ backgroundColor: grp.accentHex }}
                  >
                    {grp.foundation}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                    {grp.giftCodes.length} dons
                  </span>
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900 dark:text-white">{grp.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {grp.summary}
                  </p>
                </div>

                {grp.subgroups ? (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {grp.subgroups.map((sg) => (
                      <div key={sg.id} className="space-y-1">
                        <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                          {sg.title}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{sg.description}</p>
                        <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5 pl-4 list-disc">
                          {sg.giftCodes.map((code) => (
                            <li key={code}>
                              <strong>{code}</strong> — {DONS_METADATA[code].name}{' '}
                              <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                                ({DONS_METADATA[code].biblicalReferences[0]?.reference})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800 pl-4 list-disc">
                    {grp.giftCodes.map((code) => (
                      <li key={code}>
                        <strong>{code}</strong> — {DONS_METADATA[code].name}{' '}
                        <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                          ({DONS_METADATA[code].biblicalReferences[0]?.reference})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/25 p-4 text-xs sm:text-sm text-indigo-950 dark:text-indigo-100 space-y-1">
            <div className="font-black">Distinções Essenciais Preservadas</div>
            <p>
              <strong>Profecia (H) ≠ Profeta (T):</strong> Profecia é um dom vocal espiritual (1 Co 12 e 14:3) voltado à edificação, exortação e consolação; Profeta é um dom ministerial (Ef 4) caracterizado por chamado persistente de exortação firme e alinhamento ético do Corpo.
            </p>
            <p>
              <strong>Ensino (E) ≠ Mestre (S):</strong> Ensino é um dom operacional (Rm 12) ligado à didática, preparo e clareza na comunicação prática; Mestre é um dom ministerial (Ef 4) voltado à profundidade doutrinária e formação madura de discípulos e ensinadores.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'cap03_panorama',
      orderLabel: '03',
      label: 'Gráficos & Panorama',
      title: 'Capítulo 3 — Gráficos e Panorama dos 20 Dons',
      subtitle: 'Barras com linha de corte de 80%, radares, rede interativa, faixas e ranking completo com referências bíblicas',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-6">
          {/* Highlight rule banner */}
          <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/35 p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1">
              <div className="font-black">{highlightRuleLabel}</div>
              <div>
                Dons em destaque:{' '}
                <strong>
                  {highlightedGifts
                    .map((g) => `${g.name} (${g.rawScore}/15 · ${g.percentageFormatted})`)
                    .join(' · ')}
                </strong>
              </div>
              {tieNote && <div className="text-xs opacity-90">{tieNote}</div>}
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {DONS_GROUPS.map((g) => (
              <span key={g.id} className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: g.accentHex }} />
                {g.title} ({g.foundation})
              </span>
            ))}
          </div>

          {/* 1. Horizontal Bar Chart with 80% ReferenceLine */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                1. Pontuação Individual dos 20 Dons (0 a 15 pontos)
              </div>
              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                Linha vertical em 12 pts = 80% (acima disso = destaque)
              </span>
            </div>
            <div className="w-full h-[640px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 26, right: 32, left: 16, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    type="number"
                    domain={[0, 15]}
                    ticks={[0, 3, 6, 9, 12, 15]}
                    tick={{ fontSize: 11, fill: axisTickColor }}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={190}
                    tick={{ fontSize: 11, fill: axisTickColor }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: any, _name: any, props: any) => [
                      `${value}/15 (${props.payload.pctLabel}) · ${props.payload.band} · Ref.: ${props.payload.refs}`,
                      `${props.payload.rank}º lugar${props.payload.isTied ? ' (empate)' : ''}${props.payload.isHighlighted ? ' ★' : ''}`,
                    ]}
                  />
                  <ReferenceLine
                    x={12}
                    stroke="#D97706"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    label={{
                      value: '80% (12 pts)',
                      position: 'top',
                      fill: isDark ? '#FCD34D' : '#B45309',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]} maxBarSize={22}>
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.color}
                        fillOpacity={entry.isHighlighted ? 1 : 0.58}
                        stroke={entry.isHighlighted ? (isDark ? '#FCD34D' : '#92400E') : 'none'}
                        strokeWidth={entry.isHighlighted ? 1.5 : 0}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2 & 3. Two Radar Charts side-by-side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-2 min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                2. Radar dos Grupos e Subgrupos Teológicos (%)
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Média descritiva em % por categoria bíblica apenas para leitura visual — não representa soma geral de espiritualidade.
              </p>
              <div className="w-full h-[320px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={theologicalRadarData} outerRadius="72%">
                    <PolarGrid stroke={gridColor} />
                    <PolarAngleAxis
                      dataKey="axis"
                      tick={{ fontSize: 10.5, fill: axisTickColor, fontWeight: 700 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      ticks={[25, 50, 80, 100]}
                      tick={{ fontSize: 9.5, fill: axisTickColor }}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value: any, _name: any, props: any) => [
                        `${String(value).replace('.', ',')}%`,
                        props.payload.label,
                      ]}
                    />
                    <Radar
                      name="Média do grupo"
                      dataKey="value"
                      stroke="#4F46E5"
                      strokeWidth={2.5}
                      fill="#4F46E5"
                      fillOpacity={0.28}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-2 min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                3. Radar dos 8 Maiores Dons (0 a 15 pts)
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Comparação visual do equilíbrio entre as 8 pontuações individuais mais altas nesta aplicação.
              </p>
              <div className="w-full h-[320px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={top8RadarData} outerRadius="72%">
                    <PolarGrid stroke={gridColor} />
                    <PolarAngleAxis
                      dataKey="axis"
                      tick={{ fontSize: 10.5, fill: axisTickColor, fontWeight: 700 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 15]}
                      ticks={[3, 6, 9, 12, 15]}
                      tick={{ fontSize: 9.5, fill: axisTickColor }}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value: any, _name: any, props: any) => [
                        `${value}/15 (${props.payload.pctLabel})`,
                        props.payload.fullName,
                      ]}
                    />
                    <Radar
                      name="Pontuação"
                      dataKey="score"
                      stroke="#D97706"
                      strokeWidth={2.5}
                      fill="#D97706"
                      fillOpacity={0.3}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 4. Interactive SVG Network / Constellation Graph */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <Network className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              4. Rede / Constelação dos 20 Dons e Sinergias Reais
            </div>
            <DonsNetworkGraph
              gifts={gifts}
              highlightedCodes={highlightedCodes}
              highlightMode={highlightMode}
              complementarities={complementarities}
              groupColors={GROUP_COLOR}
            />
          </div>

          {/* 5. Band Distribution Chart */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              5. Distribuição dos 20 Dons por Faixa Operacional COMET
            </div>
            <div className="w-full h-[240px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bandDistributionData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="range"
                    tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 700 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: axisTickColor }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: any, _name: any, props: any) => [
                      `${value} dom(ns): ${props.payload.names}`,
                      props.payload.label,
                    ]}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                    {bandDistributionData.map((b) => (
                      <Cell key={b.id} fill={b.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Nota: estas faixas são parâmetros interpretativos operacionais do sistema, não classificações bíblicas nem normas cientificamente validadas.
            </p>
          </div>

          {/* 6. Complete ranking table WITH biblical references */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Ranking Completo dos 20 Dons com Referências Bíblicas
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 uppercase text-[10px] font-black tracking-wider">
                <tr>
                  <th className="px-4 py-3">Posição</th>
                  <th className="px-4 py-3">Cód.</th>
                  <th className="px-4 py-3">Dom</th>
                  <th className="px-4 py-3">Grupo</th>
                  <th className="px-4 py-3">Referências Bíblicas</th>
                  <th className="px-4 py-3 text-right">Pontos</th>
                  <th className="px-4 py-3 text-right">% Real</th>
                  <th className="px-4 py-3">Faixa Operacional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {gifts.map((g) => {
                  const isHi = highlightedCodes.has(g.code);
                  const refs = DONS_METADATA[g.code].biblicalReferences;
                  return (
                    <tr
                      key={g.code}
                      className={isHi ? 'bg-amber-50/55 dark:bg-amber-950/20' : ''}
                    >
                      <td className="px-4 py-2.5 font-mono font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {g.rank}º{g.isTied ? ' (Empate)' : ''}
                      </td>
                      <td
                        className="px-4 py-2.5 font-mono font-black"
                        style={{ color: GROUP_COLOR[g.groupId] }}
                      >
                        {g.code}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{g.name}</span>
                          {isHi && (
                            <span className="px-1.5 py-0.5 rounded-sm bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[10px] font-black">
                              {highlightMode === 'above_80' ? '>80%' : 'Top 5'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                        {g.subgroupName ? `${g.groupName} · ${g.subgroupName}` : g.groupName}
                      </td>
                      <td className="px-4 py-2.5 text-amber-800 dark:text-amber-300 font-semibold">
                        {refs.map((r) => r.reference).join(' · ')}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-right text-slate-900 dark:text-white whitespace-nowrap">
                        {g.rawScore}/15
                      </td>
                      <td className="px-4 py-2.5 font-mono text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {g.percentageFormatted}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${getBandBadgeClass(g.bandId)}`}
                        >
                          {g.bandLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    {
      id: 'cap04_destaques',
      orderLabel: '04',
      label: 'Destaques',
      title: 'Capítulo 4 — Análise dos Dons em Destaque',
      subtitle:
        highlightMode === 'above_80'
          ? 'Análise aprofundada em 10 pontos dos dons com pontuação acima de 80% (13–15 pts)'
          : 'Análise aprofundada em 10 pontos dos 5 maiores dons (incluindo empate na 5ª posição)',
      icon: <Award className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            <strong>{highlightRuleLabel}</strong>{' '}
            {highlightMode === 'above_80'
              ? 'Estes dons apresentam a identificação mais expressiva nesta aplicação (> 80%).'
              : 'Como nenhum dom superou 80% (13 pontos ou mais), os 5 resultados mais elevados são apresentados abaixo para aprofundamento.'}
            {tiedGroups.length > 0 && (
              <span className="block mt-1 text-xs text-amber-700 dark:text-amber-300">
                Empates preservados no ranking geral:{' '}
                {tiedGroups
                  .map((tg) => `${tg.rank}º (${tg.score}/15: ${tg.names.join(', ')})`)
                  .join(' · ')}
                .
              </span>
            )}
          </div>

          {highlightedGifts.map((g) => {
            const meta = DONS_METADATA[g.code];
            return (
              <div
                key={g.code}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <div
                      className="text-[11px] font-black uppercase tracking-wider"
                      style={{ color: GROUP_COLOR[g.groupId] }}
                    >
                      {g.groupName}
                      {g.subgroupName ? ` · ${g.subgroupName}` : ''}
                    </div>
                    <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                      <span>
                        {g.code} · {meta.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-[11px] font-black border border-amber-300 dark:border-amber-700">
                        {highlightMode === 'above_80' ? 'Acima de 80%' : 'Top 5'}
                      </span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {meta.biblicalReferences.map((r) => (
                        <span
                          key={r.reference}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60 text-[11px] font-bold"
                        >
                          <BookOpen className="w-3 h-3" />
                          {r.reference}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-black text-xl text-slate-900 dark:text-white">
                      {g.rawScore}/15{' '}
                      <span className="text-sm text-slate-500">({g.percentageFormatted})</span>
                    </div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${getBandBadgeClass(g.bandId)}`}
                    >
                      {g.rank}º · {g.bandLabel}
                      {g.isTied ? ' (Empate)' : ''}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="space-y-1">
                    <div className="font-black text-slate-900 dark:text-white">
                      1–3. Definição Operacional (COMET)
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {meta.definition}
                    </p>
                  </div>
                  <div className="space-y-1 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-800/50 p-3">
                    <div className="font-black text-amber-900 dark:text-amber-200">
                      4. Fundamentação Bíblica
                    </div>
                    <ul className="space-y-1 text-slate-800 dark:text-slate-200">
                      {meta.biblicalReferences.map((r) => (
                        <li key={r.reference}>
                          <strong>{r.reference}</strong> — {r.relationToGift}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1">
                    <div className="font-black text-slate-900 dark:text-white">
                      5. Características Associadas
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                      {meta.characteristics.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1">
                    <div className="font-black text-slate-900 dark:text-white">
                      6. Manifestação na Vida Cotidiana
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                      {meta.everydayManifestations.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1">
                    <div className="font-black text-slate-900 dark:text-white">
                      7. Possíveis Aplicações Ministeriais
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                      {meta.ministerialApplications.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1">
                    <div className="font-black text-slate-900 dark:text-white">
                      8. Como Desenvolver Este Dom
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                      {meta.howToDevelop.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1 rounded-xl bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-800/50 p-3">
                    <div className="font-black text-rose-800 dark:text-rose-200">
                      9. Cuidados e Perigos
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-rose-950/90 dark:text-rose-100/90">
                      {meta.cautionsAndPerils.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-200/70 dark:border-indigo-800/50 p-3">
                    <div className="font-black text-indigo-800 dark:text-indigo-200">
                      10. Perguntas de Reflexão Individual
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-indigo-950/90 dark:text-indigo-100/90">
                      {meta.reflectionQuestions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: 'cap05_individuais',
      orderLabel: '05',
      label: 'Todos os 20',
      title: 'Capítulo 5 — Análise Individual dos 20 Dons',
      subtitle: 'Leitura específica de cada um dos 20 dons com referências bíblicas, inclusive aqueles com menor pontuação',
      icon: <ListChecks className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'Todos (20)' },
                { id: 'espirituais', label: 'Espirituais (9)' },
                { id: 'ministeriais', label: 'Ministeriais (5)' },
                { id: 'operacionais', label: 'Operacionais (6)' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setGroupFilter(btn.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  groupFilter === btn.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredAllGifts.map((g) => {
              const meta = DONS_METADATA[g.code];
              const isHi = highlightedCodes.has(g.code);
              return (
                <div
                  key={g.code}
                  className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 space-y-3 ${
                    isHi
                      ? 'border-amber-300 dark:border-amber-700'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div
                        className="text-[11px] font-black uppercase tracking-wider"
                        style={{ color: GROUP_COLOR[g.groupId] }}
                      >
                        {g.code} · {g.groupName}
                        {g.subgroupName ? ` · ${g.subgroupName}` : ''} · Questões{' '}
                        {meta.questionNumbers.join(', ')}
                      </div>
                      <h4 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                        <span>{meta.name}</span>
                        {isHi && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-[10px] font-black border border-amber-300 dark:border-amber-700">
                            {highlightMode === 'above_80' ? 'Destaque > 80%' : 'Top 5'}
                          </span>
                        )}
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {meta.biblicalReferences.map((r) => (
                          <span
                            key={r.reference}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 text-[10.5px] font-bold"
                          >
                            <BookOpen className="w-3 h-3" />
                            {r.reference}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-black text-base text-slate-900 dark:text-white">
                        {g.rawScore}/15 · {g.percentageFormatted}
                      </div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${getBandBadgeClass(g.bandId)}`}
                      >
                        {g.rank}º · {g.bandLabel}
                        {g.isTied ? ' (Empate)' : ''}
                      </span>
                    </div>
                  </div>

                  <StandardPrecisionRuler
                    value={g.percentage}
                    accentColor={GROUP_COLOR[g.groupId]}
                    ticks={[20, 40, 60, 80]}
                    size="sm"
                  />

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>Definição:</strong> {meta.definition}
                  </p>
                  <p className="text-xs sm:text-sm italic text-slate-600 dark:text-slate-400">
                    “{meta.motivationalText}”
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <strong className="text-slate-900 dark:text-white">Exercício do dom:</strong>{' '}
                      <span className="text-slate-600 dark:text-slate-300">
                        {meta.exerciseGuidance}
                      </span>
                    </div>
                    <div>
                      <strong className="text-slate-900 dark:text-white">Base bíblica:</strong>{' '}
                      <span className="text-slate-600 dark:text-slate-300">
                        {meta.biblicalReferences
                          .map((r) => `${r.reference} (${r.relationToGift})`)
                          .join(' ')}
                      </span>
                    </div>
                    <div>
                      <strong className="text-slate-900 dark:text-white">
                        Desenvolvimento prático:
                      </strong>{' '}
                      <span className="text-slate-600 dark:text-slate-300">
                        {meta.howToDevelop.join(' ')}
                      </span>
                    </div>
                    <div>
                      <strong className="text-rose-700 dark:text-rose-300">
                        Perigos e cuidados:
                      </strong>{' '}
                      <span className="text-slate-600 dark:text-slate-300">
                        {meta.cautionsAndPerils.join(' ')}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-indigo-800 dark:text-indigo-200 bg-indigo-50/60 dark:bg-indigo-950/25 rounded-xl px-3 py-2">
                    <strong>Reflexão:</strong> {meta.reflectionQuestions[0]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'cap06_combinacoes',
      orderLabel: '06',
      label: 'Combinações',
      title: 'Capítulo 6 — Combinações e Complementaridades',
      subtitle: 'Leitura das sinergias a partir das suas pontuações reais (não são fórmulas obrigatórias)',
      icon: <GitMerge className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Os exemplos abaixo ilustram possibilidades de atuação conjunta a partir das suas{' '}
            <strong>pontuações reais</strong>. Eles não são combinações obrigatórias nem fórmulas
            bíblicas — e não cruzam seus resultados com testes de personalidade.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {complementarities.map((c) => {
              const statusLabel =
                c.status === 'forte_sinergia'
                  ? 'Sinergia elevada nos seus dados'
                  : c.status === 'sinergia_em_desenvolvimento'
                  ? 'Complementaridade moderada'
                  : 'Possibilidade para observação futura';
              const badgeCls =
                c.status === 'forte_sinergia'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : c.status === 'sinergia_em_desenvolvimento'
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
              const refs = Array.from(
                new Set([
                  ...DONS_METADATA[c.codes[0]].biblicalReferences.map((r) => r.reference),
                  ...DONS_METADATA[c.codes[1]].biblicalReferences.map((r) => r.reference),
                ])
              ).slice(0, 3);

              return (
                <div
                  key={c.title}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">{c.title}</h4>
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${badgeCls}`}>
                      {statusLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-700 dark:text-slate-300">
                    <span>
                      {c.giftA.name}: <strong>{c.giftA.rawScore}/15</strong>
                    </span>
                    <span>+</span>
                    <span>
                      {c.giftB.name}: <strong>{c.giftB.rawScore}/15</strong>
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    Base bíblica: {refs.join(' · ')}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {c.synergy}
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    <strong>Ponto de atenção:</strong> {c.attention}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'cap07_maturidade',
      orderLabel: '07',
      label: 'Cuidados',
      title: 'Capítulo 7 — Maturidade e Cuidados no Exercício dos Dons',
      subtitle: 'Os 10 alertas essenciais para exercer os dons com amor, humildade e responsabilidade',
      icon: <ShieldAlert className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/25 p-4 text-xs sm:text-sm text-rose-950 dark:text-rose-100">
            <strong>Princípio central:</strong> Não confunda pontuação elevada ou manifestação
            intensa de dons com maturidade espiritual. O fruto do Espírito e o amor (1 Coríntios 13;
            Gálatas 5:22–23) permanecem como padrão essencial do caráter cristão.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {DONS_MATURITY_CAUTIONS.map((item, idx) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-slate-900 dark:text-white">
                    {idx + 1}. {item.title}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                    {item.biblicalRef}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'cap08_possibilidades',
      orderLabel: '08',
      label: 'Ministérios',
      title: 'Capítulo 8 — Possibilidades Ministeriais',
      subtitle: 'Caminhos a investigar com sua liderança local (não são designações automáticas)',
      icon: <Compass className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            As áreas abaixo são ordenadas pela afinidade média dos seus resultados atuais. Elas
            representam <strong>caminhos a explorar e conversar com seu pastor ou líder local</strong>{' '}
            — jamais uma designação ministerial automática.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {recommendedPaths.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">{p.title}</h4>
                  <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                    média {p.avg.toFixed(1).replace('.', ',')}/15
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{p.description}</p>
                <div className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                  Ref.: {p.refs.join(' · ')}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                  Dons correlatos: {p.related.map((r) => `${r.name} (${r.rawScore})`).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'cap09_biblica',
      orderLabel: '09',
      label: 'Base Bíblica',
      title: 'Capítulo 9 — Fundamentação Bíblica Completa',
      subtitle: 'Referências por livro, capítulo, versículo, contextualização e relação com cada um dos 20 dons',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: accentHex,
      render: () => (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            As passagens abaixo são apresentadas com livro, capítulo, versículo, contextualização e
            relação com cada dom (sem reprodução literal de tradução protegida).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {DONS_ORDERED_CODES.map((code) => {
              const meta = DONS_METADATA[code];
              const g = giftByCode.get(code);
              const isHi = highlightedCodes.has(code);
              return (
                <div
                  key={code}
                  className={`rounded-2xl border bg-white dark:bg-slate-900 p-4 space-y-2 ${
                    isHi
                      ? 'border-amber-300 dark:border-amber-700'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>
                        {code} · {meta.name}
                      </span>
                      {g && (
                        <span className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          ({g.rawScore}/15 · {g.percentageFormatted})
                        </span>
                      )}
                    </h4>
                    <span
                      className="text-[10px] font-bold uppercase"
                      style={{ color: GROUP_COLOR[meta.groupId] }}
                    >
                      {meta.groupName.split(' (')[0]}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {meta.biblicalReferences.map((ref) => (
                      <div
                        key={ref.reference}
                        className="border-l-2 pl-2.5 border-amber-400 space-y-0.5"
                      >
                        <div className="font-bold text-slate-900 dark:text-white">
                          {ref.book} {ref.chapter}:{ref.verses}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          <strong>Contexto:</strong> {ref.context}
                        </div>
                        <div className="text-slate-700 dark:text-slate-300">
                          <strong>Relação com o dom:</strong> {ref.relationToGift}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId={result.cometTestId}
      testName="DONS ESPIRITUAIS — Identificação e Desenvolvimento dos Dons"
      instrumentLabel="Bônus · Fase 1 · Propósito, Resiliência e Dons"
      reportSubtitle="9 Capítulos · 20 Dons (1 Co 12 · Ef 4 · Rm 12) · Instrumento Independente"
      participantName={result.participantName}
      generationDate={generationDate}
      accentHex={accentHex}
      completeSubtitle="Identificação e Desenvolvimento dos Dons — 100 itens · 20 dons · 9 capítulos"
      pdfFileNamePrefix="Dons_Espirituais"
      onRetake={onRetake}
      onClose={onClose}
      footerLabel="Assessment COMET · Dons Espirituais (Escola de Dons · 100 itens)"
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex={accentHex}
          participantName={result.participantName}
          profileCode="20 DONS"
          profileTitle={
            topGifts.length === 1
              ? `Maior identificação: ${topGifts[0].name} (${topGifts[0].percentageFormatted})`
              : `Empate no topo: ${topGifts.length} dons (${topScore}/15)`
          }
          scoreBadges={heroBadges}
          summarySubtitle="Leitura Individual por Dom · Síntese da Sua Avaliação"
          summaryText={highlightRuleLabel}
          summaryBody={
            <div className="space-y-4 pt-2">
              <div className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-100 leading-relaxed">
                <p>
                  <strong>{result.participantName}</strong>, nesta aplicação dos 100 itens do
                  instrumento <strong>Dons Espirituais</strong>,{' '}
                  {highlightMode === 'above_80'
                    ? 'os dons com pontuação acima de 80% (forte identificação) são:'
                    : 'nenhum dom ultrapassou 80%; os maiores resultados em pontuação são:'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {highlightedGifts.map((g) => {
                    const refs = DONS_METADATA[g.code].biblicalReferences;
                    return (
                      <div
                        key={g.code}
                        className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/10 p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-slate-900 dark:text-white text-xs sm:text-sm">
                            {g.rank}º {g.name}
                          </span>
                          <span className="font-mono font-black text-xs text-amber-700 dark:text-amber-300">
                            {g.rawScore}/15 · {g.percentageFormatted}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-indigo-700 dark:text-cyan-200 flex items-center gap-1 flex-wrap">
                          <BookOpen className="w-3 h-3 shrink-0" />
                          <span>{refs.map((r) => r.reference).join(' · ')}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-200 pt-1">
                  Todos os 20 dons foram calculados individualmente, sem somatório geral de
                  espiritualidade e preservando todos os empates. Encare este relatório como ponto
                  de partida para oração, estudo bíblico, diálogo com seu pastor ou líder local e
                  experimentação responsável no serviço cristão.
                </p>
              </div>

              <div className="rounded-xl border border-indigo-200 dark:border-indigo-400/30 bg-indigo-50/75 dark:bg-indigo-950/35 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <div className="font-black text-indigo-950 dark:text-indigo-100 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
                    Reflexão Bíblica Final — 1 Pedro 4:10–11 &amp; 1 Coríntios 13
                  </div>
                  <p className="text-indigo-900/90 dark:text-indigo-200 leading-relaxed">
                    O propósito final de todo dom não é destaque pessoal, mas a edificação mútua em
                    amor, humildade, responsabilidade e maturidade, para que Deus seja glorificado em
                    Jesus Cristo.
                  </p>
                </div>
                {catalogEntry && (
                  <button
                    type="button"
                    onClick={() => setDossierOpen(true)}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-white/10 text-xs font-extrabold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/20 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Dossiê Metodológico</span>
                  </button>
                )}
              </div>
            </div>
          }
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="space-y-2.5 w-full">
              <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Top 5 Resultados Atuais
              </div>
              {gifts.slice(0, 5).map((g) => {
                const firstRef = DONS_METADATA[g.code].biblicalReferences[0]?.reference;
                const isHi = highlightedCodes.has(g.code);
                return (
                  <div key={g.code} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                        {g.rank}º {g.name}
                        {g.isTied ? ' (emp.)' : ''}
                        {isHi && highlightMode === 'above_80' ? ' ★' : ''}
                        {firstRef ? (
                          <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-300 ml-1.5">
                            ({firstRef})
                          </span>
                        ) : null}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white shrink-0">
                        {g.rawScore}/15 ({g.percentageFormatted})
                      </span>
                    </div>
                    <StandardPrecisionRuler
                      value={g.percentage}
                      accentColor={GROUP_COLOR[g.groupId]}
                      ticks={[20, 40, 60, 80]}
                      size="sm"
                    />
                  </div>
                );
              })}
            </div>
          }
        />
      )}
      sections={sections}
      extraModals={
        <BonusDossierModal
          entry={dossierOpen ? catalogEntry : null}
          onClose={() => setDossierOpen(false)}
        />
      }
    />
  );
};
