import React, { useState } from 'react';
import { X, Database, Check, ShieldCheck } from 'lucide-react';
import { getStoredSupabaseConfig, saveSupabaseConfig } from '../services/supabaseClient';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ isOpen, onClose, onConfigSaved }) => {
  const currentConfig = getStoredSupabaseConfig();
  const [url, setUrl] = useState(currentConfig?.url || '');
  const [anonKey, setAnonKey] = useState(currentConfig?.anonKey || '');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig({ url: url.trim(), anonKey: anonKey.trim() });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onConfigSaved();
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 to-blue-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center border border-white/20">
              <Database className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">Configurar Supabase</h3>
              <p className="text-[11px] text-blue-200">Conecte seu banco de dados PostgreSQL</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 space-y-4">
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-xs text-blue-800 leading-relaxed">
            <p className="font-semibold mb-1 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> Integração Nativa Supabase
            </p>
            Insira sua Project URL e Anon / Public Key do Supabase para persistir os anúncios na nuvem. Se deixar em branco, o app usará armazenamento local automático.
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Supabase Project URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xxxxxx.supabase.co"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Supabase Anon Key</label>
            <input
              type="password"
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOi..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none font-mono text-xs"
            />
          </div>

          {saved && (
            <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl flex items-center justify-center gap-1 font-semibold">
              <Check className="w-4 h-4" /> Configuração salva com sucesso!
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 px-4 rounded-xl text-xs transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs shadow transition flex items-center justify-center gap-1.5"
            >
              Salvar Conexão
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
