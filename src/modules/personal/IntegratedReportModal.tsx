import React from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { IntegratedReportModal as BaseIntegratedReportModal } from '../../components/integrated-report/IntegratedReportModal';

interface IntegratedReportModalProps {
  tests: CompletedTestRecord[];
  userName: string;
  companyName?: string;
  currentUser?: AuthUser;
  onClose: () => void;
  onOpenDiscReport?: (record: CompletedTestRecord) => void;
}

export const IntegratedReportModal: React.FC<IntegratedReportModalProps> = ({
  tests,
  userName,
  companyName,
  currentUser,
  onClose,
}) => {
  const user: AuthUser = currentUser || {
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
