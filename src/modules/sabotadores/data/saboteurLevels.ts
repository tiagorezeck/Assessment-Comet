import { Saboteur } from './saboteurs';

export type TierKey = 'dormant' | 'low' | 'moderate' | 'high' | 'critical';

export interface SaboteurTier {
  key: TierKey;
  label: string;
  shortLabel: string;
  minPct: number;
  maxPct: number;
  barColor: string;
  badgeBg: string;
  badgeTextCol: string;
  borderColor: string;
  summary: string;
}

export const TIERS: SaboteurTier[] = [
  {
    key: 'dormant',
    label: 'Inofensivo / Dormente',
    shortLabel: 'Dormente',
    minPct: 0,
    maxPct: 49,
    barColor: 'bg-stone-300',
    badgeBg: 'bg-stone-100',
    badgeTextCol: 'text-stone-600',
    borderColor: 'border-stone-200',
    summary: 'Raramente se manifesta; não exerce controle perceptível sobre você.'
  },
  {
    key: 'low',
    label: 'Baixa Influência',
    shortLabel: 'Influência Leve',
    minPct: 50,
    maxPct: 59,
    barColor: 'bg-sky-400',
    badgeBg: 'bg-sky-50',
    badgeTextCol: 'text-sky-800',
    borderColor: 'border-sky-200',
    summary: 'Surge de forma pontual em situações atípicas; fácil de gerenciar.'
  },
  {
    key: 'moderate',
    label: 'Influência Moderada',
    shortLabel: 'Atenção Moderada',
    minPct: 60,
    maxPct: 69,
    barColor: 'bg-amber-500',
    badgeBg: 'bg-amber-50',
    badgeTextCol: 'text-amber-800',
    borderColor: 'border-amber-200',
    summary: 'Padrão intermediário perceptível; gera atritos em dias de maior estresse.'
  },
  {
    key: 'high',
    label: 'Forte Influência',
    shortLabel: 'Ativo / Elevado',
    minPct: 70,
    maxPct: 84,
    barColor: 'bg-orange-500',
    badgeBg: 'bg-orange-50',
    badgeTextCol: 'text-orange-900',
    borderColor: 'border-orange-200',
    summary: 'Atua com frequência relevante; interfere diretamente na produtividade e relações.'
  },
  {
    key: 'critical',
    label: 'Crítico / Dominante',
    shortLabel: 'Sabotador Crítico',
    minPct: 85,
    maxPct: 100,
    barColor: 'bg-[#1b4332]',
    badgeBg: 'bg-emerald-900 text-white',
    badgeTextCol: 'text-white',
    borderColor: 'border-emerald-800',
    summary: 'Age quase no piloto automático no dia a dia e pede atenção prioritária para não assumir o controle.'
  }
];

export function getTierForPercentage(pct: number): SaboteurTier {
  if (pct >= 85) return TIERS[4]; // critical
  if (pct >= 70) return TIERS[3]; // high
  if (pct >= 60) return TIERS[2]; // moderate
  if (pct >= 50) return TIERS[1]; // low
  return TIERS[0]; // dormant
}

// Tailored insights per saboteur and intensity level
export function getSaboteurLevelInsights(saboteur: Saboteur, pct: number) {
  const tier = getTierForPercentage(pct);

  switch (tier.key) {
    case 'dormant':
      return {
        tier,
        whatItDoes: `Este sabotador está praticamente inativo no seu perfil (abaixo de 50%). Você raramente cai nos gatilhos típicos de ${saboteur.name.toLowerCase()} e costuma lidar com essas situações com naturalidade e tranquilidade.`,
        howToMinimize: `Não precisa de nenhuma ação específica agora. Basta manter a atenção normal ao seu dia a dia, pois esse padrão não está trazendo peso para a sua rotina.`
      };

    case 'low':
      return {
        tier,
        whatItDoes: `Aparece de forma leve e pontual (50% a 59%). Quando você está muito cansado ou pressionado, podem surgir pequenos impulsos ligados a ${saboteur.name.toLowerCase()}, mas você logo percebe e retoma o equilíbrio.`,
        howToMinimize: `Simples de ajustar: quando notar esse impulso chegando, pare por 5 segundos, reconheça o padrão e escolha conscientemente não seguir no automático.`
      };

    case 'moderate':
      return {
        tier,
        whatItDoes: `Já aparece com certa frequência no seu dia a dia (60% a 69%). Em momentos de cobrança ou ansiedade, ${saboteur.name.toLowerCase()} ganha espaço e pode gerar atrasos, desgaste ou ruídos nas suas decisões e relações.`,
        howToMinimize: `Vale usar uma postura preventiva no dia a dia: ${saboteur.antidote} Fique atento também ao momento em que ele tenta convencer você com a ideia de que "${saboteur.lie}".`
      };

    case 'high':
      return {
        tier,
        whatItDoes: `Sabotador bastante ativo e influente (70% a 84%). Ele entra em ação com frequência na sua rotina, puxando reações automáticas e consumindo sua energia. ${saboteur.shortDescription} Isso acaba pesando no seu bem-estar e nos seus resultados.`,
        howToMinimize: `Aqui vale um cuidado mais direto: ${saboteur.antidote} Crie pequenos lembretes na sua rotina para perceber e frear esse piloto automático logo que o dia começa.`
      };

    case 'critical':
      return {
        tier,
        whatItDoes: `Nível crítico e dominante (85% ou mais). ${saboteur.name} assume o comando de grande parte das suas reações sob pressão e faz você acreditar com força na ideia de que "${saboteur.lie}", como se não houvesse outro jeito de lidar com a situação.`,
        howToMinimize: `Para retomar o controle na hora, dê um nome ao impulso assim que ele aparecer ("Esse é o meu ${saboteur.name} querendo assumir o comando"), faça uma pausa de 10 segundos com respiração lenta e profunda e coloque em prática o antídoto: ${saboteur.antidote}`
      };
  }
}
