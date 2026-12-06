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
      ? 'gosto por novidade, curiosidade e abertura para testar coisas diferentes (Busca de Novidade alta)'
      : scores.NS <= 40
      ? 'preferência por rotina conhecida, estabilidade e passo a passo previsível (Busca de Novidade baixa)'
      : 'equilíbrio entre buscar novidades e manter o que já funciona bem (Busca de Novidade moderada)';

  const haDesc =
    scores.HA >= 65
      ? 'cuidado grande para evitar riscos, erros e imprevistos (Evitação de Danos alta)'
      : scores.HA <= 40
      ? 'segurança para enfrentar riscos e pouca preocupação excessiva sob pressão (Evitação de Danos baixa)'
      : 'equilíbrio entre prudência diante de riscos e disposição para avançar (Evitação de Danos moderada)';

  const rdDesc =
    scores.RD >= 65
      ? 'sensibilidade forte às relações e valorização de retorno afetivo das pessoas (Dependência de Recompensa alta)'
      : scores.RD <= 40
      ? 'autonomia emocional e baixa necessidade de aprovação externa para decidir (Dependência de Recompensa baixa)'
      : 'boa troca com as pessoas, mantendo critério próprio nas decisões (Dependência de Recompensa moderada)';

  const pDesc =
    scores.P >= 65
      ? 'firmeza para insistir e continuar mesmo quando o caminho fica difícil (Persistência alta)'
      : 'dedicação ligada a resultados visíveis e metas de curto ou médio prazo';

  const sdDesc =
    scores.SD >= 65
      ? 'boa autonomia, clareza de objetivos e senso de responsabilidade pelas próprias escolhas (Autodireção alta)'
      : 'autonomia em desenvolvimento, que ganha força com metas claras e rotina acompanhada';

  const cDesc =
    scores.C >= 65
      ? 'empatia, respeito às diferenças e facilidade para cooperar em grupo (Cooperatividade alta)'
      : 'postura mais seletiva e prática na hora de construir acordos com outras pessoas';

  const stDesc =
    scores.ST >= 65
      ? 'busca por sentido maior, inspiração e conexão com valores que vão além da rotina (Autotranscendência alta)'
      : 'visão com os pés no chão, voltada para o que é concreto e útil no dia a dia';

  const perfilPsicologico = `Na parte do temperamento, que reúne as tendências mais espontâneas e automáticas (índice geral ${tempAvg}/100), o seu perfil combina ${nsDesc}, junto com ${haDesc}. No jeito de se relacionar e sustentar esforços, aparecem ${rdDesc} e ${pDesc}, formando o retrato do arquétipo "${archetype.name}".\n\nNa parte do caráter, que reflete escolhas, maturidade e valores construídos ao longo da vida (índice geral ${charAvg}/100), destacam-se ${sdDesc}, além de ${cDesc} e ${stDesc}. No modelo de C. Robert Cloninger, essa combinação mostra como você conduz seus impulsos naturais de acordo com o que considera importante.`;

  const pontosFortes: string[] = [
    ...archetype.strengths.slice(0, 2),
    scores.SD >= 65
      ? `Autodireção alta (${scores.SD}/100): clareza do que quer e responsabilidade sobre os próprios passos.`
      : scores.C >= 65
      ? `Cooperatividade alta (${scores.C}/100): facilidade para ouvir, mediar conversas e trabalhar em grupo.`
      : scores.P >= 65
      ? `Persistência forte (${scores.P}/100): capacidade de manter o foco mesmo em tarefas longas ou exigentes.`
      : `Equilíbrio entre fatores (${charAvg}/100 no caráter): flexibilidade para se ajustar a contextos diferentes.`,
  ];

  const desafiosCrescimento: string[] = [
    archetype.challenges[0] || 'Equilibrar a vontade de explorar ideias novas com constância nas entregas.',
    scores.HA >= 65
      ? `Dosar a Evitação de Danos (${scores.HA}/100) para que a cautela ajude a planejar sem travar a ação.`
      : scores.NS >= 75 && scores.P < 60
      ? `Transformar o gosto por novidade (NS ${scores.NS}/100) em entregas concluídas até o fim.`
      : archetype.challenges[1] || 'Alinhar seus objetivos pessoais com uma escuta clara das pessoas ao redor.',
  ];

  const dicasCarreiraRelacionamentos: string[] = [
    scores.NS >= 60
      ? 'Carreira: você tende a render melhor em ambientes dinâmicos, com autonomia para criar e espaço para aprender coisas novas.'
      : 'Carreira: você costuma ir bem em funções estruturadas, de médio e longo prazo, onde planejamento e constância fazem diferença.',
    scores.C >= 65 && scores.RD >= 60
      ? 'Relacionamentos: seu jeito acolhedor gera confiança rápido; lembre apenas de respeitar seu próprio limite de energia.'
      : 'Relacionamentos: falar com clareza o que espera da relação ajuda muito, especialmente na convivência com perfis complementares como "' +
        archetype.idealMatch +
        '".',
    `Desenvolvimento no TCI: use sua ${scores.SD >= 65 ? 'Autodireção alta' : 'Persistência prática'} no dia a dia para equilibrar reações rápidas com decisões pensadas.`,
    `Troca complementar: conviver e trabalhar com pessoas próximas de "${archetype.idealMatch}" ajuda a enxergar ângulos que você normalmente não nota.`,
  ];

  const reflections: Record<string, string> = {
    visionario:
      'A liberdade rende mais frutos quando a curiosidade por novos caminhos caminha junto com disciplina para concluir o que importa.',
    empata:
      'Cuidar bem das pessoas fica muito mais leve quando você também respeita os seus próprios limites.',
    estrategista:
      'Cada passo bem planejado transforma metas distantes em resultados reais e consistentes ao longo do tempo.',
    idealista:
      'Quando a sensibilidade e os valores profundos encontram espaço na rotina prática, boas ideias viram atitudes concretas.',
    pragmatico:
      'Manter a calma nos dias difíceis é uma força valiosa; somada à escuta atenta das pessoas, torna sua liderança ainda mais sólida.',
  };

  return {
    perfilPsicologico,
    pontosFortes,
    desafiosCrescimento,
    dicasCarreiraRelacionamentos,
    reflexaoInspiradora:
      reflections[archetype.id] ||
      'O temperamento mostra de onde partimos de forma natural; o caráter é o que escolhemos construir todos os dias.',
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
    `Boa sintonia em ${sortedClosest[0].label} (${sortedClosest[0].uVal} vs ${sortedClosest[0].tVal}), criando entendimento fácil nessa área.`,
    `Proximidade em ${sortedClosest[1].label} (${sortedClosest[1].uVal} vs ${sortedClosest[1].tVal}), o que ajuda a alinhar ritmo e expectativas.`,
    compatibilidadeGeral >= 70
      ? 'Bons níveis de Autodireção e Cooperatividade ajudam a resolver divergências com conversa aberta.'
      : 'As diferenças de temperamento podem se completar bem quando os dois conversam com clareza.',
  ];

  const pontosAtencao: string[] = [
    `Diferença maior em ${sortedWidest[0].label} (${sortedWidest[0].uVal} vs ${sortedWidest[0].tVal}): vale alinhar expectativas sobre ritmo e jeito de reagir.`,
    `Distância em ${sortedWidest[1].label} (${sortedWidest[1].uVal} vs ${sortedWidest[1].tVal}): pode gerar ruído se um achar o outro lento ou apressado demais.`,
  ];

  const targetName = target.name;
  const targetArch = 'archetype' in target ? target.archetype : target.name;

  const conselhoComunicacao =
    sortedWidest[0].key === 'NS'
      ? `Ao conversar com ${targetName}, junte ideias novas com passos concretos e seguros para ninguém se sentir solto ou travado.`
      : sortedWidest[0].key === 'HA'
      ? `Com ${targetName}, escute primeiro os cuidados e riscos apontados antes de propor decisões rápidas.`
      : sortedWidest[0].key === 'RD' || sortedWidest[0].key === 'C'
      ? `Ouça com atenção e dê retornos claros e respeitosos para manter a confiança com ${targetName}.`
      : `Combinem objetivos claros e pontos simples de acompanhamento para trabalhar bem com ${targetName}.`;

  const resumoNarrativo = `A combinação entre ${userProfile.name} (${userProfile.archetype}) e ${targetName} (${targetArch}) marca ${compatibilidadeGeral}% de afinidade no TCI. O ponto mais próximo em ${sortedClosest[0].label} facilita a conversa no dia a dia, enquanto a diferença em ${sortedWidest[0].label} mostra onde um pode aprender com o jeito do outro.\n\nNo modelo de Cloninger, quando há boa base de Autodireção e Cooperatividade, até perfis bem diferentes conseguem transformar contrastes de ritmo ou cautela em parceria produtiva.`;

  return {
    compatibilidadeGeral,
    pontosFortes,
    pontosAtencao,
    conselhoComunicacao,
    resumoNarrativo,
  };
}
