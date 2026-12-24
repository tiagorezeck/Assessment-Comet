/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ParticipantData, AssessmentReport } from '../types/assessment';
import { ASQUserAnswer } from '../types/pcq_asq';
import { UnifiedCometReport } from '../types/unified';
import {
  calculatePositivity,
  calculateOptimism,
  calculatePessimism,
  calculateCometCrossAnalysis,
  generateDevelopmentPlan,
} from './scoring';
import {
  calculatePCQ24,
  calculateASQ,
  calculatePsyCapASQIntegration,
} from './pcq_asq_scoring';

/**
 * Helper para calcular o relatório completo do Módulo 1 (P-Scale + ELOT)
 */
export function calculateModule1AssessmentReport(
  pScaleAnswers: Record<number, number>,
  elotAnswers: Record<number, number>,
  participant: ParticipantData,
  calculatedAt?: string,
  customId?: string
): AssessmentReport {
  const timestamp = calculatedAt || new Date().toISOString();
  const id = customId || `m1_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const positivity = calculatePositivity(pScaleAnswers);
  const optimism = calculateOptimism(elotAnswers);
  const pessimism = calculatePessimism(elotAnswers);

  const cometAnalysis = calculateCometCrossAnalysis(positivity, optimism, pessimism);
  const developmentPlan = generateDevelopmentPlan(positivity, optimism, pessimism, cometAnalysis);

  return {
    id,
    participant: {
      ...participant,
      date: timestamp,
    },
    calculatedAt: timestamp,
    pScaleAnswers,
    elotAnswers,
    positivity,
    optimism,
    pessimism,
    cometAnalysis,
    developmentPlan,
  };
}

/**
 * Algoritmo Unificado Mestre do Assessment PEAP (4 Etapas)
 */
export function calculateUnifiedCometReport(
  answers: {
    pScale: Record<number, number>;
    elot: Record<number, number>;
    pcq24: Record<number, number>;
    asq: Record<number, ASQUserAnswer>;
  },
  participant: ParticipantData,
  customId?: string
): UnifiedCometReport {
  const timestamp = new Date().toISOString();
  const reportId = customId || `unified_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const module1Report = calculateModule1AssessmentReport(
    answers.pScale,
    answers.elot,
    participant,
    timestamp,
    `m1_${reportId}`
  );

  const pcqReport = calculatePCQ24(answers.pcq24, participant);
  const asqReport = calculateASQ(answers.asq, participant);

  const module2Report = calculatePsyCapASQIntegration(
    `m2_${reportId}`,
    participant,
    pcqReport,
    asqReport
  );

  // Normalizações para o Escore Global de Mentalidade (0 a 100)
  const posScore100 = ((module1Report.positivity.meanScore - 1) / 4) * 100;

  const netElot = module1Report.optimism.meanScore - module1Report.pessimism.meanScore;
  const elotScore100 = Math.max(0, Math.min(100, ((netElot + 4) / 8) * 100));

  const psyCapScore100 = ((module2Report.pcqReport.meanScoreTotal - 1) / 5) * 100;

  // compositeTotal = coPos - coNeg, where both coPos and coNeg are means on a 1..7 scale -> range [-6, +6]
  const asqNet = module2Report.asqReport.scores.compositeTotal;
  const asqScore100 = Math.max(0, Math.min(100, ((asqNet + 6) / 12) * 100));

  // Escore Global Ponderado: 25% P-Scale, 25% ELOT, 25% PsyCap, 25% ASQ
  const globalMindsetIndex = Number(
    (posScore100 * 0.25 + elotScore100 * 0.25 + psyCapScore100 * 0.25 + asqScore100 * 0.25).toFixed(1)
  );

  let globalMindsetLabel = 'Mentalidade Estratégica Equilibrada';
  if (globalMindsetIndex >= 82) {
    globalMindsetLabel = 'Mentalidade de Alto Impacto e Expansão';
  } else if (globalMindsetIndex >= 68) {
    globalMindsetLabel = 'Mentalidade Resiliente e Construtiva';
  } else if (globalMindsetIndex >= 50) {
    globalMindsetLabel = 'Mentalidade Pragmática e Vigilante';
  } else {
    globalMindsetLabel = 'Mentalidade Cautelosa com Necessidade de Recomposição';
  }

  const globalProfileSummary = `${participant.name} alcançou um Índice Global de Mentalidade de Realização de ${globalMindsetIndex}/100 (${globalMindsetLabel}). Esse resultado combina uma Positividade Geral em nível ${module1Report.positivity.levelLabel.toLowerCase()}, um Capital Psicológico (PsyCap) em nível ${module2Report.pcqReport.overallLevelLabel.toLowerCase()} (${module2Report.pcqReport.meanScoreTotal}/6) e um saldo de interpretação dos acontecimentos de ${module2Report.asqReport.scores.compositeTotal}.`;

  const positivityXPsyCap =
    module1Report.positivity.meanScore >= 3.8 && module2Report.pcqReport.meanScoreTotal >= 4.5
      ? 'Boa sintonia emocional: a visão positiva sobre a vida (P-Scale) alimenta diretamente a confiança e a esperança medidas no PsyCap, dando base firme para manter o equilíbrio.'
      : 'Equilíbrio prático: a visão positiva e os recursos psicológicos do PsyCap trabalham juntos para sustentar a rotina de metas no dia a dia.';

  const optimismXExplanatoryStyle =
    module1Report.optimism.meanScore >= 3.5 && module2Report.asqReport.scores.compositePos >= 4.5
      ? 'Alinhamento entre expectativa e leitura dos fatos: a confiança no futuro (ELOT) se apoia no reconhecimento das próprias habilidades nos sucessos passados (ASQ), transformando boas chances em resultados concretos.'
      : 'Alinhamento em desenvolvimento: a confiança no futuro ganha força conforme você reconhece mais claramente sua participação direta nas conquistas.';

  const pessimismXResilience =
    module1Report.pessimism.meanScore >= 3.0 && module2Report.pcqReport.resilience.meanScore >= 4.5
      ? 'Proteção bem equilibrada: o cuidado preventivo ajuda a enxergar riscos cedo, enquanto a alta resiliência permite se recuperar rápido sem travar as decisões.'
      : 'Cuidado ativo: a atenção aos riscos funciona como revisão de segurança, sem tirar sua tranquilidade.';

  const overallExecutiveStance =
    globalMindsetIndex >= 70
      ? 'Postura de Alta Realização: facilidade para conduzir mudanças, motivar pessoas e decidir em cenários incertos mantendo clareza e bem-estar.'
      : 'Postura de Sustentação: atuação voltada à estabilidade, segurança nos processos e controle cuidadoso dos riscos.';

  const coreStrengths: string[] = [
    `Positividade: ${module1Report.positivity.strengths[0] || 'Boa estabilidade emocional'}`,
    `PsyCap: Pilar Autoeficácia (${module2Report.pcqReport.efficacy.meanScore}/6)`,
    `Estilo de Interpretação: Saldo entre acertos e erros de ${module2Report.asqReport.scores.compositeTotal > 0 ? '+' : ''}${module2Report.asqReport.scores.compositeTotal}`,
    `Visão de Futuro: Quadrante ${module1Report.cometAnalysis.quadrantTitle}`,
  ];

  const keyVulnerabilities: string[] = [
    module1Report.pessimism.meanScore >= 3.3
      ? 'Cuidado com o excesso de alerta e desconfiança diante de novas ideias'
      : 'Atenção para não deixar passar riscos práticos e testes de segurança em projetos novos',
    module2Report.asqReport.scores.compositeNeg >= 4.5
      ? 'Atenção para não se culpar de forma definitiva por erros pontuais'
      : 'Manter a constância na execução das metas de longo prazo',
  ];

  const executiveActions: string[] = [
    'Fazer uma análise antecipada de possíveis falhas antes de aprovar investimentos importantes.',
    'Manter um registro de conquistas reforçando o papel concreto das suas ações nos bons resultados da equipe.',
    'Combinar, nas conversas com a equipe, uma visão animada de futuro com revisão honesta dos riscos.',
    'Acompanhar a cada quinze dias como Autoeficácia, Esperança, Resiliência e Otimismo estão apoiando as metas atuais.',
  ];

  return {
    id: reportId,
    participant,
    calculatedAt: timestamp,
    answers,
    module1Report,
    module2Report,
    unifiedAnalysis: {
      globalMindsetIndex,
      globalMindsetLabel,
      globalProfileSummary,
      synergiesAndTensions: {
        positivityXPsyCap,
        optimismXExplanatoryStyle,
        pessimismXResilience,
        overallExecutiveStance,
      },
      unifiedDevelopmentPlan: {
        coreStrengths,
        keyVulnerabilities,
        executiveActions,
      },
    },
  };
}
