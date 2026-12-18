import React, { useEffect, useState } from 'react';
import {
  FolderPlus,
  ImagePlus,
  LayoutGrid,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import { Footer } from './components/Footer';
import { LayoutEditorDrawer } from './components/LayoutEditorDrawer';
import { Navbar } from './components/Navbar';
import { ActiveDraggedBlock, UniversalSection } from './components/UniversalSection';
import {
  createDefaultCustomBlock,
  CustomBlockKind,
  CustomContentBlock,
  DEFAULT_GUIDE_CONTENT,
  GuideContent,
  TargetSectionKey,
} from './data/treGuideData';
import {
  AnyBlockKey,
  CONTAINER_WIDTH_CLASSES,
  createCustomSectionInLayout,
  CustomBlockId,
  DEFAULT_LAYOUT_CONFIG,
  getSectionBlocks,
  getSectionDisplayName,
  getSectionSettings,
  getSectionSurface,
  groupSectionBlocksInto,
  isBuiltInSectionKey,
  isCustomBlockId,
  LayoutConfig,
  moveBlockAcrossSectionsInLayout,
  normalizeLayoutConfig,
  reorderList,
  SectionKey,
  SectionSurface,
  updateSectionBlocks,
  updateSectionSettings,
} from './utils/layoutTheme';

const CHECKLIST_STORAGE_KEY = 'guia-tre-checklist-v1';
const NOTES_STORAGE_KEY = 'guia-tre-notes-v1';
const CONTENT_STORAGE_KEY = 'guia-tre-content-v1';
const LAYOUT_STORAGE_KEY = 'guia-tre-layout-v1';

function getSectionAnchorId(sectionKey: SectionKey): string {
  if (sectionKey === 'hero') return 'topo';
  if (sectionKey === 'solution') return 'apresentacao';
  if (sectionKey === 'implementation') return 'implantacao';
  if (sectionKey === 'support') return 'suporte';
  return sectionKey;
}

function normalizeGuideContent(parsed: Partial<GuideContent> | null | undefined): GuideContent {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_GUIDE_CONTENT;
  const hasStr = (obj: unknown, key: string) =>
    Boolean(obj && typeof (obj as Record<string, unknown>)[key] === 'string');

  const hero: GuideContent['hero'] = {
    ...DEFAULT_GUIDE_CONTENT.hero,
    ...(parsed.hero ?? {}),
    imageUrl: hasStr(parsed.hero, 'imageUrl')
      ? parsed.hero!.imageUrl
      : DEFAULT_GUIDE_CONTENT.hero.imageUrl,
  };

  const solution: GuideContent['solution'] = {
    ...DEFAULT_GUIDE_CONTENT.solution,
    ...(parsed.solution ?? {}),
    videoUrl: hasStr(parsed.solution, 'videoUrl')
      ? parsed.solution!.videoUrl
      : DEFAULT_GUIDE_CONTENT.solution.videoUrl,
    videoTitle: hasStr(parsed.solution, 'videoTitle')
      ? parsed.solution!.videoTitle
      : DEFAULT_GUIDE_CONTENT.solution.videoTitle,
    imageUrl: hasStr(parsed.solution, 'imageUrl')
      ? parsed.solution!.imageUrl
      : DEFAULT_GUIDE_CONTENT.solution.imageUrl,
    tdnButtonLabel: hasStr(parsed.solution, 'tdnButtonLabel')
      ? parsed.solution!.tdnButtonLabel
      : DEFAULT_GUIDE_CONTENT.solution.tdnButtonLabel,
    tdnButtonUrl: hasStr(parsed.solution, 'tdnButtonUrl')
      ? parsed.solution!.tdnButtonUrl
      : DEFAULT_GUIDE_CONTENT.solution.tdnButtonUrl,
  };

  const implementation: GuideContent['implementation'] = {
    ...DEFAULT_GUIDE_CONTENT.implementation,
    ...(parsed.implementation ?? {}),
    imageUrl: hasStr(parsed.implementation, 'imageUrl')
      ? parsed.implementation!.imageUrl
      : DEFAULT_GUIDE_CONTENT.implementation.imageUrl,
  };

  const support: GuideContent['support'] = {
    ...DEFAULT_GUIDE_CONTENT.support,
    ...(parsed.support ?? {}),
    imageUrl: hasStr(parsed.support, 'imageUrl')
      ? parsed.support!.imageUrl
      : DEFAULT_GUIDE_CONTENT.support.imageUrl,
    severityColumns: {
      ...DEFAULT_GUIDE_CONTENT.support.severityColumns,
      ...(parsed.support?.severityColumns ?? {}),
    },
  };

  const footer: GuideContent['footer'] = {
    ...DEFAULT_GUIDE_CONTENT.footer,
    ...(parsed.footer ?? {}),
  };

  return {
    ...DEFAULT_GUIDE_CONTENT,
    ...parsed,
    nav: { ...DEFAULT_GUIDE_CONTENT.nav, ...(parsed.nav ?? {}) },
    hero,
    solution,
    implementation,
    support,
    footer,
    customBlocks: Array.isArray(parsed.customBlocks) ? parsed.customBlocks : [],
  };
}

export default function App() {
  const [guideContent, setGuideContent] = useState<GuideContent>(() => {
    try {
      const saved = localStorage.getItem(CONTENT_STORAGE_KEY);
      if (!saved) return DEFAULT_GUIDE_CONTENT;
      const parsed = JSON.parse(saved) as Partial<GuideContent>;
      return normalizeGuideContent(parsed);
    } catch {
      return DEFAULT_GUIDE_CONTENT;
    }
  });

  const [layoutConfig, setLayoutConfig] = useState<LayoutConfig>(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (!saved) return DEFAULT_LAYOUT_CONFIG;
      const parsed = JSON.parse(saved) as Record<string, unknown>;
      const validCustomIds = new Set(
        (guideContent.customBlocks ?? []).map((block) => block.id)
      );
      return normalizeLayoutConfig(parsed, validCustomIds);
    } catch {
      return DEFAULT_LAYOUT_CONFIG;
    }
  });

  const [editMode, setEditMode] = useState<boolean>(false);
  const [isLayoutDrawerOpen, setIsLayoutDrawerOpen] = useState<boolean>(false);
  const [isInsertMenuOpen, setIsInsertMenuOpen] = useState<boolean>(false);
  const [insertTargetSection, setInsertTargetSection] = useState<TargetSectionKey>('solution');
  const [draggedSectionKey, setDraggedSectionKey] = useState<SectionKey | null>(null);
  const [dropSectionKey, setDropSectionKey] = useState<SectionKey | null>(null);
  const [activeDraggedBlock, setActiveDraggedBlock] = useState<ActiveDraggedBlock | null>(null);

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [phaseNotes, setPhaseNotes] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(guideContent));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [guideContent]);

  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layoutConfig));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [layoutConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [checkedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(phaseNotes));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [phaseNotes]);

  const handleToggleCheck = (itemId: string) => {
    setCheckedItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const handleUpdateNote = (phaseId: string, note: string) => {
    setPhaseNotes((prev) => ({ ...prev, [phaseId]: note }));
  };

  const handleResetContent = () => {
    setGuideContent(DEFAULT_GUIDE_CONTENT);
    setLayoutConfig((prev) => {
      const nextSectionBlocks: Record<string, AnyBlockKey[]> = {};
      for (const [key, list] of Object.entries(prev.sectionBlocks)) {
        nextSectionBlocks[key] = list.filter((b) => !isCustomBlockId(b));
      }
      return {
        ...prev,
        sectionBlocks: nextSectionBlocks,
      };
    });
    try {
      localStorage.removeItem(CONTENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetLayout = () => {
    setLayoutConfig(DEFAULT_LAYOUT_CONFIG);
    try {
      localStorage.removeItem(LAYOUT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleCreateSection = (
    name?: string,
    surface: SectionSurface = 'white'
  ): SectionKey => {
    const { nextLayout, newSectionId } = createCustomSectionInLayout(
      layoutConfig,
      name,
      surface
    );
    setLayoutConfig(nextLayout);
    setInsertTargetSection(newSectionId);
    window.setTimeout(() => {
      document.getElementById(newSectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 80);
    return newSectionId;
  };

  const handleInsertCustomBlock = (section: TargetSectionKey, kind: CustomBlockKind) => {
    const darkSurface = getSectionSurface(layoutConfig, section) === 'dark';
    const newBlock = createDefaultCustomBlock(kind, section, darkSurface);
    setGuideContent((prev) => ({
      ...prev,
      customBlocks: [...(prev.customBlocks ?? []), newBlock],
    }));
    setLayoutConfig((prev) => {
      const nextSectionOrder = prev.sectionOrder.includes(section)
        ? prev.sectionOrder
        : [...prev.sectionOrder, section];
      const currentSettings = getSectionSettings(prev, section);
      const withSection = updateSectionSettings(
        {
          ...prev,
          sectionOrder: nextSectionOrder,
        },
        section,
        { ...currentSettings, visible: true }
      );
      return updateSectionBlocks(withSection, section, [
        ...getSectionBlocks(withSection, section),
        newBlock.id,
      ]);
    });
    setIsInsertMenuOpen(false);
    window.setTimeout(() => {
      document.getElementById(newBlock.id)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 80);
  };

  const handleUpdateCustomBlock = (updated: CustomContentBlock) => {
    setGuideContent((prev) => ({
      ...prev,
      customBlocks: (prev.customBlocks ?? []).map((b) => (b.id === updated.id ? updated : b)),
    }));
  };

  const handleDeleteCustomBlock = (blockId: CustomBlockId) => {
    setGuideContent((prev) => ({
      ...prev,
      customBlocks: (prev.customBlocks ?? []).filter((b) => b.id !== blockId),
    }));
    setLayoutConfig((prev) => {
      const nextSectionBlocks: Record<string, AnyBlockKey[]> = {};
      for (const [key, list] of Object.entries(prev.sectionBlocks)) {
        nextSectionBlocks[key] = list.filter((b) => b !== blockId);
      }
      const nextWidths = { ...prev.blockWidths };
      delete nextWidths[blockId];
      return {
        ...prev,
        sectionBlocks: nextSectionBlocks,
        blockWidths: nextWidths,
      };
    });
  };

  const handleMoveBlockToSection = (
    blockKey: AnyBlockKey,
    targetSection: SectionKey | '__new__',
    targetIndex?: number
  ) => {
    let resolvedTarget: SectionKey;
    if (targetSection === '__new__') {
      const { nextLayout, newSectionId } = createCustomSectionInLayout(layoutConfig);
      resolvedTarget = newSectionId;
      setLayoutConfig(
        moveBlockAcrossSectionsInLayout(nextLayout, blockKey, newSectionId, targetIndex)
      );
    } else {
      resolvedTarget = targetSection;
      setLayoutConfig((prev) =>
        moveBlockAcrossSectionsInLayout(prev, blockKey, targetSection, targetIndex)
      );
    }

    if (isCustomBlockId(blockKey)) {
      setGuideContent((prev) => ({
        ...prev,
        customBlocks: (prev.customBlocks ?? []).map((b) =>
          b.id === blockKey ? { ...b, section: resolvedTarget } : b
        ),
      }));
    }

    window.setTimeout(() => {
      const scrollTargetId = isCustomBlockId(blockKey)
        ? blockKey
        : getSectionAnchorId(resolvedTarget);
      document.getElementById(scrollTargetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 80);
  };

  const handleToggleBlockWidth = (blockKey: AnyBlockKey) => {
    setLayoutConfig((prev) => {
      const current = prev.blockWidths[blockKey] ?? 'full';
      return {
        ...prev,
        blockWidths: {
          ...prev.blockWidths,
          [blockKey]: current === 'half' ? 'full' : 'half',
        },
      };
    });
  };

  const handleGroupSectionInto = (sourceSection: SectionKey, targetSection: SectionKey) => {
    if (sourceSection === targetSection) return;
    const movedCustomIds = new Set<string>(
      getSectionBlocks(layoutConfig, sourceSection).filter((b) => isCustomBlockId(b))
    );
    if (movedCustomIds.size > 0) {
      setGuideContent((prev) => ({
        ...prev,
        customBlocks: (prev.customBlocks ?? []).map((b) =>
          movedCustomIds.has(b.id) ? { ...b, section: targetSection } : b
        ),
      }));
    }
    setLayoutConfig((prev) => groupSectionBlocksInto(prev, sourceSection, targetSection, true));
    window.setTimeout(() => {
      document.getElementById(getSectionAnchorId(targetSection))?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 80);
  };

  const moveVisibleSection = (sectionKey: SectionKey, direction: -1 | 1) => {
    const visibleList = layoutConfig.sectionOrder.filter(
      (k) => getSectionSettings(layoutConfig, k).visible
    );
    const visIdx = visibleList.indexOf(sectionKey);
    const targetVisIdx = visIdx + direction;
    if (visIdx === -1 || targetVisIdx < 0 || targetVisIdx >= visibleList.length) return;
    const targetKey = visibleList[targetVisIdx];
    const fromFullIdx = layoutConfig.sectionOrder.indexOf(sectionKey);
    const toFullIdx = layoutConfig.sectionOrder.indexOf(targetKey);
    setLayoutConfig((prev) => ({
      ...prev,
      sectionOrder: reorderList(prev.sectionOrder, fromFullIdx, toFullIdx),
    }));
  };

  const hideSection = (sectionKey: SectionKey) => {
    setLayoutConfig((prev) =>
      updateSectionSettings(prev, sectionKey, {
        ...getSectionSettings(prev, sectionKey),
        visible: false,
      })
    );
  };

  const deleteSection = (sectionKey: SectionKey) => {
    const removedCustomIds = getSectionBlocks(layoutConfig, sectionKey).filter((b) =>
      isCustomBlockId(b)
    );
    if (removedCustomIds.length > 0) {
      const removedSet = new Set<string>(removedCustomIds);
      setGuideContent((prev) => ({
        ...prev,
        customBlocks: (prev.customBlocks ?? []).filter((b) => !removedSet.has(b.id)),
      }));
    }
    setLayoutConfig((prev) => {
      const nextCustom = { ...prev.customSections };
      const nextBlocks = { ...prev.sectionBlocks };
      if (!isBuiltInSectionKey(sectionKey)) {
        delete nextCustom[sectionKey];
        delete nextBlocks[sectionKey];
      }
      return {
        ...prev,
        sectionOrder: prev.sectionOrder.filter((k) => k !== sectionKey),
        customSections: nextCustom,
        sectionBlocks: nextBlocks,
      };
    });
  };

  const hasCustomContent =
    JSON.stringify(guideContent) !== JSON.stringify(DEFAULT_GUIDE_CONTENT);
  const showLayoutControls = editMode || isLayoutDrawerOpen;
  const containerClass = CONTAINER_WIDTH_CLASSES[layoutConfig.containerWidth];

  const visibleSections = layoutConfig.sectionOrder.filter(
    (key) => getSectionSettings(layoutConfig, key).visible
  );
  const allSectionsHidden = visibleSections.length === 0;
  const resolvedInsertTarget = layoutConfig.sectionOrder.includes(insertTargetSection)
    ? insertTargetSection
    : (layoutConfig.sectionOrder[0] ?? 'solution');

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        navContent={guideContent.nav}
        onUpdateNav={(nav) => setGuideContent((prev) => ({ ...prev, nav }))}
        editMode={editMode}
        layoutConfig={layoutConfig}
      />

      <main className="flex-1">
        {/* Persistent Workspace Control Strip */}
        <div className="bg-[#07101E] text-white border-b border-slate-800/80">
          <div
            className={`${containerClass} mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3`}
          >
            <p className="text-xs text-slate-400">
              {editMode
                ? 'Modo de edição ativo: edite textos, renomeie seções, agrupe blocos ou arraste entre seções.'
                : isLayoutDrawerOpen
                  ? 'Arraste seções e blocos pela página, agrupe lado a lado (1/2) ou mova para qualquer seção.'
                  : 'Clique em qualquer texto para editar ou abra Ajustar Layout para mover, agrupar e criar seções.'}
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {hasCustomContent && (
                <button
                  type="button"
                  onClick={handleResetContent}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Restaurar Originais
                </button>
              )}
              <button
                type="button"
                onClick={() => handleCreateSection()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border bg-[#0F1F38] text-slate-200 border-slate-700 hover:border-[#0099CC] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                Nova Seção
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsInsertMenuOpen((prev) => !prev)}
                  aria-expanded={isInsertMenuOpen}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    isInsertMenuOpen
                      ? 'bg-[#00B4D8] text-[#0A1628] border-[#00B4D8]'
                      : 'bg-[#0F1F38] text-slate-200 border-slate-700 hover:border-[#0099CC] hover:text-white'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Inserir Quadro / Tabela / Imagem
                </button>

                {isInsertMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-[#0A1628] border border-slate-700 rounded-lg shadow-2xl p-4 z-50 space-y-3">
                    <div>
                      <p className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                        1. Seção de destino
                      </p>
                      <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
                        {layoutConfig.sectionOrder.map((secId) => (
                          <button
                            key={secId}
                            type="button"
                            onClick={() => setInsertTargetSection(secId)}
                            className={`px-2.5 py-1.5 text-[11px] font-semibold rounded border text-left transition-colors cursor-pointer whitespace-nowrap truncate ${
                              resolvedInsertTarget === secId
                                ? 'bg-[#0077A3] border-[#38BDF8] text-white'
                                : 'bg-[#0F1F38] border-slate-700 text-slate-300 hover:text-white'
                            }`}
                          >
                            {getSectionDisplayName(layoutConfig, secId)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-800">
                      <p className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                        2. Escolha o bloco para inserir
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleInsertCustomBlock(resolvedInsertTarget, 'quadro')}
                          className="flex flex-col items-center gap-1 p-2.5 rounded border border-slate-700 bg-[#0F1F38] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                        >
                          <LayoutGrid className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                          Quadro
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInsertCustomBlock(resolvedInsertTarget, 'tabela')}
                          className="flex flex-col items-center gap-1 p-2.5 rounded border border-slate-700 bg-[#0F1F38] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                        >
                          <Table2 className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                          Tabela
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInsertCustomBlock(resolvedInsertTarget, 'imagem')}
                          className="flex flex-col items-center gap-1 p-2.5 rounded border border-slate-700 bg-[#0F1F38] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                        >
                          <ImagePlus className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                          Imagem
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsLayoutDrawerOpen((prev) => !prev)}
                aria-pressed={isLayoutDrawerOpen}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  isLayoutDrawerOpen
                    ? 'bg-[#00B4D8] text-[#0A1628] border-[#00B4D8]'
                    : 'bg-[#0F1F38] text-slate-200 border-slate-700 hover:border-[#0099CC] hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                {isLayoutDrawerOpen ? 'Fechar Layout' : 'Ajustar Layout'}
              </button>
              <button
                type="button"
                onClick={() => setEditMode((prev) => !prev)}
                aria-pressed={editMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  editMode
                    ? 'bg-[#00B4D8] text-[#0A1628] border-[#00B4D8]'
                    : 'bg-[#0F1F38] text-slate-200 border-slate-700 hover:border-[#0099CC] hover:text-white'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                {editMode ? 'Concluir Edição' : 'Editar e Deletar'}
              </button>
            </div>
          </div>
        </div>

        {visibleSections.map((sectionKey, visIdx) => {
          const isSectionDropTarget =
            draggedSectionKey !== null &&
            draggedSectionKey !== sectionKey &&
            dropSectionKey === sectionKey;

          const sectionDragHandleProps = {
            draggable: true,
            onDragStart: (e: React.DragEvent) => {
              e.stopPropagation();
              setDraggedSectionKey(sectionKey);
              e.dataTransfer.effectAllowed = 'move';
            },
            onDragEnd: () => {
              setDraggedSectionKey(null);
              setDropSectionKey(null);
            },
          };

          return (
            <div
              key={sectionKey}
              onDragOver={(e) => {
                if (draggedSectionKey && draggedSectionKey !== sectionKey) {
                  e.preventDefault();
                  setDropSectionKey(sectionKey);
                }
              }}
              onDrop={(e) => {
                if (draggedSectionKey && draggedSectionKey !== sectionKey) {
                  e.preventDefault();
                  const fromIdx = layoutConfig.sectionOrder.indexOf(draggedSectionKey);
                  const toIdx = layoutConfig.sectionOrder.indexOf(sectionKey);
                  if (fromIdx !== -1 && toIdx !== -1) {
                    setLayoutConfig((prev) => ({
                      ...prev,
                      sectionOrder: reorderList(prev.sectionOrder, fromIdx, toIdx),
                    }));
                  }
                }
                setDraggedSectionKey(null);
                setDropSectionKey(null);
              }}
              className={`transition-opacity ${
                draggedSectionKey === sectionKey ? 'opacity-60' : 'opacity-100'
              } ${isSectionDropTarget ? 'ring-2 ring-inset ring-[#0099CC]' : ''}`}
            >
              <UniversalSection
                sectionKey={sectionKey}
                sectionIndex={visIdx}
                totalSections={visibleSections.length}
                layoutConfig={layoutConfig}
                guideContent={guideContent}
                onUpdateGuideContent={setGuideContent}
                checkedItems={checkedItems}
                onToggleCheck={handleToggleCheck}
                phaseNotes={phaseNotes}
                onUpdateNote={handleUpdateNote}
                editMode={editMode}
                showLayoutControls={showLayoutControls}
                onUpdateSectionSettings={(next) =>
                  setLayoutConfig((prev) => updateSectionSettings(prev, sectionKey, next))
                }
                onUpdateSectionBlocks={(next) =>
                  setLayoutConfig((prev) => updateSectionBlocks(prev, sectionKey, next))
                }
                onMoveSection={(dir) => moveVisibleSection(sectionKey, dir)}
                onHideSection={() => hideSection(sectionKey)}
                onDeleteSection={() => deleteSection(sectionKey)}
                onGroupIntoSection={(target) => handleGroupSectionInto(sectionKey, target)}
                onMoveBlockToSection={handleMoveBlockToSection}
                onToggleBlockWidth={handleToggleBlockWidth}
                onInsertCustomBlock={(kind) => handleInsertCustomBlock(sectionKey, kind)}
                onUpdateCustomBlock={handleUpdateCustomBlock}
                onDeleteCustomBlock={handleDeleteCustomBlock}
                sectionDragHandleProps={sectionDragHandleProps}
                activeDraggedBlock={activeDraggedBlock}
                onBlockDragStart={(blockKey, fromSection, fromIndex) =>
                  setActiveDraggedBlock({ blockKey, fromSection, fromIndex })
                }
                onBlockDragEnd={() => setActiveDraggedBlock(null)}
              />
            </div>
          );
        })}

        {showLayoutControls && !allSectionsHidden && (
          <div className="bg-[#F8FAFC] border-b border-slate-200 py-6">
            <div className={`${containerClass} mx-auto px-6 flex justify-center`}>
              <button
                type="button"
                onClick={() => handleCreateSection()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0077A3] bg-white hover:bg-[#E0F2FE]/50 border border-dashed border-[#0099CC] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderPlus className="w-4 h-4" aria-hidden="true" />
                Criar Nova Seção Personalizada
              </button>
            </div>
          </div>
        )}

        {allSectionsHidden && (
          <section className="py-24 px-6 text-center bg-[#F4F7FA]">
            <div className="max-w-md mx-auto">
              <p className="font-display text-lg font-bold text-[#0A1628] mb-2">
                {layoutConfig.sectionOrder.length === 0
                  ? 'Todas as seções foram deletadas do layout'
                  : 'Nenhuma seção visível no momento'}
              </p>
              <p className="text-sm text-slate-600 mb-6">
                Crie uma nova seção ou restaure as seções originais no painel de layout.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCreateSection()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0A1628] hover:bg-[#13294B] rounded-md transition-colors cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  Nova Seção
                </button>
                <button
                  type="button"
                  onClick={() => setIsLayoutDrawerOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  Ajustar Layout
                </button>
                <button
                  type="button"
                  onClick={handleResetLayout}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Restaurar Layout Padrão
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer
        footerContent={guideContent.footer}
        onUpdateFooter={(footer) => setGuideContent((prev) => ({ ...prev, footer }))}
        editMode={editMode}
        showLayoutControls={showLayoutControls}
        layoutConfig={layoutConfig}
      />

      <LayoutEditorDrawer
        isOpen={isLayoutDrawerOpen}
        onClose={() => setIsLayoutDrawerOpen(false)}
        layout={layoutConfig}
        onChangeLayout={setLayoutConfig}
        onResetLayout={handleResetLayout}
        customBlocks={guideContent.customBlocks ?? []}
        onCreateSection={() => handleCreateSection()}
        onInsertCustomBlock={handleInsertCustomBlock}
        onMoveBlockToSection={(blockKey, targetSection, targetIndex) =>
          handleMoveBlockToSection(blockKey, targetSection, targetIndex)
        }
        onDeleteCustomBlock={handleDeleteCustomBlock}
      />
    </div>
  );
}
