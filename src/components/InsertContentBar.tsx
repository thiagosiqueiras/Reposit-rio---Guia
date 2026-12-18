import { ImagePlus, LayoutGrid, Table2 } from 'lucide-react';
import { CustomBlockKind } from '../data/treGuideData';
import { CONTROL_RADIUS_CLASSES, LayoutConfig } from '../utils/layoutTheme';

interface InsertContentBarProps {
  sectionLabel: string;
  onInsert: (kind: CustomBlockKind) => void;
  layoutConfig: LayoutConfig;
  darkSurface?: boolean;
}

export function InsertContentBar({
  sectionLabel,
  onInsert,
  layoutConfig,
  darkSurface = false,
}: InsertContentBarProps) {
  const controlRadius = CONTROL_RADIUS_CLASSES[layoutConfig.radius];

  const containerClass = darkSurface
    ? 'border-slate-800 bg-[#0F1F38]/55 text-slate-300'
    : 'border-slate-200 bg-[#F8FAFC] text-slate-600';

  const btnClass = darkSurface
    ? 'bg-[#0A1628] border-slate-700 text-slate-200 hover:border-[#38BDF8] hover:text-white'
    : 'bg-white border-slate-300 text-slate-700 hover:border-[#0077A3] hover:text-[#0A1628]';

  const iconClass = darkSurface ? 'text-[#38BDF8]' : 'text-[#0077A3]';

  return (
    <div
      className={`mt-10 px-4 py-3 border border-dashed ${controlRadius} ${containerClass} flex flex-wrap items-center justify-between gap-3`}
    >
      <span className="text-xs font-semibold">
        Inserir conteúdo em <span className={darkSurface ? 'text-white' : 'text-[#0A1628]'}>{sectionLabel}</span>:
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onInsert('quadro')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border ${controlRadius} transition-colors cursor-pointer whitespace-nowrap shrink-0 ${btnClass}`}
        >
          <LayoutGrid className={`w-3.5 h-3.5 ${iconClass}`} aria-hidden="true" />
          + Quadro
        </button>
        <button
          type="button"
          onClick={() => onInsert('tabela')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border ${controlRadius} transition-colors cursor-pointer whitespace-nowrap shrink-0 ${btnClass}`}
        >
          <Table2 className={`w-3.5 h-3.5 ${iconClass}`} aria-hidden="true" />
          + Tabela
        </button>
        <button
          type="button"
          onClick={() => onInsert('imagem')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border ${controlRadius} transition-colors cursor-pointer whitespace-nowrap shrink-0 ${btnClass}`}
        >
          <ImagePlus className={`w-3.5 h-3.5 ${iconClass}`} aria-hidden="true" />
          + Imagem
        </button>
      </div>
    </div>
  );
}
