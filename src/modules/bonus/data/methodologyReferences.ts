import type {
  DomainBreakdownItem,
  HighlightedResponseItem,
  InstrumentCatalogEntry,
  MethodologyCutoffBand,
  MethodologyReferenceBlock,
  QuestionDefinition,
} from '../types/bonus';
import type { ScoringOutput } from '../engine/scoringEngine';

interface MethodologySpec {
  primaryAuthor: string;
  construct: string;
  timeframe: string;
  scoringRule: string;
  limitationsNote: string;
  cutoffBands: Array<
    MethodologyCutoffBand & {
      matches?: (scoring: ScoringOutput) => boolean;
    }
  >;
  getClinicalAction: (scoring: ScoringOutput) => string;
}

const METHODOLOGY_SPECS: Record<string, MethodologySpec> = {
  // =========================================================================
  // NÍVEL 01 — IDENTIDADE E INDIVIDUALIDADE
  // =========================================================================
  'inst:oejts12:v1': {
    primaryAuthor: 'Eric Jorgenson (2015) · OpenPsychometrics.org',
    construct: 'Quatro dicotomias bipolares de preferência psicológica (I/E, S/N, F/T, J/P)',
    timeframe: 'Preferências habituais ao longo do tempo',
    scoringRule:
      '32 pares bipolares (1 a 5). Quatro equações lineares centradas em 24 pontos (amplitude 8–40), convertidas em equilíbrio percentual entre polos.',
    limitationsNote:
      'Mede preferências de estilo — não competência nem traço clínico. Escores próximos a 50% indicam flexibilidade situacional e menor diferenciação do polo.',
    cutoffBands: [
      {
        range: '50% – 58%',
        label: 'Tendência Equilibrada / Central',
        meaning: 'Oscila naturalmente entre os dois polos conforme o contexto e a demanda.',
        action: 'Ler o eixo como flexível, sem rotular comportamento rígido.',
        tone: 'neutral',
        matches: (s) => s.dimensions.some((d) => d.extra?.clarity === 'Equilibrada'),
      },
      {
        range: '59% – 69%',
        label: 'Preferência Moderada',
        meaning: 'Mostra inclinação clara para um dos polos, mantendo acesso confortável ao polo oposto.',
        action: 'Usar o estilo predominante como base de produtividade e adaptar quando necessário.',
        tone: 'positive',
        matches: (s) => s.dimensions.some((d) => d.extra?.clarity === 'Moderada'),
      },
      {
        range: '70% – 100%',
        label: 'Preferência Clara / Definida',
        meaning: 'Consistência marcante no polo dominante na maioria das situações cotidianas.',
        action: 'Aproveitar a clareza natural cuidando de possíveis pontos cegos do polo oposto.',
        tone: 'positive',
        matches: (s) => s.dimensions.some((d) => d.extra?.clarity === 'Clara'),
      },
    ],
    getClinicalAction: (s) => {
      const clearCount = s.dimensions.filter((d) => d.extra?.clarity === 'Clara').length;
      return `Tipo resultante ${s.oejtsType ?? '—'} com ${clearCount} de 4 eixos em clareza acentuada. Utilize como mapa não determinístico de preferências de comunicação, foco e organização.`;
    },
  },
  'inst:mbti:future': {
    primaryAuthor: 'Katharine Cook Briggs & Isabel Briggs Myers (1943/1962)',
    construct: 'Preferências tipológicas junguianas em 16 tipos psicológicos',
    timeframe: 'Preferências habituais',
    scoringRule: 'Classificação dicotômica em E/I, S/N, T/F e J/P via instrumento proprietário (The Myers-Briggs Company).',
    limitationsNote:
      'Marca registrada proprietária. No Assessment COMET, a referência ativa equivalente de código aberto é o OEJTS 1.2.',
    cutoffBands: [
      {
        range: '4 Eixos',
        label: 'Leitura Tipológica de Preferência',
        meaning: 'Indica direção preferencial de energia, percepção, julgamento e estilo de vida, não capacidade técnica.',
        action: 'Aplicar o OEJTS 1.2 no mesmo nível para mensuração ativa.',
        tone: 'neutral',
        matches: () => true,
      },
    ],
    getClinicalAction: () =>
      'Instrumento mantido apenas como referência comparativa; utilize o OEJTS 1.2 ativo no Nível 01 para avaliação válida.',
  },

  // =========================================================================
  // NÍVEL 02 — POTENCIAL E FORÇAS PESSOAIS
  // =========================================================================
  'inst:ipip_via_r:v1': {
    primaryAuthor: 'Peterson & Seligman (2004) · Escalas públicas IPIP-VIA-R (Goldberg)',
    construct: '24 Forças de Caráter distribuídas em 6 Virtudes Universais',
    timeframe: 'Comportamento habitual recente',
    scoringRule:
      '96 itens (4 por força: 2 diretos e 2 invertidos, escala 1–5; amplitude 4–20 por força) ranqueados em ordem decrescente de predominância.',
    limitationsNote:
      'Não existe ponto de corte patológico: posições 20ª–24ª representam forças menos acionadas atualmente, não fraquezas ou defeitos.',
    cutoffBands: [
      {
        range: '1º – 5º Lugar',
        label: 'Forças Assinatura (Predominantes)',
        meaning: 'Traços centrais vivenciados com autenticidade, energia e facilidade cotidiana.',
        action: 'Alinhar rotina profissional e decisões com essas 5 forças mantendo atenção ao excesso.',
        tone: 'positive',
        matches: () => true,
      },
      {
        range: '6º – 19º Lugar',
        label: 'Forças de Apoio (Intermediárias)',
        meaning: 'Recursos disponíveis sob demanda situacional conforme contexto e papel social.',
        action: 'Acionar estrategicamente quando projetos pedirem equilíbrio.',
        tone: 'neutral',
      },
      {
        range: '20º – 24º Lugar',
        label: 'Forças Menos Evidentes',
        meaning: 'Recursos menos habituais no momento, exigindo intenção consciente para prática.',
        action: 'Desenvolver pontualmente apenas se relevantes para metas atuais.',
        tone: 'neutral',
      },
    ],
    getClinicalAction: (s) =>
      `As forças de topo (${s.dimensions
        .slice(0, 3)
        .map((d) => d.shortName)
        .join(', ')}) orientam engajamento genuíno. Use o ranking relativo como guia de desenvolvimento positivo.`,
  },
  'inst:clifton:pending': {
    primaryAuthor: 'Donald O. Clifton / Gallup (StrengthsFinder 2.0)',
    construct: '34 Temas de Talento agrupados em 4 Domínios de Liderança',
    timeframe: 'Padrões naturais de pensamento, sentimento e comportamento',
    scoringRule: 'Itens pareados cronometrados com ranqueamento proprietário da Gallup (Execução, Influência, Relacionamento e Pensamento Estratégico).',
    limitationsNote: 'Instrumento comercial estritamente proprietário da Gallup; relatório atual ilustra o formato demonstrativo dos 4 domínios.',
    cutoffBands: [
      {
        range: 'Top 5 Temas',
        label: 'Talentos Dominantes',
        meaning: 'Padrões mais espontâneos e produtivos no trabalho.',
        action: 'Investir em especialização e parcerias complementares com outros domínios.',
        tone: 'positive',
        matches: () => true,
      },
    ],
    getClinicalAction: () => 'Aguardando licenciamento Gallup; utilizar IPIP-VIA-R ativo no Nível 02 para mapeamento de forças.',
  },
  'inst:hsps:pending': {
    primaryAuthor: 'Elaine N. Aron & Arthur Aron (1997)',
    construct: 'Sensibilidade de Processamento Sensorial (EOE, AES e LST)',
    timeframe: 'Traço disposicional habitual',
    scoringRule: '27 itens em escala de 1 a 7 (média global 1–7) cobrindo Facilidade de Excitação (EOE), Sensibilidade Estética (AES) e Baixo Limiar Sensorial (LST).',
    limitationsNote:
      'NÃO possui ponto de corte clínico universal oficial: a literatura trata a sensibilidade como traço dimensional contínuo (frequentemente usando mediana da amostra ou percentil superior ~20–30%).',
    cutoffBands: [
      {
        range: 'Percentil < 30%',
        label: 'Baixa Sensibilidade Sensorial',
        meaning: 'Maior tolerância a múltiplos estímulos intensos simultâneos e menor percepção de sutilezas.',
        action: 'Cuidar para não negligenciar sinais sutis de fadiga ou clima interpessoal.',
        tone: 'neutral',
      },
      {
        range: 'Percentil 30% – 70%',
        label: 'Sensibilidade Intermediária',
        meaning: 'Combina adaptabilidade ambiental com percepção moderada de nuances.',
        action: 'Equilibrar períodos de estímulo intenso com pausas de recuperação.',
        tone: 'positive',
        matches: () => true,
      },
      {
        range: 'Top 20% – 30%',
        label: 'Alta Sensibilidade de Processamento (HSP)',
        meaning: 'Processamento profundo de informações, forte resposta emocional/estética e menor tolerância a sobrecarga.',
        action: 'Estruturar rotina com proteção contra hiperestimulação (não é transtorno nem fragilidade).',
        tone: 'caution',
      },
    ],
    getClinicalAction: () => 'Traço temperamental normal (~15–30% da população). Não constitui diagnóstico clínico.',
  },

  // =========================================================================
  // NÍVEL 03 — MOTIVAÇÃO E IMPULSO
  // =========================================================================
  'inst:ipip_bis_bas:v1': {
    primaryAuthor: 'Carver & White (1994) · Versão pública IPIP (Goldberg)',
    construct: 'Sistemas Neurocomportamentais BIS (Inibição) e BAS (Aproximação: Impulso, Novidade, Recompensa)',
    timeframe: 'Padrões motivacionais habituais',
    scoringRule:
      '36 itens (1–5) em 4 subescalas com itens invertidos: BIS (10 itens, 10–50), BAS Drive (10 itens, 10–50), BAS Fun-Seeking (10 itens, 10–50) e BAS Reward (6 itens, 6–30).',
    limitationsNote:
      'Escala dimensional sem corte patológico. Nota psicométrica do IPIP: a subescala BAS Reward possui consistência interna menor que as demais e deve ser interpretada como complementar.',
    cutoffBands: [
      {
        range: '0% – 39%',
        label: 'Baixa Ativação Relativa',
        meaning: 'Sistema pouco acionado na comparação com a amplitude da escala.',
        action: 'Observar se falta cautela preventiva (BIS baixo) ou mobilização inicial (BAS baixo).',
        tone: 'neutral',
      },
      {
        range: '40% – 59%',
        label: 'Ativação Equilibrada',
        meaning: 'Resposta modulada entre freio preventivo e busca de metas/estímulos.',
        action: 'Manter equilíbrio entre análise de risco e ação.',
        tone: 'positive',
        matches: () => true,
      },
      {
        range: '60% – 100%',
        label: 'Ativação Acentuada',
        meaning: 'Forte sensibilidade ao sistema correspondente (vigilância a erros no BIS; busca rápida de metas/novidade no BAS).',
        action: 'Usar estratégias compensatórias para evitar paralisia (BIS alto) ou impulsividade (BAS alto).',
        tone: 'caution',
      },
    ],
    getClinicalAction: (s) =>
      `${s.overallLabel ?? 'Perfil BIS/BAS calculado.'} Interpretar observando o balanço relativo entre freio de cautela (BIS) e aceleradores motivacionais (BAS).`,
  },
  'inst:bis11:pending': {
    primaryAuthor: 'Patton, Stanford & Barratt (1995) · Normas comunitárias Stanford et al. (2009)',
    construct: 'Impulsividade multidimensional (Atencional, Motora e por Não Planejamento)',
    timeframe: 'Padrões habituais de controle de impulsos',
    scoringRule: '30 itens (1–4; amplitude 30–120) com 11 itens invertidos, somando escore total e três fatores de 2ª ordem.',
    limitationsNote:
      'Os autores não definem um corte diagnóstico rígido único; utilizam-se faixas empíricas de Stanford et al. (2009), onde adultos comunitários têm média ~62,3 ± 10,3.',
    cutoffBands: [
      {
        range: '30 – 51',
        label: 'Baixa Impulsividade / Supercontrole',
        meaning: 'Elevada contenção comportamental e planejamento metódico; eventual rigidez em imprevistos.',
        action: 'Estimular espontaneidade controlada quando seguro.',
        tone: 'neutral',
      },
      {
        range: '52 – 71',
        label: 'Dentro dos Limites Normativos (Média ~62)',
        meaning: 'Equilíbrio esperado na população adulta geral entre planejamento e resposta rápida.',
        action: 'Manter práticas de foco e revisão em decisões de alto impacto.',
        tone: 'positive',
        matches: () => true,
      },
      {
        range: '72 – 120',
        label: 'Alta Impulsividade',
        meaning: 'Tendência acentuada a agir sem premeditação, instabilidade atencional ou busca imediata de alívio.',
        action: 'Investigar impacto funcional e fatores associados (ex.: TDAH, humor ou estresse agudo).',
        tone: 'caution',
      },
    ],
    getClinicalAction: () => 'Aguardando consolidação da adaptação PT-BR validada para ativação completa.',
  },
  'inst:spsrq:future': {
    primaryAuthor: 'Torrubia, Ávila, Moltó & Caseras (2001)',
    construct: 'Sensibilidade à Punição (SP) e Sensibilidade à Recompensa (SR)',
    timeframe: 'Tendência motivacional habitual',
    scoringRule: '48 itens dicotômicos (Sim/Não) em duas escalas de 0 a 24 pontos (SP e SR).',
    limitationsNote: 'Construto paralelo ao BIS/BAS de Gray; mantido em referência futura para evitar redundância.',
    cutoffBands: [
      {
        range: '0 – 24 por eixo',
        label: 'Leitura Dimensional Comparativa (SP vs. SR)',
        meaning: 'Compara sensibilidade a sinais de punição/frustração contra atração por incentivos e ganhos.',
        action: 'Utilizar o BIS/BAS (IPIP) ativo no Nível 03.',
        tone: 'neutral',
        matches: () => true,
      },
    ],
    getClinicalAction: () => 'Referência teórica complementar ao BIS/BAS ativo.',
  },

  // =========================================================================
  // NÍVEL 04 — COGNIÇÃO E PROCESSAMENTO
  // =========================================================================
  'inst:nfc:pending': {
    primaryAuthor: 'Cacioppo, Petty & Kao (1984)',
    construct: 'Necessidade de Cognição — tendência a engajar-se e apreciar esforço intelectual',
    timeframe: 'Preferência cognitiva habitual',
    scoringRule: '18 itens (1–5; 9 invertidos), soma de 18 a 90 pontos (média típica adulta entre 55 e 63 pontos).',
    limitationsNote:
      'NÃO possui ponto de corte diagnóstico oficial nem mede QI/inteligência: avalia motivação e prazer em pensar analiticamente.',
    cutoffBands: [
      {
        range: '18 – 44',
        label: 'Preferência por Simplicidade Pragmática',
        meaning: 'Maior inclinação a heurísticas práticas e soluções diretas em vez de abstração prolongada.',
        action: 'Apresentar informações de modo objetivo e visual.',
        tone: 'neutral',
      },
      {
        range: '45 – 64',
        label: 'Faixa Intermediária',
        meaning: 'Engaja em análise profunda quando o tema exige, mantendo economia cognitiva no cotidiano.',
        action: 'Ajustar profundidade de estudo conforme relevância da meta.',
        tone: 'positive',
      },
      {
        range: '65 – 90',
        label: 'Alta Necessidade de Cognição',
        meaning: 'Forte prazer intrínseco por investigação lógica, complexidade conceitual e pensamento crítico.',
        action: 'Cuidar para não prolongar decisões simples por excesso de análise.',
        tone: 'positive',
        matches: () => true,
      },
    ],
    getClinicalAction: () => 'Cruzar com Perfil Mental (HBDI) e Mindset do COMET para visão cognitiva completa.',
  },

  // =========================================================================
  // NÍVEL 05 — AUTOIMAGEM E BEM-ESTAR
  // =========================================================================
  'inst:rses:pending': {
    primaryAuthor: 'Morris Rosenberg (1965) · Univ. of Maryland / Hutz & Zanon (BR)',
    construct: 'Autoestima Global (sentimento geral de valor próprio)',
    timeframe: 'Autopercepção geral habitual',
    scoringRule: '10 itens (0–3 na versão 0–30, com 5 itens invertidos: 2, 5, 6, 8 e 9).',
    limitationsNote:
      'A University of Maryland declara explicitamente que NÃO existem pontos de corte clínicos oficiais para "alta" ou "baixa" autoestima; as faixas abaixo são heurísticas práticas aplicadas na literatura.',
    cutoffBands: [
      {
        range: '0 – 14',
        label: 'Autoestima Rebaixada (Heurística Aplicada)',
        meaning: 'Predomínio de autocrítica negativa e dúvida sobre o próprio valor pessoal.',
        action: 'Investigar fatores associados (humor deprimido, perfeccionismo) em acompanhamento.',
        tone: 'caution',
      },
      {
        range: '15 – 25',
        label: 'Faixa Normativa / Adequada (Heurística Aplicada)',
        meaning: 'Senso equilibrado de valor próprio e aceitação realista de qualidades e limites.',
        action: 'Preservar autopercepção baseada em coerência e valores.',
        tone: 'positive',
        matches: () => true,
      },
      {
        range: '26 – 30',
        label: 'Autoestima Elevada',
        meaning: 'Forte convicção de valor pessoal e resiliência frente a críticas pontuais.',
        action: 'Manter abertura honesta a feedbacks externos.',
        tone: 'positive',
      },
    ],
    getClinicalAction: () => 'Complementar à leitura recente do WHO-5 (integrado ao PERMA do COMET).',
  },
  'inst:swls:pending': {
    primaryAuthor: 'Ed Diener, Robert A. Emmons, Randy J. Larsen & Sharon Griffin (1985)',
    construct: 'Satisfação Global com a Vida (julgamento cognitivo amplo da própria trajetória)',
    timeframe: 'Avaliação global da vida como um todo',
    scoringRule: '5 itens em escala Likert de 1 a 7, totalizando de 5 a 35 pontos nas 7 faixas oficiais de Diener.',
    limitationsNote: 'Mede julgamento cognitivo global, distinto de humor positivo momentâneo ou bem-estar das últimas 2 semanas (WHO-5).',
    cutoffBands: [
      { range: '31 – 35', label: 'Extremamente Satisfeito', meaning: 'Condições de vida percebidas como excelentes em quase todas as áreas.', action: 'Manter equilíbrio e propósito.', tone: 'positive' },
      { range: '26 – 30', label: 'Satisfeito', meaning: 'Vida percebida como boa na maioria dos domínios importantes.', action: 'Focar em ajustes pontuais de crescimento.', tone: 'positive', matches: () => true },
      { range: '21 – 25', label: 'Levemente Satisfeito', meaning: 'Balanço positivo, porém com áreas visíveis pedindo atenção.', action: 'Priorizar 1–2 domínios de melhoria prática.', tone: 'neutral' },
      { range: '20', label: 'Ponto Neutro', meaning: 'Satisfação e insatisfação igualmente equilibradas.', action: 'Mapear fontes concretas de desgaste.', tone: 'neutral' },
      { range: '15 – 19', label: 'Levemente Insatisfeito', meaning: 'Desconforto recorrente em áreas relevantes (trabalho, rotina ou vínculos).', action: 'Rever prioridades e metas de curto prazo.', tone: 'caution' },
      { range: '10 – 14', label: 'Insatisfeito', meaning: 'Insatisfação expressiva em múltiplos aspectos da vida.', action: 'Avaliar suporte psicossocial e possíveis fatores emocionais.', tone: 'alert' },
      { range: '5 – 9', label: 'Extremamente Insatisfeito', meaning: 'Sofrimento significativo com a trajetória atual.', action: 'Recomendar acolhimento profissional estruturado.', tone: 'alert' },
    ],
    getClinicalAction: () => 'Interpretar pelas 7 faixas originais de Diener em conjunto com o PERMA + WHO-5.',
  },

  // =========================================================================
  // NÍVEL 06 — RELACIONAMENTOS E CONEXÃO
  // =========================================================================
  'inst:csi16:pending': {
    primaryAuthor: 'Jeffry L. Funk & Ronald D. Rogge (2007)',
    construct: 'Satisfação Conjugal / Relacional Percebida pelo Respondente',
    timeframe: 'Percepção atual sobre o relacionamento',
    scoringRule: '16 itens (item 1 de 0–6; demais 0–5 com item 2 invertido), total de 0 a 81 pontos via TRI.',
    limitationsNote: 'Mede apenas a satisfação subjetiva do respondente com a relação — nunca avalia nem rotula o caráter ou personalidade do parceiro.',
    cutoffBands: [
      {
        range: '0 – 51',
        label: 'Desgaste / Insatisfação Relacional Significativa (< 52)',
        meaning: 'Abaixo do corte validado de 51,5 de Funk & Rogge, diferenciando relações em sofrimento.',
        action: 'Indica oportunidade de diálogo estruturado ou terapia de casal.',
        tone: 'caution',
      },
      {
        range: '52 – 81',
        label: 'Satisfação Relacional Preservada (≥ 52)',
        meaning: 'Acima do limiar de corte, sugerindo percepção positiva de vínculo e parceria.',
        action: 'Manter rituais de cuidado mútuo e comunicação aberta.',
        tone: 'positive',
        matches: () => true,
      },
    ],
    getClinicalAction: () => 'Ponto de corte publicado por Funk & Rogge (2007): escores abaixo de 51,5 indicam sofrimento relacional clinicamente relevante.',
  },
  'inst:ucla:pending': {
    primaryAuthor: 'Daniel W. Russell (1996) · Adaptação BR: UCLA-BR (Barroso et al., 2016)',
    construct: 'Solidão Subjetiva Percebida vs. Senso de Conexão Social',
    timeframe: 'Frequência habitual de sentimentos de conexão/isolamento',
    scoringRule: '20 itens (1–4 na V3, 9 itens positivos invertidos: 1, 5, 6, 9, 10, 15, 16, 19 e 20), total de 20 a 80.',
    limitationsNote:
      'NÃO possui corte diagnóstico oficial único na V3 (Russell, 1996). Diferencia solidão subjetiva de estar fisicamente só.',
    cutoffBands: [
      {
        range: '20 – 34',
        label: 'Baixa Solidão Subjetiva (Referência Aplicada)',
        meaning: 'Senso preservado de pertencimento e apoio social percebido.',
        action: 'Sustentar conexões presenciais e trocas significativas.',
        tone: 'positive',
        matches: () => true,
      },
      {
        range: '35 – 49',
        label: 'Solidão Moderada (Referência Aplicada)',
        meaning: 'Lacunas intermitentes na qualidade ou profundidade das conexões sociais.',
        action: 'Investir em vínculos de confiança e espaços de convivência.',
        tone: 'caution',
      },
      {
        range: '50 – 80',
        label: 'Solidão Elevada (Referência Aplicada)',
        meaning: 'Sentimento persistente de desconexão social, frequentemente associado a desgaste emocional.',
        action: 'Explorar barreiras relacionais e rastrear sintomas afetivos em acompanhamento.',
        tone: 'alert',
      },
    ],
    getClinicalAction: () => 'Escala contínua sem corte nosológico fixo; interpretar em conjunto com humor e rede de apoio.',
  },

  // =========================================================================
  // NÍVEL 07 — INSTRUMENTOS DE APLICAÇÃO PROFISSIONAL (21 INSTRUMENTOS)
  // =========================================================================
  'inst:phq9:v1': {
    primaryAuthor: 'Kurt Kroenke, Robert L. Spitzer & Janet B. W. Williams (2001)',
    construct: 'Gravidade de sintomas depressivos segundo critérios DSM e rastreio de risco no item 9',
    timeframe: 'Últimas 2 semanas',
    scoringRule:
      'Soma de 9 itens pontuados de 0 ("Nenhuma vez") a 3 ("Quase todos os dias"), totalizando 0 a 27. Item 9 atua como sentinela independente de segurança.',
    limitationsNote:
      'Rastreamento quantitativo de alta sensibilidade (~88%) e especificidade (~88%) no corte ≥ 10; NÃO substitui entrevista diagnóstica clínica nem exclui causas clínicas/luto.',
    cutoffBands: [
      {
        range: '0 – 4',
        label: 'Mínimo / Ausente',
        meaning: 'Sintomas depressivos mínimos ou ausentes nas últimas 2 semanas.',
        action: 'Sem indicação de intervenção imediata; monitorar conforme queixa clínica.',
        tone: 'positive',
        matches: (s) => (s.overallScore ?? 0) <= 4,
      },
      {
        range: '5 – 9',
        label: 'Leve (Subclínico)',
        meaning: 'Presença de sintomas leves ou pontuais (sono, cansaço, interesse), geralmente sem preenchimento sindrômico completo.',
        action: 'Acompanhamento expectante (watchful waiting), orientação de hábitos e reavaliação em 2–4 semanas.',
        tone: 'neutral',
        matches: (s) => (s.overallScore ?? 0) >= 5 && (s.overallScore ?? 0) <= 9,
      },
      {
        range: '10 – 14',
        label: 'Moderado (Corte Clínico Padrão ≥ 10)',
        meaning: 'Limiar ótimo validado para provável episódio depressivo; impacto perceptível na rotina.',
        action: 'Avaliação diagnóstica estruturada e plano terapêutico ativo (psicoterapia e/ou farmacoterapia).',
        tone: 'caution',
        matches: (s) => (s.overallScore ?? 0) >= 10 && (s.overallScore ?? 0) <= 14,
      },
      {
        range: '15 – 19',
        label: 'Moderadamente Grave',
        meaning: 'Carga sintomática elevada com provável comprometimento funcional significativo.',
        action: 'Início imediato de tratamento ativo combinado ou especializado e monitoramento próximo.',
        tone: 'alert',
        matches: (s) => (s.overallScore ?? 0) >= 15 && (s.overallScore ?? 0) <= 19,
      },
      {
        range: '20 – 27',
        label: 'Grave',
        meaning: 'Sintomatologia depressiva severa com elevado prejuízo pessoal, social e ocupacional.',
        action: 'Avaliação psiquiátrica/clínica prioritária, manejo intensivo e checagem ativa de segurança.',
        tone: 'alert',
        matches: (s) => (s.overallScore ?? 0) >= 20,
      },
    ],
    getClinicalAction: (s) => {
      const score = s.overallScore ?? 0;
      const item9Alert = s.sentinelAlerts.length > 0;
      const base =
        score >= 20
          ? 'Conduta prioritária: encaminhamento/avaliação psiquiátrica imediata e plano terapêutico intensivo.'
          : score >= 15
          ? 'Conduta: avaliação diagnóstica completa e início de tratamento ativo (psicoterapia e consideração farmacológica).'
          : score >= 10
          ? 'Corte padrão atingido (≥ 10): conduzir entrevista diagnóstica formal e estruturar plano de cuidado.'
          : score >= 5
          ? 'Faixa leve (5–9): acompanhar evolução temporal, investigar estressores e reaplicar em retorno se necessário.'
          : 'Faixa mínima (0–4): ausência de sobrecarga depressiva relevante no período avaliado.';
      return item9Alert
        ? `PRIORIDADE DE SEGURANÇA (Item 9 > 0): avaliar risco de autoagressão/suicídio imediatamente antes de qualquer outra conduta. ${base}`
        : base;
    },
  },
  'inst:phq8:v1': {
    primaryAuthor: 'Kroenke, Strine, Spitzer, Williams, Berry & Mokdad (2009)',
    construct: 'Gravidade de sintomas depressivos sem o item de ideação suicida (uso populacional/não clínico)',
    timeframe: 'Últimas 2 semanas',
    scoringRule: 'Soma dos 8 primeiros itens do PHQ (0–3 cada; amplitude 0 a 24), mantendo exatamente os mesmos pontos de corte do PHQ-9.',
    limitationsNote:
      'Por omitir o item 9, não detecta ideação suicida ou risco agudo de autoagressão — exige pergunta clínica direta se houver suspeita.',
    cutoffBands: [
      { range: '0 – 4', label: 'Mínimo', meaning: 'Carga depressiva mínima nas últimas 2 semanas.', action: 'Sem ação imediata.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 4 },
      { range: '5 – 9', label: 'Leve', meaning: 'Sintomas leves ou transitórios.', action: 'Monitoramento e orientação preventiva.', tone: 'neutral', matches: (s) => (s.overallScore ?? 0) >= 5 && (s.overallScore ?? 0) <= 9 },
      { range: '10 – 14', label: 'Moderado (Corte ≥ 10)', meaning: 'Limiar validado equivalente ao PHQ-9 para provável depressão.', action: 'Entrevista clínica e plano de intervenção.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 10 && (s.overallScore ?? 0) <= 14 },
      { range: '15 – 19', label: 'Moderadamente Grave', meaning: 'Elevada intensidade sintomática.', action: 'Tratamento ativo estruturado.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 15 && (s.overallScore ?? 0) <= 19 },
      { range: '20 – 24', label: 'Grave', meaning: 'Sintomatologia severa.', action: 'Atendimento especializado prioritário.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 20 },
    ],
    getClinicalAction: (s) => {
      const score = s.overallScore ?? 0;
      return score >= 10
        ? 'Escore ≥ 10 indica investigação clínica formal de episódio depressivo e avaliação direta de segurança (não coberta pelo PHQ-8).'
        : 'Escore abaixo do corte clínico (10); monitorar evolução dos itens pontuados em retorno.';
    },
  },
  'inst:phq4:v1': {
    primaryAuthor: 'Kroenke, Spitzer, Williams & Löwe (2009) · Löwe et al. (2010)',
    construct: 'Rastreio ultrabreve combinado de Ansiedade (GAD-2) e Depressão (PHQ-2)',
    timeframe: 'Últimas 2 semanas',
    scoringRule: '4 itens (0–3): GAD-2 (itens 1–2, 0–6) e PHQ-2 (itens 3–4, 0–6). Corte independente ≥ 3 em cada subescala. Soma total 0–12.',
    limitationsNote: 'Instrumento exclusivamente de triagem ultrabreve: qualquer subescala ≥ 3 exige aplicação da escala completa (GAD-7 e/ou PHQ-9).',
    cutoffBands: [
      { range: '0 – 2 (Total / Sub)', label: 'Normal / Negativo', meaning: 'Ambas as subescalas abaixo de 3 pontos.', action: 'Sem indicação de aprofundamento por triagem.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 2 },
      { range: '3 – 5 (Total)', label: 'Leve (Atenção Subliminar)', meaning: 'Sintomas leves combinados; verificar se GAD-2 ou PHQ-2 atingiu ≥ 3.', action: 'Se subescala < 3, apenas monitorar; se ≥ 3, aplicar GAD-7/PHQ-9.', tone: 'neutral', matches: (s) => (s.overallScore ?? 0) >= 3 && (s.overallScore ?? 0) <= 5 },
      { range: '6 – 8 (Total) ou Sub ≥ 3', label: 'Moderado / Triagem Positiva', meaning: 'Pelo menos um eixo sugere ansiedade ou depressão clinicamente relevante.', action: 'Aplicar GAD-7 e/ou PHQ-9 completos imediatamente.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 6 && (s.overallScore ?? 0) <= 8 },
      { range: '9 – 12 (Total)', label: 'Grave', meaning: 'Elevação combinada intensa em ansiedade e humor deprimido.', action: 'Avaliação clínica abrangente prioritária + checagem de segurança.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 9 },
    ],
    getClinicalAction: (s) => {
      const anx = s.dimensions.find((d) => d.dimensionId === 'anxiety')?.score ?? 0;
      const dep = s.dimensions.find((d) => d.dimensionId === 'depression')?.score ?? 0;
      const triggers: string[] = [];
      if (anx >= 3) triggers.push('GAD-2 ≥ 3 (aplicar GAD-7)');
      if (dep >= 3) triggers.push('PHQ-2 ≥ 3 (aplicar PHQ-9)');
      return triggers.length > 0
        ? `Triagem positiva em: ${triggers.join(' e ')}.`
        : 'Nenhuma das subescalas atingiu o corte ≥ 3; manter monitoramento de rotina.';
    },
  },
  'inst:phq15:v1': {
    primaryAuthor: 'Kroenke, Spitzer & Williams (2002)',
    construct: 'Carga de sintomas somáticos / físicos percebidos',
    timeframe: 'Últimas 4 semanas',
    scoringRule: '15 itens pontuados de 0 ("Não incomodou"), 1 ("Incomodou um pouco") a 2 ("Incomodou muito"), totalizando 0 a 30 (item 4 opcional).',
    limitationsNote:
      'Mede intensidade de sintomas físicos independentemente da etiologia: NÃO distingue sozinho doenças orgânicas de somatização — exige correlação médica.',
    cutoffBands: [
      { range: '0 – 4', label: 'Mínima', meaning: 'Carga somática mínima nas últimas 4 semanas.', action: 'Sem indicação específica.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 4 },
      { range: '5 – 9', label: 'Baixa', meaning: 'Presença discreta de queixas físicas isoladas (ex.: cansaço, sono ou dor pontual).', action: 'Observar hábitos de sono, ergonomia e estresse.', tone: 'neutral', matches: (s) => (s.overallScore ?? 0) >= 5 && (s.overallScore ?? 0) <= 9 },
      { range: '10 – 14', label: 'Média (Limiar de Atenção Somática ≥ 10)', meaning: 'Carga física moderada frequentemente usada como corte para síndrome somática.', action: 'Investigar causas clínicas orgânicas + avaliar ansiedade/depressão associadas.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 10 && (s.overallScore ?? 0) <= 14 },
      { range: '15 – 30', label: 'Alta', meaning: 'Elevado comprometimento por sintomas físicos múltiplos; forte associação com prejuízo funcional.', action: 'Avaliação médica e psicológica integrada multidisciplinar.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 15 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 10
        ? 'Escore ≥ 10 recomenda avaliação médica para descartar condições clínicas orgânicas em paralelo ao rastreio de estresse/humor.'
        : 'Carga somática baixa/mínima; acompanhar eventuais queixas físicas focais relatadas.',
  },
  'inst:gad7:v1': {
    primaryAuthor: 'Robert L. Spitzer, Kurt Kroenke, Janet B. W. Williams & Bernd Löwe (2006)',
    construct: 'Gravidade de Ansiedade Generalizada (preocupação excessiva, tensão e inquietação)',
    timeframe: 'Últimas 2 semanas',
    scoringRule: 'Soma de 7 itens (0–3; total 0 a 21). Ponto de corte padrão ≥ 10 apresenta sensibilidade ~89% e especificidade ~82% para TAG.',
    limitationsNote: 'Também se eleva em transtorno de pânico, fobia social e estresse pós-traumático; requer entrevista diferencial.',
    cutoffBands: [
      { range: '0 – 4', label: 'Mínima', meaning: 'Sem sinais relevantes de ansiedade generalizada.', action: 'Manter acompanhamento usual.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 4 },
      { range: '5 – 9', label: 'Leve', meaning: 'Preocupação ou dificuldade para relaxar em intensidade leve.', action: 'Acompanhamento em retorno (watchful waiting) e estratégias de regulação.', tone: 'neutral', matches: (s) => (s.overallScore ?? 0) >= 5 && (s.overallScore ?? 0) <= 9 },
      { range: '10 – 14', label: 'Moderada (Corte Clínico Padrão ≥ 10)', meaning: 'Limiar ótimo para provável Transtorno de Ansiedade Generalizada.', action: 'Avaliação diagnóstica formal e plano terapêutico estruturado (TCC / médico).', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 10 && (s.overallScore ?? 0) <= 14 },
      { range: '15 – 21', label: 'Grave', meaning: 'Ansiedade intensa com provável interferência significativa em sono, foco e rotina.', action: 'Tratamento clínico ativo imediato e avaliação especializada.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 15 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 10
        ? 'Escore ≥ 10 atinge o ponto de corte validado de Spitzer et al. (2006): recomenda-se entrevista diagnóstica para TAG e transtornos ansiosos.'
        : 'Ansiedade abaixo do ponto de corte (10); monitorar se sintomas de preocupação/tensão aumentarem.',
  },
  'inst:dass21:v1': {
    primaryAuthor: 'S. H. Lovibond & P. F. Lovibond (1995) · Adaptação BR: Vignola & Tucci (2014)',
    construct: 'Modelo Tripartido Dimensional: Depressão (afeto positivo baixo), Ansiedade (hiperativação autonômica) e Estresse (tensão crônica)',
    timeframe: 'Última semana',
    scoringRule: '21 itens (0–3; 7 por subescala). A soma bruta de cada subescala é obrigatoriamente multiplicada por 2 para equivaler à DASS-42 (0–42).',
    limitationsNote:
      'Escala estritamente DIMENSIONAL: os rótulos (Normal, Leve, Moderado, Severo) baseiam-se em percentis normativos da população e NÃO constituem diagnóstico psiquiátrico categórico.',
    cutoffBands: [
      {
        range: 'Dep ≤9 · Ans ≤7 · Est ≤14',
        label: 'Normal',
        meaning: 'Níveis de desconforto emocional dentro do esperado na população geral.',
        action: 'Manter práticas habituais de autocuidado.',
        tone: 'positive',
        matches: (s) => s.dimensions.every((d) => d.bandTone === 'positive'),
      },
      {
        range: 'Dep 10–13 · Ans 8–9 · Est 15–18',
        label: 'Leve',
        meaning: 'Elevação discreta acima da média normativa no respectivo eixo.',
        action: 'Observar gatilhos recentes e proteger recuperação/descanso.',
        tone: 'neutral',
        matches: (s) =>
          s.dimensions.some((d) => d.bandTone === 'neutral') &&
          !s.dimensions.some((d) => d.bandTone === 'caution' || d.bandTone === 'alert'),
      },
      {
        range: 'Dep 14–20 · Ans 10–14 · Est 19–25',
        label: 'Moderado',
        meaning: 'Sofrimento significativo no eixo elevado exigindo atenção clínica focada.',
        action: 'Investigar em entrevista clínica e iniciar estratégias direcionadas.',
        tone: 'caution',
        matches: (s) =>
          s.dimensions.some((d) => d.bandTone === 'caution') &&
          !s.dimensions.some((d) => d.bandTone === 'alert'),
      },
      {
        range: 'Dep ≥21 · Ans ≥15 · Est ≥26',
        label: 'Severo / Extremamente Severo',
        meaning: 'Alta concentração de sintomas emocionais/fisiológicos na última semana.',
        action: 'Avaliação clínica prioritária e acompanhamento psicológico/psiquiátrico.',
        tone: 'alert',
        matches: (s) => s.dimensions.some((d) => d.bandTone === 'alert'),
      },
    ],
    getClinicalAction: (s) => {
      const elevated = s.dimensions.filter((d) => d.bandTone === 'caution' || d.bandTone === 'alert');
      if (elevated.length > 0) {
        return `Eixos em atenção: ${elevated.map((e) => `${e.shortName} (${e.score})`).join(', ')}. Direcionar investigação clínica para esses domínios.`;
      }
      return 'As três dimensões mantiveram-se dentro das faixas normal/leve na última semana.';
    },
  },
  'inst:cesd:v1': {
    primaryAuthor: 'Lenore Sawyer Radloff (1977) · Silveira & Jorge (1998, BR)',
    construct: 'Sintomatologia depressiva comunitária em 4 dimensões (Afeto Deprimido, Afeto Positivo, Somático/Iniciativa e Interpessoal)',
    timeframe: 'Última semana',
    scoringRule: '20 itens (0–3), invertendo os 4 itens positivos (4, 8, 12 e 16). Amplitude de 0 a 60 pontos. Corte clássico ≥ 16.',
    limitationsNote:
      'Mede sintomas na semana recente e possui alta sensibilidade a sofrimento transitório; ≥ 16 sinaliza risco elevado ("At Risk"), enquanto ≥ 21–24 aumenta especificidade.',
    cutoffBands: [
      { range: '0 – 15', label: 'Abaixo do Ponto de Corte', meaning: 'Sintomatologia depressiva dentro da faixa não clínica comunitária.', action: 'Sem indicativo de sobrecarga depressiva relevante.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) < 16 },
      { range: '16 – 20', label: 'Sintomas Elevados ("At Risk" · ≥ 16)', meaning: 'Corte clássico de Radloff (1977) para rastreio epidemiológico e atenção primária.', action: 'Realizar entrevista clínica para verificar persistência e diagnóstico diferencial.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 16 && (s.overallScore ?? 0) <= 20 },
      { range: '21 – 60', label: 'Alta Probabilidade Sintomática (≥ 21)', meaning: 'Limiar de maior especificidade clínica para quadro depressivo relevante.', action: 'Avaliação clínica completa e definição de plano terapêutico.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 21 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 16
        ? 'Pontuação atingiu ou superou o corte ≥ 16 de Radloff: recomenda-se investigação diagnóstica clínica estruturada.'
        : 'Pontuação abaixo de 16; acompanhar apenas se houver queixa clínica específica nos fatores somático ou afetivo.',
  },
  'inst:k10:v1': {
    primaryAuthor: 'Ronald C. Kessler et al. (2002) · Andrews & Slade (2001)',
    construct: 'Sofrimento Psicológico Inespecífico global (sintomas ansiosos e depressivos combinados)',
    timeframe: 'Últimos 30 dias',
    scoringRule: '10 itens (escala 1–5; total de 10 a 50). Sistema adotado segue as faixas clínicas 10–19 / 20–24 / 25–29 / 30–50 (nota: o Australian Bureau of Statistics também adota cortes 10–15 / 16–21 / 22–29 / 30–50).',
    limitationsNote: 'Não diferencia qual transtorno específico está presente; aponta o nível global de sobrecarga emocional nos últimos 30 dias.',
    cutoffBands: [
      { range: '10 – 19', label: 'Baixo Sofrimento / Provável Bem-Estar', meaning: 'Baixa carga de nervosismo, exaustão e tristeza nos últimos 30 dias (nota: escores 16–19 ficam na faixa moderada na convenção ABS).', action: 'Sem indicação de intervenção imediata.', tone: 'positive', matches: (s) => (s.overallScore ?? 10) <= 19 },
      { range: '20 – 24', label: 'Sofrimento Psicológico Leve', meaning: 'Desgaste emocional leve no último mês.', action: 'Observar estressores e acompanhar evolução.', tone: 'neutral', matches: (s) => (s.overallScore ?? 10) >= 20 && (s.overallScore ?? 10) <= 24 },
      { range: '25 – 29', label: 'Sofrimento Psicológico Moderado', meaning: 'Probabilidade elevada de transtorno ansioso ou depressivo leve-moderado.', action: 'Aplicar instrumentos específicos (PHQ-9 / GAD-7) e entrevista clínica.', tone: 'caution', matches: (s) => (s.overallScore ?? 10) >= 25 && (s.overallScore ?? 10) <= 29 },
      { range: '30 – 50', label: 'Sofrimento Psicológico Grave', meaning: 'Forte probabilidade de sofrimento mental grave (SMI) com impacto funcional.', action: 'Avaliação clínica prioritária e plano terapêutico especializado.', tone: 'alert', matches: (s) => (s.overallScore ?? 10) >= 30 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 10) >= 25
        ? 'Sofrimento elevado nos últimos 30 dias: aprofundar com escalas específicas de ansiedade/depressão e avaliação clínica.'
        : 'Sofrimento inespecífico baixo/leve no período de 30 dias.',
  },
  'inst:k6:v1': {
    primaryAuthor: 'Ronald C. Kessler et al. (2003)',
    construct: 'Rastreio breve de Sofrimento Psicológico Inespecífico e Doença Mental Grave (SMI)',
    timeframe: 'Últimos 30 dias',
    scoringRule: '6 itens em codificação 0 a 4 ("Nenhuma vez" a "Todo o tempo"), total de 0 a 24. Corte clássico ≥ 13 para sofrimento grave (SMI).',
    limitationsNote: 'Versão curta extraída da K10; escore 5–12 indica sofrimento moderado em estudos epidemiológicos, enquanto ≥ 13 possui alta especificidade para transtorno mental grave.',
    cutoffBands: [
      { range: '0 – 4', label: 'Baixo Sofrimento', meaning: 'Sofrimento psicológico mínimo nos últimos 30 dias.', action: 'Sem necessidade de intervenção específica.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 4 },
      { range: '5 – 12', label: 'Sofrimento Moderado (Prochaska et al., 2012)', meaning: 'Desconforto emocional moderado justificável para atenção preventiva.', action: 'Investigar contexto, aplicar PHQ-9/GAD-7 se indicado e orientar cuidado.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 5 && (s.overallScore ?? 0) <= 12 },
      { range: '13 – 24', label: 'Sofrimento Psicológico Grave (Corte SMI ≥ 13)', meaning: 'Forte indicador de transtorno de ansiedade/humor com comprometimento relevante.', action: 'Avaliação diagnóstica especializada prioritária.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 13 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 13
        ? 'Escore ≥ 13 (Limiar SMI de Kessler): encaminhar para avaliação psiquiátrica/psicológica formal.'
        : (s.overallScore ?? 0) >= 5
        ? 'Faixa moderada (5–12): investigar sintomas específicos (sono, fadiga, apreensão) e acompanhar evolução.'
        : 'Baixo sofrimento psicológico global nos últimos 30 dias.',
  },
  'inst:gds15:v1': {
    primaryAuthor: 'Jerome A. Yesavage & Javaid I. Sheikh (1986) · Almeida & Almeida (1999, BR)',
    construct: 'Sintomas afetivos depressivos em adultos mais velhos / idosos (evitando confusão somática)',
    timeframe: 'Última semana',
    scoringRule: '15 perguntas Sim/Não (0–15). Pontua 1 para "Não" nos itens positivos invertidos (1, 5, 7, 11, 13) e 1 para "Sim" nos demais.',
    limitationsNote: 'Validada para população idosa (55/60+ anos). Deve ser interpretada com cautela se houver déficit cognitivo grave ou demência avançada.',
    cutoffBands: [
      { range: '0 – 5', label: 'Normal / Abaixo do Corte', meaning: 'Ausência de indicativo depressivo geriátrico significativo (nota: alguns manuais adotam 0–4).', action: 'Sem intervenção imediata; manter acompanhamento geriátrico usual.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 5 },
      { range: '6 – 10', label: 'Sugestivo de Depressão Leve-Moderada', meaning: 'Sinaliza perda de interesse, vazio ou redução de bem-estar merecendo entrevista.', action: 'Conduzir avaliação clínica geriátrica, checar perdas recentes, medicações e cognição.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 6 && (s.overallScore ?? 0) <= 10 },
      { range: '11 – 15', label: 'Forte Indicativo / Depressão Grave', meaning: 'Alta probabilidade de episódio depressivo clínico no adulto mais velho.', action: 'Encaminhamento especializado e avaliação ativa de rede de apoio e segurança.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 11 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 6
        ? 'Rastreio positivo na GDS-15 (≥ 6): investigar sintomas afetivos, histórico clínico, polifarmácia e rastreio cognitivo.'
        : 'Pontuação dentro da faixa esperada sem sinalização depressiva geriátrica.',
  },
  'inst:pc_ptsd_5:v1': {
    primaryAuthor: 'Annabelle Prins et al. (2016) · VA National Center for PTSD',
    construct: 'Triagem breve de Transtorno de Estresse Pós-Traumático (TEPT / DSM-5) em atenção primária',
    timeframe: 'Exposição ao longo da vida + sintomas no último mês',
    scoringRule: 'Questão filtro de trauma (Sim/Não). Se "Não", escore = 0. Se "Sim", somam-se 5 itens Sim/Não de sintomas DSM-5 (0–5).',
    limitationsNote: 'Rastreio inicial rápido; o VA define dois cortes: 3/5 (maior sensibilidade, ideal para não perder casos) e 4/5 (maior eficiência/especificidade). Nunca fecha diagnóstico de TEPT.',
    cutoffBands: [
      { range: '0 (ou Filtro Não)', label: 'Sem Relato ou Sem Reações Ativas', meaning: 'Sem exposição relatada ou zero reações pós-traumáticas positivas.', action: 'Sem indicação de aprofundamento para TEPT no momento.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) === 0 },
      { range: '1 – 2', label: 'Reações Abaixo dos Cortes de Triagem', meaning: 'Exposição presente com 1–2 reações pontuais abaixo dos cortes 3–4 do VA.', action: 'Acolher relato caso haja sofrimento clínico e monitorar evolução.', tone: 'neutral', matches: (s) => (s.overallScore ?? 0) >= 1 && (s.overallScore ?? 0) <= 2 },
      { range: '3', label: 'Limiar Sensível (Corte 3/5 do VA)', meaning: 'Maximiza sensibilidade (especialmente importante em mulheres ou triagens preventivas).', action: 'Aplicar PCL-5 completa ou entrevista diagnóstica estruturada (CAPS-5).', tone: 'caution', matches: (s) => (s.overallScore ?? 0) === 3 },
      { range: '4 – 5', label: 'Triagem Positiva Padrão (Corte ≥ 4/5 do VA)', meaning: 'Alta probabilidade de TEPT segundo validação do National Center for PTSD.', action: 'Encaminhar para avaliação diagnóstica formal (CAPS-5 / especialista em trauma).', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 4 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 3
        ? 'Rastreio acima do corte sensível/padrão (3–4/5): prosseguir imediatamente com PCL-5 ou entrevista estruturada CAPS-5.'
        : 'Abaixo dos pontos de corte 3–4; respeitar contexto clínico caso a pessoa relate impacto do evento.',
  },
  'inst:pcl5:v1': {
    primaryAuthor: 'Frank W. Weathers et al. (2013) · VA National Center for PTSD',
    construct: 'Intensidade dos 20 sintomas de TEPT do DSM-5 nos clusters B, C, D e E',
    timeframe: 'Último mês',
    scoringRule: '20 itens (0–4; total 0–80). Analisa-se o escore total (faixa provisória 31–33 do VA) E a regra de clusters DSM-5 (itens ≥ 2: ≥1 em B, ≥1 em C, ≥2 em D, ≥2 em E).',
    limitationsNote: 'Provisório — o diagnóstico definitivo de TEPT exige verificação do Critério A (trauma qualificante) e entrevista clínica (ex.: CAPS-5).',
    cutoffBands: [
      { range: '0 – 30', label: 'Abaixo da Faixa Provisória VA', meaning: 'Carga sintomática global abaixo de 31; verificar ainda clusters focais ≥ 2.', action: 'Avaliar sofrimento residual nos clusters individuais.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 30 },
      { range: '31 – 33', label: 'Faixa Limítrofe Provisória (VA NCPTSD)', meaning: 'Intervalo inicial de corte sugerido pelo VA dependendo da população e finalidade do rastreio.', action: 'Conferir regra de clusters DSM-5 e realizar entrevista CAPS-5.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 31 && (s.overallScore ?? 0) <= 33 },
      { range: '34 – 80', label: 'Acima do Corte Provisório (Provável TEPT)', meaning: 'Forte compatibilidade com TEPT clínico; recomenda-se atenção focada em trauma.', action: 'Avaliação diagnóstica formal e psicoterapia baseada em evidências (CPT, PE ou EMDR).', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 34 },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 31
        ? 'Atingiu a faixa provisória 31–33+ do VA: confirmar Critério A, checar critérios B–E e considerar CAPS-5 / terapia focada em trauma.'
        : 'Total abaixo de 31; revisar se há clusters específicos elevados que demandem acolhimento.',
  },
  'inst:asrs6:v1': {
    primaryAuthor: 'Ronald C. Kessler et al. (2005) · OMS / Harvard Medical School',
    construct: 'Rastreamento nuclear de TDAH em adultos (Parte A da ASRS-v1.1: 4 itens de desatenção + 2 de hiperatividade)',
    timeframe: 'Últimos 6 meses',
    scoringRule:
      '6 itens (0 Nunca a 4 Muito frequentemente). Cada item tem corte próprio (áreas sombreadas): ≥ 2 ("Às vezes") nos itens 1–3; ≥ 3 ("Frequentemente") nos itens 4–6. Triagem positiva: ≥ 4 itens acima do limiar.',
    limitationsNote:
      'Triagem de adulto NÃO diagnostica TDAH: o diagnóstico exige início dos sintomas na infância (< 12 anos), prejuízo em ≥ 2 contextos e exclusão de transtornos de ansiedade, humor, sono ou uso de substâncias.',
    cutoffBands: [
      {
        range: '0 – 3 Itens',
        label: 'Abaixo do Limiar de Triagem (< 4)',
        meaning: 'Menos de 4 itens atingiram a área sombreada da OMS; baixa probabilidade de TDAH por este rastreio.',
        action: 'Se houver queixa de foco (ex.: 2–3 itens), investigar estresse, sono ou sobrecarga antes de suspeitar de TDAH.',
        tone: 'positive',
        matches: (s) => (s.overallScore ?? 0) <= 3,
      },
      {
        range: '4 – 6 Itens',
        label: 'Triagem Positiva Compatível com TDAH Adulto (≥ 4)',
        meaning: 'Pelo menos 4 sintomas nucleares atingiram frequência crítica nos últimos 6 meses.',
        action: 'Conduzir entrevista clínica completa com histórico infantil/escolar e diagnósticos diferenciais.',
        tone: 'caution',
        matches: (s) => (s.overallScore ?? 0) >= 4,
      },
    ],
    getClinicalAction: (s) =>
      (s.overallScore ?? 0) >= 4
        ? 'Triagem positiva (≥ 4 itens na área sombreada): investigar história desenvolvimental na infância, prejuízo funcional cruzado e comorbidades.'
        : 'Abaixo do corte ≥ 4; explorar causas contextuais (cansaço, privação de sono, estresse) para os itens pontuados.',
  },
  'inst:audit:v1': {
    primaryAuthor: 'Thomas F. Babor, John C. Higgins-Biddle, John B. Saunders & Maristela G. Monteiro (OMS, 2001)',
    construct: 'Padrão de consumo de álcool em 3 domínios: Consumo de Risco (1–3), Sintomas de Dependência (4–6) e Danos Associados (7–10)',
    timeframe: 'Últimos 12 meses',
    scoringRule: '10 itens (0–4 cada; soma de 0 a 40), estratificados nas 4 Zonas de Risco e condutas SBIRT da OMS.',
    limitationsNote: 'Na Zona IV (≥ 20), atenção médica obrigatória antes de recomendar interrupção abrupta devido ao risco de síndrome de abstinência alcoólica grave.',
    cutoffBands: [
      { range: '0 – 7', label: 'Zona I · Baixo Risco / Abstinência', meaning: 'Consumo dentro dos limites de baixo risco ou abstinência.', action: 'Educação preventiva sobre álcool e reforço positivo.', tone: 'positive', matches: (s) => (s.overallScore ?? 0) <= 7 },
      { range: '8 – 15', label: 'Zona II · Uso de Risco', meaning: 'Padrão acima do limite seguro, elevando risco futuro à saúde.', action: 'Orientação simples / Intervenção Breve (SBIRT) sobre limites seguros.', tone: 'caution', matches: (s) => (s.overallScore ?? 0) >= 8 && (s.overallScore ?? 0) <= 15 },
      { range: '16 – 19', label: 'Zona III · Uso Nocivo', meaning: 'Uso já associado a consequências físicas, sociais ou psicológicas.', action: 'Aconselhamento breve estendido e monitoramento contínuo.', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 16 && (s.overallScore ?? 0) <= 19 },
      { range: '20 – 40', label: 'Zona IV · Provável Dependência', meaning: 'Alta probabilidade de Transtorno por Uso de Álcool com sinais de dependência.', action: 'Avaliação diagnóstica formal e encaminhamento especializado (checar risco de abstinência).', tone: 'alert', matches: (s) => (s.overallScore ?? 0) >= 20 },
    ],
    getClinicalAction: (s) => {
      const score = s.overallScore ?? 0;
      if (score >= 20) return 'Zona IV (OMS): encaminhamento para avaliação especializada em dependência química; avaliar risco de abstinência clínica.';
      if (score >= 16) return 'Zona III (OMS): iniciar aconselhamento breve estruturado e monitoramento clínico próximo.';
      if (score >= 8) return 'Zona II (OMS): realizar orientação breve (SBIRT) sobre redução de danos e limites de baixo risco.';
      return 'Zona I (OMS): manter reforço educativo preventivo sobre consumo responsável.';
    },
  },
  'inst:aq10:pending': {
    primaryAuthor: 'Carrie Allison, Bonnie Auyeung & Simon Baron-Cohen (2012)',
    construct: 'Triagem rápida de traços do espectro autista em adultos sem deficiência intelectual',
    timeframe: 'Padrões habituais',
    scoringRule: '10 itens (0–10), onde respostas "Concordo" (itens 1, 7, 8, 10) ou "Discordo" (2, 3, 4, 5, 6, 9) somam 1 ponto.',
    limitationsNote: 'Triagem breve (NICE/ARC): escore < 6 não descarta TEA em adultos com alto mascaramento social ("camuflagem").',
    cutoffBands: [
      { range: '0 – 5', label: 'Abaixo do Limiar de Triagem', meaning: 'Menos de 6 traços nucleares endossados nesta triagem rápida.', action: 'Não indica encaminhamento isolado, salvo forte suspeita clínica.', tone: 'positive', matches: () => true },
      { range: '6 – 10', label: 'Triagem Positiva (Corte ≥ 6)', meaning: 'Sugere traços significativos do espectro autista.', action: 'Encaminhar para avaliação diagnóstica neuropsicológica/especializada completa.', tone: 'caution' },
    ],
    getClinicalAction: () => 'Corte ≥ 6 da diretriz NICE indica encaminhamento para equipe especializada em TEA adulto.',
  },
  'inst:eat26:pending': {
    primaryAuthor: 'David M. Garner, Marion P. Olmsted, Yvonne Bohr & Paul E. Garfinkel (1982)',
    construct: 'Atitudes alimentares de risco (Dieta, Bulimia/Preocupação e Controle Oral) + rastreio comportamental',
    timeframe: 'Comportamentos alimentares atuais e últimos 6 meses',
    scoringRule: '26 itens em escala de 6 pontos recodificada em 0-0-0-1-2-3 (item 26 invertido; soma 0–78). Corte clínico ≥ 20.',
    limitationsNote: 'Mesmo com soma < 20, respostas positivas nas 4 perguntas comportamentais (compulsão, purgação, uso de laxantes) ou IMC muito baixo exigem encaminhamento.',
    cutoffBands: [
      { range: '0 – 19', label: 'Abaixo do Corte Clínico', meaning: 'Baixo risco pela soma das subescalas (checar sempre perguntas comportamentais e IMC).', action: 'Manter acompanhamento usual se perguntas comportamentais negativas.', tone: 'positive', matches: () => true },
      { range: '20 – 78', label: 'Risco Alimentar Relevante (Corte ≥ 20)', meaning: 'Preocupação elevada com peso, dieta ou controle alimentar compatível com risco de transtorno alimentar.', action: 'Encaminhar para avaliação especializada interdisciplinar (psiquiatria, psicologia e nutrição).', tone: 'alert' },
    ],
    getClinicalAction: () => 'Considerar sempre os 3 critérios independentes de Garner: soma ≥ 20, perguntas comportamentais ou baixo peso.',
  },
  'inst:srs:pending': {
    primaryAuthor: 'John N. Constantino & Charles P. Gruber (SRS-2, 2012)',
    construct: 'Reciprocidade social em 5 subescalas (Percepção, Cognição, Comunicação, Motivação e Padrões Restritos)',
    timeframe: 'Últimos 6 meses',
    scoringRule: '65 itens convertidos em Escores T padronizados por idade/informante (Média = 50, DP = 10).',
    limitationsNote: 'Instrumento proprietário licenciado pela WPS/Hogrefe; escores elevados podem ocorrer também em ansiedade social severa ou TDAH.',
    cutoffBands: [
      { range: '≤ 59 T', label: 'Faixa Típica / Normal', meaning: 'Reciprocidade social dentro dos limites esperados.', action: 'Sem prejuízo social significativo evidenciado.', tone: 'positive', matches: () => true },
      { range: '60 – 65 T', label: 'Prejuízo Leve', meaning: 'Dificuldades sociais leves a moderadas; compatível com quadros sutis.', action: 'Avaliar contexto social e histórico desenvolvimental.', tone: 'neutral' },
      { range: '66 – 75 T', label: 'Prejuízo Moderado', meaning: 'Interferência substancial nas interações sociais cotidianas.', action: 'Indica investigação especializada para TEA e diagnósticos diferenciais.', tone: 'caution' },
      { range: '≥ 76 T', label: 'Prejuízo Severo', meaning: 'Comprometimento acentuado da reciprocidade social; forte associação com TEA clínico.', action: 'Avaliação diagnóstica multidisciplinar prioritária.', tone: 'alert' },
    ],
    getClinicalAction: () => 'Interpretar exclusivamente com tabelas normativas oficiais licenciadas.',
  },
  'inst:copm:pending': {
    primaryAuthor: 'Mary Law, Sue Baptiste, Anne Carswell, Mary Ann McColl, Helene Polatajko & Nancy Pollock (1991)',
    construct: 'Autopercepção de Desempenho e Satisfação nas ocupações prioritárias do cliente',
    timeframe: 'Momento atual vs. reavaliação após intervenção',
    scoringRule: 'Entrevista semiestruturada (até 5 problemas prioritários pontuados de 1 a 10 para Desempenho e Satisfação).',
    limitationsNote:
      'NÃO existe ponto de corte diagnóstico absoluto (ex.: abaixo de 5): a métrica oficial da COPM é a variação clínica intra-sujeito de ≥ 2 pontos entre pré e pós-intervenção.',
    cutoffBands: [
      { range: 'Médias 1 – 10', label: 'Linha de Base Individualizada', meaning: 'Registra prioridade percebida pelo próprio cliente em Autocuidado, Produtividade e Lazer.', action: 'Definir metas funcionais com o cliente.', tone: 'positive', matches: () => true },
      { range: 'Δ ≥ +2 pontos', label: 'Mudança Clinicamente Significativa (Reavaliação)', meaning: 'Ganho igual ou superior a 2 pontos na reavaliação comprova evolução ocupacional relevante.', action: 'Documentar progresso terapêutico.', tone: 'positive' },
    ],
    getClinicalAction: () => 'Medida centrada no cliente (Terapia Ocupacional); exige entrevista presencial/síncrona e reavaliação comparativa.',
  },
  'inst:sf12:pending': {
    primaryAuthor: 'John E. Ware Jr., Mark Kosinski & Susan D. Keller (1996)',
    construct: 'Qualidade de vida relacionada à saúde em dois sumários: Físico (PCS-12) e Mental (MCS-12)',
    timeframe: 'Últimas 4 semanas',
    scoringRule: '12 itens ponderados por algoritmo proprietário QualityMetric/Optum normalizado em Escore T (Média populacional = 50, DP = 10).',
    limitationsNote: 'Requer pesos licenciados oficiais; não deve ser pontuado por soma bruta simples.',
    cutoffBands: [
      { range: '≥ 50 T', label: 'Igual ou Acima da Média Normativa', meaning: 'Estado de saúde física/mental compatível ou superior à referência populacional.', action: 'Manter práticas preventivas.', tone: 'positive', matches: () => true },
      { range: '42 – 49 T', label: 'Ligeiramente Abaixo da Média', meaning: 'Limitação discreta ou redução leve de vitalidade/saúde.', action: 'Investigar impacto em rotina e sono.', tone: 'neutral' },
      { range: '< 42 T', label: 'Comprometimento Clínico Significativo', meaning: 'Prejuízo funcional físico ou sofrimento mental relevante (< 42 no MCS frequentemente associado a transtornos afetivos).', action: 'Avaliação médica/psicológica aprofundada.', tone: 'caution' },
    ],
    getClinicalAction: () => 'Norma T = 50 ± 10; valores abaixo de 42–45 sugerem comprometimento funcional relevante.',
  },
  'inst:sf36:pending': {
    primaryAuthor: 'John E. Ware Jr. & Cathy D. Sherbourne (1992) · Ciconelli et al. (1999, BR)',
    construct: '8 Domínios de Qualidade de Vida Relacionada à Saúde (0–100) + Sumários PCS/MCS',
    timeframe: 'Últimas 4 semanas',
    scoringRule: '36 itens transformados na fórmula oficial Raw Scale (0 = pior estado de saúde, 100 = melhor estado de saúde) em 8 domínios.',
    limitationsNote: 'Instrumento extenso exigindo cálculo ponderado oficial por domínio para uso clínico.',
    cutoffBands: [
      { range: '70 – 100', label: 'Funcionalidade Preservada', meaning: 'Boa qualidade de vida percebida no domínio avaliado.', action: 'Manter hábitos protetivos.', tone: 'positive', matches: () => true },
      { range: '45 – 69', label: 'Impacto Moderado', meaning: 'Limitação parcial em vitalidade, dor ou papel social/emocional.', action: 'Focar intervenções nos domínios mais baixos.', tone: 'neutral' },
      { range: '0 – 44', label: 'Prejuízo Funcional Acentuado', meaning: 'Comprometimento relevante em saúde física ou mental.', action: 'Acompanhamento médico e reabilitação multidisciplinar.', tone: 'caution' },
    ],
    getClinicalAction: () => 'Analisar cada um dos 8 domínios separadamente para identificar onde está a limitação funcional.',
  },
  'inst:stai_y1:pending': {
    primaryAuthor: 'Charles D. Spielberger et al. (1983) · IDATE (Biaggio & Natalício, 1979)',
    construct: 'Ansiedade-Estado (tensão emocional transitória no momento exato da aplicação)',
    timeframe: 'Neste exato momento',
    scoringRule: '20 itens (1–4; 10 itens invertidos), soma de 20 a 80 pontos.',
    limitationsNote: 'Mede estado situacional momentâneo (sensível ao contexto do exame/consulta), distinto de Ansiedade-Traço (STAI-Y2). Requer licença Mind Garden.',
    cutoffBands: [
      { range: '20 – 38', label: 'Ansiedade-Estado Baixa / Sob Controle', meaning: 'Abaixo do limiar empírico 39–41; calma situacional preservada.', action: 'Sem elevação ansiosa momentânea significativa.', tone: 'positive', matches: () => true },
      { range: '39 – 54', label: 'Ansiedade-Estado Moderada (Corte Empírico ≥ 39–41)', meaning: 'Apreensão situacional clinicamente perceptível.', action: 'Investigar estressores atuais e comparar com ansiedade basal.', tone: 'caution' },
      { range: '55 – 80', label: 'Ansiedade-Estado Elevada', meaning: 'Intensa ativação ansiosa e tensão autonômica no momento.', action: 'Acolhimento imediato e investigação clínica.', tone: 'alert' },
    ],
    getClinicalAction: () => 'Referência empírica clínica típica ≥ 39–41 (Knight et al. / Julian); exige formulário licenciado Mind Garden.',
  },
};

export function buildMethodologyReferenceForInstrument(
  instrument: InstrumentCatalogEntry,
  scoring: ScoringOutput
): MethodologyReferenceBlock {
  const spec = METHODOLOGY_SPECS[instrument.id];
  if (!spec) {
    return {
      primaryAuthor: instrument.dossier.originalAuthor,
      construct: instrument.dossier.evaluatedDimensions.join(', '),
      timeframe: instrument.activeConfig?.timeframe || 'Momento atual',
      scoringRule: instrument.dossier.scoringMethod,
      limitationsNote: instrument.dossier.interpretationCriteria,
      clinicalAction: instrument.referralGuidance || instrument.purpose,
      cutoffBands: [],
    };
  }

  return {
    primaryAuthor: spec.primaryAuthor,
    construct: spec.construct,
    timeframe: spec.timeframe,
    scoringRule: spec.scoringRule,
    limitationsNote: spec.limitationsNote,
    clinicalAction: spec.getClinicalAction(scoring),
    cutoffBands: spec.cutoffBands.map((b) => ({
      range: b.range,
      label: b.label,
      meaning: b.meaning,
      action: b.action,
      tone: b.tone,
      isCurrent: b.matches ? b.matches(scoring) : false,
    })),
  };
}

function getEffectiveScoredValue(
  q: QuestionDefinition,
  rawVal: number | undefined,
  defaultOptions: Array<{ value: number; label: string }>
): number | undefined {
  if (rawVal === undefined) return undefined;
  if (!q.reverseScored) return rawVal;
  const opts = q.options ?? defaultOptions;
  const vals = opts.map((o) => o.value);
  return Math.max(...vals) + Math.min(...vals) - rawVal;
}

function findAnswerLabel(
  q: QuestionDefinition,
  rawVal: number | undefined,
  defaultOptions: Array<{ value: number; label: string }>
): string {
  if (rawVal === undefined) return 'Não respondido';
  const opts = q.options ?? defaultOptions;
  const matched = opts.find((o) => o.value === rawVal);
  if (matched) return matched.label;
  if (q.leftTrait && q.rightTrait) {
    return `${rawVal}/5 (${q.leftTrait} ↔ ${q.rightTrait})`;
  }
  return String(rawVal);
}

export function analyzeAnsweredItems(
  instrument: InstrumentCatalogEntry,
  scoring: ScoringOutput,
  answers?: Record<string, number>
): {
  domainBreakdown: DomainBreakdownItem[];
  highlightedItems: HighlightedResponseItem[];
} {
  const cfg = instrument.activeConfig;
  if (!cfg || !answers || Object.keys(answers).length === 0) {
    return { domainBreakdown: [], highlightedItems: [] };
  }

  const sumGroup = (orders: number[]): { score: number; max: number } => {
    let score = 0;
    let max = 0;
    for (const order of orders) {
      const q = cfg.questions.find((item) => item.order === order);
      if (!q) continue;
      const opts = q.options ?? cfg.defaultOptions;
      const eff = getEffectiveScoredValue(q, answers[q.id], cfg.defaultOptions);
      if (eff !== undefined) {
        score += eff;
        max += Math.max(...opts.map((o) => o.value));
      }
    }
    return { score, max };
  };

  // Highlighted top items (excluding pure bipolar neutral/low unless helpful)
  const scoredList = cfg.questions
    .map((q) => {
      const raw = answers[q.id];
      const eff = getEffectiveScoredValue(q, raw, cfg.defaultOptions);
      return {
        q,
        raw,
        eff: eff ?? 0,
        answerLabel: findAnswerLabel(q, raw, cfg.defaultOptions),
      };
    })
    .filter((x) => x.raw !== undefined);

  let highlightedItems: HighlightedResponseItem[] = [];

  if (instrument.id === 'inst:oejts12:v1') {
    const clearPoints = scoredList
      .filter((x) => x.raw === 1 || x.raw === 5)
      .slice(0, 6);
    highlightedItems = clearPoints.map((x) => ({
      order: x.q.order,
      questionText: `${x.q.text}: ${x.q.leftTrait} ↔ ${x.q.rightTrait}`,
      answerLabel: x.answerLabel,
      value: x.raw ?? 3,
    }));
  } else if (instrument.id === 'inst:ipip_via_r:v1' || instrument.id === 'inst:ipip_bis_bas:v1') {
    highlightedItems = scoredList
      .filter((x) => x.eff >= 4)
      .slice(0, 6)
      .map((x) => ({
        order: x.q.order,
        questionText: x.q.text,
        answerLabel: x.answerLabel,
        value: x.eff,
        note: x.q.reverseScored ? 'Item invertido na apuração' : undefined,
      }));
  } else if (instrument.id === 'inst:asrs6:v1') {
    highlightedItems = scoredList
      .map((x) => {
        const threshold = x.q.order <= 3 ? 2 : 3;
        const crossed = (x.raw ?? 0) >= threshold;
        return {
          order: x.q.order,
          questionText: x.q.text,
          answerLabel: x.answerLabel,
          value: x.raw ?? 0,
          note: crossed
            ? `Acima do corte OMS (≥ ${threshold} neste item)`
            : `Abaixo do corte OMS (exige ≥ ${threshold})`,
          _crossed: crossed,
        };
      })
      .sort((a, b) => Number(b._crossed) - Number(a._crossed) || b.value - a.value)
      .map(({ _crossed: _c, ...rest }) => rest);
  } else if (instrument.id === 'inst:pc_ptsd_5:v1') {
    highlightedItems = scoredList
      .filter((x) => x.raw === 1)
      .map((x) => ({
        order: x.q.order,
        questionText: x.q.text,
        answerLabel: x.answerLabel,
        value: 1,
        note: x.q.isGate ? 'Critério inicial de exposição relatado' : 'Sintoma presente no último mês',
      }));
  } else {
    highlightedItems = [...scoredList]
      .filter((x) => x.eff > 0)
      .sort((a, b) => b.eff - a.eff || a.q.order - b.q.order)
      .slice(0, 6)
      .map((x) => ({
        order: x.q.order,
        questionText: x.q.text,
        answerLabel: x.answerLabel,
        value: x.eff,
        note:
          x.q.id === 'phq9-9'
            ? 'Item sentinela de segurança'
            : x.q.reverseScored
            ? 'Ausência de afeto positivo (item invertido)'
            : undefined,
      }));
  }

  // Domain breakdown tailored by instrument methodology
  const domainBreakdown: DomainBreakdownItem[] = [];

  if (instrument.id === 'inst:phq9:v1' || instrument.id === 'inst:phq8:v1') {
    const aff = sumGroup([1, 2, 6]);
    const som = sumGroup([3, 4, 5, 7, 8]);
    domainBreakdown.push(
      {
        label: 'Sintomas Afetivos e Cognitivos (Anedonia, Humor, Autocrítica)',
        scoreLabel: `${aff.score}/${aff.max}`,
        interpretation:
          aff.score >= 5
            ? 'Concentração relevante de desânimo, perda de interesse ou autodepreciação.'
            : aff.score > 0
            ? 'Oscilação afetiva pontual/discreta nas últimas 2 semanas.'
            : 'Sem queixas afetivas ou de autocrítica relevantes.',
        tone: aff.score >= 5 ? 'caution' : aff.score > 0 ? 'neutral' : 'positive',
      },
      {
        label: 'Sintomas Neurovegetativos e Psicomotores (Sono, Energia, Apetite, Foco)',
        scoreLabel: `${som.score}/${som.max}`,
        interpretation:
          som.score >= 6
            ? 'Impacto evidente em energia física, padrão de sono, apetite ou concentração.'
            : som.score > 0
            ? 'Sinais leves de desgaste em sono, energia ou atenção cotidiana.'
            : 'Sono, disposição física e foco preservados.',
        tone: som.score >= 6 ? 'caution' : som.score > 0 ? 'neutral' : 'positive',
      }
    );
    if (instrument.id === 'inst:phq9:v1') {
      const i9 = answers['phq9-9'] ?? 0;
      domainBreakdown.push({
        label: 'Item 9 · Sentinela de Segurança (Ideação de Morte / Autolesão)',
        scoreLabel: `${i9}/3`,
        interpretation:
          i9 > 0
            ? 'Pontuação positiva exige acolhimento imediato e avaliação clínica de risco.'
            : 'Zero pontos (ausência de relatos de autoagressão ou morte).',
        tone: i9 > 0 ? 'alert' : 'positive',
      });
    }
  } else if (instrument.id === 'inst:gad7:v1') {
    const cog = sumGroup([1, 2, 3, 7]);
    const phy = sumGroup([4, 5, 6]);
    domainBreakdown.push(
      {
        label: 'Eixo Cognitivo (Nervosismo, Preocupação Incontrolável, Medo)',
        scoreLabel: `${cog.score}/${cog.max}`,
        interpretation:
          cog.score >= 6
            ? 'Preocupação recorrente com difícil controle nas últimas 2 semanas.'
            : 'Apreensão cognitiva discreta ou ausente.',
        tone: cog.score >= 6 ? 'caution' : 'positive',
      },
      {
        label: 'Eixo Tensão e Irritabilidade (Relaxamento, Agitação, Impaciência)',
        scoreLabel: `${phy.score}/${phy.max}`,
        interpretation:
          phy.score >= 5
            ? 'Dificuldade expressiva para desligar o corpo, inquietação ou irritabilidade.'
            : 'Tensão somática e agitação em nível controlado.',
        tone: phy.score >= 5 ? 'caution' : 'positive',
      }
    );
  } else if (instrument.id === 'inst:phq15:v1') {
    const pain = sumGroup([2, 3, 5]);
    const gi = sumGroup([1, 12, 13]);
    const cardio = sumGroup([6, 7, 8, 9, 10]);
    const fatigue = sumGroup([14, 15]);
    domainBreakdown.push(
      {
        label: 'Dores Musculoesqueléticas e Cefaleia (Costas, Articulações, Cabeça)',
        scoreLabel: `${pain.score}/${pain.max}`,
        interpretation: pain.score >= 3 ? 'Presença de desconfortos álgicos recorrentes.' : 'Baixa carga dolorosa.',
        tone: pain.score >= 3 ? 'caution' : 'positive',
      },
      {
        label: 'Sintomas Gastrointestinais (Estômago, Intestino, Digestão)',
        scoreLabel: `${gi.score}/${gi.max}`,
        interpretation: gi.score >= 3 ? 'Desconforto digestivo percebido no último mês.' : 'Queixas gastrointestinais mínimas.',
        tone: gi.score >= 3 ? 'caution' : 'positive',
      },
      {
        label: 'Cardiopulmonar / Autonômico (Peito, Tontura, Palpitação, Falta de Ar)',
        scoreLabel: `${cardio.score}/${cardio.max}`,
        interpretation: cardio.score >= 3 ? 'Sinais autonômicos presentes — correlacionar com avaliação médica.' : 'Sem carga cardiopulmonar relevante.',
        tone: cardio.score >= 3 ? 'caution' : 'positive',
      },
      {
        label: 'Energia e Sono (Cansaço e Dificuldade para Dormir)',
        scoreLabel: `${fatigue.score}/${fatigue.max}`,
        interpretation: fatigue.score >= 2 ? 'Fadiga ou sono não reparador contribuindo para o total.' : 'Disposição e sono preservados.',
        tone: fatigue.score >= 2 ? 'neutral' : 'positive',
      }
    );
  } else if (instrument.id === 'inst:cesd:v1') {
    const dep = sumGroup([3, 6, 9, 10, 14, 17, 18]);
    const pos = sumGroup([4, 8, 12, 16]);
    const som = sumGroup([1, 2, 5, 7, 11, 13, 20]);
    const inter = sumGroup([15, 19]);
    domainBreakdown.push(
      {
        label: 'Fator 1 · Afeto Deprimido (Tristeza, Desânimo, Solidão)',
        scoreLabel: `${dep.score}/${dep.max}`,
        interpretation: dep.score >= 7 ? 'Elevação de tristeza ou desânimo recente.' : 'Afeto deprimido baixo.',
        tone: dep.score >= 7 ? 'caution' : 'positive',
      },
      {
        label: 'Fator 2 · Redução de Afeto Positivo (Itens 4, 8, 12, 16 Invertidos)',
        scoreLabel: `${pos.score}/${pos.max}`,
        interpretation: pos.score >= 5 ? 'Menor percepção de esperança, valor ou prazer na semana.' : 'Vitalidade positiva preservada.',
        tone: pos.score >= 5 ? 'caution' : 'positive',
      },
      {
        label: 'Fator 3 · Somático e Iniciativa (Esforço, Sono, Foco, Apetite)',
        scoreLabel: `${som.score}/${som.max}`,
        interpretation: som.score >= 7 ? 'Cansaço ou dificuldade de "engrenar" tarefas.' : 'Iniciativa e ritmo somático estáveis.',
        tone: som.score >= 7 ? 'caution' : 'positive',
      },
      {
        label: 'Fator 4 · Relações Interpessoais',
        scoreLabel: `${inter.score}/${inter.max}`,
        interpretation: inter.score >= 2 ? 'Percepção de distanciamento ou hostilidade externa.' : 'Percepção interpessoal positiva.',
        tone: inter.score >= 2 ? 'neutral' : 'positive',
      }
    );
  } else if (instrument.id === 'inst:asrs6:v1') {
    const inatt = [1, 2, 3, 4].filter((o) => {
      const thresh = o <= 3 ? 2 : 3;
      return (answers[`asrs6-${o}`] ?? 0) >= thresh;
    }).length;
    const hyper = [5, 6].filter((o) => (answers[`asrs6-${o}`] ?? 0) >= 3).length;
    domainBreakdown.push(
      {
        label: 'Desatenção e Organização Executiva (Itens 1–4)',
        scoreLabel: `${inatt}/4 itens positivos`,
        interpretation:
          inatt >= 3
            ? 'Concentração de sintomas em acabamento de detalhes, organização, memória ou início de tarefas exigentes.'
            : 'Poucos marcadores de desatenção acima da área sombreada.',
        tone: inatt >= 3 ? 'caution' : 'positive',
      },
      {
        label: 'Hiperatividade / Inquietação Motora (Itens 5–6)',
        scoreLabel: `${hyper}/2 itens positivos`,
        interpretation:
          hyper >= 1
            ? 'Inquietação física ou sensação de aceleração interna ("movido por motor").'
            : 'Sem marcadores relevantes de inquietação motora.',
        tone: hyper >= 1 ? 'neutral' : 'positive',
      }
    );
  } else if (instrument.id === 'inst:audit:v1') {
    const cons = sumGroup([1, 2, 3]);
    const dep = sumGroup([4, 5, 6]);
    const harm = sumGroup([7, 8, 9, 10]);
    domainBreakdown.push(
      {
        label: 'Domínio 1 · Consumo de Risco (Frequência, Dose Típica e Binge · Itens 1–3)',
        scoreLabel: `${cons.score}/${cons.max}`,
        interpretation:
          cons.score >= 5
            ? 'Padrão frequente ou episódios de 6+ doses aumentando risco clínico.'
            : 'Frequência e volume em nível baixo.',
        tone: cons.score >= 5 ? 'caution' : 'positive',
      },
      {
        label: 'Domínio 2 · Sintomas de Dependência (Perda de Controle / Manhã · Itens 4–6)',
        scoreLabel: `${dep.score}/${dep.max}`,
        interpretation:
          dep.score > 0
            ? 'Qualquer pontuação ≥ 1 neste bloco merece investigação para sinais iniciais de dependência.'
            : 'Zero sinais de perda de controle ou tolerância/abstinência matinal.',
        tone: dep.score > 0 ? 'alert' : 'positive',
      },
      {
        label: 'Domínio 3 · Problemas e Danos Associados (Culpa, Blackout, Lesão · Itens 7–10)',
        scoreLabel: `${harm.score}/${harm.max}`,
        interpretation:
          harm.score > 0
            ? 'Indica prejuízos percebidos, lapsos de memória ou alerta de terceiros.'
            : 'Sem danos, ferimentos ou alertas de terceiros relatados.',
        tone: harm.score > 0 ? 'alert' : 'positive',
      }
    );
  } else if (instrument.id === 'inst:k10:v1' || instrument.id === 'inst:k6:v1') {
    const prefix = instrument.id === 'inst:k10:v1' ? 'k10' : 'k6';
    const anxOrders = prefix === 'k10' ? [2, 3, 5, 6] : [1, 3];
    const depOrders = prefix === 'k10' ? [1, 4, 7, 8, 9, 10] : [2, 4, 5, 6];
    const anx = sumGroup(anxOrders);
    const dep = sumGroup(depOrders);
    domainBreakdown.push(
      {
        label: 'Componente de Nervosismo e Agitação (Subgrupo Ansioso)',
        scoreLabel: `${anx.score}/${anx.max}`,
        interpretation: anx.score > anx.max * 0.5 ? 'Inquietação e nervosismo perceptíveis nos últimos 30 dias.' : 'Nervosismo controlado no período.',
        tone: anx.score > anx.max * 0.5 ? 'caution' : 'positive',
      },
      {
        label: 'Componente de Tristeza, Esforço e Desânimo (Subgrupo Depressivo)',
        scoreLabel: `${dep.score}/${dep.max}`,
        interpretation: dep.score > dep.max * 0.5 ? 'Desgaste anímico ou fadiga intensa nos últimos 30 dias.' : 'Humor e energia preservados no período.',
        tone: dep.score > dep.max * 0.5 ? 'caution' : 'positive',
      }
    );
  } else if (instrument.id === 'inst:gds15:v1') {
    const dysph = sumGroup([3, 5, 7, 8, 11, 12, 14]);
    const withdraw = sumGroup([1, 2, 4, 6, 9, 10, 13, 15]);
    domainBreakdown.push(
      {
        label: 'Disforia, Humor e Esperança (Itens 3, 5*, 7*, 8, 11*, 12, 14)',
        scoreLabel: `${dysph.score}/${dysph.max}`,
        interpretation: dysph.score >= 3 ? 'Presença de vazio, desesperança ou humor rebaixado.' : 'Afeto positivo e esperança preservados.',
        tone: dysph.score >= 3 ? 'caution' : 'positive',
      },
      {
        label: 'Retraimento, Energia e Satisfação (Itens 1*, 2, 4, 6, 9, 10, 13*, 15)',
        scoreLabel: `${withdraw.score}/${withdraw.max}`,
        interpretation: withdraw.score >= 3 ? 'Redução de interesses ou preferência por isolamento.' : 'Engajamento e energia cotidianos preservados.',
        tone: withdraw.score >= 3 ? 'caution' : 'positive',
      }
    );
  } else if (scoring.dimensions.length > 1) {
    scoring.dimensions.slice(0, 6).forEach((d) => {
      domainBreakdown.push({
        label: d.name,
        scoreLabel: d.extra?.leftPct !== undefined ? `${d.extra.leftPct}% / ${d.extra.rightPct}%` : `${d.score}/${d.maxScore}`,
        interpretation: d.bandLabel || `${d.percentage}% da amplitude`,
        tone: d.bandTone,
      });
    });
  }

  return { domainBreakdown, highlightedItems };
}
