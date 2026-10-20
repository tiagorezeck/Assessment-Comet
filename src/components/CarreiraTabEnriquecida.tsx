import React from 'react';
import {
  Briefcase,
  Compass,
  Zap,
  ShieldAlert,
  Target,
  Award,
  CheckCircle2,
  TrendingUp,
  Building2,
  Flame,
} from 'lucide-react';
import { Scores } from '../types/disc';

interface CarreiraTabEnriquecidaProps {
  scores: Scores;
  naturalScores: Scores;
  adaptedScores: Scores;
  primaryProfile: string;
}

export const CarreiraTabEnriquecida: React.FC<CarreiraTabEnriquecidaProps> = ({
  scores,
  naturalScores,
  adaptedScores,
  primaryProfile,
}) => {
  const D = scores?.D ?? 50;
  const I = scores?.I ?? 50;
  const S = scores?.S ?? 50;
  const C = scores?.C ?? 50;

  // Lógica para gerar conteúdos altamente personalizados baseados no perfil primário e pontuações
  const isD = primaryProfile === 'D' || D >= 65;
  const isI = primaryProfile === 'I' || I >= 65;
  const isS = primaryProfile === 'S' || S >= 65;
  const isC = primaryProfile === 'C' || C >= 65;

  return (
    <div className="space-y-8">
      {/* Cabeçalho da Aba Carreira */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-indigo-600" />
          <span>Carreira — Orientação Estratégica, Fit Cultural e Progressão</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Mapeamento avançado de alinhamento profissional, ambientes propícios, papéis de liderança, riscos de estagnação e trilhas de progressão corporativa.
        </p>
      </div>

      {/* 1. AMBIENTES DE TRABALHO IDEAIS & FATORES DE MOTIVAÇÃO PROFISSIONAL */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Building2 className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Ambientes de Trabalho Ideais & Fatores de Motivação Profissional
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ecossistemas organizacionais que potencializam seu engajamento e motores intrínsecos de alta performance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Ecossistemas e Ambientes Ideais
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isC || C >= 60
                ? 'Ambientes estruturados com clareza de processos, autonomia técnica, respeito a padrões de qualidade, valorização de dados analíticos e ausência de improvisos caóticos.'
                : isD || D >= 60
                ? 'Ambientes dinâmicos, orientados a resultados desafiadores, com liberdade de decisão, espaço para inovação rápida e autonomia executiva.'
                : isI || I >= 60
                ? 'Ambientes colaborativos, com forte interação social, valorização da comunicação aberta, reconhecimento público e diversidade de projetos.'
                : 'Ambientes estáveis, harmoniosos, com rituais previsíveis, equipes colaborativas e apoio mútuo no dia a dia.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
              Fatores de Motivação Profissional (O que te impulsiona)
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed">Desafios intelectuais que exijam rigor metodológico e superação de metas complexas.</li>
              <li className="leading-relaxed">Reconhecimento baseado na excelência das entregas e no impacto dos resultados gerados.</li>
              <li className="leading-relaxed">Possibilidade de influenciar estratégias por meio de análises fundamentadas e estruturadas.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 2. ALINHAMENTO COM PAPÉIS DE LIDERANÇA, GESTÃO E EXECUÇÃO TÉCNICA */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Compass className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Alinhamento com Papéis de Liderança, Gestão e Execução Técnica
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adequação natural entre seu perfil comportamental e as exigências de papéis corporativos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Fit com Liderança Estratégica & Gestão por Processos
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isC || C >= 60
                ? 'Excelente adequação a papéis de liderança técnica, governança, auditoria, arquitetura de soluções e gestão de qualidade, onde a precisão e o planejamento garantem o sucesso corporativo.'
                : 'Forte propensão a liderar pelo exemplo, conduzindo equipes com foco em metas claras, eficiência operacional e tomada de decisão fundamentada.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Equilíbrio entre Execução Tática e Visão de Longo Prazo
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Capacidade de transitar entre a profundidade analítica na execução de tarefas críticas e a visão estrutural necessária para desenhar diretrizes duradouras para a organização.
            </p>
          </div>
        </div>
      </div>

      {/* 3. PLANO DE DESENVOLVIMENTO DE COMPETÊNCIAS PARA TRANSIÇÃO DE CARREIRA */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Target className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Plano de Desenvolvimento para Transição & Crescimento de Carreira
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Competências-chave a desenvolver para acelerar sua progressão para o próximo nível hierárquico.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
              Competências Críticas para o Próximo Nível
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed"><strong>Flexibilidade Empática:</strong> Desenvolver escuta ativa em momentos de divergência de opiniões com pares e liderados.</li>
              <li className="leading-relaxed"><strong>Delegação Progressiva:</strong> Transferir responsabilidades táticas operacionais para confiar na execução da equipe.</li>
              <li className="leading-relaxed"><strong>Agilidade sob Incerteza:</strong> Tomar decisões assertivas mesmo quando o cenário não dispuser de 100% de dados validados.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 4. RISCOS DE ESTAGNAÇÃO E BLINDAGEM CONTRA ESGOTAMENTO (BURNOUT) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Riscos de Estagnação & Blindagem Contra Esgotamento (Burnout)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Armadilhas profissionais comportamentais e estratégias de preservação de energia física e mental.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="p-5 rounded-2xl bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
              Gatilhos de Estagnação e Excesso de Rigor
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              O apego excessivo a metodologias rígidas ou a busca por perfeição em minúcias pode gerar lentidão em entregas estratégicas urgentes, criando a falsa percepção de estagnação ou resistência a inovações ágeis.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
              Estratégias de Blindagem e Saúde Mental
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed">Estabelecer limites claros de horário para desligamento profissional.</li>
              <li className="leading-relaxed">Praticar pausas regulares para recarga cognitiva ao longo do expediente.</li>
              <li className="leading-relaxed">Celebrar marcos intermediários de entrega em vez de aguardar a conclusão perfeita de grandes projetos.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 5. RECOMENDAÇÕES DE FIT CULTURAL E TRILHAS DE PROGRESSÃO CORPORATIVA */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Award className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Recomendações de Fit Cultural & Trilhas de Progressão Corporativa
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Alinhamento com culturas organizacionais e mapeamento de trilhas ideais de crescimento de carreira.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Fit Cultural Ideal
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Organizações que valorizam a meritocracia, a transparência baseada em dados, o rigor técnico, a ética profissional e a melhoria contínua de processos.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Trilhas de Progressão Recomendadas
            </span>
            <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
              <li className="leading-relaxed"><strong>Especialista Sênior / Principal:</strong> Referência técnica incontestável na área de atuação.</li>
              <li className="leading-relaxed"><strong>Gerência de Projetos & Operações:</strong> Gestão de grandes frentes com foco em eficiência e qualidade.</li>
              <li className="leading-relaxed"><strong>Diretoria de Governança & Qualidade:</strong> Liderança executiva de processos corporativos estruturados.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
