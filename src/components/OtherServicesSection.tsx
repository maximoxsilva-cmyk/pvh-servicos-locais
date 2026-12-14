import React from 'react';
import { ServiceItem } from '../types';
import { ServiceCard } from './ServiceCard';

interface OtherServicesSectionProps {
  items: ServiceItem[];
  onSelect: (item: ServiceItem) => void;
}

export const OtherServicesSection: React.FC<OtherServicesSectionProps> = ({ items, onSelect }) => {
  if (items.length === 0) return null;

  return (
    <section className="py-4 px-4 max-w-xl mx-auto pb-20">
      <div className="mb-3">
        <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide">
          OUTROS PROFISSIONAIS (GRATUITO)
        </h2>
        <p className="text-xs text-gray-500">Mais serviços perto de você</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item) => (
          <ServiceCard key={item.id} item={item} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
};
