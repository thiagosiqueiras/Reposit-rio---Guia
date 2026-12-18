import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { GuideContent } from '../data/treGuideData';
import {
  ACCENT_THEMES,
  CONTAINER_WIDTH_CLASSES,
  LayoutConfig,
  reorderList,
} from '../utils/layoutTheme';
import { EditableText } from './EditableText';

interface FooterProps {
  footerContent: GuideContent['footer'];
  onUpdateFooter: (next: GuideContent['footer']) => void;
  editMode: boolean;
  showLayoutControls?: boolean;
  layoutConfig: LayoutConfig;
}

const DEFAULT_COL1_HREFS = ['#apresentacao', '#implantacao', '#suporte'];
const DEFAULT_COL2_HREFS = ['#checklist', '#triagem-suporte', '#topo'];

export function Footer({
  footerContent,
  onUpdateFooter,
  editMode,
  showLayoutControls = false,
  layoutConfig,
}: FooterProps) {
  const containerClass = CONTAINER_WIDTH_CLASSES[layoutConfig.containerWidth];
  const accent = ACCENT_THEMES[layoutConfig.accent];
  const col1Hrefs = footerContent.col1Hrefs ?? DEFAULT_COL1_HREFS;
  const col2Hrefs = footerContent.col2Hrefs ?? DEFAULT_COL2_HREFS;

  return (
    <footer className="bg-[#0A1628] text-slate-300 border-t border-slate-800">
      <div className={`${containerClass} mx-auto px-6 py-12`}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
              <span
                className={`inline-block w-2.5 h-2.5 ${accent.barBg} rounded-[2px]`}
                aria-hidden="true"
              />
              <EditableText
                value={footerContent.brand}
                onChange={(brand) => onUpdateFooter({ ...footerContent, brand })}
                editMode={editMode}
                darkSurface
              />
            </p>
            <EditableText
              as="p"
              multiline
              allowEmpty
              placeholder="Adicionar descrição do rodapé..."
              value={footerContent.description}
              onChange={(description) => onUpdateFooter({ ...footerContent, description })}
              editMode={editMode}
              darkSurface
              className="text-sm text-slate-400 mt-3 max-w-[44ch] leading-relaxed block"
            />
          </div>

          <div className="group/col1 md:col-span-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <EditableText
                as="p"
                allowEmpty
                placeholder="Título da coluna..."
                value={footerContent.col1Title}
                onChange={(col1Title) => onUpdateFooter({ ...footerContent, col1Title })}
                editMode={editMode}
                darkSurface
                className="text-xs font-bold text-white uppercase tracking-wider block"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateFooter({
                    ...footerContent,
                    col1Links: [...footerContent.col1Links, 'Novo link'],
                    col1Hrefs: [...col1Hrefs, '#topo'],
                  })
                }
                className={`inline-flex items-center gap-1 text-xs text-[#38BDF8] cursor-pointer transition-opacity ${
                  editMode || showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/col1:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Adicionar
              </button>
            </div>
            <ul className="space-y-2 text-sm text-slate-400">
              {footerContent.col1Links.map((label, idx) => (
                <li key={idx} className="group space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={col1Hrefs[idx] ?? '#topo'}
                      className="hover:text-[#38BDF8] transition-colors"
                    >
                      <EditableText
                        value={label}
                        onChange={(val) => {
                          const col1Links = footerContent.col1Links.map((item, i) =>
                            i === idx ? val : item
                          );
                          onUpdateFooter({ ...footerContent, col1Links });
                        }}
                        editMode={editMode}
                        insideInteractive
                        darkSurface
                      />
                    </a>
                    <div
                      className={`flex items-center gap-0.5 shrink-0 transition-opacity ${
                        showLayoutControls || editMode
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const nextLinks = reorderList(footerContent.col1Links, idx, idx - 1);
                          const nextHrefs = reorderList(col1Hrefs, idx, idx - 1);
                          onUpdateFooter({
                            ...footerContent,
                            col1Links: nextLinks,
                            col1Hrefs: nextHrefs,
                          });
                        }}
                        title="Mover link para cima"
                        aria-label={`Mover link ${label} para cima`}
                        className="p-1 rounded text-slate-500 hover:text-[#38BDF8] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx >= footerContent.col1Links.length - 1}
                        onClick={() => {
                          const nextLinks = reorderList(footerContent.col1Links, idx, idx + 1);
                          const nextHrefs = reorderList(col1Hrefs, idx, idx + 1);
                          onUpdateFooter({
                            ...footerContent,
                            col1Links: nextLinks,
                            col1Hrefs: nextHrefs,
                          });
                        }}
                        title="Mover link para baixo"
                        aria-label={`Mover link ${label} para baixo`}
                        className="p-1 rounded text-slate-500 hover:text-[#38BDF8] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const col1Links = footerContent.col1Links.filter((_, i) => i !== idx);
                          const nextHrefs = col1Hrefs.filter((_, i) => i !== idx);
                          onUpdateFooter({ ...footerContent, col1Links, col1Hrefs: nextHrefs });
                        }}
                        title="Excluir link"
                        aria-label={`Excluir link ${label}`}
                        className="p-1 rounded text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {editMode && (
                    <input
                      type="text"
                      value={col1Hrefs[idx] ?? '#topo'}
                      onChange={(e) => {
                        const nextHrefs = footerContent.col1Links.map((_, i) =>
                          i === idx ? e.target.value : (col1Hrefs[i] ?? '#topo')
                        );
                        onUpdateFooter({ ...footerContent, col1Hrefs: nextHrefs });
                      }}
                      placeholder="#secao ou https://..."
                      className="w-full px-2 py-0.5 text-[11px] bg-[#0F1F38] border border-slate-700 rounded text-slate-300 focus:border-[#38BDF8] focus:outline-none"
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="group/col2 md:col-span-3">
            <div className="flex items-center justify-between gap-2 mb-3">
              <EditableText
                as="p"
                allowEmpty
                placeholder="Título da coluna..."
                value={footerContent.col2Title}
                onChange={(col2Title) => onUpdateFooter({ ...footerContent, col2Title })}
                editMode={editMode}
                darkSurface
                className="text-xs font-bold text-white uppercase tracking-wider block"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateFooter({
                    ...footerContent,
                    col2Links: [...footerContent.col2Links, 'Novo atalho'],
                    col2Hrefs: [...col2Hrefs, '#topo'],
                  })
                }
                className={`inline-flex items-center gap-1 text-xs text-[#38BDF8] cursor-pointer transition-opacity ${
                  editMode || showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/col2:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Adicionar
              </button>
            </div>
            <ul className="space-y-2 text-sm text-slate-400">
              {footerContent.col2Links.map((label, idx) => (
                <li key={idx} className="group space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={col2Hrefs[idx] ?? '#topo'}
                      className="hover:text-[#38BDF8] transition-colors"
                    >
                      <EditableText
                        value={label}
                        onChange={(val) => {
                          const col2Links = footerContent.col2Links.map((item, i) =>
                            i === idx ? val : item
                          );
                          onUpdateFooter({ ...footerContent, col2Links });
                        }}
                        editMode={editMode}
                        insideInteractive
                        darkSurface
                      />
                    </a>
                    <div
                      className={`flex items-center gap-0.5 shrink-0 transition-opacity ${
                        showLayoutControls || editMode
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const nextLinks = reorderList(footerContent.col2Links, idx, idx - 1);
                          const nextHrefs = reorderList(col2Hrefs, idx, idx - 1);
                          onUpdateFooter({
                            ...footerContent,
                            col2Links: nextLinks,
                            col2Hrefs: nextHrefs,
                          });
                        }}
                        title="Mover link para cima"
                        aria-label={`Mover link ${label} para cima`}
                        className="p-1 rounded text-slate-500 hover:text-[#38BDF8] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx >= footerContent.col2Links.length - 1}
                        onClick={() => {
                          const nextLinks = reorderList(footerContent.col2Links, idx, idx + 1);
                          const nextHrefs = reorderList(col2Hrefs, idx, idx + 1);
                          onUpdateFooter({
                            ...footerContent,
                            col2Links: nextLinks,
                            col2Hrefs: nextHrefs,
                          });
                        }}
                        title="Mover link para baixo"
                        aria-label={`Mover link ${label} para baixo`}
                        className="p-1 rounded text-slate-500 hover:text-[#38BDF8] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const col2Links = footerContent.col2Links.filter((_, i) => i !== idx);
                          const nextHrefs = col2Hrefs.filter((_, i) => i !== idx);
                          onUpdateFooter({ ...footerContent, col2Links, col2Hrefs: nextHrefs });
                        }}
                        title="Excluir link"
                        aria-label={`Excluir link ${label}`}
                        className="p-1 rounded text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {editMode && (
                    <input
                      type="text"
                      value={col2Hrefs[idx] ?? '#topo'}
                      onChange={(e) => {
                        const nextHrefs = footerContent.col2Links.map((_, i) =>
                          i === idx ? e.target.value : (col2Hrefs[i] ?? '#topo')
                        );
                        onUpdateFooter({ ...footerContent, col2Hrefs: nextHrefs });
                      }}
                      placeholder="#secao ou https://..."
                      className="w-full px-2 py-0.5 text-[11px] bg-[#0F1F38] border border-slate-700 rounded text-slate-300 focus:border-[#38BDF8] focus:outline-none"
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <EditableText
            as="p"
            allowEmpty
            placeholder="Adicionar texto legal à esquerda..."
            value={footerContent.bottomLeft}
            onChange={(bottomLeft) => onUpdateFooter({ ...footerContent, bottomLeft })}
            editMode={editMode}
            darkSurface
          />
          <EditableText
            as="p"
            allowEmpty
            placeholder="Adicionar observação à direita..."
            value={footerContent.bottomRight}
            onChange={(bottomRight) => onUpdateFooter({ ...footerContent, bottomRight })}
            editMode={editMode}
            darkSurface
          />
        </div>
      </div>
    </footer>
  );
}
