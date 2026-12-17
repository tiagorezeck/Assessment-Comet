import { CompletedTestRecord } from '../../types/auth';
import { getOfficialTestDisplayName } from '../tests/registry';

export interface ExtractedTestSummary {
  dimension: string;
  testCode: string;
  synthesis: string;
  metricsSummary: string;
  primaryMetricLabel: string;
  fullPayloadJson: string;
}

const TEST_DIMENSION_MAP: Record<string, string> = {
  disc: 'Comportamento',
  scarf: 'Comportamento',
  tki: 'Comportamento',
  sei: 'Comportamento',
  competencia_lideranca: 'Comportamento',
  lideranca: 'Comportamento',
  mbti_integrado: 'Comportamento',
  bigfive: 'Origem',
  ysq: 'Origem',
  apego: 'Origem',
  triade: 'Origem',
  origem_disc: 'Origem',
  mapamental: 'Mentalidade',
  mentalidade: 'Mentalidade',
  mindset_top: 'Mentalidade',
  mindset: 'Mentalidade',
  sabotadores: 'Mentalidade',
  ancoras: 'Mentalidade',
  maas: 'Mentalidade',
  ipip_via_r: 'Mentalidade',
  ie: 'Emocional',
  ders: 'Emocional',
  autorregulacao: 'Emocional',
  peap: 'Emocional',
  perma: 'Emocional',
  eneagrama: 'Emocional',
  enneagram: 'Emocional',
  temperamento: 'Temperamento',
  tci: 'Temperamento',
  kts: 'Temperamento',
  reacao: 'Temperamento',
  neurotemperamento: 'Temperamento',
};

function safeNum(val: unknown, digits = 0): string {
  const n = Number(val);
  if (!Number.isFinite(n)) return '0';
  return digits > 0 ? n.toFixed(digits) : String(Math.round(n));
}

function topEntries(obj: Record<string, any> | undefined, limit = 4, suffix = ''): string {
  if (!obj || typeof obj !== 'object') return '';
  return Object.entries(obj)
    .filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, limit)
    .map(([k, v]) => `${k}: ${safeNum(v, Number.isInteger(v) ? 0 : 1)}${suffix}`)
    .join(' · ');
}

export function buildFullPayloadJson(record: CompletedTestRecord, maxChars = 48000): string {
  const payloadObj: Record<string, unknown> = {
    id: record.id,
    testType: record.testType,
    testTitle: record.testTitle,
    participantId: record.participantId,
    participantName: record.participantName,
    participantEmail: record.participantEmail,
    companyId: record.companyId,
    companyName: record.companyName,
    department: record.department,
    completedAt: record.completedAt,
    scores: record.scores,
    primaryStyle: record.primaryStyle,
    blendKey: record.blendKey,
  };

  const resultKeys: Array<keyof CompletedTestRecord> = [
    'breakdown',
    'strengthsResult',
    'scarfResult',
    'tkiResult',
    'seiResult',
    'liderancaResult',
    'bigfiveResult',
    'ysqResult',
    'apegoResult',
    'triadeResult',
    'mapaMentalResult',
    'mindsetTopResult',
    'sabotadoresResult',
    'maasResult',
    'ancorasResult',
    'ieResult',
    'dersResult',
    'autorregulacaoResult',
    'peapResult',
    'permaResult',
    'tciResult',
    'ktsResult',
    'reacaoResult',
    'typixDiscoveryResult',
    'eneagramaResult',
    'origemDiscResult',
    'bonusResult',
  ];

  resultKeys.forEach((key) => {
    if (record[key] !== undefined && record[key] !== null) {
      payloadObj[key] = record[key];
    }
  });

  try {
    const raw = JSON.stringify(payloadObj);
    if (raw.length <= maxChars) return raw;
    return raw.slice(0, maxChars - 16) + '...[TRUNCADO]"}';
  } catch {
    return JSON.stringify({ id: record.id, testType: record.testType, scores: record.scores });
  }
}

export function extractCompletedTestSummary(record: CompletedTestRecord): ExtractedTestSummary {
  const tid = String(record.testType || 'disc').toLowerCase().trim();
  const dimension =
    TEST_DIMENSION_MAP[tid] || (tid.startsWith('bonus_') || record.bonusResult ? 'Bônus' : 'Comportamento');
  const testCode = tid.toUpperCase();
  const fullPayloadJson = buildFullPayloadJson(record);
  const discLine = `D:${safeNum(record.scores?.D)}% I:${safeNum(record.scores?.I)}% S:${safeNum(record.scores?.S)}% C:${safeNum(record.scores?.C)}%`;

  if (tid === 'disc') {
    const topStr =
      [...(record.strengthsResult?.talents || [])]
        .sort((a, b) => (b.score || 0) - (a.score || 0))
        .slice(0, 2)
        .map((t) => t.name)
        .filter(Boolean)
        .join(', ') || '';
    const profileLabel = record.blendKey || record.primaryStyle || 'DISC';
    return {
      dimension,
      testCode,
      primaryMetricLabel: `DISC ${profileLabel}`,
      synthesis: topStr ? `Perfil ${profileLabel} · Forças: ${topStr}` : `Perfil Comportamental ${profileLabel}`,
      metricsSummary: discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'scarf' && record.scarfResult) {
    const s = record.scarfResult.scores || {};
    const ranking = Array.isArray(record.scarfResult.ranking) ? record.scarfResult.ranking : [];
    const top = ranking[0] || 'autonomia';
    return {
      dimension,
      testCode,
      primaryMetricLabel: `SCARF · ${String(top).toUpperCase()}`,
      synthesis: `Alavanca dominante: ${String(top).toUpperCase()}`,
      metricsSummary: topEntries(s, 5) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'tki' && record.tkiResult) {
    const tki: any = record.tkiResult;
    const dom = tki.dominantMode || tki.primaryMode || tki.dominantStyle || record.blendKey || 'TKI';
    const sec = tki.secondaryMode ? ` / ${tki.secondaryMode}` : '';
    const metrics = topEntries(tki.scores || tki.modeScores, 5);
    return {
      dimension,
      testCode,
      primaryMetricLabel: `TKI · ${dom}`,
      synthesis: `Gestão de conflitos: ${dom}${sec}`,
      metricsSummary: metrics || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'sei' && record.seiResult) {
    const sei: any = record.seiResult;
    const label = sei.primaryStyle || sei.dominantIntelligence || record.blendKey || 'SEI 360°';
    const metrics = topEntries(sei.varkScores || sei.scores || sei.intelligences, 4);
    return {
      dimension,
      testCode,
      primaryMetricLabel: `SEI · ${label}`,
      synthesis: `Aprendizagem & Inteligências: ${label}`,
      metricsSummary: metrics || discLine,
      fullPayloadJson,
    };
  }

  if ((tid === 'competencia_lideranca' || tid === 'lideranca') && record.liderancaResult) {
    const lid: any = record.liderancaResult;
    const archetype = lid.archetype?.title || lid.archetypeTitle || lid.overallLevel || record.blendKey || 'Liderança';
    const score = lid.overallScore ?? lid.globalScore;
    const metrics = score !== undefined ? `Índice Global: ${safeNum(score, 1)} · ${topEntries(lid.pillarScores, 3)}` : discLine;
    return {
      dimension,
      testCode: 'LIDERANÇA',
      primaryMetricLabel: `Liderança · ${archetype}`,
      synthesis: `Perfil de Liderança: ${archetype}`,
      metricsSummary: metrics,
      fullPayloadJson,
    };
  }

  if (tid === 'bigfive' && record.bigfiveResult) {
    const bf: any = record.bigfiveResult;
    const domains = bf.domains || bf.domainScores || bf.scores || {};
    const metrics = ['O', 'C', 'E', 'A', 'N', 'H']
      .filter((k) => domains[k] !== undefined)
      .map((k) => {
        const val = typeof domains[k] === 'object' ? domains[k]?.percentage ?? domains[k]?.score : domains[k];
        return `${k}:${safeNum(val)}%`;
      })
      .join(' ');
    return {
      dimension,
      testCode: 'BIG SIX',
      primaryMetricLabel: record.blendKey || 'OCEAN-H',
      synthesis: bf.summaryTitle || bf.dominantFactor || 'Big Six (OCEAN-H) Completo',
      metricsSummary: metrics || topEntries(domains, 6) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'ysq' && record.ysqResult) {
    const ysq: any = record.ysqResult;
    const topSchemas = Array.isArray(ysq.topSchemas)
      ? ysq.topSchemas.slice(0, 2).map((s: any) => s.name || s.title || s.code).join(', ')
      : '';
    return {
      dimension,
      testCode: 'YSQ-S3',
      primaryMetricLabel: record.blendKey || 'Esquemas YSQ',
      synthesis: topSchemas ? `Esquemas centrais: ${topSchemas}` : 'Inventário de Esquemas YSQ',
      metricsSummary: topEntries(ysq.domainAverages || ysq.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'apego' && record.apegoResult) {
    const ap: any = record.apegoResult;
    const style = ap.primaryStyle || ap.attachmentStyle || ap.classification || record.blendKey || 'Apego';
    return {
      dimension,
      testCode: 'APEGO',
      primaryMetricLabel: `Apego · ${style}`,
      synthesis: `Estilo relacional: ${style}`,
      metricsSummary:
        ap.anxiety !== undefined && ap.avoidance !== undefined
          ? `Ansiedade: ${safeNum(ap.anxiety, 1)} · Evitação: ${safeNum(ap.avoidance, 1)}`
          : topEntries(ap.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'triade' && record.triadeResult) {
    const tr: any = record.triadeResult;
    const dom = tr.dominantPillar || tr.profileTitle || record.blendKey || 'Tríade';
    return {
      dimension,
      testCode: 'SD3',
      primaryMetricLabel: `SD3 · ${dom}`,
      synthesis: `Tríade Obscura da Personalidade: ${dom}`,
      metricsSummary: topEntries(tr.percentages || tr.scores, 3, '%') || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'origem_disc' && record.origemDiscResult) {
    const od: any = record.origemDiscResult;
    return {
      dimension,
      testCode: 'ORIGEM DISC',
      primaryMetricLabel: od.primaryInfluence || record.blendKey || 'Origem DISC',
      synthesis: od.headline || od.narrativeTitle || 'Formação & Referências Comportamentais',
      metricsSummary: topEntries(od.scores || od.factorInfluence, 4) || discLine,
      fullPayloadJson,
    };
  }

  if ((tid === 'mapamental' || tid === 'mentalidade') && record.mapaMentalResult) {
    const mm: any = record.mapaMentalResult;
    const dom = mm.dominantQuadrant || mm.dominantLabel || record.blendKey || 'Mapa do Perfil Mental';
    return {
      dimension,
      testCode: 'MAPA DO PERFIL MENTAL',
      primaryMetricLabel: `Mental · ${dom}`,
      synthesis: `Quadrante dominante: ${dom}`,
      metricsSummary: topEntries(mm.quadrants || mm.percentages || mm.scores, 4, '%') || discLine,
      fullPayloadJson,
    };
  }

  if ((tid === 'mindset_top' || tid === 'mindset') && record.mindsetTopResult) {
    const ms: any = record.mindsetTopResult;
    const level = ms.mindsetLabel || ms.classification || record.blendKey || 'Mindset de Crescimento';
    return {
      dimension,
      testCode: 'MINDSET DE CRESCIMENTO',
      primaryMetricLabel: `Mindset · ${level}`,
      synthesis: `Mindset de Crescimento: ${level}`,
      metricsSummary:
        ms.totalScore !== undefined
          ? `Escore: ${safeNum(ms.totalScore)} · ${topEntries(ms.dimensions || ms.scores, 3)}`
          : topEntries(ms.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'sabotadores' && record.sabotadoresResult) {
    const sb: any = record.sabotadoresResult;
    const top = Array.isArray(sb.ranking)
      ? sb.ranking.slice(0, 2).map((x: any) => x.name || x.label || x.id).join(', ')
      : sb.topSaboteur || '';
    return {
      dimension,
      testCode: 'MAAS SABOTADORES',
      primaryMetricLabel: sb.topSaboteur || record.blendKey || 'MAAS Sabotadores',
      synthesis: top ? `Principais padrões: ${top}` : 'MAAS Sabotadores — Padrões Mentais e Autoconsciência',
      metricsSummary: topEntries(sb.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'ancoras' && record.ancorasResult) {
    const an: any = record.ancorasResult;
    const primary = an.primaryAnchor?.title || an.dominantAnchor || record.blendKey || 'P³';
    return {
      dimension,
      testCode: 'P³',
      primaryMetricLabel: `P³ · ${primary}`,
      synthesis: `Perfil Profissional e Potencial: ${primary}`,
      metricsSummary: topEntries(an.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'ie' && record.ieResult) {
    const ie: any = record.ieResult;
    const global = ie.globalScore ?? ie.overallScore ?? ie.totalScore;
    return {
      dimension,
      testCode: 'IE',
      primaryMetricLabel: global !== undefined ? `IE · ${safeNum(global, 1)}` : record.blendKey || 'IE',
      synthesis: ie.levelLabel || ie.classification || 'IE — Inteligência Emocional',
      metricsSummary: topEntries(ie.dimensions || ie.scores, 5) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'ders' && record.dersResult) {
    const ders: any = record.dersResult;
    const total = ders.totalScore ?? ders.overallScore;
    return {
      dimension,
      testCode: 'DERS-36',
      primaryMetricLabel: total !== undefined ? `DERS · ${safeNum(total)}` : record.blendKey || 'DERS-36',
      synthesis: ders.severityLabel || ders.interpretation || 'Regulação Emocional (6 Dimensões)',
      metricsSummary:
        (total !== undefined ? `Total: ${safeNum(total)} · ` : '') +
        (topEntries(ders.subscales || ders.scores, 4) || discLine),
      fullPayloadJson,
    };
  }

  if (tid === 'peap' && record.peapResult) {
    const peap: any = record.peapResult;
    return {
      dimension,
      testCode: 'PEAP',
      primaryMetricLabel: record.blendKey || 'PEAP',
      synthesis: peap.profileLabel || peap.summary || 'Mentalidade de Realização (4 Instrumentos)',
      metricsSummary: topEntries(peap.scores || peap.dimensions, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'perma' && record.permaResult) {
    const pr: any = record.permaResult;
    const avg = pr.overallWellbeing;
    return {
      dimension,
      testCode: 'PERMA',
      primaryMetricLabel: avg !== undefined ? `PERMA ${safeNum(avg, 1)}/10` : record.blendKey || 'PERMA',
      synthesis: avg !== undefined ? `Florescimento global: ${safeNum(avg, 1)}/10` : 'Bem-Estar & Florescimento',
      metricsSummary: topEntries(pr.pillars, 5) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'temperamento') {
    const typix: any = record.typixDiscoveryResult;
    const dom = typix?.dominantColor || typix?.dominantTemperament || record.blendKey || '4 Temperamentos';
    return {
      dimension,
      testCode: '4 TEMPERAMENTOS',
      primaryMetricLabel: `4 Temp. · ${dom}`,
      synthesis: `4 Temperamentos: ${dom}`,
      metricsSummary: topEntries(typix?.scores || typix?.colors, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'tci' && record.tciResult) {
    const tci: any = record.tciResult;
    const arch = tci.archetype?.title || tci.characterType || record.blendKey || 'TCI';
    return {
      dimension,
      testCode: 'TCI',
      primaryMetricLabel: `TCI · ${arch}`,
      synthesis: `Temperamento e Caráter: ${arch}`,
      metricsSummary: topEntries(tci.scores || tci.dimensions, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'kts' && record.ktsResult) {
    const kts: any = record.ktsResult;
    const role = kts.temperamentName || kts.roleTitle || kts.typeCode || record.blendKey || 'KTS-II';
    return {
      dimension,
      testCode: 'KTS-II',
      primaryMetricLabel: `KTS-II · ${kts.typeCode || role}`,
      synthesis: `Tipos Psicológicos e Temperamentais: ${role}`,
      metricsSummary: topEntries(kts.axisScores || kts.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (tid === 'reacao' && record.reacaoResult) {
    const rx: any = record.reacaoResult;
    const dom = rx.dominantPattern || rx.classification || record.blendKey || 'Frustração';
    return {
      dimension,
      testCode: 'FRUSTRAÇÃO',
      primaryMetricLabel: `Frustração · ${dom}`,
      synthesis: `Padrões de Reação à Frustração: ${dom}`,
      metricsSummary: topEntries(rx.dimensions || rx.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if ((tid === 'eneagrama' || tid === 'enneagram') && record.eneagramaResult) {
    const en: any = record.eneagramaResult;
    const mainType = en.dominantType || en.primaryType;
    const wing = en.wing ? `w${en.wing}` : '';
    const title = mainType ? `Tipo ${mainType}${wing}` : record.blendKey || 'Eneagrama';
    return {
      dimension,
      testCode: 'ENEAGRAMA',
      primaryMetricLabel: title,
      synthesis: en.archetypeName ? `${title} · ${en.archetypeName}` : `Eneagrama ${title}`,
      metricsSummary: topEntries(en.scores || en.typeScores, 4) || discLine,
      fullPayloadJson,
    };
  }

  if (record.bonusResult) {
    const br: any = record.bonusResult;
    const total = br.totalScore ?? br.normalizedScore ?? br.percentage;
    const cat = br.report?.levelLabel || br.classification || record.blendKey || 'Módulo Bônus';
    const topDim = Array.isArray(br.dimensions)
      ? br.dimensions
          .slice(0, 3)
          .map((d: any) => `${d.label || d.name || d.id}: ${safeNum(d.score ?? d.percentage, 1)}`)
          .join(' · ')
      : '';
    return {
      dimension,
      testCode: testCode.replace(/^BONUS_/, 'BÔNUS: '),
      primaryMetricLabel: total !== undefined ? `${cat} (${safeNum(total, 1)})` : String(cat),
      synthesis: br.report?.headline || br.report?.summary || `${getOfficialTestDisplayName(record.testType, record.testTitle)} — ${cat}`,
      metricsSummary: topDim || topEntries(br.scores, 4) || discLine,
      fullPayloadJson,
    };
  }

  return {
    dimension,
    testCode,
    primaryMetricLabel: record.blendKey || `${record.primaryStyle || 'COMET'}`,
    synthesis: getOfficialTestDisplayName(record.testType, record.testTitle) || testCode,
    metricsSummary: discLine,
    fullPayloadJson,
  };
}
