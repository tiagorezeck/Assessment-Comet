import React from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';
import { PROFILES, T } from '../../data/discData';
import { PROFILES_CATALOG } from '../../data/discProfilesData';
import { deriveBreakdownFromScores, getBlend, getPrimary } from '../../utils/scoring';
import { DISCQuadrantChart } from '../../components/DISCQuadrantChart';
import { RadarDiscComet } from '../../components/RadarDiscComet';
import { ReguaTracosDISC, calcular12Tracos } from '../../components/ReguaTracosDISC';
import { DiscProfileDetailsCard } from '../../components/DiscProfileDetailsCard';
import { DiscTransitionProfileCard } from '../../components/DiscTransitionProfileCard';
import { AutoimagemVsPercebidaCard } from '../../components/AutoimagemVsPercebidaCard';
import { CromaticasChart } from '../../components/CromaticasChart';
import { ReportValuesSection } from '../../components/ReportValuesSection';
import { AtributosMarcantesCard } from '../../components/AtributosMarcantesCard';
import { IndicadoresAdaptacaoCard } from '../../components/IndicadoresAdaptacaoCard';
import { CamadasComportamentoAdaptacao } from '../../components/CamadasComportamentoAdaptacao';
import { TalentosCompetenciasCard } from '../../components/RealTalentCard';
import { calcularRadarPontosFortes, calcularRadarPontosFracos } from '../../utils/discRadarScores';
import { PontosFracosDesafiosSection } from '../../components/PontosFracosDesafiosSection';
import { getDefaultStrengthsResult, StrengthsLeadershipReport } from '../strengths';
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
    name: 'Avaliação de Perfil DISC',
    shortName: 'DISC',
    areaId: 'comportamento',
    areaName: 'Comportamento',
    order: 1,
    badgeColor: '#F26522',
    estimatedMinutes: 12,
    description: 'Mapeia Dominância, Influência, Estabilidade e Conformidade com matriz de 12 traços essenciais.',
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

      // Ordena pela execução mais recente
      const sorted = [...userTests].sort(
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
      const primary: DiscStyle = record.primaryStyle || getPrimary(scores);
      const blend =
        typeof record.blendKey === 'string'
          ? record.blendKey
          : getBlend(scores)
          ? getBlend(scores)!.join('')
          : primary;
      const strengthsRes = record.strengthsResult || getDefaultStrengthsResult(scores);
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

          {/* 2. Cromáticas do Perfil */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <CromaticasChart
              personName={user.name || record.participantName}
              scores={scores}
              natural={breakdown.natural}
              adapted={breakdown.adapted}
              current={breakdown.current}
              showCardWrapper={false}
            />
          </div>

          {/* 3. Seção Oficial de Valores Prioritários e Riscos COMET */}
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
            <StrengthsLeadershipReport
              strengthsResult={strengthsRes}
              personName={record.participantName}
            />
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
      const primary: DiscStyle = record.primaryStyle || getPrimary(scores);
      const blend =
        typeof record.blendKey === 'string'
          ? record.blendKey
          : getBlend(scores)
          ? getBlend(scores)!.join('')
          : primary;
      const strengthsRes = record.strengthsResult || getDefaultStrengthsResult(scores);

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

  // ── 2. TEMPERAMENTO: 4 TEMPERAMENTOS CLÁSSICOS ──
  {
    id: 'temperamento',
    name: 'Teste dos 4 Temperamentos Clássicos',
    shortName: 'Temperamentos',
    areaId: 'temperamento',
    areaName: 'Temperamento',
    order: 2,
    badgeColor: '#06B6D4',
    estimatedMinutes: 8,
    description: 'Mapeia Sanguíneo, Colérico, Melancólico e Fleumático com tipologia neurobiológica e arquétipo combinado.',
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
            />
          </div>
        </div>
      );
    },
    pageCount: 4,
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
        />
      );
    },
  },

  // ── 3. ORIGEM: BIG FIVE (IPIP-NEO-120) ──
  {
    id: 'bigfive',
    name: 'Big Five — Modelo dos Cinco Grandes Fatores (IPIP-NEO-120)',
    shortName: 'Big Five',
    areaId: 'origem',
    areaName: 'Origem',
    order: 3,
    badgeColor: '#8B5CF6',
    estimatedMinutes: 15,
    description: 'Mapeamento científico dos 5 Grandes Fatores de Personalidade (Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo) e suas 30 facetas.',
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
      const resultsList = bRes?.results || [
        { domain: 'O', name: 'Abertura à Experiência', percentage: record.scores?.D || 68, levelLabel: 'Médio-Alto', description: 'Curiosidade intelectual, imaginação e abertura ao novo.' },
        { domain: 'C', name: 'Conscienciosidade', percentage: record.scores?.C || 82, levelLabel: 'Alto', description: 'Disciplina, organização, método e foco em resultados.' },
        { domain: 'E', name: 'Extroversão', percentage: record.scores?.I || 74, levelLabel: 'Médio-Alto', description: 'Sociabilidade, entusiasmo, assertividade e comunicação.' },
        { domain: 'A', name: 'Amabilidade', percentage: record.scores?.S || 80, levelLabel: 'Alto', description: 'Empatia, confiança interpessoal, espírito cooperativo e altruísmo.' },
        { domain: 'N', name: 'Neuroticismo', percentage: 38, levelLabel: 'Baixo (Estável)', description: 'Equilíbrio emocional, resiliência sob pressão e estabilidade psíquica.' },
      ];

      return (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-purple-400">
                Padrão-Ouro Científico · IPIP-NEO-120
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                Estrutura de Personalidade (Big Five)
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Mapeamento dimensional dos Cinco Grandes Fatores que definem padrões de conduta, tomadas de decisão e relações humanas.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center shrink-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-purple-300 block">
                Fatores Avaliados
              </span>
              <span className="text-xl font-black text-purple-300">5 / 5 (30 Facetas)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {resultsList.map((res: any) => {
              const domainColors: Record<string, { bg: string; text: string; bar: string }> = {
                O: { bg: 'bg-sky-50 dark:bg-sky-950/50', text: 'text-sky-600 dark:text-sky-400', bar: 'bg-sky-500' },
                C: { bg: 'bg-emerald-50 dark:bg-emerald-950/50', text: 'text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
                E: { bg: 'bg-amber-50 dark:bg-amber-950/50', text: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
                A: { bg: 'bg-purple-50 dark:bg-purple-950/50', text: 'text-purple-600 dark:text-purple-400', bar: 'bg-purple-500' },
                N: { bg: 'bg-rose-50 dark:bg-rose-950/50', text: 'text-rose-600 dark:text-rose-400', bar: 'bg-rose-500' },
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
      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-400">
              Detalhamento Dimensional Profundo
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Análise dos 5 Grandes Domínios e 30 Facetas Científicas (IPIP-NEO)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                Fundamentos Teóricos do Modelo Big Five
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                O modelo IPIP-NEO mapeia as 5 dimensões universais invariantes da personalidade através de centenas de estudos transculturais. Diferente de tipologias puras, o Big Five opera em espectros contínuos, medindo traços primários com alto rigor estatístico e replicabilidade psicométrica.
              </p>
              <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-900 dark:text-purple-200">
                <strong>Dimensões Integradas:</strong> Abertura à Mudança, Disciplina de Execução, Conectividade Social, Cooperação Altruísta e Regulação do Estresse.
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                Aplicação Estratégica & Liderança
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                No contexto organizacional, pontuações elevadas em Conscienciosidade predizem consistência e excelência em entregas; alta Abertura favorece inovação e pensamento lateral; Extroversão impulsiona liderança e engajamento; e baixa pontuação em Neuroticismo garante serenidade e estabilidade em cenários de alta pressão e incerteza.
              </p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Status da Avaliação:</strong> Mapeada com sucesso através dos 120 itens psicométricos calibrados da versão IPIP-NEO-120.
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
            testName="BIG FIVE · MODELO DOS 5 GRANDES FATORES"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderSummary(record, user)}
            </div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO ORIGEM"
            testName="BIG FIVE · DETALHAMENTO & FACETAS"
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

  // ── 4. MENTALIDADE: MATRIZ DE MINDSET E FORÇAS COGNITIVAS ──
  {
    id: 'mindset',
    name: 'Matriz de Mindset e Forças Cognitivas',
    shortName: 'Mindset',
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
            testName="MATRIZ DE MINDSET"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderSummary(record, user)}
            </div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO MENTALIDADE"
            testName="MATRIZ DE MINDSET · DETALHAMENTO"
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

  // ── 5. EMOCIONAL: INTELIGÊNCIA & EQUILÍBRIO EMOCIONAL (QE) ──
  {
    id: 'qe',
    name: 'Inteligência e Equilíbrio Emocional (QE)',
    shortName: 'QE Emocional',
    areaId: 'emocional',
    areaName: 'Emocional',
    order: 5,
    badgeColor: '#F43F5E',
    estimatedMinutes: 10,
    description: 'Avalia autorregulação sob tensão, autoconsciência de impulsos, empatia interpessoal e dinamismo relacional.',
    status: 'active',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'qe' || t.id.includes('qe')) &&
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
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-rose-400">
                Resumão Oficial do Teste
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                Equilíbrio &amp; Consciência Emocional Elevada
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Capacidade de manter estabilidade interna e clareza de julgamento mesmo sob pressões e conflitos situacionais.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-rose-300 block">
                Coeficiente QE
              </span>
              <span className="text-xl font-black text-rose-400">86%</span>
            </div>
          </div>
        </div>
      );
    },
    renderDetails: (record, user) => {
      return (
        <div className="space-y-6 mt-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">
              Detalhamento Completo do Relatório Original
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Pilares da Inteligência Relacional e Resiliência
            </h3>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white">
              Regulação Emocional e Tomada de Decisão
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              O participante apresenta bom domínio sobre reações imediatas a estímulos estressantes, demonstrando habilidade para acolher divergências sem adotar postura reativa ou defensiva.
            </p>
          </div>
        </div>
      );
    },
    pageCount: 2,
    renderPages: (record, user, startPage) => {
      const self = ASSESSMENT_TESTS_REGISTRY.find((t) => t.id === 'qe');
      return (
        <>
          <A4PageWrapper
            pageNumber={startPage}
            areaName="DIMENSÃO EMOCIONAL"
            testName="EQUILÍBRIO EMOCIONAL (QE)"
            participantName={user.name || record.participantName}
          >
            <div className="space-y-4">
              {self?.renderSummary(record, user)}
            </div>
          </A4PageWrapper>
          <A4PageWrapper
            pageNumber={startPage + 1}
            areaName="DIMENSÃO EMOCIONAL"
            testName="EQUILÍBRIO EMOCIONAL · DETALHAMENTO"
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

  // ── 6. MENTALIDADE: TIPOS PSICOLÓGICOS (MBTI) ──
  {
    id: 'mbti',
    name: 'Tipos Psicológicos (MBTI)',
    shortName: 'MBTI',
    areaId: 'mentalidade',
    areaName: 'Mentalidade',
    order: 6,
    badgeColor: '#6B21A8',
    estimatedMinutes: 15,
    description: 'Identifica preferências psicológicas na tomada de decisões e percepção do mundo.',
    status: 'coming_soon',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'mbti' || t.id.includes('mbti')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) return { status: 'not_started' };
      return { status: 'completed', record: userTests[0] };
    },
    renderSummary: () => null,
    renderDetails: () => null,
  },

  // ── 7. ORIGEM: ENEAGRAMA DAS PERSONALIDADES ──
  {
    id: 'enneagram',
    name: 'Eneagrama das Personalidades',
    shortName: 'Eneagrama',
    areaId: 'origem',
    areaName: 'Origem',
    order: 7,
    badgeColor: '#B45309',
    estimatedMinutes: 12,
    description: 'Mapeamento de 9 tipos essenciais de personalidade, motivações e pontos cegos.',
    status: 'coming_soon',
    checkStatus: (allTests, user) => {
      const userTests = allTests.filter(
        (t) =>
          (t.testType === 'enneagram' || t.id.includes('enneagram')) &&
          (t.participantId === user.id ||
            (user.email && t.participantEmail === user.email) ||
            t.participantName === user.name)
      );

      if (userTests.length === 0) return { status: 'not_started' };
      return { status: 'completed', record: userTests[0] };
    },
    renderSummary: () => null,
    renderDetails: () => null,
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
  };

  const descPresets: Record<string, string> = {
    comportamento: 'Padrões de tomada de decisão, comunicação, ritmo e reação situacional.',
    temperamento: 'Predisposições inatas e matriz neurobiológica dos quatro temperamentos clássicos.',
    origem: 'Valores mestres, âncoras inegociáveis de trajetória e referências aprendidas.',
    mentalidade: 'Modelos cognitivos, flexibilidade para aprendizagem contínua e raciocínio.',
    emocional: 'Autorregulação sob estresse, autoconsciência situacional e dinamismo relacional.',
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
