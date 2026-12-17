import { QUIZZES_PART_1 } from './quizzesPart1';
import { QUIZZES_PART_2 } from './quizzesPart2';
import { QuizDefinition } from '../types/quiz';

export const ALL_QUIZZES: QuizDefinition[] = [...QUIZZES_PART_1, ...QUIZZES_PART_2];

export function getQuizById(id: string): QuizDefinition | undefined {
  return ALL_QUIZZES.find((q) => q.id === id);
}
