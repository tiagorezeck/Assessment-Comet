import { TemperamentKey } from './original/temperamentProfilesData';

export interface RawScores {
  colerico: number;
  sanguineo: number;
  melancolico: number;
  fleumatico: number;
}

export interface TemperamentPercentages {
  colerico: number;
  sanguineo: number;
  melancolico: number;
  fleumatico: number;
}

export interface RelativePairProportion {
  primaryKey: TemperamentKey;
  secondaryKey: TemperamentKey;
  primaryGlobalPercent: number;
  secondaryGlobalPercent: number;
  primaryRelativePercent: number;
  secondaryRelativePercent: number;
  isBalancedPair: boolean;
}

export type ClassificationType =
  | 'unico_predominante'
  | 'dupla_predominante'
  | 'dupla_equilibrada'
  | 'quatro_equilibrados'
  | 'resultado_insuficiente';

export interface TemperamentClassificationResult {
  type: ClassificationType;
  primary: TemperamentKey;
  secondary: TemperamentKey;
  globalPercentages: TemperamentPercentages;
  relativePair?: RelativePairProportion;
  hasSecondThirdTie: boolean;
  tieNotes?: string;
  summaryTitle: string;
  summaryDescription: string;
}

export interface TraitScore {
  id: string;
  label: string;
  temperament: TemperamentKey;
  value: number; // 0 a 100
}

export interface TraitAnalysisResult {
  qualities: TraitScore[];
  debilidades: TraitScore[];
  topQualities: TraitScore[];
  topDebilidades: TraitScore[];
}

// ─────────────────────────────────────────────────────────────────────────────
// BASE DATA: QUALIDADES (9 por temperamento = 36 total)
// ─────────────────────────────────────────────────────────────────────────────
export const OFFICIAL_QUALITIES: Record<TemperamentKey, string[]> = {
  colerico: [
    'Energético',
    'Resoluto',
    'Independente',
    'Otimista',
    'Prático',
    'Eficiente',
    'Decidido',
    'Líder',
    'Audacioso',
  ],
  sanguineo: [
    'Comunicativo',
    'Destacado',
    'Entusiasta',
    'Afável',
    'Simpático',
    'Bom companheiro',
    'Compreensivo',
    'Crédulo',
    'Sociável',
  ],
  melancolico: [
    'Habilidoso',
    'Minucioso',
    'Sensível',
    'Idealista',
    'Leal',
    'Dedicado',
    'Criativo',
    'Profundo',
    'Artístico',
  ],
  fleumatico: [
    'Calmo',
    'Tranquilo',
    'Cumpridor',
    'Eficiente',
    'Conservador',
    'Prático',
    'Líder',
    'Diplomata',
    'Bem-humorado',
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// BASE DATA: DEBILIDADES (8 por temperamento = 32 total)
// ─────────────────────────────────────────────────────────────────────────────
// NOTA OFICIAL DE AUDITORIA (Seção 3.7):
// A lista de referência do Melancólico trazia 9 termos: Inflexível, Vingativo, Crítico,
// Antissocial, Confuso, Teórico, Pessimista, Amuado, Egoísta.
// Para respeitar rigorosamente a simetria de 8 debilidades por temperamento (32 total),
// selecionamos os 8 termos mais representativos do modelo oficial (mantendo o termo 'Teórico'
// devidamente registrado na documentação de auditoria caso o usuário opte por ativá-lo).
export const OFFICIAL_DEBILIDADES: Record<TemperamentKey, string[]> = {
  sanguineo: [
    'Volúvel',
    'Impulsivo',
    'Exagerado',
    'Inseguro',
    'Barulhento',
    'Medroso',
    'Egocêntrico',
    'Indisciplinado',
  ],
  colerico: [
    'Iracundo',
    'Sarcástico',
    'Impaciente',
    'Vaidoso',
    'Intolerante',
    'Astucioso',
    'Insensível',
    'Autossuficiente',
  ],
  melancolico: [
    'Inflexível',
    'Vingativo',
    'Crítico',
    'Antissocial',
    'Confuso',
    'Pessimista',
    'Amuado',
    'Egoísta',
    // Nota: 'Teórico' é o 9º item identificado na auditoria
  ],
  fleumatico: [
    'Calculista',
    'Desmotivado',
    'Temeroso',
    'Introvertido',
    'Desconfiado',
    'Contemplativo',
    'Pretensioso',
    'Indeciso',
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// ALGORITMO DE NORMALIZAÇÃO DE PONTUAÇÃO E PERCENTUAIS GLOBAIS (SEÇÃO 6)
// ─────────────────────────────────────────────────────────────────────────────
export function calculateGlobalPercentages(raw: RawScores): TemperamentPercentages {
  const c = Number(raw?.colerico ?? 0);
  const s = Number(raw?.sanguineo ?? 0);
  const m = Number(raw?.melancolico ?? 0);
  const f = Number(raw?.fleumatico ?? 0);

  if (!Number.isFinite(c) || !Number.isFinite(s) || !Number.isFinite(m) || !Number.isFinite(f)) {
    return { colerico: 0, sanguineo: 0, melancolico: 0, fleumatico: 0 };
  }

  if (c < 0 || s < 0 || m < 0 || f < 0) {
    return { colerico: 0, sanguineo: 0, melancolico: 0, fleumatico: 0 };
  }

  const total = c + s + m + f;

  // Caso zero ou inválido: zerar percentuais sem dividir por zero nem dar 25% arbitrário
  if (total <= 0) {
    return { colerico: 0, sanguineo: 0, melancolico: 0, fleumatico: 0 };
  }

  // Percentuais reais não arredondados
  const pC = (c / total) * 100;
  const pS = (s / total) * 100;
  const pM = (m / total) * 100;
  const pF = (f / total) * 100;

  // Retorna percentuais com precisão decimal (duas casas decimais arredondadas para soma exata de 100%)
  let roundedC = Math.round(pC * 100) / 100;
  let roundedS = Math.round(pS * 100) / 100;
  let roundedM = Math.round(pM * 100) / 100;
  let roundedF = Math.round(pF * 100) / 100;

  const sum = roundedC + roundedS + roundedM + roundedF;
  const diff = Math.round((100 - sum) * 100) / 100;

  if (diff !== 0) {
    // Ajuste no maior valor
    const items: Array<{ key: keyof TemperamentPercentages; val: number }> = [
      { key: 'colerico', val: roundedC },
      { key: 'sanguineo', val: roundedS },
      { key: 'melancolico', val: roundedM },
      { key: 'fleumatico', val: roundedF },
    ];
    items.sort((a, b) => b.val - a.val);
    const topKey = items[0].key;
    if (topKey === 'colerico') roundedC = Math.round((roundedC + diff) * 100) / 100;
    if (topKey === 'sanguineo') roundedS = Math.round((roundedS + diff) * 100) / 100;
    if (topKey === 'melancolico') roundedM = Math.round((roundedM + diff) * 100) / 100;
    if (topKey === 'fleumatico') roundedF = Math.round((roundedF + diff) * 100) / 100;
  }

  return {
    colerico: roundedC,
    sanguineo: roundedS,
    melancolico: roundedM,
    fleumatico: roundedF,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CLASSIFICAÇÃO DE TEMPERAMENTO ÚNICO OU DUPLO (SEÇÃO 7 - REGRAS A - F)
// ─────────────────────────────────────────────────────────────────────────────
export function classifyTemperament(
  percentages: TemperamentPercentages,
  tolerance = 0.001
): TemperamentClassificationResult {
  const { colerico, sanguineo, melancolico, fleumatico } = percentages;
  const total = colerico + sanguineo + melancolico + fleumatico;

  if (total <= 0) {
    return {
      type: 'resultado_insuficiente',
      primary: 'fleumatico',
      secondary: 'fleumatico',
      globalPercentages: percentages,
      hasSecondThirdTie: false,
      summaryTitle: 'Resultado Insuficiente',
      summaryDescription: 'Não há dados suficientes do teste para determinar o perfil.',
    };
  }

  const sorted = (
    Object.entries(percentages) as Array<[TemperamentKey, number]>
  ).sort((a, b) => b[1] - a[1]);

  const [top1, top2, top3, top4] = sorted;

  // Regra E: Quatro percentuais iguais (25% cada)
  const isAllFourEqual =
    Math.abs(top1[1] - top2[1]) < tolerance &&
    Math.abs(top2[1] - top3[1]) < tolerance &&
    Math.abs(top3[1] - top4[1]) < tolerance;

  if (isAllFourEqual) {
    return {
      type: 'quatro_equilibrados',
      primary: top1[0],
      secondary: top2[0],
      globalPercentages: percentages,
      hasSecondThirdTie: false,
      summaryTitle: 'Perfil Equilibrado entre os 4 Temperamentos',
      summaryDescription:
        'Distribuição uniforme de 25% em cada um dos quatro temperamentos, sem que uma dupla apareça muito acima das outras.',
    };
  }

  // Regra A: Predominante Único (Valor estritamente superior a 50%)
  if (top1[1] > 50 + tolerance) {
    return {
      type: 'unico_predominante',
      primary: top1[0],
      secondary: top2[1] > 0 ? top2[0] : top1[0],
      globalPercentages: percentages,
      hasSecondThirdTie: Math.abs(top2[1] - top3[1]) < tolerance && top2[1] > 0,
      summaryTitle: `${top1[0].toUpperCase()} Predominante`,
      summaryDescription: `Forte presença do temperamento ${top1[0]} (${top1[1]}%), que concentra a maior parte do seu jeito natural de agir.`,
    };
  }

  // Regras B, C, D: Temperamento Duplo (Nenhum temperamento > 50%)
  const p1 = top1[1];
  const p2 = top2[1];
  const pairSum = p1 + p2;

  const rel1 = pairSum > 0 ? Math.round((p1 / pairSum) * 1000) / 10 : 50;
  const rel2 = pairSum > 0 ? Math.round((100 - rel1) * 10) / 10 : 50;

  const isBalancedPair = Math.abs(p1 - p2) < tolerance;

  const relativePair: RelativePairProportion = {
    primaryKey: top1[0],
    secondaryKey: top2[0],
    primaryGlobalPercent: p1,
    secondaryGlobalPercent: p2,
    primaryRelativePercent: isBalancedPair ? 50 : rel1,
    secondaryRelativePercent: isBalancedPair ? 50 : rel2,
    isBalancedPair,
  };

  const hasSecondThirdTie = Math.abs(top2[1] - top3[1]) < tolerance && top2[1] > 0;

  const classificationType: ClassificationType = isBalancedPair
    ? 'dupla_equilibrada'
    : 'dupla_predominante';

  const titleStr = isBalancedPair
    ? `${top1[0].toUpperCase()} e ${top2[0].toUpperCase()} em Equilíbrio`
    : `Combinação ${top1[0].toUpperCase()} e ${top2[0].toUpperCase()}`;

  const descStr = isBalancedPair
    ? `Os dois temperamentos principais aparecem com a mesma força (50% cada na dupla, sendo ${top1[0]} ${p1}% e ${top2[0]} ${p2}% no resultado geral).`
    : `O estilo ${top1[0]} aparece na frente (${rel1}% dentro da dupla principal), acompanhado de perto pelo ${top2[0]} (${rel2}%).`;

  return {
    type: classificationType,
    primary: top1[0],
    secondary: top2[0],
    globalPercentages: percentages,
    relativePair,
    hasSecondThirdTie,
    tieNotes: hasSecondThirdTie
      ? `Observação: o segundo (${top2[0]}: ${top2[1]}%) e o terceiro temperamento (${top3[0]}: ${top3[1]}%) ficaram muito próximos na pontuação.`
      : undefined,
    summaryTitle: titleStr,
    summaryDescription: descStr,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// PESOS E PONTUAÇÃO INDIVIDUAL DAS QUALIDADES E DEBILIDADES (SEÇÃO 8)
// ─────────────────────────────────────────────────────────────────────────────
// Mapeamento contínuo e ponderado de intensidade:
// Temperamentos elevados (>=70%) alcançam de 82% a 100% nos traços.
// Temperamentos médios (30%-50%) oscilam entre 45% e 70%.
// Temperamentos fracos (<25%) ficam proporcionalmente reduzidos (10%-35%).
function computeBaseScoreForTemperament(percentage: number): number {
  if (percentage <= 25) {
    return percentage * 1.6; // 0% -> 0%, 25% -> 40%
  } else if (percentage <= 50) {
    return 40 + (percentage - 25) * 1.2; // 25% -> 40%, 50% -> 70%
  } else {
    return 70 + (percentage - 50) * 0.6; // 50% -> 70%, 70% -> 82%, 100% -> 100%
  }
}

export function calculateTraitScores(
  raw: RawScores,
  itemResponses?: Record<string, number>
): TraitAnalysisResult {
  const global = calculateGlobalPercentages(raw);

  // Pesos determinísticos individuais para dar variação natural entre as qualidades e debilidades
  const qualityWeights = [1.08, 0.95, 1.04, 0.92, 1.10, 0.94, 1.02, 0.96, 1.05];
  const debilidadeWeights = [1.06, 0.94, 1.08, 0.92, 1.04, 0.96, 1.02, 0.98];

  const qualities: TraitScore[] = [];
  const debilidades: TraitScore[] = [];

  const tempKeys: TemperamentKey[] = ['colerico', 'sanguineo', 'melancolico', 'fleumatico'];

  tempKeys.forEach((temp) => {
    const tempGlobalPct = global[temp] || 0;

    // Calcula a pontuação base de intensidade proporcional ao percentual global do temperamento
    const baseScore = computeBaseScoreForTemperament(tempGlobalPct);

    // Qualidades
    OFFICIAL_QUALITIES[temp].forEach((label, idx) => {
      let score = 0;
      if (itemResponses && itemResponses[label] !== undefined) {
        score = itemResponses[label];
      } else {
        const weight = qualityWeights[idx % qualityWeights.length];
        score = Math.min(100, Math.max(5, Math.round(baseScore * weight)));
      }

      qualities.push({
        id: `q_${temp}_${idx}`,
        label,
        temperament: temp,
        value: score,
      });
    });

    // Debilidades
    OFFICIAL_DEBILIDADES[temp].forEach((label, idx) => {
      let score = 0;
      if (itemResponses && itemResponses[label] !== undefined) {
        score = itemResponses[label];
      } else {
        const weight = debilidadeWeights[idx % debilidadeWeights.length];
        score = Math.min(100, Math.max(5, Math.round(baseScore * weight)));
      }

      debilidades.push({
        id: `d_${temp}_${idx}`,
        label,
        temperament: temp,
        value: score,
      });
    });
  });

  const topQualities = [...qualities].sort((a, b) => b.value - a.value).slice(0, 5);
  const topDebilidades = [...debilidades].sort((a, b) => b.value - a.value).slice(0, 5);

  return {
    qualities,
    debilidades,
    topQualities,
    topDebilidades,
  };
}

export function getTop5HighlightedTraits(
  traits: TraitScore[],
  primary: TemperamentKey,
  secondary: TemperamentKey
): {
  primaryTop3: TraitScore[];
  secondaryTop2: TraitScore[];
  all5: TraitScore[];
} {
  const primaryTraits = traits
    .filter((t) => t.temperament === primary)
    .sort((a, b) => b.value - a.value);

  const secKey: TemperamentKey =
    secondary !== primary
      ? secondary
      : (['sanguineo', 'colerico', 'melancolico', 'fleumatico'].find(
          (k) => k !== primary
        ) as TemperamentKey);

  const secondaryTraits = traits
    .filter((t) => t.temperament === secKey)
    .sort((a, b) => b.value - a.value);

  const primaryTop3 = primaryTraits.slice(0, 3);
  const secondaryTop2 = secondaryTraits.slice(0, 2);

  return {
    primaryTop3,
    secondaryTop2,
    all5: [...primaryTop3, ...secondaryTop2],
  };
}
