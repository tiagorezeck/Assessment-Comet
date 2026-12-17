import React, { useEffect, useRef, useState } from 'react';
import {
  GripHorizontal,
  Maximize2,
  MessageSquare,
  Minimize2,
  Minus,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SANS } from '../../../data/discData';
import { IanBubbleButton, IanContextualPrompt } from './ianContextualEngine';
import { IanContextualCard } from './IanContextualCard';
import {
  clampAvatarPosition,
  getDefaultAvatarPosition,
  IanAvatarPosition,
} from './ianPositionStore';
import { IanRiveCanvas } from './IanRiveCanvas';
import {
  INTERACTION_STATE_META,
  IanVisualState,
} from './riveContract';

const RESTING_STAGE_SIZE = 74;
const HOVER_STAGE_SIZE = 104;
const ACTIVE_STAGE_SIZE = 124;

export interface IanAvatarOverlayProps {
  visualState: IanVisualState;
  position: IanAvatarPosition | undefined;
  onPositionChange: (pos?: IanAvatarPosition) => void;
  minimized: boolean;
  onMinimizedChange: (min: boolean) => void;
  mutedContextual: boolean;
  onToggleMuteContextual: () => void;
  activePrompt: IanContextualPrompt | null;
  onPromptButtonClick: (btn: IanBubbleButton) => void;
  onDismissPrompt: (promptId: string) => void;
  onOpenFullWorkspace: () => void;
  onRequestContextualPrompt: () => void;
  dockHint?: string | null;
  onDismissDockHint?: () => void;
  isHighlightForced?: boolean;
}

export const IanAvatarOverlay: React.FC<IanAvatarOverlayProps> = ({
  visualState,
  position,
  onPositionChange,
  minimized,
  onMinimizedChange,
  mutedContextual,
  onToggleMuteContextual,
  activePrompt,
  onPromptButtonClick,
  onDismissPrompt,
  onOpenFullWorkspace,
  onRequestContextualPrompt,
  dockHint,
  onDismissDockHint,
  isHighlightForced = false,
}) => {
  const [manualExpand, setManualExpand] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isSayingSomething = Boolean(
    activePrompt || visualState.params.speaking || dockHint
  );
  const isHighlight = Boolean(
    activePrompt?.highlightMode ||
      isHighlightForced ||
      isSayingSomething ||
      visualState.params.executing ||
      visualState.params.listening ||
      visualState.params.thinking
  );
  const effectiveHighlight = isHighlight || manualExpand;
  const effectiveStageSize = effectiveHighlight
    ? ACTIVE_STAGE_SIZE
    : isHovered
    ? HOVER_STAGE_SIZE
    : RESTING_STAGE_SIZE;

  const padW = effectiveStageSize + 10;
  const padH = effectiveStageSize + 10;

  const [pos, setPos] = useState<IanAvatarPosition>(() => {
    const raw = position || getDefaultAvatarPosition(padW, padH);
    return clampAvatarPosition(raw, padW, padH);
  });

  const [isDragging, setIsDragging] = useState(false);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const latestPosRef = useRef<IanAvatarPosition>(pos);
  latestPosRef.current = pos;
  const prevSayingRef = useRef<boolean>(isSayingSomething);

  // Sincroniza posição: quando ancorado no canto (position === undefined), reancora dinamicamente ao crescer/diminuir
  useEffect(() => {
    if (position) {
      setPos(clampAvatarPosition(position, padW, padH));
    } else {
      setPos(getDefaultAvatarPosition(padW, padH));
    }
  }, [position?.x, position?.y, padW, padH]);

  // Quando termina de falar / fecha orientação ("foi visto e encerrado"), volta suavemente para o canto inferior direito e reduz o tamanho
  useEffect(() => {
    const wasSaying = prevSayingRef.current;
    prevSayingRef.current = isSayingSomething;
    if (wasSaying && !isSayingSomething && !isDragging) {
      setManualExpand(false);
      if (position) {
        onPositionChange(undefined);
      }
    }
  }, [isSayingSomething, isDragging, position, onPositionChange]);

  // Se o usuário arrastou o IAN para outro lugar sem nada ativo, após terminar a interação ele volta suavemente ao canto inferior direito
  useEffect(() => {
    if (!position || isDragging || isHovered || isSayingSomething || manualExpand || minimized) {
      return;
    }
    const timer = window.setTimeout(() => {
      onPositionChange(undefined);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [position, isDragging, isHovered, isSayingSomething, manualExpand, minimized, onPositionChange]);

  // Mantém dentro da viewport em redimensionamento (desktop, tablet, celular)
  useEffect(() => {
    const handleResize = () => {
      if (position) {
        setPos((curr) => clampAvatarPosition(curr, padW, padH));
      } else {
        setPos(getDefaultAvatarPosition(padW, padH));
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [position, padW, padH]);

  // Movimento sutil do olhar em direção ao cursor próximo
  useEffect(() => {
    if (minimized) return;
    const handleMove = (e: PointerEvent) => {
      if (dragStateRef.current.active || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / 260;
      const dy = (e.clientY - cy) / 260;
      setPointerOffset({
        x: Math.max(-1, Math.min(1, dx)),
        y: Math.max(-1, Math.min(1, dy)),
      });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [minimized]);

  const returnToCornerAndShrink = () => {
    setManualExpand(false);
    onPositionChange(undefined);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    // Evita iniciar drag se clicou diretamente em botão de ação
    const target = e.target as HTMLElement;
    if (target.closest('button[data-no-drag="true"]')) return;

    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    setIsDragging(true);

    const onWinMove = (ev: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const dx = ev.clientX - dragStateRef.current.startX;
      const dy = ev.clientY - dragStateRef.current.startY;
      if (Math.hypot(dx, dy) > 5) {
        dragStateRef.current.moved = true;
      }
      const next = clampAvatarPosition(
        {
          x: dragStateRef.current.origX + dx,
          y: dragStateRef.current.origY + dy,
        },
        padW,
        padH
      );
      latestPosRef.current = next;
      setPos(next);
    };

    const onWinUp = () => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp);
      const wasMoved = dragStateRef.current.moved;
      dragStateRef.current.active = false;
      setIsDragging(false);

      if (wasMoved) {
        onPositionChange(latestPosRef.current);
      }
    };

    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);
  };

  const handleAvatarClick = () => {
    if (dragStateRef.current.moved) return;
    onOpenFullWorkspace();
  };

  // Estado minimizado — dock compacto discreto que não bloqueia nada
  if (minimized) {
    return (
      <div
        style={{ fontFamily: SANS }}
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[65] flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]"
      >
        {dockHint && (
          <div className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-medium shadow-lg border border-zinc-700/80 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
            <span className="truncate max-w-[220px]">{dockHint}</span>
            {onDismissDockHint && (
              <button
                type="button"
                onClick={onDismissDockHint}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Fechar aviso"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-1 rounded-2xl bg-zinc-950/95 dark:bg-zinc-900/95 border border-zinc-800 dark:border-zinc-700 p-1 shadow-xl">
          <button
            type="button"
            onClick={() => onMinimizedChange(false)}
            className="flex items-center gap-2 pl-1 pr-2.5 py-0.5 rounded-xl hover:bg-zinc-900 dark:hover:bg-zinc-800 text-white transition-colors cursor-pointer"
            title="Reabrir mentor IAN na tela"
          >
            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#F26522]/60 shrink-0">
              <IanRiveCanvas
                visualState={visualState}
                size={28}
                enableLivingMotion={false}
                preferWebGL={false}
              />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1 text-[11px] font-black tracking-tight">
                <span>IAN</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#F26522]" />
              </div>
              <div className="text-[10px] text-zinc-300 whitespace-nowrap">
                Reabrir
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenFullWorkspace}
            className="p-1.5 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Abrir conversa completa com o IAN"
            aria-label="Abrir conversa completa com o IAN"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#F26522]" />
          </button>
        </div>
      </div>
    );
  }

  // Determina quadrante para posicionar o balão/card sempre para dentro da tela
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const isOnRightHalf = pos.x + effectiveStageSize / 2 > viewportW * 0.48;
  const isOnBottomHalf = pos.y + effectiveStageSize / 2 > viewportH * 0.42;
  const isNarrowMobile = viewportW < 640;

  const stateMeta = INTERACTION_STATE_META[visualState.interactionState];
  const isCompactResting = effectiveStageSize <= 64;

  // Balão de quadrinho reutilizável: com "IAN" quando falando/com mensagem, vazio quando em silêncio
  const renderComicSpeechBubble = () => {
    const tailPointsRight = isOnRightHalf;
    return (
      <button
        type="button"
        data-no-drag="true"
        onClick={() => {
          if (activePrompt) {
            onOpenFullWorkspace();
          } else {
            onRequestContextualPrompt();
          }
        }}
        title={
          isSayingSomething
            ? 'IAN tem algo a dizer — clique para interagir'
            : 'Clique para o IAN orientar você nesta tela'
        }
        aria-label={
          isSayingSomething
            ? 'IAN falando — abrir orientação'
            : 'Pedir orientação ao IAN'
        }
        className={`group/bubble relative z-20 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
          isOnRightHalf ? '-mr-1.5' : '-ml-1.5'
        }`}
      >
        <div
          className={`relative rounded-full border-2 flex items-center justify-center shadow-md transition-all duration-300 ${
            isSayingSomething
              ? 'min-w-[46px] h-[27px] px-2.5 bg-white dark:bg-zinc-900 border-[#F26522] text-zinc-900 dark:text-white'
              : isCompactResting
              ? 'min-w-[24px] h-[17px] px-1.5 bg-white/95 dark:bg-zinc-900/95 border-zinc-300 dark:border-zinc-600 hover:border-[#F26522] text-transparent'
              : 'min-w-[36px] h-[22px] px-2 bg-white/95 dark:bg-zinc-900/95 border-zinc-300 dark:border-zinc-600 hover:border-[#F26522] text-transparent'
          }`}
        >
          {isSayingSomething ? (
            <span
              style={{ fontFamily: SANS }}
              className="text-[11px] font-black tracking-tight text-zinc-900 dark:text-white inline-flex items-center gap-1"
            >
              <span>IAN</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F26522]" />
            </span>
          ) : (
            <span className="sr-only">Balão de fala vazio</span>
          )}

          {/* Rabicho clássico de balão em quadrinho apontando para o rosto do IAN */}
          <svg
            viewBox="0 0 14 10"
            className={`absolute ${
              isCompactResting && !isSayingSomething
                ? 'w-2.5 h-2 -bottom-[6px]'
                : 'w-3 h-2.5 -bottom-[8px]'
            } ${tailPointsRight ? 'right-2' : 'left-2 scale-x-[-1]'}`}
            aria-hidden="true"
          >
            <path
              d="M 1 0 L 12 9 L 8 0 Z"
              fill="currentColor"
              className="text-white dark:text-zinc-900"
            />
            <path
              d="M 1 0 L 12 9 L 8 0"
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
              className={
                isSayingSomething
                  ? 'stroke-[#F26522]'
                  : 'stroke-zinc-300 dark:stroke-zinc-600'
              }
            />
          </svg>
        </div>
      </button>
    );
  };

  return (
    <div
      style={{
        left: pos.x,
        top: pos.y,
        fontFamily: SANS,
      }}
      className={`fixed z-[65] pointer-events-none select-none ${
        isDragging ? '' : 'transition-[left,top] duration-500 ease-out'
      }`}
    >
      <div className="relative pointer-events-auto flex flex-col items-center">
        {/* ── BALÃO / CARD CONTEXTUAL ANCORADO INTELIGENTEMENTE ── */}
        {activePrompt && (
          <div
            className={`absolute z-10 ${
              isNarrowMobile
                ? isOnBottomHalf
                  ? 'bottom-[calc(100%+14px)] right-0'
                  : 'top-[calc(100%+14px)] right-0'
                : isOnRightHalf
                ? isOnBottomHalf
                  ? 'right-[calc(100%+14px)] bottom-1'
                  : 'right-[calc(100%+14px)] top-1'
                : isOnBottomHalf
                ? 'left-[calc(100%+14px)] bottom-1'
                : 'left-[calc(100%+14px)] top-1'
            }`}
          >
            <IanContextualCard
              prompt={activePrompt}
              onButtonClick={onPromptButtonClick}
              onClose={() => {
                onDismissPrompt(activePrompt.id);
                returnToCornerAndShrink();
              }}
              onMuteContextual={() => {
                onToggleMuteContextual();
                returnToCornerAndShrink();
              }}
              onOpenFullWorkspace={onOpenFullWorkspace}
              isHighlight={effectiveHighlight}
            />
          </div>
        )}

        {/* ── Aviso discreto de ação recém-executada quando sem card ── */}
        {!activePrompt && dockHint && (
          <div
            className={`absolute z-10 whitespace-nowrap ${
              isOnRightHalf
                ? 'right-[calc(100%+12px)] bottom-3'
                : 'left-[calc(100%+12px)] bottom-3'
            }`}
          >
            <div className="px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs font-medium shadow-lg border border-zinc-200 dark:border-zinc-700 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
              <span className="max-w-[210px] truncate">{dockHint}</span>
              {onDismissDockHint && (
                <button
                  type="button"
                  data-no-drag="true"
                  onClick={() => {
                    onDismissDockHint();
                    returnToCornerAndShrink();
                  }}
                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
                  aria-label="Fechar aviso"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── PALCO DO PERSONAGEM EXECUTIVO IAN (ARRASTÁVEL) ── */}
        <div
          ref={stageRef}
          data-ian-avatar-stage="true"
          onPointerDown={handlePointerDown}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`group relative flex flex-col items-center ${
            isDragging ? 'cursor-grabbing scale-[1.03]' : 'cursor-grab'
          } transition-transform duration-200`}
        >
          {/* Barra superior discreta posicionada em absoluto para não inflar o tamanho em repouso */}
          <div
            className={`absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700 shadow-md transition-opacity ${
              isDragging
                ? 'opacity-100 pointer-events-auto'
                : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto'
            }`}
          >
            <span
              className="text-zinc-400 px-0.5 flex items-center"
              title="Arraste para posicionar o IAN em qualquer lugar"
            >
              <GripHorizontal className="w-3.5 h-3.5" />
            </span>

            <button
              type="button"
              data-no-drag="true"
              onClick={() => setManualExpand((v) => !v)}
              className="p-1 rounded-full text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title={effectiveHighlight ? 'Reduzir tamanho' : 'Aumentar tamanho'}
              aria-label={effectiveHighlight ? 'Reduzir tamanho' : 'Aumentar tamanho'}
            >
              {effectiveHighlight ? (
                <Minimize2 className="w-3 h-3" />
              ) : (
                <Maximize2 className="w-3 h-3" />
              )}
            </button>

            <button
              type="button"
              data-no-drag="true"
              onClick={onToggleMuteContextual}
              className="p-1 rounded-full text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title={
                mutedContextual
                  ? 'Reativar orientações contextuais'
                  : 'Silenciar orientações contextuais'
              }
              aria-label={
                mutedContextual
                  ? 'Reativar orientações contextuais'
                  : 'Silenciar orientações contextuais'
              }
            >
              {mutedContextual ? (
                <VolumeX className="w-3 h-3 text-amber-500" />
              ) : (
                <Volume2 className="w-3 h-3" />
              )}
            </button>

            {position && (
              <button
                type="button"
                data-no-drag="true"
                onClick={returnToCornerAndShrink}
                className="p-1 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Voltar para o canto inferior direito"
                aria-label="Voltar para o canto inferior direito"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              data-no-drag="true"
              onClick={() => onMinimizedChange(true)}
              className="p-1 rounded-full text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Minimizar personagem"
              aria-label="Minimizar personagem"
            >
              <Minus className="w-3 h-3" />
            </button>
          </div>

          {/* Moldura circular limpa com balão de quadrinho no canto superior */}
          <div className="relative">
            <div
              className={`absolute z-20 transition-all duration-300 ${
                isCompactResting && !isSayingSomething
                  ? `-top-2 ${isOnRightHalf ? '-left-2.5' : '-right-2.5'}`
                  : `-top-2.5 ${isOnRightHalf ? '-left-3' : '-right-3'}`
              }`}
            >
              {renderComicSpeechBubble()}
            </div>

            <div
              onClick={handleAvatarClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenFullWorkspace();
                }
              }}
              title="Clique para conversar com o IAN ou arraste para mover"
              className={`relative rounded-full transition-all duration-300 ease-out shadow-lg ${
                effectiveHighlight ? 'p-[3px] shadow-xl' : 'p-[2px] shadow-md'
              } ${
                effectiveHighlight
                  ? 'bg-gradient-to-br from-[#F26522] via-orange-400 to-zinc-300 dark:to-zinc-700'
                  : 'bg-gradient-to-br from-white via-zinc-200 to-zinc-300 dark:from-zinc-600 dark:via-zinc-700 dark:to-zinc-800 hover:from-[#F26522] hover:to-orange-300'
              }`}
            >
              <div
                style={{ width: effectiveStageSize, height: effectiveStageSize }}
                className="rounded-full overflow-hidden bg-zinc-900 ring-1 ring-black/10 transition-[width,height] duration-300 ease-out"
              >
                <IanRiveCanvas
                  visualState={visualState}
                  size={effectiveStageSize}
                  pointerOffset={pointerOffset}
                  isHovered={isHovered}
                  enableLivingMotion
                  preferWebGL
                />
              </div>

              {/* Indicador discreto do estado real de interação */}
              <span
                className={`absolute rounded-full border-white dark:border-zinc-900 shadow-xs transition-all duration-300 ${
                  isCompactResting
                    ? 'bottom-0 right-0 w-2.5 h-2.5 border-[1.5px]'
                    : 'bottom-1 right-1 w-3.5 h-3.5 border-2'
                } ${
                  visualState.params.listening || visualState.params.speaking
                    ? 'bg-[#F26522]'
                    : visualState.params.executing || visualState.params.thinking
                    ? 'bg-amber-400'
                    : mutedContextual
                    ? 'bg-zinc-400'
                    : 'bg-emerald-500'
                }`}
                title={stateMeta.label}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
