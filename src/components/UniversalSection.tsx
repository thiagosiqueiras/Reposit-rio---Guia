import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Columns2,
  FolderInput,
  GripVertical,
  ImagePlus,
  LayoutGrid,
  Maximize2,
  Plus,
  Table2,
  Trash2,
} from 'lucide-react';
import {
  CustomBlockKind,
  CustomContentBlock,
  GuideContent,
} from '../data/treGuideData';
import {
  AnyBlockKey,
  BUILT_IN_BLOCK_LABELS,
  BuiltInBlockKey,
  CONTAINER_WIDTH_CLASSES,
  CustomBlockId,
  getSectionBlocks,
  getSectionDisplayName,
  getSectionSettings,
  getSectionSurface,
  isCustomBlockId,
  LayoutConfig,
  reorderList,
  SECTION_DENSITY_CLASSES,
  SectionKey,
  SectionLayoutSettings,
} from '../utils/layoutTheme';
import { CustomBlockCard } from './CustomBlockCard';
import { HeroBlockView } from './HeroSection';
import { ImplementationBlockView } from './ImplementationGuide';
import { InlineBlockMoveBar, InlineSectionLayoutBar } from './LayoutEditorDrawer';
import { SolutionBlockView } from './SolutionPresentation';
import { SupportBlockView } from './SupportCenter';

export interface ActiveDraggedBlock {
  blockKey: AnyBlockKey;
  fromSection: SectionKey;
  fromIndex: number;
}

interface UniversalSectionProps {
  sectionKey: SectionKey;
  sectionIndex: number;
  totalSections: number;
  layoutConfig: LayoutConfig;
  guideContent: GuideContent;
  onUpdateGuideContent: React.Dispatch<React.SetStateAction<GuideContent>>;
  checkedItems: Record<string, boolean>;
  onToggleCheck: (itemId: string) => void;
  phaseNotes: Record<string, string>;
  onUpdateNote: (phaseId: string, note: string) => void;
  editMode: boolean;
  showLayoutControls: boolean;
  onUpdateSectionSettings: (next: SectionLayoutSettings) => void;
  onUpdateSectionBlocks: (next: AnyBlockKey[]) => void;
  onMoveSection: (dir: -1 | 1) => void;
  onHideSection: () => void;
  onDeleteSection: () => void;
  onGroupIntoSection: (targetSection: SectionKey) => void;
  onMoveBlockToSection: (
    blockKey: AnyBlockKey,
    targetSection: SectionKey | '__new__',
    targetIndex?: number
  ) => void;
  onToggleBlockWidth: (blockKey: AnyBlockKey) => void;
  onInsertCustomBlock: (kind: CustomBlockKind) => void;
  onUpdateCustomBlock: (block: CustomContentBlock) => void;
  onDeleteCustomBlock: (blockId: CustomBlockId) => void;
  sectionDragHandleProps?: {
    draggable: boolean;
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: () => void;
  };
  activeDraggedBlock: ActiveDraggedBlock | null;
  onBlockDragStart: (blockKey: AnyBlockKey, fromSection: SectionKey, fromIndex: number) => void;
  onBlockDragEnd: () => void;
}

function getSectionAnchorId(sectionKey: SectionKey): string {
  if (sectionKey === 'hero') return 'topo';
  if (sectionKey === 'solution') return 'apresentacao';
  if (sectionKey === 'implementation') return 'implantacao';
  if (sectionKey === 'support') return 'suporte';
  return sectionKey;
}

export function UniversalSection({
  sectionKey,
  sectionIndex,
  totalSections,
  layoutConfig,
  guideContent,
  onUpdateGuideContent,
  checkedItems,
  onToggleCheck,
  phaseNotes,
  onUpdateNote,
  editMode,
  showLayoutControls,
  onUpdateSectionSettings,
  onUpdateSectionBlocks,
  onMoveSection,
  onHideSection,
  onDeleteSection,
  onGroupIntoSection,
  onMoveBlockToSection,
  onToggleBlockWidth,
  onInsertCustomBlock,
  onUpdateCustomBlock,
  onDeleteCustomBlock,
  sectionDragHandleProps,
  activeDraggedBlock,
  onBlockDragStart,
  onBlockDragEnd,
}: UniversalSectionProps) {
  const [dropBlockIndex, setDropBlockIndex] = useState<number | null>(null);
  const [dropAtEnd, setDropAtEnd] = useState<boolean>(false);
  const [dragArmedBlockKey, setDragArmedBlockKey] = useState<AnyBlockKey | null>(null);
  const [quickInsertForBlock, setQuickInsertForBlock] = useState<AnyBlockKey | null>(null);

  const settings = getSectionSettings(layoutConfig, sectionKey);
  const sectionName = getSectionDisplayName(layoutConfig, sectionKey);
  const surface = getSectionSurface(layoutConfig, sectionKey);
  const blocks = getSectionBlocks(layoutConfig, sectionKey);

  const containerClass = CONTAINER_WIDTH_CLASSES[layoutConfig.containerWidth];
  const densityClass =
    sectionKey === 'hero'
      ? 'pt-10 pb-10 lg:pt-14 lg:pb-12'
      : SECTION_DENSITY_CLASSES[layoutConfig.density];

  const surfaceClass =
    surface === 'dark'
      ? 'bg-[#0A1628] text-white border-b border-slate-800'
      : surface === 'tint'
        ? 'bg-[#F4F7FA] text-slate-900 border-b border-slate-200'
        : 'bg-white text-slate-900 border-b border-slate-200';

  const isDarkSurface = surface === 'dark';

  const availableSections = layoutConfig.sectionOrder.map((id) => ({
    id,
    label: getSectionDisplayName(layoutConfig, id),
  }));
  const otherSections = availableSections.filter((s) => s.id !== sectionKey);

  const customBlocks = guideContent.customBlocks ?? [];

  const getBlockLabel = (blockKey: AnyBlockKey): string => {
    if (isCustomBlockId(blockKey)) {
      const customBlock = customBlocks.find((b) => b.id === blockKey);
      if (!customBlock) return 'Bloco Personalizado';
      const kindLabel =
        customBlock.kind === 'quadro'
          ? 'Quadro'
          : customBlock.kind === 'tabela'
            ? 'Tabela'
            : 'Imagem';
      return `${kindLabel} · ${customBlock.title || 'Personalizado'}`;
    }
    return BUILT_IN_BLOCK_LABELS[blockKey as BuiltInBlockKey] ?? blockKey;
  };

  const handleDropOnBlock = (targetIdx: number) => {
    if (!activeDraggedBlock) return;
    if (activeDraggedBlock.fromSection === sectionKey) {
      if (activeDraggedBlock.fromIndex !== targetIdx) {
        onUpdateSectionBlocks(reorderList(blocks, activeDraggedBlock.fromIndex, targetIdx));
      }
    } else {
      onMoveBlockToSection(activeDraggedBlock.blockKey, sectionKey, targetIdx);
    }
    setDropBlockIndex(null);
    setDropAtEnd(false);
    onBlockDragEnd();
  };

  const handleDropAtEnd = () => {
    if (!activeDraggedBlock) return;
    if (activeDraggedBlock.fromSection === sectionKey) {
      if (activeDraggedBlock.fromIndex !== blocks.length - 1) {
        onUpdateSectionBlocks(
          reorderList(blocks, activeDraggedBlock.fromIndex, Math.max(0, blocks.length - 1))
        );
      }
    } else {
      onMoveBlockToSection(activeDraggedBlock.blockKey, sectionKey, blocks.length);
    }
    setDropBlockIndex(null);
    setDropAtEnd(false);
    onBlockDragEnd();
  };

  const deleteBlock = (blockKey: AnyBlockKey) => {
    if (isCustomBlockId(blockKey)) {
      onDeleteCustomBlock(blockKey);
    } else {
      onUpdateSectionBlocks(blocks.filter((k) => k !== blockKey));
    }
  };

  const renderInnerBlock = (blockKey: AnyBlockKey) => {
    if (isCustomBlockId(blockKey)) {
      const customBlock = customBlocks.find((b) => b.id === blockKey);
      if (!customBlock) return null;
      return (
        <CustomBlockCard
          block={customBlock}
          onUpdate={onUpdateCustomBlock}
          onDelete={() => onDeleteCustomBlock(customBlock.id)}
          editMode={editMode}
          showLayoutControls={showLayoutControls}
          layoutConfig={layoutConfig}
          darkSection={isDarkSurface}
        />
      );
    }

    if (blockKey === 'hero:split' || blockKey === 'hero:pillars') {
      return (
        <HeroBlockView
          blockKey={blockKey}
          heroContent={guideContent.hero}
          onUpdateHero={(hero) => onUpdateGuideContent((prev) => ({ ...prev, hero }))}
          editMode={editMode}
          showLayoutControls={showLayoutControls}
          layoutConfig={layoutConfig}
          sectionSettings={settings}
          sectionSurface={surface}
        />
      );
    }

    if (
      blockKey === 'solution:overview' ||
      blockKey === 'solution:modules' ||
      blockKey === 'solution:roles'
    ) {
      return (
        <SolutionBlockView
          blockKey={blockKey}
          solutionContent={guideContent.solution}
          onUpdateSolution={(solution) =>
            onUpdateGuideContent((prev) => ({ ...prev, solution }))
          }
          editMode={editMode}
          showLayoutControls={showLayoutControls}
          layoutConfig={layoutConfig}
          sectionSettings={settings}
          sectionSurface={surface}
          onDeleteThisBlock={() => deleteBlock(blockKey)}
        />
      );
    }

    if (
      blockKey === 'implementation:header' ||
      blockKey === 'implementation:phases' ||
      blockKey === 'implementation:raci'
    ) {
      return (
        <ImplementationBlockView
          blockKey={blockKey}
          implementationContent={guideContent.implementation}
          onUpdateImplementation={(implementation) =>
            onUpdateGuideContent((prev) => ({ ...prev, implementation }))
          }
          checkedItems={checkedItems}
          onToggleCheck={onToggleCheck}
          phaseNotes={phaseNotes}
          onUpdateNote={onUpdateNote}
          editMode={editMode}
          showLayoutControls={showLayoutControls}
          layoutConfig={layoutConfig}
          sectionSettings={settings}
          sectionSurface={surface}
          onDeleteThisBlock={() => deleteBlock(blockKey)}
        />
      );
    }

    if (
      blockKey === 'support:header' ||
      blockKey === 'support:tiers' ||
      blockKey === 'support:severities' ||
      blockKey === 'support:triage' ||
      blockKey === 'support:kb'
    ) {
      return (
        <SupportBlockView
          blockKey={blockKey}
          supportContent={guideContent.support}
          onUpdateSupport={(support) =>
            onUpdateGuideContent((prev) => ({ ...prev, support }))
          }
          editMode={editMode}
          showLayoutControls={showLayoutControls}
          layoutConfig={layoutConfig}
          sectionSettings={settings}
          sectionSurface={surface}
          onDeleteThisBlock={() => deleteBlock(blockKey)}
        />
      );
    }

    return null;
  };

  return (
    <section
      id={getSectionAnchorId(sectionKey)}
      className={`group/sec relative ${surfaceClass} ${densityClass}`}
    >
      <div className={`${containerClass} mx-auto px-6`}>
        {showLayoutControls ? (
          <InlineSectionLayoutBar
            sectionKey={sectionKey}
            sectionName={sectionName}
            settings={settings}
            onChange={onUpdateSectionSettings}
            gridColOptions={[1, 2, 3, 4]}
            darkSurface={isDarkSurface}
            sectionIndex={sectionIndex}
            totalSections={totalSections}
            otherSections={otherSections}
            onGroupIntoSection={onGroupIntoSection}
            onMoveSection={onMoveSection}
            onHideSection={onHideSection}
            onDeleteSection={onDeleteSection}
            dragHandleProps={sectionDragHandleProps}
          />
        ) : (
          <div
            className={`mb-2 flex justify-end transition-opacity opacity-0 group-hover/sec:opacity-100 focus-within:opacity-100`}
          >
            <div
              className={`inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold shadow-sm ${
                isDarkSurface
                  ? 'bg-[#0F1F38]/95 border-slate-700 text-slate-200'
                  : 'bg-white/95 border-slate-200 text-slate-700'
              }`}
            >
              <span className="font-mono opacity-75 pr-1">{sectionName}</span>
              <button
                type="button"
                disabled={sectionIndex === 0}
                onClick={() => onMoveSection(-1)}
                title="Mover seção para cima"
                aria-label={`Mover seção ${sectionName} para cima`}
                className="p-1 rounded hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowUp className="w-3 h-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={sectionIndex >= totalSections - 1}
                onClick={() => onMoveSection(1)}
                title="Mover seção para baixo"
                aria-label={`Mover seção ${sectionName} para baixo`}
                className="p-1 rounded hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowDown className="w-3 h-3" aria-hidden="true" />
              </button>
              <span className="h-3.5 w-px bg-slate-500/30" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onInsertCustomBlock('quadro')}
                title={`Inserir quadro em ${sectionName}`}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[#0099CC] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Quadro
              </button>
              <button
                type="button"
                onClick={() => onInsertCustomBlock('tabela')}
                title={`Inserir tabela em ${sectionName}`}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[#0099CC] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Tabela
              </button>
              <button
                type="button"
                onClick={() => onInsertCustomBlock('imagem')}
                title={`Inserir imagem em ${sectionName}`}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[#0099CC] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Imagem
              </button>
              <button
                type="button"
                onClick={onDeleteSection}
                title="Excluir seção"
                aria-label={`Excluir seção ${sectionName}`}
                className="p-1 rounded hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {blocks.length === 0 && showLayoutControls && !activeDraggedBlock && (
            <div
              onDragOver={(e) => {
                if (activeDraggedBlock) {
                  e.preventDefault();
                  e.stopPropagation();
                  setDropAtEnd(true);
                }
              }}
              onDrop={(e) => {
                if (activeDraggedBlock) {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDropAtEnd();
                }
              }}
              className={`lg:col-span-12 border border-dashed rounded-lg p-8 text-center ${
                isDarkSurface
                  ? 'border-slate-700 bg-[#0F1F38]/50 text-slate-300'
                  : 'border-slate-300 bg-[#F8FAFC] text-slate-600'
              }`}
            >
              <p className="text-sm font-medium mb-1">
                Esta seção está vazia no momento.
              </p>
              <p className="text-xs opacity-80 mb-4">
                Arraste blocos de outras seções para cá, adicione um conteúdo ou exclua esta seção.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onInsertCustomBlock('quadro')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                    isDarkSurface
                      ? 'bg-[#0A1628] border-slate-700 text-slate-200 hover:border-[#38BDF8]'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#0077A3]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#0099CC]" aria-hidden="true" />
                  + Quadro
                </button>
                <button
                  type="button"
                  onClick={() => onInsertCustomBlock('tabela')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                    isDarkSurface
                      ? 'bg-[#0A1628] border-slate-700 text-slate-200 hover:border-[#38BDF8]'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#0077A3]'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5 text-[#0099CC]" aria-hidden="true" />
                  + Tabela
                </button>
                <button
                  type="button"
                  onClick={() => onInsertCustomBlock('imagem')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                    isDarkSurface
                      ? 'bg-[#0A1628] border-slate-700 text-slate-200 hover:border-[#38BDF8]'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#0077A3]'
                  }`}
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#0099CC]" aria-hidden="true" />
                  + Imagem
                </button>
                <button
                  type="button"
                  onClick={onDeleteSection}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                    isDarkSurface
                      ? 'bg-[#0A1628] border-red-500/40 text-red-300 hover:bg-red-950/50'
                      : 'bg-white border-red-300 text-red-600 hover:bg-red-50'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Excluir esta seção
                </button>
              </div>
            </div>
          )}

          {blocks.map((blockKey, idx) => {
            if (isCustomBlockId(blockKey) && !customBlocks.some((b) => b.id === blockKey)) {
              return null;
            }
            const widthSpan = layoutConfig.blockWidths[blockKey] ?? 'full';
            const isDraggingThis = activeDraggedBlock?.blockKey === blockKey;
            const isDropTarget =
              activeDraggedBlock !== null &&
              activeDraggedBlock.blockKey !== blockKey &&
              dropBlockIndex === idx;
            const isArmedForDrag = dragArmedBlockKey === blockKey;

            return (
              <div
                key={blockKey}
                draggable={isArmedForDrag}
                onDragStart={(e) => {
                  if (!isArmedForDrag) return;
                  e.stopPropagation();
                  onBlockDragStart(blockKey, sectionKey, idx);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  if (activeDraggedBlock) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (dropBlockIndex !== idx) setDropBlockIndex(idx);
                    if (dropAtEnd) setDropAtEnd(false);
                  }
                }}
                onDragLeave={() => {
                  if (dropBlockIndex === idx) setDropBlockIndex(null);
                }}
                onDrop={(e) => {
                  if (activeDraggedBlock) {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDropOnBlock(idx);
                  }
                  setDragArmedBlockKey(null);
                }}
                onDragEnd={() => {
                  setDropBlockIndex(null);
                  setDropAtEnd(false);
                  setDragArmedBlockKey(null);
                  onBlockDragEnd();
                }}
                className={`group/u-block relative ${
                  widthSpan === 'half' ? 'lg:col-span-6' : 'lg:col-span-12'
                } min-w-0 transition-opacity ${
                  isDraggingThis ? 'opacity-50' : 'opacity-100'
                } ${isDropTarget ? 'ring-2 ring-[#0099CC] ring-offset-4 rounded-lg' : ''}`}
              >
                {showLayoutControls ? (
                  <InlineBlockMoveBar
                    label={getBlockLabel(blockKey)}
                    index={idx}
                    total={blocks.length}
                    currentSection={sectionKey}
                    availableSections={availableSections}
                    onMoveToSection={(nextSec) => onMoveBlockToSection(blockKey, nextSec)}
                    widthSpan={widthSpan}
                    onToggleWidth={() => onToggleBlockWidth(blockKey)}
                    onMove={(dir) => onUpdateSectionBlocks(reorderList(blocks, idx, idx + dir))}
                    onDelete={() => deleteBlock(blockKey)}
                    darkSurface={isDarkSurface}
                    isDragging={isDraggingThis}
                    onDragStart={(e) => {
                      e.stopPropagation();
                      onBlockDragStart(blockKey, sectionKey, idx);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => {
                      setDropBlockIndex(null);
                      setDropAtEnd(false);
                      onBlockDragEnd();
                    }}
                  />
                ) : (
                  <div className="mb-1.5 flex items-center justify-end gap-1 transition-opacity opacity-0 group-hover/u-block:opacity-100 focus-within:opacity-100">
                    <div
                      className={`relative inline-flex flex-wrap items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-medium shadow-sm ${
                        isDarkSurface
                          ? 'bg-[#0F1F38]/95 border-slate-700 text-slate-200'
                          : 'bg-white/95 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span
                        onMouseDown={() => setDragArmedBlockKey(blockKey)}
                        onMouseUp={() => setDragArmedBlockKey(null)}
                        title="Arrastar bloco para outra posição ou seção"
                        className="inline-flex items-center gap-1 px-1 py-0.5 text-slate-400 hover:text-[#0099CC] cursor-grab active:cursor-grabbing"
                      >
                        <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">{getBlockLabel(blockKey)}</span>
                      </span>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onUpdateSectionBlocks(reorderList(blocks, idx, idx - 1))}
                        title="Mover bloco para cima"
                        aria-label={`Mover ${getBlockLabel(blockKey)} para cima`}
                        className="p-1 rounded hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx >= blocks.length - 1}
                        onClick={() => onUpdateSectionBlocks(reorderList(blocks, idx, idx + 1))}
                        title="Mover bloco para baixo"
                        aria-label={`Mover ${getBlockLabel(blockKey)} para baixo`}
                        className="p-1 rounded hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <select
                        value={sectionKey}
                        onChange={(e) =>
                          onMoveBlockToSection(
                            blockKey,
                            e.target.value as SectionKey | '__new__'
                          )
                        }
                        title="Mover para outra seção"
                        aria-label={`Mover ${getBlockLabel(blockKey)} para seção`}
                        className={`px-1.5 py-0.5 rounded border text-[11px] cursor-pointer max-w-[140px] ${
                          isDarkSurface
                            ? 'bg-[#0A1628] border-slate-700 text-slate-200'
                            : 'bg-[#F8FAFC] border-slate-200 text-slate-700'
                        }`}
                      >
                        {availableSections.map((sec) => (
                          <option key={sec.id} value={sec.id}>
                            {sec.id === sectionKey ? `Em: ${sec.label}` : `Ir p/: ${sec.label}`}
                          </option>
                        ))}
                        <option value="__new__">+ Nova Seção</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onToggleBlockWidth(blockKey)}
                        title={
                          widthSpan === 'half'
                            ? 'Expandir para largura total'
                            : 'Agrupar 1/2 lado a lado'
                        }
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded cursor-pointer ${
                          widthSpan === 'half'
                            ? 'bg-[#0077A3] text-white'
                            : 'hover:text-[#0099CC]'
                        }`}
                      >
                        {widthSpan === 'half' ? (
                          <Maximize2 className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Columns2 className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{widthSpan === 'half' ? '1/2' : '100%'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setQuickInsertForBlock((prev) => (prev === blockKey ? null : blockKey))
                        }
                        title="Inserir quadro, tabela ou imagem nesta seção"
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:text-[#0099CC] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Inserir
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlock(blockKey)}
                        title="Excluir este bloco"
                        aria-label={`Excluir bloco ${getBlockLabel(blockKey)}`}
                        className="p-1 rounded hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>

                      {quickInsertForBlock === blockKey && (
                        <div
                          className={`absolute right-0 top-full mt-1 z-30 p-1.5 rounded-md border shadow-lg flex items-center gap-1 ${
                            isDarkSurface
                              ? 'bg-[#0A1628] border-slate-700 text-white'
                              : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onInsertCustomBlock('quadro');
                              setQuickInsertForBlock(null);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded hover:bg-[#0077A3] hover:text-white cursor-pointer"
                          >
                            <LayoutGrid className="w-3 h-3" aria-hidden="true" />
                            Quadro
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onInsertCustomBlock('tabela');
                              setQuickInsertForBlock(null);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded hover:bg-[#0077A3] hover:text-white cursor-pointer"
                          >
                            <Table2 className="w-3 h-3" aria-hidden="true" />
                            Tabela
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onInsertCustomBlock('imagem');
                              setQuickInsertForBlock(null);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded hover:bg-[#0077A3] hover:text-white cursor-pointer"
                          >
                            <ImagePlus className="w-3 h-3" aria-hidden="true" />
                            Imagem
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {renderInnerBlock(blockKey)}
              </div>
            );
          })}

          {activeDraggedBlock && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!dropAtEnd) setDropAtEnd(true);
                if (dropBlockIndex !== null) setDropBlockIndex(null);
              }}
              onDragLeave={() => setDropAtEnd(false)}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDropAtEnd();
              }}
              className={`lg:col-span-12 border-2 border-dashed rounded-lg p-5 flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                dropAtEnd
                  ? 'border-[#0099CC] bg-[#0099CC]/15 text-[#0077A3]'
                  : isDarkSurface
                    ? 'border-slate-700 bg-[#0F1F38]/50 text-slate-300'
                    : 'border-slate-300 bg-[#F8FAFC] text-slate-600'
              }`}
            >
              <FolderInput className="w-4 h-4 text-[#0099CC]" aria-hidden="true" />
              Solte aqui para mover ou agrupar em &ldquo;{sectionName}&rdquo;
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
