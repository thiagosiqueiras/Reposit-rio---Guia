import React, { useRef, useState } from 'react';
import { ImagePlus, Link2, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

const PORTAL_PRESET_IMAGES = [
  {
    label: 'Sede Corporativa',
    url: '/src/assets/images/hero_tre_enterprise_1796840716224.jpg',
  },
  {
    label: 'Arquitetura TRE',
    url: '/src/assets/images/solution_tre_architecture_1796840716792.jpg',
  },
  {
    label: 'Workshop Implantação',
    url: '/src/assets/images/implementation_workshop_1796840717279.jpg',
  },
  {
    label: 'Central de Suporte',
    url: '/src/assets/images/support_command_desk_1796840718781.jpg',
  },
];

interface EditableImageProps {
  src: string;
  defaultSrc: string;
  alt: string;
  fallbackTitle: string;
  onChangeSrc: (nextSrc: string) => void;
  editMode: boolean;
  darkSurface?: boolean;
  showEmptyUpload?: boolean;
  allowPresetPicker?: boolean;
  className?: string;
  containerClassName?: string;
  children?: React.ReactNode;
}

function resizeImageFileToDataUrl(file: File, maxWidth = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Arquivo inválido'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        if (img.width <= maxWidth && file.size < 450_000) {
          resolve(dataUrl);
          return;
        }
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function EditableImage({
  src,
  defaultSrc,
  alt,
  fallbackTitle,
  onChangeSrc,
  editMode,
  darkSurface = false,
  showEmptyUpload = false,
  allowPresetPicker = false,
  className = 'w-full h-full object-cover',
  containerClassName = '',
  children,
}: EditableImageProps) {
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [urlDraft, setUrlDraft] = useState(src);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      onChangeSrc(dataUrl);
      setUrlDraft('');
      setShowUrlBar(false);
    } catch {
      setUploadError('Não foi possível carregar esta imagem.');
    } finally {
      e.target.value = '';
    }
  };

  const applyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlDraft.trim();
    if (trimmed) {
      onChangeSrc(trimmed);
    }
    setShowUrlBar(false);
  };

  const hasImage = Boolean(src && src.trim().length > 0);

  if (!hasImage) {
    if (!editMode && !showEmptyUpload) {
      return null;
    }

    return (
      <div
        className={`flex flex-col items-center justify-center p-6 rounded-lg border border-dashed text-center ${
          darkSurface
            ? 'border-slate-700 bg-[#0F1F38]/70 text-slate-300'
            : 'border-slate-300 bg-[#F4F7FA] text-slate-600'
        } ${containerClassName}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFilePick}
          className="hidden"
        />
        <ImagePlus
          className={`w-7 h-7 mb-2 ${darkSurface ? 'text-[#38BDF8]' : 'text-[#0077A3]'}`}
          aria-hidden="true"
        />
        <p className="text-sm font-semibold mb-1">
          {showEmptyUpload ? 'Adicionar imagem ao bloco' : 'Imagem removida'}
        </p>
        <p className="text-xs opacity-80 mb-4 max-w-md">
          Envie uma imagem do computador, informe um link URL
          {defaultSrc ? ' ou restaure a imagem padrão.' : ' ou selecione um modelo do portal.'}
        </p>

        {uploadError && <p className="text-xs text-red-500 mb-3">{uploadError}</p>}

        {showUrlBar ? (
          <form onSubmit={applyUrl} className="w-full max-w-sm flex items-center gap-2 mb-3">
            <input
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://exemplo.com/imagem.jpg"
              className={`flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded border focus:outline-none ${
                darkSurface
                  ? 'bg-[#0A1628] border-slate-700 text-white focus:border-[#38BDF8]'
                  : 'bg-white border-slate-300 text-slate-900 focus:border-[#0099CC]'
              }`}
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded cursor-pointer whitespace-nowrap"
            >
              Aplicar
            </button>
            <button
              type="button"
              onClick={() => setShowUrlBar(false)}
              aria-label="Cancelar"
              className="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Enviar Imagem
            </button>
            <button
              type="button"
              onClick={() => {
                setUrlDraft('');
                setShowUrlBar(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                darkSurface
                  ? 'border-slate-700 text-slate-200 hover:border-[#38BDF8]'
                  : 'border-slate-300 text-slate-700 bg-white hover:border-[#0077A3]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              Inserir Link
            </button>
            {defaultSrc && (
              <button
                type="button"
                onClick={() => onChangeSrc(defaultSrc)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  darkSurface
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restaurar Padrão
              </button>
            )}
          </div>
        )}

        {allowPresetPicker && (
          <div className="mt-4 pt-3 border-t border-slate-500/20 w-full max-w-lg">
            <p className="text-[11px] font-medium opacity-75 mb-2">
              Ou usar imagem corporativa pronta:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {PORTAL_PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => onChangeSrc(preset.url)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    darkSurface
                      ? 'border-slate-700 bg-[#0A1628] text-slate-200 hover:border-[#38BDF8]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0077A3]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`group relative overflow-hidden ${containerClassName}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePick}
        className="hidden"
      />

      <ImageWithFallback
        src={src}
        alt={alt}
        fallbackTitle={fallbackTitle}
        className={className}
      />

      {children}

      {/* Top-right Image Action Controls */}
      <div
        className={`absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-[#0A1628]/85 backdrop-blur-sm border border-slate-700/80 rounded-md p-1 transition-opacity ${
          editMode || showUrlBar
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Trocar imagem (enviar arquivo)"
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-white hover:text-[#38BDF8] rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Trocar</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setUrlDraft(src.startsWith('data:') ? '' : src);
            setShowUrlBar((prev) => !prev);
          }}
          title="Editar link da imagem"
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:text-[#38BDF8] rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>URL</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setShowUrlBar(false);
            onChangeSrc('');
          }}
          title="Deletar imagem"
          aria-label="Deletar imagem"
          className="p-1 text-slate-300 hover:text-red-400 rounded transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Inline URL Bar */}
      {showUrlBar && (
        <form
          onSubmit={applyUrl}
          className="absolute top-14 right-3 left-3 z-20 bg-[#0A1628]/95 border border-slate-700 rounded-md p-2.5 flex items-center gap-2"
        >
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="Cole a URL da imagem (https://...)"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#0F1F38] border border-slate-700 rounded text-white placeholder:text-slate-400 focus:border-[#38BDF8] focus:outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-semibold text-[#0A1628] bg-[#00B4D8] hover:bg-[#38BDF8] rounded cursor-pointer whitespace-nowrap"
          >
            Aplicar
          </button>
          <button
            type="button"
            onClick={() => setShowUrlBar(false)}
            aria-label="Fechar barra de URL"
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      )}

      {uploadError && (
        <p className="absolute bottom-3 left-3 right-3 z-20 text-xs text-red-200 bg-red-900/90 px-3 py-1.5 rounded">
          {uploadError}
        </p>
      )}
    </div>
  );
}
