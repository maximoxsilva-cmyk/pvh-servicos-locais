import { ServiceItem } from '../types';

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: '1',
    title: 'ClimaFrio Refrigeração - Técnico Douglas',
    category: 'Refrigeração',
    description: 'Instalação, limpeza e conserto de ar-condicionado e geladeiras.',
    neighborhood: 'Embratel',
    city: 'Porto Velho',
    whatsapp: '5569999887766',
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1541888946425-d0fbb18f8f3c?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    availableNow: true,
    freeQuote: true,
    ownerName: 'Douglas Silva'
  },
  {
    id: '2',
    title: 'Studio Aline Nails - Manicure & Pedicure',
    category: 'Manicure',
    description: 'Alongamento em fibra de vidro, esmaltação em gel e banho de gel.',
    neighborhood: 'Nova Porto Velho',
    city: 'Porto Velho',
    whatsapp: '5569988776655',
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1632345031435-8777f6c9ae8c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.8,
    availableNow: true,
    freeQuote: true,
    ownerName: 'Aline Souza'
  },
  {
    id: '3',
    title: 'Marcos Eletricista Residencial',
    category: 'Eletricista',
    description: 'Instalação de tomadas, chuveiros, fiação e ventiladores de teto.',
    neighborhood: 'Caladinho',
    city: 'Porto Velho',
    whatsapp: '5569977665544',
    isFeatured: false,
    images: [
      'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.7,
    availableNow: true,
    freeQuote: true,
    ownerName: 'Marcos Vinícius'
  },
  {
    id: '4',
    title: 'Marmitas da Dona Maria',
    category: 'Marmitas',
    description: 'Comida caseira todos os dias com entrega rápida.',
    neighborhood: 'Agenor de Carvalho',
    city: 'Porto Velho',
    whatsapp: '5569966554433',
    isFeatured: false,
    images: [
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    availableNow: true,
    freeQuote: true,
    ownerName: 'Maria Helena'
  },
  {
    id: '5',
    title: 'Carlos Pedreiro & Reformas',
    category: 'Pedreiro',
    description: 'Construção, assentamento de piso, calçadas e reformas em geral.',
    neighborhood: 'Flodoaldo Pinto',
    city: 'Porto Velho',
    whatsapp: '5569955443322',
    isFeatured: false,
    images: [
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.6,
    availableNow: true,
    freeQuote: true,
    ownerName: 'Carlos Eduardo'
  },
  {
    id: '6',
    title: 'Fretes e Mudanças PVH Rápido',
    category: 'Frete',
    description: 'Carreto pequeno e médio para toda Porto Velho e região.',
    neighborhood: 'Centro',
    city: 'Porto Velho',
    whatsapp: '5569944332211',
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80'
    ],
    rating: 4.9,
    availableNow: true,
    freeQuote: true,
    ownerName: 'Roberto Dias'
  }
];
