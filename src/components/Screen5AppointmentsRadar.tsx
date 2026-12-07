import React, { useState } from 'react';
import { Info, RefreshCw } from 'lucide-react';
import { ASSETS } from '../data/initialData';
import { AppSettings, ProcessRecord, RadarSlot, RadarWatch } from '../types';

interface Screen5AppointmentsRadarProps {
  settings: AppSettings;
  watches: RadarWatch[];
  slots: RadarSlot[];
  processes: ProcessRecord[];
  onUpdateSettings: (next: AppSettings) => void;
  onUpdateWatch: (watch: RadarWatch) => void;
  onAddSlot: (slot: RadarSlot) => void;
  onOpenWhatsapp: (process: ProcessRecord, presetMessage?: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const Screen5AppointmentsRadar: React.FC<Screen5AppointmentsRadarProps> = ({
  settings,
  watches,
  slots,
  processes,
  onUpdateSettings,
  onUpdateWatch,
  onAddSlot,
  onOpenWhatsapp,
  onNotify,
}) => {
  const [bookingWatch, setBookingWatch] = useState<RadarWatch | null>(null);
  const [selectedTime, setSelectedTime] = useState('14/12 às 09:00');
  const [scanning, setScanning] = useState(false);

  const handleTriggerLocalScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      onAddSlot({
        id: `slot-${Date.now()}`,
        unidade: settings.radarDefaultUnit,
        dataHora: '17/12 às 10:15',
        servico: settings.radarDefaultService.includes('1ª')
          ? '1ª Via Mercosul'
          : '2ª Via CRNM',
        vagasTexto: '1 horário aberto',
        horaDetectada: `${hh}:${mm}`,
        isNew: true,
      });
      onNotify(
        `Varredura local concluída: nova vaga encontrada em ${settings.radarDefaultUnit}.`,
        'success'
      );
    }, 450);
  };

  const handleConfirmBooking = () => {
    if (!bookingWatch) return;
    onUpdateWatch({
      ...bookingWatch,
      status: 'Agendado',
      janelaDesejada: selectedTime.replace(' às ', ' · '),
      ultimaVerificacao: 'agora',
    });
    onNotify(
      `Agendamento confirmado para ${bookingWatch.cliente} (${selectedTime}).`,
      'success'
    );
    setBookingWatch(null);
  };

  const renderWatchStatus = (status: RadarWatch['status']) => {
    if (status === 'Vaga encontrada') {
      return (
        <span className="px-2.5 py-0.5 whitespace-nowrap rounded-full bg-success-container text-on-success-container">
          <span className="text-[11px] font-semibold">Vaga encontrada</span>
        </span>
      );
    }
    if (status === 'Monitorando') {
      return (
        <span className="px-2.5 py-0.5 whitespace-nowrap rounded-full bg-warning-container text-on-warning-container">
          <span className="text-[11px] font-semibold">Monitorando</span>
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 whitespace-nowrap rounded-full bg-accent-container text-on-accent-container">
        <span className="text-[11px] font-semibold">Agendado</span>
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="bg-surface border-b border-border px-4 sm:px-8 py-4 flex items-center justify-between gap-6 pl-14 lg:pl-8">
        <h1 className="text-[22px] sm:text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-primary">
          Agendamentos PF &amp; Radar de Vagas
        </h1>
        <div className="flex items-center gap-2.5">
          <img
            src={ASSETS.specialistAvatar}
            alt={settings.specialistName}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-border"
          />
          <span className="text-[12px] font-medium text-on-surface hidden sm:inline">
            {settings.specialistName}
          </span>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-8 flex flex-col gap-6 max-w-[1200px] w-full">
        {/* Amber Info Banner */}
        <div
          role="status"
          className="bg-warning-container border border-warning/40 rounded px-4 py-3 flex items-center gap-3 text-on-warning-container"
        >
          <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="text-[14px] font-medium">
            O radar roda na sua extensão com sessão logada — sem robô no servidor
          </span>
        </div>

        {/* 60/40 Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 60% (7 cols): Watch Config + Table */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <section className="bg-surface border border-border rounded p-5 flex flex-col gap-4">
              <h2 className="text-[15px] font-semibold text-primary">
                Configuração do Radar
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">
                    Unidade PF
                  </span>
                  <select
                    value={settings.radarDefaultUnit}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, radarDefaultUnit: e.target.value })
                    }
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  >
                    <option value="DELEMIG Lapa">DELEMIG Lapa</option>
                    <option value="Delegacia Aeroporto Guarulhos">
                      Delegacia Aeroporto Guarulhos
                    </option>
                    <option value="Posto Shopping Eldorado">Posto Shopping Eldorado</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">Serviço</span>
                  <select
                    value={settings.radarDefaultService}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        radarDefaultService: e.target.value,
                      })
                    }
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  >
                    <option value="Registro 1ª Via Mercosul">
                      Registro 1ª Via Mercosul
                    </option>
                    <option value="Renovação / 2ª Via CRNM">
                      Renovação / 2ª Via CRNM
                    </option>
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
                <div className="flex items-center gap-3">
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
                    className="inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span
                      className={`w-9 h-5 rounded-full relative inline-block transition-colors ${
                        settings.radarActive ? 'bg-success' : 'bg-border-strong'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-surface transition-transform ${
                          settings.radarActive ? 'right-0.5' : 'left-0.5'
                        }`}
                      />
                    </span>
                    <span className="text-[12px] font-medium text-on-surface">
                      Radar ativo
                    </span>
                  </button>
                  <span className="text-[13px] text-on-surface-subtle">
                    · verificação em intervalo humano
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.radarWhatsappAlerts}
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      radarWhatsappAlerts: !settings.radarWhatsappAlerts,
                    })
                  }
                  className="inline-flex items-center gap-2 cursor-pointer"
                >
                  <span
                    className={`w-9 h-5 rounded-full relative inline-block transition-colors ${
                      settings.radarWhatsappAlerts ? 'bg-accent' : 'bg-border-strong'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-surface transition-transform ${
                        settings.radarWhatsappAlerts ? 'right-0.5' : 'left-0.5'
                      }`}
                    />
                  </span>
                  <span className="text-[12px] font-medium text-on-surface">
                    Alertar no WhatsApp
                  </span>
                </button>
              </div>
            </section>

            {/* Watches Table */}
            <section className="bg-surface border border-border rounded overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left border-collapse">
                  <thead className="bg-surface-subtle border-b border-border">
                    <tr>
                      <th scope="col" className="px-3 py-3 text-on-surface-muted whitespace-nowrap">
                        <span className="text-[12px] font-medium">Cliente</span>
                      </th>
                      <th scope="col" className="px-3 py-3 text-on-surface-muted whitespace-nowrap">
                        <span className="text-[12px] font-medium">Unidade</span>
                      </th>
                      <th scope="col" className="px-3 py-3 text-on-surface-muted whitespace-nowrap">
                        <span className="text-[12px] font-medium">Janela desejada</span>
                      </th>
                      <th scope="col" className="px-3 py-3 text-on-surface-muted whitespace-nowrap">
                        <span className="text-[12px] font-medium">Status</span>
                      </th>
                      <th scope="col" className="px-3 py-3 text-on-surface-muted whitespace-nowrap">
                        <span className="text-[12px] font-medium">Última verif.</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-on-surface-muted text-right"
                      >
                        <span className="text-[12px] font-medium">Ações</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {watches.map((w) => {
                      const matchedProcess =
                        processes.find((p) => p.id === w.processId) || processes[0];
                      return (
                        <tr key={w.id} className="hover:bg-background">
                          <td className="px-4 py-3">
                            <span className="text-[13px] font-medium text-on-surface whitespace-nowrap">
                              {w.cliente}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-[13px] text-on-surface-muted whitespace-nowrap">
                              {w.unidade}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-mono text-[12px] font-medium text-on-surface-muted tabular-nums whitespace-nowrap">
                              {w.janelaDesejada}
                            </span>
                          </td>
                          <td className="px-4 py-3">{renderWatchStatus(w.status)}</td>
                          <td className="px-4 py-3">
                            <span className="font-mono text-[12px] font-medium text-on-surface-subtle tabular-nums whitespace-nowrap">
                              {w.ultimaVerificacao}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setBookingWatch(w)}
                                className={`px-2 py-1 whitespace-nowrap rounded cursor-pointer ${
                                  w.status === 'Vaga encontrada'
                                    ? 'bg-accent text-on-accent hover:bg-primary'
                                    : 'border border-border bg-surface text-on-surface hover:bg-surface-subtle'
                                }`}
                              >
                                <span className="text-[11px] font-semibold">
                                  Abrir agenda-web
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenWhatsapp(
                                    matchedProcess,
                                    `Olá ${w.cliente}! Monitoramento DELEMIG (${w.unidade}): identificamos horário disponível na janela ${w.janelaDesejada}.`
                                  )
                                }
                                className="px-2 py-1 whitespace-nowrap rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle cursor-pointer"
                              >
                                <span className="text-[11px] font-semibold">
                                  Avisar cliente
                                </span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right 40% (5 cols): Vagas vistas hoje Feed */}
          <section className="lg:col-span-5 bg-surface border border-border rounded p-5 flex flex-col gap-4">
            <header className="flex items-center justify-between pb-3 border-b border-border gap-2">
              <h2 className="text-[15px] font-semibold text-primary">
                Vagas vistas hoje
              </h2>
              <button
                type="button"
                onClick={handleTriggerLocalScan}
                disabled={scanning}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent hover:underline cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {scanning ? 'Verificando…' : 'Atualização local'}
              </button>
            </header>

            <ul className="flex flex-col gap-3">
              {slots.map((slot) => (
                <li
                  key={slot.id}
                  className={`p-3.5 rounded border border-border flex items-start justify-between gap-3 ${
                    slot.isNew ? 'bg-background' : 'bg-surface'
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[14px] font-medium text-on-surface">
                        {slot.unidade} · {slot.dataHora}
                      </span>
                      {slot.isNew && (
                        <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
                          <span className="text-[11px] font-semibold">nova</span>
                        </span>
                      )}
                    </div>
                    <span className="text-[13px] text-on-surface-muted">
                      {slot.servico} · {slot.vagasTexto}
                    </span>
                  </div>
                  <span className="font-mono text-[12px] font-medium text-on-surface-subtle tabular-nums shrink-0">
                    {slot.horaDetectada}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      {/* Agenda-Web Booking Modal */}
      {bookingWatch && (
        <div className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded max-w-md w-full p-6 flex flex-col gap-4">
            <h3 className="text-[17px] font-semibold text-primary">
              Agenda-Web Polícia Federal — {bookingWatch.unidade}
            </h3>
            <p className="text-[13px] text-on-surface-muted">
              Selecione um dos horários detectados pela extensão para confirmar o protocolo de{' '}
              <strong>{bookingWatch.cliente}</strong>:
            </p>
            <div className="flex flex-col gap-2">
              {['14/12 às 09:00', '16/12 às 11:15', '17/12 às 10:15'].map((opt) => (
                <label
                  key={opt}
                  className={`px-3.5 py-2.5 rounded border flex items-center justify-between cursor-pointer ${
                    selectedTime === opt
                      ? 'border-accent bg-primary-container text-primary'
                      : 'border-border bg-surface text-on-surface'
                  }`}
                >
                  <span className="text-[13px] font-medium tabular-nums">{opt}</span>
                  <input
                    type="radio"
                    name="slot-time"
                    checked={selectedTime === opt}
                    onChange={() => setSelectedTime(opt)}
                  />
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setBookingWatch(null)}
                className="px-4 py-2 rounded border border-border bg-surface text-[13px] font-medium"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                className="px-4 py-2 rounded bg-accent text-on-accent text-[13px] font-medium hover:bg-primary"
              >
                Confirmar Agendamento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
