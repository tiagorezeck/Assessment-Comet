import React, { useState } from 'react';
import TemperamentoGate from './TemperamentoGate';
import TesteDeTemperamentoPage from './TesteDeTemperamentoPage';
import TemperamentResultComponent from './TemperamentResultComponent';
import { Scores, ClienteData } from './types';
import { toPercentages } from './temperamentosScores';
import { saveCompletedTest } from '../../auth/authStore';
import { AuthUser, CompletedTestRecord } from '../../../types/auth';

export interface TemperamentModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'gate' | 'quiz' | 'result';
  initialScores?: Scores | null;
  initialClientData?: Partial<ClienteData>;
}

/**
 * Contêiner principal do módulo original de Teste de Temperamentos.
 * Encapsula o fluxo do repositório original:
 * 1. Página Inicial (Gate de boas-vindas e identificação)
 * 2. Questionário Completo (40 blocos de Forças e Fraquezas)
 * 3. Relatório Oficial de Resultados dos 4 Temperamentos
 *
 * Garante o isolamento completo da lógica original enquanto persiste os
 * resultados de forma compatível e segura no Assessment COMET (Fase 05).
 */
export default function TemperamentModule({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'gate',
  initialScores = null,
  initialClientData,
}: TemperamentModuleProps) {
  const [step, setStep] = useState<'gate' | 'quiz' | 'result'>(initialViewMode);
  const [cliente, setCliente] = useState<ClienteData>({
    nome: initialClientData?.nome || currentUser.name || '',
    email: initialClientData?.email || currentUser.email || '',
    telefone: initialClientData?.telefone || '',
    createdAt: initialClientData?.createdAt || Date.now(),
  });
  const [finalScores, setFinalScores] = useState<Scores | null>(initialScores);

  // 1. Passo do Gate (Página Inicial original)
  const handleGateProceed = (data: ClienteData) => {
    setCliente(data);
    setStep('quiz');
  };

  // 2. Conclusão do Questionário original
  const handleQuizFinish = (scores: Scores) => {
    setFinalScores(scores);
    const percentages = toPercentages(scores);

    // Identifica o temperamento dominante original
    const sorted = Object.entries(percentages) as Array<[keyof Scores, number]>;
    sorted.sort((a, b) => b[1] - a[1]);
    const dominant = sorted[0][0];

    // Mapeamento limpo para o registro do COMET (D=Colérico, I=Sanguíneo, S=Fleumático, C=Melancólico)
    const primaryStyle =
      dominant === 'colerico' ? 'D' : dominant === 'sanguineo' ? 'I' : dominant === 'fleumatico' ? 'S' : 'C';

    const record: CompletedTestRecord = {
      id: `rec_temperamento_${Date.now()}`,
      testType: 'temperamento',
      testTitle: 'Matriz Temperamental & Tipologias',
      participantId: currentUser.id,
      participantName: cliente.nome || currentUser.name || 'Participante',
      participantEmail: cliente.email || currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(percentages.colerico),
        I: Math.round(percentages.sanguineo),
        S: Math.round(percentages.fleumatico),
        C: Math.round(percentages.melancolico),
      },
      primaryStyle,
      blendKey: `${primaryStyle}S`,
    };

    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }
    setStep('result');
  };

  // 3. Tela de Resultados Oficial Original
  if (step === 'result' && finalScores) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <TemperamentResultComponent
          scores={finalScores}
          clienteNome={cliente.nome || currentUser.name || 'Participante'}
          dataRealizacao={new Date().toLocaleDateString('pt-BR')}
          onBackToComet={onClose}
          onRetakeTest={() => setStep(initialViewMode === 'quiz' ? 'quiz' : 'gate')}
        />
      </div>
    );
  }

  // 2. Questionário Original
  if (step === 'quiz') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <TesteDeTemperamentoPage
          cliente={cliente}
          onFinish={handleQuizFinish}
          onBack={initialViewMode === 'quiz' ? onClose : () => setStep('gate')}
        />
      </div>
    );
  }

  // 1. Página Inicial / Gate Original
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
      <TemperamentoGate
        defaultName={currentUser.name}
        defaultEmail={currentUser.email || ''}
        onProceed={handleGateProceed}
        onBackToComet={onClose}
      />
    </div>
  );
}
