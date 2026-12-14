import React, { useState } from 'react';
import { ServiceItem } from '../types';
import { X, Star, MapPin, MessageCircle, ShieldCheck, Phone, User, Tag } from 'lucide-react';
import { incrementWhatsAppClicks } from '../services/supabaseClient';

interface DetailModalProps {
  item: ServiceItem | null;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({ item, onClose }) => {
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);

  if (!item) return null;

  const images = item.images && item.images.length > 0 ? item.images : ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'];

  const handleWhatsAppClick = async () => {
    await incrementWhatsAppClicks(item.id);
    const phone = item.whatsapp.replace(/\D/g, '');
    const message = encodeURIComponent(`Olá! Vi seu anúncio "${item.title}" no PVH Serviços Locais e gostaria de mais informações.`);
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto border border-gray-100 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-3.5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase bg-amber-400 text-slate-900 font-bold px-2 py-0.5 rounded">
              {item.category}
            </span>
            <h3 className="font-bold text-sm truncate max-w-[240px]">{item.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Gallery */}
        <div className="relative h-32 sm:h-44 bg-gray-100">
          <img
            src={images[selectedImgIdx]}
            alt={item.title}
            className="w-full h-full object-cover"
          />
          {item.isFeatured && (
            <span className="absolute top-2.5 left-2.5 bg-amber-500 text-slate-900 text-[11px] font-bold px-2.5 py-0.5 rounded-md shadow flex items-center gap-1">
              <Star className="w-3 h-3 fill-slate-900" /> DESTAQUE EM PORTO VELHO
            </span>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5 px-3 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImgIdx(idx)}
                  className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition ${
                    idx === selectedImgIdx ? 'border-amber-400 scale-105' : 'border-white/60 opacity-70'
                  }`}
                >
                  <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Content */}
        <div className="p-4 space-y-3">
          <div>
            <h2 className="text-base font-bold text-gray-900 mb-0.5">{item.title}</h2>
            <p className="text-gray-600 text-xs leading-relaxed">{item.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 py-2.5 border-y border-gray-100 text-xs">
            <div className="flex items-center gap-1.5 text-gray-700">
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span className="truncate"><strong>Bairro:</strong> {item.neighborhood}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-700">
              <Tag className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span className="truncate"><strong>Cidade:</strong> {item.city || 'Porto Velho'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-700">
              <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate"><strong>Profissional:</strong> {item.ownerName || 'Verificado'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-700">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="truncate"><strong>Avaliação:</strong> ⭐ {item.rating || 4.9}</span>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-emerald-800 text-xs flex items-center justify-between">
            <div>
              <p className="font-bold mb-0.5">Atendimento Direto via WhatsApp</p>
              <p className="text-emerald-700 text-[11px]">Orçamento grátis e resposta rápida em Porto Velho.</p>
            </div>
            <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Phone className="w-3.5 h-3.5" />
            </div>
          </div>

          <button
            onClick={handleWhatsAppClick}
            className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white font-semibold py-2.5 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Chamar no WhatsApp Agora</span>
          </button>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[11px] leading-snug text-slate-600 text-center mt-2.5">
            Aviso: O PVH Serviços Locais é apenas uma vitrine de divulgação. Orçamento, pagamento e execução são tratados diretamente com o profissional, sem responsabilidade da plataforma.
          </div>
        </div>
      </div>
    </div>
  );
};
