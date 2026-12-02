import React from 'react';
import { X, BookOpen, Award, ShieldCheck, ExternalLink, CheckCircle2 } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Sobre o Teste Big Six (OCEAN-H)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fundamentos científicos, metodologia e integração do fator Honestidade-Humildade
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
          {/* Section 1: O que é o Big Six */}
          <div className="space-y-2">
            <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>O que é o Modelo dos Seis Grandes Fatores (OCEAN-H)?</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              A evolução do clássico Big Five (Costa &amp; McCrae, Goldberg) para o modelo de seis fatores (Ashton &amp; Lee) amplia o mapeamento lexical e empírico da personalidade ao incorporar <strong>Honestidade-Humildade</strong> aos cinco fatores tradicionais:
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pl-4 list-disc">
              <li><strong>O - Abertura à Experiência (Openness):</strong> originalidade, imaginação, apreciação estética e curiosidade intelectual.</li>
              <li><strong>C - Conscienciosidade (Conscientiousness):</strong> autodisciplina, organização, senso de responsabilidade e perseverança.</li>
              <li><strong>E - Extroversão (Extraversion):</strong> sociabilidade, assertividade, busca por estímulos e entusiasmo.</li>
              <li><strong>A - Amabilidade / Afabilidade (Agreeableness):</strong> altruísmo, cooperação, confiança mútua e empatia.</li>
              <li><strong>N - Neuroticismo (Neuroticism):</strong> sensibilidade emocional, reatividade ao estresse e vulnerabilidade.</li>
              <li><strong>H - Honestidade-Humildade (Honesty-Humility):</strong> sinceridade, justiça, desapego material e modéstia ética.</li>
            </ul>
          </div>

          {/* Section 2: O inventário IPIP-NEO-120 + H */}
          <div className="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              O Inventário Big Six (IPIP-NEO-120 + Honestidade-Humildade)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Este instrumento combina os 120 itens do inventário <strong>IPIP-NEO-120 (Dr. John A. Johnson)</strong> com 16 itens psicométricos dedicados ao fator <strong>Honestidade-Humildade</strong> (4 facetas específicas: Sinceridade, Justiça e Integridade, Desapego Material e Modéstia). Ao todo são <strong>136 afirmações balanceadas</strong> que mensuram <strong>6 grandes fatores e 34 facetas comportamentais</strong> na mesma escala contínua de 1 a 5.
            </p>
          </div>

          {/* Section 3: Big Six vs MBTI */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Por que o Big Six supera o MBTI e testes de arquétipos?
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Enquanto o MBTI e outros testes populares forçam as pessoas em "caixas binárias" (por exemplo: ou você é 100% extrovertido ou 100% introvertido), a ciência psicológica comprovou que os traços humanos existem em um <strong>espectro contínuo</strong> com distribuição normal. O Big Six não rotula você com siglas fixas, mas mostra suas posições relativas e nuances éticas e comportamentais reais.
            </p>
          </div>

          {/* Section 4: Confidencialidade e Open Source */}
          <div className="space-y-2 p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900">
            <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Privacidade e Código Aberto</span>
            </h4>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Esta aplicação replica e expande o projeto de código aberto <strong>rubynor/bigfive-web</strong> (originalmente desenvolvido por Alheimsins / Rubynor) totalmente adaptado e traduzido para o Português do Brasil.
            </p>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Suas respostas e pontuações são processadas <strong>100% no seu navegador</strong>. Nenhuma resposta é transmitida para bancos de dados de terceiros, garantindo confidencialidade absoluta.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold text-xs transition cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
