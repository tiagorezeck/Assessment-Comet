import { DimensionId, TestDefinition } from './types';
import { formatBonusDisplayTitle, getBonusInstrumentById, getRunnableBonusCatalogEntries } from '../bonus/data/catalog';
import { getBatteryById } from '../bonus/data/clusterBatteries';
import { toCometBonusTestId } from '../bonus/types/bonus';

export const DIMENSIONS_ORDER: Array<{ id: DimensionId; name: string; color: string }> = [
  { id: 'comportamento', name: 'Comportamento', color: '#F26522' },
  { id: 'origem', name: 'Origem', color: '#8B5CF6' },
  { id: 'mentalidade', name: 'Mentalidade', color: '#06B6D4' },
  { id: 'emocional', name: 'Emocional', color: '#F43F5E' },
  { id: 'temperamento', name: 'Temperamento', color: '#10B981' },
];

export const BONUS_DIMENSION: { id: DimensionId; name: string; color: string } = {
  id: 'bonus',
  name: 'Bônus',
  color: '#D97706',
};

export const ALL_DIMENSIONS_ORDER: Array<{ id: DimensionId; name: string; color: string }> = [
  ...DIMENSIONS_ORDER,
  BONUS_DIMENSION,
];

export const AVAILABLE_TESTS: TestDefinition[] = [
  // ── DIMENSÃO 1: COMPORTAMENTO ──
  {
    id: 'disc',
    name: 'DISC — Perfil Comportamental',
    shortName: 'DISC',
    category: 'Comportamento',
    dimensionId: 'comportamento',
    dimensionName: 'Comportamento',
    description:
      'Mapeia os 4 fatores universais (D, I, S, C), forças de liderança e a matriz de 12 traços essenciais.',
    status: 'active',
    questionCount: 91,
    estimatedMinutes: 12,
    badgeColor: '#F26522',
    defaultPrice: 97,
  },
  {
    id: 'scarf',
    name: 'SCARF — Motivadores Sociais',
    shortName: 'SCARF',
    category: 'Comportamento',
    dimensionId: 'comportamento',
    dimensionName: 'Comportamento',
    description:
      'Diagnostica os 5 domínios de ameaça e recompensa social: Status, Certeza, Autonomia, Relacionamento e Justiça.',
    status: 'active',
    questionCount: 30,
    estimatedMinutes: 10,
    badgeColor: '#3B82F6',
    defaultPrice: 79,
  },
  {
    id: 'tki',
    name: 'TKI — Gestão de Conflitos',
    shortName: 'TKI',
    category: 'Comportamento',
    dimensionId: 'comportamento',
    dimensionName: 'Comportamento',
    description:
      'Avalia posturas diante de divergências: Competição, Colaboração, Compromisso, Abstenção e Acomodação.',
    status: 'active',
    questionCount: 30,
    estimatedMinutes: 10,
    badgeColor: '#8B5CF6',
    defaultPrice: 79,
  },
  {
    id: 'competencia_lideranca',
    name: 'Liderança — Perfil de Competências',
    shortName: 'Liderança',
    category: 'Comportamento',
    dimensionId: 'comportamento',
    dimensionName: 'Comportamento',
    description:
      'Bateria executiva em 3 etapas e 6 macro-áreas (241 itens) reunindo 13 instrumentos consagrados de Peter G. Northouse.',
    status: 'active',
    questionCount: 241,
    estimatedMinutes: 27,
    badgeColor: '#4F46E5',
    defaultPrice: 129,
  },
  {
    id: 'mbti_integrado',
    name: 'MBTI Integrado — Preferências de Personalidade',
    shortName: 'MBTI Integrado',
    category: 'Comportamento',
    dimensionId: 'comportamento',
    dimensionName: 'Comportamento',
    description:
      'Bateria dupla em 2 blocos (72 itens) que cruza OEJTS 1.2 e MBTI-40 para validar seu tipo de 4 letras em 7 dimensões práticas.',
    status: 'active',
    questionCount: 72,
    estimatedMinutes: 14,
    badgeColor: '#6366F1',
    defaultPrice: 119,
  },

  // ── DIMENSÃO 2: ORIGEM ──
  {
    id: 'bigfive',
    name: 'BIG SIX — Traços de Personalidade',
    shortName: 'BIG SIX',
    category: 'Origem',
    dimensionId: 'origem',
    dimensionName: 'Origem',
    description:
      'Avalia Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade em 34 facetas.',
    status: 'active',
    questionCount: 136,
    estimatedMinutes: 17,
    badgeColor: '#8B5CF6',
    defaultPrice: 129,
  },
  {
    id: 'ysq',
    name: 'YSQ-S3 — Crenças e Padrões Emocionais',
    shortName: 'YSQ-S3',
    category: 'Origem',
    dimensionId: 'origem',
    dimensionName: 'Origem',
    description:
      'Identifica 18 Esquemas Iniciais Desadaptativos divididos em 5 domínios existenciais de crenças centrais.',
    status: 'active',
    questionCount: 90,
    estimatedMinutes: 20,
    badgeColor: '#EC4899',
    defaultPrice: 119,
  },
  {
    id: 'apego',
    name: 'Origem e Apego Adulto — Vínculos e Padrões Afetivos',
    shortName: 'Origem e Apego Adulto',
    category: 'Origem',
    dimensionId: 'origem',
    dimensionName: 'Origem',
    description:
      'Mapeia estilos de apego adulto (Seguro, Ansioso, Evitativo e Desorganizado) nas relações e vínculos.',
    status: 'active',
    questionCount: 36,
    estimatedMinutes: 15,
    badgeColor: '#3B82F6',
    defaultPrice: 89,
  },
  {
    id: 'triade',
    name: 'SD3 — Tríade Obscura da Personalidade',
    shortName: 'SD3',
    category: 'Origem',
    dimensionId: 'origem',
    dimensionName: 'Origem',
    description:
      'Avalia Maquiavelismo, Narcisismo e Psicopatia Subclínica em contextos táticos de liderança e decisão.',
    status: 'active',
    questionCount: 27,
    estimatedMinutes: 8,
    badgeColor: '#EA580C',
    defaultPrice: 89,
  },
  {
    id: 'origem_disc',
    name: 'ORIGEM DISC — Influências Familiares na Formação do Perfil',
    shortName: 'ORIGEM DISC',
    category: 'Origem',
    dimensionId: 'origem',
    dimensionName: 'Origem',
    description:
      'Investiga referências familiares até os 18 anos, espelhamento, contrariedade e adaptações em diálogo com o seu DISC (32 questões).',
    status: 'active',
    questionCount: 32,
    estimatedMinutes: 15,
    badgeColor: '#6366F1',
    defaultPrice: 89,
  },

  // ── DIMENSÃO 3: MENTALIDADE ──
  {
    id: 'mapamental',
    name: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
    shortName: 'Mapa do Perfil Mental',
    category: 'Mentalidade',
    dimensionId: 'mentalidade',
    dimensionName: 'Mentalidade',
    description:
      'Integra Dominância Cerebral (T, L, E, R — 25 itens) ao Diagnóstico SEI 360° (VARK 20, Kolb 20 e Gardner 35) com cruzamento neuro-cognitivo.',
    status: 'active',
    questionCount: 100,
    estimatedMinutes: 25,
    badgeColor: '#06B6D4',
    defaultPrice: 129,
  },
  {
    id: 'mindset_top',
    name: 'Mindset de Crescimento — Mentalidade de Desenvolvimento',
    shortName: 'Mindset de Crescimento',
    category: 'Mentalidade',
    dimensionId: 'mentalidade',
    dimensionName: 'Mentalidade',
    description:
      'Avaliação nas 10 dimensões canônicas de Carol Dweck com radar decagonal e dossiê de desenvolvimento.',
    status: 'active',
    questionCount: 40,
    estimatedMinutes: 12,
    badgeColor: '#10B981',
    defaultPrice: 89,
  },
  {
    id: 'sabotadores',
    name: 'MAAS Sabotadores — Padrões Mentais e Autoconsciência',
    shortName: 'MAAS Sabotadores',
    category: 'Mentalidade',
    dimensionId: 'mentalidade',
    dimensionName: 'Mentalidade',
    description:
      'Identifica o Sabotador Mestre (Crítico) e 9 cúmplices (45 itens) em conjunto com o Bloco de Consciência Atencional base MAAS (15 itens).',
    status: 'active',
    questionCount: 60,
    estimatedMinutes: 20,
    badgeColor: '#F59E0B',
    defaultPrice: 97,
  },
  {
    id: 'ancoras',
    name: 'P³ — Perfil Profissional e Potencial de Carreira',
    shortName: 'P³',
    category: 'Mentalidade',
    dimensionId: 'mentalidade',
    dimensionName: 'Mentalidade',
    description:
      'Sistema integrado com RIASEC Holland, CABIN Interesses Básicos e Âncoras de Carreira de Edgar Schein.',
    status: 'active',
    questionCount: 276,
    estimatedMinutes: 35,
    badgeColor: '#6366F1',
    defaultPrice: 149,
  },
  {
    id: 'ipip_via_r',
    name: 'VIA 24 — 24 Forças de Caráter e 6 Virtudes',
    shortName: 'VIA 24',
    category: 'Mentalidade',
    dimensionId: 'mentalidade',
    dimensionName: 'Mentalidade',
    description:
      'Mapeia as 24 forças assinatura de caráter e as 6 virtudes universais em 96 itens balanceados de domínio público.',
    status: 'active',
    questionCount: 96,
    estimatedMinutes: 12,
    badgeColor: '#0EA5E9',
    defaultPrice: 97,
  },

  // ── DIMENSÃO 4: EMOCIONAL ──
  {
    id: 'ie',
    name: 'IE — Inteligência Emocional',
    shortName: 'IE',
    category: 'Emocional',
    dimensionId: 'emocional',
    dimensionName: 'Emocional',
    description:
      'Instrumento em 40 questões nas 5 dimensões: Autoconsciência, Gestão Emocional, Automotivação, Empatia e Social.',
    status: 'active',
    questionCount: 40,
    estimatedMinutes: 10,
    badgeColor: '#F43F5E',
    defaultPrice: 89,
  },
  {
    id: 'ders',
    name: 'Autorregulação DERS-36 — Regulação Emocional e Autocontrole',
    shortName: 'Autorregulação DERS-36',
    category: 'Emocional',
    dimensionId: 'emocional',
    dimensionName: 'Emocional',
    description:
      'Escala DERS-36 (Gratz & Roemer — 36 itens) integrada ao Bloco de Autorregulação Comportamental COMET (20 itens em 5 indicadores executivos).',
    status: 'active',
    questionCount: 56,
    estimatedMinutes: 16,
    badgeColor: '#14B8A6',
    defaultPrice: 97,
  },
  {
    id: 'peap',
    name: 'PEAP — Mentalidade de Realização Pessoal',
    shortName: 'PEAP',
    category: 'Emocional',
    dimensionId: 'emocional',
    dimensionName: 'Emocional',
    description:
      'Avaliação integrada de 4 instrumentos: P-Scale (Positividade), ELOT (Otimismo), ASQ (Estilo Explicativo) e PCQ-24 (HERO).',
    status: 'active',
    questionCount: 64,
    estimatedMinutes: 20,
    badgeColor: '#F97316',
    defaultPrice: 119,
  },
  {
    id: 'perma',
    name: 'PERMA — Bem-Estar e Florescimento',
    shortName: 'PERMA',
    category: 'Emocional',
    dimensionId: 'emocional',
    dimensionName: 'Emocional',
    description:
      'Os 5 pilares de Martin Seligman (P, E, R, M, A), indicadores de saúde física, emoções negativas, solidão e índice WHO-5 da OMS.',
    status: 'active',
    questionCount: 28,
    estimatedMinutes: 8,
    badgeColor: '#8B5CF6',
    defaultPrice: 69,
  },
  {
    id: 'eneagrama',
    name: 'Eneagrama — Personalidade e Autoconhecimento',
    shortName: 'Eneagrama',
    category: 'Emocional',
    dimensionId: 'emocional',
    dimensionName: 'Emocional',
    description:
      'Mapeia os 9 Tipos do Eneagrama, Asa dominante (XwY), Centros de Inteligência e setas de Integração e Estresse em 50 questões.',
    status: 'active',
    questionCount: 50,
    estimatedMinutes: 12,
    badgeColor: '#D97706',
    defaultPrice: 89,
  },

  // ── DIMENSÃO 5: TEMPERAMENTO ──
  {
    id: 'temperamento',
    name: '4 Temperamentos — Perfil dos Temperamentos',
    shortName: '4 Temperamentos',
    category: 'Temperamento',
    dimensionId: 'temperamento',
    dimensionName: 'Temperamento',
    description:
      'Mapeia os 4 Temperamentos Clássicos (40) integrado ao Relatório Cromático Typix Discovery (50) em duas etapas.',
    status: 'active',
    questionCount: 90,
    estimatedMinutes: 16,
    badgeColor: '#10B981',
    defaultPrice: 79,
  },
  {
    id: 'tci',
    name: 'TCI — Temperamento e Caráter',
    shortName: 'TCI',
    category: 'Temperamento',
    dimensionId: 'temperamento',
    dimensionName: 'Temperamento',
    description:
      'Inventário de 28 itens baseado em Robert Cloninger: 4 dimensões de Temperamento e 3 de Caráter.',
    status: 'active',
    questionCount: 28,
    estimatedMinutes: 10,
    badgeColor: '#059669',
    defaultPrice: 89,
  },
  {
    id: 'kts',
    name: 'KTS-II — Tipos Psicológicos e Temperamentais',
    shortName: 'KTS-II',
    category: 'Temperamento',
    dimensionId: 'temperamento',
    dimensionName: 'Temperamento',
    description:
      'Questionário de David Keirsey (70 questões) revelando os 4 Temperamentos (SP, SJ, NF, NT) e 16 Papéis.',
    status: 'active',
    questionCount: 70,
    estimatedMinutes: 15,
    badgeColor: '#0D9488',
    defaultPrice: 97,
  },
  {
    id: 'reacao',
    name: 'Frustração — Padrões de Reação à Frustração',
    shortName: 'Frustração',
    category: 'Temperamento',
    dimensionId: 'temperamento',
    dimensionName: 'Temperamento',
    description:
      'Mapeia 8 dimensões comportamentais frente a obstáculos e contrariedades em 31 situações cotidianas com PDI.',
    status: 'active',
    questionCount: 31,
    estimatedMinutes: 12,
    badgeColor: '#14B8A6',
    defaultPrice: 89,
  },
  {
    id: 'neurotemperamento',
    name: 'Perfil Neurotemperamental (BIS/BAS) — Sensibilidade, Impulsividade e Reatividade',
    shortName: 'Perfil Neurotemperamental (BIS/BAS)',
    category: 'Temperamento',
    dimensionId: 'temperamento',
    dimensionName: 'Temperamento',
    description:
      'Bateria neurotemperamental em 3 blocos (84 itens) integrando IPIP BIS/BAS, Controle de Impulso e Sensibilidade Neurosensorial.',
    status: 'active',
    questionCount: 84,
    estimatedMinutes: 16,
    badgeColor: '#10B981',
    defaultPrice: 119,
  },

  // ── ÁREA BÔNUS (MÓDULOS COMPLEMENTARES & PROFISSIONAIS CRP/CRM) ──
  {
    id: 'roda_vida_competencias',
    name: 'Roda da Vida & Roda das Competências',
    shortName: 'Rodas (Vida + Competências)',
    category: 'Bônus',
    dimensionId: 'bonus',
    dimensionName: 'Bônus',
    description:
      'Autoavaliação integrada que reúne sempre as duas rodas juntas (96 itens): 12 pilares da vida (escala 1–10) e 12 competências comportamentais (escala 1–5), com relatório radar, explicações e PDI.',
    status: 'active',
    questionCount: 96,
    estimatedMinutes: 18,
    badgeColor: '#E11D48',
    defaultPrice: 99,
  },
  ...getRunnableBonusCatalogEntries()
    .filter((item) => !item.isCorePromoted)
    .map((item): TestDefinition => ({
      id: toCometBonusTestId(item.id),
      name: formatBonusDisplayTitle(item.code, item.title),
      shortName: item.code,
      category: 'Bônus',
      dimensionId: 'bonus',
      dimensionName: 'Bônus',
      description: item.shortDescription,
      status: 'active',
      questionCount: item.activeConfig?.questions.length ?? item.dossier.questionCount,
      estimatedMinutes: Math.max(2, item.estimatedMinutes || 3),
      badgeColor: item.library === 'professional' ? '#0F766E' : '#D97706',
      defaultPrice: 89,
    })),
];

export const CORE_TESTS = AVAILABLE_TESTS.filter((t) => t.dimensionId !== 'bonus');

export function getTestDefinition(testId: string): TestDefinition | undefined {
  const normalized =
    testId === 'anchors'
      ? 'ancoras'
      : testId === 'mindset'
      ? 'mindset_top'
      : testId === 'mentalidade'
      ? 'mapamental'
      : testId === 'enneagram'
      ? 'eneagrama'
      : testId === 'mbti' || testId === 'bat:typology_72'
      ? 'mbti_integrado'
      : testId === 'via' || testId === 'forcas'
      ? 'ipip_via_r'
      : testId === 'lideranca' || testId === 'competencia-lideranca'
      ? 'competencia_lideranca'
      : testId === 'bat:neurotemperamento_84'
      ? 'neurotemperamento'
      : testId === 'origem-disc'
      ? 'origem_disc'
      : testId === 'roda-vida-competencias' ||
        testId === 'roda_da_vida' ||
        testId === 'roda_competencias' ||
        testId === 'roda-da-vida'
      ? 'roda_vida_competencias'
      : testId;
  return AVAILABLE_TESTS.find((t) => t.id === normalized);
}

export function getOfficialTestDisplayName(testType?: string, fallbackTitle?: string): string {
  if (!testType) return fallbackTitle || 'DISC — Perfil Comportamental';
  const def = getTestDefinition(testType);
  if (def) return def.name;
  const bat = getBatteryById(testType);
  if (bat) return bat.title;
  const inst = getBonusInstrumentById(testType);
  if (inst) return formatBonusDisplayTitle(inst.code, inst.title);
  if (testType === 'sei' || testType.startsWith('sei-')) {
    return 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem';
  }
  return fallbackTitle || testType;
}
