import { apiFetch } from '../modules/database/memoryCloudStore';
/**
 * Agente de IA Especialista em Metodologia DISC & PDI Executivo
 * Utiliza endpoint server-side /api/pdi com fallback estruturado local.
 */

// 1. Tipagens de Entrada e Saída
export interface PdiQuarterGoal {
  title: string;
  description: string;
  actionableHabits: string[];
}

export interface PdiResponse {
  executiveSummary: string;
  quarterGoals: PdiQuarterGoal[];
  communicationActionPlan: string;
  recommendedBooksOrSkills: string[];
}

export interface PdiAgentInput {
  userName: string;
  userRole?: string;
  targetGoal: string; // Ex: "Quero transicionar para Recrutamento e Seleção..."
  profileTitle: string; // Ex: "Dominante Puro"
  profileCode: string; // Ex: "D", "DI", "SC"
  archetype: string; // Ex: "O Comandante / Conquistador"
  percentages: {
    D: number;
    I: number;
    S: number;
    C: number;
  };
  strengths?: string[];
  blindSpots?: string[];
  apiKey?: string; // Opcional
}

// 2. Função Principal do Agente
export async function executePdiAgent(input: PdiAgentInput): Promise<PdiResponse> {
  try {
    const response = await apiFetch('/api/pdi', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    if (response.ok) {
      const data: PdiResponse = await response.json();
      if (data && data.executiveSummary && Array.isArray(data.quarterGoals)) {
        return data;
      }
    }
    console.warn('/api/pdi returned non-ok status or invalid format, falling back to local DISC model');
  } catch (error) {
    console.warn('Falha na chamada da API server-side, ativando Fallback Estruturado DISC:', error);
  }

  // 3. Fallback Estruturado Inteligente (Garante retorno mesmo offline ou sem API Key)
  return generateLocalFallbackPdi(input);
}

// Fallback determinístico caso haja falha de conexão/chave de API
export function generateLocalFallbackPdi(input: PdiAgentInput): PdiResponse {
  const goal = input.targetGoal || 'Evolução profissional e liderança';
  const dominantTrait =
    input.percentages.D >= 35
      ? 'foco agressivo em metas e velocidade'
      : input.percentages.I >= 35
      ? 'carisma e forte habilidade de conexão humana'
      : input.percentages.S >= 35
      ? 'constância, paciência e mediação harmônica'
      : 'rigor técnico, análise e precisão cirúrgica';

  return {
    executiveSummary: `Como perfil ${input.profileTitle} (${input.archetype}), seu principal ponto de apoio é seu ${dominantTrait}. Para atingir com êxito o objetivo "${goal}", sua prioridade estratégica será equilibrar a assertividade com escuta ativa, garantindo transição segura e sem desgaste das relações de trabalho.`,
    quarterGoals: [
      {
        title: 'Alavancagem de Comunicação e Feedback Adaptativo',
        description: 'Aprimorar a clareza interpessoal e adaptação de discurso conforme o perfil do interlocutor.',
        actionableHabits: [
          'Mapear o perfil DISC dos colegas e líderes antes de reuniões críticas',
          'Pedir feedback 360° informal quinzenalmente sobre o impacto de suas colocações',
          'Praticar escuta ativa antes de propor conclusões imediatas',
        ],
      },
      {
        title: 'Gestão de Foco e Produtividade Estratégica',
        description: `Otimizar o tempo e direcionar energia para: ${goal}.`,
        actionableHabits: [
          'Blocos de trabalho focado de 50 minutos para entregas prioritárias da nova área',
          'Revisar metas semanais alinhadas diretamente com o objetivo de carreira',
          'Delegar ou automatizar tarefas operacionais que não exigem sua atenção direta',
        ],
      },
      {
        title: 'Fortalecimento de Liderança e Colaboração',
        description: 'Ampliar a capacidade de gerar impacto sem sobrecarregar a si mesmo.',
        actionableHabits: [
          'Celebrar vitórias coletivas e reconhecer o esforço do time publicamente',
          'Documentar processos chave para garantir consistência e autonomia dos pares',
        ],
      },
    ],
    communicationActionPlan:
      'Ao falar com perfis D, seja rápido e mostre números. Com perfis I, seja caloroso e entusiasta. Com perfis S, seja paciente e constante. Com perfis C, forneça dados estruturados e embasamento.',
    recommendedBooksOrSkills: [
      'Comunicação Não-Violenta (Marshall Rosenberg)',
      'Os 7 Hábitos das Pessoas Altamente Eficazes (Stephen Covey)',
      'Inteligência Emocional 2.0 (Travis Bradberry)',
    ],
  };
}
