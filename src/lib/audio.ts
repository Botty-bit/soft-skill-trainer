import { fetchTtsApi } from './api';
import type { VoiceName } from '../types';

const ttsCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let activeId: string | null = null;
let currentListener: ((id: string | null, status: 'idle' | 'loading' | 'playing') => void) | null = null;

function notify(id: string | null, status: 'idle' | 'loading' | 'playing') {
  currentListener?.(id, status);
}

export function stopAllAudio() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors.
    }
  }
  activeId = null;
  notify(null, 'idle');
}

function pickVoiceForLocale(locale = 'en-US'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const prefix = locale.split('-')[0].toLowerCase();
  const exactLower = locale.toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === exactLower && /natural|samantha|google|aria|siri|milena|yuri/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase() === exactLower) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
    null
  );
}

export function speakWithBrowser(text: string, onEnd?: () => void, locale = 'en-US'): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = 0.92;
    const voice = pickVoiceForLocale(locale);
    if (voice) utterance.voice = voice;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function speakWordQuick(word: string, locale = 'en-US') {
  stopAllAudio();
  const started = speakWithBrowser(word, undefined, locale);
  if (!started) {
    void toggleSpeakMessage(`word:${word}`, word, 'Kore');
  }
}

export async function toggleSpeakMessage(
  id: string,
  text: string,
  voice: VoiceName,
  onState?: (playingId: string | null, status: 'idle' | 'loading' | 'playing') => void,
): Promise<void> {
  if (onState) currentListener = onState;

  if (activeId === id) {
    stopAllAudio();
    return;
  }

  stopAllAudio();
  activeId = id;

  const cacheKey = `${voice}:${text}`;
  const cached = ttsCache.get(cacheKey);

  const playDataUrl = (url: string) => {
    if (activeId !== id) return;
    const audio = new Audio(url);
    activeAudio = audio;
    notify(id, 'playing');
    audio.onended = () => {
      if (activeId === id) {
        activeAudio = null;
        activeId = null;
        notify(null, 'idle');
      }
    };
    audio.onerror = () => {
      if (activeId === id) {
        activeAudio = null;
        const ok = speakWithBrowser(text, () => {
          if (activeId === id) {
            activeId = null;
            notify(null, 'idle');
          }
        });
        if (!ok) {
          activeId = null;
          notify(null, 'idle');
        }
      }
    };
    audio.play().catch(() => {
      if (activeId === id) {
        activeAudio = null;
        const ok = speakWithBrowser(text, () => {
          if (activeId === id) {
            activeId = null;
            notify(null, 'idle');
          }
        });
        if (!ok) {
          activeId = null;
          notify(null, 'idle');
        }
      }
    });
  };

  if (cached) {
    playDataUrl(cached);
    return;
  }

  notify(id, 'loading');
  try {
    const { audioBase64, mimeType } = await fetchTtsApi({ text, voice });
    if (activeId !== id) return;
    const dataUrl = `data:${mimeType};base64,${audioBase64}`;
    if (ttsCache.size > 40) {
      const firstKey = ttsCache.keys().next().value;
      if (firstKey) ttsCache.delete(firstKey);
    }
    ttsCache.set(cacheKey, dataUrl);
    playDataUrl(dataUrl);
  } catch {
    if (activeId !== id) return;
    notify(id, 'playing');
    const ok = speakWithBrowser(text, () => {
      if (activeId === id) {
        activeId = null;
        notify(null, 'idle');
      }
    });
    if (!ok) {
      activeId = null;
      notify(null, 'idle');
    }
  }
}

export function setAudioListener(
  listener: ((id: string | null, status: 'idle' | 'loading' | 'playing') => void) | null,
) {
  currentListener = listener;
}
