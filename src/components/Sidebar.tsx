import React from 'react';
import {
  Clock,
  FileSearch,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AppLanguage, NavSection } from '../types/document';
import { getTranslations } from '../i18n/translations';

interface SidebarProps {
  language: AppLanguage;
  activeSection: NavSection;
  collapsed: boolean;
  mobileOpen: boolean;
  documentCount: number;
  onNavigate: (section: NavSection) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function Sidebar({
  language,
  activeSection,
  collapsed,
  mobileOpen,
  documentCount,
  onNavigate,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  const t = getTranslations(language);

  const primaryNavItems: NavItem[] = [
    { id: NavSection.Overview, label: t.nav.overview, icon: LayoutDashboard },
    { id: NavSection.Analyze, label: t.nav.analyze, icon: FileSearch },
    { id: NavSection.Documents, label: t.nav.documents, icon: FolderOpen },
    { id: NavSection.History, label: t.nav.history, icon: Clock },
  ];

  const secondaryNavItems: NavItem[] = [
    { id: NavSection.HowItWorks, label: t.nav.howItWorks, icon: HelpCircle },
    { id: NavSection.Settings, label: t.nav.settings, icon: Settings },
  ];

  const effectiveActive =
    activeSection === NavSection.AnalysisDetail ? NavSection.Documents : activeSection;

  const renderNavButton = (item: NavItem, isCollapsed: boolean) => {
    const Icon = item.icon;
    const isActive = effectiveActive === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onNavigate(item.id);
          onCloseMobile();
        }}
        title={isCollapsed ? item.label : undefined}
        aria-current={isActive ? 'page' : undefined}
        className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
          isActive
            ? 'bg-white/[0.07] text-slate-50 ring-1 ring-white/[0.1]'
            : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
        } ${isCollapsed ? 'justify-center px-2' : ''}`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
            isActive
              ? 'text-sky-400'
              : 'text-slate-400 group-hover:text-slate-200'
          }`}
        />
        {!isCollapsed && (
          <span className="truncate whitespace-nowrap flex-1 text-left">
            {item.label}
          </span>
        )}
        {!isCollapsed && item.id === NavSection.Documents && documentCount > 0 && (
          <span
            className={`text-xs font-mono tabular-nums transition-colors ${
              isActive ? 'text-slate-200' : 'text-slate-500 group-hover:text-slate-300'
            }`}
          >
            {documentCount}
          </span>
        )}
      </button>
    );
  };

  const renderNavList = (isCollapsed: boolean) => (
    <nav aria-label="Primary navigation" className="flex-1 px-3 py-5 flex flex-col">
      <div className="space-y-1">
        {primaryNavItems.map((item) => renderNavButton(item, isCollapsed))}
      </div>

      <div
        className="my-4 border-t border-white/[0.06]"
        role="separator"
        aria-hidden="true"
      />

      <div className="space-y-1">
        {secondaryNavItems.map((item) => renderNavButton(item, isCollapsed))}
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#0D1321] border-r border-white/[0.07] transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[72px]' : 'w-[256px]'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-white/[0.07] px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate(NavSection.Overview)}
            aria-label={t.nav.homeAria}
            className="flex items-center gap-2.5 text-left rounded-md py-1 transition-opacity hover:opacity-90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center shrink-0 ring-1 ring-white/15">
              <ShieldCheck className="w-4 h-4 text-white" />
            </span>
            {!collapsed && (
              <span className="font-display text-base font-semibold tracking-tight text-slate-50 whitespace-nowrap">
                {t.common.appName}
              </span>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={t.nav.collapseSidebar}
              title={t.nav.collapseSidebar}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {renderNavList(collapsed)}

        <div className="p-3.5 border-t border-white/[0.07]">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={t.nav.expandSidebar}
              title={t.nav.expandSidebar}
              className="w-full flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          ) : (
            <p className="px-2 py-1 text-xs leading-relaxed text-slate-500">
              {t.common.informationalDisclaimer}
            </p>
          )}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            aria-label={t.nav.closeMenu}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#0D1321] border-r border-white/[0.08] flex flex-col h-full">
            <div className="h-16 flex items-center justify-between px-4 border-b border-white/[0.07]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center shrink-0 ring-1 ring-white/15">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </span>
                <span className="font-display text-base font-semibold tracking-tight text-slate-50">
                  {t.common.appName}
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={t.nav.closeMenu}
                className="p-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderNavList(false)}
            <div className="p-4 border-t border-white/[0.07]">
              <p className="text-xs leading-relaxed text-slate-500">
                {t.common.informationalDisclaimer}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
