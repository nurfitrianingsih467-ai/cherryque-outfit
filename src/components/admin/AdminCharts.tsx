import React, { useState } from 'react';
import type { SalesSeriesPoint } from '../../types';
import { formatRupiah } from '../../utils/format';

function formatCompactRupiah(amount: number): string {
  if (amount >= 1_000_000) {
    const val = amount / 1_000_000;
    return `Rp ${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1).replace('.', ',')}jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)}rb`;
  }
  return `Rp ${amount}`;
}

interface SalesChartProps {
  data: SalesSeriesPoint[];
  emptyState?: React.ReactNode;
}

export const SalesBarChart: React.FC<SalesChartProps> = ({ data, emptyState }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="min-h-56 px-5 py-8 flex flex-col items-center justify-center text-center text-sm text-[#6E5F65] bg-[#FFFBF9] rounded-xl border border-dashed border-[#E8DCE0]">
        {emptyState || 'Belum ada data penjualan pada periode ini.'}
      </div>
    );
  }

  const maxRev = Math.max(...data.map((d) => d.revenue), 1);
  const showInlineValues = data.length <= 10;

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[260px]">
        <div className="h-64 relative flex items-end gap-4 sm:gap-7 px-3 pt-10 pb-2 border-b border-[#EFE3E6]">
          {/* Subtle horizontal reference lines */}
          <div className="absolute inset-x-0 top-10 bottom-2 flex flex-col justify-between pointer-events-none">
            <div className="border-t border-dashed border-[#F2E6EA]" />
            <div className="border-t border-dashed border-[#F2E6EA]" />
            <div className="border-t border-dashed border-[#F2E6EA]" />
          </div>
          {data.map((point, idx) => {
            const pct = Math.max(12, Math.round((point.revenue / maxRev) * 100));
            const active = hoveredIdx === idx;
            return (
              <div
                key={point.dateKey}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex-1 flex flex-col items-center justify-end h-full relative min-w-[52px] z-10"
              >
                {active && (
                  <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap bg-[#2E272A] text-white text-[11px] px-2.5 py-1 rounded-md shadow-md pointer-events-none tabular-nums">
                    {formatRupiah(point.revenue)} · {point.orders} pesanan · {point.items} pcs
                  </div>
                )}
                {showInlineValues && (
                  <span className="text-[11px] font-semibold text-[#574A4F] tabular-nums mb-1.5 whitespace-nowrap">
                    {formatCompactRupiah(point.revenue)}
                  </span>
                )}
                <div
                  className={`w-full max-w-[64px] rounded-t-md transition-all duration-200 ${
                    active ? 'bg-[#A33D61]' : 'bg-[#D97A9B]'
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-start gap-4 sm:gap-7 px-3 pt-2.5">
          {data.map((point) => (
            <div key={point.dateKey} className="flex-1 text-center min-w-[52px]">
              <p className="text-xs font-medium text-[#4F4347] truncate">{point.label}</p>
              <p className="text-[11px] text-[#7F6F75] tabular-nums mt-0.5">
                {point.orders} trx · {point.items} pcs
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface CategoryShareBarsProps {
  data: { category: string; quantity: number; revenue: number; share: number }[];
  emptyState?: React.ReactNode;
}

export const CategoryShareBars: React.FC<CategoryShareBarsProps> = ({ data, emptyState }) => {
  if (data.length === 0) {
    return (
      <div className="py-8 px-4 text-center text-sm text-[#6E5F65]">
        {emptyState || 'Belum ada penjualan kategori pada periode yang dipilih.'}
      </div>
    );
  }
  return (
    <div className="space-y-3.5">
      {data.map((row) => (
        <div key={row.category} className="space-y-1.5">
          <div className="flex items-center justify-between text-sm gap-2">
            <span className="font-medium text-[#333333]">{row.category}</span>
            <span className="text-xs text-[#6E5F65] tabular-nums">
              {row.quantity} terjual · <strong className="text-[#333333]">{formatRupiah(row.revenue)}</strong> ({row.share}%)
            </span>
          </div>
          <div className="h-2.5 w-full bg-[#F6ECEF] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#D96B91] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(4, row.share)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
