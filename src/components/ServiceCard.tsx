import React, { useState } from 'react';
import { ServiceItem } from '../types';
import { Star, MapPin, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { incrementWhatsAppClicks } from '../services/supabaseClient';

interface ServiceCardProps {
  item: ServiceItem;
  onSelect: (item: ServiceItem) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ item, onSelect }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = item.images && item.images.length > 0 ? item.images : ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'];

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleWhatsAppClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await incrementWhatsAppClicks(item.id);
    const phone = item.whatsapp.replace(/\D/g, '');
    const message = encodeURIComponent(`Olá! Vi seu anúncio "${item.title}" no PVH Serviços Locais e gostaria de mais informações.`);
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  return (
    <div
      onClick={() => onSelect(item)}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Image Container with Carousel */}
        <div className="relative h-48 sm:h-52 bg-gray-100 overflow-hidden group">
          <img
            src={images[currentImageIndex]}
            alt={item.title}
            className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80';
            }}
          />

          {/* Badge top-left: ★ DESTAQUE or Plano Gratuito */}
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {item.isFeatured ? (
              <span className="inline-flex items-center gap-1 bg-amber-500 text-slate-900 text-[11px] font-bold px-2.5 py-1 rounded-md shadow-md uppercase tracking-wider">
                <Star className="w-3 h-3 fill-slate-900 text-slate-900" /> DESTAQUE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-slate-800/80 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow">
                Plano Gratuito
              </span>
            )}
          </div>

          {/* Badge top-right: photo count for free cards */}
          <div className="absolute top-3 right-3 z-10">
            {!item.isFeatured && (
              <span className="bg-slate-900/70 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded shadow">
                {images.length} {images.length === 1 ? 'foto' : 'fotos'}
              </span>
            )}
          </div>

          {/* Carousel Controls if multiple images */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center opacity-80 hover:opacity-100 transition"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center opacity-80 hover:opacity-100 transition"
                aria-label="Próxima foto"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Dots Indicator */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/30 px-2 py-1 rounded-full backdrop-blur-sm">
                {images.map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      idx === currentImageIndex ? 'bg-white w-3' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Card Body */}
        <div className="p-4">
          <h3 className="font-bold text-gray-900 text-base leading-snug mb-1 line-clamp-1">
            {item.title}
          </h3>
          <p className="text-gray-600 text-xs line-clamp-2 mb-3 leading-relaxed">
            {item.description}
          </p>

          <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
            <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span className="truncate">Bairro: {item.neighborhood} • {item.city || 'Porto Velho'}</span>
          </div>

          {item.isFeatured && (
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium bg-emerald-50 px-2.5 py-1 rounded-lg mb-3 border border-emerald-100">
              <span className="flex items-center gap-1 font-bold text-amber-600">
                ⭐ {item.rating || 4.9}
              </span>
              <span>•</span>
              <span className="text-emerald-700 font-medium">Disponível agora</span>
              <span>•</span>
              <span className="text-emerald-700 font-medium">Orçamento grátis</span>
            </div>
          )}
        </div>
      </div>

      {/* WhatsApp Button */}
      <div className="p-4 pt-0">
        <button
          onClick={handleWhatsAppClick}
          className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white font-semibold py-2.5 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          <span>Chamar no WhatsApp</span>
        </button>
      </div>
    </div>
  );
};
