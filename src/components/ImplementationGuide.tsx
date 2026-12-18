import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  GripVertical,
  Plus,
  Search,
  Square,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_GUIDE_CONTENT,
  GuideContent,
  ImplementationPhase,
  RaciRow,
} from '../data/treGuideData';
import {
  ACCENT_THEMES,
  CARD_RADIUS_CLASSES,
  CONTROL_RADIUS_CLASSES,
  getSplitLayoutClasses,
  LayoutConfig,
  reorderList,
  SectionLayoutSettings,
  SectionSurface,
} from '../utils/layoutTheme';
import { stripRichText } from '../utils/richText';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { CardMoveControls } from './LayoutEditorDrawer';

interface ImplementationBlockViewProps {
  blockKey: 'implementation:header' | 'implementation:phases' | 'implementation:raci';
  implementationContent: GuideContent['implementation'];
  onUpdateImplementation: (next: GuideContent['implementation']) => void;
  checkedItems: Record<string, boolean>;
  onToggleCheck: (itemId: string) => void;
  phaseNotes: Record<string, string>;
  onUpdateNote: (phaseId: string, note: string) => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
  sectionSettings: SectionLayoutSettings;
  sectionSurface: SectionSurface;
  onDeleteThisBlock: () => void;
}

type RoleFilter = 'todos' | 'consultor' | 'gestor';

export function ImplementationBlockView({
  blockKey,
  implementationContent,
  onUpdateImplementation,
  checkedItems,
  onToggleCheck,
  phaseNotes,
  onUpdateNote,
  editMode,
  showLayoutControls,
  layoutConfig,
  sectionSettings,
  sectionSurface,
  onDeleteThisBlock,
}: ImplementationBlockViewProps) {
  const [activePhaseId, setActivePhaseId] = useState<string>(
    implementationContent.phases[0]?.id ?? ''
  );
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('todos');
  const [raciSearch, setRaciSearch] = useState<string>('');
  const [dragPhaseIdx, setDragPhaseIdx] = useState<number | null>(null);
  const [dragArmedPhaseIdx, setDragArmedPhaseIdx] = useState<number | null>(null);
  const [dragRaciIdx, setDragRaciIdx] = useState<number | null>(null);
  const [dragArmedRaciIdx, setDragArmedRaciIdx] = useState<number | null>(null);

  const cardRadius = CARD_RADIUS_CLASSES[layoutConfig.radius];
  const controlRadius = CONTROL_RADIUS_CLASSES[layoutConfig.radius];
  const accent = ACCENT_THEMES[layoutConfig.accent];
  const hasVisual = Boolean(implementationContent.imageUrl || editMode);
  const { textColClass, mediaColClass, showMedia } = getSplitLayoutClasses(
    sectionSettings.mediaPosition,
    sectionSettings.splitRatio,
    hasVisual
  );

  const activePhaseIndex = Math.max(
    0,
    implementationContent.phases.findIndex((phase) => phase.id === activePhaseId)
  );
  const activePhase: ImplementationPhase | undefined =
    implementationContent.phases[activePhaseIndex];

  const showEntry = implementationContent.showEntryCriteria !== false;
  const showExit = implementationContent.showExitCriteria !== false;
  const showTasks = implementationContent.showTasks !== false;
  const showDeliverables = implementationContent.showDeliverables !== false;
  const showRisks = implementationContent.showRisks !== false;
  const showChecklist = implementationContent.showChecklist !== false;
  const showNotes = implementationContent.showNotes !== false;
  const showPhaseVerificationSummary =
    implementationContent.showPhaseVerificationSummary !== false;
  const showPhaseProgressCounter =
    implementationContent.showPhaseProgressCounter !== false;
  const hasLeftCol = showTasks || showDeliverables || showRisks;
  const hasRightCol = showChecklist || showNotes;
  const hasHiddenPhaseParts =
    !showPhaseVerificationSummary ||
    !showEntry ||
    !showExit ||
    !showTasks ||
    !showDeliverables ||
    !showRisks ||
    !showChecklist ||
    !showNotes;

  type RaciColKey = keyof GuideContent['implementation']['raciColumns'];
  const raciColDefs: { key: RaciColKey; alignCenter?: boolean; first?: boolean }[] = [
    { key: 'milestone', first: true },
    { key: 'phase' },
    { key: 'consultorFuncional', alignCenter: true },
    { key: 'consultorTecnico', alignCenter: true },
    { key: 'gestorProjeto', alignCenter: true },
    { key: 'keyUserCliente', alignCenter: true },
  ];
  const hiddenRaciSet = new Set<RaciColKey>(
    (implementationContent.hiddenRaciCols ?? []) as RaciColKey[]
  );
  const visibleRaciCols = raciColDefs.filter((c) => !hiddenRaciSet.has(c.key));
  const hideRaciCol = (colKey: RaciColKey) => {
    if (visibleRaciCols.length <= 1) return;
    const next = Array.from(new Set([...hiddenRaciSet, colKey]));
    onUpdateImplementation({ ...implementationContent, hiddenRaciCols: next });
  };

  const updatePhase = (phaseIdx: number, patch: Partial<ImplementationPhase>) => {
    const phases = implementationContent.phases.map((p, idx) =>
      idx === phaseIdx ? { ...p, ...patch } : p
    );
    onUpdateImplementation({ ...implementationContent, phases });
  };

  const deletePhase = (phaseIdx: number) => {
    const remaining = implementationContent.phases.filter((_, idx) => idx !== phaseIdx);
    onUpdateImplementation({ ...implementationContent, phases: remaining });
    if (remaining.length > 0 && implementationContent.phases[phaseIdx]?.id === activePhase?.id) {
      setActivePhaseId(remaining[0].id);
    }
  };

  const addPhase = () => {
    const num = String(implementationContent.phases.length + 1).padStart(2, '0');
    const newId = `fase-${Date.now()}`;
    const newPhase: ImplementationPhase = {
      id: newId,
      number: num,
      shortTitle: `Nova Fase ${num}`,
      title: `${num}. Nova Fase de Implantação`,
      duration: 'Semana XX',
      objective: 'Descreva o objetivo central desta etapa da implantação.',
      entryCriteria: 'Pré-requisitos para iniciar esta fase.',
      exitCriteria: 'Critérios objetivos para aprovação e passagem de fase.',
      deliverables: ['Entregável principal da fase'],
      tasks: [
        {
          id: `t-${Date.now()}`,
          role: 'ambos',
          title: 'Nova atividade-chave',
          detail: 'Detalhamento da execução entre consultor e gestor.',
        },
      ],
      risks: [
        {
          risk: 'Risco potencial identificado',
          mitigation: 'Ação preventiva ou plano de mitigação.',
        },
      ],
      checklist: [
        {
          id: `c-${Date.now()}`,
          label: 'Item de verificação obrigatória',
          owner: 'Consultor',
        },
      ],
    };
    onUpdateImplementation({
      ...implementationContent,
      phases: [...implementationContent.phases, newPhase],
    });
    setActivePhaseId(newId);
  };

  const updateRaciRow = (rowIndex: number, patch: Partial<RaciRow>) => {
    const raciRows = implementationContent.raciRows.map((row, idx) =>
      idx === rowIndex ? { ...row, ...patch } : row
    );
    onUpdateImplementation({ ...implementationContent, raciRows });
  };

  const deleteRaciRow = (rowIndex: number) => {
    const raciRows = implementationContent.raciRows.filter((_, idx) => idx !== rowIndex);
    onUpdateImplementation({ ...implementationContent, raciRows });
  };

  const addRaciRow = () => {
    const nextRow: RaciRow = {
      milestone: 'Novo Marco / Entregável',
      phase: activePhase ? `Fase ${activePhase.number}` : 'Fase 01',
      consultorFuncional: 'R',
      consultorTecnico: 'C',
      gestorProjeto: 'A',
      keyUserCliente: 'I',
    };
    onUpdateImplementation({
      ...implementationContent,
      raciRows: [...implementationContent.raciRows, nextRow],
    });
  };

  const filteredTasks = activePhase
    ? activePhase.tasks.filter((task) => {
        if (roleFilter === 'todos') return true;
        return task.role === roleFilter || task.role === 'ambos';
      })
    : [];

  const filteredRaciWithIdx = implementationContent.raciRows
    .map((row, originalIndex) => ({ row, originalIndex }))
    .filter(({ row }) => {
      const query = raciSearch.trim().toLowerCase();
      if (!query) return true;
      return (
        stripRichText(row.milestone).toLowerCase().includes(query) ||
        stripRichText(row.phase).toLowerCase().includes(query)
      );
    });

  const phaseCheckedCount = activePhase
    ? activePhase.checklist.filter((item) => checkedItems[item.id]).length
    : 0;
  const phaseTotalCount = activePhase ? activePhase.checklist.length : 0;

  const renderHeaderBlock = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className={`${textColClass} flex flex-col justify-center`}>
            <EditableText
              as="p"
              allowEmpty
              placeholder="Adicionar subtítulo da seção..."
              value={implementationContent.kicker}
              onChange={(kicker) =>
                onUpdateImplementation({ ...implementationContent, kicker })
              }
              editMode={editMode}
              className={`text-xs font-semibold ${accent.text} tracking-wide mb-3 block`}
            />
            <EditableText
              as="h2"
              multiline
              value={implementationContent.title}
              onChange={(title) => onUpdateImplementation({ ...implementationContent, title })}
              editMode={editMode}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A1628] mb-5 block"
            />
            <EditableText
              as="p"
              multiline
              allowEmpty
              placeholder="Adicionar descrição da metodologia..."
              value={implementationContent.description}
              onChange={(description) =>
                onUpdateImplementation({ ...implementationContent, description })
              }
              editMode={editMode}
              className="text-base text-slate-600 leading-relaxed max-w-[65ch] mb-6 block"
            />

            {/* Role Filter Controls */}
            {implementationContent.showRoleFilter !== false ? (
              <div className="group/filter flex flex-wrap items-center gap-3">
                <EditableText
                  as="span"
                  value={implementationContent.filterLabel}
                  onChange={(filterLabel) =>
                    onUpdateImplementation({ ...implementationContent, filterLabel })
                  }
                  editMode={editMode}
                  className="text-xs font-semibold text-slate-600"
                />
                <div className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-md">
                  {(
                    [
                      { id: 'todos', label: 'Todos os Papéis' },
                      { id: 'consultor', label: 'Visão Consultor' },
                      { id: 'gestor', label: 'Visão Gestor' },
                    ] as const
                  ).map((tab) => {
                    const isSelected = roleFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setRoleFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[#0A1628] text-white'
                            : 'text-slate-600 hover:text-[#0A1628]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateImplementation({ ...implementationContent, showRoleFilter: false })
                  }
                  title="Remover barra de filtro de papéis"
                  aria-label="Remover barra de filtro de papéis"
                  className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                    showLayoutControls
                      ? 'opacity-100'
                      : 'opacity-0 group-hover/filter:opacity-100 focus-visible:opacity-100'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              showLayoutControls && (
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showRoleFilter: true })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0077A3] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Restaurar Filtro de Papéis
                  </button>
                </div>
              )
            )}
          </div>

          {showMedia && (
            <EditableImage
              src={implementationContent.imageUrl}
              defaultSrc={DEFAULT_GUIDE_CONTENT.implementation.imageUrl}
              alt="Gestor de projeto e consultor revisando o cronograma de implantação do sistema TRE"
              fallbackTitle="Workshop de Implantação TRE"
              onChangeSrc={(imageUrl) =>
                onUpdateImplementation({ ...implementationContent, imageUrl })
              }
              editMode={editMode}
              containerClassName={`${mediaColClass} ${cardRadius} border border-slate-200 min-h-[240px]`}
              className="w-full h-full lg:h-full object-cover"
            />
          )}
    </div>
  );

  const renderPhasesBlock = () => (
    <div>
      {/* Phase Navigation Strip */}
      <div className="mb-8">
          <div
            role="tablist"
            aria-label="Fases da implantação"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
          >
            {implementationContent.phases.map((phase, idx) => {
              const isSelected = phase.id === activePhase?.id;
              const done = phase.checklist.filter((c) => checkedItems[c.id]).length;
              const total = phase.checklist.length;
              const allDone = total > 0 && done === total;

              return (
                <div
                  key={phase.id}
                  draggable={showLayoutControls || dragArmedPhaseIdx === idx}
                  onDragStart={(e) => {
                    if (!showLayoutControls && dragArmedPhaseIdx !== idx) return;
                    e.stopPropagation();
                    setDragPhaseIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    if (dragPhaseIdx !== null) {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  }}
                  onDrop={(e) => {
                    if (dragPhaseIdx !== null && dragPhaseIdx !== idx) {
                      e.preventDefault();
                      e.stopPropagation();
                      onUpdateImplementation({
                        ...implementationContent,
                        phases: reorderList(implementationContent.phases, dragPhaseIdx, idx),
                      });
                    }
                    setDragPhaseIdx(null);
                    setDragArmedPhaseIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragPhaseIdx(null);
                    setDragArmedPhaseIdx(null);
                  }}
                  className={`group relative ${controlRadius} border transition-colors ${
                    isSelected
                      ? 'bg-[#0A1628] text-white border-[#0A1628]'
                      : `bg-white text-slate-800 border-slate-200 ${accent.borderHover}`
                  } ${dragPhaseIdx === idx ? 'opacity-60' : ''}`}
                >
                  <div
                    className={`px-3 pt-2.5 flex items-center justify-between gap-1 transition-opacity ${
                      showLayoutControls
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                    }`}
                  >
                    <span
                      onMouseDown={() => setDragArmedPhaseIdx(idx)}
                      onMouseUp={() => setDragArmedPhaseIdx(null)}
                      title="Arrastar fase"
                      className="text-[10px] font-mono opacity-60 cursor-grab inline-flex items-center gap-0.5"
                    >
                      <GripVertical className="w-3 h-3" aria-hidden="true" />
                      Mover
                    </span>
                    <div className="flex items-center gap-1">
                      <CardMoveControls
                        index={idx}
                        total={implementationContent.phases.length}
                        onMove={(dir) =>
                          onUpdateImplementation({
                            ...implementationContent,
                            phases: reorderList(
                              implementationContent.phases,
                              idx,
                              idx + dir
                            ),
                          })
                        }
                        darkSurface={isSelected}
                        label={phase.shortTitle}
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deletePhase(idx);
                        }}
                        title="Excluir fase"
                        aria-label={`Excluir fase ${phase.shortTitle}`}
                        className={`p-1 rounded border cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-400/60'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-300'
                        }`}
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActivePhaseId(phase.id)}
                    className="w-full text-left p-4 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5 pr-5">
                      <EditableText
                        as="span"
                        value={phase.number}
                        onChange={(number) => updatePhase(idx, { number })}
                        editMode={editMode}
                        insideInteractive
                        darkSurface={isSelected}
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isSelected ? 'text-[#38BDF8]' : 'text-[#0077A3]'
                        }`}
                      />
                      {showPhaseProgressCounter && (
                        <span className="group/counter inline-flex items-center gap-1">
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              allDone
                                ? isSelected
                                  ? 'text-emerald-300'
                                  : 'text-emerald-700 font-semibold'
                                : isSelected
                                  ? 'text-slate-300'
                                  : 'text-slate-500'
                            }`}
                          >
                            {done}/{total}
                          </span>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onUpdateImplementation({
                                ...implementationContent,
                                showPhaseProgressCounter: false,
                              });
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                onUpdateImplementation({
                                  ...implementationContent,
                                  showPhaseProgressCounter: false,
                                });
                              }
                            }}
                            title="Excluir contador das fases"
                            aria-label="Excluir contador de verificações nas fases"
                            className={`p-0.5 rounded transition-opacity cursor-pointer ${
                              isSelected
                                ? 'text-slate-400 hover:text-red-300'
                                : 'text-slate-400 hover:text-red-600'
                            } ${
                              showLayoutControls || editMode
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 group-hover/counter:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                          </span>
                        </span>
                      )}
                    </div>
                    <EditableText
                      as="p"
                      value={phase.shortTitle}
                      onChange={(shortTitle) => updatePhase(idx, { shortTitle })}
                      editMode={editMode}
                      insideInteractive
                      darkSurface={isSelected}
                      className="font-display text-sm font-bold leading-snug block"
                    />
                    <EditableText
                      as="p"
                      value={phase.duration}
                      onChange={(duration) => updatePhase(idx, { duration })}
                      editMode={editMode}
                      insideInteractive
                      darkSurface={isSelected}
                      className={`text-[11px] mt-1 tabular-nums block ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            {showLayoutControls && !showPhaseProgressCounter && (
              <button
                type="button"
                onClick={() =>
                  onUpdateImplementation({
                    ...implementationContent,
                    showPhaseProgressCounter: true,
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0077A3] border border-dashed border-slate-300 rounded-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Progresso das fases
              </button>
            )}
            <button
              type="button"
              onClick={addPhase}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Adicionar Fase
            </button>
          </div>
        </div>

        {/* Active Phase Detail Workspace */}
        {!activePhase ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-lg p-10 text-center">
            <p className="text-sm text-slate-600 mb-4">
              Nenhuma fase cadastrada no momento. Crie uma nova fase para estruturar o cronograma.
            </p>
            <button
              type="button"
              onClick={addPhase}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Adicionar Primeira Fase
            </button>
          </div>
        ) : (
          <div className={`bg-white border border-slate-200 ${cardRadius} overflow-hidden`}>
            {/* Phase Header */}
            <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="w-full">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#0077A3] tabular-nums">
                      Fase {activePhase.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <EditableText
                      as="span"
                      value={activePhase.duration}
                      onChange={(duration) => updatePhase(activePhaseIndex, { duration })}
                      editMode={editMode}
                      className="tabular-nums"
                    />
                    {showPhaseVerificationSummary && (
                      <span className="group/verif inline-flex items-center gap-1.5">
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {phaseCheckedCount} de {phaseTotalCount} verificações concluídas
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateImplementation({
                              ...implementationContent,
                              showPhaseVerificationSummary: false,
                            })
                          }
                          title="Excluir contador de verificações concluídas"
                          aria-label="Excluir contador de verificações concluídas"
                          className={`p-0.5 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                            showLayoutControls || editMode
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/verif:opacity-100 focus-visible:opacity-100'
                          }`}
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePhase(activePhaseIndex)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Excluir esta fase
                  </button>
                </div>
                <EditableText
                  as="h3"
                  multiline
                  value={activePhase.title}
                  onChange={(title) => updatePhase(activePhaseIndex, { title })}
                  editMode={editMode}
                  className="font-display text-2xl font-bold text-[#0A1628] block"
                />
                <EditableText
                  as="p"
                  multiline
                  value={activePhase.objective}
                  onChange={(objective) => updatePhase(activePhaseIndex, { objective })}
                  editMode={editMode}
                  className="text-sm sm:text-base text-slate-600 mt-2 max-w-[75ch] leading-relaxed block"
                />
              </div>
            </div>

            {/* Entry / Exit Gates */}
            {(showEntry || showExit) && (
              <div
                className={`grid grid-cols-1 ${
                  showEntry && showExit ? 'md:grid-cols-2 md:divide-x' : ''
                } border-b border-slate-200 divide-y md:divide-y-0 divide-slate-200 bg-[#F8FAFC]`}
              >
                {showEntry && (
                  <div className="group/entry p-6">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <EditableText
                        as="p"
                        value={
                          implementationContent.entryCriteriaTitle ??
                          DEFAULT_GUIDE_CONTENT.implementation.entryCriteriaTitle
                        }
                        onChange={(entryCriteriaTitle) =>
                          onUpdateImplementation({ ...implementationContent, entryCriteriaTitle })
                        }
                        editMode={editMode}
                        className="text-xs font-bold text-slate-500 uppercase tracking-wider block"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateImplementation({
                            ...implementationContent,
                            showEntryCriteria: false,
                          })
                        }
                        title="Excluir Critérios de Entrada"
                        aria-label="Excluir Critérios de Entrada"
                        className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer shrink-0 ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/entry:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <EditableText
                      as="p"
                      multiline
                      allowEmpty
                      placeholder="Adicionar critério de entrada..."
                      value={activePhase.entryCriteria}
                      onChange={(entryCriteria) => updatePhase(activePhaseIndex, { entryCriteria })}
                      editMode={editMode}
                      className="text-sm text-slate-800 leading-relaxed block"
                    />
                  </div>
                )}
                {showExit && (
                  <div className="group/exit p-6">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <EditableText
                        as="p"
                        value={
                          implementationContent.exitCriteriaTitle ??
                          DEFAULT_GUIDE_CONTENT.implementation.exitCriteriaTitle
                        }
                        onChange={(exitCriteriaTitle) =>
                          onUpdateImplementation({ ...implementationContent, exitCriteriaTitle })
                        }
                        editMode={editMode}
                        className="text-xs font-bold text-[#0077A3] uppercase tracking-wider block"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateImplementation({
                            ...implementationContent,
                            showExitCriteria: false,
                          })
                        }
                        title="Excluir Critérios de Saída"
                        aria-label="Excluir Critérios de Saída"
                        className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer shrink-0 ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/exit:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <EditableText
                      as="p"
                      multiline
                      allowEmpty
                      placeholder="Adicionar critério de saída..."
                      value={activePhase.exitCriteria}
                      onChange={(exitCriteria) => updatePhase(activePhaseIndex, { exitCriteria })}
                      editMode={editMode}
                      className="text-sm text-slate-800 leading-relaxed block"
                    />
                  </div>
                )}
              </div>
            )}

            {showLayoutControls && hasHiddenPhaseParts && (
              <div className="px-6 py-2.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium mr-1">Restaurar quadros ocultos:</span>
                {!showEntry && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showEntryCriteria: true })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Critérios Entrada
                  </button>
                )}
                {!showExit && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showExitCriteria: true })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Critérios Saída
                  </button>
                )}
                {!showTasks && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showTasks: true })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Atividades
                  </button>
                )}
                {!showDeliverables && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showDeliverables: true })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Entregáveis
                  </button>
                )}
                {!showRisks && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showRisks: true })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Riscos
                  </button>
                )}
                {!showChecklist && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showChecklist: true })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Checklist
                  </button>
                )}
                {!showNotes && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({ ...implementationContent, showNotes: true })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Anotações
                  </button>
                )}
                {!showPhaseVerificationSummary && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateImplementation({
                        ...implementationContent,
                        showPhaseVerificationSummary: true,
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] hover:border-[#0077A3] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Verificações concluídas
                  </button>
                )}
              </div>
            )}

            {/* Tasks + Deliverables + Risks */}
            {(hasLeftCol || hasRightCol) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              {/* Left cols: Activities & Deliverables */}
              {hasLeftCol && (
              <div className={`${hasRightCol ? 'lg:col-span-7' : 'lg:col-span-12'} p-6 sm:p-8 space-y-8`}>
                {showTasks && (
                <div className="group/tasks">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <EditableText
                      as="h4"
                      value={
                        implementationContent.tasksTitle ??
                        DEFAULT_GUIDE_CONTENT.implementation.tasksTitle
                      }
                      onChange={(tasksTitle) =>
                        onUpdateImplementation({ ...implementationContent, tasksTitle })
                      }
                      editMode={editMode}
                      className="font-display text-base font-bold text-[#0A1628]"
                    />
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 tabular-nums">
                        {filteredTasks.length} atividades
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextTasks = [
                            ...activePhase.tasks,
                            {
                              id: `task-${Date.now()}`,
                              role: (roleFilter === 'todos' ? 'ambos' : roleFilter) as
                                | 'consultor'
                                | 'gestor'
                                | 'ambos',
                              title: 'Nova atividade-chave',
                              detail: 'Clique para detalhar os procedimentos desta atividade.',
                            },
                          ];
                          updatePhase(activePhaseIndex, { tasks: nextTasks });
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0077A3] hover:text-[#005F82] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Adicionar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateImplementation({ ...implementationContent, showTasks: false })
                        }
                        title="Excluir quadro de atividades"
                        aria-label="Excluir quadro de atividades"
                        className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/tasks:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {filteredTasks.length === 0 ? (
                    <div className="py-6 border-t border-b border-slate-200 text-sm text-slate-500 text-center">
                      Nenhuma atividade para o filtro atual.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                      {filteredTasks.map((task) => {
                        const taskIdx = activePhase.tasks.findIndex((t) => t.id === task.id);
                        return (
                          <div
                            key={task.id}
                            className="group py-4 flex items-start justify-between gap-4"
                          >
                            <div className="flex-1 min-w-0">
                              <EditableText
                                as="p"
                                multiline
                                value={task.title}
                                onChange={(title) => {
                                  const nextTasks = activePhase.tasks.map((t, i) =>
                                    i === taskIdx ? { ...t, title } : t
                                  );
                                  updatePhase(activePhaseIndex, { tasks: nextTasks });
                                }}
                                editMode={editMode}
                                className="text-sm font-semibold text-slate-900 block"
                              />
                              <EditableText
                                as="p"
                                multiline
                                value={task.detail}
                                onChange={(detail) => {
                                  const nextTasks = activePhase.tasks.map((t, i) =>
                                    i === taskIdx ? { ...t, detail } : t
                                  );
                                  updatePhase(activePhaseIndex, { tasks: nextTasks });
                                }}
                                editMode={editMode}
                                className="text-sm text-slate-600 mt-1 leading-relaxed block"
                              />
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextRole: 'consultor' | 'gestor' | 'ambos' =
                                    task.role === 'consultor'
                                      ? 'gestor'
                                      : task.role === 'gestor'
                                        ? 'ambos'
                                        : 'consultor';
                                  const nextTasks = activePhase.tasks.map((t, i) =>
                                    i === taskIdx ? { ...t, role: nextRole } : t
                                  );
                                  updatePhase(activePhaseIndex, { tasks: nextTasks });
                                }}
                                title="Clique para alternar responsável"
                                className="text-xs font-medium text-[#0077A3] hover:underline whitespace-nowrap cursor-pointer mr-1"
                              >
                                {task.role === 'consultor'
                                  ? 'Consultor'
                                  : task.role === 'gestor'
                                    ? 'Gestor'
                                    : 'Consultor · Gestor'}
                              </button>
                              <div
                                className={`inline-flex items-center gap-0.5 transition-opacity ${
                                  showLayoutControls
                                    ? 'opacity-100'
                                    : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                                }`}
                              >
                                <button
                                  type="button"
                                  disabled={taskIdx <= 0}
                                  onClick={() =>
                                    updatePhase(activePhaseIndex, {
                                      tasks: reorderList(
                                        activePhase.tasks,
                                        taskIdx,
                                        taskIdx - 1
                                      ),
                                    })
                                  }
                                  title="Mover atividade para cima"
                                  aria-label={`Mover atividade ${task.title} para cima`}
                                  className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowUp className="w-3 h-3" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  disabled={taskIdx >= activePhase.tasks.length - 1}
                                  onClick={() =>
                                    updatePhase(activePhaseIndex, {
                                      tasks: reorderList(
                                        activePhase.tasks,
                                        taskIdx,
                                        taskIdx + 1
                                      ),
                                    })
                                  }
                                  title="Mover atividade para baixo"
                                  aria-label={`Mover atividade ${task.title} para baixo`}
                                  className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowDown className="w-3 h-3" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextTasks = activePhase.tasks.filter(
                                      (_, i) => i !== taskIdx
                                    );
                                    updatePhase(activePhaseIndex, { tasks: nextTasks });
                                  }}
                                  title="Excluir atividade"
                                  aria-label={`Excluir atividade ${task.title}`}
                                  className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                )}

                {/* Deliverables & Risks */}
                {(showDeliverables || showRisks) && (
                <div
                  className={`grid grid-cols-1 ${
                    showDeliverables && showRisks ? 'md:grid-cols-2' : ''
                  } gap-8`}
                >
                  {showDeliverables && (
                  <div className="group/delivs">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h4 className="font-display text-sm font-bold text-[#0A1628] uppercase tracking-wider flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-[#0077A3]" aria-hidden="true" />
                        <EditableText
                          value={
                            implementationContent.deliverablesTitle ??
                            DEFAULT_GUIDE_CONTENT.implementation.deliverablesTitle
                          }
                          onChange={(deliverablesTitle) =>
                            onUpdateImplementation({ ...implementationContent, deliverablesTitle })
                          }
                          editMode={editMode}
                        />
                      </h4>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updatePhase(activePhaseIndex, {
                              deliverables: [...activePhase.deliverables, 'Novo entregável da fase'],
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0077A3] hover:text-[#005F82] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Adicionar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateImplementation({
                              ...implementationContent,
                              showDeliverables: false,
                            })
                          }
                          title="Excluir bloco de entregáveis"
                          aria-label="Excluir bloco de entregáveis"
                          className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                            showLayoutControls
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/delivs:opacity-100 focus-visible:opacity-100'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <ul className="space-y-2.5">
                      {activePhase.deliverables.map((deliv, delivIdx) => (
                        <li
                          key={delivIdx}
                          className="group text-sm text-slate-700 flex items-start gap-2 leading-snug"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#0077A3] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <EditableText
                            as="span"
                            multiline
                            value={deliv}
                            onChange={(val) => {
                              const nextDelivs = activePhase.deliverables.map((d, i) =>
                                i === delivIdx ? val : d
                              );
                              updatePhase(activePhaseIndex, { deliverables: nextDelivs });
                            }}
                            editMode={editMode}
                            className="flex-1"
                          />
                          <div
                            className={`inline-flex items-center gap-0.5 shrink-0 transition-opacity ${
                              showLayoutControls
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={delivIdx === 0}
                              onClick={() =>
                                updatePhase(activePhaseIndex, {
                                  deliverables: reorderList(
                                    activePhase.deliverables,
                                    delivIdx,
                                    delivIdx - 1
                                  ),
                                })
                              }
                              title="Mover entregável para cima"
                              aria-label="Mover entregável para cima"
                              className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={delivIdx >= activePhase.deliverables.length - 1}
                              onClick={() =>
                                updatePhase(activePhaseIndex, {
                                  deliverables: reorderList(
                                    activePhase.deliverables,
                                    delivIdx,
                                    delivIdx + 1
                                  ),
                                })
                              }
                              title="Mover entregável para baixo"
                              aria-label="Mover entregável para baixo"
                              className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const nextDelivs = activePhase.deliverables.filter(
                                  (_, i) => i !== delivIdx
                                );
                                updatePhase(activePhaseIndex, { deliverables: nextDelivs });
                              }}
                              title="Excluir entregável"
                              aria-label="Excluir entregável"
                              className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  )}

                  {showRisks && (
                  <div className="group/risks">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h4 className="font-display text-sm font-bold text-[#0A1628] uppercase tracking-wider flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                        <EditableText
                          value={
                            implementationContent.risksTitle ??
                            DEFAULT_GUIDE_CONTENT.implementation.risksTitle
                          }
                          onChange={(risksTitle) =>
                            onUpdateImplementation({ ...implementationContent, risksTitle })
                          }
                          editMode={editMode}
                        />
                      </h4>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updatePhase(activePhaseIndex, {
                              risks: [
                                ...activePhase.risks,
                                {
                                  risk: 'Novo risco mapeado',
                                  mitigation: 'Ação recomendada de mitigação.',
                                },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0077A3] hover:text-[#005F82] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Adicionar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateImplementation({ ...implementationContent, showRisks: false })
                          }
                          title="Excluir bloco de riscos"
                          aria-label="Excluir bloco de riscos"
                          className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                            showLayoutControls
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/risks:opacity-100 focus-visible:opacity-100'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {activePhase.risks.map((r, riskIdx) => (
                        <div key={riskIdx} className="group relative text-sm pr-16">
                          <div
                            className={`absolute top-0 right-0 inline-flex items-center gap-0.5 transition-opacity ${
                              showLayoutControls
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={riskIdx === 0}
                              onClick={() =>
                                updatePhase(activePhaseIndex, {
                                  risks: reorderList(activePhase.risks, riskIdx, riskIdx - 1),
                                })
                              }
                              title="Mover risco para cima"
                              aria-label="Mover risco para cima"
                              className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={riskIdx >= activePhase.risks.length - 1}
                              onClick={() =>
                                updatePhase(activePhaseIndex, {
                                  risks: reorderList(activePhase.risks, riskIdx, riskIdx + 1),
                                })
                              }
                              title="Mover risco para baixo"
                              aria-label="Mover risco para baixo"
                              className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const nextRisks = activePhase.risks.filter((_, i) => i !== riskIdx);
                                updatePhase(activePhaseIndex, { risks: nextRisks });
                              }}
                              title="Excluir risco"
                              aria-label="Excluir risco"
                              className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <EditableText
                            as="p"
                            multiline
                            value={r.risk}
                            onChange={(risk) => {
                              const nextRisks = activePhase.risks.map((item, i) =>
                                i === riskIdx ? { ...item, risk } : item
                              );
                              updatePhase(activePhaseIndex, { risks: nextRisks });
                            }}
                            editMode={editMode}
                            className="font-semibold text-slate-900 block"
                          />
                          <EditableText
                            as="p"
                            multiline
                            value={r.mitigation}
                            onChange={(mitigation) => {
                              const nextRisks = activePhase.risks.map((item, i) =>
                                i === riskIdx ? { ...item, mitigation } : item
                              );
                              updatePhase(activePhaseIndex, { risks: nextRisks });
                            }}
                            editMode={editMode}
                            className="text-slate-600 mt-1 leading-relaxed block"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  )}
                </div>
                )}
              </div>
              )}

              {/* Right cols: Interactive Checklist & Phase Notes */}
              {hasRightCol && (
              <div
                id="checklist"
                className={`${hasLeftCol ? 'lg:col-span-5' : 'lg:col-span-12'} p-6 sm:p-8 bg-[#FAFBFD]`}
              >
                {showChecklist && (
                <div className="group/checklist">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className="font-display text-base font-bold text-[#0A1628]">
                    <EditableText
                      value={
                        implementationContent.checklistTitle ??
                        DEFAULT_GUIDE_CONTENT.implementation.checklistTitle
                      }
                      onChange={(checklistTitle) =>
                        onUpdateImplementation({ ...implementationContent, checklistTitle })
                      }
                      editMode={editMode}
                    />{' '}
                    · Fase {activePhase.number}
                  </h4>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-semibold text-[#0077A3] tabular-nums">
                      {phaseTotalCount > 0
                        ? Math.round((phaseCheckedCount / phaseTotalCount) * 100)
                        : 0}
                      %
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateImplementation({ ...implementationContent, showChecklist: false })
                      }
                      title="Excluir Checklist"
                      aria-label="Excluir Checklist"
                      className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                        showLayoutControls
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/checklist:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <EditableText
                  as="p"
                  multiline
                  allowEmpty
                  placeholder="Adicionar orientação do checklist..."
                  value={
                    implementationContent.checklistSubtitle ??
                    DEFAULT_GUIDE_CONTENT.implementation.checklistSubtitle
                  }
                  onChange={(checklistSubtitle) =>
                    onUpdateImplementation({ ...implementationContent, checklistSubtitle })
                  }
                  editMode={editMode}
                  className="text-xs text-slate-600 mb-5 block"
                />

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-6">
                  <div
                    className={`h-full ${accent.barBg} transition-all duration-200`}
                    style={{
                      width: `${
                        phaseTotalCount > 0 ? (phaseCheckedCount / phaseTotalCount) * 100 : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="space-y-2.5 mb-4">
                  {activePhase.checklist.map((item, itemIdx) => {
                    const isChecked = Boolean(checkedItems[item.id]);
                    return (
                      <div
                        key={item.id}
                        className={`group w-full p-3.5 rounded-md border transition-colors flex items-start gap-3 ${
                          isChecked
                            ? 'bg-white border-[#0099CC]/50 text-slate-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleCheck(item.id)}
                          aria-pressed={isChecked}
                          aria-label={`Marcar item: ${item.label}`}
                          className="shrink-0 mt-0.5 cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-[#0077A3]" aria-hidden="true" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" aria-hidden="true" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <EditableText
                            as="p"
                            multiline
                            value={item.label}
                            onChange={(label) => {
                              const nextChecklist = activePhase.checklist.map((c, i) =>
                                i === itemIdx ? { ...c, label } : c
                              );
                              updatePhase(activePhaseIndex, { checklist: nextChecklist });
                            }}
                            editMode={editMode}
                            className={`text-sm leading-snug block ${
                              isChecked
                                ? 'line-through text-slate-500'
                                : 'font-medium text-slate-800'
                            }`}
                          />
                          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                            <span>Responsável:</span>
                            <EditableText
                              as="span"
                              value={item.owner}
                              onChange={(owner) => {
                                const nextChecklist = activePhase.checklist.map((c, i) =>
                                  i === itemIdx ? { ...c, owner } : c
                                );
                                updatePhase(activePhaseIndex, { checklist: nextChecklist });
                              }}
                              editMode={editMode}
                            />
                          </div>
                        </div>
                        <div
                          className={`inline-flex items-center gap-0.5 shrink-0 transition-opacity ${
                            showLayoutControls
                              ? 'opacity-100'
                              : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            disabled={itemIdx === 0}
                            onClick={() =>
                              updatePhase(activePhaseIndex, {
                                checklist: reorderList(
                                  activePhase.checklist,
                                  itemIdx,
                                  itemIdx - 1
                                ),
                              })
                            }
                            title="Mover item para cima"
                            aria-label="Mover item do checklist para cima"
                            className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={itemIdx >= activePhase.checklist.length - 1}
                            onClick={() =>
                              updatePhase(activePhaseIndex, {
                                checklist: reorderList(
                                  activePhase.checklist,
                                  itemIdx,
                                  itemIdx + 1
                                ),
                              })
                            }
                            title="Mover item para baixo"
                            aria-label="Mover item do checklist para baixo"
                            className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextChecklist = activePhase.checklist.filter(
                                (_, i) => i !== itemIdx
                              );
                              updatePhase(activePhaseIndex, { checklist: nextChecklist });
                            }}
                            title="Excluir item do checklist"
                            aria-label={`Excluir item ${item.label}`}
                            className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextChecklist = [
                      ...activePhase.checklist,
                      {
                        id: `chk-${Date.now()}`,
                        label: 'Novo item de verificação',
                        owner: 'Consultor',
                      },
                    ];
                    updatePhase(activePhaseIndex, { checklist: nextChecklist });
                  }}
                  className="w-full mb-6 py-2 px-3 border border-dashed border-slate-300 hover:border-[#0077A3] rounded-md text-xs font-semibold text-[#0077A3] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer bg-white"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Adicionar Item ao Checklist
                </button>
                </div>
                )}

                {/* Project Notes per Phase */}
                {showNotes && (
                <div className={`group/notes ${showChecklist ? 'pt-5 border-t border-slate-200' : ''}`}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor={`note-${activePhase.id}`}
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
                    >
                      <EditableText
                        value={
                          implementationContent.notesTitle ??
                          DEFAULT_GUIDE_CONTENT.implementation.notesTitle
                        }
                        onChange={(notesTitle) =>
                          onUpdateImplementation({ ...implementationContent, notesTitle })
                        }
                        editMode={editMode}
                      />{' '}
                      · Fase {activePhase.number}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateImplementation({ ...implementationContent, showNotes: false })
                      }
                      title="Excluir campo de anotações"
                      aria-label="Excluir campo de anotações"
                      className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                        showLayoutControls
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/notes:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <textarea
                    id={`note-${activePhase.id}`}
                    rows={3}
                    value={phaseNotes[activePhase.id] ?? ''}
                    onChange={(e) => onUpdateNote(activePhase.id, e.target.value)}
                    placeholder="Registre pendências do cliente, datas acordadas ou observações da fase..."
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0099CC] focus:outline-none"
                  />
                </div>
                )}
              </div>
              )}
            </div>
            )}
          </div>
        )}
    </div>
  );

  const renderRaciBlock = () => (
    <div className={`group/block bg-white border border-slate-200 ${cardRadius} overflow-hidden`}>
          <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <EditableText
                as="h3"
                value={implementationContent.raciTitle}
                onChange={(raciTitle) =>
                  onUpdateImplementation({ ...implementationContent, raciTitle })
                }
                editMode={editMode}
                className="font-display text-xl font-bold text-[#0A1628] block"
              />
              <EditableText
                as="p"
                multiline
                value={implementationContent.raciSubtitle}
                onChange={(raciSubtitle) =>
                  onUpdateImplementation({ ...implementationContent, raciSubtitle })
                }
                editMode={editMode}
                className="text-sm text-slate-600 mt-1 block"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {implementationContent.showRaciSearch !== false ? (
                <div className="group/search relative w-full sm:w-64">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={raciSearch}
                    onChange={(e) => setRaciSearch(e.target.value)}
                    placeholder={
                      implementationContent.raciSearchPlaceholder ?? 'Filtrar marco ou fase...'
                    }
                    aria-label="Filtrar marcos da matriz RACI"
                    className="w-full pl-9 pr-8 py-2 text-sm bg-[#F4F7FA] border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0099CC] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setRaciSearch('');
                      onUpdateImplementation({ ...implementationContent, showRaciSearch: false });
                    }}
                    title="Remover campo de busca"
                    aria-label="Remover campo de busca da matriz RACI"
                    className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                      showLayoutControls
                        ? 'opacity-100'
                        : 'opacity-0 group-hover/search:opacity-100 focus-visible:opacity-100'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateImplementation({ ...implementationContent, showRaciSearch: true })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0077A3] border border-dashed border-slate-300 px-2.5 py-1.5 rounded-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Filtro
                </button>
              )}
              {hiddenRaciSet.size > 0 && showLayoutControls && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateImplementation({ ...implementationContent, hiddenRaciCols: [] })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0077A3] border border-dashed border-slate-300 px-2.5 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Colunas ({hiddenRaciSet.size})
                </button>
              )}
              <button
                type="button"
                onClick={addRaciRow}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Adicionar Linha
              </button>
              <button
                type="button"
                onClick={onDeleteThisBlock}
                title="Excluir tabela RACI"
                aria-label="Excluir tabela RACI"
                className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-300 rounded-md transition-opacity cursor-pointer whitespace-nowrap shrink-0 ${
                  showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/block:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Excluir Tabela
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-bold text-slate-600 uppercase tracking-wider">
                  {visibleRaciCols.map((col) => (
                    <th
                      key={col.key}
                      className={`group/col py-3.5 ${col.first ? 'px-6' : 'px-4'} ${
                        col.alignCenter ? 'text-center' : ''
                      } ${col.first ? '' : 'whitespace-nowrap'}`}
                    >
                      <div
                        className={`inline-flex items-center gap-1.5 ${
                          col.alignCenter ? 'justify-center' : ''
                        }`}
                      >
                        <EditableText
                          value={implementationContent.raciColumns[col.key]}
                          onChange={(val) =>
                            onUpdateImplementation({
                              ...implementationContent,
                              raciColumns: { ...implementationContent.raciColumns, [col.key]: val },
                            })
                          }
                          editMode={editMode}
                        />
                        {visibleRaciCols.length > 1 && (
                          <button
                            type="button"
                            onClick={() => hideRaciCol(col.key)}
                            title={`Excluir coluna ${implementationContent.raciColumns[col.key]}`}
                            aria-label={`Excluir coluna ${implementationContent.raciColumns[col.key]}`}
                            className={`p-0.5 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                              showLayoutControls
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/col:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredRaciWithIdx.length === 0 ? (
                  <tr>
                    <td
                      colSpan={visibleRaciCols.length + 1}
                      className="py-8 px-6 text-center text-slate-500"
                    >
                      Nenhum marco encontrado para o filtro informado.
                    </td>
                  </tr>
                ) : (
                  filteredRaciWithIdx.map(({ row, originalIndex }) => (
                    <tr
                      key={originalIndex}
                      draggable={(showLayoutControls || dragArmedRaciIdx === originalIndex) && !raciSearch.trim()}
                      onDragStart={(e) => {
                        if ((!showLayoutControls && dragArmedRaciIdx !== originalIndex) || raciSearch.trim()) return;
                        e.stopPropagation();
                        setDragRaciIdx(originalIndex);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (dragRaciIdx !== null) {
                          e.preventDefault();
                          e.stopPropagation();
                        }
                      }}
                      onDrop={(e) => {
                        if (dragRaciIdx !== null && dragRaciIdx !== originalIndex) {
                          e.preventDefault();
                          e.stopPropagation();
                          onUpdateImplementation({
                            ...implementationContent,
                            raciRows: reorderList(
                              implementationContent.raciRows,
                              dragRaciIdx,
                              originalIndex
                            ),
                          });
                        }
                        setDragRaciIdx(null);
                        setDragArmedRaciIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragRaciIdx(null);
                        setDragArmedRaciIdx(null);
                      }}
                      className={`group hover:bg-[#F8FAFC] transition-colors ${
                        dragRaciIdx === originalIndex ? 'opacity-50' : ''
                      }`}
                    >
                      {visibleRaciCols.map((col) => {
                        const cellVal = row[col.key];
                        if (col.key === 'milestone') {
                          return (
                            <td key={col.key} className="py-3.5 px-6 font-medium text-slate-900">
                              <EditableText
                                allowEmpty
                                placeholder="Marco..."
                                value={cellVal}
                                onChange={(milestone) =>
                                  updateRaciRow(originalIndex, { milestone })
                                }
                                editMode={editMode}
                              />
                            </td>
                          );
                        }
                        if (col.key === 'phase') {
                          return (
                            <td
                              key={col.key}
                              className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap"
                            >
                              <EditableText
                                allowEmpty
                                placeholder="Fase..."
                                value={cellVal}
                                onChange={(phase) => updateRaciRow(originalIndex, { phase })}
                                editMode={editMode}
                              />
                            </td>
                          );
                        }
                        return (
                          <td
                            key={col.key}
                            className={`py-3.5 px-4 text-center font-mono text-xs font-bold tabular-nums ${
                              cellVal === 'R'
                                ? 'text-[#0077A3]'
                                : cellVal === 'A'
                                  ? 'text-[#0A1628]'
                                  : 'text-slate-500'
                            }`}
                          >
                            <EditableText
                              allowEmpty
                              placeholder="-"
                              value={cellVal}
                              onChange={(val) => updateRaciRow(originalIndex, { [col.key]: val })}
                              editMode={editMode}
                            />
                          </td>
                        );
                      })}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div
                          className={`inline-flex items-center gap-0.5 transition-opacity ${
                            showLayoutControls
                              ? 'opacity-100'
                              : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                          }`}
                        >
                          {!raciSearch.trim() && (
                            <>
                              <span
                                onMouseDown={() => setDragArmedRaciIdx(originalIndex)}
                                onMouseUp={() => setDragArmedRaciIdx(null)}
                                title="Arrastar linha"
                                className="p-0.5 text-slate-400 hover:text-[#0077A3] cursor-grab active:cursor-grabbing"
                              >
                                <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                              <button
                                type="button"
                                disabled={originalIndex === 0}
                                onClick={() =>
                                  onUpdateImplementation({
                                    ...implementationContent,
                                    raciRows: reorderList(
                                      implementationContent.raciRows,
                                      originalIndex,
                                      originalIndex - 1
                                    ),
                                  })
                                }
                                title="Mover linha para cima"
                                aria-label={`Mover marco ${row.milestone} para cima`}
                                className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={originalIndex >= implementationContent.raciRows.length - 1}
                                onClick={() =>
                                  onUpdateImplementation({
                                    ...implementationContent,
                                    raciRows: reorderList(
                                      implementationContent.raciRows,
                                      originalIndex,
                                      originalIndex + 1
                                    ),
                                  })
                                }
                                title="Mover linha para baixo"
                                aria-label={`Mover marco ${row.milestone} para baixo`}
                                className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteRaciRow(originalIndex)}
                            title="Excluir linha RACI"
                            aria-label={`Excluir marco ${row.milestone}`}
                            className="p-1.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
  );

  const inner =
    blockKey === 'implementation:header'
      ? renderHeaderBlock()
      : blockKey === 'implementation:phases'
        ? renderPhasesBlock()
        : renderRaciBlock();

  if (sectionSurface === 'dark') {
    return (
      <div className={`bg-white text-slate-900 ${cardRadius} p-6 sm:p-8 border border-slate-200`}>
        {inner}
      </div>
    );
  }

  return inner;
}
