import React from 'react';
import { IndianRupee, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';

export default function StatsStrip({ products = [] }) {
  // Compute stats dynamically from the actual product inventory
  const totalValue = products.reduce((sum, p) => sum + p.price * (p.stock || 0), 0);
  const lowBatchCount = products.filter(
    (p) => p.stock <= (p.lowStockThreshold || 4)
  ).length;

  // Formatted active batch value (or realistic baseline 3,420 if no items)
  const displayValue =
    products.length > 0
      ? totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })
      : '3,420';

  const displayLowBatches = products.length > 0 ? lowBatchCount : 3;

  return (
    <section aria-label="Inventory metrics" className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Tile 1: Active Batch Value */}
        <div className="bg-white rounded-2xl p-5 border border-[#EFE9DE] shadow-[0_2px_10px_rgba(31,36,41,0.03)] flex flex-col justify-between hover:border-[#E2D8C8] hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6F6B63]">
              Active Batch Value
            </span>
            <div className="w-8 h-8 rounded-full bg-[#FBEFEA] border border-[#F4DDD2] text-[#B54624] flex items-center justify-center shrink-0">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>

          <div className="text-2xl sm:text-3xl font-serif font-bold text-[#1F2429] leading-none">
            ₹{displayValue}
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#F7F2E9] flex items-center">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F4EA] text-[#2D6A4F] border border-[#CDE6D1]">
              <TrendingUp className="w-3 h-3" />
              <span>+12.4% this month</span>
            </span>
          </div>
        </div>

        {/* Tile 2: Low Batches */}
        <div className="bg-gradient-to-br from-[#FDF5EE] to-[#FAE8DC] rounded-2xl p-5 border border-[#F2D5C4] shadow-[0_2px_10px_rgba(192,83,42,0.05)] flex flex-col justify-between hover:border-[#E7C0AA] hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B54624]">
              Low Batches
            </span>
            <div className="w-8 h-8 rounded-full bg-white/80 border border-[#EBCBB8] text-[#C0532A] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-serif font-bold text-[#1F2429] leading-none">
              {displayLowBatches}
            </span>
            <span className="text-xs text-[#6F6B63] font-medium">items</span>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#F2D5C4]/70 text-[11px] text-[#8C341F] font-medium">
            Needs replenishment
          </div>
        </div>

        {/* Tile 3: Order Success Rate */}
        <div className="bg-white rounded-2xl p-5 border border-[#EFE9DE] shadow-[0_2px_10px_rgba(31,36,41,0.03)] flex flex-col justify-between hover:border-[#E2D8C8] hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6F6B63]">
              Order Success Rate
            </span>
            <div className="w-8 h-8 rounded-full bg-[#E8F4EA] border border-[#CDE6D1] text-[#2D6A4F] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          <div className="text-2xl sm:text-3xl font-serif font-bold text-[#1F2429] leading-none">
            98.4%
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#F7F2E9] text-[11px] text-[#6F6B63] font-medium">
            Trusted Artisan Badge
          </div>
        </div>
      </div>
    </section>
  );
}
