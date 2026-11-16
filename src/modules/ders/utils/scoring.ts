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
  DERS36_ITEMS.forEach((item) => {
    const rawVal =
      rawAnswers[item.id] && rawAnswers[item.id] >= 1 && rawAnswers[item.id] <= 5
        ? rawAnswers[item.id]
        : 1;

    completeRawAnswers[item.id] = rawVal;

    // Apply Reverse Scoring if flagged: (6 - rawVal)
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
  // Gratz & Roemer (2004) normative benchmarks for DERS-36:
  // Non-clinical community sample mean ~ 78.0 (SD ~ 18.5)
  // Clinical sample mean ~ 118.5 (SD ~ 24.2)
  if (totalScore <= 68) {
    return {
      label: 'Faixa de Alto Equilíbrio (Média Comunitária Saudável)',
      shortLabel: 'Alto Equilíbrio',
      badgeColor:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
      description:
        'Pontuação refletindo elevada consciência, clareza e autorregulação funcional diante das vicissitudes da vida.',
      percentileEstimate: 'Percentil estimado ~ 10º a 30º (Comunitário)',
    };
  } else if (totalScore <= 98) {
    return {
      label: 'Faixa Intermediária (Média Comunitária Habitual)',
      shortLabel: 'Intermediária',
      badgeColor:
        'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
      description:
        'Dificuldades ocasionais em regular o estresse em períodos de alta exigência ou fadiga acumulada.',
      percentileEstimate: 'Percentil estimado ~ 35º a 65º (Comunitário)',
    };
  } else if (totalScore <= 130) {
    return {
      label: 'Faixa Elevada (Fronteira Clínico-Emocional)',
      shortLabel: 'Elevada',
      badgeColor:
        'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border-orange-300 dark:border-orange-800',
      description:
        'Pontuação alinhada a indivíduos em busca de psicoterapia por alto desgaste emocional ou ansiedade.',
      percentileEstimate: 'Percentil estimado ~ 70º a 88º (Comunitário) / ~ 45º (Clínico)',
    };
  } else {
    return {
      label: 'Faixa Alta (Perfil Clínico Acentuado de Desregulação)',
      shortLabel: 'Atenção Alta',
      badgeColor:
        'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800',
      description:
        'Significativo sofrimento emocional, desatenção afetiva, reatividade impulsiva e fraco repertório de estratégias.',
      percentileEstimate: 'Percentil estimado > 90º (Comunitário) / ~ 75º (Clínico)',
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
  const highestSubscale = Object.values(subscales).reduce((prev, current) =>
    current.percentage > prev.percentage ? current : prev
  );

  if (highestSubscale.key === 'consciencia' && highestSubscale.percentage >= 45) {
    return {
      title: 'Perfil de Negligência ou Desconexão Afetiva (Pouca Consciência)',
      subtitle: 'Foco prioritário: Atenção Plena Somática & Escuta Interna (Mindfulness)',
      description:
        'Sua maior vulnerabilidade está na desatenção em relação ao que sente. Você tende a ignorar os sinais do corpo e das emoções até que elas estourem de forma incontrolável.',
      keyRisk: 'Somatização física (dores, fadiga) e descompensação emocional súbita.',
      strength:
        'Capacidade de focar na resolução prática do mundo externo sem se paralisar por qualquer desconforto.',
    };
  } else if (highestSubscale.key === 'naoAceitacao' && highestSubscale.percentage >= 45) {
    return {
      title: 'Perfil Autocrítico & Reatividade ao Sofrimento',
      subtitle: 'Foco prioritário: Autocompaixão e Aceitação Emocional (ACT/DBT)',
      description:
        'Ao vivenciar angústia, você tende a se criticar ou sentir vergonha por estar assim, alimentando um ciclo de sofrimento secundário ("raiva por estar com raiva", "culpa por sentir tristeza").',
      keyRisk: 'Esgotamento por autopunição e rigidez na autoimagem.',
      strength: 'Elevada exigência pessoal e busca constante por aperfeiçoamento.',
    };
  } else if (highestSubscale.key === 'impulso' && highestSubscale.percentage >= 45) {
    return {
      title: 'Perfil Reativo de Alta Impulsividade sob Estresse',
      subtitle: 'Foco prioritário: Pausa Comportamental e Tolerância ao Mal-Estar (DBT STOP/TIPP)',
      description:
        'Sob intensa emoção, a capacidade de inibir condutas impetuosas é temporariamente sequestrada, levando a reações verbais ou comportamentos de esquiva sem reflexão prévia.',
      keyRisk: 'Arrependimento por atitudes impetuosas em conflitos interpessoais.',
      strength: 'Espontaneidade e coragem para agir rapidamente em situações decisivas.',
    };
  } else if (highestSubscale.key === 'metas' && highestSubscale.percentage >= 45) {
    return {
      title: 'Perfil de Disrupção Atencional e Paralisação',
      subtitle: 'Foco prioritário: Ancoragem Atencional & Micro-metas (CBT)',
      description:
        'Em momentos de estresse, a emoção consome sua memória de trabalho e energia mental, tornando muito difícil manter o foco em tarefas produtivas ou objetivos prioritários.',
      keyRisk: 'Acúmulo de prazos, procrastinação defensiva e sensação de sobrecarga.',
      strength: 'Grande sensibilidade para perceber alterações no clima ao redor.',
    };
  } else if (highestSubscale.key === 'estrategias' && highestSubscale.percentage >= 45) {
    return {
      title: 'Perfil de Impotência Regulatória e Ruminação',
      subtitle: 'Foco prioritário: Expansão de Repertório & Reavaliação Cognitiva (CBT)',
      description:
        'Diante do sofrimento, predomina a crença de que nada pode ser feito para aliviar o estado negativo, gerando uma sensação prolongada de desamparo e resignação passiva.',
      keyRisk: 'Manutenção prolongada do humor triste ou ansioso sem busca ativa de alívio.',
      strength: 'Capacidade de acolher e vivenciar sentimentos profundos sem fingimento.',
    };
  } else if (highestSubscale.key === 'clareza' && highestSubscale.percentage >= 45) {
    return {
      title: 'Perfil de Névoa e Ambiguidade Emocional',
      subtitle: 'Foco prioritário: Rotulagem de Granularidade Emocional (CBT)',
      description:
        'Você frequentemente experimenta sentimentos confusos ou indiferenciados, o que dificulta comunicar aos outros o que precisa ou escolher a estratégia adequada de alívio.',
      keyRisk: 'Sensação de desalinhamento interno e ruídos de comunicação interpessoal.',
      strength: 'Abertura para explorar novos significados pessoais.',
    };
  } else {
    return {
      title: 'Perfil de Fluidez e Elevado Equilíbrio Autorregulatório',
      subtitle: 'Foco prioritário: Manutenção da Higiene Regulatória Preventiva',
      description:
        'Suas pontuações demonstram boa integração entre consciência, clareza e estratégias. Você compreende seus limites e utiliza ferramentas eficazes para retornar ao centro.',
      keyRisk: 'Subestimar o desgaste de fases prolongadas de privação de sono ou estresse.',
      strength: 'Excelente adaptabilidade e inteligência emocional pragmática.',
    };
  }
}

function generateFocusAreas(subscales: Record<SubscaleKey, SubscaleScore>): EmotionalFocusArea[] {
  const areas: EmotionalFocusArea[] = [];

  if (subscales.consciencia.percentage >= 30) {
    areas.push({
      id: 'awareness-focus',
      title: '1. Consciência Emocional & Escuta Somática',
      priority: subscales.consciencia.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Consciência Emocional',
      symptoms: [
        'Desatenção aos sinais físicos do corpo antes da explosão de estresse',
        'Tendência a desvalorizar ou engolir sentimentos desconfortáveis',
        'Lavar a mente com distrações para não ter que notar o que sente',
      ],
      recommendedTechniques: [
        {
          name: 'Check-in Somático de 2 Minutos (Mindfulness)',
          framework: 'Mindfulness',
          summary: 'Técnica de escuta sem julgamento para religar a consciência corporal.',
          instructions: [
            'Feche os olhos por 2 minutos e faça um rastreamento da cabeça aos pés.',
            'Note onde há tensão muscular, respiração curta ou aperto no peito.',
            'Diga a si mesmo(a): "Eu dou permissão para que o meu corpo sinta essa sensação sem tentar mudá-la agora."',
          ],
        },
      ],
    });
  }

  if (subscales.impulso.percentage >= 30) {
    areas.push({
      id: 'impulse-focus',
      title: '2. Controle de Impulsos & Pausa Comportamental',
      priority: subscales.impulso.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Controle de Impulsos',
      symptoms: [
        'Reações verbais impetuosas sob irritação',
        'Impulso de mandar mensagens bruscas ou tomar decisões precipitadas',
        'Dificuldade de conter reações corporais sob provocação',
      ],
      recommendedTechniques: [
        {
          name: 'Técnica STOP (DBT)',
          framework: 'DBT',
          summary: 'Ferramenta de emergência para criar um espaço entre o estímulo e a reação.',
          instructions: [
            'S (Stop): Pare imediatamente ao notar o aumento da raiva.',
            'T (Take a step back): Dê um passo atrás fisicamente ou expire devagar.',
            'O (Observe): Observe o que está acontecendo sem agir no impulso.',
            'P (Proceed mindfully): Aja com foco no que trará paz a longo prazo.',
          ],
        },
      ],
    });
  }

  if (subscales.naoAceitacao.percentage >= 30) {
    areas.push({
      id: 'acceptance-focus',
      title: '3. Autocompaixão & Aceitação das Próprias Emoções',
      priority: subscales.naoAceitacao.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Não Aceitação Emocional',
      symptoms: [
        'Ficar irritado(a) ou com vergonha de si mesmo(a) por sentir ansiedade/tristeza',
        'Rotular-se como "fraco(a)" ao passar por momentos difíceis',
        'Culpa secundária após chorar ou expressar vulnerabilidade',
      ],
      recommendedTechniques: [
        {
          name: 'Desfusão Cognitiva & Autocompaixão (ACT/CBT)',
          framework: 'ACT',
          summary: 'Separar quem você é do conteúdo dos pensamentos críticos.',
          instructions: [
            'Diga mentalmente: "Estou tendo o pensamento de que sou fraco, mas um pensamento não é um fato."',
            'Coloque a mão sobre o peito e acolha: "Sentir dor emocional é parte da humanidade; que eu seja gentil comigo."',
          ],
        },
      ],
    });
  }

  if (subscales.metas.percentage >= 30) {
    areas.push({
      id: 'goals-focus',
      title: '4. Engajamento em Metas sob Estresse',
      priority: subscales.metas.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Engajamento em Metas',
      symptoms: [
        'Paralisação ou procrastinação defensiva ao sentir sobrecarga',
        'Perda do fio da meada em tarefas importantes durante momentos de tensão',
      ],
      recommendedTechniques: [
        {
          name: 'Ancoragem 5-4-3-2-1 e Micro-Passos (Mindfulness/CBT)',
          framework: 'CBT',
          summary: 'Reduzir a paralisia através do foco sensorial e da menor unidade de ação.',
          instructions: [
            'Use os 5 sentidos para ancorar no presente.',
            'Escolha o menor passo físico possível para iniciar a tarefa por apenas 5 minutos.',
          ],
        },
      ],
    });
  }

  if (subscales.clareza.percentage >= 30) {
    areas.push({
      id: 'clarity-focus',
      title: '5. Clareza & Granularidade Emocional',
      priority: subscales.clareza.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Clareza Emocional',
      symptoms: [
        'Sensação difusa de mal-estar sem saber nomear o sentimento exato',
        'Dificuldade de comunicar limites e necessidades reais em conversas difíceis',
      ],
      recommendedTechniques: [
        {
          name: 'Rotulagem Afetiva em 3 Camadas (CBT)',
          framework: 'CBT',
          summary: 'Nomear com precisão reduz a reatividade da amígdala e organiza a resposta.',
          instructions: [
            'Substitua "estou mal" por 3 palavras específicas (ex: frustrado, exausto, apreensivo).',
            'Pergunte-se: "Qual necessidade minha está sinalizada por essa emoção?"',
          ],
        },
      ],
    });
  }

  if (subscales.estrategias.percentage >= 30) {
    areas.push({
      id: 'strategies-focus',
      title: '6. Repertório Ativo de Estratégias & Recuperação',
      priority: subscales.estrategias.percentage >= 50 ? 'Alta' : 'Média',
      subscaleRelated: 'Acesso a Estratégias',
      symptoms: [
        'Crença de que nada funciona para aliviar o desconforto emocional',
        'Tempo prolongado para recuperar o equilíbrio após contratempos',
      ],
      recommendedTechniques: [
        {
          name: 'Protocolo TIPP & Reavaliação Cognitiva (DBT/CBT)',
          framework: 'DBT',
          summary: 'Mudar a fisiologia primeiro para depois reestruturar a narrativa mental.',
          instructions: [
            'Regule a respiração com expiração mais longa (ex: inspire em 4s, expire em 6–8s).',
            'Depois da queda fisiológica, liste 2 ações pequenas sob seu controle imediato.',
          ],
        },
      ],
    });
  }

  if (areas.length === 0) {
    areas.push({
      id: 'general-prevention',
      title: '1. Higiene Regulatória Preventiva',
      priority: 'Preventiva',
      subscaleRelated: 'Acesso a Estratégias',
      symptoms: ['Manutenção da energia emocional em fases intensas'],
      recommendedTechniques: [
        {
          name: 'Diário de Bordo Emocional',
          framework: 'Mindfulness',
          summary: 'Registro breve de reflexão diária.',
          instructions: ['Dedique 2 minutos antes de dormir para registrar seus estados internos.'],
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
    ? `\nContexto pessoal considerado: "${userNotes.trim()}"\n`
    : '';

  return [
    `1. Análise Holística do Seu Momento Emocional (DERS-36)`,
    `Pontuação Global: ${results.totalScore36}/180 (${results.normalizedPercentage36}%) — ${band.label}.`,
    `Seu padrão predominante aponta para "${results.dominantPattern.title}". ${results.dominantPattern.description}`,
    `Como recurso protetivo de destaque, sua dimensão mais preservada foi ${strongestResource.name} (${strongestResource.score}/${strongestResource.max}, ${strongestResource.percentage}%), que serve de âncora para desenvolver as demais áreas.`,
    notesBlock,
    `2. Pontos Emocionais Prioritários para Foco`,
    `• Prioridade 1 — ${top1.name} (${top1.score}/${top1.max} · ${top1.percentage}%): ${top1.description}`,
    `• Prioridade 2 — ${top2.name} (${top2.score}/${top2.max} · ${top2.percentage}%): ${top2.description}`,
    `• Risco de Ponto Cego: ${results.dominantPattern.keyRisk}`,
    ``,
    `3. Kit de Ferramentas de Autorregulação Recomendado`,
    ...results.focusAreas.slice(0, 3).map(
      (area) =>
        `• ${area.title}: aplicar ${area.recommendedTechniques[0]?.name || 'Pausa Consciente'} (${area.recommendedTechniques[0]?.summary || ''})`
    ),
    ``,
    `4. Perguntas para o Seu Diário de Autorreflexão`,
    `• Qual foi o primeiro sinal corporal que percebi antes de sentir sobrecarga nesta semana?`,
    `• Quando me senti pressionado(a), qual pensamento automático alimentou a reação secundária?`,
    `• Qual micro-ação de 2 minutos posso acionar na próxima situação semelhante para proteger meu equilíbrio?`,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}
