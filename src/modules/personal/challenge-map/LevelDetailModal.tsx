import React from 'react';
import { CompletedTestRecord } from '../../../types/auth';
import { ChallengeEmblem } from './ChallengeEmblem';
import { FONT } from '../../../data/discData';
import {
  X,
  Check,
  Clock,
  Calendar,
  ExternalLink,
  RotateCcw,
  BookOpen,
  HelpCircle,
  Sparkles,
  Award,
  Layers,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ShoppingBag,
} from 'lucide-react';

export interface ChallengeLevelItem {
  id: string;
  levelNumber: number;
  testName: string;
  shortName: string;
  dimensionId: string;
  dimensionName: string;
  accentColor: string;
  estimatedMinutes: number;
  description: string;
  objective: string;
  investigates: string;
  reveals: string;
  structure: Array<{ title: string; desc: string }>;
  record?: CompletedTestRecord;
  isCompleted: boolean;
  isInProgress: boolean;
  resultBadge?: string;
}

interface LevelDetailModalProps {
  level: ChallengeLevelItem;
  isLocked?: boolean;
  onClose: () => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onRetakeTest: (level: ChallengeLevelItem) => void;
  onUnlockTest?: (testId: string) => void;
  onOpenIntegratedReport?: () => void;
}

export const LevelDetailModal: React.FC<LevelDetailModalProps> = ({
  level,
  isLocked = false,
  onClose,
  onViewReport,
  onRetakeTest,
  onUnlockTest,
  onOpenIntegratedReport,
}) => {
  const { record } = level;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 dark:bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
        
        {/* Topo do Modal com Destaque na Cor da Dimensão */}
        <div
          style={{ backgroundColor: level.accentColor }}
          className="h-1.5 w-full shrink-0"
        />

        {/* Barra Superior / Ações */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span
              style={{
                borderColor: `${level.accentColor}60`,
                color: level.accentColor,
              }}
              className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-white dark:bg-slate-900"
            >
              Nível {String(level.levelNumber).padStart(2, '0')} · {level.dimensionName}
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            {level.isCompleted ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                <Check className="w-3 h-3 stroke-[3]" />
                <span>Nível Conquistado</span>
              </span>
            ) : isLocked ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-2 py-0.5 rounded-full">
                <Lock className="w-3 h-3" />
                <span>Requer Pacote / Compra</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800/60 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" />
                <span>Nível Disponível</span>
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Fechar Detalhes"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo Rolável do Modal */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 flex-1">
          
          {/* Hero Card do Nível */}
          <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gradient-to-br dark:from-slate-850 dark:via-slate-900 dark:to-slate-950 flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 relative overflow-hidden shadow-xs dark:shadow-md">
            
            {/* Emblema Heráldico do Nível */}
            <div className="shrink-0 flex flex-col items-center">
              <ChallengeEmblem
                testId={level.id}
                state={level.isCompleted ? 'completed' : 'available'}
                accentColor={level.accentColor}
                size="lg"
                levelNumber={level.levelNumber}
                resultBadge={level.resultBadge}
              />
            </div>

            {/* Informações Centrais do Teste */}
            <div className="flex-1 text-center sm:text-left space-y-2">
              <h3
                style={{ fontFamily: FONT }}
                className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight"
              >
                {level.testName}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {level.description}
              </p>

              {/* Metadados de Realização e Tempo */}
              {record ? (
                <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Realizado em:</span>
                    <strong className="text-slate-750 dark:text-slate-200">
                      {new Date(record.completedAt).toLocaleDateString('pt-BR')} às{' '}
                      {new Date(record.completedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </strong>
                  </div>

                  <span className="text-slate-300 dark:text-slate-600">·</span>

                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Duração média:</span>
                    <strong className="text-slate-750 dark:text-slate-200">~{level.estimatedMinutes} min</strong>
                  </div>
                </div>
              ) : (
                <div className="pt-2 flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                  <span>Duração estimada:</span>
                  <strong className="text-slate-750 dark:text-slate-200">~{level.estimatedMinutes} min</strong>
                </div>
              )}

              {/* Resumo Rápido dos Fatores para Big Five */}
              {record && record.bigfiveResult && (
                <div className="pt-3 flex flex-wrap gap-2 justify-center sm:justify-start">
                  {record.bigfiveResult.results.map((res) => (
                    <div
                      key={res.domain}
                      className="px-2.5 py-1 rounded-xl bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
                    >
                      <span className="font-bold">{res.domain}:</span>
                      <span>{res.percentage}%</span>
                      <span className="text-[10px] opacity-75 font-normal">
                        ({res.scoreText === 'high' ? 'Alto' : res.scoreText === 'low' ? 'Baixo' : 'Médio'})
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Botões de Ação */}
              <div className="pt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                {record ? (
                  <>
                    <button
                      onClick={() => {
                        onClose();
                        onViewReport(record);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 shadow-md active:scale-95"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Ver Relatório Desta Fase (Individual)</span>
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        onRetakeTest(level);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      title="Refazer a avaliação (seu histórico anterior é preservado)"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>Refazer Teste</span>
                    </button>
                  </>
                ) : isLocked && onUnlockTest ? (
                  <button
                    onClick={() => {
                      onClose();
                      onUnlockTest(level.id);
                    }}
                    className="px-6 py-3 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-lg active:scale-95"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Adquirir Pacote / Liberar Teste</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onClose();
                      onRetakeTest(level);
                    }}
                    style={{ backgroundColor: level.accentColor }}
                    className="px-6 py-3 rounded-xl text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-lg hover:opacity-95 active:scale-95"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Iniciar Teste Agora</span>
                  </button>
                )}
              </div>

            </div>
          </div>

          {/* Grid de Detalhamento: O Que Investiga & O Que Revela */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* O Que a Avaliação Investiga & Objetivo */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  O Que o Teste Investiga
                </h4>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {level.investigates}
              </p>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Objetivo Principal:
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  {level.objective}
                </p>
              </div>
            </div>

            {/* O Que a Avaliação Revela */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: level.accentColor }} />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  O Que a Avaliação Revela
                </h4>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {level.reveals}
              </p>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 space-y-1 shadow-2xs">
                <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Impacto na Jornada Integrada</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-tight">
                  Os dados deste nível alimentam a matriz multi-metodológica do Relatório Integrado COMET.
                </p>
              </div>
            </div>

          </div>

          {/* Estrutura da Avaliação */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#F26522]" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Estrutura & Metodologia da Avaliação
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {level.structure.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/90 space-y-1 shadow-2xs"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Rodapé do Modal */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Award className="w-4 h-4 text-amber-500" />
            <span>
              {level.isCompleted
                ? 'Nível completado com sucesso e integrado ao seu perfil pessoal.'
                : 'Ao concluir este teste, seus resultados serão integrados ao seu perfil pessoal.'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {onOpenIntegratedReport && (
              <button
                onClick={() => {
                  onClose();
                  onOpenIntegratedReport();
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 transition-colors border border-slate-300 dark:border-slate-700"
              >
                <Layers className="w-3.5 h-3.5 text-[#F26522]" />
                <span>Relatório Integrado</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Mapa</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
