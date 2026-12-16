import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, 'dist');
const IS_PROD =
  process.env.NODE_ENV === 'production' && fs.existsSync(path.join(DIST_DIR, 'index.html'));

function resolvePort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--port' || arg === '-p') {
      const next = Number(args[i + 1]);
      if (Number.isInteger(next) && next > 0) return next;
    } else if (arg.startsWith('--port=')) {
      const val = Number(arg.slice('--port='.length));
      if (Number.isInteger(val) && val > 0) return val;
    }
  }
  if (!IS_PROD) {
    const devPort = Number(process.env.DEFAULT_APP_PORT);
    if (Number.isInteger(devPort) && devPort > 0) return devPort;
    return 3000;
  }
  const envPort = Number(process.env.PORT);
  return Number.isInteger(envPort) && envPort > 0 ? envPort : 3000;
}

const PORT = resolvePort();

const TEXT_MODEL = 'gemini-3.5-flash-lite';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANGUAGE_NAMES: Record<string, string> = {
  ru: 'Russian',
  uk: 'Ukrainian',
  en: 'English',
  es: 'Spanish',
  de: 'German',
  fr: 'French',
};

const PHONETIC_RULES: Record<string, string> = {
  ru: 'Russian-Cyrillic phonetic transcription with an acute accent (\\u0301) on the stressed vowel, matching the actual pronunciation of the source word with no extra syllables and no brackets (examples: deadline -> дедла́йн, schedule -> ске́джул, compromise -> ко́мпромайз, appreciate -> эпри́шиэйт).',
  uk: 'Ukrainian-Cyrillic phonetic transcription with an acute accent on the stressed vowel matching the source word pronunciation, no brackets.',
  es: 'Simple phonetic reading using Spanish spelling with the stressed syllable capitalized, no brackets (example: deadline -> DED-lain).',
  de: 'Simple pronunciation guide using German-friendly spelling with the stressed syllable capitalized, no brackets.',
  fr: 'Simple pronunciation guide using French-friendly spelling with the stressed syllable capitalized, no brackets.',
  en: 'Simple syllable pronunciation guide for English readers with the stressed syllable in uppercase, no brackets (example: schedule -> SKEJ-ool).',
};

const ALLOWED_VOICES = new Set(['Kore', 'Charon', 'Zephyr', 'Puck', 'Fenrir']);
const ALLOWED_LEVELS = new Set(['A2', 'B1', 'B2', 'C1']);
const ALLOWED_CATEGORIES = new Set(['business', 'meeting', 'everyday']);

const wordCache = new Map<string, Record<string, string>>();

function getLanguageName(code: unknown): string {
  return typeof code === 'string' && LANGUAGE_NAMES[code] ? LANGUAGE_NAMES[code] : 'Russian';
}

function getLanguageCode(code: unknown): string {
  return typeof code === 'string' && LANGUAGE_NAMES[code] ? code : 'ru';
}

function getLevel(level: unknown): string {
  return typeof level === 'string' && ALLOWED_LEVELS.has(level) ? level : 'B1';
}

function getCategory(category: unknown): string {
  return typeof category === 'string' && ALLOWED_CATEGORIES.has(category) ? category : 'everyday';
}

function safeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    return value
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .join(', ')
      .trim();
  }
  return fallback;
}

function asStringArray(value: unknown, maxItems = 4): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .map((v) => v.trim())
      .slice(0, maxItems);
  }
  if (typeof value === 'string' && value.trim()) {
    return [value.trim()];
  }
  return [];
}

function cleanPhonetic(value: unknown): string {
  return asString(value).replace(/^\[+/, '').replace(/\]+$/, '').trim();
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) return fenced[1].trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) return trimmed.slice(start, end + 1).trim();
  return trimmed;
}

function isRetryableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const maybe = err as { name?: string; status?: number; code?: number; message?: string };
  if (maybe.name === 'AbortError') return false;
  const status = maybe.status ?? maybe.code;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = maybe.message ?? '';
  return /ECONNRESET|ETIMEDOUT|temporarily unavailable|overloaded/i.test(msg);
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < retries && isRetryableError(err)) {
        const delayMs = 600 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const maybe = err as { name?: string; status?: number; code?: number; message?: string } | undefined;
  if (maybe?.name === 'AbortError') {
    return { status: 504, message: 'The request took too long. Please try again.' };
  }
  const status =
    typeof maybe?.status === 'number'
      ? maybe.status
      : typeof maybe?.code === 'number'
        ? maybe.code
        : 500;
  const raw = maybe?.message ?? 'Unexpected server error';
  if (/API_KEY_INVALID|PERMISSION_DENIED/i.test(raw) || status === 403) {
    return { status: 403, message: 'API key is missing or invalid. Please check Settings > Secrets.' };
  }
  if (/RESOURCE_EXHAUSTED/i.test(raw) || status === 429) {
    return { status: 429, message: 'Rate limit reached. Please wait a moment and try again.' };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: raw };
}

async function runJsonInteraction(params: {
  systemInstruction: string;
  input: string;
}): Promise<Record<string, unknown>> {
  if (!process.env.GEMINI_API_KEY) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    (err as { status?: number }).status = 500;
    throw err;
  }

  const interaction = await withRetry(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);
    return ai.interactions
      .create(
        {
          model: TEXT_MODEL,
          system_instruction: `${params.systemInstruction} Respond with a single valid JSON object only, no markdown or extra commentary.`,
          input: params.input,
          generation_config: {
            thinking_level: 'minimal',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
          },
          store: false,
        },
        { signal: controller.signal },
      )
      .finally(() => clearTimeout(timer));
  });

  const text = interaction.output_text ?? '';
  const cleaned = stripJsonFences(text);
  if (!cleaned) {
    throw new Error('Model returned an empty response.');
  }
  const parsed = JSON.parse(cleaned) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Model returned an invalid JSON structure.');
  }
  return parsed as Record<string, unknown>;
}

function buildTranscript(history: unknown): string {
  if (!Array.isArray(history)) return '';
  const items = history.slice(-18);
  const lines: string[] = [];
  for (const entry of items) {
    if (!entry || typeof entry !== 'object') continue;
    const role = (entry as { role?: unknown }).role === 'user' ? 'Learner' : 'Partner';
    const text = safeString((entry as { text?: unknown }).text, 1000);
    if (text) {
      lines.push(`${role}: ${text}`);
    }
  }
  return lines.join('\n');
}

const app = express();
app.use(express.json({ limit: '12mb' }));

app.post('/api/dialogue/start', async (req: Request, res: Response) => {
  try {
    const scenarioTitle = safeString(req.body?.scenarioTitle, 200);
    const scenarioContext = safeString(req.body?.scenarioContext, 1000);
    const partnerName = safeString(req.body?.partnerName, 80) || 'Claire';
    const partnerRole = safeString(req.body?.partnerRole, 120) || 'Colleague';
    const category = getCategory(req.body?.category);
    const level = getLevel(req.body?.level);
    const nativeLang = getLanguageName(req.body?.nativeLang);

    if (!scenarioContext && !scenarioTitle) {
      res.status(400).json({ error: 'Scenario title or context is required.' });
      return;
    }

    const systemInstruction = [
      `You are ${partnerName} (${partnerRole}) in a realistic English conversation practice (${category} setting) for a CEFR ${level} learner.`,
      'Return JSON with exact string keys: "opening", "translation", "goal".',
      '- "opening": your first line in natural English (2 to 3 short sentences, ending with a natural question or opening; no stage directions or markdown).',
      `- "translation": natural translation of "opening" into ${nativeLang}.`,
      `- "goal": one calm, concise sentence in ${nativeLang} stating the soft-skill focus for this dialogue.`,
    ].join(' ');

    const raw = await runJsonInteraction({
      systemInstruction,
      input: `Scenario: ${scenarioTitle || scenarioContext}\nContext: ${scenarioContext || scenarioTitle}\nStart the conversation naturally.`,
    });

    const opening = asString(raw.opening);
    if (!opening) {
      throw new Error('Could not generate opening dialogue line.');
    }

    res.json({
      opening,
      translation: asString(raw.translation),
      goal: asString(raw.goal),
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/dialogue/reply', async (req: Request, res: Response) => {
  try {
    const scenarioContext = safeString(req.body?.scenarioContext, 1000);
    const partnerName = safeString(req.body?.partnerName, 80) || 'Claire';
    const partnerRole = safeString(req.body?.partnerRole, 120) || 'Colleague';
    const category = getCategory(req.body?.category);
    const level = getLevel(req.body?.level);
    const nativeLang = getLanguageName(req.body?.nativeLang);
    const userMessage = safeString(req.body?.userMessage, 1500);
    const transcript = buildTranscript(req.body?.history);

    if (!userMessage) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    const systemInstruction = [
      `You play two roles cleanly in JSON: (1) ${partnerName} (${partnerRole}) continuing a realistic ${category} dialogue in English at CEFR ${level}, and (2) a warm, thoughtful English and soft-skills coach writing explanations in ${nativeLang}.`,
      'Return JSON with exact keys: "reply" (string), "replyTranslation" (string), "feedback" (object).',
      `- "reply": respond naturally as ${partnerName} to what the learner actually wrote (2 to 3 concise sentences in English, realistic tone, no stage directions or markdown). If the learner got stuck and wrote in their native language, reply gently in English and provide the proper English wording in feedback.`,
      `- "replyTranslation": natural translation of "reply" into ${nativeLang}.`,
      '- "feedback": object with exact keys (no numeric scores or harsh jargon):',
      '  - "verdict": one of "great", "good", or "polish".',
      '  - "englishNatural": the learner\'s intended message in clean, natural English matching the setting.',
      `  - "englishNotes": array of 0 to 2 short strings in ${nativeLang} explaining concrete grammar, preposition, or word-choice improvements (empty array if already natural).`,
      `  - "softSkillPraise": 1 brief sentence in ${nativeLang} noting what worked well in tone, empathy, or clarity.`,
      `  - "softSkillTip": 1 brief, practical sentence in ${nativeLang} on how to handle the question even better (diplomacy, boundaries, structure, confidence).`,
      '  - "alternativePhrase": 1 strong alternative English phrasing with a useful nuance.',
      `  - "alternativeLabel": 1 to 3 words in ${nativeLang} naming that nuance (e.g. softer, firmer, shorter).`,
      `Make sure all ${nativeLang} feedback is grammatically spotless, warm, and concise.`,
    ].join(' ');

    const raw = await runJsonInteraction({
      systemInstruction,
      input: [
        `Scenario context: ${scenarioContext}`,
        transcript ? `Conversation so far:\n${transcript}` : 'Conversation so far: (start)',
        `Learner's latest message: ${userMessage}`,
      ].join('\n\n'),
    });

    const reply = asString(raw.reply);
    if (!reply) {
      throw new Error('Could not generate partner reply.');
    }

    const fbRaw = (raw.feedback && typeof raw.feedback === 'object' ? raw.feedback : {}) as Record<string, unknown>;
    const rawVerdict = asString(fbRaw.verdict, 'good');
    const verdict = rawVerdict === 'great' || rawVerdict === 'polish' ? rawVerdict : 'good';

    res.json({
      reply,
      replyTranslation: asString(raw.replyTranslation),
      feedback: {
        verdict,
        englishNatural: asString(fbRaw.englishNatural, userMessage),
        englishNotes: asStringArray(fbRaw.englishNotes, 2),
        softSkillPraise: asString(fbRaw.softSkillPraise),
        softSkillTip: asString(fbRaw.softSkillTip),
        alternativePhrase: asString(fbRaw.alternativePhrase),
        alternativeLabel: asString(fbRaw.alternativeLabel),
      },
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/dialogue/hint', async (req: Request, res: Response) => {
  try {
    const scenarioContext = safeString(req.body?.scenarioContext, 1000);
    const partnerRole = safeString(req.body?.partnerRole, 120) || 'Colleague';
    const category = getCategory(req.body?.category);
    const level = getLevel(req.body?.level);
    const nativeLang = getLanguageName(req.body?.nativeLang);
    const transcript = buildTranscript(req.body?.history);

    const systemInstruction = [
      `You are a calm soft-skills and English coach helping a CEFR ${level} learner answer the latest message in a ${category} conversation with their ${partnerRole}.`,
      'Return JSON with exact keys: "strategy" (string), "suggestions" (array of 3 objects with "english" and "note" strings).',
      `- "strategy": 1 to 2 crisp sentences in ${nativeLang} explaining how to structure the response (e.g. acknowledge first, then state your boundary or ask a focused question).`,
      `- "suggestions": exactly 3 natural English reply options (1 to 2 sentences each, varying in tone: collaborative, firm yet polite, concise). Each "note" is 2 to 5 words in ${nativeLang} naming its tone.`,
    ].join(' ');

    const raw = await runJsonInteraction({
      systemInstruction,
      input: `Scenario context: ${scenarioContext}\n\nConversation so far:\n${transcript}`,
    });

    const rawSuggestions = Array.isArray(raw.suggestions) ? raw.suggestions : [];
    const suggestions = rawSuggestions
      .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
      .map((s) => ({
        english: asString(s.english),
        note: asString(s.note),
      }))
      .filter((s) => s.english.length > 0)
      .slice(0, 3);

    res.json({
      strategy: asString(raw.strategy),
      suggestions,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/dialogue/summary', async (req: Request, res: Response) => {
  try {
    const scenarioTitle = safeString(req.body?.scenarioTitle, 200);
    const scenarioContext = safeString(req.body?.scenarioContext, 1000);
    const category = getCategory(req.body?.category);
    const level = getLevel(req.body?.level);
    const langCode = getLanguageCode(req.body?.nativeLang);
    const nativeLang = getLanguageName(langCode);
    const phoneticRule = PHONETIC_RULES[langCode] ?? PHONETIC_RULES.ru;
    const transcript = buildTranscript(req.body?.history);

    const systemInstruction = [
      `You are a warm, observant soft-skills and English coach wrapping up a ${category} practice dialogue (CEFR ${level}).`,
      'Return JSON with exact keys: "headline" (string), "strengths" (array of 2 strings), "nextFocus" (string), "keyPhrases" (array of 3 objects with "phrase", "ipa", "phonetic", "translation").',
      `- Write "headline", "strengths", and "nextFocus" in ${nativeLang}. Never include numeric scores, percentages, or grades.`,
      `- "keyPhrases": 3 genuinely useful English words or short phrases suited to this dialogue. "ipa" in slashes, "phonetic": ${phoneticRule} "translation" in ${nativeLang}.`,
    ].join(' ');

    const raw = await runJsonInteraction({
      systemInstruction,
      input: `Scenario: ${scenarioTitle}\nContext: ${scenarioContext}\n\nTranscript:\n${transcript}`,
    });

    const rawPhrases = Array.isArray(raw.keyPhrases) ? raw.keyPhrases : [];
    const keyPhrases = rawPhrases
      .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
      .map((p) => ({
        phrase: asString(p.phrase),
        ipa: asString(p.ipa),
        phonetic: cleanPhonetic(p.phonetic),
        translation: asString(p.translation),
      }))
      .filter((p) => p.phrase.length > 0 && p.translation.length > 0)
      .slice(0, 3);

    res.json({
      headline: asString(raw.headline),
      strengths: asStringArray(raw.strengths, 3),
      nextFocus: asString(raw.nextFocus),
      keyPhrases,
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/translate-word', async (req: Request, res: Response) => {
  try {
    const word = safeString(req.body?.word, 120);
    const sentence = safeString(req.body?.sentence, 800);
    const rawSource = req.body?.sourceLang;
    const sourceCode =
      rawSource === 'auto'
        ? 'auto'
        : typeof rawSource === 'string' && LANGUAGE_NAMES[rawSource]
          ? rawSource
          : 'en';
    const targetCode = getLanguageCode(req.body?.targetLang ?? req.body?.nativeLang);
    const sourceLang = sourceCode === 'auto' ? 'the automatically detected language of the word' : LANGUAGE_NAMES[sourceCode];
    const targetLang = getLanguageName(targetCode);
    const phoneticRule = PHONETIC_RULES[targetCode] ?? PHONETIC_RULES.ru;

    if (!word) {
      res.status(400).json({ error: 'Word is required.' });
      return;
    }

    const cacheKey = `${sourceCode}|${targetCode}|${word.toLowerCase()}|${sentence.toLowerCase().slice(0, 160)}`;
    const cached = wordCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const sameLanguage = sourceCode !== 'auto' && sourceCode === targetCode;

    const systemInstruction = [
      sameLanguage
        ? `You are a concise ${targetLang} explanatory dictionary.`
        : `You are a precise bilingual dictionary translating from ${sourceLang} into ${targetLang}.`,
      sameLanguage
        ? `Explain the given ${targetLang} word clearly IN THE CONTEXT of the sentence in ${targetLang}.`
        : `Translate the given word from ${sourceLang} into ${targetLang} accurately IN THE CONTEXT of the sentence. If the word appears in a different language than expected, still translate it accurately into ${targetLang} without repeating the original word unless it is a proper name.`,
      'Return JSON with these exact 9 string keys:',
      '- "word": the original tapped word kept in its original language (no outer punctuation).',
      '- "baseForm": dictionary lemma in the source language if inflected (e.g. "discussed" -> "discuss"), else empty string "".',
      `- "partOfSpeech": short part of speech written in ${targetLang}, lowercase.`,
      '- "ipa": standard IPA transcription of the original source word in slashes (e.g. "/ˈskedʒ.uːl/").',
      `- "phonetic": ${phoneticRule}`,
      sameLanguage
        ? `- "translation": concise plain definition in ${targetLang} (3 to 12 words).`
        : `- "translation": concise contextual translation in ${targetLang} (1 to 5 words).`,
      `- "otherMeanings": 1 to 2 brief alternative meanings in ${targetLang} as a single comma-separated string, or "".`,
      '- "exampleEn": one short natural example sentence (6 to 12 words) in the original source language using the word in a similar sense.',
      `- "exampleNative": natural translation of exampleEn into ${targetLang} (or empty string if source and target language are the same).`,
    ].join(' ');

    const raw = await runJsonInteraction({
      systemInstruction,
      input: `Source language: ${sourceLang}\nTarget language: ${targetLang}\nWord: "${word}"\nSentence: "${sentence || word}"`,
    });

    const result = {
      word: asString(raw.word, word),
      baseForm: asString(raw.baseForm),
      partOfSpeech: asString(raw.partOfSpeech),
      ipa: asString(raw.ipa),
      phonetic: cleanPhonetic(raw.phonetic),
      translation: asString(raw.translation),
      otherMeanings: asString(raw.otherMeanings),
      exampleEn: asString(raw.exampleEn),
      exampleNative: asString(raw.exampleNative),
    };

    if (!result.translation) {
      throw new Error('Could not translate this word.');
    }

    if (wordCache.size > 400) {
      const firstKey = wordCache.keys().next().value;
      if (firstKey) wordCache.delete(firstKey);
    }
    wordCache.set(cacheKey, result);

    res.json(result);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const text = safeString(req.body?.text, 1000);
    const voiceRaw = safeString(req.body?.voice, 30);
    const voice = ALLOWED_VOICES.has(voiceRaw) ? voiceRaw : 'Kore';

    if (!text) {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }

    const interaction = await withRetry(() =>
      audioAi.interactions.create({
        model: TTS_MODEL,
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Warm, clear, natural conversational pace',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice,
            },
          ],
        },
        store: false,
      }),
    );

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'No audio returned by TTS model.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/transcribe', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const mimeType = safeString(req.body?.mimeType, 60) || 'audio/webm';

    if (!audioBase64) {
      res.status(400).json({ error: 'Audio data is required.' });
      return;
    }

    const interaction = await withRetry(() =>
      audioAi.interactions.create({
        model: TRANSCRIBE_MODEL,
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: 'Transcribe the spoken English accurately. Return only the transcribed words without extra commentary.',
          },
        ],
        store: false,
      }),
    );

    const text = (interaction.output_text ?? '').trim();
    res.json({ text });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

async function start() {
  let closeVite: (() => Promise<void>) | null = null;

  if (IS_PROD) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          allowedHosts: true,
        },
        appType: 'spa',
      }),
    );

    vitePromise
      .then((vite) => {
        closeVite = () => vite.close();
      })
      .catch((err) => {
        console.error('Failed to initialize Vite dev middleware:', err);
      });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Takt server running on http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err) => {
    console.error('Server failed to listen:', err);
    process.exit(1);
  });

  const shutdown = () => {
    server.close(() => {
      if (closeVite) {
        closeVite().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
