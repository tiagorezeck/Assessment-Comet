import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';
import { DISC_BAND_LIMITS } from '../../utils/discScale';
import {
  InterrelationCategory,
  InterrelationCategoryMeta,
  InterrelationPair,
  InterrelationReport,
  TeamInterrelationMetrics,
} from './types';

// Metadados visuais oficiais das 5 categorias de inter-relação
// Metadados visuais oficiais das 4 categorias de inter-relação do Assessment COMET
export const INTERRELATION_CATEGORIES: Record<InterrelationCategory, InterrelationCategoryMeta> = {
  convergente: {
    id: 'convergente',
    label: 'Convergente',
    colorHex: '#10B981', // Verde esmeralda
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800',
    lineColor: '#10B981',
    description: 'Perfis com ritmos e prioridades similares, favorecendo empatia natural, entendimento mútuo e previsibilidade.',
  },
  cooperativa: {
    id: 'cooperativa',
    label: 'Cooperativa',
    colorHex: '#2563EB', // Azul vibrante
    badgeBg: 'bg-blue-50 dark:bg-blue-950/50',
    badgeText: 'text-blue-700 dark:text-blue-300',
    badgeBorder: 'border-blue-200 dark:border-blue-800',
    lineColor: '#2563EB',
    description: 'Diferenças comportamentais que se complementam funcionalmente, fortalecendo a divisão de trabalho e a entrega mútua.',
  },
  contrastante: {
    id: 'contrastante',
    label: 'Contrastante',
    colorHex: '#8B5CF6', // Roxo / Violeta
    badgeBg: 'bg-purple-50 dark:bg-purple-950/50',
    badgeText: 'text-purple-700 dark:text-purple-300',
    badgeBorder: 'border-purple-200 dark:border-purple-800',
    lineColor: '#8B5CF6',
    description: 'Diferenças expressivas de perspectiva e ritmo que trazem visão plural e amplitude ao time.',
  },
  confrontativo: {
    id: 'confrontativo',
    label: 'Confrontativo',
    colorHex: '#EF4444', // Vermelho
    badgeBg: 'bg-rose-50 dark:bg-rose-950/50',
    badgeText: 'text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-200 dark:border-rose-800',
    lineColor: '#EF4444',
    description: 'Relação com potenciais divergências de ritmo, controle ou critérios sob pressão; requer gestão ativa e combinados claros.',
  },
  similaridade: {
    id: 'similaridade',
    label: 'Convergente',
    colorHex: '#10B981',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800',
    lineColor: '#10B981',
    description: 'Perfis com ritmos e prioridades similares, favorecendo empatia natural e previsibilidade.',
  },
  complementaridade: {
    id: 'complementaridade',
    label: 'Cooperativa',
    colorHex: '#2563EB',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/50',
    badgeText: 'text-blue-700 dark:text-blue-300',
    badgeBorder: 'border-blue-200 dark:border-blue-800',
    lineColor: '#2563EB',
    description: 'Perfis distintos com competências que se equilibram, ampliando a capacidade de entrega do par.',
  },
  contraste: {
    id: 'contraste',
    label: 'Contrastante',
    colorHex: '#8B5CF6',
    badgeBg: 'bg-purple-50 dark:bg-purple-950/50',
    badgeText: 'text-purple-700 dark:text-purple-300',
    badgeBorder: 'border-purple-200 dark:border-purple-800',
    lineColor: '#8B5CF6',
    description: 'Diferenças expressivas de perspectiva e ritmo que demandam alinhamento, mas trazem visão plural.',
  },
  atencao: {
    id: 'atencao',
    label: 'Confrontativo',
    colorHex: '#EF4444',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/50',
    badgeText: 'text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-200 dark:border-rose-800',
    lineColor: '#EF4444',
    description: 'Relação com potenciais divergências de ritmo, controle ou critérios sob pressão; requer gestão ativa.',
  },
  inconclusiva: {
    id: 'inconclusiva',
    label: 'Análise Inconclusiva',
    colorHex: '#94A3B8',
    badgeBg: 'bg-slate-50 dark:bg-slate-800',
    badgeText: 'text-slate-600 dark:text-slate-400',
    badgeBorder: 'border-slate-200 dark:border-slate-700',
    lineColor: '#94A3B8',
    description: 'Dados insuficientes ou pontuações lineares que não permitem classificar com confiabilidade.',
  },
};

/**
 * Cria identificador único e canônico para o par de colaboradores
 * Colaborador A + B === B + A
 */
export function getPairKey(idA: string, idB: string): string {
  return [idA, idB].sort().join('__');
}

/**
 * LÓGICA CENTRAL DE CLASSIFICAÇÃO DISC (Seção 6.5)
 * Avalia pontuações reais, intensidade dos fatores, gaps de ritmo e potenciais gatilhos de atrito.
 */
export function classificarInterrelacao(
  memberA: CompletedTestRecord,
  memberB: CompletedTestRecord
): { category: InterrelationCategory; reason: string; synergyScore: number; tensionScore: number } {
  // 1. Validação de integridade dos dados
  if (!memberA.scores || !memberB.scores || !memberA.primaryStyle || !memberB.primaryStyle) {
    return {
      category: 'inconclusiva',
      reason: 'Faltam dados de pontuações DISC completas para um ou ambos os colaboradores.',
      synergyScore: 50,
      tensionScore: 50,
    };
  }

  const sA = memberA.scores;
  const sB = memberB.scores;
  const styleA = memberA.primaryStyle;
  const styleB = memberB.primaryStyle;

  // Verifica se as pontuações são todas zero ou nulas
  const totalA = sA.D + sA.I + sA.S + sA.C;
  const totalB = sB.D + sB.I + sB.S + sB.C;
  if (totalA === 0 || totalB === 0) {
    return {
      category: 'inconclusiva',
      reason: 'As pontuações registradas estão zeradas ou incompletas.',
      synergyScore: 50,
      tensionScore: 50,
    };
  }

  // 2. Gaps de pontuação eixo a eixo
  const deltaD = Math.abs(sA.D - sB.D);
  const deltaI = Math.abs(sA.I - sB.I);
  const deltaS = Math.abs(sA.S - sB.S);
  const deltaC = Math.abs(sA.C - sB.C);

  // 3. Regras de "Confrontativo" (Atenção a Atritos / Vermelho) — Situações de alta fricção comportamental sob pressão
  // Caso 3.1: Dois perfis D com alta intensidade (disputa direta por comando e controle)
  if (
    styleA === 'D' &&
    styleB === 'D' &&
    sA.D >= DISC_BAND_LIMITS.MUITO_ALTO_MIN &&
    sB.D >= DISC_BAND_LIMITS.MUITO_ALTO_MIN
  ) {
    return {
      category: 'confrontativo',
      reason: 'Ambos possuem estilo primário de Dominância com alta intensidade, o que pode suscitar disputa velada por controle, sobreposição de autoridade e decisões unilaterais.',
      synergyScore: 68,
      tensionScore: 88,
    };
  }

  // Caso 3.2: D com S onde há extrema assimetria de ritmo e urgência (D >= 78 e S >= 78)
  if (
    ((styleA === 'D' && styleB === 'S') || (styleA === 'S' && styleB === 'D')) &&
    (sA.D >= 78 || sB.D >= 78) &&
    (sA.S >= 78 || sB.S >= 78)
  ) {
    return {
      category: 'confrontativo',
      reason: 'Forte descompasso entre a urgência agressiva de Dominância e o ritmo cauteloso e reflexivo de Estabilidade, gerando risco de atropelo ou percepção de lentidão.',
      synergyScore: 65,
      tensionScore: 82,
    };
  }

  // Caso 3.3: I com C onde a informalidade extrema colide com rigor analítico intransigente (I >= 78 e C >= 78)
  if (
    ((styleA === 'I' && styleB === 'C') || (styleA === 'C' && styleB === 'I')) &&
    (sA.I >= 78 || sB.I >= 78) &&
    (sA.C >= 78 || sB.C >= 78)
  ) {
    return {
      category: 'confrontativo',
      reason: 'Divergência expressiva entre a informalidade e intuição de Influência e o escrutínio técnico detalhista de Conformidade sob prazos curtos.',
      synergyScore: 66,
      tensionScore: 80,
    };
  }

  // 4. Regras de "Convergente" (Verde) — Perfis com o mesmo estilo primário
  if (styleA === styleB) {
    let reason = `Ambos compartilham o estilo primário ${styleA}, favorecendo compreensão mútua, linguagem comum e facilidade de alinhamento.`;
    if (styleA === 'I') reason += ' Alta sinergia social, entusiasmo contagiante e ritmo comunicativo expansivo.';
    if (styleA === 'S') reason += ' Clima de trabalho calmo, cooperação leal, paciência e previsibilidade operacional.';
    if (styleA === 'C') reason += ' Padrão compartilhado de rigor técnico, documentação meticulosa e controle de conformidade.';
    if (styleA === 'D') reason += ' Foco comum em metas diretas, velocidade de execução e determinação.';

    return {
      category: 'convergente',
      reason,
      synergyScore: 84,
      tensionScore: 32,
    };
  }

  // 5. Regras de "Cooperativa" (Azul) — Eixos clássicos de compensação e alavancagem
  const isComplementaryPair =
    (styleA === 'D' && styleB === 'I') || (styleA === 'I' && styleB === 'D') ||
    (styleA === 'D' && styleB === 'C') || (styleA === 'C' && styleB === 'D') ||
    (styleA === 'I' && styleB === 'S') || (styleA === 'S' && styleB === 'I') ||
    (styleA === 'S' && styleB === 'C') || (styleA === 'C' && styleB === 'S');

  if (isComplementaryPair) {
    let reason = 'Diferenças comportamentais que se complementam funcionalmente na divisão de tarefas.';
    if ((styleA === 'D' && styleB === 'I') || (styleA === 'I' && styleB === 'D')) {
      reason = 'Combinação de alta tração executiva e direcionamento (D) com engajamento relacional e mobilização de pessoas (I).';
    } else if ((styleA === 'D' && styleB === 'C') || (styleA === 'C' && styleB === 'D')) {
      reason = 'Combinação de velocidade decisória e coragem (D) com mitigação de riscos e precisão analítica (C).';
    } else if ((styleA === 'I' && styleB === 'S') || (styleA === 'S' && styleB === 'I')) {
      reason = 'Combinação de expansividade comunicativa e entusiasmo (I) com sustentação paciente, acolhimento e empatia (S).';
    } else if ((styleA === 'S' && styleB === 'C') || (styleA === 'C' && styleB === 'S')) {
      reason = 'Combinação de estabilidade operacional e foco humano (S) com método sistemático e controle de qualidade (C).';
    }

    return {
      category: 'cooperativa',
      reason,
      synergyScore: 88,
      tensionScore: 38,
    };
  }

  // 6. Regras de "Contrastante" (Roxo) — Diferenças expressivas de prioridades que trazem amplitude
  const isContrastPair =
    (styleA === 'I' && styleB === 'C') || (styleA === 'C' && styleB === 'I') ||
    (styleA === 'D' && styleB === 'S') || (styleA === 'S' && styleB === 'D');

  if (isContrastPair) {
    return {
      category: 'contrastante',
      reason: 'Estilos diametralmente opostos que ampliam as perspectivas da equipe, desde que haja regras claras de comunicação e respeito mútuo ao ritmo alheio.',
      synergyScore: 74,
      tensionScore: 55,
    };
  }

  // Fallback padrão seguro
  return {
    category: 'cooperativa',
    reason: 'Perfis combinados com bom potencial de cooperação funcional mediante alinhamento de rotinas.',
    synergyScore: 75,
    tensionScore: 45,
  };
}

/**
 * GERADOR DE RELATÓRIO COMPLETO DE INTER-RELAÇÃO (Seção 9)
 * Produz as 9 seções obrigatórias utilizando nomes reais e orientação direcional respeitosa.
 */
export function gerarRelatorioInterrelacao(
  memberA: CompletedTestRecord,
  memberB: CompletedTestRecord
): InterrelationReport {
  const classification = classificarInterrelacao(memberA, memberB);
  const categoryMeta = INTERRELATION_CATEGORIES[classification.category];
  const pairId = getPairKey(memberA.id, memberB.id);

  const nameA = memberA.participantName;
  const nameB = memberB.participantName;
  const styleA = memberA.primaryStyle;
  const styleB = memberB.primaryStyle;
  const blendA = memberA.blendKey || styleA;
  const blendB = memberB.blendKey || styleB;

  // 2. Como esses perfis podem se relacionar
  let comoSeRelacionam = '';
  if (classification.category === 'similaridade') {
    comoSeRelacionam = `${nameA} e ${nameB} compartilham a predominância do estilo ${styleA}. No dia a dia, essa convergência proporciona uma leitura rápida de intenções, afinidade espontânea sobre o ritmo de trabalho e menor atrito inicial na tomada de decisões. Contudo, por terem os mesmos pontos cegos, devem atentar para não deixar de lado aspectos complementares (como prazos detalhados ou acolhimento relacional).`;
  } else if (classification.category === 'complementaridade') {
    comoSeRelacionam = `${nameA} (${styleA}) e ${nameB} (${styleB}) formam uma dupla de competências complementares. Enquanto um tende a impulsionar o avanço sob determinada perspectiva (ação, relacionamento, estabilidade ou método), o outro assegura que os fatores secundários não sejam negligenciados. A convivência flui com naturalidade quando cada um tem clareza de onde sua fortaleza é mais necessária.`;
  } else if (classification.category === 'contraste') {
    comoSeRelacionam = `${nameA} (${styleA}) e ${nameB} (${styleB}) operam em polos comportamentais bastante distintos. Suas percepções de urgência, forma de priorizar tarefas e necessidades de validação diferem. Quando essa diversidade é bem administrada, a dupla se torna blindada contra decisões precipitadas ou míopes, cobrindo tanto a visão panorâmica quanto a sustentação minuciosa.`;
  } else if (classification.category === 'atencao') {
    comoSeRelacionam = `A interação entre ${nameA} e ${nameB} reúne intensidades comportamentais que podem colidir sob pressão ou cobrança por resultados. O estilo de ${nameA} (${styleA}) pode ser interpretado pelo colega (${nameB}, ${styleB}) de maneira defensiva caso não haja acordos de convivência claros. A gestão próxima e o alinhamento de escopos são cruciais para evitar desgaste de energia.`;
  } else {
    comoSeRelacionam = `A relação entre ${nameA} e ${nameB} apresenta parâmetros neutros de interação, exigindo observação empírica por parte da liderança para validar os pontos de maior sinergia na prática.`;
  }

  // 3. Pontos fortes da relação
  const pontosFortes: string[] = [];
  if (styleA === 'D' || styleB === 'D') {
    pontosFortes.push('Capacidade de superar obstáculos com firmeza e não deixar projetos emperrados.');
  }
  if (styleA === 'I' || styleB === 'I') {
    pontosFortes.push('Energia para construir pontes, comunicar entregas e contagiar os demais membros do time.');
  }
  if (styleA === 'S' || styleB === 'S') {
    pontosFortes.push('Lealdade operacional, empatia e paciência para acompanhar processos até o final.');
  }
  if (styleA === 'C' || styleB === 'C') {
    pontosFortes.push('Rigor analítico, conformidade técnica e proteção contra falhas operacionais ou retrabalho.');
  }
  if (classification.category === 'complementaridade') {
    pontosFortes.push('Divisão natural de papéis entre visão executiva e execução de bastidores.');
  }
  if (classification.category === 'similaridade') {
    pontosFortes.push('Rápido alinhamento de expectativas e menor esforço na decodificação de mensagens.');
  }

  // 4. Pontos de atenção
  const pontosAtencao: string[] = [];
  const cat = classification.category;
  if (cat === 'confrontativo' || cat === 'atencao') {
    pontosAtencao.push('Risco de disputa por território ou imposição de ritmos que sobrecarreguem o colega.');
    pontosAtencao.push('Possível comunicação reativa em reuniões sob pressão, com falas duras ou silêncio defensivo.');
    pontosAtencao.push('Competição direta por controle, ritmo ou prioridade em entregas críticas.');
  } else if (cat === 'contrastante' || cat === 'contraste') {
    pontosAtencao.push('Sensação de que o colega está "indo rápido demais" ou "demorando excessivamente para agir".');
    pontosAtencao.push('Necessidade de traduzir termos e intenções para que divergência de ideias não pareça divergência pessoal.');
  } else if (cat === 'convergente' || cat === 'similaridade') {
    pontosAtencao.push('Pontos cegos compartilhados: podem ignorar juntos etapas que nenhum dos dois gosta de executar.');
    pontosAtencao.push('Risco de reforço mútuo de comportamentos excessivos (pressa excessiva, otimismo ingênuo, hesitação ou lentidão).');
  } else {
    pontosAtencao.push('Alinhar prazos e formatos de entrega antes de iniciar iniciativas de grande vulto.');
    pontosAtencao.push('Estabelecer pontos de checagem regulares para que pequenos desalinhamentos não acumulem.');
  }

  // 5. Guia Prático de Comunicação: A para B (Como A deve falar com B)
  const guiaComunicaoAparaB = getDirectionalGuide(nameA, styleA, nameB, styleB);

  // 6. Guia Prático de Comunicação: B para A (Como B deve falar com A - distinto e personalizado!)
  const guiaComunicaoBparaA = getDirectionalGuide(nameB, styleB, nameA, styleA);

  // 7. Recomendações para o líder
  const recomendacoesLider = getLeadershipRecommendations(nameA, styleA, nameB, styleB, classification.category);

  // 8. Condições para uma boa parceria
  const condicoesBoaParceria = [
    `Definir previamente as fronteiras de autonomia e responsabilidade de cada um (${nameA} e ${nameB}).`,
    'Instituir alinhamentos objetivos quinzenais focados em fatos, metas e desimpedimentos mútuos.',
    'Validar acordos de canal de comunicação: mensagens urgentes por telefone/conversa direta, registros de processo por texto formal.',
    'Incentivar a apreciação explícita das competências complementares que o outro traz para a mesa.',
  ];

  // 9. Resumo executivo
  const isConfrontativo = cat === 'confrontativo' || cat === 'atencao';
  const isConvergente = cat === 'convergente' || cat === 'similaridade';
  const isCooperativa = cat === 'cooperativa' || cat === 'complementaridade';
  const isContrastante = cat === 'contrastante' || cat === 'contraste';

  const resumoExecutivo = {
    potencialPrincipal:
      isCooperativa
        ? `Alta capacidade de balancear velocidade e excelência técnica entre ${nameA} e ${nameB}.`
        : isConvergente
        ? `Agilidade máxima de sintonia e ritmo conjunto nas atividades cotidianas.`
        : isConfrontativo
        ? `Combinação de alta potência e debate crítico que exige mediação de liderança para não dispersar energia em atritos.`
        : `Pluralidade de visões que eleva o nível das tomadas de decisão da equipe.`,
    pontoAtencaoPrincipal:
      isConfrontativo
        ? `Descompasso na gestão do tempo e no formato de cobrança mútua sob prazos curtos.`
        : isContrastante
        ? `Interpretação errônea do ritmo alheio como falta de compromisso ou desatenção.`
        : `Não delegar a esse par tarefas com carência de competências não cobertas pelos seus perfis.`,
    recomendacaoPrioritariaLider:
      isConfrontativo
        ? `Delimite claramente o responsável final por cada decisão para evitar sobreposição ou impasses entre ${nameA} e ${nameB}.`
        : `Aproveite as forças de ${nameA} (${styleA}) e ${nameB} (${styleB}) designando-os para projetos que exijam tanto entrega robusta quanto sustentação contínua.`,
    recomendacaoLider:
      isConfrontativo
        ? `Delimite claramente o responsável final por cada decisão para evitar sobreposição ou impasses entre ${nameA} e ${nameB}.`
        : `Aproveite as forças de ${nameA} (${styleA}) e ${nameB} (${styleB}) designando-os para projetos que exijam tanto entrega robusta quanto sustentação contínua.`,
  };

  return {
    pairId,
    category: classification.category,
    categoryMeta,
    memberA,
    memberB,
    identificacao: {
      title: `${nameA} + ${nameB}`,
      categoryLabel: categoryMeta.label,
      categoryDescription: classification.reason,
      styleA,
      styleB,
      blendA,
      blendB,
      scoreA: memberA.scores,
      scoreB: memberB.scores,
    },
    comoSeRelacionam,
    pontosFortes,
    pontosAtencao,
    guiaComunicaoAparaB,
    guiaComunicaoBparaA,
    recomendacoesLider,
    condicoesBoaParceria,
    resumoExecutivo,
  };
}

/**
 * Guia de comunicação direcional personalizado (Origem -> Destino)
 */
function getDirectionalGuide(
  sourceName: string,
  sourceStyle: DiscStyle,
  targetName: string,
  targetStyle: DiscStyle
) {
  let contexto = '';
  let orientacoes: string[] = [];
  let oQueEvitar = '';
  let frasesRecomendadas: string[] = [];

  switch (targetStyle) {
    case 'D':
      contexto = `${sourceName} deve se comunicar com ${targetName} de forma direta, concisa e focada em resultados práticos.`;
      orientacoes = [
        'Vá direto ao ponto principal logo no primeiro minuto da conversa.',
        'Apresente opções com prós, contras e sua recomendação clara.',
        'Destaque o impacto concreto nas metas e no cronograma.',
        'Não leve questionamentos firmes para o lado pessoal; foque no problema a resolver.',
      ];
      oQueEvitar = 'Evite rodeios, excesso de justificativas prévias, hesitação ou reuniões longas sem pauta conclusiva.';
      frasesRecomendadas = [
        `"${targetName}, o cenário é este e temos duas opções viáveis. Recomendo a opção 1 por ser mais rápida."`,
        `"Concluí a entrega principal e o resultado superou o índice esperado em 12%."`,
      ];
      break;

    case 'I':
      contexto = `${sourceName} deve se comunicar com ${targetName} com energia positiva, espaço para escuta e abertura a ideias criativas.`;
      orientacoes = [
        'Inicie a conversa com uma saudação calorosa e genuína antes de entrar nos temas técnicos.',
        'Reconheça publicamente as contribuições criativas e o engajamento do colega.',
        'Use exemplos visuais, histórias e contextualize o propósito coletivo do trabalho.',
        'Formalize acordos por escrito de forma amigável após a reunião para fixar prazos.',
      ];
      oQueEvitar = 'Evite postura excessivamente fria, crítica pública imediata ou sufocar o entusiasmo inicial.';
      frasesRecomendadas = [
        `"${targetName}, excelente ideia! Como podemos estruturar os primeiros passos para executá-la juntos?"`,
        `"Adorei sua apresentação com a equipe, gerou uma ótima conexão com todos."`,
      ];
      break;

    case 'S':
      contexto = `${sourceName} deve se comunicar com ${targetName} com calma, escuta paciente e clareza sobre processos e estabilidade.`;
      orientacoes = [
        'Avise sobre mudanças de planos ou prioridades com antecedência, explicando o motivo.',
        'Crie um ambiente seguro para que o colega possa expressar dúvidas sem receio de julgamento.',
        'Demonstre apreço pela constância e pelo suporte paciente às pessoas do time.',
        'Pergunte sinceramente como o colega se sente em relação à carga de trabalho atual.',
      ];
      oQueEvitar = 'Evite pressões abruptas de última hora, tom confrontador ou cobranças com surpresas em público.';
      frasesRecomendadas = [
        `"${targetName}, vamos ter um ajuste de rota para o próximo mês. Quero te explicar com calma e ouvir sua opinião."`,
        `"Obrigado por sustentar esse processo com tanta dedicação e lealdade ao time."`,
      ];
      break;

    case 'C':
      contexto = `${sourceName} deve se comunicar com ${targetName} com embasamento factual, clareza lógica e respeito aos critérios técnicos.`;
      orientacoes = [
        'Traga dados estruturados, referências e prazos bem delimitados.',
        'Dê tempo para o colega analisar as informações antes de exigir uma decisão final.',
        'Reconheça o valor do rigor técnico para mitigar riscos que poderiam custar caro à empresa.',
        'Mantenha alinhamentos formais com pautas claras e documentação acessível.',
      ];
      oQueEvitar = 'Evite argumentos baseados apenas em intuição sem dados, pressa desnecessária ou descumprir padrões combinados.';
      frasesRecomendadas = [
        `"${targetName}, estruturei os dados deste relatório e gostaria de validar se a metodologia atende aos nossos critérios."`,
        `"Temos até quinta-feira para revisar; prefiro que você analise com calma para garantir a precisão."`,
      ];
      break;
  }

  return {
    contexto,
    orientacoes,
    oQueEvitar,
    frasesRecomendadas,
  };
}

/**
 * Recomendações personalizadas para o líder gerir o par
 */
function getLeadershipRecommendations(
  nameA: string,
  styleA: DiscStyle,
  nameB: string,
  styleB: DiscStyle,
  category: InterrelationCategory
) {
  if (category === 'atencao') {
    return {
      distribuicao: `Delimite papéis independentes com entregáveis claros para ${nameA} e ${nameB}, evitando sobreposição de autoridade.`,
      expectativas: 'Realize um alinhamento inicial conjunto com regras explícitas de conduta e prazos registrados por escrito.',
      prazosEPrioridades: 'Defina a hierarquia de prioridades com métricas inquestionáveis para que a urgência não seja motivo de atrito.',
      decisao: 'Defina previamente quem bate o martelo em caso de divergência técnica para não prolongar impasses.',
      prevencaoDivergencias: 'Intervenha precocemente aos primeiros sinais de rispidez ou silêncio defensivo, trazendo a conversa para fatos objetivos.',
    };
  }

  if (category === 'complementaridade') {
    return {
      distribuicao: `Aloque ${nameA} e ${nameB} em frentes onde a força de um cubra os desafios do outro (ex.: tração executiva + rigor analítico).`,
      expectativas: 'Destaque para ambos o valor da complementaridade, incentivando a valorização mútua de competências.',
      prazosEPrioridades: 'Estimule que criem checkpoints internos para sincronizar o andamento das etapas antes de reportar à liderança.',
      decisao: 'Empodere o par para decidir de forma compartilhada no âmbito de sua autonomia técnica.',
      prevencaoDivergencias: 'Assegure que nenhum dos dois sinta que o colega está desqualificando sua forma de trabalhar.',
    };
  }

  if (category === 'similaridade') {
    return {
      distribuicao: 'Direcione o par para projetos que exijam máxima intensidade da sua característica comum (ex.: metas agressivas para D, engajamento para I, estabilidade para S, auditoria para C).',
      expectativas: 'Alerte-os conscientemente sobre seus pontos cegos comuns para que compensem de forma deliberada.',
      prazosEPrioridades: 'Monitore marcos intermediários com atenção, pois pares similares podem adiar etapas que ambos achem tediosas.',
      decisao: 'Incentive a busca de uma terceira opinião neutra antes de validar decisões estratégicas irreversíveis.',
      prevencaoDivergencias: 'Preveja rodízio de liderança ou divisão territorial clara para evitar disputas internas de ego ou apatia.',
    };
  }

  return {
    distribuicao: `Organize a atuação de ${nameA} e ${nameB} com base em suas vocações naturais e histórico de entregas.`,
    expectativas: 'Alinhe expectativas de qualidade e formato de reporte nas etapas iniciais de cada projeto.',
    prazosEPrioridades: 'Mantenha um painel visual compartilhado com o status de cada frente de trabalho.',
    decisao: 'Promova escuta ativa e validação prévia de decisões de impacto com a liderança imediata.',
    prevencaoDivergencias: 'Mantenha canais abertos para feedback construtivo e contínuo.',
  };
}

/**
 * CÁLCULO DE INDICADORES COLETIVOS DO TIME (Seção 10)
 */
export function calcularMetricasEquipe(members: CompletedTestRecord[]): TeamInterrelationMetrics {
  const totalCollaborators = members.length;
  const totalPossibleConnections =
    totalCollaborators >= 2 ? (totalCollaborators * (totalCollaborators - 1)) / 2 : 0;

  const categoryCounts: Record<InterrelationCategory, number> = {
    convergente: 0,
    cooperativa: 0,
    contrastante: 0,
    confrontativo: 0,
    similaridade: 0,
    complementaridade: 0,
    contraste: 0,
    atencao: 0,
    inconclusiva: 0,
  };

  const styleCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  members.forEach((m) => {
    if (m.primaryStyle) styleCounts[m.primaryStyle] = (styleCounts[m.primaryStyle] || 0) + 1;
  });

  const allPairs: InterrelationPair[] = [];
  const memberConnectionsMap: Record<string, { total: number; synergies: number; attentions: number }> = {};

  members.forEach((m) => {
    memberConnectionsMap[m.id] = { total: 0, synergies: 0, attentions: 0 };
  });

  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const mA = members[i];
      const mB = members[j];
      const cls = classificarInterrelacao(mA, mB);

      let canonicalCategory: InterrelationCategory = cls.category;
      if (canonicalCategory === 'similaridade') canonicalCategory = 'convergente';
      if (canonicalCategory === 'complementaridade') canonicalCategory = 'cooperativa';
      if (canonicalCategory === 'contraste') canonicalCategory = 'contrastante';
      if (canonicalCategory === 'atencao') canonicalCategory = 'confrontativo';

      // Incrementa a categoria canônica exatamente uma vez por par
      categoryCounts[canonicalCategory] = (categoryCounts[canonicalCategory] || 0) + 1;

      // Mantém aliases sincronizados sem contagem dupla
      if (canonicalCategory === 'convergente') categoryCounts.similaridade = categoryCounts.convergente;
      if (canonicalCategory === 'cooperativa') categoryCounts.complementaridade = categoryCounts.cooperativa;
      if (canonicalCategory === 'contrastante') categoryCounts.contraste = categoryCounts.contrastante;
      if (canonicalCategory === 'confrontativo') categoryCounts.atencao = categoryCounts.confrontativo;

      const pairItem: InterrelationPair = {
        pairId: getPairKey(mA.id, mB.id),
        memberA: mA,
        memberB: mB,
        category: cls.category,
        categoryReason: cls.reason,
        synergyScore: cls.synergyScore,
        tensionScore: cls.tensionScore,
      };

      allPairs.push(pairItem);

      // Centralidade
      memberConnectionsMap[mA.id].total++;
      memberConnectionsMap[mB.id].total++;

      if (
        cls.category === 'complementaridade' ||
        cls.category === 'cooperativa' ||
        cls.category === 'similaridade' ||
        cls.category === 'convergente'
      ) {
        memberConnectionsMap[mA.id].synergies++;
        memberConnectionsMap[mB.id].synergies++;
      } else if (cls.category === 'atencao' || cls.category === 'confrontativo') {
        memberConnectionsMap[mA.id].attentions++;
        memberConnectionsMap[mB.id].attentions++;
      }
    }
  }

  // Pares de atenção prioritária ordenados por risco de tensão
  const attentionPairs = allPairs
    .filter((p) => p.category === 'atencao' || p.category === 'confrontativo')
    .sort((a, b) => b.tensionScore - a.tensionScore);

  // Pares de alta complementaridade ordenados por score de sinergia
  const highSynergyPairs = allPairs
    .filter((p) => p.category === 'complementaridade' || p.category === 'cooperativa')
    .sort((a, b) => b.synergyScore - a.synergyScore);

  // Membros com conexões e sinergias
  const centralityMembers = members
    .map((m) => ({
      member: m,
      connectionsCount: memberConnectionsMap[m.id]?.total || 0,
      synergiesCount: memberConnectionsMap[m.id]?.synergies || 0,
      attentionsCount: memberConnectionsMap[m.id]?.attentions || 0,
    }))
    .sort((a, b) => b.synergiesCount - a.synergiesCount);

  // Recomendações gerais para o líder do time
  const generalRecommendations: string[] = [];
  if (categoryCounts.atencao > 0) {
    generalRecommendations.push(
      `Existem ${categoryCounts.atencao} conexões que demandam atenção a atritos sob pressão. Estabeleça regras claras de tomada de decisão e divisão de autoridade nesses pares.`
    );
  }
  if (categoryCounts.complementaridade > 0) {
    generalRecommendations.push(
      `O time possui ${categoryCounts.complementaridade} relações de alta complementaridade. Explore a formação de duplas táticas para projetos interdisciplinares.`
    );
  }
  if (styleCounts.D === 0) {
    generalRecommendations.push('O time não possui perfil com dominância forte; pode haver hesitação em momentos de corte ou decisões difíceis.');
  }
  if (styleCounts.C === 0) {
    generalRecommendations.push('Ausência de perfis conformes destacados; reforce rotinas de conferência de qualidade e auditoria técnica de processos.');
  }
  if (generalRecommendations.length === 0) {
    generalRecommendations.push('A equipe apresenta um equilíbrio dinâmico saudável entre estilos de execução, relacionamento, estabilidade e análise.');
  }

  return {
    totalCollaborators,
    totalMembers: totalCollaborators,
    totalPossibleConnections,
    totalViewedConnections: allPairs.length,
    categoryCounts,
    styleCounts,
    attentionPairs,
    highSynergyPairs,
    centralityMembers,
    generalRecommendations,
    confrontationalPairs: attentionPairs,
    cooperativePairs: highSynergyPairs,
    convergentPairs: allPairs.filter((p) => p.category === 'similaridade' || p.category === 'convergente'),
    contrastingPairs: allPairs.filter((p) => p.category === 'contraste' || p.category === 'contrastante'),
  };
}

export type FunctionalDomain =
  | 'planejamento_operacoes'
  | 'financeiro_governanca'
  | 'comunicacao_vendas'
  | 'pessoas_acolhimento'
  | 'diretoria_geral';

export interface AreaMappingInfo {
  domain: FunctionalDomain;
  label: string;
  badgeColor: string;
  description: string;
}

export const FUNCTIONAL_DOMAINS: Record<FunctionalDomain, AreaMappingInfo> = {
  diretoria_geral: {
    domain: 'diretoria_geral',
    label: 'Direção Geral & Estratégia',
    badgeColor: '#6366F1',
    description: 'Liderança executiva transversal e visão estratégica integrada.',
  },
  financeiro_governanca: {
    domain: 'financeiro_governanca',
    label: 'Financeiro & Governança',
    badgeColor: '#8B5CF6',
    description: 'Gestão orçamentária, tesouraria, conformidade e auditoria.',
  },
  planejamento_operacoes: {
    domain: 'planejamento_operacoes',
    label: 'Operações & Planejamento',
    badgeColor: '#0EA5E9',
    description: 'Planejamento tático, processos, logística, escalas e diaconato.',
  },
  comunicacao_vendas: {
    domain: 'comunicacao_vendas',
    label: 'Comunicação, Vendas & Expansão',
    badgeColor: '#F59E0B',
    description: 'Marketing, mídia, vendas, atração e expansão institucional.',
  },
  pessoas_acolhimento: {
    domain: 'pessoas_acolhimento',
    label: 'Pessoas, Famílias & Acolhimento',
    badgeColor: '#10B981',
    description: 'Cuidado humano, acolhimento, desenvolvimento de famílias e RH.',
  },
};

export function classifyDepartmentDomain(department?: string): AreaMappingInfo {
  const dept = (department || '').toLowerCase();

  // Diretoria Geral / Liderança Executiva
  if (
    dept.includes('diretor') ||
    dept.includes('presidente') ||
    dept.includes('pastor') ||
    dept.includes('executiv') ||
    dept.includes('ceo')
  ) {
    return FUNCTIONAL_DOMAINS.diretoria_geral;
  }

  // Financeiro & Governança
  if (
    dept.includes('tesouraria') ||
    dept.includes('financeir') ||
    dept.includes('governan') ||
    dept.includes('controlador') ||
    dept.includes('auditor') ||
    dept.includes('fiscal') ||
    dept.includes('compliance') ||
    dept.includes('jurídic') ||
    dept.includes('juridic')
  ) {
    return FUNCTIONAL_DOMAINS.financeiro_governanca;
  }

  // Operações, Planejamento & Secretaria
  if (
    dept.includes('operaç') ||
    dept.includes('operac') ||
    dept.includes('planej') ||
    dept.includes('diaconato') ||
    dept.includes('escala') ||
    dept.includes('secretaria') ||
    dept.includes('logística') ||
    dept.includes('logistica')
  ) {
    return FUNCTIONAL_DOMAINS.planejamento_operacoes;
  }

  // Comunicação, Vendas, Mídia & Expansão
  if (
    dept.includes('comunica') ||
    dept.includes('mídia') ||
    dept.includes('midia') ||
    dept.includes('marketing') ||
    dept.includes('venda') ||
    dept.includes('comercial') ||
    dept.includes('expans') ||
    dept.includes('louvor') ||
    dept.includes('artes') ||
    dept.includes('eventos')
  ) {
    return FUNCTIONAL_DOMAINS.comunicacao_vendas;
  }

  // Pessoas, Acolhimento & Famílias
  if (
    dept.includes('acolh') ||
    dept.includes('família') ||
    dept.includes('familia') ||
    dept.includes('kids') ||
    dept.includes('pequenos') ||
    dept.includes('rh') ||
    dept.includes('recursos humanos') ||
    dept.includes('gente') ||
    dept.includes('social')
  ) {
    return FUNCTIONAL_DOMAINS.pessoas_acolhimento;
  }

  return FUNCTIONAL_DOMAINS.planejamento_operacoes;
}

export interface AreaFitDetails {
  targetDomain: FunctionalDomain | null;
  targetDomainLabel: string | null;
  isAligned: boolean;
  synergyAdjustment: number;
  warnings: string[];
  bonuses: string[];
}

export interface SquadStatusResult {
  count: number;
  members: CompletedTestRecord[];
  discCount: { D: number; I: number; S: number; C: number };
  percentages: { D: number; I: number; S: number; C: number };
  avgSynergy: number;
  statusTitle: string;
  statusBadge: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  statusDescription: string;
  strengths: string[];
  risks: string[];
  missingStyles: DiscStyle[];
  dominantStyles: DiscStyle[];
  recommendation: string;
  areaFit: AreaFitDetails;
}

export function computeSquadStatus(
  members: CompletedTestRecord[],
  targetDomainParam?: FunctionalDomain | null
): SquadStatusResult | null {
  if (members.length < 2) return null;

  const count = members.length;
  const discCount = { D: 0, I: 0, S: 0, C: 0 };
  let totalSynergy = 0;
  let pairCount = 0;

  members.forEach((m) => {
    discCount[m.primaryStyle] = (discCount[m.primaryStyle] || 0) + 1;
  });

  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const cls = classificarInterrelacao(members[i], members[j]);
      totalSynergy += cls.synergyScore;
      pairCount++;
    }
  }

  let avgSynergy = pairCount > 0 ? Math.round(totalSynergy / pairCount) : 75;

  const pctD = Math.round((discCount.D / count) * 100);
  const pctI = Math.round((discCount.I / count) * 100);
  const pctS = Math.round((discCount.S / count) * 100);
  const pctC = Math.round((discCount.C / count) * 100);

  const missingStyles: DiscStyle[] = [];
  if (discCount.D === 0) missingStyles.push('D');
  if (discCount.I === 0) missingStyles.push('I');
  if (discCount.S === 0) missingStyles.push('S');
  if (discCount.C === 0) missingStyles.push('C');

  const dominantStyles = (['D', 'I', 'S', 'C'] as DiscStyle[]).filter(
    (s) => discCount[s] >= Math.ceil(count / 2) || (discCount[s] / count) >= 0.4
  );

  const uniqueStylesCount =
    (discCount.D > 0 ? 1 : 0) +
    (discCount.I > 0 ? 1 : 0) +
    (discCount.S > 0 ? 1 : 0) +
    (discCount.C > 0 ? 1 : 0);

  let statusTitle = '';
  let statusBadge = '';
  let badgeBg = '';
  let badgeText = '';
  let badgeBorder = '';
  let statusDescription = '';
  let strengths: string[] = [];
  let risks: string[] = [];
  let recommendation = '';

  // ── CASO ESPECIAL: DUPLAS DE TRABALHO (2 COLABORADORES) ──
  if (count === 2) {
    const s0 = members[0].primaryStyle;
    const s1 = members[1].primaryStyle;
    const pairCls = classificarInterrelacao(members[0], members[1]);

    if (s0 === 'D' && s1 === 'D') {
      statusBadge = 'Dupla de Alta Tração';
      badgeBg = 'bg-rose-500/20';
      badgeText = 'text-rose-300';
      badgeBorder = 'border-rose-500/40';
      statusTitle = 'Dupla de Alta Execução & Velocidade (D + D)';
      statusDescription =
        'Dois perfis de Dominância unidos geram uma capacidade extraordinária de romper inércias, tomar decisões imediatas e bater metas agressivas.';
      strengths = [
        'Alta execução: velocidade extraordinária para tomar decisões rápidas e superar metas ousadas.',
        'Pragmatismo implacável: foco total no resultado prático sem hesitação ou desculpas burocráticas.',
        'Coragem competitiva: capacidade natural de assumir riscos calculados e contornar crises sob pressão.',
        'Autonomia executiva: resolvem problemas complexos e destravam gargalos sem depender de supervisão constante.',
      ];
      risks = [
        'Competitividade interna: dupla altamente competitiva, com risco de atrito velado e disputa de poder se não houver divisão clara.',
        'Risco de decisões unilaterais e sobreposição de autoridade caso as alçadas não estejam acordadas previamente.',
      ];
      recommendation =
        'Fundamental pactuar territórios de decisão e metas autônomas para cada um. Quando têm frentes de trabalho bem divididas, a competitividade se converte em potência pura de entrega.';
    } else if (s0 === 'I' && s1 === 'I') {
      statusBadge = 'Dupla de Alto Magnetismo';
      badgeBg = 'bg-amber-500/20';
      badgeText = 'text-amber-300';
      badgeBorder = 'border-amber-500/40';
      statusTitle = 'Dupla Altamente Comunicativa & Influente (I + I)';
      statusDescription =
        'Dupla comunicativa ao extremo, com grande magnetismo para influenciar muitas pessoas, mobilizar equipes e criar novas frentes comerciais.';
      strengths = [
        'Comunicação de alto impacto: capacidade ímpar de engajar, conectar e influenciar grande volume de pessoas.',
        'Criatividade abundante e entusiasmo: atmosfera energizante, carisma e geração contínua de ideias inovadoras.',
        'Poder de persuasão e articulação externa: talento natural para abrir mercados, captar parcerias e liderar eventos.',
        'Facilidade de conexão interpessoal: constroem pontes rápidas e quebram resistências sociais com empatia.',
      ];
      risks = [
        'Desorganização operacional: nível elevado de desorganização se não houver processos estruturados de acompanhamento.',
        'Excesso de positivismo: tendência a subestimar complexidades técnicas e prometer entregas em prazos irrealistas.',
      ];
      recommendation =
        'Implementem rotinas com atas escritas, checklists e datas firmes de entrega. Um apoio de retaguarda técnica garante que o imenso potencial de influência não se perca na falta de acabativa.';
    } else if (s0 === 'S' && s1 === 'S') {
      statusBadge = 'Dupla de Alta Estabilidade';
      badgeBg = 'bg-blue-500/20';
      badgeText = 'text-blue-300';
      badgeBorder = 'border-blue-500/40';
      statusTitle = 'Dupla Altamente Planejadora & Resiliente (S + S)';
      statusDescription =
        'Dupla com excepcional vocação para planejamento detalhado, segurança de rotina e sustentação leal de processos de longo prazo.';
      strengths = [
        'Alta capacidade de planejamento: mapeamento seguro de etapas, rotinas previsíveis e zelo pela estabilidade organizacional.',
        'Harmonia e ausência de ego: cooperação genuína, lealdade profunda e clima de trabalho extremamente sereno.',
        'Constância e sustentação: paciência para manter rotinas operacionais longas que outros perfis abandonam.',
        'Acolhimento e retenção: excelente capacidade de escuta, suporte mútuo e cuidado com a retenção de pessoas.',
      ];
      risks = [
        'Lentidão e falta de execução imediata: ritmo lento para iniciar a execução e forte aversão a mudanças de última hora.',
        'Necessidade de cobrança frequente: precisam ser cobrados e estimulados de forma periódica para destravar e resolver pendências.',
      ];
      recommendation =
        'A liderança precisa acompanhar de perto com prazos curtos ("sprints") e cobranças periódicas amigáveis de destravamento, ajudando a dupla a transformar o excelente planejamento em execução prática.';
    } else if (s0 === 'C' && s1 === 'C') {
      statusBadge = 'Dupla de Rigor & Assertividade';
      badgeBg = 'bg-purple-500/20';
      badgeText = 'text-purple-300';
      badgeBorder = 'border-purple-500/40';
      statusTitle = 'Dupla de Entrega Técnica & Soluções Assertivas (C + C)';
      statusDescription =
        'Dupla excelente na entrega técnica e em soluções assertivas baseadas em dados, métricas e conformidade rigorosa.';
      strengths = [
        'Excelência técnica impecável: soluções assertivas, fundamentadas em evidências fáticas e dados confiáveis.',
        'Minimização absoluta de riscos: atenção cirúrgica a detalhes, conformidade regulatória e zero tolerância a falhas.',
        'Processos padronizados e seguros: documentação profunda e padrões operacionais de altíssima segurança.',
        'Profundidade analítica: capacidade de diagnosticar problemas invisíveis para outros perfis.',
      ];
      risks = [
        'Lentidão por excesso de análise: prazos apertados correm sério risco de atraso por busca excessiva de perfeccionismo.',
        'Comunicação mais complicada e formal: comunicação entre si pode ser excessivamente fria, crítica ou travada.',
      ];
      recommendation =
        'Definam a regra do "bom o suficiente para lançar" com prazos inegociáveis. Incentivem reuniões rápidas e verbais para evitar trocas infinitas de e-mails ou relatórios detalhados.';
    } else {
      // Dupla Complementar ou Mista (D+I, D+C, I+S, S+C, D+S, I+C)
      const catMeta = INTERRELATION_CATEGORIES[pairCls.category];
      statusBadge = `Dupla · ${catMeta?.label || 'Cooperativa'}`;
      badgeBg = catMeta?.badgeBg || 'bg-indigo-500/20';
      badgeText = catMeta?.badgeText || 'text-indigo-300';
      badgeBorder = catMeta?.badgeBorder || 'border-indigo-500/40';
      statusTitle = `Dupla Complementar (${s0} + ${s1})`;
      statusDescription = pairCls.reason;
      strengths = [
        `Alta sinergia mútua (${pairCls.synergyScore}%): competências de ${s0} e ${s1} que se alavancam com perfeição.`,
        `Divisão funcional orgânica: o perfil ${s0} assume frentes de ${s0 === 'D' ? 'direção e velocidade' : s0 === 'I' ? 'comunicação e vendas' : s0 === 'S' ? 'estabilidade e acolhimento' : 'qualidade e método'}, enquanto ${s1} cobre com eficácia o outro polo.`,
        `Comunicação fluida e ágil: resolução direta sem intermediários para execução rápida.`,
      ];
      if (pairCls.tensionScore >= 68) {
        risks.push(
          `Atenção ao contraste de ritmos e prioridades (${pairCls.tensionScore}% de risco sob estresse): exige combinados claros de tempo e escopo.`
        );
      }
      recommendation =
        pairCls.category === 'confrontativo'
          ? 'Definam previamente papéis e alçadas de decisão para mitigar disputas de controle ou divergências de ritmo.'
          : pairCls.category === 'cooperativa'
          ? 'Aproveitem a complementaridade natural: dividam as tarefas conforme as forças de cada perfil.'
          : 'Aproveitem os ângulos de visão diferentes para enriquecer as entregas, combinando prazos de forma transparente.';
    }
  } else if (uniqueStylesCount === 4) {
    statusBadge = 'Alta Diversidade';
    badgeBg = 'bg-emerald-500/20';
    badgeText = 'text-emerald-300';
    badgeBorder = 'border-emerald-500/40';
    statusTitle = 'Equipe Multidisciplinar & Equilibrada';
    statusDescription =
      'Este time conta com os 4 perfis DISC (D, I, S, C). Apresenta excelente equilíbrio entre iniciativa rápida, conexão social, sustentação operacional e rigor analítico.';
    strengths = [
      'Visão holística de ponta a ponta: tração estratégica (D), mobilização de pessoas (I), rotina estável (S) e blindagem técnica (C).',
      'Excelente adaptabilidade para tocar projetos complexos do início à entrega final sem gargalos estruturais.',
      'Tomada de decisão balanceada entre velocidade executiva e mitigação de riscos fáticos.',
      'Capacidade de atender clientes exigentes combinando simpatia, agilidade e precisão técnica.',
    ];
    recommendation =
      'Mantenha alinhamento frequente: perfis D e C podem divergir em velocidade, enquanto I e S garantem o clima e o ritmo contínuo.';
  } else if (discCount.D >= 2 && discCount.D >= discCount.S && discCount.D >= discCount.C) {
    statusBadge = 'Foco em Execução';
    badgeBg = 'bg-rose-500/20';
    badgeText = 'text-rose-300';
    badgeBorder = 'border-rose-500/40';
    statusTitle = 'Time de Alta Velocidade & Decisão';
    statusDescription =
      'Forte presença de perfil Dominante (D). Grupo ágil, competitivo, com foco implacável em resultados, prazos agressivos e resolução de crises.';
    strengths = [
      'Velocidade extraordinária para destravar gargalos operacionais e tomar decisões rápidas sob pressão.',
      'Iniciativa espontânea e coragem para assumir riscos calculados em novos desafios.',
      'Foco direto na superação de metas e entregas práticas sem rodeios.',
      'Grande capacidade de tração para viradas de resultado e momentos de crise.',
    ];
    recommendation =
      'Cuidado com atritos por autoridade ou sobrecarga: garanta clareza de escopo e incentive a escuta ativa com membros mais estáveis.';
  } else if (discCount.I >= 2 && discCount.I >= discCount.D && discCount.I >= discCount.C) {
    statusBadge = 'Foco em Conexão';
    badgeBg = 'bg-amber-500/20';
    badgeText = 'text-amber-300';
    badgeBorder = 'border-amber-500/40';
    statusTitle = 'Time Conector & Articulador';
    statusDescription =
      'Forte presença de perfil Influente (I). Grupo criativo, envolvente, com grande magnetismo para vendas, reuniões de negociação e engajamento coletivo.';
    strengths = [
      'Excelente comunicação interpessoal, oratória e poder persuasivo com clientes e liderança.',
      'Geração abundante de novas ideias criativas e soluções comerciais inovadoras.',
      'Clima motivador, otimista e espírito de corpo energizante para a empresa.',
      'Mobilização espontânea e facilidade para engajar equipes em torno de novos propósitos.',
    ];
    recommendation =
      'Implementem checkpoints semanais com atas escritas para evitar dispersão de escopo e garantir conclusão de tarefas detalhadas.';
  } else if (discCount.S >= 2 && discCount.S >= discCount.D) {
    statusBadge = 'Foco em Sustentação';
    badgeBg = 'bg-blue-500/20';
    badgeText = 'text-blue-300';
    badgeBorder = 'border-blue-500/40';
    statusTitle = 'Time Sustentador & Resiliente';
    statusDescription =
      'Forte presença de perfil Estável (S). Grupo leal, cooperativo e de altíssima confiabilidade em rotinas longas, atendimento e suporte contínuo.';
    strengths = [
      'Excepcional lealdade e confiabilidade em processos operacionais contínuos de longo prazo.',
      'Clima harmônico, seguro e ausência de disputas destrutivas de ego.',
      'Capacidade de escuta empática, suporte mútuo e retenção de conhecimento.',
      'Resiliência emocional para suportar rotinas exigentes com calma e previsibilidade.',
    ];
    recommendation =
      'Incentivem o grupo a tomar iniciativas proativas frente a mudanças repentinas, oferecendo previsibilidade e prazos estruturados.';
  } else if (discCount.C >= 2) {
    statusBadge = 'Foco em Qualidade';
    badgeBg = 'bg-purple-500/20';
    badgeText = 'text-purple-300';
    badgeBorder = 'border-purple-500/40';
    statusTitle = 'Time Analítico de Rigor & Qualidade';
    statusDescription =
      'Forte presença de perfil Analítico/Conforme (C). Grupo metódico, altamente técnico, orientado a métricas, conformidade e minimização de riscos.';
    strengths = [
      'Padrão técnico elevado, atenção cirúrgica a detalhes e zero tolerância a erros.',
      'Decisões solidamente sustentadas em dados, evidências e relatórios factuais.',
      'Construção de processos padronizados, documentados e seguros.',
      'Capacidade de auditoria e blindagem de conformidade regulatória e financeira.',
    ];
    recommendation =
      'Estimulem prazos limite para a fase de análise ("bom o suficiente para lançar") para prevenir a paralisia por excesso de análise.';
  } else {
    statusBadge = 'Perfil Dinâmico';
    badgeBg = 'bg-indigo-500/20';
    badgeText = 'text-indigo-300';
    badgeBorder = 'border-indigo-500/40';
    statusTitle = 'Composição Específica de Trabalho';
    statusDescription =
      'Composição com polaridades bem definidas, adequada para etapas táticas específicas de projetos.';
    strengths = [
      'Alinhamento direto entre os membros participantes para desafios focados.',
      'Capacidade de colaboração pontual entre perfis complementares.',
      'Flexibilidade tática para atuar em projetos de ciclo curto.',
    ];
    recommendation =
      'Distribua as tarefas respeitando o perfil predominante de cada integrante para maximizar o rendimento.';
  }

  // ── Gaps de Perfis Ausentes em Times com 3+ membros ──
  if (count >= 3) {
    if (missingStyles.includes('D')) {
      risks.push('Sem perfil Dominante (D): Risco de lentidão para tomar decisões difíceis ou falta de urgência competitiva.');
    }
    if (missingStyles.includes('I')) {
      risks.push('Sem perfil Influente (I): Risco de isolamento da equipe, pouca articulação externa ou comunicação excessivamente burocrática.');
    }
    if (missingStyles.includes('S')) {
      risks.push('Sem perfil Estável (S): Risco de alta volatilidade, impaciência com processos contínuos e ansiedade gerencial.');
    }
    if (missingStyles.includes('C')) {
      risks.push('Sem perfil Conforme (C): Risco de descuidos em detalhes contratuais, falta de padronização ou desatenção a métricas.');
    }
  }

  // ── 3. ANÁLISE DE AFINIDADE DE ÁREA / FIT FUNCIONAL & PENALIDADE POR ÁREA CONTRÁRIA ──
  const domainCounts: Record<FunctionalDomain, number> = {
    diretoria_geral: 0,
    financeiro_governanca: 0,
    planejamento_operacoes: 0,
    comunicacao_vendas: 0,
    pessoas_acolhimento: 0,
  };

  members.forEach((m) => {
    const dInfo = classifyDepartmentDomain(m.department);
    domainCounts[dInfo.domain]++;
  });

  // Domínio de referência do time: informado ou maioria dos membros operacionais
  let targetDomain = targetDomainParam || null;
  if (!targetDomain) {
    let bestCount = 0;
    (Object.keys(domainCounts) as FunctionalDomain[]).forEach((d) => {
      if (d !== 'diretoria_geral' && domainCounts[d] > bestCount) {
        bestCount = domainCounts[d];
        targetDomain = d;
      }
    });
  }

  const targetDomainInfo = targetDomain ? FUNCTIONAL_DOMAINS[targetDomain] : null;
  const areaWarnings: string[] = [];
  const areaBonuses: string[] = [];
  let areaSynergyAdjustment = 0;

  if (targetDomain && count >= 2) {
    members.forEach((m) => {
      const mDomain = classifyDepartmentDomain(m.department);
      if (mDomain.domain === 'diretoria_geral') {
        // Líder de Diretoria Geral é transversal e adapta-se a qualquer time sem atrito funcional
        return;
      }

      // Conflito 1: Comunicação/Vendas alocado em time focado em Planejamento/Operações (exemplo do usuário!)
      if (
        (targetDomain === 'planejamento_operacoes' && mDomain.domain === 'comunicacao_vendas') ||
        (targetDomain === 'comunicacao_vendas' && mDomain.domain === 'planejamento_operacoes')
      ) {
        areaWarnings.push(
          `Desalinhamento Funcional de Área: ${m.participantName} (${mDomain.label}) alocado em time focado em ${targetDomainInfo?.label}. Perfis comerciais/criativos sofrem forte atrito e perda de foco quando submetidos a rotinas estritamente processuais de planejamento (-15% de sinergia).`
        );
        areaSynergyAdjustment -= 15;
      }
      // Conflito 2: Comunicação/Vendas alocado em Financeiro/Governança
      else if (
        (targetDomain === 'financeiro_governanca' && mDomain.domain === 'comunicacao_vendas') ||
        (targetDomain === 'comunicacao_vendas' && mDomain.domain === 'financeiro_governanca')
      ) {
        areaWarnings.push(
          `Desalinhamento Funcional Crítico: ${m.participantName} (${mDomain.label}) em time focado em ${targetDomainInfo?.label}. Conflito direto entre a necessidade de flexibilidade/expansão de vendas e a disciplina orçamentária rígida (-15% de sinergia).`
        );
        areaSynergyAdjustment -= 15;
      }
    });

    const nonDirectoria = members.filter((m) => classifyDepartmentDomain(m.department).domain !== 'diretoria_geral');
    const isHomogeneousArea =
      nonDirectoria.length >= 2 &&
      nonDirectoria.every((m) => classifyDepartmentDomain(m.department).domain === targetDomain);

    if (isHomogeneousArea && areaWarnings.length === 0) {
      areaBonuses.push(
        `Alta Afinidade de Área: Todos os integrantes pertencem à mesma área (${targetDomainInfo?.label}), gerando alinhamento natural de metas e fluidez operacional (+5% na sinergia).`
      );
      areaSynergyAdjustment += 5;
    }
  }

  // Sinergia ajustada pelo Fit Funcional de Área
  const finalSynergy = Math.max(30, Math.min(99, avgSynergy + areaSynergyAdjustment));

  if (areaWarnings.length > 0) {
    risks.unshift(...areaWarnings);
  }
  if (areaBonuses.length > 0) {
    strengths.unshift(...areaBonuses);
  }

  return {
    count,
    members,
    discCount,
    percentages: { D: pctD, I: pctI, S: pctS, C: pctC },
    avgSynergy: finalSynergy,
    statusTitle,
    statusBadge,
    badgeBg,
    badgeText,
    badgeBorder,
    statusDescription,
    strengths,
    risks,
    missingStyles,
    dominantStyles,
    recommendation,
    areaFit: {
      targetDomain,
      targetDomainLabel: targetDomainInfo?.label || null,
      isAligned: areaWarnings.length === 0,
      synergyAdjustment: areaSynergyAdjustment,
      warnings: areaWarnings,
      bonuses: areaBonuses,
    },
  };
}
