import { DimensionId } from '../tests/types';
import { getTestDefinition } from '../tests/registry';

export interface ReportChapterDefinition {
  id: DimensionId;
  order: number;
  title: string;
  subtitle: string;
  accentHex: string;
}

export const REPORT_CHAPTERS_ORDER: ReportChapterDefinition[] = [
  {
    id: 'comportamento',
    order: 1,
    title: 'COMPORTAMENTO',
    subtitle: 'Como ajo.',
    accentHex: '#F26522',
  },
  {
    id: 'origem',
    order: 2,
    title: 'ORIGEM',
    subtitle: 'Como sou.',
    accentHex: '#8B5CF6',
  },
  {
    id: 'mentalidade',
    order: 3,
    title: 'MENTALIDADE',
    subtitle: 'Como penso.',
    accentHex: '#06B6D4',
  },
  {
    id: 'emocional',
    order: 4,
    title: 'EMOCIONAL',
    subtitle: 'Inteligência e equilíbrio emocional.',
    accentHex: '#F43F5E',
  },
  {
    id: 'temperamento',
    order: 5,
    title: 'TEMPERAMENTO',
    subtitle: 'Como reajo.',
    accentHex: '#10B981',
  },
  {
    id: 'bonus',
    order: 6,
    title: 'BÔNUS',
    subtitle: 'Instrumentos complementares.',
    accentHex: '#D97706',
  },
];

export interface InstrumentExplanationMeta {
  shortSummary: string;
  expandedDescription: string;
  whatItReveals: string[];
}

export const INSTRUMENT_EXPLANATIONS: Record<string, InstrumentExplanationMeta> = {
  disc: {
    shortSummary:
      'Mapeia seus padrões observáveis de ação, comunicação, tomada de decisão e resposta a desafios.',
    expandedDescription:
      'O DISC — Perfil Comportamental analisa como você tende a agir em diferentes contextos a partir de quatro fatores complementares: Dominância (D), Influência (I), Estabilidade (S) e Conformidade (C). Também distingue seu estilo natural do adaptado e evidencia forças de atuação.',
    whatItReveals: [
      'Tendência de ritmo, foco em resultados e tomada de decisão',
      'Estilo de comunicação, influência e colaboração em equipe',
      'Forças comportamentais e possíveis ajustes sob pressão',
    ],
  },
  scarf: {
    shortSummary:
      'Identifica o que mais gera senso de ameaça ou recompensa social nas suas interações e no trabalho.',
    expandedDescription:
      'O SCARF — Motivadores Sociais avalia cinco domínios neurocomportamentais que influenciam diretamente engajamento, segurança psicológica e colaboração: Status, Certeza, Autonomia, Relacionamento e Justiça.',
    whatItReveals: [
      'Quais gatilhos sociais ampliam sua motivação e foco',
      'Situações capazes de ativar resistência ou alerta defensivo',
      'Condições de ambiente mais favoráveis para sua alta performance',
    ],
  },
  tki: {
    shortSummary:
      'Avalia como você costuma se posicionar diante de divergências, negociações e conflitos.',
    expandedDescription:
      'O TKI — Gestão de Conflitos compara cinco estratégias clássicas (Competição, Colaboração, Compromisso, Abstenção e Acomodação) cruzando assertividade e cooperatividade para mostrar seus recursos predominantes e subutilizados.',
    whatItReveals: [
      'Postura espontânea em situações de tensão ou impasse',
      'Equilíbrio entre defender interesses próprios e preservar vínculos',
      'Estilos alternativos úteis para negociações complexas',
    ],
  },
  competencia_lideranca: {
    shortSummary:
      'Retrata suas competências, estilos e práticas de liderança em seis macro-áreas integradas.',
    expandedDescription:
      'O Liderança — Perfil de Competências reúne 13 instrumentos fundamentados em Peter G. Northouse para oferecer uma visão ampla de habilidades técnicas, humanas e conceituais, flexibilidade situacional, qualidade das relações, visão, liderança servidora e práticas inclusivas.',
    whatItReveals: [
      'Principais forças de liderança e potenciais pontos cegos',
      'Capacidade de adaptar estilo conforme maturidade do time',
      'Qualidade de delegação, feedback, conflitos e visão estratégica',
    ],
  },
  mbti_integrado: {
    shortSummary:
      'Mapeia preferências cognitivas de energia, percepção, decisão e organização do cotidiano.',
    expandedDescription:
      'O MBTI Integrado — Preferências de Personalidade cruza duas escalas complementares (OEJTS 1.2 e MBTI-40) para oferecer leitura consistente das quatro dicotomias clássicas e suas implicações práticas na rotina e no trabalho.',
    whatItReveals: [
      'Como você recarrega energia e processa informações',
      'Critérios prioritários na tomada de decisão',
      'Preferências de estrutura, planejamento e flexibilidade',
    ],
  },
  bigfive: {
    shortSummary:
      'Avalia traços estruturais da personalidade em seis grandes dimensões e múltiplas facetas.',
    expandedDescription:
      'O BIG SIX — Traços de Personalidade amplia o modelo dos Cinco Grandes Fatores com a dimensão Honestidade-Humildade (HEXACO/OCEAN-H). Mede Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade com detalhamento em facetas.',
    whatItReveals: [
      'Disposições mais estáveis da sua personalidade ao longo do tempo',
      'Sensibilidade emocional, organização, sociabilidade e abertura ao novo',
      'Nuances de integridade, modéstia e estilo interpessoal',
    ],
  },
  ysq: {
    shortSummary:
      'Identifica crenças centrais e padrões emocionais aprendidos que podem influenciar escolhas atuais.',
    expandedDescription:
      'O YSQ-S3 — Crenças e Padrões Emocionais investiga 18 esquemas iniciais distribuídos em cinco domínios existenciais, auxiliando a reconhecer lentes recorrentes através das quais você interpreta relações, desempenho e limites.',
    whatItReveals: [
      'Crenças profundas que ganham força em momentos de pressão',
      'Padrões repetitivos de autocrítica, dependência ou hipervigilância',
      'Temas valiosos para autoconsciência e desenvolvimento pessoal',
    ],
  },
  apego: {
    shortSummary:
      'Explora como você constrói vínculos, confia, pede apoio e lida com proximidade ou distância.',
    expandedDescription:
      'O Origem e Apego Adulto — Vínculos e Padrões Afetivos analisa tendências nos estilos de apego adulto (Seguro, Ansioso, Evitativo e Desorganizado), esclarecendo como suas expectativas relacionais moldam comunicação e segurança afetiva.',
    whatItReveals: [
      'Nível de conforto com intimidade, autonomia e interdependência',
      'Reações diante de distanciamento, crítica ou conflito afetivo',
      'Caminhos para construir vínculos mais estáveis e seguros',
    ],
  },
  triade: {
    shortSummary:
      'Examina traços estratégicos de autoafirmação, busca por influência e frieza emocional sob pressão.',
    expandedDescription:
      'O SD3 — Tríade Obscura da Personalidade avalia Maquiavelismo, Narcisismo e Psicopatia subclínica em nível não clínico, ajudando a observar como competitividade, autoconfiança e estilo tático impactam decisões e liderança.',
    whatItReveals: [
      'Intensidade de traços táticos e foco em influência social',
      'Potenciais excessos que podem desgastar confiança em equipe',
      'Pontos de atenção para ética, escuta e empatia prática',
    ],
  },
  origem_disc: {
    shortSummary:
      'Conecta suas referências familiares da formação ao modo como seu perfil comportamental se expressa hoje.',
    expandedDescription:
      'O ORIGEM DISC — Influências Familiares na Formação do Perfil investiga vivências até os 18 anos, espelhamentos, contrastes e adaptações aprendidas, colocando sua história em diálogo com seu perfil DISC atual.',
    whatItReveals: [
      'Comportamentos herdados por modelagem ou construídos por contraste',
      'Adaptações desenvolvidas para pertencer ou se proteger',
      'Oportunidades de atualizar respostas que hoje já não servem',
    ],
  },
  mapamental: {
    shortSummary:
      'Integra estilo de pensamento, dominância cerebral e preferências de aprendizagem.',
    expandedDescription:
      'O Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem une dominância cerebral aos modelos VARK, Kolb e múltiplas inteligências de Gardner para revelar como você raciocina, aprende e resolve problemas.',
    whatItReveals: [
      'Predominância entre análise, planejamento, empatia e visão sistêmica',
      'Canais e formatos mais eficazes para absorver novos conteúdos',
      'Inteligências mais desenvolvidas e áreas de expansão cognitiva',
    ],
  },
  mindset_top: {
    shortSummary:
      'Avalia o quanto você enxerga talentos e capacidades como desenvolvíveis diante de desafios e erros.',
    expandedDescription:
      'O Mindset de Crescimento — Mentalidade de Desenvolvimento percorre dez dimensões inspiradas em Carol Dweck para mapear crenças sobre esforço, feedback, erro, persistência e aprendizado contínuo.',
    whatItReveals: [
      'Áreas em que sua mentalidade já favorece evolução ativa',
      'Gatilhos que aproximam você de uma postura mais fixa ou defensiva',
      'Frentes práticas para fortalecer abertura ao feedback e desafio',
    ],
  },
  sabotadores: {
    shortSummary:
      'Mapeia padrões mentais automáticos que drenam energia e o seu grau atual de autoconsciência atencional.',
    expandedDescription:
      'O MAAS Sabotadores — Padrões Mentais e Autoconsciência identifica o Crítico e os nove padrões sabotadores aliados, combinando essa leitura com o nível de atenção plena no cotidiano (base MAAS).',
    whatItReveals: [
      'Vozes internas recorrentes que sabotam foco e leveza',
      'Grau de presença mental para perceber reações no automático',
      'Estratégias concretas de pausa, reenquadramento e escolha consciente',
    ],
  },
  ancoras: {
    shortSummary:
      'Conecta interesses profissionais, vocação prática e critérios que dão sentido à sua carreira.',
    expandedDescription:
      'O P³ — Perfil Profissional e Potencial de Carreira integra RIASEC (Holland), interesses básicos CABIN e Âncoras de Carreira de Edgar Schein para apoiar escolhas de trajetória, transição e posicionamento.',
    whatItReveals: [
      'Ambientes e atividades que mais geram engajamento genuíno',
      'Valores de carreira inegociáveis nas suas decisões profissionais',
      'Alinhamento entre papel atual, talentos e potencial futuro',
    ],
  },
  ipip_via_r: {
    shortSummary:
      'Destaca suas forças de caráter assinatura e as virtudes que mais sustentam seu melhor desempenho.',
    expandedDescription:
      'O VIA 24 — 24 Forças de Caráter e 6 Virtudes organiza 24 qualidades positivas em seis virtudes universais, ajudando você a reconhecer e aplicar intencionalmente seus recursos morais e relacionais mais autênticos.',
    whatItReveals: [
      'Forças assinatura que produzem energia e autenticidade',
      'Virtudes mais presentes no seu estilo de contribuição',
      'Recursos menos acionados que podem equilibrar desafios atuais',
    ],
  },
  ie: {
    shortSummary:
      'Mede sua habilidade de perceber, compreender e gerenciar emoções em si e nas relações.',
    expandedDescription:
      'O IE — Inteligência Emocional avalia cinco pilares práticos: Autoconsciência, Gestão Emocional, Automotivação, Empatia e Habilidade Social, oferecendo retrato claro de maturidade socioemocional.',
    whatItReveals: [
      'Facilidade para nomear e manejar estados emocionais',
      'Consistência interna para sustentar metas diante de obstáculos',
      'Qualidade de escuta empática e manejo de relações',
    ],
  },
  ders: {
    shortSummary:
      'Analisa como você regula emoções intensas, mantém o autocontrole e preserva clareza sob estresse.',
    expandedDescription:
      'O Autorregulação DERS-36 — Regulação Emocional e Autocontrole integra a escala DERS-36 a indicadores executivos de autorregulação comportamental, apontando onde a recuperação emocional flui bem e onde exige mais suporte.',
    whatItReveals: [
      'Acesso a estratégias funcionais diante de desconforto emocional',
      'Impacto do estresse na clareza mental e no controle de impulsos',
      'Frentes prioritárias para ampliar estabilidade e autocontrole',
    ],
  },
  peap: {
    shortSummary:
      'Mapeia otimismo, positividade, estilo explicativo e capital psicológico voltado à realização.',
    expandedDescription:
      'O PEAP — Mentalidade de Realização Pessoal combina P-Scale, ELOT, ASQ e PCQ-24 (HERO: Esperança, Eficácia, Resiliência e Otimismo) para retratar como você interpreta reveses e sustenta confiança no futuro.',
    whatItReveals: [
      'Nível atual de esperança, autoeficácia, resiliência e otimismo',
      'Modo como você explica conquistas e contratempos no dia a dia',
      'Alavancas psicológicas para sustentar metas desafiadoras',
    ],
  },
  perma: {
    shortSummary:
      'Avalia bem-estar, engajamento, qualidade dos vínculos, sentido e senso de realização.',
    expandedDescription:
      'O PERMA — Bem-Estar e Florescimento reúne os cinco pilares de Martin Seligman (Emoções Positivas, Engajamento, Relacionamentos, Significado e Realização) junto a indicadores complementares de saúde percebida e bem-estar WHO-5.',
    whatItReveals: [
      'Fontes reais de vitalidade e satisfação na rotina atual',
      'Possíveis sinais de desgaste, sobrecarga ou desconexão',
      'Equilíbrio global entre desempenho e qualidade de vida',
    ],
  },
  eneagrama: {
    shortSummary:
      'Identifica motivações profundas, medos centrais, estilo de atenção e caminhos de integração pessoal.',
    expandedDescription:
      'O Eneagrama — Personalidade e Autoconhecimento explora os nove tipos, a asa predominante, os centros de inteligência e as dinâmicas de estresse e integração, trazendo profundidade motivacional ao autoconhecimento.',
    whatItReveals: [
      'Motivação central por trás das suas prioridades e hábitos',
      'Como seu padrão tende a se comportar no estresse e no equilíbrio',
      'Direções práticas de amadurecimento e flexibilidade emocional',
    ],
  },
  temperamento: {
    shortSummary:
      'Retrata sua predisposição clássica de energia, ritmo, sensibilidade e expressão emocional.',
    expandedDescription:
      'O 4 Temperamentos — Perfil dos Temperamentos integra a leitura clássica (Colérico, Sanguíneo, Fleumático e Melancólico) à síntese cromática Typix Discovery, evidenciando traços mais espontâneos de reação.',
    whatItReveals: [
      'Tendência natural de ritmo, expressividade e estabilidade',
      'Combinação predominante entre força de ação e sensibilidade',
      'Dicas para harmonizar reações em ambientes exigentes',
    ],
  },
  tci: {
    shortSummary:
      'Diferencia inclinações temperamentais mais inatas de dimensões de caráter desenvolvidas ao longo da vida.',
    expandedDescription:
      'O TCI — Temperamento e Caráter baseia-se no modelo de Robert Cloninger, analisando quatro dimensões de temperamento e três de caráter para conectar reatividade natural a maturidade pessoal e propósito.',
    whatItReveals: [
      'Equilíbrio entre busca por novidade, cautela e persistência',
      'Grau de autodirecionamento e cooperatividade no cotidiano',
      'Caminhos de desenvolvimento para alinhar natureza e escolhas',
    ],
  },
  kts: {
    shortSummary:
      'Apresenta seu temperamento psicológico e papel característico nas relações, no foco e na entrega.',
    expandedDescription:
      'O KTS-II — Tipos Psicológicos e Temperamentais segue a estrutura de David Keirsey (70 itens) para mapear os quatro grandes temperamentos (SP, SJ, NF e NT) e os papéis correspondentes.',
    whatItReveals: [
      'Estilo predominante de resolver problemas e organizar recursos',
      'Papel natural que você tende a assumir em grupos e projetos',
      'Ambientes que melhor potencializam suas qualidades',
    ],
  },
  reacao: {
    shortSummary:
      'Mapeia como você reage diante de obstáculos, erros, demoras e situações que contrariam expectativas.',
    expandedDescription:
      'O Frustração — Padrões de Reação à Frustração avalia oito dimensões comportamentais frente a contrariedades em situações cotidianas, acompanhadas de direcionamentos práticos para ampliar tolerância e resposta construtiva.',
    whatItReveals: [
      'Reações imediatas quando algo foge do planejado',
      'Grau de tolerância à espera, ao limite e à crítica',
      'Ações práticas para substituir reatividade por estratégia',
    ],
  },
  neurotemperamento: {
    shortSummary:
      'Investiga sensibilidade a recompensas e alertas, controle de impulsos e reatividade sensorial.',
    expandedDescription:
      'O Perfil Neurotemperamental (BIS/BAS) — Sensibilidade, Impulsividade e Reatividade integra três blocos sobre aproximação/inibição comportamental, autorregulação de impulso e sensibilidade ao ambiente.',
    whatItReveals: [
      'Força relativa dos sistemas de motivação (BAS) e cautela (BIS)',
      'Grau de facilidade para frear respostas impulsivas',
      'Sensibilidade a estímulos externos e necessidade de pausa',
    ],
  },
};

export function splitOfficialTestName(fullName: string): {
  primaryName: string;
  complementaryName: string | null;
} {
  const parts = fullName.split(/\s+[—–-]\s+/);
  if (parts.length >= 2) {
    return {
      primaryName: parts[0].trim(),
      complementaryName: parts.slice(1).join(' — ').trim() || null,
    };
  }
  return {
    primaryName: fullName.trim(),
    complementaryName: null,
  };
}

export function getInstrumentExplanation(
  normalizedTestId: string,
  fallbackDescription?: string
): InstrumentExplanationMeta {
  const found = INSTRUMENT_EXPLANATIONS[normalizedTestId];
  if (found) return found;

  const def = getTestDefinition(normalizedTestId);
  const desc =
    fallbackDescription ||
    def?.description ||
    'Instrumento complementar do Assessment COMET voltado à ampliação da sua autoconsciência.';

  return {
    shortSummary: desc,
    expandedDescription: `${desc} Este relatório preserva a estrutura original do instrumento e pode ser consultado de forma integrada com as demais avaliações concluídas no seu mapa.`,
    whatItReveals: [
      'Leitura estruturada dos indicadores avaliados por este instrumento',
      'Pontos de atenção e recursos relevantes para seu momento atual',
      'Base concreta para dialogar com o IAN e cruzar com outras áreas',
    ],
  };
}
