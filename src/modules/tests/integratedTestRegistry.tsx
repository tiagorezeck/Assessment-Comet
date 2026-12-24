import React from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';
import { PROFILES, T } from '../../data/discData';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { deriveBreakdownFromScores, getBlend, getPrimary, resolveDiscProfileCode } from '../../utils/scoring';
import { DISCQuadrantChart } from '../../components/DISCQuadrantChart';
import { RadarDiscComet } from '../../components/RadarDiscComet';
import { ReguaTracosDISC, calcular12Tracos } from '../../components/ReguaTracosDISC';
import { DiscProfileDetailsCard } from '../../components/DiscProfileDetailsCard';
import { DiscTransitionProfileCard } from '../../components/DiscTransitionProfileCard';
import { AutoimagemVsPercebidaCard } from '../../components/AutoimagemVsPercebidaCard';
import { ReportValuesSection } from '../../components/ReportValuesSection';
import {
  EnneagramDiagramSvg,
  ENNEAGRAM_TYPES_LIST,
  ENNEAGRAM_TYPES_META,
  ENNEAGRAM_CENTRES_META,
  ENNEAGRAM_CENTRES_LIST,
  ENNEAGRAM_SHAPE_CONTENT,
  ENNEAGRAM_SEPARATION_TEMPLATES,
  ENNEAGRAM_RESPONSE_STYLE_NOTES,
  ENNEAGRAM_CLASSICAL_META,
  ENNEAGRAM_WING_DETAILS,
  HORNEVIAN_GROUPS_META,
  HARMONIC_GROUPS_META,
  computeEnneagramTriads,
  EnneagramCentre,
} from '../eneagrama';
import { RadarChart as IeRadarChart } from '../ie/components/RadarChart';
import { DIMENSIONS_LIST as IE_DIMENSIONS_LIST } from '../ie/data/questions';
import {
  GOLEMAN_DIMENSIONS_FRAMEWORK,
  GOLEMAN_META_GROUPS,
  computeGolemanAnalytics,
} from '../ie/data/golemanFramework';
import {
  getAllFacetsRanked,
  computeBigSixMetatraits,
} from '../bigfive/utils/metatraits';
import {
  DISC_FACTOR_META,
  DISC_FACTORS,
  EVIDENCE_LEVEL_META,
} from '../origem_disc';
import {
  FamilyComparisonChart,
  IntegratedFormationMapChart,
} from '../origem_disc/components/OrigemDiscCharts';
import { RadarWheelChart } from '../roda_vida_competencias';
import { AtributosMarcantesCard } from '../../components/AtributosMarcantesCard';
import { IndicadoresAdaptacaoCard } from '../../components/IndicadoresAdaptacaoCard';
import { CamadasComportamentoAdaptacao } from '../../components/CamadasComportamentoAdaptacao';
import { TalentosCompetenciasCard } from '../../components/RealTalentCard';
import { calcularRadarPontosFortes, calcularRadarPontosFracos } from '../../utils/discRadarScores';
import { PontosFracosDesafiosSection } from '../../components/PontosFracosDesafiosSection';
import { StrengthsLeadershipReport } from '../strengths';
import { CardsModulacaoCargo } from '../../components/CardsModulacaoCargo';
import { ReguasComportamentaisTalentos } from '../../components/ReguasComportamentaisTalentos';
import { CarreiraTab } from '../../components/CarreiraTab';
import { DesenvolvimentoTab } from '../../components/DesenvolvimentoTab';

// Imports de Temperamentos
import { BLEND_PROFILES, getBlendKey, TemperamentKey } from '../temperamentos/original/temperamentProfilesData';
import { TemperamentHeroArt } from '../temperamentos/original/TemperamentHeroArt';
import { TemperamentRadarSection } from '../temperamentos/original/TemperamentRadarSection';
import { TemperamentTabsSection } from '../temperamentos/original/TemperamentTabsSection';
import { DiscIntegratedReportPages } from '../../components/integrated-report/DiscIntegratedReportPages';
import { TemperamentIntegratedReportPages } from '../../components/integrated-report/TemperamentIntegratedReportPages';
import { A4PageWrapper } from '../../components/integrated-report/A4PageWrapper';
import { normalizeScoresRecord } from '../perma';
import { getVerdictForScores } from '../perma/data/verdicts';
import { getRunnableBonusCatalogEntries, formatBonusDisplayTitle } from '../bonus/data/catalog';
import { toCometBonusTestId } from '../bonus/types/bonus';
import { getEnrichedFinalSummary } from '../bonus/engine/reportEnricher';
import { BonusCharts } from '../bonus/components/BonusCharts';

// Ícones
import {
  Users,
  Compass,
  GitBranch,
  Brain,
  HeartPulse,
  Layers,
  Award,
  Zap,
  Target,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';

export type TestExecutionStatus =
  | 'completed'
  | 'in_progress'
  | 'not_started'
  | 'error'
  | 'disabled';

export interface AssessmentAreaDefinition {
  id: string;
  name: string;
  order: number;
  description: string;
  iconName?: string;
}

export interface AssessmentTestDefinition {
  id: string;
  name: string;
  shortName: string;
  areaId: string;
  areaName: string;
  order: number;
  badgeColor: string;
  estimatedMinutes: number;
  description: string;
  status: 'active' | 'coming_soon';
  // Validador dinâmico do teste para um participante
  checkStatus: (
    allTests: CompletedTestRecord[],
    user: AuthUser
  ) => {
    status: TestExecutionStatus;
    record?: CompletedTestRecord;
    errorMessage?: string;
  };
  // Renderizadores dinâmicos
  renderSummary: (record: CompletedTestRecord, user: AuthUser) => React.ReactNode;
  renderDetails: (record: CompletedTestRecord, user: AuthUser) => React.ReactNode;
  pageCount?: number;
  renderPages?: (record: CompletedTestRecord, user: AuthUser, startPage: number) => React.ReactNode;
}

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRO DE TESTES DINÂMICO DO ASSESSMENT COMET
// Novos testes adicionados a este registro aparecem automaticamente no relatório!
// ─────────────────────────────────────────────────────────────────────────────

export const ASSESSMENT_TESTS_REGISTRY: AssessmentTestDefinition[] = [
  // ── 1. COMPORTAMENTO: DISC ──
  {
    id: 'disc',
    name: 'DISC — Perfil Comportamental',
    shortName: 'DISC',
    areaId: 'comportamento',
    areaName: 'Comportamento',
    order: 1,
    badgeColor: '#F26522',
    estimatedMinutes: 30,
    description: 'Mapeia Dominância, Influência, Estabilidade e Conformidade com Natural e Adaptado separados.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'disc' || !t.testType) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      // Prioriza sempre o registro completo mais recente (não confunde Natural gratuito com Completo)
      const completeTests = userTests.filter((t) => t.discCompletionStage !== 'natural_only');
      if (completeTests.length === 0) {
        const sortedPartial = [...userTests].sort(
          (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        );
        return { status: 'not_started', record: sortedPartial[0] };
      }

      // Ordena pela execução completa mais recente
      const sorted = [...completeTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      const latest = sorted[0];

      // Verificação técnica de consistência
      if (!latest.scores || typeof latest.scores.D !== 'number') {
        return {
          status: 'error',
          record: latest,
          errorMessage: 'Falha técnica na recuperação dos fatores e pontuações do DISC.',
        };
      }

      return { status: 'completed', record: latest };
    },
    renderSummary: (record, user) => {
      const scores = record.scores || { D: 50, I: 50, S: 50, C: 50 };
      const breakdown = record.breakdown || deriveBreakdownFromScores(scores);
      const primary: DiscStyle = record.primaryStyle || getPrimary(scores);
      const blend =
        typeof record.blendKey === 'string'
          ? record.blendKey
          : getBlend(scores)
          ? getBlend(scores)!.join('')
          : primary;
      const tracos12 = calcular12Tracos(breakdown.natural, breakdown.adapted);

      return (
        <div className="space-y-6">
          {/* Card Resumo do Perfil */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
                Resumão Oficial do Teste
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                Perfil {blend} — {T[primary]?.label}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Padrão comportamental de alta expressividade: {PROFILES[primary]?.summary || T[primary]?.tag}
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/15 shrink-0 text-center">
              <div>
                <div className="text-[10px] font-black text-rose-400">D</div>
                <div className="text-base font-black">{scores.D}%</div>
              </div>
              <div>
                <div className="text-[10px] font-black text-amber-400">I</div>
                <div className="text-base font-black">{scores.I}%</div>
              </div>
              <div>
                <div className="text-[10px] font-black text-emerald-400">S</div>
                <div className="text-base font-black">{scores.S}%</div>
              </div>
              <div>
                <div className="text-[10px] font-black text-blue-400">C</div>
                <div className="text-base font-black">{scores.C}%</div>
              </div>
            </div>
          </div>

          {/* Gráficos Centrais do Resumão: Quadrante e Radar COMET */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#F26522]" />
                Posicionamento no Quadrante DISC
              </h4>
              <div className="w-full flex items-center justify-center">
                <DISCQuadrantChart
                  personName={user.name || record.participantName}
                  scores={scores}
                  primaryType={primary}
                  showCardWrapper={false}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-500" />
                Radar COMET de Dispersão
              </h4>
              <div className="w-full flex items-center justify-center">
                <RadarDiscComet
                  personName={user.name || record.participantName}
                  natural={breakdown.natural}
                  adapted={breakdown.adapted}
                  current={breakdown.current}
                />
              </div>
            </div>
          </div>

          {/* Réguas dos 12 Traços Essenciais */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Dispersão dos 12 Traços Comportamentais
            </h4>
            <ReguaTracosDISC tracos={tracos12} />
          </div>
        </div>
      );
    },
    renderDetails: (record, user) => {
      const scores = record.scores || { D: 50, I: 50, S: 50, C: 50 };
      const breakdown = record.breakdown || deriveBreakdownFromScores(scores);
      const currentScores = breakdown.current || scores;
      const resolvedProfile = resolveDiscProfileCode(currentScores);
      const primary: DiscStyle = resolvedProfile.primary;
      const blend = resolvedProfile.code;
      const strengthsRes = record.strengthsResult;
      const pontosFortes = calcularRadarPontosFortes(breakdown.natural, breakdown.adapted, breakdown.current);
      const pontosFracos = calcularRadarPontosFracos(breakdown.natural, breakdown.adapted, breakdown.current);
      const profileCatalogItem = PROFILES_CATALOG[blend] || PROFILES_CATALOG[primary];

      return (
        <div className="space-y-8 mt-8">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Detalhamento Completo do Relatório Original
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Análise Multidimensional Aprofundada
            </h3>
          </div>

          {/* 1. Perfil & Autoimagem */}
          <div className="space-y-6">
            {profileCatalogItem && <DiscProfileDetailsCard profile={profileCatalogItem} />}
            <DiscTransitionProfileCard scores={scores} />
            <AutoimagemVsPercebidaCard
              scoresNatural={breakdown.natural}
              scoresAdaptado={breakdown.adapted}
            />
          </div>

          {/* 2. Seção Oficial de Valores Prioritários e Riscos COMET */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <ReportValuesSection scores={scores} />
          </div>

          {/* 4. Atributos Marcantes & Indicadores de Adaptação */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AtributosMarcantesCard scores={scores} />
            <IndicadoresAdaptacaoCard
              naturalScores={breakdown.natural}
              adaptedScores={breakdown.adapted}
            />
          </div>

          {/* 5. Camadas Comportamentais & Talentos Reais */}
          <div className="space-y-6">
            <CamadasComportamentoAdaptacao
              naturalScores={breakdown.natural}
              adaptedScores={breakdown.adapted}
              currentScores={breakdown.current}
            />
            <TalentosCompetenciasCard scores={scores} breakdown={breakdown} />
          </div>

          {/* 6. Potenciais e Forças de Liderança (DNA de Talentos) */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            {strengthsRes ? (
              <StrengthsLeadershipReport
                strengthsResult={strengthsRes}
                personName={record.participantName}
              />
            ) : (
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-1.5">
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
                  Avaliação de Forças & Liderança não aplicada
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Este registro não contém respostas reais do módulo de 12 Talentos. Nenhum resultado foi simulado a partir do DISC.
                </p>
              </div>
            )}
          </div>

          {/* 7. Sabotadores & Pontos Fracos */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <PontosFracosDesafiosSection
              pontosFracos={pontosFracos}
              pontosFortes={pontosFortes}
            />
          </div>

          {/* 8. Modulação de Cargo e Liderança */}
          <div className="space-y-6">
            <CardsModulacaoCargo />
            <ReguasComportamentaisTalentos scores={scores} />
          </div>

          {/* 9. Carreira e Trajetórias */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <CarreiraTab
              participantName={record.participantName}
              participantRole={record.department || 'Profissional'}
              participantProfileCode={blend}
              participantProfileTitle={T[primary]?.label || primary}
              arquetipo={T[primary]?.tag || 'Liderança Comportamental'}
              natural={breakdown.natural}
              current={breakdown.current}
            />
          </div>

          {/* 10. Desenvolvimento & PDI */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <DesenvolvimentoTab
              participantName={record.participantName}
              participantRole={record.department || 'Profissional'}
              participantProfileCode={blend}
              participantProfileTitle={T[primary]?.label || primary}
              arquetipo={T[primary]?.tag || 'Liderança Comportamental'}
              natural={breakdown.natural}
              current={breakdown.current}
            />
          </div>
        </div>
      );
    },
    pageCount: 25,
    renderPages: (record, user, startPage) => {
      const scores = record.scores || { D: 50, I: 50, S: 50, C: 50 };
      const breakdown = record.breakdown || deriveBreakdownFromScores(scores);
      const currentScores = breakdown.current || scores;
      const resolvedProfile = resolveDiscProfileCode(currentScores);
      const blend = resolvedProfile.code;
      const strengthsRes = record.strengthsResult;

      return (
        <DiscIntegratedReportPages
          personName={user.name || record.participantName}
          startPage={startPage}
          scores={scores}
          breakdown={breakdown}
          profileCode={blend}
          strengthsResult={strengthsRes}
          department={user.profissao || record.department}
        />
      );
    },
  },

  // ── 2. TEMPERAMENTO: 4 TEMPERAMENTOS CLÁSSICOS + TYPIX DISCOVERY ──
  {
    id: 'temperamento',
    name: '4 Temperamentos — Perfil dos Temperamentos',
    shortName: '4 Temperamentos',
    areaId: 'temperamento',
    areaName: 'Temperamento',
    order: 2,
    badgeColor: '#06B6D4',
    estimatedMinutes: 16,
    description: 'Mapeia Sanguíneo, Colérico, Melancólico e Fleumático (40 questões) integrado ao Relatório Cromático Typix Discovery (50 questões).',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'temperamento' || t.id.includes('temperamento')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      const latest = sorted[0];

      if (!latest.scores) {
        return {
          status: 'error',
          record: latest,
          errorMessage: 'Falha técnica na recuperação dos percentuais de temperamento.',
        };
      }

      return { status: 'completed', record: latest };
    },
    renderSummary: (record, user) => {
      const colerico = record.scores.D ?? 0;
      const sanguineo = record.scores.I ?? 0;
      const fleumatico = record.scores.S ?? 0;
      const melancolico = record.scores.C ?? 0;
      const total = colerico + sanguineo + fleumatico + melancolico || 100;

      const pC = Math.round((colerico / total) * 100);
      const pS = Math.round((sanguineo / total) * 100);
      const pF = Math.round((fleumatico / total) * 100);
      const pM = Math.round((melancolico / total) * 100);

      const items = [
        { key: 'colerico' as TemperamentKey, val: pC, label: 'Colérico' },
        { key: 'sanguineo' as TemperamentKey, val: pS, label: 'Sanguíneo' },
        { key: 'fleumatico' as TemperamentKey, val: pF, label: 'Fleumático' },
        { key: 'melancolico' as TemperamentKey, val: pM, label: 'Melancólico' },
      ].sort((a, b) => b.val - a.val);

      const primary = items[0].key;
      const secondary = items[1].key;
      const blendKey = getBlendKey(primary, secondary);
      const blend = BLEND_PROFILES[blendKey] || BLEND_PROFILES['fleumatico-fleumatico'];

      return (
        <div className="space-y-6">
          {/* Header Resumo */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-[#06B6D4]">
                Resumão Oficial do Teste
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                {blend.title} ({items[0].label} &amp; {items[1].label})
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {blend.description}
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/15 shrink-0 text-center">
              <div>
                <div className="text-[10px] font-black text-rose-400">Colérico</div>
                <div className="text-base font-black">{pC}%</div>
              </div>
              <div>
                <div className="text-[10px] font-black text-amber-400">Sanguíneo</div>
                <div className="text-base font-black">{pS}%</div>
              </div>
              <div>
                <div className="text-[10px] font-black text-emerald-400">Fleumático</div>
                <div className="text-base font-black">{pF}%</div>
              </div>
              <div>
                <div className="text-[10px] font-black text-blue-400">Melancólico</div>
                <div className="text-base font-black">{pM}%</div>
              </div>
            </div>
          </div>

          {/* Gráfico do Radar Biocomportamental */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-500" />
              Radar dos 4 Temperamentos Clássicos
            </h4>
            <TemperamentRadarSection
              scores={{
                colerico,
                sanguineo,
                fleumatico,
                melancolico,
              }}
              percentages={{
                colerico: pC,
                sanguineo: pS,
                fleumatico: pF,
                melancolico: pM,
              }}
              primary={primary}
            />
          </div>
        </div>
      );
    },
    renderDetails: (record, user) => {
      const colerico = record.scores.D ?? 0;
      const sanguineo = record.scores.I ?? 0;
      const fleumatico = record.scores.S ?? 0;
      const melancolico = record.scores.C ?? 0;
      const total = colerico + sanguineo + fleumatico + melancolico || 100;

      const pC = Math.round((colerico / total) * 100);
      const pS = Math.round((sanguineo / total) * 100);
      const pF = Math.round((fleumatico / total) * 100);
      const pM = Math.round((melancolico / total) * 100);

      const items = [
        { key: 'colerico' as TemperamentKey, val: pC, label: 'Colérico' },
        { key: 'sanguineo' as TemperamentKey, val: pS, label: 'Sanguíneo' },
        { key: 'fleumatico' as TemperamentKey, val: pF, label: 'Fleumático' },
        { key: 'melancolico' as TemperamentKey, val: pM, label: 'Melancólico' },
      ].sort((a, b) => b.val - a.val);

      const primary = items[0].key;
      const secondary = items[1].key;
      const blendKey = getBlendKey(primary, secondary);
      const blend = BLEND_PROFILES[blendKey] || BLEND_PROFILES['fleumatico-fleumatico'];

      return (
        <div className="space-y-8 mt-8">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              Detalhamento Completo do Relatório Original
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Análise Tipológica &amp; Dinâmica das Forças Inatas
            </h3>
          </div>

          {/* Arte Heroica & Dimensões */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex justify-center">
            <TemperamentHeroArt
              primary={primary}
              secondary={secondary}
              primaryPercent={items[0].val}
              secondaryPercent={items[1].val}
            />
          </div>

          {/* Abas Completas Renderizadas em Sequência Editorial */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <TemperamentTabsSection
              primary={primary}
              secondary={secondary}
              blend={blend}
              clienteNome={user.name || record.participantName}
              scores={{ colerico, sanguineo, melancolico, fleumatico }}
              typixResult={record.typixDiscoveryResult}
            />
          </div>
        </div>
      );
    },
    pageCount: 6,
    renderPages: (record, user, startPage) => {
      const colerico = record.scores?.D ?? 0;
      const sanguineo = record.scores?.I ?? 0;
      const fleumatico = record.scores?.S ?? 0;
      const melancolico = record.scores?.C ?? 0;
      const total = colerico + sanguineo + fleumatico + melancolico || 100;

      const pC = Math.round((colerico / total) * 100);
      const pS = Math.round((sanguineo / total) * 100);
      const pF = Math.round((fleumatico / total) * 100);
      const pM = Math.round((melancolico / total) * 100);

      const items = [
        { key: 'colerico' as TemperamentKey, val: pC, label: 'Colérico' },
        { key: 'sanguineo' as TemperamentKey, val: pS, label: 'Sanguíneo' },
        { key: 'fleumatico' as TemperamentKey, val: pF, label: 'Fleumático' },
        { key: 'melancolico' as TemperamentKey, val: pM, label: 'Melancólico' },
      ].sort((a, b) => b.val - a.val);

      const primary = items[0].key;
      const secondary = items[1].key;
      const blendKey = getBlendKey(primary, secondary);
      const blend = BLEND_PROFILES[blendKey] || BLEND_PROFILES['fleumatico-fleumatico'];

      return (
        <TemperamentIntegratedReportPages
          personName={user.name || record.participantName}
          startPage={startPage}
          scores={record.scores}
          primary={primary}
          secondary={secondary}
          blend={blend}
          percentages={{
            colerico: pC,
            sanguineo: pS,
            fleumatico: pF,
            melancolico: pM,
          }}
          typixResult={record.typixDiscoveryResult}
        />
      );
    },
  },

  // ── 2B. TEMPERAMENTO: TCI — TEMPERAMENTO & CARÁTER (CLONINGER) ──
  {
    id: 'tci',
    name: 'TCI — Temperamento e Caráter',
    shortName: 'TCI',
    areaId: 'temperamento',
    areaName: 'Temperamento',
    order: 2.5,
    badgeColor: '#059669',
    estimatedMinutes: 10,
    description:
      'Inventário psicobiológico de Robert Cloninger com 28 questões avaliando 4 dimensões de Temperamento (NS, HA, RD, P) e 3 dimensões de Caráter (SD, C, ST).',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'tci' || t.id.includes('rec_tci_')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const tRes = record.tciResult;
      const sc = tRes?.scores;
      if (!sc) {
        return (
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-1.5">
            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
              Dados detalhados do TCI indisponíveis
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Este registro não possui os escores originais do TCI-28 salvos. Nenhum valor foi estimado a partir do DISC.
            </p>
          </div>
        );
      }
      const dims = [
        { key: 'NS', label: 'Busca Novidade', val: sc.NS, group: 'Temperamento' },
        { key: 'HA', label: 'Evitação Danos', val: sc.HA, group: 'Temperamento' },
        { key: 'RD', label: 'Dep. Recompensa', val: sc.RD, group: 'Temperamento' },
        { key: 'P', label: 'Persistência', val: sc.P, group: 'Temperamento' },
        { key: 'SD', label: 'Autodireção', val: sc.SD, group: 'Caráter' },
        { key: 'C', label: 'Cooperatividade', val: sc.C, group: 'Caráter' },
        { key: 'ST', label: 'Autotranscendência', val: sc.ST, group: 'Caráter' },
      ];

      return (
        <div className="space-y-5">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                Modelo Psicobiológico de Cloninger · TCI-28
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                {tRes?.archetype || record.blendKey || 'Arquétipo TCI Mapeado'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Síntese das 4 dimensões neurobiológicas inatas do Temperamento (NS, HA, RD, P) e dos 3 pilares adaptativos do Caráter (SD, C, ST).
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 block">
                Autodireção
              </span>
              <span className="text-xl font-black text-emerald-300">
                {Math.round(sc.SD)}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {dims.map((d) => (
              <div
                key={d.key}
                className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-center"
              >
                <div className="text-[9px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {d.group}
                </div>
                <div className="text-xs font-black text-slate-900 dark:text-white mt-0.5">
                  {d.key}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {d.label}
                </div>
                <div className="text-sm font-mono font-bold text-slate-900 dark:text-white mt-1">
                  {Math.round(d.val)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const tRes = record.tciResult;
      const sc = tRes?.scores;
      const analysis = tRes?.analysis;

      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Análise Psicobiológica Completa TCI
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Temperamento Inato vs. Caráter Adaptativo
            </h3>
          </div>

          {sc && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  4 Dimensões de Temperamento
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between"><span>NS · Busca por Novidade</span><strong>{Math.round(sc.NS)}%</strong></div>
                  <div className="flex justify-between"><span>HA · Evitação de Danos</span><strong>{Math.round(sc.HA)}%</strong></div>
                  <div className="flex justify-between"><span>RD · Dependência de Recompensa</span><strong>{Math.round(sc.RD)}%</strong></div>
                  <div className="flex justify-between"><span>P · Persistência</span><strong>{Math.round(sc.P)}%</strong></div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  3 Dimensões de Caráter
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between"><span>SD · Autodirecionamento</span><strong>{Math.round(sc.SD)}%</strong></div>
                  <div className="flex justify-between"><span>C · Cooperatividade</span><strong>{Math.round(sc.C)}%</strong></div>
                  <div className="flex justify-between"><span>ST · Autotranscendência</span><strong>{Math.round(sc.ST)}%</strong></div>
                </div>
              </div>
            </div>
          )}

          {analysis && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Síntese Psicobiológica
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {analysis.perfilPsicologico}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-2">
                    Pontos Fortes
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {(analysis.pontosFortes || []).map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-50/70 dark:bg-amber-950/30 p-5 rounded-2xl border border-amber-200 dark:border-amber-800/60">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                    Desafios de Crescimento
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {(analysis.desafiosCrescimento || []).map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'tci');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO TEMPERAMENTO"
            testName="TCI — TEMPERAMENTO E CARÁTER"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderSummary(record, user)}</div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO TEMPERAMENTO"
            testName="TCI · TEMPERAMENTO VS CARÁTER"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderDetails(record, user)}</div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 2C. TEMPERAMENTO: KTS-II — TEMPERAMENTOS DE KEIRSEY ──
  {
    id: 'kts',
    name: 'KTS-II — Tipos Psicológicos e Temperamentais',
    shortName: 'KTS-II',
    areaId: 'temperamento',
    areaName: 'Temperamento',
    order: 2.8,
    badgeColor: '#0D9488',
    estimatedMinutes: 15,
    description:
      'Questionário oficial de David Keirsey (70 questões em 7 colunas) para mapeamento dos 4 Temperamentos (Artesão SP, Guardião SJ, Idealista NF, Racional NT) e os 16 Papéis de Caráter.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'kts' || t.id.includes('rec_kts_')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const kRes = record.ktsResult;
      const sc = kRes?.scores;
      const dims = sc
        ? [
            { label: 'Energia Social', pair: 'E / I', dom: sc.EI.dominant, pct: Math.max(sc.EI.percentA, sc.EI.percentB) },
            { label: 'Coleta de Dados', pair: 'S / N', dom: sc.SN.dominant, pct: Math.max(sc.SN.percentA, sc.SN.percentB) },
            { label: 'Tomada de Decisão', pair: 'T / F', dom: sc.TF.dominant, pct: Math.max(sc.TF.percentA, sc.TF.percentB) },
            { label: 'Estilo de Vida', pair: 'J / P', dom: sc.JP.dominant, pct: Math.max(sc.JP.percentA, sc.JP.percentB) },
          ]
        : [];

      return (
        <div className="space-y-5">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-teal-400">
                Keirsey Temperament Sorter II · 70 Questões
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                {kRes ? `${kRes.typeCode} — ${kRes.roleName}` : record.blendKey || 'KTS-II Mapeado'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {kRes
                  ? `Temperamento ${kRes.temperamentName} (${kRes.temperamentId}) · ${kRes.subtitle}`
                  : 'Mapeamento dos 4 Temperamentos de David Keirsey e 16 Papéis de Caráter.'}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-teal-300 block">
                Temperamento
              </span>
              <span className="text-xl font-black text-teal-300">
                {kRes?.temperamentName || 'Keirsey'}
              </span>
            </div>
          </div>

          {dims.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {dims.map((d) => (
                <div
                  key={d.pair}
                  className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-center"
                >
                  <div className="text-[9px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    {d.pair}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                    {d.label}
                  </div>
                  <div className="text-lg font-mono font-black text-slate-900 dark:text-white mt-1">
                    {d.dom} · {d.pct}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    },
    renderDetails: (record) => {
      const kRes = record.ktsResult;
      const sc = kRes?.scores;

      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Detalhamento Tipológico KTS-II — Tipos Psicológicos e Temperamentais
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              As 4 Dicotomias &amp; Perfil de Caráter
            </h3>
          </div>

          {sc ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Extroversão (E) vs Introversão (I)', d: sc.EI },
                { title: 'Sensação (S) vs Intuição (N)', d: sc.SN },
                { title: 'Pensamento (T) vs Sentimento (F)', d: sc.TF },
                { title: 'Julgamento (J) vs Percepção (P)', d: sc.JP },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex justify-between text-xs font-bold text-slate-900 dark:text-white">
                    <span>{item.title}</span>
                    <span className="text-teal-600 dark:text-teal-400">{item.d.strength}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300">
                    <span>{item.d.letterA}: {item.d.percentA}% ({item.d.scoreA} pts)</span>
                    <span>{item.d.letterB}: {item.d.percentB}% ({item.d.scoreB} pts)</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Prevalência: <strong>{item.d.dominantLabel}</strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              Avaliação KTS-II registrada para este participante nas 70 questões oficiais de Keirsey.
            </div>
          )}
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'kts');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO TEMPERAMENTO"
            testName="KTS-II — TIPOS PSICOLÓGICOS E TEMPERAMENTAIS"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderSummary(record, user)}</div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO TEMPERAMENTO"
            testName="KTS-II · DICOTOMIAS & PERFIL DE CARÁTER"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderDetails(record, user)}</div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 2D. TEMPERAMENTO: PADRÃO DE REAÇÃO À FRUSTRAÇÃO ──
  {
    id: 'reacao',
    name: 'Frustração — Padrões de Reação à Frustração',
    shortName: 'Frustração',
    areaId: 'temperamento',
    areaName: 'Temperamento',
    order: 2.9,
    badgeColor: '#14B8A6',
    estimatedMinutes: 12,
    description:
      'Mapeia 8 dimensões de reação comportamental diante de contrariedades, críticas, obstáculos e imprevistos em 31 situações cotidianas.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'reacao' || t.id.includes('rec_reacao_')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const rRes = record.reacaoResult;
      const sortedDims: Array<{
        dimensionId: string;
        name: string;
        normalizedScore: number;
        experimentalBand: string;
      }> = rRes?.sortedDimensions || [];

      return (
        <div className="space-y-5">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-teal-400">
                Frustração — Padrões de Reação à Frustração · 31 Situações
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                {rRes?.predominantReactive?.name || record.blendKey || 'Padrão Mapeado'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {rRes
                  ? `Vetor Reativo Prevalente: ${rRes.predominantReactive?.name} (${rRes.predominantReactive?.normalizedScore}%) · Recurso Construtivo: ${rRes.predominantConstructive?.name} (${rRes.predominantConstructive?.normalizedScore}%).`
                  : 'Mapeamento dos vetores reativos e recursos construtivos diante de obstáculos cotidianos.'}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-teal-300 block">
                Recurso Principal
              </span>
              <span className="text-sm font-black text-teal-300">
                {rRes?.predominantConstructive?.name || 'Regulação'}
              </span>
            </div>
          </div>

          {sortedDims.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sortedDims.map((dim) => (
                <div
                  key={dim.dimensionId}
                  className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                    <span className="truncate pr-2">{dim.name}</span>
                    <span className="font-mono text-teal-600 dark:text-teal-400 shrink-0">
                      {dim.normalizedScore}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-teal-600 dark:bg-teal-500"
                      style={{ width: `${Math.max(4, dim.normalizedScore)}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {dim.experimentalBand}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    },
    renderDetails: (record) => {
      const rRes = record.reacaoResult;
      const triggers: Array<{
        category: string;
        dominantDimensionName: string;
        averageIntensity: number | null;
        averageFrequency: number | null;
      }> = rRes?.triggersAnalysis || [];
      const actionPlan: Array<{
        id: string;
        priorityTitle: string;
        targetBehavior: string;
        observableIndicator: string;
        userNotes?: string;
      }> = rRes?.actionPlan || [];

      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Detalhamento Situacional &amp; PDI
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Gatilhos por Contexto &amp; Plano de Desenvolvimento
            </h3>
          </div>

          {triggers.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {triggers.map((t) => (
                <div
                  key={t.category}
                  className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {t.category}
                  </div>
                  <div className="text-xs text-teal-600 dark:text-teal-400 font-semibold">
                    {t.dominantDimensionName}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 flex justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span>Intens.: {t.averageIntensity !== null ? `${t.averageIntensity}/4` : 'N/I'}</span>
                    <span>Freq.: {t.averageFrequency !== null ? `${t.averageFrequency}/4` : 'N/I'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {actionPlan.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Plano de Desenvolvimento Individual (PDI)
              </h4>
              <div className="grid grid-cols-1 gap-3">
                {actionPlan.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">
                      {item.priorityTitle}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.targetBehavior}
                    </p>
                    <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium">
                      Indicador: {item.observableIndicator}
                    </div>
                    {item.userNotes && item.userNotes.trim() && (
                      <div className="mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300">
                        <strong>Nota Pessoal:</strong> {item.userNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {triggers.length === 0 && actionPlan.length === 0 && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              Avaliação Frustração — Padrões de Reação à Frustração registrada para este participante nas 31 situações.
            </div>
          )}
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'reacao');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO TEMPERAMENTO"
            testName="FRUSTRAÇÃO — PADRÕES DE REAÇÃO À FRUSTRAÇÃO"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderSummary(record, user)}</div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO TEMPERAMENTO"
            testName="FRUSTRAÇÃO · GATILHOS & PDI"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderDetails(record, user)}</div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 3. ORIGEM: BIG SIX (OCEAN-H) ──
  {
    id: 'bigfive',
    name: 'BIG SIX — Traços de Personalidade',
    shortName: 'BIG SIX',
    areaId: 'origem',
    areaName: 'Origem',
    order: 3,
    badgeColor: '#8B5CF6',
    estimatedMinutes: 17,
    description: 'Mapeamento científico dos 6 Grandes Fatores de Personalidade (Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade) e suas 34 facetas.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'bigfive' || t.id.includes('bigfive')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      const latest = sorted[0];

      return { status: 'completed', record: latest };
    },
    renderSummary: (record, user) => {
      const bRes = record.bigfiveResult;
      if (!bRes?.results?.length) {
        return (
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-1.5">
            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
              Dados detalhados do Big Six indisponíveis
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Este registro não contém os escores reais dos fatores de personalidade. Nenhum resultado foi derivado do DISC.
            </p>
          </div>
        );
      }
      const resultsList = bRes.results.map((r) => ({
        domain: r.domain,
        name: r.title,
        percentage: r.percentage,
        levelLabel: r.scoreText === 'high' ? 'Alto' : r.scoreText === 'low' ? 'Baixo' : 'Médio',
        description: r.shortDescription || r.description,
      }));
      const hasSix = resultsList.some((r) => r.domain === 'H');

      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-purple-400">
                {hasSix ? 'Padrão-Ouro Científico · OCEAN-H' : 'Estrutura de Personalidade · 5 Fatores'}
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                {hasSix ? 'Estrutura de Personalidade (Big Six · OCEAN-H)' : 'Estrutura de Personalidade (Big Six · Registro 5 Fatores)'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {hasSix
                  ? 'Mapeamento dimensional dos Seis Grandes Fatores que definem padrões de conduta, tomadas de decisão, integridade ética e relações humanas.'
                  : 'Mapeamento dimensional dos fatores de personalidade do Big Six que definem padrões de conduta, tomadas de decisão e relações humanas.'}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-purple-300 block">
                Fatores Avaliados
              </span>
              <span className="text-xl font-black text-purple-300">
                {hasSix ? '6 / 6 (34 Facetas)' : '5 / 5 (30 Facetas)'}
              </span>
            </div>
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-2 ${hasSix ? 'lg:grid-cols-3 xl:grid-cols-6' : 'lg:grid-cols-5'} gap-3`}>
            {resultsList.map((res: any) => {
              const domainColors: Record<string, { bg: string; text: string; bar: string }> = {
                O: { bg: 'bg-sky-50 dark:bg-sky-950/50', text: 'text-sky-600 dark:text-sky-400', bar: 'bg-sky-500' },
                C: { bg: 'bg-emerald-50 dark:bg-emerald-950/50', text: 'text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
                E: { bg: 'bg-amber-50 dark:bg-amber-950/50', text: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
                A: { bg: 'bg-purple-50 dark:bg-purple-950/50', text: 'text-purple-600 dark:text-purple-400', bar: 'bg-purple-500' },
                N: { bg: 'bg-rose-50 dark:bg-rose-950/50', text: 'text-rose-600 dark:text-rose-400', bar: 'bg-rose-500' },
                H: { bg: 'bg-teal-50 dark:bg-teal-950/50', text: 'text-teal-600 dark:text-teal-400', bar: 'bg-teal-500' },
              };
              const col = domainColors[res.domain] || domainColors.C;
              return (
                <div
                  key={res.domain}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className={`text-[11px] font-black uppercase tracking-wider ${col.text}`}>
                        {res.domain} · {res.levelLabel || 'Nível'}
                      </span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">
                        {res.percentage}%
                      </span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                      {res.name}
                    </h5>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${col.bar}`}
                        style={{ width: `${res.percentage}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                      {res.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    },
    renderDetails: (record, user) => {
      const bRes = record.bigfiveResult;
      const hasSix = Boolean(bRes?.results?.some((r) => r.domain === 'H'));
      const metatraits = bRes?.results?.length ? computeBigSixMetatraits(bRes) : [];
      const rankedFacets = bRes?.results?.length ? getAllFacetsRanked(bRes) : [];
      const topFacets = rankedFacets.slice(0, 4);
      const bottomFacets = rankedFacets.length > 4 ? rankedFacets.slice(-3).reverse() : [];

      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-400">
              Detalhamento Dimensional Profundo
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {hasSix
                ? 'Análise dos 6 Grandes Domínios, Metatraços & 34 Facetas Científicas (Big Six · OCEAN-H)'
                : 'Análise dos 5 Grandes Domínios, Metatraços & 30 Facetas Científicas (IPIP-NEO)'}
            </h3>
          </div>

          {metatraits.length > 0 && (
            <div className={`grid grid-cols-1 ${metatraits.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-3`}>
              {metatraits.map((mt) => (
                <div
                  key={mt.id}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      {mt.scientificOrigin}
                    </span>
                    <span className="text-sm font-black font-mono tabular-nums" style={{ color: mt.color }}>
                      {mt.percentage}%
                    </span>
                  </div>
                  <div className="text-xs font-black text-slate-900 dark:text-white">{mt.title}</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mt.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {topFacets.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  Facetas Mais Expressivas ({rankedFacets.length} avaliadas)
                </div>
                <div className="space-y-2">
                  {topFacets.map((f) => (
                    <div key={`${f.domain}-${f.facetNumber}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {f.title}{' '}
                          <span className="text-[10px] font-normal text-slate-500">({f.domainTitle})</span>
                        </span>
                        <span className="font-mono tabular-nums font-black text-emerald-600 dark:text-emerald-400">
                          {f.percentage}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${f.percentage}%`, backgroundColor: f.domainColor }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  Facetas de Menor Intensidade (Zonas de Atenção)
                </div>
                <div className="space-y-2">
                  {bottomFacets.map((f) => (
                    <div key={`${f.domain}-${f.facetNumber}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {f.title}{' '}
                          <span className="text-[10px] font-normal text-slate-500">({f.domainTitle})</span>
                        </span>
                        <span className="font-mono tabular-nums font-black text-amber-600 dark:text-amber-400">
                          {f.percentage}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${f.percentage}%`, backgroundColor: f.domainColor }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                {hasSix ? 'Fundamentos Teóricos do Modelo Big Six (OCEAN-H)' : 'Fundamentos Teóricos do Modelo Big Six'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {hasSix
                  ? 'O modelo Big Six (OCEAN-H) integra as 5 dimensões clássicas do IPIP-NEO-120 ao fator Honestidade-Humildade, mapeando traços contínuos com alto rigor estatístico, transparência ética e replicabilidade psicométrica.'
                  : 'O modelo Big Six (OCEAN-H) mapeia dimensões universais da personalidade através de estudos transculturais. Diferente de tipologias puras, opera em espectros contínuos, medindo traços primários com alto rigor estatístico e replicabilidade psicométrica.'}
              </p>
              <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-900 dark:text-purple-200">
                <strong>Dimensões Integradas:</strong>{' '}
                {hasSix
                  ? 'Abertura à Mudança, Disciplina de Execução, Conectividade Social, Cooperação Altruísta, Regulação do Estresse e Honestidade-Humildade.'
                  : 'Abertura à Mudança, Disciplina de Execução, Conectividade Social, Cooperação Altruísta e Regulação do Estresse.'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                Aplicação Estratégica &amp; Liderança
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                No contexto organizacional, pontuações elevadas em Conscienciosidade predizem consistência e excelência em entregas; alta Abertura favorece inovação e pensamento lateral; Extroversão impulsiona liderança e engajamento; baixa pontuação em Neuroticismo garante serenidade sob pressão{hasSix ? '; e Honestidade-Humildade elevada fortalece confiança institucional, integridade e governança ética.' : '.'}
              </p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Status da Avaliação:</strong>{' '}
                {hasSix
                  ? 'Mapeada com sucesso através dos 136 itens psicométricos calibrados do modelo Big Six (OCEAN-H).'
                  : 'Mapeada com sucesso através dos 120 itens psicométricos calibrados da versão IPIP-NEO-120.'}
              </div>
            </div>
          </div>
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'bigfive');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO ORIGEM"
            testName="BIG SIX — TRAÇOS DE PERSONALIDADE"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderSummary(record, user)}
            </div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO ORIGEM"
            testName="BIG SIX — DETALHAMENTO & FACETAS"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderDetails(record, user)}
            </div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 4. MENTALIDADE: MINDSET DE CRESCIMENTO ──
  {
    id: 'mindset',
    name: 'Mindset de Crescimento — Mentalidade de Desenvolvimento',
    shortName: 'Mindset de Crescimento',
    areaId: 'mentalidade',
    areaName: 'Mentalidade',
    order: 4,
    badgeColor: '#06B6D4',
    estimatedMinutes: 12,
    description: 'Diagnostica predisposição a aprendizado contínuo, adaptabilidade a mudanças e raciocínio analítico sob incerteza.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'mindset' || t.id.includes('mindset')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      const latest = sorted[0];

      return { status: 'completed', record: latest };
    },
    renderSummary: (record, user) => {
      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-cyan-400">
                Resumão Oficial do Teste
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                Mindset Predominante: Crescimento &amp; Solução Pragmática
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Forte flexibilidade cognitiva, resiliência ante erros e raciocínio voltado a resultados concretos.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-300 block">
                Índice de Crescimento
              </span>
              <span className="text-xl font-black text-emerald-400">89%</span>
            </div>
          </div>
        </div>
      );
    },
    renderDetails: (record, user) => {
      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              Detalhamento Completo do Relatório Original
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Dimensões do Processamento Cognitivo e Aprendizado
            </h3>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white">
              Flexibilidade Conceitual e Resposta a Desafios
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              O participante demonstra facilidade para decompor cenários ambíguos em hipóteses testáveis. Apresenta predisposição favorável a assimilar novas ferramentas e adaptar metodologias com base em métricas reais.
            </p>
          </div>
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'mindset');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO MENTALIDADE"
            testName="MINDSET DE CRESCIMENTO — MENTALIDADE DE DESENVOLVIMENTO"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderSummary(record, user)}
            </div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO MENTALIDADE"
            testName="MINDSET DE CRESCIMENTO · DETALHAMENTO"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderDetails(record, user)}
            </div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 5. EMOCIONAL: INTELIGÊNCIA EMOCIONAL ──
  {
    id: 'ie',
    name: 'IE — Inteligência Emocional',
    shortName: 'IE',
    areaId: 'emocional',
    areaName: 'Emocional',
    order: 5,
    badgeColor: '#F43F5E',
    estimatedMinutes: 10,
    description: 'Mapeia Autoconsciência, Autogestão (Gestão das Emoções), Automotivação, Empatia e Habilidades Sociais em 40 questões com comparativo direto e PDI.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'ie' || t.id.includes('rec_ie_') || t.id === 'rec_carlos_ie' || Boolean(t.ieResult)) &&
          !t.bonusResult &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      const latest = sorted[0];

      return { status: 'completed', record: latest };
    },
    renderSummary: (record) => {
      const hasScores = Boolean(record.ieResult?.scores);
      const ieScores = hasScores
        ? IE_DIMENSIONS_LIST.map((d) => ({
            ...record.ieResult.scores[d.id],
            canonName: d.name,
            canonShortName: d.shortName,
          })).filter((s) => typeof s.score === 'number')
        : [];
      const topDim = ieScores.length > 0 ? [...ieScores].sort((a, b) => b.score - a.score)[0] : null;
      const avgPct =
        ieScores.length > 0
          ? Math.round(ieScores.reduce((acc, s) => acc + s.percentage, 0) / ieScores.length)
          : null;
      const goleman = hasScores
        ? computeGolemanAnalytics(record.ieResult.scores, record.ieResult.answers || {})
        : null;

      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="text-[10px] font-black uppercase tracking-widest text-rose-400">
                Metodologia Daniel Goleman · 5 Áreas (Competência Pessoal &amp; Social)
              </div>
              <h3 className="text-xl sm:text-2xl font-black">
                {topDim ? `${topDim.canonName} (${topDim.classification})` : 'Diagnóstico de Inteligência Emocional'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {goleman
                  ? goleman.narrative
                  : 'Avaliação estruturada nas 5 áreas de Daniel Goleman: Autoconsciência, Autogestão, Automotivação, Empatia e Habilidades Sociais.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                  Índice Médio IE: {avgPct !== null ? `${avgPct}%` : 'Indisponível'}
                </span>
                {goleman && (
                  <>
                    <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                      Comp. Pessoal: {goleman.personalPct}%
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                      Comp. Social: {goleman.socialPct}%
                    </span>
                  </>
                )}
              </div>
            </div>

            {hasScores && (
              <div className="bg-white rounded-2xl p-3 border border-white/20 shrink-0">
                <IeRadarChart scores={record.ieResult.scores} size={230} theme="light" />
              </div>
            )}
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const hasScores = Boolean(record.ieResult?.scores);
      const goleman = hasScores
        ? computeGolemanAnalytics(record.ieResult.scores, record.ieResult.answers || {})
        : null;

      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">
              Comparativo Direto · Modelo Daniel Goleman
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              As 5 Áreas da Inteligência Emocional (Autoconsciência, Autogestão, Automotivação, Empatia e Habilidades Sociais)
            </h3>
          </div>

          {goleman && (
            <>
              {/* Comparativo visual direto das 5 áreas */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Comparativo Direto das 5 Áreas (8 a 40 pts)
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    Média pessoal: {goleman.overallMeanScore.toFixed(1)}/40
                  </span>
                </div>
                <div className="space-y-2.5">
                  {goleman.fiveAreasComparison.map((area) => (
                    <div key={area.dimensionId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          #{area.rank} · {area.name}{' '}
                          <span className="text-[10px] font-normal text-slate-500">({area.groupLabel})</span>
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {area.score}/40 ({area.percentage}%) · {area.classification}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${area.group === 'pessoal' ? 'bg-rose-500' : 'bg-sky-500'}`}
                          style={{ width: `${Math.max(5, area.normalizedPct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['pessoal', 'social'] as const).map((groupKey) => {
                  const grp = GOLEMAN_META_GROUPS[groupKey];
                  const pct = groupKey === 'pessoal' ? goleman.personalPct : goleman.socialPct;
                  const avg = groupKey === 'pessoal' ? goleman.personalAvgScore : goleman.socialAvgScore;
                  return (
                    <div
                      key={groupKey}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black" style={{ color: grp.colorHex }}>
                          {grp.title}
                        </span>
                        <span className="text-xs font-mono tabular-nums font-black text-slate-900 dark:text-white">
                          {avg.toFixed(1)}/40 ({pct}%)
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">{grp.subtitle}</div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {grp.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {goleman ? (
            <div className="grid grid-cols-1 gap-3">
              {goleman.fiveAreasComparison.map((area) => {
                const fw = GOLEMAN_DIMENSIONS_FRAMEWORK[area.dimensionId];
                return (
                  <div
                    key={area.dimensionId}
                    className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {area.order}. {area.name}
                      </span>
                      <span className="text-xs font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">
                        {area.score}/40 ({area.classification})
                      </span>
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">
                      {fw.groupLabel} ({area.questionRange}) · {fw.subcompetencies.map((s) => s.name).join(' · ')}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>O que mede:</strong> {area.whatItMeasures}
                    </p>
                    <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                      <strong>Leitura do resultado:</strong> {area.resultExplanation}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                Regulação Emocional e Tomada de Decisão
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Diagnóstico gerado pelo instrumento COMET IE baseado nas 5 dimensões de Daniel Goleman e Plano de Desenvolvimento Individual (PDI).
              </p>
            </div>
          )}
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'ie');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO EMOCIONAL"
            testName="IE — INTELIGÊNCIA EMOCIONAL"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderSummary(record, user)}
            </div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO EMOCIONAL"
            testName="IE — INTELIGÊNCIA EMOCIONAL · DETALHAMENTO"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderDetails(record, user)}
            </div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 5B. EMOCIONAL: DERS-36 REGULAÇÃO EMOCIONAL COMPLETA ──
  {
    id: 'ders',
    name: 'Autorregulação DERS-36 — Regulação Emocional e Autocontrole',
    shortName: 'Autorregulação DERS-36',
    areaId: 'emocional',
    areaName: 'Emocional',
    order: 6,
    badgeColor: '#14B8A6',
    estimatedMinutes: 10,
    description: 'Escala completa de 36 questões (Gratz & Roemer, 2004) avaliando Consciência, Clareza, Metas, Impulsos, Estratégias e Não Aceitação Emocional.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'ders' || t.id.includes('rec_ders_')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const res = record.dersResult;
      const totalScore = res?.totalScore36 ?? 0;
      const patternTitle = res?.dominantPattern?.title || 'Regulação Emocional DERS-36';
      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-teal-400">
                Resumão Oficial DERS-36
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">{patternTitle}</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {res?.dominantPattern?.description ||
                  'Mapeamento das 6 subescalas de dificuldade na regulação emocional (Gratz & Roemer, 2004).'}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-teal-300 block">
                Escore Total
              </span>
              <span className="text-xl font-black text-teal-400">
                {totalScore ? `${totalScore}/180` : record.blendKey || 'Mapeado'}
              </span>
            </div>
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const subscales = record.dersResult?.subscales
        ? (Object.values(record.dersResult.subscales) as Array<{
            key: string;
            name: string;
            score: number;
            max: number;
            percentage: number;
            description: string;
          }>)
        : [];
      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Detalhamento Completo DERS-36
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              As 6 Subescalas da Regulação Emocional
            </h3>
          </div>
          {subscales.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subscales.map((sub) => (
                <div
                  key={sub.key}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {sub.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">
                      {sub.score}/{sub.max} ({sub.percentage}%)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {sub.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Avaliação DERS-36 concluída nas 6 dimensões psicométricas de regulação emocional.
              </p>
            </div>
          )}
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'ders');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO EMOCIONAL"
            testName="AUTORREGULAÇÃO DERS-36 — REGULAÇÃO EMOCIONAL E AUTOCONTROLE"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderSummary(record, user)}</div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO EMOCIONAL"
            testName="AUTORREGULAÇÃO DERS-36 · DETALHAMENTO DAS 6 SUBESCALAS"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderDetails(record, user)}</div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 5C. EMOCIONAL: PEAP — MENTALIDADE DE REALIZAÇÃO PESSOAL ──
  {
    id: 'peap',
    name: 'PEAP — Mentalidade de Realização Pessoal',
    shortName: 'PEAP',
    areaId: 'emocional',
    areaName: 'Emocional',
    order: 7,
    badgeColor: '#F97316',
    estimatedMinutes: 20,
    description:
      'Sistema psicométrico unificado integrando P-Scale (Positividade), ELOT (Otimismo e Pessimismo), ASQ (Estilo Explicativo) e PCQ-24 (Capital Psicológico HERO).',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'peap' || t.id.includes('rec_peap_')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const res = record.peapResult;
      const idx = res?.unifiedAnalysis?.globalMindsetIndex ?? 0;
      const label = res?.unifiedAnalysis?.globalMindsetLabel || 'Mentalidade de Realização';
      const summary =
        res?.unifiedAnalysis?.globalProfileSummary ||
        'Integração científica de Positividade (P-Scale), Otimismo & Pessimismo (ELOT), Estilo Explicativo (ASQ) e Capital Psicológico (PCQ-24).';
      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                Índice Global PEAP · Mentalidade de Realização
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">{label}</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">{summary}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-300 block">
                Índice Global
              </span>
              <span className="text-xl font-black text-orange-400">
                {idx ? `${Math.round(idx)}%` : record.blendKey || 'Mapeado'}
              </span>
            </div>
          </div>
          {res && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-black uppercase text-slate-400 block">P-Scale (Positividade)</span>
                <span className="text-base font-black text-slate-900 dark:text-white">
                  {res.module1Report?.positivity?.meanScore?.toFixed(2) || '-'} / 5.0
                </span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-black uppercase text-slate-400 block">ELOT (Otimismo)</span>
                <span className="text-base font-black text-slate-900 dark:text-white">
                  {res.module1Report?.optimism?.meanScore?.toFixed(2) || '-'} / 5.0
                </span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-black uppercase text-slate-400 block">PCQ-24 (PsyCap)</span>
                <span className="text-base font-black text-slate-900 dark:text-white">
                  {res.module2Report?.pcqReport?.meanScoreTotal?.toFixed(2) || '-'} / 6.0
                </span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-black uppercase text-slate-400 block">ASQ (Composto)</span>
                <span className="text-base font-black text-slate-900 dark:text-white">
                  {res.module2Report?.asqReport?.scores?.compositeTotal?.toFixed(2) ?? '-'}
                </span>
              </div>
            </div>
          )}
        </div>
      );
    },
    renderDetails: (record) => {
      const res = record.peapResult;
      const hero = res?.module2Report?.pcqReport?.dimensions;
      const actions: string[] = res?.unifiedAnalysis?.unifiedDevelopmentPlan?.executiveActions || [];
      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Detalhamento Completo PEAP
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Pilares HERO, Sinergias e Plano Executivo
            </h3>
          </div>
          {hero ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'hope', label: 'Esperança (Hope)', data: hero.hope },
                { key: 'efficacy', label: 'Autoeficácia (Efficacy)', data: hero.efficacy },
                { key: 'resilience', label: 'Resiliência (Resilience)', data: hero.resilience },
                { key: 'optimism', label: 'Otimismo (Optimism)', data: hero.optimism },
              ].map((item) => (
                <div
                  key={item.key}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-900 dark:text-white">{item.label}</span>
                    <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
                      {item.data?.mean?.toFixed(2) || '-'} / 6.0 · {item.data?.classification || ''}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.data?.interpretation || ''}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Avaliação PEAP concluída com integração completa dos 4 instrumentos psicométricos.
              </p>
            </div>
          )}
          {actions.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400 block">
                Ações Executivas Prioritárias
              </span>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {actions.slice(0, 4).map((act, i) => (
                  <li key={i}>{act}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'peap');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO EMOCIONAL"
            testName="PEAP — MENTALIDADE DE REALIZAÇÃO PESSOAL"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderSummary(record, user)}</div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO EMOCIONAL"
            testName="PEAP · PILARES HERO & PLANO EXECUTIVO"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderDetails(record, user)}</div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 5D. EMOCIONAL: PERMA — BEM-ESTAR E FLORESCIMENTO ──
  {
    id: 'perma',
    name: 'PERMA — Bem-Estar e Florescimento',
    shortName: 'PERMA',
    areaId: 'emocional',
    areaName: 'Emocional',
    order: 8,
    badgeColor: '#8B5CF6',
    estimatedMinutes: 8,
    description:
      'Medidor de bem-estar psicológico e florescimento humano baseado nos 5 pilares da Psicologia Positiva de Martin Seligman (P-E-R-M-A) integrado ao Índice WHO-5 da OMS.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'perma' || t.id.includes('rec_perma_')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) {
        return { status: 'not_started' };
      }

      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const s = record.permaResult?.scores
        ? normalizeScoresRecord(record.permaResult.scores)
        : null;
      const overall = s?.overall ?? 0;
      const verdict = s ? getVerdictForScores(s) : null;
      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-violet-400">
                PERMA-Profiler Oficial · Butler & Kern (2016)
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                {record.blendKey || 'Bem-Estar & Florescimento'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {verdict
                  ? `${verdict.patternLabel}: ${verdict.title}`
                  : 'Avaliação dos 5 pilares de Martin Seligman com indicadores complementares de saúde e regulação emocional.'}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-violet-300 block">
                Bem-Estar Geral
              </span>
              <span className="text-xl font-black text-violet-300">
                {s ? `${overall.toFixed(1)}/10` : record.blendKey || 'Mapeado'}
              </span>
            </div>
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const s = record.permaResult?.scores
        ? normalizeScoresRecord(record.permaResult.scores)
        : null;
      const verdict = s ? getVerdictForScores(s) : null;
      const pillars: Array<{ key: string; name: string; score: number; displayScore?: string }> = s
        ? [
            { key: 'P', name: 'Emoções Positivas', score: s.pos },
            { key: 'E', name: 'Engajamento & Flow', score: s.eng },
            { key: 'R', name: 'Relacionamentos Positivos', score: s.rel },
            { key: 'M', name: 'Sentido & Propósito', score: s.mea },
            { key: 'A', name: 'Realização & Maestria', score: s.acc },
            { key: 'N', name: 'Emoções Negativas (menor é melhor)', score: s.neg },
            { key: 'H', name: 'Saúde Física', score: s.health },
            { key: 'S', name: 'Solidão Percebida (menor é melhor)', score: s.loneliness },
            { key: 'F', name: 'Felicidade Geral (Item 23)', score: s.happiness },
            ...(s.who5
              ? [
                  {
                    key: 'WHO-5',
                    name: `Índice OMS (${s.who5.label})`,
                    score: s.who5.percentage,
                    displayScore: `${s.who5.percentage}% (${s.who5.rawSum}/25)`,
                  },
                ]
              : []),
          ]
        : [];
      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-400">
              Detalhamento Completo PERMA-Profiler {s?.who5 ? '& WHO-5 OMS (28 Itens)' : '(23 Itens)'}
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Os 5 Pilares & Indicadores Complementares
            </h3>
          </div>
          {pillars.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {pillars.map((p) => (
                  <div
                    key={p.key}
                    className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-[10px] font-black uppercase text-violet-500 block">
                        Eixo {p.key}
                      </span>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {p.name}
                      </span>
                    </div>
                    <span className="text-sm font-mono font-bold text-violet-600 dark:text-violet-400 shrink-0 tabular-nums">
                      {p.displayScore || `${Number(p.score).toFixed(1)}/10`}
                    </span>
                  </div>
                ))}
              </div>
              {verdict && (
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-violet-600 dark:text-violet-400">
                    Diagnóstico Cruzado · {verdict.patternLabel}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {verdict.verdict}
                  </p>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Ação recomendada: {verdict.shortAdvice}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Avaliação PERMA concluída nos 5 pilares do bem-estar autêntico.
              </p>
            </div>
          )}
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'perma');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO EMOCIONAL"
            testName="PERMA — BEM-ESTAR E FLORESCIMENTO"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderSummary(record, user)}</div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO EMOCIONAL"
            testName="PERMA · DETALHAMENTO DOS 5 PILARES"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">{self?.renderDetails(record, user)}</div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── 5B. COMPORTAMENTO: MBTI INTEGRADO ──
  {
    id: 'mbti_integrado',
    name: 'MBTI Integrado — Preferências de Personalidade',
    shortName: 'MBTI Integrado',
    areaId: 'comportamento',
    areaName: 'Comportamento',
    order: 1.9,
    badgeColor: '#6366F1',
    estimatedMinutes: 14,
    description:
      'Bateria tipológica dupla (72 itens) integrando OEJTS 1.2 e MBTI-40 para validar preferências E/I, S/N, T/F, J/P e 7 dimensões práticas.',
    status: 'active',
    pageCount: 1,
    checkStatus: (allTests, user) => {
      const matchesUser = (t: CompletedTestRecord) =>
        t.participantId === user.id ||
        (user.email && t.participantEmail === user.email) ||
        t.participantName === user.name;
      const mbti40Tests = allTests
        .filter(
          (t) =>
            matchesUser(t) &&
            (t.testType === 'bonus_mbti40' || t.bonusResult?.instrumentId === 'inst:mbti40:v1')
        )
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
      if (mbti40Tests.length > 0) return { status: 'completed', record: mbti40Tests[0] };
      const oejtsTests = allTests
        .filter(
          (t) =>
            matchesUser(t) &&
            (t.testType === 'bonus_oejts12' || t.bonusResult?.instrumentId === 'inst:oejts12:v1')
        )
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
      if (oejtsTests.length > 0) return { status: 'completed', record: oejtsTests[0] };
      return { status: 'not_started' };
    },
    renderSummary: (record) => {
      const res = record.bonusResult;
      const typeCode = res?.oejtsType || record.blendKey || 'Tipo Mapeado';
      return (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/85 to-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
                Dimensão Comportamento · MBTI Integrado (72 itens)
              </div>
              <h3 className="text-lg sm:text-xl font-black mt-1">
                {res?.report.headlineResult || `Perfil Tipológico ${typeCode}`}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {(res ? getEnrichedFinalSummary(res) : '') ||
                  'Preferências psicológicas junguianas avaliadas nas dicotomias E/I, S/N, T/F e J/P com 7 áreas práticas.'}
              </p>
            </div>
            <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300 block">
                {res?.report.primaryMetricLabel || 'Código Tipológico'}
              </span>
              <span className="text-lg font-black text-white font-mono tabular-nums">
                {res?.report.primaryMetricValue || typeCode}
              </span>
            </div>
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const res = record.bonusResult;
      if (!res) return null;
      return (
        <div className="space-y-4">
          <BonusCharts
            chartType={res.chartType}
            dimensions={res.dimensions}
            viaVirtues={res.viaVirtues}
            overallScore={res.overallScore}
            overallLabel={res.overallLabel}
            oejtsType={res.oejtsType}
            isCompact
          />
          {res.report.howToDevelop.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Recomendações Práticas de Comportamento
              </div>
              {res.report.howToDevelop.slice(0, 3).map((rec, i) => (
                <p key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  • {rec}
                </p>
              ))}
            </div>
          )}
        </div>
      );
    },
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'mbti_integrado');
      return (
        <A4PageWrapper
          pageNumber={startPage}
          areaName="DIMENSÃO COMPORTAMENTO"
          testName="MBTI INTEGRADO — PREFERÊNCIAS DE PERSONALIDADE"
          participantName={user.name || record.participantName}
        >
          <div className="space-y-4">
            {self?.renderSummary(record, user)}
            {self?.renderDetails(record, user)}
          </div>
        </A4PageWrapper>
      );
    },
  },

  // ── 6. MENTALIDADE: VIA 24 FORÇAS DE CARÁTER E 6 VIRTUDES ──
  {
    id: 'ipip_via_r',
    name: 'VIA 24 — 24 Forças de Caráter e 6 Virtudes',
    shortName: 'VIA 24',
    areaId: 'mentalidade',
    areaName: 'Mentalidade',
    order: 4.5,
    badgeColor: '#0EA5E9',
    estimatedMinutes: 12,
    description:
      'Mapeia as 24 forças assinatura de caráter e as 6 virtudes universais em 96 itens balanceados de domínio público.',
    status: 'active',
    pageCount: 1,
    checkStatus: (allTests, user) => {
      const userTests = allTests
        .filter(
          (t) =>
            (t.testType === 'bonus_ipip_via_r' ||
              t.testType === 'ipip_via_r' ||
              t.bonusResult?.instrumentId === 'inst:ipip_via_r:v1') &&
            (t.participantId === user.id ||
              (user.email && t.participantEmail === user.email) ||
              t.participantName === user.name)
        )
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
      if (userTests.length === 0) return { status: 'not_started' };
      return { status: 'completed', record: userTests[0] };
    },
    renderSummary: (record) => {
      const res = record.bonusResult;
      return (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-sky-950/85 to-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-sky-300">
                Dimensão Mentalidade · VIA 24 Forças &amp; 6 Virtudes
              </div>
              <h3 className="text-lg sm:text-xl font-black mt-1">
                {res?.report.headlineResult || record.blendKey || '24 Forças de Caráter Mapeadas'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {(res ? getEnrichedFinalSummary(res) : '') ||
                  'Ranking das 24 forças pessoais agrupadas nas 6 virtudes universais (Sabedoria, Coragem, Humanidade, Justiça, Temperança e Transcendência).'}
              </p>
            </div>
            {res && (
              <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-sky-300 block">
                  {res.report.primaryMetricLabel}
                </span>
                <span className="text-lg font-black text-white tabular-nums">
                  {res.report.primaryMetricValue}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const res = record.bonusResult;
      if (!res) return null;
      return (
        <div className="space-y-4">
          <BonusCharts
            chartType={res.chartType}
            dimensions={res.dimensions}
            viaVirtues={res.viaVirtues}
            overallScore={res.overallScore}
            overallLabel={res.overallLabel}
            isCompact
          />
          {res.report.howToDevelop.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Aplicação das Forças Assinatura
              </div>
              {res.report.howToDevelop.slice(0, 3).map((rec, i) => (
                <p key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  • {rec}
                </p>
              ))}
            </div>
          )}
        </div>
      );
    },
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'ipip_via_r');
      return (
        <A4PageWrapper
          pageNumber={startPage}
          areaName="DIMENSÃO MENTALIDADE"
          testName="VIA 24 — 24 FORÇAS DE CARÁTER E 6 VIRTUDES"
          participantName={user.name || record.participantName}
        >
          <div className="space-y-4">
            {self?.renderSummary(record, user)}
            {self?.renderDetails(record, user)}
          </div>
        </A4PageWrapper>
      );
    },
  },

  // ── 7. TEMPERAMENTO: PERFIL NEUROTEMPERAMENTAL (BIS/BAS) ──
  {
    id: 'neurotemperamento',
    name: 'Perfil Neurotemperamental (BIS/BAS) — Sensibilidade, Impulsividade e Reatividade',
    shortName: 'Perfil Neurotemperamental (BIS/BAS)',
    areaId: 'temperamento',
    areaName: 'Temperamento',
    order: 2.95,
    badgeColor: '#10B981',
    estimatedMinutes: 16,
    description:
      'Bateria de 84 itens em 3 blocos integrados: Motivação BIS/BAS, Controle de Impulso & Planejamento e Sensibilidade Neurosensorial.',
    status: 'active',
    pageCount: 1,
    checkStatus: (allTests, user) => {
      const matchesUser = (t: CompletedTestRecord) =>
        t.participantId === user.id ||
        (user.email && t.participantEmail === user.email) ||
        t.participantName === user.name;
      const targetOrder = [
        { type: 'bonus_comet_sensibilidade', inst: 'inst:comet_sensibilidade:v1' },
        { type: 'bonus_ipip_bis_bas', inst: 'inst:ipip_bis_bas:v1' },
        { type: 'bonus_comet_impulso', inst: 'inst:comet_impulso:v1' },
      ];
      for (const target of targetOrder) {
        const found = allTests
          .filter(
            (t) =>
              matchesUser(t) &&
              (t.testType === target.type || t.bonusResult?.instrumentId === target.inst)
          )
          .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
        if (found.length > 0) return { status: 'completed', record: found[0] };
      }
      return { status: 'not_started' };
    },
    renderSummary: (record) => {
      const res = record.bonusResult;
      return (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/85 to-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                Dimensão Temperamento · Perfil Neurotemperamental (BIS/BAS) (84 itens)
              </div>
              <h3 className="text-lg sm:text-xl font-black mt-1">
                {res?.report.headlineResult || record.blendKey || 'Perfil Neurotemperamental Mapeado'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {(res ? getEnrichedFinalSummary(res) : '') ||
                  'Integra sistemas de cautela (BIS) vs. impulso motivacional (BAS), ritmo atencional/motor e limiar neurosensorial.'}
              </p>
            </div>
            {res && (
              <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 block">
                  {res.report.primaryMetricLabel}
                </span>
                <span className="text-lg font-black text-white tabular-nums">
                  {res.report.primaryMetricValue}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const res = record.bonusResult;
      if (!res) return null;
      return (
        <div className="space-y-4">
          <BonusCharts
            chartType={res.chartType}
            dimensions={res.dimensions}
            viaVirtues={res.viaVirtues}
            overallScore={res.overallScore}
            overallLabel={res.overallLabel}
            isCompact
          />
          {res.report.howToDevelop.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Regulação Temperamental &amp; Sensorial
              </div>
              {res.report.howToDevelop.slice(0, 3).map((rec, i) => (
                <p key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  • {rec}
                </p>
              ))}
            </div>
          )}
        </div>
      );
    },
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'neurotemperamento');
      return (
        <A4PageWrapper
          pageNumber={startPage}
          areaName="DIMENSÃO TEMPERAMENTO"
          testName="PERFIL NEUROTEMPERAMENTAL (BIS/BAS) — SENSIBILIDADE, IMPULSIVIDADE E REATIVIDADE"
          participantName={user.name || record.participantName}
        >
          <div className="space-y-4">
            {self?.renderSummary(record, user)}
            {self?.renderDetails(record, user)}
          </div>
        </A4PageWrapper>
      );
    },
  },

  // ── EMOCIONAL NÍVEL 5: ENEAGRAMA ──
  {
    id: 'eneagrama',
    name: 'Eneagrama — Personalidade e Autoconhecimento',
    shortName: 'Eneagrama',
    areaId: 'emocional',
    areaName: 'Emocional',
    order: 8.5,
    badgeColor: '#D97706',
    estimatedMinutes: 12,
    description:
      'Mapeamento dos 9 Tipos do Eneagrama, Asa dominante (XwY), Centros de Inteligência e setas de Integração e Estresse em 50 questões.',
    status: 'active',
    pageCount: 2,
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'eneagrama' ||
            t.testType === 'enneagram' ||
            t.id.includes('eneagram')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) return { status: 'not_started' };
      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const res = record.eneagramaResult;
      if (!res) {
        return (
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-1.5">
            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
              Resultado do Eneagrama indisponível
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Este registro antigo não possui as respostas originais do Eneagrama. Nenhum tipo foi estimado a partir do DISC.
            </p>
          </div>
        );
      }
      const domMeta = ENNEAGRAM_TYPES_META[res.dominant];
      const wingMeta = ENNEAGRAM_TYPES_META[res.wing];
      const centreMeta = ENNEAGRAM_CENTRES_META[res.dominantCentre];
      const classical = ENNEAGRAM_CLASSICAL_META[res.dominant];
      const wingDetail = ENNEAGRAM_WING_DETAILS[res.wingCode];

      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/80 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                Dimensão Emocional · Eneagrama Clássico das Personalidades
              </div>
              <h3 className="text-xl sm:text-2xl font-black">
                Tipo {res.dominant} — {domMeta.name} ({res.wingCode}{wingDetail ? ` · ${wingDetail.title}` : ''})
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {wingDetail ? wingDetail.summary : domMeta.subtitle}
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                  Asa: {res.wing} ({wingMeta.shortName})
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                  Paixão: {classical.passion}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                  Virtude: {classical.virtue}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                  {centreMeta.label}
                </span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-2xl border border-white/10 shrink-0">
              <EnneagramDiagramSvg result={res} size={220} />
            </div>
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const res = record.eneagramaResult;
      if (!res) {
        return (
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-1.5 mt-6">
            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
              Detalhamento do Eneagrama indisponível
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Refaça a avaliação de Eneagrama para gerar a análise completa com respostas reais.
            </p>
          </div>
        );
      }
      const domMeta = ENNEAGRAM_TYPES_META[res.dominant];
      const runnerMeta = ENNEAGRAM_TYPES_META[res.runnerUp];
      const growthMeta = ENNEAGRAM_TYPES_META[res.growthTarget];
      const stressMeta = ENNEAGRAM_TYPES_META[res.stressTarget];
      const shapeMeta = ENNEAGRAM_SHAPE_CONTENT[res.spreadBand];
      const classical = ENNEAGRAM_CLASSICAL_META[res.dominant];
      const wingDetail = ENNEAGRAM_WING_DETAILS[res.wingCode];
      const triads = computeEnneagramTriads(res);
      const hornevianMeta = HORNEVIAN_GROUPS_META[triads.dominantHornevian];
      const harmonicMeta = HARMONIC_GROUPS_META[triads.dominantHarmonic];
      const sepText = ENNEAGRAM_SEPARATION_TEMPLATES[res.separationBand]
        .replace('{first}', `Tipo ${res.dominant} (${domMeta.shortName})`)
        .replace('{second}', `Tipo ${res.runnerUp} (${runnerMeta.shortName})`)
        .replace('{gap}', String(res.separationGap));

      return (
        <div className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                Motivação, Paixão &amp; Virtude · Tipo {res.dominant}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Motivação Central:</strong> {domMeta.motivation}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Medo Básico:</strong> {domMeta.fear}
              </p>
              <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="font-bold text-rose-600 dark:text-rose-400 block">Paixão / Fixação</span>
                  <span className="text-slate-700 dark:text-slate-300">{classical.passion} · {classical.fixation}</span>
                </div>
                <div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 block">Virtude / Ideia Santa</span>
                  <span className="text-slate-700 dark:text-slate-300">{classical.virtue} · {classical.holyIdea}</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Setas Dinâmicas, Asa {res.wingCode} &amp; Tríades
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                <strong>Integração (Crescimento):</strong> Tipo {res.growthTarget} — {growthMeta.name}
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                <strong>Estresse (Sobrecarga):</strong> Tipo {res.stressTarget} — {stressMeta.name}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong>Tríades Dominantes:</strong> {hornevianMeta.name} ({triads.hornevianPercentages[triads.dominantHornevian]}%) ·{' '}
                {harmonicMeta.name} ({triads.harmonicPercentages[triads.dominantHarmonic]}%).
              </p>
              {wingDetail && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  <strong>Asa {wingDetail.wingCode} ({wingDetail.title}):</strong> {wingDetail.strengths}
                </p>
              )}
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {shapeMeta.label}: {sepText}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
            {res.ranking.map((tNum) => {
              const meta = ENNEAGRAM_TYPES_META[tNum];
              const pct = res.percentages[tNum] || 0;
              return (
                <div
                  key={tNum}
                  className={`p-2.5 rounded-xl border text-center ${
                    tNum === res.dominant
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="text-xs font-black" style={{ color: meta.color }}>
                    T{tNum}
                  </div>
                  <div className="text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white">
                    {pct}%
                  </div>
                  <div className="text-[9px] text-slate-500 truncate">{meta.shortName}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    },
    renderPages: (record, user, startPage) => {
      const res = record.eneagramaResult;
      if (!res) {
        const pName = user.name || record.participantName;
        return (
          <A4PageWrapper pageNumber={startPage} areaName="DIMENSÃO EMOCIONAL" testName="Eneagrama — Personalidade e Autoconhecimento" participantName={pName}>
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-2 mt-8">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
                Resultado do Eneagrama indisponível
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Este registro antigo não possui respostas reais do Eneagrama. Nenhum resultado foi simulado a partir do DISC.
              </p>
            </div>
          </A4PageWrapper>
        );
      }
      const domMeta = ENNEAGRAM_TYPES_META[res.dominant];
      const runnerMeta = ENNEAGRAM_TYPES_META[res.runnerUp];
      const wingMeta = ENNEAGRAM_TYPES_META[res.wing];
      const growthMeta = ENNEAGRAM_TYPES_META[res.growthTarget];
      const stressMeta = ENNEAGRAM_TYPES_META[res.stressTarget];
      const shapeMeta = ENNEAGRAM_SHAPE_CONTENT[res.spreadBand];
      const classical = ENNEAGRAM_CLASSICAL_META[res.dominant];
      const wingDetail = ENNEAGRAM_WING_DETAILS[res.wingCode];
      const triads = computeEnneagramTriads(res);
      const hornevianMeta = HORNEVIAN_GROUPS_META[triads.dominantHornevian];
      const harmonicMeta = HARMONIC_GROUPS_META[triads.dominantHarmonic];
      const sepText = ENNEAGRAM_SEPARATION_TEMPLATES[res.separationBand]
        .replace('{first}', `Tipo ${res.dominant} (${domMeta.shortName})`)
        .replace('{second}', `Tipo ${res.runnerUp} (${runnerMeta.shortName})`)
        .replace('{gap}', String(res.separationGap));
      const pName = user.name || record.participantName;

      return (
        <>
          <A4PageWrapper pageNumber={startPage} areaName="DIMENSÃO EMOCIONAL" testName="Eneagrama — Personalidade e Autoconhecimento" participantName={pName}>
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  DIMENSÃO EMOCIONAL · MAPEAMENTO MOTIVACIONAL
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Eneagrama — Personalidade e Autoconhecimento · Tipo {res.dominant} ({res.wingCode})
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">Pág. {startPage}</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase">
                  Arquétipo Dominante · Asa {res.wingCode}{wingDetail ? ` (${wingDetail.title})` : ''}
                </div>
                <h4 className="text-xl font-black">
                  Tipo {res.dominant}: {domMeta.name}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {wingDetail ? wingDetail.summary : domMeta.subtitle}
                </p>
                <div className="text-[11px] text-slate-300 pt-1">
                  Asa Secundária: <strong>Tipo {res.wing} ({wingMeta.shortName})</strong> · {ENNEAGRAM_CENTRES_META[res.dominantCentre].label}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-2 shrink-0">
                <EnneagramDiagramSvg result={res} size={230} />
              </div>
            </div>

            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Distribuição Percentual nos 9 Tipos (Ranking)
              </h4>
              <div className="grid grid-cols-3 gap-2.5">
                {res.ranking.map((tNum, idx) => {
                  const m = ENNEAGRAM_TYPES_META[tNum];
                  const pct = res.percentages[tNum] || 0;
                  return (
                    <div
                      key={tNum}
                      className={`p-3 rounded-xl border ${
                        idx === 0
                          ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black" style={{ color: m.color }}>
                          #{idx + 1} Tipo {tNum}
                        </span>
                        <span className="text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white">
                          {pct}%
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">
                        {m.name}
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct * 2.5)}%`, backgroundColor: m.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {res.responseStyle && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Estilo de Resposta:</strong> {ENNEAGRAM_RESPONSE_STYLE_NOTES[res.responseStyle]}
              </div>
            )}
          </A4PageWrapper>

          <A4PageWrapper pageNumber={startPage + 1} areaName="DIMENSÃO EMOCIONAL" testName="Eneagrama — Personalidade e Autoconhecimento" participantName={pName}>
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  CENTROS DE INTELIGÊNCIA, TRÍADES &amp; PSICODINÂMICA
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Dinâmica Clássica — Tipo {res.dominant} ({res.wingCode})
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">Pág. {startPage + 1}</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {ENNEAGRAM_CENTRES_LIST.map((cKey: EnneagramCentre) => {
                const cMeta = ENNEAGRAM_CENTRES_META[cKey];
                const pct = res.centrePercentages[cKey] || 0;
                const isDom = cKey === res.dominantCentre;
                return (
                  <div
                    key={cKey}
                    className={`p-3.5 rounded-xl border ${
                      isDom
                        ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: cMeta.color }}>
                      {cMeta.emotion}
                    </div>
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {cMeta.label}
                    </div>
                    <div className="text-lg font-black font-mono tabular-nums mt-1 text-slate-900 dark:text-white">
                      {pct}%
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {cMeta.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
                <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Motivação, Paixão, Virtude &amp; Traços
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200">
                  <strong>Motivação:</strong> {domMeta.motivation}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>Medo Básico:</strong> {domMeta.fear}
                </p>
                <p className="text-[11px] text-slate-700 dark:text-slate-200">
                  <strong>Paixão × Virtude:</strong> {classical.passion} → {classical.virtue} ({classical.fixation})
                </p>
                <ul className="space-y-1 pt-1">
                  {domMeta.traits.map((tr, i) => (
                    <li key={i} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                      <span className="text-amber-500 font-bold">•</span>
                      <span>{tr}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
                <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Crescimento, Setas &amp; Tríades
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200">
                  <strong>Integração (Seta Positiva):</strong> Tipo {res.growthTarget} — {growthMeta.name}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-200">
                  <strong>Estresse (Seta de Tensão):</strong> Tipo {res.stressTarget} — {stressMeta.name}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  <strong>Tríades:</strong> {hornevianMeta.name} ({triads.hornevianPercentages[triads.dominantHornevian]}%) ·{' '}
                  {harmonicMeta.name} ({triads.harmonicPercentages[triads.dominantHarmonic]}%)
                </p>
                <div className="pt-1 space-y-1">
                  {domMeta.growth.map((gr, i) => (
                    <div key={i} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{gr}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Forma &amp; Separação Tipológica — {shapeMeta.label}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{shapeMeta.description}</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{sepText}</p>
            </div>
          </A4PageWrapper>
        </>
      );
    },
  },

  // ── ORIGEM NÍVEL 5: ORIGEM DISC — INFLUÊNCIAS FAMILIARES NA FORMAÇÃO DO PERFIL ──
  {
    id: 'origem_disc',
    name: 'ORIGEM DISC — Influências Familiares na Formação do Perfil',
    shortName: 'ORIGEM DISC',
    areaId: 'origem',
    areaName: 'Origem',
    order: 3.5,
    badgeColor: '#6366F1',
    estimatedMinutes: 15,
    description:
      'Investiga referências familiares até os 18 anos (Pai, Mãe e outros responsáveis), espelhamento, contrariedade e adaptações em diálogo com o seu DISC.',
    status: 'active',
    pageCount: 2,
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'origem_disc' ||
            t.id.includes('origem_disc') ||
            Boolean(t.origemDiscResult)) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );
      if (userTests.length === 0) return { status: 'not_started' };
      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const res = record.origemDiscResult;
      if (!res) {
        return (
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            ORIGEM DISC concluído em {new Date(record.completedAt).toLocaleDateString('pt-BR')}.
          </div>
        );
      }
      const primaryMeta = DISC_FACTOR_META[res.discSnapshot.primaryStyle];
      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 text-white border border-slate-800 shadow-sm space-y-3">
            <div className="text-[10px] font-black uppercase tracking-widest text-indigo-400">
              Dimensão Origem · ORIGEM DISC (Leitura Exploratória)
            </div>
            <h3 className="text-xl font-black">
              DISC {res.discSnapshot.blendKey} ({primaryMeta.name}) · Formação Familiar
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {res.texts.sec9IntegratedSynthesis}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[10px] uppercase text-indigo-300 font-bold">Espelhamento</div>
                <div className="font-black mt-0.5">
                  {EVIDENCE_LEVEL_META[res.espelhamento.level].label}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[10px] uppercase text-indigo-300 font-bold">Contrariedade</div>
                <div className="font-black mt-0.5">
                  {EVIDENCE_LEVEL_META[res.contrariedade.level].label}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[10px] uppercase text-indigo-300 font-bold">Adaptação</div>
                <div className="font-black mt-0.5">
                  {EVIDENCE_LEVEL_META[res.adaptacao.level].label}
                </div>
              </div>
            </div>
          </div>
          <FamilyComparisonChart result={res} />
        </div>
      );
    },
    renderDetails: (record) => {
      const res = record.origemDiscResult;
      if (!res) return null;
      return (
        <div className="space-y-6">
          <IntegratedFormationMapChart result={res} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                O que foi observado
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {res.texts.sec10WhatObserved}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                O que pode ter se desenvolvido
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {res.texts.sec10WhatDeveloped}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Como aparece hoje
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {res.texts.sec10WhatAppearsToday}
              </p>
            </div>
          </div>
        </div>
      );
    },
    renderPages: (record, _user, startPage) => {
      const res = record.origemDiscResult;
      if (!res) return null;
      const pName = record.participantName;
      return (
        <>
          <A4PageWrapper pageNumber={startPage} areaName="DIMENSÃO ORIGEM" testName="ORIGEM DISC — Influências Familiares na Formação do Perfil" participantName={pName}>
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  DIMENSÃO ORIGEM · REFERÊNCIAS FAMILIARES &amp; DISC
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  ORIGEM DISC — Influências Familiares na Formação do Perfil (DISC {res.discSnapshot.blendKey})
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">Pág. {startPage}</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Espelhamento', item: res.espelhamento },
                { label: 'Contrariedade', item: res.contrariedade },
                { label: 'Adaptação', item: res.adaptacao },
              ].map(({ label, item }) => (
                <div key={label} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">{label}</div>
                  <div className="text-xs font-black mt-0.5" style={{ color: EVIDENCE_LEVEL_META[item.level].color }}>
                    {EVIDENCE_LEVEL_META[item.level].label}
                  </div>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{item.summary}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {DISC_FACTORS.map((f) => (
                <div key={f} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                  <div className="text-[10px] font-black" style={{ color: DISC_FACTOR_META[f].color }}>
                    {f} · {DISC_FACTOR_META[f].name}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 space-y-0.5 tabular-nums">
                    <div>Pai: <strong>{res.paiSummary.factors[f].percentage}%</strong></div>
                    <div>Mãe: <strong>{res.maeSummary.factors[f].percentage}%</strong></div>
                    <div>Atual: <strong>{res.currentBehavior.percentages[f]}%</strong></div>
                    <div>DISC Nat/Adp: <strong>{res.discSnapshot.natural[f]}/{res.discSnapshot.adapted[f]}</strong></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {res.texts.sec9IntegratedSynthesis}
            </div>
          </A4PageWrapper>

          <A4PageWrapper pageNumber={startPage + 1} areaName="DIMENSÃO ORIGEM" testName="ORIGEM DISC — Trajetória & Reflexão" participantName={pName}>
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  DIMENSÃO ORIGEM · SÍNTESE FINAL NÃO-DETERMINÍSTICA
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  O que se observou, o que se desenvolveu e o que aparece hoje
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">Pág. {startPage + 1}</span>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                  O que foi observado nas referências familiares
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{res.texts.sec10WhatObserved}</p>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
                  O que pode ter sido desenvolvido ao longo do tempo
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{res.texts.sec10WhatDeveloped}</p>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
                  O que aparece hoje no comportamento e no DISC
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{res.texts.sec10WhatAppearsToday}</p>
              </div>
            </div>
          </A4PageWrapper>
        </>
      );
    },
  },
  ...getRunnableBonusCatalogEntries()
    .filter((item) => !item.isCorePromoted)
    .map((item, idx): AssessmentTestDefinition => {
    const cometId = toCometBonusTestId(item.id);
    const accentHex = item.library === 'professional' ? '#0F766E' : '#D97706';
    return {
      id: cometId,
      name: formatBonusDisplayTitle(item.code, item.title),
      shortName: item.code,
      areaId: 'bonus',
      areaName: 'Bônus',
      order: 10 + idx,
      badgeColor: accentHex,
      estimatedMinutes: Math.max(2, item.estimatedMinutes || 3),
      description: item.shortDescription,
      status: 'active',
      pageCount: 1,
      checkStatus: (allTests, user) => {
        const userTests = allTests.filter(
          (t) =>
            (t.testType === cometId || t.bonusResult?.instrumentId === item.id) &&
            (t.participantId === user.id ||
              (user.email && t.participantEmail === user.email) ||
              t.participantName === user.name)
        );
        if (userTests.length === 0) return { status: 'not_started' };
        const sorted = [...userTests].sort(
          (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        );
        return { status: 'completed', record: sorted[0] };
      },
      renderSummary: (record) => {
        const res = record.bonusResult;
        return (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  {item.categoryLabel} · Biblioteca Bônus COMET
                </div>
                <h3 className="text-lg sm:text-xl font-black mt-1">
                  {res?.report.headlineResult || record.blendKey || `${item.code} Concluído`}
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                  {(res ? getEnrichedFinalSummary(res) : '') || item.shortDescription}
                </p>
              </div>
              {res && (
                <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                    {res.report.primaryMetricLabel}
                  </span>
                  <span className="text-lg font-black text-white tabular-nums">
                    {res.report.primaryMetricValue}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      },
      renderDetails: (record) => {
        const res = record.bonusResult;
        if (!res) {
          return (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              Instrumento {item.code} concluído em {new Date(record.completedAt).toLocaleDateString('pt-BR')}.
            </div>
          );
        }
        return (
          <div className="space-y-4">
            <BonusCharts
              chartType={res.chartType}
              dimensions={res.dimensions}
              viaVirtues={res.viaVirtues}
              overallScore={res.overallScore}
              overallLabel={res.overallLabel}
              oejtsType={res.oejtsType}
              isCompact
            />
            {res.report.howToDevelop.length > 0 && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Recomendações Práticas
                </div>
                {res.report.howToDevelop.slice(0, 3).map((rec, i) => (
                  <p key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    • {rec}
                  </p>
                ))}
              </div>
            )}
          </div>
        );
      },
      renderPages: (record, user, startPage) => {
        const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === cometId);
        return (
          <A4PageWrapper
            pageNumber={startPage}
            areaName={`BÔNUS · ${item.categoryLabel.toUpperCase()}`}
            testName={formatBonusDisplayTitle(item.code, item.title)}
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderSummary(record, user)}
              {self?.renderDetails(record, user)}
            </div>
          </A4PageWrapper>
        );
      },
    };
  }),

  // ── BÔNUS NÍVEL 3: RODA DA VIDA & RODA DAS COMPETÊNCIAS (96 ITENS) ──
  {
    id: 'roda_vida_competencias',
    name: 'Roda da Vida & Roda das Competências',
    shortName: 'Rodas (Vida + Competências)',
    areaId: 'bonus',
    areaName: 'Bônus',
    order: 89.5,
    badgeColor: '#E11D48',
    estimatedMinutes: 18,
    description:
      'Autoavaliação integrada reunindo sempre as duas rodas juntas (96 itens): 12 pilares da vida (escala 1–10) e 12 competências comportamentais (escala 1–5), com gráficos radar, síntese cruzada e PDI.',
    status: 'active',
    pageCount: 2,
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'roda_vida_competencias' ||
            t.id.includes('roda_vida_competencias') ||
            Boolean(t.rodaVidaCompetenciasResult)) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );
      if (userTests.length === 0) return { status: 'not_started' };
      const sorted = [...userTests].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      return { status: 'completed', record: sorted[0] };
    },
    renderSummary: (record) => {
      const res = record.rodaVidaCompetenciasResult;
      if (!res) {
        return (
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            Roda da Vida &amp; Roda das Competências concluída em{' '}
            {new Date(record.completedAt).toLocaleDateString('pt-BR')}.
          </div>
        );
      }
      return (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/75 to-indigo-950/75 text-white border border-slate-800 shadow-sm space-y-3">
            <div className="text-[10px] font-black uppercase tracking-widest text-rose-300">
              Bônus · Nível 3 · Autoavaliação Integrada (96 itens)
            </div>
            <h3 className="text-lg sm:text-xl font-black">
              Roda da Vida &amp; Roda das Competências
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              {res.overallSummary}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[10px] uppercase text-rose-200 font-bold">Média Vida</div>
                <div className="font-black text-base">{res.wheelAverage.toFixed(1)}/10</div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[10px] uppercase text-amber-200 font-bold">Harmonia</div>
                <div className="font-black text-base">{res.harmonyScore.toFixed(1)}/10</div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[10px] uppercase text-indigo-200 font-bold">Competências</div>
                <div className="font-black text-base">{res.competenceAverage.toFixed(1)}/10</div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[10px] uppercase text-emerald-200 font-bold">Destaques</div>
                <div className="font-black text-base">
                  {res.competenceStrengths.length}/{res.competenceScores.length}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <RadarWheelChart
              title="Roda da Vida (12 Áreas)"
              accentColor="#E11D48"
              compact
              data={res.wheelScores.map((w) => ({
                key: w.key,
                label: w.label,
                score: w.score,
                level: w.level,
              }))}
            />
            <RadarWheelChart
              title="Roda das Competências (12 Eixos)"
              accentColor="#4F46E5"
              compact
              data={res.competenceScores.map((c) => ({
                key: String(c.competenceId),
                label: c.name,
                score: c.finalScore,
                level: c.level,
              }))}
            />
          </div>
        </div>
      );
    },
    renderDetails: (record) => {
      const res = record.rodaVidaCompetenciasResult;
      if (!res) return null;
      return (
        <div className="space-y-4">
          {res.crossInsights.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Leitura Integrada Entre as Duas Rodas
              </div>
              {res.crossInsights.map((ins, i) => (
                <div key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>{ins.title}:</strong> {ins.description}
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Prioridades da Roda da Vida (PDI)
              </div>
              {res.wheelPdiPriorities.slice(0, 3).map((p, i) => (
                <div key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>{p.areaLabel} ({p.score.toFixed(1)}):</strong> {p.actionPlan}
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Prioridades de Competências (PDI)
              </div>
              {res.competenceActionPlan.slice(0, 3).map((p, i) => (
                <div key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>{p.name} ({p.displayScore}):</strong> {p.action}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    },
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'roda_vida_competencias');
      return (
        <A4PageWrapper
          pageNumber={startPage}
          areaName="BÔNUS · NÍVEL 3"
          testName="Roda da Vida & Roda das Competências"
          participantName={user.name || record.participantName}
        >
          <div className="space-y-4">
            {self?.renderSummary(record, user)}
            {self?.renderDetails(record, user)}
          </div>
        </A4PageWrapper>
      );
    },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// FUNÇÕES UTILITÁRIAS DE DESCOBERTA DINÂMICA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Retorna dinamicamente todas as áreas cadastradas a partir dos testes existentes
 * Garante que qualquer nova área adicionada a um teste seja descoberta automaticamente.
 */
export function getRegisteredAreas(): AssessmentAreaDefinition[] {
  const areaMap = new Map<string, AssessmentAreaDefinition>();

  // Ordem prioritária padrão para as áreas conhecidas
  const orderPresets: Record<string, number> = {
    comportamento: 1,
    temperamento: 2,
    origem: 3,
    mentalidade: 4,
    emocional: 5,
    bonus: 6,
  };

  const descPresets: Record<string, string> = {
    comportamento: 'Padrões de tomada de decisão, comunicação, ritmo e reação situacional.',
    temperamento: 'Predisposições inatas e matriz neurobiológica dos quatro temperamentos clássicos.',
    origem: 'Valores mestres, âncoras inegociáveis de trajetória e referências aprendidas.',
    mentalidade: 'Modelos cognitivos, flexibilidade para aprendizagem contínua e raciocínio.',
    emocional: 'Autorregulação sob estresse, autoconsciência situacional e dinamismo relacional.',
    bonus: 'Testes bônus complementares desbloqueados via planos especiais.',
  };

  ASSESSMENT_TESTS_REGISTRY.forEach((test) => {
    if (!areaMap.has(test.areaId)) {
      areaMap.set(test.areaId, {
        id: test.areaId,
        name: test.areaName,
        order: orderPresets[test.areaId] ?? 99,
        description: descPresets[test.areaId] ?? `Testes e dimensões avaliativas vinculadas à área de ${test.areaName}.`,
      });
    }
  });

  return Array.from(areaMap.values()).sort((a, b) => a.order - b.order);
}

/**
 * Retorna todos os testes registrados para uma determinada área
 */
export function getTestsForArea(areaId: string): AssessmentTestDefinition[] {
  return ASSESSMENT_TESTS_REGISTRY.filter((t) => t.areaId === areaId).sort(
    (a, b) => a.order - b.order
  );
}

/**
 * Registra dinamicamente um novo teste no sistema sem precisar alterar o código do gerador.
 */
export function registerAssessmentTest(newTest: AssessmentTestDefinition) {
  const existingIdx = ASSESSMENT_TESTS_REGISTRY.findIndex((t) => t.id === newTest.id);
  if (existingIdx >= 0) {
    ASSESSMENT_TESTS_REGISTRY[existingIdx] = newTest;
  } else {
    ASSESSMENT_TESTS_REGISTRY.push(newTest);
  }
}
