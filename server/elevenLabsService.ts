import { prepareSummaryForSpeech } from '../src/utils/voiceSummary.ts';
import type { AppLanguage } from '../src/types/document.ts';

const DEFAULT_VOICE_ID = '21m00Tcm4TlvDq8ikWAM';
const FALLBACK_PREMADE_VOICES = [
  'EXAVITQu4vr4xnSDxMaL',
  '21m00Tcm4TlvDq8ikWAM',
  'pNInz6obpgDQGcFmaJgB',
  'CwhRBWXzGAHq8TQ4Fs17',
  'onwK4e9ZLuTAKqWW03F9',
];
const DEFAULT_MODEL_ID = 'eleven_multilingual_v2';
const VALID_ID_PATTERN = /^[A-Za-z0-9_-]{4,64}$/;
const resolvedFallbackVoiceCache = new Map<string, string>();
const PLACEHOLDER_KEYS = new Set([
  'MY_ELEVENLABS_API_KEY',
  'YOUR_ELEVENLABS_API_KEY',
  'ELEVENLABS_API_KEY',
  'REPLACE_ME',
]);

export type ElevenLabsErrorCode =
  | 'MISSING_API_KEY'
  | 'INVALID_API_KEY'
  | 'INVALID_VOICE_ID'
  | 'PERMISSION_ERROR'
  | 'QUOTA_EXCEEDED'
  | 'NETWORK_ERROR'
  | 'INVALID_SUMMARY'
  | 'TTS_PROVIDER_ERROR';

export class ElevenLabsServiceError extends Error {
  readonly code: ElevenLabsErrorCode;
  readonly status: number;

  constructor(code: ElevenLabsErrorCode, status: number, message: string) {
    super(message);
    this.name = 'ElevenLabsServiceError';
    this.code = code;
    this.status = status;
  }
}

export function sanitizeSecretFromText(text: string, secret?: string): string {
  let clean = text.replace(/\s+/g, ' ').trim();
  if (secret && secret.length >= 4) {
    clean = clean.split(secret).join('[REDACTED]');
  }
  clean = clean.replace(/\bsk_[A-Za-z0-9_-]{8,}\b/g, '[REDACTED]');
  return clean.slice(0, 300);
}

export function getConfiguredElevenLabsApiKey(): string | null {
  const raw = process.env.ELEVENLABS_API_KEY?.trim();
  if (!raw || PLACEHOLDER_KEYS.has(raw)) {
    return null;
  }
  return raw;
}

export function getElevenLabsVoiceId(): string {
  const configured = process.env.ELEVENLABS_VOICE_ID?.trim();
  if (!configured) {
    return DEFAULT_VOICE_ID;
  }
  if (!VALID_ID_PATTERN.test(configured)) {
    throw new ElevenLabsServiceError(
      'INVALID_VOICE_ID',
      400,
      `Invalid ELEVENLABS_VOICE_ID format ("${sanitizeSecretFromText(configured)}"). Please set a valid ElevenLabs voice ID.`
    );
  }
  return configured;
}

export function getElevenLabsModelId(): string {
  const configured = process.env.ELEVENLABS_MODEL_ID?.trim();
  if (configured && VALID_ID_PATTERN.test(configured)) {
    return configured;
  }
  return DEFAULT_MODEL_ID;
}

interface ParsedProviderError {
  providerStatus: string;
  providerMessage: string;
}

function parseElevenLabsErrorBody(rawBody: string, apiKey: string): ParsedProviderError {
  const trimmed = rawBody.trim();
  if (!trimmed) {
    return { providerStatus: '', providerMessage: '' };
  }

  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const detail = parsed?.detail;
    if (detail && typeof detail === 'object') {
      const detailObj = detail as Record<string, unknown>;
      const providerStatus =
        typeof detailObj.status === 'string' ? detailObj.status.trim() : '';
      const providerMessage =
        typeof detailObj.message === 'string'
          ? sanitizeSecretFromText(detailObj.message, apiKey)
          : '';
      return { providerStatus, providerMessage };
    }
    if (typeof detail === 'string') {
      return {
        providerStatus: '',
        providerMessage: sanitizeSecretFromText(detail, apiKey),
      };
    }
    if (typeof parsed?.message === 'string') {
      return {
        providerStatus: '',
        providerMessage: sanitizeSecretFromText(parsed.message, apiKey),
      };
    }
    if (typeof parsed?.error === 'string') {
      return {
        providerStatus: '',
        providerMessage: sanitizeSecretFromText(parsed.error, apiKey),
      };
    }
  } catch {
    // Plain text or HTML body
  }

  return {
    providerStatus: '',
    providerMessage: sanitizeSecretFromText(trimmed, apiKey),
  };
}

function classifyProviderHttpError(params: {
  httpStatus: number;
  rawBody: string;
  voiceId: string;
  apiKey: string;
  language: AppLanguage;
}): ElevenLabsServiceError {
  const { httpStatus, rawBody, voiceId, apiKey, language } = params;
  const { providerStatus, providerMessage } = parseElevenLabsErrorBody(rawBody, apiKey);
  const combinedLower = `${providerStatus} ${providerMessage}`.toLowerCase();
  const isHi = language === 'hi';

  console.error(
    `[/api/tts-summary] ElevenLabs API error: status=${httpStatus} voiceId=${voiceId} providerStatus="${providerStatus || 'none'}" detail="${providerMessage || 'empty'}"`
  );

  // 1. Quota / credit / rate limits
  if (
    httpStatus === 429 ||
    combinedLower.includes('quota') ||
    combinedLower.includes('credit') ||
    combinedLower.includes('character_limit') ||
    combinedLower.includes('rate_limit') ||
    combinedLower.includes('too_many_concurrent')
  ) {
    return new ElevenLabsServiceError(
      'QUOTA_EXCEEDED',
      429,
      isHi
        ? `ElevenLabs की सीमा या क्रेडिट समाप्त हो गए हैं (HTTP ${httpStatus})। कृपया अपना ElevenLabs कोटा जांचें।`
        : `ElevenLabs quota or rate limit reached (HTTP ${httpStatus}${providerMessage ? `: ${providerMessage}` : ''}).`
    );
  }

  // 2. Invalid Voice ID
  if (
    httpStatus === 404 ||
    combinedLower.includes('voice_not_found') ||
    combinedLower.includes('invalid_uid') ||
    (combinedLower.includes('voice') && combinedLower.includes('not found'))
  ) {
    return new ElevenLabsServiceError(
      'INVALID_VOICE_ID',
      httpStatus === 404 ? 404 : 400,
      isHi
        ? `कॉन्फ़िगर किया गया ElevenLabs Voice ID (${voiceId}) अमान्य है या उपलब्ध नहीं है।`
        : `Invalid ElevenLabs Voice ID (${voiceId}${providerMessage ? `: ${providerMessage}` : ''}).`
    );
  }

  // 3. Permission / subscription tier errors
  if (
    httpStatus === 403 ||
    httpStatus === 402 ||
    combinedLower.includes('missing_permissions') ||
    combinedLower.includes('permission') ||
    combinedLower.includes('paid_plan') ||
    combinedLower.includes('free_users') ||
    combinedLower.includes('subscription') ||
    combinedLower.includes('not_allowed')
  ) {
    return new ElevenLabsServiceError(
      'PERMISSION_ERROR',
      403,
      isHi
        ? `ElevenLabs ने इस अनुरोध की अनुमति नहीं दी (HTTP ${httpStatus}, वॉइस ${voiceId}${providerMessage ? `: ${providerMessage}` : ''})। कृपया API कुंजी अनुमतियाँ, वॉइस ID या प्लान जांचें।`
        : `ElevenLabs permission or plan error for voice ${voiceId} (HTTP ${httpStatus}${providerMessage ? `: ${providerMessage}` : ''}).`
    );
  }

  // 4. Invalid / rejected API key
  if (
    httpStatus === 401 ||
    combinedLower.includes('invalid_api_key') ||
    combinedLower.includes('unauthorized') ||
    combinedLower.includes('api key')
  ) {
    return new ElevenLabsServiceError(
      'INVALID_API_KEY',
      401,
      isHi
        ? 'ElevenLabs ने सर्वर की API कुंजी को अस्वीकार कर दिया (HTTP 401)। कृपया ELEVENLABS_API_KEY जांचें।'
        : `ElevenLabs rejected the configured API key (HTTP 401${providerMessage ? `: ${providerMessage}` : ''}).`
    );
  }

  // 5. Remaining upstream errors (400/422/5xx)
  return new ElevenLabsServiceError(
    'TTS_PROVIDER_ERROR',
    httpStatus >= 500 ? 502 : httpStatus,
    isHi
      ? `ElevenLabs ऑडियो सेवा से त्रुटि मिली (HTTP ${httpStatus})${providerMessage ? `: ${providerMessage}` : ''}`
      : `ElevenLabs returned HTTP ${httpStatus}${providerMessage ? `: ${providerMessage}` : '.'}`
  );
}

export async function synthesizeSummaryWithElevenLabs(params: {
  text: string;
  language: AppLanguage;
  fetchImpl?: typeof fetch;
}): Promise<Buffer> {
  const apiKey = getConfiguredElevenLabsApiKey();
  if (!apiKey) {
    console.error('[/api/tts-summary] Missing ELEVENLABS_API_KEY on server.');
    throw new ElevenLabsServiceError(
      'MISSING_API_KEY',
      503,
      params.language === 'hi'
        ? 'वॉइस सारांश अभी कॉन्फ़िगर नहीं किया गया है।'
        : 'Voice summary is not configured yet.'
    );
  }

  const speechText = prepareSummaryForSpeech(params.text);
  if (!speechText || speechText.length < 3) {
    throw new ElevenLabsServiceError(
      'INVALID_SUMMARY',
      400,
      params.language === 'hi'
        ? 'ऑडियो तैयार करने के लिए सारांश उपलब्ध नहीं है।'
        : 'Summary text is required to generate audio.'
    );
  }

  const explicitVoice = Boolean(process.env.ELEVENLABS_VOICE_ID?.trim());
  const configuredVoiceId = getElevenLabsVoiceId();
  const modelId = getElevenLabsModelId();
  const fetchFn = params.fetchImpl ?? fetch;

  const callTtsForVoice = async (targetVoiceId: string): Promise<Response> => {
    const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
      targetVoiceId
    )}?output_format=mp3_44100_128`;

    try {
      return await fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text: speechText,
          model_id: modelId,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
        signal: AbortSignal.timeout(25_000),
      });
    } catch (err) {
      const errName = err instanceof Error ? err.name : 'NetworkError';
      const errMessage =
        err instanceof Error ? sanitizeSecretFromText(err.message, apiKey) : 'Request failed';
      const isTimeout =
        errName === 'TimeoutError' ||
        errName === 'AbortError' ||
        errMessage.toLowerCase().includes('timeout');

      console.error(
        `[/api/tts-summary] Network failure reaching ElevenLabs: ${errName} - ${errMessage}`
      );

      throw new ElevenLabsServiceError(
        'NETWORK_ERROR',
        isTimeout ? 504 : 502,
        params.language === 'hi'
          ? `ElevenLabs से संपर्क करते समय नेटवर्क त्रुटि हुई (${errName})। कृपया पुनः प्रयास करें।`
          : `Network error reaching ElevenLabs (${errName}: ${errMessage}).`
      );
    }
  };

  // Use previously resolved accessible voice if the configured voice already required a plan fallback
  const cacheLookupKey = `${configuredVoiceId}`;
  const cachedFallback = !params.fetchImpl ? resolvedFallbackVoiceCache.get(cacheLookupKey) : undefined;
  let activeVoiceId = cachedFallback || configuredVoiceId;
  let response = await callTtsForVoice(activeVoiceId);

  // If cached fallback stopped working, retry with the originally configured voice before re-discovering
  if (!response.ok && cachedFallback) {
    resolvedFallbackVoiceCache.delete(cacheLookupKey);
    activeVoiceId = configuredVoiceId;
    response = await callTtsForVoice(activeVoiceId);
  }

  // On 402 (e.g. Free plan cannot use library voices) or 404 on an unset default voice,
  // automatically discover and use an accessible premade/account voice so TTS works cleanly.
  const shouldAttemptFallback =
    !response.ok &&
    (response.status === 402 || (!explicitVoice && response.status === 404));

  if (shouldAttemptFallback) {
    const candidateVoices: string[] = [];
    try {
      const voicesRes = await fetchFn('https://api.elevenlabs.io/v1/voices', {
        method: 'GET',
        headers: { 'xi-api-key': apiKey },
        signal: AbortSignal.timeout(10_000),
      });
      if (voicesRes.ok) {
        const voicesJson = (await voicesRes.json()) as {
          voices?: Array<{ voice_id?: string; category?: string }>;
        };
        const voices = voicesJson?.voices ?? [];
        const ownedOrPremade = voices
          .filter(
            (v) =>
              typeof v?.voice_id === 'string' &&
              (v.category === 'cloned' || v.category === 'generated' || v.category === 'premade')
          )
          .sort((a, b) => {
            const rank = (cat?: string) => (cat === 'cloned' || cat === 'generated' ? 0 : 1);
            return rank(a.category) - rank(b.category);
          })
          .map((v) => v.voice_id as string);

        for (const id of ownedOrPremade) {
          if (id !== activeVoiceId && !candidateVoices.includes(id)) {
            candidateVoices.push(id);
          }
        }
      }
    } catch {
      // Ignore /v1/voices lookup failures (e.g. key without voices_read scope)
    }

    for (const id of FALLBACK_PREMADE_VOICES) {
      if (id !== activeVoiceId && !candidateVoices.includes(id)) {
        candidateVoices.push(id);
      }
    }

    for (const fallbackId of candidateVoices.slice(0, 6)) {
      const retryRes = await callTtsForVoice(fallbackId);
      if (retryRes.ok) {
        if (!params.fetchImpl) {
          resolvedFallbackVoiceCache.set(cacheLookupKey, fallbackId);
        }
        console.warn(
          `[/api/tts-summary] Configured voice ${configuredVoiceId} returned HTTP ${response.status}; using accessible voice ${fallbackId}.`
        );
        activeVoiceId = fallbackId;
        response = retryRes;
        break;
      }
      if (retryRes.status !== 402 && retryRes.status !== 404) {
        activeVoiceId = fallbackId;
        response = retryRes;
        break;
      }
    }
  }

  if (!response.ok) {
    const rawBody = await response.text().catch(() => '');
    throw classifyProviderHttpError({
      httpStatus: response.status,
      rawBody,
      voiceId: activeVoiceId,
      apiKey,
      language: params.language,
    });
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType && !contentType.includes('audio/') && !contentType.includes('application/octet-stream')) {
    const unexpectedBody = await response.text().catch(() => '');
    const safeSnippet = sanitizeSecretFromText(unexpectedBody, apiKey);
    console.error(
      `[/api/tts-summary] Unexpected non-audio response content-type="${contentType}" body="${safeSnippet}"`
    );
    throw new ElevenLabsServiceError(
      'TTS_PROVIDER_ERROR',
      502,
      `ElevenLabs returned an unexpected response type (${contentType}).`
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = Buffer.from(arrayBuffer);
  if (audioBuffer.length === 0) {
    console.error('[/api/tts-summary] ElevenLabs returned HTTP 200 with 0 audio bytes.');
    throw new ElevenLabsServiceError(
      'TTS_PROVIDER_ERROR',
      502,
      'ElevenLabs returned an empty audio stream.'
    );
  }

  return audioBuffer;
}
