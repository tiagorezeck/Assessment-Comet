import React, { FC, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Progress } from '../../../components/ui/progress';
import { CheckCircle2, Loader2, ArrowLeft, Sparkles, Sun, Moon } from 'lucide-react';
import { Temperament, Scores, ClienteData } from './types';

type QuestionOption = { text: string; temperament: Temperament }
type Question = QuestionOption[]

const questions: Question[] = [
  // --- FORÇAS ---
  [
    { text: "Animado", temperament: "sanguineo" },
    { text: "Aventureiro", temperament: "colerico" },
    { text: "Analítico", temperament: "melancolico" },
    { text: "Adaptável", temperament: "fleumatico" },
  ],
  [
    { text: "Brincalhão", temperament: "sanguineo" },
    { text: "Persuasivo", temperament: "colerico" },
    { text: "Persistente", temperament: "melancolico" },
    { text: "Sereno", temperament: "fleumatico" },
  ],
  [
    { text: "Sociável", temperament: "sanguineo" },
    { text: "Energético", temperament: "colerico" },
    { text: "Abnegado", temperament: "melancolico" },
    { text: "Submisso", temperament: "fleumatico" },
  ],
  [
    { text: "Convincente", temperament: "sanguineo" },
    { text: "Competitivo", temperament: "colerico" },
    { text: "Atencioso", temperament: "melancolico" },
    { text: "Controlado", temperament: "fleumatico" },
  ],
  [
    { text: "Tranquilo", temperament: "sanguineo" },
    { text: "Habilidoso", temperament: "colerico" },
    { text: "Respeitoso", temperament: "melancolico" },
    { text: "Reservado", temperament: "fleumatico" },
  ],
  [
    { text: "Espirituoso", temperament: "sanguineo" },
    { text: "Autossuficiente", temperament: "colerico" },
    { text: "Sensível", temperament: "melancolico" },
    { text: "Satisfeito", temperament: "fleumatico" },
  ],
  [
    { text: "Estimulador", temperament: "sanguineo" },
    { text: "Positivo", temperament: "colerico" },
    { text: "Planejador", temperament: "melancolico" },
    { text: "Paciente", temperament: "fleumatico" },
  ],
  [
    { text: "Espontâneo", temperament: "sanguineo" },
    { text: "Seguro", temperament: "colerico" },
    { text: "Organizado", temperament: "melancolico" },
    { text: "Tímido", temperament: "fleumatico" },
  ],
  [
    { text: "Otimista", temperament: "sanguineo" },
    { text: "Franco", temperament: "colerico" },
    { text: "Ordeiro", temperament: "melancolico" },
    { text: "Serviçal", temperament: "fleumatico" },
  ],
  [
    { text: "Engraçado", temperament: "sanguineo" },
    { text: "Vigoroso", temperament: "colerico" },
    { text: "Fiel", temperament: "melancolico" },
    { text: "Amigável", temperament: "fleumatico" },
  ],
  [
    { text: "Encantador", temperament: "sanguineo" },
    { text: "Audacioso", temperament: "colerico" },
    { text: "Minucioso", temperament: "melancolico" },
    { text: "Diplomático", temperament: "fleumatico" },
  ],
  [
    { text: "Alegre", temperament: "sanguineo" },
    { text: "Confiante", temperament: "colerico" },
    { text: "Culto", temperament: "melancolico" },
    { text: "Consistente", temperament: "fleumatico" },
  ],
  [
    { text: "Inspirado", temperament: "sanguineo" },
    { text: "Independente", temperament: "colerico" },
    { text: "Idealista", temperament: "melancolico" },
    { text: "Inofensivo", temperament: "fleumatico" },
  ],
  [
    { text: "Demonstrativo", temperament: "sanguineo" },
    { text: "Decidido", temperament: "colerico" },
    { text: "Profundo", temperament: "melancolico" },
    { text: "Irônico", temperament: "fleumatico" },
  ],
  [
    { text: "Desembaraçado", temperament: "sanguineo" },
    { text: "Ativo", temperament: "colerico" },
    { text: "Musical", temperament: "melancolico" },
    { text: "Mediador", temperament: "fleumatico" },
  ],
  [
    { text: "Conversador", temperament: "sanguineo" },
    { text: "Tenaz", temperament: "colerico" },
    { text: "Pensativo", temperament: "melancolico" },
    { text: "Tolerante", temperament: "fleumatico" },
  ],
  [
    { text: "Vivo", temperament: "sanguineo" },
    { text: "Líder", temperament: "colerico" },
    { text: "Leal", temperament: "melancolico" },
    { text: "Ouvinte", temperament: "fleumatico" },
  ],
  [
    { text: "Atraente", temperament: "sanguineo" },
    { text: "Chefe", temperament: "colerico" },
    { text: "Detalhista", temperament: "melancolico" },
    { text: "Contente", temperament: "fleumatico" },
  ],
  [
    { text: "Popular", temperament: "sanguineo" },
    { text: "Produtivo", temperament: "colerico" },
    { text: "Perfeccionista", temperament: "melancolico" },
    { text: "Agradável", temperament: "fleumatico" },
  ],
  [
    { text: "Vivaz", temperament: "sanguineo" },
    { text: "Valente", temperament: "colerico" },
    { text: "Comportado", temperament: "melancolico" },
    { text: "Equilibrado", temperament: "fleumatico" },
  ],
  // --- FRAQUEZAS ---
  [
    { text: "Metido", temperament: "sanguineo" },
    { text: "Mandão", temperament: "colerico" },
    { text: "Acanhado", temperament: "melancolico" },
    { text: "Vazio", temperament: "fleumatico" },
  ],
  [
    { text: "Indisciplinado", temperament: "sanguineo" },
    { text: "Insensível", temperament: "colerico" },
    { text: "Rancoroso", temperament: "melancolico" },
    { text: "Desinteressado", temperament: "fleumatico" },
  ],
  [
    { text: "Repetitivo", temperament: "sanguineo" },
    { text: "Inflexível", temperament: "colerico" },
    { text: "Ressentido", temperament: "melancolico" },
    { text: "Relutante", temperament: "fleumatico" },
  ],
  [
    { text: "Esquecido", temperament: "sanguineo" },
    { text: "Franco", temperament: "colerico" },
    { text: "Complicado", temperament: "melancolico" },
    { text: "Medroso", temperament: "fleumatico" },
  ],
  [
    { text: "Inoportuno", temperament: "sanguineo" },
    { text: "Impaciente", temperament: "colerico" },
    { text: "Inseguro", temperament: "melancolico" },
    { text: "Indeciso", temperament: "fleumatico" },
  ],
  [
    { text: "Imprevisível", temperament: "sanguineo" },
    { text: "Frio", temperament: "colerico" },
    { text: "Impopular", temperament: "melancolico" },
    { text: "Desligado", temperament: "fleumatico" },
  ],
  [
    { text: "Casual", temperament: "sanguineo" },
    { text: "Teimoso", temperament: "colerico" },
    { text: "Insatisfeito", temperament: "melancolico" },
    { text: "Hesitante", temperament: "fleumatico" },
  ],
  [
    { text: "Permissivo", temperament: "sanguineo" },
    { text: "Orgulhoso", temperament: "colerico" },
    { text: "Pessimista", temperament: "melancolico" },
    { text: "Simples", temperament: "fleumatico" },
  ],
  [
    { text: "Esquentado", temperament: "sanguineo" },
    { text: "Combativo", temperament: "colerico" },
    { text: "Alienado", temperament: "melancolico" },
    { text: "Incerto", temperament: "fleumatico" },
  ],
  [
    { text: "Ingênuo", temperament: "sanguineo" },
    { text: "Corajoso", temperament: "colerico" },
    { text: "Negativo", temperament: "melancolico" },
    { text: "Indiferente", temperament: "fleumatico" },
  ],
  [
    { text: "Egoísta", temperament: "sanguineo" },
    { text: "Workaholic", temperament: "colerico" },
    { text: "Retraído", temperament: "melancolico" },
    { text: "Preocupado", temperament: "fleumatico" },
  ],
  [
    { text: "Tagarela", temperament: "sanguineo" },
    { text: "Indelicado", temperament: "colerico" },
    { text: "Sensível demais", temperament: "melancolico" },
    { text: "Tímido", temperament: "fleumatico" },
  ],
  [
    { text: "Desorganizado", temperament: "sanguineo" },
    { text: "Imperioso", temperament: "colerico" },
    { text: "Deprimido", temperament: "melancolico" },
    { text: "Confuso", temperament: "fleumatico" },
  ],
  [
    { text: "Inconstante", temperament: "sanguineo" },
    { text: "Birrento", temperament: "colerico" },
    { text: "Introvertido", temperament: "melancolico" },
    { text: "Ansioso", temperament: "fleumatico" },
  ],
  [
    { text: "Desordenado", temperament: "sanguineo" },
    { text: "Intolerante", temperament: "colerico" },
    { text: "Triste", temperament: "melancolico" },
    { text: "Resmungão", temperament: "fleumatico" },
  ],
  [
    { text: "Convencido", temperament: "sanguineo" },
    { text: "Manipulador", temperament: "colerico" },
    { text: "Cético", temperament: "melancolico" },
    { text: "Lento", temperament: "fleumatico" },
  ],
  [
    { text: "Barulhento", temperament: "sanguineo" },
    { text: "Obstinado", temperament: "colerico" },
    { text: "Desconfiado", temperament: "melancolico" },
    { text: "Preguiçoso", temperament: "fleumatico" },
  ],
  [
    { text: "Distraído", temperament: "sanguineo" },
    { text: "Tirânico", temperament: "colerico" },
    { text: "Vingativo", temperament: "melancolico" },
    { text: "Vagaroso", temperament: "fleumatico" },
  ],
  [
    { text: "Agitado", temperament: "sanguineo" },
    { text: "Imprudente", temperament: "colerico" },
    { text: "Crítico", temperament: "melancolico" },
    { text: "Relutante", temperament: "fleumatico" },
  ],
  [
    { text: "Instável", temperament: "sanguineo" },
    { text: "Astuto", temperament: "colerico" },
    { text: "Solitário", temperament: "melancolico" },
    { text: "Acomodado", temperament: "fleumatico" },
  ],
]


const label: Record<Temperament, string> = {
  sanguineo: "Sanguíneo",
  colerico: "Colérico",
  melancolico: "Melancólico",
  fleumatico: "Fleumático",
}

export interface TesteDeTemperamentoPageProps {
  cliente: ClienteData;
  onFinish: (scores: Scores) => void;
  onBack?: () => void;
  branding?: {
    brandName: string;
    logoUrl: string | null;
    logoBackground: 'dark' | 'light';
    heroTitle: string;
    heroDescription: string;
  } | null;
}

const TesteDeTemperamentoPage: FC<TesteDeTemperamentoPageProps> = ({
  cliente,
  onFinish,
  onBack,
  branding = null,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Temperament>>({});
  const [finalScores, setFinalScores] = useState<Scores | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sincronização com o tema global (claro / escuro)
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true;
  });

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('disc_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('disc_theme', 'light');
      }
    }
  };

  // Embaralha tanto a ordem das perguntas quanto as alternativas dentro de cada pergunta
  const randomizedQuestions = useMemo(() => {
    const shuffle = <T,>(arr: readonly T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    return shuffle(questions).map((q) => shuffle(q));
  }, []);

  const brandName = String(branding?.brandName ?? '').trim() || 'Assessment COMET';
  const heroTitle = String(branding?.heroTitle ?? '').trim() || 'Teste de Temperamentos';
  const heroDescription =
    String(branding?.heroDescription ?? '').trim() ||
    'Responda cada questão com a opção que mais combina com você.';
  const logoUrl = String(branding?.logoUrl ?? '').trim() || '/logo.png';
  const logoBackground = branding?.logoBackground === 'light' ? 'light' : 'dark';

  const progress = useMemo(() => {
    return Math.round(((currentQuestionIndex + 1) / randomizedQuestions.length) * 100);
  }, [currentQuestionIndex, randomizedQuestions.length]);

  const handleAnswerSelect = (t: Temperament) => {
    if (isTransitioning || isSaving) return;
    setIsTransitioning(true);

    const newAnswers = { ...answers, [currentQuestionIndex]: t };
    setAnswers(newAnswers);

    setTimeout(() => {
      if (currentQuestionIndex < randomizedQuestions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setIsTransitioning(false);
      } else {
        calculateAndSubmit(newAnswers);
      }
    }, 220);
  };

  const calculateAndSubmit = (finalAnswers: Record<number, Temperament>) => {
    setError(null);
    setIsSaving(true);

    const scores: Scores = { sanguineo: 0, colerico: 0, melancolico: 0, fleumatico: 0 };
    Object.values(finalAnswers).forEach((t) => {
      if (t) scores[t]++;
    });

    setFinalScores(scores);
    setTimeout(() => {
      setIsSaving(false);
      onFinish(scores);
    }, 600);
  };

  const q = randomizedQuestions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-4 flex items-center justify-center transition-colors">
      <div className="w-full max-w-4xl space-y-4">
        {/* Header */}
        <Card className="bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-4">
            {logoUrl && (
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <div className="absolute inset-0 rounded-2xl bg-cyan-400/10 blur-xl" />
                  <div className="relative bg-slate-950 dark:bg-slate-900 border border-slate-800 px-5 py-2.5 rounded-2xl shadow-md flex items-center justify-center">
                    <img
                      src={logoUrl}
                      alt={brandName}
                      className="h-10 sm:h-12 w-auto object-contain"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-cyan-700 dark:text-cyan-400 text-xl sm:text-2xl flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
                  {heroTitle}
                </CardTitle>
                <p className="text-sm text-cyan-600 dark:text-cyan-300 mt-1">{brandName}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{heroDescription}</p>
                <p className="text-slate-700 dark:text-slate-300 mt-1">
                  {cliente.nome} {cliente.telefone ? `• ${cliente.telefone}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Botão de Tema Claro / Escuro */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-white text-xs font-semibold transition cursor-pointer"
                  title={isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
                >
                  {isDark ? (
                    <>
                      <Sun className="w-4 h-4 text-amber-500" />
                      <span>Claro</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-indigo-600" />
                      <span>Escuro</span>
                    </>
                  )}
                </button>

                {onBack && (
                  <Button
                    variant="outline"
                    className="bg-transparent border-slate-300 dark:border-white/20 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 hover:cursor-pointer flex-1 sm:flex-none"
                    onClick={onBack}
                    disabled={isSaving}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-4">
              <Progress className="h-3 bg-slate-200 dark:bg-cyan-800/40 border-slate-300 dark:border-cyan-500/40" value={progress} />
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Questão <b className="text-slate-900 dark:text-white">{currentQuestionIndex + 1}</b> de{" "}
                  <b className="text-slate-900 dark:text-white">{randomizedQuestions.length}</b>
                </span>
                <span className="text-slate-900 dark:text-white">{progress}%</span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Pergunta */}
        <Card className="bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 backdrop-blur-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg sm:text-2xl font-semibold text-slate-900 dark:text-white">Qual destas palavras melhor descreve você</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Escolha apenas uma opção para avançar automaticamente.</p>
              </div>
              <Badge className="bg-cyan-100 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-400/20">
                {currentQuestionIndex + 1}/{randomizedQuestions.length}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.map((opt) => (
                <button
                  key={opt.text}
                  onClick={() => handleAnswerSelect(opt.temperament)}
                  disabled={isTransitioning || isSaving}
                  className={[
                    "text-left text-slate-800 dark:text-cyan-50 hover:cursor-pointer rounded-2xl border px-4 py-4 transition",
                    "disabled:opacity-50 disabled:cursor-not-allowed border-slate-300 dark:border-cyan-400 bg-slate-50 dark:bg-cyan-500/10 hover:bg-slate-100 dark:hover:bg-cyan-500/30 hover:scale-[1.03]",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-center">
                    <div className="font-semibold text-base">{opt.text}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* estado salvando/erro */}
            <div className="mt-6">
              {isSaving && (
                <div className="flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-200">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Calculando e salvando resultado...
                </div>
              )}
              {error && (
                <div className="mt-3 rounded-xl border border-red-300 dark:border-red-400/20 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-200">
                  {error}
                </div>
              )}
            </div>

            {/* scores (apenas quando finalizar) */}
            {finalScores && (
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(Object.keys(finalScores) as Temperament[]).map((t) => (
                  <div key={t} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-900/40 p-4 text-center">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{label[t]}</div>
                    <div className="text-3xl font-bold mt-1 text-slate-900 dark:text-white">{finalScores[t]}</div>
                  </div>
                ))}
              </div>
            )}

            {finalScores && !isSaving && !error && (
              <div className="mt-5 flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-300 text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Resultado salvo com sucesso. Abrindo relatório oficial...
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TesteDeTemperamentoPage;
