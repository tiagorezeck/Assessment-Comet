import React from 'react';
import { Check, Lock, Sparkles, Zap } from 'lucide-react';
import { resolveTestIconUrl } from '../../../config/testIcons';

export type ChallengeLevelState = 'locked' | 'available' | 'in_progress' | 'completed';

interface ChallengeEmblemProps {
  testId: string;
  state: ChallengeLevelState;
  accentColor: string;
  size?: 'sm' | 'md' | 'lg';
  resultBadge?: string;
  levelNumber?: number;
  onClick?: () => void;
  className?: string;
}

export const ChallengeEmblem: React.FC<ChallengeEmblemProps> = ({
  testId,
  state,
  accentColor,
  size = 'md',
  resultBadge,
  levelNumber,
  onClick,
  className = '',
}) => {
  const isCompleted = state === 'completed';
  const isInProgress = state === 'in_progress';
  const isAvailable = state === 'available';
  const isLocked = state === 'locked';

  const sizeStyles = {
    sm: {
      wrapper: 'w-16 h-16 sm:w-20 sm:h-20',
      badgeText: 'text-[9px]',
      badgePill: 'px-2 py-0.5',
      sealSize: 'w-5 h-5 -bottom-1 -right-1',
      sealIcon: 'w-3 h-3',
      levelBadge: 'text-[9px] -top-2 px-1.5 py-0.2',
    },
    md: {
      wrapper: 'w-20 h-20 sm:w-24 sm:h-24',
      badgeText: 'text-[9.5px]',
      badgePill: 'px-2 py-0.5',
      sealSize: 'w-6 h-6 -bottom-1 -right-1',
      sealIcon: 'w-3.5 h-3.5',
      levelBadge: 'text-[9.5px] -top-2 px-2 py-0.5',
    },
    lg: {
      wrapper: 'w-32 h-32 sm:w-36 sm:h-36',
      badgeText: 'text-xs',
      badgePill: 'px-3 py-1',
      sealSize: 'w-8 h-8 -bottom-2 -right-2',
      sealIcon: 'w-5 h-5',
      levelBadge: 'text-xs -top-3 px-2.5 py-0.5',
    },
  }[size];

  // Imagem central do teste (ícone PNG oficial individual; fallback para emblema da Fase)
  const getEmblemImage = () => {
    const individualIcon = resolveTestIconUrl(testId);
    if (individualIcon) {
      return individualIcon;
    }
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

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex flex-col items-center justify-center transition-all duration-300 select-none group ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Badge do Nível (ex: NÍVEL 01) */}
      {levelNumber !== undefined && (
        <div
          style={{
            borderColor: isCompleted ? `${accentColor}80` : isInProgress ? accentColor : undefined,
            color: isCompleted ? accentColor : undefined,
          }}
          className={`absolute ${sizeStyles.levelBadge} z-20 rounded-full font-black uppercase tracking-widest border shadow-xs whitespace-nowrap transition-colors ${
            isCompleted
              ? 'bg-white dark:bg-slate-900'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
          }`}
        >
          Nível {String(levelNumber).padStart(2, '0')}
        </div>
      )}

      {/* Pulso de energia para missões em andamento */}
      {isInProgress && (
        <div
          style={{ borderColor: accentColor }}
          className="absolute inset-0 rounded-full animate-ping opacity-30 border-2 pointer-events-none scale-110"
        />
      )}

      {/* Contêiner Heráldico do Escudo */}
      <div
        className={`relative ${sizeStyles.wrapper} rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-105 overflow-hidden ${
          isCompleted
            ? 'bg-white dark:bg-slate-900 border-2 shadow-lg dark:shadow-xl'
            : isInProgress || isAvailable
            ? 'bg-white dark:bg-slate-900 border-2 shadow-md dark:shadow-lg'
            : 'bg-slate-200/80 dark:bg-slate-950/90 border border-slate-300 dark:border-slate-800 opacity-65'
        }`}
        style={{
          borderColor:
            isCompleted || isInProgress || isAvailable ? accentColor : undefined,
          boxShadow: isCompleted
            ? `0 0 25px ${accentColor}35, inset 0 0 18px ${accentColor}20`
            : isInProgress
            ? `0 0 20px ${accentColor}40, inset 0 0 15px ${accentColor}25`
            : isAvailable
            ? `0 0 16px ${accentColor}25`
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

        {/* Moldura Metálica Interna */}
        <div className="absolute inset-0 rounded-full border border-slate-200/40 dark:border-white/10 pointer-events-none" />

        {/* Selo de Nível Conquistado (Checkmark Heráldico no canto inferior) */}
        {isCompleted && (
          <div
            style={{ backgroundColor: accentColor }}
            className={`absolute ${sizeStyles.sealSize} rounded-full text-white flex items-center justify-center shadow-lg ring-2 ring-white dark:ring-slate-950 font-black animate-in zoom-in duration-300`}
            title="Nível Conquistado"
          >
            <Check className={`${sizeStyles.sealIcon} stroke-[3.5]`} />
          </div>
        )}

        {/* Indicador de Missão Em Andamento */}
        {isInProgress && (
          <div
            style={{ backgroundColor: accentColor }}
            className={`absolute ${sizeStyles.sealSize} rounded-full text-white flex items-center justify-center shadow-lg ring-2 ring-white dark:ring-slate-950 animate-bounce`}
            title="Missão em Andamento"
          >
            <Zap className={`${sizeStyles.sealIcon} fill-white`} />
          </div>
        )}

        {/* Indicador de Nível Disponível / Pronto para Iniciar */}
        {isAvailable && (
          <div
            style={{ borderColor: `${accentColor}60` }}
            className={`absolute ${sizeStyles.sealSize} rounded-full bg-white dark:bg-slate-800 text-amber-500 flex items-center justify-center shadow-xs ring-2 ring-white dark:ring-slate-950 group-hover:scale-110 transition-transform`}
            title="Liberado para iniciar"
          >
            <Sparkles className={`${sizeStyles.sealIcon} text-amber-500`} />
          </div>
        )}

        {/* Indicador de Nível Bloqueado (Sem cor / Modo visualização) */}
        {isLocked && (
          <div
            className={`absolute ${sizeStyles.sealSize} rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shadow-xs ring-2 ring-white dark:ring-slate-950`}
            title="Bloqueado — clique para conhecer a metodologia ou adquirir"
          >
            <Lock className={`${sizeStyles.sealIcon}`} />
          </div>
        )}
      </div>

      {/* Selo com o Resultado Conquistado (ex: Perfil DI, Colérico, etc.) */}
      {resultBadge && isCompleted && (
        <div
          style={{
            borderColor: `${accentColor}50`,
            backgroundColor: `${accentColor}18`,
            color: accentColor,
          }}
          className={`mt-2 ${sizeStyles.badgePill} rounded-full font-black uppercase tracking-wider border shadow-2xs ${sizeStyles.badgeText} truncate max-w-[130px] text-center z-10`}
        >
          {resultBadge}
        </div>
      )}
    </div>
  );
};
