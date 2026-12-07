import React, { useState } from 'react';
import { BadgeCheck, Link as LinkIcon } from 'lucide-react';

interface Screen0LoginProps {
  defaultEmail: string;
  onLoginSuccess: (email: string) => void;
}

export const Screen0Login: React.FC<Screen0LoginProps> = ({
  defaultEmail,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('••••••••••••');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Informe um e-mail corporativo válido.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Informe sua senha de acesso.');
      return;
    }
    onLoginSuccess(email.trim());
  };

  const handleMagicLink = () => {
    setErrorMsg(null);
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Digite seu e-mail antes de solicitar o magic link.');
      return;
    }
    setFeedback(`Link de acesso enviado para ${email.trim()}. Clique em Entrar para acessar imediatamente.`);
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(`Instruções de redefinição enviadas para ${email.trim() || 'seu e-mail cadastrado'}.`);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Split Brand Panel */}
      <aside className="lg:col-span-5 bg-primary text-on-primary p-8 lg:p-12 flex flex-col justify-between lg:min-h-screen gap-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-accent text-on-accent flex items-center justify-center shrink-0">
            <BadgeCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <span className="text-[18px] font-semibold tracking-[-0.2px] text-on-primary">
            MercosulDocs
          </span>
        </div>

        <div className="flex flex-col gap-4 max-w-md">
          <h1 className="text-[28px] lg:text-[32px] leading-[34px] lg:leading-[40px] tracking-[-0.5px] font-bold text-on-primary text-balance">
            Regularização migratória sem retrabalho.
          </h1>
          <p className="text-[14px] leading-[20px] text-primary-container">
            Extraia dados da CI boliviana por IA, gere declarações oficiais da Polícia Federal e acompanhe vagas na DELEMIG em um só lugar.
          </p>
        </div>

        <span className="text-[13px] leading-[18px] text-primary-container">
          São Paulo · LGPD Compliance
        </span>
      </aside>

      {/* Right Auth Form */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-8 bg-background">
        <section className="w-full max-w-md bg-surface border border-border rounded p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h2 className="text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-primary">
              Entrar no painel
            </h2>
            <p className="text-[13px] leading-[18px] text-on-surface-muted">
              Acesse sua conta de especialista em São Paulo.
            </p>
          </header>

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded bg-danger-container border border-danger/30 text-on-danger-container text-[13px]"
            >
              {errorMsg}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className="px-3.5 py-2.5 rounded bg-success-container border border-success/30 text-on-success-container text-[13px]"
            >
              {feedback}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-on-surface">E-mail</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="camila@mercosuldocs.com.br"
                className="w-full rounded border border-border bg-surface px-3 py-2.5 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-on-surface">Senha</span>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] font-semibold text-accent hover:underline"
                >
                  Esqueci a senha
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded border border-border bg-surface px-3 py-2.5 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded bg-accent text-on-accent hover:bg-primary transition-colors duration-100 mt-2 text-[14px] font-medium cursor-pointer"
            >
              Entrar
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-border" />
            <span className="text-[11px] font-semibold text-on-surface-subtle bg-surface px-3 absolute">
              ou
            </span>
          </div>

          <button
            type="button"
            onClick={handleMagicLink}
            className="w-full py-2.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle inline-flex items-center justify-center gap-2 transition-colors duration-100 cursor-pointer"
          >
            <LinkIcon className="w-[18px] h-[18px] text-accent" aria-hidden="true" />
            <span className="text-[14px] font-medium">Entrar com magic link</span>
          </button>
        </section>
      </main>
    </div>
  );
};
