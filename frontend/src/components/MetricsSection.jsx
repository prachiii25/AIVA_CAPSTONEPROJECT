import React, { useState } from 'react';
import {
  TrendingUp,
  Palette,
  Store,
  Bell,
  AlertTriangle,
  ChevronRight,
  ArrowRight,
  Truck,
} from 'lucide-react';
import LowStockModal from './LowStockModal';

/**
 * MetricsSection Component
 * Displays:
 * 1. This Week's Activity (wide card with sage growth pill & terracotta sparkline)
 * 2. 3-column summary row: Catalog, Orders to Ship, and Low Stock Alert
 */
export default function MetricsSection({ t = {}, crafts = [], onShipNow }) {
  const [isLowStockOpen, setIsLowStockOpen] = useState(false);

  const lowStockItems = crafts.filter((c) => c.isLowStock || c.stockCount <= 2);
  const firstLowStock = lowStockItems[0];
  const remainingCount = lowStockItems.length - 1;

  return (
    <div className="space-y-3.5 sm:space-y-4 animate-fade-up">
      {/* 1. THIS WEEK'S ACTIVITY CARD */}
      <div className="relative overflow-hidden bg-[#FDFBF7] rounded-2xl p-5 sm:px-6 sm:py-5 border border-[#EAE0D0] shadow-[0_4px_16px_rgba(140,88,48,0.05)] transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Left: Icon badge + label + metric */}
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-[#FBEFEA] border border-[#F4DDD2] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-[#B54624]" />
            </div>

            <div>
              <span className="block text-[11px] font-semibold tracking-wider text-[#7B776F] uppercase">
                {t.weeklyActivity || "This Week's Activity"}
              </span>

              <div className="flex items-baseline gap-2.5 pt-0.5">
                <span className="text-3xl sm:text-[34px] font-serif font-bold text-[#1F2429] leading-none">
                  ₹1,480
                </span>
                <span className="text-xs sm:text-sm text-[#7B776F] font-normal">
                  {t.handmadeOrders || '(18 handmade orders)'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Sage growth badge + sparkline curve */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F4EA] text-[#2D6A4F] border border-[#CDE6D1]">
              <TrendingUp className="w-3.5 h-3.5 text-[#2D6A4F]" />
              <span>{t.vsLastWeek || '+14% vs last week'}</span>
            </div>

            {/* Decorative smooth terracotta sparkline */}
            <svg
              width="210"
              height="36"
              viewBox="0 0 210 36"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block"
            >
              <defs>
                <linearGradient id="aivaSparkFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C0532A" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#C0532A" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M4 32C28 31 38 22 58 23C78 24 90 12 114 16C136 19 152 24 174 12C186 6 196 8 202 7V36H4V32Z"
                fill="url(#aivaSparkFill)"
              />
              <path
                d="M4 32C28 31 38 22 58 23C78 24 90 12 114 16C136 19 152 24 174 12C186 6 196 8 202 7"
                stroke="#C0532A"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <circle cx="202" cy="7" r="3" fill="#B54624" />
            </svg>
          </div>
        </div>
      </div>

      {/* 2. 3-COLUMN GRID: CATALOG • ORDERS TO SHIP • LOW STOCK ALERT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Catalog Card */}
        <div className="relative overflow-hidden bg-[#FDFBF7] rounded-2xl p-5 border border-[#EAE0D0] shadow-[0_4px_16px_rgba(140,88,48,0.05)] flex flex-col justify-between hover:border-[#DFD1BC] hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
          {/* Subtle botanical leaf watermark */}
          <svg
            width="84"
            height="84"
            viewBox="0 0 84 84"
            fill="none"
            aria-hidden="true"
            className="absolute right-2 bottom-2 text-[#EFE7DA] pointer-events-none"
          >
            <path
              d="M68 74C64 52 54 34 32 22M52 52C40 48 30 50 22 56M58 38C64 28 66 20 64 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#FBEFEA] flex items-center justify-center">
                  <Palette className="w-4 h-4 text-[#B54624]" />
                </div>
                <span className="text-[11px] font-semibold tracking-wider text-[#5C5852] uppercase">
                  {t.catalog || 'Catalog'}
                </span>
              </div>
              <span className="w-6 h-6 rounded-full bg-[#FAF6F0] border border-[#EFE9DE] flex items-center justify-center text-[#7B776F]">
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="text-3xl sm:text-[34px] font-serif font-bold text-[#1F2429] leading-none">
              24
            </div>
            <p className="text-xs text-[#6F6B63] font-medium mt-1.5">
              {t.activeCraftsLive || 'Active crafts live'}
            </p>
          </div>

          <div className="relative z-10 mt-4 pt-2.5 border-t border-[#F7F2E9] flex items-center">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#EFE9DE] text-[11px] font-medium text-[#5D5952]">
              <span className="w-2 h-2 rounded-full bg-[#C0532A]" />
              <span>{t.thisMonth || '+3 this month'}</span>
            </span>
          </div>
        </div>

        {/* Orders to Ship Card */}
        <div className="relative overflow-hidden bg-[#FDFBF7] rounded-2xl p-5 border border-[#EAE0D0] shadow-[0_4px_16px_rgba(140,88,48,0.05)] flex flex-col justify-between hover:border-[#DFD1BC] hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
          {/* Subtle delivery truck watermark */}
          <Truck
            aria-hidden="true"
            className="absolute right-3 bottom-3 w-14 h-14 text-[#F3ECE1] pointer-events-none stroke-[1.4]"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#FBEFEA] flex items-center justify-center">
                  <Store className="w-4 h-4 text-[#B54624]" />
                </div>
                <span className="text-[11px] font-semibold tracking-wider text-[#5C5852] uppercase">
                  {t.ordersToShip || 'Orders to Ship'}
                </span>
              </div>
              <button
                type="button"
                onClick={onShipNow}
                aria-label="Go to orders to ship"
                className="w-6 h-6 rounded-full bg-[#FAF6F0] border border-[#EFE9DE] hover:bg-[#F3ECE1] flex items-center justify-center text-[#7B776F] transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-3xl sm:text-[34px] font-serif font-bold text-[#1F2429] leading-none">
              2
            </div>
            <p className="text-xs text-[#6F6B63] font-medium mt-1.5">
              {t.pending || '2 Pending'}
            </p>
          </div>

          <div className="relative z-10 mt-4 pt-2.5 border-t border-[#F7F2E9]">
            <button
              type="button"
              onClick={onShipNow}
              className="inline-block bg-[#EFE5D8] hover:bg-[#E5D6C3] text-[#4E3629] text-xs font-semibold px-4 py-1.5 rounded-full transition-colors"
            >
              {t.shipNow || 'Ship Now'}
            </button>
          </div>
        </div>

        {/* Low Stock Alert Card */}
        <div className="bg-gradient-to-br from-[#FDF5EE] to-[#FAE8DC] rounded-2xl p-5 border border-[#F2D5C4] shadow-[0_2px_10px_rgba(192,83,42,0.05)] flex flex-col justify-between hover:border-[#E7C0AA] hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
          <div>
            <div className="flex items-center justify-between text-[#B54624] mb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#B54624]" />
                <span className="text-[11px] font-bold tracking-wider uppercase">
                  {t.lowStockAlert || 'Low Stock Alert'}
                </span>
              </div>
              <AlertTriangle className="w-4 h-4 text-[#C0532A]" />
            </div>

            <div className="flex items-center gap-3.5">
              {firstLowStock && (
                <img
                  src={firstLowStock.imageUrl}
                  alt={firstLowStock.name}
                  className="w-14 h-14 rounded-xl object-cover border border-[#EBCBB8] shadow-sm shrink-0 bg-white"
                />
              )}
              <div>
                <div className="text-3xl sm:text-[34px] font-serif font-bold text-[#1F2429] leading-none">
                  {lowStockItems.length}
                </div>
                <p className="text-xs text-[#5C544E] font-medium mt-1.5">
                  {lowStockItems.length}{' '}
                  {lowStockItems.length === 1
                    ? t.itemLowInStock || 'item low in stock'
                    : t.itemsLowInStock || 'items low in stock'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2.5 border-t border-[#F2D5C4]/70 flex flex-wrap items-center gap-1.5">
            {firstLowStock ? (
              <span className="inline-block bg-white/75 text-[#8C341F] border border-[#EBD1C1] text-[11px] font-medium px-2.5 py-0.5 rounded-full truncate max-w-[140px]">
                {firstLowStock.name}: {firstLowStock.stockCount} {t.left || 'left'}
              </span>
            ) : (
              <span className="text-[11px] text-[#7B776F]">
                {t.allStocked || 'All items well stocked'}
              </span>
            )}

            {remainingCount > 0 && (
              <button
                type="button"
                onClick={() => setIsLowStockOpen(true)}
                className="inline-block bg-[#B54624] hover:bg-[#96371A] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full transition-colors"
              >
                +{remainingCount} {t.more || 'more'}
              </button>
            )}

            {lowStockItems.length > 0 && (
              <button
                type="button"
                onClick={() => setIsLowStockOpen(true)}
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#B54624] hover:text-[#8E341F] transition-colors"
              >
                <span>{t.viewAll || 'View all'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Modal for viewing all low-stock products */}
      <LowStockModal
        isOpen={isLowStockOpen}
        onClose={() => setIsLowStockOpen(false)}
        lowStockItems={lowStockItems}
      />
    </div>
  );
}
