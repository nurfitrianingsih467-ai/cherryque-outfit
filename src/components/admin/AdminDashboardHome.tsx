import React from 'react';
import {
  Info,
  Package,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react';
import { ORDER_STATUSES, type DashboardSummary } from '../../types';
import { formatRupiah, formatTanggalSingkat, getStatusStyle } from '../../utils/format';
import { SalesBarChart } from './AdminCharts';

interface AdminDashboardHomeProps {
  data: DashboardSummary | null;
  loading: boolean;
  onNavigateTab: (tab: 'products' | 'orders' | 'customers' | 'reports') => void;
}

export const AdminDashboardHome: React.FC<AdminDashboardHomeProps> = ({
  data,
  loading,
  onNavigateTab,
}) => {
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-white border border-[#EFE3E6] animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-white border border-[#EFE3E6] animate-pulse" />
      </div>
    );
  }

  const primaryMetrics = [
    {
      label: 'Total Pendapatan',
      value: formatRupiah(data.totalRevenue),
      note: 'Pesanan berstatus Diproses – Selesai',
      icon: Wallet,
    },
    {
      label: 'Total Pesanan',
      value: String(data.totalOrders),
      note: `${data.pendingOrdersCount} pesanan perlu diproses`,
      icon: ShoppingBag,
    },
    {
      label: 'Total Produk',
      value: String(data.totalProducts),
      note: `${data.totalProductsSold} pcs terjual`,
      icon: Package,
    },
    {
      label: 'Total Pelanggan',
      value: String(data.totalCustomers),
      note: 'Akun pelanggan aktif terdaftar',
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6 animate-soft-reveal">
      {/* Primary 4-Column Editorial KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {primaryMetrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="bg-white rounded-xl border border-[#EFE3E6] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#6E5F65]">{m.label}</p>
                <Icon className="w-4 h-4 text-[#B94E74] shrink-0" />
              </div>
              <div>
                <p className="font-display text-2xl sm:text-[26px] font-semibold text-[#2E272A] tabular-nums truncate">
                  {m.value}
                </p>
                <p className="text-[11px] text-[#7F6F75] mt-1 tabular-nums">{m.note}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart + Order Status Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-8 bg-white rounded-xl border border-[#EFE3E6] p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#2E272A]">
                Grafik Penjualan
              </h2>
              <p className="text-xs text-[#6E5F65] mt-0.5">
                Akumulasi pendapatan dari pesanan berstatus Diproses – Selesai
                {data.salesGrouping === 'monthly' ? ', dikelompokkan per bulan.' : '.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="text-xs font-semibold text-[#A33D61] hover:text-[#7F2847] border-b border-transparent hover:border-[#A33D61] pb-0.5 whitespace-nowrap cursor-pointer"
            >
              Buka Laporan
            </button>
          </div>
          <div className="mt-auto">
            <SalesBarChart
              data={data.salesSeries}
              emptyState={
                <div className="max-w-sm space-y-1">
                  <p className="font-medium text-[#2E272A]">
                    Belum ada pendapatan yang tercatat.
                  </p>
                  <p className="text-xs text-[#6E5F65]">
                    Grafik akan terisi otomatis saat terdapat pesanan berstatus Diproses hingga Selesai.
                  </p>
                </div>
              }
            />
          </div>
        </div>

        <div className="xl:col-span-4 bg-white rounded-xl border border-[#EFE3E6] p-5 sm:p-6 flex flex-col">
          <h2 className="font-display text-xl font-semibold text-[#2E272A]">
            Ringkasan Status
          </h2>
          <p className="text-xs text-[#6E5F65] mt-0.5 mb-4">
            Distribusi seluruh pesanan masuk.
          </p>
          <ul className="divide-y divide-[#F4ECEE] flex-1">
            {ORDER_STATUSES.map((st) => (
              <li key={st} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <span className="text-[#4F4347]">{st}</span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-md tabular-nums ${getStatusStyle(
                    st
                  )}`}
                >
                  {data.statusSummary[st] || 0}
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="mt-5 w-full h-10 rounded-lg border border-[#E4D6DB] hover:border-[#D96B91] hover:bg-[#FDF2F5] text-xs font-semibold text-[#2E272A] transition-colors cursor-pointer"
          >
            Kelola Semua Pesanan
          </button>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-[#EFE3E6] overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#EFE3E6] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#2E272A]">
              Daftar Pesanan Terbaru
            </h2>
            <p className="text-xs text-[#6E5F65] mt-0.5">
              Transaksi terbaru yang masuk ke sistem Cherryque Outfit.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-semibold text-[#A33D61] hover:text-[#7F2847] whitespace-nowrap cursor-pointer"
          >
            Lihat Semua
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FFFBF9] text-xs font-semibold text-[#6E5F65] border-b border-[#EFE3E6]">
              <tr>
                <th className="px-5 sm:px-6 py-3">Nomor Pesanan</th>
                <th className="px-5 py-3">Pelanggan</th>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 sm:px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5ECEF]">
              {data.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#6E5F65]">
                    Belum ada pesanan masuk.
                  </td>
                </tr>
              ) : (
                data.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFF9FB] transition-colors">
                    <td className="px-5 sm:px-6 py-3.5 font-medium text-[#2E272A] tabular-nums whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-3.5 text-[#4F4347] whitespace-nowrap">
                      {order.customerName}
                    </td>
                    <td className="px-5 py-3.5 text-[#6E5F65] text-xs whitespace-nowrap">
                      {formatTanggalSingkat(order.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-[#2E272A] tabular-nums whitespace-nowrap">
                      {formatRupiah(order.total)}
                    </td>
                    <td className="px-5 sm:px-6 py-3.5 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Technical storage note — shown only on Admin Dashboard */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#FDF5F7] border border-[#F0DFE4] text-xs text-[#6E5F65]">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A33D61]" />
        <p>
          Seluruh data toko (produk, stok, akun, pesanan, dan laporan) tersimpan terpadu pada database lokal server aktif (<code className="font-mono text-[11px]">/api/*</code>) karena penyiapan Firebase dilewati sebelumnya.
        </p>
      </div>
    </div>
  );
};
