import type { CompletedTestRecord } from '../../../types/auth';
import type {
  CrossMethodAxisComparison,
  CrossMethodInsightCard,
} from '../types/bonus';
import { MBTI40_PROFILES } from '../data/mbti40Data';

function clampPct(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function getRecord(
  testsByType: Record<string, CompletedTestRecord>,
  bonusKey: string
): CompletedTestRecord | undefined {
  return testsByType[bonusKey];
}

export function analyzeCrossMethodResults(
  testsByType: Record<string, CompletedTestRecord>,
  focusInstrumentId?: string
): CrossMethodInsightCard[] {
  const insights: CrossMethodInsightCard[] = [];

  // =========================================================================
  // 1. TIPOLOGIA JUNGUIANA: OEJTS 1.2 (Bipolar 1–5) × MBTI-40 (Likert -3..+3)
  // =========================================================================
  const oejtsRec = getRecord(testsByType, 'bonus_oejts12');
  const mbti40Rec = getRecord(testsByType, 'bonus_mbti40');

  if (oejtsRec?.bonusResult && mbti40Rec?.bonusResult) {
    const oejtsRes = oejtsRec.bonusResult;
    const mbtiRes = mbti40Rec.bonusResult;
    const oejtsType = oejtsRes.oejtsType || '—';
    const mbtiType = mbtiRes.oejtsType || '—';
    const discRec = testsByType['disc'];
    const eneagramaRec = testsByType['eneagrama'] || testsByType['enneagram'];

    const axisIds = ['ei', 'sn', 'tf', 'jp'] as const;
    let exactMatchCount = 0;
    const axisComparisons: CrossMethodAxisComparison[] = [];

    axisIds.forEach((axId, idx) => {
      const dA = oejtsRes.dimensions.find((d) => d.dimensionId === axId);
      const dB = mbtiRes.dimensions.find((d) => d.dimensionId === axId);
      const rightPctA = dA?.extra?.rightPct ?? 50;
      const rightPctB = dB?.extra?.rightPct ?? 50;
      const leftPctA = dA?.extra?.leftPct ?? 50;
      const leftPctB = dB?.extra?.leftPct ?? 50;

      const letterA = oejtsType[idx] || '?';
      const letterB = mbtiType[idx] || '?';
      const samePole = letterA === letterB;
      if (samePole) exactMatchCount += 1;

      const domPctA = Math.max(leftPctA, rightPctA);
      const domPctB = Math.max(leftPctB, rightPctB);
      const gap = Math.abs(rightPctA - rightPctB);

      axisComparisons.push({
        label: dA?.shortName || axId.toUpperCase(),
        methodALabel: 'OEJTS 1.2',
        methodAValue: `${letterA} (${domPctA}%)`,
        methodAPercent: rightPctA,
        methodBLabel: 'MBTI-40',
        methodBValue: `${letterB} (${domPctB}%)`,
        methodBPercent: rightPctB,
        agreementStatus: samePole
          ? gap <= 12
            ? 'convergent'
            : 'complementary'
          : 'divergent',
      });
    });

    const agreementRatio = Math.round((exactMatchCount / 4) * 100);
    const convergenceLevel =
      exactMatchCount === 4
        ? 'alta'
        : exactMatchCount >= 3
        ? 'moderada'
        : 'divergente';

    const profileObj = MBTI40_PROFILES[mbtiType];
    const nativeNote = discRec
      ? ` No COMET nativo, seu estilo DISC principal (${discRec.primaryStyle}) conversa diretamente com essa assinatura tipológica.`
      : eneagramaRec
      ? ` Você também possui o Eneagrama concluído no COMET para cruzar preferências cognitivas com motivações centrais.`
      : '';

    const findings: string[] = [
      `Convergência tipológica em ${exactMatchCount} de 4 eixos: OEJTS 1.2 (${oejtsType}) × MBTI-40 (${mbtiType}).`,
      ...axisComparisons.map((c) => {
        if (c.agreementStatus === 'convergent') {
          return `Eixo ${c.label}: alta consistência nos dois métodos (${c.methodAValue} no OEJTS 1.2 e ${c.methodBValue} no MBTI-40).`;
        }
        if (c.agreementStatus === 'complementary') {
          return `Eixo ${c.label}: mesma direção (${c.methodAValue} vs. ${c.methodBValue}), variando apenas na intensidade entre formato bipolar e Likert.`;
        }
        return `Eixo ${c.label}: divergência metodológica (${c.methodAValue} no OEJTS 1.2 vs. ${c.methodBValue} no MBTI-40) — indica zona de flexibilidade ou resposta sensível ao contexto da pergunta.`;
      }),
    ];

    insights.push({
      id: 'cross_typology',
      clusterTitle: 'Síntese Tipológica Cruzada (OEJTS 1.2 × MBTI-40)',
      subtitle:
        'Validação dupla entre diferencial bipolar (32 itens) e escala Likert de 7 pontos (40 itens)',
      instrumentIds: ['inst:oejts12:v1', 'inst:mbti40:v1'],
      convergenceLevel,
      convergenceLabel:
        exactMatchCount === 4
          ? `Convergência Total (${exactMatchCount}/4 eixos)`
          : exactMatchCount >= 3
          ? `Convergência Parcial (${exactMatchCount}/4 eixos)`
          : `Flexibilidade / Divergência (${exactMatchCount}/4 eixos)`,
      summary:
        exactMatchCount === 4
          ? `Os dois instrumentos independentes apontaram exatamente o mesmo código ${oejtsType}${profileObj ? ` (${profileObj.titulo})` : ''}. Essa coincidência entre perguntas bipolares e afirmações cotidianas reforça que suas preferências de energia, percepção, decisão e rotina estão bem consolidadas.${nativeNote}`
          : `O OEJTS 1.2 apontou ${oejtsType} e o MBTI-40 apontou ${mbtiType}, coincidindo em ${exactMatchCount} de 4 eixos (${agreementRatio}%). Os eixos com letras diferentes ficaram perto do ponto central e mostram que você alterna entre os dois estilos conforme o ambiente.${nativeNote}`,
      findings,
      axisComparisons,
      practicalTakeaway:
        profileObj
          ? `Aproveite as fortalezas de ${mbtiType} (${profileObj.fortes.slice(0, 2).join(', ')}) e use os eixos mais próximos de 50% como ponte de adaptação com a equipe.`
          : 'Leia os eixos com convergência total como sua base natural e trate os eixos equilibrados como zonas versáteis.',
    });
  }

  // =========================================================================
  // 2. FORÇAS DE CARÁTER (IPIP-VIA-R) × MOTIVAÇÃO (BIS/BAS)
  // =========================================================================
  const viaRec = getRecord(testsByType, 'bonus_ipip_via_r');
  const bisBasRec = getRecord(testsByType, 'bonus_ipip_bis_bas');

  if (viaRec?.bonusResult && bisBasRec?.bonusResult) {
    const viaDims = viaRec.bonusResult.dimensions;
    const bisDims = bisBasRec.bonusResult.dimensions;
    const bis = bisDims.find((d) => d.dimensionId === 'bis-anxiety');
    const drive = bisDims.find((d) => d.dimensionId === 'bas-drive');
    const fun = bisDims.find((d) => d.dimensionId === 'bas-fun-seeking');
    const reward = bisDims.find((d) => d.dimensionId === 'bas-reward-responsiveness');

    const top3Names = viaDims.slice(0, 3).map((d) => d.shortName);
    const bisPct = bis?.percentage ?? 50;
    const drivePct = drive?.percentage ?? 50;
    const funPct = fun?.percentage ?? 50;
    const top1Pct = viaDims[0]?.percentage ?? 70;

    insights.push({
      id: 'cross_strengths_motivation',
      clusterTitle: 'Forças de Caráter × Sistema Motivacional (VIA-R × BIS/BAS)',
      subtitle: 'Cruza quais são suas maiores virtudes com o que acelera ou freia sua ação',
      instrumentIds: ['inst:ipip_via_r:v1', 'inst:ipip_bis_bas:v1'],
      convergenceLevel: drivePct >= 60 && top1Pct >= 70 ? 'alta' : 'moderada',
      convergenceLabel:
        bisPct >= 60 && drivePct >= 60
          ? 'Alta Ambição + Cautela Estratégica'
          : drivePct > bisPct
          ? 'Perfil Orientado à Ação e Meta'
          : 'Perfil Cauteloso e Reflexivo',
      summary: `Suas forças líderes (${top3Names.join(', ')}) atuam junto a um freio de cautela (BIS) em ${bisPct}% e um acelerador de impulso (BAS Drive) em ${drivePct}%. ${
        drivePct >= 60 && bisPct >= 60
          ? 'Na prática, você entrega com alto padrão apoiado nas suas forças, mas precisa cuidar da autocobrança quando busca excelência e evita erros ao mesmo tempo.'
          : drivePct >= bisPct
          ? 'Esse equilíbrio favorece colocar suas principais virtudes em movimento rápido, transformando intenção em iniciativa prática.'
          : 'Seu nível de cautela protege a qualidade das decisões antes de expor suas forças em ambientes novos.'
      }`,
      findings: [
        `Forças assinatura no IPIP-VIA-R: ${top3Names.join(' · ')}.`,
        `Sistema de cautela (BIS): ${bisPct}% vs. Impulso para metas (BAS Drive): ${drivePct}%.`,
        `Busca por novidade (BAS Fun): ${funPct}% · Sensibilidade a recompensas: ${reward?.percentage ?? 50}%.`,
      ],
      axisComparisons: [
        {
          label: 'Força Nº 1 vs. Impulso',
          methodALabel: viaDims[0]?.shortName || 'Força #1',
          methodAValue: `${top1Pct}%`,
          methodAPercent: top1Pct,
          methodBLabel: 'BAS Drive',
          methodBValue: `${drivePct}%`,
          methodBPercent: drivePct,
          agreementStatus: Math.abs(top1Pct - drivePct) <= 20 ? 'convergent' : 'complementary',
        },
        {
          label: 'Cautela vs. Novidade',
          methodALabel: 'BIS Cautela',
          methodAValue: `${bisPct}%`,
          methodAPercent: bisPct,
          methodBLabel: 'BAS Fun',
          methodBValue: `${funPct}%`,
          methodBPercent: funPct,
          agreementStatus: Math.abs(bisPct - funPct) <= 20 ? 'complementary' : 'divergent',
        },
      ],
      practicalTakeaway:
        'Use sua força nº 1 para iniciar metas difíceis e respeite seu ritmo de checagem de risco sem travar por perfeccionismo.',
    });
  }

  // =========================================================================
  // 3. HUMOR & DEPRESSÃO CONVERGENTE (PHQ-9 × CES-D × DASS-21)
  // =========================================================================
  const phq9Rec = getRecord(testsByType, 'bonus_phq9');
  const phq8Rec = getRecord(testsByType, 'bonus_phq8');
  const cesdRec = getRecord(testsByType, 'bonus_cesd');
  const dassRec = getRecord(testsByType, 'bonus_dass21');

  const primaryPhq = phq9Rec?.bonusResult ? phq9Rec : phq8Rec?.bonusResult ? phq8Rec : undefined;
  const moodCandidates = [
    primaryPhq,
    cesdRec?.bonusResult ? cesdRec : undefined,
    dassRec?.bonusResult ? dassRec : undefined,
  ].filter((x): x is CompletedTestRecord => Boolean(x));

  if (moodCandidates.length >= 2) {
    const phqRes = primaryPhq?.bonusResult;
    const cesdRes = cesdRec?.bonusResult;
    const dassRes = dassRec?.bonusResult;
    const dassDep = dassRes?.dimensions.find((d) => d.dimensionId === 'depression');

    const comparisons: CrossMethodAxisComparison[] = [];
    const findings: string[] = [];
    const instIds: string[] = [];

    const phqScore = phqRes?.overallScore ?? phqRes?.dimensions[0]?.score;
    const phqMax = phqRes?.dimensions[0]?.maxScore ?? 27;
    const phqPct = phqScore !== undefined ? clampPct((phqScore / phqMax) * 100) : undefined;
    const phqPositive = phqScore !== undefined && phqScore >= 10;

    const cesdScore = cesdRes?.overallScore ?? cesdRes?.dimensions[0]?.score;
    const cesdPct = cesdScore !== undefined ? clampPct((cesdScore / 60) * 100) : undefined;
    const cesdPositive = cesdScore !== undefined && cesdScore >= 16;

    const dassDepScore = dassDep?.score;
    const dassDepPct = dassDepScore !== undefined ? clampPct((dassDepScore / 42) * 100) : undefined;
    const dassDepPositive = dassDepScore !== undefined && dassDepScore >= 10;

    if (phqRes) {
      instIds.push(phqRes.instrumentId);
      findings.push(
        `${phqRes.instrumentCode} (14 dias · critérios clínicos): ${phqScore}/${phqMax} (${phqRes.overallLabel || ''}).`
      );
    }
    if (cesdRes) {
      instIds.push(cesdRes.instrumentId);
      findings.push(
        `CES-D (7 dias · equilíbrio afetivo): ${cesdScore}/60 (${cesdRes.overallLabel || ''}).`
      );
    }
    if (dassRes && dassDep) {
      instIds.push(dassRes.instrumentId);
      findings.push(
        `DASS-21 Depressão (7 dias · escala ×2): ${dassDep.score}/42 (${dassDep.bandLabel || ''}).`
      );
    }

    if (phqRes && cesdRes && phqPct !== undefined && cesdPct !== undefined) {
      comparisons.push({
        label: 'Humor (14d vs. 7d)',
        methodALabel: `${phqRes.instrumentCode} (14d)`,
        methodAValue: `${phqScore}/${phqMax}`,
        methodAPercent: phqPct,
        methodBLabel: 'CES-D (7d)',
        methodBValue: `${cesdScore}/60`,
        methodBPercent: cesdPct,
        agreementStatus: phqPositive === cesdPositive ? 'convergent' : 'divergent',
      });
    }
    if (phqRes && dassDep && phqPct !== undefined && dassDepPct !== undefined) {
      comparisons.push({
        label: 'Critério DSM vs. DASS',
        methodALabel: `${phqRes.instrumentCode} (14d)`,
        methodAValue: `${phqScore}/${phqMax}`,
        methodAPercent: phqPct,
        methodBLabel: 'DASS-Dep (7d)',
        methodBValue: `${dassDep.score}/42`,
        methodBPercent: dassDepPct,
        agreementStatus: phqPositive === dassDepPositive ? 'convergent' : 'divergent',
      });
    }
    if (cesdRes && dassDep && cesdPct !== undefined && dassDepPct !== undefined) {
      comparisons.push({
        label: 'Semana Recente (7d)',
        methodALabel: 'CES-D (7d)',
        methodAValue: `${cesdScore}/60`,
        methodAPercent: cesdPct,
        methodBLabel: 'DASS-Dep (7d)',
        methodBValue: `${dassDep.score}/42`,
        methodBPercent: dassDepPct,
        agreementStatus: cesdPositive === dassDepPositive ? 'convergent' : 'divergent',
      });
    }

    const activeFlags = [
      phqRes ? phqPositive : null,
      cesdRes ? cesdPositive : null,
      dassDep ? dassDepPositive : null,
    ].filter((v): v is boolean => v !== null);

    const allAgree = activeFlags.every((f) => f === activeFlags[0]);
    const positiveCount = activeFlags.filter(Boolean).length;

    insights.push({
      id: 'cross_mood',
      clusterTitle: 'Inter-Relação de Humor & Sinais Depressivos',
      subtitle: 'Comparação entre janelas de 14 dias (PHQ) e 7 dias (CES-D / DASS-21)',
      instrumentIds: instIds,
      convergenceLevel: allAgree ? 'alta' : 'divergente',
      convergenceLabel: allAgree
        ? positiveCount > 0
          ? 'Rastreio Positivo Convergente'
          : 'Estabilidade Convergente'
        : 'Oscilação Temporal (7d vs. 14d)',
      summary: allAgree
        ? positiveCount > 0
          ? 'As escalas de humor aplicadas em janelas diferentes convergem acima do corte de atenção, indicando que desânimo ou fadiga não foram pontuais e merecem avaliação clínica estruturada.'
          : 'Todas as escalas de humor aplicadas ficaram abaixo dos cortes clínicos principais, reforçando consistência de bem-estar afetivo entre a última semana e os últimos 14 dias.'
        : 'Há diferença entre os instrumentos de 7 dias (CES-D/DASS-21) e 14 dias (PHQ). Isso costuma acontecer quando houve melhora ou estresse muito recente na última semana, ou quando fadiga física pesa mais que tristeza.',
      findings,
      axisComparisons: comparisons,
      practicalTakeaway: allAgree
        ? positiveCount > 0
          ? 'Priorize entrevista clínica para investigar duração, sono e histórico antes de concluir hipótese diagnóstica.'
          : 'Mantenha acompanhamento rotineiro sem necessidade de foco intensivo em humor deprimido no momento.'
        : 'Investigue o que mudou especificamente nos últimos 7 dias comparado às duas semanas anteriores.',
    });
  }

  // =========================================================================
  // 4. ANSIEDADE COGNITIVA (GAD-7) × ATIVAÇÃO FÍSICA & ESTRESSE (DASS-21 / PHQ-4)
  // =========================================================================
  const gad7Rec = getRecord(testsByType, 'bonus_gad7');
  const phq4Rec = getRecord(testsByType, 'bonus_phq4');

  if ((gad7Rec?.bonusResult && dassRec?.bonusResult) || (gad7Rec?.bonusResult && phq4Rec?.bonusResult)) {
    const gadRes = gad7Rec.bonusResult;
    const gadScore = gadRes.overallScore ?? gadRes.dimensions[0]?.score ?? 0;
    const gadPct = clampPct((gadScore / 21) * 100);
    const dassRes = dassRec?.bonusResult;
    const dassAnx = dassRes?.dimensions.find((d) => d.dimensionId === 'anxiety');
    const dassStr = dassRes?.dimensions.find((d) => d.dimensionId === 'stress');
    const phq4Res = phq4Rec?.bonusResult;
    const gad2 = phq4Res?.dimensions.find(
      (d) => d.dimensionId === 'anxiety' || d.dimensionId === 'phq4-anxiety'
    );

    const instIds = ['inst:gad7:v1'];
    const comparisons: CrossMethodAxisComparison[] = [];
    const findings: string[] = [
      `GAD-7 (preocupação e nervosismo · 14 dias): ${gadScore}/21 (${gadRes.overallLabel || ''}).`,
    ];

    if (dassRes && dassAnx && dassStr) {
      instIds.push('inst:dass21:v1');
      findings.push(
        `DASS-21 Ansiedade autonômica (7 dias): ${dassAnx.score}/42 (${dassAnx.bandLabel}) · Estresse/Tensão: ${dassStr.score}/42 (${dassStr.bandLabel}).`
      );
      comparisons.push({
        label: 'Preocupação vs. Somática',
        methodALabel: 'GAD-7 (14d)',
        methodAValue: `${gadScore}/21`,
        methodAPercent: gadPct,
        methodBLabel: 'DASS-Ans (7d)',
        methodBValue: `${dassAnx.score}/42`,
        methodBPercent: clampPct((dassAnx.score / 42) * 100),
        agreementStatus:
          (gadScore >= 10) === (dassAnx.score >= 10) ? 'convergent' : 'complementary',
      });
      comparisons.push({
        label: 'Preocupação vs. Estresse',
        methodALabel: 'GAD-7 (14d)',
        methodAValue: `${gadScore}/21`,
        methodAPercent: gadPct,
        methodBLabel: 'DASS-Est (7d)',
        methodBValue: `${dassStr.score}/42`,
        methodBPercent: clampPct((dassStr.score / 42) * 100),
        agreementStatus:
          (gadScore >= 10) === (dassStr.score >= 19) ? 'convergent' : 'complementary',
      });
    }

    if (phq4Res && gad2) {
      instIds.push('inst:phq4:v1');
      findings.push(`PHQ-4 subescala GAD-2 (triagem breve): ${gad2.score}/6.`);
      comparisons.push({
        label: 'Triagem vs. Completa',
        methodALabel: 'GAD-7',
        methodAValue: `${gadScore}/21`,
        methodAPercent: gadPct,
        methodBLabel: 'GAD-2 (PHQ-4)',
        methodBValue: `${gad2.score}/6`,
        methodBPercent: clampPct((gad2.score / 6) * 100),
        agreementStatus: (gadScore >= 10) === (gad2.score >= 3) ? 'convergent' : 'divergent',
      });
    }

    const highWorryHighStress =
      dassStr && gadScore >= 10 && dassStr.score >= 19;
    const stressHigherThanAnx =
      dassStr && dassAnx && dassStr.score > dassAnx.score + 6;

    insights.push({
      id: 'cross_anxiety_stress',
      clusterTitle: 'Ansiedade Cognitiva vs. Ativação Física e Estresse',
      subtitle: 'Diferencia preocupação excessiva (GAD-7) de tensão/pressa cotidiana (DASS-21)',
      instrumentIds: instIds,
      convergenceLevel: highWorryHighStress || (dassAnx && (gadScore >= 10) === (dassAnx.score >= 10)) ? 'alta' : 'moderada',
      convergenceLabel: stressHigherThanAnx
        ? 'Predomínio de Sobrecarga/Estresse'
        : gadScore >= 10
        ? 'Ativação Ansiosa Elevada'
        : 'Baixa Carga Ansiosa Consistente',
      summary: stressHigherThanAnx
        ? `O eixo de Estresse do DASS-21 (${dassStr?.score}/42) se destaca acima da ansiedade física (${dassAnx?.score}/42) e acompanha o GAD-7 (${gadScore}/21). Isso aponta sobrecarga crônica de demandas, impaciência e dificuldade de desligar como fonte principal do mal-estar.`
        : `O cruzamento entre GAD-7 (${gadScore}/21) e as subescalas complementares mostra alinhamento consistente sobre seu nível atual de apreensão mental e resposta física ao estresse.`,
      findings,
      axisComparisons: comparisons,
      practicalTakeaway:
        'Quando o Estresse supera a Ansiedade física, intervenções de rotina, limites de agenda e relaxamento muscular costumam gerar alívio mais rápido.',
    });
  }

  // =========================================================================
  // 5. DESGASTE GLOBAL (K10 / K6) × CARGA SOMÁTICA (PHQ-15)
  // =========================================================================
  const k10Rec = getRecord(testsByType, 'bonus_k10');
  const k6Rec = getRecord(testsByType, 'bonus_k6');
  const phq15Rec = getRecord(testsByType, 'bonus_phq15');
  const distressRec = k10Rec?.bonusResult ? k10Rec : k6Rec?.bonusResult ? k6Rec : undefined;

  if (distressRec?.bonusResult && phq15Rec?.bonusResult) {
    const distRes = distressRec.bonusResult;
    const somRes = phq15Rec.bonusResult;
    const distScore = distRes.overallScore ?? distRes.dimensions[0]?.score ?? 0;
    const distMax = distRes.dimensions[0]?.maxScore ?? 50;
    const distMin = distRes.dimensions[0]?.minScore ?? 0;
    const distPct = clampPct(((distScore - distMin) / Math.max(1, distMax - distMin)) * 100);
    const somScore = somRes.overallScore ?? somRes.dimensions[0]?.score ?? 0;
    const somPct = clampPct((somScore / 30) * 100);

    const distHigh =
      distRes.instrumentId === 'inst:k10:v1' ? distScore >= 25 : distScore >= 13;
    const somHigh = somScore >= 10;

    insights.push({
      id: 'cross_distress_somatic',
      clusterTitle: 'Desgaste Emocional Mensal × Expressão Física no Corpo',
      subtitle: `Relação entre sofrimento psicológico (${distRes.instrumentCode}) e sintomas corporais (PHQ-15)`,
      instrumentIds: [distRes.instrumentId, 'inst:phq15:v1'],
      convergenceLevel: distHigh === somHigh ? 'alta' : 'moderada',
      convergenceLabel:
        distHigh && somHigh
          ? 'Sobrecarga Psíquica e Corporal'
          : !distHigh && somHigh
          ? 'Sintomas Físicos Sem Desgaste Psíquico Alto'
          : distHigh && !somHigh
          ? 'Desgaste Emocional Sem Somatização Alta'
          : 'Equilíbrio Psíquico e Físico',
      summary:
        !distHigh && somHigh
          ? `Sua carga corporal no PHQ-15 (${somScore}/30) ficou média/alta enquanto o sofrimento emocional na ${distRes.instrumentCode} (${distScore}/${distMax}) permaneceu controlado. Isso reforça a necessidade de investigar causas médicas orgânicas antes de presumir origem emocional.`
          : `Comparando os últimos 30 dias na ${distRes.instrumentCode} (${distScore}/${distMax}) e no PHQ-15 (${somScore}/30), observa-se como o nível de desgaste mental conversa com sinais físicos como dor, sono, digestão e fadiga.`,
      findings: [
        `${distRes.instrumentCode} (30 dias · inespecífico): ${distScore}/${distMax} (${distRes.overallLabel || ''}).`,
        `PHQ-15 (4 semanas · sintomas corporais): ${somScore}/30 (${somRes.overallLabel || ''}).`,
      ],
      axisComparisons: [
        {
          label: 'Emocional vs. Físico',
          methodALabel: distRes.instrumentCode,
          methodAValue: `${distScore}/${distMax}`,
          methodAPercent: distPct,
          methodBLabel: 'PHQ-15',
          methodBValue: `${somScore}/30`,
          methodBPercent: somPct,
          agreementStatus: distHigh === somHigh ? 'convergent' : 'divergent',
        },
      ],
      practicalTakeaway:
        'Sintomas corporais frequentes no PHQ-15 devem sempre passar por avaliação clínica médica em paralelo ao cuidado emocional.',
    });
  }

  // =========================================================================
  // 6. TRAUMA ESCALONADO (PC-PTSD-5 × PCL-5)
  // =========================================================================
  const pcPtsdRec = getRecord(testsByType, 'bonus_pc_ptsd_5');
  const pcl5Rec = getRecord(testsByType, 'bonus_pcl5');

  if (pcPtsdRec?.bonusResult && pcl5Rec?.bonusResult) {
    const pcRes = pcPtsdRec.bonusResult;
    const pclRes = pcl5Rec.bonusResult;
    const pcScore = pcRes.overallScore ?? 0;
    const pclScore = pclRes.overallScore ?? 0;
    const pcPct = clampPct((pcScore / 5) * 100);
    const pclPct = clampPct((pclScore / 80) * 100);
    const topCluster = [...pclRes.dimensions].sort((a, b) => b.percentage - a.percentage)[0];

    const pcPos = pcScore >= 3;
    const pclPos = pclScore >= 31;

    insights.push({
      id: 'cross_trauma',
      clusterTitle: 'Protocolo Escalonado de Trauma (PC-PTSD-5 × PCL-5)',
      subtitle: 'Da triagem rápida (5 sintomas) aos 4 clusters completos do DSM-5 (20 itens)',
      instrumentIds: ['inst:pc_ptsd_5:v1', 'inst:pcl5:v1'],
      convergenceLevel: pcPos === pclPos ? 'alta' : 'divergente',
      convergenceLabel:
        pcPos && pclPos
          ? 'Atenção Pós-Traumática Confirmada nos 2 Níveis'
          : !pcPos && !pclPos
          ? 'Triagem e Escala Completa Baixas'
          : 'Diferença Entre Triagem Breve e Clusters',
      summary: `O filtro PC-PTSD-5 somou ${pcScore}/5 e o PCL-5 detalhado marcou ${pclScore}/80${
        topCluster ? `, com maior concentração em ${topCluster.shortName} (${topCluster.score}/${topCluster.maxScore})` : ''
      }. A leitura combinada mostra exatamente quais grupos de reação (intrusão, evitação, humor ou alerta) explicam a pontuação.`,
      findings: [
        `PC-PTSD-5 (triagem binária): ${pcScore}/5 (${pcRes.overallLabel || ''}).`,
        `PCL-5 total: ${pclScore}/80 (${pclRes.overallLabel || ''}).`,
        ...(topCluster ? [`Cluster de maior peso: ${topCluster.name} (${topCluster.score}/${topCluster.maxScore}).`] : []),
      ],
      axisComparisons: [
        {
          label: 'Triagem vs. Intensidade',
          methodALabel: 'PC-PTSD-5',
          methodAValue: `${pcScore}/5`,
          methodAPercent: pcPct,
          methodBLabel: 'PCL-5 Total',
          methodBValue: `${pclScore}/80`,
          methodBPercent: pclPct,
          agreementStatus: pcPos === pclPos ? 'convergent' : 'divergent',
        },
      ],
      practicalTakeaway:
        'A análise por clusters no PCL-5 direciona a entrevista clínica para evitar generalizações apenas pelo escore binário.',
    });
  }

  // =========================================================================
  // 7. ATENÇÃO (ASRS-6) × DIAGNÓSTICO DIFERENCIAL (GAD-7 / PHQ-9)
  // =========================================================================
  const asrsRec = getRecord(testsByType, 'bonus_asrs6');
  if (asrsRec?.bonusResult && (gad7Rec?.bonusResult || primaryPhq?.bonusResult)) {
    const asrsRes = asrsRec.bonusResult;
    const asrsCount = asrsRes.overallScore ?? asrsRes.dimensions[0]?.score ?? 0;
    const asrsPos = asrsCount >= 4;

    const gadScore = gad7Rec?.bonusResult?.overallScore ?? gad7Rec?.bonusResult?.dimensions[0]?.score;
    const phqScore = primaryPhq?.bonusResult?.overallScore ?? primaryPhq?.bonusResult?.dimensions[0]?.score;
    const hasHighMoodOrAnx = (gadScore !== undefined && gadScore >= 10) || (phqScore !== undefined && phqScore >= 10);

    const instIds = ['inst:asrs6:v1'];
    const comparisons: CrossMethodAxisComparison[] = [];
    const findings: string[] = [
      `ASRS-6 (TDAH adulto · últimos 6 meses): ${asrsCount}/6 itens críticos.`,
    ];

    if (gadScore !== undefined && gad7Rec?.bonusResult) {
      instIds.push('inst:gad7:v1');
      findings.push(`GAD-7 (ansiedade · 14 dias): ${gadScore}/21.`);
      comparisons.push({
        label: 'Desatenção vs. Ansiedade',
        methodALabel: 'ASRS-6',
        methodAValue: `${asrsCount}/6`,
        methodAPercent: clampPct((asrsCount / 6) * 100),
        methodBLabel: 'GAD-7',
        methodBValue: `${gadScore}/21`,
        methodBPercent: clampPct((gadScore / 21) * 100),
        agreementStatus: asrsPos && gadScore >= 10 ? 'complementary' : 'convergent',
      });
    }
    if (phqScore !== undefined && primaryPhq?.bonusResult) {
      instIds.push(primaryPhq.bonusResult.instrumentId);
      const pMax = primaryPhq.bonusResult.dimensions[0]?.maxScore ?? 27;
      findings.push(`${primaryPhq.bonusResult.instrumentCode} (humor · 14 dias): ${phqScore}/${pMax}.`);
      comparisons.push({
        label: 'Desatenção vs. Humor',
        methodALabel: 'ASRS-6',
        methodAValue: `${asrsCount}/6`,
        methodAPercent: clampPct((asrsCount / 6) * 100),
        methodBLabel: primaryPhq.bonusResult.instrumentCode,
        methodBValue: `${phqScore}/${pMax}`,
        methodBPercent: clampPct((phqScore / pMax) * 100),
        agreementStatus: asrsPos && phqScore >= 10 ? 'complementary' : 'convergent',
      });
    }

    insights.push({
      id: 'cross_adhd_diff',
      clusterTitle: 'Diferencial de Atenção & Foco (ASRS-6 × Humor/Ansiedade)',
      subtitle: 'Verifica se desatenção e inquietação ocorrem isoladas ou junto a ansiedade/humor elevado',
      instrumentIds: instIds,
      convergenceLevel: asrsPos && hasHighMoodOrAnx ? 'moderada' : 'alta',
      convergenceLabel:
        asrsPos && hasHighMoodOrAnx
          ? 'Sobreposição Atenção × Ansiedade/Humor'
          : asrsPos
          ? 'Sinal Atencional Primário'
          : 'Baixo Sinal Atencional',
      summary:
        asrsPos && hasHighMoodOrAnx
          ? `A ASRS-6 ficou positiva (${asrsCount}/6), mas houve elevação simultânea em ansiedade ou humor. Como ansiedade alta e depressão também reduzem memória de trabalho e foco, é essencial investigar se a desatenção já existia desde a infância antes dos 12 anos.`
          : asrsPos
          ? `A ASRS-6 marcou ${asrsCount}/6 sem elevação importante de ansiedade ou humor neste momento, tornando os sinais atencionais mais específicos para investigação clínica de TDAH adulto.`
          : `A triagem ASRS-6 ficou abaixo do limiar (${asrsCount}/6), ajudando a contextualizar eventuais queixas de foco dentro da carga atual de rotina, estresse ou descanso.`,
      findings,
      axisComparisons: comparisons,
      practicalTakeaway:
        'Em qualquer hipótese de TDAH adulto, a entrevista clínica precisa confirmar início na infância (< 12 anos) e descartar privação de sono ou sobrecarga ansiosa.',
    });
  }

  // =========================================================================
  // 8. PERFIL NEUROTEMPERAMENTAL COMET (BIS/BAS × IMPULSO × SENSIBILIDADE)
  // =========================================================================
  const impulsoRec = getRecord(testsByType, 'bonus_comet_impulso');
  const sensRec = getRecord(testsByType, 'bonus_comet_sensibilidade');
  const neuroCompleted = [bisBasRec, impulsoRec, sensRec].filter((r) => Boolean(r?.bonusResult));

  if (neuroCompleted.length >= 2) {
    const bisRes = bisBasRec?.bonusResult;
    const impRes = impulsoRec?.bonusResult;
    const sensRes = sensRec?.bonusResult;

    const bisPct = bisRes?.dimensions.find((d) => d.dimensionId === 'bis-anxiety')?.percentage ?? 50;
    const drivePct = bisRes?.dimensions.find((d) => d.dimensionId === 'bas-drive')?.percentage ?? 50;
    const funPct = bisRes?.dimensions.find((d) => d.dimensionId === 'bas-fun-seeking')?.percentage ?? 50;
    const basPeak = Math.max(drivePct, funPct);

    const impAtenc = impRes?.dimensions.find((d) => d.dimensionId === 'impulso-atencional')?.percentage ?? 50;
    const impMotor = impRes?.dimensions.find((d) => d.dimensionId === 'impulso-motora')?.percentage ?? 50;
    const impPlan = impRes?.dimensions.find((d) => d.dimensionId === 'impulso-planejamento')?.percentage ?? 50;
    const impMean = impRes ? Math.round((impAtenc + impMotor + impPlan) / 3) : 50;

    const senSob = sensRes?.dimensions.find((d) => d.dimensionId === 'sens-sobrecarga')?.percentage ?? 50;
    const senSut = sensRes?.dimensions.find((d) => d.dimensionId === 'sens-sutilezas')?.percentage ?? 50;
    const senLim = sensRes?.dimensions.find((d) => d.dimensionId === 'sens-limiar')?.percentage ?? 50;
    const sensMean = sensRes ? Math.round((senSob + senSut + senLim) / 3) : 50;

    const activeIds = [
      bisRes ? 'inst:ipip_bis_bas:v1' : null,
      impRes ? 'inst:comet_impulso:v1' : null,
      sensRes ? 'inst:comet_sensibilidade:v1' : null,
    ].filter((x): x is string => Boolean(x));

    const neuroTitle =
      basPeak >= 60 && impMean >= 55
        ? 'Temperamento Explorador Dinâmico'
        : bisPct >= 60 && sensMean >= 60
        ? 'Temperamento Sensível e Prudente'
        : basPeak >= 60 && bisPct >= 60
        ? 'Temperamento Realizador Estratégico'
        : impMean < 45 && sensMean < 55
        ? 'Temperamento Sereno e Metódico'
        : 'Temperamento Equilibrado e Versátil';

    const neuroFindings: string[] = [];
    if (bisRes) {
      neuroFindings.push(
        `Motivação (BIS/BAS): Cautela BIS em ${bisPct}% vs. Impulso de Metas (${drivePct}%) e Novidade (${funPct}%).`
      );
    }
    if (impRes) {
      neuroFindings.push(
        `Ritmo & Impulso (COMET Impulso): Dispersão Atencional ${impAtenc}%, Prontidão Motora ${impMotor}% e Espontaneidade ${impPlan}%.`
      );
    }
    if (sensRes) {
      neuroFindings.push(
        `Sistema Sensorial (COMET Sensibilidade): Sobrecarga Ambiental ${senSob}%, Percepção de Sutilezas ${senSut}% e Limiar Sensorial ${senLim}%.`
      );
    }

    const neuroComparisons: CrossMethodAxisComparison[] = [];
    if (bisRes && impRes) {
      neuroComparisons.push({
        label: 'Acelerador vs. Motor',
        methodALabel: 'BAS Impulso/Novidade',
        methodAValue: `${basPeak}%`,
        methodAPercent: basPeak,
        methodBLabel: 'Prontidão Motora',
        methodBValue: `${impMotor}%`,
        methodBPercent: impMotor,
        agreementStatus: Math.abs(basPeak - impMotor) <= 22 ? 'convergent' : 'complementary',
      });
    }
    if (bisRes && sensRes) {
      neuroComparisons.push({
        label: 'Cautela vs. Sobrecarga',
        methodALabel: 'BIS Cautela',
        methodAValue: `${bisPct}%`,
        methodAPercent: bisPct,
        methodBLabel: 'Sobrecarga Sensorial',
        methodBValue: `${senSob}%`,
        methodBPercent: senSob,
        agreementStatus: Math.abs(bisPct - senSob) <= 22 ? 'convergent' : 'complementary',
      });
    }
    if (impRes && sensRes) {
      neuroComparisons.push({
        label: 'Impulso vs. Limiar Físico',
        methodALabel: 'Impulso Médio',
        methodAValue: `${impMean}%`,
        methodAPercent: impMean,
        methodBLabel: 'Sensibilidade Média',
        methodBValue: `${sensMean}%`,
        methodBPercent: sensMean,
        agreementStatus: Math.abs(impMean - sensMean) <= 20 ? 'complementary' : 'divergent',
      });
    }

    insights.push({
      id: 'cross_neurotemperamento',
      clusterTitle: `Síntese Neurotemperamental COMET · ${neuroTitle}`,
      subtitle:
        'Cruza acelerador/freio motivacional (BIS/BAS), ritmo motor e planejamento (Impulso) e processamento sensorial (Sensibilidade)',
      instrumentIds: activeIds,
      convergenceLevel: bisRes && impRes && sensRes ? 'alta' : 'moderada',
      convergenceLabel: `${neuroCompleted.length}/3 Blocos Integrados · ${neuroTitle}`,
      summary:
        `A combinação dos blocos neurotemperamentais revela um perfil "${neuroTitle}". ` +
        `Seu equilíbrio entre busca por movimento/novidade (${basPeak}% no BAS e ${impMean}% de ritmo impulsivo médio) e filtro de cautela/sensibilidade (${bisPct}% no BIS e ${sensMean}% de captação sensorial) explica como você reage naturalmente a pressão, estímulos ambientais e decisões rápidas.`,
      findings: neuroFindings,
      axisComparisons: neuroComparisons,
      practicalTakeaway:
        sensMean >= 60 && basPeak >= 60
          ? 'Você possui energia alta para metas, mas satura mais rápido em ambientes ruidosos: proteja janelas de silêncio para recuperar foco.'
          : impMean >= 60
          ? 'Use micro-pausas de 10 minutos antes de decisões irreversíveis para deixar sua velocidade prática trabalhar sem arrependimentos.'
          : 'Aproveite sua combinação de estabilidade e critério para sustentar projetos longos mantendo estímulos novos graduais.',
    });
  }

  // =========================================================================
  // 9. AUTOESTIMA GLOBAL × SATISFAÇÃO COM A VIDA
  // =========================================================================
  const autoestimaRec = getRecord(testsByType, 'bonus_comet_autoestima');
  const satisfacaoRec = getRecord(testsByType, 'bonus_comet_satisfacao_vida');

  if (autoestimaRec?.bonusResult && satisfacaoRec?.bonusResult) {
    const autRes = autoestimaRec.bonusResult;
    const satRes = satisfacaoRec.bonusResult;
    const autScore = autRes.overallScore ?? autRes.dimensions[0]?.score ?? 0;
    const satScore = satRes.overallScore ?? satRes.dimensions[0]?.score ?? 5;
    const autPct = clampPct((autScore / 30) * 100);
    const satPct = clampPct(((satScore - 5) / 30) * 100);

    const autHealthy = autScore >= 15;
    const satHealthy = satScore >= 20;

    insights.push({
      id: 'cross_autoestima_vida',
      clusterTitle: 'Autovalor Interno × Satisfação Global com a Vida',
      subtitle: 'Diferencia o respeito por quem você é (Autoestima) da avaliação da fase atual (Satisfação)',
      instrumentIds: ['inst:comet_autoestima:v1', 'inst:comet_satisfacao_vida:v1'],
      convergenceLevel: autHealthy === satHealthy ? 'alta' : 'divergente',
      convergenceLabel:
        autHealthy && satHealthy
          ? 'Congruência Positiva (Interno e Externo)'
          : autHealthy && !satHealthy
          ? 'Valor Próprio Preservado em Fase Exigente'
          : !autHealthy && satHealthy
          ? 'Conquistas Externas com Autocrítica Alta'
          : 'Atenção Dupla (Autoestima & Fase Atual)',
      summary:
        autHealthy && satHealthy
          ? `Sua Autoestima (${autScore}/30) e sua Satisfação com a Vida (${satScore}/35) caminham juntas em faixa saudável, mostrando alinhamento entre respeito próprio e condições atuais de rotina.`
          : autHealthy && !satHealthy
          ? `Mesmo com Satisfação com a Vida reduzida (${satScore}/35), seu senso de valor próprio (${autScore}/30) permanece preservado: o desgaste está mais ligado a circunstâncias práticas atuais do que à dúvida sobre si.`
          : !autHealthy && satHealthy
          ? `Apesar de avaliar sua vida de forma razoável (${satScore}/35), sua Autoestima (${autScore}/30) revela autocrítica elevada, sugerindo tendência a cobrar-se demais mesmo quando conquista resultados.`
          : `Tanto a Autoestima (${autScore}/30) quanto a Satisfação com a Vida (${satScore}/35) aparecem sensibilizadas hoje, merecendo acolhimento gentil e revisão prática de sobrecargas.`,
      findings: [
        `COMET Autoestima: ${autScore}/30 (${autRes.overallLabel || ''}).`,
        `COMET Satisfação com a Vida: ${satScore}/35 (${satRes.overallLabel || ''}).`,
      ],
      axisComparisons: [
        {
          label: 'Valor Interno vs. Fase',
          methodALabel: 'Autoestima',
          methodAValue: `${autScore}/30`,
          methodAPercent: autPct,
          methodBLabel: 'Satisfação Vida',
          methodBValue: `${satScore}/35`,
          methodBPercent: satPct,
          agreementStatus: Math.abs(autPct - satPct) <= 20 ? 'convergent' : 'divergent',
        },
      ],
      practicalTakeaway:
        !autHealthy && satHealthy
          ? 'Registre fatos objetivos das suas entregas semanais para reduzir o viés de autocrítica.'
          : autHealthy && !satHealthy
          ? 'Direcione energia para mudar 1 ou 2 condições práticas concretas da agenda que estão pesando hoje.'
          : 'Mantenha o equilíbrio entre autocuidado realista e revisão periódica de metas.',
    });
  }

  // =========================================================================
  // 10. CONEXÃO SOCIAL × RELAÇÃO AFETIVA PRÓXIMA
  // =========================================================================
  const conexaoRec = getRecord(testsByType, 'bonus_comet_conexao_social');
  const afetivaRec = getRecord(testsByType, 'bonus_comet_relacao_afetiva');

  if (conexaoRec?.bonusResult && afetivaRec?.bonusResult) {
    const conRes = conexaoRec.bonusResult;
    const afeRes = afetivaRec.bonusResult;
    const conScore = conRes.overallScore ?? conRes.dimensions[0]?.score ?? 14;
    const afeScore = afeRes.overallScore ?? afeRes.dimensions[0]?.score ?? 0;
    const conPct = clampPct(((conScore - 14) / 42) * 100);
    const afePct = clampPct((afeScore / 50) * 100);

    const conStrong = conScore >= 41;
    const afeStrong = afeScore >= 36;

    insights.push({
      id: 'cross_conexao_afetiva',
      clusterTitle: 'Rede de Pertencimento × Sintonia na Relação Afetiva',
      subtitle: 'Compara amparo nos círculos sociais amplos e segurança no vínculo afetivo próximo',
      instrumentIds: ['inst:comet_conexao_social:v1', 'inst:comet_relacao_afetiva:v1'],
      convergenceLevel: conStrong === afeStrong ? 'alta' : 'moderada',
      convergenceLabel:
        conStrong && afeStrong
          ? 'Ecossistema Relacional Nutritivo'
          : conStrong && !afeStrong
          ? 'Rede Social Firme · Vínculo Próximo Pede Diálogo'
          : !conStrong && afeStrong
          ? 'Vínculo Próximo Seguro · Rede Ampla Reduzida'
          : 'Rede e Vínculo Pedem Cuidado Intencional',
      summary:
        conStrong && afeStrong
          ? `Tanto sua rede de pertencimento (${conScore}/56) quanto seu vínculo afetivo próximo (${afeScore}/50) oferecem segurança e troca positiva.`
          : `Sua pontuação em Conexão Social (${conScore}/56) e Relação Afetiva (${afeScore}/50) mostra exatamente onde está seu maior ponto de apoio e qual esfera relacional pede mais presença ou conversa clara hoje.`,
      findings: [
        `COMET Conexão Social: ${conScore}/56 (${conRes.overallLabel || ''}).`,
        `COMET Relação Afetiva: ${afeScore}/50 (${afeRes.overallLabel || ''}).`,
      ],
      axisComparisons: [
        {
          label: 'Rede Social vs. Vínculo',
          methodALabel: 'Conexão Social',
          methodAValue: `${conScore}/56`,
          methodAPercent: conPct,
          methodBLabel: 'Relação Afetiva',
          methodBValue: `${afeScore}/50`,
          methodBPercent: afePct,
          agreementStatus: Math.abs(conPct - afePct) <= 22 ? 'convergent' : 'complementary',
        },
      ],
      practicalTakeaway:
        !conStrong && afeStrong
          ? 'Cultive encontros leves com amigos ou comunidades além do relacionamento principal para não concentrar toda a carga emocional em um único vínculo.'
          : conStrong && !afeStrong
          ? 'Reserve tempo sem distrações para conversas francas e gentis sobre necessidades e rotina no vínculo próximo.'
          : 'Proteja rituais semanais tanto de intimidade afetiva quanto de convívio com amigos.',
    });
  }

  if (focusInstrumentId) {
    return [
      ...insights.filter((i) => i.instrumentIds.includes(focusInstrumentId)),
      ...insights.filter((i) => !i.instrumentIds.includes(focusInstrumentId)),
    ];
  }
  return insights;
}
