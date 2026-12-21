import React from 'react';
import { Check, Lock, Sparkles, Award } from 'lucide-react';

export type EmblemState = 'locked' | 'available' | 'active' | 'completed';

interface TestEmblemProps {
  testId: string;
  state: EmblemState;
  accentColor: string;
  size?: 'sm' | 'md' | 'lg';
  resultBadge?: string;
  phaseNumber?: string;
  onClick?: () => void;
}

export const TestEmblem: React.FC<TestEmblemProps> = ({
  testId,
  state,
  accentColor,
  size = 'md',
  resultBadge,
  phaseNumber,
  onClick,
}) => {
  // Configurações de dimensão
  const sizeConfig = {
    sm: {
      wrapper: 'w-14 h-14',
      svgSize: 56,
      iconSize: 22,
      badgeText: 'text-[9px]',
    },
    md: {
      wrapper: 'w-24 h-24 sm:w-28 sm:h-28',
      svgSize: 112,
      iconSize: 34,
      badgeText: 'text-[10px]',
    },
    lg: {
      wrapper: 'w-32 h-32 sm:w-36 sm:h-36',
      svgSize: 144,
      iconSize: 44,
      badgeText: 'text-xs',
    },
  }[size];

  // Imagem central de cada uma das Fases
  const getEmblemImage = () => {
    if (
      testId.startsWith('bonus_') ||
      testId.startsWith('inst:') ||
      testId.startsWith('bat:') ||
      testId === 'bonus_hub' ||
      testId === 'roda_vida_competencias'
    ) {
      return '/assets/aistudio/Emblema_Dourado_do_Autoconhecimento_9f5f9791.png';
    }
    switch (testId) {
      case 'disc':
      case 'comportamento':
      case 'scarf':
      case 'tki':
      case 'conflitos':
      case 'competencia_lideranca':
      case 'lideranca':
      case 'mbti_integrado':
        return '/assets/aistudio/comportamento_6a7b0781.png';
      case 'bigfive':
      case 'ysq':
      case 'apego':
      case 'triade':
      case 'sd3':
      case 'origem':
      case 'origem_disc':
        return '/assets/aistudio/origem_48e8a7c3.png';
      case 'bonus':
      case 'autoconhecimento':
        return '/assets/aistudio/Emblema_Dourado_do_Autoconhecimento_9f5f9791.png';
      case 'mapamental':
      case 'mindset_top':
      case 'sabotadores':
      case 'ancoras':
      case 'mindset':
      case 'mentalidade':
      case 'ipip_via_r':
      case 'sei':
      case 'learnertype':
        return '/assets/aistudio/mentalidade_af444712.png';
      case 'ie':
      case 'ders':
      case 'peap':
      case 'perma':
      case 'emocional':
      case 'eneagrama':
      case 'enneagram':
        return '/assets/aistudio/emocional_2a09cb00.png';
      case 'kts':
      case 'tci':
      case 'reacao':
      case 'temperamento':
      case 'neurotemperamento':
      default:
        return '/assets/aistudio/temperamento_6193d77c.png';
    }
  };

  const isCompleted = state === 'completed';
  const isActive = state === 'active';
  const isAvailable = state === 'available';
  const isLocked = state === 'locked';

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex flex-col items-center justify-center transition-all duration-300 select-none group ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Halo de Pulso Ativo para a Fase Atual */}
      {isActive && (
        <div
          style={{ borderColor: accentColor }}
          className="absolute inset-0 rounded-full animate-ping opacity-25 border-2 pointer-events-none scale-110"
        />
      )}

      {/* Contêiner Principal do Emblema */}
      <div
        className={`relative ${sizeConfig.wrapper} rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-md overflow-hidden ${
          isCompleted
            ? 'bg-white dark:bg-slate-900 border-2 shadow-lg'
            : isActive
            ? 'bg-white dark:bg-slate-900 border-2 shadow-lg shadow-orange-500/10'
            : isAvailable
            ? 'bg-white dark:bg-slate-900 border-2 shadow-md'
            : 'bg-slate-200/80 dark:bg-slate-950/90 border border-slate-300 dark:border-slate-800/80 opacity-65'
        }`}
        style={{
          borderColor: isCompleted || isActive || isAvailable ? accentColor : undefined,
          boxShadow: isCompleted
            ? `0 0 20px ${accentColor}25, inset 0 0 15px ${accentColor}15`
            : isActive
            ? `0 0 25px ${accentColor}40, inset 0 0 15px ${accentColor}20`
            : isAvailable
            ? `0 0 16px ${accentColor}22`
            : undefined,
        }}
      >
        {/* Imagem Central da Fase */}
        <img
          src={getEmblemImage()}
          alt={testId}
          className={`w-[90%] h-[90%] object-cover rounded-full shadow-inner transition-all duration-300 group-hover:scale-105 ${
            isLocked
              ? 'grayscale saturate-0 opacity-40'
              : 'grayscale-0 opacity-100'
          }`}
        />

        {/* Anel Externo de Acabamento */}
        <div className="absolute inset-0 rounded-full border border-slate-200/40 dark:border-white/10 pointer-events-none" />

        {/* Selo de Conclusão no Canto Inferior */}
        {isCompleted && (
          <div
            style={{ backgroundColor: accentColor }}
            className="absolute -bottom-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-slate-900 z-10"
          >
            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
          </div>
        )}

        {/* Indicador de Fase Ativa / Próxima */}
        {isActive && !isCompleted && (
          <div
            style={{ backgroundColor: accentColor }}
            className="absolute -bottom-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-slate-900 animate-bounce"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
        )}

        {/* Indicador de Disponível para Jogar */}
        {isAvailable && (
          <div
            style={{ borderColor: `${accentColor}60` }}
            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-slate-800 text-amber-500 flex items-center justify-center shadow-xs ring-2 ring-white dark:ring-slate-900 group-hover:scale-110 transition-transform"
            title="Liberado para iniciar"
          >
            <Sparkles className="w-2.5 h-2.5 text-amber-500" />
          </div>
        )}

        {/* Indicador de Bloqueado (Sem cor / Modo visualização) */}
        {isLocked && (
          <div
            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shadow-xs ring-2 ring-white dark:ring-slate-900"
            title="Bloqueado — clique para ver metodologia ou adquirir"
          >
            <Lock className="w-2.5 h-2.5" />
          </div>
        )}
      </div>

      {/* Badge de Resultado em Miniatura (ex: D, I, TF, etc.) */}
      {resultBadge && isCompleted && (
        <div
          style={{
            borderColor: `${accentColor}50`,
            backgroundColor: `${accentColor}20`,
            color: accentColor,
          }}
          className={`mt-2 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider border shadow-2xs ${sizeConfig.badgeText} truncate max-w-[120px] text-center`}
        >
          {resultBadge}
        </div>
      )}
    </div>
  );
};
