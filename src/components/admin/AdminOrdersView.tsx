import React, { useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../../types';
import { formatRupiah, formatTanggalID, getStatusStyle } from '../../utils/format';
import { api } from '../../api/client';
import { ProductVisual } from '../ProductVisual';

interface AdminOrdersViewProps {
  orders: Order[];
  onRefresh: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AdminOrdersView: React.FC<AdminOrdersViewProps> = ({
  orders,
  onRefresh,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'Semua' && o.status !== statusFilter) return false;
      if (
        q &&
        !o.orderNumber.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.customerEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.adminUpdateOrderStatus(orderId, nextStatus);
      onNotify('success', `Status pesanan diperbarui ke "${nextStatus}".`);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(res.order);
      }
      onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memperbarui status pesanan.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5 animate-soft-reveal">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-[#6E5F65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor pesanan atau nama..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-white border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3 rounded-lg bg-white border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
        >
          <option value="Semua">Semua Status</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

      </div>

      <div className="bg-white rounded-xl border border-[#EFE3E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FFFBF9] text-xs font-semibold text-[#6E5F65] border-b border-[#EFE3E6]">
              <tr>
                <th className="px-4 py-3">Pesanan</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Pembayaran / Kurir</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Ubah Status</th>
                <th className="px-4 py-3 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5ECEF]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[#6E5F65]">
                    Belum ada pesanan sesuai filter.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFF9FB] transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold text-[#333333] tabular-nums">
                        {order.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#6E5F65]">
                        {formatTanggalID(order.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#333333]">{order.customerName}</p>
                      <p className="text-[11px] text-[#6E5F65]">{order.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4F4347] whitespace-nowrap">
                      {order.paymentMethod} · {order.shippingMethod}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#333333] tabular-nums whitespace-nowrap">
                      {formatRupiah(order.total)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className={`h-8 px-2.5 rounded-md text-xs font-semibold border border-transparent focus:border-[#D96B91] focus:outline-none cursor-pointer ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st} className="bg-white text-[#333333]">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4D6DB] hover:bg-[#FDEFF3] text-xs font-medium text-[#333333] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Lihat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#333333]/40" onClick={() => setSelectedOrder(null)} />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#EFE3E6] shadow-2xl">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-[#EFE3E6] flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#333333] tabular-nums">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-[#6E5F65]">
                  {formatTanggalID(selectedOrder.createdAt, true)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-[#6E5F65] hover:bg-[#F8DDE5]/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FFFBF9] p-4 rounded-xl border border-[#EFE3E6]">
                <div>
                  <p className="text-xs font-semibold text-[#6E5F65] mb-1">Informasi Pelanggan</p>
                  <p className="font-semibold text-[#333333]">{selectedOrder.customerName}</p>
                  <p className="text-xs text-[#4F4347] mt-0.5">{selectedOrder.customerEmail}</p>
                  <p className="text-xs text-[#4F4347] mt-0.5">{selectedOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#6E5F65] mb-1">Pengiriman & Pembayaran</p>
                  <p className="text-xs text-[#333333] leading-relaxed">
                    {selectedOrder.shippingAddress}
                  </p>
                  <p className="text-xs text-[#6E5F65] mt-1.5">
                    {selectedOrder.paymentMethod} · {selectedOrder.shippingMethod}
                  </p>
                </div>
              </div>

              {selectedOrder.notes && (
                <p className="text-xs text-[#574A4F] bg-[#F9F4F6] px-4 py-2.5 rounded-lg">
                  <strong>Catatan:</strong> {selectedOrder.notes}
                </p>
              )}

              <div>
                <h3 className="text-xs font-semibold text-[#6E5F65] mb-2.5">Produk yang Dibeli</h3>
                <ul className="divide-y divide-[#F4ECEE] border border-[#EFE3E6] rounded-xl overflow-hidden">
                  {(selectedOrder.items || []).map((item) => (
                    <li key={item.id} className="p-3 flex gap-3 items-center bg-white">
                      <div className="w-12 h-16 rounded-md overflow-hidden bg-[#FAF6F2] shrink-0">
                        <ProductVisual
                          imageUrl={item.productImage}
                          artworkKey={item.artworkKey}
                          name={item.productName}
                          primaryColor={item.colorHex}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#333333] truncate">
                          {item.productName}
                        </p>
                        <p className="text-xs text-[#6E5F65]">
                          {item.size} · {item.color} · {item.quantity} × {formatRupiah(item.price)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#333333] tabular-nums whitespace-nowrap">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5 text-sm border-t border-[#EFE3E6] pt-4">
                <div className="flex justify-between">
                  <span className="text-[#6E5F65]">Subtotal Produk</span>
                  <span className="tabular-nums">{formatRupiah(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E5F65]">Ongkos Kirim</span>
                  <span className="tabular-nums">{formatRupiah(selectedOrder.shippingCost)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#F4ECEE] text-base font-bold">
                  <span className="text-[#333333]">Total Pembayaran</span>
                  <span className="text-[#B94E74] tabular-nums">
                    {formatRupiah(selectedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFE3E6]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#6E5F65]">Status Pesanan:</span>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className={`h-9 px-3 rounded-lg text-xs font-semibold border border-[#E4D6DB] cursor-pointer ${getStatusStyle(
                      selectedOrder.status
                    )}`}
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-white text-[#333333]">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedOrder.status !== 'Dibatalkan' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, 'Dibatalkan')}
                    className="h-9 px-4 rounded-lg border border-[#E8B7B7] text-[#9B2C2C] hover:bg-[#FCEEEE] text-xs font-semibold cursor-pointer"
                  >
                    Batalkan Pesanan
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
