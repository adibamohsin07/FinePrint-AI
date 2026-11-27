import type {
  ClauseFinding,
  DocumentAnalysis,
  SeverityLevel,
} from '../types/document.ts';

export const MALFORMED_ANALYSIS_ERROR =
  "We couldn't complete the analysis. Please try again.";

export function normalizeSeverity(value: unknown): SeverityLevel {
  if (typeof value !== 'string') {
    return 'Informational' as SeverityLevel;
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'high attention' || normalized === 'high_attention' || normalized === 'high') {
    return 'High Attention' as SeverityLevel;
  }
  if (normalized === 'review carefully' || normalized === 'review_carefully' || normalized === 'medium') {
    return 'Review Carefully' as SeverityLevel;
  }
  return 'Informational' as SeverityLevel;
}

function pickNonEmptyString(...values: unknown[]): string {
  for (const val of values) {
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return '';
}

function normalizeFindings(rawList: unknown, prefix: string): ClauseFinding[] {
  if (!Array.isArray(rawList)) {
    return [];
  }

  return rawList
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, idx) => {
      const id =
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `${prefix}-${idx + 1}`;
      const originalTitle =
        pickNonEmptyString(item.originalTitle, item.title, item.translatedTitle) ||
        'Document Clause';
      const translatedTitle =
        pickNonEmptyString(item.translatedTitle, item.title, item.originalTitle) ||
        originalTitle;
      const translatedExplanation = pickNonEmptyString(
        item.translatedExplanation,
        item.explanation
      );
      const originalExcerpt = pickNonEmptyString(
        item.originalExcerpt,
        item.excerpt
      );
      const rawPage = item.page;
      const page =
        typeof rawPage === 'number' && Number.isFinite(rawPage) && rawPage > 0
          ? Math.floor(rawPage)
          : null;
      const sourceLabel =
        typeof item.sourceLabel === 'string' && item.sourceLabel.trim()
          ? item.sourceLabel.trim()
          : undefined;

      return {
        id,
        title: translatedTitle,
        originalTitle,
        translatedTitle,
        severity: normalizeSeverity(item.severity),
        explanation: translatedExplanation,
        translatedExplanation,
        excerpt: originalExcerpt,
        originalExcerpt,
        page,
        ...(sourceLabel ? { sourceLabel } : {}),
      };
    })
    .filter((finding) => finding.explanation.length > 0 || finding.excerpt.length > 0);
}

function stripMarkdownCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

export function parseGeminiAnalysisJson(rawText: string): DocumentAnalysis {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error(MALFORMED_ANALYSIS_ERROR);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripMarkdownCodeFences(rawText));
  } catch {
    throw new Error(MALFORMED_ANALYSIS_ERROR);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(MALFORMED_ANALYSIS_ERROR);
  }

  const record = parsed as Record<string, unknown>;

  if (
    typeof record.documentType !== 'string' ||
    typeof record.summary !== 'string' ||
    !record.summary.trim()
  ) {
    throw new Error(MALFORMED_ANALYSIS_ERROR);
  }

  const questionsToConsider = Array.isArray(record.questionsToConsider)
    ? record.questionsToConsider
        .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        .map((q) => q.trim())
    : [];

  return {
    documentType: record.documentType.trim() || 'Document',
    summary: record.summary.trim(),
    importantClauses: normalizeFindings(record.importantClauses, 'important'),
    fees: normalizeFindings(record.fees, 'fees'),
    cancellation: normalizeFindings(record.cancellation, 'cancel'),
    renewals: normalizeFindings(record.renewals, 'renewals'),
    privacy: normalizeFindings(record.privacy, 'privacy'),
    risks: normalizeFindings(record.risks, 'risks'),
    obligations: normalizeFindings(record.obligations, 'obligations'),
    questionsToConsider,
  };
}

export function needsHindiTranslation(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const devanagariCount = (trimmed.match(/[\u0900-\u097F]/g) || []).length;
  const latinCount = (trimmed.match(/[A-Za-z]/g) || []).length;

  if (devanagariCount === 0) {
    return latinCount > 0;
  }

  return latinCount >= 12 && latinCount > devanagariCount * 1.5;
}

export function needsHindiTranslationRepair(analysis: DocumentAnalysis): boolean {
  if (needsHindiTranslation(analysis.documentType)) return true;
  if (needsHindiTranslation(analysis.summary)) return true;

  const allFindings = [
    ...analysis.importantClauses,
    ...analysis.fees,
    ...analysis.cancellation,
    ...analysis.renewals,
    ...analysis.privacy,
    ...analysis.risks,
    ...analysis.obligations,
  ];

  for (const item of allFindings) {
    const title = item.translatedTitle || item.title;
    const explanation = item.translatedExplanation || item.explanation;
    if (needsHindiTranslation(title) || needsHindiTranslation(explanation)) {
      return true;
    }
  }

  for (const question of analysis.questionsToConsider) {
    if (needsHindiTranslation(question)) {
      return true;
    }
  }

  return false;
}

export interface TranslatedAnalysisPayload {
  documentType: string;
  summary: string;
  questionsToConsider: string[];
  findings: Array<{
    id: string;
    translatedTitle: string;
    translatedExplanation: string;
  }>;
}

export function applyTranslatedFieldsToAnalysis(
  source: DocumentAnalysis,
  translated: TranslatedAnalysisPayload
): DocumentAnalysis {
  const byId = new Map(
    translated.findings.map((entry) => [entry.id, entry])
  );

  const mapList = (list: ClauseFinding[]): ClauseFinding[] =>
    list.map((item) => {
      const match = byId.get(item.id);
      const originalTitle = item.originalTitle || item.title;
      const originalExcerpt = item.originalExcerpt || item.excerpt;
      const nextTitle =
        match?.translatedTitle?.trim() || item.translatedTitle || item.title;
      const nextExplanation =
        match?.translatedExplanation?.trim() ||
        item.translatedExplanation ||
        item.explanation;

      return {
        ...item,
        title: nextTitle,
        originalTitle,
        translatedTitle: nextTitle,
        explanation: nextExplanation,
        translatedExplanation: nextExplanation,
        excerpt: originalExcerpt,
        originalExcerpt,
      };
    });

  const nextQuestions =
    translated.questionsToConsider.length === source.questionsToConsider.length
      ? translated.questionsToConsider.map((q, idx) =>
          q.trim() ? q.trim() : source.questionsToConsider[idx]
        )
      : translated.questionsToConsider.length > 0
        ? translated.questionsToConsider
        : source.questionsToConsider;

  return {
    documentType: translated.documentType.trim() || source.documentType,
    summary: translated.summary.trim() || source.summary,
    importantClauses: mapList(source.importantClauses),
    fees: mapList(source.fees),
    cancellation: mapList(source.cancellation),
    renewals: mapList(source.renewals),
    privacy: mapList(source.privacy),
    risks: mapList(source.risks),
    obligations: mapList(source.obligations),
    questionsToConsider: nextQuestions,
  };
}
