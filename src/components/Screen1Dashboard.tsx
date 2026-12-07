import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  FolderOpen,
  LogOut,
  Puzzle,
  Radar,
  Search,
  Smartphone,
  UserCheck,
  CalendarCheck,
} from 'lucide-react';
import { ASSETS } from '../data/initialData';
import { AppView, ProcessRecord, ServiceType } from '../types';

interface Screen1DashboardProps {
  processes: ProcessRecord[];
  specialistName: string;
  onSelectProcess: (id: string) => void;
  onDownloadPdf: (process: ProcessRecord) => void;
  onOpenWhatsapp: (process: ProcessRecord) => void;
  onNavigate: (view: AppView) => void;
  onOpenExtension: () => void;
  onLogout: () => void;
}

const PAGE_SIZE = 4;

export const Screen1Dashboard: React.FC<Screen1DashboardProps> = ({
  processes,
  specialistName,
  onSelectProcess,
  onDownloadPdf,
  onOpenWhatsapp,
  onNavigate,
  onOpenExtension,
  onLogout,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'Todos' | ServiceType>('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);

  const kpis = useMemo(() => {
    const activeCount = processes.filter((p) => p.status !== 'Concluído').length;
    const waitingRadarCount = processes.filter(
      (p) => p.agendamento?.status === 'Monitorando' || p.status === 'Em análise'
    ).length;
    const scheduledCount = processes.filter((p) => p.status === 'Agendado').length;
    const completedCount = 16 + processes.filter((p) => p.status === 'Concluído').length;
    return {
      activeCount,
      waitingRadarCount,
      scheduledCount,
      completedCount,
    };
  }, [processes]);

  const filteredProcesses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return processes.filter((p) => {
      const matchesService = activeFilter === 'Todos' || p.servico === activeFilter;
      if (!matchesService) return false;
      if (!q) return true;
      const fullName = `${p.nome} ${p.sobrenome}`.toLowerCase();
      return (
        fullName.includes(q) ||
        p.numeroCI.toLowerCase().includes(q) ||
        p.protocoloSismigra.toLowerCase().includes(q)
      );
    });
  }, [processes, activeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProcesses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredProcesses.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleFilterChange = (tab: 'Todos' | ServiceType) => {
    setActiveFilter(tab);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const renderStatusBadge = (status: ProcessRecord['status']) => {
    if (status === 'Em análise') {
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full whitespace-nowrap bg-accent-container text-on-accent-container"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span className="text-[11px] font-semibold">Em análise</span>
        </span>
      );
    }
    if (status === 'Aguardando docs') {
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full whitespace-nowrap bg-warning-container text-on-warning-container"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
          <span className="text-[11px] font-semibold">Aguardando docs</span>
        </span>
      );
    }
    if (status === 'Agendado') {
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full whitespace-nowrap bg-success-container text-on-success-container"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
          <span className="text-[11px] font-semibold">Agendado</span>
        </span>
      );
    }
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full whitespace-nowrap bg-neutral-container text-on-neutral-container"
      >
        <span className="text-[11px] font-semibold">Concluído</span>
      </span>
    );
  };

  const renderNextAction = (p: ProcessRecord) => {
    if (p.proximaAcaoTipo === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-warning-container text-on-warning-container border border-warning/30 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-semibold">{p.proximaAcao}</span>
        </span>
      );
    }
    if (p.proximaAcaoTipo === 'danger') {
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full whitespace-nowrap bg-danger-container text-on-danger-container"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-semibold">{p.proximaAcao}</span>
        </span>
      );
    }
    return (
      <span className="text-[13px] text-on-surface-muted tabular-nums whitespace-nowrap">
        {p.proximaAcao}
      </span>
    );
  };

  const tabs: ('Todos' | ServiceType)[] = [
    'Todos',
    '1ª Via Mercosul',
    '2ª Via CRNM',
    'CPF',
  ];

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Top Header */}
      <header className="bg-surface border-b border-border px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 pl-14 lg:pl-8">
        <h1 className="text-[22px] sm:text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-primary whitespace-nowrap">
          Painel de Processos
        </h1>

        <div className="flex items-center gap-4">
          {/* Global Search */}
          <label className="relative flex items-center w-60 sm:w-80">
            <Search
              className="w-[18px] h-[18px] text-on-surface-subtle absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Buscar por nome, CI ou protocolo SISMIGRA"
              className="w-full rounded border border-border bg-background pl-9 pr-3 py-2 text-[14px] text-on-surface placeholder:text-on-surface-subtle focus:bg-surface focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
            />
          </label>

          {/* Specialist Avatar + Quick Portals Dropdown */}
          <div className="relative pl-2 border-l border-border">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded p-1 hover:bg-surface-subtle transition-colors"
            >
              <img
                src={ASSETS.specialistAvatar}
                alt={`Dra. ${specialistName}`}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-border shrink-0"
              />
              <div className="hidden xl:flex flex-col text-left">
                <span className="text-[12px] font-medium text-on-surface whitespace-nowrap">
                  {specialistName}
                </span>
                <span className="text-[11px] font-semibold text-on-surface-subtle whitespace-nowrap">
                  Especialista
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-on-surface-muted hidden sm:block" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-surface border border-border rounded shadow-md z-30 py-1.5 flex flex-col">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-on-surface-subtle border-b border-border mb-1">
                  Visualizações de Portal
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('mobile-capture');
                  }}
                  className="px-3 py-2 text-left text-[13px] text-on-surface hover:bg-surface-subtle flex items-center gap-2.5"
                >
                  <Smartphone className="w-4 h-4 text-accent" />
                  Captura Mobile (Celular)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('client-status');
                  }}
                  className="px-3 py-2 text-left text-[13px] text-on-surface hover:bg-surface-subtle flex items-center gap-2.5"
                >
                  <UserCheck className="w-4 h-4 text-success" />
                  Status do Cliente (Portal)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenExtension();
                  }}
                  className="px-3 py-2 text-left text-[13px] text-on-surface hover:bg-surface-subtle flex items-center gap-2.5"
                >
                  <Puzzle className="w-4 h-4 text-primary" />
                  Popup Extensão SISMIGRA
                </button>
                <div className="my-1 border-t border-border" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="px-3 py-2 text-left text-[13px] text-danger hover:bg-danger-container flex items-center gap-2.5"
                >
                  <LogOut className="w-4 h-4" />
                  Sair da conta
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 flex flex-col gap-6 max-w-[1200px] w-full">
        {/* 4 KPI Cards */}
        <section
          aria-label="Indicadores do mês"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
        >
          <article className="bg-surface border border-border rounded p-5 flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-[12px] font-medium text-on-surface-muted">
                Processos Ativos
              </h2>
              <FolderOpen className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
            </header>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-[40px] tracking-[-0.5px] font-bold text-primary tabular-nums">
                {kpis.activeCount}
              </span>
              <span className="text-[13px] text-on-surface-subtle">em andamento</span>
            </div>
          </article>

          <article className="bg-surface border border-border rounded p-5 flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-[12px] font-medium text-on-surface-muted">
                Aguardando Vaga DELEMIG
              </h2>
              <Radar className="w-5 h-5 text-warning shrink-0" aria-hidden="true" />
            </header>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-[40px] tracking-[-0.5px] font-bold text-primary tabular-nums">
                {kpis.waitingRadarCount}
              </span>
              <span className="text-[13px] text-on-surface-subtle">no radar PF</span>
            </div>
          </article>

          <article className="bg-surface border border-border rounded p-5 flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-[12px] font-medium text-on-surface-muted">
                Agendados esta Semana
              </h2>
              <CalendarCheck className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
            </header>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-[40px] tracking-[-0.5px] font-bold text-primary tabular-nums">
                {kpis.scheduledCount}
              </span>
              <span className="text-[13px] text-on-surface-subtle">DELEMIG Lapa</span>
            </div>
          </article>

          <article className="bg-surface border border-border rounded p-5 flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-[12px] font-medium text-on-surface-muted">
                Concluídos no Mês
              </h2>
              <CheckCircle2
                className="w-5 h-5 text-on-surface-subtle shrink-0"
                aria-hidden="true"
              />
            </header>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-[40px] tracking-[-0.5px] font-bold text-primary tabular-nums">
                {kpis.completedCount}
              </span>
              <span className="text-[13px] text-on-surface-subtle">protocolados</span>
            </div>
          </article>
        </section>

        {/* Filter Tabs + Table Section */}
        <section className="flex flex-col gap-4">
          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filtrar por serviço"
            className="flex items-center gap-2 border-b border-border pb-px overflow-x-auto"
          >
            {tabs.map((tab) => {
              const selected = activeFilter === tab;
              return (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => handleFilterChange(tab)}
                  className={`px-4 py-2.5 border-b-2 transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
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

          {/* Processes Table */}
          {paginatedRows.length > 0 ? (
            <div className="bg-surface border border-border rounded overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-subtle border-b border-border">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-on-surface-muted">
                        <span className="text-[12px] font-medium">Cliente</span>
                      </th>
                      <th scope="col" className="px-4 py-3 text-on-surface-muted">
                        <span className="text-[12px] font-medium">Serviço</span>
                      </th>
                      <th scope="col" className="px-4 py-3 text-on-surface-muted">
                        <span className="text-[12px] font-medium">Nº CI / Protocolo</span>
                      </th>
                      <th scope="col" className="px-4 py-3 text-on-surface-muted">
                        <span className="text-[12px] font-medium">Status</span>
                      </th>
                      <th scope="col" className="px-4 py-3 text-on-surface-muted">
                        <span className="text-[12px] font-medium">Próxima Ação</span>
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
                    {paginatedRows.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-background transition-colors duration-100"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectProcess(p.id)}
                              className="text-[14px] font-medium text-on-surface hover:text-accent text-left"
                            >
                              {p.nome === 'Ronald Rosendo'
                                ? 'Ronald Choque Albarado'
                                : `${p.nome} ${p.sobrenome}`}
                            </button>
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container">
                              <span className="text-[11px] font-semibold">
                                {p.nacionalidade}
                              </span>
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-[14px] text-on-surface-muted whitespace-nowrap">
                            {p.servico}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-mono text-[12px] font-medium text-on-surface-muted tabular-nums">
                            {p.status === 'Agendado' && p.id === 'proc-3'
                              ? p.protocoloSismigra
                              : p.numeroCI}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">{renderStatusBadge(p.status)}</td>
                        <td className="px-4 py-3.5">{renderNextAction(p)}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectProcess(p.id)}
                              className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle transition-colors duration-100 whitespace-nowrap cursor-pointer"
                            >
                              <span className="text-[11px] font-semibold">Ver detalhe</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenWhatsapp(p)}
                              className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle transition-colors duration-100 whitespace-nowrap cursor-pointer"
                            >
                              <span className="text-[11px] font-semibold">WhatsApp</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDownloadPdf(p)}
                              className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle transition-colors duration-100 whitespace-nowrap cursor-pointer"
                            >
                              <span className="text-[11px] font-semibold">Baixar PDF</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 py-3 border-t border-border bg-surface flex flex-wrap items-center justify-between gap-4">
                <span className="text-[13px] text-on-surface-muted tabular-nums">
                  Mostrando {paginatedRows.length} de {filteredProcesses.length} processos
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className={`px-3 py-1.5 rounded border border-border text-[12px] font-medium ${
                      safePage <= 1
                        ? 'bg-surface-subtle text-on-surface-subtle cursor-not-allowed'
                        : 'bg-surface text-on-surface hover:bg-surface-subtle cursor-pointer'
                    }`}
                  >
                    Anterior
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1.5 rounded border text-[12px] font-medium tabular-nums cursor-pointer ${
                        safePage === pageNum
                          ? 'border-accent bg-accent text-on-accent'
                          : 'border-border bg-surface text-on-surface hover:bg-surface-subtle'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className={`px-3 py-1.5 rounded border border-border text-[12px] font-medium ${
                      safePage >= totalPages
                        ? 'bg-surface-subtle text-on-surface-subtle cursor-not-allowed'
                        : 'bg-surface text-on-surface hover:bg-surface-subtle cursor-pointer'
                    }`}
                  >
                    Próximo
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-border rounded p-10 flex flex-col items-center justify-center text-center gap-3">
              <svg width="48" height="48" viewBox="0 0 44 44" fill="none" aria-hidden="true">
                <rect
                  x="4"
                  y="8"
                  width="36"
                  height="28"
                  rx="4"
                  fill="#EBF1FF"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />
                <path
                  d="M12 18H32M12 24H24"
                  stroke="#1E3A5F"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle
                  cx="33"
                  cy="31"
                  r="7"
                  fill="#FFFFFF"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                />
                <path
                  d="M33 28V34M30 31H36"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <h2 className="text-[16px] font-semibold text-primary">
                Nenhum processo encontrado para este filtro
              </h2>
              <p className="text-[13px] text-on-surface-muted max-w-md">
                Limpe a busca atual ou inicie um novo atendimento por QR Code ou upload de documento.
              </p>
              <div className="flex items-center gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('Todos');
                  }}
                  className="px-4 py-2 rounded border border-border bg-surface text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
                >
                  Limpar filtros
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('new-process')}
                  className="px-4 py-2 rounded bg-accent text-on-accent text-[13px] font-medium hover:bg-primary"
                >
                  Iniciar Novo Processo
                </button>
              </div>
            </div>
          )}

          {/* Subtle Empty-State Illustration Hint Below the Table (matches Lote 1) */}
          <div className="border border-dashed border-border rounded bg-surface/60 px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <svg
                width="44"
                height="44"
                viewBox="0 0 44 44"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect
                  x="4"
                  y="8"
                  width="36"
                  height="28"
                  rx="4"
                  fill="#EBF1FF"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />
                <path
                  d="M12 18H32M12 24H24"
                  stroke="#1E3A5F"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle
                  cx="33"
                  cy="31"
                  r="7"
                  fill="#FFFFFF"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                />
                <path
                  d="M33 28V34M30 31H36"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex flex-col">
                <span className="text-[14px] font-medium text-on-surface">
                  Fila limpa para novos atendimentos
                </span>
                <span className="text-[13px] text-on-surface-muted">
                  Ao iniciar um novo processo por QR Code ou upload, a IA extrai automaticamente os campos da CI boliviana.
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
