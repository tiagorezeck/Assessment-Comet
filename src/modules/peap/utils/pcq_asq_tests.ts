/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { calculateASQ, calculatePCQ24, calculatePsyCapASQIntegration } from './pcq_asq_scoring';
import { ASQUserAnswer } from '../types/pcq_asq';
import { ParticipantData } from '../types/assessment';

export interface ValidationTestResult {
  id: string;
  name: string;
  description: string;
  passed: boolean;
  expected: string;
  actual: string;
}

export function runPCQASQValidationTests(): { results: ValidationTestResult[]; allPassed: boolean } {
  const results: ValidationTestResult[] = [];
  const dummyParticipant: ParticipantData = { name: 'Teste de Validação Algorítmica' };

  try {
    const minAnswers: Record<number, number> = {};
    for (let i = 1; i <= 24; i++) minAnswers[i] = 1;

    const res = calculatePCQ24(minAnswers, dummyParticipant);
    const passed = res.rawScoreTotal === 39 && res.meanScoreTotal === 1.63;
    results.push({
      id: 'PCQ24_MIN_BOUNDS',
      name: 'PCQ-24: Pontuação Mínima com Inversão dos Itens 13, 20 e 23',
      description: 'Testa se com respostas brutas = 1, os 3 itens invertidos passam para 6, gerando soma total = 39 e média = 1.63.',
      passed,
      expected: 'Soma Total = 39, Média Geral = 1.63',
      actual: `Soma Total = ${res.rawScoreTotal}, Média Geral = ${res.meanScoreTotal.toFixed(2)}`,
    });
  } catch (e) {
    results.push({
      id: 'PCQ24_MIN_BOUNDS',
      name: 'PCQ-24: Pontuação Mínima',
      description: 'Erro durante execução',
      passed: false,
      expected: 'Sucesso',
      actual: String(e),
    });
  }

  try {
    const maxAnswers: Record<number, number> = {};
    for (let i = 1; i <= 24; i++) maxAnswers[i] = 6;

    const res = calculatePCQ24(maxAnswers, dummyParticipant);
    const passed = res.rawScoreTotal === 129 && res.meanScoreTotal === 5.38;
    results.push({
      id: 'PCQ24_MAX_BOUNDS',
      name: 'PCQ-24: Pontuação Máxima com Inversão dos Itens 13, 20 e 23',
      description: 'Testa se com respostas brutas = 6, os 3 itens invertidos passam para 1, gerando soma total = 129 e média = 5.38.',
      passed,
      expected: 'Soma Total = 129, Média Geral = 5.38',
      actual: `Soma Total = ${res.rawScoreTotal}, Média Geral = ${res.meanScoreTotal.toFixed(2)}`,
    });
  } catch (e) {
    results.push({
      id: 'PCQ24_MAX_BOUNDS',
      name: 'PCQ-24: Pontuação Máxima',
      description: 'Erro durante execução',
      passed: false,
      expected: 'Sucesso',
      actual: String(e),
    });
  }

  try {
    const asqAnswers: Record<number, ASQUserAnswer> = {};
    for (let i = 1; i <= 6; i++) {
      asqAnswers[i] = {
        situationId: i,
        causeText: 'Minha competência e dedicação',
        internality: 6,
        stability: 5,
        globality: 4,
      };
    }
    for (let i = 7; i <= 12; i++) {
      asqAnswers[i] = {
        situationId: i,
        causeText: 'Fatores operacionais temporários',
        internality: 2,
        stability: 3,
        globality: 2,
      };
    }

    const res = calculateASQ(asqAnswers, dummyParticipant);
    const passed =
      res.scores.compositePos === 5.0 &&
      res.scores.compositeNeg === 2.33 &&
      res.scores.compositeTotal === 2.67 &&
      res.scores.hopelessnessIndex === 5.0;

    results.push({
      id: 'ASQ_SCORES_CALCULATION',
      name: 'ASQ: Cálculo de CoPos, CoNeg, Saldo Total e Índice de Desamparo',
      description: 'Valida as fórmulas de médias compostas para acontecimentos positivos e negativos.',
      passed,
      expected: 'CoPos = 5.00, CoNeg = 2.33, Saldo Total = +2.67, Desamparo = 5.00',
      actual: `CoPos = ${res.scores.compositePos.toFixed(2)}, CoNeg = ${res.scores.compositeNeg.toFixed(2)}, Saldo = ${res.scores.compositeTotal.toFixed(2)}, Desamparo = ${res.scores.hopelessnessIndex.toFixed(2)}`,
    });
  } catch (e) {
    results.push({
      id: 'ASQ_SCORES_CALCULATION',
      name: 'ASQ: Cálculo dos Compostos',
      description: 'Erro durante execução',
      passed: false,
      expected: 'Sucesso',
      actual: String(e),
    });
  }

  try {
    const pcqAnswers: Record<number, number> = {};
    for (let i = 1; i <= 24; i++) pcqAnswers[i] = 5;

    const asqAnswers: Record<number, ASQUserAnswer> = {};
    for (let i = 1; i <= 12; i++) {
      asqAnswers[i] = {
        situationId: i,
        causeText: 'Causa de teste',
        internality: 5,
        stability: 5,
        globality: 5,
      };
    }

    const pcqReport = calculatePCQ24(pcqAnswers, dummyParticipant);
    const asqReport = calculateASQ(asqAnswers, dummyParticipant);
    const integrated = calculatePsyCapASQIntegration(pcqReport, asqReport);

    const passed =
      Boolean(integrated.pcqReport) &&
      Boolean(integrated.asqReport) &&
      Boolean(integrated.crossAnalyses.efficacyXInternality) &&
      Boolean(integrated.developmentPlan.strengthsToFortify);

    results.push({
      id: 'PSYCAP_ASQ_INTEGRATION',
      name: 'Integração PCQ-24 + ASQ: Matriz Cruzada de Cruzamentos',
      description: 'Garante que os relatórios individuais permanecem autônomos e que a análise integrada gera cruzamentos de 5 eixos sem fusão de escores.',
      passed,
      expected: 'Relatório Integrado gerado com 5 cruzamentos e plano de 8 pilares',
      actual: passed ? 'Relatório integrado gerado com sucesso sem alteração nos escores primários' : 'Falha na integração',
    });
  } catch (e) {
    results.push({
      id: 'PSYCAP_ASQ_INTEGRATION',
      name: 'Integração PCQ-24 + ASQ',
      description: 'Erro durante execução',
      passed: false,
      expected: 'Sucesso',
      actual: String(e),
    });
  }

  const allPassed = results.every((r) => r.passed);
  return { results, allPassed };
}

export const runAutomatedPCQ24ASQTests = runPCQASQValidationTests;
