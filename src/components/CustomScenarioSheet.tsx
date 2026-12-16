import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import type { ScenarioCategory } from '../types';

interface CustomScenarioSheetProps {
  open: boolean;
  initialCategory: ScenarioCategory;
  loading: boolean;
  strings: UiStrings;
  onClose: () => void;
  onStart: (category: ScenarioCategory, topic: string) => void;
}

const CATEGORIES: ScenarioCategory[] = ['business', 'meeting', 'everyday'];

export function CustomScenarioSheet({
  open,
  initialCategory,
  loading,
  strings,
  onClose,
  onStart,
}: CustomScenarioSheetProps) {
  const [category, setCategory] = useState<ScenarioCategory>(initialCategory);
  const [topic, setTopic] = useState('');

  useEffect(() => {
    if (open) {
      setCategory(initialCategory);
      setTopic('');
    }
  }, [open, initialCategory]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onClose]);

  if (!open) return null;

  const canSubmit = topic.trim().length >= 3 && !loading;

  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label={strings.dialogue.close}
        onClick={() => {
          if (!loading) onClose();
        }}
        className="fixed inset-0 bg-[#141923]/30 backdrop-blur-[1px] animate-fade-in"
      />
      <div className="relative w-full bg-white border-t border-[#E2E7EE] rounded-t-3xl shadow-2xl shadow-slate-900/18 px-5 pt-2.5 pb-safe sm:pb-6 animate-slide-up max-h-[88%] overflow-y-auto no-scrollbar">
        <div className="w-9 h-1 rounded-full bg-[#D5DCE6] mx-auto mb-2.5" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-medium text-[#141923]">
            {strings.scenarios.customSheetTitle}
          </h2>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label={strings.dialogue.close}
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#525D6E] hover:bg-[#F1F4F8] disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit) onStart(category, topic.trim());
          }}
          className="mt-4 space-y-4"
        >
          <div>
            <p className="text-xs font-medium text-[#525D6E] mb-2">
              {strings.scenarios.customFormatLabel}
            </p>
            <div className="flex flex-col gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-medium text-left transition-colors ${
                      active
                        ? 'bg-[#EAF2F0] border-[#1B5E57]/40 text-[#144943]'
                        : 'bg-white border-[#E2E7EE] text-[#141923] hover:bg-[#F6F7F9]'
                    }`}
                  >
                    {strings.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="custom-topic-input" className="block text-xs font-medium text-[#525D6E] mb-2">
              {strings.scenarios.customTopicLabel}
            </label>
            <textarea
              id="custom-topic-input"
              rows={3}
              maxLength={260}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={strings.scenarios.customTopicPlaceholder}
              className="w-full rounded-xl border border-[#DCE2EA] bg-[#F9FAFB] px-3.5 py-3 text-sm text-[#141923] placeholder:text-[#7B8698] focus:bg-white focus:border-[#1B5E57] resize-none leading-relaxed"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.99] transition-all whitespace-nowrap"
          >
            {loading ? strings.scenarios.startingDialogue : strings.scenarios.customStart}
          </button>
        </form>
      </div>
    </div>
  );
}
