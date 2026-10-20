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

  // Ícone Heráldico e Geometria SVG para cada um dos 5 Testes
  const renderEmblemArt = () => {
    switch (testId) {
      case 'disc':
        // DISC: Quatro quadrantes harmônicos, bússola comportamental e nós de traços
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.4" />
            <path d="M 50 16 L 50 84 M 16 50 L 84 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
            {/* 4 Quadrantes com nós coloridos sutis */}
            <circle cx="34" cy="34" r="7" fill={state === 'completed' ? '#EF4444' : 'currentColor'} opacity={state === 'completed' ? '0.9' : '0.4'} />
            <text x="34" y="37" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#ffffff">D</text>
            
            <circle cx="66" cy="34" r="7" fill={state === 'completed' ? '#F59E0B' : 'currentColor'} opacity={state === 'completed' ? '0.9' : '0.4'} />
            <text x="66" y="37" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#ffffff">I</text>
            
            <circle cx="34" cy="66" r="7" fill={state === 'completed' ? '#10B981' : 'currentColor'} opacity={state === 'completed' ? '0.9' : '0.4'} />
            <text x="34" y="69" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#ffffff">S</text>
            
            <circle cx="66" cy="66" r="7" fill={state === 'completed' ? '#3B82F6' : 'currentColor'} opacity={state === 'completed' ? '0.9' : '0.4'} />
            <text x="66" y="69" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#ffffff">C</text>
            
            {/* Núcleo Central */}
            <circle cx="50" cy="50" r="5" fill="#ffffff" stroke="currentColor" strokeWidth="2" />
          </g>
        );

      case 'ancoras':
        // Origem & Âncoras: Raízes, bússola de valores centrais e âncora geométrica
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 3" opacity="0.4" />
            <circle cx="50" cy="30" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="50" y1="36" x2="50" y2="72" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <line x1="38" y1="44" x2="62" y2="44" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 32 58 C 32 75, 68 75, 68 58" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M 28 58 L 36 58 M 64 58 L 72 58" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="50" cy="72" r="2.5" fill="currentColor" />
          </g>
        );

      case 'mindset':
        // Mentalidade: Sinapses cognitivas, prisma cerebral e flexibilidade mental
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
            <polygon points="50,22 76,36 76,64 50,78 24,64 24,36" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
            <circle cx="50" cy="50" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="50" y1="22" x2="50" y2="42" stroke="currentColor" strokeWidth="1.5" />
            <line x1="50" y1="58" x2="50" y2="78" stroke="currentColor" strokeWidth="1.5" />
            <line x1="24" y1="36" x2="43" y2="46" stroke="currentColor" strokeWidth="1.5" />
            <line x1="76" y1="36" x2="57" y2="46" stroke="currentColor" strokeWidth="1.5" />
            <line x1="24" y1="64" x2="43" y2="54" stroke="currentColor" strokeWidth="1.5" />
            <line x1="76" y1="64" x2="57" y2="54" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="3.5" fill="currentColor" />
          </g>
        );

      case 'qe':
        // Emocional: Onda ressonante, pulso de inteligência e núcleo de autoconsciência
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" opacity="0.3" />
            <path
              d="M 50 28 C 42 16, 22 24, 22 42 C 22 58, 50 78, 50 78 C 50 78, 78 58, 78 42 C 78 24, 58 16, 50 28 Z"
              fill={state === 'completed' ? 'currentColor' : 'none'}
              fillOpacity={state === 'completed' ? '0.2' : '0'}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Eletrocardiograma / Pulso sutil no centro */}
            <path
              d="M 33 46 L 42 46 L 46 36 L 52 56 L 56 46 L 67 46"
              fill="none"
              stroke={state === 'completed' ? '#ffffff' : 'currentColor'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'temperamento':
      default:
        // Temperamento: Bússola tetra-elemental (Fogo, Ar, Água, Terra)
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
            <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
            {/* Pontas da Estrela Bússola */}
            <polygon points="50,18 55,45 50,42 45,45" fill="currentColor" opacity="0.9" />
            <polygon points="50,82 55,55 50,58 45,55" fill="currentColor" opacity="0.6" />
            <polygon points="82,50 55,55 58,50 55,45" fill="currentColor" opacity="0.8" />
            <polygon points="18,50 45,55 42,50 45,45" fill="currentColor" opacity="0.5" />
            <circle cx="50" cy="50" r="5" fill="#ffffff" stroke="currentColor" strokeWidth="2" />
          </g>
        );
    }
  };

  const isCompleted = state === 'completed';
  const isActive = state === 'active';
  const isAvailable = state === 'available';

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
        className={`relative ${sizeConfig.wrapper} rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-md ${
          isCompleted
            ? 'bg-slate-900 border-2 shadow-lg'
            : isActive
            ? 'bg-slate-900 border-2 shadow-lg shadow-orange-500/10'
            : isAvailable
            ? 'bg-slate-900/90 border border-slate-700/80 hover:border-slate-500'
            : 'bg-slate-950/80 border border-slate-800/80 opacity-70'
        }`}
        style={{
          borderColor: isCompleted
            ? accentColor
            : isActive
            ? accentColor
            : undefined,
          boxShadow: isCompleted
            ? `0 0 20px ${accentColor}25, inset 0 0 15px ${accentColor}15`
            : isActive
            ? `0 0 25px ${accentColor}40, inset 0 0 15px ${accentColor}20`
            : undefined,
        }}
      >
        {/* Anel Externo Giratório / Gradiente Sutil */}
        <div className="absolute inset-1 rounded-full border border-white/10 pointer-events-none" />

        {/* Arte SVG do Emblema */}
        <svg
          viewBox="0 0 100 100"
          className="w-[85%] h-[85%] transition-colors duration-300"
          style={{
            color: isCompleted
              ? accentColor
              : isActive
              ? accentColor
              : isAvailable
              ? '#94A3B8'
              : '#64748B',
          }}
        >
          {renderEmblemArt()}
        </svg>

        {/* Selo de Conclusão ou Status no Canto Inferior */}
        {isCompleted && (
          <div
            style={{ backgroundColor: accentColor }}
            className="absolute -bottom-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full text-white flex items-center justify-center shadow-md ring-2 ring-slate-900"
          >
            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
          </div>
        )}

        {/* Indicador de Fase Ativa / Próxima */}
        {isActive && !isCompleted && (
          <div
            style={{ backgroundColor: accentColor }}
            className="absolute -bottom-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full text-white flex items-center justify-center shadow-md ring-2 ring-slate-900 animate-bounce"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
        )}

        {/* Indicador de Disponível para Jogar */}
        {!isCompleted && !isActive && (
          <div
            style={{ borderColor: `${accentColor}40` }}
            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center shadow-xs ring-2 ring-slate-900 group-hover:scale-110 transition-transform"
            title="Disponível para iniciar"
          >
            <Sparkles className="w-2.5 h-2.5 text-slate-400 group-hover:text-amber-400 transition-colors" />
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
