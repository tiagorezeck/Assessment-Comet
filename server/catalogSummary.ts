// Self-contained server-side catalog summary generated from src/modules/tests/catalogSummary.ts
// Zero imports into src/ so Node.js ESM and Vercel serverless functions never fail on extensionless TS imports.

export interface CometTestCatalogSummary {
  id: string;
  name: string;
  shortName: string;
  dimensionId: string;
  dimensionName: string;
  summary: string;
  bestFor: string[];
  triggers: string[];
  requiresCRP: boolean;
  questionCount: number;
  estimatedMinutes: number;
}

export const ALL_COMET_TESTS_SUMMARY: CometTestCatalogSummary[] = [
  {
    "id": "disc",
    "name": "DISC — Perfil Comportamental",
    "shortName": "DISC",
    "dimensionId": "comportamento",
    "dimensionName": "Comportamento",
    "summary": "Mapeia os 4 fatores universais (D, I, S, C), forças de liderança e a matriz de 12 traços essenciais.",
    "bestFor": [
      "Comunicação e estilo de ação",
      "Recrutamento e alocação de equipe",
      "Autoconhecimento inicial"
    ],
    "triggers": [
      "comunicacao",
      "vendas",
      "perfil comportamental",
      "equipe",
      "time",
      "alocacao",
      "contratacao",
      "acao"
    ],
    "requiresCRP": false,
    "questionCount": 91,
    "estimatedMinutes": 12
  },
  {
    "id": "scarf",
    "name": "SCARF — Motivadores Sociais",
    "shortName": "SCARF",
    "dimensionId": "comportamento",
    "dimensionName": "Comportamento",
    "summary": "Diagnostica os 5 domínios de ameaça e recompensa social: Status, Certeza, Autonomia, Relacionamento e Justiça.",
    "bestFor": [
      "Segurança psicológica e feedback",
      "Engajamento e clima organizacional",
      "Liderança humanizada"
    ],
    "triggers": [
      "ameaca social",
      "feedback",
      "seguranca psicologica",
      "autonomia",
      "justica",
      "status",
      "clima",
      "engajamento"
    ],
    "requiresCRP": false,
    "questionCount": 30,
    "estimatedMinutes": 10
  },
  {
    "id": "tki",
    "name": "TKI — Gestão de Conflitos",
    "shortName": "TKI",
    "dimensionId": "comportamento",
    "dimensionName": "Comportamento",
    "summary": "Avalia posturas diante de divergências: Competição, Colaboração, Compromisso, Abstenção e Acomodação.",
    "bestFor": [
      "Mediação e resolução de conflitos",
      "Negociação executiva",
      "Diálogo em times sob atrito"
    ],
    "triggers": [
      "conflito",
      "briga",
      "atrito",
      "negociacao",
      "acordo",
      "mediacao",
      "divergencia",
      "confronto"
    ],
    "requiresCRP": false,
    "questionCount": 30,
    "estimatedMinutes": 10
  },
  {
    "id": "competencia_lideranca",
    "name": "Liderança — Perfil de Competências",
    "shortName": "Liderança",
    "dimensionId": "comportamento",
    "dimensionName": "Comportamento",
    "summary": "Bateria executiva em 3 etapas e 6 macro-áreas (241 itens) reunindo 13 instrumentos consagrados de Peter G. Northouse.",
    "bestFor": [
      "Desenvolvimento de líderes e sucessores",
      "Avaliação executiva 360° (Northouse)",
      "Maturidade gerencial"
    ],
    "triggers": [
      "lideranca",
      "gestor",
      "diretor",
      "gerencia",
      "sucessao",
      "delegacao",
      "visao estrategica",
      "executivo"
    ],
    "requiresCRP": false,
    "questionCount": 241,
    "estimatedMinutes": 27
  },
  {
    "id": "mbti_integrado",
    "name": "MBTI Integrado — Preferências de Personalidade",
    "shortName": "MBTI Integrado",
    "dimensionId": "comportamento",
    "dimensionName": "Comportamento",
    "summary": "Bateria dupla em 2 blocos (72 itens) que cruza OEJTS 1.2 e MBTI-40 para validar seu tipo de 4 letras em 7 dimensões práticas.",
    "bestFor": [
      "Preferências psicológicas e estilo cognitivo",
      "Vocação e sinergia em 7 dimensões",
      "Autoconhecimento tipológico"
    ],
    "triggers": [
      "mbti",
      "introvertido",
      "extrovertido",
      "intuicao",
      "tomada de decisao",
      "tipologia",
      "personalidade"
    ],
    "requiresCRP": false,
    "questionCount": 72,
    "estimatedMinutes": 14
  },
  {
    "id": "bigfive",
    "name": "BIG SIX — Traços de Personalidade",
    "shortName": "BIG SIX",
    "dimensionId": "origem",
    "dimensionName": "Origem",
    "summary": "Avalia Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade em 34 facetas.",
    "bestFor": [
      "Mapeamento científico de personalidade (OCEAN-H)",
      "Seleção de alta confiabilidade e ética (Honestidade-Humildade)",
      "Desenvolvimento profundo"
    ],
    "triggers": [
      "personalidade",
      "big five",
      "big six",
      "etica",
      "disciplina",
      "extroversao",
      "neuroticismo",
      "abertura"
    ],
    "requiresCRP": false,
    "questionCount": 136,
    "estimatedMinutes": 17
  },
  {
    "id": "ysq",
    "name": "YSQ-S3 — Crenças e Padrões Emocionais",
    "shortName": "YSQ-S3",
    "dimensionId": "origem",
    "dimensionName": "Origem",
    "summary": "Identifica 18 Esquemas Iniciais Desadaptativos divididos em 5 domínios existenciais de crenças centrais.",
    "bestFor": [
      "Padrões emocionais repetitivos e crenças centrais",
      "Autossabotagem relacional profunda",
      "Psicoterapia e mentoria profunda"
    ],
    "triggers": [
      "esquemas",
      "abandono",
      "rejeicao",
      "perfeccionismo",
      "crencas antigas",
      "padrao repetitivo",
      "terapia"
    ],
    "requiresCRP": false,
    "questionCount": 90,
    "estimatedMinutes": 20
  },
  {
    "id": "apego",
    "name": "Origem e Apego Adulto — Vínculos e Padrões Afetivos",
    "shortName": "Origem e Apego Adulto",
    "dimensionId": "origem",
    "dimensionName": "Origem",
    "summary": "Mapeia estilos de apego adulto (Seguro, Ansioso, Evitativo e Desorganizado) nas relações e vínculos.",
    "bestFor": [
      "Qualidade de vínculos e confiança nas relações",
      "Dinâmica de intimidade vs. distanciamento",
      "Liderança relacional"
    ],
    "triggers": [
      "apego",
      "relacionamento",
      "ciume",
      "medo de abandono",
      "distancia afetiva",
      "confianca",
      "vinculo"
    ],
    "requiresCRP": false,
    "questionCount": 36,
    "estimatedMinutes": 15
  },
  {
    "id": "triade",
    "name": "SD3 — Tríade Obscura da Personalidade",
    "shortName": "SD3",
    "dimensionId": "origem",
    "dimensionName": "Origem",
    "summary": "Avalia Maquiavelismo, Narcisismo e Psicopatia Subclínica em contextos táticos de liderança e decisão.",
    "bestFor": [
      "Avaliação de traços táticos, influência e risco ético (SD3)",
      "Cargos de alta autonomia e poder",
      "Governança corporativa"
    ],
    "triggers": [
      "manipulacao",
      "poder",
      "narcisismo",
      "maquiavelismo",
      "governanca",
      "risco etico",
      "influencia"
    ],
    "requiresCRP": false,
    "questionCount": 27,
    "estimatedMinutes": 8
  },
  {
    "id": "origem_disc",
    "name": "ORIGEM DISC — Influências Familiares na Formação do Perfil",
    "shortName": "ORIGEM DISC",
    "dimensionId": "origem",
    "dimensionName": "Origem",
    "summary": "Investiga referências familiares até os 18 anos, espelhamento, contrariedade e adaptações em diálogo com o seu DISC (32 questões).",
    "bestFor": [
      "Compreender raízes familiares no perfil DISC atual",
      "Diferenciar perfil natural vs. adaptado até os 18 anos",
      "Autoconhecimento biográfico"
    ],
    "triggers": [
      "infancia",
      "familia",
      "pais",
      "origem",
      "adaptacao",
      "mascara comportamental",
      "historia"
    ],
    "requiresCRP": false,
    "questionCount": 32,
    "estimatedMinutes": 15
  },
  {
    "id": "mapamental",
    "name": "Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem",
    "shortName": "Mapa do Perfil Mental",
    "dimensionId": "mentalidade",
    "dimensionName": "Mentalidade",
    "summary": "Integra Dominância Cerebral (T, L, E, R — 25 itens) ao Diagnóstico SEI 360° (VARK 20, Kolb 20 e Gardner 35) com cruzamento neuro-cognitivo.",
    "bestFor": [
      "Dominância cerebral integrada ao SEI 360° (VARK, Kolb, Gardner)",
      "Estratégia de aprendizagem e raciocínio",
      "Comunicação técnica vs. criativa"
    ],
    "triggers": [
      "aprendizagem",
      "auditivo",
      "visual",
      "cerebro",
      "raciocinio",
      "foco",
      "estudo",
      "ensino",
      "criatividade"
    ],
    "requiresCRP": false,
    "questionCount": 100,
    "estimatedMinutes": 25
  },
  {
    "id": "mindset_top",
    "name": "Mindset de Crescimento — Mentalidade de Desenvolvimento",
    "shortName": "Mindset de Crescimento",
    "dimensionId": "mentalidade",
    "dimensionName": "Mentalidade",
    "summary": "Avaliação nas 10 dimensões canônicas de Carol Dweck com radar decagonal e dossiê de desenvolvimento.",
    "bestFor": [
      "Mentalidade de crescimento vs. fixa (Carol Dweck)",
      "Superação do medo de errar e aprender continuamente",
      "Cultura de inovação"
    ],
    "triggers": [
      "mindset",
      "erro",
      "fracasso",
      "aprendizado continuo",
      "inovacao",
      "crenca limitante",
      "crescimento"
    ],
    "requiresCRP": false,
    "questionCount": 40,
    "estimatedMinutes": 12
  },
  {
    "id": "sabotadores",
    "name": "MAAS Sabotadores — Padrões Mentais e Autoconsciência",
    "shortName": "MAAS Sabotadores",
    "dimensionId": "mentalidade",
    "dimensionName": "Mentalidade",
    "summary": "Identifica o Sabotador Mestre (Crítico) e 9 cúmplices (45 itens) em conjunto com o Bloco de Consciência Atencional base MAAS (15 itens).",
    "bestFor": [
      "Autossabotagem mental e diálogo interno (Crítico + 9 cúmplices)",
      "Presença atencional (MAAS)",
      "Foco e produtividade sem ansiedade"
    ],
    "triggers": [
      "sabotador",
      "autocritica",
      "procrastinacao",
      "culpa",
      "mindfulness",
      "atencao plena",
      "distraido",
      "perfeccionismo"
    ],
    "requiresCRP": false,
    "questionCount": 60,
    "estimatedMinutes": 20
  },
  {
    "id": "ancoras",
    "name": "P³ — Perfil Profissional e Potencial de Carreira",
    "shortName": "P³",
    "dimensionId": "mentalidade",
    "dimensionName": "Mentalidade",
    "summary": "Sistema integrado com RIASEC Holland, CABIN Interesses Básicos e Âncoras de Carreira de Edgar Schein.",
    "bestFor": [
      "Escolha e transição de carreira (P³: RIASEC, CABIN e Âncoras de Schein)",
      "Alinhamento vocacional e retenção de talentos"
    ],
    "triggers": [
      "carreira",
      "transicao profissional",
      "vocacao",
      "trabalho",
      "promocao",
      "empreender",
      "retencao",
      "riasec"
    ],
    "requiresCRP": false,
    "questionCount": 276,
    "estimatedMinutes": 35
  },
  {
    "id": "ipip_via_r",
    "name": "VIA 24 — 24 Forças de Caráter e 6 Virtudes",
    "shortName": "VIA 24",
    "dimensionId": "mentalidade",
    "dimensionName": "Mentalidade",
    "summary": "Mapeia as 24 forças assinatura de caráter e as 6 virtudes universais em 96 itens balanceados de domínio público.",
    "bestFor": [
      "Descoberta das 24 forças assinatura e 6 virtudes",
      "Engajamento pelo que há de melhor em si",
      "Desenvolvimento positivo"
    ],
    "triggers": [
      "forcas de carater",
      "virtudes",
      "talentos",
      "potencial",
      "qualidades",
      "orgulho positivo"
    ],
    "requiresCRP": false,
    "questionCount": 96,
    "estimatedMinutes": 12
  },
  {
    "id": "ie",
    "name": "IE — Inteligência Emocional",
    "shortName": "IE",
    "dimensionId": "emocional",
    "dimensionName": "Emocional",
    "summary": "Instrumento em 40 questões nas 5 dimensões: Autoconsciência, Gestão Emocional, Automotivação, Empatia e Social.",
    "bestFor": [
      "Inteligência emocional no trabalho e na vida",
      "Empatia, automotivação e gestão de relações",
      "Liderança empática"
    ],
    "triggers": [
      "inteligencia emocional",
      "empatia",
      "social",
      "automotivacao",
      "emocoes",
      "sensibilidade"
    ],
    "requiresCRP": false,
    "questionCount": 40,
    "estimatedMinutes": 10
  },
  {
    "id": "ders",
    "name": "Autorregulação DERS-36 — Regulação Emocional e Autocontrole",
    "shortName": "Autorregulação DERS-36",
    "dimensionId": "emocional",
    "dimensionName": "Emocional",
    "summary": "Escala DERS-36 (Gratz & Roemer — 36 itens) integrada ao Bloco de Autorregulação Comportamental COMET (20 itens em 5 indicadores executivos).",
    "bestFor": [
      "Controle emocional e manejo de impulsos sob estresse (DERS-36 + Autorregulação)",
      "Lidar com raiva, reatividade e bloqueios"
    ],
    "triggers": [
      "desregulacao",
      "impulso",
      "explosao",
      "descontrole",
      "autorregulacao",
      "estresse agudo",
      "calma"
    ],
    "requiresCRP": false,
    "questionCount": 56,
    "estimatedMinutes": 16
  },
  {
    "id": "peap",
    "name": "PEAP — Mentalidade de Realização Pessoal",
    "shortName": "PEAP",
    "dimensionId": "emocional",
    "dimensionName": "Emocional",
    "summary": "Avaliação integrada de 4 instrumentos: P-Scale (Positividade), ELOT (Otimismo), ASQ (Estilo Explicativo) e PCQ-24 (HERO).",
    "bestFor": [
      "Capital psicológico (HERO), otimismo realista e perseverança",
      "Metas desafiadoras e alta performance sustentável"
    ],
    "triggers": [
      "otimismo",
      "esperanca",
      "realizacoes",
      "autoeficacia",
      "metas",
      "desanimo",
      "pessimismo"
    ],
    "requiresCRP": false,
    "questionCount": 64,
    "estimatedMinutes": 20
  },
  {
    "id": "perma",
    "name": "PERMA — Bem-Estar e Florescimento",
    "shortName": "PERMA",
    "dimensionId": "emocional",
    "dimensionName": "Emocional",
    "summary": "Os 5 pilares de Martin Seligman (P, E, R, M, A), indicadores de saúde física, emoções negativas, solidão e índice WHO-5 da OMS.",
    "bestFor": [
      "Bem-estar integral (Seligman) e índice WHO-5",
      "Equilíbrio entre prazer, engajamento, sentido e conquistas"
    ],
    "triggers": [
      "bem-estar",
      "felicidade",
      "florescimento",
      "vazio",
      "rotina",
      "sentido",
      "saude"
    ],
    "requiresCRP": false,
    "questionCount": 28,
    "estimatedMinutes": 8
  },
  {
    "id": "eneagrama",
    "name": "Eneagrama — Personalidade e Autoconhecimento",
    "shortName": "Eneagrama",
    "dimensionId": "emocional",
    "dimensionName": "Emocional",
    "summary": "Mapeia os 9 Tipos do Eneagrama, Asa dominante (XwY), Centros de Inteligência e setas de Integração e Estresse em 50 questões.",
    "bestFor": [
      "Motivações inconscientes, medos centrais e caminhos de integração",
      "Leitura profunda dos 9 arquétipos e asas"
    ],
    "triggers": [
      "eneagrama",
      "motivacao profunda",
      "medo basico",
      "arquetipo",
      "integracao",
      "estresse"
    ],
    "requiresCRP": false,
    "questionCount": 50,
    "estimatedMinutes": 12
  },
  {
    "id": "temperamento",
    "name": "4 Temperamentos — Perfil dos Temperamentos",
    "shortName": "4 Temperamentos",
    "dimensionId": "temperamento",
    "dimensionName": "Temperamento",
    "summary": "Mapeia os 4 Temperamentos Clássicos (40) integrado ao Relatório Cromático Typix Discovery (50) em duas etapas.",
    "bestFor": [
      "Natureza emocional inata (4 Temperamentos + Cromático Typix)",
      "Autoconhecimento acessível e visual"
    ],
    "triggers": [
      "temperamento",
      "colerico",
      "sanguineo",
      "fleumatico",
      "melancolico",
      "essencia",
      "inata"
    ],
    "requiresCRP": false,
    "questionCount": 90,
    "estimatedMinutes": 16
  },
  {
    "id": "tci",
    "name": "TCI — Temperamento e Caráter",
    "shortName": "TCI",
    "dimensionId": "temperamento",
    "dimensionName": "Temperamento",
    "summary": "Inventário de 28 itens baseado em Robert Cloninger: 4 dimensões de Temperamento e 3 de Caráter.",
    "bestFor": [
      "Temperamento psicobiológico e maturidade de caráter (Cloninger)",
      "Autodirecionamento e cooperação"
    ],
    "triggers": [
      "cloninger",
      "novidade",
      "evitacao de dano",
      "autodirecionamento",
      "cooperacao",
      "maturidade"
    ],
    "requiresCRP": false,
    "questionCount": 28,
    "estimatedMinutes": 10
  },
  {
    "id": "kts",
    "name": "KTS-II — Tipos Psicológicos e Temperamentais",
    "shortName": "KTS-II",
    "dimensionId": "temperamento",
    "dimensionName": "Temperamento",
    "summary": "Questionário de David Keirsey (70 questões) revelando os 4 Temperamentos (SP, SJ, NF, NT) e 16 Papéis.",
    "bestFor": [
      "Papéis de temperamento de Keirsey (Artesão, Guardião, Idealista, Racional)",
      "Dinâmica de papéis em equipe"
    ],
    "triggers": [
      "keirsey",
      "papel social",
      "idealista",
      "racional",
      "guardiao",
      "artesao"
    ],
    "requiresCRP": false,
    "questionCount": 70,
    "estimatedMinutes": 15
  },
  {
    "id": "reacao",
    "name": "Frustração — Padrões de Reação à Frustração",
    "shortName": "Frustração",
    "dimensionId": "temperamento",
    "dimensionName": "Temperamento",
    "summary": "Mapeia 8 dimensões comportamentais frente a obstáculos e contrariedades em 31 situações cotidianas com PDI.",
    "bestFor": [
      "Padrão de reação à frustração e contrariedades",
      "Resiliência prática frente a obstáculos do dia a dia"
    ],
    "triggers": [
      "frustracao",
      "contrariedade",
      "obstaculo",
      "impaciencia",
      "desistencia",
      "critica"
    ],
    "requiresCRP": false,
    "questionCount": 31,
    "estimatedMinutes": 12
  },
  {
    "id": "neurotemperamento",
    "name": "Perfil Neurotemperamental (BIS/BAS) — Sensibilidade, Impulsividade e Reatividade",
    "shortName": "Perfil Neurotemperamental (BIS/BAS)",
    "dimensionId": "temperamento",
    "dimensionName": "Temperamento",
    "summary": "Bateria neurotemperamental em 3 blocos (84 itens) integrando IPIP BIS/BAS, Controle de Impulso e Sensibilidade Neurosensorial.",
    "bestFor": [
      "Sensibilidade neurosensorial, freio preventivo (BIS) e aceleração (BAS)",
      "Controle de impulso e sobrecarga de estímulos"
    ],
    "triggers": [
      "hiperestimulo",
      "barulho",
      "sensibilidade",
      "impulsividade",
      "cautela",
      "sistema nervoso"
    ],
    "requiresCRP": false,
    "questionCount": 84,
    "estimatedMinutes": 16
  },
  {
    "id": "bonus_comet_autoestima",
    "name": "COMET Autoestima — Autoestima Global COMET (Bloco 1/2)",
    "shortName": "COMET Autoestima",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Mede respeito próprio, autovalorização e aceitação realista em 10 itens PT-BR (0–30).",
    "bestFor": [
      "Autoestima global e redução da autocrítica severa"
    ],
    "triggers": [
      "autoestima",
      "inseguranca",
      "valor proprio",
      "autoimagem"
    ],
    "requiresCRP": false,
    "questionCount": 10,
    "estimatedMinutes": 3
  },
  {
    "id": "bonus_comet_satisfacao_vida",
    "name": "COMET Satisfação — Satisfação Global com a Vida COMET (Bloco 2/2)",
    "shortName": "COMET Satisfação",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Avalia o julgamento cognitivo amplo sobre a própria trajetória de vida em 5 itens (5–35).",
    "bestFor": [
      "Avaliação de satisfação com a trajetória atual de vida"
    ],
    "triggers": [
      "satisfacao",
      "vida",
      "balanco pessoal",
      "plenitude"
    ],
    "requiresCRP": false,
    "questionCount": 5,
    "estimatedMinutes": 2
  },
  {
    "id": "bonus_comet_conexao_social",
    "name": "COMET Conexão Social — Conexão Social & Pertencimento COMET (Bloco 1/2)",
    "shortName": "COMET Conexão Social",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Mede senso de pertencimento, apoio percebido e isolamento subjetivo na rede de amizades (14 itens).",
    "bestFor": [
      "Senso de pertencimento, rede de apoio e isolamento subjetivo"
    ],
    "triggers": [
      "solidao",
      "amizades",
      "pertencimento",
      "isolamento"
    ],
    "requiresCRP": false,
    "questionCount": 14,
    "estimatedMinutes": 4
  },
  {
    "id": "bonus_comet_relacao_afetiva",
    "name": "COMET Relação Afetiva — Qualidade e Sintonia Afetiva COMET (Bloco 2/2)",
    "shortName": "COMET Relação Afetiva",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Avalia reciprocidade, diálogo seguro e satisfação no relacionamento próximo atual (10 itens).",
    "bestFor": [
      "Sintonia, diálogo e saúde percebida no relacionamento afetivo"
    ],
    "triggers": [
      "casal",
      "parceiro",
      "relacionamento amoroso",
      "namoro",
      "casamento"
    ],
    "requiresCRP": false,
    "questionCount": 10,
    "estimatedMinutes": 3
  },
  {
    "id": "bonus_comet_engajamento_analitico",
    "name": "Engajamento Analítico — Curiosidade e Pensamento Analítico",
    "shortName": "Engajamento Analítico",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Mede sua afinidade natural por problemas complexos, investigação profunda e esforço analítico no trabalho e nos estudos (18 itens PT-BR).",
    "bestFor": [
      "Afinidade por problemas complexos e curiosidade intelectual"
    ],
    "triggers": [
      "analitico",
      "complexidade",
      "estudo",
      "pesquisa",
      "curiosidade"
    ],
    "requiresCRP": false,
    "questionCount": 18,
    "estimatedMinutes": 5
  },
  {
    "id": "bonus_comet_resiliencia",
    "name": "Resiliência — Tolerância à Pressão",
    "shortName": "Resiliência",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Avalia rapidez de recuperação após frustrações, firmeza para decidir em crises e capacidade de adaptação em 15 itens PT-BR.",
    "bestFor": [
      "Velocidade de recuperação após crises e firmeza sob pressão"
    ],
    "triggers": [
      "resiliencia",
      "pressao",
      "crise",
      "recuperacao"
    ],
    "requiresCRP": false,
    "questionCount": 15,
    "estimatedMinutes": 4
  },
  {
    "id": "bonus_comet_proposito",
    "name": "Propósito — Propósito e Valores Pessoais",
    "shortName": "Propósito",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Investiga se sua agenda atual reflete seus valores inegociáveis, direção de futuro e senso de impacto em 15 itens PT-BR.",
    "bestFor": [
      "Clareza de direção, valores inegociáveis e sentido no trabalho"
    ],
    "triggers": [
      "proposito",
      "valores",
      "sentido",
      "direcao",
      "agenda"
    ],
    "requiresCRP": false,
    "questionCount": 15,
    "estimatedMinutes": 4
  },
  {
    "id": "bonus_dons_espirituais",
    "name": "DONS ESPIRITUAIS — Identificação e Desenvolvimento dos Dons",
    "shortName": "Dons Espirituais",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Instrumento independente de autoconhecimento espiritual com 100 perguntas originais, 20 dons (Espirituais, Ministeriais e Operacionais) e matriz oficial A–T.",
    "bestFor": [
      "Identificação e desenvolvimento dos 20 dons espirituais, ministeriais e operacionais"
    ],
    "triggers": [
      "dons espirituais",
      "dons ministeriais",
      "dons operacionais",
      "escola de dons",
      "ministerio",
      "profecia",
      "profeta",
      "mestre",
      "ensino",
      "pastor",
      "evangelista",
      "apostolo",
      "misericordia",
      "generosidade",
      "linguas",
      "discernimento"
    ],
    "requiresCRP": false,
    "questionCount": 100,
    "estimatedMinutes": 20
  },
  {
    "id": "bonus_ipip_locus",
    "name": "Lócus de Controle — Autonomia e Responsabilidade Pessoal",
    "shortName": "Lócus de Controle",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Avalia em 24 itens o quanto você atribui seus resultados à própria autoria (Interno), a pessoas com poder ou ao acaso/sorte.",
    "bestFor": [
      "Autoria interna vs. atribuição ao acaso ou terceiros"
    ],
    "triggers": [
      "protagonismo",
      "locus",
      "vitimismo",
      "autoria",
      "controle"
    ],
    "requiresCRP": false,
    "questionCount": 24,
    "estimatedMinutes": 6
  },
  {
    "id": "bonus_brief_cope",
    "name": "Brief COPE — Estratégias para Lidar com o Estresse",
    "shortName": "Brief COPE",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Mapeia em 28 itens suas 14 táticas práticas de reação a crises, organizadas em Foco no Problema, Emoção & Suporte e Esquiva.",
    "bestFor": [
      "Mapeamento das 14 estratégias de enfrentamento ao estresse"
    ],
    "triggers": [
      "coping",
      "enfrentamento",
      "estresse",
      "esquiva",
      "planejamento"
    ],
    "requiresCRP": false,
    "questionCount": 28,
    "estimatedMinutes": 7
  },
  {
    "id": "bonus_phq9",
    "name": "PHQ-9 — Questionário de Saúde do Paciente · 9 Itens (PHQ-9)",
    "shortName": "PHQ-9",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Rastreamento de sintomas depressivos nas últimas 2 semanas (0–27) com item 9 sentinela de segurança.",
    "bestFor": [
      "Rastreamento estruturado de sintomas depressivos (CRP/CRM)"
    ],
    "triggers": [
      "depressao",
      "tristeza profunda",
      "anedonia",
      "desanimo clinico",
      "sono",
      "phq9"
    ],
    "requiresCRP": true,
    "questionCount": 9,
    "estimatedMinutes": 3
  },
  {
    "id": "bonus_phq15",
    "name": "PHQ-15 — Questionário de Saúde do Paciente · 15 Sintomas Somáticos (PHQ-15)",
    "shortName": "PHQ-15",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Avalia intensidade de 15 sintomas físicos/somáticos nas últimas 4 semanas (0–30).",
    "bestFor": [
      "Sintomas somáticos e queixas físicas associadas ao estresse"
    ],
    "triggers": [
      "somatizacao",
      "dor fisica",
      "fadiga",
      "sintomas fisicos"
    ],
    "requiresCRP": true,
    "questionCount": 15,
    "estimatedMinutes": 4
  },
  {
    "id": "bonus_gad7",
    "name": "GAD-7 — Escala de Transtorno de Ansiedade Generalizada · 7 Itens (GAD-7)",
    "shortName": "GAD-7",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Rastreamento de ansiedade generalizada e preocupação nas últimas 2 semanas (0–21).",
    "bestFor": [
      "Rastreamento de ansiedade generalizada e preocupação excessiva"
    ],
    "triggers": [
      "ansiedade",
      "preocupacao",
      "nervosismo",
      "gad7",
      "panico"
    ],
    "requiresCRP": true,
    "questionCount": 7,
    "estimatedMinutes": 2
  },
  {
    "id": "bonus_dass21",
    "name": "DASS-21 — Escalas de Depressão, Ansiedade e Estresse · 21 Itens (DASS-21)",
    "shortName": "DASS-21",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Separa depressão, ansiedade autonômica e estresse crônico na última semana (escores × 2).",
    "bestFor": [
      "Diferenciação clínica entre Depressão, Ansiedade e Estresse"
    ],
    "triggers": [
      "estresse",
      "ansiedade",
      "depressao",
      "dass21",
      "sobrecarga clinica"
    ],
    "requiresCRP": true,
    "questionCount": 21,
    "estimatedMinutes": 5
  },
  {
    "id": "bonus_cesd",
    "name": "CES-D — Escala de Depressão do Centro de Estudos Epidemiológicos (CES-D)",
    "shortName": "CES-D",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "20 itens sobre sintomas depressivos e perda de afeto positivo na última semana (0–60, corte ≥ 16).",
    "bestFor": [
      "Avaliação semanal de humor depressivo e afeto positivo"
    ],
    "triggers": [
      "humor semanal",
      "depressao",
      "cesd"
    ],
    "requiresCRP": true,
    "questionCount": 20,
    "estimatedMinutes": 5
  },
  {
    "id": "bonus_k10",
    "name": "K10 — Escala de Sofrimento Psicológico de Kessler · 10 Itens (K10)",
    "shortName": "K10",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Mede sofrimento psicológico inespecífico nos últimos 30 dias em 10 itens (10–50).",
    "bestFor": [
      "Sofrimento psicológico global nos últimos 30 dias"
    ],
    "triggers": [
      "sofrimento psicologico",
      "angustia",
      "k10"
    ],
    "requiresCRP": true,
    "questionCount": 10,
    "estimatedMinutes": 3
  },
  {
    "id": "bonus_pc_ptsd_5",
    "name": "PC-PTSD-5 — Rastreamento de Estresse Pós-Traumático (PC-PTSD-5)",
    "shortName": "PC-PTSD-5",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Filtro de exposição ao trauma e 5 perguntas sobre o último mês (0–5).",
    "bestFor": [
      "Triagem breve de exposição traumática"
    ],
    "triggers": [
      "trauma",
      "ptsd",
      "triagem trauma"
    ],
    "requiresCRP": true,
    "questionCount": 6,
    "estimatedMinutes": 2
  },
  {
    "id": "bonus_pcl5",
    "name": "PCL-5 — Lista de Verificação de TEPT para o DSM-5 (PCL-5)",
    "shortName": "PCL-5",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "20 sintomas DSM-5 para estresse pós-traumático nos clusters B, C, D e E.",
    "bestFor": [
      "Avaliação clínica detalhada de estresse pós-traumático (DSM-5)"
    ],
    "triggers": [
      "trauma",
      "tept",
      "flashback",
      "pcl5"
    ],
    "requiresCRP": true,
    "questionCount": 20,
    "estimatedMinutes": 6
  },
  {
    "id": "bonus_asrs6",
    "name": "ASRS-6 — Triagem de TDAH em Adultos (ASRS-6 v1.1)",
    "shortName": "ASRS-6",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "6 itens OMS para rastrear desatenção executiva e inquietação motora em adultos nos últimos 6 meses.",
    "bestFor": [
      "Triagem clínica de TDAH em adultos (OMS)"
    ],
    "triggers": [
      "tdah",
      "desatencao",
      "hiperatividade",
      "foco clinico",
      "asrs"
    ],
    "requiresCRP": true,
    "questionCount": 6,
    "estimatedMinutes": 2
  },
  {
    "id": "bonus_phq4",
    "name": "PHQ-4 — Triagem Rápida de Ansiedade e Depressão",
    "shortName": "PHQ-4",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Triagem ultrabreve de 4 itens combinando GAD-2 (ansiedade) e PHQ-2 (depressão) com quadrante visual 2×2.",
    "bestFor": [
      "Triagem rápida de 1 minuto para ansiedade e humor deprimido"
    ],
    "triggers": [
      "triagem rapida",
      "ansiedade",
      "humor",
      "consulta inicial"
    ],
    "requiresCRP": true,
    "questionCount": 4,
    "estimatedMinutes": 2
  },
  {
    "id": "bonus_gds15",
    "name": "GDS-15 — Rastreamento de Depressão em Idosos",
    "shortName": "GDS-15",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "15 perguntas Sim/Não para rastrear depressão em pessoas idosas (60+), evitando confusão com dores do envelhecimento.",
    "bestFor": [
      "Rastreamento de humor depressivo para público 60+"
    ],
    "triggers": [
      "idoso",
      "geriatria",
      "terceira idade",
      "60+"
    ],
    "requiresCRP": true,
    "questionCount": 15,
    "estimatedMinutes": 3
  },
  {
    "id": "bonus_audit",
    "name": "AUDIT — Padrões de Consumo de Álcool",
    "shortName": "AUDIT",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Instrumento oficial da OMS (10 itens) para classificar consumo de risco, sinais de dependência e danos nas Zonas I a IV.",
    "bestFor": [
      "Triagem OMS de consumo de álcool e risco clínico"
    ],
    "triggers": [
      "alcool",
      "bebida",
      "dependencia",
      "audit"
    ],
    "requiresCRP": true,
    "questionCount": 10,
    "estimatedMinutes": 3
  },
  {
    "id": "bonus_cbi",
    "name": "CBI — Esgotamento e Burnout",
    "shortName": "CBI",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Instrumento aberto internacional (19 itens) que separa desgaste Pessoal, Burnout no Trabalho e esgotamento na relação com Pessoas/Clientes.",
    "bestFor": [
      "Diagnóstico de Burnout Pessoal, no Trabalho e com Clientes"
    ],
    "triggers": [
      "burnout",
      "esgotamento",
      "exaustao profissional",
      "fadiga cronica",
      "trabalho"
    ],
    "requiresCRP": true,
    "questionCount": 19,
    "estimatedMinutes": 5
  },
  {
    "id": "bonus_whoqol_bref",
    "name": "WHOQOL-BREF — Qualidade de Vida",
    "shortName": "WHOQOL-BREF",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Instrumento aberto da OMS (26 itens) avaliando 4 domínios completos: Saúde Física, Psicológico, Relações Sociais e Meio Ambiente (0–100).",
    "bestFor": [
      "Qualidade de vida OMS em 4 domínios (Físico, Psicológico, Social, Ambiente)"
    ],
    "triggers": [
      "qualidade de vida",
      "saude fisica",
      "ambiente",
      "whoqol",
      "oms"
    ],
    "requiresCRP": true,
    "questionCount": 26,
    "estimatedMinutes": 7
  },
  {
    "id": "bonus_comet_ansiedade_estado",
    "name": "Ansiedade Momentânea — Estado Emocional Atual",
    "shortName": "Ansiedade Momentânea",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Mede o grau exato de tensão, alerta físico e apreensão emocional neste instante (12 itens PT-BR · 12–48).",
    "bestFor": [
      "Tensão e ansiedade momentânea no instante da consulta"
    ],
    "triggers": [
      "ansiedade agora",
      "crise aguda",
      "estado atual"
    ],
    "requiresCRP": true,
    "questionCount": 12,
    "estimatedMinutes": 3
  },
  {
    "id": "bonus_comet_alimentacao_sono",
    "name": "Alimentação, Corpo e Sono — Hábitos e Percepções Pessoais",
    "shortName": "Alimentação, Corpo e Sono",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Rastreia nas últimas 4 semanas sinais de rigidez/compulsão alimentar, desconforto corporal e privação de sono (16 itens PT-BR).",
    "bestFor": [
      "Relação com alimentação, imagem corporal e privação de sono"
    ],
    "triggers": [
      "sono",
      "insonia",
      "alimentacao",
      "compulsao alimentar",
      "imagem corporal"
    ],
    "requiresCRP": true,
    "questionCount": 16,
    "estimatedMinutes": 4
  },
  {
    "id": "bonus_comet_comunicacao_social",
    "name": "Comunicação — Comunicação e Flexibilidade Social",
    "shortName": "Comunicação",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Investiga esforço consciente para ler entrelinhas sociais, desgaste após interações e rigidez de rotina/hiperfoco (12 itens PT-BR).",
    "bestFor": [
      "Esforço social, camuflagem e rigidez de rotina/hiperfoco"
    ],
    "triggers": [
      "camuflagem social",
      "rigidez rotina",
      "hiperfoco",
      "neurodivergencia"
    ],
    "requiresCRP": true,
    "questionCount": 12,
    "estimatedMinutes": 4
  },
  {
    "id": "roda_vida_competencias",
    "name": "Roda da Vida & Roda das Competências",
    "shortName": "Rodas (Vida + Competências)",
    "dimensionId": "bonus",
    "dimensionName": "Bônus",
    "summary": "Autoavaliação integrada que reúne sempre as duas rodas juntas (96 itens): 12 pilares da vida (escala 1–10) e 12 competências comportamentais (escala 1–5), com relatório radar, explicações e PDI.",
    "bestFor": [
      "Autoavaliação completa de si mesmo reunindo vida pessoal e competências comportamentais",
      "Identificar desalinhamentos entre pilares de vida (12 áreas) e práticas diárias (12 competências)",
      "Montar Plano de Desenvolvimento Individual (PDI) com prioridades claras"
    ],
    "triggers": [
      "roda da vida",
      "roda das competencias",
      "equilibrio de vida",
      "autoavaliacao",
      "pilares da vida",
      "competencias comportamentais",
      "pdi"
    ],
    "requiresCRP": false,
    "questionCount": 96,
    "estimatedMinutes": 18
  }
];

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
