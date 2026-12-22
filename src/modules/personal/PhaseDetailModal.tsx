import { memoryStore } from '../database/memoryCloudStore';
import React, { useState, useEffect } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { FONT, SANS } from '../../data/discData';
import {
  X,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Sparkles,
  FileText,
  Award,
  Flame,
  Check,
  ChevronRight,
  Shield,
  Compass,
  Trophy,
  Sun,
  Moon,
  Link2,
  ShoppingBag,
} from 'lucide-react';
import { TrackPhase } from './PersonalDashboard';
import { ChallengeMap } from './challenge-map/ChallengeMap';
import { ChallengeEmblem } from './challenge-map/ChallengeEmblem';
import { type CompanyShareContext } from './challenge-map/LevelDetailModal';
import { getCompanyTestBalance, isTestUnlockedForUser } from '../auth/licensingStore';
import { AVAILABLE_TESTS } from '../tests/registry';
import { getBatteryById, getBonusInstrumentById } from '../bonus';
import { InstrumentCatalogEntry, BonusBlockBatterySpec } from '../bonus/types/bonus';

interface PhaseDetailModalProps {
  currentUser: AuthUser;
  initialPhaseId: string;
  tracks: TrackPhase[];
  testsByType: Record<string, CompletedTestRecord>;
  allUserTests: CompletedTestRecord[];
  onClose: () => void;
  onStartPhase: (phase: TrackPhase) => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onStartScarfTest?: () => void;
  onStartTKITest?: () => void;
  onStartSEITest?: () => void;
  onStartLiderancaTest?: () => void;
  onStartBigFiveTest?: () => void;
  onStartYSQTest?: () => void;
  onStartApegoTest?: () => void;
  onStartTriadeTest?: () => void;
  onStartMentalidadeTest?: () => void;
  onStartMindsetTopTest?: () => void;
  onStartSabotadoresTest?: () => void;
  onStartAncorasTest?: () => void;
  onStartIETest?: () => void;
  onStartDERSTest?: () => void;
  onStartPEAPTest?: () => void;
  onStartPERMATest?: () => void;
  onStartTCITest?: () => void;
  onStartKTSTest?: () => void;
  onStartReacaoTest?: () => void;
  onStartEneagramaTest?: () => void;
  onStartOrigemDiscTest?: () => void;
  onRequestUnlockTest?: (testId: string) => void;
  onStartBonusInstrument?: (entry: InstrumentCatalogEntry) => void;
  onStartBonusBattery?: (battery: BonusBlockBatterySpec) => void;
  onViewBonusReport?: (record: CompletedTestRecord) => void;
  companyShareContext?: CompanyShareContext;
}

export const PhaseDetailModal: React.FC<PhaseDetailModalProps> = ({
  currentUser,
  initialPhaseId,
  tracks,
  testsByType,
  allUserTests,
  onClose,
  onStartPhase,
  onViewReport,
  onStartScarfTest,
  onStartTKITest,
  onStartSEITest,
  onStartLiderancaTest,
  onStartBigFiveTest,
  onStartYSQTest,
  onStartApegoTest,
  onStartTriadeTest,
  onStartMentalidadeTest,
  onStartMindsetTopTest,
  onStartSabotadoresTest,
  onStartAncorasTest,
  onStartIETest,
  onStartDERSTest,
  onStartPEAPTest,
  onStartPERMATest,
  onStartTCITest,
  onStartKTSTest,
  onStartReacaoTest,
  onStartEneagramaTest,
  onStartOrigemDiscTest,
  onRequestUnlockTest,
  onStartBonusInstrument,
  onStartBonusBattery,
  onViewBonusReport,
  companyShareContext,
}) => {
  // Resolve a dimensão selecionada inicialmente
  const [selectedTrackId, setSelectedTrackId] = useState<string>(() => {
    const found = tracks.find(
      (t) => t.id === initialPhaseId || t.trackId === initialPhaseId
    );
    return found ? found.id : tracks[0].id;
  });

  const [activeTab, setActiveTab] = useState<'map' | 'all_overview'>('map');

  // Estado e toggle de tema sincronizados com o sistema
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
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
      memoryStore.setItem('disc_theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      memoryStore.setItem('disc_theme', 'dark');
      setTheme('dark');
    }
    window.dispatchEvent(new Event('themechange'));
  };

  const selectedTrack =
    tracks.find((t) => t.id === selectedTrackId || t.trackId === selectedTrackId) ||
    tracks[0];

  const totalTracks = tracks.length;
  const completedTracksCount = tracks.filter((tr) => !!testsByType[tr.id]).length;
  const pendingTracksCount = totalTracks - completedTracksCount;
  const progressPercent = Math.round((completedTracksCount / totalTracks) * 100);

  const isCompanyMode = Boolean(companyShareContext);

  const getCompanyDimStats = (dimensionId: string) => {
    if (!companyShareContext) {
      return { total: 0, available: 0, isUnlimited: false, used: 0 };
    }
    const dimTests = AVAILABLE_TESTS.filter(
      (t) => t.status === 'active' && t.dimensionId === dimensionId
    );
    let available = 0;
    let used = 0;
    let isUnlimited = false;
    dimTests.forEach((t) => {
      const bal = getCompanyTestBalance(companyShareContext.companyId, t.id);
      if (bal.isUnlimited) isUnlimited = true;
      if (bal.remaining > 0) available += 1;
      used += bal.used;
    });
    return { total: dimTests.length, available, isUnlimited, used };
  };

  const companyAllStats = React.useMemo(() => {
    if (!companyShareContext) {
      return { totalTests: 0, availableTests: 0, isUnlimited: false };
    }
    const active = AVAILABLE_TESTS.filter((t) => t.status === 'active');
    let availableTests = 0;
    let isUnlimited = false;
    active.forEach((t) => {
      const bal = getCompanyTestBalance(companyShareContext.companyId, t.id);
      if (bal.isUnlimited) isUnlimited = true;
      if (bal.remaining > 0) availableTests += 1;
    });
    return { totalTests: active.length, availableTests, isUnlimited };
  }, [companyShareContext]);

  // Mapeamento das 5 Dimensões com metadados para a gamificação
  const dimensionsMeta: Record<
    string,
    { name: string; color: string; tagline: string; phaseNumber: string }
  > = {
    comportamento: {
      name: 'Comportamento',
      color: '#F26522',
      tagline: 'Como você age, decide, se comunica e reage sob pressões sociais e corporativas.',
      phaseNumber: 'Dimensão 01',
    },
    origem: {
      name: 'Origem',
      color: '#6366F1',
      tagline: 'Valores mestres, motivações centrais e âncoras inegociáveis de trajetória.',
      phaseNumber: 'Dimensão 02',
    },
    mentalidade: {
      name: 'Mentalidade',
      color: '#06B6D4',
      tagline: 'Modelos mentais, agilidade de aprendizado e flexibilidade conceitual sob incerteza.',
      phaseNumber: 'Dimensão 03',
    },
    emocional: {
      name: 'Emocional',
      color: '#F43F5E',
      tagline: 'Autorregulação, compostura interna, empatia situacional e dinamismo interpessoal.',
      phaseNumber: 'Dimensão 04',
    },
    temperamento: {
      name: 'Temperamento',
      color: '#10B981',
      tagline: 'Tendências psicofísicas inatas, reatividade biológica e régua dos 4 elementos.',
      phaseNumber: 'Dimensão 05',
    },
    bonus: {
      name: 'Bônus',
      color: '#D97706',
      tagline:
        '20 Módulos Prontos divididos em Autoconhecimento Complementar (7) e Aplicação Profissional CRP/CRM (13), sem duplicações com o núcleo de 25 testes.',
      phaseNumber: 'Fase Bônus',
    },
  };

  const currentDimMeta =
    dimensionsMeta[
      selectedTrackId === 'bonus' || selectedTrackId === 'bonus_hub' || selectedTrack.trackId === 'bonus'
        ? 'bonus'
        : selectedTrack.trackId
    ] || dimensionsMeta['comportamento'];

  // Manipulador para início de teste disparado pelo mapa
  const handleStartTestFromMap = (testId: string) => {
    if (testId !== 'disc' && !isTestUnlockedForUser(currentUser, testId) && onRequestUnlockTest) {
      onClose();
      onRequestUnlockTest(testId);
      return;
    }
    onClose();
    if (testId === 'disc') {
      const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
      onStartPhase(discTrack);
    } else if (testId === 'scarf') {
      if (onStartScarfTest) {
        onStartScarfTest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'tki') {
      if (onStartTKITest) {
        onStartTKITest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'competencia_lideranca' || testId === 'lideranca') {
      if (onStartLiderancaTest) {
        onStartLiderancaTest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'sei') {
      if (onStartSEITest) {
        onStartSEITest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'bigfive') {
      if (onStartBigFiveTest) {
        onStartBigFiveTest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'ysq') {
      if (onStartYSQTest) {
        onStartYSQTest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'apego') {
      if (onStartApegoTest) {
        onStartApegoTest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'triade') {
      if (onStartTriadeTest) {
        onStartTriadeTest();
      } else {
        const discTrack = tracks.find((t) => t.id === 'disc') || selectedTrack;
        onStartPhase(discTrack);
      }
    } else if (testId === 'mapamental' || testId === 'mentalidade') {
      if (onStartMentalidadeTest) {
        onStartMentalidadeTest();
      } else {
        const track = tracks.find((t) => t.id === 'mapamental' || t.id === 'mentalidade') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'mindset_top' || testId === 'mindset') {
      if (onStartMindsetTopTest) {
        onStartMindsetTopTest();
      } else {
        const track = tracks.find((t) => t.id === 'mindset_top' || t.id === 'mentalidade') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'sabotadores') {
      if (onStartSabotadoresTest) {
        onStartSabotadoresTest();
      } else {
        const track = tracks.find((t) => t.id === 'sabotadores' || t.id === 'mentalidade') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'ancoras') {
      if (onStartAncorasTest) {
        onStartAncorasTest();
      } else {
        const track = tracks.find((t) => t.id === 'ancoras' || t.id === 'mentalidade') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'ie') {
      if (onStartIETest) {
        onStartIETest();
      } else {
        const track = tracks.find((t) => t.id === 'ie' || t.trackId === 'emocional') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'ders') {
      if (onStartDERSTest) {
        onStartDERSTest();
      } else {
        const track = tracks.find((t) => t.id === 'ie' || t.trackId === 'emocional') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'peap') {
      if (onStartPEAPTest) {
        onStartPEAPTest();
      } else {
        const track = tracks.find((t) => t.id === 'ie' || t.trackId === 'emocional') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'perma') {
      if (onStartPERMATest) {
        onStartPERMATest();
      } else {
        const track = tracks.find((t) => t.id === 'ie' || t.trackId === 'emocional') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'tci') {
      if (onStartTCITest) {
        onStartTCITest();
      } else {
        const track = tracks.find((t) => t.id === 'temperamento' || t.trackId === 'temperamento') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'kts') {
      if (onStartKTSTest) {
        onStartKTSTest();
      } else {
        const track = tracks.find((t) => t.id === 'temperamento' || t.trackId === 'temperamento') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'reacao') {
      if (onStartReacaoTest) {
        onStartReacaoTest();
      } else {
        const track = tracks.find((t) => t.id === 'temperamento' || t.trackId === 'temperamento') || selectedTrack;
        onStartPhase(track);
      }
    } else if (testId === 'mbti_integrado') {
      const bat = getBatteryById('bat:typology_72');
      if (bat && onStartBonusBattery) {
        onStartBonusBattery(bat);
      } else {
        onStartPhase(selectedTrack);
      }
    } else if (testId === 'ipip_via_r') {
      const inst = getBonusInstrumentById('inst:ipip_via_r:v1');
      if (inst && onStartBonusInstrument) {
        onStartBonusInstrument(inst);
      } else {
        onStartPhase(selectedTrack);
      }
    } else if (testId === 'neurotemperamento') {
      const bat = getBatteryById('bat:neurotemperamento_84');
      if (bat && onStartBonusBattery) {
        onStartBonusBattery(bat);
      } else {
        onStartPhase(selectedTrack);
      }
    } else if (testId === 'eneagrama' || testId === 'enneagram') {
      if (onStartEneagramaTest) {
        onStartEneagramaTest();
      } else {
        onStartPhase(selectedTrack);
      }
    } else if (testId === 'origem_disc' || testId === 'origem-disc') {
      if (onStartOrigemDiscTest) {
        onStartOrigemDiscTest();
      } else {
        onStartPhase(selectedTrack);
      }
    } else {
      const track = tracks.find((t) => t.id === testId) || selectedTrack;
      onStartPhase(track);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 dark:bg-slate-950/85 backdrop-blur-md select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-6xl xl:max-w-7xl 2xl:max-w-[1340px] max-h-[95vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
        
        {/* ── CABEÇALHO DO MODAL: SELETOR DAS 5 DIMENSÕES E GUIA GAMIFICADA ── */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: currentDimMeta.color }}
                className="w-9 h-9 rounded-2xl text-white flex items-center justify-center shadow-md font-bold text-sm shrink-0"
              >
                {selectedTrack.icon}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
                    {isCompanyMode
                      ? `CENTRAL CORPORATIVA DE LINKS · ${companyShareContext?.companyName}`
                      : 'CENTRAL DE DESAFIOS COMET'}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {isCompanyMode
                      ? 'Explicações & Links para Colaboradores'
                      : 'Mapa de Níveis & Conquistas'}
                  </span>
                </div>

                <h2
                  style={{ fontFamily: FONT }}
                  className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight flex items-center gap-2"
                >
                  <span>
                    {currentDimMeta.name === 'Bônus'
                      ? 'Fase Bônus'
                      : `${currentDimMeta.phaseNumber}: ${currentDimMeta.name}`}
                  </span>
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Botão de alternância de Tema (Modo Claro / Modo Escuro) */}
              <button
                type="button"
                onClick={toggleTheme}
                className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/80"
                title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
                aria-label="Alternar tema claro ou escuro"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-600" />
                )}
              </button>

              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Fechar Central das Fases"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navegação entre as 5 Dimensões do Mapa */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
            {tracks.map((track) => {
              const meta = dimensionsMeta[track.trackId] || {
                name: track.trackName,
                color: track.accentColor,
              };
              const isSelected = selectedTrack.id === track.id && activeTab === 'map';
              const dimStats = isCompanyMode ? getCompanyDimStats(track.trackId) : null;
              const isCompleted = isCompanyMode
                ? Boolean(dimStats && dimStats.available > 0)
                : !!testsByType[track.id];

              return (
                <button
                  key={track.id}
                  onClick={() => {
                    setSelectedTrackId(track.id);
                    setActiveTab('map');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer border ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 border-slate-900 dark:border-white shadow-md'
                      : isCompleted
                      ? 'bg-emerald-50 dark:bg-slate-900 text-emerald-800 dark:text-slate-200 border-emerald-200 dark:border-slate-750 hover:border-emerald-300 dark:hover:border-slate-600'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span
                    style={{
                      backgroundColor: isSelected
                        ? meta.color
                        : isCompleted
                        ? '#10B981'
                        : meta.color,
                    }}
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                  />
                  <span>{meta.name}</span>

                  {isCompanyMode && dimStats ? (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded-md font-black border ${
                        dimStats.available > 0
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {dimStats.isUnlimited ? '∞' : `${dimStats.available}/${dimStats.total}`}
                    </span>
                  ) : (
                    isCompleted && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 font-black border border-emerald-200 dark:border-emerald-800/60">
                        Feito
                      </span>
                    )
                  )}
                </button>
              );
            })}

            {/* Aba de Visão Geral / Todas as Conquistas */}
            <button
              onClick={() => setActiveTab('all_overview')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                activeTab === 'all_overview'
                  ? 'bg-gradient-to-r from-[#F26522] to-amber-500 text-white border-transparent shadow-md'
                  : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {isCompanyMode ? (
                <Link2 className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>
                {isCompanyMode
                  ? `Visão Geral (${totalTracks} Áreas)`
                  : `Visão da Jornada (${completedTracksCount}/${totalTracks})`}
              </span>
            </button>
          </div>
        </div>

        {/* ── CONTEÚDO PRINCIPAL: MAPA DE NÍVEIS OU VISÃO GERAL DA JORNADA ── */}
        <div className="p-3.5 sm:p-5 lg:p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'map' ? (
            /* MAPA DE PROGRESSÃO DA DIMENSÃO ATIVA */
            <ChallengeMap
              currentUser={currentUser}
              dimensionId={
                selectedTrackId === 'bonus' || selectedTrackId === 'bonus_hub' || selectedTrack.trackId === 'bonus'
                  ? 'bonus'
                  : selectedTrack.trackId
              }
              dimensionName={currentDimMeta.name}
              dimensionColor={currentDimMeta.color}
              dimensionTagline={currentDimMeta.tagline}
              testsByType={testsByType}
              allUserTests={allUserTests}
              companyShareContext={companyShareContext}
              onStartTest={handleStartTestFromMap}
              onViewReport={onViewReport}
              onRequestUnlockTest={(testId) => {
                onClose();
                if (onRequestUnlockTest) onRequestUnlockTest(testId);
              }}
              onStartBonusInstrument={(entry) => {
                onClose();
                if (onStartBonusInstrument) onStartBonusInstrument(entry);
              }}
              onStartBonusBattery={(battery) => {
                onClose();
                if (onStartBonusBattery) onStartBonusBattery(battery);
              }}
              onViewBonusReport={(rec) => {
                onClose();
                if (onViewBonusReport) onViewBonusReport(rec);
              }}
            />
          ) : (
            /* VISÃO GERAL DAS 5 DIMENSÕES E CONQUISTAS GLOBAIS */
            <div className="space-y-6">
              
              {/* Banner da Jornada Completa */}
              <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden shadow-xs dark:shadow-lg">
                <div className="space-y-1.5 relative z-10">
                  <div className="flex items-center gap-2">
                    {isCompanyMode ? (
                      <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Trophy className="w-4 h-4 text-amber-500" />
                    )}
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                      {isCompanyMode
                        ? `Jornada Corporativa · ${companyShareContext?.companyName}`
                        : 'Conquistas da Jornada Global'}
                    </span>
                  </div>
                  <h3
                    style={{ fontFamily: FONT }}
                    className="text-lg sm:text-xl font-black text-slate-900 dark:text-white"
                  >
                    {isCompanyMode
                      ? `Central de Avaliações nas ${totalTracks} Dimensões`
                      : `Progresso nas ${totalTracks} Dimensões Humanas`}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                    {isCompanyMode
                      ? 'Explore todas as metodologias e explicações dos instrumentos disponíveis. Em cada teste com saldo ativo você gera e copia o link direto para envio ao colaborador.'
                      : 'Cada teste realizado amplia seu autoconhecimento e gera um relatório individual completo. Escolha qualquer nível para conquistar.'}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 bg-white dark:bg-slate-950/70 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                  {isCompanyMode ? (
                    <>
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                          {totalTracks}
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Dimensões
                        </div>
                      </div>
                      <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                          {companyAllStats.isUnlimited
                            ? '∞'
                            : `${companyAllStats.availableTests}/${companyAllStats.totalTests}`}
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          {companyAllStats.isUnlimited ? 'Ilimitado' : 'Com Saldo'}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                          {completedTracksCount} / {totalTracks}
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Dimensões
                        </div>
                      </div>
                      <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
                          {progressPercent}%
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Concluído
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Grade das 5 Dimensões com Seus Emblemas */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tracks.map((track, idx) => {
                  const meta = dimensionsMeta[track.trackId] || {
                    name: track.trackName,
                    color: track.accentColor,
                    tagline: track.trackDesc,
                    phaseNumber: track.phaseNumber,
                  };
                  const dimStats = isCompanyMode ? getCompanyDimStats(track.trackId) : null;
                  const isCompleted = isCompanyMode
                    ? Boolean(dimStats && dimStats.available > 0)
                    : !!testsByType[track.id];
                  const record = testsByType[track.id];

                  return (
                    <div
                      key={track.id}
                      className={`p-5 rounded-3xl border transition-all duration-300 flex flex-col justify-between gap-4 relative overflow-hidden ${
                        isCompleted
                          ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-750 shadow-xs dark:shadow-md'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-750'
                      }`}
                    >
                      {/* Borda superior de identificação */}
                      <div
                        style={{ backgroundColor: meta.color }}
                        className="absolute top-0 left-0 right-0 h-1"
                      />

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span
                            style={{ borderColor: `${meta.color}40`, color: meta.color }}
                            className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border bg-white dark:bg-slate-900"
                          >
                            {track.trackId === 'bonus'
                              ? track.phaseNumber
                              : `Nível ${String(idx + 1).padStart(2, '0')} · ${meta.name}`}
                          </span>

                          {isCompanyMode && dimStats ? (
                            dimStats.available > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                                <Link2 className="w-3 h-3" />
                                <span>
                                  {dimStats.isUnlimited
                                    ? 'Ilimitado'
                                    : `${dimStats.available}/${dimStats.total} c/ saldo`}
                                </span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                                Sem saldo
                              </span>
                            )
                          ) : isCompleted ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                              <Check className="w-3 h-3 stroke-[3]" />
                              <span>Conquistado</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 font-semibold">
                              Pendente
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3.5">
                          {(() => {
                            const dimUnlocked =
                              isCompanyMode ||
                              isCompleted ||
                              (track.trackId === 'bonus'
                                ? isTestUnlockedForUser(currentUser, 'bonus_brief_cope')
                                : AVAILABLE_TESTS.some(
                                    (t) =>
                                      t.status === 'active' &&
                                      t.dimensionId === track.trackId &&
                                      isTestUnlockedForUser(currentUser, t.id)
                                  ));
                            return (
                              <ChallengeEmblem
                                testId={track.id}
                                state={
                                  isCompleted
                                    ? 'completed'
                                    : !dimUnlocked
                                    ? 'locked'
                                    : 'available'
                                }
                                accentColor={meta.color}
                                size="sm"
                              />
                            );
                          })()}

                          <div>
                            <h4
                              style={{ fontFamily: FONT }}
                              className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight"
                            >
                              {track.testName}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                              {meta.tagline}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Ações da Dimensão */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        {isCompanyMode ? (
                          <>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>
                                ~{track.estimatedMinutes} min · {dimStats?.total || 0} testes
                              </span>
                            </span>

                            <button
                              onClick={() => {
                                setSelectedTrackId(track.id);
                                setActiveTab('map');
                              }}
                              style={{ backgroundColor: meta.color }}
                              className="px-3 py-1.5 rounded-xl font-black text-white text-xs flex items-center gap-1.5 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all"
                            >
                              <span>Abrir Testes & Links</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </>
                        ) : isCompleted && record ? (
                          <>
                            <button
                              onClick={() => {
                                onClose();
                                onViewReport(record);
                              }}
                              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Ver Relatório</span>
                            </button>

                            <button
                              onClick={() => {
                                setSelectedTrackId(track.id);
                                setActiveTab('map');
                              }}
                              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <span>Ver Mapa</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>~{track.estimatedMinutes} min</span>
                            </span>

                            <button
                              onClick={() => {
                                setSelectedTrackId(track.id);
                                setActiveTab('map');
                              }}
                              style={{ backgroundColor: meta.color }}
                              className="px-3 py-1.5 rounded-xl font-black text-white text-xs flex items-center gap-1.5 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all"
                            >
                              <span>Abrir Testes</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}
        </div>

        {/* ── RODAPÉ COM RESUMO DA JORNADA ── */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2">
            {isCompanyMode ? (
              <Link2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <Award className="w-4 h-4 text-amber-500" />
            )}
            <span className="text-slate-600 dark:text-slate-300">
              {isCompanyMode ? (
                <>
                  Links Corporativos ({companyShareContext?.companyName}):{' '}
                  <strong className="tabular-nums">
                    {companyAllStats.isUnlimited
                      ? 'Plano Ilimitado Ativo'
                      : `${companyAllStats.availableTests} de ${companyAllStats.totalTests} avaliações com saldo disponível`}
                  </strong>
                </>
              ) : (
                <>
                  Progresso da Jornada:{' '}
                  <strong className="tabular-nums">
                    {completedTracksCount} de {totalTracks}
                  </strong>{' '}
                  dimensões concluídas ({progressPercent}%)
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {isCompanyMode && companyShareContext && (
              <button
                type="button"
                onClick={companyShareContext.onGoToPlans}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Planos Empresa</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-bold transition-colors cursor-pointer border border-slate-300 dark:border-slate-700"
            >
              Fechar
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
