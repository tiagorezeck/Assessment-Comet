import type { CompletedTestRecord } from '../../../types/auth';
import { formatBonusDisplayTitle, INSTRUMENT_CATALOG } from './catalog';
import { evaluateInstrument } from '../engine/scoringEngine';
import { generatePersonalizedReport } from '../engine/reportGenerator';
import {
  toCometBonusTestId,
  type BonusAssessmentResult,
  type InstrumentCatalogEntry,
} from '../types/bonus';
import {
  DONS_INSTRUMENT_ID,
  DONS_OFFICIAL_MATRIX,
  type DomCode,
} from './donsEspirituaisData';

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

  // 1B. MBTI-40 — Perfil ENTP coerente com o OEJTS 1.2 do Carlos (-3..+3)
  if (entry.id === 'inst:mbti40:v1') {
    cfg.questions.forEach((q, idx) => {
      const dim = (q.dimensionId || '').toLowerCase();
      const dir = q.reverseScored ? -1 : 1;
      let targetSign = 1;
      if (dim === 'sn' || dim === 'jp') targetSign = -1;
      const magnitude = idx % 3 === 0 ? 1 : 2;
      const desired = targetSign * dir * magnitude;
      answers[q.id] = clampToAvailableOption(desired, q.options ?? cfg.defaultOptions);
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

  // 3. Neurotemperamento Bloco 1: BIS/BAS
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

  // 3B. Neurotemperamento Bloco 2: COMET Impulso
  if (entry.id === 'inst:comet_impulso:v1') {
    cfg.questions.forEach((q, idx) => {
      let target = 2;
      if (q.dimensionId === 'impulso-atencional') target = idx % 3 === 0 ? 3 : 2;
      else if (q.dimensionId === 'impulso-motora') target = idx % 2 === 0 ? 2 : 3;
      else if (q.dimensionId === 'impulso-planejamento') target = idx % 4 === 0 ? 3 : 2;
      const raw = q.reverseScored ? 5 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  // 3C. Neurotemperamento Bloco 3: COMET Sensibilidade
  if (entry.id === 'inst:comet_sensibilidade:v1') {
    cfg.questions.forEach((q, idx) => {
      let target = 3;
      if (q.dimensionId === 'sens-sutilezas') target = idx % 3 === 0 ? 4 : 5;
      else if (q.dimensionId === 'sens-sobrecarga') target = idx % 2 === 0 ? 3 : 4;
      else target = idx % 3 === 0 ? 3 : 2;
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  // 4. Autoconhecimento Bônus
  if (entry.id === 'inst:comet_autoestima:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 3 === 0 ? 2 : 3;
      const raw = q.reverseScored ? 3 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_satisfacao_vida:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 2 === 0 ? 6 : 5;
      answers[q.id] = clampToAvailableOption(target, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_conexao_social:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 4 === 0 ? 3 : 4;
      const raw = q.reverseScored ? 5 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_relacao_afetiva:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 3 === 0 ? 4 : 5;
      const raw = q.reverseScored ? 5 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_engajamento_analitico:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 4 === 0 ? 4 : 5;
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_resiliencia:v1') {
    cfg.questions.forEach((q, idx) => {
      let target = 4;
      if (q.dimensionId === 'res-adaptacao') target = idx % 3 === 0 ? 4 : 5;
      else if (q.dimensionId === 'res-pressao') target = 4;
      else target = idx % 2 === 0 ? 4 : 3;
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_proposito:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 3 === 0 ? 5 : 4;
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  // Demonstrativo realista — Dons Espirituais (100 itens, escala 0–3)
  // 3 dons claramente acima de 80% (sem empates no Top 10: 15, 14, 13, 12, 11, 10, 9, 8, 7, 6)
  // e distribuição gradual até os menores escores (5, 4, 3, 2, 1, 0).
  // Nota matemática: há 20 dons para 16 inteiros possíveis (0–15), então os 12 primeiros
  // ficam totalmente sem empates no destaque/faixa superior e as notas menores distribuem-se naturalmente.
  if (entry.id === DONS_INSTRUMENT_ID) {
    const targetTotals: Record<DomCode, number> = {
      E: 15, // Ensino (100%) — >80%
      C: 14, // Liderança (93,33%) — >80%
      R: 13, // Palavra de sabedoria (86,67%) — >80%
      D: 12, // Aconselhamento (80%)
      S: 11, // Mestre (73,33%)
      Q: 10, // Palavra de conhecimento (66,67%)
      A: 9,  // Generosidade (60%)
      I: 8,  // Evangelista (53,33%)
      O: 7,  // Fé (46,67%)
      G: 6,  // Pastor (40%)
      P: 5,  // Discernimento de espírito (33,33%)
      F: 4,  // Serviço (26,67%)
      B: 4,  // Misericórdia (26,67%)
      J: 3,  // Apóstolo (20%)
      H: 3,  // Profecia (20%)
      T: 2,  // Profeta (13,33%)
      M: 2,  // Cura (13,33%)
      L: 1,  // Variedade de línguas (6,67%)
      N: 1,  // Operação de milagres (6,67%)
      K: 0,  // Interpretação de línguas (0%)
    };

    const distributeTo5 = (total: number): number[] => {
      const clamped = Math.max(0, Math.min(15, total));
      const base = Math.floor(clamped / 5);
      const rem = clamped % 5;
      return [0, 1, 2, 3, 4].map((i) => base + (i < rem ? 1 : 0));
    };

    (Object.keys(DONS_OFFICIAL_MATRIX) as DomCode[]).forEach((code) => {
      const vals = distributeTo5(targetTotals[code]);
      DONS_OFFICIAL_MATRIX[code].forEach((qNum, i) => {
        answers[`dons-q${qNum}`] = vals[i];
      });
    });
    return answers;
  }

  if (entry.id === 'inst:ipip_locus:v1') {
    cfg.questions.forEach((q, idx) => {
      let target = 3;
      if (q.dimensionId === 'locus-interno') target = idx % 3 === 0 ? 4 : 5;
      else if (q.dimensionId === 'locus-outros') target = idx % 2 === 0 ? 2 : 3;
      else target = 2;
      answers[q.id] = clampToAvailableOption(target, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:brief_cope:v1') {
    cfg.questions.forEach((q, idx) => {
      let target = 2;
      if (q.dimensionId === 'cope-problema') target = idx % 3 === 0 ? 3 : 4;
      else if (q.dimensionId === 'cope-emocao') target = idx % 2 === 0 ? 3 : 2;
      else target = idx % 5 === 0 ? 2 : 1;
      answers[q.id] = clampToAvailableOption(target, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  // 5. Protocolos Profissionais Ativos CRP/CRM
  const explicitById: Record<string, number[]> = {
    'inst:phq9:v1': [1, 0, 2, 2, 0, 0, 1, 0, 0], // Total 6 (Leve), item 9 = 0
    'inst:phq4:v1': [1, 1, 1, 1], // Total 4 (Leve)
    'inst:phq15:v1': [0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0], // Total 7 (Baixo/Leve)
    'inst:gad7:v1': [1, 1, 1, 2, 0, 1, 0], // Total 6 (Leve)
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

  if (entry.id === 'inst:cbi:v1') {
    cfg.questions.forEach((q, idx) => {
      let target = 25;
      if (q.dimensionId === 'cbi-trabalho') target = idx % 2 === 0 ? 50 : 25;
      else if (q.dimensionId === 'cbi-pessoal') target = idx % 3 === 0 ? 50 : 25;
      else target = idx % 4 === 0 ? 25 : 0;
      const raw = q.reverseScored ? 100 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:whoqol_bref:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 4 === 0 ? 5 : 4;
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_ansiedade_estado:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = idx % 3 === 0 ? 2 : 1;
      const raw = q.reverseScored ? 5 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_alimentacao_sono:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = q.dimensionId === 'corpo-sono' ? (idx % 2 === 0 ? 2 : 1) : (idx % 3 === 0 ? 1 : 0);
      const raw = q.reverseScored ? 4 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  if (entry.id === 'inst:comet_comunicacao_social:v1') {
    cfg.questions.forEach((q, idx) => {
      const target = q.dimensionId === 'com-flexibilidade' ? (idx % 2 === 0 ? 3 : 2) : 2;
      const raw = q.reverseScored ? 6 - target : target;
      answers[q.id] = clampToAvailableOption(raw, q.options ?? cfg.defaultOptions);
    });
    return answers;
  }

  cfg.questions.forEach((q) => {
    const opts = q.options ?? cfg.defaultOptions;
    answers[q.id] = opts[0]?.value ?? 0;
  });
  return answers;
}

export function buildCarlosBonusTests(meta: CarlosMeta): CompletedTestRecord[] {
  const results: CompletedTestRecord[] = [];
  const baseDateMs = new Date('2026-10-15T09:00:00Z').getTime();

  INSTRUMENT_CATALOG.forEach((entry, idx) => {
    if (entry.cometNativeTestId || !entry.activeConfig) {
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
      viaVirtues: scoring.viaVirtues,
      report,
    };

    results.push({
      id: `rec_carlos_${cometTestId}`,
      testType: cometTestId,
      testTitle: formatBonusDisplayTitle(entry.code, entry.title),
      participantId: meta.participantId,
      participantName: meta.participantName,
      participantEmail: meta.participantEmail,
      completedAt,
      scores: { D: 75, I: 85, S: 50, C: 45 },
      primaryStyle: 'I',
      blendKey: scoring.oejtsType || report.primaryMetricValue || entry.code,
      bonusResult,
    });
  });

  return results;
}
