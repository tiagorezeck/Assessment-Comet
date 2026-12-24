import { Scores, DiscStyle } from '../types/disc';
import { PROFILES_CATALOG } from '../data/discProfilesData';
import { classifyDiscBand, DISC_BAND_LIMITS, DISC_LOW_POLE_LABEL } from './discScale';

const FACTOR_NAME: Record<DiscStyle, string> = {
  D: 'Dominância',
  I: 'Influência',
  S: 'Estabilidade',
  C: 'Conformidade',
};

const FACTOR_BEHAVIOR: Record<DiscStyle, { high: string; low: string }> = {
  D: {
    high: 'age com iniciativa rápida, firmeza para decidir e foco direto em resultados e superação de metas',
    low: 'prioriza decisões ponderadas e cooperação sem impor ritmo brusco nem buscar confronto direto',
  },
  I: {
    high: 'busca conexões, dialoga com entusiasmo, persuade pelo carisma e movimenta pessoas ao redor',
    low: 'mantém comunicação mais reservada e objetiva, sem depender de exposição social constante',
  },
  S: {
    high: 'valoriza harmonia, escuta com paciência, mantém constância na rotina e dá suporte estável ao grupo',
    low: 'atua com agilidade em cenários dinâmicos e mudanças rápidas, sem se prender a rotinas lentas',
  },
  C: {
    high: 'analisa fatos com cuidado, preza por regras claras, qualidade técnica e precisão antes de agir',
    low: 'decide com flexibilidade prática e autonomia frente a regras, sem travar em minúcias',
  },
};

export function buildDiscPlainSummary(scores: Scores, profileCode: string): string {
  const ordered = (['D', 'I', 'S', 'C'] as DiscStyle[])
    .map((key) => {
      const val = Math.round(scores[key] ?? 50);
      const band = classifyDiscBand(val);
      return {
        key,
        score: val,
        label: FACTOR_NAME[key],
        level: band.label.toLowerCase(),
        band,
      };
    })
    .sort((a, b) => b.score - a.score);

  const primary = ordered[0];
  const secondary = ordered[1];
  const lowest = ordered[ordered.length - 1];
  const catalog = PROFILES_CATALOG[profileCode] || PROFILES_CATALOG[primary.key];
  const title = catalog?.title ? ` (${catalog.title})` : '';

  if (profileCode === 'DISC') {
    const scoreLine = (['D', 'I', 'S', 'C'] as DiscStyle[])
      .map((k) => `${k} ${Math.round(scores[k] ?? 50)}%`)
      .join(', ');
    return `Seu resultado no DISC é DISC${title}, com os quatro fatores muito próximos da linha de energia (${scoreLine}). Isso significa um perfil equilibrado: você consegue acessar os pontos fortes de Dominância, Influência, Estabilidade e Conformidade conforme o ambiente exige, mas também pode experimentar os pontos de atenção e desgastes de todos os quatro estilos se não escolher conscientemente qual postura usar.`;
  }

  const secondaryPhrase =
    secondary.score >= DISC_BAND_LIMITS.ALTO_MIN
      ? `e ${secondary.level} em ${secondary.label} (${secondary.score}%)`
      : secondary.score > 50
      ? `e ${secondary.label} acima da linha de energia (${secondary.score}% — ${secondary.level})`
      : secondary.score >= DISC_BAND_LIMITS.NEUTRO_MIN
      ? `com ${secondary.label} na zona neutra (${secondary.score}%)`
      : `com ${secondary.label} abaixo da linha de energia (${secondary.score}%)`;

  const combineBehavior =
    secondary.score > 50 && profileCode.length === 2
      ? `Na prática, você ${FACTOR_BEHAVIOR[primary.key].high}; somado a isso, ${FACTOR_BEHAVIOR[secondary.key].high}.`
      : `Na prática, seu comportamento principal mostra alguém que ${FACTOR_BEHAVIOR[primary.key].high}.`;

  const lowestNote =
    lowest.score <= DISC_BAND_LIMITS.BAIXO_MAX
      ? `Abaixo da linha 50, ${lowest.label} (${lowest.score}% — ${lowest.level}) expressa o pólo oposto: ${DISC_LOW_POLE_LABEL[lowest.key].toLowerCase()}. Ou seja, você ${FACTOR_BEHAVIOR[lowest.key].low}.`
      : `Todos os quatro fatores ficaram próximos ou acima da linha central de energia (menor escore em ${lowest.label}: ${lowest.score}%), indicando amplitude equilibrada entre os estilos.`;

  return `Seu resultado no DISC é ${profileCode}${title}, com nível ${primary.level} em ${primary.label} (${primary.score}%) ${secondaryPhrase}. ${combineBehavior} ${lowestNote}`;
}
