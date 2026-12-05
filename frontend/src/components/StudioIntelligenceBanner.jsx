import React from 'react';
import { Lightbulb, ArrowRight, Sparkles } from 'lucide-react';

/**
 * StudioIntelligenceBanner Component
 * Dark navy AI-powered insight banner with blended pottery thumbnail and botanical line-art.
 */
export default function StudioIntelligenceBanner({ t = {}, onForecastClick }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#132338] text-white shadow-md border border-[#1E324D] animate-fade-up hover:shadow-lg transition-shadow duration-300">
      {/* Left-edge blended artisan pottery thumbnail */}
      <div className="hidden sm:block absolute inset-y-0 left-0 w-44 md:w-52 pointer-events-none">
        <img
          src="/images/terracotta-mug.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#132338]/75 to-[#132338]" />
      </div>

      {/* Right-side subtle botanical leaf line-art watermark */}
      <svg
        viewBox="0 0 180 140"
        fill="none"
        aria-hidden="true"
        className="hidden sm:block absolute right-14 top-0 h-full w-44 text-white/[0.07] pointer-events-none"
      >
        <path
          d="M110 135C105 95 115 55 150 15M112 95C95 82 82 78 68 80M115 72C132 62 148 62 162 66M122 50C106 38 96 28 90 15"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 p-5 sm:p-6 sm:pl-48 md:pl-56">
        {/* Center: Insight Headline, Quote & Action Link */}
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 text-stone-300">
            <Lightbulb className="w-4 h-4 text-amber-300" />
            <span className="text-[11px] font-semibold tracking-widest uppercase">
              {t.studioIntelligence || 'Studio Intelligence'}
            </span>
          </div>

          <p className="text-sm sm:text-[15px] font-normal text-stone-100 leading-relaxed">
            {t.intelligenceQuote ||
              '"Your Terracotta Mugs sell out 4x faster on weekends. Clay stores in Portland indicate 2 days lead time."'}
          </p>

          <button
            type="button"
            onClick={onForecastClick}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-stone-300 hover:text-white transition-colors group pt-1"
          >
            <span>{t.forecastBatch || 'Forecast raw clay batch'}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Right Side: Weekend Spike Pill & Model Tag */}
        <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2 border-t md:border-t-0 border-white/10 pt-3 md:pt-0 shrink-0">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-xs font-medium text-amber-200 border border-white/15">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>{t.weekendSpike || 'Weekend Spike'}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-stone-300/80 font-mono">
            <Sparkles className="w-3 h-3 text-emerald-300" />
            <span>AIVA Model · 2.4</span>
          </div>
        </div>
      </div>
    </div>
  );
}
