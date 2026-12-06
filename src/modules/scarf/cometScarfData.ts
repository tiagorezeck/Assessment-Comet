// Biblioteca Oficial do Mapa de Sensibilidade Social SCARF — Instituto COMET
// Metodologia: 5 dimensões em português e 3 faixas de sensibilidade (Baixa, Moderada, Alta).
// Biblioteca determinística fixa com as 15 interpretações oficiais.

import { ScarfDomain } from './scarfData';

export type CometSensitivityLevel = 'baixa' | 'moderada' | 'alta'

export interface CometDimensionMeta {
  code: 'S' | 'C' | 'A' | 'R' | 'F'
  domainKey: ScarfDomain
  name: string
  needDescription: string
}

export interface CometTierInterpretation {
  level: CometSensitivityLevel
  levelLabel: string // "Baixa", "Moderada", "Alta"
  levelRangeLabel: string // "0% a 49%", "50% a 69%", "70% a 100%"
  shortMeaning: string
  positivePotential: string
  possibleLimitation: string
}

export const COMET_DIMENSIONS: Record<ScarfDomain, CometDimensionMeta> = {
  status: {
    code: 'S',
    domainKey: 'status',
    name: 'Reconhecimento',
    needDescription: 'Valorização, importância e reconhecimento social.',
  },
  certeza: {
    code: 'C',
    domainKey: 'certeza',
    name: 'Previsibilidade',
    needDescription: 'Clareza, segurança e previsibilidade.',
  },
  autonomia: {
    code: 'A',
    domainKey: 'autonomia',
    name: 'Autonomia',
    needDescription: 'Liberdade de escolha e controle sobre as próprias ações.',
  },
  relacionamento: {
    code: 'R',
    domainKey: 'relacionamento',
    name: 'Conexão',
    needDescription: 'Confiança, vínculos e pertencimento.',
  },
  justica: {
    code: 'F',
    domainKey: 'justica',
    name: 'Justiça',
    needDescription: 'Imparcialidade, transparência e tratamento justo.',
  },
}

export const COMET_ORDER: ScarfDomain[] = ['status', 'certeza', 'autonomia', 'relacionamento', 'justica']

export function getCometSensitivity(pct: number): CometSensitivityLevel {
  if (pct >= 70) return 'alta'
  if (pct >= 50) return 'moderada'
  return 'baixa'
}

export const COMET_INTERPRETATIONS: Record<
  ScarfDomain,
  Record<CometSensitivityLevel, CometTierInterpretation>
> = {
  // DIMENSÃO 1: RECONHECIMENTO (S)
  status: {
    baixa: {
      level: 'baixa',
      levelLabel: 'Sensibilidade baixa',
      levelRangeLabel: '0% a 49%',
      shortMeaning:
        'Independência em relação a títulos ou reconhecimento formal, com foco na realização pessoal.',
      positivePotential:
        'Você não depende de cargos chamativos, aplausos ou status social para se sentir satisfeito. Mostra simplicidade, independência e pouca necessidade de aprovação externa, valorizando mais a liberdade e o sentido próprio do que faz do que a posição que ocupa aos olhos dos outros.',
      possibleLimitation:
        'Existe o risco de investir pouco na própria projeção profissional, acomodar-se em posições confortáveis e deixar passar boas oportunidades. Além disso, por não depender de elogios, você pode esquecer de valorizar conquistas importantes de colegas e liderados.',
    },
    moderada: {
      level: 'moderada',
      levelLabel: 'Sensibilidade moderada',
      levelRangeLabel: '50% a 69%',
      shortMeaning:
        'Equilíbrio entre valorizar o reconhecimento profissional e sentir satisfação pelo trabalho em si.',
      positivePotential:
        'Você aprecia ser reconhecido pelas suas entregas, mas não fica refém da aprovação dos outros para manter o ritmo. Consegue unir realização pessoal, evolução na carreira e reconhecimento justo sem precisar provar valor o tempo inteiro.',
      possibleLimitation:
        'Às vezes pode oscilar entre buscar espaço e recuar demais. Em certos momentos, deixa oportunidades passarem por não dar visibilidade ao próprio trabalho; em outros, sente frustração quando seu esforço passa despercebido.',
    },
    alta: {
      level: 'alta',
      levelLabel: 'Sensibilidade alta',
      levelRangeLabel: '70% a 100%',
      shortMeaning:
        'Forte foco em qualidade, destaque profissional e reconhecimento pelo mérito.',
      positivePotential:
        'Você traz ambição saudável, desejo claro de crescer e empenho para entregar resultados acima da média. Valoriza suas conquistas e se dedica para alcançar posições de relevância e respeito.',
      possibleLimitation:
        'O excesso dessa busca pode gerar dependência de aprovação, comparação frequente, preocupação exagerada com a imagem e dificuldade para receber críticas ou lidar com falta de reconhecimento. Em alguns momentos, a aparência de sucesso pode pesar mais do que a satisfação real.',
    },
  },

  // DIMENSÃO 2: PREVISIBILIDADE (C)
  certeza: {
    baixa: {
      level: 'baixa',
      levelLabel: 'Sensibilidade baixa',
      levelRangeLabel: '0% a 49%',
      shortMeaning:
        'Naturalidade e jogo de cintura para agir em cenários incertos ou pouco definidos.',
      positivePotential:
        'Você lida com mudanças inesperadas e situações abertas com tranquilidade. Mostra flexibilidade, espontaneidade e disposição para testar caminhos novos mesmo sem ter todas as respostas na mão.',
      possibleLimitation:
        'Corre o risco de deixar planejamento, organização e análise de riscos em segundo plano. Pode decidir rápido demais sem medir consequências ou deixar colegas sem informações claras quando eles precisam de segurança para trabalhar.',
    },
    moderada: {
      level: 'moderada',
      levelLabel: 'Sensibilidade moderada',
      levelRangeLabel: '50% a 69%',
      shortMeaning:
        'Equilíbrio prático entre preparação cuidadosa e adaptação diante de imprevistos.',
      positivePotential:
        'Você une organização e flexibilidade: gosta de informação e preparo, mas não paralisa quando o cenário muda. Ajusta o nível de planejamento conforme a importância e o risco de cada situação.',
      possibleLimitation:
        'Pode sentir dúvida quando precisa decidir entre agir logo com dados parciais ou esperar por mais clareza. Em fases de transição, oscilar entre buscar segurança e avançar pode atrasar decisões.',
    },
    alta: {
      level: 'alta',
      levelLabel: 'Sensibilidade alta',
      levelRangeLabel: '70% a 100%',
      shortMeaning:
        'Preferência forte por planejamento organizado, clareza de passos e prevenção de riscos.',
      positivePotential:
        'Você valoriza preparação, clareza e método. Antecipa problemas com facilidade, cuida dos riscos e garante condições seguras para executar tarefas e tomar boas decisões.',
      possibleLimitation:
        'Mudanças repentinas e cenários vagos costumam gerar desconforto elevado. A busca por garantias completas pode levar a adiar decisões, evitar testes novos e perder agilidade na adaptação.',
    },
  },

  // DIMENSÃO 3: AUTONOMIA (A)
  autonomia: {
    baixa: {
      level: 'baixa',
      levelLabel: 'Sensibilidade baixa',
      levelRangeLabel: '0% a 49%',
      shortMeaning:
        'Conforto para trabalhar com regras claras, processos definidos e condução próxima.',
      positivePotential:
        'Você trabalha com facilidade dentro de orientações estabelecidas e estruturas organizadas. Aceita decisões do grupo e segue processos definidos sem precisar controlar cada detalhe da execução.',
      possibleLimitation:
        'Pode esperar demais por orientações externas, hesitar em assumir a frente das decisões e deixar de defender ideias próprias ou aproveitar oportunidades que pedem mais independência.',
    },
    moderada: {
      level: 'moderada',
      levelLabel: 'Sensibilidade moderada',
      levelRangeLabel: '50% a 69%',
      shortMeaning:
        'Boa sintonia entre iniciativa individual e alinhamento com as metas da equipe.',
      positivePotential:
        'Você equilibra independência e parceria: aprecia liberdade para decidir no dia a dia, mas respeita combinados e objetivos coletivos. Percebe com clareza quando agir sozinho e quando alinhar com o time.',
      possibleLimitation:
        'Pode sentir atrito quando seu espaço de escolha é cortado ou quando precisa seguir caminhos dos quais discorda, hesitando entre assumir o controle ou acatar a condução de terceiros.',
    },
    alta: {
      level: 'alta',
      levelLabel: 'Sensibilidade alta',
      levelRangeLabel: '70% a 100%',
      shortMeaning:
        'Protagonismo, necessidade de liberdade de escolha e espaço para criar e executar.',
      positivePotential:
        'Você valoriza decidir por conta própria e participar das escolhas importantes. Demonstra iniciativa, senso de responsabilidade e disposição para encarar desafios sem depender de cobrança constante.',
      possibleLimitation:
        'Controles rígidos ou supervisão muito próxima geram resistência rápida. Pode ter dificuldade para delegar, aceitar decisões vindas de cima ou ajustar escolhas individuais às necessidades do grupo.',
    },
  },

  // DIMENSÃO 4: CONEXÃO (R)
  relacionamento: {
    baixa: {
      level: 'baixa',
      levelLabel: 'Sensibilidade baixa',
      levelRangeLabel: '0% a 49%',
      shortMeaning:
        'Foco objetivo nas atividades e pouca necessidade de contato social frequente.',
      positivePotential:
        'Você mantém independência nas relações, trabalha bem sozinho e não depende de proximidade constante ou aprovação social para manter o foco nos objetivos.',
      possibleLimitation:
        'Pode parecer distante no convívio diário, investir pouco na construção de laços e não notar quando alguém precisa de escuta ou acolhimento. Em alguns momentos, esse distanciamento pode soar como frieza e diminuir a confiança no time.',
    },
    moderada: {
      level: 'moderada',
      levelLabel: 'Sensibilidade moderada',
      levelRangeLabel: '50% a 69%',
      shortMeaning:
        'Capacidade de construir confiança nas relações preservando autonomia e objetividade.',
      positivePotential:
        'Você valoriza boas relações e confiança mútua, mantendo sua individualidade. Equilibra convivência e trabalho prático, ajustando a proximidade conforme o momento e o perfil das pessoas.',
      possibleLimitation:
        'Pode oscilar entre momentos de abertura e fases de maior distanciamento. Às vezes investe menos do que deveria nos vínculos; em outras, gasta tempo demais com o social em vez das prioridades práticas.',
    },
    alta: {
      level: 'alta',
      levelLabel: 'Sensibilidade alta',
      levelRangeLabel: '70% a 100%',
      shortMeaning:
        'Valorização central dos vínculos humanos, do acolhimento e do espírito de equipe.',
      positivePotential:
        'Você tem facilidade para criar laços verdadeiros, acolher pessoas e fortalecer a união do grupo. Percebe bem o impacto do clima humano no rendimento de toda a equipe.',
      possibleLimitation:
        'Pode buscar aceitação em excesso, sofrer mais com rejeições e evitar conflitos necessários para não magoar ninguém. Há o risco de adiar conversas difíceis e decisões firmes para preservar a paz aparente.',
    },
  },

  // DIMENSÃO 5: JUSTIÇA (F)
  justica: {
    baixa: {
      level: 'baixa',
      levelLabel: 'Sensibilidade baixa',
      levelRangeLabel: '0% a 49%',
      shortMeaning:
        'Flexibilidade prática diante de diferenças de tratamento e foco nos resultados.',
      positivePotential:
        'Você lida com flexibilidade diante de situações distintas, entende que nem sempre todos precisam receber exatamente a mesma condição e evita desgastes prolongados por comparações. Mantém o foco direto no que precisa ser entregue.',
      possibleLimitation:
        'Pode aceitar situações injustas por tempo demais, deixar de questionar incoerências ou não perceber quando colegas estão sendo prejudicados. Também corre o risco de subestimar o peso da transparência na confiança da equipe.',
    },
    moderada: {
      level: 'moderada',
      levelLabel: 'Sensibilidade moderada',
      levelRangeLabel: '50% a 69%',
      shortMeaning:
        'Equilíbrio entre critérios imparciais e atenção às particularidades de cada caso.',
      positivePotential:
        'Você defende justiça e clareza, mas leva em conta o contexto e as diferenças individuais. Entende que tratar cada pessoa de maneira justa envolve considerar a realidade de cada situação.',
      possibleLimitation:
        'Pode hesitar entre manter uma regra igual para todos ou abrir espaço para um caso específico. Em alguns momentos, aceita pequenas incoerências para evitar atritos ou se incomoda quando não entende a razão de uma diferença.',
    },
    alta: {
      level: 'alta',
      levelLabel: 'Sensibilidade alta',
      levelRangeLabel: '70% a 100%',
      shortMeaning:
        'Compromisso firme com equidade, transparência, coerência e ausência de privilégios.',
      positivePotential:
        'Você preza profundamente pela coerência, pelo respeito aos combinados e pela imparcialidade. Questiona privilégios sem sentido e ajuda a construir ambientes mais éticos e confiáveis.',
      possibleLimitation:
        'Mostra pouca paciência para incoerências e decisões que considere injustas. Em certas situações, pode soar rígido ou combativo demais, tendo dificuldade para aceitar exceções legítimas ou acordos intermediários.',
    },
  },
}

export function getCometInterpretation(
  domain: ScarfDomain,
  pct: number
): CometTierInterpretation {
  const level = getCometSensitivity(pct)
  return COMET_INTERPRETATIONS[domain][level]
}
