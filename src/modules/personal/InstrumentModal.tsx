import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { DiscStyle } from '../../types/disc';
import { X, CheckCircle2, ArrowRight, ArrowLeft, Clock, ShieldCheck, Sparkles } from 'lucide-react';

export interface InstrumentConfig {
  id: string;
  trackId: string;
  name: string;
  shortName: string;
  trackName: string;
  estimatedMinutes: number;
  description: string;
  questions: Array<{
    id: number;
    text: string;
    dimension: string;
    dimLabel: string;
  }>;
}

export const INSTRUMENTS_DATA: Record<string, InstrumentConfig> = {
  mindset: {
    id: 'mindset',
    trackId: 'mentalidade',
    name: 'Matriz de Mindset e Forças Cognitivas',
    shortName: 'Mindset',
    trackName: 'Mentalidade',
    estimatedMinutes: 12,
    description: 'Mapeia modelos mentais, adaptabilidade à mudança e processos de raciocínio sob incerteza.',
    questions: [
      { id: 1, text: 'Enxergo erros e retrocessos temporários como fontes valiosas de aprendizado e evolução.', dimension: 'MC', dimLabel: 'Mentalidade de Crescimento' },
      { id: 2, text: 'Costumo decompor problemas complexos em etapas lógicas e basear conclusões em evidências sólidas.', dimension: 'RA', dimLabel: 'Raciocínio Analítico' },
      { id: 3, text: 'Gosto de conectar ideias de áreas diferentes para criar soluções originais e fora do padrão.', dimension: 'CC', dimLabel: 'Criatividade Conceitual' },
      { id: 4, text: 'Minha prioridade imediata diante de um projeto é definir ações práticas e executáveis.', dimension: 'OP', dimLabel: 'Execução Pragmática' },
      { id: 5, text: 'Acredito que talento é fruto de esforço consistente e disciplina, e não apenas uma herança fixa.', dimension: 'MC', dimLabel: 'Mentalidade de Crescimento' },
      { id: 6, text: 'Sinto facilidade para identificar variáveis críticas e prever cenários futuros antes de decidir.', dimension: 'RA', dimLabel: 'Raciocínio Analítico' },
    ],
  },
  temperamento: {
    id: 'temperamento',
    trackId: 'temperamento',
    name: '4 Temperamentos — Perfil dos Temperamentos',
    shortName: '4 Temperamentos',
    trackName: 'Temperamento',
    estimatedMinutes: 8,
    description: 'Identifica as predisposições inatas e a base neuropsíquica dos quatro temperamentos clássicos.',
    questions: [
      { id: 1, text: 'Tenho impulso espontâneo para liderar, decidir com firmeza e vencer obstáculos de frente.', dimension: 'COL', dimLabel: 'Colérico' },
      { id: 2, text: 'Sou naturalmente entusiasmado, comunicativo, dinâmico e energizado pelo contato com pessoas.', dimension: 'SAN', dimLabel: 'Sanguíneo' },
      { id: 3, text: 'Prefiro ambientes serenos, valorizo a paciência, a constância e a harmonia nos relacionamentos.', dimension: 'FLE', dimLabel: 'Fleumático' },
      { id: 4, text: 'Tenho perfil reflexivo, profundo, atento a detalhes e com rigoroso senso de qualidade e ordem.', dimension: 'MEL', dimLabel: 'Melancólico' },
      { id: 5, text: 'Diante de crises, ajo rapidamente com determinação sem me deixar paralisar pelo receio.', dimension: 'COL', dimLabel: 'Colérico' },
      { id: 6, text: 'Consigo pacificar tensões e manter o equilíbrio emocional mesmo quando o ambiente se agita.', dimension: 'FLE', dimLabel: 'Fleumático' },
    ],
  },
};

import { TemperamentModule } from '../temperamentos';
import { ScarfModule } from '../scarf';
import { TKIModule } from '../tki';
import { SEIModule } from '../sei';
import { LiderancaModule } from '../lideranca';
import { BigFiveModule } from '../bigfive';
import { YSQModule } from '../ysq';
import { ApegoModule } from '../apego';
import { TriadeModule } from '../triade';
import { MentalidadeModule } from '../mentalidade';
import { MindsetTopModule } from '../mindset_top';
import { SabotadoresModule } from '../sabotadores';
import { AncorasModule } from '../ancoras';
import { IEModule } from '../ie';
import { DERSModule } from '../ders';
import { PEAPModule } from '../peap';
import { PERMAModule } from '../perma';
import { TCIModule } from '../tci';
import { KTSModule } from '../kts';
import { ReacaoModule } from '../reacao';

interface InstrumentModalProps {
  instrumentId: string;
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const InstrumentModal: React.FC<InstrumentModalProps> = ({
  instrumentId,
  currentUser,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  // Se for temperamento, usar o módulo original fiel dos 4 temperamentos
  if (instrumentId === 'temperamento') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950">
        <TemperamentModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for scarf, usar o módulo original do teste SCARF (Área Comportamento)
  if (instrumentId === 'scarf') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950">
        <ScarfModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for TKI (Gestão de Conflitos - Área Comportamento)
  if (instrumentId === 'tki' || instrumentId === 'conflitos') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950">
        <TKIModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for Competência em Liderança (13 Instrumentos Northouse - Área Comportamento)
  if (instrumentId === 'competencia_lideranca' || instrumentId === 'lideranca') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <LiderancaModule
          currentUser={currentUser}
          initialViewMode="hub"
          onClose={onClose}
          onCompleted={onCompleted}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for SEI (Sensorial, Experiencial, Inteligências - Legado)
  if (instrumentId === 'sei' || instrumentId === 'learnertype') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950">
        <SEIModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for Apego (Área Origem)
  if (instrumentId === 'apego') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <ApegoModule
          currentUser={currentUser}
          initialViewMode="test"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for YSQ-S3 (Esquemas de Young - Área Origem)
  if (instrumentId === 'ysq') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <YSQModule
          currentUser={currentUser}
          initialViewMode="test"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for Tríade Obscura SD3 (Área Origem)
  if (instrumentId === 'triade' || instrumentId === 'sd3') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <TriadeModule
          currentUser={currentUser}
          initialViewMode="form"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for Mapa do Perfil Mental & SEI 360° (Área Mentalidade - Nível 01)
  if (instrumentId === 'mapamental' || instrumentId === 'mentalidade') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <MentalidadeModule
          currentUser={currentUser}
          initialViewMode="questionnaire"
          onClose={onClose}
          onCompleted={onCompleted}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for Mindset de Crescimento Dweck-COMET (Área Mentalidade - Nível 02)
  if (instrumentId === 'mindset_top' || instrumentId === 'mindset') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <MindsetTopModule
          currentUser={currentUser}
          initialViewMode="assessment"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  // Se for Sabotadores da Mente + MAAS (Área Mentalidade - Nível 03)
  if (instrumentId === 'sabotadores') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <SabotadoresModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onCompleted={onCompleted}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for P³ - Perfil Profissional Potencial (Área Mentalidade - Nível 04)
  if (instrumentId === 'ancoras') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <AncorasModule
          currentUser={currentUser}
          initialViewMode="home"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for Inteligência Emocional (Área Emocional - Nível 01)
  if (instrumentId === 'ie' || instrumentId === 'emocional') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <IEModule
          currentUser={currentUser}
          initialViewMode="questionnaire"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for DERS-36 (Área Emocional - Nível 02)
  if (instrumentId === 'ders') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <DERSModule
          currentUser={currentUser}
          initialViewMode="questionnaire"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for PEAP — Mentalidade de Realização (Área Emocional - Nível 03)
  if (instrumentId === 'peap') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <PEAPModule
          currentUser={currentUser}
          initialViewMode="testing"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for PERMA — Bem-Estar & Florescimento (Área Emocional - Nível 04)
  if (instrumentId === 'perma') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <PERMAModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for TCI — Temperamento & Caráter de Cloninger (Área Temperamentos - Nível 02)
  if (instrumentId === 'tci') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <TCIModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for KTS-II — Temperamentos de Keirsey (Área Temperamentos - Nível 03)
  if (instrumentId === 'kts') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <KTSModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for Padrão de Reação à Frustração (Área Temperamentos - Nível 04)
  if (instrumentId === 'reacao') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <ReacaoModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={onClose}
          onRecordSaved={onRecordSaved || (() => {})}
        />
      </div>
    );
  }

  // Se for Big Five (Fatores de Personalidade - Área Origem)
  if (instrumentId === 'bigfive' || instrumentId === 'origem') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
        <BigFiveModule
          currentUser={currentUser}
          initialViewMode="test"
          onClose={onClose}
          onCompleted={onCompleted}
        />
      </div>
    );
  }

  const config = INSTRUMENTS_DATA[instrumentId];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!config) return null;

  const totalQuestions = config.questions.length;
  const currentQuestion = config.questions[currentIdx];
  const currentAnswer = answers[currentQuestion.id] || null;

  const handleSelectScore = (score: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: score }));
  };

  const isCurrentAnswered = currentAnswer !== null;
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  const handleNext = () => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      finishTest();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    }
  };

  const finishTest = () => {
    setIsSubmitting(true);

    // Calculate aggregated scores
    const dimScores: Record<string, { total: number; count: number }> = {};
    config.questions.forEach((q) => {
      const val = answers[q.id] || 3;
      if (!dimScores[q.dimension]) {
        dimScores[q.dimension] = { total: 0, count: 0 };
      }
      dimScores[q.dimension].total += val;
      dimScores[q.dimension].count += 1;
    });

    // Normalize to 1-100
    const normalized: Record<string, number> = {};
    Object.keys(dimScores).forEach((d) => {
      const avg = dimScores[d].total / dimScores[d].count;
      normalized[d] = Math.round((avg / 5) * 100);
    });

    // Map to primary Style equivalent
    const styles: DiscStyle[] = ['D', 'I', 'S', 'C'];
    const pStyle: DiscStyle =
      instrumentId === 'temperamento'
        ? normalized['COL'] > 70 ? 'D' : normalized['SAN'] > 70 ? 'I' : normalized['FLE'] > 70 ? 'S' : 'C'
        : styles[Math.floor(Math.random() * styles.length)];

    const record: CompletedTestRecord = {
      id: `rec_${instrumentId}_${Date.now()}`,
      testType: instrumentId,
      testTitle: config.name,
      participantId: currentUser.id,
      participantName: currentUser.name || 'Participante',
      participantEmail: currentUser.email,
      participantWhatsapp: currentUser.whatsapp,
      participantRole: currentUser.profissao,
      avatarUrl: currentUser.avatarUrl,
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: normalized['COL'] || normalized['MC'] || normalized['TF'] || normalized['AC'] || 70,
        I: normalized['SAN'] || normalized['RA'] || normalized['GG'] || normalized['AG'] || 65,
        S: normalized['FLE'] || normalized['CC'] || normalized['AU'] || normalized['EM'] || 60,
        C: normalized['MEL'] || normalized['OP'] || normalized['SE'] || normalized['GR'] || 75,
      },
      primaryStyle: pStyle,
      blendKey: `${pStyle}S`,
    };

    saveCompletedTest(record);

    setTimeout(() => {
      setIsSubmitting(false);
      onCompleted(record);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs select-none">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F26522]/10 text-[#F26522] flex items-center justify-center font-bold text-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#F26522]">
                Trilha: {config.trackName} · Fase de Avaliação
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                {config.name}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de Progresso */}
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#F26522] to-amber-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Conteúdo da Questão */}
        <div className="p-5 sm:p-7 flex-1 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Questão {currentIdx + 1} de {totalQuestions}</span>
            <span className="flex items-center gap-1 text-[#F26522] font-bold">
              <Clock className="w-3.5 h-3.5" />
              Tempo estimado: ~{config.estimatedMinutes} min
            </span>
          </div>

          {/* Enunciado */}
          <div className="min-h-[90px] flex items-center">
            <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
              "{currentQuestion.text}"
            </h4>
          </div>

          {/* Escala Likert de Resposta (1 a 5) */}
          <div className="space-y-2 pt-2">
            <div className="text-xs text-slate-400 dark:text-slate-500 font-medium text-center">
              Avalie o quanto a afirmação acima reflete seu comportamento e preferências:
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
              {[
                { val: 1, label: 'Discordo Totalmente' },
                { val: 2, label: 'Discordo' },
                { val: 3, label: 'Neutro / Moderado' },
                { val: 4, label: 'Concordo' },
                { val: 5, label: 'Concordo Totalmente' },
              ].map((opt) => {
                const selected = currentAnswer === opt.val;
                return (
                  <button
                    key={opt.val}
                    onClick={() => handleSelectScore(opt.val)}
                    className={`py-2.5 px-3.5 sm:py-3 sm:px-1 rounded-2xl flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-1.5 transition-all cursor-pointer border text-left sm:text-center ${
                      selected
                        ? 'border-[#F26522] bg-[#F26522]/10 text-[#F26522] ring-2 ring-[#F26522]/30 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
                    }`}
                  >
                    <span className="text-lg font-black leading-none">{opt.val}</span>
                    <span className="text-xs sm:text-[10px] leading-tight font-medium opacity-90">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Rodapé / Ações */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center justify-between">
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              currentIdx === 0
                ? 'opacity-40 cursor-not-allowed text-slate-400'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          <button
            onClick={handleNext}
            disabled={!isCurrentAnswered || isSubmitting}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${
              !isCurrentAnswered || isSubmitting
                ? 'opacity-50 cursor-not-allowed bg-slate-200 dark:bg-slate-800 text-slate-400'
                : 'bg-[#F26522] hover:bg-[#d95316] text-white cursor-pointer active:scale-95'
            }`}
          >
            {isSubmitting ? (
              <span>Salvando...</span>
            ) : currentIdx === totalQuestions - 1 ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Finalizar Avaliação</span>
              </>
            ) : (
              <>
                <span>Próxima</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
