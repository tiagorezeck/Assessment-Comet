import type {
  BandDefinition,
  ComputedDimensionScore,
  ComputedViaVirtueSummary,
  InstrumentCatalogEntry,
  QuestionDefinition,
} from '../types/bonus';
import {
  STRENGTH_TO_VIRTUE_MAP,
  computeViaVirtueSummaries,
} from '../data/viaVirtues';
import { MBTI40_QUESTIONS } from '../data/mbti40Data';
import { evaluateDonsEspirituais } from './donsEspirituaisScoring';

export interface ScoringOutput {
  dimensions: ComputedDimensionScore[];
  viaVirtues?: ComputedViaVirtueSummary[];
  overallScore?: number;
  overallLabel?: string;
  oejtsType?: string;
  oejtsConsistencyNote?: string;
  sentinelAlerts: Array<{ title: string; message: string }>;
}

function getOptionBounds(q: QuestionDefinition, defaultOptions: { value: number }[]): { min: number; max: number } {
  const opts = q.options ?? defaultOptions;
  const vals = opts.map((o) => o.value);
  return {
    min: Math.min(...vals),
    max: Math.max(...vals),
  };
}

function scoreQuestionValue(
  q: QuestionDefinition,
  rawAnswer: number | undefined,
  defaultOptions: { value: number }[]
): number | undefined {
  if (rawAnswer === undefined || Number.isNaN(rawAnswer)) {
    return undefined;
  }
  if (!q.reverseScored) {
    return rawAnswer;
  }
  const { min, max } = getOptionBounds(q, defaultOptions);
  return max + min - rawAnswer;
}

function matchBand(score: number, bands?: BandDefinition[]): BandDefinition | undefined {
  if (!bands || bands.length === 0) return undefined;
  return bands.find((b) => score >= b.min && score <= b.max);
}

export function evaluateInstrument(
  instrument: InstrumentCatalogEntry,
  answers: Record<string, number>
): ScoringOutput {
  const cfg = instrument.activeConfig;
  if (!cfg) {
    throw new Error(`Instrumento "${instrument.code}" não possui questionário ativo para pontuação.`);
  }

  const questionMap = new Map(cfg.questions.map((q) => [q.id, q]));
  const sentinelAlerts: Array<{ title: string; message: string }> = [];

  if (cfg.sentinelItem) {
    const raw = answers[cfg.sentinelItem.questionId];
    if (raw !== undefined && raw >= cfg.sentinelItem.minValue) {
      sentinelAlerts.push({
        title: cfg.sentinelItem.warningTitle,
        message: cfg.sentinelItem.warningBody,
      });
    }
  }

  // DONS ESPIRITUAIS (100 itens · 20 dons · 0..3 · matriz oficial A–T)
  if (cfg.scoringMode === 'dons_espirituais') {
    const res = evaluateDonsEspirituais(answers);
    return {
      dimensions: res.dimensions,
      overallScore: res.topScore,
      overallLabel: res.overallLabel,
      oejtsConsistencyNote: res.tieNote,
      sentinelAlerts,
    };
  }

  // OEJTS 1.2
  if (cfg.scoringMode === 'oejts12') {
    for (const q of cfg.questions) {
      if (answers[q.id] === undefined) {
        throw new Error(`Responda todas as questões antes de finalizar (falta questão ${q.order}).`);
      }
    }
    const q = (n: number) => answers[`oejts-${n}`];

    const ie = 30 - q(3) - q(7) - q(11) + q(15) - q(19) + q(23) + q(27) - q(31);
    const sn = 12 + q(4) + q(8) + q(12) + q(16) + q(20) - q(24) - q(28) + q(32);
    const ft = 30 - q(2) + q(6) + q(10) - q(14) - q(18) + q(22) - q(26) - q(30);
    const jp = 18 + q(1) + q(5) - q(9) + q(13) - q(17) + q(21) - q(25) + q(29);

    const eLetter = ie > 24 ? 'E' : 'I';
    const nLetter = sn > 24 ? 'N' : 'S';
    const tLetter = ft > 24 ? 'T' : 'F';
    const pLetter = jp > 24 ? 'P' : 'J';
    const oejtsType = `${eLetter}${nLetter}${tLetter}${pLetter}`;

    const tiedAxesOejts: string[] = [];
    if (ie === 24) tiedAxesOejts.push('I/E → I');
    if (sn === 24) tiedAxesOejts.push('S/N → S');
    if (ft === 24) tiedAxesOejts.push('F/T → F');
    if (jp === 24) tiedAxesOejts.push('J/P → J');

    const buildAxis = (
      id: string,
      name: string,
      shortName: string,
      raw: number,
      leftPole: string,
      rightPole: string,
      tieLetter: string
    ): ComputedDimensionScore => {
      const clamped = Math.max(8, Math.min(40, raw));
      const rightPct = Math.round(((clamped - 8) / 32) * 100);
      const leftPct = 100 - rightPct;
      const dist = Math.abs(rightPct - 50);
      const clarity = dist >= 20 ? 'Clara' : dist >= 9 ? 'Moderada' : 'Equilibrada';
      const dominantLabel =
        rightPct > 50
          ? `${rightPole} (${rightPct}%) · Tendência ${clarity.toLowerCase()}`
          : rightPct < 50
          ? `${leftPole} (${leftPct}%) · Tendência ${clarity.toLowerCase()}`
          : `Empate exato (50% / 50% · desempate padrão: ${tieLetter})`;
      return {
        dimensionId: id,
        name,
        shortName,
        rawScore: raw,
        score: raw,
        minScore: 8,
        maxScore: 40,
        percentage: rightPct,
        bandLabel: dominantLabel,
        bandTone: 'neutral',
        extra: {
          leftPole,
          rightPole,
          leftPct,
          rightPct,
          clarity,
        },
      };
    };

    const dimensions: ComputedDimensionScore[] = [
      buildAxis('ei', 'Introversão (I) vs. Extroversão (E)', 'I / E', ie, 'Introversão (I)', 'Extroversão (E)', 'I'),
      buildAxis('sn', 'Sensação (S) vs. Intuição (N)', 'S / N', sn, 'Sensação (S)', 'Intuição (N)', 'S'),
      buildAxis('tf', 'Sentimento (F) vs. Pensamento (T)', 'F / T', ft, 'Sentimento (F)', 'Pensamento (T)', 'F'),
      buildAxis('jp', 'Julgamento (J) vs. Percepção (P)', 'J / P', jp, 'Julgamento (J)', 'Percepção (P)', 'J'),
    ];

    const vals = Object.values(answers);
    const neutralCount = vals.filter((v) => v === 3).length;
    const uniqueVals = new Set(vals).size;
    let oejtsConsistencyNote = 'Padrão de respostas variado e consistente para leitura das preferências.';
    if (uniqueVals <= 1) {
      oejtsConsistencyNote =
        'Todas as respostas foram marcadas no mesmo ponto da escala; o resultado tem baixa diferenciação entre polos.';
    } else if (neutralCount >= 22) {
      oejtsConsistencyNote =
        'Muitas respostas ficaram no ponto neutro (3); a clareza entre os polos pode estar reduzida nesta aplicação.';
    }
    if (tiedAxesOejts.length > 0) {
      oejtsConsistencyNote += ` Empate exato no ponto central (escore 24) em: ${tiedAxesOejts.join(', ')}. Por convenção do algoritmo OEJTS, o empate adota o polo esquerdo (I, S, F ou J), sem indicar preferência marcada.`;
    }

    return {
      dimensions,
      overallLabel: `Perfil Tipológico ${oejtsType}`,
      oejtsType,
      oejtsConsistencyNote,
      sentinelAlerts,
    };
  }

  // MBTI-40 (teste-mbti · Giuliano Stravini · 40 itens Likert -3..+3)
  if (cfg.scoringMode === 'mbti40') {
    for (const q of cfg.questions) {
      if (answers[q.id] === undefined) {
        throw new Error(`Responda todas as 40 afirmações antes de finalizar (falta questão ${q.order}).`);
      }
    }

    const sums: Record<'EI' | 'SN' | 'TF' | 'JP', number> = {
      EI: 0,
      SN: 0,
      TF: 0,
      JP: 0,
    };

    for (const mq of MBTI40_QUESTIONS) {
      const val = answers[`mbti40-${mq.id}`] ?? 0;
      sums[mq.eixo] += val * mq.direcao;
    }

    const eixoSpecs: Array<{
      eixo: 'EI' | 'SN' | 'TF' | 'JP';
      id: string;
      name: string;
      shortName: string;
      primeiraLetra: string;
      primeiraNome: string;
      segundaLetra: string;
      segundaNome: string;
      // Align left/right orientation identically to OEJTS 1.2 (I/E, S/N, F/T, J/P)
      leftIsPrimeira: boolean;
    }> = [
      {
        eixo: 'EI',
        id: 'ei',
        name: 'Introversão (I) vs. Extroversão (E)',
        shortName: 'I / E',
        primeiraLetra: 'E',
        primeiraNome: 'Extroversão (E)',
        segundaLetra: 'I',
        segundaNome: 'Introversão (I)',
        leftIsPrimeira: false,
      },
      {
        eixo: 'SN',
        id: 'sn',
        name: 'Sensação (S) vs. Intuição (N)',
        shortName: 'S / N',
        primeiraLetra: 'S',
        primeiraNome: 'Sensação (S)',
        segundaLetra: 'N',
        segundaNome: 'Intuição (N)',
        leftIsPrimeira: true,
      },
      {
        eixo: 'TF',
        id: 'tf',
        name: 'Sentimento (F) vs. Pensamento (T)',
        shortName: 'F / T',
        primeiraLetra: 'T',
        primeiraNome: 'Pensamento (T)',
        segundaLetra: 'F',
        segundaNome: 'Sentimento (F)',
        leftIsPrimeira: false,
      },
      {
        eixo: 'JP',
        id: 'jp',
        name: 'Julgamento (J) vs. Percepção (P)',
        shortName: 'J / P',
        primeiraLetra: 'J',
        primeiraNome: 'Julgamento (J)',
        segundaLetra: 'P',
        segundaNome: 'Percepção (P)',
        leftIsPrimeira: true,
      },
    ];

    let typeCode = '';
    const tiedAxesMbti: string[] = [];
    const dimensions: ComputedDimensionScore[] = eixoSpecs.map((spec) => {
      const soma = Math.max(-30, Math.min(30, sums[spec.eixo]));
      const pctPrimeira = Math.round(((soma + 30) / 60) * 100);
      const pctSegunda = 100 - pctPrimeira;
      const isExactTie = soma === 0;
      const domIsPrimeira = soma >= 0;
      const domLetter = domIsPrimeira ? spec.primeiraLetra : spec.segundaLetra;
      const domName = domIsPrimeira ? spec.primeiraNome : spec.segundaNome;
      const domPct = domIsPrimeira ? pctPrimeira : pctSegunda;
      typeCode += domLetter;
      if (isExactTie) {
        tiedAxesMbti.push(`${spec.shortName} → ${spec.primeiraLetra}`);
      }

      const leftPole = spec.leftIsPrimeira ? spec.primeiraNome : spec.segundaNome;
      const rightPole = spec.leftIsPrimeira ? spec.segundaNome : spec.primeiraNome;
      const leftPct = spec.leftIsPrimeira ? pctPrimeira : pctSegunda;
      const rightPct = spec.leftIsPrimeira ? pctSegunda : pctPrimeira;
      const dist = Math.abs(pctPrimeira - 50);
      const clarity: 'Clara' | 'Moderada' | 'Equilibrada' =
        dist >= 20 ? 'Clara' : dist >= 9 ? 'Moderada' : 'Equilibrada';

      return {
        dimensionId: spec.id,
        name: spec.name,
        shortName: spec.shortName,
        rawScore: soma,
        score: domPct,
        minScore: 0,
        maxScore: 100,
        percentage: rightPct,
        bandLabel: isExactTie
          ? `Empate exato (50% / 50% · desempate padrão: ${spec.primeiraLetra})`
          : dist <= 5
          ? `${domName} (${domPct}%) · Tendência equilibrada`
          : `${domName} (${domPct}%) · Tendência ${clarity.toLowerCase()}`,
        bandTone: 'neutral',
        extra: {
          leftPole,
          rightPole,
          leftPct,
          rightPct,
          clarity,
        },
      };
    });

    const vals = Object.values(answers);
    const neutralCount = vals.filter((v) => v === 0).length;
    const uniqueVals = new Set(vals).size;
    let oejtsConsistencyNote = 'Padrão de respostas distribuído com boa diferenciação entre polos.';
    if (uniqueVals <= 1) {
      oejtsConsistencyNote =
        'Todas as respostas foram marcadas no mesmo nível; a distinção entre polos está reduzida.';
    } else if (neutralCount >= 24) {
      oejtsConsistencyNote =
        'Muitas afirmações ficaram no ponto neutro (0); alguns eixos refletem preferência intermediária ou flexível.';
    }
    if (tiedAxesMbti.length > 0) {
      oejtsConsistencyNote += ` Empate exato no ponto zero em: ${tiedAxesMbti.join(', ')}. Por convenção do MBTI-40, o empate exibe o primeiro polo (E, S, T ou J), sem indicar preferência marcada.`;
    }

    return {
      dimensions,
      overallLabel: `Perfil Tipológico ${typeCode} (MBTI-40)`,
      oejtsType: typeCode,
      oejtsConsistencyNote,
      sentinelAlerts,
    };
  }

  // PC-PTSD-5 (gate + count)
  if (cfg.scoringMode === 'pc_ptsd_5') {
    const traumaAnswer = answers['pc-ptsd-5-trauma'];
    if (traumaAnswer === undefined) {
      throw new Error('Responda à questão inicial sobre exposição a evento traumático.');
    }
    let positiveCount = 0;
    if (traumaAnswer === 1) {
      for (let i = 1; i <= 5; i++) {
        const val = answers[`pc-ptsd-5-${i}`];
        if (val === undefined) {
          throw new Error(`Responda à questão ${i} sobre sintomas no último mês.`);
        }
        if (val >= 1) positiveCount += 1;
      }
    }
    const dim = cfg.dimensions[0];
    const label =
      traumaAnswer === 0
        ? 'Sem relato de exposição prévia (Escore 0)'
        : positiveCount >= 4
        ? `${positiveCount}/5 itens positivos (acima do ponto de corte 4 do VA)`
        : positiveCount === 3
        ? `3/5 itens positivos (limiar sensível 3 do VA · avaliar contexto)`
        : `${positiveCount}/5 itens positivos (abaixo dos cortes 3–4)`;

    return {
      dimensions: [
        {
          dimensionId: dim.id,
          name: dim.name,
          shortName: dim.shortName,
          rawScore: positiveCount,
          score: positiveCount,
          minScore: 0,
          maxScore: 5,
          percentage: Math.round((positiveCount / 5) * 100),
          bandLabel: label,
          bandTone: positiveCount >= 4 ? 'alert' : positiveCount >= 3 ? 'caution' : 'positive',
        },
      ],
      overallScore: positiveCount,
      overallLabel: label,
      sentinelAlerts,
    };
  }

  // ASRS-6
  if (cfg.scoringMode === 'asrs6') {
    let positiveCount = 0;
    for (let i = 1; i <= 6; i++) {
      const val = answers[`asrs6-${i}`];
      if (val === undefined) {
        throw new Error(`Responda todas as 6 questões do ASRS-6 (falta questão ${i}).`);
      }
      const threshold = i <= 3 ? 2 : 3;
      if (val >= threshold) positiveCount += 1;
    }
    const dim = cfg.dimensions[0];
    const band = matchBand(positiveCount, dim.bands);
    return {
      dimensions: [
        {
          dimensionId: dim.id,
          name: dim.name,
          shortName: dim.shortName,
          rawScore: positiveCount,
          score: positiveCount,
          minScore: 0,
          maxScore: 6,
          percentage: Math.round((positiveCount / 6) * 100),
          bandLabel: band?.label,
          bandTone: band?.tone,
        },
      ],
      overallScore: positiveCount,
      overallLabel: band?.label,
      sentinelAlerts,
    };
  }

  // PCL-5 (total + 4 DSM-5 clusters)
  if (cfg.scoringMode === 'pcl5') {
    const answeredAll: number[] = [];
    for (const q of cfg.questions) {
      if (answers[q.id] !== undefined) {
        answeredAll.push(answers[q.id]);
      }
    }
    const minAns = cfg.missingPolicy.minAnswered ?? 16;
    if (answeredAll.length < minAns) {
      throw new Error(`Responda pelo menos ${minAns} de 20 itens para pontuação válida no PCL-5.`);
    }
    const totalRaw = answeredAll.reduce((a, b) => a + b, 0);
    const totalScore =
      answeredAll.length === cfg.questions.length
        ? totalRaw
        : Math.round((totalRaw / answeredAll.length) * cfg.questions.length);

    const dimensions: ComputedDimensionScore[] = cfg.dimensions.map((dim) => {
      let sum = 0;
      let count = 0;
      let itemsGte2 = 0;
      for (const qid of dim.questionIds) {
        const val = answers[qid];
        if (val !== undefined) {
          sum += val;
          count += 1;
          if (val >= 2) itemsGte2 += 1;
        }
      }
      const prorated =
        count === dim.questionIds.length || count === 0
          ? sum
          : Math.round((sum / count) * dim.questionIds.length);
      return {
        dimensionId: dim.id,
        name: dim.name,
        shortName: dim.shortName,
        rawScore: sum,
        score: prorated,
        minScore: dim.minScore,
        maxScore: dim.maxScore,
        percentage: Math.round((prorated / dim.maxScore) * 100),
        bandLabel: `${itemsGte2} item(ns) ≥ 2 (moderado ou mais)`,
        bandTone: itemsGte2 >= (dim.id === 'cluster-d' || dim.id === 'cluster-e' ? 2 : 1) ? 'caution' : 'neutral',
        extra: { clusterPositiveCount: itemsGte2 },
      };
    });

    const meetsClusterRule =
      (dimensions[0].extra?.clusterPositiveCount ?? 0) >= 1 &&
      (dimensions[1].extra?.clusterPositiveCount ?? 0) >= 1 &&
      (dimensions[2].extra?.clusterPositiveCount ?? 0) >= 2 &&
      (dimensions[3].extra?.clusterPositiveCount ?? 0) >= 2;

    const overallLabel =
      totalScore >= 33
        ? `Escore ${totalScore}/80 (acima da faixa provisória 31–33 do VA)`
        : totalScore >= 31
        ? `Escore ${totalScore}/80 (dentro da faixa limítrofe provisória 31–33 do VA)`
        : meetsClusterRule
        ? `Escore ${totalScore}/80 (abaixo de 31, porém preenche critérios mínimos nos 4 clusters)`
        : `Escore ${totalScore}/80 (abaixo da faixa provisória 31–33)`;

    return {
      dimensions,
      overallScore: totalScore,
      overallLabel,
      sentinelAlerts,
    };
  }

  // Generic sum, subscales, and via24
  const dimensions: ComputedDimensionScore[] = cfg.dimensions.map((dim) => {
    let rawSum = 0;
    let answeredCount = 0;

    for (const qid of dim.questionIds) {
      const q = questionMap.get(qid);
      if (!q) continue;
      const scoredVal = scoreQuestionValue(q, answers[qid], cfg.defaultOptions);
      if (scoredVal !== undefined) {
        rawSum += scoredVal;
        answeredCount += 1;
      }
    }

    if (cfg.missingPolicy.strategy === 'require-complete' && answeredCount < dim.questionIds.length) {
      throw new Error(`Responda todas as questões para calcular "${dim.name}".`);
    }
    if (cfg.missingPolicy.strategy === 'prorate') {
      const minRequired = cfg.missingPolicy.minAnswered ?? dim.questionIds.length;
      if (answeredCount < minRequired) {
        throw new Error(
          `São necessárias pelo menos ${minRequired} respostas em "${dim.name}" (respondidas: ${answeredCount}).`
        );
      }
    }

    let finalScore: number;
    let percentage: number;

    if (cfg.scoringMode === 'mean100') {
      const mean = answeredCount > 0 ? rawSum / answeredCount : 0;
      if (instrument.id === 'inst:whoqol_bref:v1') {
        finalScore = Math.max(0, Math.min(100, Math.round((mean - 1) * 25)));
      } else {
        finalScore = Math.max(0, Math.min(100, Math.round(mean)));
      }
      percentage = finalScore;
    } else {
      let baseSum = rawSum;
      if (
        cfg.missingPolicy.strategy === 'prorate' &&
        answeredCount > 0 &&
        answeredCount < dim.questionIds.length
      ) {
        baseSum = Math.round((rawSum / answeredCount) * dim.questionIds.length);
      }
      const mult = dim.multiplier ?? 1;
      finalScore = baseSum * mult;
      const span = dim.maxScore - dim.minScore;
      percentage = span > 0 ? Math.round(((finalScore - dim.minScore) / span) * 100) : 0;
    }

    const band = matchBand(finalScore, dim.bands);

    return {
      dimensionId: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      rawScore: rawSum,
      score: finalScore,
      minScore: dim.minScore,
      maxScore: dim.maxScore,
      percentage: Math.max(0, Math.min(100, percentage)),
      bandLabel: band?.label,
      bandTone: band?.tone ?? 'neutral',
    };
  });

  if (cfg.scoringMode === 'via24') {
    const ranked = [...dimensions].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    ranked.forEach((d, idx) => {
      const virtue = STRENGTH_TO_VIRTUE_MAP[d.dimensionId];
      d.extra = {
        ...(d.extra ?? {}),
        rank: idx + 1,
        virtueId: virtue?.id,
        virtueName: virtue?.name,
      };
      if (idx < 5) {
        d.bandLabel = `${idx + 1}ª Força · Predominante`;
        d.bandTone = 'positive';
      } else if (idx >= ranked.length - 5) {
        d.bandLabel = `${idx + 1}ª Força · Menos evidente`;
        d.bandTone = 'neutral';
      } else {
        d.bandLabel = `${idx + 1}ª Força · Intermediária`;
        d.bandTone = 'neutral';
      }
    });
    const viaVirtues = computeViaVirtueSummaries(ranked);
    const dominantVirtue = viaVirtues[0];
    const topNames = ranked
      .slice(0, 5)
      .map((r) => r.shortName)
      .join(', ');
    return {
      dimensions: ranked,
      viaVirtues,
      overallLabel: dominantVirtue
        ? `Virtude Dominante: ${dominantVirtue.shortName} (${dominantVirtue.meanScore.toFixed(
            1
          )}/20 · ${dominantVirtue.meanPercentage}%) · Top 5: ${topNames}`
        : `5 Forças Predominantes: ${topNames}`,
      sentinelAlerts,
    };
  }

  if (cfg.scoringMode === 'mean100') {
    if (instrument.id === 'inst:whoqol_bref:v1') {
      const mainDomainIds = new Set([
        'whoqol-fisico',
        'whoqol-psicologico',
        'whoqol-social',
        'whoqol-ambiente',
      ]);
      const mainDomains = dimensions.filter((d) => mainDomainIds.has(d.dimensionId));
      const pool = mainDomains.length > 0 ? mainDomains : dimensions;
      const avgScore = Math.round(pool.reduce((acc, d) => acc + d.score, 0) / Math.max(1, pool.length));
      const sorted = [...pool].sort((a, b) => a.score - b.score);
      const lowest = sorted[0];
      const highest = sorted[sorted.length - 1];
      return {
        dimensions,
        overallScore: avgScore,
        overallLabel: `Média 4 Domínios: ${avgScore}/100 · Maior: ${highest?.shortName} (${highest?.score}) · Atenção: ${lowest?.shortName} (${lowest?.score})`,
        sentinelAlerts,
      };
    }

    const sortedCbi = [...dimensions].sort((a, b) => b.score - a.score);
    const topCbi = sortedCbi[0];
    return {
      dimensions,
      overallScore: topCbi?.score ?? 0,
      overallLabel: `Maior Índice: ${topCbi?.shortName} (${topCbi?.score}/100 · ${topCbi?.bandLabel ?? ''})`,
      sentinelAlerts,
    };
  }

  if (dimensions.length === 1) {
    return {
      dimensions,
      overallScore: dimensions[0].score,
      overallLabel: dimensions[0].bandLabel ?? `${dimensions[0].score} pontos`,
      sentinelAlerts,
    };
  }

  // Multi-subscale instruments
  if (instrument.id === 'inst:dass21:v1') {
    const summary = dimensions.map((d) => `${d.shortName}: ${d.score} (${d.bandLabel?.split(' (')[0] ?? ''})`).join(' · ');
    return {
      dimensions,
      overallLabel: summary,
      sentinelAlerts,
    };
  }

  if (instrument.id === 'inst:phq4:v1') {
    const totalDim = dimensions.find((d) => d.dimensionId === 'total');
    const anx = dimensions.find((d) => d.dimensionId === 'anxiety');
    const dep = dimensions.find((d) => d.dimensionId === 'depression');
    return {
      dimensions,
      overallScore: totalDim?.score,
      overallLabel: `GAD-2: ${anx?.score}/6 · PHQ-2: ${dep?.score}/6 · Total: ${totalDim?.score}/12`,
      sentinelAlerts,
    };
  }

  if (instrument.id === 'inst:ipip_bis_bas:v1') {
    const bis = dimensions.find((d) => d.dimensionId === 'bis-anxiety');
    const basDims = dimensions.filter((d) => d.dimensionId !== 'bis-anxiety');
    const topBas = [...basDims].sort((a, b) => b.percentage - a.percentage)[0];
    return {
      dimensions,
      overallLabel: `BIS (Cautela): ${bis?.percentage}% · Maior ativação BAS: ${topBas?.shortName} (${topBas?.percentage}%)`,
      sentinelAlerts,
    };
  }

  if (instrument.id === 'inst:brief_cope:v1') {
    const sorted = [...dimensions].sort((a, b) => b.percentage - a.percentage);
    const evit = dimensions.find((d) => d.dimensionId === 'cope-evitacao');
    return {
      dimensions,
      overallLabel: `Estratégia Líder: ${sorted[0]?.shortName} (${sorted[0]?.percentage}%) · Esquiva: ${evit?.percentage ?? 0}%`,
      sentinelAlerts,
    };
  }

  if (instrument.id === 'inst:ipip_locus:v1') {
    const sorted = [...dimensions].sort((a, b) => b.percentage - a.percentage);
    const top = sorted[0];
    return {
      dimensions,
      overallLabel: `Eixo Predominante: ${top?.shortName} (${top?.score}/40 · ${top?.percentage}%)`,
      sentinelAlerts,
    };
  }

  const sortedMulti = [...dimensions].sort((a, b) => b.percentage - a.percentage);
  const topMulti = sortedMulti[0];
  return {
    dimensions,
    overallLabel: `Eixo Predominante: ${topMulti?.shortName} (${topMulti?.score}/${topMulti?.maxScore} · ${topMulti?.percentage}%)`,
    sentinelAlerts,
  };
}
