import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { SHIPPING_METHODS, type CartItem, type ShippingMethod } from '../../types';
import { formatRupiah } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  shippingMethod: ShippingMethod;
  onShippingMethodChange: (method: ShippingMethod) => void;
  onClose: () => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onBrowse: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  shippingMethod,
  onShippingMethodChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onBrowse,
}) => {
  if (!open) return null;

  const subtotal = items.reduce((acc, it) => acc + it.price * it.quantity, 0);
  const selectedShipping =
    SHIPPING_METHODS.find((m) => m.id === shippingMethod) || SHIPPING_METHODS[0];
  const estimatedTotal = subtotal + selectedShipping.cost;

  const totalQtyByProduct = items.reduce<Record<string, number>>((acc, it) => {
    acc[it.productId] = (acc[it.productId] || 0) + it.quantity;
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      <div className="fixed inset-0 bg-[#2E272A]/40 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md bg-[#FFF9F5] h-full shadow-2xl flex flex-col animate-soft-reveal">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-[#EFE3E6]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#B94E74]" />
            <h2 className="font-display text-xl font-semibold text-[#2E272A]">Keranjang Belanja</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#594B50] hover:bg-[#F8DDE5]/50 hover:text-[#2E272A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#F8DDE5]/70 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#B94E74]" />
              </div>
              <p className="font-display text-lg font-semibold text-[#2E272A] mb-1">
                Keranjang masih kosong
              </p>
              <p className="text-sm text-[#594B50] mb-6 max-w-[240px]">
                Yuk, pilih pakaian favoritmu dari koleksi Cherryque Outfit.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowse();
                }}
                className="px-6 py-2.5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Lihat Katalog Produk
              </button>
            </div>
          ) : (
            <>
              <ul className="flex flex-col gap-3.5">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-3.5 p-3 rounded-xl bg-white border border-[#EFE3E6]"
                  >
                    <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden bg-[#FAF7F5] shrink-0 self-start">
                      <ProductVisual
                        key={item.imageUrl}
                        imageUrl={item.imageUrl}
                        artworkKey={item.artworkKey}
                        name={`${item.productName} - ${item.color}`}
                        primaryColor={item.colorHex}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#2E272A] line-clamp-2 leading-snug">
                          {item.productName}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Hapus ${item.productName}`}
                          className="text-[#6E5F65] hover:text-[#B83B3B] p-1 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#4E4146] mt-0.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: item.colorHex }}
                          aria-hidden="true"
                        />
                        <span>
                          {item.color} · Ukuran {item.size}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#B94E74] mt-1 tabular-nums">
                        {formatRupiah(item.price)}
                      </p>

                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E4D6DB] rounded-md overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                            aria-label="Kurangi jumlah"
                            className="w-7 h-7 flex items-center justify-center text-[#2E272A] hover:bg-[#F8DDE5]/50 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                            disabled={(totalQtyByProduct[item.productId] || 0) >= item.maxStock}
                            aria-label="Tambah jumlah"
                            className="w-7 h-7 flex items-center justify-center text-[#2E272A] hover:bg-[#F8DDE5]/50 disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-xs font-semibold text-[#2E272A] tabular-nums">
                          {formatRupiah(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Estimasi Ongkos Kirim sebelum Login */}
              <div className="p-4 rounded-xl bg-white border border-[#EFE3E6] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#2E272A]">
                  <Truck className="w-4 h-4 text-[#B94E74]" />
                  <span>Estimasi Ongkos Kirim</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {SHIPPING_METHODS.map((courier) => {
                    const active = courier.id === shippingMethod;
                    return (
                      <button
                        key={courier.id}
                        type="button"
                        onClick={() => onShippingMethodChange(courier.id)}
                        className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#C4557B] bg-[#FDEFF3]'
                            : 'border-[#E7DCE0] bg-[#FFFDFB] hover:border-[#D96B91]'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#2E272A]">{courier.id}</p>
                        <p className="text-xs font-medium text-[#A33D61] tabular-nums">
                          {formatRupiah(courier.cost)}
                        </p>
                        <p className="text-[11px] text-[#594B50]">{courier.eta}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-[#EFE3E6] space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#594B50]">Subtotal Produk</span>
              <span className="font-semibold text-[#2E272A] tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#594B50]">Ongkir ({selectedShipping.label})</span>
              <span className="font-medium text-[#2E272A] tabular-nums">
                {formatRupiah(selectedShipping.cost)}
              </span>
            </div>
            <div className="flex items-center justify-between text-base pt-2 border-t border-[#F4ECEE]">
              <span className="font-semibold text-[#2E272A]">Estimasi Total</span>
              <span className="font-bold text-[#B94E74] tabular-nums">
                {formatRupiah(estimatedTotal)}
              </span>
            </div>
            <p className="text-xs text-[#594B50]">
              Bisa langsung lanjut sebagai tamu tanpa wajib membuat akun.
            </p>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full h-12 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Lanjut ke Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
