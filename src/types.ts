export interface ServiceItem {
  id: string;
  title: string;
  category: 'Refrigeração' | 'Manicure' | 'Eletricista' | 'Marmitas' | 'Pedreiro' | 'Frete' | 'Limpeza' | 'Jardinagem' | 'Outros';
  description: string;
  neighborhood: string;
  city: string;
  whatsapp: string;
  isFeatured: boolean;
  images: string[];
  rating?: number;
  availableNow?: boolean;
  freeQuote?: boolean;
  ownerName?: string;
  createdAt?: string;
  whatsappClicks?: number;
  planExpiresAt?: string;
  status?: 'active' | 'paused';
}

export type CategoryFilter = 'Todos' | 'Refrigeração' | 'Manicure' | 'Eletricista' | 'Marmitas' | 'Pedreiro' | 'Frete' | 'Limpeza' | 'Jardinagem' | 'Outros';
