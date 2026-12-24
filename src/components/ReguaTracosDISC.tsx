// ============================================================================
// CÁLCULO DOS 12 TRAÇOS DE PERSONALIDADE (NATURAL, ADAPTADO E ATUAL) & RÉGUAS
// ============================================================================

import React from 'react';
import { DISC_TRAIT_DELTA_THRESHOLD } from '../utils/discScale';

export interface DiscScores {
  D: number;
  I: number;
  S: number;
  C: number;
}

export type TraitAreaId = 'relacional' | 'emocional' | 'motivacional' | 'racional';

export interface TraitAreaDef {
  id: TraitAreaId;
  nome: string;
  descricao: string;
  dotClass: string;
  accentTextClass: string;
  headerBgClass: string;
  borderAccentClass: string;
  traitKeys: readonly string[];
}

export const AREAS_TRACOS: readonly TraitAreaDef[] = [
  {
    id: 'relacional',
    nome: 'RELACIONAL',
    descricao: 'Como me relaciono e me conecto com as pessoas.',
    dotClass: 'bg-slate-400 dark:bg-slate-500',
    accentTextClass: 'text-slate-700 dark:text-slate-200',
    headerBgClass: 'bg-slate-50/90 dark:bg-slate-800/50',
    borderAccentClass: 'border-l-slate-300 dark:border-l-slate-600',
    traitKeys: ['Amistoso', 'Cooperativismo', 'Sensitividad'],
  },
  {
    id: 'emocional',
    nome: 'EMOCIONAL',
    descricao: 'Como administro minhas emoções e minha disposição.',
    dotClass: 'bg-slate-400 dark:bg-slate-500',
    accentTextClass: 'text-slate-700 dark:text-slate-200',
    headerBgClass: 'bg-slate-50/90 dark:bg-slate-800/50',
    borderAccentClass: 'border-l-slate-300 dark:border-l-slate-600',
    traitKeys: ['Auto Confianza', 'Paciencia', 'Entusiasmo'],
  },
  {
    id: 'motivacional',
    nome: 'MOTIVACIONAL',
    descricao: 'O que me impulsiona e sustenta minha iniciativa.',
    dotClass: 'bg-slate-400 dark:bg-slate-500',
    accentTextClass: 'text-slate-700 dark:text-slate-200',
    headerBgClass: 'bg-slate-50/90 dark:bg-slate-800/50',
    borderAccentClass: 'border-l-slate-300 dark:border-l-slate-600',
    traitKeys: ['Automotivacion', 'Persistencia', 'Independencia'],
  },
  {
    id: 'racional',
    nome: 'RACIONAL',
    descricao: 'Como analiso, organizo e transformo decisões em ações.',
    dotClass: 'bg-slate-400 dark:bg-slate-500',
    accentTextClass: 'text-slate-700 dark:text-slate-200',
    headerBgClass: 'bg-slate-50/90 dark:bg-slate-800/50',
    borderAccentClass: 'border-l-slate-300 dark:border-l-slate-600',
    traitKeys: ['Exactitud', 'Pensador Objetivo', 'Eficiencia'],
  },
] as const;

export function getAreaByTraitKey(key: string): TraitAreaDef {
  return (
    AREAS_TRACOS.find((area) => area.traitKeys.includes(key)) || AREAS_TRACOS[3]
  );
}

export interface TraitDef {
  key: string;
  nome: string;
  formula: string;
  fatorA: keyof DiscScores;
  fatorB: keyof DiscScores;
  descricao: string;
  areaId: TraitAreaId;
  areaNome: string;
  areaDescricao: string;
}

export const LISTA_TRACOS: TraitDef[] = [
  { key: 'Independencia',    nome: 'Independência',             formula: 'D / C', fatorA: 'D', fatorB: 'C', descricao: 'Capacidade de agir com autonomia sem depender de normas rígidas.', areaId: 'motivacional', areaNome: 'MOTIVACIONAL', areaDescricao: 'O que me impulsiona e sustenta minha iniciativa.' },
  { key: 'Entusiasmo',       nome: 'Entusiasmo',                formula: 'I / S', fatorA: 'I', fatorB: 'S', descricao: 'Intensidade e paixão ao comunicar ideias e energizar o ambiente.', areaId: 'emocional', areaNome: 'EMOCIONAL', areaDescricao: 'Como administro minhas emoções e minha disposição.' },
  { key: 'Amistoso',         nome: 'Amabilidade / Sociabilidade', formula: 'I / D', fatorA: 'I', fatorB: 'D', descricao: 'Postura calorosa, acessível e voltada a construir relacionamentos.', areaId: 'relacional', areaNome: 'RELACIONAL', areaDescricao: 'Como me relaciono e me conecto com as pessoas.' },
  { key: 'Cooperativismo',   nome: 'Cooperativismo',            formula: 'C / D', fatorA: 'C', fatorB: 'D', descricao: 'Tendência a apoiar processos colaborativos em vez de disputa.', areaId: 'relacional', areaNome: 'RELACIONAL', areaDescricao: 'Como me relaciono e me conecto com as pessoas.' },
  { key: 'Exactitud',        nome: 'Exatidão & Rigor',          formula: 'C / I', fatorA: 'C', fatorB: 'I', descricao: 'Atenção minuciosa a normas, precisão e qualidade dos dados.', areaId: 'racional', areaNome: 'RACIONAL', areaDescricao: 'Como analiso, organizo e transformo decisões em ações.' },
  { key: 'Automotivacion',   nome: 'Automotivação',             formula: 'D / S', fatorA: 'D', fatorB: 'S', descricao: 'Iniciativa própria e impulso enérgico para gerar resultados.', areaId: 'motivacional', areaNome: 'MOTIVACIONAL', areaDescricao: 'O que me impulsiona e sustenta minha iniciativa.' },
  { key: 'Auto Confianza',   nome: 'Autoconfiança',             formula: 'I / C', fatorA: 'I', fatorB: 'C', descricao: 'Segurança expressiva e crença na própria capacidade.', areaId: 'emocional', areaNome: 'EMOCIONAL', areaDescricao: 'Como administro minhas emoções e minha disposição.' },
  { key: 'Sensitividad',     nome: 'Sensibilidade Interpessoal', formula: 'C / S', fatorA: 'C', fatorB: 'S', descricao: 'Percepção de sutilezas no ambiente e empatia com a equipe.', areaId: 'relacional', areaNome: 'RELACIONAL', areaDescricao: 'Como me relaciono e me conecto com as pessoas.' },
  { key: 'Pensador Objetivo', nome: 'Pensamento Objetivo',       formula: 'S / I', fatorA: 'S', fatorB: 'I', descricao: 'Avaliação de situações com neutralidade e foco em evidências.', areaId: 'racional', areaNome: 'RACIONAL', areaDescricao: 'Como analiso, organizo e transformo decisões em ações.' },
  { key: 'Persistencia',     nome: 'Persistência & Tenacidade',  formula: 'S / C', fatorA: 'S', fatorB: 'C', descricao: 'Determinação e resiliência para manter o rumo em tarefas longas.', areaId: 'motivacional', areaNome: 'MOTIVACIONAL', areaDescricao: 'O que me impulsiona e sustenta minha iniciativa.' },
  { key: 'Paciencia',        nome: 'Paciência & Serenidade',     formula: 'S / D', fatorA: 'S', fatorB: 'D', descricao: 'Tolerância a ritmos lentos e habilidade de lidar com pressões.', areaId: 'emocional', areaNome: 'EMOCIONAL', areaDescricao: 'Como administro minhas emoções e minha disposição.' },
  { key: 'Eficiencia',       nome: 'Eficiência Executiva',      formula: 'D / I', fatorA: 'D', fatorB: 'I', descricao: 'Foco pragmático em concluir objetivos com economia de tempo.', areaId: 'racional', areaNome: 'RACIONAL', areaDescricao: 'Como analiso, organizo e transformo decisões em ações.' },
];

export interface TraitResult {
  key: string;
  nome: string;
  formula: string;
  descricao: string;
  areaId?: TraitAreaId;
  areaNome?: string;
  areaDescricao?: string;
  u: number;      // Valor Natural (0 a 100)
  m: number;      // Valor Adaptado (0 a 100)
  atual: number;  // Valor Atual Consolidado (0 a 100)
  delta: number;  // m - u
}

/**
 * Calcula os 12 traços para Natural (U), Adaptado (M) e Atual
 */
export function calcular12Tracos(uScores: DiscScores, mScores: DiscScores): TraitResult[] {
  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
  const diff = (a: number, b: number) => clamp(50 + (a - b) / 2);

  return LISTA_TRACOS.map(t => {
    const uVal = diff(uScores[t.fatorA], uScores[t.fatorB]);
    const mVal = diff(mScores[t.fatorA], mScores[t.fatorB]);
    const atualVal = Math.round((uVal + mVal) / 2);
    const delta = mVal - uVal;

    return {
      key: t.key,
      nome: t.nome,
      formula: t.formula,
      descricao: t.descricao,
      areaId: t.areaId,
      areaNome: t.areaNome,
      areaDescricao: t.areaDescricao,
      u: uVal,
      m: mVal,
      atual: atualVal,
      delta: delta,
    };
  });
}

interface ReguaTracosDISCProps {
  tracos: TraitResult[];
}

export const ReguaTracosDISC: React.FC<ReguaTracosDISCProps> = ({ tracos }) => {
  const byKey = new Map<string, TraitResult>();
  tracos.forEach((t) => byKey.set(t.key, t));

  const gruposPorArea = AREAS_TRACOS.map((area) => ({
    area,
    items: area.traitKeys
      .map((k) => byKey.get(k))
      .filter((item): item is TraitResult => Boolean(item)),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden font-sans">
      {/* Cabeçalho com Natural, Adaptado e Atual */}
      <div className="grid grid-cols-12 bg-slate-50/80 dark:bg-[#070D19] text-[11px] font-bold text-slate-500 dark:text-slate-400 p-3.5 border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider">
        <div className="col-span-3 sm:col-span-3">TRAÇO DE PERSONALIDADE</div>
        <div className="col-span-4 sm:col-span-4 text-center flex items-center justify-center gap-1.5 flex-wrap">
          <span>ESCALA (0 A 100) —</span>
          <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 lowercase text-[10px]">
             [<span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span> nat vs
             <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span> adapt vs
             <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> <strong className="text-emerald-600 dark:text-emerald-400 font-bold">atual</strong>]
          </span>
        </div>
        <div className="col-span-2 sm:col-span-2 text-center">MODULAÇÃO NO CARGO</div>
        <div className="col-span-3 sm:col-span-3 text-right">NAT / ADAPT / A</div>
      </div>

      {/* Lista das 12 Linhas Organizadas nas 4 Áreas Oficiais */}
      <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
        {gruposPorArea.map(({ area, items }) => (
          <div key={area.id}>
            {/* Faixa de Identificação da Área */}
            <div
              className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-3.5 sm:px-4 py-2 border-l-4 border-b border-b-slate-100 dark:border-b-slate-800/80 ${area.borderAccentClass} ${area.headerBgClass}`}
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${area.dotClass}`} />
                  <span className={`text-[11px] font-black uppercase tracking-wider ${area.accentTextClass}`}>
                    {area.nome}
                  </span>
                </span>
                <span className="text-[11px] text-slate-600 dark:text-slate-300">
                  {area.descricao}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                {items.length} forças
              </span>
            </div>

            {/* As 3 Forças da Área (Layout Original Preservado) */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {items.map((item) => {
                const minPos = Math.min(item.u, item.m);
                const maxPos = Math.max(item.u, item.m);
                const segWidth = maxPos - minPos;

                return (
                  <div
                    key={item.key}
                    className="grid grid-cols-12 items-center p-3 sm:px-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors text-xs"
                  >
                    {/* Nome do Traço */}
                    <div className="col-span-3 sm:col-span-3 pr-2">
                      <div className="font-bold text-slate-900 dark:text-white leading-tight">{item.nome}</div>
                    </div>

                    {/* Régua Visual com Natural, Adaptado e Atual */}
                    <div className="col-span-4 sm:col-span-4 px-2">
                      <div className="relative h-3.5 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 overflow-visible">
                        {/* Marcador Central 50% (Neutro) */}
                        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300 dark:bg-slate-600 z-0" />

                        {/* Faixa Sombreada entre Natural e Adaptado */}
                        {segWidth > 0 && (
                          <div
                            className="absolute top-0 bottom-0 bg-blue-200/50 dark:bg-blue-900/40 rounded-full z-1"
                            style={{
                              left: `${minPos}%`,
                              width: `${segWidth}%`,
                            }}
                          />
                        )}

                        {/* Ponto Azul: Natural */}
                        <div
                          className="absolute top-1/2 -mt-1.5 w-3 h-3 rounded-full bg-blue-600 border-2 border-white dark:border-slate-900 shadow-xs z-10 -ml-1.5 transition-all"
                          style={{ left: `${item.u}%` }}
                          title={`Natural: ${item.u}`}
                        />

                        {/* Ponto Laranja: Adaptado */}
                        <div
                          className="absolute top-1/2 -mt-1.5 w-3 h-3 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900 shadow-xs z-10 -ml-1.5 transition-all"
                          style={{ left: `${item.m}%` }}
                          title={`Adaptado: ${item.m}`}
                        />

                        {/* Ponto Verde: Atual (Destaque principal) */}
                        <div
                          className="absolute top-1/2 -mt-2 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-md z-20 -ml-1.5 transition-all"
                          style={{ left: `${item.atual}%` }}
                          title={`Atual: ${item.atual}`}
                        />
                      </div>
                    </div>

                    {/* Coluna Central: (Expandido, Reprimido, Confortável) */}
                    <div className="col-span-2 sm:col-span-2 flex items-center justify-center px-1">
                      {item.delta > DISC_TRAIT_DELTA_THRESHOLD ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-700 shadow-2xs">
                          ▲ Expandido
                        </span>
                      ) : item.delta < -DISC_TRAIT_DELTA_THRESHOLD ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-300 dark:border-purple-700 shadow-2xs">
                          ▼ Reprimido
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 shadow-2xs">
                          ● Confortável
                        </span>
                      )}
                    </div>

                    {/* Coluna Numérica: NAT / ADAPT / A */}
                    <div className="col-span-3 sm:col-span-3 text-right font-mono flex items-center justify-end gap-1.5">
                      <span className="text-blue-600 dark:text-blue-400 font-bold" title="Natural">{item.u}</span>
                      <span className="text-slate-300 dark:text-slate-600">/</span>
                      <span className="text-amber-600 dark:text-amber-400 font-bold" title="Adaptado">{item.m}</span>
                      <span className="text-slate-300 dark:text-slate-600">/</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold" title="Atual">{item.atual}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ml-1 ${
                          item.delta > DISC_TRAIT_DELTA_THRESHOLD
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : item.delta < -DISC_TRAIT_DELTA_THRESHOLD
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                        title={`Variação Δ: ${item.delta > 0 ? `+${item.delta}` : item.delta}`}
                      >
                        {item.delta > 0 ? `+${item.delta}` : item.delta}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReguaTracosDISC;
