import React, { useCallback, useEffect, useState } from 'react';
import { Info, Receipt, ShoppingBag, Wallet } from 'lucide-react';
import type { SalesReport } from '../../types';
import { api } from '../../api/client';
import { formatRupiah, formatTanggalSingkat, getStatusStyle } from '../../utils/format';
import { CategoryShareBars, SalesBarChart } from './AdminCharts';

interface AdminReportsViewProps {
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AdminReportsView: React.FC<AdminReportsViewProps> = ({ onNotify }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('monthly');
  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [report, setReport] = useState<SalesReport | null>(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.adminReports({
        period,
        startDate: period === 'custom' ? startDate : undefined,
        endDate: period === 'custom' ? endDate : undefined,
      });
      setReport(data);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat laporan penjualan.');
    } finally {
      setLoading(false);
    }
  }, [period, startDate, endDate, onNotify]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const hasOlderOrdersOutsideWindow =
    !!report &&
    report.transactionCount === 0 &&
    (period === 'daily' || period === 'weekly') &&
    report.eligibleRealOrdersCount > 0;

  return (
    <div className="space-y-6 animate-soft-reveal">
      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl border border-[#EFE3E6] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F5ECEF]">
            {[
              { id: 'daily', label: 'Harian (7 Hari)' },
              { id: 'weekly', label: 'Mingguan (35 Hari)' },
              { id: 'monthly', label: 'Bulanan (Semua)' },
              { id: 'custom', label: 'Periode Khusus' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriod(tab.id as 'daily' | 'weekly' | 'monthly' | 'custom')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  period === tab.id
                    ? 'bg-white text-[#333333] shadow-sm'
                    : 'text-[#6E5F65] hover:text-[#333333]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {period === 'custom' && (
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-[#E4D6DB] text-xs"
              />
              <span className="text-[#6E5F65]">s/d</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-[#E4D6DB] text-xs"
              />
            </div>
          )}
        </div>

        <p className="text-xs text-[#6E5F65]">
          Periode dihitung dari pesanan berstatus Diproses – Selesai.
        </p>
      </div>

      {!loading && hasOlderOrdersOutsideWindow && (
        <div className="bg-[#FDF5F7] border border-[#F0D6DE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#574A4F]">
            <Info className="w-4 h-4 text-[#A33D61] shrink-0 mt-0.5" />
            <p>
              Tidak ada transaksi pada rentang{' '}
              <strong>{period === 'daily' ? '7 hari terakhir' : '35 hari terakhir'}</strong>. Pesanan yang memenuhi syarat tercatat di luar rentang tersebut.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPeriod('monthly')}
            className="h-9 px-4 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            Lihat Bulanan (Semua)
          </button>
        </div>
      )}

      {loading || !report ? (
        <div className="h-72 rounded-xl bg-white border border-[#EFE3E6] animate-pulse" />
      ) : (
        <>
          {/* Summary KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-[#EFE3E6] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6E5F65]">Total Pendapatan (Termasuk Ongkir)</p>
                <p className="text-2xl font-bold text-[#333333] mt-1 tabular-nums">
                  {formatRupiah(report.totalRevenue)}
                </p>
                {report.totalItemRevenue !== undefined && (
                  <p className="text-[11px] text-[#7F6F75] mt-0.5 tabular-nums">
                    Nilai produk: {formatRupiah(report.totalItemRevenue)}
                  </p>
                )}
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#FDEFF3] flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5 text-[#B94E74]" />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#EFE3E6] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6E5F65]">Total Penjualan Produk</p>
                <p className="text-2xl font-bold text-[#333333] mt-1 tabular-nums">
                  {report.totalSales} pcs
                </p>
                <p className="text-[11px] text-[#7F6F75] mt-0.5">
                  Akumulasi unit terjual
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#FDEFF3] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5 text-[#B94E74]" />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#EFE3E6] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6E5F65]">Jumlah Transaksi</p>
                <p className="text-2xl font-bold text-[#333333] mt-1 tabular-nums">
                  {report.transactionCount}
                </p>
                <p className="text-[11px] text-[#7F6F75] mt-0.5">
                  Status Diproses – Selesai
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#FDEFF3] flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5 text-[#B94E74]" />
              </div>
            </div>
          </div>

          {/* Trend Chart */}
          <div className="bg-white rounded-xl border border-[#EFE3E6] p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-[#333333] mb-1">
              Grafik Penjualan
            </h2>
            <p className="text-xs text-[#6E5F65] mb-4">
              Dihitung dari transaksi berstatus Diproses, Dikemas, Dikirim, dan Selesai (tidak termasuk Menunggu Pembayaran dan Dibatalkan)
              {report.salesGrouping === 'monthly' ? ', dikelompokkan per bulan.' : ', dikelompokkan per hari.'}
            </p>
            <SalesBarChart
              data={report.salesOverTime}
              emptyState={
                hasOlderOrdersOutsideWindow ? (
                  <button
                    type="button"
                    onClick={() => setPeriod('monthly')}
                    className="text-xs font-semibold text-[#A33D61] underline underline-offset-4 hover:text-[#7F2847] cursor-pointer"
                  >
                    Tampilkan semua periode (Bulanan)
                  </button>
                ) : (
                  <div className="max-w-sm space-y-1">
                    <p className="font-medium text-[#2E272A]">
                      Belum ada data penjualan pada periode ini.
                    </p>
                    <p className="text-xs text-[#6E5F65]">
                      Grafik akan otomatis menampilkan perkembangan pendapatan setelah terdapat pesanan berstatus Diproses hingga Selesai.
                    </p>
                  </div>
                )
              }
            />
          </div>

          {/* Best Sellers & Category Breakdown */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <div className="xl:col-span-6 bg-white rounded-xl border border-[#EFE3E6] p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-[#333333]">
                Produk Terlaris
              </h2>
              <p className="text-xs text-[#6E5F65] mt-0.5 mb-4">
                Berdasarkan jumlah produk terjual (subtotal produk tanpa ongkos kirim).
              </p>
              {report.bestSellingProducts.length === 0 ? (
                <p className="text-sm text-[#6E5F65] py-8 text-center">
                  Belum ada penjualan produk pada periode ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-[#6E5F65] border-b border-[#EFE3E6]">
                      <tr>
                        <th className="py-2 pr-3">Produk</th>
                        <th className="py-2 px-2 text-right">Terjual</th>
                        <th className="py-2 pl-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5ECEF]">
                      {report.bestSellingProducts.map((p) => (
                        <tr key={p.productId}>
                          <td className="py-2.5 pr-3">
                            <p className="font-medium text-[#333333]">{p.productName}</p>
                            <p className="text-[11px] text-[#6E5F65]">{p.category}</p>
                          </td>
                          <td className="py-2.5 px-2 text-right tabular-nums text-[#4F4347]">
                            {p.quantity} pcs
                          </td>
                          <td className="py-2.5 pl-2 text-right font-semibold text-[#B94E74] tabular-nums whitespace-nowrap">
                            {formatRupiah(p.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="xl:col-span-6 bg-white rounded-xl border border-[#EFE3E6] p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-[#333333]">
                Penjualan Berdasarkan Kategori
              </h2>
              <p className="text-xs text-[#6E5F65] mt-0.5 mb-4">
                Persentase kontribusi berdasarkan subtotal nilai produk per kategori.
              </p>
              <CategoryShareBars
                data={report.salesByCategory}
                emptyState="Belum ada penjualan kategori pada periode yang dipilih."
              />
            </div>
          </div>

          {/* Filtered Transactions Table */}
          <div className="bg-white rounded-xl border border-[#EFE3E6] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EFE3E6] flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#333333]">
                Rincian Transaksi Laporan
              </h2>
              <span className="text-xs text-[#6E5F65] tabular-nums">
                {report.filteredOrders.length} transaksi
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FFFBF9] text-xs font-semibold text-[#6E5F65] border-b border-[#EFE3E6]">
                  <tr>
                    <th className="px-4 py-3">Nomor Pesanan</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Pelanggan</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Subtotal</th>
                    <th className="px-4 py-3 text-right">Ongkir</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5ECEF]">
                  {report.filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#6E5F65]">
                        Tidak ada transaksi yang memenuhi syarat pada periode yang dipilih.
                      </td>
                    </tr>
                  ) : (
                    report.filteredOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="px-4 py-3 font-medium text-[#333333] tabular-nums whitespace-nowrap">
                          {o.orderNumber}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#6E5F65] whitespace-nowrap">
                          {formatTanggalSingkat(o.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-[#4F4347]">{o.customerName}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${getStatusStyle(
                              o.status
                            )}`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-[#4F4347] tabular-nums whitespace-nowrap">
                          {formatRupiah(o.subtotal)}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-[#6E5F65] tabular-nums whitespace-nowrap">
                          {formatRupiah(o.shippingCost)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-[#333333] tabular-nums whitespace-nowrap">
                          {formatRupiah(o.total)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
