import React, { useEffect, useState } from 'react';
import { CompanyPlan, LeadPackage, UserRole } from '../../types/auth';
import { AVAILABLE_TESTS, CORE_TESTS, DIMENSIONS_ORDER, getTestDefinition } from '../tests/registry';
import { CATEGORY_META, getRunnableBonusCatalogEntries } from '../bonus/data/catalog';
import {
  calculateCashDiscountPrice,
  calculateInstallmentValue,
  getCompanyPlans,
  getLeadPackages,
  LICENSING_EVENT,
} from '../auth/licensingStore';
import { FONT, NAVY, SANS } from '../../data/discData';
import { CometBrandLogo } from '../../components/CometBrandLogo';
import { LandingConciergeQuiz } from './LandingConciergeQuiz';
import heroStudioImg from '../../assets/images/comet_hero_assessment_1797134978348.jpg';
import teamSynergyImg from '../../assets/images/comet_team_synergy_1797134978651.jpg';
import advisorySessionImg from '../../assets/images/comet_autonomous_advisory_1797134980002.jpg';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Check,
  Compass,
  FileBarChart2,
  Layers,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Moon,
  Route,
  ShieldCheck,
  Stethoscope,
  Sun,
  User,
  UserCheck,
  Users,
} from 'lucide-react';

interface LandingPageProps {
  onEnterLogin: (preferredRole?: UserRole) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const FLAGSHIP_PERSONAL_IDS = new Set([
  'comet_one',
  'comet_selection',
  'comet_five',
  'comet_imersao',
  'comet_infinity',
]);

const DIMENSION_DESCRIPTIONS: Record<string, string> = {
  comportamento:
    'Mapeia ação visível, comunicação, reação a ameaças sociais (SCARF), gestão de conflitos (TKI), competências executivas de liderança (13 instrumentos Northouse) e preferência cognitiva (MBTI Integrado).',
  origem:
    'Investiga traços estruturais da personalidade (Big Six / OCEAN-H), esquemas iniciais desadaptativos (YSQ-S3), estilo de apego adulto, traços táticos (SD3) e referências familiares até os 18 anos (ORIGEM DISC).',
  mentalidade:
    'Analisa dominância cerebral integrada ao SEI 360° (VARK, Kolb e Gardner), mentalidade de crescimento, sabotadores mentais com consciência atencional (MAAS), carreira (P³) e as 24 forças de caráter (VIA).',
  emocional:
    'Avalia inteligência emocional aplicada, dificuldades de regulação emocional (DERS-36) com autorregulação executiva, positividade e capital psicológico (PEAP), florescimento (PERMA) e dinâmica de personalidade no Eneagrama.',
  temperamento:
    'Reúne os 4 temperamentos clássicos com leitura cromática Typix, inventário psicobiológico de Cloninger (TCI), papéis de Keirsey (KTS-II), padrão de reação à frustração e perfil neurotemperamental (BIS/BAS).',
};

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterLogin,
  theme,
  onToggleTheme,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const [leadPackages, setLeadPackages] = useState<LeadPackage[]>(() =>
    getLeadPackages().filter((p) => p.active)
  );
  const [companyPlans, setCompanyPlans] = useState<CompanyPlan[]>(() =>
    getCompanyPlans().filter((p) => p.active)
  );
  const [selectedDim, setSelectedDim] = useState<string>('comportamento');
  const [plansFilter, setPlansFilter] = useState<'todos' | 'pessoal' | 'empresa'>('todos');
  const [showDimensionTrails, setShowDimensionTrails] = useState<boolean>(true);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const syncPlans = () => {
      setLeadPackages(getLeadPackages().filter((p) => p.active));
      setCompanyPlans(getCompanyPlans().filter((p) => p.active));
    };
    window.addEventListener(LICENSING_EVENT, syncPlans);
    return () => window.removeEventListener(LICENSING_EVENT, syncPlans);
  }, []);

  const bonusEntries = getRunnableBonusCatalogEntries().filter((e) => !e.isCorePromoted);
  const bonusSelfCount = bonusEntries.filter((e) => e.library === 'self_knowledge').length;
  const bonusProCount = bonusEntries.filter((e) => e.library === 'professional').length;

  const flagshipPersonalPlans = leadPackages.filter((p) => FLAGSHIP_PERSONAL_IDS.has(p.id));
  const areaTrailPersonalPlans = leadPackages.filter((p) => !FLAGSHIP_PERSONAL_IDS.has(p.id));

  const activeDimTests =
    selectedDim === 'bonus'
      ? []
      : AVAILABLE_TESTS.filter((t) => t.dimensionId === selectedDim && t.status === 'active');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      id="topo"
      style={{ fontFamily: SANS }}
      className="min-h-dvh bg-[#F7F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors"
    >
      {/* ── TOP BAR (STRICT 3-ZONE CONTRACT) ── */}
      <header
        style={{ background: NAVY }}
        className="sticky top-0 z-50 h-16 px-4 sm:px-8 border-b border-white/10 text-white"
      >
        <div className="max-w-[1280px] mx-auto h-full flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (single line, no descriptor/badges) */}
          <a
            href="#topo"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <CometBrandLogo
              variant="compact"
              tone="dark"
              className="h-9 sm:h-10 w-auto shrink-0"
            />
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-white/80">
            <a
              href="#sistema"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sistema');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              O Sistema
            </a>
            <a
              href="#publicos"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('publicos');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Para Quem É
            </a>
            <a
              href="#dimensoes"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('dimensoes');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              5 Dimensões
            </a>
            <a
              href="#guia-testes"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('guia-testes');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Guia de Testes
            </a>
            <a
              href="#planos"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('planos');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Planos
            </a>
          </nav>

          {/* Zone 3: Primary CTA + Expand/Collapse Screen */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onEnterLogin('pessoal')}
              className="px-4 py-2 rounded-lg bg-[#F26522] hover:bg-[#d95619] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
            >
              <span>Entrar no Sistema</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer border border-white/15 flex items-center justify-center shrink-0"
                title={isFullscreen ? 'Recolher tela' : 'Expandir tela'}
                aria-label={isFullscreen ? 'Recolher tela' : 'Expandir tela'}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4 text-white" />
                ) : (
                  <Maximize2 className="w-4 h-4 text-white" />
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ── SECTION 1: HERO SPLIT + FULL-WIDTH KPI STRIP ── */}
        <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Column: Value Proposition */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide">
                  <span>Avaliação Humana Integrada</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>25 Testes Centrais</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>20 Módulos Bônus</span>
                </div>

                <h1
                  style={{ fontFamily: FONT, textWrap: 'balance' }}
                  className="text-[2.25rem] sm:text-[2.9rem] lg:text-[3.35rem] font-normal leading-[1.08] tracking-tight text-slate-900 dark:text-white"
                >
                  Diagnóstico comportamental, cognitivo e emocional em uma única plataforma.
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  O Assessment COMET organiza instrumentos científicos de perfil comportamental,
                  personalidade, mentalidade, emoções e temperamento em relatórios claros para
                  autoconhecimento individual, gestão de times em empresas e atendimentos de
                  profissionais liberais e autônomos.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onEnterLogin('pessoal')}
                    className="px-6 py-3 rounded-lg bg-[#F26522] hover:bg-[#d95619] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
                  >
                    <span>Acessar Plataforma e Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <a
                    href="#planos"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('planos');
                    }}
                    className="px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    Conheça nossos planos
                  </a>

                  <a
                    href="#guia-testes"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('guia-testes');
                    }}
                    className="text-xs sm:text-sm font-semibold text-[#F26522] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Descubra por qual teste começar ›
                  </a>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1.5">
                  <span>Relatórios imediatos em tela e impressão A4</span>
                  <span aria-hidden="true">·</span>
                  <span>Links corporativos exclusivos por colaborador</span>
                  <span aria-hidden="true">·</span>
                  <span>Controle de tempo e validade de aplicação</span>
                </div>
              </div>

              {/* Right Column: Dominant 16:9 Architectural Studio Visual */}
              <div className="lg:col-span-6 flex">
                <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 relative min-h-[280px] sm:min-h-[360px] lg:min-h-[440px]">
                  {!imgErrors.hero ? (
                    <img
                      src={heroStudioImg}
                      alt="Sala executiva de análise comportamental e relatórios Assessment COMET"
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({ ...prev, hero: true }))}
                      className="w-full h-full object-cover lg:h-full"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0F0C29] via-slate-900 to-slate-800 flex flex-col items-center justify-center p-8 text-center text-white">
                      <Compass className="w-12 h-12 text-[#F26522] mb-3" />
                      <div style={{ fontFamily: FONT }} className="text-2xl">
                        Assessment COMET
                      </div>
                      <p className="text-sm text-slate-300 mt-1 max-w-sm">
                        Plataforma integrada de mapeamento humano nas 5 dimensões estruturais.
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-6 text-white">
                    <div className="text-xs font-medium text-white/80">
                      Visão 360° individual e organizacional
                    </div>
                    <div className="text-sm sm:text-base font-semibold mt-0.5">
                      Do DISC inicial ao cruzamento de liderança, emoções e perfil cognitivo.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Summary Row Below Hero Split */}
            <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200/70 dark:border-orange-900/50 text-[#F26522] flex items-center justify-center shrink-0 mt-0.5">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-none">
                    {CORE_TESTS.length}
                  </div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1.5">
                    Testes Principais
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    5 instrumentos estruturais em cada uma das 5 dimensões centrais.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-none">
                    {bonusEntries.length}
                  </div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1.5">
                    Módulos na Área Bônus
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {bonusSelfCount} de autoconhecimento e {bonusProCount} escalas técnicas CRP/CRM.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Route className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-none">
                    6 Fases
                  </div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1.5">
                    Trilha Progressiva
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Jornada guiada com salvamento bloco a bloco e painel de resultados.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-none">
                    3 Perfis
                  </div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1.5">
                    Ambientes Dedicados
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Painéis específicos para Pessoal, Empresas e Administração Master.
                  </p>
                </div>
              </div>
            </div>

            {/* Para Quem É - Faixa Direta com Ícones */}
            <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#F26522]">
                  Para quem é o Assessment COMET
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Selecione seu perfil para explorar os recursos dedicados
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('publico-pessoal')}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-950/60 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors cursor-pointer flex items-start gap-3.5 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">
                      Para mim
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Autoconhecimento, carreira, emoções e plano de desenvolvimento pessoal.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('publico-empresa')}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-950/60 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors cursor-pointer flex items-start gap-3.5 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                      Para Empresa
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      RH, lideranças, gestão de times, interrelações e contratação com dados.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('publico-profissionais')}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-950/60 hover:border-[#F26522] transition-colors cursor-pointer flex items-start gap-3.5 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-orange-100 dark:bg-orange-950 text-[#F26522] flex items-center justify-center shrink-0">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#F26522] transition-colors">
                      Profissional Liberal
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Psicólogos, médicos e especialistas (CRP/CRM) com escalas técnicas clínicas.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('publico-profissionais')}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-950/60 hover:border-amber-500 transition-colors cursor-pointer flex items-start gap-3.5 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                      Autônomo
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Psicanalistas, coaches, mentores e consultores para devolutivas em sessão.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 2: COMO O SISTEMA FUNCIONA ── */}
        <section id="sistema" className="py-14 lg:py-20 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <div className="max-w-2xl space-y-3 mb-10">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#F26522]">
                Arquitetura da Plataforma
              </div>
              <h2
                style={{ fontFamily: FONT, textWrap: 'balance' }}
                className="text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white"
              >
                Como o Assessment COMET transforma respostas em leitura prática.
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Cada avaliação segue um protocolo padronizado de aplicação, validação temporal e
                síntese gráfica — evitando devolutivas genéricas ou planilhas soltas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                <div className="text-sm font-semibold text-[#F26522] font-mono tabular-nums">
                  01. Acesso & Convites
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Entrada direta ou link corporativo exclusivo
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Pessoas acessam sua trilha individual no painel Pessoal. Empresas geram URLs
                  padrão por teste para o colaborador responder com cadastro vinculado diretamente à
                  organização e ao departamento.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                <div className="text-sm font-semibold text-[#F26522] font-mono tabular-nums">
                  02. Aplicação Segura
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Blocos estruturados e validação de tempo
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Testes extensos são divididos em blocos claros com navegação por questão,
                  salvamento progressivo e verificação de tempo mínimo e máximo para preservar a
                  consistência psicométrica das respostas.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                <div className="text-sm font-semibold text-[#F26522] font-mono tabular-nums">
                  03. Relatórios & Cruzamentos
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Devolutiva imediata com integração entre escalas
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Ao concluir, o sistema gera gráficos radiais, comparativos entre perfil natural e
                  adaptado, cruzamentos inéditos (como Dominância Cerebral × SEI 360°, Sabotadores ×
                  MAAS e DERS × Autorregulação) e histórico organizado por área.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 3: PARA QUEM É (AUTOCONHECIMENTO, EMPRESAS, AUTÔNOMOS) ── */}
        <section
          id="publicos"
          className="py-14 lg:py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-14">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#F26522]">
                Para Quem É o Sistema
              </div>
              <h2
                style={{ fontFamily: FONT, textWrap: 'balance' }}
                className="text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white"
              >
                Projetado para três jornadas complementares de uso.
              </h2>
            </div>

            {/* Público 1: Autoconhecimento Individual */}
            <div
              id="publico-pessoal"
              className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 bg-[#F7F8FC] dark:bg-slate-950/60"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                    01 · Uso Individual e Carreira
                  </div>
                  <h3
                    style={{ fontFamily: FONT }}
                    className="text-2xl sm:text-3xl font-normal text-slate-900 dark:text-white"
                  >
                    Autoconhecimento profundo com clareza prática.
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    Para quem deseja compreender como decide, comunica, aprende, reage sob pressão e
                    alinha seus talentos à carreira e aos relacionamentos — sem jargões confusos.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onEnterLogin('pessoal')}
                      className="px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span>Acessar Módulo Pessoal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#F26522]" />
                      <span>Mapa das 6 Fases</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Acompanhe sua evolução passo a passo em Comportamento, Origem, Mentalidade,
                      Emocional, Temperamento e Área Bônus em um painel visual unificado.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileBarChart2 className="w-4 h-4 text-[#F26522]" />
                      <span>Relatórios com PDI</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Cada relatório entrega pontos fortes, zonas de risco, leitura de forças de
                      caráter (VIA), vocação profissional (P³) e plano de desenvolvimento pessoal.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#F26522]" />
                      <span>Cruzamentos Cognitivos</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Veja como sua dominância cerebral dialoga com seus estilos de aprendizagem SEI
                      360°, ou como sua atenção plena (MAAS) modera seus sabotadores internos.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#F26522]" />
                      <span>Histórico Vitalício</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Consulte qualquer avaliação concluída a qualquer momento, filtre por área e
                      imprima versões limpas para acompanhamento pessoal ou terapêutico.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Público 2: Empresas, RH e Lideranças */}
            <div
              id="publico-empresa"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
            >
              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 min-h-[260px]">
                {!imgErrors.team ? (
                  <img
                    src={teamSynergyImg}
                    alt="Time corporativo analisando relatórios comportamentais e interrelações"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, team: true }))}
                    className="w-full h-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <Users className="w-10 h-10 text-emerald-600 mb-2" />
                    <span className="text-sm font-semibold">Gestão de Times e RH</span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  02 · Empresas, Diretoria e Recursos Humanos
                </div>
                <h3
                  style={{ fontFamily: FONT, textWrap: 'balance' }}
                  className="text-2xl sm:text-3xl font-normal text-slate-900 dark:text-white"
                >
                  Contrate, aloque e desenvolva times com base em dados comportamentais.
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Um painel corporativo completo para acompanhar colaboradores, distribuir créditos
                  por avaliação e visualizar a dinâmica coletiva da organização.
                </p>

                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 pt-1">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>
                      <strong>Links padrão por teste:</strong> envie o link exclusivo da empresa ao
                      colaborador e acompanhe automaticamente os créditos utilizados.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>
                      <strong>Avaliação DISC do Time e Interrelações:</strong> comece mapeando
                      sinergia pelo DISC e ganhe camadas extras de precisão conforme SCARF, TKI,
                      Big Six e Temperamentos são adicionados.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>
                      <strong>Radar de Competência em Liderança:</strong> avalie gestores e sucessores
                      nos 13 instrumentos de Northouse em 6 macro-áreas de liderança.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>
                      <strong>Organização por colaborador e área:</strong> localize rapidamente
                      qualquer relatório com busca por nome e filtros por dimensão.
                    </span>
                  </li>
                </ul>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onEnterLogin('empresa')}
                    className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Acessar Portal Empresa</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Público 3: Profissionais Liberais & Autônomos */}
            <div
              id="publico-profissionais"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
            >
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5 order-2 lg:order-1">
                <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  03 · Profissionais Liberais e Autônomos (Psicólogos, Psicanalistas, Coaches e Médicos)
                </div>
                <h3
                  style={{ fontFamily: FONT, textWrap: 'balance' }}
                  className="text-2xl sm:text-3xl font-normal text-slate-900 dark:text-white"
                >
                  Portfólio psicométrico pronto para atendimentos clínicos, mentorias e consultorias.
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Substitua formulários dispersos por uma infraestrutura única que entrega escores
                  calculados, faixas normativas e relatórios estruturados para suas sessões.
                </p>

                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 pt-1">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#F26522] shrink-0 mt-1" />
                    <span>
                      <strong>Biblioteca Profissional (CRP/CRM) na Área Bônus:</strong> inclui
                      escalas técnicas reconhecidas de rastreio e qualidade de vida como PHQ-9,
                      GAD-7, DASS-21, ASRS-6, PCL-5, CBI e WHOQOL-BREF.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#F26522] shrink-0 mt-1" />
                    <span>
                      <strong>Atendimento de carreira e liderança:</strong> combine P³ (RIASEC,
                      CABIN e Âncoras de Schein), DISC, MBTI Integrado e Sabotadores + MAAS com
                      clientes individuais.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#F26522] shrink-0 mt-1" />
                    <span>
                      <strong>Devolutiva visual pronta para sessão:</strong> abra os relatórios em
                      tela durante a consulta ou exporte via impressão A4 para entregar ao cliente.
                    </span>
                  </li>
                </ul>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('planos')}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <UserCheck className="w-4 h-4 text-[#F26522]" />
                    <span>Ver Planos para Atendimento Autônomo</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 min-h-[260px] order-1 lg:order-2">
                {!imgErrors.advisory ? (
                  <img
                    src={advisorySessionImg}
                    alt="Sessão de consultoria e atendimento individual com profissional autônomo"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, advisory: true }))}
                    className="w-full h-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <ShieldCheck className="w-10 h-10 text-[#F26522] mb-2" />
                    <span className="text-sm font-semibold">Consultoria e Prática Clínica</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 4: EXPLORADOR DAS 5 DIMENSÕES + ÁREA BÔNUS ── */}
        <section id="dimensoes" className="py-14 lg:py-20 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#F26522]">
                  Catálogo Oficial de Instrumentos
                </div>
                <h2
                  style={{ fontFamily: FONT, textWrap: 'balance' }}
                  className="text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white"
                >
                  5 dimensões estruturais e 20 módulos complementares.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Selecione uma dimensão abaixo para conhecer exatamente o que cada instrumento
                  avalia na plataforma.
                </p>
              </div>
            </div>

            {/* Interactive Dimension Filter Bar */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit max-w-full overflow-x-auto">
              {DIMENSIONS_ORDER.map((dim, idx) => {
                const isActive = selectedDim === dim.id;
                return (
                  <button
                    key={dim.id}
                    type="button"
                    onClick={() => setSelectedDim(dim.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {`0${idx + 1}. ${dim.name}`}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedDim('bonus')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDim === 'bonus'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {`06. Área Bônus (${bonusEntries.length})`}
              </button>
            </div>

            {/* Dimension Detail Content */}
            {selectedDim !== 'bonus' ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span>Dimensão Estrutural</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{activeDimTests.length} instrumentos oficiais</span>
                    </div>
                    <h3 style={{ fontFamily: FONT }} className="text-2xl text-slate-900 dark:text-white">
                      {DIMENSIONS_ORDER.find((d) => d.id === selectedDim)?.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {DIMENSION_DESCRIPTIONS[selectedDim]}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activeDimTests.map((test, index) => (
                    <div
                      key={test.id}
                      className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 max-w-3xl">
                        <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                          <span className="font-mono tabular-nums text-slate-400 mr-2">
                            {`0${index + 1}.`}
                          </span>
                          {test.name}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {test.description}
                        </p>
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        <span>{test.questionCount} questões</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>~{test.estimatedMinutes} min</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-1.5 max-w-3xl">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>Módulos Complementares</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{bonusEntries.length} instrumentos</span>
                  </div>
                  <h3 style={{ fontFamily: FONT }} className="text-2xl text-slate-900 dark:text-white">
                    Área Bônus — Autoconhecimento e Uso Profissional (CRP / CRM)
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Disponível nos planos COMET Infinity (Pessoal) e COMET Excellence (Empresas),
                    reunindo escalas rápidas de identidade, propósito e triagem clínica/ocupacional.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.values(CATEGORY_META)
                    .filter((cat) => bonusEntries.some((e) => e.category === cat.id))
                    .map((cat) => {
                      const items = bonusEntries.filter((e) => e.category === cat.id);
                      return (
                        <div
                          key={cat.id}
                          className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                              {cat.number}. {cat.title}
                            </h4>
                            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                              {cat.library === 'professional' ? 'Técnico CRP/CRM' : 'Autoconhecimento'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {cat.subtitle}
                          </p>
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {items.map((item) => item.code).join(' · ')}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── SECTION 4.5: GUIA FIXO DE SELEÇÃO DE TESTES (SEM API) ── */}
        <LandingConciergeQuiz
          onEnterLogin={onEnterLogin}
          onScrollToPlans={() => scrollToSection('planos')}
        />

        {/* ── SECTION 5: CONHEÇA NOSSOS PLANOS (PESSOAIS & EMPRESARIAIS) ── */}
        <section
          id="planos"
          className="py-14 lg:py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-12">
            {/* Section Header + Interactive Filter */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#F26522]">
                  Conheça Nossos Planos
                </div>
                <h2
                  style={{ fontFamily: FONT, textWrap: 'balance' }}
                  className="text-2xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-white"
                >
                  Planos pessoais e empresariais sob medida para cada objetivo.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Escolha entre pacotes individuais por teste, trilhas por dimensão, imersão
                  completa ou assinaturas anuais corporativas para times e RH.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 w-fit shrink-0">
                <button
                  type="button"
                  onClick={() => setPlansFilter('todos')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    plansFilter === 'todos'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Todos os Planos
                </button>
                <button
                  type="button"
                  onClick={() => setPlansFilter('pessoal')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    plansFilter === 'pessoal'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Planos Pessoais
                </button>
                <button
                  type="button"
                  onClick={() => setPlansFilter('empresa')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    plansFilter === 'empresa'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Planos Empresariais
                </button>
              </div>
            </div>

            {/* SUBSEÇÃO A: PLANOS PESSOAIS */}
            {(plansFilter === 'todos' || plansFilter === 'pessoal') && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h3 style={{ fontFamily: FONT }} className="text-2xl text-slate-900 dark:text-white">
                      Planos Pessoais
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Para autoconhecimento, transição de carreira e uso por profissionais
                      autônomos com liberação imediata após o acesso.
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {leadPackages.length} opções disponíveis
                  </span>
                </div>

                {/* Flagship Personal Plans Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {flagshipPersonalPlans.map((pkg) => {
                    const isFixedPricing = pkg.pricingMode === 'fixed' || !pkg.pricingMode;
                    const priceDisplay =
                      pkg.pricingMode === 'integral_single'
                        ? pkg.priceLabel || 'Valor integral do teste'
                        : pkg.pricingMode === 'variable_discount_5'
                        ? pkg.priceLabel || '10% de desconto a cada 5 testes'
                        : `${formatBRL(pkg.price)}${pkg.footnote ? '*' : ''}`;
                    const installmentInfo = isFixedPricing
                      ? calculateInstallmentValue(pkg.price, pkg.installmentCount)
                      : null;
                    const cashInfo = isFixedPricing
                      ? calculateCashDiscountPrice(pkg.price, pkg.cashDiscountPercent)
                      : { discountPercent: 0, cashPrice: pkg.price, savings: 0 };

                    const includedSummary =
                      pkg.selectionRule === 'single_choice'
                        ? 'Escolha livre de 1 teste oficial do catálogo'
                        : pkg.selectionRule === 'free_choice'
                        ? 'Escolha livre com 10% de desconto a cada bloco de 5 testes'
                        : pkg.testIds.length >= CORE_TESTS.length
                        ? `Todos os ${CORE_TESTS.length} testes das 5 dimensões${
                            pkg.includesBonusTests ? ' + 20 módulos Bônus' : ''
                          }`
                        : pkg.testIds
                            .map((id) => getTestDefinition(id)?.shortName || id.toUpperCase())
                            .join(' · ');

                    return (
                      <div
                        key={pkg.id}
                        className={`rounded-2xl p-6 border flex flex-col justify-between gap-6 ${
                          pkg.highlighted
                            ? 'border-[#F26522] bg-[#F7F8FC] dark:bg-slate-950/70'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                              <span>
                                {pkg.maxApplicationsPerTest === null
                                  ? 'Aplicações ilimitadas'
                                  : '1 aplicação por teste'}
                              </span>
                              {pkg.includesBonusTests && (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">·</span>
                                  <span>Inclui Área Bônus</span>
                                </>
                              )}
                              {pkg.highlighted && (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">·</span>
                                  <span className="text-[#F26522] font-semibold">Mais procurado</span>
                                </>
                              )}
                            </div>
                            <h4
                              style={{ fontFamily: FONT }}
                              className="text-xl text-slate-900 dark:text-white"
                            >
                              {pkg.name}
                            </h4>
                          </div>

                          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
                            <div
                              className={`font-bold font-mono tabular-nums ${
                                isFixedPricing
                                  ? 'text-2xl text-slate-900 dark:text-white'
                                  : 'text-base text-slate-900 dark:text-white'
                              }`}
                            >
                              {priceDisplay}
                            </div>
                            {installmentInfo && (
                              <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-1">
                                ou {installmentInfo.count}x de{' '}
                                {formatBRL(installmentInfo.installmentValue)}
                              </div>
                            )}
                            {cashInfo.discountPercent > 0 && (
                              <div className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                                À vista (-{cashInfo.discountPercent}%): {formatBRL(cashInfo.cashPrice)}
                              </div>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {pkg.description}
                          </p>

                          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Inclui:{' '}
                            </span>
                            {includedSummary}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => onEnterLogin('pessoal')}
                            className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                              pkg.highlighted
                                ? 'bg-[#F26522] hover:bg-[#d95619] text-white'
                                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90'
                            }`}
                          >
                            <span>Escolher {pkg.name}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          {pkg.footnote && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                              {pkg.footnote}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 5 Trilhas Temáticas por Dimensão */}
                {areaTrailPersonalPlans.length > 0 && (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-[#F7F8FC] dark:bg-slate-950/50 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                          Trilhas Temáticas por Dimensão (5 testes completos da área escolhida)
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          Ideal quando você deseja aprofundar uma dimensão específica por completo.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowDimensionTrails((prev) => !prev)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 w-fit"
                      >
                        {showDimensionTrails ? 'Recolher Trilhas' : 'Ver 5 Trilhas por Área'}
                      </button>
                    </div>

                    {showDimensionTrails && (
                      <div className="divide-y divide-slate-200 dark:divide-slate-800">
                        {areaTrailPersonalPlans.map((pkg) => {
                          const installmentInfo = calculateInstallmentValue(
                            pkg.price,
                            pkg.installmentCount
                          );
                          return (
                            <div
                              key={pkg.id}
                              className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                            >
                              <div className="space-y-1 max-w-2xl">
                                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {pkg.name}
                                  <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
                                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                    {pkg.contentSummary}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                  {pkg.description}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-4 lg:gap-6 shrink-0">
                                <div className="text-left lg:text-right">
                                  <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                                    {formatBRL(pkg.price)}
                                  </div>
                                  {installmentInfo && (
                                    <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                      {installmentInfo.count}x de{' '}
                                      {formatBRL(installmentInfo.installmentValue)}
                                    </div>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onEnterLogin('pessoal')}
                                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  Selecionar Trilha
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* SUBSEÇÃO B: PLANOS EMPRESARIAIS */}
            {(plansFilter === 'todos' || plansFilter === 'empresa') && (
              <div className="space-y-8 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h3 style={{ fontFamily: FONT }} className="text-2xl text-slate-900 dark:text-white">
                      Planos Empresariais
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Licenciamento corporativo anual com painel de RH, links de convite por
                      colaborador, DISC do Time, Interrelações e Competência em Liderança.
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {companyPlans.length} planos corporativos
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  {companyPlans.map((plan) => {
                    const installmentInfo = calculateInstallmentValue(
                      plan.price,
                      plan.installmentCount
                    );
                    const cashInfo = calculateCashDiscountPrice(
                      plan.price,
                      plan.cashDiscountPercent
                    );
                    const limitText =
                      plan.monthlyPeopleLimit === null
                        ? 'Ilimitado'
                        : plan.monthlyPeopleLimit
                        ? `Até ${plan.monthlyPeopleLimit} pessoas/mês`
                        : `${Math.max(...Object.values(plan.quotas), 0)} créditos`;
                    const cycleText =
                      plan.billingCycle === 'anual'
                        ? '/ano'
                        : plan.billingCycle === 'mensal'
                        ? '/mês'
                        : '';

                    return (
                      <div
                        key={plan.id}
                        className={`rounded-2xl p-6 border flex flex-col justify-between gap-6 ${
                          plan.highlighted
                            ? 'border-emerald-600 dark:border-emerald-500 bg-[#F7F8FC] dark:bg-slate-950/70'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              <span>
                                {plan.billingCycle === 'anual'
                                  ? 'Plano Anual'
                                  : plan.billingCycle === 'mensal'
                                  ? 'Assinatura Mensal'
                                  : 'Pacote Corporativo'}
                              </span>
                              {plan.highlighted && (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">·</span>
                                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                    Recomendado
                                  </span>
                                </>
                              )}
                            </div>
                            <h4
                              style={{ fontFamily: FONT }}
                              className="text-xl text-slate-900 dark:text-white"
                            >
                              {plan.name}
                            </h4>
                          </div>

                          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
                            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                              {formatBRL(plan.price)}
                              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                {cycleText}
                              </span>
                            </div>
                            {installmentInfo && (
                              <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-1">
                                ou {installmentInfo.count}x de{' '}
                                {formatBRL(installmentInfo.installmentValue)}
                              </div>
                            )}
                            {cashInfo.discountPercent > 0 && (
                              <div className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                                À vista (-{cashInfo.discountPercent}%):{' '}
                                {formatBRL(cashInfo.cashPrice)}
                              </div>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {plan.description}
                          </p>

                          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500 dark:text-slate-400">Testes</span>
                              <span className="font-semibold text-slate-900 dark:text-white text-right">
                                {plan.contentSummary ||
                                  `${Object.keys(plan.quotas).length} testes`}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500 dark:text-slate-400">
                                Capacidade mensal
                              </span>
                              <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 text-right">
                                {limitText}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onEnterLogin('empresa')}
                          className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                            plan.highlighted
                              ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                              : 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90'
                          }`}
                        >
                          <span>Acessar como Empresa</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── SECTION 6: CONVERSION BAND ── */}
        <section style={{ background: NAVY }} className="py-14 lg:py-16 text-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <h2
                style={{ fontFamily: FONT, textWrap: 'balance' }}
                className="text-2xl sm:text-4xl font-normal tracking-tight text-white"
              >
                Pronto para iniciar sua avaliação ou estruturar a leitura do seu time?
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Entre no sistema para acessar seu painel Pessoal, administrar links corporativos no
                portal Empresa ou explorar uma conta de demonstração.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onEnterLogin('pessoal')}
                className="px-6 py-3 rounded-lg bg-[#F26522] hover:bg-[#d95619] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
              >
                <span>Entrar no Sistema</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onEnterLogin('empresa')}
                className="px-5 py-3 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login Empresarial
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ── QUIET FOOTER ── */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 py-8 px-4 sm:px-8">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs">
          <div className="space-y-2.5">
            <CometBrandLogo
              variant="full"
              tone="dark"
              className="h-11 sm:h-12 w-auto"
            />
            <div>
              Plataforma integrada de avaliação comportamental, cognitiva, emocional e
              organizacional. © {new Date().getFullYear()} Assessment COMET.
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#sistema"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sistema');
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              O Sistema
            </a>
            <a
              href="#publicos"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('publicos');
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Para Quem É
            </a>
            <a
              href="#dimensoes"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('dimensoes');
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              5 Dimensões
            </a>
            <a
              href="#guia-testes"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('guia-testes');
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Guia de Testes
            </a>
            <a
              href="#planos"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('planos');
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Planos
            </a>
            <button
              type="button"
              onClick={() => onEnterLogin('pessoal')}
              className="text-white font-semibold hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Acessar Login
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-lg border border-slate-800 hover:border-slate-600 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
              title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span>Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Escuro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
