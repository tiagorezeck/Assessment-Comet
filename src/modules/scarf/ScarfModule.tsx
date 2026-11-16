import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { ScarfResponseData } from './types';
import ScarfTestComponent from './ScarfTestComponent';
import ScarfResultComponent from './ScarfResultComponent';
import { AssessmentHeader, getAssessmentConfig } from '../../components/assessment';

export interface ScarfModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'quiz' | 'result';
  initialResult?: ScarfResponseData | null;
}

export const ScarfModule: React.FC<ScarfModuleProps> = ({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'quiz',
  initialResult = null,
}) => {
  const config = getAssessmentConfig('scarf');
  const [step, setStep] = useState<'quiz' | 'result'>(initialViewMode);
  const [result, setResult] = useState<ScarfResponseData | null>(initialResult);

  const handleTestFinished = (resultData: ScarfResponseData) => {
    setResult(resultData);

    const record: CompletedTestRecord = {
      id: `rec_scarf_${Date.now()}`,
      testType: 'scarf',
      testTitle: 'SCARF — Mapa de Sensibilidade Social',
      participantId: currentUser.id,
      participantName: resultData.name || currentUser.name || 'Participante',
      participantEmail: resultData.email || currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(((resultData.scores.status ?? 0) / 30) * 100),
        I: Math.round(((resultData.scores.relacionamento ?? 0) / 30) * 100),
        S: Math.round(((resultData.scores.certeza ?? 0) / 30) * 100),
        C: Math.round(((resultData.scores.justica ?? 0) / 30) * 100),
      },
      primaryStyle: 'D',
      blendKey: 'SCARF',
      scarfResult: resultData,
    };

    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }
    setStep('result');
  };

  if (step === 'quiz') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <ScarfTestComponent
          currentUser={currentUser}
          onFinish={handleTestFinished}
          onCancel={onClose}
        />
      </div>
    );
  }

  if (step === 'result' && result) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors flex flex-col">
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          onExit={onClose}
          isReportMode
          accentColor={config.accentColor}
        />
        <div className="flex-1">
          <ScarfResultComponent data={result} onBackToComet={onClose} />
        </div>
      </div>
    );
  }

  return null;
};

export default ScarfModule;
