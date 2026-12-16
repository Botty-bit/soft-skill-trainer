export type NativeLanguage = 'ru' | 'uk' | 'en' | 'es' | 'de' | 'fr';

export type SourceLanguage = 'auto' | NativeLanguage;

export type EnglishLevel = 'A2' | 'B1' | 'B2' | 'C1';

export type ScenarioCategory = 'business' | 'meeting' | 'everyday';

export type ActiveTab = 'practice' | 'vocabulary' | 'history' | 'settings';

export type VoiceName = 'Kore' | 'Charon' | 'Zephyr' | 'Puck' | 'Fenrir';

export interface LocalizedText {
  ru: string;
  uk: string;
  en: string;
  es: string;
  de: string;
  fr: string;
}

export interface Scenario {
  id: string;
  category: ScenarioCategory;
  title: LocalizedText;
  shortContext: LocalizedText;
  softSkill: LocalizedText;
  partnerName: string;
  partnerInitials: string;
  partnerRole: LocalizedText;
  voice: VoiceName;
  promptContext: string;
  isCustom?: boolean;
}

export interface CategoryMeta {
  id: ScenarioCategory;
  title: LocalizedText;
  subtitle: LocalizedText;
  duration: LocalizedText;
  imageUrl: string;
  imageAlt: LocalizedText;
}

export type FeedbackVerdict = 'great' | 'good' | 'polish';

export interface MessageFeedback {
  verdict: FeedbackVerdict;
  englishNatural: string;
  englishNotes: string[];
  softSkillPraise: string;
  softSkillTip: string;
  alternativePhrase: string;
  alternativeLabel: string;
}

export interface DialogueMessage {
  id: string;
  role: 'partner' | 'user';
  text: string;
  translation?: string;
  feedback?: MessageFeedback;
  createdAt: number;
}

export interface SessionPhrase {
  phrase: string;
  ipa: string;
  phonetic: string;
  translation: string;
}

export interface SessionSummary {
  headline: string;
  strengths: string[];
  nextFocus: string;
  keyPhrases: SessionPhrase[];
}

export interface DialogueSession {
  id: string;
  scenarioId: string;
  category: ScenarioCategory;
  title: string;
  partnerName: string;
  partnerInitials: string;
  partnerRole: string;
  voice: VoiceName;
  promptContext: string;
  goal: string;
  level: EnglishLevel;
  nativeLang: NativeLanguage;
  messages: DialogueMessage[];
  summary?: SessionSummary;
  createdAt: number;
  updatedAt: number;
  isCustom?: boolean;
}

export interface WordTranslation {
  word: string;
  baseForm: string;
  partOfSpeech: string;
  ipa: string;
  phonetic: string;
  translation: string;
  otherMeanings: string;
  exampleEn: string;
  exampleNative: string;
}

export interface SavedWord extends WordTranslation {
  id: string;
  lang: NativeLanguage;
  sourceLang?: SourceLanguage;
  targetLang?: NativeLanguage;
  savedAt: number;
}

export interface HintSuggestion {
  english: string;
  note: string;
}

export interface HintResponse {
  strategy: string;
  suggestions: HintSuggestion[];
}

export interface AppSettings {
  nativeLang: NativeLanguage;
  translateFrom: SourceLanguage;
  translateTo: NativeLanguage;
  tapTranslateEnabled: boolean;
  level: EnglishLevel;
  showPhonetic: boolean;
  autoSpeak: boolean;
  hasTappedWord: boolean;
}

export interface TappedWordSelection {
  word: string;
  sentence: string;
  messageId: string;
  tokenKey: string;
  rect: {
    top: number;
    left: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
}
