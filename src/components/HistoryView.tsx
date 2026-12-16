import { useState } from 'react';
import { ChevronRight, Clock, Trash2 } from 'lucide-react';
import { getLanguageMeta } from '../data/i18n';
import type { UiStrings } from '../data/i18n';
import type { DialogueSession, NativeLanguage } from '../types';

interface HistoryViewProps {
  sessions: DialogueSession[];
  lang: NativeLanguage;
  strings: UiStrings;
  onOpenSession: (session: DialogueSession) => void;
  onDeleteSession: (id: string) => void;
  onGoToPractice: () => void;
}

function formatDate(ts: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(ts));
  } catch {
    return '';
  }
}

export function HistoryView({
  sessions,
  lang,
  strings,
  onOpenSession,
  onDeleteSession,
  onGoToPractice,
}: HistoryViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const locale = getLanguageMeta(lang).locale;

  return (
    <div className="w-full px-4 pt-4 pb-6 animate-fade-in">
      <h1 className="font-serif text-[26px] font-medium tracking-tight text-[#141923] leading-tight">
        {strings.history.heading}
      </h1>
      <p className="text-[13.5px] text-[#525D6E] mt-1 leading-relaxed">
        {strings.history.subheading}
      </p>

      {sessions.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white border border-[#E2E7EE] px-6 py-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF2F0] text-[#1B5E57] flex items-center justify-center mx-auto">
            <Clock className="w-5 h-5" strokeWidth={1.8} />
          </div>
          <h2 className="font-serif text-xl font-medium text-[#141923] mt-4">
            {strings.history.emptyTitle}
          </h2>
          <p className="text-sm text-[#525D6E] mt-2 max-w-sm mx-auto leading-relaxed">
            {strings.history.emptyBody}
          </p>
          <button
            type="button"
            onClick={onGoToPractice}
            className="mt-6 min-h-[44px] px-5 rounded-xl bg-[#1B5E57] text-white text-sm font-medium hover:bg-[#144943] transition-colors whitespace-nowrap"
          >
            {strings.history.emptyAction}
          </button>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl bg-white border border-[#E2E7EE] divide-y divide-[#ECEFF3] overflow-hidden">
          {sessions.map((session) => {
            const replyCount = session.messages.filter((m) => m.role === 'user').length;
            const lastMsg = session.messages[session.messages.length - 1];
            const confirming = confirmDeleteId === session.id;

            return (
              <div key={session.id} className="flex items-stretch hover:bg-[#F8FAFB] transition-colors">
                <button
                  type="button"
                  onClick={() => onOpenSession(session)}
                  className="flex-1 min-w-0 px-5 py-4 text-left flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-semibold text-[#141923] truncate leading-snug">
                      {session.title}
                    </h2>
                    <p className="text-xs text-[#6B7688] mt-1 flex flex-wrap items-center gap-x-1.5 tabular-nums">
                      <span>{strings.categories[session.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{strings.history.replies(replyCount)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(session.updatedAt, locale)}</span>
                      {session.summary && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#1B5E57] font-medium">{strings.history.completed}</span>
                        </>
                      )}
                    </p>
                    {lastMsg && (
                      <p className="text-xs text-[#525D6E] mt-1.5 truncate">
                        {lastMsg.text}
                      </p>
                    )}
                  </div>
                  {!confirming && <ChevronRight className="w-4 h-4 text-[#9AA5B4] shrink-0" />}
                </button>

                <div className="flex items-center pr-3 shrink-0">
                  {confirming ? (
                    <div className="flex items-center gap-1 pl-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSession(session.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[40px] px-3 rounded-lg bg-[#FDF2F2] text-[#9E2A2B] text-xs font-medium hover:bg-[#FCE6E6] whitespace-nowrap"
                      >
                        {strings.history.deleteConfirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-[#525D6E] hover:bg-[#ECEFF3] whitespace-nowrap"
                      >
                        {strings.history.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(session.id)}
                      aria-label={strings.history.removeAria}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#7B8698] hover:text-[#9E2A2B] hover:bg-[#FDF2F2] transition-colors"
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
    </div>
  );
}
