import { IanUiEventKind, IanUiGazeEvent, ianInterfaceObserver } from '../avatar/ianInterfaceObserver';
import { IanMicroReactionKind } from '../avatar/ianFaceRigContract';

export type DigitalHumanUiEventListener = (event: IanUiGazeEvent | null) => void;

/**
 * Controlador de interação interface <-> Digital Human.
 * Conecta eventos reais da interface COMET (botões, menus, seleção de opções, relatórios,
 * navegação de seções) ao IANGazeController sem perseguir continuamente o cursor do mouse.
 */
export class IANInteractionController {
  public subscribeDiscreteEvents(
    listener: DigitalHumanUiEventListener
  ): () => void {
    return ianInterfaceObserver.subscribe((event) => {
      if (event && event.kind === 'pointer_peek') {
        listener(null);
        return;
      }
      listener(event);
    });
  }

  public notifyUiTarget(params: {
    element?: HTMLElement | null;
    clientX?: number;
    clientY?: number;
    kind: Exclude<IanUiEventKind, 'pointer_peek'>;
    reaction?: IanMicroReactionKind;
    durationMs?: number;
  }): void {
    let cx = params.clientX ?? 0;
    let cy = params.clientY ?? 0;

    if (params.element) {
      const rect = params.element.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
      }
    }

    ianInterfaceObserver.notifyEvent({
      clientX: cx,
      clientY: cy,
      kind: params.kind,
      reaction: params.reaction,
      durationMs: params.durationMs,
    });
  }

  public notifyButtonClick(element: HTMLElement | null): void {
    this.notifyUiTarget({
      element,
      kind: 'button_click',
      reaction: 'compreensao',
    });
  }

  public notifyMenuOpen(element: HTMLElement | null): void {
    this.notifyUiTarget({
      element,
      kind: 'menu_open',
      reaction: 'curiosidade',
    });
  }

  public notifyOptionSelect(element: HTMLElement | null): void {
    this.notifyUiTarget({
      element,
      kind: 'option_select',
      reaction: 'compreensao',
    });
  }

  public notifyReportOpen(element: HTMLElement | null): void {
    this.notifyUiTarget({
      element,
      kind: 'new_info',
      reaction: 'concentracao',
      durationMs: 1350,
    });
  }

  public notifySectionNavigate(element: HTMLElement | null): void {
    this.notifyUiTarget({
      element,
      kind: 'action_exec',
      reaction: 'curiosidade',
      durationMs: 1150,
    });
  }
}

export const ianInteractionController = new IANInteractionController();
