import React, { useState } from 'react';
import { ArrowRight, FileText, Plus, ShieldCheck } from 'lucide-react';
import { AppLanguage, DashboardStats, DocumentRecord } from '../types/document';
import {
  getLocalizedSampleTemplate,
  SAMPLE_DOCUMENTS,
  SampleDocumentTemplate,
} from '../data/sampleDocuments';
import {
  formatLocalizedDate,
  getCategoryLabel,
  getTranslations,
} from '../i18n/translations';

interface OverviewViewProps {
  language: AppLanguage;
  stats: DashboardStats;
  recentDocuments: DocumentRecord[];
  onStartNewAnalysis: () => void;
  onOpenSample: (template: SampleDocumentTemplate) => void;
  onOpenDocument: (docId: string) => void;
  onNavigateToDocuments: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_document_illustration_1795268514786.jpg';

export function OverviewView({
  language,
  stats,
  recentDocuments,
  onStartNewAnalysis,
  onOpenSample,
  onOpenDocument,
  onNavigateToDocuments,
}: OverviewViewProps) {
  const [imageError, setImageError] = useState(false);
  const t = getTranslations(language);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Section */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
            {t.overview.welcomeHeading}
          </h1>
          <p className="mt-1.5 text-base text-slate-400">
            {t.overview.welcomeSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewAnalysis}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{t.common.newAnalysis}</span>
        </button>
      </section>

      {/* Hero Section */}
      <section className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-50 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {t.overview.heroHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 max-w-xl">
              {t.overview.heroDescription}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartNewAnalysis}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <span>{t.overview.uploadDocumentBtn}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onOpenSample(SAMPLE_DOCUMENTS[0])}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <span>{t.overview.trySampleLeaseBtn}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[320px] bg-[#0C1220] border-t lg:border-t-0 lg:border-l border-white/[0.07]">
            {!imageError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Layered translucent agreement pages highlighted for clause review"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#101729] to-[#0B0F1A] text-center">
                <div className="w-14 h-14 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center mb-3">
                  <ShieldCheck className="w-7 h-7 text-sky-400" />
                </div>
                <p className="text-sm font-medium text-slate-200">
                  {t.overview.heroFallbackTitle}
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  {t.overview.heroFallbackDesc}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Statistics — strictly derived from actual stored data (initially 0) */}
      <section aria-label="Quick statistics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-5 sm:p-6">
          <p className="text-sm text-slate-400">{t.overview.statDocumentsAnalyzed}</p>
          <p
            data-testid="stat-documents-analyzed"
            className="mt-2 font-display text-3xl font-semibold text-slate-50 tabular-nums"
          >
            {stats.documentsAnalyzed}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {t.overview.statDocumentsAnalyzedDesc}
          </p>
        </div>

        <div className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-5 sm:p-6">
          <p className="text-sm text-slate-400">{t.overview.statConcernsIdentified}</p>
          <p
            data-testid="stat-concerns-identified"
            className="mt-2 font-display text-3xl font-semibold text-slate-50 tabular-nums"
          >
            {stats.concernsIdentified}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {t.overview.statConcernsIdentifiedDesc}
          </p>
        </div>

        <div className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-5 sm:p-6">
          <p className="text-sm text-slate-400">{t.overview.statDocumentsReviewed}</p>
          <p
            data-testid="stat-documents-reviewed"
            className="mt-2 font-display text-3xl font-semibold text-slate-50 tabular-nums"
          >
            {stats.documentsReviewed}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {t.overview.statDocumentsReviewedDesc}
          </p>
        </div>
      </section>

      {/* Bottom Workspace Strip: Sample Explorers & Recent Documents */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-50">
                {t.overview.sampleSectionTitle}
              </h3>
              <p className="text-sm text-slate-400 mt-0.5">
                {t.overview.sampleSectionSubtitle}
              </p>
            </div>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {SAMPLE_DOCUMENTS.map((rawSample) => {
              const sample = getLocalizedSampleTemplate(rawSample, language);
              return (
                <div
                  key={sample.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{getCategoryLabel(sample.category, language)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.overview.samplePreviewBadge}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-100 mt-0.5 truncate">
                      {sample.name}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {sample.shortDescription}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenSample(rawSample)}
                    aria-label={`${t.overview.inspectSampleBtn} ${getCategoryLabel(sample.category, language)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-400/20 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 self-start sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <span>{t.overview.inspectSampleBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-50">
              {t.overview.recentDocumentsTitle}
            </h3>
            {recentDocuments.length > 0 && (
              <button
                type="button"
                onClick={onNavigateToDocuments}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors whitespace-nowrap"
              >
                {t.common.viewAll}
              </button>
            )}
          </div>

          {recentDocuments.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 border border-dashed border-white/[0.08] rounded-lg">
              <FileText className="w-8 h-8 text-slate-500 mb-3" />
              <p className="text-sm font-medium text-slate-200">
                {t.overview.noDocumentsTitle}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-[240px]">
                {t.overview.noDocumentsDesc}
              </p>
              <button
                type="button"
                onClick={onStartNewAnalysis}
                className="mt-4 px-4 py-2 rounded-lg text-xs font-medium text-white bg-indigo-500 hover:bg-indigo-400 transition-colors whitespace-nowrap"
              >
                {t.overview.uploadFirstDocBtn}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {recentDocuments.slice(0, 4).map((doc) => (
                <div
                  key={doc.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {doc.name}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {getCategoryLabel(doc.category, language)} ·{' '}
                      {formatLocalizedDate(doc.uploadedAt, language)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDocument(doc.id)}
                    aria-label={`${t.common.open} ${doc.name}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.common.open}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
