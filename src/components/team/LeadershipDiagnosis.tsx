import React, { useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import {
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

interface LeadershipDiagnosisProps {
  members: CompletedTestRecord[];
}

export const LeadershipDiagnosis: React.FC<LeadershipDiagnosisProps> = ({ members }) => {
  // Let user designate the leader or default to first member with D or first member
  const defaultLeader =
    members.find((m) => m.primaryStyle === 'D') || members[0];
  const [selectedLeaderId, setSelectedLeaderId] = useState<string>(
    defaultLeader?.id || ''
  );

  const leader = members.find((m) => m.id === selectedLeaderId) || defaultLeader;

  // Calculate percentage of each style in the team
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  members.forEach((m) => {
    if (m.primaryStyle) counts[m.primaryStyle] = (counts[m.primaryStyle] || 0) + 1;
  });

  const total = members.length || 1;
  const pD = Math.round((counts.D / total) * 100);
  const pI = Math.round((counts.I / total) * 100);
  const pS = Math.round((counts.S / total) * 100);
  const pC = Math.round((counts.C / total) * 100);

  // Evaluate Strategic Leadership Gap alerts
  const alerts = [
    {
      style: 'D',
      active: pD < 20,
      title: 'Baixa Dominância',
      desc: 'Risco de hesitação em decisões críticas, lentidão para assumir riscos estratégicos e falta de cobrança assertiva de prazos.',
      severity: pD === 0 ? 'crítico' : 'atenção',
    },
    {
      style: 'I',
      active: pI < 20,
      title: 'Baixa Influência',
      desc: 'Possível isolamento interpessoal, reuniões excessivamente formais ou frias, e dificuldade de engajar e motivar voluntários ou novos membros.',
      severity: pI === 0 ? 'crítico' : 'atenção',
    },
    {
      style: 'S',
      active: pS < 20,
      title: 'Baixa Estabilidade',
      desc: 'Risco de alta rotatividade, estresse acumulado no time e atritos gerados por excesso de mudanças de rumo em ritmo acelerado.',
      severity: pS === 0 ? 'crítico' : 'atenção',
    },
    {
      style: 'C',
      active: pC < 20,
      title: 'Baixa Conformidade',
      desc: 'Risco de retrabalho por falta de atenção a processos, inconsistências financeiras/jurídicas e ausência de documentação técnica.',
      severity: pC === 0 ? 'crítico' : 'atenção',
    },
  ];

  // Evaluate Leader Fit
  const leaderStyle = leader?.primaryStyle || 'D';
  const leaderSupplementsTeam =
    (leaderStyle === 'D' && pD <= 25) ||
    (leaderStyle === 'I' && pI <= 25) ||
    (leaderStyle === 'S' && pS <= 25) ||
    (leaderStyle === 'C' && pC <= 25);

  return (
    <div style={{ fontFamily: SANS }} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            Diagnóstico Estratégico da Liderança
          </div>
          <h3 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold mt-1 text-slate-900 dark:text-white">
            Fit do Líder & Diagnóstico de Riscos da Equipe
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Avalie se o estilo do gestor compensa as lacunas comportamentais da equipe atual
          </p>
        </div>

        {/* Seletor de Líder da Equipe */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-2xl border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider pl-1">
            Líder Atual:
          </span>
          <select
            value={selectedLeaderId}
            onChange={(e) => setSelectedLeaderId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.participantName} ({m.primaryStyle})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Card de Análise de Fit do Líder com o Time */}
      {leader && (
        <div className="p-5 rounded-2xl bg-linear-to-r from-slate-900 to-indigo-950 text-white shadow-md">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div
                style={{ background: T[leader.primaryStyle].hex }}
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-black shadow-xs shrink-0"
              >
                {leader.primaryStyle}
              </div>
              <div>
                <div className="text-xs text-slate-300">
                  Líder Avaliado: <strong className="text-white text-sm">{leader.participantName}</strong>
                </div>
                <div className="text-xs text-amber-300 font-bold">
                  Estilo Predominante: {T[leader.primaryStyle].label} ({T[leader.primaryStyle].tag})
                </div>
              </div>
            </div>

            <div className="bg-white/10 px-3.5 py-1.5 rounded-xl border border-white/15 text-xs">
              Fit com a Equipe:{' '}
              {leaderSupplementsTeam ? (
                <span className="text-emerald-300 font-bold">Excelente Complementaridade ✓</span>
              ) : (
                <span className="text-amber-300 font-bold">Perfil Homogêneo com o Time ⚠️</span>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
            {leaderStyle === 'D' && (
              <span>
                <strong>Como Líder Dominante (D):</strong> Traz direção estratégica rápida e foco implacável nas metas. Deve ter cuidado para não desmotivar os perfis S e I com excesso de exigência ou impaciência.
              </span>
            )}
            {leaderStyle === 'I' && (
              <span>
                <strong>Como Líder Influente (I):</strong> Inspira pela visão e empatia contagiante. Deve garantir processos de acompanhamento e checkpoints rigorosos para que as ideias virem entregas.
              </span>
            )}
            {leaderStyle === 'S' && (
              <span>
                <strong>Como Líder Estável (S):</strong> Liderança servidora focada em segurança, lealdade e retenção. Deve exercitar a assertividade em momentos de confronto e cobrança de prazos críticos.
              </span>
            )}
            {leaderStyle === 'C' && (
              <span>
                <strong>Como Líder Conforme (C):</strong> Excelência técnica, método e decisões embasadas em dados. Deve demonstrar calor humano e tolerância a pequenos desvios iniciais para não paralisar o time.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Grid de Alertas Estratégicos (Imagem 4) */}
      <div className="space-y-3">
        {alerts.map((al) => (
          <div
            key={al.title}
            className={`p-4 rounded-2xl border transition-all flex items-start gap-3 ${
              al.active
                ? 'bg-amber-50/70 border-amber-200/90 text-amber-950'
                : 'bg-slate-50/50 border-slate-200/60 text-slate-500 opacity-70'
            }`}
          >
            <AlertTriangle
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                al.active ? 'text-amber-600' : 'text-slate-400'
              }`}
            />
            <div className="flex-1">
              <div className="text-xs font-bold uppercase tracking-wider mb-0.5 flex items-center gap-2">
                <span>{al.title}</span>
                {al.active && (
                  <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.2 rounded-full font-bold">
                    Alerta Ativo
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed">
                {al.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Dica de Ouro para a Gestão (Imagem 4) */}
      <div className="bg-sky-50/80 rounded-2xl p-5 border border-sky-200 text-sky-950 shadow-2xs">
        <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-sky-900 mb-1.5">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          <span>Dica de Ouro para a Gestão:</span>
        </div>
        <p className="text-xs sm:text-[13px] text-sky-900/90 leading-relaxed font-medium">
          Equipes de alta performance não são homogêneas — elas possuem <strong>diversidade intencional</strong>: com{' '}
          <strong style={{ color: T.D.hex }}>D para decidir</strong>,{' '}
          <strong style={{ color: T.I.hex }}>I para conectar</strong>,{' '}
          <strong style={{ color: T.S.hex }}>S para sustentar</strong> e{' '}
          <strong style={{ color: T.C.hex }}>C para garantir qualidade</strong>.
        </p>
      </div>
    </div>
  );
};
