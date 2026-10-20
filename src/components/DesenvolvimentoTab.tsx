import React, { useState } from 'react';
import { Target, Sparkles, BookOpen, CheckCircle2, Award, ArrowRight, Lightbulb } from 'lucide-react';
import { Scores } from '../types/disc';
import { PdiModal } from './PdiModal';

interface DesenvolvimentoTabProps {
  participantName: string;
  participantRole: string;
  participantProfileCode: string;
  participantProfileTitle: string;
  arquetipo: string;
  natural: Scores;
  current: Scores;
}

export const DesenvolvimentoTab: React.FC<DesenvolvimentoTabProps> = ({
  participantName,
  participantRole,
  participantProfileCode,
  participantProfileTitle,
  arquetipo,
  current,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-8">
      {/* ── CABEÇALHO DA ABA ── */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <span>Desenvolvimento — Plano de Ação & PDI</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Plano de Desenvolvimento Individual (PDI) estruturado com Inteligência Artificial para evoluir suas competências.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> IA Coach Ativa
          </span>
        </div>
      </div>

      {/* ── CARD INTRODUTÓRIO ANTES DA IA ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider">
            <Lightbulb className="w-4 h-4" /> Jornada de Evolução Profissional
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug">
            Transformando o Perfil Comportamental em Metas Práticas de Crescimento
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            O Plano de Desenvolvimento Individual (PDI) conecta os resultados da sua avaliação DISC (<strong className="text-slate-900 dark:text-white">{participantProfileTitle} — {arquetipo}</strong>) aos seus desafios de carreira reais. Utilize nossa inteligência artificial especializada para traçar metas trimestrais, hábitos diários e estratégias de comunicação sob medida.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Metas Trimestralmente Guiadas</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Ações sequenciais de curto e médio prazo.</div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Hábitos Acionáveis</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Práticas diárias para consolidar competências.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Resumo do Perfil Atual */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-lg border border-indigo-800 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              Seu Perfil Atual
            </div>
            <div className="text-xl font-black text-white">
              {participantProfileTitle} ({participantProfileCode})
            </div>
            <p className="text-xs text-indigo-200/90 leading-relaxed italic">
              "{arquetipo}"
            </p>
          </div>
          <div className="space-y-2 pt-4 border-t border-indigo-800/60 text-xs">
            <div className="flex justify-between text-indigo-200">
              <span>Dominância (D):</span> <strong className="text-white">{current.D}%</strong>
            </div>
            <div className="flex justify-between text-indigo-200">
              <span>Influência (I):</span> <strong className="text-white">{current.I}%</strong>
            </div>
            <div className="flex justify-between text-indigo-200">
              <span>Estabilidade (S):</span> <strong className="text-white">{current.S}%</strong>
            </div>
            <div className="flex justify-between text-indigo-200">
              <span>Conformidade (C):</span> <strong className="text-white">{current.C}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* ── CARD E BOTÃO DA IA PARA CRIAR/ATUALIZAR PDI REAL ── */}
      <div className="p-6 md:p-8 rounded-3xl bg-slate-900 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> Inteligência Artificial COMET
          </div>
          <h3 className="text-base md:text-lg font-black text-white">
            Plano de Desenvolvimento Individual (PDI com Inteligência Artificial)
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Clique no botão ao lado para informar seu objetivo profissional atual e gerar seu PDI personalizado com metas e hábitos.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Gerar PDI Inteligente</span>
        </button>
      </div>

      {/* Modal do PDI com IA */}
      <PdiModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        participantName={participantName}
        participantRole={participantRole}
        participantProfileCode={participantProfileCode}
        participantProfileTitle={participantProfileTitle}
        arquetipo={arquetipo}
        current={current}
      />
    </div>
  );
};
