import React, { useMemo } from 'react';
import { Flame, Wind, Waves, Mountain, Compass, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
} from '../../modules/temperamentos/original/temperamentProfilesData';
import { StandardPrecisionRuler, StandardBipolarRuler } from '../report-standard';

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
    principle: 'Impulso, direção, força de vontade e ação direta sobre o que precisa acontecer.',
    positive: 'Intenso, motivado e firme no que quer. O Fogo traz energia para começar, coragem para decidir e disposição para fazer as coisas andarem.',
    negative: 'Sem freio, acaba atropelando o ritmo dos outros e se tornando impaciente, explosivo e controlador.',
    inBalance: 'Ajuda a decidir com firmeza, liderar com clareza, manter o foco nas metas e destravar situações paradas.',
    inExcess: 'Pode gerar impaciência, cobrança exagerada, pouca tolerância com ritmos mais lentos e desgaste na convivência.',
    whenLow: 'Tende a evitar conversas difíceis ou adiar decisões que pedem posicionamento firme.',
  },
  {
    key: 'ar',
    tempKey: 'sanguineo',
    name: 'Ar',
    tempName: 'Sanguíneo',
    hex: '#F59E0B',
    qualities: 'Quente · Úmido',
    principle: 'Movimento, leveza, troca de ideias, sociabilidade e facilidade para animar o ambiente.',
    positive: 'Leve, espontâneo e comunicativo. O Ar facilita a criação de ideias novas, aproxima pessoas e encontra caminhos onde outros veem bloqueio.',
    negative: 'Quando perde a direção, se espalha por vários assuntos ao mesmo tempo e fica instável, agitado ou inconstante.',
    inBalance: 'Traz conversa fluida, bom humor, abertura ao novo e facilidade para juntar pessoas em torno de uma ideia.',
    inExcess: 'Pode causar falta de foco, excesso de projetos abertos ao mesmo tempo e dificuldade para terminar tarefas longas.',
    whenLow: 'Tende a falar menos e ficar mais fechado em grupos novos ou ambientes pouco conhecidos.',
  },
  {
    key: 'terra',
    tempKey: 'melancolico',
    name: 'Terra',
    tempName: 'Melancólico',
    hex: '#3B82F6',
    qualities: 'Frio · Seco',
    principle: 'Estrutura, profundidade, memória, critério e constância ao longo do tempo.',
    positive: 'Firme, confiável e consistente. A Terra traz organização, senso prático e sustentação para o que precisa durar, sem depender do humor do momento.',
    negative: 'Quando endurece demais, vira teimosia, apego exagerado às regras, crítica pesada e resistência a mudanças.',
    inBalance: 'Garante cuidado técnico, planejamento bem feito, padrão elevado de qualidade e entregas sem improviso.',
    inExcess: 'Pode gerar cobrança dura consigo mesmo, perfeccionismo que trava a entrega e desconforto diante de imprevistos.',
    whenLow: 'Pode agir com menos método, deixar passar detalhes importantes ou calcular pouco os riscos antes de decidir.',
  },
  {
    key: 'agua',
    tempKey: 'fleumatico',
    name: 'Água',
    tempName: 'Fleumático',
    hex: '#10B981',
    qualities: 'Frio · Úmido',
    principle: 'Calma, adaptação sem conflito, boa escuta, acolhimento e estabilidade contínua.',
    positive: 'Flexível, sensível e acolhedora. A Água percebe bem o clima do ambiente, contorna obstáculos sem quebrar e mantém as relações estáveis.',
    negative: 'Quando perde o próprio centro, pode cair na acomodação, na indecisão e em aceitar tudo para evitar atrito.',
    inBalance: 'Favorece a diplomacia, a calma sob pressão, o equilíbrio emocional e relações de confiança duradoura.',
    inExcess: 'Pode levar à acomodação, à fuga de conflitos necessários e à lentidão diante do que pede resposta rápida.',
    whenLow: 'Pode ter mais dificuldade para desacelerar, respeitar o tempo dos outros e negociar sem gerar atrito.',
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
      return 'Combinação de muita energia e movimento: o Fogo traz coragem para agir, e o Ar espalha entusiasmo e comunicação. A iniciativa anda junto com a facilidade de envolver pessoas. Quando estão em sintonia, vocês tiram ideias do papel com facilidade e animam quem está por perto.';
    case 'agua+fogo':
      return 'Encontro entre impulso e calma: o Fogo traz decisão e energia, enquanto a Água ajuda a dosar a força e ler o momento certo. A firmeza ganha sensibilidade, permitindo defender posições importantes sem perder o cuidado com as pessoas.';
    case 'fogo+terra':
      return 'Combinação de iniciativa com base sólida: o Fogo dá o impulso para começar, e a Terra organiza o caminho para sustentar o resultado. É o perfil de quem não fica só na vontade, mas planeja, constrói e acompanha até o fim.';
    case 'agua+ar':
      return 'Combinação voltada para pessoas e convivência: o Ar traz conversa leve e ideias novas, e a Água soma escuta e sensibilidade. Forma um jeito próximo, criativo e conciliador de lidar com grupos e relacionamentos.';
    case 'ar+terra':
      return 'Ponte entre ideia e prática: o Ar traz novidades e possibilidades, e a Terra dá forma, critério e pé no chão. Assim, a criatividade não fica solta e ganha aplicação concreta no dia a dia.';
    case 'agua+terra':
      return 'Combinação de estabilidade e constância: a Terra dá segurança e método, e a Água traz flexibilidade para se adaptar sem perder o rumo. Gera um ritmo sereno, confiável e muito resistente à pressão.';
    default:
      return 'Os elementos aparecem de forma equilibrada, permitindo alternar entre iniciativa, comunicação, organização e calma conforme a situação pede.';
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
                Como os Elementos Funcionam no Seu Perfil
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Leitura dos seus elementos principal e secundário no dia a dia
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
              <span>1. Elemento Predominante: {dominantEl.name} ({dominantEl.tempName}, {domPct}%)</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {dominantEl.positive} {dominantEl.inBalance}
            </p>
          </div>

          {/* Elemento Secundário */}
          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-bold flex items-center gap-2" style={{ color: secondaryEl.hex }}>
              {ELEMENT_ICON_MAP[secondaryEl.key]}
              <span>2. Elemento Secundário: {secondaryEl.name} ({secondaryEl.tempName}, {secPct}%)</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {secondaryEl.positive} {secondaryEl.inBalance}
            </p>
          </div>

          {/* Inter-relação */}
          <div className="p-3.5 rounded-xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/60 space-y-1">
            <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-amber-600" />
              <span>3. Como {dominantEl.name} e {secondaryEl.name} trabalham juntos</span>
            </div>
            <p className="text-slate-700 dark:text-slate-200">
              {getPairElementalSynthesis(dominantEl, secondaryEl)}
            </p>
          </div>

          {/* Ponto de Atenção (Elemento Menor) + Explicação */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
              <span>4. Ponto de Atenção (Elemento Menor): <strong style={{ color: weakestEl.hex }}>{weakestEl.name} ({weakestEl.pct}%)</strong></span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Como aparece em menor grau no seu resultado, vale observar essa área com mais cuidado. {weakestEl.whenLow} Treinar essas atitudes aos poucos ajuda você a se adaptar melhor em situações fora do seu estilo habitual.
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
            Na tradição hipocrática e galênica, os quatro temperamentos são comparados às forças da natureza (<strong>Fogo</strong>, <strong>Ar</strong>, <strong>Água</strong> e <strong>Terra</strong>), mostrando a velocidade com que você reage e por quanto tempo guarda o que sente.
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
                <StandardPrecisionRuler
                  value={el.pct}
                  accentColor={el.hex}
                  ticks={[25, 50, 75]}
                  size="sm"
                />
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
            <StandardBipolarRuler
              position={receptiveStructuralPct}
              leftColor="#EF4444"
              rightColor="#10B981"
              accentColor={activeExpansivePct >= receptiveStructuralPct ? '#EF4444' : '#10B981'}
              size="sm"
            />
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
              O elemento menos presente no seu resultado é{' '}
              <strong style={{ color: weakestEl.hex }}>
                {weakestEl.name} ({weakestEl.pct}%)
              </strong>
              . Trabalhar esse lado ajuda você a lidar melhor com situações fora do seu estilo habitual.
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
                Natureza {el.qualities}: {el.principle}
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
