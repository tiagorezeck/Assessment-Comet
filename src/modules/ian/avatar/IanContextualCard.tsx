import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  HelpCircle,
  MessageSquare,
  Sparkles,
  Target,
  VolumeX,
  X,
} from 'lucide-react';
import { SANS } from '../../../data/discData';
import { IanCardType } from '../types';
import { IanBubbleButton, IanContextualPrompt } from './ianContextualEngine';
import { EXPRESSION_META } from './riveContract';

const CARD_BADGE: Record<
  Exclude<IanCardType, 'none'>,
  { label: string; icon: React.ReactNode }
> = {
  explicativo: {
    label: 'Orientação',
    icon: <Compass className="w-3.5 h-3.5 text-[#F26522]" />,
  },
  escolha: {
    label: 'Escolha de caminho',
    icon: <HelpCircle className="w-3.5 h-3.5 text-[#F26522]" />,
  },
  acao: {
    label: 'Ação recomendada',
    icon: <Target className="w-3.5 h-3.5 text-[#F26522]" />,
  },
  reconhecimento: {
    label: 'Reconhecimento',
    icon: <Award className="w-3.5 h-3.5 text-[#F26522]" />,
  },
  reflexao: {
    label: 'Reflexão',
    icon: <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />,
  },
  desenvolvimento: {
    label: 'Desenvolvimento · PDI',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#F26522]" />,
  },
};

export interface IanContextualCardProps {
  prompt: IanContextualPrompt;
  onButtonClick: (button: IanBubbleButton) => void;
  onClose: () => void;
  onMuteContextual: () => void;
  onOpenFullWorkspace: () => void;
  isHighlight?: boolean;
}

export const IanContextualCard: React.FC<IanContextualCardProps> = ({
  prompt,
  onButtonClick,
  onClose,
  onMuteContextual,
  onOpenFullWorkspace,
  isHighlight = false,
}) => {
  const [confirmingButton, setConfirmingButton] = useState<IanBubbleButton | null>(null);
  const badge = CARD_BADGE[prompt.cardType] || CARD_BADGE.explicativo;
  const exprMeta = EXPRESSION_META[prompt.expression];

  const handlePress = (btn: IanBubbleButton) => {
    if (btn.requiresConfirmation && confirmingButton?.id !== btn.id) {
      setConfirmingButton(btn);
      return;
    }
    setConfirmingButton(null);
    onButtonClick(btn);
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className={`w-[300px] sm:w-[344px] max-w-[calc(100vw-24px)] rounded-2xl border shadow-2xl overflow-hidden transition-all ${
        isHighlight
          ? 'bg-white dark:bg-zinc-900 border-[#F26522]/55 ring-1 ring-[#F26522]/25'
          : 'bg-white/98 dark:bg-zinc-900/98 border-zinc-200 dark:border-zinc-800'
      }`}
    >
      {/* Filete superior COMET */}
      <div className="h-1 w-full bg-gradient-to-r from-[#F26522] via-orange-400 to-zinc-800 dark:to-zinc-600" />

      <div className="p-4 space-y-3">
        {/* Cabeçalho elegante sem poluição visual */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {badge.icon}
              <span>{badge.label}</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className="text-[#F26522] normal-case font-semibold">
                {exprMeta.label}
              </span>
            </div>
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white mt-1 leading-snug">
              {prompt.headline}
            </h4>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            title="Fechar balão"
            aria-label="Fechar balão"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mensagem principal */}
        <p className="text-[13.5px] leading-relaxed text-zinc-700 dark:text-zinc-200">
          {prompt.message}
        </p>

        {/* Confirmação explícita caso a ação altere dados */}
        {confirmingButton && (
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2">
            <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
              {confirmingButton.confirmationText ||
                'Esta ação modificará dados no sistema. Deseja confirmar?'}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmingButton(null)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handlePress(confirmingButton)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#F26522] text-white hover:bg-[#d95518] cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        )}

        {/* Botões de ação real */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {prompt.buttons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => handlePress(btn)}
              className={
                btn.variant === 'primary'
                  ? 'px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95518] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer'
                  : btn.variant === 'secondary'
                  ? 'px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 hover:border-[#F26522] text-zinc-800 dark:text-zinc-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer'
                  : 'px-2.5 py-2 rounded-xl text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer'
              }
            >
              <span>{btn.label}</span>
              {btn.variant === 'primary' && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          ))}
        </div>

        {/* Rodapé discreto de controle do usuário */}
        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={onOpenFullWorkspace}
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-600 dark:text-zinc-300 hover:text-[#F26522] transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3 h-3" />
            <span>Conversar com o IAN</span>
          </button>

          <button
            type="button"
            onClick={onMuteContextual}
            className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            title="Silenciar mensagens contextuais automáticas"
          >
            <VolumeX className="w-3 h-3" />
            <span>Silenciar dicas</span>
          </button>
        </div>
      </div>
    </div>
  );
};
