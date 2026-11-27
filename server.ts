import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyzeDocumentWithGemini,
  askFinePrintWithGemini,
  translateAnalysisWithGemini,
} from './server/geminiService.ts';
import {
  ElevenLabsServiceError,
  synthesizeSummaryWithElevenLabs,
} from './server/elevenLabsService.ts';
import {
  MALFORMED_ANALYSIS_ERROR,
  parseGeminiAnalysisJson,
} from './src/utils/geminiParser.ts';

import type { AppLanguage } from './src/types/document.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_TEXT_LENGTH = 360_000;

function parseLanguage(value: unknown): AppLanguage {
  return value === 'hi' ? 'hi' : 'en';
}

function formatApiError(err: unknown, language: AppLanguage): { status: number; message: string } {
  const isHi = language === 'hi';
  const genericFailure = isHi
    ? 'हम विश्लेषण पूरा नहीं कर सके। कृपया पुनः प्रयास करें।'
    : MALFORMED_ANALYSIS_ERROR;

  if (!(err instanceof Error)) {
    return { status: 500, message: genericFailure };
  }

  const msg = err.message || '';
  const lower = msg.toLowerCase();

  if (msg === MALFORMED_ANALYSIS_ERROR) {
    return { status: 502, message: genericFailure };
  }
  if (lower.includes('api key') || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return {
      status: 403,
      message: isHi
        ? 'कॉन्फ़िगर की गई API कुंजी के साथ Gemini से संपर्क नहीं हो सका। कृपया Settings > Secrets में GEMINI_API_KEY जांचें।'
        : 'Unable to reach Gemini with the configured API key. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: isHi
        ? 'Gemini API की सीमा या कोटा समाप्त हो गया है। कृपया कुछ क्षण प्रतीक्षा करें और पुनः प्रयास करें।'
        : 'Gemini API rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (
    lower.includes('503') ||
    lower.includes('504') ||
    lower.includes('unavailable') ||
    lower.includes('deadline_exceeded')
  ) {
    return {
      status: 503,
      message: isHi
        ? 'विश्लेषण सेवा पर अभी अस्थायी रूप से अधिक अनुरोध हैं। कृपया कुछ क्षण बाद पुनः प्रयास करें।'
        : 'The analysis service is experiencing temporary high demand. Please try again in a few moments.',
    };
  }

  return {
    status: 502,
    message: genericFailure,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const language = parseLanguage(body?.language);
    try {
      const documentText = typeof body?.documentText === 'string' ? body.documentText.trim() : '';
      const fileName = typeof body?.fileName === 'string' ? body.fileName.trim().slice(0, 200) : undefined;
      const categoryHint = typeof body?.categoryHint === 'string' ? body.categoryHint.trim().slice(0, 100) : undefined;

      if (!documentText || documentText.length < 3) {
        res.status(400).json({
          error:
            language === 'hi'
              ? 'हम इस दस्तावेज़ से पढ़ने योग्य टेक्स्ट नहीं निकाल सके। कृपया कोई अन्य PDF या TXT फ़ाइल आज़माएँ।'
              : "We couldn't extract readable text from this document. Please try another PDF or TXT file.",
        });
        return;
      }

      const boundedText =
        documentText.length > MAX_TEXT_LENGTH
          ? documentText.slice(0, MAX_TEXT_LENGTH)
          : documentText;

      const analysis = await analyzeDocumentWithGemini({
        documentText: boundedText,
        fileName,
        categoryHint,
        language,
      });

      res.json({ analysis });
    } catch (err) {
      console.error('[/api/analyze] failed:', err instanceof Error ? err.name : 'Error');
      const formatted = formatApiError(err, language);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ask', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const language = parseLanguage(body?.language);
    try {
      const documentText = typeof body?.documentText === 'string' ? body.documentText.trim() : '';
      const documentName = typeof body?.documentName === 'string' ? body.documentName.trim().slice(0, 200) : 'Uploaded Document';
      const question = typeof body?.question === 'string' ? body.question.trim() : '';

      if (!documentText || documentText.length < 3) {
        res.status(400).json({
          error:
            language === 'hi'
              ? 'इस सत्र के लिए दस्तावेज़ टेक्स्ट उपलब्ध नहीं है। प्रश्न पूछने के लिए कृपया दस्तावेज़ को फिर से अपलोड करें।'
              : 'Document text is unavailable for this session. Please re-upload the document to ask questions.',
        });
        return;
      }

      if (!question || question.length > 1000) {
        res.status(400).json({
          error:
            language === 'hi'
              ? 'कृपया एक संक्षिप्त प्रश्न लिखें (अधिकतम 1,000 अक्षर)।'
              : 'Please enter a concise question (up to 1,000 characters).',
        });
        return;
      }

      const boundedText =
        documentText.length > MAX_TEXT_LENGTH
          ? documentText.slice(0, MAX_TEXT_LENGTH)
          : documentText;

      const answer = await askFinePrintWithGemini({
        documentText: boundedText,
        documentName,
        question,
        language,
      });

      res.json({ answer });
    } catch (err) {
      console.error('[/api/ask] failed:', err instanceof Error ? err.name : 'Error');
      const formatted = formatApiError(err, language);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/translate-analysis', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const language = parseLanguage(body?.language);
    try {
      const rawAnalysis = body?.analysis;
      if (!rawAnalysis || typeof rawAnalysis !== 'object') {
        res.status(400).json({
          error:
            language === 'hi'
              ? 'अनुवाद करने के लिए मान्य विश्लेषण डेटा उपलब्ध नहीं है।'
              : 'Valid analysis data is required for translation.',
        });
        return;
      }

      const validatedAnalysis = parseGeminiAnalysisJson(JSON.stringify(rawAnalysis));
      const translatedAnalysis = await translateAnalysisWithGemini({
        analysis: validatedAnalysis,
        targetLanguage: language,
      });

      res.json({ analysis: translatedAnalysis });
    } catch (err) {
      console.error('[/api/translate-analysis] failed:', err instanceof Error ? err.name : 'Error');
      const formatted = formatApiError(err, language);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/tts-summary', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const language = parseLanguage(body?.language);
    try {
      const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!rawText || rawText.length < 3) {
        res.status(400).json({
          code: 'INVALID_SUMMARY',
          error:
            language === 'hi'
              ? 'ऑडियो तैयार करने के लिए सारांश उपलब्ध नहीं है।'
              : 'Summary text is required to generate audio.',
        });
        return;
      }

      // Cost and scope safeguard: reject oversized payloads (never synthesize full documents)
      if (rawText.length > 5000) {
        res.status(400).json({
          code: 'SUMMARY_TOO_LONG',
          error:
            language === 'hi'
              ? 'वॉइस सारांश केवल संक्षिप्त दस्तावेज़ सारांश के लिए सीमित है।'
              : 'Voice synthesis is limited to short document summaries.',
        });
        return;
      }

      const audioBuffer = await synthesizeSummaryWithElevenLabs({
        text: rawText,
        language,
      });

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(audioBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.send(audioBuffer);
    } catch (err) {
      if (err instanceof ElevenLabsServiceError) {
        res.status(err.status).json({
          code: err.code,
          error: err.message,
        });
        return;
      }
      const errName = err instanceof Error ? err.name : 'Error';
      const errMsg = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('[/api/tts-summary] unexpected failure:', errName, errMsg);
      res.status(502).json({
        code: 'TTS_PROVIDER_ERROR',
        error: `Audio generation failed (${errName}: ${errMsg}).`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FinePrint server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FinePrint server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
