import React, { useState, useEffect } from 'react';
import { ServiceItem, CategoryFilter } from './types';
import { fetchAllServices, addServiceToDb } from './services/supabaseClient';
import { Header } from './components/Header';
import { FeaturedSection } from './components/FeaturedSection';
import { OtherServicesSection } from './components/OtherServicesSection';
import { RegisterModal } from './components/RegisterModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { DetailModal } from './components/DetailModal';
import { Sparkles, Shield } from 'lucide-react';

export default function App() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Todos');
  
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminAllowed, setIsAdminAllowed] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ServiceItem | null>(null);

  const loadServices = async () => {
    setLoading(true);
    const data = await fetchAllServices();
    setServices(data);
    setLoading(false);
  };

  useEffect(() => {
    loadServices();
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1') {
      setIsAdminAllowed(true);
    }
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
    <div className="min-h-screen bg-slate-50 text-gray-900 flex flex-col items-center justify-start w-full relative selection:bg-amber-400 selection:text-slate-900">
      {/* Full-Screen Main Container */}
      <div className="w-full max-w-2xl bg-white shadow-xl min-h-screen flex flex-col relative overflow-hidden">
        {/* Header Component */}
        <Header
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onOpenRegister={() => setIsRegisterOpen(true)}
        />

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto pb-32">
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

              {/* Disclaimer Notice */}
              <div className="px-6 py-8 max-w-xl mx-auto">
                <p className="text-xs text-gray-500 text-center leading-relaxed">
                  Aviso: O PVH Serviços Locais é apenas uma vitrine de divulgação. Negociação, orçamento, pagamento e execução são tratados diretamente com o profissional, sem responsabilidade da plataforma.
                </p>
              </div>
            </>
          )}
        </main>

        {/* Rodapé Fixo (Sticky) */}
        <footer className="absolute bottom-0 inset-x-0 bg-gradient-to-r from-blue-800 via-indigo-900 to-blue-900 text-white p-3.5 shadow-xl border-t border-blue-700/40 z-30 flex items-center justify-between gap-3 max-w-2xl mx-auto">
          <div className="text-left">
            <p className="text-[11px] text-blue-200 leading-tight font-medium">
              Trabalha por conta própria?
            </p>
            <p className="text-xs font-bold text-white tracking-tight">
              Cadastre seu serviço GRÁTIS!
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isAdminAllowed && (
              <button
                onClick={() => setIsAdminOpen(true)}
                title="Painel Admin"
                className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-amber-300 transition"
              >
                <Shield className="w-4 h-4" />
              </button>
            )}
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
