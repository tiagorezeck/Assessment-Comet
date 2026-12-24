import { DERSResults, SubscaleKey, SubscaleScore, EmotionalFocusArea } from '../types/ders';
import { SUBSCALE_METADATA, DERS36_ITEMS } from '../data/dersData';

export function calculateDERS36(
  rawAnswers: Record<number, number>,
  presetName?: string,
  notes?: string
): DERSResults {
  const completeRawAnswers: Record<number, number> = {};
  const calculatedAnswers: Record<number, number> = {};

  // Step 1: Ensure all 36 items exist and process item inversion
  // Blank/invalid responses default to neutral (3), never 1 before inversion (which would turn blank into 5).
  DERS36_ITEMS.forEach((item) => {
    const rawCandidate = rawAnswers[item.id];
    const hasValidAnswer = typeof rawCandidate === 'number' && rawCandidate >= 1 && rawCandidate <= 5;
    const rawVal = hasValidAnswer ? rawCandidate : 3;

    completeRawAnswers[item.id] = rawVal;

    // Apply Reverse Scoring if flagged: (6 - rawVal). Neutral 3 stays 3.
    if (item.isReversed) {
      calculatedAnswers[item.id] = 6 - rawVal;
    } else {
      calculatedAnswers[item.id] = rawVal;
    }
  });

  // Step 2: Calculate Subscales using calculated (adjusted) answers
  const subscales: Record<SubscaleKey, SubscaleScore> = {
    consciencia: calculateSubscale(
      'consciencia',
      SUBSCALE_METADATA.consciencia.items,
      SUBSCALE_METADATA.consciencia.min,
      SUBSCALE_METADATA.consciencia.max,
      calculatedAnswers
    ),
    clareza: calculateSubscale(
      'clareza',
      SUBSCALE_METADATA.clareza.items,
      SUBSCALE_METADATA.clareza.min,
      SUBSCALE_METADATA.clareza.max,
      calculatedAnswers
    ),
    metas: calculateSubscale(
      'metas',
      SUBSCALE_METADATA.metas.items,
      SUBSCALE_METADATA.metas.min,
      SUBSCALE_METADATA.metas.max,
      calculatedAnswers
    ),
    impulso: calculateSubscale(
      'impulso',
      SUBSCALE_METADATA.impulso.items,
      SUBSCALE_METADATA.impulso.min,
      SUBSCALE_METADATA.impulso.max,
      calculatedAnswers
    ),
    estrategias: calculateSubscale(
      'estrategias',
      SUBSCALE_METADATA.estrategias.items,
      SUBSCALE_METADATA.estrategias.min,
      SUBSCALE_METADATA.estrategias.max,
      calculatedAnswers
    ),
    naoAceitacao: calculateSubscale(
      'naoAceitacao',
      SUBSCALE_METADATA.naoAceitacao.items,
      SUBSCALE_METADATA.naoAceitacao.min,
      SUBSCALE_METADATA.naoAceitacao.max,
      calculatedAnswers
    ),
  };

  // Step 3: Compute DERS-36 Total Score (Sum of all 36 calculated answers)
  let totalScore36 = 0;
  for (let i = 1; i <= 36; i++) {
    totalScore36 += calculatedAnswers[i];
  }

  const minTotal36 = 36;
  const maxTotal36 = 180;
  const normalizedPercentage36 = Math.min(
    100,
    Math.max(0, Math.round(((totalScore36 - minTotal36) / (maxTotal36 - minTotal36)) * 100))
  );

  // Step 4: Dominant Pattern and Tailored Focus Areas
  const dominantPattern = determineDominantPattern(subscales);
  const focusAreas = generateFocusAreas(subscales);

  return {
    answers: completeRawAnswers,
    calculatedAnswers,
    totalScore36,
    minTotal36,
    maxTotal36,
    normalizedPercentage36,
    subscales,
    dominantPattern,
    focusAreas,
    completedAt: new Date().toISOString(),
    presetName,
    notes,
  };
}

function calculateSubscale(
  key: SubscaleKey,
  itemIds: number[],
  min: number,
  max: number,
  calculatedAnswers: Record<number, number>
): SubscaleScore {
  const meta = SUBSCALE_METADATA[key];
  const score = itemIds.reduce((sum, id) => sum + (calculatedAnswers[id] || 1), 0);
  const percentage = Math.min(
    100,
    Math.max(0, Math.round(((score - min) / (max - min)) * 100))
  );

  return {
    key,
    name: meta.name,
    score,
    min,
    max,
    percentage,
    description: meta.description,
    nonClinicalAvg: meta.nonClinicalAvg,
    clinicalAvg: meta.clinicalAvg,
  };
}

export function getNormativeBand36(totalScore: number): {
  label: string;
  shortLabel: string;
  badgeColor: string;
  description: string;
  percentileEstimate: string;
} {
  // Gratz & Roemer (2004) US-sample reference benchmarks for DERS-36 (sem validação normativa brasileira):
  // Non-clinical community sample mean ~ 78.0 (SD ~ 18.5)
  // Clinical sample mean ~ 118.5 (SD ~ 24.2)
  if (totalScore <= 68) {
    return {
      label: 'Faixa de Alto Equilíbrio (Referência Comunitária)',
      shortLabel: 'Alto Equilíbrio',
      badgeColor:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
      description:
        'Pontuação que indica boa consciência do que sente, clareza emocional e capacidade prática de lidar com as dificuldades do dia a dia.',
      percentileEstimate: 'Ref. Gratz & Roemer (2004, amostra EUA): abaixo da média comunitária (sem norma BR)',
    };
  } else if (totalScore <= 98) {
    return {
      label: 'Faixa Intermediária (Referência Comunitária)',
      shortLabel: 'Intermediária',
      badgeColor:
        'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
      description:
        'Dificuldades pontuais para manter o equilíbrio em momentos de muita exigência ou cansaço acumulado.',
      percentileEstimate: 'Ref. Gratz & Roemer (2004, amostra EUA): faixa média comunitária (sem norma BR)',
    };
  } else if (totalScore <= 130) {
    return {
      label: 'Faixa Elevada (Atenção Emocional)',
      shortLabel: 'Elevada',
      badgeColor:
        'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border-orange-300 dark:border-orange-800',
      description:
        'Pontuação parecida com a de pessoas que sentem maior desgaste emocional ou ansiedade e costumam se beneficiar de apoio e estratégias práticas.',
      percentileEstimate: 'Ref. Gratz & Roemer (2004, amostra EUA): acima da média comunitária (sem norma BR)',
    };
  } else {
    return {
      label: 'Faixa Alta (Desgaste Acentuado na Regulação)',
      shortLabel: 'Atenção Alta',
      badgeColor:
        'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800',
      description:
        'Sinaliza desgaste emocional forte, dificuldade para notar e acalmar o que sente e reações impulsivas sob pressão, pedindo cuidado mais atento.',
      percentileEstimate: 'Ref. Gratz & Roemer (2004, amostra EUA): faixa clínica elevada (sem norma BR)',
    };
  }
}

function determineDominantPattern(subscales: Record<SubscaleKey, SubscaleScore>): {
  title: string;
  subtitle: string;
  description: string;
  keyRisk: string;
  strength: string;
} {
  const allSubs = Object.values(subscales);
  const maxPct = Math.max(...allSubs.map((s) => s.percentage));
  const tiedTop = allSubs.filter((s) => s.percentage === maxPct);
  const highestSubscale = tiedTop[0];

  if (tiedTop.length > 1 && maxPct >= 45) {
    const names = tiedTop.map((s) => s.name).join(' e ');
    return {
      title: `Padrão Misto Empatado (${names})`,
      subtitle: 'Foco prioritário: Atuar nas frentes empatadas de forma integrada',
      description: `As dimensões ${names} empataram como principais pontos de atenção (${maxPct}%). Isso indica vulnerabilidades simultâneas com peso semelhante na sua regulação emocional atual.`,
      keyRisk: 'Sobrecarga combinada quando mais de um gatilho emocional atua ao mesmo tempo.',
      strength: 'Reconhecimento equilibrado de onde concentrar o cuidado prático.',
    };
  }

  if (highestSubscale.key === 'consciencia' && highestSubscale.percentage >= 45) {
    return {
      title: 'Distanciamento dos Próprios Sentimentos (Pouca Consciência)',
      subtitle: 'Foco prioritário: Atenção ao corpo e escuta interna (Mindfulness, prática de atenção ao momento presente)',
      description:
        'Seu principal desafio está em deixar as emoções de lado no corre-corre. Você tende a ignorar sinais do corpo e do humor até que a tensão acumule e transborde de uma vez.',
      keyRisk: 'Cansaço físico, dores de tensão e sobrecarga repentina.',
      strength:
        'Capacidade de manter o foco nas tarefas práticas sem parar a todo momento por desconfortos leves.',
    };
  } else if (highestSubscale.key === 'naoAceitacao' && highestSubscale.percentage >= 45) {
    return {
      title: 'Autocrítica Forte e Rejeição ao Próprio Sofrimento',
      subtitle: 'Foco prioritário: Autocompaixão e aceitação emocional (ACT e DBT, abordagens de aceitação e equilíbrio)',
      description:
        'Quando passa por um momento difícil, você tende a se cobrar ou sentir vergonha por estar abalado. Isso cria uma segunda camada de peso, como sentir raiva de si por estar com raiva ou culpa por estar triste.',
      keyRisk: 'Cansaço emocional por cobrança excessiva consigo mesmo.',
      strength: 'Alto senso de responsabilidade e vontade genuína de melhorar.',
    };
  } else if (highestSubscale.key === 'impulso' && highestSubscale.percentage >= 45) {
    return {
      title: 'Reatividade e Impulsividade sob Estresse',
      subtitle: 'Foco prioritário: Pausa antes de agir e tolerância ao desconforto (técnicas STOP e TIPP da DBT)',
      description:
        'Quando a emoção sobe muito rápido, fica difícil segurar o impulso na hora. Isso pode levar a falas ríspidas, decisões precipitadas ou vontade de fugir da situação sem pensar.',
      keyRisk: 'Arrependimento depois de reações apressadas em conflitos.',
      strength: 'Espontaneidade e agilidade para tomar iniciativa quando algo exige ação rápida.',
    };
  } else if (highestSubscale.key === 'metas' && highestSubscale.percentage >= 45) {
    return {
      title: 'Perda de Foco e Travamento sob Pressão',
      subtitle: 'Foco prioritário: Retomada de atenção e pequenos passos (CBT, Terapia Cognitivo-Comportamental)',
      description:
        'Quando você fica aborrecido ou ansioso, a emoção toma espaço na cabeça e dificulta manter a concentração nas tarefas e prioridades do dia.',
      keyRisk: 'Acúmulo de pendências, adiamento de tarefas e sensação de sobrecarga.',
      strength: 'Sensibilidade para perceber rapidamente quando algo mudou no ambiente.',
    };
  } else if (highestSubscale.key === 'estrategias' && highestSubscale.percentage >= 45) {
    return {
      title: 'Sensação de Impotência para se Acalmar',
      subtitle: 'Foco prioritário: Ampliar recursos de alívio e reavaliar pensamentos (CBT)',
      description:
        'Nos momentos difíceis, bate a impressão de que nada vai melhorar seu estado emocional, o que alimenta pensamentos repetitivos e dificulta buscar saídas práticas.',
      keyRisk: 'Permanecer por muito tempo preso à tristeza ou à ansiedade sem procurar alívio.',
      strength: 'Capacidade de viver sentimentos profundos com honestidade, sem mascarar o que sente.',
    };
  } else if (highestSubscale.key === 'clareza' && highestSubscale.percentage >= 45) {
    return {
      title: 'Confusão e Dificuldade para Nomear Emoções',
      subtitle: 'Foco prioritário: Dar nomes específicos ao que sente no dia a dia (CBT)',
      description:
        'Muitas vezes você sente um mal-estar difícil de explicar, sem saber direito se está com raiva, medo ou cansaço. Isso atrapalha na hora de pedir ajuda ou escolher o que fazer.',
      keyRisk: 'Sensação de confusão interna e ruídos na hora de explicar o que precisa para os outros.',
      strength: 'Abertura para observar novas nuances da própria experiência.',
    };
  } else {
    return {
      title: 'Boa Fluidez e Equilíbrio na Regulação Emocional',
      subtitle: 'Foco prioritário: Manter hábitos saudáveis de prevenção e cuidado diário',
      description:
        'Seus resultados mostram bom equilíbrio entre perceber o que sente, compreender suas reações e encontrar maneiras práticas de voltar ao eixo depois de momentos tensos.',
      keyRisk: 'Subestimar o desgaste em fases muito longas de pouco sono ou excesso de trabalho.',
      strength: 'Boa capacidade de adaptação e equilíbrio prático no dia a dia.',
    };
  }
}

function generateFocusAreas(subscales: Record<SubscaleKey, SubscaleScore>): EmotionalFocusArea[] {
  const areas: EmotionalFocusArea[] = [];

  if (subscales.consciencia.percentage >= 30) {
    areas.push({
      id: 'awareness-focus',
      title: '1. Consciência Emocional e Escuta do Corpo',
      priority: subscales.consciencia.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Consciência Emocional',
      symptoms: [
        'Deixar passar os primeiros sinais físicos de tensão antes do estresse subir demais',
        'Tendência a engolir ou minimizar sentimentos incômodos',
        'Ocupar a cabeça com distrações para não encarar o que está sentindo',
      ],
      recommendedTechniques: [
        {
          name: 'Checagem corporal de 2 minutos (Atenção Plena)',
          framework: 'Mindfulness',
          summary: 'Pausa rápida e sem julgamento para voltar a perceber os sinais do corpo.',
          instructions: [
            'Feche os olhos por 2 minutos e observe o corpo da cabeça aos pés.',
            'Repare onde existe tensão muscular, respiração curta ou aperto no peito.',
            'Diga para si: "Posso perceber essa sensação agora sem precisar lutar contra ela neste instante."',
          ],
        },
      ],
    });
  }

  if (subscales.impulso.percentage >= 30) {
    areas.push({
      id: 'impulse-focus',
      title: '2. Controle de Impulsos e Pausa antes de Agir',
      priority: subscales.impulso.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Controle de Impulsos',
      symptoms: [
        'Falar sem pensar quando está irritado',
        'Impulso de mandar mensagens duras ou decidir rápido demais no calor da hora',
        'Dificuldade para segurar reações corporais quando se sente provocado',
      ],
      recommendedTechniques: [
        {
          name: 'Técnica STOP (DBT, Terapia Comportamental Dialética)',
          framework: 'DBT',
          summary: 'Recurso rápido para criar um pequeno intervalo entre o que aconteceu e a sua resposta.',
          instructions: [
            'S (Stop / Pare): Pare por um instante ao notar que a raiva ou a ansiedade subiram.',
            'T (Take a step back / Dê um passo atrás): Respire fundo ou afaste-se um pouco da situação.',
            'O (Observe / Observe): Repare no que está sentindo e pensando antes de responder.',
            'P (Proceed mindfully / Siga com consciência): Escolha a atitude que vai ajudar você também depois que a poeira baixar.',
          ],
        },
      ],
    });
  }

  if (subscales.naoAceitacao.percentage >= 30) {
    areas.push({
      id: 'acceptance-focus',
      title: '3. Autocompaixão e Aceitação das Próprias Emoções',
      priority: subscales.naoAceitacao.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Não Aceitação Emocional',
      symptoms: [
        'Ficar irritado ou envergonhado consigo mesmo por sentir ansiedade ou tristeza',
        'Chamar a si mesmo de "fraco" em fases difíceis',
        'Sentir culpa depois de chorar ou mostrar vulnerabilidade',
      ],
      recommendedTechniques: [
        {
          name: 'Distanciamento de pensamentos e autocompaixão (ACT e CBT)',
          framework: 'ACT',
          summary: 'Separar quem você é das cobranças duras que passam pela cabeça.',
          instructions: [
            'Troque "eu sou fraco" por "estou tendo o pensamento de que sou fraco, mas um pensamento não define quem eu sou".',
            'Coloque a mão no peito e lembre: "Passar por dias difíceis faz parte da vida de qualquer pessoa; posso me tratar com mais calma agora."',
          ],
        },
      ],
    });
  }

  if (subscales.metas.percentage >= 30) {
    areas.push({
      id: 'goals-focus',
      title: '4. Manter o Foco nas Tarefas sob Estresse',
      priority: subscales.metas.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Engajamento em Metas',
      symptoms: [
        'Travar ou adiar obrigações quando se sente sobrecarregado',
        'Perder o fio da meada em atividades importantes durante momentos tensos',
      ],
      recommendedTechniques: [
        {
          name: 'Ancoragem 5-4-3-2-1 e micro-passos (Atenção Plena / CBT)',
          framework: 'CBT',
          summary: 'Reduzir a sensação de travamento voltando para o presente com uma ação pequena.',
          instructions: [
            'Use os cinco sentidos para se situar no ambiente atual (5 coisas que vê, 4 que toca, 3 que ouve, 2 que cheira, 1 que saboreia).',
            'Escolha o menor passo possível da tarefa e trabalhe nele por apenas 5 minutos.',
          ],
        },
      ],
    });
  }

  if (subscales.clareza.percentage >= 30) {
    areas.push({
      id: 'clarity-focus',
      title: '5. Clareza para Nomear o que Sente',
      priority: subscales.clareza.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Clareza Emocional',
      symptoms: [
        'Sensação confusa de mal-estar sem conseguir dizer qual é a emoção exata',
        'Dificuldade para explicar limites e necessidades reais em conversas difíceis',
      ],
      recommendedTechniques: [
        {
          name: 'Nomear o sentimento em três palavras (CBT)',
          framework: 'CBT',
          summary: 'Dar nome claro ao que se sente ajuda a organizar os pensamentos e diminuir a agitação.',
          instructions: [
            'Troque frases vagas como "estou mal" por três palavras específicas (por exemplo: frustrado, cansado, apreensivo).',
            'Pergunte a si mesmo: "O que esse sentimento está mostrando que eu preciso agora?"',
          ],
        },
      ],
    });
  }

  if (subscales.estrategias.percentage >= 30) {
    areas.push({
      id: 'strategies-focus',
      title: '6. Recursos Práticos para Recuperar a Calma',
      priority: subscales.estrategias.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Acesso a Estratégias',
      symptoms: [
        'Impressão de que nada ajuda a aliviar o desconforto emocional',
        'Demora grande para se recuperar depois de contratempos',
      ],
      recommendedTechniques: [
        {
          name: 'Protocolo TIPP e reavaliação da situação (DBT / CBT)',
          framework: 'DBT',
          summary: 'Acalmar primeiro o ritmo físico do corpo para depois olhar o problema com mais clareza.',
          instructions: [
            'Solte o ar mais devagar do que puxa (inspire em 4 segundos e expire em 6 a 8 segundos).',
            'Depois que o corpo desacelerar, anote duas pequenas atitudes que estão ao seu alcance hoje.',
          ],
        },
      ],
    });
  }

  if (areas.length === 0) {
    areas.push({
      id: 'general-prevention',
      title: '1. Cuidado Preventivo do Equilíbrio Emocional',
      priority: 'Preventiva',
      subscaleRelated: 'Acesso a Estratégias',
      symptoms: ['Preservar o fôlego emocional em fases de maior demanda'],
      recommendedTechniques: [
        {
          name: 'Registro breve de fim de dia',
          framework: 'Mindfulness',
          summary: 'Anotação simples para acompanhar como você atravessou o dia.',
          instructions: ['Reserve 2 minutos antes de dormir para anotar como se sentiu e o que ajudou a manter seu equilíbrio.'],
        },
      ],
    });
  }

  return areas;
}

export function buildStructuredPsychoeducationalReflection(
  results: DERSResults,
  userNotes?: string
): string {
  const sortedSubs = Object.values(results.subscales).sort((a, b) => b.percentage - a.percentage);
  const top1 = sortedSubs[0];
  const top2 = sortedSubs[1];
  const strongestResource = sortedSubs[sortedSubs.length - 1];
  const band = getNormativeBand36(results.totalScore36);

  const notesBlock = userNotes?.trim()
    ? `\nAnotação pessoal considerada: "${userNotes.trim()}"\n`
    : '';

  return [
    `1. Visão Geral do Seu Momento Emocional (DERS-36)`,
    `Pontuação Total: ${results.totalScore36}/180 (${results.normalizedPercentage36}%): ${band.label}.`,
    `Seu padrão predominante aponta para "${results.dominantPattern.title}". ${results.dominantPattern.description}`,
    `Como ponto de apoio, a área mais equilibrada foi ${strongestResource.name} (${strongestResource.score}/${strongestResource.max}, ${strongestResource.percentage}%), que pode ajudar a sustentar avanços nas outras frentes.`,
    notesBlock,
    `2. Pontos que Pedem Mais Atenção`,
    top1.percentage === top2.percentage
      ? `• Prioridades empatadas (${top1.percentage}%): ${top1.name} (${top1.score}/${top1.max}) e ${top2.name} (${top2.score}/${top2.max}). ${top1.description} ${top2.description}`
      : `• Prioridade 1: ${top1.name} (${top1.score}/${top1.max} · ${top1.percentage}%). ${top1.description}`,
    ...(top1.percentage === top2.percentage
      ? []
      : [`• Prioridade 2: ${top2.name} (${top2.score}/${top2.max} · ${top2.percentage}%). ${top2.description}`]),
    `• Atenção especial: ${results.dominantPattern.keyRisk}`,
    ``,
    `3. Práticas Recomendadas para o Dia a Dia`,
    ...results.focusAreas.slice(0, 3).map(
      (area) =>
        `• ${area.title}: praticar ${area.recommendedTechniques[0]?.name || 'Pausa Consciente'} (${area.recommendedTechniques[0]?.summary || ''})`
    ),
    ``,
    `4. Perguntas para Refletir Durante a Semana`,
    `• Qual foi o primeiro sinal no meu corpo antes de me sentir sobrecarregado nesta semana?`,
    `• Quando fiquei sob pressão, qual pensamento aumentou ainda mais o meu peso emocional?`,
    `• Que pequena pausa de 2 minutos posso fazer na próxima situação parecida para proteger meu equilíbrio?`,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}
