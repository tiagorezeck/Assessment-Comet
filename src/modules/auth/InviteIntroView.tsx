import React from 'react';
import { PendingInviteContext } from '../../types/auth';
import { getTestDefinition } from '../tests/registry';
import { CometBrandLogo } from '../../components/CometBrandLogo';
import { FONT, SANS } from '../../data/discData';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface InviteIntroViewProps {
  invite: PendingInviteContext;
  onStartTest: () => void;
  onAlreadyAnswered: () => void;
}

export const InviteIntroView: React.FC<InviteIntroViewProps> = ({
  invite,
  onStartTest,
  onAlreadyAnswered,
}) => {
  const testDefs = invite.testIds.map((id) => ({
    id,
    def: getTestDefinition(id),
  }));

  const isDirectAdmin = invite.type === 'admin_free' && !invite.companyId;
  const amountPaid = Number(invite.amountPaid || 0);
  const isPaidDirectLink = isDirectAdmin && (invite.paymentMode === 'paid' || amountPaid > 0) && amountPaid > 0;
  const formattedAmountPaid = isPaidDirectLink
    ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amountPaid)
    : null;
  const isBlocked = isDirectAdmin
    ? Boolean(invite.expiredOrInactive)
    : Boolean(invite.expiredOrInactive || invite.quotaExhausted);
  const companyLabel = invite.companyName || 'Empresa Parceira';

  return (
    <div
      style={{ fontFamily: SANS }}
      className="min-h-dvh bg-[#F7F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-center items-center px-4 py-8 sm:py-12 transition-colors"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0f172a] via-indigo-600 to-[#F26522]" />

        <div className="p-6 sm:p-10 space-y-6">
          {/* Topo: Logo + Origem */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CometBrandLogo variant="full" tone="auto" className="h-11 sm:h-12 w-auto" />
            {isDirectAdmin ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 text-xs font-bold self-start sm:self-auto">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{isPaidDirectLink ? 'Acesso Individual Pago' : 'Convite Individual Gratuito'}</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold self-start sm:self-auto">
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[220px]">{companyLabel}</span>
              </div>
            )}
          </div>

          {/* Título e explicação principal */}
          <div className="space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F26522]">
              {invite.audience === 'candidato'
                ? `Processo Seletivo — Candidato${invite.jobTitle ? ` · ${invite.jobTitle}` : ''}`
                : isDirectAdmin
                ? 'Avaliação Individual — Acesso Direto'
                : 'Avaliação Corporativa Individual'}
            </span>
            <h1
              style={{ fontFamily: FONT }}
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight"
            >
              {testDefs.length === 1
                ? testDefs[0].def?.name || testDefs[0].id.toUpperCase()
                : 'Bateria de Avaliações Assessment COMET'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {testDefs.length === 1 && testDefs[0].def?.description
                ? testDefs[0].def.description
                : 'Você recebeu um convite exclusivo para responder às avaliações abaixo. Ao concluir, seu relatório completo será aberto imediatamente e ficará vinculado à sua empresa.'}
            </p>
          </div>

          {/* Lista de instrumentos incluídos (se houver mais de 1) */}
          {testDefs.length > 1 && (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Instrumentos deste convite
              </div>
              <ul className="space-y-1.5">
                {testDefs.map(({ id, def }) => (
                  <li
                    key={id}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>{def?.shortName || id.toUpperCase()}</strong>
                      {def?.description ? ` — ${def.description}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Como funciona */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                <span>Reserve um tempo</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                Responda em local tranquilo, com atenção e sinceridade. Não existem respostas certas ou erradas.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <FileText className="w-3.5 h-3.5 text-[#F26522]" />
                <span>Relatório imediato</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                Ao finalizar, seu relatório completo abre na hora e pode ser salvo localmente no celular ou notebook.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Envio seguro</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {isDirectAdmin ? (
                  <>Seu relatório fica vinculado de forma segura à sua conta pessoal e salvo localmente se desejar.</>
                ) : (
                  <>Seus resultados ficam salvos de forma isolada no banco da empresa <strong>{companyLabel}</strong>.</>
                )}
              </p>
            </div>
          </div>

          {/* Destaque do valor pago ou acesso gratuito no link avulso do Admin */}
          {isDirectAdmin && (
            isPaidDirectLink && formattedAmountPaid ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200">
                  <CreditCard className="w-5 h-5 shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold">
                      Pagamento confirmado · Acesso liberado
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                      {invite.recipientName ? `Participante: ${invite.recipientName}` : 'Link individual liberado pelo administrador'}
                      {invite.paymentNotes ? ` · ${invite.paymentNotes}` : ''}
                    </div>
                  </div>
                </div>
                <div className="text-lg font-black font-mono tabular-nums text-emerald-800 dark:text-emerald-200 shrink-0">
                  Pagou {formattedAmountPaid}
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/70 flex items-center gap-2.5 text-xs text-indigo-800 dark:text-indigo-200 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>
                  Acesso gratuito liberado diretamente pelo administrador
                  {invite.recipientName ? ` para ${invite.recipientName}` : ''}.
                </span>
              </div>
            )
          )}

          {isBlocked && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {invite.quotaExhausted
                  ? 'A empresa não possui créditos disponíveis para este teste no momento. Solicite ao gestor a liberação de novos créditos.'
                  : 'Este link de convite está temporariamente pausado pelo administrador.'}
              </span>
            </div>
          )}

          {/* Ação principal */}
          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={isBlocked}
              onClick={onStartTest}
              className="w-full py-4 px-6 rounded-2xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-45 disabled:cursor-not-allowed text-white font-black text-sm uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Iniciar Teste</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={onAlreadyAnswered}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Já respondi — acessar meu relatório</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
