import React, { useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Download,
  Landmark,
  MessageCircle,
  QrCode,
  Truck,
  Wallet,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { Order } from '../../types';
import { STORE_CONFIG } from '../../config/storeConfig';
import { formatRupiah, formatTanggalID } from '../../utils/format';

interface PaymentInstructionCardProps {
  order: Order;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const PaymentInstructionCard: React.FC<PaymentInstructionCardProps> = ({
  order,
  onNotify,
}) => {
  const qrWrapperRef = useRef<HTMLDivElement | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const deadlineIso = new Date(new Date(order.createdAt).getTime() + 24 * 60 * 60 * 1000).toISOString();
  const waConfirmText = encodeURIComponent(
    `Halo ${STORE_CONFIG.brandName}, saya ingin konfirmasi pembayaran pesanan:\n` +
      `Nomor Pesanan: ${order.orderNumber}\n` +
      `Metode: ${order.paymentMethod}\n` +
      `Total: ${formatRupiah(order.total)}\n` +
      `Atas nama: ${order.customerName}`
  );
  const waConfirmUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${waConfirmText}`;

  const copyValue = async (value: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify?.('success', `${label} berhasil disalin.`);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      onNotify?.('info', `Salin manual ${label}: ${value}`);
    }
  };

  const handleDownloadQr = () => {
    const svgEl = qrWrapperRef.current?.querySelector('svg');
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const canvas = document.createElement('canvas');
    const size = 640;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 40, 40, size - 80, size - 80);
      URL.revokeObjectURL(url);
      const link = document.createElement('a');
      link.download = `QRIS-${order.orderNumber}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify?.('success', 'Gambar QR code berhasil diunduh.');
    };
    img.src = url;
  };

  if (order.paymentMethod === 'COD') {
    return (
      <div className="mt-6 rounded-2xl border border-[#DCECE3] bg-[#F4FBF7] p-5 text-left space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1F6E4A]">
          <Truck className="w-4 h-4 shrink-0" />
          <span>Pembayaran di Tempat (COD)</span>
        </div>
        <p className="text-sm text-[#354E42] leading-relaxed">
          Pesananmu langsung masuk antrean proses. Mohon siapkan uang tunai sebesar{' '}
          <strong className="tabular-nums">{formatRupiah(order.total)}</strong> saat kurir{' '}
          <strong>{order.shippingMethod}</strong> mengantarkan paket ke alamatmu.
        </p>
      </div>
    );
  }

  const qrPayload = `QRIS|${STORE_CONFIG.paymentAccounts.qrisMerchantName}|NMID:${STORE_CONFIG.paymentAccounts.qrisNmid}|ORDER:${order.orderNumber}|TOTAL:${order.total}`;
  const customQrisImage = STORE_CONFIG.paymentAccounts.qrisMerchantImage;
  const showCustomImage = Boolean(customQrisImage) && !imgFailed;

  return (
    <div className="mt-6 rounded-2xl border border-[#EADCE0] bg-[#FFFDFB] p-5 sm:p-6 text-left space-y-5">
      {/* Header + Batas Waktu */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F2E7EA]">
        <div className="flex items-center gap-2">
          {order.paymentMethod === 'QRIS' ? (
            <QrCode className="w-5 h-5 text-[#A33D61]" />
          ) : order.paymentMethod === 'Transfer Bank' ? (
            <Landmark className="w-5 h-5 text-[#A33D61]" />
          ) : (
            <Wallet className="w-5 h-5 text-[#A33D61]" />
          )}
          <h2 className="font-display text-lg font-semibold text-[#2E272A]">
            Instruksi Pembayaran {order.paymentMethod}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A4D0F] bg-[#FFF5E6] border border-[#F0D8B4] px-2.5 py-1 rounded-md">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Batas bayar: {formatTanggalID(deadlineIso, true)}
        </span>
      </div>

      {/* Nominal Exact Copy */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#EFE3E6]">
        <div>
          <p className="text-xs text-[#594B50]">Total yang harus dibayar</p>
          <p className="text-xl font-bold text-[#A33D61] tabular-nums">
            {formatRupiah(order.total)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => copyValue(String(order.total), 'total', 'Nominal total')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4D6DB] bg-[#FFF9F5] hover:border-[#C4557B] hover:text-[#A33D61] text-xs font-semibold text-[#2E272A] transition-colors cursor-pointer"
        >
          {copiedKey === 'total' ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#1F6E4A]" />
              Tersalin
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Salin Nominal
            </>
          )}
        </button>
      </div>

      {/* QRIS Code Display */}
      {order.paymentMethod === 'QRIS' && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-full max-w-[270px] rounded-2xl bg-white border-2 border-[#EADCE0] p-4 shadow-sm text-center">
            <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-[#2E272A] pb-2 mb-3 border-b border-[#F2E7EA]">
              <span>QRIS</span>
              <span className="text-[#A33D61]">NASIONAL</span>
            </div>
            <p className="text-xs font-bold text-[#2E272A] tracking-wide">
              {STORE_CONFIG.paymentAccounts.qrisMerchantName}
            </p>
            <p className="text-[11px] text-[#594B50] mb-3">
              NMID: {STORE_CONFIG.paymentAccounts.qrisNmid} · {STORE_CONFIG.paymentAccounts.qrisCity}
            </p>

            <div
              ref={qrWrapperRef}
              className="mx-auto inline-flex items-center justify-center p-3 rounded-xl bg-white border border-[#EFE3E6]"
            >
              {showCustomImage ? (
                <img
                  src={customQrisImage}
                  alt={`Kode QRIS ${STORE_CONFIG.brandName}`}
                  className="w-[180px] h-[180px] object-contain"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <QRCodeSVG
                  value={qrPayload}
                  size={180}
                  level="M"
                  fgColor="#2E272A"
                  bgColor="#FFFFFF"
                />
              )}
            </div>

            <p className="mt-3 text-[11px] text-[#594B50] tabular-nums">
              Order: <strong className="text-[#2E272A]">{order.orderNumber}</strong>
            </p>
          </div>

          {!showCustomImage && (
            <button
              type="button"
              onClick={handleDownloadQr}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4D6DB] bg-white hover:border-[#C4557B] text-xs font-semibold text-[#2E272A] hover:text-[#A33D61] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Gambar QR
            </button>
          )}

          <ol className="w-full space-y-1.5 text-xs text-[#4E4146] list-decimal pl-5 leading-relaxed bg-white border border-[#EFE3E6] rounded-xl p-4">
            <li>Buka aplikasi m-banking atau e-wallet (GoPay, DANA, OVO, ShopeePay, LinkAja).</li>
            <li>Pilih menu <strong>Scan / Bayar QRIS</strong>, lalu pindai kode QR di atas.</li>
            <li>
              Pastikan nama merchant dan nominal{' '}
              <strong className="tabular-nums">{formatRupiah(order.total)}</strong> sudah sesuai,
              lalu selesaikan pembayaran.
            </li>
          </ol>
        </div>
      )}

      {/* Bank Transfer / VA */}
      {order.paymentMethod === 'Transfer Bank' && (
        <div className="space-y-2.5">
          <p className="text-xs text-[#4E4146]">
            Silakan transfer ke salah satu rekening / Virtual Account berikut:
          </p>
          {STORE_CONFIG.paymentAccounts.bankAccounts.map((acc) => {
            const key = `bank-${acc.bank}`;
            return (
              <div
                key={acc.bank}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#EFE3E6]"
              >
                <div>
                  <p className="text-xs font-semibold text-[#A33D61]">{acc.bank}</p>
                  <p className="text-base font-bold text-[#2E272A] tabular-nums tracking-wide">
                    {acc.number}
                  </p>
                  <p className="text-[11px] text-[#594B50]">a.n. {acc.holder}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(acc.number, key, `Nomor rekening ${acc.bank}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4D6DB] bg-[#FFF9F5] hover:border-[#C4557B] text-xs font-semibold text-[#2E272A] cursor-pointer"
                >
                  {copiedKey === key ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1F6E4A]" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Salin
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* E-Wallet */}
      {(order.paymentMethod === 'GoPay' ||
        order.paymentMethod === 'DANA' ||
        order.paymentMethod === 'OVO') && (
        <div className="p-4 rounded-xl bg-white border border-[#EFE3E6] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#594B50]">Nomor tujuan {order.paymentMethod}</p>
            <p className="text-lg font-bold text-[#2E272A] tabular-nums">
              {STORE_CONFIG.paymentAccounts.ewalletNumber}
            </p>
            <p className="text-xs text-[#594B50]">
              a.n. {STORE_CONFIG.paymentAccounts.ewalletName}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              copyValue(
                STORE_CONFIG.paymentAccounts.ewalletNumber.replace(/\D/g, ''),
                'ewallet',
                `Nomor ${order.paymentMethod}`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4D6DB] bg-[#FFF9F5] hover:border-[#C4557B] text-xs font-semibold text-[#2E272A] cursor-pointer"
          >
            {copiedKey === 'ewallet' ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1F6E4A]" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Salin Nomor
              </>
            )}
          </button>
        </div>
      )}

      {/* Konfirmasi WhatsApp */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#F2E7EA]">
        <p className="text-xs text-[#594B50] leading-relaxed">
          Setelah membayar, kirim bukti pembayaran agar pesananmu segera diverifikasi dan dikemas.
        </p>
        <a
          href={waConfirmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1F6E4A] hover:bg-[#195A3C] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Konfirmasi via WhatsApp
        </a>
      </div>
    </div>
  );
};
