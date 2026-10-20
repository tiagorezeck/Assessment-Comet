import React from 'react';
import { Zap } from 'lucide-react';
import { Scores } from '../types/disc';

interface AtributoItem {
  id: string;
  nome: string;
  valor: number;
  descricao: string;
}

interface AtributosMarcantesCardProps {
  scores: Scores;
  className?: string;
}

export const AtributosMarcantesCard: React.FC<AtributosMarcantesCardProps> = ({
  scores,
  className = '',
}) => {
  const clamp = (v: number) => Math.max(10, Math.min(98, Math.round(v)));

  const D = scores?.D ?? 50;
  const I = scores?.I ?? 50;
  const S = scores?.S ?? 50;
  const C = scores?.C ?? 50;

  // Fórmulas psicométricas integradas ao DISC para os 8 atributos marcantes
  const atributos: AtributoItem[] = [
    {
      id: 'processos',
      nome: 'Aderência a Processos',
      valor: clamp(0.70 * C + 0.20 * S + 0.10 * (100 - I)),
      descricao: 'Disciplina na execução de métodos, respeito a regras e padrões estabelecidos de conformidade.',
    },
    {
      id: 'social',
      nome: 'Energia Social e Conexão',
      valor: clamp(0.75 * I + 0.15 * S + 0.10 * (100 - C)),
      descricao: 'Entusiasmo para interagir, facilidade em criar novos vínculos e capacidade de engajar pessoas.',
    },
    {
      id: 'colaborativo',
      nome: 'Espírito Colaborativo',
      valor: clamp(0.60 * S + 0.25 * I + 0.15 * C),
      descricao: 'Abertura para atuar em conjunto, disposição para apoiar os colegas e fortalecer o senso de equipe.',
    },
    {
      id: 'empatia',
      nome: 'Índice de Empatia',
      valor: clamp(0.65 * S + 0.25 * I + 0.10 * (100 - D)),
      descricao: 'Sensibilidade para compreender o ponto de vista alheio, acolhimento e escuta atenta aos sentimentos.',
    },
    {
      id: 'detalhes',
      nome: 'Orientação a Detalhes',
      valor: clamp(0.75 * C + 0.15 * (100 - I) + 0.10 * S),
      descricao: 'Minúcia, rigor analítico, busca por precisão e preocupação constante com a qualidade da entrega.',
    },
    {
      id: 'mudancas',
      nome: 'Prontidão para Mudanças',
      valor: clamp(0.50 * D + 0.35 * I + 0.15 * (100 - S)),
      descricao: 'Agilidade para se adaptar a novos rumos, aceitar transições de rotina e testar novas abordagens.',
    },
    {
      id: 'risco',
      nome: 'Tolerância ao Risco',
      valor: clamp(0.60 * D + 0.25 * (100 - C) + 0.15 * (100 - S)),
      descricao: 'Coragem para navegar incertezas, tomar iniciativas ousadas e lidar com cenários desafiadores.',
    },
    {
      id: 'decisao',
      nome: 'Velocidade de Decisão',
      valor: clamp(0.65 * D + 0.20 * (100 - C) + 0.15 * I),
      descricao: 'Prontidão para escolher caminhos com firmeza, agir com rapidez e resolver dilemas sem hesitação.',
    },
  ];

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 space-y-4 ${className}`}
    >
      {/* Cabeçalho alinhado ao padrão de Talentos & Competências */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-1 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Zap className="w-4 h-4 fill-indigo-500/20" />
          </span>
          <span className="font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Atributos Comportamentais Marcantes
          </span>
        </div>
        <span className="font-semibold text-slate-700 dark:text-slate-300">Índice 0 a 100</span>
      </div>

      {/* Grid de 2 colunas com cards individuais e explicações detalhadas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {[...atributos].sort((a, b) => a.nome.localeCompare(b.nome)).map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
          >
            {/* Título e Badge de Porcentagem */}
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {item.nome}
              </span>
              <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
                {item.valor}%
              </span>
            </div>

            {/* Barra de Progresso com Cores Semânticas dinâmicas */}
            <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden mb-2">
              <div
                style={{
                  width: `${item.valor}%`,
                  background:
                    item.valor >= 70
                      ? '#10b981'
                      : item.valor >= 50
                      ? '#3b82f6'
                      : '#94a3b8',
                }}
                className="h-full rounded-full transition-all duration-500 ease-out"
              />
            </div>

            {/* Descrição e Explicação do Atributo */}
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {item.descricao}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AtributosMarcantesCard;
