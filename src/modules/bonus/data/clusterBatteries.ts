import type { BonusBlockBatterySpec, CategoryId, InstrumentCatalogEntry } from '../types/bonus';
import { getBonusInstrumentById, getVisibleBonusCatalogEntries } from './catalog';

export interface BonusClusterSpec {
  id: string;
  title: string;
  category: CategoryId;
  construct: string;
  summary: string;
  instrumentIds: string[];
  nativePeers?: string[];
}

export const BONUS_CLUSTER_SPECS: BonusClusterSpec[] = [
  {
    id: 'cluster_typology',
    title: 'MBTI Integrado — Preferências de Personalidade',
    category: '01_identidade',
    construct: 'Preferências Psicológicas em 4 Dicotomias (I/E, S/N, F/T, J/P)',
    summary:
      'Une o OEJTS 1.2 (32 pares bipolares de 1 a 5) com o MBTI-40 (40 afirmações Likert de -3 a +3) para confirmar se o tipo se mantém consistente entre dois métodos distintos e liberar 7 dimensões práticas.',
    instrumentIds: ['inst:oejts12:v1', 'inst:mbti40:v1'],
    nativePeers: ['disc', 'eneagrama'],
  },
  {
    id: 'cluster_neurotemperamento',
    title: 'Perfil Neurotemperamental (BIS/BAS) — Sensibilidade, Impulsividade e Reatividade',
    category: '03_motivacao',
    construct: 'Motivação BIS/BAS × Controle de Impulso × Sensibilidade Neurosensorial',
    summary:
      'Integra 84 itens em 3 blocos: cautela vs. impulso motivacional (BIS/BAS), prontidão motora e planejamento (COMET Impulso) e limiar/sutileza sensorial (COMET Sensibilidade).',
    instrumentIds: [
      'inst:ipip_bis_bas:v1',
      'inst:comet_impulso:v1',
      'inst:comet_sensibilidade:v1',
    ],
    nativePeers: ['temperamento', 'tci', 'kts', 'reacao'],
  },
  {
    id: 'cluster_autoestima_vida',
    title: 'Autoestima — Satisfação com a Vida',
    category: '05_autoimagem',
    construct: 'Autovalorização Pessoal × Julgamento Global da Trajetória',
    summary:
      'Compara se o nível de respeito e valor que você atribui a si mesmo acompanha sua satisfação atual com conquistas, rotina e condições de vida.',
    instrumentIds: ['inst:comet_autoestima:v1', 'inst:comet_satisfacao_vida:v1'],
  },
  {
    id: 'cluster_conexao_afetiva',
    title: 'Conexão Social — Vínculos e Relacionamentos',
    category: '06_relacionamentos',
    construct: 'Pertencimento na Rede Social × Sintonia no Vínculo Afetivo Próximo',
    summary:
      'Cruza o sentimento de apoio e pertencimento no círculo amplo com a segurança de diálogo e reciprocidade na parceria afetiva.',
    instrumentIds: ['inst:comet_conexao_social:v1', 'inst:comet_relacao_afetiva:v1'],
  },
  {
    id: 'cluster_mood',
    title: 'PHQ-9 + CES-D — Humor e Sintomas Depressivos',
    category: '07_profissional',
    construct: 'Humor Deprimido em Janelas Complementares (14 dias vs. 7 dias)',
    summary:
      'Relaciona PHQ-9 (critérios diagnósticos nas últimas 2 semanas com item sentinela) e CES-D (equilíbrio de afeto positivo vs. negativo nos últimos 7 dias).',
    instrumentIds: ['inst:phq9:v1', 'inst:cesd:v1'],
  },
  {
    id: 'cluster_anxiety_stress',
    title: 'GAD-7 + DASS-21 — Ansiedade e Estresse',
    category: '07_profissional',
    construct: 'Preocupação Mental vs. Sintomas Físicos de Medo e Tensão Crônica',
    summary:
      'Integra GAD-7 (últimas 2 semanas, foco cognitivo/preocupação) com DASS-21 (última semana em Depressão, Ansiedade física e Estresse).',
    instrumentIds: ['inst:gad7:v1', 'inst:dass21:v1'],
  },
  {
    id: 'cluster_distress_somatic',
    title: 'K10 + PHQ-15 — Desgaste Emocional e Sintomas Físicos',
    category: '07_profissional',
    construct: 'Sofrimento Inespecífico Mensal × Queixas Corporais (30 dias)',
    summary:
      'Compara K10 (desgaste emocional inespecífico em 30 dias) com PHQ-15 (dores, sono, digestão e fadiga em 4 semanas).',
    instrumentIds: ['inst:k10:v1', 'inst:phq15:v1'],
  },
  {
    id: 'cluster_trauma',
    title: 'PC-PTSD-5 + PCL-5 — Experiências Traumáticas e Sintomas Associados',
    category: '07_profissional',
    construct: 'Filtro de Exposição & 4 Clusters Pós-Traumáticos do DSM-5',
    summary:
      'Combina o filtro PC-PTSD-5 com os 20 itens detalhados do PCL-5 em Intrusão, Evitação, Cognição/Humor e Hiperexcitabilidade.',
    instrumentIds: ['inst:pc_ptsd_5:v1', 'inst:pcl5:v1'],
  },
  {
    id: 'cluster_attention_diff',
    title: 'ASRS-6 + GAD-7 + PHQ-9 — Atenção e Sintomas Associados',
    category: '07_profissional',
    construct: 'Desatenção Executiva (6 meses) × Humor & Ansiedade (2 semanas)',
    summary:
      'Aplica a ASRS-6 (OMS) junto com GAD-7 e PHQ-9 para checar se falhas de foco vêm isoladas ou junto a ansiedade e humor rebaixado.',
    instrumentIds: ['inst:asrs6:v1', 'inst:gad7:v1', 'inst:phq9:v1'],
  },
];

export const BONUS_BLOCK_BATTERIES: BonusBlockBatterySpec[] = [
  // Core Promoted Batteries (used by Core Level 5 tabs — not shown duplicated inside Bonus Hub)
  {
    id: 'bat:typology_72',
    title: 'MBTI Integrado — Preferências de Personalidade',
    subtitle: '2 blocos independentes integrados em sequência · 72 itens no total',
    category: '01_identidade',
    instrumentIds: ['inst:oejts12:v1', 'inst:mbti40:v1'],
    description:
      'Responda primeiro aos 32 pares bipolares do OEJTS 1.2 (Bloco 1) e depois às 40 afirmações do MBTI-40 (Bloco 2). Ao final, ambos os testes são salvos e cruzados em um relatório de convergência tipológica + 7 dimensões práticas.',
    estimatedMinutes: 14,
    totalItems: 72,
    crossBenefit:
      'Valida seu código de 4 letras por duas escalas diferentes e libera o mapa completo de Carreira, Relacionamentos, Pressão e Compatibilidade.',
    requiresProfessional: false,
  },
  {
    id: 'bat:neurotemperamento_84',
    title: 'Perfil Neurotemperamental (BIS/BAS) — Sensibilidade, Impulsividade e Reatividade',
    subtitle: '3 blocos integrados · 84 itens no total · Temperamento Nível 5',
    category: '03_motivacao',
    instrumentIds: [
      'inst:ipip_bis_bas:v1',
      'inst:comet_impulso:v1',
      'inst:comet_sensibilidade:v1',
    ],
    description:
      'Bloco 1 avalia seu equilíbrio entre cautela e impulso motivacional (IPIP BIS/BAS · 36 itens); Bloco 2 mede agilidade atencional, contenção motora e espontaneidade (COMET Impulso · 24 itens); Bloco 3 mapeia saturação ambiental, sutilezas e limiar sensorial (COMET Sensibilidade · 24 itens).',
    estimatedMinutes: 16,
    totalItems: 84,
    crossBenefit:
      'Cruza em um único relatório neurotemperamental como o seu freio (BIS), acelerador (BAS), velocidade de decisão e sensibilidade sensorial trabalham juntos no dia a dia.',
    requiresProfessional: false,
  },

  // 2 BATERIAS UNIFICADAS VISÍVEIS NO BÔNUS AUTOCONHECIMENTO
  {
    id: 'bat:autoestima_vida_15',
    title: 'Autoestima — Satisfação com a Vida',
    subtitle: '2 blocos complementares · 15 itens no total',
    category: '05_autoimagem',
    instrumentIds: ['inst:comet_autoestima:v1', 'inst:comet_satisfacao_vida:v1'],
    description:
      'Bloco 1 avalia sua autovalorização e respeito próprio (10 itens); Bloco 2 mede sua satisfação global com o momento atual e a trajetória de vida (5 itens).',
    estimatedMinutes: 5,
    totalItems: 15,
    crossBenefit:
      'Distingue se eventuais incômodos vêm de autocrítica interna (Autoestima) ou de desgaste prático com a fase atual de trabalho e rotina (Satisfação com a Vida).',
    requiresProfessional: false,
  },
  {
    id: 'bat:conexao_afetiva_24',
    title: 'Conexão Social — Vínculos e Relacionamentos',
    subtitle: '2 blocos complementares · 24 itens no total',
    category: '06_relacionamentos',
    instrumentIds: ['inst:comet_conexao_social:v1', 'inst:comet_relacao_afetiva:v1'],
    description:
      'Bloco 1 mede senso de pertencimento e apoio na rede social (14 itens); Bloco 2 avalia reciprocidade, diálogo seguro e sintonia no vínculo afetivo próximo (10 itens).',
    estimatedMinutes: 7,
    totalItems: 24,
    crossBenefit:
      'Mostra se a qualidade dos seus laços sociais amplos sustenta ou sobrecarrega a dinâmica do seu vínculo afetivo mais íntimo.',
    requiresProfessional: false,
  },

  // 5 PROTOCOLOS UNIFICADOS VISÍVEIS NO BÔNUS PROFISSIONAL (CRP/CRM)
  {
    id: 'bat:mood_dual_29',
    title: 'PHQ-9 + CES-D — Humor e Sintomas Depressivos',
    subtitle: '2 blocos · 14 dias vs. 7 dias · 29 itens',
    category: '07_profissional',
    instrumentIds: ['inst:phq9:v1', 'inst:cesd:v1'],
    description:
      'Bloco 1 aplica os 9 critérios do PHQ-9 (últimas 2 semanas com alerta no item 9); Bloco 2 aplica os 20 itens da CES-D (última semana e perda de afeto positivo).',
    estimatedMinutes: 8,
    totalItems: 29,
    crossBenefit:
      'Cruza gravidade diagnóstica (0–27) com oscilação afetiva recente e equilíbrio de afeto positivo (0–60).',
    requiresProfessional: true,
  },
  {
    id: 'bat:anxiety_stress_28',
    title: 'GAD-7 + DASS-21 — Ansiedade e Estresse',
    subtitle: '2 blocos · Preocupação vs. Tensão · 28 itens',
    category: '07_profissional',
    instrumentIds: ['inst:gad7:v1', 'inst:dass21:v1'],
    description:
      'Bloco 1 avalia preocupação generalizada nas últimas 2 semanas (GAD-7); Bloco 2 separa depressão, ansiedade física e estresse crônico na última semana (DASS-21).',
    estimatedMinutes: 8,
    totalItems: 28,
    crossBenefit:
      'Distingue se o peso maior vem de preocupação cognitiva (GAD-7) ou sobrecarga crônica e sintomas autonômicos (DASS-21).',
    requiresProfessional: true,
  },
  {
    id: 'bat:distress_somatic_25',
    title: 'K10 + PHQ-15 — Desgaste Emocional e Sintomas Físicos',
    subtitle: '2 blocos · 30 dias emocionais e físicos · 25 itens',
    category: '07_profissional',
    instrumentIds: ['inst:k10:v1', 'inst:phq15:v1'],
    description:
      'Bloco 1 mede sofrimento emocional inespecífico no último mês (K10); Bloco 2 mapeia 15 queixas corporais recorrentes (PHQ-15).',
    estimatedMinutes: 7,
    totalItems: 25,
    crossBenefit:
      'Mostra a relação entre desgaste emocional global e repercussões físicas como dor, fadiga e alterações de sono.',
    requiresProfessional: true,
  },
  {
    id: 'bat:trauma_26',
    title: 'PC-PTSD-5 + PCL-5 — Experiências Traumáticas e Sintomas Associados',
    subtitle: '2 blocos · Filtro + 4 Clusters DSM-5 · até 26 itens',
    category: '07_profissional',
    instrumentIds: ['inst:pc_ptsd_5:v1', 'inst:pcl5:v1'],
    description:
      'Bloco 1 realiza a triagem inicial PC-PTSD-5; Bloco 2 detalha os 20 sintomas do PCL-5 em Intrusão, Evitação, Cognição/Humor e Hiperexcitabilidade.',
    estimatedMinutes: 8,
    totalItems: 26,
    crossBenefit:
      'Integra corte binário de triagem (≥ 3/5) ao perfil detalhado por cluster do DSM-5 (0–80).',
    requiresProfessional: true,
  },
  {
    id: 'bat:adhd_diff_22',
    title: 'ASRS-6 + GAD-7 + PHQ-9 — Atenção e Sintomas Associados',
    subtitle: '3 blocos · Foco vs. Ansiedade/Humor · 22 itens',
    category: '07_profissional',
    instrumentIds: ['inst:asrs6:v1', 'inst:gad7:v1', 'inst:phq9:v1'],
    description:
      'Bloco 1 investiga sinais de TDAH adulto (ASRS-6); Blocos 2 e 3 checam ansiedade (GAD-7) e humor (PHQ-9) para diagnóstico diferencial seguro.',
    estimatedMinutes: 7,
    totalItems: 22,
    crossBenefit:
      'Evita atribuir a TDAH falhas de concentração causadas por ansiedade elevada ou queda emocional recente.',
    requiresProfessional: true,
  },
];

const CORE_BATTERY_IDS = new Set(['bat:typology_72', 'bat:neurotemperamento_84']);

export function getBonusBatteries(library?: 'self_knowledge' | 'professional'): BonusBlockBatterySpec[] {
  return BONUS_BLOCK_BATTERIES.filter((b) => {
    if (CORE_BATTERY_IDS.has(b.id)) return false;
    if (library === 'self_knowledge') return !b.requiresProfessional;
    if (library === 'professional') return b.requiresProfessional;
    return true;
  });
}

export function getBatteryById(batteryId: string): BonusBlockBatterySpec | undefined {
  return BONUS_BLOCK_BATTERIES.find((b) => b.id === batteryId);
}

export function getBatteriesForCategory(category: CategoryId): BonusBlockBatterySpec[] {
  return BONUS_BLOCK_BATTERIES.filter((b) => b.category === category);
}

export function getBatteryInstruments(battery: BonusBlockBatterySpec): InstrumentCatalogEntry[] {
  return battery.instrumentIds
    .map((id) => getBonusInstrumentById(id))
    .filter((e): e is InstrumentCatalogEntry => Boolean(e && e.activeConfig));
}

export interface UnifiedBonusDisplayItem {
  key: string;
  kind: 'battery' | 'instrument';
  library: 'self_knowledge' | 'professional';
  title: string;
  codeBadge: string;
  subtitle: string;
  description: string;
  estimatedMinutes: number;
  questionCount: number;
  instrumentIds: string[];
  battery?: BonusBlockBatterySpec;
  instrument?: InstrumentCatalogEntry;
}

/**
 * Returns strictly the 20 clean Bonus modules (7 Autoconhecimento + 13 Aplicação Profissional)
 * with zero dead cards, zero duplicates, and zero separate sub-block clutter.
 */
export function getUnifiedBonusDisplayItems(
  library?: 'self_knowledge' | 'professional'
): UnifiedBonusDisplayItem[] {
  const batteries = getBonusBatteries(library).map<UnifiedBonusDisplayItem>((bat) => ({
    key: bat.id,
    kind: 'battery',
    library: bat.requiresProfessional ? 'professional' : 'self_knowledge',
    title: bat.title,
    codeBadge: `${bat.instrumentIds.length} blocos`,
    subtitle: bat.subtitle,
    description: bat.description,
    estimatedMinutes: bat.estimatedMinutes,
    questionCount: bat.totalItems,
    instrumentIds: bat.instrumentIds,
    battery: bat,
  }));

  const standalones = getVisibleBonusCatalogEntries(library).map<UnifiedBonusDisplayItem>((inst) => ({
    key: inst.id,
    kind: 'instrument',
    library: inst.library,
    title: inst.title,
    codeBadge: inst.code,
    subtitle: `${inst.activeConfig?.questions.length ?? inst.dossier.questionCount} questões · ${inst.estimatedMinutes} min`,
    description: inst.shortDescription,
    estimatedMinutes: inst.estimatedMinutes,
    questionCount: inst.activeConfig?.questions.length ?? inst.dossier.questionCount,
    instrumentIds: [inst.id],
    instrument: inst,
  }));

  return [...batteries, ...standalones];
}

export function buildCustomBatterySpec(
  entries: InstrumentCatalogEntry[],
  category: CategoryId
): BonusBlockBatterySpec | null {
  const valid = entries.filter((e) => Boolean(e.activeConfig));
  if (valid.length < 2) return null;
  const totalItems = valid.reduce((sum, e) => sum + (e.activeConfig?.questions.length ?? 0), 0);
  const estimatedMinutes = Math.max(
    4,
    valid.reduce((sum, e) => sum + Math.max(2, e.estimatedMinutes || 3), 0)
  );
  const codes = valid.map((e) => e.code).join(' + ');
  const blockList = valid
    .map((e, i) => `Bloco ${i + 1}: ${e.code} (${e.activeConfig?.questions.length ?? 0} itens)`)
    .join(' · ');

  return {
    id: `bat:custom_${valid.map((e) => e.code.toLowerCase().replace(/[^a-z0-9]/g, '')).join('_')}`,
    title: `Bateria Personalizada (${codes})`,
    subtitle: `${valid.length} blocos sequenciais · ${totalItems} itens no total`,
    category,
    instrumentIds: valid.map((e) => e.id),
    description: `${blockList}. Cada teste preserva integralmente suas perguntas, escala e fórmula original, com síntese cruzada gerada ao concluir os blocos.`,
    estimatedMinutes,
    totalItems,
    crossBenefit:
      'Compara os métodos escolhidos lado a lado no relatório final, destacando convergências e nuances.',
    requiresProfessional: valid.some((e) => e.library === 'professional'),
  };
}
