import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Cpu,
  Hourglass,
  RotateCw,
  Smartphone,
  Sparkles,
  Upload,
  ZoomIn,
} from 'lucide-react';
import { ASSETS, buildDefaultChecklist } from '../data/initialData';
import { ProcessRecord, ServiceType } from '../types';

interface Screen2NewProcessProps {
  capturedPhotos: {
    ciFront?: string;
    ciBack?: string;
    certidao?: string;
  };
  onOpenMobileCapture: () => void;
  onCancel: () => void;
  onCreateProcess: (newProcess: ProcessRecord) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const Screen2NewProcess: React.FC<Screen2NewProcessProps> = ({
  capturedPhotos,
  onOpenMobileCapture,
  onCancel,
  onCreateProcess,
  onNotify,
}) => {
  const [activeDocTab, setActiveDocTab] = useState<'ci_frente' | 'ci_verso' | 'certidao'>(
    'ci_frente'
  );
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [localUploads, setLocalUploads] = useState<{
    ci_frente?: string;
    ci_verso?: string;
    certidao?: string;
  }>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extracted form state (seeded from Lote 2)
  const [servico, setServico] = useState<ServiceType>('1ª Via Mercosul');
  const [nome, setNome] = useState('Ronald Rosendo');
  const [sobrenome, setSobrenome] = useState('Choque Albarado');
  const [dataNascimento, setDataNascimento] = useState('14/08/1994');
  const [estadoCivil, setEstadoCivil] = useState('Solteiro(a)');
  const [numeroCI, setNumeroCI] = useState('8492013-LP');
  const [nomePai, setNomePai] = useState('Rosendo Choque Mamani');
  const [nomeMae, setNomeMae] = useState('Elena Albarado Condori');
  const [dataEntrada, setDataEntrada] = useState('22/11/2026');
  const [cidadeFronteira, setCidadeFronteira] = useState('Corumbá - MS');
  const [cep, setCep] = useState('03018-000');
  const [telefone, setTelefone] = useState('(11) 98412-3309');
  const [enderecoSP, setEnderecoSP] = useState(
    'Rua Coimbra, 412, Apto 34 — Brás, São Paulo - SP'
  );
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [showTermModal, setShowTermModal] = useState(false);

  // Track which fields still require specialist verification
  const [flaggedFields, setFlaggedFields] = useState<string[]>([
    'dataNascimento',
    'numeroCI',
    'nomeMae',
  ]);

  const clearFlag = (key: string) => {
    setFlaggedFields((prev) => prev.filter((k) => k !== key));
  };

  const currentDocImage =
    activeDocTab === 'ci_frente'
      ? localUploads.ci_frente || capturedPhotos.ciFront || ASSETS.ciFront
      : activeDocTab === 'ci_verso'
        ? localUploads.ci_verso || capturedPhotos.ciBack || ASSETS.ciBack
        : localUploads.certidao || capturedPhotos.certidao || ASSETS.pfFormScan;

  const runGeminiExtraction = async (base64: string, mimeType: string) => {
    setIsExtracting(true);
    setExtractError(null);
    try {
      const response = await fetch('/api/extract-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          docType: activeDocTab,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error || 'Erro ao processar documento com IA.');
      }
      const d = json.data || {};
      if (d.nome) setNome(d.nome);
      if (d.sobrenome) setSobrenome(d.sobrenome);
      if (d.dataNascimento) setDataNascimento(d.dataNascimento);
      if (d.estadoCivil) setEstadoCivil(d.estadoCivil);
      if (d.numeroCI) setNumeroCI(d.numeroCI);
      if (d.nomePai) setNomePai(d.nomePai);
      if (d.nomeMae) setNomeMae(d.nomeMae);
      if (Array.isArray(d.camposConferir) && d.camposConferir.length > 0) {
        setFlaggedFields(d.camposConferir);
      } else {
        setFlaggedFields([]);
      }
      onNotify('Dados extraídos com Gemini Flash com sucesso.', 'success');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Falha na extração com Gemini Flash.';
      setExtractError(message);
      onNotify(message, 'warning');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setLocalUploads((prev) => ({ ...prev, [activeDocTab]: dataUrl }));
      await runGeminiExtraction(dataUrl, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const handleExtractDisplayedSample = async () => {
    setIsExtracting(true);
    setExtractError(null);
    try {
      const imgResp = await fetch(currentDocImage);
      const blob = await imgResp.blob();
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result as string;
        await runGeminiExtraction(dataUrl, blob.type || 'image/jpeg');
      };
      reader.readAsDataURL(blob);
    } catch {
      setIsExtracting(false);
      setExtractError('Não foi possível ler a imagem selecionada.');
    }
  };

  const handleCepBlur = async () => {
    const digits = cep.replace(/\D/g, '');
    if (digits.length !== 8) return;
    try {
      const res = await fetch(`/api/cep/${digits}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.logradouro) {
        setEnderecoSP(
          `${data.logradouro}, nº — ${data.bairro}, ${data.localidade} - ${data.uf}`
        );
        onNotify(`CEP ${cep} preenchido automaticamente.`, 'info');
      }
    } catch {
      // keep existing address
    }
  };

  const handleConfirm = () => {
    if (!lgpdConsent) return;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const stamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    const newProcess: ProcessRecord = {
      id: `proc-${Date.now()}`,
      nome: nome.trim() || 'Novo Cliente',
      sobrenome: sobrenome.trim(),
      nacionalidade: 'BO',
      servico,
      numeroCI: numeroCI.trim() || '0000000-LP',
      protocoloSismigra: `202612${pad(now.getDate())}${pad(now.getHours())}${pad(
        now.getMinutes()
      )}4102`,
      dataNascimento,
      estadoCivil,
      nomePai,
      nomeMae,
      dataEntrada,
      cidadeFronteira,
      cep,
      telefone,
      enderecoSP,
      status: 'Em análise',
      proximaAcao:
        flaggedFields.length > 0
          ? `Conferir ${flaggedFields.length} campo${flaggedFields.length > 1 ? 's' : ''}`
          : 'Pronto para Kit PDF',
      proximaAcaoTipo: flaggedFields.length > 0 ? 'warning' : 'schedule',
      camposConferir: flaggedFields,
      agendamento: {
        unidade: 'DELEMIG Lapa',
        dataHora: 'Aguardando vaga',
        status: 'Monitorando',
      },
      usarHipossuficiencia: true,
      lgpdExpiracaoDias: 30,
      lgpdFotosApagadas: false,
      ultimaMensagemWhatsapp: 'Cadastro criado — aguardando envio do checklist',
      checklist: buildDefaultChecklist(true),
      historico: [
        {
          id: `hist-${Date.now()}`,
          description: 'Processo criado e dados extraídos por IA revisados',
          timestamp: stamp,
        },
      ],
    };

    onCreateProcess(newProcess);
  };

  const hasCapturedPhotos = Boolean(
    capturedPhotos.ciFront || capturedPhotos.ciBack || capturedPhotos.certidao
  );

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Top Header with Breadcrumb & 3-Step Stepper */}
      <header className="bg-surface border-b border-border px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 pl-14 lg:pl-8">
        <div className="flex flex-col gap-1">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-on-surface-subtle">
            <button
              type="button"
              onClick={onCancel}
              className="text-[12px] font-medium hover:text-primary"
            >
              Painel
            </button>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-[12px] font-medium text-on-surface">
              Novo Processo &amp; Extração IA
            </span>
          </nav>
          <h1 className="text-[22px] sm:text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-primary">
            Novo Processo &amp; Extração IA
          </h1>
        </div>

        {/* 3-step stepper */}
        <ol className="flex items-center gap-3">
          <li className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center text-[11px] font-semibold tabular-nums">
              1
            </span>
            <span className="text-[12px] font-semibold text-accent whitespace-nowrap">
              Captura
            </span>
          </li>
          <span className="w-6 h-px bg-border-strong" aria-hidden="true" />
          <li className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-accent-container text-accent border border-accent/30 flex items-center justify-center text-[11px] font-semibold tabular-nums">
              2
            </span>
            <span className="text-[12px] font-medium text-on-surface whitespace-nowrap">
              Revisão
            </span>
          </li>
          <span className="w-6 h-px bg-border-strong" aria-hidden="true" />
          <li className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-surface-subtle text-on-surface-muted border border-border flex items-center justify-center text-[11px] font-semibold tabular-nums">
              3
            </span>
            <span className="text-[12px] font-medium text-on-surface-muted whitespace-nowrap">
              Kit PDF &amp; SISMIGRA
            </span>
          </li>
        </ol>
      </header>

      {/* Main Split 45/55 */}
      <main className="flex-1 p-4 sm:p-8 pb-28 max-w-[1200px] w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 45% (5 cols): Document Viewer + QR Card */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <section className="bg-surface border border-border rounded overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2 bg-surface-subtle">
                <div role="tablist" className="flex items-center gap-1">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDocTab === 'ci_frente'}
                    onClick={() => setActiveDocTab('ci_frente')}
                    className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors ${
                      activeDocTab === 'ci_frente'
                        ? 'bg-surface text-primary border border-border'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    CI Frente
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDocTab === 'ci_verso'}
                    onClick={() => setActiveDocTab('ci_verso')}
                    className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors ${
                      activeDocTab === 'ci_verso'
                        ? 'bg-surface text-primary border border-border'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    CI Verso
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDocTab === 'certidao'}
                    onClick={() => setActiveDocTab('certidao')}
                    className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors ${
                      activeDocTab === 'certidao'
                        ? 'bg-surface text-primary border border-border'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    Certidão
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Ampliar documento"
                    onClick={() => setZoom((z) => (z >= 1.5 ? 1 : Number((z + 0.25).toFixed(2))))}
                    className="w-8 h-8 rounded border border-border bg-surface text-on-surface-muted hover:text-primary flex items-center justify-center"
                  >
                    <ZoomIn className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Girar documento"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="w-8 h-8 rounded border border-border bg-surface text-on-surface-muted hover:text-primary flex items-center justify-center"
                  >
                    <RotateCw className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-5 bg-surface-subtle/50 flex flex-col items-center justify-center gap-4 min-h-[280px] overflow-hidden">
                {isExtracting ? (
                  <>
                    <div className="w-full h-52 rounded bg-surface border border-border p-4 flex flex-col justify-between animate-pulse">
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-32 rounded bg-border" />
                        <div className="h-4 w-16 rounded bg-border" />
                      </div>
                      <div className="flex flex-col gap-2.5">
                        <div className="h-3 w-3/4 rounded bg-surface-subtle" />
                        <div className="h-3 w-1/2 rounded bg-surface-subtle" />
                        <div className="h-3 w-2/3 rounded bg-surface-subtle" />
                      </div>
                      <div className="h-10 w-full rounded bg-surface-subtle" />
                    </div>
                    <div className="flex items-center gap-2 text-on-surface-muted">
                      <Hourglass className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span className="text-[13px]">
                        Extraindo dados com Gemini Flash…
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-full h-56 rounded border border-border bg-surface overflow-hidden flex items-center justify-center">
                      <img
                        src={currentDocImage}
                        alt={`Visualização ${activeDocTab}`}
                        referrerPolicy="no-referrer"
                        style={{
                          transform: `scale(${zoom}) rotate(${rotation}deg)`,
                          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="text-[12px] text-on-surface-muted">
                        Zoom {Math.round(zoom * 100)}% · {rotation}°
                      </span>
                      <button
                        type="button"
                        onClick={handleExtractDisplayedSample}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary-container text-primary hover:bg-accent hover:text-on-accent text-[12px] font-medium transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        Analisar esta imagem com IA
                      </button>
                    </div>
                  </>
                )}

                {extractError && (
                  <div
                    role="alert"
                    className="w-full px-3 py-2 rounded bg-danger-container border border-danger/30 text-on-danger-container text-[12px]"
                  >
                    {extractError}
                  </div>
                )}
              </div>
            </section>

            {/* QR Card: Enviar fotos pelo celular */}
            <section className="bg-surface border border-border rounded p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-[15px] font-semibold text-primary">
                    Enviar fotos pelo celular
                  </h2>
                  <p className="text-[13px] text-on-surface-muted">
                    Peça ao cliente para escanear o QR Code com a câmera do aparelho.
                  </p>
                </div>
                <div
                  className="p-2 rounded border border-border bg-surface shrink-0"
                  aria-label="QR Code para captura mobile"
                >
                  <svg width="72" height="72" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                    <rect x="2" y="2" width="10" height="10" stroke="#1E3A5F" strokeWidth="2" />
                    <rect x="5" y="5" width="4" height="4" fill="#1E3A5F" />
                    <rect x="24" y="2" width="10" height="10" stroke="#1E3A5F" strokeWidth="2" />
                    <rect x="27" y="5" width="4" height="4" fill="#1E3A5F" />
                    <rect x="2" y="24" width="10" height="10" stroke="#1E3A5F" strokeWidth="2" />
                    <rect x="5" y="27" width="4" height="4" fill="#1E3A5F" />
                    <rect x="16" y="4" width="4" height="4" fill="#1E3A5F" />
                    <rect x="16" y="12" width="4" height="4" fill="#2563EB" />
                    <rect x="4" y="16" width="8" height="4" fill="#1E3A5F" />
                    <rect x="16" y="20" width="6" height="4" fill="#1E3A5F" />
                    <rect x="26" y="16" width="8" height="4" fill="#1E3A5F" />
                    <rect x="24" y="24" width="4" height="4" fill="#2563EB" />
                    <rect x="30" y="28" width="4" height="6" fill="#1E3A5F" />
                    <rect x="16" y="28" width="4" height="6" fill="#1E3A5F" />
                  </svg>
                </div>
              </div>

              {hasCapturedPhotos ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded bg-success-container text-on-success-container">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-[12px] font-medium">
                    Fotos recebidas da Captura Mobile ✓
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded bg-warning-container text-on-warning-container">
                  <span className="w-2 h-2 rounded-full bg-warning shrink-0" aria-hidden="true" />
                  <span className="text-[12px] font-medium">
                    Aguardando foto do celular…
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle transition-colors duration-100 cursor-pointer"
                >
                  <Upload className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span className="text-[14px] font-medium">Subir arquivo do PC</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenMobileCapture}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-accent/30 bg-primary-container text-primary hover:bg-accent hover:text-on-accent transition-colors duration-100 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                  <span className="text-[13px] font-medium">
                    Abrir tela de Captura Mobile
                  </span>
                </button>
                <p className="text-[12px] text-on-surface-subtle text-center">
                  ou receba direto no WhatsApp do cliente
                </p>
              </div>
            </section>
          </div>

          {/* Right 55% (7 cols): Form Dados Extraídos por IA */}
          <section className="lg:col-span-7 bg-surface border border-border rounded p-6 flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
              <div className="flex flex-col gap-1">
                <h2 className="text-[18px] leading-[26px] font-semibold text-primary">
                  Dados Extraídos por IA
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-neutral-container text-on-neutral-container w-fit">
                  <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="text-[11px] font-semibold">
                    Motor: Gemini Flash · reserva automática
                  </span>
                </span>
              </div>

              {flaggedFields.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container border border-warning/30">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  <span className="text-[12px] font-medium tabular-nums">
                    {flaggedFields.length} campo{flaggedFields.length > 1 ? 's' : ''} para conferir
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span className="text-[12px] font-medium">Todos os campos conferidos</span>
                </span>
              )}
            </header>

            {/* Group 1: Dados Pessoais */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-on-surface">
                  Dados Pessoais
                </h3>
                <label className="flex items-center gap-2">
                  <span className="text-[12px] font-medium text-on-surface-muted">
                    Serviço:
                  </span>
                  <select
                    value={servico}
                    onChange={(e) => setServico(e.target.value as ServiceType)}
                    className="rounded border border-border bg-surface px-2.5 py-1 text-[13px] text-on-surface focus:border-accent focus:outline-none"
                  >
                    <option value="1ª Via Mercosul">1ª Via Mercosul</option>
                    <option value="2ª Via CRNM">2ª Via CRNM</option>
                    <option value="CPF">CPF</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">Nome</span>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">Sobrenome</span>
                  <input
                    type="text"
                    value={sobrenome}
                    onChange={(e) => setSobrenome(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>

                {/* Amber outline 1: Data de Nascimento */}
                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[12px] font-medium ${
                        flaggedFields.includes('dataNascimento')
                          ? 'text-on-warning-container'
                          : 'text-on-surface'
                      }`}
                    >
                      Data de Nascimento
                    </span>
                    {flaggedFields.includes('dataNascimento') && (
                      <button
                        type="button"
                        onClick={() => clearFlag('dataNascimento')}
                        className="inline-flex items-center gap-1 text-on-warning-container hover:underline cursor-pointer"
                        title="Marcar campo como conferido"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="text-[11px] font-semibold">Confira</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={dataNascimento}
                    onChange={(e) => {
                      setDataNascimento(e.target.value);
                      clearFlag('dataNascimento');
                    }}
                    className={`w-full rounded px-3 py-2 font-mono text-[12px] font-medium text-on-surface tabular-nums focus:outline-none ${
                      flaggedFields.includes('dataNascimento')
                        ? 'border-2 border-warning bg-warning-container focus:ring-1 focus:ring-warning'
                        : 'border border-border bg-surface focus:border-accent focus:ring-1 focus:ring-accent'
                    }`}
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">
                    Estado Civil
                  </span>
                  <select
                    value={estadoCivil}
                    onChange={(e) => setEstadoCivil(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  >
                    <option value="Solteiro(a)">Solteiro(a)</option>
                    <option value="Casado(a)">Casado(a)</option>
                    <option value="Divorciado(a)">Divorciado(a)</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Group 2: Documento */}
            <div className="flex flex-col gap-4 pt-4 border-t border-border">
              <h3 className="text-[15px] font-semibold text-on-surface">Documento</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[12px] font-medium ${
                        flaggedFields.includes('numeroCI')
                          ? 'text-on-warning-container'
                          : 'text-on-surface'
                      }`}
                    >
                      Nº CI Bolívia
                    </span>
                    {flaggedFields.includes('numeroCI') && (
                      <button
                        type="button"
                        onClick={() => clearFlag('numeroCI')}
                        className="inline-flex items-center gap-1 text-on-warning-container hover:underline cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="text-[11px] font-semibold">Confira</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={numeroCI}
                    onChange={(e) => {
                      setNumeroCI(e.target.value);
                      clearFlag('numeroCI');
                    }}
                    className={`w-full rounded px-3 py-2 font-mono text-[12px] font-medium text-on-surface tabular-nums focus:outline-none ${
                      flaggedFields.includes('numeroCI')
                        ? 'border-2 border-warning bg-warning-container focus:ring-1 focus:ring-warning'
                        : 'border border-border bg-surface focus:border-accent focus:ring-1 focus:ring-accent'
                    }`}
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">
                    Filiação — Pai
                  </span>
                  <input
                    type="text"
                    value={nomePai}
                    onChange={(e) => setNomePai(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[12px] font-medium ${
                        flaggedFields.includes('nomeMae')
                          ? 'text-on-warning-container'
                          : 'text-on-surface'
                      }`}
                    >
                      Filiação — Nome da Mãe
                    </span>
                    {flaggedFields.includes('nomeMae') && (
                      <button
                        type="button"
                        onClick={() => clearFlag('nomeMae')}
                        className="inline-flex items-center gap-1 text-on-warning-container hover:underline cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="text-[11px] font-semibold">Confira</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={nomeMae}
                    onChange={(e) => {
                      setNomeMae(e.target.value);
                      clearFlag('nomeMae');
                    }}
                    className={`w-full rounded px-3 py-2 text-[14px] text-on-surface focus:outline-none ${
                      flaggedFields.includes('nomeMae')
                        ? 'border-2 border-warning bg-warning-container focus:ring-1 focus:ring-warning'
                        : 'border border-border bg-surface focus:border-accent focus:ring-1 focus:ring-accent'
                    }`}
                  />
                </label>
              </div>
            </div>

            {/* Group 3: Entrada & Endereço SP */}
            <div className="flex flex-col gap-4 pt-4 border-t border-border">
              <h3 className="text-[15px] font-semibold text-on-surface">
                Entrada &amp; Endereço SP
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">
                    Data de Entrada
                  </span>
                  <input
                    type="text"
                    value={dataEntrada}
                    onChange={(e) => setDataEntrada(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 font-mono text-[12px] font-medium text-on-surface tabular-nums focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">
                    Cidade Fronteira
                  </span>
                  <input
                    type="text"
                    value={cidadeFronteira}
                    onChange={(e) => setCidadeFronteira(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">
                    CEP (autocomplete)
                  </span>
                  <input
                    type="text"
                    value={cep}
                    onChange={(e) => setCep(e.target.value)}
                    onBlur={handleCepBlur}
                    className="w-full rounded border border-border bg-surface px-3 py-2 font-mono text-[12px] font-medium text-on-surface tabular-nums focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-on-surface">
                    Telefone (WhatsApp)
                  </span>
                  <input
                    type="tel"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 font-mono text-[12px] font-medium text-on-surface tabular-nums focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="text-[12px] font-medium text-on-surface">
                    Endereço em São Paulo
                  </span>
                  <input
                    type="text"
                    value={enderecoSP}
                    onChange={(e) => setEnderecoSP(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Consent Row */}
            <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lgpdConsent}
                  onChange={(e) => setLgpdConsent(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-border-strong text-accent focus:ring-accent"
                />
                <span className="text-[14px] text-on-surface">
                  Cliente autorizou o tratamento dos dados (LGPD)
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowTermModal(true)}
                className="text-[12px] font-medium text-accent hover:underline shrink-0 cursor-pointer"
              >
                ver termo
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Sticky Bottom Action Bar */}
      <footer className="sticky bottom-0 z-20 bg-surface border-t border-border px-4 sm:px-8 py-4 flex items-center justify-end gap-3 shadow-sm">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle transition-colors duration-100 text-[14px] font-medium cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={!lgpdConsent}
          onClick={handleConfirm}
          className={`px-5 py-2.5 rounded transition-colors duration-100 text-[14px] font-medium ${
            lgpdConsent
              ? 'bg-accent text-on-accent hover:bg-primary cursor-pointer'
              : 'bg-surface-subtle border border-border text-on-surface-muted cursor-not-allowed'
          }`}
        >
          Confirmar e Gerar Kit PDF
        </button>
      </footer>

      {showTermModal && (
        <div className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded max-w-lg w-full p-6 flex flex-col gap-4">
            <h3 className="text-[18px] font-semibold text-primary">
              Termo de Consentimento LGPD — Regularização Migratória
            </h3>
            <p className="text-[13px] leading-[20px] text-on-surface-muted">
              Autorizo o tratamento temporário das imagens da minha Cédula de Identidade e Certidão exclusivamente para preenchimento de cadastro no sistema SISMIGRA e geração de declarações exigidas pela Polícia Federal. Os arquivos originais são automaticamente excluídos em até 30 dias após a conclusão do trâmite.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setShowTermModal(false)}
                className="px-4 py-2 rounded border border-border bg-surface text-[13px] font-medium"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => {
                  setLgpdConsent(true);
                  setShowTermModal(false);
                }}
                className="px-4 py-2 rounded bg-accent text-on-accent text-[13px] font-medium"
              >
                Aceitar e Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
