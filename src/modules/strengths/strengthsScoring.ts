import { Scores } from '../../types/disc';
import { DOMAINS_META, TALENTS_META } from './strengthsData';
import {
  DomainScore,
  StrengthsBlockAnswer,
  StrengthsDiagnosis,
  StrengthsDomainId,
  StrengthsResult,
  TalentId,
  TalentScore,
  TalentTier,
} from './types';
import { STRENGTHS_ASSESSMENT_BLOCKS } from './strengthsBlocks';

const ALL_TALENT_IDS: TalentId[] = [
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T6',
  'T7',
  'T8',
  'T9',
  'T10',
  'T11',
  'T12',
];

/**
 * Calcula o resultado de Força & Liderança de forma independente (sem contaminação pelo DISC)
 * a partir das respostas reais dos 12 blocos (4 afirmações Likert 1–5 por talento).
 *
 * Nota metodológica: não existe amostra normativa brasileira validada para os 12 talentos
 * T1–T12 (o repositório original utiliza parâmetros normativos hipotéticos). Portanto, os
 * escores são exibidos em escala absoluta de intensidade (0–100), derivada diretamente da
 * média Likert (1–5), sem percentis populacionais fictícios nem faixas forçadas por ranking.
 */
export function computeStrengthsResult(
  blockAnswers: Record<string, StrengthsBlockAnswer>,
  _discScores?: Scores
): StrengthsResult {
  // 1. Coleta apenas respostas válidas (1–5) por talento
  const sums: Record<TalentId, number> = {
    T1: 0,
    T2: 0,
    T3: 0,
    T4: 0,
    T5: 0,
    T6: 0,
    T7: 0,
    T8: 0,
    T9: 0,
    T10: 0,
    T11: 0,
    T12: 0,
  };

  const answeredCounts: Record<TalentId, number> = {
    T1: 0,
    T2: 0,
    T3: 0,
    T4: 0,
    T5: 0,
    T6: 0,
    T7: 0,
    T8: 0,
    T9: 0,
    T10: 0,
    T11: 0,
    T12: 0,
  };

  STRENGTHS_ASSESSMENT_BLOCKS.forEach((block) => {
    const answer = blockAnswers[block.id];
    block.statements.forEach((stmt) => {
      const rating = answer?.ratings?.[stmt.id];
      if (typeof rating === 'number' && rating >= 1 && rating <= 5) {
        sums[stmt.talentId] += rating;
        answeredCounts[stmt.talentId] += 1;
      }
    });
  });

  // 2. Calcula média real (1–5) e escala absoluta de intensidade (0–100) sem distorção
  const means: Record<TalentId, number> = {} as Record<TalentId, number>;
  const intensityScores: Record<TalentId, number> = {} as Record<TalentId, number>;

  ALL_TALENT_IDS.forEach((tid) => {
    const count = answeredCounts[tid];
    const mean = count > 0 ? sums[tid] / count : 3;
    means[tid] = mean;
    intensityScores[tid] = Math.max(0, Math.min(100, Math.round(((mean - 1) / 4) * 100)));
  });

  // 3. Ordena para gerar o ranking 1–12 sem forçar notas nem alterar empates artificiais
  const sortedTalents = [...ALL_TALENT_IDS].sort((a, b) => means[b] - means[a]);

  const talentScoreList: TalentScore[] = sortedTalents.map((tid, index) => {
    const meta = TALENTS_META[tid];
    const score = intensityScores[tid];
    const mean = means[tid];
    const rawScore = Number(sums[tid].toFixed(1));

    // Classificação absoluta por intensidade (sem forçar quantidade fixa por camada)
    let tier: TalentTier = 'supporting';
    if (score >= 75) tier = 'dominant';
    else if (score >= 50) tier = 'supporting';
    else if (score >= 25) tier = 'delegue';
    else tier = 'desenvolva';

    let comparisonText = 'Intensidade moderada (escala 0–100)';
    if (score >= 88) comparisonText = `Intensidade muito alta (${mean.toFixed(1)}/5 · sem norma BR)`;
    else if (score >= 75) comparisonText = `Intensidade alta (${mean.toFixed(1)}/5 · sem norma BR)`;
    else if (score >= 50) comparisonText = `Intensidade moderada (${mean.toFixed(1)}/5 · sem norma BR)`;
    else if (score >= 25) comparisonText = `Intensidade baixa (${mean.toFixed(1)}/5 · apoio ou parceria)`;
    else comparisonText = `Intensidade muito baixa (${mean.toFixed(1)}/5 · foco de desenvolvimento)`;

    return {
      id: tid,
      name: meta.name,
      domain: meta.domain,
      score,
      rawScore,
      rank: index + 1,
      tier,
      icon: meta.icon,
      description: meta.fullDesc,
      actionTip: meta.actionTip,
      comparisonText,
    };
  });

  // 4. Calcula métricas por Domínio
  const domainIds: StrengthsDomainId[] = [
    'EXECUTING',
    'INFLUENCING',
    'RELATIONSHIP_BUILDING',
    'STRATEGIC_THINKING',
  ];

  const domainsResult: Record<StrengthsDomainId, DomainScore> = {} as Record<
    StrengthsDomainId,
    DomainScore
  >;

  domainIds.forEach((did) => {
    const domainMeta = DOMAINS_META[did];
    const domTalents = talentScoreList.filter((t) => t.domain === did);
    const avgScore = domTalents.length
      ? Math.round(domTalents.reduce((acc, t) => acc + t.score, 0) / domTalents.length)
      : 0;

    const dominantCount = domTalents.filter((t) => t.tier === 'dominant').length;
    const topTalent = domTalents.reduce(
      (best, cur) => (cur.score > best.score ? cur : best),
      domTalents[0] || { id: 'T1' as TalentId, name: '', score: 0 }
    );

    domainsResult[did] = {
      id: did,
      label: domainMeta.label,
      avgScore,
      color: domainMeta.color,
      icon: domainMeta.icon,
      topTalent: {
        id: topTalent.id,
        name: topTalent.name,
        score: topTalent.score,
      },
      dominantCount,
      talents: domTalents,
      description: domainMeta.description,
      executiveFocus: domainMeta.executiveFocus,
    };
  });

  // 5. Diagnóstico Executivo de Forças & Liderança (sem percentis fictícios)
  const dominantTalents = talentScoreList.filter((t) => t.tier === 'dominant');
  const supportingTalents = talentScoreList.filter((t) => t.tier === 'supporting');
  const delegueTalents = talentScoreList.filter((t) => t.tier === 'delegue');
  const desenvolvaTalents = talentScoreList.filter((t) => t.tier === 'desenvolva');
  const managingCount = delegueTalents.length + desenvolvaTalents.length;

  const dominantAvgScore = dominantTalents.length
    ? Math.round(dominantTalents.reduce((acc, t) => acc + t.score, 0) / dominantTalents.length)
    : 0;

  // Domínio principal (maior média absoluta)
  const sortedDomains = [...domainIds].sort(
    (a, b) => domainsResult[b].avgScore - domainsResult[a].avgScore
  );
  const primaryDomain = sortedDomains[0];

  const topHighlightNames =
    dominantTalents.length > 0
      ? dominantTalents.map((t) => t.name).join(', ')
      : talentScoreList
          .slice(0, 3)
          .map((t) => t.name)
          .join(', ');

  const diagnosis: StrengthsDiagnosis = {
    dominantCount: dominantTalents.length,
    supportingCount: supportingTalents.length,
    managingCount,
    dominantTrend:
      dominantTalents.length > 0
        ? `Média de intensidade ${dominantAvgScore}/100`
        : 'Nenhum talento em faixa alta (≥ 75)',
    supportingTrend: '→ Faixa intermediária (50–74)',
    managingTrend:
      managingCount > 2
        ? '↓ Atenção: múltiplos talentos em faixa baixa (< 50)'
        : '→ Faixa equilibrada e gerenciável',
    primaryDomain,
    executiveSummary:
      dominantTalents.length > 0
        ? `Perfil de liderança com ênfase em ${DOMAINS_META[primaryDomain].label}, apoiado pelos talentos em faixa alta: ${topHighlightNames}. Escores refletem intensidade absoluta (0–100), sem comparação normativa populacional.`
        : `Perfil equilibrado com leve destaque em ${DOMAINS_META[primaryDomain].label} (maiores médias: ${topHighlightNames}). Nenhum talento atingiu a faixa alta (≥ 75/100).`,
  };

  return {
    talents: talentScoreList,
    domains: domainsResult,
    diagnosis,
  };
}

/**
 * Fallback neutro para compatibilidade temporária com o registro legado até a Etapa 2.
 * Não fabrica notas altas (4/5) nem aplica distorção do DISC.
 */
export function getDefaultStrengthsResult(_discScores?: Scores): StrengthsResult {
  return computeStrengthsResult({});
}
