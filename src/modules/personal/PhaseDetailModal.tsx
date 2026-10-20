import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { FONT, SANS, T } from '../../data/discData';
import {
  X,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Sparkles,
  RotateCcw,
  Layers,
  FileText,
  Award,
  Flame,
  Check,
  ChevronRight,
  HelpCircle,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import { TrackPhase } from './PersonalDashboard';
import { TestEmblem } from './TestEmblem';

interface PhaseDetailModalProps {
  currentUser: AuthUser;
  initialPhaseId: string;
  tracks: TrackPhase[];
  testsByType: Record<string, CompletedTestRecord>;
  allUserTests: CompletedTestRecord[];
  onClose: () => void;
  onStartPhase: (phase: TrackPhase) => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onOpenIntegratedReport: () => void;
}

export const PhaseDetailModal: React.FC<PhaseDetailModalProps> = ({
  currentUser,
  initialPhaseId,
  tracks,
  testsByType,
  allUserTests,
  onClose,
  onStartPhase,
  onViewReport,
  onOpenIntegratedReport,
}) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(initialPhaseId);
  const [activeTab, setActiveTab] = useState<'current' | 'all_tests'>('current');

  const selectedTrack = tracks.find((t) => t.id === selectedPhaseId) || tracks[0];
  const isCompleted = !!testsByType[selectedTrack.id];
  const record = testsByType[selectedTrack.id];

  const totalTracks = tracks.length;
  const completedTracksCount = tracks.filter((tr) => !!testsByType[tr.id]).length;
  const pendingTracksCount = totalTracks - completedTracksCount;
  const progressPercent = Math.round((completedTracksCount / totalTracks) * 100);

  // Detalhes enriquecidos de cada instrumento
  const getInstrumentDetailedSections = (trackId: string) => {
    switch (trackId) {
      case 'disc':
        return [
          {
            title: 'Seção 1: Escolha Forçada (28 blocos)',
            desc: 'Avaliação de alta dispersão selecionando a palavra que mais e menos representa seu perfil.',
          },
          {
            title: 'Seção 2: Cenários no Trabalho (20 situações)',
            desc: 'Respostas situacionais para diagnosticar reações sob pressão, conflito e tomada de decisão.',
          },
          {
            title: 'Seção 3: Autoavaliação de Traços (20 itens)',
            desc: 'Mapeamento fino dos 12 traços integrados na matriz de alta dispersão.',
          },
        ];
      case 'ancoras':
        return [
          {
            title: '8 Dimensões de Carreira de Edgar Schein',
            desc: 'Competência Técnico-Funcional, Gerencial Geral, Autonomia, Segurança, Empreendedorismo, Propósito, Desafio Puro e Estilo de Vida.',
          },
          {
            title: 'Diagnóstico de Motivadores Centrais',
            desc: 'Mapeia os critérios não negociáveis que sustentam sua realização e decisões profissionais.',
          },
        ];
      case 'mindset':
        return [
          {
            title: '4 Forças Cognitivas Essenciais',
            desc: 'Mentalidade de Crescimento, Raciocínio Analítico, Criatividade Conceitual e Execução Pragmática.',
          },
          {
            title: 'Modelos Mentais sob Incerteza',
            desc: 'Diagnóstico de como você processa dados complexos e reage a mudanças repentinas de cenário.',
          },
        ];
      case 'qe':
        return [
          {
            title: '4 Pilares de Inteligência Emocional',
            desc: 'Autoconsciência Emocional, Autogestão & Resiliência, Empatia & Conexão, e Dinamismo Interpessoal.',
          },
          {
            title: 'Regulação do Estresse e Liderança',
            desc: 'Avalia sua estabilidade interna em momentos de alta cobrança e capacidade relacional.',
          },
        ];
      case 'temperamento':
      default:
        return [
          {
            title: 'Os 4 Temperamentos Clássicos',
            desc: 'Colérico (Fogo/Ação), Sanguíneo (Ar/Comunicação), Fleumático (Água/Estabilidade) e Melancólico (Terra/Estrutura).',
          },
          {
            title: 'Matriz Neuropsíquica Inata',
            desc: 'Identifica a velocidade de resposta, intensidade de reação e persistência psicofísica.',
          },
        ];
    }
  };

  const sections = getInstrumentDetailedSections(selectedTrack.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        
        {/* ── CABEÇALHO DO MODAL COM SELETOR DE ABAS DAS FASES ── */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                style={{ backgroundColor: selectedTrack.accentColor }}
                className="w-8 h-8 rounded-xl text-white flex items-center justify-center shadow-sm font-bold"
              >
                {selectedTrack.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#F26522]">
                    CENTRAL DE DESAFIOS COMET
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    Sem ordem obrigatória
                  </span>
                </div>
                <h2
                  style={{ fontFamily: FONT }}
                  className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight"
                >
                  {selectedTrack.phaseNumber}: {selectedTrack.trackName}
                </h2>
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

          {/* Seletor de Fases (Navegue livremente entre os 5 desafios!) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
            {tracks.map((track) => {
              const completed = !!testsByType[track.id];
              const isSelected = selectedTrack.id === track.id;

              return (
                <button
                  key={track.id}
                  onClick={() => {
                    setSelectedPhaseId(track.id);
                    setActiveTab('current');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer border ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 border-slate-900 dark:border-white shadow-xs'
                      : completed
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100/60'
                      : 'bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <span
                      style={{ backgroundColor: track.accentColor }}
                      className="w-2 h-2 rounded-full shrink-0"
                    />
                  )}
                  <span>{track.trackName}</span>
                  {completed ? (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-black">
                      Feito
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-400">Livre</span>
                  )}
                </button>
              );
            })}

            {/* Botão para ver Todos os Testes Realizados vs Pendentes */}
            <button
              onClick={() => setActiveTab('all_tests')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                activeTab === 'all_tests'
                  ? 'bg-[#F26522] text-white border-[#F26522] shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-750'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Visão Geral ({completedTracksCount}/5)</span>
            </button>
          </div>
        </div>

        {/* ── CONTEÚDO PRINCIPAL DO MODAL ── */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {activeTab === 'all_tests' ? (
            /* ── VISÃO GERAL: TESTES FEITOS VS TESTES NÃO FEITOS ── */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800">
                <div>
                  <h3
                    style={{ fontFamily: FONT }}
                    className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white"
                  >
                    Status Geral dos 5 Desafios da Sua Jornada
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Você pode responder aos testes em qualquer sequência. Ao finalizar todos os 5, você conquista o Relatório Integrado Completo.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/60 px-2.5 py-1 rounded-xl">
                    {completedTracksCount} Feitos
                  </span>
                  <span className="text-xs font-black text-amber-600 dark:text-amber-400 bg-amber-100/70 dark:bg-amber-950/60 px-2.5 py-1 rounded-xl">
                    {pendingTracksCount} Pendentes
                  </span>
                </div>
              </div>

              {/* Bloco 1: Testes Feitos */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Testes Concluídos ({completedTracksCount})
                  </h4>
                </div>

                {completedTracksCount === 0 ? (
                  <div className="p-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                    Nenhum teste concluído ainda. Escolha qualquer uma das 5 fases abaixo para começar!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {tracks
                      .filter((t) => !!testsByType[t.id])
                      .map((t) => {
                        const rec = testsByType[t.id];
                        return (
                          <div
                            key={t.id}
                            className="p-4 rounded-2xl border border-emerald-300/80 dark:border-emerald-800/60 bg-emerald-50/30 dark:bg-emerald-950/20 flex flex-col justify-between gap-3 shadow-2xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <TestEmblem
                                  testId={t.id}
                                  state="completed"
                                  accentColor={t.accentColor}
                                  size="sm"
                                />
                                <div>
                                  <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                    {t.phaseNumber} · Concluído
                                  </div>
                                  <h5 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                                    {t.trackName}
                                  </h5>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                    {t.testName}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-[11px] pt-2 border-t border-emerald-200/50 dark:border-emerald-900/40">
                              <span className="text-slate-400">
                                {rec?.completedAt
                                  ? new Date(rec.completedAt).toLocaleDateString('pt-BR')
                                  : 'Realizado'}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    if (rec) {
                                      onClose();
                                      onViewReport(rec);
                                    }
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Relatório</span>
                                </button>
                                <button
                                  onClick={() => {
                                    onClose();
                                    onStartPhase(t);
                                  }}
                                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                  title="Refazer teste"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Bloco 2: Testes Pendentes / Não Feitos */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#F26522]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Testes Pendentes ({pendingTracksCount}) — Disponíveis em qualquer ordem
                  </h4>
                </div>

                {pendingTracksCount === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    🎉 Parabéns! Todos os 5 testes da jornada foram concluídos com êxito!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {tracks
                      .filter((t) => !testsByType[t.id])
                      .map((t) => (
                        <div
                          key={t.id}
                          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 flex flex-col justify-between gap-3 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all"
                        >
                          <div className="flex items-center gap-2.5">
                            <TestEmblem
                              testId={t.id}
                              state="available"
                              accentColor={t.accentColor}
                              size="sm"
                            />
                            <div>
                              <div className="text-[10px] font-black uppercase tracking-wider text-[#F26522]">
                                {t.phaseNumber} · Disponível
                              </div>
                              <h5 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                                {t.trackName}
                              </h5>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                ~{t.estimatedMinutes} min
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              onClose();
                              onStartPhase(t);
                            }}
                            style={{ backgroundColor: t.accentColor }}
                            className="w-full py-2 px-3 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer hover:opacity-95 active:scale-95"
                          >
                            <span>Iniciar Este Teste</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ── VISÃO DETALHADA DA FASE SELECIONADA ── */
            <div className="space-y-5">
              
              {/* Card Superior da Fase com Emblema e Status */}
              <div
                className={`p-5 sm:p-6 rounded-3xl border flex flex-col sm:flex-row items-center sm:items-start gap-5 relative overflow-hidden transition-all ${
                  isCompleted
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300/80 dark:border-emerald-800/60 shadow-sm'
                    : 'bg-slate-900 text-white border-slate-800 shadow-lg'
                }`}
              >
                {/* Emblema em Destaque */}
                <div className="shrink-0 flex flex-col items-center">
                  <TestEmblem
                    testId={selectedTrack.id}
                    state={isCompleted ? 'completed' : 'active'}
                    accentColor={selectedTrack.accentColor}
                    size="lg"
                    resultBadge={
                      isCompleted
                        ? selectedTrack.id === 'temperamento'
                          ? record?.primaryStyle === 'D'
                            ? 'Colérico'
                            : record?.primaryStyle === 'I'
                            ? 'Sanguíneo'
                            : record?.primaryStyle === 'S'
                            ? 'Fleumático'
                            : record?.primaryStyle === 'C'
                            ? 'Melancólico'
                            : 'Temperamento'
                          : record?.primaryStyle
                          ? `Estilo ${record.primaryStyle}`
                          : 'Concluído'
                        : undefined
                    }
                  />
                </div>

                {/* Conteúdo da Fase */}
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <span
                      style={{
                        backgroundColor: isCompleted ? '#10B98120' : `${selectedTrack.accentColor}25`,
                        color: isCompleted ? '#10B981' : selectedTrack.accentColor,
                        borderColor: isCompleted ? '#10B98150' : `${selectedTrack.accentColor}50`,
                      }}
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border"
                    >
                      {selectedTrack.phaseNumber}
                    </span>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Fase Concluída</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#F26522] bg-[#F26522]/15 px-2 py-0.5 rounded-md">
                        <Sparkles className="w-3 h-3" />
                        <span>Disponível para Jogar Agora</span>
                      </span>
                    )}

                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>~{selectedTrack.estimatedMinutes} minutos</span>
                    </span>
                  </div>

                  <h3
                    style={{ fontFamily: FONT }}
                    className={`text-xl sm:text-2xl font-black leading-tight ${
                      isCompleted ? 'text-slate-900 dark:text-white' : 'text-white'
                    }`}
                  >
                    {selectedTrack.testName}
                  </h3>

                  <p
                    className={`text-xs sm:text-sm leading-relaxed max-w-xl ${
                      isCompleted ? 'text-slate-600 dark:text-slate-300' : 'text-slate-300'
                    }`}
                  >
                    {selectedTrack.testDesc}
                  </p>

                  {/* Informações de Resultado se Concluído */}
                  {isCompleted && record && (
                    <div className="pt-2 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                      <span>
                        Realizado em:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {new Date(record.completedAt).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(record.completedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </strong>
                      </span>
                      <span>·</span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                        {selectedTrack.id === 'temperamento'
                          ? `Colérico: ${record.scores.D}% | Sanguíneo: ${record.scores.I}% | Fleumático: ${record.scores.S}% | Melancólico: ${record.scores.C}%`
                          : `D: ${record.scores.D}% | I: ${record.scores.I}% | S: ${record.scores.S}% | C: ${record.scores.C}%`}
                      </span>
                    </div>
                  )}

                  {/* Ações Principais da Fase */}
                  <div className="pt-3 flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                    {isCompleted ? (
                      <>
                        <button
                          onClick={() => {
                            if (record) {
                              onClose();
                              onViewReport(record);
                            }
                          }}
                          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                        >
                          <ExternalLink className="w-4 h-4 text-[#F26522]" />
                          <span>Ver Relatório Desta Fase (Individual)</span>
                        </button>

                        <button
                          onClick={() => {
                            onClose();
                            onStartPhase(selectedTrack);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                          <span>Refazer Fase</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          onClose();
                          onStartPhase(selectedTrack);
                        }}
                        style={{ backgroundColor: selectedTrack.accentColor }}
                        className="px-6 py-3 rounded-xl text-white font-black text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-orange-500/20 hover:opacity-95 active:scale-95"
                      >
                        <span>Iniciar Fase Agora (Jogar Teste)</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Detalhamento da Metodologia e Seções do Teste */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Seções e Componentes do Teste */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#F26522]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      Estrutura da Avaliação
                    </h4>
                  </div>

                  <div className="space-y-2.5">
                    {sections.map((sec, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {sec.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {sec.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fundamentação Científica & Impacto */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-indigo-500" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        O Que Esta Fase Revela
                      </h4>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedTrack.methodologyInfo}
                    </p>

                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>Contribuição para o Relatório Integrado</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-snug">
                        Ao finalizar esta fase, seus dados são integrados diretamente com os demais testes para mapear forças complementares e pontos de atenção cruzados.
                      </p>
                    </div>
                  </div>

                  {/* Acesso ao Relatório Integrado */}
                  <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {completedTracksCount} de 5 fases integradas
                    </span>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenIntegratedReport();
                      }}
                      className="text-xs font-bold text-[#F26522] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Ver Relatório Integrado</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* ── RODAPÉ COM RESUMO DO PRÊMIO FINAL ── */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span className="text-slate-600 dark:text-slate-300">
              Prêmio Final: <strong>Relatório Integrado COMET</strong> ({progressPercent}% desbloqueado)
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                onClose();
                onOpenIntegratedReport();
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <Layers className="w-3.5 h-3.5 text-[#F26522]" />
              <span>Abrir Relatório Integrado</span>
            </button>
            <button
              onClick={onClose}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
