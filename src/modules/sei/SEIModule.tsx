import React, { useMemo, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { LocaleProvider, useLocale } from './context/LocaleContext';
import UnifiedQuizRunner, { SeiBlockTimings } from './components/UnifiedQuizRunner';
import ComparisonView from './components/ComparisonView';
import VarkResultView from './components/VarkResultView';
import KolbResultView from './components/KolbResultView';
import GardnerResultView from './components/GardnerResultView';
import ModelGuideView from './components/ModelGuideView';
import { getSavedResults } from './lib/storage';
import {
  VarkScores,
  KolbScores,
  GardnerScores,
  getVarkResultProfile,
  getKolbResultProfile,
  getGardnerResultProfile,
  resolveEffectiveKolbKey,
  getKolbDisplayInfo,
  getKolbSecondaryStyle,
  localize,
} from './lib/scoring';
import { GardnerIntelligence, ModelType } from './data/quizData';
import { BookOpen, Compass, Eye, Layers, Sparkles } from 'lucide-react';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
} from '../../components/report-standard';

export interface SEIModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'quiz' | 'result';
  initialResult?: any;
}

const SEIModuleContent: React.FC<SEIModuleProps> = ({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'quiz',
  initialResult,
}) => {
  const { locale } = useLocale();
  const [viewMode, setViewMode] = useState<'quiz' | 'result'>(initialViewMode);
  const [activeModel, setActiveModel] = useState<ModelType | 'comparison' | 'guide'>('comparison');
  const [activeSeiResult, setActiveSeiResult] = useState<any>(initialResult);
  const [sessionTimings, setSessionTimings] = useState<SeiBlockTimings | undefined>(
    initialResult?.timings
  );

  const handleQuizComplete = (timings?: SeiBlockTimings) => {
    const saved = getSavedResults();
    const savedVark = saved.find((r) => r.model === 'vark');
    const savedKolb = saved.find((r) => r.model === 'kolb');
    const savedGardner = saved.find((r) => r.model === 'gardner');

    const resolvedTimings: SeiBlockTimings | undefined =
      timings ||
      (savedVark?.durationSeconds !== undefined ||
      savedKolb?.durationSeconds !== undefined ||
      savedGardner?.durationSeconds !== undefined
        ? {
            varkSeconds: savedVark?.durationSeconds || 0,
            kolbSeconds: savedKolb?.durationSeconds || 0,
            gardnerSeconds: savedGardner?.durationSeconds || 0,
            totalSeconds:
              (savedVark?.durationSeconds || 0) +
              (savedKolb?.durationSeconds || 0) +
              (savedGardner?.durationSeconds || 0),
          }
        : undefined);
    setSessionTimings(resolvedTimings);

    const effectiveKolbKey = resolveEffectiveKolbKey(
      savedKolb?.resultKey,
      savedKolb?.scores as KolbScores | undefined
    );

    const record: CompletedTestRecord = {
      id: `rec_sei_${Date.now()}`,
      testType: 'sei',
      testTitle: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
      participantId: currentUser.id,
      participantName: currentUser.name || 'Participante',
      participantEmail: currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: 80,
        I: 75,
        S: 70,
        C: 85,
      },
      primaryStyle: 'I',
      blendKey: 'SEI',
      seiResult: {
        varkKey: savedVark?.resultKey || 'BALANCED',
        varkScores: (savedVark?.scores as VarkScores) || { V: 5, A: 5, R: 5, K: 5 },
        kolbKey: effectiveKolbKey,
        kolbScores: (savedKolb?.scores as KolbScores) || { CE: 5, RO: 5, AC: 5, AE: 5 },
        gardnerKeys: savedGardner?.resultKey ? savedGardner.resultKey.split(',') : ['LOG', 'SPA'],
        gardnerScores: (savedGardner?.scores as GardnerScores) || {
          LOG: 4,
          LIN: 3,
          SPA: 4,
          MUS: 3,
          KIN: 3,
          INTER: 4,
          INTRA: 4,
        },
        ...(resolvedTimings ? { timings: resolvedTimings } : {}),
      },
    };

    setActiveSeiResult(record.seiResult);
    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }
    setViewMode('result');
    setActiveModel('comparison');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const savedResults = getSavedResults();
  const savedVark = savedResults.find((r) => r.model === 'vark');
  const savedKolb = savedResults.find((r) => r.model === 'kolb');
  const savedGardner = savedResults.find((r) => r.model === 'gardner');

  const varkScores: VarkScores =
    (activeSeiResult?.varkScores as VarkScores) ||
    (savedVark?.scores as VarkScores) || { V: 7, A: 3, R: 4, K: 6 };
  const varkKey = activeSeiResult?.varkKey || savedVark?.resultKey || 'BALANCED';

  const kolbScores: KolbScores =
    (activeSeiResult?.kolbScores as KolbScores) ||
    (savedKolb?.scores as KolbScores) || { CE: 5, RO: 5, AC: 5, AE: 5 };
  const rawKolbKey = activeSeiResult?.kolbKey || savedKolb?.resultKey || 'DIVERGER';
  const kolbKey = resolveEffectiveKolbKey(rawKolbKey, kolbScores);
  const kolbMeta = getKolbDisplayInfo(kolbKey);
  const secondaryKolbKey = getKolbSecondaryStyle(kolbScores, kolbKey);
  const secondaryKolbMeta = secondaryKolbKey ? getKolbDisplayInfo(secondaryKolbKey) : null;

  const gardnerScores: GardnerScores =
    (activeSeiResult?.gardnerScores as GardnerScores) ||
    (savedGardner?.scores as GardnerScores) || {
      LOG: 4.5,
      LIN: 3.5,
      SPA: 4.0,
      MUS: 3.0,
      KIN: 3.5,
      INTER: 4.0,
      INTRA: 4.2,
    };
  const gardnerKeys: GardnerIntelligence[] =
    Array.isArray(activeSeiResult?.gardnerKeys) && activeSeiResult.gardnerKeys.length > 0
      ? (activeSeiResult.gardnerKeys as GardnerIntelligence[])
      : savedGardner
      ? (savedGardner.resultKey.split(',') as GardnerIntelligence[])
      : (['LOG', 'SPA'] as GardnerIntelligence[]);

  const varkProfile = getVarkResultProfile(varkKey);
  const kolbProfile = getKolbResultProfile(kolbKey, kolbScores);
  const gardnerPrimaryProfile = getGardnerResultProfile(gardnerKeys[0] || 'LOG');
  const gardnerSecondaryProfile = gardnerKeys[1]
    ? getGardnerResultProfile(gardnerKeys[1])
    : null;

  const sections: StandardReportSection[] = useMemo(
    () => [
      {
        id: 'comparison',
        orderLabel: '01',
        label: 'Matriz 360°',
        title: 'Matriz Neuro-Pedagógica SEI 360°',
        subtitle: 'Confluência dos pilares Sensorial (VARK), Experiencial (Kolb) e Inteligências Múltiplas (Gardner).',
        icon: <Layers className="w-4 h-4" />,
        accentColor: '#EC4899',
        render: () => (
          <ComparisonView
            embeddedStandard
            timings={sessionTimings}
            initialResult={activeSeiResult}
            onSelectModel={(model) => {
              if (model === 'unified') {
                setViewMode('quiz');
              } else {
                setActiveModel(model);
              }
            }}
          />
        ),
      },
      {
        id: 'vark',
        orderLabel: '02',
        label: 'Pilar S · VARK',
        title: 'Pilar Sensorial — Modelo VARK',
        subtitle: 'Mapeamento dos 4 canais sensoriais (Visual, Auditivo, Leitura/Escrita e Cinestésico).',
        icon: <Eye className="w-4 h-4" />,
        accentColor: '#3B82F6',
        render: () => (
          <VarkResultView
            embeddedStandard
            resultKey={varkKey}
            scores={varkScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        ),
      },
      {
        id: 'kolb',
        orderLabel: '03',
        label: 'Pilar E · Kolb',
        title: 'Pilar Experiencial — Ciclo de Kolb',
        subtitle: 'Quadrante dominante de aprendizagem e processamento de experiências.',
        icon: <Compass className="w-4 h-4" />,
        accentColor: '#10B981',
        render: () => (
          <KolbResultView
            embeddedStandard
            resultKey={kolbKey}
            scores={kolbScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        ),
      },
      {
        id: 'gardner',
        orderLabel: '04',
        label: 'Pilar I · Gardner',
        title: 'Pilar das Inteligências Múltiplas',
        subtitle: 'Mapeamento das 7 inteligências e inter-relações de alta sinergia.',
        icon: <Sparkles className="w-4 h-4" />,
        accentColor: '#8B5CF6',
        render: () => (
          <GardnerResultView
            embeddedStandard
            resultTypes={gardnerKeys}
            scores={gardnerScores}
            onRetake={() => setViewMode('quiz')}
            onSelectOtherModel={(m) => setActiveModel(m)}
            onCompare={() => setActiveModel('comparison')}
          />
        ),
      },
      {
        id: 'guide',
        orderLabel: '05',
        label: 'Guia dos Modelos',
        title: 'Guia Metodológico dos 3 Pilares SEI',
        subtitle: 'Fundamentação científica e origem dos modelos VARK (Fleming), Kolb e Inteligências Múltiplas (Gardner).',
        icon: <BookOpen className="w-4 h-4" />,
        accentColor: '#EC4899',
        render: () => <ModelGuideView embedded />,
      },
    ],
    [sessionTimings, activeSeiResult, varkKey, varkScores, kolbKey, kolbScores, gardnerKeys, gardnerScores]
  );

  if (viewMode === 'quiz') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <UnifiedQuizRunner
          userId={currentUser.id}
          participantName={currentUser.name}
          onComplete={handleQuizComplete}
          onExit={onClose}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <StandardReportShell
        testId="sei"
        testName="Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem"
        instrumentLabel="Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem"
        reportSubtitle="Diagnóstico Neuro-Pedagógico Integrado (VARK · Kolb · Gardner)"
        participantName={currentUser.name || 'Participante'}
        accentHex="#EC4899"
        completeSubtitle="Relatório Completo · Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem"
        pdfFileNamePrefix="Relatorio_Completo_SEI"
        footerLabel="Relatório Completo SEI 360° · Assessment COMET"
        activeTabId={activeModel}
        onTabChange={(tabId) => setActiveModel(tabId as ModelType | 'comparison' | 'guide')}
        onRetake={() => setViewMode('quiz')}
        onClose={onClose}
        sections={sections}
        renderExecutiveSummary={({ isCompleteMode }) => (
          <StandardReportExecutiveHero
            accentHex="#EC4899"
            participantName={currentUser.name || 'Participante'}
            profileCode={`S: ${varkKey} · E: ${kolbMeta.badgePt}`}
            profileTitle={`${localize(varkProfile.title, locale)} | ${kolbMeta.fullLabelPt}`}
            profileLetters={[
              { letter: 'S', colorHex: '#3B82F6' },
              { letter: 'E', colorHex: '#10B981' },
              { letter: 'I', colorHex: '#8B5CF6' },
            ]}
            scoreBadges={[
              { label: 'Pilar S (VARK)', value: varkKey, colorHex: '#3B82F6' },
              { label: 'Pilar E (Kolb)', value: kolbMeta.badgePt, colorHex: '#10B981' },
              {
                label: 'Pilar I (Top 1)',
                value: `${gardnerKeys[0] || 'LOG'} (${(gardnerScores[gardnerKeys[0] || 'LOG'] || 0).toFixed(1)})`,
                colorHex: '#8B5CF6',
              },
            ]}
            rightVisual={
              <div className="bg-slate-50 dark:bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-slate-200 dark:border-white/15 w-full space-y-2.5 shadow-xs">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-200">
                  Tríade Cognitiva SEI 360°
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
                    <span className="font-bold text-blue-700 dark:text-blue-300 shrink-0">S · Sensorial</span>
                    <span className="font-extrabold text-slate-900 dark:text-white text-right">
                      {localize(varkProfile.title, locale)} ({varkKey})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
                    <span className="font-bold text-emerald-700 dark:text-emerald-300 shrink-0">E · Experiencial</span>
                    <span className="font-extrabold text-slate-900 dark:text-white text-right">
                      {kolbMeta.fullLabelPt}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10">
                    <span className="font-bold text-purple-700 dark:text-purple-300 shrink-0">I · Inteligência</span>
                    <span className="font-extrabold text-slate-900 dark:text-white text-right">
                      {localize(gardnerPrimaryProfile.title, locale)}
                      {gardnerSecondaryProfile
                        ? ` + ${localize(gardnerSecondaryProfile.title, locale).replace('Inteligência ', '')}`
                        : ''}
                    </span>
                  </div>
                </div>
              </div>
            }
            summarySubtitle="Síntese Neuro-Pedagógica Integrada"
            summaryQuote={`VARK ${varkKey} · Kolb ${kolbMeta.badgePt} · Gardner ${gardnerKeys.slice(0, 2).join('+')}`}
            summaryBody={(() => {
              const varkExplain: Record<
                string,
                { entrada: string; retencao: string }
              > = {
                V: {
                  entrada:
                    'Você capta novas informações com muito mais facilidade quando enxerga a estrutura visual do assunto — diagramas, fluxogramas, cores, esquemas e demonstrações visuais.',
                  retencao: 'ver mapas mentais, gráficos e a organização espacial da ideia',
                },
                A: {
                  entrada:
                    'Seu canal de entrada principal é o Auditivo: você compreende mais rápido ouvindo explicações claras, participando de conversas, fazendo perguntas e organizando o raciocínio quando fala ou debate em voz alta.',
                  retencao: 'ouvir, dialogar e verbalizar o que aprendeu',
                },
                R: {
                  entrada:
                    'Você absorve conteúdo com precisão por meio de palavras escritas — manuais, artigos, listas bem estruturadas, anotações e resumos redigidos com suas próprias palavras.',
                  retencao: 'ler materiais objetivos e transformar ideias em texto estruturado',
                },
                K: {
                  entrada:
                    'Você aprende com mais força quando coloca a mão na massa: exemplos reais, simulações, testes concretos e experiência direta fixam o conteúdo muito melhor do que explicações abstratas.',
                  retencao: 'testar, manusear e viver a situação na prática',
                },
                'V+A': {
                  entrada:
                    'Você combina estímulo Visual e Auditivo, aprendendo melhor quando vê esquemas ou demonstrações ao mesmo tempo em que ouve explicações e troca ideias.',
                  retencao: 'unir apoio visual com diálogo e explicação falada',
                },
                'V+R': {
                  entrada:
                    'Você une leitura e visão espacial, destacando-se ao transformar textos e documentos em esquemas gráficos, quadros comparativos e anotações visuais.',
                  retencao: 'ler e reorganizar a informação em diagramas claros',
                },
                'V+K': {
                  entrada:
                    'Você aprende vendo como funciona e logo em seguida testando na prática: demonstrações visuais seguidas de execução direta aceleram sua curva de domínio.',
                  retencao: 'observar uma referência visual e replicar na prática',
                },
                'A+R': {
                  entrada:
                    'Você integra palavra falada e escrita, absorvendo bem tanto em debates e explicações orais quanto ao estruturar resumos e roteiros em texto.',
                  retencao: 'discutir o tema e registrar os pontos-chave por escrito',
                },
                'A+K': {
                  entrada:
                    'Você aprende ouvindo orientações objetivas e partindo rapidamente para a prática, ajustando o passo a passo enquanto conversa e experimenta.',
                  retencao: 'receber instrução falada e testar imediatamente na ação',
                },
                'R+K': {
                  entrada:
                    'Você prefere ler o passo a passo essencial e colocá-lo imediatamente em prática, consolidando o conhecimento por meio de checklists e execução real.',
                  retencao: 'seguir roteiros objetivos e executar em cenários reais',
                },
                BALANCED: {
                  entrada:
                    'Seu perfil sensorial é Multimodal Equilibrado: você transita com naturalidade entre ver, ouvir, ler e praticar, adaptando o canal de entrada conforme a complexidade do tema.',
                  retencao: 'combinar diferentes formatos de estudo e trabalho sem dependência única',
                },
              };

              const kolbExplain: Record<
                string,
                { significado: string; processar: string; executar: string }
              > = {
                ASSIMILATOR: {
                  significado:
                    'Une Conceituação Abstrata (CA — Pensar) com Observação Reflexiva (OR — Observar). Na prática, você não gosta de agir no improviso sem entender o todo: prefere observar com calma, analisar causas, conectar conceitos e montar um modelo mental lógico antes de decidir.',
                  processar:
                    'observa primeiro, analisa a lógica por trás do problema e organiza ideias em critérios claros',
                  executar:
                    'planeja a estrutura antes de agir, evita retrabalho por impulso e executa com base técnica e coerência',
                },
                DIVERGER: {
                  significado:
                    'Une Experiência Concreta (EC — Sentir) com Observação Reflexiva (OR — Observar). Você enxerga situações por múltiplos ângulos, percebe o impacto humano e gera boas alternativas antes de fechar uma escolha.',
                  processar:
                    'observa o contexto, considera diferentes pontos de vista e explora possibilidades criativas',
                  executar:
                    'alinha pessoas e perspectivas antes de avançar, tomando decisões cuidadosas e bem contextualizadas',
                },
                CONVERGER: {
                  significado:
                    'Une Conceituação Abstrata (CA — Pensar) com Experimentação Ativa (EA — Agir). Você transforma teoria rapidamente em solução objetiva, testando hipóteses para resolver problemas técnicos com eficiência.',
                  processar:
                    'filtra o que é útil na teoria e busca a resposta prática mais direta para o desafio',
                  executar:
                    'toma decisões objetivas, foca em metas mensuráveis e implementa soluções sem rodeios',
                },
                ACCOMMODATOR: {
                  significado:
                    'Une Experiência Concreta (EC — Sentir) com Experimentação Ativa (EA — Agir). Você aprende e decide no movimento, confia na vivência direta e ajusta a rota rapidamente enquanto faz.',
                  processar:
                    'entra em contato direto com a realidade e aprende pela tentativa, feedback rápido e adaptação',
                  executar:
                    'age com agilidade diante de imprevistos, assume iniciativa prática e acelera entregas em campo',
                },
              };

              const gardnerExplain: Record<string, { label: string; meaning: string; exec: string }> = {
                LOG: {
                  label: 'Lógico-Matemática',
                  meaning: 'facilidade para identificar padrões, relações de causa e efeito e tomar decisões estruturadas',
                  exec: 'raciocínio analítico e organização lógica',
                },
                LIN: {
                  label: 'Linguística',
                  meaning: 'clareza na comunicação verbal e escrita, argumentação precisa e domínio de ideias por palavras',
                  exec: 'comunicação clara e articulação de ideias',
                },
                SPA: {
                  label: 'Espacial-Visual',
                  meaning: 'visão de conjunto, percepção de cenários e facilidade para projetar estruturas mentalmente',
                  exec: 'visão panorâmica e organização espacial',
                },
                MUS: {
                  label: 'Musical-Auditiva',
                  meaning: 'sensibilidade a ritmo, cadência, entonação e reconhecimento rápido de padrões sonoros',
                  exec: 'atenção ao ritmo e nuances da comunicação',
                },
                KIN: {
                  label: 'Corporal-Cinestésica',
                  meaning: 'inteligência voltada à prática, coordenação física e consolidação do aprendizado pelo fazer real',
                  exec: 'energia prática, mão na massa e aplicação concreta',
                },
                INTER: {
                  label: 'Interpessoal',
                  meaning: 'leitura apurada de pessoas, escuta ativa, empatia e facilidade para coordenar grupos',
                  exec: 'articulação com pessoas e colaboração',
                },
                INTRA: {
                  label: 'Intrapessoal',
                  meaning: 'forte autoconsciência, autonomia para se autorregular e clareza sobre critérios e propósitos próprios',
                  exec: 'disciplina autônoma, foco interno e autogestão',
                },
              };

              const vInfo = varkExplain[varkKey] || varkExplain.BALANCED;
              const kInfo = kolbExplain[kolbKey] || kolbExplain.ASSIMILATOR;
              const g1Key = gardnerKeys[0] || 'LOG';
              const g2Key = gardnerKeys[1];
              const g1 = gardnerExplain[g1Key] || gardnerExplain.LOG;
              const g2 = g2Key ? gardnerExplain[g2Key] : null;

              const gardnerSummaryText = g2
                ? `Suas duas inteligências mais altas são ${g1.label} (${g1.meaning}) e ${g2.label} (${g2.meaning}).`
                : `Sua inteligência dominante é ${g1.label} (${g1.meaning}).`;

              const execStrength = g2
                ? `${g1.exec} aliada à ${g2.exec}`
                : g1.exec;

              return (
                <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-100 leading-relaxed">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                    <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 space-y-1">
                      <div className="text-[11px] font-black text-blue-700 dark:text-blue-300">
                        Pilar Sensorial · VARK {varkKey}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
                        {vInfo.entrada}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 space-y-1">
                      <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                        Pilar Experiencial · {kolbMeta.fullLabelPt}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
                        {kInfo.significado}
                        {secondaryKolbMeta
                          ? ` Apresenta também proximidade secundária com o estilo ${secondaryKolbMeta.badgePt}, trazendo flexibilidade entre os dois quadrantes.`
                          : ''}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 space-y-1">
                      <div className="text-[11px] font-black text-purple-700 dark:text-purple-300">
                        Inteligências · {gardnerKeys.slice(0, 2).join(' + ')}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
                        {gardnerSummaryText}
                      </p>
                    </div>
                  </div>

                  <p className="pt-1 text-slate-800 dark:text-slate-100">
                    <strong>Como isso forma seu jeito de aprender e executar:</strong> Na hora de{' '}
                    <strong>aprender</strong>, você assimila melhor ao {vInfo.retencao}, e em seguida{' '}
                    {kInfo.processar}. Já na hora de <strong>executar</strong>, esse estilo faz com
                    que você {kInfo.executar}, sustentado por {execStrength} para transformar
                    compreensão em resultado consistente.
                  </p>
                </div>
              );
            })()}
            isCompleteMode={isCompleteMode}
          />
        )}
      />
    </div>
  );
};

export const SEIModule: React.FC<SEIModuleProps> = (props) => (
  <LocaleProvider>
    <SEIModuleContent {...props} />
  </LocaleProvider>
);

export default SEIModule;
