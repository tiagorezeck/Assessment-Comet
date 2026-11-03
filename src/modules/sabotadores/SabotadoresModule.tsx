import React, { useState, useEffect } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { SaboteursGuideModal } from './components/SaboteursGuideModal';
import { Footer } from './components/Footer';
import { SAMPLE_PROFILE_BALANCED } from './data/sampleProfiles';

export interface SabotadoresModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'welcome' | 'quiz' | 'results';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const SabotadoresModule: React.FC<SabotadoresModuleProps> = ({
  currentUser,
  initialViewMode = 'welcome',
  initialResult,
  onClose,
  onCompleted
}) => {
  const resolvedAnswers: (number | null)[] | null = initialResult?.answers
    ? initialResult.answers
    : initialResult?.sabotadoresResult?.answers
    ? initialResult.sabotadoresResult.answers
    : null;

  const [currentScreen, setCurrentScreen] = useState<'welcome' | 'quiz' | 'results'>(
    resolvedAnswers ? 'results' : initialViewMode
  );

  const [answers, setAnswers] = useState<(number | null)[]>(
    resolvedAnswers || new Array(45).fill(null)
  );

  const [isSample, setIsSample] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [selectedGuideKey, setSelectedGuideKey] = useState<string | undefined>(undefined);

  const handleStartQuiz = () => {
    setIsSample(false);
    setCurrentScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSample = () => {
    setIsSample(true);
    setAnswers([...SAMPLE_PROFILE_BALANCED.answers]);
    setCurrentScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnswer = (index: number, val: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleCompleteQuiz = () => {
    setCurrentScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Salva o teste no banco de dados do COMET
    const rec: CompletedTestRecord = {
      id: `rec_sabotadores_${Date.now()}`,
      testType: 'sabotadores',
      testTitle: 'Diagnóstico de Sabotadores da Mente (Inteligência Positiva)',
      participantId: currentUser?.id,
      participantName: currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: 50,
        I: 50,
        S: 50,
        C: 50
      },
      primaryStyle: 'D',
      blendKey: 'Sabotadores Mapeados',
      sabotadoresResult: {
        answers,
        completedAt: new Date().toISOString()
      }
    };

    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  const handleRetake = () => {
    setAnswers(new Array(45).fill(null));
    setCurrentScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestartFromHeader = () => {
    if (window.confirm('Deseja realmente recomeçar o teste do início? Suas respostas atuais serão limpas.')) {
      setAnswers(new Array(45).fill(null));
      setCurrentScreen('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenGuide = (saboteurKey?: string) => {
    setSelectedGuideKey(saboteurKey);
    setIsGuideOpen(true);
  };

  const handleCloseGuide = () => {
    setIsGuideOpen(false);
    setSelectedGuideKey(undefined);
  };

  const handleNavigateHome = () => {
    setCurrentScreen('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasStarted = answers.some((a) => a !== null);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#faf8f5] text-stone-900 selection:bg-amber-200 selection:text-amber-950 font-sans ${
        currentScreen === 'quiz' ? 'h-screen max-h-screen overflow-hidden' : ''
      }`}
    >
      <Header
        currentScreen={currentScreen}
        onNavigateHome={handleNavigateHome}
        onOpenGuide={() => handleOpenGuide()}
        onRestart={handleRestartFromHeader}
        onLoadSample={handleLoadSample}
        hasStarted={hasStarted}
        onClose={onClose}
      />

      <main className={`flex-1 w-full ${currentScreen === 'quiz' ? 'overflow-hidden flex flex-col justify-center' : ''}`}>
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onStart={handleStartQuiz}
            onOpenGuide={() => handleOpenGuide()}
            onLoadSample={handleLoadSample}
          />
        )}

        {currentScreen === 'quiz' && (
          <QuizScreen
            answers={answers}
            onAnswer={handleAnswer}
            onComplete={handleCompleteQuiz}
            onExit={handleNavigateHome}
            onLoadSample={handleLoadSample}
          />
        )}

        {currentScreen === 'results' && (
          <ResultsScreen
            answers={answers}
            onRetake={handleRetake}
            onOpenGuide={handleOpenGuide}
            isSample={isSample}
          />
        )}
      </main>

      {currentScreen !== 'quiz' && (
        <Footer onOpenGuide={() => handleOpenGuide()} onNavigateHome={handleNavigateHome} />
      )}

      <SaboteursGuideModal
        isOpen={isGuideOpen}
        onClose={handleCloseGuide}
        selectedSaboteurKey={selectedGuideKey}
      />
    </div>
  );
};

export default SabotadoresModule;
