import React from 'react';

/**
 * HeaderGreeting Component
 * Displays the editorial serif greeting and studio subtitle.
 */
export default function HeaderGreeting({ t = {} }) {
  return (
    <div className="space-y-1.5">
      <div className="inline-flex items-start gap-1">
        <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-serif font-medium text-[#1F2429] tracking-tight leading-tight">
          {t.greeting || 'Good morning, Clara!'}
        </h2>
        {/* Subtle terracotta accent rays matching editorial reference */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          className="text-[#C0532A] mt-0.5 shrink-0 opacity-85"
        >
          <path d="M5 12L9 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9 14L15 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M10 17L16 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-sm sm:text-[15px] text-[#6F6B63] font-normal">
        {t.greetingSubtitle || "Your studio is all set. Here's what's happening today."}
      </p>
    </div>
  );
}
