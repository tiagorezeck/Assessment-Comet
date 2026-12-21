export interface LifeWheelAreaDef {
  key: string;
  label: string;
  category: 'roda-da-vida';
  description?: string;
  iconName?: string;
  questions: string[];
}

export type LifeWheelLevel = 'Crítico' | 'Atenção' | 'Bom' | 'Forte';

export interface LifeWheelAreaScore {
  key: string;
  label: string;
  score: number;
  level: LifeWheelLevel;
  description?: string;
  answeredCount: number;
  totalQuestions: number;
}

export interface CompetenceQuestionDef {
  id: number; // 1..36
  competenceId: number; // 1..12
  text: string;
  isInverted: boolean;
}

export type CompetenceLevel = 'Em Desenvolvimento' | 'Consistente' | 'Destaque';

export interface CompetenceInfoDef {
  id: number;
  name: string;
  whatItIs: string;
  whyImportant: string;
  whatHinders: string;
  howToDevelop: string;
  recommendations: {
    emDesenvolvimento: string;
    consistente: string;
    destaque: string;
  };
  actionTemplate: {
    objective: string;
    action: string;
    frequency: string;
    indicator: string;
  };
}

export interface CompetenceScore {
  competenceId: number;
  name: string;
  rawAverage: number;
  finalScore: number; // 0..10
  displayScore: string;
  level: CompetenceLevel;
  answers: {
    questionId: number;
    rawScore: number;
    correctedScore: number;
  }[];
}

export interface CompetenceActionPriority {
  competenceId: number;
  name: string;
  finalScore: number;
  displayScore: string;
  level: CompetenceLevel;
  objective: string;
  action: string;
  frequency: string;
  indicator: string;
}

export interface LifeWheelPdiPriority {
  areaKey: string;
  areaLabel: string;
  score: number;
  level: LifeWheelLevel;
  title: string;
  why: string;
  actionPlan: string;
  frequency: string;
  metric: string;
  horizon: '30_dias' | '90_dias' | '180_dias';
}

export interface CrossWheelInsight {
  type: 'alerta' | 'oportunidade' | 'forca';
  title: string;
  description: string;
}

export interface RodaVidaCompetenciasResult {
  completedAt: string;
  // Respostas brutas (para auditoria e reabertura fiel)
  wheelAnswers: Record<string, number>;
  competenceAnswers: Record<number, number>;
  // Roda da Vida (12 áreas · 60 itens · 0–10)
  wheelScores: LifeWheelAreaScore[];
  wheelAverage: number;
  harmonyScore: number;
  wheelStrengths: LifeWheelAreaScore[];
  wheelAttentionAreas: LifeWheelAreaScore[];
  wheelPdiPriorities: LifeWheelPdiPriority[];
  // Roda das Competências (12 competências · 36 itens · 1–5 Likert -> 0–10)
  competenceScores: CompetenceScore[];
  competenceAverage: number;
  competenceStrengths: CompetenceScore[];
  competenceConsistent: CompetenceScore[];
  competenceDevelopment: CompetenceScore[];
  competenceSynthesis: string;
  competenceActionPlan: CompetenceActionPriority[];
  // Síntese integrada cruzando as duas rodas
  overallSummary: string;
  crossInsights: CrossWheelInsight[];
}
