import { useMemo, useState } from 'react';
import { BookOpen, Search, Trash2, Volume2, X } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import { speakWordQuick } from '../lib/audio';
import type { SavedWord } from '../types';

interface VocabularyViewProps {
  words: SavedWord[];
  showPhonetic: boolean;
  strings: UiStrings;
  onRemoveWord: (id: string) => void;
  onGoToPractice: () => void;
}

export function VocabularyView({
  words,
  showPhonetic,
  strings,
  onRemoveWord,
  onGoToPractice,
}: VocabularyViewProps) {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Flashcard review state
  const [reviewing, setReviewing] = useState(false);
  const [deck, setDeck] = useState<SavedWord[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return words;
    return words.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.translation.toLowerCase().includes(q) ||
        w.phonetic.toLowerCase().includes(q),
    );
  }, [words, query]);

  const startReview = () => {
    const copy = [...words];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    setCardIndex(0);
    setRevealed(false);
    setReviewing(true);
  };

  if (reviewing) {
    const finished = cardIndex >= deck.length;
    const current = deck[cardIndex];

    return (
      <div className="w-full px-4 pt-3 pb-6 animate-fade-in">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-[#525D6E] tabular-nums">
            {finished ? strings.vocabulary.reviewButton : strings.vocabulary.cardProgress(cardIndex + 1, deck.length)}
          </p>
          <button
            type="button"
            onClick={() => setReviewing(false)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 -mr-2 rounded-xl text-sm font-medium text-[#525D6E] hover:text-[#141923] hover:bg-[#ECEFF3]/70 transition-colors whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            {strings.vocabulary.cardExit}
          </button>
        </div>

        {finished ? (
          <div className="mt-10 rounded-2xl bg-white border border-[#E2E7EE] p-7 sm:p-9 text-center max-w-md mx-auto">
            <h1 className="font-serif text-2xl font-medium text-[#141923]">
              {strings.vocabulary.reviewCompleteTitle}
            </h1>
            <p className="text-sm text-[#525D6E] mt-2 leading-relaxed">
              {strings.vocabulary.reviewCompleteBody}
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={startReview}
                className="w-full min-h-[46px] px-5 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] transition-colors whitespace-nowrap"
              >
                {strings.vocabulary.reviewAgain}
              </button>
              <button
                type="button"
                onClick={() => setReviewing(false)}
                className="w-full min-h-[46px] px-5 rounded-xl bg-[#F6F7F9] text-[#141923] text-sm font-medium hover:bg-[#ECEFF3] transition-colors whitespace-nowrap"
              >
                {strings.vocabulary.cardExit}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 max-w-md mx-auto">
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                if (!revealed) setRevealed(true);
              }}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !revealed) {
                  e.preventDefault();
                  setRevealed(true);
                }
              }}
              className="min-h-[290px] rounded-3xl bg-white border border-[#E2E7EE] p-7 flex flex-col items-center justify-center text-center transition-colors hover:border-[#1B5E57]/35"
            >
              <h1 className="font-serif text-3xl sm:text-[34px] font-medium text-[#141923] leading-tight break-words">
                {current.word}
              </h1>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakWordQuick(current.word);
                }}
                aria-label={strings.wordPopup.listen}
                className="mt-4 min-w-[48px] min-h-[48px] flex items-center justify-center rounded-2xl bg-[#EAF2F0] text-[#1B5E57] hover:bg-[#DCE9E6] active:scale-95 transition-all"
              >
                <Volume2 className="w-5 h-5" />
              </button>

              {!revealed ? (
                <p className="mt-8 text-xs text-[#6B7688]">
                  {strings.vocabulary.cardTapHint}
                </p>
              ) : (
                <div className="mt-6 pt-5 border-t border-[#ECEFF3] w-full animate-fade-in">
                  {((showPhonetic && current.phonetic) || current.ipa) && (
                    <p className="text-sm text-[#525D6E]">
                      {showPhonetic && current.phonetic ? `[${current.phonetic}]` : ''}
                      {showPhonetic && current.phonetic && current.ipa ? ' · ' : ''}
                      {current.ipa}
                    </p>
                  )}
                  <p className="mt-2.5 text-xl font-semibold text-[#1B5E57] leading-snug">
                    {current.translation}
                  </p>
                  {current.exampleEn && (
                    <p className="mt-3 text-sm text-[#525D6E] leading-relaxed">
                      {current.exampleEn}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4">
              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="w-full min-h-[48px] px-5 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] active:scale-[0.99] transition-all whitespace-nowrap"
                >
                  {strings.vocabulary.cardReveal}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCardIndex((i) => i + 1);
                    setRevealed(false);
                  }}
                  className="w-full min-h-[48px] px-5 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] active:scale-[0.99] transition-all whitespace-nowrap"
                >
                  {cardIndex + 1 === deck.length ? strings.vocabulary.cardDone : strings.vocabulary.cardNext}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full px-4 pt-4 pb-6 animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-[26px] font-medium tracking-tight text-[#141923] leading-tight">
            {strings.vocabulary.heading}
          </h1>
          <p className="text-[13.5px] text-[#525D6E] mt-1 leading-relaxed">
            {words.length > 0 ? (
              <span className="tabular-nums">{strings.vocabulary.count(words.length)}</span>
            ) : (
              strings.vocabulary.subheading
            )}
          </p>
        </div>

        {words.length > 0 && (
          <button
            type="button"
            onClick={startReview}
            className="min-h-[44px] px-4 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
          >
            {strings.vocabulary.reviewButton}
          </button>
        )}
      </div>

      {words.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white border border-[#E2E7EE] px-6 py-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF2F0] text-[#1B5E57] flex items-center justify-center mx-auto">
            <BookOpen className="w-5 h-5" strokeWidth={1.8} />
          </div>
          <h2 className="font-serif text-xl font-medium text-[#141923] mt-4">
            {strings.vocabulary.emptyTitle}
          </h2>
          <p className="text-sm text-[#525D6E] mt-2 max-w-sm mx-auto leading-relaxed">
            {strings.vocabulary.emptyBody}
          </p>
          <button
            type="button"
            onClick={onGoToPractice}
            className="mt-6 min-h-[44px] px-5 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] transition-colors whitespace-nowrap"
          >
            {strings.vocabulary.emptyAction}
          </button>
        </div>
      ) : (
        <>
          {words.length >= 3 && (
            <div className="mt-5 relative">
              <Search className="w-4 h-4 text-[#7B8698] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={strings.vocabulary.searchPlaceholder}
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-white border border-[#E2E7EE] text-sm text-[#141923] placeholder:text-[#7B8698] focus:border-[#1B5E57]"
              />
            </div>
          )}

          {filtered.length === 0 ? (
            <p className="mt-8 text-sm text-[#6B7688] text-center">
              {strings.vocabulary.noMatches}
            </p>
          ) : (
            <div className="mt-5 rounded-2xl bg-white border border-[#E2E7EE] divide-y divide-[#ECEFF3] overflow-hidden">
              {filtered.map((item) => {
                const confirming = confirmDeleteId === item.id;
                return (
                  <div key={item.id} className="px-5 py-4 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-serif text-[18px] font-medium text-[#141923] leading-snug">
                          {item.word}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakWordQuick(item.word)}
                          aria-label={strings.wordPopup.listen}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#1B5E57] hover:bg-[#EAF2F0] transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {((showPhonetic && item.phonetic) || item.ipa || item.partOfSpeech) && (
                        <p className="text-xs text-[#6B7688] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                          {showPhonetic && item.phonetic && (
                            <span className="text-[#3E4858] font-medium">[{item.phonetic}]</span>
                          )}
                          {showPhonetic && item.phonetic && item.ipa && <span aria-hidden="true">·</span>}
                          {item.ipa && <span>{item.ipa}</span>}
                          {((showPhonetic && item.phonetic) || item.ipa) && item.partOfSpeech && (
                            <span aria-hidden="true">·</span>
                          )}
                          {item.partOfSpeech && <span>{item.partOfSpeech}</span>}
                        </p>
                      )}

                      <p className="text-[15px] font-medium text-[#1B5E57] mt-1.5 leading-snug">
                        {item.translation}
                      </p>

                      {item.exampleEn && (
                        <p className="text-xs text-[#525D6E] mt-1.5 leading-relaxed">
                          {item.exampleEn}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 flex items-center gap-1">
                      {confirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveWord(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[40px] px-3 rounded-lg bg-[#FDF2F2] text-[#9E2A2B] text-xs font-medium hover:bg-[#FCE6E6] whitespace-nowrap"
                          >
                            {strings.vocabulary.deleteConfirm}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-[#525D6E] hover:bg-[#F1F4F8] whitespace-nowrap"
                          >
                            {strings.vocabulary.cancel}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={strings.vocabulary.removeAria}
                          className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#7B8698] hover:text-[#9E2A2B] hover:bg-[#FDF2F2] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
