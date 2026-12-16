import { useEffect } from 'react';
import { Bookmark, Check, RotateCw, Volume2, X } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import { speakWordQuick } from '../lib/audio';
import type { SessionPhrase, SessionSummary } from '../types';

interface SummarySheetProps {
  open: boolean;
  summary: SessionSummary | null;
  loading: boolean;
  error: string | null;
  showPhonetic: boolean;
  strings: UiStrings;
  isPhraseSaved: (phrase: string) => boolean;
  onSavePhrase: (phrase: SessionPhrase) => void;
  onRetry: () => void;
  onContinue: () => void;
  onDone: () => void;
}

export function SummarySheet({
  open,
  summary,
  loading,
  error,
  showPhonetic,
  strings,
  isPhraseSaved,
  onSavePhrase,
  onRetry,
  onContinue,
  onDone,
}: SummarySheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onContinue();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onContinue]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label={strings.dialogue.close}
        onClick={() => {
          if (!loading) onContinue();
        }}
        className="fixed inset-0 bg-[#141923]/35 backdrop-blur-[1px] animate-fade-in"
      />
      <div className="relative w-full max-h-[88%] flex flex-col bg-white border-t border-[#E2E7EE] rounded-t-3xl shadow-2xl shadow-slate-900/18 animate-slide-up">
        <div className="px-5 pt-2.5 pb-3 border-b border-[#ECEFF3] shrink-0">
          <div className="w-9 h-1 rounded-full bg-[#D5DCE6] mx-auto mb-2.5" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-medium text-[#141923]">
              {strings.summary.title}
            </h2>
            <button
              type="button"
              disabled={loading}
              onClick={onContinue}
              aria-label={strings.dialogue.close}
              className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#525D6E] hover:bg-[#F1F4F8] disabled:opacity-40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {loading && (
            <div className="space-y-3" aria-live="polite">
              <div className="h-6 rounded-lg bg-[#EAF2F0]/80 w-4/5" />
              <div className="h-16 rounded-xl bg-[#F6F7F9] w-full" />
              <div className="h-16 rounded-xl bg-[#F6F7F9] w-full" />
              <p className="text-xs text-[#525D6E]">{strings.summary.loading}</p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl bg-[#FDF2F2] border border-[#F5D0D0] p-4">
              <p className="text-sm text-[#8B1E20] leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg bg-white border border-[#E2E7EE] text-xs font-medium text-[#141923] hover:bg-[#F6F7F9] whitespace-nowrap"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {strings.dialogue.retry}
              </button>
            </div>
          )}

          {!loading && !error && summary && (
            <div className="space-y-5">
              <p className="text-base text-[#141923] leading-relaxed font-medium">
                {summary.headline}
              </p>

              <div className="pt-4 border-t border-[#ECEFF3]">
                <p className="text-xs font-semibold text-[#1B5E57]">
                  {strings.summary.strengths}
                </p>
                <ul className="mt-2.5 space-y-2">
                  {summary.strengths.map((item, idx) => (
                    <li key={idx} className="text-sm text-[#141923] leading-relaxed flex gap-2">
                      <span className="text-[#1B5E57] shrink-0 select-none" aria-hidden="true">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#ECEFF3]">
                <p className="text-xs font-semibold text-[#525D6E]">
                  {strings.summary.nextFocus}
                </p>
                <p className="mt-1.5 text-sm text-[#141923] leading-relaxed">
                  {summary.nextFocus}
                </p>
              </div>

              {summary.keyPhrases.length > 0 && (
                <div className="pt-4 border-t border-[#ECEFF3]">
                  <p className="text-xs font-semibold text-[#525D6E] mb-2.5">
                    {strings.summary.keyPhrases}
                  </p>
                  <div className="divide-y divide-[#ECEFF3]">
                    {summary.keyPhrases.map((kp, idx) => {
                      const saved = isPhraseSaved(kp.phrase);
                      return (
                        <div key={idx} className="py-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-serif text-[16px] font-medium text-[#141923]">
                                {kp.phrase}
                              </span>
                              <button
                                type="button"
                                onClick={() => speakWordQuick(kp.phrase)}
                                aria-label={strings.wordPopup.listen}
                                className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-[#1B5E57] hover:bg-[#EAF2F0]"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {(showPhonetic && kp.phonetic) || kp.ipa ? (
                              <p className="text-xs text-[#6B7688] mt-0.5">
                                {showPhonetic && kp.phonetic ? `[${kp.phonetic}]` : ''}
                                {showPhonetic && kp.phonetic && kp.ipa ? ' · ' : ''}
                                {kp.ipa}
                              </p>
                            ) : null}
                            <p className="text-sm text-[#1B5E57] mt-1">{kp.translation}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSavePhrase(kp)}
                            className={`shrink-0 min-h-[40px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                              saved
                                ? 'bg-[#EAF2F0] text-[#144943]'
                                : 'bg-[#F6F7F9] text-[#141923] hover:bg-[#ECEFF3]'
                            }`}
                          >
                            {saved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                            {saved ? strings.summary.saved : strings.summary.save}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-5 pt-3 pb-safe sm:pb-6 border-t border-[#ECEFF3] flex flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={onDone}
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] transition-colors whitespace-nowrap"
          >
            {strings.summary.done}
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[46px] px-4 rounded-xl bg-[#F6F7F9] text-[#141923] text-sm font-medium hover:bg-[#ECEFF3] transition-colors whitespace-nowrap"
          >
            {strings.summary.continueChat}
          </button>
        </div>
      </div>
    </div>
  );
}
