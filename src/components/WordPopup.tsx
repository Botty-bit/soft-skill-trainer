import { useEffect } from 'react';
import { ArrowLeftRight, Bookmark, Check, ChevronDown, RotateCw, Volume2, X } from 'lucide-react';
import { getLanguageMeta, LANGUAGES } from '../data/i18n';
import type { UiStrings } from '../data/i18n';
import { speakWordQuick } from '../lib/audio';
import type { NativeLanguage, SourceLanguage, TappedWordSelection, WordTranslation } from '../types';

interface WordPopupProps {
  selection: TappedWordSelection | null;
  translation: WordTranslation | null;
  loading: boolean;
  error: string | null;
  isSaved: boolean;
  showPhonetic: boolean;
  translateFrom: SourceLanguage;
  translateTo: NativeLanguage;
  strings: UiStrings;
  onChangeTranslateFrom: (lang: SourceLanguage) => void;
  onChangeTranslateTo: (lang: NativeLanguage) => void;
  onSwapLanguages: () => void;
  onClose: () => void;
  onRetry: () => void;
  onToggleSave: (data: WordTranslation) => void;
}

export function WordPopup({
  selection,
  translation,
  loading,
  error,
  isSaved,
  showPhonetic,
  translateFrom,
  translateTo,
  strings,
  onChangeTranslateFrom,
  onChangeTranslateTo,
  onSwapLanguages,
  onClose,
  onRetry,
  onToggleSave,
}: WordPopupProps) {
  useEffect(() => {
    if (!selection) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection, onClose]);

  if (!selection) return null;

  const displayWord = translation?.word || selection.word;
  const hasBaseForm =
    Boolean(translation?.baseForm) &&
    translation!.baseForm.trim().toLowerCase() !== displayWord.trim().toLowerCase();
  const hasPhonetic = showPhonetic && Boolean(translation?.phonetic?.trim());
  const hasIpa = Boolean(translation?.ipa?.trim());
  const speakLocale =
    translateFrom === 'auto'
      ? /[\u0400-\u04FF]/.test(displayWord)
        ? 'ru-RU'
        : 'en-US'
      : getLanguageMeta(translateFrom).locale;
  const swapDisabled = translateFrom === translateTo;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end"
      role="dialog"
      aria-modal="true"
      aria-label={displayWord}
    >
      <button
        type="button"
        aria-label={strings.wordPopup.close}
        onClick={onClose}
        className="fixed inset-0 bg-[#141923]/30 backdrop-blur-[1px] animate-fade-in"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full bg-white border-t border-[#E2E7EE] rounded-t-3xl shadow-2xl shadow-slate-900/18 px-5 pt-2.5 pb-safe sm:pb-6 animate-slide-up max-h-[78%] overflow-y-auto no-scrollbar"
      >
        <div className="w-9 h-1 rounded-full bg-[#D5DCE6] mx-auto mb-2.5" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 pt-1">
            <h3 className="font-serif text-[22px] font-medium text-[#141923] leading-tight break-words">
              {displayWord}
            </h3>
            {!loading && translation && (translation.partOfSpeech || hasBaseForm) && (
              <p className="text-xs text-[#525D6E] mt-1 flex flex-wrap items-center gap-x-1.5">
                {translation.partOfSpeech && <span>{translation.partOfSpeech}</span>}
                {translation.partOfSpeech && hasBaseForm && <span aria-hidden="true">·</span>}
                {hasBaseForm && (
                  <span>
                    {strings.wordPopup.baseForm}: {translation.baseForm}
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="flex items-center gap-0.5 shrink-0 -mr-1.5 -mt-1">
            <button
              type="button"
              onClick={() => speakWordQuick(displayWord, speakLocale)}
              aria-label={strings.wordPopup.listen}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#1B5E57] hover:bg-[#EAF2F0] active:scale-95 transition-all duration-150"
            >
              <Volume2 className="w-5 h-5" strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={strings.wordPopup.close}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#525D6E] hover:bg-[#F1F4F8] hover:text-[#141923] transition-colors duration-150"
            >
              <X className="w-5 h-5" strokeWidth={1.9} />
            </button>
          </div>
        </div>

        {/* Inline translation direction selector */}
        <div className="mt-2.5 flex items-center gap-1 rounded-xl bg-[#F6F7F9] border border-[#E2E7EE] p-1">
          <div className="relative flex-1 min-w-0">
            <select
              value={translateFrom}
              onChange={(e) => onChangeTranslateFrom(e.target.value as SourceLanguage)}
              aria-label={strings.translation.fromLabel}
              className="w-full min-h-[38px] appearance-none rounded-lg bg-transparent pl-2.5 pr-7 text-xs font-medium text-[#141923] focus:outline-none focus:bg-white transition-colors truncate"
            >
              <option value="auto">{strings.translation.autoLabel}</option>
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7688] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="button"
            disabled={swapDisabled}
            onClick={onSwapLanguages}
            aria-label={strings.translation.swapAria}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#1B5E57] hover:bg-white active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>

          <div className="relative flex-1 min-w-0">
            <select
              value={translateTo}
              onChange={(e) => onChangeTranslateTo(e.target.value as NativeLanguage)}
              aria-label={strings.translation.toLabel}
              className="w-full min-h-[38px] appearance-none rounded-lg bg-transparent pl-2.5 pr-7 text-xs font-medium text-[#141923] focus:outline-none focus:bg-white transition-colors truncate"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7688] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {loading && (
          <div className="mt-4 space-y-3" aria-live="polite">
            <div className="h-10 rounded-xl bg-[#F1F4F8] w-full" />
            <div className="h-6 rounded-lg bg-[#EAF2F0]/80 w-2/3" />
            <div className="space-y-1.5 pt-2">
              <div className="h-3.5 rounded bg-[#F1F4F8] w-full" />
              <div className="h-3.5 rounded bg-[#F1F4F8] w-4/5" />
            </div>
            <p className="text-xs text-[#525D6E]">{strings.wordPopup.loading}</p>
          </div>
        )}

        {!loading && error && (
          <div className="mt-4 rounded-xl bg-[#FDF2F2] border border-[#F5D0D0] p-3.5">
            <p className="text-sm text-[#8B1E20] leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg bg-white border border-[#E2E7EE] text-xs font-medium text-[#141923] hover:bg-[#F6F7F9] transition-colors whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5" />
              {strings.dialogue.retry}
            </button>
          </div>
        )}

        {!loading && !error && translation && (
          <div className="mt-3.5">
            {(hasPhonetic || hasIpa) && (
              <div className="rounded-xl bg-[#F6F7F9] px-3.5 py-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                {hasPhonetic && (
                  <span className="text-[15px] font-medium text-[#141923]">
                    [{translation.phonetic}]
                  </span>
                )}
                {hasPhonetic && hasIpa && (
                  <span className="text-[#9AA5B4]" aria-hidden="true">
                    ·
                  </span>
                )}
                {hasIpa && (
                  <span className="text-sm text-[#525D6E] tracking-tight">
                    {translation.ipa}
                  </span>
                )}
              </div>
            )}

            <p className="mt-3.5 text-[18px] font-semibold text-[#1B5E57] leading-snug">
              {translation.translation}
            </p>

            {translation.otherMeanings && (
              <p className="mt-1 text-xs text-[#525D6E] leading-relaxed">
                {strings.wordPopup.alsoMeans}: {translation.otherMeanings}
              </p>
            )}

            {translation.exampleEn && (
              <div className="mt-3.5 pt-3 border-t border-[#ECEFF3]">
                <p className="text-sm text-[#141923] leading-relaxed">
                  {translation.exampleEn}
                </p>
                {translation.exampleNative && (
                  <p className="text-xs text-[#525D6E] mt-1 leading-relaxed">
                    {translation.exampleNative}
                  </p>
                )}
              </div>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={() => onToggleSave(translation)}
                className={`w-full min-h-[44px] px-4 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.99] whitespace-nowrap ${
                  isSaved
                    ? 'bg-[#EAF2F0] text-[#144943] hover:bg-[#DCE9E6]'
                    : 'bg-[#1B5E57] text-white hover:bg-[#144943]'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={2.2} />
                    {strings.wordPopup.saved}
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" strokeWidth={1.9} />
                    {strings.wordPopup.save}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
