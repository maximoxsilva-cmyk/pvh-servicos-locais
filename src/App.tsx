import React, { useState, useEffect } from 'react';
import { ServiceItem, CategoryFilter } from './types';
import { fetchAllServices, addServiceToDb } from './services/supabaseClient';
import { Header } from './components/Header';
import { FeaturedSection } from './components/FeaturedSection';
import { OtherServicesSection } from './components/OtherServicesSection';
import { RegisterModal } from './components/RegisterModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { DetailModal } from './components/DetailModal';
import { Sparkles, Smartphone, Monitor, Shield } from 'lucide-react';

export default function App() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Todos');
  
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ServiceItem | null>(null);
  const [isPhoneFrame, setIsPhoneFrame] = useState(true);

  const loadServices = async () => {
    setLoading(true);
    const data = await fetchAllServices();
    setServices(data);
    setLoading(false);
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleAddService = async (newItem: Omit<ServiceItem, 'id'>) => {
    await addServiceToDb(newItem);
    await loadServices();
  };

  // Filter services (exclude paused listings from public view)
  const activeServices = services.filter((item) => item.status !== 'paused');

  const filteredServices = activeServices.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.neighborhood.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const featuredItems = filteredServices.filter((item) => item.isFeatured);
  const otherItems = filteredServices.filter((item) => !item.isFeatured);

  return (
    <div className="min-h-screen bg-slate-900 text-gray-900 flex flex-col items-center justify-start py-0 sm:py-6 selection:bg-amber-400 selection:text-slate-900">
      {/* Top View Toggle Bar */}
      <aside aria-label="Controle de visualização" className="w-full max-w-xl px-4 py-2 flex items-center justify-between text-xs text-slate-400 hidden sm:flex">
        <div className="flex items-center gap-1.5 font-medium text-slate-300">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>PVH Serviços Locais • Porto Velho</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAdminOpen(true)}
            className="text-slate-300 hover:text-amber-300 transition flex items-center gap-1 font-semibold"
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Painel Admin</span>
          </button>
          <button
            onClick={() => setIsPhoneFrame(!isPhoneFrame)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition flex items-center gap-1 border border-slate-700"
          >
            {isPhoneFrame ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
            <span>{isPhoneFrame ? 'Modo Tela Cheia' : 'Modo Smartphone'}</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div
        className={`w-full bg-slate-50 shadow-2xl transition-all duration-300 flex flex-col relative overflow-hidden ${
          isPhoneFrame
            ? 'max-w-[430px] sm:rounded-[40px] sm:border-[10px] sm:border-slate-800 sm:ring-1 sm:ring-white/10 min-h-[880px]'
            : 'max-w-3xl sm:rounded-2xl'
        }`}
      >
        {/* Smartphone Dynamic Island / Notch Simulation on Desktop Frame */}
        {isPhoneFrame && (
          <aside aria-label="Status do dispositivo" className="hidden sm:block absolute top-0 inset-x-0 h-6 bg-slate-800 z-40 rounded-b-2xl w-36 mx-auto">
            <div className="absolute top-2 right-4 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            </div>
          </aside>
        )}

        {/* Header Component (Supabase button hidden from public) */}
        <Header
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onOpenRegister={() => setIsRegisterOpen(true)}
        />

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto pb-28">
          {loading ? (
            <div className="py-20 text-center text-gray-500 text-sm">
              Carregando serviços em Porto Velho...
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="py-20 text-center px-4">
              <div className="w-12 h-12 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-gray-800 text-base mb-1">Nenhum serviço encontrado</h3>
              <p className="text-xs text-gray-500 mb-4">Tente buscar por outro termo ou cadastre seu serviço agora mesmo!</p>
              <button
                onClick={() => setIsRegisterOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow transition"
              >
                Cadastrar Meu Serviço GRÁTIS
              </button>
            </div>
          ) : (
            <>
              {/* Seção 1 (Destacados) */}
              <FeaturedSection items={featuredItems} onSelect={setSelectedItem} />

              {/* Seção 2 (Outros Profissionais / Gratuito) */}
              <OtherServicesSection items={otherItems} onSelect={setSelectedItem} />
            </>
          )}
        </main>

        {/* Rodapé Fixo (Sticky) */}
        <footer className="absolute bottom-0 inset-x-0 bg-gradient-to-r from-blue-800 via-indigo-900 to-blue-900 text-white p-3.5 shadow-xl border-t border-blue-700/40 z-30 flex items-center justify-between gap-3">
          <div className="text-left">
            <p className="text-[11px] text-blue-200 leading-tight font-medium">
              Trabalha por conta própria?
            </p>
            <p className="text-xs font-bold text-white tracking-tight">
              Cadastre seu serviço GRÁTIS!
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsAdminOpen(true)}
              title="Painel Admin"
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-amber-300 transition"
            >
              <Shield className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsRegisterOpen(true)}
              className="bg-amber-400 hover:bg-amber-500 active:scale-[0.98] text-slate-900 font-extrabold text-xs px-3.5 py-2.5 rounded-xl shadow-lg transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 fill-slate-900" />
              <span>Cadastrar Meu Serviço</span>
            </button>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onAddService={handleAddService}
      />

      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        services={services}
        onRefresh={loadServices}
      />

      <DetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
