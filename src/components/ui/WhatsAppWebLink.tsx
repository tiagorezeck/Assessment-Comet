import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppWebUrl, formatPhoneBR } from '../../utils/contactValidation';

interface WhatsAppWebLinkProps {
  phone?: string | null;
  contactName?: string;
  message?: string;
  /** Exibe apenas um botão compacto com ícone + texto curto (ex: "WhatsApp") */
  compact?: boolean;
  /** Esconde o número e exibe somente o rótulo/ícone */
  iconOnly?: boolean;
  className?: string;
}

/**
 * Link direto para abrir conversa no WhatsApp Web com o contato.
 * Para propagação do clique para não disparar cards/linhas clicáveis.
 */
export const WhatsAppWebLink: React.FC<WhatsAppWebLinkProps> = ({
  phone,
  contactName,
  message,
  compact = false,
  iconOnly = false,
  className = '',
}) => {
  if (!phone || !phone.trim()) return null;

  const formatted = formatPhoneBR(phone) || phone.trim();
  const defaultMsg =
    message ||
    (contactName ? `Olá ${contactName}, tudo bem?` : 'Olá, tudo bem?');
  const url = buildWhatsAppWebUrl(phone, defaultMsg);

  if (!url) {
    return (
      <span className={`inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 ${className}`}>
        <span>{formatted}</span>
      </span>
    );
  }

  if (iconOnly) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title={`Enviar mensagem no WhatsApp Web (${formatted})`}
        className={`inline-flex items-center justify-center p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 transition-colors shrink-0 ${className}`}
      >
        <MessageCircle className="w-3.5 h-3.5" />
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      title={`Abrir conversa no WhatsApp Web (${formatted})`}
      className={`inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 font-semibold transition-colors ${
        compact
          ? 'px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 border border-emerald-200/80 dark:border-emerald-800/80 text-[11px]'
          : 'hover:underline'
      } ${className}`}
    >
      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
      <span className="whitespace-nowrap">{compact ? 'WhatsApp Web' : formatted}</span>
    </a>
  );
};
