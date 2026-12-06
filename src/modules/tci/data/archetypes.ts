import { Archetype, ReferenceProfile } from '../types/tci';

export const TCI_ARCHETYPES: Archetype[] = [
  {
    id: 'visionario',
    name: 'O Explorador Visionário',
    subtitle: 'Alta Busca de Novidade & Alta Autodireção',
    description:
      'Curioso(a), criativo(a) e movido(a) por descobertas. Gosta de pensar de forma independente, aprender coisas novas e testar caminhos diferentes para tirar ideias do papel.',
    traits: ['Inovador', 'Independente', 'Ousado', 'Visionário'],
    strengths: [
      'Facilidade para criar ideias novas',
      'Boa adaptação diante de mudanças',
      'Capacidade de animar e envolver o grupo',
    ],
    challenges: ['Impaciência com rotinas repetitivas', 'Risco de abrir muitos projetos ao mesmo tempo'],
    idealMatch: 'O Estrategista Metódico',
    color: '#06B6D4',
    scores: { NS: 85, HA: 30, RD: 50, P: 75, SD: 90, C: 65, ST: 70 },
  },
  {
    id: 'empata',
    name: 'O Guardião Empático',
    subtitle: 'Alta Dependência de Recompensa & Alta Cooperatividade',
    description:
      'Atento(a) às pessoas e preocupado(a) com o clima ao redor. Percebe com facilidade o que os outros sentem e costuma construir relações próximas e duradouras.',
    traits: ['Altruísta', 'Afetuoso', 'Colaborativo', 'Sensível'],
    strengths: ['Empatia verdadeira', 'União da equipe', 'Comunicação acolhedora'],
    challenges: ['Sentir demais o peso das críticas', 'Dificuldade para dizer não e colocar limites'],
    idealMatch: 'O Realista Resiliente',
    color: '#10B981',
    scores: { NS: 45, HA: 55, RD: 90, P: 70, SD: 75, C: 95, ST: 60 },
  },
  {
    id: 'estrategista',
    name: 'O Estrategista Metódico',
    subtitle: 'Baixa Busca de Novidade & Alta Persistência / Autodireção',
    description:
      'Organizado(a), observador(a) e focado(a) em resultados consistentes. Prefere planejar com cuidado e executar cada etapa com calma e critério.',
    traits: ['Metódico', 'Disciplinado', 'Focado', 'Pragmático'],
    strengths: [
      'Constância para ir até o fim',
      'Planejamento bem estruturado',
      'Firmeza para resolver problemas complexos',
    ],
    challenges: ['Desconforto com mudanças de última hora', 'Cautela excessiva antes de agir'],
    idealMatch: 'O Explorador Visionário',
    color: '#3B82F6',
    scores: { NS: 25, HA: 40, RD: 40, P: 90, SD: 90, C: 70, ST: 35 },
  },
  {
    id: 'idealista',
    name: 'O Poeta Místico',
    subtitle: 'Alta Autotranscendência & Alta Evitação de Danos',
    description:
      'Reflexivo(a), intuitivo(a) e com vida interior rica. Valoriza sentido, arte, valores profundos e conversas que vão além da superfície.',
    traits: ['Intuitivo', 'Contemplativo', 'Inspirado', 'Profundo'],
    strengths: ['Sensibilidade artística', 'Visão ampla das situações', 'Profundidade nas relações'],
    challenges: ['Sensibilidade alta a ambientes tensos', 'Distanciamento de tarefas muito práticas'],
    idealMatch: 'O Guardião Empático',
    color: '#8B5CF6',
    scores: { NS: 60, HA: 75, RD: 65, P: 50, SD: 65, C: 80, ST: 95 },
  },
  {
    id: 'pragmatico',
    name: 'O Realista Resiliente',
    subtitle: 'Baixa Evitação de Danos & Alta Persistência',
    description:
      'Firme, corajoso(a) e voltado(a) para soluções práticas. Mantém a calma quando a pressão aumenta e segue em frente sem perder o rumo.',
    traits: ['Corajoso', 'Prático', 'Estável', 'Confiável'],
    strengths: ['Calma diante da pressão', 'Determinação nas entregas', 'Olhar prático para resolver problemas'],
    challenges: ['Pode parecer distante no trato emocional', 'Pouca paciência com lentidão ou rodeios'],
    idealMatch: 'O Guardião Empático',
    color: '#F59E0B',
    scores: { NS: 50, HA: 15, RD: 45, P: 85, SD: 85, C: 60, ST: 40 },
  },
];

export const REFERENCE_PROFILES: ReferenceProfile[] = [
  {
    id: 'einstein',
    name: 'Albert Einstein (Perfil Referência)',
    archetype: 'O Explorador Visionário',
    scores: { NS: 92, HA: 35, RD: 40, P: 88, SD: 95, C: 70, ST: 98 },
  },
  {
    id: 'marie_curie',
    name: 'Marie Curie (Perfil Referência)',
    archetype: 'O Estrategista Metódico',
    scores: { NS: 75, HA: 50, RD: 45, P: 98, SD: 95, C: 80, ST: 65 },
  },
  {
    id: 'carl_jung',
    name: 'Carl Jung (Perfil Referência)',
    archetype: 'O Poeta Místico',
    scores: { NS: 88, HA: 60, RD: 55, P: 80, SD: 90, C: 75, ST: 96 },
  },
  {
    id: 'frida_kahlo',
    name: 'Frida Kahlo (Perfil Referência)',
    archetype: 'O Poeta Místico',
    scores: { NS: 90, HA: 70, RD: 85, P: 85, SD: 70, C: 80, ST: 90 },
  },
];
