import { PermaScores, PillarKey, TipsCategoryKey } from '../types/perma';

export interface VerdictData {
  title: string;
  patternLabel: string;
  verdict: string;
  shortAdvice: string;
  focusPillar: PillarKey;
  recommendedGuide: TipsCategoryKey;
  alerts: string[];
}

export interface ScoreClassification {
  label: string;
  badgeClass: string;
  colorClass: string;
  description: string;
}

/**
 * Faixas de referência para dimensões positivas (P, E, R, M, A, Saúde, Bem-Estar Geral)
 * baseadas no manual internacional do PERMA-Profiler (Butler & Kern, 2016), sem norma brasileira validada.
 */
export function getScoreClassification(score: number): ScoreClassification {
  if (score >= 9.0) {
    return {
      label: 'Muito Alto',
      badgeClass:
        'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
      colorClass: 'text-emerald-600 dark:text-emerald-400',
      description: 'Florescimento pleno e consistência elevada nesta dimensão.',
    };
  }
  if (score >= 8.0) {
    return {
      label: 'Alto',
      badgeClass:
        'bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
      colorClass: 'text-teal-600 dark:text-teal-400',
      description: 'Nível robusto de bem-estar segundo a faixa de referência internacional (Butler & Kern, 2016).',
    };
  }
  if (score >= 6.5) {
    return {
      label: 'Saudável',
      badgeClass:
        'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
      colorClass: 'text-blue-600 dark:text-blue-400',
      description: 'Funcionamento normal e equilibrado, com espaço para expansão.',
    };
  }
  if (score >= 5.0) {
    return {
      label: 'Abaixo da Média',
      badgeClass:
        'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      colorClass: 'text-amber-600 dark:text-amber-400',
      description: 'Área que pede mais cuidado e atenção intencional no dia a dia.',
    };
  }
  return {
    label: 'Atenção Prioritária',
    badgeClass:
      'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    colorClass: 'text-rose-600 dark:text-rose-400',
    description: 'Sinal de atenção prioritária e necessidade de novos hábitos para recuperar a energia.',
  };
}

/**
 * Faixas interpretativas para indicadores de polaridade inversa (Emoções Negativas e Solidão),
 * onde valores MENORES representam maior bem-estar.
 */
export function getDistressClassification(score: number): ScoreClassification {
  if (score <= 2.9) {
    return {
      label: 'Baixo (Saudável)',
      badgeClass:
        'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
      colorClass: 'text-emerald-600 dark:text-emerald-400',
      description: 'Desgaste emocional ou isolamento mínimo no momento atual.',
    };
  }
  if (score <= 5.9) {
    return {
      label: 'Moderado',
      badgeClass:
        'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      colorClass: 'text-amber-600 dark:text-amber-400',
      description: 'Presença intermitente de tensão emocional ou distanciamento.',
    };
  }
  return {
    label: 'Elevado (Alerta)',
    badgeClass:
      'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    colorClass: 'text-rose-600 dark:text-rose-400',
    description: 'Sobrecarga relevante; recomenda-se cuidado ativo e rede de apoio.',
  };
}

/**
 * Motor diagnóstico refinado: cruza os 5 pilares PERMA com Emoções Negativas, Saúde Física e Solidão.
 */
export function getVerdictForScores(scores: PermaScores): VerdictData {
  const { pos, eng, rel, mea, acc, overall, neg, health, loneliness, lowestPillar } = scores;

  const alerts: string[] = [];
  if (neg >= 6.0) {
    alerts.push(
      `Emoções Negativas elevadas (${neg.toFixed(1)}/10): frequência expressiva de ansiedade, irritação ou tristeza.`
    );
  }
  if (loneliness >= 6.0) {
    alerts.push(
      `Solidão elevada (${loneliness.toFixed(1)}/10): sensação subjetiva de isolamento no cotidiano.`
    );
  }
  if (health < 5.0) {
    alerts.push(
      `Saúde Física abaixo do ideal (${health.toFixed(1)}/10): baixa vitalidade física pode drenar foco e humor.`
    );
  }

  const pillarSpecificAdvice: Record<PillarKey, { title: string; body: string; action: string }> = {
    pos: {
      title: 'Fortalecimento de Emoções Positivas (P)',
      body: 'Entre os cinco pilares do PERMA, suas Emoções Positivas ficaram com o menor índice. Isso mostra que alegria, contentamento e entusiasmo têm aparecido pouco na rotina, mesmo quando você dá conta das tarefas. Separar pequenos momentos do dia para descanso real e gratidão ajuda a recuperar seu bem-estar emocional.',
      action:
        'Anote 3 momentos positivos do seu dia antes de dormir e reserve 15 minutos diários para lazer sem telas.',
    },
    eng: {
      title: 'Expansão de Engajamento & Flow (E)',
      body: 'Seu principal espaço de melhora está no pilar de Engajamento. Pode ser que a rotina atual esteja mecânica, repetitiva ou cheia de interrupções, dificultando entrar em estado de foco pleno (Flow). Usar seus pontos fortes em desafios na medida certa ajuda a renovar sua energia.',
      action:
        'Crie blocos de foco de 45 minutos sem notificações e inclua uma atividade estimulante de que você realmente goste nesta semana.',
    },
    rel: {
      title: 'Nutrição de Relacionamentos Positivos (R)',
      body: 'Os Relacionamentos apareceram como a área que mais pede atenção agora. Vínculos seguros e apoio mútuo são uma das proteções mais fortes contra o esgotamento. Aprofundar conversas verdadeiras e contar com pessoas de confiança traz alívio rápido para todo o seu bem-estar.',
      action:
        'Inicie uma conversa presencial ou por ligação com alguém importante para você, ouvindo com atenção e sem distrações.',
    },
    mea: {
      title: 'Clareza de Sentido & Propósito (M)',
      body: 'Sua menor pontuação ficou em Sentido e Propósito. Quando o dia a dia se desconecta do motivo maior das suas escolhas, mesmo uma rotina produtiva pode deixar sensação de vazio. Ligar suas ações diárias ao que você valoriza ou ao bem de outras pessoas devolve direção.',
      action:
        'Liste seus 3 valores mais importantes e pense em como colocá-los em prática em um projeto pessoal ou ajuda a alguém.',
    },
    acc: {
      title: 'Consolidação de Realização & Maestria (A)',
      body: 'O pilar de Realização teve a menor nota. Isso pode acontecer tanto por metas pouco claras quanto por uma autocrítica muito forte, que impede você de valorizar o que já conquista. Dividir objetivos grandes em entregas simples e celebrar o caminho fortalece sua confiança.',
      action:
        'Defina uma meta pequena e clara para os próximos 7 dias e registre cada etapa concluída.',
    },
  };

  // Caso 1: Florescimento ou bom PERMA, mas com sobrecarga emocional alta (Estresse oculto)
  if (overall >= 6.8 && neg >= 6.0) {
    return {
      focusPillar: lowestPillar,
      recommendedGuide: 'regulation',
      patternLabel: 'Bom Desempenho com Sobrecarga Emocional',
      title: 'Atenção à Regulação Emocional: Florescimento sob Tensão',
      verdict: `Seu Índice Geral PERMA (${overall.toFixed(1)}/10) mostra várias áreas bem construídas, mas seu nível de Emoções Negativas (${neg.toFixed(1)}/10) está alto. Esse padrão é comum em pessoas dedicadas e produtivas que carregam em silêncio muita ansiedade, irritação ou tristeza. Antes de exigir mais rendimento de si mesmo, vale priorizar descanso e alívio emocional.`,
      shortAdvice:
        'Priorize pausas de descanso físico, limites claros de agenda e cuidados para aliviar a ansiedade; em paralelo, cuide do pilar mais baixo.',
      alerts,
    };
  }

  // Caso 2: Solidão alta combinada com relacionamentos baixos
  if (loneliness >= 6.0 && rel < 6.5) {
    return {
      focusPillar: 'rel',
      recommendedGuide: 'rel',
      patternLabel: 'Alerta de Isolamento & Vínculos',
      title: 'Prioridade em Conexões Autênticas e Redução da Solidão',
      verdict: `Além da nota em Relacionamentos (${rel.toFixed(1)}/10), o índice de Solidão chegou a ${loneliness.toFixed(1)}/10. Sentir solidão não significa apenas estar fisicamente sozinho, mas perceber que falta alguém que compreenda e apoie você. Retomar laços seguros com amigos, familiares ou grupos de interesse é o passo mais importante agora.`,
      shortAdvice:
        'Busque encontros reais, ligações por voz ou grupos presenciais e compartilhe como tem se sentido com alguém de confiança.',
      alerts,
    };
  }

  // Caso 3: Saúde física comprometida impactando energia e pilares positivos
  if (health < 5.0 && (pos < 6.5 || eng < 6.5)) {
    return {
      focusPillar: lowestPillar,
      recommendedGuide: 'regulation',
      patternLabel: 'Desgaste Físico e Bem-Estar',
      title: 'Base Física Pede Cuidado para Sustentar Emoção e Foco',
      verdict: `Sua nota em Saúde Física (${health.toFixed(1)}/10) pede atenção e vem junto de pontuações baixas em disposição emocional ou engajamento. Corpo e mente caminham juntos: noites mal dormidas, falta de movimento ou cansaço físico contínuo reduzem muito a energia para sentir prazer e concentração.`,
      shortAdvice:
        'Comece cuidando do sono regular, da hidratação e de caminhadas leves antes de tentar grandes mudanças psicológicas.',
      alerts,
    };
  }

  // Caso 4: Florescimento Pleno e Equilibrado
  if (
    pos >= 8.0 &&
    eng >= 8.0 &&
    rel >= 8.0 &&
    mea >= 8.0 &&
    acc >= 8.0 &&
    neg <= 3.5 &&
    loneliness <= 3.5
  ) {
    return {
      focusPillar: lowestPillar,
      recommendedGuide: lowestPillar,
      patternLabel: 'Florescimento Pleno',
      title: 'Excelente Equilíbrio Multidimensional no Modelo PERMA',
      verdict: `Parabéns: todas as cinco dimensões do seu PERMA-Profiler atingiram patamares altos (média geral ${overall.toFixed(1)}/10) com baixo desgaste emocional (${neg.toFixed(1)}/10) e baixa solidão (${loneliness.toFixed(1)}/10). Esse perfil caracteriza florescimento humano consistente. Continue nutrindo seus hábitos de sustentação e observe o pilar relativamente mais discreto para seguir evoluindo.`,
      shortAdvice: pillarSpecificAdvice[lowestPillar].action,
      alerts,
    };
  }

  // Caso 5: Diagnóstico padrão centrado no menor pilar PERMA + alertas complementares se existirem
  const detail = pillarSpecificAdvice[lowestPillar];
  const extraNote =
    neg >= 5.0
      ? ` Vale também monitorar suas Emoções Negativas (${neg.toFixed(1)}/10) para evitar que a tensão cotidiana ofusque seus avanços.`
      : '';

  return {
    focusPillar: lowestPillar,
    recommendedGuide: lowestPillar,
    patternLabel: `Foco de Evolução: ${lowestPillar.toUpperCase()}`,
    title: detail.title,
    verdict: `${detail.body}${extraNote}`,
    shortAdvice: detail.action,
    alerts,
  };
}
