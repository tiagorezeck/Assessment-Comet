import React, { useMemo } from 'react';
import { A4PageWrapper } from './A4PageWrapper';
import { DiscExecutiveHeaderBanner } from './DiscExecutiveHeaderBanner';
import { DiscStyle, ProfileBreakdown, Scores } from '../../types/disc';
import { PROFILES, T, FONT } from '../../data/discData';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { DiscVerticalBarCard } from '../DiscVerticalBarCard';
import { DISCQuadrantChart, calculateCoordinatesFromScores } from '../DISCQuadrantChart';
import { AutoimagemVsPercebidaCard } from '../AutoimagemVsPercebidaCard';
import { RadarDiscComet } from '../RadarDiscComet';
import { CromaticasChart } from '../CromaticasChart';
import { CHROMATIC_DEFINITIONS, getChromaticIntersection, getChromaticCombination } from '../../data/chromaticData';
import { ReportValuesSection } from '../ReportValuesSection';
import { TalentosCompetenciasCard } from '../RealTalentCard';
import { AtributosMarcantesCard } from '../AtributosMarcantesCard';
import { ReguasComportamentaisTalentos } from '../ReguasComportamentaisTalentos';
import { PontosFracosDesafiosSection } from '../PontosFracosDesafiosSection';
import { CamadasComportamentoAdaptacao } from '../CamadasComportamentoAdaptacao';
import { IndicadoresAdaptacaoCard } from '../IndicadoresAdaptacaoCard';
import { CardsModulacaoCargo } from '../CardsModulacaoCargo';
import { StrengthsLeadershipReport, StrengthsResult, getDefaultStrengthsResult } from '../../modules/strengths';
import { CarreiraTab } from '../CarreiraTab';
import { DesenvolvimentoTab } from '../DesenvolvimentoTab';
import { NOTA_FIXA_PERFIL } from '../../config/behaviorLayersConfig';
import { calcularRadarPontosFortes, calcularRadarPontosFracos } from '../../utils/discRadarScores';
import {
  User,
  Sparkles,
  Zap,
  Target,
  Compass,
  AlertTriangle,
  Award,
  Layers,
  Heart,
  TrendingUp,
} from 'lucide-react';

interface DiscIntegratedReportPagesProps {
  personName: string;
  startPage: number;
  scores: Scores;
  breakdown: ProfileBreakdown;
  profileCode: string;
  strengthsResult?: StrengthsResult;
  department?: string;
}

export const DiscIntegratedReportPages: React.FC<DiscIntegratedReportPagesProps> = ({
  personName,
  startPage,
  scores,
  breakdown,
  profileCode,
  strengthsResult,
  department,
}) => {
  const natural = breakdown.natural;
  const adapted = breakdown.adapted;
  const current = breakdown.current;

  const primaryKey = (profileCode[0] as DiscStyle) || 'D';
  const prof = PROFILES[primaryKey] || PROFILES.D;
  const participantProfileDetails =
    PROFILES_CATALOG[profileCode] || PROFILES_CATALOG[primaryKey] || PROFILES_CATALOG['D'];

  const naturalCoords = useMemo(() => calculateCoordinatesFromScores(natural), [natural]);
  const adaptedCoords = useMemo(() => calculateCoordinatesFromScores(adapted), [adapted]);
  const currentCoords = useMemo(() => calculateCoordinatesFromScores(current), [current]);

  const chromaticInfo = useMemo(() => getChromaticIntersection(profileCode), [profileCode]);
  const chromaticAxisResult = useMemo(() => getChromaticCombination(current || scores), [current, scores]);

  const pontosFortes = useMemo(() => calcularRadarPontosFortes(natural, adapted, current), [natural, adapted, current]);
  const pontosFracos = useMemo(() => calcularRadarPontosFracos(natural, adapted, current), [natural, adapted, current]);

  const effectiveStrengthsResult = useMemo(
    () => strengthsResult || getDefaultStrengthsResult(scores),
    [strengthsResult, scores]
  );

  // Superpoderes Individuais (> 50%)
  const superpoderesAcima50 = useMemo(() => {
    const d = current?.D ?? 50;
    const i = current?.I ?? 50;
    const s = current?.S ?? 50;
    const c = current?.C ?? 50;
    const clamp = (v: number) => Math.max(15, Math.min(99, Math.round(v)));

    const fatores = [
      { titulo: 'Autonomia & Desafios Audaciosos', score: clamp(0.70 * d + 0.15 * (100 - s) + 0.15 * i), desc: 'Liberdade de ação, autoridade para decisões rápidas e metas desafiadoras.', cat: 'Fator Motivacional' },
      { titulo: 'Influência Social & Reconhecimento', score: clamp(0.75 * i + 0.15 * (100 - c) + 0.10 * d), desc: 'Interação humana constante, celebração de conquistas e persuasão.', cat: 'Fator Motivacional' },
      { titulo: 'Estabilidade & Harmonia', score: clamp(0.70 * s + 0.20 * c + 0.10 * (100 - d)), desc: 'Previsibilidade na rotina, ambiente pacífico e relações de lealdade.', cat: 'Fator Motivacional' },
      { titulo: 'Precisão & Rigor Técnico', score: clamp(0.75 * c + 0.15 * s + 0.10 * (100 - i)), desc: 'Altos padrões de qualidade, dados bem fundamentados e exatidão.', cat: 'Fator Motivacional' },
      { titulo: 'Propósito & Impacto Compartilhado', score: clamp(0.55 * s + 0.35 * i + 0.10 * (100 - d)), desc: 'Sentimento de fazer a diferença e desenvolvimento de pessoas.', cat: 'Fator Motivacional' },
      { titulo: 'Inovação & Pioneirismo', score: clamp(0.55 * d + 0.35 * i + 0.10 * (100 - s)), desc: 'Ambientes ágeis, quebra do status quo e experimentação de soluções criativas.', cat: 'Fator Motivacional' },
    ];

    const pfItems = pontosFortes
      .filter((p) => p.current >= 50)
      .map((p) => ({
        titulo: p.caracteristica,
        score: p.current,
        desc: p.descricao,
        cat: `Ponto Forte (${p.perfil})`,
      }));

    return [...fatores, ...pfItems].sort((a, b) => b.score - a.score).slice(0, 9);
  }, [current, pontosFortes]);

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 1: BANNER EXECUTIVO + SÍNTESE DO PERFIL + 3 BARRAS DISC         */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="PERFIL DISC"
        participantName={personName}
        id="report-test-disc"
      >
        <div className="space-y-4">
          {/* Header Executivo Oficial COMET */}
          <DiscExecutiveHeaderBanner
            personName={personName}
            scores={scores}
            profileCode={profileCode}
          />

          {/* Síntese do Perfil */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 md:p-5 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Síntese do Perfil
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {participantProfileDetails.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {prof.summary}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px] mb-0.5">
                  Contextos de Melhor Desempenho:
                </span>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Ambientes dinâmicos com autonomia para tomada de decisão e clareza de metas orientadas a entregas.
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px] mb-0.5">
                  Fatores de Influência:
                </span>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Foco em eficiência, pragmatismo analítico e rigor na execução sem perder a velocidade de resposta.
                </p>
              </div>
            </div>
          </div>

          {/* Compreendendo o seu Padrão de Comportamento */}
          <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 flex items-start gap-2.5 text-xs">
            <span className="p-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <div>
              <span className="font-bold text-indigo-900 dark:text-indigo-300 block text-[10px] uppercase tracking-wider mb-0.5">
                Compreendendo o seu Padrão de Comportamento
              </span>
              <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                {NOTA_FIXA_PERFIL}
              </p>
            </div>
          </div>

          {/* Perfil DISC (Natural, Adaptado e Atual) com os 3 gráficos verticais */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Perfil DISC (Natural, Adaptado e Atual)
              </span>
              <span className="text-[10px] font-bold text-slate-400">Escala de 0 a 100</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <DiscVerticalBarCard title="Estilo Natural" subtitle="Essência pessoal" scores={natural} />
              <DiscVerticalBarCard title="Estilo Adaptado" subtitle="Exigência do cargo" scores={adapted} />
              <DiscVerticalBarCard title="Estilo Atual" subtitle="Média consolidada" scores={current} />
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 2: QUADRANTES DISC + AUTOIMAGEM VS IMAGEM PERCEBIDA             */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 1}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="QUADRANTES & AUTOIMAGEM"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* Mapeamento Dinâmico nos Quadrantes DISC */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#F26522]" />
                Mapeamento Dinâmico nos Quadrantes DISC
              </span>
              <span className="text-[11px] font-bold text-slate-400">Posicionamento Bipolar</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-6 flex justify-center">
                <DISCQuadrantChart
                  personName={personName}
                  scores={current}
                  primaryType={primaryKey}
                  ghostMarkers={{
                    current: currentCoords,
                    natural: naturalCoords,
                    adapted: adaptedCoords,
                  }}
                  showCardWrapper={false}
                  lang="pt"
                />
              </div>

              <div className="lg:col-span-6 space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 space-y-0.5">
                  <span className="font-bold text-emerald-900 dark:text-emerald-300 uppercase flex items-center gap-1 text-[10px]">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Perfil Atual (Desenvolvido)
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    Reflete o modo observado hoje no trabalho: D:{current.D}% I:{current.I}% S:{current.S}% C:{current.C}%.
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 space-y-0.5">
                  <span className="font-bold text-indigo-900 dark:text-indigo-300 uppercase flex items-center gap-1 text-[10px]">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" /> Perfil Natural (Essência)
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    Seu modo espontâneo sob conforto: D:{natural.D}% I:{natural.I}% S:{natural.S}% C:{natural.C}%.
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900 space-y-0.5">
                  <span className="font-bold text-amber-900 dark:border-amber-300 uppercase flex items-center gap-1 text-[10px]">
                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Perfil Adaptado (Exigência)
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    Ajustes conscientes para o ambiente: D:{adapted.D}% I:{adapted.I}% S:{adapted.S}% C:{adapted.C}%.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Autoimagem vs Imagem Percebida */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Mapa Integrado &amp; Autoimagem vs Imagem Percebida
            </div>
            <AutoimagemVsPercebidaCard scoresNatural={natural} scoresAdaptado={adapted} />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 3: 12 TRAÇOS DISC + 28 PONTOS FORTES                            */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 2}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="12 TRAÇOS & 28 PONTOS FORTES"
        participantName={personName}
      >
        <div className="space-y-4">
          <RadarDiscComet
            personName={personName}
            natural={natural}
            adapted={adapted}
            current={current}
            sectionsToShow={['comet', 'fortes']}
            hideTopTabs={true}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 4: 28 PONTOS FRACOS + PERFIL CROMÁTICO DISC                     */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 3}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="PONTOS FRACOS & PERFIL CROMÁTICO"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* Radar dos 28 Pontos Fracos */}
          <RadarDiscComet
            personName={personName}
            natural={natural}
            adapted={adapted}
            current={current}
            sectionsToShow={['fracos']}
            hideTopTabs={true}
          />

          {/* Perfil Cromático DISC */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Perfil Cromático (Cromáticas DISC)
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-6 flex justify-center">
                <CromaticasChart
                  personName={personName}
                  scores={current}
                  natural={natural}
                  adapted={adapted}
                  current={current}
                  showCardWrapper={false}
                />
              </div>

              <div className="lg:col-span-6 space-y-2 text-xs">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{chromaticInfo.tagline}</h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug mt-1">{chromaticInfo.synthesis}</p>
                </div>

                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-700">
                  <strong>Equilíbrio dos Eixos:</strong> {chromaticInfo.axesExplanation}
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  {CHROMATIC_DEFINITIONS.map((def) => (
                    <div key={def.title} className="p-1.5 rounded-lg bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60">
                      <strong className="text-slate-800 dark:text-slate-200 block">{def.title}</strong>
                      <p className="text-slate-500 leading-tight">{def.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Box Resultado Cromático */}
            <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Resultado Cromático
                </span>
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                  {chromaticAxisResult.combinationName}
                </span>
              </div>
              <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                {chromaticAxisResult.interpretation}
              </p>
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 5: VALORES & MOTIVADORES PRIORITÁRIOS                           */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 4}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="VALORES & MOTIVADORES"
        participantName={personName}
      >
        <div className="space-y-4">
          <ReportValuesSection scores={scores} />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 6: PONTOS FORTES, 6 TALENTOS-CHAVE & ATRIBUTOS MARCANTES        */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 5}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="TALENTOS & ATRIBUTOS"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* Principais Pontos Fortes e Potencial de Desenvolvimento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                Principais Pontos Fortes
              </span>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                {participantProfileDetails.superpowers.slice(0, 3).map((sp, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                    <span>{sp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                Potencial de Desenvolvimento
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                Ampliar a flexibilidade empática em interações complexas, calibrando assertividade com escuta atenta e delegação estruturada para entregas estratégicas de longo prazo.
              </p>
            </div>
          </div>

          {/* Mapeamento dos 6 Talentos Chave */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <TalentosCompetenciasCard scores={scores} breakdown={breakdown} />
          </div>

          {/* Atributos Comportamentais Marcantes */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <AtributosMarcantesCard scores={scores} />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 7: 20 RÉGUAS COMPORTAMENTAIS (PARTE 1: 1 A 10)                 */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 6}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RÉGUAS COMPORTAMENTAIS (1 A 10)"
        participantName={personName}
      >
        <div className="space-y-4">
          <ReguasComportamentaisTalentos scores={scores} startIndex={0} endIndex={10} />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 8: 20 RÉGUAS (11 A 20) + SUPERPODERES INDIVIDUAIS              */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 7}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RÉGUAS (11 A 20) & SUPERPODERES"
        participantName={personName}
      >
        <div className="space-y-4">
          <ReguasComportamentaisTalentos scores={scores} startIndex={10} endIndex={20} hideHeader={true} />

          {/* Superpoderes Individuais > 50% */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Superpoderes Individuais (Fatores &amp; Pontos Fortes &gt; 50%)
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Top Competências</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {superpoderesAcima50.map((sp, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-slate-400 uppercase">{sp.cat}</span>
                    <span className="font-mono font-black text-amber-600 dark:text-amber-400">{sp.score}%</span>
                  </div>
                  <strong className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                    {sp.titulo}
                  </strong>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-tight">
                    {sp.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 9: DESAFIOS — PADRÕES LIMITANTES & PONTOS CEGOS                 */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 8}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="PADRÕES LIMITANTES & SABOTADORES"
        participantName={personName}
      >
        <div className="space-y-4">
          <PontosFracosDesafiosSection
            pontosFracos={pontosFracos}
            pontosFortes={pontosFortes}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 10: RELACIONAMENTOS & CAMADAS DO COMPORTAMENTO                  */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 9}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RELACIONAMENTOS & CONVIVÊNCIA"
        participantName={personName}
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" />
                Relacionamentos — Comunicação e Convivência em Time
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Diretrizes de comunicação assertiva, cooperação interpessoal e facilitação de vínculos.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <strong className="text-slate-800 dark:text-slate-200 block text-[11px] uppercase">
                  Como Interagir com seu Perfil ({profileCode})
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  Apresente ideias com dinamismo e foco em impacto positivo. Seja objetivo nas deliberações e valorize sua capacidade criativa de mobilizar pessoas.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <strong className="text-slate-800 dark:text-slate-200 block text-[11px] uppercase">
                  O que Evitar na Relação de Trabalho
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  Evite lentidão excessiva de processos burocráticos sem propósito e cobranças frias que desconsiderem o aspecto humano e o engajamento da equipe.
                </p>
              </div>
            </div>
          </div>

          {/* Camadas do Comportamento e Adaptação */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <CamadasComportamentoAdaptacao
              naturalScores={natural}
              adaptedScores={adapted}
              currentScores={current}
            />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 11: FLUTUAÇÃO, ADAPTAÇÃO & MODULAÇÃO NO CARGO                   */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 10}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="ADAPTAÇÃO & MODULAÇÃO NO CARGO"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* Indicadores de Adaptação */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <IndicadoresAdaptacaoCard
              naturalScores={natural}
              adaptedScores={adapted}
            />
          </div>

          {/* Cards Modulação no Cargo */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <CardsModulacaoCargo />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 12: BIOLOGIA COMPORTAMENTAL & DNA DE FORÇAS / LIDERANÇA         */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 11}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="LIDERANÇA & DNA DE FORÇAS"
        participantName={personName}
      >
        <div className="space-y-4">
          <StrengthsLeadershipReport
            strengthsResult={effectiveStrengthsResult}
            personName={personName}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 13: CARREIRA — ORIENTAÇÃO ESTRATÉGICA & FIT PROFISSIONAL        */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 12}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="CARREIRA & FIT PROFISSIONAL"
        participantName={personName}
      >
        <div className="space-y-4">
          <CarreiraTab
            participantName={personName}
            participantRole={department || 'Profissional'}
            participantProfileCode={profileCode}
            participantProfileTitle={participantProfileDetails.title}
            arquetipo={participantProfileDetails.subtitle}
            natural={natural}
            current={current}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 14: DESENVOLVIMENTO & PLANO DE AÇÃO INDIVIDUAL (PDI)            */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 13}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="DESENVOLVIMENTO & PDI"
        participantName={personName}
      >
        <div className="space-y-4">
          <DesenvolvimentoTab
            participantName={personName}
            participantRole={department || 'Profissional'}
            participantProfileCode={profileCode}
            participantProfileTitle={participantProfileDetails.title}
            arquetipo={participantProfileDetails.subtitle}
            natural={natural}
            current={current}
          />
        </div>
      </A4PageWrapper>
    </>
  );
};
