import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ElevenLabsServiceError,
  getElevenLabsModelId,
  getElevenLabsVoiceId,
  sanitizeSecretFromText,
  synthesizeSummaryWithElevenLabs,
} from './elevenLabsService.ts';

test('getElevenLabsVoiceId and getElevenLabsModelId fall back to defaults and reject malformed voice IDs', () => {
  const prevVoice = process.env.ELEVENLABS_VOICE_ID;
  const prevModel = process.env.ELEVENLABS_MODEL_ID;
  try {
    delete process.env.ELEVENLABS_VOICE_ID;
    delete process.env.ELEVENLABS_MODEL_ID;
    assert.equal(getElevenLabsVoiceId(), '21m00Tcm4TlvDq8ikWAM');
    assert.equal(getElevenLabsModelId(), 'eleven_multilingual_v2');

    process.env.ELEVENLABS_VOICE_ID = 'EXAVITQu4vr4xnSDxMaL';
    process.env.ELEVENLABS_MODEL_ID = 'eleven_flash_v2_5';
    assert.equal(getElevenLabsVoiceId(), 'EXAVITQu4vr4xnSDxMaL');
    assert.equal(getElevenLabsModelId(), 'eleven_flash_v2_5');

    process.env.ELEVENLABS_VOICE_ID = '../../admin?x=1';
    assert.throws(() => getElevenLabsVoiceId(), (err: unknown) => {
      return err instanceof ElevenLabsServiceError && err.code === 'INVALID_VOICE_ID' && err.status === 400;
    });
  } finally {
    if (prevVoice === undefined) delete process.env.ELEVENLABS_VOICE_ID;
    else process.env.ELEVENLABS_VOICE_ID = prevVoice;
    if (prevModel === undefined) delete process.env.ELEVENLABS_MODEL_ID;
    else process.env.ELEVENLABS_MODEL_ID = prevModel;
  }
});

test('synthesizeSummaryWithElevenLabs throws MISSING_API_KEY when ELEVENLABS_API_KEY is missing or placeholder', async () => {
  const prevKey = process.env.ELEVENLABS_API_KEY;
  try {
    delete process.env.ELEVENLABS_API_KEY;
    await assert.rejects(
      () => synthesizeSummaryWithElevenLabs({ text: 'Sample summary.', language: 'en' }),
      (err: unknown) =>
        err instanceof ElevenLabsServiceError &&
        err.code === 'MISSING_API_KEY' &&
        err.status === 503
    );

    process.env.ELEVENLABS_API_KEY = 'MY_ELEVENLABS_API_KEY';
    await assert.rejects(
      () => synthesizeSummaryWithElevenLabs({ text: 'Sample summary.', language: 'en' }),
      (err: unknown) =>
        err instanceof ElevenLabsServiceError &&
        err.code === 'MISSING_API_KEY' &&
        err.status === 503
    );
  } finally {
    if (prevKey === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = prevKey;
  }
});

test('synthesizeSummaryWithElevenLabs sends correct endpoint, headers, and summary payload for English and Hindi', async () => {
  const prevKey = process.env.ELEVENLABS_API_KEY;
  const prevVoice = process.env.ELEVENLABS_VOICE_ID;
  try {
    process.env.ELEVENLABS_API_KEY = 'sk_test_secret_123456';
    process.env.ELEVENLABS_VOICE_ID = '21m00Tcm4TlvDq8ikWAM';

    const calls: Array<{ url: string; init: RequestInit }> = [];
    const mockFetch: typeof fetch = async (input, init = {}) => {
      calls.push({ url: String(input), init });
      return new Response(new Uint8Array([0xff, 0xfb, 0x90, 0x00]), {
        status: 200,
        headers: { 'content-type': 'audio/mpeg' },
      });
    };

    const enAudio = await synthesizeSummaryWithElevenLabs({
      text: 'This rental lease includes a two-month break fee.',
      language: 'en',
      fetchImpl: mockFetch,
    });
    assert.equal(enAudio.length, 4);

    const hiAudio = await synthesizeSummaryWithElevenLabs({
      text: 'इस किराया समझौते में समय से पहले समाप्त करने पर दो महीने का शुल्क है।',
      language: 'hi',
      fetchImpl: mockFetch,
    });
    assert.equal(hiAudio.length, 4);

    assert.equal(calls.length, 2);
    assert.equal(
      calls[0].url,
      'https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM?output_format=mp3_44100_128'
    );
    assert.equal(calls[0].init.method, 'POST');
    const headers = calls[0].init.headers as Record<string, string>;
    assert.equal(headers['xi-api-key'], 'sk_test_secret_123456');
    assert.equal(headers['Content-Type'], 'application/json');
    assert.equal(headers['Accept'], 'audio/mpeg');

    const enBody = JSON.parse(String(calls[0].init.body));
    assert.equal(enBody.text, 'This rental lease includes a two-month break fee.');
    assert.equal(enBody.model_id, 'eleven_multilingual_v2');

    const hiBody = JSON.parse(String(calls[1].init.body));
    assert.equal(
      hiBody.text,
      'इस किराया समझौते में समय से पहले समाप्त करने पर दो महीने का शुल्क है।'
    );
  } finally {
    if (prevKey === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = prevKey;
    if (prevVoice === undefined) delete process.env.ELEVENLABS_VOICE_ID;
    else process.env.ELEVENLABS_VOICE_ID = prevVoice;
  }
});

test('synthesizeSummaryWithElevenLabs classifies invalid API key, invalid voice ID, permission, quota, and network errors separately without exposing secrets', async () => {
  const prevKey = process.env.ELEVENLABS_API_KEY;
  const secretKey = 'sk_super_secret_key_value_999';
  try {
    process.env.ELEVENLABS_API_KEY = secretKey;

    const makeJsonFetch = (status: number, body: unknown): typeof fetch => async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json' },
      });

    // 401 Invalid API Key (even if provider echoes key, message must redact it)
    await assert.rejects(
      () =>
        synthesizeSummaryWithElevenLabs({
          text: 'Summary text.',
          language: 'en',
          fetchImpl: makeJsonFetch(401, {
            detail: { status: 'invalid_api_key', message: `Invalid API key ${secretKey}` },
          }),
        }),
      (err: unknown) =>
        err instanceof ElevenLabsServiceError &&
        err.code === 'INVALID_API_KEY' &&
        err.status === 401 &&
        !err.message.includes(secretKey)
    );

    // 404 Invalid Voice ID
    await assert.rejects(
      () =>
        synthesizeSummaryWithElevenLabs({
          text: 'Summary text.',
          language: 'en',
          fetchImpl: makeJsonFetch(404, {
            detail: { status: 'voice_not_found', message: 'Voice was not found' },
          }),
        }),
      (err: unknown) =>
        err instanceof ElevenLabsServiceError &&
        err.code === 'INVALID_VOICE_ID' &&
        err.status === 404
    );

    // 403 Permission error
    await assert.rejects(
      () =>
        synthesizeSummaryWithElevenLabs({
          text: 'Summary text.',
          language: 'en',
          fetchImpl: makeJsonFetch(403, {
            detail: { status: 'missing_permissions', message: 'Missing text_to_speech permission' },
          }),
        }),
      (err: unknown) =>
        err instanceof ElevenLabsServiceError &&
        err.code === 'PERMISSION_ERROR' &&
        err.status === 403
    );

    // 429 Quota error
    await assert.rejects(
      () =>
        synthesizeSummaryWithElevenLabs({
          text: 'Summary text.',
          language: 'en',
          fetchImpl: makeJsonFetch(429, {
            detail: { status: 'quota_exceeded', message: 'Character quota exceeded' },
          }),
        }),
      (err: unknown) =>
        err instanceof ElevenLabsServiceError &&
        err.code === 'QUOTA_EXCEEDED' &&
        err.status === 429
    );

    // Network failure
    await assert.rejects(
      () =>
        synthesizeSummaryWithElevenLabs({
          text: 'Summary text.',
          language: 'en',
          fetchImpl: async () => {
            throw new TypeError(`fetch failed using ${secretKey}`);
          },
        }),
      (err: unknown) =>
        err instanceof ElevenLabsServiceError &&
        err.code === 'NETWORK_ERROR' &&
        err.status === 502 &&
        !err.message.includes(secretKey)
    );

    assert.equal(sanitizeSecretFromText(`key=${secretKey}`, secretKey), 'key=[REDACTED]');
  } finally {
    if (prevKey === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = prevKey;
  }
});

test('synthesizeSummaryWithElevenLabs falls back to accessible premade voice on 402 even when ELEVENLABS_VOICE_ID points to a library voice', async () => {
  const prevKey = process.env.ELEVENLABS_API_KEY;
  const prevVoice = process.env.ELEVENLABS_VOICE_ID;
  try {
    process.env.ELEVENLABS_API_KEY = 'sk_test_fallback_12345';
    process.env.ELEVENLABS_VOICE_ID = 'HH8sIQq8WOcER3Nu118i';

    const visited: string[] = [];
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      visited.push(url);
      if (url.includes('/v1/voices')) {
        return new Response(
          JSON.stringify({
            voices: [{ voice_id: 'premade_voice_ok_123', category: 'premade' }],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      if (url.includes('HH8sIQq8WOcER3Nu118i')) {
        return new Response(
          JSON.stringify({
            detail: { status: 'payment_required', message: 'Free users cannot use library voices' },
          }),
          { status: 402, headers: { 'content-type': 'application/json' } }
        );
      }
      return new Response(new Uint8Array([0xff, 0xfb, 0x90, 0x00]), {
        status: 200,
        headers: { 'content-type': 'audio/mpeg' },
      });
    };

    const audio = await synthesizeSummaryWithElevenLabs({
      text: 'Summary text for fallback test.',
      language: 'en',
      fetchImpl: mockFetch,
    });
    assert.equal(audio.length, 4);
    assert.ok(visited.some((u) => u.includes('HH8sIQq8WOcER3Nu118i')));
    assert.ok(visited.some((u) => u.includes('premade_voice_ok_123')));
  } finally {
    if (prevKey === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = prevKey;
    if (prevVoice === undefined) delete process.env.ELEVENLABS_VOICE_ID;
    else process.env.ELEVENLABS_VOICE_ID = prevVoice;
  }
});

