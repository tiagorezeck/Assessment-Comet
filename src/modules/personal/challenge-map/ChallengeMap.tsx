import React, { useEffect, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../../types/auth';
import { ChallengeEmblem } from './ChallengeEmblem';
import { LevelDetailModal, ChallengeLevelItem } from './LevelDetailModal';
import { isBonusAreaVisibleForUser, isTestUnlockedForUser, LICENSING_EVENT } from '../../auth/licensingStore';
import {
  CATEGORY_META,
  INSTRUMENT_CATALOG,
  toCometBonusTestId,
  type CategoryId,
} from '../../bonus';
import type { InstrumentCatalogEntry } from '../../bonus/types/bonus';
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
  Lock,
  ShoppingBag,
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
  onRequestUnlockTest?: (testId: string) => void;
  onStartBonusInstrument?: (entry: InstrumentCatalogEntry) => void;
  onViewBonusReport?: (record: CompletedTestRecord) => void;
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
  onRequestUnlockTest,
  onStartBonusInstrument,
  onViewBonusReport,
}) => {
  const [selectedCompletedLevel, setSelectedCompletedLevel] = useState<ChallengeLevelItem | null>(null);
  const [, setLicenseTick] = useState(0);

  useEffect(() => {
    const handler = () => setLicenseTick((t) => t + 1);
    window.addEventListener(LICENSING_EVENT, handler);
    return () => window.removeEventListener(LICENSING_EVENT, handler);
  }, []);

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
            testName: 'Big Six (OCEAN-H) — Personalidade Completa',
            shortName: 'Big Six',
            dimensionId: 'origem',
            dimensionName: 'Origem',
            accentColor: '#8B5CF6',
            estimatedMinutes: 17,
            description: 'Mapeamento científico dos 6 Grandes Fatores de Personalidade (Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade) e suas 34 facetas.',
            objective: 'Compreender a estrutura profunda da sua personalidade, padrões comportamentais, estabilidade emocional, integridade ética e propensão a cooperação.',
            investigates: 'Abertura à Experiência (O), Conscienciosidade (C), Extroversão (E), Amabilidade (A), Neuroticismo (N) e Honestidade-Humildade (H).',
            reveals: 'Perfil nos 6 grandes domínios com pontuações percentuais, análise gráfica em Radar e detalhamento interativo das 34 facetas.',
            structure: [
              { title: '136 Itens Validados (OCEAN-H)', desc: 'Questionário científico calibrado (IPIP-NEO-120 + Honestidade-Humildade).' },
              { title: 'Análise de 6 Domínios & 34 Facetas', desc: 'Pontuação por domínio e subescalas específicas de conduta e ética.' },
              { title: 'Gráfico Radar & Exploração de Facetas', desc: 'Visualização interativa das tendências centrais e estabilidade.' },
            ],
            record: testsByType['bigfive'],
            isCompleted: !!testsByType['bigfive'],
            isInProgress: false,
            resultBadge: testsByType['bigfive'] ? 'Big Six Mapeado' : undefined,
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
          {
            id: 'ancoras',
            levelNumber: 4,
            testName: 'P³ - Perfil Profissional Potencial',
            shortName: 'P³ - Perfil Profissional Potencial',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#6366F1',
            estimatedMinutes: 35,
            description: 'Sistema integrado de Avaliação, Autoconhecimento e Direcionamento Profissional que une 3 instrumentos complementares: RIASEC (Descoberta), CABIN (Exploração) e Âncoras de Carreira (Direcionamento).',
            objective: 'Revelar suas afinidades vocacionais (RIASEC), interesses práticos cotidianos (CABIN), valores inegociáveis de trajetória (Âncoras) e suas interrelações no Relatório Integrado P³.',
            investigates: 'Os 6 tipos vocacionais de Holland (RIASEC), 41 escalas e 8 dimensões SETPOINT do CABIN (Su et al., 2019), e as 8 Âncoras de Carreira de Edgar Schein (MIT).',
            reveals: 'Código Holland, mapa de atividades e rotinas energizantes, Âncora Dominante e Secundária, guia interativo P³ e Relatório Integrado P³ com cruzamento dos 3 testes.',
            structure: [
              { title: '1. RIASEC Holland (Descoberta)', desc: '12 blocos e 72 atividades para mapear suas afinidades profissionais e Código Holland.' },
              { title: '2. CABIN Interesses Básicos (Exploração)', desc: '164 atividades em 41 escalas para descobrir o que gera energia no dia a dia de trabalho.' },
              { title: '3. Âncoras de Carreira & Integrado P³', desc: '40 afirmações + 3 pilares de desempate e síntese integrada conectando os 3 instrumentos.' },
            ],
            record: testsByType['ancoras'],
            isCompleted: !!testsByType['ancoras'],
            isInProgress: false,
            resultBadge: testsByType['ancoras']
              ? testsByType['ancoras'].blendKey || 'P³ Mapeado'
              : undefined,
          },
        ];

      case 'emocional':
        return [
          {
            id: 'ie',
            levelNumber: 1,
            testName: 'Inteligência Emocional (COMET IE)',
            shortName: 'Inteligência Emocional',
            dimensionId: 'emocional',
            dimensionName: 'Emocional',
            accentColor: '#F43F5E',
            estimatedMinutes: 10,
            description: 'Instrumento estruturado em 40 questões (escala Likert 1–5) para mapear a autopercepção em cinco dimensões fundamentais inspiradas em Daniel Goleman.',
            objective: 'Revelar forças comportamentais, pontos de atenção e gerar diagnóstico completo com mapa radar, faixas classificatórias e Plano de Desenvolvimento Individual (PDI).',
            investigates: '01. Autoconsciência (Bússola Emocional), 02. Gestão das Emoções (Âncora sob Pressão), 03. Automotivação (Motor Interno), 04. Empatia (Lente de Conexão) e 05. Habilidades Sociais (Ponte de Diálogo).',
            reveals: 'Gráfico radar das 5 dimensões, comparação descritiva entre áreas fortes e prioridades, perfis integrados entre pares de dimensões, reflexão guiada e PDI interativo com exportação PDF.',
            structure: [
              { title: '40 Questões em 5 Dimensões', desc: '8 itens por dimensão com atalhos de teclado (1–5) e salvamento automático do progresso.' },
              { title: 'Revisão Antes da Apuração', desc: 'Grade completa das 40 questões sem exibição prévia de notas para garantir neutralidade.' },
              { title: 'Diagnóstico + PDI Interativo', desc: 'Radar de perfil, interpretações aprofundadas e Plano de Desenvolvimento Individual editável.' },
            ],
            record: testsByType['ie'],
            isCompleted: !!testsByType['ie'],
            isInProgress: false,
            resultBadge: testsByType['ie'] ? testsByType['ie'].blendKey || 'IE Mapeado' : undefined,
          },
          {
            id: 'ders',
            levelNumber: 2,
            testName: 'DERS-36 — Regulação Emocional Completa',
            shortName: 'DERS-36',
            dimensionId: 'emocional',
            dimensionName: 'Emocional',
            accentColor: '#14B8A6',
            estimatedMinutes: 10,
            description: 'Versão completa oficial de 36 questões (Gratz & Roemer, 2004) mapeando as 6 dimensões da dificuldade de regulação emocional.',
            objective: 'Avaliar consciência, clareza, engajamento em metas, controle de impulsos, acesso a estratégias e aceitação emocional com ajuste de itens invertidos.',
            investigates: 'Consciência Emocional, Clareza Emocional, Engajamento em Metas, Controle de Impulsos, Acesso a Estratégias e Não Aceitação Emocional.',
            reveals: 'Pontuação global (36 a 180), faixa normativa, gráfico radar de 6 eixos vs. médias comunitária e clínica, padrão dominante e guia DBT/CBT/ACT.',
            structure: [
              { title: '36 Itens Psicométricos Oficiais', desc: 'Escala Likert de 1 a 5 em formato focado (1 por tela) com mapa de progresso e 11 itens invertidos.' },
              { title: 'Radar das 6 Subescalas', desc: 'Comparação direta entre o seu perfil perceptual, amostra comunitária e clínica.' },
              { title: 'Guia de Autorregulação & Ética', desc: 'Plano prático com técnicas DBT, CBT e ACT e síntese psicoeducativa personalizada.' },
            ],
            record: testsByType['ders'],
            isCompleted: !!testsByType['ders'],
            isInProgress: false,
            resultBadge: testsByType['ders']
              ? testsByType['ders'].blendKey || 'DERS-36 Mapeado'
              : undefined,
          },
          {
            id: 'peap',
            levelNumber: 3,
            testName: 'PEAP — Mentalidade de Realização',
            shortName: 'PEAP',
            dimensionId: 'emocional',
            dimensionName: 'Emocional',
            accentColor: '#F97316',
            estimatedMinutes: 20,
            description:
              'Avaliação integrada de 4 instrumentos científicos: P-Scale (Positividade), ELOT (Otimismo & Pessimismo), ASQ (Estilo Explicativo) e PCQ-24 (Capital Psicológico — HERO).',
            objective:
              'Mapear positividade estrutural, expectativa otimista vs. ceticismo defensivo, estilo explicativo diante de eventos e reservas de Autoeficácia, Esperança, Resiliência e Otimismo.',
            investigates:
              'Bloco 1: P-Scale (8 itens) e ELOT (20 itens). Bloco 2: ASQ de Seligman (12 situações reais) e PCQ-24 de Luthans (24 itens HERO).',
            reveals:
              'Índice de Mentalidade de Realização (0–100%), gráficos Dial Gauge, Barras Comparativas e Radar HERO, além de Relatório Master de 8 partes, relatórios específicos por módulo e Auditoria Científica.',
            structure: [
              {
                title: 'P-Scale (8 itens) & ELOT (20 itens)',
                desc: 'Módulo 1 mapeando positividade basal (Caprara) e duplo eixo otimismo-pessimismo com tratamento psicométrico do item invertido.',
              },
              {
                title: 'ASQ (12 situações) & PCQ-24 (24 itens)',
                desc: 'Módulo 2 analisando estilo explicativo causal (Permanência, Difusão, Personalização) e Capital Psicológico HERO.',
              },
              {
                title: 'Relatório Master Integrado & Auditoria',
                desc: 'Diagnóstico unificado com 3 abas completas, cruzamentos sinérgicos, plano executivo e verificação matemática em tempo real.',
              },
            ],
            record: testsByType['peap'],
            isCompleted: !!testsByType['peap'],
            isInProgress: false,
            resultBadge: testsByType['peap']
              ? testsByType['peap'].blendKey || 'PEAP Mapeado'
              : undefined,
          },
          {
            id: 'perma',
            levelNumber: 4,
            testName: 'PERMA — Bem-Estar & Florescimento',
            shortName: 'PERMA',
            dimensionId: 'emocional',
            dimensionName: 'Emocional',
            accentColor: '#8B5CF6',
            estimatedMinutes: 8,
            description:
              'Instrumento científico oficial PERMA-Profiler (Butler & Kern, 2016) integrado ao Índice WHO-5 da OMS em 28 itens de bem-estar, florescimento, saúde e solidão.',
            objective:
              'Quantificar o Índice Geral de Bem-Estar (16 itens), os 5 pilares PERMA (0–10) e o Índice WHO-5 OMS (0–100%), cruzando com desgaste emocional, solidão e vitalidade física.',
            investigates:
              '28 itens oficiais: 15 questões nos 5 pilares (P, E, R, M, A), 8 indicadores complementares (N, H, Solidão, Felicidade) + 5 itens WHO-5 OMS.',
            reveals:
              'Gráfico Radar vs. referência saudável (6,5), Leaderboard, Índice WHO-5 (0–100%), Diagnóstico Cruzado com alertas e Relatório Sequencial em 8 dimensões.',
            structure: [
              {
                title: '28 Itens Oficiais (PERMA + WHO-5)',
                desc: 'Escala 0–10 para os 23 itens PERMA e escala OMS 0–5 para os 5 itens WHO-5 em uma jornada unificada.',
              },
              {
                title: 'Radar & Diagnóstico Cruzado',
                desc: 'Médias oficiais por pilar, análise de Emoções Negativas, Saúde Física e Solidão com alertas inteligentes.',
              },
              {
                title: 'Guias & Exportação',
                desc: 'Abas individuais por dimensão, estratégias baseadas em evidências, resumo copiável e PDF.',
              },
            ],
            record: testsByType['perma'],
            isCompleted: !!testsByType['perma'],
            isInProgress: false,
            resultBadge: testsByType['perma']
              ? testsByType['perma'].blendKey || 'PERMA Mapeado'
              : undefined,
          },
        ];

      case 'temperamento':
      default:
        return [
          {
            id: 'temperamento',
            levelNumber: 1,
            testName: 'Matriz dos 4 Temperamentos Clássicos + Cromático Typix',
            shortName: 'Temperamento',
            dimensionId: 'temperamento',
            dimensionName: 'Temperamento',
            accentColor: '#10B981',
            estimatedMinutes: 16,
            description: 'Mapeia os 4 temperamentos clássicos (40 questões) integrado ao Relatório Cromático Typix Discovery (50 questões).',
            objective: 'Compreender seu ritmo psicofísico natural, velocidade de reação e sustentação da energia vital.',
            investigates: 'A correlação entre Colérico (Fogo), Sanguíneo (Ar), Fleumático (Água) e Melancólico (Terra).',
            reveals: 'Qual temperamento exerce liderança no seu sistema e a régua de interação de forças entre a dupla dominante.',
            structure: [
              { title: '40 Questões + 50 Typix Discovery', desc: 'Etapa 1 dos 4 Temperamentos integrada à Etapa 2 do Relatório Cromático Typix Discovery.' },
              { title: 'Régua Automática & Cromático', desc: 'Cálculo de complementaridade, riscos e roda cromática comportamental das 4 cores.' },
              { title: 'Radar de Qualidades e Debilidades', desc: 'Análise balanceada das inclinações inatas e expressão cromática.' },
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
          {
            id: 'tci',
            levelNumber: 2,
            testName: 'TCI — Temperamento & Caráter (Cloninger)',
            shortName: 'TCI',
            dimensionId: 'temperamento',
            dimensionName: 'Temperamento',
            accentColor: '#059669',
            estimatedMinutes: 10,
            description: 'Inventário psicobiológico de Robert Cloninger com 28 questões mapeando 4 dimensões de Temperamento e 3 de Caráter.',
            objective: 'Compreender sua arquitetura neurobiológica inata e sua maturidade adaptativa nas 7 dimensões do modelo TCI.',
            investigates: 'Busca por Novidade (NS), Evitação de Danos (HA), Dependência de Recompensa (RD), Persistência (P), Autodirecionamento (SD), Cooperatividade (C) e Autotranscendência (ST).',
            reveals: 'Seu arquétipo psicobiológico dominante, equilíbrio entre Temperamento e Caráter, compatibilidade interpessoal e direcionamento de carreira.',
            structure: [
              { title: '28 Itens Psicométricos TCI', desc: 'Escala Likert de 1 a 5 com inversão psicométrica e normalização dimensional.' },
              { title: 'Radar 7 Dimensões & Arquétipo', desc: 'Visualização integrada das 4 bases de Temperamento e 3 pilares de Caráter.' },
              { title: 'Compatibilidade & Biblioteca', desc: 'Comparativo com perfis de referência e análise comportamental estruturada.' },
            ],
            record: testsByType['tci'],
            isCompleted: !!testsByType['tci'],
            isInProgress: false,
            resultBadge: testsByType['tci']
              ? testsByType['tci'].blendKey || 'TCI Mapeado'
              : undefined,
          },
          {
            id: 'kts',
            levelNumber: 3,
            testName: 'KTS-II — Temperamentos de Keirsey',
            shortName: 'Keirsey KTS-II',
            dimensionId: 'temperamento',
            dimensionName: 'Temperamento',
            accentColor: '#0D9488',
            estimatedMinutes: 15,
            description: 'Questionário oficial de David Keirsey (70 itens) que identifica os 4 Temperamentos (Artesão SP, Guardião SJ, Idealista NF, Racional NT) e os 16 Papéis de Caráter.',
            objective: 'Identificar seu código de 4 letras, temperamento predominante de Keirsey, estilo de trabalho, comunicação e carreiras compatíveis.',
            investigates: 'Energia Social (E/I), Coleta de Informação (S/N), Julgamento & Decisão (T/F) e Orientação de Vida (J/P) em 7 colunas psicométricas.',
            reveals: 'Seu papel de caráter dentre os 16 perfis de Keirsey, pontos fortes naturais, áreas de atenção e a grade oficial de apuração das 7 colunas.',
            structure: [
              { title: '70 Questões Oficiais KTS-II', desc: 'Escolha entre Modo A/B clássico ou Escala Gradual (1-5) com navegação por blocos.' },
              { title: 'Grade Oficial de 7 Colunas', desc: 'Visualização integral da folha de apuração KTS-II com somatórios por coluna e par.' },
              { title: '16 Papéis & Carreiras', desc: 'Análise completa de comunicação, decisão, carreiras indicadas e guia dos 4 temperamentos.' },
            ],
            record: testsByType['kts'],
            isCompleted: !!testsByType['kts'],
            isInProgress: false,
            resultBadge: testsByType['kts']
              ? testsByType['kts'].blendKey || 'KTS-II Mapeado'
              : undefined,
          },
          {
            id: 'reacao',
            levelNumber: 4,
            testName: 'Padrão de Reação à Frustração',
            shortName: 'Padrão de Reação',
            dimensionId: 'temperamento',
            dimensionName: 'Temperamento',
            accentColor: '#14B8A6',
            estimatedMinutes: 12,
            description: 'Mapeia 8 padrões comportamentais de reação diante de contrariedades, críticas, imprevistos e obstáculos em 31 situações cotidianas.',
            objective: 'Identificar seus vetores reativos prevalentes, recursos construtivos de modulação, gatilhos situacionais e estruturar um Plano de Desenvolvimento Individual (PDI).',
            investigates: 'Confrontação Reativa, Externalização, Retraimento/Evitação, Autodirecionamento, Foco no Obstáculo, Reorganização para Solução, Regulação Antes da Resposta e Flexibilidade.',
            reveals: 'Seu vetor reativo predominante, recurso construtivo principal, escores normalizados nas 8 dimensões (0–100%), mapa de gatilhos por categoria e PDI editável.',
            structure: [
              { title: '31 Situações Cotidianas', desc: 'Cenários práticos com 4 reações comportamentais e registro opcional de intensidade e frequência.' },
              { title: 'Reflexão sobre Padrões Aprendidos', desc: 'Etapa formativa opcional de 6 perguntas para explorar hipóteses e modelos de convivência.' },
              { title: 'Relatório 8 Dimensões & PDI', desc: 'Síntese completa com gráficos comparativos, gatilhos por categoria, estratégias e plano de ação editável.' },
            ],
            record: testsByType['reacao'],
            isCompleted: !!testsByType['reacao'],
            isInProgress: false,
            resultBadge: testsByType['reacao']
              ? testsByType['reacao'].blendKey || 'Reação Mapeada'
              : undefined,
          },
        ];

      case 'bonus': {
        const bonusSpecs: Array<{
          category: CategoryId;
          levelNumber: number;
          accentColor: string;
          crossNativeIds?: string[];
          objective: string;
          investigates: string;
          reveals: string;
        }> = [
          {
            category: '01_identidade',
            levelNumber: 1,
            accentColor: '#D97706',
            objective:
              'Explorar estrutura tipológica junguiana, motivações centrais, preferências pessoais e formação comportamental através dos instrumentos desta área.',
            investigates:
              'Eixos bipolares OEJTS 1.2 (E/I, S/N, T/F, J/P), os 9 eneatipos do Eneagrama (COMET), as referências familiares do ORIGEM DISC e referência tipológica MBTI.',
            reveals:
              'Tipo de quatro letras, mandala motivacional do Eneagrama, mapa familiar × DISC do ORIGEM DISC e dossiês de referência.',
          },
          {
            category: '02_potencial',
            levelNumber: 2,
            accentColor: '#F59E0B',
            objective:
              'Mapear forças de caráter, talentos pessoais e traços de sensibilidade sensorial e emocional.',
            investigates:
              '24 Forças de Caráter (IPIP-VIA-R), dossiê de talentos CliftonStrengths e escala de alta sensibilidade (HSPS).',
            reveals:
              'Ranking completo das forças assinatura, virtudes dominantes e caminhos práticos de aplicação.',
          },
          {
            category: '03_motivacao',
            levelNumber: 3,
            accentColor: '#EA580C',
            objective:
              'Analisar sistemas neurocomportamentais de aproximação por recompensa, inibição por cautela e controle de impulsos.',
            investigates:
              'Sistema de Inibição (BIS) e Ativação Comportamental (BAS), além de dossiês de impulsividade (BIS-11) e sensibilidade (SPSRQ).',
            reveals:
              'Equilíbrio entre impulso, busca por recompensa, sensibilidade a alertas e manejo de decisão.',
          },
          {
            category: '04_cognicao',
            levelNumber: 4,
            accentColor: '#06B6D4',
            crossNativeIds: ['mindset_top'],
            objective:
              'Integrar preferência pelo esforço cognitivo com os instrumentos cognitivos já ativos no ecossistema COMET sem duplicações.',
            investigates:
              'Need for Cognition (NFC-18 em dossiê), Mapa Mental / HBDI e Dominâncias Cognitivas (Mindset) nativos.',
            reveals:
              'Conexão direta com seus testes cognitivos principais do COMET e referencial técnico completo.',
          },
          {
            category: '05_autoimagem',
            levelNumber: 5,
            accentColor: '#8B5CF6',
            objective:
              'Avaliar autoestima global, satisfação com a vida e bem-estar subjetivo recente integrado ao PERMA-Profiler.',
            investigates:
              'Índice WHO-5 integrado ao PERMA do COMET, autoestima de Rosenberg (RSES) e satisfação com a vida (SWLS).',
            reveals:
              'Visão integrada de florescimento + bem-estar recente (WHO-5) e dossiês de autoimagem.',
          },
          {
            category: '06_relacionamentos',
            levelNumber: 6,
            accentColor: '#EC4899',
            crossNativeIds: ['apego', 'ie'],
            objective:
              'Examinar satisfação em relacionamentos próximos, conexão social percebida e vínculos interpessoais.',
            investigates:
              'CSI-16, UCLA Loneliness Scale e acesso direto aos instrumentos nativos de Apego Adulto e Inteligência Emocional.',
            reveals:
              'Panorama relacional consolidado sem redundância entre a biblioteca Bônus e o núcleo COMET.',
          },
          {
            category: '07_profissional',
            levelNumber: 7,
            accentColor: '#0F766E',
            objective:
              'Disponibilizar biblioteca técnica de 21 instrumentos clínicos e funcionais mediante validação de registro profissional (CRP/CRM).',
            investigates:
              'Saúde mental e indicadores clínicos (10), trauma e condições específicas (7) e saúde/qualidade de vida (4).',
            reveals:
              'Triagens padronizadas com gráficos de severidade, alertas éticos de acompanhamento e dossiês psicométricos.',
          },
        ];

        return bonusSpecs.map((spec) => {
          const meta = CATEGORY_META[spec.category];
          const entries = INSTRUMENT_CATALOG.filter((e) => e.category === spec.category);
          const crossIds = spec.crossNativeIds || [];
          const totalOptions = entries.length + crossIds.length;

          let completedCount = 0;
          let firstCompletedRecord: CompletedTestRecord | undefined;

          for (const entry of entries) {
            const key = entry.cometNativeTestId || toCometBonusTestId(entry.id);
            const rec =
              entry.cometNativeTestId === 'eneagrama'
                ? testsByType['eneagrama'] || testsByType['enneagram']
                : testsByType[key];
            if (rec) {
              completedCount += 1;
              if (!firstCompletedRecord) firstCompletedRecord = rec;
            }
          }
          for (const nativeId of crossIds) {
            const rec = testsByType[nativeId];
            if (rec) {
              completedCount += 1;
              if (!firstCompletedRecord) firstCompletedRecord = rec;
            }
          }

          const timedEntries = entries.filter((e) => e.estimatedMinutes > 0);
          const avgMinutes =
            timedEntries.length > 0
              ? Math.max(
                  5,
                  Math.round(
                    timedEntries.reduce((sum, e) => sum + e.estimatedMinutes, 0) / timedEntries.length
                  )
                )
              : 10;

          const structure =
            spec.category === '07_profissional'
              ? [
                  {
                    title: 'Saúde mental e indicadores clínicos (10)',
                    desc: 'PHQ-9, PHQ-8, PHQ-4, PHQ-15, GAD-7, DASS-21, CES-D, K10, K6 e GDS-15.',
                  },
                  {
                    title: 'Trauma e condições específicas (7)',
                    desc: 'PC-PTSD-5, PCL-5, ASRS-6, AQ-10, AUDIT, EAT-26 e SRS.',
                  },
                  {
                    title: 'Saúde, qualidade de vida e desempenho (4)',
                    desc: 'COPM, SF-12, SF-36 e STAI-Y1 mediante registro profissional.',
                  },
                ]
              : entries.slice(0, 4).map((e) => ({
                  title: `${e.code} — ${e.title}`,
                  desc: e.shortDescription,
                }));

          return {
            id: `bonus_${spec.category}`,
            levelNumber: spec.levelNumber,
            testName: meta.title,
            shortName: meta.title,
            dimensionId: 'bonus',
            dimensionName: 'Bônus',
            accentColor: spec.accentColor,
            estimatedMinutes: avgMinutes,
            description: meta.subtitle,
            objective: spec.objective,
            investigates: spec.investigates,
            reveals: spec.reveals,
            structure,
            record: firstCompletedRecord,
            isCompleted: completedCount > 0,
            isInProgress: false,
            resultBadge:
              completedCount > 0 ? `${completedCount}/${totalOptions} feitos` : `${totalOptions} opções`,
            bonusCategory: spec.category,
            bonusOptionCount: totalOptions,
          };
        });
      }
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

        {/* Trilha Vetorial Conectando os Níveis (Quando há múltiplos testes em linha única) */}
        {levels.length > 1 && levels.length <= 4 && (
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
              : levels.length === 2
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6 max-w-3xl mx-auto'
              : levels.length === 3
              ? 'grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5 max-w-5xl mx-auto'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 lg:gap-4'
          }`}
        >
          {levels.map((level, idx) => {
            const isCompleted = level.isCompleted;
            const isInProgress = level.isInProgress;
            const isUnlocked =
              isCompleted ||
              (level.bonusCategory
                ? isBonusAreaVisibleForUser(currentUser)
                : isTestUnlockedForUser(currentUser, level.id));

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
                      : `Ver apresentação e iniciar ${level.testName}`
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
                  onClick={() => handleLevelClick(level)}
                  className={`w-full p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 text-left flex flex-col justify-between flex-1 cursor-pointer ${
                    isCompleted
                      ? 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 shadow-xs dark:shadow-sm hover:border-amber-300 dark:hover:border-amber-700/70'
                      : 'bg-white/90 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Nível {String(level.levelNumber).padStart(2, '0')}
                      </span>

                      <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 shrink-0">
                        {level.bonusCategory && level.bonusOptionCount ? (
                          <>
                            <Layers className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                            <span>{level.bonusOptionCount} opções</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                            <span>~{level.estimatedMinutes} min</span>
                          </>
                        )}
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
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLevelClick(level);
                          }}
                          className="px-2 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 flex items-center gap-0.5 transition-colors cursor-pointer shrink-0"
                        >
                          <span>{level.bonusCategory ? 'Ver Opções' : 'Ver Resumo'}</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </>
                    ) : !isUnlocked ? (
                      <>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 shrink-0">
                          <Lock className="w-2.5 h-2.5 text-slate-500" />
                          <span>Requer Compra</span>
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onRequestUnlockTest) {
                              onRequestUnlockTest(level.bonusCategory ? 'eneagrama' : level.id);
                            } else {
                              handleLevelClick(level);
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-xl font-black bg-[#F26522] hover:bg-[#d95517] text-white text-[11px] flex items-center gap-1 shadow-xs cursor-pointer transition-all shrink-0"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Liberar</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-transparent shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                          <span>Liberado</span>
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLevelClick(level);
                          }}
                          style={{ backgroundColor: level.accentColor }}
                          className="px-2.5 py-1.5 rounded-xl font-black text-white text-[11px] flex items-center gap-1 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all shrink-0"
                        >
                          <span>{level.bonusCategory ? 'Ver Opções' : 'Ver / Iniciar'}</span>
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
          isLocked={
            selectedCompletedLevel.bonusCategory
              ? !isBonusAreaVisibleForUser(currentUser)
              : !isTestUnlockedForUser(currentUser, selectedCompletedLevel.id)
          }
          userId={currentUser.id}
          userName={currentUser.name}
          bonusUnlocked={isBonusAreaVisibleForUser(currentUser)}
          testsByType={testsByType}
          onClose={() => setSelectedCompletedLevel(null)}
          onViewReport={onViewReport}
          onRetakeTest={(lvl) => {
            setSelectedCompletedLevel(null);
            onStartTest(lvl.id);
          }}
          onUnlockTest={(testId) => {
            setSelectedCompletedLevel(null);
            if (onRequestUnlockTest) {
              onRequestUnlockTest(testId);
            }
          }}
          onOpenIntegratedReport={onOpenIntegratedReport}
          onStartBonusInstrument={onStartBonusInstrument}
          onViewBonusReport={onViewBonusReport}
          onStartNativeTest={(nativeId) => {
            setSelectedCompletedLevel(null);
            onStartTest(nativeId);
          }}
        />
      )}

    </div>
  );
};
