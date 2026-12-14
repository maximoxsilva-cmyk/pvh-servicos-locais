import React, { useState, useEffect } from 'react';
import { X, Save, Upload, Trash2, Sparkles } from 'lucide-react';
import { ServiceItem } from '../types';
import { uploadImageToStorage, updateServiceInDb } from '../services/supabaseClient';

interface EditServiceModalProps {
  service: ServiceItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORIES = [
  'Refrigeração',
  'Manicure',
  'Eletricista',
  'Marmitas',
  'Pedreiro',
  'Frete',
  'Limpeza',
  'Jardinagem',
  'Outros'
];

export const EditServiceModal: React.FC<EditServiceModalProps> = ({ service, isOpen, onClose, onSaved }) => {
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Refrigeração');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (service) {
      setTitle(service.title || '');
      setDescription(service.description || '');
      setNeighborhood(service.neighborhood || '');
      setWhatsapp(service.whatsapp || '');
      setOwnerName(service.ownerName || '');
      setImages(service.images || []);

      if (CATEGORIES.includes(service.category)) {
        setSelectedCategory(service.category);
        setCustomCategory('');
      } else {
        setSelectedCategory('Outros');
        setCustomCategory(service.category);
      }
    }
  }, [service]);

  if (!isOpen || !service) return null;

  const handleRemoveImage = (indexToRemove: number) => {
    setImages(images.filter((_, idx) => idx !== indexToRemove));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const remainingSlots = 4 - images.length;
      
      if (filesArray.length > remainingSlots) {
        alert(`Você pode ter no máximo 4 fotos. Restam ${remainingSlots} vagas.`);
        return;
      }

      setUploading(true);
      try {
        const newUrls: string[] = [];
        for (const file of filesArray) {
          const url = await uploadImageToStorage(file);
          if (url) newUrls.push(url);
        }
        setImages([...images, ...newUrls]);
      } catch (err) {
        console.error(err);
        alert('Erro ao enviar fotos.');
      }
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = selectedCategory === 'Outros' ? customCategory.trim() : selectedCategory;

    if (!title || !description || !neighborhood || !whatsapp || !finalCategory) {
      alert('Preencha todos os campos obrigatórios.');
      return;
    }

    setUploading(true);

    const updatedItem: ServiceItem = {
      ...service,
      title,
      category: finalCategory as any,
      description,
      neighborhood,
      whatsapp: whatsapp.replace(/\D/g, ''),
      ownerName: ownerName || 'Prestador Local',
      images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80']
    };

    await updateServiceInDb(updatedItem);
    setUploading(false);
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-gray-100 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">Editar Anúncio</h3>
              <p className="text-[11px] text-blue-200">Painel Administrativo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Nome do Profissional / Negócio *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Categoria *</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nome do Responsável *</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {selectedCategory === 'Outros' && (
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
              <label className="block text-xs font-bold text-amber-900 mb-1">Qual é o nome do seu serviço ou profissão? *</label>
              <input
                type="text"
                required
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Ex: Chaveiro, Mecânico..."
                className="w-full px-3 py-2 text-sm border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Descrição Curta *</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Bairro *</label>
              <input
                type="text"
                required
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp *</label>
              <input
                type="text"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Photos Management */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Fotos do Anúncio ({images.length}/4)
            </label>

            <div className="flex flex-wrap gap-2 mb-2">
              {images.map((imgUrl, idx) => (
                <div key={idx} className="relative group w-16 h-16 rounded-xl overflow-hidden border border-gray-200">
                  <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 className="w-4 h-4 text-red-300" />
                  </button>
                </div>
              ))}

              {images.length < 4 && (
                <label className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-500 bg-gray-50 flex flex-col items-center justify-center cursor-pointer transition">
                  <Upload className="w-4 h-4 text-blue-600 mb-0.5" />
                  <span className="text-[10px] text-gray-500 font-medium">Adicionar</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            <p className="text-[11px] text-gray-400">Passe o mouse sobre a foto para removê-la ou adicione novas (até 4).</p>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold py-3 px-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm"
          >
            {uploading ? (
              <span>Salvando alterações...</span>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Salvar Alterações</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
