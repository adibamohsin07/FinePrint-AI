import React from 'react';
import { ArrowRight, BookOpen, Cpu, UploadCloud } from 'lucide-react';
import { AppLanguage, DocumentCategory } from '../types/document';
import { getCategoryLabel, getTranslations } from '../i18n/translations';

interface HowItWorksViewProps {
  language: AppLanguage;
  onStartNewAnalysis: () => void;
}

const STEP_ICONS = [UploadCloud, Cpu, BookOpen];

export function HowItWorksView({
  language,
  onStartNewAnalysis,
}: HowItWorksViewProps) {
  const t = getTranslations(language);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
          {t.howItWorks.pageTitle}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-400">
          {t.howItWorks.pageSubtitle}
        </p>
      </div>

      {/* 3-Step Process */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {t.howItWorks.steps.map((step, idx) => {
          const Icon = STEP_ICONS[idx] ?? BookOpen;
          return (
            <div
              key={step.number}
              className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-mono text-sm font-semibold text-sky-400">
                    {step.number}
                  </span>
                  <span className="w-9 h-9 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-indigo-300" />
                  </span>
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-50">
                  {step.title}
                </h2>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Supported Categories & Informational Scope */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-50">
            {t.howItWorks.supportedTitle}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {Object.values(DocumentCategory)
              .map((cat) => getCategoryLabel(cat, language))
              .join(' · ')}
          </p>
          <p className="text-xs text-slate-400 leading-relaxed pt-1">
            {t.howItWorks.importantNotePrefix} {t.howItWorks.importantNoteBody}
          </p>
        </div>

        <div className="lg:col-span-4 flex lg:justify-end">
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 transition-all whitespace-nowrap shrink-0"
          >
            <span>{t.howItWorks.ctaBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
