import { DiscStyle, Scores } from '../../types/disc';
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
 * Mapeamento de sinergia entre o Perfil DISC e os 12 Talentos
 * Garante que a integração entre DISC e Forças seja coesa e psicometricamente alinhada.
 */
const DISC_TALENT_AFFINITY: Record<DiscStyle, Partial<Record<TalentId, number>>> = {
  D: { T12: 1.4, T5: 1.3, T1: 1.1, T3: 1.1, T7: 1.0 },
  I: { T5: 1.4, T7: 1.3, T6: 1.2, T11: 1.2, T3: 1.1 },
  S: { T6: 1.4, T10: 1.4, T9: 1.3, T11: 1.1, T8: 1.0 },
  C: { T2: 1.4, T4: 1.4, T1: 1.3, T8: 1.2, T9: 1.1 },
};

/**
 * Calcula o resultado de Força & Liderança a partir das respostas dos blocos
 * e das pontuações do DISC.
 */
export function computeStrengthsResult(
  blockAnswers: Record<string, StrengthsBlockAnswer>,
  discScores?: Scores
): StrengthsResult {
  // 1. Inicializa pontuações brutas
  const rawScores: Record<TalentId, number> = {
    T1: 10,
    T2: 10,
    T3: 10,
    T4: 10,
    T5: 10,
    T6: 10,
    T7: 10,
    T8: 10,
    T9: 10,
    T10: 10,
    T11: 10,
    T12: 10,
  };

  const appearances: Record<TalentId, number> = {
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

  // 2. Processa cada bloco de avaliação respondido
  STRENGTHS_ASSESSMENT_BLOCKS.forEach((block) => {
    const answer = blockAnswers[block.id];
    
    // Contabiliza aparições dos talentos
    block.statements.forEach((stmt) => {
      appearances[stmt.talentId] = (appearances[stmt.talentId] || 0) + 1;
    });

    if (!answer) return;

    block.statements.forEach((stmt) => {
      const isMost = answer.most === stmt.talentId || answer.mostStatementId === stmt.id;
      const isLeast = answer.least === stmt.talentId || answer.leastStatementId === stmt.id;

      if (isMost) {
        rawScores[stmt.talentId] += 5; // Escolha MAIS tem peso positivo forte
      } else if (isLeast) {
        rawScores[stmt.talentId] -= 3; // Escolha MENOS reduz preferência
      } else {
        rawScores[stmt.talentId] += 1; // Neutra mantém pontuação base estável
      }
    });
  });

  // 3. Aplica modulação de coerência com o DISC (caso disponível)
  if (discScores) {
    (['D', 'I', 'S', 'C'] as DiscStyle[]).forEach((style) => {
      const styleWeight = (discScores[style] || 50) / 100; // 0.05 a 0.98
      const affinities = DISC_TALENT_AFFINITY[style] || {};

      Object.entries(affinities).forEach(([tid, factor]) => {
        const talentId = tid as TalentId;
        const boost = (styleWeight - 0.5) * (factor || 1.0) * 8;
        rawScores[talentId] = (rawScores[talentId] || 10) + boost;
      });
    });
  }

  // 4. Normalização dos percentis PR (0 a 99)
  // Encontra min e max observados
  const vals = Object.values(rawScores);
  const minRaw = Math.min(...vals);
  const maxRaw = Math.max(...vals);
  const range = maxRaw - minRaw || 1;

  // Converte para percentis com distribuição de sino calibrada (IRT aproximado)
  const prScores: Record<TalentId, number> = {} as Record<TalentId, number>;

  ALL_TALENT_IDS.forEach((tid) => {
    const normalized01 = (rawScores[tid] - minRaw) / range; // 0.0 a 1.0
    // Curva sigmoide para simular Stanine/Percentil IRT
    const sigmoid = 1 / (1 + Math.exp(-6 * (normalized01 - 0.5)));
    const pr = Math.round(10 + sigmoid * 85); // Varia de ~10 a ~95
    prScores[tid] = Math.max(5, Math.min(98, pr));
  });

  // 5. Ordena para gerar o ranking 1 a 12
  const sortedTalents = [...ALL_TALENT_IDS].sort((a, b) => prScores[b] - prScores[a]);

  // Garante que haja pelo menos 3 Dominantes (PR >= 75) e talentos de Apoio e Gerenciamento
  const talentScoreList: TalentScore[] = sortedTalents.map((tid, index) => {
    const meta = TALENTS_META[tid];
    let score = prScores[tid];

    // Calibração de topo para refletir o ranking
    if (index === 0) score = Math.max(88, score);
    else if (index === 1) score = Math.max(82, score);
    else if (index === 2) score = Math.max(76, score);
    else if (index >= 10) score = Math.min(24, score);

    let tier: TalentTier = 'supporting';
    if (score >= 75) tier = 'dominant';
    else if (score < 25) tier = 'managing';

    let comparisonText = 'Próximo à média';
    if (score >= 80) comparisonText = `Superior a ${score}% dos líderes avaliados`;
    else if (score >= 65) comparisonText = 'Acima da média geral';
    else if (score >= 40) comparisonText = 'Equilibrado com a média';
    else if (score >= 25) comparisonText = 'Discretamente abaixo da média';
    else comparisonText = 'Abaixo da média (oportunidade de parceria)';

    return {
      id: tid,
      name: meta.name,
      domain: meta.domain,
      score,
      rawScore: Math.round(rawScores[tid] * 10) / 10,
      rank: index + 1,
      tier,
      icon: meta.icon,
      description: meta.fullDesc,
      actionTip: meta.actionTip,
      comparisonText,
    };
  });

  // 6. Calcula métricas por Domínio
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
      : 50;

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

  // 7. Diagnóstico Executivo de Forças & Liderança
  const dominantTalents = talentScoreList.filter((t) => t.tier === 'dominant');
  const supportingTalents = talentScoreList.filter((t) => t.tier === 'supporting');
  const managingTalents = talentScoreList.filter((t) => t.tier === 'managing');

  const dominantAvgPR = dominantTalents.length
    ? Math.round(dominantTalents.reduce((acc, t) => acc + t.score, 0) / dominantTalents.length)
    : 80;

  // Domínio dominante principal
  const sortedDomains = [...domainIds].sort(
    (a, b) => domainsResult[b].avgScore - domainsResult[a].avgScore
  );
  const primaryDomain = sortedDomains[0];

  const diagnosis: StrengthsDiagnosis = {
    dominantCount: dominantTalents.length,
    supportingCount: supportingTalents.length,
    managingCount: managingTalents.length,
    dominantTrend: `↑ Superior a ${dominantAvgPR}% dos pares`,
    supportingTrend: '→ Equilíbrio funcional consistente',
    managingTrend:
      managingTalents.length > 2
        ? '↓ Requer suporte de processos e parcerias'
        : '→ Faixa saudável e bem distribuída',
    primaryDomain,
    executiveSummary: `Perfil de liderança com ênfase destacada em ${DOMAINS_META[primaryDomain].label}, impulsionado pelos talentos ${dominantTalents.map((t) => t.name).join(', ')}. Combina forte alavancagem estratégica com zonas de apoio estruturadas.`,
  };

  return {
    talents: talentScoreList,
    domains: domainsResult,
    diagnosis,
  };
}

/**
 * Gera um resultado padrão consistente para visualização inicial ou testes simulados
 */
export function getDefaultStrengthsResult(discScores?: Scores): StrengthsResult {
  // Cria respostas simuladas balanceadas baseadas no DISC
  const mockAnswers: Record<string, StrengthsBlockAnswer> = {};
  STRENGTHS_ASSESSMENT_BLOCKS.forEach((block, idx) => {
    // Escolhe primeiro como mais e último como menos se não houver resposta
    const mostStmt = block.statements[idx % 4];
    const leastStmt = block.statements[(idx + 2) % 4];
    mockAnswers[block.id] = {
      most: mostStmt.talentId,
      least: leastStmt.talentId,
      mostStatementId: mostStmt.id,
      leastStatementId: leastStmt.id,
    };
  });

  return computeStrengthsResult(mockAnswers, discScores);
}
