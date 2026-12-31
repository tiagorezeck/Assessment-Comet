import { Company, CompletedTestRecord, InviteLink } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';
import {
  InterrelationPair,
  InterrelationReport,
} from './types';
import { getTestDefinition, DIMENSIONS_ORDER } from '../tests/registry';

// ── 1. IDENTIFICAÇÃO CANÔNICA DO COLABORADOR & BUNDLE MULTI-TESTE ──

export function getCollaboratorCanonicalKey(rec: CompletedTestRecord): string {
  if (rec.participantId && rec.participantId.trim()) {
    return `id:${rec.participantId.trim()}`;
  }
  if (rec.participantEmail && rec.participantEmail.trim()) {
    return `email:${rec.participantEmail.trim().toLowerCase()}`;
  }
  return `name:${(rec.participantName || 'participante').trim().toLowerCase()}`;
}

export function isDiscRecord(rec: CompletedTestRecord): boolean {
  const t = (rec.testType || 'disc').toLowerCase().trim();
  return t === 'disc';
}

export interface SaboteurSummary {
  top1Name: string;
  top1Key: string;
  top1Score: number;
  top2Name: string;
  top2Score: number;
}

export interface CollaboratorExtraTests {
  collaboratorKey: string;
  discRecord: CompletedTestRecord;
  allRecords: CompletedTestRecord[];
  completedTestTypes: string[];
  tki?: {
    dominantMode: string;
    secondaryMode: string;
    overusedModes: string[];
    scores: Record<string, { rawScore: number; percentage: number; percentileLevel: string }>;
  };
  scarf?: {
    top1: string;
    top2: string;
    scores: Record<string, number>;
  };
  ie?: {
    avgPct: number;
    dimensions: Record<string, number>;
    band: 'alta' | 'moderada' | 'sensivel';
  };
  ders?: {
    totalScore36: number;
    dysregulationPct: number;
    band: 'adaptativa' | 'moderada' | 'elevada';
  };
  mapamental?: {
    dominant: 'T' | 'L' | 'E' | 'R';
    secondary: 'T' | 'L' | 'E' | 'R';
    percentages: Record<'T' | 'L' | 'E' | 'R', number>;
  };
  sabotadores?: SaboteurSummary;
  ancoras?: {
    dominantLetter: string;
    hollandCode?: string;
  };
  apego?: {
    styleId: string;
    styleName: string;
  };
  perma?: {
    overall: number;
    negativeEmotion: number;
    loneliness: number;
    who5Pct?: number;
  };
  lideranca?: {
    profileTitle: string;
    profileCode: string;
    avgPct: number;
    isComplete: boolean;
    macroAreas: Array<{
      key: string;
      label: string;
      shortLabel: string;
      percentage: number;
      levelLabel: string;
    }>;
    topMacro?: { label: string; percentage: number };
    lowestMacro?: { label: string; percentage: number };
    highDimensions: string[];
    lowDimensions: string[];
  };
}

const SABOTEUR_INDEX_ORDER = [
  { key: 'avoider', name: 'O Esquivo' },
  { key: 'controller', name: 'O Controlador' },
  { key: 'hyper_achiever', name: 'O Hiper-realizador' },
  { key: 'hyper_rational', name: 'O Hiper-racional' },
  { key: 'hyper_vigilant', name: 'O Hipervigilante' },
  { key: 'pleaser', name: 'O Prestativo' },
  { key: 'restless', name: 'O Inquieto' },
  { key: 'stickler', name: 'O Insistente' },
  { key: 'victim', name: 'O Vítima' },
];

function extractSaboteursSummary(raw: any): SaboteurSummary | undefined {
  const answers: (number | null)[] | undefined = raw?.answers;
  if (!Array.isArray(answers) || answers.length < 45) return undefined;

  const scored = SABOTEUR_INDEX_ORDER.map((item, idx) => {
    const slice = answers.slice(idx * 5, idx * 5 + 5);
    const sum = slice.reduce<number>((acc, v) => acc + (typeof v === 'number' ? v : 1), 0);
    const pct = Math.round(((sum - 5) / 20) * 100);
    return { ...item, score: Math.max(0, Math.min(100, pct)) };
  }).sort((a, b) => b.score - a.score);

  if (scored.length < 2) return undefined;
  return {
    top1Name: scored[0].name,
    top1Key: scored[0].key,
    top1Score: scored[0].score,
    top2Name: scored[1].name,
    top2Score: scored[1].score,
  };
}

function extractIeSummary(raw: any): CollaboratorExtraTests['ie'] {
  const scoresObj = raw?.scores;
  if (!scoresObj || typeof scoresObj !== 'object') return undefined;

  const dimMap: Record<string, number> = {};
  let sumPct = 0;
  let count = 0;

  Object.entries(scoresObj).forEach(([k, val]: [string, any]) => {
    if (val && typeof val.percentage === 'number') {
      dimMap[k] = val.percentage;
      sumPct += val.percentage;
      count++;
    } else if (val && typeof val.score === 'number') {
      const pct = Math.round((val.score / 40) * 100);
      dimMap[k] = pct;
      sumPct += pct;
      count++;
    }
  });

  if (count === 0) return undefined;
  const avgPct = Math.round(sumPct / count);
  return {
    avgPct,
    dimensions: dimMap,
    band: avgPct >= 75 ? 'alta' : avgPct >= 58 ? 'moderada' : 'sensivel',
  };
}

function extractMapaMentalSummary(raw: any): CollaboratorExtraTests['mapamental'] {
  const percentages = raw?.results?.percentages || raw?.percentages;
  if (!percentages) return undefined;

  const dims: ('T' | 'L' | 'E' | 'R')[] = ['T', 'L', 'E', 'R'];
  const sorted = [...dims].sort((a, b) => (percentages[b] || 0) - (percentages[a] || 0));
  return {
    dominant: sorted[0],
    secondary: sorted[1],
    percentages: {
      T: Number(percentages.T || 0),
      L: Number(percentages.L || 0),
      E: Number(percentages.E || 0),
      R: Number(percentages.R || 0),
    },
  };
}

function extractPermaSummary(raw: any): CollaboratorExtraTests['perma'] {
  if (!raw) return undefined;
  // Suporta tanto { overallWellbeing, negativeEmotion, loneliness } quanto { scores: { overall, neg, loneliness, who5 } }
  const s = raw.scores || raw;
  const overall =
    typeof raw.overallWellbeing === 'number'
      ? raw.overallWellbeing
      : typeof s.overall === 'number'
      ? s.overall
      : undefined;
  if (typeof overall !== 'number') return undefined;

  const negativeEmotion =
    typeof raw.negativeEmotion === 'number'
      ? raw.negativeEmotion
      : typeof s.neg === 'number'
      ? s.neg
      : 3;
  const loneliness =
    typeof raw.loneliness === 'number'
      ? raw.loneliness
      : typeof s.loneliness === 'number'
      ? s.loneliness
      : 2;

  return {
    overall,
    negativeEmotion,
    loneliness,
    who5Pct: s.who5?.percentage,
  };
}

export function extractUniqueDiscMembersAndBundles(allRecords: CompletedTestRecord[]): {
  discMembers: CompletedTestRecord[];
  bundleMap: Map<string, CollaboratorExtraTests>;
} {
  const groupedByPerson = new Map<string, CompletedTestRecord[]>();

  allRecords.forEach((rec) => {
    const key = getCollaboratorCanonicalKey(rec);
    const list = groupedByPerson.get(key) || [];
    list.push(rec);
    groupedByPerson.set(key, list);
  });

  const discMembers: CompletedTestRecord[] = [];
  const bundleMap = new Map<string, CollaboratorExtraTests>();

  groupedByPerson.forEach((records, key) => {
    const sorted = [...records].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );

    const discRecord = sorted.find(
      (r) =>
        isDiscRecord(r) &&
        r.scores &&
        r.primaryStyle &&
        (r.scores.D > 0 || r.scores.I > 0 || r.scores.S > 0 || r.scores.C > 0)
    );

    if (!discRecord) return;

    discMembers.push(discRecord);

    const completedTestTypes = Array.from(
      new Set(sorted.map((r) => (r.testType || 'disc').toLowerCase().trim()))
    );

    const tkiRec = sorted.find((r) => r.testType === 'tki' && r.tkiResult);
    const scarfRec = sorted.find((r) => r.testType === 'scarf' && r.scarfResult);
    const ieRec = sorted.find((r) => r.testType === 'ie' && r.ieResult);
    const dersRec = sorted.find((r) => r.testType === 'ders' && r.dersResult);
    const mentalRec = sorted.find((r) => r.testType === 'mapamental' && r.mapaMentalResult);
    const sabRec = sorted.find((r) => r.testType === 'sabotadores' && r.sabotadoresResult);
    const ancorasRec = sorted.find((r) => r.testType === 'ancoras' && r.ancorasResult);
    const apegoRec = sorted.find((r) => r.testType === 'apego' && r.apegoResult);
    const permaRec = sorted.find((r) => r.testType === 'perma' && r.permaResult);
    const liderancaRec = sorted.find(
      (r) =>
        (r.testType === 'competencia_lideranca' ||
          r.testType === 'competencia-lideranca' ||
          r.testType === 'lideranca') &&
        r.liderancaResult
    );

    const bundle: CollaboratorExtraTests = {
      collaboratorKey: key,
      discRecord,
      allRecords: sorted,
      completedTestTypes,
    };

    if (tkiRec?.tkiResult) {
      bundle.tki = {
        dominantMode: tkiRec.tkiResult.dominantMode,
        secondaryMode: tkiRec.tkiResult.secondaryMode,
        overusedModes: tkiRec.tkiResult.overusedModes || [],
        scores: tkiRec.tkiResult.scores as any,
      };
    }

    if (scarfRec?.scarfResult) {
      const ranking = scarfRec.scarfResult.ranking || [];
      if (ranking.length >= 2) {
        bundle.scarf = {
          top1: ranking[0],
          top2: ranking[1],
          scores: scarfRec.scarfResult.scores as any,
        };
      }
    }

    if (ieRec?.ieResult) {
      bundle.ie = extractIeSummary(ieRec.ieResult);
    }

    if (dersRec?.dersResult) {
      const pct = Number(dersRec.dersResult.normalizedPercentage36 ?? 0);
      const total = Number(dersRec.dersResult.totalScore36 ?? 70);
      bundle.ders = {
        totalScore36: total,
        dysregulationPct: pct,
        band: pct <= 35 ? 'adaptativa' : pct <= 58 ? 'moderada' : 'elevada',
      };
    }

    if (mentalRec?.mapaMentalResult) {
      bundle.mapamental = extractMapaMentalSummary(mentalRec.mapaMentalResult);
    }

    if (sabRec?.sabotadoresResult) {
      bundle.sabotadores = extractSaboteursSummary(sabRec.sabotadoresResult);
    }

    if (ancorasRec?.ancorasResult) {
      const dom = ancorasRec.ancorasResult.dominant;
      if (dom) {
        bundle.ancoras = {
          dominantLetter: dom,
          hollandCode: ancorasRec.ancorasResult.hollandCode,
        };
      }
    }

    if (apegoRec?.apegoResult?.diagnostico) {
      const diag = apegoRec.apegoResult.diagnostico;
      const id = diag.estilo?.id || diag.styleId || 'seguro';
      const nome = diag.estilo?.nome || diag.styleName || 'Apego Seguro';
      bundle.apego = { styleId: id, styleName: nome };
    }

    if (permaRec?.permaResult) {
      bundle.perma = extractPermaSummary(permaRec.permaResult);
    }

    if (liderancaRec?.liderancaResult) {
      const lid = liderancaRec.liderancaResult;
      const macros = Array.isArray(lid.macroAreas)
        ? lid.macroAreas
            .filter((m) => typeof m.percentage === 'number' && (m.status !== 'pending' || m.percentage > 0))
            .map((m) => ({
              key: m.key,
              label: m.label || m.shortLabel || m.key,
              shortLabel: m.shortLabel || m.label || m.key,
              percentage: Math.round(m.percentage),
              levelLabel: m.levelLabel || '',
            }))
        : [];
      const sortedMacros = [...macros].sort((a, b) => b.percentage - a.percentage);
      const avgPct =
        macros.length > 0
          ? Math.round(macros.reduce((acc, m) => acc + m.percentage, 0) / macros.length)
          : 0;
      bundle.lideranca = {
        profileTitle: lid.profileBadge?.title || liderancaRec.blendKey || 'Perfil de Liderança',
        profileCode: lid.profileBadge?.code || '',
        avgPct,
        isComplete: Boolean(lid.isComplete),
        macroAreas: macros,
        topMacro: sortedMacros[0]
          ? { label: sortedMacros[0].shortLabel, percentage: sortedMacros[0].percentage }
          : undefined,
        lowestMacro:
          sortedMacros.length > 1
            ? {
                label: sortedMacros[sortedMacros.length - 1].shortLabel,
                percentage: sortedMacros[sortedMacros.length - 1].percentage,
              }
            : undefined,
        highDimensions: Array.isArray(lid.highLevelDimensions)
          ? lid.highLevelDimensions.slice(0, 4).map((d) => `${d.label} (${Math.round(d.percentage)}%)`)
          : [],
        lowDimensions: Array.isArray(lid.lowLevelDimensions)
          ? lid.lowLevelDimensions.slice(0, 4).map((d) => `${d.label} (${Math.round(d.percentage)}%)`)
          : [],
      };
    }

    bundleMap.set(discRecord.id, bundle);
  });

  // Mantém ordem consistente (mais recente primeiro)
  discMembers.sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  return { discMembers, bundleMap };
}

// ── 2. ENRIQUECIMENTO PROGRESSIVO DE DUPLAS (DISC FIRST -> EXTRA TESTS) ──

export interface MultiTestLayerInsight {
  testId: string;
  testLabel: string;
  title: string;
  detail: string;
  impact: 'positive' | 'caution' | 'neutral';
  mode: 'ambos' | 'individual';
}

export interface EnrichedPairAnalysis {
  activeLayers: string[]; // Sempre começa com 'DISC'
  missingRecommendedTests: string[];
  precisionPercent: number; // 58% apenas DISC -> até 98% com múltiplos testes
  baseSynergyScore: number;
  adjustedSynergyScore: number;
  baseTensionScore: number;
  adjustedTensionScore: number;
  emotionalBufferLabel: string | null;
  insights: MultiTestLayerInsight[];
  workingAgreements: string[]; // 3 acordos práticos 1:1
  extraAvoidAlerts: string[];
}

const TKI_PT: Record<string, string> = {
  competing: 'Competição',
  collaborating: 'Colaboração',
  compromising: 'Compromisso',
  avoiding: 'Abstenção / Fuga',
  accommodating: 'Acomodação',
};

const SCARF_PT: Record<string, { label: string; tip: string }> = {
  status: {
    label: 'Status (Reconhecimento & Valor)',
    tip: 'Evitar críticas públicas, correções em tom de superioridade ou desvalorização da autoridade técnica.',
  },
  certeza: {
    label: 'Certeza (Previsibilidade & Clareza)',
    tip: 'Evitar mudanças de última hora sem justificativa, metas vagas ou ausência de prazos definidos.',
  },
  autonomia: {
    label: 'Autonomia (Espaço de Decisão)',
    tip: 'Evitar microgerenciamento, ordens fechadas sem margem de escolha ou fiscalização excessiva de etapas.',
  },
  relacionamento: {
    label: 'Relacionamento (Vínculo & Pertencimento)',
    tip: 'Evitar frieza puramente transacional, isolamento de reuniões-chave ou falhas de escuta empática.',
  },
  justica: {
    label: 'Justiça (Equidade & Transparência)',
    tip: 'Evitar critérios ocultos, tratamento desigual, regras aplicadas de forma inconsistente ou promessas quebradas.',
  },
};

const MENTAL_PT: Record<'T' | 'L' | 'E' | 'R', string> = {
  T: 'Tarefa (Foco em Entrega & Meta)',
  L: 'Liberdade (Inovação & Ideias)',
  E: 'Estrutura (Método & Processo)',
  R: 'Relacionamento (Conexão & Pessoas)',
};

const ANCHOR_PT: Record<string, string> = {
  A: 'Competência Técnico-Funcional',
  B: 'Competência Administrativa Geral',
  C: 'Autonomia e Independência',
  D: 'Segurança e Estabilidade',
  E: 'Criatividade Empreendedora',
  F: 'Serviço e Dedicação a uma Causa',
  G: 'Desafio Puro',
  H: 'Estilo de Vida',
};

export function buildEnrichedPairAnalysis(
  pair: InterrelationPair,
  report: InterrelationReport,
  bundleMap: Map<string, CollaboratorExtraTests>
): EnrichedPairAnalysis {
  const bA = bundleMap.get(pair.memberA.id);
  const bB = bundleMap.get(pair.memberB.id);

  const activeLayers: string[] = ['DISC'];
  const insights: MultiTestLayerInsight[] = [];
  const extraAvoidAlerts: string[] = [];

  const baseSynergy = pair.synergyScore;
  const baseTension = pair.tensionScore;
  let synergyDelta = 0;
  let tensionDelta = 0;
  let emotionalBufferLabel: string | null = null;

  const firstA = pair.memberA.participantName.split(' ')[0];
  const firstB = pair.memberB.participantName.split(' ')[0];

  // 1) TKI — Gestão de Conflitos (quando ambos possuem)
  if (bA?.tki && bB?.tki) {
    activeLayers.push('TKI');
    const mA = bA.tki.dominantMode;
    const mB = bB.tki.dominantMode;
    const lblA = TKI_PT[mA] || mA;
    const lblB = TKI_PT[mB] || mB;

    if (mA === 'competing' && mB === 'competing') {
      tensionDelta += 12;
      synergyDelta -= 5;
      insights.push({
        testId: 'tki',
        testLabel: 'TKI — Gestão de Conflitos',
        title: `Escalada Competitiva (${lblA} × ${lblB})`,
        detail: `Ambos tendem a defender posições com firmeza máxima diante de impasses. Sem mediação prévia de critérios objetivos, discussões técnicas podem virar queda de braço.`,
        impact: 'caution',
        mode: 'ambos',
      });
      extraAvoidAlerts.push('TKI: Evitar debates sem pauta fechada ou votações onde apenas um lado "ganha".');
    } else if (
      (mA === 'avoiding' && mB === 'avoiding') ||
      (mA === 'avoiding' && mB === 'accommodating') ||
      (mA === 'accommodating' && mB === 'avoiding')
    ) {
      tensionDelta += 4;
      insights.push({
        testId: 'tki',
        testLabel: 'Conflitos TKI',
        title: `Risco de Conflito Oculto (${lblA} × ${lblB})`,
        detail: `Ambos evitam o confronto direto. Divergências podem ficar silenciadas para preservar o clima imediato, acumulando retrabalho ou desalinhamento velado.`,
        impact: 'caution',
        mode: 'ambos',
      });
      extraAvoidAlerts.push('TKI: Evitar encerrar reuniões sem checar objeções reais de cada lado.');
    } else if (
      (mA === 'competing' && (mB === 'avoiding' || mB === 'accommodating')) ||
      (mB === 'competing' && (mA === 'avoiding' || mA === 'accommodating'))
    ) {
      const compName = mA === 'competing' ? firstA : firstB;
      const recName = mA === 'competing' ? firstB : firstA;
      tensionDelta += 8;
      insights.push({
        testId: 'tki',
        testLabel: 'Conflitos TKI',
        title: `Assimetria de Imposição (${lblA} × ${lblB})`,
        detail: `${compName} tende a pressionar rápido por decisão enquanto ${recName} pode recuar para evitar desgaste, gerando concordância aparente sem adesão genuína.`,
        impact: 'caution',
        mode: 'ambos',
      });
    } else if (mA === 'collaborating' || mB === 'collaborating') {
      synergyDelta += 7;
      tensionDelta -= 6;
      insights.push({
        testId: 'tki',
        testLabel: 'Conflitos TKI',
        title: `Capacidade de Construção Conjunta (${lblA} × ${lblB})`,
        detail: `A presença de Colaboração ativa ajuda a dupla a transformar divergências de estilo DISC em soluções integrativas de ganha-ganha.`,
        impact: 'positive',
        mode: 'ambos',
      });
    } else {
      synergyDelta += 3;
      insights.push({
        testId: 'tki',
        testLabel: 'Conflitos TKI',
        title: `Dinâmica de Negociação (${lblA} × ${lblB})`,
        detail: `${firstA} adota postura de ${lblA} e ${firstB} de ${lblB}, favorecendo acordos intermediários quando há clareza de prioridade.`,
        impact: 'neutral',
        mode: 'ambos',
      });
    }
  }

  // 2) SCARF — Neurociência Social (enriquece quando ambos possuem, e também gera alerta individual se apenas um possuir!)
  if (bA?.scarf || bB?.scarf) {
    const bothHaveScarf = Boolean(bA?.scarf && bB?.scarf);
    if (bothHaveScarf) activeLayers.push('SCARF');

    const scarfParts: string[] = [];
    if (bA?.scarf) {
      const infoA = SCARF_PT[bA.scarf.top1];
      if (infoA) {
        scarfParts.push(`${firstA}: sensibilidade principal em ${infoA.label}`);
        extraAvoidAlerts.push(`Para ${firstA} (SCARF): ${infoA.tip}`);
      }
    }
    if (bB?.scarf) {
      const infoB = SCARF_PT[bB.scarf.top1];
      if (infoB) {
        scarfParts.push(`${firstB}: sensibilidade principal em ${infoB.label}`);
        extraAvoidAlerts.push(`Para ${firstB} (SCARF): ${infoB.tip}`);
      }
    }

    if (bothHaveScarf && bA?.scarf && bB?.scarf) {
      const sameTrigger = bA.scarf.top1 === bB.scarf.top1;
      if (sameTrigger) {
        synergyDelta += 4;
      }
      insights.push({
        testId: 'scarf',
        testLabel: 'SCARF Social',
        title: sameTrigger
          ? `Valor Social Compartilhado: ${SCARF_PT[bA.scarf.top1]?.label || bA.scarf.top1}`
          : 'Mapa de Gatilhos de Segurança Social (SCARF)',
        detail: `${scarfParts.join(' · ')}. Proteger esses domínios reduz respostas defensivas antes mesmo de divergências de DISC aparecerem.`,
        impact: sameTrigger ? 'positive' : 'neutral',
        mode: 'ambos',
      });
    } else if (scarfParts.length > 0) {
      insights.push({
        testId: 'scarf',
        testLabel: 'SCARF (Parcial)',
        title: 'Sinal Social Disponível para Um dos Integrantes',
        detail: `${scarfParts[0]}. Quando o outro integrante também concluir o SCARF, o cruzamento bilateral de gatilhos será ativado.`,
        impact: 'neutral',
        mode: 'individual',
      });
    }
  }

  // 3) IE & DERS-36 — Amortecedor Emocional Real
  if (bA?.ie && bB?.ie) {
    activeLayers.push('IE');
    const pairAvgIe = Math.round((bA.ie.avgPct + bB.ie.avgPct) / 2);
    if (pairAvgIe >= 74) {
      tensionDelta -= 10;
      synergyDelta += 6;
      emotionalBufferLabel = `Amortecedor Emocional Alto (Média IE ${pairAvgIe}%)`;
      insights.push({
        testId: 'ie',
        testLabel: 'Inteligência Emocional',
        title: `Alta Maturidade Emocional Reduz Atrito (${pairAvgIe}%)`,
        detail: `${firstA} (${bA.ie.avgPct}%) e ${firstB} (${bB.ie.avgPct}%) demonstram boa leitura emocional e autogestão, absorvendo diferenças de estilo DISC sem desgaste pessoal.`,
        impact: 'positive',
        mode: 'ambos',
      });
    } else if (pairAvgIe < 58 || bA.ie.band === 'sensivel' || bB.ie.band === 'sensivel') {
      tensionDelta += 8;
      emotionalBufferLabel = `Sensibilidade Emocional em Atenção (Média IE ${pairAvgIe}%)`;
      insights.push({
        testId: 'ie',
        testLabel: 'Inteligência Emocional',
        title: `Menor Amortecedor Emocional sob Pressão (${pairAvgIe}%)`,
        detail: `Um ou ambos apresentam reservas emocionais em desenvolvimento (${firstA}: ${bA.ie.avgPct}%, ${firstB}: ${bB.ie.avgPct}%). Cobranças diretas exigem cuidado redobrado de tom e contexto.`,
        impact: 'caution',
        mode: 'ambos',
      });
    } else {
      emotionalBufferLabel = `Amortecedor Emocional Moderado (${pairAvgIe}%)`;
      insights.push({
        testId: 'ie',
        testLabel: 'Inteligência Emocional',
        title: `Equilíbrio Emocional Funcional (${pairAvgIe}%)`,
        detail: `Nível consistente de consciência e empatia na dupla (${firstA}: ${bA.ie.avgPct}%, ${firstB}: ${bB.ie.avgPct}%), sustentando diálogo produtivo no dia a dia.`,
        impact: 'neutral',
        mode: 'ambos',
      });
    }
  }

  if (bA?.ders && bB?.ders) {
    activeLayers.push('DERS-36');
    const avgDys = Math.round((bA.ders.dysregulationPct + bB.ders.dysregulationPct) / 2);
    if (avgDys <= 35) {
      tensionDelta -= 6;
      insights.push({
        testId: 'ders',
        testLabel: 'Regulação DERS-36',
        title: 'Estabilidade Emocional em Crises (DERS Baixo)',
        detail: `Ambos mantêm baixa reatividade impulsiva diante de contratempos (${firstA}: ${bA.ders.dysregulationPct}%, ${firstB}: ${bB.ders.dysregulationPct}% de desregulação), protegendo o foco racional.`,
        impact: 'positive',
        mode: 'ambos',
      });
    } else if (avgDys >= 56) {
      tensionDelta += 8;
      insights.push({
        testId: 'ders',
        testLabel: 'Regulação DERS-36',
        title: 'Risco de Reatividade sob Estresse Agudo',
        detail: `Índices elevados de sobrecarga emocional na dupla sugerem pausar conversas tensas por 15–30 minutos antes de bater martelo em decisões críticas.`,
        impact: 'caution',
        mode: 'ambos',
      });
    }
  }

  // 4) Mapa do Perfil Mental (T, L, E, R)
  if (bA?.mapamental && bB?.mapamental) {
    activeLayers.push('Perfil Mental');
    const dA = bA.mapamental.dominant;
    const dB = bB.mapamental.dominant;
    if (dA !== dB) {
      synergyDelta += 4;
      insights.push({
        testId: 'mapamental',
        testLabel: 'Perfil Mental',
        title: `Complementaridade Cognitiva (${dA} + ${dB})`,
        detail: `${firstA} pensa prioritariamente pela lente ${MENTAL_PT[dA]}, enquanto ${firstB} prioriza ${MENTAL_PT[dB]}. Excelente cobertura mental se dividirem ideação, método, entrega e pessoas.`,
        impact: 'positive',
        mode: 'ambos',
      });
    } else {
      insights.push({
        testId: 'mapamental',
        testLabel: 'Perfil Mental',
        title: `Sintonia Cognitiva em ${MENTAL_PT[dA]}`,
        detail: `Ambos compartilham o mesmo filtro mental dominante (${dA}), acelerando o entendimento imediato mas exigindo atenção a pontos cegos das demais dimensões.`,
        impact: 'neutral',
        mode: 'ambos',
      });
    }
  }

  // 5) Sabotadores da Mente
  if (bA?.sabotadores && bB?.sabotadores) {
    activeLayers.push('Sabotadores');
    const sA = bA.sabotadores.top1Key;
    const sB = bB.sabotadores.top1Key;
    const collision =
      (sA === 'controller' && sB === 'controller') ||
      (sA === 'stickler' && sB === 'restless') ||
      (sA === 'restless' && sB === 'stickler') ||
      (sA === 'hyper_achiever' && sB === 'avoider') ||
      (sA === 'avoider' && sB === 'hyper_achiever');

    insights.push({
      testId: 'sabotadores',
      testLabel: 'Sabotadores',
      title: collision
        ? `Colisão sob Estresse: ${bA.sabotadores.top1Name} × ${bB.sabotadores.top1Name}`
        : `Padrões de Estresse: ${bA.sabotadores.top1Name} & ${bB.sabotadores.top1Name}`,
      detail: collision
        ? `Sob prazos curtos, o padrão "${bA.sabotadores.top1Name}" de ${firstA} pode acionar diretamente o padrão "${bB.sabotadores.top1Name}" de ${firstB}. Nomear os fatos sem personalismo neutraliza o gatilho.`
        : `${firstA} tende ao padrão ${bA.sabotadores.top1Name} (${bA.sabotadores.top1Score}%) e ${firstB} ao ${bB.sabotadores.top1Name} (${bB.sabotadores.top1Score}%) quando sobrecarregados.`,
      impact: collision ? 'caution' : 'neutral',
      mode: 'ambos',
    });
  }

  // 6) Âncoras P³ & Apego Adulto
  if (bA?.ancoras && bB?.ancoras) {
    activeLayers.push('P³ Âncoras');
    const aName = ANCHOR_PT[bA.ancoras.dominantLetter] || bA.ancoras.dominantLetter;
    const bName = ANCHOR_PT[bB.ancoras.dominantLetter] || bB.ancoras.dominantLetter;
    insights.push({
      testId: 'ancoras',
      testLabel: 'P³ Âncoras',
      title: `Motivadores de Carreira (${aName} × ${bName})`,
      detail: `${firstA} se engaja por "${aName}" e ${firstB} por "${bName}". Reconhecer cada entrega respeitando o motivador próprio amplia a retenção da parceria.`,
      impact: 'neutral',
      mode: 'ambos',
    });
  }

  if (bA?.apego && bB?.apego) {
    activeLayers.push('Apego Adulto');
    insights.push({
      testId: 'apego',
      testLabel: 'Apego & Vínculo',
      title: `Estilo de Vínculo (${bA.apego.styleName} × ${bB.apego.styleName})`,
      detail: `Orienta a cadência ideal de retorno: perfis ansiosos respondem melhor a check-ins previsíveis; perfis evitativos valorizam autonomia e mensagens objetivas antes de conversas longas.`,
      impact: bA.apego.styleId === 'seguro' && bB.apego.styleId === 'seguro' ? 'positive' : 'neutral',
      mode: 'ambos',
    });
  }

  // 7) Liderança — Perfil de Competências (Northouse)
  if (bA?.lideranca && bB?.lideranca) {
    activeLayers.push('Liderança');
    const compDiff = Math.abs(bA.lideranca.avgPct - bB.lideranca.avgPct);
    const hasComplement =
      bA.lideranca.topMacro &&
      bB.lideranca.lowestMacro &&
      bA.lideranca.topMacro.label === bB.lideranca.lowestMacro.label;
    const hasReverseComplement =
      bB.lideranca.topMacro &&
      bA.lideranca.lowestMacro &&
      bB.lideranca.topMacro.label === bA.lideranca.lowestMacro.label;

    if (hasComplement || hasReverseComplement) {
      synergyDelta += 6;
    } else if (compDiff <= 15 && bA.lideranca.avgPct >= 65 && bB.lideranca.avgPct >= 65) {
      synergyDelta += 4;
    }

    insights.push({
      testId: 'competencia_lideranca',
      testLabel: 'Liderança (Competências)',
      title:
        hasComplement || hasReverseComplement
          ? `Complementaridade de Liderança: ${bA.lideranca.profileTitle} × ${bB.lideranca.profileTitle}`
          : `Perfis de Liderança: ${bA.lideranca.profileTitle} × ${bB.lideranca.profileTitle}`,
      detail: `${firstA} (${bA.lideranca.avgPct}% média${
        bA.lideranca.topMacro ? ` · força em ${bA.lideranca.topMacro.label}` : ''
      }) e ${firstB} (${bB.lideranca.avgPct}% média${
        bB.lideranca.topMacro ? ` · força em ${bB.lideranca.topMacro.label}` : ''
      }). ${
        hasComplement || hasReverseComplement
          ? 'Um cobre exatamente a frente de maior desenvolvimento do outro — excelente base para co-liderança e mentoria mútua.'
          : 'Usem as macro-áreas mais fortes de cada um para dividir o acompanhamento da equipe e evitar sobreposição de papéis.'
      }`,
      impact: hasComplement || hasReverseComplement ? 'positive' : 'neutral',
      mode: 'ambos',
    });
  } else if (bA?.lideranca || bB?.lideranca) {
    activeLayers.push('Liderança');
    const hasA = Boolean(bA?.lideranca);
    const holder = hasA ? firstA : firstB;
    const missing = hasA ? firstB : firstA;
    const lid = (hasA ? bA!.lideranca! : bB!.lideranca!);
    insights.push({
      testId: 'competencia_lideranca',
      testLabel: 'Liderança (Competências)',
      title: `Mapeamento de Liderança disponível para ${holder}`,
      detail: `${holder} apresenta o perfil "${lid.profileTitle}" (${lid.avgPct}% média${
        lid.topMacro ? ` · destaque em ${lid.topMacro.label}` : ''
      }${
        lid.lowestMacro ? ` · ponto de atenção em ${lid.lowestMacro.label}` : ''
      }). Aplicar Liderança — Perfil de Competências em ${missing} permitirá comparar governança, delegação e complementaridade de gestão.`,
      impact: 'neutral',
      mode: 'individual',
    });
  }

  const adjustedSynergyScore = Math.max(25, Math.min(99, baseSynergy + synergyDelta));
  const adjustedTensionScore = Math.max(10, Math.min(98, baseTension + tensionDelta));

  // Precisão progressiva: 58% base DISC + incremento por cada camada complementar ativa
  const extraLayerCount = activeLayers.length - 1;
  const precisionPercent = Math.min(98, 58 + extraLayerCount * 8);

  const recommendedOrder = ['Liderança', 'TKI', 'SCARF', 'IE', 'Perfil Mental', 'DERS-36', 'Sabotadores'];
  const missingRecommendedTests = recommendedOrder.filter((lbl) => !activeLayers.includes(lbl));

  // 3 Acordos Práticos 1:1 (Checklist para o Líder / Dupla)
  const workingAgreements: string[] = [];
  if (pair.category === 'confrontativo' || adjustedTensionScore >= 70) {
    workingAgreements.push(
      `Definir por escrito no início do projeto quem decide o escopo final e quem valida qualidade/risco, evitando sobreposição entre ${firstA} e ${firstB}.`
    );
  } else {
    workingAgreements.push(
      `Manter um ritual semanal de alinhamento de 15 minutos com pauta em 3 pontos (prioridades, travas e próximos donos) entre ${firstA} e ${firstB}.`
    );
  }

  if (bA?.scarf || bB?.scarf) {
    const triggerA = bA?.scarf ? SCARF_PT[bA.scarf.top1]?.label : null;
    const triggerB = bB?.scarf ? SCARF_PT[bB.scarf.top1]?.label : null;
    workingAgreements.push(
      `Acordo de segurança social (SCARF): preservar ${[triggerA, triggerB].filter(Boolean).join(' e ')} antes de dar feedbacks corretivos.`
    );
  } else {
    workingAgreements.push(
      `Combinar o canal ideal de comunicação: pedidos urgentes e decisões por conversa direta; critérios técnicos, prazos e checklists registrados por escrito.`
    );
  }

  if (bA?.tki && bB?.tki) {
    workingAgreements.push(
      `Protocolo de impasse (TKI): diante de divergência sem consenso em 20 minutos, escalar os fatos com duas opções objetivas para critério da liderança.`
    );
  } else {
    workingAgreements.push(
      `Estabelecer prazo claro de retorno para demandas cruzadas (${report.recomendacoesLider.prazosEPrioridades.slice(0, 115)}...).`
    );
  }

  return {
    activeLayers,
    missingRecommendedTests,
    precisionPercent,
    baseSynergyScore: baseSynergy,
    adjustedSynergyScore,
    baseTensionScore: baseTension,
    adjustedTensionScore,
    emotionalBufferLabel,
    insights,
    workingAgreements,
    extraAvoidAlerts,
  };
}

// ── 3. TELEMETRIA CORPORATIVA: SETORES, ADESÃO ÀS 6 FASES & RISCOS PSICOSSOCIAIS ──

export interface DepartmentStats {
  department: string;
  count: number;
  counts: Record<DiscStyle, number>;
  percentages: Record<DiscStyle, number>;
  dominantStyle: DiscStyle;
  balanceScore: number; // 0-100
}

export interface PhaseAdherenceItem {
  dimensionId: string;
  name: string;
  color: string;
  uniqueEmployeesCompleted: number;
  totalExecutions: number;
  adherencePct: number;
}

export interface TeamPsychosocialSummary {
  hasAnyData: boolean;
  permaCount: number;
  permaAvgWellbeing: number | null;
  permaAvgNegativeEmotion: number | null;
  permaAvgLoneliness: number | null;
  permaLowAlertCount: number;
  dersCount: number;
  dersAvgDysregulationPct: number | null;
  dersHighRiskCount: number;
  scarfCount: number;
  scarfTopDomains: Array<{ domain: string; label: string; avgScore: number; top1Count: number }>;
  overallClimateLevel: 'saudavel' | 'atencao' | 'critico' | 'sem_dados';
}

export interface CompanyAnalyticsSnapshot {
  uniqueDiscMembers: CompletedTestRecord[];
  totalUniqueCollaborators: number;
  departments: DepartmentStats[];
  phaseAdherence: PhaseAdherenceItem[];
  activeInviteCount: number;
  totalInviteRedemptions: number;
  psychosocial: TeamPsychosocialSummary;
}

export function computeCompanyAnalytics(
  companyTests: CompletedTestRecord[],
  company: Company,
  inviteLinks: InviteLink[]
): CompanyAnalyticsSnapshot {
  const { discMembers } = extractUniqueDiscMembersAndBundles(companyTests);

  // Todos os colaboradores únicos (mesmo quem fez só outro teste antes do DISC)
  const uniquePeopleKeys = new Set(companyTests.map((t) => getCollaboratorCanonicalKey(t)));
  const totalUniqueCollaborators = Math.max(uniquePeopleKeys.size, discMembers.length);

  // 1. Departamentos (a partir dos membros com DISC único)
  const deptMap = new Map<string, CompletedTestRecord[]>();
  discMembers.forEach((m) => {
    const deptName = (m.department || 'Geral / Sem Setor').trim();
    const list = deptMap.get(deptName) || [];
    list.push(m);
    deptMap.set(deptName, list);
  });

  const departments: DepartmentStats[] = Array.from(deptMap.entries())
    .map(([department, list]) => {
      const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
      list.forEach((m) => {
        if (m.primaryStyle) counts[m.primaryStyle] = (counts[m.primaryStyle] || 0) + 1;
      });
      const total = list.length || 1;
      const percentages: Record<DiscStyle, number> = {
        D: Math.round((counts.D / total) * 100),
        I: Math.round((counts.I / total) * 100),
        S: Math.round((counts.S / total) * 100),
        C: Math.round((counts.C / total) * 100),
      };
      const dominantStyle = (['D', 'I', 'S', 'C'] as DiscStyle[]).sort(
        (a, b) => counts[b] - counts[a]
      )[0];
      const coveredStyles = (['D', 'I', 'S', 'C'] as DiscStyle[]).filter((s) => counts[s] > 0).length;
      const balanceScore = Math.min(100, Math.round((coveredStyles / 4) * 70 + (list.length >= 3 ? 30 : 15)));
      return {
        department,
        count: list.length,
        counts,
        percentages,
        dominantStyle,
        balanceScore,
      };
    })
    .sort((a, b) => b.count - a.count);

  // 2. Adesão às 6 Fases
  const allDims = [
    ...DIMENSIONS_ORDER,
    { id: 'bonus' as const, name: 'Bônus', color: '#D97706' },
  ];

  const phaseAdherence: PhaseAdherenceItem[] = allDims.map((dim) => {
    const matchedTests = companyTests.filter((rec) => {
      const t = (rec.testType || 'disc').toLowerCase().trim();
      const def = getTestDefinition(t);
      const resolvedDim = def?.dimensionId || (t.startsWith('bonus_') ? 'bonus' : 'comportamento');
      return resolvedDim === dim.id;
    });
    const uniqueEmp = new Set(matchedTests.map((r) => getCollaboratorCanonicalKey(r))).size;
    const adherencePct =
      totalUniqueCollaborators > 0
        ? Math.min(100, Math.round((uniqueEmp / totalUniqueCollaborators) * 100))
        : 0;
    return {
      dimensionId: dim.id,
      name: dim.name,
      color: dim.color,
      uniqueEmployeesCompleted: uniqueEmp,
      totalExecutions: matchedTests.length,
      adherencePct,
    };
  });

  // 3. Links corporativos ativos
  const companyLinks = inviteLinks.filter(
    (l) => l.type === 'company' && l.companyId === company.id && l.active
  );
  const activeInviteCount = companyLinks.length;
  const totalInviteRedemptions = companyLinks.reduce((acc, l) => acc + (l.usedCount || 0), 0);

  // 4. Painel Agregado de Clima e Riscos Psicossociais (PERMA + DERS-36 + SCARF)
  const permaRecords = companyTests.filter((r) => r.testType === 'perma' && r.permaResult);
  const dersRecords = companyTests.filter((r) => r.testType === 'ders' && r.dersResult);
  const scarfRecords = companyTests.filter((r) => r.testType === 'scarf' && r.scarfResult);

  const permaSummaries = permaRecords
    .map((r) => extractPermaSummary(r.permaResult))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const permaAvgWellbeing =
    permaSummaries.length > 0
      ? Number(
          (
            permaSummaries.reduce((acc, p) => acc + p.overall, 0) / permaSummaries.length
          ).toFixed(1)
        )
      : null;

  const permaAvgNegativeEmotion =
    permaSummaries.length > 0
      ? Number(
          (
            permaSummaries.reduce((acc, p) => acc + p.negativeEmotion, 0) / permaSummaries.length
          ).toFixed(1)
        )
      : null;

  const permaAvgLoneliness =
    permaSummaries.length > 0
      ? Number(
          (
            permaSummaries.reduce((acc, p) => acc + p.loneliness, 0) / permaSummaries.length
          ).toFixed(1)
        )
      : null;

  const permaLowAlertCount = permaSummaries.filter(
    (p) => p.overall < 6.0 || p.negativeEmotion >= 5.5 || (p.who5Pct !== undefined && p.who5Pct <= 50)
  ).length;

  const dersAvgDysregulationPct =
    dersRecords.length > 0
      ? Math.round(
          dersRecords.reduce(
            (acc, r) => acc + Number(r.dersResult?.normalizedPercentage36 ?? 0),
            0
          ) / dersRecords.length
        )
      : null;

  const dersHighRiskCount = dersRecords.filter(
    (r) => Number(r.dersResult?.normalizedPercentage36 ?? 0) >= 56
  ).length;

  const scarfDomainTotals: Record<string, { sum: number; count: number; top1Count: number }> = {
    status: { sum: 0, count: 0, top1Count: 0 },
    certeza: { sum: 0, count: 0, top1Count: 0 },
    autonomia: { sum: 0, count: 0, top1Count: 0 },
    relacionamento: { sum: 0, count: 0, top1Count: 0 },
    justica: { sum: 0, count: 0, top1Count: 0 },
  };

  scarfRecords.forEach((r) => {
    const scores = r.scarfResult?.scores;
    const top1 = r.scarfResult?.ranking?.[0];
    if (scores) {
      Object.entries(scores).forEach(([dom, val]) => {
        if (scarfDomainTotals[dom] && typeof val === 'number') {
          scarfDomainTotals[dom].sum += val;
          scarfDomainTotals[dom].count += 1;
        }
      });
    }
    if (top1 && scarfDomainTotals[top1]) {
      scarfDomainTotals[top1].top1Count += 1;
    }
  });

  const scarfTopDomains = Object.entries(scarfDomainTotals)
    .map(([domain, st]) => ({
      domain,
      label: SCARF_PT[domain]?.label.split(' (')[0] || domain,
      avgScore: st.count > 0 ? Number((st.sum / st.count).toFixed(1)) : 0,
      top1Count: st.top1Count,
    }))
    .filter((d) => d.avgScore > 0)
    .sort((a, b) => b.avgScore - a.avgScore);

  const hasAnyData = permaSummaries.length > 0 || dersRecords.length > 0 || scarfRecords.length > 0;
  let overallClimateLevel: TeamPsychosocialSummary['overallClimateLevel'] = 'sem_dados';
  if (hasAnyData) {
    if (
      (permaAvgWellbeing !== null && permaAvgWellbeing < 6.0) ||
      (dersAvgDysregulationPct !== null && dersAvgDysregulationPct >= 56) ||
      permaLowAlertCount > 0 ||
      dersHighRiskCount > 0
    ) {
      overallClimateLevel = 'atencao';
    } else {
      overallClimateLevel = 'saudavel';
    }
    if (
      (permaAvgWellbeing !== null && permaAvgWellbeing < 4.5) ||
      (dersAvgDysregulationPct !== null && dersAvgDysregulationPct >= 70)
    ) {
      overallClimateLevel = 'critico';
    }
  }

  return {
    uniqueDiscMembers: discMembers,
    totalUniqueCollaborators,
    departments,
    phaseAdherence,
    activeInviteCount,
    totalInviteRedemptions,
    psychosocial: {
      hasAnyData,
      permaCount: permaSummaries.length,
      permaAvgWellbeing,
      permaAvgNegativeEmotion,
      permaAvgLoneliness,
      permaLowAlertCount,
      dersCount: dersRecords.length,
      dersAvgDysregulationPct,
      dersHighRiskCount,
      scarfCount: scarfRecords.length,
      scarfTopDomains,
      overallClimateLevel,
    },
  };
}

// ── 4. CALCULADORA DE ADERÊNCIA PERFIL × CARGO (FIT DA VAGA) ──

export interface TargetRolePreset {
  id: string;
  name: string;
  description: string;
  targetScores: Scores;
}

export const TARGET_ROLE_PRESETS: TargetRolePreset[] = [
  {
    id: 'comercial',
    name: 'Comercial & Expansão',
    description: 'Prospecção ativa, negociação, persuasão e fechamento de metas.',
    targetScores: { D: 78, I: 88, S: 42, C: 45 },
  },
  {
    id: 'lideranca',
    name: 'Liderança & Diretoria',
    description: 'Decisão estratégica, direcionamento de time e visão de resultado.',
    targetScores: { D: 86, I: 72, S: 52, C: 60 },
  },
  {
    id: 'operacoes',
    name: 'Operações & Processos',
    description: 'Constância operacional, cumprimento de rotinas, organização e suporte.',
    targetScores: { D: 48, I: 45, S: 86, C: 78 },
  },
  {
    id: 'analitico',
    name: 'Análise, Finanças & Governança',
    description: 'Precisão técnica, auditoria de riscos, métricas e conformidade.',
    targetScores: { D: 54, I: 36, S: 68, C: 92 },
  },
  {
    id: 'pessoas',
    name: 'Pessoas, RH & Acolhimento',
    description: 'Escuta ativa, clima organizacional, retenção e integração humana.',
    targetScores: { D: 40, I: 84, S: 86, C: 52 },
  },
];

export interface RoleFitResult {
  member: CompletedTestRecord;
  fitPercent: number;
  strongestMatchDim: DiscStyle;
  biggestGapDim: DiscStyle;
  biggestGapValue: number;
}

export function computeRoleFitRanking(
  discMembers: CompletedTestRecord[],
  targetScores: Scores
): RoleFitResult[] {
  return discMembers
    .map((member) => {
      const s = member.scores;
      const diffs: Record<DiscStyle, number> = {
        D: Math.abs((s.D || 0) - targetScores.D),
        I: Math.abs((s.I || 0) - targetScores.I),
        S: Math.abs((s.S || 0) - targetScores.S),
        C: Math.abs((s.C || 0) - targetScores.C),
      };
      const avgDiff = (diffs.D + diffs.I + diffs.S + diffs.C) / 4;
      const fitPercent = Math.max(15, Math.min(99, Math.round(100 - avgDiff * 1.15)));

      const dims: DiscStyle[] = ['D', 'I', 'S', 'C'];
      const strongestMatchDim = [...dims].sort((a, b) => diffs[a] - diffs[b])[0];
      const biggestGapDim = [...dims].sort((a, b) => diffs[b] - diffs[a])[0];

      return {
        member,
        fitPercent,
        strongestMatchDim,
        biggestGapDim,
        biggestGapValue: diffs[biggestGapDim],
      };
    })
    .sort((a, b) => b.fitPercent - a.fitPercent);
}
