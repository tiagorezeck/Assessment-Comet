import React from 'react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
} from '../../modules/temperamentos/original/temperamentProfilesData';
import {
  TemperamentClassificationResult,
  TemperamentPercentages,
  TraitAnalysisResult,
} from '../../modules/temperamentos/temperamentAlgorithm';
import {
  ELEMENT_MAPPING,
  getPredominanceBand,
  getTemperamentPairMatrix,
} from '../../modules/temperamentos/temperamentMatrixData';
import {
  Sliders,
  Sparkles,
  AlertTriangle,
  Flame,
  Wind,
  Waves,
  Mountain,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  Info,
  Layers,
} from 'lucide-react';

interface TemperamentInteractionRulerProps {
  classification: TemperamentClassificationResult;
  percentages: TemperamentPercentages;
  traitAnalysis?: TraitAnalysisResult;
}

// Explicações comportamentais diretas, simples e objetivas para qualidades do radar
function getQualityBehaviorDescription(label: string, temperament: TemperamentKey): string {
  const map: Record<string, string> = {
    Comunicativo: 'Facilidade natural para construir relacionamentos, se expressar com clareza e criar pontes interpessoais.',
    Entusiasta: 'Capacidade de contagiar grupos com energia positiva, trazendo motivação para novos projetos.',
    Afável: 'Postura acolhedora e acessível que transmite calor humano e gera empatia imediata.',
    Simpático: 'Habilidade de agradar e criar clima harmonioso nas interações sociais.',
    'Bom companheiro': 'Lealdade e presença constante na rotina, fortalecendo a união dos pares.',
    Compreensivo: 'Sensibilidade para ouvir o outro sem julgamentos precoces, respeitando diferentes visões.',
    Sociável: 'Desenvoltura para transitar em ambientes diversos e conectar pessoas.',
    Destacado: 'Presença marcante e magnetismo pessoal em apresentações e grupos.',
    Crédulo: 'Disposição para confiar nos outros de forma aberta e otimista.',
    Líder: 'Capacidade nata de assumir a frente, dar direção e mobilizar equipes para metas.',
    Decidido: 'Agilidade para tomar decisões sob incerteza sem protelar ações.',
    Audacioso: 'Coragem para assumir riscos calculados e desafiar o status quo.',
    Resoluto: 'Firmeza de propósito e determinação inabalável para ir até o fim.',
    Independente: 'Autonomia para agir por conta própria sem depender de validação constante.',
    Prático: 'Foco direto na resolução funcional dos problemas sem rodeios.',
    Eficiente: 'Capacidade de otimizar tempo e recursos com alta produtividade.',
    Energético: 'Vitalidade e ritmo acelerado de trabalho para colocar ideias em prática.',
    Otimista: 'Visão orientada a soluções e oportunidade mesmo em cenários adversos.',
    Calmo: 'Tranquilidade e controle emocional em situações de estresse ou crise.',
    Tranquilo: 'Ritmo sereno e pacificado que desarmar tensões ao redor.',
    Cumpridor: 'Pontualidade e responsabilidade rigorosa com compromissos assumidos.',
    Diplomata: 'Habilidade para mediar conflitos e encontrar pontos de acordo neutros.',
    'Bem-humorado': 'Leveza e bom humor que tornam a convivência diária agradável.',
    Conservador: 'Prudência na preservação daquilo que já funciona com segurança.',
    Minucioso: 'Atenção aos detalhes finos e busca por precisão em cada entrega.',
    Sensível: 'Profundidade empática para perceber nuances emocionais e necessidades sutis.',
    Idealista: 'Busca por altos padrões morais, propósito e excelência conceitual.',
    Leal: 'Fidelidade e comprometimento profundo a causas, pessoas e valores.',
    Dedicado: 'Esforço contínuo e esmero focado no aperfeiçoamento constante.',
    Criativo: 'Capacidade de conceber soluções originais e visões inovadoras.',
    Profundo: 'Reflexão analítica consistente antes de tirar conclusões precipitadas.',
    Artístico: 'Sensibilidade estética e talento para dar forma harmoniosa às ideias.',
    Habilidoso: 'Destreza e competência técnica aprimorada para executar tarefas complexas.',
  };
  return map[label] || `Comportamento positivo do temperamento ${temperament} que fortalece o perfil e gera resultados.`;
}

// Explicações comportamentais diretas, simples e objetivas para debilidades do radar
function getDebilidadeBehaviorDescription(label: string, temperament: TemperamentKey): string {
  const map: Record<string, string> = {
    Volúvel: 'Tendência a mudar de opinião ou foco com frequência diante de novidades.',
    Impulsivo: 'Risco de reagir no calor do momento sem ponderar consequências futuras.',
    Exagerado: 'Propensão a dramatizar ou amplificar fatos e emoções.',
    Inseguro: 'Hesitação interna sobre a própria capacidade diante de desafios novos.',
    Barulhento: 'Risco de dominar o espaço de conversa sem dar margem à escuta.',
    Medroso: 'Cautela excessiva que pode paralisar a tomada de iniciativa.',
    Egocêntrico: 'Foco excessivo nas próprias vontades em detrimento das necessidades alheias.',
    Indisciplinado: 'Dificuldade para manter rotinas constantes e tarefas repetitivas.',
    Iracundo: 'Irritabilidade rápida quando contrariado ou confrontado.',
    Sarcástico: 'Uso de ironia afiada que pode machucar ou afastar parceiros.',
    Impaciente: 'Tolerância baixa com processos lentos ou pessoas de ritmo calmo.',
    Vaidoso: 'Busca excessiva por reconhecimento pessoal e destaque.',
    Intolerante: 'Dificuldade para aceitar ritmos, erros ou perspectivas diferentes.',
    Astucioso: 'Tendência a contornar regras de forma estratégica em benefício próprio.',
    Insensível: 'Foco excessivo em metas podendo desconsiderar o impacto humano.',
    Autossuficiente: 'Dificuldade de pedir ajuda ou delegar, sobrecarregando a si mesmo.',
    Inflexível: 'Resistência a mudar de ideia depois de tomar uma posição rígida.',
    Vingativo: 'Dificuldade em esquecer ofensas ou mágoas passadas.',
    Crítico: 'Olhar hiper-focado em falhas ou imperfeições de pessoas e processos.',
    Antissocial: 'Necessidade de isolamento que pode afastar conexões importantes.',
    Confuso: 'Sobreposição de pensamentos que dificulta a clareza de prioridades.',
    Pessimista: 'Antecipação do pior cenário antes mesmo de tentar executar.',
    Amuado: 'Reação de fechamento e silêncio diante de frustrações.',
    Egoísta: 'Priorização dos próprios interesses e conforto individual.',
    Calculista: 'Análise excessivamente fria das vantagens de cada interação.',
    Desmotivado: 'Falta de impulso para iniciar projetos sem um estímulo externo.',
    Temeroso: 'Evitação de riscos e confrontos por receio de instabilidade.',
    Introvertido: 'Tendência a guardar percepções sem se posicionar verbalmente.',
    Desconfiado: 'Suspeita prévia sobre intenções de terceiros antes de criar vínculo.',
    Contemplativo: 'Foco exagerado em pensar sem converter a reflexão em ação.',
    Pretensioso: 'Postura velada de superioridade em relação às escolhas alheias.',
    Indeciso: 'Paralisia por análise ao ponderar opções sem bater o martelo.',
  };
  return map[label] || `Tendência de atenção do temperamento ${temperament} a ser dosada para evitar atritos.`;
}

export const TemperamentInteractionRuler: React.FC<TemperamentInteractionRulerProps> = ({
  classification,
  percentages,
  traitAnalysis,
}) => {
  const { type, primary, secondary, relativePair, hasSecondThirdTie, tieNotes } = classification;

  // Extrai as principais qualidades e debilidades para as explicações limpas de Forças e Desafios
  const topQualities = traitAnalysis?.topQualities || [];
  const topDebilidades = traitAnalysis?.topDebilidades || [];

  // 1. CASO TRATAMENTO: PERFIL EQUILIBRADO ENTRE OS 4 TEMPERAMENTOS (25% CADA)
  if (type === 'quatro_equilibrados') {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 backdrop-blur-xl shadow-xl space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="p-2.5 rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block">
              Módulo Automático de Compatibilidade
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white font-serif">
              Compatibilidade entre Temperamentos e Elementos (Perfil Equilibrado)
            </h3>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          O teste identificou uma distribuição exatamente uniforme de <strong>25% para cada temperamento</strong>. Nenhuma dupla sobressai sobre as demais. O sistema preserva a neutralidade real sem inventar uma combinação artificial.
        </p>

        {/* Barra Uniforme de 4 Cores */}
        <div className="space-y-2">
          <div className="h-4 w-full rounded-full overflow-hidden flex">
            <div className="w-1/4 h-full bg-rose-500" title="Colérico 25%" />
            <div className="w-1/4 h-full bg-amber-500" title="Sanguíneo 25%" />
            <div className="w-1/4 h-full bg-emerald-500" title="Fleumático 25%" />
            <div className="w-1/4 h-full bg-blue-500" title="Melancólico 25%" />
          </div>
          <div className="grid grid-cols-4 text-center text-[11px] font-bold text-slate-500 font-mono">
            <span>🔥 Colérico 25%</span>
            <span>💨 Sanguíneo 25%</span>
            <span>🌊 Fleumático 25%</span>
            <span>⛰️ Melancólico 25%</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. CASO TRATAMENTO: PREDOMINANTE ÚNICO (> 50% GLOBAL)
  if (type === 'unico_predominante') {
    const pElem = ELEMENT_MAPPING[primary];
    const pGlobal = percentages[primary];

    return (
      <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 backdrop-blur-xl shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
                Módulo Automático de Compatibilidade · Predominância Única
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white font-serif">
                Compatibilidade {pElem.name.toUpperCase()} ({pElem.element.toUpperCase()}) — {pGlobal}% Global
              </h3>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
            Intensidade Superior a 50%
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Seu perfil apresenta um temperamento estritamente dominante (<strong>{pGlobal}% global</strong>). O sistema exibe a compatibilidade focada na intensidade do temperamento principal, detalhando forças e desafios de forma direta.
        </p>

        {/* Barra Adaptada de Intensidade do Temperamento Único */}
        <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-center text-xs font-extrabold">
            <span style={{ color: pElem.color }}>
              {pElem.elementIcon} {pElem.name} ({pElem.element})
            </span>
            <span className="font-mono text-slate-700 dark:text-slate-300">
              {pGlobal}% do Total Global
            </span>
          </div>
          <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden relative">
            <div
              className="h-full transition-all duration-500 rounded-full"
              style={{
                width: `${pGlobal}%`,
                backgroundColor: pElem.color,
              }}
            />
          </div>
        </div>

        {/* Bloco de Forças e Desafios com base no Radar */}
        {topQualities.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Forças em Destaque no Radar</span>
              </div>
              <div className="space-y-2">
                {topQualities.slice(0, 3).map((q) => (
                  <div key={q.id} className="text-xs text-slate-700 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">{q.label} ({q.value}%):</strong>{' '}
                    {getQualityBehaviorDescription(q.label, q.temperament)}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <span>Desafios em Destaque no Radar</span>
              </div>
              <div className="space-y-2">
                {topDebilidades.slice(0, 3).map((d) => (
                  <div key={d.id} className="text-xs text-slate-700 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">{d.label} ({d.value}%):</strong>{' '}
                    {getDebilidadeBehaviorDescription(d.label, d.temperament)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. CASO DUPLA PREDOMINANTE (OU DUPLA EQUILIBRADA): RÉGUA COMPLETA COM MATRIZ DE 6 COMBINAÇÕES
  const pairData = getTemperamentPairMatrix(primary, secondary);
  const { matrix, temp1, temp2, temp1Element, temp2Element } = pairData;

  const r1 = relativePair?.primaryRelativePercent ?? 50;
  const r2 = relativePair?.secondaryRelativePercent ?? 50;
  const p1Global = relativePair?.primaryGlobalPercent ?? percentages[primary];
  const p2Global = relativePair?.secondaryGlobalPercent ?? percentages[secondary];

  const band = getPredominanceBand(r1);

  // Seleciona a interpretação orientada pelo percentual relativo
  let activeInterpretationText = matrix.balancedInterpretation;
  if (r1 >= 55) {
    activeInterpretationText = matrix.primaryDominantInterpretation;
  } else if (r2 >= 55) {
    activeInterpretationText = matrix.secondaryDominantInterpretation;
  }

  return (
    <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 backdrop-blur-xl shadow-xl space-y-7 select-none">
      {/* ── 3.1. HEADER DO MÓDULO DE COMPATIBILIDADE ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-black uppercase tracking-wider mb-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>Módulo Automático de Compatibilidade</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
            Compatibilidade entre Temperamentos e Elementos
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cálculo automático da complementaridade, forças, desafios e dinâmica comportamental da dupla
          </p>
        </div>

        {/* Badge da Metáfora Oficial */}
        <div className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-800 dark:text-slate-200 shrink-0 flex items-center gap-2">
          <span>
            {temp1Element.elementIcon} + {temp2Element.elementIcon}
          </span>
          <span className="font-serif italic font-black uppercase tracking-wide text-amber-600 dark:text-amber-400">
            "{matrix.metaphor}"
          </span>
        </div>
      </div>

      {/* ── 3.2. A RÉGUA VISUAL HORIZONTAL (AUTOMÁTICA E NÃO INTERATIVA) ── */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-6">
        {/* Extremidades com Nomes, Elementos e Percentuais */}
        <div className="grid grid-cols-2 gap-4 items-center">
          {/* Lado Esquerdo (Temperamento Primário) */}
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-2xl border ${temp1Element.badgeBg} ${temp1Element.badgeBorder} shrink-0 text-xl`}
            >
              {temp1Element.elementIcon}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black uppercase tracking-wider text-slate-900 dark:text-white font-serif">
                  {temp1Element.name}
                </span>
                <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  ({temp1Element.element})
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="text-xs sm:text-sm font-mono font-black"
                  style={{ color: temp1Element.color }}
                >
                  {r1}% Relativo
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  ({p1Global}% Global)
                </span>
              </div>
            </div>
          </div>

          {/* Lado Direito (Temperamento Secundário) */}
          <div className="flex items-center justify-end gap-3 text-right">
            <div>
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  ({temp2Element.element})
                </span>
                <span className="text-sm sm:text-base font-black uppercase tracking-wider text-slate-900 dark:text-white font-serif">
                  {temp2Element.name}
                </span>
              </div>
              <div className="flex items-center justify-end gap-2 mt-0.5">
                <span className="text-[11px] text-slate-400 font-medium">
                  ({p2Global}% Global)
                </span>
                <span
                  className="text-xs sm:text-sm font-mono font-black"
                  style={{ color: temp2Element.color }}
                >
                  {r2}% Relativo
                </span>
              </div>
            </div>
            <div
              className={`p-3 rounded-2xl border ${temp2Element.badgeBg} ${temp2Element.badgeBorder} shrink-0 text-xl`}
            >
              {temp2Element.elementIcon}
            </div>
          </div>
        </div>

        {/* TRACK GRADIENTE E PIN DESLIZANTE POSICIONADO AUTOMÁTICO */}
        <div className="space-y-2 pt-2">
          <div className="relative w-full h-5 rounded-full overflow-hidden shadow-inner flex items-center">
            {/* Fundo Gradiente dos dois elementos */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to right, ${temp1Element.color}, ${temp2Element.color})`,
              }}
            />

            {/* Marcador de Posição Automático (Ponteiro da Régua) */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-700 ease-out z-10"
              style={{ left: `${r1}%` }}
            >
              <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-900 dark:border-white shadow-2xl flex items-center justify-center font-mono text-[10px] font-black text-slate-900 dark:text-white animate-pulse">
                •
              </div>
            </div>
          </div>

          {/* Linha de faixas e indicação de percentuais relativos */}
          <div className="flex justify-between items-center text-[11px] font-extrabold font-mono pt-1 text-slate-500 dark:text-slate-400">
            <span>{temp1Element.name} 100%</span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              {band.title} ({band.rangeText})
            </span>
            <span>{temp2Element.name} 100%</span>
          </div>
        </div>

        {/* Nota explicativa de cálculo automático */}
        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 bg-white/60 dark:bg-slate-900/40 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            <strong>Cálculo Automático de Compatibilidade:</strong> Os percentuais relativos refletem estritamente os resultados do teste ({p1Global}% e {p2Global}% globais). A régua é um indicador de leitura e não permite manipulação manual.
          </span>
        </div>
      </div>

      {/* Alerta de Empate Técnico (Se houver empate 2º/3º) */}
      {hasSecondThirdTie && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
          <div>
            <strong className="block font-black uppercase tracking-wide">Sinalização de Ambiguidade Técnica</strong>
            <span>{tieNotes || 'Houve proximidade expressiva entre o segundo e o terceiro colocado nas pontuações brutas do teste.'}</span>
          </div>
        </div>
      )}

      {/* ── 3.3. EXPLICAÇÃO DIRETA E CLEAN: FORÇAS E DESAFIOS DO RADAR ── */}
      {topQualities.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-serif flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Forças e Desafios (Análise dos Traços do Radar)</span>
            </h4>
            <span className="text-[11px] font-bold text-slate-400">
              Explicação Simples, Objetiva e Clean
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bloco Forças (Radar de Qualidades) */}
            <div className="p-5 sm:p-6 rounded-3xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Principais Forças Comportamentais (Radar de Qualidades)</span>
              </div>
              <div className="space-y-3">
                {topQualities.slice(0, 4).map((q) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-900/40 space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs font-black text-slate-900 dark:text-white">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        {q.label}
                      </span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">{q.value}%</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {getQualityBehaviorDescription(q.label, q.temperament)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bloco Desafios (Radar de Debilidades) */}
            <div className="p-5 sm:p-6 rounded-3xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 space-y-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>Desafios e Pontos de Atenção (Radar de Debilidades)</span>
              </div>
              <div className="space-y-3">
                {topDebilidades.slice(0, 4).map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-900/40 space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs font-black text-slate-900 dark:text-white">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                        {d.label}
                      </span>
                      <span className="font-mono text-rose-600 dark:text-rose-400">{d.value}%</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {getDebilidadeBehaviorDescription(d.label, d.temperament)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 3.4. MATRIZ DE INTERPRETAÇÃO E POTENCIAIS DE COMPLEMENTARIDADE ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bloco 1: Complementaridades (O que se fortalece) */}
        <div className="p-5 sm:p-6 rounded-3xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Potenciais de Sinergia e Compatibilidade</span>
          </div>
          <ul className="space-y-2.5">
            {matrix.complementarities.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bloco 2: Leitura Direcionada da Predominância Atual */}
        <div className="p-5 sm:p-6 rounded-3xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-400">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Orientação de Compatibilidade da Proporção</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
            {activeInterpretationText}
          </p>
          <div className="pt-2 border-t border-blue-200/60 dark:border-blue-900/40 text-[11px] font-mono text-blue-600 dark:text-blue-400">
            Proporção Relativa Calculada: {temp1Element.name} {r1}% × {temp2Element.name} {r2}%
          </div>
        </div>
      </div>

      {/* ── 3.4. SEÇÃO DE TENSÕES E INCONSISTÊNCIAS COMPORTAMENTAIS (CATEGORIZADAS) ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-serif">
              Tensões e Inconsistências Internas em Potencial
            </h4>
          </div>
          <span className="text-[11px] font-bold text-slate-400">
            Hipóteses Comportamentais a Verificar
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {matrix.tensions.map((t, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2 hover:border-rose-300 dark:hover:border-rose-900/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/40">
                  {t.category}
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t.title}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── 3.5. COMPORTAMENTOS LATENTES E RISCOS DE EXCESSO ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Comportamentos Potencializados */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
          <h5 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-500" />
            <span>Comportamentos Potencializados pela Dupla</span>
          </h5>
          <ul className="space-y-2">
            {matrix.latentBehaviors.map((b, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                <ArrowRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Riscos de Excesso */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
          <h5 className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <span>Riscos de Excesso ou Desequilíbrio</span>
          </h5>
          <ul className="space-y-2">
            {matrix.risks.map((r, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── 3.6. RECOMENDAÇÕES PARA DESENVOLVIMENTO COMPORTAMENTAL ── */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-slate-50 to-amber-500/5 dark:from-amber-950/30 dark:via-slate-900/60 dark:to-slate-950 border border-amber-300/60 dark:border-amber-800/60 space-y-3">
        <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-serif flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Recomendações Práticas de Desenvolvimento Comportamental</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {matrix.developmentGuidance.map((g, idx) => (
            <div
              key={idx}
              className="p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium"
            >
              <span className="font-mono font-black text-amber-600 dark:text-amber-400 shrink-0">
                0{idx + 1}.
              </span>
              <span>{g}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
