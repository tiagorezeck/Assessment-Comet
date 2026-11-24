import React, { useState } from 'react';
import { TciResult } from '../types/tci';
import { TCI_ARCHETYPES } from '../data/archetypes';
import { buildTciPsychometricAnalysis, matchClosestArchetype } from '../utils/scoring';
import { RadarChart } from './RadarChart';
import { CompatibilityMatch } from './CompatibilityMatch';
import { ArchetypeLibrary } from './ArchetypeLibrary';
import {
  Sparkles,
  Award,
  RefreshCw,
  CheckCircle,
  Printer,
  HeartHandshake,
  BookOpen,
  UserCheck,
} from 'lucide-react';

interface ProfileResultsProps {
  profile: TciResult;
  onRetake: () => void;
}

export const ProfileResults: React.FC<ProfileResultsProps> = ({ profile, onRetake }) => {
  const [subTab, setSubTab] = useState<'profile' | 'match' | 'library'>('profile');

  const matchedArchetype =
    TCI_ARCHETYPES.find((a) => a.name === profile.archetype) ||
    matchClosestArchetype(profile.scores);

  const analysis =
    profile.analysis || buildTciPsychometricAnalysis(profile.scores, matchedArchetype);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-[210mm] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 pb-12 print:px-0 print:py-0 print:pb-0">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
            <span>Avaliação TCI Concluída</span>
            <span aria-hidden="true">·</span>
            <span>{profile.date}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Olá, {profile.name}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Arquétipo predominante segundo o Modelo Psicobiológico de Cloninger:{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {matchedArchetype.name}
            </strong>
            .
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>

          <button
            type="button"
            onClick={onRetake}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refazer Teste</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden">
        <button
          type="button"
          onClick={() => setSubTab('profile')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'profile'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Meu Perfil & Radar TCI</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('match')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'match'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Compatibilidade & Afinidade</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('library')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'library'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Biblioteca de Arquétipos</span>
        </button>
      </div>

      {/* Tab 1: Meu Perfil & Radar */}
      {subTab === 'profile' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Radar Chart Column */}
            <div className="lg:col-span-6 flex flex-col">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Gráfico de Radar TCI (7 Dimensões)
              </h2>
              <div className="flex-1 flex items-center justify-center">
                <RadarChart scores={profile.scores} size={330} />
              </div>
            </div>

            {/* Archetype Details Column */}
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
                      Sinergia Complementar Ideal:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {matchedArchetype.idealMatch}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Psychometric Synthesis Section */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Síntese Psicobiológica · Temperamento & Caráter (Cloninger)</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Retrato Comportamental Personalizado
              </h2>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Análise Integrada do Perfil
              </h3>
              <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-100 dark:border-slate-700/60">
                {analysis.perfilPsicologico}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Fortalezas Principais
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
                  Áreas de Crescimento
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
                Diretrizes para Carreira & Relacionamentos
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
              "{analysis.reflexaoInspiradora}"
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Compatibilidade & Afinidade */}
      {subTab === 'match' && <CompatibilityMatch userProfile={profile} />}

      {/* Tab 3: Biblioteca de Arquétipos */}
      {subTab === 'library' && <ArchetypeLibrary />}
    </div>
  );
};
