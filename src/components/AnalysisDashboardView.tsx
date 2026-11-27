import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Eye,
  FileCheck2,
  FileWarning,
  HelpCircle,
  Info,
  Loader2,
  Lock,
  Quote,
  RotateCcw,
  Scale,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  ClauseFinding,
  DocumentRecord,
  SeverityLevel,
} from '../types/document';
import {
  countTotalFindings,
  formatFileSize,
  getAllFindings,
} from '../utils/documentLogic';
import {
  formatLocalizedDate,
  getCategoryLabel,
  getSeverityLabel,
  getTranslations,
} from '../i18n/translations';
import { computeSigningReadiness } from '../utils/signingReadiness';
import { AskFinePrintPanel } from './AskFinePrintPanel';
import { SigningReadinessSection } from './SigningReadinessSection';
import { SummaryVoiceControl } from './SummaryVoiceControl';

interface AnalysisDashboardViewProps {
  language: AppLanguage;
  document: DocumentRecord;
  isTranslating?: boolean;
  translationError?: string | null;
  justCompleted?: boolean;
  onDismissCompleted?: () => void;
  onBackToDocuments: () => void;
  onAnalyzeAnother: () => void;
  onAskQuestion: (documentId: string, question: string) => Promise<void>;
}

function SeverityIndicator({
  severity,
  language,
}: {
  severity: SeverityLevel;
  language: AppLanguage;
}) {
  const label = getSeverityLabel(severity, language);
  if (severity === SeverityLevel.HighAttention) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-rose-500/10 border border-rose-400/25 text-xs font-medium text-rose-200 whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (severity === SeverityLevel.ReviewCarefully) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-400/25 text-xs font-medium text-amber-200 whitespace-nowrap shrink-0">
        <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-sky-500/10 border border-sky-400/25 text-xs font-medium text-sky-200 whitespace-nowrap shrink-0">
      <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

function formatLocationLabel(item: ClauseFinding, language: AppLanguage): string {
  const t = getTranslations(language);
  const parts: string[] = [];
  if (item.sourceLabel) parts.push(item.sourceLabel);
  if (item.page !== null && item.page > 0) parts.push(t.common.pageLabel(item.page));
  return parts.join(' · ');
}

function ClauseList({
  findings,
  emptyMessage,
  language,
}: {
  findings: ClauseFinding[];
  emptyMessage: string;
  language: AppLanguage;
}) {
  const t = getTranslations(language);
  if (findings.length === 0) {
    return (
      <p className="text-sm text-slate-400 leading-relaxed py-1">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="divide-y divide-white/[0.07]">
      {findings.map((item) => {
        const location = formatLocationLabel(item, language);
        const displayTitle = item.translatedTitle || item.title;
        const displayExplanation = item.translatedExplanation || item.explanation;
        const displayExcerpt = item.originalExcerpt || item.excerpt;

        return (
          <article
            key={item.id}
            className="py-5 first:pt-2 last:pb-1 space-y-3.5"
          >
            {/* Clause Header: Title + Priority + Page */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
              <h3 className="text-base font-semibold text-slate-50 leading-snug">
                {displayTitle}
              </h3>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <SeverityIndicator severity={item.severity} language={language} />
                {location && (
                  <span className="text-xs font-mono tabular-nums text-slate-400 whitespace-nowrap">
                    {location}
                  </span>
                )}
              </div>
            </div>

            {/* FinePrint Interpretation */}
            {displayExplanation && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-indigo-300">
                  {t.analysisDashboard.finePrintInterpretationLabel}
                </p>
                <p className="text-sm text-slate-200 leading-[1.65] max-w-[70ch]">
                  {displayExplanation}
                </p>
              </div>
            )}

            {/* Original Document Excerpt (preserved verbatim) */}
            {displayExcerpt && (
              <div className="bg-white/[0.025] backdrop-blur-xs border border-white/[0.1] rounded-lg p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <Quote className="w-3 h-3 text-slate-500 shrink-0" aria-hidden="true" />
                  <span>{t.analysisDashboard.supportingExcerptLabel}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                  &ldquo;{displayExcerpt}&rdquo;
                </p>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function AnalysisDashboardView({
  language,
  document,
  isTranslating = false,
  translationError = null,
  justCompleted = false,
  onDismissCompleted,
  onBackToDocuments,
  onAnalyzeAnother,
  onAskQuestion,
}: AnalysisDashboardViewProps) {
  const t = getTranslations(language);
  const analysis = document.analysis;
  const totalFindings = countTotalFindings(analysis);
  const signingReadiness = computeSigningReadiness(analysis, language);

  const allFindings = getAllFindings(analysis);
  const highAttentionCount = allFindings.filter(
    (f) => f.severity === SeverityLevel.HighAttention
  ).length;
  const reviewCarefullyCount = allFindings.filter(
    (f) => f.severity === SeverityLevel.ReviewCarefully
  ).length;
  const questionsCount = analysis?.questionsToConsider.length ?? 0;

  // Group flagged concerns by severity across risks + High Attention / Review Carefully findings
  const groupedConcerns = {
    [SeverityLevel.HighAttention]: allFindings.filter(
      (item, idx, arr) =>
        item.severity === SeverityLevel.HighAttention &&
        arr.findIndex(
          (x) =>
            (x.originalTitle || x.title) === (item.originalTitle || item.title) &&
            (x.originalExcerpt || x.excerpt) === (item.originalExcerpt || item.excerpt)
        ) === idx
    ),
    [SeverityLevel.ReviewCarefully]: allFindings.filter(
      (item, idx, arr) =>
        item.severity === SeverityLevel.ReviewCarefully &&
        arr.findIndex(
          (x) =>
            (x.originalTitle || x.title) === (item.originalTitle || item.title) &&
            (x.originalExcerpt || x.excerpt) === (item.originalExcerpt || item.excerpt)
        ) === idx
    ),
    [SeverityLevel.Informational]: (analysis?.risks ?? []).filter(
      (item) => item.severity === SeverityLevel.Informational
    ),
  };

  const hasAnyGroupedConcerns =
    groupedConcerns[SeverityLevel.HighAttention].length > 0 ||
    groupedConcerns[SeverityLevel.ReviewCarefully].length > 0 ||
    groupedConcerns[SeverityLevel.Informational].length > 0;

  const sectionAnchors = analysis
    ? [
        { id: 'section-overview', label: t.analysisDashboard.documentOverviewTitle },
        {
          id: 'section-important',
          label: t.analysisDashboard.importantClausesTitle,
          count: analysis.importantClauses.length,
        },
        {
          id: 'section-fees',
          label: t.analysisDashboard.feesTitle,
          count: analysis.fees.length,
        },
        {
          id: 'section-cancellation',
          label: t.analysisDashboard.cancellationTitle,
          count: analysis.cancellation.length,
        },
        {
          id: 'section-renewals',
          label: t.analysisDashboard.renewalsTitle,
          count: analysis.renewals.length,
        },
        {
          id: 'section-privacy',
          label: t.analysisDashboard.privacyTitle,
          count: analysis.privacy.length,
        },
        {
          id: 'section-concerns',
          label: t.analysisDashboard.concernsTitle,
        },
        {
          id: 'section-obligations',
          label: t.analysisDashboard.obligationsTitle,
          count: analysis.obligations.length,
        },
      ]
    : [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Action & Document Context Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div className="min-w-0 space-y-2">
          <button
            type="button"
            onClick={onBackToDocuments}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-100 transition-colors rounded py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>
              {document.isSample
                ? t.analysisDashboard.backToOverview
                : t.analysisDashboard.backToDocuments}
            </span>
          </button>

          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 break-words leading-tight">
            {document.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
            <span className="text-slate-200 font-medium">
              {analysis?.documentType || getCategoryLabel(document.category, language)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {document.fileType} · {formatFileSize(document.fileSizeBytes)}
              {document.pageCount ? ` · ${t.common.pagesLabel(document.pageCount)}` : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {t.analysisDashboard.analyzedOn(
                formatLocalizedDate(document.analyzedAt || document.uploadedAt, language)
              )}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                document.isSample
                  ? 'text-sky-300 font-medium'
                  : 'text-emerald-300 font-medium'
              }
            >
              {document.isSample
                ? t.analysisDashboard.sampleDemonstrationBadge
                : t.analysisDashboard.geminiCompleteBadge}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onAnalyzeAnother}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-100 bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.11] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <span>{t.analysisDashboard.analyzeAnotherBtn}</span>
        </button>
      </div>

      {/* Post-Upload / Analysis Success Feedback Banner */}
      {justCompleted && !document.isSample && (
        <div
          role="status"
          data-testid="analysis-complete-banner"
          className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3 text-sm text-emerald-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>{t.analysisDashboard.justAnalyzedBanner}</span>
          </div>
          {onDismissCompleted && (
            <button
              type="button"
              onClick={onDismissCompleted}
              aria-label={t.analysisDashboard.dismissNotification}
              className="p-1.5 rounded-md text-emerald-300 hover:text-emerald-100 hover:bg-emerald-500/15 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Distinction Banner for Sample vs Real Analysis */}
      {document.isSample && (
        <div
          data-testid="sample-banner"
          className="rounded-xl bg-sky-500/10 border border-sky-400/25 p-4 flex items-start gap-3"
        >
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-200 leading-relaxed">
            <span className="font-semibold text-sky-200">
              {t.analysisDashboard.sampleBannerTitle}{' '}
            </span>
            {t.analysisDashboard.sampleBannerBody}
          </div>
        </div>
      )}

      {isTranslating && (
        <div
          data-testid="translating-report-banner"
          aria-live="polite"
          className="rounded-xl bg-indigo-500/10 border border-indigo-400/25 p-4 flex items-center gap-3"
        >
          <Loader2 className="w-4 h-4 text-sky-400 animate-spin shrink-0" />
          <p className="text-sm text-slate-200">
            {t.analysisDashboard.translatingReport}
          </p>
        </div>
      )}

      {!isTranslating && translationError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <p className="text-sm text-rose-200">{translationError}</p>
        </div>
      )}

      {/* Quick Report Section Navigation */}
      {analysis && (
        <nav
          aria-label={t.analysisDashboard.jumpToSectionLabel}
          className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1"
        >
          {sectionAnchors.map((anchor) => (
            <a
              key={anchor.id}
              href={`#${anchor.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-100 bg-[#111827] hover:bg-white/[0.06] border border-white/[0.07] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <span>{anchor.label}</span>
              {typeof anchor.count === 'number' && (
                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                  {anchor.count}
                </span>
              )}
            </a>
          ))}
        </nav>
      )}

      {/* Main Split Layout: Structured Analysis Report + Sticky Ask FinePrint Panel */}
      {analysis && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns */}
          <div className="xl:col-span-8 space-y-6">
            {/* Document Overview — Visual Focal Point */}
            <section
              id="section-overview"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] p-6 sm:p-7 space-y-5 scroll-mt-20"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <FileCheck2 className="w-5 h-5 text-sky-400 shrink-0" />
                  <h2 className="font-display text-xl font-semibold text-slate-50">
                    {t.analysisDashboard.documentOverviewTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {t.analysisDashboard.findingsCount(totalFindings)}
                </span>
              </div>

              {/* Clean Tabular Report Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 border-y border-white/[0.07]">
                <div>
                  <p className="text-xs text-slate-400">
                    {t.analysisDashboard.totalFindingsMetric}
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-slate-50 tabular-nums">
                    {totalFindings}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">
                    {t.analysisDashboard.highAttentionMetric}
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-rose-300 tabular-nums">
                    {highAttentionCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">
                    {t.analysisDashboard.reviewCarefullyMetric}
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-amber-300 tabular-nums">
                    {reviewCarefullyCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">
                    {t.analysisDashboard.openQuestionsMetric}
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-sky-300 tabular-nums">
                    {questionsCount}
                  </p>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-indigo-300">
                      {t.analysisDashboard.executiveSummaryLabel}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-400">
                      {t.analysisDashboard.detectedDocTypeLabel}{' '}
                      <span className="text-slate-200 font-medium">
                        {analysis.documentType}
                      </span>
                    </span>
                  </div>
                </div>
                <p className="text-[15px] sm:text-base text-slate-200 leading-[1.7] max-w-[70ch]">
                  {analysis.summary}
                </p>
                <SummaryVoiceControl
                  summary={analysis.summary}
                  language={language}
                  disabled={isTranslating}
                />
              </div>

              {signingReadiness && (
                <SigningReadinessSection
                  readiness={signingReadiness}
                  language={language}
                />
              )}
            </section>

            {/* Important Clauses */}
            <section
              id="section-important"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 scroll-mt-20"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  <Scale className="w-4 h-4 text-indigo-400 shrink-0" />
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {t.analysisDashboard.importantClausesTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {t.analysisDashboard.itemsCount(analysis.importantClauses.length)}
                </span>
              </div>
              <ClauseList
                language={language}
                findings={analysis.importantClauses}
                emptyMessage={t.analysisDashboard.importantClausesEmpty}
              />
            </section>

            {/* Fees & Charges */}
            <section
              id="section-fees"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 scroll-mt-20"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-amber-400 shrink-0" />
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {t.analysisDashboard.feesTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {t.analysisDashboard.itemsCount(analysis.fees.length)}
                </span>
              </div>
              <ClauseList
                language={language}
                findings={analysis.fees}
                emptyMessage={t.analysisDashboard.feesEmpty}
              />
            </section>

            {/* Cancellation & Refunds */}
            <section
              id="section-cancellation"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 scroll-mt-20"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="w-4 h-4 text-sky-400 shrink-0" />
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {t.analysisDashboard.cancellationTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {t.analysisDashboard.itemsCount(analysis.cancellation.length)}
                </span>
              </div>
              <ClauseList
                language={language}
                findings={analysis.cancellation}
                emptyMessage={t.analysisDashboard.cancellationEmpty}
              />
            </section>

            {/* Renewals & Deadlines */}
            <section
              id="section-renewals"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 scroll-mt-20"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  <CalendarClock className="w-4 h-4 text-indigo-400 shrink-0" />
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {t.analysisDashboard.renewalsTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {t.analysisDashboard.itemsCount(analysis.renewals.length)}
                </span>
              </div>
              <ClauseList
                language={language}
                findings={analysis.renewals}
                emptyMessage={t.analysisDashboard.renewalsEmpty}
              />
            </section>

            {/* Privacy & Data */}
            <section
              id="section-privacy"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 scroll-mt-20"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-sky-400 shrink-0" />
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {t.analysisDashboard.privacyTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {t.analysisDashboard.itemsCount(analysis.privacy.length)}
                </span>
              </div>
              <ClauseList
                language={language}
                findings={analysis.privacy}
                emptyMessage={t.analysisDashboard.privacyEmpty}
              />
            </section>

            {/* Potential Concerns (Grouped by Severity) */}
            <section
              id="section-concerns"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 space-y-5 scroll-mt-20"
            >
              <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.07]">
                <FileWarning className="w-4 h-4 text-rose-400 shrink-0" />
                <h2 className="font-display text-lg font-semibold text-slate-50">
                  {t.analysisDashboard.concernsTitle}
                </h2>
              </div>

              {!hasAnyGroupedConcerns ? (
                <p className="text-sm text-slate-400">
                  {t.analysisDashboard.concernsEmpty}
                </p>
              ) : (
                <div className="space-y-6">
                  {(
                    [
                      SeverityLevel.HighAttention,
                      SeverityLevel.ReviewCarefully,
                      SeverityLevel.Informational,
                    ] as const
                  ).map((level) => {
                    const group = groupedConcerns[level];
                    if (group.length === 0) return null;
                    return (
                      <div key={level} className="space-y-3">
                        <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                          <SeverityIndicator severity={level} language={language} />
                          <span className="text-xs font-mono tabular-nums text-slate-400">
                            {t.analysisDashboard.itemsCount(group.length)}
                          </span>
                        </div>
                        <ClauseList
                          language={language}
                          findings={group}
                          emptyMessage=""
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* User Obligations */}
            <section
              id="section-obligations"
              className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 scroll-mt-20"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck className="w-4 h-4 text-indigo-400 shrink-0" />
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {t.analysisDashboard.obligationsTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {t.analysisDashboard.itemsCount(analysis.obligations.length)}
                </span>
              </div>
              <ClauseList
                language={language}
                findings={analysis.obligations}
                emptyMessage={t.analysisDashboard.obligationsEmpty}
              />
            </section>

            {/* Questions to Consider */}
            {analysis.questionsToConsider.length > 0 && (
              <section className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.07]">
                  <HelpCircle className="w-4 h-4 text-sky-400 shrink-0" />
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {t.analysisDashboard.questionsTitle}
                  </h2>
                </div>
                <ul className="space-y-3 text-sm text-slate-200 list-disc pl-5">
                  {analysis.questionsToConsider.map((question, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {question}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right 4 Columns: Sticky Ask FinePrint Panel + Informational Notice */}
          <div className="xl:col-span-4 space-y-5 xl:sticky xl:top-22">
            <AskFinePrintPanel
              language={language}
              document={document}
              onAskQuestion={onAskQuestion}
            />

            <div className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{t.analysisDashboard.disclaimerTitle}</span>
              </div>
              <div className="space-y-2 text-xs text-slate-400 leading-relaxed">
                <p>
                  <span className="text-rose-300 font-medium">
                    {getSeverityLabel(SeverityLevel.HighAttention, language)}:
                  </span>{' '}
                  {t.analysisDashboard.highAttentionDesc}
                </p>
                <p>
                  <span className="text-amber-300 font-medium">
                    {getSeverityLabel(SeverityLevel.ReviewCarefully, language)}:
                  </span>{' '}
                  {t.analysisDashboard.reviewCarefullyDesc}
                </p>
                <p>
                  <span className="text-sky-300 font-medium">
                    {getSeverityLabel(SeverityLevel.Informational, language)}:
                  </span>{' '}
                  {t.analysisDashboard.informationalDesc}
                </p>
              </div>
              <p className="pt-2.5 border-t border-white/[0.06] text-xs leading-relaxed text-slate-500">
                {t.analysisDashboard.disclaimerBody}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
