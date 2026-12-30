export type PolicySlug =
  | 'kebijakan-retur'
  | 'faq'
  | 'syarat-ketentuan'
  | 'kebijakan-privasi';

export interface PolicySection {
  heading: string;
  body: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PolicyDefinition {
  slug: PolicySlug;
  title: string;
  subtitle: string;
  updatedAt: string;
  sections?: PolicySection[];
  faqs?: FaqItem[];
}

/**
 * Pusat konfigurasi informasi toko Cherryque Outfit.
 * Ganti nilai di bawah ini dengan kontak, alamat, jam operasional, dan akun media sosial asli toko Anda.
 */
export const STORE_CONFIG = {
  brandName: 'Cherryque Outfit',
  tagline: 'Gaya kasual feminin yang lembut, nyaman dipakai, dan mudah dipadukan untuk setiap aktivitas harianmu.',
  email: 'halo@cherryqueoutfit.id',
  whatsappNumber: '6281234567890',
  whatsappDisplay: '+62 812-3456-7890',
  whatsappUrl:
    'https://wa.me/6281234567890?text=Halo%20Cherryque%20Outfit%2C%20saya%20ingin%20bertanya%20seputar%20produk.',
  address: 'Jl. Dago Asri No. 18, Coblong, Kota Bandung, Jawa Barat 40135',
  hours: 'Senin – Sabtu, 09.00 – 17.00 WIB',
  shippingOrigin: 'Bandung',
  socials: [
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@cherryque.outfit',
      url: 'https://instagram.com/cherryque.outfit',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      handle: '@cherryque.outfit',
      url: 'https://tiktok.com/@cherryque.outfit',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: '+62 812-3456-7890',
      url: 'https://wa.me/6281234567890?text=Halo%20Cherryque%20Outfit%2C%20saya%20ingin%20bertanya%20seputar%20produk.',
    },
  ],
  paymentBadges: [
    { id: 'qris', label: 'QRIS' },
    { id: 'va', label: 'Transfer Bank / VA' },
    { id: 'ewallet', label: 'E-Wallet (GoPay, DANA, OVO)' },
    { id: 'cod', label: 'COD (Bayar di Tempat)' },
  ],
  paymentAccounts: {
    /** Opsional: isi dengan '/images/qris-toko.png' jika ingin memakai gambar QRIS merchant asli */
    qrisMerchantImage: '',
    qrisMerchantName: 'CHERRYQUE OUTFIT',
    qrisCity: 'BANDUNG',
    qrisNmid: 'ID1026000891234',
    ewalletNumber: '0812-3456-7890',
    ewalletName: 'Cherryque Outfit',
    bankAccounts: [
      { bank: 'BCA', number: '8801234567890', holder: 'Cherryque Outfit' },
      { bank: 'Mandiri', number: '1310012345678', holder: 'Cherryque Outfit' },
      { bank: 'BNI', number: '0987654321012', holder: 'Cherryque Outfit' },
    ],
  },
} as const;

export const POLICY_LIST: PolicyDefinition[] = [
  {
    slug: 'kebijakan-retur',
    title: 'Kebijakan Retur & Refund',
    subtitle: 'Panduan penukaran ukuran, cacat produksi, dan pengembalian dana dengan mudah.',
    updatedAt: 'Diperbarui Desember 2026',
    sections: [
      {
        heading: '1. Syarat Pengajuan Retur',
        body: [
          'Pengajuan retur atau penukaran dapat dilakukan maksimal 3 × 24 jam sejak paket diterima menurut status resi ekspedisi.',
          'Produk wajib dalam kondisi belum dicuci, belum dipakai, tidak berbau parfum, serta masih memiliki tag harga dan kemasan lengkap.',
          'Mohon sertakan video unboxing utuh tanpa jeda sejak paket tersegel untuk mempercepat proses verifikasi.',
        ],
      },
      {
        heading: '2. Kondisi yang Dapat Diretur',
        body: [
          'Produk yang diterima mengalami cacat produksi (jahitan lepas besar, noda membandel, atau kancing rusak).',
          'Kesalahan pengiriman model, warna, atau ukuran oleh tim Cherryque Outfit.',
          'Penukaran ukuran selama stok pengganti masih tersedia (ongkos kirim pulang-pergi ditanggung pembeli untuk tukar ukuran atas permintaan pribadi).',
        ],
      },
      {
        heading: '3. Proses Pengembalian Dana (Refund)',
        body: [
          'Pengembalian dana diproses apabila barang pengganti habis atau pesanan tidak dapat dipenuhi.',
          'Dana dikembalikan ke rekening bank atau e-wallet pelanggan dalam 2–5 hari kerja setelah barang retur diterima dan lolos pemeriksaan.',
        ],
      },
      {
        heading: '4. Cara Mengajukan',
        body: [
          `Hubungi layanan pelanggan melalui WhatsApp di ${STORE_CONFIG.whatsappDisplay} atau email ${STORE_CONFIG.email} dengan menyertakan nomor pesanan, foto/video produk, dan alasan pengajuan.`,
        ],
      },
    ],
  },
  {
    slug: 'faq',
    title: 'Pertanyaan yang Sering Diajukan (FAQ)',
    subtitle: 'Jawaban cepat seputar pemesanan, pengiriman, ukuran, dan metode pembayaran.',
    updatedAt: 'Diperbarui Desember 2026',
    faqs: [
      {
        question: 'Apakah saya harus membuat akun untuk berbelanja?',
        answer:
          'Tidak wajib. Kamu bisa langsung menyelesaikan belanja menggunakan fitur Checkout Tamu (Guest Checkout). Namun, membuat akun membantu menyimpan alamat dan memantau riwayat pesanan dengan lebih mudah.',
      },
      {
        question: 'Apa arti ukuran "All Size" di Cherryque Outfit?',
        answer:
          'Ukuran All Size kami dirancang dengan potongan fleksibel yang nyaman digunakan setara ukuran S hingga L. Detail lingkar dada, panjang baju, dan panjang lengan tersedia pada tombol "Panduan Ukuran" di setiap halaman produk.',
      },
      {
        question: 'Kurir apa saja yang tersedia dan berapa lama pengirimannya?',
        answer:
          `Kami mengirimkan pesanan dari ${STORE_CONFIG.shippingOrigin} menggunakan JNE Reguler (2–3 hari kerja), J&T Express (2–3 hari kerja), SiCepat REG (1–3 hari kerja), dan TIKI Reguler (3–4 hari kerja). Estimasi dapat berbeda tergantung lokasi tujuan.`,
      },
      {
        question: 'Metode pembayaran apa saja yang didukung?',
        answer:
          'Cherryque Outfit mendukung QRIS, Transfer Bank / Virtual Account (BCA, Mandiri, BNI), E-Wallet (GoPay, DANA, OVO), serta Bayar di Tempat (COD).',
      },
      {
        question: 'Apakah warna produk di foto sama dengan aslinya?',
        answer:
          'Seluruh foto katalog dipotret di studio dengan pencahayaan netral agar warna sedekat mungkin dengan produk asli. Sedikit perbedaan tipis dapat terjadi karena pengaturan kecerahan layar perangkat masing-masing.',
      },
      {
        question: 'Kapan pesanan saya dikirim setelah pembayaran?',
        answer:
          'Pesanan yang terkonfirmasi sebelum pukul 15.00 WIB pada hari kerja (Senin–Sabtu) akan diproses dan diserahkan ke kurir di hari yang sama. Pesanan di luar jam operasional akan diproses pada hari kerja berikutnya.',
      },
    ],
  },
  {
    slug: 'syarat-ketentuan',
    title: 'Syarat & Ketentuan',
    subtitle: 'Ketentuan penggunaan layanan belanja di situs resmi Cherryque Outfit.',
    updatedAt: 'Diperbarui Desember 2026',
    sections: [
      {
        heading: '1. Informasi Produk & Harga',
        body: [
          'Seluruh harga yang tercantum dalam mata uang Rupiah (IDR) dan belum termasuk ongkos kirim, kecuali dinyatakan lain.',
          'Stok diperbarui secara berkala sesuai ketersediaan gudang. Kami berhak menghubungi pelanggan untuk menawarkan penukaran warna/model atau pengembalian dana penuh jika terjadi selisih stok.',
        ],
      },
      {
        heading: '2. Pemesanan & Pembayaran',
        body: [
          'Pesanan dianggap sah setelah pelanggan melengkapi data pengiriman yang benar dan menerima nomor pesanan.',
          'Untuk metode pembayaran non-COD, mohon selesaikan pembayaran sesuai batas waktu agar stok tidak dilepas kembali ke katalog.',
        ],
      },
      {
        heading: '3. Pengiriman',
        body: [
          'Pastikan nama penerima, nomor telepon aktif, dan alamat lengkap sudah benar sebelum konfirmasi pesanan. Kesalahan alamat yang menyebabkan paket tertunda atau kembali bukan menjadi tanggung jawab toko.',
          'Nomor resi akan diberikan setelah paket diserahkan ke pihak ekspedisi.',
        ],
      },
      {
        heading: '4. Hak Kekayaan Intelektual',
        body: [
          'Seluruh foto katalog, nama brand, dan materi visual Cherryque Outfit dilindungi dan tidak diperkenankan digunakan ulang untuk kepentingan komersial tanpa izin tertulis.',
        ],
      },
    ],
  },
  {
    slug: 'kebijakan-privasi',
    title: 'Kebijakan Privasi',
    subtitle: 'Komitmen kami dalam menjaga kerahasiaan data pribadi pelanggan.',
    updatedAt: 'Diperbarui Desember 2026',
    sections: [
      {
        heading: '1. Data yang Kami Kumpulkan',
        body: [
          'Kami mengumpulkan nama, alamat email, nomor telepon, dan alamat pengiriman yang kamu berikan saat mendaftar akun atau menyelesaikan pesanan.',
          'Kami tidak pernah menyimpan nomor kartu kredit atau kata sandi e-wallet pelanggan di sistem kami.',
        ],
      },
      {
        heading: '2. Penggunaan Data',
        body: [
          'Data pelanggan digunakan semata-mata untuk memproses pesanan, mengirimkan paket melalui kurir pilihan, memberikan dukungan layanan pelanggan, serta menyampaikan informasi status pesanan.',
        ],
      },
      {
        heading: '3. Keamanan & Pembagian Data',
        body: [
          'Kami tidak menjual atau menyewakan data pribadimu kepada pihak ketiga. Data pengiriman hanya dibagikan kepada mitra ekspedisi yang kamu pilih untuk keperluan pengantaran paket.',
        ],
      },
      {
        heading: '4. Hubungi Kami',
        body: [
          `Jika kamu ingin memperbarui atau menghapus data akun, silakan hubungi kami melalui email ${STORE_CONFIG.email} atau WhatsApp ${STORE_CONFIG.whatsappDisplay}.`,
        ],
      },
    ],
  },
];

export const POLICY_MAP: Record<PolicySlug, PolicyDefinition> = POLICY_LIST.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<PolicySlug, PolicyDefinition>
);
