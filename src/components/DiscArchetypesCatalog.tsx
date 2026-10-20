import React, { useState } from 'react';
import { Sparkles, Search } from 'lucide-react';
import { PROFILES_CATALOG } from '../data/discProfilesData';
import { DISCDimension } from '../types/disc';
import { DiscProfileDetailsCard } from './DiscProfileDetailsCard';

interface DiscArchetypesCatalogProps {
  initialProfileCode?: string;
  title?: string;
  subtitle?: string;
}

export const DiscArchetypesCatalog: React.FC<DiscArchetypesCatalogProps> = ({
  initialProfileCode = 'CD',
  title = 'Catálogo de Arquétipos & Perfis Combinados',
  subtitle = 'Explore detalhadamente como cada uma das 16 combinações de traços DISC se manifesta.',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDimensionFilter, setSelectedDimensionFilter] = useState<DISCDimension | 'ALL'>('ALL');
  const [selectedProfileCode, setSelectedProfileCode] = useState<string>(initialProfileCode);

  const profileKeys = Object.keys(PROFILES_CATALOG);

  // Filtragem dinâmica por termo de busca ou dimensão (D, I, S, C)
  const filteredProfiles = profileKeys.filter((code) => {
    const prof = PROFILES_CATALOG[code];
    const matchesSearch =
      prof.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.primaryTrait.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDim =
      selectedDimensionFilter === 'ALL' ||
      prof.code.startsWith(selectedDimensionFilter) ||
      prof.code.includes(selectedDimensionFilter);

    return matchesSearch && matchesDim;
  });

  const activeProfile = PROFILES_CATALOG[selectedProfileCode] || PROFILES_CATALOG[initialProfileCode] || PROFILES_CATALOG['CD'];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-md font-sans">
      {/* Top Header com Título, Busca e Filtros */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        {/* Barra de Busca & Botões de Filtro */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar arquétipo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-1">
            {(['ALL', 'D', 'I', 'S', 'C'] as const).map((dim) => (
              <button
                key={dim}
                onClick={() => setSelectedDimensionFilter(dim)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedDimensionFilter === dim
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {dim === 'ALL' ? 'Todos' : dim}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grade de 16 botões de seleção de perfis */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-6">
        {filteredProfiles.map((code) => {
          const p = PROFILES_CATALOG[code];
          const isSelected = activeProfile.code === code;

          return (
            <button
              key={code}
              onClick={() => setSelectedProfileCode(code)}
              className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/70 ring-2 ring-blue-500 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/80'
              }`}
            >
              <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                {p.code}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate w-full">
                {p.title.split('/')[0].trim()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Card de Detalhes do Perfil Selecionado */}
      {activeProfile && (
        <DiscProfileDetailsCard profile={activeProfile} />
      )}
    </div>
  );
};

export default DiscArchetypesCatalog;
