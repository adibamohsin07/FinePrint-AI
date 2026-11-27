import React from 'react';
import { ArrowUpRight, Clock, Plus } from 'lucide-react';
import { AnalysisStatus, AppLanguage, HistoryEntry } from '../types/document';
import {
  formatLocalizedDate,
  getCategoryLabel,
  getTranslations,
} from '../i18n/translations';

interface HistoryViewProps {
  language: AppLanguage;
  history: HistoryEntry[];
  onOpenDocument: (documentId: string) => void;
  onStartNewAnalysis: () => void;
}

export function HistoryView({
  language,
  history,
  onOpenDocument,
  onStartNewAnalysis,
}: HistoryViewProps) {
  const t = getTranslations(language);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
          {t.history.pageTitle}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-400">
          {t.history.pageSubtitle}
        </p>
      </div>

      {history.length === 0 ? (
        <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-10 sm:p-14 text-center">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6 text-sky-400" />
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-100">
            {t.history.emptyTitle}
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-md mx-auto">
            {t.history.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.history.emptyActionBtn}</span>
          </button>
        </section>
      ) : (
        <section className="rounded-xl bg-[#111827] border border-white/[0.08] divide-y divide-white/[0.06]">
          {history.map((entry) => {
            const statusText =
              entry.status === AnalysisStatus.Analyzed
                ? t.history.statusAnalyzed
                : t.history.statusSample;

            return (
              <div
                key={entry.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>
                      {entry.localizedDocumentTypes?.[language] ||
                        entry.documentType ||
                        getCategoryLabel(entry.category, language)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatLocalizedDate(entry.timestamp, language)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-300">{statusText}</span>
                  </div>
                  <p className="text-base font-medium text-slate-100 mt-1 truncate">
                    {entry.documentName}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                    {t.history.entrySummary(entry.findingsCount, entry.concernsCount)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDocument(entry.documentId)}
                  aria-label={`${t.history.openReportBtn} ${entry.documentName}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-slate-100 bg-white/[0.05] hover:bg-indigo-500/20 border border-white/[0.09] hover:border-indigo-400/40 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 self-start sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <span>{t.history.openReportBtn}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
