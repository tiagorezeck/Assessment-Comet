/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DIMENSION_META } from '../data/sd3Questions';
import {
  BusinessApplicationArea,
  DevelopmentRecommendation,
  DimensionAnalysis,
  DimensionKey,
  DimensionScore,
  ExecutiveSummary,
  ProfessionalPractitionerBlock,
  SD3ReportData,
  TriadPatternAnalysis
} from '../types/sd3';

/**
 * Constrói a análise individualizada de uma dimensão específica
 */
function buildDimensionAnalysis(
  key: DimensionKey,
  score: DimensionScore,
  pattern: TriadPatternAnalysis
): DimensionAnalysis {
  const isDominant = pattern.dominantKey === key;
  const isLowest = pattern.lowestKey === key;
  const level = score.intensityLevel;

  let whatItMeasures = '';
  let individualResultExplanation = '';
  const everydayManifestations: string[] = [];
  const constructivePotentials: string[] = [];
  const pointsOfAttention: string[] = [];
  let interpersonalDynamics = '';
  let decisionMakingImpact = '';
  const developmentGuidance: string[] = [];

  if (key === 'machiavellianism') {
    whatItMeasures =
      'O Maquiavelismo avalia a tendência ao pensamento estratégico, à leitura realista de jogos de poder e ao uso prático e calculado dos relacionamentos. Não significa maldade por natureza, mas a inclinação a colocar objetivos e proteção de interesses acima da abertura espontânea.';

    individualResultExplanation = `Com pontuação média de ${score.mean.toFixed(2)} (${score.normalizedPercent.toFixed(1)}% na escala), você aparece no nível ${level}${
      isDominant ? ', sendo esta a sua dimensão mais forte na Tríade' : isLowest ? ', sendo esta a sua dimensão menos presente' : ''
    }. Na prática, isso indica ${
      level === 'elevado'
        ? 'uma postura bastante cautelosa nas relações profissionais, atenção aguçada a interesses escondidos e preferência por planejar movimentos com discrição antes de se expor.'
        : level === 'baixo'
        ? 'uma postura direta e aberta, guiada pela transparência no dia a dia e por pouca afinidade com manobras de bastidores ou retenção de informações.'
        : 'um bom equilíbrio entre visão estratégica e sinceridade nas relações, sabendo se proteger quando o ambiente exige cuidado sem transformar a rotina em uma disputa constante.'
    }`;

    if (level === 'elevado') {
      everydayManifestations.push('Escolha cuidadosa do que compartilha em reuniões, guardando informações para o momento certo.');
      everydayManifestations.push('Observação constante de quem realmente influencia as decisões antes de propor mudanças.');
      everydayManifestations.push('Preferência por acordos discretos e caminhos indiretos em vez de confrontos abertos sem ganho prático.');
      constructivePotentials.push('Forte habilidade de negociação em mesas difíceis com interesses opostos.');
      constructivePotentials.push('Boa leitura de cenários de trabalho, antecipando movimentos de concorrentes ou grupos internos.');
      constructivePotentials.push('Controle emocional firme para não responder por impulso diante de provocações.');
      pointsOfAttention.push('Risco de transmitir frieza ou gerar desconfiança em colegas e liderados.');
      pointsOfAttention.push('Tendência a tratar alianças apenas pelo ganho imediato, enfraquecendo parcerias de longo prazo.');
      pointsOfAttention.push('Cansaço mental por calcular cenários e proteger posições o tempo todo.');
      interpersonalDynamics =
        'Costuma dosar a proximidade com as pessoas de acordo com a utilidade e a segurança da relação. A confiança demora a ser entregue e depende de provas concretas de lealdade.';
      decisionMakingImpact =
        'As decisões passam por uma análise cuidadosa de ganhos, perdas e influência. A praticidade costuma falar mais alto do que simpatias pessoais ou emoções do momento.';
      developmentGuidance.push('Praticar abertura e transparência graduais com parceiros realmente confiáveis para fortalecer vínculos duradouros.');
      developmentGuidance.push('Trocar a visão de disputa onde alguém precisa perder pela construção de acordos em que todos ganhem.');
    } else if (level === 'baixo') {
      everydayManifestations.push('Comunicação direta e transparente, sem segundas intenções.');
      everydayManifestations.push('Tendência inicial a acreditar que os outros também agem com a mesma boa-fé.');
      everydayManifestations.push('Desconforto claro com jogos políticos de bastidores ou trocas de favores por interesse.');
      constructivePotentials.push('Facilidade para criar ambientes seguros, francos e colaborativos na equipe.');
      constructivePotentials.push('Credibilidade sólida, reconhecida pela honestidade e ausência de cinismo.');
      constructivePotentials.push('Capacidade natural de construir parcerias profundas e duradouras.');
      pointsOfAttention.push('Risco de ingenuidade em ambientes muito competitivos ou marcados por disputas internas.');
      pointsOfAttention.push('Dificuldade em guardar informações sensíveis ou segredos estratégicos quando necessário.');
      pointsOfAttention.push('Frustração forte ao descobrir deslealdade ou manobras disfarçadas de outras pessoas.');
      interpersonalDynamics =
        'Valoriza relações espontâneas, sem armaduras e baseadas na lealdade clara. Evita usar os outros e busca conexões verdadeiras.';
      decisionMakingImpact =
        'Decide com base em princípios, capacidade técnica e senso de justiça direta, às vezes deixando de notar resistências ocultas de pessoas influentes nos bastidores.';
      developmentGuidance.push('Desenvolver mais atenção aos movimentos políticos do ambiente sem abrir mão da própria ética e transparência.');
      developmentGuidance.push('Aprender a guardar planos e decisões importantes até que estejam maduros para serem compartilhados.');
    } else {
      everydayManifestations.push('Postura prudente em ambientes novos, sem cair em cinismo ou desconfiança exagerada.');
      everydayManifestations.push('Capacidade de negociar bons acordos sem recorrer a manipulações.');
      everydayManifestations.push('Defesa firme dos próprios interesses dentro de limites éticos claros.');
      constructivePotentials.push('Jogo de cintura para transitar bem entre a diplomacia e a conversa franca com a equipe.');
      constructivePotentials.push('Equilíbrio entre proteger dados confidenciais e comunicar metas com clareza.');
      pointsOfAttention.push('Observar se, em fases de pressão prolongada, a cautela não se transforma em desconfiança excessiva.');
      interpersonalDynamics =
        'Constrói relações equilibradas e cooperativas, mantendo um filtro saudável de cuidado profissional.';
      decisionMakingImpact =
        'Une análise prática dos objetivos com atenção aos efeitos humanos das decisões.';
      developmentGuidance.push('Aperfeiçoar a negociação em situações complexas mantendo a reputação de pessoa confiável.');
    }
  } else if (key === 'narcissism') {
    whatItMeasures =
      'O Narcisismo mede o quanto a pessoa busca destaque, admiração, prestígio e reconhecimento pela sua competência, além da força de sua autoconfiança e autoimagem. Não é um diagnóstico clínico, mas um retrato de traços ligados à autoafirmação e ao protagonismo.';

    individualResultExplanation = `Com pontuação média de ${score.mean.toFixed(2)} (${score.normalizedPercent.toFixed(1)}% na escala), você apresenta nível ${level}${
      isDominant ? ', ocupando o ponto mais alto do seu perfil' : isLowest ? ', sendo o traço menos presente no seu mapa' : ''
    }. Isso aponta para ${
      level === 'elevado'
        ? 'um estilo voltado a deixar sua marca, confortável em posições de visibilidade e que valoriza fortemente o reconhecimento e o respeito pelo que entrega.'
        : level === 'baixo'
        ? 'uma postura sóbria e discreta, com pouca necessidade de aplausos externos, preferência por atuar nos bastidores e foco no resultado em si.'
        : 'uma autoconfiança equilibrada, que aprecia ser reconhecida pelo mérito sem depender de elogios constantes para se sentir segura.'
    }`;

    if (level === 'elevado') {
      everydayManifestations.push('Iniciativa natural para liderar conversas e apresentar ideias em público.');
      everydayManifestations.push('Preferência por projetos grandes que trazem visibilidade e peso no currículo ou na empresa.');
      everydayManifestations.push('Incômodo visível ao receber críticas que coloquem sua capacidade em dúvida.');
      constructivePotentials.push('Presença marcante e fala persuasiva capazes de mobilizar pessoas em torno de metas ousadas.');
      constructivePotentials.push('Ambição saudável e coragem para assumir a frente em desafios difíceis.');
      constructivePotentials.push('Exigência elevada com a qualidade e a apresentação do próprio trabalho.');
      pointsOfAttention.push('Dificuldade em dar espaço para que colegas e liderados também brilhem de forma independente.');
      pointsOfAttention.push('Reação defensiva ou irritação diante de críticas e ajustes sugeridos.');
      pointsOfAttention.push('Tendência a puxar para si méritos que foram construídos em equipe.');
      interpersonalDynamics =
        'Relaciona-se com entusiasmo quando há admiração e respeito mútuo. Pode se fechar ou se distanciar quando sente que não recebeu o devido valor.';
      decisionMakingImpact =
        'Tende a escolher caminhos que fortalecem sua imagem e reputação pessoal ou a da empresa, pesando bastante o impacto de prestígio.';
      developmentGuidance.push('Praticar uma liderança que desenvolve outras pessoas, encontrando satisfação no crescimento da equipe.');
      developmentGuidance.push('Aprender a separar críticas ao trabalho de ataques pessoais, usando retornos como dados úteis para melhorar.');
    } else if (level === 'baixo') {
      everydayManifestations.push('Atuação discreta, deixando o reconhecimento público para a equipe sem disputa por espaço.');
      everydayManifestations.push('Postura simples e prática, mais preocupada em cumprir bem o dever do que em aparecer.');
      everydayManifestations.push('Desconforto sincero com bajulação, autopromoção ou elogios exagerados.');
      constructivePotentials.push('Humildade verdadeira que reduz disputas de ego e gera respeito silencioso no grupo.');
      constructivePotentials.push('Boa resistência a críticas, sem mágoas por orgulho ferido.');
      constructivePotentials.push('Foco total na qualidade real da entrega, sem gastar energia com aparências.');
      pointsOfAttention.push('Risco de suas conquistas passarem despercebidas pela liderança ou pelo mercado.');
      pointsOfAttention.push('Hesitação em assumir a frente quando o grupo precisa de uma liderança visível.');
      pointsOfAttention.push('Dificuldade em cobrar respeito e autoridade em situações que exigem posicionamento firme.');
      interpersonalDynamics =
        'Constrói relações simples e de igual para igual, tratando pessoas de qualquer cargo com a mesma naturalidade.';
      decisionMakingImpact =
        'Decide sem vaidade pessoal, guiando-se pelo que funciona melhor e traz benefícios reais para o grupo.';
      developmentGuidance.push('Reconhecer e comunicar suas entregas com clareza e segurança, sem confundir visibilidade justa com arrogância.');
      developmentGuidance.push('Assumir o protagonismo nos momentos em que a equipe precisa de direção firme.');
    } else {
      everydayManifestations.push('Equilíbrio entre valorizar os próprios acertos e reconhecer o esforço dos colegas.');
      everydayManifestations.push('Segurança para falar em público sem precisar ser o centro das atenções o tempo todo.');
      everydayManifestations.push('Recepção tranquila tanto de elogios quanto de críticas construtivas.');
      constructivePotentials.push('Autoconfiança firme para liderar sem competir por espaço com a equipe.');
      constructivePotentials.push('Presença profissional segura e acessível no contato diário.');
      pointsOfAttention.push('Cuidar para não se recolher demais diante de colegas muito expansivos ou competitivos.');
      interpersonalDynamics =
        'Mantém relações de respeito mútuo, sem submissão nem arrogância.';
      decisionMakingImpact =
        'Equilibra a importância do resultado com os objetivos gerais do trabalho.';
      developmentGuidance.push('Seguir exercitando a liderança colaborativa e o reconhecimento compartilhado.');
    }
  } else {
    // psychopathy
    whatItMeasures =
      'A Psicopatia Subclínica avalia traços não clínicos ligados à calma extrema sob pressão, menor sensibilidade emocional ao sofrimento alheio, gosto por risco e menor apego a regras rígidas. Importante: esta medida não é um diagnóstico médico nem indica transtorno de personalidade.';

    individualResultExplanation = `Com pontuação média de ${score.mean.toFixed(2)} (${score.normalizedPercent.toFixed(1)}% na escala), você está no nível ${level}${
      isDominant ? ' (sua dimensão mais forte)' : isLowest ? ' (sua dimensão menos expressiva entre as três)' : ''
    }. Na prática, isso indica ${
      level === 'elevado'
        ? 'muita frieza emocional em momentos de pressão forte, coragem para tomar decisões duras sem travar e pouca preocupação com regras vistas como travas, exigindo cuidado redobrado com o impacto nas pessoas.'
        : level === 'baixo'
        ? 'forte sensibilidade ao bem-estar dos outros, respeito rigoroso a normas e combinados, preferência por evitar atritos desnecessários e cuidado claro com as consequências das próprias ações.'
        : 'um equilíbrio saudável entre firmeza para decidir e cuidado com as pessoas, conseguindo tomar medidas duras quando preciso sem perder o respeito humano.'
    }`;

    if (level === 'elevado') {
      everydayManifestations.push('Capacidade incomum de manter a calma e o foco em meio a crises sérias ou discussões tensas.');
      everydayManifestations.push('Facilidade para cortar gastos, encerrar contratos ou desligar pessoas sem grande desgaste emocional.');
      everydayManifestations.push('Alta disposição para correr riscos e pouco incômodo com desaprovação externa.');
      constructivePotentials.push('Não trava diante de emergências ou cenários de grande incerteza.');
      constructivePotentials.push('Coragem para mudar processos antigos e tomar decisões impopulares que outros evitam.');
      constructivePotentials.push('Recuperação rápida após fracassos ou perdas, retomando a iniciativa sem demora.');
      pointsOfAttention.push('Risco de não perceber o peso emocional que suas decisões causam na vida de colegas e colaboradores.');
      pointsOfAttention.push('Impaciência com regras formais, processos de aprovação ou limites éticos vistos como lentos.');
      pointsOfAttention.push('Possível reação dura demais diante de provocações ou quebras de acordo.');
      interpersonalDynamics =
        'Vive as relações com pouco apego emocional e bastante independência. Pode parecer distante, frio ou pouco sensível às dificuldades da equipe.';
      decisionMakingImpact =
        'Toma decisões rápidas, diretas e com alto apetite por risco, precisando de regras claras e revisão conjunta para evitar excessos.';
      developmentGuidance.push('Avaliar formalmente o impacto humano antes de executar cortes ou mudanças bruscas.');
      developmentGuidance.push('Praticar a escuta atenta e o freio antes de responder no impulso, evitando rupturas desnecessárias.');
    } else if (level === 'baixo') {
      everydayManifestations.push('Atenção imediata ao efeito das suas palavras e decisões sobre o bem-estar de quem está por perto.');
      everydayManifestations.push('Respeito natural às regras, leis, combinados e padrões éticos.');
      everydayManifestations.push('Cautela diante de situações perigosas ou decisões muito arriscadas.');
      constructivePotentials.push('Postura ética firme que transmite segurança e confiança para o grupo.');
      constructivePotentials.push('Empatia genuína que constrói lealdade e compromisso verdadeiro na equipe.');
      constructivePotentials.push('Cuidado responsável com riscos, protegendo pessoas e recursos da organização.');
      pointsOfAttention.push('Tendência a sofrer além da conta quando precisa tomar decisões duras, como uma demissão necessária.');
      pointsOfAttention.push('Receio de assumir riscos calculados mesmo quando o momento pede ousadia.');
      pointsOfAttention.push('Cansaço emocional por absorver os problemas de colegas ou clientes como se fossem seus.');
      interpersonalDynamics =
        'Constrói vínculos profundos, baseados em lealdade mútua, respeito e cuidado constante.';
      decisionMakingImpact =
        'Prioriza estabilidade, segurança e menor desgaste humano possível nas escolhas.';
      developmentGuidance.push('Treinar certo distanciamento profissional para tomar medidas difíceis com serenidade e sem culpa excessiva.');
      developmentGuidance.push('Permitir-se assumir riscos controlados quando houver um bom plano de apoio.');
    } else {
      everydayManifestations.push('Equilíbrio sob pressão, sem entrar em desespero nem agir com frieza exagerada.');
      everydayManifestations.push('Respeito às normas sem ficar preso a burocracias que travam o trabalho.');
      everydayManifestations.push('Cuidado com o lado humano sem perder de vista os resultados.');
      constructivePotentials.push('Combinação saudável de firmeza nos combinados e respeito às pessoas.');
      constructivePotentials.push('Assunção de riscos medida e sustentável ao longo do tempo.');
      pointsOfAttention.push('Manter o equilíbrio entre a busca prática por resultado e a empatia com o outro.');
      interpersonalDynamics =
        'Acessível e confiável, mantendo limites profissionais claros sem distância fria.';
      decisionMakingImpact =
        'Decide olhando tanto para o que funciona na prática quanto para o impacto nas pessoas envolvidas.';
      developmentGuidance.push('Continuar aprimorando a leitura emocional em negociações difíceis.');
    }
  }

  return {
    dimension: key,
    whatItMeasures,
    individualResultExplanation,
    everydayManifestations,
    constructivePotentials,
    pointsOfAttention,
    interpersonalDynamics,
    decisionMakingImpact,
    developmentGuidance
  };
}

/**
 * Constrói as 6 macroáreas de Aplicação Empresarial
 */
function buildBusinessApplications(scores: Record<DimensionKey, DimensionScore>): BusinessApplicationArea[] {
  const m = scores.machiavellianism;
  const n = scores.narcissism;
  const p = scores.psychopathy;

  return [
    {
      id: 'lideranca',
      title: '1. Liderança e Exercício da Autoridade',
      description: 'Como os traços do participante moldam a influência, a delegação, a relação com o poder e a atenção às necessidades do time.',
      favorableTendencies: [
        m.mean > 3.0 ? 'Capacidade apurada de articulação política com instâncias superiores e conselhos.' : 'Liderança transparente, que constrói credibilidade por coerência direta.',
        n.mean > 3.0 ? 'Habilidade para inspirar pelo exemplo, carisma e presença marcante em palcos e negociações.' : 'Liderança servidora, que capacita o time e não rouba o mérito alheio.',
        p.mean > 3.0 ? 'Firmeza para sustentar rumos estratégicos mesmo em tempestades institucionais severas.' : 'Cuidado constante com o clima emocional e a saúde mental da equipe.'
      ],
      behavioralRisks: [
        m.mean > 3.5 ? 'Centralização de dados estratégicos, criando silos de dependência no líder.' : 'Subestimação de dinâmicas de poder concorrentes no ambiente corporativo.',
        n.mean > 3.5 ? 'Dificuldade em aceitar ideias divergentes que ofusquem o protagonismo pessoal.' : 'Pouca visibilidade dada aos projetos da equipe perante a alta gestão.',
        p.mean > 3.5 ? 'Comunicação ríspida ou excessivamente impositiva em momentos de cobrança de metas.' : 'Hesitação em substituir profissionais que não entregam o combinado por apego afetivo.'
      ],
      contextScenarios: [
        'Transições de estrutura organizacional ou definição de novas lideranças setoriais.',
        'Reuniões de alinhamento com conselheiros, acionistas e comitês executivos.'
      ],
      reflectionQuestions: [
        'Sua autoridade decorre do medo de suas retaliações, do brilho da sua figura ou da solidez técnica do seu propósito?',
        'O quanto seu time se sente livre para dizer que você está equivocado sem temer consequências veladas?'
      ],
      developmentRecommendations: [
        'Estabelecer rituais sistemáticos de cocriação onde outros membros assumam a condução formal das pautas.',
        'Auditar periodicamente o nível de segurança psicológica que o seu estilo de liderança imprime na rotina.'
      ]
    },
    {
      id: 'gestao_pessoas',
      title: '2. Gestão de Pessoas e Clima Organizacional',
      description: 'Impactos potenciais na confiança mútua, cooperação voluntária, resolução de atritos e retenção de talentos.',
      favorableTendencies: [
        'Capacidade de alocar talentos em posições onde suas competências táticas gerem máximo rendimento.',
        'Foco na entrega técnica e na responsabilização objetiva por resultados contratuais.',
        'Clareza quanto ao que a organização espera de cada colaborador.'
      ],
      behavioralRisks: [
        m.mean > 3.2 ? 'Percepção de relações utilitárias, onde colaboradores sentem que seu valor dura apenas enquanto são úteis.' : 'Excesso de complacência com atrasos reiterados.',
        n.mean > 3.2 ? 'Sensação de competição entre o líder e os liderados mais brilhantes do setor.' : 'Não celebrar vitórias do time por considerar que o dever cumprido não exige festa.',
        p.mean > 3.2 ? 'Desgaste nas relações, levando a faltas frequentes e saída silenciosa de profissionais.' : 'Desgaste pessoal por absorver problemas da equipe como se fossem seus.'
      ],
      contextScenarios: [
        'Ciclos de avaliação de desempenho e planos de sucessão de carreira.',
        'Mediação de impasses entre colegas ou disputas por recursos escassos.'
      ],
      reflectionQuestions: [
        'Você valoriza as pessoas pelo que elas são ou apenas pelo que entregam para os seus objetivos?',
        'Quando alguém da sua equipe ganha destaque, sua primeira reação é orgulho ou incômodo?'
      ],
      developmentRecommendations: [
        'Criar critérios transparentes e justos para reconhecer contribuições individuais.',
        'Abrir espaço seguro de escuta para acompanhar sinais de cansaço e estresse na equipe.'
      ]
    },
    {
      id: 'tomada_decisao',
      title: '3. Tomada de Decisão e Gestão de Riscos',
      description: 'Praticidade, velocidade de resposta, apetite ao risco e equilíbrio entre metas numéricas e efeitos nas pessoas.',
      favorableTendencies: [
        'Clareza para decidir mesmo em cenários incertos, sem travar por medo ou pressão.',
        'Foco no retorno financeiro e no uso eficiente de tempo e recursos.',
        'Agilidade para aproveitar boas oportunidades de mercado antes que passem.'
      ],
      behavioralRisks: [
        'Decisões que olham apenas para o curto prazo e ignoram o desgaste da equipe ou da reputação.',
        'Cortar investimentos em clima e desenvolvimento logo no primeiro sinal de aperto.',
        'Ignorar alertas jurídicos ou éticos que apontem riscos de conduta.'
      ],
      contextScenarios: [
        'Momentos de crise de caixa ou renegociação de dívidas e prazos.',
        'Lançamento de produtos novos ou entrada agressiva em novos mercados.'
      ],
      reflectionQuestions: [
        'Quais efeitos humanos silenciosos você costuma deixar de fora ao tomar uma decisão difícil?',
        'Sua rapidez para decidir reflete agilidade real ou impaciência para ouvir opiniões contrárias?'
      ],
      developmentRecommendations: [
        'Implementar comitês de "Advogado do Diabo" com poder de veto preventivo em investimentos arriscados.',
        'Adotar matrizes de impacto multidimensional (financeiro, relacional, legal e ético).'
      ]
    },
    {
      id: 'negociacao',
      title: '4. Negociação Estratégica e Influência Interpessoal',
      description: 'Capacidade de persuasão, leitura do outro na mesa de acordos, gestão de informações e sustentabilidade de parcerias.',
      favorableTendencies: [
        'Habilidade de manter o controle emocional estrito mesmo em mesas tensas e agressivas.',
        'Antecipação inteligente dos interesses e das fraquezas da outra parte negociadora.',
        'Firmeza na defesa das margens e dos interesses da própria organização.'
      ],
      behavioralRisks: [
        m.mean > 3.5 ? 'Uso de artifícios excessivamente ardilosos que podem quebrar a confiança se descobertos.' : 'Ceder margens estratégicas para agradar o interlocutor.',
        n.mean > 3.5 ? 'Transformar a negociação em um embate de ego pessoal, perdendo o foco na rentabilidade do acordo.' : 'Não valorizar a força e o tamanho da sua própria empresa na mesa.',
        p.mean > 3.5 ? 'Postura de intimidação que impede a celebração de novos contratos no futuro.' : 'Aceitar cláusulas desfavoráveis por desconforto em dizer "não" de forma enfática.'
      ],
      contextScenarios: [
        'Fusões, aquisições e parcerias internacionais de longo prazo.',
        'Fechamento de grandes contratos comerciais com fornecedores estratégicos.'
      ],
      reflectionQuestions: [
        'Depois de fechar um acordo, a outra parte sai da mesa respeitando sua seriedade ou se sentindo ludibriada?',
        'O quanto você é capaz de recuar em pontos secundários para viabilizar um ganho sistêmico maior?'
      ],
      developmentRecommendations: [
        'Focar na negociação por princípios (metodologia de Harvard), buscando acordos ganha-ganha sustentáveis.',
        'Documentar detalhadamente todas as premissas acordadas para evitar ambiguidades interpretativas futuras.'
      ]
    },
    {
      id: 'cultura_organizacional',
      title: '5. Cultura e Segurança Psicológica',
      description: 'Influência dos traços sobre os valores vividos, o grau de competição interna e a responsabilidade coletiva.',
      favorableTendencies: [
        'Estímulo ao alto rendimento, superação de metas e valorização de profissionais excepcionais.',
        'Quebra de comodismo e dinamismo na busca por inovação constante.',
        'Clareza quanto ao compromisso com a viabilidade econômica do negócio.'
      ],
      behavioralRisks: [
        'Estímulo inadvertido a uma atmosfera de competição canibalística entre departamentos.',
        'Cultura de desconfiança mútua, onde funcionários gastam mais tempo se blindando por e-mail do que cooperando.',
        'Normalização do silêncio sobre erros por receio de punições desmedidas.'
      ],
      contextScenarios: [
        'Integração de novas equipes após processos de fusão e aquisição.',
        'Revisão do código de ética e governança institucional da empresa.'
      ],
      reflectionQuestions: [
        'A cultura que você fomenta incentiva a excelência colaborativa ou a sobrevivência do mais astuto?',
        'As pessoas trabalham com você por admiração autêntica ou por cálculo de autopreservação?'
      ],
      developmentRecommendations: [
        'Celebrar explicitamente atos de cooperação desinteressada e compartilhamento de conhecimento entre equipes.',
        'Instituir políticas formais de aprendizado com o erro, dissociando falhas experimentais de punição sumária.'
      ]
    },
    {
      id: 'empreendedorismo',
      title: '6. Sociedade e Empreendedorismo',
      description: 'Ambição, resiliência perante o fracasso, postura em contratos societários e harmonia entre crescimento e responsabilidade.',
      favorableTendencies: [
        'Audácia para desbravar mercados inexplorados e desafiar incumbentes consolidados.',
        'Resiliência singular perante reveses econômicos, sem desespero emocional paralisante.',
        'Capacidade de atrair investidores por meio de uma visão de futuro ousada e instigante.'
      ],
      behavioralRisks: [
        'Conflitos societários graves decorrentes de divergências de valores éticos ou repartição de méritos.',
        'Crescimento a qualquer custo, atropelando conformidade ambiental, fiscal ou regulatória.',
        'Dificuldade de transitar da fase empreendedora fundadora para a governança corporativa profissional.'
      ],
      contextScenarios: [
        'Entrada de novos sócios investidores (Venture Capital / Private Equity).',
        'Acordos de sócios com cláusulas de saída (Tag along / Drag along) e governança de dividendos.'
      ],
      reflectionQuestions: [
        'Seus sócios confiam em você na mesma proporção em que admiram sua competência comercial?',
        'O que sustentará o seu legado empresarial quando a urgência do retorno financeiro imediato arrefecer?'
      ],
      developmentRecommendations: [
        'Firmar acordos de sócios blindados com regras claras de arbitragem e deliberação colegiada.',
        'Investir na estruturação de um conselho de administração independente com conselheiros com valores complementares.'
      ]
    }
  ];
}

/**
 * Constrói as recomendações de autoconhecimento e o plano prático de desenvolvimento
 */
function buildSelfKnowledge(
  scores: Record<DimensionKey, DimensionScore>,
  pattern: TriadPatternAnalysis
) {
  const m = scores.machiavellianism;
  const n = scores.narcissism;
  const p = scores.psychopathy;

  const observablePatterns: string[] = [];
  const strengthsToDirect: string[] = [];
  const blindSpots: string[] = [];

  if (m.intensityLevel === 'elevado') {
    observablePatterns.push('Você tende a processar interações sociais sob o prisma da utilidade futura e da salvaguarda de posições.');
    strengthsToDirect.push('Sua capacidade de leitura tática de cenários pode ser um ativo monumental se empregada em defesa da instituição e não apenas em benefício individual.');
    blindSpots.push('Você pode não notar que outras pessoas sentem a frieza de suas sondagens e passam a agir de forma defensiva com você.');
  } else if (m.intensityLevel === 'baixo') {
    observablePatterns.push('Você tende a esperar que os outros se comuniquem com a mesma sinceridade límpida com que você se expressa.');
    strengthsToDirect.push('Sua transparência natural cria laços de fidelidade duradouros e desfaz conspirações no ambiente.');
    blindSpots.push('Pode ignorar jogos de bastidores evidentes, sendo pego de surpresa por manobras de atores mais maquiavélicos.');
  } else {
    observablePatterns.push('Você consegue alternar entre a reserva profissional e a abertura sincera com razoável naturalidade.');
    strengthsToDirect.push('Sua diplomacia equilibrada permite mediar conflitos sem parecer cínico nem ingênuo.');
  }

  if (n.intensityLevel === 'elevado') {
    observablePatterns.push('O reconhecimento do seu valor é um combustível vital; a indiferença alheia o afeta mais do que a oposição direta.');
    strengthsToDirect.push('Sua energia de protagonismo tem poder inspirador para liderar transformações que exigem coragem e visibilidade.');
    blindSpots.push('Dificuldade em aceitar que uma ideia brilhante venha de um liderado e prospere sem o seu selo pessoal.');
  } else if (n.intensityLevel === 'baixo') {
    observablePatterns.push('Você sente desconforto com a autopromoção e prefere que o trabalho fale inteiramente por si mesmo.');
    strengthsToDirect.push('Sua humildade genuína neutraliza disputas de ego e atrai a simpatia e a lealdade da equipe.');
    blindSpots.push('Risco de ser preterido em promoções e visibilidade de carreira por excesso de discrição.');
  } else {
    observablePatterns.push('Você se sente bem quando reconhecido, mas não depende do aplauso para manter sua motivação de entrega.');
    strengthsToDirect.push('Autoconfiança serena que não necessita rebaixar ninguém para se afirmar.');
  }

  if (p.intensityLevel === 'elevado') {
    observablePatterns.push('Em situações extremas de estresse ou perigo, sua mente silencia e o foco na ação substitui o abalo emocional.');
    strengthsToDirect.push('Resiliência extraordinária para conduzir reorganizações difíceis e assumir responsabilidade por cortes que outros evitam.');
    blindSpots.push('Pode subestimar profundamente o trauma emocional e a dor que decisões duras geram nas pessoas ao redor.');
  } else if (p.intensityLevel === 'baixo') {
    observablePatterns.push('A empatia e o senso de dever moral guiam suas atitudes com rigor.');
    strengthsToDirect.push('Garantia de conduta ética inabalável e respeito irrestrito à dignidade das pessoas.');
    blindSpots.push('Pode sofrer demasiadamente por problemas alheios sobre os quais não possui controle direto.');
  } else {
    observablePatterns.push('Você mantém a sensibilidade humana sem perder a capacidade de cobrar resultados e aplicar limites.');
    strengthsToDirect.push('Firmeza equilibrada com respeito humano nas decisões de alta pressão.');
  }

  const reflectionQuestionsByDimension: Record<DimensionKey, string[]> = {
    machiavellianism: [
      'Em que momentos sua cautela estratégica se converte em desconfiança injustificada que afasta pessoas leais?',
      'Quando você decide reter uma informação relevante, seu objetivo é o bem da missão ou a preservação do seu poder pessoal?',
      'Se todas as suas conversas e acordos de bastidores fossem tornados públicos amanhã, sua autoridade moral permaneceria intacta?'
    ],
    narcissism: [
      'Quando você busca reconhecimento, você está celebrando o trabalho bem feito ou precisa que confirmem constantemente o seu valor?',
      'Como você lida com o sucesso estrondoso de um colega ou subordinado quando todos os elogios são direcionados a ele?',
      'O quanto de sua energia diária é gasto na gestão da sua própria imagem em vez da construção de resultados concretos?'
    ],
    psychopathy: [
      'Quando você toma uma decisão dura e necessária, garante que as pessoas afetadas sejam tratadas com respeito e dignidade?',
      'Sua coragem diante de riscos protege a empresa ou mostra impaciência com regras éticas e legais?',
      'Você consegue ouvir a dificuldade de um colega sem julgá-lo apressadamente como fraco ou exagerado?'
    ]
  };

  const developmentPlan: DevelopmentRecommendation[] = [
    {
      priority: 1,
      behaviorToDevelop:
        pattern.dominantKey === 'machiavellianism'
          ? 'Prática de Transparência e Parcerias Autênticas'
          : pattern.dominantKey === 'narcissism'
          ? 'Liderança Compartilhada e Reconhecimento da Equipe'
          : 'Empatia Prática e Atenção ao Impacto Humano',
      whyItMatters:
        'A dimensão mais forte costuma guiar suas reações no piloto automático. Equilibrá-la evita o isolamento e torna sua liderança mais sustentável.',
      actionableStep:
        pattern.dominantKey === 'machiavellianism'
          ? 'Compartilhar metas e intenções de forma aberta com a equipe ao menos a cada duas semanas, sem reter informações essenciais.'
          : pattern.dominantKey === 'narcissism'
          ? 'Em reuniões com lideranças, citar pelo nome os colegas da equipe que construíram as soluções apresentadas.'
          : 'Fazer uma revisão cuidadosa do impacto humano antes de decidir demissões ou mudanças estruturais, ouvindo a área de pessoas com atenção.',
      applicationContext: 'Reuniões de gestão e definição de planos de trabalho.',
      growthIndicator: 'Maior confiança da equipe e retorno positivo sobre abertura e diálogo.'
    },
    {
      priority: 2,
      behaviorToDevelop:
        pattern.lowestKey === 'machiavellianism'
          ? 'Fortalecimento da Leitura de Cenário e Cuidado Estratégico'
          : pattern.lowestKey === 'narcissism'
          ? 'Posicionamento e Visibilidade Profissional Firme'
          : 'Calma e Firmeza Emocional sob Pressão',
      whyItMatters:
        'O traço menos presente pode revelar um ponto desprotegido que outras pessoas acabam explorando sem que você perceba.',
      actionableStep:
        pattern.lowestKey === 'machiavellianism'
          ? 'Identificar quem são as pessoas-chave e seus interesses em projetos importantes antes de levá-los para grandes reuniões.'
          : pattern.lowestKey === 'narcissism'
          ? 'Apresentar resultados trimestrais destacando suas entregas e lideranças com clareza, sem falsa modéstia.'
          : 'Usar pausas e respiração controlada para manter a serenidade ao comunicar decisões difíceis ou impopulares.',
      applicationContext: 'Apresentações de resultados e negociações com lideranças.',
      growthIndicator: 'Menos surpresas nos bastidores e mais autonomia para defender seus projetos.'
    },
    {
      priority: 3,
      behaviorToDevelop: 'Equilíbrio entre Firmeza, Ambição e Ética',
      whyItMatters:
        'O amadurecimento vem da capacidade de usar visão estratégica, ambição e firmeza a serviço de relações justas e resultados duradouros.',
      actionableStep:
        'Fazer uma revisão mensal das decisões mais importantes com alguém de confiança ou mentor experiente.',
      applicationContext: 'Rotina mensal de acompanhamento pessoal e profissional.',
      growthIndicator: 'Clima mais estável na equipe e entregas consistentes ao longo do tempo.'
    }
  ];

  return {
    observablePatterns,
    strengthsToDirect,
    blindSpots,
    reflectionQuestionsByDimension,
    developmentPlan
  };
}

/**
 * Constrói o bloco técnico para Coaches, Consultores e Psicólogos
 */
function buildProfessionalPractitionersBlock(
  scores: Record<DimensionKey, DimensionScore>,
  pattern: TriadPatternAnalysis
): ProfessionalPractitionerBlock {
  const m = scores.machiavellianism;
  const n = scores.narcissism;
  const p = scores.psychopathy;

  return {
    forCoachesAndMentors: {
      investigationHypotheses: [
        `Explorar como o destaque de ${DIMENSION_META[pattern.dominantKey].titlePt} se relaciona com a trajetória profissional e os momentos de maior desafio da pessoa acompanhada.`,
        'Investigar episódios em que estratégias de influência ou necessidade de reconhecimento causaram afastamentos ou conflitos silenciosos.',
        'Observar se o discurso de colaboração se confirma na prática diária ao delegar tarefas e assumir responsabilidades.'
      ],
      deepeningQuestions: [
        'Qual desgaste invisível você tem enfrentado para sustentar esse nível de controle ou visibilidade?',
        'O que você teme que aconteça se decidir agir de forma mais aberta e transparente com pessoas próximas?',
        'Como você gostaria que sua equipe lembrasse da sua liderança no futuro?'
      ],
      sessionWorkThemes: [
        'Passar do controle pela pressão para a influência pela confiança e competência.',
        'Lidar de forma tranquila com críticas e retornos difíceis.',
        'Formar novos líderes sem competir pelo espaço.'
      ],
      followUpGuidance: [
        'Comparar a autoavaliação com a percepção de colegas e liderados em conversas estruturadas.',
        'Acompanhar a evolução do Plano de Desenvolvimento ao longo dos próximos 6 meses.'
      ]
    },
    forBusinessConsultants: {
      managementImpacts: [
        `Na gestão diária, o predomínio de ${DIMENSION_META[pattern.dominantKey].titlePt} traz rapidez de resposta, mas exige limites claros e revisão coletiva para evitar concentração excessiva de poder.`,
        'Em processos de integração entre empresas, esse perfil ajuda a defender objetivos do negócio, mas pode gerar atrito ao unir equipes diferentes.',
        'Recomenda-se equilibrar a liderança com perfis complementares que cuidem da estabilidade e das relações humanas.'
      ],
      leadershipDynamics: [
        'Risco de formar grupos fechados de confiança baseados apenas em alinhamento pessoal, deixando o mérito técnico em segundo plano.',
        'Importância de metas claras para que a ambição individual beneficie toda a empresa.'
      ],
      cultureRisks: [
        'Perda de confiança quando a equipe sente que erros são punidos com dureza excessiva.',
        'Tendência a relações puramente por interesse, gerando pouca lealdade de longo prazo.'
      ],
      organizationalObservationPoints: [
        'Acompanhar a saída de profissionais em áreas lideradas diretamente pelo avaliado.',
        'Garantir que comitês éticos e de revisão tenham autonomia real para analisar projetos.'
      ]
    },
    forPsychologicalProfessionals: {
      constructDefinitions: [
        'Maquiavelismo: tendência estratégica nas relações sociais, marcada por pragmatismo, leitura realista de interesses e uso calculado de vínculos (Paulhus & Williams, 2002; Jones & Paulhus, 2014).',
        'Narcisismo: medida não clínica de autoafirmação, busca por admiração, prestígio e sensibilidade a críticas ao próprio valor (Raskin & Terry, 1988; Jones & Paulhus, 2014).',
        'Psicopatia Subclínica: conjunto não clínico de menor sensibilidade emocional, busca por estímulos fortes e baixa inibição diante de riscos em pessoas funcionais (Hare, 1991; Jones & Paulhus, 2014).'
      ],
      quantitativeSynthesis: `Médias obtidas: Maquiavelismo = ${m.mean.toFixed(2)} (${m.normalizedPercent.toFixed(1)}%); Narcisismo = ${n.mean.toFixed(2)} (${n.normalizedPercent.toFixed(1)}%); Psicopatia Subclínica = ${p.mean.toFixed(2)} (${p.normalizedPercent.toFixed(1)}%). Diferença entre o maior e o menor traço = ${pattern.scoreSpread.toFixed(2)} pontos na escala de 1 a 5.`,
      interpretativeLimits: [
        'O SD3 é uma medida breve de autorrelato (self-report) e não constitui, isoladamente, diagnóstico de qualquer patologia mental ou transtorno de personalidade constante na CID-11 ou DSM-5.',
        'As pontuações devem ser lidas exclusivamente como indicadores de tendências e preferências disposicionais no contexto do desenvolvimento de competências humanas e profissionais.',
        'Fatores como desejabilidade social, viés de resposta e contexto situacional de pressão avaliativa devem ser sopesados na entrevista devolutiva.'
      ],
      complementaryInterviewHypotheses: [
        'Verificar a consistência dos relatos de autoeficácia com evidências comportamentais históricas comprovadas.',
        'Investigar a presença de sofrimento psíquico subjetivo ou ansiedade gerada pela sustentação de padrões de alta demanda ou isolamento relacional.',
        'Avaliar o grau de flexibilidade e repertório adaptativo diante de ambientes que demandam altruísmo recíproco e vulnerabilidade.'
      ],
      ethicalDisclaimer:
        'Aviso de Ética e Responsabilidade Técnica: Este instrumento do Assessment COMET (Área ORIGEM) destina-se a fins de desenvolvimento pessoal, autoconhecimento, orientação executiva e consultoria organizacional. É vedada sua utilização como único critério para demissão, exclusão de processos seletivos ou diagnósticos clínicos.'
    }
  };
}

/**
 * Constrói a Síntese Executiva final
 */
function buildExecutiveSummary(
  scores: Record<DimensionKey, DimensionScore>,
  pattern: TriadPatternAnalysis
): ExecutiveSummary {
  const domMeta = DIMENSION_META[pattern.dominantKey];
  const lowMeta = DIMENSION_META[pattern.lowestKey];

  const coreCharacteristic =
    pattern.dominantKey === 'machiavellianism'
      ? 'Pragmatismo tático e capacidade de orquestrar movimentos com cálculo e cautela política apurada.'
      : pattern.dominantKey === 'narcissism'
      ? 'Expressiva energia de protagonismo, ambição declarada e busca contínua por prestígio e excelência de impacto.'
      : 'Notável serenidade sob pressão extrema, firmeza de deliberação e tolerância diferenciada a riscos operacionais.';

  const keyPotentialToHarness =
    pattern.dominantKey === 'machiavellianism'
      ? 'Liderar negociações complexas e proteger a organização em ambientes concorrenciais hostis com discernimento estratégico.'
      : pattern.dominantKey === 'narcissism'
      ? 'Inspirar equipes rumo a visões grandiosas de crescimento e personificar com vigor o valor da marca no mercado.'
      : 'Comandar reestruturações emergenciais e tomar medidas difíceis com rapidez e sem paralisia decisória.';

  const primaryAttentionPoint =
    pattern.dominantKey === 'machiavellianism'
      ? 'Evitar que a prudência tática se transforme em cinismo relacional ou cause sensação de desconfiança nos liderados.'
      : pattern.dominantKey === 'narcissism'
      ? 'Assegurar que a busca por destaque não ofusque as contribuições da equipe nem gere defensividade a feedbacks corretivos.'
      : 'Garantir que a frieza sob pressão não seja percebida como insensibilidade e que a audácia respeite as diretrizes de governança.';

  const priorityDevelopmentAction =
    pattern.dominantKey === 'machiavellianism'
      ? 'Praticar abertura e transparência ativa nas decisões de rotina com o time direto.'
      : pattern.dominantKey === 'narcissism'
      ? 'Treinar a descentralização de holofotes, promovendo o protagonismo autônomo dos liderados.'
      : 'Instituir consultas sistemáticas de impacto humano antes da implementação de mudanças operacionais duras.';

  const centralReflectionQuestion =
    pattern.dominantKey === 'machiavellianism'
      ? 'Como você pode colocar sua extraordinária capacidade estratégica integralmente a serviço da longevidade e da verdade da organização?'
      : pattern.dominantKey === 'narcissism'
      ? 'O que verdadeiramente sustenta seu valor quando o palco e os aplausos imediatos não estão disponíveis?'
      : 'Como você pode aliar sua coragem nas decisões difíceis a uma profunda reverência pela dignidade humana daqueles que caminham com você?';

  const concludingSynthesisText = `O perfil do participante no SD3 expressa uma arquitetura psicológica marcada pelo predomínio de ${domMeta.titlePt} (${scores[pattern.dominantKey].mean.toFixed(2)}) e pela menor ênfase em ${lowMeta.titlePt} (${scores[pattern.lowestKey].mean.toFixed(2)}). Quando bem direcionada com maturidade e princípios éticos claros, essa composição constitui um diferencial competitivo expressivo para a alta performance executiva, gerando resultados substanciais sem comprometer o tecido relacional da organização.`;

  return {
    predominantDimension: domMeta.titlePt,
    leastExpressiveDimension: lowMeta.titlePt,
    coreCharacteristic,
    keyPotentialToHarness,
    primaryAttentionPoint,
    priorityDevelopmentAction,
    centralReflectionQuestion,
    concludingSynthesisText
  };
}

/**
 * Função principal que gera o relatório completo de 8 seções a partir das respostas do teste
 */
export function generateFullReport(
  participantName: string,
  rawAnswers: Record<number, number>,
  correctedAnswers: Record<number, number>,
  scores: Record<DimensionKey, DimensionScore>,
  pattern: TriadPatternAnalysis,
  evaluatorName?: string,
  participantRole?: string,
  organization?: string
): SD3ReportData {
  const now = new Date();
  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short'
  }).format(now);

  const dimensionsAnalysis: Record<DimensionKey, DimensionAnalysis> = {
    machiavellianism: buildDimensionAnalysis('machiavellianism', scores.machiavellianism, pattern),
    narcissism: buildDimensionAnalysis('narcissism', scores.narcissism, pattern),
    psychopathy: buildDimensionAnalysis('psychopathy', scores.psychopathy, pattern)
  };

  const businessApplications = buildBusinessApplications(scores);
  const selfKnowledge = buildSelfKnowledge(scores, pattern);
  const professionalPractitioners = buildProfessionalPractitionersBlock(scores, pattern);
  const executiveSummary = buildExecutiveSummary(scores, pattern);

  return {
    id: `sd3-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: now.toISOString(),
    formattedDate,
    participantName: participantName.trim() || 'Participante Avaliado(a)',
    evaluatorName: evaluatorName?.trim(),
    participantRole: participantRole?.trim(),
    organization: organization?.trim(),
    instrumentName: 'SD3 — Short Dark Triad',
    instrumentSource: 'Jones, D. N., & Paulhus, D. L. (2014)',
    translationVersion: 'COMET-PTBR-v1.0 (Fidelidade Semântica Integral)',
    answersRaw: rawAnswers,
    answersCorrected: correctedAnswers,
    scores,
    pattern,
    dimensionsAnalysis,
    businessApplications,
    selfKnowledge,
    professionalPractitioners,
    executiveSummary
  };
}
