import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../../types/auth';
import { ChallengeEmblem } from './ChallengeEmblem';
import { LevelDetailModal, ChallengeLevelItem } from './LevelDetailModal';
import { FONT } from '../../../data/discData';
import {
  Trophy,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  Shield,
  Layers,
  ChevronRight,
  Zap,
  RotateCcw,
  ExternalLink,
  Flame,
  Award,
} from 'lucide-react';

interface ChallengeMapProps {
  currentUser: AuthUser;
  dimensionId: string;
  dimensionName: string;
  dimensionColor: string;
  dimensionTagline: string;
  testsByType: Record<string, CompletedTestRecord>;
  allUserTests: CompletedTestRecord[];
  onStartTest: (testId: string) => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onOpenIntegratedReport?: () => void;
}

export const ChallengeMap: React.FC<ChallengeMapProps> = ({
  currentUser,
  dimensionId,
  dimensionName,
  dimensionColor,
  dimensionTagline,
  testsByType,
  allUserTests,
  onStartTest,
  onViewReport,
  onOpenIntegratedReport,
}) => {
  const [selectedCompletedLevel, setSelectedCompletedLevel] = useState<ChallengeLevelItem | null>(null);

  // Mapeamento dinâmico e rico de todos os testes por dimensão
  const getLevelsForDimension = (dim: string): ChallengeLevelItem[] => {
    switch (dim) {
      case 'comportamento':
        return [
          {
            id: 'disc',
            levelNumber: 1,
            testName: 'DISC — Perfil Comportamental',
            shortName: 'DISC',
            dimensionId: 'comportamento',
            dimensionName: 'Comportamento',
            accentColor: '#F26522',
            estimatedMinutes: 12,
            description: 'Mapeia os 4 fatores universais (D, I, S, C) e a dispersão dos 12 traços essenciais.',
            objective: 'Identificar seu padrão natural e adaptado de comunicação, liderança, reação a pressões e tomada de decisão.',
            investigates: 'Como você age em situações de alta exigência, ritmos de resposta interpessoal e alinhamento funcional.',
            reveals: 'Seu perfil primário, dispersão de forças nos 4 quadrantes e matriz cromática de alta precisão executiva.',
            structure: [
              { title: 'Seção 1: Escolha Forçada', desc: '28 blocos de palavras para traçar seu perfil puro.' },
              { title: 'Seção 2: Cenários Situacionais', desc: '20 situações profissionais reais de estresse e decisão.' },
              { title: 'Seção 3: Autoavaliação de Traços', desc: '20 itens na matriz fina de 12 traços comportamentais.' },
            ],
            record: testsByType['disc'],
            isCompleted: !!testsByType['disc'],
            isInProgress: false,
            resultBadge: testsByType['disc']
              ? `Perfil ${testsByType['disc'].blendKey || testsByType['disc'].primaryStyle || 'DISC'}`
              : undefined,
          },
          {
            id: 'scarf',
            levelNumber: 2,
            testName: 'SCARF — Neurociência Social',
            shortName: 'SCARF',
            dimensionId: 'comportamento',
            dimensionName: 'Comportamento',
            accentColor: '#3B82F6',
            estimatedMinutes: 10,
            description: 'Diagnostica as 5 respostas neurais biológicas de colaboração e engajamento humano.',
            objective: 'Mapear seus gatilhos cerebrais de ameaça e recompensa nas relações de trabalho e liderança.',
            investigates: 'Sensibilidade aos fatores Status, Certeza, Autonomia, Relacionamento e Justiça.',
            reveals: 'Hierarquia de motivadores neurais primários e estratégias para comunicação e negociação sem fricção.',
            structure: [
              { title: '30 Cenários Situacionais', desc: 'Casos corporativos simulando pressões sociais e relacionais.' },
              { title: 'Escala Likert de 5 Pontos', desc: 'Avaliação de sensibilidade neural e prontidão biológica.' },
              { title: 'Radar Pentagonal COMET', desc: 'Gráfico e ranking dos 5 domínios SCARF com síntese analítica.' },
            ],
            record: testsByType['scarf'],
            isCompleted: !!testsByType['scarf'],
            isInProgress: false,
            resultBadge: testsByType['scarf']
              ? testsByType['scarf'].scarfResult?.ranking?.[0]
                ? `Fator ${testsByType['scarf'].scarfResult.ranking[0].toUpperCase()}`
                : 'SCARF Feito'
              : undefined,
          },
          {
            id: 'tki',
            levelNumber: 3,
            testName: 'Gestão de Conflitos TKI (Thomas-Kilmann)',
            shortName: 'Conflitos TKI',
            dimensionId: 'comportamento',
            dimensionName: 'Comportamento',
            accentColor: '#8B5CF6',
            estimatedMinutes: 10,
            description: 'Diagnostica a resposta diante de divergências, oposições e impasses interpessoais segundo Thomas-Kilmann (1974).',
            objective: 'Mapear sua postura ao enfrentar tensões e escolhas entre metas individuais e preservação de relações.',
            investigates: 'Competição (CP), Colaboração (CL), Compromisso (CO), Abstenção (AV) e Acomodação (AC).',
            reveals: 'Seu estilo dominante, percentis normativos, matriz 2D (Assertividade x Cooperação) e mapa de CNV e Inteligência Emocional.',
            structure: [
              { title: '30 Pares de Escolha Forçada', desc: 'Confronto direto de alternativas A e B para medir tendências comportamentais reais.' },
              { title: 'Matriz 2D Thomas-Kilmann', desc: 'Centróide nos eixos de Assertividade e Cooperação interpessoal.' },
              { title: 'Diretrizes de CNV e Liderança', desc: 'Ações práticas para equilibrar estilos e resolver impasses sem desgaste.' },
            ],
            record: testsByType['tki'],
            isCompleted: !!testsByType['tki'],
            isInProgress: false,
            resultBadge: testsByType['tki']
              ? testsByType['tki'].tkiResult?.dominantMode
                ? `Estilo ${testsByType['tki'].tkiResult.dominantMode.toUpperCase()}`
                : 'TKI Concluído'
              : undefined,
          },
          {
            id: 'sei',
            levelNumber: 4,
            testName: 'Diagnóstico SEI 360° (Sensorial, Experiencial, Inteligências)',
            shortName: 'SEI 360°',
            dimensionId: 'comportamento',
            dimensionName: 'Comportamento',
            accentColor: '#EC4899',
            estimatedMinutes: 15,
            description: 'Mapeamento científico integrado de Estilos Sensoriais (VARK), Aprendizagem Experiencial (Kolb) e Inteligências Múltiplas (Gardner).',
            objective: 'Identificar como seu cérebro capta estímulos, processa experiências e expressa suas maiores competências cognitivas.',
            investigates: 'Pilar S (VARK: Visual, Auditivo, Leitura, Cinestésico), Pilar E (Kolb: Divergente, Assimilador, Convergente, Acomodador) e Pilar I (Gardner: 7 Inteligências).',
            reveals: 'Tríade de Aprendizagem, Matriz SEI 360° Integrada e estratégias de alta performance para estudos, trabalho e liderança.',
            structure: [
              { title: 'Bloco 1: Pilar Sensorial (VARK)', desc: '20 questões para mapear seus canais de percepção e retenção.' },
              { title: 'Bloco 2: Pilar Experiencial (Kolb)', desc: '20 cenários situacionais sobre a transformação de experiência em ação.' },
              { title: 'Bloco 3: Pilar Inteligências (Gardner)', desc: '35 avaliações para identificar suas inteligências dominantes.' },
            ],
            record: testsByType['sei'],
            isCompleted: !!testsByType['sei'],
            isInProgress: false,
            resultBadge: testsByType['sei'] ? 'SEI 360° Mapeado' : undefined,
          },
        ];

      case 'origem':
        return [
          {
            id: 'ancoras',
            levelNumber: 1,
            testName: 'Âncoras de Carreira e Origem',
            shortName: 'Âncoras',
            dimensionId: 'origem',
            dimensionName: 'Origem',
            accentColor: '#6366F1',
            estimatedMinutes: 10,
            description: 'Investiga valores mestres, referências centrais e os critérios não negociáveis de trajetória.',
            objective: 'Revelar as motivações internas profundas que sustentam sua satisfação e realizações profissionais.',
            investigates: 'O modelo de 8 âncoras de Edgar Schein (MIT): autonomia, segurança, técnica, liderança e estilo de vida.',
            reveals: 'As âncoras prioritárias que devem guiar suas escolhas de carreira, transições e novos projetos.',
            structure: [
              { title: 'Diagnóstico dos 8 Pilares', desc: 'Mapeamento minucioso dos critérios centrais de decisão.' },
              { title: 'Critérios Não Negociáveis', desc: 'Análise de valores que não podem ser corrompidos na carreira.' },
              { title: 'Conexão com a Origem', desc: 'Raízes e referências que moldaram suas aspirações fundamentais.' },
            ],
            record: testsByType['ancoras'],
            isCompleted: !!testsByType['ancoras'],
            isInProgress: false,
            resultBadge: testsByType['ancoras'] ? 'Âncora Mapeada' : undefined,
          },
        ];

      case 'mentalidade':
        return [
          {
            id: 'mindset',
            levelNumber: 1,
            testName: 'Matriz de Mindset e Forças Cognitivas',
            shortName: 'Mindset',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#06B6D4',
            estimatedMinutes: 12,
            description: 'Mapeia modelos mentais, adaptabilidade à mudança e raciocínio analítico sob incerteza.',
            objective: 'Avaliar a orientação para aprendizado contínuo, solução de problemas e flexibilidade conceitual.',
            investigates: 'Mentalidade de Crescimento, Raciocínio Analítico, Criatividade Conceitual e Execução Pragmática.',
            reveals: 'Como sua estrutura mental processa dados imprevistos e transforma ambiguidades em estratégias práticas.',
            structure: [
              { title: '4 Forças Cognitivas', desc: 'Diagnóstico da agilidade mental e resolução lógica.' },
              { title: 'Flexibilidade Conceitual', desc: 'Capacidade de questionar premissas e inovar abordagens.' },
              { title: 'Orientação a Resultados', desc: 'Velocidade de conversão de ideias em ações tangíveis.' },
            ],
            record: testsByType['mindset'],
            isCompleted: !!testsByType['mindset'],
            isInProgress: false,
            resultBadge: testsByType['mindset'] ? 'Mindset Ativo' : undefined,
          },
        ];

      case 'emocional':
        return [
          {
            id: 'qe',
            levelNumber: 1,
            testName: 'Inteligência e Equilíbrio Emocional',
            shortName: 'QE Emocional',
            dimensionId: 'emocional',
            dimensionName: 'Emocional',
            accentColor: '#F43F5E',
            estimatedMinutes: 10,
            description: 'Avalia autorregulação, autoconsciência, inteligência relacional e empatia situacional.',
            objective: 'Mapear sua estabilidade interna em momentos de alta cobrança e capacidade de influência construtiva.',
            investigates: 'Autoconsciência emocional, autogestão & resiliência, empatia social e gestão de relacionamentos.',
            reveals: 'Gatilhos de estresse, capacidade de recomposição emocional e potência para liderança inspiradora.',
            structure: [
              { title: '4 Pilares de Goleman', desc: 'Autoconsciência, Autogestão, Empatia e Relações.' },
              { title: 'Regulação Sob Pressão', desc: 'Mapeamento de compostura diante de crises e conflitos.' },
              { title: 'Ressonância Relacional', desc: 'Capacidade de gerar cooperação voluntária e empatia ativa.' },
            ],
            record: testsByType['qe'],
            isCompleted: !!testsByType['qe'],
            isInProgress: false,
            resultBadge: testsByType['qe'] ? 'QE Mapeado' : undefined,
          },
        ];

      case 'temperamento':
      default:
        return [
          {
            id: 'temperamento',
            levelNumber: 1,
            testName: 'Matriz dos 4 Temperamentos Clássicos',
            shortName: 'Temperamento',
            dimensionId: 'temperamento',
            dimensionName: 'Temperamento',
            accentColor: '#10B981',
            estimatedMinutes: 8,
            description: 'Identifica a predisposição inata e a base neuropsíquica dos 4 temperamentos universais.',
            objective: 'Compreender seu ritmo psicofísico natural, velocidade de reação e sustentação da energia vital.',
            investigates: 'A correlação entre Colérico (Fogo), Sanguíneo (Ar), Fleumático (Água) e Melancólico (Terra).',
            reveals: 'Qual temperamento exerce liderança no seu sistema e a régua de interação de forças entre a dupla dominante.',
            structure: [
              { title: '40 Questões Oficiais', desc: 'Questionário clássico com emissão de radar e réguas de intensidade.' },
              { title: 'Régua Automática de Interação', desc: 'Cálculo de complementaridade, riscos e potencializações.' },
              { title: 'Radar de Qualidades e Debilidades', desc: 'Análise balanceada das inclinações inatas do comportamento.' },
            ],
            record: testsByType['temperamento'],
            isCompleted: !!testsByType['temperamento'],
            isInProgress: false,
            resultBadge: testsByType['temperamento']
              ? testsByType['temperamento'].primaryStyle === 'D'
                ? 'Colérico'
                : testsByType['temperamento'].primaryStyle === 'I'
                ? 'Sanguíneo'
                : testsByType['temperamento'].primaryStyle === 'S'
                ? 'Fleumático'
                : testsByType['temperamento'].primaryStyle === 'C'
                ? 'Melancólico'
                : 'Temperamento'
              : undefined,
          },
        ];
    }
  };

  const levels = getLevelsForDimension(dimensionId);
  const totalLevels = levels.length;
  const completedLevels = levels.filter((l) => l.isCompleted).length;
  const isDimensionMastered = completedLevels === totalLevels && totalLevels > 0;
  const dimensionProgressPercent = Math.round((completedLevels / totalLevels) * 100);

  // Manipulador de clique no emblema conforme regra inegociável da Seção 7:
  // - Não realizado / Disponível: ENTRA DIRETO NO QUESTIONÁRIO! Sem telas intermediárias.
  // - Em andamento: Retoma o questionário.
  // - Concluído: Abre a tela de apresentação, resumo e explicação (LevelDetailModal).
  const handleLevelClick = (level: ChallengeLevelItem) => {
    if (level.isCompleted) {
      setSelectedCompletedLevel(level);
    } else {
      // Inicia imediatamente o questionário
      onStartTest(level.id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* ── BANNER DA DIMENSÃO: IDENTIDADE, PROGRESSO E CONQUISTA ── */}
      <div className="p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 shadow-sm dark:shadow-md relative overflow-hidden text-slate-900 dark:text-white">
        {/* Barra superior de brilho sutil */}
        <div
          style={{ backgroundColor: dimensionColor }}
          className="absolute top-0 left-0 right-0 h-1"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                style={{
                  borderColor: `${dimensionColor}60`,
                  color: dimensionColor,
                }}
                className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-slate-50 dark:bg-slate-950/80"
              >
                Dimensão {dimensionName}
              </span>

              {isDimensionMastered ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full animate-pulse">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  <span>Dimensão Conquistada!</span>
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {completedLevels} de {totalLevels} níveis conquistados
                </span>
              )}
            </div>

            <h3
              style={{ fontFamily: FONT }}
              className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight"
            >
              Mapa de Progressão & Missões
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              {dimensionTagline}
            </p>
          </div>

          {/* Barra de Progresso Rápido da Dimensão */}
          <div className="flex items-center gap-3 shrink-0 bg-slate-50 dark:bg-slate-950/60 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="w-28 sm:w-36 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-500 shadow-xs"
                style={{
                  width: `${Math.max(dimensionProgressPercent, 6)}%`,
                  backgroundColor: isDimensionMastered ? '#10B981' : dimensionColor,
                }}
              />
            </div>
            <span className="text-xs font-black text-slate-800 dark:text-slate-200">
              {dimensionProgressPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* ── MAPA DE NÍVEIS / ADVENTURE TRAIL ── */}
      <div className="relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/90 p-5 sm:p-8 overflow-hidden min-h-[380px] flex flex-col justify-center">
        
        {/* Padrão de grade sutil de fundo militar/tecnológico */}
        <div
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(${dimensionColor} 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Trilha Vetorial Conectando os Níveis (Quando há múltiplos testes) */}
        {levels.length > 1 && (
          <div className="hidden md:block absolute inset-x-12 top-1/2 -translate-y-1/2 h-2 pointer-events-none z-0">
            {/* Linha base pontilhada da trilha */}
            <div className="w-full h-1 border-t-2 border-dashed border-slate-300 dark:border-slate-700/60" />
            
            {/* Linha energizada de progresso entre níveis */}
            {completedLevels > 0 && (
              <div
                style={{
                  width: `${(completedLevels / (totalLevels - 1 || 1)) * 100}%`,
                  borderColor: dimensionColor,
                }}
                className="absolute top-0 left-0 h-1 border-t-2 transition-all duration-700 shadow-sm"
              />
            )}
          </div>
        )}

        {/* Níveis / Missões no Mapa */}
        <div
          className={`relative z-10 flex flex-col md:flex-row items-center justify-around gap-8 sm:gap-10 ${
            levels.length === 1 ? 'max-w-md mx-auto w-full' : 'w-full'
          }`}
        >
          {levels.map((level, idx) => {
            const isCompleted = level.isCompleted;
            const isInProgress = level.isInProgress;

            return (
              <div
                key={level.id}
                className="flex flex-col items-center text-center space-y-3 w-full max-w-[280px] group"
              >
                {/* Linha vertical conectora para telas pequenas */}
                {idx > 0 && (
                  <div className="md:hidden w-1 h-6 border-l-2 border-dashed border-slate-300 dark:border-slate-700 my-1" />
                )}

                {/* EMBLEMA CLICÁVEL DO NÍVEL */}
                <div
                  onClick={() => handleLevelClick(level)}
                  className="cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none"
                  title={
                    isCompleted
                      ? `Nível Conquistado: ${level.testName} (Clique para ver apresentação e relatório)`
                      : `Iniciar ${level.testName} agora`
                  }
                >
                  <ChallengeEmblem
                    testId={level.id}
                    state={isCompleted ? 'completed' : isInProgress ? 'in_progress' : 'available'}
                    accentColor={level.accentColor}
                    size="md"
                    levelNumber={level.levelNumber}
                    resultBadge={level.resultBadge}
                  />
                </div>

                {/* CARD DE INFORMAÇÃO E AÇÃO DO NÍVEL */}
                <div
                  className={`w-full p-4 rounded-2xl border transition-all duration-300 text-left space-y-2 ${
                    isCompleted
                      ? 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 shadow-xs dark:shadow-sm'
                      : 'bg-white/90 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Nível {String(level.levelNumber).padStart(2, '0')}
                    </span>

                    <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                      <span>~{level.estimatedMinutes} min</span>
                    </span>
                  </div>

                  <h4
                    style={{ fontFamily: FONT }}
                    className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight"
                  >
                    {level.testName}
                  </h4>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {level.description}
                  </p>

                  {/* Estado Visual & Botão de Ação Direta */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    {isCompleted ? (
                      <>
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60">
                          <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                          <span>Conquistado</span>
                        </span>

                        <button
                          onClick={() => setSelectedCompletedLevel(level)}
                          className="px-2.5 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Ver Resumo</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-transparent">
                          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                          <span>Disponível</span>
                        </span>

                        <button
                          onClick={() => onStartTest(level.id)}
                          style={{ backgroundColor: level.accentColor }}
                          className="px-3 py-1.5 rounded-xl font-black text-white text-[11px] flex items-center gap-1.5 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all"
                        >
                          <span>Jogar Nível</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* Rodapé Interno do Mapa: Conquista da Dimensão */}
        <div className="relative z-10 mt-8 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            <span>
              Todos os testes desta dimensão são integrados ao seu perfil e não impõem ordem obrigatória.
            </span>
          </div>

          {onOpenIntegratedReport && (
            <button
              onClick={onOpenIntegratedReport}
              className="font-bold text-[#F26522] hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Ver no Relatório Integrado</span>
            </button>
          )}
        </div>

      </div>

      {/* ── MODAL DE DETALHES / APRESENTAÇÃO DO NÍVEL CONQUISTADO (SEÇÃO 7.C) ── */}
      {selectedCompletedLevel && (
        <LevelDetailModal
          level={selectedCompletedLevel}
          onClose={() => setSelectedCompletedLevel(null)}
          onViewReport={onViewReport}
          onRetakeTest={(lvl) => {
            setSelectedCompletedLevel(null);
            onStartTest(lvl.id);
          }}
          onOpenIntegratedReport={onOpenIntegratedReport}
        />
      )}

    </div>
  );
};
