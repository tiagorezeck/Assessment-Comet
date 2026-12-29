import React, { useEffect, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../../types/auth';
import { ChallengeEmblem } from './ChallengeEmblem';
import { resolveTestIconUrl } from '../../../config/testIcons';
import {
  LevelDetailModal,
  ChallengeLevelItem,
  type CompanyShareContext,
} from './LevelDetailModal';
import {
  getCompanyTestBalance,
  isBonusAreaVisibleForUser,
  isTestUnlockedForUser,
  LICENSING_EVENT,
} from '../../auth/licensingStore';
import {
  getUnifiedBonusDisplayItems,
  toCometBonusTestId,
  getBonusInstrumentById,
  analyzeCrossMethodResults,
} from '../../bonus';
import type { InstrumentCatalogEntry, BonusBlockBatterySpec } from '../../bonus/types/bonus';
import { getOfficialTestDisplayName } from '../../tests/registry';
import { FONT } from '../../../data/discData';
import {
  Trophy,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Shield,
  Layers,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Zap,
  Lock,
  ShoppingBag,
  FileText,
  GitCompareArrows,
  Link2,
} from 'lucide-react';

interface ChallengeMapProps {
  currentUser: AuthUser;
  dimensionId: string;
  dimensionName: string;
  dimensionColor: string;
  dimensionTagline: string;
  testsByType: Record<string, CompletedTestRecord>;
  allUserTests: CompletedTestRecord[];
  companyShareContext?: CompanyShareContext;
  onStartTest: (testId: string) => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onRequestUnlockTest?: (testId: string) => void;
  onStartBonusInstrument?: (entry: InstrumentCatalogEntry) => void;
  onStartBonusBattery?: (battery: BonusBlockBatterySpec) => void;
  onViewBonusReport?: (record: CompletedTestRecord) => void;
  adminViewMode?: boolean;
}

export const ChallengeMap: React.FC<ChallengeMapProps> = ({
  currentUser,
  dimensionId,
  dimensionName,
  dimensionColor,
  dimensionTagline,
  testsByType,
  allUserTests,
  companyShareContext,
  onStartTest,
  onViewReport,
  onRequestUnlockTest,
  onStartBonusInstrument,
  onStartBonusBattery,
  onViewBonusReport,
  adminViewMode = false,
}) => {
  const [selectedCompletedLevel, setSelectedCompletedLevel] = useState<ChallengeLevelItem | null>(null);
  const [activeBonusAreaId, setActiveBonusAreaId] = useState<string | null>(null);
  const [showBonusReportsDrawer, setShowBonusReportsDrawer] = useState(false);
  const [, setLicenseTick] = useState(0);

  useEffect(() => {
    setActiveBonusAreaId(null);
    setShowBonusReportsDrawer(false);
  }, [dimensionId]);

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
            estimatedMinutes: 30,
            description: 'Mapeia os 4 fatores universais (D, I, S, C) com Natural e Adaptado separados.',
            objective: 'Identificar seu padrão natural e adaptado de comunicação, liderança, reação a pressões e tomada de decisão.',
            investigates: 'Como você age espontaneamente (Natural) vs. exigências do trabalho (Adaptado), pressões e alinhamento funcional.',
            reveals: 'Seu perfil primário, esforço adaptativo, pontos cegos sob pressão e matriz de 12 traços.',
            structure: [
              { title: 'Etapa 1A: Perfil Natural (Grátis)', desc: '24 grupos explicados sobre como você realmente é.' },
              { title: 'Etapa 1B: Perfil Adaptado', desc: '24 grupos explicados sobre exigências do trabalho.' },
              { title: 'Etapa 2: Forças & Liderança', desc: '48 afirmações em escala de 1 a 5 (módulo complementar).' },
              { title: 'Etapa 3: Coerência de Autoimagem', desc: '16 itens em escala de 1 a 5 para validar consistência.' },
            ],
            record: testsByType['disc'],
            isCompleted: Boolean(
              testsByType['disc'] && testsByType['disc'].discCompletionStage !== 'natural_only'
            ),
            isInProgress: Boolean(
              testsByType['disc'] && testsByType['disc'].discCompletionStage === 'natural_only'
            ),
            resultBadge: testsByType['disc']
              ? testsByType['disc'].discCompletionStage === 'natural_only'
                ? `Natural ${testsByType['disc'].primaryStyle || 'DISC'}`
                : `Perfil ${testsByType['disc'].blendKey || testsByType['disc'].primaryStyle || 'DISC'}`
              : undefined,
          },
          {
            id: 'scarf',
            levelNumber: 2,
            testName: 'SCARF — Motivadores Sociais',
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
            testName: 'TKI — Gestão de Conflitos',
            shortName: 'TKI',
            dimensionId: 'comportamento',
            dimensionName: 'Comportamento',
            accentColor: '#8B5CF6',
            estimatedMinutes: 10,
            description: 'Diagnostica a resposta diante de divergências, oposições e impasses interpessoais segundo Thomas-Kilmann (1974).',
            objective: 'Mapear sua postura ao enfrentar tensões e escolhas entre metas individuais e preservação de relações.',
            investigates: 'Competição (CP), Colaboração (CL), Compromisso (CO), Abstenção (AV) e Acomodação (AC).',
            reveals: 'Seu estilo dominante, faixas de referência, matriz 2D (Assertividade x Cooperação) e mapa de CNV e Inteligência Emocional.',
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
            id: 'competencia_lideranca',
            levelNumber: 4,
            testName: 'Liderança — Perfil de Competências',
            shortName: 'Liderança',
            dimensionId: 'comportamento',
            dimensionName: 'Comportamento',
            accentColor: '#4F46E5',
            estimatedMinutes: 27,
            description: 'Bateria executiva em 3 etapas e 6 macro-áreas (241 itens) reunindo os 13 instrumentos consagrados de Peter G. Northouse.',
            objective: 'Avaliar suas competências de liderança desde fundamentos e visão até liderança situacional, LMX, transformacional, autêntica, servidora, inclusiva e de equipe.',
            investigates: 'Etapa 1 (Traços, Habilidades, Estilos, Cultura & Ética), Etapa 2 (Situacional, Meta-Caminho, LMX, Transformacional) e Etapa 3 (Autêntica, Servidora, Adaptativa, Inclusiva & Equipe).',
            reveals: 'Radar das 6 Macro-Áreas, desempenho detalhado nos 13 blocos Northouse, perfil de liderança predominante e Plano de Desenvolvimento Executivo.',
            structure: [
              { title: 'Etapa 1: Fundamentos & Visão', desc: 'Traços, Habilidades, Estilos e Cultura/Ética em liderança.' },
              { title: 'Etapa 2: Ação & Relacionamentos', desc: 'Situacional, Meta-Caminho, LMX e Liderança Transformacional.' },
              { title: 'Etapa 3: Servir, Autenticidade & Equipe', desc: 'Liderança Autêntica, Servidora, Adaptativa, Inclusiva e de Equipe.' },
            ],
            record: testsByType['competencia_lideranca'] || testsByType['lideranca'],
            isCompleted: !!(testsByType['competencia_lideranca'] || testsByType['lideranca']),
            isInProgress: false,
            resultBadge: (testsByType['competencia_lideranca'] || testsByType['lideranca'])
              ? (testsByType['competencia_lideranca'] || testsByType['lideranca']).blendKey || 'Liderança Mapeada'
              : undefined,
          },
          {
            id: 'mbti_integrado',
            levelNumber: 5,
            testName: 'MBTI Integrado — Preferências de Personalidade',
            shortName: 'MBTI Integrado',
            dimensionId: 'comportamento',
            dimensionName: 'Comportamento',
            accentColor: '#EA580C',
            estimatedMinutes: 16,
            description:
              'Bateria unificada de Tipologia Junguiana em 2 blocos: eixos bipolares OEJTS 1.2 (32 itens) e preferência prática MBTI-40 (40 itens).',
            objective:
              'Mapear os 4 eixos tipológicos (E/I, S/N, T/F, J/P), funções cognitivas dominantes, perfil de carreira e comunicação.',
            investigates:
              'Bloco 1: OEJTS 1.2 (32 escalas bipolares) e Bloco 2: MBTI-40 (40 situações de decisão, atenção, organização e energia).',
            reveals:
              'Código tipológico de 4 letras validado por dupla metodologia, grau de nitidez em cada dicotomia e síntese comportamental COMET.',
            structure: [
              { title: 'Bloco 1: OEJTS 1.2 (32 itens)', desc: 'Escala bipolar validada para medir tendências de energia, percepção, julgamento e estilo.' },
              { title: 'Bloco 2: MBTI-40 (40 itens)', desc: 'Dimensões práticas de comunicação, rotina, liderança e tomada de decisão.' },
              { title: 'Síntese Tipológica 72 Itens', desc: 'Consolidação das 4 letras com gráficos de polaridade e direcionamento de carreira.' },
            ],
            record:
              testsByType['mbti_integrado'] ||
              testsByType['bonus_mbti40'] ||
              testsByType['bonus_oejts12'],
            isCompleted:
              Boolean(testsByType['bonus_oejts12'] && testsByType['bonus_mbti40']) ||
              Boolean(testsByType['mbti_integrado']),
            isInProgress:
              !Boolean(testsByType['mbti_integrado']) &&
              Boolean(testsByType['bonus_oejts12']) !== Boolean(testsByType['bonus_mbti40']),
            resultBadge:
              testsByType['bonus_oejts12'] && testsByType['bonus_mbti40']
                ? 'MBTI Integrado'
                : testsByType['mbti_integrado']
                ? testsByType['mbti_integrado'].blendKey || 'MBTI Integrado'
                : testsByType['bonus_oejts12'] || testsByType['bonus_mbti40']
                ? '1/2 Blocos'
                : undefined,
          },
        ];

      case 'origem':
        return [
          {
            id: 'bigfive',
            levelNumber: 1,
            testName: 'BIG SIX — Traços de Personalidade',
            shortName: 'BIG SIX',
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
            testName: 'YSQ-S3 — Crenças e Padrões Emocionais',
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
            testName: 'Origem e Apego Adulto — Vínculos e Padrões Afetivos',
            shortName: 'Origem e Apego Adulto',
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
            testName: 'SD3 — Tríade Obscura da Personalidade',
            shortName: 'SD3',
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
          {
            id: 'origem_disc',
            levelNumber: 5,
            testName: 'ORIGEM DISC — Influências Familiares na Formação do Perfil',
            shortName: 'ORIGEM DISC',
            dimensionId: 'origem',
            dimensionName: 'Origem',
            accentColor: '#6366F1',
            estimatedMinutes: 14,
            description:
              'Investiga suas referências familiares e ambientais até os 18 anos em diálogo direto com o seu perfil comportamental DISC atual.',
            objective:
              'Identificar o que em seu comportamento atual é essência natural versus herança aprendida de figuras de autoridade e ambiente familiar.',
            investigates:
              '32 afirmativas sobre modelos de firmeza, influência, acolhimento e regra na infância e adolescência comparadas aos vetores DISC.',
            reveals:
              'Convergência entre perfil aprendido e natural, áreas de emancipação comportamental e dossiê de autonomia adulta.',
            structure: [
              { title: '32 Itens de Origem Comportamental', desc: 'Mapeamento retrospectivo das referências parentais e escolares até os 18 anos.' },
              { title: 'Cruzamento ORIGEM × DISC', desc: 'Comparação matemática entre o padrão herdado e seu comportamento presente.' },
              { title: 'Relatório de Emancipação', desc: 'Diretrizes para integrar forças familiares e neutralizar adaptações inconscientes.' },
            ],
            record: testsByType['origem_disc'],
            isCompleted: !!testsByType['origem_disc'],
            isInProgress: false,
            resultBadge: testsByType['origem_disc']
              ? testsByType['origem_disc'].blendKey || 'ORIGEM DISC'
              : undefined,
          },
        ];

      case 'mentalidade':
        return [
          {
            id: 'mapamental',
            levelNumber: 1,
            testName: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
            shortName: 'Mapa do Perfil Mental',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#06B6D4',
            estimatedMinutes: 25,
            description: 'Integra os 4 quadrantes cerebrais (Tarefa, Liberdade, Estrutura e Relacionamento) ao Diagnóstico SEI 360° (VARK, Kolb e Gardner) em 4 blocos separados e relatório neuro-cognitivo unificado.',
            objective: 'Identificar sua dominância cerebral, canais sensoriais, ciclo experiencial, inteligências múltiplas e a correlação funcional entre cérebro e estilo de aprendizagem.',
            investigates: 'Bloco 1: Dominância T, L, E, R (25 itens); Bloco 2: Sensorial VARK (20); Bloco 3: Ciclo de Kolb (20); Bloco 4: Inteligências de Gardner (35).',
            reveals: 'Relatórios completos e separados de Perfil Mental e SEI 360°, mais a aba exclusiva Cérebro × SEI conectando quadrantes cerebrais aos canais sensoriais (ex.: Auditivo ↔ Límbico/Temporal).',
            structure: [
              { title: 'Bloco 1: Dominância Cerebral (25 itens)', desc: 'Mapeia T, L, E e R nos 4 quadrantes cerebrais.' },
              { title: 'Blocos 2–4: Diagnóstico SEI 360° (75 itens)', desc: 'Sensorial VARK (20), Experiencial Kolb (20) e Inteligências de Gardner (35).' },
              { title: 'Relatórios Separados + Cérebro × SEI', desc: 'Abas independentes de cada instrumento + integração neuro-cognitiva.' },
            ],
            record: testsByType['mapamental'] || testsByType['mentalidade'],
            isCompleted: !!(testsByType['mapamental'] || testsByType['mentalidade']),
            isInProgress: false,
            resultBadge: (testsByType['mapamental'] || testsByType['mentalidade'])
              ? (testsByType['mapamental'] || testsByType['mentalidade']).blendKey || 'Mapa do Perfil Mental'
              : undefined,
          },
          {
            id: 'mindset_top',
            levelNumber: 2,
            testName: 'Mindset de Crescimento — Mentalidade de Desenvolvimento',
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
            testName: 'MAAS Sabotadores — Padrões Mentais e Autoconsciência',
            shortName: 'MAAS Sabotadores',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#F59E0B',
            estimatedMinutes: 20,
            description: 'Mantém intacto o diagnóstico completo dos Sabotadores da Mente (45 itens — Inteligência Positiva) e acrescenta em Bloco 2 o módulo Consciência Atencional (base MAAS — 15 itens).',
            objective: 'Mapear os padrões mentais automáticos que sabotam performance e cruzar com o grau de presença atencional e operação em piloto automático.',
            investigates: 'Bloco 1: O Crítico e 9 Sabotadores Cúmplices (45 itens). Bloco 2: 7 facetas de Consciência Atencional base MAAS (15 itens).',
            reveals: 'Relatório completo original dos Sabotadores (Painel, Principais, Ranking, Plano) + aba Presença (MAAS) com cruzamento entre presença atenta e interceptação de sabotadores.',
            structure: [
              { title: 'Bloco 1: 45 Questões Sabotadores', desc: 'Diagnóstico completo original dos sabotadores com escala Likert 1 a 5.' },
              { title: 'Bloco 2: 15 Itens Presença (MAAS)', desc: 'Consciência Atencional cotidiana, atenção em conversas e piloto automático.' },
              { title: 'Guia do Sábio + Integração MAAS', desc: 'Antídotos do Sábio potencializados por práticas de atenção plena no presente.' },
            ],
            record: testsByType['sabotadores'],
            isCompleted: !!testsByType['sabotadores'],
            isInProgress: false,
            resultBadge: testsByType['sabotadores']
              ? testsByType['sabotadores'].blendKey || 'Sabotadores + MAAS'
              : undefined,
          },
          {
            id: 'ancoras',
            levelNumber: 4,
            testName: 'P³ — Perfil Profissional e Potencial de Carreira',
            shortName: 'P³',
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
          {
            id: 'ipip_via_r',
            levelNumber: 5,
            testName: 'VIA 24 — 24 Forças de Caráter e 6 Virtudes',
            shortName: 'VIA 24',
            dimensionId: 'mentalidade',
            dimensionName: 'Mentalidade',
            accentColor: '#0EA5E9',
            estimatedMinutes: 18,
            description:
              'Mapeamento completo das 24 Forças de Caráter organizadas nas 6 Virtudes Universais segundo a Psicologia Positiva (Peterson & Seligman).',
            objective:
              'Identificar suas Forças de Assinatura (Top 5), forças intermediárias e alavancas menos utilizadas para excelência sustentável.',
            investigates:
              '96 itens avaliando Sabedoria, Coragem, Humanidade, Justiça, Temperança e Transcendência em situações reais.',
            reveals:
              'Ranking integral das 24 forças (1º ao 24º), perfil das 6 virtudes e plano estratégico de uso consciente sem hiperexpressão.',
            structure: [
              { title: '96 Itens IPIP-VIA-R', desc: 'Avaliação de traços virtuosos com balanceamento psicométrico de itens reversos.' },
              { title: '6 Virtudes & 24 Forças', desc: 'Visualização completa da arquitetura de valores e recursos pessoais.' },
              { title: 'Top 5 Forças de Assinatura', desc: 'Guia prático de aplicação no trabalho, liderança e realização pessoal.' },
            ],
            record: testsByType['ipip_via_r'] || testsByType['bonus_ipip_via_r'],
            isCompleted: !!(testsByType['ipip_via_r'] || testsByType['bonus_ipip_via_r']),
            isInProgress: false,
            resultBadge:
              testsByType['ipip_via_r'] || testsByType['bonus_ipip_via_r']
                ? 'VIA 24 Forças'
                : undefined,
          },
        ];

      case 'emocional':
        return [
          {
            id: 'ie',
            levelNumber: 1,
            testName: 'IE — Inteligência Emocional',
            shortName: 'IE',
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
            testName: 'Autorregulação DERS-36 — Regulação Emocional e Autocontrole',
            shortName: 'Autorregulação DERS-36',
            dimensionId: 'emocional',
            dimensionName: 'Emocional',
            accentColor: '#14B8A6',
            estimatedMinutes: 16,
            description: 'Une a escala completa oficial DERS-36 (36 itens — Gratz & Roemer, 2004) ao bloco executivo de Autorregulação Comportamental (20 itens em 5 indicadores práticos).',
            objective: 'Avaliar consciência, clareza, metas, impulsos, estratégias e aceitação emocional e cruzar com contenção de impulsos, disciplina e consistência na prática.',
            investigates: 'Bloco 1: 6 dimensões DERS-36 (36 itens). Bloco 2: Controle de Impulsos, Persistência, Ajuste Comportamental, Controle de Distrações e Consistência (20 itens).',
            reveals: 'Diagnóstico DERS-36 completo + aba Autorregulação com gráficos, ponto de atenção executivo e cruzamento Emocional × Executivo.',
            structure: [
              { title: 'Bloco 1: 36 Itens DERS-36 Oficiais', desc: 'As 6 subescalas psicométricas com comparação comunitária e clínica.' },
              { title: 'Bloco 2: 20 Itens Autorregulação', desc: '5 indicadores comportamentais práticos de autocontrole e constância.' },
              { title: 'Integração Emocional × Executiva', desc: 'Cruzamento das dificuldades internas com a tradução em autogestão diária.' },
            ],
            record: testsByType['ders'],
            isCompleted: !!testsByType['ders'],
            isInProgress: false,
            resultBadge: testsByType['ders']
              ? testsByType['ders'].blendKey || 'Autorregulação DERS-36'
              : undefined,
          },
          {
            id: 'peap',
            levelNumber: 3,
            testName: 'PEAP — Mentalidade de Realização Pessoal',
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
            testName: 'PERMA — Bem-Estar e Florescimento',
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
          {
            id: 'eneagrama',
            levelNumber: 5,
            testName: 'Eneagrama — Personalidade e Autoconhecimento',
            shortName: 'Eneagrama',
            dimensionId: 'emocional',
            dimensionName: 'Emocional',
            accentColor: '#D97706',
            estimatedMinutes: 15,
            description:
              'Mapeia os 9 Eneatipos de personalidade, Asa dominante, Centros de Inteligência (Instintivo, Emocional, Mental) e setas de integração.',
            objective:
              'Revelar a motivação central inconsciente, o medo básico, a paixão emocional e os caminhos de crescimento e alerta sob estresse.',
            investigates:
              '50 afirmativas psicométricas calibradas cobrindo os 9 tipos e as dinâmicas de equilíbrio entre agir, sentir e pensar.',
            reveals:
              'Eneatipo principal com Asa (ex.: 3w2), mandala dos 9 pontos, flechas de estresse/integração e plano de maturidade emocional.',
            structure: [
              { title: '50 Itens de Motivação Profunda', desc: 'Mapeamento dos 9 estilos motivacionais, defesas emocionais e desejos centrais.' },
              { title: 'Mandala & Centros de Inteligência', desc: 'Distribuição entre centros Instintivo, Cardíaco/Emocional e Mental.' },
              { title: 'Setas & Asa Dominante', desc: 'Caminhos concretos de desenvolvimento e regulação sob pressão.' },
            ],
            record: testsByType['eneagrama'] || testsByType['enneagram'],
            isCompleted: !!(testsByType['eneagrama'] || testsByType['enneagram']),
            isInProgress: false,
            resultBadge:
              testsByType['eneagrama'] || testsByType['enneagram']
                ? (testsByType['eneagrama'] || testsByType['enneagram']).eneagramaResult?.wingCode
                  ? `Tipo ${(testsByType['eneagrama'] || testsByType['enneagram']).eneagramaResult!.wingCode}`
                  : (testsByType['eneagrama'] || testsByType['enneagram']).blendKey || 'Eneagrama'
                : undefined,
          },
        ];

      case 'temperamento':
      default:
        return [
          {
            id: 'temperamento',
            levelNumber: 1,
            testName: '4 Temperamentos — Perfil dos Temperamentos',
            shortName: '4 Temperamentos',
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
            testName: 'TCI — Temperamento e Caráter',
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
            testName: 'KTS-II — Tipos Psicológicos e Temperamentais',
            shortName: 'KTS-II',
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
            testName: 'Frustração — Padrões de Reação à Frustração',
            shortName: 'Frustração',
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
          {
            id: 'neurotemperamento',
            levelNumber: 5,
            testName: 'Perfil Neurotemperamental (BIS/BAS) — Sensibilidade, Impulsividade e Reatividade',
            shortName: 'Perfil Neurotemperamental (BIS/BAS)',
            dimensionId: 'temperamento',
            dimensionName: 'Temperamento',
            accentColor: '#0F766E',
            estimatedMinutes: 18,
            description:
              'Bateria integrativa de 3 blocos neurocomportamentais que une ativação/inibição (BIS/BAS), controle de impulso e sensibilidade de processamento.',
            objective:
              'Quantificar como seu sistema nervoso responde a recompensas, alertas, urgências decisórias e estímulos sensoriais/ambientais.',
            investigates:
              'Bloco 1: BIS/BAS (36 itens), Bloco 2: Controle de Impulso (24 itens) e Bloco 3: Sensibilidade Sensorial e Emocional (24 itens).',
            reveals:
              'Mapa neurotemperamental completo integrando energia de aproximação, cautela biológica, regulação de impulso e limiar sensorial.',
            structure: [
              { title: 'Bloco 1: BIS/BAS (36 itens)', desc: 'Sistemas de Ativação Comportamental (Impulso, Recompensa, Diversão) e Inibição.' },
              { title: 'Bloco 2: Impulso COMET (24 itens)', desc: 'Planejamento motor, tolerância à espera e deliberação sob pressão.' },
              { title: 'Bloco 3: Sensibilidade (24 itens)', desc: 'Profundidade de processamento sensorial, empatia ambiental e manejo de sobrecarga.' },
            ],
            record:
              testsByType['neurotemperamento'] ||
              testsByType['bonus_comet_sensibilidade'] ||
              testsByType['bonus_comet_impulso'] ||
              testsByType['bonus_ipip_bis_bas'],
            isCompleted: (() => {
              const done =
                (testsByType['bonus_ipip_bis_bas'] ? 1 : 0) +
                (testsByType['bonus_comet_impulso'] ? 1 : 0) +
                (testsByType['bonus_comet_sensibilidade'] ? 1 : 0);
              return done >= 3 || Boolean(testsByType['neurotemperamento']);
            })(),
            isInProgress: (() => {
              const done =
                (testsByType['bonus_ipip_bis_bas'] ? 1 : 0) +
                (testsByType['bonus_comet_impulso'] ? 1 : 0) +
                (testsByType['bonus_comet_sensibilidade'] ? 1 : 0);
              return done > 0 && done < 3 && !Boolean(testsByType['neurotemperamento']);
            })(),
            resultBadge: (() => {
              const done =
                (testsByType['bonus_ipip_bis_bas'] ? 1 : 0) +
                (testsByType['bonus_comet_impulso'] ? 1 : 0) +
                (testsByType['bonus_comet_sensibilidade'] ? 1 : 0);
              if (done >= 3 || testsByType['neurotemperamento']) return 'Neurotemp. 3/3';
              if (done > 0) return `${done}/3 Blocos`;
              return undefined;
            })(),
          },
        ];

      case 'bonus': {
        const allBonusItems = getUnifiedBonusDisplayItems();
        const buildBonusAreaState = (itemKeys: string[], isBatteryArea = false) => {
          let completedModules = 0;
          let anyDone = false;
          let latestRecord: CompletedTestRecord | undefined;

          itemKeys.forEach((key) => {
            if (key === 'roda_vida_competencias') {
              const rec = testsByType['roda_vida_competencias'];
              if (rec) {
                anyDone = true;
                completedModules += 1;
                if (
                  !latestRecord ||
                  new Date(rec.completedAt).getTime() > new Date(latestRecord.completedAt).getTime()
                ) {
                  latestRecord = rec;
                }
              }
              return;
            }
            const found = allBonusItems.find((item) => item.key === key);
            const instIds = found ? found.instrumentIds : [key];
            const recs = instIds
              .map((instId) => testsByType[toCometBonusTestId(instId)])
              .filter((r): r is CompletedTestRecord => Boolean(r));
            if (recs.length > 0) anyDone = true;
            if (recs.length === instIds.length && instIds.length > 0) {
              completedModules += 1;
            }
            recs.forEach((rec) => {
              if (
                !latestRecord ||
                new Date(rec.completedAt).getTime() > new Date(latestRecord.completedAt).getTime()
              ) {
                latestRecord = rec;
              }
            });
          });

          const isCompleted = itemKeys.length > 0 && completedModules === itemKeys.length;
          const isInProgress = !isCompleted && anyDone;
          const badgeUnit = isBatteryArea
            ? itemKeys.length === 1
              ? 'bateria'
              : 'baterias'
            : 'feitos';
          const resultBadge =
            completedModules > 0
              ? `${completedModules}/${itemKeys.length} ${badgeUnit}`
              : anyDone
              ? 'Em andamento'
              : undefined;

          return {
            record: latestRecord,
            isCompleted,
            isInProgress,
            resultBadge,
          };
        };

        const area1 = buildBonusAreaState([
          'inst:comet_resiliencia:v1',
          'inst:comet_proposito:v1',
          'inst:dons_espirituais:v1',
        ]);
        const area2 = buildBonusAreaState([
          'inst:comet_engajamento_analitico:v1',
          'inst:ipip_locus:v1',
          'inst:brief_cope:v1',
        ]);
        const area3 = buildBonusAreaState(
          ['bat:autoestima_vida_15', 'bat:conexao_afetiva_24', 'roda_vida_competencias'],
          true
        );
        const area4 = buildBonusAreaState([
          'inst:phq4:v1',
          'bat:mood_dual_29',
          'bat:anxiety_stress_28',
          'bat:distress_somatic_25',
          'bat:trauma_26',
          'bat:adhd_diff_22',
          'inst:gds15:v1',
          'inst:comet_ansiedade_estado:v1',
        ]);
        const area5 = buildBonusAreaState([
          'inst:cbi:v1',
          'inst:whoqol_bref:v1',
          'inst:audit:v1',
          'inst:comet_alimentacao_sono:v1',
          'inst:comet_comunicacao_social:v1',
        ]);

        return [
          {
            id: 'bonus_area_identidade',
            levelNumber: 1,
            testName: 'Propósito, Resiliência e Dons',
            shortName: 'Propósito, Resiliência e Dons',
            dimensionId: 'bonus',
            dimensionName: 'Bônus',
            accentColor: '#D97706',
            estimatedMinutes: 30,
            description:
              'Reúne Resiliência (15 itens), Propósito (15 itens) e Dons Espirituais (100 itens) em trilha livre de autoconhecimento.',
            objective:
              'Avaliar sua capacidade de recuperação diante de adversidades, a clareza de sentido e direção de vida e a identificação e desenvolvimento dos dons espirituais, ministeriais e operacionais.',
            investigates:
              'Estratégias de adaptação emocional sob pressão, alinhamento prático com propósito e os 20 dons (1 Coríntios 12, Efésios 4 e Romanos 12).',
            reveals:
              'Relatórios gráficos individuais independentes de Resiliência, Propósito e Dons Espirituais com orientações práticas e desenvolvimento.',
            structure: [
              { title: 'Resiliência (15 itens)', desc: 'Adaptação, firmeza sob pressão e recuperação após contratempos.' },
              { title: 'Propósito (15 itens)', desc: 'Senso de significado, valores e clareza de rumo cotidiano.' },
              { title: 'Dons Espirituais (100 itens)', desc: 'Identificação e desenvolvimento dos 20 dons espirituais, ministeriais e operacionais.' },
            ],
            bonusCategory: '01_identidade',
            bonusItemKeys: [
              'inst:comet_resiliencia:v1',
              'inst:comet_proposito:v1',
              'inst:dons_espirituais:v1',
            ],
            bonusOptionCount: 3,
            ...area1,
          },
          {
            id: 'bonus_area_cognicao',
            levelNumber: 2,
            testName: 'Cognição, Lócus & Enfrentamento',
            shortName: 'Cognição & Coping',
            dimensionId: 'bonus',
            dimensionName: 'Bônus',
            accentColor: '#EA580C',
            estimatedMinutes: 20,
            description:
              'Integra Engajamento Analítico (18), Lócus de Controle (24) e Brief COPE (28 itens em 14 estratégias).',
            objective:
              'Mapear curiosidade intelectual, percepção de controle interno/externo e respostas reais de enfrentamento sob estresse.',
            investigates:
              'Profundidade analítica, tríade de controle (Interno × Outros × Acaso) e 14 estratégias do Brief COPE.',
            reveals:
              'Equilíbrio entre coping ativo, adaptativo e evitativo, autonomia decisória e estilo investigativo.',
            structure: [
              { title: 'Engajamento Analítico (18 itens)', desc: 'Abertura para investigação profunda e raciocínio complexo.' },
              { title: 'Lócus de Controle (24 itens)', desc: 'Percepção de agência pessoal vs. fatores externos e acaso.' },
              { title: 'Brief COPE (28 itens)', desc: '14 estratégias clássicas de enfrentamento agrupadas em 3 grandes eixos.' },
            ],
            bonusCategory: '04_cognicao',
            bonusItemKeys: [
              'inst:comet_engajamento_analitico:v1',
              'inst:ipip_locus:v1',
              'inst:brief_cope:v1',
            ],
            bonusOptionCount: 3,
            ...area2,
          },
          {
            id: 'bonus_area_autoestima_vinculos',
            levelNumber: 3,
            testName: 'Autoestima, Conexão & Vínculos',
            shortName: 'Autoestima & Vínculos',
            dimensionId: 'bonus',
            dimensionName: 'Bônus',
            accentColor: '#E11D48',
            estimatedMinutes: 30,
            description:
              '3 módulos integrados: Autoestima & Satisfação com a Vida (15 itens), Conexão Social & Relação Afetiva (24 itens) e Roda da Vida & Roda das Competências (96 itens).',
            objective:
              'Cruzar autovalorização, satisfação, vínculos afetivos e autoavaliação completa de vida e competências.',
            investigates:
              'Autoestima (10), Satisfação com a Vida (5), Conexão Social (14), Relação Afetiva (10), 12 áreas da Roda da Vida (60) e 12 Competências (36).',
            reveals:
              'Análise cruzada relacional e relatório completo das duas rodas (resumo, gráficos radar, explicações e PDI).',
            structure: [
              { title: 'Autoestima & Satisfação (15 itens)', desc: '2 blocos integrando autovalorização e satisfação global.' },
              { title: 'Conexão & Relação Afetiva (24 itens)', desc: '2 blocos avaliando pertencimento social e vínculo próximo.' },
              { title: 'Roda da Vida & Competências (96 itens)', desc: 'Autoavaliação completa com as duas rodas sempre juntas, gráficos radar, explicações e PDI.' },
            ],
            bonusCategory: '05_autoimagem',
            bonusItemKeys: ['bat:autoestima_vida_15', 'bat:conexao_afetiva_24', 'roda_vida_competencias'],
            bonusOptionCount: 3,
            ...area3,
          },
          {
            id: 'bonus_area_clinica',
            levelNumber: 4,
            testName: 'Saúde Mental & Triagem Clínica (CRP/CRM)',
            shortName: 'Saúde Mental CRP/CRM',
            dimensionId: 'bonus',
            dimensionName: 'Bônus',
            accentColor: '#0D9488',
            estimatedMinutes: 35,
            description:
              '8 protocolos clínicos (PHQ-4, GDS-15, Ansiedade Momentânea e 5 baterias diferenciais de humor, ansiedade, trauma e atenção).',
            objective:
              'Oferecer rastreamento clínico estruturado e leitura cruzada entre escalas internacionais sob registro CRP/CRM.',
            investigates:
              'PHQ-9 + CES-D, GAD-7 + DASS-21, K10 + PHQ-15, PC-PTSD-5 + PCL-5, ASRS-6 + GAD-7 + PHQ-9, PHQ-4, GDS-15 e Ansiedade Momentânea.',
            reveals:
              'Faixas oficiais, alertas de segurança automáticos, quadrantes clínicos e relatórios vinculados a registro profissional.',
            structure: [
              { title: '5 Baterias Clínicas Diferenciais', desc: 'Humor, Ansiedade/Estresse, Desgaste Emocional, Trauma e Atenção.' },
              { title: '3 Triagens Diretas (PHQ-4, GDS-15, Ansiedade Momentânea)', desc: 'Rastreio rápido (1 min), geriátrico (60+) e estado emocional atual.' },
              { title: 'Validação CRP / CRM', desc: 'Acesso protegido por registro profissional ativo antes da aplicação.' },
            ],
            bonusCategory: '07_profissional',
            bonusRequiresProfessional: true,
            bonusItemKeys: [
              'inst:phq4:v1',
              'bat:mood_dual_29',
              'bat:anxiety_stress_28',
              'bat:distress_somatic_25',
              'bat:trauma_26',
              'bat:adhd_diff_22',
              'inst:gds15:v1',
              'inst:comet_ansiedade_estado:v1',
            ],
            bonusOptionCount: 8,
            ...area4,
          },
          {
            id: 'bonus_area_ocupacional',
            levelNumber: 5,
            testName: 'Burnout, Saúde & Qualidade de Vida (CRP/CRM)',
            shortName: 'Burnout & Saúde CRP/CRM',
            dimensionId: 'bonus',
            dimensionName: 'Bônus',
            accentColor: '#0F766E',
            estimatedMinutes: 23,
            description:
              '5 protocolos ocupacionais e de saúde integral: CBI, WHOQOL-BREF, AUDIT, Alimentação, Corpo e Sono e Comunicação.',
            objective:
              'Mapear desgaste profissional, qualidade de vida em 4 domínios, comportamento alimentar/sono, álcool e comunicação.',
            investigates:
              'CBI (19), WHOQOL-BREF (26), AUDIT (10), Alimentação, Corpo e Sono (16) e Comunicação (12).',
            reveals:
              'Perfis por domínio (0–100), zonas de risco OMS, impacto funcional e critérios de encaminhamento sob CRP/CRM.',
            structure: [
              { title: 'CBI & WHOQOL-BREF OMS', desc: 'Esgotamento e Burnout e 4 domínios de qualidade de vida.' },
              { title: 'AUDIT & Alimentação, Corpo e Sono', desc: 'Padrões de consumo de álcool e hábitos e percepções pessoais.' },
              { title: 'Comunicação', desc: 'Comunicação e flexibilidade social sob supervisão CRP/CRM.' },
            ],
            bonusCategory: '07_profissional',
            bonusRequiresProfessional: true,
            bonusItemKeys: [
              'inst:cbi:v1',
              'inst:whoqol_bref:v1',
              'inst:audit:v1',
              'inst:comet_alimentacao_sono:v1',
              'inst:comet_comunicacao_social:v1',
            ],
            bonusOptionCount: 5,
            ...area5,
          },
        ];
      }
    }
  };

  const baseLevels = getLevelsForDimension(dimensionId);
  const allBonusItems = React.useMemo(() => getUnifiedBonusDisplayItems(), []);

  const activeBonusArea = React.useMemo(() => {
    if (dimensionId !== 'bonus' || !activeBonusAreaId) return null;
    return baseLevels.find((l) => l.id === activeBonusAreaId) || null;
  }, [dimensionId, activeBonusAreaId, baseLevels]);

  const levels = React.useMemo<ChallengeLevelItem[]>(() => {
    if (!activeBonusArea || !activeBonusArea.bonusItemKeys) return baseLevels;

    return activeBonusArea.bonusItemKeys
      .map((itemKey, idx): ChallengeLevelItem | null => {
        if (itemKey === 'roda_vida_competencias') {
          const rec = testsByType['roda_vida_competencias'];
          const isDone = Boolean(rec);
          const avgBadge = rec?.rodaVidaCompetenciasResult
            ? `Vida ${rec.rodaVidaCompetenciasResult.wheelAverage.toFixed(1)} · Comp ${rec.rodaVidaCompetenciasResult.competenceAverage.toFixed(1)}`
            : isDone
            ? 'Concluído'
            : undefined;
          return {
            id: 'roda_vida_competencias',
            levelNumber: idx + 1,
            testName: 'Roda da Vida & Roda das Competências',
            shortName: 'Rodas (Vida + Comp.)',
            dimensionId: 'bonus',
            dimensionName: activeBonusArea.shortName,
            accentColor: '#E11D48',
            estimatedMinutes: 18,
            description:
              'Autoavaliação completa realizada sempre com as duas rodas juntas (96 itens): 12 pilares da vida (escala 1–10) e 12 competências comportamentais (escala 1–5).',
            objective:
              'Oferecer uma fotografia integrada de quem você é hoje em equilíbrio de vida e maturidade de competências.',
            investigates:
              '12 áreas da Roda da Vida (60 questões) em sequência com 12 competências comportamentais (36 questões, incluindo itens invertidos).',
            reveals:
              'Resumo executivo, gráficos radar duplos, barras por eixo, explicações detalhadas, síntese cruzada e Plano de Ação (PDI).',
            structure: [
              { title: 'Bloco 1 · Roda da Vida (60 itens)', desc: '12 pilares fundamentais da vida avaliados em escala de 1 a 10.' },
              { title: 'Bloco 2 · Roda das Competências (36 itens)', desc: '12 competências comportamentais avaliadas em escala de 1 a 5 (nota 0–10).' },
              { title: 'Relatório Integrado & PDI', desc: 'Resumo, gráficos radar, explicações por eixo e prioridades práticas.' },
            ],
            record: rec,
            isCompleted: isDone,
            isInProgress: false,
            resultBadge: avgBadge,
            bonusRequiresProfessional: false,
          };
        }

        const unified = allBonusItems.find((u) => u.key === itemKey);
        if (!unified) return null;

        if (unified.kind === 'battery' && unified.battery) {
          const bat = unified.battery;
          const records = unified.instrumentIds
            .map((instId) => testsByType[toCometBonusTestId(instId)])
            .filter((r): r is CompletedTestRecord => Boolean(r));
          const isDone = records.length === unified.instrumentIds.length && unified.instrumentIds.length > 0;
          const isPartial = records.length > 0 && !isDone;
          const preferredRec = records[records.length - 1] || records[0];

          return {
            id: unified.key,
            levelNumber: idx + 1,
            testName: bat.title,
            shortName: unified.codeBadge,
            dimensionId: 'bonus',
            dimensionName: activeBonusArea.shortName,
            accentColor: activeBonusArea.accentColor,
            estimatedMinutes: bat.estimatedMinutes,
            description: bat.description,
            objective: bat.crossBenefit,
            investigates: `${bat.subtitle} · ${bat.instrumentIds
              .map((id) => getBonusInstrumentById(id)?.title || id)
              .join(' + ')}`,
            reveals: bat.crossBenefit,
            structure: bat.instrumentIds.map((instId, bIdx) => {
              const entry = getBonusInstrumentById(instId);
              return {
                title: `Bloco ${bIdx + 1}: ${entry?.code || instId}`,
                desc: entry?.shortDescription || 'Escala validada integrada em sequência.',
              };
            }),
            record: preferredRec,
            isCompleted: isDone,
            isInProgress: isPartial,
            resultBadge: isDone
              ? `${records.length}/${unified.instrumentIds.length} Blocos`
              : isPartial
              ? `${records.length}/${unified.instrumentIds.length} Parcial`
              : undefined,
            bonusCategory: bat.category,
            bonusRequiresProfessional: bat.requiresProfessional,
            bonusSingleItem: unified,
          };
        }

        if (unified.kind === 'instrument' && unified.instrument) {
          const entry = unified.instrument;
          const key = entry.cometNativeTestId || toCometBonusTestId(entry.id);
          const rec = testsByType[key];
          const isDone = Boolean(rec);
          const shortBand = rec?.bonusResult?.overallLabel
            ? rec.bonusResult.overallLabel.split('·')[0].trim().slice(0, 18)
            : undefined;

          return {
            id: unified.key,
            levelNumber: idx + 1,
            testName: entry.title,
            shortName: entry.code,
            dimensionId: 'bonus',
            dimensionName: activeBonusArea.shortName,
            accentColor: activeBonusArea.accentColor,
            estimatedMinutes: entry.estimatedMinutes,
            description: entry.shortDescription,
            objective: entry.purpose,
            investigates: `${entry.dossier.evaluatedDimensions.slice(0, 5).join(', ')} (${entry.dossier.questionCount} itens).`,
            reveals: `${entry.chartTitle}: ${entry.chartDescription}`,
            structure: [
              {
                title: `${entry.activeConfig?.questions.length ?? entry.dossier.questionCount} Itens (${entry.dossier.responseScale})`,
                desc: 'Aplicação fiel às afirmações e escala originais do instrumento.',
              },
              {
                title: `Apuração ${entry.dossier.scoringMethod}`,
                desc: 'Cálculo automático segundo os critérios e faixas de referência de cada instrumento.',
              },
              {
                title: 'Relatório Estruturado em 4 Abas',
                desc: 'Painel gráfico, traços explicados, forças práticas e conduta.',
              },
            ],
            record: rec,
            isCompleted: isDone,
            isInProgress: false,
            resultBadge: shortBand || (isDone ? entry.code : undefined),
            bonusCategory: entry.category,
            bonusRequiresProfessional: entry.library === 'professional',
            bonusSingleItem: unified,
          };
        }

        return null;
      })
      .filter((x): x is ChallengeLevelItem => Boolean(x));
  }, [activeBonusArea, baseLevels, allBonusItems, testsByType]);

  const completedBonusModulesCount = React.useMemo(() => {
    if (dimensionId !== 'bonus') return 0;
    const bonusDone = allBonusItems.filter((item) => {
      const recs = item.instrumentIds
        .map((id) => testsByType[toCometBonusTestId(id)])
        .filter(Boolean);
      return recs.length === item.instrumentIds.length && item.instrumentIds.length > 0;
    }).length;
    return bonusDone + (testsByType['roda_vida_competencias'] ? 1 : 0);
  }, [dimensionId, allBonusItems, testsByType]);

  const completedBonusRecordsList = React.useMemo(() => {
    if (dimensionId !== 'bonus') return [];
    const seen = new Set<string>();
    const list: CompletedTestRecord[] = [];
    allUserTests.forEach((rec) => {
      if (rec.bonusResult && !seen.has(rec.testType)) {
        seen.add(rec.testType);
        list.push(rec);
      }
    });
    return list;
  }, [dimensionId, allUserTests]);

  const crossInsights = React.useMemo(() => {
    if (dimensionId !== 'bonus') return [];
    return analyzeCrossMethodResults(testsByType);
  }, [dimensionId, testsByType]);

  const getCompanyLevelAvailability = (lvl: ChallengeLevelItem) => {
    if (!companyShareContext) return { hasCredit: false, isUnlimited: false, remaining: 0 };
    if (lvl.bonusSingleItem?.kind === 'battery' && lvl.bonusSingleItem.battery) {
      const bals = lvl.bonusSingleItem.battery.instrumentIds.map((id) =>
        getCompanyTestBalance(companyShareContext.companyId, toCometBonusTestId(id))
      );
      return {
        hasCredit: bals.every((b) => b.isUnlimited || b.remaining > 0),
        isUnlimited: bals.every((b) => b.isUnlimited),
        remaining: Math.min(...bals.map((b) => b.remaining)),
      };
    }
    if (lvl.bonusSingleItem?.kind === 'instrument' && lvl.bonusSingleItem.instrument) {
      const tid =
        lvl.bonusSingleItem.instrument.cometNativeTestId ||
        toCometBonusTestId(lvl.bonusSingleItem.instrument.id);
      const b = getCompanyTestBalance(companyShareContext.companyId, tid);
      return {
        hasCredit: b.isUnlimited || b.remaining > 0,
        isUnlimited: b.isUnlimited,
        remaining: b.remaining,
      };
    }
    if (lvl.bonusItemKeys && lvl.bonusItemKeys.length > 0) {
      let availableCount = 0;
      lvl.bonusItemKeys.forEach((key) => {
        if (key === 'roda_vida_competencias') {
          const b = getCompanyTestBalance(companyShareContext.companyId, 'roda_vida_competencias');
          if (b.isUnlimited || b.remaining > 0) availableCount += 1;
          return;
        }
        const found = allBonusItems.find((item) => item.key === key);
        const ids = found ? found.instrumentIds : [key];
        const ok = ids.every((instId) => {
          const b = getCompanyTestBalance(
            companyShareContext.companyId,
            toCometBonusTestId(instId)
          );
          return b.isUnlimited || b.remaining > 0;
        });
        if (ok) availableCount += 1;
      });
      return {
        hasCredit: availableCount > 0,
        isUnlimited: false,
        remaining: availableCount,
      };
    }
    const b = getCompanyTestBalance(companyShareContext.companyId, lvl.id);
    return {
      hasCredit: b.isUnlimited || b.remaining > 0,
      isUnlimited: b.isUnlimited,
      remaining: b.remaining,
    };
  };

  const totalLevels = levels.length;
  const completedLevels = companyShareContext
    ? levels.filter((l) => getCompanyLevelAvailability(l).hasCredit).length
    : levels.filter((l) => l.isCompleted).length;
  const isDimensionMastered = completedLevels === totalLevels && totalLevels > 0;
  const dimensionProgressPercent = totalLevels > 0 ? Math.round((completedLevels / totalLevels) * 100) : 0;

  // Na Fase Bônus Nível 1, clicar em uma das 5 Áreas entra na trilha de ícones daquela área;
  // em qualquer teste individual (Nível 2 ou Dimensões 1..5), abre o LevelDetailModal.
  const handleLevelClick = (level: ChallengeLevelItem) => {
    if (dimensionId === 'bonus' && !level.bonusSingleItem && level.bonusItemKeys) {
      setActiveBonusAreaId(level.id);
      return;
    }
    setSelectedCompletedLevel(level);
  };

  return (
    <div className="space-y-4 sm:space-y-5">

      {/* ── CARD COMPACTO DE RELATÓRIOS INDIVIDUAIS NO TOPO DA FASE BÔNUS ── */}
      {dimensionId === 'bonus' && !companyShareContext && (
        <div className="space-y-3">
          <div className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <GitCompareArrows className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                  Relatórios Bônus Individuais
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                  {completedBonusModulesCount}/20 módulos concluídos · {crossInsights.length}{' '}
                  {crossInsights.length === 1 ? 'análise relacionada' : 'análises relacionadas'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowBonusReportsDrawer((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer transition-colors shrink-0 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showBonusReportsDrawer ? 'Fechar Lista' : 'Ver Relatórios'}</span>
              {showBonusReportsDrawer ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {showBonusReportsDrawer && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 space-y-4">
              {crossInsights.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Análises Cruzadas Disponíveis ({crossInsights.length})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {crossInsights.map((ins) => {
                      const targetId = ins.instrumentIds[0];
                      const targetRec = targetId ? testsByType[toCometBonusTestId(targetId)] : undefined;
                      return (
                        <div
                          key={ins.id}
                          className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {ins.clusterTitle}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {ins.convergenceLabel}
                            </div>
                          </div>
                          {targetRec && onViewBonusReport && (
                            <button
                              type="button"
                              onClick={() => onViewBonusReport(targetRec)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              Abrir Análise
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Relatórios Bônus Concluídos ({completedBonusRecordsList.length})
                </div>
                {completedBonusRecordsList.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nenhum módulo Bônus foi concluído ainda. Clique em qualquer uma das 5 áreas abaixo para escolher um teste.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {completedBonusRecordsList.map((rec) => {
                      const recIcon = resolveTestIconUrl(
                        rec.testType,
                        rec.bonusResult?.instrumentTitle || rec.testTitle
                      );
                      return (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => onViewBonusReport?.(rec)}
                          className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 text-left flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {recIcon && (
                              <img
                                src={recIcon}
                                alt={rec.testTitle || rec.testType}
                                className="w-8 h-8 rounded-full object-contain shrink-0 bg-slate-100 dark:bg-slate-950/60 ring-1 ring-slate-200 dark:ring-white/10 p-0.5"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {getOfficialTestDisplayName(rec.testType, rec.bonusResult?.instrumentTitle || rec.testTitle)}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {rec.bonusResult?.overallLabel || rec.blendKey || 'Relatório pronto'}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── BANNER DA DIMENSÃO: IDENTIDADE, PROGRESSO E CONQUISTA ── */}
      <div className="p-3.5 sm:p-4.5 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 shadow-sm dark:shadow-md relative overflow-hidden text-slate-900 dark:text-white">
        {/* Barra superior de brilho sutil */}
        <div
          style={{ backgroundColor: activeBonusArea?.accentColor || dimensionColor }}
          className="absolute top-0 left-0 right-0 h-1"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {activeBonusArea && (
                <button
                  type="button"
                  onClick={() => setActiveBonusAreaId(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar às 5 Áreas</span>
                </button>
              )}

              <span
                style={{
                  borderColor: `${activeBonusArea?.accentColor || dimensionColor}60`,
                  color: activeBonusArea?.accentColor || dimensionColor,
                }}
                className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-slate-50 dark:bg-slate-950/80"
              >
                {activeBonusArea
                  ? `Área ${String(activeBonusArea.levelNumber).padStart(2, '0')} · Fase Bônus`
                  : dimensionId === 'bonus'
                  ? 'Fase Bônus'
                  : `Dimensão ${dimensionName}`}
              </span>

              {companyShareContext ? (
                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {completedLevels} de {totalLevels} {activeBonusArea ? 'módulos com saldo' : 'testes com saldo ativo'}
                </span>
              ) : isDimensionMastered ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  <span>{activeBonusArea ? 'Área Conquistada!' : 'Dimensão Conquistada!'}</span>
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {completedLevels} de {totalLevels} {activeBonusArea ? 'módulos conquistados' : 'níveis conquistados'}
                </span>
              )}
            </div>

            <h3
              style={{ fontFamily: FONT }}
              className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight"
            >
              {activeBonusArea
                ? activeBonusArea.testName
                : companyShareContext
                ? `Testes & Links · ${dimensionName}`
                : 'Mapa de Progressão & Missões'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {activeBonusArea ? activeBonusArea.description : dimensionTagline}
            </p>
          </div>

          {/* Barra de Progresso Rápido da Dimensão */}
          <div className="flex items-center gap-3 shrink-0 bg-slate-50 dark:bg-slate-950/60 p-2 sm:p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="w-24 sm:w-32 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-500 shadow-xs"
                style={{
                  width: `${Math.max(dimensionProgressPercent, 6)}%`,
                  backgroundColor: isDimensionMastered
                    ? '#10B981'
                    : activeBonusArea?.accentColor || dimensionColor,
                }}
              />
            </div>
            <span className="text-xs font-black text-slate-800 dark:text-slate-200 tabular-nums">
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
        {levels.length > 1 && levels.length <= 5 && (
          <div className="hidden lg:block absolute inset-x-16 top-14 h-1 pointer-events-none z-0">
            {/* Linha base pontilhada da trilha */}
            <div className="w-full h-0.5 border-t-2 border-dashed border-slate-300 dark:border-slate-700/60" />
            
            {/* Linha energizada de progresso entre níveis */}
            {completedLevels > 0 && (
              <div
                style={{
                  width: `${Math.min(100, (completedLevels / (totalLevels - 1 || 1)) * 100)}%`,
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
              : levels.length === 5
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 lg:gap-4'
          }`}
        >
          {levels.map((level, idx) => {
            const companyAvail = companyShareContext
              ? getCompanyLevelAvailability(level)
              : null;
            const isCompleted = companyShareContext ? false : level.isCompleted;
            const isInProgress = companyShareContext ? false : level.isInProgress;
            const isUnlocked = companyShareContext
              ? Boolean(companyAvail?.hasCredit)
              : isCompleted ||
                (level.bonusCategory
                  ? isBonusAreaVisibleForUser(currentUser)
                  : level.id === 'roda_vida_competencias'
                  ? isBonusAreaVisibleForUser(currentUser) || isTestUnlockedForUser(currentUser, level.id)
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
                    companyShareContext
                      ? `Abrir explicação e link de envio: ${level.testName}`
                      : isCompleted
                      ? `Nível Conquistado: ${level.testName} (Clique para ver apresentação e relatório)`
                      : `Ver apresentação e iniciar ${level.testName}`
                  }
                >
                  <ChallengeEmblem
                    testId={level.id}
                    state={
                      companyShareContext
                        ? isUnlocked
                          ? 'completed'
                          : 'locked'
                        : isCompleted
                        ? 'completed'
                        : isInProgress
                        ? 'in_progress'
                        : !isUnlocked
                        ? 'locked'
                        : 'available'
                    }
                    accentColor={level.accentColor}
                    size={levels.length >= 4 ? 'sm' : 'md'}
                    levelNumber={level.levelNumber}
                    resultBadge={
                      companyShareContext
                        ? companyAvail?.hasCredit
                          ? companyAvail.isUnlimited
                            ? '∞ Créditos'
                            : level.bonusItemKeys
                            ? `${companyAvail.remaining} ativos`
                            : `${companyAvail.remaining} disp.`
                          : undefined
                        : level.resultBadge
                    }
                  />
                </div>

                {/* CARD DE INFORMAÇÃO E AÇÃO DO NÍVEL */}
                <div
                  onClick={() => handleLevelClick(level)}
                  className={`w-full p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 text-left flex flex-col justify-between flex-1 cursor-pointer ${
                    !isUnlocked
                      ? 'bg-slate-100/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/60 grayscale saturate-0 opacity-75 hover:opacity-90'
                      : isCompleted || (companyShareContext && isUnlocked)
                      ? 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 shadow-xs dark:shadow-sm hover:border-emerald-300 dark:hover:border-emerald-700/70'
                      : 'bg-white/90 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Nível {String(level.levelNumber).padStart(2, '0')}
                      </span>

                      <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex items-center gap-1 shrink-0">
                        {level.bonusCategory && level.bonusOptionCount ? (
                          <>
                            <Layers className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                            <span>
                              {level.bonusOptionCount}{' '}
                              {level.bonusRequiresProfessional
                                ? 'protocolos'
                                : level.id === 'bonus_area_autoestima_vinculos'
                                ? 'baterias'
                                : 'testes'}
                            </span>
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
                    {companyShareContext ? (
                      isUnlocked ? (
                        <>
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60 shrink-0 tabular-nums">
                            <Link2 className="w-3 h-3" />
                            <span>
                              {companyAvail?.isUnlimited
                                ? 'Ilimitado'
                                : level.bonusItemKeys
                                ? `${companyAvail?.remaining} c/ saldo`
                                : `${companyAvail?.remaining} disp.`}
                            </span>
                          </span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLevelClick(level);
                            }}
                            style={{ backgroundColor: level.accentColor }}
                            className="px-2.5 py-1.5 rounded-xl font-black text-white text-[11px] flex items-center gap-1 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all shrink-0 whitespace-nowrap"
                          >
                            <span>{!level.bonusSingleItem && level.bonusItemKeys ? 'Ver Testes' : 'Abrir Link'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 shrink-0">
                            <Lock className="w-2.5 h-2.5 text-slate-500" />
                            <span>Sem Saldo</span>
                          </span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLevelClick(level);
                            }}
                            className="px-2.5 py-1.5 rounded-xl font-bold bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-[11px] flex items-center gap-1 shadow-xs cursor-pointer transition-all shrink-0 whitespace-nowrap"
                          >
                            <span>{!level.bonusSingleItem && level.bonusItemKeys ? 'Ver Testes' : 'Explicação'}</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </>
                      )
                    ) : isCompleted ? (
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
                          className="px-2 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 flex items-center gap-0.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <span>{!level.bonusSingleItem && (level.bonusCategory || level.bonusItemKeys) ? 'Ver Testes' : 'Ver Resumo'}</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </>
                    ) : isInProgress ? (
                      <>
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800/60 shrink-0">
                          <Zap className="w-3 h-3 fill-current" />
                          <span>{level.resultBadge || 'Em Andamento'}</span>
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLevelClick(level);
                          }}
                          style={{ backgroundColor: level.accentColor }}
                          className="px-2.5 py-1.5 rounded-xl font-black text-white text-[11px] flex items-center gap-1 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all shrink-0 whitespace-nowrap"
                        >
                          <span>Continuar</span>
                          <ArrowRight className="w-3 h-3" />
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
                              onRequestUnlockTest(level.bonusCategory || level.bonusItemKeys ? 'bonus_brief_cope' : level.id);
                            } else {
                              handleLevelClick(level);
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-xl font-black bg-[#F26522] hover:bg-[#d95517] text-white text-[11px] flex items-center gap-1 shadow-xs cursor-pointer transition-all shrink-0 whitespace-nowrap"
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
                          className="px-2.5 py-1.5 rounded-xl font-black text-white text-[11px] flex items-center gap-1 shadow-xs hover:opacity-95 active:scale-95 cursor-pointer transition-all shrink-0 whitespace-nowrap"
                        >
                          <span>{!level.bonusSingleItem && (level.bonusCategory || level.bonusItemKeys) ? 'Ver Testes' : 'Ver / Iniciar'}</span>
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
              {companyShareContext
                ? 'Clique em qualquer teste acima para abrir sua explicação completa e gerar o link exclusivo para envio aos colaboradores.'
                : 'Cada teste desta dimensão é independente, gera seu próprio relatório completo e não impõe ordem obrigatória.'}
            </span>
          </div>
        </div>

      </div>

      {/* ── MODAL DE DETALHES / APRESENTAÇÃO DO NÍVEL CONQUISTADO (SEÇÃO 7.C) ── */}
      {selectedCompletedLevel && (
        <LevelDetailModal
          level={selectedCompletedLevel}
          isLocked={
            selectedCompletedLevel.bonusCategory || selectedCompletedLevel.bonusItemKeys
              ? !isBonusAreaVisibleForUser(currentUser)
              : selectedCompletedLevel.id === 'roda_vida_competencias'
              ? !(adminViewMode || isBonusAreaVisibleForUser(currentUser) || isTestUnlockedForUser(currentUser, selectedCompletedLevel.id))
              : adminViewMode
              ? false
              : !isTestUnlockedForUser(currentUser, selectedCompletedLevel.id)
          }
          userId={currentUser.id}
          userName={currentUser.name}
          bonusUnlocked={adminViewMode || isBonusAreaVisibleForUser(currentUser)}
          testsByType={testsByType}
          companyShareContext={companyShareContext}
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
          onStartBonusInstrument={onStartBonusInstrument}
          onStartBonusBattery={onStartBonusBattery}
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
