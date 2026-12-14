import React from 'react';
import { ServiceItem } from '../types';
import { ServiceCard } from './ServiceCard';
import { Star } from 'lucide-react';

interface FeaturedSectionProps {
  items: ServiceItem[];
  onSelect: (item: ServiceItem) => void;
}

export const FeaturedSection: React.FC<FeaturedSectionProps> = ({ items, onSelect }) => {
  if (items.length === 0) return null;

  return (
    <section className="py-4 px-4 max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide flex items-center gap-1.5">
          <span className="text-amber-500">⭐</span> DESTAQUES EM PORTO VELHO
        </h2>
        <span className="text-xs text-gray-500 font-medium">
          {items.length} {items.length === 1 ? 'profissional' : 'profissionais'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item) => (
          <ServiceCard key={item.id} item={item} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
};
