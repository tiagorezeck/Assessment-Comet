/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DIMENSION_META, REVERSED_ITEM_IDS, SD3_QUESTIONS } from '../data/sd3Questions';
import { DimensionKey, DimensionScore, TriadPatternAnalysis } from '../types/sd3';

/**
 * Corrige uma resposta individual com base no algoritmo do SD3.
 * Questões 11, 15, 17, 20, 25 são invertidas pela fórmula: 6 - resposta original.
 */
export function correctSingleAnswer(questionId: number, rawAnswer: number): number {
  if (REVERSED_ITEM_IDS.includes(questionId)) {
    return 6 - rawAnswer;
  }
  return rawAnswer;
}

/**
 * Retorna o mapa completo de respostas brutas corrigidas.
 */
export function calculateCorrectedAnswers(rawAnswers: Record<number, number>): Record<number, number> {
  const corrected: Record<number, number> = {};
  for (const q of SD3_QUESTIONS) {
    const raw = rawAnswers[q.id];
    if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 1 && raw <= 5) {
      corrected[q.id] = correctSingleAnswer(q.id, raw);
    }
  }
  return corrected;
}

/**
 * Calcula os escores psicométricos das três dimensões do SD3.
 */
export function calculateDimensionScores(
  rawAnswers: Record<number, number>,
  correctedAnswers: Record<number, number>
): Record<DimensionKey, DimensionScore> {
  const keys: DimensionKey[] = ['machiavellianism', 'narcissism', 'psychopathy'];
  const partialScores: Record<DimensionKey, { rawSum: number; correctedSum: number; mean: number; normPct: number; answeredCount: number }> = {
    machiavellianism: { rawSum: 0, correctedSum: 0, mean: 0, normPct: 0, answeredCount: 0 },
    narcissism: { rawSum: 0, correctedSum: 0, mean: 0, normPct: 0, answeredCount: 0 },
    psychopathy: { rawSum: 0, correctedSum: 0, mean: 0, normPct: 0, answeredCount: 0 }
  };

  for (const key of keys) {
    const meta = DIMENSION_META[key];
    let rSum = 0;
    let cSum = 0;
    let answeredCount = 0;
    for (const qId of meta.itemIndices) {
      const rVal = rawAnswers[qId];
      const cVal = correctedAnswers[qId];
      if (typeof rVal === 'number' && Number.isFinite(rVal) && rVal >= 1 && rVal <= 5) {
        rSum += rVal;
        cSum += typeof cVal === 'number' && Number.isFinite(cVal) && cVal >= 1 && cVal <= 5
          ? cVal
          : correctSingleAnswer(qId, rVal);
        answeredCount++;
      }
    }
    const mean = answeredCount > 0 ? Number((cSum / answeredCount).toFixed(2)) : 3.0;
    const normPct = Number((((mean - 1) / 4) * 100).toFixed(1));
    partialScores[key] = {
      rawSum: rSum,
      correctedSum: cSum,
      mean,
      normPct: Math.max(0, Math.min(100, normPct)),
      answeredCount
    };
  }

  // Ranking competitivo (dimensões empatadas compartilham a mesma posição, ex.: ambas em 1º)
  const finalScores = {} as Record<DimensionKey, DimensionScore>;
  for (const key of keys) {
    const p = partialScores[key];
    const rank = 1 + keys.filter((other) => partialScores[other].mean > p.mean).length;
    let intensity: 'baixo' | 'moderado' | 'elevado' = 'moderado';
    if (p.mean < 2.5) {
      intensity = 'baixo';
    } else if (p.mean > 3.5) {
      intensity = 'elevado';
    }

    const reversedInDim = SD3_QUESTIONS.filter(
      (q) => q.dimension === key && q.isReversed
    ).length;

    finalScores[key] = {
      key,
      titlePt: DIMENSION_META[key].titlePt,
      titleEn: DIMENSION_META[key].titleEn,
      mean: p.mean,
      normalizedPercent: p.normPct,
      rawSum: p.rawSum,
      correctedSum: p.correctedSum,
      itemCount: p.answeredCount,
      reversedItemsCount: reversedInDim,
      intensityLevel: intensity,
      relativeRank: rank
    };
  }

  return finalScores;
}

/**
 * Analisa o padrão de integração e distâncias da Tríade.
 */
export function analyzeTriadPattern(scores: Record<DimensionKey, DimensionScore>): TriadPatternAnalysis {
  const m = scores.machiavellianism.mean;
  const n = scores.narcissism.mean;
  const p = scores.psychopathy.mean;

  const entries: { key: DimensionKey; mean: number }[] = [
    { key: 'machiavellianism', mean: m },
    { key: 'narcissism', mean: n },
    { key: 'psychopathy', mean: p }
  ];
  entries.sort((a, b) => b.mean - a.mean);

  const dominantKey = entries[0].key;
  const lowestKey = entries[2].key;
  const scoreSpread = Number((entries[0].mean - entries[2].mean).toFixed(2));

  const isAllElevated = m > 3.5 && n > 3.5 && p > 3.5;
  const isAllLow = m < 2.5 && n < 2.5 && p < 2.5;
  const isAllModerate = m >= 2.5 && m <= 3.5 && n >= 2.5 && n <= 3.5 && p >= 2.5 && p <= 3.5;

  let patternLabel = '';
  let patternSummary = '';
  let detailedInteractionText = '';
  const riskHypotheses: string[] = [];
  const constructiveAvenues: string[] = [];

  if (isAllElevated) {
    patternLabel = 'Tríade Concomitantemente Expressiva';
    patternSummary = 'Presença forte e conjunta de pensamento estratégico, busca por protagonismo e calma elevada sob pressão.';
    detailedInteractionText =
      'O perfil reúne leitura estratégica de cenários (Maquiavelismo), forte impulso por reconhecimento e destaque (Narcisismo) e menor apego a regras ou culpa (Psicopatia Subclínica). Em momentos de pressão, essa combinação traz rapidez rara para decidir, mas pede atenção constante para não desgastar relações nem enfraquecer a confiança do grupo.';
    riskHypotheses.push('Risco de tratar colegas apenas pelo resultado imediato sob a justificativa de urgência.');
    riskHypotheses.push('Dificuldade em reconhecer próprios limites ou falhas por excesso de autoconfiança.');
    riskHypotheses.push('Desgaste rápido em parcerias de longo prazo por frieza aparente ou centralização.');
    constructiveAvenues.push('Direcionar a ambição de liderança para metas grandes da empresa, com conselheiros que tragam equilíbrio.');
    constructiveAvenues.push('Manter regras claras de transparência e prestação de contas para evitar decisões unilaterais.');
  } else if (isAllLow) {
    patternLabel = 'Perfil de Moderação Universal da Tríade';
    patternSummary = 'Pouca identificação com manobras políticas, baixa necessidade de holofotes e forte sensibilidade às pessoas.';
    detailedInteractionText =
      'Suas pontuações aparecem em níveis baixos nas três dimensões. Isso não define ninguém como perfeito ou sem ambição, mas aponta uma postura naturalmente aberta à cooperação sincera, à franqueza no contato e ao desconforto com jogos de bastidores ou autopromoção.';
    riskHypotheses.push('Maior exposição diante de pessoas muito manipuladoras ou ambientes bastante competitivos.');
    riskHypotheses.push('Tendência a adiar conversas difíceis ou evitar assumir o comando para não parecer impositivo.');
    constructiveAvenues.push('Desenvolver firmeza para negociar sem abrir mão da própria ética.');
    constructiveAvenues.push('Dar visibilidade justa ao próprio trabalho e assumir a frente quando o grupo precisar.');
  } else if (m > 3.5 && n > 3.5 && p <= 3.5) {
    patternLabel = 'Convergência Estratégico-Projetiva (Maquiavelismo + Narcisismo)';
    patternSummary = 'Combinação de raciocínio estratégico e político com forte desejo de reconhecimento e prestígio.';
    detailedInteractionText =
      'Combinação comum em profissionais que constroem a carreira de forma planejada. O narcisismo traz energia, confiança e desejo de destaque, enquanto o maquiavelismo acrescenta prudência, controle do que se fala e leitura do ambiente para não queimar pontes. A psicopatia moderada ou baixa funciona como freio contra atitudes impulsivas, preservando a reputação.';
    riskHypotheses.push('Centralizar decisões importantes e puxar o crédito de projetos feitos em conjunto.');
    riskHypotheses.push('Aproximar-se das pessoas principalmente pelo que elas podem agregar no futuro.');
    constructiveAvenues.push('Usar a visão estratégica para abrir caminhos e fortalecer parcerias da organização.');
    constructiveAvenues.push('Praticar o reconhecimento público e sincero do trabalho da equipe.');
  } else if (n > 3.5 && p > 3.5 && m <= 3.5) {
    patternLabel = 'Padrão Audaz-Inibido de Fricção (Narcisismo + Psicopatia)';
    patternSummary = 'Forte impulso por destaque aliado a coragem elevada e menor preocupação com regras ou julgamentos.';
    detailedInteractionText =
      'Aponta tendência a buscar metas ousadas com pouca hesitação ou medo de errar em público. A mistura de autoconfiança alta com menor preocupação pelas normas favorece movimentos arrojados, mas aumenta o risco de subestimar perigos práticos ou passar por cima dos sentimentos da equipe.';
    riskHypotheses.push('Reações fortes ou ríspidas diante de críticas ao próprio desempenho.');
    riskHypotheses.push('Assumir riscos financeiros ou operacionais altos demais apenas para provar capacidade.');
    constructiveAvenues.push('Criar o hábito de conferir duas vezes os riscos antes de assumir compromissos grandes.');
    constructiveAvenues.push('Contar com pessoas experientes que tenham liberdade total para apontar falhas e frear excessos.');
  } else if (m > 3.5 && p > 3.5 && n <= 3.5) {
    patternLabel = 'Pragmatismo Incisivo e Frio (Maquiavelismo + Psicopatia)';
    patternSummary = 'Visão estratégica voltada diretamente para metas e resultados, sem necessidade de aplausos.';
    detailedInteractionText =
      'Perfil marcado por praticidade direta. Diferente de perfis mais vaidosos, você não precisa aparecer nem receber elogios em público: o foco está no controle dos meios e no resultado concreto. Age com calma fria, guarda informações estratégicas e decide sem muita hesitação emocional.';
    riskHypotheses.push('Criar um clima de desconfiança ou tensão silenciosa na equipe sem perceber.');
    riskHypotheses.push('Dar pouca atenção ao bem-estar e ao cansaço das pessoas como fatores importantes para manter bons profissionais.');
    constructiveAvenues.push('Usar essa clareza e firmeza em situações de crise séria que exigem reorganização rápida.');
    constructiveAvenues.push('Ouvir ativamente os impactos humanos antes de aplicar cortes ou mudanças duras.');
  } else if (isAllModerate) {
    patternLabel = 'Equilíbrio Dinâmico Funcional';
    patternSummary = 'Traços em faixa intermediária, permitindo adaptar a postura conforme o que cada situação pede.';
    detailedInteractionText =
      'As três dimensões estão em níveis equilibrados. Isso mostra que você não age nem com rigidez fria nem com ingenuidade: tem noção estratégica para se proteger sem prejudicar os outros, possui ambição saudável sem egocentrismo e mantém a calma sob pressão sem perder o respeito pelas pessoas.';
    riskHypotheses.push('Oscilar de postura quando submetido a pressões muito intensas sem regras claras.');
    constructiveAvenues.push('Usar esse equilíbrio para mediar conflitos e dar estabilidade ao ambiente de trabalho.');
  } else {
    const tiedTop = entries.filter((e) => e.mean === entries[0].mean);
    if (tiedTop.length > 1) {
      const names = tiedTop.map((e) => DIMENSION_META[e.key].titlePt).join(' e ');
      patternLabel = `Empate no Topo: ${names}`;
      patternSummary = `As dimensões ${names} empataram com a mesma média (${entries[0].mean.toFixed(2)}/5,00), contrastando com menor presença de ${DIMENSION_META[lowestKey].titlePt}.`;
      detailedInteractionText = `O resultado não aponta uma única dimensão dominante: ${names} dividem igualmente a maior pontuação (${entries[0].mean.toFixed(2)}/5,00), enquanto ${DIMENSION_META[lowestKey].titlePt} aparece mais baixa e ajuda a equilibrar o perfil.`;
      riskHypotheses.push(`Alternância ou combinação entre tendências ligadas a ${names} sob pressão.`);
      constructiveAvenues.push(`Equilibrar o uso consciente de ${names} com transparência e cuidado nas relações.`);
    } else {
      patternLabel = `Diferenciação com Predomínio de ${DIMENSION_META[dominantKey].titlePt}`;
      patternSummary = `Mostra ${DIMENSION_META[dominantKey].titlePt} como o traço mais marcante, contrastando com menor presença de ${DIMENSION_META[lowestKey].titlePt}.`;
      detailedInteractionText = `O resultado indica que ${DIMENSION_META[dominantKey].titlePt} é a principal lente pela qual você avalia prioridades e relações, enquanto o nível mais baixo em ${DIMENSION_META[lowestKey].titlePt} ajuda a moderar eventuais excessos desse padrão.`;
      riskHypotheses.push(`Tendência a exagerar comportamentos ligados a ${DIMENSION_META[dominantKey].titlePt} mesmo quando a situação pediria mais jogo de cintura.`);
      constructiveAvenues.push(`Usar o melhor de ${DIMENSION_META[dominantKey].titlePt} a favor de objetivos compartilhados e sustentáveis.`);
    }
  }

  return {
    dominantKey,
    lowestKey,
    scoreSpread,
    patternLabel,
    patternSummary,
    detailedInteractionText,
    riskHypotheses,
    constructiveAvenues
  };
}
