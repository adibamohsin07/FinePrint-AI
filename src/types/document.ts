export enum NavSection {
  Overview = 'overview',
  Analyze = 'analyze',
  Documents = 'documents',
  History = 'history',
  HowItWorks = 'how_it_works',
  Settings = 'settings',
  AnalysisDetail = 'analysis_detail',
}

export enum DocumentCategory {
  RentalAgreement = 'Rental Agreement',
  TermsAndConditions = 'Terms & Conditions',
  PrivacyPolicy = 'Privacy Policy',
  SubscriptionAgreement = 'Subscription Agreement',
  EmploymentAgreement = 'Employment Agreement',
  WarrantyPolicy = 'Warranty Policy',
}

export enum SeverityLevel {
  HighAttention = 'High Attention',
  ReviewCarefully = 'Review Carefully',
  Informational = 'Informational',
}

export enum AnalysisStatus {
  SamplePreview = 'sample_preview',
  Analyzed = 'analyzed',
}

export interface ClauseFinding {
  id: string;
  title: string;
  originalTitle?: string;
  translatedTitle?: string;
  severity: SeverityLevel;
  explanation: string;
  translatedExplanation?: string;
  excerpt: string;
  originalExcerpt?: string;
  page: number | null;
  sourceLabel?: string;
}

export interface DocumentAnalysis {
  documentType: string;
  summary: string;
  importantClauses: ClauseFinding[];
  fees: ClauseFinding[];
  cancellation: ClauseFinding[];
  renewals: ClauseFinding[];
  privacy: ClauseFinding[];
  risks: ClauseFinding[];
  obligations: ClauseFinding[];
  questionsToConsider: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isSampleResponse?: boolean;
}

export interface SampleQAEntry {
  question: string;
  keywords: string[];
  answer: string;
}

export type AppLanguage = 'en' | 'hi';

export interface DocumentRecord {
  id: string;
  name: string;
  category: DocumentCategory;
  detectedDocumentType?: string;
  analysisLanguage?: AppLanguage;
  localizedAnalyses?: Partial<Record<AppLanguage, DocumentAnalysis>>;
  fileType: 'PDF' | 'TXT';
  fileSizeBytes: number;
  pageCount?: number;
  uploadedAt: string;
  analyzedAt?: string;
  status: AnalysisStatus;
  isSample: boolean;
  reviewed: boolean;
  analysis?: DocumentAnalysis;
  sampleQA?: SampleQAEntry[];
  chatMessages: ChatMessage[];
}

export interface HistoryEntry {
  id: string;
  documentId: string;
  documentName: string;
  documentType: string;
  localizedDocumentTypes?: Partial<Record<AppLanguage, string>>;
  category: DocumentCategory;
  timestamp: string;
  status: AnalysisStatus;
  isSample: boolean;
  findingsCount: number;
  concernsCount: number;
}

export interface DashboardStats {
  documentsAnalyzed: number;
  concernsIdentified: number;
  documentsReviewed: number;
}

export interface FileValidationResult {
  valid: boolean;
  fileType?: 'PDF' | 'TXT';
  error?: string;
}

export type AnalysisStage =
  | 'reading'
  | 'analyzing'
  | 'preparing';
