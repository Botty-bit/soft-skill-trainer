import { CornerDownLeft, RotateCw } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import type { HintResponse, TappedWordSelection } from '../types';
import { TappableText } from './TappableText';

interface HintContentProps {
  hint: HintResponse | null;
  loading: boolean;
  error: string | null;
  strings: UiStrings;
  activeTokenKey: string | null;
  tapTranslateEnabled?: boolean;
  onWordTap: (selection: TappedWordSelection) => void;
  onUsePhrase: (english: string) => void;
  onRetry: () => void;
}

export function HintContent({
  hint,
  loading,
  error,
  strings,
  activeTokenKey,
  tapTranslateEnabled = true,
  onWordTap,
  onUsePhrase,
  onRetry,
}: HintContentProps) {
  if (loading) {
    return (
      <div className="space-y-3" aria-live="polite">
        <div className="h-4 rounded bg-[#ECEFF3] w-1/4" />
        <div className="h-14 rounded-xl bg-[#F6F7F9] w-full" />
        <div className="h-20 rounded-xl bg-[#F6F7F9] w-full" />
        <div className="h-20 rounded-xl bg-[#F6F7F9] w-full" />
        <p className="text-xs text-[#525D6E]">{strings.hint.loading}</p>
      </div>
    );
  }

  if (error) {
    return (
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
    );
  }

  if (!hint) return null;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-[#1B5E57]">
          {strings.hint.strategyLabel}
        </p>
        <p className="text-sm text-[#141923] mt-1.5 leading-relaxed">
          {hint.strategy}
        </p>
      </div>

      <div className="pt-4 border-t border-[#ECEFF3]">
        <p className="text-xs font-semibold text-[#525D6E] mb-3">
          {strings.hint.optionsLabel}
        </p>
        <div className="divide-y divide-[#ECEFF3]">
          {hint.suggestions.map((item, idx) => (
            <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
              <p className="text-xs text-[#6B7688] mb-1.5">{item.note}</p>
              <div className="text-[15px] text-[#141923]">
                <TappableText
                  text={item.english}
                  messageId={`hint-opt-${idx}`}
                  activeTokenKey={activeTokenKey}
                  enabled={tapTranslateEnabled}
                  onWordTap={onWordTap}
                />
              </div>
              <button
                type="button"
                onClick={() => onUsePhrase(item.english)}
                className="mt-2 inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-[#1B5E57] hover:text-[#144943] transition-colors whitespace-nowrap"
              >
                <CornerDownLeft className="w-3.5 h-3.5" />
                {strings.hint.usePhrase}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
