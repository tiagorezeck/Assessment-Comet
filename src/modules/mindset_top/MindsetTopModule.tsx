import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Brain, Sparkles, RefreshCw, MessageSquare,
  ChevronRight, ChevronLeft, CheckCircle2, AlertTriangle, Lightbulb,
  BookOpen, Send, X, ArrowRight, ShieldCheck, Users, Target, Zap,
  Compass, Sun, Moon
} from 'lucide-react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { INTEGRATED_QUESTIONS } from './data/questionnaires';
import {
  calculateAssessmentResults,
  AssessmentResult,
  DimensionScore,
  CANONICAL_10_DIMENSIONS
} from './utils/scoring';

export interface MindsetTopModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'landing' | 'assessment' | 'report';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const MindsetTopModule: React.FC<MindsetTopModuleProps> = ({
  currentUser,
  initialViewMode = 'landing',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const resolvedResult: AssessmentResult | null =
    initialResult?.result ? initialResult.result : initialResult?.dimensions ? initialResult : null;

  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('comet_theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('comet_theme', 'dark');
      setTheme('dark');
    }
    window.dispatchEvent(new Event('themechange'));
  };

  const isDark = theme === 'dark';

  const [view, setView] = useState<'landing' | 'assessment' | 'report'>(
    resolvedResult ? 'report' : initialViewMode
  );
  const [userName, setUserName] = useState(currentUser?.name || 'Participante');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(resolvedResult);

  // AI Coach state
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    {
      role: 'model',
      text: 'Olá! Sou o seu Coach de IA do COMET. Analisei seus resultados nas 10 dimensões do diagnóstico e o dossiê de liderança. Como posso apoiar o seu plano de desenvolvimento ou a orientação da sua equipe hoje?',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  const handleStartAssessment = () => {
    setView('assessment');
    setCurrentQuestionIndex(0);
  };

  const handleSelectAnswer = (questionId: string, score: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: score }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < INTEGRATED_QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      const calculated = calculateAssessmentResults(answers);
      setResult(calculated);
      setView('report');
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch (e) {}

      // Salva o registro integrado no COMET
      const rec: CompletedTestRecord = {
        id: `rec_mindsettop_${Date.now()}`,
        testType: 'mindset_top',
        testTitle: 'Mindset de Crescimento Dweck & COMET (10 Dimensões)',
        participantId: currentUser?.id,
        participantName: currentUser?.name || userName || 'Participante',
        participantEmail: currentUser?.email || '',
        companyId: currentUser?.companyId,
        companyName: currentUser?.companyName,
        department: currentUser?.profissao || 'Geral',
        completedAt: new Date().toISOString(),
        scores: {
          D: Math.round(calculated.dimensions.find((d) => d.dimensionKey === 'resposta_desafios')?.percentage || 75),
          I: Math.round(calculated.dimensions.find((d) => d.dimensionKey === 'abertura_mudanca')?.percentage || 75),
          S: Math.round(calculated.dimensions.find((d) => d.dimensionKey === 'potencial_alunos')?.percentage || 75),
          C: Math.round(calculated.growthIndex || 75),
        },
        primaryStyle: 'D',
        blendKey: calculated.classification,
        mindsetTopResult: calculated,
      };

      saveCompletedTest(rec);
      if (onCompleted) {
        onCompleted(rec);
      }
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleQuickDemoFill = (preset: 'high' | 'mixed') => {
    if (preset === 'mixed') {
      const mixedDimensions: DimensionScore[] = [
        { dimensionKey: 'crenca_pessoal', dimensionName: 'Crença na Capacidade Pessoal', shortName: 'Crença Pessoal', average: 3.0, percentage: 50, questionCount: 4 },
        { dimensionKey: 'resposta_fracasso', dimensionName: 'Resposta ao Fracasso', shortName: 'Fracasso', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'resposta_desafios', dimensionName: 'Resposta aos Desafios', shortName: 'Desafios', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'atitude_esforco', dimensionName: 'Atitude em Relação ao Esforço', shortName: 'Esforço', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'abertura_feedback', dimensionName: 'Abertura a Feedback e Críticas', shortName: 'Feedback', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'sucesso_colegas', dimensionName: 'Reação ao Sucesso de Colegas', shortName: 'Sucesso Colegas', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'abertura_mudanca', dimensionName: 'Abertura à Mudança e Inovação', shortName: 'Mudança', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'potencial_alunos', dimensionName: 'Visão sobre o Potencial das Pessoas', shortName: 'Potencial Pessoas', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'adocao_ferramentas', dimensionName: 'Adoção de Novas Ferramentas', shortName: 'Ferramentas', average: 4.5, percentage: 88, questionCount: 4 },
        { dimensionKey: 'aprendizado_continuo', dimensionName: 'Busca por Aprendizado Contínuo', shortName: 'Aprendizado', average: 4.5, percentage: 88, questionCount: 4 },
      ];

      const baseCalc = calculateAssessmentResults({});
      const calculatedResult: AssessmentResult = {
        ...baseCalc,
        overallAverage: 4.35,
        growthIndex: 84,
        plantStage: 5,
        classification: 'Mindset de Crescimento Altamente Consistente',
        classificationSubtitle:
          'Você consistentemente enxerga suas capacidades como maleáveis e em expansão. Desafios, falhas e feedbacks são absorvidos como degraus para o aprendizado, e não como ameaças.',
        dimensions: mixedDimensions,
        strongestDimension: mixedDimensions[1],
        developmentArea: mixedDimensions[0],
      };
      setResult(calculatedResult);
    } else {
      const highDimensions: DimensionScore[] = [
        { dimensionKey: 'crenca_pessoal', dimensionName: 'Crença na Capacidade Pessoal', shortName: 'Crença Pessoal', average: 4.8, percentage: 95, questionCount: 4 },
        { dimensionKey: 'resposta_fracasso', dimensionName: 'Resposta ao Fracasso', shortName: 'Fracasso', average: 4.9, percentage: 98, questionCount: 4 },
        { dimensionKey: 'resposta_desafios', dimensionName: 'Resposta aos Desafios', shortName: 'Desafios', average: 4.7, percentage: 92, questionCount: 4 },
        { dimensionKey: 'atitude_esforco', dimensionName: 'Atitude em Relação ao Esforço', shortName: 'Esforço', average: 4.85, percentage: 96, questionCount: 4 },
        { dimensionKey: 'abertura_feedback', dimensionName: 'Abertura a Feedback e Críticas', shortName: 'Feedback', average: 4.6, percentage: 90, questionCount: 4 },
        { dimensionKey: 'sucesso_colegas', dimensionName: 'Reação ao Sucesso de Colegas', shortName: 'Sucesso Colegas', average: 4.75, percentage: 94, questionCount: 4 },
        { dimensionKey: 'abertura_mudanca', dimensionName: 'Abertura à Mudança e Inovação', shortName: 'Mudança', average: 4.8, percentage: 95, questionCount: 4 },
        { dimensionKey: 'potencial_alunos', dimensionName: 'Visão sobre o Potencial das Pessoas', shortName: 'Potencial Pessoas', average: 4.9, percentage: 98, questionCount: 4 },
        { dimensionKey: 'adocao_ferramentas', dimensionName: 'Adoção de Novas Ferramentas', shortName: 'Ferramentas', average: 4.7, percentage: 92, questionCount: 4 },
        { dimensionKey: 'aprendizado_continuo', dimensionName: 'Busca por Aprendizado Contínuo', shortName: 'Aprendizado', average: 4.95, percentage: 99, questionCount: 4 },
      ];

      const baseCalc = calculateAssessmentResults({});
      const calculatedResult: AssessmentResult = {
        ...baseCalc,
        overallAverage: 4.78,
        growthIndex: 95,
        plantStage: 5,
        classification: 'Growth Mindset Muito Forte (Excepcional)',
        classificationSubtitle:
          'Liderança inspiradora com mentalidade de crescimento extraordinária. Alta capacidade de desbloquear potenciais e navegar por cenários de incerteza extrema.',
        dimensions: highDimensions,
        strongestDimension: highDimensions[9],
        developmentArea: highDimensions[4],
      };
      setResult(calculatedResult);
    }

    setView('report');
    try {
      confetti({ particleCount: 90, spread: 70 });
    } catch (e) {}
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isCoachLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setIsCoachLoading(true);

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `Excelente ponto sobre "${userMsg}". Analisando seus resultados nas 10 dimensões do COMET, recomendo focar na expansão prática através do micro-hábito semanal e reforço positivo do processo.`,
        },
      ]);
      setIsCoachLoading(false);
    }, 800);
  };

  // SVG Radar Decagonal (10 Eixos Matemáticos)
  const renderRadarChart = (dimensions: DimensionScore[]) => {
    const width = 380;
    const height = 340;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = 110;
    const total = 10;

    const orderedDims = CANONICAL_10_DIMENSIONS.map((c) => {
      const found = dimensions.find((d) => d.dimensionKey === c.key);
      return (
        found || {
          dimensionKey: c.key,
          dimensionName: c.name,
          shortName: c.shortName,
          average: 4.0,
          percentage: 75,
          questionCount: 4,
        }
      );
    });

    const scorePoints = orderedDims.map((dim, i) => {
      const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
      const ratio = Math.max(0.2, dim.average / 5);
      const r = maxRadius * ratio;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      return { x, y, dim };
    });

    const polygonPointsString = scorePoints.map((p) => `${p.x},${p.y}`).join(' ');

    return (
      <div className="flex flex-col items-center justify-center w-full">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[380px] h-auto overflow-visible">
          {[0.2, 0.4, 0.6, 0.8, 1.0].map((level, idx) => {
            const levelPoints = Array.from({ length: total })
              .map((_, i) => {
                const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
                const r = maxRadius * level;
                const x = centerX + r * Math.cos(angle);
                const y = centerY + r * Math.sin(angle);
                return `${x},${y}`;
              })
              .join(' ');

            return (
              <polygon
                key={idx}
                points={levelPoints}
                fill="none"
                stroke={isDark ? '#173e2d' : '#e2e8f0'}
                strokeWidth={isDark ? '1' : '1.2'}
                opacity={isDark ? 0.8 : 1}
              />
            );
          })}

          {Array.from({ length: total }).map((_, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const x = centerX + maxRadius * Math.cos(angle);
            const y = centerY + maxRadius * Math.sin(angle);
            return (
              <line
                key={i}
                x1={centerX}
                y1={centerY}
                x2={x}
                y2={y}
                stroke={isDark ? '#173e2d' : '#cbd5e1'}
                strokeWidth="1"
                opacity={isDark ? 0.9 : 0.8}
              />
            );
          })}

          <polygon
            points={polygonPointsString}
            fill={isDark ? 'rgba(16, 185, 129, 0.22)' : 'rgba(16, 185, 129, 0.18)'}
            stroke={isDark ? '#10b981' : '#059669'}
            strokeWidth="2.4"
          />

          {scorePoints.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="4"
              fill={isDark ? '#34d399' : '#059669'}
              stroke={isDark ? '#091712' : '#ffffff'}
              strokeWidth="1.5"
            />
          ))}

          {orderedDims.map((dim, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const labelDistance = maxRadius + 20;
            const x = centerX + labelDistance * Math.cos(angle);
            const y = centerY + labelDistance * Math.sin(angle);

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (Math.cos(angle) > 0.25) textAnchor = 'start';
            else if (Math.cos(angle) < -0.25) textAnchor = 'end';

            let baseline: 'hanging' | 'middle' | 'auto' = 'middle';
            if (Math.sin(angle) > 0.45) baseline = 'hanging';
            else if (Math.sin(angle) < -0.45) baseline = 'auto';

            return (
              <text
                key={i}
                x={x}
                y={y}
                fill={isDark ? '#86efac' : '#065f46'}
                fontSize="10.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                textAnchor={textAnchor}
                dominantBaseline={baseline}
                className="opacity-95"
              >
                {dim.shortName} ({dim.average.toFixed(1)})
              </text>
            );
          })}
        </svg>
      </div>
    );
  };

  const currentQ = INTEGRATED_QUESTIONS[currentQuestionIndex];

  return (
    <div
      className={`min-h-full transition-colors duration-200 flex flex-col ${
        isDark
          ? 'bg-[#091712] text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200'
          : 'bg-[#f8faf9] text-slate-800 selection:bg-emerald-500/20 selection:text-emerald-800'
      }`}
    >
      {/* Header */}
      <header
        className={`flex items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-12 py-4 border-b sticky top-0 z-40 backdrop-blur-md transition-colors ${
          isDark ? 'border-emerald-950/60 bg-[#0d221a]/85' : 'border-slate-200/90 bg-white/90 shadow-xs'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-md shrink-0">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span
            className={`text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap shrink-0 ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            COMET{' '}
            <span
              className={`font-sans text-xs uppercase tracking-widest px-2 py-0.5 rounded border ml-1.5 ${
                isDark
                  ? 'text-emerald-400 bg-emerald-950/80 border-emerald-800/40'
                  : 'text-emerald-800 bg-emerald-50 border-emerald-200'
              }`}
            >
              10 Dimensões
            </span>
          </span>
        </div>

        <nav
          className={`hidden md:flex items-center gap-6 text-sm font-medium ${
            isDark ? 'text-emerald-200/80' : 'text-slate-600'
          }`}
        >
          <button
            onClick={() => setView('landing')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              isDark ? 'hover:text-white' : 'hover:text-emerald-800 font-semibold'
            }`}
          >
            Início
          </button>
          <button
            onClick={() => {
              if (result) setView('report');
              else handleStartAssessment();
            }}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              isDark ? 'hover:text-white' : 'hover:text-emerald-800 font-semibold'
            }`}
          >
            Relatório Completo
          </button>
          <span
            className={`font-mono text-xs px-2.5 py-1 rounded-full border ${
              isDark
                ? 'text-emerald-400 border-emerald-900 bg-emerald-950/40'
                : 'text-emerald-800 border-emerald-200 bg-emerald-50/70'
            }`}
          >
            40 Itens Canônicos
          </span>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={toggleTheme}
            aria-label={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            title={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-semibold ${
              isDark
                ? 'bg-[#112c22] border-emerald-800/50 text-amber-300 hover:bg-[#16382b]'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs'
            }`}
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-300" />
                <span className="hidden sm:inline text-amber-200">Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-emerald-700" />
                <span className="hidden sm:inline text-slate-700">Escuro</span>
              </>
            )}
          </button>

          {view !== 'landing' && (
            <button
              onClick={() => setView('landing')}
              className={`px-3 py-2 text-xs font-semibold border rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                isDark
                  ? 'text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border-emerald-800/50'
                  : 'text-slate-700 bg-white hover:bg-slate-50 border-slate-300 shadow-xs'
              }`}
            >
              Reiniciar
            </button>
          )}

          {result && (
            <button
              onClick={() => setIsCoachOpen(true)}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl shadow-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                isDark
                  ? 'text-slate-950 bg-emerald-400 hover:bg-emerald-300'
                  : 'text-white bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Coach IA
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer shadow-xs whitespace-nowrap"
            >
              Voltar ao COMET
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8">
        {view === 'landing' && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 max-w-5xl mx-auto w-full text-center">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium mb-6 ${
                isDark
                  ? 'bg-emerald-950/80 border-emerald-800/50 text-emerald-300'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-xs'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              Sistema Integral de Avaliação — 10 Dimensões Canônicas & 40 Questões Mistas
            </div>

            <h1
              className={`text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6 max-w-3xl leading-tight ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Avaliação de Mindset COMET: O Raio-X Definitivo do Desenvolvimento
            </h1>

            <p
              className={`text-base sm:text-lg max-w-2xl mb-8 leading-relaxed font-sans ${
                isDark ? 'text-emerald-100/70' : 'text-slate-600'
              }`}
            >
              O COMET avalia com profundidade científica{' '}
              <strong className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>
                todas as 10 dimensões originais de Carol Dweck
              </strong>{' '}
              através de radar decagonal, diagnóstico executivo, dossiê para liderança e trilha prática de autoconhecimento.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 w-full max-w-xl">
              <button
                onClick={handleStartAssessment}
                className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-3 text-sm sm:text-base cursor-pointer"
              >
                <span>Iniciar Avaliação (40 Questões)</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => handleQuickDemoFill('mixed')}
                className={`w-full sm:w-auto px-5 py-4 border text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#112c22] hover:bg-[#16382b] border-emerald-800/40 text-emerald-200'
                    : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                }`}
              >
                ⚡ Demo Rápida (84% Growth)
              </button>
            </div>
          </div>
        )}

        {view === 'assessment' && currentQ && (
          <div className="flex-1 flex flex-col justify-center max-w-3xl mx-auto w-full py-6">
            <div className="mb-6 flex items-center justify-between text-xs font-semibold">
              <span className={isDark ? 'text-emerald-300' : 'text-emerald-800'}>
                Questão {currentQuestionIndex + 1} de {INTEGRATED_QUESTIONS.length}
              </span>
              <span className={isDark ? 'text-emerald-400/80' : 'text-emerald-600'}>
                Dimensão: {currentQ.dimension}
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-emerald-950 overflow-hidden mb-8">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{
                  width: `${((currentQuestionIndex + 1) / INTEGRATED_QUESTIONS.length) * 100}%`,
                }}
              />
            </div>

            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-lg mb-8 ${
                isDark ? 'bg-[#0d221a] border-emerald-900/60' : 'bg-white border-slate-200'
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold mb-6 leading-relaxed ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {currentQ.text}
              </h2>

              <div className="space-y-3">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = answers[currentQ.id] === opt.growthScore;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectAnswer(currentQ.id, opt.growthScore)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs sm:text-sm font-medium ${
                        isSelected
                          ? isDark
                            ? 'bg-emerald-900/60 border-emerald-500 text-white shadow-md'
                            : 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                          : isDark
                          ? 'bg-[#112c22]/60 border-emerald-950 hover:border-emerald-800/80 text-emerald-100/90'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-slate-400/50'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                onClick={handlePrev}
                disabled={currentQuestionIndex === 0}
                className={`px-5 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                  isDark
                    ? 'border-emerald-800 text-emerald-200 hover:bg-emerald-950'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>

              <button
                onClick={handleNext}
                disabled={answers[currentQ.id] === undefined}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
              >
                <span>
                  {currentQuestionIndex === INTEGRATED_QUESTIONS.length - 1
                    ? 'Finalizar Avaliação'
                    : 'Próxima'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {view === 'report' && result && (
          <div className="max-w-6xl mx-auto w-full space-y-8 py-4">
            {/* Header Result Hero */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 ${
                isDark ? 'bg-[#0d221a] border-emerald-900/70' : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-3 text-center md:text-left max-w-xl">
                <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  Índice de Crescimento COMET
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{result.classification}</h1>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {result.classificationSubtitle}
                </p>
              </div>

              <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-emerald-950/40 border border-emerald-800/40 shrink-0 text-center min-w-[200px]">
                <span className="text-4xl sm:text-5xl font-extrabold text-emerald-400">
                  {result.growthIndex}%
                </span>
                <span className="text-xs font-medium text-emerald-200 mt-1">Média: {result.overallAverage} / 5.0</span>
              </div>
            </div>

            {/* Radar Decagonal & 10 Dimensões Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Radar Chart Decagonal */}
              <div
                className={`lg:col-span-5 p-6 rounded-3xl border shadow-lg flex flex-col items-center justify-center ${
                  isDark ? 'bg-[#0d221a] border-emerald-900/60' : 'bg-white border-slate-200'
                }`}
              >
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 mb-4">
                  Radar das 10 Dimensões Canônicas
                </h3>
                {renderRadarChart(result.dimensions)}
              </div>

              {/* Grid das 10 Dimensões */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.dimensions.map((dim) => (
                  <div
                    key={dim.dimensionKey}
                    className={`p-4 rounded-2xl border flex flex-col justify-between ${
                      isDark ? 'bg-[#112c22]/80 border-emerald-950' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold">{dim.shortName}</span>
                      <span className="text-xs font-black text-emerald-400">{dim.percentage}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-emerald-950 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${dim.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dossiê para Liderança & Gestão */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-lg space-y-6 ${
                isDark ? 'bg-[#0d221a] border-emerald-900/60' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-emerald-400" />
                <h3 className="text-lg font-bold">Dossiê de Orientação para Líderes & Gestores</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-1.5">
                  <h4 className="font-bold text-emerald-300">Operação Diária</h4>
                  <p className="text-slate-300 leading-relaxed">{result.leaderGuide.dailyOperation}</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-1.5">
                  <h4 className="font-bold text-emerald-300">Estratégia de Motivação</h4>
                  <p className="text-slate-300 leading-relaxed">{result.leaderGuide.motivationStrategy}</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-1.5">
                  <h4 className="font-bold text-emerald-300">Alavancagem de Força Principal</h4>
                  <p className="text-slate-300 leading-relaxed">{result.leaderGuide.leverageStrengths}</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-1.5">
                  <h4 className="font-bold text-emerald-300">Treinamento da Área de Atenção</h4>
                  <p className="text-slate-300 leading-relaxed">{result.leaderGuide.trainWeaknesses}</p>
                </div>
              </div>
            </div>

            {/* PDI Trilha de Autoconhecimento */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-lg space-y-6 ${
                isDark ? 'bg-[#0d221a] border-emerald-900/60' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <Target className="w-6 h-6 text-emerald-400" />
                <h3 className="text-lg font-bold">Trilha Prática de Autoconhecimento & Micro-hábitos (PDI)</h3>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Micro-hábitos Semanais Recomendados
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {result.selfKnowledge.weeklyMicroHabits.map((h, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-2"
                    >
                      <span className="font-extrabold text-emerald-300 text-sm">{h.habit}</span>
                      <p className="text-emerald-400/80 font-mono text-[11px]">{h.timeInvestment}</p>
                      <p className="text-slate-300 leading-relaxed">{h.rationale}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MindsetTopModule;
