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
  { id: 'd_1', name: 'Conquistas materiais e financeiras', description: 'Busca por solidez financeira, bens de valor e retorno tangível pelo esforço.', factor: 'D', weight: 1.0 },
  { id: 'd_2', name: 'Sucesso e realização', description: 'Foco em alcançar metas elevadas e ver projetos concretizados com destaque.', factor: 'D', weight: 1.0 },
  { id: 'd_3', name: 'Poder e autonomia', description: 'Necessidade de controle sobre as próprias decisões, direção e alocação de recursos.', factor: 'D', weight: 0.9 },
  { id: 'd_4', name: 'Competitividade e vitória', description: 'Motivação por superar concorrentes, vencer desafios e liderar o ranking.', factor: 'D', weight: 0.9 },
  { id: 'd_5', name: 'Reconhecimento por resultados', description: 'Valorização de entregas práticas e palpáveis avaliadas por meritocracia.', factor: 'D', weight: 0.8 },
  { id: 'd_6', name: 'Liberdade para decidir', description: 'Independência operativa sem amarras burocráticas ou microgerenciamento.', factor: 'D', weight: 0.8 },
  { id: 'd_7', name: 'Crescimento e ascensão profissional', description: 'Velocidade de progressão na carreira, status e novas responsabilidades.', factor: 'D', weight: 0.8, secondaryFactor: 'I', secondaryWeight: 0.3 },
  { id: 'd_8', name: 'Desafios e superação', description: 'Apetite por metas difíceis, problemas complexos e situações de alta exigência.', factor: 'D', weight: 0.9 },
  { id: 'd_9', name: 'Eficiência e produtividade', description: 'Otimização de tempo, recursos e processos para atingir o objetivo com rapidez.', factor: 'D', weight: 0.7, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 'd_10', name: 'Independência e autossuficiência', description: 'Capacidade de caminhar com as próprias pernas e resolver pendências sem depender de terceiros.', factor: 'D', weight: 0.8 },

  // I — Influência
  { id: 'i_1', name: 'Reconhecimento e visibilidade', description: 'Estar em evidência, ter voz ativa e ser aplaudido pelo público.', factor: 'I', weight: 1.0, secondaryFactor: 'D', secondaryWeight: 0.3 },
  { id: 'i_2', name: 'Amizade e relacionamentos', description: 'Construção de laços afetivos profundos, lealdade social e companheirismo.', factor: 'I', weight: 1.0, secondaryFactor: 'S', secondaryWeight: 0.4 },
  { id: 'i_3', name: 'Pertencimento e aceitação social', description: 'Ser bem-quisto, respeitado e integrado em grupos influentes.', factor: 'I', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'i_4', name: 'Liberdade de expressão', description: 'Espaço aberto para expor ideias, opiniões e sentimentos sem censura.', factor: 'I', weight: 0.9 },
  { id: 'i_5', name: 'Diversão e prazer', description: 'Busca por leveza, bom humor, entusiasmo e ambientes dinâmicos e prazerosos.', factor: 'I', weight: 0.8 },
  { id: 'i_6', name: 'Influência e persuasão', description: 'Capacidade de mover opiniões, inspirar massas e liderar conversas.', factor: 'I', weight: 0.9, secondaryFactor: 'D', secondaryWeight: 0.3 },
  { id: 'i_7', name: 'Popularidade e prestígio social', description: 'Estar conectado a redes amplas e ser referência simpática no meio.', factor: 'I', weight: 0.8 },
  { id: 'i_8', name: 'Novidades e experiências', description: 'Aversão à rotina monótona; busca por estímulos, viagens e novos cenários.', factor: 'I', weight: 0.8 },
  { id: 'i_9', name: 'Colaboração e conexão entre pessoas', description: 'Atuar como ponte facilitadora entre diferentes indivíduos e equipes.', factor: 'I', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.4 },
  { id: 'i_10', name: 'Otimismo e entusiasmo', description: 'Manter a esperança acesa, ver o lado positivo e contagiar o ambiente.', factor: 'I', weight: 0.8 },

  // S — Estabilidade
  { id: 's_1', name: 'Família', description: 'Centralidade do lar, proteção aos entes queridos e tempo de qualidade familiar.', factor: 'S', weight: 1.0 },
  { id: 's_2', name: 'Segurança e proteção', description: 'Previsibilidade, estabilidade de longo prazo e ausência de riscos abruptos.', factor: 'S', weight: 1.0, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 's_3', name: 'Harmonia e paz', description: 'Clima pacífico, cooperação e ausência de conflitos ou agressividade.', factor: 'S', weight: 0.9 },
  { id: 's_4', name: 'Amor e vínculos afetivos', description: 'Relações profundas, carinho, aceitação incondicional e intimidade.', factor: 'S', weight: 0.9, secondaryFactor: 'I', secondaryWeight: 0.3 },
  { id: 's_5', name: 'Lealdade e compromisso', description: 'Fidelidade aos acordos, confiança mútua e apoio incondicional nos momentos difíceis.', factor: 'S', weight: 1.0 },
  { id: 's_6', name: 'Estabilidade financeira e pessoal', description: 'Consistência de ganhos, reserva de segurança e ausência de turbulências financeiras.', factor: 'S', weight: 0.9, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 's_7', name: 'Pertencimento e união', description: 'Espírito de equipe, coesão grupal e acolhimento coletivo.', factor: 'S', weight: 0.8, secondaryFactor: 'I', secondaryWeight: 0.3 },
  { id: 's_8', name: 'Cooperação e ajuda ao próximo', description: 'Disposição genuína para servir, apoiar colegas e colaborar com causas sociais.', factor: 'S', weight: 0.9 },
  { id: 's_9', name: 'Confiança e relações duradouras', description: 'Parcerias de longo prazo baseadas na integridade e na previsibilidade.', factor: 'S', weight: 0.9, secondaryFactor: 'C', secondaryWeight: 0.3 },
  { id: 's_10', name: 'Qualidade de vida e tranquilidade', description: 'Equilíbrio entre trabalho e repouso, ritmo sustentável e bem-estar geral.', factor: 'S', weight: 0.9 },

  // C — Conformidade
  { id: 'c_1', name: 'Conhecimento e domínio técnico', description: 'Aprofundamento conceitual, erudição e especialização profunda em áreas de interesse.', factor: 'C', weight: 1.0 },
  { id: 'c_2', name: 'Precisão e exatidão', description: 'Atenção meticulosa aos detalhes, cálculos corretos e ausência de margem para erros.', factor: 'C', weight: 1.0 },
  { id: 'c_3', name: 'Qualidade e excelência', description: 'Padrões elevados de entrega, rigor estético e funcional impecável.', factor: 'C', weight: 1.0, secondaryFactor: 'D', secondaryWeight: 0.2 },
  { id: 'c_4', name: 'Segurança e previsibilidade', description: 'Mitigação rigorosa de riscos, conformidade com normas e planejamento antecipado.', factor: 'C', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'c_5', name: 'Organização e método', description: 'Processos estruturados, padronização, limpeza lógica e metodologias claras.', factor: 'C', weight: 0.9 },
  { id: 'c_6', name: 'Lógica e racionalidade', description: 'Decisões embasadas em fatos, dados verificáveis e argumentação impessoal.', factor: 'C', weight: 1.0 },
  { id: 'c_7', name: 'Integridade e correção', description: 'Postura ética inegociável, adesão às regras e cumprimento estrito de deveres.', factor: 'C', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'c_8', name: 'Responsabilidade e confiabilidade', description: 'Cumprimento estrito de prazos e compromissos com rigor documental.', factor: 'C', weight: 0.9, secondaryFactor: 'S', secondaryWeight: 0.3 },
  { id: 'c_9', name: 'Planejamento e controle', description: 'Antecipação de cenários, cronogramas detalhados e monitoramento de desvios.', factor: 'C', weight: 0.9 },
  { id: 'c_10', name: 'Competência e especialização', description: 'Reconhecimento pela excelência técnica e domínio absoluto do assunto.', factor: 'C', weight: 0.9 },
];

// Catálogo de Riscos de Desequilíbrio Comportamental
export const RISKS_CATALOG: BehaviorRisk[] = [
  // D
  {
    id: 'risk_d1',
    name: 'Materialismo excessivo',
    description: 'Medir o próprio valor pelo patrimônio ou pelo dinheiro acumulado.',
    factor: 'D',
    condition: (scores) => scores.D >= 70,
    priorityScore: 80,
    developmentGuidance: 'Cultive valores intangíveis e reconheça que o sucesso humano abrange dimensões além do financeiro e material.',
  },
  {
    id: 'risk_d2',
    name: 'Poder a qualquer custo',
    description: 'Priorizar a vitória e o controle em detrimento das pessoas e dos princípios éticos.',
    factor: 'D',
    condition: (scores) => scores.D >= 75 && scores.S < 45,
    priorityScore: 90,
    developmentGuidance: 'Pratique a escuta ativa e avalie o impacto colateral de suas decisões sobre a harmonia da equipe.',
  },
  {
    id: 'risk_d3',
    name: 'Individualismo excessivo',
    description: 'Desconsiderar necessidades, limites e contribuições dos outros por autossuficiência rígida.',
    factor: 'D',
    condition: (scores) => scores.D >= 70 && scores.I < 45,
    priorityScore: 85,
    developmentGuidance: 'Inclua os colegas nas decisões estratégicas e valorize a inteligência coletiva do grupo.',
  },

  // I
  {
    id: 'risk_i1',
    name: 'Necessidade excessiva de aprovação',
    description: 'Depender cronicamente da validação e dos aplausos alheios para sentir valor próprio.',
    factor: 'I',
    condition: (scores) => scores.I >= 75 && scores.C < 45,
    priorityScore: 85,
    developmentGuidance: 'Desenvolva critérios internos de validação e autoconfiança independentes da opinião pública.',
  },
  {
    id: 'risk_i2',
    name: 'Superficialidade',
    description: 'Privilegiar a aparência, o carisma ou a popularidade em vez da profundidade técnica.',
    factor: 'I',
    condition: (scores) => scores.I >= 75 && scores.C < 40,
    priorityScore: 80,
    developmentGuidance: 'Dedique tempo à consolidação de dados e aprofundamento nos fundamentos técnicos dos projetos.',
  },
  {
    id: 'risk_i3',
    name: 'Dispersão',
    description: 'Buscar novidades e estímulos continuamente, abandonando tarefas antes de concluí-las.',
    factor: 'I',
    condition: (scores) => scores.I >= 75 && scores.S < 40,
    priorityScore: 90,
    developmentGuidance: 'Utilize ferramentas de gestão de tempo e checklists rigorosos para acompanhar entregas até o fim.',
  },

  // S
  {
    id: 'risk_s1',
    name: 'Acomodação',
    description: 'Preservar a zona de conforto e resistir a mudanças necessárias por aversão ao risco.',
    factor: 'S',
    condition: (scores) => scores.S >= 75 && scores.D < 40,
    priorityScore: 85,
    developmentGuidance: 'Encare as mudanças como oportunidades de aprendizado e estabeleça metas progressivas de inovação.',
  },
  {
    id: 'risk_s2',
    name: 'Dependência afetiva',
    description: 'Sacrificar necessidades próprias e aceitar situações desfavoráveis para evitar desaprovação.',
    factor: 'S',
    condition: (scores) => scores.S >= 75 && scores.I < 45,
    priorityScore: 80,
    developmentGuidance: 'Fortaleça sua assertividade e pratique expressar limites com clareza e respeito.',
  },
  {
    id: 'risk_s3',
    name: 'Evitação de conflitos',
    description: 'Omitir problemas reais e varrer divergências para debaixo do tapete em prol de paz superficial.',
    factor: 'S',
    condition: (scores) => scores.S >= 70 && scores.D < 40,
    priorityScore: 90,
    developmentGuidance: 'Encare o diálogo franco como um ato de cuidado e melhoria contínua das relações profissionais.',
  },

  // C
  {
    id: 'risk_c1',
    name: 'Perfeccionismo excessivo',
    description: 'Não aceitar erros, atrasando entregas ou paralisando projetos por buscar um padrão inatingível.',
    factor: 'C',
    condition: (scores) => scores.C >= 75 && scores.I < 40,
    priorityScore: 90,
    developmentGuidance: 'Adote o princípio de que o feito bem executado supera o perfeito não entregue no prazo.',
  },
  {
    id: 'risk_c2',
    name: 'Rigidez',
    description: 'Resistir a alternativas criativas ou métodos flexíveis que não sigam estritamente as regras.',
    factor: 'C',
    condition: (scores) => scores.C >= 75 && scores.D < 40,
    priorityScore: 85,
    developmentGuidance: 'Esteja aberto a testar abordagens inovadoras mesmo quando envolverem margem controlada de erro.',
  },
  {
    id: 'risk_c3',
    name: 'Crítica excessiva',
    description: 'Concentrar-se desproporcionalmente nas falhas, descumprimentos e pequenos erros.',
    factor: 'C',
    condition: (scores) => scores.C >= 75 && scores.I < 40,
    priorityScore: 80,
    developmentGuidance: 'Equilibre apontamentos técnicos com reconhecimento explícito dos pontos fortes e avanços da equipe.',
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
