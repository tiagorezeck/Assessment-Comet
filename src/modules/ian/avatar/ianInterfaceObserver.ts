import { IanMicroReactionKind } from './ianFaceRigContract';

export type IanUiEventKind =
  | 'button_click'
  | 'menu_open'
  | 'option_select'
  | 'new_info'
  | 'action_exec'
  | 'pointer_peek';

export interface IanUiGazeEvent {
  /** Coordenada X na viewport onde ocorreu o evento/elemento */
  clientX: number;
  /** Coordenada Y na viewport onde ocorreu o evento/elemento */
  clientY: number;
  kind: IanUiEventKind;
  reaction: IanMicroReactionKind;
  expiresAt: number;
  priority: number;
}

type GazeEventListener = (event: IanUiGazeEvent | null) => void;

/**
 * Observador global leve de interações da interface COMET.
 * Capta cliques em botões, abertura de menus, seleções de opções, aparição de novos painéis
 * e movimentos discretos e espaçados do cursor — priorizando ações reais e mantendo o olhar
 * voltado ao usuário quando não há interação recente.
 */
class IanInterfaceObserver {
  private currentEvent: IanUiGazeEvent | null = null;
  private listeners = new Set<GazeEventListener>();
  private started = false;
  private expireTimer: number | null = null;
  private mutationTimer: number | null = null;
  private lastPointerSampleAt = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private observer: MutationObserver | null = null;

  public subscribe(listener: GazeEventListener): () => void {
    this.ensureStarted();
    this.listeners.add(listener);
    listener(this.currentEvent);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.currentEvent));
  }

  public notifyEvent(params: {
    clientX: number;
    clientY: number;
    kind: IanUiEventKind;
    reaction?: IanMicroReactionKind;
    durationMs?: number;
    priority?: number;
  }): void {
    const now = performance.now();
    const priority = params.priority ?? this.priorityForKind(params.kind);

    if (
      this.currentEvent &&
      this.currentEvent.expiresAt > now &&
      this.currentEvent.priority > priority
    ) {
      return;
    }

    const duration =
      params.durationMs ??
      (params.kind === 'pointer_peek'
        ? 680
        : params.kind === 'menu_open' || params.kind === 'new_info'
        ? 1250
        : 1050);

    this.currentEvent = {
      clientX: params.clientX,
      clientY: params.clientY,
      kind: params.kind,
      reaction: params.reaction ?? this.defaultReactionForKind(params.kind),
      expiresAt: now + duration,
      priority,
    };

    if (this.expireTimer !== null) {
      window.clearTimeout(this.expireTimer);
    }
    this.expireTimer = window.setTimeout(() => {
      this.currentEvent = null;
      this.expireTimer = null;
      this.emit();
    }, duration);

    this.emit();
  }

  private priorityForKind(kind: IanUiEventKind): number {
    switch (kind) {
      case 'action_exec':
        return 5;
      case 'new_info':
        return 4;
      case 'menu_open':
        return 4;
      case 'option_select':
        return 3;
      case 'button_click':
        return 3;
      case 'pointer_peek':
      default:
        return 1;
    }
  }

  private defaultReactionForKind(kind: IanUiEventKind): IanMicroReactionKind {
    switch (kind) {
      case 'menu_open':
        return 'curiosidade';
      case 'option_select':
        return 'compreensao';
      case 'new_info':
        return 'surpresa';
      case 'action_exec':
        return 'concentracao';
      case 'button_click':
        return 'compreensao';
      default:
        return 'none';
    }
  }

  private ensureStarted() {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Ignora cliques diretamente sobre o próprio palco do avatar para não desviar do usuário
      if (target.closest('[data-ian-avatar-stage="true"]')) return;

      const interactive = target.closest(
        'button, [role="button"], [role="menuitem"], [role="tab"], [role="option"], a, select, input, label, [data-ian-focus]'
      ) as HTMLElement | null;

      if (!interactive) return;

      const rect = interactive.getBoundingClientRect();
      const cx = rect.width > 0 ? rect.left + rect.width / 2 : e.clientX;
      const cy = rect.height > 0 ? rect.top + rect.height / 2 : e.clientY;

      const role = interactive.getAttribute('role') || '';
      const tag = interactive.tagName.toLowerCase();
      const ariaExpanded = interactive.getAttribute('aria-expanded');

      let kind: IanUiEventKind = 'button_click';
      if (role === 'menuitem' || ariaExpanded !== null || role === 'tab') {
        kind = 'menu_open';
      } else if (
        tag === 'select' ||
        tag === 'input' ||
        role === 'option' ||
        role === 'radio' ||
        role === 'checkbox'
      ) {
        kind = 'option_select';
      }

      this.notifyEvent({ clientX: cx, clientY: cy, kind });
    };

    const handleChange = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-ian-avatar-stage="true"]')) return;
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 && rect.height <= 0) return;
      this.notifyEvent({
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
        kind: 'option_select',
        reaction: 'compreensao',
      });
    };

    window.addEventListener('pointerdown', handlePointerDown, {
      passive: true,
      capture: true,
    });
    window.addEventListener('change', handleChange, {
      passive: true,
      capture: true,
    });

    // Observa abertura de menus, diálogos e novos blocos informativos
    if (typeof MutationObserver !== 'undefined' && document.body) {
      this.observer = new MutationObserver((mutations) => {
        if (this.mutationTimer !== null) return;
        this.mutationTimer = window.setTimeout(() => {
          this.mutationTimer = null;
          for (const m of mutations) {
            for (const node of Array.from(m.addedNodes)) {
              if (!(node instanceof HTMLElement)) continue;
              if (node.closest('[data-ian-avatar-stage="true"]')) continue;
              const significant = node.matches(
                '[role="menu"], [role="dialog"], [role="listbox"], [role="alert"], [data-ian-focus]'
              )
                ? node
                : (node.querySelector(
                    '[role="menu"], [role="dialog"], [role="listbox"], [role="alert"], [data-ian-focus]'
                  ) as HTMLElement | null);
              if (significant) {
                const rect = significant.getBoundingClientRect();
                if (rect.width > 20 && rect.height > 20) {
                  const isMenu =
                    significant.matches('[role="menu"], [role="listbox"]');
                  this.notifyEvent({
                    clientX: rect.left + rect.width / 2,
                    clientY: rect.top + Math.min(rect.height / 2, 180),
                    kind: isMenu ? 'menu_open' : 'new_info',
                    reaction: isMenu ? 'curiosidade' : 'surpresa',
                  });
                  return;
                }
              }
            }
          }
        }, 140);
      });

      this.observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  }
}

export const ianInterfaceObserver = new IanInterfaceObserver();
