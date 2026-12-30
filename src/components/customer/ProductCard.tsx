import React from 'react';
import type { Product } from '../../types';
import { formatRupiah } from '../../utils/format';
import { getProductSlug } from '../../utils/productHelpers';
import { ProductVisual } from '../ProductVisual';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const outOfStock = product.stock <= 0;
  const primaryColor = product.colors[0]?.hex || '#F4C6D5';
  const href = `#produk/${getProductSlug(product)}`;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onSelect(product);
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className="group text-left w-full flex flex-col bg-white rounded-xl overflow-hidden border border-[#F0E6E9] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E6C9D3] hover:shadow-[0_12px_30px_-18px_rgba(185,78,116,0.28)] focus-visible:outline-2 focus-visible:outline-[#D96B91] cursor-pointer"
    >
      <div className="relative aspect-[3/4] w-full bg-[#F8F4F0] overflow-hidden">
        <ProductVisual
          imageUrl={product.imageUrl}
          artworkKey={product.artworkKey}
          name={product.name}
          primaryColor={primaryColor}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {outOfStock && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center">
            <span className="text-xs font-semibold tracking-wide text-[#8B2626] bg-white/95 px-3.5 py-1.5 rounded-md border border-[#EFC6C6]">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 gap-1.5">
        <div className="flex items-center gap-1.5 text-xs tracking-wide text-[#594B50] truncate">
          <span className="font-medium">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className={outOfStock ? 'text-[#9B2C2C] font-semibold' : 'tabular-nums'}>
            {outOfStock ? 'Stok habis' : `Stok ${product.stock}`}
          </span>
        </div>

        <h3 className="font-sans text-[14px] sm:text-[15px] font-semibold text-[#2E272A] leading-snug line-clamp-2 group-hover:text-[#A33D61] transition-colors">
          {product.name}
        </h3>

        <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 border-t border-[#F7EFF2]">
          <span className="text-[14px] sm:text-[15px] font-semibold text-[#A33D61] tabular-nums">
            {formatRupiah(product.price)}
          </span>
          <div className="flex items-center gap-1.5 shrink-0" aria-label="Pilihan warna">
            {product.colors.slice(0, 3).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-2.5 h-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </a>
  );
};
