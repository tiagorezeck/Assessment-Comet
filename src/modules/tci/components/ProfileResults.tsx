import React from 'react';
import { TciResult } from '../types/tci';
import { TCI_ARCHETYPES } from '../data/archetypes';
import { buildTciPsychometricAnalysis, matchClosestArchetype } from '../utils/scoring';
import { RadarChart } from './RadarChart';
import { CompatibilityMatch } from './CompatibilityMatch';
import { ArchetypeLibrary } from './ArchetypeLibrary';
import {
  Sparkles,
  Award,
  CheckCircle,
  HeartHandshake,
  BookOpen,
  UserCheck,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';

interface ProfileResultsProps {
  profile: TciResult;
  onRetake: () => void;
  onClose?: () => void;
}

const TCI_DIMENSION_META = [
  { key: 'NS' as const, label: 'Busca de Novidade', color: '#10B981' },
  { key: 'HA' as const, label: 'Evitação de Danos', color: '#F59E0B' },
  { key: 'RD' as const, label: 'Dep. de Recompensa', color: '#EC4899' },
  { key: 'P' as const, label: 'Persistência', color: '#8B5CF6' },
  { key: 'SD' as const, label: 'Autodireção', color: '#059669' },
  { key: 'C' as const, label: 'Cooperatividade', color: '#0EA5E9' },
  { key: 'ST' as const, label: 'Autotranscendência', color: '#6366F1' },
];

export const ProfileResults: React.FC<ProfileResultsProps> = ({
  profile,
  onRetake,
  onClose,
}) => {
  const matchedArchetype =
    TCI_ARCHETYPES.find((a) => a.name === profile.archetype) ||
    matchClosestArchetype(profile.scores);

  const analysis =
    profile.analysis || buildTciPsychometricAnalysis(profile.scores, matchedArchetype);

  const sections: StandardReportSection[] = [
    {
      id: 'profile',
      orderLabel: '01',
      label: 'Meu Perfil & Radar TCI',
      title: 'Meu Perfil Psicobiológico & Radar TCI (7 Dimensões)',
      subtitle: 'Gráfico com os 7 fatores, forças do seu estilo e leitura prática do perfil',
      icon: <UserCheck className="w-4 h-4" />,
      accentColor: '#059669',
      render: () => (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 flex flex-col">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Gráfico de Radar TCI (7 Dimensões)
              </h2>
              <div className="flex-1 flex items-center justify-center">
                <RadarChart scores={profile.scores} size={330} />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                <div
                  className="absolute top-0 right-0 w-32 h-32 opacity-15 rounded-bl-full pointer-events-none"
                  style={{ backgroundColor: matchedArchetype.color }}
                />

                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-mono">
                    {matchedArchetype.subtitle}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
                  {matchedArchetype.name}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                  {matchedArchetype.description}
                </p>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Pontos Fortes do Arquétipo
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {matchedArchetype.strengths.map((str, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-medium bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-lg border border-emerald-100 dark:border-emerald-500/30"
                        >
                          {str}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Desafios de Desenvolvimento
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {matchedArchetype.challenges.map((chal, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-medium bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 px-3 py-1 rounded-lg border border-amber-100 dark:border-amber-500/30"
                        >
                          {chal}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      Perfil que Mais Complementa:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {matchedArchetype.idealMatch}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Leitura TCI · Temperamento e Caráter (Cloninger)</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Seu Perfil em Detalhes
              </h2>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Como as Dimensões se Combinam
              </h3>
              <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-100 dark:border-slate-700/60">
                {analysis.perfilPsicologico}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Principais Forças
                </h3>
                <ul className="space-y-2">
                  {analysis.pontosFortes.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Pontos de Desenvolvimento
                </h3>
                <ul className="space-y-2">
                  {analysis.desafiosCrescimento.map((ch, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Orientações para Trabalho e Relações
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analysis.dicasCarreiraRelacionamentos.map((dica, i) => (
                  <div
                    key={i}
                    className="p-3.5 bg-emerald-50/60 dark:bg-emerald-500/10 rounded-xl border border-emerald-100 dark:border-emerald-500/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {dica}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-sm italic text-center font-medium">
              &ldquo;{analysis.reflexaoInspiradora}&rdquo;
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'match',
      orderLabel: '02',
      label: 'Compatibilidade & Afinidade',
      title: 'Compatibilidade & Afinidade Interpessoal',
      subtitle: 'Comparação entre o seu perfil e outros estilos de temperamento e caráter',
      icon: <HeartHandshake className="w-4 h-4" />,
      accentColor: '#0EA5E9',
      render: () => <CompatibilityMatch userProfile={profile} />,
    },
    {
      id: 'library',
      orderLabel: '03',
      label: 'Biblioteca de Arquétipos',
      title: 'Biblioteca de Arquétipos TCI',
      subtitle: 'Guia dos perfis do Inventário de Temperamento e Caráter',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => <ArchetypeLibrary />,
    },
  ];

  return (
    <StandardReportShell
      testId="tci"
      testName="Inventário TCI de Cloninger"
      instrumentLabel="TCI · TEMPERAMENTO & CARÁTER (CLONINGER)"
      reportSubtitle="Relatório Psicométrico Individual · 7 Dimensões Psicobiológicas"
      participantName={profile.name || 'Participante'}
      generationDate={profile.date}
      accentHex="#059669"
      completeSubtitle="Temperamento & Caráter TCI · 7 Dimensões Psicobiológicas"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#059669"
          participantName={profile.name || 'Participante'}
          badgeText="Modelo Psicobiológico de Cloninger"
          profileCode={matchedArchetype.subtitle}
          profileTitle={matchedArchetype.name}
          scoreBadges={TCI_DIMENSION_META.slice(0, 4).map((dim) => ({
            label: dim.key,
            value: `${profile.scores[dim.key]}%`,
            colorHex: dim.color,
          }))}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                7 Dimensões Psicobiológicas
              </div>
              <div className="space-y-1.5">
                {TCI_DIMENSION_META.map((dim) => {
                  const val = Math.max(0, Math.min(100, profile.scores[dim.key]));
                  return (
                    <div key={dim.key} className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {dim.label} ({dim.key})
                        </span>
                        <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                          {val}%
                        </span>
                      </div>
                      <StandardPrecisionRuler
                        value={val}
                        accentColor={dim.color}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          }
          summarySubtitle="SÍNTESE EXECUTIVA · ARQUÉTIPO PREDOMINANTE"
          summaryQuote={`"${analysis.reflexaoInspiradora}"`}
          summaryText={(() => {
            const sorted = [...TCI_DIMENSION_META].sort(
              (a, b) => profile.scores[b.key] - profile.scores[a.key]
            );
            const top1 = sorted[0];
            const top2 = sorted[1];
            const tciAction: Record<string, string> = {
              NS: 'alta curiosidade por novidades, aprendizado rápido e impulso exploratório',
              HA: 'cautela elevada, prevenção cuidadosa de riscos e sensibilidade a erros',
              RD: 'forte valorização de aprovação social, empatia e proximidade emocional',
              P: 'obstinação firme para concluir metas longas mesmo diante de cansaço',
              SD: 'autonomia, responsabilidade pessoal e clareza de propósito próprio',
              C: 'cooperação generosa, tolerância e foco em relações justas',
              ST: 'visão ampla de sentido, valores e conexão com algo maior',
            };
            return `No inventário TCI de Cloninger, seu perfil aproxima-se de ${matchedArchetype.name}, com destaque em ${top1.label} (${profile.scores[top1.key]}%) e ${top2.label} (${profile.scores[top2.key]}%). Na prática, você combina ${tciAction[top1.key]} com ${tciAction[top2.key]}.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
