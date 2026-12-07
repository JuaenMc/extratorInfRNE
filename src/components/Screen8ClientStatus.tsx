import React from 'react';
import { ArrowLeft, BadgeCheck, Check, MessageCircle } from 'lucide-react';
import { ProcessRecord } from '../types';

interface Screen8ClientStatusProps {
  process: ProcessRecord;
  allProcesses: ProcessRecord[];
  onSelectProcess: (id: string) => void;
  onOpenWhatsapp: (process: ProcessRecord, presetMessage?: string) => void;
  onBackToSpecialist: () => void;
}

export const Screen8ClientStatus: React.FC<Screen8ClientStatusProps> = ({
  process,
  allProcesses,
  onSelectProcess,
  onOpenWhatsapp,
  onBackToSpecialist,
}) => {
  const firstName = process.nome.split(' ')[0] || process.nome;
  const isScheduled = process.status === 'Agendado' || process.status === 'Concluído';
  const isCompleted = process.status === 'Concluído';

  return (
    <div className="min-h-screen bg-surface-subtle/60 flex flex-col">
      {/* Unobtrusive Specialist Preview Bar */}
      <div className="bg-surface border-b border-border px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToSpecialist}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar ao painel do especialista
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-on-surface-subtle">
            Simular cliente:
          </span>
          <select
            value={process.id}
            onChange={(e) => onSelectProcess(e.target.value)}
            className="rounded border border-border bg-background px-2 py-1 text-[12px] text-on-surface"
          >
            {allProcesses.slice(0, 6).map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} {p.sobrenome} ({p.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 390px Client Mobile Portal */}
      <div className="w-full max-w-[390px] mx-auto flex-1 bg-background flex flex-col justify-between border-x border-border shadow-sm">
        <div>
          <header className="bg-surface border-b border-border px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                <BadgeCheck className="w-[18px] h-[18px]" aria-hidden="true" />
              </div>
              <span className="text-[15px] font-semibold text-primary">
                MercosulDocs
              </span>
            </div>
            <span className="text-[14px] font-medium text-on-surface">
              Olá, {firstName}
            </span>
          </header>

          <main className="p-4 flex flex-col gap-5">
            {/* Vertical Timeline Stepper */}
            <section className="bg-surface border border-border rounded-md p-5 flex flex-col gap-4">
              <h1 className="text-[18px] leading-[26px] font-semibold text-primary">
                Acompanhamento do seu CRNM
              </h1>

              <ol className="flex flex-col gap-4">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col pt-0.5">
                    <span className="text-[14px] font-medium text-on-surface">
                      Documentos recebidos ✓
                    </span>
                    <span className="text-[13px] text-on-surface-subtle">
                      CI da Bolívia e certidão validados
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col pt-0.5">
                    <span className="text-[14px] font-medium text-on-surface">
                      Dados conferidos ✓
                    </span>
                    <span className="text-[13px] text-on-surface-subtle">
                      Cadastro SISMIGRA preenchido
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col pt-0.5">
                    <span className="text-[14px] font-medium text-on-surface">
                      Kit de declarações gerado ✓
                    </span>
                    <span className="text-[13px] text-on-surface-subtle">
                      Pronto para assinatura na PF
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  {isScheduled ? (
                    <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-warning-container text-on-warning-container border border-warning flex items-center justify-center shrink-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-warning animate-pulse"
                        aria-hidden="true"
                      />
                    </span>
                  )}
                  <div className="flex flex-col pt-0.5">
                    <span
                      className={`text-[14px] font-semibold ${
                        isScheduled ? 'text-on-surface' : 'text-on-warning-container'
                      }`}
                    >
                      {isScheduled
                        ? 'Vaga confirmada na PF ✓'
                        : 'Aguardando vaga na PF'}
                    </span>
                    <span className="text-[13px] text-on-surface-muted">
                      {isScheduled
                        ? `${process.agendamento?.unidade || 'DELEMIG Lapa'} · ${
                            process.agendamento?.dataHora || 'Confirmado'
                          }`
                        : `Monitorando ${process.agendamento?.unidade || 'DELEMIG Lapa'}`}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  {isCompleted ? (
                    <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-surface-subtle text-on-surface-subtle border border-border flex items-center justify-center shrink-0">
                      <span
                        className="w-2 h-2 rounded-full bg-border-strong"
                        aria-hidden="true"
                      />
                    </span>
                  )}
                  <div className="flex flex-col pt-0.5">
                    <span
                      className={`text-[14px] font-medium ${
                        isCompleted ? 'text-on-surface' : 'text-on-surface-subtle'
                      }`}
                    >
                      Atendimento concluído{isCompleted ? ' ✓' : ''}
                    </span>
                    <span className="text-[13px] text-on-surface-subtle">
                      Comparecimento presencial
                    </span>
                  </div>
                </li>
              </ol>
            </section>

            {/* Card: O que fazer agora */}
            <section className="bg-surface border border-border rounded-md p-5 flex flex-col gap-4">
              <h2 className="text-[15px] font-semibold text-primary">
                O que fazer agora
              </h2>
              <p className="text-[14px] text-on-surface-muted">
                {isCompleted
                  ? 'Seu atendimento foi finalizado! Guarde seu comprovante e fale conosco caso precise de renovação.'
                  : isScheduled
                    ? `Compareça à ${
                        process.agendamento?.unidade || 'DELEMIG Lapa'
                      } em ${
                        process.agendamento?.dataHora || 'data agendada'
                      } levando sua CI original e o Kit PDF impresso.`
                    : 'Não precisa fazer nada no momento. Assim que abrir um horário na Polícia Federal, avisaremos você por aqui e no WhatsApp.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  onOpenWhatsapp(
                    process,
                    `Olá! Sou ${firstName} (${process.numeroCI}) e gostaria de tirar uma dúvida sobre meu protocolo ${process.protocoloSismigra}.`
                  )
                }
                className="w-full min-h-[48px] px-4 rounded-md bg-accent text-on-accent hover:bg-primary inline-flex items-center justify-center gap-2 transition-colors duration-100 cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span className="text-[14px] font-medium">Falar no WhatsApp</span>
              </button>
            </section>
          </main>
        </div>

        <footer className="p-4 text-center">
          <p className="text-[13px] text-on-surface-subtle">
            Suas fotos são apagadas após a conclusão do trâmite (LGPD).
          </p>
        </footer>
      </div>
    </div>
  );
};
