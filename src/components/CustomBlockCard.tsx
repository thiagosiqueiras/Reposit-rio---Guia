import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  GripVertical,
  Layers,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CustomContentBlock,
  CustomImageBlock,
  CustomQuadroBlock,
  CustomTableBlock,
  TableRowMeta,
} from '../data/treGuideData';
import {
  ACCENT_THEMES,
  CARD_RADIUS_CLASSES,
  CONTROL_RADIUS_CLASSES,
  LayoutConfig,
  reorderList,
} from '../utils/layoutTheme';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { CardMoveControls } from './LayoutEditorDrawer';

interface CustomBlockCardProps {
  block: CustomContentBlock;
  onUpdate: (next: CustomContentBlock) => void;
  onDelete: () => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
  darkSection?: boolean;
}

export function CustomBlockCard({
  block,
  onUpdate,
  onDelete,
  editMode,
  showLayoutControls,
  layoutConfig,
  darkSection = false,
}: CustomBlockCardProps) {
  if (block.kind === 'quadro') {
    return (
      <QuadroBlockView
        block={block}
        onUpdate={onUpdate}
        onDelete={onDelete}
        editMode={editMode}
        showLayoutControls={showLayoutControls}
        layoutConfig={layoutConfig}
      />
    );
  }
  if (block.kind === 'tabela') {
    return (
      <TableBlockView
        block={block}
        onUpdate={onUpdate}
        onDelete={onDelete}
        editMode={editMode}
        showLayoutControls={showLayoutControls}
        layoutConfig={layoutConfig}
        darkSection={darkSection}
      />
    );
  }
  return (
    <ImageBlockView
      block={block}
      onUpdate={onUpdate}
      onDelete={onDelete}
      editMode={editMode}
      showLayoutControls={showLayoutControls}
      layoutConfig={layoutConfig}
      darkSection={darkSection}
    />
  );
}

function QuadroBlockView({
  block,
  onUpdate,
  onDelete,
  editMode,
  showLayoutControls,
  layoutConfig,
}: {
  block: CustomQuadroBlock;
  onUpdate: (next: CustomQuadroBlock) => void;
  onDelete: () => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
}) {
  const [dragCardIdx, setDragCardIdx] = useState<number | null>(null);
  const [dragArmedCardIdx, setDragArmedCardIdx] = useState<number | null>(null);
  const cardRadius = CARD_RADIUS_CLASSES[layoutConfig.radius];
  const controlRadius = CONTROL_RADIUS_CLASSES[layoutConfig.radius];
  const accent = ACCENT_THEMES[layoutConfig.accent];

  const isDarkVariant = block.variant === 'dark';
  const isAccentVariant = block.variant === 'accent';

  const wrapperSurface = isDarkVariant
    ? 'bg-[#0F1F38] border-slate-800 text-white'
    : isAccentVariant
      ? 'bg-[#F0F9FF] border-[#BAE6FD] text-[#0A1628]'
      : 'bg-white border-slate-200 text-[#0A1628]';

  const innerCardSurface = isDarkVariant
    ? 'bg-[#0A1628]/80 border-slate-800 text-slate-100'
    : isAccentVariant
      ? 'bg-white border-[#BAE6FD] text-slate-900'
      : 'bg-[#F4F7FA] border-slate-200 text-slate-900';

  const colsClass =
    block.columns === 1
      ? 'grid-cols-1'
      : block.columns === 3
        ? 'grid-cols-1 md:grid-cols-3'
        : block.columns === 4
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          : 'grid-cols-1 md:grid-cols-2';

  const showToolbar = editMode || showLayoutControls;
  const widthClass = block.width === 'medium' ? 'max-w-4xl mx-auto' : 'w-full';

  return (
    <div id={block.id} className={`${widthClass} group/block border ${cardRadius} p-6 sm:p-8 ${wrapperSurface}`}>
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div className="min-w-0 flex-1">
          <EditableText
            as="h3"
            allowEmpty
            placeholder="Adicionar título do quadro..."
            value={block.title}
            onChange={(title) => onUpdate({ ...block, title })}
            editMode={editMode}
            darkSurface={isDarkVariant}
            className={`font-display text-xl font-bold block ${
              isDarkVariant ? 'text-white' : 'text-[#0A1628]'
            }`}
          />
          <EditableText
            as="p"
            multiline
            allowEmpty
            placeholder="Adicionar subtítulo ou observação do quadro..."
            value={block.subtitle}
            onChange={(subtitle) => onUpdate({ ...block, subtitle })}
            editMode={editMode}
            darkSurface={isDarkVariant}
            className={`text-sm mt-1 block ${isDarkVariant ? 'text-slate-300' : 'text-slate-600'}`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className={`flex flex-wrap items-center gap-2 transition-opacity ${
              showToolbar
                ? 'opacity-100'
                : 'opacity-0 group-hover/block:opacity-100 focus-within:opacity-100'
            }`}
          >
            <div
              className={`inline-flex items-center p-0.5 rounded border text-[11px] font-semibold ${
                isDarkVariant
                  ? 'border-slate-700 bg-[#0A1628]'
                  : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              {(
                [
                  { id: 'light', label: 'Claro' },
                  { id: 'accent', label: 'Destaque' },
                  { id: 'dark', label: 'Escuro' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ ...block, variant: opt.id })}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    block.variant === opt.id
                      ? isDarkVariant
                        ? 'bg-[#00B4D8] text-[#0A1628]'
                        : 'bg-[#0A1628] text-white'
                      : isDarkVariant
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div
              className={`inline-flex items-center p-0.5 rounded border text-[11px] font-mono font-semibold tabular-nums ${
                isDarkVariant
                  ? 'border-slate-700 bg-[#0A1628]'
                  : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              {([1, 2, 3, 4] as const).map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => onUpdate({ ...block, columns: col })}
                  title={`${col} coluna(s)`}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                    block.columns === col
                      ? isDarkVariant
                        ? 'bg-[#00B4D8] text-[#0A1628]'
                        : 'bg-[#0A1628] text-white'
                      : isDarkVariant
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {col} col
                </button>
              ))}
            </div>

            <div
              className={`inline-flex items-center p-0.5 rounded border text-[11px] font-semibold ${
                isDarkVariant
                  ? 'border-slate-700 bg-[#0A1628]'
                  : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              {(
                [
                  { id: 'full', label: '100%' },
                  { id: 'medium', label: 'Médio' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ ...block, width: opt.id })}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    (block.width ?? 'full') === opt.id
                      ? isDarkVariant
                        ? 'bg-[#00B4D8] text-[#0A1628]'
                        : 'bg-[#0A1628] text-white'
                      : isDarkVariant
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdate({
                  ...block,
                  cards: [
                    ...block.cards,
                    {
                      id: `card-${Date.now()}`,
                      kicker: `Item ${String(block.cards.length + 1).padStart(2, '0')}`,
                      title: 'Novo Cartão',
                      body: 'Clique para preencher o conteúdo deste cartão.',
                    },
                  ],
                })
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold ${
                isDarkVariant ? accent.primaryBtnOnDark : accent.primaryBtn
              } ${controlRadius} cursor-pointer whitespace-nowrap`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Cartão
            </button>
          </div>

          <button
            type="button"
            onClick={onDelete}
            title="Excluir quadro completo"
            aria-label="Excluir quadro"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-opacity cursor-pointer whitespace-nowrap ${
              isDarkVariant
                ? 'border-slate-700 text-slate-300 hover:text-red-300 hover:border-red-400/60'
                : 'border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 bg-white'
            } ${showToolbar ? 'opacity-100' : 'opacity-0 group-hover/block:opacity-100 focus-visible:opacity-100'}`}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Excluir Quadro</span>
          </button>
        </div>
      </div>

      {block.cards.length === 0 ? (
        <div
          className={`border border-dashed rounded-md p-6 text-center text-sm ${
            isDarkVariant ? 'border-slate-700 text-slate-400' : 'border-slate-300 text-slate-500'
          }`}
        >
          Nenhum cartão neste quadro.{' '}
          <button
            type="button"
            onClick={() =>
              onUpdate({
                ...block,
                cards: [
                  {
                    id: `card-${Date.now()}`,
                    kicker: 'Item 01',
                    title: 'Novo Cartão',
                    body: 'Clique para editar o conteúdo.',
                  },
                ],
              })
            }
            className="font-semibold text-[#0077A3] hover:underline cursor-pointer"
          >
            Adicionar primeiro cartão
          </button>
        </div>
      ) : (
        <div className={`grid ${colsClass} gap-4`}>
          {block.cards.map((card, idx) => (
            <div
              key={card.id}
              draggable={showLayoutControls || dragArmedCardIdx === idx}
              onDragStart={(e) => {
                if (!showLayoutControls && dragArmedCardIdx !== idx) return;
                e.stopPropagation();
                setDragCardIdx(idx);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                if (dragCardIdx !== null) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
              onDrop={(e) => {
                if (dragCardIdx !== null && dragCardIdx !== idx) {
                  e.preventDefault();
                  e.stopPropagation();
                  onUpdate({
                    ...block,
                    cards: reorderList(block.cards, dragCardIdx, idx),
                  });
                }
                setDragCardIdx(null);
                setDragArmedCardIdx(null);
              }}
              onDragEnd={() => {
                setDragCardIdx(null);
                setDragArmedCardIdx(null);
              }}
              className={`group/card relative p-5 border ${controlRadius} ${innerCardSurface} ${
                dragCardIdx === idx ? 'opacity-60' : ''
              }`}
            >
              <div
                className={`mb-2.5 flex items-center justify-between gap-1 pb-2 border-b border-slate-500/20 transition-opacity ${
                  showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/card:opacity-100 focus-within:opacity-100'
                }`}
              >
                <span
                  onMouseDown={() => setDragArmedCardIdx(idx)}
                  onMouseUp={() => setDragArmedCardIdx(null)}
                  title="Arrastar cartão"
                  className="inline-flex items-center gap-1 text-[11px] font-mono opacity-70 hover:opacity-100 cursor-grab active:cursor-grabbing select-none"
                >
                  <GripVertical className="w-3 h-3" aria-hidden="true" />
                  Mover
                </span>
                <div className="flex items-center gap-1">
                  <CardMoveControls
                    index={idx}
                    total={block.cards.length}
                    onMove={(dir) =>
                      onUpdate({
                        ...block,
                        cards: reorderList(block.cards, idx, idx + dir),
                      })
                    }
                    darkSurface={isDarkVariant}
                    label={card.title}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        ...block,
                        cards: block.cards.filter((_, i) => i !== idx),
                      })
                    }
                    title="Excluir cartão"
                    aria-label="Excluir cartão"
                    className={`p-1 rounded border cursor-pointer ${
                      isDarkVariant
                        ? 'border-slate-700 text-slate-400 hover:text-red-400'
                        : 'border-slate-200 bg-white text-slate-400 hover:text-red-600'
                    }`}
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <EditableText
                as="p"
                allowEmpty
                placeholder="Subtítulo..."
                value={card.kicker}
                onChange={(kicker) => {
                  const cards = block.cards.map((c, i) => (i === idx ? { ...c, kicker } : c));
                  onUpdate({ ...block, cards });
                }}
                editMode={editMode}
                darkSurface={isDarkVariant}
                className={`font-mono text-xs font-semibold mb-1 pr-6 block ${
                  isDarkVariant ? accent.textOnDark : accent.text
                }`}
              />
              <EditableText
                as="h4"
                multiline
                allowEmpty
                placeholder="Adicionar título..."
                value={card.title}
                onChange={(title) => {
                  const cards = block.cards.map((c, i) => (i === idx ? { ...c, title } : c));
                  onUpdate({ ...block, cards });
                }}
                editMode={editMode}
                darkSurface={isDarkVariant}
                className={`font-display text-base font-bold mb-1.5 pr-6 block ${
                  isDarkVariant ? 'text-white' : 'text-[#0A1628]'
                }`}
              />
              <EditableText
                as="p"
                multiline
                allowEmpty
                placeholder="Adicionar descrição..."
                value={card.body}
                onChange={(body) => {
                  const cards = block.cards.map((c, i) => (i === idx ? { ...c, body } : c));
                  onUpdate({ ...block, cards });
                }}
                editMode={editMode}
                darkSurface={isDarkVariant}
                className={`text-sm leading-relaxed block ${
                  isDarkVariant ? 'text-slate-300' : 'text-slate-600'
                }`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TableBlockView({
  block,
  onUpdate,
  onDelete,
  editMode,
  showLayoutControls,
  layoutConfig,
  darkSection,
}: {
  block: CustomTableBlock;
  onUpdate: (next: CustomTableBlock) => void;
  onDelete: () => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
  darkSection: boolean;
}) {
  const [dragRowIdx, setDragRowIdx] = useState<number | null>(null);
  const [dragArmedRowIdx, setDragArmedRowIdx] = useState<number | null>(null);
  const cardRadius = CARD_RADIUS_CLASSES[layoutConfig.radius];
  const controlRadius = CONTROL_RADIUS_CLASSES[layoutConfig.radius];
  const accent = ACCENT_THEMES[layoutConfig.accent];
  const isDark = (block.variant ?? (darkSection ? 'dark' : 'light')) === 'dark';
  const isCompact = Boolean(block.compact);

  const normalizedMeta: TableRowMeta[] = block.rows.map(
    (_, idx) => block.rowMeta?.[idx] ?? { isGroup: false, collapsed: false }
  );
  const hasGroups = normalizedMeta.some((m) => m.isGroup);

  const addColumn = () => {
    const colNum = block.headers.length + 1;
    onUpdate({
      ...block,
      headers: [...block.headers, `Coluna ${colNum}`],
      rows: block.rows.map((row, idx) => [
        ...row,
        normalizedMeta[idx]?.isGroup ? '' : 'Novo valor',
      ]),
    });
  };

  const deleteColumn = (colIdx: number) => {
    if (block.headers.length <= 1) return;
    const nextGroupedByCol =
      block.groupedByCol === colIdx
        ? null
        : typeof block.groupedByCol === 'number' && block.groupedByCol > colIdx
          ? block.groupedByCol - 1
          : block.groupedByCol;
    onUpdate({
      ...block,
      headers: block.headers.filter((_, i) => i !== colIdx),
      rows: block.rows.map((row) => row.filter((_, i) => i !== colIdx)),
      groupedByCol: nextGroupedByCol,
    });
  };

  const moveColumn = (colIdx: number, direction: -1 | 1) => {
    const target = colIdx + direction;
    if (target < 0 || target >= block.headers.length) return;
    let nextGroupedByCol = block.groupedByCol;
    if (block.groupedByCol === colIdx) {
      nextGroupedByCol = target;
    } else if (block.groupedByCol === target) {
      nextGroupedByCol = colIdx;
    }
    onUpdate({
      ...block,
      headers: reorderList(block.headers, colIdx, target),
      rows: block.rows.map((row) => reorderList(row, colIdx, target)),
      groupedByCol: nextGroupedByCol,
    });
  };

  const addRow = () => {
    const emptyRow = block.headers.map((_, i) => (i === 0 ? 'Novo item' : 'Valor'));
    onUpdate({
      ...block,
      rows: [...block.rows, emptyRow],
      rowMeta: [...normalizedMeta, { isGroup: false, collapsed: false }],
    });
  };

  const addGroupRow = () => {
    const groupRow = block.headers.map((_, i) => (i === 0 ? 'Novo Agrupador de Linhas' : ''));
    if (!hasGroups && block.rows.length > 0) {
      onUpdate({
        ...block,
        rows: [groupRow, ...block.rows],
        rowMeta: [{ isGroup: true, collapsed: false }, ...normalizedMeta],
        groupedByCol: null,
      });
      return;
    }
    onUpdate({
      ...block,
      rows: [...block.rows, groupRow],
      rowMeta: [...normalizedMeta, { isGroup: true, collapsed: false }],
      groupedByCol: null,
    });
  };

  const addRowInGroup = (groupRowIdx: number) => {
    let insertAt = block.rows.length;
    for (let i = groupRowIdx + 1; i < block.rows.length; i++) {
      if (normalizedMeta[i]?.isGroup) {
        insertAt = i;
        break;
      }
    }
    const emptyRow = block.headers.map((_, i) => (i === 0 ? 'Novo item' : 'Valor'));
    const nextRows = [...block.rows];
    nextRows.splice(insertAt, 0, emptyRow);
    const nextMeta = [...normalizedMeta];
    nextMeta[groupRowIdx] = { ...nextMeta[groupRowIdx], collapsed: false };
    nextMeta.splice(insertAt, 0, { isGroup: false, collapsed: false });
    onUpdate({
      ...block,
      rows: nextRows,
      rowMeta: nextMeta,
    });
  };

  const toggleGroupCollapse = (rowIdx: number) => {
    const nextMeta = normalizedMeta.map((m, idx) =>
      idx === rowIdx ? { ...m, collapsed: !m.collapsed } : m
    );
    onUpdate({
      ...block,
      rowMeta: nextMeta,
    });
  };

  const ungroupAll = () => {
    const dataRows: string[][] = [];
    const dataMeta: TableRowMeta[] = [];
    block.rows.forEach((row, idx) => {
      if (!normalizedMeta[idx]?.isGroup) {
        dataRows.push(row);
        dataMeta.push({ isGroup: false, collapsed: false });
      }
    });
    onUpdate({
      ...block,
      rows: dataRows,
      rowMeta: dataMeta,
      groupedByCol: null,
    });
  };

  const groupByColumn = (colIdx: number) => {
    if (block.groupedByCol === colIdx) {
      ungroupAll();
      return;
    }
    const dataRows = block.rows.filter((_, idx) => !normalizedMeta[idx]?.isGroup);
    const buckets = new Map<string, string[][]>();
    for (const row of dataRows) {
      const rawKey = (row[colIdx] ?? '').trim();
      const groupLabel = rawKey || 'Sem categoria';
      const list = buckets.get(groupLabel) ?? [];
      list.push(row);
      buckets.set(groupLabel, list);
    }
    const nextRows: string[][] = [];
    const nextMeta: TableRowMeta[] = [];
    for (const [label, groupRows] of buckets.entries()) {
      const headerRow = block.headers.map((_, i) => (i === 0 ? label : ''));
      nextRows.push(headerRow);
      nextMeta.push({ isGroup: true, collapsed: false });
      for (const r of groupRows) {
        nextRows.push(r);
        nextMeta.push({ isGroup: false, collapsed: false });
      }
    }
    onUpdate({
      ...block,
      rows: nextRows,
      rowMeta: nextMeta,
      groupedByCol: colIdx,
    });
  };

  const deleteRow = (rowIdx: number) => {
    onUpdate({
      ...block,
      rows: block.rows.filter((_, i) => i !== rowIdx),
      rowMeta: normalizedMeta.filter((_, i) => i !== rowIdx),
    });
  };

  const reorderRowsWithMeta = (fromIdx: number, toIdx: number) => {
    onUpdate({
      ...block,
      rows: reorderList(block.rows, fromIdx, toIdx),
      rowMeta: reorderList(normalizedMeta, fromIdx, toIdx),
      groupedByCol: null,
    });
  };

  const updateCell = (rowIdx: number, colIdx: number, value: string) => {
    const rows = block.rows.map((r, ri) =>
      ri === rowIdx ? r.map((cell, ci) => (ci === colIdx ? value : cell)) : r
    );
    onUpdate({ ...block, rows });
  };

  let activeGroupIdx: number | null = null;
  let activeGroupCollapsed = false;
  const groupChildCounts: Record<number, number> = {};
  const rowContexts = block.rows.map((_, idx) => {
    const isGroup = Boolean(normalizedMeta[idx]?.isGroup);
    if (isGroup) {
      activeGroupIdx = idx;
      activeGroupCollapsed = Boolean(normalizedMeta[idx]?.collapsed);
      groupChildCounts[idx] = 0;
      return { isGroup: true, hidden: false, belongsToGroup: false };
    }
    if (activeGroupIdx !== null) {
      groupChildCounts[activeGroupIdx] = (groupChildCounts[activeGroupIdx] ?? 0) + 1;
    }
    return {
      isGroup: false,
      hidden: activeGroupCollapsed,
      belongsToGroup: activeGroupIdx !== null,
    };
  });

  const showToolbar = editMode || showLayoutControls;
  const cellPad = isCompact ? 'py-2 px-3 first:pl-5' : 'py-3.5 px-4 first:pl-6';
  const childCellPad = isCompact ? 'py-2 px-3 first:pl-8' : 'py-3.5 px-4 first:pl-10';

  return (
    <div
      id={block.id}
      className={`group/block border ${cardRadius} overflow-hidden ${
        isDark ? 'bg-[#0F1F38] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div
        className={`p-6 sm:p-8 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div className="min-w-0 flex-1">
          <EditableText
            as="h3"
            allowEmpty
            placeholder="Adicionar título da tabela..."
            value={block.title}
            onChange={(title) => onUpdate({ ...block, title })}
            editMode={editMode}
            darkSurface={isDark}
            className={`font-display text-xl font-bold block ${
              isDark ? 'text-white' : 'text-[#0A1628]'
            }`}
          />
          <EditableText
            as="p"
            multiline
            allowEmpty
            placeholder="Adicionar descrição da tabela..."
            value={block.subtitle}
            onChange={(subtitle) => onUpdate({ ...block, subtitle })}
            editMode={editMode}
            darkSurface={isDark}
            className={`text-sm mt-1 block ${isDark ? 'text-slate-300' : 'text-slate-600'}`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className={`inline-flex items-center gap-2 transition-opacity ${
              showToolbar
                ? 'opacity-100'
                : 'opacity-0 group-hover/block:opacity-100 focus-within:opacity-100'
            }`}
          >
            <div
              className={`inline-flex items-center p-0.5 rounded border text-[11px] font-semibold ${
                isDark ? 'border-slate-700 bg-[#0A1628]' : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              {(
                [
                  { id: 'light', label: 'Clara' },
                  { id: 'dark', label: 'Escura' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ ...block, variant: opt.id })}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    (block.variant ?? (darkSection ? 'dark' : 'light')) === opt.id
                      ? isDark
                        ? 'bg-[#00B4D8] text-[#0A1628]'
                        : 'bg-[#0A1628] text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onUpdate({ ...block, compact: !isCompact })}
              className={`px-2.5 py-1.5 text-[11px] font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                isCompact
                  ? isDark
                    ? 'bg-[#00B4D8] text-[#0A1628] border-[#00B4D8]'
                    : 'bg-[#0A1628] text-white border-[#0A1628]'
                  : isDark
                    ? 'border-slate-700 bg-[#0A1628] text-slate-300 hover:text-white'
                    : 'border-slate-200 bg-[#F8FAFC] text-slate-600 hover:text-slate-900'
              }`}
            >
              {isCompact ? 'Compacta' : 'Normal'}
            </button>
          </div>

          <button
            type="button"
            onClick={addGroupRow}
            title="Inserir agrupador de linhas"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border ${controlRadius} transition-colors cursor-pointer whitespace-nowrap ${
              isDark
                ? 'border-slate-700 bg-[#0A1628] text-[#38BDF8] hover:border-[#38BDF8]'
                : 'border-slate-300 bg-white text-[#0077A3] hover:border-[#0077A3]'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
            Agrupador
          </button>

          {hasGroups && (
            <button
              type="button"
              onClick={ungroupAll}
              title="Remover todos os agrupadores mantendo as linhas"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border ${controlRadius} transition-colors cursor-pointer whitespace-nowrap ${
                isDark
                  ? 'border-slate-700 bg-[#0A1628] text-slate-300 hover:text-white'
                  : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900'
              }`}
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Desagrupar
            </button>
          )}

          <button
            type="button"
            onClick={addColumn}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border ${controlRadius} transition-colors cursor-pointer whitespace-nowrap ${
              isDark
                ? 'border-slate-700 bg-[#0A1628] text-slate-200 hover:border-[#38BDF8]'
                : 'border-slate-300 bg-white text-slate-700 hover:border-[#0077A3]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Coluna
          </button>
          <button
            type="button"
            onClick={addRow}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold ${
              isDark ? accent.primaryBtnOnDark : accent.primaryBtn
            } ${controlRadius} transition-colors cursor-pointer whitespace-nowrap`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Linha
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Excluir tabela"
            aria-label="Excluir tabela"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-opacity cursor-pointer whitespace-nowrap ${
              isDark
                ? 'border-slate-700 text-slate-300 hover:text-red-300 hover:border-red-400/60'
                : 'border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 bg-white'
            } ${showToolbar ? 'opacity-100' : 'opacity-0 group-hover/block:opacity-100 focus-visible:opacity-100'}`}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Excluir Tabela</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse tabular-nums">
          <thead>
            <tr
              className={`border-b text-xs font-bold uppercase tracking-wider ${
                isDark
                  ? 'border-slate-800 bg-[#0A1628]/70 text-slate-300'
                  : 'border-slate-200 bg-[#F8FAFC] text-slate-600'
              }`}
            >
              {block.headers.map((header, colIdx) => {
                const isGroupedByThisCol = block.groupedByCol === colIdx;
                return (
                  <th key={colIdx} className={`group/col ${cellPad}`}>
                    <div className="flex items-center justify-between gap-1.5">
                      <EditableText
                        allowEmpty
                        placeholder="Coluna..."
                        value={header}
                        onChange={(val) => {
                          const headers = block.headers.map((h, i) => (i === colIdx ? val : h));
                          onUpdate({ ...block, headers });
                        }}
                        editMode={editMode}
                        darkSurface={isDark}
                      />
                      <div className="inline-flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => groupByColumn(colIdx)}
                          title={
                            isGroupedByThisCol
                              ? `Desagrupar linhas de "${header}"`
                              : `Agrupar linhas por "${header}"`
                          }
                          aria-label={
                            isGroupedByThisCol
                              ? `Desagrupar linhas de ${header}`
                              : `Agrupar linhas por ${header}`
                          }
                          className={`p-1 rounded transition-all cursor-pointer ${
                            isGroupedByThisCol
                              ? isDark
                                ? 'bg-[#00B4D8] text-[#0A1628] opacity-100'
                                : 'bg-[#0077A3] text-white opacity-100'
                              : isDark
                                ? 'text-slate-400 hover:text-[#38BDF8] opacity-65 group-hover/col:opacity-100'
                                : 'text-slate-400 hover:text-[#0077A3] opacity-65 group-hover/col:opacity-100'
                          }`}
                        >
                          <Layers className="w-3 h-3" aria-hidden="true" />
                        </button>
                        {block.headers.length > 1 && (
                          <div
                            className={`inline-flex items-center gap-0.5 transition-opacity ${
                              showToolbar
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/col:opacity-100 focus-within:opacity-100'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={colIdx === 0}
                              onClick={() => moveColumn(colIdx, -1)}
                              title="Mover coluna para esquerda"
                              aria-label={`Mover coluna ${header} para esquerda`}
                              className="p-0.5 rounded text-slate-400 hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={colIdx >= block.headers.length - 1}
                              onClick={() => moveColumn(colIdx, 1)}
                              title="Mover coluna para direita"
                              aria-label={`Mover coluna ${header} para direita`}
                              className="p-0.5 rounded text-slate-400 hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteColumn(colIdx)}
                              title="Excluir coluna"
                              aria-label={`Excluir coluna ${header}`}
                              className={`p-1 rounded cursor-pointer ${
                                isDark
                                  ? 'text-slate-400 hover:text-red-400'
                                  : 'text-slate-400 hover:text-red-600'
                              }`}
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </th>
                );
              })}
              <th className="py-3 px-4 text-right whitespace-nowrap w-28">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y text-sm ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
            {block.rows.length === 0 ? (
              <tr>
                <td
                  colSpan={block.headers.length + 1}
                  className={`py-8 px-6 text-center ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                >
                  Tabela sem linhas. Clique em &ldquo;+ Linha&rdquo; ou &ldquo;+ Agrupador&rdquo; para começar.
                </td>
              </tr>
            ) : (
              block.rows.map((row, rowIdx) => {
                const ctx = rowContexts[rowIdx];
                if (ctx.hidden) return null;

                if (ctx.isGroup) {
                  const isCollapsed = Boolean(normalizedMeta[rowIdx]?.collapsed);
                  const childCount = groupChildCounts[rowIdx] ?? 0;

                  return (
                    <tr
                      key={rowIdx}
                      draggable={showLayoutControls || dragArmedRowIdx === rowIdx}
                      onDragStart={(e) => {
                        if (!showLayoutControls && dragArmedRowIdx !== rowIdx) return;
                        e.stopPropagation();
                        setDragRowIdx(rowIdx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (dragRowIdx !== null) {
                          e.preventDefault();
                          e.stopPropagation();
                        }
                      }}
                      onDrop={(e) => {
                        if (dragRowIdx !== null && dragRowIdx !== rowIdx) {
                          e.preventDefault();
                          e.stopPropagation();
                          reorderRowsWithMeta(dragRowIdx, rowIdx);
                        }
                        setDragRowIdx(null);
                        setDragArmedRowIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragRowIdx(null);
                        setDragArmedRowIdx(null);
                      }}
                      className={`group/row transition-colors ${
                        isDark
                          ? 'bg-[#0B223D] text-white hover:bg-[#102E52]'
                          : 'bg-[#F0F7FC] text-[#0A1628] hover:bg-[#E4F1FA]'
                      } ${dragRowIdx === rowIdx ? 'opacity-50' : ''}`}
                    >
                      <td
                        colSpan={block.headers.length}
                        className={`${isCompact ? 'py-2 px-3 first:pl-5' : 'py-3 px-4 first:pl-6'}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggleGroupCollapse(rowIdx)}
                            title={isCollapsed ? 'Expandir grupo' : 'Recolher grupo'}
                            aria-label={isCollapsed ? 'Expandir grupo' : 'Recolher grupo'}
                            aria-expanded={!isCollapsed}
                            className={`p-1 rounded transition-colors cursor-pointer shrink-0 ${
                              isDark
                                ? 'text-[#38BDF8] hover:bg-[#13294B]'
                                : 'text-[#0077A3] hover:bg-white'
                            }`}
                          >
                            {isCollapsed ? (
                              <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                          <div className="font-display font-bold text-sm tracking-tight min-w-0">
                            <EditableText
                              as="span"
                              allowEmpty
                              placeholder="Nome do agrupador..."
                              value={row[0] ?? ''}
                              onChange={(val) => updateCell(rowIdx, 0, val)}
                              editMode={editMode}
                              darkSurface={isDark}
                            />
                          </div>
                          <span
                            className={`font-mono text-[11px] font-medium shrink-0 ${
                              isDark ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            · {childCount} {childCount === 1 ? 'linha' : 'linhas'}
                          </span>
                        </div>
                      </td>
                      <td
                        className={`${isCompact ? 'py-2 px-3' : 'py-3 px-4'} text-right align-middle whitespace-nowrap`}
                      >
                        <div
                          className={`inline-flex items-center gap-1 transition-opacity ${
                            showToolbar
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/row:opacity-100 focus-within:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => addRowInGroup(rowIdx)}
                            title="Adicionar linha neste grupo"
                            aria-label="Adicionar linha neste agrupador"
                            className={`p-1 rounded cursor-pointer ${
                              isDark
                                ? 'text-[#38BDF8] hover:bg-[#13294B]'
                                : 'text-[#0077A3] hover:bg-white'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span
                            onMouseDown={() => setDragArmedRowIdx(rowIdx)}
                            onMouseUp={() => setDragArmedRowIdx(null)}
                            title="Arrastar agrupador"
                            className="p-0.5 text-slate-400 cursor-grab active:cursor-grabbing"
                          >
                            <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <button
                            type="button"
                            disabled={rowIdx === 0}
                            onClick={() => reorderRowsWithMeta(rowIdx, rowIdx - 1)}
                            title="Mover agrupador para cima"
                            aria-label="Mover agrupador para cima"
                            className="p-1 rounded text-slate-400 hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={rowIdx >= block.rows.length - 1}
                            onClick={() => reorderRowsWithMeta(rowIdx, rowIdx + 1)}
                            title="Mover agrupador para baixo"
                            aria-label="Mover agrupador para baixo"
                            className="p-1 rounded text-slate-400 hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRow(rowIdx)}
                            title="Excluir agrupador"
                            aria-label="Excluir agrupador"
                            className={`p-1 rounded cursor-pointer ${
                              isDark
                                ? 'text-slate-400 hover:text-red-400'
                                : 'text-slate-400 hover:text-red-600'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={rowIdx}
                    draggable={showLayoutControls || dragArmedRowIdx === rowIdx}
                    onDragStart={(e) => {
                      if (!showLayoutControls && dragArmedRowIdx !== rowIdx) return;
                      e.stopPropagation();
                      setDragRowIdx(rowIdx);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragOver={(e) => {
                      if (dragRowIdx !== null) {
                        e.preventDefault();
                        e.stopPropagation();
                      }
                    }}
                    onDrop={(e) => {
                      if (dragRowIdx !== null && dragRowIdx !== rowIdx) {
                        e.preventDefault();
                        e.stopPropagation();
                        reorderRowsWithMeta(dragRowIdx, rowIdx);
                      }
                      setDragRowIdx(null);
                      setDragArmedRowIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragRowIdx(null);
                      setDragArmedRowIdx(null);
                    }}
                    className={`group/row transition-colors ${
                      isDark ? 'hover:bg-[#132746]/50' : 'hover:bg-[#F8FAFC]'
                    } ${dragRowIdx === rowIdx ? 'opacity-50' : ''}`}
                  >
                    {block.headers.map((_, colIdx) => (
                      <td
                        key={colIdx}
                        className={`${ctx.belongsToGroup ? childCellPad : cellPad} align-top ${
                          colIdx === 0
                            ? isDark
                              ? 'font-semibold text-white'
                              : 'font-semibold text-slate-900'
                            : isDark
                              ? 'text-slate-300'
                              : 'text-slate-700'
                        }`}
                      >
                        <EditableText
                          as="span"
                          multiline
                          allowEmpty
                          placeholder="Vazio..."
                          value={row[colIdx] ?? ''}
                          onChange={(val) => updateCell(rowIdx, colIdx, val)}
                          editMode={editMode}
                          darkSurface={isDark}
                        />
                      </td>
                    ))}
                    <td
                      className={`${isCompact ? 'py-2 px-3' : 'py-3.5 px-4'} text-right align-top whitespace-nowrap`}
                    >
                      <div
                        className={`inline-flex items-center gap-1 transition-opacity ${
                          showToolbar
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/row:opacity-100 focus-within:opacity-100'
                        }`}
                      >
                        <span
                          onMouseDown={() => setDragArmedRowIdx(rowIdx)}
                          onMouseUp={() => setDragArmedRowIdx(null)}
                          title="Arrastar linha"
                          className="p-0.5 text-slate-400 cursor-grab active:cursor-grabbing"
                        >
                          <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <button
                          type="button"
                          disabled={rowIdx === 0}
                          onClick={() => reorderRowsWithMeta(rowIdx, rowIdx - 1)}
                          title="Mover linha para cima"
                          aria-label="Mover linha para cima"
                          className="p-1 rounded text-slate-400 hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={rowIdx >= block.rows.length - 1}
                          onClick={() => reorderRowsWithMeta(rowIdx, rowIdx + 1)}
                          title="Mover linha para baixo"
                          aria-label="Mover linha para baixo"
                          className="p-1 rounded text-slate-400 hover:text-[#0099CC] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRow(rowIdx)}
                          title="Excluir linha"
                          aria-label="Excluir linha da tabela"
                          className={`p-1 rounded cursor-pointer ${
                            isDark
                              ? 'text-slate-400 hover:text-red-400'
                              : 'text-slate-400 hover:text-red-600'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ImageBlockView({
  block,
  onUpdate,
  onDelete,
  editMode,
  showLayoutControls,
  layoutConfig,
  darkSection,
}: {
  block: CustomImageBlock;
  onUpdate: (next: CustomImageBlock) => void;
  onDelete: () => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
  darkSection: boolean;
}) {
  const cardRadius = CARD_RADIUS_CLASSES[layoutConfig.radius];
  const isDark = darkSection;
  const showToolbar = editMode || showLayoutControls;

  const aspectClass =
    block.aspect === 'wide'
      ? 'aspect-[21/9]'
      : block.aspect === 'auto'
        ? 'min-h-[240px] max-h-[620px]'
        : 'aspect-video';

  const alignClass =
    block.width === 'medium'
      ? (block.align ?? 'center') === 'left'
        ? 'max-w-3xl mr-auto'
        : (block.align ?? 'center') === 'right'
          ? 'max-w-3xl ml-auto'
          : 'max-w-3xl mx-auto'
      : 'w-full';

  return (
    <div
      id={block.id}
      className={`group/block border ${cardRadius} p-6 sm:p-8 ${
        isDark ? 'bg-[#0F1F38] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-5">
        <div className="min-w-0 flex-1">
          <EditableText
            as="h3"
            allowEmpty
            placeholder="Adicionar título da imagem..."
            value={block.title}
            onChange={(title) => onUpdate({ ...block, title })}
            editMode={editMode}
            darkSurface={isDark}
            className={`font-display text-xl font-bold block ${
              isDark ? 'text-white' : 'text-[#0A1628]'
            }`}
          />
          <EditableText
            as="p"
            multiline
            allowEmpty
            placeholder="Adicionar legenda ou descrição..."
            value={block.caption}
            onChange={(caption) => onUpdate({ ...block, caption })}
            editMode={editMode}
            darkSurface={isDark}
            className={`text-sm mt-1 block ${isDark ? 'text-slate-300' : 'text-slate-600'}`}
          />
          {editMode && (
            <label className="mt-2 flex items-center gap-2 text-[11px] opacity-80 max-w-md">
              <span className="shrink-0">Texto Alt:</span>
              <input
                type="text"
                value={block.alt}
                onChange={(e) => onUpdate({ ...block, alt: e.target.value })}
                placeholder="Descrição acessível da imagem..."
                className={`flex-1 min-w-0 px-2 py-0.5 rounded border text-xs focus:outline-none ${
                  isDark
                    ? 'bg-[#0A1628] border-slate-700 text-slate-200 focus:border-[#38BDF8]'
                    : 'bg-[#F8FAFC] border-slate-300 text-slate-800 focus:border-[#0099CC]'
                }`}
              />
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className={`inline-flex flex-wrap items-center gap-2 transition-opacity ${
              showToolbar
                ? 'opacity-100'
                : 'opacity-0 group-hover/block:opacity-100 focus-within:opacity-100'
            }`}
          >
            <div
              className={`inline-flex items-center p-0.5 rounded border text-[11px] font-semibold ${
                isDark ? 'border-slate-700 bg-[#0A1628]' : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              {(
                [
                  { id: 'video', label: '16:9' },
                  { id: 'wide', label: 'Larga' },
                  { id: 'auto', label: 'Auto' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ ...block, aspect: opt.id })}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    block.aspect === opt.id
                      ? isDark
                        ? 'bg-[#00B4D8] text-[#0A1628]'
                        : 'bg-[#0A1628] text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div
              className={`inline-flex items-center p-0.5 rounded border text-[11px] font-semibold ${
                isDark ? 'border-slate-700 bg-[#0A1628]' : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              {(
                [
                  { id: 'full', label: '100%' },
                  { id: 'medium', label: 'Média' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ ...block, width: opt.id })}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    block.width === opt.id
                      ? isDark
                        ? 'bg-[#00B4D8] text-[#0A1628]'
                        : 'bg-[#0A1628] text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {block.width === 'medium' && (
              <div
                className={`inline-flex items-center p-0.5 rounded border text-[11px] font-semibold ${
                  isDark ? 'border-slate-700 bg-[#0A1628]' : 'border-slate-200 bg-[#F8FAFC]'
                }`}
              >
                {(
                  [
                    { id: 'left', label: 'Esq.' },
                    { id: 'center', label: 'Centro' },
                    { id: 'right', label: 'Dir.' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ ...block, align: opt.id })}
                    className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                      (block.align ?? 'center') === opt.id
                        ? isDark
                          ? 'bg-[#00B4D8] text-[#0A1628]'
                          : 'bg-[#0A1628] text-white'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onDelete}
            title="Excluir bloco de imagem"
            aria-label="Excluir bloco de imagem"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-opacity cursor-pointer whitespace-nowrap ${
              isDark
                ? 'border-slate-700 text-slate-300 hover:text-red-300 hover:border-red-400/60'
                : 'border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 bg-white'
            } ${showToolbar ? 'opacity-100' : 'opacity-0 group-hover/block:opacity-100 focus-visible:opacity-100'}`}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Excluir Imagem</span>
          </button>
        </div>
      </div>

      <div className={alignClass}>
        <EditableImage
          src={block.src}
          defaultSrc=""
          alt={block.alt || block.title || 'Imagem do Guia TRE'}
          fallbackTitle={block.title || 'Imagem do Guia TRE'}
          onChangeSrc={(src) => onUpdate({ ...block, src })}
          editMode={editMode}
          darkSurface={isDark}
          showEmptyUpload
          allowPresetPicker
          containerClassName={`${aspectClass} w-full ${cardRadius} border ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
          className={
            block.aspect === 'auto'
              ? 'w-full h-auto max-h-[620px] object-contain mx-auto'
              : 'w-full h-full object-cover'
          }
        />
      </div>
    </div>
  );
}
