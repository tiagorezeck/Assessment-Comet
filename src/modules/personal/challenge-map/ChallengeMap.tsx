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
            id: 'bigfive',
            levelNumber: 1,
            testName: 'Big Five — Modelo dos Cinco Grandes Fatores (IPIP-NEO-120)',
            shortName: 'Big Five',
            dimensionId: 'origem',
            dimensionName: 'Origem',
            accentColor: '#8B5CF6',
            estimatedMinutes: 12,
            description: 'Mapeamento científico dos 5 Grandes Fatores de Personalidade (Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo) e suas 30 facetas.',
            objective: 'Compreender a estrutura profunda da sua personalidade, padrões comportamentais, estabilidade e propensão a riscos e cooperação.',
            investigates: 'Abertura à Experiência (O), Conscienciosidade (C), Extroversão (E), Amabilidade (A) e Neuroticismo/Estabilidade Emocional (N).',
            reveals: 'Perfil nos 5 grandes domínios com pontuações percentuais, análise gráfica em Radar e detalhamento interativo das 30 facetas.',
            structure: [
              { title: '120 Itens Validados (IPIP-NEO)', desc: 'Questionário científico calibrado para avaliação rigorosa.' },
              { title: 'Análise de 5 Domínios & 30 Facetas', desc: 'Pontuação por domínio e subescalas específicas de conduta.' },
              { title: 'Gráfico Radar & Exploração de Facetas', desc: 'Visualização interativa das tendências centrais e estabilidade.' },
            ],
            record: testsByType['bigfive'],
            isCompleted: !!testsByType['bigfive'],
            isInProgress: false,
            resultBadge: testsByType['bigfive'] ? 'Big Five Mapeado' : undefined,
          },
          {
            id: 'ysq',
            levelNumber: 2,
            testName: 'Questionário de Esquemas Iniciais de Young (YSQ-S3)',
            shortName: 'YSQ-S3',
            dimensionId: 'origem',
            dimensionName: 'Origem',
            accentColor: '#EC4899',
            estimatedMinutes: 20,
            description: 'Identifica os Esquemas Iniciais Desadaptativos (EIDs) originados na infância e adolescência que moldam crenças centrais e padrões de relacionamento.',
            objective: 'Mapear os 18 esquemas fundamentais de Jeffrey Young divididos em 5 domínios existenciais.',
            investigates: 'Desconexão/Rejeição, Autonomia/Desempenho Prejudicados, Limites Prejudicados, Outro-Direcionamento e Hipervigilância/Inibição.',
            reveals: 'Perfil detalhado dos esquemas ativos, pontuações por domínio, análise de severidade e caminhos de reestruturação cognitiva.',
            structure: [
              { title: '90 Itens Psicométricos (YSQ-S3)', desc: 'Questionário completo validado clinicamente.' },
              { title: '5 Domínios & 18 Esquemas', desc: 'Pontuação de severidade e ativação esquemática.' },
              { title: 'Radar Clínico & Recomendações', desc: 'Visualização gráfica e estratégias de superação.' },
            ],
            record: testsByType['ysq'],
            isCompleted: !!testsByType['ysq'],
            isInProgress: false,
            resultBadge: testsByType['ysq'] ? 'YSQ-S3 Mapeado' : undefined,
          },
          {
            id: 'apego',
            levelNumber: 3,
            testName: 'Inventário Estendido de Origem Comportamental e Apego',
            shortName: 'Apego Adulto',
            dimensionId: 'origem',
            dimensionName: 'Origem',
            accentColor: '#3B82F6',
            estimatedMinutes: 15,
            description: 'Mapeia os estilos de apego adulto (Seguro, Ansioso, Evitativo e Desorganizado) fundamentado na teoria de Bowlby e Ainsworth.',
            objective: 'Avaliar as dimensões de Confiança no Suporte, Ansiedade de Abandono e Proximidade Relacional originadas na infância.',
            investigates: 'Confiança na disponibilidade do outro, medo de rejeição e estratégias de regulação emocional nos vínculos afetivos e profissionais.',
            reveals: 'Perfil de apego predominante, matriz cartesiana bidimensional, gatilhos emocionais e caminhos de crescimento relacional.',
            structure: [
              { title: '36 Itens Psicométricos (Collins & Read)', desc: 'Questionário validado de estilos de apego.' },
              { title: 'Matriz Bidimensional', desc: 'Análise de Ansiedade e Evitação nas relações.' },
              { title: 'Diagnóstico & Recomendações', desc: 'Estratégias de segurança emocional e regulação.' },
            ],
            record: testsByType['apego'],
            isCompleted: !!testsByType['apego'],
            isInProgress: false,
            resultBadge: testsByType['apego'] ? 'Apego Mapeado' : undefined,
          },
          {
            id: 'triade',
            levelNumber: 4,
            testName: 'SD3 — Short Dark Triad (Tríade Obscura)',
            shortName: 'Tríade Obscura',
            dimensionId: 'origem',
            dimensionName: 'Origem',
            accentColor: '#EA580C',
            estimatedMinutes: 8,
            description: 'Avalia Maquiavelismo, Narcisismo e Psicopatia Subclínica segundo Jones & Paulhus (2014) em 27 afirmações.',
            objective: 'Mapear traços aversivos subclínicos, predisposições táticas, sensibilidade a status e controle de impulsos em contextos profissionais e pessoais.',
            investigates: 'Maquiavelismo (estratégia e manipulação), Narcisismo (grandiosidade e validação) e Psicopatia Subclínica (baixa empatia e busca de sensações).',
            reveals: 'Centróide na Tríade, radar triangular de dispersão, potenciais construtivos e planos de desenvolvimento e contenção de riscos.',
            structure: [
              { title: '27 Afirmativas Oficiais SD3', desc: 'Escala Likert de 5 pontos com 5 itens reversos estrategicamente calibrados.' },
              { title: 'Radar Triangular Triádico', desc: 'Mapeamento visual dos 3 vértices e determinação do padrão dominante.' },
              { title: 'Dossiê Multidimensional', desc: 'Aplicações empresariais, autoconhecimento executivo e notas para consultores.' },
            ],
            record: testsByType['triade'],
            isCompleted: !!testsByType['triade'],
            isInProgress: false,
            resultBadge: testsByType['triade']
              ? testsByType['triade'].blendKey || 'Tríade Mapeada'
              : undefined,
          },
        ];

      case 'mentalidade':
        return [
          {
            id: 'mapamental',
            levelNumber: 1,
            testName: 'Mapa do Perfil Mental & Dominância Cerebral',
            shortName: 'Perfil Mental',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#06B6D4',
            estimatedMinutes: 10,
            description: 'Mapeia os 4 quadrantes cerebrais e estilos cognitivos de pensamento (Tarefa, Liberdade, Estrutura e Relacionamento).',
            objective: 'Identificar seu estilo de raciocínio predominante, processos de tomada de decisão e formas naturais de resolução de problemas.',
            investigates: 'Dimensões T (Tarefa / Ação), L (Liberdade / Inovação), E (Estrutura / Processos) e R (Relacionamento / Pessoas), e combinações de dominância.',
            reveals: 'Perfil mental dominante e secundário, gráfico de quadrantes cerebrais e relatório de aplicação executiva.',
            structure: [
              { title: '25 Questões Situacionais Forçadas', desc: 'Escolha entre 4 alternativas para mapear a dominância pura sem viés social.' },
              { title: 'Gráfico dos 4 Quadrantes', desc: 'Mapeamento visual contínuo com eixos Anterior, Direito, Posterior e Esquerdo.' },
              { title: 'Relatório Completo de Liderança', desc: 'Diretrizes personalizadas para tomada de decisão, comunicação e resolução de problemas.' },
            ],
            record: testsByType['mapamental'] || testsByType['mentalidade'],
            isCompleted: !!(testsByType['mapamental'] || testsByType['mentalidade']),
            isInProgress: false,
            resultBadge: (testsByType['mapamental'] || testsByType['mentalidade'])
              ? (testsByType['mapamental'] || testsByType['mentalidade']).blendKey || 'Perfil Mental Mapeado'
              : undefined,
          },
          {
            id: 'mindset_top',
            levelNumber: 2,
            testName: 'Mindset de Crescimento Dweck & COMET (10 Dimensões)',
            shortName: 'Mindset de Crescimento',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#10B981',
            estimatedMinutes: 12,
            description: 'Avaliação profunda de Mindset nas 10 dimensões canônicas de Carol Dweck com radar decagonal e dossiê de liderança.',
            objective: 'Diagnosticar a resiliência a erros, abertura ao aprendizado, crença na capacidade expansível e resposta a desafios.',
            investigates: '10 Dimensões Canônicas: Crença Pessoal, Resposta a Fracassos, Desafios, Esforço, Feedback, Sucesso alheio, Mudança, Potencial, Ferramentas e Aprendizado.',
            reveals: 'Radar decagonal, Índice de Crescimento (0-100%), Dossiê para Gestores, PDI prático e sugestões de micro-hábitos semanais.',
            structure: [
              { title: '40 Itens Canônicos Mistos', desc: 'Combinação calibrada de escala Likert e Escolha Forçada para precisão cirúrgica.' },
              { title: 'Radar Decagonal (10 Eixos)', desc: 'Representação matemática exata das 10 dimensões originais de Mindset.' },
              { title: 'Dossiê Executivo & Coach de IA', desc: 'Diretrizes para gestão de pessoas, segurança psicológica e PDI contínuo.' },
            ],
            record: testsByType['mindset_top'] || testsByType['mindset'],
            isCompleted: !!(testsByType['mindset_top'] || testsByType['mindset']),
            isInProgress: false,
            resultBadge: (testsByType['mindset_top'] || testsByType['mindset'])
              ? (testsByType['mindset_top'] || testsByType['mindset']).blendKey || 'Growth Mindset Mapeado'
              : undefined,
          },
          {
            id: 'sabotadores',
            levelNumber: 3,
            testName: 'Diagnóstico dos Sabotadores da Mente (Inteligência Positiva)',
            shortName: 'Sabotadores',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#F59E0B',
            estimatedMinutes: 15,
            description: 'Identifica o Sabotador Mestre (O Crítico) e os 9 Sabotadores Cúmplices baseados na teoria de Inteligência Positiva de Shirzad Chamine.',
            objective: 'Mapear os padrões mentais automáticos e destrutivos que sabotam a alta performance, a paz interior e o potencial de liderança.',
            investigates: 'O Crítico (Universal) e os 9 cúmplices: O Esquivo, O Controlador, O Hiperealizador, O Vitimista, O Hiper-racional, O Hipervigilante, O Inquieto e O Pleaser.',
            reveals: 'Grau de interferência de cada sabotador, mentiras e justificativas inconscientes, impacto nas relações e antídotos do Sábio.',
            structure: [
              { title: '45 Questões Validadas', desc: 'Avaliação de frequência em escala Likert de 5 pontos calibrada.' },
              { title: 'Ranking do Crítico & Cúmplices', desc: 'Mapeamento visual da intensidade de cada padrão sabotador.' },
              { title: 'Guia de Antídotos do Sábio', desc: 'Estratégias para neutralizar mentiras mentais e fortalecer o modo Sábio.' },
            ],
            record: testsByType['sabotadores'],
            isCompleted: !!testsByType['sabotadores'],
            isInProgress: false,
            resultBadge: testsByType['sabotadores'] ? 'Sabotadores Mapeados' : undefined,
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

  // Clicar em qualquer fase abre o modal explicativo/resumo (LevelDetailModal)
  const handleLevelClick = (level: ChallengeLevelItem) => {
    setSelectedCompletedLevel(level);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      
      {/* ── BANNER DA DIMENSÃO: IDENTIDADE, PROGRESSO E CONQUISTA ── */}
      <div className="p-3.5 sm:p-4.5 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 shadow-sm dark:shadow-md relative overflow-hidden text-slate-900 dark:text-white">
        {/* Barra superior de brilho sutil */}
        <div
          style={{ backgroundColor: dimensionColor }}
          className="absolute top-0 left-0 right-0 h-1"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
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
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {dimensionTagline}
            </p>
          </div>

          {/* Barra de Progresso Rápido da Dimensão */}
          <div className="flex items-center gap-3 shrink-0 bg-slate-50 dark:bg-slate-950/60 p-2 sm:p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="w-24 sm:w-32 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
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
      <div className="relative rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/90 p-3.5 sm:p-5 lg:p-6 flex flex-col justify-start">
        
        {/* Padrão de grade sutil de fundo militar/tecnológico */}
        <div
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.03] pointer-events-none rounded-2xl sm:rounded-3xl"
          style={{
            backgroundImage: `radial-gradient(${dimensionColor} 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Trilha Vetorial Conectando os Níveis (Quando há múltiplos testes) */}
        {levels.length > 1 && (
          <div className="hidden lg:block absolute inset-x-16 top-14 h-1 pointer-events-none z-0">
            {/* Linha base pontilhada da trilha */}
            <div className="w-full h-0.5 border-t-2 border-dashed border-slate-300 dark:border-slate-700/60" />
            
            {/* Linha energizada de progresso entre níveis */}
            {completedLevels > 0 && (
              <div
                style={{
                  width: `${(completedLevels / (totalLevels - 1 || 1)) * 100}%`,
                  borderColor: dimensionColor,
                }}
                className="absolute top-0 left-0 h-0.5 border-t-2 transition-all duration-700 shadow-sm"
              />
            )}
          </div>
        )}

        {/* Níveis / Missões no Mapa */}
        <div
          className={`relative z-10 w-full ${
            levels.length === 1
              ? 'max-w-md mx-auto flex flex-col items-center'
              : levels.length === 3
              ? 'grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5 max-w-5xl mx-auto'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 lg:gap-4'
          }`}
        >
          {levels.map((level, idx) => {
            const isCompleted = level.isCompleted;
            const isInProgress = level.isInProgress;

            return (
              <div
                key={level.id}
                className="flex flex-col items-center text-center space-y-2.5 w-full h-full group"
              >
                {/* Linha vertical conectora para telas pequenas */}
                {idx > 0 && (
                  <div className="sm:hidden w-1 h-4 border-l-2 border-dashed border-slate-300 dark:border-slate-700 my-0.5" />
                )}

                {/* EMBLEMA CLICÁVEL DO NÍVEL */}
                <div
                  onClick={() => handleLevelClick(level)}
                  className="cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none shrink-0"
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
                    size={levels.length >= 4 ? 'sm' : 'md'}
                    levelNumber={level.levelNumber}
                    resultBadge={level.resultBadge}
                  />
                </div>

                {/* CARD DE INFORMAÇÃO E AÇÃO DO NÍVEL */}
                <div
                  className={`w-full p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 text-left flex flex-col justify-between flex-1 ${
                    isCompleted
                      ? 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 shadow-xs dark:shadow-sm'
                      : 'bg-white/90 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Nível {String(level.levelNumber).padStart(2, '0')}
                      </span>

                      <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                        <span>~{level.estimatedMinutes} min</span>
                      </span>
                    </div>

                    <h4
                      style={{ fontFamily: FONT }}
                      className="text-xs sm:text-[13px] font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-2 min-h-[2.4rem] mb-1.5"
                      title={level.testName}
                    >
                      {level.testName}
                    </h4>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-2.5">
                      {level.description}
                    </p>
                  </div>

                  {/* Estado Visual & Botão de Ação Direta */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 mt-auto">
                    {isCompleted ? (
                      <>
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60 shrink-0">
                          <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                          <span>Conquistado</span>
                        </span>

                        <button
                          onClick={() => setSelectedCompletedLevel(level)}
                          className="px-2 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 flex items-center gap-0.5 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Ver Resumo</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-transparent shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                          <span>Disponível</span>
                        </span>

                        <button
                          onClick={() => onStartTest(level.id)}
                          style={{ backgroundColor: level.accentColor }}
                          className="px-2.5 py-1.5 rounded-xl font-black text-white text-[11px] flex items-center gap-1 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all shrink-0"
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
        <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
            <span className="leading-tight">
              Todos os testes desta dimensão são integrados ao seu perfil e não impõem ordem obrigatória.
            </span>
          </div>

          {onOpenIntegratedReport && (
            <button
              onClick={onOpenIntegratedReport}
              className="font-bold text-[#F26522] hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1 cursor-pointer transition-colors shrink-0"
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
