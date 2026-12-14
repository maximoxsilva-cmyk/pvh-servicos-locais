import { createClient } from '@supabase/supabase-js';
import { ServiceItem } from '../types';
import { INITIAL_SERVICES } from '../data/mockServices';

const STORAGE_KEY = 'pvh_servicos_locais_data';

interface SupabaseConfig {
  url: string;
  anonKey: string;
}

// Default hardcoded Supabase credentials as requested
export const getStoredSupabaseConfig = (): SupabaseConfig => {
  return {
    url: 'https://xylgvuglexypzjauzqud.supabase.co',
    anonKey: 'sb_publishable_XsnzDLIBnAXwJE5wYGPENA_USnCJk5k'
  };
};

export const saveSupabaseConfig = (config: SupabaseConfig) => {
  // Kept for compatibility if admin tab saves it
  try {
    localStorage.setItem('pvh_supabase_config', JSON.stringify(config));
  } catch (e) {}
};

export const getSupabaseClient = () => {
  const config = getStoredSupabaseConfig();
  if (config && config.url && config.anonKey) {
    try {
      return createClient(config.url, config.anonKey);
    } catch (e) {
      console.error('Failed to initialize Supabase client', e);
    }
  }
  return null;
};

// Local storage fallback helper
export const getLocalServices = (): ServiceItem[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return parsed.map((item: any) => {
        let isFeatured = Boolean(item.isFeatured);
        if (isFeatured && item.planExpiresAt && new Date(item.planExpiresAt) < new Date()) {
          isFeatured = false;
        }
        return {
          ...item,
          whatsappClicks: item.whatsappClicks || 0,
          status: item.status || 'active',
          isFeatured
        };
      });
    }
  } catch (e) {
    console.error('Error reading local services', e);
  }
  // Initialize with mock data
  const initialized = INITIAL_SERVICES.map(item => ({
    ...item,
    whatsappClicks: Math.floor(Math.random() * 25) + 5,
    status: 'active' as const,
    planExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialized));
  return initialized;
};

export const saveLocalServices = (services: ServiceItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
};

export const uploadImageToStorage = async (file: File): Promise<string> => {
  const supabase = getSupabaseClient();
  const fileExt = file.name.split('.').pop() || 'jpg';
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
  const filePath = `${fileName}`;

  if (supabase) {
    try {
      const { data, error } = await supabase.storage.from('service-images').upload(filePath, file);
      if (!error && data) {
        const { data: publicUrlData } = supabase.storage.from('service-images').getPublicUrl(filePath);
        if (publicUrlData?.publicUrl) {
          return publicUrlData.publicUrl;
        }
      }
    } catch (e) {
      console.warn('Supabase storage upload failed, falling back to base64', e);
    }
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string || '');
    reader.readAsDataURL(file);
  });
};

export const fetchAllServices = async (): Promise<ServiceItem[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('services').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map((item: any) => {
          let isFeatured = Boolean(item.is_featured);
          if (isFeatured && item.plan_expires_at && new Date(item.plan_expires_at) < new Date()) {
            isFeatured = false;
          }
          return {
            id: item.id.toString(),
            title: item.title,
            category: item.category,
            description: item.description,
            neighborhood: item.neighborhood,
            city: item.city || 'Porto Velho',
            whatsapp: item.whatsapp,
            isFeatured,
            images: Array.isArray(item.images) ? item.images : [item.image_url || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'],
            rating: item.rating || 5.0,
            availableNow: item.available_now !== false,
            freeQuote: item.free_quote !== false,
            ownerName: item.owner_name,
            whatsappClicks: item.whatsapp_clicks || 0,
            status: item.status || 'active',
            planExpiresAt: item.plan_expires_at
          };
        });
      }
    } catch (e) {
      console.warn('Supabase fetch failed, falling back to local storage', e);
    }
  }
  return getLocalServices();
};

export const addServiceToDb = async (newItem: Omit<ServiceItem, 'id'>): Promise<ServiceItem> => {
  const id = Date.now().toString();
  const planExpiresAt = newItem.isFeatured ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : undefined;
  
  const createdService: ServiceItem = {
    ...newItem,
    id,
    createdAt: new Date().toISOString(),
    whatsappClicks: 0,
    status: 'active',
    planExpiresAt
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('services').insert([{
        title: createdService.title,
        category: createdService.category,
        description: createdService.description,
        neighborhood: createdService.neighborhood,
        city: createdService.city,
        whatsapp: createdService.whatsapp,
        is_featured: createdService.isFeatured,
        images: createdService.images,
        image_url: createdService.images[0],
        rating: createdService.rating || 5.0,
        available_now: createdService.availableNow,
        free_quote: createdService.freeQuote,
        owner_name: createdService.ownerName,
        whatsapp_clicks: 0,
        status: 'active',
        plan_expires_at: createdService.planExpiresAt
      }]);
    } catch (e) {
      console.error('Supabase insert exception:', e);
    }
  }

  const current = getLocalServices();
  const updated = [createdService, ...current];
  saveLocalServices(updated);

  return createdService;
};

export const updateServiceInDb = async (updatedItem: ServiceItem): Promise<void> => {
  const current = getLocalServices();
  const updated = current.map(item => item.id === updatedItem.id ? updatedItem : item);
  saveLocalServices(updated);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('services').update({
        title: updatedItem.title,
        category: updatedItem.category,
        description: updatedItem.description,
        neighborhood: updatedItem.neighborhood,
        city: updatedItem.city,
        whatsapp: updatedItem.whatsapp,
        images: updatedItem.images,
        image_url: updatedItem.images[0],
        owner_name: updatedItem.ownerName
      }).eq('id', updatedItem.id);
    } catch (e) {
      console.error('Supabase update service error', e);
    }
  }
};

export const incrementWhatsAppClicks = async (id: string) => {
  const current = getLocalServices();
  const updated = current.map(item => {
    if (item.id === id) {
      return { ...item, whatsappClicks: (item.whatsappClicks || 0) + 1 };
    }
    return item;
  });
  saveLocalServices(updated);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const target = updated.find(i => i.id === id);
      if (target) {
        await supabase.from('services').update({ whatsapp_clicks: target.whatsappClicks }).eq('id', id);
      }
    } catch (e) {
      console.error('Supabase click update error', e);
    }
  }
};

export const updateServiceStatus = async (id: string, status: 'active' | 'paused') => {
  const current = getLocalServices();
  const updated = current.map(item => {
    if (item.id === id) {
      return { ...item, status };
    }
    return item;
  });
  saveLocalServices(updated);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('services').update({ status }).eq('id', id);
    } catch (e) {
      console.error('Supabase status update error', e);
    }
  }
};

export const renewPlan = async (id: string, isFeatured: boolean) => {
  const planExpiresAt = isFeatured ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : undefined;
  const current = getLocalServices();
  const updated = current.map(item => {
    if (item.id === id) {
      return { ...item, isFeatured, planExpiresAt, status: 'active' as const };
    }
    return item;
  });
  saveLocalServices(updated);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('services').update({ 
        is_featured: isFeatured, 
        plan_expires_at: planExpiresAt,
        status: 'active'
      }).eq('id', id);
    } catch (e) {
      console.error('Supabase renew plan error', e);
    }
  }
};

export const deleteServiceFromDb = async (id: string) => {
  const current = getLocalServices();
  const updated = current.filter(item => item.id !== id);
  saveLocalServices(updated);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('services').delete().eq('id', id);
    } catch (e) {
      console.error('Supabase delete error', e);
    }
  }
};
