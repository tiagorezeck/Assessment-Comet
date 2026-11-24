import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const portArgIndex = process.argv.indexOf('--port');
  const cliPort =
    portArgIndex !== -1 && process.argv[portArgIndex + 1]
      ? parseInt(process.argv[portArgIndex + 1], 10)
      : NaN;
  const PORT = !Number.isNaN(cliPort)
    ? cliPort
    : process.env.PORT
    ? parseInt(process.env.PORT, 10)
    : 3000;

  app.use(express.json());

  // API Route: AI-powered PDI generation using Gemini API
  app.post('/api/pdi', async (req, res) => {
    try {
      const input = req.body;
      const apiKey = process.env.GEMINI_API_KEY || '';

      if (!apiKey) {
        console.warn('GEMINI_API_KEY is not set in environment. Falling back to local fallback.');
        return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
      }

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
Você atua como um Coach Executivo Sênior, Mentor de Carreira e Especialista na Metodologia Comportamental DISC.
Sua missão é analisar minuciosamente o perfil comportamental do participante, cruzar com a sua meta profissional declarada e elaborar um Plano de Desenvolvimento Individual (PDI) prático, assertivo e de alto impacto em Português do Brasil.

DADOS DO PARTICIPANTE:
- Nome: ${input.userName || 'Profissional'}
- Cargo Atual: ${input.userRole || 'Não informado'}
- Objetivo de Carreira / Desafio Atual: "${input.targetGoal || 'Evolução de carreira e liderança'}"
- Perfil DISC Predominante: ${input.profileTitle} (${input.profileCode}) - ${input.archetype}
- Distribuição Percentual DISC:
  * Dominância (D): ${input.percentages?.D ?? 0}% (Foco em resultados, velocidade, controle e desafios)
  * Influência (I): ${input.percentages?.I ?? 0}% (Foco em pessoas, comunicação, persuasão e conexões)
  * Estabilidade (S): ${input.percentages?.S ?? 0}% (Foco em processos constantes, harmonia, empatia e ritmo)
  * Conformidade (C): ${input.percentages?.C ?? 0}% (Foco em precisão técnica, lógica, regras e auditoria)

${input.strengths ? `- Forças Naturais: ${input.strengths.join(', ')}` : ''}
${input.blindSpots ? `- Pontos Cegos Típicos: ${input.blindSpots.join(', ')}` : ''}

DIRETRIZES DO PDI:
1. O plano DEVE ser 100% customizado para impulsionar o participante a alcançar especificamente a meta: "${input.targetGoal}".
2. Alerte sobre armadilhas comportamentais típicas do perfil ${input.profileCode} durante essa transição ou meta.
3. As 3 metas trimestrais devem ser sequenciais e conter ações práticas ("actionableHabits") do dia a dia.
4. O plano de comunicação deve instruir como o participante deve adaptar sua comunicação com pares, liderança e clientes de perfis D, I, S e C.
5. Indique livros ou competências renomadas de mercado alinhadas ao momento.

Responda ESTRITAMENTE em formato JSON com este schema:
{
  "executiveSummary": "Um parágrafo conciso, analítico e inspirador avaliando o momento comportamental e a principal alavanca para atingir a meta.",
  "quarterGoals": [
    {
      "title": "Meta Trimestral 1",
      "description": "Explicação estratégica do motivo desta meta ser a base do avanço.",
      "actionableHabits": [
        "Hábito ou ação prática 1",
        "Hábito ou ação prática 2",
        "Hábito ou ação prática 3"
      ]
    },
    {
      "title": "Meta Trimestral 2",
      "description": "Explicação estratégica de consolidação.",
      "actionableHabits": [
        "Hábito ou ação prática 1",
        "Hábito ou ação prática 2"
      ]
    },
    {
      "title": "Meta Trimestral 3",
      "description": "Explicação estratégica de alta maturidade.",
      "actionableHabits": [
        "Hábito ou ação prática 1",
        "Hábito ou ação prática 2"
      ]
    }
  ],
  "communicationActionPlan": "Diretrizes práticas de como ajustar a comunicação em reuniões, e-mails e feedbacks para gerar mais alinhamento.",
  "recommendedBooksOrSkills": [
    "Livro ou Competência Chave 1 (Autor)",
    "Livro ou Competência Chave 2 (Autor)",
    "Livro ou Competência Chave 3 (Autor)"
  ]
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        return res.status(500).json({ error: 'Empty response from Gemini' });
      }

      const parsedData = JSON.parse(text);
      return res.json(parsedData);
    } catch (err: any) {
      console.error('Gemini API Error in /api/pdi:', err);
      return res.status(500).json({ error: err.message || 'Error generating PDI' });
    }
  });

  // Healthcheck endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // In production, serve built frontend assets from dist
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // In development, hook Vite dev server middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
