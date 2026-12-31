import { memoryStore } from '../database/memoryCloudStore';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Brain,
  Check,
  Compass,
  ExternalLink,
  FileText,
  History,
  Layers,
  Loader2,
  Lock,
  Maximize2,
  MessageSquarePlus,
  Pencil,
  Plus,
  Mic,
  MicOff,
  Minimize2,
  Minus,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Square,
  Target,
  Trash2,
  Unlock,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FONT, SANS } from '../../data/discData';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { AUTH_STORE_EVENT } from '../auth/authStore';
import {
  buildInviteUrl,
  createCompanyTestInviteLink,
  getCompanyTestBalance,
  isTestUnlockedForUser,
  LICENSING_EVENT,
} from '../auth/licensingStore';
import { getTestSummaryById } from '../tests/catalogSummary';
import { IanVisualInsights } from './components/IanVisualInsights';
import { IanAvatarOverlay } from './avatar/IanAvatarOverlay';
import {
  IanBubbleButton,
  IanContextualPrompt,
  resolveContextualPrompt,
} from './avatar/ianContextualEngine';
import { resolveIanVisualState } from './avatar/IanExpressionManager';
import { ianInterfaceObserver } from './avatar/ianInterfaceObserver';
import {
  IanAvatarPosition,
  IanAvatarPreferences,
  loadIanAvatarPreferences,
  saveIanAvatarPreferences,
} from './avatar/ianPositionStore';
import { IanRiveCanvas } from './avatar/IanRiveCanvas';
import { ianVoiceEngine } from './avatar/ianVoiceEngine';
import { INTERACTION_STATE_META } from './avatar/riveContract';
import {
  getIanActiveContextState,
  subscribeIanActiveContext,
} from './ianActiveContextStore';
import { buildIanContextSnapshot } from './ianContextBuilder';
import { sendIanTurn } from './ianEngine';
import {
  addIanMemoryNote,
  clearIanMemoryNotes,
  createNewIanConversation,
  deleteIanMemoryNote,
  deriveConversationTitle,
  loadIanMemoryNotes,
  loadIanUserStore,
  saveIanUserStore,
  setIanMinimizedForSession,
  updateIanMemoryNote,
} from './ianStorage';
import {
  IanAction,
  IanAvatarDirective,
  IanConversation,
  IanDashboardBridge,
  IanMemoryNote,
  IanMessage,
  IanNavigationContext,
  IanRecommendedTest,
  IanUserStoreState,
} from './types';

export interface IanWorkspaceProps extends IanDashboardBridge {
  /** Impede abertura automática se um convite ou fluxo prioritário acabou de disparar um teste */
  suppressAutoOpen?: boolean;
  /** Permite controle externo opcional para abrir o IAN a partir de um botão do painel */
  externalOpenSignal?: number;
  /** Quando true, mantém apenas a presença flutuante + abertura ao clicar (ideal para telas de teste/relatório) */
  floatingOnly?: boolean;
}

interface QuickStartCard {
  id: string;
  title: string;
  prompt: string;
  icon: React.ReactNode;
  managerOnly?: boolean;
}

const QUICK_START_CARDS: QuickStartCard[] = [
  {
    id: 'results',
    title: 'Meus resultados',
    prompt: 'Quero entender meus testes.',
    icon: <FileText className="w-4 h-4 text-[#F26522]" />,
  },
  {
    id: 'development',
    title: 'Meu desenvolvimento',
    prompt: 'Quero descobrir o que preciso melhorar.',
    icon: <Compass className="w-4 h-4 text-[#F26522]" />,
  },
  {
    id: 'pdi',
    title: 'Meu PDI',
    prompt: 'Quero acompanhar minha evolução.',
    icon: <Target className="w-4 h-4 text-[#F26522]" />,
  },
  {
    id: 'people',
    title: 'Gestão de pessoas',
    prompt: 'Quero compreender e desenvolver meu Time.',
    icon: <Users className="w-4 h-4 text-[#F26522]" />,
    managerOnly: true,
  },
];

export const IanWorkspace: React.FC<IanWorkspaceProps> = ({
  currentUser,
  companyId,
  onViewReport,
  onOpenPdi,
  onOpenArea,
  onLaunchTest,
  onOpenMyResults,
  onOpenReportCenter,
  onOpenOffers,
  onNavigateSection,
  onOpenCompanyTestsLinks,
  onOpenProfile360,
  externalContexts,
  navigationContext,
  suppressAutoOpen = false,
  externalOpenSignal = 0,
  floatingOnly = false,
}) => {
  const [contextTick, setContextTick] = useState(0);
  const [liveContextState, setLiveContextState] = useState(() =>
    getIanActiveContextState()
  );

  useEffect(() => {
    return subscribeIanActiveContext(() => {
      setLiveContextState(getIanActiveContextState());
    });
  }, []);

  const liveBridge = liveContextState.bridge;
  const liveSection = liveContextState.section;

  const effectiveNavigationContext = useMemo<IanNavigationContext | undefined>(() => {
    const baseNav = navigationContext || liveBridge?.navigationContext;
    if (!baseNav && !liveSection.activeReportTestId && !liveSection.activeReportSectionTitle) {
      return undefined;
    }
    return {
      area: baseNav?.area || 'dashboard',
      ...baseNav,
      testId: baseNav?.testId || liveSection.activeReportTestId,
      activeReportTitle: baseNav?.activeReportTitle || liveSection.activeReportTitle,
      activeReportSectionId:
        baseNav?.activeReportSectionId || liveSection.activeReportSectionId,
      activeReportSectionTitle:
        baseNav?.activeReportSectionTitle || liveSection.activeReportSectionTitle,
    };
  }, [navigationContext, liveBridge?.navigationContext, liveSection]);

  const effectiveOnViewReport = liveBridge?.onViewReport || onViewReport;
  const effectiveOnOpenPdi = liveBridge?.onOpenPdi || onOpenPdi;
  const effectiveOnOpenArea = liveBridge?.onOpenArea || onOpenArea;
  const effectiveOnLaunchTest = liveBridge?.onLaunchTest || onLaunchTest;
  const effectiveOnOpenMyResults = liveBridge?.onOpenMyResults || onOpenMyResults;
  const effectiveOnOpenReportCenter = liveBridge?.onOpenReportCenter || onOpenReportCenter;
  const effectiveOnOpenOffers = liveBridge?.onOpenOffers || onOpenOffers;
  const effectiveOnNavigateSection = liveBridge?.onNavigateSection || onNavigateSection;
  const effectiveOnOpenCompanyTestsLinks =
    liveBridge?.onOpenCompanyTestsLinks || onOpenCompanyTestsLinks;
  const effectiveOnOpenProfile360 = liveBridge?.onOpenProfile360 || onOpenProfile360;

  useEffect(() => {
    const bump = () => setContextTick((t) => t + 1);
    window.addEventListener('comet-squads-updated', bump);
    window.addEventListener('comet-unified-pdi-updated', bump);
    window.addEventListener('comet-integrated-pdi-updated', bump);
    return () => {
      window.removeEventListener('comet-squads-updated', bump);
      window.removeEventListener('comet-unified-pdi-updated', bump);
      window.removeEventListener('comet-integrated-pdi-updated', bump);
    };
  }, []);

  const snapshot = useMemo(
    () => buildIanContextSnapshot(currentUser, companyId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser.id, currentUser.role, currentUser.companyId, companyId, contextTick]
  );

  // Inicia com o avatar vivo no canto inferior direito; a conversa expandida abre ao clicar no avatar/botão
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState<boolean>(false);
  const [showMemoryDrawer, setShowMemoryDrawer] = useState<boolean>(false);
  const [memoryNotes, setMemoryNotes] = useState<IanMemoryNote[]>(() =>
    loadIanMemoryNotes(currentUser.id, currentUser.role)
  );
  const [newMemoryText, setNewMemoryText] = useState('');
  const [newMemoryCategory, setNewMemoryCategory] =
    useState<IanMemoryNote['category']>('contexto');
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [editingMemoryText, setEditingMemoryText] = useState('');
  const [confirmClearModal, setConfirmClearModal] = useState<boolean>(false);
  const [dockHint, setDockHint] = useState<string | null>(null);
  const [executedActionLabels, setExecutedActionLabels] = useState<Record<string, string>>({});

  const [storeState, setStoreState] = useState<IanUserStoreState>(
    () => loadIanUserStore(snapshot).state
  );
  const [avatarPrefs, setAvatarPrefs] = useState<IanAvatarPreferences>(() =>
    loadIanAvatarPreferences(currentUser.id, currentUser.role)
  );
  const [activeContextualPrompt, setActiveContextualPrompt] =
    useState<IanContextualPrompt | null>(null);
  const [activeDirective, setActiveDirective] = useState<IanAvatarDirective | undefined>(
    undefined
  );
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const speakingTimerRef = useRef<number | null>(null);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(() => {
    try {
      return memoryStore.getItem('comet_ian_voice_enabled') === 'true';
    } catch {
      return false;
    }
  });
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState<boolean>(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const prevVoiceSpeakingRef = useRef<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const typingTimerRef = useRef<number | null>(null);
  const [isExecutingAutonomous, setIsExecutingAutonomous] = useState<boolean>(false);
  const executingTimerRef = useRef<number | null>(null);
  const [isConcluding, setIsConcluding] = useState<boolean>(false);
  const concludingTimerRef = useRef<number | null>(null);
  const isOpenRef = useRef<boolean>(isOpen);
  isOpenRef.current = isOpen;
  const [avatarTriggers, setAvatarTriggers] = useState({
    greeting: 1,
    celebrating: 0,
    confronting: 0,
  });
  const [workspacePointerOffset, setWorkspacePointerOffset] = useState({ x: 0, y: 0 });
  const [workspaceAvatarHovered, setWorkspaceAvatarHovered] = useState(false);
  const workspaceAvatarRef = useRef<HTMLDivElement | null>(null);

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);
  const [pendingRetryPayload, setPendingRetryPayload] = useState<{
    text?: string;
    audioBase64?: string;
    audioMimeType?: string;
  } | null>(null);

  // Ditado ao vivo (Web Speech API)
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<any>(null);
  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  // Gravação de áudio para Gemini 3.5 Transcribe
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const lastUserKeyRef = useRef<string>(`${currentUser.role}:${currentUser.id}`);

  const stopDictation = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    setIsDictating(false);
  };

  const cleanupMediaRecorder = () => {
    if (recordingTimerRef.current !== null) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    setIsRecordingAudio(false);
    setRecordingSeconds(0);
  };

  const cancelAudioRecording = () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      }
    } catch {
      // ignore
    }
    cleanupMediaRecorder();
  };

  const clearTypingWindow = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setIsTyping(false);
  };

  const clearConcludingWindow = () => {
    if (concludingTimerRef.current !== null) {
      window.clearTimeout(concludingTimerRef.current);
      concludingTimerRef.current = null;
    }
    setIsConcluding(false);
  };

  const triggerConclusionWindow = (durationMs: number = 1500) => {
    clearConcludingWindow();
    setIsConcluding(true);
    concludingTimerRef.current = window.setTimeout(() => {
      setIsConcluding(false);
      concludingTimerRef.current = null;
    }, durationMs);
  };

  const markUserTyping = (nextValue: string) => {
    if (!nextValue.trim()) {
      clearTypingWindow();
      return;
    }
    clearConcludingWindow();
    setIsTyping(true);
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      typingTimerRef.current = null;
    }, 1800);
  };

  const triggerSpeakingWindow = (durationMs: number = 3200) => {
    if (speakingTimerRef.current !== null) {
      window.clearTimeout(speakingTimerRef.current);
    }
    clearConcludingWindow();
    setIsSpeaking(true);
    speakingTimerRef.current = window.setTimeout(() => {
      setIsSpeaking(false);
      speakingTimerRef.current = null;
      triggerConclusionWindow(1500);
    }, durationMs);
  };

  const triggerAutonomousExecutionWindow = (
    durationMs: number = 1250,
    onDone?: () => void
  ) => {
    if (executingTimerRef.current !== null) {
      window.clearTimeout(executingTimerRef.current);
    }
    clearConcludingWindow();
    setIsExecutingAutonomous(true);
    executingTimerRef.current = window.setTimeout(() => {
      setIsExecutingAutonomous(false);
      executingTimerRef.current = null;
      if (onDone) {
        onDone();
      } else {
        triggerConclusionWindow(1400);
      }
    }, durationMs);
  };

  const persistAvatarPrefs = (next: IanAvatarPreferences) => {
    setAvatarPrefs(next);
    saveIanAvatarPreferences(currentUser.id, currentUser.role, next);
  };

  // Sincroniza quando o usuário muda de conta/perfil (ex.: Admin switcher)
  useEffect(() => {
    const nextKey = `${currentUser.role}:${currentUser.id}`;
    if (lastUserKeyRef.current !== nextKey) {
      lastUserKeyRef.current = nextKey;
      ianVoiceEngine.stop();
      const freshSnap = buildIanContextSnapshot(currentUser, companyId);
      const { state } = loadIanUserStore(freshSnap);
      setStoreState(state);
      setAvatarPrefs(loadIanAvatarPreferences(currentUser.id, currentUser.role));
      setActiveContextualPrompt(null);
      setActiveDirective(undefined);
      setShowHistoryDrawer(false);
      setShowMemoryDrawer(false);
      setMemoryNotes(loadIanMemoryNotes(currentUser.id, currentUser.role));
      setEditingMemoryId(null);
      setNewMemoryText('');
      setConfirmClearModal(false);
      setErrorState(null);
      setPendingRetryPayload(null);
      setDockHint(null);
      setIsOpen(false);
      setAvatarTriggers((t) => ({ ...t, greeting: t.greeting + 1 }));
    }
  }, [currentUser, companyId, suppressAutoOpen]);

  useEffect(() => {
    return ianVoiceEngine.subscribe((speaking, msgId) => {
      const wasSpeaking = prevVoiceSpeakingRef.current;
      prevVoiceSpeakingRef.current = speaking;
      setIsVoiceSpeaking(speaking);
      setSpeakingMessageId(msgId);
      if (wasSpeaking && !speaking && isOpenRef.current) {
        triggerConclusionWindow(1400);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Escuta novos testes concluídos ou liberações no sistema
  useEffect(() => {
    const bumpWithScan = () => {
      setContextTick((t) => t + 1);
      triggerAutonomousExecutionWindow(1050);
    };
    const bumpPassive = () => setContextTick((t) => t + 1);
    window.addEventListener(AUTH_STORE_EVENT, bumpWithScan);
    window.addEventListener(LICENSING_EVENT, bumpWithScan);
    window.addEventListener('storage', bumpPassive);
    return () => {
      window.removeEventListener(AUTH_STORE_EVENT, bumpWithScan);
      window.removeEventListener(LICENSING_EVENT, bumpWithScan);
      window.removeEventListener('storage', bumpPassive);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Avalia balões e cards contextuais quando a área ou marco muda
  const navAreaKey = `${effectiveNavigationContext?.area || 'dashboard'}:${effectiveNavigationContext?.testId || ''}:${effectiveNavigationContext?.justCompletedTestId || ''}:${effectiveNavigationContext?.isRunningTest ? 'run' : 'idle'}`;
  const lastEvaluatedNavRef = useRef<string>('');

  useEffect(() => {
    if (suppressAutoOpen || isOpen) return;
    if (effectiveNavigationContext?.isRunningTest) {
      setActiveContextualPrompt(null);
      return;
    }
    if (avatarPrefs.minimized && effectiveNavigationContext?.area !== 'offers') return;
    if (lastEvaluatedNavRef.current === navAreaKey) return;
    lastEvaluatedNavRef.current = navAreaKey;

    const freshSnap = buildIanContextSnapshot(currentUser, companyId);
    const prompt = resolveContextualPrompt(effectiveNavigationContext, freshSnap, avatarPrefs);
    if (prompt) {
      // Pequena janela real de leitura/análise contextual antes de virar o olhar e apresentar orientação
      triggerAutonomousExecutionWindow(700, () => {
        if (isOpenRef.current) return;
        setActiveContextualPrompt(prompt);
        const contextualSpeakMs = Math.min(
          4800,
          Math.max(2600, 1800 + prompt.message.length * 14)
        );
        triggerSpeakingWindow(contextualSpeakMs);
        if (prompt.expression === 'comemoracao' || prompt.expression === 'feliz') {
          setAvatarTriggers((t) => ({ ...t, celebrating: t.celebrating + 1 }));
        } else if (prompt.expression === 'firme' || prompt.expression === 'desapontado') {
          setAvatarTriggers((t) => ({ ...t, confronting: t.confronting + 1 }));
        } else if (prompt.expression === 'acolhedor') {
          setAvatarTriggers((t) => ({ ...t, greeting: t.greeting + 1 }));
        }
        persistAvatarPrefs({
          ...avatarPrefs,
          minimized: false,
          position: undefined,
          lastAutoBubbleAt: Date.now(),
          seenAreaIntros: {
            ...avatarPrefs.seenAreaIntros,
            [prompt.areaKey]: Date.now(),
          },
        });
      });
    } else if (floatingOnly) {
      setActiveContextualPrompt(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navAreaKey, suppressAutoOpen, isOpen, avatarPrefs.minimized, contextTick]);

  // Limpa aviso rápido após exibição para o avatar recolher ao canto menor
  useEffect(() => {
    if (!dockHint) return;
    const t = window.setTimeout(() => {
      setDockHint(null);
    }, 3800);
    return () => window.clearTimeout(t);
  }, [dockHint]);

  // Permite reabrir IAN a partir de um botão no cabeçalho do painel
  useEffect(() => {
    if (externalOpenSignal > 0) {
      setIanMinimizedForSession(currentUser.id, currentUser.role, false);
      setIsOpen(true);
      setDockHint(null);
      setActiveContextualPrompt(null);
    }
  }, [externalOpenSignal, currentUser.id, currentUser.role]);

  // Limpa microfone, voz e timers ao desmontar
  useEffect(() => {
    return () => {
      ianVoiceEngine.stop();
      stopDictation();
      cancelAudioRecording();
      if (speakingTimerRef.current !== null) {
        window.clearTimeout(speakingTimerRef.current);
      }
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      if (executingTimerRef.current !== null) {
        window.clearTimeout(executingTimerRef.current);
      }
      if (concludingTimerRef.current !== null) {
        window.clearTimeout(concludingTimerRef.current);
      }
    };
  }, []);

  const activeConversation: IanConversation = useMemo(() => {
    const found = storeState.conversations.find(
      (c) => c.id === storeState.activeConversationId
    );
    return found || storeState.conversations[0];
  }, [storeState]);

  const hasUserMessages = useMemo(
    () => Boolean(activeConversation?.messages.some((m) => m.sender === 'user')),
    [activeConversation]
  );

  // Acompanha movimento do cursor quando o ambiente completo do IAN está aberto
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const onMove = (e: PointerEvent) => {
      const el = workspaceAvatarRef.current;
      let cx = window.innerWidth * 0.25;
      let cy = window.innerHeight * 0.25;
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0) {
          cx = rect.left + rect.width / 2;
          cy = rect.top + rect.height / 2;
        }
      }
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 320));
      setWorkspacePointerOffset({ x: dx, y: dy });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isOpen, hasUserMessages]);

  useEffect(() => {
    if (isOpen && hasUserMessages) {
      setTimeout(() => {
        threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 70);
    }
  }, [isOpen, hasUserMessages, activeConversation?.messages.length, isLoading]);

  const lastAssistantMsg = useMemo(() => {
    const list = activeConversation?.messages || [];
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].sender === 'assistant') return list[i];
    }
    return undefined;
  }, [activeConversation]);

  const visualState = useMemo(
    () =>
      resolveIanVisualState({
        isListening: isDictating || isRecordingAudio || isTyping,
        isThinking: isLoading,
        isExecutingAutonomous,
        isSpeaking: isSpeaking || isVoiceSpeaking,
        isConcluding,
        activeDirective: activeDirective || lastAssistantMsg?.avatarDirective,
        lastPosture: lastAssistantMsg?.posture,
        contextualExpression: !isOpen ? activeContextualPrompt?.expression : undefined,
        contextualMood: !isOpen ? activeContextualPrompt?.mood : undefined,
        contextualMovement: !isOpen ? activeContextualPrompt?.movement : undefined,
        triggers: avatarTriggers,
      }),
    [
      isDictating,
      isRecordingAudio,
      isTyping,
      isLoading,
      isExecutingAutonomous,
      isSpeaking,
      isVoiceSpeaking,
      isConcluding,
      activeDirective,
      lastAssistantMsg,
      isOpen,
      activeContextualPrompt,
      avatarTriggers,
    ]
  );

  const toggleVoiceEnabled = () => {
    setIsVoiceEnabled((prev) => {
      const next = !prev;
      try {
        memoryStore.setItem('comet_ian_voice_enabled', String(next));
      } catch {
        // ignore
      }
      if (!next) {
        ianVoiceEngine.stop();
      }
      return next;
    });
  };

  const persistStore = (next: IanUserStoreState) => {
    setStoreState(next);
    saveIanUserStore(currentUser.id, currentUser.role, next);
  };

  const handleMinimize = (hintText?: string) => {
    ianVoiceEngine.stop();
    stopDictation();
    cancelAudioRecording();
    clearTypingWindow();
    setIanMinimizedForSession(currentUser.id, currentUser.role, true);
    setIsOpen(false);
    setShowHistoryDrawer(false);
    setActiveDirective(undefined);
    setIsSpeaking(false);
    if (speakingTimerRef.current !== null) {
      window.clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }
    persistAvatarPrefs({
      ...avatarPrefs,
      minimized: false,
      position: undefined,
    });
    if (hintText) {
      setDockHint(hintText);
    }
  };

  const handleReopen = () => {
    setContextTick((t) => t + 1);
    setIanMinimizedForSession(currentUser.id, currentUser.role, false);
    if (executingTimerRef.current !== null) {
      window.clearTimeout(executingTimerRef.current);
      executingTimerRef.current = null;
    }
    setIsExecutingAutonomous(false);
    setActiveContextualPrompt(null);
    setDockHint(null);
    setIsOpen(true);
    setAvatarTriggers((t) => ({ ...t, greeting: t.greeting + 1 }));
    if (!hasUserMessages) {
      triggerSpeakingWindow(2400);
    }
  };

  const handleDismissContextualPrompt = (promptId: string) => {
    setActiveContextualPrompt(null);
    setIsSpeaking(false);
    if (speakingTimerRef.current !== null) {
      window.clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }
    triggerConclusionWindow(1200);
    persistAvatarPrefs({
      ...avatarPrefs,
      position: undefined,
      dismissedPrompts: {
        ...avatarPrefs.dismissedPrompts,
        [promptId]: Date.now(),
      },
    });
  };

  const handleRequestContextualPrompt = () => {
    const freshSnap = buildIanContextSnapshot(currentUser, companyId);
    const prompt = resolveContextualPrompt(
      navigationContext || { area: 'dashboard' },
      freshSnap,
      avatarPrefs,
      Date.now(),
      true
    );
    if (prompt) {
      triggerAutonomousExecutionWindow(550, () => {
        if (isOpenRef.current) return;
        setActiveContextualPrompt(prompt);
        triggerSpeakingWindow(2400);
      });
    } else {
      handleReopen();
    }
  };

  const handleContextualButtonClick = (btn: IanBubbleButton) => {
    if (btn.dismissOnly) {
      if (activeContextualPrompt) {
        handleDismissContextualPrompt(activeContextualPrompt.id);
      } else {
        setActiveContextualPrompt(null);
        setIsSpeaking(false);
        triggerConclusionWindow(1200);
      }
      return;
    }

    if (activeContextualPrompt) {
      persistAvatarPrefs({
        ...avatarPrefs,
        position: undefined,
        dismissedPrompts: {
          ...avatarPrefs.dismissedPrompts,
          [activeContextualPrompt.id]: Date.now(),
        },
      });
    }
    setActiveContextualPrompt(null);
    setIsSpeaking(false);
    if (speakingTimerRef.current !== null) {
      window.clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }

    if (btn.systemAction) {
      executeAction(btn.systemAction);
      return;
    }

    if (btn.askIanPrompt) {
      handleReopen();
      void handleSendTurn({ text: btn.askIanPrompt });
    }
  };

  const resolveRecordForAction = (action: IanAction): CompletedTestRecord | undefined => {
    if (action.recordId && snapshot.rawRecordsById[action.recordId]) {
      return snapshot.rawRecordsById[action.recordId];
    }
    if (action.testId) {
      const targetId = action.testId.toLowerCase();
      const match = snapshot.completedRecords.find(
        (r) => r.testId.toLowerCase() === targetId
      );
      if (match && snapshot.rawRecordsById[match.recordId]) {
        return snapshot.rawRecordsById[match.recordId];
      }
    }
    return snapshot.latestDiscRecord;
  };

  const executeAction = (action: IanAction) => {
    if (typeof window !== 'undefined') {
      ianInterfaceObserver.notifyEvent({
        clientX: window.innerWidth * 0.45,
        clientY: window.innerHeight * 0.42,
        kind: 'action_exec',
        reaction: 'concentracao',
      });
    }
    if (action.type === 'open_report') {
      const rec = resolveRecordForAction(action);
      if (rec && effectiveOnViewReport) {
        handleMinimize(`Relatório aberto: ${action.label}`);
        triggerAutonomousExecutionWindow(1350);
        effectiveOnViewReport(rec, {
          openComplete: action.reportMode === 'complete',
        });
        return;
      }
      if (effectiveOnOpenReportCenter) {
        handleMinimize('Central de Relatórios aberta');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenReportCenter();
        return;
      }
      if (effectiveOnOpenMyResults) {
        handleMinimize('Lista de resultados aberta');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenMyResults();
      }
      return;
    }

    if (action.type === 'open_report_center') {
      if (effectiveOnOpenReportCenter) {
        handleMinimize('Central de Relatórios aberta');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenReportCenter();
        return;
      }
      if (effectiveOnOpenMyResults) {
        handleMinimize('Lista de resultados aberta');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenMyResults();
      }
      return;
    }

    if (action.type === 'open_pdi') {
      const rec =
        resolveRecordForAction(action) ||
        snapshot.latestDiscRecord ||
        snapshot.latestIeRecord ||
        snapshot.latestReacaoRecord;

      if (effectiveOnOpenPdi) {
        handleMinimize('PDI aberto no sistema');
        triggerAutonomousExecutionWindow(1350);
        effectiveOnOpenPdi(rec);
        return;
      }
      if (rec && effectiveOnViewReport) {
        handleMinimize('PDI aberto no relatório');
        triggerAutonomousExecutionWindow(1350);
        effectiveOnViewReport(rec, { initialTab: 'pdi' });
        return;
      }
      if (effectiveOnLaunchTest && snapshot.unlockedTestIds.includes('disc')) {
        handleMinimize('Avaliação DISC iniciada');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnLaunchTest('disc');
      }
      return;
    }

    if (action.type === 'open_area' && action.areaId && effectiveOnOpenArea) {
      handleMinimize(`Área aberta: ${action.label}`);
      triggerAutonomousExecutionWindow(1250);
      effectiveOnOpenArea(action.areaId);
      return;
    }

    if (action.type === 'launch_test' && action.testId && effectiveOnLaunchTest) {
      handleMinimize(`Teste iniciado: ${action.testId.toUpperCase()}`);
      triggerAutonomousExecutionWindow(1250);
      effectiveOnLaunchTest(action.testId);
      return;
    }

    if (action.type === 'open_my_results') {
      if (effectiveOnOpenMyResults) {
        handleMinimize('Meus Resultados aberto');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenMyResults();
        return;
      }
      if (effectiveOnOpenReportCenter) {
        handleMinimize('Central de Relatórios aberta');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenReportCenter();
      }
      return;
    }

    if (action.type === 'open_offers' && effectiveOnOpenOffers) {
      handleMinimize('Ofertas & Planos aberto');
      triggerAutonomousExecutionWindow(1250);
      effectiveOnOpenOffers(action.testId);
      return;
    }

    if (action.type === 'navigate_section' && action.sectionId) {
      if (action.sectionId === 'link' && effectiveOnOpenCompanyTestsLinks) {
        handleMinimize('Testes e Links aberto');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenCompanyTestsLinks();
        return;
      }
      if (effectiveOnNavigateSection) {
        const isOffersTab =
          action.sectionId === 'packages' || action.sectionId === 'individual';
        handleMinimize(isOffersTab ? undefined : `Seção aberta: ${action.label}`);
        triggerAutonomousExecutionWindow(1250);
        effectiveOnNavigateSection(action.sectionId);
        return;
      }
      if (
        (action.sectionId === 'packages' || action.sectionId === 'individual') &&
        effectiveOnOpenOffers
      ) {
        handleMinimize();
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenOffers(action.testId);
      }
      return;
    }

    if (action.type === 'open_profile_360') {
      if (effectiveOnOpenProfile360) {
        handleMinimize('Perfil 360° aberto');
        triggerAutonomousExecutionWindow(1250);
        effectiveOnOpenProfile360();
        setExecutedActionLabels((prev) => ({ ...prev, [action.id]: 'Perfil 360° aberto' }));
      } else {
        setDockHint('Abra o Painel Pessoal para visualizar seu Perfil 360°.');
      }
      return;
    }

    if (action.type === 'save_memory_note' && action.memoryProposal) {
      const updated = addIanMemoryNote(
        currentUser.id,
        currentUser.role,
        action.memoryProposal.content,
        action.memoryProposal.category || 'contexto'
      );
      setMemoryNotes(updated);
      setContextTick((t) => t + 1);
      setExecutedActionLabels((prev) => ({ ...prev, [action.id]: 'Salvo na memória' }));
      setDockHint('Nota salva na memória do IAN.');
      return;
    }

    if (action.type === 'update_pdi_status' && action.pdiProposal) {
      const safeKey = `comet_unified_pdi_v1:${String(currentUser.id || 'anon')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_')
        .slice(0, 64) || 'anon'}`;
      try {
        const raw = memoryStore.getItem(safeKey);
        const currentMap = raw ? JSON.parse(raw) || {} : {};
        const nextMap = {
          ...currentMap,
          [action.pdiProposal.actionId]: {
            ...(currentMap[action.pdiProposal.actionId] || {}),
            status: action.pdiProposal.status,
            ...(action.pdiProposal.targetDate ? { targetDate: action.pdiProposal.targetDate } : {}),
            updatedAt: new Date().toISOString(),
          },
        };
        memoryStore.setItem(safeKey, JSON.stringify(nextMap));
        window.dispatchEvent(new CustomEvent('comet-unified-pdi-updated'));
        setContextTick((t) => t + 1);
        const statusText =
          action.pdiProposal.status === 'concluido'
            ? 'Concluído no PDI'
            : action.pdiProposal.status === 'em_andamento'
            ? 'Marcado em andamento'
            : 'Marcado como pendente';
        setExecutedActionLabels((prev) => ({ ...prev, [action.id]: statusText }));
        setDockHint(`PDI Unificado atualizado: ${statusText}.`);
      } catch {
        setDockHint('Não foi possível atualizar o PDI agora.');
      }
      return;
    }

    if (action.type === 'create_squad' && action.squadProposal && snapshot.permissions.canManageTeam) {
      const rawKey = snapshot.teamSummary?.companyId || companyId || currentUser.companyId || 'global';
      const safeKey = `comet_squads_v1:${String(rawKey)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_')
        .slice(0, 64) || 'global'}`;
      const palette = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#F97316', '#14B8A6'];
      try {
        const raw = memoryStore.getItem(safeKey);
        const parsed = raw ? JSON.parse(raw) : null;
        const existingSquads = Array.isArray(parsed?.squads) ? parsed.squads : [];
        const newId = `squad-ian-${Date.now()}`;
        const nextIndex = existingSquads.length;
        // Resolve IDs por nome caso o modelo tenha enviado só memberNames/leaderName
        const members = snapshot.teamSummary?.members || [];
        const findIdByName = (name?: string) => {
          if (!name) return undefined;
          const low = name.trim().toLowerCase();
          return members.find((m) => m.name.trim().toLowerCase() === low || m.name.toLowerCase().includes(low))?.discRecordId;
        };
        const resolvedMemberIds = Array.from(
          new Set([
            ...(action.squadProposal.memberIds || []),
            ...(action.squadProposal.memberNames || []).map(findIdByName).filter((id): id is string => Boolean(id)),
          ])
        );
        const resolvedLeaderId =
          action.squadProposal.leaderId ||
          findIdByName(action.squadProposal.leaderName) ||
          resolvedMemberIds[0] ||
          null;
        if (resolvedLeaderId && !resolvedMemberIds.includes(resolvedLeaderId)) {
          resolvedMemberIds.unshift(resolvedLeaderId);
        }
        const newSquad = {
          id: newId,
          name: action.squadProposal.name,
          color: palette[nextIndex % palette.length],
          badge: `T${nextIndex + 1}`,
          memberIds: resolvedMemberIds,
          leaderId: resolvedLeaderId,
          targetArea: null,
          objective: action.squadProposal.objective || '',
          deadline: action.squadProposal.deadline || '',
        };
        memoryStore.setItem(
          safeKey,
          JSON.stringify({
            squads: [...existingSquads, newSquad],
            activeSquadId: newId,
            updatedAt: new Date().toISOString(),
          })
        );
        window.dispatchEvent(new CustomEvent('comet-squads-updated'));
        setContextTick((t) => t + 1);
        setExecutedActionLabels((prev) => ({ ...prev, [action.id]: 'Time criado no gráfico' }));
        setDockHint(`Time "${newSquad.name}" salvo com ${resolvedMemberIds.length} pessoa(s)!`);
        if (effectiveOnNavigateSection) {
          handleMinimize(`Time "${newSquad.name}" criado!`);
          triggerAutonomousExecutionWindow(1250);
          effectiveOnNavigateSection('interrelations');
        }
      } catch {
        setDockHint('Não foi possível salvar o time agora.');
      }
      return;
    }

    if (action.type === 'create_invite_link' && action.inviteProposal && snapshot.permissions.canManageTeam) {
      const targetCompanyId = snapshot.teamSummary?.companyId || companyId || currentUser.companyId;
      const targetCompanyName = snapshot.teamSummary?.companyName || currentUser.companyName || 'Empresa';
      if (!targetCompanyId) {
        setDockHint('Selecione uma empresa para gerar o link.');
        return;
      }
      const created = createCompanyTestInviteLink({
        companyId: targetCompanyId,
        companyName: targetCompanyName,
        testId: action.inviteProposal.testId || 'disc',
        department: action.inviteProposal.department,
        audience: action.inviteProposal.audience || 'colaborador',
        jobTitle: action.inviteProposal.jobTitle,
        label: action.inviteProposal.label,
      });
      const url = buildInviteUrl(created);
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      window.dispatchEvent(new CustomEvent(LICENSING_EVENT));
      setContextTick((t) => t + 1);
      setExecutedActionLabels((prev) => ({ ...prev, [action.id]: 'Link criado e copiado' }));
      setDockHint(`Link pronto e copiado: ${created.label}`);
      return;
    }
  };

  const handleStartNewConversation = () => {
    ianVoiceEngine.stop();
    stopDictation();
    cancelAudioRecording();
    setErrorState(null);
    setPendingRetryPayload(null);
    const freshSnap = buildIanContextSnapshot(currentUser, companyId);
    const newConv = createNewIanConversation(freshSnap, false);
    const nextState: IanUserStoreState = {
      ...storeState,
      hasCompletedFirstAccess: true,
      activeConversationId: newConv.id,
      conversations: [newConv, ...storeState.conversations].slice(0, 30),
    };
    persistStore(nextState);
    setShowHistoryDrawer(false);
  };

  const handleConfirmClearCurrentConversation = () => {
    ianVoiceEngine.stop();
    stopDictation();
    cancelAudioRecording();
    const freshSnap = buildIanContextSnapshot(currentUser, companyId);
    const clearedConv = createNewIanConversation(freshSnap, false, 'Conversa reiniciada');
    const updatedList = storeState.conversations.map((c) =>
      c.id === activeConversation.id ? clearedConv : c
    );
    persistStore({
      ...storeState,
      activeConversationId: clearedConv.id,
      conversations: updatedList,
    });
    setConfirmClearModal(false);
    setErrorState(null);
    setPendingRetryPayload(null);
  };

  const handleSelectConversation = (convId: string) => {
    persistStore({
      ...storeState,
      activeConversationId: convId,
    });
    setShowHistoryDrawer(false);
    setErrorState(null);
    setPendingRetryPayload(null);
  };

  const handleSendTurn = async (
    params: {
      text?: string;
      audioBase64?: string;
      audioMimeType?: string;
    },
    options?: { isRetry?: boolean }
  ) => {
    setErrorState(null);
    stopDictation();
    clearTypingWindow();
    clearConcludingWindow();

    const freshSnap = buildIanContextSnapshot(currentUser, companyId);
    const currentMessages = activeConversation?.messages || [];
    const now = new Date().toISOString();

    let workingMessages = [...currentMessages];
    let updatedTitle = activeConversation.title;
    let historyForApi = currentMessages;

    if (params.text) {
      const clean = params.text.trim();
      if (!clean) return;
      const lastMsg = currentMessages[currentMessages.length - 1];
      const alreadyAppendedOnLastTurn =
        Boolean(options?.isRetry) &&
        lastMsg?.sender === 'user' &&
        lastMsg.text.trim() === clean;

      if (alreadyAppendedOnLastTurn) {
        historyForApi = currentMessages.slice(0, -1);
      } else {
        if (!hasUserMessages) {
          updatedTitle = deriveConversationTitle(clean);
        }
        const userMsg: IanMessage = {
          id: `ian_u_${Date.now()}`,
          sender: 'user',
          text: clean,
          createdAt: now,
        };
        workingMessages = [...workingMessages, userMsg];
        setInputText('');

        persistStore({
          ...storeState,
          conversations: storeState.conversations.map((c) =>
            c.id === activeConversation.id
              ? {
                  ...c,
                  title: updatedTitle,
                  updatedAt: now,
                  messages: workingMessages,
                }
              : c
          ),
        });
      }

      setPendingRetryPayload({ text: clean });
    } else if (params.audioBase64) {
      setPendingRetryPayload({
        audioBase64: params.audioBase64,
        audioMimeType: params.audioMimeType,
      });
    }

    setIsLoading(true);
    try {
      const result = await sendIanTurn({
        history: historyForApi,
        userText: params.text?.trim(),
        audioBase64: params.audioBase64,
        audioMimeType: params.audioMimeType,
        snapshot: freshSnap,
        navigationContext: effectiveNavigationContext,
        memoryNotes,
        externalContexts: externalContexts?.map((e) => ({
          sourceId: e.sourceId,
          label: e.label,
          summary: e.summary,
        })),
      });

      const finalMessages = [...workingMessages];
      if (result.transcript && !params.text) {
        if (!hasUserMessages) {
          updatedTitle = deriveConversationTitle(result.transcript);
        }
        finalMessages.push({
          id: `ian_uv_${Date.now()}`,
          sender: 'user',
          text: result.transcript,
          createdAt: new Date().toISOString(),
          viaVoice: true,
        });
      }

      const assistantMsg: IanMessage = {
        id: `ian_a_${Date.now()}`,
        sender: 'assistant',
        text: result.assistantMessage,
        createdAt: new Date().toISOString(),
        posture: result.posture,
        clarifyingQuestion: result.clarifyingQuestion,
        followUpChips: result.followUpChips,
        actions: result.actions,
        visualWidget: result.visualWidget,
        principalTests: result.principalTests,
        complementaryTests: result.complementaryTests,
        avatarDirective: result.avatarDirective,
      };
      finalMessages.push(assistantMsg);

      if (result.avatarDirective) {
        setActiveDirective(result.avatarDirective);
        if (
          result.avatarDirective.expression === 'comemoracao' ||
          result.avatarDirective.expression === 'feliz'
        ) {
          setAvatarTriggers((t) => ({ ...t, celebrating: t.celebrating + 1 }));
        } else if (
          result.avatarDirective.expression === 'firme' ||
          result.avatarDirective.expression === 'desapontado'
        ) {
          setAvatarTriggers((t) => ({ ...t, confronting: t.confronting + 1 }));
        }
      }
      const speakWindowMs = Math.min(
        6800,
        Math.max(3000, 1800 + result.assistantMessage.length * 14)
      );
      triggerSpeakingWindow(speakWindowMs);

      persistStore({
        ...storeState,
        conversations: storeState.conversations.map((c) =>
          c.id === activeConversation.id
            ? {
                ...c,
                title: updatedTitle,
                updatedAt: assistantMsg.createdAt,
                messages: finalMessages,
              }
            : c
        ),
      });

      if (isVoiceEnabled || Boolean(params.audioBase64)) {
        const speechText = result.clarifyingQuestion
          ? `${result.assistantMessage} ${result.clarifyingQuestion}`
          : result.assistantMessage;
        void ianVoiceEngine.speakText(speechText, {
          messageId: assistantMsg.id,
          expression: result.avatarDirective?.expression,
        });
      }

      if (result.autoExecuteFirstAction && result.actions.length > 0) {
        const firstAction = result.actions[0];
        setTimeout(() => {
          executeAction(firstAction);
        }, 320);
      }
      setPendingRetryPayload(null);
      setErrorState(null);
    } catch (err: any) {
      setErrorState({
        message:
          err?.message ||
          'Houve uma instabilidade momentânea na API gratuita de IA. Clique em "Tentar novamente".',
        retryable: err?.retryable !== false,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetryLastTurn = () => {
    if (!pendingRetryPayload || isLoading) return;
    void handleSendTurn(pendingRetryPayload, { isRetry: true });
  };

  const handleSubmitForm = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = inputText.trim();
    if (!clean || isLoading) return;
    void handleSendTurn({ text: clean });
  };

  const toggleDictation = () => {
    if (isDictating) {
      stopDictation();
      return;
    }
    setErrorState(null);
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorState({
        message: 'Ditado ao vivo indisponível neste navegador. Use Áudio ou texto.',
        retryable: false,
      });
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'pt-BR';
      rec.interimResults = true;
      rec.continuous = true;
      const baseText = inputText.trim() ? `${inputText.trim()} ` : '';
      let finalChunk = '';

      rec.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalChunk += `${t} `;
          } else {
            interim += t;
          }
        }
        setInputText(`${baseText}${finalChunk}${interim}`.trimStart());
      };

      rec.onerror = () => setIsDictating(false);
      rec.onend = () => setIsDictating(false);

      recognitionRef.current = rec;
      rec.start();
      setIsDictating(true);
    } catch {
      setErrorState({
        message: 'Não foi possível ativar o microfone. Verifique as permissões.',
        retryable: false,
      });
      setIsDictating(false);
    }
  };

  const startAudioRecording = async () => {
    if (isLoading) return;
    stopDictation();
    setErrorState(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorState({
        message: 'Gravação de áudio não suportada neste navegador.',
        retryable: false,
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const mimeType =
        preferredTypes.find((t) =>
          typeof MediaRecorder !== 'undefined' ? MediaRecorder.isTypeSupported(t) : false
        ) || '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const chunks = [...audioChunksRef.current];
        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        cleanupMediaRecorder();
        if (chunks.length === 0) return;

        const blob = new Blob(chunks, { type: actualMime });
        if (blob.size < 400) {
          setErrorState({
            message: 'Áudio muito curto. Fale por alguns segundos antes de enviar.',
            retryable: false,
          });
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
          if (base64) {
            void handleSendTurn({
              audioBase64: base64,
              audioMimeType: actualMime.split(';')[0],
            });
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingAudio(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setErrorState({
        message: 'Permissão do microfone indisponível. Verifique o navegador ou digite.',
        retryable: false,
      });
      cleanupMediaRecorder();
    }
  };

  const stopAndSendAudio = () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch {
      cleanupMediaRecorder();
    }
  };

  const visibleQuickCards = QUICK_START_CARDS.filter(
    (card) => !card.managerOnly || snapshot.permissions.canManageTeam
  );

  const renderErrorNotice = () => {
    if (!errorState) return null;
    const canRetry = Boolean(pendingRetryPayload && errorState.retryable);
    return (
      <div
        role="alert"
        className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          errorState.retryable
            ? 'border-amber-300/90 dark:border-amber-800/80 bg-amber-50/80 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
            : 'border-rose-300/90 dark:border-rose-800/80 bg-rose-50/80 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
        }`}
      >
        <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-[13px] font-medium leading-relaxed">
          <AlertCircle
            className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${
              errorState.retryable ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          />
          <span>{errorState.message}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {canRetry && (
            <button
              type="button"
              disabled={isLoading}
              onClick={handleRetryLastTurn}
              className="px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#dc5618] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tentar novamente</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setErrorState(null)}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fechar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  const renderRecommendedTestCard = (
    rec: IanRecommendedTest,
    badgeLabel: string,
    isPrincipal: boolean
  ) => {
    const def = getTestSummaryById(rec.id);
    if (!def) return null;

    const isPersonal = currentUser.role === 'pessoal';
    const isCompany = currentUser.role === 'empresa';
    const isUnlockedPersonal = isPersonal ? isTestUnlockedForUser(currentUser, def.id) : true;
    const targetCompId = companyId || currentUser.companyId;
    const companyBal =
      isCompany && targetCompId ? getCompanyTestBalance(targetCompId, def.id) : null;

    return (
      <div
        key={`${badgeLabel}_${def.id}`}
        className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 ${
          isPrincipal
            ? 'border-[#F26522]/45 bg-orange-50/40 dark:bg-orange-950/15'
            : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span
              className={
                isPrincipal ? 'text-[#F26522]' : 'text-zinc-500 dark:text-zinc-400'
              }
            >
              {badgeLabel}
            </span>
            <span className="text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
              {def.dimensionName} · ~{def.estimatedMinutes} min
            </span>
          </div>

          <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
            {def.name}
          </h4>

          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {rec.reason}
          </p>

          {def.requiresCRP && (
            <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1 pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Protocolo técnico CRP / CRM</span>
            </div>
          )}
        </div>

        <div className="pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-2">
          {isPersonal && (
            <>
              <span
                className={`text-[11px] font-semibold inline-flex items-center gap-1 ${
                  isUnlockedPersonal
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {isUnlockedPersonal ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Liberado</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Bloqueado</span>
                  </>
                )}
              </span>

              {isUnlockedPersonal ? (
                <button
                  type="button"
                  onClick={() => {
                    handleMinimize(`Teste iniciado: ${def.shortName}`);
                    triggerAutonomousExecutionWindow(1200);
                    onLaunchTest?.(def.id);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>Iniciar</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleMinimize('Ofertas aberto');
                    triggerAutonomousExecutionWindow(1200);
                    onOpenOffers?.(def.id);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#dc5618] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Liberar</span>
                </button>
              )}
            </>
          )}

          {isCompany && (
            <>
              <span className="text-[11px] font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
                {companyBal && (companyBal.isUnlimited || companyBal.remaining > 0)
                  ? companyBal.isUnlimited
                    ? 'Ilimitado'
                    : `${companyBal.remaining} crédito(s)`
                  : 'Sem créditos'}
              </span>

              {companyBal && (companyBal.isUnlimited || companyBal.remaining > 0) ? (
                <button
                  type="button"
                  onClick={() => {
                    handleMinimize('Testes e Links aberto');
                    triggerAutonomousExecutionWindow(1200);
                    onOpenCompanyTestsLinks?.();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Gerar Link</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleMinimize('Ofertas aberto');
                    triggerAutonomousExecutionWindow(1200);
                    onOpenOffers?.(def.id);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#dc5618] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Planos</span>
                </button>
              )}
            </>
          )}

          {currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={() => {
                handleMinimize(`Abrindo ${def.shortName}`);
                triggerAutonomousExecutionWindow(1200);
                onLaunchTest?.(def.id);
              }}
              className="ml-auto px-3 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#dc5618] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3 h-3" />
              <span>Abrir</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  // ── PRESENÇA VIVA DO AVATAR INTERATIVO IAN NA INTERFACE ──
  if (!isOpen) {
    return (
      <IanAvatarOverlay
        visualState={visualState}
        position={avatarPrefs.position}
        onPositionChange={(nextPos?: IanAvatarPosition) =>
          persistAvatarPrefs({ ...avatarPrefs, position: nextPos })
        }
        minimized={avatarPrefs.minimized}
        onMinimizedChange={(min) => {
          if (min) setActiveContextualPrompt(null);
          persistAvatarPrefs({ ...avatarPrefs, minimized: min });
        }}
        mutedContextual={avatarPrefs.mutedContextual}
        onToggleMuteContextual={() => {
          const nextMuted = !avatarPrefs.mutedContextual;
          if (nextMuted) setActiveContextualPrompt(null);
          persistAvatarPrefs({ ...avatarPrefs, mutedContextual: nextMuted });
          setDockHint(
            nextMuted
              ? 'Dicas contextuais silenciadas. Clique no IAN quando precisar.'
              : 'Dicas contextuais reativadas.'
          );
        }}
        activePrompt={activeContextualPrompt}
        onPromptButtonClick={handleContextualButtonClick}
        onDismissPrompt={handleDismissContextualPrompt}
        onOpenFullWorkspace={handleReopen}
        onRequestContextualPrompt={handleRequestContextualPrompt}
        dockHint={dockHint}
        onDismissDockHint={() => setDockHint(null)}
        isHighlightForced={Boolean(activeDirective?.highlightMode)}
      />
    );
  }

  const firstGreetingMessage = activeConversation?.messages[0];

  const renderComposer = (variant: 'hero' | 'docked') => (
    <form
      onSubmit={handleSubmitForm}
      className={
        variant === 'hero'
          ? 'w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm focus-within:border-[#F26522] focus-within:ring-4 focus-within:ring-[#F26522]/10 transition-all p-3 sm:p-4'
          : 'w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs focus-within:border-[#F26522] transition-all p-2.5 sm:p-3'
      }
    >
      {isRecordingAudio ? (
        <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-[#F26522]/40">
          <div className="flex items-center gap-2.5 text-xs font-bold text-zinc-900 dark:text-white">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F26522] animate-ping" />
            <span>
              Ouvindo seu relato ({recordingSeconds}s)... Pode falar naturalmente.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelAudioRecording}
              className="px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={stopAndSendAudio}
              className="px-3.5 py-1.5 rounded-lg bg-[#F26522] hover:bg-[#dc5618] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Enviar áudio</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <textarea
            ref={composerRef}
            rows={variant === 'hero' ? 3 : 2}
            value={inputText}
            onChange={(e) => {
              const nextValue = e.target.value;
              setInputText(nextValue);
              markUserTyping(nextValue);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmitForm();
              }
            }}
            placeholder="Escreva sua pergunta ou conte o que está acontecendo..."
            className="w-full resize-none bg-transparent text-sm sm:text-[15px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none leading-relaxed"
          />

          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80">
            <div className="flex items-center gap-1.5">
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleDictation}
                  disabled={isLoading}
                  title={isDictating ? 'Parar ditado ao vivo' : 'Ditar por voz'}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isDictating
                      ? 'bg-[#F26522] text-white animate-pulse'
                      : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {isDictating ? (
                    <MicOff className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {isDictating ? 'Ouvindo...' : 'Ditar'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={startAudioRecording}
                disabled={isLoading}
                title="Gravar mensagem de voz para o IAN"
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#F26522]" />
                <span>Falar por áudio</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-[#F26522] hover:bg-zinc-800 dark:hover:bg-[#dc5618] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Conversar</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </form>
  );

  return (
    <div
      style={{ fontFamily: SANS }}
      className={`fixed inset-0 z-[75] flex items-center justify-center transition-colors ${
        isExpanded
          ? 'bg-zinc-50/98 dark:bg-zinc-950/98 backdrop-blur-md p-0 sm:p-3 lg:p-4'
          : 'bg-zinc-950/60 backdrop-blur-sm p-2 sm:p-5'
      }`}
    >
      <div
        className={`relative w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden transition-all ${
          isExpanded
            ? 'h-full sm:rounded-3xl max-w-[1440px] shadow-2xl'
            : 'h-[90dvh] max-h-[820px] max-w-4xl rounded-3xl shadow-2xl'
        }`}
      >
        {/* ── HEADER IAN COM AVATAR VIVO ── */}
        <header className="px-4 sm:px-6 py-3 border-b border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              ref={hasUserMessages ? workspaceAvatarRef : undefined}
              onMouseEnter={() => setWorkspaceAvatarHovered(true)}
              onMouseLeave={() => setWorkspaceAvatarHovered(false)}
              className="w-[54px] h-[54px] rounded-full overflow-hidden border-2 border-[#F26522]/75 shadow-sm shrink-0 bg-zinc-900"
            >
              <IanRiveCanvas
                visualState={visualState}
                size={54}
                pointerOffset={workspacePointerOffset}
                isHovered={workspaceAvatarHovered}
                preferWebGL={hasUserMessages}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h2
                  style={{ fontFamily: FONT }}
                  className="text-base sm:text-lg font-black tracking-tight text-zinc-900 dark:text-white"
                >
                  IAN
                </h2>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      visualState.params.listening || visualState.params.speaking
                        ? 'bg-[#F26522]'
                        : visualState.params.executing || visualState.params.thinking
                        ? 'bg-amber-400'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {INTERACTION_STATE_META[visualState.interactionState]?.label ||
                      'Disponível'}
                  </span>
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {effectiveNavigationContext?.activeReportTitle
                  ? `Contexto: ${effectiveNavigationContext.activeReportTitle}${
                      effectiveNavigationContext.activeReportSectionTitle
                        ? ` · ${effectiveNavigationContext.activeReportSectionTitle}`
                        : ''
                    }`
                  : effectiveNavigationContext?.pageLabel
                  ? `Contexto: ${effectiveNavigationContext.pageLabel}`
                  : effectiveNavigationContext?.area === 'report_center'
                  ? 'Contexto: Central de Relatórios'
                  : 'Inteligência Artificial de Neurodesenvolvimento'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleVoiceEnabled}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isVoiceEnabled || isVoiceSpeaking
                  ? 'border-[#F26522] bg-orange-50 dark:bg-orange-950/30 text-[#F26522]'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
              }`}
              title={
                isVoiceEnabled
                  ? 'Desativar resposta por voz do IAN'
                  : 'Ativar resposta por voz e sincronização labial do IAN'
              }
              aria-pressed={isVoiceEnabled}
            >
              {isVoiceEnabled || isVoiceSpeaking ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">
                {isVoiceEnabled ? 'Voz ativa' : 'Voz'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleStartNewConversation}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Iniciar nova conversa preservando o histórico"
            >
              <MessageSquarePlus className="w-3.5 h-3.5 text-[#F26522]" />
              <span className="hidden md:inline">Nova conversa</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMemoryDrawer((v) => !v);
                setShowHistoryDrawer(false);
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showMemoryDrawer
                  ? 'border-[#F26522] bg-orange-50 dark:bg-orange-950/30 text-[#F26522]'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
              }`}
              title="Gerenciar notas de contexto que o IAN lembra"
            >
              <Brain className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Memória</span>
              {memoryNotes.length > 0 && (
                <span className="font-mono tabular-nums text-[11px] text-zinc-400">
                  {memoryNotes.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowHistoryDrawer((v) => !v);
                setShowMemoryDrawer(false);
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showHistoryDrawer
                  ? 'border-[#F26522] bg-orange-50 dark:bg-orange-950/30 text-[#F26522]'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
              }`}
              title="Ver conversas anteriores"
            >
              <History className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Histórico</span>
              <span className="font-mono tabular-nums text-[11px] text-zinc-400">
                {storeState.conversations.length}
              </span>
            </button>

            {hasUserMessages && (
              <button
                type="button"
                onClick={() => setConfirmClearModal(true)}
                className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-zinc-500 hover:text-rose-600 transition-colors cursor-pointer"
                title="Limpar conversa atual"
                aria-label="Limpar conversa atual"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              className="hidden sm:inline-flex p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
              title={isExpanded ? 'Modo compacto' : 'Expandir ambiente do IAN'}
              aria-label={isExpanded ? 'Modo compacto' : 'Expandir ambiente do IAN'}
            >
              {isExpanded ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleMinimize()}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Minimizar IAN para usar o painel livremente"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>Minimizar</span>
            </button>
          </div>
        </header>

        {/* ── CORPO DO AMBIENTE DE CONVERSA + DRAWER DE HISTÓRICO ── */}
        <div className="relative flex-1 min-h-0 flex overflow-hidden bg-[#FAFAFA] dark:bg-zinc-950">
          {/* Drawer lateral de Histórico */}
          {showHistoryDrawer && (
            <aside className="w-full sm:w-80 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col shrink-0 z-20 absolute sm:relative inset-y-0 left-0 shadow-xl sm:shadow-none">
              <div className="px-4 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Conversas Salvas
                </span>
                <button
                  type="button"
                  onClick={() => setShowHistoryDrawer(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {storeState.conversations.map((conv) => {
                  const isActive = conv.id === activeConversation?.id;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelectConversation(conv.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#F26522]/60 bg-orange-50/50 dark:bg-orange-950/20'
                          : 'border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <div className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {conv.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center justify-between font-mono tabular-nums">
                        <span>{conv.messages.length} msg</span>
                        <span>
                          {new Date(conv.updatedAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                          })}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Drawer lateral de Memória Pessoal Editável */}
          {showMemoryDrawer && (
            <aside className="w-full sm:w-80 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col shrink-0 z-20 absolute sm:relative inset-y-0 left-0 shadow-xl sm:shadow-none">
              <div className="px-4 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
                    Memória do IAN
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Notas pessoais editáveis e isoladas
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMemoryDrawer(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 border-b border-zinc-100 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-1.5">
                  {(['contexto', 'objetivo', 'preferencia'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewMemoryCategory(cat)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                        newMemoryCategory === cat
                          ? 'bg-[#F26522] text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800'
                      }`}
                    >
                      {cat === 'preferencia' ? 'Preferência' : cat === 'objetivo' ? 'Objetivo' : 'Contexto'}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={newMemoryText}
                  onChange={(e) => setNewMemoryText(e.target.value)}
                  maxLength={280}
                  placeholder="Ex.: Estou assumindo liderança de uma equipe de 8 pessoas..."
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 p-2.5 text-xs text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#F26522] resize-none"
                />
                <button
                  type="button"
                  disabled={!newMemoryText.trim()}
                  onClick={() => {
                    const updated = addIanMemoryNote(
                      currentUser.id,
                      currentUser.role,
                      newMemoryText,
                      newMemoryCategory
                    );
                    setMemoryNotes(updated);
                    setNewMemoryText('');
                  }}
                  className="w-full py-2 rounded-xl bg-zinc-900 dark:bg-[#F26522] hover:bg-zinc-800 dark:hover:bg-[#dc5618] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Salvar nota</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {memoryNotes.length === 0 ? (
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 text-center py-6 px-2 leading-relaxed">
                    Nenhuma nota pessoal salva. Seus resultados reais e histórico de conversa continuam disponíveis automaticamente.
                  </p>
                ) : (
                  memoryNotes.map((note) => {
                    const isEditing = editingMemoryId === note.id;
                    return (
                      <div
                        key={note.id}
                        className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#F26522]">
                            {note.category}
                          </span>
                          <div className="flex items-center gap-1">
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMemoryId(note.id);
                                  setEditingMemoryText(note.content);
                                }}
                                className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                                title="Editar nota"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setMemoryNotes(
                                  deleteIanMemoryNote(currentUser.id, currentUser.role, note.id)
                                );
                                if (editingMemoryId === note.id) setEditingMemoryId(null);
                              }}
                              className="p-1 rounded-md text-zinc-400 hover:text-rose-600 cursor-pointer"
                              title="Esquecer nota"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-1.5">
                            <textarea
                              rows={2}
                              value={editingMemoryText}
                              onChange={(e) => setEditingMemoryText(e.target.value)}
                              maxLength={280}
                              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-[#F26522] resize-none"
                            />
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingMemoryId(null)}
                                className="px-2 py-1 rounded-lg text-[11px] font-semibold text-zinc-500 cursor-pointer"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMemoryNotes(
                                    updateIanMemoryNote(
                                      currentUser.id,
                                      currentUser.role,
                                      note.id,
                                      editingMemoryText
                                    )
                                  );
                                  setEditingMemoryId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#F26522] text-white text-[11px] font-bold cursor-pointer"
                              >
                                Atualizar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed whitespace-pre-line">
                            {note.content}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {memoryNotes.length > 0 && (
                <div className="p-3 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() =>
                      setMemoryNotes(clearIanMemoryNotes(currentUser.id, currentUser.role))
                    }
                    className="w-full py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-[11px] font-bold text-zinc-500 hover:text-rose-600 hover:border-rose-300 transition-colors cursor-pointer"
                  >
                    Esquecer todas as notas
                  </button>
                </div>
              )}
            </aside>
          )}

          {/* Área Principal de Conversa */}
          <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
            {!hasUserMessages ? (
              /* ── AMBIENTE DE ACOLHIMENTO INICIAL (NÃO É UM CHAT VAZIO) ── */
              <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-10 flex items-center justify-center">
                <div className="w-full max-w-3xl space-y-6 my-auto">
                  {/* Saudação Dinâmica Humanizada + Retrato Executivo Vivo do Mentor IAN */}
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F26522]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        Assessment COMET ·{' '}
                        {currentUser.role === 'empresa'
                          ? currentUser.companyName || 'Gestão Corporativa'
                          : currentUser.role === 'admin'
                          ? 'Ambiente Master'
                          : currentUser.name}
                      </span>
                    </div>

                    <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 p-5 sm:p-7 shadow-2xs flex flex-col sm:flex-row items-center sm:items-start gap-5">
                      <div className="shrink-0 flex flex-col items-center gap-1.5">
                        <div
                          ref={!hasUserMessages ? workspaceAvatarRef : undefined}
                          onMouseEnter={() => setWorkspaceAvatarHovered(true)}
                          onMouseLeave={() => setWorkspaceAvatarHovered(false)}
                          className="w-[116px] h-[116px] rounded-full overflow-hidden border-2 border-[#F26522]/75 shadow-md bg-zinc-900"
                        >
                          <IanRiveCanvas
                            visualState={visualState}
                            size={116}
                            pointerOffset={workspacePointerOffset}
                            isHovered={workspaceAvatarHovered}
                            preferWebGL
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                          Mentor Executivo
                        </span>
                      </div>
                      <p className="text-[15px] sm:text-base text-zinc-800 dark:text-zinc-100 leading-relaxed whitespace-pre-line">
                        {firstGreetingMessage?.text}
                      </p>
                    </div>
                  </div>

                  {/* Entrada Conversacional Central Convidativa */}
                  {renderComposer('hero')}

                  {renderErrorNotice()}

                  {/* Cards de Início Rápido (respeitando permissões) */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      Caminhos rápidos para começar
                    </div>
                    <div
                      className={`grid grid-cols-1 ${
                        visibleQuickCards.length === 4
                          ? 'sm:grid-cols-2 lg:grid-cols-4'
                          : 'sm:grid-cols-3'
                      } gap-3`}
                    >
                      {visibleQuickCards.map((card) => (
                        <button
                          key={card.id}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void handleSendTurn({ text: card.prompt })}
                          className="group text-left p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-[#F26522] hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center shrink-0">
                              {card.icon}
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-zinc-300 dark:text-zinc-600 group-hover:text-[#F26522] transition-colors" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-zinc-900 dark:text-white">
                              {card.title}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                              “{card.prompt}”
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ── FLUXO ATIVO DE CONVERSA, LEITURA E AÇÕES REAIS ── */
              <>
                <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
                  <div className="max-w-3xl mx-auto space-y-6">
                    {activeConversation.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col gap-3 ${
                          msg.sender === 'user' ? 'items-end' : 'items-start'
                        }`}
                      >
                        {msg.sender === 'user' ? (
                          <div className="max-w-[90%] sm:max-w-[78%] rounded-2xl rounded-br-sm px-4 py-3 bg-zinc-900 dark:bg-zinc-800 text-white text-sm leading-relaxed">
                            {msg.viaVoice && (
                              <div className="text-[11px] font-semibold text-orange-300 flex items-center gap-1 mb-1">
                                <Volume2 className="w-3 h-3" />
                                <span>Mensagem por voz</span>
                              </div>
                            )}
                            <p className="whitespace-pre-line">{msg.text}</p>
                          </div>
                        ) : (
                          <div className="w-full space-y-3.5">
                            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 px-5 py-4 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-full overflow-hidden border border-[#F26522]/75 shadow-2xs shrink-0 bg-zinc-900">
                                    <IanRiveCanvas
                                      visualState={{
                                        ...visualState,
                                        interactionState: 'respondendo',
                                        expression:
                                          msg.avatarDirective?.expression ||
                                          visualState.expression,
                                      }}
                                      size={32}
                                      enableLivingMotion={false}
                                      preferWebGL={false}
                                    />
                                  </div>
                                  <span
                                    style={{ fontFamily: FONT }}
                                    className="text-sm font-black tracking-tight text-zinc-900 dark:text-white"
                                  >
                                    IAN
                                  </span>
                                </div>
                                {(() => {
                                  const isThisSpeaking =
                                    isVoiceSpeaking && speakingMessageId === msg.id;
                                  const speechPayload = msg.clarifyingQuestion
                                    ? `${msg.text} ${msg.clarifyingQuestion}`
                                    : msg.text;
                                  return (
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (isThisSpeaking) {
                                            ianVoiceEngine.stop();
                                          } else {
                                            void ianVoiceEngine.speakText(speechPayload, {
                                              messageId: msg.id,
                                              expression: msg.avatarDirective?.expression,
                                            });
                                          }
                                        }}
                                        className={`px-2 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                          isThisSpeaking
                                            ? 'border-[#F26522] bg-orange-50 dark:bg-orange-950/30 text-[#F26522]'
                                            : 'border-zinc-200 dark:border-zinc-700 hover:border-[#F26522] text-zinc-600 dark:text-zinc-300'
                                        }`}
                                        title={
                                          isThisSpeaking
                                            ? 'Parar áudio do IAN'
                                            : 'Ouvir resposta do IAN'
                                        }
                                      >
                                        {isThisSpeaking ? (
                                          <>
                                            <Square className="w-2.5 h-2.5 fill-current" />
                                            <span>Parar</span>
                                          </>
                                        ) : (
                                          <>
                                            <Volume2 className="w-3 h-3" />
                                            <span>Ouvir</span>
                                          </>
                                        )}
                                      </button>
                                      <span className="text-[11px] font-mono tabular-nums text-zinc-400">
                                        {new Date(msg.createdAt).toLocaleTimeString('pt-BR', {
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })}
                                      </span>
                                    </div>
                                  );
                                })()}
                              </div>

                              <p className="text-sm sm:text-[15px] text-zinc-800 dark:text-zinc-100 leading-relaxed whitespace-pre-line">
                                {msg.text}
                              </p>

                              {msg.clarifyingQuestion && (
                                <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800 text-sm text-zinc-700 dark:text-zinc-200 font-medium">
                                  {msg.clarifyingQuestion}
                                </div>
                              )}
                            </div>

                            {/* Bloco Visual com Dados Reais COMET */}
                            {msg.visualWidget && msg.visualWidget !== 'none' && (
                              <IanVisualInsights
                                widget={msg.visualWidget}
                                snapshot={snapshot}
                                onExecuteAction={executeAction}
                              />
                            )}

                            {/* Ações Reais no Sistema (abrir relatório, PDI, áreas, testes, criar time/link/PDI/memória) */}
                            {msg.actions && msg.actions.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {msg.actions.map((action, idx) => {
                                  const doneLabel = executedActionLabels[action.id];
                                  const isWriteAction =
                                    action.type === 'create_squad' ||
                                    action.type === 'create_invite_link' ||
                                    action.type === 'update_pdi_status' ||
                                    action.type === 'save_memory_note';
                                  return (
                                    <button
                                      key={action.id || `${msg.id}_act_${idx}`}
                                      type="button"
                                      disabled={Boolean(doneLabel && isWriteAction)}
                                      onClick={() => executeAction(action)}
                                      className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all ${
                                        doneLabel
                                          ? 'bg-emerald-600 text-white shadow-xs cursor-default'
                                          : isWriteAction
                                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer'
                                          : idx === 0
                                          ? 'bg-[#F26522] hover:bg-[#dc5618] text-white shadow-xs cursor-pointer'
                                          : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 hover:border-[#F26522] cursor-pointer'
                                      }`}
                                    >
                                      {doneLabel ? (
                                        <Check className="w-3.5 h-3.5" />
                                      ) : action.type === 'open_pdi' || action.type === 'update_pdi_status' ? (
                                        <Target className="w-3.5 h-3.5" />
                                      ) : action.type === 'open_area' ? (
                                        <Layers className="w-3.5 h-3.5" />
                                      ) : action.type === 'open_report_center' ? (
                                        <BookOpen className="w-3.5 h-3.5" />
                                      ) : action.type === 'create_squad' ? (
                                        <Users className="w-3.5 h-3.5" />
                                      ) : action.type === 'save_memory_note' ? (
                                        <Brain className="w-3.5 h-3.5" />
                                      ) : action.type === 'create_invite_link' ? (
                                        <Plus className="w-3.5 h-3.5" />
                                      ) : (
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      )}
                                      <span>{doneLabel || action.label}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Chips de Aprofundamento Rápido */}
                            {msg.followUpChips && msg.followUpChips.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {msg.followUpChips.map((chip, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => void handleSendTurn({ text: chip })}
                                    className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-[#F26522] text-xs font-medium text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                  >
                                    <span>{chip}</span>
                                    <ArrowRight className="w-3 h-3 text-zinc-400" />
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Testes Principais (máx 3) */}
                            {msg.principalTests && msg.principalTests.length > 0 && (
                              <div className="space-y-2.5 pt-1">
                                <div className="text-xs font-bold uppercase tracking-wider text-[#F26522]">
                                  Instrumentos principais recomendados
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                  {msg.principalTests
                                    .slice(0, 3)
                                    .map((rec, idx) =>
                                      renderRecommendedTestCard(
                                        rec,
                                        `Principal #${idx + 1}`,
                                        true
                                      )
                                    )}
                                </div>
                              </div>
                            )}

                            {/* Testes Complementares */}
                            {msg.complementaryTests && msg.complementaryTests.length > 0 && (
                              <div className="space-y-2.5 pt-1">
                                <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                  Complementares recomendados
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {msg.complementaryTests.map((rec) =>
                                    renderRecommendedTestCard(rec, 'Complementar', false)
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    {isLoading && (
                      <div className="flex items-center gap-2.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-3 w-fit">
                        <Loader2 className="w-4 h-4 animate-spin text-[#F26522]" />
                        <span>IAN está analisando seu contexto e seus dados...</span>
                      </div>
                    )}

                    {renderErrorNotice()}

                    <div ref={threadEndRef} />
                  </div>
                </div>

                {/* Barra de entrada em conversa ativa */}
                <div className="px-4 sm:px-8 py-3 border-t border-zinc-200/80 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 shrink-0">
                  <div className="max-w-3xl mx-auto">{renderComposer('docked')}</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── MODAL DE CONFIRMAÇÃO EXPLÍCITA PARA LIMPAR CONVERSA ── */}
      {confirmClearModal && (
        <div className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Limpar conversa atual?
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Isso reinicia apenas esta conversa ativa com o IAN. Seus testes, resultados, PDI e outras conversas salvas no histórico continuam preservados.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearModal(false)}
                className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmClearCurrentConversation}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                Limpar conversa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
