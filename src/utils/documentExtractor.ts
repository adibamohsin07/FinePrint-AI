import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { AppLanguage } from '../types/document';
import { getTranslations } from '../i18n/translations';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedDocumentResult {
  text: string;
  pageCount: number;
}

const MAX_EXTRACTED_CHARS = 350_000;

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractDocumentText(
  file: File,
  fileType: 'PDF' | 'TXT',
  language: AppLanguage = 'en'
): Promise<ExtractedDocumentResult> {
  const unreadableError = getTranslations(language).errors.unreadableText;

  if (fileType === 'TXT') {
    let rawText = '';
    try {
      rawText = await file.text();
    } catch {
      throw new Error(unreadableError);
    }

    const normalized = normalizeExtractedText(rawText);
    if (!normalized || normalized.length < 3) {
      throw new Error(unreadableError);
    }

    const boundedText =
      normalized.length > MAX_EXTRACTED_CHARS
        ? normalized.slice(0, MAX_EXTRACTED_CHARS)
        : normalized;

    const estimatedPages = Math.max(1, Math.ceil(boundedText.split(/\s+/).length / 350));
    return {
      text: boundedText,
      pageCount: estimatedPages,
    };
  }

  // Real PDF extraction via pdfjs-dist locally in the browser
  let arrayBuffer: ArrayBuffer;
  try {
    arrayBuffer = await file.arrayBuffer();
  } catch {
    throw new Error(unreadableError);
  }

  let pdfDocument: pdfjsLib.PDFDocumentProxy | null = null;
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
    });
    pdfDocument = await loadingTask.promise;

    const numPages = pdfDocument.numPages;
    if (!numPages || numPages < 1) {
      throw new Error(unreadableError);
    }

    const pageChunks: string[] = [];
    for (let pageNumber = 1; pageNumber <= numPages; pageNumber++) {
      const page = await pdfDocument.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;

      for (const item of textContent.items) {
        if (!('str' in item)) continue;
        const textItem = item;
        const y = Array.isArray(textItem.transform) ? textItem.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.trim()) {
            lines.push(currentLine.trim());
          }
          currentLine = textItem.str;
        } else {
          currentLine += (currentLine && textItem.str && !currentLine.endsWith(' ') ? ' ' : '') + textItem.str;
        }
        if (y !== null) {
          lastY = y;
        }
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }

      const pageText = normalizeExtractedText(lines.join('\n'));
      if (pageText) {
        pageChunks.push(`--- Page ${pageNumber} ---\n${pageText}`);
      }
    }

    const combinedText = normalizeExtractedText(pageChunks.join('\n\n'));
    if (!combinedText || combinedText.length < 3) {
      throw new Error(unreadableError);
    }

    const boundedText =
      combinedText.length > MAX_EXTRACTED_CHARS
        ? combinedText.slice(0, MAX_EXTRACTED_CHARS)
        : combinedText;

    return {
      text: boundedText,
      pageCount: numPages,
    };
  } catch (err) {
    if (err instanceof Error && err.message === unreadableError) {
      throw err;
    }
    throw new Error(unreadableError);
  } finally {
    if (pdfDocument) {
      await pdfDocument.cleanup().catch(() => undefined);
    }
  }
}
