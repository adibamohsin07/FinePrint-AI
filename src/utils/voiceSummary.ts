import type { AppLanguage } from '../types/document.ts';

/**
 * Cap speech synthesis to ~30–60 seconds of natural narration (~140–170 words)
 * to keep audio responsive and prevent excessive TTS credit consumption.
 */
export const MAX_VOICE_SUMMARY_CHARS = 950;

export function prepareSummaryForSpeech(summary: string): string {
  const normalized = summary.replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (normalized.length <= MAX_VOICE_SUMMARY_CHARS) {
    return normalized;
  }

  const slice = normalized.slice(0, MAX_VOICE_SUMMARY_CHARS);
  const sentenceEndMatches = [...slice.matchAll(/[.।!?](?=\s|$)/g)];
  const lastSentenceEnd =
    sentenceEndMatches.length > 0
      ? sentenceEndMatches[sentenceEndMatches.length - 1].index
      : undefined;

  if (typeof lastSentenceEnd === 'number' && lastSentenceEnd >= Math.floor(MAX_VOICE_SUMMARY_CHARS * 0.55)) {
    return slice.slice(0, lastSentenceEnd + 1).trim();
  }

  const lastSpace = slice.lastIndexOf(' ');
  if (lastSpace > Math.floor(MAX_VOICE_SUMMARY_CHARS * 0.5)) {
    return `${slice.slice(0, lastSpace).trim()}...`;
  }

  return slice.trim();
}

export function buildVoiceCacheKey(summary: string, language: AppLanguage): string {
  const prepared = prepareSummaryForSpeech(summary);
  if (!prepared) return '';
  return `${language}:${prepared}`;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
