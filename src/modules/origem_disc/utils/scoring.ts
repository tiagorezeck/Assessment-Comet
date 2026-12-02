import {
  BLOCK_A_QUESTIONS,
  BLOCK_B_QUESTIONS,
  BLOCK_C_QUESTIONS,
  BLOCK_D_QUESTIONS,
} from '../data/questions';
import {
  AdaptationStrategyScore,
  BlockDistributionSummary,
  CustomGuardian,
  DiscFactor,
  EvidenceLevel,
  FactorConvergenceItem,
  FactorMetrics,
  FactorOppositionItem,
  GuardianFactorSummary,
  OrigemDiscAnswers,
  OrigemDiscDynamicTexts,
  OrigemDiscResult,
  RetrievedDiscSummary,
  SharedReferenceSummary,
} from '../types';

export const DISC_FACTORS: DiscFactor[] = ['D', 'I', 'S', 'C'];

export const DISC_FACTOR_META: Record<
  DiscFactor,
  {
    code: DiscFactor;
    name: string;
    shortDesc: string;
    behavioralVerb: string;
    color: string;
    softBgClass: string;
  }
> = {
  D: {
    code: 'D',
    name: 'Dominância',
    shortDesc: 'iniciativa direta, firmeza e foco em resolução rápida',
    behavioralVerb: 'decidir com rapidez, assumir o controle e enfrentar desafios de frente',
    color: '#ef4444',
    softBgClass: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
  I: {
    code: 'I',
    name: 'Influência',
    shortDesc: 'comunicação expressiva, conexão social e entusiasmo',
    behavioralVerb: 'dialogar com facilidade, engajar pessoas e expressar emoções abertamente',
    color: '#f59e0b',
    softBgClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  S: {
    code: 'S',
    name: 'Estabilidade',
    shortDesc: 'serenidade, acolhimento, constância e busca por harmonia',
    behavioralVerb: 'manter a calma, acolher vínculos e preservar ambientes seguros e previsíveis',
    color: '#10b981',
    softBgClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  C: {
    code: 'C',
    name: 'Conformidade',
    shortDesc: 'análise detalhada, critério, organização e prudência',
    behavioralVerb: 'analisar fatos com precisão, estruturar regras e buscar soluções criteriosas',
    color: '#06b6d4',
    softBgClass: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
  },
};

export const EVIDENCE_LEVEL_META: Record<
  EvidenceLevel,
  { label: string; color: string; badgeClass: string; description: string }
> = {
  elevada: {
    label: 'Evidência elevada',
    color: '#10b981',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    description: 'Recorrência consistente sustentada por múltiplas fontes de resposta no questionário e comparação com o DISC.',
  },
  moderada: {
    label: 'Evidência moderada',
    color: '#3b82f6',
    badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    description: 'Correspondências ou contrastes relevantes em determinadas situações, coexistindo com outros fatores.',
  },
  limitada: {
    label: 'Evidência limitada',
    color: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    description: 'Sinais pontuais ou de baixa recorrência nas respostas válidas, sem padrão estruturado dominante.',
  },
  insuficiente: {
    label: 'Evidência insuficiente',
    color: '#64748b',
    badgeClass: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
    description: 'Quantidade reduzida de respostas válidas ou excesso de itens sem lembrança para sustentar uma leitura confiável.',
  },
};

function makeEmptyFactorRecord(): Record<DiscFactor, number> {
  return { D: 0, I: 0, S: 0, C: 0 };
}

function buildGuardianSummary(
  guardianId: string,
  label: string,
  relation: string,
  counts: Record<DiscFactor, number>,
  validCounts: Record<DiscFactor, number>,
  contextsByFactor: Record<DiscFactor, string[]>
): GuardianFactorSummary {
  const factors = {} as Record<DiscFactor, FactorMetrics>;
  let totalRecognized = 0;
  let totalValidOpportunities = 0;

  for (const f of DISC_FACTORS) {
    const count = counts[f] || 0;
    const validTotal = validCounts[f] || 0;
    const percentage = validTotal > 0 ? Math.round((count / validTotal) * 100) : 0;
    factors[f] = { factor: f, count, validTotal, percentage };
    totalRecognized += count;
    totalValidOpportunities += validTotal;
  }

  const ordered = [...DISC_FACTORS].sort(
    (a, b) => factors[b].percentage - factors[a].percentage || factors[b].count - factors[a].count
  );
  const topFactors = ordered.filter((f) => factors[f].count > 0).slice(0, 2);
  const lowestFactors = [...ordered].reverse().slice(0, 2);

  const exampleContexts: Array<{ factor: DiscFactor; contextLabel: string }> = [];
  for (const f of topFactors) {
    const ctxList = contextsByFactor[f] || [];
    ctxList.slice(0, 3).forEach((contextLabel) => {
      exampleContexts.push({ factor: f, contextLabel });
    });
  }

  return {
    guardianId,
    label,
    relation,
    totalRecognized,
    totalValidOpportunities,
    factors,
    topFactors,
    lowestFactors,
    exampleContexts,
  };
}

function computeBlockDistribution(
  counts: Record<DiscFactor, number>,
  totalQuestions: number,
  naoLembroCount: number
): BlockDistributionSummary {
  const validCount = Object.values(counts).reduce((sum, v) => sum + v, 0);
  const percentages = makeEmptyFactorRecord();

  if (validCount > 0) {
    for (const f of DISC_FACTORS) {
      percentages[f] = Math.round((counts[f] / validCount) * 100);
    }
  }

  const sorted = [...DISC_FACTORS].sort(
    (a, b) => counts[b] - counts[a] || percentages[b] - percentages[a]
  );

  return {
    totalQuestions,
    validCount,
    naoLembroCount,
    counts,
    percentages,
    dominantFactor: validCount > 0 && counts[sorted[0]] > 0 ? sorted[0] : null,
    secondaryFactor: validCount > 0 && counts[sorted[1]] > 0 ? sorted[1] : null,
  };
}

export function processOrigemDisc(params: {
  participantId: string;
  participantName: string;
  participantEmail?: string;
  discSnapshot: RetrievedDiscSummary;
  customGuardians: CustomGuardian[];
  answers: OrigemDiscAnswers;
}): OrigemDiscResult {
  const {
    participantId,
    participantName,
    participantEmail,
    discSnapshot,
    customGuardians,
    answers,
  } = params;

  // ── 4.1 BLOCO A: REFERÊNCIAS FAMILIARES (EXCLUINDO "NÃO ME LEMBRO" DO DENOMINADOR) ──
  const paiCounts = makeEmptyFactorRecord();
  const maeCounts = makeEmptyFactorRecord();
  const ambosCounts = makeEmptyFactorRecord();
  const onlyPaiCounts = makeEmptyFactorRecord();
  const onlyMaeCounts = makeEmptyFactorRecord();
  const nenhumCounts = makeEmptyFactorRecord();
  const naoLembroCounts = makeEmptyFactorRecord();
  const otherOnlyCounts = makeEmptyFactorRecord();
  const validCounts = makeEmptyFactorRecord();

  const paiContexts: Record<DiscFactor, string[]> = { D: [], I: [], S: [], C: [] };
  const maeContexts: Record<DiscFactor, string[]> = { D: [], I: [], S: [], C: [] };

  const customCountsMap: Record<string, Record<DiscFactor, number>> = {};
  const customContextsMap: Record<string, Record<DiscFactor, string[]>> = {};
  for (const g of customGuardians) {
    customCountsMap[g.id] = makeEmptyFactorRecord();
    customContextsMap[g.id] = { D: [], I: [], S: [], C: [] };
  }

  for (const q of BLOCK_A_QUESTIONS) {
    const qAns = answers.blockA[q.id]?.byFactor || {};
    for (const alt of q.alternatives) {
      const f = alt.factor;
      const sel = qAns[f];
      const otherIds = (sel?.otherGuardianIds || []).filter((id) =>
        customGuardians.some((g) => g.id === id)
      );
      const rawPrimary = sel?.primary ?? 'nao_lembro';

      // Se marcou outro responsável explicitamente, não é ausência de lembrança
      const effectivePrimary =
        rawPrimary === 'nao_lembro' && otherIds.length > 0 ? 'nenhum' : rawPrimary;

      if (effectivePrimary === 'nao_lembro' && otherIds.length === 0) {
        naoLembroCounts[f] += 1;
        continue; // "Não me lembro" NÃO entra no denominador válido e NÃO é ausência
      }

      validCounts[f] += 1;

      if (effectivePrimary === 'pai') {
        paiCounts[f] += 1;
        onlyPaiCounts[f] += 1;
        paiContexts[f].push(q.context);
      } else if (effectivePrimary === 'mae') {
        maeCounts[f] += 1;
        onlyMaeCounts[f] += 1;
        maeContexts[f].push(q.context);
      } else if (effectivePrimary === 'ambos') {
        // Regra 4.1: "Ambos" alimenta os indicadores individuais de pai e mãe E registra compartilhado
        paiCounts[f] += 1;
        maeCounts[f] += 1;
        ambosCounts[f] += 1;
        paiContexts[f].push(`${q.context} (ambos)`);
        maeContexts[f].push(`${q.context} (ambos)`);
      } else if (otherIds.length > 0) {
        otherOnlyCounts[f] += 1;
      } else {
        nenhumCounts[f] += 1;
      }

      for (const ogId of otherIds) {
        if (customCountsMap[ogId]) {
          customCountsMap[ogId][f] += 1;
          customContextsMap[ogId][f].push(q.context);
        }
      }
    }
  }

  const paiSummary = buildGuardianSummary(
    'pai',
    'Pai',
    'Figura paterna',
    paiCounts,
    validCounts,
    paiContexts
  );
  const maeSummary = buildGuardianSummary(
    'mae',
    'Mãe',
    'Figura materna',
    maeCounts,
    validCounts,
    maeContexts
  );
  const otherGuardianSummaries = customGuardians.map((g) =>
    buildGuardianSummary(
      g.id,
      g.label,
      g.relation,
      customCountsMap[g.id] || makeEmptyFactorRecord(),
      validCounts,
      customContextsMap[g.id] || { D: [], I: [], S: [], C: [] }
    )
  );

  const sumRec = (r: Record<DiscFactor, number>) =>
    r.D + r.I + r.S + r.C;

  const sharedReferences: SharedReferenceSummary = {
    ambosCounts,
    onlyPaiCounts,
    onlyMaeCounts,
    nenhumCounts,
    naoLembroCounts,
    otherOnlyCounts,
    validCounts,
    totalAlternatives: BLOCK_A_QUESTIONS.length * 4,
    totalValidAlternatives: sumRec(validCounts),
    totalAmbos: sumRec(ambosCounts),
    totalOnlyPai: sumRec(onlyPaiCounts),
    totalOnlyMae: sumRec(onlyMaeCounts),
    totalNenhum: sumRec(nenhumCounts),
    totalNaoLembro: sumRec(naoLembroCounts),
  };

  // ── 4.2 BLOCO B: REAÇÕES HISTÓRICAS ──
  const blockBCounts = makeEmptyFactorRecord();
  let blockBNaoLembro = 0;
  for (const q of BLOCK_B_QUESTIONS) {
    const val = answers.blockB[q.id];
    if (!val || val === 'nao_lembro') {
      blockBNaoLembro += 1;
    } else {
      blockBCounts[val] += 1;
    }
  }
  const historicalReactions = computeBlockDistribution(
    blockBCounts,
    BLOCK_B_QUESTIONS.length,
    blockBNaoLembro
  );

  // ── 4.3 BLOCO C: COMPORTAMENTO ATUAL ──
  const blockCCounts = makeEmptyFactorRecord();
  for (const q of BLOCK_C_QUESTIONS) {
    const val = answers.blockC[q.id];
    if (val && DISC_FACTORS.includes(val)) {
      blockCCounts[val] += 1;
    }
  }
  const currentBehavior = computeBlockDistribution(
    blockCCounts,
    BLOCK_C_QUESTIONS.length,
    BLOCK_C_QUESTIONS.length - sumRec(blockCCounts)
  );

  // ── BLOCO D: PERCEPÇÃO CONSCIENTE (EVIDÊNCIA COMPLEMENTAR) ──
  const d01Selected = answers.blockD['D01']?.selectedOptionIds || [];
  const d02Selected = answers.blockD['D02']?.selectedOptionIds || [];
  const d03Selected = answers.blockD['D03']?.selectedOptionIds || [];
  const d04Selected = answers.blockD['D04']?.selectedOptionIds || [];

  const countFactorTags = (questionId: string, selectedIds: string[]): Record<DiscFactor, number> => {
    const res = makeEmptyFactorRecord();
    const q = BLOCK_D_QUESTIONS.find((item) => item.id === questionId);
    if (!q) return res;
    for (const opt of q.options) {
      if (!opt.isNeutral && selectedIds.includes(opt.id)) {
        opt.linkedFactors.forEach((f) => {
          res[f] += 1;
        });
      }
    }
    return res;
  };

  const d01FactorCounts = countFactorTags('D01', d01Selected);
  const d02OppositionCounts = countFactorTags('D02', d02Selected);
  const d03FactorCounts = countFactorTags('D03', d03Selected);
  const d04DiffCounts = countFactorTags('D04', d04Selected);

  const blockDCompletedCount = ['D01', 'D02', 'D03', 'D04'].filter(
    (id) => (answers.blockD[id]?.selectedOptionIds?.length || 0) > 0
  ).length;

  // ── SUFICIÊNCIA DE DADOS ──
  const blockAValidRatio =
    sharedReferences.totalAlternatives > 0
      ? sharedReferences.totalValidAlternatives / sharedReferences.totalAlternatives
      : 0;
  const blockBValidCount = historicalReactions.validCount;
  const blockCValidCount = currentBehavior.validCount;

  const warnings: string[] = [];
  if (blockAValidRatio < 0.45) {
    warnings.push(
      'Mais da metade dos itens sobre referências familiares foi marcada como "Não me lembro", limitando o alcance da comparação histórica.'
    );
  }
  if (blockBValidCount < 4) {
    warnings.push(
      'Poucas respostas válidas sobre reações na infância/adolescência (menos de 4 questões); conclusões históricas foram mantidas em estado de evidência insuficiente.'
    );
  }
  if (blockCValidCount < 5) {
    warnings.push('Bloco de comportamento atual incompleto.');
  }

  const hasSufficientHistory =
    blockAValidRatio >= 0.45 && blockBValidCount >= 4 && blockCValidCount >= 5;

  // ── 4.4 INDICADOR DE ESPELHAMENTO ──
  const byFactorConvergence: FactorConvergenceItem[] = DISC_FACTORS.map((f) => {
    const paiPct = paiSummary.factors[f].percentage;
    const maePct = maeSummary.factors[f].percentage;
    const validF = sharedReferences.validCounts[f] || 0;
    const ambosPct =
      validF > 0 ? Math.round((sharedReferences.ambosCounts[f] / validF) * 100) : 0;
    const otherMax = otherGuardianSummaries.reduce(
      (mx, g) => Math.max(mx, g.factors[f].percentage),
      0
    );
    const familyMaxPct = Math.max(paiPct, maePct, otherMax);

    let dominantSourceLabel = 'Sem referência expressiva';
    if (familyMaxPct >= 25) {
      if (ambosPct >= 25 || (paiPct >= 40 && maePct >= 40)) {
        dominantSourceLabel = 'Ambos (Pai e Mãe)';
      } else if (paiPct >= maePct && paiPct >= otherMax) {
        dominantSourceLabel = 'Pai';
      } else if (maePct >= paiPct && maePct >= otherMax) {
        dominantSourceLabel = 'Mãe';
      } else {
        const bestOther = [...otherGuardianSummaries].sort(
          (a, b) => b.factors[f].percentage - a.factors[f].percentage
        )[0];
        dominantSourceLabel = bestOther ? bestOther.label : 'Outro responsável';
      }
    }

    const blockBPct = historicalReactions.percentages[f] || 0;
    const blockCPct = currentBehavior.percentages[f] || 0;
    const discNatural = Math.round(discSnapshot.natural[f] ?? 0);
    const discAdapted = Math.round(discSnapshot.adapted[f] ?? 0);
    const currentComposite = Math.round(
      blockCPct * 0.55 + Math.max(discNatural, discAdapted) * 0.45
    );
    const consciousSupportCount = d01FactorCounts[f] + d03FactorCounts[f];

    // Exige convergência entre fontes distintas (nunca apenas correspondência isolada)
    const activeSources = [
      familyMaxPct >= 35,
      blockBPct >= 25,
      blockCPct >= 25 || discNatural >= 58,
      consciousSupportCount >= 1,
    ].filter(Boolean).length;

    const rawConv =
      familyMaxPct >= 25 && (blockCPct >= 20 || discNatural >= 50)
        ? Math.min(
            100,
            Math.round(
              familyMaxPct * 0.35 +
                currentComposite * 0.35 +
                blockBPct * 0.2 +
                Math.min(20, consciousSupportCount * 10)
            )
          )
        : Math.round(Math.min(30, (familyMaxPct + currentComposite) * 0.18));

    const isMirroringCandidate =
      validF >= 5 &&
      familyMaxPct >= 35 &&
      (blockCPct >= 25 || discNatural >= 56) &&
      activeSources >= 3;

    return {
      factor: f,
      familyMaxPct,
      paiPct,
      maePct,
      ambosPct,
      dominantSourceLabel,
      blockBPct,
      blockCPct,
      discNatural,
      discAdapted,
      consciousSupportCount,
      convergenceScore: rawConv,
      isMirroringCandidate,
    };
  });

  const mirroringCandidates = byFactorConvergence
    .filter((item) => item.isMirroringCandidate)
    .sort((a, b) => b.convergenceScore - a.convergenceScore);

  const avgTopConv =
    mirroringCandidates.length > 0
      ? Math.round(
          mirroringCandidates.reduce((s, x) => s + x.convergenceScore, 0) /
            mirroringCandidates.length
        )
      : Math.round(
          Math.max(...byFactorConvergence.map((x) => x.convergenceScore), 0) * 0.65
        );

  let mirroringLevel: EvidenceLevel = 'limitada';
  if (!hasSufficientHistory || blockDCompletedCount < 2) {
    mirroringLevel = 'insuficiente';
  } else if (
    mirroringCandidates.length >= 2 ||
    (mirroringCandidates.length === 1 &&
      mirroringCandidates[0].convergenceScore >= 68 &&
      mirroringCandidates[0].consciousSupportCount >= 1 &&
      mirroringCandidates[0].blockBPct >= 25)
  ) {
    mirroringLevel = 'elevada';
  } else if (
    mirroringCandidates.length >= 1 ||
    avgTopConv >= 45
  ) {
    mirroringLevel = 'moderada';
  } else {
    mirroringLevel = 'limitada';
  }

  // ── 4.5 INDICADOR DE CONTRARIEDADE (DIFERENCIANDO SIMPLES DIFERENÇA DE OPOSIÇÃO) ──
  const totalD02NonNeutral = d02Selected.filter((id) => id !== 'd02_nenhum').length;
  const totalD04NonNeutral = d04Selected.filter((id) => id !== 'd04_sem_diferenca').length;

  const byFactorOpposition: FactorOppositionItem[] = DISC_FACTORS.map((f) => {
    const paiPct = paiSummary.factors[f].percentage;
    const maePct = maeSummary.factors[f].percentage;
    const otherMax = otherGuardianSummaries.reduce(
      (mx, g) => Math.max(mx, g.factors[f].percentage),
      0
    );
    const familyMaxPct = Math.max(paiPct, maePct, otherMax);

    let dominantFamilySource = 'Referência não predominante';
    if (familyMaxPct >= 25) {
      if (paiPct >= 40 && maePct >= 40) dominantFamilySource = 'Ambos (Pai e Mãe)';
      else if (paiPct >= maePct && paiPct >= otherMax) dominantFamilySource = 'Pai';
      else if (maePct >= paiPct && maePct >= otherMax) dominantFamilySource = 'Mãe';
      else dominantFamilySource = 'Outro responsável';
    }

    const blockCPct = currentBehavior.percentages[f] || 0;
    const discNatural = Math.round(discSnapshot.natural[f] ?? 0);
    const discAdapted = Math.round(discSnapshot.adapted[f] ?? 0);
    const currentExpr = Math.round(blockCPct * 0.55 + discNatural * 0.45);

    // Quanto o fator observado na família é maior do que a expressão atual do participante
    const simpleDifferenceGap = Math.max(0, familyMaxPct - currentExpr);

    const consciousRejectionCount =
      d02OppositionCounts[f] + (totalD02NonNeutral > 0 && d04DiffCounts[f] > 0 ? 1 : 0);

    // Sinal histórico de tensão/contraponto no Bloco B (quando padrão da casa era alto em f e criança reagia em polo complementar/evitativo)
    const historicalReactionNonF = 100 - (historicalReactions.percentages[f] || 0);
    const historicalTensionCount =
      familyMaxPct >= 42 && (historicalReactions.percentages[f] || 0) <= 15 && historicalReactionNonF >= 75
        ? 1
        : 0;

    let classification: FactorOppositionItem['classification'] = 'sem_divergencia';
    let oppositionScore = 0;

    if (familyMaxPct >= 38 && (simpleDifferenceGap >= 20 || d02OppositionCounts[f] > 0)) {
      const hasConsciousOpposition =
        d02OppositionCounts[f] >= 1 ||
        (totalD02NonNeutral >= 1 && d04DiffCounts[f] >= 1 && simpleDifferenceGap >= 28);

      if (hasConsciousOpposition) {
        classification = 'oposicao_sustentada';
        oppositionScore = Math.min(
          100,
          Math.round(
            familyMaxPct * 0.35 +
              Math.min(35, simpleDifferenceGap * 0.6) +
              d02OppositionCounts[f] * 22 +
              (d04DiffCounts[f] > 0 ? 10 : 0) +
              historicalTensionCount * 10
          )
        );
      } else if (simpleDifferenceGap >= 24) {
        classification = 'diferenciacao_simples';
        oppositionScore = Math.min(45, Math.round(simpleDifferenceGap * 0.7));
      }
    } else if (d02OppositionCounts[f] >= 1 && totalD04NonNeutral >= 1) {
      // Caso o participante relate decisão consciente de não repetir o padrão mesmo sem gap alto em Block C
      classification = 'diferenciacao_simples';
      oppositionScore = 32;
    }

    return {
      factor: f,
      familyMaxPct,
      dominantFamilySource,
      blockCPct,
      discNatural,
      discAdapted,
      simpleDifferenceGap,
      consciousRejectionCount,
      historicalTensionCount,
      classification,
      oppositionScore,
    };
  });

  const sustainedOppositionFactors = byFactorOpposition
    .filter((o) => o.classification === 'oposicao_sustentada')
    .sort((a, b) => b.oppositionScore - a.oppositionScore)
    .map((o) => o.factor);

  const simpleDifferentiationFactors = byFactorOpposition
    .filter((o) => o.classification === 'diferenciacao_simples')
    .map((o) => o.factor);

  const maxOppositionScore = Math.max(
    ...byFactorOpposition.map((o) => o.oppositionScore),
    0
  );

  let oppositionLevel: EvidenceLevel = 'limitada';
  if (!hasSufficientHistory || blockDCompletedCount < 2) {
    oppositionLevel = 'insuficiente';
  } else if (
    (sustainedOppositionFactors.length >= 2 && maxOppositionScore >= 58) ||
    (sustainedOppositionFactors.length === 1 && maxOppositionScore >= 72 && totalD02NonNeutral >= 1)
  ) {
    oppositionLevel = 'elevada';
  } else if (
    sustainedOppositionFactors.length >= 1 ||
    maxOppositionScore >= 42
  ) {
    oppositionLevel = 'moderada';
  } else {
    oppositionLevel = 'limitada';
  }

  // ── 4.6 INDICADOR DE ADAPTAÇÃO (8 ESTRATÉGIAS FUNCIONAIS) ──
  const bAns = answers.blockB;
  const cAns = answers.blockC;
  const hasDTag = (id: string) =>
    d01Selected.includes(id) ||
    d02Selected.includes(id) ||
    d03Selected.includes(id) ||
    d04Selected.includes(id);

  const histD = historicalReactions.percentages.D;
  const histI = historicalReactions.percentages.I;
  const histS = historicalReactions.percentages.S;
  const histC = historicalReactions.percentages.C;

  const curD = currentBehavior.percentages.D;
  const curI = currentBehavior.percentages.I;
  const curS = currentBehavior.percentages.S;
  const curC = currentBehavior.percentages.C;

  const adaptiveEffortDelta = Math.round(
    (Math.abs(discSnapshot.adapted.D - discSnapshot.natural.D) +
      Math.abs(discSnapshot.adapted.I - discSnapshot.natural.I) +
      Math.abs(discSnapshot.adapted.S - discSnapshot.natural.S) +
      Math.abs(discSnapshot.adapted.C - discSnapshot.natural.C)) /
      4
  );

  const buildStrategy = (
    id: string,
    label: string,
    description: string,
    histRaw: number,
    curRaw: number,
    candidateFactors: DiscFactor[],
    noteWhenActive: string
  ): AdaptationStrategyScore => {
    const historicalIntensity = Math.min(100, Math.max(0, Math.round(histRaw)));
    const currentIntensity = Math.min(100, Math.max(0, Math.round(curRaw)));

    let temporalStatus: AdaptationStrategyScore['temporalStatus'] = 'nao_evidenciada';
    if (historicalIntensity >= 40 && currentIntensity >= 40) temporalStatus = 'persistente';
    else if (historicalIntensity >= 40 && currentIntensity < 40) temporalStatus = 'historica';
    else if (currentIntensity >= 40 && historicalIntensity < 40) temporalStatus = 'atual';
    else if (historicalIntensity >= 28 || currentIntensity >= 28) temporalStatus = 'atual';

    // Só associa fator DISC quando sustentado nas respostas (>25% em Bloco B/C)
    const relatedFactors = candidateFactors.filter(
      (cf) =>
        historicalReactions.percentages[cf] >= 25 ||
        currentBehavior.percentages[cf] >= 25 ||
        discSnapshot.adapted[cf] >= 60
    );

    return {
      id,
      label,
      description,
      historicalIntensity,
      currentIntensity,
      temporalStatus,
      evidenceNote:
        temporalStatus === 'nao_evidenciada'
          ? 'Sem indicação expressiva desta estratégia nas respostas atuais.'
          : noteWhenActive,
      relatedFactors,
    };
  };

  const strategies: AdaptationStrategyScore[] = [
    buildStrategy(
      'assumir_responsabilidades',
      'Assumir responsabilidades',
      'Tomar a frente ou cumprir obrigações com seriedade como recurso para lidar com demandas do ambiente.',
      (bAns['B03'] === 'D' || bAns['B03'] === 'C' ? 35 : 0) +
        (bAns['B05'] === 'D' || bAns['B05'] === 'C' ? 25 : 0) +
        (hasDTag('d01_iniciativa') || hasDTag('d03_criterio') ? 20 : 0) +
        Math.round((histD + histC) * 0.25),
      (cAns['C02'] === 'D' || cAns['C06'] === 'D' ? 30 : 0) +
        (hasDTag('d01_iniciativa') || hasDTag('d03_criterio') ? 20 : 0) +
        Math.round((curD + curC) * 0.45),
      ['D', 'C'],
      'Recurso funcional orientado à entrega e confiabilidade diante de expectativas.'
    ),
    buildStrategy(
      'evitar_conflitos',
      'Evitar conflitos',
      'Preservar a harmonia, ceder ou mediar tensões para reduzir desgaste relacional.',
      (bAns['B01'] === 'S' ? 25 : 0) +
        (bAns['B02'] === 'S' ? 30 : 0) +
        (bAns['B08'] === 'S' ? 25 : 0) +
        Math.round(histS * 0.25),
      (cAns['C05'] === 'S' ? 35 : 0) +
        (cAns['C04'] === 'S' ? 25 : 0) +
        (hasDTag('d04_equilibrio_calma') ? 20 : 0) +
        Math.round(curS * 0.35),
      ['S'],
      'Estratégia diplomática útil para pacificar ambientes e sustentar convivência saudável.'
    ),
    buildStrategy(
      'buscar_reconhecimento',
      'Buscar reconhecimento',
      'Engajar-se, destacar contribuições ou cuidar da aprovação no grupo familiar e social.',
      (bAns['B03'] === 'I' ? 35 : bAns['B03'] ? 15 : 0) +
        (bAns['B04'] === 'I' ? 25 : 0) +
        (hasDTag('d03_entusiasmo') ? 20 : 0) +
        Math.round(histI * 0.25),
      (cAns['C03'] === 'I' ? 30 : 0) +
        (cAns['C06'] === 'I' ? 25 : 0) +
        (hasDTag('d03_entusiasmo') ? 15 : 0) +
        Math.round(curI * 0.4),
      ['I'],
      'Movimento voltado ao vínculo, visibilidade construtiva e troca positiva com pessoas.'
    ),
    buildStrategy(
      'manter_controle',
      'Manter controle',
      'Estruturar métodos, prever variáveis ou assumir direção para reduzir imprevisibilidade.',
      (bAns['B04'] === 'C' || bAns['B05'] === 'C' ? 30 : 0) +
        (bAns['B08'] === 'C' || bAns['B07'] === 'D' ? 25 : 0) +
        Math.round((histC + histD) * 0.3),
      (cAns['C07'] === 'C' || cAns['C02'] === 'C' ? 35 : 0) +
        (cAns['C01'] === 'D' ? 20 : 0) +
        (hasDTag('d01_organizacao') || hasDTag('d03_coragem') ? 20 : 0) +
        Math.round((curC + curD) * 0.35),
      ['C', 'D'],
      'Estratégia organizadora que fortalece clareza, qualidade e senso de preparo.'
    ),
    buildStrategy(
      'adaptar_comunicacao',
      'Adaptar a comunicação',
      'Modular o tom, negociar ou ajustar a forma de falar conforme o perfil de cada interlocutor.',
      (bAns['B01'] === 'I' || bAns['B02'] === 'I' ? 30 : 0) +
        (bAns['B08'] === 'I' ? 25 : 0) +
        Math.round(histI * 0.3),
      (cAns['C03'] === 'I' || cAns['C03'] === 'S' ? 25 : 0) +
        (cAns['C05'] === 'I' ? 25 : 0) +
        (hasDTag('d01_comunicacao') || hasDTag('d04_expressividade') ? 25 : 0) +
        Math.round((curI + curS) * 0.25),
      ['I', 'S'],
      'Flexibilidade comunicativa que facilita acordos e pontes entre estilos distintos.'
    ),
    buildStrategy(
      'priorizar_seguranca',
      'Priorizar segurança e estabilidade',
      'Preferir previsibilidade, cautela e passos consistentes antes de se expor a riscos.',
      (bAns['B06'] === 'S' || bAns['B06'] === 'C' ? 30 : 0) +
        (bAns['B07'] === 'S' || bAns['B07'] === 'C' ? 30 : 0) +
        Math.round((histS + histC) * 0.25),
      (cAns['C08'] === 'S' || cAns['C08'] === 'C' ? 35 : 0) +
        (cAns['C01'] === 'S' || cAns['C01'] === 'C' ? 25 : 0) +
        (hasDTag('d03_lealdade') || hasDTag('d04_estrutura_planejamento') ? 20 : 0) +
        Math.round((curS + curC) * 0.25),
      ['S', 'C'],
      'Base de prudência e consistência que protege decisões de longo prazo.'
    ),
    buildStrategy(
      'desenvolver_autonomia',
      'Desenvolver autonomia',
      'Construir independência prática e capacidade de decidir por conta própria.',
      (bAns['B01'] === 'D' || bAns['B06'] === 'D' ? 30 : 0) +
        (bAns['B08'] === 'D' ? 30 : 0) +
        Math.round(histD * 0.3),
      (cAns['C01'] === 'D' || cAns['C04'] === 'D' ? 30 : 0) +
        (hasDTag('d01_autonomia') || hasDTag('d04_autonomia_decisao') ? 30 : 0) +
        Math.round(curD * 0.35),
      ['D'],
      'Autonomia amadurecida para sustentar escolhas próprias com responsabilidade.'
    ),
    buildStrategy(
      'evitar_repetir_experiencias',
      'Evitar repetir determinadas experiências',
      'Estabelecer limites conscientes para não reproduzir padrões percebidos como excessivos ou desgastantes.',
      (totalD02NonNeutral > 0 ? 35 : 0) +
        (sustainedOppositionFactors.length > 0 ? 25 : 0) +
        (bAns['B04'] === 'D' || bAns['B04'] === 'S' ? 15 : 0),
      Math.min(
        100,
        totalD02NonNeutral * 22 +
          totalD04NonNeutral * 15 +
          sustainedOppositionFactors.length * 18
      ),
      sustainedOppositionFactors,
      'Diferenciação reflexiva que transforma desconfortos passados em novos critérios de escolha.'
    ),
  ];

  const sortedStrategies = [...strategies].sort(
    (a, b) =>
      Math.max(b.historicalIntensity, b.currentIntensity) -
      Math.max(a.historicalIntensity, a.currentIntensity)
  );
  const topActiveStrategies = sortedStrategies
    .filter((s) => s.temporalStatus !== 'nao_evidenciada')
    .slice(0, 3);

  const adaptExploreScore =
    topActiveStrategies.length > 0
      ? Math.round(
          topActiveStrategies.reduce(
            (sum, s) => sum + Math.max(s.historicalIntensity, s.currentIntensity),
            0
          ) / topActiveStrategies.length
        )
      : 0;

  let adaptationLevel: EvidenceLevel = 'limitada';
  if (blockBValidCount < 4 || blockCValidCount < 5) {
    adaptationLevel = 'insuficiente';
  } else if (
    topActiveStrategies.length >= 2 &&
    (adaptExploreScore >= 60 || adaptiveEffortDelta >= 12)
  ) {
    adaptationLevel = 'elevada';
  } else if (topActiveStrategies.length >= 1 && adaptExploreScore >= 42) {
    adaptationLevel = 'moderada';
  } else {
    adaptationLevel = 'limitada';
  }

  // ── LENTES COMPLEMENTARES: INFLUÊNCIA COMBINADA E DIFERENCIAÇÃO INDIVIDUAL ──
  const sharedFactors = DISC_FACTORS.filter(
    (f) =>
      sharedReferences.validCounts[f] > 0 &&
      Math.round((sharedReferences.ambosCounts[f] / sharedReferences.validCounts[f]) * 100) >= 25
  );
  const complementaryPairs: string[] = [];
  if (paiSummary.topFactors[0] && maeSummary.topFactors[0]) {
    if (paiSummary.topFactors[0] !== maeSummary.topFactors[0]) {
      complementaryPairs.push(
        `${DISC_FACTOR_META[paiSummary.topFactors[0]].name} (mais citada no Pai) + ${DISC_FACTOR_META[maeSummary.topFactors[0]].name} (mais citada na Mãe)`
      );
    }
  }
  const combinedInfluenceLevel: EvidenceLevel =
    !hasSufficientHistory
      ? 'insuficiente'
      : sharedFactors.length >= 2 || (sharedFactors.length >= 1 && complementaryPairs.length > 0)
      ? 'elevada'
      : sharedFactors.length === 1 || complementaryPairs.length > 0
      ? 'moderada'
      : 'limitada';

  const autonomousFactors = DISC_FACTORS.filter((f) => {
    const conv = byFactorConvergence.find((c) => c.factor === f);
    const opp = byFactorOpposition.find((o) => o.factor === f);
    const highToday = (currentBehavior.percentages[f] >= 30 || discSnapshot.natural[f] >= 60);
    const lowFamily = (conv?.familyMaxPct ?? 0) < 30;
    const notOpposition = opp?.classification !== 'oposicao_sustentada';
    return highToday && lowFamily && notOpposition;
  });

  const diffIndividualLevel: EvidenceLevel =
    blockCValidCount < 5 || blockAValidRatio < 0.45
      ? 'insuficiente'
      : autonomousFactors.length >= 2 || simpleDifferentiationFactors.length >= 2
      ? 'elevada'
      : autonomousFactors.length === 1 || simpleDifferentiationFactors.length === 1 || totalD04NonNeutral >= 1
      ? 'moderada'
      : 'limitada';

  // ── TEXTOS DINÂMICOS (SEC 1 A SEC 10) SEM CAUSALIDADE DETERMINÍSTICA ──
  const texts = buildDynamicTexts({
    participantName,
    discSnapshot,
    customGuardians,
    paiSummary,
    maeSummary,
    otherGuardianSummaries,
    sharedReferences,
    historicalReactions,
    currentBehavior,
    mirroringLevel,
    byFactorConvergence,
    mirroringCandidates,
    oppositionLevel,
    byFactorOpposition,
    sustainedOppositionFactors,
    simpleDifferentiationFactors,
    adaptationLevel,
    strategies: sortedStrategies,
    autonomousFactors,
    sharedFactors,
    complementaryPairs,
    hasSufficientHistory,
    d02Selected,
    d04Selected,
  });

  return {
    id: `rec_origem_disc_${Date.now()}`,
    instrumentVersion: '1.0.0',
    participantId,
    participantName,
    participantEmail,
    completedAt: new Date().toISOString(),
    periodAnalyzed: 'Infância e adolescência (até os 18 anos)',
    discSnapshot,
    customGuardians,
    answers,
    paiSummary,
    maeSummary,
    otherGuardianSummaries,
    sharedReferences,
    historicalReactions,
    currentBehavior,
    espelhamento: {
      level: mirroringLevel,
      exploratoryScore: mirroringLevel === 'insuficiente' ? 0 : avgTopConv,
      summary: texts.sec6MirroringNarrative,
      highlights: mirroringCandidates.map(
        (c) =>
          `${DISC_FACTOR_META[c.factor].name} (${c.factor}): referência familiar (${c.dominantSourceLabel}: ${c.familyMaxPct}%) alinhada ao padrão atual (${c.blockCPct}% no Bloco C · Natural ${c.discNatural}%).`
      ),
      details: {
        byFactor: byFactorConvergence,
        matchedFactors: mirroringCandidates.map((c) => c.factor),
      },
    },
    contrariedade: {
      level: oppositionLevel,
      exploratoryScore: oppositionLevel === 'insuficiente' ? 0 : maxOppositionScore,
      summary: texts.sec7OppositionNarrative,
      highlights: byFactorOpposition
        .filter((o) => o.classification !== 'sem_divergencia')
        .map((o) =>
          o.classification === 'oposicao_sustentada'
            ? `${DISC_FACTOR_META[o.factor].name} (${o.factor}): indícios de oposição consciente em relação a comportamento frequente em ${o.dominantFamilySource} (${o.familyMaxPct}%).`
            : `${DISC_FACTOR_META[o.factor].name} (${o.factor}): diferença comportamental simples sem relato de rejeição consciente.`
        ),
      details: {
        byFactor: byFactorOpposition,
        sustainedOppositionFactors,
        simpleDifferentiationFactors,
      },
    },
    adaptacao: {
      level: adaptationLevel,
      exploratoryScore: adaptationLevel === 'insuficiente' ? 0 : adaptExploreScore,
      summary: texts.sec8AdaptationNarrative,
      highlights: topActiveStrategies.map(
        (s) => `${s.label} (Histórico ${s.historicalIntensity}% → Atual ${s.currentIntensity}%)`
      ),
      details: {
        strategies: sortedStrategies,
        primaryStrategies: topActiveStrategies.map((s) => s.label),
        discAdaptiveEffortDelta: adaptiveEffortDelta,
      },
    },
    influenciaCombinada: {
      level: combinedInfluenceLevel,
      summary:
        sharedFactors.length > 0
          ? `Foram identificadas convergências conjuntas nos fatores ${sharedFactors
              .map((f) => `${DISC_FACTOR_META[f].name} (${f})`)
              .join(' e ')}, sugerindo pontos de sintonia entre os responsáveis.`
          : complementaryPairs.length > 0
          ? `Suas respostas sugerem complementaridade entre estilos distintos observados no ambiente familiar (${complementaryPairs.join('; ')}).`
          : 'Não foram encontradas evidências expressivas de sobreposição simultânea entre os responsáveis nas respostas válidas.',
      sharedFactors,
      complementaryPairs,
    },
    diferenciacaoIndividual: {
      level: diffIndividualLevel,
      summary:
        autonomousFactors.length > 0
          ? `Os resultados sugerem traços autorais atuais em ${autonomousFactors
              .map((f) => `${DISC_FACTOR_META[f].name} (${f})`)
              .join(' e ')} sem correspondência direta forte com as referências familiares investigadas, indicando desenvolvimento próprio ao longo da sua trajetória.`
          : 'Suas características atuais dialogam de forma próxima com as experiências familiares ou com escolhas adaptativas construídas na formação.',
      autonomousFactors,
    },
    texts,
    sufficiency: {
      blockAValidRatio,
      blockBValidCount,
      blockCValidCount,
      blockDCompletedCount,
      hasSufficientHistory,
      warnings,
    },
  };
}

function buildDynamicTexts(ctx: {
  participantName: string;
  discSnapshot: RetrievedDiscSummary;
  customGuardians: CustomGuardian[];
  paiSummary: GuardianFactorSummary;
  maeSummary: GuardianFactorSummary;
  otherGuardianSummaries: GuardianFactorSummary[];
  sharedReferences: SharedReferenceSummary;
  historicalReactions: BlockDistributionSummary;
  currentBehavior: BlockDistributionSummary;
  mirroringLevel: EvidenceLevel;
  byFactorConvergence: FactorConvergenceItem[];
  mirroringCandidates: FactorConvergenceItem[];
  oppositionLevel: EvidenceLevel;
  byFactorOpposition: FactorOppositionItem[];
  sustainedOppositionFactors: DiscFactor[];
  simpleDifferentiationFactors: DiscFactor[];
  adaptationLevel: EvidenceLevel;
  strategies: AdaptationStrategyScore[];
  autonomousFactors: DiscFactor[];
  sharedFactors: DiscFactor[];
  complementaryPairs: string[];
  hasSufficientHistory: boolean;
  d02Selected: string[];
  d04Selected: string[];
}): OrigemDiscDynamicTexts {
  const {
    discSnapshot,
    paiSummary,
    maeSummary,
    otherGuardianSummaries,
    sharedReferences,
    historicalReactions,
    currentBehavior,
    mirroringLevel,
    mirroringCandidates,
    oppositionLevel,
    sustainedOppositionFactors,
    simpleDifferentiationFactors,
    adaptationLevel,
    strategies,
    autonomousFactors,
    hasSufficientHistory,
  } = ctx;

  const topPai = paiSummary.topFactors[0];
  const topMae = maeSummary.topFactors[0];
  const lowPai = paiSummary.lowestFactors[0];
  const lowMae = maeSummary.lowestFactors[0];

  const sec1IntroNote = `Esta análise utiliza como referência externa seu perfil DISC original (${discSnapshot.blendKey} — ${DISC_FACTOR_META[discSnapshot.primaryStyle].name}), concluído em ${new Date(
    discSnapshot.completedAt
  ).toLocaleDateString(
    'pt-BR'
  )}, mantendo todos os seus escores originais preservados.`;

  let sec2ComparativeAnalysis = '';
  if (sharedReferences.totalValidAlternatives < 16) {
    sec2ComparativeAnalysis =
      'Não foram encontradas evidências suficientes para comparar amplamente as referências familiares, pois grande parte dos itens recebeu indicação de ausência de lembrança.';
  } else if (topPai && topMae) {
    const sameTop = topPai === topMae;
    sec2ComparativeAnalysis = sameTop
      ? `Suas respostas indicam que comportamentos ligados à ${DISC_FACTOR_META[topPai].name} (${DISC_FACTOR_META[topPai].shortDesc}) foram frequentemente percebidos tanto na figura paterna (${paiSummary.factors[topPai].percentage}%) quanto na materna (${maeSummary.factors[topPai].percentage}%). Foram registrados ${sharedReferences.totalAmbos} reconhecimentos compartilhados ("Ambos") ao longo das situações avaliadas.`
      : `Nas respostas válidas, comportamentos ligados à ${DISC_FACTOR_META[topPai].name} (${DISC_FACTOR_META[topPai].shortDesc}) apareceram com maior frequência na referência paterna (${paiSummary.factors[topPai].percentage}%), enquanto condutas ligadas à ${DISC_FACTOR_META[topMae].name} (${DISC_FACTOR_META[topMae].shortDesc}) foram mais associadas à referência materna (${maeSummary.factors[topMae].percentage}%). Também foram registrados ${sharedReferences.totalAmbos} comportamentos reconhecidos em ambos.`;
  } else {
    sec2ComparativeAnalysis =
      'Os registros indicam percepção pontual de comportamentos distribuídos entre os responsáveis, sem concentração marcada em um único estilo de ação.';
  }

  const formatGuardianText = (
    g: GuardianFactorSummary,
    rolePhrase: string
  ): string => {
    if (g.totalRecognized === 0) {
      return `Não foram identificadas lembranças comportamentais recorrentes associadas ${rolePhrase} nas situações válidas deste questionário.`;
    }
    const top = g.topFactors[0];
    const second = g.topFactors[1];
    const low = g.lowestFactors[0];
    const ctxSamples = g.exampleContexts
      .slice(0, 3)
      .map((c) => c.contextLabel.toLowerCase())
      .join(', ');

    return `Para ${rolePhrase}, os comportamentos mais observados envolveram ${
      DISC_FACTOR_META[top].shortDesc
    } (${g.factors[top].percentage}% das situações válidas)${
      second
        ? ` e, em seguida, ${DISC_FACTOR_META[second].shortDesc} (${g.factors[second].percentage}%)`
        : ''
    }. Já atitudes ligadas a ${
      DISC_FACTOR_META[low].shortDesc
    } apareceram com menor frequência (${g.factors[low].percentage}%).${
      ctxSamples ? ` Esses padrões foram lembrados sobretudo em contextos de ${ctxSamples}.` : ''
    }`;
  };

  const sec3PaiAnalysis = formatGuardianText(paiSummary, 'ao seu pai');
  const sec3MaeAnalysis = formatGuardianText(maeSummary, 'à sua mãe');
  const sec3SharedAnalysis =
    sharedReferences.totalAmbos > 0
      ? `Há sinais de sintonia em ${sharedReferences.totalAmbos} registros marcados como "Ambos"${
          ctx.sharedFactors.length > 0
            ? `, especialmente em atitudes ligadas à ${ctx.sharedFactors
                .map((f) => DISC_FACTOR_META[f].name)
                .join(' e ')}`
            : ''
        }. Essa convergência representa comportamentos observados nos dois responsáveis em momentos cotidianos, sem sugerir que ambos tivessem personalidades idênticas.`
      : 'Poucos ou nenhum comportamento foi marcado como compartilhado por ambos simultaneamente, sugerindo papéis ou formas de agir mais distintos no convívio diário.';

  const sec3OthersAnalysis =
    otherGuardianSummaries.length > 0
      ? otherGuardianSummaries
          .map((og) => formatGuardianText(og, `${og.label} (${og.relation})`))
          .join(' ')
      : null;

  const domB = historicalReactions.dominantFactor;
  const secB = historicalReactions.secondaryFactor;
  const sec4HistoricalAnalysis =
    historicalReactions.validCount < 4 || !domB
      ? 'Não foram encontradas evidências suficientes nas respostas de infância e adolescência devido ao número reduzido de itens lembrados. Recomenda-se ler esta etapa apenas como apontamento preliminar.'
      : `Os resultados sugerem que, durante a infância e a adolescência, você recorria com mais frequência a reações orientadas à ${
          DISC_FACTOR_META[domB].name
        } (${historicalReactions.percentages[domB]}% — ${
          DISC_FACTOR_META[domB].behavioralVerb
        })${
          secB
            ? `, alternando com respostas de ${DISC_FACTOR_META[secB].name} (${historicalReactions.percentages[secB]}%)`
            : ''
        }. Essas reações refletem formas possíveis de lidar com regras, críticas e conflitos da época, não definindo obrigatoriamente quem você é hoje.`;

  const domC = currentBehavior.dominantFactor;
  const discNatTop = (['D', 'I', 'S', 'C'] as DiscFactor[]).sort(
    (a, b) => discSnapshot.natural[b] - discSnapshot.natural[a]
  )[0];
  const discAdpTop = (['D', 'I', 'S', 'C'] as DiscFactor[]).sort(
    (a, b) => discSnapshot.adapted[b] - discSnapshot.adapted[a]
  )[0];

  const sec5CurrentVsDiscAnalysis = domC
    ? `No Bloco C, suas respostas atuais apontam predominância prática em ${
        DISC_FACTOR_META[domC].name
      } (${currentBehavior.percentages[domC]}%). Em comparação com seu DISC original — cujo perfil Natural destaca ${
        DISC_FACTOR_META[discNatTop].name
      } (${discSnapshot.natural[discNatTop]}%) e o Adaptado evidencia ${
        DISC_FACTOR_META[discAdpTop].name
      } (${discSnapshot.adapted[discAdpTop]}%) — ${
        domC === discNatTop || domC === discAdpTop
          ? 'observa-se coerência geral entre o autorrelato cotidiano e os indicadores do seu DISC oficial'
          : 'percebem-se nuances situacionais entre o contexto pessoal relatado aqui e a modulação capturada no DISC oficial'
      }. Ressalta-se que o ORIGEM DISC não altera nem substitui seu resultado DISC original.`
    : 'Não há respostas suficientes no bloco atual para comparação com o DISC.';

  let sec6MirroringNarrative = '';
  if (mirroringLevel === 'insuficiente') {
    sec6MirroringNarrative =
      'Não foram encontradas evidências suficientes para avaliar o espelhamento comportamental com segurança, pois faltam registros válidos sobre o ambiente familiar ou sobre suas reações na formação.';
  } else if (mirroringLevel === 'elevada') {
    const descList = mirroringCandidates
      .map(
        (m) =>
          `${DISC_FACTOR_META[m.factor].name} (observada em ${m.dominantSourceLabel})`
      )
      .join(' e ');
    sec6MirroringNarrative = `Os resultados sugerem sinais consistentes de espelhamento comportamental envolvendo ${descList}. Características presentes no seu modo atual de agir também foram frequentemente reconhecidas no ambiente familiar e nas suas reações durante a formação. Isso indica possível incorporação por observação, mantendo sua liberdade de escolha e aprimoramento pessoal.`;
  } else if (mirroringLevel === 'moderada') {
    const first = mirroringCandidates[0];
    sec6MirroringNarrative = first
      ? `Foram identificadas possíveis correspondências moderadas em ${
          DISC_FACTOR_META[first.factor].name
        } (${first.dominantSourceLabel}: ${first.familyMaxPct}%), sugerindo que parte das referências observadas pode ter sido assimilada seletivamente junto com outras experiências.`
      : 'Suas respostas indicam sinais parciais de semelhança entre comportamentos observados nos responsáveis e hábitos atuais, sem configurar reprodução ampla.';
  } else {
    sec6MirroringNarrative =
      'Foram encontradas apenas evidências limitadas de espelhamento direto nas respostas válidas, sugerindo que sua maneira atual de agir se construiu com baixa dependência de reprodução automática dos padrões familiares investigados.';
  }

  let sec7OppositionNarrative = '';
  if (oppositionLevel === 'insuficiente') {
    sec7OppositionNarrative =
      'Não foram encontradas evidências suficientes para diferenciar com segurança sinais de contrariedade consciente de eventuais variações naturais de estilo.';
  } else if (oppositionLevel === 'elevada' || oppositionLevel === 'moderada') {
    const oppLabels = sustainedOppositionFactors
      .map((f) => DISC_FACTOR_META[f].name)
      .join(' e ');
    sec7OppositionNarrative = `Há sinais de contrariedade comportamental (${
      oppositionLevel === 'elevada' ? 'evidência elevada' : 'evidência moderada'
    })${
      oppLabels ? ` associados especialmente a condutas ligadas à ${oppLabels}` : ''
    }. Suas respostas indicam escolhas conscientes de não repetir determinados padrões percebidos como desconfortáveis ou excessivos na formação, construindo respostas diferentes para conduzir decisões e relações.`;
  } else if (simpleDifferentiationFactors.length > 0) {
    sec7OppositionNarrative = `Embora existam diferenças entre seu perfil atual e certos padrões observados em casa (${simpleDifferentiationFactors
      .map((f) => DISC_FACTOR_META[f].name)
      .join(
        ', '
      )}), não há indícios consistentes de oposição reativa consciente. Trata-se provavelmente de diferenciação individual natural ao longo da vida adulta.`;
  } else {
    sec7OppositionNarrative =
      'As respostas sugerem evidência limitada de contrariedade comportamental, sem sinais marcantes de ruptura ou rejeição sistemática aos padrões familiares investigados.';
  }

  const topStrats = strategies.filter((s) => s.temporalStatus !== 'nao_evidenciada').slice(0, 3);
  const sec8AdaptationNarrative =
    adaptationLevel === 'insuficiente' || topStrats.length === 0
      ? 'Não foram encontradas evidências suficientes para mapear estratégias adaptativas específicas com base nas respostas atuais e históricas.'
      : `Os resultados sugerem que você desenvolveu estratégias funcionais para lidar com as demandas do ambiente familiar e transições da vida, destacando-se: ${topStrats
          .map((s) => `${s.label} (${s.temporalStatus === 'persistente' ? 'presente desde a formação até hoje' : s.temporalStatus === 'historica' ? 'mais marcante na formação' : 'fortalecida na fase atual'})`)
          .join('; ')}. Essas estratégias representam recursos de proteção e ajuste construídos na sua trajetória.`;

  const sec9IntegratedSynthesis = !hasSufficientHistory
    ? 'A síntese integrada entre passado familiar e comportamento atual permanece parcial devido à quantidade limitada de lembranças válidas. Ainda assim, os dados atuais e seu DISC oferecem uma base sólida para refletir sobre suas escolhas presentes.'
    : `Espelhamento (${EVIDENCE_LEVEL_META[mirroringLevel].label.toLowerCase()}) e contrariedade (${EVIDENCE_LEVEL_META[oppositionLevel].label.toLowerCase()}) coexistem na leitura da sua trajetória. Os resultados sugerem que sua identidade comportamental hoje — expressa no DISC ${discSnapshot.blendKey} — combina possíveis referências assimiladas, diferenciações pessoais${
        autonomousFactors.length > 0
          ? ` (com traços autorais em ${autonomousFactors
              .map((f) => DISC_FACTOR_META[f].name)
              .join(' e ')})`
          : ''
      } e estratégias adaptativas funcionais (${EVIDENCE_LEVEL_META[adaptationLevel].label.toLowerCase()}).`;

  const sec10WhatObserved =
    topPai || topMae
      ? `No convívio familiar até os 18 anos, você observou com mais clareza ${
          topPai ? `${DISC_FACTOR_META[topPai].shortDesc} na figura paterna` : 'referências pontuais no pai'
        }${
          topMae ? ` e ${DISC_FACTOR_META[topMae].shortDesc} na figura materna` : ''
        }${sharedReferences.totalAmbos > 0 ? `, além de ${sharedReferences.totalAmbos} comportamentos percebidos em ambos` : ''}.`
      : 'Você relatou lembranças seletivas ou discretas sobre os comportamentos predominantes em casa durante a infância e adolescência.';

  const sec10WhatDeveloped =
    domB && topStrats.length > 0
      ? `Para responder às regras, pressões e afetos daquele ambiente, suas reações mais recorrentes alinharam-se à ${DISC_FACTOR_META[domB].name}, apoiadas por estratégias como ${topStrats
          .slice(0, 2)
          .map((s) => s.label.toLowerCase())
          .join(' e ')}.`
      : 'Durante sua formação, você estruturou respostas próprias diante dos desafios familiares dentro do que o contexto permitia naquele momento.';

  const sec10WhatAppearsToday = `Hoje, seu comportamento relatado destaca ${
    domC ? DISC_FACTOR_META[domC].name : DISC_FACTOR_META[discSnapshot.primaryStyle].name
  } em diálogo com seu DISC original (${discSnapshot.blendKey} — Natural em ${
    DISC_FACTOR_META[discNatTop].name
  } e Adaptado em ${DISC_FACTOR_META[discAdpTop].name}), revelando uma composição única entre o que foi observado, o que foi adaptado e o que você escolheu cultivar.`;

  const reflectiveQuestions: string[] = [
    mirroringCandidates[0]
      ? `Quando você manifesta comportamentos ligados à ${DISC_FACTOR_META[mirroringCandidates[0].factor].name} hoje, o que percebe ser uma escolha consciente sua e o que lembra o exemplo de ${mirroringCandidates[0].dominantSourceLabel}?`
      : 'Quais comportamentos você reconhece em si mesmo que também estavam presentes em seus responsáveis?',
    sustainedOppositionFactors[0]
      ? `Ao evitar padrões associados à ${DISC_FACTOR_META[sustainedOppositionFactors[0]].name}, de que forma essa decisão protege seus relacionamentos hoje — e há momentos em que dosar esse extremo poderia trazer mais leveza?`
      : 'Existe algum comportamento que você decidiu conscientemente não repetir?',
    'Quais características familiares você deseja preservar?',
    topStrats[0]
      ? `A estratégia de "${topStrats[0].label}" foi útil na sua história; em que situações atuais ela ainda funciona bem e quando vale substituí-la por novas respostas?`
      : 'Quais padrões deseja transformar?',
    'O que hoje representa uma escolha sua, e não apenas uma referência aprendida?',
  ];

  return {
    sec1IntroNote,
    sec2ComparativeAnalysis,
    sec3PaiAnalysis,
    sec3MaeAnalysis,
    sec3SharedAnalysis,
    sec3OthersAnalysis,
    sec4HistoricalAnalysis,
    sec5CurrentVsDiscAnalysis,
    sec6MirroringNarrative,
    sec7OppositionNarrative,
    sec8AdaptationNarrative,
    sec9IntegratedSynthesis,
    sec10WhatObserved,
    sec10WhatDeveloped,
    sec10WhatAppearsToday,
    sec10ReflectiveQuestions: reflectiveQuestions,
  };
}
