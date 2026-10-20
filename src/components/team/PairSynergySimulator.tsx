import React, { useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { getPairSynergy, PROFILE_SYNTHESIS } from '../../data/synergyData';
import {
  Sparkles,
  AlertTriangle,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Sliders,
  X,
  Users2,
  ShieldAlert,
} from 'lucide-react';

interface PairSynergySimulatorProps {
  members: CompletedTestRecord[];
}

const DISC_COMBOS = [
  { code: 'D', name: 'D - Dominante Puro (O Diretor)' },
  { code: 'I', name: 'I - Influente Puro (O Comunicador)' },
  { code: 'S', name: 'S - Estável Puro (O Apoiador)' },
  { code: 'C', name: 'C - Conforme Puro (O Analista)' },
  { code: 'DI', name: 'DI - Dominante-Influente (O Empreendedor)' },
  { code: 'ID', name: 'ID - Influente-Dominante (O Motivador)' },
  { code: 'DC', name: 'DC - Dominante-Conforme (O Estrategista)' },
  { code: 'CD', name: 'CD - Conforme-Dominante (O Crítico Resolutivo)' },
  { code: 'DS', name: 'DS - Dominante-Estável (O Realizador Leal)' },
  { code: 'SD', name: 'SD - Estável-Dominante (O Focado Silencioso)' },
  { code: 'IS', name: 'IS - Influente-Estável (O Integrador)' },
  { code: 'SI', name: 'SI - Estável-Influente (O Facilitador)' },
  { code: 'IC', name: 'IC - Influente-Conforme (O Negociador)' },
  { code: 'CI', name: 'CI - Conforme-Influente (O Especialista Didático)' },
  { code: 'SC', name: 'SC - Estável-Conforme (O Especialista Meticuloso)' },
  { code: 'CS', name: 'CS - Conforme-Estável (O Planejador Cuidadoso)' },
];

export const PairSynergySimulator: React.FC<PairSynergySimulatorProps> = ({ members }) => {
  // Team members selection
  const [memberAId, setMemberAId] = useState<string>(members[0]?.id || '');
  const [memberBId, setMemberBId] = useState<string>(members[1]?.id || members[0]?.id || '');

  // Modal free simulator state
  const [isFreeSimulatorOpen, setIsFreeSimulatorOpen] = useState(false);
  const [freeProfileA, setFreeProfileA] = useState('DI');
  const [freeProfileB, setFreeProfileB] = useState('SC');

  const memberA = members.find((m) => m.id === memberAId) || members[0];
  const memberB = members.find((m) => m.id === memberBId) || members[1] || members[0];

  const synergy = getPairSynergy(
    memberA?.blendKey || memberA?.primaryStyle || 'D',
    memberB?.blendKey || memberB?.primaryStyle || 'I'
  );

  const freeSynergy = getPairSynergy(freeProfileA, freeProfileB);

  return (
    <div style={{ fontFamily: SANS }} className="space-y-6">
      {/* ── SEÇÃO DE DINÂMICA DE DUPLAS DA EQUIPE (IMAGEM 3) ── */}
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
              <Users2 className="w-3.5 h-3.5" />
              Matriz de Sinergia & Dinâmica de Duplas
            </div>
            <h3 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold mt-1 text-slate-900 dark:text-white">
              Como {memberA?.participantName || 'Membro 1'} e {memberB?.participantName || 'Membro 2'} Trabalham Juntos?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Selecione dois membros da sua equipe para analisar a complementaridade e pontos de alinhamento
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsFreeSimulatorOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Simulador Livre de Perfis</span>
            </button>
          </div>
        </div>

        {/* Seletores da Dupla */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 mb-6">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Profissional 1:
            </label>
            <select
              value={memberAId}
              onChange={(e) => setMemberAId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.participantName} ({m.blendKey || m.primaryStyle} - {T[m.primaryStyle].label})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Profissional 2:
            </label>
            <select
              value={memberBId}
              onChange={(e) => setMemberBId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.participantName} ({m.blendKey || m.primaryStyle} - {T[m.primaryStyle].label})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cards de Análise de Sinergia (Imagem 3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {/* Card 1: Ponto Forte da Parceria */}
          <div className="bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl p-5 border border-emerald-200/90 dark:border-emerald-800/60 shadow-2xs">
            <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-bold text-xs uppercase tracking-wider mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Ponto Forte da Parceria</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {synergy.synergyPoints}
            </p>
          </div>

          {/* Card 2: Possível Atrito a Evitar */}
          <div className="bg-rose-50/70 dark:bg-rose-950/30 rounded-2xl p-5 border border-rose-200/90 dark:border-rose-800/60 shadow-2xs">
            <div className="flex items-center gap-1.5 text-rose-800 dark:text-rose-300 font-bold text-xs uppercase tracking-wider mb-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Possível Atrito a Evitar</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {synergy.frictionPoints}
            </p>
          </div>

          {/* Card 3: Guia Prático de Alinhamento */}
          <div className="bg-indigo-50/70 dark:bg-indigo-950/30 rounded-2xl p-5 border border-indigo-200/90 dark:border-indigo-800/60 shadow-2xs">
            <div className="flex items-center gap-1.5 text-indigo-800 dark:text-indigo-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Guia Prático de Alinhamento</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {synergy.tagline}
            </p>
          </div>
        </div>

        {/* Como se comunicar em mão dupla (Imagem 5 detalhada) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-800/80 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Como {memberA?.participantName.split(' ')[0]} deve falar com {memberB?.participantName.split(' ')[0]}:
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {synergy.howASpeaksToB}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800/80 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Como {memberB?.participantName.split(' ')[0]} deve falar com {memberA?.participantName.split(' ')[0]}:
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {synergy.howBSpeaksToA}
            </p>
          </div>
        </div>
      </div>

      {/* ── MODAL: SIMULADOR LIVRE DE PARCERIAS (IMAGEM 5) ── */}
      {isFreeSimulatorOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Users2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold">
                    Simulador de Dinâmica de Equipe & Parcerias
                  </h3>
                  <p className="text-xs text-slate-500">
                    Selecione dois perfis DISC e veja os pontos fortes e desafios da colaboração
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFreeSimulatorOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Selectors Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Profissional 1 (Ou você):
                </label>
                <select
                  value={freeProfileA}
                  onChange={(e) => setFreeProfileA(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-slate-900 mb-2"
                >
                  {DISC_COMBOS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
                  <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px]">
                    {freeProfileA}
                  </span>
                  <span>{PROFILE_SYNTHESIS[freeProfileA] || 'Perfil Dinâmico'}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Profissional 2 (Colega / Liderança):
                </label>
                <select
                  value={freeProfileB}
                  onChange={(e) => setFreeProfileB(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-slate-900 mb-2"
                >
                  {DISC_COMBOS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    {freeProfileB}
                  </span>
                  <span>{PROFILE_SYNTHESIS[freeProfileB] || 'Perfil Dinâmico'}</span>
                </div>
              </div>
            </div>

            {/* Resultado do Simulador (Imagem 5) */}
            <div className="space-y-4 mb-6">
              {/* Sinergia */}
              <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-200">
                <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Sinergia & Pontos de Alavancagem da Dupla:</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {freeSynergy.synergyPoints}
                </p>
              </div>

              {/* Potenciais Pontos de Atrito */}
              <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
                <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs uppercase tracking-wider mb-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Potenciais Pontos de Atrito & Cuidados:</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {freeSynergy.frictionPoints}
                </p>
              </div>

              {/* Comunicação A para B e B para A */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-indigo-50/70 rounded-2xl p-4 border border-indigo-200">
                  <div className="text-[11px] font-bold text-indigo-900 mb-1.5">
                    Como {freeProfileA} deve falar com {freeProfileB}:
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {freeSynergy.howASpeaksToB}
                  </p>
                </div>

                <div className="bg-indigo-50/70 rounded-2xl p-4 border border-indigo-200">
                  <div className="text-[11px] font-bold text-indigo-900 mb-1.5">
                    Como {freeProfileB} deve falar com {freeProfileA}:
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {freeSynergy.howBSpeaksToA}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsFreeSimulatorOpen(false)}
                style={{ background: NAVY }}
                className="px-6 py-2.5 rounded-xl text-white font-bold text-xs shadow-md cursor-pointer hover:opacity-95"
              >
                Fechar Simulador
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
