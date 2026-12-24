import React from 'react';
import { DimensionScore, TestResult } from '../types/kts';
import { TEMPERAMENTS } from '../data/temperaments';
import { TemperamentsGuide } from './TemperamentsGuide';
import {
  Download,
  CheckCircle2,
  Briefcase,
  Users,
  Compass,
  AlertTriangle,
  FileSpreadsheet,
  BookOpen,
  Layers,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
  StandardBipolarRuler,
} from '../../../components/report-standard';

interface ResultsViewProps {
  result: TestResult;
  onRetake: () => void;
  onClose?: () => void;
  canViewAudit?: boolean;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  result,
  onRetake,
  onClose,
  canViewAudit = false,
}) => {
  const temperament = TEMPERAMENTS[result.temperamentId];
  const roleInfo = temperament.roles.find((r) => r.code === result.typeCode) || temperament.roles[0];

  const handleDownloadJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kts2_relatorio_${result.typeCode}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const renderDimensionBar = (score: DimensionScore, title: string) => {
    const isADominant = score.dominant === score.letterA;
    return (
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 transition-colors">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-100">{title}</span>
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            Prevalência: <strong className="text-slate-900 dark:text-white">{score.dominant}</strong> (
            {score.strength})
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-mono">
            <span
              className={
                isADominant
                  ? 'font-bold text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }
            >
              {score.letterA}: {score.scoreA} pts ({score.percentA}%)
            </span>
            <span
              className={
                !isADominant
                  ? 'font-bold text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }
            >
              {score.letterB}: {score.scoreB} pts ({score.percentB}%)
            </span>
          </div>

          <StandardBipolarRuler
            position={score.percentB}
            leftColor={isADominant ? '#059669' : '#94A3B8'}
            rightColor={!isADominant ? '#059669' : '#94A3B8'}
            accentColor="#059669"
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{score.dominantLabel}</span>
          {typeof score.clarityIndex === 'number' && (
            <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
              Clareza gradual: {score.clarityIndex}%
            </span>
          )}
        </div>
        {score.tieBreakNote && (
          <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-lg px-2.5 py-1.5 leading-snug">
            {score.tieBreakNote}
          </p>
        )}
      </div>
    );
  };

  const dichotomyList = [
    { key: 'EI', label: 'Extroversão / Introversão', score: result.scores.EI },
    { key: 'SN', label: 'Sensação / Intuição', score: result.scores.SN },
    { key: 'TF', label: 'Pensamento / Sentimento', score: result.scores.TF },
    { key: 'JP', label: 'Julgamento / Percepção', score: result.scores.JP },
  ];

  const sections: StandardReportSection[] = [
    {
      id: 'overview',
      orderLabel: '01',
      label: 'Visão Geral & Forças',
      title: 'Composição das 4 Dimensões & Forças do Temperamento',
      subtitle: 'Apuração das 70 questões, essência comportamental e pontos de desenvolvimento',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#0D9488',
      render: () => (
        <div className="space-y-6">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Composição das 4 Dimensões de Personalidade
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Apuração das 70 Questões
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderDimensionBar(result.scores.EI, '1. Energia Social (Extroversão vs Introversão)')}
              {renderDimensionBar(result.scores.SN, '2. Coleta de Informação (Sensação vs Intuição)')}
              {renderDimensionBar(result.scores.TF, '3. Julgamento & Decisão (Pensamento vs Sentimento)')}
              {renderDimensionBar(result.scores.JP, '4. Orientação de Vida (Julgamento vs Percepção)')}
            </div>
          </section>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>
                A Essência do Temperamento {temperament.name} ({temperament.coreNature})
              </span>
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {temperament.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Pontos Fortes Naturais</span>
                </span>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {temperament.keyStrengths.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Pontos de Atenção e Desenvolvimento</span>
                </span>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {temperament.growthAreas.map((area, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'work',
      orderLabel: '02',
      label: 'Trabalho & Comunicação',
      title: 'Estilo de Trabalho, Decisão e Comunicação',
      subtitle: 'Produtividade, dinâmica em equipe e o que motiva o seu estilo no dia a dia',
      icon: <Users className="w-4 h-4" />,
      accentColor: '#059669',
      render: () => (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Estilo de Trabalho e Produtividade</span>
            </span>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">{roleInfo.titlePt}</h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {roleInfo.workStyle}
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-900 dark:text-white block mb-1">
                Tomada de Decisão:
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {roleInfo.decisionMaking}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Comunicação e Relações Interpessoais</span>
            </span>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Em Equipe e Relacionamentos
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {roleInfo.communication}
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-900 dark:text-white block mb-1">
                Motivação Central:
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {temperament.coreDrive}
              </p>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'careers',
      orderLabel: '03',
      label: 'Carreiras Compatíveis',
      title: 'Campos Profissionais e Carreiras Compatíveis',
      subtitle: `Áreas alinhadas ao perfil ${result.roleName} (${result.typeCode})`,
      icon: <Briefcase className="w-4 h-4" />,
      accentColor: '#2563EB',
      render: () => (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Campos Profissionais e Carreiras Compatíveis</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Áreas onde o estilo e os pontos fortes do perfil {result.roleName} (
              {result.typeCode}) costumam render melhor.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {roleInfo.recommendedCareers.map((career, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center gap-3"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                  0{i + 1}
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {career}
                </span>
              </div>
            ))}
          </div>
        </section>
      ),
    },
    ...(canViewAudit
      ? [
          {
            id: 'grid',
            orderLabel: '04',
            label: 'Grade de 7 Colunas',
            title: 'Grade Oficial de Apuração das 7 Colunas (KTS-II Worksheet)',
            subtitle: 'Folha de contagem original com todas as 70 respostas mapeadas',
            icon: <FileSpreadsheet className="w-4 h-4" />,
            accentColor: '#0F766E',
            render: (ctx) => (
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span>Grade Oficial de Apuração das 7 Colunas (KTS-II Worksheet)</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Representação fiel da folha de contagem desenhada pelo Dr. David Keirsey em{' '}
                      <em>Please Understand Me</em>.
                    </p>
                  </div>

                  {!ctx.isCompleteMode && (
                    <button
                      type="button"
                      onClick={handleDownloadJSON}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer self-start sm:self-auto print:hidden"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar JSON</span>
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
                  <table className="w-full text-center border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white font-mono text-[11px]">
                        <th className="p-2.5 border-r border-slate-700">Coluna 1</th>
                        <th className="p-2.5 border-r border-slate-700">Coluna 2</th>
                        <th className="p-2.5 border-r border-slate-700">Coluna 3</th>
                        <th className="p-2.5 border-r border-slate-700">Coluna 4</th>
                        <th className="p-2.5 border-r border-slate-700">Coluna 5</th>
                        <th className="p-2.5 border-r border-slate-700">Coluna 6</th>
                        <th className="p-2.5">Coluna 7</th>
                      </tr>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-[10px] uppercase tracking-wider">
                        <th className="p-1.5 border-r border-slate-200 dark:border-slate-700">E / I</th>
                        <th className="p-1.5 border-r border-slate-200 dark:border-slate-700">S / N</th>
                        <th className="p-1.5 border-r border-slate-200 dark:border-slate-700">S / N</th>
                        <th className="p-1.5 border-r border-slate-200 dark:border-slate-700">T / F</th>
                        <th className="p-1.5 border-r border-slate-200 dark:border-slate-700">T / F</th>
                        <th className="p-1.5 border-r border-slate-200 dark:border-slate-700">J / P</th>
                        <th className="p-1.5">J / P</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                      {Array.from({ length: 10 }, (_, rowIdx) => (
                        <tr
                          key={rowIdx}
                          className={
                            rowIdx % 2 === 0
                              ? 'bg-white dark:bg-slate-900'
                              : 'bg-slate-50/50 dark:bg-slate-800/40'
                          }
                        >
                          {result.columnTallies.map((colTally) => {
                            const qId = colTally.questionIds[rowIdx];
                            const resp = result.responses[qId];
                            let choiceLetter = '-';
                            if (resp) {
                              if (resp.scaleValue !== null && resp.scaleValue !== undefined) {
                                choiceLetter =
                                  resp.scaleValue === 1
                                    ? 'A++ (1)'
                                    : resp.scaleValue === 2
                                    ? 'A+ (2)'
                                    : resp.scaleValue === 3
                                    ? '50/50 (3)'
                                    : resp.scaleValue === 4
                                    ? 'B+ (4)'
                                    : 'B++ (5)';
                              } else if (resp.choice) {
                                choiceLetter = resp.choice.toLowerCase();
                              }
                            }
                            return (
                              <td
                                key={colTally.column}
                                className="p-2 border-r border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                              >
                                <span className="text-[10px] text-slate-400 mr-1">#{qId}:</span>
                                <strong
                                  className={
                                    choiceLetter === 'a'
                                      ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }
                                >
                                  {choiceLetter}
                                </strong>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-100 dark:bg-slate-800 font-mono font-bold text-xs border-t-2 border-slate-300 dark:border-slate-700">
                        {result.columnTallies.map((col) => (
                          <td
                            key={col.column}
                            className="p-2.5 border-r border-slate-200 dark:border-slate-700"
                          >
                            <div className="text-[11px] text-slate-900 dark:text-white">a: {col.scoreA}</div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-400">b: {col.scoreB}</div>
                          </td>
                        ))}
                      </tr>

                      <tr className="bg-slate-200 dark:bg-slate-700/80 font-bold text-xs text-slate-900 dark:text-white border-t border-slate-300 dark:border-slate-600">
                        <td className="p-3 border-r border-slate-300 dark:border-slate-600">
                          <div className="text-sm">{result.scores.EI.dominant}</div>
                          <div className="text-[10px] text-slate-600 dark:text-slate-300">
                            E:{result.scores.EI.scoreA} | I:{result.scores.EI.scoreB}
                          </div>
                        </td>
                        <td colSpan={2} className="p-3 border-r border-slate-300 dark:border-slate-600">
                          <div className="text-sm">{result.scores.SN.dominant}</div>
                          <div className="text-[10px] text-slate-600 dark:text-slate-300">
                            S:{result.scores.SN.scoreA} | N:{result.scores.SN.scoreB}
                          </div>
                        </td>
                        <td colSpan={2} className="p-3 border-r border-slate-300 dark:border-slate-600">
                          <div className="text-sm">{result.scores.TF.dominant}</div>
                          <div className="text-[10px] text-slate-600 dark:text-slate-300">
                            T:{result.scores.TF.scoreA} | F:{result.scores.TF.scoreB}
                          </div>
                        </td>
                        <td colSpan={2} className="p-3">
                          <div className="text-sm">{result.scores.JP.dominant}</div>
                          <div className="text-[10px] text-slate-600 dark:text-slate-300">
                            J:{result.scores.JP.scoreA} | P:{result.scores.JP.scoreB}
                          </div>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                  * Nota explicativa: a Opção A soma pontos para as primeiras letras de cada dimensão (E, S,
                  T, J) e a Opção B para as segundas letras (I, N, F, P). O tipo final corresponde à letra
                  vencedora em cada um dos 4 pares.
                </p>
              </section>
            ),
          } as StandardReportSection,
        ]
      : []),
    {
      id: 'guide',
      orderLabel: canViewAudit ? '05' : '04',
      label: 'Guia 16 Papéis',
      title: 'Guia dos 4 Temperamentos e 16 Papéis',
      subtitle: 'Visão comparativa dos perfis no modelo de David Keirsey',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <TemperamentsGuide
          initialTemperamentId={result.temperamentId}
          initialRoleCode={result.typeCode}
        />
      ),
    },
    {
      id: 'about',
      orderLabel: canViewAudit ? '06' : '05',
      label: 'Metodologia KTS-II',
      title: 'Base Científica e Apuração das 70 Questões',
      subtitle: 'A proposta de David Keirsey e como funciona a folha de 7 colunas',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => (
        <section className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg">
              <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3>A Origem: Dr. David Keirsey e &ldquo;Please Understand Me&rdquo;</h3>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              O <strong>Keirsey Temperament Sorter® (KTS-II)</strong> foi concebido pelo psicólogo
              norte-americano <strong>Dr. David West Keirsey (1921–2013)</strong>. Introduzido em{' '}
              <em>Please Understand Me</em> (1978) e refinado em <em>Please Understand Me II</em>{' '}
              (1998), o modelo organiza 16 perfis comportamentais dentro de quatro grandes
              temperamentos: Artesãos (SP), Guardiões (SJ), Idealistas (NF) e Racionais (NT).
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg">
              <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3>Como as 70 Questões são Computadas</h3>
            </div>
            <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-slate-900 dark:text-white">Coluna 1 (10 itens):</strong>{' '}
                  Questões 1, 8, 15, 22, 29, 36, 43, 50, 57, 64
                </div>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  Extroversão (E) vs Introversão (I)
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-slate-900 dark:text-white">Colunas 2 e 3 (20 itens):</strong>{' '}
                  Questões 2 a 66
                </div>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  Sensação (S) vs Intuição (N)
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-slate-900 dark:text-white">Colunas 4 e 5 (20 itens):</strong>{' '}
                  Questões 4 a 68
                </div>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  Pensamento (T) vs Sentimento (F)
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-slate-900 dark:text-white">Colunas 6 e 7 (20 itens):</strong>{' '}
                  Questões 6 a 70
                </div>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  Julgamento (J) vs Percepção (P)
                </span>
              </div>
            </div>
          </div>
        </section>
      ),
    },
  ];

  const generationDate = new Date(result.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <StandardReportShell
      testId="kts"
      testName="KTS-II — Tipos Psicológicos e Temperamentais"
      instrumentLabel="KTS-II — Tipos Psicológicos e Temperamentais"
      reportSubtitle="Relatório Psicométrico Individual · 16 Papéis & 4 Temperamentos"
      participantName={result.profile?.name || 'Participante'}
      generationDate={generationDate}
      accentHex="#0D9488"
      completeSubtitle="Relatório Completo · KTS-II — Tipos Psicológicos e Temperamentais"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#0D9488"
          participantName={result.profile?.name || 'Participante'}
          badgeText={`Temperamento ${result.temperamentName} (${result.temperamentId})`}
          profileCode={result.typeCode}
          profileTitle={`${result.roleName} · ${result.subtitle}`}
          scoreBadges={dichotomyList.map((d) => ({
            label: `${d.score.dominant} (${d.key})`,
            value: `${
              d.score.dominant === d.score.letterA ? d.score.percentA : d.score.percentB
            }%`,
            colorHex: '#0F766E',
          }))}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                4 Dicotomias de Keirsey
              </div>
              <div className="space-y-2">
                {dichotomyList.map((d) => {
                  const pct =
                    d.score.dominant === d.score.letterA ? d.score.percentA : d.score.percentB;
                  return (
                    <div key={d.key} className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {d.label}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-teal-700 dark:text-teal-300 shrink-0">
                          {d.score.dominant} · {pct}%
                        </span>
                      </div>
                      <StandardPrecisionRuler
                        value={pct}
                        accentColor="#0D9488"
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          }
          summarySubtitle="SÍNTESE EXECUTIVA · PAPEL COGNITIVO KEIRSEY"
          summaryQuote={`"${temperament.motto}"`}
          summaryText={(() => {
            const ei = result.scores.EI;
            const sn = result.scores.SN;
            const tf = result.scores.TF;
            const jp = result.scores.JP;
            const eiTxt = ei.dominant === 'E' ? `energia voltada a pessoas e trocas (${ei.percentA}% E)` : `energia voltada à reflexão interna (${ei.percentB}% I)`;
            const snTxt = sn.dominant === 'S' ? `atenção a fatos concretos (${sn.percentA}% S)` : `visão de padrões e possibilidades (${sn.percentB}% N)`;
            const tfTxt = tf.dominant === 'T' ? `decisões por critério lógico (${tf.percentA}% T)` : `decisões por valores e impacto humano (${tf.percentB}% F)`;
            const jpTxt = jp.dominant === 'J' ? `rotina estruturada e planejada (${jp.percentA}% J)` : `rotina flexível e adaptável (${jp.percentB}% P)`;
            return `No Keirsey Temperament Sorter (KTS-II), seu perfil é ${result.typeCode} (${roleInfo.titlePt}) no temperamento ${result.temperamentName}. ${roleInfo.summary} Na prática, suas preferências combinam ${eiTxt}, ${snTxt}, ${tfTxt} e ${jpTxt}.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
