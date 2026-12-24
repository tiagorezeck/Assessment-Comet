// ============================================================================
// DIAGNÓSTICO DE ESTRESSE E ADAPTAÇÃO - TALENTO 3D / COMET DISC
// ============================================================================

import { Scores } from '../types/disc';
import { crossesEnergyLine, DISC_BAND_LIMITS, DISC_ENERGY_LINE, DISC_TRAIT_DELTA_THRESHOLD } from './discScale';

export interface TraitInfo {
  key: string;
  nomePt: string;
  descricao: string;
  formula?: string;
  fatorA?: keyof Scores;
  fatorB?: keyof Scores;
  areaId?: 'relacional' | 'emocional' | 'motivacional' | 'racional';
  areaNome?: string;
  areaDescricao?: string;
}

// Metadados dos 12 traços psicométricos
export const METADADOS_TRACOS: Record<string, TraitInfo> = {
  Independencia: {
    key: 'Independencia',
    nomePt: 'Independência',
    descricao: 'Capacidade de agir com autonomia sem depender de normas rígidas.',
    formula: 'D / C',
    fatorA: 'D',
    fatorB: 'C',
    areaId: 'motivacional',
    areaNome: 'MOTIVACIONAL',
    areaDescricao: 'O que me impulsiona e sustenta minha iniciativa.',
  },
  Entusiasmo: {
    key: 'Entusiasmo',
    nomePt: 'Entusiasmo',
    descricao: 'Intensidade e paixão ao comunicar ideias e energizar o ambiente.',
    formula: 'I / S',
    fatorA: 'I',
    fatorB: 'S',
    areaId: 'emocional',
    areaNome: 'EMOCIONAL',
    areaDescricao: 'Como administro minhas emoções e minha disposição.',
  },
  Amistoso: {
    key: 'Amistoso',
    nomePt: 'Amabilidade / Sociabilidade',
    descricao: 'Postura calorosa, acessível e voltada a construir relacionamentos.',
    formula: 'I / D',
    fatorA: 'I',
    fatorB: 'D',
    areaId: 'relacional',
    areaNome: 'RELACIONAL',
    areaDescricao: 'Como me relaciono e me conecto com as pessoas.',
  },
  Cooperativismo: {
    key: 'Cooperativismo',
    nomePt: 'Cooperativismo',
    descricao: 'Disposição para apoiar processos colaborativos e equipe.',
    formula: 'C / D',
    fatorA: 'C',
    fatorB: 'D',
    areaId: 'relacional',
    areaNome: 'RELACIONAL',
    areaDescricao: 'Como me relaciono e me conecto com as pessoas.',
  },
  Exactitud: {
    key: 'Exactitud',
    nomePt: 'Exatidão & Rigor',
    descricao: 'Atenção minuciosa a normas, precisão e qualidade técnica.',
    formula: 'C / I',
    fatorA: 'C',
    fatorB: 'I',
    areaId: 'racional',
    areaNome: 'RACIONAL',
    areaDescricao: 'Como analiso, organizo e transformo decisões em ações.',
  },
  Automotivacion: {
    key: 'Automotivacion',
    nomePt: 'Automotivação',
    descricao: 'Iniciativa própria e impulso enérgico para gerar resultados.',
    formula: 'D / S',
    fatorA: 'D',
    fatorB: 'S',
    areaId: 'motivacional',
    areaNome: 'MOTIVACIONAL',
    areaDescricao: 'O que me impulsiona e sustenta minha iniciativa.',
  },
  Auto_Confianza: {
    key: 'Auto_Confianza',
    nomePt: 'Autoconfiança',
    descricao: 'Segurança expressiva e crença na própria capacidade.',
    formula: 'I / C',
    fatorA: 'I',
    fatorB: 'C',
    areaId: 'emocional',
    areaNome: 'EMOCIONAL',
    areaDescricao: 'Como administro minhas emoções e minha disposição.',
  },
  Sensitividad: {
    key: 'Sensitividad',
    nomePt: 'Sensibilidade Interpessoal',
    descricao: 'Percepção de sutilezas no ambiente e empatia com a equipe.',
    formula: 'C / S',
    fatorA: 'C',
    fatorB: 'S',
    areaId: 'relacional',
    areaNome: 'RELACIONAL',
    areaDescricao: 'Como me relaciono e me conecto com as pessoas.',
  },
  Pensador_Objetivo: {
    key: 'Pensador_Objetivo',
    nomePt: 'Pensamento Objetivo',
    descricao: 'Avaliação de cenários com neutralidade e foco em fatos.',
    formula: 'S / I',
    fatorA: 'S',
    fatorB: 'I',
    areaId: 'racional',
    areaNome: 'RACIONAL',
    areaDescricao: 'Como analiso, organizo e transformo decisões em ações.',
  },
  Persistencia: {
    key: 'Persistencia',
    nomePt: 'Persistência & Tenacidade',
    descricao: 'Determinação e resiliência para manter o rumo em tarefas longas.',
    formula: 'S / C',
    fatorA: 'S',
    fatorB: 'C',
    areaId: 'motivacional',
    areaNome: 'MOTIVACIONAL',
    areaDescricao: 'O que me impulsiona e sustenta minha iniciativa.',
  },
  Paciencia: {
    key: 'Paciencia',
    nomePt: 'Paciência & Serenidade',
    descricao: 'Tolerância a ritmos lentos e habilidade de lidar com pressões.',
    formula: 'S / D',
    fatorA: 'S',
    fatorB: 'D',
    areaId: 'emocional',
    areaNome: 'EMOCIONAL',
    areaDescricao: 'Como administro minhas emoções e minha disposição.',
  },
  Eficiencia: {
    key: 'Eficiencia',
    nomePt: 'Eficiência Executiva',
    descricao: 'Foco pragmático em concluir objetivos com velocidade e objetividade.',
    formula: 'D / I',
    fatorA: 'D',
    fatorB: 'I',
    areaId: 'racional',
    areaNome: 'RACIONAL',
    areaDescricao: 'Como analiso, organizo e transformo decisões em ações.',
  },
};

export const ORDEM_TRACOS = Object.keys(METADADOS_TRACOS);

export interface DetalheTraçoEstresse {
  key: string;
  nomePt: string;
  descricao: string;
  formula: string;
  u: number;      // Valor Natural (0 a 100)
  m: number;      // Valor Adaptado (0 a 100)
  delta: number;  // m - u
  tipo: 'positivo' | 'negativo' | 'estavel';
  esforcoScore: number;
  naturezaEsforco: 'estiramento' | 'inibicao' | 'conforto';
  rotuloEsforco: string;
  cruzouLinha50?: boolean;
}

export interface DiagnosticoEstresseResult {
  indice: number;                          // Média absoluta dos deltas (pontos)
  nivelClass: 'baixo' | 'moderado' | 'alto';
  nivelTexto: string;                      // Texto explicativo do nível de tensão
  tendencia: 'positiva' | 'negativa' | 'equilibrada';
  tendenciaTexto: string;                  // Interpretação da tendência
  rasgoMaxKey: string;                     // Chave do traço com maior pressão
  rasgoMaxNome: string;                    // Nome formatado em PT-BR
  deltaMax: number;                        // Variação do traço com maior pressão
  rasgoMaxDetalhe?: DetalheTraçoEstresse;
  sumPos: number;
  sumNeg: number;
  detalhes: Record<string, DetalheTraçoEstresse>;
  listaOrdenadaPorPressao: DetalheTraçoEstresse[];
  listaOrdenadaPorEsforco: DetalheTraçoEstresse[];
  baixoEsforcoGeral: boolean;
  top3Naturais: Array<{
    key: string;
    nome: string;
    descricao: string;
    formula?: string;
    u: number;
    m: number;
    delta: number;
    tipo: 'positivo' | 'negativo' | 'estavel';
  }>;
}

/**
 * Normaliza chave de traço para aceitar variantes (com ou sem underline)
 */
function normalizeKey(k: string): string {
  if (k === 'Auto Confianza') return 'Auto_Confianza';
  if (k === 'Pensador Objetivo') return 'Pensador_Objetivo';
  return k;
}

/**
 * Função Principal de Diagnóstico de Estresse e Adaptação
 * @param traitsU Objeto com os 12 traços calculados no Perfil Natural { Independencia: 50, ... }
 * @param traitsM Objeto com os 12 traços calculados no Perfil Adaptado { Independencia: 54, ... }
 */
export function calcularDiagnosticoEstresse(
  traitsU: Record<string, number>,
  traitsM: Record<string, number>
): DiagnosticoEstresseResult {
  const detalhes: Record<string, DetalheTraçoEstresse> = {};
  let sumAbs = 0;
  let sumPos = 0;
  let sumNeg = 0;

  // Mapa seguro normalizado
  const uNormMap: Record<string, number> = {};
  const mNormMap: Record<string, number> = {};
  Object.entries(traitsU).forEach(([k, v]) => {
    uNormMap[normalizeKey(k)] = v;
  });
  Object.entries(traitsM).forEach(([k, v]) => {
    mNormMap[normalizeKey(k)] = v;
  });

  ORDEM_TRACOS.forEach((key) => {
    const meta = METADADOS_TRACOS[key];
    const u = uNormMap[key] ?? 50;
    const m = mNormMap[key] ?? 50;
    const delta = m - u;

    let tipo: 'positivo' | 'negativo' | 'estavel' = 'estavel';
    if (delta > DISC_TRAIT_DELTA_THRESHOLD) tipo = 'positivo';
    else if (delta < -DISC_TRAIT_DELTA_THRESHOLD) tipo = 'negativo';

    // ── CÁLCULO PSICOMÉTRICO REAL: CRUZAMENTO DA LINHA DE ENERGIA 50 ──
    // Na metodologia clássica (TTI / Thomas PPA), o maior gasto energético ocorre quando
    // um fator/traço cruza a linha central 50 (Natural de um lado e Adaptado do outro).
    const cruzouLinha50 = crossesEnergyLine(u, m);
    let esforcoScore = 0;
    let naturezaEsforco: 'estiramento' | 'inibicao' | 'conforto' = 'conforto';
    let rotuloEsforco = 'Zona de Conforto';

    if (delta > 0) {
      if (u <= DISC_BAND_LIMITS.BAIXO_MAX || cruzouLinha50) {
        const gapNatural = Math.max(0, DISC_ENERGY_LINE - u);
        esforcoScore = delta * 1.6 + gapNatural * 0.9 + (cruzouLinha50 ? 12 : 0);
        naturezaEsforco = 'estiramento';
        rotuloEsforco = cruzouLinha50
          ? 'Estiramento Ativo (cruza a linha 50)'
          : 'Estiramento Ativo (demanda não-espontânea)';
      } else {
        esforcoScore = delta * 0.25;
        naturezaEsforco = 'conforto';
        rotuloEsforco = 'Fluidez & Expressão Natural';
      }
    } else if (delta < -DISC_TRAIT_DELTA_THRESHOLD) {
      if (u >= DISC_BAND_LIMITS.ALTO_MIN || cruzouLinha50) {
        const excesso = Math.max(0, u - DISC_ENERGY_LINE);
        esforcoScore = Math.abs(delta) * 1.3 + excesso * 0.7 + (cruzouLinha50 ? 10 : 0);
        naturezaEsforco = 'inibicao';
        rotuloEsforco = cruzouLinha50
          ? 'Inibição & Autocontenção (cruza a linha 50)'
          : 'Inibição & Autocontenção';
      } else {
        esforcoScore = Math.abs(delta) * 0.2;
        naturezaEsforco = 'conforto';
        rotuloEsforco = 'Adequação sem Tensão';
      }
    }

    detalhes[key] = {
      key,
      nomePt: meta?.nomePt || key,
      descricao: meta?.descricao || '',
      formula: meta?.formula || '',
      u,
      m,
      delta,
      tipo,
      esforcoScore: Math.round(esforcoScore),
      naturezaEsforco,
      rotuloEsforco,
      cruzouLinha50,
    };

    sumAbs += Math.abs(delta);

    if (delta > 0) sumPos += delta;
    else if (delta < 0) sumNeg += Math.abs(delta);
  });

  // 1. Índice Médio de Tensão
  const indice = Math.round(sumAbs / ORDEM_TRACOS.length);

  let nivelClass: 'baixo' | 'moderado' | 'alto' = 'baixo';
  let nivelTexto = '';
  if (indice <= 8) {
    nivelClass = 'baixo';
    nivelTexto = 'Baixa tensão: o ambiente está bem alinhado ao seu jeito natural e pede pouco esforço de adaptação.';
  } else if (indice <= 18) {
    nivelClass = 'moderado';
    nivelTexto = 'Tensão moderada: há um esforço de adaptação que funciona bem no dia a dia, desde que você respeite seus limites.';
  } else {
    nivelClass = 'alto';
    nivelTexto = 'Alta tensão: o momento está exigindo bastante ajuste além do seu padrão natural, o que pede atenção ao cansaço.';
  }

  // 2. Tendência de Adaptação
  let tendencia: 'positiva' | 'negativa' | 'equilibrada' = 'equilibrada';
  let tendenciaTexto = '';

  if (sumPos > sumNeg + 5) {
    tendencia = 'positiva';
    tendenciaTexto = 'Expansiva (+): você está precisando ir além do que faz naturalmente e se esforçar mais para entregar o que o papel pede.';
  } else if (sumNeg > sumPos + 5) {
    tendencia = 'negativa';
    tendenciaTexto = 'Contida (−): você está precisando segurar impulsos ou desacelerar traços naturais para se ajustar às regras e ao ritmo do ambiente.';
  } else {
    tendencia = 'equilibrada';
    tendenciaTexto = 'Equilibrada: os ajustes entre o seu perfil natural e as exigências atuais se compensam bem ao longo da rotina.';
  }

  // 3. Ordenação por Esforço Real e por Delta
  const ordenadoPorEsforco = Object.values(detalhes).sort(
    (a, b) => b.esforcoScore - a.esforcoScore || Math.abs(b.delta) - Math.abs(a.delta)
  );

  const ordenadoPorDelta = Object.values(detalhes).sort(
    (a, b) => Math.abs(b.delta) - Math.abs(a.delta)
  );

  const topTraço = ordenadoPorEsforco[0] || ordenadoPorDelta[0];
  const rasgoMaxKey = topTraço ? topTraço.key : 'Exactitud';
  const deltaMax = topTraço ? topTraço.delta : 0;
  const rasgoMaxNome = topTraço ? topTraço.nomePt : (METADADOS_TRACOS[rasgoMaxKey]?.nomePt || rasgoMaxKey);

  const baixoEsforcoGeral = indice <= 5 && (ordenadoPorEsforco[0]?.esforcoScore || 0) < 6;

  // 4. Os 3 Traços mais Fortes no Natural e como estão no cargo
  const top3Naturais = Object.values(detalhes)
    .sort((a, b) => b.u - a.u)
    .slice(0, 3)
    .map((item) => ({
      key: item.key,
      nome: item.nomePt,
      descricao: item.descricao,
      formula: item.formula,
      u: item.u,
      m: item.m,
      delta: item.delta,
      tipo: item.tipo,
    }));

  return {
    indice,
    nivelClass,
    nivelTexto,
    tendencia,
    tendenciaTexto,
    rasgoMaxKey,
    rasgoMaxNome,
    deltaMax,
    rasgoMaxDetalhe: topTraço,
    sumPos,
    sumNeg,
    detalhes,
    listaOrdenadaPorPressao: ordenadoPorDelta,
    listaOrdenadaPorEsforco: ordenadoPorEsforco,
    baixoEsforcoGeral,
    top3Naturais,
  };
}

/**
 * Converte diretamente as pontuações DISC dos perfis Natural e Adaptado
 * calculando os 12 traços com a fórmula psicométrica fidedigna do teste.
 */
export function calcularDiagnosticoEstresseFromDisc(
  naturalScores: Scores,
  adaptedScores: Scores
): DiagnosticoEstresseResult {
  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
  const diff = (a: number, b: number) => clamp(50 + (a - b) / 2);

  const traitsU: Record<string, number> = {};
  const traitsM: Record<string, number> = {};

  ORDEM_TRACOS.forEach((key) => {
    const meta = METADADOS_TRACOS[key];
    if (meta && meta.fatorA && meta.fatorB) {
      traitsU[key] = diff(naturalScores[meta.fatorA] ?? 50, naturalScores[meta.fatorB] ?? 50);
      traitsM[key] = diff(adaptedScores[meta.fatorA] ?? 50, adaptedScores[meta.fatorB] ?? 50);
    } else {
      traitsU[key] = 50;
      traitsM[key] = 50;
    }
  });

  return calcularDiagnosticoEstresse(traitsU, traitsM);
}
