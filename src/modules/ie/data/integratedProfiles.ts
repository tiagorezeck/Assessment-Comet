import { DimensionId, DimensionScore } from '../types/assessment';

export interface IntegratedPairAnalysis {
  id: string;
  title: string;
  dimension1: DimensionId;
  dimension2: DimensionId;
  statusTag: string;
  analysis: string;
  practicalImplication: string;
  developmentLever: string;
}

export function generateIntegratedPairs(scores: Record<DimensionId, DimensionScore>): IntegratedPairAnalysis[] {
  const sAutoconsciencia = scores.autoconsciencia?.score ?? 20;
  const sGestao = scores.gestao?.score ?? 20;
  const sMotivacao = scores.automotivacao?.score ?? 20;
  const sEmpatia = scores.empatia?.score ?? 20;
  const sSociais = scores.habilidades_sociais?.score ?? 20;

  const pairs: IntegratedPairAnalysis[] = [
    // 1. Autoconsciência e Gestão das Emoções
    (() => {
      const isHighAuto = sAutoconsciencia >= 28;
      const isHighGest = sGestao >= 28;
      const isLowAuto = sAutoconsciencia <= 20;
      const isLowGest = sGestao <= 20;

      let statusTag = 'Equilíbrio Dinâmico';
      let analysis = '';
      let practicalImplication = '';
      let developmentLever = '';

      if (isHighAuto && isHighGest) {
        statusTag = 'Centramento e Autodomínio';
        analysis = 'Quando autoconsciência e gestão emocional caminham juntas, você tende a manter boa coerência interna. Além de perceber o que dispara suas emoções na hora em que acontece, você consegue segurar impulsos antes de agir.';
        practicalImplication = 'Costuma manter firmeza e clareza em reuniões decisivas, passando segurança para quem trabalha ao seu lado.';
        developmentLever = 'Ficar atento para não engolir reações legítimas só para manter a aparência de controle o tempo todo.';
      } else if (isHighAuto && !isHighGest) {
        statusTag = 'Percebe Antes de Regular';
        analysis = 'Você nota com clareza quando está ficando tenso ou prestes a perder a paciência, mas sob forte pressão ainda encontra dificuldade para frear a reação a tempo. Percebe o clima mudando, mas nem sempre consegue ajustar a resposta na hora.';
        practicalImplication = 'Pode sentir frustração depois de desabafos ou respostas ríspidas, justamente por já ter percebido o risco instantes antes.';
        developmentLever = 'Criar um recurso rápido de pausa, como respirar fundo por alguns segundos ou dar um passo atrás assim que o sinal de alerta aparecer.';
      } else if (!isHighAuto && isHighGest) {
        statusTag = 'Controle sem Muita Escuta Interna';
        analysis = 'Você consegue manter a compostura e evitar explosões visíveis, mas nem sempre percebe com clareza de onde vem a tensão por dentro. Isso pode levar a um esforço silencioso para segurar emoções sem realmente entendê-las.';
        practicalImplication = 'Risco de transformar tensão guardada em cansaço físico, dor muscular ou dor de cabeça ao longo da rotina.';
        developmentLever = 'Reservar um momento do dia para identificar quais preocupações e cobranças estão por trás da necessidade de parecer sempre calmo.';
      } else {
        statusTag = 'Maior Exposição ao Estresse';
        analysis = 'Com pontuações moderadas ou baixas nas duas áreas, situações tensas podem desestabilizar seu equilíbrio sem que você note os primeiros sinais, gerando um desgaste que demora a passar.';
        practicalImplication = 'Mais dificuldade para perceber quando o cansaço acumulado está perto de virar esgotamento ou atrito com outras pessoas.';
        developmentLever = 'Começar observando sinais simples do corpo, como tensão nos ombros ou respiração curta, antes de tentar mudar as atitudes.';
      }

      return {
        id: 'auto_gestao',
        title: 'Autoconsciência & Autogestão (Gestão das Emoções)',
        dimension1: 'autoconsciencia',
        dimension2: 'gestao',
        statusTag,
        analysis,
        practicalImplication,
        developmentLever
      };
    })(),

    // 2. Gestão das Emoções e Automotivação
    (() => {
      const isHighGest = sGestao >= 28;
      const isHighMot = sMotivacao >= 28;

      let statusTag = 'Resiliência e Execução Sustentável';
      let analysis = '';
      let practicalImplication = '';
      let developmentLever = '';

      if (isHighGest && isHighMot) {
        statusTag = 'Constância de Alto Rendimento';
        analysis = 'A soma de equilíbrio sob pressão com foco pessoal favorece sua persistência em projetos longos, sem desanimar facilmente diante do cansaço ou de contratempos passageiros.';
        practicalImplication = 'Boa capacidade para conduzir mudanças exigentes e atravessar imprevistos sem travar.';
        developmentLever = 'Planejar pausas reais de descanso para evitar uma sobrecarga silenciosa ao longo dos meses.';
      } else if (!isHighGest && isHighMot) {
        statusTag = 'Impulso com Desgaste Emocional';
        analysis = 'Há muita vontade de realizar e foco em metas, mas o trato com frustrações ou prazos apertados ainda oscila bastante. Você tem energia para avançar, porém o desgaste emocional nos momentos de atrito pede cuidado.';
        practicalImplication = 'Pode alcançar resultados expressivos à custa de cansaço intenso e oscilações de humor pelo caminho.';
        developmentLever = 'Encarar atrasos e erros como parte natural de qualquer trabalho, sem levar contratempos para o lado pessoal.';
      } else if (isHighGest && !isHighMot) {
        statusTag = 'Serenidade em Busca de Direção';
        analysis = 'Você preserva boa calma e raramente perde o controle, mas pode faltar uma motivação interna mais forte para sair do conforto e assumir novos desafios por iniciativa própria.';
        practicalImplication = 'Ajuda a manter o ambiente tranquilo, embora possa adiar metas que exigem esforço contínuo e desconforto inicial.';
        developmentLever = 'Ligar suas tarefas diárias a objetivos e valores que realmente despertem interesse e sentido para você.';
      } else {
        statusTag = 'Sensibilidade a Obstáculos';
        analysis = 'Contratempos imediatos podem abalar tanto a tranquilidade quanto a disposição de continuar seguindo o plano traçado.';
        practicalImplication = 'Tendência a desanimar ou mudar de foco quando os primeiros resultados demoram a aparecer.';
        developmentLever = 'Dividir projetos grandes em metas menores por semana, tornando o avanço mais visível e menos cansativo.';
      }

      return {
        id: 'gestao_motivacao',
        title: 'Autogestão (Gestão das Emoções) & Automotivação',
        dimension1: 'gestao',
        dimension2: 'automotivacao',
        statusTag,
        analysis,
        practicalImplication,
        developmentLever
      };
    })(),

    // 3. Autoconsciência e Empatia
    (() => {
      const isHighAuto = sAutoconsciencia >= 28;
      const isHighEmp = sEmpatia >= 28;

      let statusTag = 'Olhar Interno e Escuta do Outro';
      let analysis = '';
      let practicalImplication = '';
      let developmentLever = '';

      if (isHighAuto && isHighEmp) {
        statusTag = 'Sintonia Equilibrada';
        analysis = 'Conhecer bem suas próprias reações ajuda você a reconhecer e respeitar o que as outras pessoas sentem, sem misturar o que é seu com o que pertence ao outro.';
        practicalImplication = 'Consegue ouvir com profundidade e acolhimento sem abrir mão dos seus valores e limites pessoais.';
        developmentLever = 'Ter cuidado para não carregar problemas alheios a ponto de comprometer seu próprio descanso mental.';
      } else if (isHighAuto && !isHighEmp) {
        statusTag = 'Foco no Próprio Eixo';
        analysis = 'Você entende bem o que sente e precisa, mas pode deixar passar sinais importantes sobre o estado emocional e as motivações de quem está ao redor.';
        practicalImplication = 'Risco de parecer distante ou pouco atento às dificuldades e sentimentos das outras pessoas.';
        developmentLever = 'Usar sua própria clareza interior como ponte para perguntar, com interesse sincero, como os outros estão vivendo determinada situação.';
      } else if (!isHighAuto && isHighEmp) {
        statusTag = 'Empatia Voltada Apenas para Fora';
        analysis = 'Você percebe rápido quando alguém precisa de apoio, mas encontra mais dificuldade para notar quando suas próprias forças e limites já chegaram ao máximo.';
        practicalImplication = 'Chance maior de se esgotar por colocar sempre o bem-estar dos outros na frente do próprio cuidado.';
        developmentLever = 'Praticar dizer "não" com serenidade e prestar mais atenção aos sinais de cansaço no próprio corpo.';
      } else {
        statusTag = 'Leitura Emocional em Construção';
        analysis = 'Tanto a percepção dos próprios sentimentos quanto a leitura dos sinais sutis das outras pessoas ainda estão em fase inicial de amadurecimento.';
        practicalImplication = 'Maior chance de mal-entendidos e ruídos na comunicação consigo mesmo e em grupo.';
        developmentLever = 'Observar com mais calma, todos os dias, tanto suas reações quanto os gestos e o tom de voz de quem conversa com você.';
      }

      return {
        id: 'auto_empatia',
        title: 'Autoconsciência & Empatia',
        dimension1: 'autoconsciencia',
        dimension2: 'empatia',
        statusTag,
        analysis,
        practicalImplication,
        developmentLever
      };
    })(),

    // 4. Empatia e Habilidades Sociais
    (() => {
      const isHighEmp = sEmpatia >= 28;
      const isHighSoc = sSociais >= 28;

      let statusTag = 'Conexão e Articulação';
      let analysis = '';
      let practicalImplication = '';
      let developmentLever = '';

      if (isHighEmp && isHighSoc) {
        statusTag = 'Liderança Acolhedora e Firme';
        analysis = 'A mistura de sensibilidade com boa capacidade de diálogo constrói relações de confiança, conversas produtivas e acordos justos em momentos de discordância.';
        practicalImplication = 'Facilidade natural para integrar pessoas diferentes, gerar consenso e destravar conversas difíceis.';
        developmentLever = 'Sustentar posicionamentos firmes quando necessário, mesmo sabendo que nem todos vão concordar de imediato.';
      } else if (isHighEmp && !isHighSoc) {
        statusTag = 'Sensibilidade Reservada';
        analysis = 'Você se importa de verdade com o que os outros sentem, mas pode hesitar na hora de se posicionar, negociar ou conduzir conversas mais delicadas em grupo.';
        practicalImplication = 'Pode guardar incômodos em silêncio por receio de gerar clima pesado ou discordar abertamente.';
        developmentLever = 'Treinar uma comunicação direta e respeitosa para transformar cuidado humano em acordos claros.';
      } else if (!isHighEmp && isHighSoc) {
        statusTag = 'Boa Articulação com Pouca Escuta Afetiva';
        analysis = 'Você tem boa desenvoltura para falar e influenciar pessoas, mas às vezes presta menos atenção às necessidades emocionais de quem participa do processo.';
        practicalImplication = 'Risco de sua postura soar calculada ou interessada apenas no resultado prático no médio prazo.';
        developmentLever = 'Dedicar tempo a conversas sem agenda prévia, ouvindo as pessoas pelo valor da relação em si.';
      } else {
        statusTag = 'Atenção Prioritária às Relações';
        analysis = 'Dificuldades tanto na escuta quanto na forma de se expressar podem criar barreiras na convivência e na colaboração no trabalho e na vida pessoal.';
        practicalImplication = 'Possibilidade de afastamento ou atritos repetidos gerados por mal-entendidos no dia a dia.';
        developmentLever = 'Usar princípios simples de Comunicação Não Violenta para deixar pedidos e limites mais claros.';
      }

      return {
        id: 'empatia_sociais',
        title: 'Empatia & Habilidades Sociais',
        dimension1: 'empatia',
        dimension2: 'habilidades_sociais',
        statusTag,
        analysis,
        practicalImplication,
        developmentLever
      };
    })(),

    // 5. Automotivação e Habilidades Sociais
    (() => {
      const isHighMot = sMotivacao >= 28;
      const isHighSoc = sSociais >= 28;

      let statusTag = 'Mobilização e Ação Coletiva';
      let analysis = '';
      let practicalImplication = '';
      let developmentLever = '';

      if (isHighMot && isHighSoc) {
        statusTag = 'Mobilização que Inspira';
        analysis = 'Energia para realizar combinada com boa habilidade social permite transformar ideias individuais em movimento coletivo, envolvendo o grupo com clareza e entusiasmo.';
        practicalImplication = 'Perfil natural para conduzir projetos exigentes, formar parcerias e animar equipes desmobilizadas.';
        developmentLever = 'Dar espaço real para que outras pessoas assumam responsabilidades, sem centralizar tudo pelo excesso de ritmo.';
      } else if (isHighMot && !isHighSoc) {
        statusTag = 'Foco Forte, Atuação Solitária';
        analysis = 'Você avança com disciplina e entrega resultados consistentes, mas tende a trabalhar melhor sozinho e pode sentir atrito ao delegar ou alinhar etapas com o grupo.';
        practicalImplication = 'Pode acabar sobrecarregado e gerar resistência em colegas que têm ritmo ou jeito diferente de trabalhar.';
        developmentLever = 'Construir acordos simples de equipe e lembrar que projetos maiores precisam de confiança compartilhada para durar.';
      } else if (!isHighMot && isHighSoc) {
        statusTag = 'Facilidade Social em Busca de Ritmo';
        analysis = 'Há facilidade para conversar, acolher e criar vínculos, porém menor impulso próprio para sustentar tarefas difíceis sem estímulo ou acompanhamento externo.';
        practicalImplication = 'Ajuda muito no clima e na integração da equipe, mas corre o risco de deixar entregas técnicas para depois.';
        developmentLever = 'Contar com colegas ou parceiros de acompanhamento para manter prazos e metas em dia.';
      } else {
        statusTag = 'Construção de Ritmo e Vínculos';
        analysis = 'Fortalecer ao mesmo tempo a disciplina diária e os canais de diálogo abrirá caminhos importantes tanto na vida profissional quanto na pessoal.';
        practicalImplication = 'Maior dificuldade tanto para dar o primeiro passo sozinho quanto para buscar apoio de outras pessoas para suas ideias.';
        developmentLever = 'Começar projetos pequenos em parceria, com objetivos claros e prazos curtos.';
      }

      return {
        id: 'motivacao_sociais',
        title: 'Automotivação & Habilidades Sociais',
        dimension1: 'automotivacao',
        dimension2: 'habilidades_sociais',
        statusTag,
        analysis,
        practicalImplication,
        developmentLever
      };
    })()
  ];

  return pairs;
}
