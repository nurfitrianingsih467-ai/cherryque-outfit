import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Category, Product } from '../../types';
import { ProductCard } from './ProductCard';

interface CustomerHomeProps {
  categories: (Category & { productCount: number })[];
  products: Product[];
  loading: boolean;
  onShopNow: () => void;
  onSelectCategory: (category: string) => void;
  onSelectProduct: (product: Product) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_cherryque_editorial_1798538888587.jpg';

const ProductSkeletonRow: React.FC = () => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="space-y-2.5">
        <div className="aspect-[3/4] rounded-xl bg-[#F4E9EC] animate-pulse" />
        <div className="h-3.5 w-3/4 rounded bg-[#F4E9EC] animate-pulse" />
        <div className="h-3.5 w-1/3 rounded bg-[#F4E9EC] animate-pulse" />
      </div>
    ))}
  </div>
);

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  categories,
  products,
  loading,
  onShopNow,
  onSelectCategory,
  onSelectProduct,
}) => {
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const [heroLoaded, setHeroLoaded] = useState(false);

  useEffect(() => {
    if (heroImgRef.current?.complete) {
      setHeroLoaded(true);
    }
  }, []);

  const withPhoto = (p: Product) => (p.imageUrl ? 1 : 0);

  const featuredProducts = [...products]
    .sort((a, b) => withPhoto(b) - withPhoto(a) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    .slice(0, 4);
  const usedInFeatured = new Set(featuredProducts.map((p) => p.id));

  const newestProducts = [...products]
    .filter((p) => !usedInFeatured.has(p.id))
    .sort(
      (a, b) =>
        withPhoto(b) - withPhoto(a) ||
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 4);
  const usedInTopTwo = new Set([...usedInFeatured, ...newestProducts.map((p) => p.id)]);

  const recommendedProducts = [...products]
    .filter((p) => !usedInTopTwo.has(p.id))
    .sort(
      (a, b) =>
        withPhoto(b) - withPhoto(a) ||
        (b.recommended ? 1 : 0) - (a.recommended ? 1 : 0)
    )
    .slice(0, 4);

  const totalStockCount = products.reduce((sum, p) => sum + (p.stock > 0 ? 1 : 0), 0);

  return (
    <div className="animate-soft-reveal">
      {/* Hero Banner — Editorial Fashion Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-8 sm:pt-7 sm:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white border border-[#EEE1E5] items-stretch">
          <div className="lg:col-span-5 bg-[#FBF2F4] p-7 sm:p-10 lg:p-12 flex flex-col justify-center gap-5">
            <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-[#7D3C55]">
              <span>Koleksi 2026</span>
              <span aria-hidden="true">·</span>
              <span>Fashion Wanita</span>
            </div>
            <h1 className="font-display text-[clamp(2rem,3.4vw,3.1rem)] leading-[1.12] font-semibold text-[#2E272A] [text-wrap:balance]">
              Gaya Kasual Feminin untuk Setiap Harimu.
            </h1>
            <p className="text-sm sm:text-[15px] leading-[1.7] text-[#4E4146] max-w-md">
              Siluet lembut dan modern untuk kuliah, bekerja, santai, hingga tampilan harianmu. Dirancang dengan pilihan warna pastel yang mudah dipadukan.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-5">
              <a
                href="#katalog"
                onClick={(e) => {
                  e.preventDefault();
                  onShopNow();
                }}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#C4557B] hover:bg-[#AA4367] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Belanja Sekarang
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#katalog"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCategory('Dress');
                }}
                className="text-sm font-medium text-[#2E272A] hover:text-[#A33D61] border-b border-[#C496A6] hover:border-[#A33D61] pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lihat Koleksi Dress
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/11] bg-[#F5ECE4] overflow-hidden">
            {!heroLoaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#F6ECEF] via-[#F2E3E8] to-[#F5ECE4] animate-pulse"
              />
            )}
            <img
              ref={heroImgRef}
              src={HERO_IMAGE}
              alt="Koleksi busana wanita Cherryque Outfit"
              referrerPolicy="no-referrer"
              onLoad={() => setHeroLoaded(true)}
              onError={() => setHeroLoaded(true)}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ${
                heroLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>

        {/* Ringkasan Katalog Toko */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-[#EADCE0] border-y border-[#EADCE0] py-4 bg-white/80 rounded-xl">
          <div className="px-3 sm:px-6 text-center">
            <p className="font-display text-lg sm:text-2xl font-semibold text-[#2E272A] tabular-nums min-h-[1.75rem] sm:min-h-[2rem] flex items-center justify-center">
              {loading ? (
                <span className="inline-block h-6 w-10 rounded bg-[#EFE1E6] animate-pulse" />
              ) : (
                categories.length
              )}
            </p>
            <p className="text-xs text-[#594B50] mt-0.5">Kategori Koleksi</p>
          </div>
          <div className="px-3 sm:px-6 text-center">
            <p className="font-display text-lg sm:text-2xl font-semibold text-[#2E272A] tabular-nums min-h-[1.75rem] sm:min-h-[2rem] flex items-center justify-center">
              {loading ? (
                <span className="inline-block h-6 w-10 rounded bg-[#EFE1E6] animate-pulse" />
              ) : (
                products.length
              )}
            </p>
            <p className="text-xs text-[#594B50] mt-0.5">Pilihan Model</p>
          </div>
          <div className="px-3 sm:px-6 text-center">
            <p className="font-display text-lg sm:text-2xl font-semibold text-[#2E272A] tabular-nums min-h-[1.75rem] sm:min-h-[2rem] flex items-center justify-center">
              {loading ? (
                <span className="inline-block h-6 w-10 rounded bg-[#EFE1E6] animate-pulse" />
              ) : (
                totalStockCount
              )}
            </p>
            <p className="text-xs text-[#594B50] mt-0.5">Siap Kirim</p>
          </div>
        </div>
      </section>

      {/* Kategori Produk — Refined Editorial Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-end justify-between gap-4 pb-5 mb-6 border-b border-[#EDE0E4]">
          <div>
            <p className="text-xs text-[#8A4A62] mb-1">Jelajahi Koleksi</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E272A]">
              Kategori Produk
            </h2>
          </div>
          <button
            type="button"
            onClick={onShopNow}
            className="text-sm font-medium text-[#A33D61] hover:text-[#7F2847] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Semua Produk
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3">
          {loading
            ? Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[72px] rounded-xl bg-white border border-[#EFE4E7] flex flex-col items-center justify-center gap-2 px-2"
                >
                  <div className="h-3.5 w-14 rounded bg-[#F4E9EC] animate-pulse" />
                  <div className="h-2.5 w-10 rounded bg-[#F4E9EC] animate-pulse" />
                </div>
              ))
            : categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.name)}
                  className="group flex flex-col items-center justify-center py-4 px-2 rounded-xl bg-white border border-[#EFE4E7] hover:border-[#D96B91] hover:bg-[#FDF2F5] transition-colors text-center cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#2E272A] group-hover:text-[#A33D61] transition-colors">
                    {cat.name}
                  </span>
                  <span className="text-xs text-[#594B50] mt-1 tabular-nums">
                    {cat.productCount} model
                  </span>
                </button>
              ))}
        </div>
      </section>

      {/* Produk Pilihan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-18">
        <div className="flex items-end justify-between gap-4 pb-5 mb-7 border-b border-[#EDE0E4]">
          <div>
            <p className="text-xs font-medium text-[#7D3C55] mb-1">Kurasi Utama</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E272A]">
              Produk Pilihan
            </h2>
          </div>
          <a
            href="#katalog"
            onClick={(e) => {
              e.preventDefault();
              onShopNow();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A33D61] hover:text-[#7F2847] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Katalog
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {loading ? (
          <ProductSkeletonRow />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
            ))}
          </div>
        )}
      </section>

      {/* Produk Terbaru */}
      <section className="bg-white border-y border-[#EFE2E6] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 pb-5 mb-7 border-b border-[#F2E7EA]">
            <div>
              <p className="text-xs font-medium text-[#7D3C55] mb-1">Edisi Terbaru</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E272A]">
                Produk Terbaru
              </h2>
            </div>
            <a
              href="#katalog"
              onClick={(e) => {
                e.preventDefault();
                onShopNow();
              }}
              className="text-sm font-medium text-[#A33D61] hover:text-[#7F2847] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jelajahi Semua
            </a>
          </div>

          {loading ? (
            <ProductSkeletonRow />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {newestProducts.map((product) => (
                <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Rekomendasi Untukmu */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
        <div className="flex items-end justify-between gap-4 pb-5 mb-7 border-b border-[#EDE0E4]">
          <div>
            <p className="text-xs font-medium text-[#7D3C55] mb-1">Padu Padan Harian</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E272A]">
              Rekomendasi Untukmu
            </h2>
          </div>
          <a
            href="#katalog"
            onClick={(e) => {
              e.preventDefault();
              onShopNow();
            }}
            className="text-sm font-medium text-[#A33D61] hover:text-[#7F2847] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Semua Koleksi
          </a>
        </div>

        {loading ? (
          <ProductSkeletonRow />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {recommendedProducts.map((product) => (
              <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
