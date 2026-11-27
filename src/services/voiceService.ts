import { AppLanguage } from '../types/document';
import { getTranslations } from '../i18n/translations';
import { prepareSummaryForSpeech } from '../utils/voiceSummary';

export async function generateSummaryAudioBlob(params: {
  summary: string;
  language: AppLanguage;
}): Promise<Blob> {
  const { summary, language } = params;
  const t = getTranslations(language);
  const preparedText = prepareSummaryForSpeech(summary);

  if (!preparedText) {
    throw new Error(
      language === 'hi'
        ? 'ऑडियो तैयार करने के लिए सारांश उपलब्ध नहीं है।'
        : 'Summary text is required to generate audio.'
    );
  }

  let response: Response;
  try {
    response = await fetch('/api/tts-summary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: preparedText,
        language,
      }),
    });
  } catch (err) {
    const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
    throw new Error(
      language === 'hi'
        ? `FinePrint ऑडियो सर्वर से संपर्क नहीं हो सका${detail}। कृपया पुनः प्रयास करें।`
        : `Unable to reach the FinePrint audio server${detail}. Please try again.`
    );
  }

  if (!response.ok) {
    let errorCode: string | undefined;
    let serverErrorMessage: string | undefined;
    try {
      const payload = (await response.json()) as { code?: unknown; error?: unknown };
      if (typeof payload?.code === 'string') {
        errorCode = payload.code;
      }
      if (typeof payload?.error === 'string' && payload.error.trim().length > 0) {
        serverErrorMessage = payload.error.trim();
      }
    } catch {
      // Non-JSON error response falls through to HTTP status message
    }

    if (errorCode === 'MISSING_API_KEY') {
      throw new Error(t.analysisDashboard.voiceNotConfiguredError);
    }

    if (serverErrorMessage) {
      throw new Error(serverErrorMessage);
    }

    throw new Error(`${t.analysisDashboard.voiceGenerateError} (HTTP ${response.status})`);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType && !contentType.startsWith('audio/') && !contentType.includes('application/octet-stream')) {
    throw new Error(
      language === 'hi'
        ? `सर्वर से अमान्य ऑडियो प्रकार प्राप्त हुआ (${contentType})।`
        : `Server returned an unexpected audio format (${contentType}).`
    );
  }

  const audioBlob = await response.blob();
  if (!audioBlob || audioBlob.size === 0) {
    throw new Error(
      language === 'hi'
        ? 'सर्वर से खाली ऑडियो फ़ाइल प्राप्त हुई।'
        : 'Server returned an empty audio file.'
    );
  }

  return audioBlob;
}
