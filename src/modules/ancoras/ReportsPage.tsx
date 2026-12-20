import { memoryStore } from '../database/memoryCloudStore';
/**
 * @license
 * Assessment COMET - Central Unificada de Relatórios
 * Escolhas e Direcionamento de Carreira
 * Reúne em uma página exclusiva:
 * 1. Relatório Integrado (Dossiê Estratégico)
 * 2. Âncoras de Carreira (Edgar Schein)
 * 3. CABIN Interesses Básicos (Su et al.)
 * 4. RIASEC Holland
 */

import React, { useState, useEffect } from 'react';
import IntegratedReportApp from './IntegratedReportApp';
import AncorasReportView from './AncorasReportView';
import CabinApp from './CabinApp';
import RiasecApp from './RiasecApp';
import {
  BookOpen,
  Anchor,
  Compass,
  Target,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import { TestAnswers as RiasecAnswers } from './riasecData';

export type ReportTab = 'integrated' | 'ancoras' | 'cabin' | 'riasec';

interface ReportsPageProps {
  theme: 'light' | 'dark';
  initialTab?: ReportTab;
  activeTab?: ReportTab;
  onBackToAssessments: () => void;
  onStartTest?: (test: 'ancoras' | 'cabin' | 'riasec') => void;
  ancorasRatings: Record<number, number>;
  ancorasBonus: number[];
  cabinAnswers?: Record<number, number>;
  riasecAnswers?: RiasecAnswers;
  onFillAllDemos?: () => void;
  onResetAllData?: () => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  theme,
  initialTab = 'integrated',
  activeTab: controlledActiveTab,
  onBackToAssessments,
  onStartTest,
  ancorasRatings,
  ancorasBonus,
  cabinAnswers: propCabinAnswers,
  riasecAnswers: propRiasecAnswers,
  onFillAllDemos,
  onResetAllData,
}) => {
  const [currentTab, setCurrentTab] = useState<ReportTab>(
    controlledActiveTab || initialTab
  );

  useEffect(() => {
    if (controlledActiveTab) {
      setCurrentTab(controlledActiveTab);
    }
  }, [controlledActiveTab]);

  // Recupera respostas de CABIN e RIASEC do storage se não fornecidas diretamente
  const cabinAnswers: Record<number, number> = propCabinAnswers || (() => {
    try {
      const saved = memoryStore.getItem('comet_cabin_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  })();

  const riasecAnswers: RiasecAnswers = propRiasecAnswers || (() => {
    try {
      const saved = memoryStore.getItem('comet_riasec_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.answers || {};
      }
    } catch {}
    return {};
  })();

  const activeTab = currentTab;
  const setActiveTab = (tab: ReportTab) => setCurrentTab(tab);

  // Status de conclusão de cada teste
  const ancorasDone = Object.keys(ancorasRatings).length >= 40 && ancorasBonus.length > 0;
  const cabinDone = Object.keys(cabinAnswers).length >= 164;
  const riasecDone = Object.keys(riasecAnswers).length >= 12;
  const completedCount = (ancorasDone ? 1 : 0) + (cabinDone ? 1 : 0) + (riasecDone ? 1 : 0);

  const tabs = [
    {
      id: 'integrated' as ReportTab,
      label: 'Relatório Integrado',
      shortLabel: 'Integrado',
      badge: 'Dossiê Estratégico',
      icon: <BookOpen className="w-4 h-4" />,
      isRecommended: true,
      ready: completedCount === 3,
    },
    {
      id: 'ancoras' as ReportTab,
      label: 'Âncoras de Carreira',
      shortLabel: 'Âncoras',
      badge: 'Valores e Motivações',
      icon: <Anchor className="w-4 h-4" />,
      ready: ancorasDone,
    },
    {
      id: 'cabin' as ReportTab,
      label: 'CABIN Interesses',
      shortLabel: 'CABIN',
      badge: 'Atividades e Rotinas',
      icon: <Compass className="w-4 h-4" />,
      ready: cabinDone,
    },
    {
      id: 'riasec' as ReportTab,
      label: 'RIASEC Holland',
      shortLabel: 'RIASEC',
      badge: 'Ambientes Vocacionais',
      icon: <Target className="w-4 h-4" />,
      ready: riasecDone,
    },
  ];

  const p3CentralSwitcher = (
    <div className="flex flex-wrap items-center gap-2 pt-1 print:hidden">
      <button
        type="button"
        onClick={onBackToAssessments}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Voltar aos Questionários</span>
      </button>

      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60">
        {tabs.map((tab) => {
          const isCur = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                isCur
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* 1. RELATÓRIO INTEGRADO */}
      {activeTab === 'integrated' && (
        <IntegratedReportApp
          theme={theme}
          onBackToMain={onBackToAssessments}
          ancorasRatings={ancorasRatings}
          ancorasBonus={ancorasBonus}
          cabinAnswers={cabinAnswers}
          riasecAnswers={riasecAnswers}
          heroExtra={p3CentralSwitcher}
          onNavigateToModule={(mod) => {
            if (mod === 'ancoras') setActiveTab('ancoras');
            else if (mod === 'cabin') setActiveTab('cabin');
            else if (mod === 'riasec') setActiveTab('riasec');
          }}
        />
      )}

      {/* 2. ÂNCORAS DE CARREIRA (INDIVIDUAL) */}
      {activeTab === 'ancoras' && (
        <AncorasReportView
          ratings={ancorasRatings}
          bonus={ancorasBonus}
          theme={theme}
          onClose={onBackToAssessments}
          onStartNew={() => (onStartTest ? onStartTest('ancoras') : onBackToAssessments())}
          onGoToIntegrated={() => setActiveTab('integrated')}
          heroExtra={p3CentralSwitcher}
          summaryBanner={
            !ancorasDone ? (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4 text-xs print:hidden">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Você ainda não concluiu o teste Âncoras de Carreira.
                    </span>
                    <p className="text-slate-500 dark:text-slate-400">
                      Os dados exibidos abaixo são valores padrão ou parciais.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (onStartTest ? onStartTest('ancoras') : onBackToAssessments())}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shrink-0 transition cursor-pointer"
                >
                  Responder Âncoras
                </button>
              </div>
            ) : undefined
          }
        />
      )}

      {/* 3. CABIN INTERESSES BÁSICOS (INDIVIDUAL) */}
      {activeTab === 'cabin' && (
        <div>
          {!cabinDone && (
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-4 print:hidden">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Você ainda não concluiu o teste CABIN (164 atividades).
                    </span>
                    <p className="text-slate-500 dark:text-slate-400">
                      Você pode responder ao questionário para gerar seu resultado real.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (onStartTest ? onStartTest('cabin') : onBackToAssessments())}
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold shrink-0 transition cursor-pointer"
                >
                  Responder CABIN
                </button>
              </div>
            </div>
          )}

          <CabinApp
            onBackToMain={onBackToAssessments}
            initialStep="report"
            heroExtra={p3CentralSwitcher}
          />
        </div>
      )}

      {/* 4. RIASEC HOLLAND (INDIVIDUAL) */}
      {activeTab === 'riasec' && (
        <div>
          {!riasecDone && (
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-4 print:hidden">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Você ainda não concluiu o teste RIASEC (12 blocos).
                    </span>
                    <p className="text-slate-500 dark:text-slate-400">
                      Responda o teste para identificar suas 3 letras dominantes de Holland.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (onStartTest ? onStartTest('riasec') : onBackToAssessments())}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shrink-0 transition cursor-pointer"
                >
                  Responder RIASEC
                </button>
              </div>
            </div>
          )}

          <RiasecApp
            theme={theme}
            onBackToMain={onBackToAssessments}
            initialScreen="result"
            heroExtra={p3CentralSwitcher}
          />
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
