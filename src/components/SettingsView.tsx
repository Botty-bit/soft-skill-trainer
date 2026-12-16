import { useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown } from 'lucide-react';
import { LANGUAGES, LEVELS } from '../data/i18n';
import type { UiStrings } from '../data/i18n';
import type { AppSettings, EnglishLevel, NativeLanguage, SourceLanguage } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  strings: UiStrings;
  sessionCount: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onChangeNativeLang: (lang: NativeLanguage) => void;
  onChangeTranslateFrom: (lang: SourceLanguage) => void;
  onChangeTranslateTo: (lang: NativeLanguage) => void;
  onSwapLanguages: () => void;
  onToggleTapTranslate: () => void;
  onClearHistory: () => void;
}

export function SettingsView({
  settings,
  strings,
  sessionCount,
  onUpdateSettings,
  onChangeNativeLang,
  onChangeTranslateFrom,
  onChangeTranslateTo,
  onSwapLanguages,
  onToggleTapTranslate,
  onClearHistory,
}: SettingsViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleLang = (code: NativeLanguage) => {
    onChangeNativeLang(code);
  };

  const handleLevel = (level: EnglishLevel) => {
    onUpdateSettings({ level });
  };

  return (
    <div className="w-full px-4 pt-4 pb-6 animate-fade-in">
      <h1 className="font-serif text-[26px] font-medium tracking-tight text-[#141923] leading-tight">
        {strings.settings.heading}
      </h1>
      <p className="text-[13.5px] text-[#525D6E] mt-1 leading-relaxed">
        {strings.settings.subheading}
      </p>

      <div className="mt-7 space-y-7">
        {/* Tap-to-translate language pair */}
        <section>
          <h2 className="text-sm font-semibold text-[#141923]">
            {strings.translation.sectionTitle}
          </h2>
          <p className="text-xs text-[#6B7688] mt-1 leading-relaxed">
            {strings.translation.sectionHint}
          </p>
          <div className="mt-3 rounded-2xl bg-white border border-[#E2E7EE] divide-y divide-[#ECEFF3] overflow-hidden">
            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <p className="text-[15px] font-medium text-[#141923]">
                {strings.translation.toggleLabel}
              </p>
              <button
                type="button"
                role="switch"
                aria-checked={settings.tapTranslateEnabled}
                aria-label={strings.translation.toggleLabel}
                onClick={onToggleTapTranslate}
                className={`relative w-12 h-7 rounded-full transition-colors duration-150 shrink-0 before:content-[''] before:absolute before:-inset-2 ${
                  settings.tapTranslateEnabled ? 'bg-[#1B5E57]' : 'bg-[#D5DCE6]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                    settings.tapTranslateEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div
              className={`px-4 py-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 transition-opacity duration-150 ${
                settings.tapTranslateEnabled ? 'opacity-100' : 'opacity-50'
              }`}
            >
              <label className="block min-w-0">
                <span className="block text-[11px] font-medium text-[#525D6E] mb-1">
                  {strings.translation.fromLabel}
                </span>
                <span className="relative block">
                  <select
                    value={settings.translateFrom}
                    disabled={!settings.tapTranslateEnabled}
                    onChange={(e) => onChangeTranslateFrom(e.target.value as SourceLanguage)}
                    aria-label={strings.translation.fromLabel}
                    className="w-full min-h-[44px] appearance-none rounded-xl bg-[#F6F7F9] border border-[#DCE2EA] pl-3 pr-8 text-[13.5px] font-medium text-[#141923] focus:outline-none focus:bg-white focus:border-[#1B5E57] disabled:cursor-not-allowed truncate"
                  >
                    <option value="auto">{strings.translation.autoLabel}</option>
                    {LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#6B7688] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </span>
              </label>

              <button
                type="button"
                disabled={!settings.tapTranslateEnabled || settings.translateFrom === settings.translateTo}
                onClick={onSwapLanguages}
                aria-label={strings.translation.swapAria}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#F6F7F9] border border-[#DCE2EA] text-[#1B5E57] hover:bg-[#EAF2F0] hover:border-[#1B5E57]/40 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed transition-all shrink-0"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>

              <label className="block min-w-0">
                <span className="block text-[11px] font-medium text-[#525D6E] mb-1">
                  {strings.translation.toLabel}
                </span>
                <span className="relative block">
                  <select
                    value={settings.translateTo}
                    disabled={!settings.tapTranslateEnabled}
                    onChange={(e) => onChangeTranslateTo(e.target.value as NativeLanguage)}
                    aria-label={strings.translation.toLabel}
                    className="w-full min-h-[44px] appearance-none rounded-xl bg-[#F6F7F9] border border-[#DCE2EA] pl-3 pr-8 text-[13.5px] font-medium text-[#141923] focus:outline-none focus:bg-white focus:border-[#1B5E57] disabled:cursor-not-allowed truncate"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#6B7688] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Native / interface language */}
        <section>
          <h2 className="text-sm font-semibold text-[#141923]">
            {strings.translation.interfaceTitle}
          </h2>
          <p className="text-xs text-[#6B7688] mt-1 leading-relaxed">
            {strings.settings.languageHint}
          </p>
          <div className="mt-3 rounded-2xl bg-white border border-[#E2E7EE] divide-y divide-[#ECEFF3] overflow-hidden">
            {LANGUAGES.map((lang) => {
              const active = settings.nativeLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLang(lang.code)}
                  className="w-full min-h-[50px] px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFB] transition-colors"
                >
                  <span className="flex items-baseline gap-2.5">
                    <span className={`text-[15px] ${active ? 'font-semibold text-[#1B5E57]' : 'font-medium text-[#141923]'}`}>
                      {lang.label}
                    </span>
                    <span className="text-xs text-[#6B7688]">{lang.englishName}</span>
                  </span>
                  {active && <Check className="w-4 h-4 text-[#1B5E57] shrink-0" strokeWidth={2.2} />}
                </button>
              );
            })}
          </div>
        </section>

        {/* English level */}
        <section>
          <h2 className="text-sm font-semibold text-[#141923]">
            {strings.settings.levelTitle}
          </h2>
          <div className="mt-3 rounded-2xl bg-white border border-[#E2E7EE] divide-y divide-[#ECEFF3] overflow-hidden">
            {LEVELS.map((lv) => {
              const active = settings.level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => handleLevel(lv)}
                  className="w-full min-h-[52px] px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFB] transition-colors"
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span className={`text-sm font-semibold w-7 shrink-0 ${active ? 'text-[#1B5E57]' : 'text-[#141923]'}`}>
                      {lv}
                    </span>
                    <span className="text-sm text-[#525D6E] truncate">
                      {strings.settings.levelDescriptions[lv]}
                    </span>
                  </span>
                  {active && <Check className="w-4 h-4 text-[#1B5E57] shrink-0" strokeWidth={2.2} />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Preferences */}
        <section>
          <h2 className="text-sm font-semibold text-[#141923]">
            {strings.settings.preferencesTitle}
          </h2>
          <div className="mt-3 rounded-2xl bg-white border border-[#E2E7EE] divide-y divide-[#ECEFF3] overflow-hidden">
            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-[#141923]">
                  {strings.settings.showPhoneticTitle}
                </p>
                <p className="text-xs text-[#6B7688] mt-0.5 leading-relaxed">
                  {strings.settings.showPhoneticHint}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showPhonetic}
                aria-label={strings.settings.showPhoneticTitle}
                onClick={() => onUpdateSettings({ showPhonetic: !settings.showPhonetic })}
                className={`relative w-12 h-7 rounded-full transition-colors duration-150 shrink-0 before:content-[''] before:absolute before:-inset-2 ${
                  settings.showPhonetic ? 'bg-[#1B5E57]' : 'bg-[#D5DCE6]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                    settings.showPhonetic ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-[#141923]">
                  {strings.settings.autoSpeakTitle}
                </p>
                <p className="text-xs text-[#6B7688] mt-0.5 leading-relaxed">
                  {strings.settings.autoSpeakHint}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoSpeak}
                aria-label={strings.settings.autoSpeakTitle}
                onClick={() => onUpdateSettings({ autoSpeak: !settings.autoSpeak })}
                className={`relative w-12 h-7 rounded-full transition-colors duration-150 shrink-0 before:content-[''] before:absolute before:-inset-2 ${
                  settings.autoSpeak ? 'bg-[#1B5E57]' : 'bg-[#D5DCE6]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                    settings.autoSpeak ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Local storage info */}
        <section>
          <h2 className="text-sm font-semibold text-[#141923]">
            {strings.settings.storageTitle}
          </h2>
          <div className="mt-3 rounded-2xl bg-white border border-[#E2E7EE] px-5 py-4">
            <p className="text-sm text-[#525D6E] leading-relaxed">
              {strings.settings.storageNote}
            </p>
            {sessionCount > 0 && (
              <div className="mt-3.5 flex items-center gap-2">
                {confirmClear ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onClearHistory();
                        setConfirmClear(false);
                        setClearedNotice(true);
                      }}
                      className="min-h-[40px] px-4 rounded-xl bg-[#FDF2F2] text-[#9E2A2B] text-xs font-semibold hover:bg-[#FCE6E6] transition-colors whitespace-nowrap"
                    >
                      {strings.settings.clearConfirm}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#525D6E] hover:bg-[#F1F4F8] whitespace-nowrap"
                    >
                      {strings.settings.cancel}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setClearedNotice(false);
                      setConfirmClear(true);
                    }}
                    className="min-h-[40px] text-xs font-medium text-[#9E2A2B] hover:underline whitespace-nowrap"
                  >
                    {strings.settings.clearHistory}
                  </button>
                )}
              </div>
            )}
            {clearedNotice && (
              <p className="mt-2 text-xs text-[#1B5E57] font-medium">
                {strings.settings.cleared}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
