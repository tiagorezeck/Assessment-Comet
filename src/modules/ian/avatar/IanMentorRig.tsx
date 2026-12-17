import React, { useEffect, useRef, useState } from 'react';
import { IanExpression, IanMood, IanMovement } from '../types';
import { IanVisualState } from './riveContract';

interface RigPoseTargets {
  headTiltDeg: number;
  headShiftX: number;
  headShiftY: number;
  bodyScale: number;
  gazeX: number;
  gazeY: number;
  browInnerY: number; // - = erguida, + = contraída
  browOuterY: number;
  browAsym: number;
  eyeSquint: number; // 0..1
  upperLidDrop: number; // 0..1
  mouthCurve: number; // -0.5..1.0
  mouthWidth: number; // 0.90..1.14
  mouthOpen: number; // 0..1
  handRaise: number; // 0..1
  handStyle: number; // 0 = explicar, 1 = firme, 2 = celebrar
}

function getPoseForState(
  expression: IanExpression,
  movement: IanMovement,
  speaking: boolean,
  thinking: boolean,
  listening: boolean
): RigPoseTargets {
  const base: RigPoseTargets = {
    headTiltDeg: 0,
    headShiftX: 0,
    headShiftY: 0,
    bodyScale: 1,
    gazeX: 0,
    gazeY: 0,
    browInnerY: 0,
    browOuterY: 0,
    browAsym: 0,
    eyeSquint: 0.06,
    upperLidDrop: 0.03,
    mouthCurve: 0.18,
    mouthWidth: 1,
    mouthOpen: 0,
    handRaise: 0,
    handStyle: 0,
  };

  switch (expression) {
    case 'neutro':
      break;
    case 'acolhedor':
      base.headTiltDeg = -2.4;
      base.headShiftY = 0.4;
      base.browInnerY = -1.0;
      base.browOuterY = -0.8;
      base.eyeSquint = 0.24;
      base.upperLidDrop = 0.02;
      base.mouthCurve = 0.62;
      base.mouthWidth = 1.06;
      base.mouthOpen = 0.12;
      break;
    case 'atencao':
      base.headTiltDeg = 1.8;
      base.bodyScale = 1.03;
      base.headShiftY = -0.8;
      base.browInnerY = -1.3;
      base.browOuterY = -1.5;
      base.eyeSquint = 0.12;
      base.upperLidDrop = 0;
      base.mouthCurve = 0.12;
      break;
    case 'reflexao':
      base.headTiltDeg = 3.2;
      base.headShiftX = 1.4;
      base.headShiftY = -0.6;
      base.gazeX = 3.2;
      base.gazeY = -2.0;
      base.browInnerY = 0.5;
      base.browOuterY = -1.4;
      base.browAsym = 1.8;
      base.eyeSquint = 0.18;
      base.upperLidDrop = 0.1;
      base.mouthCurve = -0.02;
      base.mouthWidth = 0.94;
      break;
    case 'explicacao':
      base.headTiltDeg = -1.4;
      base.bodyScale = 1.018;
      base.browInnerY = -1.1;
      base.browOuterY = -0.9;
      base.eyeSquint = 0.14;
      base.upperLidDrop = 0.02;
      base.mouthCurve = 0.36;
      base.mouthWidth = 1.04;
      base.handRaise = 0.86;
      base.handStyle = 0;
      break;
    case 'firme':
      base.headTiltDeg = 0;
      base.bodyScale = 1.032;
      base.headShiftY = -1.0;
      base.browInnerY = 2.6;
      base.browOuterY = 0.4;
      base.eyeSquint = 0.2;
      base.upperLidDrop = 0.12;
      base.mouthCurve = -0.15;
      base.mouthWidth = 0.96;
      base.handRaise = movement === 'confront_hold' ? 0.65 : 0.35;
      base.handStyle = 1;
      break;
    case 'desapontado':
      base.headTiltDeg = -3.0;
      base.headShiftY = 1.2;
      base.gazeY = 0.8;
      base.browInnerY = 2.0;
      base.browOuterY = 1.4;
      base.eyeSquint = 0.18;
      base.upperLidDrop = 0.2;
      base.mouthCurve = -0.28;
      base.mouthWidth = 0.92;
      break;
    case 'feliz':
      base.headTiltDeg = -2.0;
      base.browInnerY = -1.4;
      base.browOuterY = -1.2;
      base.eyeSquint = 0.36;
      base.upperLidDrop = 0;
      base.mouthCurve = 0.82;
      base.mouthWidth = 1.1;
      base.mouthOpen = 0.24;
      break;
    case 'comemoracao':
      base.headTiltDeg = -2.8;
      base.bodyScale = 1.03;
      base.headShiftY = -1.4;
      base.browInnerY = -2.0;
      base.browOuterY = -1.8;
      base.eyeSquint = 0.44;
      base.upperLidDrop = 0;
      base.mouthCurve = 0.96;
      base.mouthWidth = 1.14;
      base.mouthOpen = 0.42;
      base.handRaise = 0.95;
      base.handStyle = 2;
      break;
    case 'preocupado':
      base.headTiltDeg = 2.4;
      base.headShiftY = 0.9;
      base.browInnerY = -1.8;
      base.browOuterY = 1.4;
      base.eyeSquint = 0.14;
      base.upperLidDrop = 0.12;
      base.mouthCurve = -0.18;
      base.mouthWidth = 0.95;
      break;
  }

  if (movement === 'gesture_explain' && base.handRaise < 0.7) {
    base.handRaise = 0.78;
    base.handStyle = 0;
  }
  if (movement === 'celebrate') {
    base.handRaise = 0.95;
    base.handStyle = 2;
  }
  if (listening) {
    base.bodyScale = Math.max(base.bodyScale, 1.03);
  }
  if (thinking) {
    base.gazeX = 3.0;
    base.gazeY = -1.8;
  }
  if (speaking) {
    base.mouthOpen = Math.max(base.mouthOpen, 0.28);
  }

  return base;
}

function getMoodStudioColors(mood: IanMood): {
  bgCenter: string;
  bgEdge: string;
  glowColor: string;
  glowOpacity: number;
} {
  switch (mood) {
    case 'warm':
      return {
        bgCenter: '#FFF8F3',
        bgEdge: '#E8EDF4',
        glowColor: '#F26522',
        glowOpacity: 0.18,
      };
    case 'analytical':
      return {
        bgCenter: '#F8FAFC',
        bgEdge: '#DFE6F0',
        glowColor: '#64748B',
        glowOpacity: 0.14,
      };
    case 'assertive':
      return {
        bgCenter: '#F6F7FA',
        bgEdge: '#DCE2EB',
        glowColor: '#EA580C',
        glowOpacity: 0.2,
      };
    case 'celebratory':
      return {
        bgCenter: '#FFF7ED',
        bgEdge: '#FCE7D6',
        glowColor: '#F26522',
        glowOpacity: 0.28,
      };
    default:
      return {
        bgCenter: '#F9FAFB',
        bgEdge: '#E4E9F1',
        glowColor: '#F26522',
        glowOpacity: 0.14,
      };
  }
}

export interface IanMentorRigProps {
  visualState: IanVisualState;
  size?: number;
  pointerOffset?: { x: number; y: number };
  className?: string;
}

/**
 * Retrato 3D estilizado de alta qualidade para o Mentor Executivo IAN.
 * Fundo luminoso de estúdio para destacar o paletó grafite, feições proporcionais
 * e boca esculpida, com interpolação contínua em 60fps conectada à State Machine.
 */
export const IanMentorRig: React.FC<IanMentorRigProps> = ({
  visualState,
  size = 112,
  pointerOffset,
  className = '',
}) => {
  const { expression, mood, movement, params } = visualState;
  const target = getPoseForState(
    expression,
    movement,
    params.speaking,
    params.thinking,
    params.listening
  );

  const animRef = useRef({
    ...target,
    breath: 0,
    blink: 0,
    speakWave: 0,
    nodWave: 0,
    nextBlinkAt: performance.now() + 2200,
    blinkPhase: 0,
  });

  const targetRef = useRef(target);
  targetRef.current = target;
  const flagsRef = useRef({
    speaking: params.speaking,
    listening: params.listening,
    thinking: params.thinking,
    movement,
  });

  const prevTriggersRef = useRef({
    greeting: params.greeting,
    celebrating: params.celebrating,
    confronting: params.confronting,
  });
  const triggerBoostRef = useRef({ nodBoost: 0, celebBoost: 0, confrontBoost: 0 });

  useEffect(() => {
    if (params.greeting > prevTriggersRef.current.greeting) {
      triggerBoostRef.current.nodBoost = 1;
    }
    if (params.celebrating > prevTriggersRef.current.celebrating) {
      triggerBoostRef.current.celebBoost = 1;
    }
    if (params.confronting > prevTriggersRef.current.confronting) {
      triggerBoostRef.current.confrontBoost = 1;
    }
    prevTriggersRef.current = {
      greeting: params.greeting,
      celebrating: params.celebrating,
      confronting: params.confronting,
    };
  }, [params.greeting, params.celebrating, params.confronting]);

  flagsRef.current = {
    speaking: params.speaking,
    listening: params.listening,
    thinking: params.thinking,
    movement,
  };

  const pointerRef = useRef(pointerOffset || { x: 0, y: 0 });
  pointerRef.current = pointerOffset || { x: 0, y: 0 };

  const [, setFrameTick] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const a = animRef.current;
      const t = targetRef.current;
      const f = flagsRef.current;
      const lerp = 1 - Math.exp(-9.5 * dt);

      a.headTiltDeg += (t.headTiltDeg - a.headTiltDeg) * lerp;
      a.headShiftX += (t.headShiftX - a.headShiftX) * lerp;
      a.headShiftY += (t.headShiftY - a.headShiftY) * lerp;
      a.bodyScale += (t.bodyScale - a.bodyScale) * lerp;

      const lookX = t.gazeX + (f.thinking ? 0 : pointerRef.current.x * 2.0);
      const lookY = t.gazeY + (f.thinking ? 0 : pointerRef.current.y * 1.4);
      a.gazeX += (lookX - a.gazeX) * lerp;
      a.gazeY += (lookY - a.gazeY) * lerp;

      a.browInnerY += (t.browInnerY - a.browInnerY) * lerp;
      a.browOuterY += (t.browOuterY - a.browOuterY) * lerp;
      a.browAsym += (t.browAsym - a.browAsym) * lerp;
      a.eyeSquint += (t.eyeSquint - a.eyeSquint) * lerp;
      a.upperLidDrop += (t.upperLidDrop - a.upperLidDrop) * lerp;
      a.mouthCurve += (t.mouthCurve - a.mouthCurve) * lerp;
      a.mouthWidth += (t.mouthWidth - a.mouthWidth) * lerp;
      a.mouthOpen += (t.mouthOpen - a.mouthOpen) * lerp;
      a.handRaise += (t.handRaise - a.handRaise) * (lerp * 0.85);
      a.handStyle = t.handStyle;

      a.breath = now * 0.0015;

      if (now >= a.nextBlinkAt && a.blinkPhase === 0) {
        a.blinkPhase = 0.001;
      }
      if (a.blinkPhase > 0) {
        a.blinkPhase += dt * 7.5;
        if (a.blinkPhase >= 1) {
          a.blinkPhase = 0;
          a.blink = 0;
          a.nextBlinkAt = now + 2900 + Math.random() * 2500;
        } else {
          a.blink = Math.sin(a.blinkPhase * Math.PI);
        }
      }

      if (f.speaking) {
        a.speakWave =
          0.5 + 0.35 * Math.sin(now * 0.015) + 0.15 * Math.cos(now * 0.023);
      } else {
        a.speakWave += (0 - a.speakWave) * lerp;
      }

      triggerBoostRef.current.nodBoost *= Math.exp(-2.8 * dt);
      triggerBoostRef.current.celebBoost *= Math.exp(-2.2 * dt);
      triggerBoostRef.current.confrontBoost *= Math.exp(-3.0 * dt);

      if (f.movement === 'nod' || f.listening || triggerBoostRef.current.nodBoost > 0.05) {
        a.nodWave = Math.sin(now * 0.0042) * (1.0 + triggerBoostRef.current.nodBoost * 1.9);
      } else if (f.movement === 'celebrate' || triggerBoostRef.current.celebBoost > 0.05) {
        a.nodWave = Math.sin(now * 0.0065) * (1.4 + triggerBoostRef.current.celebBoost * 2.1);
      } else {
        a.nodWave += (0 - a.nodWave) * lerp;
      }

      setFrameTick((v) => (v + 1) % 100000);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const a = animRef.current;
  const studio = getMoodStudioColors(mood);

  // Respiração e micro-movimentos orgânicos
  const breathY = Math.sin(a.breath) * 1.1;
  const microSway = Math.sin(a.breath * 0.65) * 0.55;
  const headRot = a.headTiltDeg + microSway;
  const headY = a.headShiftY + breathY * 0.65 + a.nodWave;
  const headX = a.headShiftX + Math.cos(a.breath * 0.5) * 0.35;

  // Olhos proporcionais (enquadramento amplo: centro facial em y=86, x=100)
  const blinkFactor = Math.min(1, a.blink + a.upperLidDrop * 0.22);
  const eyeCenterY = 84;
  const lidTopY = eyeCenterY - 7.4 + blinkFactor * 12.2;
  const lowerLidLift = a.eyeSquint * 2.4;
  const lidBottomY = eyeCenterY + 6.4 - lowerLidLift;

  // Sobrancelhas expressivas com arco masculino definido
  const leftBrowInnerY = 69.5 + a.browInnerY - a.browAsym * 0.35;
  const leftBrowOuterY = 70.6 + a.browOuterY + a.browAsym * 0.2;
  const rightBrowInnerY = 69.5 + a.browInnerY + a.browAsym * 0.45;
  const rightBrowOuterY = 70.6 + a.browOuterY - a.browAsym * 0.7;

  // Boca natural, harmônica e expressiva
  const dynamicMouthOpen = Math.min(
    1,
    a.mouthOpen + (params.speaking ? a.speakWave * 0.48 : 0)
  );
  const mouthY = 117.5;
  const mouthHalfW = 10.2 * a.mouthWidth; // largura proporcional natural (entre centros das íris)
  const cornerY = mouthY - a.mouthCurve * 3.1; // positivo = sorriso sobe os cantos
  const mouthGap = dynamicMouthOpen * 6.8;

  // Gesto de mão
  const handOffsetY = (1 - a.handRaise) * 52 + Math.sin(a.breath * 1.4) * 1.4;
  const handRot =
    a.handStyle === 2
      ? -8 + Math.sin(a.breath * 2.4) * 3.5
      : a.handStyle === 1
      ? 2
      : -4 + Math.sin(a.breath * 1.8) * 2.8;

  const uid = useRef(`ianp_${Math.random().toString(36).slice(2, 8)}`).current;

  return (
    <div
      className={`relative select-none overflow-hidden ${className}`}
      style={{ width: size, height: size }}
      aria-label="Avatar do mentor IAN"
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full block"
        role="img"
        aria-label={`IAN — Expressão ${expression}`}
      >
        <defs>
          {/* Fundo estúdio claro/platina que realça o paletó grafite e o rosto */}
          <radialGradient id={`${uid}_bg`} cx="45%" cy="35%" r="72%">
            <stop offset="0%" stopColor={studio.bgCenter} />
            <stop offset="72%" stopColor={studio.bgEdge} />
            <stop offset="100%" stopColor="#CBD5E1" />
          </radialGradient>

          <radialGradient id={`${uid}_glow`} cx="78%" cy="22%" r="58%">
            <stop offset="0%" stopColor={studio.glowColor} stopOpacity={studio.glowOpacity} />
            <stop offset="100%" stopColor={studio.glowColor} stopOpacity="0" />
          </radialGradient>

          {/* Pele 3D luminosa e saudável (tom natural, sem manchas escuras) */}
          <radialGradient id={`${uid}_skin`} cx="40%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FBE0CD" />
            <stop offset="48%" stopColor="#EFC1A4" />
            <stop offset="85%" stopColor="#D89E7C" />
            <stop offset="100%" stopColor="#BC7E5D" />
          </radialGradient>

          <linearGradient id={`${uid}_neck`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BD8161" />
            <stop offset="42%" stopColor="#E1AB8C" />
            <stop offset="100%" stopColor="#CB9272" />
          </linearGradient>

          {/* Cabelo executivo castanho-grafite com brilho suave */}
          <linearGradient id={`${uid}_hair`} x1="18%" y1="0%" x2="82%" y2="100%">
            <stop offset="0%" stopColor="#3B3533" />
            <stop offset="46%" stopColor="#232124" />
            <stop offset="100%" stopColor="#141519" />
          </linearGradient>

          {/* Paletó executivo grafite estruturado */}
          <linearGradient id={`${uid}_suit`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#343B48" />
            <stop offset="55%" stopColor="#1E232C" />
            <stop offset="100%" stopColor="#11141B" />
          </linearGradient>

          <linearGradient id={`${uid}_lapel`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3E4656" />
            <stop offset="100%" stopColor="#1A1E26" />
          </linearGradient>

          {/* Camisa branca impecável */}
          <linearGradient id={`${uid}_shirt`} x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>

          {/* Íris castanho-âmbar profunda */}
          <radialGradient id={`${uid}_iris`} cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#5C4436" />
            <stop offset="65%" stopColor="#35261F" />
            <stop offset="100%" stopColor="#1C1513" />
          </radialGradient>

          <clipPath id={`${uid}_eyeL`}>
            <path
              d={`M 71.5 ${eyeCenterY + a.eyeSquint * 0.6} Q 81.5 ${lidTopY} 91 ${
                eyeCenterY + a.eyeSquint * 0.4
              } Q 81.5 ${lidBottomY} 71.5 ${eyeCenterY + a.eyeSquint * 0.6} Z`}
            />
          </clipPath>
          <clipPath id={`${uid}_eyeR`}>
            <path
              d={`M 109 ${eyeCenterY + a.eyeSquint * 0.4} Q 118.5 ${lidTopY} 128.5 ${
                eyeCenterY + a.eyeSquint * 0.6
              } Q 118.5 ${lidBottomY} 109 ${eyeCenterY + a.eyeSquint * 0.4} Z`}
            />
          </clipPath>

          <filter id={`${uid}_shadow`} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor="#0F172A" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Fundo claro de estúdio que realça todo o retrato */}
        <rect width="200" height="200" fill={`url(#${uid}_bg)`} />
        <rect width="200" height="200" fill={`url(#${uid}_glow)`} />

        {/* Arco sutil decorativo de estúdio */}
        <circle
          cx="100"
          cy="98"
          r="84"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />

        {/* Grupo de enquadramento amplo (preenche bem o círculo) */}
        <g
          transform={`translate(100, 108) scale(${(a.bodyScale * 1.12).toFixed(
            4
          )}) translate(-100, -104)`}
        >
          {/* ── OMBROS & PALETÓ EXECUTIVO ── */}
          <g transform={`translate(0, ${breathY.toFixed(2)})`}>
            {/* Blazer amplo e elegante */}
            <path
              d="M 10 212 C 13 166 36 147 68 139 L 100 148 L 132 139 C 164 147 187 166 190 212 Z"
              fill={`url(#${uid}_suit)`}
              filter={`url(#${uid}_shadow)`}
            />

            {/* Camisa social V */}
            <path d="M 76 139 L 100 202 L 124 139 Z" fill={`url(#${uid}_shirt)`} />

            {/* Gravata escura elegante com detalhe COMET */}
            <path d="M 95.2 146 L 104.8 146 L 103.2 200 L 100 206 L 96.8 200 Z" fill="#1E2430" />
            <path d="M 94 141 L 106 141 L 103.6 150 L 96.4 150 Z" fill="#131720" />
            <rect x="96.2" y="167" width="7.6" height="1.8" rx="0.9" fill="#F26522" />

            {/* Colarinho nítido */}
            <path d="M 76 134 L 96 147 L 82 158 Z" fill="#FFFFFF" />
            <path d="M 124 134 L 104 147 L 118 158 Z" fill="#F1F5F9" />

            {/* Lapelas */}
            <path
              d="M 75 138 L 60 159 L 71 167 L 66 175 L 95 205 L 82 149 Z"
              fill={`url(#${uid}_lapel)`}
              stroke="#64748B"
              strokeOpacity="0.22"
              strokeWidth="0.7"
            />
            <path
              d="M 125 138 L 140 159 L 129 167 L 134 175 L 105 205 L 118 149 Z"
              fill={`url(#${uid}_lapel)`}
              stroke="#64748B"
              strokeOpacity="0.22"
              strokeWidth="0.7"
            />

            {/* Pin COMET discreto na lapela */}
            <circle cx="69" cy="164.5" r="2.6" fill="#F26522" />
            <circle cx="69" cy="164.5" r="1.0" fill="#FFF7ED" />

            {/* Lenço de bolso com filete laranja */}
            <path d="M 136 173 L 151 168 L 155 175 L 137 178 Z" fill="#334155" />
            <path d="M 136 173 L 151 168" stroke="#F26522" strokeWidth="1.6" strokeLinecap="round" />

            {/* Pescoço com sombra suave sob o queixo */}
            <path
              d="M 81 116 L 79 144 Q 100 154 121 144 L 119 116 Z"
              fill={`url(#${uid}_neck)`}
            />
            <path
              d="M 81 118 Q 100 135 119 118 L 119 129 Q 100 140 81 129 Z"
              fill="#9E6548"
              opacity="0.34"
            />
          </g>

          {/* ── CABEÇA PROPORCIONAL & FEIÇÕES EXPRESSIVAS ── */}
          <g
            transform={`translate(${headX.toFixed(2)}, ${headY.toFixed(
              2
            )}) rotate(${headRot.toFixed(2)}, 100, 118)`}
          >
            {/* Orelhas proporcionais e rentes ao rosto */}
            <ellipse cx="62.2" cy="89" rx="4.0" ry="9.2" fill="#DDA586" />
            <ellipse cx="62.5" cy="89.5" rx="1.9" ry="5.0" fill="#BA7F60" opacity="0.48" />
            <ellipse cx="137.8" cy="89" rx="4.0" ry="9.2" fill="#DDA586" />
            <ellipse cx="137.5" cy="89.5" rx="1.9" ry="5.0" fill="#BA7F60" opacity="0.48" />

            {/* Rosto masculino esculpido (mandíbula firme, proporção clássica) */}
            <path
              d="M 63.5 72 C 63 40 78 26 100 26 C 122 26 137 40 136.5 72 C 136.5 96 132.5 112 121.5 123.5 C 113.5 131.5 107 134 100 134 C 93 134 86.5 131.5 78.5 123.5 C 67.5 112 63.5 96 63.5 72 Z"
              fill={`url(#${uid}_skin)`}
              filter={`url(#${uid}_shadow)`}
            />

            {/* Volume suave nas maçãs do rosto (efeito 3D) */}
            <ellipse cx="77.5" cy="98" rx="9" ry="5.5" fill="#F4B293" opacity="0.22" />
            <ellipse cx="122.5" cy="98" rx="9" ry="5.5" fill="#F4B293" opacity="0.16" />

            {/* Contorno sutil de mandíbula (luz à esquerda, sombra suave à direita) */}
            <path
              d="M 134 95 C 133 110 124 123 110 130"
              fill="none"
              stroke="#B27456"
              strokeOpacity="0.24"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Vincos discretos na testa apenas quando firme/desapontado/preocupado */}
            {(expression === 'firme' ||
              expression === 'desapontado' ||
              expression === 'preocupado') && (
              <g opacity="0.26" stroke="#9B6043" strokeWidth="1.0" fill="none">
                <path d="M 96 63 L 96.5 68.5" strokeLinecap="round" />
                <path d="M 104 63 L 103.5 68.5" strokeLinecap="round" />
              </g>
            )}

            {/* ── OLHOS CLAROS, EXPRESSIVOS E HUMANOS ── */}
            {/* Olho Esquerdo */}
            <g clipPath={`url(#${uid}_eyeL)`}>
              <rect x="68" y="72" width="27" height="22" fill="#FFFFFF" />
              <ellipse cx="81.5" cy="77.5" rx="11" ry="2.2" fill="#CBD5E1" opacity="0.45" />
              <circle
                cx={81.6 + a.gazeX * 0.72}
                cy={eyeCenterY + a.gazeY * 0.55}
                r="4.7"
                fill={`url(#${uid}_iris)`}
              />
              <circle
                cx={81.6 + a.gazeX * 0.72}
                cy={eyeCenterY + a.gazeY * 0.55}
                r="2.3"
                fill="#0F1115"
              />
              <circle
                cx={80.1 + a.gazeX * 0.72}
                cy={eyeCenterY - 1.6 + a.gazeY * 0.55}
                r="1.35"
                fill="#FFFFFF"
              />
              <circle
                cx={83.2 + a.gazeX * 0.72}
                cy={eyeCenterY + 1.4 + a.gazeY * 0.55}
                r="0.6"
                fill="#FFFFFF"
                opacity="0.7"
              />
            </g>
            {/* Dobra natural da pálpebra superior esquerda (realismo 3D) */}
            <path
              d={`M 73 ${(lidTopY - 2.3).toFixed(2)} Q 81.5 ${(lidTopY - 5.2).toFixed(2)} 90 ${(
                lidTopY - 2.0
              ).toFixed(2)}`}
              fill="none"
              stroke="#B5795B"
              strokeOpacity="0.42"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <path
              d={`M 71.2 ${eyeCenterY + a.eyeSquint * 0.6} Q 81.5 ${lidTopY} 91.2 ${
                eyeCenterY + a.eyeSquint * 0.4
              }`}
              fill="none"
              stroke="#271D1A"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d={`M 72.5 ${(eyeCenterY + 1.6).toFixed(2)} Q 81.5 ${(lidBottomY + 0.4).toFixed(
                2
              )} 90 ${(eyeCenterY + 1.2).toFixed(2)}`}
              fill="none"
              stroke="#B87E62"
              strokeOpacity="0.35"
              strokeWidth="0.85"
              strokeLinecap="round"
            />

            {/* Olho Direito */}
            <g clipPath={`url(#${uid}_eyeR)`}>
              <rect x="105" y="72" width="27" height="22" fill="#FFFFFF" />
              <ellipse cx="118.5" cy="77.5" rx="11" ry="2.2" fill="#CBD5E1" opacity="0.45" />
              <circle
                cx={118.4 + a.gazeX * 0.72}
                cy={eyeCenterY + a.gazeY * 0.55}
                r="4.7"
                fill={`url(#${uid}_iris)`}
              />
              <circle
                cx={118.4 + a.gazeX * 0.72}
                cy={eyeCenterY + a.gazeY * 0.55}
                r="2.3"
                fill="#0F1115"
              />
              <circle
                cx={116.9 + a.gazeX * 0.72}
                cy={eyeCenterY - 1.6 + a.gazeY * 0.55}
                r="1.35"
                fill="#FFFFFF"
              />
              <circle
                cx={120.0 + a.gazeX * 0.72}
                cy={eyeCenterY + 1.4 + a.gazeY * 0.55}
                r="0.6"
                fill="#FFFFFF"
                opacity="0.7"
              />
            </g>
            {/* Dobra natural da pálpebra superior direita */}
            <path
              d={`M 110 ${(lidTopY - 2.0).toFixed(2)} Q 118.5 ${(lidTopY - 5.2).toFixed(2)} 127 ${(
                lidTopY - 2.3
              ).toFixed(2)}`}
              fill="none"
              stroke="#B5795B"
              strokeOpacity="0.42"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <path
              d={`M 108.8 ${eyeCenterY + a.eyeSquint * 0.4} Q 118.5 ${lidTopY} 128.8 ${
                eyeCenterY + a.eyeSquint * 0.6
              }`}
              fill="none"
              stroke="#271D1A"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d={`M 110 ${(eyeCenterY + 1.2).toFixed(2)} Q 118.5 ${(lidBottomY + 0.4).toFixed(
                2
              )} 127.5 ${(eyeCenterY + 1.6).toFixed(2)}`}
              fill="none"
              stroke="#B87E62"
              strokeOpacity="0.35"
              strokeWidth="0.85"
              strokeLinecap="round"
            />

            {/* Sobrancelhas bem desenhadas e expressivas */}
            <path
              d={`M 69.5 ${leftBrowOuterY.toFixed(2)} Q 81 ${(
                Math.min(leftBrowOuterY, leftBrowInnerY) - 3.6
              ).toFixed(2)} 92.5 ${leftBrowInnerY.toFixed(2)}`}
              fill="none"
              stroke="#262122"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d={`M 107.5 ${rightBrowInnerY.toFixed(2)} Q 119 ${(
                Math.min(rightBrowInnerY, rightBrowOuterY) - 3.6
              ).toFixed(2)} 130.5 ${rightBrowOuterY.toFixed(2)}`}
              fill="none"
              stroke="#262122"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Nariz esculpido por luz e sombra (leve, elegante, sem traço duro) */}
            <path
              d="M 100 82 L 99 98.5"
              fill="none"
              stroke="#FFE8D6"
              strokeOpacity="0.58"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M 102.2 84 Q 103.4 95 104.2 100.5 Q 101 103.6 96.5 101.6"
              fill="none"
              stroke="#BA7E5F"
              strokeOpacity="0.48"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
            <path
              d="M 94.8 100.8 Q 100 103.8 105.2 100.8"
              fill="none"
              stroke="#A4684B"
              strokeOpacity="0.42"
              strokeWidth="1.15"
              strokeLinecap="round"
            />

            {/* ── BOCA ESCULPIDA (LÁBIOS PROPORCIONAIS, SORRISO NATURAL E FALA) ── */}
            {mouthGap > 0.85 ? (
              <g>
                {/* Cavidade bucal suave */}
                <path
                  d={`M ${(100 - mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Q 96.5 ${(
                    mouthY - 2.0
                  ).toFixed(2)} 100 ${(mouthY - 1.2).toFixed(2)} Q 103.5 ${(mouthY - 2.0).toFixed(
                    2
                  )} ${(100 + mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Q 100 ${(
                    mouthY +
                    mouthGap +
                    2.6
                  ).toFixed(2)} ${(100 - mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Z`}
                  fill="#6E2E2B"
                />
                {/* Dentes superiores naturais em sorriso / fala */}
                <path
                  d={`M ${(100 - mouthHalfW * 0.78).toFixed(2)} ${(
                    cornerY * 0.35 +
                    mouthY * 0.65 -
                    0.4
                  ).toFixed(2)} Q 100 ${(mouthY + 2.8).toFixed(2)} ${(
                    100 +
                    mouthHalfW * 0.78
                  ).toFixed(2)} ${(cornerY * 0.35 + mouthY * 0.65 - 0.4).toFixed(2)} Q 100 ${(
                    mouthY - 0.6
                  ).toFixed(2)} ${(100 - mouthHalfW * 0.78).toFixed(2)} ${(
                    cornerY * 0.35 +
                    mouthY * 0.65 -
                    0.4
                  ).toFixed(2)} Z`}
                  fill="#FAF8F5"
                />
                {/* Contorno sutil do lábio superior com arco do cupido */}
                <path
                  d={`M ${(100 - mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Q 96.2 ${(
                    mouthY - 2.2
                  ).toFixed(2)} 100 ${(mouthY - 1.2).toFixed(2)} Q 103.8 ${(mouthY - 2.2).toFixed(
                    2
                  )} ${(100 + mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)}`}
                  fill="none"
                  stroke="#A85D4C"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                />
                {/* Lábio inferior suave */}
                <path
                  d={`M ${(100 - mouthHalfW * 0.68).toFixed(2)} ${(
                    mouthY +
                    mouthGap +
                    1.9
                  ).toFixed(2)} Q 100 ${(mouthY + mouthGap + 3.8).toFixed(2)} ${(
                    100 +
                    mouthHalfW * 0.68
                  ).toFixed(2)} ${(mouthY + mouthGap + 1.9).toFixed(2)}`}
                  fill="none"
                  stroke="#C9806B"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g>
                {/* Lábio superior preenchido sutil */}
                <path
                  d={`M ${(100 - mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Q 96.4 ${(
                    mouthY - 2.3
                  ).toFixed(2)} 100 ${(mouthY - 1.3).toFixed(2)} Q 103.6 ${(mouthY - 2.3).toFixed(
                    2
                  )} ${(100 + mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Q 100 ${(
                    mouthY +
                    (mouthY - cornerY) * 0.45 +
                    0.6
                  ).toFixed(2)} ${(100 - mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Z`}
                  fill="#CE826C"
                  opacity="0.72"
                />
                {/* Linha central limpa e expressiva da boca */}
                <path
                  d={`M ${(100 - mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)} Q 100 ${(
                    mouthY +
                    (mouthY - cornerY) * 0.65
                  ).toFixed(2)} ${(100 + mouthHalfW).toFixed(2)} ${cornerY.toFixed(2)}`}
                  fill="none"
                  stroke="#87493B"
                  strokeWidth="1.55"
                  strokeLinecap="round"
                />
                {/* Volume natural do lábio inferior (luz, não linha escura) */}
                <path
                  d={`M ${(100 - mouthHalfW * 0.56).toFixed(2)} ${(mouthY + 3.0).toFixed(
                    2
                  )} Q 100 ${(mouthY + 4.4).toFixed(2)} ${(100 + mouthHalfW * 0.56).toFixed(2)} ${(
                    mouthY + 3.0
                  ).toFixed(2)}`}
                  fill="none"
                  stroke="#F7C7B2"
                  strokeOpacity="0.65"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* ── CABELO EXECUTIVO MODERNO COM VOLUME E LATERAIS INTEGRADAS ── */}
            <path
              d="M 62 78 C 58 55 64 31 82 22 C 96 15 119 17 132 29 C 143 39 142 61 138 78 C 136 66 134 55 128 49 C 118 42 104 45 90 48 C 79 50 71 54 67 64 C 65 69 64 74 62 78 Z"
              fill={`url(#${uid}_hair)`}
            />
            {/* Costeletas discretas integrando cabelo ao rosto */}
            <path d="M 62.5 74 L 64.5 87 L 66 76 Z" fill="#232124" />
            <path d="M 137.5 74 L 135.5 87 L 134 76 Z" fill="#232124" />

            {/* Ondulação e brilho natural do penteado */}
            <path
              d="M 74 42 C 88 26 113 24 127 36 C 115 32 93 34 74 42 Z"
              fill="#5A5350"
              opacity="0.38"
            />
            <path
              d="M 85 30 C 98 24 114 25 123 32"
              fill="none"
              stroke="#7A7370"
              strokeOpacity="0.35"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Fios grisalhos sutis nas têmporas (maturidade executiva 35-45 anos) */}
            <path
              d="M 64.2 66 L 66.2 76"
              stroke="#CBD5E1"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M 135.8 66 L 133.8 76"
              stroke="#CBD5E1"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* ── MÃO / GESTO NATURAL DO MENTOR ── */}
          {a.handRaise > 0.04 && (
            <g
              transform={`translate(152, ${(152 + handOffsetY).toFixed(
                2
              )}) rotate(${handRot.toFixed(2)})`}
            >
              <path d="M -12 22 L 16 14 L 28 54 L -6 62 Z" fill={`url(#${uid}_suit)`} />
              <path d="M -9 18 L 14 11 L 16 17 L -7 24 Z" fill="#FFFFFF" />
              <path
                d="M -6 17 C -9 6 -3 -6 3 -7 C 7 -7 9 0 9 7 C 11 1 15 1 16 7 C 17 12 15 20 8 22 Z"
                fill={`url(#${uid}_skin)`}
                filter={`url(#${uid}_shadow)`}
              />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
