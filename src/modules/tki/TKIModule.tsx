import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { QUESTIONS_30 } from './data/questions30';
import { TKIAssessmentResult, UserProfile } from './types/tki';
import { calculateTKIAssessment } from './engine/tkiScoringEngine';
import { TKIReport } from './components/TKIReport';
import { TKIQuestionCard } from './components/TKIQuestionCard';
import { ProgressBar } from './components/ProgressBar';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

export interface TKIModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'quiz' | 'result';
  initialResult?: TKIAssessmentResult | null;
}

export const TKIModule: React.FC<TKIModuleProps> = ({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'quiz',
  initialResult = null,
}) => {
  const [step, setStep] = useState<'quiz' | 'result'>(initialViewMode);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answersMap, setAnswersMap] = useState<Record<number, 'A' | 'B'>>({});
  const [result, setResult] = useState<TKIAssessmentResult | null>(initialResult);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);

  const handleSelectOption = (questionId: number, option: 'A' | 'B') => {
    const nextAnswers = {
      ...answersMap,
      [questionId]: option,
    };
    setAnswersMap(nextAnswers);

    if (currentQuestionIndex < QUESTIONS_30.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIndex((prev) => Math.min(prev + 1, QUESTIONS_30.length - 1));
      }, 200);
    }
  };

  const handleSubmitTest = () => {
    const userProfile: UserProfile = {
      fullName: currentUser.name || 'Participante',
      email: currentUser.email || '',
      organizationOrRole: currentUser.companyName || currentUser.profissao || '',
      mode: 'local_anonymous',
    };

    const calculated = calculateTKIAssessment(answersMap, userProfile);
    setResult(calculated);

    // Salvar registro de conclusão no COMET
    const record: CompletedTestRecord = {
      id: `rec_tki_${Date.now()}`,
      testType: 'tki',
      testTitle: 'Gestão de Conflitos TKI (Thomas-Kilmann)',
      participantId: currentUser.id,
      participantName: currentUser.name || 'Participante',
      participantEmail: currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round((calculated.scores.competing.rawScore / 12) * 100),
        I: Math.round((calculated.scores.collaborating.rawScore / 12) * 100),
        S: Math.round((calculated.scores.compromising.rawScore / 12) * 100),
        C: Math.round((calculated.scores.avoiding.rawScore / 12) * 100),
      },
      primaryStyle: 'D',
      blendKey: 'TKI',
      tkiResult: calculated,
    };

    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    setStep('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    if (window.confirm('Deseja reiniciar o questionário TKI?')) {
      setAnswersMap({});
      setResult(null);
      setCurrentQuestionIndex(0);
      setStep('quiz');
    }
  };

  const totalAnswered = Object.keys(answersMap).length;
  const canSubmit = totalAnswered === QUESTIONS_30.length;

  if (step === 'quiz') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950 text-slate-100 p-4 sm:p-6 select-none">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <button
              onClick={onClose}
              className="text-xs sm:text-sm font-bold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-indigo-400" />
              <span>Voltar ao Painel COMET</span>
            </button>
            <div className="text-right">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-400 block">
                Gestão de Conflitos TKI
              </span>
              <span className="text-[11px] text-slate-400">
                {totalAnswered} de {QUESTIONS_30.length} respondidas
              </span>
            </div>
          </div>

          <ProgressBar
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={QUESTIONS_30.length}
            answersMap={answersMap}
            onJumpToQuestion={(idx) => setCurrentQuestionIndex(idx)}
          />

          <TKIQuestionCard
            question={QUESTIONS_30[currentQuestionIndex]}
            questionIndex={currentQuestionIndex}
            totalQuestions={QUESTIONS_30.length}
            selectedOption={answersMap[QUESTIONS_30[currentQuestionIndex].id]}
            onSelectOption={handleSelectOption}
            onPrevious={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
            onNext={() => setCurrentQuestionIndex((prev) => Math.min(QUESTIONS_30.length - 1, prev + 1))}
            onSubmit={handleSubmitTest}
            canSubmit={canSubmit}
          />
        </div>
      </div>
    );
  }

  if (step === 'result' && result) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950 text-slate-100 p-4 sm:p-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <button
              onClick={onClose}
              className="text-xs sm:text-sm font-bold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-indigo-400" />
              <span>Voltar ao Painel COMET</span>
            </button>
            <button
              onClick={() => {
                setStep('quiz');
                setCurrentQuestionIndex(0);
              }}
              className="text-xs font-bold text-slate-400 hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Refazer Teste</span>
            </button>
          </div>

          <TKIReport
            result={result}
            onReset={handleReset}
            onExportPDF={() => {
              window.print();
            }}
            isExporting={isExportingPDF}
            webhookStatus="idle"
            onSyncCloud={() => {}}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default TKIModule;
