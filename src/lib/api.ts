import type {
  EnglishLevel,
  HintResponse,
  MessageFeedback,
  NativeLanguage,
  ScenarioCategory,
  SessionSummary,
  SourceLanguage,
  VoiceName,
  WordTranslation,
} from '../types';

async function postJson<T>(url: string, body: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }

  return payload as T;
}

export interface StartDialogueResponse {
  opening: string;
  translation: string;
  goal: string;
}

export function startDialogueApi(params: {
  scenarioTitle: string;
  scenarioContext: string;
  partnerName: string;
  partnerRole: string;
  category: ScenarioCategory;
  level: EnglishLevel;
  nativeLang: NativeLanguage;
}): Promise<StartDialogueResponse> {
  return postJson<StartDialogueResponse>('/api/dialogue/start', params);
}

export interface ReplyDialogueResponse {
  reply: string;
  replyTranslation: string;
  feedback: MessageFeedback;
}

export function replyDialogueApi(params: {
  scenarioContext: string;
  partnerName: string;
  partnerRole: string;
  category: ScenarioCategory;
  level: EnglishLevel;
  nativeLang: NativeLanguage;
  history: Array<{ role: 'partner' | 'user'; text: string }>;
  userMessage: string;
}): Promise<ReplyDialogueResponse> {
  return postJson<ReplyDialogueResponse>('/api/dialogue/reply', params);
}

export function getHintApi(params: {
  scenarioContext: string;
  partnerRole: string;
  category: ScenarioCategory;
  level: EnglishLevel;
  nativeLang: NativeLanguage;
  history: Array<{ role: 'partner' | 'user'; text: string }>;
}): Promise<HintResponse> {
  return postJson<HintResponse>('/api/dialogue/hint', params);
}

export function getSummaryApi(params: {
  scenarioTitle: string;
  scenarioContext: string;
  category: ScenarioCategory;
  level: EnglishLevel;
  nativeLang: NativeLanguage;
  history: Array<{ role: 'partner' | 'user'; text: string }>;
}): Promise<SessionSummary> {
  return postJson<SessionSummary>('/api/dialogue/summary', params);
}

export function translateWordApi(
  params: {
    word: string;
    sentence: string;
    sourceLang: SourceLanguage;
    targetLang: NativeLanguage;
  },
  signal?: AbortSignal,
): Promise<WordTranslation> {
  return postJson<WordTranslation>('/api/translate-word', params, signal);
}

export function fetchTtsApi(params: {
  text: string;
  voice?: VoiceName;
}): Promise<{ audioBase64: string; mimeType: string }> {
  return postJson<{ audioBase64: string; mimeType: string }>('/api/tts', params);
}

export function transcribeAudioApi(params: {
  audioBase64: string;
  mimeType: string;
}): Promise<{ text: string }> {
  return postJson<{ text: string }>('/api/transcribe', params);
}
