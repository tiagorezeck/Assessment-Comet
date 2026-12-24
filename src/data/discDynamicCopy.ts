import { DiscStyle } from '../types/disc';

export interface DiscDynamicCopy {
  bestContexts: string;
  influenceFactors: string;
  developmentPotential: string;
  developmentFocus: string;
  blindSpotsSummary: string;
  communicationStyle: string;
  howToCommunicate: string;
  avoidInRelationship: string;
  interactionWithOthers: string;
  feedbackAndConflicts: string;
  delegationAndAutonomy: string;
  influenceAndManagement: string;
  stressTriggersSummary: string;
  stressTriggersList: string[];
}

export const DISC_DYNAMIC_COPY: Record<DiscStyle, DiscDynamicCopy> = {
  D: {
    bestContexts:
      'Ambientes dinâmicos com autonomia para tomada de decisão, metas desafiadoras e espaço para gerar resultados concretos.',
    influenceFactors:
      'Foco em velocidade, objetividade, senso de urgência e coragem para assumir responsabilidade diante de obstáculos.',
    developmentPotential:
      'Desenvolver escuta ativa, paciência com ritmos diferentes e sensibilidade ao impacto emocional das decisões nas pessoas.',
    developmentFocus:
      'Equilibrar firmeza e agilidade com diálogo aberto e alinhamento contínuo com o time.',
    blindSpotsSummary:
      'Tendência a avançar rápido demais sem validar riscos ou ouvir pontos de vista divergentes, podendo parecer impaciente ou autoritário.',
    communicationStyle:
      'Direto, firme e focado em resultados. Prefere conversas curtas, objetivas e orientadas à solução imediata.',
    howToCommunicate:
      'Vá direto ao ponto, destaque o objetivo e o prazo, evite rodeios e dê opções claras para decisão rápida.',
    avoidInRelationship:
      'Evite excesso de rodeios, microgerenciamento, lentidão sem justificativa e falta de clareza sobre o resultado esperado.',
    interactionWithOthers:
      'Ajuste o ritmo ao conversar com perfis mais cautelosos (S e C), dando espaço para perguntas e ponderação antes de decidir.',
    feedbackAndConflicts:
      'Recebe bem feedbacks francos, rápidos e baseados em fatos e metas. Em conflitos, tende a encarar o problema de frente.',
    delegationAndAutonomy:
      'Delega com foco no objetivo final e no prazo, esperando iniciativa, rapidez e postura resolutiva dos liderados.',
    influenceAndManagement:
      'Engaja pela energia de realização, pela coragem diante de desafios e pelo exemplo de firmeza na execução.',
    stressTriggersSummary:
      'Sob sobrecarga prolongada ou sensação de perda de controle, tende a acelerar ainda mais, centralizar decisões e endurecer o tom.',
    stressTriggersList: [
      'Impaciência com ritmos lentos',
      'Centralização e confronto direto',
      'Decisões precipitadas sem checar riscos',
    ],
  },
  I: {
    bestContexts:
      'Ambientes colaborativos, dinâmicos e com forte interação humana, espaço criativo e reconhecimento das contribuições.',
    influenceFactors:
      'Entusiasmo contagiante, facilidade de conexão interpessoal, otimismo e habilidade natural de persuadir e mobilizar pessoas.',
    developmentPotential:
      'Fortalecer disciplina de acompanhamento, foco no fechamento de tarefas e atenção objetiva a prazos, dados e detalhes.',
    developmentFocus:
      'Transformar boas ideias e conexões em planos simples com acompanhamento consistente até a conclusão.',
    blindSpotsSummary:
      'Tendência a confiar demais na improvisação ou no entusiasmo do momento, podendo assumir compromissos demais e perder detalhes.',
    communicationStyle:
      'Expressivo, caloroso e inspirador. Gosta de trocar ideias, contar exemplos práticos e construir clima leve e participativo.',
    howToCommunicate:
      'Comece de forma acolhedora e aberta, valorize as ideias apresentadas e confirme os combinados e prazos por escrito ao final.',
    avoidInRelationship:
      'Evite frieza excessiva, conversas puramente burocráticas, isolamento prolongado e críticas públicas que desmotivem.',
    interactionWithOthers:
      'Equilibre o tempo de fala com escuta atenta ao lidar com perfis mais reservados e analíticos (S e C), trazendo fatos quando preciso.',
    feedbackAndConflicts:
      'Responde melhor a retornos construtivos que reconhecem acertos antes dos ajustes. Em conflitos, busca restaurar o bom clima.',
    delegationAndAutonomy:
      'Delega estimulando criatividade e protagonismo, mas precisa combinar marcos de acompanhamento para garantir o fechamento.',
    influenceAndManagement:
      'Engaja pelo carisma, pelo reconhecimento genuíno e pela capacidade de construir visão positiva e espírito de equipe.',
    stressTriggersSummary:
      'Sob pressão intensa ou sensação de rejeição social, tende a se dispersar, falar em excesso ou tentar agradar a todos ao mesmo tempo.',
    stressTriggersList: [
      'Dispersão entre várias frentes',
      'Promessas acima da capacidade real',
      'Sensibilidade a críticas ou isolamento',
    ],
  },
  S: {
    bestContexts:
      'Ambientes cooperativos, previsíveis e respeitosos, com processos claros, estabilidade de rotina e relações de confiança.',
    influenceFactors:
      'Constância, escuta acolhedora, lealdade à equipe, paciência e capacidade de sustentar ritmo estável no longo prazo.',
    developmentPotential:
      'Desenvolver assertividade para expressar opiniões firmes, dizer não quando necessário e lidar com mudanças bruscas com mais leveza.',
    developmentFocus:
      'Conciliar cuidado com as pessoas com posicionamento claro e abertura gradual para mudanças necessárias.',
    blindSpotsSummary:
      'Tendência a evitar confrontos necessários ou resistir a mudanças rápidas para preservar a harmonia aparente do grupo.',
    communicationStyle:
      'Calmo, empático e atencioso. Prefere conversas seguras, respeitosas e com tempo para refletir antes de responder.',
    howToCommunicate:
      'Fale com tom tranquilo, explique o motivo e o passo a passo das mudanças, e ouça suas percepções sem pressionar por pressa.',
    avoidInRelationship:
      'Evite tom agressivo, cobranças bruscas em público, mudanças de última hora sem aviso e falta de reconhecimento pelo apoio contínuo.',
    interactionWithOthers:
      'Com perfis mais acelerados (D e I), posicione suas necessidades e limites com objetividade para não acumular desconfortos.',
    feedbackAndConflicts:
      'Prefere feedbacks individuais, respeitosos e organizados em passos claros. Em conflitos, tende a recuar ou buscar consenso.',
    delegationAndAutonomy:
      'Delega com orientação cuidadosa e apoio próximo, garantindo segurança de execução e clima de confiança mútua.',
    influenceAndManagement:
      'Engaja pela presença confiável, pelo acolhimento e pela habilidade de manter a equipe unida e consistente.',
    stressTriggersSummary:
      'Sob instabilidade repentina ou atritos constantes, tende a se retrair, guardar incômodos em silêncio e ficar preso à zona de conforto.',
    stressTriggersList: [
      'Retração e dificuldade de dizer não',
      'Resistência a mudanças inesperadas',
      'Acúmulo silencioso de tensões',
    ],
  },
  C: {
    bestContexts:
      'Ambientes estruturados com critérios claros de qualidade, tempo para análise aprofundada e decisões apoiadas em dados confiáveis.',
    influenceFactors:
      'Rigor técnico, pensamento lógico, atenção minuciosa aos detalhes e compromisso firme com precisão e excelência.',
    developmentPotential:
      'Desenvolver flexibilidade diante de informações incompletas, agilidade para entregar o "bom o suficiente" e acolhimento nas trocas.',
    developmentFocus:
      'Equilibrar alto padrão de qualidade com praticidade, velocidade de decisão e comunicação acessível.',
    blindSpotsSummary:
      'Tendência a focar excessivamente na exatidão de processos e regras, podendo parecer crítico ou rígido diante de ritmos espontâneos.',
    communicationStyle:
      'Objetivo, estruturado e fundamentado em evidências. Prefere conversas lógicas, precisas e bem documentadas.',
    howToCommunicate:
      'Apresente dados claros, fatos e critérios objetivos. Respeite o tempo de análise, seja organizado e evite generalizações vagas.',
    avoidInRelationship:
      'Evite improviso sem critério, argumentos puramente emocionais sem base factual, prazos irreais e ambiguidade nas expectativas.',
    interactionWithOthers:
      'Ajuste o nível de detalhe ao falar com perfis mais intuitivos e rápidos (D e I), resumindo conclusões e exercitando empatia.',
    feedbackAndConflicts:
      'Recebe muito bem feedbacks técnicos, específicos e baseados em evidências concretas, sem personalismos.',
    delegationAndAutonomy:
      'Delega definindo escopo, normas e padrões claros de qualidade, acompanhando desvios com rigor analítico.',
    influenceAndManagement:
      'Engaja pelo exemplo de competência técnica, organização confiável e clareza nos critérios de avaliação.',
    stressTriggersSummary:
      'Sob sobrecarga prolongada ou falta de padrão claro, tende ao isolamento analítico, à autocrítica severa e à paralisia por análise.',
    stressTriggersList: [
      'Foco excessivo em detalhes',
      'Tendência ao isolamento analítico',
      'Excesso de autocrítica e rigidez',
    ],
  },
};
