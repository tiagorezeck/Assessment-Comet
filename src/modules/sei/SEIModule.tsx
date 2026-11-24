import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { LocaleProvider } from './context/LocaleContext';
import UnifiedQuizRunner, { SeiBlockTimings } from './components/UnifiedQuizRunner';
import ComparisonView from './components/ComparisonView';
import VarkResultView from './components/VarkResultView';
import KolbResultView from './components/KolbResultView';
import GardnerResultView from './components/GardnerResultView';
import { getSavedResults } from './lib/storage';
import { VarkScores, KolbScores, GardnerScores } from './lib/scoring';
import { ModelType } from './data/quizData';
import { ArrowLeft, RotateCcw } from 'lucide-react';

export interface SEIModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'quiz' | 'result';
  initialResult?: any;
}

const SEIModuleContent: React.FC<SEIModuleProps> = ({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'quiz',
  initialResult,
}) => {
  const [viewMode, setViewMode] = useState<'quiz' | 'result'>(initialViewMode);
  const [activeModel, setActiveModel] = useState<ModelType | 'comparison'>('comparison');
  const [activeSeiResult, setActiveSeiResult] = useState<any>(initialResult);
  const [sessionTimings, setSessionTimings] = useState<SeiBlockTimings | undefined>(
    initialResult?.timings
  );

  const handleQuizComplete = (timings?: SeiBlockTimings) => {
    // Collect saved results
    const saved = getSavedResults();
    const savedVark = saved.find((r) => r.model === 'vark');
    const savedKolb = saved.find((r) => r.model === 'kolb');
    const savedGardner = saved.find((r) => r.model === 'gardner');

    const resolvedTimings: SeiBlockTimings | undefined = timings || (
      savedVark?.durationSeconds !== undefined ||
      savedKolb?.durationSeconds !== undefined ||
      savedGardner?.durationSeconds !== undefined
        ? {
            varkSeconds: savedVark?.durationSeconds || 0,
            kolbSeconds: savedKolb?.durationSeconds || 0,
            gardnerSeconds: savedGardner?.durationSeconds || 0,
            totalSeconds:
              (savedVark?.durationSeconds || 0) +
              (savedKolb?.durationSeconds || 0) +
              (savedGardner?.durationSeconds || 0),
          }
        : undefined
    );
    setSessionTimings(resolvedTimings);

    const record: CompletedTestRecord = {
      id: `rec_sei_${Date.now()}`,
      testType: 'sei',
      testTitle: 'SEI 360° — Sensorial, Experiencial e Inteligências',
      participantId: currentUser.id,
      participantName: currentUser.name || 'Participante',
      participantEmail: currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: 80,
        I: 75,
        S: 70,
        C: 85,
      },
      primaryStyle: 'I',
      blendKey: 'SEI',
      seiResult: {
        varkKey: savedVark?.resultKey || 'BALANCED',
        varkScores: (savedVark?.scores as VarkScores) || { V: 5, A: 5, R: 5, K: 5 },
        kolbKey: savedKolb?.resultKey || 'DIVERGER',
        kolbScores: (savedKolb?.scores as KolbScores) || { CE: 5, RO: 5, AC: 5, AE: 5 },
        gardnerKeys: savedGardner?.resultKey ? savedGardner.resultKey.split(',') : ['LOG', 'SPA'],
        gardnerScores: (savedGardner?.scores as GardnerScores) || { LOG: 4, LIN: 3, SPA: 4, MUS: 3, KIN: 3, INTER: 4, INTRA: 4 },
        ...(resolvedTimings ? { timings: resolvedTimings } : {}),
      },
    };

    setActiveSeiResult(record.seiResult);
    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }
    setViewMode('result');
    setActiveModel('comparison');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const savedResults = getSavedResults();
  const savedVark = savedResults.find((r) => r.model === 'vark');
  const savedKolb = savedResults.find((r) => r.model === 'kolb');
  const savedGardner = savedResults.find((r) => r.model === 'gardner');

  const varkScores: VarkScores =
    (activeSeiResult?.varkScores as VarkScores) ||
    (savedVark?.scores as VarkScores) ||
    { V: 7, A: 3, R: 4, K: 6 };
  const varkKey = activeSeiResult?.varkKey || savedVark?.resultKey || 'BALANCED';

  const kolbScores: KolbScores =
    (activeSeiResult?.kolbScores as KolbScores) ||
    (savedKolb?.scores as KolbScores) ||
    { CE: 5, RO: 5, AC: 5, AE: 5 };
  const kolbKey = activeSeiResult?.kolbKey || savedKolb?.resultKey || 'DIVERGER';

  const gardnerScores: GardnerScores =
    (activeSeiResult?.gardnerScores as GardnerScores) ||
    (savedGardner?.scores as GardnerScores) || {
      LOG: 4.5, LIN: 3.5, SPA: 4.0, MUS: 3.0, KIN: 3.5, INTER: 4.0, INTRA: 4.2
    };
  const gardnerKeys: string[] =
    Array.isArray(activeSeiResult?.gardnerKeys) && activeSeiResult.gardnerKeys.length > 0
      ? activeSeiResult.gardnerKeys
      : savedGardner
      ? savedGardner.resultKey.split(',')
      : ['LOG', 'SPA'];

  if (viewMode === 'quiz') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <UnifiedQuizRunner
          userId={currentUser.id}
          participantName={currentUser.name}
          onComplete={handleQuizComplete}
          onExit={onClose}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            onClick={onClose}
            className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Painel COMET</span>
          </button>
          <button
            onClick={() => setViewMode('quiz')}
            className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Refazer Diagnóstico SEI</span>
          </button>
        </div>

        {/* Model Result View Switcher */}
        {activeModel === 'comparison' && (
          <ComparisonView
            timings={sessionTimings}
            initialResult={activeSeiResult}
            onSelectModel={(model) => {
              if (model === 'unified') {
                setViewMode('quiz');
              } else {
                setActiveModel(model);
              }
            }}
          />
        )}

        {activeModel === 'vark' && (
          <VarkResultView
            resultKey={varkKey}
            scores={varkScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        )}

        {activeModel === 'kolb' && (
          <KolbResultView
            resultKey={kolbKey}
            scores={kolbScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        )}

        {activeModel === 'gardner' && (
          <GardnerResultView
            resultTypes={gardnerKeys as any}
            scores={gardnerScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        )}
      </div>
    </div>
  );
};

export const SEIModule: React.FC<SEIModuleProps> = (props) => (
  <LocaleProvider>
    <SEIModuleContent {...props} />
  </LocaleProvider>
);

export default SEIModule;
