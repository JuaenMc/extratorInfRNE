import React, { useState } from 'react';
import { ASSETS } from '../data/initialData';
import { AppSettings } from '../types';

interface Screen7SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
}

type SettingsTab = 'Geral' | 'IA & Custos' | 'LGPD' | 'WhatsApp' | 'Extensão';

export const Screen7Settings: React.FC<Screen7SettingsProps> = ({
  settings,
  onUpdateSettings,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('IA & Custos');
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [qrReconnectOpen, setQrReconnectOpen] = useState(false);

  const tabs: SettingsTab[] = ['Geral', 'IA & Custos', 'LGPD', 'WhatsApp', 'Extensão'];

  const handleTestProvider = async (providerKey: string) => {
    setTestingProvider(providerKey);
    if (providerKey === 'gemini') {
      try {
        const res = await fetch('/api/test-ai', { method: 'POST' });
        const json = await res.json();
        if (res.ok && json.ok) {
          onNotify(
            `Gemini Flash conectado (${json.latencyMs}ms · resposta: ${json.responseText}).`,
            'success'
          );
        } else {
          onNotify(json.message || 'Falha ao testar Gemini Flash.', 'warning');
        }
      } catch {
        onNotify('Não foi possível contatar o servidor de IA.', 'danger');
      } finally {
        setTestingProvider(null);
      }
      return;
    }

    setTimeout(() => {
      setTestingProvider(null);
      if (providerKey === 'openai') {
        onNotify('OpenAI mini em modo reserva pronto para failover.', 'info');
      } else {
        onNotify('Ollama (offline) não detectado localmente.', 'warning');
      }
    }, 350);
  };

  const spendPct = Math.min(
    100,
    Math.round((settings.aiMonthlySpendBRL / settings.aiBudgetLimitBRL) * 100)
  );

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="bg-surface border-b border-border px-4 sm:px-8 py-4 flex items-center justify-between gap-6 pl-14 lg:pl-8">
        <h1 className="text-[22px] sm:text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-primary">
          Configurações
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
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Categorias de configuração"
          className="flex items-center gap-2 border-b border-border pb-px overflow-x-auto"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selected
                    ? 'border-accent text-accent font-medium'
                    : 'border-transparent text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <span className="text-[14px] font-medium">{tab}</span>
              </button>
            );
          })}
        </div>

        {/* Geral Panel (shown when Geral tab is selected) */}
        {activeTab === 'Geral' && (
          <section className="bg-surface border border-border rounded p-6 flex flex-col gap-4 max-w-2xl">
            <h2 className="text-[15px] font-semibold text-primary">
              Dados do Escritório &amp; Especialista
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-on-surface">
                  Nome do Escritório
                </span>
                <input
                  type="text"
                  value={settings.officeName}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, officeName: e.target.value })
                  }
                  className="rounded border border-border bg-surface px-3 py-2 text-[14px]"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-on-surface">
                  Especialista Responsável
                </span>
                <input
                  type="text"
                  value={settings.specialistName}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, specialistName: e.target.value })
                  }
                  className="rounded border border-border bg-surface px-3 py-2 text-[14px]"
                />
              </label>
            </div>
            <div className="flex justify-end pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => onNotify('Configurações gerais salvas.', 'success')}
                className="px-4 py-2 rounded bg-accent text-on-accent text-[13px] font-medium hover:bg-primary"
              >
                Salvar alterações
              </button>
            </div>
          </section>
        )}

        {/* Top Grid: Provider Registry + Cost Widget (Primary IA & Custos view) */}
        {(activeTab === 'IA & Custos' ||
          activeTab === 'LGPD' ||
          activeTab === 'WhatsApp' ||
          activeTab === 'Extensão') && (
          <>
            {activeTab === 'IA & Custos' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Provider Registry List */}
                <section className="lg:col-span-6 bg-surface border border-border rounded p-6 flex flex-col gap-4 h-full">
                  <h2 className="text-[15px] font-semibold text-primary">
                    Provedores de Extração IA
                  </h2>
                  <ul className="divide-y divide-border border border-border rounded">
                    <li className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-success shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-[14px] font-medium text-on-surface">
                          Primário — {settings.aiPrimary}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTestProvider('gemini')}
                        disabled={testingProvider === 'gemini'}
                        className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle text-[12px] font-medium cursor-pointer"
                      >
                        {testingProvider === 'gemini' ? 'Testando…' : 'Testar'}
                      </button>
                    </li>
                    <li className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-border-strong shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-[14px] text-on-surface">
                          Reserva — {settings.aiBackup}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTestProvider('openai')}
                        disabled={testingProvider === 'openai'}
                        className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle text-[12px] font-medium cursor-pointer"
                      >
                        {testingProvider === 'openai' ? 'Testando…' : 'Testar'}
                      </button>
                    </li>
                    <li className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-border-strong shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-[14px] text-on-surface-muted">
                          Local — {settings.aiLocal}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTestProvider('ollama')}
                        disabled={testingProvider === 'ollama'}
                        className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle text-[12px] font-medium cursor-pointer"
                      >
                        {testingProvider === 'ollama' ? 'Testando…' : 'Testar'}
                      </button>
                    </li>
                  </ul>
                </section>

                {/* Cost Widget */}
                <section className="lg:col-span-6 bg-surface border border-border rounded p-6 flex flex-col justify-between gap-5 h-full">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-[12px] font-medium text-on-surface-muted">
                        Custo IA este mês
                      </span>
                      <span className="text-[32px] leading-[40px] tracking-[-0.5px] font-bold text-primary tabular-nums">
                        R$ {settings.aiMonthlySpendBRL.toFixed(2).replace('.', ',')}
                      </span>
                      <span className="text-[13px] text-on-surface-muted tabular-nums">
                        média por processo: R${' '}
                        {settings.aiAvgPerProcessBRL.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                    <svg
                      width="120"
                      height="44"
                      viewBox="0 0 120 44"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <polyline
                        points="2,36 22,30 42,32 62,20 82,24 102,12 118,16"
                        stroke="#2563EB"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-col gap-2 pt-3 border-t border-border">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-on-surface">
                        Teto R$ {settings.aiBudgetLimitBRL}/mês
                      </span>
                      <span className="font-mono text-[12px] font-medium text-accent tabular-nums">
                        {spendPct}% utilizado
                      </span>
                    </div>
                    <div className="relative w-full h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full"
                        style={{ width: `${spendPct}%` }}
                      />
                      <span
                        className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-warning"
                        aria-hidden="true"
                      />
                      <span
                        className="absolute top-0 bottom-0 left-[90%] w-0.5 bg-danger"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex items-center justify-between text-on-surface-subtle text-[11px] font-semibold tabular-nums">
                      <span>0%</span>
                      <span>50% alerta</span>
                      <span>90%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* Bottom Grid: LGPD + WhatsApp + Extensão */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <section
                className={`bg-surface rounded p-5 flex flex-col justify-between gap-4 h-full ${
                  activeTab === 'LGPD'
                    ? 'border-2 border-accent'
                    : 'border border-border'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <h2 className="text-[15px] font-semibold text-primary">
                    LGPD &amp; Retenção
                  </h2>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-medium text-on-surface">
                      Apagar fotos após conclusão
                    </span>
                    <select
                      value={settings.lgpdRetentionDays}
                      onChange={(e) => {
                        const days = Number(e.target.value) as 7 | 30 | 90;
                        onUpdateSettings({ ...settings, lgpdRetentionDays: days });
                        onNotify(`Retenção LGPD ajustada para ${days} dias.`, 'success');
                      }}
                      className="w-full rounded border border-border bg-surface px-3 py-2 text-[14px] text-on-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
                    >
                      <option value={7}>7 dias</option>
                      <option value={30}>30 dias</option>
                      <option value={90}>90 dias</option>
                    </select>
                  </label>
                </div>
                <p className="font-mono text-[12px] font-medium text-on-surface-subtle tabular-nums pt-2 border-t border-border">
                  Última limpeza: 06/12 · 4 pastas removidas
                </p>
              </section>

              <section
                className={`bg-surface rounded p-5 flex flex-col justify-between gap-4 h-full ${
                  activeTab === 'WhatsApp'
                    ? 'border-2 border-accent'
                    : 'border border-border'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <h2 className="text-[15px] font-semibold text-primary">WhatsApp</h2>
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        settings.whatsappConnected ? 'bg-success' : 'bg-warning'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-[14px] text-on-surface">
                      {settings.whatsappConnected
                        ? 'Instância conectada · chip dedicado'
                        : 'Aguardando leitura de QR'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQrReconnectOpen(true)}
                  className="w-full py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle transition-colors duration-100 text-[12px] font-medium cursor-pointer"
                >
                  Reconectar QR
                </button>
              </section>

              <section
                className={`bg-surface rounded p-5 flex flex-col justify-between gap-4 h-full ${
                  activeTab === 'Extensão'
                    ? 'border-2 border-accent'
                    : 'border border-border'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-primary">Extensão</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">
                      <span className="text-[11px] font-semibold">Instalada</span>
                    </span>
                  </div>
                  <span className="font-mono text-[12px] font-medium text-on-surface-muted">
                    Mapeamento v{settings.extensionMappingVersion}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextV = settings.extensionMappingVersion + 1;
                    onUpdateSettings({
                      ...settings,
                      extensionMappingVersion: nextV,
                    });
                    onNotify(
                      `Seletores SISMIGRA atualizados para mapeamento v${nextV}.`,
                      'success'
                    );
                  }}
                  className="w-full py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle transition-colors duration-100 text-[12px] font-medium cursor-pointer"
                >
                  Atualizar seletores
                </button>
              </section>
            </div>
          </>
        )}
      </main>

      {qrReconnectOpen && (
        <div className="fixed inset-0 z-50 bg-on-background/50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded max-w-sm w-full p-6 flex flex-col items-center gap-4 text-center">
            <h3 className="text-[17px] font-semibold text-primary">
              Conectar Chip WhatsApp
            </h3>
            <p className="text-[13px] text-on-surface-muted">
              Escaneie com o WhatsApp Business do escritório ({settings.whatsappPhone}):
            </p>
            <div className="p-4 rounded border border-border bg-surface">
              <svg width="112" height="112" viewBox="0 0 36 36" fill="none" aria-hidden="true">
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
              </svg>
            </div>
            <div className="flex w-full gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setQrReconnectOpen(false)}
                className="flex-1 px-3 py-2 rounded border border-border bg-surface text-[13px] font-medium"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings({ ...settings, whatsappConnected: true });
                  setQrReconnectOpen(false);
                  onNotify('Sessão WhatsApp reconectada.', 'success');
                }}
                className="flex-1 px-3 py-2 rounded bg-accent text-on-accent text-[13px] font-medium"
              >
                Confirmar conexão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
