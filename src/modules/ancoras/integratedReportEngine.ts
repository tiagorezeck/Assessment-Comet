/**
 * @license
 * Assessment COMET - Motor Interpretativo de Integração do Perfil Profissional
 * Cruzamento Interpretativo de:
 *   1. RIASEC (John Holland) - Descoberta de Afinidades & Ambientes
 *   2. CABIN (Su et al., 2019) - Exploração de Atividades Específicas & 8 SETPOINT
 *   3. Âncoras de Carreira (Edgar Schein) - Direcionamento por Valores & Motivações
 *
 * RIGOR PSICOMÉTRICO:
 * Os três instrumentos preservam 100% de seus questionários, cálculos e relatórios individuais.
 * Não existe pontuação combinada ou ponderação arbitrária. A integração é puramente analítica.
 */

import {
  RiasecType,
  RiasecResult,
  calculateRiasecResult,
  TestAnswers as RiasecAnswers,
  PROFILES_DETAIL,
  RIASEC_COLORS,
  getTypeShortDesc,
} from './riasecData';

import {
  CabinScores,
  calculateCabinScores,
  CABIN_SCALES,
  SETPOINT_DIMENSIONS,
  SetpointCode,
  DEMO_PROFILE_TECH_LEAD,
  DEMO_PROFILE_HEALTH_PEOPLE,
} from './cabinData';

import {
  AnchorLetter,
  CAREER_ANCHORS,
  QUESTIONS as ANCORAS_QUESTIONS,
  SAMPLE_PROFILES as ANCORAS_SAMPLE_PROFILES,
} from './data';

// ---------------------------------------------------------------------------
// TIPOS E ESTRUTURAS DO RELATÓRIO INTEGRADO
// ---------------------------------------------------------------------------

export interface IntegratedParticipantData {
  name: string;
  role?: string;
  evaluationDate: string;
}

export interface ConvergenceItem {
  id: string;
  title: string;
  instrumentsInvolved: string[];
  explanation: string;
  practicalImplication: string;
}

export interface ComplementarityItem {
  id: string;
  dimensionA: string;
  dimensionB: string;
  title: string;
  explanation: string;
  harmonizationStrategy: string;
}

export interface TensionItem {
  id: string;
  title: string;
  tensionSource: string;
  description: string;
  investigationQuestions: string[];
  reconciliationPath: string;
}

export interface ExplorationField {
  id: string;
  level: 1 | 2 | 3; // 1 = Alta Afinidade, 2 = Possibilidades a Explorar, 3 = Pontos de Atenção
  fieldTitle: string;
  sectors: string[];
  concreteActivities: string[];
  compatibleEnvironments: string[];
  justification: string;
  conditionsToObserve?: string;
}

export interface CareerPathEvaluation {
  pathType: 'EMPREGO' | 'EMPREENDEDORISMO' | 'AUTONOMO' | 'GESTAO' | 'ESPECIALISTA' | 'ACADEMICO_CRIATIVO';
  title: string;
  affinityLevel: 'ALTA' | 'MODERADA' | 'CONDICIONADA';
  analysis: string;
  favorableConditions: string[];
  risksOrIncompatibilities: string[];
}

export interface ActionPlanStep {
  horizon: 'CURTO_PRAZO' | 'MEDIO_PRAZO' | 'LONGO_PRAZO';
  periodLabel: string; // "0 a 30 dias", "30 a 90 dias", "90 a 180 dias"
  focusArea: string;
  actions: string[];
  expectedOutput: string;
}

export interface IntegratedProfileAnalysis {
  participant: IntegratedParticipantData;
  isComplete: boolean;
  completionStatus: {
    ancoras: boolean;
    cabin: boolean;
    riasec: boolean;
    completedCount: number;
  };
  
  // Dados calculados de cada instrumento original
  riasecResult: RiasecResult;
  cabinScores: CabinScores;
  ancorasScores: Record<AnchorLetter, number>;
  ancorasDominant: AnchorLetter;
  ancorasSecondary?: AnchorLetter;

  // Capítulo 1: Apresentação
  executiveIntroduction: string;

  // Capítulo 5: Análise Integrada
  convergences: ConvergenceItem[];
  complementarities: ComplementarityItem[];
  tensions: TensionItem[];
  identitySynthesis: {
    coreInterests: string;
    priorityActivities: string;
    favorableEnvironments: string;
    essentialWorkConditions: string;
    dissatisfactionTriggers: string;
    decisionCriteria: string;
  };

  // Capítulo 6: Campos de Exploração
  explorationFields: ExplorationField[];

  // Capítulo 7: Direcionamento Profissional
  favorableEnvironmentsDetail: string[];
  concreteActivitiesToExplore: string[];
  importantChoiceConditions: string[];
  careerPaths: CareerPathEvaluation[];

  // Capítulo 8: Plano de Ação
  actionPlan: ActionPlanStep[];

  // Capítulo 9: Perguntas de Reflexão
  reflectionQuestions: string[];

  // Capítulo 10: Conclusão Executiva
  executiveConclusion: {
    mainAffinities: string;
    priorityActivitiesToInvestigate: string;
    nonNegotiableValues: string;
    promisingPaths: string;
    immediateNextStep: string;
  };
}

// ---------------------------------------------------------------------------
// HELPER PARA CÁLCULO DE ÂNCORAS (Edgar Schein)
// ---------------------------------------------------------------------------

export function calculateAncorasAverages(
  ratings: Record<number, number>,
  bonus: number[]
): Record<AnchorLetter, number> {
  const sums: Record<AnchorLetter, number> = {
    A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0,
  };
  const counts: Record<AnchorLetter, number> = {
    A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0,
  };
  ANCORAS_QUESTIONS.forEach((q) => {
    const raw = ratings[q.number];
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
      return;
    }
    const extra = bonus.includes(q.number) ? 4 : 0;
    sums[q.anchor] += raw + extra;
    counts[q.anchor] += 1;
  });
  const averages: Partial<Record<AnchorLetter, number>> = {};
  (['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as AnchorLetter[]).forEach((l) => {
    averages[l] = counts[l] > 0 ? sums[l] / counts[l] : 0;
  });
  return averages as Record<AnchorLetter, number>;
}

export function sortAncoras(averages: Record<AnchorLetter, number>): AnchorLetter[] {
  const order: AnchorLetter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  return order.slice().sort((a, b) => {
    if (averages[b] !== averages[a]) return averages[b] - averages[a];
    return order.indexOf(a) - order.indexOf(b);
  });
}

// ---------------------------------------------------------------------------
// PERFIS DEMONSTRATIVOS INTEGRADOS (PRE-BUILT FICTITIOUS COMPREHENSIVE PROFILES)
// ---------------------------------------------------------------------------

export interface IntegratedDemoProfile {
  id: string;
  name: string;
  role: string;
  summary: string;
  ancorasRatings: Record<number, number>;
  ancorasBonus: number[];
  cabinAnswers: Record<number, number>;
  riasecAnswers: RiasecAnswers;
}

export const INTEGRATED_DEMO_PROFILES: IntegratedDemoProfile[] = [
  {
    id: 'demo_tech_architect',
    name: 'Carlos Mendes',
    role: 'Arquiteto de Software e Inovação Tecnológica',
    summary: 'Perfil voltado para exatas, tecnologia e criação de soluções, guiado por especialização técnica e autonomia.',
    ancorasRatings: ANCORAS_SAMPLE_PROFILES[0].ratings,
    ancorasBonus: ANCORAS_SAMPLE_PROFILES[0].bonus,
    cabinAnswers: DEMO_PROFILE_TECH_LEAD,
    riasecAnswers: {
      1: { first: 'b1_q2', second: 'b1_q1', third: 'b1_q3' }, // I, R, A
      2: { first: 'b2_q2', second: 'b2_q1', third: 'b2_q5' }, // I, R, E
      3: { first: 'b3_q2', second: 'b3_q1', third: 'b3_q3' },
      4: { first: 'b4_q2', second: 'b4_q1', third: 'b4_q5' },
      5: { first: 'b5_q2', second: 'b5_q1', third: 'b5_q6' },
      6: { first: 'b6_q2', second: 'b6_q1', third: 'b6_q3' },
      7: { first: 'b7_q2', second: 'b7_q1', third: 'b7_q5' },
      8: { first: 'b8_q2', second: 'b8_q1', third: 'b8_q6' },
      9: { first: 'b9_q2', second: 'b9_q1', third: 'b9_q3' },
      10: { first: 'b10_q2', second: 'b10_q1', third: 'b10_q5' },
      11: { first: 'b11_q2', second: 'b11_q1', third: 'b11_q6' },
      12: { first: 'b12_q2', second: 'b12_q1', third: 'b12_q3' },
    },
  },
  {
    id: 'demo_health_people',
    name: 'Dra. Beatriz Santos',
    role: 'Gestora de Saúde e Desenvolvimento Humano',
    summary: 'Perfil dedicado ao cuidado com pessoas, saúde e impacto social, unindo gestão de equipes ao senso de propósito.',
    ancorasRatings: ANCORAS_SAMPLE_PROFILES[2].ratings, // Dedicação a uma causa + Gerencial
    ancorasBonus: ANCORAS_SAMPLE_PROFILES[2].bonus,
    cabinAnswers: DEMO_PROFILE_HEALTH_PEOPLE,
    riasecAnswers: {
      1: { first: 'b1_q4', second: 'b1_q2', third: 'b1_q5' }, // S, I, E
      2: { first: 'b2_q4', second: 'b2_q2', third: 'b2_q5' },
      3: { first: 'b3_q4', second: 'b3_q2', third: 'b3_q5' },
      4: { first: 'b4_q4', second: 'b4_q2', third: 'b4_q5' },
      5: { first: 'b5_q4', second: 'b5_q2', third: 'b5_q5' },
      6: { first: 'b6_q4', second: 'b6_q2', third: 'b6_q5' },
      7: { first: 'b7_q4', second: 'b7_q2', third: 'b7_q5' },
      8: { first: 'b8_q4', second: 'b8_q2', third: 'b8_q5' },
      9: { first: 'b9_q4', second: 'b9_q2', third: 'b9_q5' },
      10: { first: 'b10_q4', second: 'b10_q2', third: 'b10_q5' },
      11: { first: 'b11_q4', second: 'b11_q2', third: 'b11_q5' },
      12: { first: 'b12_q4', second: 'b12_q2', third: 'b12_q5' },
    },
  },
  {
    id: 'demo_entrepreneur_lead',
    name: 'Rodrigo Alencar',
    role: 'Empreendedor e Diretor Estratégico',
    summary: 'Perfil comercial e realizador, com iniciativa para negócios, criação de projetos próprios e busca por autonomia.',
    ancorasRatings: ANCORAS_SAMPLE_PROFILES[1].ratings, // Autonomia + Empreendedora
    ancorasBonus: ANCORAS_SAMPLE_PROFILES[1].bonus,
    cabinAnswers: (() => {
      const ans: Record<number, number> = {};
      // Fill influence, organization, creative high
      for (let i = 1; i <= 164; i++) {
        ans[i] = 3;
      }
      // Boost influence scales (30-41)
      for (let i = 117; i <= 164; i++) {
        ans[i] = 5;
      }
      return ans;
    })(),
    riasecAnswers: {
      1: { first: 'b1_q5', second: 'b1_q6', third: 'b1_q4' }, // E, C, S
      2: { first: 'b2_q5', second: 'b2_q6', third: 'b2_q4' },
      3: { first: 'b3_q5', second: 'b3_q6', third: 'b3_q4' },
      4: { first: 'b4_q5', second: 'b4_q6', third: 'b4_q4' },
      5: { first: 'b5_q5', second: 'b5_q6', third: 'b5_q4' },
      6: { first: 'b6_q5', second: 'b6_q6', third: 'b6_q4' },
      7: { first: 'b7_q5', second: 'b7_q6', third: 'b7_q4' },
      8: { first: 'b8_q5', second: 'b8_q6', third: 'b8_q4' },
      9: { first: 'b9_q5', second: 'b9_q6', third: 'b9_q4' },
      10: { first: 'b10_q5', second: 'b10_q6', third: 'b10_q4' },
      11: { first: 'b11_q5', second: 'b11_q6', third: 'b11_q4' },
      12: { first: 'b12_q5', second: 'b12_q6', third: 'b12_q4' },
    },
  },
];

// ---------------------------------------------------------------------------
// ALGORITMO INTEGRATIVO DETERMINÍSTICO (MOTOR PSICOMÉTRICO)
// ---------------------------------------------------------------------------

export function generateIntegratedAnalysis(
  ancorasRatings: Record<number, number>,
  ancorasBonus: number[],
  cabinAnswers: Record<number, number>,
  riasecAnswers: RiasecAnswers,
  participantData: IntegratedParticipantData = { name: 'Participante', evaluationDate: new Date().toLocaleDateString('pt-BR') }
): IntegratedProfileAnalysis {
  // 1. Processar cada instrumento individualmente através de suas funções oficiais
  const ancorasScores = calculateAncorasAverages(ancorasRatings, ancorasBonus);
  const sortedAnchors = sortAncoras(ancorasScores);
  const ancorasDominant = sortedAnchors[0] || 'A';
  const ancorasSecondary = sortedAnchors[1] && ancorasScores[sortedAnchors[1]] !== ancorasScores[ancorasDominant]
    ? sortedAnchors[1]
    : undefined;

  const cabinScores = calculateCabinScores(cabinAnswers);
  const riasecResult = calculateRiasecResult(riasecAnswers);

  const cabinScaleEntries = CABIN_SCALES.map((scale) => ({
    scale,
    score: cabinScores.scales[scale.id] || 3.0,
  })).sort((a, b) => b.score - a.score);

  const topScales = cabinScaleEntries.slice(0, 10);
  const bottomScales = [...cabinScaleEntries].reverse().slice(0, 5);

  const ancorasCompleted = Object.keys(ancorasRatings).length >= 40 && ancorasBonus.length > 0;
  const cabinCompleted = Object.keys(cabinAnswers).length >= 164;
  const riasecCompleted = Object.keys(riasecAnswers).length >= 12;

  let completedCount = 0;
  if (ancorasCompleted) completedCount++;
  if (cabinCompleted) completedCount++;
  if (riasecCompleted) completedCount++;

  const isComplete = completedCount === 3;

  // 2. Extrair traços dominantes
  const primaryType = riasecResult.primaryType;
  const secondaryType = riasecResult.secondaryType;
  const hollandCode = riasecResult.hollandCode;

  // Top SETPOINT dimension
  const sortedSetpoints = [...SETPOINT_DIMENSIONS].sort((a, b) => {
    return (cabinScores.dimensions[b.code] || 0) - (cabinScores.dimensions[a.code] || 0);
  });
  const topSetpoint = sortedSetpoints[0];
  const secondSetpoint = sortedSetpoints[1];

  const dominantAnchorInfo = CAREER_ANCHORS[ancorasDominant];
  const secondaryAnchorInfo = ancorasSecondary ? CAREER_ANCHORS[ancorasSecondary] : undefined;

  // 3. Montar Apresentação Individualizada
  const executiveIntroduction = `Este Relatório Integrado reúne os três testes da área Mentalidade do Assessment COMET para ${participantData.name}: o mapa de afinidades vocacionais (RIASEC, Código ${hollandCode}), o levantamento de tarefas e rotinas reais do dia a dia (CABIN, com destaque para ${topSetpoint?.namePt || 'áreas principais'}) e os valores que orientam suas escolhas de carreira (Âncoras de Schein, com destaque para ${dominantAnchorInfo.name}). A leitura a seguir conecta suas afinidades naturais, seus interesses práticos e seus valores pessoais para apoiar decisões profissionais mais seguras e conscientes ao longo do tempo.`;

  // 4. Identificar Convergências (Onde os 3 ou 2 apontam na mesma direção)
  const convergences: ConvergenceItem[] = [];

  // Padrão A: Investigativo + Tecnologia/Ciência + Técnica/Especialização
  if (
    (primaryType === 'I' || secondaryType === 'I') &&
    (topSetpoint?.code === 'TECHNOLOGY' || secondSetpoint?.code === 'TECHNOLOGY' || topSetpoint?.code === 'HEALTH_SCIENCE') &&
    (ancorasDominant === 'A' || ancorasSecondary === 'A')
  ) {
    convergences.push({
      id: 'conv_tech_specialist',
      title: 'Sinergia entre Domínio Técnico e Espírito Investigativo',
      instrumentsInvolved: ['RIASEC (Investigativo)', 'CABIN (Tecnologia/Ciências)', 'Âncoras (Competência Técnico-Funcional)'],
      explanation: 'Existe forte coerência entre seu gosto por resolver problemas complexos (Holland I), o interesse por atividades analíticas e de exatas (CABIN) e o desejo de ser reconhecido como especialista no que faz (Schein A).',
      practicalImplication: 'Ambientes que oferecem Carreira em Y, laboratórios de pesquisa aplicada ou áreas técnicas onde o crescimento reconhece a profundidade do saber tendem a gerar alta satisfação.',
    });
  }

  // Padrão B: Social + People/Health + Causa ou Gestão de Pessoas
  if (
    (primaryType === 'S' || secondaryType === 'S') &&
    (topSetpoint?.code === 'PEOPLE' || topSetpoint?.code === 'HEALTH_SCIENCE' || secondSetpoint?.code === 'PEOPLE') &&
    (ancorasDominant === 'F' || ancorasDominant === 'B' || ancorasSecondary === 'F')
  ) {
    convergences.push({
      id: 'conv_social_purpose',
      title: 'Alinhamento em Propósito Humano e Impacto Social',
      instrumentsInvolved: ['RIASEC (Social)', 'CABIN (Pessoas/Saúde)', 'Âncoras (Dedicação a uma Causa / Gestão)'],
      explanation: 'Você demonstra sintonia entre a facilidade para se relacionar e apoiar pessoas (Holland S), o interesse por rotinas de cuidado e ensino (CABIN) e o valor central de contribuir para uma causa que faça diferença na sociedade (Schein F).',
      practicalImplication: 'Atuações em saúde, desenvolvimento de pessoas, organizações sociais ou empresas com compromisso social e ambiental bem definido aproveitam muito bem esse conjunto.',
    });
  }

  // Padrão C: Empreendedor + Influência/Negócios + Criatividade Empreendedora ou Autonomia
  if (
    (primaryType === 'E' || secondaryType === 'E') &&
    (topSetpoint?.code === 'INFLUENCE' || secondSetpoint?.code === 'INFLUENCE') &&
    (ancorasDominant === 'E' || ancorasDominant === 'C' || ancorasSecondary === 'E')
  ) {
    convergences.push({
      id: 'conv_enterprise_autonomy',
      title: 'Impulso Empreendedor e Foco em Resultados',
      instrumentsInvolved: ['RIASEC (Empreendedor)', 'CABIN (Influência & Negócios)', 'Âncoras (Criatividade Empreendedora/Autonomia)'],
      explanation: 'Os resultados mostram forte alinhamento entre o gosto por liderar e negociar (Holland E), o interesse por atividades comerciais e de gestão (CABIN) e a vontade de construir algo próprio com responsabilidade direta (Schein E/C).',
      practicalImplication: 'Caminhos como abrir o próprio negócio, liderar novas frentes de expansão ou atuar como consultor independente com ganho ligado a resultados tendem a manter sua energia alta.',
    });
  }

  // Padrão D: Convencional + Organização + Segurança/Estabilidade
  if (
    (primaryType === 'C' || secondaryType === 'C') &&
    (topSetpoint?.code === 'ORGANIZATION' || secondSetpoint?.code === 'ORGANIZATION') &&
    (ancorasDominant === 'D' || ancorasSecondary === 'D')
  ) {
    convergences.push({
      id: 'conv_org_stability',
      title: 'Alinhamento em Organização, Cuidado e Estabilidade',
      instrumentsInvolved: ['RIASEC (Convencional)', 'CABIN (Organização & Processos)', 'Âncoras (Segurança e Estabilidade)'],
      explanation: 'A preferência por regras claras, precisão nos dados e previsibilidade (Holland C) conversa diretamente com as atividades administrativas e financeiras (CABIN) e com a busca por segurança no trabalho (Schein D).',
      practicalImplication: 'Empresas sólidas, instituições públicas, áreas de auditoria e bancos bem estruturados costumam oferecer a previsibilidade que você valoriza.',
    });
  }

  // Fallback garantido se os tipos forem atípicos
  if (convergences.length === 0) {
    convergences.push({
      id: 'conv_hybrid_focus',
      title: `Conexão entre ${PROFILES_DETAIL[primaryType].name} e ${topSetpoint.namePt}`,
      instrumentsInvolved: [`RIASEC (${primaryType})`, `CABIN (${topSetpoint.letter})`, `Âncoras (${dominantAnchorInfo.name})`],
      explanation: `Seu interesse por ambientes do tipo ${PROFILES_DETAIL[primaryType].name} encontra aplicação prática nas atividades de ${topSetpoint.namePt}, guiado pelo valor central de ${dominantAnchorInfo.name}.`,
      practicalImplication: 'Essa combinação mostra que você tende a se realizar mais quando exerce suas atividades preferidas em lugares que respeitam sua âncora principal.',
    });
  }

  // 5. Identificar Complementaridades (Coexistência enriquecedora)
  const complementarities: ComplementarityItem[] = [];

  if (ancorasDominant === 'H' || ancorasSecondary === 'H') {
    complementarities.push({
      id: 'comp_lifestyle_balance',
      title: 'Equilíbrio entre Dedicação Profissional e Estilo de Vida',
      dimensionA: `Atividades em ${topSetpoint.namePt}`,
      dimensionB: 'Âncora de Estilo de Vida (H)',
      explanation: 'Você sente atração por atividades exigentes, mas coloca como prioridade conseguir conciliar trabalho, vida pessoal e flexibilidade na rotina.',
      harmonizationStrategy: 'Buscar trabalho remoto ou híbrido, acordos orientados a entregas e empresas que respeitem o descanso, evitando rotinas que invadam sempre o tempo pessoal.',
    });
  }

  if (ancorasDominant === 'C' && (primaryType === 'C' || primaryType === 'E')) {
    complementarities.push({
      id: 'comp_autonomy_leadership',
      title: 'Liderança Estratégica com Autonomia de Ação',
      dimensionA: `Perfil Vocacional ${primaryType}`,
      dimensionB: 'Âncora de Autonomia e Independência (C)',
      explanation: 'Existe vontade de gerar impacto e manter organização, mas sem excesso de burocracia ou controle passo a passo sobre cada tarefa.',
      harmonizationStrategy: 'Atuação como consultor autônomo, líder de equipe com boa liberdade de decisão ou gestor de novos projetos com autonomia prática.',
    });
  }

  if (complementarities.length === 0) {
    complementarities.push({
      id: 'comp_versatility',
      title: 'Equilíbrio entre Variedade de Interesses e Base Segura',
      dimensionA: `Afinidades ${hollandCode}`,
      dimensionB: `Âncora ${dominantAnchorInfo.name}`,
      explanation: 'A variedade entre seus interesses práticos e o que você busca na carreira dá flexibilidade para transitar por diferentes áreas sem perder seu rumo principal.',
      harmonizationStrategy: 'Manter projetos paralelos ou participar de frentes variadas dentro da empresa para exercitar interesses secundários sem abrir mão da sua âncora central.',
    });
  }

  // 6. Identificar Tensões / Divergências (Não são erros, são pontos de reflexão)
  const tensions: TensionItem[] = [];

  // Tensão: Criativo/Inovador com Âncora de Segurança
  if (
    (primaryType === 'A' || topSetpoint.code === 'CREATIVE_EXPRESSION') &&
    (ancorasDominant === 'D' || ancorasSecondary === 'D')
  ) {
    tensions.push({
      id: 'tens_creative_stability',
      title: 'Vontade de Criar vs. Necessidade de Segurança Financeira',
      tensionSource: 'Interesse por Expressão Criativa x Âncora de Segurança e Estabilidade',
      description: 'Há forte atração por áreas criativas, design ou escrita, que muitas vezes envolvem trabalhos autônomos mais instáveis, enquanto você valoriza renda previsível e segurança no emprego.',
      investigationQuestions: [
        'Você prefere atuar na área criativa dentro de uma empresa estável ou manter projetos autorais em paralelo?',
        'Qual nível de segurança financeira você precisa ter garantido antes de assumir riscos em projetos independentes?',
      ],
      reconciliationPath: 'Trabalhar em áreas de criação, comunicação ou design dentro de empresas consolidadas, unindo atividade criativa diária com estabilidade e benefícios.',
    });
  }

  // Tensão: Empreendedorismo de Risco vs. Desejo de Especialização Técnica Pura
  if (
    (primaryType === 'E') &&
    (ancorasDominant === 'A')
  ) {
    tensions.push({
      id: 'tens_business_vs_technical',
      title: 'Atração por Negócios vs. Gosto pelo Domínio Técnico',
      tensionSource: 'Ambiente Empreendedor/Comercial x Âncora de Competência Técnico-Funcional',
      description: 'Você tem energia para negociar e abrir negócios, mas ficar longe da execução técnica direta gera sensação de distanciamento do que sabe fazer de melhor.',
      investigationQuestions: [
        'Você se sente bem passando o dia em reuniões comerciais e gestão, ou sente falta do contato direto com a parte técnica?',
        'Como você reagiria se recebesse uma promoção exclusivamente comercial e deixasse a prática técnica de lado?',
      ],
      reconciliationPath: 'Funções híbridas como Arquiteto de Soluções, Engenheiro de Vendas, Líder Técnico ou Gestor de Produtos, onde a visão de negócio caminha junto com o conhecimento técnico.',
    });
  }

  // Tensão padrão se nenhuma específica disparar
  if (tensions.length === 0) {
    tensions.push({
      id: 'tens_breadth_vs_focus',
      title: 'Variedade de Interesses vs. Exigência da Âncora Principal',
      tensionSource: 'Múltiplos Interesses CABIN x Condições da Âncora Dominante',
      description: `O CABIN mostra interesse por vários tipos de atividades, mas a âncora de ${dominantAnchorInfo.name} pede condições específicas de trabalho que nem todo mercado entrega ao mesmo tempo.`,
      investigationQuestions: [
        'Quais dos seus interesses favoritos você aceitaria praticar como passatempo para proteger sua âncora profissional?',
        'O seu trabalho atual dá espaço real para expressar suas principais afinidades?',
      ],
      reconciliationPath: 'Priorizar a âncora de carreira na escolha do cargo e do contrato, alimentando interesses secundários por meio de cursos, estudos ou projetos fora do trabalho.',
    });
  }

  // 7. Síntese da Identidade Profissional
  const identitySynthesis = {
    coreInterests: `Destaque para ambientes ${PROFILES_DETAIL[primaryType].name} (${primaryType}) e ${PROFILES_DETAIL[secondaryType].name} (${secondaryType}), com forte interesse por ${topSetpoint.namePt}.`,
    priorityActivities: `Atividades ligadas a ${topScales.slice(0, 3).map((s) => s.scale.namePt).join(', ')}.`,
    favorableEnvironments: `Organizações que oferecem ${dominantAnchorInfo.idealEnvironment}`,
    essentialWorkConditions: `Liberdade compatível com seu ritmo, respeito ao princípio de ${dominantAnchorInfo.summary} e coerência com o Código Holland ${hollandCode}.`,
    dissatisfactionTriggers: `${dominantAnchorInfo.demotivators} ou atuação prolongada em rotinas opostas aos seus interesses principais.`,
    decisionCriteria: `Antes de aceitar uma nova oportunidade, observar se o ambiente permite expressar pontos de ${dominantAnchorInfo.badge} sem ferir o que é inegociável para você.`,
  };

  // 8. Campos de Exploração em 3 Níveis
  const explorationFields: ExplorationField[] = [
    {
      id: 'field_level_1',
      level: 1,
      fieldTitle: `${topSetpoint.namePt} com Foco em ${dominantAnchorInfo.badge}`,
      sectors: topSetpoint.typicalEnvironments,
      concreteActivities: topScales.slice(0, 4).map((s) => s.scale.sampleActivities[0] || s.scale.namePt),
      compatibleEnvironments: [dominantAnchorInfo.idealEnvironment, ...topSetpoint.typicalEnvironments.slice(0, 2)],
      justification: `Representa o ponto de maior encontro entre os três testes: você gosta das tarefas do dia a dia (CABIN), identifica-se com o estilo de ambiente (RIASEC ${primaryType}) e tem suas necessidades de carreira atendidas (Âncora ${dominantAnchorInfo.letter}).`,
    },
    {
      id: 'field_level_2',
      level: 2,
      fieldTitle: `${secondSetpoint.namePt} Aplicada a ${PROFILES_DETAIL[secondaryType].name}`,
      sectors: secondSetpoint.typicalEnvironments,
      concreteActivities: topScales.slice(4, 7).map((s) => s.scale.sampleActivities[0] || s.scale.namePt),
      compatibleEnvironments: secondSetpoint.typicalEnvironments,
      justification: `Mostra boa sintonia com seus interesses secundários no CABIN e no segundo pilar do RIASEC. É um bom caminho para ampliar possibilidades ou planejar transições com calma.`,
      conditionsToObserve: `Observar se remuneração, autonomia e estabilidade atendem aos critérios da sua âncora principal (${dominantAnchorInfo.name}).`,
    },
    {
      id: 'field_level_3',
      level: 3,
      fieldTitle: `Atividades em ${sortedSetpoints[sortedSetpoints.length - 1].namePt} ou Áreas de Menor Afinidade`,
      sectors: sortedSetpoints[sortedSetpoints.length - 1].typicalEnvironments,
      concreteActivities: bottomScales.slice(0, 3).map((s) => s.scale.namePt),
      compatibleEnvironments: ['Setores com baixo alinhamento às âncoras'],
      justification: 'Campos que receberam menor pontuação no CABIN ou rotinas que entram em conflito direto com os fatores que mais desmotivam sua âncora.',
      conditionsToObserve: 'Esses resultados não funcionam como proibição, mas como sinal de atenção: atuar por muito tempo nessas frentes pode exigir esforço dobrado e causar cansaço rápido.',
    },
  ];

  // 9. Direcionamento Profissional - 6 Caminhos
  const careerPaths: CareerPathEvaluation[] = [
    {
      pathType: 'EMPREGO',
      title: 'Emprego Formal e Carreira em Empresa',
      affinityLevel: ancorasDominant === 'D' || ancorasDominant === 'B' ? 'ALTA' : ancorasDominant === 'C' ? 'CONDICIONADA' : 'MODERADA',
      analysis: 'Indicado para quem busca plano de crescimento claro e benefícios estruturados, desde que a empresa dê espaço para autonomia ou aprofundamento técnico.',
      favorableConditions: ['Planos de carreira claros', 'Autonomia na forma de trabalhar'],
      risksOrIncompatibilities: ['Burocracia em excesso que trava iniciativas', 'Ambientes com controle rígido e falta de confiança'],
    },
    {
      pathType: 'ESPECIALISTA',
      title: 'Especialização Técnica e Carreira em Y',
      affinityLevel: ancorasDominant === 'A' || primaryType === 'I' ? 'ALTA' : 'MODERADA',
      analysis: 'Foco em aprofundar o conhecimento e se tornar referência na sua área, sem precisar assumir cargos administrativos de gestão de pessoas.',
      favorableConditions: ['Contato com problemas técnicos desafiadores', 'Reconhecimento pela qualidade do trabalho'],
      risksOrIncompatibilities: ['Promoções exclusivamente burocráticas que afastam você da prática'],
    },
    {
      pathType: 'GESTAO',
      title: 'Gestão Geral e Liderança Executiva',
      affinityLevel: ancorasDominant === 'B' || primaryType === 'E' ? 'ALTA' : 'MODERADA',
      analysis: 'Integração entre áreas diferentes, coordenação de equipes, responsabilidade pelos resultados e visão geral do negócio.',
      favorableConditions: ['Autonomia para decidir sobre equipe e recursos', 'Acesso direto às decisões estratégicas'],
      risksOrIncompatibilities: ['Cobrança por resultados sem poder real para decidir'],
    },
    {
      pathType: 'EMPREENDEDORISMO',
      title: 'Empreendedorismo e Novos Negócios',
      affinityLevel: ancorasDominant === 'E' || (primaryType === 'E' && ancorasDominant === 'C') ? 'ALTA' : ancorasDominant === 'D' ? 'CONDICIONADA' : 'MODERADA',
      analysis: 'Criação de produtos, empresas ou serviços próprios, com autonomia para decidir e disposição para lidar com riscos de mercado.',
      favorableConditions: ['Reserva financeira para o início', 'Ideia ligada a interesses reais e procura de mercado'],
      risksOrIncompatibilities: ['Oscilação de renda em momentos difíceis para quem valoriza estabilidade'],
    },
    {
      pathType: 'AUTONOMO',
      title: 'Trabalho Autônomo e Consultoria Independente',
      affinityLevel: ancorasDominant === 'C' || ancorasDominant === 'H' ? 'ALTA' : 'MODERADA',
      analysis: 'Prestação de serviços especializados sem vínculo fixo com uma única empresa, com controle direto da agenda e dos clientes.',
      favorableConditions: ['Boa rede de contatos profissionais', 'Disciplina para organizar horários e entregas'],
      risksOrIncompatibilities: ['Necessidade constante de buscar clientes para manter a renda regular'],
    },
    {
      pathType: 'ACADEMICO_CRIATIVO',
      title: 'Atuação Acadêmica, Pesquisa ou Produção Criativa',
      affinityLevel: primaryType === 'I' || primaryType === 'A' || topSetpoint.code === 'CREATIVE_EXPRESSION' ? 'ALTA' : 'MODERADA',
      analysis: 'Dedicação à pesquisa científica, ao ensino ou à criação artística e autoral.',
      favorableConditions: ['Liberdade para pensar e criar', 'Tempo protegido para estudo e produção'],
      risksOrIncompatibilities: ['Exigência excessiva de burocracia institucional'],
    },
  ];

  // 10. Plano de Ação em 3 Horizontes
  const actionPlan: ActionPlanStep[] = [
    {
      horizon: 'CURTO_PRAZO',
      periodLabel: 'Curto Prazo: 0 a 30 dias',
      focusArea: 'Ampliação do Autoconhecimento e Mapeamento de Caminhos',
      actions: [
        `Pesquisar com calma as 3 principais áreas ligadas a ${topSetpoint.namePt}.`,
        'Conversar com 2 profissionais que já trabalham nos ambientes que mais chamam sua atenção para conhecer a rotina real.',
        `Observar sua rotina atual à luz da âncora de ${dominantAnchorInfo.name}, anotando o que dá energia e o que gera desgaste.`,
      ],
      expectedOutput: 'Resumo pessoal com perguntas essenciais e lista das áreas prioritárias para investigar.',
    },
    {
      horizon: 'MEDIO_PRAZO',
      periodLabel: 'Médio Prazo: 30 a 90 dias',
      focusArea: 'Experimentação Prática e Testes na Realidade',
      actions: [
        `Fazer um curso rápido ou pequeno projeto prático ligado a uma das principais escalas do CABIN (${topScales[0]?.scale.namePt}).`,
        'Participar de encontros, grupos ou eventos da área escolhida.',
        'Produzir uma entrega concreta, como um texto, protótipo, proposta ou trabalho piloto, para sentir como é na prática.',
      ],
      expectedOutput: 'Confirmação prática se o interesse visto no teste continua forte quando colocado em ação.',
    },
    {
      horizon: 'LONGO_PRAZO',
      periodLabel: 'Longo Prazo: 90 a 180 dias',
      focusArea: 'Direcionamento Estruturado e Plano de Carreira',
      actions: [
        'Definir uma meta profissional clara para os próximos 2 anos, apoiada no encontro dos 3 testes.',
        'Listar cursos, formações ou habilidades que faltam para alcançar esse próximo passo.',
        'Montar um cronograma realista de transição ou de reposicionamento dentro da organização atual.',
      ],
      expectedOutput: 'Plano de carreira organizado com metas claras, prazos possíveis e critérios de satisfação pessoal.',
    },
  ];

  // 11. Perguntas de Reflexão
  const reflectionQuestions: string[] = [
    `Nas tarefas do seu trabalho atual, quanto tempo você dedica a atividades parecidas com ${topSetpoint.namePt}?`,
    `Você já precisou abrir mão da sua âncora de ${dominantAnchorInfo.name} em algum momento? Como isso afetou sua motivação?`,
    `O seu ambiente atual combina mais com o estilo ${PROFILES_DETAIL[primaryType].name} ou você sente que precisa forçar um jeito de agir que não é natural?`,
    'Quais interesses fortes no CABIN você ainda não teve chance de experimentar no dia a dia?',
    'Se pudesse mudar 30% da sua rotina na próxima semana, o que você colocaria no lugar e o que deixaria de lado?',
  ];

  // 12. Conclusão Executiva
  const executiveConclusion = {
    mainAffinities: `Afinidades principais com ambientes ${PROFILES_DETAIL[primaryType].name} (${primaryType}) e ${PROFILES_DETAIL[secondaryType].name} (${secondaryType}), com destaque para ${topSetpoint.namePt}.`,
    priorityActivitiesToInvestigate: `Atividades em ${topScales.slice(0, 3).map((s) => s.scale.namePt).join(', ')}.`,
    nonNegotiableValues: `Ambientes e acordos de trabalho que respeitem a âncora de ${dominantAnchorInfo.name} (${dominantAnchorInfo.badge}), garantindo que ${dominantAnchorInfo.summary.toLowerCase()}`,
    promisingPaths: `Caminhos promissores em ${explorationFields[0].fieldTitle} e ${explorationFields[1].fieldTitle}, com destaque para modelos de ${careerPaths.find((p) => p.affinityLevel === 'ALTA')?.title || 'atuação especializada'}.`,
    immediateNextStep: 'Começar pelos primeiros 30 dias do plano: conversar com dois profissionais experientes da área e comparar o dia a dia real com suas expectativas.',
  };

  return {
    participant: participantData,
    isComplete,
    completionStatus: {
      ancoras: ancorasCompleted,
      cabin: cabinCompleted,
      riasec: riasecCompleted,
      completedCount,
    },
    riasecResult,
    cabinScores,
    ancorasScores,
    ancorasDominant,
    ancorasSecondary,
    executiveIntroduction,
    convergences,
    complementarities,
    tensions,
    identitySynthesis,
    explorationFields,
    favorableEnvironmentsDetail: [
      dominantAnchorInfo.idealEnvironment,
      ...topSetpoint.typicalEnvironments,
      ...PROFILES_DETAIL[primaryType].idealEnvironments.slice(0, 3),
    ],
    concreteActivitiesToExplore: topScales.slice(0, 8).map((s) => s.scale.namePt),
    importantChoiceConditions: [
      dominantAnchorInfo.summary,
      `Espaço para conduzir rotinas alinhadas ao Código Holland ${hollandCode}`,
      `Ambiente de trabalho compatível com ${topSetpoint.namePt}`,
      `Incentivo contínuo ao perfil ${dominantAnchorInfo.badge}`,
    ],
    careerPaths,
    actionPlan,
    reflectionQuestions,
    executiveConclusion,
  };
}
