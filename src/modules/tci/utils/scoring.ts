import { TCI_QUESTIONS } from '../data/tciQuestions';
import { TCI_ARCHETYPES } from '../data/archetypes';
import {
  Archetype,
  CompatibilityResult,
  ReferenceProfile,
  TciAnalysis,
  TciScores,
} from '../types/tci';

export function calculateTciScores(answers: Record<number, number>): TciScores {
  const dimSums: Record<string, { total: number; count: number }> = {
    NS: { total: 0, count: 0 },
    HA: { total: 0, count: 0 },
    RD: { total: 0, count: 0 },
    P: { total: 0, count: 0 },
    SD: { total: 0, count: 0 },
    C: { total: 0, count: 0 },
    ST: { total: 0, count: 0 },
  };

  TCI_QUESTIONS.forEach((q) => {
    let val = answers[q.id] ?? 3;
    if (q.reverse) {
      val = 6 - val;
    }
    const normalized = ((val - 1) / 4) * 100;
    dimSums[q.dimension].total += normalized;
    dimSums[q.dimension].count += 1;
  });

  return {
    NS: Math.round(dimSums.NS.total / dimSums.NS.count),
    HA: Math.round(dimSums.HA.total / dimSums.HA.count),
    RD: Math.round(dimSums.RD.total / dimSums.RD.count),
    P: Math.round(dimSums.P.total / dimSums.P.count),
    SD: Math.round(dimSums.SD.total / dimSums.SD.count),
    C: Math.round(dimSums.C.total / dimSums.C.count),
    ST: Math.round(dimSums.ST.total / dimSums.ST.count),
  };
}

export function matchClosestArchetype(scores: TciScores): Archetype {
  let closest = TCI_ARCHETYPES[0];
  let minDiff = Infinity;

  TCI_ARCHETYPES.forEach((arch) => {
    let diff = 0;
    (Object.keys(scores) as Array<keyof TciScores>).forEach((k) => {
      diff += Math.abs(scores[k] - arch.scores[k]);
    });
    if (diff < minDiff) {
      minDiff = diff;
      closest = arch;
    }
  });

  return closest;
}

export function buildTciPsychometricAnalysis(
  scores: TciScores,
  archetype: Archetype
): TciAnalysis {
  const tempAvg = Math.round((scores.NS + scores.P + (100 - scores.HA) + scores.RD) / 4);
  const charAvg = Math.round((scores.SD + scores.C + scores.ST) / 3);

  const nsDesc =
    scores.NS >= 65
      ? 'elevada abertura exploratória e apetite por novos estímulos (NS alto)'
      : scores.NS <= 40
      ? 'preferência por estabilidade, previsibilidade e método consolidado (NS baixo)'
      : 'equilíbrio adaptativo entre inovação e preservação de rotinas (NS moderado)';

  const haDesc =
    scores.HA >= 65
      ? 'forte radar preventivo diante de riscos e incertezas (HA alto)'
      : scores.HA <= 40
      ? 'elevada autoconfiança operacional e baixa reatividade ansiosa sob pressão (HA baixo)'
      : 'prudência situacional equilibrada entre cautela e ousadia (HA moderado)';

  const rdDesc =
    scores.RD >= 65
      ? 'alta ressonância afetiva e sensibilidade a vínculos interpessoais (RD alto)'
      : scores.RD <= 40
      ? 'autonomia emocional e baixa dependência de validação externa (RD baixo)'
      : 'reciprocidade social dosada com independência de critério (RD moderado)';

  const pDesc =
    scores.P >= 65
      ? 'tenacidade consistente e sustentação do esforço diante de obstáculos (P alto)'
      : 'ritmo de dedicação orientado por retorno perceptível e foco de curto/médio prazo';

  const sdDesc =
    scores.SD >= 65
      ? 'amadurecimento executivo e alto senso de protagonismo e autorresponsabilidade (SD alto)'
      : 'autonomia em construção, beneficiando-se de metas claras e rotinas de prestação de contas';

  const cDesc =
    scores.C >= 65
      ? 'elevada empatia, tolerância e orientação genuína para cooperação social (C alto)'
      : 'postura seletiva e pragmática na construção de acordos interpessoais';

  const stDesc =
    scores.ST >= 65
      ? 'ampla percepção de sentido transcendente, inspiração e conexão com o todo (ST alto)'
      : 'visão ancorada na realidade concreta, objetividade empírica e aplicabilidade prática';

  const perfilPsicologico = `No eixo temperamental hereditário (índice de vitalidade ${tempAvg}/100), seu sistema neuropsicobiológico combina ${nsDesc}, acompanhada por ${haDesc}. Na dimensão relacional e volitiva, observa-se ${rdDesc} e ${pDesc}, configurando a assinatura central do arquétipo "${archetype.name}".\n\nNo eixo do caráter maduro (índice integrado ${charAvg}/100), destaca-se ${sdDesc}, somada a ${cDesc} e ${stDesc}. Na teoria psicobiológica de C. Robert Cloninger, essa arquitetura indica como suas tendências automáticas de temperamento são reguladas e direcionadas por valores conscientes e propósito de vida.`;

  const pontosFortes: string[] = [
    ...archetype.strengths.slice(0, 2),
    scores.SD >= 65
      ? `Autodireção sólida (${scores.SD}/100): clareza de propósito e assunção plena de responsabilidade.`
      : scores.C >= 65
      ? `Cooperatividade elevada (${scores.C}/100): habilidade natural para mediar grupos com empatia.`
      : scores.P >= 65
      ? `Persistência notável (${scores.P}/100): capacidade de manter foco consistente em metas exigentes.`
      : `Equilíbrio dimensional (${charAvg}/100 no eixo do caráter): flexibilidade para transitar entre diferentes demandas.`,
  ];

  const desafiosCrescimento: string[] = [
    archetype.challenges[0] || 'Equilibrar energia exploratória com constância operacional.',
    scores.HA >= 65
      ? `Calibrar a Evitação de Danos (${scores.HA}/100) para transformar antecipação excessiva em ação experimental gradual.`
      : scores.NS >= 75 && scores.P < 60
      ? `Converter o alto impulso por novidade (NS ${scores.NS}/100) em ciclos fechados de entrega e persistência.`
      : archetype.challenges[1] || 'Aprofundar o alinhamento entre metas pessoais e escuta ativa em equipe.',
  ];

  const dicasCarreiraRelacionamentos: string[] = [
    scores.NS >= 60
      ? 'Carreira: busque ambientes dinâmicos com autonomia criativa e projetos de fronteira onde sua curiosidade gere valor real.'
      : 'Carreira: prospere em funções estruturadas de longo horizonte onde planejamento, consistência e confiabilidade são diferenciais.',
    scores.C >= 65 && scores.RD >= 60
      ? 'Relacionamentos: sua escuta acolhedora é um imã de confiança; lembre-se apenas de preservar limites claros de energia emocional.'
      : 'Relacionamentos: exercite a comunicação explícita de expectativas e valorize perfis complementares (como ' +
        archetype.idealMatch +
        ').',
    `Desenvolvimento TCI: utilize sua ${scores.SD >= 65 ? 'Autodireção elevada' : 'Persistência prática'} como alavanca diária para harmonizar impulsos automáticos com escolhas conscientes.`,
    `Sinergia Complementar: parcerias com perfis próximos a "${archetype.idealMatch}" ampliam seus pontos cegos naturais.`,
  ];

  const reflections: Record<string, string> = {
    visionario:
      'A verdadeira liberdade nasce quando a curiosidade que explora novos horizontes caminha de mãos dadas com a autodireção que constrói legados duradouros.',
    empata:
      'Cuidar do outro com profundidade só se torna sustentável quando você reserva o mesmo respeito e cuidado aos seus próprios limites internos.',
    estrategista:
      'A excelência silenciosa de cada passo planejado transforma grandes ambições em conquistas sólidas e inabaláveis no tempo.',
    idealista:
      'Quando a profundidade contemplativa encontra os pés firmes no cotidiano, a inspiração deixa de ser refúgio e passa a transformar a realidade.',
    pragmatico:
      'A serenidade diante da tempestade é uma força rara; somada à empatia deliberada, converte coragem individual em liderança admirável.',
  };

  return {
    perfilPsicologico,
    pontosFortes,
    desafiosCrescimento,
    dicasCarreiraRelacionamentos,
    reflexaoInspiradora:
      reflections[archetype.id] ||
      'Temperamento é o ponto de partida biológico; caráter é a obra consciente que escolhemos esculpir todos os dias.',
  };
}

export function calculateTciCompatibility(
  userProfile: { name: string; scores: TciScores; archetype: string },
  target: ReferenceProfile | Archetype
): CompatibilityResult {
  const dims: Array<{ key: keyof TciScores; label: string }> = [
    { key: 'NS', label: 'Busca de Novidade (NS)' },
    { key: 'HA', label: 'Evitação de Danos (HA)' },
    { key: 'RD', label: 'Dependência de Recompensa (RD)' },
    { key: 'P', label: 'Persistência (P)' },
    { key: 'SD', label: 'Autodireção (SD)' },
    { key: 'C', label: 'Cooperatividade (C)' },
    { key: 'ST', label: 'Autotranscendência (ST)' },
  ];

  // Similarity in character (SD, C, ST) weighs heavily for long-term harmony,
  // while temperament differences can be either complementary or create friction.
  let weightedDistance = 0;
  const diffs: { key: keyof TciScores; label: string; diff: number; uVal: number; tVal: number }[] =
    [];

  dims.forEach((d) => {
    const uVal = userProfile.scores[d.key];
    const tVal = target.scores[d.key];
    const diff = Math.abs(uVal - tVal);
    const weight = d.key === 'SD' || d.key === 'C' ? 1.4 : d.key === 'ST' ? 1.1 : 0.85;
    weightedDistance += diff * weight;
    diffs.push({ key: d.key, label: d.label, diff, uVal, tVal });
  });

  const maxPossible = 100 * (1.4 + 1.4 + 1.1 + 0.85 * 4);
  const rawCompat = Math.round(100 - (weightedDistance / maxPossible) * 100);
  // Bonus synergy when both share high SD or C
  const maturityBonus =
    (userProfile.scores.SD >= 65 && target.scores.SD >= 65 ? 5 : 0) +
    (userProfile.scores.C >= 65 && target.scores.C >= 65 ? 5 : 0);
  const compatibilidadeGeral = Math.max(32, Math.min(98, rawCompat + maturityBonus));

  const sortedClosest = [...diffs].sort((a, b) => a.diff - b.diff);
  const sortedWidest = [...diffs].sort((a, b) => b.diff - a.diff);

  const pontosFortes: string[] = [
    `Alta sintonia em ${sortedClosest[0].label} (${sortedClosest[0].uVal} vs ${sortedClosest[0].tVal}): base natural de entendimento mútuo.`,
    `Convergência em ${sortedClosest[1].label} (${sortedClosest[1].uVal} vs ${sortedClosest[1].tVal}): facilita alinhamento de ritmo e expectativas.`,
    compatibilidadeGeral >= 70
      ? 'Maturidade complementar entre Autodireção e Cooperatividade favorece resolução construtiva de impasses.'
      : 'Contrastes temperamentais oferecem complementaridade estratégica quando há diálogo transparente.',
  ];

  const pontosAtencao: string[] = [
    `Diferença acentuada em ${sortedWidest[0].label} (${sortedWidest[0].uVal} vs ${sortedWidest[0].tVal}): exige calibragem de expectativas sobre ritmo e reação emocional.`,
    `Divergência em ${sortedWidest[1].label} (${sortedWidest[1].uVal} vs ${sortedWidest[1].tVal}): pode gerar ruídos caso cada lado interprete o estilo do outro como rigidez ou impulsividade.`,
  ];

  const targetName = target.name;
  const targetArch = 'archetype' in target ? target.archetype : target.name;

  const conselhoComunicacao =
    sortedWidest[0].key === 'NS'
      ? `Equilibre inovação e previsibilidade ao dialogar com ${targetName}: apresente novas ideias acompanhadas de passos concretos de segurança.`
      : sortedWidest[0].key === 'HA'
      ? `Ao interagir com ${targetName}, valide percepções de risco antes de propor decisões rápidas, criando um clima psicologicamente seguro.`
      : sortedWidest[0].key === 'RD' || sortedWidest[0].key === 'C'
      ? `Pratique escuta ativa explícita e dê retornos claros e afetivos para manter a confiança alinhada com ${targetName}.`
      : `Estabeleça objetivos compartilhados e critérios objetivos de acompanhamento para potencializar a parceria com ${targetName}.`;

  const resumoNarrativo = `A relação entre ${userProfile.name} (${userProfile.archetype}) e ${targetName} (${targetArch}) alcança um índice global de afinidade TCI de ${compatibilidadeGeral}%. Enquanto o eixo de maior convergência em ${sortedClosest[0].label} cria fluidez imediata de diálogo, a diferença em ${sortedWidest[0].label} atua como polo complementar de aprendizagem mútua.\n\nNo modelo psicobiológico de Cloninger, duplas sustentadas por Autodireção e Cooperatividade transformam contrastes de temperamento em força criativa, evitando que diferenças naturais de energia ou cautela se convertam em atritos recorrentes.`;

  return {
    compatibilidadeGeral,
    pontosFortes,
    pontosAtencao,
    conselhoComunicacao,
    resumoNarrativo,
  };
}
