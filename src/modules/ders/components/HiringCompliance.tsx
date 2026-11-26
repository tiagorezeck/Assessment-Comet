import React, { useState } from 'react';
import { ShieldAlert, AlertOctagon, Scale, FileText, UserX, Gavel, Lock } from 'lucide-react';

interface HiringComplianceProps {
  embedded?: boolean;
}

export const HiringCompliance: React.FC<HiringComplianceProps> = ({ embedded = false }) => {
  const [hasSecretCutoff, setHasSecretCutoff] = useState<boolean>(true);
  const [isPreOffer, setIsPreOffer] = useState<boolean>(true);
  const [isSecretToCandidate, setIsSecretToCandidate] = useState<boolean>(true);
  const [noJobValidation, setNoJobValidation] = useState<boolean>(true);
  const [isAutomatedRejection, setIsAutomatedRejection] = useState<boolean>(true);

  let riskPoints = 0;
  if (hasSecretCutoff) riskPoints += 25;
  if (isPreOffer) riskPoints += 30;
  if (isSecretToCandidate) riskPoints += 15;
  if (noJobValidation) riskPoints += 20;
  if (isAutomatedRejection) riskPoints += 10;

  const getRiskStatus = () => {
    if (riskPoints >= 70) {
      return {
        level: 'CRÍTICO — Alto Risco Jurídico e Trabalhista',
        color: 'bg-rose-50 dark:bg-rose-950/80 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300',
        badge: 'bg-rose-600 text-white',
        summary:
          'Sua arquitetura de seleção atual viola múltiplas leis trabalhistas e de proteção de dados. Uma pontuação clínica usada secretamente como filtro de contratação é indefensável perante auditoria.',
      };
    } else if (riskPoints >= 35) {
      return {
        level: 'ALTO — Vulnerabilidade Legal Expressiva',
        color: 'bg-amber-50 dark:bg-amber-950/80 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300',
        badge: 'bg-amber-500 text-slate-950',
        summary:
          'Existem lacunas graves de validade e transparência. Sem validação de cargo ou consentimento informado, a decisão de eliminação pode ser questionada.',
      };
    } else {
      return {
        level: 'BAIXO — Modelo Alinhado às Boas Práticas',
        color: 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300',
        badge: 'bg-emerald-500 text-slate-950',
        summary:
          'Seu processo mantém instrumentos clínicos fora da seleção e prioriza métodos defensáveis e transparentes.',
      };
    }
  };

  const riskStatus = getRiskStatus();

  return (
    <div className={embedded ? 'space-y-8' : 'max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-10'}>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold">
          <ShieldAlert className="w-4 h-4" />
          <span>Diretrizes Éticas e Jurídicas para RH / Recrutamento</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Por que NUNCA usar o DERS-36 como Filtro Oculto de Seleção
        </h2>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">
          Integrar cálculos psicométricos clínicos em uma lógica oculta de rejeição gera uma
          vulnerabilidade jurídica severa. O DERS-36 mede dificuldade autorregulatória — devendo
          ser aplicado exclusivamente para desenvolvimento e autoconhecimento.
        </p>
      </div>

      {/* Interactive Risk Simulator */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-500" />
            <span>Simulador de Risco Jurídico do Processo Seletivo</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Marque os parâmetros hipotéticos ou reais de um fluxo de contratação para calcular o
            nível de vulnerabilidade legal:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              isPreOffer
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}
          >
            <input
              type="checkbox"
              checked={isPreOffer}
              onChange={(e) => setIsPreOffer(e.target.checked)}
              className="mt-1 text-amber-500 rounded focus:ring-amber-400"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Aplicação do teste ANTES da oferta formal de emprego (Pré-oferta)
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                Restrições legais proíbem exames de saúde mental antes da proposta condicional de
                trabalho.
              </span>
            </div>
          </label>

          <label
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              hasSecretCutoff
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}
          >
            <input
              type="checkbox"
              checked={hasSecretCutoff}
              onChange={(e) => setHasSecretCutoff(e.target.checked)}
              className="mt-1 text-amber-500 rounded focus:ring-amber-400"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Uso de nota de corte de desregulação para eliminar candidatos
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                Pontuações altas correlacionam-se empiricamente com depressão e ansiedade.
              </span>
            </div>
          </label>

          <label
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              isSecretToCandidate
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}
          >
            <input
              type="checkbox"
              checked={isSecretToCandidate}
              onChange={(e) => setIsSecretToCandidate(e.target.checked)}
              className="mt-1 text-amber-500 rounded focus:ring-amber-400"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Resultado mantido oculto do candidato (Sem transparência)
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                Elimina consentimento informado e transparência ética.
              </span>
            </div>
          </label>

          <label
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              noJobValidation
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}
          >
            <input
              type="checkbox"
              checked={noJobValidation}
              onChange={(e) => setNoJobValidation(e.target.checked)}
              className="mt-1 text-amber-500 rounded focus:ring-amber-400"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Ausência de estudo interno de validação de desempenho na função
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                Não há literatura que comprove relação entre pontuação DERS-36 e produtividade
                laboral.
              </span>
            </div>
          </label>

          <label
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 md:col-span-2 ${
              isAutomatedRejection
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
            }`}
          >
            <input
              type="checkbox"
              checked={isAutomatedRejection}
              onChange={(e) => setIsAutomatedRejection(e.target.checked)}
              className="mt-1 text-amber-500 rounded focus:ring-amber-400"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Rejeição totalmente automatizada por sistema sem revisão humana
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                Viola expressamente o Art. 22 do GDPR (UE) e o Art. 20 da LGPD (Brasil).
              </span>
            </div>
          </label>
        </div>

        <div className={`p-6 rounded-2xl border ${riskStatus.color} space-y-3`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider">{riskStatus.level}</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${riskStatus.badge}`}>
              Índice de Risco: {riskPoints}%
            </span>
          </div>
          <p className="text-xs leading-relaxed">{riskStatus.summary}</p>
        </div>
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <Gavel className="w-4 h-4" />
            <span>1. Enquadramento como Exame Clínico</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Exames clínicos são restritos na etapa pré-contratação. O DERS-36 avalia vulnerabilidades
            clínicas de regulação e não deve ser utilizado como critério eliminatório.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <UserX className="w-4 h-4" />
            <span>2. Impacto Desproporcional</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Eliminar pessoas com pontuações altas pode excluir desproporcionalmente indivíduos em
            momento de desgaste ou ansiedade transitória.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
            <FileText className="w-4 h-4" />
            <span>3. Validade de Critério</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            A literatura acadêmica não valida o DERS-36 como preditor direto de produtividade em
            cargos específicos, diferentemente de entrevistas estruturadas e SJTs.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
            <Lock className="w-4 h-4" />
            <span>4. Uso Ético no Desenvolvimento Humano</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Dentro da jornada de desenvolvimento e coaching, o DERS-36 empodera o indivíduo com
            transparência total, promovendo autoconhecimento, planos de autorregulação e bem-estar.
          </p>
        </div>
      </div>
    </div>
  );
};
