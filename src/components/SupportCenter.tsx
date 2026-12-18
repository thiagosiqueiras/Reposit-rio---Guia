import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckSquare,
  Copy,
  GripVertical,
  Headphones,
  Plus,
  Search,
  Square,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_GUIDE_CONTENT,
  GuideContent,
  KnowledgeArticle,
  SeverityRow,
  SupportTier,
  TriageScenario,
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
import { stripRichText } from '../utils/richText';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { CardMoveControls } from './LayoutEditorDrawer';

interface SupportBlockViewProps {
  blockKey:
    | 'support:header'
    | 'support:tiers'
    | 'support:severities'
    | 'support:triage'
    | 'support:kb';
  supportContent: GuideContent['support'];
  onUpdateSupport: (next: GuideContent['support']) => void;
  editMode: boolean;
  showLayoutControls: boolean;
  layoutConfig: LayoutConfig;
  sectionSettings: SectionLayoutSettings;
  sectionSurface: SectionSurface;
  onDeleteThisBlock: () => void;
}

export function SupportBlockView({
  blockKey,
  supportContent,
  onUpdateSupport,
  editMode,
  showLayoutControls,
  layoutConfig,
  sectionSettings,
  sectionSurface,
  onDeleteThisBlock,
}: SupportBlockViewProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    supportContent.triageScenarios[0]?.id ?? ''
  );
  const [evidenceChecked, setEvidenceChecked] = useState<Record<string, boolean>>({});
  const [clientName, setClientName] = useState<string>('');
  const [environment, setEnvironment] = useState<'Homologação' | 'Produção'>('Homologação');
  const [incidentSummary, setIncidentSummary] = useState<string>('');
  const [copiedTicket, setCopiedTicket] = useState<boolean>(false);
  const [kbQuery, setKbQuery] = useState<string>('');
  const [dragTierIdx, setDragTierIdx] = useState<number | null>(null);
  const [dragArmedTierIdx, setDragArmedTierIdx] = useState<number | null>(null);
  const [dragSeverityIdx, setDragSeverityIdx] = useState<number | null>(null);
  const [dragArmedSeverityIdx, setDragArmedSeverityIdx] = useState<number | null>(null);

  const activeScenarioIndex = Math.max(
    0,
    supportContent.triageScenarios.findIndex((s) => s.id === selectedScenarioId)
  );
  const activeScenario: TriageScenario | undefined =
    supportContent.triageScenarios[activeScenarioIndex];

  const cardRadius = CARD_RADIUS_CLASSES[layoutConfig.radius];
  const controlRadius = CONTROL_RADIUS_CLASSES[layoutConfig.radius];
  const accent = ACCENT_THEMES[layoutConfig.accent];
  const hasVisual = Boolean(supportContent.imageUrl || editMode);
  const { textColClass, mediaColClass, showMedia } = getSplitLayoutClasses(
    sectionSettings.mediaPosition,
    sectionSettings.splitRatio,
    hasVisual
  );
  const tiersGridClass = getResponsiveGridColsClass(sectionSettings.gridCols);

  type SeverityColKey = 'level' | 'impact' | 'firstResponse' | 'workaroundTarget' | 'example';
  const severityColDefs: { key: SeverityColKey; first?: boolean; nowrap?: boolean }[] = [
    { key: 'level', first: true, nowrap: true },
    { key: 'impact' },
    { key: 'firstResponse', nowrap: true },
    { key: 'workaroundTarget', nowrap: true },
    { key: 'example' },
  ];
  const hiddenSeveritySet = new Set<SeverityColKey>(
    (supportContent.hiddenSeverityCols ?? []) as SeverityColKey[]
  );
  const visibleSeverityCols = severityColDefs.filter((c) => !hiddenSeveritySet.has(c.key));
  const hideSeverityCol = (colKey: SeverityColKey) => {
    if (visibleSeverityCols.length <= 1) return;
    const next = Array.from(new Set([...hiddenSeveritySet, colKey]));
    onUpdateSupport({ ...supportContent, hiddenSeverityCols: next });
  };
  const severityColumnsMap =
    supportContent.severityColumns ?? DEFAULT_GUIDE_CONTENT.support.severityColumns;

  const showDiagnosticSteps = supportContent.showDiagnosticSteps !== false;
  const showEvidenceChecklist = supportContent.showEvidenceChecklist !== false;
  const showTriageClientField = supportContent.showTriageClientField !== false;
  const showTriageEnvField = supportContent.showTriageEnvField !== false;
  const showTriageSummaryField = supportContent.showTriageSummaryField !== false;
  const showTriageCopyBar = supportContent.showTriageCopyBar !== false;
  const showKbSearch = supportContent.showKbSearch !== false;
  const hasHiddenTriageParts =
    !showDiagnosticSteps ||
    !showEvidenceChecklist ||
    !showTriageClientField ||
    !showTriageEnvField ||
    !showTriageSummaryField ||
    !showTriageCopyBar;

  const updateTier = (idx: number, patch: Partial<SupportTier>) => {
    const tiers = supportContent.tiers.map((t, i) => (i === idx ? { ...t, ...patch } : t));
    onUpdateSupport({ ...supportContent, tiers });
  };

  const deleteTier = (idx: number) => {
    const tiers = supportContent.tiers.filter((_, i) => i !== idx);
    onUpdateSupport({ ...supportContent, tiers });
  };

  const addTier = () => {
    const nextLevel = `N${supportContent.tiers.length + 1}`;
    const newTier: SupportTier = {
      level: nextLevel,
      name: 'Nova Camada de Suporte',
      scope: 'Descreva o escopo de atendimento e responsabilidades desta camada.',
      responseSla: 'Até 1 h',
      resolutionTarget: 'Até 8 h úteis',
      window: 'Seg–Sex · 08h às 18h',
      escalationRule: 'Critério objetivo para escalonamento à camada seguinte.',
    };
    onUpdateSupport({ ...supportContent, tiers: [...supportContent.tiers, newTier] });
  };

  const updateSeverity = (idx: number, patch: Partial<SeverityRow>) => {
    const severities = supportContent.severities.map((s, i) =>
      i === idx ? { ...s, ...patch } : s
    );
    onUpdateSupport({ ...supportContent, severities });
  };

  const deleteSeverity = (idx: number) => {
    const severities = supportContent.severities.filter((_, i) => i !== idx);
    onUpdateSupport({ ...supportContent, severities });
  };

  const addSeverity = () => {
    const newSev: SeverityRow = {
      code: 'P3',
      label: `P${supportContent.severities.length + 1} · Nova Severidade`,
      impact: 'Descreva o impacto operacional para este nível.',
      firstResponse: '2 horas',
      workaroundTarget: '24 horas úteis',
      example: 'Exemplo típico durante a implantação.',
    };
    onUpdateSupport({ ...supportContent, severities: [...supportContent.severities, newSev] });
  };

  const updateScenario = (idx: number, patch: Partial<TriageScenario>) => {
    const triageScenarios = supportContent.triageScenarios.map((sc, i) =>
      i === idx ? { ...sc, ...patch } : sc
    );
    onUpdateSupport({ ...supportContent, triageScenarios });
  };

  const deleteScenario = (idx: number) => {
    const remaining = supportContent.triageScenarios.filter((_, i) => i !== idx);
    onUpdateSupport({ ...supportContent, triageScenarios: remaining });
    if (remaining.length > 0 && supportContent.triageScenarios[idx]?.id === activeScenario?.id) {
      setSelectedScenarioId(remaining[0].id);
    }
  };

  const addScenario = () => {
    const newId = `cenario-${Date.now()}`;
    const newScenario: TriageScenario = {
      id: newId,
      title: 'Novo Cenário de Triagem',
      defaultSeverity: 'P2',
      recommendedTier: 'N2 · Especialista de Implantação',
      diagnosticSteps: ['Passo inicial de verificação pelo consultor.'],
      requiredEvidence: ['Print ou log do comportamento observado.'],
    };
    onUpdateSupport({
      ...supportContent,
      triageScenarios: [...supportContent.triageScenarios, newScenario],
    });
    setSelectedScenarioId(newId);
  };

  const updateKbArticle = (idx: number, patch: Partial<KnowledgeArticle>) => {
    const kbArticles = supportContent.kbArticles.map((kb, i) =>
      i === idx ? { ...kb, ...patch } : kb
    );
    onUpdateSupport({ ...supportContent, kbArticles });
  };

  const deleteKbArticle = (idx: number) => {
    const kbArticles = supportContent.kbArticles.filter((_, i) => i !== idx);
    onUpdateSupport({ ...supportContent, kbArticles });
  };

  const addKbArticle = () => {
    const newKb: KnowledgeArticle = {
      id: `kb-${Date.now()}`,
      category: 'Nova Categoria',
      question: 'Nova dúvida frequente de implantação',
      answer: 'Clique para registrar a orientação oficial ou procedimento recomendado.',
      audience: 'Consultor · Gestor',
    };
    onUpdateSupport({ ...supportContent, kbArticles: [...supportContent.kbArticles, newKb] });
  };

  const toggleEvidence = (key: string) => {
    setEvidenceChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredKbWithIdx = supportContent.kbArticles
    .map((article, originalIndex) => ({ article, originalIndex }))
    .filter(({ article }) => {
      const q = kbQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        stripRichText(article.question).toLowerCase().includes(q) ||
        stripRichText(article.answer).toLowerCase().includes(q) ||
        stripRichText(article.category).toLowerCase().includes(q)
      );
    });

  const generateTicketText = () => {
    if (!activeScenario) return '';
    const collected = activeScenario.requiredEvidence
      .map((ev, index) => {
        const key = `${activeScenario.id}-ev-${index}`;
        const mark = evidenceChecked[key] ? '[x]' : '[ ]';
        return `${mark} ${stripRichText(ev)}`;
      })
      .join('\n');

    return [
      `CHAMADO DE SUPORTE · IMPLANTAÇÃO TRE`,
      `Cenário: ${stripRichText(activeScenario.title)}`,
      `Severidade Sugerida: ${stripRichText(activeScenario.defaultSeverity)}`,
      `Fila Recomendada: ${stripRichText(activeScenario.recommendedTier)}`,
      `Projeto / Cliente: ${clientName.trim() || 'Não informado'}`,
      `Ambiente: ${environment}`,
      ``,
      `Descrição Objetiva:`,
      incidentSummary.trim() || '(Descrever passo a passo para reprodução e impacto)',
      ``,
      `Evidências Anexadas:`,
      collected,
    ].join('\n');
  };

  const handleCopyTicket = async () => {
    try {
      await navigator.clipboard.writeText(generateTicketText());
      setCopiedTicket(true);
      window.setTimeout(() => setCopiedTicket(false), 2400);
    } catch {
      setCopiedTicket(false);
    }
  };

  const renderHeaderBlock = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className={`${textColClass} flex flex-col justify-center`}>
            <EditableText
              as="p"
              allowEmpty
              placeholder="Adicionar subtítulo da seção..."
              value={supportContent.kicker}
              onChange={(kicker) => onUpdateSupport({ ...supportContent, kicker })}
              editMode={editMode}
              className={`text-xs font-semibold ${accent.text} tracking-wide mb-3 block`}
            />
            <EditableText
              as="h2"
              multiline
              value={supportContent.title}
              onChange={(title) => onUpdateSupport({ ...supportContent, title })}
              editMode={editMode}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A1628] mb-5 block"
            />
            <EditableText
              as="p"
              multiline
              allowEmpty
              placeholder="Adicionar descrição de suporte..."
              value={supportContent.description}
              onChange={(description) => onUpdateSupport({ ...supportContent, description })}
              editMode={editMode}
              className="text-base text-slate-600 leading-relaxed max-w-[65ch] mb-6 block"
            />

            {/* Support Tiers Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200">
              {supportContent.tiers.map((tier, idx) => (
                <div key={tier.level + idx} className="group relative pr-6">
                  <button
                    type="button"
                    onClick={() => deleteTier(idx)}
                    title="Excluir camada"
                    aria-label={`Excluir camada ${tier.level}`}
                    className={`absolute top-0 right-0 p-1 rounded text-slate-400 hover:text-red-600 transition-opacity cursor-pointer ${
                      showLayoutControls || editMode
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                    }`}
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <p className="font-mono text-xs font-semibold text-[#0077A3] tabular-nums flex items-center gap-1 flex-wrap">
                    <EditableText
                      allowEmpty
                      placeholder="Nível"
                      value={tier.level}
                      onChange={(level) => updateTier(idx, { level })}
                      editMode={editMode}
                    />
                    <EditableText
                      allowEmpty
                      placeholder="· Resp."
                      value={
                        supportContent.tierResponsePrefix ??
                        DEFAULT_GUIDE_CONTENT.support.tierResponsePrefix
                      }
                      onChange={(tierResponsePrefix) =>
                        onUpdateSupport({ ...supportContent, tierResponsePrefix })
                      }
                      editMode={editMode}
                    />
                    <EditableText
                      allowEmpty
                      placeholder="SLA"
                      value={tier.responseSla}
                      onChange={(responseSla) => updateTier(idx, { responseSla })}
                      editMode={editMode}
                    />
                  </p>
                  <EditableText
                    as="p"
                    allowEmpty
                    placeholder="Nome da camada"
                    value={tier.name}
                    onChange={(name) => updateTier(idx, { name })}
                    editMode={editMode}
                    className="text-sm font-semibold text-slate-900 mt-1 block"
                  />
                  <EditableText
                    as="p"
                    allowEmpty
                    placeholder="Janela de atendimento"
                    value={tier.window}
                    onChange={(window) => updateTier(idx, { window })}
                    editMode={editMode}
                    className="text-xs text-slate-500 mt-1 block"
                  />
                </div>
              ))}
            </div>
          </div>

          {showMedia && (
            <EditableImage
              src={supportContent.imageUrl}
              defaultSrc={DEFAULT_GUIDE_CONTENT.support.imageUrl}
              alt="Especialista em mesa de suporte técnico analisando logs e chamados de implantação TRE"
              fallbackTitle="Central de Suporte TRE"
              onChangeSrc={(imageUrl) => onUpdateSupport({ ...supportContent, imageUrl })}
              editMode={editMode}
              containerClassName={`${mediaColClass} ${cardRadius} border border-slate-200 min-h-[260px]`}
              className="w-full h-full lg:h-full object-cover"
            />
          )}
        </div>
  );

  const renderTiersBlock = () => (
    <div className="group/tiers">
          <div
            className={`mb-3 flex justify-end transition-opacity ${
              editMode || showLayoutControls || supportContent.tiers.length === 0
                ? 'opacity-100'
                : 'opacity-0 group-hover/tiers:opacity-100 focus-within:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={addTier}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Adicionar Camada de Suporte
            </button>
          </div>

          {supportContent.tiers.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-lg p-8 text-center bg-[#F4F7FA] text-sm text-slate-600">
              Nenhuma camada de atendimento cadastrada. Clique em &ldquo;Adicionar Camada de
              Suporte&rdquo;.
            </div>
          ) : (
            <div className={`grid ${tiersGridClass} gap-5`}>
              {supportContent.tiers.map((tier, idx) => (
                <div
                  key={tier.level + idx}
                  draggable={showLayoutControls || dragArmedTierIdx === idx}
                  onDragStart={(e) => {
                    if (!showLayoutControls && dragArmedTierIdx !== idx) return;
                    e.stopPropagation();
                    setDragTierIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    if (dragTierIdx !== null) {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  }}
                  onDrop={(e) => {
                    if (dragTierIdx !== null && dragTierIdx !== idx) {
                      e.preventDefault();
                      e.stopPropagation();
                      onUpdateSupport({
                        ...supportContent,
                        tiers: reorderList(supportContent.tiers, dragTierIdx, idx),
                      });
                    }
                    setDragTierIdx(null);
                    setDragArmedTierIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragTierIdx(null);
                    setDragArmedTierIdx(null);
                  }}
                  className={`group relative p-6 sm:p-7 flex flex-col justify-between border border-slate-200 ${cardRadius} bg-[#F4F7FA] ${
                    dragTierIdx === idx ? 'opacity-60' : ''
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
                      onMouseDown={() => setDragArmedTierIdx(idx)}
                      onMouseUp={() => setDragArmedTierIdx(null)}
                      title="Arrastar camada"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 hover:text-[#0077A3] cursor-grab active:cursor-grabbing select-none"
                    >
                      <GripVertical className="w-3 h-3" aria-hidden="true" />
                      Mover
                    </span>
                    <div className="flex items-center gap-1">
                      <CardMoveControls
                        index={idx}
                        total={supportContent.tiers.length}
                        onMove={(dir) =>
                          onUpdateSupport({
                            ...supportContent,
                            tiers: reorderList(supportContent.tiers, idx, idx + dir),
                          })
                        }
                        label={tier.level}
                      />
                      <button
                        type="button"
                        onClick={() => deleteTier(idx)}
                        title="Excluir camada"
                        aria-label={`Excluir camada ${tier.level}`}
                        className="p-1 rounded bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-300 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3 pr-7">
                      <span className="font-mono text-sm font-bold text-[#0077A3] tabular-nums">
                        <EditableText
                          value={
                            supportContent.tierPrefix ??
                            DEFAULT_GUIDE_CONTENT.support.tierPrefix
                          }
                          onChange={(tierPrefix) =>
                            onUpdateSupport({ ...supportContent, tierPrefix })
                          }
                          editMode={editMode}
                        />{' '}
                        <EditableText
                          value={tier.level}
                          onChange={(level) => updateTier(idx, { level })}
                          editMode={editMode}
                        />
                      </span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        <EditableText
                          value={
                            supportContent.tierMetaPrefix ??
                            DEFAULT_GUIDE_CONTENT.support.tierMetaPrefix
                          }
                          onChange={(tierMetaPrefix) =>
                            onUpdateSupport({ ...supportContent, tierMetaPrefix })
                          }
                          editMode={editMode}
                        />{' '}
                        <EditableText
                          value={tier.resolutionTarget}
                          onChange={(resolutionTarget) => updateTier(idx, { resolutionTarget })}
                          editMode={editMode}
                        />
                      </span>
                    </div>
                    <EditableText
                      as="h3"
                      multiline
                      value={tier.name}
                      onChange={(name) => updateTier(idx, { name })}
                      editMode={editMode}
                      className="font-display text-lg font-bold text-[#0A1628] mb-2 block"
                    />
                    <EditableText
                      as="p"
                      multiline
                      value={tier.scope}
                      onChange={(scope) => updateTier(idx, { scope })}
                      editMode={editMode}
                      className="text-sm text-slate-600 leading-relaxed mb-6 block"
                    />
                  </div>
                  <div className="pt-4 border-t border-slate-200">
                    <EditableText
                      as="p"
                      value={
                        supportContent.tierEscalationLabel ??
                        DEFAULT_GUIDE_CONTENT.support.tierEscalationLabel
                      }
                      onChange={(tierEscalationLabel) =>
                        onUpdateSupport({ ...supportContent, tierEscalationLabel })
                      }
                      editMode={editMode}
                      className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block"
                    />
                    <EditableText
                      as="p"
                      multiline
                      value={tier.escalationRule}
                      onChange={(escalationRule) => updateTier(idx, { escalationRule })}
                      editMode={editMode}
                      className="text-xs text-slate-700 leading-relaxed block"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
  );

  const renderSeveritiesBlock = () => (
    <div className={`group/severities border border-slate-200 ${cardRadius} overflow-hidden`}>
          <div className="p-6 sm:p-8 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <EditableText
                as="h3"
                value={supportContent.severityTitle}
                onChange={(severityTitle) =>
                  onUpdateSupport({ ...supportContent, severityTitle })
                }
                editMode={editMode}
                className="font-display text-xl font-bold text-[#0A1628] block"
              />
              <EditableText
                as="p"
                multiline
                value={supportContent.severitySubtitle}
                onChange={(severitySubtitle) =>
                  onUpdateSupport({ ...supportContent, severitySubtitle })
                }
                editMode={editMode}
                className="text-sm text-slate-600 mt-1 block"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {hiddenSeveritySet.size > 0 && showLayoutControls && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSupport({ ...supportContent, hiddenSeverityCols: [] })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-[#0077A3] border border-dashed border-slate-300 rounded-md cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Colunas ({hiddenSeveritySet.size})
                </button>
              )}
              <button
                type="button"
                onClick={addSeverity}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Adicionar Severidade
              </button>
              <button
                type="button"
                onClick={onDeleteThisBlock}
                className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-300 rounded-md transition-opacity cursor-pointer whitespace-nowrap shrink-0 ${
                  showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/severities:opacity-100 focus-visible:opacity-100'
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
                  {visibleSeverityCols.map((col) => (
                    <th
                      key={col.key}
                      className={`group/col py-3.5 ${col.first ? 'px-6' : 'px-4'} ${
                        col.nowrap ? 'whitespace-nowrap' : ''
                      }`}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <EditableText
                          value={severityColumnsMap[col.key]}
                          onChange={(val) =>
                            onUpdateSupport({
                              ...supportContent,
                              severityColumns: {
                                ...severityColumnsMap,
                                [col.key]: val,
                              },
                            })
                          }
                          editMode={editMode}
                        />
                        {visibleSeverityCols.length > 1 && (
                          <button
                            type="button"
                            onClick={() => hideSeverityCol(col.key)}
                            title={`Excluir coluna ${severityColumnsMap[col.key]}`}
                            aria-label={`Excluir coluna ${severityColumnsMap[col.key]}`}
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
                {supportContent.severities.length === 0 ? (
                  <tr>
                    <td
                      colSpan={visibleSeverityCols.length + 1}
                      className="py-8 px-6 text-center text-slate-500"
                    >
                      Nenhum nível de severidade cadastrado.
                    </td>
                  </tr>
                ) : (
                  supportContent.severities.map((sev, idx) => (
                    <tr
                      key={idx}
                      draggable={showLayoutControls || dragArmedSeverityIdx === idx}
                      onDragStart={(e) => {
                        if (!showLayoutControls && dragArmedSeverityIdx !== idx) return;
                        e.stopPropagation();
                        setDragSeverityIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (dragSeverityIdx !== null) {
                          e.preventDefault();
                          e.stopPropagation();
                        }
                      }}
                      onDrop={(e) => {
                        if (dragSeverityIdx !== null && dragSeverityIdx !== idx) {
                          e.preventDefault();
                          e.stopPropagation();
                          onUpdateSupport({
                            ...supportContent,
                            severities: reorderList(
                              supportContent.severities,
                              dragSeverityIdx,
                              idx
                            ),
                          });
                        }
                        setDragSeverityIdx(null);
                        setDragArmedSeverityIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragSeverityIdx(null);
                        setDragArmedSeverityIdx(null);
                      }}
                      className={`group hover:bg-[#F8FAFC] transition-colors ${
                        dragSeverityIdx === idx ? 'opacity-50' : ''
                      }`}
                    >
                      {visibleSeverityCols.map((col, colPos) => {
                        const dragHandle =
                          colPos === 0 ? (
                            <span
                              onMouseDown={() => setDragArmedSeverityIdx(idx)}
                              onMouseUp={() => setDragArmedSeverityIdx(null)}
                              title="Arraste para mover linha"
                              className={`mt-0.5 text-slate-400 hover:text-[#0077A3] cursor-grab active:cursor-grabbing shrink-0 transition-opacity ${
                                showLayoutControls
                                  ? 'opacity-100'
                                  : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          ) : null;

                        if (col.key === 'level') {
                          return (
                            <td key={col.key} className="py-4 px-6 whitespace-nowrap align-top">
                              <div className="flex items-start gap-2">
                                {dragHandle}
                                <div className="space-y-1">
                                  <EditableText
                                    as="span"
                                    allowEmpty
                                    placeholder="Nível"
                                    value={sev.label}
                                    onChange={(label) => updateSeverity(idx, { label })}
                                    editMode={editMode}
                                    className={`font-mono text-xs font-bold tabular-nums block ${
                                      sev.code === 'P1'
                                        ? 'text-red-700'
                                        : sev.code === 'P2'
                                          ? 'text-amber-700'
                                          : 'text-[#0077A3]'
                                    }`}
                                  />
                                  {editMode && (
                                    <select
                                      aria-label={`Cor de severidade para ${sev.label}`}
                                      value={sev.code}
                                      onChange={(e) =>
                                        updateSeverity(idx, {
                                          code: e.target.value as SeverityRow['code'],
                                        })
                                      }
                                      className="px-1.5 py-0.5 text-[11px] font-mono font-semibold border border-slate-300 rounded bg-white text-slate-700 cursor-pointer"
                                    >
                                      <option value="P1">P1 · Crítica</option>
                                      <option value="P2">P2 · Alta</option>
                                      <option value="P3">P3 · Média</option>
                                      <option value="P4">P4 · Baixa</option>
                                    </select>
                                  )}
                                </div>
                              </div>
                            </td>
                          );
                        }
                        if (col.key === 'impact') {
                          return (
                            <td
                              key={col.key}
                              className={`py-4 ${colPos === 0 ? 'px-6' : 'px-4'} text-slate-800 align-top max-w-[34ch]`}
                            >
                              <div className="flex items-start gap-2">
                                {dragHandle}
                                <EditableText
                                  as="p"
                                  multiline
                                  allowEmpty
                                  placeholder="Impacto operacional..."
                                  value={sev.impact}
                                  onChange={(impact) => updateSeverity(idx, { impact })}
                                  editMode={editMode}
                                />
                              </div>
                            </td>
                          );
                        }
                        if (col.key === 'firstResponse') {
                          return (
                            <td
                              key={col.key}
                              className={`py-4 ${colPos === 0 ? 'px-6' : 'px-4'} font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap align-top`}
                            >
                              <div className="flex items-start gap-2">
                                {dragHandle}
                                <EditableText
                                  allowEmpty
                                  placeholder="SLA 1ª resp."
                                  value={sev.firstResponse}
                                  onChange={(firstResponse) =>
                                    updateSeverity(idx, { firstResponse })
                                  }
                                  editMode={editMode}
                                />
                              </div>
                            </td>
                          );
                        }
                        if (col.key === 'workaroundTarget') {
                          return (
                            <td
                              key={col.key}
                              className={`py-4 ${colPos === 0 ? 'px-6' : 'px-4'} font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap align-top`}
                            >
                              <div className="flex items-start gap-2">
                                {dragHandle}
                                <EditableText
                                  allowEmpty
                                  placeholder="Contorno"
                                  value={sev.workaroundTarget}
                                  onChange={(workaroundTarget) =>
                                    updateSeverity(idx, { workaroundTarget })
                                  }
                                  editMode={editMode}
                                />
                              </div>
                            </td>
                          );
                        }
                        return (
                          <td
                            key={col.key}
                            className={`py-4 ${colPos === 0 ? 'px-6' : 'px-4'} text-slate-600 align-top max-w-[38ch]`}
                          >
                            <div className="flex items-start gap-2">
                              {dragHandle}
                              <EditableText
                                as="p"
                                multiline
                                allowEmpty
                                placeholder="Exemplo prático..."
                                value={sev.example}
                                onChange={(example) => updateSeverity(idx, { example })}
                                editMode={editMode}
                              />
                            </div>
                          </td>
                        );
                      })}
                      <td className="py-4 px-4 text-right align-top whitespace-nowrap">
                        <div
                          className={`inline-flex items-center gap-0.5 transition-opacity ${
                            showLayoutControls
                              ? 'opacity-100'
                              : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              onUpdateSupport({
                                ...supportContent,
                                severities: reorderList(
                                  supportContent.severities,
                                  idx,
                                  idx - 1
                                ),
                              })
                            }
                            title="Mover linha para cima"
                            aria-label={`Mover ${sev.label} para cima`}
                            className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx >= supportContent.severities.length - 1}
                            onClick={() =>
                              onUpdateSupport({
                                ...supportContent,
                                severities: reorderList(
                                  supportContent.severities,
                                  idx,
                                  idx + 1
                                ),
                              })
                            }
                            title="Mover linha para baixo"
                            aria-label={`Mover ${sev.label} para baixo`}
                            className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSeverity(idx)}
                            title="Excluir severidade"
                            aria-label={`Excluir ${sev.label}`}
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

  const renderTriageBlock = () => (
    <div
      id="triagem-suporte"
      className={`group/triage bg-[#0A1628] text-white ${cardRadius} border border-slate-800 overflow-hidden`}
    >
          <div className="p-6 sm:p-8 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="w-full">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8] mb-2">
                <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
                <EditableText
                  value={supportContent.triageKicker}
                  onChange={(triageKicker) => onUpdateSupport({ ...supportContent, triageKicker })}
                  editMode={editMode}
                  darkSurface
                />
              </div>
              <EditableText
                as="h3"
                multiline
                value={supportContent.triageTitle}
                onChange={(triageTitle) => onUpdateSupport({ ...supportContent, triageTitle })}
                editMode={editMode}
                darkSurface
                className="font-display text-2xl font-bold text-white block"
              />
              <EditableText
                as="p"
                multiline
                value={supportContent.triageSubtitle}
                onChange={(triageSubtitle) =>
                  onUpdateSupport({ ...supportContent, triageSubtitle })
                }
                editMode={editMode}
                darkSurface
                className="text-sm text-slate-300 mt-1 block"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={addScenario}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0A1628] bg-[#00B4D8] hover:bg-[#38BDF8] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Adicionar Cenário
              </button>
              <button
                type="button"
                onClick={onDeleteThisBlock}
                title="Excluir painel de triagem"
                aria-label="Excluir painel de triagem"
                className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-300 hover:text-red-300 border border-slate-700 hover:border-red-400/60 rounded-md transition-opacity cursor-pointer whitespace-nowrap shrink-0 ${
                  showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/triage:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Excluir Painel
              </button>
            </div>
          </div>

          {!activeScenario ? (
            <div className="p-10 text-center text-sm text-slate-300">
              Nenhum cenário de triagem cadastrado. Clique em &ldquo;Adicionar Cenário&rdquo; para
              criar um protocolo.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              {/* Left 5 cols: Scenario Selector & Pre-check */}
              <div className="lg:col-span-5 p-6 sm:p-8 space-y-6">
                <div>
                  <EditableText
                    as="p"
                    value={
                      supportContent.triageStep1Title ??
                      DEFAULT_GUIDE_CONTENT.support.triageStep1Title
                    }
                    onChange={(triageStep1Title) =>
                      onUpdateSupport({ ...supportContent, triageStep1Title })
                    }
                    editMode={editMode}
                    darkSurface
                    className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block"
                  />
                  <div className="space-y-2">
                    {supportContent.triageScenarios.map((sc, idx) => {
                      const isSelected = sc.id === activeScenario.id;
                      return (
                        <div
                          key={sc.id}
                          className={`group relative ${controlRadius} border transition-colors flex items-center ${
                            isSelected
                              ? accent.activeTabDark
                              : 'bg-[#0F1F38] border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedScenarioId(sc.id)}
                            className="flex-1 min-w-0 text-left px-4 py-3 cursor-pointer flex items-center justify-between gap-2"
                          >
                            <EditableText
                              allowEmpty
                              placeholder="Título do cenário"
                              value={sc.title}
                              onChange={(title) => updateScenario(idx, { title })}
                              editMode={editMode}
                              insideInteractive
                              darkSurface
                              className="text-sm font-semibold"
                            />
                            <EditableText
                              allowEmpty
                              placeholder="P2"
                              value={sc.defaultSeverity}
                              onChange={(defaultSeverity) =>
                                updateScenario(idx, { defaultSeverity })
                              }
                              editMode={editMode}
                              insideInteractive
                              darkSurface
                              className="font-mono text-xs tabular-nums shrink-0 opacity-90"
                            />
                          </button>

                          <div
                            className={`flex items-center gap-0.5 pr-2 shrink-0 transition-opacity ${
                              showLayoutControls
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateSupport({
                                  ...supportContent,
                                  triageScenarios: reorderList(
                                    supportContent.triageScenarios,
                                    idx,
                                    idx - 1
                                  ),
                                });
                              }}
                              title="Mover cenário para cima"
                              aria-label={`Mover cenário ${sc.title} para cima`}
                              className="p-1 rounded text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={idx >= supportContent.triageScenarios.length - 1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateSupport({
                                  ...supportContent,
                                  triageScenarios: reorderList(
                                    supportContent.triageScenarios,
                                    idx,
                                    idx + 1
                                  ),
                                });
                              }}
                              title="Mover cenário para baixo"
                              aria-label={`Mover cenário ${sc.title} para baixo`}
                              className="p-1 rounded text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteScenario(idx);
                              }}
                              title="Excluir cenário"
                              aria-label={`Excluir cenário ${sc.title}`}
                              className="p-1 rounded text-slate-300 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {showDiagnosticSteps && (
                <div className="group/diag">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <EditableText
                      as="p"
                      value={
                        supportContent.triageStep2Title ??
                        DEFAULT_GUIDE_CONTENT.support.triageStep2Title
                      }
                      onChange={(triageStep2Title) =>
                        onUpdateSupport({ ...supportContent, triageStep2Title })
                      }
                      editMode={editMode}
                      darkSurface
                      className="text-xs font-bold text-slate-400 uppercase tracking-wider"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateScenario(activeScenarioIndex, {
                            diagnosticSteps: [
                              ...activeScenario.diagnosticSteps,
                              'Novo passo diagnóstico',
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8] hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Adicionar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showDiagnosticSteps: false })
                        }
                        title="Excluir passos de diagnóstico"
                        aria-label="Excluir passos de diagnóstico"
                        className={`p-1 rounded text-slate-400 hover:text-red-300 transition-opacity cursor-pointer ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/diag:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-300">
                    {activeScenario.diagnosticSteps.map((step, i) => (
                      <li key={i} className="group flex items-start gap-2.5 leading-relaxed">
                        <span className="font-mono text-xs text-[#38BDF8] font-semibold mt-0.5 tabular-nums">
                          {String(i + 1).padStart(2, '0')}.
                        </span>
                        <EditableText
                          as="span"
                          multiline
                          allowEmpty
                          placeholder="Descreva o passo diagnóstico..."
                          value={step}
                          onChange={(val) => {
                            const nextSteps = activeScenario.diagnosticSteps.map((s, idx) =>
                              idx === i ? val : s
                            );
                            updateScenario(activeScenarioIndex, { diagnosticSteps: nextSteps });
                          }}
                          editMode={editMode}
                          darkSurface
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
                            disabled={i === 0}
                            onClick={() =>
                              updateScenario(activeScenarioIndex, {
                                diagnosticSteps: reorderList(
                                  activeScenario.diagnosticSteps,
                                  i,
                                  i - 1
                                ),
                              })
                            }
                            title="Mover passo para cima"
                            aria-label="Mover passo diagnóstico para cima"
                            className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={i >= activeScenario.diagnosticSteps.length - 1}
                            onClick={() =>
                              updateScenario(activeScenarioIndex, {
                                diagnosticSteps: reorderList(
                                  activeScenario.diagnosticSteps,
                                  i,
                                  i + 1
                                ),
                              })
                            }
                            title="Mover passo para baixo"
                            aria-label="Mover passo diagnóstico para baixo"
                            className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextSteps = activeScenario.diagnosticSteps.filter(
                                (_, idx) => idx !== i
                              );
                              updateScenario(activeScenarioIndex, { diagnosticSteps: nextSteps });
                            }}
                            title="Excluir passo"
                            aria-label="Excluir passo diagnóstico"
                            className="p-1 rounded text-slate-400 hover:text-red-300 cursor-pointer"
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

              {/* Right 7 cols: Evidence Checklist + Context Inputs + Copy Output */}
              <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
                {showEvidenceChecklist && (
                <div className="group/evid">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex flex-wrap items-center gap-1">
                      <EditableText
                        value={
                          supportContent.triageStep3Title ??
                          DEFAULT_GUIDE_CONTENT.support.triageStep3Title
                        }
                        onChange={(triageStep3Title) =>
                          onUpdateSupport({ ...supportContent, triageStep3Title })
                        }
                        editMode={editMode}
                        darkSurface
                      />{' '}
                      <span>(</span>
                      <EditableText
                        value={activeScenario.recommendedTier}
                        onChange={(recommendedTier) =>
                          updateScenario(activeScenarioIndex, { recommendedTier })
                        }
                        editMode={editMode}
                        darkSurface
                      />
                      <span>)</span>
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateScenario(activeScenarioIndex, {
                            requiredEvidence: [
                              ...activeScenario.requiredEvidence,
                              'Nova evidência obrigatória',
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8] hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Adicionar Evidência
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showEvidenceChecklist: false })
                        }
                        title="Excluir checklist de evidências"
                        aria-label="Excluir checklist de evidências"
                        className={`p-1 rounded text-slate-400 hover:text-red-300 transition-opacity cursor-pointer ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/evid:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {activeScenario.requiredEvidence.map((ev, idx) => {
                      const key = `${activeScenario.id}-ev-${idx}`;
                      const checked = Boolean(evidenceChecked[key]);
                      return (
                        <div
                          key={key}
                          className={`group w-full px-3.5 py-2.5 rounded-md border transition-colors flex items-start gap-3 ${
                            checked
                              ? 'bg-[#122645] border-[#38BDF8]/70 text-white'
                              : 'bg-[#0F1F38] border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleEvidence(key)}
                            aria-pressed={checked}
                            aria-label={`Marcar evidência: ${ev}`}
                            className="shrink-0 mt-0.5 cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-500" aria-hidden="true" />
                            )}
                          </button>
                          <EditableText
                            as="span"
                            multiline
                            allowEmpty
                            placeholder="Descreva a evidência..."
                            value={ev}
                            onChange={(val) => {
                              const nextEv = activeScenario.requiredEvidence.map((e, i) =>
                                i === idx ? val : e
                              );
                              updateScenario(activeScenarioIndex, { requiredEvidence: nextEv });
                            }}
                            editMode={editMode}
                            darkSurface
                            className="text-sm leading-snug flex-1"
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
                              disabled={idx === 0}
                              onClick={() =>
                                updateScenario(activeScenarioIndex, {
                                  requiredEvidence: reorderList(
                                    activeScenario.requiredEvidence,
                                    idx,
                                    idx - 1
                                  ),
                                })
                              }
                              title="Mover evidência para cima"
                              aria-label="Mover evidência para cima"
                              className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={idx >= activeScenario.requiredEvidence.length - 1}
                              onClick={() =>
                                updateScenario(activeScenarioIndex, {
                                  requiredEvidence: reorderList(
                                    activeScenario.requiredEvidence,
                                    idx,
                                    idx + 1
                                  ),
                                })
                              }
                              title="Mover evidência para baixo"
                              aria-label="Mover evidência para baixo"
                              className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const nextEv = activeScenario.requiredEvidence.filter(
                                  (_, i) => i !== idx
                                );
                                updateScenario(activeScenarioIndex, { requiredEvidence: nextEv });
                              }}
                              title="Excluir evidência"
                              aria-label="Excluir evidência"
                              className="p-1 rounded text-slate-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                )}

                {(showTriageClientField || showTriageEnvField) && (
                <div
                  className={`grid grid-cols-1 ${
                    showTriageClientField && showTriageEnvField ? 'sm:grid-cols-2' : ''
                  } gap-4`}
                >
                  {showTriageClientField && (
                  <div className="group/field">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="ticket-client"
                        className="block text-xs font-semibold text-slate-300"
                      >
                        <EditableText
                          value={
                            supportContent.triageClientLabel ??
                            DEFAULT_GUIDE_CONTENT.support.triageClientLabel
                          }
                          onChange={(triageClientLabel) =>
                            onUpdateSupport({ ...supportContent, triageClientLabel })
                          }
                          editMode={editMode}
                          darkSurface
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showTriageClientField: false })
                        }
                        title="Excluir campo Cliente/Projeto"
                        aria-label="Excluir campo Cliente/Projeto"
                        className={`p-0.5 rounded text-slate-400 hover:text-red-300 transition-opacity cursor-pointer ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/field:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <input
                      id="ticket-client"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Ex.: Grupo Horizonte · Filial SP"
                      className="w-full rounded-md border border-slate-700 bg-[#0F1F38] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                    />
                  </div>
                  )}
                  {showTriageEnvField && (
                  <div className="group/field">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <EditableText
                        as="span"
                        value={
                          supportContent.triageEnvLabel ??
                          DEFAULT_GUIDE_CONTENT.support.triageEnvLabel
                        }
                        onChange={(triageEnvLabel) =>
                          onUpdateSupport({ ...supportContent, triageEnvLabel })
                        }
                        editMode={editMode}
                        darkSurface
                        className="block text-xs font-semibold text-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showTriageEnvField: false })
                        }
                        title="Excluir campo Ambiente"
                        aria-label="Excluir campo Ambiente"
                        className={`p-0.5 rounded text-slate-400 hover:text-red-300 transition-opacity cursor-pointer ${
                          showLayoutControls
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/field:opacity-100 focus-visible:opacity-100'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 p-1 bg-[#0F1F38] border border-slate-700 rounded-md">
                      {(['Homologação', 'Produção'] as const).map((env) => (
                        <button
                          key={env}
                          type="button"
                          onClick={() => setEnvironment(env)}
                          className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            environment === env
                              ? 'bg-[#0077A3] text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {env}
                        </button>
                      ))}
                    </div>
                  </div>
                  )}
                </div>
                )}

                {showTriageSummaryField && (
                <div className="group/field">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="ticket-summary"
                      className="block text-xs font-semibold text-slate-300"
                    >
                      <EditableText
                        value={
                          supportContent.triageSummaryLabel ??
                          DEFAULT_GUIDE_CONTENT.support.triageSummaryLabel
                        }
                        onChange={(triageSummaryLabel) =>
                          onUpdateSupport({ ...supportContent, triageSummaryLabel })
                        }
                        editMode={editMode}
                        darkSurface
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSupport({ ...supportContent, showTriageSummaryField: false })
                      }
                      title="Excluir campo Resumo do Incidente"
                      aria-label="Excluir campo Resumo do Incidente"
                      className={`p-0.5 rounded text-slate-400 hover:text-red-300 transition-opacity cursor-pointer ${
                        showLayoutControls
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/field:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <textarea
                    id="ticket-summary"
                    rows={2}
                    value={incidentSummary}
                    onChange={(e) => setIncidentSummary(e.target.value)}
                    placeholder="Descreva a ação realizada, o retorno do sistema e quantos usuários são afetados..."
                    className="w-full rounded-md border border-slate-700 bg-[#0F1F38] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
                )}

                {showTriageCopyBar && (
                <div className="group/copybar flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <EditableText
                    as="p"
                    allowEmpty
                    placeholder="Adicionar nota auxiliar..."
                    value={
                      supportContent.triageHelperNote ??
                      DEFAULT_GUIDE_CONTENT.support.triageHelperNote
                    }
                    onChange={(triageHelperNote) =>
                      onUpdateSupport({ ...supportContent, triageHelperNote })
                    }
                    editMode={editMode}
                    darkSurface
                    className="text-xs text-slate-400 block"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyTicket}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold ${accent.primaryBtnOnDark} ${controlRadius} transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
                    >
                      {copiedTicket ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          Modelo Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <EditableText
                            value={
                              supportContent.triageCopyButtonLabel ??
                              DEFAULT_GUIDE_CONTENT.support.triageCopyButtonLabel
                            }
                            onChange={(triageCopyButtonLabel) =>
                              onUpdateSupport({ ...supportContent, triageCopyButtonLabel })
                            }
                            editMode={editMode}
                            insideInteractive
                            darkSurface
                          />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSupport({ ...supportContent, showTriageCopyBar: false })
                      }
                      title="Excluir barra de cópia do modelo"
                      aria-label="Excluir barra de cópia do modelo"
                      className={`p-1.5 rounded text-slate-400 hover:text-red-300 transition-opacity cursor-pointer ${
                        showLayoutControls
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/copybar:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                )}

                {showLayoutControls && hasHiddenTriageParts && (
                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-400 font-medium mr-1">Restaurar itens:</span>
                    {!showDiagnosticSteps && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showDiagnosticSteps: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Diagnóstico
                      </button>
                    )}
                    {!showEvidenceChecklist && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showEvidenceChecklist: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Evidências
                      </button>
                    )}
                    {!showTriageClientField && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showTriageClientField: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Cliente
                      </button>
                    )}
                    {!showTriageEnvField && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showTriageEnvField: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Ambiente
                      </button>
                    )}
                    {!showTriageSummaryField && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showTriageSummaryField: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Resumo
                      </button>
                    )}
                    {!showTriageCopyBar && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSupport({ ...supportContent, showTriageCopyBar: true })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Botão Copiar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
  );

  const renderKbBlock = () => (
    <div className="group/kb">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <EditableText
                as="h3"
                value={supportContent.kbTitle}
                onChange={(kbTitle) => onUpdateSupport({ ...supportContent, kbTitle })}
                editMode={editMode}
                className="font-display text-xl sm:text-2xl font-bold text-[#0A1628] block"
              />
              <EditableText
                as="p"
                value={supportContent.kbSubtitle}
                onChange={(kbSubtitle) => onUpdateSupport({ ...supportContent, kbSubtitle })}
                editMode={editMode}
                className="text-sm text-slate-600 mt-1 block"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {showKbSearch ? (
                <div className="group/search relative w-full sm:w-72">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={kbQuery}
                    onChange={(e) => setKbQuery(e.target.value)}
                    placeholder="Buscar por carga, GMUD, HTTP 401..."
                    aria-label="Buscar na base de dúvidas frequentes"
                    className="w-full pl-9 pr-8 py-2 text-sm bg-[#F4F7FA] border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0099CC] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setKbQuery('');
                      onUpdateSupport({ ...supportContent, showKbSearch: false });
                    }}
                    title="Remover campo de busca"
                    aria-label="Remover campo de busca da base de conhecimento"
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
                showLayoutControls && (
                  <button
                    type="button"
                    onClick={() => onUpdateSupport({ ...supportContent, showKbSearch: true })}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0077A3] border border-dashed border-slate-300 px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Busca
                  </button>
                )
              )}
              <button
                type="button"
                onClick={addKbArticle}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Adicionar Dúvida
              </button>
              <button
                type="button"
                onClick={onDeleteThisBlock}
                title="Excluir base de conhecimento"
                aria-label="Excluir base de conhecimento"
                className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-300 rounded-md transition-opacity cursor-pointer whitespace-nowrap shrink-0 ${
                  showLayoutControls
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/kb:opacity-100 focus-visible:opacity-100'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Excluir Base
              </button>
            </div>
          </div>

          <div className="border-t border-b border-slate-200 divide-y divide-slate-200">
            {filteredKbWithIdx.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                {kbQuery.trim()
                  ? `Nenhum registro encontrado para “${kbQuery}”.`
                  : 'Nenhuma dúvida cadastrada. Clique em “Adicionar Dúvida” para registrar.'}
              </div>
            ) : (
              filteredKbWithIdx.map(({ article, originalIndex }) => (
                <article
                  key={article.id}
                  className="group relative py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 pr-20"
                >
                  <div
                    className={`absolute top-6 right-0 flex items-center gap-0.5 transition-opacity ${
                      showLayoutControls
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                    }`}
                  >
                    {!kbQuery.trim() && (
                      <>
                        <button
                          type="button"
                          disabled={originalIndex === 0}
                          onClick={() =>
                            onUpdateSupport({
                              ...supportContent,
                              kbArticles: reorderList(
                                supportContent.kbArticles,
                                originalIndex,
                                originalIndex - 1
                              ),
                            })
                          }
                          title="Mover dúvida para cima"
                          aria-label={`Mover dúvida ${article.question} para cima`}
                          className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={originalIndex >= supportContent.kbArticles.length - 1}
                          onClick={() =>
                            onUpdateSupport({
                              ...supportContent,
                              kbArticles: reorderList(
                                supportContent.kbArticles,
                                originalIndex,
                                originalIndex + 1
                              ),
                            })
                          }
                          title="Mover dúvida para baixo"
                          aria-label={`Mover dúvida ${article.question} para baixo`}
                          className="p-1 rounded text-slate-400 hover:text-[#0077A3] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteKbArticle(originalIndex)}
                      title="Excluir dúvida frequente"
                      aria-label={`Excluir dúvida ${article.question}`}
                      className="p-1.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="lg:col-span-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <EditableText
                        allowEmpty
                        placeholder="Categoria"
                        value={article.category}
                        onChange={(category) => updateKbArticle(originalIndex, { category })}
                        editMode={editMode}
                        className="font-semibold text-[#0077A3]"
                      />
                      <span aria-hidden="true">·</span>
                      <EditableText
                        allowEmpty
                        placeholder="Público"
                        value={article.audience}
                        onChange={(audience) => updateKbArticle(originalIndex, { audience })}
                        editMode={editMode}
                      />
                    </div>
                    <EditableText
                      as="h4"
                      multiline
                      allowEmpty
                      placeholder="Pergunta..."
                      value={article.question}
                      onChange={(question) => updateKbArticle(originalIndex, { question })}
                      editMode={editMode}
                      className="font-display text-base font-bold text-[#0A1628] leading-snug block"
                    />
                  </div>
                  <div className="lg:col-span-8 flex items-center">
                    <EditableText
                      as="p"
                      multiline
                      allowEmpty
                      placeholder="Resposta ou orientação oficial..."
                      value={article.answer}
                      onChange={(answer) => updateKbArticle(originalIndex, { answer })}
                      editMode={editMode}
                      className="text-sm text-slate-700 leading-relaxed block w-full"
                    />
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
  );

  const inner =
    blockKey === 'support:header'
      ? renderHeaderBlock()
      : blockKey === 'support:tiers'
        ? renderTiersBlock()
        : blockKey === 'support:severities'
          ? renderSeveritiesBlock()
          : blockKey === 'support:triage'
            ? renderTriageBlock()
            : renderKbBlock();

  if (sectionSurface === 'dark' && blockKey !== 'support:triage') {
    return (
      <div className={`bg-white text-slate-900 ${cardRadius} p-6 sm:p-8 border border-slate-200`}>
        {inner}
      </div>
    );
  }

  return inner;
}
