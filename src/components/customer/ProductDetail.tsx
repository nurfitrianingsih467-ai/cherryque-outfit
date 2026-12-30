import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { SHIPPING_METHODS, type Product } from '../../types';
import { formatRupiah } from '../../utils/format';
import {
  getMaterialAndCareByCategory,
  getProductReviews,
  getSizeNote,
  getVariantStock,
  resolveVariantImageUrl,
} from '../../utils/productHelpers';
import { ProductVisual } from '../ProductVisual';
import { ProductCard } from './ProductCard';
import { SizeChartModal } from './SizeChartModal';

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onAddToCart: (
    product: Product,
    size: string,
    colorName: string,
    colorHex: string,
    qty: number
  ) => void;
  onBuyNow: (
    product: Product,
    size: string,
    colorName: string,
    colorHex: string,
    qty: number
  ) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  relatedProducts,
  onBack,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
}) => {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'All Size');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [quantity, setQuantity] = useState(product.stock > 0 ? 1 : 0);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  const selectedColor = product.colors[selectedColorIdx] || {
    name: 'Standar',
    hex: '#F4C6D5',
  };
  const dedicatedVariantImage = resolveVariantImageUrl(product, selectedColor.name);
  const activeImageUrl = dedicatedVariantImage || product.imageUrl;
  const isDefaultColor = selectedColorIdx === 0;
  const outOfStock = product.stock <= 0;

  const variantStock = useMemo(
    () => getVariantStock(product, selectedColor.name, selectedSize),
    [product, selectedColor.name, selectedSize]
  );
  const effectiveMaxQty = outOfStock ? 0 : Math.max(1, Math.min(product.stock, variantStock || 1));

  const materialCare = useMemo(
    () => getMaterialAndCareByCategory(product.category),
    [product.category]
  );
  const reviewSummary = useMemo(() => getProductReviews(product), [product]);
  const hasAllSize = product.sizes.some((s) => s.toLowerCase() === 'all size');
  const cheapestCourier = useMemo(
    () => [...SHIPPING_METHODS].sort((a, b) => a.cost - b.cost)[0],
    []
  );

  // Preload all dedicated variant photos for instant switching
  useEffect(() => {
    const urls = product.variantImages ? Object.values(product.variantImages) : [];
    for (const url of urls) {
      if (url && typeof url === 'string') {
        const img = new Image();
        img.src = url;
      }
    }
  }, [product.variantImages]);

  // Keep quantity valid when switching color or size
  useEffect(() => {
    if (outOfStock) {
      setQuantity(0);
      return;
    }
    setQuantity((q) => Math.max(1, Math.min(q || 1, effectiveMaxQty)));
  }, [effectiveMaxQty, outOfStock]);

  // Escape key closes lightbox zoom
  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  const decreaseQty = () => {
    setQuantity((q) => Math.max(1, q - 1));
  };
  const increaseQty = () => {
    setQuantity((q) => Math.min(effectiveMaxQty, q + 1));
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-soft-reveal">
      <a
        href="#katalog"
        onClick={(e) => {
          e.preventDefault();
          onBack();
        }}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#594B50] hover:text-[#2E272A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Katalog
      </a>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Studio Visual — 3:4 portrait frame matching studio photography */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[#FAF7F5] border border-[#EFE3E6] group">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={`Perbesar foto ${product.name} warna ${selectedColor.name}`}
              className="block w-full h-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#C4557B]"
            >
              <ProductVisual
                key={`${product.id}-${selectedColor.name}-${activeImageUrl}`}
                imageUrl={activeImageUrl}
                artworkKey={product.artworkKey}
                name={`${product.name} - ${selectedColor.name}`}
                primaryColor={selectedColor.hex}
                className="object-cover object-center transition-opacity duration-300"
              />
            </button>

            {/* Active Color Indicator Badge — always synced with selectedColor.hex */}
            <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 rounded-lg bg-white/95 backdrop-blur-sm border border-[#EADCE0] px-3 py-1.5 shadow-sm">
              <span
                key={`dot-${selectedColor.name}-${selectedColor.hex}`}
                className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: selectedColor.hex }}
              />
              <span
                key={`label-${selectedColor.name}`}
                className="text-xs font-semibold text-[#2E272A] leading-none"
              >
                {selectedColor.name}
              </span>
            </div>

            {/* Subtle Zoom Hint */}
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Perbesar gambar"
              className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-white/92 backdrop-blur-sm border border-[#EADCE0] px-2.5 py-1.5 text-xs font-medium text-[#2E272A] shadow-sm hover:bg-white cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5 text-[#A33D61]" />
              <span className="hidden sm:inline">Perbesar</span>
            </button>
          </div>

          {activeImageUrl && !isDefaultColor && !dedicatedVariantImage && (
            <p className="text-xs text-[#594B50] mt-2.5 text-center">
              Foto utama menampilkan warna {product.colors[0]?.name}. Warna dipilih:{' '}
              <strong className="text-[#2E272A]">{selectedColor.name}</strong>.
            </p>
          )}
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#EFE3E6] p-6 sm:p-8 flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#594B50] mb-2">
              <span className="font-medium">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#2E272A] font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#D99B26] text-[#D99B26]" />
                {reviewSummary.average} ({reviewSummary.totalCount} ulasan)
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  outOfStock ? 'text-[#9B2C2C] font-semibold' : 'text-[#1F6E4A] font-semibold tabular-nums'
                }
              >
                {outOfStock ? 'Stok habis' : `Total stok ${product.stock}`}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E272A] leading-tight">
              {product.name}
            </h1>
            <p className="mt-2.5 text-2xl font-bold text-[#A33D61] tabular-nums">
              {formatRupiah(product.price)}
            </p>
          </div>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#4E4146] border-t border-[#F4ECEE] pt-4">
            {product.description}
          </p>

          {/* Color Selection */}
          <div>
            <p className="text-xs font-semibold text-[#2E272A] mb-2.5">
              Pilih Warna: <span className="font-normal text-[#594B50]">{selectedColor.name}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  className={`inline-flex items-center gap-2 h-10 px-3 rounded-lg text-sm border transition-colors cursor-pointer ${
                    selectedColorIdx === idx
                      ? 'border-[#C4557B] bg-[#FDEFF3] text-[#2E272A] font-semibold'
                      : 'border-[#E4D6DB] bg-white text-[#4E4146] hover:border-[#D96B91]'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection + Panduan Ukuran */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <p className="text-xs font-semibold text-[#2E272A]">
                Pilih Ukuran: <span className="font-normal text-[#594B50]">{selectedSize}</span>
              </p>
              <button
                type="button"
                onClick={() => setSizeChartOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A33D61] hover:text-[#7F2847] underline underline-offset-4 cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                Panduan Ukuran (Size Chart)
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const sStock = getVariantStock(product, selectedColor.name, size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[60px] h-10 px-4 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#C4557B] text-white border-[#C4557B]'
                        : 'bg-white text-[#2E272A] border-[#E4D6DB] hover:border-[#D96B91]'
                    }`}
                  >
                    {size}
                    {!outOfStock && sStock <= 0 && (
                      <span className="ml-1 text-[10px] opacity-75">(Habis)</span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#594B50] mt-2 leading-relaxed">
              {getSizeNote(selectedSize)}
              {hasAllSize && product.sizes.length > 1
                ? ' — Model ini tersedia dalam ukuran All Size serta ukuran spesifik agar kamu bisa menyesuaikan potongan yang paling pas.'
                : ''}
            </p>
          </div>

          {/* Quantity + Per-Variant Stock */}
          <div>
            <p className="text-xs font-semibold text-[#2E272A] mb-2.5">Jumlah Pembelian</p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center border border-[#E4D6DB] rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={decreaseQty}
                  disabled={outOfStock || quantity <= 1}
                  aria-label="Kurangi jumlah"
                  className="w-10 h-10 flex items-center justify-center text-[#2E272A] hover:bg-[#F8DDE5]/50 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">
                  {outOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  onClick={increaseQty}
                  disabled={outOfStock || quantity >= effectiveMaxQty}
                  aria-label="Tambah jumlah"
                  className="w-10 h-10 flex items-center justify-center text-[#2E272A] hover:bg-[#F8DDE5]/50 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-[#4E4146] tabular-nums">
                {outOfStock
                  ? 'Produk sedang tidak tersedia'
                  : `Stok varian ${selectedColor.name} (${selectedSize}): ${variantStock} buah`}
              </span>
            </div>
          </div>

          {/* Quick Shipping Info */}
          <div className="rounded-xl bg-[#FFF9F5] border border-[#F0E5E8] p-3.5 flex items-start gap-2.5 text-xs text-[#4E4146]">
            <Truck className="w-4 h-4 text-[#A33D61] shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-[#2E272A]">Pengiriman dari Bandung</strong> · Ongkir mulai{' '}
              <strong className="text-[#A33D61] tabular-nums">
                {formatRupiah(cheapestCourier.cost)}
              </strong>{' '}
              via JNE, J&T, SiCepat, atau TIKI. Estimasi ongkir bisa langsung dicek di keranjang belanja.
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="pt-1 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() =>
                onAddToCart(product, selectedSize, selectedColor.name, selectedColor.hex, quantity)
              }
              className="flex-1 h-12 px-5 rounded-lg border border-[#C4557B] text-[#A33D61] hover:bg-[#FDEFF3] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Tambah ke Keranjang
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() =>
                onBuyNow(product, selectedSize, selectedColor.name, selectedColor.hex, quantity)
              }
              className="flex-1 h-12 px-5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white font-semibold text-sm transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {outOfStock ? 'Stok Habis' : 'Beli Sekarang'}
            </button>
          </div>
        </div>
      </div>

      {/* Detail Bahan & Perawatan + Ulasan Pembeli */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EFE3E6] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A33D61]" />
            <h2 className="font-display text-xl font-semibold text-[#2E272A]">
              Detail Bahan & Perawatan
            </h2>
          </div>

          <dl className="space-y-3 text-sm border-t border-[#F4ECEE] pt-4">
            <div>
              <dt className="text-xs font-semibold text-[#594B50]">Jenis Bahan</dt>
              <dd className="text-[#2E272A] mt-0.5">{materialCare.material}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#594B50]">Tekstur & Rasa Pakai</dt>
              <dd className="text-[#2E272A] mt-0.5">{materialCare.texture}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#594B50]">Ketebalan Kain</dt>
              <dd className="text-[#2E272A] mt-0.5">{materialCare.thickness}</dd>
            </div>
          </dl>

          <div className="border-t border-[#F4ECEE] pt-4">
            <p className="text-xs font-semibold text-[#2E272A] mb-2">Petunjuk Perawatan</p>
            <ul className="space-y-1.5 text-sm text-[#4E4146] list-disc pl-5 leading-relaxed">
              {materialCare.careSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EFE3E6] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4ECEE] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#2E272A]">
                Ulasan & Rating Pembeli
              </h2>
              <p className="text-xs text-[#594B50] mt-0.5">
                Penilaian dari pelanggan yang telah menerima produk ini
              </p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5">
                <Star className="w-5 h-5 fill-[#D99B26] text-[#D99B26]" />
                <span className="font-display text-2xl font-semibold text-[#2E272A] tabular-nums">
                  {reviewSummary.average}
                </span>
                <span className="text-xs text-[#594B50]">/ 5,0</span>
              </div>
              <p className="text-xs text-[#594B50] tabular-nums">
                {reviewSummary.totalCount} ulasan terverifikasi
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#F4ECEE]">
            {reviewSummary.reviews.map((rev) => (
              <article key={rev.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#2E272A]">{rev.reviewerName}</span>
                    <span className="text-xs text-[#594B50]">· {rev.city}</span>
                    {rev.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1F6E4A]">
                        <CheckCircle2 className="w-3 h-3" />
                        Pembeli Terverifikasi
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#594B50]">{rev.dateLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5" aria-label={`Rating ${rev.rating} dari 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-[#D99B26] text-[#D99B26]'
                            : 'text-[#DDD1D5]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#594B50]">Varian: {rev.variantLabel}</span>
                </div>
                <p className="text-sm text-[#4E4146] leading-relaxed">{rev.comment}</p>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-14 pt-10 border-t border-[#EFE3E6]">
          <h2 className="font-display text-2xl font-semibold text-[#2E272A] mb-6">
            Pilihan Serupa
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} onSelect={onSelectProduct} />
            ))}
          </div>
        </div>
      )}

      {/* Size Chart Modal */}
      <SizeChartModal
        open={sizeChartOpen}
        category={product.category}
        availableSizes={product.sizes}
        onClose={() => setSizeChartOpen(false)}
      />

      {/* Lightbox Image Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${product.name}`}
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Tutup pratinjau foto"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#2E272A] hover:bg-white flex items-center justify-center shadow-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="relative w-full max-w-lg aspect-[3/4] max-h-[88vh] rounded-2xl overflow-hidden bg-[#FAF7F5] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <ProductVisual
              imageUrl={activeImageUrl}
              artworkKey={product.artworkKey}
              name={`${product.name} - ${selectedColor.name}`}
              primaryColor={selectedColor.hex}
              className="object-cover object-center"
            />
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-lg bg-white/95 border border-[#EADCE0] px-3 py-1.5 shadow-sm">
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: selectedColor.hex }}
              />
              <span className="text-xs font-semibold text-[#2E272A]">
                {product.name} — {selectedColor.name}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
