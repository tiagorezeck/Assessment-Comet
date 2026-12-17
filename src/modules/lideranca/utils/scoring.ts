import {
  DimensionResult,
  QuizAnswers,
  QuizDefinition,
  QuizReport,
  ScenarioEvaluation,
  ScoreRangeRule,
} from '../types/quiz';

function findRange(score: number, ranges?: ScoreRangeRule[]): ScoreRangeRule | undefined {
  if (!ranges) return undefined;
  return ranges.find((r) => score >= r.min && score <= r.max);
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getEffectiveLikertScore(
  questionId: number,
  rawScore: number,
  reverseItems?: number[],
  maxScaleValue = 5
): number {
  if (reverseItems && reverseItems.includes(questionId)) {
    return maxScaleValue + 1 - rawScore;
  }
  return rawScore;
}

export function computeQuizReport(
  quiz: QuizDefinition,
  answers: QuizAnswers,
  respondentName?: string,
  respondentRole?: string
): QuizReport {
  const completedAt = new Date().toISOString();
  const base: Omit<QuizReport, 'dimensions' | 'primaryClassification' | 'interpretationNotes'> = {
    id: createId(),
    quizId: quiz.id,
    quizNumber: quiz.number,
    chapter: quiz.chapter,
    quizTitle: quiz.title,
    completedAt,
    respondentName: respondentName?.trim() || undefined,
    respondentRole: respondentRole?.trim() || undefined,
    answers,
  };

  // Format 1: Scenario-based (Quiz 5 - SLII)
  if (quiz.format === 'scenario' && quiz.scenarios) {
    const styleNames: Record<'S1' | 'S2' | 'S3' | 'S4', string> = {
      S1: 'S1 — Direção',
      S2: 'S2 — Treinamento / Orientação',
      S3: 'S3 — Apoio',
      S4: 'S4 — Delegação',
    };
    const styleColors: Record<'S1' | 'S2' | 'S3' | 'S4', string> = {
      S1: '#DC2626',
      S2: '#D97706',
      S3: '#059669',
      S4: '#2563EB',
    };
    const styleDescriptions: Record<'S1' | 'S2' | 'S3' | 'S4', string> = {
      S1: 'Alta Direção, Baixo Apoio — Fornecer instruções claras e supervisão próxima.',
      S2: 'Alta Direção, Alto Apoio — Direcionar e explicar decisões enquanto incentiva contribuições.',
      S3: 'Baixa Direção, Alto Apoio — Encorajar e facilitar a tomada de decisão do liderado.',
      S4: 'Baixa Direção, Baixo Apoio — Transferir responsabilidade e autonomia para decisões.',
    };

    const styleCounts: Record<'S1' | 'S2' | 'S3' | 'S4', number> = { S1: 0, S2: 0, S3: 0, S4: 0 };
    let correctCount = 0;

    const scenarioEvaluations: ScenarioEvaluation[] = quiz.scenarios.map((scenario) => {
      const selectedId = String(answers[`s${scenario.id}`] || '');
      const userOption = scenario.options.find((o) => o.id === selectedId) || scenario.options[0];
      const correctOption = scenario.options.find((o) => o.id === scenario.correctAnswer) || scenario.options[0];
      styleCounts[userOption.style]++;
      const isCorrect = userOption.style === correctOption.style;
      if (isCorrect) correctCount++;

      return {
        id: scenario.id,
        title: scenario.title,
        userOptionId: userOption.id,
        userOptionText: userOption.text,
        userStyle: userOption.style,
        correctOptionId: correctOption.id,
        correctOptionText: correctOption.text,
        correctStyle: correctOption.style,
        isCorrect,
        explanation: scenario.explanation,
      };
    });

    const totalScenarios = quiz.scenarios.length;
    const accuracyPct = Math.round((correctCount / totalScenarios) * 100);
    const flexibilityCount = (Object.values(styleCounts) as number[]).filter((c) => c > 0).length;
    const dominantStyle = (Object.keys(styleCounts) as ('S1' | 'S2' | 'S3' | 'S4')[]).reduce((a, b) =>
      styleCounts[a] >= styleCounts[b] ? a : b
    );

    const dimensions: DimensionResult[] = (['S1', 'S2', 'S3', 'S4'] as const).map((style) => ({
      key: style,
      label: styleNames[style],
      shortLabel: style,
      score: styleCounts[style],
      minScore: 0,
      maxScore: totalScenarios,
      percentage: Math.round((styleCounts[style] / totalScenarios) * 100),
      rangeLabel: `${styleCounts[style]} de ${totalScenarios} seleções`,
      tone: styleCounts[style] > 0 ? 'high' : 'low',
      description: styleDescriptions[style],
      color: styleColors[style],
    }));

    return {
      ...base,
      dimensions,
      totalScore: correctCount,
      totalMaxScore: totalScenarios,
      scenarioEvaluations,
      primaryClassification: {
        title: `Acurácia Situacional: ${correctCount}/${totalScenarios} (${accuracyPct}%)`,
        subtitle: `Estilo predominante selecionado: ${styleNames[dominantStyle]}`,
        summary: styleDescriptions[dominantStyle],
        tone: correctCount >= 3 ? 'high' : correctCount >= 2 ? 'moderate' : 'low',
      },
      secondaryMetrics: [
        {
          label: 'Flexibilidade de Estilo',
          value: `${flexibilityCount} de 4 estilos utilizados`,
        },
        {
          label: 'Adaptabilidade',
          value:
            flexibilityCount >= 3
              ? 'Alta — você adapta seu estilo a diferentes situações'
              : 'Moderada — considere ampliar sua flexibilidade situacional',
        },
      ],
      interpretationNotes: [
        quiz.interpretationIntro,
        ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
      ],
    };
  }

  // Format 2: Binary checklist (Quiz 12 - Inclusive Leadership)
  if (quiz.format === 'binary' && quiz.binaryCategories) {
    let totalNoCount = 0;
    let totalItemsCount = 0;
    const catColors = ['#2563EB', '#DC2626', '#059669', '#D97706', '#7C3AED'];

    const dimensions: DimensionResult[] = quiz.binaryCategories.map((cat, idx) => {
      let noCount = 0;
      cat.behaviors.forEach((b) => {
        totalItemsCount++;
        if (answers[`q${b.id}`] === 'no') {
          noCount++;
          totalNoCount++;
        }
      });
      const total = cat.behaviors.length;
      const yesCount = total - noCount;
      const noPct = (noCount / total) * 100;

      let rangeLabel = 'Precisa de aprimoramento';
      let tone: DimensionResult['tone'] = 'low';
      if (noPct === 0) {
        rangeLabel = 'Excelente!';
        tone = 'high';
      } else if (noPct <= 33) {
        rangeLabel = 'Forte';
        tone = 'moderate-high';
      } else if (noPct <= 66) {
        rangeLabel = 'Em desenvolvimento';
        tone = 'moderate';
      }

      return {
        key: cat.key,
        label: cat.label,
        shortLabel: cat.label,
        score: noCount,
        minScore: 0,
        maxScore: total,
        percentage: Math.round((yesCount / total) * 100),
        rangeLabel,
        tone,
        description: `${yesCount} "Sim" e ${noCount} "Não" em ${total} comportamentos observados.`,
        color: catColors[idx % catColors.length],
        yesCount,
        noCount,
        totalItems: total,
      };
    });

    const overallRange = findRange(totalNoCount, quiz.ranges);
    const sortedByNo = [...dimensions].sort((a, b) => (b.noCount ?? 0) - (a.noCount ?? 0));
    const priorityDevelopmentAreas = sortedByNo.slice(0, 2).map((d) => ({
      label: d.label,
      detail: `${d.noCount} resposta(s) “Não” de ${d.totalItems} — ${d.rangeLabel}`,
    }));

    return {
      ...base,
      dimensions,
      totalScore: totalNoCount,
      totalMaxScore: totalItemsCount,
      priorityDevelopmentAreas,
      primaryClassification: {
        title: overallRange?.label || `${totalNoCount} respostas “Não”`,
        subtitle: `Total de respostas “Não”: ${totalNoCount} de ${totalItemsCount} (pontuações menores indicam maior inclusão)`,
        summary: overallRange?.description || quiz.interpretationIntro,
        tone: overallRange?.tone === 'high' ? 'high' : overallRange?.tone === 'moderate' ? 'moderate' : 'low',
      },
      secondaryMetrics: [
        { label: 'Práticas consolidadas (“Sim”)', value: `${totalItemsCount - totalNoCount} de ${totalItemsCount}` },
        { label: 'Oportunidades (“Não”)', value: `${totalNoCount} de ${totalItemsCount}` },
      ],
      interpretationNotes: [
        quiz.interpretationIntro,
        ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
      ],
    };
  }

  // Format 3A: Single-score Likert (Quiz 7 - LMX-7)
  if (quiz.id === 'quiz_7' && quiz.questions) {
    let total = 0;
    const perQuestionDimensions: DimensionResult[] = quiz.questions.map((q) => {
      const val = Number(answers[`q${q.id}`] || 0);
      total += val;
      return {
        key: `q${q.id}`,
        label: `Item ${q.id}`,
        shortLabel: `Q${q.id}`,
        score: val,
        minScore: 1,
        maxScore: 5,
        percentage: Math.round((val / 5) * 100),
        rangeLabel: val >= 4 ? 'Alto' : val === 3 ? 'Neutro' : 'Baixo',
        tone: val >= 4 ? 'high' : val === 3 ? 'moderate' : 'low',
        description: q.text,
        color: val >= 4 ? '#059669' : val === 3 ? '#D97706' : '#DC2626',
      };
    });

    const overallRange = findRange(total, quiz.ranges);

    return {
      ...base,
      dimensions: perQuestionDimensions,
      totalScore: total,
      totalMaxScore: 35,
      primaryClassification: {
        title: `Pontuação Total LMX-7: ${total} / 35`,
        subtitle: overallRange?.label || '',
        summary: overallRange?.description || '',
        tone: overallRange?.tone === 'high' ? 'high' : overallRange?.tone === 'moderate' ? 'moderate' : 'low',
      },
      interpretationNotes: [
        quiz.interpretationIntro,
        ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
      ],
    };
  }

  // Format 3B: Multi-dimension Likert (Quizzes 1, 3, 4, 6, 8, 9, 10, 11, 13, 14)
  const dimensions: DimensionResult[] = (quiz.dimensions || []).map((dim) => {
    let sum = 0;
    dim.items.forEach((itemId) => {
      const raw = Number(answers[`q${itemId}`] || 0);
      const effective = getEffectiveLikertScore(
        itemId,
        raw,
        dim.reverseItems,
        dim.maxScaleValue || 5
      );
      sum += effective;
    });

    const range = findRange(sum, quiz.ranges);
    const span = dim.maxScore - dim.minScore;
    const pct = span > 0 ? Math.round(((sum - dim.minScore) / span) * 100) : 0;

    let rangeLabel = range?.label || `${sum} / ${dim.maxScore}`;
    let tone: DimensionResult['tone'] = range?.tone || 'neutral' as DimensionResult['tone'];

    if (!range) {
      tone = pct >= 70 ? 'high' : pct >= 40 ? 'moderate' : 'low';
    }

    return {
      key: dim.key,
      label: dim.label,
      shortLabel: dim.shortLabel || dim.label,
      score: sum,
      minScore: dim.minScore,
      maxScore: dim.maxScore,
      percentage: Math.max(0, Math.min(100, pct)),
      rangeLabel,
      tone,
      description: dim.description,
      color: dim.color,
    };
  });

  // Specific classifications per quiz methodology
  if (quiz.id === 'quiz_1') {
    const maxVal = Math.max(...dimensions.map((d) => d.score));
    const leaders = dimensions.filter((d) => d.score === maxVal);
    const leaderDimDefs = (quiz.dimensions || []).filter((d) => leaders.some((l) => l.key === d.key));
    return {
      ...base,
      dimensions,
      primaryClassification: {
        title: `Dimensão predominante: ${leaders.map((l) => l.label).join(' / ')} (${maxVal}/20)`,
        subtitle: 'Filosofia principal de conceitualização da liderança',
        summary: leaderDimDefs.map((d) => d.highInterpretation || d.description).join(' '),
        tone: 'high',
      },
      interpretationNotes: [
        quiz.interpretationIntro,
        ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
      ],
    };
  }

  if (quiz.id === 'quiz_3') {
    const maxVal = Math.max(...dimensions.map((d) => d.score));
    const leaders = dimensions.filter((d) => d.score === maxVal);
    const leaderDimDefs = (quiz.dimensions || []).filter((d) => leaders.some((l) => l.key === d.key));
    return {
      ...base,
      dimensions,
      primaryClassification: {
        title: `Área de habilidade mais forte: ${leaders.map((l) => l.label).join(' / ')} (${maxVal}/30)`,
        subtitle: leaders.map((l) => l.rangeLabel).join(' · '),
        summary: leaderDimDefs.map((d) => d.highInterpretation || d.description).join(' '),
        tone: leaders[0]?.tone === 'low' ? 'low' : leaders[0]?.tone === 'moderate' ? 'moderate' : 'high',
      },
      interpretationNotes: [
        quiz.interpretationIntro,
        ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
      ],
    };
  }

  if (quiz.id === 'quiz_4') {
    const taskScore = dimensions.find((d) => d.key === 'task')?.score || 0;
    const relScore = dimensions.find((d) => d.key === 'relationship')?.score || 0;
    let styleTitle = 'Líder Meio-Termo';
    let styleTone: 'high' | 'moderate' | 'low' = 'moderate';

    if (taskScore >= 40 && relScore >= 40) {
      styleTitle = 'Líder de Equipe';
      styleTone = 'high';
    } else if (taskScore >= 40 && relScore < 30) {
      styleTitle = 'Líder Autoritário';
      styleTone = 'moderate';
    } else if (taskScore < 30 && relScore >= 40) {
      styleTitle = 'Líder Clube Campestre';
      styleTone = 'moderate';
    } else if (taskScore < 30 && relScore < 30) {
      styleTitle = 'Líder Empobrecido';
      styleTone = 'low';
    }

    return {
      ...base,
      dimensions,
      primaryClassification: {
        title: `Estilo de liderança dominante: ${styleTitle}`,
        subtitle: `Orientação para Tarefas: ${taskScore}/50 · Orientação para Relacionamentos: ${relScore}/50`,
        summary: quiz.interpretationIntro,
        tone: styleTone,
      },
      interpretationNotes: [
        quiz.interpretationIntro,
        ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
      ],
    };
  }

  if (quiz.id === 'quiz_8') {
    const tf = dimensions.find((d) => d.key === 'transformational');
    const ta = dimensions.find((d) => d.key === 'transactional');
    const tfDef = quiz.dimensions?.find((d) => d.key === 'transformational');
    const taDef = quiz.dimensions?.find((d) => d.key === 'transactional');

    const tfText = (tf?.score || 0) > 12 ? tfDef?.highInterpretation : tfDef?.lowInterpretation;
    const taText = (ta?.score || 0) > 12 ? taDef?.highInterpretation : taDef?.lowInterpretation;

    return {
      ...base,
      dimensions,
      primaryClassification: {
        title:
          (tf?.score || 0) === (ta?.score || 0)
            ? `Perfil Equilibrado (${tf?.score}/20 em ambas)`
            : (tf?.score || 0) > (ta?.score || 0)
            ? `Predominância Transformacional (${tf?.score}/20)`
            : `Predominância Transacional (${ta?.score}/20)`,
        subtitle: `Transformacional: ${tf?.rangeLabel} · Transacional: ${ta?.rangeLabel}`,
        summary: `${tfDef?.label}: ${tfText} ${taDef?.label}: ${taText}`,
        tone: (tf?.score || 0) > 12 || (ta?.score || 0) > 12 ? 'high' : 'moderate',
      },
      interpretationNotes: [quiz.interpretationIntro],
    };
  }

  if (quiz.id === 'quiz_13') {
    const it = dimensions.find((d) => d.key === 'independentThinking')?.score || 0;
    const ae = dimensions.find((d) => d.key === 'activeEngagement')?.score || 0;

    let style = 'Seguidor Pragmático';
    let desc =
      'Você situa-se na faixa intermediária em ambas as dimensões. Costuma ser cauteloso(a) e prefere agir com segurança na abordagem de seguimento.';
    let tone: 'high' | 'moderate' | 'low' = 'moderate';

    if (it > 40 && ae > 40) {
      style = 'Seguidor Exemplar';
      desc =
        'Você exibe alto pensamento independente e alto engajamento ativo. É um(a) liderado(a) valioso(a) que pensa criticamente e contribui ativamente.';
      tone = 'high';
    } else if (it > 40 && ae < 20) {
      style = 'Seguidor Alienado';
      desc =
        'Você pensa de forma independente, mas não está ativamente engajado(a). Pode sentir desconexão ou desilusão em relação à organização.';
      tone = 'low';
    } else if (it < 20 && ae > 40) {
      style = 'Seguidor Conformista';
      desc =
        'Você é ativamente engajado(a), mas não pensa de forma independente. Tende a seguir ordens sem questionar e busca agradar.';
      tone = 'moderate';
    } else if (it < 20 && ae < 20) {
      style = 'Seguidor Passivo';
      desc =
        'Você exibe baixo pensamento independente e baixo engajamento ativo, tendendo a buscar direção constante do líder e demonstrando menor iniciativa.';
      tone = 'low';
    }

    return {
      ...base,
      dimensions,
      primaryClassification: {
        title: `Estilo de Seguimento: ${style}`,
        subtitle: `Pensamento Independente: ${it}/60 · Engajamento Ativo: ${ae}/60`,
        summary: desc,
        tone,
      },
      interpretationNotes: [quiz.interpretationIntro],
    };
  }

  if (quiz.id === 'quiz_14') {
    const communal = dimensions.find((d) => d.key === 'communal');
    const agentic = dimensions.find((d) => d.key === 'agentic');
    const diff = (agentic?.score || 0) - (communal?.score || 0);
    let balanceNote = 'Você atribuiu importância equivalente às características comunais e agênticas.';
    if (diff >= 5) {
      balanceNote =
        'Você atribuiu pontuação mais elevada às características agênticas (tradicionalmente associadas a líderes homens) em comparação às comunais.';
    } else if (diff <= -5) {
      balanceNote =
        'Você atribuiu pontuação mais elevada às características comunais (tradicionalmente associadas às mulheres) em comparação às agênticas.';
    } else if (diff !== 0) {
      balanceNote =
        'As pontuações entre características comunais e agênticas ficaram próximas, com leve diferença entre os dois perfis de traços.';
    }

    return {
      ...base,
      dimensions,
      primaryClassification: {
        title: `Comunais: ${communal?.score}/40 (${communal?.rangeLabel}) · Agênticas: ${agentic?.score}/40 (${agentic?.rangeLabel})`,
        subtitle: 'Comparação entre valorização de características comunais e agênticas',
        summary: balanceNote,
        tone: 'neutral',
      },
      interpretationNotes: [
        quiz.interpretationIntro,
        ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
      ],
    };
  }

  // Default multi-dimension classification (Quizzes 6, 9, 10, 11)
  const maxVal = Math.max(...dimensions.map((d) => d.score));
  const minVal = Math.min(...dimensions.map((d) => d.score));
  const topDims = dimensions.filter((d) => d.score === maxVal);
  const lowDims = dimensions.filter((d) => d.score === minVal);

  return {
    ...base,
    dimensions,
    priorityDevelopmentAreas: lowDims.map((d) => ({
      label: d.label,
      detail: `${d.score} / ${d.maxScore} (${d.rangeLabel})`,
    })),
    primaryClassification: {
      title: `Dimensão de maior pontuação: ${topDims.map((d) => d.label).join(' / ')} (${maxVal}/${topDims[0]?.maxScore})`,
      subtitle: topDims.map((d) => d.rangeLabel).join(' · '),
      summary: topDims.map((d) => d.description).join(' '),
      tone: topDims[0]?.tone === 'low' ? 'low' : topDims[0]?.tone?.includes('moderate') ? 'moderate' : 'high',
    },
    interpretationNotes: [
      quiz.interpretationIntro,
      ...(quiz.interpretationClosing ? [quiz.interpretationClosing] : []),
    ],
  };
}
