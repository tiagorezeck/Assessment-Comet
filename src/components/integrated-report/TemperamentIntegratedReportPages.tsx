import React, { useMemo } from 'react';
import { A4PageWrapper } from './A4PageWrapper';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
  BlendProfile,
  getCompatibility,
} from '../../modules/temperamentos/original/temperamentProfilesData';
import { TemperamentHeroArt } from '../../modules/temperamentos/original/TemperamentHeroArt';
import { TemperamentRadarSection } from '../../modules/temperamentos/original/TemperamentRadarSection';
import { TemperamentRadialChart } from '../temperamentos/TemperamentRadialChart';
import { TypixChromaticReportTab } from '../temperamentos/TypixChromaticReportTab';
import {
  deriveFallbackTypixFromTemperaments,
  TypixDiscoveryResult,
} from '../../modules/temperamentos/typixDiscoveryData';
import { calculateTraitScores } from '../../modules/temperamentos/temperamentAlgorithm';
import {
  Zap,
  Briefcase,
  Heart,
  Dna,
  Sparkles,
  Check,
  AlertTriangle,
  Compass,
  Users,
} from 'lucide-react';

interface TemperamentIntegratedReportPagesProps {
  personName: string;
  startPage: number;
  scores: {
    D?: number;
    I?: number;
    S?: number;
    C?: number;
  };
  primary: TemperamentKey;
  secondary: TemperamentKey;
  blend: BlendProfile;
  percentages: {
    colerico: number;
    sanguineo: number;
    fleumatico: number;
    melancolico: number;
  };
  typixResult?: TypixDiscoveryResult | null;
}

export const TemperamentIntegratedReportPages: React.FC<TemperamentIntegratedReportPagesProps> = ({
  personName,
  startPage,
  scores,
  primary,
  secondary,
  blend,
  percentages,
  typixResult = null,
}) => {
  const pInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;
  const sInfo = TEMPERAMENTS_BASE[secondary] || TEMPERAMENTS_BASE.colerico;

  // Compatibilidade com o temperamento secundário (ou Colérico se forem idênticos)
  const partnerKey: TemperamentKey = secondary !== primary ? secondary : 'colerico';
  const partnerInfo = TEMPERAMENTS_BASE[partnerKey];
  const compat = getCompatibility(primary, partnerKey);

  const colerico = scores.D ?? 0;
  const sanguineo = scores.I ?? 0;
  const fleumatico = scores.S ?? 0;
  const melancolico = scores.C ?? 0;

  const rawScores = useMemo(
    () => ({
      colerico: scores.D ?? 40,
      sanguineo: scores.I ?? 30,
      fleumatico: scores.S ?? 20,
      melancolico: scores.C ?? 10,
    }),
    [scores]
  );

  const traitAnalysis = useMemo(() => calculateTraitScores(rawScores), [rawScores]);
  const effectiveTypix = useMemo(
    () =>
      typixResult ||
      deriveFallbackTypixFromTemperaments({
        colerico,
        sanguineo,
        fleumatico,
        melancolico,
      }),
    [typixResult, colerico, sanguineo, fleumatico, melancolico]
  );

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 1: CARD HERO DE TEMPERAMENTO & RADAR / DISTRIBUIÇÃO (EXATO IMAGEM 2) */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage}
        areaName="DIMENSÃO TEMPERAMENTO"
        testName="4 TEMPERAMENTOS CLÁSSICOS"
        participantName={personName}
        id="report-test-temperamento"
      >
        <div className="space-y-4">
          {/* Card Principal Hero: Perfil de Temperamento (Referência Imagem 2) */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Coluna Esquerda: Textos, Superpoder e Atenção */}
              <div className="lg:col-span-8 space-y-3.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  <span>Seu Perfil de Temperamento Principal</span>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-serif tracking-tight leading-none">
                    {blend.title}
                  </h3>
                  <div className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-1 font-serif">
                    "{blend.subtitle}"
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  {blend.description}
                </p>

                {/* Dois Callouts: Superpoder & Ponto de Atenção */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      <span>⚡</span>
                      <span>MAIOR SUPERPODER</span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-800 dark:text-slate-200 leading-snug font-medium">
                      {blend.superpower}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/25 space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
                      <span>⚠️</span>
                      <span>PRINCIPAL PONTO DE ATENÇÃO</span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-800 dark:text-slate-200 leading-snug font-medium">
                      {blend.attentionPoint}
                    </p>
                  </div>
                </div>

                {/* Metadados */}
                <div className="pt-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                  <span>Elemento: <strong className="text-slate-900 dark:text-white">{pInfo.elementIcon} {pInfo.element}</strong></span>
                  <span>·</span>
                  <span>{pInfo.eixoTemperatura}</span>
                  <span>·</span>
                  <span>{pInfo.eixoUmidade}</span>
                  <span>·</span>
                  <span>{pInfo.reacao}</span>
                </div>
              </div>

              {/* Coluna Direita: Obra Artística + Frase de Efeito */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center">
                <TemperamentHeroArt
                  primary={primary}
                  secondary={secondary}
                  primaryPercent={percentages[primary]}
                  secondaryPercent={percentages[secondary]}
                />

                <div className="mt-3 w-full max-w-[260px] p-3 rounded-xl bg-amber-50/90 dark:bg-slate-900/90 border border-amber-300/80 dark:border-amber-500/30 shadow-sm">
                  <div className="text-[9px] font-black tracking-wider uppercase text-amber-600 dark:text-amber-400 mb-1 flex items-center justify-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                    <span>Frase de Efeito · {pInfo.name}</span>
                  </div>
                  <blockquote className="italic text-[11px] font-serif text-slate-800 dark:text-slate-200 text-center leading-snug">
                    {pInfo.fraseDeEfeito}
                  </blockquote>
                </div>
              </div>
            </div>
          </div>

          {/* Gráfico de Radar & Distribuição do Perfil (Referência Imagem 2 Inferior) */}
          <TemperamentRadarSection
            scores={{
              colerico,
              sanguineo,
              fleumatico,
              melancolico,
            }}
            percentages={percentages}
            primary={primary}
            secondary={secondary}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 2: VISÃO GERAL + GRÁFICOS DE QUALIDADES E DEBILIDADES           */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 1}
        areaName="DIMENSÃO TEMPERAMENTO"
        testName="VISÃO GERAL & GRÁFICOS COMPORTAMENTAIS"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* ── 1. SEÇÃO VISÃO GERAL DE GRÁFICOS ── */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-1.5">
              <Zap className="w-4 h-4 text-cyan-500" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                1. Mapeamento Comportamental de Qualidades e Debilidades
              </h4>
            </div>

            {/* DOIS GRÁFICOS RADIAIS EMPILHADOS NO RELATÓRIO INTEGRADO */}
            <div className="grid grid-cols-1 gap-6">
              <TemperamentRadialChart
                title="Gráfico 1: QUALIDADES"
                subtitle="Mapeamento de 36 qualidades nos 4 temperamentos"
                mode="qualidades"
                traits={traitAnalysis.qualities}
                primary={primary}
                secondary={secondary}
                showLegend={false}
              />

              <TemperamentRadialChart
                title="Gráfico 2: DEBILIDADES"
                subtitle="Mapeamento de 32 pontos de atenção nos 4 temperamentos"
                mode="debilidades"
                traits={traitAnalysis.debilidades}
                primary={primary}
                secondary={secondary}
                showLegend={false}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {/* Card Essência */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-800 dark:text-white block">
                  A Essência do Temperamento {pInfo.name}
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {blend.description}
                </p>
                <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500 font-medium">
                  <span>Elemento: <strong>{pInfo.elementIcon} {pInfo.element}</strong></span>
                  <span>·</span>
                  <span>Reação: <strong>{pInfo.reacao}</strong></span>
                </div>
              </div>

              {/* Card Eixos Biopsicológicos */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="text-xs font-bold text-slate-800 dark:text-white block flex items-center gap-1.5">
                  <Dna className="w-3.5 h-3.5 text-purple-400" />
                  Eixos Biopsicológicos (Hipócrates & Galeno)
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Temperatura (Ritmo Motor):</span>
                    <strong className="text-amber-600 dark:text-amber-400">{pInfo.eixoTemperatura}</strong>
                  </div>
                  <div className="flex justify-between p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Umidade (Conexão Social):</span>
                    <strong className="text-cyan-600 dark:text-cyan-400">{pInfo.eixoUmidade}</strong>
                  </div>
                  <div className="flex justify-between p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Comportamento em Grupo:</span>
                    <strong className="text-emerald-600 dark:text-emerald-400">Tendência ao vínculo e lealdade</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Estilo Comunicativo e Postura */}
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white block mb-0.5 font-bold uppercase text-[10px] tracking-wider text-amber-600 dark:text-amber-400">
                Estilo Comunicativo e Postura
              </strong>
              {pInfo.comunicacao}
            </div>
          </div>

          {/* ── 2. SEÇÃO FORÇAS & DESAFIOS (UM ABAIXO DO OUTRO) ── */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 pb-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                2. Forças &amp; Desafios
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Forças Nativas */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-500" />
                  Forças Nativas ({pInfo.name})
                </span>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {pInfo.forcas.slice(0, 4).map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Áreas de Desenvolvimento */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Áreas de Desenvolvimento
                </span>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {pInfo.desafios.slice(0, 4).map((d, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Dicas de Práticas de Autodesenvolvimento (3 Blocos) */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                Dicas de Práticas de Autodesenvolvimento
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {pInfo.dicas.map((dica) => (
                  <div
                    key={dica.num}
                    className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1"
                  >
                    <div className="text-xs font-black text-amber-600 dark:text-amber-400 font-mono">
                      {dica.num}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {dica.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 3: GUIA DE COMPATIBILIDADES DEDICADO                          */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 2}
        areaName="DIMENSÃO TEMPERAMENTO"
        testName="GUIA DE COMPATIBILIDADES"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* ── 3. GUIA DE COMPATIBILIDADES ── */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-1.5">
              <Users className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                3. Guia de Compatibilidades ({pInfo.name} + {partnerInfo.name})
              </h4>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex items-center -space-x-3">
                    <img
                      src={pInfo.imageSrc}
                      alt={pInfo.name}
                      className="w-12 h-12 rounded-full border-2 border-white dark:border-slate-900 object-cover shadow-sm"
                    />
                    <img
                      src={partnerInfo.imageSrc}
                      alt={partnerInfo.name}
                      className="w-12 h-12 rounded-full border-2 border-white dark:border-slate-900 object-cover shadow-sm"
                    />
                  </div>
                  <div>
                    <span className="text-base font-bold text-slate-900 dark:text-white block">
                      {pInfo.name} + {partnerInfo.name}
                    </span>
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                      {compat.subtitle}
                    </span>
                  </div>
                </div>

                <div className="text-center bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-1.5 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-amber-600 block">Afinidade</span>
                  <span className="text-lg font-black text-amber-500 font-mono">{compat.scorePercent}%</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                    Pontos Fortes da Relação
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {compat.pontosFortes.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
                    Pontos de Atrito Potenciais
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {compat.pontosAtrito.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-sky-50/50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <strong className="text-sky-700 dark:text-sky-400 block font-bold text-xs uppercase">
                  Conselho Prático para Convivência:
                </strong>
                <p className="leading-relaxed">{compat.conselho}</p>
              </div>
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 4: CARREIRA, LIDERANÇA & RELACIONAMENTO                        */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 3}
        areaName="DIMENSÃO TEMPERAMENTO"
        testName="CARREIRA, LIDERANÇA & RELACIONAMENTO"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* ── 4. CARREIRA & LIDERANÇA ── */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
              <Briefcase className="w-4 h-4 text-blue-500" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                4. Carreira &amp; Estilo de Liderança
              </h4>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
                  Profissões e Ambientes Recomendados
                </span>
                <div className="flex flex-wrap gap-2">
                  {pInfo.carreiras.map((c) => (
                    <span
                      key={c}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white block font-bold text-xs uppercase mb-1">
                  Estilo de Liderança Natural
                </strong>
                Como {blend.title}, sua liderança é guiada por <strong>{blend.superpower}</strong>. Equipes sob seu comando costumam responder com agilidade, desde que haja clareza de direção e ritmo coordenado.
              </div>
            </div>
          </div>

          {/* ── 5. RELACIONAMENTO ── */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 pb-1">
              <Heart className="w-4 h-4 text-rose-500" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                5. Comunicação &amp; Dinâmica de Relacionamento
              </h4>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-sky-600 dark:text-sky-400 block">
                  Estilo de Comunicação
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {pInfo.comunicacao}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                  Conselho para Casal &amp; Convivência
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {pInfo.conselhoCasal}
                </p>
              </div>
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 5: RELATÓRIO CROMÁTICO · RODA DEGRADÊ & 4 TEMPERAMENTOS         */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 4}
        areaName="DIMENSÃO TEMPERAMENTO"
        testName="RELATÓRIO CROMÁTICO · RODA DEGRADÊ & 4 TEMPERAMENTOS"
        participantName={personName}
      >
        <TypixChromaticReportTab
          result={effectiveTypix}
          personName={personName}
          compact
          sectionMode="wheel-page"
        />
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 6: RELATÓRIO CROMÁTICO · MATRIZ 5×5 & PERFIL                    */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 5}
        areaName="DIMENSÃO TEMPERAMENTO"
        testName="RELATÓRIO CROMÁTICO · MATRIZ 5×5 & PERFIL"
        participantName={personName}
      >
        <TypixChromaticReportTab
          result={effectiveTypix}
          personName={personName}
          compact
          sectionMode="matrix-page"
        />
      </A4PageWrapper>
    </>
  );
};
