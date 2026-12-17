import { StyleDiagnosis, DimensionId } from './assessmentData';

export interface EarnedSecurityPillar {
  id: string;
  code: string;
  title: string;
  theoryRef: string;
  description: string;
  practiceCue: string;
}

export interface DimensionMicroHabit {
  dimensionId: DimensionId | 'REPAIR';
  title: string;
  subtitle: string;
  microHabit: string;
  whyItWorks: string;
}

export interface PartnerDynamicGuide {
  partnerStyleId: StyleDiagnosis['id'];
  partnerName: string;
  axisTag: string;
  commonFriction: string;
  secureResponse: string;
}

export const EARNED_SECURITY_PILLARS: EarnedSecurityPillar[] = [
  {
    id: 'self_model',
    code: '01',
    title: 'Modelo Positivo de Si (Autovalor Estável)',
    theoryRef: 'Bartholomew & Horowitz · Eixo de Ansiedade',
    description:
      'Envolve separar o valor pessoal de frustrações momentâneas ou silêncios do outro. Em vez de interpretar demoras ou discordâncias como prova de rejeição, a mente mantém estabilidade sobre quem você é.',
    practiceCue:
      'Quando bater insegurança, diferencie o fato observável ("houve atraso na resposta") da narrativa de abandono.',
  },
  {
    id: 'other_model',
    code: '02',
    title: 'Modelo Positivo do Outro (Confiança Realista)',
    theoryRef: 'Bartholomew & Horowitz · Eixo de Evasão',
    description:
      'Significa reconhecer que depender emocionalmente em doses saudáveis não ameaça sua autonomia. Permite pedir apoio e acolher limitações humanas sem fechar muralhas defensivas.',
    practiceCue:
      'Pratique pedir ajuda específica em tarefas pequenas em vez de carregar toda a sobrecarga em silêncio.',
  },
  {
    id: 'coregulation',
    code: '03',
    title: 'Corregulação & Fronteiras Claras',
    theoryRef: 'Collins & Read · Base Segura',
    description:
      'Capacidade de acolher emoções intensas em si e no vínculo mantendo limites respeitosos: ouvir sem absorver toda a culpa pelo humor alheio e expressar necessidades sem cobranças indiretas.',
    practiceCue:
      'Comunique pedidos usando a primeira pessoa ("eu sinto / eu preciso de") antes que o incômodo acumule.',
  },
  {
    id: 'repair',
    code: '04',
    title: 'Reparação Ativa Após Conflitos',
    theoryRef: 'Roisman et al. · Segurança Adquirida',
    description:
      'Vínculos seguros não são livres de desacordos; sua força está na velocidade e honestidade com que as partes voltam a conversar para restaurar confiança sem punição silenciosa ou ruptura impulsiva.',
    practiceCue:
      'Após um atrito, faça uma pausa para desacelerar o corpo e retome o diálogo focando em entendimento mútuo.',
  },
];

export function buildDimensionMicroHabits(
  medias: Record<DimensionId, number>
): DimensionMicroHabit[] {
  const lowDepend = medias.DEPEND < 3.4;
  const highAnxiety = medias.ANXIETY > 2.6;
  const lowClose = medias.CLOSE < 3.4;

  return [
    {
      dimensionId: 'DEPEND',
      title: 'Confiança no Suporte (DEPEND)',
      subtitle: lowDepend
        ? `Sua média (${medias.DEPEND.toFixed(2)}) pede treino de confiança gradual`
        : `Sua média (${medias.DEPEND.toFixed(2)}) indica boa base de apoio`,
      microHabit: lowDepend
        ? 'Escolha uma pessoa confiável por semana para compartilhar uma dificuldade real e aceitar auxílio prático.'
        : 'Continue mantendo trocas recíprocas claras, combinando expectativas de apoio de forma direta.',
      whyItWorks:
        'Comprova na experiência cotidiana que pedir e receber suporte fortalece o vínculo sem gerar fraqueza.',
    },
    {
      dimensionId: 'ANXIETY',
      title: 'Regulação da Ansiedade (ANXIETY)',
      subtitle: highAnxiety
        ? `Sua média (${medias.ANXIETY.toFixed(2)}) sinaliza alerta relacional elevado`
        : `Sua média (${medias.ANXIETY.toFixed(2)}) mostra calma frente a distâncias`,
      microHabit: highAnxiety
        ? 'Aplique a regra dos 15 minutos antes de responder sob tensão: respire fundo e nomeie o medo sem agir no protesto.'
        : 'Preserve a escuta serena quando o outro estiver em dias instáveis, validando o sentimento sem perder seu eixo.',
      whyItWorks:
        'Diminui a hipervigilância do sistema de apego e evita ciclos de cobrança ou ruminação sobre rejeição.',
    },
    {
      dimensionId: 'CLOSE',
      title: 'Conforto com Intimidade (CLOSE)',
      subtitle: lowClose
        ? `Sua média (${medias.CLOSE.toFixed(2)}) mostra cautela com proximidade`
        : `Sua média (${medias.CLOSE.toFixed(2)}) indica abertura saudável ao afeto`,
      microHabit: lowClose
        ? 'Expresse um sentimento autêntico por dia ("fiquei chateado" ou "gostei disso") sem recuar para a frieza técnica.'
        : 'Sustente conversas profundas preservando também seus espaços individuais de descanso e hobbies.',
      whyItWorks:
        'Ensina ao sistema emocional que intimidade genuína convive perfeitamente com autonomia pessoal.',
    },
    {
      dimensionId: 'REPAIR',
      title: 'Higiene de Limites & Espaço Seguro',
      subtitle: 'Equilíbrio entre proximidade e autonomia individual',
      microHabit:
        'Quando precisar de recolhimento, avise o motivo e o horário de retorno ao diálogo em vez de desaparecer em silêncio.',
      whyItWorks:
        'Preserva sua privacidade ao mesmo tempo em que oferece previsibilidade e segurança emocional para quem convive com você.',
    },
  ];
}

export function getPartnerDynamicsForStyle(
  userStyleId: StyleDiagnosis['id']
): PartnerDynamicGuide[] {
  const isUserAnxious = userStyleId === 'ansioso';
  const isUserAvoidant = userStyleId === 'evitativo';
  const isUserDisorganized = userStyleId === 'desorganizado';

  return [
    {
      partnerStyleId: 'seguro',
      partnerName: 'Com Perfil Seguro (Autônomo)',
      axisTag: 'Baixa Evasão · Baixa Ansiedade',
      commonFriction:
        userStyleId === 'seguro'
          ? 'Baixo atrito crônico; exige apenas cuidado para não cair na rotina e deixar combinados tácitos sem revisão.'
          : isUserAnxious
          ? 'A calma natural do outro pode parecer desinteresse quando você busca garantias constantes de afeto.'
          : isUserAvoidant
          ? 'A transparência e abertura emocional do outro podem despertar sensação inicial de exposição excessiva.'
          : 'A estabilidade e consistência do outro podem inicialmente causar estranhamento ou medo de que algo dê errado.',
      secureResponse:
        'Use a previsibilidade dessa relação como laboratório seguro: fale com clareza sobre o que sente e observe que conflitos não significam ruptura.',
    },
    {
      partnerStyleId: 'ansioso',
      partnerName: 'Com Perfil Ansioso (Preocupado)',
      axisTag: 'Baixa Evasão · Alta Ansiedade',
      commonFriction:
        isUserAvoidant
          ? 'Ciclo clássico perseguidor-distanciador: quanto mais o outro cobra proximidade, mais você tende a recuar em silêncio.'
          : isUserAnxious
          ? 'Escalada mútua de insegurança: ambos buscam validação imediata e amplificam qualquer sinal de oscilação.'
          : 'Pedidos frequentes de confirmação e sensibilidade elevada a demoras ou mudanças sutis de humor.',
      secureResponse:
        'Ofereça clareza sobre horários e limites sem assumir culpa pelo desconforto alheio ("estou disponível às 19h para conversarmos com calma").',
    },
    {
      partnerStyleId: 'evitativo',
      partnerName: 'Com Perfil Evitativo (Desconectado)',
      axisTag: 'Alta Evasão · Baixa Ansiedade',
      commonFriction:
        isUserAnxious
          ? 'O recuo do outro diante de conversas emocionais dispara seu alarme de abandono e leva a insistência.'
          : isUserAvoidant
          ? 'Distância confortável na superfície, porém com risco de isolamento paralelo e pouca intimidade real.'
          : 'A tendência do outro a racionalizar ou se fechar pode ativar frustração por falta de resposta afetiva.',
      secureResponse:
        'Respeite pausas curtas acordadas sem perseguir nem se calar; convide ao diálogo em doses graduais e com foco prático.',
    },
    {
      partnerStyleId: 'desorganizado',
      partnerName: 'Com Perfil Desorganizado (Medroso)',
      axisTag: 'Alta Evasão · Alta Ansiedade',
      commonFriction:
        'Oscilação rápida entre busca intensa de vínculo e afastamento súbito por receio de ferida ou perda de controle.',
      secureResponse:
        'Mantenha consistência firme entre palavras e atitudes, evitando jogos de ciúme, reações explosivas ou rupturas precipitadas.',
    },
  ];
}
