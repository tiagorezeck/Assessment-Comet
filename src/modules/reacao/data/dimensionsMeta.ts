import { DimensionId, DimensionMeta } from '../types/reacao';

export const DIMENSIONS_META: Record<DimensionId, DimensionMeta> = {
  confrontacao_reativa: {
    id: 'confrontacao_reativa',
    name: 'Confrontação Reativa',
    shortDescription: 'Reação direta, firme e imediata diante de algo que incomoda ou contraria.',
    definition: 'Tendência a mostrar logo a insatisfação, contestar a origem do problema ou cobrar uma correção na hora.',
    situationalTriggers: [
      'Ordens percebidas como arbitrárias',
      'Desrespeito a limites declarados',
      'Críticas públicas diretas',
      'Respostas ríspidas ou impositivas'
    ],
    behavioralManifestation: 'Questionar na hora, usar um tom firme para contestar, interromper para rebater ou recusar aceitar a situação em silêncio.',
    cautionaryPoints: 'Ajuda a deixar sua posição clara e evita que passem por cima de você, mas pode aumentar discussões à toa e atrapalhar a cooperação se vier sem medir o momento.'
  },
  externalizacao_responsabilidade: {
    id: 'externalizacao_responsabilidade',
    name: 'Externalização da Responsabilidade',
    shortDescription: 'Tendência a apontar falhas externas, de outras pessoas ou do contexto quando algo dá errado.',
    definition: 'Hábito de enxergar a causa do problema fora de si, destacando atrasos, descuidos ou interferências de quem está ao redor.',
    situationalTriggers: [
      'Metas comprometidas por atrasos alheios',
      'Acordos quebrados sem aviso',
      'Mudanças de regras sem comunicação prévia',
      'Falhas operacionais em cadeia'
    ],
    behavioralManifestation: 'Apontar falhas dos outros, cobrar o que cada um combinou de fazer e registrar que o resultado foi prejudicado por fatores fora do seu controle.',
    cautionaryPoints: 'Evita carregar culpa que não é sua, mas em excesso pode fechar espaço para perceber sua própria parte no problema e passar a impressão de que você evita assumir responsabilidades.'
  },
  retraimento_evitacao: {
    id: 'retraimento_evitacao',
    name: 'Retraimento e Evitação',
    shortDescription: 'Afastamento, silêncio ou adiamento de conversas difíceis para evitar atrito.',
    definition: 'Tendência a segurar a reação na hora, se resguardar do desgaste, ficar quieto ou deixar a conversa para depois.',
    situationalTriggers: [
      'Ambientes com tensão polarizada',
      'Críticas vindas de figuras de autoridade',
      'Situações ambíguas sem intenção clara',
      'Sensação de que o confronto não trará benefícios imediatos'
    ],
    behavioralManifestation: 'Ficar em silêncio na reunião, concordar só para encerrar o assunto, sair de perto ou guardar o incômodo para si.',
    cautionaryPoints: 'Poupa energia em brigas sem saída e evita respostas impensadas, mas pode acumular mágoa silenciosa e atrasar acordos que precisariam de conversa franca.'
  },
  autodirecionamento_reacao: {
    id: 'autodirecionamento_reacao',
    name: 'Autodirecionamento da Reação',
    shortDescription: 'Voltar a cobrança contra si mesmo, se culpar pela falha e ficar remoendo o erro.',
    definition: 'Tendência a dirigir o desconforto para dentro, duvidando da própria capacidade, repassando o episódio na cabeça ou se cobrando além da conta.',
    situationalTriggers: [
      'Cometer erros expostos perante a equipe',
      'Não atingir uma meta pessoal importante',
      'Receber feedback de baixo desempenho',
      'Comparações explícitas com pares bem-sucedidos'
    ],
    behavioralManifestation: 'Reconhecer o erro com autocrítica pesada, ficar remoendo a conversa depois, questionar a própria competência e pedir desculpas várias vezes.',
    cautionaryPoints: 'Mostra senso de responsabilidade e disposição para aprender, mas quando passa do limite mina a confiança e trava a iniciativa por medo de errar de novo.'
  },
  foco_obstaculo: {
    id: 'foco_obstaculo',
    name: 'Foco no Obstáculo',
    shortDescription: 'Permanecer preso ao problema, ao prejuízo gerado ou ao sentimento de injustiça.',
    definition: 'Tendência a ficar olhando para o bloqueio em si, avaliando o tamanho da perda, do atraso ou o quanto a situação foi desfavorável.',
    situationalTriggers: [
      'Cancelamento repentino de planos planejados com zelo',
      'Retrabalho forçado por fatores externos',
      'Perda de uma oportunidade que parecia ganha',
      'Falhas de infraestrutura ou ferramentas críticas'
    ],
    behavioralManifestation: 'Reforçar várias vezes o tamanho do prejuízo, detalhar o tempo perdido e travar por alguns instantes tentando absorver a frustração.',
    cautionaryPoints: 'Ajuda a enxergar a gravidade real do problema sem minimizar o impacto, mas pode prolongar o desânimo e atrasar o passo seguinte em direção a uma saída.'
  },
  reorganizacao_solucao: {
    id: 'reorganizacao_solucao',
    name: 'Reorganização Orientada à Solução',
    shortDescription: 'Agilidade prática para ajustar a rota, reorganizar tarefas e buscar saídas reais.',
    definition: 'Tendência a direcionar atenção e esforço para reduzir danos, montar um plano alternativo e resolver o problema de forma prática.',
    situationalTriggers: [
      'Planos inviabilizados no meio do caminho',
      'Prazos encurtados ou recursos reduzidos',
      'Descumprimento de etapas por terceiros',
      'Demandas inesperadas com alto impacto prático'
    ],
    behavioralManifestation: 'Propor novos prazos, redistribuir tarefas, listar alternativas possíveis e negociar o que pode ser feito de imediato.',
    cautionaryPoints: 'Ajuda muito o trabalho a andar e resolve problemas rápido, mas pode pular a escuta de quem ficou abalado ou apressar uma solução antes de entender bem o que causou a falha.'
  },
  regulacao_antes_resposta: {
    id: 'regulacao_antes_resposta',
    name: 'Regulação Antes da Resposta',
    shortDescription: 'Criar um pequeno intervalo entre o que acontece e a forma como você escolhe responder.',
    definition: 'Hábito de fazer uma pausa, respirar, tomar distância do impulso inicial e pensar com mais clareza sobre como agir.',
    situationalTriggers: [
      'Provocações verbais ou comentários sarcásticos',
      'Notícias inesperadas que geram choque inicial',
      'Reuniões com clima hostil',
      'Mensagens escritas ambíguas ou acusatórias'
    ],
    behavioralManifestation: 'Pedir um momento antes de responder, fazer perguntas para confirmar o que aconteceu, respirar com calma e checar os fatos antes de tirar conclusões.',
    cautionaryPoints: 'Protege relações e evita arrependimentos, pedindo apenas cuidado para não parecer distante ou lento quando a situação exige uma posição rápida e firme.'
  },
  flexibilidade_resposta: {
    id: 'flexibilidade_resposta',
    name: 'Flexibilidade de Resposta',
    shortDescription: 'Capacidade de ajustar sua reação conforme a pessoa e a situação em jogo.',
    definition: 'Habilidade de alternar entre firmeza, diálogo, escuta ou negociação de acordo com o que ajuda mais a resolver a situação de forma construtiva.',
    situationalTriggers: [
      'Negociações com múltiplos interesses em jogo',
      'Mudanças de contexto organizacional',
      'Divergências complexas em equipe',
      'Obstáculos recorrentes que pedem abordagens não convencionais'
    ],
    behavioralManifestation: 'Manter um tom colaborativo quando há abertura, ser firme quando limites são desrespeitados e ceder no que é secundário para proteger o objetivo principal.',
    cautionaryPoints: 'Favorece maturidade e bom trânsito com diferentes perfis, desde que venha acompanhada de limites claros para que os outros não vejam essa flexibilidade como falta de firmeza.'
  }
};
