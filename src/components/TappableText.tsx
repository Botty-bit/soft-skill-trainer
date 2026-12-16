import { useMemo } from 'react';
import type { MouseEvent } from 'react';
import type { TappedWordSelection } from '../types';

interface TappableTextProps {
  text: string;
  messageId: string;
  activeTokenKey: string | null;
  onWordTap: (selection: TappedWordSelection) => void;
  tone?: 'default' | 'inverse';
  enabled?: boolean;
  subtleUnderline?: boolean;
  className?: string;
}

interface TextPart {
  value: string;
  isWord: boolean;
  start: number;
}

function tokenize(text: string): TextPart[] {
  const regex = /(\p{L}+(?:['’-]\p{L}+)*)/gu;
  const parts: TextPart[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push({
        value: text.slice(lastIndex, match.index),
        isWord: false,
        start: lastIndex,
      });
    }
    parts.push({
      value: match[0],
      isWord: true,
      start: match.index,
    });
    lastIndex = match.index + match[0].length;
    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push({
      value: text.slice(lastIndex),
      isWord: false,
      start: lastIndex,
    });
  }

  return parts;
}

function extractSentence(text: string, index: number): string {
  const before = text.slice(0, index);
  const after = text.slice(index);

  const startMatch = Math.max(
    before.lastIndexOf('. '),
    before.lastIndexOf('! '),
    before.lastIndexOf('? '),
    before.lastIndexOf('\n'),
  );
  const start = startMatch === -1 ? 0 : startMatch + 1;

  const endRel = after.search(/[.!?](?:\s|$)|\n/);
  const end = endRel === -1 ? text.length : index + endRel + 1;

  return text.slice(start, end).trim() || text.trim();
}

export function TappableText({
  text,
  messageId,
  activeTokenKey,
  onWordTap,
  tone = 'default',
  enabled = true,
  subtleUnderline = true,
  className = '',
}: TappableTextProps) {
  const parts = useMemo(() => (enabled ? tokenize(text) : []), [text, enabled]);

  if (!enabled) {
    return <span className={`leading-[1.68] ${className}`}>{text}</span>;
  }

  const handleClick = (part: TextPart, tokenKey: string, event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    onWordTap({
      word: part.value.replace(/’/g, "'"),
      sentence: extractSentence(text, part.start),
      messageId,
      tokenKey,
      rect: {
        top: rect.top,
        left: rect.left,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      },
    });
  };

  const baseUnderline = subtleUnderline
    ? tone === 'inverse'
      ? 'underline decoration-dotted decoration-white/35 underline-offset-[4px]'
      : 'underline decoration-dotted decoration-[#B5C0CE]/75 underline-offset-[4px]'
    : '';

  const wordStyle =
    tone === 'inverse'
      ? `${baseUnderline} hover:bg-white/20 hover:decoration-white/80 active:bg-white/25 focus-visible:outline-white`
      : `${baseUnderline} hover:bg-[#EAF2F0] hover:text-[#144943] hover:decoration-[#1B5E57]/60 active:bg-[#DCE9E6]`;

  const activeStyle =
    tone === 'inverse'
      ? 'bg-white/25 underline decoration-solid decoration-white/85 underline-offset-[4px]'
      : 'bg-[#1B5E57]/15 text-[#144943] underline decoration-solid decoration-[#1B5E57]/75 underline-offset-[4px]';

  return (
    <span className={`leading-[1.7] ${className}`}>
      {parts.map((part, idx) => {
        if (!part.isWord) {
          return <span key={idx}>{part.value}</span>;
        }
        const tokenKey = `${messageId}:${idx}:${part.value.toLowerCase()}`;
        const isActive = activeTokenKey === tokenKey;
        return (
          <button
            key={tokenKey}
            type="button"
            onClick={(e) => handleClick(part, tokenKey, e)}
            className={`inline p-0 px-[1.5px] -mx-[1.5px] py-[2px] rounded-[4px] text-inherit text-left transition-colors duration-150 ${
              isActive ? activeStyle : wordStyle
            }`}
          >
            {part.value}
          </button>
        );
      })}
    </span>
  );
}
