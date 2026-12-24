import { AVAILABLE_TESTS } from './registry';
import { DimensionId } from './types';
import { getBonusInstrumentByCometId } from '../bonus/data/catalog';

export interface CometTestCatalogSummary {
  id: string;
  name: string;
  shortName: string;
  dimensionId: DimensionId;
  dimensionName: string;
  summary: string;
  bestFor: string[];
  triggers: string[];
  requiresCRP: boolean;
  questionCount: number;
  estimatedMinutes: number;
}

interface RichTestMeta {
  bestFor: string[];
  triggers: string[];
  requiresCRP?: boolean;
}

const TEST_METADATA_MAP: Record<string, RichTestMeta> = {
  // COMPORTAMENTO
  disc: {
    bestFor: ['Comunicação e estilo de ação', 'Recrutamento e alocação de equipe', 'Autoconhecimento inicial'],
    triggers: ['comunicacao', 'vendas', 'perfil comportamental', 'equipe', 'time', 'alocacao', 'contratacao', 'acao'],
  },
  scarf: {
    bestFor: ['Segurança psicológica e feedback', 'Engajamento e clima organizacional', 'Liderança humanizada'],
    triggers: ['ameaca social', 'feedback', 'seguranca psicologica', 'autonomia', 'justica', 'status', 'clima', 'engajamento'],
  },
  tki: {
    bestFor: ['Mediação e resolução de conflitos', 'Negociação executiva', 'Diálogo em times sob atrito'],
    triggers: ['conflito', 'briga', 'atrito', 'negociacao', 'acordo', 'mediacao', 'divergencia', 'confronto'],
  },
  competencia_lideranca: {
    bestFor: ['Desenvolvimento de líderes e sucessores', 'Avaliação executiva 360° (Northouse)', 'Maturidade gerencial'],
    triggers: ['lideranca', 'gestor', 'diretor', 'gerencia', 'sucessao', 'delegacao', 'visao estrategica', 'executivo'],
  },
  mbti_integrado: {
    bestFor: ['Preferências psicológicas e estilo cognitivo', 'Vocação e sinergia em 7 dimensões', 'Autoconhecimento tipológico'],
    triggers: ['mbti', 'introvertido', 'extrovertido', 'intuicao', 'tomada de decisao', 'tipologia', 'personalidade'],
  },

  // ORIGEM
  bigfive: {
    bestFor: ['Mapeamento científico de personalidade (OCEAN-H)', 'Seleção de alta confiabilidade e ética (Honestidade-Humildade)', 'Desenvolvimento profundo'],
    triggers: ['personalidade', 'big five', 'big six', 'etica', 'disciplina', 'extroversao', 'neuroticismo', 'abertura'],
  },
  ysq: {
    bestFor: ['Padrões emocionais repetitivos e crenças centrais', 'Autossabotagem relacional profunda', 'Psicoterapia e mentoria profunda'],
    triggers: ['esquemas', 'abandono', 'rejeicao', 'perfeccionismo', 'crencas antigas', 'padrao repetitivo', 'terapia'],
  },
  apego: {
    bestFor: ['Qualidade de vínculos e confiança nas relações', 'Dinâmica de intimidade vs. distanciamento', 'Liderança relacional'],
    triggers: ['apego', 'relacionamento', 'ciume', 'medo de abandono', 'distancia afetiva', 'confianca', 'vinculo'],
  },
  triade: {
    bestFor: ['Avaliação de traços táticos, influência e risco ético (SD3)', 'Cargos de alta autonomia e poder', 'Governança corporativa'],
    triggers: ['manipulacao', 'poder', 'narcisismo', 'maquiavelismo', 'governanca', 'risco etico', 'influencia'],
  },
  origem_disc: {
    bestFor: ['Compreender raízes familiares no perfil DISC atual', 'Diferenciar perfil natural vs. adaptado até os 18 anos', 'Autoconhecimento biográfico'],
    triggers: ['infancia', 'familia', 'pais', 'origem', 'adaptacao', 'mascara comportamental', 'historia'],
  },

  // MENTALIDADE
  mapamental: {
    bestFor: ['Dominância cerebral integrada ao SEI 360° (VARK, Kolb, Gardner)', 'Estratégia de aprendizagem e raciocínio', 'Comunicação técnica vs. criativa'],
    triggers: ['aprendizagem', 'auditivo', 'visual', 'cerebro', 'raciocinio', 'foco', 'estudo', 'ensino', 'criatividade'],
  },
  mindset_top: {
    bestFor: ['Mentalidade de crescimento vs. fixa (Carol Dweck)', 'Superação do medo de errar e aprender continuamente', 'Cultura de inovação'],
    triggers: ['mindset', 'erro', 'fracasso', 'aprendizado continuo', 'inovacao', 'crenca limitante', 'crescimento'],
  },
  sabotadores: {
    bestFor: ['Autossabotagem mental e diálogo interno (Crítico + 9 cúmplices)', 'Presença atencional (MAAS)', 'Foco e produtividade sem ansiedade'],
    triggers: ['sabotador', 'autocritica', 'procrastinacao', 'culpa', 'mindfulness', 'atencao plena', 'distraido', 'perfeccionismo'],
  },
  ancoras: {
    bestFor: ['Escolha e transição de carreira (P³: RIASEC, CABIN e Âncoras de Schein)', 'Alinhamento vocacional e retenção de talentos'],
    triggers: ['carreira', 'transicao profissional', 'vocacao', 'trabalho', 'promocao', 'empreender', 'retencao', 'riasec'],
  },
  ipip_via_r: {
    bestFor: ['Descoberta das 24 forças assinatura e 6 virtudes', 'Engajamento pelo que há de melhor em si', 'Desenvolvimento positivo'],
    triggers: ['forcas de carater', 'virtudes', 'talentos', 'potencial', 'qualidades', 'orgulho positivo'],
  },

  // EMOCIONAL
  ie: {
    bestFor: ['Inteligência emocional no trabalho e na vida', 'Empatia, automotivação e gestão de relações', 'Liderança empática'],
    triggers: ['inteligencia emocional', 'empatia', 'social', 'automotivacao', 'emocoes', 'sensibilidade'],
  },
  ders: {
    bestFor: ['Controle emocional e manejo de impulsos sob estresse (DERS-36 + Autorregulação)', 'Lidar com raiva, reatividade e bloqueios'],
    triggers: ['desregulacao', 'impulso', 'explosao', 'descontrole', 'autorregulacao', 'estresse agudo', 'calma'],
  },
  peap: {
    bestFor: ['Capital psicológico (HERO), otimismo realista e perseverança', 'Metas desafiadoras e alta performance sustentável'],
    triggers: ['otimismo', 'esperanca', 'realizacoes', 'autoeficacia', 'metas', 'desanimo', 'pessimismo'],
  },
  perma: {
    bestFor: ['Bem-estar integral (Seligman) e índice WHO-5', 'Equilíbrio entre prazer, engajamento, sentido e conquistas'],
    triggers: ['bem-estar', 'felicidade', 'florescimento', 'vazio', 'rotina', 'sentido', 'saude'],
  },
  eneagrama: {
    bestFor: ['Motivações inconscientes, medos centrais e caminhos de integração', 'Leitura profunda dos 9 arquétipos e asas'],
    triggers: ['eneagrama', 'motivacao profunda', 'medo basico', 'arquetipo', 'integracao', 'estresse'],
  },

  // TEMPERAMENTO
  temperamento: {
    bestFor: ['Natureza emocional inata (4 Temperamentos + Cromático Typix)', 'Autoconhecimento acessível e visual'],
    triggers: ['temperamento', 'colerico', 'sanguineo', 'fleumatico', 'melancolico', 'essencia', 'inata'],
  },
  tci: {
    bestFor: ['Temperamento psicobiológico e maturidade de caráter (Cloninger)', 'Autodirecionamento e cooperação'],
    triggers: ['cloninger', 'novidade', 'evitacao de dano', 'autodirecionamento', 'cooperacao', 'maturidade'],
  },
  kts: {
    bestFor: ['Papéis de temperamento de Keirsey (Artesão, Guardião, Idealista, Racional)', 'Dinâmica de papéis em equipe'],
    triggers: ['keirsey', 'papel social', 'idealista', 'racional', 'guardiao', 'artesao'],
  },
  reacao: {
    bestFor: ['Padrão de reação à frustração e contrariedades', 'Resiliência prática frente a obstáculos do dia a dia'],
    triggers: ['frustracao', 'contrariedade', 'obstaculo', 'impaciencia', 'desistencia', 'critica'],
  },
  neurotemperamento: {
    bestFor: ['Sensibilidade neurosensorial, freio preventivo (BIS) e aceleração (BAS)', 'Controle de impulso e sobrecarga de estímulos'],
    triggers: ['hiperestimulo', 'barulho', 'sensibilidade', 'impulsividade', 'cautela', 'sistema nervoso'],
  },

  // BÔNUS AUTOCONHECIMENTO
  roda_vida_competencias: {
    bestFor: [
      'Autoavaliação completa de si mesmo reunindo vida pessoal e competências comportamentais',
      'Identificar desalinhamentos entre pilares de vida (12 áreas) e práticas diárias (12 competências)',
      'Montar Plano de Desenvolvimento Individual (PDI) com prioridades claras',
    ],
    triggers: [
      'roda da vida',
      'roda das competencias',
      'equilibrio de vida',
      'autoavaliacao',
      'pilares da vida',
      'competencias comportamentais',
      'pdi',
    ],
  },
  bonus_comet_autoestima: {
    bestFor: ['Autoestima global e redução da autocrítica severa'],
    triggers: ['autoestima', 'inseguranca', 'valor proprio', 'autoimagem'],
  },
  bonus_comet_satisfacao_vida: {
    bestFor: ['Avaliação de satisfação com a trajetória atual de vida'],
    triggers: ['satisfacao', 'vida', 'balanco pessoal', 'plenitude'],
  },
  bonus_comet_conexao_social: {
    bestFor: ['Senso de pertencimento, rede de apoio e isolamento subjetivo'],
    triggers: ['solidao', 'amizades', 'pertencimento', 'isolamento'],
  },
  bonus_comet_relacao_afetiva: {
    bestFor: ['Sintonia, diálogo e saúde percebida no relacionamento afetivo'],
    triggers: ['casal', 'parceiro', 'relacionamento amoroso', 'namoro', 'casamento'],
  },
  bonus_comet_engajamento_analitico: {
    bestFor: ['Afinidade por problemas complexos e curiosidade intelectual'],
    triggers: ['analitico', 'complexidade', 'estudo', 'pesquisa', 'curiosidade'],
  },
  bonus_comet_resiliencia: {
    bestFor: ['Velocidade de recuperação após crises e firmeza sob pressão'],
    triggers: ['resiliencia', 'pressao', 'crise', 'recuperacao'],
  },
  bonus_comet_proposito: {
    bestFor: ['Clareza de direção, valores inegociáveis e sentido no trabalho'],
    triggers: ['proposito', 'valores', 'sentido', 'direcao', 'agenda'],
  },
  bonus_dons_espirituais: {
    bestFor: ['Identificação e desenvolvimento dos 20 dons espirituais, ministeriais e operacionais'],
    triggers: [
      'dons espirituais',
      'dons ministeriais',
      'dons operacionais',
      'escola de dons',
      'ministerio',
      'servico cristao',
      'profecia',
      'profeta',
      'mestre',
      'ensino',
      'pastor',
      'evangelista',
      'apostolo',
      'misericordia',
      'generosidade',
      'linguas',
      'discernimento',
    ],
  },
  bonus_ipip_locus: {
    bestFor: ['Autoria interna vs. atribuição ao acaso ou terceiros'],
    triggers: ['protagonismo', 'locus', 'vitimismo', 'autoria', 'controle'],
  },
  bonus_brief_cope: {
    bestFor: ['Mapeamento das 14 estratégias de enfrentamento ao estresse'],
    triggers: ['coping', 'enfrentamento', 'estresse', 'esquiva', 'planejamento'],
  },

  // BÔNUS PROFISSIONAL CRP / CRM
  bonus_phq4: {
    bestFor: ['Triagem rápida de 1 minuto para ansiedade e humor deprimido'],
    triggers: ['triagem rapida', 'ansiedade', 'humor', 'consulta inicial'],
    requiresCRP: true,
  },
  bonus_phq9: {
    bestFor: ['Rastreamento estruturado de sintomas depressivos (CRP/CRM)'],
    triggers: ['depressao', 'tristeza profunda', 'anedonia', 'desanimo clinico', 'sono', 'phq9'],
    requiresCRP: true,
  },
  bonus_gad7: {
    bestFor: ['Rastreamento de ansiedade generalizada e preocupação excessiva'],
    triggers: ['ansiedade', 'preocupacao', 'nervosismo', 'gad7', 'panico'],
    requiresCRP: true,
  },
  bonus_dass21: {
    bestFor: ['Diferenciação clínica entre Depressão, Ansiedade e Estresse'],
    triggers: ['estresse', 'ansiedade', 'depressao', 'dass21', 'sobrecarga clinica'],
    requiresCRP: true,
  },
  bonus_cbi: {
    bestFor: ['Diagnóstico de Burnout Pessoal, no Trabalho e com Clientes'],
    triggers: ['burnout', 'esgotamento', 'exaustao profissional', 'fadiga cronica', 'trabalho'],
    requiresCRP: true,
  },
  bonus_whoqol_bref: {
    bestFor: ['Qualidade de vida OMS em 4 domínios (Físico, Psicológico, Social, Ambiente)'],
    triggers: ['qualidade de vida', 'saude fisica', 'ambiente', 'whoqol', 'oms'],
    requiresCRP: true,
  },
  bonus_asrs6: {
    bestFor: ['Triagem clínica de TDAH em adultos (OMS)'],
    triggers: ['tdah', 'desatencao', 'hiperatividade', 'foco clinico', 'asrs'],
    requiresCRP: true,
  },
  bonus_pcl5: {
    bestFor: ['Avaliação clínica detalhada de estresse pós-traumático (DSM-5)'],
    triggers: ['trauma', 'tept', 'flashback', 'pcl5'],
    requiresCRP: true,
  },
  bonus_pc_ptsd_5: {
    bestFor: ['Triagem breve de exposição traumática'],
    triggers: ['trauma', 'ptsd', 'triagem trauma'],
    requiresCRP: true,
  },
  bonus_gds15: {
    bestFor: ['Rastreamento de humor depressivo para público 60+'],
    triggers: ['idoso', 'geriatria', 'terceira idade', '60+'],
    requiresCRP: true,
  },
  bonus_audit: {
    bestFor: ['Triagem OMS de consumo de álcool e risco clínico'],
    triggers: ['alcool', 'bebida', 'dependencia', 'audit'],
    requiresCRP: true,
  },
  bonus_cesd: {
    bestFor: ['Avaliação semanal de humor depressivo e afeto positivo'],
    triggers: ['humor semanal', 'depressao', 'cesd'],
    requiresCRP: true,
  },
  bonus_k10: {
    bestFor: ['Sofrimento psicológico global nos últimos 30 dias'],
    triggers: ['sofrimento psicologico', 'angustia', 'k10'],
    requiresCRP: true,
  },
  bonus_phq15: {
    bestFor: ['Sintomas somáticos e queixas físicas associadas ao estresse'],
    triggers: ['somatizacao', 'dor fisica', 'fadiga', 'sintomas fisicos'],
    requiresCRP: true,
  },
  bonus_comet_ansiedade_estado: {
    bestFor: ['Tensão e ansiedade momentânea no instante da consulta'],
    triggers: ['ansiedade agora', 'crise aguda', 'estado atual'],
    requiresCRP: true,
  },
  bonus_comet_alimentacao_sono: {
    bestFor: ['Relação com alimentação, imagem corporal e privação de sono'],
    triggers: ['sono', 'insonia', 'alimentacao', 'compulsao alimentar', 'imagem corporal'],
    requiresCRP: true,
  },
  bonus_comet_comunicacao_social: {
    bestFor: ['Esforço social, camuflagem e rigidez de rotina/hiperfoco'],
    triggers: ['camuflagem social', 'rigidez rotina', 'hiperfoco', 'neurodivergencia'],
    requiresCRP: true,
  },
};

export const ALL_COMET_TESTS_SUMMARY: CometTestCatalogSummary[] = AVAILABLE_TESTS.map((test) => {
  const meta = TEST_METADATA_MAP[test.id];
  const bonusEntry = test.id.startsWith('bonus_')
    ? getBonusInstrumentByCometId(test.id)
    : undefined;
  const requiresCRP = Boolean(meta?.requiresCRP || bonusEntry?.library === 'professional');

  return {
    id: test.id,
    name: test.name,
    shortName: test.shortName,
    dimensionId: test.dimensionId,
    dimensionName: test.dimensionName,
    summary: test.description,
    bestFor: meta?.bestFor || [test.description],
    triggers: meta?.triggers || [test.shortName.toLowerCase(), test.dimensionName.toLowerCase()],
    requiresCRP,
    questionCount: test.questionCount,
    estimatedMinutes: test.estimatedMinutes,
  };
});

export function getTestSummaryById(testId: string): CometTestCatalogSummary | undefined {
  return ALL_COMET_TESTS_SUMMARY.find((t) => t.id === testId);
}

export function getCatalogPromptForAI(): string {
  return ALL_COMET_TESTS_SUMMARY.map(
    (t) =>
      `- id: "${t.id}" | nome: "${t.name}" | dimensão: "${t.dimensionName}" | CRP/CRM: ${
        t.requiresCRP ? 'SIM' : 'NAO'
      } | tempo: ~${t.estimatedMinutes}min (${t.questionCount} itens) | resumo: ${t.summary} | ideal_para: ${t.bestFor.join(
        '; '
      )}`
  ).join('\n');
}
