import React from 'react';
import { TKIAssessmentResult, TKIMode } from '../types/tki';
import { TKI_PROFILES } from '../data/tkiProfiles';
import { TKIMatrix2DChart } from './TKIMatrix2DChart';
import { TKIRadarChart } from './TKIRadarChart';
import { TKIPercentileBars } from './TKIPercentileBars';
import { TKIStyleCards } from './TKIStyleCards';
import {
  TKIDominantSection,
  TKISecondarySection,
  TKIConflictsSection,
  TKIInteractionsSection,
} from './TKIDeepDive';
import { ResearchPage } from './ResearchPage';
import { RoadmapPage } from './RoadmapPage';
import {
  FileText,
  Compass,
  Layers,
  Sparkles,
  Award,
  Brain,
  HeartHandshake,
  BookOpen,
  Briefcase,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';

interface TKIReportProps {
  result: TKIAssessmentResult;
  onReset: () => void;
  onExportPDF?: () => void;
  isExporting?: boolean;
  webhookStatus?: 'idle' | 'loading' | 'success' | 'error';
  onSyncCloud?: (name: string, email: string, organization: string) => void;
  onClose?: () => void;
  canViewAudit?: boolean;
}

export const TKIReport: React.FC<TKIReportProps> = ({
  result,
  onReset,
  onClose,
  canViewAudit = false,
}) => {
  const { dominantMode, secondaryMode, scores, userProfile, answerRecords } = result;
  const dominant = TKI_PROFILES[dominantMode];
  const secondary = TKI_PROFILES[secondaryMode];

  const modeOrder: TKIMode[] = [
    'competing',
    'collaborating',
    'compromising',
    'avoiding',
    'accommodating',
  ];

  const completedDate = new Date(result.completedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const sections: StandardReportSection[] = [
    {
      id: 'matriz',
      orderLabel: '01',
      label: 'Matriz & Radar',
      title: 'Matriz Bidimensional, Pentágono e Faixas de Referência TKI',
      subtitle: 'Assertividade × Cooperatividade e cortes de referência Thomas-Kilmann (sem norma BR validada)',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => (
        <div className="space-y-6">
          {result.tieBreakNote && (
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
              <strong className="font-bold">Nota de desempate: </strong>
              {result.tieBreakNote}
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <TKIMatrix2DChart result={result} />
            <TKIRadarChart result={result} />
          </div>

          <TKIPercentileBars result={result} />
        </div>
      ),
    },
    {
      id: 'styles5',
      orderLabel: '02',
      label: '5 Estilos',
      title: 'Os 5 Modos de Gestão de Conflitos TKI',
      subtitle: 'Diagnóstico conceitual e posicionamento nas faixas Baixo, Médio e Alto',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => <TKIStyleCards result={result} />,
    },
    {
      id: 'dominant',
      orderLabel: '03',
      label: 'Principal',
      title: `Estilo Principal: ${dominant.portugueseName}`,
      subtitle: 'Competências centrais, momentos adequados, riscos de excesso e comunicação',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: dominant.color.accent,
      render: () => (
        <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <TKIDominantSection result={result} />
        </div>
      ),
    },
    {
      id: 'secondary',
      orderLabel: '04',
      label: 'Secundário',
      title: `Estilo Secundário: ${secondary.portugueseName}`,
      subtitle: 'Modo de suporte complementar e situações oportunas de ativação',
      icon: <Award className="w-4 h-4" />,
      accentColor: secondary.color.accent,
      render: () => (
        <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <TKISecondarySection result={result} />
        </div>
      ),
    },
    {
      id: 'conflicts',
      orderLabel: '05',
      label: 'Conflitos & CNV',
      title: 'Auto-Coaching e Comunicação Não-Violenta (CNV)',
      subtitle: 'Protocolos de autocontrole para excessos, déficits e colaboração ganha-ganha',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#EC4899',
      render: () => (
        <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <TKIConflictsSection result={result} />
        </div>
      ),
    },
    {
      id: 'interactions',
      orderLabel: '06',
      label: 'Interações',
      title: 'Guia de Convivência e Matriz Situacional',
      subtitle: 'Alinhamento interpessoal entre estilos e checklist dos 8 atributos situacionais',
      icon: <HeartHandshake className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => <TKIInteractionsSection result={result} />,
    },
    {
      id: 'research',
      orderLabel: '07',
      label: 'Base Científica',
      title: 'Fundamentação Científica e Metodologia Thomas-Kilmann',
      subtitle: 'Escolha forçada, neutralização de viés social e os 8 atributos situacionais',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => <ResearchPage embedded />,
    },
    {
      id: 'roadmap',
      orderLabel: '08',
      label: 'Aplicações',
      title: 'Aplicações Corporativas e Roteiro de Implementação',
      subtitle: 'Liderança, negociação estratégica, matriz de conflitos em equipe e workshops',
      icon: <Briefcase className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: (ctx) => (
        <RoadmapPage
          embedded
          onNavigateToResearch={() => ctx.switchTab('research')}
        />
      ),
    },
    ...(canViewAudit
      ? [
          {
            id: 'respostas',
            orderLabel: '09',
            label: '30 Respostas',
            title: 'Detalhamento das 30 Respostas Escolhidas',
            subtitle: 'Registro completo das opções selecionadas e estilo associado por questão',
            icon: <FileText className="w-4 h-4" />,
            accentColor: '#64748B',
            render: () => (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-sm space-y-5">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span>Detalhamento das {answerRecords.length} Respostas Escolhidas</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Veja a opção selecionada em cada questão pareada e o estilo TKI correspondente
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {answerRecords.map((rec) => {
                    const profile = TKI_PROFILES[rec.mode];
                    return (
                      <div
                        key={rec.questionId}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-indigo-700 dark:text-indigo-300">
                            Questão {rec.questionId} (Opção {rec.selectedOption})
                          </span>
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                            style={{
                              backgroundColor: `${profile.color.accent}18`,
                              borderColor: `${profile.color.accent}45`,
                              color: profile.color.accent,
                            }}
                          >
                            {profile.portugueseName} ({rec.code})
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 italic leading-relaxed text-[11px]">
                          &quot;{rec.selectedText}&quot;
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ),
          } as StandardReportSection,
        ]
      : []),
  ];

  return (
    <StandardReportShell
      testId="tki"
      testName="TKI — Gestão de Conflitos"
      instrumentLabel="TKI — Gestão de Conflitos"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={userProfile.fullName || 'Participante'}
      generationDate={completedDate}
      accentHex="#8B5CF6"
      completeSubtitle="Relatório Completo · TKI — Gestão de Conflitos"
      onRetake={onReset}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#8B5CF6"
          participantName={userProfile.fullName || 'Participante'}
          badgeText="Instrumento de Gestão de Conflitos · 30 Pares"
          profileCode={dominant.code}
          profileTitle={`${dominant.portugueseName} (${dominant.englishName})`}
          profileLetters={[
            { letter: dominant.code, colorHex: dominant.color.accent },
            { letter: secondary.code, colorHex: secondary.color.accent },
          ]}
          scoreBadges={modeOrder.map((mode) => ({
            label: TKI_PROFILES[mode].portugueseName,
            value: `${scores[mode].rawScore}/12`,
            colorHex: TKI_PROFILES[mode].color.accent,
          }))}
          isCompleteMode={ctx.isCompleteMode}
          summarySubtitle={`Principal: ${dominant.portugueseName} (${scores[dominantMode].rawScore}/12) · Secundário: ${secondary.portugueseName} (${scores[secondaryMode].rawScore}/12)`}
          summaryQuote={completedDate}
          summaryText={(() => {
            const modeBehavior: Record<TKIMode, string> = {
              competing: 'assume posição firme, defende seu ponto de vista com rapidez e prioriza resolver o impasse com decisão direta',
              collaborating: 'busca ouvir os dois lados a fundo para construir uma solução conjunta que atenda plenamente a todos',
              compromising: 'propõe concessões mútuas e trocas rápidas para destravar acordos práticos no meio-termo',
              avoiding: 'adia o atrito, recua momentaneamente ou evita confrontos diretos até baixar a tensão',
              accommodating: 'cede nas próprias prioridades para preservar o clima, a relação e a harmonia com o outro',
            };
            const lowestMode = modeOrder[modeOrder.length - 1];
            return `Diante de discordâncias no TKI, seu modo predominante é ${dominant.portugueseName} (${scores[dominantMode].rawScore}/12), apoiado por ${secondary.portugueseName} (${scores[secondaryMode].rawScore}/12), com ${result.matrixCoords.assertiveness}% de assertividade e ${result.matrixCoords.cooperativeness}% de cooperação. Na prática, você ${modeBehavior[dominantMode]} e, como segundo recurso, ${modeBehavior[secondaryMode]}. Já ${TKI_PROFILES[lowestMode].portugueseName} (${scores[lowestMode].rawScore}/12) aparece menos e vale treinar para situações que exijam outra resposta.`;
          })()}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/70 rounded-2xl p-4 w-full space-y-2.5 shadow-xs">
              <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300 flex items-center justify-between">
                <span>Eixos TKI</span>
                <span className="text-purple-600 dark:text-purple-300 font-mono">0 → 12 pts</span>
              </div>
              <div className="space-y-1.5">
                {modeOrder.map((mode) => {
                  const p = TKI_PROFILES[mode];
                  const val = scores[mode].rawScore;
                  const pct = Math.round((val / 12) * 100);
                  return (
                    <div key={mode} className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {p.portugueseName}
                        </span>
                        <span className="font-mono tabular-nums font-black text-slate-900 dark:text-white">
                          {val}/12 ({pct}%)
                        </span>
                      </div>
                      <StandardPrecisionRuler
                        value={pct}
                        accentColor={p.color.accent}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          }
        />
      )}
    />
  );
};
