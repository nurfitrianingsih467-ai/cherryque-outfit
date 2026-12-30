import React, { useEffect } from 'react';
import { Ruler, X } from 'lucide-react';
import { getSizeChartByCategory } from '../../utils/productHelpers';

interface SizeChartModalProps {
  open: boolean;
  category: string;
  availableSizes: string[];
  onClose: () => void;
}

export const SizeChartModal: React.FC<SizeChartModalProps> = ({
  open,
  category,
  availableSizes,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const chart = getSizeChartByCategory(category);
  const hasAllSize = availableSizes.some((s) => s.toLowerCase() === 'all size');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-chart-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] bg-[#FFF9F5] rounded-2xl border border-[#EADCE0] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-white border-b border-[#EFE3E6] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F8DDE5] flex items-center justify-center shrink-0">
              <Ruler className="w-5 h-5 text-[#B94E74]" />
            </div>
            <div>
              <h2
                id="size-chart-title"
                className="font-display text-2xl font-semibold text-[#2E272A]"
              >
                Panduan Ukuran (Size Chart)
              </h2>
              <p className="text-xs text-[#594B50] mt-0.5">
                Kategori: <strong className="text-[#2E272A]">{chart.categoryLabel}</strong> · Satuan cm
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan ukuran"
            className="p-2 rounded-lg text-[#594B50] hover:text-[#2E272A] hover:bg-[#F8DDE5]/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {hasAllSize && (
            <div className="rounded-xl bg-[#FDEFF3] border border-[#ECCBD6] p-4 text-sm text-[#4E3740] leading-relaxed">
              <strong className="text-[#8E3254]">Catatan All Size:</strong> Ukuran All Size memiliki
              potongan fleksibel yang nyaman setara <strong>S sampai L</strong>. Jika model ini juga
              menyediakan pilihan ukuran M atau L, pilih M/L apabila kamu ingin potongan yang lebih
              spesifik sesuai lingkar dada.
            </div>
          )}

          <div className="bg-white rounded-xl border border-[#EFE3E6] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FFF5F0] border-b border-[#EFE3E6]">
                  {chart.headers.map((header) => (
                    <th
                      key={header}
                      className="px-4 py-3 text-xs font-semibold text-[#2E272A] whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-xs font-semibold text-[#2E272A] whitespace-nowrap">
                    Rekomendasi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4ECEE]">
                {chart.rows.map((row) => {
                  const isAvailableOnProduct = availableSizes.some(
                    (s) => s.toLowerCase() === row.size.toLowerCase()
                  );
                  return (
                    <tr
                      key={row.size}
                      className={isAvailableOnProduct ? 'bg-[#FFFDFB]' : 'opacity-70'}
                    >
                      <td className="px-4 py-3 font-semibold text-[#2E272A] whitespace-nowrap">
                        {row.size}
                        {isAvailableOnProduct && (
                          <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F8DDE5] text-[#8E3254]">
                            Tersedia
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#4E4146] tabular-nums whitespace-nowrap">
                        {row.chest}
                      </td>
                      <td className="px-4 py-3 text-[#4E4146] tabular-nums whitespace-nowrap">
                        {row.length}
                      </td>
                      <td className="px-4 py-3 text-[#4E4146] tabular-nums whitespace-nowrap">
                        {row.sleeve}
                      </td>
                      <td className="px-4 py-3 text-[#594B50] whitespace-nowrap text-xs">
                        {row.fitNote}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl bg-white border border-[#EFE3E6] p-4 space-y-2">
            <h3 className="text-xs font-semibold text-[#2E272A] uppercase tracking-wider">
              Tips Mengukur
            </h3>
            <ul className="text-xs leading-relaxed text-[#4E4146] list-disc pl-5 space-y-1">
              <li>{chart.note}</li>
              <li>Ukur pakaian favoritmu yang terasa paling nyaman saat diletakkan rata di meja.</li>
              <li>Jika ragu di antara dua ukuran, pilih satu ukuran lebih besar untuk tampilan santai.</li>
            </ul>
          </div>
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#EFE3E6] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
