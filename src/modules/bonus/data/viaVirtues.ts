import type {
  ComputedDimensionScore,
  ComputedViaVirtueSummary,
  ViaProfileBalanceSummary,
  ViaVirtueId,
} from '../types/bonus';

export interface ViaVirtueDefinition {
  id: ViaVirtueId;
  name: string;
  shortName: string;
  radarLines: string[];
  accentHex: string;
  essence: string;
  strengthIds: string[];
  highMeaning: string;
  moderateMeaning: string;
  lowMeaning: string;
  synergyStyle: string;
  developmentLever: string;
}

export const VIA_VIRTUE_DEFS: ViaVirtueDefinition[] = [
  {
    id: 'wisdom',
    name: 'Sabedoria e Conhecimento',
    shortName: 'Sabedoria',
    radarLines: ['Sabedoria e', 'Conhecimento'],
    accentHex: '#4F46E5',
    essence:
      'Forças cognitivas voltadas à aquisição, exploração e aplicação estratégica do conhecimento.',
    strengthIds: [
      'creativity',
      'curiosity',
      'judgment',
      'love-of-learning',
      'perspective',
    ],
    highMeaning:
      'Forte motor intelectual: tende a investigar hipóteses, aprender continuamente e estruturar decisões com clareza conceitual.',
    moderateMeaning:
      'Acesso equilibrado a recursos analíticos e curiosidade conforme a exigência prática do contexto.',
    lowMeaning:
      'Menor prioridade espontânea para abstração ou exploração teórica prolongada; prefere avançar por ação direta ou vínculo.',
    synergyStyle: 'clareza analítica, repertório conceitual e leitura de possibilidades',
    developmentLever:
      'Reservar 15 minutos em decisões complexas para levantar duas alternativas fora do caminho habitual antes de executar.',
  },
  {
    id: 'courage',
    name: 'Coragem',
    shortName: 'Coragem',
    radarLines: ['Coragem'],
    accentHex: '#EA580C',
    essence:
      'Forças emocionais que sustentam a vontade de agir, persistir e defender convicções diante de obstáculos.',
    strengthIds: ['valor', 'perseverance', 'integrity', 'zest'],
    highMeaning:
      'Alta energia de sustentação e posicionamento: sustenta entregas difíceis, mantém coerência ética e mobiliza vigor.',
    moderateMeaning:
      'Capacidade funcional de persistir e se posicionar nos momentos decisivos sem desgaste constante.',
    lowMeaning:
      'Menor acionamento automático de confronto direto ou vigor contínuo; tende a preferir ambientes mais previsíveis ou consensuais.',
    synergyStyle: 'firmeza de execução, autenticidade e tração para tirar planos do papel',
    developmentLever:
      'Transformar uma meta importante em microcompromisso público com prazo fechado nesta semana para exercitar sustentação firme.',
  },
  {
    id: 'humanity',
    name: 'Humanidade',
    shortName: 'Humanidade',
    radarLines: ['Humanidade'],
    accentHex: '#059669',
    essence:
      'Forças interpessoais ligadas a cuidado genuíno, vínculos próximos e leitura empática das pessoas.',
    strengthIds: ['capacity-for-love', 'kindness', 'social-intelligence'],
    highMeaning:
      'Sensibilidade relacional acentuada: constrói confiança rápido, percebe sutilezas emocionais e cuida do bem-estar alheio.',
    moderateMeaning:
      'Convívio cordial e disponível para apoiar pessoas próximas mantendo certa reserva seletiva.',
    lowMeaning:
      'Menor exposição afetiva automática no dia a dia; tende a priorizar tarefa, critério ou autonomia antes do contato próximo.',
    synergyStyle: 'escuta empática, calor humano e leitura precisa do clima emocional',
    developmentLever:
      'Praticar escuta ativa de 5 minutos em uma conversa relevante da semana validando o ponto de vista do outro antes de argumentar.',
  },
  {
    id: 'justice',
    name: 'Justiça',
    shortName: 'Justiça',
    radarLines: ['Justiça'],
    accentHex: '#0284C7',
    essence:
      'Forças cívicas que organizam a vida coletiva, a imparcialidade de critérios e a coordenação de grupos.',
    strengthIds: ['citizenship-teamwork', 'equity-fairness', 'leadership'],
    highMeaning:
      'Orientação nítida para o bem comum e regras claras: organiza esforços coletivos, protege a equidade e assume direção.',
    moderateMeaning:
      'Colaboração estável em grupo e respeito a acordos coletivos sem necessidade constante de liderar a frente.',
    lowMeaning:
      'Preferência por atuação mais autônoma ou interpessoal direta em vez de papéis formais de coordenação coletiva.',
    synergyStyle: 'senso de equidade, coesão de equipe e organização de objetivos comuns',
    developmentLever:
      'Assumir conscientemente a facilitação de um combinado de grupo ou revisão imparcial de critérios em um projeto próximo.',
  },
  {
    id: 'temperance',
    name: 'Temperança',
    shortName: 'Temperança',
    radarLines: ['Temperança'],
    accentHex: '#0D9488',
    essence:
      'Forças reguladoras que protegem contra excessos, promovem autocontrole, ponderação e flexibilidade emocional.',
    strengthIds: [
      'forgiveness-mercy',
      'modesty-humility',
      'prudence',
      'self-regulation',
    ],
    highMeaning:
      'Forte autorregulação e sobriedade decisória: pensa antes de agir, evita impulsos destrutivos e cultiva leveza sem vaidade.',
    moderateMeaning:
      'Contenção situacional equilibrada entre espontaneidade e planejamento de margens de segurança.',
    lowMeaning:
      'Menor freio automático de cautela ou rotina rígida; tende a operar com maior espontaneidade, risco ou exigência imediata.',
    synergyStyle: 'autorregulação, gestão de risco e estabilidade emocional de longo prazo',
    developmentLever:
      'Inserir um critério simples de pausa ("regra das 24h") antes de compromissos impulsivos ou decisões de alto impacto.',
  },
  {
    id: 'transcendence',
    name: 'Transcendência',
    shortName: 'Transcendência',
    radarLines: ['Transcendência'],
    accentHex: '#7C3AED',
    essence:
      'Forças que conectam a rotina a significado amplo, gratidão, apreciação estética, esperança e leveza.',
    strengthIds: [
      'appreciation-of-beauty',
      'gratitude',
      'hope-optimism',
      'humor-playfulness',
      'spirituality',
    ],
    highMeaning:
      'Forte conexão com propósito, vitalidade simbólica e perspectiva de futuro: renova o ânimo e enxerga valor no cotidiano.',
    moderateMeaning:
      'Repertório saudável de esperança, gratidão ou humor acionado principalmente em momentos de transição.',
    lowMeaning:
      'Postura mais pragmática e voltada ao concreto imediato, recorrendo menos a rituais simbólicos, contemplação ou otimismo expansivo.',
    synergyStyle: 'senso de propósito, renovação emocional e olhar inspirador sobre o futuro',
    developmentLever:
      'Registrar ao final de três dias da semana um avanço concreto pelo qual é grato(a) ou uma qualidade admirada no trabalho de alguém.',
  },
];

export const VIA_VIRTUE_BY_ID: Record<ViaVirtueId, ViaVirtueDefinition> =
  VIA_VIRTUE_DEFS.reduce((acc, v) => {
    acc[v.id] = v;
    return acc;
  }, {} as Record<ViaVirtueId, ViaVirtueDefinition>);

export const STRENGTH_TO_VIRTUE_MAP: Record<string, ViaVirtueDefinition> =
  VIA_VIRTUE_DEFS.reduce((acc, virtue) => {
    virtue.strengthIds.forEach((sid) => {
      acc[sid] = virtue;
    });
    return acc;
  }, {} as Record<string, ViaVirtueDefinition>);

function roundToOneDecimal(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computeViaVirtueSummaries(
  dimensions: ComputedDimensionScore[]
): ComputedViaVirtueSummary[] {
  const rankedByScore = [...dimensions].sort(
    (a, b) => (a.extra?.rank ?? 99) - (b.extra?.rank ?? 99) || b.score - a.score
  );
  const rankLookup = new Map<string, number>();
  rankedByScore.forEach((d, idx) => {
    rankLookup.set(d.dimensionId, d.extra?.rank ?? idx + 1);
  });

  const rawSummaries = VIA_VIRTUE_DEFS.map((virtue, canonicalIdx) => {
    const members = virtue.strengthIds
      .map((sid) => rankedByScore.find((d) => d.dimensionId === sid))
      .filter((d): d is ComputedDimensionScore => Boolean(d))
      .sort(
        (a, b) =>
          (rankLookup.get(a.dimensionId) ?? 99) -
          (rankLookup.get(b.dimensionId) ?? 99)
      );

    const count = members.length;
    const rawMean =
      count > 0
        ? members.reduce((sum, item) => sum + item.score, 0) / count
        : 4;
    const meanScore = roundToOneDecimal(rawMean);
    const meanPercentage = Math.max(
      0,
      Math.min(100, Math.round(((rawMean - 4) / 16) * 100))
    );
    const topStrengthCount = members.filter(
      (m) => (rankLookup.get(m.dimensionId) ?? 99) <= 5
    ).length;
    const bestStrengthRank =
      members.length > 0 ? rankLookup.get(members[0].dimensionId) ?? 99 : 99;

    return {
      virtueId: virtue.id,
      name: virtue.name,
      shortName: virtue.shortName,
      description: virtue.essence,
      accentHex: virtue.accentHex,
      strengthCount: count,
      meanScore,
      meanPercentage,
      rawMean,
      bestStrengthRank,
      canonicalIdx,
      topStrengthCount,
      strengthIds: members.map((m) => m.dimensionId),
    };
  });

  const sorted = [...rawSummaries].sort(
    (a, b) =>
      b.rawMean - a.rawMean ||
      b.topStrengthCount - a.topStrengthCount ||
      a.bestStrengthRank - b.bestStrengthRank ||
      a.canonicalIdx - b.canonicalIdx
  );

  return sorted.map((item, idx) => {
    let roleLabel: ComputedViaVirtueSummary['roleLabel'] = 'Eixo Intermediário';
    if (idx === 0) roleLabel = 'Virtude Dominante';
    else if (idx === 1) roleLabel = 'Virtude Secundária';
    else if (idx === sorted.length - 1) roleLabel = 'Menor Ativação';

    return {
      virtueId: item.virtueId,
      name: item.name,
      shortName: item.shortName,
      description: item.description,
      accentHex: item.accentHex,
      strengthCount: item.strengthCount,
      meanScore: item.meanScore,
      meanPercentage: item.meanPercentage,
      rank: idx + 1,
      topStrengthCount: item.topStrengthCount,
      roleLabel,
      strengthIds: item.strengthIds,
    };
  });
}

export function interpretVirtueInProfile(
  summary: ComputedViaVirtueSummary,
  dimensions: ComputedDimensionScore[]
): string {
  const def = VIA_VIRTUE_BY_ID[summary.virtueId];
  const members = summary.strengthIds
    .map((id) => dimensions.find((d) => d.dimensionId === id))
    .filter((d): d is ComputedDimensionScore => Boolean(d));
  const topMember = members[0];
  const baseMeaning =
    summary.meanPercentage >= 65
      ? def.highMeaning
      : summary.meanPercentage >= 45
      ? def.moderateMeaning
      : def.lowMeaning;

  const strengthSummary = topMember
    ? ` Destaque interno em ${topMember.shortName} (${topMember.score}/20 · ${
        topMember.extra?.rank ?? '—'
      }º lugar).`
    : '';

  return `${summary.roleLabel} · ${baseMeaning}${strengthSummary}`;
}

export function analyzeViaVirtueBalanceAndSynergies(
  dimensions: ComputedDimensionScore[],
  virtues: ComputedViaVirtueSummary[]
): ViaProfileBalanceSummary {
  const orderedVirtues = [...virtues].sort((a, b) => a.rank - b.rank);
  const dominantVirtue = orderedVirtues[0];
  const secondaryVirtue = orderedVirtues[1] ?? orderedVirtues[0];
  const lowestVirtue = orderedVirtues[orderedVirtues.length - 1] ?? orderedVirtues[0];

  const spreadPct = Math.max(
    0,
    dominantVirtue.meanPercentage - lowestVirtue.meanPercentage
  );
  const spreadScale = roundToOneDecimal(
    Math.max(0, dominantVirtue.meanScore - lowestVirtue.meanScore)
  );

  const balanceClassification: ViaProfileBalanceSummary['balanceClassification'] =
    spreadPct <= 14
      ? 'Equilíbrio Amplo'
      : spreadPct <= 26
      ? 'Diferenciação Moderada'
      : 'Foco Acentuado';

  const rankedStrengths = [...dimensions].sort(
    (a, b) => (a.extra?.rank ?? 99) - (b.extra?.rank ?? 99) || b.score - a.score
  );
  const top5 = rankedStrengths.slice(0, 5);

  const countByVirtue = new Map<ViaVirtueId, number>();
  top5.forEach((s) => {
    const v = STRENGTH_TO_VIRTUE_MAP[s.dimensionId];
    if (v) countByVirtue.set(v.id, (countByVirtue.get(v.id) ?? 0) + 1);
  });

  const top5VirtueDistribution = Array.from(countByVirtue.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([vId, count]) => `${count} em ${VIA_VIRTUE_BY_ID[vId].shortName}`)
    .join(' · ');

  const synergyPairs: ViaProfileBalanceSummary['synergyPairs'] = [];
  const lead = top5[0];
  const leadVirtue = lead ? STRENGTH_TO_VIRTUE_MAP[lead.dimensionId] : undefined;

  // Pair 1: Top #1 strength + highest Top 5 strength from a different virtue
  const crossPartner1 = top5.find((s) => {
    const v = STRENGTH_TO_VIRTUE_MAP[s.dimensionId];
    return v && leadVirtue && v.id !== leadVirtue.id;
  });

  if (lead && leadVirtue && crossPartner1) {
    const partnerVirtue = STRENGTH_TO_VIRTUE_MAP[crossPartner1.dimensionId]!;
    synergyPairs.push({
      title: `${lead.shortName} + ${crossPartner1.shortName}`,
      virtuesLabel: `${leadVirtue.shortName} × ${partnerVirtue.shortName}`,
      explanation: `Combina ${leadVirtue.synergyStyle} (${lead.shortName}, ${lead.score}/20) com ${partnerVirtue.synergyStyle} (${crossPartner1.shortName}, ${crossPartner1.score}/20), convertendo intenção em entrega consistente.`,
    });
  }

  // Pair 2: Dominant virtue vs Secondary virtue synergy
  const domDef = VIA_VIRTUE_BY_ID[dominantVirtue.virtueId];
  const secDef = VIA_VIRTUE_BY_ID[secondaryVirtue.virtueId];
  const secStrength = rankedStrengths.find(
    (s) => STRENGTH_TO_VIRTUE_MAP[s.dimensionId]?.id === secondaryVirtue.virtueId
  );

  if (dominantVirtue.virtueId !== secondaryVirtue.virtueId) {
    synergyPairs.push({
      title: `Eixo ${dominantVirtue.shortName} × ${secondaryVirtue.shortName}`,
      virtuesLabel: `${dominantVirtue.meanPercentage}% × ${secondaryVirtue.meanPercentage}%`,
      explanation: `Sua virtude dominante (${dominantVirtue.name}, média ${dominantVirtue.meanScore.toFixed(
        1
      )}/20) ganha tração prática quando apoiada por ${secondaryVirtue.name}${
        secStrength ? ` (liderada por ${secStrength.shortName}, ${secStrength.score}/20)` : ''
      }, integrando ${domDef.synergyStyle} a ${secDef.synergyStyle}.`,
    });
  }

  // Pair 3: Balance Bridge (Top strength supporting the least-activated virtue)
  const lowDef = VIA_VIRTUE_BY_ID[lowestVirtue.virtueId];
  if (lead && lowestVirtue.virtueId !== dominantVirtue.virtueId) {
    synergyPairs.push({
      title: `Ponte de Equilíbrio: ${lead.shortName} → ${lowestVirtue.shortName}`,
      virtuesLabel: `Diferença de ${spreadPct} p.p.`,
      explanation: `${lowestVirtue.name} aparece como eixo menos acionado hoje (${lowestVirtue.meanScore.toFixed(
        1
      )}/20 · ${lowestVirtue.meanPercentage}%). Em vez de forçar mudança brusca, use ${lead.shortName} como porta de entrada: ${lowDef.developmentLever}`,
    });
  }

  return {
    dominantVirtue,
    secondaryVirtue,
    lowestVirtue,
    spreadPct,
    spreadScale,
    balanceClassification,
    top5VirtueDistribution: top5VirtueDistribution || 'Distribuição equilibrada',
    synergyPairs,
  };
}
