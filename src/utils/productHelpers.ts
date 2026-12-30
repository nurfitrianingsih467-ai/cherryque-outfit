import type { Product } from '../types';

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getProductSlug(product: Pick<Product, 'id' | 'name'>): string {
  const base = slugifyText(product.name);
  return base ? `${base}-${product.id}` : product.id;
}

export function findProductBySlug(products: Product[], slug: string): Product | undefined {
  const clean = decodeURIComponent(slug || '').trim().toLowerCase();
  if (!clean) return undefined;

  return (
    products.find((p) => getProductSlug(p).toLowerCase() === clean) ||
    products.find((p) => p.id.toLowerCase() === clean) ||
    products.find((p) => slugifyText(p.name) === clean)
  );
}

export function resolveVariantImageUrl(
  product: Pick<Product, 'variantImages'>,
  colorName: string
): string | null {
  const map = product.variantImages;
  if (!map || !colorName) return null;

  const exact = map[colorName];
  if (typeof exact === 'string' && exact.trim()) {
    return exact.trim();
  }

  const target = colorName.trim().toLowerCase();
  for (const [key, value] of Object.entries(map)) {
    if (key.trim().toLowerCase() === target && typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

export function getDisplayImageForColor(
  product: Pick<Product, 'imageUrl' | 'variantImages'>,
  colorName: string
): string {
  return resolveVariantImageUrl(product, colorName) || product.imageUrl;
}

/**
 * Menghasilkan distribusi stok per kombinasi warna & ukuran secara deterministik
 * sehingga jumlah seluruh varian selalu sama persis dengan total stok asli produk.
 */
export function getVariantStockBreakdown(
  product: Pick<Product, 'stock' | 'colors' | 'sizes'>
): Record<string, Record<string, number>> {
  const colors = product.colors.length > 0 ? product.colors : [{ name: 'Standar', hex: '#F4C6D5' }];
  const sizes = product.sizes.length > 0 ? product.sizes : ['All Size'];
  const totalSlots = colors.length * sizes.length;
  const totalStock = Math.max(0, Math.floor(product.stock));

  const map: Record<string, Record<string, number>> = {};
  const base = Math.floor(totalStock / totalSlots);
  let remainder = totalStock % totalSlots;

  colors.forEach((c) => {
    map[c.name] = {};
    sizes.forEach((s) => {
      const extra = remainder > 0 ? 1 : 0;
      if (remainder > 0) remainder -= 1;
      map[c.name][s] = base + extra;
    });
  });

  return map;
}

export function getVariantStock(
  product: Pick<Product, 'stock' | 'colors' | 'sizes'>,
  colorName: string,
  size: string
): number {
  const breakdown = getVariantStockBreakdown(product);
  return breakdown[colorName]?.[size] ?? 0;
}

export function getSizeNote(size: string): string {
  const key = size.trim().toLowerCase();
  if (key === 'all size' || key === 'free size' || key === 'os') {
    return 'All Size (setara S–L, potongan fleksibel)';
  }
  if (key === 's') return 'S (lingkar dada ramping)';
  if (key === 'm') return 'M (potongan standar)';
  if (key === 'l') return 'L (potongan nyaman sedikit longgar)';
  if (key === 'xl') return 'XL (potongan ekstra lega)';
  return size;
}

export interface SizeChartRow {
  size: string;
  chest: string;
  length: string;
  sleeve: string;
  fitNote: string;
}

export interface SizeChartData {
  categoryLabel: string;
  headers: [string, string, string, string];
  note: string;
  rows: SizeChartRow[];
}

export function getSizeChartByCategory(category: string): SizeChartData {
  const lower = category.toLowerCase();

  if (lower.includes('rok') || lower.includes('celana') || lower.includes('bottom')) {
    return {
      categoryLabel: category,
      headers: ['Ukuran', 'Lingkar Pinggang', 'Lingkar Pinggul', 'Panjang'],
      note: 'Pengukuran dalam sentimeter (cm). Bagian pinggang dilengkapi karet elastis pada beberapa model untuk kenyamanan harian.',
      rows: [
        { size: 'All Size', chest: '64–86 cm', length: '96–104 cm', sleeve: '92–96 cm', fitNote: 'Setara S–L' },
        { size: 'S', chest: '64–68 cm', length: '90–94 cm', sleeve: '88 cm', fitNote: 'BB ±42–50 kg' },
        { size: 'M', chest: '68–74 cm', length: '94–98 cm', sleeve: '92 cm', fitNote: 'BB ±50–58 kg' },
        { size: 'L', chest: '74–82 cm', length: '98–104 cm', sleeve: '95 cm', fitNote: 'BB ±58–66 kg' },
        { size: 'XL', chest: '82–90 cm', length: '104–110 cm', sleeve: '98 cm', fitNote: 'BB ±66–74 kg' },
      ],
    };
  }

  if (lower.includes('dress')) {
    return {
      categoryLabel: category,
      headers: ['Ukuran', 'Lingkar Dada', 'Panjang Baju', 'Panjang Lengan'],
      note: 'Pengukuran dalam sentimeter (cm) dengan toleransi ±1–2 cm karena proses jahit.',
      rows: [
        { size: 'All Size', chest: '92–104 cm', length: '115–120 cm', sleeve: '52–55 cm', fitNote: 'Setara S–L' },
        { size: 'S', chest: '88–92 cm', length: '112 cm', sleeve: '50 cm', fitNote: 'BB ±42–50 kg' },
        { size: 'M', chest: '94–98 cm', length: '116 cm', sleeve: '53 cm', fitNote: 'BB ±50–58 kg' },
        { size: 'L', chest: '100–106 cm', length: '119 cm', sleeve: '55 cm', fitNote: 'BB ±58–66 kg' },
        { size: 'XL', chest: '108–114 cm', length: '122 cm', sleeve: '56 cm', fitNote: 'BB ±66–74 kg' },
      ],
    };
  }

  return {
    categoryLabel: category,
    headers: ['Ukuran', 'Lingkar Dada', 'Panjang Baju', 'Panjang Lengan'],
    note: 'Pengukuran dalam sentimeter (cm) saat pakaian diletakkan datar. Toleransi ±1–2 cm.',
    rows: [
      { size: 'All Size', chest: '96–108 cm', length: '58–62 cm', sleeve: '54–56 cm', fitNote: 'Setara S–L' },
      { size: 'S', chest: '90–94 cm', length: '56 cm', sleeve: '52 cm', fitNote: 'BB ±42–50 kg' },
      { size: 'M', chest: '96–100 cm', length: '59 cm', sleeve: '54 cm', fitNote: 'BB ±50–58 kg' },
      { size: 'L', chest: '102–108 cm', length: '62 cm', sleeve: '56 cm', fitNote: 'BB ±58–66 kg' },
      { size: 'XL', chest: '110–116 cm', length: '65 cm', sleeve: '58 cm', fitNote: 'BB ±66–74 kg' },
    ],
  };
}

export interface MaterialCareInfo {
  material: string;
  texture: string;
  thickness: string;
  careSteps: string[];
}

export function getMaterialAndCareByCategory(category: string): MaterialCareInfo {
  const lower = category.toLowerCase();

  if (lower.includes('cardigan') || lower.includes('sweater') || lower.includes('rajut') || lower.includes('knit')) {
    return {
      material: 'Rajut katun-akrilik premium bertekstur halus',
      texture: 'Lembut di kulit, tidak gatal, lentur mengikuti bentuk tubuh',
      thickness: 'Sedang, hangat namun tetap sejuk di ruangan ber-AC',
      careSteps: [
        'Cuci tangan dengan air dingin dan deterjen lembut; hindari memeras terlalu kuat.',
        'Jemur secara mendatar (flat dry) agar bentuk rajutan tetap rapi dan tidak melar.',
        'Simpan dengan cara dilipat, bukan digantung dengan hanger tipis.',
        'Setrika suhu rendah menggunakan lapisan kain tipis atau gunakan steamer.',
      ],
    };
  }

  if (lower.includes('kemeja') || lower.includes('shirt') || lower.includes('blouse')) {
    return {
      material: 'Katun poplin / oxford pilihan yang ringan dan menyerap keringat',
      texture: 'Halus, jatuh rapi, dan nyaman dipakai sepanjang hari',
      thickness: 'Sedang, tidak menerawang untuk pemakaian kasual maupun semi-formal',
      careSteps: [
        'Pisahkan warna terang dan gelap saat pencucian pertama.',
        'Gunakan air dingin atau suhu normal dengan putaran lembut.',
        'Jemur di tempat teduh agar ketajaman warna tetap terjaga.',
        'Setrika suhu sedang dari sisi dalam untuk menjaga detail kerah dan kancing.',
      ],
    };
  }

  if (lower.includes('dress') || lower.includes('rok')) {
    return {
      material: 'Katun rayon / crinkle premium dengan drape feminin',
      texture: 'Ringan, flowy, lembut, dan tidak kaku saat bergerak',
      thickness: 'Sedang dengan lapisan furing halus pada model warna terang',
      careSteps: [
        'Cuci lembut dengan tangan atau kantong laundry pada mesin cuci.',
        'Jangan gunakan pemutih agar serat dan warna lembut tetap awet.',
        'Angin-anginkan di tempat teduh, hindari sinar matahari terik langsung.',
        'Gunakan steamer atau setrika suhu rendah agar siluet tetap mengembang rapi.',
      ],
    };
  }

  if (lower.includes('celana')) {
    return {
      material: 'Twill katun lembut / linen blend berstruktur rapi',
      texture: 'Halus, breathable, dan nyaman dipakai duduk maupun berjalan',
      thickness: 'Sedang hingga kokoh, tidak mudah kusut dan tidak menerawang',
      careSteps: [
        'Cuci terbalik dengan air dingin untuk menjaga warna serat.',
        'Gunakan deterjen cair lembut tanpa pemutih.',
        'Keringkan dengan cara digantung di area berangin.',
        'Setrika suhu sedang mengikuti lipatan garis celana.',
      ],
    };
  }

  return {
    material: 'Katun blend pilihan berkualitas butik',
    texture: 'Halus, adem di kulit, dan mudah dipadukan untuk OOTD harian',
    thickness: 'Sedang, nyaman untuk aktivitas di dalam maupun luar ruangan',
    careSteps: [
      'Cuci lembut dengan air dingin bersama warna senada.',
      'Hindari pemutih dan pengering mesin bersuhu tinggi.',
      'Jemur di tempat teduh agar serat kain tetap awet.',
      'Setrika suhu rendah hingga sedang sesuai kebutuhan.',
    ],
  };
}

export interface ProductReview {
  id: string;
  reviewerName: string;
  city: string;
  rating: number;
  dateLabel: string;
  variantLabel: string;
  comment: string;
  verified: boolean;
}

const REVIEW_POOL = [
  {
    name: 'Nadia P.',
    city: 'Bandung',
    dateLabel: '2 minggu lalu',
    rating: 5,
    comment: 'Bahannya lembut banget dan jatuh pas di badan. Jahitan rapi, warnanya juga sesuai foto katalog!',
  },
  {
    name: 'Rani K.',
    city: 'Jakarta Selatan',
    dateLabel: '3 minggu lalu',
    rating: 5,
    comment: 'Dipakai ngantor atau hangout sama-sama cocok. Nyaman seharian nggak bikin gerah sama sekali.',
  },
  {
    name: 'Salsa M.',
    city: 'Surabaya',
    dateLabel: '1 bulan lalu',
    rating: 5,
    comment: 'Pengemasan rapi dan pengiriman cepat. Ukuran sesuai panduan di halaman produk.',
  },
  {
    name: 'Dita W.',
    city: 'Yogyakarta',
    dateLabel: '1 bulan lalu',
    rating: 4,
    comment: 'Modelnya manis dan feminin banget. Buat tinggi 160 cm panjangnya pas, tinggal dipadukan rok atau celana.',
  },
  {
    name: 'Alya R.',
    city: 'Semarang',
    dateLabel: '2 bulan lalu',
    rating: 5,
    comment: 'Sudah repeat order ketiga kalinya di Cherryque Outfit. Kualitasnya konsisten rapi dan warnanya cantik.',
  },
  {
    name: 'Fika N.',
    city: 'Bekasi',
    dateLabel: '2 bulan lalu',
    rating: 5,
    comment: 'Detail kancing dan potongannya kelihatan premium. Pas dipakai buat foto OOTD cakep banget.',
  },
];

function simpleHash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getProductReviews(
  product: Pick<Product, 'id' | 'colors' | 'sizes'>
): { average: number; totalCount: number; reviews: ProductReview[] } {
  const seed = simpleHash(product.id);
  const count = 3;
  const reviews: ProductReview[] = [];

  for (let i = 0; i < count; i += 1) {
    const template = REVIEW_POOL[(seed + i * 2) % REVIEW_POOL.length];
    const color = product.colors[i % Math.max(1, product.colors.length)]?.name || 'Standar';
    const size = product.sizes[i % Math.max(1, product.sizes.length)] || 'All Size';
    reviews.push({
      id: `${product.id}-rev-${i}`,
      reviewerName: template.name,
      city: template.city,
      rating: template.rating,
      dateLabel: template.dateLabel,
      variantLabel: `${color} · ${size}`,
      comment: template.comment,
      verified: true,
    });
  }

  const totalCount = 14 + (seed % 28);
  const average = Number((4.7 + ((seed % 3) * 0.1)).toFixed(1));
  return { average, totalCount, reviews };
}
