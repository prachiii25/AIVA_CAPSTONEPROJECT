import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

/**
 * ActionButtons Component
 * Two primary call-to-action pill buttons under the hero greeting:
 * 1. "✨ AI Virtual Studio →" (Terracotta solid pill)
 * 2. "✨ Ask AIVA [AI]" (Warm cream pill with subtle border & AI badge)
 */
export default function ActionButtons({ t = {}, onOpenVirtualStudio, onAskAiva }) {
  return (
    <div className="flex flex-wrap items-center gap-3 animate-fade-up">
      {/* "AI Virtual Studio" Button */}
      <button
        type="button"
        onClick={onOpenVirtualStudio}
        className="group inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full bg-[#B54624] hover:bg-[#9C3A1C] hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] text-white font-medium text-xs sm:text-sm shadow-sm transition-all duration-200 whitespace-nowrap"
      >
        <Sparkles className="w-4 h-4 text-amber-200 transition-transform group-hover:rotate-12 group-hover:scale-110 duration-200" />
        <span>{t.virtualStudio || 'AI Virtual Studio'}</span>
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 duration-200" />
      </button>

      {/* "✨ Ask AIVA [AI]" Button */}
      <button
        type="button"
        onClick={onAskAiva}
        className="group inline-flex items-center justify-center gap-2 py-2.5 pl-4 pr-3 rounded-full bg-[#F7F1E8] hover:bg-[#EFE6D9] hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] text-[#2B2623] border border-[#E5DCCF] font-medium text-xs sm:text-sm transition-all duration-200 whitespace-nowrap"
      >
        <Sparkles className="w-4 h-4 text-[#B54624] transition-transform group-hover:scale-110 group-hover:rotate-12 duration-200" />
        <span>{t.askAiva || 'Ask AIVA'}</span>
        <span className="bg-[#E8DDD0] text-[#6B5B4E] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
          AI
        </span>
      </button>
    </div>
  );
}
