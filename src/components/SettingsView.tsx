import React, { useState } from 'react';
import { CheckCircle2, Info, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { AppLanguage } from '../types/document';
import { getTranslations } from '../i18n/translations';

interface SettingsViewProps {
  language: AppLanguage;
  storedDocumentCount: number;
  storedHistoryCount: number;
  onClearLocalData: () => void;
}

export function SettingsView({
  language,
  storedDocumentCount,
  storedHistoryCount,
  onClearLocalData,
}: SettingsViewProps) {
  const t = getTranslations(language);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [clearedBanner, setClearedBanner] = useState(false);

  const handleConfirmClear = () => {
    onClearLocalData();
    setConfirmingClear(false);
    setClearedBanner(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
          {t.settings.pageTitle}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-400">
          {t.settings.pageSubtitle}
        </p>
      </div>

      {clearedBanner && (
        <div
          role="status"
          className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-4 flex items-center gap-3 text-sm text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{t.settings.clearedBanner}</span>
        </div>
      )}

      {/* Application Information */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
          <h2 className="font-display text-lg font-semibold text-slate-50">
            {t.settings.appInfoTitle}
          </h2>
        </div>

        <div className="divide-y divide-white/[0.06] text-sm">
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-slate-400">{t.settings.appLabel}</span>
            <span className="text-slate-100 font-medium">{t.common.appName}</span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-slate-400">{t.settings.taglineLabel}</span>
            <span className="text-slate-200">{t.common.tagline}</span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-slate-400">{t.settings.formatsLabel}</span>
            <span className="text-slate-200 font-mono text-xs">
              {t.settings.formatsValue}
            </span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-slate-400">{t.settings.pipelineLabel}</span>
            <span className="text-emerald-300">{t.settings.pipelineValue}</span>
          </div>
        </div>
      </section>

      {/* Privacy Information */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-indigo-400 shrink-0" />
          <h2 className="font-display text-lg font-semibold text-slate-50">
            {t.settings.privacyTitle}
          </h2>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          {t.settings.privacyBody}
        </p>

        <div className="rounded-lg bg-[#0D1322] border border-white/[0.07] p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-400 leading-relaxed">
            {t.settings.disclaimerBox}
          </p>
        </div>
      </section>

      {/* Clear Local Application Data */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-50">
              {t.settings.storageTitle}
            </h2>
            <p className="text-sm text-slate-400 mt-1 tabular-nums">
              {t.settings.storageCountText(storedDocumentCount, storedHistoryCount)}
            </p>
          </div>

          {!confirmingClear && (
            <button
              type="button"
              onClick={() => {
                setConfirmingClear(true);
                setClearedBanner(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-rose-200 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.settings.clearDataBtn}</span>
            </button>
          )}
        </div>

        {confirmingClear && (
          <div className="rounded-lg bg-rose-500/10 border border-rose-400/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-rose-100">{t.settings.confirmPrompt}</p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-200 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1]"
              >
                {t.settings.cancelBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 transition-colors"
              >
                {t.settings.confirmClearBtn}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
