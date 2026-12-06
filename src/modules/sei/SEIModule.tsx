import React, { useMemo, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { LocaleProvider, useLocale } from './context/LocaleContext';
import UnifiedQuizRunner, { SeiBlockTimings } from './components/UnifiedQuizRunner';
import ComparisonView from './components/ComparisonView';
import VarkResultView from './components/VarkResultView';
import KolbResultView from './components/KolbResultView';
import GardnerResultView from './components/GardnerResultView';
import ModelGuideView from './components/ModelGuideView';
import { getSavedResults } from './lib/storage';
import {
  VarkScores,
  KolbScores,
  GardnerScores,
  getVarkResultProfile,
  getKolbResultProfile,
  getGardnerResultProfile,
  localize,
} from './lib/scoring';
import { GardnerIntelligence, ModelType } from './data/quizData';
import { BookOpen, Compass, Eye, Layers, Sparkles } from 'lucide-react';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
} from '../../components/report-standard';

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
  const { locale } = useLocale();
  const [viewMode, setViewMode] = useState<'quiz' | 'result'>(initialViewMode);
  const [activeModel, setActiveModel] = useState<ModelType | 'comparison' | 'guide'>('comparison');
  const [activeSeiResult, setActiveSeiResult] = useState<any>(initialResult);
  const [sessionTimings, setSessionTimings] = useState<SeiBlockTimings | undefined>(
    initialResult?.timings
  );

  const handleQuizComplete = (timings?: SeiBlockTimings) => {
    const saved = getSavedResults();
    const savedVark = saved.find((r) => r.model === 'vark');
    const savedKolb = saved.find((r) => r.model === 'kolb');
    const savedGardner = saved.find((r) => r.model === 'gardner');

    const resolvedTimings: SeiBlockTimings | undefined =
      timings ||
      (savedVark?.durationSeconds !== undefined ||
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
        : undefined);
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
        gardnerScores: (savedGardner?.scores as GardnerScores) || {
          LOG: 4,
          LIN: 3,
          SPA: 4,
          MUS: 3,
          KIN: 3,
          INTER: 4,
          INTRA: 4,
        },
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
    (savedVark?.scores as VarkScores) || { V: 7, A: 3, R: 4, K: 6 };
  const varkKey = activeSeiResult?.varkKey || savedVark?.resultKey || 'BALANCED';

  const kolbScores: KolbScores =
    (activeSeiResult?.kolbScores as KolbScores) ||
    (savedKolb?.scores as KolbScores) || { CE: 5, RO: 5, AC: 5, AE: 5 };
  const kolbKey = activeSeiResult?.kolbKey || savedKolb?.resultKey || 'DIVERGER';

  const gardnerScores: GardnerScores =
    (activeSeiResult?.gardnerScores as GardnerScores) ||
    (savedGardner?.scores as GardnerScores) || {
      LOG: 4.5,
      LIN: 3.5,
      SPA: 4.0,
      MUS: 3.0,
      KIN: 3.5,
      INTER: 4.0,
      INTRA: 4.2,
    };
  const gardnerKeys: GardnerIntelligence[] =
    Array.isArray(activeSeiResult?.gardnerKeys) && activeSeiResult.gardnerKeys.length > 0
      ? (activeSeiResult.gardnerKeys as GardnerIntelligence[])
      : savedGardner
      ? (savedGardner.resultKey.split(',') as GardnerIntelligence[])
      : (['LOG', 'SPA'] as GardnerIntelligence[]);

  const varkProfile = getVarkResultProfile(varkKey);
  const kolbProfile = getKolbResultProfile(kolbKey);
  const gardnerPrimaryProfile = getGardnerResultProfile(gardnerKeys[0] || 'LOG');

  const sections: StandardReportSection[] = useMemo(
    () => [
      {
        id: 'comparison',
        orderLabel: '01',
        label: 'Matriz 360°',
        title: 'Matriz Neuro-Pedagógica SEI 360°',
        subtitle: 'Confluência dos pilares Sensorial (VARK), Experiencial (Kolb) e Inteligências Múltiplas (Gardner).',
        icon: <Layers className="w-4 h-4" />,
        accentColor: '#EC4899',
        render: () => (
          <ComparisonView
            embeddedStandard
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
        ),
      },
      {
        id: 'vark',
        orderLabel: '02',
        label: 'Pilar S · VARK',
        title: 'Pilar Sensorial — Modelo VARK',
        subtitle: 'Mapeamento dos 4 canais sensoriais (Visual, Auditivo, Leitura/Escrita e Cinestésico).',
        icon: <Eye className="w-4 h-4" />,
        accentColor: '#3B82F6',
        render: () => (
          <VarkResultView
            embeddedStandard
            resultKey={varkKey}
            scores={varkScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        ),
      },
      {
        id: 'kolb',
        orderLabel: '03',
        label: 'Pilar E · Kolb',
        title: 'Pilar Experiencial — Ciclo de Kolb',
        subtitle: 'Quadrante dominante de aprendizagem e processamento de experiências.',
        icon: <Compass className="w-4 h-4" />,
        accentColor: '#10B981',
        render: () => (
          <KolbResultView
            embeddedStandard
            resultKey={kolbKey}
            scores={kolbScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        ),
      },
      {
        id: 'gardner',
        orderLabel: '04',
        label: 'Pilar I · Gardner',
        title: 'Pilar das Inteligências Múltiplas',
        subtitle: 'Mapeamento das 7 inteligências e inter-relações de alta sinergia.',
        icon: <Sparkles className="w-4 h-4" />,
        accentColor: '#8B5CF6',
        render: () => (
          <GardnerResultView
            embeddedStandard
            resultTypes={gardnerKeys}
            scores={gardnerScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        ),
      },
      {
        id: 'guide',
        orderLabel: '05',
        label: 'Guia dos Modelos',
        title: 'Guia Metodológico dos 3 Pilares SEI',
        subtitle: 'Fundamentação científica e origem dos modelos VARK (Fleming), Kolb e Inteligências Múltiplas (Gardner).',
        icon: <BookOpen className="w-4 h-4" />,
        accentColor: '#EC4899',
        render: () => <ModelGuideView embedded />,
      },
    ],
    [sessionTimings, activeSeiResult, varkKey, varkScores, kolbKey, kolbScores, gardnerKeys, gardnerScores]
  );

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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <StandardReportShell
        testId="sei"
        testName="SEI 360° — Sensorial, Experiencial e Inteligências"
        instrumentLabel="SEI 360°"
        reportSubtitle="Diagnóstico Neuro-Pedagógico Integrado (VARK · Kolb · Gardner)"
        participantName={currentUser.name || 'Participante'}
        accentHex="#EC4899"
        completeSubtitle="Matriz Integrada SEI 360° · Sensorial, Experiencial e Inteligências Múltiplas"
        pdfFileNamePrefix="Relatorio_Completo_SEI"
        footerLabel="Relatório Completo SEI 360° · Assessment COMET"
        activeTabId={activeModel}
        onTabChange={(tabId) => setActiveModel(tabId as ModelType | 'comparison' | 'guide')}
        onRetake={() => setViewMode('quiz')}
        onClose={onClose}
        sections={sections}
        renderExecutiveSummary={({ isCompleteMode }) => (
          <StandardReportExecutiveHero
            accentHex="#EC4899"
            participantName={currentUser.name || 'Participante'}
            profileCode={`S: ${varkKey} · E: ${kolbKey}`}
            profileTitle={`${localize(varkProfile.title, locale)} | ${localize(kolbProfile.title, locale)}`}
            profileLetters={[
              { letter: 'S', colorHex: '#3B82F6' },
              { letter: 'E', colorHex: '#10B981' },
              { letter: 'I', colorHex: '#8B5CF6' },
            ]}
            scoreBadges={[
              { label: 'Pilar S (VARK)', value: varkKey, colorHex: '#3B82F6' },
              { label: 'Pilar E (Kolb)', value: kolbKey, colorHex: '#10B981' },
              {
                label: 'Pilar I (Top 1)',
                value: `${gardnerKeys[0] || 'LOG'} (${(gardnerScores[gardnerKeys[0] || 'LOG'] || 0).toFixed(1)})`,
                colorHex: '#8B5CF6',
              },
            ]}
            rightVisual={
              <div className="bg-slate-50 dark:bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-slate-200 dark:border-white/15 w-full space-y-2.5 shadow-xs">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-200">
                  Tríade Cognitiva SEI 360°
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
                    <span className="font-bold text-blue-700 dark:text-blue-300 shrink-0">S · Sensorial</span>
                    <span className="font-extrabold text-slate-900 dark:text-white text-right">
                      {localize(varkProfile.title, locale)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
                    <span className="font-bold text-emerald-700 dark:text-emerald-300 shrink-0">E · Experiencial</span>
                    <span className="font-extrabold text-slate-900 dark:text-white text-right">
                      {localize(kolbProfile.title, locale)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
                    <span className="font-bold text-purple-700 dark:text-purple-300 shrink-0">I · Inteligência</span>
                    <span className="font-extrabold text-slate-900 dark:text-white text-right">
                      {localize(gardnerPrimaryProfile.title, locale)}
                    </span>
                  </div>
                </div>
              </div>
            }
            summarySubtitle="Síntese Neuro-Pedagógica Integrada"
            summaryQuote={`VARK ${varkKey} · Kolb ${kolbKey} · Gardner ${gardnerKeys.slice(0, 2).join('+')}`}
            summaryText={(() => {
              const varkAction: Record<string, string> = {
                V: 'captar o conteúdo por esquemas visuais, mapas, gráficos e cores',
                A: 'assimilar explicações em voz alta, debates e trocas faladas',
                R: 'organizar o raciocínio lendo textos claros e escrevendo resumos próprios',
                K: 'aprender colocando a mão na massa com exemplos reais e simulações práticas',
                BALANCED: 'alternar leitura, explicações visuais, diálogo e prática conforme o tema',
              };
              const kolbAction: Record<string, string> = {
                DIVERGER: 'observar experiências de vários ângulos e gerar ideias antes de decidir',
                ASSIMILATOR: 'estruturar conceitos em modelos lógicos coerentes antes de aplicar',
                CONVERGER: 'testar teorias diretamente na solução de problemas técnicos e objetivos',
                ACCOMMODATOR: 'experimentar na prática por tentativa, ajuste rápido e ação imediata',
              };
              const gardnerAction: Record<string, string> = {
                LOG: 'raciocínio lógico, causa e efeito e análise de padrões',
                LIN: 'clareza verbal, escrita estruturada e argumentação',
                SPA: 'visão espacial, organização visual e percepção de conjunto',
                MUS: 'ritmo, cadência e sensibilidade a padrões sonoros',
                KIN: 'coordenação prática, movimento e aprendizagem pelo fazer',
                INTER: 'leitura social, diálogo empático e coordenação com pessoas',
                INTRA: 'autorreflexão, autonomia e alinhamento com valores próprios',
              };
              const topG = gardnerKeys[0] || 'LOG';
              return `Seu mapa SEI 360° combina canal sensorial ${localize(varkProfile.title, locale)} (VARK ${varkKey}), ciclo experiencial ${localize(kolbProfile.title, locale)} (Kolb ${kolbKey}) e inteligência dominante ${localize(gardnerPrimaryProfile.title, locale)}. No dia a dia, você absorve mais rápido ao ${varkAction[varkKey] || varkAction.BALANCED}, processa decisões preferindo ${kolbAction[kolbKey] || kolbAction.CONVERGER} e se destaca por ${gardnerAction[topG] || gardnerAction.LOG}.`;
            })()}
            isCompleteMode={isCompleteMode}
          />
        )}
      />
    </div>
  );
};

export const SEIModule: React.FC<SEIModuleProps> = (props) => (
  <LocaleProvider>
    <SEIModuleContent {...props} />
  </LocaleProvider>
);

export default SEIModule;
