import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { ProcessRecord } from '../types';

interface WhatsappModalProps {
  process: ProcessRecord | null;
  initialMessage: string;
  onClose: () => void;
  onSend: (process: ProcessRecord, message: string) => void;
}

export const WhatsappModal: React.FC<WhatsappModalProps> = ({
  process,
  initialMessage,
  onClose,
  onSend,
}) => {
  const [message, setMessage] = useState(initialMessage);

  if (!process) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded max-w-md w-full p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-success" aria-hidden="true" />
            <h3 className="text-[16px] font-semibold text-primary">
              Enviar mensagem via WhatsApp
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1 rounded text-on-surface-muted hover:bg-surface-subtle"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-[13px] text-on-surface-muted flex items-center justify-between">
          <span>
            Destinatário:{' '}
            <strong className="text-on-surface">
              {process.nome} {process.sobrenome}
            </strong>
          </span>
          <span className="font-mono text-[12px] tabular-nums">
            {process.telefone}
          </span>
        </div>

        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded border border-border bg-background p-3 text-[13px] text-on-surface focus:bg-surface focus:border-accent focus:outline-none"
        />

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-[13px] font-medium cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSend(process, message)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent text-on-accent hover:bg-primary text-[13px] font-medium cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            Enviar pelo chip dedicado
          </button>
        </div>
      </div>
    </div>
  );
};
