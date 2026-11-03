import React, { useState, useEffect } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { Header } from './components/Header';
import { AssessmentView } from './components/AssessmentView';
import { ReportView } from './components/ReportView';
import { TheoryView } from './components/TheoryView';
import {
  calcularDiagnostico,
  TESTE_AVANCADO_DATA,
  PRESETS_TESTE,
} from './data/assessmentData';

const STORAGE_KEY = 'inventario_apego_respostas_v1';

export interface ApegoModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'test' | 'report' | 'theory';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const ApegoModule: React.FC<ApegoModuleProps> = ({
  currentUser,
  initialViewMode = 'test',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const [respostas, setRespostas] = useState<Record<number, number>>(() => {
    if (initialResult?.answers) return initialResult.answers;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Falha ao restaurar respostas salvas:', e);
    }
    return {};
  });

  const [currentView, setCurrentView] = useState<'test' | 'report' | 'theory'>(
    initialResult ? 'report' : initialViewMode
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(respostas));
    } catch (e) {
      console.error('Falha ao salvar respostas:', e);
    }
  }, [respostas]);

  const handleAnswer = (questionId: number, value: number) => {
    setRespostas((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleLoadPreset = (presetKey: string) => {
    const preset = PRESETS_TESTE[presetKey];
    if (preset) {
      setRespostas(preset.answers);
      setCurrentView('report');
    }
  };

  const handleClear = () => {
    setRespostas({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const diagnostic = calcularDiagnostico(respostas);
  const totalAnswered = Object.keys(respostas).length;
  const isComplete = totalAnswered === TESTE_AVANCADO_DATA.length;

  const handleFinish = () => {
    setCurrentView('report');
    const diag = calcularDiagnostico(respostas);
    const rec: CompletedTestRecord = {
      id: `rec_apego_${Date.now()}`,
      testType: 'apego',
      testTitle: 'Inventário Estendido de Origem Comportamental e Apego',
      participantId: currentUser?.id,
      participantName: currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(((diag.medias.ANXIETY || 3) / 5) * 100),
        I: Math.round(((diag.medias.CLOSE || 3) / 5) * 100),
        S: Math.round(((diag.medias.DEPEND || 3) / 5) * 100),
        C: 75,
      },
      primaryStyle: 'D',
      blendKey: diag.estilo.nome,
      apegoResult: {
        answers: respostas,
        diagnostic: diag,
      },
    };
    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500 selection:text-white transition-colors">
      <div className="no-print bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6 h-16">
        <Header
          currentView={currentView}
          onNavigate={setCurrentView}
          answeredCount={totalAnswered}
          totalQuestions={TESTE_AVANCADO_DATA.length}
          hasCompletedTest={isComplete}
          onReset={handleClear}
        />

        {onClose && (
          <button
            onClick={onClose}
            className="ml-2 px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs hover:bg-slate-800 dark:hover:bg-slate-700 transition cursor-pointer shadow-xs"
          >
            Voltar ao COMET
          </button>
        )}
      </div>

      <main className="flex-1 py-6">
        {currentView === 'test' && (
          <AssessmentView
            respostas={respostas}
            onAnswer={handleAnswer}
            onLoadPreset={handleLoadPreset}
            onClear={handleClear}
            onFinish={handleFinish}
          />
        )}

        {currentView === 'report' && (
          <ReportView
            diagnostic={diagnostic}
            respostas={respostas}
            onEditAnswers={() => setCurrentView('test')}
            onRestartTest={() => {
              if (window.confirm('Tem certeza de que deseja reiniciar o teste do zero?')) {
                handleClear();
                setCurrentView('test');
              }
            }}
          />
        )}

        {currentView === 'theory' && (
          <TheoryView onStartTest={() => setCurrentView('test')} />
        )}
      </main>

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 mt-auto text-xs text-slate-500 dark:text-slate-400 no-print transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Inventário Estendido de Origem Comportamental e Apego
            </span>
            <span className="mx-2">·</span>
            <span>36 Itens Psicométricos</span>
          </div>
          <div className="text-slate-400 dark:text-slate-500">
            Baseado no modelo clínico de apego adulto (Bowlby, Ainsworth e Collins & Read)
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ApegoModule;
