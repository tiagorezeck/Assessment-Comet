import React, { useState, useEffect, useRef } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { DERSResults } from './types/ders';
import { getNormativeBand36 } from './utils/scoring';
import { DERSHeader } from './components/DERSHeader';
import { Questionnaire } from './components/Questionnaire';
import { ResultsReport } from './components/ResultsReport';
import { SelfRegulationGuide } from './components/SelfRegulationGuide';
import { ScientificDoc } from './components/ScientificDoc';
import { HiringCompliance } from './components/HiringCompliance';
import { Sparkles, Target, BookOpen, ShieldAlert } from 'lucide-react';

export interface DERSModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'questionnaire' | 'report' | 'guide' | 'science' | 'compliance';
  initialResult?: DERSResults | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const DERSModule: React.FC<DERSModuleProps> = ({
  currentUser,
  initialViewMode = 'questionnaire',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const [viewMode, setViewMode] = useState<
    'questionnaire' | 'report' | 'guide' | 'science' | 'compliance'
  >(
    initialViewMode === 'report' && initialResult
      ? 'report'
      : initialViewMode || 'questionnaire'
  );

  const [currentResults, setCurrentResults] = useState<DERSResults | null>(initialResult);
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
      setCurrentResults(initialResult);
      if (initialViewMode === 'report') {
        setViewMode('report');
      }
    }
  }, [initialResult, initialViewMode]);

  const persistToComet = (res: DERSResults) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_ders_${Date.now()}`;
    }

    const normative = getNormativeBand36(res.totalScore36);
    const sub = res.subscales;

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'ders',
      testTitle: 'DERS-36 — Escala de Dificuldades na Regulação Emocional',
      participantId: currentUser?.id,
      participantName: res.participantName || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: Math.max(0, 100 - (sub.impulso?.percentage ?? 50)),
        I: Math.max(0, 100 - (sub.clareza?.percentage ?? 50)),
        S: Math.max(0, 100 - (sub.estrategias?.percentage ?? 50)),
        C: Math.max(0, 100 - (sub.consciencia?.percentage ?? 50)),
      },
      primaryStyle: 'S',
      blendKey: `${res.totalScore36}/180 · ${normative.shortLabel}`,
      dersResult: res,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleCompleteTest = (results: DERSResults) => {
    const enriched: DERSResults = {
      ...results,
      participantName: currentUser?.name || results.participantName || 'Participante',
    };
    setCurrentResults(enriched);
    persistToComet(enriched);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveNotes = (updated: DERSResults) => {
    setCurrentResults(updated);
    persistToComet(updated);
  };

  const handleConfirmRetake = () => {
    setShowResetConfirm(false);
    recordIdRef.current = null;
    setCurrentResults(null);
    setViewMode('questionnaire');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPostCompletionView =
    viewMode === 'report' ||
    viewMode === 'guide' ||
    viewMode === 'science' ||
    viewMode === 'compliance';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Clean Header: only Voltar ao COMET + Title */}
      <DERSHeader onBackToComet={onClose} />

      {/* Secondary Sub-navigation inside Report / Post-test views */}
      {isPostCompletionView && (
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 print:hidden">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setViewMode('report')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'report'
                  ? 'bg-teal-500 text-slate-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Relatório &amp; Gráficos (DERS-36)</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('guide')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'guide'
                  ? 'bg-teal-500 text-slate-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Guia de Autorregulação</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('science')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'science'
                  ? 'bg-teal-500 text-slate-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Metodologia Científica</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('compliance')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'compliance'
                  ? 'bg-teal-500 text-slate-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Ética &amp; Compliance</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-16 print:pb-0">
        {viewMode === 'questionnaire' && (
          <Questionnaire
            onComplete={handleCompleteTest}
            initialAnswers={currentResults?.answers || {}}
          />
        )}

        {viewMode === 'report' && currentResults && (
          <ResultsReport
            results={currentResults}
            onSaveNotes={handleSaveNotes}
            onNewTest={() => setShowResetConfirm(true)}
            onOpenGuide={() => {
              setViewMode('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {viewMode === 'report' && !currentResults && (
          <div className="max-w-md mx-auto py-16 text-center space-y-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Nenhum resultado DERS-36 registrado ainda.
            </p>
            <button
              type="button"
              onClick={() => setViewMode('questionnaire')}
              className="px-6 py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold rounded-xl text-xs cursor-pointer"
            >
              Responder às 36 Questões
            </button>
          </div>
        )}

        {viewMode === 'guide' && <SelfRegulationGuide results={currentResults} />}

        {viewMode === 'science' && <ScientificDoc />}

        {viewMode === 'compliance' && <HiringCompliance />}
      </main>

      {/* In-App Confirmation Modal for Retaking Test */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Iniciar Novo Teste DERS-36?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente às 36 questões da Escala de Dificuldades na Regulação
              Emocional? Seu histórico anterior já foi salvo no COMET.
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
                className="px-5 py-2 text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg transition-colors shadow-sm cursor-pointer"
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

export default DERSModule;
