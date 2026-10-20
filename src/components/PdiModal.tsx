import React, { useState } from 'react';
import { Sparkles, X, Target, Award, MessageSquare, BookOpen, CheckCircle2, RotateCcw, Printer } from 'lucide-react';
import { PdiResponse, executePdiAgent } from '../utils/pdiAgent';
import { Scores } from '../types/disc';

interface PdiModalProps {
  isOpen: boolean;
  onClose: () => void;
  participantName: string;
  participantRole: string;
  participantProfileCode: string;
  participantProfileTitle: string;
  arquetipo: string;
  current: Scores;
}

export const PdiModal: React.FC<PdiModalProps> = ({
  isOpen,
  onClose,
  participantName,
  participantRole,
  participantProfileCode,
  participantProfileTitle,
  arquetipo,
  current,
}) => {
  const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
  const [targetGoal, setTargetGoal] = useState('');
  const [pdiData, setPdiData] = useState<PdiResponse | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!targetGoal.trim()) return;
    setStep('loading');

    try {
      const result = await executePdiAgent({
        userName: participantName,
        userRole: participantRole,
        targetGoal,
        profileTitle: participantProfileTitle,
        profileCode: participantProfileCode,
        archetype: arquetipo,
        percentages: {
          D: current.D,
          I: current.I,
          S: current.S,
          C: current.C,
        },
      });
      setPdiData(result);
      setStep('result');
    } catch (err) {
      console.error(err);
      setStep('input');
    }
  };

  const resetModal = () => {
    setStep('input');
    setTargetGoal('');
    setPdiData(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-purple-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white tracking-wide">
                Plano de Desenvolvimento Individual (PDI com IA)
              </h3>
              <p className="text-[11px] text-slate-400">
                Ações estratégicas personalizadas para o perfil {participantProfileTitle} ({participantName})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {step === 'result' && (
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <Printer className="w-3.5 h-3.5" /> Baixar PDF / Imprimir
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1 print:bg-white print:text-slate-900">
          {step === 'input' && (
            <div className="space-y-6 py-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                  <Target className="w-4 h-4" /> Qual é o seu objetivo de carreira ou desafio atual?
                </label>
                <textarea
                  rows={4}
                  value={targetGoal}
                  onChange={(e) => setTargetGoal(e.target.value)}
                  placeholder="Ex: Quero ser promovido para liderança de equipe nos próximos 6 meses, melhorar minha comunicação com diretores e gerenciar melhor o estresse em entregas rápidas."
                  className="w-full p-4 rounded-2xl bg-slate-800/80 border border-slate-700 text-white text-xs leading-relaxed focus:outline-hidden focus:border-purple-500 transition-all placeholder:text-slate-500"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={!targetGoal.trim()}
                className="w-full py-4 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                <span>Gerar PDI Inteligente Personalizado</span>
              </button>
            </div>
          )}

          {step === 'loading' && (
            <div className="py-20 flex flex-col items-center justify-center space-y-6 text-center">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-2">
                <h4 className="text-base font-black text-white">
                  Analisando seus scores DISC e desenhando o PDI...
                </h4>
                <p className="text-xs text-slate-400">
                  Cruzando dados de {current.D}% D, {current.I}% I, {current.S}% S e {current.C}% C
                </p>
              </div>
            </div>
          )}

          {step === 'result' && pdiData && (
            <div className="space-y-6">
              {/* Executive Summary */}
              <div className="p-6 rounded-2xl bg-indigo-950/40 print:bg-indigo-50 border border-indigo-900/50 print:border-indigo-200 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-indigo-400 print:text-indigo-700 flex items-center gap-2">
                  <Award className="w-4 h-4" /> Síntese de Desenvolvimento ({participantName})
                </div>
                <p className="text-xs text-slate-200 print:text-slate-800 leading-relaxed">
                  {pdiData.executiveSummary}
                </p>
              </div>

              {/* Quarter Goals */}
              <div className="space-y-4">
                <div className="text-xs font-black uppercase tracking-wider text-slate-300 print:text-slate-900">
                  Metas de Ação por Prioridade:
                </div>
                {pdiData.quarterGoals.map((goal, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-800/60 print:bg-slate-50 border border-slate-700/80 print:border-slate-300 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-xl bg-purple-600 print:bg-purple-700 text-white flex items-center justify-center font-black text-xs shrink-0">
                        {idx + 1}
                      </div>
                      <h4 className="text-sm font-black text-white print:text-slate-900">
                        {goal.title}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-300 print:text-slate-700 leading-relaxed pl-10">
                      {goal.description}
                    </p>
                    <div className="pl-10 space-y-1.5 pt-2">
                      {goal.actionableHabits.map((habit, hIdx) => (
                        <div key={hIdx} className="text-xs text-slate-300 print:text-slate-700 flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 print:text-emerald-600 shrink-0 mt-0.5" />
                          <span>{habit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Communication Plan */}
              <div className="p-5 rounded-2xl bg-slate-800/60 print:bg-slate-50 border border-slate-700/80 print:border-slate-300 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-amber-400 print:text-amber-700 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Plano de Ajuste de Comunicação:
                </div>
                <p className="text-xs text-slate-300 print:text-slate-700 leading-relaxed">
                  {pdiData.communicationActionPlan}
                </p>
              </div>

              {/* Books / Skills */}
              <div className="p-5 rounded-2xl bg-slate-800/60 print:bg-slate-50 border border-slate-700/80 print:border-slate-300 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-amber-400 print:text-amber-700 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Leituras e Habilidades Recomendadas:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {pdiData.recommendedBooksOrSkills.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900 print:bg-white border border-slate-700 print:border-slate-200 flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="text-xs font-bold text-slate-200 print:text-slate-800 leading-snug">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center print:hidden">
                <button
                  onClick={resetModal}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Refazer com outro objetivo
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <Printer className="w-3.5 h-3.5" /> Baixar PDF / Imprimir PDI
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-900/90 print:hidden border-t border-slate-800 flex justify-between items-center shrink-0">
          <div className="text-xs text-slate-400">
            Sistema Integrado COMET · Plano de Desenvolvimento Individual
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Fechar PDI
          </button>
        </div>

      </div>
    </div>
  );
};
