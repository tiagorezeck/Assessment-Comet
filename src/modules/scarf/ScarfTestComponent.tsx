import React, { useMemo, useState } from 'react';
import {
  SCARF_QUESTIONS,
  calculateScarfScores,
  rankScarf,
  ScarfDomain,
  ScarfOption,
} from './scarfData';
import { ScarfResponseData } from './types';
import { ArrowLeft, ArrowRight, Brain, CheckCircle2, Sparkles, UserCheck } from 'lucide-react';
import { AuthUser } from '../../types/auth';

type Step = 'identify' | 'testing' | 'submitting';

function shuffled<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed + 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface ScarfTestComponentProps {
  currentUser?: AuthUser;
  onFinish: (result: ScarfResponseData) => void;
  onCancel: () => void;
}

export const ScarfTestComponent: React.FC<ScarfTestComponentProps> = ({
  currentUser,
  onFinish,
  onCancel,
}) => {
  const [step, setStep] = useState<Step>(currentUser?.name ? 'testing' : 'identify');
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.whatsapp || '');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ScarfDomain>>({});
  const [error, setError] = useState('');

  const total = SCARF_QUESTIONS.length;

  const optionOrders = useMemo<ScarfOption[][]>(
    () => SCARF_QUESTIONS.map((q, i) => shuffled(q.options, i * 7 + 3)),
    []
  );

  function handleIdentifySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Por favor, informe seu nome e e-mail.');
      return;
    }
    setError('');
    setStep('testing');
  }

  function handleDirectStart() {
    if (!name.trim() || !email.trim()) {
      setError('Por favor, confirme nome e e-mail.');
      return;
    }
    setError('');
    setStep('testing');
  }

  function submit(finalAnswers: Record<string, ScarfDomain>) {
    setStep('submitting');
    try {
      const scores = calculateScarfScores(finalAnswers);
      const ranking = rankScarf(scores);
      const newEntry: ScarfResponseData = {
        id: `scarf_${Date.now()}`,
        name: name.trim() || currentUser?.name || 'Participante',
        email: email.trim() || currentUser?.email || '',
        phone: phone.trim() || undefined,
        created_at: new Date().toISOString(),
        answers: finalAnswers,
        scores,
        ranking,
      };

      setTimeout(() => {
        onFinish(newEntry);
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar respostas. Tente novamente.');
      setStep('testing');
    }
  }

  function choose(chosenDomain: ScarfDomain) {
    const next = { ...answers, [String(index)]: chosenDomain };
    setAnswers(next);
    if (index + 1 >= total) {
      submit(next);
    } else {
      setIndex(index + 1);
    }
  }

  function goBack() {
    if (index === 0) return;
    setIndex(index - 1);
  }

  // 1. TELA DE IDENTIFICAÇÃO / BOAS-VINDAS
  if (step === 'identify') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50 dark:bg-slate-950 py-12 transition-colors">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 w-full max-w-lg space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={onCancel}
              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao painel</span>
            </button>
            <div className="flex gap-1 text-xs font-black">
              <span className="text-[#E11D48]">S</span>
              <span className="text-[#2563EB]">C</span>
              <span className="text-[#7C3AED]">A</span>
              <span className="text-[#059669]">R</span>
              <span className="text-[#D97706]">F</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-wider">
              <Brain className="w-3.5 h-3.5" />
              <span>Área Comportamento · Neurociência Social</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Mapeamento SCARF
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              Baseado no consagrado modelo de <strong>David Rock (NeuroLeadership Institute)</strong>,
              o teste identifica os 5 grandes fatores sociais que regem suas motivações, decisões e
              respostas neurais sob pressão: <strong>Status, Certeza, Autonomia, Relacionamento e Justiça</strong>.
            </p>
          </div>

          <form onSubmit={handleIdentifySubmit} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                E-mail corporativo ou pessoal
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@exemplo.com"
                className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                WhatsApp / Telefone <span className="text-slate-400 font-normal lowercase">(opcional)</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(00) 00000-0000"
                className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="pt-2 flex flex-col gap-2.5">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold py-3.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 text-sm"
              >
                <span>Iniciar Avaliação SCARF</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>30 cenários situacionais</span>
              </span>
              <span>Duração ~5 a 7 min</span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 2. TELA DE PROCESSAMENTO
  if (step === 'submitting') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 transition-colors">
        <div className="text-center space-y-4 bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full mx-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Apurando Mapa SCARF...
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
            Consolidando pesos, frequências neurais e gerando seu relatório neurocomportamental completo.
          </p>
        </div>
      </div>
    );
  }

  // 3. TELA DO QUESTIONÁRIO (30 CENÁRIOS)
  const q = SCARF_QUESTIONS[index];
  const currentOptions = optionOrders[index];
  const progress = Math.round((index / total) * 100);

  return (
    <div className="min-h-screen px-4 py-8 sm:py-12 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Barra de Progresso Superior */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
          <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span>Cenário {index + 1} de {total}</span>
            </span>
            <span className="text-blue-600 dark:text-blue-400">{progress}% concluído</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(progress, 3)}%` }}
            />
          </div>
        </div>

        {/* Pergunta / Situação */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-3 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 text-xs font-black uppercase tracking-wider">
            Cenário #{index + 1}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed pt-2">
            {q.text}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Escolha a alternativa que mais espontaneamente reflete sua reação habitual:
          </p>
        </div>

        {/* Opções de Escolha */}
        <div className="grid gap-3">
          {currentOptions.map((opt, i) => (
            <button
              key={i}
              onClick={() => choose(opt.domain)}
              className="group bg-white dark:bg-slate-900 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 shadow-xs hover:shadow-md p-4 sm:p-5 text-left transition-all cursor-pointer flex items-center justify-between gap-4"
            >
              <span className="text-sm sm:text-base text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-300 font-semibold leading-relaxed">
                {opt.text}
              </span>
              <span className="w-7 h-7 rounded-full border border-slate-300 dark:border-slate-700 group-hover:border-blue-500 group-hover:bg-blue-500 group-hover:text-white flex items-center justify-center shrink-0 text-xs font-bold transition-all text-slate-400">
                {i + 1}
              </span>
            </button>
          ))}
        </div>

        {/* Controles de Navegação */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={goBack}
            disabled={index === 0}
            className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar anterior</span>
          </button>
          {error && <p className="text-rose-500 text-xs font-semibold">{error}</p>}
          <button
            onClick={onCancel}
            className="text-xs font-medium text-slate-400 hover:text-rose-500 cursor-pointer transition-colors"
          >
            Sair do teste
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScarfTestComponent;
