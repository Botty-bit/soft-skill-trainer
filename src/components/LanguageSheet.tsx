import { useEffect } from 'react';
import { ArrowLeftRight, Check, ChevronDown, X } from 'lucide-react';
import { LANGUAGES } from '../data/i18n';
import type { UiStrings } from '../data/i18n';
import type { NativeLanguage, SourceLanguage } from '../types';

interface LanguageSheetProps {
  open: boolean;
  nativeLang: NativeLanguage;
  translateFrom: SourceLanguage;
  translateTo: NativeLanguage;
  tapTranslateEnabled: boolean;
  strings: UiStrings;
  onChangeNativeLang: (lang: NativeLanguage) => void;
  onChangeTranslateFrom: (lang: SourceLanguage) => void;
  onChangeTranslateTo: (lang: NativeLanguage) => void;
  onSwapLanguages: () => void;
  onToggleTapTranslate: () => void;
  onClose: () => void;
}

export function LanguageSheet({
  open,
  nativeLang,
  translateFrom,
  translateTo,
  tapTranslateEnabled,
  strings,
  onChangeNativeLang,
  onChangeTranslateFrom,
  onChangeTranslateTo,
  onSwapLanguages,
  onToggleTapTranslate,
  onClose,
}: LanguageSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const swapDisabled = !tapTranslateEnabled || translateFrom === translateTo;

  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label={strings.dialogue.close}
        onClick={onClose}
        className="fixed inset-0 bg-[#141923]/30 backdrop-blur-[1px] animate-fade-in"
      />
      <div className="relative w-full max-h-[86%] overflow-y-auto no-scrollbar bg-white border-t border-[#E2E7EE] rounded-t-3xl shadow-2xl shadow-slate-900/18 px-5 pt-2.5 pb-safe sm:pb-6 animate-slide-up">
        <div className="w-9 h-1 rounded-full bg-[#D5DCE6] mx-auto mb-2.5" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-serif text-lg font-medium text-[#141923]">
            {strings.translation.sheetTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.dialogue.close}
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#525D6E] hover:bg-[#F1F4F8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tap-to-translate direction */}
        <section className="rounded-2xl bg-[#F6F7F9] border border-[#E2E7EE] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#141923]">
                {strings.translation.sectionTitle}
              </h3>
              <p className="text-xs text-[#6B7688] mt-0.5 leading-relaxed">
                {strings.translation.sectionHint}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={tapTranslateEnabled}
              aria-label={strings.translation.toggleLabel}
              onClick={onToggleTapTranslate}
              className={`relative w-12 h-7 rounded-full transition-colors duration-150 shrink-0 before:content-[''] before:absolute before:-inset-2 ${
                tapTranslateEnabled ? 'bg-[#1B5E57]' : 'bg-[#D5DCE6]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                  tapTranslateEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div
            className={`mt-3.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 transition-opacity duration-150 ${
              tapTranslateEnabled ? 'opacity-100' : 'opacity-50'
            }`}
          >
            <label className="block min-w-0">
              <span className="block text-[11px] font-medium text-[#525D6E] mb-1">
                {strings.translation.fromLabel}
              </span>
              <span className="relative block">
                <select
                  value={translateFrom}
                  disabled={!tapTranslateEnabled}
                  onChange={(e) => onChangeTranslateFrom(e.target.value as SourceLanguage)}
                  aria-label={strings.translation.fromLabel}
                  className="w-full min-h-[44px] appearance-none rounded-xl bg-white border border-[#DCE2EA] pl-3 pr-8 text-[13.5px] font-medium text-[#141923] focus:outline-none focus:border-[#1B5E57] disabled:cursor-not-allowed truncate"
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
              disabled={swapDisabled}
              onClick={onSwapLanguages}
              aria-label={strings.translation.swapAria}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-[#DCE2EA] text-[#1B5E57] hover:bg-[#EAF2F0] hover:border-[#1B5E57]/40 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed transition-all shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <label className="block min-w-0">
              <span className="block text-[11px] font-medium text-[#525D6E] mb-1">
                {strings.translation.toLabel}
              </span>
              <span className="relative block">
                <select
                  value={translateTo}
                  disabled={!tapTranslateEnabled}
                  onChange={(e) => onChangeTranslateTo(e.target.value as NativeLanguage)}
                  aria-label={strings.translation.toLabel}
                  className="w-full min-h-[44px] appearance-none rounded-xl bg-white border border-[#DCE2EA] pl-3 pr-8 text-[13.5px] font-medium text-[#141923] focus:outline-none focus:border-[#1B5E57] disabled:cursor-not-allowed truncate"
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
        </section>

        {/* Interface and coaching language */}
        <section className="mt-5">
          <h3 className="text-xs font-semibold text-[#525D6E] mb-1.5">
            {strings.translation.interfaceTitle}
          </h3>
          <div className="divide-y divide-[#ECEFF3]">
            {LANGUAGES.map((lang) => {
              const active = lang.code === nativeLang;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onChangeNativeLang(lang.code)}
                  className="w-full min-h-[46px] flex items-center justify-between gap-3 py-2 px-1 text-left hover:text-[#1B5E57] transition-colors"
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
      </div>
    </div>
  );
}
