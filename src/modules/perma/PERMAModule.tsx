import React, { useState, useEffect, useRef } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { saveCompletedTest } from '../auth/authStore';
import { PERMA_QUESTIONS } from './data/questions';
import { getScoreClassification } from './data/verdicts';
import { PermaResult, PillarKey } from './types/perma';
import { calculatePermaScores } from './utils/scoring';
import { PERMAHeader } from './components/PERMAHeader';
import { QuizScreen } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { TipsModal } from './components/TipsModal';
import { AboutModal } from './components/AboutModal';
import { ShareSummaryModal } from './components/ShareSummaryModal';

export interface PERMAModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'quiz' | 'report';
  initialResult?: PermaResult | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const PERMAModule: React.FC<PERMAModuleProps> = ({
  currentUser,
  initialViewMode = 'quiz',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const [viewMode, setViewMode] = useState<'quiz' | 'report'>(
    initialViewMode === 'report' && initialResult ? 'report' : 'quiz'
  );
  const [answers, setAnswers] = useState<Record<string, number>>(initialResult?.answers || {});
  const [currentResult, setCurrentResult] = useState<PermaResult | null>(initialResult);
  const [justCompleted, setJustCompleted] = useState(false);

  // Modals state
  const [isTipsOpen, setIsTipsOpen] = useState(false);
  const [activeTipsPillar, setActiveTipsPillar] = useState<PillarKey>('pos');
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isShareSummaryOpen, setIsShareSummaryOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const recordIdRef = useRef<string | null>(null);

  // Sync theme with COMET (.dark class + themechange event)
  const [, setThemeTick] = useState(0);
  useEffect(() => {
    const handleThemeChange = () => setThemeTick((t) => t + 1);
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  useEffect(() => {
    if (initialResult) {
      setCurrentResult(initialResult);
      setAnswers(initialResult.answers || {});
      if (initialViewMode === 'report') {
        setViewMode('report');
      }
    }
  }, [initialResult, initialViewMode]);

  const resolvePrimaryStyle = (scores: PermaResult['scores']): DiscStyle => {
    const pairs: { style: DiscStyle; val: number }[] = [
      { style: 'D', val: scores.acc },
      { style: 'I', val: scores.pos },
      { style: 'S', val: scores.rel },
      { style: 'C', val: scores.mea },
    ];
    pairs.sort((a, b) => b.val - a.val);
    return pairs[0].style;
  };

  const persistToComet = (res: PermaResult) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_perma_${Date.now()}`;
    }

    const overallClass = getScoreClassification(res.scores.overall);

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'perma',
      testTitle: 'PERMA — Bem-Estar & Florescimento',
      participantId: currentUser?.id,
      participantName: res.participantName || currentUser?.name || 'Participante',
      participantEmail: res.participantEmail || currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: Math.round(res.scores.acc * 10),
        I: Math.round(res.scores.pos * 10),
        S: Math.round(res.scores.rel * 10),
        C: Math.round(res.scores.mea * 10),
      },
      primaryStyle: resolvePrimaryStyle(res.scores),
      blendKey: `${res.scores.overall.toFixed(1)}/10 · ${overallClass.label}`,
      permaResult: res,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleAnswerQuestion = (questionId: string, value: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleQuizSubmit = () => {
    const scores = calculatePermaScores(answers);
    const result: PermaResult = {
      id: `perma_${Date.now()}`,
      participantName: currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      completedAt: new Date().toISOString(),
      answers: { ...answers },
      scores,
    };
    setCurrentResult(result);
    setJustCompleted(true);
    persistToComet(result);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTipsForPillar = (pillar: PillarKey) => {
    setActiveTipsPillar(pillar);
    setIsTipsOpen(true);
  };

  const handleConfirmRetake = () => {
    setShowResetConfirm(false);
    recordIdRef.current = null;
    setAnswers({});
    setCurrentResult(null);
    setJustCompleted(false);
    setViewMode('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Clean Header: only Voltar ao COMET + Title */}
      <PERMAHeader onBackToComet={onClose} />

      <main className="flex-1 pb-16 print:pb-0">
        {viewMode === 'quiz' && (
          <QuizScreen
            questions={PERMA_QUESTIONS}
            answers={answers}
            onAnswer={handleAnswerQuestion}
            onSubmit={handleQuizSubmit}
            onCancel={onClose}
          />
        )}

        {viewMode === 'report' && currentResult && (
          <ResultScreen
            scores={currentResult.scores}
            participantName={currentResult.participantName || currentUser?.name}
            participantEmail={currentResult.participantEmail || currentUser?.email}
            celebrate={justCompleted}
            onRetake={() => setShowResetConfirm(true)}
            onOpenTipsForPillar={handleOpenTipsForPillar}
            onOpenAbout={() => setIsAboutOpen(true)}
            onOpenShareSummary={() => setIsShareSummaryOpen(true)}
          />
        )}

        {viewMode === 'report' && !currentResult && (
          <div className="max-w-md mx-auto py-16 text-center space-y-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Nenhum resultado PERMA registrado ainda.
            </p>
            <button
              type="button"
              onClick={() => setViewMode('quiz')}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              Iniciar Avaliação PERMA
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      <TipsModal
        initialPillar={activeTipsPillar}
        isOpen={isTipsOpen}
        onClose={() => setIsTipsOpen(false)}
      />

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {currentResult && (
        <ShareSummaryModal
          scores={currentResult.scores}
          participantName={currentResult.participantName || currentUser?.name}
          participantEmail={currentResult.participantEmail || currentUser?.email}
          isOpen={isShareSummaryOpen}
          onClose={() => setIsShareSummaryOpen(false)}
        />
      )}

      {/* In-App Confirmation Modal for Retaking Test */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Refazer Avaliação PERMA?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente às 20 questões do Modelo PERMA — Bem-Estar & Florescimento?
              Seu resultado anterior já foi salvo no histórico do COMET.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRetake}
                className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                Sim, refazer teste
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PERMAModule;
