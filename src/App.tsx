import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnalysisStage,
  AppLanguage,
  DocumentCategory,
  DocumentRecord,
  HistoryEntry,
  NavSection,
} from './types/document';
import {
  computeDashboardStats,
  countAnalysisConcerns,
  countTotalFindings,
} from './utils/documentLogic';
import {
  clearAllLocalData,
  loadDocumentsFromStorage,
  loadHistoryFromStorage,
  loadLanguageFromStorage,
  loadSidebarCollapsed,
  saveDocumentsToStorage,
  saveHistoryToStorage,
  saveLanguageToStorage,
  saveSidebarCollapsed,
} from './utils/storage';
import {
  analyzeUploadedDocument,
  askDocumentQuestion,
  translateSavedAnalysis,
} from './services/analysisService';
import { needsHindiTranslationRepair } from './utils/geminiParser';
import {
  createSampleDocumentRecord,
  localizeSampleRecord,
  SampleDocumentTemplate,
} from './data/sampleDocuments';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewView } from './components/OverviewView';
import { AnalyzeDocumentView } from './components/AnalyzeDocumentView';
import { AnalysisDashboardView } from './components/AnalysisDashboardView';
import { MyDocumentsView } from './components/MyDocumentsView';
import { HistoryView } from './components/HistoryView';
import { HowItWorksView } from './components/HowItWorksView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [language, setLanguage] = useState<AppLanguage>(() =>
    loadLanguageFromStorage()
  );
  const [activeSection, setActiveSection] = useState<NavSection>(NavSection.Overview);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    loadSidebarCollapsed()
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [documents, setDocuments] = useState<DocumentRecord[]>(() =>
    loadDocumentsFromStorage()
  );
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    loadHistoryFromStorage()
  );
  // Keep extracted document text only in active memory rather than persisting raw text to localStorage
  const [sessionDocumentTexts, setSessionDocumentTexts] = useState<Record<string, string>>({});

  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [activeSampleDoc, setActiveSampleDoc] = useState<DocumentRecord | null>(null);
  const [justAnalyzedDocId, setJustAnalyzedDocId] = useState<string | null>(null);
  const [translatingKey, setTranslatingKey] = useState<string | null>(null);
  const [translationErrors, setTranslationErrors] = useState<Record<string, string>>({});
  const translationErrorsRef = useRef<Record<string, string>>({});
  const translatingKeysRef = useRef<Set<string>>(new Set());

  const handleLanguageChange = (nextLanguage: AppLanguage) => {
    translationErrorsRef.current = {};
    setTranslationErrors({});
    setLanguage(nextLanguage);
  };

  useEffect(() => {
    saveLanguageToStorage(language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    saveDocumentsToStorage(documents);
  }, [documents]);

  useEffect(() => {
    saveHistoryToStorage(history);
  }, [history]);

  useEffect(() => {
    saveSidebarCollapsed(sidebarCollapsed);
  }, [sidebarCollapsed]);

  const stats = useMemo(() => computeDashboardStats(documents), [documents]);

  const rawRealActiveDocument = useMemo(() => {
    if (!activeDocumentId) return null;
    if (activeSampleDoc && activeSampleDoc.id === activeDocumentId) return null;
    return documents.find((doc) => doc.id === activeDocumentId) ?? null;
  }, [activeDocumentId, activeSampleDoc, documents]);

  useEffect(() => {
    if (
      activeSection !== NavSection.AnalysisDetail ||
      !rawRealActiveDocument ||
      rawRealActiveDocument.isSample ||
      !rawRealActiveDocument.analysis
    ) {
      return;
    }

    const cached = rawRealActiveDocument.localizedAnalyses?.[language];
    const hasValidCached =
      Boolean(cached) &&
      (language !== 'hi' || !needsHindiTranslationRepair(cached!));

    const originalValid =
      rawRealActiveDocument.analysisLanguage === language &&
      (language !== 'hi' || !needsHindiTranslationRepair(rawRealActiveDocument.analysis));

    if (hasValidCached || originalValid) {
      return;
    }

    const targetDocId = rawRealActiveDocument.id;
    const targetLanguage = language;
    const key = `${targetDocId}:${targetLanguage}`;
    if (translatingKeysRef.current.has(key) || translationErrorsRef.current[key]) {
      return;
    }

    const sourceAnalysis =
      rawRealActiveDocument.localizedAnalyses?.en ||
      rawRealActiveDocument.analysis;

    translatingKeysRef.current.add(key);
    setTranslatingKey(key);

    translateSavedAnalysis(sourceAnalysis, targetLanguage)
      .then((translated) => {
        setDocuments((prev) =>
          prev.map((doc) => {
            if (doc.id !== targetDocId) return doc;
            const prevLang = doc.analysisLanguage;
            const baseCache =
              prevLang && doc.analysis && !doc.localizedAnalyses?.[prevLang]
                ? { [prevLang]: doc.analysis }
                : {};
            return {
              ...doc,
              localizedAnalyses: {
                ...(doc.localizedAnalyses ?? {}),
                ...baseCache,
                [targetLanguage]: translated,
              },
            };
          })
        );
        setHistory((prev) =>
          prev.map((entry) =>
            entry.documentId === targetDocId
              ? {
                  ...entry,
                  localizedDocumentTypes: {
                    ...(entry.localizedDocumentTypes ?? {}),
                    [targetLanguage]: translated.documentType,
                  },
                }
              : entry
          )
        );
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : 'Translation failed.';
        translationErrorsRef.current = {
          ...translationErrorsRef.current,
          [key]: message,
        };
        setTranslationErrors(translationErrorsRef.current);
      })
      .finally(() => {
        translatingKeysRef.current.delete(key);
        setTranslatingKey((prev) => (prev === key ? null : prev));
      });
  }, [activeSection, rawRealActiveDocument, language]);

  const activeDocument = useMemo(() => {
    if (activeSampleDoc && activeDocumentId === activeSampleDoc.id) {
      return localizeSampleRecord(activeSampleDoc, language);
    }
    if (!rawRealActiveDocument) return null;

    const cached = rawRealActiveDocument.localizedAnalyses?.[language];
    if (cached && (language !== 'hi' || !needsHindiTranslationRepair(cached))) {
      return {
        ...rawRealActiveDocument,
        detectedDocumentType: cached.documentType,
        analysis: cached,
      };
    }

    return rawRealActiveDocument;
  }, [activeDocumentId, activeSampleDoc, rawRealActiveDocument, language]);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
  };

  const handleAnalyzeFile = async (
    file: File,
    category: DocumentCategory,
    onStageChange: (stage: AnalysisStage) => void
  ) => {
    const { record, extractedText } = await analyzeUploadedDocument({
      file,
      category,
      language,
      onStageChange,
    });

    const historyItem: HistoryEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      documentId: record.id,
      documentName: record.name,
      documentType: record.detectedDocumentType || record.category,
      localizedDocumentTypes: {
        [language]: record.detectedDocumentType || record.category,
      },
      category: record.category,
      timestamp: record.analyzedAt || record.uploadedAt,
      status: record.status,
      isSample: false,
      findingsCount: countTotalFindings(record.analysis),
      concernsCount: countAnalysisConcerns(record.analysis),
    };

    setSessionDocumentTexts((prev) => ({
      ...prev,
      [record.id]: extractedText,
    }));
    setDocuments((prev) => [record, ...prev]);
    setHistory((prev) => [historyItem, ...prev]);
    setActiveSampleDoc(null);
    setActiveDocumentId(record.id);
    setJustAnalyzedDocId(record.id);
    setActiveSection(NavSection.AnalysisDetail);
  };

  const handleOpenSample = (template: SampleDocumentTemplate) => {
    const sampleRecord = createSampleDocumentRecord(template, language);
    setJustAnalyzedDocId(null);
    setActiveSampleDoc(sampleRecord);
    setActiveDocumentId(sampleRecord.id);
    setActiveSection(NavSection.AnalysisDetail);
  };

  const handleOpenDocument = (docId: string) => {
    setJustAnalyzedDocId(null);
    setActiveSampleDoc(null);
    setActiveDocumentId(docId);
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === docId ? { ...doc, reviewed: true } : doc))
    );
    setActiveSection(NavSection.AnalysisDetail);
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== docId));
    setHistory((prev) => prev.filter((item) => item.documentId !== docId));
    setSessionDocumentTexts((prev) => {
      const next = { ...prev };
      delete next[docId];
      return next;
    });
    if (activeDocumentId === docId) {
      setActiveDocumentId(null);
      if (activeSection === NavSection.AnalysisDetail) {
        setActiveSection(NavSection.Documents);
      }
    }
  };

  const handleAskQuestion = async (documentId: string, question: string) => {
    const targetDoc =
      activeSampleDoc && activeSampleDoc.id === documentId
        ? activeSampleDoc
        : documents.find((doc) => doc.id === documentId);

    if (!targetDoc) return;

    const assistantMsg = await askDocumentQuestion({
      document: targetDoc,
      questionText: question,
      documentText: sessionDocumentTexts[documentId],
      language,
    });

    const userMsg = {
      id: `msg-${Date.now()}-user`,
      role: 'user' as const,
      content: question.trim(),
      timestamp: new Date().toISOString(),
    };

    if (activeSampleDoc && activeSampleDoc.id === documentId) {
      setActiveSampleDoc((prev) =>
        prev
          ? {
              ...prev,
              chatMessages: [...prev.chatMessages, userMsg, assistantMsg],
            }
          : null
      );
      return;
    }

    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === documentId
          ? {
              ...doc,
              chatMessages: [...doc.chatMessages, userMsg, assistantMsg],
            }
          : doc
      )
    );
  };

  const handleClearLocalData = () => {
    clearAllLocalData();
    setDocuments([]);
    setHistory([]);
    setSessionDocumentTexts({});
    if (activeDocumentId && (!activeSampleDoc || activeSampleDoc.id !== activeDocumentId)) {
      setActiveDocumentId(null);
      if (activeSection === NavSection.AnalysisDetail) {
        setActiveSection(NavSection.Overview);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-slate-100 flex relative isolate">
      {/* Subtle ambient background depth for frosted glass surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-[18%] h-[420px] w-[520px] rounded-full bg-indigo-500/[0.07] blur-3xl" />
        <div className="absolute top-[38%] right-[8%] h-[360px] w-[420px] rounded-full bg-sky-500/[0.05] blur-3xl" />
      </div>

      <Sidebar
        language={language}
        activeSection={activeSection}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        documentCount={documents.length}
        onNavigate={handleNavigate}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopBar
          language={language}
          onLanguageChange={handleLanguageChange}
          activeSection={activeSection}
          activeDocumentName={activeDocument?.name}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewAnalysis={() => handleNavigate(NavSection.Analyze)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === NavSection.Overview && (
            <OverviewView
              language={language}
              stats={stats}
              recentDocuments={documents}
              onStartNewAnalysis={() => handleNavigate(NavSection.Analyze)}
              onOpenSample={handleOpenSample}
              onOpenDocument={handleOpenDocument}
              onNavigateToDocuments={() => handleNavigate(NavSection.Documents)}
            />
          )}

          {activeSection === NavSection.Analyze && (
            <AnalyzeDocumentView
              language={language}
              onAnalyzeFile={handleAnalyzeFile}
              onOpenSample={handleOpenSample}
            />
          )}

          {activeSection === NavSection.AnalysisDetail && activeDocument && (
            <AnalysisDashboardView
              language={language}
              document={activeDocument}
              justCompleted={
                !activeDocument.isSample && justAnalyzedDocId === activeDocument.id
              }
              onDismissCompleted={() => setJustAnalyzedDocId(null)}
              isTranslating={
                !activeDocument.isSample &&
                translatingKey === `${activeDocument.id}:${language}`
              }
              translationError={
                !activeDocument.isSample
                  ? (translationErrors[`${activeDocument.id}:${language}`] ?? null)
                  : null
              }
              onBackToDocuments={() =>
                handleNavigate(
                  activeDocument.isSample ? NavSection.Overview : NavSection.Documents
                )
              }
              onAnalyzeAnother={() => handleNavigate(NavSection.Analyze)}
              onAskQuestion={handleAskQuestion}
            />
          )}

          {activeSection === NavSection.AnalysisDetail && !activeDocument && (
            <AnalyzeDocumentView
              language={language}
              onAnalyzeFile={handleAnalyzeFile}
              onOpenSample={handleOpenSample}
            />
          )}

          {activeSection === NavSection.Documents && (
            <MyDocumentsView
              language={language}
              documents={documents}
              onOpenDocument={handleOpenDocument}
              onDeleteDocument={handleDeleteDocument}
              onStartNewAnalysis={() => handleNavigate(NavSection.Analyze)}
            />
          )}

          {activeSection === NavSection.History && (
            <HistoryView
              language={language}
              history={history}
              onOpenDocument={handleOpenDocument}
              onStartNewAnalysis={() => handleNavigate(NavSection.Analyze)}
            />
          )}

          {activeSection === NavSection.HowItWorks && (
            <HowItWorksView
              language={language}
              onStartNewAnalysis={() => handleNavigate(NavSection.Analyze)}
            />
          )}

          {activeSection === NavSection.Settings && (
            <SettingsView
              language={language}
              storedDocumentCount={documents.length}
              storedHistoryCount={history.length}
              onClearLocalData={handleClearLocalData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
