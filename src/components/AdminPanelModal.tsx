import React, { useState } from 'react';
import { X, Lock, ShieldCheck, Eye, EyeOff, CheckCircle, PauseCircle, PlayCircle, Star, Trash2, Database, RefreshCw, MessageSquare, Calendar, Edit3 } from 'lucide-react';
import { ServiceItem } from '../types';
import { updateServiceStatus, renewPlan, deleteServiceFromDb, getStoredSupabaseConfig, saveSupabaseConfig } from '../services/supabaseClient';
import { EditServiceModal } from './EditServiceModal';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: ServiceItem[];
  onRefresh: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({ isOpen, onClose, services, onRefresh }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  // Edit service modal state
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  // Supabase config inside admin tab
  const currentConfig = getStoredSupabaseConfig();
  const [dbUrl, setDbUrl] = useState(currentConfig?.url || '');
  const [dbKey, setDbKey] = useState(currentConfig?.anonKey || '');
  const [dbSaved, setDbSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'listings' | 'database'>('listings');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'SUA_SENHA_FORTE_AQUI') {
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  const handleToggleStatus = async (item: ServiceItem) => {
    const newStatus = item.status === 'paused' ? 'active' : 'paused';
    await updateServiceStatus(item.id, newStatus);
    onRefresh();
  };

  const handleRenewPlan = async (id: string, makeFeatured: boolean) => {
    await renewPlan(id, makeFeatured);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este anúncio permanentemente?')) {
      await deleteServiceFromDb(id);
      onRefresh();
    }
  };

  const handleSaveDb = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig({ url: dbUrl.trim(), anonKey: dbKey.trim() });
    setDbSaved(true);
    setTimeout(() => {
      setDbSaved(false);
      onRefresh();
    }, 1500);
  };

  const totalClicks = services.reduce((acc, curr) => acc + (curr.whatsappClicks || 0), 0);
  const featuredCount = services.filter(s => s.isFeatured).length;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-hidden border border-gray-100 flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 flex items-center justify-center border border-amber-400/40">
                <ShieldCheck className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="font-bold text-base tracking-wide">Painel Administrativo</h3>
                <p className="text-xs text-blue-200">PVH Serviços Locais • Gestão de Planos & Métricas</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {!isAuthenticated ? (
            <div className="p-8 max-w-md mx-auto w-full text-center my-auto">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                <Lock className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-1">Acesso Restrito</h4>
              <p className="text-xs text-gray-500 mb-6">Digite a senha de administrador para gerenciar cadastros e planos.</p>

              <form onSubmit={handleLogin} className="space-y-4 text-left">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite a senha..."
                    className="w-full px-4 py-3 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {error && (
                  <p className="text-xs text-red-500 font-semibold">Senha incorreta. Tente novamente.</p>
                )}

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold py-3 px-4 rounded-xl shadow-lg transition text-sm flex items-center justify-center gap-2"
                >
                  <span>Entrar no Painel</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Tabs Bar */}
              <div className="flex border-b border-gray-200 bg-gray-50 px-4 pt-2 gap-2">
                <button
                  onClick={() => setActiveTab('listings')}
                  className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                    activeTab === 'listings'
                      ? 'border-blue-600 text-blue-600 bg-white rounded-t-xl'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Gerenciar Anúncios ({services.length})
                </button>
                <button
                  onClick={() => setActiveTab('database')}
                  className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                    activeTab === 'database'
                      ? 'border-blue-600 text-blue-600 bg-white rounded-t-xl'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Conexão Supabase
                </button>
              </div>

              {activeTab === 'database' ? (
                <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
                  <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                    <h4 className="font-bold text-blue-900 text-sm mb-1 flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-blue-600" /> Configuração do Banco Supabase
                    </h4>
                    <p className="text-xs text-blue-700 leading-relaxed">
                      Insira as credenciais do seu projeto Supabase para sincronizar em tempo real todos os cadastros com o banco de dados em nuvem.
                    </p>
                  </div>

                  <form onSubmit={handleSaveDb} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Supabase Project URL</label>
                      <input
                        type="text"
                        value={dbUrl}
                        onChange={(e) => setDbUrl(e.target.value)}
                        placeholder="https://xyz.supabase.co"
                        className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Supabase Anon Key</label>
                      <input
                        type="password"
                        value={dbKey}
                        onChange={(e) => setDbKey(e.target.value)}
                        placeholder="eyJhbGciOi..."
                        className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 font-mono"
                      />
                    </div>

                    {dbSaved && (
                      <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-semibold flex items-center justify-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Configuração salva com sucesso!
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-xs transition shadow"
                    >
                      Salvar e Conectar Supabase
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Stats Summary */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-blue-50 p-3 rounded-2xl border border-blue-100 text-center">
                      <p className="text-2xl font-black text-blue-600">{services.length}</p>
                      <p className="text-[11px] font-semibold text-blue-900 mt-0.5">Total Anúncios</p>
                    </div>
                    <div className="bg-amber-50 p-3 rounded-2xl border border-amber-100 text-center">
                      <p className="text-2xl font-black text-amber-600">{featuredCount}</p>
                      <p className="text-[11px] font-semibold text-amber-900 mt-0.5">Destaques Pagos</p>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 text-center">
                      <p className="text-2xl font-black text-emerald-600">{totalClicks}</p>
                      <p className="text-[11px] font-semibold text-emerald-900 mt-0.5">Cliques WhatsApp</p>
                    </div>
                  </div>

                  {/* Listings Table / Cards */}
                  <div className="space-y-3">
                    {services.map((item) => {
                      const isPaused = item.status === 'paused';
                      return (
                        <div
                          key={item.id}
                          className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                            isPaused ? 'bg-gray-100 opacity-70 border-gray-200' : 'bg-white border-gray-200 shadow-sm'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={item.images?.[0] || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=200&q=80'}
                              alt=""
                              className="w-14 h-14 rounded-xl object-cover shrink-0 border"
                            />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <h4 className="font-bold text-sm text-gray-900">{item.title}</h4>
                                {item.isFeatured ? (
                                  <span className="bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-0.5">
                                    <Star className="w-3 h-3 fill-slate-900" /> DESTAQUE R$ 9,90 / 30 dias
                                  </span>
                                ) : (
                                  <span className="bg-gray-200 text-gray-700 text-[10px] font-medium px-2 py-0.5 rounded">
                                    Plano Gratuito
                                  </span>
                                )}
                                {isPaused && (
                                  <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded">
                                    Pausado
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-gray-500 mb-1">
                                Bairro: {item.neighborhood} • WhatsApp: {item.whatsapp}
                              </p>

                              {item.isFeatured && item.planExpiresAt && (
                                <p className="text-[11px] text-amber-800 font-semibold flex items-center gap-1 mb-1">
                                  <Calendar className="w-3 h-3" /> Válido até: {new Date(item.planExpiresAt).toLocaleDateString('pt-BR')}
                                </p>
                              )}

                              <div className="flex items-center gap-3 text-xs">
                                <span className="flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                                  <MessageSquare className="w-3.5 h-3.5" /> {item.whatsappClicks || 0} cliques no WhatsApp
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Admin Action Buttons */}
                          <div className="flex items-center gap-2 flex-wrap sm:shrink-0 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                            {item.isFeatured ? (
                              <button
                                onClick={() => handleRenewPlan(item.id, false)}
                                title="Remover destaque e converter em gratuito"
                                className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-xl text-xs font-semibold transition"
                              >
                                Remover Destaque
                              </button>
                            ) : (
                              <button
                                onClick={() => handleRenewPlan(item.id, true)}
                                title="Ativar / Renovar plano de 30 dias (R$ 9,90)"
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 shadow-sm"
                              >
                                <RefreshCw className="w-3 h-3" /> Ativar Plano R$ 9,90 (30 dias)
                              </button>
                            )}

                            {/* Edit Button */}
                            <button
                              onClick={() => setEditingService(item)}
                              title="Editar Anúncio"
                              className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-xl text-xs font-semibold transition flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Editar
                            </button>

                            <button
                              onClick={() => handleToggleStatus(item)}
                              title={isPaused ? 'Ativar Anúncio' : 'Pausar Anúncio'}
                              className={`p-2 rounded-xl text-xs font-semibold transition flex items-center gap-1 ${
                                isPaused
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                              }`}
                            >
                              {isPaused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
                              <span>{isPaused ? 'Ativar' : 'Pausar'}</span>
                            </button>

                            <button
                              onClick={() => handleDelete(item.id)}
                              title="Excluir Anúncio"
                              className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Service Modal */}
      <EditServiceModal
        service={editingService}
        isOpen={Boolean(editingService)}
        onClose={() => setEditingService(null)}
        onSaved={onRefresh}
      />
    </>
  );
};
