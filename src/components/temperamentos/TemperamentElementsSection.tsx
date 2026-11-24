import React, { useMemo } from 'react';
import { Flame, Wind, Waves, Mountain, Compass, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
} from '../../modules/temperamentos/original/temperamentProfilesData';

interface TemperamentElementsSectionProps {
  percentages: Record<TemperamentKey, number>;
  primary: TemperamentKey;
  secondary: TemperamentKey;
}

type ElementKey = 'fogo' | 'ar' | 'agua' | 'terra';

interface ElementMeta {
  key: ElementKey;
  tempKey: TemperamentKey;
  name: string;
  tempName: string;
  hex: string;
  qualities: string;
  principle: string;
  positive: string;
  negative: string;
  inBalance: string;
  inExcess: string;
  whenLow: string;
  pct?: number;
}

const ELEMENTS_DATA: ElementMeta[] = [
  {
    key: 'fogo',
    tempKey: 'colerico',
    name: 'Fogo',
    tempName: 'Colérico',
    hex: '#EF4444',
    qualities: 'Quente · Seco',
    principle: 'Impulso, direção, força de vontade e transformação imediata da realidade.',
    positive: 'Ardente, intenso, motivado e apaixonado. O Fogo representa a energia que impulsiona, a coragem de começar e a vontade de conquistar. É movimento, iniciativa e transformação.',
    negative: 'Quando descontrolado, consome tudo ao redor. Torna-se impulsivo, explosivo, impaciente e dominador.',
    inBalance: 'Gera coragem para decidir, liderança clara, foco em metas e capacidade de destravar impasses rapidamente.',
    inExcess: 'Pode produzir impaciência, rigidez no comando, intolerância a ritmos lentos e desgaste nas relações.',
    whenLow: 'Tende a evitar confrontos necessários ou postergar decisões que exigem posicionamento firme.',
  },
  {
    key: 'ar',
    tempKey: 'sanguineo',
    name: 'Ar',
    tempName: 'Sanguíneo',
    hex: '#F59E0B',
    qualities: 'Quente · Úmido',
    principle: 'Movimento, leveza, circulação de ideias, sociabilidade e contágio emocional.',
    positive: 'Livre, leve, envolvente e comunicativo. O Ar representa a expansão, a criatividade e a capacidade de conectar pessoas e ideias. Circula, movimenta, inspira e encontra possibilidades.',
    negative: 'Quando perde sua direção, dispersa-se. Torna-se instável, superficial, inquieto e inconstante.',
    inBalance: 'Traz fluidez comunicativa, otimismo, abertura para o novo e facilidade para conectar pessoas e visões.',
    inExcess: 'Pode gerar dispersão de foco, excesso de estímulos paralelos e dificuldade em concluir rotinas longas.',
    whenLow: 'Tende a se recolher socialmente e a economizar expressão espontânea em ambientes desconhecidos.',
  },
  {
    key: 'terra',
    tempKey: 'melancolico',
    name: 'Terra',
    tempName: 'Melancólico',
    hex: '#3B82F6',
    qualities: 'Frio · Seco',
    principle: 'Estrutura, profundidade, memória, forma definida e permanência no tempo.',
    positive: 'Firme, sólido, resistente e consistente. A Terra representa segurança, organização e sustentação. É aquilo que permanece quando tudo muda. Prático, confiável e determinado.',
    negative: 'Quando endurece demais, torna-se rígido, pesado, inflexível e resistente às mudanças. Pode ser teimoso, controlador e excessivamente crítico.',
    inBalance: 'Garante rigor técnico, planejamento consistente, senso estético/ético elevado e entrega livre de improvisos.',
    inExcess: 'Pode levar à autocrítica severa, perfeccionismo paralisante e dificuldade para lidar com mudanças bruscas.',
    whenLow: 'Corre o risco de atuar com menos método, menor atenção a detalhes críticos ou menor previsão de riscos.',
  },
  {
    key: 'agua',
    tempKey: 'fleumatico',
    name: 'Água',
    tempName: 'Fleumático',
    hex: '#10B981',
    qualities: 'Frio · Úmido',
    principle: 'Fluidez, adaptação sem ruptura, escuta receptiva, acolhimento e estabilidade contínua.',
    positive: 'Maleável, sensível, fluida e acolhedora. A Água representa a capacidade de adaptação, a profundidade emocional e a percepção do ambiente. Contorna obstáculos e se molda.',
    negative: 'Quando perde sua estabilidade, pode se tornar passiva, indecisa, influenciável e excessivamente complacente.',
    inBalance: 'Promove diplomacia, paciência sob pressão, constância emocional e clima de confiança duradoura.',
    inExcess: 'Pode induzir acomodação, evitação de atritos legítimos e passividade diante de urgências.',
    whenLow: 'Pode ter mais dificuldade para desacelerar, acolher diferentes tempos e negociar sem atrito.',
  },
];

const ELEMENT_ICON_MAP: Record<ElementKey, React.ReactNode> = {
  fogo: <Flame className="w-5 h-5 text-red-500" />,
  ar: <Wind className="w-5 h-5 text-amber-500" />,
  terra: <Mountain className="w-5 h-5 text-blue-500" />,
  agua: <Waves className="w-5 h-5 text-emerald-500" />,
};

const TEMP_TO_ELEMENT: Record<TemperamentKey, ElementKey> = {
  colerico: 'fogo',
  sanguineo: 'ar',
  melancolico: 'terra',
  fleumatico: 'agua',
};

function getPairElementalSynthesis(el1: ElementMeta, el2: ElementMeta): string {
  const pair = [el1.key, el2.key].sort().join('+');
  switch (pair) {
    case 'ar+fogo':
      return 'Combinação de alta energia expansiva (Quente): o Fogo encontra no Ar o combustível para crescer. A motivação se une à comunicação, a iniciativa à criatividade e a coragem à capacidade de envolver pessoas. É uma combinação de entusiasmo, influência e expansão. Juntos, conseguem mobilizar ideias e transformar inspiração em movimento.';
    case 'agua+fogo':
      return 'Encontro entre impulso e contenção: o Fogo aquece a Água, enquanto a Água ensina o Fogo a encontrar equilíbrio. A intensidade encontra sensibilidade, a ação encontra percepção e a determinação ganha capacidade de compreender pessoas. É uma combinação de paixão com empatia e força com humanidade.';
    case 'fogo+terra':
      return 'Combinação de realização estruturada: o Fogo fornece energia para a Terra produzir. A iniciativa encontra estrutura, a ambição encontra planejamento e a motivação ganha consistência. É a combinação de quem não apenas deseja realizar, mas também constrói, organiza e sustenta suas conquistas.';
    case 'agua+ar':
      return 'Combinação de fluidez relacional: o Ar movimenta a Água, e a Água dá profundidade ao Ar. A comunicação encontra sensibilidade, a sociabilidade encontra acolhimento e a criatividade ganha percepção emocional. É uma combinação envolvente, intuitiva e conciliadora.';
    case 'ar+terra':
      return 'Ponte entre ideia e forma: o Ar leva novas ideias à Terra, e a Terra oferece sustentação ao Ar. A criatividade encontra organização, a liberdade encontra direção e a comunicação encontra aplicação prática. É a união entre inovação e consistência.';
    case 'agua+terra':
      return 'Combinação de estabilidade profunda: a Terra oferece à Água um caminho, e a Água torna a Terra fértil. A estabilidade encontra flexibilidade, a organização encontra sensibilidade e a firmeza ganha capacidade de adaptação.';
    default:
      return 'Os elementos coexistem em equilíbrio relativo, permitindo alternar entre impulso, comunicação, método e acolhimento.';
  }
}

export const TemperamentElementsSection: React.FC<TemperamentElementsSectionProps> = ({
  percentages,
  primary,
  secondary,
}) => {
  const rankedElements = useMemo(() => {
    return ELEMENTS_DATA.map((el) => ({
      ...el,
      pct: Math.max(0, Math.round(percentages[el.tempKey] ?? 0)),
    })).sort((a, b) => b.pct - a.pct);
  }, [percentages]);

  const dominantElKey = TEMP_TO_ELEMENT[primary] || 'fogo';
  const secondaryElKey = TEMP_TO_ELEMENT[secondary] || 'ar';

  const dominantEl = rankedElements.find((e) => e.key === dominantElKey) || rankedElements[0];
  const secondaryEl = rankedElements.find((e) => e.key === secondaryElKey && e.key !== dominantEl.key) || rankedElements[1];
  const weakestEl = rankedElements[rankedElements.length - 1];

  const domPct = dominantEl.pct;
  const secPct = secondaryEl.pct;
  const totalDomSec = domPct + secPct > 0 ? domPct + secPct : 1;
  const domShare = Math.round((domPct / totalDomSec) * 100);

  const fogoPct = percentages.colerico ?? 0;
  const arPct = percentages.sanguineo ?? 0;
  const aguaPct = percentages.fleumatico ?? 0;
  const terraPct = percentages.melancolico ?? 0;

  const activeExpansivePct = Math.round(fogoPct + arPct);
  const receptiveStructuralPct = Math.max(0, 100 - activeExpansivePct);

  const cx = 210;
  const cy = 190;
  const maxR = 112;
  const scalePct = (pct: number) => Math.max(0.18, Math.min(1, pct / 60)) * maxR;

  const pFogo = { x: cx, y: cy - scalePct(fogoPct) };
  const pAr = { x: cx + scalePct(arPct), y: cy };
  const pAgua = { x: cx, y: cy + scalePct(aguaPct) };
  const pTerra = { x: cx - scalePct(terraPct), y: cy };
  const polyPoints = `${pFogo.x.toFixed(1)},${pFogo.y.toFixed(1)} ${pAr.x.toFixed(1)},${pAr.y.toFixed(1)} ${pAgua.x.toFixed(1)},${pAgua.y.toFixed(1)} ${pTerra.x.toFixed(1)},${pTerra.y.toFixed(1)}`;

  const primaryTempInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;

  return (
    <div className="p-4 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 shadow-sm space-y-6">
      {/* ── CARD NOVO EXPLICATIVO DO RESULTADO INDIVIDUAL (METÁFORA DOS ELEMENTOS) ── */}
      <div className="p-5 sm:p-6 rounded-2xl border-2 border-amber-500/80 bg-gradient-to-br from-amber-50/70 via-white to-orange-50/50 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900 shadow-md space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-amber-200 dark:border-amber-900/50 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
              {ELEMENT_ICON_MAP[dominantEl.key]}
              <span className="text-xs font-bold text-slate-400">+</span>
              {ELEMENT_ICON_MAP[secondaryEl.key]}
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white font-serif">
                Síntese da Dinâmica Elemental do Seu Perfil
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Análise estruturada dos seus elementos predominante e secundário
              </p>
            </div>
          </div>

          {/* Régua de duas cores proporcional ao resultado */}
          <div
            className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white shadow-xs border border-white/30 flex items-center gap-1.5"
            style={{
              background: `linear-gradient(90deg, ${dominantEl.hex} ${domShare}%, ${secondaryEl.hex} ${domShare}%)`,
            }}
          >
            <span>{dominantEl.name} ({domPct}%)</span>
            <span>+</span>
            <span>{secondaryEl.name} ({secPct}%)</span>
          </div>
        </div>

        {/* Texto estruturado: 1. Elemento Predominante, 2. Elemento Secundário, 3. Inter-relação, 4. Ponto de Atenção */}
        <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {/* Elemento Predominante */}
          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-bold flex items-center gap-2" style={{ color: dominantEl.hex }}>
              {ELEMENT_ICON_MAP[dominantEl.key]}
              <span>1. Elemento Predominante: {dominantEl.name} ({dominantEl.tempName}) — {domPct}%</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {dominantEl.positive} {dominantEl.inBalance}
            </p>
          </div>

          {/* Elemento Secundário */}
          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-bold flex items-center gap-2" style={{ color: secondaryEl.hex }}>
              {ELEMENT_ICON_MAP[secondaryEl.key]}
              <span>2. Elemento Secundário: {secondaryEl.name} ({secondaryEl.tempName}) — {secPct}%</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {secondaryEl.positive} {secondaryEl.inBalance}
            </p>
          </div>

          {/* Inter-relação */}
          <div className="p-3.5 rounded-xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/60 space-y-1">
            <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-amber-600" />
              <span>3. A Inter-relação entre {dominantEl.name} e {secondaryEl.name}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-200">
              {getPairElementalSynthesis(dominantEl, secondaryEl)}
            </p>
          </div>

          {/* Ponto de Atenção (Elemento Menor) + Explicação */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
              <span>4. Ponto de Atenção — Elemento Menor: <strong style={{ color: weakestEl.hex }}>{weakestEl.name} ({weakestEl.pct}%)</strong></span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Por ser o elemento de menor expressão no seu perfil atual, representa uma área que requer desenvolvimento consciente. {weakestEl.whenLow} Desenvolver competências associadas a este elemento amplia sua adaptabilidade em cenários fora da sua zona natural de conforto.
            </p>
          </div>
        </div>
      </div>

      {/* Cabeçalho Tradicional */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Compass className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Teoria Clássica dos 4 Elementos · Água, Terra, Ar e Fogo</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
            Mandala e Distribuição dos Elementos
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Na tradição hipocrática e galênica, os quatro temperamentos expressam as forças da natureza —{' '}
            <strong>Fogo</strong>, <strong>Ar</strong>, <strong>Água</strong> e <strong>Terra</strong> — combinando ritmo de reação e profundidade de retenção.
          </p>
        </div>

        <div className="shrink-0 text-left sm:text-right">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Assinatura Elemental
          </div>
          <div className="text-base sm:text-lg font-black tabular-nums" style={{ color: dominantEl.hex }}>
            {dominantEl.name} ({dominantEl.pct}%) + {secondaryEl.name} ({secondaryEl.pct}%)
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Base {primaryTempInfo.name} · {dominantEl.qualities}
          </div>
        </div>
      </div>

      {/* Linha Principal: Gráfico dos 4 Elementos (Esquerda) + Síntese & Polaridade (Direita) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* SVG Mandala dos 4 Elementos */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 420 380"
            className="w-full max-w-[440px] h-auto select-none"
            role="img"
            aria-label={`Gráfico dos 4 Elementos: Fogo ${fogoPct}%, Ar ${arPct}%, Água ${aguaPct}%, Terra ${terraPct}%`}
          >
            {[0.33, 0.66, 1].map((ratio, idx) => (
              <polygon
                key={idx}
                points={`${cx},${cy - maxR * ratio} ${cx + maxR * ratio},${cy} ${cx},${cy + maxR * ratio} ${cx - maxR * ratio},${cy}`}
                fill="none"
                stroke="#94a3b8"
                strokeOpacity={0.28}
                strokeDasharray={idx < 2 ? '3 3' : undefined}
                strokeWidth={idx === 2 ? 1.5 : 1}
              />
            ))}

            <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="#94a3b8" strokeOpacity={0.35} strokeWidth={1} />
            <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="#94a3b8" strokeOpacity={0.35} strokeWidth={1} />

            <polygon
              points={polyPoints}
              fill={dominantEl.hex}
              fillOpacity={0.22}
              stroke={dominantEl.hex}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />

            <circle cx={pFogo.x} cy={pFogo.y} r={5.5} fill="#EF4444" stroke="#ffffff" strokeWidth={2} />
            <circle cx={pAr.x} cy={pAr.y} r={5.5} fill="#F59E0B" stroke="#ffffff" strokeWidth={2} />
            <circle cx={pAgua.x} cy={pAgua.y} r={5.5} fill="#10B981" stroke="#ffffff" strokeWidth={2} />
            <circle cx={pTerra.x} cy={pTerra.y} r={5.5} fill="#3B82F6" stroke="#ffffff" strokeWidth={2} />

            <g transform={`translate(${cx}, 34)`} textAnchor="middle">
              <text y={0} fontSize={13} fontWeight={800} fill="#EF4444">
                FOGO · {fogoPct}%
              </text>
              <text y={16} fontSize={10} fontWeight={600} fill="#64748b">
                Colérico · Ação e Impulso
              </text>
            </g>

            <g transform={`translate(${cx + maxR + 18}, ${cy - 4})`} textAnchor="start">
              <text y={0} fontSize={13} fontWeight={800} fill="#D97706">
                AR · {arPct}%
              </text>
              <text y={15} fontSize={10} fontWeight={600} fill="#64748b">
                Sanguíneo
              </text>
              <text y={27} fontSize={9.5} fontWeight={500} fill="#64748b">
                Conexão e Ideias
              </text>
            </g>

            <g transform={`translate(${cx}, ${cy + maxR + 28})`} textAnchor="middle">
              <text y={0} fontSize={13} fontWeight={800} fill="#059669">
                ÁGUA · {aguaPct}%
              </text>
              <text y={16} fontSize={10} fontWeight={600} fill="#64748b">
                Fleumático · Fluidez e Calma
              </text>
            </g>

            <g transform={`translate(${cx - maxR - 18}, ${cy - 4})`} textAnchor="end">
              <text y={0} fontSize={13} fontWeight={800} fill="#2563EB">
                TERRA · {terraPct}%
              </text>
              <text y={15} fontSize={10} fontWeight={600} fill="#64748b">
                Melancólico
              </text>
              <text y={27} fontSize={9.5} fontWeight={500} fill="#64748b">
                Estrutura e Rigor
              </text>
            </g>
          </svg>
        </div>

        {/* Coluna Direita: Barras dos 4 Elementos + Polaridade */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Proporção dos 4 Elementos no Seu Perfil
            </div>
            {rankedElements.map((el) => (
              <div key={el.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <span style={{ color: el.hex }}>{ELEMENT_ICON_MAP[el.key]}</span>
                    <span>{el.name}</span>
                    <span className="text-slate-400 font-normal">
                      · {el.tempName} ({el.qualities})
                    </span>
                  </div>
                  <span
                    className="font-mono tabular-nums font-black"
                    style={{ color: el.hex }}
                  >
                    {el.pct}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${el.pct}%`, backgroundColor: el.hex }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold tabular-nums">
              <span className="text-amber-600 dark:text-amber-400">
                Expansão (Fogo + Ar): {activeExpansivePct}%
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">
                Consolidação (Água + Terra): {receptiveStructuralPct}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-amber-500"
                style={{ width: `${activeExpansivePct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-blue-500"
                style={{ width: `${receptiveStructuralPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
              Seu elemento de menor expressão atual é{' '}
              <strong style={{ color: weakestEl.hex }}>
                {weakestEl.name} ({weakestEl.pct}%)
              </strong>
              : desenvolvê-lo conscientemente amplia sua flexibilidade em situações fora da zona natural.
            </p>
          </div>
        </div>
      </div>

      {/* Explicação Estruturada dos 4 Elementos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
        {rankedElements.map((el) => {
          const isDom = el.key === dominantEl.key;
          return (
            <div
              key={el.key}
              className="p-4 rounded-2xl border bg-slate-50/70 dark:bg-slate-950/50 space-y-2"
              style={{
                borderColor: isDom ? `${el.hex}80` : undefined,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span style={{ color: el.hex }}>{ELEMENT_ICON_MAP[el.key]}</span>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    Elemento {el.name} · {el.tempName}
                  </h4>
                </div>
                <span
                  className="font-mono tabular-nums text-sm font-black"
                  style={{ color: el.hex }}
                >
                  {el.pct}%
                </span>
              </div>

              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Natureza {el.qualities} — {el.principle}
              </div>

              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                <p>
                  <strong className="text-slate-800 dark:text-slate-200">Em equilíbrio:</strong>{' '}
                  {el.inBalance}
                </p>
                <p>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {el.pct >= 25 ? 'Quando em excesso:' : 'Com menor presença:'}
                  </strong>{' '}
                  {el.pct >= 25 ? el.inExcess : el.whenLow}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
