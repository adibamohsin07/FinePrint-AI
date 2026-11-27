import {
  AnalysisStage,
  AnalysisStatus,
  AppLanguage,
  ChatMessage,
  DocumentAnalysis,
  DocumentCategory,
  DocumentRecord,
} from '../types/document';
import { extractDocumentText } from '../utils/documentExtractor';
import { parseGeminiAnalysisJson } from '../utils/geminiParser';
import { validateDocumentFile } from '../utils/documentLogic';
import { getTranslations } from '../i18n/translations';
import { localizeSampleRecord } from '../data/sampleDocuments';

export interface AnalyzeDocumentRequest {
  file: File;
  category: DocumentCategory;
  language?: AppLanguage;
  onStageChange?: (stage: AnalysisStage) => void;
}

export interface AnalyzeDocumentResult {
  record: DocumentRecord;
  extractedText: string;
}

/**
 * Extracts text locally from PDF or TXT, then sends it to the server-side
 * Gemini API endpoint (/api/analyze) and parses structured JSON.
 */
export async function analyzeUploadedDocument(
  request: AnalyzeDocumentRequest
): Promise<AnalyzeDocumentResult> {
  const { file, category, language = 'en', onStageChange } = request;
  const t = getTranslations(language);

  onStageChange?.('reading');

  const validation = validateDocumentFile(
    {
      name: file.name,
      size: file.size,
      type: file.type,
    },
    language
  );

  if (!validation.valid || !validation.fileType) {
    throw new Error(validation.error || t.errors.unsupportedFileType);
  }

  const extracted = await extractDocumentText(file, validation.fileType, language);

  onStageChange?.('analyzing');

  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        documentText: extracted.text,
        fileName: file.name,
        categoryHint: category,
        language,
      }),
    });
  } catch {
    throw new Error(t.errors.networkAnalyzeError);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(t.errors.malformedAnalysisError);
  }

  if (!response.ok) {
    const serverError =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : t.errors.malformedAnalysisError;
    throw new Error(serverError);
  }

  onStageChange?.('preparing');

  const rawAnalysis =
    payload && typeof payload === 'object' && 'analysis' in payload
      ? (payload as { analysis: unknown }).analysis
      : null;

  if (!rawAnalysis || typeof rawAnalysis !== 'object') {
    throw new Error(t.errors.malformedAnalysisError);
  }

  let analysis: DocumentAnalysis;
  try {
    analysis = parseGeminiAnalysisJson(JSON.stringify(rawAnalysis));
  } catch {
    throw new Error(t.errors.malformedAnalysisError);
  }

  // Short settling beat so "Preparing your FinePrint report..." is visible cleanly
  await new Promise((resolve) => setTimeout(resolve, 220));

  const now = new Date().toISOString();
  const record: DocumentRecord = {
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    category,
    detectedDocumentType: analysis.documentType,
    analysisLanguage: language,
    localizedAnalyses: {
      [language]: analysis,
    },
    fileType: validation.fileType,
    fileSizeBytes: file.size,
    pageCount: extracted.pageCount,
    uploadedAt: now,
    analyzedAt: now,
    status: AnalysisStatus.Analyzed,
    isSample: false,
    reviewed: true,
    analysis,
    chatMessages: [],
  };

  return {
    record,
    extractedText: extracted.text,
  };
}

export async function translateSavedAnalysis(
  analysis: DocumentAnalysis,
  targetLanguage: AppLanguage
): Promise<DocumentAnalysis> {
  const t = getTranslations(targetLanguage);
  let response: Response;
  try {
    response = await fetch('/api/translate-analysis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        analysis,
        language: targetLanguage,
      }),
    });
  } catch {
    throw new Error(t.analysisDashboard.translationError);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(t.analysisDashboard.translationError);
  }

  if (!response.ok) {
    const serverError =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : t.analysisDashboard.translationError;
    throw new Error(serverError);
  }

  const rawAnalysis =
    payload && typeof payload === 'object' && 'analysis' in payload
      ? (payload as { analysis: unknown }).analysis
      : null;

  if (!rawAnalysis || typeof rawAnalysis !== 'object') {
    throw new Error(t.analysisDashboard.translationError);
  }

  return parseGeminiAnalysisJson(JSON.stringify(rawAnalysis));
}

export async function askDocumentQuestion(params: {
  document: DocumentRecord;
  questionText: string;
  documentText?: string;
  language?: AppLanguage;
}): Promise<ChatMessage> {
  const { document, questionText, documentText, language = 'en' } = params;
  const t = getTranslations(language);
  const trimmed = questionText.trim();
  const normalized = trimmed.toLowerCase();
  const now = new Date().toISOString();

  // Sample walkthroughs use their clearly labeled sample Q&A reference localized to active language
  if (document.isSample) {
    const localizedSample = localizeSampleRecord(document, language);
    const sampleQAList = localizedSample.sampleQA ?? [];
    const match = sampleQAList.find(
      (qa) =>
        qa.question.toLowerCase() === normalized ||
        qa.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
    );

    return {
      id: `msg-${Date.now()}-assistant`,
      role: 'assistant',
      content: match ? match.answer : t.errors.notFoundInDocument,
      timestamp: now,
      isSampleResponse: true,
    };
  }

  // Real analyzed document: send question + extracted document text to /api/ask
  const contextText =
    documentText && documentText.trim().length > 0
      ? documentText
      : buildContextFromSavedAnalysis(document);

  if (!contextText) {
    return {
      id: `msg-${Date.now()}-assistant`,
      role: 'assistant',
      content: t.errors.missingDocTextForAsk,
      timestamp: now,
      isSampleResponse: false,
    };
  }

  let response: Response;
  try {
    response = await fetch('/api/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        documentText: contextText,
        documentName: document.name,
        question: trimmed,
        language,
      }),
    });
  } catch {
    throw new Error(t.errors.networkAskError);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(t.errors.genericAskError);
  }

  if (!response.ok) {
    const serverError =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : t.errors.genericAskError;
    throw new Error(serverError);
  }

  const answer =
    payload &&
    typeof payload === 'object' &&
    'answer' in payload &&
    typeof (payload as { answer: unknown }).answer === 'string'
      ? (payload as { answer: string }).answer.trim()
      : t.errors.notFoundInDocument;

  return {
    id: `msg-${Date.now()}-assistant`,
    role: 'assistant',
    content: answer || t.errors.notFoundInDocument,
    timestamp: now,
    isSampleResponse: false,
  };
}

function buildContextFromSavedAnalysis(document: DocumentRecord): string {
  if (!document.analysis) return '';
  const a = document.analysis;
  const sections = [
    `Document Type: ${a.documentType}`,
    `Summary: ${a.summary}`,
    ...[
      ...a.importantClauses,
      ...a.fees,
      ...a.cancellation,
      ...a.renewals,
      ...a.privacy,
      ...a.risks,
      ...a.obligations,
    ].map(
      (f) =>
        `${f.originalTitle || f.title} (${f.severity}${f.page ? `, Page ${f.page}` : ''}): ${f.translatedExplanation || f.explanation} Excerpt: "${f.originalExcerpt || f.excerpt}"`
    ),
  ];
  return sections.join('\n\n');
}
