import type {
  BonusAssessmentResult,
  ChartType,
  ComputedDimensionScore,
  InstrumentCatalogEntry,
} from '../types/bonus';
import { MBTI40_PROFILES } from '../data/mbti40Data';
import { getMbtiCompleteProfile } from '../data/mbtiCompleteProfiles';

export interface ChartReadingGuide {
  title: string;
  scaleDirection: string;
  keyLandmarks: string[];
  howToRead: string;
}

export interface EnrichedCharacteristicItem {
  title: string;
  scoreLabel?: string;
  bandLabel?: string;
  explanation: string;
}

export interface EnrichedBulletItem {
  title: string;
  explanation: string;
}

export interface EnrichedDevelopmentStep {
  title: string;
  explanation: string;
  practicalAction: string;
}

/**
 * Normaliza quebra de banda e pontuação a partir de strings legadas ou estruturadas.
 */
function parseCharacteristicString(raw: string): {
  title: string;
  scoreLabel?: string;
  bandLabel?: string;
  inlineDesc?: string;
} {
  const clean = raw.trim();
  // Ex: "Recuperação Emocional (Bounce Back): 18/25 (72%) · Recuperação Moderada"
  const colonIdx = clean.indexOf(':');
  if (colonIdx === -1) {
    return { title: clean };
  }

  const head = clean.slice(0, colonIdx).trim();
  const tail = clean.slice(colonIdx + 1).trim();

  // Check if tail has "score · band"
  const dotParts = tail.split('·').map((p) => p.trim()).filter(Boolean);
  if (dotParts.length >= 2 && /\d/.test(dotParts[0])) {
    return {
      title: head,
      scoreLabel: dotParts[0],
      bandLabel: dotParts.slice(1).join(' · '),
    };
  }

  // Check if tail starts with numeric score like "72% (Extroversão)" or "18/25"
  const scoreMatch = tail.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?(?:\s*\(\d+%\))?)(?:\s+(.*))?$/);
  if (scoreMatch && scoreMatch[1]) {
    const rest = scoreMatch[2]?.trim();
    return {
      title: head,
      scoreLabel: scoreMatch[1].trim(),
      inlineDesc: rest || undefined,
    };
  }

  return {
    title: head,
    inlineDesc: tail,
  };
}

function findMatchingDimension(
  title: string,
  dimensions: ComputedDimensionScore[]
): ComputedDimensionScore | undefined {
  const norm = title.toLowerCase();
  return dimensions.find(
    (d) =>
      norm.includes(d.name.toLowerCase()) ||
      norm.includes(d.shortName.toLowerCase()) ||
      d.name.toLowerCase().includes(norm)
  );
}

/**
 * Mapa de explicações leigas e fiéis à metodologia original por dimensão conhecida.
 */
function explainDimensionForLayperson(
  dim: ComputedDimensionScore,
  instrumentId: string
): string {
  const id = dim.dimensionId.toLowerCase();
  const pct = dim.percentage;
  const levelText =
    pct >= 67 ? 'nível alto' : pct >= 40 ? 'nível moderado' : 'nível baixo';

  // OEJTS / MBTI-40 bipolar axes
  if (id === 'ei' || id === 'sn' || id === 'tf' || id === 'jp') {
    const leftPct = dim.extra?.leftPct ?? 50;
    const rightPct = dim.extra?.rightPct ?? 50;
    const dist = Math.abs(rightPct - 50);
    const flexNote =
      dist <= 8
        ? 'Como ficou perto do meio da régua (50%), você transita com facilidade entre os dois polos conforme a situação exige.'
        : 'Quanto mais distante de 50%, mais espontâneo e confortável tende a ser esse estilo no seu cotidiano.';

    if (id === 'ei') {
      return rightPct > 50
        ? `Com ${rightPct}% em Extroversão, você tende a organizar pensamentos conversando, ganhar energia em trocas com pessoas e preferir ambientes dinâmicos. ${flexNote}`
        : `Com ${leftPct}% em Introversão, você recarrega energia em momentos de silêncio e concentração, preferindo elaborar ideias por dentro antes de expô-las. ${flexNote}`;
    }
    if (id === 'sn') {
      return rightPct > 50
        ? `Com ${rightPct}% em Intuição, sua atenção busca padrões amplos, ideias futuras, entrelinhas e possibilidades inéditas antes de olhar apenas o imediato. ${flexNote}`
        : `Com ${leftPct}% em Sensação, você confia no que é concreto, testado e observável no presente, preferindo passo a passo prático e fatos claros. ${flexNote}`;
    }
    if (id === 'tf') {
      return rightPct > 50
        ? `Com ${rightPct}% em Pensamento, suas decisões priorizam análise lógica, coerência técnica e critérios objetivos de justiça acima do clima emocional imediato. ${flexNote}`
        : `Com ${leftPct}% em Sentimento, suas decisões pesam fortemente valores pessoais, empatia, harmonia e o impacto real sobre as pessoas envolvidas. ${flexNote}`;
    }
    return rightPct > 50
      ? `Com ${rightPct}% em Percepção, você trabalha melhor mantendo flexibilidade, adaptando o plano em movimento e respondendo rápido ao que surge. ${flexNote}`
      : `Com ${leftPct}% em Julgamento, você ganha tranquilidade e eficiência quando prazos, etapas e combinados estão definidos com antecedência. ${flexNote}`;
  }

  // Resiliência (COMET)
  if (id === 'res-recuperacao') {
    return `Mede a velocidade com que você "sacode a poeira" emocional após frustrações, erros ou dias difíceis. Em ${levelText} (${pct}%), ${
      pct >= 67
        ? 'você costuma retomar o equilíbrio emocional relativamente rápido depois de contratempos sem ficar preso(a) ao problema.'
        : pct >= 40
        ? 'você consegue se recuperar de frustrações cotidianas, embora situações de maior peso ainda possam deixar um resíduo emocional por algumas horas ou dias.'
        : 'imprevistos e frustrações tendem a pesar por mais tempo sobre seu ânimo, exigindo pausas intencionais para reorganizar as emoções.'
    }`;
  }
  if (id === 'res-pressao') {
    return `Avalia o quanto você mantém clareza mental e calma quando prazos apertam ou várias demandas cobram resposta ao mesmo tempo. Em ${levelText} (${pct}%), ${
      pct >= 67
        ? 'você sustenta raciocínio firme mesmo sob cobrança, evitando decisões precipitadas por pânico.'
        : pct >= 40
        ? 'você lida bem com pressões habituais, mas semanas muito carregadas podem reduzir sua paciência ou clareza.'
        : 'sob alta pressão o sistema de alerta sobe depressa, dificultando priorizar passos sem antes desacelerar.'
    }`;
  }
  if (id === 'res-adaptacao') {
    return `Mostra sua capacidade de ajustar planos, aprender com o erro e achar rotas alternativas quando o cenário muda. Em ${levelText} (${pct}%), ${
      pct >= 67
        ? 'você encara mudanças inesperadas com flexibilidade prática, transformando obstáculos em aprendizado.'
        : pct >= 40
        ? 'você se adapta razoavelmente às viradas de plano, preferindo apenas um tempo mínimo para digerir a mudança.'
        : 'quebras de rotina costumam gerar resistência ou sensação de travamento até que um novo plano seguro fique claro.'
    }`;
  }

  // BIS / BAS
  if (id === 'bis-anxiety') {
    return `O sistema BIS funciona como o seu "radar de cautela" antes de agir. Com ${pct}%, ${
      pct >= 60
        ? 'você presta bastante atenção a riscos, possíveis erros e críticas, o que aumenta seu cuidado na revisão de entregas, mas pode gerar apreensão ou hesitação.'
        : 'seu freio emocional é mais leve, permitindo enfrentar incertezas ou críticas sem travar com facilidade.'
    }`;
  }
  if (id === 'bas-drive') {
    return `O impulso BAS (Drive) representa sua persistência e força de arranque para ir atrás de objetivos. Com ${pct}%, ${
      pct >= 60
        ? 'quando você escolhe uma meta, coloca energia intensa e determinação até tirar do papel.'
        : 'seu ritmo de conquista é mais sereno e menos competitivo, preferindo avanços constantes sem pressão extrema.'
    }`;
  }
  if (id === 'bas-fun-seeking') {
    return `A busca por novidade (Fun-Seeking) mede o quanto você se sente atraído(a) por experiências novas, variedade e espontaneidade. Com ${pct}%, ${
      pct >= 60
        ? 'rotinas muito fechadas cansam rápido e você se energiza com desafios inéditos e movimento.'
        : 'você tende a preferir ambientes estáveis e conhecidos antes de se lançar em novidades arriscadas.'
    }`;
  }
  if (id === 'bas-reward-responsiveness') {
    return `Reflete o quanto elogios, conquistas e bons retornos acendem sua motivação interna. Com ${pct}%, ${
      pct >= 60
        ? 'reconhecimento e vitórias concretas renovam rapidamente seu entusiasmo para a próxima etapa.'
        : 'sua motivação costuma ser mais discreta e menos dependente de recompensas ou aplausos externos.'
    } (Nota técnica IPIP: esta subescala tem consistência menor e deve ser lida como apoio complementar.)`;
  }

  // Impulso
  if (id === 'impulso-atencional') {
    return `Mede a agilidade ou facilidade de dispersão da sua atenção diante de vários estímulos ao mesmo tempo. Em ${pct}%, ${
      pct >= 60
        ? 'sua mente salta rápido entre ideias e abas abertas, gerando criatividade alta, mas pedindo proteção contra interrupções em tarefas longas.'
        : 'você consegue sustentar o foco em uma mesma tarefa por mais tempo sem se distrair tão facilmente.'
    }`;
  }
  if (id === 'impulso-motora') {
    return `Avalia a velocidade entre ter um impulso e partir para a ação ou fala imediata. Em ${pct}%, ${
      pct >= 60
        ? 'você tende a decidir e responder rápido no calor do instante, ganhando agilidade prática, mas se beneficiando de pausas curtas antes de compromissos grandes.'
        : 'você costuma conter a primeira reação e ponderar antes de falar ou agir.'
    }`;
  }
  if (id === 'impulso-planejamento') {
    return `Indica o peso entre agir no improviso do momento presente versus planejar etapas futuras com antecedência. Em ${pct}%, ${
      pct >= 60
        ? 'você prefere flexibilidade imediata e respostas ao presente, evitando roteiros rígidos.'
        : 'você tende a antecipar prazos, organizar recursos e pensar nos efeitos futuros antes de executar.'
    }`;
  }

  // Sensibilidade
  if (id === 'sens-sobrecarga') {
    return `Mostra o quanto excesso de barulho, pressa, múltiplas demandas ou ambientes lotados esgotam sua energia. Em ${pct}%, ${
      pct >= 60
        ? 'ambientes muito agitados saturam seu sistema nervoso depressa, tornando pausas silenciosas essenciais para manter seu melhor desempenho.'
        : 'você atravessa ambientes movimentados ou agendas intensas com boa resistência a estímulos.'
    }`;
  }
  if (id === 'sens-sutilezas') {
    return `Mede a capacidade de captar detalhes finos: mudanças sutis no humor das pessoas, nuances de ambiente e qualidade estética. Em ${pct}%, ${
      pct >= 60
        ? 'você percebe rapidamente sinais emocionais ou detalhes de qualidade que passam despercebidos pela maioria.'
        : 'seu foco é mais objetivo e direto, sem se prender tanto a nuances emocionais sutis ao redor.'
    }`;
  }
  if (id === 'sens-limiar') {
    return `Avalia sua reatividade física a luz forte, sons contínuos, cheiros ou desconforto tátil. Em ${pct}%, ${
      pct >= 60
        ? 'conforto físico, iluminação adequada e controle de ruído fazem diferença direta na sua concentração e bem-estar.'
        : 'você tolera bem variações ambientais de som, luz e ritmo físico sem perder foco.'
    }`;
  }

  // Propósito
  if (id === 'prop-direcao') {
    return `Mostra o quanto você enxerga com clareza para onde está caminhando nos próximos anos. Em ${pct}%, ${
      pct >= 67
        ? 'você sabe quais objetivos orientam suas escolhas hoje e evita dispersar energia em metas aleatórias.'
        : pct >= 40
        ? 'você possui ideias gerais de rumo, mas ainda ganha força ao traduzir isso em metas concretas.'
        : 'pode haver sensação de falta de direção definida neste momento, pedindo espaço para revisar prioridades.'
    }`;
  }
  if (id === 'prop-valores') {
    return `Mede se sua agenda e suas decisões reais refletem aquilo que você considera inegociável na vida. Em ${pct}%, ${
      pct >= 67
        ? 'existe coerência forte entre o que você defende e como escolhe gastar seu tempo e energia.'
        : pct >= 40
        ? 'seus valores guiam grandes escolhas, mas rotinas corridas às vezes fazem você ceder ao urgente.'
        : 'há descompasso perceptível entre seus valores íntimos e o que a rotina atual está exigindo de você.'
    }`;
  }
  if (id === 'prop-significado') {
    return `Reflete o sentimento de que o seu trabalho e suas ações contribuem com algo que faz sentido real. Em ${pct}%, ${
      pct >= 67
        ? 'você sente conexão genuína e propósito no impacto cotidiano do que realiza.'
        : pct >= 40
        ? 'parte das suas atividades gera sentido, enquanto outras parecem puramente mecânicas.'
        : 'falta sensação de propósito claro no dia a dia, o que costuma drenar motivação rapidamente.'
    }`;
  }

  // Locus
  if (id === 'locus-interno') {
    return `Avalia o quanto você acredita que seus resultados dependem das suas próprias escolhas, preparo e ação direta. Com ${pct}%, ${
      pct >= 65
        ? 'você tende a assumir protagonismo ativo diante dos problemas em vez de esperar soluções prontas de fora.'
        : 'há espaço para fortalecer a percepção de que pequenos ajustes seus alteram o resultado final.'
    }`;
  }
  if (id === 'locus-outros') {
    return `Mede quanto peso você percebe que autoridades, chefias ou pessoas influentes exercem sobre o que acontece com você. Com ${pct}%, ${
      pct >= 60
        ? 'você sente que suas metas dependem bastante de decisões ou aprovações externas, o que pede atenção para não travar sua própria iniciativa.'
        : 'você reconhece relações de poder de forma realista sem entregar todo o controle do seu caminho a terceiros.'
    }`;
  }
  if (id === 'locus-acaso') {
    return `Indica o quanto você atribui sucessos e tropeços à sorte, ao destino ou a circunstâncias imprevisíveis. Com ${pct}%, ${
      pct >= 60
        ? 'há tendência a enxergar o cenário como pouco previsível, o que pode reduzir o investimento em planejamento de longo prazo.'
        : 'você entende o papel de imprevistos, mas não deixa sua jornada apenas nas mãos da sorte.'
    }`;
  }

  // Brief COPE
  if (id === 'cope-problema') {
    return `Reúne táticas ativas para enfrentar a causa do problema: planejar passos, agir diretamente, pedir conselho prático e reinterpretar o desafio de forma construtiva. Em ${pct}%, ${
      pct >= 55
        ? 'quando surge uma crise, você costuma partir para a organização prática e busca de soluções reais.'
        : 'sob estresse intenso, você pode hesitar antes de estruturar um plano prático passo a passo.'
    }`;
  }
  if (id === 'cope-emocao') {
    return `Agrupa estratégias para regular o peso emocional das crises: buscar acolhimento, desabafar com pessoas de confiança, aceitar o que não muda, usar humor ou fé. Em ${pct}%, ${
      pct >= 55
        ? 'você utiliza bem redes de apoio e regulação afetiva para atravessar momentos difíceis sem se isolar.'
        : 'tende a processar as emoções de forma mais contida e silenciosa quando enfrenta pressões.'
    }`;
  }
  if (id === 'cope-evitacao') {
    return `Mede táticas de afastamento ou desgaste sob estresse (distrair-se para fugir do problema, negar, desistir, culpar-se com dureza ou recorrer a válvulas de escape). Em ${pct}%, ${
      pct >= 50
        ? 'sinal de atenção: quando o estresse sobe muito, parte da energia vai para evitar o problema ou se autocriticar, o que costuma adiar o alívio real.'
        : 'uso baixo de esquiva e fuga, mostrando postura direta para encarar dificuldades sem se perder em negação.'
    }`;
  }

  // DASS-21
  if (instrumentId === 'inst:dass21:v1') {
    if (id === 'depression') {
      return `Avalia sinais recentes de perda de prazer, falta de iniciativa, desânimo e desvalorização na última semana (escala 0–42 multiplicada por 2). Em ${dim.score}/42 (${dim.bandLabel || levelText}), mostra o quanto a energia motivacional e o prazer cotidiano estiveram preservados ou rebaixados.`;
    }
    if (id === 'anxiety') {
      return `Mede manifestações físicas e imediatas de ansiedade (boca seca, coração acelerado, tremor, sensação de pânico) na última semana. Em ${dim.score}/42 (${dim.bandLabel || levelText}), indica o grau de ativação corporal de alerta recente.`;
    }
    if (id === 'stress') {
      return `Avalia tensão nervosa contínua, impaciência, irritabilidade e dificuldade de "desligar" a mente na última semana. Em ${dim.score}/42 (${dim.bandLabel || levelText}), aponta o peso da sobrecarga cotidiana sobre o sistema nervoso.`;
    }
  }

  // PHQ-4
  if (id === 'anxiety' || id === 'phq4-anxiety') {
    return `Microescala GAD-2 (0–6) que rastreia nervosismo e preocupação difícil de controlar nas últimas 2 semanas. Pontuações iguais ou acima de 3 sinalizam necessidade de aplicar o GAD-7 completo para avaliação aprofundada.`;
  }
  if (id === 'depression' || id === 'phq4-depression') {
    return `Microescala PHQ-2 (0–6) que rastreia desânimo e perda de prazer nas últimas 2 semanas. Pontuações iguais ou acima de 3 recomendam aplicar o PHQ-9 completo em consulta.`;
  }

  // CBI
  if (id === 'cbi-pessoal') {
    return `Mede o cansaço físico e emocional geral vivenciado no dia a dia, independentemente do cargo (escala 0–100, corte de atenção ≥ 50). Com ${dim.score}/100, mostra o quanto seu reservatório pessoal de energia está se recuperando ou esgotando.`;
  }
  if (id === 'cbi-trabalho') {
    return `Avalia o desgaste atribuído diretamente às exigências do trabalho (escala 0–100, corte ≥ 50). Com ${dim.score}/100, aponta se a carga laboral atual é sustentável ou está gerando exaustão ao longo da semana.`;
  }
  if (id === 'cbi-clientes') {
    return `Mede a fadiga emocional ligada ao contato contínuo com clientes, pacientes, alunos ou equipe (escala 0–100, corte ≥ 50). Com ${dim.score}/100, indica se o atendimento humano tem drenado ou preservado sua disposição.`;
  }

  // WHOQOL
  if (id === 'whoqol-fisico') {
    return `Na escala 0–100 da OMS (quanto maior, melhor), reflete disposição física, qualidade do sono, mobilidade, ausência de dor limitante e capacidade de trabalho nas últimas 2 semanas.`;
  }
  if (id === 'whoqol-psicologico') {
    return `Na escala 0–100 da OMS (quanto maior, melhor), traduz autoestima, equilíbrio entre sentimentos positivos e negativos, memória, foco e sentido pessoal recentes.`;
  }
  if (id === 'whoqol-social') {
    return `Na escala 0–100 da OMS (quanto maior, melhor), avalia satisfação com suas relações pessoais, apoio recebido de amigos/família e vida afetiva.`;
  }
  if (id === 'whoqol-ambiente') {
    return `Na escala 0–100 da OMS (quanto maior, melhor), mede percepção de segurança física, condições financeiras, acesso à saúde, transporte, moradia e lazer.`;
  }

  // Corpo & Sono / Comunicação Social
  if (id === 'corpo-alimentacao') {
    return `Rastreia desconforto com imagem corporal, preocupação rígida ou culpa após comer nas últimas 4 semanas. Em ${dim.score}/${dim.maxScore}, ajuda a identificar se a relação com a alimentação está leve ou carregada de cobrança.`;
  }
  if (id === 'corpo-sono') {
    return `Mede dificuldade para pegar no sono, despertares noturnos e sensação de cansaço ao acordar no último mês. Em ${dim.score}/${dim.maxScore}, mostra se o descanso noturno está cumprindo seu papel reparador.`;
  }
  if (id === 'com-leitura') {
    return `Avalia quanto esforço consciente você precisa fazer para decifrar pistas sociais, ironias ou regras implícitas de conversa, e o desgaste sentido após encontros sociais.`;
  }
  if (id === 'com-flexibilidade') {
    return `Mede sua necessidade de previsibilidade na rotina, apego a detalhes literais e tendência a se aprofundar intensamente em interesses específicos.`;
  }

  // PCL-5 clusters
  if (id.startsWith('cluster-')) {
    return `Agrupamento sintomático oficial do DSM-5 para reações pós-traumáticas no último mês. Itens marcados com ≥ 2 ("moderadamente" ou mais) mostram foco sintomático relevante a ser explorado com cuidado pelo clínico.`;
  }

  // Generic single-score instruments (WHO-5, PHQ-9, GAD-7, Autoestima, etc.)
  if (instrumentId === 'inst:who5:v1') {
    return `Índice oficial da OMS (0–100) das últimas 2 semanas: quanto maior a pontuação, mais presentes estiveram bom humor, calma, vigor físico e descanso ao acordar. Abaixo de 50 recomenda-se atenção clínica preventiva.`;
  }
  if (instrumentId === 'inst:comet_autoestima:v1') {
    return `Retrata o respeito e a aceitação realista que você nutre por si mesmo(a) em momentos de acerto e de erro. Quanto maior o escore (0–30), mais estável tende a ser seu senso de valor próprio diante de críticas ou falhas.`;
  }
  if (instrumentId === 'inst:comet_satisfacao_vida:v1') {
    return `Avaliação ampla do quanto sua vida atual (rotina, trabalho, escolhas) corresponde ao que você deseja viver (5–35 pontos). Funciona como termômetro consciente da sua satisfação com a fase presente.`;
  }
  if (instrumentId === 'inst:comet_conexao_social:v1') {
    return `Mede o sentimento real de pertencimento, confiança e acolhimento nos seus grupos de convivência (14–56 pontos), indo além da quantidade superficial de contatos.`;
  }
  if (instrumentId === 'inst:comet_relacao_afetiva:v1') {
    return `Expressa sua percepção atual sobre reciprocidade, segurança emocional e facilidade de diálogo no relacionamento íntimo ou vínculo próximo (0–50 pontos).`;
  }
  if (instrumentId === 'inst:comet_engajamento_analitico:v1') {
    return `Avalia o gosto pessoal por investigar problemas complexos, pensar sobre causas e organizar ideias com profundidade (18–90 pontos). Não mede inteligência, mas sim estilo de interesse intelectual.`;
  }
  if (
    instrumentId === 'inst:phq9:v1' ||
    instrumentId === 'inst:phq8:v1' ||
    instrumentId === 'inst:gad7:v1' ||
    instrumentId === 'inst:phq15:v1' ||
    instrumentId === 'inst:cesd:v1' ||
    instrumentId === 'inst:k10:v1' ||
    instrumentId === 'inst:k6:v1' ||
    instrumentId === 'inst:gds15:v1' ||
    instrumentId === 'inst:audit:v1' ||
    instrumentId === 'inst:asrs6:v1' ||
    instrumentId === 'inst:pc_ptsd_5:v1' ||
    instrumentId === 'inst:comet_ansiedade_estado:v1'
  ) {
    return `Nesta escala padronizada de rastreamento, pontuações mais altas indicam maior frequência ou intensidade de sintomas no período avaliado (${dim.bandLabel || `${dim.score}/${dim.maxScore}`}). O resultado orienta acolhimento e conversa clínica, sem substituir diagnóstico presencial.`;
  }

  return `Esse marcador atingiu ${dim.score}/${dim.maxScore} (${pct}%), posicionando este aspecto em ${levelText} no momento atual e ajudando a ler como ele pesa nas suas escolhas e reações cotidianas.`;
}

/**
 * 1) Guia de Leitura do Gráfico & Escala (para Tab 01 Painel & Gráficos)
 */
export function getChartReadingGuide(
  result: BonusAssessmentResult,
  catalogEntry?: InstrumentCatalogEntry | null
): ChartReadingGuide {
  const ct: ChartType = result.chartType;
  const id = result.instrumentId;

  if (ct === 'oejts_bipolar' || ct === 'mbti40_profile') {
    return {
      title: 'Como Ler o Gráfico Tipológico & a Régua Bipolar',
      scaleDirection: 'Linha central em 50% = Equilíbrio entre polos · Pontas (70%–100%) = Preferência mais definida',
      keyLandmarks: [
        'Cada barra mostra a divisão percentual entre os dois estilos opostos do eixo (por exemplo, Introversão vs. Extroversão): a soma sempre fecha 100%.',
        'Valores entre 50% e 58% representam versatilidade situacional: você consegue usar os dois lados sem esforço extremo.',
        'O radar ao lado compara a força do polo vencedor em cada eixo com o círculo neutro de 50%: quanto mais aberto o polígono, mais nítidas são as preferências.',
      ],
      howToRead:
        'Nenhum lado é "melhor" ou "mais capaz" que o outro. Este gráfico revela apenas onde você gasta menos energia psicológica para agir naturalmente no dia a dia.',
    };
  }

  if (ct === 'via_ranking') {
    return {
      title: 'Como Ler as 6 Virtudes & o Ranking das 24 Forças',
      scaleDirection: 'Quanto maior a barra e mais perto de 1º lugar = Força mais espontânea e frequente no seu perfil',
      keyLandmarks: [
        'O primeiro painel resume as 6 Virtudes Universais pela média simples das forças que compõem cada virtude (escala 4–20 e 0–100%).',
        'As 5 primeiras colocações (1º a 5º lugar) são suas Forças Assinatura: talentos que trazem autenticidade e energia quando colocados em prática.',
        'As posições finais (20º a 24º) não indicam defeitos ou fraquezas clínicas, apenas recursos menos acionados automaticamente hoje.',
      ],
      howToRead:
        'Use o gráfico para enxergar onde está seu "motor natural" de virtudes e como combinar suas forças do topo para apoiar projetos que pedem as forças intermediárias.',
    };
  }

  if (id === 'inst:whoqol_bref:v1' || id === 'inst:who5:v1' || ct === 'scale_gauge') {
    return {
      title: 'Como Ler a Escala de Pontuação Positiva',
      scaleDirection: 'Quanto MAIOR a barra/pontuação = Maior bem-estar, qualidade de vida ou recurso preservado',
      keyLandmarks: [
        id === 'inst:whoqol_bref:v1'
          ? 'No WHOQOL-BREF, todos os 4 domínios (Físico, Psicológico, Social e Ambiente) estão convertidos na régua oficial da OMS de 0 a 100 pontos.'
          : id === 'inst:who5:v1'
          ? 'No WHO-5, a régua vai de 0 a 100: pontuações acima de 50 indicam bem-estar preservado; ≤ 50 sinalizam queda de vitalidade que merece atenção.'
          : 'A régua mostra exatamente em qual faixa de referência sua soma total se posiciona dentro da amplitude mínima e máxima da escala.',
        'Compare sempre os pilares entre si para perceber qual área sustenta seu equilíbrio e qual pede reforço prático.',
      ],
      howToRead:
        'Aqui, barras mais cheias significam proteção e conforto. Barras visivelmente menores que as demais apontam onde vale concentrar cuidado na rotina.',
    };
  }

  if (id === 'inst:cbi:v1') {
    return {
      title: 'Como Ler os Índices de Burnout (CBI)',
      scaleDirection: 'Quanto MAIOR a pontuação (0–100) = Maior sinal de desgaste · Corte de atenção clínica: ≥ 50 pontos',
      keyLandmarks: [
        'As três barras separam o cansaço em fontes distintas: Pessoal (energia geral), Trabalho (sobrecarga ocupacional) e Relação com Pessoas/Clientes.',
        'Pontuações abaixo de 50 indicam desgaste baixo/gerenciável; de 50 a 74 sinalizam burnout moderado; de 75 a 99 apontam desgaste alto.',
      ],
      howToRead:
        'Observe qual barra ultrapassou ou chegou perto de 50 pontos: isso mostra se a raiz da exaustão está na carga geral de vida, nas tarefas do trabalho ou no desgaste interpessoal.',
    };
  }

  if (
    ct === 'severity_bar' ||
    ct === 'dass_subscales' ||
    ct === 'pcl5_clusters' ||
    ct === 'phq4_dual' ||
    ct === 'count_threshold'
  ) {
    return {
      title: 'Como Ler o Painel de Rastreamento Clínico',
      scaleDirection: 'Quanto MAIOR a barra/contagem = Maior carga de sintomas recentes (menor é mais preservado)',
      keyLandmarks: [
        ct === 'phq4_dual'
          ? 'O quadrante 2×2 cruza Ansiedade (GAD-2, horizontal) e Depressão (PHQ-2, vertical); linhas tracejadas em 3 pontos marcam o corte oficial de atenção.'
          : ct === 'dass_subscales'
          ? 'Na DASS-21, cada subescala já vem multiplicada por 2 (0–42) para comparar diretamente Depressão, Ansiedade e Estresse pelas faixas oficiais.'
          : ct === 'count_threshold'
          ? 'Este gráfico conta quantos critérios críticos atingiram o ponto de corte oficial da escala (ASRS-6 ≥ 4/6; PC-PTSD-5 ≥ 3/5).'
          : 'As cores das faixas seguem critérios científicos de gravidade (verde = baixo/mínimo; âmbar = leve/moderado; vermelho = atenção clínica prioritária).',
        'Instrumentos de rastreamento medem frequência e intensidade na janela temporal informada — não fecham diagnóstico médico ou psicológico isoladamente.',
      ],
      howToRead:
        'Foque primeiro em identificar se alguma barra atingiu a zona âmbar ou vermelha da tabela abaixo. Resultados em zona verde mostram baixa carga sintomática no período.',
    };
  }

  if (ct === 'cope_clusters') {
    return {
      title: 'Como Ler os 3 Estilos de Enfrentamento (Brief COPE)',
      scaleDirection: 'Barras mostram quanto você aciona cada família de estratégia quando enfrenta estresse',
      keyLandmarks: [
        'Foco no Problema (agir, planejar, pedir conselho prático) e Emoção & Suporte (acolhimento, aceitação, humor) costumam ser estratégias adaptativas.',
        'Esquiva & Desgaste reúne distração, negação, desistência ou autocrítica dura — aqui, percentuais menores são mais saudáveis.',
      ],
      howToRead:
        'O ideal psicológico não é zerar uma emoção difícil, e sim ter Foco no Problema e Regulação Emocional bem acima das táticas de Esquiva.',
    };
  }

  if (ct === 'locus_triad') {
    return {
      title: 'Como Ler a Tríade do Lócus de Controle',
      scaleDirection: 'Cada eixo (8–40 pts) é independente: mostra quanto peso você dá à própria ação, a terceiros ou ao acaso',
      keyLandmarks: [
        'Internalidade alta reflete sensação de protagonismo e responsabilidade direta pelos próprios resultados.',
        'Outros Poderosos e Acaso medem quanto você sente que autoridades ou a sorte decidem seu caminho.',
      ],
      howToRead:
        'Equilíbrio saudável combina Internalidade consistente (para agir no que depende de você) com leitura realista do que pertence ao contexto externo.',
    };
  }

  return {
    title: 'Como Ler os Gráficos & Barras de Resultado',
    scaleDirection: `Cada barra compara seu escore dentro da amplitude oficial de ${catalogEntry?.code || result.instrumentCode} (0% a 100%)`,
    keyLandmarks: [
      'As porcentagens mostram a intensidade relativa com que cada dimensão apareceu nas suas respostas.',
      'Barras próximas entre si indicam equilíbrio entre os eixos; diferenças grandes revelam traços mais acentuados e polos que funcionam como contrapeso.',
    ],
    howToRead:
      'Leia primeiro o eixo de barra mais alta (seu padrão mais frequente) e em seguida o mais baixo, entendendo como os dois se equilibram no dia a dia.',
  };
}

/**
 * 2) Substitui a lista bruta Q&A ("Itens de Maior Peso nas Suas Respostas")
 *    por um parágrafo narrativo claro sintetizando como essas respostas funcionam na vida diária.
 */
export function synthesizeWeightedResponsesParagraph(
  result: BonusAssessmentResult
): string {
  const hi = result.report.highlightedItems ?? [];
  const dims = result.dimensions ?? [];
  const topDims = [...dims].sort((a, b) => b.percentage - a.percentage);
  const id = result.instrumentId;

  // Clinical / negative-symptom instruments
  const isClinicalLoad =
    result.library === 'professional' &&
    id !== 'inst:whoqol_bref:v1';

  if (id === 'inst:whoqol_bref:v1') {
    const high = topDims[0];
    const low = topDims[topDims.length - 1];
    return `Ao analisar o conjunto das suas respostas mais expressivas no WHOQOL-BREF, percebe-se que o seu cotidiano atual encontra maior sustentação em ${
      high?.shortName || 'suas rotinas preservadas'
    } (${high?.score ?? 0}/100), garantindo fôlego e base prática na semana. Por outro lado, as respostas com maior peso de cuidado concentraram-se em ${
      low?.shortName || 'áreas de menor nota'
    } (${low?.score ?? 0}/100), mostrando na prática qual esfera do dia a dia (energia física, calma emocional, convívio ou ambiente) está cobrando atenção imediata para elevar sua qualidade de vida.`;
  }

  if (id === 'inst:who5:v1') {
    const score = result.overallScore ?? 0;
    return score >= 51
      ? `Suas marcações mais altas nas últimas duas semanas apontam que momentos de calma, disposição ao acordar e interesse pelas tarefas cotidianas apareceram com frequência na sua rotina. Isso se traduz na prática em fôlego estável para cumprir compromissos e aproveitar descansos sem sensação constante de esgotamento.`
      : `As respostas de maior peso neste retrato das últimas duas semanas revelam redução na sensação de vigor ao acordar, menos momentos de relaxamento pleno ou menor entusiasmo pelas atividades diárias. No dia a dia, esse padrão costuma aparecer como sensação de cansaço que não passa fácil mesmo após descansar, merecendo revisão carinhosa de sono, ritmo e apoio profissional.`;
  }

  if (id === 'inst:oejts12:v1' || id === 'inst:mbti40:v1') {
    const clearDims = dims.filter((d) => d.extra?.clarity === 'Clara');
    const axisDescriptions = (clearDims.length > 0 ? clearDims : dims.slice(0, 2)).map((d) => {
      const rightWin = (d.extra?.rightPct ?? 50) > 50;
      const pole = rightWin ? d.extra?.rightPole : d.extra?.leftPole;
      return pole ? pole.toLowerCase() : d.shortName;
    });
    return `Observando as afirmações em que você respondeu com maior convicção e distância do ponto neutro, fica visível uma inclinação consistente por ${axisDescriptions.join(
      ' e '
    )}. Na vida prática, isso significa que essas escolhas acontecem no "piloto automático" com mínimo gasto de energia — guiando como você organiza sua mesa ou agenda, conversa com outras pessoas e toma decisões sob pressão, enquanto os eixos mais próximos de 50% funcionam como zonas flexíveis de adaptação.`;
  }

  if (id === 'inst:ipip_via_r:v1') {
    const top3 = dims.slice(0, 3).map((d) => d.shortName);
    return `As respostas em que você marcou concordância máxima convergiram de forma clara para ${top3.join(
      ', '
    )}. Na rotina diária, isso mostra que você naturalmente resolve problemas, constrói relacionamentos e busca satisfação apoiando-se nessas forças de caráter: elas aparecem quando você entra em fluxo no trabalho, aconselha alguém próximo ou decide o que merece seu melhor esforço.`;
  }

  if (id === 'inst:brief_cope:v1') {
    const prob = dims.find((d) => d.dimensionId === 'cope-problema');
    const emo = dims.find((d) => d.dimensionId === 'cope-emocao');
    const evi = dims.find((d) => d.dimensionId === 'cope-evitacao');
    return `Reunindo as estratégias em que você assinalou uso frequente sob estresse, seu comportamento prático diante de contratempos combina ${
      (prob?.percentage ?? 0) >= (emo?.percentage ?? 0)
        ? `ação direta e planejamento para resolver a causa (${prob?.percentage ?? 0}%)`
        : `acolhimento emocional, aceitação e troca com pessoas de confiança (${emo?.percentage ?? 0}%)`
    }, mantendo o uso de esquiva ou autocrítica dura em ${evi?.percentage ?? 0}%. No dia a dia, esse conjunto determina se uma crise recente vira plano concreto de ajuste ou se tende a gerar adiamento e desgaste silencioso.`;
  }

  if (isClinicalLoad) {
    const notesText = hi
      .map((item) => item.note)
      .filter(Boolean)
      .slice(0, 2)
      .join('; ');
    const highItems = hi.filter((item) => item.value > 0);
    if (highItems.length === 0) {
      return `No conjunto das suas respostas, nenhum item crítico recebeu pontuação elevada no período avaliado. Na prática cotidiana, isso reflete preservação funcional do sono, da atenção e da estabilidade emocional recente, sem focos agudos de sofrimento concentrados em sintomas específicos.`;
    }
    const topFocus = highItems
      .slice(0, 2)
      .map((i) => `"${i.questionText.replace(/[.?]+$/, '').toLowerCase()}"`)
      .join(' e ');
    return `Olhando para as respostas que mais puxaram a pontuação deste rastreamento, o peso prático do período apareceu especialmente em sinais ligados a ${topFocus}${
      notesText ? ` (${notesText})` : ''
    }. Traduzindo para a rotina diária, é justamente nesses momentos — ritmo de sono, nível de cansaço, preocupação ou disposição para tarefas simples — que o desgaste tem se manifestado primeiro e onde ajustes concretos e conversa clínica trazem alívio mais rápido.`;
  }

  // Self-knowledge general fallback
  if (topDims.length >= 2) {
    const lead = topDims[0];
    const second = topDims[1];
    return `Sintetizando os itens em que você respondeu com maior intensidade, percebe-se um padrão cotidiano puxado principalmente por ${lead.name} (${lead.percentage}%) e apoiado por ${second.name} (${second.percentage}%). Na vida prática, essas escolhas aparecem na forma como você reage a imprevistos, organiza suas prioridades na semana e dosifica energia entre agir rápido, refletir ou preservar o próprio equilíbrio.`;
  }

  if (hi.length > 0) {
    return `As respostas de maior peso neste questionário apontam diretamente para como você percebe hoje seu ritmo cotidiano, limites pessoais e segurança nas escolhas (${result.report.primaryMetricValue}). Em vez de um número isolado, esse conjunto reflete atitudes concretas que você repete diante de decisões, descansos e interações ao longo da semana.`;
  }

  return result.report.whatItMeans;
}

/**
 * 3) Enriquece "Principais Características Identificadas" com explicação leiga abaixo de cada item.
 */
export function enrichCharacteristics(
  result: BonusAssessmentResult
): EnrichedCharacteristicItem[] {
  const rawList = result.report.mainCharacteristics ?? [];
  const dims = result.dimensions ?? [];

  if (rawList.length === 0 && dims.length > 0) {
    return dims.map((d) => ({
      title: d.name,
      scoreLabel:
        d.extra?.leftPct !== undefined
          ? `${d.extra.leftPct}% / ${d.extra.rightPct}%`
          : `${d.score}/${d.maxScore} (${d.percentage}%)`,
      bandLabel: d.bandLabel,
      explanation: explainDimensionForLayperson(d, result.instrumentId),
    }));
  }

  return rawList.map((raw) => {
    const parsed = parseCharacteristicString(raw);
    const matchedDim = findMatchingDimension(parsed.title, dims);

    // VIA strengths special format: "1º · Curiosidade [Sabedoria] (19/20): Interesse ativo..."
    if (result.instrumentId === 'inst:ipip_via_r:v1' && parsed.inlineDesc) {
      return {
        title: parsed.title,
        scoreLabel: parsed.scoreLabel,
        bandLabel: parsed.bandLabel,
        explanation: `${parsed.inlineDesc} Por figurar entre os destaques do seu perfil VIA, essa força tende a gerar energia genuína quando aplicada no trabalho e nas relações.`,
      };
    }

    if (matchedDim) {
      const scoreText =
        parsed.scoreLabel ||
        (matchedDim.extra?.leftPct !== undefined
          ? `${matchedDim.extra.leftPct}% / ${matchedDim.extra.rightPct}%`
          : `${matchedDim.score}/${matchedDim.maxScore} (${matchedDim.percentage}%)`);
      const bandText = parsed.bandLabel || matchedDim.bandLabel;
      const baseExplanation = explainDimensionForLayperson(matchedDim, result.instrumentId);
      const extraNote =
        parsed.inlineDesc && !baseExplanation.toLowerCase().includes(parsed.inlineDesc.slice(0, 20).toLowerCase())
          ? `${parsed.inlineDesc} `
          : '';
      return {
        title: parsed.title,
        scoreLabel: scoreText,
        bandLabel: bandText,
        explanation: `${extraNote}${baseExplanation}`.trim(),
      };
    }

    // Fallback clean explanation when item is descriptive (like WHO-5, MBTI-40 lemma or Brief COPE sub-item)
    return {
      title: parsed.title,
      scoreLabel: parsed.scoreLabel,
      bandLabel: parsed.bandLabel,
      explanation:
        parsed.inlineDesc ||
        `Indica um marcador real identificado nas suas respostas de ${result.instrumentCode}, ajudando a traduzir como essa tendência influencia suas reações, decisões e nível de conforto no dia a dia.`,
    };
  });
}

/**
 * 4) Enriquece "Pontos Fortes" e "Pontos de Atenção" com explicação prática abaixo de cada item.
 */
export function enrichStrengthsAndAttention(
  items: string[],
  kind: 'strength' | 'attention',
  result: BonusAssessmentResult
): EnrichedBulletItem[] {
  return items.map((raw) => {
    const clean = raw.trim();
    const colonIdx = clean.indexOf(':');
    if (colonIdx > 3 && colonIdx < 70) {
      const title = clean.slice(0, colonIdx).trim();
      const body = clean.slice(colonIdx + 1).trim();
      const addon =
        kind === 'strength'
          ? 'Na prática, este é um recurso confiável que você pode acionar conscientemente em momentos de decisão e colaboração.'
          : 'Vale observar esse sinal com leveza no cotidiano para agir cedo e evitar desgaste acumulado.';
      return {
        title,
        explanation: body.length > 85 ? body : `${body} ${addon}`,
      };
    }

    // Single sentence without colon -> synthesize clean short headline + layperson practical explanation
    const words = clean.replace(/[.;]+$/, '').split(/\s+/);
    const shortTitle =
      words.length <= 7 ? words.join(' ') : `${words.slice(0, 6).join(' ')}...`;

    if (kind === 'strength') {
      return {
        title: shortTitle,
        explanation: `${clean} Em outras palavras, no dia a dia de ${result.instrumentCode}, essa qualidade funciona como ponto de apoio natural que facilita suas entregas, escolhas e estabilidade.`,
      };
    }

    return {
      title: shortTitle,
      explanation: `${clean} Na prática cotidiana, cuidar desse ponto ajuda a prevenir sobrecarga, ruídos de comunicação ou decisões no automático.`,
    };
  });
}

/**
 * 5) Enriquece "Caminhos de Desenvolvimento & Conduta" com explicação + ação prática concreta.
 */
export function enrichDevelopmentSteps(
  items: string[],
  result: BonusAssessmentResult
): EnrichedDevelopmentStep[] {
  const isClinical = result.library === 'professional' && result.instrumentId !== 'inst:whoqol_bref:v1';

  return items.map((raw, idx) => {
    const clean = raw.trim();
    const colonIdx = clean.indexOf(':');

    if (colonIdx > 3 && colonIdx < 75) {
      const title = clean.slice(0, colonIdx).trim();
      const body = clean.slice(colonIdx + 1).trim();
      return {
        title,
        explanation: body,
        practicalAction: isClinical
          ? 'Leve este ponto estruturado para acompanhamento profissional e observe sua evolução na próxima reavaliação.'
          : 'Escolha um dia específico desta semana para testar esse ajuste em uma situação real e anote o efeito percebido.',
      };
    }

    const defaultTitles = isClinical
      ? [
          'Conduta Técnica & Acompanhamento Clínico',
          'Aprofundamento & Monitoramento Longitudinal',
          'Cuidado Preventivo na Rotina',
        ]
      : [
          'Ajuste Prático para Esta Semana',
          'Equilíbrio Entre Pontos Fortes e Cuidado',
          'Integração na Rotina & Próximo Passo',
        ];

    const title = defaultTitles[idx] || `Diretriz Prática ${idx + 1}`;

    return {
      title,
      explanation: `${clean} Essa recomendação nasce diretamente da faixa em que você pontuou em ${result.instrumentCode}, respeitando os critérios da metodologia original.`,
      practicalAction: isClinical
        ? 'Aplicar dentro de entrevista clínica ou plano terapêutico contínuo, acompanhando redução de sintomas ou melhora funcional.'
        : 'Transforme esta orientação em um hábito simples e observável pelos próximos 7 dias antes de adicionar novas metas.',
    };
  });
}

/**
 * 6) Síntese Executiva em 1 parágrafo claro para o card superior de todos os 20+ módulos Bônus,
 * garantindo atualização retroativa inclusive para registros salvos previamente no localStorage.
 */
export function getEnrichedFinalSummary(result: BonusAssessmentResult): string {
  const dims = result.dimensions || [];
  const totalScore = result.overallScore ?? dims[0]?.score ?? 0;
  const bandLabel = result.overallLabel || dims[0]?.bandLabel || '';

  switch (result.instrumentId) {
    case 'inst:oejts12:v1': {
      const [ei, sn, tf, jp] = dims;
      const type = result.oejtsType || 'INTJ';
      const completeProf = getMbtiCompleteProfile(type);
      const prof = MBTI40_PROFILES[type];
      const ePct = ei?.extra?.rightPct ?? 50;
      const iPct = ei?.extra?.leftPct ?? 50;
      const nPct = sn?.extra?.rightPct ?? 50;
      const sPct = sn?.extra?.leftPct ?? 50;
      const tPct = tf?.extra?.rightPct ?? 50;
      const fPct = tf?.extra?.leftPct ?? 50;
      const pPct = jp?.extra?.rightPct ?? 50;
      const jPct = jp?.extra?.leftPct ?? 50;
      const isE = ePct > 50;
      const isN = nPct > 50;
      const isT = tPct > 50;
      const isP = pPct > 50;
      return `Seu resultado no OEJTS é ${type} · ${completeProf.archetypeTitle} (${isE ? `Extroversão ${ePct}%` : `Introversão ${iPct}%`}, ${isN ? `Intuição ${nPct}%` : `Sensação ${sPct}%`}, ${isT ? `Pensamento ${tPct}%` : `Sentimento ${fPct}%`} e ${isP ? `Percepção ${pPct}%` : `Julgamento ${jPct}%`}). ${prof ? `${prof.resumo} ` : ''}Na prática, você recarrega energia ${isE ? 'conversando e trocando com pessoas' : 'em momentos individuais de calma'}, capta informações focando em ${isN ? 'ideias amplas e possibilidades futuras' : 'fatos concretos e práticos'}, decide usando ${isT ? 'análise lógica e imparcialidade' : 'valores pessoais e impacto nas pessoas'} e conduz a rotina de modo ${isP ? 'flexível e adaptável' : 'planejado e organizado'}.`;
    }

    case 'inst:mbti40:v1': {
      const [ei, sn, tf, jp] = dims;
      const type = result.oejtsType || 'ENTP';
      const completeProf = getMbtiCompleteProfile(type);
      const prof = MBTI40_PROFILES[type];
      const ePct = ei?.extra?.rightPct ?? 50;
      const iPct = ei?.extra?.leftPct ?? 50;
      const nPct = sn?.extra?.rightPct ?? 50;
      const sPct = sn?.extra?.leftPct ?? 50;
      const tPct = tf?.extra?.rightPct ?? 50;
      const fPct = tf?.extra?.leftPct ?? 50;
      const pPct = jp?.extra?.rightPct ?? 50;
      const jPct = jp?.extra?.leftPct ?? 50;
      const isE = ePct > 50;
      const isN = nPct > 50;
      const isT = tPct > 50;
      const isP = pPct > 50;
      return `Seu resultado no MBTI-40 é ${type} · ${completeProf.archetypeTitle} (${isE ? `Extroversão ${ePct}%` : `Introversão ${iPct}%`}, ${isN ? `Intuição ${nPct}%` : `Sensação ${sPct}%`}, ${isT ? `Pensamento ${tPct}%` : `Sentimento ${fPct}%`} e ${isP ? `Percepção ${pPct}%` : `Julgamento ${jPct}%`}). ${prof ? `${prof.resumo} ` : ''}No dia a dia, você ganha energia ${isE ? `nas trocas externas (${ePct}% E)` : `em momentos reservados (${iPct}% I)`}, enxerga o mundo por ${isN ? `ideias e padrões futuros (${nPct}% N)` : `fatos práticos (${sPct}% S)`}, decide priorizando ${isT ? `lógica objetiva (${tPct}% T)` : `valores e pessoas (${fPct}% F)`} e organiza tarefas de forma ${isP ? `flexível (${pPct}% P)` : `estruturada (${jPct}% J)`}.`;
    }

    case 'inst:ipip_via_r:v1': {
      const top5 = dims.slice(0, 5);
      const bottom = dims[dims.length - 1];
      const virtues = result.viaVirtues || [];
      const sortedV = [...virtues].sort((a, b) => b.meanPercentage - a.meanPercentage);
      const domV = sortedV[0];
      const secV = sortedV[1];
      const lowV = sortedV[sortedV.length - 1];
      if (top5.length >= 2 && domV) {
        return `No IPIP-VIA-R, suas 5 Forças Assinatura são ${top5.map((d) => d.shortName).join(', ')}, guiadas pela virtude ${domV.name} (${domV.meanPercentage}%) e apoiadas por ${secV?.name || 'suas virtudes secundárias'}. Na prática, você enfrenta metas e decisões acionando naturalmente ${top5[0].shortName.toLowerCase()} e ${top5[1].shortName.toLowerCase()}, enquanto ${lowV?.name || 'outras virtudes'}${bottom ? ` e ${bottom.shortName}` : ''} aparecem menos e pedem intenção consciente quando buscar mais equilíbrio.`;
      }
      break;
    }

    case 'inst:ipip_bis_bas:v1': {
      const bis = dims.find((d) => d.dimensionId === 'bis-anxiety');
      const drive = dims.find((d) => d.dimensionId === 'bas-drive');
      const fun = dims.find((d) => d.dimensionId === 'bas-fun-seeking');
      if (bis && drive && fun) {
        const highBis = bis.percentage >= 60;
        const highAction = drive.percentage >= 60 || fun.percentage >= 60;
        return `Seu perfil neurotemperamental BIS/BAS é "${result.report.headlineResult}", com ${bis.percentage}% em Cautela/Inibição (BIS), ${drive.percentage}% em Impulso para Metas e ${fun.percentage}% em Busca por Novidade (BAS). Na prática, você ${highBis ? 'monitora riscos, erros e críticas com rigor antes de agir' : 'age sem travar por medo excessivo de errar'} e ${highAction ? 'acelera com determinação e entusiasmo diante de metas ou novidades' : 'mantém ritmo constante e tranquilo sem buscar estímulos intensos'}.`;
      }
      break;
    }

    case 'inst:who5:v1': {
      const isGood = totalScore >= 51;
      const isReduced = totalScore >= 29 && totalScore <= 50;
      return `Seu índice de bem-estar nas últimas duas semanas foi de ${totalScore} em 100 pontos (${isGood ? 'bem-estar preservado' : isReduced ? 'bem-estar reduzido' : 'bem-estar muito reduzido'}). ${isGood ? 'Isso mostra que seu humor, calma e energia ao acordar têm se mantido saudáveis recentemente.' : 'Isso indica cansaço recente ou queda de vitalidade que merece atenção ao sono, pausas e possível conversa com um profissional de saúde.'}`;
    }

    case 'inst:comet_impulso:v1': {
      const at = dims.find((d) => d.dimensionId === 'impulso-atencional');
      const mo = dims.find((d) => d.dimensionId === 'impulso-motora');
      const pl = dims.find((d) => d.dimensionId === 'impulso-planejamento');
      const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
      if (at && mo && pl && top) {
        return `No módulo Impulso & Planejamento, seu eixo mais ativo foi ${top.shortName} (${top.score}/32 · ${top.percentage}%), com Atenção em ${at.percentage}%, Impulso Motor em ${mo.percentage}% e Espontaneidade em ${pl.percentage}%. Na prática, você tende a ${mo.percentage >= 55 || pl.percentage >= 55 ? 'decidir rápido e ajustar o plano enquanto já está agindo' : 'pausar, estruturar etapas e pensar nas consequências antes de assumir compromissos'}.`;
      }
      break;
    }

    case 'inst:comet_sensibilidade:v1': {
      const sob = dims.find((d) => d.dimensionId === 'sens-sobrecarga');
      const sut = dims.find((d) => d.dimensionId === 'sens-sutilezas');
      const lim = dims.find((d) => d.dimensionId === 'sens-limiar');
      const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
      if (sob && sut && lim && top) {
        return `No módulo Sensibilidade Neurosensorial, sua maior pontuação ficou em ${top.shortName} (${top.score}/40 · ${top.percentage}%), somando ${sut.percentage}% em Sutilezas, ${sob.percentage}% em Sobrecarga e ${lim.percentage}% em Limiar Físico. Na prática, seu sistema nervoso ${sut.percentage >= 55 ? 'capta detalhes finos, clima emocional e nuances com facilidade' : 'mantém filtro objetivo sem absorver tanto o ambiente'}, ${sob.percentage >= 60 ? 'cansando-se rápido em agendas cheias, barulho ou pressa' : 'atravessando ambientes agitados com boa estabilidade'}.`;
      }
      break;
    }

    case 'inst:comet_autoestima:v1':
      return `Na escala de Autoestima Global, você somou ${totalScore} de 30 pontos (${bandLabel}). Na prática, ${totalScore >= 25 ? 'você sustenta confiança firme em si mesmo, reconhece suas capacidades e lida com erros pontuais sem se diminuir' : totalScore >= 15 ? 'você mantém respeito próprio equilibrado na rotina, com margem saudável para fortalecer segurança sob cobrança' : 'há tendência a autocrítica dura e dúvida frequente sobre o próprio valor diante de falhas ou comparações'}.`;

    case 'inst:comet_satisfacao_vida:v1':
      return `Sua Satisfação Global com a Vida marcou ${totalScore} de 35 pontos (${bandLabel}). Na prática, ${totalScore >= 26 ? 'suas rotinas, vínculos e conquistas atuais conversam bem com o que você deseja viver hoje' : totalScore >= 20 ? 'há áreas importantes funcionando bem, mas convivendo com incômodos específicos que pedem ajuste na rotina' : 'existe insatisfação perceptível com a fase atual, sinalizando necessidade prática de rever prioridades, trabalho ou descanso'}.`;

    case 'inst:comet_conexao_social:v1':
      return `Seu índice de Conexão Social ficou em ${totalScore} de 56 pontos (${bandLabel}). Na prática, ${totalScore >= 41 ? 'você conta com vínculos confiáveis, sente pertencimento real e tem com quem dividir preocupações' : totalScore >= 28 ? 'você mantém convivência funcional no dia a dia, mas com algumas lacunas de intimidade e apoio mais profundo' : 'prevalece sensação de distância emocional ou falta de apoio próximo, mesmo quando há contatos cotidianos'}.`;

    case 'inst:comet_relacao_afetiva:v1':
      return `Na leitura da Relação Afetiva, sua pontuação foi ${totalScore} de 50 (${bandLabel}). Na prática, ${totalScore >= 36 ? 'você percebe o vínculo próximo como seguro, recíproco e aberto para resolver diferenças com diálogo' : totalScore >= 25 ? 'a relação mantém base funcional, porém com pontos de comunicação ou distância que merecem conversa clara' : 'há desgaste ou tensão afetiva relevante no momento atual, pedindo escuta protegida ou apoio especializado'}.`;

    case 'inst:comet_engajamento_analitico:v1':
      return `Seu Engajamento Analítico marcou ${totalScore} de 90 pontos (${bandLabel}). Na prática, ${totalScore >= 67 ? 'você gosta de investigar causas na raiz, comparar argumentos e resolver problemas complexos com profundidade' : totalScore >= 45 ? 'você alterna com equilíbrio análise lógica quando o tema exige e objetividade prática no restante' : 'você prefere soluções diretas e aplicação imediata sem se prender a análises longas ou abstratas'}.`;

    case 'inst:comet_resiliencia:v1': {
      const rec = dims.find((d) => d.dimensionId === 'res-recuperacao');
      const pre = dims.find((d) => d.dimensionId === 'res-pressao');
      const ada = dims.find((d) => d.dimensionId === 'res-adaptacao');
      const sorted = [...dims].sort((a, b) => b.percentage - a.percentage);
      const top = sorted[0];
      const low = sorted[sorted.length - 1];
      if (rec && pre && ada && top && low) {
        return `Na escala de Resiliência, seu ponto mais forte é ${top.shortName} (${top.score}/25 · ${top.bandLabel}) e o mais sensível é ${low.shortName} (${low.score}/25), com ${rec.score}/25 em Recuperação, ${pre.score}/25 em Estabilidade sob Pressão e ${ada.score}/25 em Adaptação. Na prática, diante de contratempos você apoia-se em ${top.shortName.toLowerCase()} para seguir em frente, sentindo maior desgaste justamente quando a exigência recai sobre ${low.shortName.toLowerCase()}.`;
      }
      break;
    }

    case 'inst:comet_proposito:v1': {
      const dir = dims.find((d) => d.dimensionId === 'prop-direcao');
      const val = dims.find((d) => d.dimensionId === 'prop-valores');
      const sig = dims.find((d) => d.dimensionId === 'prop-significado');
      const sorted = [...dims].sort((a, b) => b.percentage - a.percentage);
      const top = sorted[0];
      const low = sorted[sorted.length - 1];
      if (dir && val && sig && top && low) {
        return `No módulo de Propósito, seu pilar mais firme foi ${top.shortName} (${top.score}/25 · ${top.bandLabel}), com ${dir.score}/25 em Direção, ${val.score}/25 em Coerência de Valores e ${sig.score}/25 em Significado. Na prática, ${val.score >= 19 && dir.score >= 19 ? 'você sabe o que prioriza e usa seus valores como filtro claro na agenda' : `há base em ${top.shortName.toLowerCase()}, mas vale realinhar rotinas em ${low.shortName.toLowerCase()} (${low.score}/25) para reduzir atividades sem sentido`}.`;
      }
      break;
    }

    case 'inst:dons_espirituais:v1': {
      const maxScore = Math.max(...dims.map((d) => d.score), 0);
      const tops = dims.filter((d) => d.score === maxScore);
      const topNames = tops.map((t) => `${t.shortName} (${t.score}/15)`).join(', ');
      return `Nos Dons Espirituais, a maior identificação atual apareceu em: ${topNames}. Todos os 20 dons são avaliados individualmente (0–15 pontos), sem soma geral de espiritualidade e preservando todos os empates.`;
    }

    case 'inst:ipip_locus:v1': {
      const intD = dims.find((d) => d.dimensionId === 'locus-interno');
      const outD = dims.find((d) => d.dimensionId === 'locus-outros');
      const acaD = dims.find((d) => d.dimensionId === 'locus-acaso');
      const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
      if (intD && outD && acaD && top) {
        return `No Lócus de Controle Multidimensional, predominou ${top.shortName} (${top.score}/40), com ${intD.score}/40 em Internalidade, ${outD.score}/40 em Outros Poderosos e ${acaD.score}/40 em Acaso. Na prática, ${intD.score >= outD.score && intD.score >= acaD.score ? 'você acredita que suas decisões e esforço moldam a maior parte dos resultados e toma a dianteira para resolver problemas' : 'você percebe forte influência de chefias, contexto ou sorte nos resultados, podendo hesitar antes de agir por conta própria'}.`;
      }
      break;
    }

    case 'inst:brief_cope:v1': {
      const prob = dims.find((d) => d.dimensionId === 'cope-problema');
      const emo = dims.find((d) => d.dimensionId === 'cope-emocao');
      const evi = dims.find((d) => d.dimensionId === 'cope-evitacao');
      const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
      if (prob && emo && evi && top) {
        return `No Brief COPE, seu estilo predominante de enfrentamento foi ${top.shortName} (${top.percentage}%), somando ${prob.percentage}% em Foco no Problema, ${emo.percentage}% em Emoção & Suporte e ${evi.percentage}% em Esquiva. Na prática, sob estresse você tende primeiro a ${top.dimensionId === 'cope-problema' ? 'montar um plano e agir diretamente sobre a causa do problema' : top.dimensionId === 'cope-emocao' ? 'buscar acolhimento, conversar, aceitar o contexto ou usar fé/humor para se regular' : 'se distrair, adiar o confronto ou recorrer à autocrítica dura'}, definindo o quanto você resolve rápido ou acumula desgaste.`;
      }
      break;
    }

    case 'inst:k6:v1':
      return `Sua pontuação na K6 foi ${totalScore} de 24 (${bandLabel}) nos últimos 30 dias. ${totalScore >= 13 ? 'Igual ou acima de 13 indica sofrimento emocional grave no último mês, recomendando fortemente avaliação psicológica ou médica.' : totalScore >= 5 ? 'Entre 5 e 12 pontos aponta desgaste emocional moderado no último mês, valendo observar cansaço, sono e buscar conversa clínica preventiva.' : 'Entre 0 e 4 pontos indica baixo nível de estresse emocional e boa estabilidade nos últimos 30 dias.'}`;

    case 'inst:whoqol_bref:v1': {
      const main4 = dims.filter((d) => d.dimensionId !== 'whoqol-geral');
      if (main4.length > 0) {
        const sortedW = [...main4].sort((a, b) => a.score - b.score);
        const lowW = sortedW[0];
        const highW = sortedW[sortedW.length - 1];
        return `Sua média nos 4 domínios principais do WHOQOL-BREF foi ${totalScore}/100 nas últimas duas semanas, com maior satisfação em ${highW.shortName} (${highW.score}/100) e menor pontuação em ${lowW.shortName} (${lowW.score}/100). Na prática, isso indica onde sua saúde, bem-estar emocional, vínculos e rotina material dão suporte ou pedem reforço prioritário.`;
      }
      break;
    }

    default:
      break;
  }

  return result.report.finalSummary;
}

