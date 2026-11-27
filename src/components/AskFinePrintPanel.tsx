import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Loader2,
  MessageSquare,
  Send,
} from 'lucide-react';
import { AppLanguage, DocumentRecord } from '../types/document';
import { getTranslations } from '../i18n/translations';

interface AskFinePrintPanelProps {
  language: AppLanguage;
  document: DocumentRecord;
  onAskQuestion: (documentId: string, question: string) => Promise<void>;
}

export function AskFinePrintPanel({
  language,
  document,
  onAskQuestion,
}: AskFinePrintPanelProps) {
  const t = getTranslations(language);
  const [questionInput, setQuestionInput] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAskError(null);
  }, [language]);

  useEffect(() => {
    const el = chatContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [document.chatMessages.length, isAsking]);

  const submitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isAsking) return;

    setAskError(null);
    setIsAsking(true);
    try {
      await onAskQuestion(document.id, trimmed);
    } catch (err) {
      setAskError(
        err instanceof Error ? err.message : t.askFinePrint.genericError
      );
    } finally {
      setIsAsking(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed || isAsking) return;
    setQuestionInput('');
    await submitQuestion(trimmed);
  };

  return (
    <section
      aria-label={t.askFinePrint.title}
      className="rounded-xl bg-[#111827]/70 backdrop-blur-md border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4 text-sky-400" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-slate-50">
              {t.askFinePrint.title}
            </h2>
            <p className="text-xs text-slate-400 leading-snug">
              {document.isSample
                ? t.askFinePrint.sampleSubtitle
                : t.askFinePrint.realSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="px-4 py-3 border-b border-white/[0.07] bg-[#0D1322]">
        <p className="text-xs font-medium text-slate-400 mb-2">
          {t.askFinePrint.exampleQuestionsLabel}
        </p>
        <div className="flex flex-col gap-1">
          {t.askFinePrint.exampleQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAsking}
              onClick={() => submitQuestion(q)}
              className="group w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-200 bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] hover:border-indigo-400/35 transition-all duration-150 active:scale-[0.99] flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
            >
              <span className="leading-snug">{q}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition-colors shrink-0"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread */}
      <div
        ref={chatContainerRef}
        data-testid="ask-fineprint-messages"
        className="flex-1 p-4 space-y-3.5 min-h-[160px] max-h-[280px] overflow-y-auto"
      >
        {document.chatMessages.length === 0 && !isAsking ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-8 px-4">
            <div className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center mb-3">
              <MessageSquare className="w-4 h-4 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-200">
              {t.askFinePrint.emptyTitle}
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-[240px] leading-relaxed">
              {t.askFinePrint.emptySubtitle}
            </p>
          </div>
        ) : (
          document.chatMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-indigo-500/20 border border-indigo-400/30 text-slate-50'
                      : 'bg-[#0D1322] border border-white/[0.08] text-slate-200'
                  }`}
                >
                  {msg.content}
                </div>
                <span className="mt-1.5 px-1 text-[11px] text-slate-500">
                  {isUser
                    ? t.askFinePrint.youLabel
                    : msg.isSampleResponse
                      ? t.askFinePrint.sampleAssistantLabel
                      : t.askFinePrint.realAssistantLabel}
                </span>
              </div>
            );
          })
        )}

        {isAsking && (
          <div
            aria-live="polite"
            className="rounded-xl bg-[#0D1322] border border-white/[0.07] p-3.5 space-y-2.5 max-w-[92%]"
          >
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin shrink-0" />
              <span>{t.askFinePrint.checkingDocument}</span>
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-4/5 rounded bg-white/[0.06] animate-pulse" />
              <div className="h-2 w-3/5 rounded bg-white/[0.04] animate-pulse" />
            </div>
          </div>
        )}
      </div>

      {askError && (
        <div
          role="alert"
          className="mx-4 mb-3 rounded-lg bg-rose-500/10 border border-rose-400/25 px-3 py-2.5 flex items-start gap-2 text-xs text-rose-200"
        >
          <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
          <span>{askError}</span>
        </div>
      )}

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3.5 border-t border-white/[0.07] bg-[#0D1322]"
      >
        <div className="flex items-center gap-2 rounded-xl bg-[#111827] border border-white/[0.1] p-1.5 focus-within:ring-2 focus-within:ring-indigo-400/80 focus-within:border-transparent transition-shadow">
          <label htmlFor="ask-fineprint-input" className="sr-only">
            {t.askFinePrint.inputLabel}
          </label>
          <input
            id="ask-fineprint-input"
            type="text"
            disabled={isAsking}
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder={t.askFinePrint.inputPlaceholder}
            className="flex-1 min-w-0 px-2.5 py-1.5 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!questionInput.trim() || isAsking}
            aria-label={t.askFinePrint.sendAriaLabel}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-500 hover:bg-indigo-400 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </section>
  );
}
