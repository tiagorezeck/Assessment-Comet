import React, { useState } from 'react';
import { ShieldCheck, Lock, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { ProfessionalAccessState } from '../types/bonus';

interface ProfessionalGateModalProps {
  isOpen: boolean;
  initialState: ProfessionalAccessState;
  defaultProfessionalName?: string;
  onClose: () => void;
  onConfirm: (nextState: ProfessionalAccessState) => void;
}

const REGISTRY_TYPES: Array<{
  value: ProfessionalAccessState['registryType'];
  label: string;
}> = [
  { value: 'CRP', label: 'CRP (Psicologia)' },
  { value: 'CRM', label: 'CRM (Medicina / Psiquiatria)' },
  { value: 'COREN', label: 'COREN (Enfermagem)' },
  { value: 'CREFITO', label: 'CREFITO (Terapia Ocupacional / Fisioterapia)' },
  { value: 'PESQUISA', label: 'Pesquisa Acadêmica / CEP' },
  { value: 'OUTRO', label: 'Outro Registro Profissional' },
];

export const ProfessionalGateModal: React.FC<ProfessionalGateModalProps> = ({
  isOpen,
  initialState,
  defaultProfessionalName = '',
  onClose,
  onConfirm,
}) => {
  const [professionalName, setProfessionalName] = useState(
    initialState.professionalName || defaultProfessionalName
  );
  const [registryType, setRegistryType] = useState<ProfessionalAccessState['registryType']>(
    initialState.registryType || 'CRP'
  );
  const [registryNumber, setRegistryNumber] = useState(initialState.registryNumber || '');
  const [institution, setInstitution] = useState(initialState.institution || '');
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(Boolean(initialState.acceptedTermsAt));
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!professionalName.trim() || professionalName.trim().length < 3) {
      setErrorMsg('Informe o nome completo do profissional ou pesquisador responsável.');
      return;
    }
    if (!registryNumber.trim() || registryNumber.trim().length < 3) {
      setErrorMsg('Informe o número do registro profissional (ex.: CRP 06/123456) ou protocolo.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Confirme a ciência dos limites éticos e não diagnósticos dos instrumentos.');
      return;
    }

    onConfirm({
      unlocked: true,
      professionalName: professionalName.trim(),
      registryType,
      registryNumber: registryNumber.trim().toUpperCase(),
      institution: institution.trim(),
      acceptedTermsAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 sm:p-5">
      <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                Área 07 · Biblioteca Especializada
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                Habilitação para Instrumentos Profissionais
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              Os 21 instrumentos da Área 07 (rastreamentos clínicos, trauma e saúde ocupacional) destinam-se exclusivamente a uso supervisionado, triagem estruturada e pesquisa. Nenhum resultado substitui diagnóstico nosológico ou conduta clínica presencial.
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nome do Profissional / Responsável *
              </label>
              <input
                type="text"
                value={professionalName}
                onChange={(e) => {
                  setProfessionalName(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Ex.: Dra. Mariana Souza"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Conselho / Categoria *
                </label>
                <select
                  value={registryType}
                  onChange={(e) =>
                    setRegistryType(e.target.value as ProfessionalAccessState['registryType'])
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                >
                  {REGISTRY_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Número do Registro / Protocolo *
                </label>
                <input
                  type="text"
                  value={registryNumber}
                  onChange={(e) => {
                    setRegistryNumber(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Ex.: CRP 06/148290"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Clínica, Empresa ou Instituição (Opcional)
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Ex.: Núcleo de Psicologia Clínica / Saúde Ocupacional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                setErrorMsg('');
              }}
              className="mt-0.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Declaro atuação profissional ou vinculação acadêmica habilitada e reconheço que os instrumentos da Área 07 produzem indicadores de rastreamento, exigindo interpretação contextualizada e encaminhamento seguro diante de itens críticos.
            </span>
          </label>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-amber-600 hover:bg-amber-700 text-white shadow-md cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Validar Registro e Liberar Área 07</span>
              <CheckCircle2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
