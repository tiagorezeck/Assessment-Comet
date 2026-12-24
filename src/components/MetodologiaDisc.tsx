import React, { useState } from 'react';
import { DiscStyle } from '../types/disc';
import { FONT, NAVY, SANS, T } from '../data/discData';
import { PROFILES_CATALOG } from '../data/discProfilesData';
import {
  BookOpen,
  Compass,
  Layers,
  Activity,
  Flame,
  Sparkles,
  HelpCircle,
  TrendingUp,
  Brain,
  Shield,
  Zap,
  Users,
  Target,
  Sliders,
  CheckCircle2,
  Info,
  ChevronRight,
} from 'lucide-react';
import { DiscArchetypesCatalog } from './DiscArchetypesCatalog';

export const MetodologiaDisc: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'fundamentos' | 'quadrantes' | 'graficos' | 'atual' | 'combinacoes'>('fundamentos');
  const [selectedStyle, setSelectedStyle] = useState<DiscStyle>('D');

  const styleDetails: Record<
    DiscStyle,
    {
      title: string;
      archetype: string;
      emotion: string;
      fear: string;
      orientation: string;
      pace: string;
      highTraits: string[];
      lowTraits: string[];
      decision: string;
      communication: string;
      idealEnv: string;
      howToLead: string[];
    }
  > = {
    D: {
      title: 'Dominância',
      archetype: PROFILES_CATALOG.D.title,
      emotion: 'Coragem, Firmeza e Impaciência',
      fear: 'Falhar, ser manipulado ou perder o controle',
      orientation: 'Resultados e Tarefas imediatas',
      pace: 'Acelerado, assertivo e direto',
      highTraits: ['Competitivo', 'Decidido', 'Orientado a desafios', 'Pioneiro', 'Direto'],
      lowTraits: ['Prudente', 'Acolhedor', 'Avesso a atritos', 'Ponderado', 'Pacífico'],
      decision: 'Rápida, baseada em lógica direta de causa e efeito e metas.',
      communication: 'Breve, objetiva, focada no "o quê" e prazos.',
      idealEnv: 'Ambientes dinâmicos com autonomia, liberdade de ação e metas desafiadoras.',
      howToLead: [
        'Seja direto e vá direto ao ponto sem rodeios.',
        'Apresente problemas como oportunidades e desafios a vencer.',
        'Dê autonomia nas decisões operacionais e cobre os resultados finais.',
        'Não microgerencie nem imponha restrições burocráticas excessivas.',
      ],
    },
    I: {
      title: 'Influência',
      archetype: PROFILES_CATALOG.I.title,
      emotion: 'Otimismo, Entusiasmo e Empatia',
      fear: 'Rejeição social, isolamento ou perda de prestígio',
      orientation: 'Pessoas, Relacionamentos e Ideias',
      pace: 'Ágil, expansivo e expressivo',
      highTraits: ['Persuasivo', 'Sociável', 'Otimista', 'Inspirador', 'Carismático'],
      lowTraits: ['Factual', 'Reservado', 'Cético', 'Crítico', 'Contido'],
      decision: 'Intuitiva, rápida e fortemente influenciada pelo impacto nas pessoas.',
      communication: 'Calorosa, persuasiva, narrativa, focada no "quem" e visão.',
      idealEnv: 'Espaços colaborativos, com interação constante, reconhecimento e pouca rotina fechada.',
      howToLead: [
        'Destaque seu brilho, elogie em público e reconheça suas ideias.',
        'Estimule o trabalho em equipe e projetos que exijam contato humano.',
        'Ajude a manter foco no fechamento de tarefas com lembretes amigáveis.',
        'Evite ambientes frios, isolados ou extremamente burocráticos.',
      ],
    },
    S: {
      title: 'Estabilidade',
      archetype: PROFILES_CATALOG.S.title,
      emotion: 'Serenidade, Lealdade e Paciência',
      fear: 'Mudanças bruscas, instabilidade e conflitos interpessoais',
      orientation: 'Processos estáveis, Pessoas e Cooperação',
      pace: 'Constante, metódico e moderado',
      highTraits: ['Confiável', 'Bom ouvinte', 'Leal', 'Paciente', 'Harmonioso'],
      lowTraits: ['Inquieto', 'Impulsivo', 'Agressivo', 'Ávido por novidades', 'Crítico'],
      decision: 'Ponderada, cautelosa, ouvindo a opinião do time e buscando consenso.',
      communication: 'Amigável, atenciosa, empática, focada no "como" e no processo.',
      idealEnv: 'Ambientes previsíveis, respeitosos, com estabilidade e processos claros.',
      howToLead: [
        'Comunique mudanças com antecedência e justifique os motivos com carinho.',
        'Mostre apoio genuíno e crie um clima seguro sem sobressaltos.',
        'Reconheça a lealdade e a consistência contínua na entrega.',
        'Não pressione por decisões imediatas sem tempo adequado de reflexão.',
      ],
    },
    C: {
      title: 'Conformidade',
      archetype: PROFILES_CATALOG.C.title,
      emotion: 'Cautela, Rigor e Perfeccionismo',
      fear: 'Cometer erros, ser criticado por falha técnica ou falta de critérios',
      orientation: 'Qualidade, Dados, Regras e Precisão',
      pace: 'Analítico, sistemático e reflexivo',
      highTraits: ['Preciso', 'Meticuloso', 'Lógico', 'Disciplinado', 'Crítico'],
      lowTraits: ['Informal', 'Despreocupado', 'Flexível em regras', 'Intuitivo'],
      decision: 'Lógica, criteriosa, baseada em dados, precedentes e análise de riscos.',
      communication: 'Formal, detalhada, rica em evidências, focada no "porquê" e dados.',
      idealEnv: 'Ambientes estruturados com altos padrões de qualidade e critérios objetivos.',
      howToLead: [
        'Forneça dados claros, fatos e padrões de qualidade esperados.',
        'Dê tempo para análise profunda antes de exigir conclusões definitivas.',
        'Respeite seu padrão de excelência e valorize o rigor técnico.',
        'Evite feedbacks emocionais vagos; prefira apontamentos técnicos e objetivos.',
      ],
    },
  };

  return (
    <div style={{ fontFamily: SANS }} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden">
      {/* ── CABEÇALHO DA METODOLOGIA ── */}
      <div
        style={{
          background: `linear-gradient(135deg, ${NAVY} 0%, #1e1b4b 60%, #312e81 100%)`,
        }}
        className="p-6 md:p-8 text-white relative overflow-hidden"
      >
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-white/20 text-indigo-100 border border-white/25">
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              Guia Completo da Metodologia DISC
            </span>
            <span className="text-xs text-white/60">
              Fundamentos · William M. Marston
            </span>
          </div>

          <h2 style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-2">
            Metodologia DISC & Dinâmica Comportamental
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Entenda como funciona a teoria criada por William Moulton Marston (1928), os 2 eixos fundamentais,
            a matriz dos 4 quadrantes e a leitura dos 3 gráficos: <strong>Natural</strong>, <strong>Adaptado</strong> e{' '}
            <strong>Atual (como está seu desenvolvimento hoje)</strong>.
          </p>
        </div>
      </div>

      {/* ── NAVEGAÇÃO DE TÓPICOS DA METODOLOGIA ── */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-4 md:px-6 flex items-center overflow-x-auto no-scrollbar gap-1">
        {[
          { id: 'fundamentos', label: '1. Fundamentos & 2 Eixos', icon: <Compass className="w-4 h-4" /> },
          { id: 'quadrantes', label: '2. Os 4 Quadrantes DISC', icon: <Layers className="w-4 h-4" /> },
          { id: 'graficos', label: '3. A Tríade dos 3 Gráficos', icon: <Activity className="w-4 h-4" /> },
          { id: 'atual', label: '4. Seu Desenvolvimento Hoje', icon: <TrendingUp className="w-4 h-4" /> },
          { id: 'combinacoes', label: '5. Perfis Combinados & Blends', icon: <Sparkles className="w-4 h-4" /> },
        ].map((tab) => {
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-3.5 text-xs font-bold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                active
                  ? 'border-indigo-600 text-indigo-700 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100/50'
              }`}
            >
              <span className={active ? 'text-indigo-600' : 'text-slate-400'}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── CONTEÚDO DOS TÓPICOS ── */}
      <div className="p-6 md:p-8 space-y-8 bg-[#FDFDFE]">
        {/* ============================================================== */}
        {/* TÓPICO 1: FUNDAMENTOS & OS 2 EIXOS                             */}
        {/* ============================================================== */}
        {activeSection === 'fundamentos' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-600" />
                Origem & Propósito da Avaliação DISC
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                O modelo DISC foi proposto pelo psicólogo de Harvard <strong>Dr. William Moulton Marston</strong> em seu livro
                clássico <em>Emotions of Normal People</em> (1928). Ao contrário dos testes psiquiátricos da época que focavam em patologias,
                Marston propôs um modelo para compreender as emoções e os comportamentos de <strong>pessoas saudáveis</strong> em diferentes ambientes.
                Mais tarde, nos anos 1940 e 1950, Walter Clarke estruturou o primeiro instrumento psicométrico prático baseado no vetor de atividade DISC.
              </p>
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 leading-relaxed font-medium">
                <strong>Importante:</strong> O teste DISC <em>não avalia caráter, ética, inteligência geral (QI) ou competência profissional técnica</em>.
                Ele mede <strong>preferências comportamentais e estilos de comunicação observáveis</strong>: como a pessoa prefere agir, decidir, se comunicar e reagir a pressões do ambiente.
              </div>
            </div>

            {/* O Modelo dos 2 Eixos Fundamentais */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="mb-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  Estrutura Geométrica Comportamental
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Os 2 Eixos Que Dão Origem Aos 4 Perfis
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Todo o comportamento no DISC nasce do cruzamento entre a <strong>Percepção do Ambiente</strong> e a <strong>Resposta ao Ambiente</strong>.
                </p>
              </div>

              {/* Matriz Visual dos 2 Eixos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Eixo Vertical */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-black uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-indigo-600" />
                    <span>Eixo 1: Foco de Orientação Primária</span>
                  </div>
                  <div className="space-y-3 mt-3">
                    <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                      <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                        <span>Foco em Tarefas & Resultados (D e C)</span>
                        <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">Racional</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                        Ambiente percebido como exigente ou desafiador. A prioridade é resolver problemas, controlar metas, estruturar processos e atingir eficácia objetiva.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                      <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                        <span>Foco em Pessoas & Relações (I e S)</span>
                        <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">Relacional</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                        Ambiente percebido como favorável ou acolhedor. A prioridade é conectar pessoas, construir confiança, motivar, harmonizar e cooperar em equipe.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Eixo Horizontal */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-black uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    <span>Eixo 2: Ritmo de Resposta & Velocidade</span>
                  </div>
                  <div className="space-y-3 mt-3">
                    <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                      <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                        <span>Ritmo Acelerado & Proativo (D e I)</span>
                        <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded font-bold">Assertivo</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                        Ação rápida, ímpeto de moldar o ambiente, assertividade, espontaneidade, gosto por velocidade e iniciativa constante.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                      <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                        <span>Ritmo Moderado & Reflexivo (S e C)</span>
                        <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">Ponderado</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                        Ação prudente, escuta atenta, preferência por previsibilidade, precisão ou cooperação contínua sem precipitação.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Diagrama Quadrante Interativo */}
              <div className="mt-6 p-4 rounded-2xl bg-slate-900 text-white">
                <div className="text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Mapa dos 4 Quadrantes no Espaço Comportamental
                </div>
                <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
                  <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-600/40 text-center">
                    <span className="text-rose-400 font-black text-xl">D</span>
                    <div className="text-xs font-bold text-white mt-1">Dominância</div>
                    <div className="text-[10px] text-rose-300">Rápido + Foco em Resultados</div>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-950/80 border border-amber-600/40 text-center">
                    <span className="text-amber-400 font-black text-xl">I</span>
                    <div className="text-xs font-bold text-white mt-1">Influência</div>
                    <div className="text-[10px] text-amber-300">Rápido + Foco em Pessoas</div>
                  </div>
                  <div className="p-4 rounded-xl bg-blue-950/80 border border-blue-600/40 text-center">
                    <span className="text-blue-400 font-black text-xl">C</span>
                    <div className="text-xs font-bold text-white mt-1">Conformidade</div>
                    <div className="text-[10px] text-blue-300">Moderado + Foco em Resultados</div>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-600/40 text-center">
                    <span className="text-emerald-400 font-black text-xl">S</span>
                    <div className="text-xs font-bold text-white mt-1">Estabilidade</div>
                    <div className="text-[10px] text-emerald-300">Moderado + Foco em Pessoas</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TÓPICO 2: OS 4 QUADRANTES DISC EM DETALHE                      */}
        {/* ============================================================== */}
        {activeSection === 'quadrantes' && (
          <div className="space-y-6">
            {/* Seletor de estilo para aprofundamento */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => {
                const isSel = selectedStyle === k;
                const tok = T[k];
                return (
                  <button
                    key={k}
                    onClick={() => setSelectedStyle(k)}
                    style={{
                      borderColor: isSel ? tok.hex : '#e2e8f0',
                      background: isSel ? tok.light : '#ffffff',
                    }}
                    className="p-4 rounded-2xl border-2 transition-all cursor-pointer text-left shadow-2xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        style={{ background: tok.hex }}
                        className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-black text-white"
                      >
                        {k}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">{tok.tag}</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">{tok.label}</div>
                  </button>
                );
              })}
            </div>

            {/* Ficha completa do estilo selecionado */}
            {(() => {
              const info = styleDetails[selectedStyle];
              const tok = T[selectedStyle];

              return (
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          style={{ background: tok.hex }}
                          className="px-2.5 py-0.5 rounded-md text-xs font-black text-white"
                        >
                          Fator {selectedStyle}
                        </span>
                        <h3 className="text-xl font-bold text-slate-900">{info.title}</h3>
                        <span className="text-xs text-slate-500 font-medium">({info.archetype})</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Orientação: <strong>{info.orientation}</strong> · Ritmo: <strong>{info.pace}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Emoção Predominante</div>
                      <div className="text-xs font-bold text-slate-800">{info.emotion}</div>
                    </div>
                  </div>

                  {/* 4 Blocos de Análise Rápida */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Maior Medo</div>
                      <div className="text-xs font-bold text-rose-700">{info.fear}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Tomada de Decisão</div>
                      <div className="text-xs text-slate-800 leading-snug">{info.decision}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Comunicação Típica</div>
                      <div className="text-xs text-slate-800 leading-snug">{info.communication}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Ambiente Ideal</div>
                      <div className="text-xs text-slate-800 leading-snug">{info.idealEnv}</div>
                    </div>
                  </div>

                  {/* Traços em Alta vs Traços em Baixa */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
                      <div className="text-xs font-bold text-emerald-900 mb-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Quando este perfil está ALTO no indivíduo:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {info.highTraits.map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-semibold text-emerald-800 shadow-2xs"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-slate-500" />
                        <span>Quando este perfil está BAIXO no indivíduo:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {info.lowTraits.map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600 shadow-2xs"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Como Liderar e se Comunicar com esse perfil */}
                  <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                    <div className="text-xs font-bold text-indigo-900 mb-2 flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-indigo-600" />
                      <span>Boas Práticas de Gestão & Liderança para o Estilo {selectedStyle}:</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {info.howToLead.map((tip, idx) => (
                        <li key={idx} className="text-xs text-indigo-950 flex items-start gap-1.5 leading-relaxed">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ============================================================== */}
        {/* TÓPICO 3: A TRÍADE DOS 3 GRÁFICOS                              */}
        {/* ============================================================== */}
        {activeSection === 'graficos' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Por Que Analisar Três Gráficos Comportamentais?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Em avaliações comportamentais modernas e rigorosas, analisar apenas uma pontuação geral esconde
                as tensões e nuances do dia a dia. A tríade <strong>Natural · Adaptado · Atual</strong> permite
                enxergar quem a pessoa é na essência, como ela está respondendo ao seu trabalho e qual é o seu
                custo de energia psíquica.
              </p>
            </div>

            {/* Os 3 Gráficos lado a lado */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Gráfico I: Natural */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                      Gráfico I
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mb-1">
                    Perfil Natural (Inato)
                  </h4>
                  <div className="text-[11px] text-slate-500 font-medium mb-3">
                    Comportamento Básico / Sob Pouca Pressão
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    É o seu estilo genuíno quando você está relaxado, em casa ou agindo de maneira espontânea. Não consome energia extra para ser mantido, pois é a sua resposta instintiva.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                  Capturado na rodada dedicada de 24 quadras de escolha forçada do Perfil Natural (equilíbrio entre "Mais" e "Menos", escala simétrica 5–95).
                </div>
              </div>

              {/* Gráfico II: Adaptado */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-3 h-3 rounded-full bg-indigo-500" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded">
                      Gráfico II
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mb-1">
                    Perfil Adaptado (No Trabalho)
                  </h4>
                  <div className="text-[11px] text-slate-500 font-medium mb-3">
                    Demanda Externa & Resposta ao Cargo
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Como você sente que precisa se comportar para ter sucesso, aprovação ou resultados no seu ambiente profissional atual. Mostra os ajustes que você faz conscientemente.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                  Capturado em rodada independente de 24 quadras de escolha forçada do Perfil Adaptado (sem repetição de palavras com o Natural, escala simétrica 5–95).
                </div>
              </div>

              {/* Gráfico III: Atual */}
              <div className="p-5 rounded-2xl bg-white border-2 border-indigo-500/40 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-3 h-3 rounded-full bg-indigo-600 animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded">
                      Gráfico III · Destaque
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mb-1">
                    Perfil Atual (Seu Desenvolvimento Hoje)
                  </h4>
                  <div className="text-[11px] text-indigo-600 font-bold mb-3">
                    Linha de Energia 50 / Síntese Operacional
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    A síntese prática de como você está operando hoje. Revela onde você está colocando seu foco comportamental ativo (≥ 56) e onde prefere o pólo oposto (≤ 44), com zona neutra entre 45 e 55.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                  Calculado pela média aritmética consolidada entre os escores Natural e Adaptado na escala simétrica de 5 a 95.
                </div>
              </div>
            </div>

            {/* Gap de Adaptação e Energia */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1 flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-indigo-600" />
                Interpretação do Índice de Esforço de Adaptação (Stress Gap)
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Quanto mais próximos os perfis Natural e Adaptado estiverem, menor é o estresse e o desgaste cognitivo do indivíduo no cargo.
                Quando há grandes discrepâncias (por exemplo, um Natural S que precisa atuar com alto D e alta velocidade), há um consumo contínuo
                de energia de adaptação que a liderança deve acompanhar para evitar exaustão profissional (burnout).
              </p>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TÓPICO 4: SEU DESENVOLVIMENTO HOJE (ALGORITMO MARCO ZERO 50%)  */}
        {/* ============================================================== */}
        {activeSection === 'atual' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-2 mb-2 text-indigo-600">
                <TrendingUp className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">
                  Como Ler o Gráfico "Atual: Como Está Seu Desenvolvimento Hoje"
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                Baseado no motor ipsativo duplo simétrico de <strong>48 quadras separadas</strong> (24 Natural + 24 Adaptado),
                o <strong>Perfil Atual</strong> consolida os dois estados em uma escala simétrica de <strong>5 a 95</strong> com a <strong>Linha de Energia em 50</strong> como eixo central.
              </p>

              {/* Guia das 3 Faixas da Linha de Energia */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    <span>Acima da Linha (≥ 56)</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 mb-1">Traço Ativo no Momento</div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Indica expressão ativa e marcante do fator no seu cotidiano atual (56–69 Alto · ≥ 70 Muito Alto).
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    <span>Zona Neutra (45 a 55)</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 mb-1">Equilíbrio Situacional</div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    O traço opera próximo da Linha de Energia 50, com uso flexível e calibrado conforme o contexto.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-100 border border-slate-200">
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    <span>Abaixo da Linha (≤ 44)</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 mb-1">Pólo Oposto / Contenção</div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Reflete preferência natural pelo pólo comportamental oposto (31–44 Baixo · ≤ 30 Muito Baixo) — não representa defeito ou fraqueza.
                  </p>
                </div>
              </div>
            </div>

            {/* Como o Algoritmo Funciona */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                O Algoritmo Real de Cálculo (Natural, Adaptado e Atual):
              </h4>
              <div className="p-4 rounded-xl bg-white border border-slate-200 font-mono text-xs text-indigo-900 mb-3 space-y-1">
                <div>Natural[X]  = 50 + ((MaisNat[X] − MenosNat[X]) / 24) × 45</div>
                <div>Adaptado[X] = 50 + ((MaisAdp[X] − MenosAdp[X]) / 24) × 45</div>
                <div>Atual[X]    = round((Natural[X] + Adaptado[X]) / 2)</div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Cada rodada utiliza <strong>24 quadras independentes de escolha forçada</strong> (48 quadras no total, sem repetição de palavras entre Natural e Adaptado), garantindo simetria total entre 5 e 95 em torno da Linha de Energia 50. As questões situacionais (<em>Força &amp; Liderança</em>) e as 16 afirmações Likert de autopercepção <strong>não alteram os escores D, I, S ou C</strong> — o bloco Likert alimenta exclusivamente o Índice de Consistência.
              </p>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TÓPICO 5: PERFIS COMBINADOS & BLENDS                           */}
        {/* ============================================================== */}
        {activeSection === 'combinacoes' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Ninguém é 100% de uma Única Letra
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                O ser humano é multifacetado. A grande maioria das pessoas possui <strong>um estilo primário</strong> acompanhado de um <strong>estilo secundário</strong> forte, formando o que a metodologia chama de <em>Perfis Compostos ou Blends</em>.
              </p>
            </div>

            {/* Tabela dos Principais Blends de Referência Rápida */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { combo: 'DI / ID', primary: 'DI', secondary: 'ID' },
                { combo: 'DS / SD', primary: 'DS', secondary: 'SD' },
                { combo: 'DC / CD', primary: 'DC', secondary: 'CD' },
                { combo: 'IS / SI', primary: 'IS', secondary: 'SI' },
                { combo: 'IC / CI', primary: 'IC', secondary: 'CI' },
                { combo: 'SC / CS', primary: 'SC', secondary: 'CS' },
              ].map((b, idx) => {
                const primaryItem = PROFILES_CATALOG[b.primary];
                const secondaryItem = PROFILES_CATALOG[b.secondary];
                return (
                  <div key={idx} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-black text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded shrink-0">
                        {b.combo}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white text-right truncate">
                        {primaryItem.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      {primaryItem.subtitle}. Variação ({b.secondary}): {secondaryItem.title}.
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Catálogo Completo dos 16 Arquétipos e Perfis Combinados */}
            <DiscArchetypesCatalog />
          </div>
        )}
      </div>
    </div>
  );
};
