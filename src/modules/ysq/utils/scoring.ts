import { DOMAINS, SCHEMAS, QUESTIONS } from '../data/ysqData';
import {
  AssessmentReport,
  DomainScoreResult,
  ParticipantProfile,
  SchemaScoreResult,
  SeverityLevel,
} from '../types/ysq';

export function getSeverityLevel(averageScore: number, highItemsCount: number): SeverityLevel {
  if (averageScore >= 4.8 || (averageScore >= 4.2 && highItemsCount >= 3)) {
    return 'very_high';
  }
  if (averageScore >= 3.6 || (averageScore >= 3.0 && highItemsCount >= 2)) {
    return 'high';
  }
  if (averageScore >= 2.3) {
    return 'moderate';
  }
  return 'low';
}

export function getSeverityLabel(severity: SeverityLevel): string {
  switch (severity) {
    case 'very_high':
      return 'Hiperativado (Muito Forte no Cotidiano)';
    case 'high':
      return 'Ativado (Forte Influência)';
    case 'moderate':
      return 'Latente (Ativa sob Estresse)';
    case 'low':
      return 'Silencioso (Equilibrado e Saudável)';
  }
}

export function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case 'very_high':
      return 'text-rose-600 bg-rose-50 border-rose-200';
    case 'high':
      return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'moderate':
      return 'text-amber-600 bg-amber-50 border-amber-200';
    case 'low':
      return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  }
}

export function calculateAssessmentReport(
  participant: ParticipantProfile,
  answers: Record<number, number>
): AssessmentReport {
  // 1. Calculate each schema score
  const schemaResults: SchemaScoreResult[] = SCHEMAS.map((schema) => {
    const itemScores = schema.questionIndices.map((qId) => {
      const q = QUESTIONS.find((item) => item.id === qId);
      const score = answers[qId] || 1;
      return {
        questionId: qId,
        questionText: q?.text || '',
        score,
      };
    });

    const rawScore = itemScores.reduce((acc, curr) => acc + curr.score, 0);
    const averageScore = Number((rawScore / itemScores.length).toFixed(2));
    const highItemsCount = itemScores.filter((item) => item.score >= 5).length;
    const severity = getSeverityLevel(averageScore, highItemsCount);
    const severityLabel = getSeverityLabel(severity);

    return {
      schema,
      rawScore,
      averageScore,
      severity,
      severityLabel,
      highItemsCount,
      itemScores,
    };
  });

  // Sort schemaResults: highest average score first
  const sortedSchemas = [...schemaResults].sort((a, b) => b.averageScore - a.averageScore);

  const activeSchemas = sortedSchemas.filter(
    (s) => s.severity === 'very_high' || s.severity === 'high'
  );
  const moderateSchemas = sortedSchemas.filter((s) => s.severity === 'moderate');
  const silentSchemas = sortedSchemas.filter((s) => s.severity === 'low');

  // 2. Calculate Domain Scores
  const domainResults: DomainScoreResult[] = DOMAINS.map((domain) => {
    const domainSchemas = schemaResults.filter((s) => s.schema.domainId === domain.id);
    const totalAvg = domainSchemas.reduce((acc, curr) => acc + curr.averageScore, 0);
    const averageScore = Number((totalAvg / domainSchemas.length).toFixed(2));
    const activeSchemasCount = domainSchemas.filter(
      (s) => s.severity === 'very_high' || s.severity === 'high'
    ).length;
    const moderateSchemasCount = domainSchemas.filter((s) => s.severity === 'moderate').length;

    let severity: SeverityLevel = 'low';
    if (averageScore >= 4.8) severity = 'very_high';
    else if (averageScore >= 4.0 || activeSchemasCount >= 2) severity = 'high';
    else if (averageScore >= 2.4 || activeSchemasCount >= 1) severity = 'moderate';

    return {
      domain,
      averageScore,
      activeSchemasCount,
      moderateSchemasCount,
      schemas: domainSchemas,
      severity,
    };
  });

  // 3. Overall Burden Index (% based on all 90 schema items: min = 90, max = 540)
  const totalItemsScore = schemaResults.reduce((acc, s) => acc + s.rawScore, 0);
  const totalItemsCount = schemaResults.reduce((acc, s) => acc + s.itemScores.length, 0) || 90;
  const minTotal = totalItemsCount * 1;
  const maxTotal = totalItemsCount * 6;
  const overallBurdenIndex = Math.max(
    0,
    Math.min(100, Math.round(((totalItemsScore - minTotal) / (maxTotal - minTotal)) * 100))
  );

  // 4. Generate dynamic psychological narrative
  const topSchemaIds = activeSchemas.slice(0, 3).map((s) => s.schema.id);
  const primarySchema = activeSchemas[0]?.schema;
  const secondarySchema = activeSchemas[1]?.schema;
  const tertiarySchema = activeSchemas[2]?.schema;

  // Dynamic Profile Title
  let profileTitle = 'Perfil Adaptativo e Equilibrado';
  if (topSchemaIds.includes('pi') && topSchemaIds.includes('as')) {
    profileTitle = 'Padrão de Autocobrança Altruísta (Foco no Outro e Risco de Esgotamento)';
  } else if (topSchemaIds.includes('ab') && topSchemaIds.includes('pe')) {
    profileTitle = 'Padrão de Apego Ansioso (Medo de Rejeição, Vazio e Necessidade de Segurança)';
  } else if (topSchemaIds.includes('pi') && topSchemaIds.includes('pp')) {
    profileTitle = 'Padrão Perfeccionista Severo (Autocrítica Rígida e Dificuldade em Aceitar Erros)';
  } else if (topSchemaIds.includes('sb') && topSchemaIds.includes('as')) {
    profileTitle = 'Padrão de Anulação Pessoal (Dificuldade em Dizer Não e Cuidar de Si)';
  } else if (topSchemaIds.includes('da') && topSchemaIds.includes('is')) {
    profileTitle = 'Padrão Defensivo e Retraído (Medo de ser Machucado e Sensação de Não Pertencer)';
  } else if (topSchemaIds.includes('fr') || topSchemaIds.includes('di')) {
    profileTitle = 'Padrão de Insegurança e Dúvida da Própria Capacidade';
  } else if (topSchemaIds.includes('vd') || topSchemaIds.includes('np')) {
    profileTitle = 'Padrão de Apreensão e Alerta Constante (Esperando que Algo dê Errado)';
  } else if (topSchemaIds.includes('gr') || topSchemaIds.includes('ai')) {
    profileTitle = 'Padrão de Impaciência com Limites e Dificuldade de Autodisciplina';
  } else if (activeSchemas.length > 0) {
    profileTitle = `Padrão com Destaque em ${primarySchema?.name || 'Reatividade Emocional'}`;
  }

  // Dominant Themes
  const dominantThemes: string[] = [];
  if (activeSchemas.length === 0) {
    dominantThemes.push('Boa capacidade de lidar com estresses diários sem perder o equilíbrio');
    dominantThemes.push('Facilidade para estabelecer limites saudáveis sem culpa');
    dominantThemes.push('Relacionamentos afetivos com boa segurança e independência madura');
  } else {
    activeSchemas.slice(0, 4).forEach((s) => {
      dominantThemes.push(`${s.schema.name}: ${s.schema.plainExplanation || s.schema.shortDescription}`);
    });
  }

  // Executive Summary Narrative
  let executiveSummary = '';
  if (activeSchemas.length === 0) {
    executiveSummary = `${participant.name}, o seu resultado no teste YSQ-S3 aponta um perfil emocional equilibrado e saudável, com um índice geral baixo de ativação dos esquemas (${overallBurdenIndex}%). Na prática, você tende a lidar com frustrações e imprevistos do dia a dia sem cair em reações exageradas ou em autocríticas severas. Suas necessidades básicas de acolhimento, autonomia e limites mostram boa base, favorecendo a autoconfiança e relações mais estáveis.`;
  } else {
    const activeCountText =
      activeSchemas.length === 1
        ? '1 esquema principal em nível ativo'
        : `${activeSchemas.length} esquemas com ativação mais forte`;

    const domainImpactText = domainResults
      .filter((d) => d.severity === 'high' || d.severity === 'very_high')
      .map((d) => `"${d.domain.name} (${d.domain.plainName || ''})"`)
      .join(', ');

    executiveSummary = `${participant.name}, suas respostas indicam ${activeCountText}, com um índice geral de ${overallBurdenIndex}%. Em palavras simples, esquemas são como "lentes emocionais" aprendidas lá atrás para nos proteger. Hoje, o padrão que aparece com mais força no seu dia a dia é "${primarySchema?.name}"${
      secondarySchema ? `, seguido por "${secondarySchema.name}"` : ''
    }${tertiarySchema ? ` e "${tertiarySchema.name}"` : ''}. ${
      domainImpactText
        ? `A área que mais pede atenção e cuidado é ${domainImpactText}.`
        : ''
    } Em momentos de estresse, cansaço ou conflito, sua mente pode repetir ideias automáticas como: "${primarySchema?.coreBelief || ''}". Perceber esse movimento é o primeiro passo para responder com mais calma e leveza.`;
  }

  // Coping Tendency Summary
  let copingTendencySummary = '';
  if (activeSchemas.length === 0) {
    copingTendencySummary =
      'Como você costuma agir sob pressão: predomínio do Modo Adulto Saudável. Você tende a conversar com franqueza sobre o que sente, negociar prazos com tranquilidade e equilibrar responsabilidades com pausas de descanso.';
  } else if (topSchemaIds.includes('pi') || topSchemaIds.includes('pp') || topSchemaIds.includes('gr')) {
    copingTendencySummary =
      'Como você costuma agir sob pressão: tendência a reagir atacando ou controlando (hipercompensação). Quando surge insegurança ou medo de falhar, o impulso automático é tentar controlar tudo, cobrar perfeição de si mesmo e acelerar o ritmo para não parecer vulnerável.';
  } else if (topSchemaIds.includes('ie') || topSchemaIds.includes('is') || topSchemaIds.includes('da')) {
    copingTendencySummary =
      'Como você costuma agir sob pressão: tendência ao afastamento (evitação). Diante de conflitos, cobranças ou conversas íntimas, você tende a se fechar, evitar o assunto ou buscar tarefas solitárias para se proteger de possíveis mágoas.';
  } else if (topSchemaIds.includes('sb') || topSchemaIds.includes('as') || topSchemaIds.includes('ab')) {
    copingTendencySummary =
      'Como você costuma agir sob pressão: tendência a ceder (rendição). Você costuma engolir o que sente e dizer "sim" mesmo cansado, tentando evitar brigas, desagrado ou o medo de perder alguém importante.';
  } else {
    copingTendencySummary =
      'Como você costuma agir sob pressão: estilo misto. Você alterna momentos em que se cala e aceita o desconforto com momentos em que tenta assumir o controle de tudo para se sentir seguro.';
  }

  // Relational and Work Impact
  let relationalAndWorkImpact = '';
  if (activeSchemas.length === 0) {
    relationalAndWorkImpact =
      'Nos relacionamentos e no trabalho: Você costuma se comunicar com clareza, coopera bem com colegas, sabe dizer "não" com gentileza e não leva pequenos atritos do dia a dia para o lado pessoal.';
  } else {
    let impactDescription =
      'desgaste recorrente nos momentos de pressão que aciona reações automáticas do seu padrão principal';
    if (topSchemaIds.includes('pi') || topSchemaIds.includes('as')) {
      impactDescription =
        'sobrecarga crônica, cansaço mental e dificuldade para delegar tarefas ou descansar sem culpa';
    } else if (topSchemaIds.includes('gr') || topSchemaIds.includes('ai')) {
      impactDescription =
        'impaciência com regras, limites e rotinas repetitivas, além de dificuldade em sustentar disciplina constante ou ouvir "não"';
    } else if (topSchemaIds.includes('ab') || topSchemaIds.includes('pe')) {
      impactDescription =
        'insegurança quando as pessoas parecem distantes, necessidade frequente de confirmação afetiva e receio de ficar sozinho';
    } else if (topSchemaIds.includes('sb') || topSchemaIds.includes('ba')) {
      impactDescription =
        'dificuldade em colocar limites firmes e dizer "não", acabando por ceder contra a própria vontade para evitar atritos';
    } else if (topSchemaIds.includes('da') || topSchemaIds.includes('is')) {
      impactDescription =
        'tendência a manter guarda elevada, desconfiar das intenções alheias e sentir que não pertence de verdade ao grupo';
    } else if (topSchemaIds.includes('ie')) {
      impactDescription =
        'dificuldade em expressar emoções espontaneamente, passando uma imagem de frieza ou rigidez mesmo quando há desconforto por dentro';
    } else if (topSchemaIds.includes('fr') || topSchemaIds.includes('di') || topSchemaIds.includes('vd')) {
      impactDescription =
        'dúvida sobre a própria capacidade diante de decisões importantes, medo de falhar e estado frequente de alerta para imprevistos';
    } else if (topSchemaIds.includes('dv') || topSchemaIds.includes('pp') || topSchemaIds.includes('np')) {
      impactDescription =
        'tensão ao receber feedbacks ou cobranças, autocrítica rígida e foco rápido no que pode dar errado';
    } else if (primarySchema?.plainExplanation) {
      impactDescription = `sensibilidade ligada a "${primarySchema.name}": ${primarySchema.plainExplanation}`;
    }
    relationalAndWorkImpact = `Nos relacionamentos e no trabalho: O seu padrão aponta que você pode estar lidando com ${impactDescription}.`;
  }

  // Therapeutic & Development Priorities
  const therapeuticPriorities: string[] = [];
  if (activeSchemas.length === 0) {
    therapeuticPriorities.push('Continue mantendo suas rotinas de descanso, sono de qualidade e tempo com pessoas queridas.');
    therapeuticPriorities.push('Aproveite sua estabilidade emocional para encarar novos projetos com leveza e curiosidade.');
    therapeuticPriorities.push('Sirva como um porto seguro e exemplo de equilíbrio para quem convive com você.');
  } else {
    activeSchemas.slice(0, 3).forEach((s) => {
      s.schema.clinicalRecommendations.slice(0, 2).forEach((rec) => {
        therapeuticPriorities.push(rec);
      });
    });
    // Add healthy adult perspective in plain language
    therapeuticPriorities.push(
      `Frase de Apoio para a sua mente: "${primarySchema?.healthyAdultPerspective || 'Minhas necessidades têm valor e eu mereço cuidar de mim com gentileza.'}"`
    );
  }

  return {
    id: `ysq-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    participant,
    answers,
    schemaResults,
    domainResults,
    activeSchemas,
    moderateSchemas,
    silentSchemas,
    overallBurdenIndex,
    profileTitle,
    executiveSummary,
    dominantThemes,
    copingTendencySummary,
    relationalAndWorkImpact,
    therapeuticPriorities,
  };
}
