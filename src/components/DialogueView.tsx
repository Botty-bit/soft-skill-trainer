import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  HelpCircle,
  Languages,
  Loader2,
  Mic,
  RotateCw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { formatSourceShort, getLanguageMeta } from '../data/i18n';
import type { UiStrings } from '../data/i18n';
import { getHintApi, getSummaryApi, replyDialogueApi, transcribeAudioApi } from '../lib/api';
import { setAudioListener, stopAllAudio, toggleSpeakMessage } from '../lib/audio';
import type {
  DialogueMessage,
  DialogueSession,
  HintResponse,
  NativeLanguage,
  SessionPhrase,
  SourceLanguage,
  TappedWordSelection,
} from '../types';
import { FeedbackContent } from './FeedbackContent';
import { HintContent } from './HintContent';
import { SummarySheet } from './SummarySheet';
import { TappableText } from './TappableText';

interface DialogueViewProps {
  session: DialogueSession;
  nativeLang: NativeLanguage;
  translateFrom: SourceLanguage;
  translateTo: NativeLanguage;
  tapTranslateEnabled: boolean;
  showPhonetic: boolean;
  autoSpeak: boolean;
  hasTappedWord: boolean;
  strings: UiStrings;
  activeTokenKey: string | null;
  onWordTap: (selection: TappedWordSelection) => void;
  onOpenLanguageSheet: () => void;
  onUpdateSession: (updated: DialogueSession) => void;
  onBack: () => void;
  isPhraseSaved: (phrase: string) => boolean;
  onSavePhrase: (phrase: SessionPhrase) => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export function DialogueView({
  session,
  nativeLang,
  translateFrom,
  translateTo,
  tapTranslateEnabled,
  showPhonetic,
  autoSpeak,
  hasTappedWord,
  strings,
  activeTokenKey,
  onWordTap,
  onOpenLanguageSheet,
  onUpdateSession,
  onBack,
  isPhraseSaved,
  onSavePhrase,
}: DialogueViewProps) {
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [pendingRetryText, setPendingRetryText] = useState<string | null>(null);
  const [expandedTranslations, setExpandedTranslations] = useState<Record<string, boolean>>({});

  // Audio playback state
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing'>('idle');

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Coaching bottom sheet state
  const [selectedFeedbackMsgId, setSelectedFeedbackMsgId] = useState<string | null>(() => {
    const lastUserWithFb = [...session.messages].reverse().find((m) => m.role === 'user' && m.feedback);
    return lastUserWithFb?.id ?? null;
  });
  const [activeSheet, setActiveSheet] = useState<'feedback' | 'hint' | null>(null);

  // Hint state (invalidated when a new partner message arrives)
  const [hint, setHint] = useState<HintResponse | null>(null);
  const [hintForMsgId, setHintForMsgId] = useState<string | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintError, setHintError] = useState<string | null>(null);

  // Summary state
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastSpokenIdRef = useRef<string | null>(null);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const userReplyCount = session.messages.filter((m) => m.role === 'user').length;
  const lastPartnerMsg = [...session.messages].reverse().find((m) => m.role === 'partner') ?? null;
  const firstPartnerMsg = session.messages.find((m) => m.role === 'partner') ?? null;
  const fromShort = formatSourceShort(translateFrom, strings.translation.autoShort);
  const toShort = getLanguageMeta(translateTo).short;

  const selectedFeedbackMsg: DialogueMessage | null =
    session.messages.find((m) => m.id === selectedFeedbackMsgId && m.feedback) ??
    [...session.messages].reverse().find((m) => m.role === 'user' && m.feedback) ??
    null;

  useEffect(() => {
    setAudioListener((id, status) => {
      setPlayingId(id);
      setAudioStatus(status);
    });
    return () => {
      setAudioListener(null);
      stopAllAudio();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Reset hint when language or last partner message changes
  useEffect(() => {
    if (hintForMsgId && lastPartnerMsg && hintForMsgId !== lastPartnerMsg.id) {
      setHint(null);
      setHintError(null);
    }
  }, [lastPartnerMsg, hintForMsgId]);

  useEffect(() => {
    setHint(null);
    setHintForMsgId(null);
    setHintError(null);
  }, [nativeLang]);

  // Smooth scroll to bottom when messages change
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [session.messages.length, isSending]);

  // Auto-speak newest partner message if user enabled autoSpeak
  useEffect(() => {
    if (!autoSpeak || !lastPartnerMsg) return;
    if (lastSpokenIdRef.current === lastPartnerMsg.id) return;
    lastSpokenIdRef.current = lastPartnerMsg.id;
    void toggleSpeakMessage(lastPartnerMsg.id, lastPartnerMsg.text, session.voice);
  }, [autoSpeak, lastPartnerMsg, session.voice]);

  // Auto-resize composer textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 124)}px`;
  }, [draft]);

  // Close sheet on Escape
  useEffect(() => {
    if (!activeSheet) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setActiveSheet(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeSheet]);

  const toggleTranslation = (msgId: string) => {
    setExpandedTranslations((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? draft).trim();
    if (!text || isSending) return;

    setSendError(null);
    setPendingRetryText(null);
    setMicError(null);
    if (!overrideText) setDraft('');

    const current = sessionRef.current;
    const userMsg: DialogueMessage = {
      id: makeId('usr'),
      role: 'user',
      text,
      createdAt: Date.now(),
    };

    const optimisticSession: DialogueSession = {
      ...current,
      messages: [...current.messages, userMsg],
      updatedAt: Date.now(),
    };
    onUpdateSession(optimisticSession);
    setIsSending(true);

    try {
      const result = await replyDialogueApi({
        scenarioContext: current.promptContext,
        partnerName: current.partnerName,
        partnerRole: current.partnerRole,
        category: current.category,
        level: current.level,
        nativeLang,
        history: current.messages.map((m) => ({ role: m.role, text: m.text })),
        userMessage: text,
      });

      const partnerMsg: DialogueMessage = {
        id: makeId('prt'),
        role: 'partner',
        text: result.reply.trim(),
        translation: result.replyTranslation.trim(),
        createdAt: Date.now(),
      };

      const finalizedSession: DialogueSession = {
        ...optimisticSession,
        messages: [
          ...current.messages,
          { ...userMsg, feedback: result.feedback },
          partnerMsg,
        ],
        updatedAt: Date.now(),
      };
      onUpdateSession(finalizedSession);
      setSelectedFeedbackMsgId(userMsg.id);
    } catch (err) {
      // Revert optimistic message so user can retry cleanly
      onUpdateSession(current);
      setSendError(err instanceof Error ? err.message : 'Unable to send message.');
      setPendingRetryText(text);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const fetchHint = async () => {
    const current = sessionRef.current;
    const targetPartner = [...current.messages].reverse().find((m) => m.role === 'partner');
    if (hint && targetPartner && hintForMsgId === targetPartner.id && !hintError) {
      return;
    }

    setHintLoading(true);
    setHintError(null);
    try {
      const data = await getHintApi({
        scenarioContext: current.promptContext,
        partnerRole: current.partnerRole,
        category: current.category,
        level: current.level,
        nativeLang,
        history: current.messages.map((m) => ({ role: m.role, text: m.text })),
      });
      setHint(data);
      setHintForMsgId(targetPartner?.id ?? null);
    } catch (err) {
      setHintError(err instanceof Error ? err.message : 'Unable to load hint.');
    } finally {
      setHintLoading(false);
    }
  };

  const handleOpenHint = () => {
    setActiveSheet('hint');
    void fetchHint();
  };

  const handleOpenFeedback = (msgId: string) => {
    setSelectedFeedbackMsgId(msgId);
    setActiveSheet('feedback');
  };

  const handleUsePhrase = (english: string) => {
    setDraft(english);
    setActiveSheet(null);
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 60);
  };

  const loadSummary = async () => {
    const current = sessionRef.current;
    if (current.summary && current.nativeLang === nativeLang && !summaryError) {
      return;
    }
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const data = await getSummaryApi({
        scenarioTitle: current.title,
        scenarioContext: current.promptContext,
        category: current.category,
        level: current.level,
        nativeLang,
        history: current.messages.map((m) => ({ role: m.role, text: m.text })),
      });
      onUpdateSession({
        ...current,
        summary: data,
        updatedAt: Date.now(),
      });
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : 'Unable to build summary.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleFinish = () => {
    setSummaryOpen(true);
    void loadSummary();
  };

  const handleToggleRecording = async () => {
    setMicError(null);

    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError(strings.dialogue.micUnsupported);
      return;
    }

    try {
      stopAllAudio();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '';

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        if (!chunks.length) return;

        const actualMime = (recorder.mimeType || 'audio/webm').split(';')[0];
        const blob = new Blob(chunks, { type: actualMime });
        if (blob.size < 400) return;

        setIsTranscribing(true);
        try {
          const base64 = await blobToBase64(blob);
          const { text } = await transcribeAudioApi({ audioBase64: base64, mimeType: actualMime });
          if (text) {
            setDraft((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
            textareaRef.current?.focus();
          }
        } catch (err) {
          setMicError(err instanceof Error ? err.message : strings.dialogue.micUnsupported);
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError(strings.dialogue.micDenied);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F6F7F9] overflow-hidden">
      {/* Compact phone chat header */}
      <header className="h-[52px] shrink-0 bg-white border-b border-[#E2E7EE] px-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                onBack();
              }}
              aria-label={strings.dialogue.back}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#141923] hover:bg-[#F1F4F8] transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="w-9 h-9 rounded-full bg-[#EAF2F0] text-[#1B5E57] font-serif text-sm font-semibold flex items-center justify-center shrink-0 select-none">
              {session.partnerInitials}
            </div>

            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-[#141923] truncate leading-tight">
                {session.partnerName}
              </h1>
              <p className="text-xs text-[#6B7688] truncate leading-tight mt-0.5">
                {session.title}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {userReplyCount > 0 && (
              <button
                type="button"
                onClick={handleFinish}
                className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#1B5E57] hover:bg-[#EAF2F0] transition-colors whitespace-nowrap"
              >
                {session.summary ? strings.dialogue.summary : strings.dialogue.finish}
              </button>
            )}
          </div>
        </header>

        {/* Scrollable messages */}
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-3.5 py-4">
          <div className="w-full space-y-4">
            {/* Calm goal lead-in */}
            {session.goal && (
              <div className="rounded-xl bg-[#ECEFF3]/80 px-3.5 py-2.5 text-xs text-[#3E4858] leading-relaxed">
                <span className="font-semibold text-[#141923]">{strings.dialogue.goalLabel}: </span>
                {session.goal}
              </div>
            )}

            {session.messages.map((msg) => {
              if (msg.role === 'partner') {
                const isThisPlaying = playingId === msg.id && audioStatus === 'playing';
                const isThisLoading = playingId === msg.id && audioStatus === 'loading';
                const showTrans = Boolean(expandedTranslations[msg.id]);
                const isFirst = firstPartnerMsg?.id === msg.id;

                return (
                  <div key={msg.id} className="flex flex-col items-start animate-fade-in">
                    <div className="max-w-[90%] rounded-2xl rounded-tl-md bg-white border border-[#E2E7EE] px-3.5 py-3 text-[15px] text-[#141923]">
                      <TappableText
                        text={msg.text}
                        messageId={msg.id}
                        activeTokenKey={activeTokenKey}
                        enabled={tapTranslateEnabled}
                        onWordTap={onWordTap}
                      />

                      {showTrans && msg.translation && (
                        <div className="mt-3 pt-2.5 border-t border-[#ECEFF3] text-sm text-[#525D6E] leading-relaxed">
                          <TappableText
                            text={msg.translation}
                            messageId={`tr-${msg.id}`}
                            activeTokenKey={activeTokenKey}
                            enabled={tapTranslateEnabled}
                            subtleUnderline={false}
                            onWordTap={onWordTap}
                            className="leading-relaxed"
                          />
                        </div>
                      )}
                    </div>

                    <div className="mt-1 pl-1 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void toggleSpeakMessage(msg.id, msg.text, session.voice)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-1 text-xs font-medium text-[#525D6E] hover:text-[#1B5E57] transition-colors whitespace-nowrap"
                      >
                        {isThisLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B5E57]" />
                        ) : isThisPlaying ? (
                          <Square className="w-3 h-3 fill-[#1B5E57] text-[#1B5E57]" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {isThisPlaying ? strings.dialogue.stopAudio : strings.dialogue.listen}
                      </button>

                      {msg.translation && (
                        <button
                          type="button"
                          onClick={() => toggleTranslation(msg.id)}
                          className="inline-flex items-center min-h-[40px] px-1 text-xs font-medium text-[#525D6E] hover:text-[#1B5E57] transition-colors whitespace-nowrap"
                        >
                          {showTrans ? strings.dialogue.hideTranslation : strings.dialogue.translate}
                        </button>
                      )}
                    </div>

                    {isFirst && tapTranslateEnabled && !hasTappedWord && (
                      <p className="mt-0.5 pl-2 text-xs text-[#6B7688] leading-relaxed">
                        {strings.translation.tapHintPair(fromShort, toShort)}
                      </p>
                    )}
                  </div>
                );
              }

              const fb = msg.feedback;
              const verdictColor =
                fb?.verdict === 'great'
                  ? 'text-[#1B5E57]'
                  : fb?.verdict === 'polish'
                    ? 'text-[#8A5300]'
                    : 'text-[#525D6E]';

              return (
                <div key={msg.id} className="flex flex-col items-end animate-fade-in">
                  <div className="max-w-[86%] rounded-2xl rounded-tr-md bg-[#1B5E57] px-3.5 py-3 text-[15px] text-white">
                    <TappableText
                      text={msg.text}
                      messageId={msg.id}
                      activeTokenKey={activeTokenKey}
                      enabled={tapTranslateEnabled}
                      onWordTap={onWordTap}
                      tone="inverse"
                    />
                  </div>

                  {fb && (
                    <button
                      type="button"
                      onClick={() => handleOpenFeedback(msg.id)}
                      className={`mt-1 pr-1 inline-flex items-center gap-1 min-h-[40px] px-1 text-xs font-medium hover:opacity-80 transition-opacity whitespace-nowrap ${verdictColor}`}
                    >
                      <span>{strings.dialogue.review}</span>
                      <span aria-hidden="true" className="text-[#9AA5B4]">
                        ·
                      </span>
                      <span>{strings.dialogue.verdicts[fb.verdict]}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start animate-fade-in" aria-live="polite">
                <p className="rounded-2xl rounded-tl-md bg-white border border-[#E2E7EE] px-4 py-3 text-sm text-[#6B7688]">
                  {strings.dialogue.typing}
                </p>
              </div>
            )}

            {sendError && (
              <div className="rounded-xl bg-[#FDF2F2] border border-[#F5D0D0] p-3.5 flex flex-col gap-3">
                <p className="text-sm text-[#8B1E20] leading-relaxed">{sendError}</p>
                {pendingRetryText && (
                  <button
                    type="button"
                    onClick={() => void handleSend(pendingRetryText)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-white border border-[#E2E7EE] text-xs font-medium text-[#141923] hover:bg-[#F6F7F9] whitespace-nowrap shrink-0"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    {strings.dialogue.retry}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom composer */}
        <div className="shrink-0 bg-white border-t border-[#E2E7EE] px-3 pt-1.5 pb-safe sm:pb-6">
          <div className="w-full">
            <div className="flex items-center justify-between gap-2 mb-1">
              <button
                type="button"
                onClick={handleOpenHint}
                disabled={isSending || session.messages.length === 0}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-1 text-xs font-medium text-[#1B5E57] hover:text-[#144943] disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {strings.dialogue.howToAnswer}
              </button>

              <button
                type="button"
                onClick={onOpenLanguageSheet}
                aria-label={strings.translation.pairAria}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-2 -mr-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tapTranslateEnabled
                    ? 'text-[#525D6E] hover:text-[#1B5E57] hover:bg-[#F1F4F8]'
                    : 'text-[#8B96A6] hover:text-[#525D6E] hover:bg-[#F1F4F8]'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                {tapTranslateEnabled ? `${fromShort} → ${toShort}` : strings.translation.disabledNote}
              </button>
            </div>

            {(isRecording || isTranscribing || micError) && (
              <p
                className={`text-xs mb-1.5 px-1 leading-snug ${
                  micError ? 'text-[#9E2A2B]' : isRecording ? 'text-[#9E2A2B] font-medium' : 'text-[#525D6E]'
                }`}
              >
                {micError || (isRecording ? strings.dialogue.recording : strings.dialogue.transcribing)}
              </p>
            )}

            <div className="flex items-end gap-1 rounded-2xl bg-[#F6F7F9] border border-[#DCE2EA] focus-within:bg-white focus-within:border-[#1B5E57] p-1.5 transition-colors">
              <textarea
                ref={textareaRef}
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={strings.dialogue.inputPlaceholder}
                disabled={isSending || isTranscribing}
                className="flex-1 bg-transparent px-2.5 py-2 text-[15px] text-[#141923] placeholder:text-[#7B8698] focus:outline-none resize-none max-h-32 overflow-y-auto leading-snug"
              />

              <button
                type="button"
                onClick={() => void handleToggleRecording()}
                disabled={isSending || isTranscribing}
                aria-label={isRecording ? strings.dialogue.recordStop : strings.dialogue.recordStart}
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors shrink-0 disabled:opacity-40 ${
                  isRecording
                    ? 'bg-[#FDF2F2] text-[#9E2A2B] hover:bg-[#FCE6E6]'
                    : 'text-[#525D6E] hover:bg-[#E9EDF2] hover:text-[#141923]'
                }`}
              >
                {isTranscribing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isRecording ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Mic className="w-[19px] h-[19px]" strokeWidth={1.9} />
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={!draft.trim() || isSending || isTranscribing}
                aria-label={strings.dialogue.send}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#1B5E57] text-white hover:bg-[#144943] disabled:opacity-35 disabled:cursor-not-allowed active:scale-95 transition-all shrink-0"
              >
                <ArrowUp className="w-5 h-5" strokeWidth={2.1} />
              </button>
            </div>
          </div>
        </div>
      {/* Bottom sheet for Feedback or Hint */}
      {activeSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label={strings.dialogue.close}
            onClick={() => setActiveSheet(null)}
            className="fixed inset-0 bg-[#141923]/30 backdrop-blur-[1px] animate-fade-in"
          />
          <div className="relative w-full max-h-[82%] flex flex-col bg-white border-t border-[#E2E7EE] rounded-t-3xl shadow-2xl shadow-slate-900/18 animate-slide-up">
            <div className="px-5 pt-2.5 pb-3 border-b border-[#ECEFF3] shrink-0">
              <div className="w-9 h-1 rounded-full bg-[#D5DCE6] mx-auto mb-2.5" aria-hidden="true" />
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-lg font-medium text-[#141923]">
                  {activeSheet === 'feedback' ? strings.feedback.title : strings.hint.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSheet(null)}
                  aria-label={strings.dialogue.close}
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#525D6E] hover:bg-[#F1F4F8]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-safe sm:pb-6">
              {activeSheet === 'feedback' && selectedFeedbackMsg?.feedback && (
                <FeedbackContent
                  messageId={selectedFeedbackMsg.id}
                  originalText={selectedFeedbackMsg.text}
                  feedback={selectedFeedbackMsg.feedback}
                  strings={strings}
                  activeTokenKey={activeTokenKey}
                  tapTranslateEnabled={tapTranslateEnabled}
                  onWordTap={onWordTap}
                />
              )}
              {activeSheet === 'hint' && (
                <HintContent
                  hint={hint}
                  loading={hintLoading}
                  error={hintError}
                  strings={strings}
                  activeTokenKey={activeTokenKey}
                  tapTranslateEnabled={tapTranslateEnabled}
                  onWordTap={onWordTap}
                  onUsePhrase={handleUsePhrase}
                  onRetry={() => void fetchHint()}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary modal/sheet */}
      <SummarySheet
        open={summaryOpen}
        summary={session.summary ?? null}
        loading={summaryLoading}
        error={summaryError}
        showPhonetic={showPhonetic}
        strings={strings}
        isPhraseSaved={isPhraseSaved}
        onSavePhrase={onSavePhrase}
        onRetry={() => void loadSummary()}
        onContinue={() => setSummaryOpen(false)}
        onDone={() => {
          setSummaryOpen(false);
          stopAllAudio();
          onBack();
        }}
      />
    </div>
  );
}
