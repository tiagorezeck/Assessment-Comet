import { DiscStyle } from '../types/disc';

export interface SynergyInsight {
  synergyPoints: string;
  frictionPoints: string;
  howASpeaksToB: string;
  howBSpeaksToA: string;
  tagline: string;
}

export const PROFILE_SYNTHESIS: Record<string, string> = {
  D: 'Conclusor Assertivo, Focado em Metas e Decisões Rápidas',
  I: 'Comunicação Magnética, Entusiasmo e Mobilização de Pessoas',
  S: 'Lealdade Inabalável, Sustentação Operacional e Empatia',
  C: 'Análise Profunda, Rigor Técnico, Métodos e Precisão',
  DI: 'Empreendedor Arrojado, Focado em Resultados e Conexão Rápida',
  ID: 'Inspirador Corajoso, Mobilizador de Massas e Articulador',
  DC: 'Executor Estratégico, Alto Padrão de Qualidade e Ritmo Firme',
  CD: 'Analista Decisivo, Rigor Lógico e Implementação Objetiva',
  DS: 'Líder Resoluto e Protetor, Firmeza com Cuidado Genuíno',
  SD: 'Trabalho Árduo, Lealdade Inabalável e Foco Silencioso',
  IS: 'Empatia Profunda, Acolhimento, Conexão e Harmonia Coletiva',
  SI: 'Gentileza, Cooperação, Ambiente Seguro e Conexão Humana',
  IC: 'Persuasivo Meticuloso, Habilidade Social com Base Técnica',
  CI: 'Especialista Envolvente, Didático e Comunicador de Soluções',
  SC: 'Organização Minuciosa, Fidelidade, Processos e Estabilidade',
  CS: 'Planejador Detalhista, Cautela, Eficiência e Consistência',
};

// Matriz de dados entre estilos primários para gerar insights detalhados
export function getPairSynergy(styleA: string, styleB: string): SynergyInsight {
  const normA = styleA.charAt(0) as DiscStyle;
  const normB = styleB.charAt(0) as DiscStyle;
  const pairKey = `${normA}_${normB}`;

  const database: Record<string, SynergyInsight> = {
    // D com outros
    D_D: {
      tagline: 'Dupla de Alta Tração e Velocidade Implacável',
      synergyPoints:
        'Capacidade ímpar de desbloquear obstáculos e entregar metas ambiciosas em tempo recorde. Foco comum em resultados práticos sem rodeios.',
      frictionPoints:
        'Disputa velada ou explícita por autoridade e controle. Tendência a atropelar discussões e desconsiderar o impacto humano ou detalhes de processos.',
      howASpeaksToB:
        'Delimite territórios e responsabilidades com precisão prévia. Vá direto ao ponto, respeite a liderança mútua e evite dar ordens unilaterais.',
      howBSpeaksToA:
        'Apresente fatos e resultados de forma objetiva. Não dispute ego; demonstre como o alinhamento acelera a vitória de ambos.',
    },
    D_I: {
      tagline: 'Dupla Poderosa de Inovação e Aceleração Comercial',
      synergyPoints:
        'D impulsiona a velocidade de entrega e a tomada de decisões difíceis, enquanto I conquista o apoio das pessoas, vende a ideia e mantém o entusiasmo do time em alta.',
      frictionPoints:
        'D pode interpretar a expansividade de I como falta de foco ou superficialidade; I pode se sentir magoado, podado ou achar D agressivo e impaciente.',
      howASpeaksToB:
        'D reconheça publicamente a criatividade e carisma de I. Dê espaço para diálogo e evite uma postura fria ou excessivamente autoritária.',
      howBSpeaksToA:
        'I seja objetivo, breve e pontual. Traga prazos claros e mostre como suas ideias geram impacto direto nos números e metas de D.',
    },
    D_S: {
      tagline: 'Equilíbrio Clássico entre Direcionamento e Sustentação',
      synergyPoints:
        'D assume a liderança externa e o ritmo acelerado, enquanto S assegura a estabilidade interna, a retenção dos colaboradores e a execução leal nos bastidores.',
      frictionPoints:
        'D pode se frustrar com a cautela ou ritmo reflexivo de S; S pode se sentir sobrecarregado, atropelado ou inseguro com as mudanças repentinas impostas por D.',
      howASpeaksToB:
        'D avise sobre mudanças com antecedência e explique o porquê com calma. Demonstre consideração genuína pela segurança do time.',
      howBSpeaksToA:
        'S seja assertivo ao comunicar prazos realistas. Não guarde receios em silêncio; posicione-se mostrando que o planejamento protege a entrega de D.',
    },
    D_C: {
      tagline: 'Combinação Estratégica de Decisão Rápida com Rigor Técnico',
      synergyPoints:
        'D impede que o projeto fique paralisado por excesso de análise, e C protege o projeto de erros graves, riscos ocultos e decisões precipitadas.',
      frictionPoints:
        'D se irrita com a lentidão e minuciosidade de C; C se angustia com a pressa e a falta de dados comprovados nas decisões de D.',
      howASpeaksToB:
        'D forneça informações estruturadas e dê tempo para C validar os riscos antes de exigir adesão imediata.',
      howBSpeaksToA:
        'C apresente relatórios sintéticos com conclusões executivas primeiro. Foque em opções práticas em vez de listar apenas barreiras.',
    },

    // I com outros
    I_I: {
      tagline: 'Dupla Magnética de Criatividade e Engajamento',
      synergyPoints:
        'Clima contagiante de otimismo, ideias disruptivas e facilidade extraordinária de engajar equipes e clientes.',
      frictionPoints:
        'Dificuldade compartilhada de finalizar tarefas burocráticas, gerenciar detalhes operacionais e cumprir cronogramas rígidos.',
      howASpeaksToB:
        'Mantenham o entusiasmo, mas estabeleçam juntos um sistema simples de checklist e cobrança mútua de entregáveis concretos.',
      howBSpeaksToA:
        'Celebre as ideias do colega e ajude-o a priorizar a mais viável para que ambas não fiquem apenas no papel.',
    },
    I_S: {
      tagline: 'Cultura Acolhedora, Harmonia e Relações Humanas Fortes',
      synergyPoints:
        'I energiza e traz novas conexões e oportunidades, enquanto S garante estabilidade, acolhimento paciente e suporte contínuo.',
      frictionPoints:
        'Tendência de ambos em evitar confrontos difíceis, varrendo problemas para debaixo do tapete para não estragar a harmonia.',
      howASpeaksToB:
        'I respeite a necessidade de previsibilidade de S. Evite alterar o plano subitamente sem explicar o motivo com afeto.',
      howBSpeaksToA:
        'S embarque no entusiasmo de I e comunique suas preocupações sem medo de desanimar o parceiro.',
    },
    I_C: {
      tagline: 'Ponte entre o Encantamento Social e a Evidência Factual',
      synergyPoints:
        'I comunica e humaniza as conclusões técnicas de C, tornando projetos complexos palatáveis e inspiradores para toda a organização.',
      frictionPoints:
        'Choque de estilo clássico: I é informal, intuitivo e espontâneo; C é formal, factual e cético diante de empolgações sem evidências.',
      howASpeaksToB:
        'I fundamente suas ideias com números e referências antes de propor reuniões. Seja preciso com horários e combinados.',
      howBSpeaksToA:
        'C seja mais caloroso e receptivo ao início das conversas. Valide a intenção de I antes de apontar correções técnicas.',
    },

    // S com outros
    S_S: {
      tagline: 'Parceria de Confiabilidade Inabalável e Constância',
      synergyPoints:
        'Ambiente de trabalho extremamente leal, seguro e pacífico. Execução meticulosa de rotinas com baixíssimo estresse e cooperação exemplar.',
      frictionPoints:
        'Resistência conjunta à inovação e mudanças necessárias. Lentidão para tomar decisões arrojadas ou mudar a rota em crises.',
      howASpeaksToB:
        'Estimulem-se mutuamente a estabelecer prazos finais e experimentar pequenas inovações sem receio do erro.',
      howBSpeaksToA:
        'Apoie o parceiro a vocalizar suas opiniões em reuniões maiores com a liderança.',
    },
    S_C: {
      tagline: 'Operação Metódica, Impecável e com Baixíssimo Índice de Erro',
      synergyPoints:
        'O auge do controle de qualidade e previsibilidade: S assegura paciência e cooperação, e C garante auditoria, conformidade e rigor.',
      frictionPoints:
        'Excessiva aversão ao risco. O time pode se tornar excessivamente burocrático, perdendo timing de oportunidades de mercado.',
      howASpeaksToB:
        'S encoraje C quando ele parecer ansioso com imperfeições alheias, reforçando o valor do trabalho consistente.',
      howBSpeaksToA:
        'C reconheça a dedicação de S e seja didático ao sugerir melhorias de processos sem parecer punitivo.',
    },

    // C com outros
    C_C: {
      tagline: 'Excelência Técnica, Auditoria e Precisão Cirúrgica',
      synergyPoints:
        'Padrão técnico inquestionável, respeito absoluto a dados e relatórios fundamentados com riqueza de evidências.',
      frictionPoints:
        'Risco agudo de paralisia por análise. Críticas mútuas excessivas e dificuldade em declarar um projeto "suficientemente pronto".',
      howASpeaksToB:
        'Definam a meta do "bom o suficiente" antes de iniciar a análise. Reconheçam a competência mútua sem disputas de detalhe.',
      howBSpeaksToA:
        'Foquem em prazos de lançamento e aceitem pequenas margens de tolerância para manter a agilidade da empresa.',
    },
  };

  // Se a chave direta existir
  if (database[pairKey]) return database[pairKey];

  // Se a chave invertida existir
  const reverseKey = `${normB}_${normA}`;
  if (database[reverseKey]) {
    const rev = database[reverseKey];
    return {
      tagline: rev.tagline,
      synergyPoints: rev.synergyPoints,
      frictionPoints: rev.frictionPoints,
      howASpeaksToB: rev.howBSpeaksToA,
      howBSpeaksToA: rev.howASpeaksToB,
    };
  }

  // Fallback genérico de alta qualidade
  return {
    tagline: `Colaboração Estratégica entre Perfis ${styleA} e ${styleB}`,
    synergyPoints:
      'Complementaridade de talentos: união de diferentes perspectivas perceptivas para cobrir pontos cegos e enriquecer o projeto.',
    frictionPoints:
      'Ritmos e prioridades distintas de comunicação. Exige alinhamento explícito de expectativas e papéis.',
    howASpeaksToB:
      'Adapte sua comunicação ao estilo do parceiro, sendo claro sobre seus objetivos e ouvindo com atenção suas demandas.',
    howBSpeaksToA:
      'Busque pontos de convergência, valide os combinados por escrito e mantenha transparência contínua.',
  };
}
