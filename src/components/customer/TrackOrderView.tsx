import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Package,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import type { Order, OrderStatus } from '../../types';
import { api } from '../../api/client';
import { STORE_CONFIG } from '../../config/storeConfig';
import { formatRupiah, formatTanggalID, getStatusStyle } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';
import { PaymentInstructionCard } from './PaymentInstructionCard';

interface TrackOrderViewProps {
  initialOrderNumber?: string;
  initialEmail?: string;
  onBrowse: () => void;
}

const PROGRESS_STEPS: { status: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { status: 'Menunggu Pembayaran', label: 'Menunggu Bayar', icon: Clock },
  { status: 'Diproses', label: 'Diproses', icon: Package },
  { status: 'Dikemas', label: 'Dikemas', icon: Package },
  { status: 'Dikirim', label: 'Dikirim', icon: Truck },
  { status: 'Selesai', label: 'Selesai', icon: CheckCircle2 },
];

export const TrackOrderView: React.FC<TrackOrderViewProps> = ({
  initialOrderNumber = '',
  initialEmail = '',
  onBrowse,
}) => {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);

  const performLookup = async (num: string, mail: string) => {
    const cleanNum = num.trim().toUpperCase();
    const cleanMail = mail.trim().toLowerCase();
    if (!cleanNum || !cleanMail) {
      setErrorMsg('Mohon lengkapi nomor pesanan dan email konfirmasi.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.trackOrder(cleanNum, cleanMail);
      setTrackedOrder(res.order);
    } catch (err) {
      setTrackedOrder(null);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Pesanan tidak ditemukan. Pastikan nomor pesanan dan email sudah sesuai.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber && initialEmail) {
      setOrderNumber(initialOrderNumber);
      setEmail(initialEmail);
      performLookup(initialOrderNumber, initialEmail);
    }
  }, [initialOrderNumber, initialEmail]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, email);
  };

  const activeStepIdx = trackedOrder
    ? PROGRESS_STEPS.findIndex((s) => s.status === trackedOrder.status)
    : -1;
  const isCancelled = trackedOrder?.status === 'Dibatalkan';

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-soft-reveal">
      <div className="mb-7 text-center">
        <p className="text-xs font-medium text-[#7D3C55] mb-1">Pelacakan Pesanan</p>
        <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#2E272A]">
          Lacak Pesanan
        </h1>
        <p className="text-sm text-[#4E4146] mt-2 max-w-lg mx-auto leading-relaxed">
          Masukkan nomor pesanan dan email yang digunakan saat checkout untuk melihat status terkini dan rincian pengirimanmu—berlaku untuk Checkout Tamu maupun pelanggan terdaftar.
        </p>
      </div>

      {/* Form Pelacakan */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#EFE3E6] p-5 sm:p-7 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="track-order-number"
              className="block text-xs font-semibold text-[#2E272A] mb-1.5"
            >
              Nomor Pesanan
            </label>
            <input
              id="track-order-number"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Misalnya: CQ-20261230-001"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] uppercase focus:border-[#C4557B] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="track-order-email"
              className="block text-xs font-semibold text-[#2E272A] mb-1.5"
            >
              Email Saat Checkout
            </label>
            <input
              id="track-order-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#C4557B] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-7 h-11 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Mencari Pesanan...' : 'Lacak Pesanan'}
        </button>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#FCEEEE] border border-[#F0C8C8] text-sm text-[#8B2626]"
          >
            {errorMsg}
          </div>
        )}
      </form>

      {/* Hasil Pelacakan */}
      {trackedOrder && (
        <div className="mt-7 bg-white rounded-2xl border border-[#EFE3E6] overflow-hidden animate-soft-reveal">
          {/* Header status */}
          <div className="px-5 sm:px-6 py-4 bg-[#FFFBF9] border-b border-[#F2E7EA] flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#594B50]">Nomor Pesanan</p>
              <p className="text-lg font-bold text-[#2E272A] tabular-nums">
                {trackedOrder.orderNumber}
              </p>
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1.5 rounded-md ${getStatusStyle(
                trackedOrder.status
              )}`}
            >
              {trackedOrder.status}
            </span>
          </div>

          {/* Timeline Status */}
          <div className="px-5 sm:px-6 py-6 border-b border-[#F2E7EA]">
            {isCancelled ? (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#FCEEEE] border border-[#F0C8C8] text-[#8B2626]">
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold">Pesanan Dibatalkan</p>
                  <p className="text-xs mt-0.5 text-[#7B2828]">
                    Diperbarui pada {formatTanggalID(trackedOrder.updatedAt, true)}. Hubungi WhatsApp kami jika memerlukan bantuan lebih lanjut.
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xs font-semibold text-[#2E272A] mb-4">
                  Progres Pengiriman
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {PROGRESS_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const done = activeStepIdx >= idx;
                    const current = activeStepIdx === idx;
                    return (
                      <div key={step.status} className="flex flex-col items-center text-center gap-2">
                        <div className="relative w-full flex items-center justify-center">
                          {idx > 0 && (
                            <div
                              aria-hidden="true"
                              className={`absolute right-1/2 top-1/2 -translate-y-1/2 w-full h-0.5 -z-0 ${
                                done ? 'bg-[#C4557B]' : 'bg-[#EADCE0]'
                              }`}
                            />
                          )}
                          <div
                            className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors ${
                              current
                                ? 'bg-[#C4557B] border-[#C4557B] text-white shadow-sm'
                                : done
                                ? 'bg-[#FDEFF3] border-[#C4557B] text-[#A33D61]'
                                : 'bg-white border-[#E4D6DB] text-[#8B7B81]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                        </div>
                        <span
                          className={`text-[11px] leading-tight ${
                            current
                              ? 'font-semibold text-[#A33D61]'
                              : done
                              ? 'font-medium text-[#2E272A]'
                              : 'text-[#6E5F65]'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-[#594B50] mt-4">
                  Pembaruan terakhir: {formatTanggalID(trackedOrder.updatedAt, true)}
                </p>
              </div>
            )}
          </div>

          {/* Info Penerima & Kurir */}
          <div className="px-5 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-[#F2E7EA] text-sm">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#594B50]">Penerima</p>
              <p className="font-semibold text-[#2E272A]">{trackedOrder.customerName}</p>
              <p className="text-xs text-[#4E4146] tabular-nums">{trackedOrder.customerPhone}</p>
              <p className="text-xs text-[#4E4146] leading-relaxed">
                {trackedOrder.shippingAddress}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-[#594B50]">Tanggal Pesan</span>
                <span className="text-[#2E272A] font-medium">
                  {formatTanggalID(trackedOrder.createdAt, true)}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-[#594B50]">Kurir</span>
                <span className="text-[#2E272A] font-medium">{trackedOrder.shippingMethod}</span>
              </div>
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-[#594B50]">Pembayaran</span>
                <span className="text-[#2E272A] font-medium">{trackedOrder.paymentMethod}</span>
              </div>
              {trackedOrder.notes && (
                <div className="pt-1 text-xs text-[#4E4146]">
                  <span className="text-[#594B50]">Catatan: </span>
                  {trackedOrder.notes}
                </div>
              )}
            </div>
          </div>

          {/* Daftar Produk */}
          <div className="px-5 sm:px-6 py-5 divide-y divide-[#F5ECEF]">
            {(trackedOrder.items || []).map((item) => (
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
                    {item.color} · Ukuran {item.size} · {item.quantity} × {formatRupiah(item.price)}
                  </p>
                  <p className="text-sm font-semibold text-[#A33D61] mt-1 tabular-nums">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Total & Bantuan */}
          <div className="px-5 sm:px-6 py-4 bg-[#FFFBF9] border-t border-[#F2E7EA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm tabular-nums">
              <span className="text-[#594B50]">
                Subtotal: <strong className="text-[#2E272A]">{formatRupiah(trackedOrder.subtotal)}</strong>
              </span>
              <span className="text-[#594B50]">
                Ongkir: <strong className="text-[#2E272A]">{formatRupiah(trackedOrder.shippingCost)}</strong>
              </span>
              <span className="text-[#2E272A]">
                Total:{' '}
                <strong className="text-base text-[#B94E74]">
                  {formatRupiah(trackedOrder.total)}
                </strong>
              </span>
            </div>

            <a
              href={STORE_CONFIG.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#C4557B] text-[#A33D61] hover:bg-[#FDEFF3] text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Tanya via WhatsApp
            </a>
          </div>
          {trackedOrder.status === 'Menunggu Pembayaran' && (
            <div className="px-5 sm:px-6 pb-6 border-t border-[#F2E7EA] bg-white">
              <PaymentInstructionCard order={trackedOrder} />
            </div>
          )}
        </div>
      )}

      {/* Bantuan singkat */}
      {!trackedOrder && !errorMsg && (
        <div className="mt-6 text-center text-xs text-[#594B50] space-y-2">
          <p>
            Nomor pesanan tertera pada halaman konfirmasi setelah checkout (contoh format:{' '}
            <span className="font-semibold text-[#2E272A]">CQ-20261230-001</span>).
          </p>
          <button
            type="button"
            onClick={onBrowse}
            className="text-[#A33D61] hover:text-[#7F2847] font-semibold underline underline-offset-4 cursor-pointer"
          >
            Kembali melihat katalog produk
          </button>
        </div>
      )}
    </section>
  );
};
