import { apiFetch } from '../database/memoryCloudStore';
import React, { useEffect, useRef, useState } from 'react';
import { AuthUser } from '../../types/auth';
import { getTestSummaryById } from '../tests/catalogSummary';
import {
  getCompanyTestBalance,
  isTestUnlockedForUser,
} from '../auth/licensingStore';
import { FONT } from '../../data/discData';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  ExternalLink,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Square,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';

interface RecommendedTestItem {
  id: string;
  reason: string;
}

interface AgentMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  viaVoice?: boolean;
  followUpQuestions?: string[];
  principalTests?: RecommendedTestItem[];
  complementaryTests?: RecommendedTestItem[];
}

interface CometDiagnosticAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser;
  completedTestIds?: string[];
  companyId?: string;
  onLaunchTest?: (testId: string) => void;
  onOpenOffers?: (highlightTestId?: string) => void;
  onOpenCompanyTestsLinks?: () => void;
}

const STARTER_PROMPTS: Record<string, string[]> = {
  pessoal: [
    'Sinto que me saboto e procrastino em metas importantes, quero entender o motivo.',
    'Estou em dúvida sobre transição de carreira e quero alinhar talentos e propósito.',
    'Tenho reagido com impulsividade ou esgotamento quando a pressão aumenta.',
  ],
  empresa: [
    'Precisamos avaliar líderes atuais e mapear sucessores para gerência.',
    'Minha equipe comercial e operacional vive em atrito de comunicação.',
    'Quero prevenir burnout e melhorar segurança psicológica no time.',
  ],
  admin: [
    'Cliente em transição de carreira com ansiedade alta e conflitos no trabalho.',
    'Paciente com suspeita de esgotamento ocupacional e dificuldade de atenção.',
    'Empresa buscando bateria completa de cultura, liderança e perfil comportamental.',
  ],
};

export const CometDiagnosticAgentModal: React.FC<CometDiagnosticAgentModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  completedTestIds = [],
  companyId,
  onLaunchTest,
  onOpenOffers,
  onOpenCompanyTestsLinks,
}) => {
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text:
        currentUser.role === 'empresa'
          ? 'Olá! Sou o Agente Diagnóstico COMET. Conte por voz ou texto qual desafio sua equipe, liderança ou processo de contratação enfrenta — farei perguntas estratégicas e indicarei até 3 testes principais + complementares do nosso catálogo.'
          : currentUser.role === 'admin'
          ? 'Olá, Master! Descreva por voz ou texto o caso do cliente, empresa ou paciente para eu cruzar todos os 45 instrumentos do catálogo COMET e recomendar até 3 testes principais + complementares.'
          : 'Olá! Sou o Agente Diagnóstico COMET. Conte por voz ou texto o que você está vivendo ou buscando entender hoje — farei perguntas direcionadas para recomendar até 3 testes principais + complementares sob medida.',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Web Speech API live dictation
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<any>(null);
  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  // MediaRecorder audio recording for Gemini 3.5 Transcribe
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  }, [isOpen, messages.length, isLoading]);

  useEffect(() => {
    return () => {
      stopDictation();
      cancelAudioRecording();
    };
  }, []);

  if (!isOpen) return null;

  const toggleDictation = () => {
    if (isDictating) {
      stopDictation();
      return;
    }
    setErrorMsg(null);
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Ditado ao vivo indisponível neste navegador. Use a gravação de áudio ou digite.');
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

      rec.onerror = () => {
        setIsDictating(false);
      };

      rec.onend = () => {
        setIsDictating(false);
      };

      recognitionRef.current = rec;
      rec.start();
      setIsDictating(true);
    } catch {
      setErrorMsg('Não foi possível ativar o microfone para ditado. Verifique a permissão.');
      setIsDictating(false);
    }
  };

  const startAudioRecording = async () => {
    if (isLoading) return;
    stopDictation();
    setErrorMsg(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Gravação de áudio não suportada neste navegador.');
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

      recorder.onstop = async () => {
        const chunks = [...audioChunksRef.current];
        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        cleanupMediaRecorder();
        if (chunks.length === 0) return;

        const blob = new Blob(chunks, { type: actualMime });
        if (blob.size < 400) {
          setErrorMsg('Áudio muito curto. Fale por alguns segundos antes de enviar.');
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
          if (base64) {
            void callRecommenderApi({ audioBase64: base64, audioMimeType: actualMime.split(';')[0] });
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
      setErrorMsg(
        'Permissão do microfone negada ou indisponível. Libere o microfone no navegador ou use o texto.'
      );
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

  const callRecommenderApi = async (params: {
    text?: string;
    audioBase64?: string;
    audioMimeType?: string;
  }) => {
    setErrorMsg(null);
    stopDictation();

    const apiHistory = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ sender: m.sender, text: m.text }));

    let nextMessages = [...messages];
    if (params.text) {
      const userMsg: AgentMessage = {
        id: `msg_${Date.now()}_u`,
        sender: 'user',
        text: params.text,
      };
      nextMessages = [...nextMessages, userMsg];
      apiHistory.push({ sender: 'user', text: params.text });
      setMessages(nextMessages);
      setInputText('');
    }

    setIsLoading(true);
    try {
      const resp = await apiFetch('/api/ai-recommender', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiHistory,
          role: currentUser.role,
          companyName: currentUser.companyName,
          completedTestIds,
          audioBase64: params.audioBase64,
          audioMimeType: params.audioMimeType,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Erro ao processar solicitação com o Agente de IA.');
      }

      const updated: AgentMessage[] = [...nextMessages];
      if (data.transcript && !params.text) {
        updated.push({
          id: `msg_${Date.now()}_u_voice`,
          sender: 'user',
          text: data.transcript,
          viaVoice: true,
        });
      }

      updated.push({
        id: `msg_${Date.now()}_a`,
        sender: 'assistant',
        text: data.assistantMessage || 'Analisei seu relato e organizei as indicações abaixo.',
        followUpQuestions: Array.isArray(data.followUpQuestions)
          ? data.followUpQuestions
          : [],
        principalTests: Array.isArray(data.principalTests) ? data.principalTests : [],
        complementaryTests: Array.isArray(data.complementaryTests)
          ? data.complementaryTests
          : [],
      });

      setMessages(updated);
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Não foi possível conectar ao Agente de IA COMET agora.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendText = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = inputText.trim();
    if (!clean || isLoading) return;
    void callRecommenderApi({ text: clean });
  };

  const handleResetChat = () => {
    stopDictation();
    cancelAudioRecording();
    setErrorMsg(null);
    setInputText('');
    setMessages((prev) => [prev[0]]);
  };

  const renderRecommendedCard = (
    rec: RecommendedTestItem,
    badgeLabel: string,
    isPrincipal: boolean
  ) => {
    const def = getTestSummaryById(rec.id);
    if (!def) return null;

    const isPersonal = currentUser.role === 'pessoal';
    const isCompany = currentUser.role === 'empresa';
    const isUnlockedPersonal = isPersonal ? isTestUnlockedForUser(currentUser, def.id) : true;
    const companyBal =
      isCompany && companyId ? getCompanyTestBalance(companyId, def.id) : null;

    return (
      <div
        key={`${badgeLabel}_${def.id}`}
        className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 ${
          isPrincipal
            ? 'border-[#F26522]/40 bg-orange-50/45 dark:bg-orange-950/20'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span
              className={`px-2 py-0.5 rounded-md ${
                isPrincipal
                  ? 'bg-[#F26522] text-white'
                  : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
              }`}
            >
              {badgeLabel}
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-mono">
              {def.dimensionName} · ~{def.estimatedMinutes} min
            </span>
          </div>

          <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
            {def.name}
          </h4>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {rec.reason}
          </p>

          {def.requiresCRP && (
            <div className="text-[11px] font-bold text-teal-700 dark:text-teal-300 flex items-center gap-1 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Protocolo Técnico CRP / CRM</span>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
          {isPersonal && (
            <>
              <span
                className={`text-[11px] font-bold inline-flex items-center gap-1 ${
                  isUnlockedPersonal
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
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
                    onClose();
                    onLaunchTest?.(def.id);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Iniciar Teste</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOffers?.(def.id);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Liberar / Oferta</span>
                </button>
              )}
            </>
          )}

          {isCompany && (
            <>
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 font-mono">
                {companyBal && companyBal.remaining > 0
                  ? `${companyBal.remaining} crédito(s) disponíveis`
                  : 'Sem créditos disponíveis'}
              </span>

              {companyBal && companyBal.remaining > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCompanyTestsLinks?.();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Gerar Link</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOffers?.(def.id);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Adquirir Créditos</span>
                </button>
              )}
            </>
          )}

          {currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLaunchTest?.(def.id);
              }}
              className="ml-auto px-3.5 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#d95619] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Abrir no Master</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const starters = STARTER_PROMPTS[currentUser.role] || STARTER_PROMPTS.pessoal;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-4xl h-[92dvh] max-h-[820px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-[#0F0C29] via-[#1B1A4B] to-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#F26522] flex items-center justify-center shrink-0 shadow-md">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 style={{ fontFamily: FONT }} className="text-base sm:text-lg font-black truncate">
                  Agente de IA Diagnóstico COMET
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-white/15 text-[10px] font-bold uppercase tracking-wider shrink-0">
                  Voz &amp; Texto
                </span>
              </div>
              <p className="text-[11px] text-white/75 truncate">
                Analisa seu relato e recomenda até 3 testes principais + complementares entre os 45 instrumentos.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetChat}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              title="Reiniciar conversa"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              title="Fechar Agente"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-[#F7F8FC] dark:bg-slate-950/60">
          {messages.length === 1 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Exemplos rápidos do que você pode relatar ou gravar por áudio:
              </div>
              <div className="flex flex-wrap gap-2">
                {starters.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void callRecommenderApi({ text: prompt })}
                    className="text-left px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#F26522] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    “{prompt}”
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col gap-3 ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-2xs ${
                  msg.sender === 'user'
                    ? 'bg-[#0F0C29] text-white rounded-br-md'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-md'
                }`}
              >
                {msg.viaVoice && (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1 mb-1">
                    <Volume2 className="w-3 h-3" />
                    <span>Transcrição por Voz (Gemini)</span>
                  </div>
                )}
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>

              {/* Follow-up investigative questions */}
              {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                <div className="w-full max-w-[95%] bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 rounded-2xl p-4 space-y-2.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Perguntas para afinar a recomendação (clique ou responda por voz/texto):</span>
                  </div>
                  <div className="space-y-1.5">
                    {msg.followUpQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setInputText((prev) =>
                            prev.trim()
                              ? `${prev.trim()} | Sobre "${q}": `
                              : `Sobre "${q}": `
                          )
                        }
                        className="w-full text-left px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-800 hover:border-[#F26522] text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                      >
                        <span>{idx + 1}. {q}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Principal Tests (max 3) */}
              {msg.principalTests && msg.principalTests.length > 0 && (
                <div className="w-full space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-[#F26522]">
                    Testes Principais Indicados (Máx. 3)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {msg.principalTests
                      .slice(0, 3)
                      .map((rec, idx) =>
                        renderRecommendedCard(rec, `Principal #${idx + 1}`, true)
                      )}
                  </div>
                </div>
              )}

              {/* Complementary Tests */}
              {msg.complementaryTests && msg.complementaryTests.length > 0 && (
                <div className="w-full space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Testes Complementares Recomendados
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {msg.complementaryTests.map((rec) =>
                      renderRecommendedCard(rec, 'Complementar', false)
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-[#F26522]" />
              <span>Analisando relato nos 45 instrumentos COMET...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Composer (Voice + Dictation + Text) */}
        <form
          onSubmit={handleSendText}
          className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 shrink-0"
        >
          {isRecordingAudio ? (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800">
              <div className="flex items-center gap-2.5 text-xs font-extrabold text-rose-700 dark:text-rose-300">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
                <span>
                  Gravando áudio para o Agente COMET ({recordingSeconds}s)... Fale seu relato livremente.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={cancelAudioRecording}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={stopAndSendAudio}
                  className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Parar e Analisar Áudio</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendText();
                  }
                }}
                placeholder="Descreva seu momento, problema da equipe ou dúvida clínica... (ou use o microfone)"
                className="flex-1 resize-none px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#F26522]/40 outline-none"
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleDictation}
                  disabled={isLoading}
                  title={isDictating ? 'Parar ditado ao vivo' : 'Ditar por voz no campo de texto'}
                  className={`p-3 rounded-2xl border text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                    isDictating
                      ? 'bg-amber-500 border-amber-500 text-slate-950 animate-pulse'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {isDictating ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <button
                type="button"
                onClick={startAudioRecording}
                disabled={isLoading}
                title="Gravar áudio completo e enviar para transcrição Gemini"
                className="px-3.5 py-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span className="hidden sm:inline">Áudio</span>
              </button>

              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="px-4 py-3 rounded-2xl bg-[#F26522] hover:bg-[#d95619] disabled:opacity-45 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
