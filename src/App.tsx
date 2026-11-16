import React, { useEffect, useState } from 'react';
import { DiscStyle, ForcedAnswer, ProfileBreakdown, QuestionSet, Scores } from './types/disc';
import { AuthUser, CompletedTestRecord, UserRole } from './types/auth';
import { FONT, NAVY, SANS, T } from './data/discData';
import { computeFullBreakdown, computeScores, drawQuestions, getBlend, getPrimary } from './utils/scoring';
import { Timer } from './components/Timer';
import { Report } from './components/Report';
import { LoginView } from './modules/auth/LoginView';
import { AdminDashboard } from './modules/admin/AdminDashboard';
import { CompanyDashboard } from './modules/company/CompanyDashboard';
import { PersonalDashboard } from './modules/personal/PersonalDashboard';
import TemperamentResultComponent from './modules/temperamentos/original/TemperamentResultComponent';
import { ScarfResultComponent } from './modules/scarf';
import { TKIModule } from './modules/tki';
import { SEIModule } from './modules/sei';
import { BigFiveModule } from './modules/bigfive';
import { YSQModule } from './modules/ysq';
import { ApegoModule } from './modules/apego';
import { TriadeModule } from './modules/triade';
import { MentalidadeModule } from './modules/mentalidade';
import { MindsetTopModule } from './modules/mindset_top';
import { SabotadoresModule } from './modules/sabotadores';
import { AncorasModule } from './modules/ancoras';
import { IEModule } from './modules/ie';
import { DERSModule } from './modules/ders';
import { PEAPModule } from './modules/peap';
import { PERMAModule } from './modules/perma';
import { TCIModule } from './modules/tci';
import { KTSModule } from './modules/kts';
import { ReacaoModule } from './modules/reacao';
import {
  STRENGTHS_ASSESSMENT_BLOCKS,
  computeStrengthsResult,
  getDefaultStrengthsResult,
  StrengthsBlockAnswer,
  StrengthsResult,
  TalentId,
  DOMAINS_META,
  TALENTS_META,
} from './modules/strengths';
import {
  DEMO_USERS,
  getStoredCompanies,
  getStoredCurrentUser,
  saveCompletedTest,
  setStoredCurrentUser,
} from './modules/auth/authStore';
import {
  ArrowRight,
  ShieldCheck,
  Building2,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
} from 'lucide-react';

export default function App() {
  // Authentication & Role State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    return getStoredCurrentUser() || DEMO_USERS.pessoal;
  });
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Fullscreen State
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Theme State ('light' | 'dark')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem('disc_theme');
      return stored === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('disc_theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const handleThemeChange = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    try {
      localStorage.setItem('disc_theme', nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      window.dispatchEvent(new CustomEvent('themechange'));
    } catch {
      // ignore
    }
  };

  // Invited Company from URL (?empresa=empresa_nexus)
  const [invitedCompanyId, setInvitedCompanyId] = useState<string | null>(null);

  // App Views: 'dashboard' | 'assessment' | 'report'
  const [view, setView] = useState<'dashboard' | 'assessment' | 'report'>('dashboard');

  // Active Report Data (either from completed test or viewing historical record)
  const [activeReportScores, setActiveReportScores] = useState<Scores | null>(null);
  const [activeReportBreakdown, setActiveReportBreakdown] = useState<ProfileBreakdown | undefined>(undefined);
  const [activeReportName, setActiveReportName] = useState<string>('');
  const [activeReportStrengths, setActiveReportStrengths] = useState<StrengthsResult | undefined>(undefined);

  // Assessment State
  const [questions, setQuestions] = useState<QuestionSet | null>(null);
  const [phase, setPhase] = useState<'forced' | 'strengths' | 'agree'>('forced');
  const [timerOn, setTimerOn] = useState(false);

  const [forcedIdx, setForcedIdx] = useState(0);
  const [strengthsBlocks] = useState(STRENGTHS_ASSESSMENT_BLOCKS);
  const [strengthsIdx, setStrengthsIdx] = useState(0);
  const [agreeIdx, setAgreeIdx] = useState(0);

  const [forcedAns, setForcedAns] = useState<Record<string, ForcedAnswer>>({});
  const [strengthsAns, setStrengthsAns] = useState<Record<string, StrengthsBlockAnswer>>({});
  const [situAns, setSituAns] = useState<Record<string, DiscStyle | null>>({});
  const [agreeAns, setAgreeAns] = useState<Record<string, number | null>>({});

  const [participantName, setParticipantName] = useState('');
  const [participantEmail, setParticipantEmail] = useState('');
  const [animIn, setAnimIn] = useState(true);

  // Temporary selection states for current question
  const [tempMost, setTempMost] = useState<DiscStyle | null>(null);
  const [tempLeast, setTempLeast] = useState<DiscStyle | null>(null);
  const [tempMi, setTempMi] = useState<number | null>(null);
  const [tempLi, setTempLi] = useState<number | null>(null);

  // Temporary selection for Strengths phase (Likert 1-5 per statement)
  const [tempBlockRatings, setTempBlockRatings] = useState<Record<string, number>>({});


  const [tempAgree, setTempAgree] = useState<number | null>(null);
  const [activeTemperamentRecord, setActiveTemperamentRecord] = useState<CompletedTestRecord | null>(null);
  const [activeScarfRecord, setActiveScarfRecord] = useState<CompletedTestRecord | null>(null);
  const [activeTKIRecord, setActiveTKIRecord] = useState<CompletedTestRecord | null>(null);
  const [activeSEIRecord, setActiveSEIRecord] = useState<CompletedTestRecord | null>(null);
  const [activeBigFiveRecord, setActiveBigFiveRecord] = useState<CompletedTestRecord | null>(null);
  const [activeYSQRecord, setActiveYSQRecord] = useState<CompletedTestRecord | null>(null);
  const [activeApegoRecord, setActiveApegoRecord] = useState<CompletedTestRecord | null>(null);
  const [activeTriadeRecord, setActiveTriadeRecord] = useState<CompletedTestRecord | null>(null);
  const [activeMentalidadeRecord, setActiveMentalidadeRecord] = useState<CompletedTestRecord | null>(null);
  const [activeMindsetTopRecord, setActiveMindsetTopRecord] = useState<CompletedTestRecord | null>(null);
  const [activeSabotadoresRecord, setActiveSabotadoresRecord] = useState<CompletedTestRecord | null>(null);
  const [activeAncorasRecord, setActiveAncorasRecord] = useState<CompletedTestRecord | null>(null);
  const [activeIERecord, setActiveIERecord] = useState<CompletedTestRecord | null>(null);
  const [activeDERSRecord, setActiveDERSRecord] = useState<CompletedTestRecord | null>(null);
  const [activePEAPRecord, setActivePEAPRecord] = useState<CompletedTestRecord | null>(null);
  const [activePERMARecord, setActivePERMARecord] = useState<CompletedTestRecord | null>(null);
  const [activeTCIRecord, setActiveTCIRecord] = useState<CompletedTestRecord | null>(null);
  const [activeKTSRecord, setActiveKTSRecord] = useState<CompletedTestRecord | null>(null);
  const [activeReacaoRecord, setActiveReacaoRecord] = useState<CompletedTestRecord | null>(null);

  // Detect URL parameter on load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const empresaParam = params.get('empresa');
      if (empresaParam) {
        setInvitedCompanyId(empresaParam);
      }
    } catch {
      // ignore
    }
  }, []);

  // Listen to fullscreen changes to update icon state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch {
      // Fallback toggling state in case of restricted iframe permissions
      setIsFullscreen((prev) => !prev);
    }
  };

  const companies = getStoredCompanies();
  const invitedCompany = invitedCompanyId
    ? companies.find((c) => c.id === invitedCompanyId || c.accessCode === invitedCompanyId)
    : null;

  const handleLogin = (user: AuthUser) => {
    setCurrentUser(user);
    setStoredCurrentUser(user);
    setShowLoginModal(false);
    setView('dashboard');
  };

  const handleSwitchRole = (role: UserRole) => {
    const demo = DEMO_USERS[role];
    setCurrentUser(demo);
    setStoredCurrentUser(demo);
    setView('dashboard');
  };

  const handleLogout = () => {
    setShowLoginModal(true);
  };

  const slide = (fn: () => void) => {
    setAnimIn(false);
    setTimeout(() => {
      fn();
      setAnimIn(true);
    }, 180);
  };

  const anim = {
    opacity: animIn ? 1 : 0,
    transform: animIn ? 'translateY(0)' : 'translateY(8px)',
    transition: 'opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  // Start Assessment Flow
  const startAssessment = (overrideCompanyId?: string) => {
    const q = drawQuestions();
    setQuestions(q);
    setPhase('forced');
    setForcedIdx(0);
    setStrengthsIdx(0);
    setAgreeIdx(0);
    setForcedAns({});
    setStrengthsAns({});
    setSituAns({});
    setAgreeAns({});
    setTempMost(null);
    setTempLeast(null);
    setTempMi(null);
    setTempLi(null);
    setTempBlockRatings({});
    setTempAgree(null);
    setParticipantName(currentUser?.name || '');
    setTimerOn(true);
    setView('assessment');
  };

  const totalQ = 28 + strengthsBlocks.length + 15; // 28 escolhas forçadas + 12 blocos de forças + 15 likert = 55
  const doneQ =
    phase === 'forced'
      ? forcedIdx
      : phase === 'strengths'
      ? 28 + strengthsIdx
      : 28 + strengthsBlocks.length + agreeIdx;

  const submitForced = () => {
    if (!questions) return;
    const g = questions.forced[forcedIdx];
    const upd = {
      ...forcedAns,
      [g.id]: {
        most: tempMost,
        least: tempLeast,
        mi: tempMi,
        li: tempLi,
      },
    };
    setForcedAns(upd);
    setTempMost(null);
    setTempLeast(null);
    setTempMi(null);
    setTempLi(null);

    if (forcedIdx + 1 < questions.forced.length) {
      slide(() => setForcedIdx((i) => i + 1));
    } else {
      slide(() => {
        setPhase('strengths');
        setStrengthsIdx(0);
      });
    }
  };

  const submitStrengths = () => {
    const curBlock = strengthsBlocks[strengthsIdx];
    if (!curBlock) return;

    const upd = {
      ...strengthsAns,
      [curBlock.id]: { ratings: tempBlockRatings },
    };
    setStrengthsAns(upd);

    // Mapeia para situAns para alimentar a modulação do Adaptado no DISC (usando o item com maior nota no bloco)
    let highestStmt = curBlock.statements[0];
    let maxRating = -1;
    curBlock.statements.forEach((stmt) => {
      const r = tempBlockRatings[stmt.id] || 3;
      if (r > maxRating) {
        maxRating = r;
        highestStmt = stmt;
      }
    });

    if (highestStmt) {
      setSituAns((prev) => ({ ...prev, [curBlock.id]: highestStmt.discStyle }));
    }

    setTempBlockRatings({});

    if (strengthsIdx + 1 < strengthsBlocks.length) {
      slide(() => setStrengthsIdx((i) => i + 1));
    } else {
      slide(() => {
        setPhase('agree');
        setAgreeIdx(0);
      });
    }
  };

  const submitAgree = () => {
    if (!questions) return;
    const q = questions.agree[agreeIdx];
    const upd = { ...agreeAns, [q.id]: tempAgree };
    setAgreeAns(upd);
    setTempAgree(null);

    if (agreeIdx + 1 < questions.agree.length) {
      slide(() => setAgreeIdx((i) => i + 1));
    } else {
      const fullRes = computeFullBreakdown(forcedAns, situAns, upd, questions.forced);
      const s = fullRes.scores;
      const breakdown = fullRes.breakdown;
      const primary = getPrimary(s);
      const blends = getBlend(s);
      const blendKey = blends ? [blends[0], blends[1]].sort().join('') : null;

      // Calcula o resultado integrado de Força & Liderança
      const strengthsRes = computeStrengthsResult(strengthsAns, s);

      // Determine company binding
      const effectiveCompany =
        invitedCompany ||
        (currentUser?.role === 'empresa' && currentUser.companyId
          ? companies.find((c) => c.id === currentUser.companyId)
          : null);

      const finalName = participantName.trim() || currentUser?.name || 'Participante';

      // Record completed test
      const record: CompletedTestRecord = {
        id: `rec_${Date.now()}`,
        testType: 'disc',
        testTitle: 'Avaliação de Perfil DISC & Forças de Liderança',
        participantId: currentUser?.id,
        participantName: finalName,
        participantEmail: participantEmail.trim() || currentUser?.email,
        companyId: effectiveCompany?.id,
        companyName: effectiveCompany?.name,
        department: 'Geral',
        completedAt: new Date().toISOString(),
        scores: s,
        breakdown,
        primaryStyle: primary,
        blendKey,
        strengthsResult: strengthsRes,
      };

      saveCompletedTest(record);

      setActiveReportScores(s);
      setActiveReportBreakdown(breakdown);
      setActiveReportName(finalName);
      setActiveReportStrengths(strengthsRes);
      setTimerOn(false);
      slide(() => setView('report'));
    }
  };

  const handleViewHistoricalReport = (record: CompletedTestRecord) => {
    if (record.testType === 'temperamento') {
      setActiveTemperamentRecord(record);
      return;
    }
    if (record.testType === 'scarf') {
      setActiveScarfRecord(record);
      return;
    }
    if (record.testType === 'tki') {
      setActiveTKIRecord(record);
      return;
    }
    if (record.testType === 'sei') {
      setActiveSEIRecord(record);
      return;
    }
    if (record.testType === 'bigfive' || record.id.includes('bigfive')) {
      setActiveBigFiveRecord(record);
      return;
    }
    if (record.testType === 'ysq' || record.id.includes('ysq')) {
      setActiveYSQRecord(record);
      return;
    }
    if (record.testType === 'apego' || record.id.includes('apego')) {
      setActiveApegoRecord(record);
      return;
    }
    if (record.testType === 'triade' || record.id.includes('triade')) {
      setActiveTriadeRecord(record);
      return;
    }
    if (record.testType === 'mapamental' || record.id.includes('mapamental')) {
      setActiveMentalidadeRecord(record);
      return;
    }
    if (record.testType === 'mindset_top' || record.testType === 'mindset' || record.id.includes('mindsettop')) {
      setActiveMindsetTopRecord(record);
      return;
    }
    if (record.testType === 'sabotadores' || record.id.includes('sabotadores')) {
      setActiveSabotadoresRecord(record);
      return;
    }
    if (record.testType === 'ancoras' || record.id.includes('ancoras')) {
      setActiveAncorasRecord(record);
      return;
    }
    if (record.testType === 'ie' || record.id.includes('rec_ie_')) {
      setActiveIERecord(record);
      return;
    }
    if (record.testType === 'ders' || record.id.includes('rec_ders_')) {
      setActiveDERSRecord(record);
      return;
    }
    if (record.testType === 'peap' || record.id.includes('rec_peap_')) {
      setActivePEAPRecord(record);
      return;
    }
    if (record.testType === 'perma' || record.id.includes('rec_perma_')) {
      setActivePERMARecord(record);
      return;
    }
    if (record.testType === 'tci' || record.id.includes('rec_tci_')) {
      setActiveTCIRecord(record);
      return;
    }
    if (record.testType === 'kts' || record.id.includes('rec_kts_')) {
      setActiveKTSRecord(record);
      return;
    }
    if (record.testType === 'reacao' || record.id.includes('rec_reacao_')) {
      setActiveReacaoRecord(record);
      return;
    }
    setActiveReportScores(record.scores);
    setActiveReportBreakdown(record.breakdown);
    setActiveReportName(record.participantName);
    setActiveReportStrengths(record.strengthsResult || getDefaultStrengthsResult(record.scores));
    setView('report');
  };

  if (activeTemperamentRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <TemperamentResultComponent
          scores={{
            colerico: activeTemperamentRecord.scores.D ?? 0,
            sanguineo: activeTemperamentRecord.scores.I ?? 0,
            fleumatico: activeTemperamentRecord.scores.S ?? 0,
            melancolico: activeTemperamentRecord.scores.C ?? 0,
          }}
          clienteNome={activeTemperamentRecord.participantName}
          dataRealizacao={new Date(activeTemperamentRecord.completedAt).toLocaleDateString('pt-BR')}
          onBackToComet={() => setActiveTemperamentRecord(null)}
        />
      </div>
    );
  }

  if (activeScarfRecord) {
    const fallbackScores = {
      status: activeScarfRecord.scores.D ?? 0,
      relacionamento: activeScarfRecord.scores.I ?? 0,
      certeza: activeScarfRecord.scores.S ?? 0,
      justica: activeScarfRecord.scores.C ?? 0,
      autonomia: 18,
    };
    const scarfData = activeScarfRecord.scarfResult || {
      id: activeScarfRecord.id,
      name: activeScarfRecord.participantName,
      email: activeScarfRecord.participantEmail || '',
      created_at: activeScarfRecord.completedAt,
      answers: {},
      scores: fallbackScores,
      ranking: ['status', 'certeza', 'autonomia', 'relacionamento', 'justica'] as any,
    };

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <ScarfResultComponent
          data={scarfData}
          onBackToComet={() => setActiveScarfRecord(null)}
        />
      </div>
    );
  }

  if (activeTKIRecord) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 transition-colors">
        <TKIModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="result"
          initialResult={activeTKIRecord.tkiResult || null}
          onClose={() => setActiveTKIRecord(null)}
        />
      </div>
    );
  }

  if (activeSEIRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <SEIModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="result"
          initialResult={activeSEIRecord.seiResult || null}
          onClose={() => setActiveSEIRecord(null)}
        />
      </div>
    );
  }

  if (activeBigFiveRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <BigFiveModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="results"
          initialResult={activeBigFiveRecord.bigfiveResult || null}
          onClose={() => setActiveBigFiveRecord(null)}
        />
      </div>
    );
  }

  if (activeYSQRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <YSQModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeYSQRecord.ysqResult || null}
          onClose={() => setActiveYSQRecord(null)}
        />
      </div>
    );
  }

  if (activeApegoRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <ApegoModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeApegoRecord.apegoResult || null}
          onClose={() => setActiveApegoRecord(null)}
        />
      </div>
    );
  }

  if (activeTriadeRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <TriadeModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeTriadeRecord.triadeResult || null}
          onClose={() => setActiveTriadeRecord(null)}
        />
      </div>
    );
  }

  if (activeMentalidadeRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <MentalidadeModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeMentalidadeRecord.mapaMentalResult || null}
          onClose={() => setActiveMentalidadeRecord(null)}
        />
      </div>
    );
  }

  if (activeMindsetTopRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <MindsetTopModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeMindsetTopRecord.mindsetTopResult || null}
          onClose={() => setActiveMindsetTopRecord(null)}
        />
      </div>
    );
  }

  if (activeSabotadoresRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <SabotadoresModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="results"
          initialResult={activeSabotadoresRecord.sabotadoresResult || null}
          onClose={() => setActiveSabotadoresRecord(null)}
        />
      </div>
    );
  }

  if (activeAncorasRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <AncorasModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="result"
          initialResult={activeAncorasRecord.ancorasResult || null}
          onClose={() => setActiveAncorasRecord(null)}
        />
      </div>
    );
  }

  if (activeIERecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <IEModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeIERecord.ieResult || null}
          onClose={() => setActiveIERecord(null)}
        />
      </div>
    );
  }

  if (activeDERSRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <DERSModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeDERSRecord.dersResult || null}
          onClose={() => setActiveDERSRecord(null)}
        />
      </div>
    );
  }

  if (activePEAPRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <PEAPModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activePEAPRecord.peapResult || null}
          onClose={() => setActivePEAPRecord(null)}
        />
      </div>
    );
  }

  if (activePERMARecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <PERMAModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activePERMARecord.permaResult || null}
          onClose={() => setActivePERMARecord(null)}
        />
      </div>
    );
  }

  if (activeTCIRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <TCIModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeTCIRecord.tciResult || null}
          onClose={() => setActiveTCIRecord(null)}
        />
      </div>
    );
  }

  if (activeKTSRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <KTSModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeKTSRecord.ktsResult || null}
          onClose={() => setActiveKTSRecord(null)}
        />
      </div>
    );
  }

  if (activeReacaoRecord) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
        <ReacaoModule
          currentUser={currentUser || DEMO_USERS.pessoal}
          initialViewMode="report"
          initialResult={activeReacaoRecord.reacaoResult || null}
          onClose={() => setActiveReacaoRecord(null)}
        />
      </div>
    );
  }

  // If user requested login screen
  if (showLoginModal) {
    return (
      <LoginView
        onLogin={handleLogin}
        onCancel={() => setShowLoginModal(false)}
        initialRole={currentUser?.role || 'pessoal'}
        invitedCompanyName={invitedCompany?.name}
      />
    );
  }

  return (
    <div style={{ fontFamily: SANS }} className="min-h-screen bg-[#F7F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* ── TOP MULTI-MODULE NAVBAR (STICKY NO TOPO - 56px) ── */}
      <nav style={{ background: NAVY }} className="sticky top-0 z-50 px-4 md:px-8 h-[56px] min-h-[56px] text-white flex items-center justify-between shadow-lg print:hidden backdrop-blur-md">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div
            onClick={() => setView('dashboard')}
            className="flex items-center cursor-pointer hover:opacity-90 transition-opacity py-1"
          >
            <img
              src="/logo.png"
              alt="Assessment COMET"
              className="h-8 sm:h-9 md:h-10 w-auto object-contain shrink-0"
            />
          </div>

          <div className="flex items-center gap-1.5 ml-1">
            {/* Botão de expandir e recolher tela */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 sm:p-2 rounded-xl text-white/75 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer border border-white/15 flex items-center justify-center shadow-xs"
              title={isFullscreen ? 'Recolher tela' : 'Expandir tela'}
              aria-label={isFullscreen ? 'Recolher tela' : 'Expandir tela'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 text-white" />
              ) : (
                <Maximize2 className="w-4 h-4 text-white" />
              )}
            </button>

            {/* Botão de Modo Claro / Modo Escuro */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-xl text-white/75 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer border border-white/15 flex items-center justify-center shadow-xs"
              title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              aria-label={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Módulos Selector & User Account */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Module Switcher Pill Buttons */}
          <div className="hidden md:flex items-center bg-white/10 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => handleSwitchRole('pessoal')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentUser?.role === 'pessoal'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Pessoal</span>
            </button>
            <button
              onClick={() => handleSwitchRole('empresa')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentUser?.role === 'empresa'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Empresa</span>
            </button>
            <button
              onClick={() => handleSwitchRole('admin')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentUser?.role === 'admin'
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>

          {/* Current User Badge & Login / Change Account */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white transition-all cursor-pointer"
            title="Alternar módulo ou fazer login com outra conta"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="font-semibold max-w-[120px] truncate hidden sm:inline">
              {currentUser?.name || 'Entrar'}
            </span>
            <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md bg-white/15">
              {currentUser?.role === 'admin' ? 'Master' : currentUser?.role === 'empresa' ? 'Empresa' : 'Pessoal'}
            </span>
            <ChevronDown className="w-3 h-3 text-white/50" />
          </button>
        </div>
      </nav>

      {/* ── VIEW ROUTER ── */}
      <main className="flex-1">
        {/* VIEW 1: REPORT VIEW */}
        {view === 'report' && activeReportScores && (
          <div className="max-w-5xl mx-auto px-4 pb-12">
            <div className="mb-4 print:hidden">
              <button
                onClick={() => setView('dashboard')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 cursor-pointer shadow-2xs transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao Painel do Módulo</span>
              </button>
            </div>
            <Report
              scores={activeReportScores}
              breakdown={activeReportBreakdown}
              name={activeReportName}
              onRetake={() => startAssessment()}
              strengthsResult={activeReportStrengths}
            />
          </div>
        )}

        {/* VIEW 2: DASHBOARD VIEW (ADMIN / EMPRESA / PESSOAL) */}
        {view === 'dashboard' && (
          <>
            {currentUser?.role === 'admin' && (
              <AdminDashboard
                currentUser={currentUser}
                onViewReport={handleViewHistoricalReport}
                onStartTest={() => startAssessment()}
              />
            )}

            {currentUser?.role === 'empresa' && (
              <CompanyDashboard
                currentUser={currentUser}
                onViewReport={handleViewHistoricalReport}
                onStartTestAsEmployee={() => startAssessment(currentUser.companyId)}
              />
            )}

            {currentUser?.role === 'pessoal' && (
              <PersonalDashboard
                currentUser={currentUser}
                onStartDiscTest={() => startAssessment()}
                onViewReport={handleViewHistoricalReport}
                invitedCompanyName={invitedCompany?.name}
                onLogout={handleLogout}
              />
            )}
          </>
        )}

        {/* VIEW 3: ASSESSMENT FLOW (ESTILO MODERNO IMAGEM 5) */}
        {view === 'assessment' && questions && (
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-16">
            {/* Header Superior Moderno */}
            <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo.png"
                    alt="Assessment COMET"
                    className="h-10 sm:h-12 md:h-13 w-auto object-contain"
                  />
                  <div className="hidden sm:block">
                    <div className="text-xs font-bold text-white tracking-wide flex items-center gap-2">
                      <span className="text-emerald-400 font-semibold">Força & Liderança</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Questão <strong>{doneQ + 1}</strong> de <strong>{totalQ}</strong> · <span className="text-emerald-300 font-bold">{Math.round((doneQ / totalQ) * 100)}% Concluído</span>
                    </div>
                  </div>
                </div>

                {/* Timer & Botão Sair */}
                <div className="flex items-center gap-3">
                  <Timer started={timerOn} onExpire={() => {}} />
                  <button
                    onClick={() => setView('dashboard')}
                    className="text-slate-400 hover:text-white text-xs underline cursor-pointer transition-colors"
                  >
                    Sair
                  </button>
                </div>
              </div>

              {/* Barra de Progresso Fina */}
              <div className="w-full h-1.5 bg-slate-800">
                <div
                  className="h-full bg-linear-to-r from-emerald-500 to-teal-400 transition-all duration-300 shadow-xs"
                  style={{ width: `${(doneQ / totalQ) * 100}%` }}
                />
              </div>
            </header>

            {/* Banner de Orientação Intuitiva (Estilo Imagem 5) */}
            <div className="bg-slate-100 dark:bg-slate-900/60 border-b border-slate-200/70 dark:border-slate-800 px-4 py-2 text-center text-xs text-slate-600 dark:text-slate-400 font-medium">
              🧭 <strong>Resposta por primeira intuição</strong> · Avaliação integrada de perfil comportamental e forças de liderança
            </div>

            {/* Container Principal do Questionário */}
            <div className="py-8 md:py-12 px-4 max-w-3xl mx-auto">
              <div
                style={anim}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl border border-slate-200/80 dark:border-slate-800 space-y-6"
              >
                {/* ============================================================== */}
                {/* FASE 1: ESCOLHA FORÇADA (28 TELAS DISC DETERMINANTES)          */}
                {/* ============================================================== */}
                {phase === 'forced' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-indigo-600 text-white text-[11px] font-bold px-3 py-1 rounded-md tracking-wider uppercase">
                          Etapa 1 de 3 · Escolha Forçada
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                          Pergunta {forcedIdx + 1} de 28
                        </span>
                      </div>

                      <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight mb-2">
                        Qual palavra é <span className="text-emerald-600 dark:text-emerald-400">MAIS</span> parecida com você — e qual é a <span className="text-rose-600 dark:text-rose-400">MENOS</span>?
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Selecione exatamente 1 <strong>Mais</strong> e 1 <strong>Menos</strong>. Cada palavra só pode ser selecionada uma vez.
                      </p>
                    </div>

                    {/* Grade de 4 Opções A, B, C, D (Estilo Imagem 5) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {questions.forced[forcedIdx].words.map((w, p) => {
                        const isMost = tempMost === w.s || tempMi === p;
                        const isLeast = tempLeast === w.s || tempLi === p;
                        const letter = String.fromCharCode(65 + p);

                        return (
                          <div
                            key={`${w.s}-${p}`}
                            className={`rounded-2xl p-5 border-2 transition-all duration-150 flex flex-col justify-between gap-4 ${
                              isMost
                                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-xs'
                                : isLeast
                                ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 shadow-xs'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                                  isMost
                                    ? 'bg-emerald-600 text-white'
                                    : isLeast
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {letter}
                              </span>
                              <span className="text-lg font-bold text-slate-900 dark:text-white">
                                {w.w}
                              </span>
                            </div>

                            <div className="flex gap-2.5 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isMost) {
                                    setTempMost(null);
                                    setTempMi(null);
                                  } else {
                                    if (tempLeast === w.s || tempLi === p) {
                                      setTempLeast(null);
                                      setTempLi(null);
                                    }
                                    setTempMost(w.s);
                                    setTempMi(p);
                                  }
                                }}
                                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                  isMost
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200/60 dark:border-emerald-800/60'
                                }`}
                              >
                                {isMost ? '✓ Mais' : '+ Mais'}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (isLeast) {
                                    setTempLeast(null);
                                    setTempLi(null);
                                  } else {
                                    if (tempMost === w.s || tempMi === p) {
                                      setTempMost(null);
                                      setTempMi(null);
                                    }
                                    setTempLeast(w.s);
                                    setTempLi(p);
                                  }
                                }}
                                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                  isLeast
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200/60 dark:border-rose-800/60'
                                }`}
                              >
                                {isLeast ? '✓ Menos' : '- Menos'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Faixa Inferior de Seleção e Avanço (Estilo Imagem 5) */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-400 font-semibold">Seleção:</span>
                        <span
                          className={`px-3 py-1 rounded-lg font-bold ${
                            tempMost
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                          }`}
                        >
                          Mais: {tempMi !== null ? questions.forced[forcedIdx].words[tempMi]?.w : 'Pendente'}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-lg font-bold ${
                            tempLeast
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                          }`}
                        >
                          Menos: {tempLi !== null ? questions.forced[forcedIdx].words[tempLi]?.w : 'Pendente'}
                        </span>
                      </div>

                      <button
                        disabled={!Boolean(tempMost && tempLeast && tempMost !== tempLeast)}
                        onClick={submitForced}
                        className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                          tempMost && tempLeast && tempMost !== tempLeast
                            ? 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer shadow-lg hover:shadow-xl'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Avançar →
                      </button>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* FASE 2: BLOCOS DE FORÇA & LIDERANÇA (12 BLOCOS / T1-T12)       */}
                {/* ============================================================== */}
                {/* FASE 2: BLOCOS DE FORÇA & LIDERANÇA (LIKERT 1-5 POR AFIRMAÇÃO) */}
                {/* ============================================================== */}
                {phase === 'strengths' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-md tracking-wider uppercase">
                          Etapa 2 de 3 · Força & Liderança
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                          Bloco {strengthsIdx + 1} de {strengthsBlocks.length}
                        </span>
                      </div>

                      <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight mb-2">
                        Avalie cada afirmação abaixo conforme o seu grau de identificação.
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {strengthsBlocks[strengthsIdx].title} · Avalie de 1 (Discordo Totalmente) a 5 (Concordo Totalmente).
                      </p>
                    </div>

                    {/* Grade de 4 Afirmações com Escala Likert 1-5 */}
                    <div className="space-y-4">
                      {strengthsBlocks[strengthsIdx].statements.map((stmt, p) => {
                        const currentVal = tempBlockRatings[stmt.id];
                        const letter = String.fromCharCode(65 + p);

                        return (
                          <div
                            key={stmt.id}
                            className="rounded-2xl p-4 sm:p-5 border-2 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                          >
                            <div className="flex items-start gap-3.5">
                              <span className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                                {letter}
                              </span>
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                                {stmt.text}
                              </p>
                            </div>

                            <div className="grid grid-cols-5 gap-1.5 pt-1">
                              {[
                                { v: 1, label: 'Discordo Totalmente' },
                                { v: 2, label: 'Discordo' },
                                { v: 3, label: 'Neutro' },
                                { v: 4, label: 'Concordo' },
                                { v: 5, label: 'Concordo Totalmente' },
                              ].map((opt) => {
                                const isSelected = currentVal === opt.v;
                                return (
                                  <button
                                    key={opt.v}
                                    type="button"
                                    onClick={() => setTempBlockRatings((prev) => ({ ...prev, [stmt.id]: opt.v }))}
                                    className={`py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-center gap-1 border ${
                                      isSelected
                                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                                    }`}
                                  >
                                    <span className="text-sm font-black">{opt.v}</span>
                                    <span className="text-[9px] truncate max-w-full hidden sm:block">{opt.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Faixa Inferior de Progresso e Avanço */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="text-xs text-slate-500 font-semibold">
                        {strengthsBlocks[strengthsIdx].statements.filter((s) => tempBlockRatings[s.id]).length} de 4 afirmações avaliadas neste bloco
                      </div>

                      <button
                        disabled={!strengthsBlocks[strengthsIdx].statements.every((s) => tempBlockRatings[s.id])}
                        onClick={submitStrengths}
                        className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                          strengthsBlocks[strengthsIdx].statements.every((s) => tempBlockRatings[s.id])
                            ? 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer shadow-lg hover:shadow-xl'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Avançar →
                      </button>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* FASE 3: ESCALA DE AUTOAVALIAÇÃO / LIKERT (15 AFIRMAÇÕES)      */}
                {/* ============================================================== */}
                {phase === 'agree' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-amber-600 text-white text-[11px] font-bold px-3 py-1 rounded-md tracking-wider uppercase">
                          Etapa 3 de 3 · Autoavaliação
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                          Afirmação {agreeIdx + 1} de 15
                        </span>
                      </div>

                      <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed mb-4 italic">
                        "{questions.agree[agreeIdx].stmt}"
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        O quanto esta afirmação descreve você com precisão? Selecione na escala de 1 a 5.
                      </p>
                    </div>

                    {/* Escala Likert de 1 a 5 estilizada */}
                    <div className="grid grid-cols-5 gap-2 sm:gap-3">
                      {[1, 2, 3, 4, 5].map((v) => {
                        const sel = tempAgree === v;
                        const rColors = ['#C0392B', '#E67E22', '#64748b', '#10b981', '#1E8449'];
                        const rLabels = ['Discordo\nTotalmente', 'Discordo', 'Neutro', 'Concordo', 'Concordo\nTotalmente'];
                        const btnColor = rColors[v - 1];

                        return (
                          <div
                            key={v}
                            onClick={() => setTempAgree(v)}
                            style={{
                              backgroundColor: sel ? btnColor : undefined,
                              borderColor: sel ? btnColor : undefined,
                            }}
                            className={`text-center cursor-pointer py-4 px-2 rounded-2xl border-2 transition-all duration-150 flex flex-col items-center justify-center ${
                              sel
                                ? 'text-white shadow-md'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <div className={`text-2xl sm:text-3xl font-extrabold mb-1 ${sel ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                              {v}
                            </div>
                            <div className={`text-[10px] sm:text-[11px] font-bold whitespace-pre-line leading-tight text-center ${sel ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                              {rLabels[v - 1]}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Faixa Inferior de Avanço */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <span className="text-xs text-slate-400 font-medium">
                        {tempAgree !== null ? `Nota selecionada: ${tempAgree}` : 'Selecione uma nota na escala acima'}
                      </span>

                      <button
                        disabled={tempAgree === null}
                        onClick={submitAgree}
                        className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                          tempAgree !== null
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-lg hover:shadow-xl'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {agreeIdx + 1 < questions.agree.length ? 'Avançar →' : 'Gerar Relatório Completo →'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
