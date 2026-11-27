import { AppLanguage, DocumentRecord, HistoryEntry } from '../types/document';

const STORAGE_KEYS = {
  DOCUMENTS: 'fineprint_documents_v1',
  HISTORY: 'fineprint_history_v1',
  SIDEBAR_COLLAPSED: 'fineprint_sidebar_collapsed_v1',
  LANGUAGE: 'fineprint_language_v1',
};

export function loadLanguageFromStorage(): AppLanguage {
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.LANGUAGE);
    return val === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguageToStorage(language: AppLanguage): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
  } catch {
    // Ignore storage write failures
  }
}

export function loadDocumentsFromStorage(): DocumentRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDocumentsToStorage(documents: DocumentRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
  } catch {
    // Storage quota exceeded or unavailable; keep in-memory state working
  }
}

export function loadHistoryFromStorage(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryToStorage(history: HistoryEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch {
    // Ignore storage write failures cleanly
  }
}

export function loadSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true';
  } catch {
    return false;
  }
}

export function saveSidebarCollapsed(collapsed: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(collapsed));
  } catch {
    // Ignore storage write failures
  }
}

export function clearAllLocalData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.DOCUMENTS);
    window.localStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch {
    // Ignore storage clear errors
  }
}
