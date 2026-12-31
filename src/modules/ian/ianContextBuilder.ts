import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { memoryStore } from '../database/memoryCloudStore';
import { getStoredCompanies, getStoredTests } from '../auth/authStore';
import { loadIntegratedPdiStore } from '../../components/personal/integratedPdiStore';
import {
  getCompanyPlans,
  getCompanyQuotaLedger,
  getEffectiveStandalonePrice,
  getInviteLinks,
  getLeadPackages,
  isBonusAreaVisibleForUser,
  isTestUnlockedForUser,
  normalizeTestId,
} from '../auth/licensingStore';
import {
  computeCompanyAnalytics,
  extractUniqueDiscMembersAndBundles,
} from '../interrelations/multiTestEnricher';
import {
  ALL_DIMENSIONS_ORDER,
  AVAILABLE_TESTS,
  CORE_TESTS,
  getTestDefinition,
} from '../tests/registry';
import {
  IanCompletedRecordSummary,
  IanContextSnapshot,
  IanDimensionProgress,
  IanMemoryNote,
  IanNavigationContext,
  IanTeamMemberSummary,
} from './types';

function resolveNormalizedTestId(rec: CompletedTestRecord): string {
  const raw = (rec.testType || 'disc').toLowerCase().trim();
  if (raw === 'disc') return 'disc';
  if (raw === 'mindset' || raw === 'mindset_top' || rec.id.includes('mindset')) return 'mindset_top';
  if (raw === 'mentalidade' || raw === 'mapamental' || rec.id.includes('mapamental')) return 'mapamental';
  if (raw === 'lideranca' || raw === 'competencia_lideranca' || rec.id.includes('lideranca')) {
    return 'competencia_lideranca';
  }
  if (raw === 'origem-disc' || raw === 'origem_disc' || rec.id.includes('origem_disc')) {
    return 'origem_disc';
  }
  if (raw === 'enneagram' || raw === 'eneagrama' || rec.id.includes('eneagram')) return 'eneagrama';
  if (rec.bonusResult?.instrumentId) {
    if (rec.bonusResult.instrumentId === 'inst:ipip_via_r:v1') return 'ipip_via_r';
    if (
      rec.bonusResult.instrumentId === 'inst:mbti40:v1' ||
      rec.bonusResult.instrumentId === 'inst:oejts12:v1'
    ) {
      return 'mbti_integrado';
    }
    if (
      rec.bonusResult.instrumentId === 'inst:ipip_bis_bas:v1' ||
      rec.bonusResult.instrumentId === 'inst:comet_impulso:v1' ||
      rec.bonusResult.instrumentId === 'inst:comet_sensibilidade:v1'
    ) {
      return 'neurotemperamento';
    }
  }
  return normalizeTestId(raw);
}

function summarizeRecordInsight(rec: CompletedTestRecord, normId: string): {
  insight: string;
  detailedResults: string;
  hasPdi: boolean;
} {
  if (normId === 'disc') {
    const sc = rec.scores;
    const blend = rec.blendKey ? ` (${rec.blendKey})` : '';
    const insight = `Perfil predominante ${rec.primaryStyle}${blend} — D:${sc.D}% · I:${sc.I}% · S:${sc.S}% · C:${sc.C}%`;
    const parts = [insight];
    if (rec.breakdown?.natural && rec.breakdown?.adapted) {
      const nat = rec.breakdown.natural;
      const adp = rec.breakdown.adapted;
      parts.push(
        `Natural(D:${nat.D}%,I:${nat.I}%,S:${nat.S}%,C:${nat.C}%) | Adaptado(D:${adp.D}%,I:${adp.I}%,S:${adp.S}%,C:${adp.C}%)`
      );
    }
    if (rec.strengthsResult?.talents?.length) {
      const topTalents = [...rec.strengthsResult.talents]
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 5);
      parts.push(
        `Top Forças DISC: ${topTalents
          .map((t) => `${t.name} (${t.score}%)`)
          .join(', ')}`
      );
    }
    return { insight, detailedResults: parts.join(' | '), hasPdi: true };
  }

  if (normId === 'scarf' && rec.scarfResult) {
    const sc = rec.scarfResult.scores || {};
    const ranking = Array.isArray(rec.scarfResult.ranking)
      ? rec.scarfResult.ranking.join(' > ')
      : '';
    const scoresStr = Object.entries(sc)
      .map(([k, v]) => `${k}:${v}`)
      .join(', ');
    const insight = `SCARF ranking: ${ranking || rec.blendKey || 'mapeado'}`;
    return {
      insight,
      detailedResults: `${insight} | Escores(${scoresStr})`,
      hasPdi: false,
    };
  }

  if (normId === 'tki' && rec.tkiResult) {
    const res = rec.tkiResult as any;
    const modeScores = res.scores
      ? Object.entries(res.scores)
          .map(([k, v]) => `${k}:${v}`)
          .join(', ')
      : '';
    const insight = `TKI estilo dominante: ${res.dominantMode || rec.blendKey || 'mapeado'}${
      res.secondaryMode ? ` (secundário: ${res.secondaryMode})` : ''
    }`;
    return {
      insight,
      detailedResults: `${insight}${modeScores ? ` | Modos(${modeScores})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'competencia_lideranca' && rec.liderancaResult) {
    const res = rec.liderancaResult as any;
    const badge = res.profileBadge?.title || res.profileBadge?.code || rec.blendKey || '';
    const macros = Array.isArray(res.macroAreas)
      ? res.macroAreas.map((m: any) => `${m.shortLabel || m.label || m.title || m.key}:${Math.round(m.percentage ?? 0)}%`).join(', ')
      : '';
    const insight = `Liderança — Perfil de Competências (Northouse): ${badge}`;
    return {
      insight,
      detailedResults: `${insight}${macros ? ` | Macroáreas(${macros})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'bigfive' && rec.bigfiveResult?.results?.length) {
    const levelLabel = (lvl?: string) =>
      lvl === 'high' ? 'Elevado' : lvl === 'low' ? 'Baixo' : 'Moderado';
    const byKey = new Map(rec.bigfiveResult.results.map((r) => [r.domain, r]));
    const insight = `Big Six (OCEAN-H) — O:${Math.round(byKey.get('O')?.percentage ?? 0)}% (${levelLabel(
      byKey.get('O')?.scoreText
    )}) · C:${Math.round(byKey.get('C')?.percentage ?? 0)}% (${levelLabel(
      byKey.get('C')?.scoreText
    )}) · E:${Math.round(byKey.get('E')?.percentage ?? 0)}% (${levelLabel(
      byKey.get('E')?.scoreText
    )}) · A:${Math.round(byKey.get('A')?.percentage ?? 0)}% (${levelLabel(
      byKey.get('A')?.scoreText
    )}) · N/Neuroticismo:${Math.round(byKey.get('N')?.percentage ?? 0)}% (${levelLabel(
      byKey.get('N')?.scoreText
    )}) · H/Honestidade:${Math.round(byKey.get('H')?.percentage ?? 0)}% (${levelLabel(
      byKey.get('H')?.scoreText
    )})`;

    const domainDetails = rec.bigfiveResult.results
      .map((dom) => {
        const facetsStr = Array.isArray(dom.facets)
          ? dom.facets
              .map((f) => `${f.title}:${Math.round(f.percentage)}% (${levelLabel(f.scoreText)})`)
              .join(', ')
          : '';
        return `${dom.domain} (${dom.title}): ${Math.round(dom.percentage)}% [${levelLabel(
          dom.scoreText
        )}, ${dom.score}/${dom.maxScore}]${facetsStr ? ` {Facetas: ${facetsStr}}` : ''}`;
      })
      .join(' | ');

    return {
      insight,
      detailedResults: domainDetails,
      hasPdi: false,
    };
  }

  if (normId === 'ysq' && rec.ysqResult) {
    const res = rec.ysqResult as any;
    const schemas = Array.isArray(res.schemas)
      ? res.schemas
          .filter((s: any) => (s.score || s.percentage || 0) > 0)
          .sort((a: any, b: any) => (b.percentage ?? b.score ?? 0) - (a.percentage ?? a.score ?? 0))
          .slice(0, 8)
          .map(
            (s: any) =>
              `${s.name || s.title || s.id}:${Math.round(s.percentage ?? s.average ?? s.score ?? 0)}${
                s.percentage !== undefined ? '%' : ''
              }${s.severity ? `(${s.severity})` : ''}`
          )
          .join(', ')
      : '';
    const elevated = Array.isArray(res.elevatedSchemas)
      ? res.elevatedSchemas.map((s: any) => s.name || s.title || s).join(', ')
      : '';
    const insight = `YSQ-S3${elevated ? ` — Esquemas elevados: ${elevated}` : ''}`;
    return {
      insight,
      detailedResults: [insight, schemas ? `Top Esquemas: ${schemas}` : ''].filter(Boolean).join(' | '),
      hasPdi: false,
    };
  }

  if (normId === 'apego' && rec.apegoResult) {
    const diag = rec.apegoResult?.diagnostico || rec.apegoResult || {};
    const style = diag.estilo || diag.style || diag.titulo || rec.blendKey || 'mapeado';
    const ans = diag.ansiedade ?? diag.anxiety ?? diag.scores?.ansiedade;
    const evit = diag.evitacao ?? diag.avoidance ?? diag.scores?.evitacao;
    const insight = `Estilo de Apego: ${style}`;
    return {
      insight,
      detailedResults: `${insight}${ans !== undefined ? ` | Ansiedade:${ans}` : ''}${
        evit !== undefined ? ` | Evitação:${evit}` : ''
      }`,
      hasPdi: false,
    };
  }

  if (normId === 'triade' && rec.triadeResult) {
    const res = rec.triadeResult as any;
    const sc = res.scores || res.dimensions || {};
    const scoresStr =
      typeof sc === 'object'
        ? Object.entries(sc)
            .map(([k, v]: [string, any]) =>
              `${k}:${typeof v === 'object' ? v.mean ?? v.score ?? v.percentage ?? '' : v}`
            )
            .join(', ')
        : '';
    const insight = `SD3 Tríade Obscura: ${res.pattern?.label || res.patternName || rec.blendKey || 'mapeado'}`;
    return {
      insight,
      detailedResults: `${insight}${scoresStr ? ` | Dimensões(${scoresStr})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'mapamental' && (rec.mapaMentalResult || rec.seiResult)) {
    const res = rec.mapaMentalResult?.results || {};
    const pct = res.percentages || {};
    const ranking = Array.isArray(res.ranking)
      ? res.ranking.map((r: any) => `${r.dimension}:${r.percentage}%`).join(' > ')
      : '';
    const sei = rec.seiResult || rec.mapaMentalResult?.seiResult;
    const seiStr = sei
      ? `VARK:${sei.varkKey || '-'}, Kolb:${sei.kolbKey || '-'}, Gardner:${
          Array.isArray(sei.gardnerKeys) ? sei.gardnerKeys.join('/') : '-'
        }`
      : '';
    const insight = `Perfil Mental ${ranking || `L:${pct.L || 0}% T:${pct.T || 0}% R:${pct.R || 0}% E:${pct.E || 0}%`}`;
    return {
      insight,
      detailedResults: `${insight}${seiStr ? ` | SEI 360(${seiStr})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'mindset_top' && rec.mindsetTopResult) {
    const res = rec.mindsetTopResult as any;
    const dims = Array.isArray(res.dimensions)
      ? res.dimensions.map((d: any) => `${d.title || d.id}:${d.percentage ?? d.score}%`).join(', ')
      : '';
    const insight = `Mindset de Crescimento: ${res.growthIndex ?? ''}% (${res.profileLabel || rec.blendKey || 'mapeado'})`;
    return {
      insight,
      detailedResults: `${insight}${dims ? ` | Dimensões(${dims})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'sabotadores') {
    const maas = rec.maasResult || rec.sabotadoresResult?.maasResult;
    const maasStr = maas
      ? `MAAS Atenção Plena: ${Number(maas.mean || 0).toFixed(2)}/5 (${maas.level || maas.bandLabel || ''})`
      : '';
    const insight = `${rec.blendKey ? `MAAS Sabotadores: ${rec.blendKey}` : 'MAAS Sabotadores — Padrões Mentais e Autoconsciência'}`;
    return {
      insight,
      detailedResults: [insight, maasStr].filter(Boolean).join(' | '),
      hasPdi: false,
    };
  }

  if (normId === 'ancoras' && rec.ancorasResult) {
    const res = rec.ancorasResult as any;
    const avg = res.averages
      ? Object.entries(res.averages)
          .sort(([, a], [, b]) => Number(b) - Number(a))
          .map(([k, v]) => `${k}:${Number(v).toFixed(1)}`)
          .join(', ')
      : '';
    const insight = `P³ Carreira — Âncora dominante: ${res.dominant || '-'} (sec: ${
      res.secondary || '-'
    }), RIASEC: ${res.hollandCode || '-'}`;
    return {
      insight,
      detailedResults: `${insight}${avg ? ` | Médias(${avg})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'ie' || rec.ieResult) {
    const sc = rec.ieResult?.scores || {};
    const dims = Object.entries(sc)
      .map(([k, v]: [string, any]) =>
        `${k}:${typeof v === 'object' ? v.percentage ?? v.score ?? v.average ?? '' : v}`
      )
      .join(', ');
    const pdiTitles = Array.isArray(rec.ieResult?.pdiItems)
      ? rec.ieResult.pdiItems
          .slice(0, 4)
          .map((p: any) => p.title || p.action || p.dimension)
          .join('; ')
      : '';
    const insight = rec.blendKey
      ? `IE — Inteligência Emocional: ${rec.blendKey}`
      : 'IE — Inteligência Emocional mapeada em 5 dimensões';
    return {
      insight,
      detailedResults: [insight, dims ? `Dimensões(${dims})` : '', pdiTitles ? `PDI(${pdiTitles})` : '']
        .filter(Boolean)
        .join(' | '),
      hasPdi: true,
    };
  }

  if (normId === 'ders' && rec.dersResult) {
    const res = rec.dersResult as any;
    const ar = rec.autorregulacaoResult || res.autorregulacaoResult;
    const subs = res.subscales
      ? Object.entries(res.subscales)
          .map(([k, v]: [string, any]) => `${k}:${typeof v === 'object' ? v.score ?? v : v}`)
          .join(', ')
      : '';
    const insight = `Autorregulação DERS-36 Total: ${res.totalScore36 ?? '-'}/180 (${res.overallLabel || rec.blendKey || ''})`;
    return {
      insight,
      detailedResults: [
        insight,
        subs ? `Subescalas(${subs})` : '',
        ar ? `Autorregulação: ${Number(ar.overallMean || 0).toFixed(2)}/5` : '',
      ]
        .filter(Boolean)
        .join(' | '),
      hasPdi: false,
    };
  }

  if (normId === 'peap' || rec.peapResult) {
    const res = rec.peapResult as any;
    const uni = res?.unifiedAnalysis || {};
    const insight = `PEAP Índice Global: ${uni.globalMindsetIndex ?? '-'}% (${uni.profileTitle || rec.blendKey || ''})`;
    const pillars = Array.isArray(uni.pillars)
      ? uni.pillars.map((p: any) => `${p.name || p.id}:${p.score ?? p.percentage}%`).join(', ')
      : '';
    return {
      insight,
      detailedResults: `${insight}${pillars ? ` | Pilares(${pillars})` : ''}`,
      hasPdi: true,
    };
  }

  if (normId === 'perma' && rec.permaResult) {
    const sc = rec.permaResult.scores || {};
    const metrics = Object.entries(sc)
      .map(([k, v]) => `${k}:${v}`)
      .join(', ');
    const insight = `PERMA — Bem-Estar e Florescimento (Overall: ${sc.overall ?? '-'})`;
    return {
      insight,
      detailedResults: `${insight}${metrics ? ` | Escalas(${metrics})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'temperamento') {
    const sc = rec.scores;
    const typ = rec.typixDiscoveryResult as any;
    const insight = `Temperamento ${rec.blendKey || typ?.blendLabel || rec.primaryStyle} — Colérico:${sc.D}% Sanguíneo:${sc.I}% Fleumático:${sc.S}% Melancólico:${sc.C}%`;
    return {
      insight,
      detailedResults: `${insight}${typ?.primaryArchetype ? ` | Arquétipo:${typ.primaryArchetype}` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'tci' && rec.tciResult) {
    const res = rec.tciResult as any;
    const sc = res.scores
      ? Object.entries(res.scores)
          .map(([k, v]) => `${k}:${v}`)
          .join(', ')
      : '';
    const insight = `TCI — Temperamento e Caráter: ${res.archetype || rec.blendKey || 'mapeado'}`;
    return {
      insight,
      detailedResults: `${insight}${sc ? ` | 7 Dimensões(${sc})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'kts' && rec.ktsResult) {
    const res = rec.ktsResult as any;
    const insight = `KTS-II — Tipos Psicológicos e Temperamentais: ${res.typeCode || '-'} (${res.temperamentName || res.temperamentId || '-'})`;
    const axes = res.axisScores
      ? Object.entries(res.axisScores)
          .map(([k, v]) => `${k}:${v}`)
          .join(', ')
      : '';
    return {
      insight,
      detailedResults: `${insight}${axes ? ` | Eixos(${axes})` : ''}`,
      hasPdi: false,
    };
  }

  if (normId === 'reacao' || rec.reacaoResult) {
    const res = rec.reacaoResult as any;
    const pred = res?.predominantConstructive?.name || rec.blendKey || 'mapeado';
    const dims = Array.isArray(res?.dimensionScores)
      ? res.dimensionScores.map((d: any) => `${d.name || d.dimensionId}:${d.percentage ?? d.score}%`).join(', ')
      : '';
    const insight = `Frustração — Padrões de Reação à Frustração: ${pred}`;
    return {
      insight,
      detailedResults: `${insight}${dims ? ` | Dimensões(${dims})` : ''}`,
      hasPdi: true,
    };
  }

  if (normId === 'eneagrama' && rec.eneagramaResult) {
    const res = rec.eneagramaResult as any;
    const scoresStr = res.scores
      ? Object.entries(res.scores)
          .map(([k, v]) => `T${k}:${v}`)
          .join(', ')
      : '';
    const insight = `Eneagrama: Tipo ${res.wingCode || res.primaryType || rec.blendKey}`;
    return {
      insight,
      detailedResults: `${insight}${res.centre ? ` (Centro ${res.centre})` : ''}${
        scoresStr ? ` | Tipos(${scoresStr})` : ''
      }`,
      hasPdi: false,
    };
  }

  if (normId === 'origem_disc' && rec.origemDiscResult) {
    const res = rec.origemDiscResult as any;
    const insight = `ORIGEM DISC (DISC ${res.discSnapshot?.blendKey || rec.blendKey || ''})`;
    const summary = res.synthesisHeadline || res.dominantInfluenceSummary || '';
    return {
      insight,
      detailedResults: [insight, summary].filter(Boolean).join(' | '),
      hasPdi: false,
    };
  }

  if (rec.bonusResult && rec.bonusResult.instrumentId === 'inst:dons_espirituais:v1') {
    const b = rec.bonusResult;
    const dims = Array.isArray(b.dimensions)
      ? b.dimensions
          .map(
            (d) =>
              `${d.name}: ${d.rawScore}/15 (${String(d.percentage ?? 0).replace('.', ',')}%${
                d.bandLabel ? `, ${d.bandLabel}` : ''
              })`
          )
          .join(' | ')
      : '';
    const tieInfo = b.oejtsConsistencyNote ? ` | Empates: ${b.oejtsConsistencyNote}` : '';
    const insight = `Dons Espirituais (INDEPENDENTE — não cruzar com testes de personalidade): ${
      b.overallLabel || '20 dons avaliados individualmente (sem soma geral de espiritualidade)'
    }`;
    return {
      insight,
      detailedResults: `${insight}${tieInfo}${dims ? ` | Ranking completo(${dims})` : ''}`,
      hasPdi: false,
    };
  }

  if (rec.bonusResult) {
    const b = rec.bonusResult;
    const dims = Array.isArray(b.dimensions)
      ? b.dimensions
          .map(
            (d) =>
              `${d.name || d.shortName}:${Math.round(d.percentage ?? 0)}% (${d.rawScore}/${d.maxScore}${
                d.bandLabel ? `, ${d.bandLabel}` : ''
              })`
          )
          .join(', ')
      : '';
    const vias = Array.isArray(b.viaVirtues)
      ? b.viaVirtues
          .slice(0, 6)
          .map((v) => `${v.name || v.shortName}:${Math.round(v.meanPercentage ?? 0)}%`)
          .join(', ')
      : '';
    const overall =
      b.overallScore !== undefined || b.overallLabel
        ? `Geral: ${b.overallScore ?? ''} ${b.overallLabel ? `(${b.overallLabel})` : ''}`.trim()
        : '';
    const insight = `${b.instrumentCode || b.instrumentTitle}: ${
      b.oejtsType || b.overallLabel || rec.blendKey || 'concluído'
    }`;
    return {
      insight,
      detailedResults: [insight, overall, dims ? `Dimensões(${dims})` : '', vias ? `Virtudes(${vias})` : '']
        .filter(Boolean)
        .join(' | '),
      hasPdi: false,
    };
  }

  const fallback = rec.blendKey
    ? `${rec.blendKey}`
    : `${rec.testTitle || normId.toUpperCase()} concluído`;
  return {
    insight: fallback,
    detailedResults: fallback,
    hasPdi: false,
  };
}

export function buildIanContextSnapshot(
  currentUser: AuthUser,
  overrideCompanyId?: string
): IanContextSnapshot {
  const allTests = getStoredTests();
  const allCompanies = getStoredCompanies();
  const bonusVisible = isBonusAreaVisibleForUser(currentUser);

  const isCompanyManager = currentUser.role === 'empresa';
  const isAdmin = currentUser.role === 'admin';

  // Escopo de registros conforme permissão do usuário
  let scopedPersonalTests: CompletedTestRecord[] = [];
  if (isAdmin) {
    scopedPersonalTests = allTests;
  } else if (isCompanyManager) {
    const targetCompId = overrideCompanyId || currentUser.companyId;
    scopedPersonalTests = allTests.filter(
      (t) =>
        t.participantId === currentUser.id ||
        (currentUser.email && t.participantEmail === currentUser.email) ||
        (targetCompId && t.companyId === targetCompId)
    );
  } else {
    scopedPersonalTests = allTests.filter(
      (t) =>
        t.participantId === currentUser.id ||
        (currentUser.email && t.participantEmail === currentUser.email) ||
        t.participantName === currentUser.name
    );
  }

  const rawRecordsById: Record<string, CompletedTestRecord> = {};
  const completedRecords: IanCompletedRecordSummary[] = [];

  const sortedRecords = [...scopedPersonalTests].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  let latestDiscRecord: CompletedTestRecord | undefined;
  let latestIeRecord: CompletedTestRecord | undefined;
  let latestReacaoRecord: CompletedTestRecord | undefined;

  for (const rec of sortedRecords) {
    rawRecordsById[rec.id] = rec;
    const normId = resolveNormalizedTestId(rec);
    const def = getTestDefinition(normId);
    const { insight, detailedResults, hasPdi } = summarizeRecordInsight(rec, normId);

    const isOwnRecord =
      rec.participantId === currentUser.id ||
      (currentUser.email && rec.participantEmail === currentUser.email) ||
      rec.participantName === currentUser.name;

    if (normId === 'disc' && (!latestDiscRecord || isOwnRecord)) {
      if (!latestDiscRecord || isOwnRecord) {
        if (!latestDiscRecord) latestDiscRecord = rec;
        else if (isOwnRecord && latestDiscRecord.participantId !== currentUser.id) {
          latestDiscRecord = rec;
        }
      }
    }
    if (normId === 'ie' && !latestIeRecord) latestIeRecord = rec;
    if (normId === 'reacao' && !latestReacaoRecord) latestReacaoRecord = rec;

    completedRecords.push({
      recordId: rec.id,
      testId: normId,
      testName:
        def?.name ||
        rec.bonusResult?.instrumentTitle ||
        rec.testTitle ||
        normId.toUpperCase(),
      shortName:
        def?.shortName ||
        rec.bonusResult?.instrumentCode ||
        rec.testTitle ||
        normId.toUpperCase(),
      dimensionId: def?.dimensionId || (rec.bonusResult ? 'bonus' : 'comportamento'),
      dimensionName:
        def?.dimensionName || (rec.bonusResult ? 'Área Bônus' : 'Comportamento'),
      completedAt: rec.completedAt,
      participantName: rec.participantName,
      primaryStyle: rec.primaryStyle,
      blendKey: rec.blendKey,
      scores: rec.scores,
      keyInsight: insight,
      detailedResults,
      hasPdi,
    });
  }

  // Testes desbloqueados para o usuário atual
  const unlockedTestIds = AVAILABLE_TESTS.filter(
    (t) =>
      t.status === 'active' &&
      (isAdmin || isTestUnlockedForUser(currentUser, t.id))
  ).map((t) => t.id);

  // Progresso por dimensão (baseado nos testes próprios para pessoal, ou escopo ativo)
  const ownRecords = sortedRecords.filter((rec) =>
    isAdmin
      ? true
      : rec.participantId === currentUser.id ||
        (currentUser.email && rec.participantEmail === currentUser.email) ||
        rec.participantName === currentUser.name
  );
  const completedIdsSet = new Set(ownRecords.map(resolveNormalizedTestId));
  const unlockedSet = new Set(unlockedTestIds);

  const dimensionProgress: IanDimensionProgress[] = ALL_DIMENSIONS_ORDER.filter(
    (dim) => dim.id !== 'bonus' || bonusVisible || isAdmin
  ).map((dim) => {
    const dimTests = AVAILABLE_TESTS.filter(
      (t) => t.status === 'active' && t.dimensionId === dim.id
    );
    const doneIds = dimTests.filter((t) => completedIdsSet.has(t.id)).map((t) => t.id);
    const unlockedCount = dimTests.filter((t) => unlockedSet.has(t.id)).length;
    return {
      dimensionId: dim.id,
      dimensionName: dim.name,
      completedCount: doneIds.length,
      totalActiveCount: dimTests.length,
      unlockedCount,
      completedTestIds: doneIds,
    };
  });

  // Dados de gestão de pessoas (exclusivo Empresa e Admin)
  let teamSummary: IanContextSnapshot['teamSummary'] = undefined;
  if (isCompanyManager || isAdmin) {
    const comp =
      allCompanies.find((c) => c.id === (overrideCompanyId || currentUser.companyId)) ||
      allCompanies[0];
    const companyTestsAll =
      isAdmin && !overrideCompanyId
        ? allTests
        : comp
        ? allTests.filter((t) => t.companyId === comp.id)
        : [];
    const companyTests = companyTestsAll.filter((t) => t.audience !== 'candidato');
    const candidateTests = companyTestsAll.filter((t) => t.audience === 'candidato');

    const syntheticComp = comp || {
      id: overrideCompanyId || currentUser.companyId || 'empresa',
      name: currentUser.companyName || (isAdmin ? 'Visão Global COMET' : 'Minha Empresa'),
      accessCode: 'COMET',
      departmentList: [],
      createdAt: '',
    };

    const allInviteLinks = getInviteLinks();
    const analytics = computeCompanyAnalytics(companyTests, syntheticComp, allInviteLinks);
    const styleCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
    analytics.uniqueDiscMembers.forEach((m) => {
      if (m.primaryStyle) {
        styleCounts[m.primaryStyle] = (styleCounts[m.primaryStyle] || 0) + 1;
      }
    });

    const { bundleMap } = extractUniqueDiscMembersAndBundles(companyTests);
    const allBundles = Array.from(bundleMap.values());

    // Distribuição completa por área (sem corte, mesmo acima de 150 pessoas)
    const areaMap = new Map<
      string,
      { area: string; count: number; styles: Record<DiscStyle, number>; missingLead: string[]; missingLeadTotal: number }
    >();
    const memberNameById = new Map<string, string>();
    for (const b of allBundles) {
      memberNameById.set(b.discRecord.id, b.discRecord.participantName);
      memberNameById.set(b.collaboratorKey, b.discRecord.participantName);
      const areaName = (b.discRecord.department || '').trim() || 'Sem área definida';
      const entry = areaMap.get(areaName) || {
        area: areaName,
        count: 0,
        styles: { D: 0, I: 0, S: 0, C: 0 },
        missingLead: [],
        missingLeadTotal: 0,
      };
      entry.count += 1;
      if (b.discRecord.primaryStyle) {
        entry.styles[b.discRecord.primaryStyle] = (entry.styles[b.discRecord.primaryStyle] || 0) + 1;
      }
      const hasLid =
        Boolean(b.lideranca) ||
        b.completedTestTypes.some((t) =>
          ['competencia_lideranca', 'competencia-lideranca', 'lideranca'].includes(t.toLowerCase())
        );
      if (!hasLid) {
        entry.missingLeadTotal += 1;
        if (entry.missingLead.length < 8) {
          entry.missingLead.push(b.discRecord.participantName);
        }
      }
      areaMap.set(areaName, entry);
    }

    const areaDistribution = Array.from(areaMap.values())
      .sort((a, b) => b.count - a.count)
      .map((a) => ({ area: a.area, count: a.count, styles: a.styles }));

    const pendingByArea = Array.from(areaMap.values())
      .filter((a) => a.missingLeadTotal > 0)
      .sort((a, b) => b.missingLeadTotal - a.missingLeadTotal)
      .slice(0, 15)
      .map((a) => ({
        area: a.area,
        totalDisc: a.count,
        missingLeadershipTest: a.missingLeadTotal,
        missingLeadershipNames: a.missingLead,
      }));

    const members: IanTeamMemberSummary[] = allBundles
      .slice(0, 150)
      .map((b) => {
        const extraLayerSummaries: string[] = [];
        if (b.lideranca) {
          const macroSummary = b.lideranca.macroAreas
            .map((m) => `${m.shortLabel}:${m.percentage}%`)
            .join(', ');
          extraLayerSummaries.push(
            `Liderança (${b.lideranca.isComplete ? 'completo' : 'parcial'}): ${b.lideranca.profileTitle} · média ${b.lideranca.avgPct}%${
              macroSummary ? ` [${macroSummary}]` : ''
            }${
              b.lideranca.lowDimensions.length
                ? ` · atenção: ${b.lideranca.lowDimensions.slice(0, 2).join(', ')}`
                : ''
            }`
          );
        }
        if (b.tki) {
          extraLayerSummaries.push(
            `TKI: ${b.tki.dominantMode}${b.tki.secondaryMode ? ` / ${b.tki.secondaryMode}` : ''}`
          );
        }
        if (b.scarf) {
          extraLayerSummaries.push(`SCARF: ${b.scarf.top1} e ${b.scarf.top2}`);
        }
        if (b.ie) {
          extraLayerSummaries.push(`IE: ${b.ie.avgPct}% (${b.ie.band})`);
        }
        if (b.ders) {
          extraLayerSummaries.push(`DERS: ${b.ders.band} (${b.ders.dysregulationPct}%)`);
        }
        if (b.mapamental) {
          extraLayerSummaries.push(
            `Perfil Mental: ${b.mapamental.dominant}/${b.mapamental.secondary}`
          );
        }
        if (b.sabotadores) {
          extraLayerSummaries.push(
            `Sabotadores: ${b.sabotadores.top1Name} (${b.sabotadores.top1Score}%)`
          );
        }
        if (b.ancoras) {
          extraLayerSummaries.push(
            `Âncoras: ${b.ancoras.dominantLetter}${
              b.ancoras.hollandCode ? ` · Holland ${b.ancoras.hollandCode}` : ''
            }`
          );
        }
        if (b.apego) {
          extraLayerSummaries.push(`Apego: ${b.apego.styleName}`);
        }
        if (b.perma) {
          extraLayerSummaries.push(`PERMA: ${b.perma.overall.toFixed(1)}/10`);
        }

        // Resumos rápidos de outros testes profissionais concluídos pelo colaborador
        const bigFiveRec = b.allRecords.find((r) => r.testType === 'bigfive' && r.bigfiveResult?.results?.length);
        if (bigFiveRec?.bigfiveResult?.results?.length) {
          const bf = bigFiveRec.bigfiveResult.results
            .map((d) => `${d.domain}:${Math.round(d.percentage ?? 0)}%`)
            .join(' ');
          extraLayerSummaries.push(`BIG SIX: ${bf}`);
        }
        const peapRec = b.allRecords.find((r) => r.testType === 'peap' && r.peapResult);
        if (peapRec) {
          extraLayerSummaries.push(`PEAP: concluído`);
        }
        const reacaoRec = b.allRecords.find((r) => r.testType === 'reacao' && r.reacaoResult);
        if (reacaoRec) {
          extraLayerSummaries.push(`Frustração: concluído`);
        }
        const mindsetRec = b.allRecords.find((r) => (r.testType === 'mindset_top' || r.testType === 'mindset') && r.mindsetTopResult);
        if (mindsetRec) {
          extraLayerSummaries.push(`Mindset: concluído`);
        }
        const triadeRec = b.allRecords.find((r) => r.testType === 'triade' && r.triadeResult);
        if (triadeRec) {
          extraLayerSummaries.push(`SD3 Tríade: concluído`);
        }
        const rodasRec = b.allRecords.find((r) => r.testType === 'roda_vida_competencias' && r.rodaVidaCompetenciasResult);
        if (rodasRec?.rodaVidaCompetenciasResult) {
          extraLayerSummaries.push(
            `Rodas (Competências): média ${rodasRec.rodaVidaCompetenciasResult.competenceAverage.toFixed(1)}/10`
          );
        }

        return {
          collaboratorKey: b.collaboratorKey,
          name: b.discRecord.participantName,
          email: b.discRecord.participantEmail,
          department: b.discRecord.department,
          role: b.discRecord.participantRole,
          primaryStyle: b.discRecord.primaryStyle,
          blendKey: b.discRecord.blendKey,
          discRecordId: b.discRecord.id,
          scores: b.discRecord.scores,
          completedTestTypes: b.completedTestTypes,
          extraLayerSummaries: extraLayerSummaries.length > 0 ? extraLayerSummaries : undefined,
        };
      });

    // Squads/Times salvos no gráfico de Inter-relações
    const normalizeSquadKey = (raw: string) =>
      `comet_squads_v1:${String(raw || 'global')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_')
        .slice(0, 64) || 'global'}`;
    let savedSquads: NonNullable<IanContextSnapshot['teamSummary']>['savedSquads'] = undefined;
    try {
      const rawSquads =
        memoryStore.getItem(normalizeSquadKey(syntheticComp.id)) ||
        memoryStore.getItem(normalizeSquadKey(syntheticComp.name));
      if (rawSquads) {
        const parsed = JSON.parse(rawSquads);
        if (Array.isArray(parsed?.squads)) {
          savedSquads = parsed.squads
            .filter((s: any) => s && typeof s.name === 'string')
            .map((s: any) => {
              const ids: string[] = Array.isArray(s.memberIds) ? s.memberIds : [];
              const leaderName = s.leaderId ? memberNameById.get(s.leaderId) : undefined;
              return {
                id: String(s.id || s.name),
                name: String(s.name),
                objective: typeof s.objective === 'string' && s.objective.trim() ? s.objective.trim() : undefined,
                deadline: typeof s.deadline === 'string' && s.deadline.trim() ? s.deadline.trim() : undefined,
                leaderId: typeof s.leaderId === 'string' ? s.leaderId : null,
                leaderName,
                memberNames: ids.map((id) => memberNameById.get(id) || id).slice(0, 30),
                memberCount: ids.length,
                targetArea: s.targetArea || null,
              };
            })
            .filter((s: any) => s.memberCount > 0 || s.objective || s.leaderName);
        }
      }
    } catch {
      // ignore malformed cache
    }

    // Candidatos (separados dos colaboradores)
    const sortedCandidates = [...candidateTests].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    const candidatesSummary: NonNullable<IanContextSnapshot['teamSummary']>['candidatesSummary'] =
      sortedCandidates.length > 0
        ? {
            totalCandidates: sortedCandidates.length,
            candidates: sortedCandidates.slice(0, 25).map((c) => ({
              id: c.id,
              name: c.participantName,
              jobTitle: c.jobTitle || c.participantRole,
              primaryStyle: c.primaryStyle,
              blendKey: c.blendKey,
              scores: c.scores,
              completedAt: c.completedAt,
            })),
          }
        : undefined;

    // Links de convite ativos da empresa
    const activeInviteLinks = allInviteLinks
      .filter((l) => l.active && l.companyId === syntheticComp.id)
      .slice(0, 20)
      .map((l) => ({
        id: l.id,
        label: l.label,
        department: l.department,
        audience: (l.audience === 'candidato' ? 'candidato' : 'colaborador') as 'colaborador' | 'candidato',
        jobTitle: l.jobTitle,
        testIds: l.testIds || [],
        usedCount: l.usedCount || 0,
        maxUses: l.maxUses ?? null,
      }));

    teamSummary = {
      companyId: syntheticComp.id,
      companyName: syntheticComp.name,
      departmentList: Array.from(
        new Set(
          [
            ...(syntheticComp.departmentList || []),
            ...areaDistribution.map((a) => a.area).filter((a) => a !== 'Sem área definida'),
          ].filter(Boolean)
        )
      ),
      totalUniqueCollaborators: analytics.totalUniqueCollaborators,
      uniqueDiscCount: analytics.uniqueDiscMembers.length,
      totalCompanyTests: companyTests.length,
      styleCounts,
      areaDistribution,
      savedSquads: savedSquads && savedSquads.length > 0 ? savedSquads : undefined,
      candidatesSummary,
      activeInviteLinks: activeInviteLinks.length > 0 ? activeInviteLinks : undefined,
      pendingByArea: pendingByArea.length > 0 ? pendingByArea : undefined,
      truncatedMembers: allBundles.length > 150 ? true : undefined,
      members,
    };
  }

  // Resumo real do PDI Unificado (espelha os IDs e status salvos em comet_unified_pdi_v1:<userId>)
  let unifiedPdiSummary: IanContextSnapshot['unifiedPdiSummary'] = undefined;
  try {
    const pdiSafeKey = `comet_unified_pdi_v1:${String(currentUser.id || 'anon')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .slice(0, 64) || 'anon'}`;
    const rawCheckins = memoryStore.getItem(pdiSafeKey);
    const savedCheckins: Record<string, { status?: string; targetDate?: string }> = rawCheckins
      ? JSON.parse(rawCheckins) || {}
      : {};
    const pdiItems: NonNullable<IanContextSnapshot['unifiedPdiSummary']>['items'] = [];

    const ownIeRec = ownRecords.find((r) => r.testType === 'ie' && Array.isArray(r.ieResult?.pdiItems));
    if (ownIeRec?.ieResult?.pdiItems) {
      ownIeRec.ieResult.pdiItems.forEach((item: any, idx: number) => {
        if (!item?.acaoPratica && !item?.comportamento) return;
        const id = `ie:${item.id || idx}`;
        const saved = savedCheckins[id];
        const status =
          saved?.status === 'concluido' || saved?.status === 'em_andamento' || saved?.status === 'pendente'
            ? saved.status
            : item.concluido
            ? 'concluido'
            : 'pendente';
        pdiItems.push({
          id,
          source: 'IE',
          title: item.dimensionName || item.comportamento || 'Inteligência Emocional',
          action: String(item.acaoPratica || item.objetivo || item.comportamento).slice(0, 160),
          status,
          targetDate: saved?.targetDate,
        });
      });
    }

    const ownRodaRec = ownRecords.find(
      (r) =>
        (r.testType === 'roda_vida_competencias' || r.testType === 'roda-vida-competencias') &&
        r.rodaVidaCompetenciasResult
    );
    if (ownRodaRec?.rodaVidaCompetenciasResult) {
      (ownRodaRec.rodaVidaCompetenciasResult.wheelPdiPriorities || []).slice(0, 4).forEach((p, idx) => {
        const id = `roda:${p.areaKey || idx}`;
        const saved = savedCheckins[id];
        const status =
          saved?.status === 'concluido' || saved?.status === 'em_andamento' || saved?.status === 'pendente'
            ? saved.status
            : 'pendente';
        pdiItems.push({
          id,
          source: 'Roda da Vida',
          title: p.areaLabel || p.title,
          action: String(p.actionPlan || p.why || '').slice(0, 160),
          status,
          targetDate: saved?.targetDate,
        });
      });
      (ownRodaRec.rodaVidaCompetenciasResult.competenceActionPlan || []).slice(0, 4).forEach((c, idx) => {
        const id = `comp:${c.competenceId ?? idx}`;
        const saved = savedCheckins[id];
        const status =
          saved?.status === 'concluido' || saved?.status === 'em_andamento' || saved?.status === 'pendente'
            ? saved.status
            : 'pendente';
        pdiItems.push({
          id,
          source: 'Competências',
          title: c.name,
          action: String(c.action || c.objective || '').slice(0, 160),
          status,
          targetDate: saved?.targetDate,
        });
      });
    }

    const ownLidRec = ownRecords.find(
      (r) =>
        (r.testType === 'competencia_lideranca' ||
          r.testType === 'competencia-lideranca' ||
          r.testType === 'lideranca') &&
        Array.isArray(r.liderancaResult?.macroAreas)
    );
    if (ownLidRec?.liderancaResult?.macroAreas) {
      [...ownLidRec.liderancaResult.macroAreas]
        .filter((m) => typeof m.percentage === 'number' && m.percentage > 0 && m.percentage < 85)
        .sort((a, b) => a.percentage - b.percentage)
        .slice(0, 2)
        .forEach((m) => {
          const id = `lid:${m.key}`;
          const saved = savedCheckins[id];
          const status =
            saved?.status === 'concluido' || saved?.status === 'em_andamento' || saved?.status === 'pendente'
              ? saved.status
              : 'pendente';
          pdiItems.push({
            id,
            source: 'Liderança',
            title: m.shortLabel || m.label,
            action: `Evoluir "${m.label}" (atualmente em ${Math.round(m.percentage)}%).`,
            status,
            targetDate: saved?.targetDate,
          });
        });
    }

    const ownDiscRec = ownRecords.find((r) => r.testType === 'disc' && r.primaryStyle);
    if (ownDiscRec && pdiItems.length === 0) {
      const id = `disc:pdi:${ownDiscRec.id}`;
      const saved = savedCheckins[id];
      const status =
        saved?.status === 'concluido' || saved?.status === 'em_andamento' || saved?.status === 'pendente'
          ? saved.status
          : 'pendente';
      pdiItems.push({
        id,
        source: 'DISC',
        title: `Plano DISC (${ownDiscRec.primaryStyle})`,
        action: 'Revise seus pontos de atenção e registre metas práticas no relatório DISC.',
        status,
        targetDate: saved?.targetDate,
      });
    }

    if (pdiItems.length > 0) {
      unifiedPdiSummary = {
        totalActions: pdiItems.length,
        doneCount: pdiItems.filter((i) => i.status === 'concluido').length,
        inProgressCount: pdiItems.filter((i) => i.status === 'em_andamento').length,
        pendingCount: pdiItems.filter((i) => i.status === 'pendente').length,
        items: pdiItems.slice(0, 20),
      };
    }
  } catch {
    // ignore malformed PDI cache
  }

  // Comparações de reteste (Antes × Depois) para testes próprios feitos 2+ vezes
  const retestDeltas: NonNullable<IanContextSnapshot['retestDeltas']> = [];
  const groupedOwn = new Map<string, CompletedTestRecord[]>();
  for (const rec of ownRecords) {
    const norm = resolveNormalizedTestId(rec);
    const list = groupedOwn.get(norm) || [];
    list.push(rec);
    groupedOwn.set(norm, list);
  }
  const fmtDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('pt-BR');
    } catch {
      return iso.slice(0, 10);
    }
  };
  for (const [normId, recs] of groupedOwn.entries()) {
    if (recs.length < 2) continue;
    const latest = recs[0];
    const prev = recs[recs.length - 1];
    const def = getTestDefinition(normId);
    let summary = '';
    if (normId === 'disc' && latest.scores && prev.scores) {
      const dDelta = Math.round(latest.scores.D - prev.scores.D);
      const iDelta = Math.round(latest.scores.I - prev.scores.I);
      const sDelta = Math.round(latest.scores.S - prev.scores.S);
      const cDelta = Math.round(latest.scores.C - prev.scores.C);
      const s = (n: number) => (n > 0 ? `+${n}` : `${n}`);
      summary = `D ${s(dDelta)} (${Math.round(prev.scores.D)}→${Math.round(latest.scores.D)}), I ${s(iDelta)} (${Math.round(prev.scores.I)}→${Math.round(latest.scores.I)}), S ${s(sDelta)} (${Math.round(prev.scores.S)}→${Math.round(latest.scores.S)}), C ${s(cDelta)} (${Math.round(prev.scores.C)}→${Math.round(latest.scores.C)})`;
    } else if (normId === 'ie' && latest.ieResult?.scores && prev.ieResult?.scores) {
      const avgOf = (obj: Record<string, any>) => {
        const vals = Object.values(obj)
          .map((v) => Number(typeof v === 'object' ? v?.percentage ?? v?.score ?? v?.average : v))
          .filter((n) => Number.isFinite(n));
        return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
      };
      const lPct = avgOf(latest.ieResult.scores);
      const pPct = avgOf(prev.ieResult.scores);
      if (lPct !== null && pPct !== null) {
        const diff = lPct - pPct;
        summary = `Média IE: ${pPct}% → ${lPct}% (${diff >= 0 ? '+' : ''}${diff} p.p.)`;
      } else {
        summary = `${recs.length} aplicações registradas entre ${fmtDate(prev.completedAt)} e ${fmtDate(latest.completedAt)}.`;
      }
    } else if (normId === 'competencia_lideranca' && latest.liderancaResult && prev.liderancaResult) {
      const lArr = latest.liderancaResult.macroAreas || [];
      const pArr = prev.liderancaResult.macroAreas || [];
      const lPct = Math.round(lArr.reduce((s: number, m: any) => s + (m.percentage || 0), 0) / Math.max(1, lArr.length));
      const pPct = Math.round(pArr.reduce((s: number, m: any) => s + (m.percentage || 0), 0) / Math.max(1, pArr.length));
      const diff = lPct - pPct;
      summary = `Média Liderança: ${pPct}% → ${lPct}% (${diff >= 0 ? '+' : ''}${diff} p.p.)`;
    } else if (normId === 'perma' && latest.permaResult?.scores && prev.permaResult?.scores) {
      const lVal = Number(latest.permaResult.scores.overall);
      const pVal = Number(prev.permaResult.scores.overall);
      if (Number.isFinite(lVal) && Number.isFinite(pVal)) {
        const diff = lVal - pVal;
        summary = `PERMA geral: ${pVal.toFixed(1)} → ${lVal.toFixed(1)} (${diff >= 0 ? '+' : ''}${diff.toFixed(1)})`;
      } else {
        summary = `${recs.length} aplicações registradas entre ${fmtDate(prev.completedAt)} e ${fmtDate(latest.completedAt)}.`;
      }
    } else if (normId === 'ders' && latest.dersResult && prev.dersResult) {
      const lTot = Number((latest.dersResult as any).totalScore36);
      const pTot = Number((prev.dersResult as any).totalScore36);
      if (Number.isFinite(lTot) && Number.isFinite(pTot)) {
        const diff = lTot - pTot;
        summary = `DERS-36 Total: ${pTot}/180 → ${lTot}/180 (${diff >= 0 ? '+' : ''}${diff} pts; menor = melhor regulação)`;
      } else {
        summary = `${recs.length} aplicações registradas entre ${fmtDate(prev.completedAt)} e ${fmtDate(latest.completedAt)}.`;
      }
    } else {
      summary = `${recs.length} aplicações registradas entre ${fmtDate(prev.completedAt)} e ${fmtDate(latest.completedAt)}.`;
    }
    retestDeltas.push({
      testId: normId,
      testName: def?.shortName || normId.toUpperCase(),
      previousDate: fmtDate(prev.completedAt),
      latestDate: fmtDate(latest.completedAt),
      summary,
    });
  }

  const intStore = loadIntegratedPdiStore(currentUser.id);
  const integratedPdiSummary = intStore.activeCycle
    ? {
        cycleTitle: intStore.activeCycle.cycleTitle,
        cycleGoal: intStore.activeCycle.cycleGoal,
        durationDays: intStore.activeCycle.durationDays,
        weeklyHours: intStore.activeCycle.weeklyHours,
        doneCount: intStore.activeCycle.actions.filter((a) => a.status === 'concluido').length,
        totalCount: intStore.activeCycle.actions.length,
        executiveDiagnosis: intStore.activeCycle.executiveDiagnosis,
        feedingTestLabels: intStore.activeCycle.feedingTestLabels,
        actions: intStore.activeCycle.actions.slice(0, 10).map((a) => ({
          id: a.id,
          title: a.title,
          action: a.action,
          weeklyHabit: a.weeklyHabit,
          sourceLabels: a.sourceLabels,
          status: a.status,
          privacy: a.privacy,
          targetDate: a.targetDate,
        })),
      }
    : undefined;

  const hasAnyPdi = Boolean(
    latestDiscRecord || latestIeRecord || latestReacaoRecord || unifiedPdiSummary || integratedPdiSummary
  );
  let pdiSourceSummary: string | undefined;
  if (integratedPdiSummary) {
    pdiSourceSummary = `PDI Integrado (${integratedPdiSummary.cycleTitle}): ${integratedPdiSummary.doneCount}/${integratedPdiSummary.totalCount} concluída(s). Foco: ${integratedPdiSummary.cycleGoal}.`;
  } else if (unifiedPdiSummary) {
    pdiSourceSummary = `PDI Unificado: ${unifiedPdiSummary.doneCount} concluída(s), ${unifiedPdiSummary.inProgressCount} em andamento, ${unifiedPdiSummary.pendingCount} pendente(s) (${unifiedPdiSummary.totalActions} ações).`;
  } else if (latestDiscRecord) {
    pdiSourceSummary = `PDI Comportamental DISC disponível para ${latestDiscRecord.participantName} (Perfil ${latestDiscRecord.primaryStyle}${
      latestDiscRecord.blendKey ? ` · ${latestDiscRecord.blendKey}` : ''
    }).`;
  } else if (latestIeRecord) {
    pdiSourceSummary = `PDI de IE — Inteligência Emocional disponível (${latestIeRecord.ieResult?.pdiItems?.length || 0} ações).`;
  } else if (latestReacaoRecord) {
    pdiSourceSummary = `PDI de Frustração — Padrões de Reação à Frustração disponível.`;
  }

  // Contexto real de oportunidades comerciais (testes avulsos, pacotes e planos)
  const missingDimensionNames = dimensionProgress
    .filter((d) => d.dimensionId !== 'bonus' && d.completedCount === 0 && d.unlockedCount === 0)
    .map((d) => d.dimensionName);

  const activeLeadPackages = getLeadPackages()
    .filter((p) => p.active)
    .map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      priceLabel: p.priceLabel,
      contentSummary: p.contentSummary,
      selectionRule: p.selectionRule,
      includesBonusTests: p.includesBonusTests,
      testIds: p.testIds,
    }));

  const lockedCoreTests = CORE_TESTS.filter(
    (t) => t.status === 'active' && !unlockedSet.has(t.id)
  );
  const standaloneSuggestions = lockedCoreTests.slice(0, 6).map((t) => ({
    id: t.id,
    shortName: t.shortName,
    dimensionId: t.dimensionId,
    dimensionName: t.dimensionName,
    price: getEffectiveStandalonePrice(t.id),
  }));

  let companyOfferSummary: NonNullable<IanContextSnapshot['offerContext']>['companyOfferSummary'];
  if (isCompanyManager) {
    const targetCompId = overrideCompanyId || currentUser.companyId || `empresa_${currentUser.id}`;
    const ledger = getCompanyQuotaLedger(targetCompId);
    const unlimitedCount = ledger.unlimitedTests?.length || 0;
    const allocatedRemaining = Object.entries(ledger.allocated || {}).reduce<number>(
      (sum, [tid, total]) => {
        if (ledger.unlimitedTests?.includes(tid)) return sum;
        const used = ledger.used?.[tid] || 0;
        return sum + Math.max(0, (Number(total) || 0) - used);
      },
      0
    );
    const totalRemainingCredits = unlimitedCount > 0 ? Math.max(allocatedRemaining, 999) : allocatedRemaining;
    companyOfferSummary = {
      activePlanName: ledger.activePlanName,
      totalRemainingCredits,
      activePlans: getCompanyPlans()
        .filter((p) => p.active)
        .map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          billingCycle: p.billingCycle || 'anual',
          allowedTestCount: p.allowedTestCount,
          monthlyPeopleLimit: p.monthlyPeopleLimit,
          contentSummary: p.contentSummary,
        })),
    };
  }

  const offerContext: IanContextSnapshot['offerContext'] = {
    unlockedCount: unlockedTestIds.filter((id) =>
      CORE_TESTS.some((ct) => ct.id === id)
    ).length,
    totalCoreTests: CORE_TESTS.length,
    missingDimensionNames,
    activePackages: activeLeadPackages,
    standaloneSuggestions,
    companyOfferSummary,
  };

  return {
    user: {
      id: currentUser.id,
      name: currentUser.name,
      role: currentUser.role,
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
    },
    permissions: {
      canViewPersonalResults: true,
      canManageTeam: isCompanyManager || isAdmin,
      canAccessAdmin: isAdmin,
      bonusAreaVisible: bonusVisible || isAdmin,
    },
    completedRecords,
    rawRecordsById,
    latestDiscRecord,
    latestIeRecord,
    latestReacaoRecord,
    dimensionProgress,
    unlockedTestIds,
    hasAnyPdi,
    pdiSourceSummary,
    unifiedPdiSummary,
    integratedPdiSummary,
    retestDeltas: retestDeltas.length > 0 ? retestDeltas : undefined,
    teamSummary,
    offerContext,
  };
}

export function serializeSnapshotForApi(
  snapshot: IanContextSnapshot,
  options?: {
    navigationContext?: IanNavigationContext;
    memoryNotes?: IanMemoryNote[];
  }
) {
  const nav = options?.navigationContext;
  const activeReport =
    nav?.isViewingReport || nav?.activeRecordId || nav?.activeReportTitle
      ? (() => {
          const matched =
            (nav.activeRecordId
              ? snapshot.completedRecords.find((r) => r.recordId === nav.activeRecordId)
              : undefined) ||
            (nav.testId
              ? snapshot.completedRecords.find(
                  (r) => r.testId.toLowerCase() === nav.testId!.toLowerCase()
                )
              : undefined);
          return {
            recordId: matched?.recordId || nav.activeRecordId,
            testId: matched?.testId || nav.testId,
            reportTitle: nav.activeReportTitle || matched?.testName,
            sectionId: nav.activeReportSectionId,
            sectionTitle: nav.activeReportSectionTitle,
            openedFromReportCenter: Boolean(nav.openedFromReportCenter),
            summary: matched
              ? `${matched.testName} (${matched.dimensionName}) · ${matched.keyInsight}`
              : undefined,
            detailedResults: matched?.detailedResults,
          };
        })()
      : undefined;

  const completedTestIdsSet = new Set(
    snapshot.completedRecords.map((r) => r.testId.toLowerCase())
  );
  const unlockedSet = new Set(snapshot.unlockedTestIds.map((id) => id.toLowerCase()));
  const pendingTests = CORE_TESTS.filter(
    (t) => t.status === 'active' && !completedTestIdsSet.has(t.id.toLowerCase())
  ).map((t) => ({
    id: t.id,
    shortName: t.shortName,
    name: t.name,
    dimensionName: t.dimensionName,
    unlocked: unlockedSet.has(t.id.toLowerCase()),
  }));

  const safeMemoryNotes = (options?.memoryNotes || []).slice(0, 30).map((n) => ({
    category: n.category,
    content: n.content.slice(0, 280),
    updatedAt: n.updatedAt,
  }));

  return {
    user: snapshot.user,
    permissions: snapshot.permissions,
    navigationContext: nav
      ? {
          area: nav.area,
          pageLabel: nav.pageLabel,
          testId: nav.testId,
          phaseTitle: nav.phaseTitle,
          offersTab: nav.offersTab,
          isRunningTest: Boolean(nav.isRunningTest),
          isViewingReport: Boolean(nav.isViewingReport),
          justCompletedTestId: nav.justCompletedTestId,
          openedFromReportCenter: Boolean(nav.openedFromReportCenter),
        }
      : undefined,
    activeReport,
    memoryNotes: safeMemoryNotes,
    pendingTests,
    completedRecords: snapshot.completedRecords,
    dimensionProgress: snapshot.dimensionProgress,
    unlockedTestIds: snapshot.unlockedTestIds,
    hasAnyPdi: snapshot.hasAnyPdi,
    pdiSourceSummary: snapshot.pdiSourceSummary,
    unifiedPdiSummary: snapshot.unifiedPdiSummary,
    integratedPdiSummary: snapshot.integratedPdiSummary,
    retestDeltas: snapshot.retestDeltas,
    latestDiscRecordId: snapshot.latestDiscRecord?.id,
    latestIeRecordId: snapshot.latestIeRecord?.id,
    teamSummary: snapshot.teamSummary
      ? {
          ...snapshot.teamSummary,
          members: snapshot.teamSummary.members.slice(0, 150),
        }
      : undefined,
    offerContext: snapshot.offerContext,
  };
}
