import type { Category, Order, OrderItem, OrderStatus, PaymentMethod, Product, ShippingMethod, UserRole } from '../src/types.ts';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
  passwordHash: string;
  passwordSalt: string;
  isSample?: boolean;
  createdAt: string;
}

export interface StoredSession {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface DatabaseSchema {
  users: StoredUser[];
  sessions: StoredSession[];
  categories: Category[];
  products: Product[];
  orders: Omit<Order, 'items'>[];
  orderItems: OrderItem[];
}

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-blouse', name: 'Blouse', slug: 'blouse', description: 'Blouse feminin dengan potongan ringan untuk kuliah, kerja, dan hangout.' },
  { id: 'cat-kemeja', name: 'Kemeja', slug: 'kemeja', description: 'Kemeja katun dan oversized yang rapi sekaligus santai.' },
  { id: 'cat-cardigan', name: 'Cardigan', slug: 'cardigan', description: 'Cardigan rajut lembut untuk tampilan layering hangat dan manis.' },
  { id: 'cat-atasan', name: 'Atasan', slug: 'atasan', description: 'Atasan harian minimalis yang mudah dipadukan dengan bawahan favorit.' },
  { id: 'cat-tunik', name: 'Tunik', slug: 'tunik', description: 'Tunik sopan berpotongan modern dan nyaman dipakai seharian.' },
  { id: 'cat-dress', name: 'Dress', slug: 'dress', description: 'Midi dress anggun untuk acara santai maupun semi-formal.' },
  { id: 'cat-rok', name: 'Rok', slug: 'rok', description: 'Rok plisket dan A-line dengan siluet jatuh yang menawan.' },
  { id: 'cat-celana', name: 'Celana', slug: 'celana', description: 'Celana high waist dan kulot ala Korea yang nyaman bergerak.' },
  { id: 'cat-outer', name: 'Outer', slug: 'outer', description: 'Outer dan blazer terstruktur untuk sentuhan profesional.' },
];

export const HERO_IMAGE_URL = '/src/assets/images/hero_cherryque_editorial_1798538888587.jpg';

const BASE_TIME = new Date('2026-11-15T09:00:00.000Z').getTime();
const dayMs = 24 * 60 * 60 * 1000;

function ts(daysAgo: number): string {
  return new Date(BASE_TIME - daysAgo * dayMs).toISOString();
}

export function createInitialProducts(): Product[] {
  return [
    // 1. BLOUSE (5 produk)
    {
      id: 'cq-01',
      name: 'Basic Korean Blouse',
      category: 'Blouse',
      price: 59000,
      description: 'Blouse polos bergaya Korea dengan kerah bulat rapi dan potongan jatuh yang ringan. Menggunakan bahan katun poplin halus yang sejuk di kulit, sangat cocok untuk kuliah maupun aktivitas harian di kantor.',
      imageUrl: '/src/assets/images/prod_basic_korean_blouse_1798539725279.jpg',
      variantImages: {
        'Merah Muda Lembut': '/src/assets/images/cq01_soft_pink_1798643551235.jpg',
        'Sage Lembut': '/src/assets/images/cq01_sage_1798643553073.jpg',
      },
      artworkKey: 'basic_korean_blouse',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Putih Tulang', hex: '#F6F1E9' },
        { name: 'Merah Muda Lembut', hex: '#F2C9D6' },
        { name: 'Sage Lembut', hex: '#B9C7B7' },
      ],
      stock: 28,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: true,
      createdAt: ts(3),
      updatedAt: ts(3),
    },
    {
      id: 'cq-02',
      name: 'Puff Sleeve Blouse',
      category: 'Blouse',
      price: 75000,
      description: 'Blouse lengan balon lembut yang memberi siluet bahu manis dan feminin. Dilengkapi manset karet nyaman serta bahan linen blend yang tidak mudah kusut untuk menemani hangout akhir pekan.',
      imageUrl: '/src/assets/images/prod_puff_blouse_1798539570799.jpg',
      variantImages: {
        'Krem Lembut': '/src/assets/images/cq02_cream_1798643552626.jpg',
        'Biru Langit': '/src/assets/images/cq02_sky_blue_1798643554450.jpg',
      },
      artworkKey: 'puff_sleeve_blouse',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Dusty Rose', hex: '#D99BAE' },
        { name: 'Krem Lembut', hex: '#F3E8DC' },
        { name: 'Biru Langit', hex: '#BFD2E0' },
      ],
      stock: 22,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: false,
      createdAt: ts(5),
      updatedAt: ts(5),
    },
    {
      id: 'cq-03',
      name: 'Ribbon Detail Blouse',
      category: 'Blouse',
      price: 79000,
      description: 'Blouse sifon lembut dengan aksen pita manis di bagian leher dan kancing mutiara halus. Potongannya ringan, tidak menerawang karena sudah dilengkapi furing tipis, dan membuat tampilan langsung terlihat rapi serta anggun.',
      imageUrl: '/src/assets/images/prod_ribbon_blouse_1798538888821.jpg',
      variantImages: {
        'Baby Pink': '/src/assets/images/ribbon_blouse_pink_1798643297775.jpg',
        'Abu Muda': '/src/assets/images/ribbon_blouse_grey_1798643298188.jpg',
      },
      artworkKey: 'ribbon_detail_blouse',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Krem Gading', hex: '#F5EDE1' },
        { name: 'Baby Pink', hex: '#F4C6D5' },
        { name: 'Abu Muda', hex: '#CFC9CB' },
      ],
      stock: 19,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: true,
      createdAt: ts(1),
      updatedAt: ts(1),
    },
    {
      id: 'cq-04',
      name: 'Peplum Casual Blouse',
      category: 'Blouse',
      price: 69000,
      description: 'Blouse peplum dengan jahitan pinggang yang membentuk proporsi tubuh secara natural. Berbahan crepe lembut yang jatuh indah dan mudah dipadukan dengan celana straight ataupun rok midi.',
      imageUrl: '/src/assets/images/prod_peplum_blouse_1798539725979.jpg',
      variantImages: {
        'Putih Bersih': '/src/assets/images/cq04_white_1798643553280.jpg',
        'Moka Muda': '/src/assets/images/cq04_mocha_1798643554866.jpg',
      },
      artworkKey: 'peplum_casual_blouse',
      sizes: ['S', 'M', 'L'],
      colors: [
        { name: 'Mauve Lembut', hex: '#CFA4B3' },
        { name: 'Putih Bersih', hex: '#F4F4F2' },
        { name: 'Moka Muda', hex: '#C7AE9B' },
      ],
      stock: 16,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: true,
      createdAt: ts(12),
      updatedAt: ts(12),
    },
    {
      id: 'cq-05',
      name: 'Ruffle Sleeve Blouse',
      category: 'Blouse',
      price: 65000,
      description: 'Atasan blouse feminin dengan detail lengan ruffle bertingkat yang memberi kesan segar saat bergerak. Bahan rayon twill adem sehingga nyaman digunakan di cuaca tropis sepanjang hari.',
      imageUrl: '/src/assets/images/prod_ruffle_blouse_1798539726826.jpg',
      variantImages: {
        'Krem Susu': '/src/assets/images/cq05_cream_milk_1798643570919.jpg',
        'Cokelat Susu': '/src/assets/images/cq05_milk_brown_1798643571188.jpg',
      },
      artworkKey: 'ruffle_sleeve_blouse',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Blush Pink', hex: '#F3CBD7' },
        { name: 'Krem Susu', hex: '#F7EFE5' },
        { name: 'Cokelat Susu', hex: '#C8B19D' },
      ],
      stock: 24,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: false,
      createdAt: ts(4),
      updatedAt: ts(4),
    },

    // 2. KEMEJA (4 produk)
    {
      id: 'cq-06',
      name: 'Stripe Oversized Shirt',
      category: 'Kemeja',
      price: 85000,
      description: 'Kemeja oversized bermotif garis vertikal kontras yang ikonik. Berbahan katun oxford lembut yang breathable, dilengkapi saku dada fungsional dan potongan santai untuk gaya OOTD effortless.',
      imageUrl: '/src/assets/images/prod_stripe_shirt_1798538889540.jpg',
      variantImages: {
        'Garis Biru Putih': '/src/assets/images/cq06_stripe_blue_1798643572992.jpg',
        'Garis Sage Putih': '/src/assets/images/cq06_stripe_sage_1798643573579.jpg',
      },
      artworkKey: 'stripe_oversized_shirt',
      sizes: ['All Size', 'M', 'L', 'XL'],
      colors: [
        { name: 'Garis Pink Putih', hex: '#DFB6C3' },
        { name: 'Garis Biru Putih', hex: '#B9CEDE' },
        { name: 'Garis Sage Putih', hex: '#C0D0C0' },
      ],
      stock: 25,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: true,
      createdAt: ts(2),
      updatedAt: ts(2),
    },
    {
      id: 'cq-07',
      name: 'Classic Office Shirt',
      category: 'Kemeja',
      price: 79000,
      description: 'Kemeja kerja wanita berpotongan klasik dengan kerah tegak rapi dan jahitan presisi. Menggunakan katun stretch anti-kusut yang memberi kebebasan bergerak sekaligus tampilan profesional.',
      imageUrl: '/src/assets/images/prod_classic_office_shirt_1798539725929.jpg',
      variantImages: {
        'Hitam Elegan': '/src/assets/images/cq07_black_1798643574499.jpg',
        'Rose Taupe': '/src/assets/images/cq07_rose_taupe_1798643574273.jpg',
      },
      artworkKey: 'classic_office_shirt',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Putih Klasik', hex: '#F3F2F0' },
        { name: 'Hitam Elegan', hex: '#3B393A' },
        { name: 'Rose Taupe', hex: '#BA989E' },
      ],
      stock: 20,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: true,
      createdAt: ts(14),
      updatedAt: ts(14),
    },
    {
      id: 'cq-08',
      name: 'Basic Cotton Shirt',
      category: 'Kemeja',
      price: 69000,
      description: 'Kemeja katun harian yang wajib dimiliki di lemari pakaian. Tekstur lembut, ringan, dan menyerap keringat dengan baik, mudah dijadikan atasan utama ataupun outer terbuka.',
      imageUrl: '/src/assets/images/prod_basic_cotton_shirt_1798539729437.jpg',
      variantImages: {
        'Merah Muda Muda': '/src/assets/images/cq08_light_pink_1798643589759.jpg',
        'Abu Netral': '/src/assets/images/cq08_neutral_grey_1798643590054.jpg',
      },
      artworkKey: 'basic_cotton_shirt',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Krem Hangat', hex: '#EDE2D3' },
        { name: 'Merah Muda Muda', hex: '#F1CDD7' },
        { name: 'Abu Netral', hex: '#CBC8C6' },
      ],
      stock: 30,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: false,
      createdAt: ts(18),
      updatedAt: ts(18),
    },
    {
      id: 'cq-09',
      name: 'Korean Casual Shirt',
      category: 'Kemeja',
      price: 75000,
      description: 'Kemeja kasual ala Korea dengan bahu jatuh (drop shoulder) dan kancing bernuansa mutiara lembut. Ideal dipadukan bersama kulot atau rok plisket untuk tampilan kuliah yang stylish.',
      imageUrl: '/src/assets/images/prod_korean_casual_shirt_1798539727226.jpg',
      variantImages: {
        'Putih Tulang': '/src/assets/images/cq09_ivory_1798643590036.jpg',
        'Pink Pastel': '/src/assets/images/cq09_pastel_pink_1798643589993.jpg',
      },
      artworkKey: 'korean_casual_shirt',
      sizes: ['All Size', 'M', 'L'],
      colors: [
        { name: 'Latte Lembut', hex: '#D8C3AE' },
        { name: 'Putih Tulang', hex: '#F5EFE7' },
        { name: 'Pink Pastel', hex: '#F4C9D6' },
      ],
      stock: 17,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: true,
      createdAt: ts(6),
      updatedAt: ts(6),
    },

    // 3. CARDIGAN (3 produk)
    {
      id: 'cq-10',
      name: 'Soft Knit Cardigan',
      category: 'Cardigan',
      price: 109000,
      description: 'Cardigan rajut halus dengan kancing mutiara elegan dan ujung rib rapi. Benang rajut premium terasa lembut di kulit, hangat tanpa membuat gerah di ruangan ber-AC.',
      imageUrl: '/src/assets/images/prod_soft_cardigan_1798538890519.jpg',
      variantImages: {
        'Krem Lembut': '/src/assets/images/cq10_cream_1798643591151.jpg',
        'Cokelat Taupe': '/src/assets/images/cq10_taupe_brown_1798643590314.jpg',
      },
      artworkKey: 'soft_knit_cardigan',
      sizes: ['All Size', 'M', 'L'],
      colors: [
        { name: 'Baby Pink', hex: '#F4C6D5' },
        { name: 'Krem Lembut', hex: '#F2E8DC' },
        { name: 'Cokelat Taupe', hex: '#BAA69A' },
      ],
      stock: 21,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: true,
      createdAt: ts(1),
      updatedAt: ts(1),
    },
    {
      id: 'cq-11',
      name: 'Cropped Button Cardigan',
      category: 'Cardigan',
      price: 89000,
      description: 'Cardigan rajut potongan cropped dengan leher V manis dan deretan kancing kontras. Cocok dipadukan bersama celana high waist untuk menampilkan siluet kaki yang lebih jenjang.',
      imageUrl: '/src/assets/images/prod_cropped_cardigan_1798539946498.jpg',
      variantImages: {
        Ivory: '/src/assets/images/cq11_ivory_1798643749840.jpg',
        'Charcoal Lembut': '/src/assets/images/cq11_charcoal_1798643748687.jpg',
      },
      artworkKey: 'cropped_button_cardigan',
      sizes: ['S', 'M', 'L'],
      colors: [
        { name: 'Dusty Pink', hex: '#DCA0B3' },
        { name: 'Ivory', hex: '#F4EEE4' },
        { name: 'Charcoal Lembut', hex: '#5A5557' },
      ],
      stock: 15,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: false,
      createdAt: ts(8),
      updatedAt: ts(8),
    },
    {
      id: 'cq-12',
      name: 'Daily Knit Cardigan',
      category: 'Cardigan',
      price: 99000,
      description: 'Cardigan rajut panjang sedang dengan dua saku tempel praktis di depan. Sangat cocok dipakai sebagai outer harian untuk suasana kampus atau bersantai di kafe favorit.',
      imageUrl: '/src/assets/images/prod_daily_cardigan_1798539946732.jpg',
      variantImages: {
        'Rose Clay': '/src/assets/images/cq12_rose_clay_1798643749609.jpg',
        'Sage Abu': '/src/assets/images/cq12_sage_grey_1798643748665.jpg',
      },
      artworkKey: 'daily_knit_cardigan',
      sizes: ['All Size', 'L', 'XL'],
      colors: [
        { name: 'Oatmeal', hex: '#DED2C4' },
        { name: 'Rose Clay', hex: '#CFA1AB' },
        { name: 'Sage Abu', hex: '#B7BEB6' },
      ],
      stock: 18,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: true,
      createdAt: ts(16),
      updatedAt: ts(16),
    },

    // 4. ATASAN (3 produk)
    {
      id: 'cq-13',
      name: 'Minimalist Knit Top',
      category: 'Atasan',
      price: 55000,
      description: 'Atasan rajut rib halus dengan garis minimalis yang elastis dan nyaman mengikuti bentuk tubuh. Mudah dipakai sendiri maupun sebagai lapisan dalam di bawah blazer atau cardigan.',
      imageUrl: '/src/assets/images/prod_minimalist_knit_top_1798539571384.jpg',
      variantImages: {
        'Soft Pink': '/src/assets/images/cq13_soft_pink_1798643751410.jpg',
        'Hitam Matte': '/src/assets/images/cq13_matte_black_1798643750011.jpg',
      },
      artworkKey: 'minimalist_knit_top',
      sizes: ['S', 'M', 'L'],
      colors: [
        { name: 'Krem Vanilla', hex: '#F3E9DC' },
        { name: 'Soft Pink', hex: '#F2C9D6' },
        { name: 'Hitam Matte', hex: '#3D3B3C' },
      ],
      stock: 27,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: true,
      createdAt: ts(4),
      updatedAt: ts(4),
    },
    {
      id: 'cq-14',
      name: 'Basic Daily Top',
      category: 'Atasan',
      price: 39000,
      description: 'Atasan katun combed premium dengan potongan leher perahu halus dan jahitan tepi yang rapi. Pilihan andalan untuk gaya harian yang sederhana, bersih, dan selalu rapi.',
      imageUrl: '/src/assets/images/prod_basic_daily_top_1798539946313.jpg',
      variantImages: {
        'Blush Lembut': '/src/assets/images/cq14_soft_blush_1798643770602.jpg',
        'Abu Muda': '/src/assets/images/cq14_light_grey_1798643769415.jpg',
      },
      artworkKey: 'basic_daily_top',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Putih Susu', hex: '#F7F4F0' },
        { name: 'Blush Lembut', hex: '#F3D0DB' },
        { name: 'Abu Muda', hex: '#CAC7C8' },
      ],
      stock: 34,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: false,
      createdAt: ts(22),
      updatedAt: ts(22),
    },
    {
      id: 'cq-15',
      name: 'Square Neck Top',
      category: 'Atasan',
      price: 59000,
      description: 'Atasan dengan kerah kotak (square neck) elegan yang mempertegas tampilan leher secara proporsional. Menggunakan bahan knit katun padat sehingga rapi dan nyaman dipakai sepanjang hari.',
      imageUrl: '/src/assets/images/prod_square_neck_top_1798539949408.jpg',
      variantImages: {
        'Krem Hangat': '/src/assets/images/cq15_warm_cream_1798643772242.jpg',
        'Hitam Klasik': '/src/assets/images/cq15_classic_black_1798643772123.jpg',
      },
      artworkKey: 'square_neck_top',
      sizes: ['S', 'M', 'L'],
      colors: [
        { name: 'Berry Lembut', hex: '#C77A95' },
        { name: 'Krem Hangat', hex: '#EFE3D5' },
        { name: 'Hitam Klasik', hex: '#3A3738' },
      ],
      stock: 20,
      isAvailable: true,
      featured: true,
      isNew: false,
      recommended: true,
      createdAt: ts(10),
      updatedAt: ts(10),
    },

    // 5. TUNIK (3 produk)
    {
      id: 'cq-16',
      name: 'Casual Daily Tunic',
      category: 'Tunik',
      price: 85000,
      description: 'Tunik santai berbahan katun rayon jatuh dengan belahan samping halus yang memudahkan langkah. Dirancang rapi dan sopan untuk kuliah, kerja santai, ataupun acara keluarga.',
      imageUrl: '/src/assets/images/prod_casual_tunic_1798539572073.jpg',
      variantImages: {
        'Krem Pasir': '/src/assets/images/cq16_sand_cream_1798643772275.jpg',
        'Sage Lembut': '/src/assets/images/cq16_soft_sage_1798643772425.jpg',
      },
      artworkKey: 'casual_daily_tunic',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Soft Mauve', hex: '#D0AEB8' },
        { name: 'Krem Pasir', hex: '#E8DCCA' },
        { name: 'Sage Lembut', hex: '#BAC5B6' },
      ],
      stock: 18,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: true,
      createdAt: ts(15),
      updatedAt: ts(15),
    },
    {
      id: 'cq-17',
      name: 'Long Basic Tunic',
      category: 'Tunik',
      price: 95000,
      description: 'Tunik panjang minimalis dengan kancing tersembunyi (hidden placket) dan lipit belakang elegan. Memberikan siluet jenjang, bersih, dan sangat nyaman dipakai dengan celana kulot.',
      imageUrl: '/src/assets/images/prod_long_basic_tunic_1798539949479.jpg',
      variantImages: {
        'Cokelat Susu': '/src/assets/images/cq17_milk_brown_1798643773244.jpg',
        'Dusty Rose': '/src/assets/images/cq17_dusty_rose_1798643773370.jpg',
      },
      artworkKey: 'long_basic_tunic',
      sizes: ['M', 'L', 'XL'],
      colors: [
        { name: 'Putih Tulang', hex: '#F3ECE2' },
        { name: 'Cokelat Susu', hex: '#C6AF9B' },
        { name: 'Dusty Rose', hex: '#D199AA' },
      ],
      stock: 14,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: false,
      createdAt: ts(7),
      updatedAt: ts(7),
    },
    {
      id: 'cq-18',
      name: 'Korean Style Tunic',
      category: 'Tunik',
      price: 99000,
      description: 'Tunik bergaya Korea dengan detail tali serut tipis di bagian pinggang serta kerah lebar manis. Kain katun crinkle ringan menghadirkan tekstur alami yang tidak perlu sering disetrika.',
      imageUrl: '/src/assets/images/prod_korean_style_tunic_1798539948387.jpg',
      variantImages: {
        'Krem Gading': '/src/assets/images/cq18_ivory_cream_1798643788194.jpg',
        'Biru Abu': '/src/assets/images/cq18_blue_grey_1798643789400.jpg',
      },
      artworkKey: 'korean_style_tunic',
      sizes: ['All Size', 'L', 'XL'],
      colors: [
        { name: 'Blush Pink', hex: '#EFC9D5' },
        { name: 'Krem Gading', hex: '#F3EADF' },
        { name: 'Biru Abu', hex: '#B4C1CC' },
      ],
      stock: 12,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: true,
      createdAt: ts(6),
      updatedAt: ts(6),
    },

    // 6. DRESS (4 produk)
    {
      id: 'cq-19',
      name: 'Minimalist Midi Dress',
      category: 'Dress',
      price: 115000,
      description: 'Midi dress berpotongan A-line bersih dengan garis jahitan princess yang rapi. Bahan katun linen premium terasa dingin, tidak menerawang, dan pas untuk acara siang maupun makan malam santai.',
      imageUrl: '/src/assets/images/prod_minimalist_midi_dress_1798540075622.jpg',
      variantImages: {
        'Dusty Mauve': '/src/assets/images/cq19_dusty_mauve_1798643789597.jpg',
        'Hitam Anggun': '/src/assets/images/cq19_elegant_black_1798643789084.jpg',
      },
      artworkKey: 'minimalist_midi_dress',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Krem Alabaster', hex: '#F1E8DC' },
        { name: 'Dusty Mauve', hex: '#C998A8' },
        { name: 'Hitam Anggun', hex: '#3E3A3C' },
      ],
      stock: 15,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: true,
      createdAt: ts(11),
      updatedAt: ts(11),
    },
    {
      id: 'cq-20',
      name: 'Feminine Casual Dress',
      category: 'Dress',
      price: 119000,
      description: 'Dress midi beraksen pinggang empire dan lengan pendek mengembang lembut. Menghadirkan kesan manis, ringan, dan segar untuk liburan, arisan, atau hangout bersama sahabat.',
      imageUrl: '/src/assets/images/prod_feminine_casual_dress_1798540076758.jpg',
      variantImages: {
        'Putih Krem': '/src/assets/images/cq20_cream_white_1798643789579.jpg',
        'Lavender Muda': '/src/assets/images/cq20_lavender_1798643789533.jpg',
      },
      artworkKey: 'feminine_casual_dress',
      sizes: ['S', 'M', 'L'],
      colors: [
        { name: 'Baby Pink', hex: '#F3C7D5' },
        { name: 'Putih Krem', hex: '#F5EFE6' },
        { name: 'Lavender Muda', hex: '#CFC5DC' },
      ],
      stock: 11,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: false,
      createdAt: ts(5),
      updatedAt: ts(5),
    },
    {
      id: 'cq-21',
      name: 'Floral Pattern Dress',
      category: 'Dress',
      price: 129000,
      description: 'Dress midi romantis bermotif bunga kecil dengan perpaduan warna lembut yang serasi. Dilengkapi lengan ruffle manis dan ikat pinggang kain yang dapat disesuaikan.',
      imageUrl: '/src/assets/images/prod_floral_dress_1798538890537.jpg',
      variantImages: {
        'Floral Blush': '/src/assets/images/cq21_floral_blush_1798643999570.jpg',
      },
      artworkKey: 'floral_pattern_dress',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Floral Krem Rose', hex: '#F2E7DC' },
        { name: 'Floral Blush', hex: '#F5D6DF' },
      ],
      stock: 16,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: true,
      createdAt: ts(2),
      updatedAt: ts(2),
    },
    {
      id: 'cq-22',
      name: 'Shirt Dress',
      category: 'Dress',
      price: 125000,
      description: 'Dress kemeja berkancing penuh dengan ikat pinggang senada yang bisa dilepas. Perpaduan sempurna antara kerapian kemeja klasik dan keanggunan midi dress untuk aktivitas kerja maupun semi-formal.',
      imageUrl: '/src/assets/images/prod_shirt_dress_1798540076983.jpg',
      variantImages: {
        'Rose Lembut': '/src/assets/images/cq22_soft_rose_1798643998987.jpg',
        'Putih Bersih': '/src/assets/images/cq22_pure_white_1798644000428.jpg',
      },
      artworkKey: 'shirt_dress',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Sand Taupe', hex: '#D4C2B0' },
        { name: 'Rose Lembut', hex: '#DDAAB9' },
        { name: 'Putih Bersih', hex: '#F4F3F0' },
      ],
      stock: 13,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: false,
      createdAt: ts(19),
      updatedAt: ts(19),
    },

    // 7. ROK (3 produk)
    {
      id: 'cq-23',
      name: 'Elegant Pleated Skirt',
      category: 'Rok',
      price: 89000,
      description: 'Rok plisket midi high waist dengan lipatan akordeon simetris yang presisi dan jatuh indah saat berjalan. Bahan silky matte crepe terasa lembut serta dilengkapi ban pinggang rapi.',
      imageUrl: '/src/assets/images/prod_pleated_skirt_1798538892292.jpg',
      variantImages: {
        'Krem Lembut': '/src/assets/images/cq23_soft_cream_1798644001590.jpg',
        'Hitam Klasik': '/src/assets/images/cq23_classic_black_1798643999761.jpg',
      },
      artworkKey: 'elegant_pleated_skirt',
      sizes: ['All Size', 'M', 'L'],
      colors: [
        { name: 'Dusty Mauve', hex: '#C792A4' },
        { name: 'Krem Lembut', hex: '#EFE4D6' },
        { name: 'Hitam Klasik', hex: '#3D3A3B' },
      ],
      stock: 23,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: true,
      createdAt: ts(1),
      updatedAt: ts(1),
    },
    {
      id: 'cq-24',
      name: 'A-Line Casual Skirt',
      category: 'Rok',
      price: 75000,
      description: 'Rok midi siluet A-line berstruktur halus dengan resleting tersembunyi di bagian samping. Memberi ruang gerak lega dan sangat serasi dipadukan dengan knit top ataupun blouse.',
      imageUrl: '/src/assets/images/prod_aline_casual_skirt_1798540076146.jpg',
      variantImages: {
        'Merah Muda Pastel': '/src/assets/images/cq24_pastel_pink_1798644001818.jpg',
        'Moka Gelap': '/src/assets/images/cq24_dark_mocha_1798644001946.jpg',
      },
      artworkKey: 'aline_casual_skirt',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Krem Susu', hex: '#EDE2D3' },
        { name: 'Merah Muda Pastel', hex: '#EFC9D5' },
        { name: 'Moka Gelap', hex: '#9D8170' },
      ],
      stock: 19,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: true,
      createdAt: ts(13),
      updatedAt: ts(13),
    },
    {
      id: 'cq-25',
      name: 'Basic Midi Skirt',
      category: 'Rok',
      price: 69000,
      description: 'Rok midi lurus polos bergaya minimalis dengan belahan belakang halus agar tetap nyaman melangkah. Terbuat dari bahan semi-wool lembut yang tidak mudah kusut untuk pemakaian kerja.',
      imageUrl: '/src/assets/images/prod_basic_midi_skirt_1798540076158.jpg',
      variantImages: {
        'Hitam Matte': '/src/assets/images/cq25_matte_black_1798644016115.jpg',
        'Taupe Krem': '/src/assets/images/cq25_taupe_cream_1798644016319.jpg',
      },
      artworkKey: 'basic_midi_skirt',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Abu Warm', hex: '#B9B1AE' },
        { name: 'Hitam Matte', hex: '#3A3839' },
        { name: 'Taupe Krem', hex: '#CFC0B2' },
      ],
      stock: 17,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: false,
      createdAt: ts(21),
      updatedAt: ts(21),
    },

    // 8. CELANA (3 produk)
    {
      id: 'cq-26',
      name: 'High Waist Wide Leg Pants',
      category: 'Celana',
      price: 95000,
      description: 'Celana panjang wide leg berpinggang tinggi dengan lipit depan (pintuck) rapi yang memberi efek kaki lebih jenjang. Menggunakan bahan semi-wool adem dan lembut untuk gaya kantor maupun kasual.',
      imageUrl: '/src/assets/images/prod_wide_leg_pants_1798539571876.jpg',
      variantImages: {
        'Hitam Elegan': '/src/assets/images/cq26_elegant_black_1798644018065.jpg',
        'Rose Brown': '/src/assets/images/cq26_rose_brown_1798644017686.jpg',
      },
      artworkKey: 'high_waist_wide_leg_pants',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Krem Ivory', hex: '#EFE6DA' },
        { name: 'Hitam Elegan', hex: '#3A383A' },
        { name: 'Rose Brown', hex: '#BA999C' },
      ],
      stock: 26,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: true,
      createdAt: ts(3),
      updatedAt: ts(3),
    },
    {
      id: 'cq-27',
      name: 'Casual Straight Pants',
      category: 'Celana',
      price: 85000,
      description: 'Celana lurus sepanjang mata kaki dengan saku miring praktis dan ban pinggang belakang elastis. Nyaman dipakai seharian dari kelas pagi hingga jadwal hangout malam.',
      imageUrl: '/src/assets/images/prod_casual_straight_pants_1798540076473.jpg',
      variantImages: {
        'Abu Muda': '/src/assets/images/cq27_light_grey_1798644017928.jpg',
        'Hitam Klasik': '/src/assets/images/cq27_classic_black_1798644018980.jpg',
      },
      artworkKey: 'casual_straight_pants',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Khaki Muda', hex: '#D4C4AE' },
        { name: 'Abu Muda', hex: '#C6C3C2' },
        { name: 'Hitam Klasik', hex: '#3C3A3B' },
      ],
      stock: 22,
      isAvailable: true,
      featured: false,
      isNew: false,
      recommended: false,
      createdAt: ts(17),
      updatedAt: ts(17),
    },
    {
      id: 'cq-28',
      name: 'Korean Kulot Pants',
      category: 'Celana',
      price: 79000,
      description: 'Celana kulot lebar ala Korea yang flowy dan ringan mengikuti setiap langkah. Berbahan crepe premium lembut yang jatuh rapi dan tidak menerawang.',
      imageUrl: '/src/assets/images/prod_korean_kulot_pants_1798540255301.jpg',
      variantImages: {
        'Krem Hangat': '/src/assets/images/cq28_warm_cream_1798644035434.jpg',
        'Moka Lembut': '/src/assets/images/cq28_soft_mocha_1798644036153.jpg',
      },
      artworkKey: 'korean_kulot_pants',
      sizes: ['All Size', 'M', 'L', 'XL'],
      colors: [
        { name: 'Dusty Pink', hex: '#E1B7C4' },
        { name: 'Krem Hangat', hex: '#ECE1D2' },
        { name: 'Moka Lembut', hex: '#BFA796' },
      ],
      stock: 29,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: true,
      createdAt: ts(4),
      updatedAt: ts(4),
    },

    // 9. OUTER (2 produk)
    {
      id: 'cq-29',
      name: 'Minimalist Casual Outer',
      category: 'Outer',
      price: 119000,
      description: 'Outer panjang terbuka tanpa kancing dengan potongan jatuh modern dan lipatan kerah halus. Sangat praktis untuk melengkapi kombinasi kemeja, kaos basic, maupun dress midi.',
      imageUrl: '/src/assets/images/prod_casual_outer_1798539572804.jpg',
      variantImages: {
        'Dusty Rose': '/src/assets/images/cq29_dusty_rose_1798644037356.jpg',
        'Abu Warm': '/src/assets/images/cq29_warm_grey_1798644037718.jpg',
      },
      artworkKey: 'minimalist_casual_outer',
      sizes: ['All Size', 'M', 'L'],
      colors: [
        { name: 'Oat Krem', hex: '#E8DDD0' },
        { name: 'Dusty Rose', hex: '#D5A7B5' },
        { name: 'Abu Warm', hex: '#B8B1AE' },
      ],
      stock: 14,
      isAvailable: true,
      featured: false,
      isNew: true,
      recommended: true,
      createdAt: ts(5),
      updatedAt: ts(5),
    },
    {
      id: 'cq-30',
      name: 'Elegant Women\'s Blazer',
      category: 'Outer',
      price: 149000,
      description: 'Blazer wanita berstruktur rapi dengan kerah notched lapel, saku flap klasik, serta kancing double-breasted bernuansa emas lembut. Dilengkapi furing halus agar tetap nyaman dipakai bekerja maupun acara presentasi penting.',
      imageUrl: '/src/assets/images/prod_womens_blazer_1798539574582.jpg',
      variantImages: {
        'Krem Biscuit': '/src/assets/images/cq30_biscuit_cream_1798644037903.jpg',
        'Hitam Klasik': '/src/assets/images/cq30_classic_black_1798644035772.jpg',
      },
      artworkKey: 'elegant_womens_blazer',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Blush Taupe', hex: '#D3AEBA' },
        { name: 'Krem Biscuit', hex: '#DFCEBC' },
        { name: 'Hitam Klasik', hex: '#3B3839' },
      ],
      stock: 10,
      isAvailable: true,
      featured: true,
      isNew: true,
      recommended: true,
      createdAt: ts(2),
      updatedAt: ts(2),
    },
  ];
}

export function createInitialSampleOrders(
  products: Product[],
  sampleCustomerIds: { nadia: string; salsa: string; alya: string }
): { orders: Omit<Order, 'items'>[]; orderItems: OrderItem[] } {
  const byId = new Map(products.map((p) => [p.id, p]));

  interface SampleOrderDraft {
    id: string;
    orderNumber: string;
    userId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: PaymentMethod;
    shippingMethod: ShippingMethod;
    shippingCost: number;
    status: OrderStatus;
    daysAgo: number;
    lines: { productId: string; size: string; colorIdx: number; qty: number }[];
  }

  const drafts: SampleOrderDraft[] = [
    {
      id: 'ord-sample-01',
      orderNumber: 'CQ-20261102-001',
      userId: sampleCustomerIds.nadia,
      customerName: 'Nadia Putri (Contoh)',
      customerEmail: 'nadia.putri@contoh.id',
      customerPhone: '081234567801',
      shippingAddress: 'Jl. Dago Asri No. 18, Bandung',
      paymentMethod: 'GoPay',
      shippingMethod: 'SiCepat',
      shippingCost: 16000,
      status: 'Selesai',
      daysAgo: 26,
      lines: [
        { productId: 'cq-03', size: 'M', colorIdx: 0, qty: 1 },
        { productId: 'cq-23', size: 'All Size', colorIdx: 0, qty: 1 },
      ],
    },
    {
      id: 'ord-sample-02',
      orderNumber: 'CQ-20261108-002',
      userId: sampleCustomerIds.salsa,
      customerName: 'Salsa Rahma (Contoh)',
      customerEmail: 'salsa.rahma@contoh.id',
      customerPhone: '081234567802',
      shippingAddress: 'Jl. Kemang Timur No. 45, Jakarta Selatan',
      paymentMethod: 'Transfer Bank',
      shippingMethod: 'JNE',
      shippingCost: 18000,
      status: 'Selesai',
      daysAgo: 19,
      lines: [
        { productId: 'cq-21', size: 'M', colorIdx: 0, qty: 1 },
        { productId: 'cq-10', size: 'All Size', colorIdx: 0, qty: 1 },
      ],
    },
    {
      id: 'ord-sample-03',
      orderNumber: 'CQ-20261114-003',
      userId: sampleCustomerIds.alya,
      customerName: 'Alya Kartika (Contoh)',
      customerEmail: 'alya.kartika@contoh.id',
      customerPhone: '081234567803',
      shippingAddress: 'Jl. Kaliurang Km 5, Yogyakarta',
      paymentMethod: 'DANA',
      shippingMethod: 'J&T',
      shippingCost: 19000,
      status: 'Dikirim',
      daysAgo: 10,
      lines: [
        { productId: 'cq-06', size: 'L', colorIdx: 0, qty: 2 },
        { productId: 'cq-26', size: 'M', colorIdx: 0, qty: 1 },
      ],
    },
    {
      id: 'ord-sample-04',
      orderNumber: 'CQ-20261120-004',
      userId: sampleCustomerIds.nadia,
      customerName: 'Nadia Putri (Contoh)',
      customerEmail: 'nadia.putri@contoh.id',
      customerPhone: '081234567801',
      shippingAddress: 'Jl. Dago Asri No. 18, Bandung',
      paymentMethod: 'OVO',
      shippingMethod: 'SiCepat',
      shippingCost: 16000,
      status: 'Diproses',
      daysAgo: 4,
      lines: [
        { productId: 'cq-30', size: 'M', colorIdx: 0, qty: 1 },
        { productId: 'cq-13', size: 'M', colorIdx: 0, qty: 1 },
      ],
    },
    {
      id: 'ord-sample-05',
      orderNumber: 'CQ-20261123-005',
      userId: sampleCustomerIds.salsa,
      customerName: 'Salsa Rahma (Contoh)',
      customerEmail: 'salsa.rahma@contoh.id',
      customerPhone: '081234567802',
      shippingAddress: 'Jl. Kemang Timur No. 45, Jakarta Selatan',
      paymentMethod: 'GoPay',
      shippingMethod: 'JNE',
      shippingCost: 18000,
      status: 'Menunggu Pembayaran',
      daysAgo: 1,
      lines: [
        { productId: 'cq-02', size: 'S', colorIdx: 0, qty: 1 },
        { productId: 'cq-28', size: 'All Size', colorIdx: 0, qty: 1 },
      ],
    },
  ];

  const orders: Omit<Order, 'items'>[] = [];
  const orderItems: OrderItem[] = [];

  for (const d of drafts) {
    let subtotal = 0;
    const createdAt = ts(d.daysAgo);
    d.lines.forEach((line, idx) => {
      const p = byId.get(line.productId);
      if (!p) return;
      const color = p.colors[line.colorIdx] || p.colors[0];
      const itemSub = p.price * line.qty;
      subtotal += itemSub;
      orderItems.push({
        id: `${d.id}-item-${idx + 1}`,
        orderId: d.id,
        productId: p.id,
        productName: p.name,
        category: p.category,
        productImage: p.imageUrl,
        artworkKey: p.artworkKey,
        size: line.size,
        color: color.name,
        colorHex: color.hex,
        price: p.price,
        quantity: line.qty,
        subtotal: itemSub,
      });
    });

    orders.push({
      id: d.id,
      orderNumber: d.orderNumber,
      userId: d.userId,
      customerName: d.customerName,
      customerEmail: d.customerEmail,
      customerPhone: d.customerPhone,
      shippingAddress: d.shippingAddress,
      paymentMethod: d.paymentMethod,
      shippingMethod: d.shippingMethod,
      shippingCost: d.shippingCost,
      subtotal,
      total: subtotal + d.shippingCost,
      status: d.status,
      notes: 'Transaksi contoh untuk pengujian laporan dan alur status Admin.',
      isSample: true,
      stockDeducted: false, // Pre-seeded orders keep clean initial product stock numbers
      createdAt,
      updatedAt: createdAt,
    });
  }

  return { orders, orderItems };
}
