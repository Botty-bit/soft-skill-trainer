import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

interface PhoneFrameProps {
  topTone?: 'canvas' | 'white';
  children: ReactNode;
}

function formatClock(date: Date): string {
  const h = date.getHours();
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function PhoneFrame({ topTone = 'canvas', children }: PhoneFrameProps) {
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatClock(new Date()));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const statusBg = topTone === 'white' ? 'bg-white' : 'bg-[#F6F7F9]';

  return (
    <div className="h-[100dvh] w-full bg-[#F6F7F9] sm:bg-[#E5EAF0] sm:flex sm:items-center sm:justify-center sm:p-4 overflow-hidden">
      {/* Smartphone shell on desktop/tablet; full-bleed on actual phones */}
      <div className="relative w-full h-full sm:w-[392px] sm:h-[min(844px,calc(100dvh-32px))] sm:rounded-[52px] sm:bg-[#171A21] sm:p-[11px] sm:shadow-[0_32px_80px_-24px_rgba(20,25,35,0.34),0_0_0_1px_rgba(255,255,255,0.08)_inset]">
        {/* Subtle decorative hardware side buttons (desktop frame only) */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[2.5px] top-[118px] w-[3px] h-[28px] rounded-l-sm bg-[#2B303B]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[2.5px] top-[168px] w-[3px] h-[52px] rounded-l-sm bg-[#2B303B]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[2.5px] top-[232px] w-[3px] h-[52px] rounded-l-sm bg-[#2B303B]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-[2.5px] top-[186px] w-[3px] h-[74px] rounded-r-sm bg-[#2B303B]"
        />

        {/* Inner screen — transform-gpu traps all fixed overlays/bottom sheets strictly inside the screen */}
        <div className="relative w-full h-full sm:rounded-[41px] bg-[#F6F7F9] overflow-hidden flex flex-col transform-gpu">
          {/* Simulated phone status bar (desktop preview only; real phones show their own OS bar) */}
          <div
            aria-hidden="true"
            className={`hidden sm:flex items-center justify-between h-[46px] px-7 pt-1.5 shrink-0 select-none transition-colors duration-150 ${statusBg}`}
          >
            <span className="text-[13px] font-semibold tracking-tight text-[#141923] tabular-nums w-12">
              {clock}
            </span>

            <span className="w-[96px] h-[26px] rounded-full bg-[#111318] shrink-0" />

            <span className="flex items-center justify-end gap-1.5 w-12 text-[#141923]">
              <svg width="15" height="10" viewBox="0 0 15 10" fill="currentColor">
                <rect x="0" y="6.5" width="2.4" height="3.5" rx="0.7" />
                <rect x="4" y="4.5" width="2.4" height="5.5" rx="0.7" />
                <rect x="8" y="2.2" width="2.4" height="7.8" rx="0.7" />
                <rect x="12" y="0" width="2.4" height="10" rx="0.7" />
              </svg>
              <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
                <rect x="0.6" y="0.6" width="18.2" height="9.8" rx="2.6" stroke="currentColor" strokeWidth="1.2" />
                <rect x="2.4" y="2.4" width="13.2" height="6.2" rx="1.2" fill="currentColor" />
                <path d="M20.2 3.8C20.9 4 21.4 4.7 21.4 5.5C21.4 6.3 20.9 7 20.2 7.2V3.8Z" fill="currentColor" />
              </svg>
            </span>
          </div>

          {/* Interactive app viewport */}
          <div className="relative flex-1 min-h-0 flex flex-col pt-safe sm:pt-0">
            {children}
          </div>

          {/* Subtle home indicator bar (desktop preview only) */}
          <span
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute bottom-[7px] left-1/2 -translate-x-1/2 w-[124px] h-[4.5px] rounded-full bg-[#141923]/22 z-[80]"
          />
        </div>
      </div>
    </div>
  );
}
