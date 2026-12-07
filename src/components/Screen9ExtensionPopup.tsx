import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Crosshair,
  Radar,
  Search,
  X,
  Zap,
} from 'lucide-react';
import { AppSettings, ProcessRecord } from '../types';

interface Screen9ExtensionPopupProps {
  open: boolean;
  onClose: () => void;
  processes: ProcessRecord[];
  initialProcessId?: string;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const Screen9ExtensionPopup: React.FC<Screen9ExtensionPopupProps> = ({
  open,
  onClose,
  processes,
  initialProcessId,
  settings,
  onUpdateSettings,
  onNotify,
}) => {
  const initialProcess =
    processes.find((p) => p.id === initialProcessId) || processes[0];
  const [search, setSearch] = useState(
    initialProcess ? `${initialProcess.nome.split(' ')[0]} ${initialProcess.sobrenome.split(' ')[0]}` : 'Ronald Choque'
  );
  const [fillingStatus, setFillingStatus] = useState<'idle' | 'filling' | 'done'>('idle');
  const [recordingSelector, setRecordingSelector] = useState(false);

  const matchedProcess = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialProcess;
    return (
      processes.find((p) => {
        const full = `${p.nome} ${p.sobrenome}`.toLowerCase();
        return (
          full.includes(q) ||
          p.numeroCI.toLowerCase().includes(q) ||
          p.protocoloSismigra.includes(q)
        );
      }) || initialProcess
    );
  }, [search, processes, initialProcess]);

  if (!open) return null;

  const handleAutoFill = () => {
    setFillingStatus('filling');
    setTimeout(() => {
      setFillingStatus('done');
      onNotify(
        `12 campos de ${matchedProcess.nome} injetados no formulário SISMIGRA.`,
        'success'
      );
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-background/45 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[390px] h-[600px] bg-background flex flex-col justify-between border border-border rounded shadow-2xl overflow-hidden relative"
      >
        {/* Top Header */}
        <div className="flex-1 flex flex-col overflow-y-auto">
          <header className="bg-primary text-on-primary px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BadgeCheck className="w-5 h-5" aria-hidden="true" />
              <span className="text-[15px] font-semibold text-on-primary">
                MercosulDocs
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-success text-on-success">
                <span className="text-[11px] font-semibold">Conectada</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar extensão"
                className="p-1 rounded hover:bg-white/10 text-on-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          <main className="p-4 flex flex-col gap-4">
            {/* Search Client */}
            <label className="relative flex items-center">
              <Search
                className="w-[18px] h-[18px] text-on-surface-subtle absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setFillingStatus('idle');
                }}
                placeholder="Buscar cliente..."
                className="w-full rounded border border-border bg-surface pl-9 pr-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
              />
            </label>

            {/* Client Card */}
            {matchedProcess && (
              <section className="bg-surface border border-border rounded p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold text-primary truncate">
                    {matchedProcess.nome} {matchedProcess.sobrenome.split(' ')[0]}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-primary-container text-on-primary-container">
                    <span className="text-[11px] font-semibold">
                      {matchedProcess.nacionalidade}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-on-surface-muted">
                  <span className="font-mono text-[12px] font-medium tabular-nums">
                    CI: {matchedProcess.numeroCI}
                  </span>
                  <span className="text-[12px] font-medium text-accent">
                    {matchedProcess.servico}
                  </span>
                </div>
              </section>
            )}

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleAutoFill}
                disabled={fillingStatus === 'filling'}
                className="w-full py-2.5 px-4 rounded bg-accent text-on-accent hover:bg-primary inline-flex items-center justify-center gap-2 transition-colors duration-100 cursor-pointer"
              >
                <Zap className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="text-[14px] font-medium tabular-nums">
                  {fillingStatus === 'filling'
                    ? 'Preenchendo SISMIGRA…'
                    : fillingStatus === 'done'
                      ? 'Formulário preenchido (12/12) ✓'
                      : 'Preencher formulário (12 campos)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !recordingSelector;
                  setRecordingSelector(next);
                  if (next) {
                    onNotify(
                      'Modo gravação de seletor ativo para mapeamento SISMIGRA.',
                      'info'
                    );
                  }
                }}
                className={`w-full py-2 px-4 rounded border inline-flex items-center justify-center gap-2 transition-colors duration-100 cursor-pointer ${
                  recordingSelector
                    ? 'border-accent bg-primary-container text-primary'
                    : 'border-border bg-surface text-on-surface hover:bg-surface-subtle'
                }`}
              >
                <Crosshair className="w-[18px] h-[18px] text-primary" aria-hidden="true" />
                <span className="text-[12px] font-medium">
                  {recordingSelector
                    ? 'Gravando seletor… (clique para parar)'
                    : 'Gravar seletor'}
                </span>
              </button>
            </div>

            {fillingStatus === 'done' && (
              <div className="p-3 rounded bg-success-container border border-success/30 text-on-success-container text-[12px] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Campos mapeados injetados: Nome, Filiação, CI, Nascimento, Fronteira, CEP e Endereço SP. Revise e clique em Salvar no SISMIGRA.
                </span>
              </div>
            )}

            {/* Radar Toggle */}
            <div className="bg-surface border border-border rounded px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radar className="w-[18px] h-[18px] text-warning" aria-hidden="true" />
                <span className="text-[12px] font-medium text-on-surface">
                  Radar de vagas DELEMIG
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.radarActive}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    radarActive: !settings.radarActive,
                  })
                }
                className={`w-9 h-5 rounded-full relative inline-block transition-colors cursor-pointer ${
                  settings.radarActive ? 'bg-success' : 'bg-border-strong'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-surface transition-transform ${
                    settings.radarActive ? 'right-0.5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          </main>
        </div>

        {/* Bottom Status Line */}
        <footer className="bg-surface border-t border-border px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            <span className="font-mono text-[12px] font-medium text-on-surface-muted">
              SISMIGRA detectado · mapeamento v{settings.extensionMappingVersion}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};
