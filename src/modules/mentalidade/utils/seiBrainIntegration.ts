/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DimensionKey, MentalSeiData, ScoreSummary } from '../types/perfilMental';
import { DIMENSIONS_METADATA } from '../data/perfilMentalInterpretations';
import { resolveEffectiveKolbKey, getKolbDisplayInfo } from '../../sei/lib/scoring';
import { GardnerIntelligence, VarkModality } from '../../sei/data/quizData';

export interface BrainRegionInfo {
  quadrant: DimensionKey;
  regionLabel: string;
  hemisphereLabel: string;
  neuralRole: string;
  accentHex: string;
}

export const BRAIN_REGION_MAP: Record<DimensionKey, BrainRegionInfo> = {
  T: {
    quadrant: 'T',
    regionLabel: 'Cortical Esquerdo (Córtex Pré-Frontal Dorsolateral)',
    hemisphereLabel: 'Hemisfério Esquerdo · Lógico-Analítico',
    neuralRole:
      'Processa abstração lógica, cálculo de risco-retorno, priorização objetiva e tomada de decisão focada em metas mensuráveis.',
    accentHex: '#EF4444',
  },
  E: {
    quadrant: 'E',
    regionLabel: 'Límbico Esquerdo (Circuitos Estruturais e Motores-Sequenciais)',
    hemisphereLabel: 'Hemisfério Esquerdo · Sequencial-Organizador',
    neuralRole:
      'Regula planejamento passo a passo, rotina, execução confiável, verificação de detalhes e consolidação procedimental.',
    accentHex: '#3B82F6',
  },
  L: {
    quadrant: 'L',
    regionLabel: 'Cortical Direito (Córtex Associativo Visual-Espacial)',
    hemisphereLabel: 'Hemisfério Direito · Sintético-Criativo',
    neuralRole:
      'Conecta padrões globais, pensamento metafórico, imaginação espacial 3D, inovação e projeção de cenários futuros.',
    accentHex: '#EAB308',
  },
  R: {
    quadrant: 'R',
    regionLabel: 'Límbico Direito (Circuitos Límbicos, Prosódicos e Sociais)',
    hemisphereLabel: 'Hemisfério Direito · Emocional-Relacional',
    neuralRole:
      'Sustenta leitura interpessoal, empatia afetiva, percepção de entonação emocional (prosódia), escuta ativa e coesão de grupo.',
    accentHex: '#22C55E',
  },
};

export interface VarkNeuralProfile {
  code: string;
  label: string;
  primaryCorticalArea: string;
  alignedBrainQuadrants: DimensionKey[];
  neuralMechanism: string;
  studyAndWorkBoost: string;
}

const VARK_NEURAL_PROFILES: Record<VarkModality, VarkNeuralProfile> = {
  V: {
    code: 'V',
    label: 'Visual',
    primaryCorticalArea: 'Córtex Occipital & Associativo Cortical Direito (Liberdade)',
    alignedBrainQuadrants: ['L', 'T'],
    neuralMechanism:
      'O canal Visual converte conceitos em mapas espaciais, gráficos e relações geométricas — ativando com máxima eficiência os circuitos associativos do Cortical Direito (Liberdade) e organizadores visuais do Cortical Esquerdo.',
    studyAndWorkBoost:
      'Transforme reuniões e textos extensos em fluxogramas, quadros Kanban ou diagramas de causa-efeito para acelerar em até 2x sua retenção.',
  },
  A: {
    code: 'A',
    label: 'Auditivo',
    primaryCorticalArea: 'Córtex Temporal-Auditivo & Límbico Direito (Relacionamento)',
    alignedBrainQuadrants: ['R', 'L'],
    neuralMechanism:
      'O canal Auditivo é processado pelo córtex temporal em forte integração com o sistema Límbico Direito (Relacionamento), onde residem a sensibilidade à prosódia (ritmo e tom de voz), a escuta empática e a memória dialógica.',
    studyAndWorkBoost:
      'Explique em voz alta o que acabou de aprender, participe de debates estruturados e use notas de voz após reuniões críticas para fixar decisões.',
  },
  R: {
    code: 'R',
    label: 'Leitura / Escrita',
    primaryCorticalArea: 'Áreas de Broca/Wernicke & Cortical Esquerdo (Tarefa / Estrutura)',
    alignedBrainQuadrants: ['T', 'E'],
    neuralMechanism:
      'O canal de Leitura e Escrita recruta as redes semântico-sintáticas do hemisfério esquerdo (Cortical e Límbico Esquerdo), favorecendo precisão conceitual, taxonomia clara e registro documentado.',
    studyAndWorkBoost:
      'Reescreva sínteses com suas próprias palavras, mantenha checklists documentados e peça pautas objetivas por escrito antes de decisões complexas.',
  },
  K: {
    code: 'K',
    label: 'Cinestésico',
    primaryCorticalArea: 'Córtex Sensório-Motor, Cerebelo & Límbico Esquerdo (Estrutura)',
    alignedBrainQuadrants: ['E', 'T'],
    neuralMechanism:
      'O canal Cinestésico ancora o aprendizado em memória muscular, simulação real e sequenciamento operacional — conversando diretamente com o Límbico Esquerdo (Estrutura/execução) e o impulso à ação da dimensão Tarefa.',
    studyAndWorkBoost:
      'Evite longas exposições puramente teóricas: teste protótipos cedo, use estudos de caso reais e associe cada conceito a uma aplicação imediata.',
  },
};

const KOLB_BRAIN_SYNERGY: Record<
  string,
  {
    idealQuadrants: DimensionKey[];
    title: string;
    connectionText: string;
  }
> = {
  CONVERGER: {
    idealQuadrants: ['T', 'E'],
    title: 'Convergente (Pensar + Agir) × Eixo Esquerdo (Tarefa & Estrutura)',
    connectionText:
      'Seu ciclo experiencial privilegia validar hipóteses lógicas na prática imediata, ressoando diretamente com o hemisfério esquerdo analítico-operacional (Tarefa e Estrutura).',
  },
  ASSIMILATOR: {
    idealQuadrants: ['T', 'L'],
    title: 'Assimilador (Pensar + Observar) × Eixo Anterior (Tarefa & Liberdade)',
    connectionText:
      'Você integra raciocínio lógico com modelagem conceitual ampla antes de agir — um casamento natural com o eixo Cortical Superior (Tarefa + Liberdade).',
  },
  DIVERGER: {
    idealQuadrants: ['L', 'R'],
    title: 'Divergente (Sentir + Observar) × Eixo Direito (Liberdade & Relacionamento)',
    connectionText:
      'Sua aprendizagem nasce da percepção sensível do contexto humano somada à geração de múltiplas possibilidades — espelhando o hemisfério direito (Liberdade e Relacionamento).',
  },
  ACCOMMODATOR: {
    idealQuadrants: ['R', 'E'],
    title: 'Acomodador (Sentir + Agir) × Dinamismo Límbico-Prático',
    connectionText:
      'Você aprende no movimento, ajustando ações a partir do feedback real das pessoas e do ambiente — ativando o circuito límbico com foco prático.',
  },
};

const GARDNER_NEURAL_MAP: Record<
  GardnerIntelligence,
  {
    name: string;
    quadrants: DimensionKey[];
    circuit: string;
    role: string;
  }
> = {
  LOG: {
    name: 'Lógico-Matemática',
    quadrants: ['T', 'E'],
    circuit: 'Cortical Esquerdo (Tarefa) · Córtex Pré-Frontal Analítico',
    role: 'Capacidade de dedução de causa e efeito, modelagem quantitativa e critérios objetivos.',
  },
  LIN: {
    name: 'Linguística',
    quadrants: ['T', 'R'],
    circuit: 'Hemisfério Esquerdo + Límbico Direito · Articulação Verbal',
    role: 'Precisão semântica, narrativa persuasiva e clareza na transmissão de ideias.',
  },
  SPA: {
    name: 'Espacial-Visual',
    quadrants: ['L'],
    circuit: 'Cortical Direito (Liberdade) · Córtex Parietal-Occipital',
    role: 'Visão panorâmica, antecipação arquitetural de cenários e pensamento por imagens.',
  },
  MUS: {
    name: 'Musical-Auditiva',
    quadrants: ['R', 'L'],
    circuit: 'Límbico Direito (Relacionamento) & Córtex Temporal Direito',
    role: 'Sensibilidade aguda a ritmo, cadência emocional, tom de voz e reconhecimento de padrões sonoros.',
  },
  KIN: {
    name: 'Corporal-Cinestésica',
    quadrants: ['E', 'T'],
    circuit: 'Cerebelo, Córtex Motor & Límbico Esquerdo (Estrutura)',
    role: 'Aprendizagem pelo fazer real, coordenação prática e resposta física sob demanda.',
  },
  INTER: {
    name: 'Interpessoal',
    quadrants: ['R'],
    circuit: 'Límbico Direito (Relacionamento) · Rede de Empatia Social',
    role: 'Leitura precisa de intenções, mediação de conflitos e sintonia com grupos.',
  },
  INTRA: {
    name: 'Intrapessoal',
    quadrants: ['E', 'R'],
    circuit: 'Córtex Pré-Frontal Medial & Sistema Límbico · Autorreflexão',
    role: 'Autoconsciência elevada, autogestão emocional e clareza de propósitos.',
  },
};

export interface SeiBrainIntegrationSummary {
  primaryQuadrant: DimensionKey;
  primaryQuadrantName: string;
  primaryRegion: BrainRegionInfo;
  secondaryQuadrant?: DimensionKey;
  varkModalities: VarkModality[];
  varkLabels: string[];
  hasDirectVarkSynergy: boolean;
  varkIntegrationHeadline: string;
  varkIntegrationNarrative: string;
  varkPracticalAction: string;
  kolbKey: string;
  kolbTitle: string;
  hasDirectKolbSynergy: boolean;
  kolbNarrative: string;
  topGardnerNodes: Array<{
    key: GardnerIntelligence;
    score: number;
    name: string;
    circuit: string;
    role: string;
    alignedWithBrain: boolean;
  }>;
  synergyScore: number;
  executiveSynthesis: string;
  practicalPlaybook: Array<{
    title: string;
    description: string;
  }>;
}

function parseVarkModalities(varkKey: string, scores: { V: number; A: number; R: number; K: number }): VarkModality[] {
  if (varkKey === 'BALANCED') {
    const sorted = (Object.entries(scores) as [VarkModality, number][]).sort((a, b) => b[1] - a[1]);
    return sorted.slice(0, 2).map(([k]) => k);
  }
  const tokens = varkKey.split('+').filter((t): t is VarkModality => ['V', 'A', 'R', 'K'].includes(t));
  if (tokens.length > 0) return tokens;
  const fallback = (Object.entries(scores) as [VarkModality, number][]).sort((a, b) => b[1] - a[1]);
  return [fallback[0]?.[0] || 'V'];
}

export function buildSeiBrainIntegration(
  results: ScoreSummary,
  seiResult: MentalSeiData
): SeiBrainIntegrationSummary {
  const primaryQuadrant: DimensionKey = results.predominant[0] || 'T';
  const secondaryQuadrant: DimensionKey | undefined =
    results.secondary[0] || results.predominant[1];
  const primaryMeta = DIMENSIONS_METADATA[primaryQuadrant];
  const primaryRegion = BRAIN_REGION_MAP[primaryQuadrant];

  const varkModalities = parseVarkModalities(seiResult.varkKey, seiResult.varkScores);
  const primaryVarkModality = varkModalities[0] || 'V';
  const primaryVarkProfile = VARK_NEURAL_PROFILES[primaryVarkModality];
  const secondaryVarkProfile = varkModalities[1]
    ? VARK_NEURAL_PROFILES[varkModalities[1]]
    : null;

  const activeQuadrants = [primaryQuadrant, ...(secondaryQuadrant ? [secondaryQuadrant] : [])];
  const hasDirectVarkSynergy = varkModalities.some((mod) =>
    VARK_NEURAL_PROFILES[mod].alignedBrainQuadrants.includes(primaryQuadrant)
  );

  const varkLabels =
    seiResult.varkKey === 'BALANCED'
      ? ['Multimodal Equilibrado (V+A+R+K)']
      : varkModalities.map((m) => `${VARK_NEURAL_PROFILES[m].label} (${m})`);

  const varkIntegrationHeadline = hasDirectVarkSynergy
    ? `Sinergia Direta: Canal ${varkLabels.join(' + ')} potencializa seu quadrante ${primaryMeta.name}`
    : `Ponte Neuro-Cognitiva: Canal ${varkLabels.join(' + ')} expande seu quadrante ${primaryMeta.name}`;

  const varkIntegrationNarrative = hasDirectVarkSynergy
    ? `${primaryVarkProfile.neuralMechanism} Como sua dominância cerebral principal está em ${primaryMeta.name} (${primaryRegion.regionLabel}), há alinhamento natural entre a forma como seu cérebro capta estímulos e como ele decide e resolve problemas.`
    : `${primaryVarkProfile.neuralMechanism} Embora sua dominância cerebral principal opere em ${primaryMeta.name} (${primaryRegion.regionLabel}), seu canal sensorial ${primaryVarkProfile.label} atua como uma ponte preciosa: ele ativa ${primaryVarkProfile.primaryCorticalArea}, ampliando seu alcance para além da preferência cerebral automática.${
        primaryVarkModality === 'A'
          ? ' Em especial, sua preferência Auditiva conecta o raciocínio do dia a dia à sensibilidade de escuta e prosódia do Límbico Direito.'
          : ''
      }`;

  const varkPracticalAction = secondaryVarkProfile
    ? `${primaryVarkProfile.studyAndWorkBoost} Como você também pontua alto em ${secondaryVarkProfile.label}, alterne os dois formatos em projetos longos para evitar fadiga cognitiva.`
    : primaryVarkProfile.studyAndWorkBoost;

  const kolbKey = resolveEffectiveKolbKey(seiResult.kolbKey, seiResult.kolbScores);
  const kolbMeta = getKolbDisplayInfo(kolbKey);
  const kolbSynergy = KOLB_BRAIN_SYNERGY[kolbKey] || KOLB_BRAIN_SYNERGY.ASSIMILATOR;
  const hasDirectKolbSynergy = kolbSynergy.idealQuadrants.includes(primaryQuadrant);

  const gardnerKeys = (
    Array.isArray(seiResult.gardnerKeys) && seiResult.gardnerKeys.length > 0
      ? seiResult.gardnerKeys
      : ['LOG', 'SPA']
  ) as GardnerIntelligence[];

  const topGardnerNodes = gardnerKeys.slice(0, 3).map((key) => {
    const info = GARDNER_NEURAL_MAP[key] || GARDNER_NEURAL_MAP.LOG;
    const alignedWithBrain = info.quadrants.some((q) => activeQuadrants.includes(q));
    return {
      key,
      score: Number(seiResult.gardnerScores?.[key] ?? 4.0),
      name: info.name,
      circuit: info.circuit,
      role: info.role,
      alignedWithBrain,
    };
  });

  const alignedCount =
    (hasDirectVarkSynergy ? 1 : 0) +
    (hasDirectKolbSynergy ? 1 : 0) +
    topGardnerNodes.filter((n) => n.alignedWithBrain).length;
  const synergyScore = Math.min(98, Math.round(62 + alignedCount * 9));

  const topG1 = topGardnerNodes[0];
  const topG2 = topGardnerNodes[1];

  const executiveSynthesis = `A leitura integrada revela que sua dominância cerebral em ${primaryMeta.name} (${results.percentages[primaryQuadrant].toFixed(
    1
  )}% · ${primaryRegion.regionLabel}) recebe informações preferencialmente pelo canal ${varkLabels.join(
    ' + '
  )}, processa vivências pelo estilo Kolb ${kolbMeta.badgePt} e expressa maior fluência nas inteligências ${
    topG1?.name || 'Lógico-Matemática'
  }${topG2 ? ` e ${topG2.name}` : ''}. ${
    hasDirectVarkSynergy
      ? 'Essa convergência reduz o atrito mental entre perceber, compreender e decidir.'
      : 'Essa combinação cria complementaridade neural: você capta o mundo por uma via sensorial distinta do seu eixo decisório dominante, ampliando sua versatilidade cognitiva.'
  }`;

  const practicalPlaybook = [
    {
      title: '1. Captação de Alto Rendimento (Entrada Sensorial × Córtex)',
      description: varkPracticalAction,
    },
    {
      title: '2. Conversão em Decisão (Kolb × Dominância Cerebral)',
      description: hasDirectKolbSynergy
        ? `Seu estilo ${kolbMeta.namePt} confirma seu quadrante ${primaryMeta.name}. Para evitar pontos cegos sob pressão, inclua intencionalmente uma etapa do quadrante oposto (${DIMENSIONS_METADATA[results.ranking[3].dimension].name}) antes de fechar decisões irreversíveis.`
        : `Seu ciclo ${kolbMeta.namePt} contrabalança sua dominância em ${primaryMeta.name}, trazendo equilíbrio entre reflexão/sentimento e execução. Use essa tensão positiva a seu favor em negociações e projetos multidisciplinares.`,
    },
    {
      title: '3. Alavancagem das Inteligências Dominantes',
      description: `Aplique sua força em ${topG1?.name || 'Lógico-Matemática'} (${topG1?.circuit}) como alavanca principal nas entregas da equipe${
        topG2 ? `, combinando-a com ${topG2.name} para comunicar e sustentar resultados com mais impacto` : ''
      }.`,
    },
  ];

  return {
    primaryQuadrant,
    primaryQuadrantName: primaryMeta.name,
    primaryRegion,
    secondaryQuadrant,
    varkModalities,
    varkLabels,
    hasDirectVarkSynergy,
    varkIntegrationHeadline,
    varkIntegrationNarrative,
    varkPracticalAction,
    kolbKey,
    kolbTitle: kolbSynergy.title,
    hasDirectKolbSynergy,
    kolbNarrative: kolbSynergy.connectionText,
    topGardnerNodes,
    synergyScore,
    executiveSynthesis,
    practicalPlaybook,
  };
}
