import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { AnalysisStage, AppLanguage, DocumentCategory } from '../types/document';
import { formatFileSize, validateDocumentFile } from '../utils/documentLogic';
import {
  getLocalizedSampleTemplate,
  SAMPLE_DOCUMENTS,
  SampleDocumentTemplate,
} from '../data/sampleDocuments';
import { getCategoryLabel, getTranslations } from '../i18n/translations';

interface AnalyzeDocumentViewProps {
  language: AppLanguage;
  onAnalyzeFile: (
    file: File,
    category: DocumentCategory,
    onStageChange: (stage: AnalysisStage) => void
  ) => Promise<void>;
  onOpenSample: (template: SampleDocumentTemplate) => void;
}

const CATEGORIES: DocumentCategory[] = [
  DocumentCategory.RentalAgreement,
  DocumentCategory.TermsAndConditions,
  DocumentCategory.PrivacyPolicy,
  DocumentCategory.SubscriptionAgreement,
  DocumentCategory.EmploymentAgreement,
  DocumentCategory.WarrantyPolicy,
];

const STAGE_PROGRESS: Record<AnalysisStage, number> = {
  reading: 30,
  analyzing: 70,
  preparing: 95,
};

export function AnalyzeDocumentView({
  language,
  onAnalyzeFile,
  onOpenSample,
}: AnalyzeDocumentViewProps) {
  const t = getTranslations(language);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>(
    DocumentCategory.RentalAgreement
  );
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState<AnalysisStage>('reading');

  useEffect(() => {
    setErrorMessage(null);
  }, [language]);

  const handleFileSelection = (file: File | undefined) => {
    if (!file || isProcessing) return;
    const validation = validateDocumentFile(
      {
        name: file.name,
        size: file.size,
        type: file.type,
      },
      language
    );

    if (!validation.valid) {
      setErrorMessage(validation.error || t.errors.unsupportedFileType);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (isProcessing) return;
    const file = event.dataTransfer.files?.[0];
    handleFileSelection(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isProcessing && !isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleBrowseClick = () => {
    if (isProcessing) return;
    fileInputRef.current?.click();
  };

  const handleRemoveFile = () => {
    if (isProcessing) return;
    setSelectedFile(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyzeSubmit = async () => {
    if (isProcessing) return;
    if (!selectedFile) {
      setErrorMessage(t.analyze.selectFilePromptError);
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);
    setAnalysisStage('reading');

    try {
      await onAnalyzeFile(selectedFile, selectedCategory, (stage) => {
        setAnalysisStage(stage);
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : t.analyze.genericAnalyzeError
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const stageLabel = t.analyze.stages[analysisStage];
  const stageProgress = STAGE_PROGRESS[analysisStage];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
          {t.analyze.pageTitle}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-400">
          {t.analyze.pageSubtitle}
        </p>
      </div>

      {/* Category Selection */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-6">
        <h2 className="font-display text-base font-semibold text-slate-100">
          {t.analyze.step1Title}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {t.analyze.step1Subtitle}
        </p>

        <div
          role="group"
          aria-label={t.analyze.step1Title}
          className="mt-4 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                disabled={isProcessing}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50 ${
                  active
                    ? 'bg-indigo-500/20 text-indigo-100 border border-indigo-400/50'
                    : 'bg-white/[0.03] text-slate-300 border border-white/[0.08] hover:bg-white/[0.07] hover:text-slate-100'
                }`}
              >
                {getCategoryLabel(category, language)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Drag & Drop Upload Panel */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-100">
            {t.analyze.step2Title}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {t.analyze.step2Subtitle}
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          aria-label={t.analyze.step2Title}
          onChange={(e) => handleFileSelection(e.target.files?.[0])}
          className="sr-only"
        />

        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          data-testid="upload-dropzone"
          className={`rounded-xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors duration-150 ${
            isDragging
              ? 'border-sky-400 bg-sky-500/10'
              : 'border-white/[0.12] bg-[#0D1322] hover:border-indigo-400/40'
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center mx-auto mb-4">
            <UploadCloud className="w-6 h-6 text-sky-400" />
          </div>

          <p className="text-base font-medium text-slate-100">
            {t.analyze.dropzoneTitle}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {t.analyze.dropzoneSubtitle}
          </p>

          <div className="mt-5 flex items-center justify-center">
            <button
              type="button"
              onClick={handleBrowseClick}
              disabled={isProcessing}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-100 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.12] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
            >
              {t.analyze.browseFilesBtn}
            </button>
          </div>
        </div>

        {/* Validation / API Error State */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg bg-rose-500/10 border border-rose-400/30 p-4 flex items-start gap-3 text-sm text-rose-200"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Selected File Card */}
        {selectedFile && (
          <div
            data-testid="selected-file-summary"
            className="rounded-lg bg-[#0D1322] border border-white/[0.1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-indigo-300" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-100 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                  {formatFileSize(selectedFile.size)} ·{' '}
                  {getCategoryLabel(selectedCategory, language)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleBrowseClick}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.09] transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.analyze.replaceBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isProcessing}
                aria-label={`${t.analyze.removeBtn} ${selectedFile.name}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.analyze.removeBtn}</span>
              </button>
            </div>
          </div>
        )}

        {/* Professional Loading Experience */}
        {isProcessing && (
          <div
            data-testid="analysis-loading-state"
            aria-live="polite"
            className="rounded-lg bg-[#0D1322] border border-indigo-400/25 p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-medium text-slate-100">
                <Loader2 className="w-4 h-4 text-sky-400 animate-spin shrink-0" />
                <span>{stageLabel}</span>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {stageProgress}%
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all duration-300"
                style={{ width: `${stageProgress}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <div className="h-2.5 rounded bg-white/[0.05] animate-pulse" />
              <div className="h-2.5 rounded bg-white/[0.04] animate-pulse" />
              <div className="h-2.5 rounded bg-white/[0.03] animate-pulse" />
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.07]">
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{t.analyze.localExtractionNote}</span>
          </p>

          <button
            type="button"
            onClick={handleAnalyzeSubmit}
            disabled={!selectedFile || isProcessing}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span>
              {isProcessing ? t.analyze.analyzingBtn : t.analyze.analyzeBtn}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </section>

      {/* Sample Document Option */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.08] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              {t.analyze.sampleSectionTitle}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {t.analyze.sampleSectionSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_DOCUMENTS.map((rawSample) => {
            const sample = getLocalizedSampleTemplate(rawSample, language);
            return (
              <div
                key={sample.id}
                className="rounded-lg bg-[#0D1322] border border-white/[0.08] hover:border-white/[0.15] transition-colors p-4 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-indigo-300 font-medium">
                    {getCategoryLabel(sample.category, language)} ·{' '}
                    {t.analyze.sampleTag}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-100 mt-1 break-words">
                    {sample.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {sample.shortDescription}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onOpenSample(rawSample)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-100 bg-white/[0.05] hover:bg-indigo-500/20 border border-white/[0.08] hover:border-indigo-400/40 active:scale-[0.98] transition-all duration-150 whitespace-nowrap disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <span>{t.analyze.openSampleBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
