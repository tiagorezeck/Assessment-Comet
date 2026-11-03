import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { getStoredTests } from '../auth/authStore';
import { FONT, SANS } from '../../data/discData';
import {
  Users,
  GitBranch,
  Brain,
  HeartPulse,
  Compass,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Award,
  FileText,
  User,
  LogOut,
  Info,
  Layers,
  RotateCcw,
  Building2,
  ChevronRight,
  X,
  Check,
  ShieldCheck,
  Flame,
  Milestone,
  Target,
  Compass as CompassIcon,
  Sun,
  Moon,
} from 'lucide-react';
import { InstrumentModal } from './InstrumentModal';
import { MyResultsModal } from './MyResultsModal';
import { IntegratedReportModal } from './IntegratedReportModal';
import { TestEmblem, EmblemState } from './TestEmblem';
import { PhaseDetailModal } from './PhaseDetailModal';
import TemperamentModule from '../temperamentos/original/TemperamentModule';
import { ScarfModule, ScarfResultComponent } from '../scarf';
import { TKIModule } from '../tki';
import { SEIModule } from '../sei';
import { BigFiveModule } from '../bigfive';
import { YSQModule } from '../ysq';
import { ApegoModule } from '../apego';
import { TriadeModule } from '../triade';
import { MentalidadeModule } from '../mentalidade';
import { MindsetTopModule } from '../mindset_top';
import { SabotadoresModule } from '../sabotadores';

interface PersonalDashboardProps {
  currentUser: AuthUser;
  onStartDiscTest: () => void;
  onViewReport: (record: CompletedTestRecord) => void;
  invitedCompanyName?: string;
  onLogout?: () => void;
}

export interface TrackPhase {
  id: string;
  trackId: string;
  trackName: string;
  phaseNumber: string;
  stepIndex: number;
  trackDesc: string;
  badgeLabel: string;
  icon: React.ReactNode;
  accentColor: string;
  accentBg: string;
  accentGlow: string;
  testName: string;
  estimatedMinutes: number;
  testDesc: string;
  methodologyInfo: string;
  unlockRequirement?: string;
}

export const PersonalDashboard: React.FC<PersonalDashboardProps> = ({
  currentUser,
  onStartDiscTest,
  onViewReport,
  invitedCompanyName,
  onLogout,
}) => {
  const [tests, setTests] = useState<CompletedTestRecord[]>(() => getStoredTests());
  const [activeInstrumentId, setActiveInstrumentId] = useState<string | null>(null);
  const [showMyResultsModal, setShowMyResultsModal] = useState(false);
  const [showIntegratedModal, setShowIntegratedModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [activeInfoModal, setActiveInfoModal] = useState<TrackPhase | null>(null);
  const [focusedTrackId, setFocusedTrackId] = useState<string>('disc');
  const [selectedPhaseForModal, setSelectedPhaseForModal] = useState<string | null>(null);
  const [viewingTemperamentoRecord, setViewingTemperamentoRecord] = useState<CompletedTestRecord | null>(null);
  const [viewingScarfRecord, setViewingScarfRecord] = useState<CompletedTestRecord | null>(null);
  const [showScarfRunner, setShowScarfRunner] = useState(false);
  const [viewingTKIRecord, setViewingTKIRecord] = useState<CompletedTestRecord | null>(null);
  const [showTKIRunner, setShowTKIRunner] = useState(false);
  const [viewingSEIRecord, setViewingSEIRecord] = useState<CompletedTestRecord | null>(null);
  const [showSEIRunner, setShowSEIRunner] = useState(false);
  const [viewingBigFiveRecord, setViewingBigFiveRecord] = useState<CompletedTestRecord | null>(null);
  const [showBigFiveRunner, setShowBigFiveRunner] = useState(false);
  const [viewingYSQRecord, setViewingYSQRecord] = useState<CompletedTestRecord | null>(null);
  const [showYSQRunner, setShowYSQRunner] = useState(false);
  const [viewingApegoRecord, setViewingApegoRecord] = useState<CompletedTestRecord | null>(null);
  const [showApegoRunner, setShowApegoRunner] = useState(false);
  const [viewingTriadeRecord, setViewingTriadeRecord] = useState<CompletedTestRecord | null>(null);
  const [showTriadeRunner, setShowTriadeRunner] = useState(false);
  const [viewingMentalidadeRecord, setViewingMentalidadeRecord] = useState<CompletedTestRecord | null>(null);
  const [showMentalidadeRunner, setShowMentalidadeRunner] = useState(false);
  const [viewingMindsetTopRecord, setViewingMindsetTopRecord] = useState<CompletedTestRecord | null>(null);
  const [showMindsetTopRunner, setShowMindsetTopRunner] = useState(false);
  const [viewingSabotadoresRecord, setViewingSabotadoresRecord] = useState<CompletedTestRecord | null>(null);
  const [showSabotadoresRunner, setShowSabotadoresRunner] = useState(false);

  if (!currentUser) return null;

  // Filtra apenas os testes válidos deste participante
  const myTests = tests.filter(
    (t) =>
      t.participantId === currentUser.id ||
      (currentUser.email && t.participantEmail === currentUser.email) ||
      t.participantName === currentUser.name
  );

  // Mapeia o teste mais recente por tipo de instrumento
  const testsByType: Record<string, CompletedTestRecord> = {};
  myTests.forEach((t) => {
    const type = t.testType || 'disc';
    if (!testsByType[type] || new Date(t.completedAt) > new Date(testsByType[type].completedAt)) {
      testsByType[type] = t;
    }
  });

  // Configuração das 5 Trilhas da Jornada Integrada COMET
  const tracks: TrackPhase[] = [
    {
      id: 'disc',
      trackId: 'comportamento',
      trackName: 'Comportamento',
      phaseNumber: 'Fase 01',
      stepIndex: 1,
      trackDesc: 'Como você age, decide, se comunica e reage sob pressão.',
      badgeLabel: 'Perfil DISC',
      icon: <Users className="w-4 h-4" />,
      accentColor: '#F26522',
      accentBg: 'bg-[#F26522]/10 text-[#F26522] border-[#F26522]/30',
      accentGlow: 'rgba(242, 101, 34, 0.35)',
      testName: 'DISC — Perfil Comportamental',
      estimatedMinutes: 12,
      testDesc: 'Mapeia os 4 fatores universais (D, I, S, C) e a dispersão dos 12 traços essenciais.',
      methodologyInfo:
        'Fundamentado na teoria de William Moulton Marston com metodologia proprietária COMET de 12 traços integrados e matriz cromática de alta dispersão.',
    },
    {
      id: 'bigfive',
      trackId: 'origem',
      trackName: 'Origem',
      phaseNumber: 'Fase 02',
      stepIndex: 2,
      trackDesc: 'Estrutura profunda da personalidade, estabilidade emocional e padrões fundamentais.',
      badgeLabel: 'Big Five IPIP-NEO',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      accentBg: 'bg-purple-500/10 text-purple-500 border-purple-500/30',
      accentGlow: 'rgba(139, 92, 246, 0.35)',
      testName: 'Big Five — Modelo dos Cinco Grandes Fatores (IPIP-NEO-120)',
      estimatedMinutes: 15,
      testDesc: 'Avalia Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo com 30 facetas científicas.',
      methodologyInfo:
        'Fundamentado no International Personality Item Pool (IPIP-NEO-120) e no modelo dos Cinco Grandes Fatores (Big Five), padrão-ouro da psicometria científica mundial.',
    },
    {
      id: 'mapamental',
      trackId: 'mentalidade',
      trackName: 'Mentalidade',
      phaseNumber: 'Fase 03',
      stepIndex: 3,
      trackDesc: 'Mapeamento cognitivo dos 4 quadrantes cerebrais e estilos de raciocínio.',
      badgeLabel: 'Perfil Mental',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#06B6D4',
      accentBg: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/30',
      accentGlow: 'rgba(6, 182, 212, 0.35)',
      testName: 'Mapa do Perfil Mental & Dominância Cerebral',
      estimatedMinutes: 10,
      testDesc: 'Diagnostica a dominância entre Tarefa (T), Liberdade (L), Estrutura (E) e Relacionamento (R).',
      methodologyInfo:
        'Fundamentado nas teorias de dominância cerebral e quadrantes cognitivos de pensamento (Herrmann/Benziger).',
    },
    {
      id: 'qe',
      trackId: 'emocional',
      trackName: 'Emocional',
      phaseNumber: 'Fase 04',
      stepIndex: 4,
      trackDesc: 'Autorregulação, inteligência relacional, empatia e dinamismo.',
      badgeLabel: 'Equilíbrio Emocional',
      icon: <HeartPulse className="w-4 h-4" />,
      accentColor: '#F43F5E',
      accentBg: 'bg-rose-500/10 text-rose-500 border-rose-500/30',
      accentGlow: 'rgba(244, 63, 94, 0.35)',
      testName: 'Inteligência e Equilíbrio Emocional',
      estimatedMinutes: 10,
      testDesc: 'Avalia a consciência dos próprios sentimentos e a capacidade de gerir o estresse.',
      methodologyInfo:
        'Baseado no constructo de Daniel Goleman e psicometria moderna de QE: autoconsciência, gestão emocional, empatia e habilidades sociais.',
    },
    {
      id: 'temperamento',
      trackId: 'temperamento',
      trackName: 'Temperamento',
      phaseNumber: 'Fase 05',
      stepIndex: 5,
      trackDesc: 'Tendências inatas, ritmos psicofísicos e reatividade natural.',
      badgeLabel: 'Matriz Temperamental',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#10B981',
      accentBg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
      accentGlow: 'rgba(16, 185, 129, 0.35)',
      testName: 'Matriz Temperamental & Tipologias',
      estimatedMinutes: 8,
      testDesc: 'Mapeia a predisposição fisiológica e psicológica dos temperamentos clássicos.',
      methodologyInfo:
        'Integra a tipologia clássica dos quatro temperamentos (colérico, sanguíneo, fleumático, melancólico) à matriz executiva de desempenho.',
    },
  ];

  // Métricas da Jornada
  const totalTracks = tracks.length;
  const completedTracksCount = tracks.filter((tr) => !!testsByType[tr.id]).length;
  const pendingTracksCount = totalTracks - completedTracksCount;
  const progressPercent = Math.round((completedTracksCount / totalTracks) * 100);

  // Determina a primeira fase pendente (próximo passo na jornada)
  const nextPendingTrack = tracks.find((tr) => !testsByType[tr.id]);

  // Ações de Início de Fase
  const handleStartPhase = (track: TrackPhase) => {
    if (track.id === 'disc') {
      onStartDiscTest();
    } else if (track.id === 'bigfive') {
      setShowBigFiveRunner(true);
    } else if (track.id === 'mapamental' || track.id === 'mentalidade') {
      setShowMentalidadeRunner(true);
    } else {
      setActiveInstrumentId(track.id);
    }
  };

  const handleOpenPhaseResult = (track: TrackPhase) => {
    const record = testsByType[track.id] || testsByType['mapamental'] || testsByType['mentalidade'];
    if (record) {
      if (track.id === 'temperamento') {
        setViewingTemperamentoRecord(record);
      } else if (track.id === 'bigfive') {
        setViewingBigFiveRecord(record);
      } else if (track.id === 'mapamental' || track.id === 'mentalidade') {
        setViewingMentalidadeRecord(record);
      } else {
        onViewReport(record);
      }
    }
  };

  const handleInstrumentCompleted = (_newRecord: CompletedTestRecord) => {
    setActiveInstrumentId(null);
    setTests(getStoredTests());
  };

  // Avatar / Iniciais do Usuário
  const initials = (currentUser.name || 'User')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const companyDisplay =
    invitedCompanyName ||
    currentUser.companyName ||
    (currentUser.role === 'empresa' ? 'Módulo Corporativo' : 'Avaliação Pessoal');

  // Conquistas Discretas COMET
  const achievements = [
    {
      id: 'first_step',
      title: 'Primeiro Passo',
      desc: 'Iniciou a jornada de autoconhecimento COMET.',
      unlocked: completedTracksCount >= 1,
      icon: <Sparkles className="w-4 h-4 text-amber-500" />,
    },
    {
      id: 'disc_master',
      title: 'Comportamento Mapeado',
      desc: 'Completou a avaliação comportamental DISC.',
      unlocked: !!testsByType['disc'],
      icon: <Users className="w-4 h-4 text-[#F26522]" />,
    },
    {
      id: 'bigfive_master',
      title: 'Origem Revelada',
      desc: 'Mapeou os Cinco Grandes Fatores da personalidade Big Five.',
      unlocked: !!testsByType['bigfive'],
      icon: <Brain className="w-4 h-4 text-purple-500" />,
    },
    {
      id: 'mindset_master',
      title: 'Mente Estratégica',
      desc: 'Mapeou modelos mentais e raciocínio analítico.',
      unlocked: !!testsByType['mindset'],
      icon: <Brain className="w-4 h-4 text-cyan-500" />,
    },
    {
      id: 'qe_master',
      title: 'Equilíbrio Emocional',
      desc: 'Mapeou pilares de autorregulação e empatia.',
      unlocked: !!testsByType['qe'],
      icon: <HeartPulse className="w-4 h-4 text-rose-500" />,
    },
    {
      id: 'temperamento_master',
      title: 'Arquétipo Temperamental',
      desc: 'Mapeou tendências inatas dos 4 temperamentos.',
      unlocked: !!testsByType['temperamento'],
      icon: <Compass className="w-4 h-4 text-emerald-500" />,
    },
    {
      id: 'integral_master',
      title: 'Avaliação Integral COMET',
      desc: 'Completou todas as 5 dimensões e desbloqueou a síntese integral.',
      unlocked: completedTracksCount === totalTracks,
      icon: <Award className="w-4 h-4 text-amber-400" />,
    },
  ];

  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div
      style={{ fontFamily: SANS }}
      className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-3 sm:py-5 flex flex-col gap-4 select-none"
    >
      {/* ── 1. CABEÇALHO EXECUTIVO INSTITUTO COMET ── */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        
        {/* Identidade COMET & Título */}
        <div>
          <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
                INSTITUTO COMET
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Jornada de Desenvolvimento
              </span>
            </div>
            <h1
              style={{ fontFamily: FONT }}
              className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight tracking-tight flex items-center gap-2"
            >
              <span>Painel do Participante</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {completedTracksCount === totalTracks ? 'Jornada Completa' : `Fase ${completedTracksCount + 1} de 5`}
              </span>
            </h1>
        </div>

        {/* Informações do Usuário & Ações Rápidas */}
        <div className="flex items-center gap-2 sm:gap-3 self-end sm:self-auto flex-wrap">
          
          {/* Badge de Empresa ou Modalidade */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-700 dark:text-slate-300">
            <Building2 className="w-3.5 h-3.5 text-[#F26522]" />
            <span className="font-semibold truncate max-w-[170px]">{companyDisplay}</span>
          </div>

          {/* Atalho Conquistas */}
          <button
            onClick={() => setShowAchievementsModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
            title="Ver conquistas da jornada"
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Conquistas</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black">
              {unlockedAchievementsCount}/{achievements.length}
            </span>
          </button>

          {/* Botão Alternar Modo Claro / Modo Escuro */}
          <button
            type="button"
            onClick={() => {
              const isDark = document.documentElement.classList.contains('dark');
              if (isDark) {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('disc_theme', 'light');
              } else {
                document.documentElement.classList.add('dark');
                localStorage.setItem('disc_theme', 'dark');
              }
              window.dispatchEvent(new Event('themechange'));
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
            title="Alternar entre modo claro e modo escuro"
            aria-label="Alternar entre modo claro e modo escuro"
          >
            <Sun className="w-3.5 h-3.5 text-amber-500 dark:hidden" />
            <Moon className="w-3.5 h-3.5 text-amber-400 hidden dark:block" />
            <span className="hidden sm:inline">Tema</span>
          </button>

          {/* Botão Perfil do Usuário */}
          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 transition-all cursor-pointer shadow-2xs group"
            title="Ver meus dados cadastrais"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-slate-900 to-slate-800 text-white flex items-center justify-center text-xs font-black ring-1 ring-[#F26522]/40">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#F26522] transition-colors leading-tight truncate max-w-[130px]">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-slate-400 leading-none">Perfil Pessoal</div>
            </div>
          </button>

          {/* Botão Sair */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Trocar usuário ou sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* ── 2. PAINEL MESTRE DA JORNADA: MAPA VISUAL CONECTADO ── */}
      <section className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-md dark:shadow-xl relative overflow-hidden transition-colors">
        
        {/* Glow de Fundo e Padrão Sutil */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#F26522]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Barra Superior do Painel: Título da Jornada & Botões de Relatório */}
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F26522] animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-widest text-[#F26522]">
                Mapa de Autodescoberta
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {completedTracksCount} de 5 dimensões mapeadas
              </span>
            </div>
            <h2
              style={{ fontFamily: FONT }}
              className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight"
            >
              {completedTracksCount === 0
                ? 'Bem-vindo à sua jornada de desenvolvimento'
                : completedTracksCount === totalTracks
                ? 'Jornada Integral Concluída!'
                : `Jornada em Progresso: ${progressPercent}% Concluído`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
              {completedTracksCount === totalTracks
                ? 'Todas as 5 dimensões foram avaliadas com sucesso. Seu Relatório Integrado COMET está totalmente consolidado.'
                : 'Você pode realizar os 5 testes em qualquer ordem. Clique em qualquer fase para abrir seus testes, relatórios individuais ou o relatório integrado.'}
            </p>
          </div>

          {/* Acessos Principais aos Relatórios */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
            {/* Meus Resultados Salvos */}
            <button
              onClick={() => setShowMyResultsModal(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/90 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-500 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-2xs dark:shadow-sm"
              title="Consultar relatórios individuais salvos"
            >
              <FileText className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Meus Resultados</span>
              {myTests.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-[#F26522] text-[10px] font-black">
                  {myTests.length}
                </span>
              )}
            </button>

            {/* Relatório Integrado COMET */}
            <button
              onClick={() => setShowIntegratedModal(true)}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 active:scale-95"
              title="Acessar síntese integrada do assessment COMET"
            >
              <Layers className="w-4 h-4 text-white" />
              <span>Relatório Integrado</span>
            </button>
          </div>
        </div>

        {/* ── TRILHA VISUAL DA JORNADA (LINHA CONECTORA COM 5 MARCOS) ── */}
        <div className="relative z-10 pt-6 pb-2">
          
          {/* Linha Condutora de Fundo (Conexão Contínua) */}
          <div className="hidden md:block absolute top-[68px] left-[10%] right-[10%] h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0 overflow-hidden">
            {/* Linha Iluminada Proporcional ao Progresso */}
            <div
              className="h-full bg-gradient-to-r from-[#F26522] via-indigo-500 to-emerald-500 rounded-full transition-all duration-700"
              style={{
                width: `${Math.max((completedTracksCount / (totalTracks - 1 || 1)) * 100, 0)}%`,
              }}
            />
          </div>

          {/* Os 5 Marcos da Jornada (Clicáveis: Abrem a Central da Fase) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 relative z-10">
            {tracks.map((track, idx) => {
              const isCompleted = !!testsByType[track.id];
              const record = testsByType[track.id];
              const isFocused = focusedTrackId === track.id;

              // Estado do emblema: ou concluído ou disponível (sem lock/sequência rígida)
              const emblemState: EmblemState = isCompleted
                ? 'completed'
                : 'available';

              // Badge de resultado
              const resultBadge = isCompleted
                ? track.id === 'disc'
                  ? `DISC: ${record?.primaryStyle || 'D'}`
                  : `${track.badgeLabel}`
                : undefined;

              return (
                <div
                  key={track.id}
                  onClick={() => {
                    setFocusedTrackId(track.id);
                    setSelectedPhaseForModal(track.id);
                  }}
                  className={`flex flex-col items-center text-center p-3 rounded-2xl transition-all cursor-pointer group hover:scale-[1.02] ${
                    isFocused
                      ? 'bg-slate-100 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700/90 shadow-md ring-1 ring-slate-400/40 dark:ring-slate-600/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 border border-transparent'
                  }`}
                  title={`Clique para abrir os testes e relatórios de ${track.trackName}`}
                >
                  {/* Número da Fase */}
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <span
                      style={{
                        borderColor: isCompleted ? track.accentColor : undefined,
                        color: isCompleted ? track.accentColor : undefined,
                      }}
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isCompleted
                          ? 'bg-slate-100 dark:bg-slate-900 border-opacity-40'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 group-hover:border-[#F26522]/50 group-hover:text-[#F26522]'
                      }`}
                    >
                      {track.phaseNumber}
                    </span>
                  </div>

                  {/* O EMBLEMA DA FASE (Ponto Focal Central da Gamificação) */}
                  <div className="mb-3 relative">
                    <TestEmblem
                      testId={track.id}
                      state={emblemState}
                      accentColor={track.accentColor}
                      size="md"
                      resultBadge={resultBadge}
                    />
                  </div>

                  {/* Nome da Área & Status */}
                  <h3
                    style={{ fontFamily: FONT }}
                    className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors leading-tight"
                  >
                    {track.trackName}
                  </h3>
                  
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[150px]">
                    {track.testName.split('—')[0].trim()}
                  </span>

                  {/* Micro-status */}
                  <div className="mt-2">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/40">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Concluído</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 group-hover:bg-[#F26522]/15 group-hover:text-[#F26522] group-hover:border-[#F26522]/40 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 transition-colors">
                        <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                        <span>Disponível</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Barra de Progresso Rápido e Botão para Central dos 5 Desafios */}
        <div className="relative z-10 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-full sm:w-56 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-[#F26522] via-amber-500 to-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(progressPercent, 4)}%` }}
              />
            </div>
            <span className="text-xs font-black text-amber-600 dark:text-amber-400 shrink-0">
              {progressPercent}% Completo ({completedTracksCount} de 5 fases)
            </span>
          </div>

          {/* Botão de Acesso Direto à Central de Fases */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
            <button
              onClick={() => setSelectedPhaseForModal(nextPendingTrack?.id || 'disc')}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md active:scale-95"
            >
              <span>Abrir Central das Fases</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </section>

      {/* ── 3. AS CINCO TRILHAS DETALHADAS COM EMBLEMAS E AÇÕES ── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Milestone className="w-4 h-4 text-[#F26522]" />
            <h2
              style={{ fontFamily: FONT }}
              className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider"
            >
              Fases da Jornada em Detalhe
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            {completedTracksCount} concluídas · {pendingTracksCount} pendentes
          </span>
        </div>

        {/* Grade Responsiva das 5 Fases */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-stretch">
          {tracks.map((track) => {
            const isCompleted = !!testsByType[track.id];
            const record = testsByType[track.id];
            const isNext = !isCompleted && (!nextPendingTrack || nextPendingTrack.id === track.id);
            const isFocused = focusedTrackId === track.id;

            const emblemState: EmblemState = isCompleted
              ? 'completed'
              : 'available';

            return (
              <div
                key={track.id}
                onMouseEnter={() => setFocusedTrackId(track.id)}
                className={`rounded-3xl border transition-all duration-300 flex flex-col justify-between p-4 sm:p-4.5 relative overflow-hidden group ${
                  isCompleted
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-300/80 dark:border-emerald-800/60 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-[#F26522]/50 dark:hover:border-[#F26522]/40 shadow-2xs hover:shadow-md'
                }`}
              >
                {/* Linha de Destaque Superior com Cor da Área */}
                <div
                  style={{ backgroundColor: track.accentColor }}
                  className="absolute top-0 left-0 right-0 h-1"
                />

                {/* Topo do Card: Número da Fase & Metodologia */}
                <div>
                  <div className="flex items-center justify-between mb-3 pt-1">
                    <span
                      style={{ borderColor: `${track.accentColor}40` }}
                      className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg border bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300"
                    >
                      {track.phaseNumber}
                    </span>

                    <button
                      onClick={() => setActiveInfoModal(track)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title={`Metodologia de ${track.trackName}`}
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* EMBLEMA CENTRAL DA FASE (Clicável: Abre a Central da Fase) */}
                  <div
                    onClick={() => setSelectedPhaseForModal(track.id)}
                    className="py-2.5 flex flex-col items-center justify-center cursor-pointer group-hover:scale-105 transition-transform"
                    title="Clique para abrir os detalhes e testes desta fase"
                  >
                    <TestEmblem
                      testId={track.id}
                      state={emblemState}
                      accentColor={track.accentColor}
                      size="sm"
                    />

                    <h3
                      style={{ fontFamily: FONT }}
                      className="text-sm font-extrabold text-slate-900 dark:text-white mt-2 leading-tight text-center group-hover:text-[#F26522] transition-colors"
                    >
                      {track.trackName}
                    </h3>

                    <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>~{track.estimatedMinutes} min</span>
                    </div>
                  </div>

                  {/* Bloco de Informações do Teste */}
                  <div
                    onClick={() => setSelectedPhaseForModal(track.id)}
                    className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-850/90 border border-slate-200/70 dark:border-slate-800/80 space-y-1.5 my-2 cursor-pointer hover:border-[#F26522]/40 transition-colors"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {track.testName}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2 min-h-[26px]">
                      {track.testDesc}
                    </p>

                    {/* Estado e Data de Conclusão */}
                    <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>Concluído</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                          <span>Disponível</span>
                        </span>
                      )}

                      {isCompleted && record?.completedAt && (
                        <span className="text-[9px] text-slate-400 font-medium">
                          {new Date(record.completedAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rodapé: Ações Objetivas */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {isCompleted ? (
                    <>
                      <button
                        onClick={() => handleOpenPhaseResult(track)}
                        className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver resultado</span>
                      </button>
                      <button
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        className="w-full py-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        <FileText className="w-3 h-3 text-[#F26522]" />
                        <span>Abrir Detalhes da Fase</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleStartPhase(track)}
                        style={{ background: track.accentColor }}
                        className="w-full py-2.5 px-3 rounded-xl font-black text-xs text-white transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95 active:scale-95"
                      >
                        <span>Iniciar fase</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        className="w-full py-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>Ver Detalhes</span>
                      </button>
                    </>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      </section>

      {/* ── MODAL CONQUISTAS DISCRETAS (GAMIFICAÇÃO DE DESENVOLVIMENTO) ── */}
      {showAchievementsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs select-none">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header Modal */}
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                    Jornada & Gamificação
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                    Marcos de Desenvolvimento COMET
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setShowAchievementsModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conteúdo das Conquistas */}
            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Progresso das Conquistas
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {unlockedAchievementsCount} de {achievements.length} marcos alcançados
                  </div>
                </div>
                <span className="text-sm font-black text-amber-500">
                  {Math.round((unlockedAchievementsCount / achievements.length) * 100)}%
                </span>
              </div>

              <div className="space-y-2.5 pt-2">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      ach.unlocked
                        ? 'bg-white dark:bg-slate-850/80 border-amber-300/60 dark:border-amber-800/40 shadow-xs'
                        : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        ach.unlocked
                          ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/50'
                          : 'bg-slate-200/50 dark:bg-slate-800'
                      }`}
                    >
                      {ach.icon}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {ach.title}
                        </h4>
                        {ach.unlocked ? (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Desbloqueado
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Bloqueado</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {ach.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex justify-end">
              <button
                onClick={() => setShowAchievementsModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── MODAL DE DETALHES DA METODOLOGIA DA TRILHA ── */}
      {activeInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs select-none">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  style={{
                    background: `${activeInfoModal.accentColor}18`,
                    color: activeInfoModal.accentColor,
                  }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-bold"
                >
                  {activeInfoModal.icon}
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {activeInfoModal.phaseNumber}
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {activeInfoModal.trackName}
                  </h4>
                </div>
              </div>
              <button
                onClick={() => setActiveInfoModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                {activeInfoModal.testName} (Tempo médio: ~{activeInfoModal.estimatedMinutes} min)
              </p>
              <p className="leading-relaxed">{activeInfoModal.methodologyInfo}</p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setActiveInfoModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL DE PERFIL DO USUÁRIO ── */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs select-none">
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xs font-black">
                  {initials}
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {currentUser.name}
                  </h4>
                  <p className="text-[11px] text-slate-400">{currentUser.email || 'Sem e-mail cadastrado'}</p>
                </div>
              </div>
              <button
                onClick={() => setShowProfileModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400">Modalidade:</span>
                <span className="font-bold capitalize">{currentUser.role}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400">Vínculo:</span>
                <span className="font-bold truncate max-w-[180px]">{companyDisplay}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400">Fases Concluídas:</span>
                <span className="font-bold text-[#F26522]">{completedTracksCount} de 5</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowProfileModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL INSTRUMENTO RUNNER (ÂNCORAS, MINDSET, QE, TEMPERAMENTO) ── */}
      {activeInstrumentId && (
        <InstrumentModal
          instrumentId={activeInstrumentId}
          currentUser={currentUser}
          onClose={() => setActiveInstrumentId(null)}
          onCompleted={handleInstrumentCompleted}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO DE TEMPERAMENTOS (FASE 05) ── */}
      {viewingTemperamentoRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950">
          <TemperamentModule
            currentUser={currentUser}
            initialScores={{
              sanguineo: viewingTemperamentoRecord.scores.I ?? 0,
              colerico: viewingTemperamentoRecord.scores.D ?? 0,
              melancolico: viewingTemperamentoRecord.scores.C ?? 0,
              fleumatico: viewingTemperamentoRecord.scores.S ?? 0,
            }}
            initialViewMode="result"
            onClose={() => setViewingTemperamentoRecord(null)}
            onCompleted={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE SCARF (ÁREA COMPORTAMENTO) ── */}
      {showScarfRunner && (
        <ScarfModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={() => setShowScarfRunner(false)}
          onCompleted={(_record) => {
            setShowScarfRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO SCARF (ÁREA COMPORTAMENTO) ── */}
      {viewingScarfRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <ScarfResultComponent
            data={
              viewingScarfRecord.scarfResult || {
                id: viewingScarfRecord.id,
                name: viewingScarfRecord.participantName,
                email: viewingScarfRecord.participantEmail || '',
                created_at: viewingScarfRecord.completedAt,
                answers: {},
                scores: {
                  status: viewingScarfRecord.scores.D ?? 0,
                  relacionamento: viewingScarfRecord.scores.I ?? 0,
                  certeza: viewingScarfRecord.scores.S ?? 0,
                  justica: viewingScarfRecord.scores.C ?? 0,
                  autonomia: 18,
                },
                ranking: ['status', 'certeza', 'autonomia', 'relacionamento', 'justica'] as any,
              }
            }
            onBackToComet={() => setViewingScarfRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL MEUS RESULTADOS ── */}
      {showMyResultsModal && (
        <MyResultsModal
          tests={myTests}
          userName={currentUser.name}
          onClose={() => setShowMyResultsModal(false)}
          onViewReport={onViewReport}
          onStartNewTest={onStartDiscTest}
        />
      )}

      {/* ── MODAL RELATÓRIO INTEGRADO COMET (5 ÁREAS) ── */}
      {showIntegratedModal && (
        <IntegratedReportModal
          tests={myTests}
          userName={currentUser.name}
          companyName={companyDisplay}
          onClose={() => setShowIntegratedModal(false)}
          onOpenDiscReport={(rec) => {
            setShowIntegratedModal(false);
            onViewReport(rec);
          }}
        />
      )}

      {/* ── MODAL TESTE TKI (ÁREA COMPORTAMENTO) ── */}
      {showTKIRunner && (
        <TKIModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={() => setShowTKIRunner(false)}
          onCompleted={(_record) => {
            setShowTKIRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO TKI (ÁREA COMPORTAMENTO) ── */}
      {viewingTKIRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950 text-slate-100 transition-colors">
          <TKIModule
            currentUser={currentUser}
            initialViewMode="result"
            initialResult={viewingTKIRecord.tkiResult || null}
            onClose={() => setViewingTKIRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE SEI 360° (ÁREA COMPORTAMENTO) ── */}
      {showSEIRunner && (
        <SEIModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={() => setShowSEIRunner(false)}
          onCompleted={(_record) => {
            setShowSEIRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO SEI 360° (ÁREA COMPORTAMENTO) ── */}
      {viewingSEIRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <SEIModule
            currentUser={currentUser}
            initialViewMode="result"
            initialResult={viewingSEIRecord.seiResult || null}
            onClose={() => setViewingSEIRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE BIG FIVE (ÁREA ORIGEM) ── */}
      {showBigFiveRunner && (
        <BigFiveModule
          currentUser={currentUser}
          initialViewMode="test"
          onClose={() => setShowBigFiveRunner(false)}
          onCompleted={() => {
            setShowBigFiveRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO BIG FIVE (ÁREA ORIGEM) ── */}
      {viewingBigFiveRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <BigFiveModule
            currentUser={currentUser}
            initialViewMode="results"
            initialResult={viewingBigFiveRecord.bigfiveResult || null}
            onClose={() => setViewingBigFiveRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE YSQ-S3 (ÁREA ORIGEM) ── */}
      {showYSQRunner && (
        <YSQModule
          currentUser={currentUser}
          initialViewMode="welcome"
          onClose={() => setShowYSQRunner(false)}
          onCompleted={() => {
            setShowYSQRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO YSQ-S3 (ÁREA ORIGEM) ── */}
      {viewingYSQRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <YSQModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingYSQRecord.ysqResult || null}
            onClose={() => setViewingYSQRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE APEGO (ÁREA ORIGEM) ── */}
      {showApegoRunner && (
        <ApegoModule
          currentUser={currentUser}
          initialViewMode="test"
          onClose={() => setShowApegoRunner(false)}
          onCompleted={() => {
            setShowApegoRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO APEGO (ÁREA ORIGEM) ── */}
      {viewingApegoRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <ApegoModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingApegoRecord.apegoResult || null}
            onClose={() => setViewingApegoRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL DETALHE DA FASE / CENTRAL DOS DESAFIOS ── */}
      {selectedPhaseForModal && (
        <PhaseDetailModal
          currentUser={currentUser}
          initialPhaseId={selectedPhaseForModal}
          tracks={tracks}
          testsByType={testsByType}
          allUserTests={myTests}
          onClose={() => setSelectedPhaseForModal(null)}
          onStartPhase={handleStartPhase}
          onViewReport={(rec) => {
            if (rec.testType === 'temperamento' || rec.id.includes('temperamento')) {
              setSelectedPhaseForModal(null);
              setViewingTemperamentoRecord(rec);
            } else if (rec.testType === 'scarf' || rec.id.includes('scarf')) {
              setSelectedPhaseForModal(null);
              setViewingScarfRecord(rec);
            } else if (rec.testType === 'tki' || rec.id.includes('tki')) {
              setSelectedPhaseForModal(null);
              setViewingTKIRecord(rec);
            } else if (rec.testType === 'sei' || rec.id.includes('sei')) {
              setSelectedPhaseForModal(null);
              setViewingSEIRecord(rec);
            } else if (rec.testType === 'bigfive' || rec.id.includes('bigfive')) {
              setSelectedPhaseForModal(null);
              setViewingBigFiveRecord(rec);
            } else if (rec.testType === 'ysq' || rec.id.includes('ysq')) {
              setSelectedPhaseForModal(null);
              setViewingYSQRecord(rec);
            } else if (rec.testType === 'apego' || rec.id.includes('apego')) {
              setSelectedPhaseForModal(null);
              setViewingApegoRecord(rec);
            } else if (rec.testType === 'triade' || rec.id.includes('triade')) {
              setSelectedPhaseForModal(null);
              setViewingTriadeRecord(rec);
            } else if (rec.testType === 'mapamental' || rec.testType === 'mentalidade' || rec.id.includes('mapamental')) {
              setSelectedPhaseForModal(null);
              setViewingMentalidadeRecord(rec);
            } else if (rec.testType === 'mindset_top' || rec.testType === 'mindset' || rec.id.includes('mindsettop')) {
              setSelectedPhaseForModal(null);
              setViewingMindsetTopRecord(rec);
            } else if (rec.testType === 'sabotadores' || rec.id.includes('sabotadores')) {
              setSelectedPhaseForModal(null);
              setViewingSabotadoresRecord(rec);
            } else {
              onViewReport(rec);
            }
          }}
          onOpenIntegratedReport={() => setShowIntegratedModal(true)}
          onStartScarfTest={() => {
            setSelectedPhaseForModal(null);
            setShowScarfRunner(true);
          }}
          onStartTKITest={() => {
            setSelectedPhaseForModal(null);
            setShowTKIRunner(true);
          }}
          onStartSEITest={() => {
            setSelectedPhaseForModal(null);
            setShowSEIRunner(true);
          }}
          onStartBigFiveTest={() => {
            setSelectedPhaseForModal(null);
            setShowBigFiveRunner(true);
          }}
          onStartYSQTest={() => {
            setSelectedPhaseForModal(null);
            setShowYSQRunner(true);
          }}
          onStartApegoTest={() => {
            setSelectedPhaseForModal(null);
            setShowApegoRunner(true);
          }}
          onStartTriadeTest={() => {
            setSelectedPhaseForModal(null);
            setShowTriadeRunner(true);
          }}
          onStartMentalidadeTest={() => {
            setSelectedPhaseForModal(null);
            setShowMentalidadeRunner(true);
          }}
          onStartMindsetTopTest={() => {
            setSelectedPhaseForModal(null);
            setShowMindsetTopRunner(true);
          }}
          onStartSabotadoresTest={() => {
            setSelectedPhaseForModal(null);
            setShowSabotadoresRunner(true);
          }}
        />
      )}

      {/* ── MODAL TESTE TRÍADE OBSCURA SD3 (ÁREA ORIGEM) ── */}
      {showTriadeRunner && (
        <TriadeModule
          currentUser={currentUser}
          initialViewMode="form"
          onClose={() => setShowTriadeRunner(false)}
          onCompleted={() => {
            setShowTriadeRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO TRÍADE OBSCURA SD3 (ÁREA ORIGEM) ── */}
      {viewingTriadeRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <TriadeModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingTriadeRecord.triadeResult || null}
            onClose={() => setViewingTriadeRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE MAPA DO PERFIL MENTAL (ÁREA MENTALIDADE) ── */}
      {showMentalidadeRunner && (
        <MentalidadeModule
          currentUser={currentUser}
          initialViewMode="intro"
          onClose={() => setShowMentalidadeRunner(false)}
          onCompleted={() => {
            setShowMentalidadeRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO PERFIL MENTAL (ÁREA MENTALIDADE) ── */}
      {viewingMentalidadeRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <MentalidadeModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingMentalidadeRecord.mapaMentalResult || null}
            onClose={() => setViewingMentalidadeRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE MINDSET DE CRESCIMENTO DWECK & COMET (ÁREA MENTALIDADE) ── */}
      {showMindsetTopRunner && (
        <MindsetTopModule
          currentUser={currentUser}
          initialViewMode="landing"
          onClose={() => setShowMindsetTopRunner(false)}
          onCompleted={() => {
            setShowMindsetTopRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO MINDSET TOP (ÁREA MENTALIDADE) ── */}
      {viewingMindsetTopRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <MindsetTopModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingMindsetTopRecord.mindsetTopResult || null}
            onClose={() => setViewingMindsetTopRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE SABOTADORES DA MENTE (ÁREA MENTALIDADE) ── */}
      {showSabotadoresRunner && (
        <SabotadoresModule
          currentUser={currentUser}
          initialViewMode="welcome"
          onClose={() => setShowSabotadoresRunner(false)}
          onCompleted={() => {
            setShowSabotadoresRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO SABOTADORES (ÁREA MENTALIDADE) ── */}
      {viewingSabotadoresRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <SabotadoresModule
            currentUser={currentUser}
            initialViewMode="results"
            initialResult={viewingSabotadoresRecord.sabotadoresResult || null}
            onClose={() => setViewingSabotadoresRecord(null)}
          />
        </div>
      )}
    </div>
  );
};
