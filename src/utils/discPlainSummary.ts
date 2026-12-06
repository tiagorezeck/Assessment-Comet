import { Scores, DiscStyle } from '../types/disc';
import { PROFILES_CATALOG } from '../data/discProfilesData';

const FACTOR_NAME: Record<DiscStyle, string> = {
  D: 'Dominância',
  I: 'Influência',
  S: 'Estabilidade',
  C: 'Conformidade',
};

const FACTOR_BEHAVIOR: Record<DiscStyle, { high: string; low: string }> = {
  D: {
    high: 'age com iniciativa rápida, firmeza para decidir e foco direto em resultados e superação de metas',
    low: 'prefere decisões ponderadas sem impor ritmo brusco nem buscar confronto direto',
  },
  I: {
    high: 'busca conexões, dialoga com entusiasmo, persuade pelo carisma e movimenta pessoas ao redor',
    low: 'mantém comunicação mais reservada e objetiva, sem depender de exposição social constante',
  },
  S: {
    high: 'valoriza harmonia, escuta com paciência, mantém constância na rotina e dá suporte estável ao grupo',
    low: 'lida bem com mudanças rápidas e ambientes dinâmicos sem se prender a rotinas lentas',
  },
  C: {
    high: 'analisa fatos com cuidado, preza por regras claras, qualidade técnica e precisão antes de agir',
    low: 'decide com mais agilidade e flexibilidade prática, sem travar em excesso de regras ou minúcias',
  },
};

function classifyDiscIntensity(score: number): string {
  if (score >= 70) return 'alto';
  if (score >= 50) return 'médio';
  return 'baixo';
}

export function buildDiscPlainSummary(scores: Scores, profileCode: string): string {
  const ordered = (['D', 'I', 'S', 'C'] as DiscStyle[])
    .map((key) => ({
      key,
      score: Math.round(scores[key] ?? 50),
      label: FACTOR_NAME[key],
      level: classifyDiscIntensity(scores[key] ?? 50),
    }))
    .sort((a, b) => b.score - a.score);

  const primary = ordered[0];
  const secondary = ordered[1];
  const lowest = ordered[ordered.length - 1];
  const catalog = PROFILES_CATALOG[profileCode] || PROFILES_CATALOG[primary.key];
  const title = catalog?.title ? ` (${catalog.title})` : '';

  const gap12 = primary.score - secondary.score;
  const secondaryPhrase =
    secondary.score >= 50
      ? `e ${secondary.level} em ${secondary.label} (${secondary.score}%)`
      : `com apoio moderado de ${secondary.label} (${secondary.score}%)`;

  const combineBehavior =
    secondary.score >= 50 && gap12 <= 25
      ? `Na prática, você ${FACTOR_BEHAVIOR[primary.key].high}; ao mesmo tempo, ${FACTOR_BEHAVIOR[secondary.key].high}.`
      : `Na prática, seu comportamento principal mostra alguém que ${FACTOR_BEHAVIOR[primary.key].high}.`;

  const lowestNote =
    lowest.score < 50
      ? `Como ${lowest.label} aparece em nível mais baixo (${lowest.score}%), você ${FACTOR_BEHAVIOR[lowest.key].low}, valendo acionar esse lado de propósito quando a situação pedir mais equilíbrio.`
      : `Seus quatro fatores estão relativamente ativos (menor nota em ${lowest.label}: ${lowest.score}%), dando boa versatilidade para alternar firmeza, diálogo, constância e cuidado técnico conforme o contexto.`;

  return `Seu resultado no DISC é ${profileCode}${title}, com nível ${primary.level} em ${primary.label} (${primary.score}%) ${secondaryPhrase}. ${combineBehavior} ${lowestNote}`;
}
