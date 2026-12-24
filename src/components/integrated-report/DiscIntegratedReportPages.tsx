import React, { useMemo } from 'react';
import { A4PageWrapper } from './A4PageWrapper';
import { DiscExecutiveHeaderBanner } from './DiscExecutiveHeaderBanner';
import { DiscStyle, ProfileBreakdown, Scores } from '../../types/disc';
import { PROFILES, T, FONT } from '../../data/discData';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { DISC_DYNAMIC_COPY } from '../../data/discDynamicCopy';
import { DiscVerticalBarCard } from '../DiscVerticalBarCard';
import { DISCQuadrantChart, calculateCoordinatesFromScores } from '../DISCQuadrantChart';
import { AutoimagemVsPercebidaCard } from '../AutoimagemVsPercebidaCard';
import { DiscCircularWheel } from '../DiscCircularWheel';
import { RadarDiscComet } from '../RadarDiscComet';
import { ReportValuesSection } from '../ReportValuesSection';
import { TalentosCompetenciasCard } from '../RealTalentCard';
import { AtributosMarcantesCard } from '../AtributosMarcantesCard';
import { ReguasComportamentaisTalentos } from '../ReguasComportamentaisTalentos';
import { PontosFracosDesafiosSection } from '../PontosFracosDesafiosSection';
import { CamadasComportamentoAdaptacao } from '../CamadasComportamentoAdaptacao';
import { IndicadoresAdaptacaoCard } from '../IndicadoresAdaptacaoCard';
import { CardsModulacaoCargo } from '../CardsModulacaoCargo';
import { StrengthsLeadershipReport, StrengthsResult } from '../../modules/strengths';
import { CarreiraTab } from '../CarreiraTab';
import { DesenvolvimentoTab } from '../DesenvolvimentoTab';
import { NOTA_FIXA_PERFIL } from '../../config/behaviorLayersConfig';
import { calcularRadarPontosFortes, calcularRadarPontosFracos } from '../../utils/discRadarScores';
import { calcular12Tracos } from '../ReguaTracosDISC';
import { resolveDiscProfileCode } from '../../utils/scoring';
import { DISC_ENERGY_LINE } from '../../utils/discScale';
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
  const dynamicCopy = DISC_DYNAMIC_COPY[primaryKey] || DISC_DYNAMIC_COPY.D;
  const participantProfileDetails =
    PROFILES_CATALOG[profileCode] || PROFILES_CATALOG[primaryKey] || PROFILES_CATALOG['D'];

  const currentResolved = useMemo(() => resolveDiscProfileCode(current), [current]);
  const currentWheelProfileDetails =
    PROFILES_CATALOG[currentResolved.code] ||
    PROFILES_CATALOG[currentResolved.primary] ||
    participantProfileDetails;
  const currentWheelProf = PROFILES[currentResolved.primary] || prof;
  const currentWheelCopy = DISC_DYNAMIC_COPY[currentResolved.primary] || dynamicCopy;

  const naturalCoords = useMemo(() => calculateCoordinatesFromScores(natural), [natural]);
  const adaptedCoords = useMemo(() => calculateCoordinatesFromScores(adapted), [adapted]);
  const currentCoords = useMemo(() => calculateCoordinatesFromScores(current), [current]);

  const pontosFortes = useMemo(() => calcularRadarPontosFortes(natural, adapted, current), [natural, adapted, current]);
  const pontosFracos = useMemo(() => calcularRadarPontosFracos(natural, adapted, current), [natural, adapted, current]);

  const tracos12 = useMemo(() => calcular12Tracos(natural, adapted), [natural, adapted]);
  const topTracos = useMemo(() => [...tracos12].sort((a, b) => b.atual - a.atual), [tracos12]);
  const topPontosFortes = useMemo(() => [...pontosFortes].sort((a, b) => b.current - a.current), [pontosFortes]);
  const topPontosFracos = useMemo(() => [...pontosFracos].sort((a, b) => b.current - a.current), [pontosFracos]);

  const effectiveStrengthsResult = strengthsResult;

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
    ].filter((f) => f.score > DISC_ENERGY_LINE);

    const pfItems = pontosFortes
      .filter((p) => p.current > DISC_ENERGY_LINE)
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
      {/* PÁGINA 1: BANNER EXECUTIVO EDGE-TO-EDGE + SÍNTESE DO PERFIL + BARRAS   */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="PERFIL DISC"
        participantName={personName}
        hideTopHeader={true}
        darkVariant={true}
        id="report-test-disc"
      >
        <div className="space-y-3">
          {/* Header Executivo Oficial COMET (Full-Bleed Borda a Borda) */}
          <DiscExecutiveHeaderBanner
            personName={personName}
            scores={current}
            profileCode={currentResolved.code}
          />

          {/* Compreendendo o seu Padrão de Comportamento */}
          <div className="p-2.5 rounded-xl bg-indigo-950/50 border border-indigo-800/60 flex items-start gap-2 text-xs text-white">
            <span className="p-1 rounded-lg bg-indigo-900/60 text-cyan-300 shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <div>
              <span className="font-bold text-cyan-300 block text-[10px] uppercase tracking-wider mb-0.5">
                Compreendendo o seu Padrão de Comportamento
              </span>
              <p className="text-[10px] text-slate-300 leading-snug">
                {NOTA_FIXA_PERFIL}
              </p>
            </div>
          </div>

          {/* Perfil DISC (Natural, Adaptado e Atual) */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 shadow-xs border border-white/10 text-white space-y-2">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                Perfil DISC (Natural, Adaptado e Atual)
              </span>
              <span className="text-[10px] font-bold text-slate-400">Escala de 0 a 100</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <DiscVerticalBarCard title="Estilo Natural" subtitle="Essência pessoal" scores={natural} />
              <DiscVerticalBarCard title="Estilo Adaptado" subtitle="Exigência do cargo" scores={adapted} />
              <DiscVerticalBarCard title="Estilo Atual" subtitle="Média consolidada" scores={current} />
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 2: SÍNTESE DO PERFIL COM RODA CIRCULAR DISC                     */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 1}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="SÍNTESE DO PERFIL DISC"
        participantName={personName}
      >
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Síntese do Perfil
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Roda comportamental DISC (Estilo Atual) e leitura integrada do perfil
                </p>
              </div>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                Atual · Natural · Adaptado
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-5 flex justify-center">
                <DiscCircularWheel scores={current} modeLabel="Perfil Atual" compact={true} />
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {currentWheelProfileDetails.title}
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mt-1">
                    {currentWheelProfileDetails.summary || currentWheelProf.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
                    <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      Contextos de Melhor Desempenho:
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {currentWheelCopy.bestContexts}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
                    <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      Fatores de Influência:
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {currentWheelCopy.influenceFactors}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/60 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Roda Natural (Essência)
              </div>
              <DiscCircularWheel scores={natural} modeLabel="Natural" compact={true} />
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/60 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Roda Adaptada (Exigência)
              </div>
              <DiscCircularWheel scores={adapted} modeLabel="Adaptado" compact={true} />
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 3: QUADRANTES DISC + AUTOIMAGEM VS IMAGEM PERCEBIDA             */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 2}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="QUADRANTES & AUTOIMAGEM"
        participantName={personName}
      >
        <div className="space-y-3">
          {/* Mapeamento Dinâmico nos Quadrantes DISC */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#F26522]" />
                Mapeamento Dinâmico nos Quadrantes DISC
              </span>
              <span className="text-[10px] font-bold text-slate-400">Posicionamento Bipolar</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              <div className="lg:col-span-5 flex justify-center">
                <div className="max-w-[210px] w-full">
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
              </div>

              <div className="lg:col-span-7 space-y-1.5 text-xs">
                <div className="p-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 space-y-0.5">
                  <span className="font-bold text-emerald-900 dark:text-emerald-300 uppercase flex items-center gap-1 text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Perfil Atual (Desenvolvido)
                  </span>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-tight">
                    Reflete o modo observado hoje no trabalho: D:{current.D}% I:{current.I}% S:{current.S}% C:{current.C}%.
                  </p>
                </div>

                <div className="p-2 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 space-y-0.5">
                  <span className="font-bold text-indigo-900 dark:text-indigo-300 uppercase flex items-center gap-1 text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Perfil Natural (Essência)
                  </span>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-tight">
                    Seu modo espontâneo sob conforto: D:{natural.D}% I:{natural.I}% S:{natural.S}% C:{natural.C}%.
                  </p>
                </div>

                <div className="p-2 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900 space-y-0.5">
                  <span className="font-bold text-amber-900 dark:text-amber-300 uppercase flex items-center gap-1 text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Perfil Adaptado (Exigência)
                  </span>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-tight">
                    Ajustes conscientes para o ambiente: D:{adapted.D}% I:{adapted.I}% S:{adapted.S}% C:{adapted.C}%.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Autoimagem vs Imagem Percebida (Modo Compacto de Alta Densidade) */}
          <AutoimagemVsPercebidaCard
            scoresNatural={natural}
            scoresAdaptado={adapted}
            compact={true}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 4: RADAR 12 TRAÇOS DE PERSONALIDADE DISC (PÁGINA DEDICADA)       */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 3}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RADAR DOS 12 TRAÇOS"
        participantName={personName}
      >
        <div className="space-y-3">
          <RadarDiscComet
            personName={personName}
            natural={natural}
            adapted={adapted}
            current={current}
            sectionsToShow={['comet']}
            hideTopTabs={true}
          />

          {/* Matriz de Análise Executiva dos 12 Traços de Personalidade */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                Destaques Comportamentais dos 12 Traços
              </span>
              <span className="text-[10px] font-bold text-slate-400">Intensidade &amp; Deslocamento</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {topTracos.slice(0, 3).map((t, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                      Traço #{idx + 1}{t.areaNome ? ` · ${t.areaNome}` : ''}
                    </span>
                    <span className="font-mono font-black text-slate-900 dark:text-white">{t.atual} pts</span>
                  </div>
                  <strong className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                    {t.nome}
                  </strong>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2">
                    {t.descricao}
                  </p>
                  <div className="text-[9px] text-slate-400 pt-0.5">
                    Natural: {t.u} | Adaptado: {t.m} ({t.delta >= 0 ? `+${t.delta}` : t.delta})
                  </div>
                </div>
              ))}
            </div>

            <div className="p-2 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-2 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-700 dark:text-slate-300 leading-tight">
                <strong>Diretriz de Aplicação:</strong> Os traços com maior escore representam seu motor de entrega natural. Mantenha os traços em equilíbrio dinâmico, monitorando se o esforço de adaptação não sobrecarrega sua energia diária.
              </p>
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 5: RADAR DOS 28 PONTOS FORTES (PÁGINA DEDICADA)                 */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 4}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RADAR DE PONTOS FORTES"
        participantName={personName}
      >
        <div className="space-y-3">
          <RadarDiscComet
            personName={personName}
            natural={natural}
            adapted={adapted}
            current={current}
            sectionsToShow={['fortes']}
            hideTopTabs={true}
          />

          {/* Matriz Estratégica dos 28 Pontos Fortes */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Top Fortalezas Comportamentais Diferenciais
              </span>
              <span className="text-[10px] font-bold text-slate-400">Alavancagem de Performance</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              {topPontosFortes.slice(0, 4).map((pf, idx) => (
                <div key={idx} className="p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-emerald-700 dark:text-emerald-300 uppercase">Fator {pf.perfil}</span>
                    <span className="font-mono font-black text-emerald-800 dark:text-emerald-200">{pf.current} pts</span>
                  </div>
                  <strong className="text-[11px] font-bold text-slate-900 dark:text-white block truncate">
                    {pf.caracteristica}
                  </strong>
                  <p className="text-[9px] text-slate-600 dark:text-slate-300 leading-tight line-clamp-2">
                    {pf.descricao}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 flex items-start gap-2 text-xs">
              <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-700 dark:text-slate-300 leading-tight">
                <strong>Recomendação de Protagonismo:</strong> Utilize essas competências-chave como cartão de visitas em projetos estratégicos, posicionando-se onde sua facilidade natural gera maior valor coletivo para o time.
              </p>
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 6: RADAR DOS 28 PONTOS FRACOS / RISCOS (PÁGINA DEDICADA)        */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 5}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RADAR DE PONTOS FRACOS"
        participantName={personName}
      >
        <div className="space-y-3">
          <RadarDiscComet
            personName={personName}
            natural={natural}
            adapted={adapted}
            current={current}
            sectionsToShow={['fracos']}
            hideTopTabs={true}
          />

          {/* Matriz de Mitigação de Riscos & Pontos Cegos */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Matriz de Atenção &amp; Mitigação de Riscos
              </span>
              <span className="text-[10px] font-bold text-slate-400">Prevenção de Sabotadores</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              {topPontosFracos.slice(0, 4).map((pfr, idx) => (
                <div key={idx} className="p-2 rounded-xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-rose-700 dark:text-rose-300 uppercase">Fator {pfr.perfil}</span>
                    <span className="font-mono font-black text-rose-800 dark:text-rose-200">{pfr.current} pts</span>
                  </div>
                  <strong className="text-[11px] font-bold text-slate-900 dark:text-white block truncate">
                    {pfr.caracteristica}
                  </strong>
                  <p className="text-[9px] text-slate-600 dark:text-slate-300 leading-tight line-clamp-2">
                    {pfr.descricao}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-2 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50 flex items-start gap-2 text-xs">
              <Compass className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-700 dark:text-slate-300 leading-tight">
                <strong>Estratégia de Blindagem:</strong> Riscos elevados costumam manifestar-se sob pressão ou cansaço. Estabeleça acordos de feedback transparente com pares para identificar precocemente esses sinais de sobretensão.
              </p>
            </div>
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 7: VALORES & MOTIVADORES PRIORITÁRIOS                           */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 6}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="VALORES & MOTIVADORES"
        participantName={personName}
      >
        <div className="space-y-4">
          <ReportValuesSection scores={scores} />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 8: PONTOS FORTES & MAPEAMENTO DOS 6 TALENTOS CHAVE               */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 7}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="TALENTOS & COMPETÊNCIAS"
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
                {dynamicCopy.developmentPotential}
              </p>
            </div>
          </div>

          {/* Mapeamento dos 6 Talentos Chave */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <TalentosCompetenciasCard scores={scores} breakdown={breakdown} />
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 italic text-center">
            Nota de transparência: os 6 talentos, 8 atributos marcantes, 20 réguas e os radares de 28 pontos fortes/fracos são índices derivados matematicamente dos seus escores D, I, S e C (não são questionários independentes).
          </p>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 9: ATRIBUTOS COMPORTAMENTAIS & SUPERPODERES INDIVIDUAIS          */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 8}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="ATRIBUTOS & SUPERPODERES"
        participantName={personName}
      >
        <div className="space-y-4">
          {/* Atributos Comportamentais Marcantes */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <AtributosMarcantesCard scores={scores} />
          </div>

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
      {/* PÁGINA 10: 20 RÉGUAS COMPORTAMENTAIS (PARTE 1: 1 A 10)                 */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 9}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RÉGUAS COMPORTAMENTAIS (1 A 10)"
        participantName={personName}
      >
        <div className="space-y-4">
          <ReguasComportamentaisTalentos scores={scores} startIndex={0} endIndex={10} />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 11: 20 RÉGUAS COMPORTAMENTAIS (PARTE 2: 11 A 20)                */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 10}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RÉGUAS COMPORTAMENTAIS (11 A 20)"
        participantName={personName}
      >
        <div className="space-y-4">
          <ReguasComportamentaisTalentos scores={scores} startIndex={10} endIndex={20} hideHeader={true} />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 12: SABOTADORES COMPORTAMENTAIS (PARTE 1/5: 1 A 6)               */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 11}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="SABOTADORES · ALTO IMPACTO (1 A 6)"
        participantName={personName}
      >
        <div className="space-y-4">
          <PontosFracosDesafiosSection
            pontosFracos={pontosFracos}
            pontosFortes={pontosFortes}
            reportChunk={{
              type: 'pontos_fracos',
              startIndex: 0,
              endIndex: 6,
              partBadge: 'PARTE 1/5',
              title: 'Diagnóstico Detalhado de Sabotadores · Alto Risco (1 a 6)',
              subtitle: 'Padrões limitantes de maior intensidade que demandam atenção preventiva imediata e estratégias de mitigação.',
            }}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 13: SABOTADORES COMPORTAMENTAIS (PARTE 2/5: 7 A 12)              */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 12}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="SABOTADORES · IMPACTO MODERADO (7 A 12)"
        participantName={personName}
      >
        <div className="space-y-4">
          <PontosFracosDesafiosSection
            pontosFracos={pontosFracos}
            pontosFortes={pontosFortes}
            reportChunk={{
              type: 'pontos_fracos',
              startIndex: 6,
              endIndex: 12,
              partBadge: 'PARTE 2/5',
              title: 'Diagnóstico Detalhado de Sabotadores · Risco Moderado (7 a 12)',
              subtitle: 'Padrões com potencial de atrito ou sobrecarga sob pressão do ambiente de trabalho.',
            }}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 14: SABOTADORES COMPORTAMENTAIS (PARTE 3/5: 13 A 18)             */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 13}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="SABOTADORES · IMPACTO MODERADO (13 A 18)"
        participantName={personName}
      >
        <div className="space-y-4">
          <PontosFracosDesafiosSection
            pontosFracos={pontosFracos}
            pontosFortes={pontosFortes}
            reportChunk={{
              type: 'pontos_fracos',
              startIndex: 12,
              endIndex: 18,
              partBadge: 'PARTE 3/5',
              title: 'Diagnóstico Detalhado de Sabotadores · Risco Moderado (13 a 18)',
              subtitle: 'Traços complementares a monitorar na rotina profissional e convivência em equipe.',
            }}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 15: SABOTADORES COMPORTAMENTAIS (PARTE 4/5: 19 A 24)             */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 14}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="SABOTADORES · BAIXO RISCO (19 A 24)"
        participantName={personName}
      >
        <div className="space-y-4">
          <PontosFracosDesafiosSection
            pontosFracos={pontosFracos}
            pontosFortes={pontosFortes}
            reportChunk={{
              type: 'pontos_fracos',
              startIndex: 18,
              endIndex: 24,
              partBadge: 'PARTE 4/5',
              title: 'Diagnóstico Detalhado de Sabotadores · Baixo Risco (19 a 24)',
              subtitle: 'Comportamentos sob controle relativo na maior parte dos cenários organizacionais.',
            }}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 16: SABOTADORES COMPORTAMENTAIS (PARTE 5/5: 25 A 28)             */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 15}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="SABOTADORES · SOB CONTROLE (25 A 28)"
        participantName={personName}
      >
        <div className="space-y-4">
          <PontosFracosDesafiosSection
            pontosFracos={pontosFracos}
            pontosFortes={pontosFortes}
            reportChunk={{
              type: 'pontos_fracos',
              startIndex: 24,
              endIndex: 28,
              partBadge: 'PARTE 5/5',
              title: 'Diagnóstico Detalhado de Sabotadores · Sob Controle (25 a 28)',
              subtitle: 'Padrões de menor incidência que raramente configuram sabotadores ativos no seu perfil.',
            }}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 17: FORÇAS SUB-ATIVADAS QUE PRECISAM SER TRABALHADAS             */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 16}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="FORÇAS SUB-ATIVADAS"
        participantName={personName}
      >
        <div className="space-y-4">
          <PontosFracosDesafiosSection
            pontosFracos={pontosFracos}
            pontosFortes={pontosFortes}
            reportChunk={{
              type: 'comportamentos_baixos',
            }}
          />
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 18: RELACIONAMENTOS & AS 4 CAMADAS DO COMPORTAMENTO              */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 17}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="RELACIONAMENTOS & CAMADAS"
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
                  {dynamicCopy.howToCommunicate}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <strong className="text-slate-800 dark:text-slate-200 block text-[11px] uppercase">
                  O que Evitar na Relação de Trabalho
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {dynamicCopy.avoidInRelationship}
                </p>
              </div>
            </div>
          </div>

          {/* Camadas do Comportamento (Parte 1: As 4 Camadas + Quadro Comparativo) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <CamadasComportamentoAdaptacao
              naturalScores={natural}
              adaptedScores={adapted}
              currentScores={current}
              reportPage={1}
            />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 19: FLUTUAÇÃO COMPORTAMENTAL & ORIENTAÇÃO ATUAL                  */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 18}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="FLUTUAÇÃO & ORIENTAÇÃO ATUAL"
        participantName={personName}
      >
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <CamadasComportamentoAdaptacao
              naturalScores={natural}
              adaptedScores={adapted}
              currentScores={current}
              reportPage={2}
            />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 20: INDICADORES DE ADAPTAÇÃO & PRESSÃO AMBIENTAL                 */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 19}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="INDICADORES DE ADAPTAÇÃO"
        participantName={personName}
      >
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <IndicadoresAdaptacaoCard
              naturalScores={natural}
              adaptedScores={adapted}
            />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 21: MODULAÇÃO NO CARGO (EXPANDIDO, REPRIMIDO, CONFORTÁVEL)      */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 20}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="MODULAÇÃO NO CARGO"
        participantName={personName}
      >
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200 dark:border-slate-800">
            <CardsModulacaoCargo />
          </div>
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 22: DNA DE FORÇAS & DIAGNÓSTICO DE LIDERANÇA (MCKINSEY STYLE)    */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 21}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="LIDERANÇA & DNA DE FORÇAS (PARTE 1)"
        participantName={personName}
      >
        <div className="space-y-4">
          {effectiveStrengthsResult ? (
            <StrengthsLeadershipReport
              strengthsResult={effectiveStrengthsResult}
              personName={personName}
              reportPage={1}
            />
          ) : (
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-2">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Avaliação de Forças & Liderança não aplicada
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Este registro não contém respostas reais do módulo de 12 Talentos. Nenhum resultado foi simulado a partir do DISC.
              </p>
            </div>
          )}
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 23: 12 TALENTOS DETALHADOS DE LIDERANÇA                          */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 22}
        areaName="DIMENSÃO COMPORTAMENTO"
        testName="LIDERANÇA & TALENTOS (PARTE 2)"
        participantName={personName}
      >
        <div className="space-y-4">
          {effectiveStrengthsResult ? (
            <StrengthsLeadershipReport
              strengthsResult={effectiveStrengthsResult}
              personName={personName}
              reportPage={2}
            />
          ) : (
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-2">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Detalhamento dos 12 Talentos indisponível
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Conclua o módulo de Forças & Liderança para visualizar os 12 talentos reais.
              </p>
            </div>
          )}
        </div>
      </A4PageWrapper>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* PÁGINA 24: CARREIRA — ORIENTAÇÃO ESTRATÉGICA & FIT PROFISSIONAL        */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 23}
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
      {/* PÁGINA 25: DESENVOLVIMENTO & PLANO DE AÇÃO INDIVIDUAL (PDI)            */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <A4PageWrapper
        pageNumber={startPage + 24}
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
            reportMode={true}
          />
        </div>
      </A4PageWrapper>
    </>
  );
};
