import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, QrCode, UserCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  PAYMENT_METHODS,
  SHIPPING_METHODS,
  type CartItem,
  type Order,
  type PaymentMethod,
  type ShippingMethod,
  type UserProfile,
} from '../../types';
import { STORE_CONFIG } from '../../config/storeConfig';
import { formatRupiah, formatTanggalID } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';
import { PaymentInstructionCard } from './PaymentInstructionCard';
import { api } from '../../api/client';

interface CheckoutViewProps {
  items: CartItem[];
  user: UserProfile | null;
  shippingMethod: ShippingMethod;
  onShippingMethodChange: (method: ShippingMethod) => void;
  onBack: () => void;
  onRequireLogin: () => void;
  onOrderCreated: (order: Order) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onViewOrders: () => void;
  onTrackOrder: (orderNumber: string, email: string) => void;
  onContinueShopping: () => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  user,
  shippingMethod,
  onShippingMethodChange,
  onBack,
  onRequireLogin,
  onOrderCreated,
  onNotify,
  onViewOrders,
  onTrackOrder,
  onContinueShopping,
}) => {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const requestIdRef = useRef<string>(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.name || '');
    setCustomerEmail((prev) => prev || user.email || '');
    setCustomerPhone((prev) => prev || user.phone || '');
    setShippingAddress((prev) => prev || user.address || '');
  }, [user]);

  useEffect(() => {
    if (confirmedOrder) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [confirmedOrder]);

  const selectedShipping =
    SHIPPING_METHODS.find((m) => m.id === shippingMethod) || SHIPPING_METHODS[0];
  const subtotal = items.reduce((acc, it) => acc + it.price * it.quantity, 0);
  const grandTotal = subtotal + selectedShipping.cost;

  if (confirmedOrder) {
    const isGuestOrder = confirmedOrder.userId === 'guest';
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16 animate-soft-reveal">
        <div className="bg-white rounded-2xl border border-[#EFE3E6] p-7 sm:p-10 text-center">
          <div className="w-14 h-14 rounded-full bg-[#EAF6F0] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7 text-[#1F6E4A]" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E272A]">
            Pesanan Berhasil Dibuat
          </h1>
          <p className="text-sm text-[#4E4146] mt-2 leading-relaxed">
            {isGuestOrder
              ? 'Terima kasih telah berbelanja di Cherryque Outfit. Simpan nomor pesanan di bawah ini; detail konfirmasi juga dikirimkan ke email yang kamu cantumkan.'
              : 'Terima kasih telah berbelanja di Cherryque Outfit. Pesananmu telah tercatat dan tersimpan di halaman Riwayat Pesanan.'}
          </p>

          <div className="mt-6 p-5 rounded-xl bg-[#FFF9F5] border border-[#F0E5E8] text-left space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#594B50]">Nomor Pesanan</span>
              <span className="font-semibold text-[#2E272A] tabular-nums">
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#594B50]">Email Konfirmasi</span>
              <span className="text-[#2E272A] truncate">{confirmedOrder.customerEmail}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#594B50]">Tanggal Pesanan</span>
              <span className="text-[#2E272A]">{formatTanggalID(confirmedOrder.createdAt, true)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#594B50]">Metode Pembayaran</span>
              <span className="text-[#2E272A]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#594B50]">Metode Pengiriman</span>
              <span className="text-[#2E272A]">{confirmedOrder.shippingMethod}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#594B50]">Status Pesanan</span>
              <span className="font-semibold text-[#9A5B13]">{confirmedOrder.status}</span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-[#EEDEE3] text-base">
              <span className="font-semibold text-[#2E272A]">Total Pembayaran</span>
              <span className="font-bold text-[#B94E74] tabular-nums">
                {formatRupiah(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <PaymentInstructionCard order={confirmedOrder} onNotify={onNotify} />

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            {isGuestOrder ? (
              <button
                type="button"
                onClick={() => onTrackOrder(confirmedOrder.orderNumber, confirmedOrder.customerEmail)}
                className="px-6 py-3 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Lacak Pesanan Ini
              </button>
            ) : (
              <button
                type="button"
                onClick={onViewOrders}
                className="px-6 py-3 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Lihat Riwayat Pesanan
              </button>
            )}
            <button
              type="button"
              onClick={onContinueShopping}
              className="px-6 py-3 rounded-lg border border-[#E4D6DB] hover:bg-[#FDEFF3] text-[#2E272A] text-sm font-semibold transition-colors cursor-pointer"
            >
              Lanjut Belanja
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-12 text-center animate-soft-reveal">
        <div className="bg-white rounded-2xl border border-[#EFE3E6] p-8">
          <h1 className="font-display text-2xl font-semibold text-[#2E272A] mb-2">
            Keranjang Belanja Kosong
          </h1>
          <p className="text-sm text-[#594B50] mb-6">
            Tambahkan produk terlebih dahulu sebelum melakukan checkout.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="px-6 py-3 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold cursor-pointer"
          >
            Lihat Katalog Produk
          </button>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      onNotify('error', 'Nama lengkap penerima wajib diisi.');
      return;
    }
    if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      onNotify('error', 'Masukkan alamat email yang valid untuk konfirmasi pesanan.');
      return;
    }
    if (customerPhone.trim().length < 8) {
      onNotify('error', 'Nomor telepon wajib diisi dengan benar.');
      return;
    }
    if (shippingAddress.trim().length < 8) {
      onNotify('error', 'Alamat lengkap pengiriman wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        customerName: customerName.trim(),
        ...(user ? {} : { customerEmail: customerEmail.trim().toLowerCase() }),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        paymentMethod,
        shippingMethod,
        notes: notes.trim(),
        clientRequestId: requestIdRef.current,
        items: items.map((it) => ({
          productId: it.productId,
          size: it.size,
          color: it.color,
          quantity: it.quantity,
        })),
      });
      setConfirmedOrder(res.order);
      onOrderCreated(res.order);
      onNotify('success', 'Pesanan berhasil dibuat.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal membuat pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-soft-reveal">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#594B50] hover:text-[#2E272A] mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E272A]">Checkout</h1>
          <p className="text-sm text-[#594B50] mt-1">
            {user
              ? 'Lengkapi data pengiriman dan pilih metode pembayaran serta kurir yang kamu inginkan.'
              : 'Belanja cepat tanpa wajib masuk akun (Checkout Tamu), atau masuk untuk menyimpan riwayat.'}
          </p>
        </div>
      </div>

      {!user && (
        <div className="mb-6 p-4 rounded-xl bg-[#FDEFF3] border border-[#ECCBD6] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-[#4E3740]">
            <UserCheck className="w-4 h-4 text-[#A33D61] shrink-0" />
            <span>
              Sudah punya akun pelanggan? Masuk agar alamat terisi otomatis dan pesanan tercatat di riwayat.
            </span>
          </div>
          <button
            type="button"
            onClick={onRequireLogin}
            className="text-sm font-semibold text-[#A33D61] hover:text-[#7F2847] underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            Masuk / Daftar
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Shipping Form */}
          <div className="bg-white rounded-2xl border border-[#EFE3E6] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#2E272A]">
              Informasi Pengiriman
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#2E272A] mb-1.5">
                  Nama Penerima
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama lengkap penerima"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E272A] mb-1.5">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
                />
              </div>
            </div>

            {!user && (
              <div>
                <label className="block text-xs font-semibold text-[#2E272A] mb-1.5">
                  Email Konfirmasi (Checkout Tamu)
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#2E272A] mb-1.5">
                Alamat Lengkap
              </label>
              <textarea
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota, dan kode pos"
                className="w-full p-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E272A] mb-1.5">
                Catatan Pesanan (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misalnya: titip ke pos satpam bila tidak ada di tempat"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
              />
            </div>
          </div>

          {/* Shipping Method */}
          <div className="bg-white rounded-2xl border border-[#EFE3E6] p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#2E272A]">Metode Pengiriman</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SHIPPING_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onShippingMethodChange(m.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    shippingMethod === m.id
                      ? 'border-[#C4557B] bg-[#FDEFF3]'
                      : 'border-[#E9DFE2] bg-white hover:border-[#E4B8C7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#2E272A]">{m.label}</span>
                    <span className="text-sm font-semibold text-[#A33D61] tabular-nums">
                      {formatRupiah(m.cost)}
                    </span>
                  </div>
                  <p className="text-xs text-[#594B50] mt-1">Estimasi {m.eta}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-[#EFE3E6] p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#2E272A]">
              Metode Pembayaran
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    paymentMethod === pm.id
                      ? 'border-[#C4557B] bg-[#FDEFF3]'
                      : 'border-[#E9DFE2] bg-white hover:border-[#E4B8C7]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#2E272A]">{pm.label}</p>
                  <p className="text-xs text-[#594B50] mt-0.5">{pm.desc}</p>
                </button>
              ))}
            </div>

            {paymentMethod === 'QRIS' && (
              <div className="mt-2 p-4 rounded-xl border border-[#EADCE0] bg-[#FFFDFB] flex flex-col sm:flex-row items-center gap-4">
                <div className="shrink-0 p-2 rounded-xl bg-white border border-[#EFE3E6]">
                  {STORE_CONFIG.paymentAccounts.qrisMerchantImage ? (
                    <img
                      src={STORE_CONFIG.paymentAccounts.qrisMerchantImage}
                      alt={`Pratinjau QRIS ${STORE_CONFIG.brandName}`}
                      className="w-[104px] h-[104px] object-contain"
                    />
                  ) : (
                    <QRCodeSVG
                      value={`QRIS|${STORE_CONFIG.paymentAccounts.qrisMerchantName}|NMID:${STORE_CONFIG.paymentAccounts.qrisNmid}|PREVIEW|TOTAL:${grandTotal}`}
                      size={104}
                      level="M"
                      fgColor="#2E272A"
                      bgColor="#FFFFFF"
                    />
                  )}
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A33D61]">
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Pratinjau QRIS · {STORE_CONFIG.paymentAccounts.qrisMerchantName}</span>
                  </div>
                  <p className="text-xs text-[#4E4146] leading-relaxed">
                    Kode QRIS final beserta <strong>nomor pesanan</strong> dan nominal{' '}
                    <strong className="tabular-nums">{formatRupiah(grandTotal)}</strong> (serta tombol unduh gambar) akan langsung ditampilkan begitu kamu menekan tombol <strong>Buat Pesanan</strong>.
                  </p>
                  <p className="text-[11px] text-[#594B50]">
                    NMID: {STORE_CONFIG.paymentAccounts.qrisNmid} · {STORE_CONFIG.paymentAccounts.qrisCity}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EFE3E6] p-5 sm:p-6 lg:sticky lg:top-24 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#2E272A]">Ringkasan Pesanan</h2>

          <ul className="divide-y divide-[#F3EAED] max-h-[340px] overflow-y-auto pr-1">
            {items.map((it) => (
              <li key={it.key} className="py-3 flex gap-3">
                <div className="w-16 aspect-[3/4] rounded-lg overflow-hidden bg-[#FAF7F5] shrink-0 self-start">
                  <ProductVisual
                    key={it.imageUrl}
                    imageUrl={it.imageUrl}
                    artworkKey={it.artworkKey}
                    name={`${it.productName} - ${it.color}`}
                    primaryColor={it.colorHex}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#2E272A] truncate">{it.productName}</p>
                  <div className="flex items-center gap-1.5 text-xs text-[#594B50] mt-0.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: it.colorHex }}
                      aria-hidden="true"
                    />
                    <span>
                      {it.color} · {it.size} · {it.quantity} pcs
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#A33D61] mt-1 tabular-nums">
                    {formatRupiah(it.price * it.quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-[#EFE3E6] pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#594B50]">Subtotal Produk</span>
              <span className="font-medium text-[#2E272A] tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#594B50]">Ongkos Kirim ({shippingMethod})</span>
              <span className="font-medium text-[#2E272A] tabular-nums">
                {formatRupiah(selectedShipping.cost)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#EFE3E6] text-base">
              <span className="font-semibold text-[#2E272A]">Total Pembayaran</span>
              <span className="font-bold text-[#B94E74] tabular-nums">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Memproses Pesanan...' : 'Buat Pesanan'}
          </button>
        </div>
      </form>
    </section>
  );
};
