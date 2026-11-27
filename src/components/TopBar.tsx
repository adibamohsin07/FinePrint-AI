import React from 'react';
import { Globe, Menu, Plus } from 'lucide-react';
import { AppLanguage, NavSection } from '../types/document';
import { getTranslations } from '../i18n/translations';

interface TopBarProps {
  language: AppLanguage;
  onLanguageChange: (language: AppLanguage) => void;
  activeSection: NavSection;
  activeDocumentName?: string;
  onOpenMobileMenu: () => void;
  onNewAnalysis: () => void;
}

export function TopBar({
  language,
  onLanguageChange,
  activeSection,
  activeDocumentName,
  onOpenMobileMenu,
  onNewAnalysis,
}: TopBarProps) {
  const t = getTranslations(language);

  const sectionLabels: Record<NavSection, string> = {
    [NavSection.Overview]: t.nav.overview,
    [NavSection.Analyze]: t.nav.analyze,
    [NavSection.Documents]: t.nav.documents,
    [NavSection.History]: t.nav.history,
    [NavSection.HowItWorks]: t.nav.howItWorks,
    [NavSection.Settings]: t.nav.settings,
    [NavSection.AnalysisDetail]: t.nav.analysisReport,
  };

  const sectionLabel = sectionLabels[activeSection] || t.nav.overview;
  const showNewAnalysisBtn =
    activeSection !== NavSection.Overview && activeSection !== NavSection.Analyze;
  const showDocInHeader =
    activeSection === NavSection.AnalysisDetail && Boolean(activeDocumentName);

  return (
    <header className="h-16 shrink-0 border-b border-white/[0.07] bg-[#0B0F1A]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.nav.openMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 hidden md:inline whitespace-nowrap shrink-0">
            {t.common.appName}
          </span>
          <span className="text-slate-700 hidden md:inline shrink-0" aria-hidden="true">
            /
          </span>
          <span
            className={`whitespace-nowrap shrink-0 ${
              showDocInHeader
                ? 'text-slate-400 hidden sm:inline'
                : 'font-medium text-slate-100 truncate'
            }`}
          >
            {sectionLabel}
          </span>

          {showDocInHeader && (
            <>
              <span className="text-slate-700 hidden sm:inline shrink-0" aria-hidden="true">
                /
              </span>
              <span
                title={activeDocumentName}
                className="font-medium text-slate-100 truncate max-w-[160px] sm:max-w-[280px] md:max-w-[420px]"
              >
                {activeDocumentName}
              </span>
            </>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Compact English / हिंदी Language Switcher */}
        <div
          role="group"
          aria-label={t.languageSwitcher.label}
          data-testid="language-switcher"
          className="inline-flex items-center rounded-lg bg-[#111827] border border-white/[0.09] p-0.5 shrink-0"
        >
          <Globe
            className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 hidden sm:block shrink-0"
            aria-hidden="true"
          />
          <button
            type="button"
            data-testid="lang-en"
            onClick={() => onLanguageChange('en')}
            aria-pressed={language === 'en'}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              language === 'en'
                ? 'bg-white/[0.1] text-slate-50 ring-1 ring-white/[0.14]'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {t.languageSwitcher.english}
          </button>
          <button
            type="button"
            data-testid="lang-hi"
            onClick={() => onLanguageChange('hi')}
            aria-pressed={language === 'hi'}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              language === 'hi'
                ? 'bg-white/[0.1] text-slate-50 ring-1 ring-white/[0.14]'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {t.languageSwitcher.hindi}
          </button>
        </div>

        {showNewAnalysisBtn && (
          <button
            type="button"
            onClick={onNewAnalysis}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t.common.newAnalysis}</span>
          </button>
        )}
      </div>
    </header>
  );
}
