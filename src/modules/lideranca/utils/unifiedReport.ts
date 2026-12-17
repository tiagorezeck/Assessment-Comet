import { ALL_QUIZZES } from '../data/quizzes';
import {
  AssessmentStageConfig,
  CharacterizedDimension,
  MacroAreaKey,
  MacroAreaSummary,
  QuizAnswers,
  QuizDefinition,
  QuizReport,
  StageId,
  UnifiedLeadershipReport,
} from '../types/quiz';
import { computeQuizReport } from './scoring';

export const ASSESSMENT_STAGES: AssessmentStageConfig[] = [
  {
    id: 'etapa_1',
    number: 1,
    title: 'Etapa 1 — Base & Conduta de Gestão',
    shortTitle: 'Etapa 1 · Base e Estilo',
    subtitle: 'Capítulos 1, 3, 4, 5 e 6 · 5 blocos · 86 itens',
    description:
      'Mapeia sua visão conceitual de liderança, competências técnicas/humanas/conceituais, orientação para tarefas vs. relacionamentos, flexibilidade situacional (SLII®) e estilo Caminho–Meta.',
    estimatedMinutes: 10,
    color: '#4F46E5',
    quizIds: ['quiz_1', 'quiz_3', 'quiz_4', 'quiz_5', 'quiz_6'],
  },
  {
    id: 'etapa_2',
    number: 2,
    title: 'Etapa 2 — Vínculo, Propósito & Serviço',
    shortTitle: 'Etapa 2 · Propósito e Serviço',
    subtitle: 'Capítulos 7, 8, 9, 10 e 13 · 5 blocos · 79 itens',
    description:
      'Avalia a qualidade da troca líder–membro (LMX-7), seu perfil de seguimento (Kelley), liderança transformacional, liderança autêntica e os 7 pilares da liderança servidora.',
    estimatedMinutes: 10,
    color: '#2563EB',
    quizIds: ['quiz_7', 'quiz_8', 'quiz_9', 'quiz_10', 'quiz_13'],
  },
  {
    id: 'etapa_3',
    number: 3,
    title: 'Etapa 3 — Mudança & Cultura Inclusiva',
    shortTitle: 'Etapa 3 · Adaptação e Inclusão',
    subtitle: 'Capítulos 11, 12 e 14 · 3 blocos · 76 itens',
    description:
      'Investiga sua capacidade de conduzir desafios adaptativos complexos, práticas diárias de inclusão nas equipes e consciência sobre vieses de gênero na liderança.',
    estimatedMinutes: 9,
    color: '#0D9488',
    quizIds: ['quiz_11', 'quiz_12', 'quiz_14'],
  },
];

export const MACRO_AREA_CONFIG: {
  key: MacroAreaKey;
  code: string;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  quizIds: string[];
}[] = [
  {
    key: 'conceito_habilidades',
    code: 'CH',
    label: 'Conceito & Habilidades',
    shortLabel: 'Conceito',
    description: 'Visão conceitual da liderança (Cap. 1) e competências Técnica, Humana e Conceitual (Cap. 3).',
    color: '#EF4444',
    quizIds: ['quiz_1', 'quiz_3'],
  },
  {
    key: 'estilo_situacao',
    code: 'ES',
    label: 'Estilo & Situação',
    shortLabel: 'Estilo',
    description: 'Comportamento Tarefa/Relação (Cap. 4), Liderança Situacional SLII® (Cap. 5) e Caminho–Meta (Cap. 6).',
    color: '#F59E0B',
    quizIds: ['quiz_4', 'quiz_5', 'quiz_6'],
  },
  {
    key: 'relacoes_lmx',
    code: 'RL',
    label: 'Relações & LMX',
    shortLabel: 'Relações',
    description: 'Qualidade da troca líder–membro LMX-7 (Cap. 7) e estilos de seguimento de Kelley (Cap. 13).',
    color: '#10B981',
    quizIds: ['quiz_7', 'quiz_13'],
  },
  {
    key: 'visao_autenticidade',
    code: 'VA',
    label: 'Visão & Autenticidade',
    shortLabel: 'Visão',
    description: 'Liderança Transformacional vs. Transacional (Cap. 8) e Liderança Autêntica (Cap. 9).',
    color: '#2563EB',
    quizIds: ['quiz_8', 'quiz_9'],
  },
  {
    key: 'servico_adaptacao',
    code: 'SA',
    label: 'Serviço & Adaptação',
    shortLabel: 'Serviço',
    description: 'Os 7 comportamentos da Liderança Servidora (Cap. 10) e os 6 da Liderança Adaptativa (Cap. 11).',
    color: '#8B5CF6',
    quizIds: ['quiz_10', 'quiz_11'],
  },
  {
    key: 'inclusao_vieses',
    code: 'IV',
    label: 'Inclusão & Vieses',
    shortLabel: 'Inclusão',
    description: 'Práticas diárias de Liderança Inclusiva (Cap. 12) e consciência sobre Viés de Gênero (Cap. 14).',
    color: '#0D9488',
    quizIds: ['quiz_12', 'quiz_14'],
  },
];

export function getQuizTotalItemsCount(quiz: QuizDefinition): number {
  if (quiz.format === 'scenario') return quiz.scenarios?.length || 0;
  if (quiz.format === 'binary') {
    return quiz.binaryCategories?.reduce((acc, c) => acc + c.behaviors.length, 0) || 0;
  }
  return quiz.questions?.length || 0;
}

export function isQuizAnsweredComplete(quiz: QuizDefinition, answers?: QuizAnswers): boolean {
  if (!answers) return false;
  if (quiz.format === 'scenario' && quiz.scenarios) {
    return quiz.scenarios.every((s) => Boolean(answers[`s${s.id}`]));
  }
  if (quiz.format === 'binary' && quiz.binaryCategories) {
    return quiz.binaryCategories.every((cat) =>
      cat.behaviors.every((b) => answers[`q${b.id}`] === 'yes' || answers[`q${b.id}`] === 'no')
    );
  }
  if (quiz.questions) {
    return quiz.questions.every((q) => answers[`q${q.id}`] !== undefined);
  }
  return false;
}

export function getStageByQuizId(quizId: string): AssessmentStageConfig | undefined {
  return ASSESSMENT_STAGES.find((stage) => stage.quizIds.includes(quizId));
}

export function getStageStats(
  stage: AssessmentStageConfig,
  answersByQuiz: Record<string, QuizAnswers>
) {
  const quizzes = stage.quizIds
    .map((id) => ALL_QUIZZES.find((q) => q.id === id))
    .filter((q): q is QuizDefinition => Boolean(q));

  let totalItems = 0;
  let answeredItems = 0;
  let completedBlocks = 0;
  let firstIncompleteQuizId = stage.quizIds[0];
  let foundIncomplete = false;

  for (const quiz of quizzes) {
    const qTotal = getQuizTotalItemsCount(quiz);
    const ans = answersByQuiz[quiz.id] || {};
    const qAnswered = Object.keys(ans).length;
    totalItems += qTotal;
    answeredItems += Math.min(qAnswered, qTotal);
    if (isQuizAnsweredComplete(quiz, ans)) {
      completedBlocks++;
    } else if (!foundIncomplete) {
      firstIncompleteQuizId = quiz.id;
      foundIncomplete = true;
    }
  }

  const isComplete = completedBlocks === quizzes.length && quizzes.length > 0;
  const progressPct = totalItems > 0 ? Math.round((answeredItems / totalItems) * 100) : 0;

  return {
    totalItems,
    answeredItems,
    completedBlocks,
    totalBlocks: quizzes.length,
    isComplete,
    progressPct,
    firstIncompleteQuizId,
  };
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `uni-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getQuizNormalizedPercent(report: QuizReport): number {
  if (report.quizId === 'quiz_5') {
    return Math.round(((report.totalScore || 0) / (report.totalMaxScore || 4)) * 100);
  }
  if (report.quizId === 'quiz_7') {
    return Math.round(((report.totalScore || 7) / (report.totalMaxScore || 35)) * 100);
  }
  if (report.quizId === 'quiz_12') {
    const total = report.totalMaxScore || 30;
    const yesCount = total - (report.totalScore || 0);
    return Math.round((yesCount / total) * 100);
  }
  if (report.dimensions.length === 0) return 0;
  const avg =
    report.dimensions.reduce((acc, d) => acc + (d.score / (d.maxScore || 1)) * 100, 0) /
    report.dimensions.length;
  return Math.round(avg);
}

function getLevelLabel(pct: number): string {
  if (pct >= 75) return 'Nível Alto';
  if (pct >= 55) return 'Nível Moderado';
  return 'Nível em Desenvolvimento';
}

export function computeUnifiedReport(
  answersByQuiz: Record<string, QuizAnswers>,
  respondentName?: string,
  respondentRole?: string
): UnifiedLeadershipReport {
  const completedAt = new Date().toISOString();
  const quizReports: Record<string, QuizReport> = {};
  const completedQuizIds: string[] = [];

  for (const quiz of ALL_QUIZZES) {
    const ans = answersByQuiz[quiz.id];
    if (isQuizAnsweredComplete(quiz, ans)) {
      quizReports[quiz.id] = computeQuizReport(quiz, ans, respondentName, respondentRole);
      completedQuizIds.push(quiz.id);
    }
  }

  const completedStages: StageId[] = ASSESSMENT_STAGES.filter((stage) =>
    stage.quizIds.every((qId) => completedQuizIds.includes(qId))
  ).map((stage) => stage.id);

  const isComplete = completedQuizIds.length === ALL_QUIZZES.length;

  // Compute 6 MacroAreas strictly from completed quizzes
  const macroAreas: MacroAreaSummary[] = MACRO_AREA_CONFIG.map((cfg) => {
    const doneIds = cfg.quizIds.filter((qId) => Boolean(quizReports[qId]));
    const totalCount = cfg.quizIds.length;
    const completedCount = doneIds.length;

    if (completedCount === 0) {
      return {
        ...cfg,
        percentage: 0,
        levelLabel: 'Aguardando resposta',
        completedCount: 0,
        totalCount,
        status: 'pending',
      };
    }

    const pcts = doneIds.map((qId) => getQuizNormalizedPercent(quizReports[qId]));
    const avgPct = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
    const status = completedCount === totalCount ? 'complete' : 'partial';

    return {
      ...cfg,
      percentage: avgPct,
      levelLabel:
        status === 'complete'
          ? getLevelLabel(avgPct)
          : `Parcial (${completedCount}/${totalCount} blocos)`,
      completedCount,
      totalCount,
      status,
    };
  });

  // Extract High & Low characterized dimensions strictly from completed quizzes
  const highLevelDimensions: CharacterizedDimension[] = [];
  const lowLevelDimensions: CharacterizedDimension[] = [];

  const addCharacterized = (
    quizId: string,
    chapter: number,
    label: string,
    scoreLabel: string,
    percentage: number,
    rangeLabel: string,
    color: string,
    code: string,
    tone: string
  ) => {
    const entry: CharacterizedDimension = {
      quizId,
      chapter,
      label,
      scoreLabel,
      percentage,
      rangeLabel,
      color,
      code,
    };
    if (tone === 'high' || tone === 'moderate-high') {
      highLevelDimensions.push(entry);
    } else if (tone === 'low' || tone === 'moderate-low') {
      lowLevelDimensions.push(entry);
    }
  };

  for (const quiz of ALL_QUIZZES) {
    const rep = quizReports[quiz.id];
    if (!rep) continue;

    const macro = MACRO_AREA_CONFIG.find((m) => m.quizIds.includes(quiz.id));
    const code = `C${quiz.chapter}`;

    if (quiz.id === 'quiz_5') {
      const pct = Math.round(((rep.totalScore || 0) / (rep.totalMaxScore || 4)) * 100);
      addCharacterized(
        quiz.id,
        quiz.chapter,
        'Acurácia Situacional SLII®',
        `${rep.totalScore}/${rep.totalMaxScore}`,
        pct,
        rep.primaryClassification.title,
        macro?.color || '#F59E0B',
        code,
        rep.primaryClassification.tone
      );
      continue;
    }

    if (quiz.id === 'quiz_7') {
      const pct = Math.round(((rep.totalScore || 0) / 35) * 100);
      addCharacterized(
        quiz.id,
        quiz.chapter,
        'Troca Líder–Membro (LMX-7)',
        `${rep.totalScore}/35`,
        pct,
        rep.primaryClassification.subtitle,
        macro?.color || '#10B981',
        code,
        rep.primaryClassification.tone
      );
      continue;
    }

    if (quiz.id === 'quiz_12') {
      const yesCount = (rep.totalMaxScore || 30) - (rep.totalScore || 0);
      const pct = Math.round((yesCount / (rep.totalMaxScore || 30)) * 100);
      addCharacterized(
        quiz.id,
        quiz.chapter,
        'Práticas de Liderança Inclusiva',
        `${rep.totalScore} “Não”`,
        pct,
        rep.primaryClassification.title,
        macro?.color || '#0D9488',
        code,
        rep.primaryClassification.tone
      );
      continue;
    }

    if (quiz.id === 'quiz_1') continue;

    rep.dimensions.forEach((d) => {
      const pct = Math.round((d.score / (d.maxScore || 1)) * 100);
      addCharacterized(
        quiz.id,
        quiz.chapter,
        d.label,
        `${d.score}/${d.maxScore}`,
        pct,
        d.rangeLabel,
        d.color,
        code,
        d.tone
      );
    });
  }

  highLevelDimensions.sort((a, b) => b.percentage - a.percentage);
  lowLevelDimensions.sort((a, b) => a.percentage - b.percentage);

  const answeredMacros = macroAreas.filter((m) => m.status !== 'pending');
  const sortedAnswered = [...answeredMacros].sort((a, b) => b.percentage - a.percentage);
  const topMacro = sortedAnswered[0];
  const secondMacro = sortedAnswered[1];

  const quote =
    '“Liderança é um processo pelo qual um indivíduo influencia um grupo de indivíduos para alcançar um objetivo comum.” — Peter G. Northouse';

  let profileCode = 'COMET';
  let profileTitle = 'Diagnóstico Progressivo';
  let headline = `DIAGNÓSTICO PROGRESSIVO (${completedQuizIds.length} DE ${ALL_QUIZZES.length} BLOCOS RESPONDIDOS)`;
  let summary = '';
  const highlights: string[] = [];

  const q1 = quizReports['quiz_1'];
  const q3 = quizReports['quiz_3'];
  const q4 = quizReports['quiz_4'];
  const q5 = quizReports['quiz_5'];
  const q7 = quizReports['quiz_7'];
  const q8 = quizReports['quiz_8'];
  const q12 = quizReports['quiz_12'];
  const q13 = quizReports['quiz_13'];

  if (q1) highlights.push(`Cap. 1 (Conceitualização): ${q1.primaryClassification.title}`);
  if (q3) highlights.push(`Cap. 3 (Habilidades): ${q3.primaryClassification.title}`);
  if (q4) {
    const q4Style = q4.primaryClassification.title.replace('Estilo de liderança dominante: ', '');
    highlights.push(`Cap. 4 (Comportamento): ${q4Style}`);
  }
  if (q5) highlights.push(`Cap. 5 (SLII®): ${q5.primaryClassification.title}`);
  if (q7) highlights.push(`Cap. 7 (LMX-7): ${q7.primaryClassification.title} (${q7.primaryClassification.subtitle})`);
  if (q12) highlights.push(`Cap. 12 (Inclusão): ${q12.primaryClassification.title}`);
  if (q13) {
    const q13Style = q13.primaryClassification.title.replace('Estilo de Seguimento: ', '');
    highlights.push(`Cap. 13 (Kelley): ${q13Style}`);
  }

  if (isComplete && topMacro && secondMacro) {
    const q4Style = q4.primaryClassification.title.replace('Estilo de liderança dominante: ', '');
    const q13Style = q13.primaryClassification.title.replace('Estilo de Seguimento: ', '');

    profileCode = `${topMacro.code}${secondMacro.code}`;
    profileTitle = `${q4Style} · Eixo ${topMacro.label}`;
    headline = `PERFIL INTEGRADO: ${topMacro.label.toUpperCase()} E ${secondMacro.label.toUpperCase()}`;
    summary =
      `Sua avaliação integral nos 13 blocos (3 etapas) da metodologia Northouse aponta maior concentração em ${topMacro.label} (${topMacro.percentage}%) e ${secondMacro.label} (${secondMacro.percentage}%). ` +
      `Na concepção e competências, destaca-se ${q1.primaryClassification.title.toLowerCase()} e ${q3.primaryClassification.title.toLowerCase()}. ` +
      `No comportamento cotidiano, seu padrão predominante na Grade de Liderança é ${q4Style}, com ${q5.primaryClassification.title.toLowerCase()} no modelo situacional SLII®. ` +
      `Nas relações interpessoais e organizacionais, apresenta ${q7.primaryClassification.subtitle.toLowerCase()} no LMX-7, ${q8.primaryClassification.title.toLowerCase()}, classificação de ${q12.primaryClassification.title.toLowerCase()} em inclusão e perfil ${q13Style} na dinâmica de seguimento.`;
  } else {
    profileCode = `${completedQuizIds.length}/${ALL_QUIZZES.length}`;
    profileTitle =
      completedStages.length > 0
        ? `Relatório Parcial · ${completedStages.length}/3 Etapas Concluídas`
        : `Relatório Parcial · ${completedQuizIds.length}/13 Blocos Concluídos`;

    const parts: string[] = [];
    if (topMacro) {
      parts.push(
        `Até este momento (${completedQuizIds.length} de 13 blocos avaliados), o maior destaque apurado está em ${topMacro.label} (${topMacro.percentage}%)${
          secondMacro ? `, seguido de ${secondMacro.label} (${secondMacro.percentage}%)` : ''
        }.`
      );
    }

    const chapterSummaries: string[] = [];
    if (q1) chapterSummaries.push(q1.primaryClassification.title.toLowerCase());
    if (q3) chapterSummaries.push(q3.primaryClassification.title.toLowerCase());
    if (q4) chapterSummaries.push(q4.primaryClassification.title.toLowerCase());
    if (q5) chapterSummaries.push(q5.primaryClassification.title.toLowerCase());
    if (q7) chapterSummaries.push(`LMX-7 em nível ${q7.primaryClassification.subtitle.toLowerCase()}`);
    if (q8) chapterSummaries.push(q8.primaryClassification.title.toLowerCase());
    if (q12) chapterSummaries.push(`liderança inclusiva classificada como ${q12.primaryClassification.title.toLowerCase()}`);
    if (q13) chapterSummaries.push(q13.primaryClassification.title.toLowerCase());

    if (chapterSummaries.length > 0) {
      parts.push(`Nos instrumentos concluídos destacam-se: ${chapterSummaries.slice(0, 4).join('; ')}.`);
    }

    const pendingStages = ASSESSMENT_STAGES.filter((s) => !completedStages.includes(s.id));
    if (pendingStages.length > 0) {
      parts.push(
        `Para consolidar 100% do diagnóstico COMET, você ainda pode responder quando desejar: ${pendingStages
          .map((s) => `Etapa ${s.number} (${s.title.replace(/^Etapa \d+ — /, '')})`)
          .join(' e ')}.`
      );
    }

    summary = parts.join(' ');
  }

  return {
    id: createId(),
    completedAt,
    respondentName: respondentName?.trim() || undefined,
    respondentRole: respondentRole?.trim() || undefined,
    isComplete,
    completedQuizIds,
    completedStages,
    answersByQuiz,
    quizReports,
    macroAreas,
    highLevelDimensions,
    lowLevelDimensions,
    profileBadge: {
      code: profileCode,
      title: profileTitle,
    },
    narrative: {
      headline,
      quote,
      summary,
      highlights,
    },
  };
}

export function createDemoUnifiedReport(): UnifiedLeadershipReport {
  const answersByQuiz: Record<string, QuizAnswers> = {};

  // Realistic dimension intensity presets (0..1) so demo displays varied highs, moderates, and lows
  const dimTargetRatio: Record<string, Record<string, number>> = {
    quiz_1: { trait: 0.72, ability: 0.85, skill: 0.78, behavior: 0.82, relationship: 0.9, process: 0.75 },
    quiz_3: { technical: 0.68, human: 0.92, conceptual: 0.84 },
    quiz_4: { task: 0.82, relationship: 0.88 },
    quiz_6: { directive: 0.25, supportive: 0.88, participative: 0.84, achievement: 0.74 },
    quiz_8: { transformational: 0.9, transactional: 0.3 },
    quiz_9: { selfAwareness: 0.88, internalizedMoral: 0.92, balancedProcessing: 0.78, relationalTransparency: 0.82 },
    quiz_10: {
      emotionalHealing: 0.78,
      creatingValue: 0.86,
      conceptualSkills: 0.82,
      empowering: 0.9,
      helpingGrow: 0.88,
      puttingFollowersFirst: 0.32,
      behavingEthically: 0.94,
    },
    quiz_11: {
      getOnBalcony: 0.82,
      identifyChallenge: 0.78,
      regulateDistress: 0.28,
      maintainDisciplinedAttention: 0.74,
      giveWorkBack: 0.84,
      protectVoices: 0.86,
    },
    quiz_13: { independentThinking: 0.82, activeEngagement: 0.88 },
    quiz_14: { communal: 0.86, agentic: 0.62 },
  };

  for (const quiz of ALL_QUIZZES) {
    const ans: QuizAnswers = {};

    if (quiz.format === 'scenario' && quiz.scenarios) {
      // 3 correct + 1 divergent scenario for realistic SLII® feedback
      quiz.scenarios.forEach((s, idx) => {
        if (idx === 2) {
          const alt = s.options.find((o) => o.id !== s.correctAnswer) || s.options[0];
          ans[`s${s.id}`] = alt.id;
        } else {
          ans[`s${s.id}`] = s.correctAnswer;
        }
      });
    } else if (quiz.format === 'binary' && quiz.binaryCategories) {
      // Realistic inclusive pattern: strong in some categories, development opportunities in others
      const noIndicesByCat: Record<string, number[]> = {
        inclusion: [2],
        decisionMaking: [1, 4],
        equity: [],
        communications: [3],
        recognition: [0, 2],
        other: [1],
      };
      quiz.binaryCategories.forEach((cat) => {
        const noSet = new Set(noIndicesByCat[cat.key] || []);
        cat.behaviors.forEach((b, bIdx) => {
          ans[`q${b.id}`] = noSet.has(bIdx) ? 'no' : 'yes';
        });
      });
    } else if (quiz.id === 'quiz_7' && quiz.questions) {
      const vals = [5, 4, 4, 5, 4, 4, 4]; // Total = 30/35 (Muito Alto)
      quiz.questions.forEach((q, idx) => {
        ans[`q${q.id}`] = vals[idx % vals.length];
      });
    } else if (quiz.questions && quiz.scale) {
      const minScale = quiz.scale[0]?.value ?? 1;
      const maxScale = quiz.scale[quiz.scale.length - 1]?.value ?? 5;

      // Map each question to its dimension target ratio
      quiz.dimensions?.forEach((dim) => {
        const ratio = dimTargetRatio[quiz.id]?.[dim.key] ?? 0.75;
        dim.items.forEach((itemId, posIdx) => {
          const jitter = posIdx % 2 === 0 ? 0.05 : -0.05;
          const effRatio = Math.max(0.1, Math.min(0.98, ratio + jitter));
          let effectiveVal = Math.round(minScale + effRatio * (maxScale - minScale));
          effectiveVal = Math.max(minScale, Math.min(maxScale, effectiveVal));
          const isReverse = dim.reverseItems?.includes(itemId);
          const rawVal = isReverse ? maxScale + minScale - effectiveVal : effectiveVal;
          ans[`q${itemId}`] = rawVal;
        });
      });

      // Fallback if any question wasn't mapped
      quiz.questions.forEach((q) => {
        if (ans[`q${q.id}`] === undefined) {
          ans[`q${q.id}`] = Math.round((minScale + maxScale) / 2);
        }
      });
    }

    answersByQuiz[quiz.id] = ans;
  }

  const report = computeUnifiedReport(
    answersByQuiz,
    'Carlos Eduardo Silva',
    'Gerência de Operações · Demonstração'
  );

  return {
    ...report,
    id: 'demo-report-preview',
    isDemo: true,
  };
}
