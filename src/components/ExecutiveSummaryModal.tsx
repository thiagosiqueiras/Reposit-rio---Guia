import React, { useRef, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Upload, X } from 'lucide-react';
import { GuideContent, ImplementationPhase } from '../data/treGuideData';

interface ExecutiveSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  guideContent: GuideContent;
  onImportContent: (imported: GuideContent) => void;
  phases: ImplementationPhase[];
  checkedItems: Record<string, boolean>;
  phaseNotes: Record<string, string>;
  onResetProgress: () => void;
  onResetContent: () => void;
  hasCustomContent: boolean;
}

export function ExecutiveSummaryModal({
  isOpen,
  onClose,
  guideContent,
  onImportContent,
  phases,
  checkedItems,
  phaseNotes,
  onResetProgress,
  onResetContent,
  hasCustomContent,
}: ExecutiveSummaryModalProps) {
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const totalItems = phases.reduce((acc, p) => acc + p.checklist.length, 0);
  const completedItems = phases.reduce(
    (acc, p) => acc + p.checklist.filter((c) => checkedItems[c.id]).length,
    0
  );
  const overallPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const buildReportText = () => {
    const lines: string[] = [
      `RELATÓRIO DE PRONTIDÃO · ${guideContent.nav.brand.toUpperCase()}`,
      `Progresso Geral: ${completedItems}/${totalItems} verificações (${overallPercent}%)`,
      ``,
    ];

    phases.forEach((phase) => {
      const done = phase.checklist.filter((c) => checkedItems[c.id]).length;
      lines.push(`${phase.title} [${done}/${phase.checklist.length}]`);
      phase.checklist.forEach((c) => {
        lines.push(`  ${checkedItems[c.id] ? '[x]' : '[ ]'} ${c.label} (${c.owner})`);
      });
      const note = phaseNotes[phase.id]?.trim();
      if (note) {
        lines.push(`  Observação: ${note}`);
      }
      lines.push('');
    });

    return lines.join('\n');
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildReportText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(guideContent, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'guia-tre-personalizado.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as GuideContent;
      if (!parsed.nav || !parsed.hero || !parsed.solution || !parsed.implementation || !parsed.support) {
        setImportError('Arquivo JSON incompatível com a estrutura do Guia TRE.');
        return;
      }
      setImportError('');
      onImportContent(parsed);
    } catch {
      setImportError('Não foi possível ler o arquivo JSON selecionado.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0077A3]">Acompanhamento Local do Projeto</p>
            <h2 id="summary-modal-title" className="font-display text-xl font-bold text-[#0A1628]">
              Resumo Executivo e Conteúdo Editado
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar resumo"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Overall Status Bar */}
          <div className="p-4 bg-[#F4F7FA] border border-slate-200 rounded-md">
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="text-sm font-semibold text-slate-900">
                Consolidado de Checklists
              </span>
              <span className="font-mono text-sm font-bold text-[#0077A3] tabular-nums">
                {completedItems}/{totalItems} ({overallPercent}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0099CC] transition-all duration-200"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>

          {importError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
              {importError}
            </p>
          )}

          {/* Per Phase Breakdown */}
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {phases.length === 0 ? (
              <p className="py-6 text-sm text-slate-500 text-center">
                Nenhuma fase cadastrada no Guia de Implantação.
              </p>
            ) : (
              phases.map((phase) => {
                const done = phase.checklist.filter((c) => checkedItems[c.id]).length;
                const note = phaseNotes[phase.id]?.trim();
                return (
                  <div key={phase.id} className="py-3.5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900">{phase.title}</p>
                      <span className="font-mono text-xs font-semibold text-[#0077A3] tabular-nums shrink-0">
                        {done}/{phase.checklist.length}
                      </span>
                    </div>
                    {note && (
                      <p className="text-xs text-slate-600 mt-1.5 bg-[#F8FAFC] px-3 py-2 rounded border border-slate-200">
                        Nota: {note}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Limpar Checklists
            </button>
            {hasCustomContent && (
              <button
                type="button"
                onClick={onResetContent}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restaurar Textos
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Importar JSON
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Baixar JSON
            </button>
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0077A3] hover:bg-[#005F82] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Relatório Copiado
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  Copiar Status Report
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
