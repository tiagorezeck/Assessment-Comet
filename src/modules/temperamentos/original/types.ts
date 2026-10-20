export type Temperament = "sanguineo" | "colerico" | "melancolico" | "fleumatico";
export type Scores = Record<Temperament, number>;

export type QuestionOption = {
  text: string;
  temperament: Temperament;
};

export type Question = QuestionOption[];

export interface ClienteData {
  nome: string;
  email?: string | null;
  telefone: string;
  createdAt: number;
}
