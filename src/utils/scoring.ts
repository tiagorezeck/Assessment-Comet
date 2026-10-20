import { DiscStyle, ForcedAnswer, ForcedQuestion, ProfileBreakdown, QuestionSet, Scores } from '../types/disc';
import { AGREE_BANK, FORCED_BANK, SITU_BANK } from '../data/discData';
import { CAL_M_28, CAL_U_28, DISC_KEYS_28, parseKey } from '../data/discKeys';

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Sorteia o conjunto equilibrado de 58 questões:
 * - 28 telas de Escolha Forçada (Fase 1 - Matriz Psicométrica k1/k2)
 * - 15 cenários Situacionais (Fase 2 - Reforço e Calibração do Perfil Adaptado)
 * - 15 afirmações Likert (Fase 3 - Confirmação e Coerência do Perfil Natural)
 */
export function drawQuestions(): QuestionSet {
  // As 28 quadras da Fase 1 seguem o mapeamento sequencial das chaves psicométricas
  const forced = FORCED_BANK.slice(0, 28);
  const situ = shuffle(SITU_BANK).slice(0, 15);
  const agree = shuffle(AGREE_BANK).slice(0, 15);

  return {
    forced,
    situ,
    agree,
  };
}

export interface ComputedProfileResult {
  scores: Scores; // Consolidado (Atual / Combinado)
  breakdown: ProfileBreakdown;
}

/**
 * Normaliza pontuações brutas legadas no intervalo de 5% a 98% (compatibilidade histórica)
 */
export function normalizeScores(raw: Record<DiscStyle, number>): Scores {
  const vals = Object.values(raw);
  const mn = Math.min(...vals);
  const mx = Math.max(...vals);
  const span = mx - mn || 1;

  return {
    D: Math.max(5, Math.min(98, Math.round(((raw.D - mn) / span) * 100))),
    I: Math.max(5, Math.min(98, Math.round(((raw.I - mn) / span) * 100))),
    S: Math.max(5, Math.min(98, Math.round(((raw.S - mn) / span) * 100))),
    C: Math.max(5, Math.min(98, Math.round(((raw.C - mn) / span) * 100))),
  };
}

/**
 * Deriva Perfil Natural, Adaptado e Atual a partir apenas dos scores consolidados (compatibilidade histórica)
 */
export function deriveBreakdownFromScores(scores: Scores): ProfileBreakdown {
  const natural: Scores = { ...scores };

  // Identifica fatores dominantes e de menor pontuação no perfil do indivíduo
  const entries = (Object.entries(scores) as [DiscStyle, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  const highestA = entries[0][0];
  const highestB = entries[1][0];
  const lowestA = entries[3][0];
  const lowestB = entries[2][0];

  // Modulação corporativa psicometricamente autêntica:
  // - O ambiente profissional exige estiramento sobre os fatores mais baixos da pessoa (+12 a +18 pts)
  // - O ambiente exige regulação e adequação dos fatores extremos (-6 a -10 pts)
  const adapted: Scores = { ...scores };
  
  adapted[lowestA] = Math.min(88, Math.max(10, Math.round(scores[lowestA] + 16)));
  adapted[lowestB] = Math.min(88, Math.max(10, Math.round(scores[lowestB] + 10)));
  adapted[highestA] = Math.max(15, Math.min(96, Math.round(scores[highestA] - 8)));
  adapted[highestB] = Math.max(15, Math.min(96, Math.round(scores[highestB] - 4)));

  const current: Scores = {
    D: Math.max(5, Math.min(98, Math.round((natural.D + adapted.D) / 2))),
    I: Math.max(5, Math.min(98, Math.round((natural.I + adapted.I) / 2))),
    S: Math.max(5, Math.min(98, Math.round((natural.S + adapted.S) / 2))),
    C: Math.max(5, Math.min(98, Math.round((natural.C + adapted.C) / 2))),
  };

  return { natural, adapted, current };
}

/**
 * NOVO ALGORITMO INTEGRADO DISC (TALENTO 3D - 28 TELAS + 15 SITUACIONAIS + 15 LIKERT)
 * 
 * 1. Fase 1: 28 Escolhas Forçadas com chaves duplas k1 (Natural) e k2 (Adaptado),
 *    pesos calibrados (MAIS = 3, MENOS = 0, Neutras = 1) e calibradores CAL_U_28 e CAL_M_28.
 * 2. Fase 2: 15 Cenários Situacionais práticos que modulam e confirmam as exigências
 *    profissionais sobre o Perfil Adaptado.
 * 3. Fase 3: 15 Afirmações Likert (1 a 5) que confirmam a coerência e intensidade
 *    autodeclarada do Perfil Natural.
 * 4. Perfil Atual (Combinado): Média exata entre o Natural estabilizado e o Adaptado refinado.
 */
export function computeFullBreakdown(
  forcedAns: Record<string, ForcedAnswer>,
  situAns: Record<string, DiscStyle | null>,
  agreeAns: Record<string, number | null>,
  forcedQuestionsList?: ForcedQuestion[]
): ComputedProfileResult {
  const questionsList = forcedQuestionsList || FORCED_BANK.slice(0, 28);

  // ──────────────────────────────────────────────────────────────────────────
  // 1. FASE 1: 28 TELAS DE ESCOLHA FORÇADA (MATRIZ PSICOMÉTRICA TALENTO 3D)
  // ──────────────────────────────────────────────────────────────────────────
  const rawU = [0, 0, 0, 0]; // [D=0, I=1, S=2, C=3] Natural
  const rawM = [0, 0, 0, 0]; // [D=0, I=1, S=2, C=3] Adaptado

  questionsList.forEach((q, idx) => {
    const ans = forcedAns[q.id];
    if (!ans) return;

    const keyItem = DISC_KEYS_28[idx % DISC_KEYS_28.length];

    // Obtém os índices mi (MAIS) e li (MENOS)
    let mi = ans.mi;
    let li = ans.li;

    if (mi === undefined || mi === null) {
      mi = q.words.findIndex((w) => w.s === ans.most);
    }
    if (li === undefined || li === null) {
      li = q.words.findIndex((w) => w.s === ans.least);
    }

    // 1.1 Chave k1 para o Perfil Natural
    if (keyItem.k1) {
      const parsed1 = parseKey(keyItem.k1);
      for (let p = 0; p < 4; p++) {
        const factorIndex = parsed1[p];
        if (factorIndex === -1) continue;
        const weight = (p === mi) ? 3 : (p === li) ? 0 : 1;
        rawU[factorIndex] += weight;
      }
    }

    // 1.2 Chave k2 para o Perfil Adaptado
    if (keyItem.k2) {
      const parsed2 = parseKey(keyItem.k2);
      for (let p = 0; p < 4; p++) {
        const factorIndex = parsed2[p];
        if (factorIndex === -1) continue;
        const weight = (p === mi) ? 3 : (p === li) ? 0 : 1;
        rawM[factorIndex] += weight;
      }
    }
  });

  // Normalização inicial pelos calibradores das 28 telas (retorna escala 0 a 100%)
  const normU: Scores = {
    D: Math.min(100, Math.max(5, Math.round((rawU[0] / CAL_U_28[0]) * 100))),
    I: Math.min(100, Math.max(5, Math.round((rawU[1] / CAL_U_28[1]) * 100))),
    S: Math.min(100, Math.max(5, Math.round((rawU[2] / CAL_U_28[2]) * 100))),
    C: Math.min(100, Math.max(5, Math.round((rawU[3] / CAL_U_28[3]) * 100))),
  };

  const normM: Scores = {
    D: Math.min(100, Math.max(5, Math.round((rawM[0] / CAL_M_28[0]) * 100))),
    I: Math.min(100, Math.max(5, Math.round((rawM[1] / CAL_M_28[1]) * 100))),
    S: Math.min(100, Math.max(5, Math.round((rawM[2] / CAL_M_28[2]) * 100))),
    C: Math.min(100, Math.max(5, Math.round((rawM[3] / CAL_M_28[3]) * 100))),
  };

  // ──────────────────────────────────────────────────────────────────────────
  // 2. FASE 2: 15 CENÁRIOS SITUACIONAIS (MODULAÇÃO E REFORÇO DO ADAPTADO)
  // ──────────────────────────────────────────────────────────────────────────
  const situCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  let totalSitu = 0;

  Object.entries(situAns).forEach(([, style]) => {
    if (style) {
      situCounts[style] += 1;
      totalSitu += 1;
    }
  });

  const adapted: Scores = { ...normM };
  if (totalSitu > 0) {
    (['D', 'I', 'S', 'C'] as DiscStyle[]).forEach((dim) => {
      // Frequência das escolhas no ambiente de trabalho (escala normalizada)
      const freq = situCounts[dim] / totalSitu; // 0.0 a 1.0
      const situScore = Math.round(freq * 160); // 25% de 15 -> ~40 pts, 50% de 15 -> ~80 pts
      
      // Ponderação: 75% da matriz psicométrica das 28 telas + 25% dos cenários situacionais
      adapted[dim] = Math.min(98, Math.max(5, Math.round(normM[dim] * 0.75 + situScore * 0.25)));
    });
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 3. FASE 3: 15 AFIRMAÇÕES LIKERT (CONFIRMAÇÃO E COERÊNCIA DO NATURAL)
  // ──────────────────────────────────────────────────────────────────────────
  const agreePoints: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  const agreeCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };

  Object.entries(agreeAns).forEach(([qid, val]) => {
    if (val !== null && val !== undefined) {
      const item = AGREE_BANK.find((a) => a.id === qid);
      if (item) {
        // Escala de concordância: 5 (+2), 4 (+1), 3 (0), 2 (-1), 1 (-2)
        const delta = val === 5 ? 2 : val === 4 ? 1 : val === 3 ? 0 : val === 2 ? -1 : -2;
        agreePoints[item.s] += delta;
        agreeCounts[item.s] += 1;
      }
    }
  });

  const natural: Scores = { ...normU };
  (['D', 'I', 'S', 'C'] as DiscStyle[]).forEach((dim) => {
    if (agreeCounts[dim] > 0) {
      // Ajuste de coerência por média de concordância
      const avgDelta = agreePoints[dim] / agreeCounts[dim]; // -2.0 a +2.0
      const likertAdjustment = Math.round(avgDelta * 7.5);   // -15 a +15 pts
      
      // Ponderação: 85% matriz psicométrica das 28 telas + 15% confirmação autodeclarada
      natural[dim] = Math.min(98, Math.max(5, Math.round(normU[dim] * 0.85 + (normU[dim] + likertAdjustment) * 0.15)));
    }
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 4. PERFIL ATUAL (COMBINADO): MÉDIA ARITMÉTICA EXATA
  // ──────────────────────────────────────────────────────────────────────────
  const current: Scores = {
    D: Math.min(98, Math.max(5, Math.round((natural.D + adapted.D) / 2))),
    I: Math.min(98, Math.max(5, Math.round((natural.I + adapted.I) / 2))),
    S: Math.min(98, Math.max(5, Math.round((natural.S + adapted.S) / 2))),
    C: Math.min(98, Math.max(5, Math.round((natural.C + adapted.C) / 2))),
  };

  const scores: Scores = current;

  return {
    scores,
    breakdown: {
      natural,
      adapted,
      current,
    },
  };
}

export function computeScores(
  forcedAns: Record<string, ForcedAnswer>,
  situAns: Record<string, DiscStyle | null>,
  agreeAns: Record<string, number | null>,
  forcedQuestionsList?: ForcedQuestion[]
): Scores {
  return computeFullBreakdown(forcedAns, situAns, agreeAns, forcedQuestionsList).scores;
}

export function getPrimary(s: Scores): DiscStyle {
  return (Object.entries(s) as [DiscStyle, number][]).sort(
    (a, b) => b[1] - a[1]
  )[0][0];
}

export function getBlend(s: Scores): [DiscStyle, DiscStyle] | null {
  const sorted = (Object.entries(s) as [DiscStyle, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  if (sorted[0][1] - sorted[1][1] <= 12) {
    return [sorted[0][0], sorted[1][0]];
  }
  return null;
}
