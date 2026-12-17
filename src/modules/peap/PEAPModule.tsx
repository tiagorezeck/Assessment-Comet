import React, { useState, useEffect, useRef } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { ParticipantData } from './types/assessment';
import { ASQUserAnswer } from './types/pcq_asq';
import { UnifiedCometReport } from './types/unified';
import { calculateUnifiedCometReport } from './utils/unified_scoring';
import { PEAPHeader } from './components/PEAPHeader';
import { UnifiedPresentationView } from './components/UnifiedPresentationView';
import { ProcessingView } from './components/ProcessingView';
import { UnifiedReportView } from './components/UnifiedReportView';
import { AuditModal } from './components/AuditModal';

export interface PEAPModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'testing' | 'report';
  initialResult?: UnifiedCometReport | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const PEAPModule: React.FC<PEAPModuleProps> = ({
  currentUser,
  initialViewMode = 'testing',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const [viewMode, setViewMode] = useState<'testing' | 'processing' | 'report'>(
    initialViewMode === 'report' && initialResult ? 'report' : 'testing'
  );
  const [currentReport, setCurrentReport] = useState<UnifiedCometReport | null>(initialResult);
  const [pendingAnswers, setPendingAnswers] = useState<{
    pScale: Record<number, number>;
    elot: Record<number, number>;
    pcq24: Record<number, number>;
    asq: Record<number, ASQUserAnswer>;
  } | null>(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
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
      setCurrentReport(initialResult);
      if (initialViewMode === 'report') {
        setViewMode('report');
      }
    }
  }, [initialResult, initialViewMode]);

  const participant: ParticipantData = {
    name: currentUser?.name || 'Participante',
    email: currentUser?.email || '',
    role: currentUser?.profissao || 'Geral',
    organization:
      currentUser?.companyName ||
      (currentUser?.role === 'empresa' ? 'Módulo Corporativo' : 'Avaliação Individual'),
  };

  const persistToComet = (res: UnifiedCometReport) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_peap_${Date.now()}`;
    }

    const posPct = Math.round(((res.module1Report.positivity.meanScore - 1) / 4) * 100);
    const optPct = Math.round(((res.module1Report.optimism.meanScore - 1) / 4) * 100);
    const psyCapPct = Math.round(((res.module2Report.pcqReport.meanScoreTotal - 1) / 5) * 100);
    const asqPct = Math.max(
      0,
      Math.min(100, Math.round(((res.module2Report.asqReport.scores.compositeTotal + 6) / 12) * 100))
    );

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'peap',
      testTitle: 'PEAP — Mentalidade de Realização Pessoal',
      participantId: currentUser?.id,
      participantName: res.participant.name || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.calculatedAt || new Date().toISOString(),
      scores: {
        D: posPct,
        I: optPct,
        S: psyCapPct,
        C: asqPct,
      },
      primaryStyle: 'I',
      blendKey: `${Math.round(res.unifiedAnalysis.globalMindsetIndex)}% · ${res.unifiedAnalysis.globalMindsetLabel}`,
      peapResult: res,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleCompleteTest = (answers: {
    pScale: Record<number, number>;
    elot: Record<number, number>;
    pcq24: Record<number, number>;
    asq: Record<number, ASQUserAnswer>;
  }) => {
    setPendingAnswers(answers);
    setViewMode('processing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishProcessing = () => {
    if (!pendingAnswers) return;
    const report = calculateUnifiedCometReport(pendingAnswers, participant);
    setCurrentReport(report);
    persistToComet(report);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmRetake = () => {
    setShowResetConfirm(false);
    recordIdRef.current = null;
    setPendingAnswers(null);
    setCurrentReport(null);
    setViewMode('testing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {viewMode === 'processing' && <PEAPHeader onBackToComet={onClose} />}

      <main
        className={
          viewMode === 'testing'
            ? 'flex-1 min-h-0 flex flex-col print:pb-0'
            : viewMode === 'report'
            ? 'flex-1 print:pb-0'
            : 'flex-1 pb-16 print:pb-0'
        }
      >
        {viewMode === 'testing' && (
          <UnifiedPresentationView
            participant={participant}
            userId={currentUser?.id}
            initialAnswers={currentReport?.answers}
            onComplete={handleCompleteTest}
            onCancel={onClose}
          />
        )}

        {viewMode === 'processing' && <ProcessingView onComplete={handleFinishProcessing} />}

        {viewMode === 'report' && currentReport && (
          <UnifiedReportView
            report={currentReport}
            onNewAssessment={() => setShowResetConfirm(true)}
            onOpenAudit={() => setShowAuditModal(true)}
            onClose={onClose}
          />
        )}

        {viewMode === 'report' && !currentReport && (
          <div className="max-w-md mx-auto py-16 text-center space-y-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Nenhum resultado PEAP registrado ainda.
            </p>
            <button
              type="button"
              onClick={() => setViewMode('testing')}
              className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              Iniciar Avaliação PEAP
            </button>
          </div>
        )}
      </main>

      <AuditModal isOpen={showAuditModal} onClose={() => setShowAuditModal(false)} />

      {/* In-App Confirmation Modal for Retaking Test */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Refazer Avaliação PEAP?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente às 4 etapas do PEAP (Mentalidade de Realização: P-Scale,
              ELOT, ASQ e PCQ-24)? Seu histórico anterior já foi salvo no COMET.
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
                className="px-5 py-2 text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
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

export default PEAPModule;
