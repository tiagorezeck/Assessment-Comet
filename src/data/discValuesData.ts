import { Scores } from '../types/disc';

export interface PriorityValue {
  id: string;
  name: string;
  description: string;
  factor: 'D' | 'I' | 'S' | 'C';
  weight: number;
  secondaryFactor?: 'D' | 'I' | 'S' | 'C';
  secondaryWeight?: number;
  calculatedScore?: number;
}

export interface BehaviorRisk {
  id: string;
  name: string;
  description: string;
  factor: 'D' | 'I' | 'S' | 'C';
  condition: (scores: Scores) => boolean;
  priorityScore: number;
  developmentGuidance: string;
}

// Catálogo de Valores Prioritários por Fator DISC
export const VALUES_CATALOG: PriorityValue[] = [
  // D — Dominância
  { id: 'd_1', name: 'Conquistas materiais e financeiras', description: 'Busca por segurança financeira, patrimônio sólido e retorno concreto pelo esforço.', factor: 'D', weight: 1.0 },
  { id: 'd_2', name: 'Sucesso e realização', description: 'Vontade de alcançar metas altas e ver projetos saírem do papel com destaque.', factor: 'D', weight: 1.0 },
  { id: 'd_3', name: 'Poder e autonomia', description: 'Necessidade de decidir sobre o próprio caminho, prioridades e uso dos recursos.', factor: 'D', weight: 0.9 },
  { id: 'd_4', name: 'Competitividade e vitória', description: 'Estímulo ao superar concorrentes, vencer desafios e ocupar posições de ponta.', factor: 'D', weight: 0.9 },
  { id: 'd_5', name: 'Reconhecimento por resultados', description: 'Valorização de entregas concretas avaliadas de acordo com o mérito.', factor: 'D', weight: 0.8 },
  { id: 'd_6', name: 'Liberdade para decidir', description: 'Independência no trabalho, sem excesso de burocracia ou controle passo a passo.', factor: 'D', weight: 0.8 },
  { id: 'd_7', name: 'Crescimento e ascensão profissional', description: 'Evolução na carreira, reconhecimento de status e novos desafios.', factor: 'D', weight: 0.8, secondaryFactor: 'I', secondaryWeight: 0.3 },
  { id: 'd_8', name: 'Desafios e superação', description: 'Interesse por metas difíceis, problemas exigentes e situações que testam capacidade.', factor: 'D', weight: 0.9 },
  { id: 'd_9', name: 'Eficiência e produtividade', description: 'Uso inteligente de tempo e recursos para chegar ao resultado com agilidade.', factor: 'D', weight: 0.7, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 'd_10', name: 'Independência e autossuficiência', description: 'Capacidade de resolver pendências por conta própria sem depender tanto dos outros.', factor: 'D', weight: 0.8 },

  // I — Influência
  { id: 'i_1', name: 'Reconhecimento e visibilidade', description: 'Ter voz ativa, estar presente nos espaços de decisão e ser reconhecido pelo grupo.', factor: 'I', weight: 1.0, secondaryFactor: 'D', secondaryWeight: 0.3 },
  { id: 'i_2', name: 'Amizade e relacionamentos', description: 'Construção de laços sinceros, parceria e bom companheirismo no dia a dia.', factor: 'I', weight: 1.0, secondaryFactor: 'S', secondaryWeight: 0.4 },
  { id: 'i_3', name: 'Pertencimento e aceitação social', description: 'Sentir-se bem recebido, respeitado e integrado aos grupos dos quais participa.', factor: 'I', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'i_4', name: 'Liberdade de expressão', description: 'Espaço aberto para falar o que pensa e expressar ideias sem travas excessivas.', factor: 'I', weight: 0.9 },
  { id: 'i_5', name: 'Diversão e prazer', description: 'Busca por leveza, bom humor, entusiasmo e um clima agradável de trabalho.', factor: 'I', weight: 0.8 },
  { id: 'i_6', name: 'Influência e persuasão', description: 'Facilidade para envolver pessoas, mudar pontos de vista e conduzir conversas.', factor: 'I', weight: 0.9, secondaryFactor: 'D', secondaryWeight: 0.3 },
  { id: 'i_7', name: 'Popularidade e prestígio social', description: 'Manter uma rede ampla de contatos e ser uma referência simpática no meio.', factor: 'I', weight: 0.8 },
  { id: 'i_8', name: 'Novidades e experiências', description: 'Desinteresse por rotinas paradas; busca por variedade, viagens e novos cenários.', factor: 'I', weight: 0.8 },
  { id: 'i_9', name: 'Colaboração e conexão entre pessoas', description: 'Atuar como ponto de ligação entre pessoas e equipes diferentes.', factor: 'I', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.4 },
  { id: 'i_10', name: 'Otimismo e entusiasmo', description: 'Sustentar a confiança mesmo em momentos difíceis e animar quem está por perto.', factor: 'I', weight: 0.8 },

  // S — Estabilidade
  { id: 's_1', name: 'Família', description: 'Cuidado com o lar, proteção das pessoas próximas e tempo de qualidade em família.', factor: 'S', weight: 1.0 },
  { id: 's_2', name: 'Segurança e proteção', description: 'Previsibilidade, estabilidade no longo prazo e proteção contra riscos bruscos.', factor: 'S', weight: 1.0, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 's_3', name: 'Harmonia e paz', description: 'Convivência tranquila, cooperação e ambiente livre de agressividade.', factor: 'S', weight: 0.9 },
  { id: 's_4', name: 'Amor e vínculos afetivos', description: 'Relações próximas, afeto verdadeiro, acolhimento e confiança mútua.', factor: 'S', weight: 0.9, secondaryFactor: 'I', secondaryWeight: 0.3 },
  { id: 's_5', name: 'Lealdade e compromisso', description: 'Fidelidade à palavra dada e apoio firme principalmente nos momentos difíceis.', factor: 'S', weight: 1.0 },
  { id: 's_6', name: 'Estabilidade financeira e pessoal', description: 'Ganhos regulares, reserva de segurança e tranquilidade para planejar a vida.', factor: 'S', weight: 0.9, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 's_7', name: 'Pertencimento e união', description: 'Espírito de grupo, união entre colegas e senso de acolhimento.', factor: 'S', weight: 0.8, secondaryFactor: 'I', secondaryWeight: 0.3 },
  { id: 's_8', name: 'Cooperação e ajuda ao próximo', description: 'Disposição real para apoiar colegas, servir bem e contribuir com outras pessoas.', factor: 'S', weight: 0.9 },
  { id: 's_9', name: 'Confiança e relações duradouras', description: 'Parcerias estáveis apoiadas na coerência, no respeito e na constância.', factor: 'S', weight: 0.9, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 's_10', name: 'Qualidade de vida e tranquilidade', description: 'Equilíbrio entre trabalho, descanso e ritmo saudável ao longo do tempo.', factor: 'S', weight: 0.9 },

  // C — Conformidade
  { id: 'c_1', name: 'Conhecimento e domínio técnico', description: 'Estudo aprofundado, clareza conceitual e domínio sólido da própria área.', factor: 'C', weight: 1.0 },
  { id: 'c_2', name: 'Precisão e exatidão', description: 'Cuidado atento aos detalhes, conferência rigorosa e menor margem possível para erro.', factor: 'C', weight: 1.0 },
  { id: 'c_3', name: 'Qualidade e excelência', description: 'Padrão elevado nas entregas e cuidado tanto com o funcionamento quanto com o acabamento.', factor: 'C', weight: 1.0, secondaryFactor: 'D', secondaryWeight: 0.2 },
  { id: 'c_4', name: 'Segurança e previsibilidade', description: 'Redução de riscos, respeito às regras e planejamento feito com antecedência.', factor: 'C', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'c_5', name: 'Organização e método', description: 'Processos claros, padronização e rotina estruturada de forma lógica.', factor: 'C', weight: 0.9 },
  { id: 'c_6', name: 'Lógica e racionalidade', description: 'Decisões apoiadas em fatos verificáveis e argumentos objetivos.', factor: 'C', weight: 1.0 },
  { id: 'c_7', name: 'Integridade e correção', description: 'Postura ética firme, respeito às regras e cumprimento sério dos deveres.', factor: 'C', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'c_8', name: 'Responsabilidade e confiabilidade', description: 'Cumprimento pontual de prazos e acordos com registro claro do que foi combinado.', factor: 'C', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'c_9', name: 'Planejamento e controle', description: 'Antecipação de cenários, cronogramas bem pensados e acompanhamento de desvios.', factor: 'C', weight: 0.9 },
  { id: 'c_10', name: 'Competência e especialização', description: 'Reconhecimento pela capacidade técnica e domínio seguro do assunto.', factor: 'C', weight: 0.9 },
];

// Catálogo de Riscos de Desequilíbrio Comportamental
export const RISKS_CATALOG: BehaviorRisk[] = [
  // D
  {
    id: 'risk_d1',
    name: 'Materialismo excessivo',
    description: 'Medir o próprio valor quase só pelo patrimônio ou pelo retorno financeiro.',
    factor: 'D',
    condition: (scores) => scores.D >= 70,
    priorityScore: 80,
    developmentGuidance: 'Valorize também conquistas que não cabem em números, como vínculos saudáveis, propósito e aprendizado.',
  },
  {
    id: 'risk_d2',
    name: 'Poder a qualquer custo',
    description: 'Colocar a vitória e o controle acima do respeito às pessoas e dos combinados.',
    factor: 'D',
    condition: (scores) => scores.D >= 75 && scores.S < 45,
    priorityScore: 90,
    developmentGuidance: 'Ouça de verdade quem trabalha com você e observe como suas escolhas afetam o clima da equipe.',
  },
  {
    id: 'risk_d3',
    name: 'Individualismo excessivo',
    description: 'Deixar de lado limites e ideias dos outros por tentar resolver tudo sozinho.',
    factor: 'D',
    condition: (scores) => scores.D >= 70 && scores.I < 45,
    priorityScore: 85,
    developmentGuidance: 'Envolva os colegas nas decisões importantes e aproveite a visão complementar do grupo.',
  },

  // I
  {
    id: 'risk_i1',
    name: 'Necessidade excessiva de aprovação',
    description: 'Depender demais da aceitação e dos elogios dos outros para se sentir seguro.',
    factor: 'I',
    condition: (scores) => scores.I >= 75 && scores.C < 45,
    priorityScore: 85,
    developmentGuidance: 'Fortaleça critérios próprios de avaliação para não decidir apenas buscando agradar.',
  },
  {
    id: 'risk_i2',
    name: 'Superficialidade',
    description: 'Confiar demais na simpatia e na boa aparência, deixando a base técnica de lado.',
    factor: 'I',
    condition: (scores) => scores.I >= 75 && scores.C < 40,
    priorityScore: 80,
    developmentGuidance: 'Separe tempo para conferir dados e aprofundar os pontos técnicos antes de apresentar ideias.',
  },
  {
    id: 'risk_i3',
    name: 'Dispersão',
    description: 'Se empolgar com novidades o tempo todo e abandonar tarefas antes de terminar.',
    factor: 'I',
    condition: (scores) => scores.I >= 75 && scores.S < 40,
    priorityScore: 90,
    developmentGuidance: 'Use rotinas simples de organização e listas curtas de entrega para concluir o que começou.',
  },

  // S
  {
    id: 'risk_s1',
    name: 'Acomodação',
    description: 'Se apegar demais ao que já é conhecido e evitar mudanças importantes por medo de arriscar.',
    factor: 'S',
    condition: (scores) => scores.S >= 75 && scores.D < 40,
    priorityScore: 85,
    developmentGuidance: 'Trate mudanças bem planejadas como oportunidades de aprendizado e avance em passos graduais.',
  },
  {
    id: 'risk_s2',
    name: 'Dependência afetiva',
    description: 'Abrir mão das próprias necessidades e aceitar situações ruins para não desagradar.',
    factor: 'S',
    condition: (scores) => scores.S >= 75 && scores.I < 45,
    priorityScore: 80,
    developmentGuidance: 'Pratique dizer o que precisa e colocar limites com clareza e respeito.',
  },
  {
    id: 'risk_s3',
    name: 'Evitação de conflitos',
    description: 'Engolir problemas reais e adiar conversas difíceis para manter uma paz aparente.',
    factor: 'S',
    condition: (scores) => scores.S >= 70 && scores.D < 40,
    priorityScore: 90,
    developmentGuidance: 'Encare o diálogo honesto como um cuidado com a relação e com a qualidade do trabalho.',
  },

  // C
  {
    id: 'risk_c1',
    name: 'Perfeccionismo excessivo',
    description: 'Adiar entregas ou travar projetos por exigir um nível de perfeição difícil de atingir.',
    factor: 'C',
    condition: (scores) => scores.C >= 75 && scores.I < 40,
    priorityScore: 90,
    developmentGuidance: 'Lembre-se de que um trabalho bem feito e entregue no prazo vale mais do que a perfeição atrasada.',
  },
  {
    id: 'risk_c2',
    name: 'Rigidez',
    description: 'Resistir a soluções criativas ou caminhos mais simples só porque fogem do padrão.',
    factor: 'C',
    condition: (scores) => scores.C >= 75 && scores.D < 40,
    priorityScore: 85,
    developmentGuidance: 'Permita-se testar alternativas novas quando houver espaço seguro para ajustes.',
  },
  {
    id: 'risk_c3',
    name: 'Crítica excessiva',
    description: 'Apontar falhas e pequenos erros com peso desproporcional em relação ao que foi bem feito.',
    factor: 'C',
    condition: (scores) => scores.C >= 75 && scores.I < 40,
    priorityScore: 80,
    developmentGuidance: 'Equilibre os apontamentos técnicos reconhecendo também os acertos e o avanço da equipe.',
  },
];

export function calculateUserValuesAndRisks(scores: Scores): {
  top5: PriorityValue[];
  top10: PriorityValue[];
  risks: BehaviorRisk[];
} {
  // 1. Calcular pontuação para cada valor no catálogo
  const scoredValues = VALUES_CATALOG.map((val) => {
    const primaryScore = scores[val.factor] || 50;
    let calc = (primaryScore / 100) * val.weight * 100;

    if (val.secondaryFactor && val.secondaryWeight) {
      const secondaryScore = scores[val.secondaryFactor] || 50;
      calc += (secondaryScore / 100) * val.secondaryWeight * 50;
    }

    return {
      ...val,
      calculatedScore: calc,
    };
  });

  // Ordenar decrescente por pontuação calculada
  scoredValues.sort((a, b) => (b.calculatedScore || 0) - (a.calculatedScore || 0));

  // Remover duplicatas por nome/id
  const uniqueMap = new Map<string, PriorityValue>();
  scoredValues.forEach((item) => {
    if (!uniqueMap.has(item.name)) {
      uniqueMap.set(item.name, item);
    }
  });

  const rankedUnique = Array.from(uniqueMap.values());
  const top10 = rankedUnique.slice(0, 10);
  const top5 = top10.slice(0, 5);

  // 2. Calcular riscos de desequilíbrio ativos
  const activeRisks = RISKS_CATALOG.filter((risk) => risk.condition(scores));

  // Ordenar por prioridade decrescente
  activeRisks.sort((a, b) => b.priorityScore - a.priorityScore);

  // Se não houver riscos suficientes ativados pelas condições estritas, adicionar os mais altos do fator dominante
  if (activeRisks.length < 3) {
    const dominantFactor = (Object.keys(scores) as (keyof Scores)[]).reduce((prev, curr) =>
      scores[curr] > scores[prev] ? curr : prev
    );
    const fallbackRisks = RISKS_CATALOG.filter(
      (r) => r.factor === dominantFactor && !activeRisks.some((ar) => ar.id === r.id)
    );
    fallbackRisks.sort((a, b) => b.priorityScore - a.priorityScore);
    for (const fr of fallbackRisks) {
      if (activeRisks.length < 3) {
        activeRisks.push(fr);
      }
    }
  }

  const topRisks = activeRisks.slice(0, 3);

  return {
    top5,
    top10,
    risks: topRisks,
  };
}
