import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Globe, MessageSquare, PenLine } from 'lucide-react';
import { formatSourceShort, getLanguageMeta, LEVELS } from '../data/i18n';
import type { UiStrings } from '../data/i18n';
import { CATEGORY_LIST, getCategoryMeta, getScenariosByCategory } from '../data/scenarios';
import type {
  DialogueSession,
  EnglishLevel,
  NativeLanguage,
  Scenario,
  ScenarioCategory,
  SourceLanguage,
} from '../types';

interface ScenariosViewProps {
  lang: NativeLanguage;
  translateFrom: SourceLanguage;
  translateTo: NativeLanguage;
  tapTranslateEnabled: boolean;
  level: EnglishLevel;
  strings: UiStrings;
  recentSession: DialogueSession | null;
  startingScenarioId: string | null;
  startError: string | null;
  onChangeLevel: (level: EnglishLevel) => void;
  onOpenLanguageSheet: () => void;
  onSelectScenario: (scenario: Scenario) => void;
  onOpenCustom: (category: ScenarioCategory) => void;
  onResumeSession: (session: DialogueSession) => void;
}

export function ScenariosView({
  lang,
  translateFrom,
  translateTo,
  tapTranslateEnabled,
  level,
  strings,
  recentSession,
  startingScenarioId,
  startError,
  onChangeLevel,
  onOpenLanguageSheet,
  onSelectScenario,
  onOpenCustom,
  onResumeSession,
}: ScenariosViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ScenarioCategory | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const langMeta = getLanguageMeta(lang);
  const langButtonLabel = tapTranslateEnabled
    ? `${formatSourceShort(translateFrom, strings.translation.autoShort)} → ${getLanguageMeta(translateTo).short}`
    : langMeta.short;

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  if (selectedCategory) {
    const meta = getCategoryMeta(selectedCategory);
    const items = getScenariosByCategory(selectedCategory);

    return (
      <div className="w-full px-4 pt-2.5 pb-6 animate-fade-in">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="inline-flex items-center gap-1.5 min-h-[44px] -ml-2 px-2 rounded-xl text-sm font-medium text-[#525D6E] hover:text-[#141923] hover:bg-[#ECEFF3]/70 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {strings.scenarios.backToFormats}
          </button>

          <button
            type="button"
            onClick={onOpenLanguageSheet}
            aria-label={strings.translation.pairAria}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-xl bg-white border border-[#E2E7EE] text-xs font-semibold text-[#141923] whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#525D6E] shrink-0" />
            {langButtonLabel}
          </button>
        </div>

        <div className="mt-3 flex items-center gap-3.5">
          <div className="w-[72px] h-[56px] rounded-xl overflow-hidden bg-[#E5EAEF] shrink-0">
            {failedImages[meta.id] ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#DCE6E4] to-[#E9EEF3] text-[#1B5E57]">
                <MessageSquare className="w-5 h-5" strokeWidth={1.6} />
              </div>
            ) : (
              <img
                src={meta.imageUrl}
                alt={meta.imageAlt[lang]}
                referrerPolicy="no-referrer"
                onError={() => markImageFailed(meta.id)}
                className="w-full h-full object-cover object-[50%_20%]"
              />
            )}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-[22px] font-medium tracking-tight text-[#141923] leading-tight">
              {meta.title[lang]}
            </h1>
            <p className="text-xs text-[#525D6E] mt-1 leading-relaxed">
              {meta.subtitle[lang]}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#525D6E] whitespace-nowrap">
            {strings.scenarios.levelLabel}
          </span>
          <div
            className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#ECEFF3]"
            role="group"
            aria-label={strings.scenarios.levelLabel}
          >
            {LEVELS.map((lv) => {
              const active = level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => onChangeLevel(lv)}
                  className={`min-h-[34px] min-w-[44px] px-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                    active ? 'bg-white text-[#141923] shadow-sm' : 'text-[#525D6E] hover:text-[#141923]'
                  }`}
                >
                  {lv}
                </button>
              );
            })}
          </div>
        </div>

        {startError && (
          <div className="mt-3.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0D0] px-3.5 py-2.5 text-xs text-[#8B1E20] leading-relaxed">
            {startError}
          </div>
        )}

        <div className="mt-4 rounded-2xl bg-white border border-[#E2E7EE] divide-y divide-[#ECEFF3] overflow-hidden">
          {items.map((scenario) => {
            const isStarting = startingScenarioId === scenario.id;
            const disabled = startingScenarioId !== null;
            return (
              <button
                key={scenario.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectScenario(scenario)}
                className="w-full px-4 py-4 text-left flex items-center justify-between gap-3 hover:bg-[#F8FAFB] active:bg-[#F1F5F6] disabled:opacity-60 transition-colors duration-150"
              >
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-[#141923] leading-snug">
                    {scenario.title[lang]}
                  </h2>
                  <p className="text-[13px] text-[#525D6E] mt-1 leading-relaxed">
                    {scenario.shortContext[lang]}
                  </p>
                  <p className="text-[11.5px] text-[#6B7688] mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>{scenario.partnerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#1B5E57] font-medium">{scenario.softSkill[lang]}</span>
                  </p>
                </div>

                <div className="shrink-0 flex items-center text-[#1B5E57]">
                  {isStarting ? (
                    <span className="text-[11px] font-medium whitespace-nowrap">
                      {strings.scenarios.startingDialogue}
                    </span>
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#7B8698]" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={startingScenarioId !== null}
          onClick={() => onOpenCustom(selectedCategory)}
          className="mt-3.5 w-full min-h-[50px] px-4 rounded-2xl bg-white border border-[#E2E7EE] flex items-center justify-between gap-3 text-left hover:border-[#1B5E57]/40 transition-colors disabled:opacity-60"
        >
          <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#141923]">
            <PenLine className="w-4 h-4 text-[#1B5E57] shrink-0" />
            {strings.scenarios.customTitle}
          </span>
          <span className="text-xs font-medium text-[#1B5E57] whitespace-nowrap">
            {strings.scenarios.customAction}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full px-4 pt-2.5 pb-6 animate-fade-in">
      {/* Compact phone header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="font-serif text-[22px] font-semibold tracking-tight text-[#141923] whitespace-nowrap">
          Takt
        </span>
        <button
          type="button"
          onClick={onOpenLanguageSheet}
          aria-label={strings.translation.pairAria}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-xl bg-white border border-[#E2E7EE] text-xs font-semibold text-[#141923] hover:bg-[#F8FAFB] transition-colors whitespace-nowrap shrink-0"
        >
          <Globe className="w-3.5 h-3.5 text-[#525D6E] shrink-0" />
          {langButtonLabel}
        </button>
      </div>

      {/* Greeting */}
      <h1 className="font-serif text-[26px] font-medium tracking-tight text-[#141923] leading-[1.18]">
        {strings.scenarios.heading}
      </h1>
      <p className="text-[13.5px] text-[#525D6E] mt-1.5 leading-relaxed">
        {strings.scenarios.subheading}
      </p>

      {/* Level switcher */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#525D6E] whitespace-nowrap">
          {strings.scenarios.levelLabel}
        </span>
        <div
          className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#ECEFF3]"
          role="group"
          aria-label={strings.scenarios.levelLabel}
        >
          {LEVELS.map((lv) => {
            const active = level === lv;
            return (
              <button
                key={lv}
                type="button"
                onClick={() => onChangeLevel(lv)}
                className={`min-h-[34px] min-w-[44px] px-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                  active ? 'bg-white text-[#141923] shadow-sm' : 'text-[#525D6E] hover:text-[#141923]'
                }`}
              >
                {lv}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle resume card when a dialogue exists */}
      {recentSession && recentSession.messages.length > 0 && (
        <button
          type="button"
          onClick={() => onResumeSession(recentSession)}
          className="mt-4 w-full rounded-2xl bg-white border border-[#E2E7EE] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:border-[#1B5E57]/40 transition-colors"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#1B5E57]">
              {strings.scenarios.continueLabel}
            </p>
            <p className="text-sm font-semibold text-[#141923] truncate mt-0.5">
              {recentSession.title}
            </p>
            <p className="text-[11.5px] text-[#6B7688] mt-0.5 tabular-nums truncate">
              {strings.categories[recentSession.category]} ·{' '}
              {strings.history.replies(recentSession.messages.filter((m) => m.role === 'user').length)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E57] whitespace-nowrap shrink-0">
            {strings.scenarios.continueAction}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      {startError && (
        <div className="mt-3.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0D0] px-3.5 py-2.5 text-xs text-[#8B1E20] leading-relaxed">
          {startError}
        </div>
      )}

      {/* Three core conversation format cards stacked cleanly for mobile */}
      <div className="mt-4 flex flex-col gap-3.5">
        {CATEGORY_LIST.map((cat) => {
          const count = getScenariosByCategory(cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className="group w-full flex flex-col text-left rounded-2xl bg-white border border-[#E2E7EE] overflow-hidden hover:border-[#1B5E57]/45 active:scale-[0.99] transition-all duration-150"
            >
              <div className="w-full aspect-[16/9] bg-[#E5EAEF] overflow-hidden">
                {failedImages[cat.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#DCE6E4] to-[#E9EEF3] text-[#1B5E57] p-4">
                    <MessageSquare className="w-6 h-6" strokeWidth={1.6} />
                    <span className="font-serif text-sm font-medium text-[#144943]">
                      {cat.title[lang]}
                    </span>
                  </div>
                ) : (
                  <img
                    src={cat.imageUrl}
                    alt={cat.imageAlt[lang]}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(cat.id)}
                    className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.02] transition-transform duration-300"
                  />
                )}
              </div>

              <div className="p-4">
                <h2 className="font-serif text-[19px] font-medium text-[#141923] leading-snug">
                  {cat.title[lang]}
                </h2>
                <p className="text-[13px] text-[#525D6E] mt-1 leading-relaxed">
                  {cat.subtitle[lang]}
                </p>
                <div className="mt-3 pt-2.5 border-t border-[#ECEFF3] flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-[#6B7688] tabular-nums whitespace-nowrap">
                    {strings.scenarios.countLabel(count)} · {cat.duration[lang]}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#1B5E57] whitespace-nowrap">
                    {strings.scenarios.chooseAction}
                    <ChevronRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom topic entry */}
      <button
        type="button"
        onClick={() => onOpenCustom('business')}
        className="mt-3.5 w-full rounded-2xl bg-white border border-[#E2E7EE] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:border-[#1B5E57]/40 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#EAF2F0] text-[#1B5E57] flex items-center justify-center shrink-0">
            <PenLine className="w-4 h-4" strokeWidth={1.9} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#141923] leading-snug">
              {strings.scenarios.customTitle}
            </p>
            <p className="text-xs text-[#525D6E] mt-0.5 leading-snug">
              {strings.scenarios.customSubtitle}
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-[#7B8698] shrink-0" />
      </button>
    </div>
  );
}
