import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  ExternalLink,
  GripVertical,
  Layers,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import {
  DEFAULT_GUIDE_CONTENT,
  GuideContent,
  SolutionModule,
  StakeholderRole,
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

function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').split('/')[0];
      return id || null;
    }
    if (parsed.searchParams.has('v')) {
      return parsed.searchParams.get('v');
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
    if (embedIdx !== -1 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

interface SolutionBlockViewProps {
  blockKey: 'solution:overview' | 'solution:modules' | 'solution:roles';
  solutionContent: GuideContent['solution'];
  onUpdateSolution: (next: GuideContent['solution']) => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
  sectionSettings: SectionLayoutSettings;
  sectionSurface: SectionSurface;
  onDeleteThisBlock: () => void;
}

export function SolutionBlockView({
  blockKey,
  solutionContent,
  onUpdateSolution,
  editMode,
  showLayoutControls,
  layoutConfig,
  sectionSettings,
  sectionSurface,
  onDeleteThisBlock,
}: SolutionBlockViewProps) {
  const [dragRoleIdx, setDragRoleIdx] = useState<number | null>(null);
  const [dragArmedRoleIdx, setDragArmedRoleIdx] = useState<number | null>(null);
  const [dragModuleIdx, setDragModuleIdx] = useState<number | null>(null);
  const [dragArmedModuleIdx, setDragArmedModuleIdx] = useState<number | null>(null);
  const cardRadius = CARD_RADIUS_CLASSES[layoutConfig.radius];
  const controlRadius = CONTROL_RADIUS_CLASSES[layoutConfig.radius];
  const accent = ACCENT_THEMES[layoutConfig.accent];
  const { textColClass, mediaColClass, showMedia } = getSplitLayoutClasses(
    sectionSettings.mediaPosition,
    sectionSettings.splitRatio,
    true
  );
  const rolesGridClass = getResponsiveGridColsClass(sectionSettings.gridCols);
  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    solutionContent.modules[0]?.id ?? ''
  );

  const activeModuleIndex = Math.max(
    0,
    solutionContent.modules.findIndex((mod) => mod.id === selectedModuleId)
  );
  const activeModule: SolutionModule | undefined = solutionContent.modules[activeModuleIndex];
  const showMediaBox = showMedia && solutionContent.showMediaBox !== false;
  const effectiveTextColClass = showMediaBox ? textColClass : 'lg:col-span-12';
  const showInputs = solutionContent.showInputsSection !== false;
  const showOutputs = solutionContent.showOutputsSection !== false;
  const showParams = solutionContent.showParamsSection !== false;
  const showConsultantFocus = solutionContent.showConsultantFocus !== false;
  const showManagerFocus = solutionContent.showManagerFocus !== false;
  const hasHiddenModuleParts =
    !showInputs || !showOutputs || !showParams || !showConsultantFocus || !showManagerFocus;

  const updateHighlight = (
    idx: number,
    patch: Partial<GuideContent['solution']['highlights'][number]>
  ) => {
    const highlights = solutionContent.highlights.map((h, i) =>
      i === idx ? { ...h, ...patch } : h
    );
    onUpdateSolution({ ...solutionContent, highlights });
  };

  const deleteHighlight = (idx: number) => {
    const highlights = solutionContent.highlights.filter((_, i) => i !== idx);
    onUpdateSolution({ ...solutionContent, highlights });
  };

  const addHighlight = () => {
    const highlights = [
      ...solutionContent.highlights,
      {
        metric: 'Novo Indicador',
        title: 'Título do Destaque',
        description: 'Clique para descrever este benefício ou recurso.',
      },
    ];
    onUpdateSolution({ ...solutionContent, highlights });
  };

  const updateModule = (modIdx: number, patch: Partial<SolutionModule>) => {
    const modules = solutionContent.modules.map((m, i) => (i === modIdx ? { ...m, ...patch } : m));
    onUpdateSolution({ ...solutionContent, modules });
  };

  const deleteModule = (modIdx: number) => {
    const remaining = solutionContent.modules.filter((_, i) => i !== modIdx);
    onUpdateSolution({ ...solutionContent, modules: remaining });
    if (remaining.length > 0 && solutionContent.modules[modIdx]?.id === activeModule?.id) {
      setSelectedModuleId(remaining[0].id);
    }
  };

  const addModule = () => {
    const newId = `mod-${Date.now()}`;
    const nextCode = `MOD-${String(solutionContent.modules.length + 1).padStart(2, '0')}`;
    const newModule: SolutionModule = {
      id: newId,
      code: nextCode,
      name: 'Novo Módulo do Sistema TRE',
      subtitle: 'Resumo funcional do módulo',
      objective: 'Descreva o objetivo principal deste módulo na operação do cliente.',
      inputsOutputs: {
        inputs: ['Entrada obrigatória inicial'],
        outputs: ['Entrega principal validada'],
      },
      criticalParameters: ['PARAM_EXEMPLO: descrição do parâmetro'],
      consultantFocus: 'Pontos críticos de validação técnica e funcional pelo consultor.',
      managerFocus: 'Pontos críticos de acompanhamento de prazo e escopo pelo gestor.',
    };
    onUpdateSolution({ ...solutionContent, modules: [...solutionContent.modules, newModule] });
    setSelectedModuleId(newId);
  };

  const updateRole = (roleIdx: number, patch: Partial<StakeholderRole>) => {
    const roles = solutionContent.roles.map((r, i) => (i === roleIdx ? { ...r, ...patch } : r));
    onUpdateSolution({ ...solutionContent, roles });
  };

  const deleteRole = (roleIdx: number) => {
    const roles = solutionContent.roles.filter((_, i) => i !== roleIdx);
    onUpdateSolution({ ...solutionContent, roles });
  };

  const addRole = () => {
    const newRole: StakeholderRole = {
      id: `role-${Date.now()}`,
      title: 'Novo Papel no Projeto',
      scope: 'Descreva as responsabilidades principais deste perfil na implantação.',
      primaryDecisions: 'Aprovações e definições sob sua alçada.',
      dedication: 'Dedicação esperada ao longo das fases',
    };
    onUpdateSolution({ ...solutionContent, roles: [...solutionContent.roles, newRole] });
  };

  const renderOverviewBlock = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className={`${effectiveTextColClass} flex flex-col justify-center`}>
            <EditableText
              as="p"
              allowEmpty
              placeholder="Adicionar subtítulo da seção..."
              value={solutionContent.kicker}
              onChange={(kicker) => onUpdateSolution({ ...solutionContent, kicker })}
              editMode={editMode}
              className={`text-xs font-semibold ${accent.text} tracking-wide mb-3 block`}
            />
            <EditableText
              as="h2"
              multiline
              value={solutionContent.title}
              onChange={(title) => onUpdateSolution({ ...solutionContent, title })}
              editMode={editMode}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A1628] mb-5 block"
            />
            <EditableText
              as="p"
              multiline
              allowEmpty
              placeholder="Adicionar descrição da solução..."
              value={solutionContent.description}
              onChange={(description) => onUpdateSolution({ ...solutionContent, description })}
              editMode={editMode}
              className="text-base text-slate-600 leading-relaxed max-w-[65ch] mb-6 block"
            />

            {/* Unboxed Architectural Highlights separated by hairlines */}
            <div className="group/highlights pt-6 border-t border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {solutionContent.highlights.map((hl, idx) => (
                  <div key={idx} className="group relative pr-6">
                    <div
                      className={`mb-1.5 flex items-center justify-between gap-1 transition-opacity ${
                        showLayoutControls
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                      }`}
                    >
                      <CardMoveControls
                        index={idx}
                        total={solutionContent.highlights.length}
                        onMove={(dir) =>
                          onUpdateSolution({
                            ...solutionContent,
                            highlights: reorderList(
                              solutionContent.highlights,
                              idx,
                              idx + dir
                            ),
                          })
                        }
                        label={hl.title}
                      />
                      <button
                        type="button"
                        onClick={() => deleteHighlight(idx)}
                        title="Excluir destaque"
                        aria-label={`Excluir destaque ${hl.title}`}
                        className="p-1 rounded border border-slate-200 bg-white text-slate-400 hover:text-red-600 hover:border-red-300 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <EditableText
                      as="p"
                      value={hl.metric}
                      onChange={(metric) => updateHighlight(idx, { metric })}
                      editMode={editMode}
                      className="font-mono text-xs text-[#0077A3] font-semibold tabular-nums mb-1 block"
                    />
                    <EditableText
                      as="p"
                      value={hl.title}
                      onChange={(title) => updateHighlight(idx, { title })}
                      editMode={editMode}
                      className="text-sm font-semibold text-slate-900 block"
                    />
                    <EditableText
                      as="p"
                      multiline
                      value={hl.description}
                      onChange={(description) => updateHighlight(idx, { description })}
                      editMode={editMode}
                      className="text-xs text-slate-600 mt-1 leading-relaxed block"
                    />
                  </div>
                ))}
              </div>
              <div
                className={`mt-4 transition-opacity ${
                  editMode || showLayoutControls || solutionContent.highlights.length === 0
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/highlights:opacity-100 focus-within:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={addHighlight}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0077A3] border border-slate-300 hover:border-[#0077A3] rounded-md transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Adicionar Destaque
                </button>
              </div>
              {showMedia && solutionContent.showMediaBox === false && showLayoutControls && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSolution({ ...solutionContent, showMediaBox: true })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0077A3] border border-dashed border-slate-300 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Restaurar Quadro de Mídia
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Media Column: Embedded YouTube Presentation Player + TDN Hyperlink */}
          {showMediaBox && (
            <div className={mediaColClass}>
              <div className={`relative group/media border border-slate-200 ${cardRadius} overflow-hidden bg-[#F4F7FA]`}>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSolution({ ...solutionContent, showMediaBox: false })
                  }
                  title="Excluir quadro de mídia"
                  aria-label="Excluir quadro de mídia"
                  className={`absolute top-2.5 right-2.5 z-10 p-1.5 rounded bg-white/95 border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 shadow-sm transition-opacity cursor-pointer ${
                    showLayoutControls
                      ? 'opacity-100'
                      : 'opacity-0 group-hover/media:opacity-100 focus-visible:opacity-100'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              {(() => {
                const videoId = extractYouTubeId(solutionContent.videoUrl ?? '');
                if (videoId) {
                  return (
                    <div className="group">
                      <div className="relative w-full aspect-video bg-black">
                        <iframe
                          src={`https://www.youtube.com/embed/${videoId}?rel=0`}
                          title={solutionContent.videoTitle || 'Apresentação da Solução TRE'}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                          className="absolute inset-0 w-full h-full border-0"
                        />
                      </div>
                      <div className="px-5 py-3.5 bg-[#F4F7FA] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <EditableText
                            as="p"
                            value={solutionContent.videoTitle || 'Vídeo de Apresentação · Sistema TRE'}
                            onChange={(videoTitle) =>
                              onUpdateSolution({ ...solutionContent, videoTitle })
                            }
                            editMode={editMode}
                            className="text-sm font-semibold text-[#0A1628] block truncate"
                          />
                          {editMode && (
                            <div className="mt-2 flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                                Link YouTube:
                              </span>
                              <input
                                type="url"
                                value={solutionContent.videoUrl}
                                onChange={(e) =>
                                  onUpdateSolution({
                                    ...solutionContent,
                                    videoUrl: e.target.value,
                                  })
                                }
                                placeholder="Cole a URL do YouTube..."
                                className="flex-1 min-w-0 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded text-slate-800 focus:border-[#0099CC] focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <a
                            href={`https://www.youtube.com/watch?v=${videoId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0077A3] hover:text-[#005F82] whitespace-nowrap"
                          >
                            Abrir no YouTube
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSolution({ ...solutionContent, videoUrl: '' })
                            }
                            title="Remover vídeo"
                            aria-label="Remover vídeo da apresentação"
                            className={`p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-white transition-opacity cursor-pointer ${
                              editMode
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div>
                    {(solutionContent.imageUrl || editMode) && (
                      <EditableImage
                        src={solutionContent.imageUrl}
                        defaultSrc={DEFAULT_GUIDE_CONTENT.solution.imageUrl}
                        alt="Arquitetos de tecnologia analisando o diagrama funcional do sistema TRE em tela corporativa"
                        fallbackTitle="Arquitetura da Solução TRE"
                        onChangeSrc={(imageUrl) =>
                          onUpdateSolution({ ...solutionContent, imageUrl })
                        }
                        editMode={editMode}
                        containerClassName="aspect-video w-full"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="p-4 border-t border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-600 flex items-center gap-1.5">
                          <Video className="w-4 h-4 text-[#0077A3]" aria-hidden="true" />
                          {(solutionContent.videoUrl ?? '').trim()
                            ? 'Link inválido. Informe uma URL válida do YouTube.'
                            : 'Nenhum vídeo vinculado.'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSolution({
                              ...solutionContent,
                              videoUrl:
                                'https://www.youtube.com/watch?v=puiKLOWjst8&pp=ygUJdG90dnMgdHJl',
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Carregar Vídeo Padrão
                        </button>
                      </div>
                      {editMode && (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                            Link YouTube:
                          </span>
                          <input
                            type="url"
                            value={solutionContent.videoUrl ?? ''}
                            onChange={(e) =>
                              onUpdateSolution({
                                ...solutionContent,
                                videoUrl: e.target.value,
                              })
                            }
                            placeholder="Cole a URL do YouTube..."
                            className="flex-1 min-w-0 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded text-slate-800 focus:border-[#0099CC] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* TDN TOTVS Hyperlink Button Bar */}
              {(solutionContent.tdnButtonUrl || editMode) && (
                <div className="group px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  {solutionContent.tdnButtonUrl ? (
                    <>
                      <div className="min-w-0 flex-1">
                        <EditableText
                          as="p"
                          allowEmpty
                          placeholder="Adicionar título da barra..."
                          value={
                            solutionContent.tdnSectionLabel ??
                            DEFAULT_GUIDE_CONTENT.solution.tdnSectionLabel
                          }
                          onChange={(tdnSectionLabel) =>
                            onUpdateSolution({ ...solutionContent, tdnSectionLabel })
                          }
                          editMode={editMode}
                          className="text-xs font-semibold text-slate-700 block"
                        />
                        {editMode && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                              URL do botão:
                            </span>
                            <input
                              type="url"
                              value={solutionContent.tdnButtonUrl}
                              onChange={(e) =>
                                onUpdateSolution({
                                  ...solutionContent,
                                  tdnButtonUrl: e.target.value,
                                })
                              }
                              placeholder="https://tdn.totvs.com/..."
                              className="flex-1 min-w-0 px-2.5 py-1 text-xs bg-[#F4F7FA] border border-slate-300 rounded text-slate-800 focus:border-[#0099CC] focus:outline-none"
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={solutionContent.tdnButtonUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold ${accent.primaryBtn} ${controlRadius} transition-colors whitespace-nowrap shrink-0`}
                        >
                          <EditableText
                            value={solutionContent.tdnButtonLabel || 'Documentação TDN TOTVS'}
                            onChange={(tdnButtonLabel) =>
                              onUpdateSolution({ ...solutionContent, tdnButtonLabel })
                            }
                            editMode={editMode}
                            insideInteractive
                            darkSurface
                            ariaLabel="Editar texto do botão de documentação"
                          />
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSolution({ ...solutionContent, tdnButtonUrl: '' })
                          }
                          title="Excluir botão de hiperlink"
                          aria-label="Excluir botão de hiperlink"
                          className={`p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-slate-100 transition-opacity cursor-pointer ${
                            editMode
                              ? 'opacity-100'
                              : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="w-full flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">Botão de hiperlink removido.</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({
                            ...solutionContent,
                            tdnButtonLabel: DEFAULT_GUIDE_CONTENT.solution.tdnButtonLabel,
                            tdnButtonUrl: DEFAULT_GUIDE_CONTENT.solution.tdnButtonUrl,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0077A3] border border-slate-300 hover:border-[#0077A3] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Restaurar Link TDN
                      </button>
                    </div>
                  )}
                </div>
              )}
              </div>
            </div>
          )}
        </div>
  );

  const renderModulesBlock = () => (
    <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <EditableText
                as="h3"
                value={solutionContent.explorerTitle}
                onChange={(explorerTitle) =>
                  onUpdateSolution({ ...solutionContent, explorerTitle })
                }
                editMode={editMode}
                className="font-display text-xl sm:text-2xl font-bold text-[#0A1628] block"
              />
              <EditableText
                as="p"
                value={solutionContent.explorerSubtitle}
                onChange={(explorerSubtitle) =>
                  onUpdateSolution({ ...solutionContent, explorerSubtitle })
                }
                editMode={editMode}
                className="text-sm text-slate-600 mt-1 block"
              />
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <EditableText
                as="span"
                allowEmpty
                placeholder="Etiqueta..."
                value={solutionContent.explorerBadge}
                onChange={(explorerBadge) =>
                  onUpdateSolution({ ...solutionContent, explorerBadge })
                }
                editMode={editMode}
                className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0"
              />
              <button
                type="button"
                onClick={addModule}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Adicionar Módulo
              </button>
            </div>
          </div>

          {solutionContent.modules.length === 0 || !activeModule ? (
            <div className="border border-dashed border-slate-300 rounded-lg p-10 text-center bg-[#F4F7FA]">
              <p className="text-sm text-slate-600 mb-4">
                Todos os módulos foram removidos. Adicione um novo módulo para estruturar a
                apresentação da solução.
              </p>
              <button
                type="button"
                onClick={addModule}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Adicionar Primeiro Módulo
              </button>
            </div>
          ) : (
            <div className={`grid grid-cols-1 lg:grid-cols-12 border border-slate-200 ${cardRadius} overflow-hidden bg-white`}>
              {/* Left Selector Column */}
              <div
                role="tablist"
                aria-label="Módulos do sistema TRE"
                className="lg:col-span-4 bg-[#F4F7FA] border-b lg:border-b-0 lg:border-r border-slate-200 divide-y divide-slate-200 flex flex-col"
              >
                {solutionContent.modules.map((mod, idx) => {
                  const isActive = mod.id === activeModule.id;
                  return (
                    <div
                      key={mod.id}
                      draggable={showLayoutControls || dragArmedModuleIdx === idx}
                      onDragStart={(e) => {
                        if (!showLayoutControls && dragArmedModuleIdx !== idx) return;
                        e.stopPropagation();
                        setDragModuleIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (dragModuleIdx !== null) {
                          e.preventDefault();
                          e.stopPropagation();
                        }
                      }}
                      onDrop={(e) => {
                        if (dragModuleIdx !== null && dragModuleIdx !== idx) {
                          e.preventDefault();
                          e.stopPropagation();
                          onUpdateSolution({
                            ...solutionContent,
                            modules: reorderList(solutionContent.modules, dragModuleIdx, idx),
                          });
                        }
                        setDragModuleIdx(null);
                        setDragArmedModuleIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragModuleIdx(null);
                        setDragArmedModuleIdx(null);
                      }}
                      className={`group relative flex items-stretch ${
                        isActive ? 'bg-white text-[#0A1628]' : 'text-slate-600 hover:bg-white/60'
                      } ${dragModuleIdx === idx ? 'opacity-60' : ''}`}
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedModuleId(mod.id)}
                        className="flex-1 text-left px-5 py-5 transition-colors cursor-pointer flex items-start justify-between gap-3 pr-20"
                      >
                        <div className="min-w-0 flex-1">
                          <EditableText
                            as="p"
                            value={mod.code}
                            onChange={(code) => updateModule(idx, { code })}
                            editMode={editMode}
                            insideInteractive
                            className={`font-mono text-xs font-semibold tabular-nums mb-1 block ${
                              isActive ? 'text-[#0077A3]' : 'text-slate-500'
                            }`}
                          />
                          <EditableText
                            as="p"
                            value={mod.name}
                            onChange={(name) => updateModule(idx, { name })}
                            editMode={editMode}
                            insideInteractive
                            className="font-display text-sm sm:text-base font-bold leading-snug block"
                          />
                          <EditableText
                            as="p"
                            multiline
                            value={mod.subtitle}
                            onChange={(subtitle) => updateModule(idx, { subtitle })}
                            editMode={editMode}
                            insideInteractive
                            className="text-xs text-slate-500 mt-1 block"
                          />
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 mt-1 shrink-0 transition-transform ${
                            isActive ? 'text-[#0077A3] translate-x-0.5' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <div
                        className={`absolute top-3 right-2.5 flex items-center gap-1 transition-opacity ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                        }`}
                      >
                        <span
                          onMouseDown={() => setDragArmedModuleIdx(idx)}
                          onMouseUp={() => setDragArmedModuleIdx(null)}
                          title="Arrastar módulo"
                          className="p-1 text-slate-400 hover:text-[#0077A3] cursor-grab active:cursor-grabbing"
                        >
                          <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <CardMoveControls
                          index={idx}
                          total={solutionContent.modules.length}
                          orientation="vertical"
                          onMove={(dir) =>
                            onUpdateSolution({
                              ...solutionContent,
                              modules: reorderList(solutionContent.modules, idx, idx + dir),
                            })
                          }
                          label={mod.name}
                        />
                        <button
                          type="button"
                          onClick={() => deleteModule(idx)}
                          title="Excluir módulo"
                          aria-label={`Excluir módulo ${mod.name}`}
                          className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Detail Panel */}
              <div
                role="tabpanel"
                className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <EditableText
                        as="span"
                        value={activeModule.code}
                        onChange={(code) => updateModule(activeModuleIndex, { code })}
                        editMode={editMode}
                        className="font-mono font-semibold text-[#0077A3]"
                      />
                      <span aria-hidden="true">·</span>
                      <EditableText
                        as="span"
                        allowEmpty
                        placeholder="Etiqueta..."
                        value={
                          solutionContent.moduleSpecLabel ??
                          DEFAULT_GUIDE_CONTENT.solution.moduleSpecLabel
                        }
                        onChange={(moduleSpecLabel) =>
                          onUpdateSolution({ ...solutionContent, moduleSpecLabel })
                        }
                        editMode={editMode}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteModule(activeModuleIndex)}
                      className={`inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer ${
                        editMode ? 'inline-flex' : 'hidden sm:inline-flex'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Excluir módulo
                    </button>
                  </div>

                  <EditableText
                    as="h4"
                    multiline
                    value={activeModule.name}
                    onChange={(name) => updateModule(activeModuleIndex, { name })}
                    editMode={editMode}
                    className="font-display text-xl sm:text-2xl font-bold text-[#0A1628] mb-3 block"
                  />
                  <EditableText
                    as="p"
                    multiline
                    value={activeModule.objective}
                    onChange={(objective) => updateModule(activeModuleIndex, { objective })}
                    editMode={editMode}
                    className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8 block"
                  />

                  {/* Inputs & Outputs */}
                  {(showInputs || showOutputs) && (
                  <div
                    className={`grid grid-cols-1 ${
                      showInputs && showOutputs ? 'md:grid-cols-2' : ''
                    } gap-8 pb-8 border-b border-slate-200`}
                  >
                    {showInputs && (
                    <div className="group/list">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <Layers className="w-4 h-4 text-[#0077A3]" aria-hidden="true" />
                          <EditableText
                            value={solutionContent.inputsTitle}
                            onChange={(inputsTitle) =>
                              onUpdateSolution({ ...solutionContent, inputsTitle })
                            }
                            editMode={editMode}
                          />
                        </h5>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateModule(activeModuleIndex, {
                                inputsOutputs: {
                                  ...activeModule.inputsOutputs,
                                  inputs: [
                                    ...activeModule.inputsOutputs.inputs,
                                    'Nova entrada obrigatória',
                                  ],
                                },
                              })
                            }
                            className={`inline-flex items-center gap-1 text-xs font-semibold text-[#0077A3] hover:text-[#005F82] cursor-pointer transition-opacity ${
                              showLayoutControls || editMode
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/list:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            Adicionar
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSolution({ ...solutionContent, showInputsSection: false })
                            }
                            title="Excluir bloco de entradas"
                            aria-label="Excluir bloco de entradas"
                            className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                              showLayoutControls
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/list:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <ul className="space-y-2.5">
                        {activeModule.inputsOutputs.inputs.map((item, inputIdx) => (
                          <li
                            key={inputIdx}
                            className="group text-sm text-slate-700 flex items-start gap-2 leading-snug"
                          >
                            <Check
                              className="w-4 h-4 text-[#0077A3] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <EditableText
                              as="span"
                              multiline
                              allowEmpty
                              placeholder="Descreva a entrada..."
                              value={item}
                              onChange={(val) => {
                                const nextInputs = activeModule.inputsOutputs.inputs.map((x, i) =>
                                  i === inputIdx ? val : x
                                );
                                updateModule(activeModuleIndex, {
                                  inputsOutputs: {
                                    ...activeModule.inputsOutputs,
                                    inputs: nextInputs,
                                  },
                                });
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
                                disabled={inputIdx === 0}
                                onClick={() =>
                                  updateModule(activeModuleIndex, {
                                    inputsOutputs: {
                                      ...activeModule.inputsOutputs,
                                      inputs: reorderList(
                                        activeModule.inputsOutputs.inputs,
                                        inputIdx,
                                        inputIdx - 1
                                      ),
                                    },
                                  })
                                }
                                title="Mover para cima"
                                aria-label="Mover entrada para cima"
                                className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={inputIdx >= activeModule.inputsOutputs.inputs.length - 1}
                                onClick={() =>
                                  updateModule(activeModuleIndex, {
                                    inputsOutputs: {
                                      ...activeModule.inputsOutputs,
                                      inputs: reorderList(
                                        activeModule.inputsOutputs.inputs,
                                        inputIdx,
                                        inputIdx + 1
                                      ),
                                    },
                                  })
                                }
                                title="Mover para baixo"
                                aria-label="Mover entrada para baixo"
                                className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const nextInputs = activeModule.inputsOutputs.inputs.filter(
                                    (_, i) => i !== inputIdx
                                  );
                                  updateModule(activeModuleIndex, {
                                    inputsOutputs: {
                                      ...activeModule.inputsOutputs,
                                      inputs: nextInputs,
                                    },
                                  });
                                }}
                                title="Excluir entrada"
                                aria-label="Excluir entrada"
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

                    {showOutputs && (
                    <div className="group/list">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#0077A3]" aria-hidden="true" />
                          <EditableText
                            value={solutionContent.outputsTitle}
                            onChange={(outputsTitle) =>
                              onUpdateSolution({ ...solutionContent, outputsTitle })
                            }
                            editMode={editMode}
                          />
                        </h5>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateModule(activeModuleIndex, {
                                inputsOutputs: {
                                  ...activeModule.inputsOutputs,
                                  outputs: [
                                    ...activeModule.inputsOutputs.outputs,
                                    'Nova saída ou entrega do módulo',
                                  ],
                                },
                              })
                            }
                            className={`inline-flex items-center gap-1 text-xs font-semibold text-[#0077A3] hover:text-[#005F82] cursor-pointer transition-opacity ${
                              showLayoutControls || editMode
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/list:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            Adicionar
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSolution({ ...solutionContent, showOutputsSection: false })
                            }
                            title="Excluir bloco de saídas"
                            aria-label="Excluir bloco de saídas"
                            className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                              showLayoutControls
                                ? 'opacity-100'
                                : 'opacity-0 group-hover/list:opacity-100 focus-visible:opacity-100'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <ul className="space-y-2.5">
                        {activeModule.inputsOutputs.outputs.map((item, outIdx) => (
                          <li
                            key={outIdx}
                            className="group text-sm text-slate-700 flex items-start gap-2 leading-snug"
                          >
                            <Check
                              className="w-4 h-4 text-[#0077A3] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <EditableText
                              as="span"
                              multiline
                              allowEmpty
                              placeholder="Descreva a saída..."
                              value={item}
                              onChange={(val) => {
                                const nextOutputs = activeModule.inputsOutputs.outputs.map(
                                  (x, i) => (i === outIdx ? val : x)
                                );
                                updateModule(activeModuleIndex, {
                                  inputsOutputs: {
                                    ...activeModule.inputsOutputs,
                                    outputs: nextOutputs,
                                  },
                                });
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
                                disabled={outIdx === 0}
                                onClick={() =>
                                  updateModule(activeModuleIndex, {
                                    inputsOutputs: {
                                      ...activeModule.inputsOutputs,
                                      outputs: reorderList(
                                        activeModule.inputsOutputs.outputs,
                                        outIdx,
                                        outIdx - 1
                                      ),
                                    },
                                  })
                                }
                                title="Mover para cima"
                                aria-label="Mover saída para cima"
                                className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={
                                  outIdx >= activeModule.inputsOutputs.outputs.length - 1
                                }
                                onClick={() =>
                                  updateModule(activeModuleIndex, {
                                    inputsOutputs: {
                                      ...activeModule.inputsOutputs,
                                      outputs: reorderList(
                                        activeModule.inputsOutputs.outputs,
                                        outIdx,
                                        outIdx + 1
                                      ),
                                    },
                                  })
                                }
                                title="Mover para baixo"
                                aria-label="Mover saída para baixo"
                                className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const nextOutputs = activeModule.inputsOutputs.outputs.filter(
                                    (_, i) => i !== outIdx
                                  );
                                  updateModule(activeModuleIndex, {
                                    inputsOutputs: {
                                      ...activeModule.inputsOutputs,
                                      outputs: nextOutputs,
                                    },
                                  });
                                }}
                                title="Excluir saída"
                                aria-label="Excluir saída"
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
                  </div>
                  )}

                  {/* Critical Parameters */}
                  {showParams && (
                  <div className="group/params py-6 border-b border-slate-200">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        <EditableText
                          value={solutionContent.paramsTitle}
                          onChange={(paramsTitle) =>
                            onUpdateSolution({ ...solutionContent, paramsTitle })
                          }
                          editMode={editMode}
                        />
                      </h5>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateModule(activeModuleIndex, {
                              criticalParameters: [
                                ...activeModule.criticalParameters,
                                'PARAM_NOVO: descreva o comportamento deste parâmetro',
                              ],
                            })
                          }
                          className={`inline-flex items-center gap-1 text-xs font-semibold text-[#0077A3] hover:text-[#005F82] cursor-pointer transition-opacity ${
                            showLayoutControls || editMode
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/params:opacity-100 focus-visible:opacity-100'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Adicionar Parâmetro
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSolution({ ...solutionContent, showParamsSection: false })
                          }
                          title="Excluir parâmetros críticos"
                          aria-label="Excluir parâmetros críticos"
                          className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                            showLayoutControls
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/params:opacity-100 focus-visible:opacity-100'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {activeModule.criticalParameters.map((param, paramIdx) => (
                        <div key={paramIdx} className="group flex items-center gap-1.5 text-sm">
                          <EditableText
                            as="p"
                            multiline
                            allowEmpty
                            placeholder="Parâmetro..."
                            value={param}
                            onChange={(val) => {
                              const nextParams = activeModule.criticalParameters.map((p, i) =>
                                i === paramIdx ? val : p
                              );
                              updateModule(activeModuleIndex, { criticalParameters: nextParams });
                            }}
                            editMode={editMode}
                            className="flex-1 font-mono text-xs sm:text-sm text-slate-800 bg-[#F4F7FA] px-2.5 py-1.5 rounded border border-slate-200 block"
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
                              disabled={paramIdx === 0}
                              onClick={() =>
                                updateModule(activeModuleIndex, {
                                  criticalParameters: reorderList(
                                    activeModule.criticalParameters,
                                    paramIdx,
                                    paramIdx - 1
                                  ),
                                })
                              }
                              title="Mover parâmetro para cima"
                              aria-label="Mover parâmetro para cima"
                              className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={paramIdx >= activeModule.criticalParameters.length - 1}
                              onClick={() =>
                                updateModule(activeModuleIndex, {
                                  criticalParameters: reorderList(
                                    activeModule.criticalParameters,
                                    paramIdx,
                                    paramIdx + 1
                                  ),
                                })
                              }
                              title="Mover parâmetro para baixo"
                              aria-label="Mover parâmetro para baixo"
                              className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const nextParams = activeModule.criticalParameters.filter(
                                  (_, i) => i !== paramIdx
                                );
                                updateModule(activeModuleIndex, { criticalParameters: nextParams });
                              }}
                              title="Excluir parâmetro"
                              aria-label="Excluir parâmetro"
                              className="p-1.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  )}
                </div>

                {/* Consultant vs Manager Focus */}
                {(showConsultantFocus || showManagerFocus) && (
                <div
                  className={`pt-6 grid grid-cols-1 ${
                    showConsultantFocus && showManagerFocus ? 'md:grid-cols-2' : ''
                  } gap-6`}
                >
                  {showConsultantFocus && (
                  <div className="group/focus">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <EditableText
                        as="p"
                        value={solutionContent.consultantFocusTitle}
                        onChange={(consultantFocusTitle) =>
                          onUpdateSolution({ ...solutionContent, consultantFocusTitle })
                        }
                        editMode={editMode}
                        className="text-xs font-bold text-[#0077A3] block"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({ ...solutionContent, showConsultantFocus: false })
                        }
                        title="Excluir Foco do Consultor"
                        aria-label="Excluir Foco do Consultor"
                        className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/focus:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <EditableText
                      as="p"
                      multiline
                      allowEmpty
                      placeholder="Adicionar foco do consultor..."
                      value={activeModule.consultantFocus}
                      onChange={(consultantFocus) =>
                        updateModule(activeModuleIndex, { consultantFocus })
                      }
                      editMode={editMode}
                      className="text-sm text-slate-700 leading-relaxed block"
                    />
                  </div>
                  )}
                  {showManagerFocus && (
                  <div className="group/focus">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <EditableText
                        as="p"
                        value={solutionContent.managerFocusTitle}
                        onChange={(managerFocusTitle) =>
                          onUpdateSolution({ ...solutionContent, managerFocusTitle })
                        }
                        editMode={editMode}
                        className="text-xs font-bold text-[#0A1628] block"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({ ...solutionContent, showManagerFocus: false })
                        }
                        title="Excluir Foco do Gestor"
                        aria-label="Excluir Foco do Gestor"
                        className={`p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/focus:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <EditableText
                      as="p"
                      multiline
                      allowEmpty
                      placeholder="Adicionar foco do gestor..."
                      value={activeModule.managerFocus}
                      onChange={(managerFocus) =>
                        updateModule(activeModuleIndex, { managerFocus })
                      }
                      editMode={editMode}
                      className="text-sm text-slate-700 leading-relaxed block"
                    />
                  </div>
                  )}
                </div>
                )}

                {showLayoutControls && hasHiddenModuleParts && (
                  <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-500 font-medium mr-1">Restaurar campos:</span>
                    {!showInputs && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({ ...solutionContent, showInputsSection: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Entradas
                      </button>
                    )}
                    {!showOutputs && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({ ...solutionContent, showOutputsSection: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Saídas
                      </button>
                    )}
                    {!showParams && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({ ...solutionContent, showParamsSection: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Parâmetros
                      </button>
                    )}
                    {!showConsultantFocus && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({ ...solutionContent, showConsultantFocus: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Foco Consultor
                      </button>
                    )}
                    {!showManagerFocus && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolution({ ...solutionContent, showManagerFocus: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-300 text-slate-600 hover:text-[#0077A3] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Foco Gestor
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
  );

  const renderRolesBlock = () => (
    <div className="group/roles">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-[#0077A3]" aria-hidden="true" />
              <EditableText
                as="h3"
                value={solutionContent.rolesTitle}
                onChange={(rolesTitle) => onUpdateSolution({ ...solutionContent, rolesTitle })}
                editMode={editMode}
                className="font-display text-xl sm:text-2xl font-bold text-[#0A1628]"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addRole}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0077A3] border border-slate-300 hover:border-[#0077A3] rounded-md transition-opacity cursor-pointer ${
                  showLayoutControls || editMode || solutionContent.roles.length === 0
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/roles:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Adicionar Papel
              </button>
              <button
                type="button"
                onClick={onDeleteThisBlock}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-300 rounded-md transition-opacity cursor-pointer ${
                  showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/roles:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Excluir Quadro
              </button>
            </div>
          </div>

          {solutionContent.roles.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-lg p-8 text-center bg-[#F4F7FA] text-sm text-slate-600">
              Nenhum papel cadastrado. Clique em &ldquo;Adicionar Papel&rdquo; para criar um perfil.
            </div>
          ) : (
            <div className={`grid ${rolesGridClass} gap-5`}>
              {solutionContent.roles.map((role, idx) => (
                <div
                  key={role.id}
                  draggable={showLayoutControls || dragArmedRoleIdx === idx}
                  onDragStart={(e) => {
                    if (!showLayoutControls && dragArmedRoleIdx !== idx) return;
                    e.stopPropagation();
                    setDragRoleIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    if (dragRoleIdx !== null) {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  }}
                  onDrop={(e) => {
                    if (dragRoleIdx !== null && dragRoleIdx !== idx) {
                      e.preventDefault();
                      e.stopPropagation();
                      onUpdateSolution({
                        ...solutionContent,
                        roles: reorderList(solutionContent.roles, dragRoleIdx, idx),
                      });
                    }
                    setDragRoleIdx(null);
                    setDragArmedRoleIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragRoleIdx(null);
                    setDragArmedRoleIdx(null);
                  }}
                  className={`group relative p-6 flex flex-col justify-between border border-slate-200 ${cardRadius} bg-[#F4F7FA] ${
                    dragRoleIdx === idx ? 'opacity-60' : ''
                  }`}
                >
                  <div
                    className={`mb-3 flex items-center justify-between gap-2 pb-2 border-b border-slate-200 transition-opacity ${
                      showLayoutControls
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                    }`}
                  >
                    <span
                      onMouseDown={() => setDragArmedRoleIdx(idx)}
                      onMouseUp={() => setDragArmedRoleIdx(null)}
                      title="Arrastar papel"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 hover:text-[#0077A3] cursor-grab active:cursor-grabbing select-none"
                    >
                      <GripVertical className="w-3 h-3" aria-hidden="true" />
                      Mover
                    </span>
                    <div className="flex items-center gap-1">
                      <CardMoveControls
                        index={idx}
                        total={solutionContent.roles.length}
                        onMove={(dir) =>
                          onUpdateSolution({
                            ...solutionContent,
                            roles: reorderList(solutionContent.roles, idx, idx + dir),
                          })
                        }
                        label={role.title}
                      />
                      <button
                        type="button"
                        onClick={() => deleteRole(idx)}
                        title="Excluir papel"
                        aria-label={`Excluir papel ${role.title}`}
                        className="p-1 rounded bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-300 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="pr-6">
                    <EditableText
                      as="h4"
                      multiline
                      value={role.title}
                      onChange={(title) => updateRole(idx, { title })}
                      editMode={editMode}
                      className="font-display text-base font-bold text-[#0A1628] mb-2 block"
                    />
                    <EditableText
                      as="p"
                      multiline
                      value={role.scope}
                      onChange={(scope) => updateRole(idx, { scope })}
                      editMode={editMode}
                      className="text-sm text-slate-600 leading-relaxed mb-4 block"
                    />
                  </div>
                  <div className="pt-4 border-t border-slate-200 space-y-2">
                    <div>
                      <EditableText
                        as="p"
                        value={
                          solutionContent.roleDecisionLabel ??
                          DEFAULT_GUIDE_CONTENT.solution.roleDecisionLabel
                        }
                        onChange={(roleDecisionLabel) =>
                          onUpdateSolution({ ...solutionContent, roleDecisionLabel })
                        }
                        editMode={editMode}
                        className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block"
                      />
                      <EditableText
                        as="p"
                        multiline
                        allowEmpty
                        placeholder="Decisões principais..."
                        value={role.primaryDecisions}
                        onChange={(primaryDecisions) => updateRole(idx, { primaryDecisions })}
                        editMode={editMode}
                        className="text-xs text-slate-800 mt-0.5 leading-relaxed block"
                      />
                    </div>
                    <div>
                      <EditableText
                        as="p"
                        value={
                          solutionContent.roleDedicationLabel ??
                          DEFAULT_GUIDE_CONTENT.solution.roleDedicationLabel
                        }
                        onChange={(roleDedicationLabel) =>
                          onUpdateSolution({ ...solutionContent, roleDedicationLabel })
                        }
                        editMode={editMode}
                        className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block"
                      />
                      <EditableText
                        as="p"
                        multiline
                        allowEmpty
                        placeholder="Dedicação esperada..."
                        value={role.dedication}
                        onChange={(dedication) => updateRole(idx, { dedication })}
                        editMode={editMode}
                        className="text-xs text-[#0077A3] font-medium mt-0.5 block"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
  );

  const inner =
    blockKey === 'solution:overview'
      ? renderOverviewBlock()
      : blockKey === 'solution:modules'
        ? renderModulesBlock()
        : renderRolesBlock();

  if (sectionSurface === 'dark') {
    return (
      <div className={`bg-white text-slate-900 ${cardRadius} p-6 sm:p-8 border border-slate-200`}>
        {inner}
      </div>
    );
  }

  return inner;
}
