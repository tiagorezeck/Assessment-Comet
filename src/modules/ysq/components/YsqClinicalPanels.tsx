import React from 'react';
import {
  AssessmentReport,
  DomainScoreResult,
  SchemaScoreResult,
} from '../types/ysq';
import { DOMAINS } from '../data/ysqData';
import { useReportTheme } from '../../../components/report-standard';

export const YsqDomainsOverviewChart: React.FC<{
  domainResults: DomainScoreResult[];
}> = ({ domainResults }) => {
  const { isDark } = useReportTheme();
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.34;
  const count = domainResults.length; // 5

  const getCoord = (idx: number, val: number) => {
    const norm = Math.max(0, Math.min(1, (val - 1) / 5));
    const angle = (idx * Math.PI * 2) / count - Math.PI / 2;
    return {
      x: cx + norm * r * Math.cos(angle),
      y: cy + norm * r * Math.sin(angle),
    };
  };

  const polyPoints = domainResults
    .map((d, idx) => {
      const p = getCoord(idx, d.averageScore);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  const clinicalThreshold = domainResults
    .map((_, idx) => {
      const p = getCoord(idx, 3.6);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Mapa Comparativo dos 5 Domínios Esquemáticos (Jeffrey Young)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Intensidade média por domínio (1.0 a 6.0) vinculada às cinco necessidades emocionais fundamentais da infância
          </p>
        </div>
        <span className="text-[11px] font-mono text-rose-600 dark:text-rose-400 font-semibold shrink-0">
          Referência clínica: &ge; 3.6
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Pentagon Radar */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible max-w-full">
            {[2, 3, 4, 5, 6].map((lvl) => {
              const pts = domainResults
                .map((_, idx) => {
                  const p = getCoord(idx, lvl);
                  return `${p.x},${p.y}`;
                })
                .join(' ');
              return (
                <polygon
                  key={lvl}
                  points={pts}
                  fill="none"
                  stroke={isDark ? '#334155' : '#cbd5e1'}
                  strokeWidth={lvl === 6 ? 1.5 : 1}
                  strokeDasharray={lvl === 6 ? undefined : '3 3'}
                />
              );
            })}

            {domainResults.map((d, idx) => {
              const outer = getCoord(idx, 6);
              const angle = (idx * Math.PI * 2) / count - Math.PI / 2;
              const lx = cx + (r + 24) * Math.cos(angle);
              const ly = cy + (r + 24) * Math.sin(angle);
              return (
                <g key={d.domain.id}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={isDark ? '#334155' : '#cbd5e1'}
                    strokeWidth={1}
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="text-[11px] font-bold fill-slate-700 dark:fill-slate-200"
                  >
                    {d.domain.code}
                  </text>
                </g>
              );
            })}

            <polygon
              points={clinicalThreshold}
              fill="none"
              stroke="#fb7185"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
            <polygon
              points={polyPoints}
              fill="rgba(236, 72, 153, 0.18)"
              stroke="#ec4899"
              strokeWidth={2.5}
            />
            {domainResults.map((d, idx) => {
              const p = getCoord(idx, d.averageScore);
              return (
                <circle
                  key={`dot-${d.domain.id}`}
                  cx={p.x}
                  cy={p.y}
                  r={4.5}
                  fill={d.domain.color}
                  stroke={isDark ? '#0f172a' : '#ffffff'}
                  strokeWidth={2}
                />
              );
            })}
          </svg>
        </div>

        {/* Bars + Unmet Needs */}
        <div className="lg:col-span-7 space-y-3">
          {domainResults.map((d) => {
            const pct = Math.max(4, Math.min(100, ((d.averageScore - 1) / 5) * 100));
            return (
              <div
                key={d.domain.id}
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold text-white shrink-0"
                      style={{ backgroundColor: d.domain.color }}
                    >
                      {d.domain.code}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {d.domain.name}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-extrabold text-slate-900 dark:text-white shrink-0">
                    {d.averageScore.toFixed(2)} / 6.0
                  </span>
                </div>
                <div className="relative w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  {/* Threshold marker at 3.6 -> (3.6-1)/5 = 52% */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-rose-400 z-10"
                    style={{ left: '52%' }}
                    title="Limiar de atenção clínica (3.6)"
                  />
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: d.domain.color }}
                  />
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  <strong>Necessidade nuclear:</strong> {d.domain.coreUnmetNeed}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const YsqSchemasBurdenChart: React.FC<{
  schemas: SchemaScoreResult[];
}> = ({ schemas }) => {
  const sorted = [...schemas].sort((a, b) => b.averageScore - a.averageScore);

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Ranking de Carga e Severidade dos 18 Esquemas (1.0 a 6.0)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ordenação direta do padrão mais ativo ao mais silencioso, destacando itens extremos (&ge; 5 na escala YSQ-S3)
          </p>
        </div>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
          Linha tracejada = 3.6 (Ativação Clínica)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
        {sorted.map((item) => {
          const pct = Math.max(4, Math.min(100, ((item.averageScore - 1) / 5) * 100));
          const isActive = item.severity === 'high' || item.severity === 'very_high';
          const barColor = isActive
            ? '#E11D48'
            : item.severity === 'moderate'
            ? '#D97706'
            : '#059669';

          return (
            <div key={item.schema.id} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mr-1">
                    [{item.schema.code}]
                  </span>
                  {item.schema.name}
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                  {item.averageScore.toFixed(1)}
                  {item.highItemsCount > 0 && (
                    <span className="ml-1 text-[10px] text-rose-600 dark:text-rose-400">
                      ({item.highItemsCount}/5 extremos)
                    </span>
                  )}
                </span>
              </div>
              <div className="relative h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-rose-500/80 z-10"
                  style={{ left: '52%' }}
                />
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const YsqCopingAndModesSection: React.FC<{
  report: AssessmentReport;
}> = ({ report }) => {
  const leadSchema =
    report.activeSchemas[0] ||
    [...report.schemaResults].sort((a, b) => b.averageScore - a.averageScore)[0];
  const topDomain = [...report.domainResults].sort(
    (a, b) => b.averageScore - a.averageScore
  )[0];
  const topDomainInfo = DOMAINS.find((d) => d.id === topDomain?.domain.id);

  const schemaModes = [
    {
      name: 'Criança Vulnerável (ou Zangada / Impulsiva)',
      role: 'Modo Emocional Primário',
      description:
        'Ativa quando uma necessidade emocional básica não foi acolhida — traz medo de abandono, sensação de solidão, inadequação ou revolta por injustiça.',
      badgeClass: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900',
    },
    {
      name: 'Crítico Interno (Punitivo ou Exigente)',
      role: 'Voz de Cobrança Internalizada',
      description:
        'Voz interna rígida aprendida de figuras de autoridade que cobra perfeição extrema, provoca culpa por descansar ou pune qualquer falha humana.',
      badgeClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900',
    },
    {
      name: 'Modos Protetores (Desligado / Evitativo / Hipercompensador)',
      role: 'Mecanismos de Defesa',
      description:
        'Estratégias que tentam anestesiar ou esconder a dor da Criança Vulnerável: anestesiar sentimentos no trabalho, agradar em excesso para não conflitar ou controlar tudo.',
      badgeClass: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-900',
    },
    {
      name: 'Adulto Saudável (Meta Terapêutica)',
      role: 'Regulação e Cuidado Realista',
      description:
        'A parte consciente que acolhe a própria vulnerabilidade com respeito, desarma a voz crítica, coloca limites claros aos outros e escolhe ações coerentes com seus valores.',
      badgeClass: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900',
    },
  ];

  return (
    <div className="space-y-6 pt-2">
      {/* 3 Estilos de Enfrentamento */}
      <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Os 3 Estilos de Enfrentamento na Terapia do Esquema (Jeffrey Young)
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
            Um esquema não determina sozinho como você age; diante do mesmo gatilho, Young descreve três formas clássicas de reagir — ilustradas abaixo pelo seu esquema de maior pontuação (<strong>[{leadSchema.schema.code}] {leadSchema.schema.name}</strong>, média {leadSchema.averageScore.toFixed(1)}):
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <span className="font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[11px] block">
              1. Resignação / Submissão
            </span>
            <p className="text-slate-500 dark:text-slate-400">
              Aceitar o esquema como verdade absoluta e repetir escolhas que confirmam a crença.
            </p>
            <p className="text-slate-800 dark:text-slate-200 pt-1 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
              {leadSchema.schema.copingStyles.surrender}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <span className="font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider text-[11px] block">
              2. Evitação Esquemática
            </span>
            <p className="text-slate-500 dark:text-slate-400">
              Fugir de situações, conversas ou memórias que possam despertar a dor do esquema.
            </p>
            <p className="text-slate-800 dark:text-slate-200 pt-1 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
              {leadSchema.schema.copingStyles.avoidance}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <span className="font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider text-[11px] block">
              3. Hipercompensação
            </span>
            <p className="text-slate-500 dark:text-slate-400">
              Agir no extremo oposto tentando provar que a crença é falsa por meio de controle ou força excessiva.
            </p>
            <p className="text-slate-800 dark:text-slate-200 pt-1 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
              {leadSchema.schema.copingStyles.overcompensation}
            </p>
          </div>
        </div>
      </div>

      {/* Modos Esquemáticos */}
      <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Modos Esquemáticos: O Que Acontece no Momento do Conflito
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
            Enquanto os 18 esquemas são padrões estáveis aprendidos ao longo da vida, os <strong>Modos</strong> descrevem o estado emocional ativo no aqui e agora. No seu domínio de maior atenção ({topDomainInfo?.name || 'geral'}), o objetivo clínico é fortalecer o <strong>Adulto Saudável</strong> para cuidar das suas necessidades reais sem cair nos modos reativos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          {schemaModes.map((m) => (
            <div
              key={m.name}
              className={`p-4 rounded-xl border ${m.badgeClass} space-y-1`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">{m.name}</span>
                <span className="text-[10px] font-mono opacity-85 shrink-0">{m.role}</span>
              </div>
              <p className="opacity-90 leading-relaxed">{m.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
