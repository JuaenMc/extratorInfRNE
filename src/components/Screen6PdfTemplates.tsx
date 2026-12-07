import React, { useRef, useState } from 'react';
import { FileEdit, GripVertical, Plus } from 'lucide-react';
import { ASSETS } from '../data/initialData';
import { PdfTemplate, ProcessRecord } from '../types';
import { interpolateTemplateText } from '../utils/pdfGenerator';

interface Screen6PdfTemplatesProps {
  templates: PdfTemplate[];
  sampleProcess: ProcessRecord;
  specialistName: string;
  onUpdateTemplate: (template: PdfTemplate) => void;
  onAddTemplate: (template: PdfTemplate) => void;
  onDownloadSingleTemplate: (template: PdfTemplate) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const Screen6PdfTemplates: React.FC<Screen6PdfTemplatesProps> = ({
  templates,
  sampleProcess,
  specialistName,
  onUpdateTemplate,
  onAddTemplate,
  onDownloadSingleTemplate,
  onNotify,
}) => {
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id || '');
  const [previewTemplate, setPreviewTemplate] = useState<PdfTemplate | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);

  const activeTemplate =
    templates.find((t) => t.id === selectedId) || templates[0];

  const handleDuplicate = (tpl: PdfTemplate) => {
    const copy: PdfTemplate = {
      ...tpl,
      id: `tpl-${Date.now()}`,
      title: `${tpl.title} (Cópia)`,
      version: 1,
      editedLabel: 'criado agora',
      fields: tpl.fields.map((f) => ({ ...f })),
    };
    onAddTemplate(copy);
    setSelectedId(copy.id);
    onNotify(`Modelo "${copy.title}" duplicado.`, 'success');
  };

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created: PdfTemplate = {
      id: `tpl-${Date.now()}`,
      title: newTitle.trim(),
      category: 'Oficial PF',
      version: 1,
      editedLabel: 'criado agora',
      bodyText:
        'Eu, {{nome}}, portador(a) da CI {{ci}} e CPF {{cpf}}, residente em {{endereco}}, declaro para os devidos fins junto à Polícia Federal em {{data}}.',
      fields: [
        { key: 'nome', label: '{{nome}}', xPercent: 10, yPercent: 22, active: true },
        { key: 'cpf', label: '{{cpf}}', xPercent: 10, yPercent: 34, active: true },
        { key: 'endereco', label: '{{endereco}}', xPercent: 10, yPercent: 46, active: true },
        { key: 'data', label: '{{data}}', xPercent: 64, yPercent: 80, active: true },
      ],
    };
    onAddTemplate(created);
    setSelectedId(created.id);
    setNewTitle('');
    setNewModalOpen(false);
    onNotify(`Template "${created.title}" criado.`, 'success');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingKey || !canvasRef.current || !activeTemplate) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const xPct = Math.max(
      4,
      Math.min(72, Math.round(((e.clientX - rect.left) / rect.width) * 100))
    );
    const yPct = Math.max(
      8,
      Math.min(88, Math.round(((e.clientY - rect.top) / rect.height) * 100))
    );
    onUpdateTemplate({
      ...activeTemplate,
      fields: activeTemplate.fields.map((f) =>
        f.key === draggingKey ? { ...f, xPercent: xPct, yPercent: yPct } : f
      ),
    });
  };

  const handleToggleField = (fieldKey: string) => {
    if (!activeTemplate) return;
    onUpdateTemplate({
      ...activeTemplate,
      fields: activeTemplate.fields.map((f) =>
        f.key === fieldKey ? { ...f, active: !f.active } : f
      ),
    });
  };

  const handleSaveVersion = () => {
    if (!activeTemplate) return;
    const nextVersion = activeTemplate.version + 1;
    onUpdateTemplate({
      ...activeTemplate,
      version: nextVersion,
      editedLabel: 'salvo agora',
    });
    onNotify(
      `${activeTemplate.title} atualizado para v${nextVersion}.`,
      'success'
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="bg-surface border-b border-border px-4 sm:px-8 py-4 flex items-center justify-between gap-6 pl-14 lg:pl-8">
        <h1 className="text-[22px] sm:text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-primary">
          Modelos PDF
        </h1>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-accent text-on-accent hover:bg-primary transition-colors duration-100 cursor-pointer"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="text-[14px] font-medium">Novo template</span>
          </button>
          <img
            src={ASSETS.specialistAvatar}
            alt={specialistName}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-border hidden sm:block"
          />
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-8 pb-24 flex flex-col gap-6 max-w-[1200px] w-full">
        {/* Grid of Template Cards */}
        <section
          aria-label="Modelos disponíveis"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
        >
          {templates.map((tpl) => {
            const isSelected = activeTemplate?.id === tpl.id;
            return (
              <article
                key={tpl.id}
                className={`bg-surface rounded p-4 flex flex-col justify-between gap-3 h-full ${
                  isSelected
                    ? 'border-2 border-accent'
                    : 'border border-border'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="relative h-28 rounded bg-surface-subtle border border-border overflow-hidden">
                    <img
                      src={ASSETS.pfFormScan}
                      alt={`Miniatura ${tpl.title}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-90"
                    />
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-primary text-on-primary">
                      <span className="text-[11px] font-semibold">v{tpl.version}</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container">
                        <span className="text-[11px] font-semibold">
                          {tpl.category}
                        </span>
                      </span>
                      <span className="text-[12px] text-on-surface-subtle">
                        {tpl.editedLabel}
                      </span>
                    </div>
                    <h2 className="text-[15px] font-semibold text-on-surface mt-1">
                      {tpl.title}
                    </h2>
                  </div>
                </div>

                <footer className="flex items-center gap-1.5 pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setSelectedId(tpl.id)}
                    className={`flex-1 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-accent text-on-accent'
                        : 'border border-border bg-surface text-on-surface hover:bg-surface-subtle'
                    }`}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(tpl)}
                    className="px-2 py-1.5 whitespace-nowrap rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle text-[11px] font-semibold cursor-pointer"
                  >
                    Pré-visualizar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(tpl)}
                    className="px-2 py-1.5 whitespace-nowrap rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle text-[11px] font-semibold cursor-pointer"
                  >
                    Duplicar
                  </button>
                </footer>
              </article>
            );
          })}
        </section>

        {/* Open WYSIWYG Designer Panel */}
        {activeTemplate && (
          <section className="bg-surface border border-border rounded overflow-hidden flex flex-col">
            <header className="px-6 py-3.5 border-b border-border bg-surface-subtle flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <FileEdit className="w-5 h-5 text-accent" aria-hidden="true" />
                <h2 className="text-[15px] font-semibold text-primary">
                  Editor WYSIWYG — {activeTemplate.title} (v{activeTemplate.version})
                </h2>
              </div>
              <span className="text-[13px] text-on-surface-muted">
                Arraste os campos sobre o formulário oficial
              </span>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* PDF Canvas */}
              <div className="lg:col-span-8 p-6 bg-surface-subtle/50 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-border">
                <div
                  ref={canvasRef}
                  onPointerMove={handlePointerMove}
                  onPointerUp={() => setDraggingKey(null)}
                  onPointerLeave={() => setDraggingKey(null)}
                  className="relative w-full max-w-[460px] h-[420px] bg-surface border border-border-strong rounded overflow-hidden select-none touch-none"
                >
                  <img
                    src={ASSETS.pfFormScan}
                    alt="Formulário oficial Polícia Federal"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover opacity-65 pointer-events-none"
                  />

                  {activeTemplate.fields
                    .filter((f) => f.active)
                    .map((field) => {
                      const isPrimary = field.key === 'endereco';
                      return (
                        <div
                          key={field.key}
                          onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            setDraggingKey(field.key);
                          }}
                          style={{
                            left: `${field.xPercent}%`,
                            top: `${field.yPercent}%`,
                          }}
                          className={`absolute px-3 py-1 rounded border-2 flex items-center gap-1.5 cursor-move shadow-sm ${
                            isPrimary
                              ? 'border-primary bg-primary-container text-on-primary-container'
                              : 'border-accent bg-accent-container text-on-accent-container'
                          }`}
                        >
                          <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="font-mono text-[12px] font-medium">
                            {field.label}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Right Side List of Mapped Client Fields */}
              <div className="lg:col-span-4 p-5 flex flex-col justify-between gap-4 bg-surface">
                <div className="flex flex-col gap-3">
                  <h3 className="text-[15px] font-semibold text-on-surface">
                    Campos mapeados do cliente
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {activeTemplate.fields.map((field) => (
                      <li key={field.key}>
                        <button
                          type="button"
                          onClick={() => handleToggleField(field.key)}
                          className="w-full px-3 py-2.5 rounded border border-border bg-background hover:bg-surface-subtle flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <GripVertical
                              className="w-[18px] h-[18px] text-on-surface-subtle"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[12px] font-medium text-primary">
                              {field.key}
                            </span>
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              field.active
                                ? 'text-on-success-container'
                                : 'text-on-surface-subtle'
                            }`}
                          >
                            {field.active ? 'Mapeado' : 'Oculto'}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded border border-border bg-background text-[12px] text-on-surface-muted">
                  Arraste qualquer bloco azul no documento à esquerda para reposicionar as coordenadas de impressão.
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Sticky Save Version Bar */}
      <footer className="sticky bottom-0 z-20 bg-surface border-t border-border px-4 sm:px-8 py-4 flex items-center justify-end gap-3 shadow-sm">
        <button
          type="button"
          onClick={handleSaveVersion}
          className="px-5 py-2.5 rounded bg-accent text-on-accent hover:bg-primary transition-colors duration-100 text-[14px] font-medium cursor-pointer"
        >
          Salvar versão
        </button>
      </footer>

      {/* Live Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded max-w-xl w-full p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-[17px] font-semibold text-primary">
                Pré-visualização — {previewTemplate.title} (v{previewTemplate.version})
              </h3>
              <span className="text-[12px] text-on-surface-subtle">
                Cliente: {sampleProcess.nome} {sampleProcess.sobrenome}
              </span>
            </div>
            <div className="p-6 bg-background border border-border rounded flex flex-col gap-4 text-[13px] leading-[22px] text-on-surface">
              <div className="text-center font-semibold text-primary border-b border-border pb-3">
                MINISTÉRIO DA JUSTIÇA E SEGURANÇA PÚBLICA · POLÍCIA FEDERAL
              </div>
              <p>{interpolateTemplateText(previewTemplate.bodyText, sampleProcess)}</p>
              <div className="pt-4 text-right text-[12px] text-on-surface-muted">
                São Paulo - SP, {new Date().toLocaleDateString('pt-BR')}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 rounded border border-border bg-surface text-[13px] font-medium"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDownloadSingleTemplate(previewTemplate);
                  setPreviewTemplate(null);
                }}
                className="px-4 py-2 rounded bg-accent text-on-accent text-[13px] font-medium hover:bg-primary"
              >
                Baixar PDF preenchido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Template Modal */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTemplate}
            className="bg-surface border border-border rounded max-w-md w-full p-6 flex flex-col gap-4"
          >
            <h3 className="text-[17px] font-semibold text-primary">
              Novo Template PDF Oficial
            </h3>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-on-surface">
                Nome da Declaração
              </span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex: Declaração de União Estável"
                className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] focus:border-accent focus:outline-none"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="px-4 py-2 rounded border border-border bg-surface text-[13px] font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-accent text-on-accent text-[13px] font-medium"
              >
                Criar modelo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
