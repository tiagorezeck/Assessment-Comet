import { DiscProfile, DiscStyle, StyleToken, ForcedQuestion, SituQuestion, AgreeQuestion } from '../types/disc';

// ═══════════════════════════════════════════════
// DESIGN TOKENS
// ═══════════════════════════════════════════════
export const T: Record<DiscStyle, StyleToken> = {
  D: { hex: '#C0392B', light: '#FADBD8', dark: '#7B241C', label: 'Dominância', icon: '⚡', tag: 'O Executor' },
  I: { hex: '#D4850A', light: '#FDEBD0', dark: '#9A6109', label: 'Influência', icon: '✦', tag: 'O Comunicador' },
  S: { hex: '#1E8449', light: '#D5F5E3', dark: '#145A32', label: 'Estabilidade', icon: '⬡', tag: 'O Planejador' },
  C: { hex: '#1A5276', light: '#D6EAF8', dark: '#154360', label: 'Conformidade', icon: '◈', tag: 'O Analista' },
};

export const NAVY = '#0F0C29';
export const FONT = "'DM Serif Display', Georgia, serif";
export const SANS = "'DM Sans', sans-serif";

// ═══════════════════════════════════════════════
// BANCO DE PERGUNTAS (200+ perguntas, 68 sorteadas por sessão)
// ═══════════════════════════════════════════════

export const FORCED_BANK: ForcedQuestion[] = [
  {
    "id": "fb1",
    "words": [
      {
        "w": "Decisivo",
        "s": "D"
      },
      {
        "w": "Entusiasmado",
        "s": "I"
      },
      {
        "w": "Confiável",
        "s": "S"
      },
      {
        "w": "Preciso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb2",
    "words": [
      {
        "w": "Ousado",
        "s": "D"
      },
      {
        "w": "Comunicativo",
        "s": "I"
      },
      {
        "w": "Paciente",
        "s": "S"
      },
      {
        "w": "Cuidadoso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb3",
    "words": [
      {
        "w": "Competitivo",
        "s": "D"
      },
      {
        "w": "Persuasivo",
        "s": "I"
      },
      {
        "w": "Leal",
        "s": "S"
      },
      {
        "w": "Analítico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb4",
    "words": [
      {
        "w": "Exigente",
        "s": "D"
      },
      {
        "w": "Otimista",
        "s": "I"
      },
      {
        "w": "Constante",
        "s": "S"
      },
      {
        "w": "Sistemático",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb5",
    "words": [
      {
        "w": "Determinado",
        "s": "D"
      },
      {
        "w": "Sociável",
        "s": "I"
      },
      {
        "w": "Apoiador",
        "s": "S"
      },
      {
        "w": "Exato",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb6",
    "words": [
      {
        "w": "Direto",
        "s": "D"
      },
      {
        "w": "Encantador",
        "s": "I"
      },
      {
        "w": "Calmo",
        "s": "S"
      },
      {
        "w": "Minucioso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb7",
    "words": [
      {
        "w": "Assertivo",
        "s": "D"
      },
      {
        "w": "Inspirador",
        "s": "I"
      },
      {
        "w": "Consistente",
        "s": "S"
      },
      {
        "w": "Lógico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb8",
    "words": [
      {
        "w": "Firme",
        "s": "D"
      },
      {
        "w": "Expressivo",
        "s": "I"
      },
      {
        "w": "Amável",
        "s": "S"
      },
      {
        "w": "Detalhista",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb9",
    "words": [
      {
        "w": "Arrojado",
        "s": "D"
      },
      {
        "w": "Divertido",
        "s": "I"
      },
      {
        "w": "Dedicado",
        "s": "S"
      },
      {
        "w": "Metódico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb10",
    "words": [
      {
        "w": "Pioneiro",
        "s": "D"
      },
      {
        "w": "Colaborativo",
        "s": "I"
      },
      {
        "w": "Humilde",
        "s": "S"
      },
      {
        "w": "Disciplinado",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb11",
    "words": [
      {
        "w": "De fibra",
        "s": "D"
      },
      {
        "w": "Generoso",
        "s": "I"
      },
      {
        "w": "Compreensivo",
        "s": "S"
      },
      {
        "w": "Reservado",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb12",
    "words": [
      {
        "w": "Impaciente",
        "s": "D"
      },
      {
        "w": "Empolgado",
        "s": "I"
      },
      {
        "w": "Tranquilo",
        "s": "S"
      },
      {
        "w": "Perfeccionista",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb13",
    "words": [
      {
        "w": "Franco",
        "s": "D"
      },
      {
        "w": "Animado",
        "s": "I"
      },
      {
        "w": "Diplomático",
        "s": "S"
      },
      {
        "w": "Questionador",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb14",
    "words": [
      {
        "w": "Comandante",
        "s": "D"
      },
      {
        "w": "Extrovertido",
        "s": "I"
      },
      {
        "w": "Gentil",
        "s": "S"
      },
      {
        "w": "Prudente",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb15",
    "words": [
      {
        "w": "Independente",
        "s": "D"
      },
      {
        "w": "Popular",
        "s": "I"
      },
      {
        "w": "Estável",
        "s": "S"
      },
      {
        "w": "Objetivo",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb16",
    "words": [
      {
        "w": "Ágil",
        "s": "D"
      },
      {
        "w": "Confiante",
        "s": "I"
      },
      {
        "w": "Ponderado",
        "s": "S"
      },
      {
        "w": "Cauteloso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb17",
    "words": [
      {
        "w": "Focado em resultados",
        "s": "D"
      },
      {
        "w": "Focado em pessoas",
        "s": "I"
      },
      {
        "w": "Focado em processos",
        "s": "S"
      },
      {
        "w": "Focado em qualidade",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb18",
    "words": [
      {
        "w": "Busca desafios",
        "s": "D"
      },
      {
        "w": "Busca aprovação",
        "s": "I"
      },
      {
        "w": "Busca segurança",
        "s": "S"
      },
      {
        "w": "Busca exatidão",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb19",
    "words": [
      {
        "w": "Tenaz",
        "s": "D"
      },
      {
        "w": "Espirituoso",
        "s": "I"
      },
      {
        "w": "Sereno",
        "s": "S"
      },
      {
        "w": "Rigoroso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb20",
    "words": [
      {
        "w": "Dominante",
        "s": "D"
      },
      {
        "w": "Acolhedor",
        "s": "I"
      },
      {
        "w": "Sensível",
        "s": "S"
      },
      {
        "w": "Introspectivo",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb21",
    "words": [
      {
        "w": "Corajoso",
        "s": "D"
      },
      {
        "w": "Bem-humorado",
        "s": "I"
      },
      {
        "w": "Ordenado",
        "s": "S"
      },
      {
        "w": "Sistemático",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb22",
    "words": [
      {
        "w": "Seguro",
        "s": "D"
      },
      {
        "w": "Alegre",
        "s": "I"
      },
      {
        "w": "Sincero",
        "s": "S"
      },
      {
        "w": "Factual",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb23",
    "words": [
      {
        "w": "Incisivo",
        "s": "D"
      },
      {
        "w": "Espontâneo",
        "s": "I"
      },
      {
        "w": "Previsível",
        "s": "S"
      },
      {
        "w": "Formal",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb24",
    "words": [
      {
        "w": "Autoritário",
        "s": "D"
      },
      {
        "w": "Motivador",
        "s": "I"
      },
      {
        "w": "Protetor",
        "s": "S"
      },
      {
        "w": "Avaliador",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb25",
    "words": [
      {
        "w": "Focado em metas",
        "s": "D"
      },
      {
        "w": "Contador de histórias",
        "s": "I"
      },
      {
        "w": "Pacificador",
        "s": "S"
      },
      {
        "w": "Verificador de dados",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb26",
    "words": [
      {
        "w": "Orientado à ação",
        "s": "D"
      },
      {
        "w": "Guiado pela emoção",
        "s": "I"
      },
      {
        "w": "Busca harmonia",
        "s": "S"
      },
      {
        "w": "Guiado pela lógica",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb27",
    "words": [
      {
        "w": "Competitivo",
        "s": "D"
      },
      {
        "w": "Inspirador",
        "s": "I"
      },
      {
        "w": "Confiável",
        "s": "S"
      },
      {
        "w": "Meticuloso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb28",
    "words": [
      {
        "w": "Ambicioso",
        "s": "D"
      },
      {
        "w": "Vibrante",
        "s": "I"
      },
      {
        "w": "Acomodador",
        "s": "S"
      },
      {
        "w": "Completo",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb29",
    "words": [
      {
        "w": "Destemido",
        "s": "D"
      },
      {
        "w": "Cativante",
        "s": "I"
      },
      {
        "w": "Fiel",
        "s": "S"
      },
      {
        "w": "Exigente",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb30",
    "words": [
      {
        "w": "Resoluto",
        "s": "D"
      },
      {
        "w": "Animado",
        "s": "I"
      },
      {
        "w": "Firme",
        "s": "S"
      },
      {
        "w": "Estudioso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb31",
    "words": [
      {
        "w": "Enérgico",
        "s": "D"
      },
      {
        "w": "Conversador",
        "s": "I"
      },
      {
        "w": "Prestativo",
        "s": "S"
      },
      {
        "w": "Sistemático",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb32",
    "words": [
      {
        "w": "Pressionador",
        "s": "D"
      },
      {
        "w": "Vivaz",
        "s": "I"
      },
      {
        "w": "Responsável",
        "s": "S"
      },
      {
        "w": "Analítico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb33",
    "words": [
      {
        "w": "Decidido",
        "s": "D"
      },
      {
        "w": "Espontâneo",
        "s": "I"
      },
      {
        "w": "Sem pressa",
        "s": "S"
      },
      {
        "w": "Disciplinado",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb34",
    "words": [
      {
        "w": "Direto",
        "s": "D"
      },
      {
        "w": "Otimista",
        "s": "I"
      },
      {
        "w": "Paciente",
        "s": "S"
      },
      {
        "w": "Cuidadoso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb35",
    "words": [
      {
        "w": "Ousado",
        "s": "D"
      },
      {
        "w": "Sociável",
        "s": "I"
      },
      {
        "w": "Pacífico",
        "s": "S"
      },
      {
        "w": "Preciso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb36",
    "words": [
      {
        "w": "Focado",
        "s": "D"
      },
      {
        "w": "Encantador",
        "s": "I"
      },
      {
        "w": "Consistente",
        "s": "S"
      },
      {
        "w": "Metódico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb37",
    "words": [
      {
        "w": "Assertivo",
        "s": "D"
      },
      {
        "w": "Persuasivo",
        "s": "I"
      },
      {
        "w": "Tranquilo",
        "s": "S"
      },
      {
        "w": "Minucioso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb38",
    "words": [
      {
        "w": "Competitivo",
        "s": "D"
      },
      {
        "w": "Carismático",
        "s": "I"
      },
      {
        "w": "Solidário",
        "s": "S"
      },
      {
        "w": "Racional",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb39",
    "words": [
      {
        "w": "Eficiente",
        "s": "D"
      },
      {
        "w": "Amigável",
        "s": "I"
      },
      {
        "w": "Estável",
        "s": "S"
      },
      {
        "w": "Estruturado",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb40",
    "words": [
      {
        "w": "Líder",
        "s": "D"
      },
      {
        "w": "Diplomata",
        "s": "I"
      },
      {
        "w": "Pacificador",
        "s": "S"
      },
      {
        "w": "Especialista",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb41",
    "words": [
      {
        "w": "Audacioso",
        "s": "D"
      },
      {
        "w": "Criativo",
        "s": "I"
      },
      {
        "w": "Companheiro",
        "s": "S"
      },
      {
        "w": "Prudente",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb42",
    "words": [
      {
        "w": "Rápido",
        "s": "D"
      },
      {
        "w": "Empático",
        "s": "I"
      },
      {
        "w": "Leal",
        "s": "S"
      },
      {
        "w": "Perfeccionista",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb43",
    "words": [
      {
        "w": "Empreendedor",
        "s": "D"
      },
      {
        "w": "Inspirador",
        "s": "I"
      },
      {
        "w": "Protetor",
        "s": "S"
      },
      {
        "w": "Organizado",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb44",
    "words": [
      {
        "w": "Conquistador",
        "s": "D"
      },
      {
        "w": "Divertido",
        "s": "I"
      },
      {
        "w": "Tolerante",
        "s": "S"
      },
      {
        "w": "Metódico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb45",
    "words": [
      {
        "w": "Combativo",
        "s": "D"
      },
      {
        "w": "Caloroso",
        "s": "I"
      },
      {
        "w": "Estável",
        "s": "S"
      },
      {
        "w": "Crítico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb46",
    "words": [
      {
        "w": "Focado em poder",
        "s": "D"
      },
      {
        "w": "Focado em relações",
        "s": "I"
      },
      {
        "w": "Focado em estabilidade",
        "s": "S"
      },
      {
        "w": "Focado em dados",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb47",
    "words": [
      {
        "w": "Firme",
        "s": "D"
      },
      {
        "w": "Simpático",
        "s": "I"
      },
      {
        "w": "Paciente",
        "s": "S"
      },
      {
        "w": "Exato",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb48",
    "words": [
      {
        "w": "Dinâmico",
        "s": "D"
      },
      {
        "w": "Sociável",
        "s": "I"
      },
      {
        "w": "Fiel",
        "s": "S"
      },
      {
        "w": "Sistemático",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb49",
    "words": [
      {
        "w": "Proativo",
        "s": "D"
      },
      {
        "w": "Espontâneo",
        "s": "I"
      },
      {
        "w": "Tranquilo",
        "s": "S"
      },
      {
        "w": "Detalhista",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb50",
    "words": [
      {
        "w": "Desafiador",
        "s": "D"
      },
      {
        "w": "Alegre",
        "s": "I"
      },
      {
        "w": "Equilibrado",
        "s": "S"
      },
      {
        "w": "Lógico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb51",
    "words": [
      {
        "w": "Pragmático",
        "s": "D"
      },
      {
        "w": "Entusiasta",
        "s": "I"
      },
      {
        "w": "Solidário",
        "s": "S"
      },
      {
        "w": "Analítico",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb52",
    "words": [
      {
        "w": "Autônomo",
        "s": "D"
      },
      {
        "w": "Comunicador",
        "s": "I"
      },
      {
        "w": "Acolhedor",
        "s": "S"
      },
      {
        "w": "Disciplinado",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb53",
    "words": [
      {
        "w": "Realizador",
        "s": "D"
      },
      {
        "w": "Cativante",
        "s": "I"
      },
      {
        "w": "Constante",
        "s": "S"
      },
      {
        "w": "Meticuloso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb54",
    "words": [
      {
        "w": "Incisivo",
        "s": "D"
      },
      {
        "w": "Positivo",
        "s": "I"
      },
      {
        "w": "Confiável",
        "s": "S"
      },
      {
        "w": "Rigoroso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb55",
    "words": [
      {
        "w": "Determinado",
        "s": "D"
      },
      {
        "w": "Otimista",
        "s": "I"
      },
      {
        "w": "Paciente",
        "s": "S"
      },
      {
        "w": "Cauteloso",
        "s": "C"
      }
    ]
  },
  {
    "id": "fb56",
    "words": [
      {
        "w": "Focado em resultados",
        "s": "D"
      },
      {
        "w": "Carismático",
        "s": "I"
      },
      {
        "w": "Estável",
        "s": "S"
      },
      {
        "w": "Preciso",
        "s": "C"
      }
    ]
  }
];

export const SITU_BANK: SituQuestion[] = [
  {
    "id": "sb1",
    "q": "Diante de um prazo apertado que sua equipe está com dificuldades para cumprir, você geralmente:",
    "opts": [
      {
        "t": "Assume o comando, toma decisões rápidas e pressiona até a entrega",
        "s": "D"
      },
      {
        "t": "Mobiliza todos com energia contagiante e mantém a moral alta",
        "s": "I"
      },
      {
        "t": "Mantém a serenidade, apoia a equipe e trabalha de forma constante",
        "s": "S"
      },
      {
        "t": "Analisa os gargalos e constrói um plano estruturado de recuperação",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb2",
    "q": "Um colega questiona publicamente sua ideia em uma reunião. Seu primeiro impulso é:",
    "opts": [
      {
        "t": "Defender seu posicionamento com firmeza — você confia em seus argumentos",
        "s": "D"
      },
      {
        "t": "Engajar a discussão com entusiasmo e buscar pontos de consenso",
        "s": "I"
      },
      {
        "t": "Ouvir atentamente e responder com diplomacia e calma",
        "s": "S"
      },
      {
        "t": "Pedir mais dados antes de formular ou consolidar sua resposta",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb3",
    "q": "Você é encarregado de liderar um projeto sem diretrizes claras definidas. Você:",
    "opts": [
      {
        "t": "Define os objetivos por conta própria e começa a agir imediatamente",
        "s": "D"
      },
      {
        "t": "Engaja o time e realiza um brainstorming aberto de ideias criativas",
        "s": "I"
      },
      {
        "t": "Alinha expectativas com os principais envolvidos antes de se comprometer",
        "s": "S"
      },
      {
        "t": "Pesquisa a fundo e elabora um planejamento detalhado primeiro",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb4",
    "q": "Quando surge um conflito interpessoal entre dois membros da sua equipe, você:",
    "opts": [
      {
        "t": "Aborda o assunto diretamente e exige uma solução rápida",
        "s": "D"
      },
      {
        "t": "Conversa com ambos informalmente para restaurar o clima positivo",
        "s": "I"
      },
      {
        "t": "Ouve os dois lados pacientemente e busca uma solução justa e harmoniosa",
        "s": "S"
      },
      {
        "t": "Examina os fatos com imparcialidade e propõe regras claras de convívio",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb5",
    "q": "Ao receber um feedback negativo sobre seu desempenho, sua reação imediata é:",
    "opts": [
      {
        "t": "Contestar com fatos e resultados ou focar na superação imediata",
        "s": "D"
      },
      {
        "t": "Sentir o impacto emocional, mas buscar manter o otimismo na relação",
        "s": "I"
      },
      {
        "t": "Refletir internamente e buscar entender como melhorar sem criar atrito",
        "s": "S"
      },
      {
        "t": "Solicitar exemplos específicos e analisar os critérios com precisão",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb6",
    "q": "Seu time precisa escolher rapidamente entre duas opções estratégicas. Você prefere:",
    "opts": [
      {
        "t": "Bater o martelo rápido para colocar as coisas em movimento",
        "s": "D"
      },
      {
        "t": "Conversar abertamente com o time e sentir a energia em torno de cada opção",
        "s": "I"
      },
      {
        "t": "Buscar um consenso em que todos se sintam confortáveis",
        "s": "S"
      },
      {
        "t": "Elaborar uma matriz comparativa detalhada de prós e contras",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb7",
    "q": "Ao negociar com um cliente ou fornecedor difícil, seu estilo é:",
    "opts": [
      {
        "t": "Firme, direto e orientado a fechar o melhor acordo rapidamente",
        "s": "D"
      },
      {
        "t": "Empático, carismático e focado em construir um bom relacionamento",
        "s": "I"
      },
      {
        "t": "Paciente, ouvindo todas as demandas para criar um acordo sustentável",
        "s": "S"
      },
      {
        "t": "Fundamentado em dados, cláusulas bem definidas e argumentos objetivos",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb8",
    "q": "Em um projeto que sofreu uma mudança inesperada de escopo, você:",
    "opts": [
      {
        "t": "Ajusta a rota no ato e segue em frente sem perder tempo",
        "s": "D"
      },
      {
        "t": "Ajuda o time a enxergar as novas oportunidades criadas pela mudança",
        "s": "I"
      },
      {
        "t": "Pede um momento para reequilibrar a rotina e acolher o impacto no time",
        "s": "S"
      },
      {
        "t": "Revisa todos os documentos, cronogramas e processos afetados",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb9",
    "q": "Ao planejar sua semana de trabalho, você costuma:",
    "opts": [
      {
        "t": "Focar prioritariamente nas metas de maior impacto e resultado",
        "s": "D"
      },
      {
        "t": "Deixar espaço livre para conversas, parcerias e imprevistos criativos",
        "s": "I"
      },
      {
        "t": "Seguir uma rotina previsível, equilibrada e consistente",
        "s": "S"
      },
      {
        "t": "Estruturar cada tarefa com critérios, prazos e métodos rigorosos",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb10",
    "q": "Em uma reunião de diretoria com muitas opiniões divergentes, você:",
    "opts": [
      {
        "t": "Corta o debate quando fica prolixo e propõe uma decisão objetiva",
        "s": "D"
      },
      {
        "t": "Usa seu entusiasmo para unir o grupo em torno de uma visão inspiradora",
        "s": "I"
      },
      {
        "t": "Trabalha nos bastidores para aproximar as pessoas e manter a harmonia",
        "s": "S"
      },
      {
        "t": "Apresenta relatórios e números concretos para subsidiar a escolha",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb11",
    "q": "Ao delegar uma tarefa essencial para um colaborador, você tende a:",
    "opts": [
      {
        "t": "Definir o resultado final desejado e dar total liberdade sobre como fazer",
        "s": "D"
      },
      {
        "t": "Explicar o propósito, empolgar a pessoa e se colocar à disposição",
        "s": "I"
      },
      {
        "t": "Explicar o passo a passo com calma e oferecer suporte constante",
        "s": "S"
      },
      {
        "t": "Fornecer diretrizes detalhadas, padrões de qualidade e critérios de conferência",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb12",
    "q": "Se pudesse desenhar seu ambiente ideal de trabalho, ele seria:",
    "opts": [
      {
        "t": "Ágil, desafiador e com foco em alta performance e resultados",
        "s": "D"
      },
      {
        "t": "Descontraído, colaborativo, estimulante e cheio de novas conexões",
        "s": "I"
      },
      {
        "t": "Estável, harmonioso, acolhedor e com papéis bem definidos",
        "s": "S"
      },
      {
        "t": "Organizado, focado, estruturado e com padrões elevados de qualidade",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb13",
    "q": "Ao priorizar uma lista extensa de afazeres, seu critério principal é:",
    "opts": [
      {
        "t": "Ir direto para os itens de maior impacto no resultado",
        "s": "D"
      },
      {
        "t": "Iniciar pelas atividades que envolvem interação com outras pessoas",
        "s": "I"
      },
      {
        "t": "Trabalhar sistematicamente em uma ordem constante e equilibrada",
        "s": "S"
      },
      {
        "t": "Organizar por complexidade e planejar criteriosamente antes de começar",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb14",
    "q": "Em uma reunião que perdeu o foco e está dispersa, você:",
    "opts": [
      {
        "t": "Intervém de forma firme e redireciona o grupo de volta à pauta",
        "s": "D"
      },
      {
        "t": "Usa bom humor e energia para recuperar a atenção de todos",
        "s": "I"
      },
      {
        "t": "Aguarda com paciência até que o grupo retome o rumo naturalmente",
        "s": "S"
      },
      {
        "t": "Aponta os objetivos previstos na pauta e reorganiza a discussão",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb15",
    "q": "Ao tomar uma decisão pessoal importante, você costuma:",
    "opts": [
      {
        "t": "Decidir rapidamente confiando em seu instinto e experiência prática",
        "s": "D"
      },
      {
        "t": "Conversar com pessoas de confiança para ouvir diferentes pontos de vista",
        "s": "I"
      },
      {
        "t": "Levar o tempo necessário para garantir que todos fiquem bem com isso",
        "s": "S"
      },
      {
        "t": "Pesquisar todas as alternativas exaustivamente antes de definir",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb16",
    "q": "Se um projeto pelo qual você lutou não traz os resultados esperados, você:",
    "opts": [
      {
        "t": "Assume a responsabilidade de imediato e parte logo para a próxima jogada",
        "s": "D"
      },
      {
        "t": "Sente o baque emocionalmente, mas mantém o otimismo com o aprendizado",
        "s": "I"
      },
      {
        "t": "Reflete em silêncio e sente o peso de não ter atendido às expectativas",
        "s": "S"
      },
      {
        "t": "Conduz uma análise minuciosa pós-morte para entender cada variável do erro",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb17",
    "q": "Ao ingressar em uma nova equipe de trabalho, você costuma:",
    "opts": [
      {
        "t": "Estabelecer seu valor rapidamente e buscar logo entregas expressivas",
        "s": "D"
      },
      {
        "t": "Conectar-se com todos e construir relacionamentos calorosos rapidamente",
        "s": "I"
      },
      {
        "t": "Observar a dinâmica do grupo e integrar-se de maneira gradual",
        "s": "S"
      },
      {
        "t": "Entender os processos e padrões a fundo antes de contribuir plenamente",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb18",
    "q": "Ao receber um e-mail longo e complexo com várias solicitações, você:",
    "opts": [
      {
        "t": "Passa o olho nos pontos principais e responde objetivamente",
        "s": "D"
      },
      {
        "t": "Lê e prefere ligar ou conversar pessoalmente para alinhar",
        "s": "I"
      },
      {
        "t": "Lê com atenção e redige uma resposta atenciosa e equilibrada",
        "s": "S"
      },
      {
        "t": "Lê palavra por palavra, marca os tópicos e responde item por item",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb19",
    "q": "Sob estresse intenso ou pressão extrema, você tende a:",
    "opts": [
      {
        "t": "Tornar-se mais controlador, impaciente e focado unicamente no resultado",
        "s": "D"
      },
      {
        "t": "Ficar mais expansivo, disperso ou excessivamente emotivo",
        "s": "I"
      },
      {
        "t": "Recolher-se internamente e demonstrar resistência silenciosa",
        "s": "S"
      },
      {
        "t": "Analisar excessivamente e travar diante do excesso de detalhes",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb20",
    "q": "Sua definição de um dia produtivo e bem-sucedido no trabalho é:",
    "opts": [
      {
        "t": "Concluir metas relevantes e ver avanços concretos e palpáveis",
        "s": "D"
      },
      {
        "t": "Ter conversas estimulantes, conexões genuínas e troca de ideias",
        "s": "I"
      },
      {
        "t": "Cumprir seus compromissos com segurança, estabilidade e sem surpresas",
        "s": "S"
      },
      {
        "t": "Realizar entregas impecáveis, precisas e que atendam aos melhores padrões",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb21",
    "q": "Uma decisão crítica precisa ser tomada com informações incompletas. Você:",
    "opts": [
      {
        "t": "Decide na hora — se for necessário, ajusta a rota no caminho",
        "s": "D"
      },
      {
        "t": "Consulta rapidamente colegas de confiança e decide em conjunto",
        "s": "I"
      },
      {
        "t": "Prefere esperar um pouco mais de clareza — não há por que correr riscos",
        "s": "S"
      },
      {
        "t": "Mapeia o que é conhecido versus o que é incerto antes de dar um passo",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb22",
    "q": "Sua equipe repetidamente deixa passar pequenos erros de qualidade. Você:",
    "opts": [
      {
        "t": "Estabelece um padrão inegociável e cobra responsabilidade de forma assertiva",
        "s": "D"
      },
      {
        "t": "Motiva a equipe demonstrando por que a qualidade é motivo de orgulho",
        "s": "I"
      },
      {
        "t": "Trabalha lado a lado com eles com paciência para elevar o nível das entregas",
        "s": "S"
      },
      {
        "t": "Cria um checklist rigoroso e um procedimento padronizado de validação",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb23",
    "q": "Você recebe um desafio criativo amplo, sem limitações ou instruções. Você:",
    "opts": [
      {
        "t": "Avança rápido e cria uma proposta ousada, mesmo que em versão preliminar",
        "s": "D"
      },
      {
        "t": "Ideia livremente e engaja outras pessoas para abraçar sua visão",
        "s": "I"
      },
      {
        "t": "Trabalha de maneira metódica, construindo algo seguro e consistente",
        "s": "S"
      },
      {
        "t": "Pesquisa benchmarks a fundo para criar algo muito bem fundamentado",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb24",
    "q": "Um processo tradicional da empresa está gerando gargalos e ineficiência. Você:",
    "opts": [
      {
        "t": "Descarta o processo antigo e implementa uma solução melhor de imediato",
        "s": "D"
      },
      {
        "t": "Entusiasma a equipe sobre as vantagens de uma nova forma de trabalhar",
        "s": "I"
      },
      {
        "t": "Sugere melhorias com cautela, preservando a estabilidade da operação",
        "s": "S"
      },
      {
        "t": "Documenta detalhadamente as falhas e projeta uma reformulação metódica",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb25",
    "q": "Ao organizar um evento ou comemoração para a equipe, seu foco é:",
    "opts": [
      {
        "t": "Definir o objetivo, delegar funções e garantir que saia no prazo",
        "s": "D"
      },
      {
        "t": "Garantir que seja alegre, marcante, divertido e integrador",
        "s": "I"
      },
      {
        "t": "Certificar-se de que todos se sintam incluídos, confortáveis e acolhidos",
        "s": "S"
      },
      {
        "t": "Cuidar minuciosamente de cada detalhe da logística para que nada falhe",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb26",
    "q": "Você discorda expressamente de uma decisão tomada pela alta liderança. Você:",
    "opts": [
      {
        "t": "Questiona abertamente e defende sua visão com firmeza e segurança",
        "s": "D"
      },
      {
        "t": "Conversa com colegas e aliados para construir apoio a uma proposta alternativa",
        "s": "I"
      },
      {
        "t": "Aceita a diretriz e busca trabalhar da melhor forma dentro do que foi decidido",
        "s": "S"
      },
      {
        "t": "Solicita uma reunião para apresentar dados, fatos e relatórios consistentes",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb27",
    "q": "Uma demanda urgente e de alta prioridade cai na sua mesa no final do dia. Você:",
    "opts": [
      {
        "t": "Começa imediatamente e vai até o fim sem hesitar para deixá-la resolvida",
        "s": "D"
      },
      {
        "t": "Chama um colega para dividir a tarefa e trabalharem juntos no desafio",
        "s": "I"
      },
      {
        "t": "Analisa como encaixar a entrega sem comprometer as rotinas em andamento",
        "s": "S"
      },
      {
        "t": "Avalia minuciosamente todos os requisitos técnicos antes de iniciar",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb28",
    "q": "Quando um colaborador do time apresenta baixo desempenho contínuo, você:",
    "opts": [
      {
        "t": "Tem uma conversa franca e imediata sobre expectativas e metas não atingidas",
        "s": "D"
      },
      {
        "t": "Procura entender o que o motiva e oferece orientação e incentivo positivo",
        "s": "I"
      },
      {
        "t": "Faz um alinhamento individual reservado com paciência e apoio contínuo",
        "s": "S"
      },
      {
        "t": "Registra as inconsistências e estabelece um plano estruturado de melhoria",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb29",
    "q": "Você precisa apresentar uma proposta sobre a qual ainda tem dúvidas. Você:",
    "opts": [
      {
        "t": "Apresenta com confiança e determinação — a postura firme faz a diferença",
        "s": "D"
      },
      {
        "t": "Conduz com energia e entusiasmo, envolvendo o público na conversa",
        "s": "I"
      },
      {
        "t": "Prepara-se com cuidado e expõe os pontos com prudência e transparência",
        "s": "S"
      },
      {
        "t": "Pede mais prazo para aprofundar os dados e fortalecer a fundamentação",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb30",
    "q": "Seu gestor delega uma missão com escopo vago e muita autonomia. Você:",
    "opts": [
      {
        "t": "Toma a frente de imediato e estabelece seus próprios critérios de sucesso",
        "s": "D"
      },
      {
        "t": "Fica empolgado e explora o maior número possível de possibilidades criativas",
        "s": "I"
      },
      {
        "t": "Faz perguntas de alinhamento antes de se comprometer com um caminho",
        "s": "S"
      },
      {
        "t": "Estrutura o escopo e as premissas em detalhes antes de dar início",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb31",
    "q": "Quando o cronograma de uma entrega importante começa a atrasar, sua primeira ação é:",
    "opts": [
      {
        "t": "Redefinir o plano de ação na hora e cobrar maior ritmo da equipe",
        "s": "D"
      },
      {
        "t": "Reanimar a equipe e resgatar a confiança coletiva na entrega",
        "s": "I"
      },
      {
        "t": "Identificar quem precisa de suporte e oferecer ajuda com tranquilidade",
        "s": "S"
      },
      {
        "t": "Investigar a causa raiz do desvio e refazer o cronograma com margens seguras",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb32",
    "q": "Você descobre que um colega fez críticas ao seu trabalho pelas suas costas. Você:",
    "opts": [
      {
        "t": "Procura a pessoa diretamente e esclarece o assunto cara a cara",
        "s": "D"
      },
      {
        "t": "Conversa com colegas em comum para entender o contexto da situação",
        "s": "I"
      },
      {
        "t": "Deixa a poeira baixar e foca em preservar a boa convivência",
        "s": "S"
      },
      {
        "t": "Avalia seu próprio trabalho com imparcialidade para checar se a crítica procede",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb33",
    "q": "Um cliente solicita algo que parece impraticável ou inviável. Você:",
    "opts": [
      {
        "t": "Informa com franqueza o que é viável e o que não será possível fazer",
        "s": "D"
      },
      {
        "t": "Investiga caminhos criativos — pode haver uma forma inovadora de atender",
        "s": "I"
      },
      {
        "t": "Ouve com atenção total antes de apresentar uma resposta calma e equilibrada",
        "s": "S"
      },
      {
        "t": "Avalia minuciosamente a viabilidade técnica e financeira antes de responder",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb34",
    "q": "Ao receber e integrar um novo colega na equipe, você costuma:",
    "opts": [
      {
        "t": "Alinhar as expectativas de desempenho imediatamente e colocá-lo em ação",
        "s": "D"
      },
      {
        "t": "Apresentá-lo a todos no escritório e criar um clima de boas-vindas caloroso",
        "s": "I"
      },
      {
        "t": "Explicar as atividades passo a passo, respeitando o tempo de aprendizado dele",
        "s": "S"
      },
      {
        "t": "Entregar documentações, manuais de processo e dar tempo para ele estudar",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb35",
    "q": "Você tem duas prioridades concorrentes com o mesmo nível de urgência. Você:",
    "opts": [
      {
        "t": "Escolhe rapidamente a de maior impacto e foca com intensidade nela",
        "s": "D"
      },
      {
        "t": "Conversa com os principais envolvidos para chegar a um alinhamento conjunto",
        "s": "I"
      },
      {
        "t": "Trabalha em ambas em paralelo de forma cadenciada e cuidadosa",
        "s": "S"
      },
      {
        "t": "Analisa o impacto e o retorno de cada uma antes de alocar seu tempo",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb36",
    "q": "Durante um período de reestruturação e incerteza na empresa, você costuma:",
    "opts": [
      {
        "t": "Focar naquilo que está sob seu controle e seguir avançando com determinação",
        "s": "D"
      },
      {
        "t": "Manter o ânimo do time elevado e espalhar mensagens de otimismo",
        "s": "I"
      },
      {
        "t": "Transmitir serenidade e segurança para as pessoas ao seu redor",
        "s": "S"
      },
      {
        "t": "Buscar dados e informações concretas para entender o cenário com exatidão",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb37",
    "q": "Ao conduzir um projeto com muitas partes interessadas e opiniões distintas, você:",
    "opts": [
      {
        "t": "Dita a direção final com segurança e não deixa o processo se arrastar",
        "s": "D"
      },
      {
        "t": "Facilita conexões e faz com que todos se sintam animados com a visão",
        "s": "I"
      },
      {
        "t": "Garante que todas as vozes sejam acolhidas para construir uma solução estável",
        "s": "S"
      },
      {
        "t": "Documenta todos os acordos por escrito com especificações minuciosas",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb38",
    "q": "Em um momento de celebração por uma grande conquista coletiva, você prefere:",
    "opts": [
      {
        "t": "Comemorar rapidamente e já lançar o próximo desafio ambicioso",
        "s": "D"
      },
      {
        "t": "Fazer uma grande festa, confraternizar e brindar com todo o time",
        "s": "I"
      },
      {
        "t": "Aproveitar o momento em paz com as pessoas próximas que ajudaram",
        "s": "S"
      },
      {
        "t": "Reconhecer a precisão da entrega e a qualidade dos processos executados",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb39",
    "q": "Quando alguém propõe uma ideia muito inovadora, mas sem comprovação, você:",
    "opts": [
      {
        "t": "Topa testar rápido — se falhar, aprende e corrige na prática",
        "s": "D"
      },
      {
        "t": "Empolga-se com o potencial e começa a vislumbrar as possibilidades",
        "s": "I"
      },
      {
        "t": "Prefere observar como isso afeta a rotina atual antes de implementar",
        "s": "S"
      },
      {
        "t": "Solicita estudos, cases e métricas que comprovem a consistência da ideia",
        "s": "C"
      }
    ]
  },
  {
    "id": "sb40",
    "q": "Seu principal motor diário que mantém sua energia em alta no trabalho é:",
    "opts": [
      {
        "t": "Alcançar vitórias expressivas e superar grandes obstáculos",
        "s": "D"
      },
      {
        "t": "Construir conexões significativas, influenciar e inspirar pessoas",
        "s": "I"
      },
      {
        "t": "Fazer parte de uma equipe unida em um ambiente seguro e de cooperação",
        "s": "S"
      },
      {
        "t": "Entregar projetos com excelência técnica, domínio e precisão impecável",
        "s": "C"
      }
    ]
  }
];

export const AGREE_BANK: AgreeQuestion[] = [
  {
    "id": "ab1",
    "stmt": "Prefiro estar no comando e acho natural assumir a liderança das situações.",
    "s": "D"
  },
  {
    "id": "ab2",
    "stmt": "Gosto de conhecer pessoas novas e raramente me sinto constrangido em ambientes sociais.",
    "s": "I"
  },
  {
    "id": "ab3",
    "stmt": "Gosto de coisas bem definidas e sinto desconforto quando planos mudam de repente.",
    "s": "S"
  },
  {
    "id": "ab4",
    "stmt": "Prefiro fazer algo perfeitamente correto a fazer correndo apenas para entregar rápido.",
    "s": "C"
  },
  {
    "id": "ab5",
    "stmt": "Fico genuinamente incomodado com pessoas lentas e indecisas.",
    "s": "D"
  },
  {
    "id": "ab6",
    "stmt": "Preciso de elogios e reconhecimento com frequência para me manter altamente motivado.",
    "s": "I"
  },
  {
    "id": "ab7",
    "stmt": "Sou profundamente leal às pessoas e às organizações com as quais me comprometo.",
    "s": "S"
  },
  {
    "id": "ab8",
    "stmt": "Reviso meu trabalho várias vezes antes de compartilhá-lo com qualquer pessoa.",
    "s": "C"
  },
  {
    "id": "ab9",
    "stmt": "Gosto de ambientes competitivos e sob pressão, onde vencer faz a diferença.",
    "s": "D"
  },
  {
    "id": "ab10",
    "stmt": "Geralmente sou o primeiro a puxar conversa quando estou em um grupo novo.",
    "s": "I"
  },
  {
    "id": "ab11",
    "stmt": "Acho muito difícil dizer 'não' para pessoas que pedem a minha ajuda.",
    "s": "S"
  },
  {
    "id": "ab12",
    "stmt": "Fico incomodado quando pessoas tomam decisões baseadas puramente em intuição e sem dados.",
    "s": "C"
  },
  {
    "id": "ab13",
    "stmt": "Prefiro dizer a verdade nua e crua a amenizar a mensagem para proteger sentimentos.",
    "s": "D"
  },
  {
    "id": "ab14",
    "stmt": "Fico entediado com facilidade quando a rotina envolve muito trabalho solitário e pouca interação.",
    "s": "I"
  },
  {
    "id": "ab15",
    "stmt": "Prefiro uma rotina estável e previsível a um ambiente caótico cheio de surpresas constantes.",
    "s": "S"
  },
  {
    "id": "ab16",
    "stmt": "Acredito que sempre existe uma maneira correta e precisa de fazer as coisas.",
    "s": "C"
  },
  {
    "id": "ab17",
    "stmt": "Sinto-me energizado ao assumir riscos que a maioria das pessoas hesitaria em aceitar.",
    "s": "D"
  },
  {
    "id": "ab18",
    "stmt": "Sou bom em convencer as pessoas a apoiarem minhas ideias e projetos.",
    "s": "I"
  },
  {
    "id": "ab19",
    "stmt": "Evito confrontos sempre que possível e valorizo a harmonia acima da disputa.",
    "s": "S"
  },
  {
    "id": "ab20",
    "stmt": "Presto atenção em pequenos detalhes e inconsistências que a maioria das pessoas não nota.",
    "s": "C"
  },
  {
    "id": "ab21",
    "stmt": "Fico impaciente em reuniões que demoram muito para chegar a uma decisão concreta.",
    "s": "D"
  },
  {
    "id": "ab22",
    "stmt": "Gosto de ser o centro das atenções em momentos sociais ou comemorações.",
    "s": "I"
  },
  {
    "id": "ab23",
    "stmt": "Prefiro me aprofundar em relacionamentos de longo prazo a ter muitos contatos superficiais.",
    "s": "S"
  },
  {
    "id": "ab24",
    "stmt": "Tenho grande dificuldade em aceitar trabalhos que não atinjam meus padrões de qualidade.",
    "s": "C"
  },
  {
    "id": "ab25",
    "stmt": "Quando alguém me diz que algo é impossível, isso me motiva ainda mais a provar o contrário.",
    "s": "D"
  },
  {
    "id": "ab26",
    "stmt": "Costumo tomar decisões com base no entusiasmo e no impacto humano, e não apenas na lógica fria.",
    "s": "I"
  },
  {
    "id": "ab27",
    "stmt": "As pessoas costumam me descrever como alguém calmo, paciente e bom ouvinte.",
    "s": "S"
  },
  {
    "id": "ab28",
    "stmt": "Prefiro trabalhar de forma independente, onde eu possa garantir precisão absoluta.",
    "s": "C"
  },
  {
    "id": "ab29",
    "stmt": "Não tenho receio de discordar abertamente de autoridades ou superiores quando discordo deles.",
    "s": "D"
  },
  {
    "id": "ab30",
    "stmt": "Consigo motivar uma equipe desanimada e devolver a energia ao grupo.",
    "s": "I"
  },
  {
    "id": "ab31",
    "stmt": "Mudanças repentinas no trabalho me causam estresse considerável.",
    "s": "S"
  },
  {
    "id": "ab32",
    "stmt": "Acredito que procedimentos e normas existem por razões fundamentais e devem ser seguidos.",
    "s": "C"
  },
  {
    "id": "ab33",
    "stmt": "Foco muito mais no destino final do que nos detalhes do caminho até lá.",
    "s": "D"
  },
  {
    "id": "ab34",
    "stmt": "Fico desconfortável em ambientes formais e rígidos, onde não há espaço para espontaneidade.",
    "s": "I"
  },
  {
    "id": "ab35",
    "stmt": "Prefiro dar suporte e contribuir nos bastidores a me expor na linha de frente.",
    "s": "S"
  },
  {
    "id": "ab36",
    "stmt": "Analiso os riscos e cenários negativos com cuidado antes de assumir qualquer compromisso sério.",
    "s": "C"
  },
  {
    "id": "ab37",
    "stmt": "Prefiro liderar projetos a seguir orientações estabelecidas por terceiros.",
    "s": "D"
  },
  {
    "id": "ab38",
    "stmt": "Costumo agir por impulso ou intuição quando uma oportunidade empolgante aparece.",
    "s": "I"
  },
  {
    "id": "ab39",
    "stmt": "Gosto de ajudar os colegas a concluírem suas tarefas, mesmo que isso aumente minha carga.",
    "s": "S"
  },
  {
    "id": "ab40",
    "stmt": "Prefiro ter 100% de certeza antes de dar uma resposta definitiva sobre qualquer assunto.",
    "s": "C"
  }
];

export const PROFILES: Record<DiscStyle, DiscProfile> = {
  "D": {
    "summary": "Você é focado em resultados, decisivo e direto. Prospera diante de desafios, age com velocidade e não hesita em tomar decisões difíceis. Lidera pelo exemplo na linha de frente e espera comprometimento e ritmo elevado de todos.",
    "strengths": [
      "Toma decisões rápidas e corajosas sob pressão",
      "Conduz projetos até a linha de chegada com determinação",
      "Estabelece metas ambiciosas e planos de alto impacto",
      "Combate o comodismo e questiona a inércia",
      "Assume total responsabilidade e prestação de contas"
    ],
    "comms": [
      "Seja direto — vá ao ponto principal sem rodeios",
      "Concentre-se nos resultados e impactos estratégicos",
      "Evite mensagens longas ou excessivamente suavizadas",
      "Apresente opções com autonomia, e não ordens impositivas",
      "Respeite o tempo — mantenha reuniões ágeis e focadas"
    ],
    "commsDo": [
      "Seja conciso, assertivo e foque na 'foto geral' (bottom line)",
      "Apresente soluções e alternativas prontas em vez de problemas abertos",
      "Destaque prazos, metas atingíveis e impacto no negócio",
      "Permita que ele participe da tomada de decisões-chave",
      "Seja profissional e objetivo nas interações"
    ],
    "commsDont": [
      "Não faça introduções intermináveis ou detalhes irrelevantes",
      "Não imponha regras sem justificativa lógica e de negócios",
      "Não hesite ou demonstre insegurança excessiva ao apresentar ideias",
      "Não tome decisões por ele sobre sua área de responsabilidade",
      "Não leve a franqueza dele para o lado pessoal"
    ],
    "stress": "Sob estresse intenso, pessoas com alto D podem se tornar excessivamente controladoras, impacientes e ríspidas, atropelando colegas e tomando decisões precipitadas.",
    "underPressure": "Torna-se impaciente, foca exclusivamente na velocidade da execução e pode soar agressivo ou insensível aos sentimentos dos outros.",
    "leadership": "Comando e direcionamento. Estabelece expectativas elevadas, delega resultados em vez de métodos e imprime forte senso de urgência. Precisa exercitar a paciência e a escuta ativa.",
    "motivation": "Autonomia, poder de decisão, metas desafiadoras e resultados visíveis.",
    "motivators": [
      "Alcançar metas desafiadoras e tangíveis",
      "Ter autonomia total para conduzir projetos e equipes",
      "Ambientes dinâmicos com ritmo acelerado de entrega",
      "Oportunidades constantes de crescimento e liderança",
      "Competição saudável e superação de obstáculos complexos"
    ],
    "demotivators": [
      "Microgerenciamento e falta de autoridade para decidir",
      "Processos burocráticos lentos e reuniões sem objetivo claro",
      "Falta de desafios ou tarefas puramente repetitivas",
      "Pessoas procrastinadoras ou indecisas na equipe",
      "Sensação de perda de controle sobre os rumos do projeto"
    ],
    "environment": "Competitivo, dinâmico, com autoridade real e metas claras.",
    "teamRole": "Condutor — dita o ritmo, impulsiona a execução e cobra responsabilidade de todos.",
    "conflict": "Enfrenta diretamente e busca resolução ágil.",
    "change": "Impulsiona a mudança — frequentemente é quem toma a iniciativa.",
    "decision": "Rápida e ousada — age pelo instinto e foco inabalável no objetivo.",
    "fears": [
      "Perder o controle sobre situações e resultados",
      "Ser manipulado ou enganado",
      "Aparecer fraco ou vulnerável perante outros",
      "Falhar em atingir metas ou ser visto como ineficiente"
    ],
    "valueToTeam": [
      "Inicia ações imediatas e supera paralisias de análise",
      "Mantém o time focado no resultado final",
      "Enfrenta conversas e decisões difíceis sem hesitar",
      "Protege e defende as entregas da equipe com vigor"
    ],
    "develop": [
      "Praticar a escuta ativa antes de formular respostas imediatas",
      "Ouvir as perspectivas dos estilos S e C antes de decisões críticas",
      "Refletir sobre o impacto das decisões nas pessoas da equipe antes de agir",
      "Reconhecer o esforço do time, e não apenas o resultado numérico",
      "Aceitar que certos processos exigem tempo e maturação coletiva"
    ]
  },
  "I": {
    "summary": "Você é entusiasmado, focado em pessoas e altamente persuasivo. Energiza equipes, constrói pontes e relacionamentos com facilidade e irradia um otimismo contagiante que mobiliza as pessoas para a ação.",
    "strengths": [
      "Cria empatia, conexão e confiança com naturalidade",
      "Inspira e motiva outras pessoas com facilidade",
      "Traz energia criativa e ideias inovadoras para os desafios",
      "Comunica-se com calor humano, carisma e convicção",
      "Mantém o moral e o ânimo elevados mesmo sob pressão"
    ],
    "comms": [
      "Seja caloroso, entusiasmado e próximo",
      "Reserve espaço para conexão e interação interpessoal",
      "Reconhece e celebre ideias e conquistas publicamente",
      "Evite comunicações frias ou focadas apenas em números",
      "Ofereça reconhecimento genuíno e frequente"
    ],
    "commsDo": [
      "Seja amigável, receptivo e reserve tempo para rapport social",
      "Permita espaço para brainstorm de ideias e visão de futuro",
      "Elogie em público e valorize sua capacidade criativa",
      "Use narrativas envolventes e linguagem positiva",
      "Formalize combinações por escrito após a conversa verbal"
    ],
    "commsDont": [
      "Não seja excessivamente formal, frio ou impessoal",
      "Não o bombardeie com planilhas densas de imediato sem contexto",
      "Não ignore seu entusiasmo ou corte ideias abruptamente",
      "Não faça críticas destrutivas em público",
      "Não o force a trabalhar isolado por longos períodos"
    ],
    "stress": "Sob estresse, pessoas com alto I tendem a ficar desorganizadas, dispersas ou excessivamente emotivas, evitando conversas difíceis ou confrontos necessários.",
    "underPressure": "Pode se tornar impulsivo, perder a objetividade, prometer mais do que consegue cumprir e dispersar o foco do essencial.",
    "leadership": "Inspiradora. Motiva pela visão compartilhada e pelo carisma contagiante. Pode apresentar desafios com rotinas de acompanhamento e atenção a minúcias técnicas.",
    "motivation": "Reconhecimento, aprovação, relacionamento humano e liberdade criativa.",
    "motivators": [
      "Reconhecimento público de conquistas e talentos",
      "Ambientes colaborativos, participativos e divertidos",
      "Liberdade para inovar e propor novas abordagens",
      "Interação constante com clientes, parceiros e colegas",
      "Trabalhos que permitam influenciar e encantar pessoas"
    ],
    "demotivators": [
      "Ambientes burocráticos, isolados e sem interação humana",
      "Trabalhos estritamente técnicos, mecânicos ou de rotina rígida",
      "Rejeição social, desprezo ou falta de aprovação da equipe",
      "Regras engessadas que cerceiam a espontaneidade",
      "Cobranças frias baseadas apenas em checklists sem contexto"
    ],
    "environment": "Colaborativo, social e dinâmico, com rica troca de ideias e flexibilidade.",
    "teamRole": "Influenciador — molda opiniões, engaja a equipe e vende com paixão a visão do projeto.",
    "conflict": "Suaviza o clima — busca harmonia e tende a evitar atritos diretos.",
    "change": "Abraça com entusiasmo — muitas vezes torna-se o maior promotor da mudança.",
    "decision": "Otimista e rápida — guiada pelas pessoas, intuição e impacto interpessoal.",
    "fears": [
      "Rejeição social e exclusão da equipe",
      "Perder a aprovação, o carinho e o respeito dos colegas",
      "Trabalhos rotineiros que gerem tédio e invisibilidade",
      "Ambientes tensos e com animosidade entre pessoas"
    ],
    "valueToTeam": [
      "Mantém o moral e a união elevados mesmo em momentos difíceis",
      "Facilita conexões e quebra o gelo com novos membros",
      "Gera ideias inovadoras fora da caixa",
      "Comunica visões e engaja clientes e parceiros externos"
    ],
    "develop": [
      "Desenvolver disciplina na entrega e cumprimento rigoroso de prazos",
      "Praticar o fornecimento de feedbacks difíceis de forma direta e construtiva",
      "Fundamentar ideias com dados e fatos ao dialogar com perfis analíticos (C)",
      "Evitar assumir compromissos impulsivos sem checar a agenda real",
      "Criar rotinas e métodos organizacionais para tarefas de acompanhamento"
    ]
  },
  "S": {
    "summary": "Você é confiável, paciente e genuinamente acolhedor. É a âncora em que todos confiam — constante, leal e cuidadoso. Constrói confiança sólida através da consistência diária, e não pelo barulho.",
    "strengths": [
      "Profundamente confiável, leal e consistente",
      "Excelente ouvinte e facilitador do trabalho em equipe",
      "Gera tranquilidade e estabilidade em ambientes turbulentos",
      "Mantém a qualidade por meio de uma execução metódica e contínua",
      "Constrói relações duradouras de confiança mútua"
    ],
    "comms": [
      "Seja atencioso, sincero e demonstre empatia genuína",
      "Não pressione por decisões imediatas ou repentinas",
      "Avise sobre mudanças com antecedência e clareza",
      "Demonstre apreço genuíno pela dedicação e esforço",
      "Comunique-se com paciência, clareza e respeito ao ritmo"
    ],
    "commsDo": [
      "Seja caloroso, paciente e dê tempo para ele assimilar as mensagens",
      "Apresente planos passo a passo e explique o 'como' das coisas",
      "Valorize sua lealdade e confiabilidade nas entregas",
      "Dê aviso prévio sempre que houver mudanças na rotina",
      "Pergunte com gentileza sua opinião genuína em reuniões menores"
    ],
    "commsDont": [
      "Não seja brusco, agressivo ou impaciente na comunicação",
      "Não imponha mudanças repentinas de última hora sem aviso",
      "Não gere clima de confronto aberto ou hostilidade",
      "Não o force a tomar decisões sob pressão extrema ou gritos",
      "Não minimize a importância da harmonia e do bem-estar do grupo"
    ],
    "stress": "Sob estresse, pessoas com alto S tendem a se retrair, demonstrar resistência passiva ou guardar ressentimento, absorvendo a tensão em vez de verbalizá-la abertamente.",
    "underPressure": "Tende a se calar, hesitar, acumular sobrecarga para não incomodar os outros e resistir silenciosamente a mudanças forçadas.",
    "leadership": "Liderança servidora. Coloca o time em primeiro lugar e desenvolve confiança contínua. Pode adiar conflitos necessários por tempo demais.",
    "motivation": "Segurança, previsibilidade, sentimento de pertencimento e contribuição com propósito.",
    "motivators": [
      "Ambientes pacíficos, previsíveis e cooperativos",
      "Relações interpessoais profundas e de confiança duradoura",
      "Clareza de papéis, processos e expectativas de entrega",
      "Segurança e estabilidade profissional no longo prazo",
      "Poder ajudar o time e fazer a diferença na vida dos outros"
    ],
    "demotivators": [
      "Conflitos constantes, competitividade predatória ou fofocas",
      "Mudanças bruscas e frequentes de prioridades sem explicação",
      "Falta de empatia da liderança e pressão desmedida",
      "Insegurança quanto ao futuro da equipe ou da empresa",
      "Pressão para ser agressivo ou confrontar colegas injustamente"
    ],
    "environment": "Estável, previsível, com papéis definidos e processos claros.",
    "teamRole": "Estabilizador — sustenta a coesão da equipe, executa com constância e apoia a todos.",
    "conflict": "Evita o confronto — prioriza a harmonia e tende a absorver a tensão.",
    "change": "Resiste no início — precisa de tempo, clareza e segurança para se adaptar.",
    "decision": "Ponderada e prudente — prioriza a harmonia, a segurança e a certeza.",
    "fears": [
      "Perda de estabilidade, segurança ou harmonia do grupo",
      "Confrontos diretos, agressividade ou climas tensos",
      "Mudanças abruptas sem tempo de preparação",
      "Decepcionar as pessoas com quem tem laços de lealdade"
    ],
    "valueToTeam": [
      "Garante que o trabalho seja finalizado de ponta a ponta com constância",
      "Age como mediador empático e apaziguador nas tensões do grupo",
      "Oferece suporte leal e silencioso nos bastidores",
      "Cria um senso profundo de pertencimento e família na equipe"
    ],
    "develop": [
      "Praticar expressar preocupações e divergências no momento em que surgem",
      "Desenvolver segurança para se comunicar de maneira mais assertiva",
      "Estabelecer prazos claros para si mesmo para evitar adiar decisões",
      "Aprender a dizer 'não' para evitar sobrecarga emocional e de tarefas",
      "Enxergar mudanças não como ameaças, mas como oportunidades de aperfeiçoamento"
    ]
  },
  "C": {
    "summary": "Você é sistemático, preciso e guiado por princípios elevados. Exige altos padrões de si e dos outros, decide com base em evidências e traz rigor, qualidade e segurança a tudo o que realiza.",
    "strengths": [
      "Entrega trabalho de altíssima precisão e qualidade técnica",
      "Identifica riscos e inconsistências que passam despercebidos",
      "Faz as perguntas certas e críticas antes de assumir compromissos",
      "Estrutura processos e métodos robustos e escaláveis",
      "Traz objetividade e racionalidade para discussões subjetivas"
    ],
    "comms": [
      "Forneça informações estruturadas, detalhadas e claras",
      "Fundamente argumentos com dados, fatos e evidências",
      "Evite apelos puramente emocionais ou orientações vagas",
      "Dê tempo para análise antes de exigir um posicionamento",
      "Respeite a necessidade de precisão, pesquisa e preparação"
    ],
    "commsDo": [
      "Apresente fatos, dados, parâmetros técnicos e lógica estruturada",
      "Respeite seu método de trabalho e dê tempo para análise profunda",
      "Seja pontual, organizado e claro nos requisitos",
      "Foque na qualidade, conformidade e redução de riscos",
      "Reconheça sua competência técnica e exatidão nas entregas"
    ],
    "commsDont": [
      "Não use argumentos vagos, genéricos ou apenas emocionais",
      "Não mude padrões de qualidade sem justificativa técnica válida",
      "Não pressione por respostas precipitadas sem base documental",
      "Não critique seu trabalho sem apresentar evidências objetivas",
      "Não desorganize seus métodos ou ignore procedimentos estabelecidos"
    ],
    "stress": "Sob estresse, pessoas com alto C tornam-se excessivamente críticas, perfeccionistas ou paralisadas por análises, atrasando decisões.",
    "underPressure": "Fica paralisado pelo excesso de análise (overthinking), apega-se rigidamente a detalhes menores e pode demonstrar frieza ou ceticismo extremo.",
    "leadership": "Estratégica e orientada a padrões. Constrói processos rigorosos. Precisa desenvolver calor interpessoal e tolerância a pequenas imperfeições.",
    "motivation": "Precisão, excelência técnica, domínio profissional e rigor na execução.",
    "motivators": [
      "Oportunidades de demonstrar excelência técnica e precisão",
      "Ambientes organizados, profissionais e livres de ruídos desnecessários",
      "Processos bem desenhados e padrões claros de qualidade",
      "Autonomia para analisar dados e encontrar soluções lógicas",
      "Projetos complexos que exijam profundidade intelectual e rigor"
    ],
    "demotivators": [
      "Falta de clareza, orientações vagas e ambiguidade nos processos",
      "Trabalho apressado ou de baixa qualidade ('fazer nas coxas')",
      "Decisões tomadas com base em achismos ou impulsos sem dados",
      "Ambientes caóticos, barulhentos e sem critérios objetivos",
      "Críticas injustas ao seu trabalho ou desrespeito aos fatos"
    ],
    "environment": "Organizado, silencioso e estruturado, onde a qualidade é valorizada e a competência técnica é respeitada.",
    "teamRole": "Garantidor de Qualidade — assegura padrões, previne erros e valida os sistemas corretos.",
    "conflict": "Baseia-se em dados — apresenta argumentos factuais e espera resoluções lógicas.",
    "change": "Analisa a fundo — pesquisa criteriosamente antes de aderir.",
    "decision": "Criteriosa e orientada por evidências — evita assumir riscos sem dados suficientes.",
    "fears": [
      "Cometer erros, falhas técnicas ou imperfeições públicas",
      "Receber críticas infundadas sobre sua competência profissional",
      "Trabalhar sob parâmetros ambíguos ou subjetivos",
      "Desordem, improviso generalizado e descontrole de processos"
    ],
    "valueToTeam": [
      "Eleva a régua de excelência e conformidade de todo o projeto",
      "Antecipa falhas e riscos antes que gerem prejuízos reais",
      "Documenta e cria bases sólidas de conhecimento técnico",
      "Fornece análises e diagnósticos lógicos e imparciais"
    ],
    "develop": [
      "Comprometer-se com decisões com 80% de certeza em vez de buscar 100%",
      "Cultivar momentos de conexão interpessoal com colegas além do aspecto técnico",
      "Diferenciar 'suficientemente bom para agora' de 'perfeito para sempre'",
      "Aprender a dar feedbacks focando nos acertos, e não apenas nas falhas",
      "Desenvolver tolerância para a ambiguidade em fases iniciais de inovação"
    ]
  }
};

export const BLENDS: Record<string, string> = {
  "DI": "Você combina determinação assertiva com habilidade natural para lidar com pessoas — uma liderança carismática que alcança resultados expressivos engajando todos ao redor.",
  "DC": "Você persegue padrões elevados com ritmo implacável — altamente orientado a detalhes e, ao mesmo tempo, decisivo e resoluto.",
  "DS": "Você impulsiona resultados enquanto cuida com sinceridade da sua equipe — exigente na entrega, mas profundamente leal às pessoas.",
  "IS": "Caloroso, entusiasta e fortemente orientado a relações humanas — cria ambientes acolhedores onde todos se sentem ouvidos e valorizados.",
  "IC": "Persuasivo e meticuloso — combina inteligência interpessoal refinada com rigor analítico e precisão técnica.",
  "SC": "Metódico, paciente e confiável — une consistência inabalável à precisão nos detalhes e processos.",
  "ID": "Energético e audacioso — inspira ação por meio do entusiasmo e lidera pelo próprio exemplo dinâmico.",
  "CD": "Analítico com forte senso de execução — reúne os dados certos, toma decisões firmes e executa com rigor.",
  "CI": "Sistemático e envolvente — transmite conhecimento e rigor técnico de uma forma cativante que as pessoas gostam de ouvir.",
  "SD": "Abordagem paciente combinada com firmeza nas metas — constrói confiança sólida primeiro e depois garante resultados consistentes.",
  "SI": "Acolhedor e integrador — representa o suporte emocional e a harmonia de qualquer equipe.",
  "CS": "Preciso, paciente e fiel aos princípios — faz as coisas certas sem comprometer os relacionamentos."
};
