import React, { useState } from 'react';
import { ArrowUpRight, FolderOpen, Plus, Search, Trash2 } from 'lucide-react';
import {
  AnalysisStatus,
  AppLanguage,
  DocumentCategory,
  DocumentRecord,
} from '../types/document';
import {
  countTotalFindings,
  filterDocuments,
  formatFileSize,
} from '../utils/documentLogic';
import {
  formatLocalizedDate,
  getCategoryLabel,
  getTranslations,
} from '../i18n/translations';

interface MyDocumentsViewProps {
  language: AppLanguage;
  documents: DocumentRecord[];
  onOpenDocument: (docId: string) => void;
  onDeleteDocument: (docId: string) => void;
  onStartNewAnalysis: () => void;
}

export function MyDocumentsView({
  language,
  documents,
  onOpenDocument,
  onDeleteDocument,
  onStartNewAnalysis,
}: MyDocumentsViewProps) {
  const t = getTranslations(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory | 'all'>('all');

  const filtered = filterDocuments(documents, searchQuery, categoryFilter);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
            {t.myDocuments.pageTitle}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-400">
            {t.myDocuments.pageSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewAnalysis}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{t.myDocuments.uploadBtn}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      {documents.length > 0 && (
        <div className="rounded-xl bg-[#111827] border border-white/[0.08] p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="doc-search" className="sr-only">
              {t.myDocuments.searchAria}
            </label>
            <input
              id="doc-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.myDocuments.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#0D1322] border border-white/[0.09] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="category-filter" className="sr-only">
              {t.myDocuments.filterAria}
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as DocumentCategory | 'all')
              }
              className="px-3.5 py-2 rounded-lg bg-[#0D1322] border border-white/[0.09] text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="all">{t.myDocuments.allCategories}</option>
              {Object.values(DocumentCategory).map((category) => (
                <option key={category} value={category}>
                  {getCategoryLabel(category, language)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Document List / Empty State */}
      {documents.length === 0 ? (
        <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-10 sm:p-14 text-center">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center mx-auto mb-4">
            <FolderOpen className="w-6 h-6 text-sky-400" />
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-100">
            {t.myDocuments.emptyTitle}
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-md mx-auto">
            {t.myDocuments.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{t.myDocuments.emptyActionBtn}</span>
          </button>
        </section>
      ) : filtered.length === 0 ? (
        <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            {t.myDocuments.noMatchesText}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
            }}
            className="mt-3 px-4 py-1.5 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-400/25"
          >
            {t.myDocuments.clearFiltersBtn}
          </button>
        </section>
      ) : (
        <section className="rounded-xl bg-[#111827] border border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] text-xs font-medium text-slate-400 bg-[#0E1422]">
                  <th className="py-3.5 px-5">{t.myDocuments.colFilename}</th>
                  <th className="py-3.5 px-4">{t.myDocuments.colDocType}</th>
                  <th className="py-3.5 px-4">{t.myDocuments.colStatus}</th>
                  <th className="py-3.5 px-4">{t.myDocuments.colDateAnalyzed}</th>
                  <th className="py-3.5 px-4 text-right">{t.myDocuments.colFindings}</th>
                  <th className="py-3.5 px-5 text-right">{t.myDocuments.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filtered.map((doc) => {
                  const findingsCount = countTotalFindings(doc.analysis);
                  const docType =
                    doc.localizedAnalyses?.[language]?.documentType ||
                    doc.detectedDocumentType ||
                    getCategoryLabel(doc.category, language);
                  return (
                    <tr
                      key={doc.id}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3.5 px-5 min-w-[200px]">
                        <button
                          type="button"
                          onClick={() => onOpenDocument(doc.id)}
                          className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                        >
                          <p className="font-medium text-slate-100 group-hover:text-sky-300 transition-colors">
                            {doc.name}
                          </p>
                          <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                            {doc.fileType} · {formatFileSize(doc.fileSizeBytes)}
                          </p>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                        {docType}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            doc.status === AnalysisStatus.Analyzed
                              ? 'text-emerald-300'
                              : 'text-sky-300'
                          }`}
                        >
                          {t.myDocuments.statusLabels[doc.status]}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-xs tabular-nums whitespace-nowrap">
                        {formatLocalizedDate(doc.analyzedAt || doc.uploadedAt, language)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-slate-200 whitespace-nowrap">
                        {findingsCount}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDocument(doc.id)}
                            aria-label={`${t.myDocuments.openAnalysisBtn} ${doc.name}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-100 bg-white/[0.05] hover:bg-indigo-500/20 border border-white/[0.09] hover:border-indigo-400/40 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                          >
                            <span>{t.myDocuments.openAnalysisBtn}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteDocument(doc.id)}
                            aria-label={`${t.myDocuments.deleteBtn} ${doc.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="sr-only sm:not-sr-only">
                              {t.myDocuments.deleteBtn}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
