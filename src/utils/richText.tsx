import React from 'react';

const INLINE_TOKEN_RE = /(\[\[(?:b|\/b|c:#[0-9a-fA-F]{3,8}|\/c|a:[^\]]+|\/a)\]\])/g;
const COLOR_OPEN_RE = /^\[\[c:(#[0-9a-fA-F]{3,8})\]\]$/;
const LINK_OPEN_RE = /^\[\[a:([^\]]+)\]\]$/;
const LIST_BLOCK_RE = /(\[\[(?:ol|ul)\]\][\s\S]*?\[\[\/(?:ol|ul)\]\])/g;
const LIST_ITEM_RE = /\[\[li\]\]([\s\S]*?)\[\[\/li\]\]/g;
const STRIP_RE = /\[\[(?:b|\/b|c:#[0-9a-fA-F]{3,8}|\/c|a:[^\]]+|\/a|ol|\/ol|ul|\/ul|li|\/li)\]\]/g;

export interface RichTextColorPreset {
  hex: string;
  label: string;
}

export const RICH_TEXT_COLORS: RichTextColorPreset[] = [
  { hex: '#0A1628', label: 'Marinho' },
  { hex: '#0077A3', label: 'Azul TOTVS' },
  { hex: '#00B4D8', label: 'Ciano' },
  { hex: '#DC2626', label: 'Vermelho' },
  { hex: '#D97706', label: 'Âmbar' },
  { hex: '#059669', label: 'Verde' },
  { hex: '#7C3AED', label: 'Roxo' },
  { hex: '#FFFFFF', label: 'Branco' },
];

export function hasRichList(value: string): boolean {
  if (!value) return false;
  return value.includes('[[ol]]') || value.includes('[[ul]]');
}

export function stripRichText(value: string): string {
  if (!value || !value.includes('[[')) return value;
  return value
    .replace(/\[\[\/li\]\]\s*\[\[li\]\]/g, '\n')
    .replace(STRIP_RE, '');
}

export function sanitizeLinkUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject control characters
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  // Allow safe in-page section anchors and single-slash root-relative paths
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed.replace(/\]/g, '%5D');
  }

  // Auto-prepend https:// for bare domains (e.g., tdn.totvs.com/...)
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}([/:?#].*)?$/.test(trimmed)) {
      trimmed = `https://${trimmed}`;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'http:' || protocol === 'https:' || protocol === 'mailto:') {
      return parsed.href.replace(/\]/g, '%5D');
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeColorToHex(color: string | null | undefined): string | null {
  if (!color) return null;
  const trimmed = color.trim();
  if (!trimmed || trimmed === 'inherit' || trimmed === 'transparent') return null;

  if (trimmed.startsWith('#')) {
    const raw = trimmed.slice(1);
    if (/^[0-9a-fA-F]{3}$/.test(raw)) {
      const expanded = raw
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase();
      return `#${expanded}`;
    }
    if (/^[0-9a-fA-F]{6}$/.test(raw)) {
      return `#${raw.toUpperCase()}`;
    }
    return null;
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  if (!rgbMatch) return null;
  if (rgbMatch[4] !== undefined && Number(rgbMatch[4]) === 0) return null;

  const toHex = (n: string) =>
    Math.max(0, Math.min(255, Number(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
}

interface TextSegment {
  text: string;
  bold: boolean;
  color: string | null;
  href: string | null;
}

function tokenizeInlineRichText(value: string): TextSegment[] {
  const parts = value.split(INLINE_TOKEN_RE);
  const segments: TextSegment[] = [];
  let boldDepth = 0;
  const colorStack: string[] = [];
  const linkStack: string[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (part === '[[b]]') {
      boldDepth += 1;
      continue;
    }
    if (part === '[[/b]]') {
      boldDepth = Math.max(0, boldDepth - 1);
      continue;
    }
    if (part === '[[/c]]') {
      colorStack.pop();
      continue;
    }
    if (part === '[[/a]]') {
      linkStack.pop();
      continue;
    }
    const colorMatch = part.match(COLOR_OPEN_RE);
    if (colorMatch) {
      const hex = normalizeColorToHex(colorMatch[1]);
      if (hex) colorStack.push(hex);
      continue;
    }
    const linkMatch = part.match(LINK_OPEN_RE);
    if (linkMatch) {
      const safeHref = sanitizeLinkUrl(linkMatch[1]);
      if (safeHref) linkStack.push(safeHref);
      continue;
    }

    const bold = boldDepth > 0;
    const color = colorStack.length > 0 ? colorStack[colorStack.length - 1] : null;
    const href = linkStack.length > 0 ? linkStack[linkStack.length - 1] : null;

    const prev = segments[segments.length - 1];
    if (prev && prev.bold === bold && prev.color === color && prev.href === href) {
      prev.text += part;
    } else {
      segments.push({ text: part, bold, color, href });
    }
  }

  return segments;
}

function renderMultilineString(text: string, keyPrefix: string): React.ReactNode {
  if (!text.includes('\n')) return text;
  const lines = text.split('\n');
  return lines.map((line, idx) => (
    <React.Fragment key={`${keyPrefix}-l-${idx}`}>
      {idx > 0 && <br />}
      {line}
    </React.Fragment>
  ));
}

export interface RenderRichTextOptions {
  allowLinks?: boolean;
  editMode?: boolean;
  darkSurface?: boolean;
}

function renderInlineRichText(
  value: string,
  options: RenderRichTextOptions,
  keyPrefix: string
): React.ReactNode {
  if (!value) return null;
  if (!value.includes('[[')) {
    return renderMultilineString(value, keyPrefix);
  }

  const { allowLinks = true, editMode = false, darkSurface = false } = options;
  const segments = tokenizeInlineRichText(value);
  const nodes: React.ReactNode[] = [];

  let i = 0;
  while (i < segments.length) {
    const seg = segments[i];
    if (seg.href && allowLinks) {
      const href = seg.href;
      const isExternal = href.startsWith('http://') || href.startsWith('https://');
      const linkChildren: React.ReactNode[] = [];
      let j = i;
      while (j < segments.length && segments[j].href === href) {
        const inner = segments[j];
        const innerContent = renderMultilineString(inner.text, `${keyPrefix}-${j}`);
        if (inner.bold) {
          linkChildren.push(
            <strong
              key={j}
              className="font-bold"
              style={inner.color ? { color: inner.color } : undefined}
            >
              {innerContent}
            </strong>
          );
        } else if (inner.color) {
          linkChildren.push(
            <span key={j} style={{ color: inner.color }}>
              {innerContent}
            </span>
          );
        } else {
          linkChildren.push(<React.Fragment key={j}>{innerContent}</React.Fragment>);
        }
        j += 1;
      }

      const defaultLinkColor = darkSurface ? 'text-[#38BDF8]' : 'text-[#0077A3]';
      nodes.push(
        <a
          key={`${keyPrefix}-link-${i}`}
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          title={
            editMode
              ? `${href} · Clique para editar o texto ou link`
              : `${href} · Clique para abrir (ative Editar Conteúdo para alterar)`
          }
          onClick={(e) => {
            if (editMode) {
              e.preventDefault();
            } else {
              e.stopPropagation();
            }
          }}
          className={`underline decoration-1 underline-offset-2 hover:opacity-80 transition-opacity ${defaultLinkColor}`}
        >
          {linkChildren}
        </a>
      );
      i = j;
      continue;
    }

    const content = renderMultilineString(seg.text, `${keyPrefix}-${i}`);
    if (seg.bold) {
      nodes.push(
        <strong
          key={`${keyPrefix}-${i}`}
          className="font-bold"
          style={seg.color ? { color: seg.color } : undefined}
        >
          {content}
        </strong>
      );
    } else if (seg.color) {
      nodes.push(
        <span key={`${keyPrefix}-${i}`} style={{ color: seg.color }}>
          {content}
        </span>
      );
    } else {
      nodes.push(<React.Fragment key={`${keyPrefix}-${i}`}>{content}</React.Fragment>);
    }
    i += 1;
  }

  return nodes;
}

export function renderRichText(
  value: string,
  options: RenderRichTextOptions = {}
): React.ReactNode {
  if (!value) return value;
  if (!value.includes('[[')) {
    return renderMultilineString(value, 'plain');
  }
  if (!hasRichList(value)) {
    return renderInlineRichText(value, options, 'inline');
  }

  const blocks = value.split(LIST_BLOCK_RE);
  const nodes: React.ReactNode[] = [];

  blocks.forEach((block, blockIdx) => {
    if (!block) return;

    const isOrdered = block.startsWith('[[ol]]') && block.endsWith('[[/ol]]');
    const isUnordered = block.startsWith('[[ul]]') && block.endsWith('[[/ul]]');

    if (isOrdered || isUnordered) {
      const inner = block.slice(6, -7);
      const items: string[] = [];
      let match: RegExpExecArray | null;
      const re = new RegExp(LIST_ITEM_RE.source, 'g');
      while ((match = re.exec(inner)) !== null) {
        items.push(match[1]);
      }

      if (items.length === 0 && inner.trim()) {
        items.push(inner);
      }

      const ListTag = isOrdered ? 'ol' : 'ul';
      const listClass = isOrdered
        ? 'list-decimal pl-5 my-1 space-y-0.5 text-left'
        : 'list-disc pl-5 my-1 space-y-0.5 text-left';

      nodes.push(
        <ListTag key={`list-${blockIdx}`} className={listClass}>
          {items.map((itemText, itemIdx) => (
            <li key={`li-${blockIdx}-${itemIdx}`}>
              {renderInlineRichText(itemText, options, `li-${blockIdx}-${itemIdx}`)}
            </li>
          ))}
        </ListTag>
      );
      return;
    }

    // Trim single structural newline directly bordering a list block
    let trimmed = block;
    if (blockIdx > 0 && trimmed.startsWith('\n')) trimmed = trimmed.slice(1);
    if (blockIdx < blocks.length - 1 && trimmed.endsWith('\n')) trimmed = trimmed.slice(0, -1);
    if (!trimmed) return;

    nodes.push(
      <React.Fragment key={`blk-${blockIdx}`}>
        {renderInlineRichText(trimmed, options, `blk-${blockIdx}`)}
      </React.Fragment>
    );
  });

  return nodes;
}

function appendInlineNodesToContainer(
  target: HTMLElement,
  inlineValue: string,
  allowNewlines: boolean
): void {
  const segments = tokenizeInlineRichText(inlineValue);
  for (const seg of segments) {
    const lines = allowNewlines ? seg.text.split('\n') : [seg.text.replace(/\r?\n/g, ' ')];
    lines.forEach((line, lineIdx) => {
      if (lineIdx > 0) {
        target.appendChild(document.createElement('br'));
      }
      if (!line) return;

      let leaf: Node = document.createTextNode(line);

      if (seg.bold) {
        const strong = document.createElement('strong');
        strong.style.fontWeight = '700';
        if (seg.color) strong.style.color = seg.color;
        strong.appendChild(leaf);
        leaf = strong;
      } else if (seg.color) {
        const span = document.createElement('span');
        span.style.color = seg.color;
        span.appendChild(leaf);
        leaf = span;
      }

      if (seg.href) {
        const anchor = document.createElement('a');
        anchor.setAttribute('href', seg.href);
        anchor.style.textDecoration = 'underline';
        if (!seg.color) {
          anchor.style.color = '#0077A3';
        }
        anchor.appendChild(leaf);
        leaf = anchor;
      }

      target.appendChild(leaf);
    });
  }
}

export function populateEditorFromRichText(
  container: HTMLElement,
  value: string,
  multiline: boolean
): void {
  container.textContent = '';
  if (!value) return;

  const allowNewlines = multiline || value.includes('\n');

  if (!hasRichList(value)) {
    appendInlineNodesToContainer(container, value, allowNewlines);
    return;
  }

  const blocks = value.split(LIST_BLOCK_RE);
  blocks.forEach((block, blockIdx) => {
    if (!block) return;

    const isOrdered = block.startsWith('[[ol]]') && block.endsWith('[[/ol]]');
    const isUnordered = block.startsWith('[[ul]]') && block.endsWith('[[/ul]]');

    if (isOrdered || isUnordered) {
      const inner = block.slice(6, -7);
      const listEl = document.createElement(isOrdered ? 'ol' : 'ul');
      listEl.style.listStyleType = isOrdered ? 'decimal' : 'disc';
      listEl.style.paddingLeft = '1.25rem';

      const items: string[] = [];
      let match: RegExpExecArray | null;
      const re = new RegExp(LIST_ITEM_RE.source, 'g');
      while ((match = re.exec(inner)) !== null) {
        items.push(match[1]);
      }
      if (items.length === 0 && inner.trim()) {
        items.push(inner);
      }

      items.forEach((itemText) => {
        const li = document.createElement('li');
        appendInlineNodesToContainer(li, itemText, true);
        if (li.childNodes.length === 0) {
          li.appendChild(document.createElement('br'));
        }
        listEl.appendChild(li);
      });

      container.appendChild(listEl);
      return;
    }

    let trimmed = block;
    if (blockIdx > 0 && trimmed.startsWith('\n')) trimmed = trimmed.slice(1);
    if (blockIdx < blocks.length - 1 && trimmed.endsWith('\n')) trimmed = trimmed.slice(0, -1);
    if (!trimmed) return;

    appendInlineNodesToContainer(container, trimmed, allowNewlines);
  });
}

function isBoldElement(el: HTMLElement): boolean {
  const tag = el.tagName;
  if (tag === 'STRONG' || tag === 'B') return true;
  const fw = el.style.fontWeight;
  if (!fw) return false;
  if (fw === 'bold' || fw === 'bolder') return true;
  const num = Number(fw);
  return !Number.isNaN(num) && num >= 600;
}

function getElementColorHex(el: HTMLElement): string | null {
  if (el.tagName === 'FONT') {
    const attr = el.getAttribute('color');
    const hex = normalizeColorToHex(attr);
    if (hex) return hex;
  }
  return normalizeColorToHex(el.style.color);
}

function serializeInlineNodes(rootNodes: Node[], allowNewlines: boolean): string {
  const segments: TextSegment[] = [];

  const pushText = (text: string, bold: boolean, color: string | null, href: string | null) => {
    if (!text) return;
    const prev = segments[segments.length - 1];
    if (prev && prev.bold === bold && prev.color === color && prev.href === href) {
      prev.text += text;
    } else {
      segments.push({ text, bold, color, href });
    }
  };

  const hasEmittedContent = () => segments.some((s) => s.text.length > 0);
  const endsWithNewline = () => {
    const last = segments[segments.length - 1];
    return Boolean(last && last.text.endsWith('\n'));
  };

  const walk = (
    node: Node,
    inheritedBold: boolean,
    inheritedColor: string | null,
    inheritedHref: string | null
  ) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const raw = (node.textContent ?? '').replace(/\u00A0/g, ' ');
      pushText(
        allowNewlines ? raw : raw.replace(/\r?\n/g, ' '),
        inheritedBold,
        inheritedColor,
        inheritedHref
      );
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName;

    if (tag === 'BR') {
      if (allowNewlines) {
        pushText('\n', false, null, null);
      }
      return;
    }

    const nextBold =
      el.style.fontWeight === 'normal' || el.style.fontWeight === '400'
        ? false
        : inheritedBold || isBoldElement(el);

    const anchorHref = tag === 'A' ? sanitizeLinkUrl(el.getAttribute('href')) : null;
    const nextHref = anchorHref ?? inheritedHref;

    const ownColorRaw = getElementColorHex(el);
    const isDefaultAnchorColor =
      tag === 'A' && (ownColorRaw === '#0077A3' || ownColorRaw === '#0000EE');
    const nextColor = isDefaultAnchorColor ? inheritedColor : (ownColorRaw ?? inheritedColor);

    const isBlock = tag === 'DIV' || tag === 'P';
    if (isBlock && allowNewlines && hasEmittedContent() && !endsWithNewline()) {
      pushText('\n', false, null, null);
    }

    const childNodes = Array.from(el.childNodes);
    const isEmptyLineBlock =
      isBlock && childNodes.length === 1 && (childNodes[0] as HTMLElement).tagName === 'BR';

    if (isEmptyLineBlock) {
      if (allowNewlines) pushText('\n', false, null, null);
      return;
    }

    childNodes.forEach((child) => walk(child, nextBold, nextColor, nextHref));
  };

  rootNodes.forEach((child) => walk(child, false, null, null));

  return segments
    .map((seg) => {
      if (!seg.text) return '';
      let chunk = seg.text;
      if (seg.bold) chunk = `[[b]]${chunk}[[/b]]`;
      if (seg.color) chunk = `[[c:${seg.color}]]${chunk}[[/c]]`;
      if (seg.href) chunk = `[[a:${seg.href}]]${chunk}[[/a]]`;
      return chunk;
    })
    .join('');
}

export function serializeEditorToRichText(container: HTMLElement, multiline: boolean): string {
  const allowNewlines =
    multiline ||
    Boolean(container.querySelector('ol, ul, br, div, p')) ||
    (container.textContent ?? '').includes('\n');

  const blocksOut: string[] = [];
  let inlineBuffer: Node[] = [];

  const flushInlineBuffer = () => {
    if (inlineBuffer.length === 0) return;
    let chunk = serializeInlineNodes(inlineBuffer, allowNewlines);
    if (
      allowNewlines &&
      inlineBuffer[inlineBuffer.length - 1]?.nodeName === 'BR' &&
      chunk.endsWith('\n')
    ) {
      chunk = chunk.slice(0, -1);
    }
    if (chunk) {
      blocksOut.push(chunk);
    }
    inlineBuffer = [];
  };

  const serializeListElement = (listEl: HTMLElement): string => {
    const tag = listEl.tagName === 'OL' ? 'ol' : 'ul';
    const items: string[] = [];

    Array.from(listEl.childNodes).forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE && (child as HTMLElement).tagName === 'LI') {
        const liEl = child as HTMLElement;
        // Handle nested lists cleanly if present by flattening inline content
        let liText = serializeInlineNodes(Array.from(liEl.childNodes), true);
        if (liEl.lastChild?.nodeName === 'BR' && liText.endsWith('\n')) {
          liText = liText.slice(0, -1);
        }
        items.push(`[[li]]${liText}[[/li]]`);
      } else if (
        child.nodeType === Node.ELEMENT_NODE &&
        ((child as HTMLElement).tagName === 'OL' || (child as HTMLElement).tagName === 'UL')
      ) {
        // Nested list node placed directly inside OL/UL by browser
        const nested = serializeListElement(child as HTMLElement);
        if (nested) blocksOut.push(nested);
      } else {
        const text = serializeInlineNodes([child], false).trim();
        if (text) items.push(`[[li]]${text}[[/li]]`);
      }
    });

    if (items.length === 0) return '';
    return `[[${tag}]]${items.join('')}[[/${tag}]]`;
  };

  Array.from(container.childNodes).forEach((node) => {
    if (
      node.nodeType === Node.ELEMENT_NODE &&
      ((node as HTMLElement).tagName === 'OL' || (node as HTMLElement).tagName === 'UL')
    ) {
      flushInlineBuffer();
      const listToken = serializeListElement(node as HTMLElement);
      if (listToken) blocksOut.push(listToken);
    } else if (
      node.nodeType === Node.ELEMENT_NODE &&
      ((node as HTMLElement).tagName === 'DIV' || (node as HTMLElement).tagName === 'P') &&
      (node as HTMLElement).querySelector('ol, ul')
    ) {
      flushInlineBuffer();
      Array.from(node.childNodes).forEach((sub) => {
        if (
          sub.nodeType === Node.ELEMENT_NODE &&
          ((sub as HTMLElement).tagName === 'OL' || (sub as HTMLElement).tagName === 'UL')
        ) {
          const listToken = serializeListElement(sub as HTMLElement);
          if (listToken) blocksOut.push(listToken);
        } else {
          inlineBuffer.push(sub);
        }
      });
      flushInlineBuffer();
    } else {
      inlineBuffer.push(node);
    }
  });

  flushInlineBuffer();

  return blocksOut.join('\n');
}
