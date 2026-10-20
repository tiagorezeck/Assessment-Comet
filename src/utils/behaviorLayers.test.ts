/**
 * Testes Unitários e de Conformidade para Camadas do Comportamento (Seção 10)
 * 
 * Executa os 8 cenários obrigatórios e testa a ausência de termos proibidos.
 */

import {
  computeFlutuacao,
  computeOrientacaoAtual,
  checkBalancedProfile,
  containsProhibitedTerms,
} from './behaviorLayersLogic';
import {
  NOTA_FIXA_PERFIL,
  FRASE_GRAFICO_DISC,
  FLUTUACAO_TEXTOS,
  FLUTUACAO_FATORES_BAIXOS,
  ORIENTACAO_ATUAL_TEXTOS,
  PERFIS_EQUILIBRADOS_DESAFIOS,
  CAMADAS_DEFINICOES,
  TERMOS_PROIBIDOS,
} from '../config/behaviorLayersConfig';

export interface TestResultItem {
  id: number;
  cenario: string;
  passou: boolean;
  detalhes: string;
}

export function runAllBehaviorLayersTests(): TestResultItem[] {
  const results: TestResultItem[] = [];

  // Cenário 1: Perfil com D baixo (D 20, I 55, S 55, C 55)
  try {
    const res1 = computeFlutuacao({ D: 20, I: 55, S: 55, C: 55 });
    const passed =
      res1.hasLowFactors &&
      res1.lowFactors.length === 1 &&
      res1.lowFactors[0].factor === 'D' &&
      res1.lowFactors[0].texto.includes('Firmeza incisiva');
    results.push({
      id: 1,
      cenario: 'Perfil com D baixo (D 20)',
      passou: passed,
      detalhes: passed
        ? 'Parágrafo personalizado de Dominância gerado com sucesso sem números'
        : 'Falha ao identificar fator D baixo',
    });
  } catch (e: any) {
    results.push({ id: 1, cenario: 'Perfil com D baixo (D 20)', passou: false, detalhes: e.message });
  }

  // Cenário 2: Perfil com dois fatores baixos (D 20, I 30, S 60, C 70)
  try {
    const res2 = computeFlutuacao({ D: 20, I: 30, S: 60, C: 70 });
    const passed =
      res2.hasLowFactors &&
      res2.lowFactors.length === 2 &&
      res2.lowFactors[0].factor === 'D' &&
      res2.lowFactors[1].factor === 'I';
    results.push({
      id: 2,
      cenario: 'Perfil com dois fatores baixos (D 20, I 30)',
      passou: passed,
      detalhes: passed
        ? 'Apenas os 2 menores fatores (D e I) receberam parágrafo personalizado'
        : 'Falha ao restringir a dois fatores baixos',
    });
  } catch (e: any) {
    results.push({ id: 2, cenario: 'Perfil com dois fatores baixos', passou: false, detalhes: e.message });
  }

  // Cenário 3: Todos os fatores em nível médio (D 50, I 50, S 50, C 50)
  try {
    const res3Flut = computeFlutuacao({ D: 50, I: 50, S: 50, C: 50 });
    const res3Bal = checkBalancedProfile({ D: 50, I: 50, S: 50, C: 50 });
    const passed =
      !res3Flut.hasLowFactors &&
      res3Flut.lowFactors.length === 0 &&
      res3Bal.isBalanced &&
      res3Bal.type === 'versatil';
    results.push({
      id: 3,
      cenario: 'Todos os fatores em nível médio (40 a 59)',
      passou: passed,
      detalhes: passed
        ? 'Flutuação geral sem personalização; perfil Versátil acionado para Desafios'
        : 'Falha na detecção de perfil Versátil ou exclusão de personalização',
    });
  } catch (e: any) {
    results.push({ id: 3, cenario: 'Todos os fatores em nível médio', passou: false, detalhes: e.message });
  }

  // Cenário 4: Todos os fatores em nível alto (D 75, I 70, S 65, C 80)
  try {
    const res4Flut = computeFlutuacao({ D: 75, I: 70, S: 65, C: 80 });
    const res4Bal = checkBalancedProfile({ D: 75, I: 70, S: 65, C: 80 });
    const passed =
      !res4Flut.hasLowFactors &&
      res4Bal.isBalanced &&
      res4Bal.type === 'intenso';
    results.push({
      id: 4,
      cenario: 'Todos os fatores em nível alto (>= 60)',
      passou: passed,
      detalhes: passed
        ? 'Flutuação geral sem personalização; perfil Intenso nos Quatro acionado para Desafios'
        : 'Falha na detecção de perfil Intenso',
    });
  } catch (e: any) {
    results.push({ id: 4, cenario: 'Todos os fatores em nível alto', passou: false, detalhes: e.message });
  }

  // Cenário 5: Natural e Adaptado muito próximos (diferença <= 5 em todos)
  try {
    const nat = { D: 50, I: 60, S: 70, C: 40 };
    const adp = { D: 52, I: 58, S: 72, C: 43 };
    const cur = { D: 51, I: 59, S: 71, C: 42 };
    const res5 = computeOrientacaoAtual(nat, adp, cur);
    const passed =
      res5.available &&
      res5.isAllSmallDistance &&
      res5.factorOrientations.length === 0 &&
      !!res5.generalLowEffortText;
    results.push({
      id: 5,
      cenario: 'Natural e Adaptado muito próximos (baixo esforço geral)',
      passou: passed,
      detalhes: passed
        ? 'Exibida mensagem de baixo esforço geral sem orientações individuais'
        : 'Falha ao reconhecer perfil com distâncias pequenas em todos os fatores',
    });
  } catch (e: any) {
    results.push({ id: 5, cenario: 'Natural e Adaptado muito próximos', passou: false, detalhes: e.message });
  }

  // Cenário 6: Natural e Adaptado distintos em um fator (D: Nat 30, Adp 60, Cur 45)
  try {
    const nat = { D: 30, I: 50, S: 50, C: 50 };
    const adp = { D: 60, I: 52, S: 49, C: 51 };
    const cur = { D: 45, I: 51, S: 50, C: 50 };
    const res6 = computeOrientacaoAtual(nat, adp, cur);
    const dOrient = res6.factorOrientations.find((o) => o.factor === 'D');
    const passed =
      res6.available &&
      !res6.isAllSmallDistance &&
      res6.factorOrientations.length === 1 &&
      dOrient !== undefined &&
      dOrient.direction === 'mais' &&
      !dOrient.text.match(/\d+%/); // sem números
    results.push({
      id: 6,
      cenario: 'Natural e Adaptado distintos em um fator (D)',
      passou: passed,
      detalhes: passed
        ? 'Orientação de D exibida com direção correta (mais) e sem menção a números'
        : 'Falha ao orientar por fator ou direção incorreta',
    });
  } catch (e: any) {
    results.push({ id: 6, cenario: 'Natural e Adaptado distintos em um fator', passou: false, detalhes: e.message });
  }

  // Cenário 7: Atual fora do intervalo entre Natural e Adaptado em um fator (anomalia)
  try {
    const nat = { D: 30, I: 50, S: 50, C: 50 };
    const adp = { D: 60, I: 50, S: 50, C: 50 };
    const curInvalido = { D: 85, I: 50, S: 50, C: 50 }; // 85 está fora de [30, 60]
    const res7 = computeOrientacaoAtual(nat, adp, curInvalido);
    const dOrient = res7.factorOrientations.find((o) => o.factor === 'D');
    const passed = res7.available && dOrient === undefined;
    results.push({
      id: 7,
      cenario: 'Atual fora do intervalo entre Natural e Adaptado em D',
      passou: passed,
      detalhes: passed
        ? 'Orientação personalizada omitida com segurança conforme regra da Seção 6.4'
        : 'Orientação não foi omitida quando Atual estava fora do intervalo',
    });
  } catch (e: any) {
    results.push({ id: 7, cenario: 'Atual fora do intervalo', passou: false, detalhes: e.message });
  }

  // Cenário 8: Sistema sem Natural ou Adaptado
  try {
    const res8 = computeOrientacaoAtual(undefined, undefined, undefined);
    const flut8 = computeFlutuacao({ D: 25, I: 70, S: 50, C: 40 });
    const passed = !res8.available && flut8.hasLowFactors;
    results.push({
      id: 8,
      cenario: 'Sistema sem Natural ou Adaptado (fallback seguro)',
      passou: passed,
      detalhes: passed
        ? 'Seção 6 omitida com segurança enquanto Seção 5 e 7 continuam ativas'
        : 'Falha no tratamento de parâmetros indefinidos',
    });
  } catch (e: any) {
    results.push({ id: 8, cenario: 'Sistema sem Natural ou Adaptado', passou: false, detalhes: e.message });
  }

  // Cenário 9 (Verificação Adicional): Ausência de Termos Proibidos
  try {
    const textsToCheck = [
      NOTA_FIXA_PERFIL,
      FRASE_GRAFICO_DISC,
      FLUTUACAO_TEXTOS.padrao,
      FLUTUACAO_TEXTOS.comoAparece,
      FLUTUACAO_TEXTOS.impacto,
      FLUTUACAO_TEXTOS.gatilhos,
      FLUTUACAO_TEXTOS.comoCuidar,
      FLUTUACAO_TEXTOS.distincao,
      FLUTUACAO_TEXTOS.fechamentoFixo,
      ...Object.values(FLUTUACAO_FATORES_BAIXOS).map((f) => `${f.texto} ${f.sufixo}`),
      ORIENTACAO_ATUAL_TEXTOS.textoBase,
      ORIENTACAO_ATUAL_TEXTOS.baixoEsforcoGeral,
      ORIENTACAO_ATUAL_TEXTOS.fatores.D.mais,
      ORIENTACAO_ATUAL_TEXTOS.fatores.D.menos,
      ORIENTACAO_ATUAL_TEXTOS.fatores.I.mais,
      ORIENTACAO_ATUAL_TEXTOS.fatores.I.menos,
      ORIENTACAO_ATUAL_TEXTOS.fatores.S.mais,
      ORIENTACAO_ATUAL_TEXTOS.fatores.S.menos,
      ORIENTACAO_ATUAL_TEXTOS.fatores.C.mais,
      ORIENTACAO_ATUAL_TEXTOS.fatores.C.menos,
      ...PERFIS_EQUILIBRADOS_DESAFIOS.versatil.desafiosPossiveis,
      ...PERFIS_EQUILIBRADOS_DESAFIOS.versatil.comoCuidar,
      ...PERFIS_EQUILIBRADOS_DESAFIOS.intenso.desafiosPossiveis,
      ...PERFIS_EQUILIBRADOS_DESAFIOS.intenso.comoCuidar,
      ...CAMADAS_DEFINICOES.map((c) => c.descricao),
    ];

    const violations: string[] = [];
    textsToCheck.forEach((t) => {
      TERMOS_PROIBIDOS.forEach((p) => {
        const reg = new RegExp(`\\b${p}\\b`, 'i');
        if (reg.test(t)) {
          violations.push(`Termo '${p}' encontrado no texto: "${t.slice(0, 40)}..."`);
        }
      });
    });

    const passed = violations.length === 0;
    results.push({
      id: 9,
      cenario: 'Verificação Rigorosa de Termos Proibidos (Seção 2)',
      passou: passed,
      detalhes: passed
        ? 'Nenhum termo proibido detectado em todo o acervo textual configurado'
        : `Violações detectadas: ${violations.join(', ')}`,
    });
  } catch (e: any) {
    results.push({ id: 9, cenario: 'Verificação de Termos Proibidos', passou: false, detalhes: e.message });
  }

  return results;
}
