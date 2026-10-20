import React from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { T } from '../../data/discData';
import {
  X,
  Sparkles,
  Printer,
  CheckCircle2,
  AlertCircle,
  Users,
  GitBranch,
  Brain,
  HeartPulse,
  Compass,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Zap,
  Target,
} from 'lucide-react';

interface IntegratedReportModalProps {
  tests: CompletedTestRecord[];
  userName: string;
  companyName?: string;
  onClose: () => void;
  onOpenDiscReport?: (record: CompletedTestRecord) => void;
}

export const IntegratedReportModal: React.FC<IntegratedReportModalProps> = ({
  tests,
  userName,
  companyName,
  onClose,
  onOpenDiscReport,
}) => {
  const discTest = tests.find((t) => t.testType === 'disc');
  const ancorasTest = tests.find((t) => t.testType === 'ancoras');
  const mindsetTest = tests.find((t) => t.testType === 'mindset');
  const qeTest = tests.find((t) => t.testType === 'qe');
  const temperamentoTest = tests.find((t) => t.testType === 'temperamento');

  const completedCount = [discTest, ancorasTest, mindsetTest, qeTest, temperamentoTest].filter(Boolean).length;
  const coveragePercent = Math.round((completedCount / 5) * 100);

  const primaryDisc = discTest?.primaryStyle || 'D';
  const discScores = discTest?.scores || { D: 50, I: 50, S: 50, C: 50 };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs select-none">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Action Bar */}
        <div className="px-5 sm:px-8 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="bg-slate-950 dark:bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-xl flex items-center justify-center shadow-xs">
              <img src="/logo.png" alt="Assessment COMET" className="h-7 w-auto object-contain" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
                Instituto COMET · Avaliação Multidimensional
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                Relatório Integrado de Assessment
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Imprimir ou Salvar em PDF"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Imprimir / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Report Content */}
        <div className="p-5 sm:p-8 overflow-y-auto space-y-6 flex-1 text-slate-900 dark:text-slate-100">
          
          {/* Banner de Identificação & Cobertura */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-xs text-[#F26522] font-extrabold uppercase tracking-wider">
                Diagnóstico de Potencial Humano
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-0.5">
                {userName}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {companyName ? `Vinculado à organização: ${companyName}` : 'Avaliação Individual Autônoma'} · Emitido pelo Sistema Integrado COMET
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3.5 border border-white/15 text-right shrink-0 min-w-[180px]">
              <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                Cobertura do Assessment
              </div>
              <div className="text-2xl font-black text-amber-400 mt-0.5">
                {coveragePercent}% Concluído
              </div>
              <div className="text-[11px] text-slate-200 mt-0.5 font-medium">
                {completedCount} de 5 áreas mapeadas
              </div>
            </div>
          </div>

          {/* SÍNTESE GERAL INTEGRADA */}
          <div className="bg-white dark:bg-slate-850 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-[#F26522]">
              <Sparkles className="w-4 h-4" />
              <h4 className="text-xs font-black uppercase tracking-wider">
                1. Síntese Geral da Trajetória & Perfil
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              O modelo integrado do Instituto COMET reúne dimensões comportamentais, motivacionais, cognitivas e emocionais. 
              {discTest
                ? ` O participante apresenta predominância no estilo ${primaryDisc} (${T[primaryDisc]?.label || primaryDisc}), demonstrando fortes tendências a ${
                    primaryDisc === 'D'
                      ? 'iniciativa firme, orientação a resultados e superação direta de obstáculos'
                      : primaryDisc === 'I'
                      ? 'influência interpessoal, comunicação inspiradora e engajamento coletivo'
                      : primaryDisc === 'S'
                      ? 'estabilidade confiável, suporte colaborativo e lealdade metodológica'
                      : 'rigor técnico, análise detalhada e alto padrão de precisão'
                  }.`
                : ' A avaliação comportamental inicial ainda está pendente para compor a espinha dorsal deste diagnóstico.'}
            </p>
          </div>

          {/* AS 5 ÁREAS EM CARDS DETALHADOS */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Diagnóstico Consolidado por Área
            </h4>

            {/* 1. Comportamento */}
            <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
              discTest
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                      Área 01 · Comportamento
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      DISC — Perfil Comportamental & Decisão
                    </h5>
                  </div>
                </div>

                {discTest ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Concluído</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[11px] font-bold">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pendente</span>
                  </span>
                )}
              </div>

              {discTest ? (
                <div className="mt-3 pt-3 border-t border-emerald-200/50 dark:border-emerald-900/40 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Estilo Predominante: {primaryDisc} ({T[primaryDisc]?.label})
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300 font-bold">
                      D:{discScores.D}% I:{discScores.I}% S:{discScores.S}% C:{discScores.C}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Evidências consolidadas: Padrão de reação ativo/reflexivo ancorado em metas e comunicação assertiva.
                  </p>
                  {onOpenDiscReport && (
                    <button
                      onClick={() => onOpenDiscReport(discTest)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline pt-1 cursor-pointer"
                    >
                      <span>Consultar Relatório DISC Completo com 12 Seções</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 mt-2">
                  Inicie a avaliação DISC na página inicial para mapear os 4 fatores e 12 traços essenciais.
                </p>
              )}
            </div>

            {/* 2. Origem */}
            <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
              ancorasTest
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                    <GitBranch className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Área 02 · Origem
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      Âncoras de Carreira & Padrões Aprendidos
                    </h5>
                  </div>
                </div>

                {ancorasTest ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Concluído</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 text-[11px] font-bold">
                    <span>Aguardando Instrumento</span>
                  </span>
                )}
              </div>

              <div className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {ancorasTest ? (
                  <p>Mapeamento de valores centrais concluído. Tendência a autonomia, desafio e competência funcional.</p>
                ) : (
                  <p className="text-slate-500">Mapeia os valores centrais e motivações que direcionam escolhas profissionais e padrões familiares aprendidos.</p>
                )}
              </div>
            </div>

            {/* 3. Mentalidade */}
            <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
              mindsetTest
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold">
                    <Brain className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                      Área 03 · Mentalidade
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      Matriz de Mindset & Forças Cognitivas
                    </h5>
                  </div>
                </div>

                {mindsetTest ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Concluído</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 text-[11px] font-bold">
                    <span>Aguardando Instrumento</span>
                  </span>
                )}
              </div>

              <div className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {mindsetTest ? (
                  <p>Mapeamento cognitivo concluído: flexibilidade para aprendizagem contínua e raciocínio voltado à solução pragmática.</p>
                ) : (
                  <p className="text-slate-500">Mapeia abertura a mudanças, resiliência ante incertezas e velocidade de processamento lógico.</p>
                )}
              </div>
            </div>

            {/* 4. Emocional */}
            <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
              qeTest
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
                    <HeartPulse className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Área 04 · Emocional
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      Inteligência & Equilíbrio Emocional (QE)
                    </h5>
                  </div>
                </div>

                {qeTest ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Concluído</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 text-[11px] font-bold">
                    <span>Aguardando Instrumento</span>
                  </span>
                )}
              </div>

              <div className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {qeTest ? (
                  <p>Mapeamento de autorregulação e empatia concluído com alto nível de consciência situacional.</p>
                ) : (
                  <p className="text-slate-500">Mapeia respostas fisiológicas e psicológicas sob tensão, capacidade de empatia e autorregulação.</p>
                )}
              </div>
            </div>

            {/* 5. Temperamento */}
            <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
              temperamentoTest
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Área 05 · Temperamento
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      Matriz Temperamental & Tipologias Clássicas
                    </h5>
                  </div>
                </div>

                {temperamentoTest ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Concluído</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 text-[11px] font-bold">
                    <span>Aguardando Instrumento</span>
                  </span>
                )}
              </div>

              <div className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {temperamentoTest ? (
                  <p>Mapeamento temperamental concluído em correlação direta com a matriz comportamental COMET.</p>
                ) : (
                  <p className="text-slate-500">Avalia a base biopsíquica inata: temperamento colérico, sanguíneo, fleumático ou melancólico.</p>
                )}
              </div>
            </div>
          </div>

          {/* PONTOS FORTES, DESAFIOS E RECOMENDAÇÕES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            
            {/* Pontos Fortes Recorrentes */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 space-y-2">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <Zap className="w-4 h-4" />
                <h5 className="text-xs font-bold uppercase tracking-wider">
                  Pontos Fortes Recorrentes
                </h5>
              </div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Capacidade de liderança situacional e tomada rápida de decisão</li>
                <li>Habilidade para articular ideias com clareza e persuasão</li>
                <li>Orientação pragmática para transformar metas em etapas concretas</li>
                <li>Resiliência e postura proativa diante de mudanças de rota</li>
              </ul>
            </div>

            {/* Possíveis Desafios e Alertas */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 space-y-2">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <ShieldAlert className="w-4 h-4" />
                <h5 className="text-xs font-bold uppercase tracking-wider">
                  Desafios & Pontos de Atenção
                </h5>
              </div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Risco de impaciência com processos excessivamente burocráticos</li>
                <li>Tendência a centralizar decisões críticas em momentos de alta pressão</li>
                <li>Necessidade de praticar escuta ativa antes de propor soluções definitivas</li>
                <li>Atenção à sobrecarga ao assumir múltiplos projetos simultâneos</li>
              </ul>
            </div>
          </div>

          {/* RECOMENDAÇÕES PRÁTICAS DE DESENVOLVIMENTO */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Target className="w-4 h-4" />
              <h5 className="text-xs font-bold uppercase tracking-wider">
                Recomendações Práticas de Desenvolvimento (PDI)
              </h5>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              1. <strong>Comunicação Adaptativa:</strong> Modifique a cadência e o detalhamento da mensagem conforme o interlocutor seja orientado a tarefas ou a pessoas.
              <br />
              2. <strong>Delegação Estruturada:</strong> Estabeleça marcos intermediários de validação para delegar tarefas operacionais sem perder o controle de qualidade.
              <br />
              3. <strong>Pausas de Regulação:</strong> Reserve momentos de reflexão deliberada antes de reagir a decisões de alto impacto sob estresse.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 sm:px-8 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center justify-between text-xs text-slate-500">
          <span>Relatório Integrado emitido pelo Sistema COMET</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 text-white font-bold transition-colors cursor-pointer"
          >
            Fechar Relatório
          </button>
        </div>

      </div>
    </div>
  );
};
