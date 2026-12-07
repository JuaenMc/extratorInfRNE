import { useEffect, useState } from 'react';
import {
  INITIAL_PROCESSES,
  INITIAL_RADAR_SLOTS,
  INITIAL_RADAR_WATCHES,
  INITIAL_SETTINGS,
  INITIAL_TEMPLATES,
} from './data/initialData';
import { Sidebar } from './components/Sidebar';
import { Screen0Login } from './components/Screen0Login';
import { Screen1Dashboard } from './components/Screen1Dashboard';
import { Screen2NewProcess } from './components/Screen2NewProcess';
import { Screen3ClientDetail } from './components/Screen3ClientDetail';
import { Screen4MobileCapture } from './components/Screen4MobileCapture';
import { Screen5AppointmentsRadar } from './components/Screen5AppointmentsRadar';
import { Screen6PdfTemplates } from './components/Screen6PdfTemplates';
import { Screen7Settings } from './components/Screen7Settings';
import { Screen8ClientStatus } from './components/Screen8ClientStatus';
import { Screen9ExtensionPopup } from './components/Screen9ExtensionPopup';
import { WhatsappModal } from './components/WhatsappModal';
import {
  AppSettings,
  AppView,
  PdfTemplate,
  ProcessRecord,
  RadarSlot,
  RadarWatch,
} from './types';
import { generateClientKitPdf } from './utils/pdfGenerator';

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('login');
  const [processes, setProcesses] = useState<ProcessRecord[]>(() => {
    try {
      const saved = localStorage.getItem('mercosuldocs_processes_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_PROCESSES;
  });
  const [selectedProcessId, setSelectedProcessId] = useState<string>('proc-1');
  const [watches, setWatches] = useState<RadarWatch[]>(INITIAL_RADAR_WATCHES);
  const [slots, setSlots] = useState<RadarSlot[]>(INITIAL_RADAR_SLOTS);
  const [templates, setTemplates] = useState<PdfTemplate[]>(INITIAL_TEMPLATES);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);

  const [capturedPhotos, setCapturedPhotos] = useState<{
    ciFront?: string;
    ciBack?: string;
    certidao?: string;
  }>({});

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [extensionPopupOpen, setExtensionPopupOpen] = useState(false);
  const [whatsappTarget, setWhatsappTarget] = useState<{
    process: ProcessRecord;
    message: string;
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('mercosuldocs_processes_v1', JSON.stringify(processes));
    } catch {
      // ignore storage quota
    }
  }, [processes]);

  const notify = (
    message: string,
    tone: 'info' | 'success' | 'warning' | 'danger' = 'info'
  ) => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4200);
  };

  const selectedProcess =
    processes.find((p) => p.id === selectedProcessId) || processes[0];

  const handleSelectProcess = (id: string) => {
    setSelectedProcessId(id);
    setActiveView('client-detail');
  };

  const handleUpdateProcess = (updated: ProcessRecord) => {
    setProcesses((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleCreateProcess = (newProc: ProcessRecord) => {
    setProcesses((prev) => [newProc, ...prev]);
    setSelectedProcessId(newProc.id);
    setCapturedPhotos({});
    setActiveView('client-detail');
    generateClientKitPdf(newProc, templates);
    notify(
      `Processo de ${newProc.nome} criado e Kit PDF gerado com sucesso.`,
      'success'
    );
  };

  const handleDownloadPdfKit = (proc: ProcessRecord) => {
    generateClientKitPdf(proc, templates);
    notify(`Kit de declarações PDF de ${proc.nome} baixado.`, 'success');
  };

  const handleOpenWhatsapp = (proc: ProcessRecord, presetMessage?: string) => {
    const msg =
      presetMessage ||
      `Olá ${proc.nome}, aqui é da equipe ${settings.officeName}. Seu processo (${proc.servico}) está em andamento com protocolo ${proc.protocoloSismigra}.`;
    setWhatsappTarget({ process: proc, message: msg });
  };

  const handleSendWhatsapp = (proc: ProcessRecord, message: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const stamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    handleUpdateProcess({
      ...proc,
      ultimaMensagemWhatsapp: `Enviado às ${pad(now.getHours())}:${pad(
        now.getMinutes()
      )} ✓✓`,
      historico: [
        {
          id: `hist-${Date.now()}`,
          description: `Mensagem WhatsApp enviada: "${message.slice(0, 56)}…"`,
          timestamp: stamp,
        },
        ...proc.historico,
      ],
    });
    setWhatsappTarget(null);
    notify(`Mensagem enviada para ${proc.nome} (${proc.telefone}).`, 'success');
  };

  const handleUpdateWatch = (watch: RadarWatch) => {
    setWatches((prev) => prev.map((w) => (w.id === watch.id ? watch : w)));
    if (watch.status === 'Agendado') {
      const target = processes.find((p) => p.id === watch.processId);
      if (target) {
        handleUpdateProcess({
          ...target,
          status: 'Agendado',
          proximaAcao: `${watch.unidade} · ${watch.janelaDesejada}`,
          proximaAcaoTipo: 'schedule',
          agendamento: {
            unidade: watch.unidade,
            dataHora: watch.janelaDesejada,
            status: 'Agendado',
          },
        });
      }
    }
  };

  const handleUpdateTemplate = (tpl: PdfTemplate) => {
    setTemplates((prev) => prev.map((t) => (t.id === tpl.id ? tpl : t)));
  };

  const handleAddTemplate = (tpl: PdfTemplate) => {
    setTemplates((prev) => [...prev, tpl]);
  };

  const renderToast = () => {
    if (!toast) return null;
    const toneClasses =
      toast.tone === 'success'
        ? 'bg-success-container border-success/40 text-on-success-container'
        : toast.tone === 'warning'
          ? 'bg-warning-container border-warning/40 text-on-warning-container'
          : toast.tone === 'danger'
            ? 'bg-danger-container border-danger/40 text-on-danger-container'
            : 'bg-surface border-border text-on-surface';

    return (
      <div
        role="status"
        className={`fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 rounded border shadow-lg text-[13px] font-medium ${toneClasses}`}
      >
        {toast.message}
      </div>
    );
  };

  if (activeView === 'login') {
    return (
      <>
        <Screen0Login
          defaultEmail={settings.specialistEmail}
          onLoginSuccess={(email) => {
            setSettings((prev) => ({ ...prev, specialistEmail: email }));
            setActiveView('dashboard');
            notify(`Bem-vinda, ${settings.specialistName}.`, 'success');
          }}
        />
        {renderToast()}
      </>
    );
  }

  if (activeView === 'mobile-capture') {
    return (
      <>
        <Screen4MobileCapture
          capturedPhotos={capturedPhotos}
          onUpdatePhotos={setCapturedPhotos}
          onExtractWithAI={() => {
            setActiveView('new-process');
            notify('Fotos sincronizadas com a tela de Revisão IA.', 'success');
          }}
          onBackToDesktop={() => setActiveView('new-process')}
        />
        {renderToast()}
      </>
    );
  }

  if (activeView === 'client-status') {
    return (
      <>
        <Screen8ClientStatus
          process={selectedProcess}
          allProcesses={processes}
          onSelectProcess={(id) => setSelectedProcessId(id)}
          onOpenWhatsapp={handleOpenWhatsapp}
          onBackToSpecialist={() => setActiveView('client-detail')}
        />
        {whatsappTarget && (
          <WhatsappModal
            process={whatsappTarget.process}
            initialMessage={whatsappTarget.message}
            onClose={() => setWhatsappTarget(null)}
            onSend={handleSendWhatsapp}
          />
        )}
        {renderToast()}
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
        onOpenExtension={() => setExtensionPopupOpen(true)}
        extensionActive={settings.extensionInstalled}
        officeName={settings.officeName}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
      />

      {activeView === 'dashboard' && (
        <Screen1Dashboard
          processes={processes}
          specialistName={settings.specialistName}
          onSelectProcess={handleSelectProcess}
          onDownloadPdf={handleDownloadPdfKit}
          onOpenWhatsapp={handleOpenWhatsapp}
          onNavigate={setActiveView}
          onOpenExtension={() => setExtensionPopupOpen(true)}
          onLogout={() => setActiveView('login')}
        />
      )}

      {activeView === 'new-process' && (
        <Screen2NewProcess
          capturedPhotos={capturedPhotos}
          onOpenMobileCapture={() => setActiveView('mobile-capture')}
          onCancel={() => setActiveView('dashboard')}
          onCreateProcess={handleCreateProcess}
          onNotify={notify}
        />
      )}

      {activeView === 'client-detail' && selectedProcess && (
        <Screen3ClientDetail
          process={selectedProcess}
          allProcesses={processes}
          specialistName={settings.specialistName}
          onSelectProcess={(id) => setSelectedProcessId(id)}
          onBack={() => setActiveView('dashboard')}
          onUpdateProcess={handleUpdateProcess}
          onDownloadKit={handleDownloadPdfKit}
          onOpenExtension={(proc) => {
            setSelectedProcessId(proc.id);
            setExtensionPopupOpen(true);
          }}
          onOpenWhatsapp={handleOpenWhatsapp}
          onOpenClientPortal={(proc) => {
            setSelectedProcessId(proc.id);
            setActiveView('client-status');
          }}
          onNotify={notify}
        />
      )}

      {activeView === 'appointments' && (
        <Screen5AppointmentsRadar
          settings={settings}
          watches={watches}
          slots={slots}
          processes={processes}
          onUpdateSettings={setSettings}
          onUpdateWatch={handleUpdateWatch}
          onAddSlot={(newSlot) => setSlots((prev) => [newSlot, ...prev])}
          onOpenWhatsapp={handleOpenWhatsapp}
          onNotify={notify}
        />
      )}

      {activeView === 'pdf-templates' && (
        <Screen6PdfTemplates
          templates={templates}
          sampleProcess={selectedProcess}
          specialistName={settings.specialistName}
          onUpdateTemplate={handleUpdateTemplate}
          onAddTemplate={handleAddTemplate}
          onDownloadSingleTemplate={(tpl) => {
            generateClientKitPdf(selectedProcess, templates, tpl);
            notify(`Modelo "${tpl.title}" baixado em PDF.`, 'success');
          }}
          onNotify={notify}
        />
      )}

      {activeView === 'settings' && (
        <Screen7Settings
          settings={settings}
          onUpdateSettings={setSettings}
          onNotify={notify}
        />
      )}

      <Screen9ExtensionPopup
        open={extensionPopupOpen}
        onClose={() => setExtensionPopupOpen(false)}
        processes={processes}
        initialProcessId={selectedProcessId}
        settings={settings}
        onUpdateSettings={setSettings}
        onNotify={notify}
      />

      {whatsappTarget && (
        <WhatsappModal
          process={whatsappTarget.process}
          initialMessage={whatsappTarget.message}
          onClose={() => setWhatsappTarget(null)}
          onSend={handleSendWhatsapp}
        />
      )}

      {renderToast()}
    </div>
  );
}
