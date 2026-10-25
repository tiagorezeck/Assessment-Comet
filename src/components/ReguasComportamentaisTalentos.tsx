import React from 'react';
import { Scores } from '../types/disc';
import { Compass } from 'lucide-react';

interface ReguaConfig {
  id: number;
  name: string;
  leftPole: string;
  rightPole: string;
  description: string;
  leftWeights: { D: number; I: number; S: number; C: number };
  rightWeights: { D: number; I: number; S: number; C: number };
  leftExplanation: string;
  equilibriumExplanation: string;
  rightExplanation: string;
  deltaSaturacao?: number;
}

export const REGUAS_COMPORTAMENTAIS: ReguaConfig[] = [
  {
    id: 1,
    name: "Analítico | Intuitivo",
    leftPole: "Analítico",
    rightPole: "Intuitivo",
    description: "Avalia a preferência por tomada de decisão baseada em dados, lógica e fatos versus percepção global e instinto.",
    leftWeights: { D: 0.0, I: 0.0, S: 0.0, C: 1.0 },
    rightWeights: { D: 0.0, I: 1.0, S: 0.0, C: 0.0 },
    leftExplanation: "Tendência a analisar profundamente cenários, estruturar processos lógicos e buscar evidências antes de decidir.",
    equilibriumExplanation: "Equilíbrio entre o rigor analítico estruturado e a intuição ágil para leitura rápida de cenários.",
    rightExplanation: "Tendência a confiar em insights rápidos, percepção sistêmica e leitura fluida do ambiente e das pessoas.",
    deltaSaturacao: 40
  },
  {
    id: 2,
    name: "Introvertido | Extrovertido",
    leftPole: "Introvertido",
    rightPole: "Extrovertido",
    description: "Mede o fluxo de energia social, necessidade de interação e expressão no ambiente corporativo.",
    leftWeights: { D: 0.0, I: 0.0, S: 0.5, C: 0.5 },
    rightWeights: { D: 0.3, I: 0.7, S: 0.0, C: 0.0 },
    leftExplanation: "Recarrega energias na introspecção, prefere interações focadas, reflexivas e ambientes calmos.",
    equilibriumExplanation: "Trânsito confortável entre momentos de introspecção analítica e interação social ativa.",
    rightExplanation: "Energia voltada para o exterior, facilidade e entusiasmo na comunicação com grupos e novos públicos.",
    deltaSaturacao: 40
  },
  {
    id: 3,
    name: "Autoconfiante | Cauteloso",
    leftPole: "Autoconfiante",
    rightPole: "Cauteloso / Vigilante",
    description: "Indica o nível de segurança pessoal na condução de desafios e tomada de decisões.",
    leftWeights: { D: 1.0, I: 0.0, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.3, C: 0.7 },
    leftExplanation: "Firmeza na tomada de decisões, assunção de protagonismo e segurança expressa diante de riscos.",
    equilibriumExplanation: "Confiança equilibrada com prudência e validação realista das premissas de atuação.",
    rightExplanation: "Abordagem mais cautelosa, reflexiva e cuidadosa, buscando mitigar margens de erro e validações externas.",
    deltaSaturacao: 40
  },
  {
    id: 4,
    name: "Ousado | Cauteloso",
    leftPole: "Ousado",
    rightPole: "Cauteloso",
    description: "Mede a disposição para enfrentar obstáculos desafiadores e testar novos caminhos.",
    leftWeights: { D: 1.0, I: 0.0, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.3, C: 0.7 },
    leftExplanation: "Disposição para romper padrões, desafiar o status quo e avançar com audácia frente a cenários incertos.",
    equilibriumExplanation: "Equilíbrio entre ousadia para inovar e prudência para preservar a estabilidade da operação.",
    rightExplanation: "Cautela acentuada, preferência por caminhos seguros, planejamento minucioso e preservação de riscos.",
    deltaSaturacao: 40
  },
  {
    id: 5,
    name: "Metódico | Espontâneo",
    leftPole: "Metódico",
    rightPole: "Espontâneo",
    description: "Avalia a rigidez ou flexibilidade na execução de normas, rotinas e métodos.",
    leftWeights: { D: 0.0, I: 0.0, S: 0.0, C: 1.0 },
    rightWeights: { D: 0.0, I: 1.0, S: 0.0, C: 0.0 },
    leftExplanation: "Valorização de padronização, rigor metodológico, organização sistemática e respeito a procedimentos.",
    equilibriumExplanation: "Respeito a métodos essenciais combinado com flexibilidade para adaptar-se a imprevistos.",
    rightExplanation: "Improvisação criativa, adaptabilidade instantânea e aversão a amarras burocráticas excessivas.",
    deltaSaturacao: 40
  },
  {
    id: 6,
    name: "Colaborativo | Competitivo",
    leftPole: "Colaborativo",
    rightPole: "Competitivo",
    description: "Mede a orientação para o trabalho em equipe harmonioso versus foco em metas individuais e superação.",
    leftWeights: { D: 0.0, I: 0.0, S: 1.0, C: 0.0 },
    rightWeights: { D: 1.0, I: 0.0, S: 0.0, C: 0.0 },
    leftExplanation: "Foco na coesão do grupo, suporte mútuo, construção de consenso e harmonia relacional.",
    equilibriumExplanation: "Capacidade de colaborar intensamente com o time sem perder o drive por resultados de excelência.",
    rightExplanation: "Alta orientação para metas, superação de recordes, protagonismo e estímulo saudável à performance.",
    deltaSaturacao: 40
  },
  {
    id: 7,
    name: "Corre riscos | Evita riscos",
    leftPole: "Corre riscos",
    rightPole: "Evita riscos",
    description: "Apetite para tolerar incertezas e margens de erro em prol de resultados.",
    leftWeights: { D: 1.0, I: 0.0, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.3, C: 0.7 },
    leftExplanation: "Tolerância elevada a cenários de alta volatilidade, apostando em inovações de alto impacto.",
    equilibriumExplanation: "Calculabilidade de riscos, assumindo apostas apenas após mitigação inteligente.",
    rightExplanation: "Forte proteção contra perdas, busca por cenários previsíveis e segurança operacional.",
    deltaSaturacao: 40
  },
  {
    id: 8,
    name: "Inovador | Convencional",
    leftPole: "Inovador",
    rightPole: "Convencional",
    description: "Propensão para criar soluções disruptivas ou manter modelos tradicionais consolidados.",
    leftWeights: { D: 0.4, I: 0.6, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.3, C: 0.7 },
    leftExplanation: "Criatividade aplicada, busca constante por disrupção, novos modelos e quebra de paradigmas.",
    equilibriumExplanation: "Valorização de boas práticas estabelecidas combinada com abertura para inovações pontuais.",
    rightExplanation: "Respeito profundo a tradições, modelos validados e consolidados ao longo do tempo.",
    deltaSaturacao: 40
  },
  {
    id: 9,
    name: "Proativo | Reativo",
    leftPole: "Proativo",
    rightPole: "Reativo / Contemplativo",
    description: "Tendência a antecipar-se aos problemas ou responder conforme os eventos ocorrem.",
    leftWeights: { D: 0.6, I: 0.4, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.6, C: 0.4 },
    leftExplanation: "Iniciativa imediata, antecipação de cenários futuros e ação autônoma sem esperar comandos.",
    equilibriumExplanation: "Agilidade para agir antecipadamente com a devida ponderação sobre o timing ideal.",
    rightExplanation: "Postura receptiva, aguardando diretrizes claras, estabilização do cenário e comandos estruturados.",
    deltaSaturacao: 40
  },
  {
    id: 10,
    name: "Ágil | Cadenciado",
    leftPole: "Ágil",
    rightPole: "Cadenciado",
    description: "Velocidade de execução operacional e ritmo de entregas.",
    leftWeights: { D: 0.6, I: 0.4, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.4, C: 0.6 },
    leftExplanation: "Dinâmica rápida de entregas, foco em velocidade, respostas imediatas e agilidade operacional.",
    equilibriumExplanation: "Ritmo equilibrado entre velocidade de execução e consistência de qualidade.",
    rightExplanation: "Ritmo constante, cadenciado, focado na solidez, profundidade e ausência de atropelos.",
    deltaSaturacao: 40
  },
  {
    id: 11,
    name: "Rotineiro | Dinâmico",
    leftPole: "Rotineiro (Estável)",
    rightPole: "Dinâmico (Variável)",
    description: "Apreciação por ambientes previsíveis ou contextos de alta mutabilidade.",
    leftWeights: { D: 0.0, I: 0.0, S: 0.5, C: 0.5 },
    rightWeights: { D: 0.5, I: 0.5, S: 0.0, C: 0.0 },
    leftExplanation: "Conforto e alta produtividade em rotinas claras, previsibilidade e estabilidade de funções.",
    equilibriumExplanation: "Capacidade de manter constância em rotinas enquanto lida com variações moderadas.",
    rightExplanation: "Fluidez em ambientes altamente dinâmicos, multifacetados e em constante mutação.",
    deltaSaturacao: 40
  },
  {
    id: 12,
    name: "Flexível | Rígido",
    leftPole: "Flexível",
    rightPole: "Rígido / Estruturado",
    description: "Flexibilidade nas opiniões, prazos e métodos diante de imprevistos.",
    leftWeights: { D: 0.0, I: 0.6, S: 0.4, C: 0.0 },
    rightWeights: { D: 0.4, I: 0.0, S: 0.0, C: 0.6 },
    leftExplanation: "Grande maleabilidade para negociar rotas, adaptar prazos e aceitar novas perspectivas.",
    equilibriumExplanation: "Flexibilidade inteligente em diretrizes secundárias com firmeza em valores essenciais.",
    rightExplanation: "Postura firme, diretrizes inegociáveis, alto apego a regras e padrões estabelecidos.",
    deltaSaturacao: 40
  },
  {
    id: 13,
    name: "Planejador | Improvisador",
    leftPole: "Planejador",
    rightPole: "Improvisador",
    description: "Nível de antecipação estruturada versus capacidade de improviso sob pressão.",
    leftWeights: { D: 0.0, I: 0.0, S: 0.4, C: 0.6 },
    rightWeights: { D: 0.4, I: 0.6, S: 0.0, C: 0.0 },
    leftExplanation: "Rigoroso planejamento prévio, cronogramas detalhados e antecipação de cenários.",
    equilibriumExplanation: "Planejamento estruturado essencial aliado à habilidade de improvisar quando necessário.",
    rightExplanation: "Agilidade mental para resolver situações em tempo real sem planejamento prévio extenso.",
    deltaSaturacao: 40
  },
  {
    id: 14,
    name: "Comunicativo | Reservado",
    leftPole: "Comunicativo",
    rightPole: "Reservado",
    description: "Fluidez na expressão verbal, extroversão e compartilhamento de ideias.",
    leftWeights: { D: 0.0, I: 1.0, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.4, C: 0.6 },
    leftExplanation: "Facilidade de expressão, articulação verbal marcante e extrovertida nas relações.",
    equilibriumExplanation: "Equilíbrio entre eloquência comunicativa e escuta atenta e reservada.",
    rightExplanation: "Discrição, concisão na fala, preferência por comunicação direta e comedida.",
    deltaSaturacao: 40
  },
  {
    id: 15,
    name: "Autônomo | Busca orientação",
    leftPole: "Autônomo",
    rightPole: "Busca orientação",
    description: "Independência na execução de tarefas e tomada de responsabilidade.",
    leftWeights: { D: 1.0, I: 0.0, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.6, C: 0.4 },
    leftExplanation: "Alta independência operacional, autonomia decisória e protagonismo em projetos.",
    equilibriumExplanation: "Autonomia na maior parte das entregas com validação estratégica nos momentos-chave.",
    rightExplanation: "Preferência por alinhamentos frequentes, validação de chefias e diretrizes claras.",
    deltaSaturacao: 40
  },
  {
    id: 16,
    name: "Empático | Indiferente",
    leftPole: "Empático / Relacional",
    rightPole: "Focado em Tarefa / Objetivo",
    description: "Sensibilidade às necessidades emocionais dos outros versus foco estrito em entregas.",
    leftWeights: { D: 0.0, I: 0.4, S: 0.6, C: 0.0 },
    rightWeights: { D: 0.6, I: 0.0, S: 0.0, C: 0.4 },
    leftExplanation: "Forte sensibilidade ao clima humano, apoio emocional e acolhimento das pessoas.",
    equilibriumExplanation: "Acolhimento empático das pessoas mantendo o foco saudável nos resultados.",
    rightExplanation: "Foco pragmático na tarefa, objetividade nas relações e priorização de entregas técnicas.",
    deltaSaturacao: 50
  },
  {
    id: 17,
    name: "Contido | Expressivo",
    leftPole: "Contido",
    rightPole: "Expressivo",
    description: "Moderação na demonstração pública de emoções versus reações expansivas.",
    leftWeights: { D: 0.0, I: 0.0, S: 0.4, C: 0.6 },
    rightWeights: { D: 0.4, I: 0.6, S: 0.0, C: 0.0 },
    leftExplanation: "Postura controlada, serenidade aparente e discrição na manifestação de sentimentos.",
    equilibriumExplanation: "Expressão emocional na medida certa conforme o contexto e nível de intimidade.",
    rightExplanation: "Manifestação intensa e expansiva de sentimentos, alegria, entusiasmo e reações viscerais.",
    deltaSaturacao: 40
  },
  {
    id: 18,
    name: "Racional | Emocional",
    leftPole: "Racional",
    rightPole: "Emocional / Instintivo",
    description: "Predominância de critérios lógico-pragmáticos ou afetivos nas decisões.",
    leftWeights: { D: 0.4, I: 0.0, S: 0.0, C: 0.6 },
    rightWeights: { D: 0.0, I: 0.4, S: 0.6, C: 0.0 },
    leftExplanation: "Análise fria, objetiva e pragmática baseada em critérios lógicos e racionais.",
    equilibriumExplanation: "Decisões que ponderam a robustez lógica com a sensibilidade ao impacto humano.",
    rightExplanation: "Decisões influenciadas por valores humanos, empatia e intuição relacional.",
    deltaSaturacao: 50
  },
  {
    id: 19,
    name: "Persuasivo | Informativo",
    leftPole: "Persuasivo",
    rightPole: "Informativo / Técnico",
    description: "Estilo de influência centrado em convencimento carismático ou em dados técnicos.",
    leftWeights: { D: 0.4, I: 0.6, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.4, C: 0.6 },
    leftExplanation: "Poder de convencimento marcante, oratória envolvente e capacidade de inspirar pessoas.",
    equilibriumExplanation: "Capacidade de argumentação carismática sustentada por dados técnicos sólidos.",
    rightExplanation: "Abordagem baseada em fatos, demonstrações técnicas e transferência precisa de informações.",
    deltaSaturacao: 40
  },
  {
    id: 20,
    name: "Visão Macro | Visão Micro",
    leftPole: "Visão Macro",
    rightPole: "Visão Micro",
    description: "Foco na estratégia global de longo prazo versus atenção detalhada à execução diária.",
    leftWeights: { D: 0.6, I: 0.4, S: 0.0, C: 0.0 },
    rightWeights: { D: 0.0, I: 0.0, S: 0.4, C: 0.6 },
    leftExplanation: "Ampla perspectiva estratégica, enxergando o horizonte global e conexões de longo prazo.",
    equilibriumExplanation: "Visão estratégica clara com capacidade de mergulhar nos detalhes quando necessário.",
    rightExplanation: "Atenção cirúrgica aos detalhes, rigor milimétrico na execução e acompanhamento minucioso.",
    deltaSaturacao: 50
  }
];

export function calculateScalePosition(scores: Scores, regua: ReguaConfig): { position: number; status: 'left' | 'equilibrium' | 'right'; explanation: string } {
  const d = scores.D ?? 50;
  const i = scores.I ?? 50;
  const s = scores.S ?? 50;
  const c = scores.C ?? 50;

  const tendenciaEsquerda = (regua.leftWeights.D * d) + (regua.leftWeights.I * i) + (regua.leftWeights.S * s) + (regua.leftWeights.C * c);
  const tendenciaDireita = (regua.rightWeights.D * d) + (regua.rightWeights.I * i) + (regua.rightWeights.S * s) + (regua.rightWeights.C * c);

  const delta = tendenciaEsquerda - tendenciaDireita;
  const sat = regua.deltaSaturacao ?? 40;

  const ratio = Math.max(-1, Math.min(1, delta / (sat > 0 ? sat : 40)));
  let pos = 50 - (ratio * 50);

  pos = Math.max(0, Math.min(100, isNaN(pos) ? 50 : pos));

  let status: 'left' | 'equilibrium' | 'right' = 'equilibrium';
  let explanation = regua.equilibriumExplanation;

  if (pos < 44) {
    status = 'left';
    explanation = regua.leftExplanation;
  } else if (pos > 56) {
    status = 'right';
    explanation = regua.rightExplanation;
  }

  return { position: pos, status, explanation };
}

interface ReguasComportamentaisTalentosProps {
  scores: Scores;
  startIndex?: number;
  endIndex?: number;
  hideHeader?: boolean;
}

export const ReguasComportamentaisTalentos: React.FC<ReguasComportamentaisTalentosProps> = ({
  scores,
  startIndex,
  endIndex,
  hideHeader = false,
}) => {
  const sortedReguas = [...REGUAS_COMPORTAMENTAIS].sort((a, b) => a.name.localeCompare(b.name));
  const displayedReguas =
    startIndex !== undefined || endIndex !== undefined
      ? sortedReguas.slice(startIndex ?? 0, endIndex ?? sortedReguas.length)
      : sortedReguas;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
      {!hideHeader && (
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <Compass className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                20 Réguas Comportamentais — Mapeamento de Tendências Comportamentais
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Análise bipolar derivada da combinação e intensidade dos fatores comportamentais atuais.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 md:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        {displayedReguas.map((regua) => {
          const { position, status, explanation } = calculateScalePosition(scores, regua);

          return (
            <div
              key={regua.id}
              className="pb-8 mb-8 border-b border-slate-100 dark:border-slate-800/80 last:pb-0 last:mb-0 last:border-b-0"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Left: Name, Description & Slider */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-wider">
                      #{regua.id}
                    </span>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      {regua.name}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-700 dark:text-slate-300 font-semibold">O que mede:</strong> {regua.description}
                  </p>

                  {/* Régua Visual Premium Redesenhada */}
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-center text-[11px] font-bold">
                      <span className={`transition-colors ${status === 'left' ? 'text-indigo-600 dark:text-indigo-400 font-black flex items-center gap-1' : 'text-slate-500 dark:text-slate-400'}`}>
                        {status === 'left' && <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />}
                        {regua.leftPole}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wider uppercase">
                        Zona Neutra (50%)
                      </span>
                      <span className={`transition-colors ${status === 'right' ? 'text-indigo-600 dark:text-indigo-400 font-black flex items-center gap-1' : 'text-slate-500 dark:text-slate-400'}`}>
                        {regua.rightPole}
                        {status === 'right' && <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />}
                      </span>
                    </div>

                    {/* Trilho elegante com overflow visível e ponteiro flutuante */}
                    <div className="relative pt-6 pb-2 px-1">
                      {/* Trilho base */}
                      <div className="relative h-2 w-full bg-slate-200 dark:bg-slate-700/70 rounded-full">
                        {/* Zona central de equilíbrio */}
                        <div className="absolute top-0 bottom-0 left-[42%] right-[42%] bg-indigo-500/20 dark:bg-indigo-400/25 rounded-sm" />

                        {/* Marcadores discretos (ticks) */}
                        <div className="absolute top-[-2px] bottom-[-2px] left-[25%] w-[1.5px] bg-slate-300 dark:bg-slate-600" />
                        <div className="absolute top-[-4px] bottom-[-4px] left-[50%] w-[2px] bg-slate-400 dark:bg-slate-500" />
                        <div className="absolute top-[-2px] bottom-[-2px] left-[75%] w-[1.5px] bg-slate-300 dark:bg-slate-600" />

                        {/* Preenchimento sutil a partir do centro (50%) até a posição atual */}
                        <div
                          className="absolute top-0 bottom-0 bg-indigo-500/40 dark:bg-indigo-400/40 rounded-full transition-all duration-700"
                          style={{
                            left: position >= 50 ? '50%' : `${position}%`,
                            width: `${Math.abs(position - 50)}%`,
                          }}
                        />

                        {/* Indicador Flutuante Estilizado com Badge Superior */}
                        <div
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-700 ease-out z-20 group"
                          style={{ left: `${position}%` }}
                        >
                          {/* Mini badge superior flutuante com a porcentagem exata */}
                          <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black font-mono shadow-md whitespace-nowrap pointer-events-none">
                            {position.toFixed(0)}%
                            {/* Triângulo indicador do balãozinho */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 border-t-slate-900 dark:border-t-white" />
                          </div>

                          {/* Botão circular elegante sobre o trilho */}
                          <div className="w-5 h-5 rounded-full bg-indigo-600 dark:bg-indigo-500 border-2 border-white dark:border-slate-900 shadow-md ring-4 ring-indigo-500/20 flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Result & Explanation Card */}
                <div className="lg:col-span-5">
                  <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/25 border border-indigo-100/60 dark:border-indigo-900/40 border-l-4 border-l-indigo-500 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Resultado Atual
                      </span>
                      <span className="text-xs font-black text-indigo-700 dark:text-indigo-300">
                        {position.toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {explanation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReguasComportamentaisTalentos;
