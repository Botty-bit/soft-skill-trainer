import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Clock, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { CustomScenarioSheet } from './components/CustomScenarioSheet';
import { DialogueView } from './components/DialogueView';
import { HistoryView } from './components/HistoryView';
import { LanguageSheet } from './components/LanguageSheet';
import { PhoneFrame } from './components/PhoneFrame';
import { ScenariosView } from './components/ScenariosView';
import { SettingsView } from './components/SettingsView';
import { VocabularyView } from './components/VocabularyView';
import { WordPopup } from './components/WordPopup';
import { UI_STRINGS } from './data/i18n';
import { startDialogueApi, translateWordApi } from './lib/api';
import {
  getCachedWordTranslation,
  loadSavedWords,
  loadSessions,
  loadSettings,
  saveSavedWords,
  saveSessions,
  saveSettings,
  setCachedWordTranslation,
} from './lib/storage';
import type {
  ActiveTab,
  AppSettings,
  DialogueSession,
  NativeLanguage,
  SavedWord,
  Scenario,
  ScenarioCategory,
  SessionPhrase,
  SourceLanguage,
  TappedWordSelection,
  VoiceName,
  WordTranslation,
} from './types';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const CUSTOM_PARTNERS: Record<
  ScenarioCategory,
  { name: string; initials: string; roleEn: string; voice: VoiceName }
> = {
  business: { name: 'Claire Bennett', initials: 'CB', roleEn: 'Business Partner', voice: 'Kore' },
  meeting: { name: 'Rachel Miller', initials: 'RM', roleEn: 'Team Colleague', voice: 'Zephyr' },
  everyday: { name: 'Sophie Taylor', initials: 'ST', roleEn: 'Friend', voice: 'Puck' },
};

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [sessions, setSessions] = useState<DialogueSession[]>(() => loadSessions());
  const [savedWords, setSavedWords] = useState<SavedWord[]>(() => loadSavedWords());

  const [activeTab, setActiveTab] = useState<ActiveTab>('practice');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [practiceResetKey, setPracticeResetKey] = useState(0);

  // Starting dialogue state
  const [startingScenarioId, setStartingScenarioId] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  // Utility sheets
  const [languageSheetOpen, setLanguageSheetOpen] = useState(false);
  const [customSheet, setCustomSheet] = useState<{ open: boolean; category: ScenarioCategory }>({
    open: false,
    category: 'business',
  });

  // Tap-to-translate popup state
  const [wordSelection, setWordSelection] = useState<TappedWordSelection | null>(null);
  const [wordTranslation, setWordTranslation] = useState<WordTranslation | null>(null);
  const [wordLoading, setWordLoading] = useState(false);
  const [wordError, setWordError] = useState<string | null>(null);
  const wordAbortRef = useRef<AbortController | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const wordSelectionRef = useRef(wordSelection);
  wordSelectionRef.current = wordSelection;

  const strings = UI_STRINGS[settings.nativeLang] ?? UI_STRINGS.ru;

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.lang = settings.nativeLang;
  }, [settings]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveSavedWords(savedWords);
  }, [savedWords]);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [activeTab, activeSessionId, practiceResetKey]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const lookupWord = useCallback(
    async (
      selection: TappedWordSelection,
      overrideFrom?: SourceLanguage,
      overrideTo?: NativeLanguage,
    ) => {
      const current = settingsRef.current;
      if (!overrideFrom && !overrideTo && !current.tapTranslateEnabled) return;

      const sourceLang = overrideFrom ?? current.translateFrom;
      const targetLang = overrideTo ?? current.translateTo;

      if (wordAbortRef.current) {
        wordAbortRef.current.abort();
      }
      const controller = new AbortController();
      wordAbortRef.current = controller;

      setWordSelection(selection);
      setWordError(null);

      if (!current.hasTappedWord) {
        updateSettings({ hasTappedWord: true });
      }

      const cached = getCachedWordTranslation(sourceLang, targetLang, selection.word, selection.sentence);
      if (cached) {
        setWordTranslation(cached);
        setWordLoading(false);
        return;
      }

      setWordTranslation(null);
      setWordLoading(true);
      try {
        const data = await translateWordApi(
          {
            word: selection.word,
            sentence: selection.sentence,
            sourceLang,
            targetLang,
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setCachedWordTranslation(sourceLang, targetLang, selection.word, selection.sentence, data);
        setWordTranslation(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        setWordError(err instanceof Error ? err.message : 'Unable to translate word.');
      } finally {
        if (!controller.signal.aborted) {
          setWordLoading(false);
        }
      }
    },
    [updateSettings],
  );

  const closeWordPopup = useCallback(() => {
    if (wordAbortRef.current) {
      wordAbortRef.current.abort();
    }
    setWordSelection(null);
    setWordTranslation(null);
    setWordError(null);
    setWordLoading(false);
  }, []);

  const handleChangeTranslateFrom = useCallback(
    (nextFrom: SourceLanguage) => {
      const current = settingsRef.current;
      updateSettings({ translateFrom: nextFrom });
      if (wordSelectionRef.current && current.tapTranslateEnabled) {
        void lookupWord(wordSelectionRef.current, nextFrom, current.translateTo);
      }
    },
    [lookupWord, updateSettings],
  );

  const handleChangeTranslateTo = useCallback(
    (nextTo: NativeLanguage) => {
      const current = settingsRef.current;
      updateSettings({ translateTo: nextTo });
      if (wordSelectionRef.current && current.tapTranslateEnabled) {
        void lookupWord(wordSelectionRef.current, current.translateFrom, nextTo);
      }
    },
    [lookupWord, updateSettings],
  );

  const handleSwapLanguages = useCallback(() => {
    const current = settingsRef.current;
    const nextFrom: SourceLanguage = current.translateTo;
    const nextTo: NativeLanguage =
      current.translateFrom === 'auto'
        ? current.translateTo === 'en'
          ? 'ru'
          : 'en'
        : current.translateFrom;
    updateSettings({ translateFrom: nextFrom, translateTo: nextTo });
    if (wordSelectionRef.current && current.tapTranslateEnabled) {
      void lookupWord(wordSelectionRef.current, nextFrom, nextTo);
    }
  }, [lookupWord, updateSettings]);

  const handleToggleTapTranslate = useCallback(() => {
    const next = !settingsRef.current.tapTranslateEnabled;
    updateSettings({ tapTranslateEnabled: next });
    if (!next) {
      closeWordPopup();
    }
  }, [closeWordPopup, updateSettings]);

  const handleChangeNativeLang = useCallback(
    (nextLang: NativeLanguage) => {
      const current = settingsRef.current;
      const syncTarget = current.translateTo === current.nativeLang;
      const nextTarget = syncTarget ? nextLang : current.translateTo;
      updateSettings({ nativeLang: nextLang, translateTo: nextTarget });
      if (syncTarget && nextTarget !== current.translateTo && wordSelectionRef.current && current.tapTranslateEnabled) {
        void lookupWord(wordSelectionRef.current, current.translateFrom, nextTarget);
      }
    },
    [lookupWord, updateSettings],
  );

  const isPhraseSaved = useCallback(
    (phrase: string) => {
      const normalized = phrase.trim().toLowerCase();
      return savedWords.some((w) => w.word.trim().toLowerCase() === normalized);
    },
    [savedWords],
  );

  const handleToggleSaveWord = useCallback(
    (data: WordTranslation, pair?: { sourceLang?: SourceLanguage; targetLang?: NativeLanguage }) => {
      const normalized = data.word.trim().toLowerCase();
      const current = settingsRef.current;
      const sourceLang = pair?.sourceLang ?? current.translateFrom;
      const targetLang = pair?.targetLang ?? current.translateTo;
      setSavedWords((prev) => {
        const exists = prev.some((w) => w.word.trim().toLowerCase() === normalized);
        if (exists) {
          return prev.filter((w) => w.word.trim().toLowerCase() !== normalized);
        }
        const entry: SavedWord = {
          ...data,
          id: makeId('wrd'),
          lang: targetLang,
          sourceLang,
          targetLang,
          savedAt: Date.now(),
        };
        return [entry, ...prev];
      });
    },
    [],
  );

  const handleSaveSessionPhrase = useCallback(
    (kp: SessionPhrase) => {
      handleToggleSaveWord(
        {
          word: kp.phrase,
          baseForm: '',
          partOfSpeech: '',
          ipa: kp.ipa,
          phonetic: kp.phonetic,
          translation: kp.translation,
          otherMeanings: '',
          exampleEn: '',
          exampleNative: '',
        },
        { sourceLang: 'en', targetLang: settingsRef.current.nativeLang },
      );
    },
    [handleToggleSaveWord],
  );

  const handleRemoveWord = useCallback((id: string) => {
    setSavedWords((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const handleStartScenario = async (scenario: Scenario) => {
    if (startingScenarioId) return;
    setStartingScenarioId(scenario.id);
    setStartError(null);

    try {
      const res = await startDialogueApi({
        scenarioTitle: scenario.title.en,
        scenarioContext: scenario.promptContext,
        partnerName: scenario.partnerName,
        partnerRole: scenario.partnerRole.en,
        category: scenario.category,
        level: settings.level,
        nativeLang: settings.nativeLang,
      });

      const now = Date.now();
      const newSession: DialogueSession = {
        id: makeId('ses'),
        scenarioId: scenario.id,
        category: scenario.category,
        title: scenario.title[settings.nativeLang],
        partnerName: scenario.partnerName,
        partnerInitials: scenario.partnerInitials,
        partnerRole: scenario.partnerRole[settings.nativeLang],
        voice: scenario.voice,
        promptContext: scenario.promptContext,
        goal: res.goal.trim(),
        level: settings.level,
        nativeLang: settings.nativeLang,
        messages: [
          {
            id: makeId('prt'),
            role: 'partner',
            text: res.opening.trim(),
            translation: res.translation.trim(),
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      closeWordPopup();
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Unable to start dialogue.');
    } finally {
      setStartingScenarioId(null);
    }
  };

  const handleStartCustom = async (category: ScenarioCategory, topic: string) => {
    if (startingScenarioId) return;
    setStartingScenarioId('custom');
    setStartError(null);
    const partner = CUSTOM_PARTNERS[category];

    try {
      const res = await startDialogueApi({
        scenarioTitle: topic,
        scenarioContext: `Custom user-requested ${category} conversation scenario: ${topic}. Play the fitting counterpart realistically and keep the dialogue natural and helpful for practicing both English and soft skills.`,
        partnerName: partner.name,
        partnerRole: partner.roleEn,
        category,
        level: settings.level,
        nativeLang: settings.nativeLang,
      });

      const now = Date.now();
      const newSession: DialogueSession = {
        id: makeId('ses'),
        scenarioId: 'custom',
        category,
        title: topic,
        partnerName: partner.name,
        partnerInitials: partner.initials,
        partnerRole: strings.categories[category],
        voice: partner.voice,
        promptContext: `Custom ${category} conversation: ${topic}`,
        goal: res.goal.trim(),
        level: settings.level,
        nativeLang: settings.nativeLang,
        messages: [
          {
            id: makeId('prt'),
            role: 'partner',
            text: res.opening.trim(),
            translation: res.translation.trim(),
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
        isCustom: true,
      };

      setSessions((prev) => [newSession, ...prev]);
      setCustomSheet((prev) => ({ ...prev, open: false }));
      setActiveSessionId(newSession.id);
      closeWordPopup();
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Unable to start dialogue.');
      setCustomSheet((prev) => ({ ...prev, open: false }));
    } finally {
      setStartingScenarioId(null);
    }
  };

  const handleUpdateSession = useCallback((updated: DialogueSession) => {
    setSessions((prev) =>
      prev
        .map((s) => (s.id === updated.id ? updated : s))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    );
  }, []);

  const handleDeleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeSessionId === id) setActiveSessionId(null);
    },
    [activeSessionId],
  );

  const activeSession = activeSessionId
    ? sessions.find((s) => s.id === activeSessionId) ?? null
    : null;

  const recentSession = sessions.find((s) => !s.summary) ?? sessions[0] ?? null;

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof MessageSquare }> = [
    { id: 'practice', label: strings.tabs.practice, icon: MessageSquare },
    { id: 'vocabulary', label: strings.tabs.vocabulary, icon: BookOpen },
    { id: 'history', label: strings.tabs.history, icon: Clock },
    { id: 'settings', label: strings.tabs.settings, icon: SlidersHorizontal },
  ];

  const popupIsSaved = wordTranslation
    ? isPhraseSaved(wordTranslation.word)
    : wordSelection
      ? isPhraseSaved(wordSelection.word)
      : false;

  return (
    <PhoneFrame topTone={activeSession ? 'white' : 'canvas'}>
      {activeSession ? (
        <DialogueView
          key={activeSession.id}
          session={activeSession}
          nativeLang={settings.nativeLang}
          translateFrom={settings.translateFrom}
          translateTo={settings.translateTo}
          tapTranslateEnabled={settings.tapTranslateEnabled}
          showPhonetic={settings.showPhonetic}
          autoSpeak={settings.autoSpeak}
          hasTappedWord={settings.hasTappedWord}
          strings={strings}
          activeTokenKey={wordSelection?.tokenKey ?? null}
          onWordTap={(sel) => void lookupWord(sel)}
          onOpenLanguageSheet={() => setLanguageSheetOpen(true)}
          onUpdateSession={handleUpdateSession}
          onBack={() => {
            closeWordPopup();
            setActiveSessionId(null);
          }}
          isPhraseSaved={isPhraseSaved}
          onSavePhrase={handleSaveSessionPhrase}
        />
      ) : (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F6F7F9]">
          <main
            ref={mainScrollRef}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar"
          >
            {activeTab === 'practice' && (
              <ScenariosView
                key={practiceResetKey}
                lang={settings.nativeLang}
                translateFrom={settings.translateFrom}
                translateTo={settings.translateTo}
                tapTranslateEnabled={settings.tapTranslateEnabled}
                level={settings.level}
                strings={strings}
                recentSession={recentSession}
                startingScenarioId={startingScenarioId}
                startError={startError}
                onChangeLevel={(level) => updateSettings({ level })}
                onOpenLanguageSheet={() => setLanguageSheetOpen(true)}
                onSelectScenario={(scenario) => void handleStartScenario(scenario)}
                onOpenCustom={(category) => {
                  setStartError(null);
                  setCustomSheet({ open: true, category });
                }}
                onResumeSession={(session) => setActiveSessionId(session.id)}
              />
            )}

            {activeTab === 'vocabulary' && (
              <VocabularyView
                words={savedWords}
                showPhonetic={settings.showPhonetic}
                strings={strings}
                onRemoveWord={handleRemoveWord}
                onGoToPractice={() => setActiveTab('practice')}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                sessions={sessions}
                lang={settings.nativeLang}
                strings={strings}
                onOpenSession={(session) => setActiveSessionId(session.id)}
                onDeleteSession={handleDeleteSession}
                onGoToPractice={() => setActiveTab('practice')}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                strings={strings}
                sessionCount={sessions.length}
                onUpdateSettings={updateSettings}
                onChangeNativeLang={handleChangeNativeLang}
                onChangeTranslateFrom={handleChangeTranslateFrom}
                onChangeTranslateTo={handleChangeTranslateTo}
                onSwapLanguages={handleSwapLanguages}
                onToggleTapTranslate={handleToggleTapTranslate}
                onClearHistory={() => setSessions([])}
              />
            )}
          </main>

          {/* Unified bottom navigation bar inside the phone screen */}
          <nav
            aria-label="Primary navigation"
            className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#E2E7EE] pb-safe-tight sm:pb-5"
          >
            <div className="grid grid-cols-4 h-[58px]">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'practice' && activeTab === 'practice') {
                        setPracticeResetKey((k) => k + 1);
                      }
                      setActiveTab(item.id);
                      setStartError(null);
                    }}
                    className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                      active ? 'text-[#1B5E57]' : 'text-[#6B7688] hover:text-[#141923]'
                    }`}
                  >
                    <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.2 : 1.75} />
                    <span
                      className={`text-[10.5px] leading-none whitespace-nowrap ${
                        active ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Overlays stay trapped cleanly inside the phone screen */}
      <WordPopup
        selection={wordSelection}
        translation={wordTranslation}
        loading={wordLoading}
        error={wordError}
        isSaved={popupIsSaved}
        showPhonetic={settings.showPhonetic}
        translateFrom={settings.translateFrom}
        translateTo={settings.translateTo}
        strings={strings}
        onChangeTranslateFrom={handleChangeTranslateFrom}
        onChangeTranslateTo={handleChangeTranslateTo}
        onSwapLanguages={handleSwapLanguages}
        onClose={closeWordPopup}
        onRetry={() => {
          if (wordSelection) void lookupWord(wordSelection);
        }}
        onToggleSave={(data) => handleToggleSaveWord(data)}
      />

      <LanguageSheet
        open={languageSheetOpen}
        nativeLang={settings.nativeLang}
        translateFrom={settings.translateFrom}
        translateTo={settings.translateTo}
        tapTranslateEnabled={settings.tapTranslateEnabled}
        strings={strings}
        onChangeNativeLang={handleChangeNativeLang}
        onChangeTranslateFrom={handleChangeTranslateFrom}
        onChangeTranslateTo={handleChangeTranslateTo}
        onSwapLanguages={handleSwapLanguages}
        onToggleTapTranslate={handleToggleTapTranslate}
        onClose={() => setLanguageSheetOpen(false)}
      />

      <CustomScenarioSheet
        open={customSheet.open}
        initialCategory={customSheet.category}
        loading={startingScenarioId === 'custom'}
        strings={strings}
        onClose={() => setCustomSheet((prev) => ({ ...prev, open: false }))}
        onStart={(category, topic) => void handleStartCustom(category, topic)}
      />
    </PhoneFrame>
  );
}
