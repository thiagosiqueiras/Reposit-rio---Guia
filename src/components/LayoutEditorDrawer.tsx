import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Columns2,
  Eye,
  EyeOff,
  FolderInput,
  GripVertical,
  LayoutTemplate,
  Maximize2,
  Move,
  PanelLeft,
  PanelRight,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  CustomBlockKind,
  CustomContentBlock,
  TargetSectionKey,
} from '../data/treGuideData';
import {
  ACCENT_THEMES,
  ALL_BUILT_IN_BLOCKS,
  AnyBlockKey,
  BlockWidthSpan,
  BUILT_IN_BLOCK_LABELS,
  BUILT_IN_SECTION_NAMES,
  BuiltInBlockKey,
  BuiltInSectionKey,
  CustomBlockId,
  DEFAULT_LAYOUT_CONFIG,
  DrawerPlacement,
  getSectionBlocks,
  getSectionDisplayName,
  getSectionSettings,
  getSectionSurface,
  groupSectionBlocksInto,
  isBuiltInSectionKey,
  isCustomBlockId,
  LayoutConfig,
  MediaPosition,
  moveBlockAcrossSectionsInLayout,
  reorderList,
  SectionKey,
  SectionLayoutSettings,
  SectionSurface,
  SplitRatio,
  updateSectionBlocks,
  updateSectionSettings,
} from '../utils/layoutTheme';
import { EditableText } from './EditableText';

interface InlineSectionLayoutBarProps {
  sectionKey: SectionKey;
  sectionName: string;
  settings: SectionLayoutSettings;
  onChange: (next: SectionLayoutSettings) => void;
  gridColOptions?: (1 | 2 | 3 | 4)[];
  darkSurface?: boolean;
  sectionIndex?: number;
  totalSections?: number;
  otherSections?: { id: SectionKey; label: string }[];
  onGroupIntoSection?: (targetSection: SectionKey) => void;
  onMoveSection?: (direction: -1 | 1) => void;
  onHideSection?: () => void;
  onDeleteSection?: () => void;
  dragHandleProps?: {
    draggable: boolean;
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: () => void;
  };
}

export function InlineSectionLayoutBar({
  sectionName,
  settings,
  onChange,
  gridColOptions,
  darkSurface = false,
  sectionIndex,
  totalSections,
  otherSections = [],
  onGroupIntoSection,
  onMoveSection,
  onHideSection,
  onDeleteSection,
  dragHandleProps,
}: InlineSectionLayoutBarProps) {
  const wrapClass = darkSurface
    ? 'bg-[#0F1F38] border-slate-700 text-slate-200'
    : 'bg-white border-slate-200 text-slate-700';

  const activeBtnClass = darkSurface
    ? 'bg-[#00B4D8] text-[#0A1628]'
    : 'bg-[#0A1628] text-white';

  const idleBtnClass = darkSurface
    ? 'text-slate-300 hover:text-white'
    : 'text-slate-600 hover:text-[#0A1628]';

  const iconBtnClass = darkSurface
    ? 'p-1 rounded border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed'
    : 'p-1 rounded border border-slate-200 text-slate-600 hover:text-[#0A1628] hover:border-slate-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed';

  const currentSurface: SectionSurface = settings.surface ?? (darkSurface ? 'dark' : 'white');

  return (
    <div
      className={`mb-6 px-3.5 py-2.5 rounded-md border flex flex-wrap items-center justify-between gap-3 text-xs ${wrapClass}`}
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        {dragHandleProps && (
          <span
            {...dragHandleProps}
            title="Arraste para mover esta seção de lugar"
            className="p-1 rounded cursor-grab active:cursor-grabbing opacity-75 hover:opacity-100 shrink-0"
          >
            <GripVertical className="w-4 h-4 text-[#0099CC]" aria-hidden="true" />
          </span>
        )}
        <span className="font-semibold flex items-center gap-1.5 min-w-0">
          <LayoutTemplate className="w-3.5 h-3.5 text-[#0099CC] shrink-0" aria-hidden="true" />
          <span className="opacity-75 whitespace-nowrap">Seção:</span>
          <EditableText
            value={sectionName}
            onChange={(name) => onChange({ ...settings, name })}
            editMode={true}
            darkSurface={darkSurface}
            ariaLabel={`Renomear seção ${sectionName}`}
            className="font-bold max-w-[220px] truncate"
          />
        </span>

        {onMoveSection && typeof sectionIndex === 'number' && typeof totalSections === 'number' && (
          <div className="flex items-center gap-1 ml-1 pl-2 border-l border-slate-500/25">
            <span className="font-mono text-[11px] opacity-70 tabular-nums mr-0.5">
              {sectionIndex + 1}/{totalSections}
            </span>
            <button
              type="button"
              disabled={sectionIndex === 0}
              onClick={() => onMoveSection(-1)}
              title="Mover seção para cima"
              aria-label={`Mover seção ${sectionName} para cima`}
              className={iconBtnClass}
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={sectionIndex >= totalSections - 1}
              onClick={() => onMoveSection(1)}
              title="Mover seção para baixo"
              aria-label={`Mover seção ${sectionName} para baixo`}
              className={iconBtnClass}
            >
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {onGroupIntoSection && otherSections.length > 0 && (
              <div className="inline-flex items-center gap-1 ml-1">
                <FolderInput className="w-3.5 h-3.5 text-[#0099CC] shrink-0" aria-hidden="true" />
                <select
                  aria-label={`Agrupar blocos de ${sectionName} em outra seção`}
                  title="Mover todos os blocos desta seção para outra seção"
                  value=""
                  onChange={(e) => {
                    const target = e.target.value as SectionKey;
                    if (target) onGroupIntoSection(target);
                  }}
                  className={`px-2 py-1 text-[11px] font-semibold rounded border cursor-pointer focus:outline-none max-w-[165px] ${
                    darkSurface
                      ? 'bg-[#0A1628] border-slate-700 text-slate-200 focus:border-[#38BDF8]'
                      : 'bg-white border-slate-200 text-slate-700 focus:border-[#0099CC]'
                  }`}
                >
                  <option value="">Agrupar blocos em...</option>
                  {otherSections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {onHideSection && (
              <button
                type="button"
                onClick={onHideSection}
                title="Ocultar seção"
                aria-label={`Ocultar seção ${sectionName}`}
                className={iconBtnClass}
              >
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {onDeleteSection && (
              <button
                type="button"
                onClick={onDeleteSection}
                title="Deletar seção do layout"
                aria-label={`Deletar seção ${sectionName}`}
                className={
                  darkSurface
                    ? 'p-1 rounded border border-slate-700 text-slate-300 hover:text-red-400 hover:border-red-400/60 cursor-pointer'
                    : 'p-1 rounded border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 cursor-pointer'
                }
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Section surface theme */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] opacity-75 whitespace-nowrap">Fundo:</span>
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded border border-slate-500/20">
            {(
              [
                { id: 'white', label: 'Branco' },
                { id: 'tint', label: 'Cinza' },
                { id: 'dark', label: 'Escuro' },
              ] as { id: SectionSurface; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...settings, surface: opt.id })}
                className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  currentSurface === opt.id ? activeBtnClass : idleBtnClass
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Media position */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] opacity-75 whitespace-nowrap">Mídia:</span>
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded border border-slate-500/20">
            {(
              [
                { id: 'left', label: 'Esq.' },
                { id: 'right', label: 'Dir.' },
                { id: 'bottom', label: 'Abaixo' },
                { id: 'hidden', label: 'Oculta' },
              ] as { id: MediaPosition; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...settings, mediaPosition: opt.id })}
                className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  settings.mediaPosition === opt.id ? activeBtnClass : idleBtnClass
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Split Ratio */}
        {(settings.mediaPosition === 'left' || settings.mediaPosition === 'right') && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] opacity-75 whitespace-nowrap">Proporção:</span>
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded border border-slate-500/20">
              {(
                [
                  { id: '58-42', label: '60/40' },
                  { id: '50-50', label: '50/50' },
                  { id: '42-58', label: '40/60' },
                ] as { id: SplitRatio; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...settings, splitRatio: opt.id })}
                  className={`px-2 py-1 text-[11px] font-mono font-semibold rounded transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    settings.splitRatio === opt.id ? activeBtnClass : idleBtnClass
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grid Columns */}
        {gridColOptions && gridColOptions.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] opacity-75 whitespace-nowrap">Colunas:</span>
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded border border-slate-500/20">
              {gridColOptions.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => onChange({ ...settings, gridCols: col })}
                  className={`px-2 py-1 text-[11px] font-mono font-semibold rounded transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    settings.gridCols === col ? activeBtnClass : idleBtnClass
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface InlineBlockMoveBarProps {
  label: string;
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  onDelete?: () => void;
  currentSection?: SectionKey;
  availableSections?: { id: SectionKey; label: string }[];
  onMoveToSection?: (nextSection: SectionKey | '__new__') => void;
  widthSpan?: BlockWidthSpan;
  onToggleWidth?: () => void;
  darkSurface?: boolean;
  isDragging?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}

export function InlineBlockMoveBar({
  label,
  index,
  total,
  onMove,
  onDelete,
  currentSection,
  availableSections = [],
  onMoveToSection,
  widthSpan = 'full',
  onToggleWidth,
  darkSurface = false,
  isDragging = false,
  onDragStart,
  onDragEnd,
}: InlineBlockMoveBarProps) {
  const wrapClass = darkSurface
    ? 'bg-[#0F1F38]/90 border-slate-700/80 text-slate-300'
    : 'bg-[#F8FAFC] border-slate-200 text-slate-600';

  const btnClass = darkSurface
    ? 'p-1 rounded border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed'
    : 'p-1 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#0A1628] hover:border-slate-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed';

  const deleteBtnClass = darkSurface
    ? 'p-1 rounded border border-slate-700 text-slate-300 hover:text-red-400 hover:border-red-400/60 cursor-pointer'
    : 'p-1 rounded border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-300 cursor-pointer';

  return (
    <div
      className={`mb-3 px-3 py-1.5 rounded-md border flex flex-wrap items-center justify-between gap-2 text-xs transition-opacity ${wrapClass} ${
        isDragging ? 'opacity-50' : 'opacity-100'
      }`}
    >
      <div
        draggable={Boolean(onDragStart)}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        title="Arraste este bloco para reordenar ou soltar em outra seção"
        className={`flex items-center gap-1.5 min-w-0 ${
          onDragStart ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        <GripVertical className="w-3.5 h-3.5 text-[#0099CC] shrink-0" aria-hidden="true" />
        <span className="font-semibold truncate">{label}</span>
        <span className="font-mono text-[11px] opacity-60 tabular-nums shrink-0">
          ({index + 1}/{total})
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        {onToggleWidth && (
          <button
            type="button"
            onClick={onToggleWidth}
            title={
              widthSpan === 'half'
                ? 'Expandir para largura total (100%)'
                : 'Agrupar lado a lado (1/2 largura)'
            }
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
              widthSpan === 'half'
                ? darkSurface
                  ? 'bg-[#00B4D8] text-[#0A1628] border-[#00B4D8]'
                  : 'bg-[#0A1628] text-white border-[#0A1628]'
                : darkSurface
                  ? 'bg-[#0A1628] border-slate-700 text-slate-300 hover:text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-[#0A1628]'
            }`}
          >
            {widthSpan === 'half' ? (
              <>
                <Columns2 className="w-3 h-3" aria-hidden="true" />
                1/2 Lado a Lado
              </>
            ) : (
              <>
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                100%
              </>
            )}
          </button>
        )}
        {currentSection && onMoveToSection && availableSections.length > 0 && (
          <select
            aria-label={`Mover ${label} para outra seção`}
            title="Mover ou agrupar em outra seção"
            value={currentSection}
            onChange={(e) => {
              const target = e.target.value as SectionKey | '__new__';
              if (target !== currentSection) {
                onMoveToSection(target);
              }
            }}
            className={`px-2 py-1 text-[11px] font-semibold rounded border cursor-pointer focus:outline-none max-w-[175px] ${
              darkSurface
                ? 'bg-[#0A1628] border-slate-700 text-slate-200 focus:border-[#38BDF8]'
                : 'bg-white border-slate-200 text-slate-700 focus:border-[#0099CC]'
            }`}
          >
            {availableSections.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
            <option value="__new__">+ Criar Nova Seção e Mover</option>
          </select>
        )}
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(-1)}
          title="Mover bloco para trás/cima"
          aria-label={`Mover ${label} para cima`}
          className={btnClass}
        >
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={index >= total - 1}
          onClick={() => onMove(1)}
          title="Mover bloco para frente/baixo"
          aria-label={`Mover ${label} para baixo`}
          className={btnClass}
        >
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            title="Deletar bloco do layout"
            aria-label={`Deletar ${label}`}
            className={deleteBtnClass}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

interface CardMoveControlsProps {
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  orientation?: 'horizontal' | 'vertical';
  darkSurface?: boolean;
  label?: string;
}

export function CardMoveControls({
  index,
  total,
  onMove,
  orientation = 'horizontal',
  darkSurface = false,
  label = 'item',
}: CardMoveControlsProps) {
  const btnClass = darkSurface
    ? 'p-1 rounded bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white hover:border-[#38BDF8] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed'
    : 'p-1 rounded bg-white border border-slate-200 text-slate-500 hover:text-[#0A1628] hover:border-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed';

  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={index === 0}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onMove(-1);
        }}
        title={orientation === 'horizontal' ? 'Mover para esquerda' : 'Mover para cima'}
        aria-label={`Mover ${label} para trás`}
        className={btnClass}
      >
        {orientation === 'horizontal' ? (
          <ArrowLeft className="w-3 h-3" aria-hidden="true" />
        ) : (
          <ArrowUp className="w-3 h-3" aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        disabled={index >= total - 1}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onMove(1);
        }}
        title={orientation === 'horizontal' ? 'Mover para direita' : 'Mover para baixo'}
        aria-label={`Mover ${label} para frente`}
        className={btnClass}
      >
        {orientation === 'horizontal' ? (
          <ArrowRight className="w-3 h-3" aria-hidden="true" />
        ) : (
          <ArrowDown className="w-3 h-3" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

interface LayoutEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  layout: LayoutConfig;
  onChangeLayout: (next: LayoutConfig) => void;
  onResetLayout: () => void;
  customBlocks?: CustomContentBlock[];
  onCreateSection?: () => SectionKey;
  onInsertCustomBlock?: (section: TargetSectionKey, kind: CustomBlockKind) => void;
  onMoveBlockToSection?: (
    blockKey: AnyBlockKey,
    targetSection: SectionKey,
    targetIndex?: number
  ) => void;
  onDeleteCustomBlock?: (blockId: CustomBlockId) => void;
}

export function LayoutEditorDrawer({
  isOpen,
  onClose,
  layout,
  onChangeLayout,
  onResetLayout,
  customBlocks = [],
  onCreateSection,
  onInsertCustomBlock,
  onMoveBlockToSection,
  onDeleteCustomBlock,
}: LayoutEditorDrawerProps) {
  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);
  const [dropSectionIdx, setDropSectionIdx] = useState<number | null>(null);
  const [expandedSection, setExpandedSection] = useState<SectionKey | null>(
    layout.sectionOrder[0] ?? 'solution'
  );
  const [dragSubBlock, setDragSubBlock] = useState<{
    blockKey: AnyBlockKey;
    fromSection: SectionKey;
    fromIndex: number;
  } | null>(null);
  const [dropTargetBlockKey, setDropTargetBlockKey] = useState<string | null>(null);
  const [dropTargetSectionKey, setDropTargetSectionKey] = useState<SectionKey | null>(null);

  const [floatingPos, setFloatingPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? Math.max(24, window.innerWidth - 408) : 40,
    y: 84,
  }));
  const dragOriginRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  if (!isOpen) return null;

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= layout.sectionOrder.length) return;
    onChangeLayout({
      ...layout,
      sectionOrder: reorderList(layout.sectionOrder, index, target),
    });
  };

  const toggleSectionVisibility = (key: SectionKey) => {
    const current = getSectionSettings(layout, key);
    onChangeLayout(updateSectionSettings(layout, key, { ...current, visible: !current.visible }));
  };

  const deleteSection = (key: SectionKey) => {
    const nextCustom = { ...layout.customSections };
    const nextBlocks = { ...layout.sectionBlocks };
    if (!isBuiltInSectionKey(key)) {
      delete nextCustom[key];
      delete nextBlocks[key];
    }
    onChangeLayout({
      ...layout,
      sectionOrder: layout.sectionOrder.filter((item) => item !== key),
      customSections: nextCustom,
      sectionBlocks: nextBlocks,
    });
  };

  const restoreBuiltInSection = (key: BuiltInSectionKey) => {
    if (layout.sectionOrder.includes(key)) return;
    const current = getSectionSettings(layout, key);
    onChangeLayout(
      updateSectionSettings(
        {
          ...layout,
          sectionOrder: [...layout.sectionOrder, key],
        },
        key,
        { ...current, visible: true }
      )
    );
  };

  const getBlockLabel = (subKey: AnyBlockKey): string => {
    if (isCustomBlockId(subKey)) {
      const found = customBlocks.find((b) => b.id === subKey);
      if (!found) return 'Bloco Personalizado';
      const kindLabel =
        found.kind === 'quadro' ? 'Quadro' : found.kind === 'tabela' ? 'Tabela' : 'Imagem';
      return `${kindLabel} · ${found.title || 'Personalizado'}`;
    }
    return BUILT_IN_BLOCK_LABELS[subKey as BuiltInBlockKey] ?? subKey;
  };

  // Track which built-in blocks are currently placed in ANY section
  const placedBuiltInSet = new Set<string>();
  for (const key of layout.sectionOrder) {
    for (const blk of getSectionBlocks(layout, key)) {
      if (!isCustomBlockId(blk)) {
        placedBuiltInSet.add(blk);
      }
    }
  }
  const missingBuiltInBlocks = ALL_BUILT_IN_BLOCKS.filter((b) => !placedBuiltInSet.has(b));

  const removedBuiltInSections = (['hero', 'solution', 'implementation', 'support'] as BuiltInSectionKey[]).filter(
    (key) => !layout.sectionOrder.includes(key)
  );

  const sectionOptions = layout.sectionOrder.map((id) => ({
    id,
    label: getSectionDisplayName(layout, id),
  }));

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (layout.drawerPlacement !== 'floating') return;
    if ((e.target as HTMLElement).closest('button')) return;
    const panelEl = e.currentTarget.closest('aside');
    const panelWidth = panelEl ? panelEl.getBoundingClientRect().width : 384;
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: floatingPos.x,
      origY: floatingPos.y,
    };

    const handleMove = (ev: PointerEvent) => {
      if (!dragOriginRef.current) return;
      const dx = ev.clientX - dragOriginRef.current.startX;
      const dy = ev.clientY - dragOriginRef.current.startY;
      const maxX = Math.max(12, window.innerWidth - panelWidth - 12);
      const maxY = Math.max(12, window.innerHeight - 120);
      setFloatingPos({
        x: Math.min(maxX, Math.max(12, dragOriginRef.current.origX + dx)),
        y: Math.min(maxY, Math.max(12, dragOriginRef.current.origY + dy)),
      });
    };

    const handleUp = () => {
      dragOriginRef.current = null;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const hasCustomLayout = JSON.stringify(layout) !== JSON.stringify(DEFAULT_LAYOUT_CONFIG);

  const placementClass =
    layout.drawerPlacement === 'left'
      ? 'fixed top-16 left-0 bottom-0 z-40 w-full max-w-sm border-r border-slate-200'
      : layout.drawerPlacement === 'floating'
        ? 'fixed z-40 w-[calc(100vw-1.5rem)] max-w-sm max-h-[82vh] rounded-lg border border-slate-300 shadow-2xl overflow-hidden'
        : 'fixed top-16 right-0 bottom-0 z-40 w-full max-w-sm border-l border-slate-200';

  const floatingStyle =
    layout.drawerPlacement === 'floating'
      ? { left: `${floatingPos.x}px`, top: `${floatingPos.y}px` }
      : undefined;

  return (
    <aside
      aria-label="Painel de ajuste de layout"
      style={floatingStyle}
      className={`${placementClass} bg-white flex flex-col shadow-xl`}
    >
      <div
        onPointerDown={handleHeaderPointerDown}
        className={`px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#F8FAFC] select-none ${
          layout.drawerPlacement === 'floating' ? 'cursor-move' : ''
        }`}
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#0077A3] uppercase tracking-wider flex items-center gap-1.5">
            {layout.drawerPlacement === 'floating' && (
              <Move className="w-3 h-3 shrink-0" aria-hidden="true" />
            )}
            Personalização Visual
          </p>
          <h2 className="font-display text-base font-bold text-[#0A1628] truncate">
            Seções, Blocos e Layout
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar painel de layout"
          className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Drawer Position Switcher */}
      <div className="px-5 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
          Posição do Painel:
        </span>
        <div className="inline-flex items-center gap-1 p-0.5 bg-[#F4F7FA] border border-slate-200 rounded-md">
          {(
            [
              { id: 'left', label: 'Esq.', Icon: PanelLeft },
              { id: 'floating', label: 'Livre', Icon: Move },
              { id: 'right', label: 'Dir.', Icon: PanelRight },
            ] as { id: DrawerPlacement; label: string; Icon: typeof PanelLeft }[]
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeLayout({ ...layout, drawerPlacement: id })}
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                layout.drawerPlacement === id
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3 h-3" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Section & Sub-block Drag-and-Drop Ordering */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Seções e Blocos
            </p>
            {onCreateSection && (
              <button
                type="button"
                onClick={() => {
                  const newSec = onCreateSection();
                  setExpandedSection(newSec);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Nova Seção
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 mb-3">
            Arraste seções ou blocos (inclusive entre seções diferentes), renomeie, agrupe lado a
            lado ou mova qualquer bloco para outra seção.
          </p>

          <div className="space-y-2">
            {layout.sectionOrder.map((key, idx) => {
              const settings = getSectionSettings(layout, key);
              const sectionName = getSectionDisplayName(layout, key);
              const surface = getSectionSurface(layout, key);
              const isVisible = settings.visible;
              const isExpanded = expandedSection === key;
              const blocks = getSectionBlocks(layout, key);
              const isDropSectionTarget = dropSectionIdx === idx && dragSectionIdx !== idx;
              const isBlockDropIntoSection =
                dragSubBlock !== null &&
                dragSubBlock.fromSection !== key &&
                dropTargetSectionKey === key;

              const otherSections = sectionOptions.filter((s) => s.id !== key);

              return (
                <div
                  key={key}
                  draggable
                  onDragStart={(e) => {
                    setDragSectionIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragSubBlock !== null) {
                      if (dropTargetSectionKey !== key) setDropTargetSectionKey(key);
                      return;
                    }
                    if (dragSectionIdx !== null && dropSectionIdx !== idx) {
                      setDropSectionIdx(idx);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragSubBlock !== null) {
                      e.stopPropagation();
                      if (onMoveBlockToSection) {
                        onMoveBlockToSection(dragSubBlock.blockKey, key);
                      } else {
                        onChangeLayout(
                          moveBlockAcrossSectionsInLayout(layout, dragSubBlock.blockKey, key)
                        );
                      }
                      setExpandedSection(key);
                      setDragSubBlock(null);
                      setDropTargetSectionKey(null);
                      setDropTargetBlockKey(null);
                      return;
                    }
                    if (dragSectionIdx !== null && dragSectionIdx !== idx) {
                      onChangeLayout({
                        ...layout,
                        sectionOrder: reorderList(layout.sectionOrder, dragSectionIdx, idx),
                      });
                    }
                    setDragSectionIdx(null);
                    setDropSectionIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragSectionIdx(null);
                    setDropSectionIdx(null);
                    setDropTargetSectionKey(null);
                  }}
                  className={`rounded-md border transition-colors bg-white ${
                    isDropSectionTarget || isBlockDropIntoSection
                      ? 'border-[#0077A3] bg-[#F0F9FF] ring-2 ring-[#0099CC]/30'
                      : dragSectionIdx === idx
                        ? 'opacity-60 border-slate-300'
                        : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 px-2.5 py-2.5">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span
                        title="Arrastar seção"
                        className="p-0.5 text-slate-400 hover:text-[#0077A3] cursor-grab active:cursor-grabbing shrink-0"
                      >
                        <GripVertical className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedSection(isExpanded ? null : key)}
                        className="flex items-center gap-1 min-w-0 text-left cursor-pointer"
                        title="Expandir edição e blocos internos"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        )}
                        <span
                          className={`text-xs font-semibold truncate ${
                            isVisible ? 'text-slate-900' : 'text-slate-400 line-through'
                          }`}
                        >
                          {sectionName}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                          ({blocks.length})
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Mover seção para cima"
                        aria-label={`Mover ${sectionName} para cima`}
                        className="p-1 rounded text-slate-500 hover:text-[#0A1628] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === layout.sectionOrder.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Mover seção para baixo"
                        aria-label={`Mover ${sectionName} para baixo`}
                        className="p-1 rounded text-slate-500 hover:text-[#0A1628] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSectionVisibility(key)}
                        title={isVisible ? 'Ocultar seção' : 'Exibir seção'}
                        aria-label={isVisible ? 'Ocultar seção' : 'Exibir seção'}
                        className="p-1 rounded text-slate-500 hover:text-[#0077A3] cursor-pointer"
                      >
                        {isVisible ? (
                          <Eye className="w-3.5 h-3.5 text-[#0077A3]" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSection(key)}
                        title="Deletar seção do layout"
                        aria-label={`Deletar seção ${sectionName}`}
                        className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-3 pb-3 pt-2 border-t border-slate-100 bg-[#F8FAFC] space-y-2.5">
                      {/* Section Name & Surface Editor */}
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={sectionName}
                          aria-label="Nome da seção"
                          placeholder="Nome da seção..."
                          onChange={(e) =>
                            onChangeLayout(
                              updateSectionSettings(layout, key, {
                                ...settings,
                                name: e.target.value,
                              })
                            )
                          }
                          className="w-full px-2 py-1 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded focus:border-[#0099CC] focus:outline-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-0.5 p-0.5 bg-white border border-slate-200 rounded">
                            {(
                              [
                                { id: 'white', label: 'Branco' },
                                { id: 'tint', label: 'Cinza' },
                                { id: 'dark', label: 'Escuro' },
                              ] as { id: SectionSurface; label: string }[]
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  onChangeLayout(
                                    updateSectionSettings(layout, key, {
                                      ...settings,
                                      surface: opt.id,
                                    })
                                  )
                                }
                                className={`px-2 py-0.5 text-[10px] font-semibold rounded cursor-pointer ${
                                  surface === opt.id
                                    ? 'bg-[#0A1628] text-white'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          {otherSections.length > 0 && blocks.length > 0 && (
                            <select
                              aria-label={`Agrupar blocos de ${sectionName} em outra seção`}
                              value=""
                              onChange={(e) => {
                                const target = e.target.value as SectionKey;
                                if (target) {
                                  onChangeLayout(groupSectionBlocksInto(layout, key, target, true));
                                  setExpandedSection(target);
                                }
                              }}
                              className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-slate-200 rounded text-[#0077A3] cursor-pointer max-w-[135px]"
                            >
                              <option value="">Agrupar em...</option>
                              {otherSections.map((sec) => (
                                <option key={sec.id} value={sec.id}>
                                  {sec.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>

                      <p className="text-[11px] font-medium text-slate-500">
                        Blocos nesta seção ({blocks.length}):
                      </p>
                      {blocks.length === 0 ? (
                        <p className="text-[11px] text-slate-500 py-2 px-2 border border-dashed border-slate-300 rounded text-center bg-white">
                          Seção vazia — arraste um bloco para cá ou insira abaixo.
                        </p>
                      ) : (
                        blocks.map((subKey, subIdx) => {
                          const widthSpan = layout.blockWidths[subKey] ?? 'full';
                          return (
                            <div
                              key={subKey}
                              draggable
                              onDragStart={(e) => {
                                e.stopPropagation();
                                setDragSubBlock({
                                  blockKey: subKey,
                                  fromSection: key,
                                  fromIndex: subIdx,
                                });
                                e.dataTransfer.effectAllowed = 'move';
                              }}
                              onDragOver={(e) => {
                                if (dragSubBlock) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (dropTargetBlockKey !== subKey) {
                                    setDropTargetBlockKey(subKey);
                                  }
                                }
                              }}
                              onDrop={(e) => {
                                if (dragSubBlock) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (dragSubBlock.fromSection === key) {
                                    if (dragSubBlock.fromIndex !== subIdx) {
                                      onChangeLayout(
                                        updateSectionBlocks(
                                          layout,
                                          key,
                                          reorderList(blocks, dragSubBlock.fromIndex, subIdx)
                                        )
                                      );
                                    }
                                  } else if (onMoveBlockToSection) {
                                    onMoveBlockToSection(dragSubBlock.blockKey, key, subIdx);
                                  } else {
                                    onChangeLayout(
                                      moveBlockAcrossSectionsInLayout(
                                        layout,
                                        dragSubBlock.blockKey,
                                        key,
                                        subIdx
                                      )
                                    );
                                  }
                                  setDragSubBlock(null);
                                  setDropTargetBlockKey(null);
                                  setDropTargetSectionKey(null);
                                }
                              }}
                              onDragEnd={() => {
                                setDragSubBlock(null);
                                setDropTargetBlockKey(null);
                                setDropTargetSectionKey(null);
                              }}
                              className={`space-y-1.5 px-2 py-1.5 rounded border bg-white text-xs ${
                                dropTargetBlockKey === subKey && dragSubBlock?.blockKey !== subKey
                                  ? 'border-[#0077A3] ring-1 ring-[#0099CC]'
                                  : 'border-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-1.5 min-w-0 text-slate-700 font-medium truncate">
                                  <GripVertical
                                    className="w-3.5 h-3.5 text-slate-400 cursor-grab shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">{getBlockLabel(subKey)}</span>
                                </span>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={subIdx === 0}
                                    onClick={() =>
                                      onChangeLayout(
                                        updateSectionBlocks(
                                          layout,
                                          key,
                                          reorderList(blocks, subIdx, subIdx - 1)
                                        )
                                      )
                                    }
                                    aria-label="Mover bloco para cima"
                                    className="p-0.5 rounded text-slate-500 hover:text-[#0A1628] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ArrowUp className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={subIdx === blocks.length - 1}
                                    onClick={() =>
                                      onChangeLayout(
                                        updateSectionBlocks(
                                          layout,
                                          key,
                                          reorderList(blocks, subIdx, subIdx + 1)
                                        )
                                      )
                                    }
                                    aria-label="Mover bloco para baixo"
                                    className="p-0.5 rounded text-slate-500 hover:text-[#0A1628] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ArrowDown className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isCustomBlockId(subKey) && onDeleteCustomBlock) {
                                        onDeleteCustomBlock(subKey);
                                      } else {
                                        onChangeLayout(
                                          updateSectionBlocks(
                                            layout,
                                            key,
                                            blocks.filter((item) => item !== subKey)
                                          )
                                        );
                                      }
                                    }}
                                    title="Deletar bloco"
                                    aria-label={`Deletar ${getBlockLabel(subKey)}`}
                                    className="p-0.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeLayout({
                                      ...layout,
                                      blockWidths: {
                                        ...layout.blockWidths,
                                        [subKey]: widthSpan === 'half' ? 'full' : 'half',
                                      },
                                    })
                                  }
                                  className={`px-1.5 py-0.5 text-[10px] font-semibold rounded border cursor-pointer whitespace-nowrap ${
                                    widthSpan === 'half'
                                      ? 'bg-[#0A1628] text-white border-[#0A1628]'
                                      : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:border-slate-300'
                                  }`}
                                >
                                  {widthSpan === 'half' ? '1/2 Lado a Lado' : 'Largura 100%'}
                                </button>
                                <select
                                  aria-label={`Mover ${getBlockLabel(subKey)} para outra seção`}
                                  value={key}
                                  onChange={(e) => {
                                    const target = e.target.value as SectionKey;
                                    if (target !== key) {
                                      if (onMoveBlockToSection) {
                                        onMoveBlockToSection(subKey, target);
                                      } else {
                                        onChangeLayout(
                                          moveBlockAcrossSectionsInLayout(layout, subKey, target)
                                        );
                                      }
                                      setExpandedSection(target);
                                    }
                                  }}
                                  className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#F8FAFC] border border-slate-200 rounded text-slate-600 cursor-pointer max-w-[155px]"
                                >
                                  {sectionOptions.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          );
                        })
                      )}

                      {onInsertCustomBlock && (
                        <div className="pt-1 flex flex-wrap items-center gap-1">
                          {(
                            [
                              { kind: 'quadro', label: '+ Quadro' },
                              { kind: 'tabela', label: '+ Tabela' },
                              { kind: 'imagem', label: '+ Imagem' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.kind}
                              type="button"
                              onClick={() => onInsertCustomBlock(key, opt.kind)}
                              className="px-2 py-1 text-[11px] font-semibold text-[#0077A3] bg-white hover:bg-[#F0F9FF] border border-slate-200 hover:border-[#0077A3] rounded cursor-pointer whitespace-nowrap"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {removedBuiltInSections.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500">
                  Seções originais removidas:
                </p>
                {removedBuiltInSections.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => restoreBuiltInSection(key)}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-[#0077A3] bg-[#F8FAFC] hover:bg-[#F0F9FF] rounded-md border border-dashed border-slate-300 cursor-pointer"
                  >
                    + Restaurar {BUILT_IN_SECTION_NAMES[key]}
                  </button>
                ))}
              </div>
            )}

            {missingBuiltInBlocks.length > 0 && layout.sectionOrder.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500">
                  Blocos originais removidos (restaurar em{' '}
                  {getSectionDisplayName(
                    layout,
                    expandedSection && layout.sectionOrder.includes(expandedSection)
                      ? expandedSection
                      : layout.sectionOrder[0]
                  )}
                  ):
                </p>
                <div className="space-y-1">
                  {missingBuiltInBlocks.map((blkKey) => {
                    const targetSec =
                      expandedSection && layout.sectionOrder.includes(expandedSection)
                        ? expandedSection
                        : layout.sectionOrder[0];
                    return (
                      <button
                        key={blkKey}
                        type="button"
                        onClick={() => {
                          if (onMoveBlockToSection) {
                            onMoveBlockToSection(blkKey, targetSec);
                          } else {
                            onChangeLayout(
                              moveBlockAcrossSectionsInLayout(layout, blkKey, targetSec)
                            );
                          }
                        }}
                        className="w-full text-left px-2.5 py-1.5 text-[11px] font-semibold text-[#0077A3] bg-[#F8FAFC] hover:bg-[#F0F9FF] rounded border border-dashed border-slate-300 cursor-pointer"
                      >
                        + Restaurar {BUILT_IN_BLOCK_LABELS[blkKey]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Container Width */}
        <div className="pt-4 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
            Largura do Conteúdo
          </p>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F7FA] border border-slate-200 rounded-md">
            {(
              [
                { id: 'compact', label: '1080px' },
                { id: 'default', label: '1280px' },
                { id: 'wide', label: '1440px' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLayout({ ...layout, containerWidth: opt.id })}
                className={`py-1.5 text-xs font-mono font-semibold rounded transition-colors cursor-pointer tabular-nums ${
                  layout.containerWidth === opt.id
                    ? 'bg-[#0A1628] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section Vertical Spacing */}
        <div>
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
            Espaçamento Vertical
          </p>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F7FA] border border-slate-200 rounded-md">
            {(
              [
                { id: 'compact', label: 'Compacto' },
                { id: 'default', label: 'Padrão' },
                { id: 'spacious', label: 'Amplo' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLayout({ ...layout, density: opt.id })}
                className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  layout.density === opt.id
                    ? 'bg-[#0A1628] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Border Radius */}
        <div>
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
            Estilo dos Cantos
          </p>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F7FA] border border-slate-200 rounded-md">
            {(
              [
                { id: 'sharp', label: 'Reto' },
                { id: 'default', label: 'Padrão' },
                { id: 'soft', label: 'Suave' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLayout({ ...layout, radius: opt.id })}
                className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  layout.radius === opt.id
                    ? 'bg-[#0A1628] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Accent Color */}
        <div>
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
            Cor de Destaque
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(ACCENT_THEMES) as LayoutConfig['accent'][]).map((key) => {
              const theme = ACCENT_THEMES[key];
              const isSelected = layout.accent === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeLayout({ ...layout, accent: key })}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#0A1628] bg-[#F4F7FA] text-[#0A1628]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-sm shrink-0 ${theme.swatchClass}`} />
                  <span className="truncate">{theme.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-3">
        {hasCustomLayout ? (
          <button
            type="button"
            onClick={onResetLayout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restaurar Padrão
          </button>
        ) : (
          <span className="text-xs text-slate-500">Layout padrão ativo</span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0A1628] hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
        >
          Concluir
        </button>
      </div>
    </aside>
  );
}
