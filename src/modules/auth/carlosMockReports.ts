import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle, ForcedAnswer } from '../../types/disc';
import { FORCED_ADAPTED_BANK, FORCED_NATURAL_BANK } from '../../data/discBanks';
import { computeFullBreakdown, getBlend, getPrimary } from '../../utils/scoring';
import { getDefaultStrengthsResult } from '../strengths/strengthsScoring';
import {
  SCARF_QUESTIONS,
  ScarfDomain,
  calculateScarfScores,
  rankScarf,
} from '../scarf/scarfData';
import { QUESTIONS_30 } from '../tki/data/questions30';
import { calculateTKIAssessment } from '../tki/engine/tkiScoringEngine';
import {
  KolbDimension,
  VarkModality,
  gardnerQuestions,
  kolbQuestions,
  varkQuestions,
} from '../sei/data/quizData';
import {
  calculateGardnerScores,
  calculateKolbScores,
  calculateVarkScores,
  determineGardnerResult,
  determineKolbResult,
  determineVarkResult,
} from '../sei/lib/scoring';
import { RAW_QUESTIONS, calculateTestResults } from '../bigfive/data/bigfiveData';
import { calculateAssessmentReport as calculateYsqReport } from '../ysq/utils/scoring';
import { PRESETS_TESTE, calcularDiagnostico } from '../apego/data/assessmentData';
import { SD3_QUESTIONS } from '../triade/data/sd3Questions';
import {
  analyzeTriadPattern,
  calculateCorrectedAnswers,
  calculateDimensionScores as calculateSd3Dimensions,
} from '../triade/services/sd3Scoring';
import { generateFullReport as generateSd3Report } from '../triade/services/sd3Interpreter';
import { PERFIL_MENTAL_QUESTIONS } from '../mentalidade/data/perfilMentalQuestions';
import { calculateAssessmentScores as calculateMentalidadeScores } from '../mentalidade/utils/perfilMentalScoring';
import { DimensionKey as MentalDimensionKey } from '../mentalidade/types/perfilMental';
import { INTEGRATED_QUESTIONS } from '../mindset_top/data/questionnaires';
import { calculateAssessmentResults as calculateMindsetResults } from '../mindset_top/utils/scoring';
import {
  AnchorLetter,
  QUESTIONS as ANCORAS_QUESTIONS,
  SAMPLE_PROFILES,
} from '../ancoras/data';
import {
  DEFAULT_BLOCKS,
  TestAnswers as RiasecTestAnswers,
  calculateRiasecResult,
} from '../ancoras/riasecData';
import { CABIN_ITEMS, CABIN_SCALES } from '../ancoras/cabinData';
import { QUESTIONS as IE_QUESTIONS } from '../ie/data/questions';
import { LikertValue as IeLikertValue } from '../ie/types/assessment';
import { calculateDimensionScores as calculateIeDimensions } from '../ie/utils/scoring';
import { generateInitialPDI } from '../ie/utils/insights';
import { DERS36_ITEMS } from '../ders/data/dersData';
import { calculateDERS36 } from '../ders/utils/scoring';
import { createDemoUnifiedReport } from '../lideranca';
import {
  MAAS_ATTENTIONAL_QUESTIONS,
  SELF_REGULATION_QUESTIONS,
  calculateMaasAttentionalResult,
  calculateSelfRegulationResult,
} from '../maas_autorregulacao';
import { calculateUnifiedCometReport } from '../peap/utils/unified_scoring';
import { ASQUserAnswer } from '../peap/types/pcq_asq';
import { PERMA_QUESTIONS } from '../perma/data/questions';
import {
  calculateOfficialPermaScores,
  normalizeScoresRecord,
} from '../perma/utils/scoring';
import {
  ChromaticOptionValue,
  TYPIX_DISCOVERY_QUESTIONS,
  scoreTypixDiscovery,
} from '../temperamentos/typixDiscoveryData';
import { TCI_QUESTIONS } from '../tci/data/tciQuestions';
import {
  buildTciPsychometricAnalysis,
  calculateTciScores,
  matchClosestArchetype,
} from '../tci/utils/scoring';
import { QuestionResponse as KtsQuestionResponse } from '../kts/types/kts';
import { calculateKtsResult } from '../kts/utils/scoring';
import { SITUATIONS } from '../reacao/data/situations';
import { REFLECTION_QUESTIONS } from '../reacao/data/reflectionQuestions';
import { calculateAssessmentReport as calculateReacaoReport } from '../reacao/engine/scoringEngine';
import { ReflectionAnswer, SituationResponse } from '../reacao/types/reacao';
import { ENNEAGRAM_QUESTIONS, scoreEnneagram } from '../eneagrama/eneagramaData';
import {
  BLOCK_A_QUESTIONS,
  BLOCK_B_QUESTIONS,
  BLOCK_C_QUESTIONS,
} from '../origem_disc/data/questions';
import { extractDiscSnapshot } from '../origem_disc/utils/discIntegration';
import { processOrigemDisc } from '../origem_disc/utils/scoring';
import type { CustomGuardian, OrigemDiscAnswers } from '../origem_disc/types';
import { buildCarlosBonusTests } from '../bonus/data/bonusMockReports';
import { WHEEL_AREAS } from '../roda_vida_competencias/data/lifeWheelData';
import { COMPETENCE_QUESTIONS } from '../roda_vida_competencias/data/competenciesData';
import { computeRodaVidaCompetenciasResult } from '../roda_vida_competencias/scoring';

const CARLOS_META = {
  participantId: 'user_pessoal_carlos',
  participantName: 'Carlos Eduardo Silva',
  participantEmail: 'carlos.silva@email.com',
  role: 'Programador / Tech Lead',
};

function buildCarlosDiscAnswers() {
  /**
   * Respostas realistas simulando Carlos Eduardo Silva (Desenvolvedor em transição para Tech Lead):
   * - Etapa 1A (Natural · 24 quadras): Conforme / Influente (CI) — analítico, criterioso e comunicativo
   *   com quem confia, evitando confronto agressivo (D baixo).
   * - Etapa 1B (Adaptado · 24 quadras): Cobrança de liderança técnica eleva D acima da Linha 50 (+39 pts),
   *   mantém rigor técnico (C) e comprime sociabilidade espontânea (I) e ritmo calmo (S).
   * - Etapa 3 (Likert · 16 itens): Autopercepção coerente com o padrão real respondido.
   */
  const naturalPairs: ReadonlyArray<readonly [DiscStyle, DiscStyle]> = [
    ['C', 'D'], // nat1  - Analítico/preciso vs impositivo
    ['C', 'D'], // nat2
    ['I', 'D'], // nat3  - Comunicativo/espontâneo
    ['C', 'D'], // nat4
    ['S', 'D'], // nat5  - Calmo/estável com colegas
    ['C', 'D'], // nat6
    ['I', 'S'], // nat7  - Gosta de trocar ideias em equipe
    ['C', 'D'], // nat8
    ['I', 'D'], // nat9
    ['C', 'S'], // nat10
    ['S', 'D'], // nat11
    ['C', 'D'], // nat12
    ['I', 'D'], // nat13
    ['C', 'S'], // nat14
    ['I', 'D'], // nat15
    ['C', 'I'], // nat16 - Prioriza precisão técnica acima de conversa
    ['S', 'D'], // nat17
    ['C', 'D'], // nat18
    ['I', 'S'], // nat19
    ['D', 'S'], // nat20 - Pontualmente assertivo em prazos críticos
    ['I', 'C'], // nat21 - Boa didática/influência quando precisa alinhar
    ['C', 'S'], // nat22
    ['I', 'D'], // nat23
    ['S', 'I'], // nat24
  ];

  const adaptedPairs: ReadonlyArray<readonly [DiscStyle, DiscStyle]> = [
    ['D', 'S'], // adp1  - Ambiente cobra firmeza e decisão rápida
    ['C', 'S'], // adp2  - Mantém rigor técnico
    ['D', 'S'], // adp3
    ['D', 'I'], // adp4  - Menos espaço para improviso/conversa
    ['C', 'S'], // adp5
    ['D', 'S'], // adp6
    ['C', 'I'], // adp7
    ['D', 'S'], // adp8
    ['I', 'S'], // adp9  - Alinhamento com stakeholders
    ['C', 'D'], // adp10 - Garante qualidade antes da entrega
    ['D', 'S'], // adp11
    ['C', 'I'], // adp12
    ['D', 'S'], // adp13
    ['I', 'C'], // adp14 - Negociação rápida com produto
    ['C', 'S'], // adp15
    ['D', 'I'], // adp16
    ['C', 'S'], // adp17
    ['D', 'I'], // adp18
    ['I', 'D'], // adp19
    ['C', 'S'], // adp20
    ['D', 'I'], // adp21
    ['C', 'I'], // adp22
    ['I', 'S'], // adp23
    ['S', 'C'], // adp24 - Em algum momento precisa ceder ao consenso
  ];

  const agreeAns: Record<string, number> = {
    // D (ab1, ab5, ab9, ab13) — moderado (percebe esforço de liderança)
    ab1: 3, ab5: 3, ab9: 2, ab13: 3,
    // I (ab2, ab6, ab10, ab14) — moderado-alto
    ab2: 4, ab6: 3, ab10: 3, ab14: 3,
    // S (ab3, ab7, ab11, ab15) — baixo-moderado
    ab3: 3, ab7: 3, ab11: 2, ab15: 2,
    // C (ab4, ab8, ab12, ab16) — alto
    ab4: 4, ab8: 5, ab12: 4, ab16: 4,
  };

  const naturalAns: Record<string, ForcedAnswer> = {};
  FORCED_NATURAL_BANK.forEach((q, idx) => {
    const [most, least] = naturalPairs[idx] || ['C', 'D'];
    const mi = q.words.findIndex((w) => w.s === most);
    const li = q.words.findIndex((w) => w.s === least);
    naturalAns[q.id] = { most, least, mi: mi >= 0 ? mi : null, li: li >= 0 ? li : null };
  });

  const adaptedAns: Record<string, ForcedAnswer> = {};
  FORCED_ADAPTED_BANK.forEach((q, idx) => {
    const [most, least] = adaptedPairs[idx] || ['D', 'S'];
    const mi = q.words.findIndex((w) => w.s === most);
    const li = q.words.findIndex((w) => w.s === least);
    adaptedAns[q.id] = { most, least, mi: mi >= 0 ? mi : null, li: li >= 0 ? li : null };
  });

  return { naturalAns, adaptedAns, agreeAns };
}

function computeAncorasAveragesLocal(
  ratings: Record<number, number>,
  bonus: number[]
): Record<AnchorLetter, number> {
  const sums: Record<AnchorLetter, number> = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
    F: 0,
    G: 0,
    H: 0,
  };
  ANCORAS_QUESTIONS.forEach((q) => {
    const base = ratings[q.number] || 0;
    const extra = bonus.includes(q.number) ? 4 : 0;
    sums[q.anchor] += base + extra;
  });
  const averages = {} as Record<AnchorLetter, number>;
  (Object.keys(sums) as AnchorLetter[]).forEach((letter) => {
    averages[letter] = Number((sums[letter] / 5).toFixed(2));
  });
  return averages;
}

export function buildCarlosCompletedTests(): CompletedTestRecord[] {
  // 1. DISC Completo (simulação assertiva de 24 Natural + 24 Adaptado + 16 Coerência Likert)
  const { naturalAns: carlosNatAns, adaptedAns: carlosAdpAns, agreeAns: carlosAgreeAns } = buildCarlosDiscAnswers();
  const discFull = computeFullBreakdown(
    carlosNatAns,
    {},
    carlosAgreeAns,
    FORCED_NATURAL_BANK,
    carlosAdpAns,
    FORCED_ADAPTED_BANK
  );
  const CARLOS_DISC_SCORES = discFull.scores;
  const discBreakdown = discFull.breakdown;
  const discConsistency = discFull.consistency;
  const discRankOpts = { rawMost: discBreakdown.rawMost, natural: discBreakdown.natural };
  const discPrimary = getPrimary(CARLOS_DISC_SCORES, discRankOpts);
  const discBlends = getBlend(CARLOS_DISC_SCORES, discRankOpts);
  const discBlendKey = discBlends ? [discBlends[0], discBlends[1]].sort().join('') : null;
  const discStrengths = getDefaultStrengthsResult(CARLOS_DISC_SCORES);

  // 2. SCARF
  const scarfPreference: ScarfDomain[] = [
    'autonomia',
    'status',
    'justica',
    'relacionamento',
    'certeza',
  ];
  const scarfAnswers: Record<string, ScarfDomain> = {};
  SCARF_QUESTIONS.forEach((q, idx) => {
    const chosenDomain = scarfPreference[idx % 4 === 0 ? 1 : idx % 7 === 0 ? 2 : idx % 5 === 0 ? 3 : 0];
    const hasOpt = q.options.find((o) => o.domain === chosenDomain);
    scarfAnswers[String(idx + 1)] = hasOpt ? hasOpt.domain : chosenDomain;
  });
  const scarfScores = calculateScarfScores(scarfAnswers);
  const scarfRanking = rankScarf(scarfScores);

  // 3. TKI
  const tkiAnswers: Record<number, 'A' | 'B'> = {};
  const tkiPriority = ['collaborating', 'competing', 'compromising', 'accommodating', 'avoiding'];
  QUESTIONS_30.forEach((q) => {
    const rankA = tkiPriority.indexOf(q.options.A.mode);
    const rankB = tkiPriority.indexOf(q.options.B.mode);
    tkiAnswers[q.id] = rankA <= rankB ? 'A' : 'B';
  });
  const tkiResult = calculateTKIAssessment(tkiAnswers, {
    fullName: CARLOS_META.participantName,
    email: CARLOS_META.participantEmail,
    organizationOrRole: CARLOS_META.role,
    mode: 'local_anonymous',
  });

  // 4. SEI 360° (VARK + Kolb + Gardner)
  const varkSeq: VarkModality[] = ['V', 'K', 'V', 'K', 'R', 'V', 'K', 'A'];
  const varkAnswers: (VarkModality | null)[] = varkQuestions.map((_, i) => varkSeq[i % varkSeq.length]);
  const varkScores = calculateVarkScores(varkAnswers);
  const varkKey = determineVarkResult(varkScores);

  const kolbSeq: KolbDimension[] = ['AE', 'CE', 'AC', 'AE', 'CE', 'RO'];
  const kolbAnswers: (KolbDimension | null)[] = kolbQuestions.map((_, i) => kolbSeq[i % kolbSeq.length]);
  const kolbScores = calculateKolbScores(kolbAnswers);
  const kolbKey = determineKolbResult(kolbScores);

  const gardnerAnswers: (number | string | null)[] = gardnerQuestions.map((q) => {
    if ('options' in q) {
      const preferred =
        q.options.find((o) => o.tag === 'LOG' || o.tag === 'SPA' || o.tag === 'INTRA') ||
        q.options[0];
      return preferred.id;
    }
    const base =
      q.tag === 'LOG' || q.tag === 'SPA'
        ? 5
        : q.tag === 'INTRA' || q.tag === 'INTER'
        ? 4
        : 3;
    return q.isReversed ? 6 - base : base;
  });
  const gardnerScores = calculateGardnerScores(gardnerAnswers, gardnerQuestions);
  const gardnerKeys = determineGardnerResult(gardnerScores);

  // 5. Big Six (136 itens)
  const bigFiveAnswers: Record<string, number> = {};
  RAW_QUESTIONS.forEach((q, idx) => {
    let target = 3;
    if (q.domain === 'O') target = idx % 3 === 0 ? 4 : 5;
    else if (q.domain === 'E') target = idx % 4 === 0 ? 4 : 5;
    else if (q.domain === 'C') target = idx % 2 === 0 ? 4 : 4;
    else if (q.domain === 'A') target = idx % 3 === 0 ? 5 : 4;
    else if (q.domain === 'N') target = idx % 4 === 0 ? 3 : 2;
    else if (q.domain === 'H') target = idx % 3 === 0 ? 4 : 5;
    bigFiveAnswers[q.id] = q.keyed === 'plus' ? target : 6 - target;
  });
  const bigfiveResult = calculateTestResults(bigFiveAnswers, 'full');

  // 6. YSQ-S3 (90 itens)
  const ysqAnswers: Record<number, number> = {};
  for (let i = 1; i <= 90; i++) {
    const schemaIdx = (i - 1) % 18;
    // Padrões Inflexíveis (12) e Autossuficiência/Grandiosidade moderados; restante saudável
    if (schemaIdx === 12) ysqAnswers[i] = i % 2 === 0 ? 4 : 3;
    else if (schemaIdx === 10) ysqAnswers[i] = i % 2 === 0 ? 3 : 2;
    else ysqAnswers[i] = i % 5 === 0 ? 2 : 1;
  }
  const ysqResult = calculateYsqReport(
    {
      name: CARLOS_META.participantName,
      age: '32',
      gender: 'Masculino',
      profession: CARLOS_META.role,
      purpose: 'Autoconhecimento e Alta Performance',
      assessorName: 'Assessment COMET',
      completedAt: '10/10/2026',
    },
    ysqAnswers
  );

  // 7. Apego Adulto (36 itens)
  const apegoAnswers = { ...PRESETS_TESTE.seguro.answers };
  const apegoResult = {
    answers: apegoAnswers,
    diagnostico: calcularDiagnostico(apegoAnswers),
    completedAt: '2026-10-10T14:00:00Z',
  };

  // 8. SD3 — Short Dark Triad (27 itens)
  const sd3RawAnswers: Record<number, number> = {};
  SD3_QUESTIONS.forEach((q) => {
    let target = 2;
    if (q.dimension === 'narcissism') target = q.id % 2 === 0 ? 4 : 3;
    else if (q.dimension === 'machiavellianism') target = q.id % 3 === 0 ? 3 : 2;
    else target = q.id % 4 === 0 ? 2 : 1;
    sd3RawAnswers[q.id] = q.isReversed ? 6 - target : target;
  });
  const sd3Corrected = calculateCorrectedAnswers(sd3RawAnswers);
  const sd3Scores = calculateSd3Dimensions(sd3RawAnswers, sd3Corrected);
  const sd3Pattern = analyzeTriadPattern(sd3Scores);
  const triadeResult = generateSd3Report(
    CARLOS_META.participantName,
    sd3RawAnswers,
    sd3Corrected,
    sd3Scores,
    sd3Pattern,
    'Assessment COMET',
    CARLOS_META.role,
    'Perfil Pessoal'
  );

  // 9. Mapa do Perfil Mental (25 itens) + SEI 360° (75 itens)
  const mentalSeq: MentalDimensionKey[] = ['L', 'T', 'L', 'R', 'L', 'T', 'E', 'L', 'T', 'L'];
  const mentalAnswers: Record<number, MentalDimensionKey> = {};
  PERFIL_MENTAL_QUESTIONS.forEach((q, idx) => {
    mentalAnswers[q.id] = mentalSeq[idx % mentalSeq.length];
  });
  const mentalScores = calculateMentalidadeScores(mentalAnswers);
  const mentalSeiResult = {
    varkKey,
    varkScores,
    kolbKey,
    kolbScores,
    gardnerKeys,
    gardnerScores,
    timings: {
      varkSeconds: 210,
      kolbSeconds: 245,
      gardnerSeconds: 290,
      totalSeconds: 745,
    },
  };
  const mapaMentalResult = {
    id: 'pm_carlos_01',
    participant: {
      name: CARLOS_META.participantName,
      role: CARLOS_META.role,
      company: 'Perfil Pessoal',
      date: '2026-10-10T16:00:00Z',
    },
    answers: mentalAnswers,
    results: mentalScores,
    seiResult: mentalSeiResult,
    completedAt: '2026-10-10T16:00:00Z',
  };

  // 10. Mindset de Crescimento (40 itens)
  const mindsetAnswers: Record<string, number> = {};
  INTEGRATED_QUESTIONS.forEach((q, idx) => {
    mindsetAnswers[q.id] = idx % 4 === 0 ? 4 : 5;
  });
  const mindsetTopResult = calculateMindsetResults(mindsetAnswers);

  // 11. Sabotadores Internos (45 itens) + Bloco 2 Consciência Atencional (MAAS 15 itens)
  // Ordem dos 9 sabotadores: Crítico, Insistente, Prestativo, Hiper-realizador, Vítima, Hiper-racional, Hipervigilante, Inquieto, Controlador, Esquivo (9x5=45)
  const saboteurLevels = [3, 2, 2, 4, 1, 3, 2, 4, 3];
  const sabotadoresAnswers: number[] = Array.from({ length: 45 }, (_, idx) => {
    const sabIdx = Math.floor(idx / 5);
    const base = saboteurLevels[sabIdx] ?? 2;
    return idx % 2 === 0 ? base : Math.max(1, Math.min(5, base + (sabIdx % 2 === 0 ? 0 : -1)));
  });
  const maasAnswers: Record<string, number> = {};
  MAAS_ATTENTIONAL_QUESTIONS.forEach((q, idx) => {
    const positiveScore = idx % 3 === 0 ? 3 : 4;
    maasAnswers[q.id] = q.reversed ? 6 - positiveScore : positiveScore;
  });
  const carlosMaasResult = calculateMaasAttentionalResult(maasAnswers);

  // 11B. Competência em Liderança (13 Instrumentos Northouse)
  const carlosLiderancaResult = createDemoUnifiedReport();

  // 12. P³ — Âncoras de Carreira + CABIN (164) + RIASEC (12 blocos)
  const techSample = SAMPLE_PROFILES[0];
  const ancorasRatings: Record<number, number> = { ...techSample.ratings };
  const ancorasBonus: number[] = [...techSample.bonus];
  const ancorasAverages = computeAncorasAveragesLocal(ancorasRatings, ancorasBonus);
  const ancorasSorted = (Object.keys(ancorasAverages) as AnchorLetter[]).sort(
    (a, b) => ancorasAverages[b] - ancorasAverages[a]
  );

  const riasecAnswers: RiasecTestAnswers = {};
  DEFAULT_BLOCKS.forEach((block) => {
    const qI = block.questions.find((q) => q.letter === 'I');
    const qE = block.questions.find((q) => q.letter === 'E');
    const qA = block.questions.find((q) => q.letter === 'A');
    riasecAnswers[block.blockNumber] = {
      first: qI?.id || block.questions[0].id,
      second: qE?.id || block.questions[1].id,
      third: qA?.id || block.questions[2].id,
    };
  });
  const riasecCalculated = calculateRiasecResult(riasecAnswers);

  const cabinAnswers: Record<number, number> = {};
  const scaleDimMap = new Map(CABIN_SCALES.map((s) => [s.id, s.dimension]));
  CABIN_ITEMS.forEach((item) => {
    const dim = scaleDimMap.get(item.scaleId);
    if (dim === 'TECHNOLOGY') cabinAnswers[item.id] = 5;
    else if (dim === 'CREATIVE_EXPRESSION' || dim === 'INFLUENCE') cabinAnswers[item.id] = 4;
    else if (dim === 'PEOPLE') cabinAnswers[item.id] = 3;
    else cabinAnswers[item.id] = 2;
  });

  const ancorasResult = {
    ratings: ancorasRatings,
    bonus: ancorasBonus,
    averages: ancorasAverages,
    sortedLetters: ancorasSorted,
    dominant: ancorasSorted[0],
    secondary: ancorasSorted[1],
    riasecAnswers,
    cabinAnswers,
    riasecDone: true,
    cabinDone: true,
    ancorasDone: true,
    completedCount: 3,
    hollandCode: riasecCalculated.hollandCode,
    completedAt: '2026-10-11T09:00:00Z',
  };

  // 13. Inteligência Emocional (40 itens)
  const ieAnswers: Record<number, IeLikertValue> = {};
  IE_QUESTIONS.forEach((q, idx) => {
    let val: IeLikertValue = 4;
    if (q.dimensionId === 'automotivacao' || q.dimensionId === 'habilidades_sociais') {
      val = idx % 3 === 0 ? 4 : 5;
    } else if (q.dimensionId === 'autoconsciencia' || q.dimensionId === 'empatia') {
      val = idx % 2 === 0 ? 5 : 4;
    } else {
      val = idx % 3 === 0 ? 3 : 4;
    }
    ieAnswers[q.id] = val;
  });
  const ieScores = calculateIeDimensions(ieAnswers);
  const iePdi = generateInitialPDI(ieAnswers, ieScores);
  const ieResult = {
    id: 'ie_carlos_01',
    version: '1.0',
    participantName: CARLOS_META.participantName,
    participantRole: CARLOS_META.role,
    completedAt: '2026-10-12T16:20:00Z',
    answers: ieAnswers,
    scores: ieScores,
    pdiItems: iePdi,
  };

  // 14. DERS-36 (36 itens) + Bloco 2 Autorregulação Comportamental (20 itens)
  const dersRawAnswers: Record<number, number> = {};
  DERS36_ITEMS.forEach((item, idx) => {
    const healthyVal = idx % 3 === 0 ? 2 : 1;
    dersRawAnswers[item.id] = item.isReversed ? 6 - healthyVal : healthyVal;
  });
  const dersCalculated = calculateDERS36(
    dersRawAnswers,
    'Regulação Emocional Adaptativa',
    'Boa clareza emocional e acesso consistente a estratégias de regulação sob pressão.'
  );
  const autorregulacaoAnswers: Record<string, number> = {};
  SELF_REGULATION_QUESTIONS.forEach((q, idx) => {
    const positiveScore = idx % 4 === 0 ? 3 : idx % 2 === 0 ? 4 : 5;
    autorregulacaoAnswers[q.id] = q.reversed ? 6 - positiveScore : positiveScore;
  });
  const carlosAutorregulacaoResult = calculateSelfRegulationResult(autorregulacaoAnswers);
  const dersResult = {
    ...dersCalculated,
    participantName: CARLOS_META.participantName,
    completedAt: '2026-10-12T17:00:00Z',
    autorregulacaoAnswers,
    autorregulacaoResult: carlosAutorregulacaoResult,
  };

  // 15. PEAP — Mentalidade de Realização
  const pScaleAnswers: Record<number, number> = {};
  for (let i = 1; i <= 8; i++) {
    pScaleAnswers[i] = i === 4 ? 1 : i % 3 === 0 ? 4 : 5;
  }
  const elotAnswers: Record<number, number> = {};
  const optIds = new Set([11, 14, 16, 19, 25, 27]);
  const pesIds = new Set([10, 12, 13, 18, 20, 22, 24, 26, 28]);
  for (let i = 9; i <= 28; i++) {
    if (optIds.has(i)) elotAnswers[i] = i % 2 === 0 ? 5 : 4;
    else if (pesIds.has(i)) elotAnswers[i] = i % 3 === 0 ? 2 : 1;
    else elotAnswers[i] = 4;
  }
  const pcq24Answers: Record<number, number> = {};
  for (let i = 1; i <= 24; i++) {
    const isRev = i === 13 || i === 20 || i === 23;
    const highPos = i % 3 === 0 ? 5 : 6;
    pcq24Answers[i] = isRev ? 7 - highPos : highPos;
  }
  const asqAnswers: Record<number, ASQUserAnswer> = {};
  for (let i = 1; i <= 12; i++) {
    if (i <= 6) {
      asqAnswers[i] = { situationId: i, internality: 6, stability: 6, globality: 5 };
    } else {
      asqAnswers[i] = { situationId: i, internality: 3, stability: 2, globality: 2 };
    }
  }
  const peapResult = calculateUnifiedCometReport(
    {
      pScale: pScaleAnswers,
      elot: elotAnswers,
      pcq24: pcq24Answers,
      asq: asqAnswers,
    },
    {
      name: CARLOS_META.participantName,
      email: CARLOS_META.participantEmail,
      role: CARLOS_META.role,
      organization: 'Avaliação Individual',
      date: '2026-10-12T18:00:00Z',
    },
    'peap_carlos_01'
  );

  // 16. PERMA-Profiler + WHO-5 (28 itens)
  const permaAnswers: Record<string, number> = {};
  PERMA_QUESTIONS.forEach((q, idx) => {
    if (q.subscale === 'who5') permaAnswers[q.id] = 4;
    else if (q.subscale === 'neg') permaAnswers[q.id] = idx % 2 === 0 ? 2 : 3;
    else if (q.subscale === 'loneliness') permaAnswers[q.id] = 2;
    else if (q.subscale === 'eng' || q.subscale === 'acc' || q.subscale === 'pos') {
      permaAnswers[q.id] = idx % 2 === 0 ? 9 : 8;
    } else {
      permaAnswers[q.id] = 8;
    }
  });
  const permaScores = normalizeScoresRecord(calculateOfficialPermaScores(permaAnswers));
  const permaResult = {
    id: 'perma_carlos_01',
    version: 'perma-profiler-who5-28' as const,
    participantName: CARLOS_META.participantName,
    participantEmail: CARLOS_META.participantEmail,
    completedAt: '2026-10-14T11:45:00Z',
    answers: permaAnswers,
    scores: permaScores,
  };

  // 17. Temperamento + Typix Discovery (50 itens)
  const typixSeq: ChromaticOptionValue[] = ['yellow', 'red', 'yellow', 'blue', 'yellow', 'red', 'green'];
  const typixAnswers: Record<number, ChromaticOptionValue> = {};
  TYPIX_DISCOVERY_QUESTIONS.forEach((q, idx) => {
    const desired = typixSeq[idx % typixSeq.length];
    const matched = q.options.find((o) => o.value === desired) || q.options[0];
    typixAnswers[q.id] = matched.value;
  });
  const typixDiscoveryResult = scoreTypixDiscovery(typixAnswers);

  // 18. TCI — Temperamento e Caráter (28 itens)
  const tciAnswers: Record<number, number> = {};
  TCI_QUESTIONS.forEach((q) => {
    let target = 4;
    if (q.dimension === 'NS' || q.dimension === 'SD') target = 5;
    else if (q.dimension === 'HA') target = 2;
    else if (q.dimension === 'P' || q.dimension === 'C' || q.dimension === 'RD') target = 4;
    else target = 3;
    tciAnswers[q.id] = q.reverse ? 6 - target : target;
  });
  const tciScores = calculateTciScores(tciAnswers);
  const tciArchetype = matchClosestArchetype(tciScores);
  const tciAnalysis = buildTciPsychometricAnalysis(tciScores, tciArchetype);
  const tciResult = {
    id: 'tci_carlos_01',
    name: CARLOS_META.participantName,
    date: '13/10/2026',
    completedAt: '2026-10-13T10:00:00Z',
    scores: tciScores,
    archetype: tciArchetype.name,
    answers: tciAnswers,
    analysis: tciAnalysis,
  };

  // 19. KTS-II — Keirsey (70 itens -> ENTP / NT)
  const ktsResponses: Record<number, KtsQuestionResponse> = {};
  for (let id = 1; id <= 70; id++) {
    const col = ((id - 1) % 7) + 1;
    // col 1: E (A, scale 1/2), cols 2-3: N (B, scale 4/5), cols 4-5: T (A, scale 1/2), cols 6-7: P (B, scale 4/5)
    let choice: 'A' | 'B' = 'A';
    let scaleValue: 1 | 2 | 3 | 4 | 5 = 2;
    if (col === 1) {
      choice = 'A'; // E
      scaleValue = id % 2 === 0 ? 1 : 2;
    } else if (col === 2 || col === 3) {
      choice = 'B'; // N
      scaleValue = id % 2 === 0 ? 5 : 4;
    } else if (col === 4 || col === 5) {
      choice = 'A'; // T
      scaleValue = id % 2 === 0 ? 2 : 1;
    } else {
      choice = 'B'; // P
      scaleValue = id % 2 === 0 ? 5 : 4;
    }
    ktsResponses[id] = { questionId: id, choice, scaleValue };
  }
  const ktsResult = calculateKtsResult(ktsResponses, {
    name: CARLOS_META.participantName,
    email: CARLOS_META.participantEmail,
    occupation: CARLOS_META.role,
  });

  // 20. Reação à Frustração (31 situações + 6 reflexões)
  const preferredReacaoOrder = [
    'reorganizacao_solucao',
    'regulacao_antes_resposta',
    'flexibilidade_resposta',
    'confrontacao_reativa',
    'foco_obstaculo',
    'autodirecionamento_reacao',
    'externalizacao_responsabilidade',
    'retraimento_evitacao',
  ];
  const reacaoResponses: SituationResponse[] = SITUATIONS.map((sit, idx) => {
    const sortedAlts = [...sit.alternatives].sort(
      (a, b) =>
        preferredReacaoOrder.indexOf(a.primaryDimension) -
        preferredReacaoOrder.indexOf(b.primaryDimension)
    );
    const chosen = idx % 6 === 0 && sortedAlts[1] ? sortedAlts[1] : sortedAlts[0];
    return {
      situationId: sit.id,
      selectedAlternativeId: chosen.id,
      emotionalIntensity: idx % 3 === 0 ? 2 : 1,
      reactionFrequency: idx % 4 === 0 ? 2 : 1,
      answeredAt: '2026-10-13T12:00:00Z',
    };
  });
  const reacaoReflections: ReflectionAnswer[] = REFLECTION_QUESTIONS.map((rq, idx) => ({
    questionId: rq.id,
    questionText: rq.prompt,
    category: rq.category,
    selectedOption: rq.options[Math.min(2, rq.options.length - 1)],
    notes:
      idx === 5
        ? 'Manter clareza técnica e escuta ativa antes de responder sob pressão de entrega.'
        : undefined,
  }));
  const reacaoResult = calculateReacaoReport(
    reacaoResponses,
    reacaoReflections,
    CARLOS_META.participantName
  );

  // 21. Eneagrama (50 itens -> Tipo 7w8 / Entusiasta)
  const enneagramAnswers: Record<number, number> = {};
  ENNEAGRAM_QUESTIONS.forEach((q) => {
    if (q.type === 7) enneagramAnswers[q.id] = 6;
    else if (q.type === 8 || q.type === 3) enneagramAnswers[q.id] = 5;
    else if (q.type === 2 || q.type === 5) enneagramAnswers[q.id] = 4;
    else if (q.type === 9 || q.type === 1) enneagramAnswers[q.id] = 3;
    else enneagramAnswers[q.id] = 2;
  });
  const eneagramaResult = scoreEnneagram(enneagramAnswers);

  // 22. ORIGEM DISC (32 questões em 4 blocos, integrado em modo somente leitura ao rec_9 do DISC)
  const carlosDiscSeedRecord: CompletedTestRecord = {
    id: 'rec_9',
    testType: 'disc',
    testTitle: 'DISC — Perfil Comportamental (Demo Realista)',
    participantId: CARLOS_META.participantId,
    participantName: CARLOS_META.participantName,
    participantEmail: CARLOS_META.participantEmail,
    completedAt: '2026-12-22T14:40:00Z',
    scores: CARLOS_DISC_SCORES,
    breakdown: discBreakdown,
    primaryStyle: discPrimary,
    blendKey: discBlendKey,
    discConsistency,
    discCompletionStage: 'complete',
    discNaturalAnswers: carlosNatAns,
    discNaturalQuestions: FORCED_NATURAL_BANK,
    discAdaptedAnswers: carlosAdpAns,
    strengthsResult: discStrengths,
  };
  const origemDiscSnapshot = extractDiscSnapshot(carlosDiscSeedRecord);
  const origemCustomGuardians: CustomGuardian[] = [
    { id: 'cust_avo_helena', label: 'Dona Helena', relation: 'Avó materna' },
  ];
  const origemDiscAnswers: OrigemDiscAnswers = {
    blockA: Object.fromEntries(
      BLOCK_A_QUESTIONS.map((q, idx) => [
        q.id,
        {
          byFactor: {
            D: {
              primary: idx < 3 ? 'ambos' : idx < 9 ? 'pai' : 'nenhum',
              otherGuardianIds: [],
            },
            I: {
              primary: idx < 4 ? 'ambos' : idx < 10 ? 'mae' : 'nenhum',
              otherGuardianIds: idx % 3 === 0 ? ['cust_avo_helena'] : [],
            },
            S: {
              primary:
                idx === 11
                  ? 'nao_lembro'
                  : idx < 6
                  ? 'mae'
                  : idx < 8
                  ? 'pai'
                  : 'nenhum',
              otherGuardianIds: idx < 5 ? ['cust_avo_helena'] : [],
            },
            C: {
              primary: idx === 10 ? 'nao_lembro' : idx < 9 ? 'pai' : 'nenhum',
              otherGuardianIds: [],
            },
          },
        },
      ])
    ),
    blockB: Object.fromEntries(
      BLOCK_B_QUESTIONS.map((q, idx) => [
        q.id,
        idx === 7 ? 'nao_lembro' : idx < 4 ? 'I' : idx < 6 ? 'D' : 'S',
      ])
    ),
    blockC: Object.fromEntries(
      BLOCK_C_QUESTIONS.map((q, idx) => [
        q.id,
        idx < 4 ? 'I' : idx < 7 ? 'D' : 'C',
      ])
    ),
    blockD: {
      D01: {
        selectedOptionIds: ['d01_comunicacao', 'd01_iniciativa', 'd01_autonomia'],
        note: 'Observava minha mãe criar diálogo aberto com todos e meu pai tomar a frente para resolver problemas práticos.',
      },
      D02: {
        selectedOptionIds: ['d02_rigidez_critica'],
        note: 'Decidi conscientemente evitar cobrança rígida excessiva diante de imprevistos.',
      },
      D03: {
        selectedOptionIds: ['d03_entusiasmo', 'd03_coragem'],
        note: 'Incorporei a leveza nas relações e a disposição para assumir desafios.',
      },
      D04: {
        selectedOptionIds: ['d04_expressividade', 'd04_autonomia_decisao'],
        note: 'Construí um estilo próprio combinando diálogo aberto com autonomia prática.',
      },
    },
  };
  const origemDiscResult = processOrigemDisc({
    participantId: CARLOS_META.participantId,
    participantName: CARLOS_META.participantName,
    participantEmail: CARLOS_META.participantEmail,
    discSnapshot: origemDiscSnapshot,
    customGuardians: origemCustomGuardians,
    answers: origemDiscAnswers,
  });

  const carlosWheelByArea: Record<string, number[]> = {
    espiritualidade: [6, 6, 7, 7, 6],
    saudeFisica: [5, 4, 6, 5, 5],
    saudeEmocional: [7, 6, 7, 6, 7],
    desenvolvimento: [9, 9, 8, 8, 9],
    familia: [7, 8, 7, 6, 7],
    conjugal: [7, 7, 6, 7, 6],
    social: [9, 8, 9, 8, 8],
    carreira: [8, 9, 8, 8, 9],
    financas: [5, 4, 6, 5, 5],
    negocios: [8, 7, 6, 7, 8],
    lazer: [5, 4, 5, 4, 5],
    proposito: [8, 8, 9, 8, 8],
  };
  const carlosWheelAnswers: Record<string, number> = {};
  WHEEL_AREAS.forEach((area) => {
    const preset = carlosWheelByArea[area.key] || [7, 7, 7, 7, 7];
    area.questions.forEach((_, idx) => {
      carlosWheelAnswers[`${area.key}-${idx}`] = preset[idx] ?? 7;
    });
  });

  // Valores corrigidos desejados (1–5) por competência; itens invertidos são convertidos automaticamente para rawScore.
  const carlosCompTargetById: Record<number, [number, number, number]> = {
    1: [4, 4, 3], // Pensamento Analítico (Consistente)
    2: [4, 3, 4], // Tomada de Decisão (Consistente)
    3: [5, 5, 4], // Criatividade e Inovação (Destaque)
    4: [2, 3, 2], // Planejamento e Organização (Em Desenvolvimento)
    5: [4, 4, 4], // Comunicação Assertiva (Consistente)
    6: [3, 2, 2], // Inteligência Emocional e Conflitos (Em Desenvolvimento)
    7: [4, 4, 4], // Empatia (Consistente)
    8: [5, 4, 5], // Colaboração e Vínculos (Destaque)
    9: [3, 3, 2], // Liderança e Desenvolvimento (Em Desenvolvimento)
    10: [4, 4, 4], // Adaptabilidade (Consistente)
    11: [5, 4, 5], // Proatividade e Iniciativa (Destaque)
    12: [5, 5, 4], // Aprendizagem Contínua (Destaque)
  };
  const carlosCompetenceAnswers: Record<number, number> = {};
  COMPETENCE_QUESTIONS.forEach((q) => {
    const pos = (q.id - 1) % 3;
    const desired = carlosCompTargetById[q.competenceId]?.[pos] ?? 3;
    carlosCompetenceAnswers[q.id] = q.isInverted ? 6 - desired : desired;
  });

  const rodaVidaCompetenciasResult = {
    ...computeRodaVidaCompetenciasResult(carlosWheelAnswers, carlosCompetenceAnswers),
    completedAt: '2026-10-13T15:00:00Z',
  };

  return [
    {
      id: 'rec_9',
      testType: 'disc',
      testTitle: 'DISC — Perfil Comportamental (Demo Realista)',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-12-22T14:40:00Z',
      scores: CARLOS_DISC_SCORES,
      breakdown: discBreakdown,
      primaryStyle: discPrimary,
      blendKey: discBlendKey,
      discConsistency,
      discCompletionStage: 'complete',
      discNaturalAnswers: carlosNatAns,
      discNaturalQuestions: FORCED_NATURAL_BANK,
      discAdaptedAnswers: carlosAdpAns,
      strengthsResult: discStrengths,
    },
    {
      id: 'rec_carlos_temperamento',
      testType: 'temperamento',
      testTitle: '4 Temperamentos — Perfil dos Temperamentos',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-09T11:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: 'sanguineo-colerico',
      typixDiscoveryResult,
    },
    {
      id: 'rec_carlos_scarf',
      testType: 'scarf',
      testTitle: 'SCARF — Motivadores Sociais',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-18T14:15:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'D',
      blendKey: `Fator ${scarfRanking[0].toUpperCase()}`,
      scarfResult: {
        id: 'scarf_carlos_01',
        name: CARLOS_META.participantName,
        email: CARLOS_META.participantEmail,
        created_at: '2026-10-18T14:15:00Z',
        answers: scarfAnswers,
        scores: scarfScores,
        ranking: scarfRanking,
      },
    },
    {
      id: 'rec_carlos_perma',
      testType: 'perma',
      testTitle: 'PERMA — Bem-Estar e Florescimento',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-14T11:45:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `PERMA ${permaScores.overall}`,
      permaResult,
    },
    {
      id: 'rec_carlos_tki',
      testType: 'tki',
      testTitle: 'TKI — Gestão de Conflitos',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T10:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `Estilo ${tkiResult.dominantMode.toUpperCase()}`,
      tkiResult,
    },
    {
      id: 'rec_carlos_competencia_lideranca',
      testType: 'competencia_lideranca',
      testTitle: 'Liderança — Perfil de Competências',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T11:00:00Z',
      scores: {
        D: carlosLiderancaResult.macroAreas.find((m) => m.key === 'estilo_situacao')?.percentage ?? 78,
        I: carlosLiderancaResult.macroAreas.find((m) => m.key === 'relacoes_lmx')?.percentage ?? 82,
        S: carlosLiderancaResult.macroAreas.find((m) => m.key === 'servico_adaptacao')?.percentage ?? 76,
        C: carlosLiderancaResult.macroAreas.find((m) => m.key === 'conceito_habilidades')?.percentage ?? 74,
      },
      primaryStyle: 'I',
      blendKey: `${carlosLiderancaResult.profileBadge.code} · 3/3 Etapas`,
      liderancaResult: carlosLiderancaResult,
    },
    {
      id: 'rec_carlos_bigfive',
      testType: 'bigfive',
      testTitle: 'BIG SIX — Traços de Personalidade',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T12:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: 'Big Six (OCEAN-H)',
      bigfiveResult,
    },
    {
      id: 'rec_carlos_ysq',
      testType: 'ysq',
      testTitle: 'YSQ-S3 — Crenças e Padrões Emocionais',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T13:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: 'YSQ-S3',
      ysqResult,
    },
    {
      id: 'rec_carlos_apego',
      testType: 'apego',
      testTitle: 'Origem e Apego Adulto — Vínculos e Padrões Afetivos',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T14:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: 'Apego Seguro',
      apegoResult,
    },
    {
      id: 'rec_carlos_triade',
      testType: 'triade',
      testTitle: 'SD3 — Tríade Obscura da Personalidade',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T15:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: 'SD3 Mapeado',
      triadeResult,
    },
    {
      id: 'rec_carlos_mapamental',
      testType: 'mapamental',
      testTitle: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T16:00:00Z',
      scores: {
        D: mentalScores.percentages.T || 0,
        I: mentalScores.percentages.L || 0,
        S: mentalScores.percentages.R || 0,
        C: mentalScores.percentages.E || 0,
      },
      primaryStyle: 'I',
      blendKey: `${mentalScores.ranking.map((r) => r.dimension).join('')} · ${varkKey}`,
      mapaMentalResult,
      seiResult: mentalSeiResult,
    },
    {
      id: 'rec_carlos_mindset',
      testType: 'mindset_top',
      testTitle: 'Mindset de Crescimento — Mentalidade de Desenvolvimento',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T17:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `Crescimento ${mindsetTopResult.growthIndex}%`,
      mindsetTopResult,
    },
    {
      id: 'rec_carlos_sabotadores',
      testType: 'sabotadores',
      testTitle: 'MAAS Sabotadores — Padrões Mentais e Autoconsciência',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-10T18:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `Sabotadores + Presença ${carlosMaasResult.mean.toFixed(1)}/5`,
      sabotadoresResult: {
        answers: sabotadoresAnswers,
        maasAnswers,
        maasResult: carlosMaasResult,
        completedAt: '2026-10-10T18:00:00Z',
      },
      maasResult: carlosMaasResult,
    },
    {
      id: 'rec_carlos_ancoras',
      testType: 'ancoras',
      testTitle: 'P³ — Perfil Profissional e Potencial de Carreira',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-11T09:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `P³ ${riasecCalculated.hollandCode}`,
      ancorasResult,
    },
    {
      id: 'rec_carlos_ie',
      testType: 'ie',
      testTitle: 'IE — Inteligência Emocional',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-12T16:20:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: 'IE Consolidado',
      ieResult,
    },
    {
      id: 'rec_carlos_ders',
      testType: 'ders',
      testTitle: 'Autorregulação DERS-36 — Regulação Emocional e Autocontrole',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-12T17:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `${dersCalculated.totalScore36}/180 · AR ${carlosAutorregulacaoResult.overallMean.toFixed(1)}/5`,
      dersResult,
      autorregulacaoResult: carlosAutorregulacaoResult,
    },
    {
      id: 'rec_carlos_peap',
      testType: 'peap',
      testTitle: 'PEAP — Mentalidade de Realização Pessoal',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-12T18:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `PEAP ${peapResult.unifiedAnalysis.globalMindsetIndex}%`,
      peapResult,
    },
    {
      id: 'rec_carlos_tci',
      testType: 'tci',
      testTitle: 'TCI — Temperamento e Caráter',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-13T10:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: tciArchetype.name,
      tciResult,
    },
    {
      id: 'rec_carlos_kts',
      testType: 'kts',
      testTitle: 'KTS-II — Tipos Psicológicos e Temperamentais',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-13T11:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `${ktsResult.typeCode} · ${ktsResult.temperamentId}`,
      ktsResult,
    },
    {
      id: 'rec_carlos_reacao',
      testType: 'reacao',
      testTitle: 'Frustração — Padrões de Reação à Frustração',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-13T12:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: reacaoResult.predominantConstructive.name,
      reacaoResult,
    },
    {
      id: 'rec_carlos_eneagrama',
      testType: 'eneagrama',
      testTitle: 'Eneagrama — Personalidade e Autoconhecimento',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-13T13:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `Tipo ${eneagramaResult.wingCode}`,
      eneagramaResult,
    },
    {
      id: 'rec_carlos_origem_disc',
      testType: 'origem_disc',
      testTitle: 'ORIGEM DISC — Influências Familiares na Formação do Perfil',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: '2026-10-13T14:00:00Z',
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: origemDiscSnapshot.blendKey,
      origemDiscResult,
    },
    {
      id: 'rec_carlos_roda_vida_competencias',
      testType: 'roda_vida_competencias',
      testTitle: 'Roda da Vida & Roda das Competências',
      participantId: CARLOS_META.participantId,
      participantName: CARLOS_META.participantName,
      participantEmail: CARLOS_META.participantEmail,
      completedAt: rodaVidaCompetenciasResult.completedAt,
      scores: CARLOS_DISC_SCORES,
      primaryStyle: 'I',
      blendKey: `Vida ${rodaVidaCompetenciasResult.wheelAverage.toFixed(1)} · Comp ${rodaVidaCompetenciasResult.competenceAverage.toFixed(1)}`,
      rodaVidaCompetenciasResult,
    },
    ...buildCarlosBonusTests(CARLOS_META),
  ];
}
