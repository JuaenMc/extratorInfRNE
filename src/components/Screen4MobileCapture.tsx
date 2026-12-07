import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Camera,
  CheckCircle2,
  ChevronDown,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ASSETS } from '../data/initialData';

interface Screen4MobileCaptureProps {
  capturedPhotos: {
    ciFront?: string;
    ciBack?: string;
    certidao?: string;
  };
  onUpdatePhotos: (next: {
    ciFront?: string;
    ciBack?: string;
    certidao?: string;
  }) => void;
  onExtractWithAI: () => void;
  onBackToDesktop: () => void;
}

export const Screen4MobileCapture: React.FC<Screen4MobileCaptureProps> = ({
  capturedPhotos,
  onUpdatePhotos,
  onExtractWithAI,
  onBackToDesktop,
}) => {
  const [lang, setLang] = useState<'PT' | 'ES'>('PT');
  const [ciBackFixed, setCiBackFixed] = useState(Boolean(capturedPhotos.ciBack));
  const [certidaoAdded, setCertidaoAdded] = useState(Boolean(capturedPhotos.certidao));
  const [uploadProgress, setUploadProgress] = useState(68);
  const [isUploading, setIsUploading] = useState(false);

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backCamRef = useRef<HTMLInputElement>(null);
  const backGalRef = useRef<HTMLInputElement>(null);
  const certCamRef = useRef<HTMLInputElement>(null);
  const certGalRef = useRef<HTMLInputElement>(null);

  const t = {
    PT: {
      processTag: 'Processo #42 · Conectado ao PC',
      lgpdSummary: 'Autorização LGPD assinada ✓',
      lgpdDetail:
        'Suas fotos são usadas apenas para preencher seu pedido na Polícia Federal e são apagadas automaticamente após 30 dias.',
      instruction:
        'Tire fotos nítidas em local iluminado ou selecione da galeria/WhatsApp.',
      ciFrontTitle: 'CI da Bolívia — Frente',
      ciFrontOk: 'Enviada com nitidez',
      redo: 'Refazer',
      ciBackTitle: 'CI da Bolívia — Verso',
      ciBackErr: 'Foto com reflexo — tente de novo',
      ciBackOk: 'Verso enviado com nitidez',
      openCam: 'Abrir Câmera',
      gallery: 'Galeria',
      certTitle: 'Certidão de Nascimento',
      certBadge: 'Obrigatória para 1ª Via',
      certOk: 'Certidão anexada ✓',
      uploading: 'Enviando foto…',
      uploadDone: 'Pronto para extração',
      cta: 'Extrair Dados com IA',
      backPC: 'Voltar para o Painel (PC)',
    },
    ES: {
      processTag: 'Trámite #42 · Conectado al PC',
      lgpdSummary: 'Autorización LGPD firmada ✓',
      lgpdDetail:
        'Tus fotos se usan solo para completar tu solicitud en la Policía Federal y se eliminan automáticamente después de 30 días.',
      instruction:
        'Toma fotos nítidas en un lugar iluminado o selecciona desde tu galería/WhatsApp.',
      ciFrontTitle: 'CI de Bolivia — Anverso',
      ciFrontOk: 'Enviada con nitidez',
      redo: 'Repetir',
      ciBackTitle: 'CI de Bolivia — Reverso',
      ciBackErr: 'Foto con reflejo — intenta de nuevo',
      ciBackOk: 'Reverso enviado con nitidez',
      openCam: 'Abrir Cámara',
      gallery: 'Galería',
      certTitle: 'Certificado de Nacimiento',
      certBadge: 'Obligatoria para 1ª Vía',
      certOk: 'Certificado adjuntado ✓',
      uploading: 'Subiendo foto…',
      uploadDone: 'Listo para extracción',
      cta: 'Extraer Datos con IA',
      backPC: 'Volver al Panel (PC)',
    },
  }[lang];

  const handleFile = (
    slot: 'ciFront' | 'ciBack' | 'certidao',
    file?: File
  ) => {
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(45);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setTimeout(() => {
        setUploadProgress(100);
        setIsUploading(false);
        onUpdatePhotos({ ...capturedPhotos, [slot]: dataUrl });
        if (slot === 'ciBack') setCiBackFixed(true);
        if (slot === 'certidao') setCertidaoAdded(true);
      }, 250);
    };
    reader.readAsDataURL(file);
  };

  const photoCount = 1 + (ciBackFixed ? 1 : 0) + (certidaoAdded ? 1 : 0);

  return (
    <div className="min-h-screen bg-surface-subtle/60 flex flex-col">
      {/* Unobtrusive Desktop Return Strip */}
      <div className="bg-surface border-b border-border px-4 py-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToDesktop}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t.backPC}
        </button>
        <span className="text-[11px] font-medium text-on-surface-subtle">
          Pré-visualização Mobile (390px)
        </span>
      </div>

      {/* 390px Mobile Frame */}
      <div className="w-full max-w-[390px] mx-auto flex-1 bg-background flex flex-col justify-between border-x border-border shadow-sm">
        <div>
          {/* Compact Mobile Header */}
          <header className="bg-surface border-b border-border px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                <BadgeCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container truncate">
                <span className="text-[11px] font-semibold tabular-nums">
                  {t.processTag}
                </span>
              </span>
            </div>

            {/* Language toggle PT/ES */}
            <div className="inline-flex rounded border border-border bg-background p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setLang('PT')}
                className={`px-2 py-1 rounded-sm text-[11px] font-semibold cursor-pointer ${
                  lang === 'PT'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted'
                }`}
              >
                PT
              </button>
              <button
                type="button"
                onClick={() => setLang('ES')}
                className={`px-2 py-1 rounded-sm text-[11px] font-semibold cursor-pointer ${
                  lang === 'ES'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted'
                }`}
              >
                ES
              </button>
            </div>
          </header>

          <main className="p-4 flex flex-col gap-4 pb-8">
            {/* Collapsed Consent Bar */}
            <details className="bg-success-container border border-success/30 rounded-md px-4 py-3">
              <summary className="flex items-center justify-between gap-2 cursor-pointer list-none">
                <span className="flex items-center gap-2 text-on-success-container">
                  <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span className="text-[12px] font-medium">{t.lgpdSummary}</span>
                </span>
                <ChevronDown
                  className="w-[18px] h-[18px] text-on-success-container"
                  aria-hidden="true"
                />
              </summary>
              <p className="text-[13px] text-on-success-container mt-2 pt-2 border-t border-success/20">
                {t.lgpdDetail}
              </p>
            </details>

            {/* Instruction */}
            <p className="text-[14px] text-on-surface-muted">{t.instruction}</p>

            {/* Upload Card 1: Completed */}
            <article className="bg-surface border border-border rounded-md p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={capturedPhotos.ciFront || ASSETS.ciFront}
                  alt={t.ciFrontTitle}
                  referrerPolicy="no-referrer"
                  className="w-16 h-12 rounded object-cover border border-border shrink-0"
                />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[15px] font-semibold text-on-surface truncate">
                    {t.ciFrontTitle}
                  </span>
                  <span className="inline-flex items-center gap-1 text-on-success-container">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-[12px] font-medium">{t.ciFrontOk}</span>
                  </span>
                </div>
              </div>
              <input
                ref={frontInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFile('ciFront', e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => frontInputRef.current?.click()}
                className="min-h-[48px] px-3.5 rounded-md border border-border bg-surface text-on-surface hover:bg-surface-subtle shrink-0 text-[12px] font-medium cursor-pointer"
              >
                {t.redo}
              </button>
            </article>

            {/* Upload Card 2: Error State (becomes Completed when fixed) */}
            {!ciBackFixed ? (
              <article className="bg-surface border-2 border-danger rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-[15px] font-semibold text-on-surface">
                      {t.ciBackTitle}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-on-danger-container">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="text-[12px] font-medium">{t.ciBackErr}</span>
                    </span>
                  </div>
                </div>
                <input
                  ref={backCamRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleFile('ciBack', e.target.files?.[0])}
                  className="hidden"
                />
                <input
                  ref={backGalRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFile('ciBack', e.target.files?.[0])}
                  className="hidden"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => backCamRef.current?.click()}
                    className="min-h-[48px] px-3 rounded-md bg-primary text-on-primary inline-flex items-center justify-center gap-1.5 text-[12px] font-medium cursor-pointer"
                  >
                    <Camera className="w-[18px] h-[18px]" aria-hidden="true" />
                    {t.openCam}
                  </button>
                  <button
                    type="button"
                    onClick={() => backGalRef.current?.click()}
                    className="min-h-[48px] px-3 rounded-md border border-border bg-surface text-on-surface inline-flex items-center justify-center gap-1.5 text-[12px] font-medium cursor-pointer"
                  >
                    <ImageIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                    {t.gallery}
                  </button>
                </div>
              </article>
            ) : (
              <article className="bg-surface border border-border rounded-md p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={capturedPhotos.ciBack || ASSETS.ciBack}
                    alt={t.ciBackTitle}
                    referrerPolicy="no-referrer"
                    className="w-16 h-12 rounded object-cover border border-border shrink-0"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[15px] font-semibold text-on-surface truncate">
                      {t.ciBackTitle}
                    </span>
                    <span className="inline-flex items-center gap-1 text-on-success-container">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="text-[12px] font-medium">{t.ciBackOk}</span>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => backGalRef.current?.click()}
                  className="min-h-[48px] px-3.5 rounded-md border border-border bg-surface text-on-surface hover:bg-surface-subtle shrink-0 text-[12px] font-medium cursor-pointer"
                >
                  {t.redo}
                </button>
              </article>
            )}

            {/* Upload Card 3: Ready / Completed */}
            <article className="bg-surface border border-border rounded-md p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-on-surface">
                  {t.certTitle}
                </span>
                {certidaoAdded ? (
                  <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold">
                    {t.certOk}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[11px] font-semibold">
                    {t.certBadge}
                  </span>
                )}
              </div>
              <input
                ref={certCamRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handleFile('certidao', e.target.files?.[0])}
                className="hidden"
              />
              <input
                ref={certGalRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFile('certidao', e.target.files?.[0])}
                className="hidden"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => certCamRef.current?.click()}
                  className="min-h-[48px] px-3 rounded-md border border-border bg-background text-primary inline-flex items-center justify-center gap-1.5 text-[12px] font-medium cursor-pointer"
                >
                  <Camera className="w-[18px] h-[18px]" aria-hidden="true" />
                  {t.openCam}
                </button>
                <button
                  type="button"
                  onClick={() => certGalRef.current?.click()}
                  className="min-h-[48px] px-3 rounded-md border border-border bg-surface text-on-surface inline-flex items-center justify-center gap-1.5 text-[12px] font-medium cursor-pointer"
                >
                  <ImageIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                  {t.gallery}
                </button>
              </div>
            </article>

            {/* Thin Upload Progress Bar */}
            <div className="bg-surface border border-border rounded-md p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-on-surface">
                  {isUploading || uploadProgress < 100 ? t.uploading : t.uploadDone}
                </span>
                <span className="font-mono text-[12px] font-medium text-accent tabular-nums">
                  {uploadProgress}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          </main>
        </div>

        {/* Sticky Full-Width Primary CTA */}
        <footer className="sticky bottom-0 z-20 bg-surface border-t border-border p-4">
          <button
            type="button"
            onClick={() => {
              onUpdatePhotos({
                ciFront: capturedPhotos.ciFront || ASSETS.ciFront,
                ciBack: capturedPhotos.ciBack || ASSETS.ciBack,
                certidao: capturedPhotos.certidao || ASSETS.pfFormScan,
              });
              onExtractWithAI();
            }}
            className="w-full min-h-[48px] px-4 rounded-md bg-primary text-on-primary hover:bg-accent transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span className="text-[14px] font-medium tabular-nums">
              {t.cta} ({photoCount}/3 fotos)
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
};
