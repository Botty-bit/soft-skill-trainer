import { Volume2 } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import { speakWordQuick } from '../lib/audio';
import type { MessageFeedback, TappedWordSelection } from '../types';
import { TappableText } from './TappableText';

interface FeedbackContentProps {
  messageId: string;
  originalText: string;
  feedback: MessageFeedback;
  strings: UiStrings;
  activeTokenKey: string | null;
  tapTranslateEnabled?: boolean;
  onWordTap: (selection: TappedWordSelection) => void;
}

export function FeedbackContent({
  messageId,
  originalText,
  feedback,
  strings,
  activeTokenKey,
  tapTranslateEnabled = true,
  onWordTap,
}: FeedbackContentProps) {
  const verdictTone =
    feedback.verdict === 'great'
      ? 'text-[#1B5E57]'
      : feedback.verdict === 'polish'
        ? 'text-[#8A5300]'
        : 'text-[#3E4858]';

  const sameEnglish =
    feedback.englishNatural.trim().toLowerCase() === originalText.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <div>
        <p className={`text-sm font-semibold ${verdictTone}`}>
          {strings.dialogue.verdicts[feedback.verdict]}
        </p>
        <p className="text-xs text-[#6B7688] mt-1 leading-relaxed">
          {strings.feedback.yourReply}: {originalText}
        </p>
      </div>

      {/* Natural English */}
      <div className="pt-4 border-t border-[#ECEFF3]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#525D6E]">
            {strings.feedback.naturalEnglish}
          </p>
          <button
            type="button"
            onClick={() => speakWordQuick(feedback.englishNatural)}
            aria-label={strings.dialogue.listen}
            className="min-w-[36px] min-h-[36px] -mr-1.5 flex items-center justify-center rounded-lg text-[#1B5E57] hover:bg-[#EAF2F0] transition-colors"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-2 rounded-xl bg-[#F6F7F9] px-3.5 py-3 text-[15px] text-[#141923]">
          <TappableText
            text={feedback.englishNatural}
            messageId={`fb-nat-${messageId}`}
            activeTokenKey={activeTokenKey}
            enabled={tapTranslateEnabled}
            onWordTap={onWordTap}
          />
        </div>

        {sameEnglish && feedback.englishNotes.length === 0 ? (
          <p className="mt-2.5 text-sm text-[#1B5E57] leading-relaxed">
            {strings.feedback.noLanguageIssues}
          </p>
        ) : (
          feedback.englishNotes.length > 0 && (
            <ul className="mt-3 space-y-2">
              {feedback.englishNotes.map((note, idx) => (
                <li key={idx} className="text-sm text-[#3E4858] leading-relaxed flex gap-2">
                  <span className="text-[#9AA5B4] select-none shrink-0" aria-hidden="true">
                    —
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          )
        )}
      </div>

      {/* Soft skills */}
      <div className="pt-4 border-t border-[#ECEFF3] space-y-3">
        <p className="text-xs font-semibold text-[#525D6E]">
          {strings.feedback.softSkills}
        </p>

        {feedback.softSkillPraise && (
          <div>
            <p className="text-xs text-[#1B5E57] font-medium">
              {strings.feedback.whatWorked}
            </p>
            <p className="text-sm text-[#141923] mt-0.5 leading-relaxed">
              {feedback.softSkillPraise}
            </p>
          </div>
        )}

        {feedback.softSkillTip && (
          <div>
            <p className="text-xs text-[#525D6E] font-medium">
              {strings.feedback.tryNext}
            </p>
            <p className="text-sm text-[#141923] mt-0.5 leading-relaxed">
              {feedback.softSkillTip}
            </p>
          </div>
        )}
      </div>

      {/* Alternative phrasing */}
      {feedback.alternativePhrase && (
        <div className="pt-4 border-t border-[#ECEFF3]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#525D6E]">
              {strings.feedback.alternative}
              {feedback.alternativeLabel ? ` · ${feedback.alternativeLabel}` : ''}
            </p>
            <button
              type="button"
              onClick={() => speakWordQuick(feedback.alternativePhrase)}
              aria-label={strings.dialogue.listen}
              className="min-w-[36px] min-h-[36px] -mr-1.5 flex items-center justify-center rounded-lg text-[#1B5E57] hover:bg-[#EAF2F0] transition-colors"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 rounded-xl bg-[#EAF2F0]/65 px-3.5 py-3 text-[15px] text-[#141923]">
            <TappableText
              text={feedback.alternativePhrase}
              messageId={`fb-alt-${messageId}`}
              activeTokenKey={activeTokenKey}
              enabled={tapTranslateEnabled}
              onWordTap={onWordTap}
            />
          </div>
        </div>
      )}
    </div>
  );
}
