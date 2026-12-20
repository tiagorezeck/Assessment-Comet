import { apiFetch } from '../../database/memoryCloudStore';
import { IanExpression } from '../types';

export type IanPtBrVisemeCue =
  | 'sil'
  | 'PP'
  | 'FF'
  | 'DD'
  | 'kk'
  | 'SS'
  | 'aa'
  | 'E'
  | 'ih'
  | 'oh'
  | 'ou';

export interface IanVoiceVisemeFrame {
  isSpeakingVoice: boolean;
  /** Abertura da mandíbula (0..1) sincronizada com energia vocal real */
  jawOpen: number;
  /** Abertura vertical dos lábios (0..1) */
  mouthOpen: number;
  /** Arredondamento labial para vogais /o/ /u/ (0..1) */
  mouthPucker: number;
  /** Abertura lateral /i/ /e/ ou sorriso fonético (0..1) */
  mouthWide: number;
  /** Funil labial suave para fricativas /f/ /v/ /s/ (0..1) */
  mouthFunnel: number;
  /** Micro-pausa respiratória natural entre frases (0..1) */
  breathPause: number;
  /** Visema estimado em português brasileiro para mapeamento fonético */
  visemeCode: IanPtBrVisemeCue;
}

const SILENT_FRAME: IanVoiceVisemeFrame = {
  isSpeakingVoice: false,
  jawOpen: 0,
  mouthOpen: 0,
  mouthPucker: 0,
  mouthWide: 0,
  mouthFunnel: 0,
  breathPause: 0,
  visemeCode: 'sil',
};

type VoiceListener = (speaking: boolean, activeMessageId: string | null) => void;

/**
 * Motor de voz em tempo real do IAN.
 * Reproduz áudio real via Gemini TTS (/api/ian/tts) analisado por Web Audio API
 * (AnalyserNode) para sincronizar mandíbula, lábios e pausas entre frases,
 * com fallback seguro para Web Speech API (pt-BR) quando necessário.
 * Em respostas apenas em texto ou silêncio, garante frame zerado (sem fala falsa).
 */
class IanVoiceEngine {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> | null = null;
  private currentAudioEl: HTMLAudioElement | null = null;
  private currentSourceNode: MediaElementAudioSourceNode | null = null;
  private currentBufferSource: AudioBufferSourceNode | null = null;
  private currentObjectUrl: string | null = null;
  private activeAbort: AbortController | null = null;

  private isPlaying = false;
  private activeMessageId: string | null = null;
  private usingWebSpeechFallback = false;
  private webSpeechSyllablePulse = 0;
  private webSpeechLastBoundaryAt = 0;
  private webSpeechText = '';
  private webSpeechCharIndex = 0;
  private silenceStreakMs = 0;
  private lastSampleAt = 0;
  private smoothJaw = 0;
  private smoothWide = 0;
  private smoothPucker = 0;
  private smoothFunnel = 0;
  private listeners = new Set<VoiceListener>();

  public subscribe(listener: VoiceListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitState() {
    this.listeners.forEach((fn) => fn(this.isPlaying, this.activeMessageId));
  }

  public getIsSpeaking(): boolean {
    return this.isPlaying;
  }

  public getActiveMessageId(): string | null {
    return this.activeMessageId;
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!this.audioCtx) {
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    if (!this.analyser) {
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.55;
      this.freqBuffer = new Uint8Array(
        new ArrayBuffer(this.analyser.frequencyBinCount)
      );
    }
    return this.audioCtx;
  }

  public stop(): void {
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }

    if (this.currentBufferSource) {
      try {
        this.currentBufferSource.onended = null;
        this.currentBufferSource.stop();
        this.currentBufferSource.disconnect();
      } catch {
        // ignore
      }
      this.currentBufferSource = null;
    }

    if (this.currentAudioEl) {
      try {
        this.currentAudioEl.pause();
        this.currentAudioEl.src = '';
      } catch {
        // ignore
      }
      this.currentAudioEl = null;
    }

    if (this.currentSourceNode) {
      try {
        this.currentSourceNode.disconnect();
      } catch {
        // ignore
      }
      this.currentSourceNode = null;
    }

    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    this.usingWebSpeechFallback = false;
    this.webSpeechSyllablePulse = 0;
    this.smoothJaw = 0;
    this.smoothWide = 0;
    this.smoothPucker = 0;
    this.smoothFunnel = 0;
    this.silenceStreakMs = 0;

    if (this.isPlaying || this.activeMessageId) {
      this.isPlaying = false;
      this.activeMessageId = null;
      this.emitState();
    }
  }

  public async speakText(
    text: string,
    options?: { messageId?: string; expression?: IanExpression }
  ): Promise<void> {
    const clean = text.trim();
    if (!clean) return;

    this.stop();

    const msgId = options?.messageId || `tts_${Date.now()}`;
    const controller = new AbortController();
    this.activeAbort = controller;
    this.activeMessageId = msgId;

    try {
      const response = await apiFetch('/api/ian/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          expression: options?.expression || 'neutro',
        }),
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      if (response.ok) {
        const data = (await response.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };

        if (data.audioBase64 && !controller.signal.aborted) {
          const played = await this.playWavBase64(data.audioBase64, msgId, controller.signal);
          if (played) return;
        }
      }
    } catch {
      if (controller.signal.aborted) return;
    }

    // Fallback limpo com Web Speech API (pt-BR) mantendo sincronização silábica
    if (!controller.signal.aborted) {
      this.speakWithWebSpeechFallback(clean, msgId);
    }
  }

  private async playWavBase64(
    base64: string,
    msgId: string,
    signal: AbortSignal
  ): Promise<boolean> {
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.analyser) return false;

    try {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
      if (signal.aborted) return false;

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      this.currentBufferSource = source;
      this.usingWebSpeechFallback = false;
      this.isPlaying = true;
      this.activeMessageId = msgId;
      this.lastSampleAt = performance.now();
      this.emitState();

      source.onended = () => {
        if (this.currentBufferSource === source) {
          this.stop();
        }
      };

      source.start(0);
      return true;
    } catch {
      return false;
    }
  }

  private speakWithWebSpeechFallback(text: string, msgId: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.stop();
      return;
    }

    try {
      const clean = text
        .replace(/[*_`#>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 950);
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;
      utterance.pitch = 0.94;

      const voices = window.speechSynthesis.getVoices();
      const ptMale =
        voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('pt') &&
            /daniel|felipe|rafael|tiago|antonio|ricardo|google português/i.test(v.name)
        ) || voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
      if (ptMale) {
        utterance.voice = ptMale;
      }

      this.usingWebSpeechFallback = true;
      this.webSpeechText = clean.toLowerCase();
      this.webSpeechCharIndex = 0;
      this.isPlaying = true;
      this.activeMessageId = msgId;
      this.webSpeechLastBoundaryAt = performance.now();
      this.emitState();

      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        this.webSpeechLastBoundaryAt = performance.now();
        this.webSpeechSyllablePulse = 1;
        if (typeof event.charIndex === 'number') {
          this.webSpeechCharIndex = event.charIndex;
        }
      };

      utterance.onend = () => {
        this.stop();
      };

      utterance.onerror = () => {
        this.stop();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      this.stop();
    }
  }

  /**
   * Amostra visemas frame a frame (60fps) a partir da energia espectral real da voz.
   * Nunca retorna movimento quando não há voz ativa.
   */
  public sampleVisemes(nowMs: number): IanVoiceVisemeFrame {
    if (!this.isPlaying) {
      return SILENT_FRAME;
    }

    const dt = Math.min(0.05, Math.max(0.004, (nowMs - (this.lastSampleAt || nowMs)) / 1000));
    this.lastSampleAt = nowMs;

    let targetJaw = 0;
    let targetWide = 0;
    let targetPucker = 0;
    let targetFunnel = 0;
    let breathPause = 0;

    let visemeCode: IanPtBrVisemeCue = 'sil';

    if (!this.usingWebSpeechFallback && this.analyser && this.freqBuffer) {
      this.analyser.getByteFrequencyData(this.freqBuffer);
      const len = this.freqBuffer.length;

      // Sub-bandas formantes aproximadas (24kHz/48kHz -> bins 1..len)
      let lowEnergy = 0;
      let midEnergy = 0;
      let highEnergy = 0;
      const lowEnd = Math.max(4, Math.floor(len * 0.14));
      const midEnd = Math.max(lowEnd + 4, Math.floor(len * 0.38));

      for (let i = 1; i < len; i++) {
        const val = this.freqBuffer[i] / 255;
        if (i < lowEnd) lowEnergy += val;
        else if (i < midEnd) midEnergy += val;
        else highEnergy += val;
      }

      lowEnergy /= Math.max(1, lowEnd - 1);
      midEnergy /= Math.max(1, midEnd - lowEnd);
      highEnergy /= Math.max(1, len - midEnd);

      const rms = lowEnergy * 0.55 + midEnergy * 0.35 + highEnergy * 0.1;

      if (rms < 0.045) {
        this.silenceStreakMs += dt * 1000;
        if (this.silenceStreakMs > 180 && this.silenceStreakMs < 700) {
          breathPause = 0.25;
          targetJaw = 0.045;
        }
        visemeCode = this.silenceStreakMs < 110 ? 'PP' : 'sil';
      } else {
        this.silenceStreakMs = 0;
        const scaled = Math.min(1, Math.max(0, (rms - 0.04) * 2.15));
        targetJaw = scaled;

        // Classificação espectral por formantes (F1/F2/fricção)
        if (highEnergy > midEnergy * 0.85 && highEnergy > 0.12) {
          targetFunnel = Math.min(0.65, highEnergy * 1.4);
          targetJaw *= 0.65;
          visemeCode = highEnergy > 0.28 ? 'SS' : 'FF';
        } else if (lowEnergy > midEnergy * 1.18) {
          targetPucker = Math.min(0.7, (lowEnergy - midEnergy) * 2.4);
          visemeCode = lowEnergy > 0.35 ? 'oh' : 'ou';
        } else if (midEnergy > lowEnergy * 1.12) {
          targetWide = Math.min(0.6, midEnergy * 1.1);
          visemeCode = midEnergy > 0.32 ? 'ih' : 'E';
        } else {
          visemeCode = scaled > 0.45 ? 'aa' : 'DD';
        }
      }
    } else if (this.usingWebSpeechFallback) {
      this.webSpeechSyllablePulse *= Math.exp(-7.5 * dt);
      const sinceBoundary = nowMs - this.webSpeechLastBoundaryAt;
      if (sinceBoundary > 450) {
        breathPause = 0.2;
        targetJaw = 0.04;
        visemeCode = 'sil';
      } else {
        const offsetChar = Math.min(
          Math.max(0, this.webSpeechText.length - 1),
          this.webSpeechCharIndex + Math.floor(sinceBoundary / 85)
        );
        const ch = this.webSpeechText.charAt(offsetChar);
        if ('pbm'.includes(ch)) visemeCode = 'PP';
        else if ('fv'.includes(ch)) visemeCode = 'FF';
        else if ('szxjç'.includes(ch)) visemeCode = 'SS';
        else if ('aáàãâ'.includes(ch)) visemeCode = 'aa';
        else if ('eéê'.includes(ch)) visemeCode = 'E';
        else if ('ií'.includes(ch)) visemeCode = 'ih';
        else if ('oóõ'.includes(ch)) visemeCode = 'oh';
        else if ('uúô'.includes(ch)) visemeCode = 'ou';
        else if ('kgqr'.includes(ch)) visemeCode = 'kk';
        else visemeCode = 'DD';

        const cadence =
          0.42 +
          0.32 * Math.sin(nowMs * 0.022) +
          0.24 * this.webSpeechSyllablePulse;
        targetJaw = Math.max(0, Math.min(0.85, cadence));
        targetWide = Math.max(0, Math.sin(nowMs * 0.013) * 0.32);
        targetPucker = Math.max(0, -Math.sin(nowMs * 0.011) * 0.28);
      }
    }

    const alpha = 1 - Math.exp(-20 * dt);
    this.smoothJaw += (targetJaw - this.smoothJaw) * alpha;
    this.smoothWide += (targetWide - this.smoothWide) * alpha;
    this.smoothPucker += (targetPucker - this.smoothPucker) * alpha;
    this.smoothFunnel += (targetFunnel - this.smoothFunnel) * alpha;

    return {
      isSpeakingVoice: true,
      jawOpen: this.smoothJaw,
      mouthOpen: Math.min(1, this.smoothJaw * 1.05),
      mouthPucker: this.smoothPucker,
      mouthWide: this.smoothWide,
      mouthFunnel: this.smoothFunnel,
      breathPause,
      visemeCode,
    };
  }
}

export const ianVoiceEngine = new IanVoiceEngine();
