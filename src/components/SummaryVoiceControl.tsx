import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Pause, Play, Volume2 } from 'lucide-react';
import { AppLanguage } from '../types/document';
import { getTranslations } from '../i18n/translations';
import { generateSummaryAudioBlob } from '../services/voiceService';
import {
  buildVoiceCacheKey,
  formatAudioTime,
  prepareSummaryForSpeech,
} from '../utils/voiceSummary';

interface SummaryVoiceControlProps {
  summary: string;
  language: AppLanguage;
  disabled?: boolean;
}

export function SummaryVoiceControl({
  summary,
  language,
  disabled = false,
}: SummaryVoiceControlProps) {
  const t = getTranslations(language);
  const preparedSummary = prepareSummaryForSpeech(summary);
  const cacheKey = buildVoiceCacheKey(summary, language);
  const isSummaryEmpty = preparedSummary.length === 0;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const activeKeyRef = useRef<string>(cacheKey);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Stop active playback and sync cached audio URL whenever summary or language changes
  useEffect(() => {
    activeKeyRef.current = cacheKey;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMessage(null);

    const cachedUrl = cacheKey ? audioCacheRef.current.get(cacheKey) ?? null : null;
    setAudioUrl(cachedUrl);

    if (audio) {
      if (cachedUrl) {
        audio.src = cachedUrl;
      } else {
        audio.removeAttribute('src');
        audio.load();
      }
    }
  }, [cacheKey]);

  // Revoke all created object URLs on component unmount
  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  const playUrl = async (url: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.src !== url) {
      audio.src = url;
    }
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleListenOrPlay = async () => {
    if (disabled || isSummaryEmpty || isGenerating) return;
    setErrorMessage(null);

    const existingUrl = cacheKey ? audioCacheRef.current.get(cacheKey) : undefined;
    if (existingUrl) {
      setAudioUrl(existingUrl);
      await playUrl(existingUrl);
      return;
    }

    const requestKey = cacheKey;
    setIsGenerating(true);
    try {
      const blob = await generateSummaryAudioBlob({
        summary: preparedSummary,
        language,
      });

      const objectUrl = URL.createObjectURL(blob);
      audioCacheRef.current.set(requestKey, objectUrl);

      // Only bind and start playback if the user is still viewing the same summary/language
      if (activeKeyRef.current === requestKey) {
        setAudioUrl(objectUrl);
        await playUrl(objectUrl);
      }
    } catch (err) {
      if (activeKeyRef.current === requestKey) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : t.analysisDashboard.voiceGenerateError;
        setErrorMessage(message);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  };

  const showDuration = duration > 0 && Number.isFinite(duration);

  return (
    <div className="space-y-2">
      <audio
        ref={audioRef}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration)) {
            setDuration(el.duration);
          }
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onError={(e) => {
          const el = e.currentTarget;
          if (!el.getAttribute('src')) return;
          setIsPlaying(false);
          const mediaErr = el.error;
          const errDetail = mediaErr ? ` (code ${mediaErr.code})` : '';
          setErrorMessage(
            language === 'hi'
              ? `ऑडियो चलाने में समस्या आई${errDetail}। कृपया पुनः प्रयास करें।`
              : `Unable to play the generated audio${errDetail}. Please try again.`
          );
        }}
      />

      {!audioUrl ? (
        <button
          type="button"
          data-testid="listen-summary-btn"
          onClick={handleListenOrPlay}
          disabled={disabled || isSummaryEmpty || isGenerating}
          aria-busy={isGenerating}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.09] hover:text-white border border-white/[0.12] hover:border-white/[0.2] active:scale-[0.98] transition-all duration-150 whitespace-nowrap disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin shrink-0" aria-hidden="true" />
              <span>{t.analysisDashboard.generatingAudioBtn}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
              <span>{t.analysisDashboard.listenToSummaryBtn}</span>
            </>
          )}
        </button>
      ) : (
        <div
          data-testid="summary-audio-controls"
          className="inline-flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            data-testid="play-summary-btn"
            onClick={handleListenOrPlay}
            disabled={disabled || isPlaying}
            aria-pressed={isPlaying}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              isPlaying
                ? 'bg-sky-500/15 border-sky-400/35 text-sky-200'
                : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.14] hover:border-white/[0.22] text-slate-100 active:scale-[0.98]'
            }`}
          >
            <Play className="w-3 h-3 text-sky-400 shrink-0" aria-hidden="true" />
            <span>
              {isPlaying
                ? t.analysisDashboard.playingSummaryBtn
                : t.analysisDashboard.playSummaryBtn}
            </span>
          </button>

          <button
            type="button"
            data-testid="pause-summary-btn"
            onClick={handlePause}
            disabled={!isPlaying}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.12] hover:border-white/[0.2] text-slate-200 active:scale-[0.98] transition-all duration-150 whitespace-nowrap disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <Pause className="w-3 h-3 text-slate-300 shrink-0" aria-hidden="true" />
            <span>{t.analysisDashboard.pauseAudioBtn}</span>
          </button>

          {showDuration && (
            <span className="px-1.5 text-[11px] font-mono tabular-nums text-slate-400 whitespace-nowrap">
              {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
            </span>
          )}
        </div>
      )}

      {errorMessage && (
        <p
          role="alert"
          data-testid="voice-summary-error"
          className="inline-flex items-center gap-1.5 text-xs text-rose-300"
        >
          <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
}
