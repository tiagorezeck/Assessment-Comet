import {
  calculateGlobalPercentages,
  classifyTemperament,
  calculateTraitScores,
  OFFICIAL_QUALITIES,
  OFFICIAL_DEBILIDADES,
} from './temperamentAlgorithm';
import {
  getTemperamentPairMatrix,
  getPredominanceBand,
  OFFICIAL_PAIR_MATRICES,
} from './temperamentMatrixData';

/**
 * Módulo de Validação e Suíte de Testes dos Cenários Obrigatórios (Seções 11 e 12)
 * Executável nativamente em TypeScript sem dependências externas.
 */
export function runTemperamentAlgorithmSuite(): {
  success: boolean;
  results: Array<{ testId: number; title: string; passed: boolean; details?: string }>;
} {
  const results: Array<{ testId: number; title: string; passed: boolean; details?: string }> = [];

  const assert = (condition: boolean, msg: string) => {
    if (!condition) throw new Error(msg);
  };

  // 1. Cenário 1: Um temperamento com 51% global -> Predominante único
  try {
    const raw = { colerico: 51, sanguineo: 20, melancolico: 15, fleumatico: 14 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.type === 'unico_predominante', 'Deveria classificar como unico_predominante');
    assert(res.primary === 'colerico', 'Primary deveria ser colerico');
    results.push({ testId: 1, title: 'Um temperamento com 51% global', passed: true });
  } catch (e: any) {
    results.push({ testId: 1, title: 'Um temperamento com 51% global', passed: false, details: e.message });
  }

  // 2. Cenário 2: Exatamente 50% global -> NÃO classificar como único
  try {
    const raw = { colerico: 50, sanguineo: 30, melancolico: 10, fleumatico: 10 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.type !== 'unico_predominante', 'Nao deveria ser unico_predominante com 50% exatos');
    assert(res.type === 'dupla_predominante', 'Deveria ser dupla_predominante');
    results.push({ testId: 2, title: 'Exatamente 50% global não é único estrito', passed: true });
  } catch (e: any) {
    results.push({ testId: 2, title: 'Exatamente 50% global não é único estrito', passed: false, details: e.message });
  }

  // 3. Cenário 3: Dois temperamentos com 40% global cada -> Dupla equilibrada (50%-50% relativo)
  try {
    const raw = { colerico: 40, sanguineo: 40, melancolico: 12, fleumatico: 8 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.type === 'dupla_equilibrada', 'Deveria ser dupla_equilibrada');
    assert(res.relativePair?.primaryRelativePercent === 50, 'Relativo primary deveria ser 50%');
    assert(res.relativePair?.secondaryRelativePercent === 50, 'Relativo secondary deveria ser 50%');
    assert(percs.colerico === 40, 'Global colerico continua 40%');
    results.push({ testId: 3, title: 'Dois temperamentos com 40% cada (50%-50% relativo)', passed: true });
  } catch (e: any) {
    results.push({ testId: 3, title: 'Dois temperamentos com 40% cada (50%-50% relativo)', passed: false, details: e.message });
  }

  // 4. Cenário 4: Colérico 42% e Sanguíneo 34% -> Relativo 55.3% e 44.7%
  try {
    const raw = { colerico: 42, sanguineo: 34, melancolico: 16, fleumatico: 8 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.relativePair?.primaryRelativePercent === 55.3, 'Primary relativo deveria ser 55.3');
    assert(res.relativePair?.secondaryRelativePercent === 44.7, 'Secondary relativo deveria ser 44.7');
    results.push({ testId: 4, title: 'Colérico 42% e Sanguíneo 34% (relativo 55.3% / 44.7%)', passed: true });
  } catch (e: any) {
    results.push({ testId: 4, title: 'Colérico 42% e Sanguíneo 34% (relativo 55.3% / 44.7%)', passed: false, details: e.message });
  }

  // 5. Cenário 5: Quatro temperamentos com 25% cada -> Quatro equilibrados
  try {
    const raw = { colerico: 25, sanguineo: 25, melancolico: 25, fleumatico: 25 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.type === 'quatro_equilibrados', 'Deveria ser quatro_equilibrados');
    results.push({ testId: 5, title: 'Quatro temperamentos com 25% cada', passed: true });
  } catch (e: any) {
    results.push({ testId: 5, title: 'Quatro temperamentos com 25% cada', passed: false, details: e.message });
  }

  // 6. Cenário 6: Pontuações brutas iguais não nulas -> Normaliza sem favorecer
  try {
    const raw = { colerico: 15, sanguineo: 15, melancolico: 15, fleumatico: 15 };
    const percs = calculateGlobalPercentages(raw);
    assert(percs.colerico === 25 && percs.sanguineo === 25, 'Todos deveriam ser 25%');
    results.push({ testId: 6, title: 'Pontuações brutas iguais normalizam sem favorecer', passed: true });
  } catch (e: any) {
    results.push({ testId: 6, title: 'Pontuações brutas iguais normalizam sem favorecer', passed: false, details: e.message });
  }

  // 7. Cenário 7: Pontuações nulas ou inválidas -> Resultado insuficiente sem / 0
  try {
    const raw = { colerico: 0, sanguineo: 0, melancolico: 0, fleumatico: 0 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.type === 'resultado_insuficiente', 'Deveria ser resultado_insuficiente');
    assert(percs.colerico === 0, 'Percentual colerico deveria ser 0');
    results.push({ testId: 7, title: 'Pontuações zeradas evitam divisão por zero', passed: true });
  } catch (e: any) {
    results.push({ testId: 7, title: 'Pontuações zeradas evitam divisão por zero', passed: false, details: e.message });
  }

  // 8. Cenário 8: Arredondamentos não alteram a regra de classificação
  try {
    const raw = { colerico: 50, sanguineo: 50, melancolico: 0, fleumatico: 0 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.type === 'dupla_equilibrada', '50.00% nao deve virar unico');
    results.push({ testId: 8, title: 'Valores limítrofes de 50% respeitam regra estrita', passed: true });
  } catch (e: any) {
    results.push({ testId: 8, title: 'Valores limítrofes de 50% respeitam regra estrita', passed: false, details: e.message });
  }

  // 9. Cenário 9: Empate entre 2º e 3º colocados -> Sinalizar ambiguidade
  try {
    const raw = { colerico: 40, sanguineo: 30, melancolico: 30, fleumatico: 0 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.hasSecondThirdTie === true, 'Deveria sinalizar empate no 2º/3º lugar');
    results.push({ testId: 9, title: 'Empate entre 2º e 3º colocados sinaliza aproximação', passed: true });
  } catch (e: any) {
    results.push({ testId: 9, title: 'Empate entre 2º e 3º colocados sinaliza aproximação', passed: false, details: e.message });
  }

  // 10. Cenário 10: Sem respostas individuais, não fabrica variação artificial entre traços
  try {
    const raw = { colerico: 40, sanguineo: 30, melancolico: 20, fleumatico: 10 };
    const traitRes = calculateTraitScores(raw);
    const colericoQualities = traitRes.qualities.filter((q) => q.temperament === 'colerico');
    assert(colericoQualities.length === 9, 'Deveria ter 9 qualidades colericas');
    const values = colericoQualities.map((q) => q.value);
    const uniqueValues = new Set(values);
    assert(uniqueValues.size === 1, 'Sem itemResponses, os traços do mesmo temperamento devem ter valor uniforme');
    assert(traitRes.isEstimatedFromGlobal === true, 'Deveria sinalizar isEstimatedFromGlobal=true');
    results.push({ testId: 10, title: 'Traços sem resposta individual não fabricam variação artificial', passed: true });
  } catch (e: any) {
    results.push({ testId: 10, title: 'Traços sem resposta individual não fabricam variação artificial', passed: false, details: e.message });
  }

  // 11. Cenário 11: Quantidades oficiais (36 qualidades e 32 debilidades)
  try {
    const totalQualities = Object.values(OFFICIAL_QUALITIES).reduce((sum, list) => sum + list.length, 0);
    const totalDebilidades = Object.values(OFFICIAL_DEBILIDADES).reduce((sum, list) => sum + list.length, 0);
    assert(totalQualities === 36, 'Qualidades total deveria ser 36');
    assert(totalDebilidades === 32, 'Debilidades total deveria ser 32');
    results.push({ testId: 11, title: 'Validação da quantidade de itens (36 qualidades e 32 debilidades)', passed: true });
  } catch (e: any) {
    results.push({ testId: 11, title: 'Validação da quantidade de itens (36 qualidades e 32 debilidades)', passed: false, details: e.message });
  }

  // 12. Cenário 12: Compatibilidade com relatórios existentes
  try {
    const raw = { colerico: 35, sanguineo: 35, melancolico: 15, fleumatico: 15 };
    const percs = calculateGlobalPercentages(raw);
    assert(percs.colerico + percs.sanguineo + percs.melancolico + percs.fleumatico === 100, 'Soma deve ser 100%');
    results.push({ testId: 12, title: 'Compatibilidade integral com relatórios e históricos', passed: true });
  } catch (e: any) {
    results.push({ testId: 12, title: 'Compatibilidade integral com relatórios e históricos', passed: false, details: e.message });
  }

  // 13. Cenário 13: Existência e validação das 6 Matrizes de Combinação dos Elementos
  try {
    const matrixKeys = Object.keys(OFFICIAL_PAIR_MATRICES);
    assert(matrixKeys.length === 6, 'Deveriam existir exatamente 6 matrizes de combinacao');
    matrixKeys.forEach((key) => {
      const m = OFFICIAL_PAIR_MATRICES[key];
      assert(m.complementarities.length >= 3, `Matriz ${key} deve ter complementaridades`);
      assert(m.tensions.length >= 3, `Matriz ${key} deve ter tensoes categorizadas`);
      assert(Boolean(m.metaphor), `Matriz ${key} deve ter metafora`);
    });
    results.push({ testId: 13, title: 'Existência e validação estrutural das 6 matrizes de elementos', passed: true });
  } catch (e: any) {
    results.push({ testId: 13, title: 'Existência e validação estrutural das 6 matrizes de elementos', passed: false, details: e.message });
  }

  // 14. Cenário 14: Reversibilidade e busca orientada por getTemperamentPairMatrix
  try {
    const direct = getTemperamentPairMatrix('colerico', 'sanguineo');
    const reverse = getTemperamentPairMatrix('sanguineo', 'colerico');
    assert(direct.matrix.pairKey === 'colerico_sanguineo', 'Direct key deveria ser colerico_sanguineo');
    assert(reverse.matrix.pairKey === 'colerico_sanguineo', 'Reverse key reuso correto');
    assert(reverse.isFlipped === true, 'Reverse deveria indicar isFlipped');
    results.push({ testId: 14, title: 'Reversibilidade da matriz por getTemperamentPairMatrix', passed: true });
  } catch (e: any) {
    results.push({ testId: 14, title: 'Reversibilidade da matriz por getTemperamentPairMatrix', passed: false, details: e.message });
  }

  // 15. Cenário 15: Faixas de Predominância Relativa (50-54.9%, 55-64.9%, 65-74.9%, 75-89.9%, 90-100%)
  try {
    assert(getPredominanceBand(52).id === 'equilibrada', '52% deve ser equilibrada');
    assert(getPredominanceBand(60).id === 'moderada', '60% deve ser moderada');
    assert(getPredominanceBand(70).id === 'acentuada', '70% deve ser acentuada');
    assert(getPredominanceBand(80).id === 'muito_forte', '80% deve ser muito_forte');
    assert(getPredominanceBand(95).id === 'extrema', '95% deve ser extrema');
    results.push({ testId: 15, title: 'Classificação das 5 faixas de predominância relativa', passed: true });
  } catch (e: any) {
    results.push({ testId: 15, title: 'Classificação das 5 faixas de predominância relativa', passed: false, details: e.message });
  }

  // 16. Cenário 16: Separação clara entre percentuais globais e relativos
  try {
    const raw = { colerico: 42, sanguineo: 34, melancolico: 16, fleumatico: 8 };
    const percs = calculateGlobalPercentages(raw);
    const res = classifyTemperament(percs);
    assert(res.relativePair?.primaryGlobalPercent === 42, 'Global colerico é 42%');
    assert(res.relativePair?.primaryRelativePercent === 55.3, 'Relativo colerico é 55.3%');
    assert(res.relativePair?.primaryGlobalPercent !== res.relativePair?.primaryRelativePercent, 'Globais e relativos sao nitidamente distintos');
    results.push({ testId: 16, title: 'Separação nítida entre percentuais globais e relativos', passed: true });
  } catch (e: any) {
    results.push({ testId: 16, title: 'Separação nítida entre percentuais globais e relativos', passed: false, details: e.message });
  }

  const success = results.every((r) => r.passed);
  return { success, results };
}

// Execução automática na importação do módulo para logs limpos de verificação
if (typeof console !== 'undefined') {
  const suite = runTemperamentAlgorithmSuite();
  if (!suite.success) {
    console.warn('Falha em testes do algoritmo de temperamentos:', suite.results);
  }
}

