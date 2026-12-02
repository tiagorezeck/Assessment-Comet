import type { CompletedTestRecord } from '../../../types/auth';
import { INSTRUMENT_CATALOG } from './catalog';
import { evaluateInstrument } from '../engine/scoringEngine';
import { generatePersonalizedReport } from '../engine/reportGenerator';
import { buildMethodologyReferenceForInstrument } from './methodologyReferences';
import {
  toCometBonusTestId,
  type BonusAssessmentResult,
  type ChartType,
  type ComputedDimensionScore,
  type DomainBreakdownItem,
  type InstrumentCatalogEntry,
  type PersonalizedReport8Sections,
} from '../types/bonus';

interface CarlosMeta {
  participantId: string;
  participantName: string;
  participantEmail: string;
}

function clampToAvailableOption(
  desired: number,
  options: Array<{ value: number; label: string }>
): number {
  if (options.length === 0) return desired;
  let best = options[0].value;
  let bestDiff = Math.abs(best - desired);
  for (const opt of options) {
    const diff = Math.abs(opt.value - desired);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = opt.value;
    }
  }
  return best;
}

function buildSimulatedAnswersForActiveInstrument(
  entry: InstrumentCatalogEntry
): Record<string, number> {
  const cfg = entry.activeConfig;
  if (!cfg) return {};
  const answers: Record<string, number> = {};

  // 1. OEJTS 1.2 — Perfil ENTP coerente com perfil criativo/analítico do Carlos
  if (entry.id === 'inst:oejts12:v1') {
    const oejtsMap: Record<number, number> = {
      1: 4, 2: 2, 3: 2, 4: 4,
      5: 4, 6: 4, 7: 1, 8: 5,
      9: 2, 10: 4, 11: 2, 12: 5,
      13: 4, 14: 2, 15: 4, 16: 4,
      17: 2, 18: 2, 19: 2, 20: 4,
      21: 4, 22: 4, 23: 5, 24: 2,
      25: 2, 26: 2, 27: 4, 28: 1,
      29: 4, 30: 3, 31: 2, 32: 5,
    };
    cfg.questions.forEach((q) => {
      answers[q.id] = oejtsMap[q.order] ?? 3;
    });
    return answers;
  }

  // 2. IPIP-VIA-R — Forças assinatura: Curiosidade, Criatividade, Amor pelo Saber, Perspectiva, Vitalidade
  if (entry.id === 'inst:ipip_via_r:v1') {
    const highStrengths = new Set([
      'curiosity',
      'creativity',
      'love-of-learning',
      'perspective',
      'zest',
      'judgment',
      'humor-playfulness',
    ]);
    const medStrengths = new Set([
      'hope-optimism',
      'leadership',
      'integrity',
      'social-intelligence',
      'kindness',
      'valor',
      'citizenship-teamwork',
      'gratitude',
    ]);
    cfg.questions.forEach((q, idx) => {
      const dim = q.dimensionId || '';
      let target = highStrengths.has(dim)
        ? idx % 4 === 0
          ? 4
          : 5
        : medStrengths.has(dim)
        ? idx % 3 === 0
          ? 3
          : 4
        : idx % 2 === 0
        ? 3
        : 4;
      if (dim === 'prudence' || dim === 'modesty-humility') {
        target = idx % 2 === 0 ? 3 : 2;
      }
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  // 3. BIS/BAS — Alta busca por novidade e impulso realizador, cautela moderada-baixa
  if (entry.id === 'inst:ipip_bis_bas:v1') {
    cfg.questions.forEach((q, idx) => {
      let target = 3;
      if (q.dimensionId === 'bis-anxiety') target = idx % 3 === 0 ? 3 : 2;
      else if (q.dimensionId === 'bas-drive') target = idx % 4 === 0 ? 4 : 5;
      else if (q.dimensionId === 'bas-fun-seeking') target = idx % 3 === 0 ? 3 : 4;
      else if (q.dimensionId === 'bas-reward-responsiveness') target = 4;
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  // 4. Instrumentos Profissionais Ativos (14 instrumentos)
  const explicitById: Record<string, number[]> = {
    'inst:phq9:v1': [1, 0, 2, 2, 0, 0, 1, 0, 0], // Total 6 (Leve), item 9 = 0
    'inst:phq8:v1': [1, 0, 2, 2, 0, 0, 1, 0], // Total 6 (Leve)
    'inst:phq4:v1': [1, 1, 1, 1], // Total 4 (Leve)
    'inst:phq15:v1': [0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0], // Total 7 (Baixo/Leve)
    'inst:gad7:v1': [1, 1, 1, 2, 0, 1, 0], // Total 6 (Leve)
    'inst:k6:v1': [1, 1, 1, 1, 1, 1], // Total 6
    'inst:asrs6:v1': [2, 2, 1, 3, 2, 1], // 3 itens acima do corte
    'inst:audit:v1': [2, 0, 1, 0, 0, 0, 0, 0, 0, 0], // Total 3 (Zona I)
  };

  if (explicitById[entry.id]) {
    const seq = explicitById[entry.id];
    cfg.questions.forEach((q, idx) => {
      const opts = q.options ?? cfg.defaultOptions;
      answers[q.id] = clampToAvailableOption(seq[idx] ?? 0, opts);
    });
    return answers;
  }

  if (entry.id === 'inst:dass21:v1') {
    cfg.questions.forEach((q, idx) => {
      let val = 0;
      if (q.dimensionId === 'stress') val = idx % 2 === 0 ? 1 : 2;
      else if (q.dimensionId === 'anxiety') val = idx % 3 === 0 ? 1 : 0;
      else val = idx % 4 === 0 ? 1 : 0;
      answers[q.id] = clampToAvailableOption(val, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:cesd:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 3 === 0 ? 1 : 0;
      const raw = q.reverseScored ? 3 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:k10:v1') {
    cfg.questions.forEach((q, idx) => {
      const opts = q.options ?? cfg.defaultOptions;
      const minVal = Math.min(...opts.map((o) => o.value));
      const desired = minVal + (idx % 3 === 0 ? 1 : 0);
      answers[q.id] = clampToAvailableOption(desired, opts);
    });
    return answers;
  }

  if (entry.id === 'inst:gds15:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx === 2 || idx === 12 ? 1 : 0;
      const raw = q.reverseScored ? 1 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:pc_ptsd_5:v1') {
    answers['pc-ptsd-5-trauma'] = 1;
    answers['pc-ptsd-5-1'] = 1;
    answers['pc-ptsd-5-2'] = 0;
    answers['pc-ptsd-5-3'] = 1;
    answers['pc-ptsd-5-4'] = 0;
    answers['pc-ptsd-5-5'] = 0;
    return answers;
  }

  if (entry.id === 'inst:pcl5:v1') {
    cfg.questions.forEach((q, idx) => {
      const desired = idx % 4 === 0 ? 2 : idx % 2 === 0 ? 1 : 0;
      answers[q.id] = clampToAvailableOption(desired, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  // Fallback genérico seguro
  cfg.questions.forEach((q) => {
    const opts = q.options ?? cfg.defaultOptions;
    answers[q.id] = opts[0]?.value ?? 0;
  });
  return answers;
}

interface DemoReportSpec {
  chartType: ChartType;
  overallScore?: number;
  overallLabel: string;
  oejtsType?: string;
  dimensions: ComputedDimensionScore[];
  report: Omit<PersonalizedReport8Sections, 'methodologyFooter' | 'sentinelAlerts'>;
}

function buildPendingCatalogDemoSpec(entry: InstrumentCatalogEntry): DemoReportSpec | null {
  switch (entry.id) {
    case 'inst:mbti:future':
      return {
        chartType: 'oejts_bipolar',
        oejtsType: 'ENTP',
        overallLabel: 'Referência Tipológica ENTP (Demonstração)',
        dimensions: [
          {
            dimensionId: 'ei',
            name: 'Introversão (I) vs. Extroversão (E)',
            shortName: 'I / E',
            rawScore: 30,
            score: 30,
            minScore: 8,
            maxScore: 40,
            percentage: 69,
            bandLabel: 'Extroversão (E) · 69%',
            bandTone: 'neutral',
            extra: { leftPole: 'Introversão (I)', rightPole: 'Extroversão (E)', leftPct: 31, rightPct: 69, clarity: 'Moderada' },
          },
          {
            dimensionId: 'sn',
            name: 'Sensação (S) vs. Intuição (N)',
            shortName: 'S / N',
            rawScore: 34,
            score: 34,
            minScore: 8,
            maxScore: 40,
            percentage: 81,
            bandLabel: 'Intuição (N) · 81%',
            bandTone: 'neutral',
            extra: { leftPole: 'Sensação (S)', rightPole: 'Intuição (N)', leftPct: 19, rightPct: 81, clarity: 'Clara' },
          },
          {
            dimensionId: 'tf',
            name: 'Sentimento (F) vs. Pensamento (T)',
            shortName: 'F / T',
            rawScore: 28,
            score: 28,
            minScore: 8,
            maxScore: 40,
            percentage: 63,
            bandLabel: 'Pensamento (T) · 63%',
            bandTone: 'neutral',
            extra: { leftPole: 'Sentimento (F)', rightPole: 'Pensamento (T)', leftPct: 37, rightPct: 63, clarity: 'Moderada' },
          },
          {
            dimensionId: 'jp',
            name: 'Julgamento (J) vs. Percepção (P)',
            shortName: 'J / P',
            rawScore: 31,
            score: 31,
            minScore: 8,
            maxScore: 40,
            percentage: 72,
            bandLabel: 'Percepção (P) · 72%',
            bandTone: 'neutral',
            extra: { leftPole: 'Julgamento (J)', rightPole: 'Percepção (P)', leftPct: 28, rightPct: 72, clarity: 'Clara' },
          },
        ],
        report: {
          headlineResult: 'Exemplo Tipológico ENTP — Explorador Analítico (Referência MBTI)',
          primaryMetricLabel: 'Referência Tipológica',
          primaryMetricValue: 'ENTP (Demo)',
          whatItMeans:
            'Exemplo ilustrativo do formato de relatório para a matriz tipológica MBTI (em substituição prática pelo OEJTS 1.2 aberto no Nível 01). Demonstra inclinação para ideação conceitual, debate lógico e flexibilidade adaptativa.',
          mainCharacteristics: [
            'Forte orientação para possibilidades futuras, conexões conceituais e arquitetura de soluções.',
            'Energia mobilizada por desafios intelectuais e troca dinâmica de ideias.',
            'Tomada de decisão ancorada em coerência lógica e análise crítica.',
            'Preferência por manter opções abertas para iterar antes de fechar estruturas rígidas.',
          ],
          strengths: [
            'Criatividade estratégica diante de problemas novos ou ambíguos.',
            'Agilidade de argumentação e leitura rápida de cenários.',
          ],
          attentionPoints: [
            'Risco de iniciar muitas frentes em paralelo e perder ritmo na finalização rotineira.',
          ],
          practicalAppearances: [
            { domain: 'Trabalho', text: 'Destaca-se na concepção de projetos, inovação técnica e resolução de gargalos.' },
            { domain: 'Tomada de decisões', text: 'Busca compreender os princípios por trás de cada alternativa antes de escolher.' },
            { domain: 'Relacionamentos', text: 'Aprecia conversas estimulantes, humor inteligente e autonomia mútua.' },
          ],
          howToDevelop: [
            'Consolidar o uso do OEJTS 1.2 como instrumento tipológico ativo sem restrição de marca registrada.',
            'Definir marcos simples de fechamento para equilibrar exploração e entrega.',
          ],
          finalSummary:
            'Demonstração estruturada do layout tipológico de referência no Nível 01, alinhada à leitura operacional realizada pelo OEJTS 1.2.',
        },
      };

    case 'inst:clifton:pending':
      return {
        chartType: 'bis_bas_bars',
        overallLabel: 'Domínio Liderado por Pensamento Estratégico & Influência',
        dimensions: [
          {
            dimensionId: 'strategic',
            name: 'Pensamento Estratégico (Ideação, Estratégico, Aprendizado)',
            shortName: 'Estratégico',
            rawScore: 86,
            score: 86,
            minScore: 0,
            maxScore: 100,
            percentage: 86,
            bandLabel: 'Domínio Principal',
            bandTone: 'positive',
          },
          {
            dimensionId: 'influencing',
            name: 'Influência (Comunicação, Ativação, Carisma)',
            shortName: 'Influência',
            rawScore: 74,
            score: 74,
            minScore: 0,
            maxScore: 100,
            percentage: 74,
            bandLabel: 'Domínio Secundário',
            bandTone: 'positive',
          },
          {
            dimensionId: 'executing',
            name: 'Execução (Realizador, Foco, Responsabilidade)',
            shortName: 'Execução',
            rawScore: 58,
            score: 58,
            minScore: 0,
            maxScore: 100,
            percentage: 58,
            bandLabel: 'Equilibrado',
            bandTone: 'neutral',
          },
          {
            dimensionId: 'relationship',
            name: 'Construção de Relacionamentos (Conexão, Empatia)',
            shortName: 'Relacionamento',
            rawScore: 64,
            score: 64,
            minScore: 0,
            maxScore: 100,
            percentage: 64,
            bandLabel: 'Apoio Social',
            bandTone: 'neutral',
          },
        ],
        report: {
          headlineResult: 'Talentos Dominantes em Pensamento Estratégico & Influência (Exemplo Clifton)',
          primaryMetricLabel: 'Domínio Líder',
          primaryMetricValue: 'Pens. Estratégico (86%)',
          whatItMeans:
            'Simulação demonstrativa dos 4 domínios do CliftonStrengths (Gallup). O perfil exemplo evidencia talento natural para enxergar padrões futuros, conectar ideias inéditas e mobilizar pessoas ao redor de novas iniciativas.',
          mainCharacteristics: [
            'Top 5 ilustrativo: Ideação, Estratégico, Aprendizagem, Comunicação e Ativação.',
            'Capacidade de transformar conceitos complexos em direções claras para o time.',
            'Menor energia natural para rotinas operacionais repetitivas sem propósito claro.',
          ],
          strengths: [
            'Antecipação de cenários alternativos e criatividade aplicada.',
            'Facilidade para inspirar adesão e destravar projetos parados.',
          ],
          attentionPoints: [
            'Equilibrar geração constante de ideias com rotinas consistentes de acompanhamento.',
          ],
          practicalAppearances: [
            { domain: 'Trabalho', text: 'Rende mais em papéis de arquitetura, produto, consultoria e liderança de inovação.' },
            { domain: 'Aprendizagem', text: 'Aprende rapidamente explorando conceitos novos e aplicando em protótipos.' },
            { domain: 'Forma de lidar com desafios', text: 'Busca novos ângulos e caminhos alternativos quando um bloqueio surge.' },
          ],
          howToDevelop: [
            'Formar parcerias complementares com perfis fortes em Execução para sustentar entregas contínuas.',
            'Enquanto o licenciamento Gallup estiver pendente, utilizar o relatório ativo IPIP-VIA-R (24 Forças) no mesmo nível.',
          ],
          finalSummary:
            'Relatório demonstrativo estruturado para validação visual dos 4 domínios de talentos no Nível 02.',
        },
      };

    case 'inst:hsps:pending':
      return {
        chartType: 'bis_bas_bars',
        overallScore: 4.1,
        overallLabel: 'Sensibilidade Moderada-Alta (Média 4,1/7 · Demo)',
        dimensions: [
          {
            dimensionId: 'eoe',
            name: 'Facilidade de Excitação (EOE · Sobrecarga por estímulos)',
            shortName: 'EOE',
            rawScore: 4.2,
            score: 4.2,
            minScore: 1,
            maxScore: 7,
            percentage: 53,
            bandLabel: 'Moderado',
            bandTone: 'neutral',
          },
          {
            dimensionId: 'aes',
            name: 'Sensibilidade Estética (AES · Sutilezas e arte)',
            shortName: 'AES',
            rawScore: 5.4,
            score: 5.4,
            minScore: 1,
            maxScore: 7,
            percentage: 73,
            bandLabel: 'Elevado',
            bandTone: 'positive',
          },
          {
            dimensionId: 'lst',
            name: 'Baixo Limiar Sensorial (LST · Ruído, luz e pressa)',
            shortName: 'LST',
            rawScore: 3.1,
            score: 3.1,
            minScore: 1,
            maxScore: 7,
            percentage: 35,
            bandLabel: 'Discreto',
            bandTone: 'neutral',
          },
        ],
        report: {
          headlineResult: 'Alta Sensibilidade Estética com Excitação Moderada (Exemplo HSPS)',
          primaryMetricLabel: 'Média Geral HSPS',
          primaryMetricValue: '4,1 / 7,0',
          whatItMeans:
            'Simulação demonstrativa dos três fatores da Highly Sensitive Person Scale (Aron & Aron, 1997). Evidencia percepção refinada a detalhes e qualidade (AES) sem vulnerabilidade sensorial extrema (LST).',
          mainCharacteristics: [
            'Percepção apurada de nuances emocionais, estéticas e ambientais.',
            'Processamento mais profundo diante de decisões complexas ou ambientes intensos.',
            'Necessidade moderada de pausas de descompressão após longos blocos de estímulo.',
          ],
          strengths: [
            'Qualidade refinada nas entregas e leitura sutil do clima interpessoal.',
            'Atenção preventiva a detalhes que passam despercebidos por outros.',
          ],
          attentionPoints: [
            'Ambientes caóticos com muitas interrupções simultâneas podem acelerar fadiga mental.',
          ],
          practicalAppearances: [
            { domain: 'Trabalho', text: 'Produz em alto nível quando protege janelas de concentração profunda.' },
            { domain: 'Vida pessoal', text: 'Valoriza ambientes organizados, música, arte e momentos de recuperação.' },
          ],
          howToDevelop: [
            'Estruturar blocos de foco sem notificações e pausas curtas entre reuniões intensas.',
          ],
          finalSummary:
            'Demonstração visual dos 3 subfatores da HSPS no Nível 02 enquanto aguarda permissão da autora.',
        },
      };

    case 'inst:bis11:pending':
      return {
        chartType: 'bis_bas_bars',
        overallScore: 61,
        overallLabel: 'Impulsividade Geral Moderada (61/120 · Demo)',
        dimensions: [
          {
            dimensionId: 'attentional',
            name: 'Impulsividade Atencional (Foco e estabilidade cognitiva)',
            shortName: 'Atencional',
            rawScore: 19,
            score: 19,
            minScore: 8,
            maxScore: 32,
            percentage: 46,
            bandLabel: 'Moderada',
            bandTone: 'neutral',
          },
          {
            dimensionId: 'motor',
            name: 'Impulsividade Motora (Agir no calor do momento)',
            shortName: 'Motora',
            rawScore: 22,
            score: 22,
            minScore: 11,
            maxScore: 44,
            percentage: 33,
            bandLabel: 'Controlada',
            bandTone: 'positive',
          },
          {
            dimensionId: 'nonplanning',
            name: 'Não Planejamento (Orientação ao presente vs. longo prazo)',
            shortName: 'Não Planej.',
            rawScore: 20,
            score: 20,
            minScore: 11,
            maxScore: 44,
            percentage: 27,
            bandLabel: 'Planejador',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Controle Motor e Planejamento Preservados com Oscilação Atencional Leve (BIS-11)',
          primaryMetricLabel: 'Escore Total BIS-11',
          primaryMetricValue: '61 / 120',
          whatItMeans:
            'Simulação demonstrativa dos 3 fatores da Barratt Impulsiveness Scale (BIS-11). Mostra baixa impulsividade motora e bom planejamento, com leve tendência a alternar foco quando há muitos estímulos simultâneos.',
          mainCharacteristics: [
            'Boa capacidade de frear ações precipitadas e considerar consequências futuras.',
            'Oscilação atencional moderada em contextos multitarefa.',
          ],
          strengths: [
            'Previsibilidade na tomada de decisões críticas.',
            'Baixa reatividade impulsiva sob pressão.',
          ],
          attentionPoints: [
            'Reduzir trocas rápidas de aba/contexto para preservar profundidade de raciocínio.',
          ],
          practicalAppearances: [
            { domain: 'Tomada de decisões', text: 'Tende a ponderar impactos práticos antes de assumir compromissos.' },
            { domain: 'Trabalho', text: 'Mantém ritmo estável quando trabalha com backlog priorizado.' },
          ],
          howToDevelop: [
            'Usar técnicas de single-tasking em blocos de 45 minutos.',
          ],
          finalSummary:
            'Exemplo estruturado dos 3 fatores de impulsividade (BIS-11) no Nível 03.',
        },
      };

    case 'inst:spsrq:future':
      return {
        chartType: 'bis_bas_bars',
        overallLabel: 'Sensibilidade à Recompensa Superior à Cautela (SPSRQ · Demo)',
        dimensions: [
          {
            dimensionId: 'sr',
            name: 'Sensibilidade à Recompensa (SR · Busca por ganhos e reconhecimento)',
            shortName: 'SR · Recompensa',
            rawScore: 16,
            score: 16,
            minScore: 0,
            maxScore: 24,
            percentage: 67,
            bandLabel: 'Ativação Moderada-Alta',
            bandTone: 'positive',
          },
          {
            dimensionId: 'sp',
            name: 'Sensibilidade à Punição (SP · Evitação de erro e risco social)',
            shortName: 'SP · Punição',
            rawScore: 9,
            score: 9,
            minScore: 0,
            maxScore: 24,
            percentage: 38,
            bandLabel: 'Cautela Equilibrada',
            bandTone: 'neutral',
          },
        ],
        report: {
          headlineResult: 'Perfil Orientado a Recompensa com Cautela Funcional (Exemplo SPSRQ)',
          primaryMetricLabel: 'Equilíbrio SR / SP',
          primaryMetricValue: 'SR 16 · SP 9 (/24)',
          whatItMeans:
            'Demonstração do modelo de Torrubia et al. (2001) para complementaridade com o BIS/BAS ativo. Mostra maior engajamento diante de incentivos, metas e novidade do que paralisação por medo de erro.',
          mainCharacteristics: [
            'Motivação sensível a feedback positivo, conquistas visíveis e desafios estimulantes.',
            'Nível moderado-baixo de inibição por receio de avaliação negativa.',
          ],
          strengths: [
            'Iniciativa ágil em projetos novos e metas desafiadoras.',
          ],
          attentionPoints: [
            'Checar premissas de risco antes de comprometer recursos em apostas muito otimistas.',
          ],
          practicalAppearances: [
            { domain: 'Trabalho', text: 'Responde muito bem a metas claras e autonomia com reconhecimento.' },
          ],
          howToDevelop: [
            'Utilizar o BIS/BAS ativo do Nível 03 como instrumento principal enquanto a complementaridade SPSRQ é avaliada.',
          ],
          finalSummary:
            'Exemplo demonstrativo dos dois eixos do SPSRQ no Nível 03.',
        },
      };

    case 'inst:nfc:pending':
      return {
        chartType: 'scale_gauge',
        overallScore: 73,
        overallLabel: 'Alta Necessidade de Cognição (73/90 · Demo)',
        dimensions: [
          {
            dimensionId: 'nfc-total',
            name: 'Need for Cognition — Disposição ao Esforço Intelectual (18 itens)',
            shortName: 'NFC-18',
            rawScore: 73,
            score: 73,
            minScore: 18,
            maxScore: 90,
            percentage: 76,
            bandLabel: 'Alta Necessidade de Cognição (73/90)',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Alta Afinidade por Problemas Complexos & Análise Profunda (Exemplo NFC-18)',
          primaryMetricLabel: 'Escore NFC-18',
          primaryMetricValue: '73 / 90',
          whatItMeans:
            'Simulação demonstrativa da Escala de Necessidade de Cognição (Cacioppo, Petty & Kao, 1984). Indica prazer genuíno em pensar, investigar causas, estruturar raciocínios e resolver problemas abstratos sem depender de atalhos superficiais.',
          mainCharacteristics: [
            'Preferência por compreender o "porquê" e a lógica subjacente antes de aceitar respostas prontas.',
            'Baixa fadiga diante de tarefas intelectuais exigentes.',
            'Tendência a ponderar argumentos e evidências com rigor.',
          ],
          strengths: [
            'Autonomia intelectual para aprender temas técnicos densos.',
            'Menor vulnerabilidade a decisões precipitadas ou argumentos rasos.',
          ],
          attentionPoints: [
            'Em decisões simples do cotidiano, evitar prolongar a análise além do necessário (overthinking).',
          ],
          practicalAppearances: [
            { domain: 'Trabalho', text: 'Engaja-se profundamente em arquitetura de sistemas, pesquisa e modelagem estratégica.' },
            { domain: 'Aprendizagem', text: 'Aprecia materiais densos, experimentação lógica e debates fundamentados.' },
            { domain: 'Relacionamentos', text: 'Pode esperar o mesmo ritmo analítico de pessoas com estilo mais prático ou intuitivo.' },
          ],
          howToDevelop: [
            'Definir critério de suficiência ("o que já basta para decidir agora") em tarefas operacionais.',
            'Cruzar este insight com seus relatórios nativos de Perfil Mental (HBDI) e Mindset no COMET.',
          ],
          finalSummary:
            'Relatório exemplo do Nível 04 demonstrando o indicador NFC-18 integrado à dimensão Cognição.',
        },
      };

    case 'inst:rses:pending':
      return {
        chartType: 'scale_gauge',
        overallScore: 24,
        overallLabel: 'Autoestima Elevada e Saudável (24/30 · Demo)',
        dimensions: [
          {
            dimensionId: 'rses-total',
            name: 'Autoestima Global (Escala de Rosenberg · 0–30)',
            shortName: 'RSES',
            rawScore: 24,
            score: 24,
            minScore: 0,
            maxScore: 30,
            percentage: 80,
            bandLabel: 'Autoestima Elevada (24/30)',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Autoestima Global Sólida & Autorrespeito Equilibrado (Exemplo RSES)',
          primaryMetricLabel: 'Escore Rosenberg',
          primaryMetricValue: '24 / 30',
          whatItMeans:
            'Simulação demonstrativa da Escala de Autoestima de Rosenberg (0–30). Indica senso positivo de valor próprio, aceitação equilibrada das próprias qualidades e resiliência diante de falhas pontuais.',
          mainCharacteristics: [
            'Reconhecimento realista de competências sem autodepreciação crônica.',
            'Capacidade de lidar com erros como eventos específicos e não como defeito de identidade.',
          ],
          strengths: [
            'Segurança interna para receber feedback construtivo sem postura defensiva extrema.',
          ],
          attentionPoints: [
            'Manter autoavaliação ancorada em fatos e aprendizado contínuo.',
          ],
          practicalAppearances: [
            { domain: 'Vida pessoal', text: 'Favorece escolhas alinhadas aos próprios valores sem depender exclusivamente de aprovação externa.' },
            { domain: 'Trabalho', text: 'Sustenta posicionamento firme e sereno em apresentações e negociações.' },
          ],
          howToDevelop: [
            'Preservar hábitos de autocuidado e celebrar avanços incrementais em metas longas.',
          ],
          finalSummary:
            'Demonstração visual da Escala de Autoestima de Rosenberg no Nível 05.',
        },
      };

    case 'inst:swls:pending':
      return {
        chartType: 'scale_gauge',
        overallScore: 26,
        overallLabel: 'Satisfeito com a Vida (26/35 · Faixa 26–30 · Demo)',
        dimensions: [
          {
            dimensionId: 'swls-total',
            name: 'Satisfação Global com a Vida (SWLS · 5–35)',
            shortName: 'SWLS',
            rawScore: 26,
            score: 26,
            minScore: 5,
            maxScore: 35,
            percentage: 70,
            bandLabel: 'Satisfeito (26–30)',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Satisfação Global Positiva com Espaço para Ajustes Pontuais (Exemplo SWLS)',
          primaryMetricLabel: 'Escore SWLS',
          primaryMetricValue: '26 / 35',
          whatItMeans:
            'Simulação demonstrativa da Satisfaction With Life Scale (Diener et al., 1985). A faixa 26–30 indica percepção geral satisfatória da própria trajetória, com metas claras de melhoria em áreas específicas.',
          mainCharacteristics: [
            'Avaliação cognitiva favorável das condições atuais de vida.',
            'Desejo saudável de aprimoramento sem sentimento de insatisfação crônica.',
          ],
          strengths: [
            'Base estável de contentamento que favorece constância emocional.',
          ],
          attentionPoints: [
            'Identificar quais 1 ou 2 áreas (ex.: descanso ou lazer) impediriam a nota máxima e agir nelas.',
          ],
          practicalAppearances: [
            { domain: 'Vida pessoal', text: 'Coerência geral entre projetos atuais e aspirações de médio prazo.' },
          ],
          howToDevelop: [
            'Integrar esta leitura subjetiva com os pilares do PERMA-Profiler + WHO-5 já concluído no COMET.',
          ],
          finalSummary:
            'Relatório exemplo da SWLS no Nível 05, diferenciando avaliação cognitiva global de bem-estar imediato.',
        },
      };

    case 'inst:csi16:pending':
      return {
        chartType: 'scale_gauge',
        overallScore: 64,
        overallLabel: 'Satisfação Conjugal Preservada (64/81 · Corte > 51,5 · Demo)',
        dimensions: [
          {
            dimensionId: 'csi16-total',
            name: 'Satisfação Relacional Percebida (CSI-16 · 0–81)',
            shortName: 'CSI-16',
            rawScore: 64,
            score: 64,
            minScore: 0,
            maxScore: 81,
            percentage: 79,
            bandLabel: 'Satisfatória (acima de 51,5)',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Satisfação Conjugal Positiva & Acima do Limiar de Referência (Exemplo CSI-16)',
          primaryMetricLabel: 'Escore CSI-16',
          primaryMetricValue: '64 / 81',
          whatItMeans:
            'Simulação demonstrativa do Couples Satisfaction Index — 16 itens (Funk & Rogge, 2007). Pontuações acima de 51,5 indicam percepção individual favorável sobre parceria, afeto e estabilidade do vínculo atual (sem julgar a personalidade do parceiro).',
          mainCharacteristics: [
            'Percepção positiva de companheirismo, confiança e calor na relação.',
            'Conforto predominante na convivência cotidiana.',
          ],
          strengths: [
            'Boa reserva afetiva para atravessar pressões externas ou divergências práticas.',
          ],
          attentionPoints: [
            'Mesmo com escore satisfatório, proteger tempo de qualidade intencional evita desgaste silencioso.',
          ],
          practicalAppearances: [
            { domain: 'Relacionamentos', text: 'Diálogo aberto sobre rotina e expectativas mantém o vínculo acima do ponto de alerta.' },
          ],
          howToDevelop: [
            'Manter conversas periódicas de alinhamento e reconhecimento mútuo na rotina semanal.',
          ],
          finalSummary:
            'Demonstração visual do CSI-16 no Nível 06 (Relacionamentos e Conexão).',
        },
      };

    case 'inst:ucla:pending':
      return {
        chartType: 'scale_gauge',
        overallScore: 34,
        overallLabel: 'Baixa Solidão Subjetiva / Boa Conexão (34/80 · Demo)',
        dimensions: [
          {
            dimensionId: 'ucla-total',
            name: 'Solidão Subjetiva Percebida (UCLA-LS3 · 20–80)',
            shortName: 'UCLA-LS3',
            rawScore: 34,
            score: 34,
            minScore: 20,
            maxScore: 80,
            percentage: 23,
            bandLabel: 'Baixa Solidão Percebida',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Bom Senso de Pertencimento & Baixa Solidão Subjetiva (Exemplo UCLA-LS3)',
          primaryMetricLabel: 'Escore UCLA-LS3',
          primaryMetricValue: '34 / 80',
          whatItMeans:
            'Simulação demonstrativa da UCLA Loneliness Scale Version 3 (Russell, 1996). Pontuações próximas ao piso da escala (20–39) refletem percepção consistente de companhia, compreensão e pertencimento social.',
          mainCharacteristics: [
            'Presença de pessoas com quem compartilhar ideias e pedir apoio.',
            'Baixa sensação de isolamento emocional mesmo em períodos de trabalho solo.',
          ],
          strengths: [
            'Rede de apoio funcional que protege o equilíbrio emocional.',
          ],
          attentionPoints: [
            'Cuidar para que períodos de sobrecarga técnica não reduzam encontros presenciais significativos.',
          ],
          practicalAppearances: [
            { domain: 'Relacionamentos', text: 'Qualidade dos vínculos percebida como suficiente e acolhedora.' },
          ],
          howToDevelop: [
            'Preservar rituais semanais de contato com amigos e família fora do ambiente digital.',
          ],
          finalSummary:
            'Relatório demonstrativo da escala UCLA-LS3 no Nível 06.',
        },
      };

    case 'inst:aq10:pending':
      return {
        chartType: 'count_threshold',
        overallScore: 3,
        overallLabel: 'Abaixo do Limiar de Triagem (3/10 · Corte ≥ 6 · Demo)',
        dimensions: [
          {
            dimensionId: 'aq10-total',
            name: 'Traços do Espectro Autista — Triagem Adulto (AQ-10)',
            shortName: 'AQ-10',
            rawScore: 3,
            score: 3,
            minScore: 0,
            maxScore: 10,
            percentage: 30,
            bandLabel: 'Abaixo do corte (0–5)',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Triagem Negativa no Rastreamento Breve AQ-10 (Exemplo Clínico)',
          primaryMetricLabel: 'Itens Positivos AQ-10',
          primaryMetricValue: '3 / 10',
          whatItMeans:
            'Simulação demonstrativa do Autism Spectrum Quotient 10-item (Allison et al., 2012). Escore abaixo de 6 não sugere necessidade de encaminhamento diagnóstico imediato para TEA por este rastreio breve.',
          mainCharacteristics: [
            'Atenção a detalhes e padrões técnicos sem rigidez social acentuada.',
            'Leitura funcional de intenções e pistas conversacionais.',
          ],
          strengths: [
            'Equilíbrio entre foco analítico e flexibilidade interacional.',
          ],
          attentionPoints: [
            'Resultados negativos em triagens curtas nunca excluem hipóteses se houver queixa clínica persistente.',
          ],
          practicalAppearances: [
            { domain: 'Relacionamentos', text: 'Adaptação social preservada em contextos variados.' },
          ],
          howToDevelop: [
            'Utilizar apenas mediante contexto clínico estruturado após obtenção da licença do Autism Research Centre.',
          ],
          finalSummary:
            'Demonstração visual do rastreio AQ-10 no Nível 07.',
          professionalDisclaimer: entry.professionalWarnings?.join(' '),
          referralNote: entry.referralGuidance,
        },
      };

    case 'inst:eat26:pending':
      return {
        chartType: 'bis_bas_bars',
        overallScore: 8,
        overallLabel: 'Abaixo do Corte Clínico (8/78 · Corte ≥ 20 · Demo)',
        dimensions: [
          {
            dimensionId: 'dieting',
            name: 'Subescala Dieta (Restrição e preocupação calórica)',
            shortName: 'Dieta',
            rawScore: 4,
            score: 4,
            minScore: 0,
            maxScore: 39,
            percentage: 10,
            bandLabel: 'Baixo risco',
            bandTone: 'positive',
          },
          {
            dimensionId: 'bulimia',
            name: 'Subescala Bulimia e Preocupação com Alimentos',
            shortName: 'Bulimia/Preoc.',
            rawScore: 1,
            score: 1,
            minScore: 0,
            maxScore: 18,
            percentage: 6,
            bandLabel: 'Baixo risco',
            bandTone: 'positive',
          },
          {
            dimensionId: 'oral',
            name: 'Subescala Controle Oral (Autocontrole e pressão externa)',
            shortName: 'Controle Oral',
            rawScore: 3,
            score: 3,
            minScore: 0,
            maxScore: 21,
            percentage: 14,
            bandLabel: 'Baixo risco',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Sem Indicadores de Risco Alimentar no EAT-26 (Exemplo Clínico)',
          primaryMetricLabel: 'Escore Total EAT-26',
          primaryMetricValue: '8 / 78',
          whatItMeans:
            'Simulação demonstrativa das 3 subescalas do Eating Attitudes Test-26 (Garner et al., 1982). Total de 8 pontos situa-se confortavelmente abaixo do corte clínico (≥ 20).',
          mainCharacteristics: [
            'Relação funcional com alimentação e rotina sem sinais de compulsão ou restrição extrema.',
          ],
          strengths: [
            'Baixa preocupação disfuncional com peso e imagem corporal.',
          ],
          attentionPoints: [
            'Na aplicação real, avaliar sempre as 4 perguntas comportamentais complementares além do escore total.',
          ],
          practicalAppearances: [
            { domain: 'Vida pessoal', text: 'Hábitos alimentares estáveis integrados à rotina diária.' },
          ],
          howToDevelop: [
            'Aplicar apenas mediante permissão de uso da escala validada (Garner / EAT-26).',
          ],
          finalSummary:
            'Relatório exemplo do EAT-26 com suas 3 subescalas no Nível 07.',
          professionalDisclaimer: entry.professionalWarnings?.join(' '),
          referralNote: entry.referralGuidance,
        },
      };

    case 'inst:srs:pending':
      return {
        chartType: 'bis_bas_bars',
        overallScore: 51,
        overallLabel: 'Escore T 51 · Faixa Típica (≤ 59T · Demo)',
        dimensions: [
          {
            dimensionId: 'awareness',
            name: 'Percepção Social',
            shortName: 'Percepção',
            rawScore: 49,
            score: 49,
            minScore: 30,
            maxScore: 90,
            percentage: 32,
            bandLabel: 'Dentro do típico',
            bandTone: 'positive',
          },
          {
            dimensionId: 'cognition',
            name: 'Cognição Social',
            shortName: 'Cognição',
            rawScore: 52,
            score: 52,
            minScore: 30,
            maxScore: 90,
            percentage: 37,
            bandLabel: 'Dentro do típico',
            bandTone: 'positive',
          },
          {
            dimensionId: 'communication',
            name: 'Comunicação Social',
            shortName: 'Comunicação',
            rawScore: 50,
            score: 50,
            minScore: 30,
            maxScore: 90,
            percentage: 33,
            bandLabel: 'Dentro do típico',
            bandTone: 'positive',
          },
          {
            dimensionId: 'motivation',
            name: 'Motivação Social',
            shortName: 'Motivação',
            rawScore: 48,
            score: 48,
            minScore: 30,
            maxScore: 90,
            percentage: 30,
            bandLabel: 'Dentro do típico',
            bandTone: 'positive',
          },
          {
            dimensionId: 'rrb',
            name: 'Padrões Restritos e Repetitivos',
            shortName: 'Padrões Restr.',
            rawScore: 54,
            score: 54,
            minScore: 30,
            maxScore: 90,
            percentage: 40,
            bandLabel: 'Dentro do típico',
            bandTone: 'neutral',
          },
        ],
        report: {
          headlineResult: 'Reciprocidade Social na Faixa Típica (T-Score 51 · Exemplo SRS-2)',
          primaryMetricLabel: 'Escore T Global',
          primaryMetricValue: '51 T',
          whatItMeans:
            'Simulação demonstrativa das 5 subescalas da Social Responsiveness Scale (Constantino & Gruber). Todos os escores T encontram-se abaixo de 59T (faixa típica sem prejuízo significativo de reciprocidade social).',
          mainCharacteristics: [
            'Comunicação e percepção de sinais sociais preservadas.',
            'Flexibilidade adequada diante de mudanças rotineiras.',
          ],
          strengths: [
            'Boa sintonia e resposta recíproca em interações sociais.',
          ],
          attentionPoints: [
            'Instrumento estritamente licenciado pela WPS / Hogrefe; uso real depende de compra de formulários oficiais.',
          ],
          practicalAppearances: [
            { domain: 'Relacionamentos', text: 'Troca social fluida e compreensão apropriada de normas implícitas.' },
          ],
          howToDevelop: [
            'Utilizar apenas por profissionais credenciados com protocolo oficial licenciado.',
          ],
          finalSummary:
            'Exemplo de visualização das 5 dimensões da SRS-2 em escores T no Nível 07.',
          professionalDisclaimer: entry.professionalWarnings?.join(' '),
          referralNote: entry.referralGuidance,
        },
      };

    case 'inst:copm:pending':
      return {
        chartType: 'bis_bas_bars',
        overallLabel: 'Desempenho 7,4/10 · Satisfação 7,0/10 (COPM · Demo)',
        dimensions: [
          {
            dimensionId: 'performance',
            name: 'Desempenho Ocupacional Médio (Atividades Prioritárias 1–10)',
            shortName: 'Desempenho',
            rawScore: 7.4,
            score: 7.4,
            minScore: 1,
            maxScore: 10,
            percentage: 71,
            bandLabel: 'Bom Desempenho',
            bandTone: 'positive',
          },
          {
            dimensionId: 'satisfaction',
            name: 'Satisfação Ocupacional Média (Atividades Prioritárias 1–10)',
            shortName: 'Satisfação',
            rawScore: 7.0,
            score: 7.0,
            minScore: 1,
            maxScore: 10,
            percentage: 67,
            bandLabel: 'Satisfação Moderada-Alta',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Desempenho e Satisfação Ocupacional Equilibrados (Exemplo COPM)',
          primaryMetricLabel: 'Médias COPM',
          primaryMetricValue: 'Des. 7,4 · Sat. 7,0',
          whatItMeans:
            'Simulação demonstrativa da Canadian Occupational Performance Measure (Law et al.). Na prática clínica em Terapia Ocupacional, avalia-se até 5 ocupações prioritárias escolhidas na entrevista semiestruturada, comparando evolução de ≥ 2 pontos na reavaliação.',
          mainCharacteristics: [
            'Autopercepção positiva em Autocuidado, Produtividade e Lazer.',
            'Margem objetiva para reavaliação longitudinal após metas terapêuticas.',
          ],
          strengths: [
            'Autonomia funcional preservada nas atividades prioritárias.',
          ],
          attentionPoints: [
            'COPM exige entrevista clínica semiestruturada presencial/síncrona, não sendo autoaplicável como questionário fixo.',
          ],
          practicalAppearances: [
            { domain: 'Trabalho', text: 'Capacidade operacional consistente nas metas produtivas selecionadas.' },
          ],
          howToDevelop: [
            'Aplicar via formulário oficial licenciado pela CAOT na abertura e fechamento do acompanhamento.',
          ],
          finalSummary:
            'Demonstração visual dos dois indicadores centrais da COPM no Nível 07.',
          professionalDisclaimer: entry.professionalWarnings?.join(' '),
          referralNote: entry.referralGuidance,
        },
      };

    case 'inst:sf12:pending':
      return {
        chartType: 'bis_bas_bars',
        overallLabel: 'PCS Físico 54 · MCS Mental 49 (Norma 50±10 · Demo)',
        dimensions: [
          {
            dimensionId: 'pcs12',
            name: 'PCS-12 — Componente Sumário de Saúde Física (T-Score)',
            shortName: 'PCS-12 · Físico',
            rawScore: 54,
            score: 54,
            minScore: 0,
            maxScore: 100,
            percentage: 54,
            bandLabel: 'Acima da média normativa (50)',
            bandTone: 'positive',
          },
          {
            dimensionId: 'mcs12',
            name: 'MCS-12 — Componente Sumário de Saúde Mental (T-Score)',
            shortName: 'MCS-12 · Mental',
            rawScore: 49,
            score: 49,
            minScore: 0,
            maxScore: 100,
            percentage: 49,
            bandLabel: 'Dentro da média normativa (50)',
            bandTone: 'neutral',
          },
        ],
        report: {
          headlineResult: 'Qualidade de Vida Física e Mental Próxima à Média Populacional (SF-12)',
          primaryMetricLabel: 'Sumários SF-12',
          primaryMetricValue: 'PCS 54 · MCS 49',
          whatItMeans:
            'Simulação demonstrativa dos dois componentes sumários do SF-12 (norma padronizada T = 50, DP = 10). Indica boa capacidade funcional física e estado mental compatível com a média populacional de referência.',
          mainCharacteristics: [
            'Ausência de limitações físicas significativas para atividades diárias e laborais.',
            'Energia emocional estável com leve espaço para aprimorar vitalidade e descanso.',
          ],
          strengths: [
            'Funcionalidade física preservada para demandas cotidianas.',
          ],
          attentionPoints: [
            'O cálculo oficial exige pesos ponderados licenciados da QualityMetric/Optum.',
          ],
          practicalAppearances: [
            { domain: 'Vida pessoal', text: 'Boa autonomia física e desempenho funcional regular.' },
          ],
          howToDevelop: [
            'Proteger horas regulares de sono e atividade aeróbica para elevar o componente de vitalidade.',
          ],
          finalSummary:
            'Relatório exemplo dos componentes PCS-12 e MCS-12 no Nível 07.',
          professionalDisclaimer: entry.professionalWarnings?.join(' '),
          referralNote: entry.referralGuidance,
        },
      };

    case 'inst:sf36:pending':
      return {
        chartType: 'bis_bas_bars',
        overallLabel: '8 Domínios SF-36 em Faixa Funcional Preservada (0–100 · Demo)',
        dimensions: [
          { dimensionId: 'pf', name: 'Capacidade Funcional', shortName: 'Cap. Funcional', rawScore: 90, score: 90, minScore: 0, maxScore: 100, percentage: 90, bandLabel: 'Ótimo', bandTone: 'positive' },
          { dimensionId: 'rp', name: 'Limitação por Aspectos Físicos', shortName: 'Asp. Físicos', rawScore: 85, score: 85, minScore: 0, maxScore: 100, percentage: 85, bandLabel: 'Ótimo', bandTone: 'positive' },
          { dimensionId: 'bp', name: 'Dor Corporal', shortName: 'Dor', rawScore: 78, score: 78, minScore: 0, maxScore: 100, percentage: 78, bandLabel: 'Preservado', bandTone: 'positive' },
          { dimensionId: 'gh', name: 'Estado Geral de Saúde', shortName: 'Estado Geral', rawScore: 76, score: 76, minScore: 0, maxScore: 100, percentage: 76, bandLabel: 'Bom', bandTone: 'positive' },
          { dimensionId: 'vt', name: 'Vitalidade (Energia / Fadiga)', shortName: 'Vitalidade', rawScore: 65, score: 65, minScore: 0, maxScore: 100, percentage: 65, bandLabel: 'Moderado-Bom', bandTone: 'neutral' },
          { dimensionId: 'sf', name: 'Aspectos Sociais', shortName: 'Asp. Sociais', rawScore: 82, score: 82, minScore: 0, maxScore: 100, percentage: 82, bandLabel: 'Bom', bandTone: 'positive' },
          { dimensionId: 're', name: 'Limitação por Aspectos Emocionais', shortName: 'Asp. Emoc.', rawScore: 74, score: 74, minScore: 0, maxScore: 100, percentage: 74, bandLabel: 'Preservado', bandTone: 'neutral' },
          { dimensionId: 'mh', name: 'Saúde Mental', shortName: 'Saúde Mental', rawScore: 72, score: 72, minScore: 0, maxScore: 100, percentage: 72, bandLabel: 'Bom', bandTone: 'positive' },
        ],
        report: {
          headlineResult: 'Perfil Multidimensional SF-36 com Boa Funcionalidade Global (Exemplo)',
          primaryMetricLabel: 'Média 8 Domínios',
          primaryMetricValue: '77,8 / 100',
          whatItMeans:
            'Simulação demonstrativa dos 8 domínios padronizados (0–100, onde 100 representa melhor estado de saúde) do Medical Outcomes Study SF-36 (Ware & Sherbourne; Ciconelli et al., 1999).',
          mainCharacteristics: [
            'Excelente capacidade funcional e baixo impacto de limitações físicas no trabalho.',
            'Vitalidade em 65/100 aparece como ponto prioritário de ganho via recuperação e sono.',
          ],
          strengths: [
            'Autonomia física e participação social altamente preservadas.',
          ],
          attentionPoints: [
            'Monitorar fadiga acumulada em semanas de entregas intensas.',
          ],
          practicalAppearances: [
            { domain: 'Trabalho', text: 'Sustenta rotina produtiva completa sem restrições físicas relevantes.' },
          ],
          howToDevelop: [
            'Introduzir micro-pausas ativas e rotina regular de alongamento e descanso.',
          ],
          finalSummary:
            'Exemplo completo da visualização dos 8 domínios do SF-36 no Nível 07.',
          professionalDisclaimer: entry.professionalWarnings?.join(' '),
          referralNote: entry.referralGuidance,
        },
      };

    case 'inst:stai_y1:pending':
      return {
        chartType: 'scale_gauge',
        overallScore: 36,
        overallLabel: 'Ansiedade-Estado Baixa a Moderada (36/80 · Demo)',
        dimensions: [
          {
            dimensionId: 'stai-y1-total',
            name: 'Ansiedade-Estado Momentânea (IDATE-E / STAI-Y1 · 20–80)',
            shortName: 'STAI-Y1',
            rawScore: 36,
            score: 36,
            minScore: 20,
            maxScore: 80,
            percentage: 27,
            bandLabel: 'Ansiedade-Estado Discreta (36/80)',
            bandTone: 'positive',
          },
        ],
        report: {
          headlineResult: 'Ansiedade Situacional (Estado) Sob Controle no Momento (Exemplo STAI-Y1)',
          primaryMetricLabel: 'Escore STAI-Y1',
          primaryMetricValue: '36 / 80',
          whatItMeans:
            'Simulação demonstrativa do State-Trait Anxiety Inventory — Forma Y1 (Spielberger; IDATE). Escore de 36 em escala de 20 a 80 indica baixo nível de tensão ansiosa transitória no momento da aplicação.',
          mainCharacteristics: [
            'Predomínio de sensação de calma, segurança e clareza cognitiva momentânea.',
            'Ausência de apreensão aguda ou inquietação autonômica elevada.',
          ],
          strengths: [
            'Estado basal favorável para tomada de decisão e avaliação técnica.',
          ],
          attentionPoints: [
            'Requer licença comercial formal junto à Mind Garden para administração oficial.',
          ],
          practicalAppearances: [
            { domain: 'Forma de lidar com desafios', text: 'Mantém compostura e raciocínio organizado diante do contexto atual.' },
          ],
          howToDevelop: [
            'Em contextos de consulta, utilizar versão licenciada do IDATE ou aplicar o GAD-7 já ativo no Nível 07.',
          ],
          finalSummary:
            'Demonstração visual do indicador de Ansiedade-Estado (STAI-Y1) no Nível 07.',
          professionalDisclaimer: entry.professionalWarnings?.join(' '),
          referralNote: entry.referralGuidance,
        },
      };

    default:
      return null;
  }
}

export function buildCarlosBonusTests(meta: CarlosMeta): CompletedTestRecord[] {
  const results: CompletedTestRecord[] = [];
  const baseDateMs = new Date('2026-10-15T09:00:00Z').getTime();

  INSTRUMENT_CATALOG.forEach((entry, idx) => {
    // Instrumentos nativos COMET (Eneagrama, HBDI/Mapa Mental, WHO-5/PERMA) já têm registros próprios em carlosMockReports
    if (entry.cometNativeTestId) {
      return;
    }

    const cometTestId = toCometBonusTestId(entry.id);
    const completedAt = new Date(baseDateMs + idx * 3600 * 1000).toISOString();
    const profCtx =
      entry.library === 'professional'
        ? {
            professionalName: 'Dra. Helena Vasconcelos (Exemplo)',
            registryId: 'CRP 06/104829',
            institution: 'Clínica Escola COMET',
          }
        : undefined;

    if (entry.activeConfig) {
      const answers = buildSimulatedAnswersForActiveInstrument(entry);
      const scoring = evaluateInstrument(entry, answers);
      const report = generatePersonalizedReport(entry, scoring, answers);

      const bonusResult: BonusAssessmentResult = {
        sessionId: `bonus_carlos_${cometTestId}`,
        instrumentId: entry.id,
        cometTestId,
        instrumentCode: entry.code,
        instrumentTitle: entry.title,
        library: entry.library,
        category: entry.category,
        categoryLabel: entry.categoryLabel,
        chartType: entry.chartType,
        participantName: meta.participantName,
        professionalContext: profCtx,
        completedAt,
        answers,
        overallScore: scoring.overallScore,
        overallLabel: scoring.overallLabel,
        oejtsType: scoring.oejtsType,
        oejtsConsistencyNote: scoring.oejtsConsistencyNote,
        dimensions: scoring.dimensions,
        report,
      };

      results.push({
        id: `rec_carlos_${cometTestId}`,
        testType: cometTestId,
        testTitle: `${entry.code} — ${entry.title}`,
        participantId: meta.participantId,
        participantName: meta.participantName,
        participantEmail: meta.participantEmail,
        completedAt,
        scores: { D: 75, I: 85, S: 50, C: 45 },
        primaryStyle: 'I',
        blendKey: scoring.oejtsType || report.primaryMetricValue || entry.code,
        bonusResult,
      });
      return;
    }

    // Instrumentos pendentes de licença / validação / futuros: gera exemplo demonstrativo completo para inspeção de layout
    const demoSpec = buildPendingCatalogDemoSpec(entry);
    if (!demoSpec) return;

    const demoScoring = {
      dimensions: demoSpec.dimensions,
      overallScore: demoSpec.overallScore,
      overallLabel: demoSpec.overallLabel,
      oejtsType: demoSpec.oejtsType,
      sentinelAlerts: [],
    };
    const methodologyReference = buildMethodologyReferenceForInstrument(entry, demoScoring);
    const domainBreakdown: DomainBreakdownItem[] =
      demoSpec.dimensions.length > 1
        ? demoSpec.dimensions.slice(0, 8).map((d) => ({
            label: d.name,
            scoreLabel:
              d.extra?.leftPct !== undefined
                ? `${d.extra.leftPct}% / ${d.extra.rightPct}%`
                : `${d.score}/${d.maxScore}`,
            interpretation:
              d.bandLabel || `${d.percentage}% da amplitude observada no exemplo`,
            tone: d.bandTone,
          }))
        : demoSpec.dimensions.length === 1
        ? [
            {
              label: demoSpec.dimensions[0].name,
              scoreLabel: `${demoSpec.dimensions[0].score}/${demoSpec.dimensions[0].maxScore}`,
              interpretation:
                demoSpec.dimensions[0].bandLabel ||
                `${demoSpec.dimensions[0].percentage}% da amplitude`,
              tone: demoSpec.dimensions[0].bandTone,
            },
          ]
        : [];

    const respondentExplanation =
      demoSpec.report.respondentExplanation ||
      `${demoSpec.report.whatItMeans} Na leitura prática deste perfil ilustrativo (${demoSpec.report.primaryMetricValue}): ${
        demoSpec.report.mainCharacteristics[0] ?? ''
      }`;

    const footerParts = [
      `${entry.dossier.fullName} · Versão: ${entry.dossier.versionUsed}`,
      `Fonte: ${entry.dossier.originalAuthor}`,
      `Status: Relatório de demonstração visual (questionário aguarda licença/validação)`,
    ];

    const bonusResult: BonusAssessmentResult = {
      sessionId: `bonus_carlos_${cometTestId}`,
      instrumentId: entry.id,
      cometTestId,
      instrumentCode: entry.code,
      instrumentTitle: entry.title,
      library: entry.library,
      category: entry.category,
      categoryLabel: entry.categoryLabel,
      chartType: demoSpec.chartType,
      participantName: meta.participantName,
      professionalContext: profCtx,
      completedAt,
      answers: {},
      overallScore: demoSpec.overallScore,
      overallLabel: demoSpec.overallLabel,
      oejtsType: demoSpec.oejtsType,
      dimensions: demoSpec.dimensions,
      isSimulatedExample: true,
      report: {
        ...demoSpec.report,
        respondentExplanation,
        domainBreakdown,
        methodologyReference,
        sentinelAlerts: [],
        methodologyFooter: footerParts.join(' | '),
      },
    };

    results.push({
      id: `rec_carlos_${cometTestId}`,
      testType: cometTestId,
      testTitle: `${entry.code} — ${entry.title}`,
      participantId: meta.participantId,
      participantName: meta.participantName,
      participantEmail: meta.participantEmail,
      completedAt,
      scores: { D: 75, I: 85, S: 50, C: 45 },
      primaryStyle: 'I',
      blendKey: `${demoSpec.report.primaryMetricValue} (Demo)`,
      bonusResult,
    });
  });

  return results;
}
