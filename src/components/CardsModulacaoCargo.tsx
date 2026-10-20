import React from 'react';
import { ArrowUpRight, ArrowDownRight, CheckCircle2, Zap, Shield, Sparkles } from 'lucide-react';

interface CardsModulacaoCargoProps {
  className?: string;
  title?: string;
  subtitle?: string;
}

export const CardsModulacaoCargo: React.FC<CardsModulacaoCargoProps> = ({
  className = '',
  title = 'Entenda a Modulação no Cargo: Expandido, Reprimido e Confortável',
  subtitle = 'Como a exigência do seu cargo interage com a sua essência natural comportamental',
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {(title || subtitle) && (
        <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
          {title && (
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>{title}</span>
            </h4>
          )}
          {subtitle && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* CARD A: EXPANDIDO */}
        <div className="rounded-2xl p-4 sm:p-5 bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 shadow-xs flex flex-col justify-between transition-all hover:shadow-md">
          <div className="space-y-3">
            {/* Header / Badge */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700/50">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    A. Expandido
                  </span>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    Esforço Ativo
                  </h5>
                </div>
              </div>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 font-mono">
                Δ &gt; +5 pts
              </span>
            </div>

            {/* Conteúdo Detalhado */}
            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-amber-900 dark:text-amber-300">
                  O que acontece:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  O valor no Perfil Adaptado é substancialmente maior do que no Natural.
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-amber-900 dark:text-amber-300">
                  Significado na prática:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Você está precisando entregar mais desse comportamento do que sua natureza espontânea ditaria.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-100/50 dark:bg-amber-900/20 border border-amber-200/50 dark:border-amber-800/40">
                <span className="font-bold text-amber-900 dark:text-amber-300 block text-[10px] uppercase tracking-wider">
                  Exemplo no dia a dia:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 italic mt-0.5">
                  &ldquo;Se você naturalmente é menos focado em detalhes ou regras rígidas, mas o seu cargo exige conformidade e checagens minuciosas constantes, você precisa ligar uma chave mental e fazer um esforço ativo para atingir esse padrão.&rdquo;
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-amber-900 dark:text-amber-300">
                  Impacto & Energia:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Representa desenvolvimento e expansão deliberada de repertório profissional, porém consome energia cognitiva diária. Se mantido em excesso por muito tempo sem pausas, pode gerar cansaço e desgaste adaptativo.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CARD B: REPRIMIDO */}
        <div className="rounded-2xl p-4 sm:p-5 bg-purple-50/70 dark:bg-purple-950/25 border border-purple-200/80 dark:border-purple-800/60 shadow-xs flex flex-col justify-between transition-all hover:shadow-md">
          <div className="space-y-3">
            {/* Header / Badge */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-500/15 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-700/50">
                  <ArrowDownRight className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    B. Reprimido
                  </span>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    Inibe Estilo
                  </h5>
                </div>
              </div>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-200/80 dark:bg-purple-900/60 text-purple-900 dark:text-purple-200 font-mono">
                Δ &lt; −5 pts
              </span>
            </div>

            {/* Conteúdo Detalhado */}
            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-purple-900 dark:text-purple-300">
                  O que acontece:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  O valor no Perfil Adaptado é substancialmente menor do que no Natural.
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-purple-900 dark:text-purple-300">
                  Significado na prática:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Você possui esse comportamento forte e espontâneo dentro de si, mas no ambiente de trabalho precisa &ldquo;puxar o freio de mão&rdquo; e se conter.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-purple-100/50 dark:bg-purple-900/20 border border-purple-200/50 dark:border-purple-800/40">
                <span className="font-bold text-purple-900 dark:text-purple-300 block text-[10px] uppercase tracking-wider">
                  Exemplo no dia a dia:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 italic mt-0.5">
                  &ldquo;Uma pessoa naturalmente muito comunicativa, entusiasmada e expressiva que trabalha em um ambiente formal, silencioso ou com chefias controladoras, onde expressar essa espontaneidade não é bem aceito. Ela é forçada a guardar seu estilo na gaveta.&rdquo;
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-purple-900 dark:text-purple-300">
                  Impacto & Energia:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Pode gerar sensação de sufocamento, frustração ou sensação de que seu verdadeiro potencial não tem espaço para se manifestar.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CARD C: CONFORTÁVEL */}
        <div className="rounded-2xl p-4 sm:p-5 bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/60 shadow-xs flex flex-col justify-between transition-all hover:shadow-md">
          <div className="space-y-3">
            {/* Header / Badge */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700/50">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    C. Confortável
                  </span>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    Zona de Fluidez
                  </h5>
                </div>
              </div>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 font-mono">
                −5 a +5 pts
              </span>
            </div>

            {/* Conteúdo Detalhado */}
            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-emerald-900 dark:text-emerald-300">
                  O que acontece:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  O que o cargo exige é praticamente idêntico ao que você entrega de forma espontânea (Δ ≈ 0).
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-emerald-900 dark:text-emerald-300">
                  Significado na prática:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Você pode ser você mesmo. O ambiente reconhece e valoriza exatamente o nível que você tem por natureza, sem pedir que force para cima nem que se reprima.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-emerald-100/50 dark:bg-emerald-900/20 border border-emerald-200/50 dark:border-emerald-800/40">
                <span className="font-bold text-emerald-900 dark:text-emerald-300 block text-[10px] uppercase tracking-wider">
                  Exemplo no dia a dia:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 italic mt-0.5">
                  &ldquo;A harmonia entre sua autenticidade e as expectativas da função permite que seus talentos fluam com naturalidade, sem a necessidade de vestir máscaras comportamentais.&rdquo;
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-[11px] text-emerald-900 dark:text-emerald-300">
                  Impacto & Energia:
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  É a zona de fluidez e alto rendimento sustentável. Como não há fricção ou esforço de máscara, sua energia fica 100% livre para a realização técnica e criativa, com baixo nível de estresse e longevidade na função.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardsModulacaoCargo;
