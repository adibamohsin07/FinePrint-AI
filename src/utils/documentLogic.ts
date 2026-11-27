import {
  AnalysisStatus,
  AppLanguage,
  ClauseFinding,
  DashboardStats,
  DocumentAnalysis,
  DocumentCategory,
  DocumentRecord,
  FileValidationResult,
  SeverityLevel,
} from '../types/document';
import { getTranslations } from '../i18n/translations';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const UNSUPPORTED_FILE_TYPE_ERROR =
  'Unsupported file type. Please upload a PDF or TXT document.';

export const UNREADABLE_TEXT_ERROR =
  "We couldn't extract readable text from this document. Please try another PDF or TXT file.";

export function validateDocumentFile(
  file: {
    name: string;
    size: number;
    type?: string;
  },
  language: AppLanguage = 'en'
): FileValidationResult {
  const t = getTranslations(language);
  const trimmedName = file.name.trim();
  if (!trimmedName) {
    return {
      valid: false,
      error: t.errors.unsupportedFileType,
    };
  }

  const lowerName = trimmedName.toLowerCase();
  const isPdf = lowerName.endsWith('.pdf') || file.type === 'application/pdf';
  const isTxt = lowerName.endsWith('.txt') || file.type === 'text/plain';

  if (!isPdf && !isTxt) {
    return {
      valid: false,
      error: t.errors.unsupportedFileType,
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: t.errors.unreadableText,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: t.errors.fileSizeExceeded(trimmedName, formatFileSize(file.size)),
    };
  }

  return {
    valid: true,
    fileType: isPdf ? 'PDF' : 'TXT',
  };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function getAllFindings(analysis?: DocumentAnalysis): ClauseFinding[] {
  if (!analysis) {
    return [];
  }
  return [
    ...analysis.importantClauses,
    ...analysis.fees,
    ...analysis.cancellation,
    ...analysis.renewals,
    ...analysis.privacy,
    ...analysis.risks,
    ...analysis.obligations,
  ];
}

export function countAnalysisConcerns(analysis?: DocumentAnalysis): number {
  return getAllFindings(analysis).filter(
    (item) =>
      item.severity === SeverityLevel.HighAttention ||
      item.severity === SeverityLevel.ReviewCarefully
  ).length;
}

export function countTotalFindings(analysis?: DocumentAnalysis): number {
  return getAllFindings(analysis).length;
}

export function computeDashboardStats(documents: DocumentRecord[]): DashboardStats {
  if (!documents.length) {
    return {
      documentsAnalyzed: 0,
      concernsIdentified: 0,
      documentsReviewed: 0,
    };
  }

  const userDocs = documents.filter((doc) => !doc.isSample);

  const documentsAnalyzed = userDocs.filter(
    (doc) => doc.status === AnalysisStatus.Analyzed && Boolean(doc.analysis)
  ).length;

  const concernsIdentified = userDocs.reduce(
    (sum, doc) => sum + countAnalysisConcerns(doc.analysis),
    0
  );

  const documentsReviewed = userDocs.filter((doc) => doc.reviewed).length;

  return {
    documentsAnalyzed,
    concernsIdentified,
    documentsReviewed,
  };
}

export function filterDocuments(
  documents: DocumentRecord[],
  searchQuery: string,
  categoryFilter: DocumentCategory | 'all'
): DocumentRecord[] {
  const query = searchQuery.trim().toLowerCase();
  return documents.filter((doc) => {
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    const matchesLocalizedType = Object.values(doc.localizedAnalyses ?? {}).some(
      (localized) => localized?.documentType?.toLowerCase().includes(query)
    );
    const matchesQuery =
      !query ||
      doc.name.toLowerCase().includes(query) ||
      doc.category.toLowerCase().includes(query) ||
      (doc.detectedDocumentType?.toLowerCase().includes(query) ?? false) ||
      matchesLocalizedType;
    return matchesCategory && matchesQuery;
  });
}

export function formatReadableDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
