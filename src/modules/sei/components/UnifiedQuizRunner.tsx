/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LearnerType Brasil - Questionário Unificado SEI 360° (75 Questões em 3 Blocos)
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useLocale } from '../context/LocaleContext';
import {
  varkQuestions,
  kolbQuestions,
  gardnerQuestions,
  VarkModality,
  KolbDimension,
  likertScale,
} from '../data/quizData';
import {
  calculateVarkScores,
  determineVarkResult,
  calculateKolbScores,
  determineKolbResult,
  calculateGardnerScores,
  determineGardnerResult,
  getVarkResultProfile,
  getKolbResultProfile,
  getGardnerResultProfile,
  localize,
} from '../lib/scoring';
import { saveResult, clearQuizProgress } from '../lib/storage';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  QuestionnaireShell,
  getAssessmentConfig,
  useAssessmentTimer,
  loadCompletedBlocks,
  saveCompletedBlock,
  clearCompletedBlocks,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';
import {
  CheckCircle2,
  Sparkles,
  Award,
  HelpCircle,
  Brain,
  Coffee,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export interface SeiBlockTimings {
  varkSeconds: number;
  kolbSeconds: number;
  gardnerSeconds: number;
  totalSeconds: number;
}

interface UnifiedQuizRunnerProps {
  userId?: string;
  participantName?: string;
  onComplete: (timings?: SeiBlockTimings) => void;
  onExit: () => void;
}

interface SeiSavedBlocks {
  varkAnswers: VarkModality[];
  varkElapsedSeconds?: number;
  kolbAnswers: KolbDimension[];
  kolbElapsedSeconds?: number;
}

function formatDurationMMSS(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function UnifiedQuizRunner({
  userId,
  participantName,
  onComplete,
  onExit,
}: UnifiedQuizRunnerProps) {
  const { locale, t } = useLocale();
  const seiConfig = getAssessmentConfig('sei');
  const varkConfig = getAssessmentConfig('sei-vark');
  const kolbConfig = getAssessmentConfig('sei-kolb');
  const gardnerConfig = getAssessmentConfig('sei-gardner');
  const totalQuestions = 75; // 20 VARK + 20 KOLB + 35 GARDNER

  const initialBlocks = useMemo(
    () => loadCompletedBlocks<SeiSavedBlocks>(userId, 'sei'),
    [userId]
  );

  const hasSavedVark =
    Array.isArray(initialBlocks.varkAnswers) && initialBlocks.varkAnswers.length === 20;
  const hasSavedKolb =
    hasSavedVark &&
    Array.isArray(initialBlocks.kolbAnswers) &&
    initialBlocks.kolbAnswers.length === 20;

  const initialBlockStartIndex = hasSavedKolb ? 40 : hasSavedVark ? 20 : 0;

  const [introDone, setIntroDone] = useState<boolean>(false);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [tooFastInfo, setTooFastInfo] = useState<{ elapsed: number; minReq: number }>({
    elapsed: 0,
    minReq: 0,
  });

  const [currentIndex, setCurrentIndex] = useState<number>(initialBlockStartIndex);
  const [varkAnswers, setVarkAnswers] = useState<(VarkModality | null)[]>(() =>
    hasSavedVark ? [...initialBlocks.varkAnswers!] : new Array(20).fill(null)
  );
  const [kolbAnswers, setKolbAnswers] = useState<(KolbDimension | null)[]>(() =>
    hasSavedKolb ? [...initialBlocks.kolbAnswers!] : new Array(20).fill(null)
  );
  const [gardnerAnswers, setGardnerAnswers] = useState<(number | string | null)[]>(() =>
    new Array(35).fill(null)
  );
  const [varkElapsedSeconds, setVarkElapsedSeconds] = useState<number>(
    () => initialBlocks.varkElapsedSeconds || 0
  );
  const [kolbElapsedSeconds, setKolbElapsedSeconds] = useState<number>(
    () => initialBlocks.kolbElapsedSeconds || 0
  );
  const [activeBreakModal, setActiveBreakModal] = useState<'block1' | 'block2' | null>(null);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(
    () => new Set([initialBlockStartIndex])
  );
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  const savedBlockLabels = useMemo(() => {
    const out: string[] = [];
    if (hasSavedVark || currentIndex >= 20) out.push('Bloco 1: VARK (20)');
    if (hasSavedKolb || currentIndex >= 40) out.push('Bloco 2: Kolb (20)');
    return out;
  }, [hasSavedVark, hasSavedKolb, currentIndex]);

  const currentBlockIndex = currentIndex < 20 ? 1 : currentIndex < 40 ? 2 : 3;
  const lockedBeforeIndex = currentBlockIndex === 1 ? 0 : currentBlockIndex === 2 ? 20 : 40;
  const activeBlockConfig =
    currentBlockIndex === 1 ? varkConfig : currentBlockIndex === 2 ? kolbConfig : gardnerConfig;

  const introConfig = useMemo(() => {
    if (hasSavedKolb) return gardnerConfig;
    if (hasSavedVark) return kolbConfig;
    return seiConfig;
  }, [hasSavedKolb, hasSavedVark, gardnerConfig, kolbConfig, seiConfig]);

  const resetCurrentUnfinishedBlock = () => {
    setValidationNotice(null);
    if (currentBlockIndex === 1) {
      setVarkAnswers(new Array(20).fill(null));
      setCurrentIndex(0);
      setVisitedIndices(new Set([0]));
    } else if (currentBlockIndex === 2) {
      setKolbAnswers(new Array(20).fill(null));
      setCurrentIndex(20);
      setVisitedIndices(new Set([20]));
    } else {
      setGardnerAnswers(new Array(35).fill(null));
      setCurrentIndex(40);
      setVisitedIndices(new Set([40]));
    }
  };

  const handleTimeout = () => {
    resetCurrentUnfinishedBlock();
    setStatusModal('expired');
  };

  const {
    secondsLeft,
    validateCompletionTime,
    resetTimer,
  } = useAssessmentTimer({
    maxSeconds: activeBlockConfig.maxSeconds,
    minElapsedSeconds: activeBlockConfig.minElapsedSeconds,
    active: introDone && !statusModal && !activeBreakModal,
    onExpire: handleTimeout,
  });

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  // Clear legacy partial localStorage so unfinished blocks never leak
  useEffect(() => {
    clearQuizProgress('unified_sei');
  }, []);

  const blockQuestionNum =
    currentBlockIndex === 1
      ? currentIndex + 1
      : currentBlockIndex === 2
      ? currentIndex - 19
      : currentIndex - 39;

  const blockTotalCount = currentBlockIndex === 1 ? 20 : currentBlockIndex === 2 ? 20 : 35;

  const currentVarkQ = currentBlockIndex === 1 ? varkQuestions[currentIndex] : null;
  const currentKolbQ = currentBlockIndex === 2 ? kolbQuestions[currentIndex - 20] : null;
  const currentGardnerQ = currentBlockIndex === 3 ? gardnerQuestions[currentIndex - 40] : null;

  const currentAnswer =
    currentBlockIndex === 1
      ? varkAnswers[currentIndex]
      : currentBlockIndex === 2
      ? kolbAnswers[currentIndex - 20]
      : gardnerAnswers[currentIndex - 40];

  const currentOptions = currentVarkQ?.options || currentKolbQ?.options || [];
  const questionIdForSeed = currentVarkQ?.id || currentKolbQ?.id || 'seed';

  const shuffledOptions = useMemo(() => {
    if (!currentOptions || currentOptions.length === 0) return [];
    const opts = [...currentOptions];
    let seed = 0;
    for (let i = 0; i < questionIdForSeed.length; i++) {
      seed = (seed << 5) - seed + questionIdForSeed.charCodeAt(i);
      seed |= 0;
    }
    for (let i = opts.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i + 1));
      const temp = opts[i];
      opts[i] = opts[j];
      opts[j] = temp;
    }
    return opts;
  }, [currentOptions, questionIdForSeed]);

  const isAnsweredAt = (idx0: number): boolean => {
    if (idx0 < 20) return varkAnswers[idx0] !== null;
    if (idx0 < 40) return kolbAnswers[idx0 - 20] !== null;
    return gardnerAnswers[idx0 - 40] !== null;
  };

  const questionStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        totalQuestions,
        currentIndex,
        visitedIndices,
        isAnsweredAt,
        lockedBeforeIndex
      ),
    [totalQuestions, currentIndex, visitedIndices, varkAnswers, kolbAnswers, gardnerAnswers, lockedBeforeIndex]
  );

  const handleJumpToQuestion = (targetIdx0: number) => {
    const blockEnd = currentBlockIndex === 1 ? 19 : currentBlockIndex === 2 ? 39 : 74;
    if (targetIdx0 < lockedBeforeIndex || targetIdx0 > blockEnd) return;
    clearAdvanceTimer();
    setValidationNotice(null);
    setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, targetIdx0));
    setCurrentIndex(targetIdx0);
  };

  const handleSelectVark = (tag: VarkModality) => {
    setValidationNotice(null);
    const next = [...varkAnswers];
    next[currentIndex] = tag;
    setVarkAnswers(next);
    clearAdvanceTimer();
    if (currentIndex < 19) {
      const targetNext = currentIndex + 1;
      advanceTimerRef.current = setTimeout(() => {
        setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, targetNext));
        setCurrentIndex(targetNext);
      }, 180);
    }
  };

  const handleSelectKolb = (tag: KolbDimension) => {
    setValidationNotice(null);
    const next = [...kolbAnswers];
    next[currentIndex - 20] = tag;
    setKolbAnswers(next);
    clearAdvanceTimer();
    if (currentIndex < 39) {
      const targetNext = currentIndex + 1;
      advanceTimerRef.current = setTimeout(() => {
        setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, targetNext));
        setCurrentIndex(targetNext);
      }, 180);
    }
  };

  const handleSelectGardner = (val: number | string) => {
    setValidationNotice(null);
    const next = [...gardnerAnswers];
    next[currentIndex - 40] = val;
    setGardnerAnswers(next);
    clearAdvanceTimer();
    if (currentIndex < totalQuestions - 1) {
      const targetNext = currentIndex + 1;
      advanceTimerRef.current = setTimeout(() => {
        setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, targetNext));
        setCurrentIndex(targetNext);
      }, 180);
    }
  };

  const handleNext = () => {
    setValidationNotice(null);
    if (currentIndex === 19) {
      const missingIdx = varkAnswers.findIndex((a) => a === null);
      if (missingIdx >= 0) {
        setValidationNotice(
          `Há questões puladas no Bloco 1 (VARK). Direcionando para a questão ${missingIdx + 1}.`
        );
        setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, missingIdx));
        setCurrentIndex(missingIdx);
        return;
      }

      const varkTimeCheck = validateCompletionTime(varkConfig.minElapsedSeconds);
      if (!varkTimeCheck.valid) {
        setTooFastInfo({
          elapsed: varkTimeCheck.elapsedSeconds,
          minReq: varkTimeCheck.minRequiredSeconds,
        });
        setStatusModal('too_fast');
        return;
      }

      const vScores = calculateVarkScores(varkAnswers);
      const vResKey = determineVarkResult(vScores);
      const vProfile = getVarkResultProfile(vResKey);
      saveResult('vark', vResKey, localize(vProfile.title, locale), vScores, varkTimeCheck.elapsedSeconds);

      setVarkElapsedSeconds(varkTimeCheck.elapsedSeconds);
      saveCompletedBlock<SeiSavedBlocks, 'varkAnswers'>(
        userId,
        'sei',
        'varkAnswers',
        varkAnswers as VarkModality[]
      );
      saveCompletedBlock<SeiSavedBlocks, 'varkElapsedSeconds'>(
        userId,
        'sei',
        'varkElapsedSeconds',
        varkTimeCheck.elapsedSeconds
      );
      setActiveBreakModal('block1');
      return;
    }
    if (currentIndex === 39) {
      const missingIdx = kolbAnswers.findIndex((a) => a === null);
      if (missingIdx >= 0) {
        setValidationNotice(
          `Há questões puladas no Bloco 2 (Kolb). Direcionando para a questão ${20 + missingIdx + 1}.`
        );
        setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, 20 + missingIdx));
        setCurrentIndex(20 + missingIdx);
        return;
      }

      const kolbTimeCheck = validateCompletionTime(kolbConfig.minElapsedSeconds);
      if (!kolbTimeCheck.valid) {
        setTooFastInfo({
          elapsed: kolbTimeCheck.elapsedSeconds,
          minReq: kolbTimeCheck.minRequiredSeconds,
        });
        setStatusModal('too_fast');
        return;
      }

      const kScores = calculateKolbScores(kolbAnswers);
      const kResKey = determineKolbResult(kScores);
      const kProfile = getKolbResultProfile(kResKey);
      saveResult('kolb', kResKey, localize(kProfile.title, locale), kScores, kolbTimeCheck.elapsedSeconds);

      setKolbElapsedSeconds(kolbTimeCheck.elapsedSeconds);
      saveCompletedBlock<SeiSavedBlocks, 'kolbAnswers'>(
        userId,
        'sei',
        'kolbAnswers',
        kolbAnswers as KolbDimension[]
      );
      saveCompletedBlock<SeiSavedBlocks, 'kolbElapsedSeconds'>(
        userId,
        'sei',
        'kolbElapsedSeconds',
        kolbTimeCheck.elapsedSeconds
      );
      setActiveBreakModal('block2');
      return;
    }

    if (currentIndex === totalQuestions - 1) {
      const missingIdx = gardnerAnswers.findIndex((a) => a === null);
      if (missingIdx >= 0) {
        setValidationNotice(
          `Há questões puladas no Bloco 3 (Gardner). Direcionando para a questão ${40 + missingIdx + 1}.`
        );
        setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, 40 + missingIdx));
        setCurrentIndex(40 + missingIdx);
        return;
      }
      finishUnifiedQuiz();
    } else {
      setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, currentIndex + 1));
      setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1));
    }
  };

  const finishUnifiedQuiz = () => {
    const timeCheck = validateCompletionTime(gardnerConfig.minElapsedSeconds);
    if (!timeCheck.valid) {
      setTooFastInfo({
        elapsed: timeCheck.elapsedSeconds,
        minReq: timeCheck.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const gardnerElapsed = timeCheck.elapsedSeconds;

    const vScores = calculateVarkScores(varkAnswers);
    const vResKey = determineVarkResult(vScores);
    const vProfile = getVarkResultProfile(vResKey);
    saveResult('vark', vResKey, localize(vProfile.title, locale), vScores, varkElapsedSeconds);

    const kScores = calculateKolbScores(kolbAnswers);
    const kResKey = determineKolbResult(kScores);
    const kProfile = getKolbResultProfile(kResKey);
    saveResult('kolb', kResKey, localize(kProfile.title, locale), kScores, kolbElapsedSeconds);

    const gScores = calculateGardnerScores(gardnerAnswers, gardnerQuestions);
    const gTypes = determineGardnerResult(gScores);
    const gProfile = getGardnerResultProfile(gTypes[0]);
    saveResult('gardner', gTypes.join(','), localize(gProfile.title, locale), gScores, gardnerElapsed);

    const timings: SeiBlockTimings = {
      varkSeconds: varkElapsedSeconds,
      kolbSeconds: kolbElapsedSeconds,
      gardnerSeconds: gardnerElapsed,
      totalSeconds: varkElapsedSeconds + kolbElapsedSeconds + gardnerElapsed,
    };

    clearQuizProgress('unified_sei');
    clearCompletedBlocks(userId, 'sei');
    onComplete(timings);
  };

  const handleBack = () => {
    clearAdvanceTimer();
    setValidationNotice(null);
    const blockStart = currentBlockIndex === 1 ? 0 : currentBlockIndex === 2 ? 20 : 40;
    if (currentIndex > blockStart) {
      setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, currentIndex - 1));
      setCurrentIndex((prev) => prev - 1);
    }
  };

  useEffect(() => {
    if (!introDone || statusModal || activeBreakModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      const upper = e.key.toUpperCase();
      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(upper);

      if (currentBlockIndex === 1 || currentBlockIndex === 2) {
        if (letterIdx !== -1 && shuffledOptions[letterIdx]) {
          e.preventDefault();
          const chosen = shuffledOptions[letterIdx];
          if (currentBlockIndex === 1) handleSelectVark(chosen.tag as VarkModality);
          else handleSelectKolb(chosen.tag as KolbDimension);
          return;
        }
      } else if (currentBlockIndex === 3 && currentGardnerQ) {
        if ('options' in currentGardnerQ && Array.isArray(currentGardnerQ.options)) {
          if (letterIdx !== -1 && currentGardnerQ.options[letterIdx]) {
            e.preventDefault();
            handleSelectGardner(currentGardnerQ.options[letterIdx].id);
            return;
          }
        } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
          e.preventDefault();
          handleSelectGardner(Number(e.key));
          return;
        }
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [introDone, statusModal, activeBreakModal, currentIndex, currentBlockIndex, shuffledOptions, currentGardnerQ, varkAnswers, kolbAnswers, gardnerAnswers]);

  const handleRestartAfterInvalid = () => {
    setStatusModal(null);
    resetCurrentUnfinishedBlock();
    setIntroDone(true);
    resetTimer(activeBlockConfig.maxSeconds);
  };

  const answeredInBlock =
    currentBlockIndex === 1
      ? varkAnswers.filter((a) => a !== null).length
      : currentBlockIndex === 2
      ? kolbAnswers.filter((a) => a !== null).length
      : gardnerAnswers.filter((a) => a !== null).length;

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <AssessmentHeader
        testTitle={introDone ? activeBlockConfig.shortTitle : seiConfig.shortTitle}
        subtitle={introDone ? activeBlockConfig.subtitle : seiConfig.subtitle}
        currentStep={introDone ? answeredInBlock : 0}
        totalSteps={introDone ? blockTotalCount : totalQuestions}
        maxSeconds={activeBlockConfig.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={introDone && !statusModal && !activeBreakModal}
        accentColor={seiConfig.accentColor}
        showSubBanner={introDone}
        onExit={() => {
          if (!introDone) {
            onExit();
          } else {
            setStatusModal('confirm_exit');
          }
        }}
      />

      {!introDone ? (
        <AssessmentIntroCard
          config={introConfig}
          participantName={participantName}
          completedBlockLabels={savedBlockLabels}
          onStart={() => {
            setIntroDone(true);
            resetTimer(activeBlockConfig.maxSeconds);
          }}
          onCancel={onExit}
        />
      ) : (
        <div className="flex-1 min-h-0 flex flex-col w-full">
          {/* Block Progress Indicators (compact single strip) */}
          <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-8 pt-1.5 sm:pt-2">
            <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
              <div
                className={`px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl border text-center transition-all ${
                  currentBlockIndex === 1
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : currentIndex >= 20
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-80">
                  Bloco 1 · 20 Qs · 4 min
                  {currentIndex >= 20 && varkElapsedSeconds > 0
                    ? ` (${formatDurationMMSS(varkElapsedSeconds)})`
                    : ''}
                </div>
                <div className="text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 truncate">
                  <span className="truncate">Sensorial (VARK)</span>
                  {currentIndex >= 20 && <Check className="w-3 h-3 shrink-0" />}
                </div>
              </div>

              <div
                className={`px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl border text-center transition-all ${
                  currentBlockIndex === 2
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : currentIndex >= 40
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-80">
                  Bloco 2 · 20 Qs · 4 min
                  {currentIndex >= 40 && kolbElapsedSeconds > 0
                    ? ` (${formatDurationMMSS(kolbElapsedSeconds)})`
                    : ''}
                </div>
                <div className="text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 truncate">
                  <span className="truncate">Experiencial (Kolb)</span>
                  {currentIndex >= 40 && <Check className="w-3 h-3 shrink-0" />}
                </div>
              </div>

              <div
                className={`px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl border text-center transition-all ${
                  currentBlockIndex === 3
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-80">
                  Bloco 3 · 35 Qs · 7 min
                </div>
                <div className="text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 truncate">
                  <span className="truncate">Inteligências (Gardner)</span>
                </div>
              </div>
            </div>
          </div>

          <QuestionnaireShell
            title={`SEI 360° · Bloco ${currentBlockIndex} (${blockQuestionNum}/${blockTotalCount})`}
            subtitle="Sua resposta é muito importante"
            currentIndex={currentIndex + 1}
            totalItems={totalQuestions}
            categoryTag={
              currentBlockIndex === 1
                ? 'Pilar S — Sensorial (VARK)'
                : currentBlockIndex === 2
                ? 'Pilar E — Experiencial (Kolb)'
                : 'Pilar I — Inteligências Múltiplas (Gardner)'
            }
            participantName={participantName || 'Participante'}
            accentColor={seiConfig.accentColor}
            questionStatuses={questionStatuses}
            onJumpToQuestion={handleJumpToQuestion}
            footerNav={
              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={
                    currentIndex === 0 ||
                    (currentBlockIndex === 2 && currentIndex === 20) ||
                    (currentBlockIndex === 3 && currentIndex === 40)
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t('quiz.prevButton')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className={`inline-flex items-center gap-2 px-7 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer ${
                    currentAnswer !== null
                      ? 'bg-pink-600 hover:bg-pink-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {currentIndex === totalQuestions - 1 && <Sparkles className="w-4 h-4" />}
                  <span>
                    {currentIndex === totalQuestions - 1
                      ? 'Concluir SEI 360°'
                      : currentIndex === 19 || currentIndex === 39
                      ? 'Salvar Bloco e Avançar'
                      : currentAnswer !== null
                      ? 'Próxima Pergunta'
                      : 'Pular / Próxima'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            }
          >
            {validationNotice && (
              <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-semibold">
                {validationNotice}
              </div>
            )}

            {/* BLOCK 1 & 2 RENDERING */}
            {(currentBlockIndex === 1 || currentBlockIndex === 2) && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400">
                    Escolha 1 alternativa
                  </span>
                  <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                    Atalhos: [A–D] · [← / →]
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                  {localize((currentVarkQ || currentKolbQ)!.prompt, locale)}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {shuffledOptions.map((option, idx) => {
                    const isSelected = currentAnswer === option.tag;
                    const letter = ['A', 'B', 'C', 'D'][idx];

                    return (
                      <button
                        key={option.id || idx}
                        type="button"
                        onClick={() =>
                          currentBlockIndex === 1
                            ? handleSelectVark(option.tag as VarkModality)
                            : handleSelectKolb(option.tag as KolbDimension)
                        }
                        className={`w-full text-left p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all duration-150 flex items-center justify-between group cursor-pointer ${
                          isSelected
                            ? 'border-pink-500 bg-pink-50/70 dark:bg-pink-950/35 shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1 pr-2">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs transition-colors ${
                              isSelected
                                ? 'bg-pink-600 text-white shadow-sm'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {letter}
                          </div>

                          <span
                            className={`text-xs sm:text-sm leading-snug ${
                              isSelected
                                ? 'font-bold text-slate-900 dark:text-white'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {localize(option.text, locale)}
                          </span>
                        </div>

                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-pink-600 dark:text-pink-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* BLOCK 3 RENDERING */}
            {currentBlockIndex === 3 && currentGardnerQ && (
              <>
                {'options' in currentGardnerQ && Array.isArray(currentGardnerQ.options) ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      <span className="flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Análise Situacional · Escolha 1 opção</span>
                      </span>
                      <span className="hidden sm:inline font-mono text-[11px] font-normal normal-case tracking-normal text-slate-400">
                        Atalhos: [A–D] · [← / →]
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                      {localize(currentGardnerQ.prompt, locale)}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      {currentGardnerQ.options.map((opt, optIdx) => {
                        const optionLetter = String.fromCharCode(65 + optIdx);
                        const isSelected = currentAnswer === opt.id || currentAnswer === opt.tag;
                        const optText = localize(opt.text, locale);

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectGardner(opt.id)}
                            className={`w-full p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                              isSelected
                                ? 'border-pink-500 bg-pink-50/70 dark:bg-pink-950/35 text-slate-900 dark:text-white font-bold shadow-sm'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 pr-2">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-pink-600 text-white'
                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {optionLetter}
                              </div>
                              <span className="text-xs sm:text-sm font-medium leading-snug">
                                {optText}
                              </span>
                            </div>

                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-pink-600 dark:text-pink-400 shrink-0 ml-1" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                        Escala de 1 a 5
                      </span>
                      <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                        Atalhos: [1–5] · [← / →]
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                      "{localize(currentGardnerQ.prompt, locale)}"
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
                      {[1, 2, 3, 4, 5].map((num) => {
                        const isSelected = currentAnswer === num;
                        const labelObj = (likertScale.labels as any)[num];
                        const labelText = localize(labelObj, locale);

                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => handleSelectGardner(num)}
                            className={`w-full py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 transition-all flex flex-row sm:flex-col items-center justify-between sm:justify-center text-center cursor-pointer ${
                              isSelected
                                ? 'border-pink-500 bg-pink-50/70 dark:bg-pink-950/35 text-slate-900 dark:text-white font-bold shadow-sm'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 sm:flex-col sm:gap-1.5">
                              <div
                                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs sm:text-sm transition-colors ${
                                  isSelected
                                    ? 'bg-pink-600 text-white'
                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {num}
                              </div>
                              <span className="text-xs sm:text-[11px] leading-tight text-left sm:text-center font-medium">
                                {labelText}
                              </span>
                            </div>

                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-pink-600 dark:text-pink-400 sm:mt-0.5 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            )}
          </QuestionnaireShell>
        </div>
      )}

      {/* BLOCK 1 & 2 COMPLETION MODALS */}
      {activeBreakModal === 'block1' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                Bloco 1 Salvo (20 / 20) · Tempo: {formatDurationMMSS(varkElapsedSeconds)}
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Pilar S — Canais Sensoriais Finalizado!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Seu Bloco 1 foi salvo automaticamente. Você pode prosseguir para o Bloco 2 agora ou pausar e continuar depois sem perder este resultado.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center gap-3 text-left">
              <Coffee className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold text-slate-900 dark:text-white block">
                  Próxima Etapa: Pilar E — Experiencial (Timer individual: 4 min)
                </span>
                <span>20 questões situacionais sobre o ciclo de aprendizagem de Kolb.</span>
              </div>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveBreakModal(null);
                  setVisitedIndices((prev) => new Set([...prev, 20]));
                  setCurrentIndex(20);
                  resetTimer(kolbConfig.maxSeconds);
                }}
                className="w-full py-3.5 rounded-2xl font-black text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg cursor-pointer transition-colors"
              >
                Iniciar Bloco 2: Pilar Experiencial (20 Qs)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveBreakModal(null);
                  onExit();
                }}
                className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
              >
                Salvar Progresso e Sair por Agora
              </button>
            </div>
          </div>
        </div>
      )}

      {activeBreakModal === 'block2' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                Bloco 2 Salvo (40 / 75) · Tempo do Bloco: {formatDurationMMSS(kolbElapsedSeconds)}
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Pilar E — Ciclo Experiencial Finalizado!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Os Blocos 1 e 2 já estão salvos ({formatDurationMMSS(varkElapsedSeconds + kolbElapsedSeconds)} acumulados). Inicie o Bloco 3 ou retome depois.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/50 flex items-center gap-3 text-left">
              <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="text-xs text-slate-700 dark:text-slate-300">
                <span className="font-bold text-slate-900 dark:text-white block">
                  Etapa Final: Pilar I — Inteligências Múltiplas (Timer individual: 7 min)
                </span>
                <span>35 itens avaliando as 7 competências cognitivas.</span>
              </div>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveBreakModal(null);
                  setVisitedIndices((prev) => new Set([...prev, 40]));
                  setCurrentIndex(40);
                  resetTimer(gardnerConfig.maxSeconds);
                }}
                className="w-full py-3.5 rounded-2xl font-black text-sm text-white bg-pink-600 hover:bg-pink-500 shadow-lg cursor-pointer transition-colors"
              >
                Iniciar Bloco 3: Inteligências Múltiplas (35 Qs)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveBreakModal(null);
                  onExit();
                }}
                className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
              >
                Salvar Progresso e Sair por Agora
              </button>
            </div>
          </div>
        </div>
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={seiConfig.title}
        elapsedSeconds={tooFastInfo.elapsed}
        minRequiredSeconds={tooFastInfo.minReq}
        hasSavedBlocks={savedBlockLabels.length > 0}
        onRestart={handleRestartAfterInvalid}
        onResume={() => setStatusModal(null)}
        onExit={() => {
          setStatusModal(null);
          resetCurrentUnfinishedBlock();
          onExit();
        }}
      />
    </div>
  );
}
