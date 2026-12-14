import React, { useState } from 'react';
import { X, Sparkles, Star, CheckCircle, Upload, Image as ImageIcon } from 'lucide-react';
import { ServiceItem } from '../types';
import { uploadImageToStorage } from '../services/supabaseClient';
import confetti from 'canvas-confetti';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddService: (service: Omit<ServiceItem, 'id'>) => void;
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

export const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose, onAddService }) => {
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Refrigeração');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [whatsapp, setWhatsapp] = useState('5569');
  const [ownerName, setOwnerName] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const maxAllowed = isFeatured ? 4 : 1;
      
      if (filesArray.length > maxAllowed) {
        alert(`O plano ${isFeatured ? 'Destaque permite até 4 fotos' : 'Gratuito permite apenas 1 foto'}. Por favor selecione menos imagens.`);
        return;
      }

      setImageFiles(filesArray);
      const previews = filesArray.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedCategory === 'Outros' && !customCategory.trim()) {
      alert('Por favor, informe o nome do seu serviço ou profissão no campo "Outros".');
      return;
    }

    if (!title || !description || !neighborhood || !whatsapp) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setUploading(true);

    try {
      let uploadedUrls: string[] = [];
      if (imageFiles.length > 0) {
        for (const file of imageFiles) {
          const url = await uploadImageToStorage(file);
          if (url) uploadedUrls.push(url);
        }
      }

      const finalImages = uploadedUrls.length > 0 
        ? uploadedUrls 
        : ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'];

      const finalCategory = selectedCategory === 'Outros' ? customCategory.trim() : selectedCategory;

      onAddService({
        title,
        category: finalCategory as any,
        description,
        neighborhood,
        city: 'Porto Velho',
        whatsapp: whatsapp.replace(/\D/g, ''),
        isFeatured,
        images: finalImages,
        rating: 5.0,
        availableNow: true,
        freeQuote: true,
        ownerName: ownerName || 'Prestador Local'
      });

      setUploading(false);
      setSuccess(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      // If featured was requested, open WhatsApp with 5569999357888 as required
      if (isFeatured) {
        const message = encodeURIComponent(`Olá! Acabei de cadastrar meu serviço "${title}" no PVH Serviços Locais no plano Destaque (R$ 9,90 - 30 dias). Poderia me enviar a chave Pix para ativação?`);
        window.open(`https://wa.me/5569999357888?text=${message}`, '_blank');
      }

      setTimeout(() => {
        setSuccess(false);
        onClose();
        // Reset form
        setTitle('');
        setSelectedCategory('Refrigeração');
        setCustomCategory('');
        setDescription('');
        setNeighborhood('');
        setWhatsapp('5569');
        setOwnerName('');
        setIsFeatured(false);
        setImageFiles([]);
        setImagePreviews([]);
      }, 1500);
    } catch (err) {
      console.error(err);
      setUploading(false);
      alert('Erro ao cadastrar serviço. Tente novamente.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-gray-100 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 flex items-center justify-center border border-amber-400/40">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">Cadastrar Meu Serviço</h3>
              <p className="text-[11px] text-blue-200">Divulgue seu trabalho em Porto Velho</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-1">Serviço Cadastrado com Sucesso!</h4>
            <p className="text-xs text-gray-600">Seu anúncio já está disponível para toda Porto Velho.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nome do Profissional / Negócio *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Chaveiro PVH Rápido"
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
                <label className="block text-xs font-semibold text-gray-700 mb-1">Seu Nome *</label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Ex: Douglas Silva"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Custom category input if 'Outros' is selected */}
            {selectedCategory === 'Outros' && (
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
                <label className="block text-xs font-bold text-amber-900 mb-1">Qual é o nome do seu serviço ou profissão? *</label>
                <input
                  type="text"
                  required={selectedCategory === 'Outros'}
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Ex: Chaveiro, Pintor, Mecânico..."
                  className="w-full px-3 py-2 text-sm border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Descrição Curta do Serviço *</label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explique o que você faz..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Bairro em Porto Velho *</label>
                <input
                  type="text"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Ex: Centro"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp (com DDD) *</label>
                <input
                  type="text"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="5569999887766"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Real photo upload */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Fotos do Trabalho {isFeatured ? '(Até 4 fotos)' : '(1 foto - Plano Gratuito)'} *
              </label>
              
              <div className="flex items-center gap-2">
                <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl p-3 text-center transition flex flex-col items-center justify-center">
                  <Upload className="w-5 h-5 text-blue-600 mb-1" />
                  <span className="text-xs font-semibold text-gray-700">Selecionar arquivo(s)</span>
                  <span className="text-[10px] text-gray-400">JPEG, PNG ({isFeatured ? 'máx 4' : 'máx 1'})</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple={isFeatured}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {imagePreviews.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {imagePreviews.map((src, idx) => (
                    <div key={idx} className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 shadow-sm relative">
                      <img src={src} alt="preview" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Plan selection */}
            <div className="bg-yellow-400 p-4 rounded-xl border-2 border-yellow-600 shadow-md">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-5 h-5 text-black accent-black rounded border-yellow-700 focus:ring-black mt-0.5 shrink-0"
                />
                <div>
                  <span className="text-xs sm:text-sm font-extrabold text-black block leading-snug tracking-tight">
                    ⭐ Quero destaque pago (R$ 9,90 — válido por 30 dias)
                  </span>
                  <p className="text-xs font-bold text-black mt-1 leading-tight">
                    Apareça no topo com carrossel de até 4 fotos e selo dourado.
                  </p>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className={`w-full font-semibold py-3 px-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm ${
                isFeatured
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {uploading ? (
                <span>Enviando fotos e salvando...</span>
              ) : isFeatured ? (
                <>
                  <Sparkles className="w-4 h-4 fill-slate-900" />
                  <span>Salvar e Ativar Destaque via WhatsApp</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Publicar Meu Serviço GRÁTIS</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
