import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../../types';
import { ProductCard } from './ProductCard';

interface CustomerCatalogProps {
  categories: (Category & { productCount: number })[];
  products: Product[];
  loading: boolean;
  initialCategory: string;
  initialSearch: string;
  onSelectProduct: (product: Product) => void;
  onCategoryChange: (cat: string) => void;
  onSearchChange: (q: string) => void;
}

const PRICE_RANGES = [
  { id: 'all', label: 'Semua Harga', min: 0, max: 0 },
  { id: 'under65', label: 'Di bawah Rp 65.000', min: 0, max: 64999 },
  { id: '65to99', label: 'Rp 65.000 – Rp 99.000', min: 65000, max: 99000 },
  { id: 'above99', label: 'Di atas Rp 99.000', min: 99001, max: 0 },
];

export const CustomerCatalog: React.FC<CustomerCatalogProps> = ({
  categories,
  products,
  loading,
  initialCategory,
  initialSearch,
  onSelectProduct,
  onCategoryChange,
  onSearchChange,
}) => {
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [showFilters, setShowFilters] = useState(false);

  const activeRange = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];

  const filtered = useMemo(() => {
    const q = initialSearch.trim().toLowerCase();
    let list = [...products];

    if (initialCategory && initialCategory !== 'Semua') {
      list = list.filter((p) => p.category === initialCategory);
    }

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (activeRange.min > 0) {
      list = list.filter((p) => p.price >= activeRange.min);
    }
    if (activeRange.max > 0) {
      list = list.filter((p) => p.price <= activeRange.max);
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort(
        (a, b) =>
          (b.imageUrl ? 1 : 0) - (a.imageUrl ? 1 : 0) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return list;
  }, [products, initialCategory, initialSearch, activeRange, sortBy]);

  const resetFilters = () => {
    onCategoryChange('Semua');
    onSearchChange('');
    setPriceRange('all');
    setSortBy('newest');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-soft-reveal">
      <div className="pb-6 mb-6 border-b border-[#EDE0E4] flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[#8A4A62] mb-1">Koleksi Cherryque Outfit</p>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#2E272A]">
            Katalog Produk
          </h1>
        </div>
        <p className="text-sm text-[#594B50] tabular-nums">
          {filtered.length} koleksi ditampilkan
        </p>
      </div>

      {/* Search & Controls */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#594B50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={initialSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama produk atau kategori, misalnya cardigan atau dress..."
            className="w-full h-11 pl-10 pr-9 rounded-lg bg-white border border-[#E7DCE0] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
          />
          {initialSearch && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E5F65] hover:text-[#333333]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
            aria-label="Urutkan produk"
            className="h-11 px-3.5 rounded-lg bg-white border border-[#E7DCE0] text-sm text-[#333333] focus:border-[#D96B91] focus:outline-none flex-1 md:flex-none"
          >
            <option value="newest">Urutkan: Terbaru</option>
            <option value="price_asc">Harga: Termurah</option>
            <option value="price_desc">Harga: Termahal</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="h-11 px-4 rounded-lg bg-white border border-[#E7DCE0] hover:border-[#D96B91] text-sm font-medium text-[#333333] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#B94E74]" />
            Filter Harga
          </button>
        </div>
      </div>

      {/* Category Filter Ribbon — Clean Editorial Underline Tabs */}
      <div className="flex items-center gap-5 overflow-x-auto no-scrollbar mb-6 border-b border-[#EDE0E4]">
        <button
          type="button"
          onClick={() => onCategoryChange('Semua')}
          className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            initialCategory === 'Semua'
              ? 'border-[#C4557B] text-[#2E272A] font-semibold'
              : 'border-transparent text-[#594B50] hover:text-[#2E272A]'
          }`}
        >
          Semua
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onCategoryChange(cat.name)}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              initialCategory === cat.name
                ? 'border-[#C4557B] text-[#2E272A] font-semibold'
                : 'border-transparent text-[#594B50] hover:text-[#2E272A]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Expandable Price Filter */}
      {showFilters && (
        <div className="mb-6 p-4 rounded-xl bg-white border border-[#EFE3E6] flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#6E5F65] mr-2">Rentang Harga:</span>
          {PRICE_RANGES.map((range) => (
            <button
              key={range.id}
              type="button"
              onClick={() => setPriceRange(range.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                priceRange === range.id
                  ? 'bg-[#F8DDE5] text-[#8E3254] font-semibold'
                  : 'bg-[#F7F4F4] text-[#555555] hover:bg-[#EFE9EB]'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-xl bg-[#F4E9EC] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 px-4 text-center bg-white rounded-2xl border border-[#EFE3E6]">
          <p className="font-display text-xl text-[#333333] mb-2">Produk tidak ditemukan</p>
          <p className="text-sm text-[#6E5F65] mb-5">
            Belum ada produk yang cocok dengan pencarian atau filter yang dipilih.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
          ))}
        </div>
      )}
    </section>
  );
};
