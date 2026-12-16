import type {
  AppSettings,
  DialogueSession,
  NativeLanguage,
  SavedWord,
  SourceLanguage,
  WordTranslation,
} from '../types';

const KEYS = {
  settings: 'takt_settings_v1',
  sessions: 'takt_sessions_v1',
  words: 'takt_words_v1',
  wordCache: 'takt_word_cache_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  nativeLang: 'ru',
  translateFrom: 'en',
  translateTo: 'ru',
  tapTranslateEnabled: true,
  level: 'B1',
  showPhonetic: true,
  autoSpeak: false,
  hasTappedWord: false,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

export function loadSettings(): AppSettings {
  const stored = safeRead<Partial<AppSettings>>(KEYS.settings, {});
  const nativeLang = stored.nativeLang ?? DEFAULT_SETTINGS.nativeLang;
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    nativeLang,
    translateFrom: stored.translateFrom ?? 'en',
    translateTo: stored.translateTo ?? nativeLang,
    tapTranslateEnabled: stored.tapTranslateEnabled ?? true,
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadSessions(): DialogueSession[] {
  const list = safeRead<DialogueSession[]>(KEYS.sessions, []);
  if (!Array.isArray(list)) return [];
  return list.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
}

export function saveSessions(sessions: DialogueSession[]): void {
  safeWrite(KEYS.sessions, sessions.slice(0, 40));
}

export function loadSavedWords(): SavedWord[] {
  const list = safeRead<SavedWord[]>(KEYS.words, []);
  if (!Array.isArray(list)) return [];
  return list.sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0));
}

export function saveSavedWords(words: SavedWord[]): void {
  safeWrite(KEYS.words, words.slice(0, 500));
}

function hashSentence(text: string): string {
  let hash = 0;
  const clean = text.trim().toLowerCase().slice(0, 200);
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) | 0;
  }
  return String(hash);
}

export function makeWordCacheKey(
  sourceLang: SourceLanguage,
  targetLang: NativeLanguage,
  word: string,
  sentence: string,
): string {
  return `${sourceLang}>${targetLang}:${word.trim().toLowerCase()}:${hashSentence(sentence)}`;
}

export function getCachedWordTranslation(
  sourceLang: SourceLanguage,
  targetLang: NativeLanguage,
  word: string,
  sentence: string,
): WordTranslation | null {
  const cache = safeRead<Record<string, WordTranslation>>(KEYS.wordCache, {});
  const exact = cache[makeWordCacheKey(sourceLang, targetLang, word, sentence)];
  return exact ?? null;
}

export function setCachedWordTranslation(
  sourceLang: SourceLanguage,
  targetLang: NativeLanguage,
  word: string,
  sentence: string,
  data: WordTranslation,
): void {
  const cache = safeRead<Record<string, WordTranslation>>(KEYS.wordCache, {});
  const keys = Object.keys(cache);
  if (keys.length > 250) {
    for (const k of keys.slice(0, 80)) {
      delete cache[k];
    }
  }
  cache[makeWordCacheKey(sourceLang, targetLang, word, sentence)] = data;
  safeWrite(KEYS.wordCache, cache);
}
