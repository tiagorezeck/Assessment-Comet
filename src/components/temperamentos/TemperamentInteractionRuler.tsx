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
import { StandardPrecisionRuler, StandardBipolarRuler } from '../report-standard';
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

// Explicações diretas para qualidades do radar
function getQualityBehaviorDescription(label: string, temperament: TemperamentKey): string {
  const map: Record<string, string> = {
    Comunicativo: 'Facilidade para conversar, se expressar com clareza e criar boas conexões com as pessoas.',
    Entusiasta: 'Jeito animado que contagia o grupo e traz energia para começar novos projetos.',
    Afável: 'Postura acolhedora e acessível que deixa as pessoas à vontade logo nos primeiros contatos.',
    Simpático: 'Facilidade para criar um clima leve e agradável nas conversas e na convivência.',
    'Bom companheiro': 'Presença leal e parceria constante no dia a dia, ajudando o grupo a se manter unido.',
    Compreensivo: 'Disposição para ouvir o outro sem julgar depressa, respeitando pontos de vista diferentes.',
    Sociável: 'Desenvoltura para circular em ambientes variados e aproximar pessoas diferentes.',
    Destacado: 'Presença marcante que chama atenção naturalmente ao falar ou apresentar ideias.',
    Crédulo: 'Tendência a confiar nas pessoas com abertura e boa vontade.',
    Líder: 'Iniciativa para tomar a frente, dar direção e organizar o grupo rumo a um objetivo.',
    Decidido: 'Rapidez para escolher um caminho e agir sem ficar adiando o que precisa ser feito.',
    Audacioso: 'Coragem para assumir riscos calculados e testar caminhos que outros evitam.',
    Resoluto: 'Firmeza de propósito e disposição para seguir até concluir o que começou.',
    Independente: 'Autonomia para agir por conta própria sem precisar de aprovação o tempo todo.',
    Prático: 'Foco direto em resolver problemas de forma simples e funcional.',
    Eficiente: 'Capacidade de organizar tempo e esforço para entregar bons resultados sem desperdício.',
    Energético: 'Disposição e ritmo acelerado para tirar ideias do papel com agilidade.',
    Otimista: 'Olhar voltado para soluções e oportunidades mesmo quando surgem dificuldades.',
    Calmo: 'Serenidade e controle das reações em momentos de pressão ou imprevisto.',
    Tranquilo: 'Ritmo pacífico que ajuda a acalmar os ânimos e aliviar tensões ao redor.',
    Cumpridor: 'Pontualidade e compromisso sério com tudo o que promete entregar.',
    Diplomata: 'Habilidade para conversar com lados opostos e encontrar acordos sem desgaste.',
    'Bem-humorado': 'Leveza e bom humor que tornam a rotina e o convívio mais fáceis.',
    Conservador: 'Cuidado em preservar o que já funciona bem antes de trocar tudo sem necessidade.',
    Minucioso: 'Atenção aos detalhes e cuidado para garantir precisão em cada parte do trabalho.',
    Sensível: 'Percepção aguçada para notar nuances emocionais e necessidades que passam despercebidas.',
    Idealista: 'Busca por sentido, coerência ética e um padrão alto no que faz.',
    Leal: 'Compromisso verdadeiro com pessoas, valores e projetos que considera importantes.',
    Dedicado: 'Esforço contínuo e cuidado constante para fazer bem feito o que assume.',
    Criativo: 'Facilidade para imaginar soluções originais e sair do óbvio.',
    Profundo: 'Costume de refletir com calma e ir além da superfície antes de tirar conclusões.',
    Artístico: 'Sensibilidade estética e talento para dar boa forma às ideias.',
    Habilidoso: 'Destreza e domínio técnico para executar tarefas que exigem precisão.',
  };
  return map[label] || `Qualidade associada ao temperamento ${temperament} que fortalece seus resultados no dia a dia.`;
}

// Explicações diretas para debilidades do radar
function getDebilidadeBehaviorDescription(label: string, temperament: TemperamentKey): string {
  const map: Record<string, string> = {
    Volúvel: 'Tendência a mudar de opinião ou de foco rápido demais quando surge uma novidade.',
    Impulsivo: 'Risco de agir ou falar no calor do momento antes de pensar nas consequências.',
    Exagerado: 'Propensão a aumentar fatos ou reações mais do que a situação pede.',
    Inseguro: 'Dúvida interna sobre a própria capacidade diante de desafios novos.',
    Barulhento: 'Risco de falar demais e ocupar o espaço da conversa sem deixar o outro falar.',
    Medroso: 'Cautela excessiva que pode travar a iniciativa na hora de agir.',
    Egocêntrico: 'Foco exagerado na própria vontade ou ponto de vista, esquecendo o que o outro precisa.',
    Indisciplinado: 'Dificuldade para manter rotina constante e concluir tarefas mais repetitivas.',
    Iracundo: 'Irritação rápida quando é contrariado ou quando algo sai do combinado.',
    Sarcástico: 'Uso de ironia pesada que pode ferir ou afastar quem está por perto.',
    Impaciente: 'Pouca tolerância com processos lentos ou pessoas que têm um ritmo mais calmo.',
    Vaidoso: 'Busca exagerada por destaque, aplauso ou reconhecimento pessoal.',
    Intolerante: 'Dificuldade para aceitar erros, ritmos ou jeitos de pensar diferentes do seu.',
    Astucioso: 'Tendência a usar atalhos ou manobras para levar vantagem nas situações.',
    Insensível: 'Foco tão grande na meta que acaba deixando de lado o impacto sobre as pessoas.',
    Autossuficiente: 'Dificuldade para pedir ajuda ou dividir tarefas, acabando sobrecarregado.',
    Inflexível: 'Resistência a rever uma decisão mesmo quando o cenário já mudou.',
    Vingativo: 'Dificuldade para deixar mágoas para trás quando se sente injustiçado.',
    Crítico: 'Olhar muito voltado para defeitos e falhas em pessoas, planos e entregas.',
    Antissocial: 'Vontade de se isolar em excesso, perdendo contatos e trocas importantes.',
    Confuso: 'Excesso de pensamentos ao mesmo tempo, dificultando definir o que vem primeiro.',
    Pessimista: 'Tendência a esperar que dê errado antes mesmo de colocar a ideia em prática.',
    Amuado: 'Costume de se fechar no silêncio quando fica frustrado ou chateado.',
    Egoísta: 'Inclinação a priorizar apenas o próprio conforto ou interesse.',
    Calculista: 'Postura fria demais ao avaliar o ganho pessoal em cada contato.',
    Desmotivado: 'Falta de impulso para começar projetos sem um empurrão externo.',
    Temeroso: 'Tendência a evitar riscos e conversas difíceis por medo de perder a calma ou a segurança.',
    Introvertido: 'Costume de guardar o que pensa para si e deixar de se posicionar quando precisa.',
    Desconfiado: 'Pé atrás constante sobre a intenção dos outros antes de construir confiança.',
    Contemplativo: 'Excesso de análise e pouca ação prática na hora de decidir.',
    Pretensioso: 'Postura discreta de achar que sua forma de ver as coisas é superior à dos outros.',
    Indeciso: 'Dificuldade para fechar uma escolha por querer analisar todas as opções sem fim.',
  };
  return map[label] || `Ponto de atenção do temperamento ${temperament} que pede equilíbrio para evitar atritos.`;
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
              Leitura Automática de Compatibilidade
            </span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white font-serif">
              Compatibilidade entre Temperamentos e Elementos (Perfil Equilibrado)
            </h3>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          O teste mostrou uma divisão uniforme de <strong>25% para cada temperamento</strong>. Como nenhuma dupla aparece acima das outras, a análise mantém o equilíbrio real sem forçar uma combinação artificial.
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
                Leitura de Compatibilidade · Predominância Única
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white font-serif">
                Compatibilidade {pElem.name.toUpperCase()} ({pElem.element.toUpperCase()}, {pGlobal}% no resultado)
              </h3>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
            Acima de 50% do perfil
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Seu resultado mostra um temperamento principal bem marcado (<strong>{pGlobal}% do total</strong>). Por isso, a leitura foca diretamente nas forças e cuidados desse estilo dominante.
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
          <StandardPrecisionRuler
            value={pGlobal}
            accentColor={pElem.color}
            ticks={[25, 50, 75]}
            scaleLabels={[
              { label: '0%', align: 'left' },
              { label: '50% (Limiar de Predominância)', align: 'center' },
              { label: '100%', align: 'right' },
            ]}
          />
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
            <span>Compatibilidade da Dupla Principal</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
            Compatibilidade entre Temperamentos e Elementos
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Como os seus dois temperamentos mais fortes se completam, geram força ou criam atrito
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

        {/* RÉGUA BIPOLAR DE PRECISÃO POSICIONADA AUTOMATICAMENTE */}
        <div className="space-y-2 pt-2">
          <StandardBipolarRuler
            position={r2}
            leftColor={temp1Element.color}
            rightColor={temp2Element.color}
            accentColor={r1 >= r2 ? temp1Element.color : temp2Element.color}
            gradientTrack
            showCenterBalanceZone={false}
          />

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
            <strong>Base da régua:</strong> as porcentagens mostram o peso de cada um dentro da sua dupla principal (com base em {p1Global}% e {p2Global}% do total do teste).
          </span>
        </div>
      </div>

      {/* Alerta de Empate Técnico (Se houver empate 2º/3º) */}
      {hasSecondThirdTie && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
          <div>
            <strong className="block font-black uppercase tracking-wide">Observação sobre Pontuações Próximas</strong>
            <span>{tieNotes || 'O segundo e o terceiro temperamento ficaram com pontuações muito próximas neste teste.'}</span>
          </div>
        </div>
      )}

      {/* ── 3.3. EXPLICAÇÃO DIRETA E CLEAN: FORÇAS E DESAFIOS DO RADAR ── */}
      {topQualities.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-serif flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Forças e Desafios em Destaque no Radar</span>
            </h4>
            <span className="text-[11px] font-bold text-slate-400">
              Leitura prática do dia a dia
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
            Pontos para observar na prática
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
