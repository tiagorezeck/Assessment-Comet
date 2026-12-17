import { BigFiveResult, DomainKey, FacetResult } from '../types/bigfive';
import { DOMAINS_META } from '../data/bigfiveData';

export interface RankedFacetItem {
  domain: DomainKey;
  domainTitle: string;
  domainColor: string;
  facetNumber: number;
  title: string;
  percentage: number;
  score: number;
  maxScore: number;
  scoreText: 'low' | 'neutral' | 'high';
  text?: string;
}

export interface BigSixMetatrait {
  id: 'stability' | 'plasticity' | 'integrity';
  title: string;
  scientificOrigin: string;
  formulaLabel: string;
  percentage: number;
  color: string;
  levelLabel: string;
  explanation: string;
}

export function getAllFacetsRanked(results: BigFiveResult): RankedFacetItem[] {
  const list: RankedFacetItem[] = [];
  results.results.forEach((domain) => {
    const meta = DOMAINS_META[domain.domain];
    domain.facets.forEach((f: FacetResult) => {
      list.push({
        domain: domain.domain,
        domainTitle: domain.title,
        domainColor: meta.color,
        facetNumber: f.facet,
        title: f.title,
        percentage: f.percentage,
        score: f.score,
        maxScore: f.maxScore,
        scoreText: f.scoreText,
        text: f.text,
      });
    });
  });

  return list.sort((a, b) => b.percentage - a.percentage || a.title.localeCompare(b.title));
}

export function computeBigSixMetatraits(results: BigFiveResult): BigSixMetatrait[] {
  const byDomain = new Map<DomainKey, number>();
  results.results.forEach((d) => byDomain.set(d.domain, d.percentage));

  const o = byDomain.get('O') ?? 50;
  const c = byDomain.get('C') ?? 50;
  const e = byDomain.get('E') ?? 50;
  const a = byDomain.get('A') ?? 50;
  const n = byDomain.get('N') ?? 50;
  const hasH = byDomain.has('H');
  const h = byDomain.get('H') ?? 50;

  const stabilityPct = Math.round((c + a + (100 - n)) / 3);
  const plasticityPct = Math.round((o + e) / 2);

  const tier = (v: number) =>
    v >= 65 ? 'Elevado' : v >= 45 ? 'Intermediário' : 'Discreto';

  const metatraits: BigSixMetatrait[] = [
    {
      id: 'stability',
      title: 'Fator Alfa · Estabilidade Emocional & Social',
      scientificOrigin: 'Digman (1997) / DeYoung (2006)',
      formulaLabel: 'Conscienciosidade + Amabilidade + Baixo Neuroticismo',
      percentage: stabilityPct,
      color: '#059669',
      levelLabel: tier(stabilityPct),
      explanation:
        stabilityPct >= 65
          ? 'Indica alta capacidade de manter serenidade sob pressão, cumprir combinados com disciplina e preservar relações cooperativas estáveis.'
          : stabilityPct >= 45
          ? 'Mostra equilíbrio funcional entre autocontrole, cooperação e resposta ao estresse, variando conforme a intensidade do contexto.'
          : 'Aponta maior sensibilidade a pressões emocionais, atritos interpessoais ou rotinas muito rígidas, pedindo estratégias claras de organização e calma.',
    },
    {
      id: 'plasticity',
      title: 'Fator Beta · Plasticidade & Exploração',
      scientificOrigin: 'Digman (1997) / DeYoung (2006)',
      formulaLabel: 'Abertura à Experiência + Extroversão',
      percentage: plasticityPct,
      color: '#0284C7',
      levelLabel: tier(plasticityPct),
      explanation:
        plasticityPct >= 65
          ? 'Revela forte abertura cognitiva e energia social para explorar novas ideias, iniciar conexões e adaptar-se rapidamente a cenários inéditos.'
          : plasticityPct >= 45
          ? 'Combina curiosidade moderada e disposição seletiva para mudanças, dosando inovação com preservação do que já funciona.'
          : 'Indica preferência por estabilidade prática, ambientes conhecidos e trocas sociais mais reservadas e aprofundadas.',
    },
  ];

  if (hasH) {
    const integrityPct = Math.round((h + c) / 2);
    metatraits.push({
      id: 'integrity',
      title: 'Eixo HEXACO · Integridade & Governança Ética',
      scientificOrigin: 'Ashton & Lee (HEXACO, 2004–2007)',
      formulaLabel: 'Honestidade-Humildade + Conscienciosidade',
      percentage: integrityPct,
      color: '#0D9488',
      levelLabel: tier(integrityPct),
      explanation:
        integrityPct >= 65
          ? 'Combina retidão ética, sinceridade e modéstia com autodisciplina executiva — um marcador clássico de liderança confiável e senso de justiça.'
          : integrityPct >= 45
          ? 'Equilibra transparência ética e flexibilidade prática na tomada de decisão e na gestão de metas.'
          : 'Tende a priorizar pragmatismo competitivo e mobilidade estratégica diante de negociações ou metas desafiadoras.',
    });
  }

  return metatraits;
}
