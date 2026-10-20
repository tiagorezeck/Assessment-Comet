import React, { useState, useMemo } from 'react';
import {
  Users2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  ArrowRight,
  User,
} from 'lucide-react';
import { getPairSynergy, PROFILE_SYNTHESIS } from '../data/synergyData';
import { PROFILES_CATALOG } from '../data/discProfilesData';
import { T } from '../data/discData';
import { DiscStyle } from '../types/disc';

interface ConstelacaoRelacoesPerfisProps {
  userProfileCode: string;
  userProfileTitle?: string;
  userName?: string;
}

interface ProfileNode {
  code: string;
  name: string;
  primary: DiscStyle;
  archetype: string;
}

const ALL_16_PROFILES: ProfileNode[] = [
  { code: 'D', name: 'Dominante Puro', primary: 'D', archetype: 'O Comandante / Realizador' },
  { code: 'DI', name: 'Dominante-Influente', primary: 'D', archetype: 'O Empreendedor Arrojado' },
  { code: 'ID', name: 'Influente-Dominante', primary: 'I', archetype: 'O Motivador / Promotor' },
  { code: 'I', name: 'Influente Puro', primary: 'I', archetype: 'O Comunicador / Inspirador' },
  { code: 'IS', name: 'Influente-Estável', primary: 'I', archetype: 'O Integrador / Conciliador' },
  { code: 'SI', name: 'Estável-Influente', primary: 'S', archetype: 'O Facilitador Empático' },
  { code: 'S', name: 'Estável Puro', primary: 'S', archetype: 'O Pacificador / Apoiador' },
  { code: 'SD', name: 'Estável-Dominante', primary: 'S', archetype: 'O Focado Silencioso' },
  { code: 'DS', name: 'Dominante-Estável', primary: 'D', archetype: 'O Realizador Leal' },
  { code: 'SC', name: 'Estável-Conforme', primary: 'S', archetype: 'O Especialista Meticuloso' },
  { code: 'CS', name: 'Conforme-Estável', primary: 'C', archetype: 'O Planejador Cuidadoso' },
  { code: 'C', name: 'Conforme Puro', primary: 'C', archetype: 'O Analista / Perfeccionista' },
  { code: 'CD', name: 'Conforme-Dominante', primary: 'C', archetype: 'O Crítico Resolutivo' },
  { code: 'DC', name: 'Dominante-Conforme', primary: 'D', archetype: 'O Estrategista Metódico' },
  { code: 'CI', name: 'Conforme-Influente', primary: 'C', archetype: 'O Especialista Didático' },
  { code: 'IC', name: 'Influente-Conforme', primary: 'I', archetype: 'O Negociador Persuasivo' },
];

export const ConstelacaoRelacoesPerfis: React.FC<ConstelacaoRelacoesPerfisProps> = ({
  userProfileCode = 'ID',
  userProfileTitle = 'Influente-Dominante',
  userName = 'Você',
}) => {
  // Normaliza o perfil do usuário
  const cleanUserCode = userProfileCode.trim().toUpperCase() || 'ID';
  const userPrimary = (cleanUserCode.charAt(0) as DiscStyle) || 'I';

  // Lista dos outros 15 perfis que orbitam ao redor do perfil central
  const orbitProfiles = useMemo(() => {
    return ALL_16_PROFILES.filter((p) => p.code !== cleanUserCode);
  }, [cleanUserCode]);

  // Perfil selecionado na órbita (default: primeiro da lista ou DI se o usuário for ID)
  const [selectedCode, setSelectedCode] = useState<string>(() => {
    if (cleanUserCode === 'ID') return 'DI';
    return orbitProfiles[0]?.code || 'DI';
  });

  // Perfil selecionado completo
  const selectedNode = useMemo(() => {
    return (
      ALL_16_PROFILES.find((p) => p.code === selectedCode) ||
      orbitProfiles[0] ||
      ALL_16_PROFILES[0]
    );
  }, [selectedCode, orbitProfiles]);

  // Dados de sinergia da dupla (Usuário + Perfil Selecionado)
  const synergy = useMemo(() => {
    return getPairSynergy(cleanUserCode, selectedCode);
  }, [cleanUserCode, selectedCode]);

  // Geometria da constelação orbital SVG
  const svgWidth = 620;
  const svgHeight = 560;
  const cx = svgWidth / 2;
  const cy = svgHeight / 2;
  const orbitRadius = 195;

  const getFactorColors = (factor: DiscStyle) => {
    switch (factor) {
      case 'D':
        return {
          bg: '#DC2626',
          border: 'border-red-500',
          text: 'text-red-600 dark:text-red-400',
          lightBg: 'bg-red-50 dark:bg-red-950/40',
        };
      case 'I':
        return {
          bg: '#D97706',
          border: 'border-amber-500',
          text: 'text-amber-600 dark:text-amber-400',
          lightBg: 'bg-amber-50 dark:bg-amber-950/40',
        };
      case 'S':
        return {
          bg: '#059669',
          border: 'border-emerald-500',
          text: 'text-emerald-600 dark:text-emerald-400',
          lightBg: 'bg-emerald-50 dark:bg-emerald-950/40',
        };
      case 'C':
      default:
        return {
          bg: '#2563EB',
          border: 'border-blue-500',
          text: 'text-blue-600 dark:text-blue-400',
          lightBg: 'bg-blue-50 dark:bg-blue-950/40',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* ── SEÇÃO PRINCIPAL DA CONSTELAÇÃO ORBITAL ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60 inline-flex items-center gap-1.5">
              <Users2 className="w-3.5 h-3.5" />
              Matriz de Sinergia & Dinâmica de Duplas
            </span>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
              Mapa Orbital de Inter-relações do Perfil {cleanUserCode}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Você está no centro do gráfico. Clique em qualquer perfil ao redor para abrir o diagnóstico completo de cooperação, atritos e diálogo assertivo.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getFactorColors(userPrimary).bg }} />
            <span className="font-bold text-slate-700 dark:text-slate-300">
              Seu Perfil: <strong className="font-mono text-slate-900 dark:text-white">{cleanUserCode}</strong>
            </span>
          </div>
        </div>

        {/* ── GRÁFICO ORBITAL SVG ── */}
        <div className="relative flex flex-col items-center justify-center select-none w-full overflow-hidden py-2">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full max-w-[560px] h-auto overflow-visible font-sans"
          >
            <defs>
              <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.25" />
              </filter>
              <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={getFactorColors(userPrimary).bg} stopOpacity="0.25" />
                <stop offset="80%" stopColor={getFactorColors(userPrimary).bg} stopOpacity="0.04" />
                <stop offset="100%" stopColor={getFactorColors(userPrimary).bg} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Fundo suave da órbita */}
            <circle cx={cx} cy={cy} r={orbitRadius} fill="none" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 4" className="dark:stroke-slate-800" />
            <circle cx={cx} cy={cy} r={orbitRadius * 0.55} fill="none" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" className="dark:stroke-slate-800/60" />
            <circle cx={cx} cy={cy} r={orbitRadius * 1.05} fill="url(#centerGlow)" />

            {/* Linhas de conexão dos nós orbitais até o centro */}
            {orbitProfiles.map((p, idx) => {
              const angle = ((idx * (360 / orbitProfiles.length) - 90) * Math.PI) / 180;
              const x = cx + orbitRadius * Math.cos(angle);
              const y = cy + orbitRadius * Math.sin(angle);
              const isSelected = p.code === selectedCode;
              const pColors = getFactorColors(p.primary);

              return (
                <g key={`line-${p.code}`}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={x}
                    y2={y}
                    stroke={isSelected ? pColors.bg : '#E2E8F0'}
                    strokeWidth={isSelected ? 2.5 : 1}
                    strokeDasharray={isSelected ? undefined : '2 2'}
                    strokeOpacity={isSelected ? 0.9 : 0.4}
                    className="dark:stroke-slate-700 transition-all duration-300"
                  />
                  {isSelected && (
                    <circle
                      cx={cx + (orbitRadius * 0.5) * Math.cos(angle)}
                      cy={cy + (orbitRadius * 0.5) * Math.sin(angle)}
                      r={3.5}
                      fill={pColors.bg}
                      className="animate-pulse"
                    />
                  )}
                </g>
              );
            })}

            {/* Nós Orbitais dos 15 Perfis Circundantes */}
            {orbitProfiles.map((p, idx) => {
              const angle = ((idx * (360 / orbitProfiles.length) - 90) * Math.PI) / 180;
              const x = cx + orbitRadius * Math.cos(angle);
              const y = cy + orbitRadius * Math.sin(angle);
              const isSelected = p.code === selectedCode;
              const pColors = getFactorColors(p.primary);

              // Alinhamento inteligente do texto
              const cos = Math.cos(angle);
              const sin = Math.sin(angle);
              const labelDist = 32;
              const lx = x + labelDist * cos;
              const ly = y + labelDist * sin + 3;
              const textAnchor = cos > 0.15 ? 'start' : cos < -0.15 ? 'end' : 'middle';

              return (
                <g
                  key={`node-${p.code}`}
                  onClick={() => setSelectedCode(p.code)}
                  className="cursor-pointer group"
                >
                  {/* Halo de destaque no selecionado */}
                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r={25}
                      fill={pColors.bg}
                      opacity={0.2}
                      className="animate-ping pointer-events-none"
                    />
                  )}

                  {/* Círculo do Nó */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 20 : 16}
                    fill={isSelected ? pColors.bg : '#FFFFFF'}
                    stroke={pColors.bg}
                    strokeWidth={isSelected ? 3 : 2}
                    filter="url(#glowEffect)"
                    className="transition-all duration-200 dark:fill-slate-800"
                  />

                  {/* Texto do código do perfil */}
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize={isSelected ? '11' : '10'}
                    fontWeight="900"
                    fill={isSelected ? '#FFFFFF' : pColors.bg}
                    className="font-mono transition-colors"
                  >
                    {p.code}
                  </text>

                  {/* Rótulo externo */}
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={textAnchor}
                    fontSize="9.5"
                    fontWeight={isSelected ? '800' : '600'}
                    fill={isSelected ? pColors.bg : '#64748B'}
                    className="dark:fill-slate-400 select-none pointer-events-none"
                  >
                    {p.code}
                  </text>
                </g>
              );
            })}

            {/* ── NÓ CENTRAL DO USUÁRIO (VOCÊ) ── */}
            <g className="cursor-default select-none">
              {/* Anel pulsante de fundo */}
              <circle
                cx={cx}
                cy={cy}
                r={52}
                fill="none"
                stroke={getFactorColors(userPrimary).bg}
                strokeWidth={2}
                strokeOpacity={0.4}
                strokeDasharray="4 4"
                className="animate-spin"
                style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: '24s' }}
              />

              <circle
                cx={cx}
                cy={cy}
                r={42}
                fill={getFactorColors(userPrimary).bg}
                stroke="#FFFFFF"
                strokeWidth={3.5}
                filter="url(#glowEffect)"
                className="transition-transform duration-200"
              />

              {/* Rótulo superior "VOCÊ" */}
              <text
                x={cx}
                y={cy - 12}
                textAnchor="middle"
                fontSize="9"
                fontWeight="900"
                fill="#FFFFFF"
                letterSpacing="0.08em"
                className="uppercase opacity-90"
              >
                VOCÊ
              </text>

              {/* Código Central */}
              <text
                x={cx}
                y={cy + 7}
                textAnchor="middle"
                fontSize="18"
                fontWeight="900"
                fill="#FFFFFF"
                className="font-mono"
              >
                {cleanUserCode}
              </text>

              {/* Nome do perfil central abaixo */}
              <text
                x={cx}
                y={cy + 22}
                textAnchor="middle"
                fontSize="8"
                fontWeight="700"
                fill="#FFFFFF"
                className="opacity-95"
              >
                {T[userPrimary]?.label || 'Perfil'}
              </text>
            </g>
          </svg>

          {/* Dica de clique */}
          <div className="text-center pt-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            Clique em qualquer esfera da órbita para analisar a parceria com o seu perfil <strong className="text-slate-700 dark:text-slate-300">({cleanUserCode})</strong>.
          </div>
        </div>

        {/* ── SELETOR HORIZONTAL RÁPIDO PARA MOBILE / TABLET ── */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
            Perfis Disponíveis na Órbita:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            {orbitProfiles.map((p) => {
              const isSelected = p.code === selectedCode;
              const pColors = getFactorColors(p.primary);

              return (
                <button
                  key={`pill-${p.code}`}
                  onClick={() => setSelectedCode(p.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pColors.bg }} />
                  <span>{p.code}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── CARD DETALHADO DA DUPLA (EXATAMENTE COMO NA IMAGEM 2) ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Dinâmica de Parceria
            </span>
            <span className="text-xs text-slate-400 font-semibold">
              Dupla: {cleanUserCode} + {selectedNode.code}
            </span>
          </div>

          <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Como {userName || cleanUserCode} ({cleanUserCode}) e {selectedNode.name} ({selectedNode.code}) Trabalham Juntos?
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {selectedNode.archetype} — Análise de sinergia comportamental, pontos de atrito e alinhamento prático de comunicação.
          </p>
        </div>

        {/* ── GRID DOS 3 CARDS DA PARCERIA (IMAGEM 2) ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Ponto Forte da Parceria */}
          <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Ponto Forte da Parceria</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {synergy.synergyPoints}
              </p>
            </div>
            <div className="pt-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              Força Propulsora da Dupla
            </div>
          </div>

          {/* Card 2: Possível Atrito a Evitar */}
          <div className="p-5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Possível Atrito a Evitar</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {synergy.frictionPoints}
              </p>
            </div>
            <div className="pt-2 text-[10px] font-bold text-rose-600 dark:text-rose-400">
              Ponto de Atenção Preventivo
            </div>
          </div>

          {/* Card 3: Guia Prático de Alinhamento */}
          <div className="p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/60 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Guia Prático de Alinhamento</span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-indigo-950 dark:text-indigo-200 leading-relaxed">
                {synergy.tagline}
              </p>
            </div>
            <div className="pt-2 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
              Estratégia de Sucesso Compartilhado
            </div>
          </div>
        </div>

        {/* ── DIRETRIZES DE DIÁLOGO E COMUNICAÇÃO (IMAGEM 2) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {/* Como o Usuário deve falar com o Colega */}
          <div className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              <MessageSquare className="w-4 h-4" />
              <span>Como {cleanUserCode} deve falar com {selectedNode.code}:</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {synergy.howASpeaksToB}
            </p>
          </div>

          {/* Como o Colega deve falar com o Usuário */}
          <div className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              <MessageSquare className="w-4 h-4" />
              <span>Como {selectedNode.code} deve falar com {cleanUserCode}:</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {synergy.howBSpeaksToA}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConstelacaoRelacoesPerfis;
