import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bold,
  Check,
  Link2,
  List,
  ListOrdered,
  Palette,
  RemoveFormatting,
  Unlink,
  X,
} from 'lucide-react';
import {
  hasRichList,
  normalizeColorToHex,
  populateEditorFromRichText,
  renderRichText,
  RICH_TEXT_COLORS,
  sanitizeLinkUrl,
  serializeEditorToRichText,
  stripRichText,
} from '../utils/richText';

interface EditableTextProps {
  value: string;
  onChange: (value: string) => void;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'code' | 'div';
  multiline?: boolean;
  className?: string;
  editMode?: boolean;
  insideInteractive?: boolean;
  darkSurface?: boolean;
  allowEmpty?: boolean;
  placeholder?: string;
  ariaLabel?: string;
}

export function EditableText({
  value,
  onChange,
  as: Tag = 'span',
  multiline = false,
  className = '',
  editMode = false,
  insideInteractive = false,
  darkSurface = false,
  allowEmpty = false,
  placeholder = 'Clique para editar...',
  ariaLabel,
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isBoldActive, setIsBoldActive] = useState(false);
  const [isOrderedListActive, setIsOrderedListActive] = useState(false);
  const [isUnorderedListActive, setIsUnorderedListActive] = useState(false);
  const [hasListInEditor, setHasListInEditor] = useState(false);
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [customColor, setCustomColor] = useState<string>('#0077A3');
  const [linkEditorOpen, setLinkEditorOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [toolbarPos, setToolbarPos] = useState<{
    top: number;
    left: number;
    placeBelow: boolean;
  } | null>(null);

  const editorRef = useRef<HTMLElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const linkInputRef = useRef<HTMLInputElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isColorInputOpenRef = useRef<boolean>(false);

  const canClickToEdit = !insideInteractive || editMode;

  const updateToolbarPosition = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const toolbarWidth = 490;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - toolbarWidth - 12));
    const placeBelow = rect.top < 110;
    const top = placeBelow ? rect.bottom + 8 : rect.top - 8;
    setToolbarPos({ top, left, placeBelow });
  }, []);

  const findAnchorInNode = useCallback(
    (node: Node | null): HTMLAnchorElement | null => {
      const root = editorRef.current;
      let curr: Node | null = node;
      while (curr && curr !== root) {
        if (curr.nodeType === Node.ELEMENT_NODE && (curr as HTMLElement).tagName === 'A') {
          return curr as HTMLAnchorElement;
        }
        curr = curr.parentNode;
      }
      return null;
    },
    []
  );

  const syncSelectionState = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (el.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
        const anchor = findAnchorInNode(range.startContainer) ?? findAnchorInNode(range.endContainer);
        setActiveHref(anchor ? sanitizeLinkUrl(anchor.getAttribute('href')) : null);
      }
    } else {
      setActiveHref(null);
    }
    setHasListInEditor(Boolean(el.querySelector('ol, ul')));
    try {
      setIsBoldActive(document.queryCommandState('bold'));
      setIsOrderedListActive(document.queryCommandState('insertOrderedList'));
      setIsUnorderedListActive(document.queryCommandState('insertUnorderedList'));
      const col = normalizeColorToHex(String(document.queryCommandValue('foreColor') ?? ''));
      setActiveColor(col);
      if (col) setCustomColor(col);
    } catch {
      // Ignore browser queryCommand errors on unmounted nodes
    }
  }, [findAnchorInNode]);

  useEffect(() => {
    if (!isEditing) return;
    const el = editorRef.current;
    if (!el) return;

    setLinkEditorOpen(false);
    setLinkError(null);
    populateEditorFromRichText(el, value, multiline);
    el.focus();

    const range = document.createRange();
    range.selectNodeContents(el);
    if (multiline || hasRichList(value) || value.includes('\n')) {
      range.collapse(false);
    }
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
      savedRangeRef.current = range.cloneRange();
    }

    updateToolbarPosition();
    syncSelectionState();

    const handleReposition = () => updateToolbarPosition();
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [isEditing, multiline, updateToolbarPosition, syncSelectionState]);

  useEffect(() => {
    if (linkEditorOpen) {
      window.requestAnimationFrame(() => {
        linkInputRef.current?.focus();
        linkInputRef.current?.select();
      });
    }
  }, [linkEditorOpen]);

  const commit = useCallback(() => {
    const el = editorRef.current;
    setIsEditing(false);
    setLinkEditorOpen(false);
    setLinkError(null);
    isColorInputOpenRef.current = false;
    savedRangeRef.current = null;
    if (!el) return;

    const next = serializeEditorToRichText(el, multiline);
    if (next !== value) {
      if (allowEmpty) {
        onChange(next);
      } else {
        const plain = stripRichText(next).trim();
        onChange(plain.length > 0 ? next : value);
      }
    }
  }, [allowEmpty, multiline, onChange, value]);

  const cancel = useCallback(() => {
    isColorInputOpenRef.current = false;
    savedRangeRef.current = null;
    setLinkEditorOpen(false);
    setLinkError(null);
    setIsEditing(false);
  }, []);

  const findEnclosingBlock = useCallback((node: Node | null): HTMLElement | null => {
    const root = editorRef.current;
    if (!root) return null;
    let curr: Node | null = node;
    while (curr && curr !== root) {
      if (curr.nodeType === Node.ELEMENT_NODE) {
        const tag = (curr as HTMLElement).tagName;
        if (tag === 'LI' || tag === 'DIV' || tag === 'P') {
          return curr as HTMLElement;
        }
      }
      curr = curr.parentNode;
    }
    return null;
  }, []);

  const isBlockOrBrNode = (node: Node): boolean => {
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    const tag = (node as HTMLElement).tagName;
    return tag === 'BR' || tag === 'DIV' || tag === 'P' || tag === 'OL' || tag === 'UL' || tag === 'LI';
  };

  const selectCurrentLineAtRange = useCallback(
    (range: Range): Range => {
      const root = editorRef.current;
      if (!root) return range;

      const scope: HTMLElement = findEnclosingBlock(range.startContainer) ?? root;
      const children = Array.from(scope.childNodes);
      if (children.length === 0) return range;

      let anchorIdx = 0;
      if (range.startContainer === scope) {
        anchorIdx = Math.min(range.startOffset, children.length);
      } else {
        let topChild: Node | null = range.startContainer;
        while (topChild && topChild.parentNode !== scope) {
          topChild = topChild.parentNode;
        }
        const foundIdx = topChild ? children.indexOf(topChild as ChildNode) : -1;
        anchorIdx = foundIdx >= 0 ? foundIdx : 0;
      }

      // If cursor sits right after a <br> / block boundary at scope level, inspect forward
      if (
        range.startContainer === scope &&
        anchorIdx > 0 &&
        anchorIdx === children.length &&
        isBlockOrBrNode(children[anchorIdx - 1])
      ) {
        return range;
      }

      let startIdx = anchorIdx;
      while (startIdx > 0 && !isBlockOrBrNode(children[startIdx - 1])) {
        startIdx -= 1;
      }

      let endIdx =
        range.startContainer === scope &&
        anchorIdx < children.length &&
        isBlockOrBrNode(children[anchorIdx])
          ? anchorIdx
          : anchorIdx + (range.startContainer === scope ? 0 : 1);

      while (endIdx < children.length && !isBlockOrBrNode(children[endIdx])) {
        endIdx += 1;
      }

      const lineRange = document.createRange();
      lineRange.setStart(scope, startIdx);
      lineRange.setEnd(scope, endIdx);
      return lineRange;
    },
    [findEnclosingBlock]
  );

  const ensureSelectionForFormatting = useCallback(() => {
    const el = editorRef.current;
    if (!el) return false;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return false;

    if (
      savedRangeRef.current &&
      el.contains(savedRangeRef.current.commonAncestorContainer)
    ) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }

    if (sel.rangeCount === 0 || !el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      const fullRange = document.createRange();
      fullRange.selectNodeContents(el);
      sel.removeAllRanges();
      sel.addRange(fullRange);
      return true;
    }

    const currentRange = sel.getRangeAt(0);
    if (currentRange.collapsed) {
      const lineRange = selectCurrentLineAtRange(currentRange);
      if (!lineRange.collapsed) {
        sel.removeAllRanges();
        sel.addRange(lineRange);
        savedRangeRef.current = lineRange.cloneRange();
      }
    }
    return true;
  }, [selectCurrentLineAtRange]);

  const restoreSelectionForList = useCallback(() => {
    const el = editorRef.current;
    if (!el) return false;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return false;

    if (
      savedRangeRef.current &&
      el.contains(savedRangeRef.current.commonAncestorContainer)
    ) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
      return true;
    }

    const endRange = document.createRange();
    endRange.selectNodeContents(el);
    endRange.collapse(false);
    sel.removeAllRanges();
    sel.addRange(endRange);
    return true;
  }, []);

  const handleToggleBold = useCallback(() => {
    if (!ensureSelectionForFormatting()) return;
    document.execCommand('bold', false);
    syncSelectionState();
    updateToolbarPosition();
  }, [ensureSelectionForFormatting, syncSelectionState, updateToolbarPosition]);

  const handleApplyColor = useCallback(
    (hex: string) => {
      if (!ensureSelectionForFormatting()) return;
      try {
        document.execCommand('styleWithCSS', false, 'true');
      } catch {
        // Fallback for browsers ignoring styleWithCSS
      }
      document.execCommand('foreColor', false, hex);
      setCustomColor(hex);
      syncSelectionState();
      updateToolbarPosition();
    },
    [ensureSelectionForFormatting, syncSelectionState, updateToolbarPosition]
  );

  const handleToggleList = useCallback(
    (kind: 'ol' | 'ul') => {
      if (!restoreSelectionForList()) return;
      document.execCommand(kind === 'ol' ? 'insertOrderedList' : 'insertUnorderedList', false);
      syncSelectionState();
      updateToolbarPosition();
    },
    [restoreSelectionForList, syncSelectionState, updateToolbarPosition]
  );

  const handleOpenLinkEditor = useCallback(() => {
    const el = editorRef.current;
    if (el) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      }
    }
    setLinkDraft(activeHref ?? 'https://');
    setLinkError(null);
    setLinkEditorOpen((prev) => !prev);
  }, [activeHref]);

  const handleApplyLink = useCallback(() => {
    const safeUrl = sanitizeLinkUrl(linkDraft);
    if (!safeUrl) {
      setLinkError('Informe uma URL válida (https://..., mailto: ou #seção).');
      return;
    }

    const el = editorRef.current;
    if (!el) return;
    el.focus();

    if (!(el.textContent ?? '').trim()) {
      const anchor = document.createElement('a');
      anchor.setAttribute('href', safeUrl);
      anchor.style.textDecoration = 'underline';
      anchor.style.color = '#0077A3';
      anchor.appendChild(document.createTextNode(safeUrl));
      el.textContent = '';
      el.appendChild(anchor);
      const r = document.createRange();
      r.selectNodeContents(anchor);
      const s = window.getSelection();
      s?.removeAllRanges();
      s?.addRange(r);
    } else if (ensureSelectionForFormatting()) {
      document.execCommand('createLink', false, safeUrl);
      const anchors = el.querySelectorAll('a');
      anchors.forEach((a) => {
        const verified = sanitizeLinkUrl(a.getAttribute('href'));
        if (verified) {
          a.setAttribute('href', verified);
          a.style.textDecoration = 'underline';
        }
      });
    }

    setLinkError(null);
    setLinkEditorOpen(false);
    syncSelectionState();
    updateToolbarPosition();
  }, [ensureSelectionForFormatting, linkDraft, syncSelectionState, updateToolbarPosition]);

  const handleRemoveLink = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();

    if (
      savedRangeRef.current &&
      el.contains(savedRangeRef.current.commonAncestorContainer)
    ) {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(savedRangeRef.current);
      const anchor =
        findAnchorInNode(savedRangeRef.current.startContainer) ??
        findAnchorInNode(savedRangeRef.current.endContainer);
      if (anchor && savedRangeRef.current.collapsed) {
        const r = document.createRange();
        r.selectNodeContents(anchor);
        sel?.removeAllRanges();
        sel?.addRange(r);
      }
    }

    document.execCommand('unlink', false);
    setLinkEditorOpen(false);
    setLinkError(null);
    syncSelectionState();
    updateToolbarPosition();
  }, [findAnchorInNode, syncSelectionState, updateToolbarPosition]);

  const handleClearFormat = useCallback(() => {
    if (!ensureSelectionForFormatting()) return;
    document.execCommand('unlink', false);
    document.execCommand('removeFormat', false);
    const el = editorRef.current;
    if (el) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (range.toString() === el.textContent) {
          const plain = el.innerText;
          populateEditorFromRichText(el, multiline ? plain : plain.replace(/\r?\n/g, ' '), multiline);
          const nextRange = document.createRange();
          nextRange.selectNodeContents(el);
          sel.removeAllRanges();
          sel.addRange(nextRange);
        }
      }
    }
    setLinkEditorOpen(false);
    setLinkError(null);
    syncSelectionState();
    updateToolbarPosition();
  }, [ensureSelectionForFormatting, multiline, syncSelectionState, updateToolbarPosition]);

  const handleToolbarBlur = useCallback(
    (e: React.FocusEvent<HTMLDivElement>) => {
      if (isColorInputOpenRef.current) return;
      const nextFocus = e.relatedTarget as Node | null;
      if (
        nextFocus &&
        (toolbarRef.current?.contains(nextFocus) || editorRef.current?.contains(nextFocus))
      ) {
        return;
      }
      commit();
    },
    [commit]
  );

  const handleStartEdit = (e: React.MouseEvent) => {
    if (!canClickToEdit) return;
    e.preventDefault();
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (!insideInteractive) return;
    e.preventDefault();
    e.stopPropagation();
    setIsEditing(true);
  };

  if (isEditing) {
    const editSurfaceClasses = darkSurface
      ? 'bg-[#0F1F38] text-white ring-2 ring-[#38BDF8]'
      : 'bg-[#F0F9FF] text-[#0A1628] ring-2 ring-[#0099CC]';

    const allowBlockEnter =
      !insideInteractive &&
      (multiline ||
        isOrderedListActive ||
        isUnorderedListActive ||
        hasListInEditor ||
        value.includes('\n'));

    const EditTag =
      !insideInteractive && (Tag === 'p' || Tag === 'span') ? 'div' : Tag;

    const inlineFixClass =
      Tag === 'span' && !allowBlockEnter
        ? 'inline-block min-w-[4ch]'
        : Tag === 'code'
          ? 'inline-block min-w-[4ch]'
          : 'w-full block';

    return (
      <>
        <EditTag
          ref={(node: HTMLElement | null) => {
            editorRef.current = node;
          }}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline={allowBlockEnter}
          aria-label={ariaLabel || 'Editar e formatar texto'}
          data-placeholder={placeholder}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
          onDragStart={(e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onMouseUp={syncSelectionState}
          onKeyUp={syncSelectionState}
          onInput={() => {
            syncSelectionState();
            updateToolbarPosition();
          }}
          onPaste={(e: React.ClipboardEvent) => {
            e.preventDefault();
            const plain = e.clipboardData.getData('text/plain');
            const clean = allowBlockEnter ? plain : plain.replace(/\r?\n+/g, ' ');
            document.execCommand('insertText', false, clean);
            syncSelectionState();
          }}
          onBlur={(e: React.FocusEvent) => {
            if (isColorInputOpenRef.current) return;
            const nextFocus = e.relatedTarget as Node | null;
            if (nextFocus && toolbarRef.current?.contains(nextFocus)) {
              return;
            }
            commit();
          }}
          onKeyDown={(e: React.KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
              e.preventDefault();
              handleToggleBold();
              return;
            }
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !insideInteractive) {
              e.preventDefault();
              handleOpenLinkEditor();
              return;
            }
            if (e.key === 'Escape') {
              e.preventDefault();
              cancel();
              return;
            }
            if (e.key === 'Enter') {
              if (e.metaKey || e.ctrlKey) {
                e.preventDefault();
                commit();
                return;
              }
              if (!allowBlockEnter && !e.shiftKey) {
                e.preventDefault();
                commit();
              }
            }
          }}
          className={`${inlineFixClass} rounded px-1.5 py-0.5 focus:outline-none whitespace-pre-wrap [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1 [&_li]:my-0.5 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:italic ${editSurfaceClasses} ${className}`}
        />

        {toolbarPos &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              ref={toolbarRef}
              role="toolbar"
              aria-label="Formatação de texto"
              onBlur={handleToolbarBlur}
              style={{
                position: 'fixed',
                top: toolbarPos.top,
                left: toolbarPos.left,
                transform: toolbarPos.placeBelow ? undefined : 'translateY(-100%)',
                zIndex: 9999,
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
              }}
              className="flex flex-col gap-1.5 px-2.5 py-2 rounded-lg bg-white border border-slate-300 shadow-lg text-slate-800 max-w-[94vw]"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleToggleBold}
                  title="Negrito (Ctrl+B) — selecione um trecho ou posicione na linha desejada"
                  aria-label="Negrito"
                  aria-pressed={isBoldActive}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    isBoldActive
                      ? 'bg-[#0A1628] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" aria-hidden="true" />
                  Negrito
                </button>

                {!insideInteractive && (
                  <>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleToggleList('ol')}
                      title="Lista numerada (1, 2, 3)"
                      aria-label="Lista numerada"
                      aria-pressed={isOrderedListActive}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isOrderedListActive
                          ? 'bg-[#0A1628] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
                      1, 2, 3
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleToggleList('ul')}
                      title="Lista com marcadores"
                      aria-label="Lista com marcadores"
                      aria-pressed={isUnorderedListActive}
                      className={`p-1.5 rounded transition-colors cursor-pointer ${
                        isUnorderedListActive
                          ? 'bg-[#0A1628] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}

                <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

                <div className="flex items-center gap-1" role="group" aria-label="Cores do texto">
                  {RICH_TEXT_COLORS.map((preset) => {
                    const isActive = activeColor === preset.hex;
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleApplyColor(preset.hex)}
                        title={`Cor: ${preset.label}`}
                        aria-label={`Aplicar cor ${preset.label}`}
                        className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                          isActive
                            ? 'ring-2 ring-offset-1 ring-[#0077A3] scale-110 border-slate-900'
                            : preset.hex === '#FFFFFF'
                              ? 'border-slate-300 hover:scale-110'
                              : 'border-black/15 hover:scale-110'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    );
                  })}

                  <label
                    title="Escolher outra cor"
                    aria-label="Escolher outra cor"
                    onMouseDown={() => {
                      isColorInputOpenRef.current = true;
                    }}
                    className="relative w-6 h-6 rounded-full border border-slate-300 bg-slate-50 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer overflow-hidden"
                  >
                    <Palette className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
                    <input
                      type="color"
                      value={customColor}
                      aria-label="Seletor de cor personalizada"
                      onFocus={() => {
                        isColorInputOpenRef.current = true;
                      }}
                      onChange={(e) => {
                        const hex = normalizeColorToHex(e.target.value);
                        if (hex) {
                          handleApplyColor(hex);
                        }
                      }}
                      onBlur={() => {
                        isColorInputOpenRef.current = false;
                        editorRef.current?.focus();
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </label>
                </div>

                {!insideInteractive && (
                  <>
                    <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleOpenLinkEditor}
                      title="Inserir ou editar hiperlink (Ctrl+K)"
                      aria-label="Inserir ou editar hiperlink"
                      aria-expanded={linkEditorOpen}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        linkEditorOpen || activeHref
                          ? 'bg-[#0077A3] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Link
                    </button>
                  </>
                )}

                <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleClearFormat}
                  title="Remover negrito, cor e link"
                  aria-label="Remover formatação"
                  className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <RemoveFormatting className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={commit}
                  title="Salvar texto"
                  aria-label="Salvar texto"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0077A3] hover:bg-[#005F82] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  OK
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={cancel}
                  title="Cancelar edição (Esc)"
                  aria-label="Cancelar edição"
                  className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {linkEditorOpen && !insideInteractive && (
                <div className="pt-1.5 border-t border-slate-200 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={linkInputRef}
                      type="url"
                      value={linkDraft}
                      onChange={(e) => {
                        setLinkDraft(e.target.value);
                        if (linkError) setLinkError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleApplyLink();
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          e.stopPropagation();
                          setLinkEditorOpen(false);
                          editorRef.current?.focus();
                        }
                      }}
                      placeholder="https://... ou #secao"
                      aria-label="URL do hiperlink"
                      className="flex-1 min-w-[200px] px-2.5 py-1 text-xs bg-[#F8FAFC] border border-slate-300 rounded text-slate-900 placeholder:text-slate-400 focus:border-[#0099CC] focus:outline-none"
                    />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleApplyLink}
                      className="px-2.5 py-1 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded cursor-pointer whitespace-nowrap"
                    >
                      Aplicar
                    </button>
                    {activeHref && (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleRemoveLink}
                        title="Remover hiperlink"
                        aria-label="Remover hiperlink"
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 rounded cursor-pointer whitespace-nowrap"
                      >
                        <Unlink className="w-3 h-3" aria-hidden="true" />
                        Remover
                      </button>
                    )}
                  </div>
                  {linkError && <p className="text-[11px] text-red-600 font-medium">{linkError}</p>}
                </div>
              )}
            </div>,
            document.body
          )}
      </>
    );
  }

  const plainText = stripRichText(value);
  if (allowEmpty && !plainText.trim() && !editMode) {
    return null;
  }

  const hasContent = plainText.trim().length > 0;
  const containsList = hasRichList(value);
  const ViewTag =
    containsList && (Tag === 'p' || Tag === 'span' || Tag.startsWith('h')) ? 'div' : Tag;

  const interactiveHintClasses = canClickToEdit
    ? editMode
      ? darkSurface
        ? 'cursor-text outline-1 outline-dashed outline-[#38BDF8]/55 rounded-[3px] hover:bg-white/10 transition-colors'
        : 'cursor-text outline-1 outline-dashed outline-[#0099CC]/45 rounded-[3px] hover:bg-[#0099CC]/8 transition-colors'
      : 'cursor-text hover:underline hover:decoration-dashed hover:decoration-[#0099CC]/75 hover:underline-offset-4'
    : '';

  return (
    <ViewTag
      onClick={handleStartEdit}
      onDoubleClick={handleDoubleClick}
      title={
        canClickToEdit
          ? 'Clique para editar, negritar, colorir, criar lista ou inserir link'
          : 'Ative o Modo Edição ou dê duplo clique para editar'
      }
      className={`${interactiveHintClasses} ${!hasContent ? 'opacity-50 italic' : ''} ${className}`}
    >
      {hasContent
        ? renderRichText(value, { allowLinks: !insideInteractive, editMode, darkSurface })
        : placeholder}
    </ViewTag>
  );
}
