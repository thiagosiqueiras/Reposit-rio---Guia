import React, { useState } from 'react';
import { ArrowRight, ChevronRight, GripVertical, Plus, Trash2 } from 'lucide-react';
import {
  DEFAULT_GUIDE_CONTENT,
  GuideContent,
} from '../data/treGuideData';
import {
  ACCENT_THEMES,
  CARD_RADIUS_CLASSES,
  CONTROL_RADIUS_CLASSES,
  getResponsiveGridColsClass,
  getSplitLayoutClasses,
  LayoutConfig,
  reorderList,
  SectionLayoutSettings,
  SectionSurface,
} from '../utils/layoutTheme';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { CardMoveControls } from './LayoutEditorDrawer';

interface HeroBlockViewProps {
  blockKey: 'hero:split' | 'hero:pillars';
  heroContent: GuideContent['hero'];
  onUpdateHero: (next: GuideContent['hero']) => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
  sectionSettings: SectionLayoutSettings;
  sectionSurface: SectionSurface;
}

export function HeroBlockView({
  blockKey,
  heroContent,
  onUpdateHero,
  editMode,
  showLayoutControls,
  layoutConfig,
  sectionSettings,
  sectionSurface,
}: HeroBlockViewProps) {
  const [dragPillarIdx, setDragPillarIdx] = useState<number | null>(null);
  const [dragArmedPillarIdx, setDragArmedPillarIdx] = useState<number | null>(null);

  const cardRadius = CARD_RADIUS_CLASSES[layoutConfig.radius];
  const controlRadius = CONTROL_RADIUS_CLASSES[layoutConfig.radius];
  const accent = ACCENT_THEMES[layoutConfig.accent];

  const hasVisual = Boolean(heroContent.imageUrl || editMode);
  const { textColClass, mediaColClass, showMedia } = getSplitLayoutClasses(
    sectionSettings.mediaPosition,
    sectionSettings.splitRatio,
    hasVisual
  );
  const pillarsGridClass = getResponsiveGridColsClass(sectionSettings.gridCols);

  const updatePillar = (
    index: number,
    patch: Partial<GuideContent['hero']['pillars'][number]>
  ) => {
    const nextPillars = heroContent.pillars.map((p, idx) =>
      idx === index ? { ...p, ...patch } : p
    );
    onUpdateHero({ ...heroContent, pillars: nextPillars });
  };

  const deletePillar = (index: number) => {
    const nextPillars = heroContent.pillars.filter((_, idx) => idx !== index);
    onUpdateHero({ ...heroContent, pillars: nextPillars });
  };

  const movePillar = (index: number, direction: -1 | 1) => {
    const nextPillars = reorderList(heroContent.pillars, index, index + direction);
    onUpdateHero({ ...heroContent, pillars: nextPillars });
  };

  const addPillar = () => {
    const nextNum = String(heroContent.pillars.length + 1).padStart(2, '0');
    const nextPillars = [
      ...heroContent.pillars,
      {
        index: nextNum,
        title: 'Novo Pilar de Referência',
        summary: 'Clique para descrever este tópico',
        href: '#apresentacao',
      },
    ];
    onUpdateHero({ ...heroContent, pillars: nextPillars });
  };

  const renderSplitBlock = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
      {/* Text Column */}
      <div className={`${textColClass} flex flex-col justify-between py-2`}>
        <div>
          <EditableText
            as="p"
            allowEmpty
            placeholder="Adicionar subtítulo superior..."
            value={heroContent.kicker}
            onChange={(kicker) => onUpdateHero({ ...heroContent, kicker })}
            editMode={editMode}
            darkSurface
            className={`text-xs sm:text-sm font-medium ${accent.textOnDark} tracking-wide mb-4 block`}
          />
          <EditableText
            as="h1"
            multiline
            allowEmpty
            placeholder="Adicionar título principal..."
            value={heroContent.headline}
            onChange={(headline) => onUpdateHero({ ...heroContent, headline })}
            editMode={editMode}
            darkSurface
            className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.08] tracking-tight text-white mb-6 block"
          />
          <EditableText
            as="p"
            multiline
            allowEmpty
            placeholder="Adicionar descrição de abertura..."
            value={heroContent.subtitle}
            onChange={(subtitle) => onUpdateHero({ ...heroContent, subtitle })}
            editMode={editMode}
            darkSurface
            className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-[60ch] mb-8 block"
          />
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center gap-4">
            {(heroContent.primaryCta || editMode) && (
              <div className="group/cta inline-flex items-center gap-1.5">
                {heroContent.primaryCta ? (
                  <>
                    <a
                      href={heroContent.primaryCtaHref || '#implantacao'}
                      className={`inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold ${accent.primaryBtnOnDark} ${controlRadius} transition-colors whitespace-nowrap shrink-0`}
                    >
                      <EditableText
                        value={heroContent.primaryCta}
                        onChange={(primaryCta) => onUpdateHero({ ...heroContent, primaryCta })}
                        editMode={editMode}
                        insideInteractive
                        ariaLabel="Editar texto do botão principal"
                      />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onUpdateHero({ ...heroContent, primaryCta: '' })}
                      title="Remover botão principal"
                      aria-label="Remover botão principal"
                      className={`p-1.5 rounded text-slate-400 hover:text-red-400 transition-opacity cursor-pointer ${
                        editMode
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/cta:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateHero({
                        ...heroContent,
                        primaryCta: DEFAULT_GUIDE_CONTENT.hero.primaryCta,
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8] border border-dashed border-slate-700 px-3 py-1.5 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Restaurar Botão Principal
                  </button>
                )}
              </div>
            )}

            {(heroContent.secondaryCta || editMode) && (
              <div className="group/cta inline-flex items-center gap-1.5">
                {heroContent.secondaryCta ? (
                  <>
                    <a
                      href={heroContent.secondaryCtaHref || '#suporte'}
                      className={`inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:${accent.textOnDark} underline underline-offset-4 decoration-slate-600 transition-colors whitespace-nowrap shrink-0`}
                    >
                      <EditableText
                        value={heroContent.secondaryCta}
                        onChange={(secondaryCta) => onUpdateHero({ ...heroContent, secondaryCta })}
                        editMode={editMode}
                        insideInteractive
                        darkSurface
                        ariaLabel="Editar texto do link secundário"
                      />
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onUpdateHero({ ...heroContent, secondaryCta: '' })}
                      title="Remover link secundário"
                      aria-label="Remover link secundário"
                      className={`p-1.5 rounded text-slate-400 hover:text-red-400 transition-opacity cursor-pointer ${
                        editMode
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/cta:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateHero({
                        ...heroContent,
                        secondaryCta: DEFAULT_GUIDE_CONTENT.hero.secondaryCta,
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 border border-dashed border-slate-700 px-3 py-1.5 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Restaurar Link Secundário
                  </button>
                )}
              </div>
            )}
          </div>

          {editMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-w-xl">
              {heroContent.primaryCta && (
                <label className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="shrink-0">Destino Botão:</span>
                  <input
                    type="text"
                    value={heroContent.primaryCtaHref}
                    onChange={(e) =>
                      onUpdateHero({ ...heroContent, primaryCtaHref: e.target.value })
                    }
                    className="flex-1 min-w-0 px-2 py-1 rounded bg-[#0F1F38] border border-slate-700 text-slate-200 focus:border-[#38BDF8] focus:outline-none"
                  />
                </label>
              )}
              {heroContent.secondaryCta && (
                <label className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="shrink-0">Destino Link:</span>
                  <input
                    type="text"
                    value={heroContent.secondaryCtaHref}
                    onChange={(e) =>
                      onUpdateHero({ ...heroContent, secondaryCtaHref: e.target.value })
                    }
                    className="flex-1 min-w-0 px-2 py-1 rounded bg-[#0F1F38] border border-slate-700 text-slate-200 focus:border-[#38BDF8] focus:outline-none"
                  />
                </label>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Media Column */}
      {showMedia && (
        <EditableImage
          src={heroContent.imageUrl}
          defaultSrc={DEFAULT_GUIDE_CONTENT.hero.imageUrl}
          alt="Sede corporativa de tecnologia com consultores e arquitetura moderna em vidro e aço"
          fallbackTitle="Portal Corporativo TRE"
          onChangeSrc={(imageUrl) => onUpdateHero({ ...heroContent, imageUrl })}
          editMode={editMode}
          darkSurface
          containerClassName={`${mediaColClass} ${cardRadius} border border-slate-800 min-h-[280px] lg:min-h-[400px]`}
          className="w-full h-full lg:h-full object-cover"
        >
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/85 via-[#0A1628]/20 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
            <div className="min-w-0 flex-1">
              <EditableText
                as="p"
                allowEmpty
                placeholder="Adicionar legenda superior..."
                value={heroContent.imageCaptionKicker}
                onChange={(imageCaptionKicker) =>
                  onUpdateHero({ ...heroContent, imageCaptionKicker })
                }
                editMode={editMode}
                darkSurface
                className="text-xs text-slate-300 font-medium block"
              />
              <EditableText
                as="p"
                allowEmpty
                placeholder="Adicionar título da legenda..."
                value={heroContent.imageCaptionTitle}
                onChange={(imageCaptionTitle) =>
                  onUpdateHero({ ...heroContent, imageCaptionTitle })
                }
                editMode={editMode}
                darkSurface
                className="font-display text-base font-semibold text-white mt-0.5 block"
              />
            </div>
            <EditableText
              as="span"
              allowEmpty
              placeholder="Código"
              value={heroContent.imageCode}
              onChange={(imageCode) => onUpdateHero({ ...heroContent, imageCode })}
              editMode={editMode}
              darkSurface
              className={`font-mono text-xs ${accent.textOnDark} tabular-nums whitespace-nowrap shrink-0`}
            />
          </div>
        </EditableImage>
      )}
    </div>
  );

  const renderPillarsBlock = () => (
    <div className={`group/pillars ${sectionSurface === 'dark' ? 'pt-8 border-t border-slate-800/90' : ''}`}>
      <div className={`grid ${pillarsGridClass} gap-6`}>
        {heroContent.pillars.map((pillar, idx) => (
          <div
            key={idx}
            draggable={showLayoutControls || dragArmedPillarIdx === idx}
            onDragStart={(e) => {
              if (!showLayoutControls && dragArmedPillarIdx !== idx) return;
              e.stopPropagation();
              setDragPillarIdx(idx);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              if (dragPillarIdx !== null) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            onDrop={(e) => {
              if (dragPillarIdx !== null && dragPillarIdx !== idx) {
                e.preventDefault();
                e.stopPropagation();
                onUpdateHero({
                  ...heroContent,
                  pillars: reorderList(heroContent.pillars, dragPillarIdx, idx),
                });
              }
              setDragPillarIdx(null);
              setDragArmedPillarIdx(null);
            }}
            onDragEnd={() => {
              setDragPillarIdx(null);
              setDragArmedPillarIdx(null);
            }}
            className={`group relative p-4 ${controlRadius} border border-slate-800/80 bg-[#0F1F38]/70 hover:bg-[#132746] ${accent.borderHover} transition-colors ${
              dragPillarIdx === idx ? 'opacity-60' : ''
            }`}
          >
            <div
              className={`mb-2.5 flex items-center justify-between gap-2 pb-2 border-b border-slate-800 transition-opacity ${
                showLayoutControls
                  ? 'opacity-100'
                  : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
              }`}
            >
              <span
                onMouseDown={() => setDragArmedPillarIdx(idx)}
                onMouseUp={() => setDragArmedPillarIdx(null)}
                title="Arrastar pilar"
                className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white cursor-grab active:cursor-grabbing select-none"
              >
                <GripVertical className="w-3 h-3" aria-hidden="true" />
                Mover
              </span>
              <div className="flex items-center gap-1">
                <CardMoveControls
                  index={idx}
                  total={heroContent.pillars.length}
                  onMove={(dir) => movePillar(idx, dir)}
                  darkSurface
                  label={pillar.title}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    deletePillar(idx);
                  }}
                  title="Excluir cartão"
                  aria-label={`Excluir pilar ${pillar.title}`}
                  className="p-1 rounded bg-slate-900/80 border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-400/60 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            <a href={pillar.href} className="block pr-6">
              <div className="flex items-center justify-between gap-2 mb-2">
                <EditableText
                  as="span"
                  value={pillar.index}
                  onChange={(index) => updatePillar(idx, { index })}
                  editMode={editMode}
                  insideInteractive
                  darkSurface
                  className={`font-mono text-xs font-semibold ${accent.textOnDark} tabular-nums`}
                />
              </div>
              <EditableText
                as="h2"
                allowEmpty
                placeholder="Título do pilar..."
                value={pillar.title}
                onChange={(title) => updatePillar(idx, { title })}
                editMode={editMode}
                insideInteractive
                darkSurface
                className="font-display text-base font-semibold text-white transition-colors block"
              />
              <EditableText
                as="p"
                allowEmpty
                placeholder="Adicionar resumo..."
                value={pillar.summary}
                onChange={(summary) => updatePillar(idx, { summary })}
                editMode={editMode}
                insideInteractive
                darkSurface
                className="text-xs text-slate-400 mt-1 block"
              />
            </a>
            {editMode && (
              <div className="mt-2 pt-2 border-t border-slate-800/70 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="shrink-0">Link:</span>
                <input
                  type="text"
                  value={pillar.href}
                  onChange={(e) => updatePillar(idx, { href: e.target.value })}
                  className="flex-1 min-w-0 px-2 py-0.5 rounded bg-[#0A1628] border border-slate-700 text-slate-200 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div
        className={`mt-4 flex justify-end transition-opacity ${
          editMode || showLayoutControls || heroContent.pillars.length === 0
            ? 'opacity-100'
            : 'opacity-0 group-hover/pillars:opacity-100 focus-within:opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={addPillar}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${accent.textOnDark} border border-slate-700 hover:border-slate-400 ${controlRadius} transition-colors cursor-pointer whitespace-nowrap shrink-0`}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Adicionar Pilar
        </button>
      </div>
    </div>
  );

  const inner = blockKey === 'hero:split' ? renderSplitBlock() : renderPillarsBlock();

  if (sectionSurface !== 'dark') {
    return (
      <div className={`bg-[#0A1628] text-white ${cardRadius} p-6 sm:p-8 border border-slate-800`}>
        {inner}
      </div>
    );
  }

  return inner;
}
