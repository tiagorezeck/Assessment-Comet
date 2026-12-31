import { CompletedTestRecord } from '../../types/auth';
import { memoryStore } from '../../modules/database/memoryCloudStore';
import { getTestDefinition } from '../../modules/tests/registry';

export type IntegratedPdiStatus = 'pendente' | 'em_andamento' | 'concluido';
export type IntegratedPdiPrivacy = 'privado' | 'compartilhavel';

export interface IntegratedPdiAction {
  id: string;
  title: string;
  action: string;
  weeklyHabit: string;
  sourceTestIds: string[];
  sourceLabels: string[];
  why: string;
  status: IntegratedPdiStatus;
  privacy: IntegratedPdiPrivacy;
  targetDate?: string;
  origin?: 'ian' | 'manual' | 'individual';
  updatedAt?: string;
}

export interface IntegratedPdiRetestSuggestion {
  testId: string;
  testName: string;
  when: string;
  reason: string;
}

export interface IntegratedPdiDeepeningTest {
  testId: string;
  testName: string;
  reason: string;
}

export interface IntegratedPdiCycle {
  id: string;
  cycleTitle: string;
  cycleGoal: string;
  durationDays: 30 | 60 | 90;
  weeklyHours: string;
  startedAt: string;
  endsAt: string;
  executiveDiagnosis: string;
  feedingTestLabels: string[];
  actions: IntegratedPdiAction[];
  retestRecommendation?: IntegratedPdiRetestSuggestion;
  deepeningTests?: IntegratedPdiDeepeningTest[];
  generatedBy: 'ian' | 'local';
  completedAt?: string;
}

export interface IntegratedPdiStore {
  activeCycle: IntegratedPdiCycle | null;
  history: IntegratedPdiCycle[];
}

export const INTEGRATED_PDI_EVENT = 'comet-integrated-pdi-updated';

export function buildIntegratedPdiKey(userId: string): string {
  const safe = String(userId || 'anon')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .slice(0, 64);
  return `comet_integrated_pdi_v1:${safe || 'anon'}`;
}

export function loadIntegratedPdiStore(userId: string): IntegratedPdiStore {
  try {
    const raw = memoryStore.getItem(buildIntegratedPdiKey(userId));
    if (!raw) return { activeCycle: null, history: [] };
    const parsed = JSON.parse(raw);
    return {
      activeCycle: parsed?.activeCycle && typeof parsed.activeCycle === 'object' ? parsed.activeCycle : null,
      history: Array.isArray(parsed?.history) ? parsed.history.slice(0, 12) : [],
    };
  } catch {
    return { activeCycle: null, history: [] };
  }
}

export function saveIntegratedPdiStore(userId: string, store: IntegratedPdiStore): void {
  try {
    memoryStore.setItem(buildIntegratedPdiKey(userId), JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(INTEGRATED_PDI_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function resolveNormalizedId(rec: CompletedTestRecord): string {
  const raw = String(rec.testType || 'disc').toLowerCase().trim();
  if (raw === 'lideranca' || raw === 'competencia-lideranca' || rec.id.includes('lideranca')) {
    return 'competencia_lideranca';
  }
  if (raw === 'mindset' || raw === 'mindset_top' || rec.id.includes('mindset')) return 'mindset_top';
  if (raw === 'mentalidade' || raw === 'mapamental' || rec.id.includes('mapamental')) return 'mapamental';
  if (raw === 'origem-disc' || raw === 'origem_disc' || rec.id.includes('origem_disc')) return 'origem_disc';
  if (raw === 'roda-vida-competencias' || raw === 'roda_vida_competencias' || rec.id.includes('roda_vida_competencias')) {
    return 'roda_vida_competencias';
  }
  if (raw === 'enneagram' || raw === 'eneagrama' || rec.id.includes('eneagram')) return 'eneagrama';
  return raw;
}

/**
 * Fallback estruturado local caso o endpoint /api/pdi/integrated esteja indisponível.
 * Usa exclusivamente os testes reais concluídos (sem Dons Espirituais).
 */
export function buildLocalIntegratedPdiFallback(params: {
  cycleGoal: string;
  durationDays: 30 | 60 | 90;
  weeklyHours: string;
  tests: CompletedTestRecord[];
}): IntegratedPdiCycle {
  const validTests = params.tests.filter(
    (t) => resolveNormalizedId(t) !== 'bonus_dons_espirituais'
  );
  const byType = new Map<string, CompletedTestRecord>();
  const sorted = [...validTests].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
  for (const r of sorted) {
    const id = resolveNormalizedId(r);
    if (!byType.has(id)) byType.set(id, r);
  }

  const feedingTestLabels = Array.from(byType.keys())
    .slice(0, 8)
    .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase());

  const actions: IntegratedPdiAction[] = [];

  const discRec = byType.get('disc');
  if (discRec) {
    const style = discRec.primaryStyle || 'D';
    const focusMap: Record<string, { title: string; action: string; habit: string }> = {
      D: {
        title: 'Escuta ativa e ritmo colaborativo',
        action: 'Antes de fechar uma decisão em grupo, valide a visão de pelo menos duas pessoas com estilos diferentes.',
        habit: 'Reservar 2 minutos ao final das reuniões para checar dúvidas e alinhamento.',
      },
      I: {
        title: 'Foco em execução e fechamento',
        action: 'Transformar acordos de conversa em próximos passos escritos com dono e prazo definido.',
        habit: 'Revisar toda segunda e quinta as 3 entregas prioritárias da semana.',
      },
      S: {
        title: 'Posicionamento firme em prioridades',
        action: 'Praticar dizer "não" ou renegociar prazos quando novas demandas ameaçarem o foco principal.',
        habit: 'Expressar ao menos uma opinião direta ou ajuste de rota por semana.',
      },
      C: {
        title: 'Agilidade na tomada de decisão',
        action: 'Definir um critério mínimo de qualidade para agir mais rápido sem paralisar por excesso de análise.',
        habit: 'Estabelecer prazo-limite para decisões reversíveis e revisar o resultado em 7 dias.',
      },
    };
    const cfg = focusMap[style] || focusMap.D;
    actions.push({
      id: `ipdi_local_disc_${Date.now()}`,
      title: cfg.title,
      action: cfg.action,
      weeklyHabit: cfg.habit,
      sourceTestIds: ['disc'],
      sourceLabels: ['DISC'],
      why: `Alinhado ao seu padrão DISC ${style}${discRec.blendKey ? ` (${discRec.blendKey})` : ''} para sustentar "${params.cycleGoal}".`,
      status: 'pendente',
      privacy: 'compartilhavel',
      origin: 'ian',
    });
  }

  const lidRec = byType.get('competencia_lideranca');
  if (lidRec?.liderancaResult?.macroAreas?.length) {
    const lowest = [...lidRec.liderancaResult.macroAreas]
      .filter((m) => typeof m.percentage === 'number' && m.percentage > 0)
      .sort((a, b) => a.percentage - b.percentage)[0];
    if (lowest) {
      actions.push({
        id: `ipdi_local_lid_${Date.now() + 1}`,
        title: `Fortalecer ${lowest.shortLabel || lowest.label}`,
        action: `Elevar a frente "${lowest.label}" (atualmente em ${Math.round(lowest.percentage)}%) aplicando uma prática concreta em situações reais de liderança.`,
        weeklyHabit: 'Fazer um auto-check de 5 minutos toda sexta anotando um acerto e um ajuste nessa competência.',
        sourceTestIds: ['competencia_lideranca'],
        sourceLabels: ['Liderança'],
        why: `É a macro-área de maior alavancagem identificada no seu Perfil de Competências de Liderança.`,
        status: 'pendente',
        privacy: 'compartilhavel',
        origin: 'ian',
      });
    }
  }

  const ieRec = byType.get('ie');
  if (ieRec) {
    const firstPdi = Array.isArray(ieRec.ieResult?.pdiItems) ? ieRec.ieResult.pdiItems[0] : null;
    actions.push({
      id: `ipdi_local_ie_${Date.now() + 2}`,
      title: firstPdi?.dimensionName || 'Autorregulação e impacto emocional',
      action:
        firstPdi?.acaoPratica ||
        'Mapear os 2 gatilhos mais frequentes sob pressão e aplicar uma pausa breve antes de responder.',
      weeklyHabit: 'Registrar 1 situação desafiadora por semana e como gerenciou a reação emocional.',
      sourceTestIds: ['ie'],
      sourceLabels: ['IE'],
      why: 'Sustenta clareza emocional e qualidade das relações durante as metas deste ciclo.',
      status: 'pendente',
      privacy: 'privado',
      origin: 'ian',
    });
  }

  const rodaRec = byType.get('roda_vida_competencias');
  if (rodaRec?.rodaVidaCompetenciasResult && actions.length < 4) {
    const p = rodaRec.rodaVidaCompetenciasResult.wheelPdiPriorities?.[0];
    const c = rodaRec.rodaVidaCompetenciasResult.competenceActionPlan?.[0];
    if (c || p) {
      actions.push({
        id: `ipdi_local_roda_${Date.now() + 3}`,
        title: c?.name || p?.areaLabel || p?.title || 'Equilíbrio e competências-chave',
        action: c?.action || p?.actionPlan || 'Definir uma micro-ação semanal para elevar sua menor nota atual.',
        weeklyHabit: 'Reservar um bloco fixo na agenda compatível com sua disponibilidade semanal.',
        sourceTestIds: ['roda_vida_competencias'],
        sourceLabels: ['Rodas'],
        why: 'Puxado diretamente das prioridades da sua Roda da Vida & Competências.',
        status: 'pendente',
        privacy: p ? 'privado' : 'compartilhavel',
        origin: 'ian',
      });
    }
  }

  if (actions.length < 3) {
    actions.push({
      id: `ipdi_local_cycle_${Date.now() + 4}`,
      title: 'Revisão quinzenal do objetivo do ciclo',
      action: `Revisar evidências práticas de avanço rumo a "${params.cycleGoal}" e ajustar o que estiver travando.`,
      weeklyHabit: 'Separe 15 minutos a cada 15 dias para revisar este painel e atualizar seus check-ins.',
      sourceTestIds: Array.from(byType.keys()).slice(0, 2),
      sourceLabels: feedingTestLabels.slice(0, 2),
      why: 'Garante consistência real no plano sem sobrecarregar sua semana.',
      status: 'pendente',
      privacy: 'compartilhavel',
      origin: 'ian',
    });
  }

  const retestId = byType.has('competencia_lideranca')
    ? 'competencia_lideranca'
    : byType.has('ie')
    ? 'ie'
    : byType.has('disc')
    ? 'disc'
    : Array.from(byType.keys())[0];

  const deepeningCandidates: IntegratedPdiDeepeningTest[] = [];
  if (!byType.has('competencia_lideranca')) {
    deepeningCandidates.push({
      testId: 'competencia_lideranca',
      testName: 'Liderança — Perfil de Competências',
      reason: 'Aprofunda 6 macro-áreas práticas de liderança para priorizar com mais precisão.',
    });
  }
  if (!byType.has('ie') && deepeningCandidates.length < 2) {
    deepeningCandidates.push({
      testId: 'ie',
      testName: 'IE — Inteligência Emocional',
      reason: 'Complementa a leitura comportamental com gestão emocional sob pressão.',
    });
  }
  if (!byType.has('tki') && deepeningCandidates.length < 2) {
    deepeningCandidates.push({
      testId: 'tki',
      testName: 'TKI — Gestão de Conflitos',
      reason: 'Mostra como você negocia e media divergências no dia a dia.',
    });
  }

  const startedAt = new Date().toISOString();
  const endsAt = new Date(Date.now() + params.durationDays * 86400_000).toISOString();

  return {
    id: `cycle_${Date.now()}`,
    cycleTitle: `Ciclo ${params.durationDays} dias — Foco Integrado`,
    cycleGoal: params.cycleGoal,
    durationDays: params.durationDays,
    weeklyHours: params.weeklyHours,
    startedAt,
    endsAt,
    executiveDiagnosis: `Plano estruturado a partir de ${feedingTestLabels.join(', ')}. O foco dos próximos ${params.durationDays} dias é transformar seus dados reais em ${Math.min(5, actions.length)} hábitos objetivos cabíveis em ${params.weeklyHours}.`,
    feedingTestLabels,
    actions: actions.slice(0, 5),
    retestRecommendation: retestId
      ? {
          testId: retestId,
          testName: getTestDefinition(retestId)?.shortName || retestId.toUpperCase(),
          when: `Ao concluir os ${params.durationDays} dias`,
          reason: 'Permite comparar numericamente o Antes × Depois e comprovar sua evolução.',
        }
      : undefined,
    deepeningTests: deepeningCandidates.slice(0, 2),
    generatedBy: 'local',
  };
}
