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
    "summary": "Você vai direto ao ponto, decide com firmeza e busca resultados concretos. Diante de desafios, prefere agir rápido a ficar esperando o cenário perfeito. Costuma puxar o ritmo na linha de frente e espera comprometimento e agilidade de quem trabalha ao seu lado.",
    "strengths": [
      "Toma decisões rápidas e firmes mesmo sob pressão",
      "Conduz projetos até a entrega final com determinação",
      "Define metas ambiciosas e planos de impacto real",
      "Questiona o comodismo e tira iniciativas da inércia",
      "Assume responsabilidade direta pelos resultados"
    ],
    "comms": [
      "Seja direto e vá ao ponto principal sem rodeios",
      "Mostre os resultados esperados e os impactos práticos",
      "Evite mensagens longas ou cheias de voltas",
      "Apresente opções com espaço para decisão, sem impor ordens rígidas",
      "Respeite o tempo com reuniões objetivas e bem conduzidas"
    ],
    "commsDo": [
      "Seja claro, assertivo e mostre logo a visão geral do assunto",
      "Traga soluções e caminhos possíveis em vez de apenas apontar problemas",
      "Destaque prazos, metas alcançáveis e impacto prático no trabalho",
      "Inclua a pessoa nas decisões que afetam sua área de atuação",
      "Mantenha uma postura profissional e objetiva nas conversas"
    ],
    "commsDont": [
      "Não faça introduções longas nem se perca em detalhes sem importância",
      "Não imponha regras sem explicar o sentido prático por trás delas",
      "Não demonstre hesitação excessiva ao defender uma ideia",
      "Não passe por cima da autonomia dela dentro da própria área",
      "Não leve a franqueza direta desse perfil para o lado pessoal"
    ],
    "stress": "Sob forte pressão, quem tem D elevado pode ficar mais impaciente, centralizador e ríspido, atropelando colegas e tomando decisões antes de ouvir o grupo.",
    "underPressure": "Tende a perder a paciência com facilidade, olhar apenas para a velocidade da entrega e soar duro ou pouco atento ao impacto emocional nos outros.",
    "leadership": "Lidera pelo comando e pela direção clara. Cobra metas altas, prefere cobrar o resultado em vez de ditar cada etapa e imprime senso de urgência. Ganha muito ao exercitar a paciência e a escuta.",
    "motivation": "Autonomia, poder de decisão, metas desafiadoras e resultados visíveis.",
    "motivators": [
      "Alcançar metas desafiadoras e concretas",
      "Ter autonomia real para conduzir projetos e equipes",
      "Trabalhar em ambientes dinâmicos e de ritmo ágil",
      "Contar com espaço contínuo de crescimento e liderança",
      "Superar obstáculos difíceis e competir de forma saudável"
    ],
    "demotivators": [
      "Controle excessivo sobre cada passo e pouca autonomia para decidir",
      "Processos lentos, burocráticos e reuniões sem objetivo definido",
      "Rotinas repetitivas e sem novos desafios",
      "Conviver com indecisão constante ou demora para agir no time",
      "Perder controle sobre os rumos do próprio trabalho"
    ],
    "environment": "Dinâmico, objetivo, com autonomia real para decidir e metas bem definidas.",
    "teamRole": "Condutor: dita o ritmo, tira as ideias do papel e cobra responsabilidade do grupo.",
    "conflict": "Encara de frente e busca resolver o quanto antes.",
    "change": "Impulsiona a mudança e quase sempre toma a iniciativa de começar.",
    "decision": "Rápida e corajosa: confia no próprio critério e mantém o foco no objetivo.",
    "fears": [
      "Perder o controle sobre situações e resultados",
      "Ser enganado ou passado para trás",
      "Parecer fraco ou vulnerável diante dos outros",
      "Falhar em metas importantes ou ser visto como ineficiente"
    ],
    "valueToTeam": [
      "Coloca ações em marcha e evita que o grupo fique travado analisando demais",
      "Mantém a equipe concentrada na entrega final",
      "Encara conversas e decisões difíceis sem fugir do assunto",
      "Defende com firmeza os interesses e resultados do time"
    ],
    "develop": [
      "Ouvir até o fim antes de já formular a resposta",
      "Considerar os pontos de vista dos perfis S e C antes de decisões importantes",
      "Avaliar como uma decisão afeta o ritmo e o clima das pessoas antes de agir",
      "Reconhecer o esforço da equipe ao longo do caminho, não apenas o número final",
      "Aceitar que certas mudanças e processos precisam de tempo para amadurecer"
    ]
  },
  "I": {
    "summary": "Você é entusiasmado, voltado para pessoas e muito persuasivo. Costuma animar a equipe, criar pontes com facilidade e contagiar o ambiente com otimismo, puxando as pessoas para a ação.",
    "strengths": [
      "Cria empatia, proximidade e confiança com naturalidade",
      "Inspira e motiva quem está ao redor",
      "Traz energia criativa e boas ideias para resolver desafios",
      "Comunica-se com calor humano, carisma e poder de convencimento",
      "Ajuda a manter o ânimo do grupo alto mesmo em dias difíceis"
    ],
    "comms": [
      "Seja caloroso, próximo e demonstre entusiasmo genuíno",
      "Reserve alguns minutos para conversa e conexão pessoal",
      "Reconheça e valorize ideias e conquistas diante do grupo",
      "Evite mensagens frias ou reduzidas apenas a números soltos",
      "Ofereça reconhecimento sincero com frequência"
    ],
    "commsDo": [
      "Seja amigável, aberto e dê espaço para construir sintonia na conversa",
      "Abra espaço para troca de ideias e visão de futuro",
      "Elogie em público e valorize sua criatividade",
      "Use histórias reais, exemplos vivos e linguagem positiva",
      "Registre por escrito o que foi combinado ao final da conversa"
    ],
    "commsDont": [
      "Não adote um tom excessivamente formal, frio ou distante",
      "Não despeje planilhas densas logo de início sem explicar o contexto",
      "Não corte seu entusiasmo nem descarte ideias no impulso",
      "Não faça críticas duras na frente de outras pessoas",
      "Não o deixe trabalhando isolado por longos períodos"
    ],
    "stress": "Sob estresse, quem tem I elevado tende a perder a organização, se dispersar em várias frentes ou reagir de forma muito emotiva, evitando conversas tensas ou confrontos necessários.",
    "underPressure": "Pode prometer mais do que consegue entregar, perder a objetividade e desviar a atenção do que é prioridade.",
    "leadership": "Lidera pela inspiração. Motiva o time pela visão compartilhada e pelo carisma. Costuma precisar de apoio em rotinas de acompanhamento e atenção a detalhes técnicos.",
    "motivation": "Reconhecimento, boas relações, aceitação no grupo e liberdade para criar.",
    "motivators": [
      "Ter suas conquistas e talentos reconhecidos diante das pessoas",
      "Atuar em ambientes leves, participativos e colaborativos",
      "Ter liberdade para inventar e testar novos caminhos",
      "Manter contato frequente com clientes, parceiros e colegas",
      "Trabalhar em atividades que envolvam influenciar e encantar pessoas"
    ],
    "demotivators": [
      "Ambientes burocráticos, solitários e sem troca humana",
      "Tarefas puramente mecânicas ou de rotina rígida",
      "Sensação de rejeição, frieza ou falta de apoio da equipe",
      "Regras engessadas que tiram espaço para espontaneidade",
      "Cobranças secas baseadas apenas em listas de controle sem contexto"
    ],
    "environment": "Colaborativo, social e dinâmico, com espaço para diálogo, troca de ideias e flexibilidade.",
    "teamRole": "Influenciador: mobiliza opiniões, anima o grupo e defende com entusiasmo a visão do projeto.",
    "conflict": "Busca aliviar a tensão, preservar a harmonia e evitar atritos diretos.",
    "change": "Acolhe novidades com entusiasmo e muitas vezes se torna o principal divulgador da mudança.",
    "decision": "Otimista e rápida: guiada pela intuição, pelo envolvimento e pelo efeito nas pessoas.",
    "fears": [
      "Ser rejeitado ou deixado de lado pelo grupo",
      "Perder a admiração, a simpatia e a confiança dos colegas",
      "Ficar preso a rotinas entediantes e sem visibilidade",
      "Conviver em ambientes pesados e cheios de hostilidade"
    ],
    "valueToTeam": [
      "Mantém o ânimo e a união da equipe mesmo nos momentos difíceis",
      "Facilita conexões e integra rapidamente quem acaba de chegar",
      "Gera alternativas criativas quando o time está sem saída",
      "Comunica projetos com brilho e engaja clientes e parceiros"
    ],
    "develop": [
      "Criar disciplina para acompanhar entregas e cumprir prazos com rigor",
      "Aprender a dar feedbacks difíceis de modo direto e respeitoso",
      "Apoiar boas ideias com dados e fatos ao conversar com perfis analíticos (C)",
      "Conferir a agenda real antes de assumir novos compromissos no entusiasmo",
      "Manter métodos simples de organização para não perder detalhes pelo caminho"
    ]
  },
  "S": {
    "summary": "Você é confiável, paciente e acolhedor. Costuma ser o ponto de apoio em quem todos confiam: constante, leal e cuidadoso. Constrói credibilidade no dia a dia pela consistência do que faz, sem precisar chamar atenção.",
    "strengths": [
      "Profundamente confiável, leal e estável nas entregas",
      "Sabe ouvir com atenção e facilita o trabalho em grupo",
      "Transmite calma e segurança quando o ambiente fica agitado",
      "Mantém a qualidade por meio de uma execução contínua e cuidadosa",
      "Constrói relações duradouras baseadas em confiança mútua"
    ],
    "comms": [
      "Seja atencioso, sincero e demonstre empatia verdadeira",
      "Evite pressionar por respostas imediatas em cima da hora",
      "Avise sobre mudanças com antecedência e explique os motivos",
      "Reconheça de forma genuína o esforço e a dedicação",
      "Converse com paciência, clareza e respeito ao ritmo do outro"
    ],
    "commsDo": [
      "Seja cordial, paciente e dê tempo para que a pessoa processe a mensagem",
      "Apresente o passo a passo e explique como a mudança vai funcionar",
      "Valorize sua lealdade e constância no trabalho",
      "Dê aviso prévio sempre que houver alteração na rotina",
      "Peça sua opinião com tranquilidade em conversas menores ou individuais"
    ],
    "commsDont": [
      "Não seja brusco, ríspido ou impaciente ao conversar",
      "Não imponha mudanças repentinas de última hora sem explicação",
      "Não crie climas de ataque aberto ou hostilidade",
      "Não pressione por decisões sob tensão extrema ou cobrança ríspida",
      "Não ignore a importância da harmonia e do bem-estar da equipe"
    ],
    "stress": "Sob forte pressão, quem tem S elevado tende a se fechar, resistir em silêncio ou guardar mágoas, absorvendo o peso do ambiente em vez de falar o que incomoda.",
    "underPressure": "Costuma se calar, hesitar na decisão, aceitar trabalho demais para não desagradar e demonstrar resistência silenciosa diante de mudanças impostas.",
    "leadership": "Liderança servidora. Coloca o time em primeiro lugar e constrói confiança sólida. Precisa tomar cuidado para não adiar conversas e correções necessárias.",
    "motivation": "Segurança, previsibilidade, senso de pertencimento e ajudar as pessoas de forma concreta.",
    "motivators": [
      "Ambientes pacíficos, previsíveis e colaborativos",
      "Relações profissionais sinceras e de longo prazo",
      "Clareza sobre papéis, processos e o que se espera do seu trabalho",
      "Estabilidade e segurança para planejar o futuro",
      "Sentir que seu esforço apoia a equipe e melhora o trabalho dos outros"
    ],
    "demotivators": [
      "Conflitos frequentes, disputa interna e fofocas",
      "Mudanças bruscas de prioridade sem explicação clara",
      "Liderança fria e cobrança desmedida",
      "Insegurança constante sobre os rumos da equipe ou da empresa",
      "Pressão para adotar uma postura dura ou confrontar colegas sem necessidade"
    ],
    "environment": "Estável, previsível, com funções claras e processos bem combinados.",
    "teamRole": "Estabilizador: sustenta a união da equipe, entrega com constância e apoia quem precisa.",
    "conflict": "Evita o embate direto, busca preservar a paz e muitas vezes absorve a tensão.",
    "change": "Resiste no primeiro momento e precisa de tempo, clareza e segurança para se adaptar.",
    "decision": "Cuidadosa e ponderada: considera o impacto nas pessoas e busca segurança antes de fechar.",
    "fears": [
      "Perder a estabilidade, a segurança ou a paz do grupo",
      "Enfrentar brigas diretas, agressividade ou climas pesados",
      "Mudanças repentinas sem tempo para se preparar",
      "Decepcionar pessoas com quem mantém laços de confiança"
    ],
    "valueToTeam": [
      "Garante que o trabalho começado seja concluído com constância",
      "Atua como mediador calmo quando surgem atritos no grupo",
      "Oferece apoio leal e discreto nos bastidores",
      "Ajuda a criar um clima de união e acolhimento na equipe"
    ],
    "develop": [
      "Expressar desconfortos e divergências logo que surgem, antes que virem mágoa",
      "Ganhar segurança para se posicionar com mais firmeza nas conversas",
      "Definir prazos próprios para não adiar escolhas importantes",
      "Aprender a dizer não quando a carga de trabalho passa do limite saudável",
      "Enxergar mudanças bem planejadas como chances de crescimento, não só risco"
    ]
  },
  "C": {
    "summary": "Você é organizado, preciso e guiado por critérios elevados. Cobra qualidade de si e dos outros, prefere decidir com base em fatos e leva método, cuidado e segurança para tudo o que faz.",
    "strengths": [
      "Entrega trabalhos com alto nível de exatidão e qualidade técnica",
      "Enxerga falhas e riscos que costumam passar despercebidos",
      "Faz perguntas bem pensadas antes de assumir compromissos",
      "Estrutura processos sólidos, claros e fáceis de auditar",
      "Traz objetividade e lógica para discussões confusas"
    ],
    "comms": [
      "Apresente informações organizadas, completas e claras",
      "Apoie seus argumentos em dados, fatos e exemplos concretos",
      "Evite promessas vagas ou apelos puramente emocionais",
      "Dê tempo para análise antes de cobrar uma resposta final",
      "Respeite a necessidade de conferir detalhes e se preparar bem"
    ],
    "commsDo": [
      "Traga fatos, números, critérios técnicos e raciocínio bem encadeado",
      "Respeite o método da pessoa e dê espaço para ela analisar os detalhes",
      "Seja pontual, organizado e específico sobre o que precisa",
      "Mostre como a proposta protege a qualidade e reduz erros",
      "Reconheça o cuidado técnico e a precisão do trabalho entregue"
    ],
    "commsDont": [
      "Não use argumentos soltos, genéricos ou baseados só em empolgação",
      "Não altere critérios de qualidade sem explicar a razão prática",
      "Não cobre respostas definitivas na hora sem dar acesso aos dados",
      "Não critique o trabalho sem apontar fatos objetivos",
      "Não bagunce seus processos nem ignore combinados claros"
    ],
    "stress": "Sob estresse, quem tem C elevado tende a ficar exigente demais, preso ao perfeccionismo ou travado na análise, o que atrasa decisões.",
    "underPressure": "Pode ficar girando em torno dos detalhes sem concluir, se apegar a regras menores e parecer frio ou desconfiado demais.",
    "leadership": "Liderança técnica e criteriosa. Constrói padrões firmes e processos confiáveis. Ganha muito ao cultivar proximidade humana e aceitar que nem tudo precisa estar perfeito para andar.",
    "motivation": "Precisão, qualidade bem-feita, domínio técnico e clareza de critérios.",
    "motivators": [
      "Ter espaço para mostrar domínio técnico e entregar com qualidade",
      "Atuar em ambientes organizados, tranquilos e sem improviso constante",
      "Contar com processos bem desenhados e critérios claros de avaliação",
      "Ter autonomia para analisar dados e chegar a conclusões consistentes",
      "Assumir projetos complexos que pedem profundidade e rigor"
    ],
    "demotivators": [
      "Falta de clareza, instruções vagas e regras que mudam sem critério",
      "Pressão para entregar trabalho apressado ou mal acabado",
      "Decisões tomadas no palpite, ignorando dados disponíveis",
      "Ambientes caóticos, barulhentos e sem padrão",
      "Críticas injustas sem base nos fatos"
    ],
    "environment": "Organizado, silencioso e estruturado, onde qualidade e preparo técnico têm valor real.",
    "teamRole": "Guardião da Qualidade: protege padrões, evita erros caros e confere se o sistema funciona bem.",
    "conflict": "Apoia-se em fatos, mostra os dados e espera uma saída lógica.",
    "change": "Examina com cuidado e pesquisa bem antes de concordar com o novo caminho.",
    "decision": "Ponderada e baseada em evidências: evita assumir riscos sem informações suficientes.",
    "fears": [
      "Cometer erros técnicos ou falhas visíveis em público",
      "Receber críticas infundadas sobre sua competência",
      "Trabalhar com metas confusas ou critérios subjetivos demais",
      "Conviver com desordem, improviso constante e falta de controle"
    ],
    "valueToTeam": [
      "Eleva o padrão de qualidade e cuidado do projeto inteiro",
      "Prevê problemas e riscos antes que gerem prejuízo",
      "Registra processos e constrói base técnica confiável",
      "Entrega diagnósticos claros, lógicos e imparciais"
    ],
    "develop": [
      "Avançar nas decisões quando já houver cerca de 80% de segurança, sem esperar 100%",
      "Reservar momentos de conversa informal com colegas para além das tarefas",
      "Diferenciar o que já resolve bem o problema agora do perfeccionismo que atrasa",
      "Equilibrar correções apontando também o que a equipe acertou",
      "Ganhar conforto com cenários abertos no início de projetos inovadores"
    ]
  }
};

export const BLENDS: Record<string, string> = {
  "DI": "Você une firmeza para decidir com facilidade para lidar com pessoas. É uma liderança envolvente que alcança grandes resultados engajando quem está ao redor.",
  "DC": "Você persegue padrões altos em ritmo forte, unindo atenção técnica aos detalhes com coragem para decidir rápido.",
  "DS": "Você cobra resultado com firmeza enquanto cuida de perto da equipe: exigente com a entrega, mas leal às pessoas.",
  "IS": "Caloroso, comunicativo e muito voltado às relações humanas, cria ambientes acolhedores em que as pessoas se sentem ouvidas e valorizadas.",
  "IC": "Persuasivo e atento aos detalhes, junta facilidade de comunicação com cuidado analítico e boa base técnica.",
  "SC": "Metódico, paciente e confiável, combina constância no trabalho com precisão nos detalhes e respeito aos processos.",
  "ID": "Cheio de energia e iniciativa, inspira ação pelo entusiasmo e lidera pelo exemplo no dia a dia.",
  "CD": "Analítico e com forte senso prático: reúne os dados certos, decide com firmeza e executa com qualidade.",
  "CI": "Organizado e envolvente, consegue explicar temas técnicos com leveza e clareza que prendem a atenção.",
  "SD": "Combina paciência no trato com firmeza nas metas: constrói confiança primeiro e depois garante entregas consistentes.",
  "SI": "Acolhedor e agregador, costuma ser a base emocional e o ponto de harmonia de qualquer equipe.",
  "CS": "Preciso, sereno e fiel aos seus princípios, faz o que é certo com cuidado sem descuidar dos relacionamentos."
};
