import React from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { IntegratedReportModal as BaseIntegratedReportModal } from '../../components/integrated-report/IntegratedReportModal';

interface IntegratedReportModalProps {
  tests: CompletedTestRecord[];
  userName: string;
  companyName?: string;
  onClose: () => void;
  onOpenDiscReport?: (record: CompletedTestRecord) => void;
}

export const IntegratedReportModal: React.FC<IntegratedReportModalProps> = ({
  tests,
  userName,
  companyName,
  onClose,
}) => {
  // Constrói o usuário mock para o contexto do relatório
  const user = {
    id: tests[0]?.participantId || 'user_active',
    name: userName,
    email: tests[0]?.participantEmail || '',
    role: 'pessoal' as const,
    companyName: companyName,
    profissao: tests[0]?.department,
  };

  return (
    <BaseIntegratedReportModal
      currentUser={user}
      allTests={tests}
      onClose={onClose}
      companyName={companyName}
    />
  );
};

export default IntegratedReportModal;
