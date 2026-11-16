import React, { useState, useEffect, useRef } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { LikertValue, AssessmentResult, PDIItem } from './types/assessment';
import { QUESTIONS } from './data/questions';
import { calculateDimensionScores } from './utils/scoring';
import { generateInitialPDI } from './utils/insights';
import {
  loadAssessmentState,
  saveAssessmentState,
  savePDIReflections,
  resetAssessmentState,
} from './utils/storage';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QuestionnaireScreen } from './components/QuestionnaireScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { ReportScreen } from './components/ReportScreen';
import { ValidationModal } from './components/ValidationModal';

export interface IEModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'welcome' | 'questionnaire' | 'review' | 'report' | 'result';
  initialResult?: AssessmentResult | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const IEModule: React.FC<IEModuleProps> = ({
  currentUser,
  initialViewMode = 'questionnaire',
  initialResult,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const isViewingSavedResult = initialViewMode === 'report' || initialViewMode === 'result';
  const resolvedInitialResult: AssessmentResult | null = initialResult || null;

  const [currentStep, setCurrentStep] = useState<'welcome' | 'questionnaire' | 'review' | 'report'>(
    isViewingSavedResult && resolvedInitialResult
      ? 'report'
      : initialViewMode === 'welcome' || initialViewMode === 'review' || initialViewMode === 'questionnaire'
      ? initialViewMode
      : 'questionnaire'
  );
  const [participantName, setParticipantName] = useState<string>(
    resolvedInitialResult?.participantName || currentUser?.name || ''
  );
  const [participantRole, setParticipantRole] = useState<string>(
    resolvedInitialResult?.participantRole || currentUser?.profissao || ''
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, LikertValue>>(
    resolvedInitialResult?.answers || {}
  );
  const [completedResult, setCompletedResult] = useState<AssessmentResult | null>(
    resolvedInitialResult
  );
  const [showValidationModal, setShowValidationModal] = useState<boolean>(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirmar',
    onConfirm: () => {},
  });

  const recordIdRef = useRef<string | null>(null);

  // Sync theme with COMET (.dark class + disc_theme + themechange event)
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('disc_theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('disc_theme', 'dark');
      setTheme('dark');
    }
    window.dispatchEvent(new Event('themechange'));
  };

  // Persist COMET record
  const persistToComet = (res: AssessmentResult) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_ie_${Date.now()}`;
    }

    const sortedDims = Object.values(res.scores).sort((a, b) => b.score - a.score);
    const topDim = sortedDims[0];
    const top4 = sortedDims.slice(0, 4);

    const rec: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'ie',
      testTitle: 'Inteligência Emocional (COMET IE)',
      participantId: currentUser?.id,
      participantName: res.participantName || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: res.participantRole || currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: top4[0]?.percentage ?? 50,
        I: top4[1]?.percentage ?? 50,
        S: top4[2]?.percentage ?? 50,
        C: top4[3]?.percentage ?? 50,
      },
      primaryStyle: 'D',
      blendKey: topDim ? `${topDim.shortName} · ${topDim.classification}` : 'IE Mapeado',
      ieResult: res,
    };

    saveCompletedTest(rec);
    if (onRecordSaved) {
      onRecordSaved(rec);
    } else if (onCompleted) {
      onCompleted(rec);
    }
  };

  // Pure helper to compute an AssessmentResult object
  const buildAssessmentResult = (
    currentAnswers: Record<number, LikertValue>,
    name?: string,
    role?: string
  ): AssessmentResult => {
    const scores = calculateDimensionScores(currentAnswers);
    const initialPdi = generateInitialPDI(currentAnswers, scores);

    return {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `comet-ie-${Date.now()}`,
      version: '1.0',
      participantName: (name !== undefined ? name : participantName).trim(),
      participantRole: (role !== undefined ? role : participantRole).trim(),
      completedAt: new Date().toISOString(),
      answers: currentAnswers,
      scores,
      pdiItems: initialPdi,
    };
  };

  // Helper to generate and save completed result
  const generateAndSaveResult = (
    currentAnswers: Record<number, LikertValue>,
    name?: string,
    role?: string,
    shouldPersistToComet = true
  ): AssessmentResult => {
    const newResult = buildAssessmentResult(currentAnswers, name, role);

    setCompletedResult(newResult);
    saveAssessmentState({
      isCompleted: true,
      result: newResult,
      answers: currentAnswers,
    });

    if (shouldPersistToComet) {
      persistToComet(newResult);
    }

    return newResult;
  };

  // Initialize from LocalStorage when opening runner (not when viewing a passed historical record)
  useEffect(() => {
    if (isViewingSavedResult && resolvedInitialResult) {
      setCompletedResult(resolvedInitialResult);
      setAnswers(resolvedInitialResult.answers || {});
      setParticipantName(resolvedInitialResult.participantName || currentUser?.name || '');
      setParticipantRole(resolvedInitialResult.participantRole || currentUser?.profissao || '');
      setCurrentStep('report');
      return;
    }

    const saved = loadAssessmentState();
    if (saved) {
      const name = saved.participantName || currentUser?.name || '';
      const role = saved.participantRole || currentUser?.profissao || '';
      const ans = saved.answers || {};
      const count = Object.keys(ans).length;

      setParticipantName(name);
      setParticipantRole(role);
      setAnswers(ans);
      setCurrentQuestionIndex(saved.currentQuestionIndex || 0);

      if (saved.result) {
        setCompletedResult(saved.result);
      } else if (count === 40) {
        generateAndSaveResult(ans, name, role, false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update participant data
  const handleUpdateParticipant = (name: string, role: string) => {
    setParticipantName(name);
    setParticipantRole(role);
    saveAssessmentState({ participantName: name, participantRole: role });
    if (completedResult) {
      const updated = {
        ...completedResult,
        participantName: name.trim(),
        participantRole: role.trim(),
      };
      setCompletedResult(updated);
      saveAssessmentState({ result: updated });
    }
  };

  // Answer a question
  const handleAnswer = (questionId: number, value: LikertValue) => {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);
    const answeredCount = Object.keys(nextAnswers).length;

    saveAssessmentState({
      answers: nextAnswers,
      currentQuestionIndex,
    });

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else if (answeredCount === QUESTIONS.length) {
      generateAndSaveResult(nextAnswers);
      setCurrentStep('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Quick answer from review screen
  const handleAnswerQuick = (questionId: number, value: LikertValue) => {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);
    saveAssessmentState({ answers: nextAnswers });
    if (Object.keys(nextAnswers).length === 40) {
      generateAndSaveResult(nextAnswers);
    }
  };

  // Start / Continue Assessment
  const handleStart = () => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount === 40) {
      if (!completedResult) {
        generateAndSaveResult(answers);
      }
      setCurrentStep('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    let targetIndex = currentQuestionIndex;
    for (let i = 0; i < QUESTIONS.length; i++) {
      if (answers[QUESTIONS[i].id] === undefined) {
        targetIndex = i;
        break;
      }
    }
    setCurrentQuestionIndex(targetIndex);
    setCurrentStep('questionnaire');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Directly view report
  const handleViewReport = () => {
    if (!completedResult) {
      generateAndSaveResult(answers);
    } else if (!recordIdRef.current && !isViewingSavedResult) {
      persistToComet(completedResult);
    }
    setCurrentStep('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset Assessment (in-app confirmation modal)
  const handleReset = () => {
    setConfirmDialog({
      open: true,
      title: 'Reiniciar Avaliação?',
      message: 'Deseja realmente reiniciar todas as respostas desta avaliação? Essa ação apagará seu progresso local atual.',
      confirmLabel: 'Sim, reiniciar',
      onConfirm: () => {
        setConfirmDialog((d) => ({ ...d, open: false }));
        resetAssessmentState();
        recordIdRef.current = null;
        setAnswers({});
        setCurrentQuestionIndex(0);
        setCompletedResult(null);
        setCurrentStep('questionnaire');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  };

  // Retake test from report (in-app confirmation modal)
  const handleRetake = () => {
    setConfirmDialog({
      open: true,
      title: 'Iniciar Novo Teste?',
      message: 'Deseja iniciar um novo teste? Suas respostas atuais em andamento serão substituídas para um novo preenchimento.',
      confirmLabel: 'Iniciar novo teste',
      onConfirm: () => {
        setConfirmDialog((d) => ({ ...d, open: false }));
        resetAssessmentState();
        recordIdRef.current = null;
        setAnswers({});
        setCurrentQuestionIndex(0);
        setCompletedResult(null);
        setCurrentStep('questionnaire');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  };

  // Finalize and calculate assessment from review
  const handleConfirmComplete = () => {
    generateAndSaveResult(answers);
    setCurrentStep('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Update PDI item reflection or completion
  const handleUpdatePDIItem = (id: string, updates: Partial<PDIItem>) => {
    if (!completedResult) return;
    const updatedItems = completedResult.pdiItems.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    const updatedResult = { ...completedResult, pdiItems: updatedItems };
    setCompletedResult(updatedResult);
    savePDIReflections(updatedItems);
    if (recordIdRef.current) {
      persistToComet(updatedResult);
    }
  };

  // Quick populate for Section 14 verification criteria
  const handlePopulateTestData = (scenario: 'all_1' | 'all_5' | 'balanced' | 'mixed') => {
    const mockAnswers: Record<number, LikertValue> = {};

    if (scenario === 'all_1') {
      for (let i = 1; i <= 40; i++) mockAnswers[i] = 1;
    } else if (scenario === 'all_5') {
      for (let i = 1; i <= 40; i++) mockAnswers[i] = 5;
    } else if (scenario === 'balanced') {
      for (let i = 1; i <= 40; i++) mockAnswers[i] = 3;
    } else if (scenario === 'mixed') {
      [4, 4, 3, 4, 3, 4, 3, 3].forEach((v, idx) => {
        mockAnswers[idx + 1] = v as LikertValue;
      });
      [3, 3, 3, 3, 3, 3, 3, 3].forEach((v, idx) => {
        mockAnswers[idx + 9] = v as LikertValue;
      });
      [5, 4, 5, 4, 5, 4, 4, 4].forEach((v, idx) => {
        mockAnswers[idx + 17] = v as LikertValue;
      });
      [2, 2, 3, 2, 2, 3, 2, 2].forEach((v, idx) => {
        mockAnswers[idx + 25] = v as LikertValue;
      });
      [4, 4, 4, 4, 4, 4, 4, 3].forEach((v, idx) => {
        mockAnswers[idx + 33] = v as LikertValue;
      });
    }

    setAnswers(mockAnswers);
    saveAssessmentState({ answers: mockAnswers });
    generateAndSaveResult(mockAnswers);
    setCurrentStep('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const answeredCount = Object.keys(answers).length;
  const activeResult =
    completedResult ||
    (answeredCount === 40 ? buildAssessmentResult(answers) : null);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121316] text-[#111827] dark:text-[#F3F4F6] font-sans selection:bg-orange-500/30 selection:text-orange-900 dark:selection:text-orange-200 transition-colors duration-200">
      {/* Top Header */}
      <Header
        currentStep={currentStep}
        onNavigate={(step) => {
          if (step === 'report') {
            if (answeredCount === 40) {
              handleViewReport();
            }
            return;
          }
          setCurrentStep(step);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onViewReport={handleViewReport}
        onOpenValidationModal={() => setShowValidationModal(true)}
        onExportPDF={() => window.print()}
        answeredCount={answeredCount}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBackToComet={onClose}
      />

      {/* Main Screen Content */}
      <main className="pb-16 print:pb-0">
        {currentStep === 'welcome' && (
          <WelcomeScreen
            participantName={participantName}
            participantRole={participantRole}
            onUpdateParticipant={handleUpdateParticipant}
            onStart={handleStart}
            onViewReport={handleViewReport}
            onReset={handleReset}
            answeredCount={answeredCount}
            onOpenValidationModal={() => setShowValidationModal(true)}
          />
        )}

        {currentStep === 'questionnaire' && (
          <QuestionnaireScreen
            currentIndex={currentQuestionIndex}
            answers={answers}
            onAnswer={handleAnswer}
            onNext={() => {
              if (currentQuestionIndex < QUESTIONS.length - 1) {
                setCurrentQuestionIndex((prev) => prev + 1);
              }
            }}
            onPrev={() => {
              if (currentQuestionIndex > 0) {
                setCurrentQuestionIndex((prev) => prev - 1);
              }
            }}
            onGoToReview={() => setCurrentStep('review')}
            onViewReport={handleViewReport}
          />
        )}

        {currentStep === 'review' && (
          <ReviewScreen
            answers={answers}
            onSelectQuestion={(idx) => {
              setCurrentQuestionIndex(idx);
              setCurrentStep('questionnaire');
            }}
            onAnswerQuick={handleAnswerQuick}
            onConfirmComplete={handleConfirmComplete}
            onBackToQuestions={() => setCurrentStep('questionnaire')}
          />
        )}

        {currentStep === 'report' && activeResult && (
          <ReportScreen
            result={activeResult}
            onUpdatePDIItem={handleUpdatePDIItem}
            onRetake={handleRetake}
            onReviewAnswers={() => setCurrentStep('review')}
            onOpenValidationModal={() => setShowValidationModal(true)}
            theme={theme}
          />
        )}
      </main>

      {/* Mandatory Validation Tests Modal (Section 14) */}
      <ValidationModal
        isOpen={showValidationModal}
        onClose={() => setShowValidationModal(false)}
        onPopulateTestData={handlePopulateTestData}
      />

      {/* In-App Confirmation Dialog (replaces window.confirm) */}
      {confirmDialog.open && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-[#181A20] border border-neutral-200 dark:border-neutral-700 max-w-md w-full rounded-2xl p-6 shadow-2xl transition-colors">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {confirmDialog.title}
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {confirmDialog.message}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDialog((d) => ({ ...d, open: false }))}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 border border-neutral-300 dark:border-neutral-700 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="px-5 py-2 text-xs font-semibold bg-orange-600 hover:bg-orange-500 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IEModule;
