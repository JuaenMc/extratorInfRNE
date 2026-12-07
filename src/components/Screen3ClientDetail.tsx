import React, { useState } from 'react';
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  FileText,
  MessageCircle,
  Puzzle,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { ASSETS } from '../data/initialData';
import { ChecklistItem, ProcessRecord } from '../types';

interface Screen3ClientDetailProps {
  process: ProcessRecord;
  allProcesses: ProcessRecord[];
  specialistName: string;
  onSelectProcess: (id: string) => void;
  onBack: () => void;
  onUpdateProcess: (updated: ProcessRecord) => void;
  onDownloadKit: (process: ProcessRecord) => void;
  onOpenExtension: (process: ProcessRecord) => void;
  onOpenWhatsapp: (process: ProcessRecord, presetMessage?: string) => void;
  onOpenClientPortal: (process: ProcessRecord) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const Screen3ClientDetail: React.FC<Screen3ClientDetailProps> = ({
  process,
  allProcesses,
  specialistName,
  onSelectProcess,
  onBack,
  onUpdateProcess,
  onDownloadKit,
  onOpenExtension,
  onOpenWhatsapp,
  onOpenClientPortal,
  onNotify,
}) => {
  const [certidaoModal, setCertidaoModal] = useState<'TRF3' | 'TJSP' | null>(null);
  const [confirmPurge, setConfirmPurge] = useState(false);

  const nowStamp = () => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, '0');
    return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(
      d.getHours()
    )}:${p(d.getMinutes())}`;
  };

  const handleCopyProtocol = async () => {
    try {
      await navigator.clipboard.writeText(process.protocoloSismigra);
      onNotify(`Protocolo ${process.protocoloSismigra} copiado.`, 'success');
    } catch {
      onNotify(`Protocolo: ${process.protocoloSismigra}`, 'info');
    }
  };

  const handleToggleHipossuficiencia = () => {
    const nextVal = !process.usarHipossuficiencia;
    const updatedChecklist = process.checklist.map((item) => {
      if (item.id === 'chk-hipo') {
        return {
          ...item,
          checked: nextVal,
          status: nextVal ? ('Pronto' as const) : ('Não Aplicável' as const),
          strikethrough: !nextVal,
        };
      }
      if (item.id === 'chk-gru') {
        return {
          ...item,
          checked: false,
          status: nextVal ? ('Não Aplicável' as const) : ('Pendente' as const),
          strikethrough: nextVal,
        };
      }
      return item;
    });

    onUpdateProcess({
      ...process,
      usarHipossuficiencia: nextVal,
      checklist: updatedChecklist,
      historico: [
        {
          id: `hist-${Date.now()}`,
          description: nextVal
            ? 'Declaração de Hipossuficiência ativada (GRU isenta)'
            : 'Guia GRU reativada para pagamento (R$ 204,77)',
          timestamp: nowStamp(),
        },
        ...process.historico,
      ],
    });
  };

  const handleToggleChecklistItem = (itemId: string) => {
    const target = process.checklist.find((i) => i.id === itemId);
    if (!target || target.status === 'Não Aplicável') return;
    const nextChecked = !target.checked;
    const updatedChecklist = process.checklist.map((item) =>
      item.id === itemId
        ? {
            ...item,
            checked: nextChecked,
            status: nextChecked ? ('Pronto' as const) : ('Pendente' as const),
          }
        : item
    );

    onUpdateProcess({
      ...process,
      checklist: updatedChecklist,
      historico: [
        {
          id: `hist-${Date.now()}`,
          description: `${target.label} marcada como ${nextChecked ? 'Pronto' : 'Pendente'}`,
          timestamp: nowStamp(),
        },
        ...process.historico,
      ],
    });
  };

  const handlePurgePhotos = () => {
    setConfirmPurge(false);
    onUpdateProcess({
      ...process,
      lgpdFotosApagadas: true,
      lgpdExpiracaoDias: 0,
      historico: [
        {
          id: `hist-${Date.now()}`,
          description: `Fotos originais apagadas manualmente por ${specialistName} (LGPD)`,
          timestamp: nowStamp(),
        },
        ...process.historico,
      ],
    });
    onNotify('Fotos originais removidas definitivamente (LGPD).', 'success');
  };

  const groups: ChecklistItem['group'][] = [
    'Identidade',
    'Antecedentes',
    'Endereço',
    'Taxas-Isenção',
  ];

  const renderChecklistBadge = (status: ChecklistItem['status']) => {
    if (status === 'Pronto') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container shrink-0">
          <span className="text-[11px] font-semibold">Pronto</span>
        </span>
      );
    }
    if (status === 'Pendente') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container shrink-0">
          <span className="text-[11px] font-semibold">Pendente</span>
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-neutral-container text-on-neutral-container shrink-0">
        <span className="text-[11px] font-semibold">Não Aplicável</span>
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Contextual Top Bar */}
      <header className="bg-surface border-b border-border px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 pl-14 lg:pl-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-primary transition-colors duration-100 cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="text-[14px] font-medium">Voltar ao Painel</span>
          </button>

          <select
            aria-label="Selecionar outro cliente"
            value={process.id}
            onChange={(e) => onSelectProcess(e.target.value)}
            className="hidden md:block rounded border border-border bg-background px-2.5 py-1.5 text-[13px] text-on-surface focus:border-accent focus:outline-none"
          >
            {allProcesses.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} {p.sobrenome} ({p.servico})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenClientPortal(process)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle text-[12px] font-medium cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-accent" aria-hidden="true" />
            Portal do Cliente
          </button>
          <div className="flex items-center gap-2.5">
            <img
              src={ASSETS.specialistAvatar}
              alt={specialistName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-border"
            />
            <span className="text-[12px] font-medium text-on-surface hidden sm:inline">
              {specialistName}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-8 flex flex-col gap-6 max-w-[1200px] w-full">
        {/* Header Card */}
        <section className="bg-surface border border-border rounded p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[22px] sm:text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-primary">
                {process.nome} {process.sobrenome}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container">
                <span className="text-[11px] font-semibold">{process.servico}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-on-surface-muted flex-wrap">
              <span className="text-[13px]">Protocolo SISMIGRA:</span>
              <span className="font-mono text-[12px] font-medium text-on-surface tabular-nums">
                {process.protocoloSismigra}
              </span>
              <button
                type="button"
                aria-label="Copiar protocolo"
                onClick={handleCopyProtocol}
                className="w-7 h-7 rounded border border-border bg-background text-on-surface-muted hover:text-primary flex items-center justify-center cursor-pointer"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onDownloadKit(process)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle transition-colors duration-100 cursor-pointer"
            >
              <FileText className="w-[18px] h-[18px] text-primary" aria-hidden="true" />
              <span className="text-[14px] font-medium">
                Baixar Kit Declarações (PDF)
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpenExtension(process)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-accent text-on-accent hover:bg-primary transition-colors duration-100 cursor-pointer"
            >
              <Puzzle className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="text-[14px] font-medium">
                Preencher no SISMIGRA (Extensão)
              </span>
            </button>
          </div>
        </section>

        {/* Layout 65/35 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 65% (8 cols): Checklist + LGPD + Audit Trail */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <section className="bg-surface border border-border rounded p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
                <h2 className="text-[18px] font-semibold text-primary">
                  Checklist de Documentos PF
                </h2>
                <button
                  type="button"
                  role="switch"
                  aria-checked={process.usarHipossuficiencia}
                  onClick={handleToggleHipossuficiencia}
                  className="inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <span
                    className={`w-10 h-5 rounded-full relative transition-colors ${
                      process.usarHipossuficiencia ? 'bg-accent' : 'bg-border-strong'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-surface transition-transform ${
                        process.usarHipossuficiencia ? 'right-0.5' : 'left-0.5'
                      }`}
                    />
                  </span>
                  <span className="text-[12px] font-medium text-on-surface text-left">
                    Usar Declaração de Hipossuficiência (Isentar GRUs)
                  </span>
                </button>
              </div>

              {groups.map((group) => {
                const items = process.checklist.filter((c) => c.group === group);
                return (
                  <div key={group} className="flex flex-col gap-2.5">
                    <h3 className="text-[12px] font-medium text-on-surface-subtle uppercase tracking-wider">
                      {group}
                    </h3>
                    <div className="divide-y divide-border border border-border rounded">
                      {items.map((item) => {
                        const isNA = item.status === 'Não Aplicável';
                        return (
                          <label
                            key={item.id}
                            className={`flex items-center justify-between gap-3 px-4 py-3 ${
                              isNA
                                ? 'bg-surface cursor-default'
                                : 'cursor-pointer hover:bg-background'
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={item.checked}
                                disabled={isNA}
                                onChange={() => handleToggleChecklistItem(item.id)}
                                className="w-4 h-4 rounded-sm border-border-strong text-accent focus:ring-accent"
                              />
                              <span
                                className={`text-[14px] ${
                                  item.strikethrough
                                    ? 'text-on-surface-muted line-through'
                                    : 'text-on-surface'
                                }`}
                              >
                                {item.label}
                              </span>
                            </span>
                            {renderChecklistBadge(item.status)}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>

            {/* LGPD Card */}
            <section className="bg-surface border border-border rounded p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-primary" aria-hidden="true" />
                  <span className="text-[15px] font-semibold text-on-surface">
                    {process.lgpdFotosApagadas
                      ? 'Fotos originais apagadas (LGPD)'
                      : `Fotos originais expiram em ${process.lgpdExpiracaoDias} dias`}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">
                    <span className="text-[11px] font-semibold">Termo assinado ✓</span>
                  </span>
                </div>
                {!process.lgpdFotosApagadas && (
                  <button
                    type="button"
                    onClick={() => setConfirmPurge(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-danger-container text-on-danger-container border border-danger/20 hover:bg-danger hover:text-on-danger transition-colors duration-100 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span className="text-[12px] font-medium">Apagar agora</span>
                  </button>
                )}
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    process.lgpdFotosApagadas ? 'bg-success w-full' : 'bg-accent w-3/5'
                  }`}
                />
              </div>
            </section>

            {/* Mini Audit Trail */}
            <section className="bg-surface border border-border rounded p-5 flex flex-col gap-3">
              <h3 className="text-[15px] font-semibold text-primary">
                Histórico do Processo
              </h3>
              {process.historico.length === 0 ? (
                <p className="text-[13px] text-on-surface-subtle">
                  Nenhum evento registrado ainda para este processo.
                </p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {process.historico.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-4 text-[13px]"
                    >
                      <span className="text-on-surface">{entry.description}</span>
                      <span className="font-mono text-[12px] font-medium text-on-surface-subtle tabular-nums shrink-0">
                        {entry.timestamp}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Right 35% (4 cols): Agendamento + Certidões + WhatsApp */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <section className="bg-surface border border-border rounded p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-primary">
                  Resumo do Agendamento
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full ${
                    process.agendamento?.status === 'Agendado'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  <span className="text-[11px] font-semibold">
                    {process.agendamento?.status || 'Monitorando'}
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1.5 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-on-surface-muted">Unidade</span>
                  <span className="text-[12px] font-medium text-on-surface">
                    {process.agendamento?.unidade || 'DELEMIG Lapa'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-on-surface-muted">Data e hora</span>
                  <span className="font-mono text-[12px] font-medium text-on-surface tabular-nums">
                    {process.agendamento?.dataHora || 'A definir'}
                  </span>
                </div>
              </div>
            </section>

            {/* Certidões & Links Rápidos */}
            <section className="bg-surface border border-border rounded p-5 flex flex-col gap-3">
              <h2 className="text-[15px] font-semibold text-primary">
                Certidões &amp; Links Rápidos
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCertidaoModal('TRF3')}
                  className="p-3 rounded border border-border bg-background hover:bg-surface-subtle flex flex-col items-start gap-1 text-left transition-colors duration-100 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-primary">
                    <span className="text-[14px] font-medium">Emitir TRF3</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-subtle">
                    abre guia oficial
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCertidaoModal('TJSP')}
                  className="p-3 rounded border border-border bg-background hover:bg-surface-subtle flex flex-col items-start gap-1 text-left transition-colors duration-100 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-primary">
                    <span className="text-[14px] font-medium">Emitir TJSP</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-subtle">
                    abre guia oficial
                  </span>
                </button>
              </div>
            </section>

            {/* Canal WhatsApp */}
            <section className="bg-surface border border-border rounded p-5 flex flex-col gap-4">
              <header className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-success" aria-hidden="true" />
                  <h2 className="text-[15px] font-semibold text-primary">
                    Canal WhatsApp
                  </h2>
                </div>
                <p className="text-[13px] text-on-surface-muted">
                  Última mensagem: {process.ultimaMensagemWhatsapp}
                </p>
              </header>
              <footer className="flex flex-wrap items-center gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() =>
                    onOpenWhatsapp(
                      process,
                      `Olá ${process.nome}, segue o resumo atualizado do seu checklist da Polícia Federal (${process.servico}).`
                    )
                  }
                  className="flex-1 px-3 py-2 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle transition-colors duration-100 text-[12px] font-medium whitespace-nowrap cursor-pointer"
                >
                  Reenviar checklist
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenWhatsapp(
                      process,
                      `Olá ${process.nome}! Encontramos uma vaga disponível na ${
                        process.agendamento?.unidade || 'DELEMIG Lapa'
                      } para seu atendimento (${process.servico}). Podemos confirmar?`
                    )
                  }
                  className="flex-1 px-3 py-2 rounded bg-accent text-on-accent hover:bg-primary transition-colors duration-100 text-[12px] font-medium whitespace-nowrap cursor-pointer"
                >
                  Avisar vaga
                </button>
              </footer>
            </section>
          </div>
        </div>
      </main>

      {/* Purge LGPD Confirmation Modal */}
      {confirmPurge && (
        <div className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded max-w-md w-full p-6 flex flex-col gap-4">
            <h3 className="text-[17px] font-semibold text-primary">
              Apagar imagens originais (LGPD)?
            </h3>
            <p className="text-[13px] text-on-surface-muted">
              Os dados textuais extraídos e os PDFs do processo permanecerão salvos, mas as fotos da CI e certidão serão removidas permanentemente.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setConfirmPurge(false)}
                className="px-4 py-2 rounded border border-border bg-surface text-[13px] font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handlePurgePhotos}
                className="px-4 py-2 rounded bg-danger text-on-danger text-[13px] font-medium"
              >
                Confirmar exclusão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certidão Official Helper Modal */}
      {certidaoModal && (
        <div className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded max-w-lg w-full p-6 flex flex-col gap-4">
            <h3 className="text-[17px] font-semibold text-primary">
              Emissão de Certidão {certidaoModal} — Dados para Preenchimento
            </h3>
            <div className="bg-background border border-border rounded p-4 flex flex-col gap-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Nome Completo:</span>
                <span className="font-medium text-on-surface">
                  {process.nome} {process.sobrenome}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Filiação (Mãe):</span>
                <span className="font-medium text-on-surface">{process.nomeMae}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Filiação (Pai):</span>
                <span className="font-medium text-on-surface">{process.nomePai}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Data de Nascimento:</span>
                <span className="font-mono font-medium tabular-nums">
                  {process.dataNascimento}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-muted">CI / Documento:</span>
                <span className="font-mono font-medium tabular-nums">
                  {process.numeroCI}
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-border">
              <button
                type="button"
                onClick={async () => {
                  const text = `${process.nome} ${process.sobrenome} | Mãe: ${process.nomeMae} | Nasc: ${process.dataNascimento} | CI: ${process.numeroCI}`;
                  try {
                    await navigator.clipboard.writeText(text);
                    onNotify('Dados copiados para o portal da certidão.', 'success');
                  } catch {
                    onNotify('Dados prontos para preenchimento.', 'info');
                  }
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-[13px] font-medium hover:bg-surface-subtle"
              >
                Copiar dados do cliente
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = certidaoModal === 'TRF3' ? 'chk-trf3' : 'chk-tjsp';
                  onUpdateProcess({
                    ...process,
                    checklist: process.checklist.map((item) =>
                      item.id === targetId
                        ? { ...item, checked: true, status: 'Pronto' }
                        : item
                    ),
                    historico: [
                      {
                        id: `hist-${Date.now()}`,
                        description: `Certidão ${certidaoModal} emitida e anexada ao checklist`,
                        timestamp: nowStamp(),
                      },
                      ...process.historico,
                    ],
                  });
                  setCertidaoModal(null);
                  onNotify(`Certidão ${certidaoModal} marcada como Pronto.`, 'success');
                }}
                className="px-4 py-2 rounded bg-accent text-on-accent text-[13px] font-medium hover:bg-primary"
              >
                Marcar {certidaoModal} como emitida
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
