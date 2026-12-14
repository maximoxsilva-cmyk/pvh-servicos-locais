import React from 'react';
import { Search, MapPin, Sparkles, X } from 'lucide-react';
import { CategoryFilter } from '../types';

interface HeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCategory: CategoryFilter;
  setSelectedCategory: (cat: CategoryFilter) => void;
  onOpenRegister: () => void;
}

const CATEGORIES: CategoryFilter[] = [
  'Todos',
  'Refrigeração',
  'Manicure',
  'Eletricista',
  'Marmitas',
  'Pedreiro',
  'Frete',
  'Limpeza',
  'Jardinagem'
];

export const Header: React.FC<HeaderProps> = ({
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  onOpenRegister
}) => {
  return (
    <header className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white shadow-md sticky top-0 z-30">
      {/* Top Bar */}
      <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
            <MapPin className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-tight flex items-center gap-1.5">
              PVH SERVIÇOS LOCAIS
            </h1>
            <p className="text-xs text-blue-200 flex items-center gap-1">
              Porto Velho - RO
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenRegister}
            className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-md transition flex items-center gap-1.5 border border-emerald-400/40"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>Cadastrar</span>
          </button>
        </div>
      </div>

      {/* Subtitle & Search */}
      <div className="max-w-xl mx-auto px-4 pb-4">
        <p className="text-xs text-blue-100 mb-3 font-normal opacity-90">
          Encontre profissionais e serviços perto de você direto pelo WhatsApp
        </p>

        {/* Search Bar */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4 text-gray-400" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="O que você precisa? Ex: ar-condicionado, manicure..."
            className="w-full pl-10 pr-10 py-2.5 bg-white text-gray-900 rounded-xl text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder:text-gray-400"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Tags Scrollable */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg font-medium transition shadow-sm ${
                  isSelected
                    ? 'bg-amber-400 text-slate-900 font-semibold shadow-amber-400/20'
                    : 'bg-white/15 text-white hover:bg-white/25 border border-white/10'
                }`}
              >
                {cat === 'Todos' ? 'Ver todos' : cat}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
