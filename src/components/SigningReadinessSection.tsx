import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  CreditCard,
  Eye,
  FileSearch,
  Gauge,
  HelpCircle,
  Info,
  Lightbulb,
  Lock,
  MessageCircleQuestion,
} from 'lucide-react';
import { AppLanguage, SeverityLevel } from '../types/document';
import { getSeverityLabel, getTranslations } from '../i18n/translations';
import {
  ReadinessActionItem,
  ReadinessBand,
  SigningReadinessResult,
} from '../utils/signingReadiness';

interface SigningReadinessSectionProps {
  readiness: SigningReadinessResult;
  language: AppLanguage;
}

function getBandVisuals(band: ReadinessBand) {
  switch (band) {
    case 'high':
      return {
        stroke: '#34d399', // emerald-400
        track: 'rgba(52, 211, 153, 0.12)',
        statusText: 'text-emerald-300',
        statusSurface: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200',
        Icon: CheckCircle2,
      };
    case 'moderate':
      return {
        stroke: '#fbbf24', // amber-400
        track: 'rgba(251, 191, 36, 0.12)',
        statusText: 'text-amber-300',
        statusSurface: 'bg-amber-500/10 border-amber-400/25 text-amber-200',
        Icon: Eye,
      };
    case 'low':
      return {
        stroke: '#fb7185', // rose-400
        track: 'rgba(251, 113, 133, 0.12)',
        statusText: 'text-rose-300',
        statusSurface: 'bg-rose-500/10 border-rose-400/25 text-rose-200',
        Icon: AlertTriangle,
      };
    case 'preliminary':
    default:
      return {
        stroke: '#38bdf8', // sky-400
        track: 'rgba(56, 189, 248, 0.12)',
        statusText: 'text-sky-300',
        statusSurface: 'bg-sky-500/10 border-sky-400/25 text-sky-200',
        Icon: Info,
      };
  }
}

function getFactorTier(
  score: number,
  maxScore: number,
  labels: SigningReadinessResult['factorTierLabels']
) {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.75) {
    return {
      barClass: 'bg-emerald-400',
      textClass: 'text-emerald-300',
      label: labels.strong,
    };
  }
  if (ratio >= 0.45) {
    return {
      barClass: 'bg-amber-400',
      textClass: 'text-amber-300',
      label: labels.moderate,
    };
  }
  return {
    barClass: 'bg-rose-400',
    textClass: 'text-rose-300',
    label: labels.needsAttention,
  };
}

function getActionIcon(kind: ReadinessActionItem['kind']) {
  switch (kind) {
    case 'deadline':
      return CalendarClock;
    case 'fees':
      return CreditCard;
    case 'clarify':
      return MessageCircleQuestion;
    case 'privacy':
      return Lock;
    case 'review':
    default:
      return FileSearch;
  }
}

export function SigningReadinessSection({
  readiness,
  language,
}: SigningReadinessSectionProps) {
  const t = getTranslations(language);
  const visuals = getBandVisuals(readiness.band);
  const BandIcon = visuals.Icon;

  const [showMethodology, setShowMethodology] = useState(false);
  const [expandedIssues, setExpandedIssues] = useState<Record<string, boolean>>({});

  const toggleIssue = (issueId: string) => {
    setExpandedIssues((prev) => ({
      ...prev,
      [issueId]: !prev[issueId],
    }));
  };

  // Large focal circular progress ring
  const size = 144;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.max(0, Math.min(1, readiness.score / 100));
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <div
      data-testid="signing-readiness-card"
      className="pt-6 mt-6 border-t border-white/[0.08] space-y-6"
    >
      {/* Focal Score Hero Band */}
      <div className="flex flex-col md:flex-row md:items-center gap-6 lg:gap-8">
        {/* Large Circular Progress Indicator */}
        <div className="flex items-center gap-5 shrink-0">
          <div
            className="relative flex items-center justify-center shrink-0"
            style={{ width: size, height: size }}
            role="img"
            aria-label={`${readiness.sectionTitle}: ${readiness.score} / 100 (${readiness.bandLabel})`}
          >
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="-rotate-90"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={visuals.track}
                strokeWidth={strokeWidth}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={visuals.stroke}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                data-testid="signing-readiness-score-value"
                className="font-display text-4xl font-bold text-slate-50 tabular-nums leading-none tracking-tight"
              >
                {readiness.score}
              </span>
              <span className="text-xs font-mono text-slate-400 mt-1.5 tabular-nums">
                / 100
              </span>
            </div>
          </div>

          <div className="md:hidden space-y-2 min-w-0">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-sky-400 shrink-0" />
              <h3 className="font-display text-base font-semibold text-slate-50">
                {readiness.sectionTitle}
              </h3>
            </div>
            <div
              data-testid="signing-readiness-band-mobile"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${visuals.statusSurface}`}
            >
              <BandIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{readiness.bandLabel}</span>
            </div>
          </div>
        </div>

        {/* Score Headline, Status, Explanation & Calculation Disclosure */}
        <div className="flex-1 min-w-0 space-y-3">
          <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Gauge className="w-4 h-4 text-sky-400 shrink-0" />
              <h3 className="font-display text-lg font-semibold text-slate-50">
                {readiness.sectionTitle}
              </h3>
            </div>
            <div
              data-testid="signing-readiness-band"
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border text-xs font-medium ${visuals.statusSurface}`}
            >
              <BandIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{readiness.bandLabel}</span>
            </div>
          </div>

          <p className="text-xs text-slate-400">{readiness.scoreSubtitle}</p>

          <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed max-w-[68ch]">
            {readiness.overallExplanation}
          </p>

          {readiness.isPreliminary && readiness.preliminaryNotice && (
            <div
              data-testid="signing-readiness-preliminary"
              className="rounded-lg bg-sky-500/10 border border-sky-400/25 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-sky-200"
            >
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{readiness.preliminaryNotice}</span>
            </div>
          )}

          {/* Unobtrusive Methodology Disclosure */}
          <div className="pt-0.5">
            <button
              type="button"
              data-testid="how-score-calculated-toggle"
              aria-expanded={showMethodology}
              onClick={() => setShowMethodology((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors rounded py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{readiness.howCalculatedLabel}</span>
              {showMethodology ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              )}
            </button>

            {showMethodology && (
              <div
                data-testid="how-score-calculated-panel"
                className="mt-2.5 rounded-lg bg-white/[0.03] backdrop-blur-sm border border-white/[0.12] p-4 space-y-2.5 text-xs text-slate-300"
              >
                <p className="font-medium text-slate-200">
                  {readiness.howCalculatedSummary}
                </p>
                <ul className="space-y-1.5 list-disc pl-4 text-slate-400 leading-relaxed">
                  {readiness.howCalculatedBullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
                <p className="pt-2 border-t border-white/[0.06] text-[11px] text-slate-400">
                  {readiness.howCalculatedNote}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Factor Breakdown Grid */}
      <div className="pt-5 border-t border-white/[0.07] space-y-3.5">
        <h4 className="text-sm font-semibold text-slate-100">
          {readiness.factorsTitle}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {readiness.factors.map((factor) => {
            const pct = Math.round((factor.score / factor.maxScore) * 100);
            const tier = getFactorTier(
              factor.score,
              factor.maxScore,
              readiness.factorTierLabels
            );
            return (
              <div
                key={factor.id}
                data-testid={`readiness-factor-${factor.id}`}
                className="rounded-lg bg-white/[0.03] backdrop-blur-sm border border-white/[0.11] hover:border-white/[0.18] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-100">
                    {factor.label}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[11px] font-medium ${tier.textClass}`}>
                      {tier.label}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-200">
                      {factor.score}/{factor.maxScore}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${tier.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {factor.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Issues to Review Before Signing (Expandable) & Distinct Suggested Actions */}
      <div className="pt-5 border-t border-white/[0.07] grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Issues to Review Before Signing */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-amber-400 shrink-0" />
              <h4 className="text-sm font-semibold text-slate-100">
                {readiness.issuesTitle}
              </h4>
            </div>
            {readiness.issuesToReview.length > 0 && (
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {t.analysisDashboard.itemsCount(readiness.issuesToReview.length)}
              </span>
            )}
          </div>

          {readiness.issuesToReview.length === 0 ? (
            <div className="rounded-lg bg-white/[0.03] backdrop-blur-sm border border-white/[0.11] p-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                {readiness.issuesEmpty}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07] rounded-lg bg-white/[0.03] backdrop-blur-sm border border-white/[0.11] overflow-hidden">
              {readiness.issuesToReview.map((issue) => {
                const isHigh = issue.severity === SeverityLevel.HighAttention;
                const isExpanded = Boolean(expandedIssues[issue.id]);
                const severityLabel = getSeverityLabel(issue.severity, language);

                return (
                  <div key={issue.id} className="transition-colors">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleIssue(issue.id)}
                      className="w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 hover:bg-white/[0.025] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-400"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        {isHigh ? (
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <Eye className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-medium text-slate-100 leading-snug">
                            {issue.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`font-medium ${
                                isHigh ? 'text-rose-300' : 'text-amber-300'
                              }`}
                            >
                              {severityLabel}
                            </span>
                            {issue.page && (
                              <>
                                <span className="text-slate-600" aria-hidden="true">
                                  ·
                                </span>
                                <span className="font-mono text-slate-400 tabular-nums">
                                  {t.common.pageLabel(issue.page)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="text-slate-400 shrink-0 mt-0.5">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-0.5 pl-10 space-y-2.5">
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {issue.explanation}
                        </p>
                        {issue.excerpt && (
                          <p className="text-xs text-slate-400 italic bg-white/[0.025] rounded-md px-3 py-2 border border-white/[0.05]">
                            &ldquo;{issue.excerpt}&rdquo;
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Suggested Actions (Visually Distinct Action-Oriented Cards) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-sky-400 shrink-0" />
            <h4 className="text-sm font-semibold text-slate-100">
              {readiness.actionsTitle}
            </h4>
          </div>

          <div className="space-y-2.5">
            {readiness.actionItems.map((action) => {
              const ActionIcon = getActionIcon(action.kind);
              return (
                <div
                  key={action.id}
                  data-testid="suggested-action-card"
                  className="rounded-lg bg-indigo-500/[0.08] backdrop-blur-sm border border-white/[0.12] hover:border-indigo-300/30 transition-colors p-3.5 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                      <ActionIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{action.actionLabel}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {action.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Clear Informational / Non-Legal-Guarantee Note */}
      <p className="pt-2 border-t border-white/[0.06] text-xs text-slate-400 leading-relaxed flex items-start gap-2">
        <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
        <span>{readiness.disclaimer}</span>
      </p>
    </div>
  );
}
