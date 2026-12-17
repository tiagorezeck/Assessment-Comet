import React, { useMemo } from 'react';
import {
  Zap,
  Sparkles,
  Palette,
  Users,
  Briefcase,
  Heart,
  MessageSquare,
  AlertTriangle,
} from 'lucide-react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
  BLEND_PROFILES,
  getBlendKey,
} from './temperamentProfilesData';
import { TemperamentHeroArt } from './TemperamentHeroArt';
import { TemperamentRadarSection } from './TemperamentRadarSection';
import { TemperamentTabsSection, TemperamentTabKey } from './TemperamentTabsSection';
import { TypixDiscoveryResult } from '../typixDiscoveryData';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
} from '../../../components/report-standard';

export interface TemperamentScores {
  sanguineo: number;
  colerico: number;
  melancolico: number;
  fleumatico: number;
}

export interface TemperamentResultProps {
  scores: TemperamentScores;
  typixResult?: TypixDiscoveryResult | null;
  clienteNome: string;
  dataRealizacao: string;
  onBackToComet?: () => void;
  onRetakeTest?: () => void;
  hasTopHeader?: boolean;
  branding?: {
    brandName: string;
    logoUrl: string | null;
    logoBackground: 'dark' | 'light';
    heroTitle: string;
    heroDescription: string;
  } | null;
}

const HERO_TEMP_COLORS: Record<TemperamentKey, { label: string; hex: string }> = {
  colerico: { label: 'Colérico', hex: '#EF4444' },
  sanguineo: { label: 'Sanguíneo', hex: '#F59E0B' },
  fleumatico: { label: 'Fleumático', hex: '#10B981' },
  melancolico: { label: 'Melancólico', hex: '#3B82F6' },
};

export default function TemperamentResultComponent({
  scores,
  typixResult = null,
  clienteNome,
  dataRealizacao,
  onBackToComet,
  onRetakeTest,
}: TemperamentResultProps) {
  const { percentages, primary, secondary, primaryPercent, secondaryPercent, blend } =
    useMemo(() => {
      const s = Number(scores?.sanguineo ?? 0);
      const c = Number(scores?.colerico ?? 0);
      const m = Number(scores?.melancolico ?? 0);
      const f = Number(scores?.fleumatico ?? 0);

      const total = s + c + m + f;
      if (total <= 0) {
        return {
          percentages: { sanguineo: 0, colerico: 0, melancolico: 0, fleumatico: 0 },
          primary: 'fleumatico' as TemperamentKey,
          secondary: 'fleumatico' as TemperamentKey,
          primaryPercent: 0,
          secondaryPercent: 0,
          blend: BLEND_PROFILES['fleumatico-fleumatico'],
        };
      }

      let pS = s > 0 ? Math.round((s / total) * 100) : 0;
      let pC = c > 0 ? Math.round((c / total) * 100) : 0;
      let pM = m > 0 ? Math.round((m / total) * 100) : 0;
      let pF = f > 0 ? Math.round((f / total) * 100) : 0;

      const sum = pS + pC + pM + pF;
      const diff = 100 - sum;
      if (diff !== 0) {
        const nonZeros: Array<{ key: TemperamentKey; val: number }> = [];
        if (s > 0) nonZeros.push({ key: 'sanguineo', val: pS });
        if (c > 0) nonZeros.push({ key: 'colerico', val: pC });
        if (m > 0) nonZeros.push({ key: 'melancolico', val: pM });
        if (f > 0) nonZeros.push({ key: 'fleumatico', val: pF });

        if (nonZeros.length > 0) {
          nonZeros.sort((a, b) => b.val - a.val);
          const topKey = nonZeros[0].key;
          if (topKey === 'sanguineo') pS += diff;
          else if (topKey === 'colerico') pC += diff;
          else if (topKey === 'melancolico') pM += diff;
          else if (topKey === 'fleumatico') pF += diff;
        }
      }

      const percs: Record<TemperamentKey, number> = {
        sanguineo: Math.max(0, pS),
        colerico: Math.max(0, pC),
        melancolico: Math.max(0, pM),
        fleumatico: Math.max(0, pF),
      };

      const sorted = (Object.entries(percs) as Array<[TemperamentKey, number]>).sort(
        (a, b) => b[1] - a[1]
      );

      const pKey = sorted[0][0];
      const sKey = sorted[1][1] > 0 ? sorted[1][0] : sorted[0][0];
      const blendKey = getBlendKey(pKey, sKey);
      const blendProf =
        BLEND_PROFILES[blendKey] ||
        BLEND_PROFILES[`${pKey}-${pKey}`] ||
        BLEND_PROFILES['fleumatico-fleumatico'];

      return {
        percentages: percs,
        primary: pKey,
        secondary: sKey,
        primaryPercent: sorted[0][1],
        secondaryPercent: sorted[1][1],
        blend: blendProf,
      };
    }, [scores]);

  const pInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;

  const radarBlock = (
    <TemperamentRadarSection
      scores={scores}
      percentages={percentages}
      primary={primary}
      secondary={secondary}
    />
  );

  const renderTabContent = (tabId: TemperamentTabKey, isCompleteMode: boolean, switchTab: (id: string) => void) => (
    <TemperamentTabsSection
      primary={primary}
      secondary={secondary}
      blend={blend}
      clienteNome={clienteNome}
      scores={scores}
      typixResult={typixResult}
      isCompleteMode={isCompleteMode}
      controlledTab={tabId}
      hideTabBar
      hideCompleteHeaders
      radarSection={tabId === 'painel' ? radarBlock : undefined}
      onTabChange={(next) => switchTab(next === 'visao_geral' ? 'painel' : next)}
    />
  );

  const sections: StandardReportSection[] = [
    {
      id: 'painel',
      orderLabel: '01',
      label: 'Painel',
      title: 'Visão Geral, Radar & Eixos',
      subtitle: 'Mapeamento radar, distribuição relativa, qualidades/debilidades e matriz biopsicológica',
      icon: <Zap className="w-4 h-4" />,
      accentColor: '#0891b2',
      render: (ctx) => renderTabContent('painel', ctx.isCompleteMode, ctx.switchTab),
    },
    {
      id: 'elementos',
      orderLabel: '02',
      label: 'Elementos',
      title: 'Dinâmica Elemental',
      subtitle: 'Teoria dos 4 Elementos (Água, Terra, Ar e Fogo), losango elemental e polaridade',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#f97316',
      render: (ctx) => renderTabContent('elementos', ctx.isCompleteMode, ctx.switchTab),
    },
    {
      id: 'cromatico',
      orderLabel: '03',
      label: 'Cromático',
      title: 'Relatório Cromático',
      subtitle: 'Ponte 4 Temperamentos × 8 Arquétipos, Roda Degradê e Matriz 5×5',
      icon: <Palette className="w-4 h-4" />,
      accentColor: '#e11d48',
      render: (ctx) => renderTabContent('cromatico', ctx.isCompleteMode, ctx.switchTab),
    },
    {
      id: 'forcas',
      orderLabel: '04',
      label: 'Forças',
      title: 'Forças & Desafios',
      subtitle: 'Traços de maior expressão, forças nativas e práticas diárias',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#10b981',
      render: (ctx) => renderTabContent('forcas', ctx.isCompleteMode, ctx.switchTab),
    },
    {
      id: 'compatibilidade',
      orderLabel: '05',
      label: 'Compatibilidade',
      title: 'Guia de Compatibilidades',
      subtitle: 'Dinâmica entre temperamentos, forças relacionais e pontos de atrito',
      icon: <Users className="w-4 h-4" />,
      accentColor: '#d97706',
      render: (ctx) => renderTabContent('compatibilidade', ctx.isCompleteMode, ctx.switchTab),
    },
    {
      id: 'carreira',
      orderLabel: '06',
      label: 'Carreira',
      title: 'Carreira & Liderança',
      subtitle: 'Ambientes recomendados e estilo natural de liderança',
      icon: <Briefcase className="w-4 h-4" />,
      accentColor: '#2563eb',
      render: (ctx) => renderTabContent('carreira', ctx.isCompleteMode, ctx.switchTab),
    },
    {
      id: 'relacionamentos',
      orderLabel: '07',
      label: 'Relações',
      title: 'Relacionamentos & Comunicação',
      subtitle: 'Estilo comunicativo, padrões afetivos e convivência',
      icon: <Heart className="w-4 h-4" />,
      accentColor: '#e11d48',
      render: (ctx) => renderTabContent('relacionamentos', ctx.isCompleteMode, ctx.switchTab),
    },
    {
      id: 'mentor',
      orderLabel: '08',
      label: 'Mentor IA',
      title: 'Síntese Neurocomportamental',
      subtitle: `Dinâmica combinada ${blend.title} e impacto em equipe`,
      icon: <MessageSquare className="w-4 h-4" />,
      accentColor: '#7c3aed',
      render: (ctx) => renderTabContent('mentor', ctx.isCompleteMode, ctx.switchTab),
    },
  ];

  return (
    <StandardReportShell
      testId="temperamento"
      testName="4 Temperamentos — Perfil dos Temperamentos"
      instrumentLabel="4 Temperamentos — Perfil dos Temperamentos"
      reportSubtitle="Relatório Psicométrico Individual · Matriz & Cromático"
      participantName={clienteNome || 'Participante'}
      generationDate={dataRealizacao}
      accentHex="#10B981"
      completeSubtitle="Relatório Completo · 4 Temperamentos — Perfil dos Temperamentos"
      pdfFileNamePrefix="Relatorio_Completo_4_Temperamentos"
      footerLabel="Relatório Completo 4 Temperamentos · COMET"
      onRetake={onRetakeTest}
      onClose={onBackToComet}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#10B981"
          participantName={clienteNome || 'Participante'}
          badgeText={`Relatório Executivo · Elemento ${pInfo.element}`}
          profileCode={`${pInfo.name} (${primaryPercent}%)`}
          profileTitle={`${blend.title} · "${blend.subtitle}"`}
          scoreBadges={(
            ['colerico', 'sanguineo', 'fleumatico', 'melancolico'] as TemperamentKey[]
          ).map((k) => ({
            label: HERO_TEMP_COLORS[k].label,
            value: `${percentages[k]}%`,
            colorHex: HERO_TEMP_COLORS[k].hex,
          }))}
          leftExtra={
            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/10 border border-slate-200 dark:border-white/15 space-y-0.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    <span>Maior Superpoder</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-100 leading-relaxed">
                    {blend.superpower}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/10 border border-slate-200 dark:border-white/15 space-y-0.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Principal Ponto de Atenção</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-100 leading-relaxed">
                    {blend.attentionPoint}
                  </p>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-300 flex items-center gap-2 flex-wrap">
                <span>
                  Eixos:{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {pInfo.eixoTemperatura.split(' ')[0]} &amp; {pInfo.eixoUmidade.split(' ')[0]}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Reação:{' '}
                  <strong className="text-slate-900 dark:text-white">{pInfo.reacao}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Emitido em:{' '}
                  <strong className="text-slate-900 dark:text-white">{dataRealizacao}</strong>
                </span>
              </div>
            </div>
          }
          rightVisual={
            <TemperamentHeroArt
              primary={primary}
              secondary={secondary}
              primaryPercent={primaryPercent}
              secondaryPercent={secondaryPercent}
            />
          }
          summarySubtitle={`Síntese do Perfil Temperamental · "${pInfo.fraseDeEfeito}"`}
          summaryQuote={`"${blend.subtitle}"`}
          summaryText={`Seu temperamento predominante é ${pInfo.name} (${primaryPercent}%), combinado com ${TEMPERAMENTS_BASE[secondary].name} (${secondaryPercent}%). No cotidiano, você tende a agir com reação ${pInfo.reacao.toLowerCase()} e energia ${pInfo.eixoTemperatura.split(' ')[0].toLowerCase()}: seu ponto forte é ${blend.superpower.charAt(0).toLowerCase() + blend.superpower.slice(1).replace(/\.$/, '')}, cuidando para não cair em ${blend.attentionPoint.charAt(0).toLowerCase() + blend.attentionPoint.slice(1)}`}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
}
