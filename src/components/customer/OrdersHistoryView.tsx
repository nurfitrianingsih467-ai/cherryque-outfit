import React, { useState } from 'react';
import { ChevronDown, ChevronUp, PackageCheck, QrCode, Wallet } from 'lucide-react';
import type { Order, UserProfile } from '../../types';
import { formatRupiah, formatTanggalID, getStatusStyle } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';
import { PaymentInstructionCard } from './PaymentInstructionCard';

interface OrdersHistoryViewProps {
  user: UserProfile | null;
  orders: Order[];
  loading: boolean;
  onRequireLogin: () => void;
  onTrackGuest: () => void;
  onBrowse: () => void;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const OrdersHistoryView: React.FC<OrdersHistoryViewProps> = ({
  user,
  orders,
  loading,
  onRequireLogin,
  onTrackGuest,
  onBrowse,
  onNotify,
}) => {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  if (!user) {
    return (
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-14 text-center animate-soft-reveal">
        <div className="bg-white rounded-2xl border border-[#EFE3E6] p-8">
          <h1 className="font-display text-2xl font-semibold text-[#333333] mb-2">
            Riwayat Pesanan
          </h1>
          <p className="text-sm text-[#594B50] mb-6 leading-relaxed">
            Masuk ke akun pelanggan untuk melihat seluruh pesananmu, atau lacak pesanan tanpa login menggunakan nomor pesanan dan email.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={onRequireLogin}
              className="px-6 py-3 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold cursor-pointer"
            >
              Masuk ke Akun
            </button>
            <button
              type="button"
              onClick={onTrackGuest}
              className="px-6 py-3 rounded-lg border border-[#C4557B] text-[#A33D61] hover:bg-[#FDEFF3] text-sm font-semibold cursor-pointer"
            >
              Lacak Pesanan Tamu
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10 animate-soft-reveal">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#333333]">
          Riwayat Pesanan
        </h1>
        <p className="text-sm text-[#594B50] mt-1">
          Pantau perkembangan status setiap pesananmu secara langsung.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-[#F4E9EC] animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EFE3E6] py-16 px-6 text-center">
          <div className="w-14 h-14 rounded-full bg-[#F8DDE5]/70 flex items-center justify-center mx-auto mb-4">
            <PackageCheck className="w-6 h-6 text-[#B94E74]" />
          </div>
          <p className="font-display text-xl font-semibold text-[#333333] mb-1">
            Belum ada pesanan.
          </p>
          <p className="text-sm text-[#6E5F65] mb-6">
            Pesanan yang sudah kamu buat akan tampil lengkap di halaman ini.
          </p>
          <button
            type="button"
            onClick={onBrowse}
            className="px-6 py-2.5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold cursor-pointer"
          >
            Mulai Belanja
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white rounded-2xl border border-[#EFE3E6] overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-[#FFFBF9] border-b border-[#F2E7EA] flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm text-[#6E5F65] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-[#333333] tabular-nums">
                    {order.orderNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatTanggalID(order.createdAt, true)}</span>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md ${getStatusStyle(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="p-5 divide-y divide-[#F5ECEF]">
                {(order.items || []).map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex gap-3.5">
                    <div className="w-16 aspect-[3/4] rounded-lg overflow-hidden bg-[#FAF7F5] shrink-0 self-start">
                      <ProductVisual
                        imageUrl={item.productImage}
                        artworkKey={item.artworkKey}
                        name={`${item.productName} - ${item.color}`}
                        primaryColor={item.colorHex}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#2E272A]">{item.productName}</p>
                      <p className="text-xs text-[#594B50] mt-0.5 tabular-nums">
                        Ukuran {item.size} · {item.color} · {item.quantity} × {formatRupiah(item.price)}
                      </p>
                      <p className="text-sm font-semibold text-[#B94E74] mt-1 tabular-nums">
                        {formatRupiah(item.subtotal)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-5 py-3.5 bg-[#FFFBF9] border-t border-[#F2E7EA] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[#6E5F65]">
                    Pembayaran: <strong className="text-[#333333]">{order.paymentMethod}</strong>
                    {' · '}
                    Pengiriman: <strong className="text-[#333333]">{order.shippingMethod}</strong>
                  </span>
                  {order.status === 'Menunggu Pembayaran' && order.paymentMethod !== 'COD' && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedOrderId((prev) => (prev === order.id ? null : order.id))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C4557B] bg-white hover:bg-[#FDEFF3] text-[#A33D61] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {order.paymentMethod === 'QRIS' ? (
                        <QrCode className="w-3.5 h-3.5" />
                      ) : (
                        <Wallet className="w-3.5 h-3.5" />
                      )}
                      {order.paymentMethod === 'QRIS'
                        ? expandedOrderId === order.id
                          ? 'Sembunyikan QRIS'
                          : 'Lihat Kode QRIS'
                        : expandedOrderId === order.id
                        ? 'Sembunyikan Pembayaran'
                        : 'Bayar Sekarang'}
                      {expandedOrderId === order.id ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm tabular-nums">
                  <span className="text-[#6E5F65]">
                    Subtotal: <strong className="text-[#333333]">{formatRupiah(order.subtotal)}</strong>
                  </span>
                  <span className="text-[#6E5F65]">
                    Ongkir: <strong className="text-[#333333]">{formatRupiah(order.shippingCost)}</strong>
                  </span>
                  <span className="text-[#333333]">
                    Total:{' '}
                    <strong className="text-base text-[#B94E74]">
                      {formatRupiah(order.total)}
                    </strong>
                  </span>
                </div>
              </div>

              {order.status === 'Menunggu Pembayaran' &&
                order.paymentMethod !== 'COD' &&
                expandedOrderId === order.id && (
                  <div className="px-5 pb-5 border-t border-[#F2E7EA] bg-white">
                    <PaymentInstructionCard order={order} onNotify={onNotify} />
                  </div>
                )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
