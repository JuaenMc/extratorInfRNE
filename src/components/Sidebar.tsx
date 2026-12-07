import React from 'react';
import {
  BadgeCheck,
  CalendarCheck,
  FileText,
  LayoutDashboard,
  Menu,
  Plus,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenExtension: () => void;
  extensionActive: boolean;
  officeName: string;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  onOpenExtension,
  extensionActive,
  officeName,
  mobileOpen,
  onToggleMobile,
}) => {
  const navItems: {
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'client-detail', label: 'Clientes', icon: Users },
    { id: 'appointments', label: 'Agendamentos PF', icon: CalendarCheck },
    { id: 'pdf-templates', label: 'Modelos PDF', icon: FileText },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    if (mobileOpen) {
      onToggleMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
              <BadgeCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-semibold text-primary leading-tight tracking-[-0.1px] whitespace-nowrap">
                MercosulDocs
              </span>
              <span className="text-[11px] font-semibold text-on-surface-subtle tracking-[0.2px] whitespace-nowrap">
                {officeName}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={onToggleMobile}
            aria-label="Fechar menu"
            className="lg:hidden p-1.5 rounded text-on-surface-muted hover:bg-surface-subtle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleNavClick('new-process')}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-accent text-on-accent hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-100 whitespace-nowrap"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[14px] font-medium">Novo Processo</span>
        </button>

        <nav aria-label="Menu principal" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeView === item.id ||
              (item.id === 'dashboard' && activeView === 'new-process');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-left transition-colors duration-100 whitespace-nowrap ${
                  isActive
                    ? 'bg-primary-container text-primary font-medium'
                    : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="text-[14px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={onOpenExtension}
        className="pt-4 border-t border-border flex items-center gap-2.5 px-2 text-left hover:opacity-80 transition-opacity"
        title="Abrir popup da Extensão SISMIGRA"
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            extensionActive ? 'bg-success' : 'bg-border-strong'
          }`}
          aria-hidden="true"
        />
        <span className="text-[13px] text-on-surface-muted whitespace-nowrap">
          {extensionActive ? 'Extensão SISMIGRA ativa' : 'Extensão desconectada'}
        </span>
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile top toggle bar */}
      <div className="lg:hidden fixed top-3 left-3 z-30">
        <button
          type="button"
          onClick={onToggleMobile}
          aria-label="Abrir menu"
          className="p-2 rounded bg-surface border border-border text-primary shadow-sm"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-on-background/40 lg:hidden"
          onClick={onToggleMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-surface border-r border-border p-4 transform transition-transform duration-200 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop fixed left sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 bg-surface border-r border-border min-h-screen flex-col justify-between p-4 sticky top-0 h-screen">
        {sidebarContent}
      </aside>
    </>
  );
};
