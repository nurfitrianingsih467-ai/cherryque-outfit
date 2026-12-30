import type { Category, Order, OrderItem, Product, UserProfile } from '../types';

export const STATIC_HERO_IMAGE = '/images/hero_cherryque_editorial_1798538888587.jpg';

/** SHA-256 hash for local static Admin access fallback (no plaintext password in client bundle). */
export const STATIC_ADMIN_EMAIL = 'admin@cherryque.id';
export const STATIC_ADMIN_PASSWORD_HASH = "e5d411e287492b8a0391e503eac86823b364a384f35489b3549712db27798073";

export const STATIC_CATEGORIES: Category[] = [
  {
    "id": "cat-blouse",
    "name": "Blouse",
    "slug": "blouse",
    "description": "Blouse feminin dengan potongan ringan untuk kuliah, kerja, dan hangout."
  },
  {
    "id": "cat-kemeja",
    "name": "Kemeja",
    "slug": "kemeja",
    "description": "Kemeja katun dan oversized yang rapi sekaligus santai."
  },
  {
    "id": "cat-cardigan",
    "name": "Cardigan",
    "slug": "cardigan",
    "description": "Cardigan rajut lembut untuk tampilan layering hangat dan manis."
  },
  {
    "id": "cat-atasan",
    "name": "Atasan",
    "slug": "atasan",
    "description": "Atasan harian minimalis yang mudah dipadukan dengan bawahan favorit."
  },
  {
    "id": "cat-tunik",
    "name": "Tunik",
    "slug": "tunik",
    "description": "Tunik sopan berpotongan modern dan nyaman dipakai seharian."
  },
  {
    "id": "cat-dress",
    "name": "Dress",
    "slug": "dress",
    "description": "Midi dress anggun untuk acara santai maupun semi-formal."
  },
  {
    "id": "cat-rok",
    "name": "Rok",
    "slug": "rok",
    "description": "Rok plisket dan A-line dengan siluet jatuh yang menawan."
  },
  {
    "id": "cat-celana",
    "name": "Celana",
    "slug": "celana",
    "description": "Celana high waist dan kulot ala Korea yang nyaman bergerak."
  },
  {
    "id": "cat-outer",
    "name": "Outer",
    "slug": "outer",
    "description": "Outer dan blazer terstruktur untuk sentuhan profesional."
  }
];

export const STATIC_PRODUCTS: Product[] = [
  {
    "id": "cq-01",
    "name": "Basic Korean Blouse",
    "category": "Blouse",
    "price": 59000,
    "description": "Blouse polos bergaya Korea dengan kerah bulat rapi dan potongan jatuh yang ringan. Menggunakan bahan katun poplin halus yang sejuk di kulit, sangat cocok untuk kuliah maupun aktivitas harian di kantor.",
    "imageUrl": "/images/prod_basic_korean_blouse_1798539725279.jpg",
    "artworkKey": "basic_korean_blouse",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Putih Tulang",
        "hex": "#F6F1E9"
      },
      {
        "name": "Merah Muda Lembut",
        "hex": "#F2C9D6"
      },
      {
        "name": "Sage Lembut",
        "hex": "#B9C7B7"
      }
    ],
    "stock": 28,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-12T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Merah Muda Lembut": "/images/cq01_soft_pink_1798643551235.jpg",
      "Sage Lembut": "/images/cq01_sage_1798643553073.jpg"
    }
  },
  {
    "id": "cq-02",
    "name": "Puff Sleeve Blouse",
    "category": "Blouse",
    "price": 75000,
    "description": "Blouse lengan balon lembut yang memberi siluet bahu manis dan feminin. Dilengkapi manset karet nyaman serta bahan linen blend yang tidak mudah kusut untuk menemani hangout akhir pekan.",
    "imageUrl": "/images/prod_puff_blouse_1798539570799.jpg",
    "artworkKey": "puff_sleeve_blouse",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Dusty Rose",
        "hex": "#D99BAE"
      },
      {
        "name": "Krem Lembut",
        "hex": "#F3E8DC"
      },
      {
        "name": "Biru Langit",
        "hex": "#BFD2E0"
      }
    ],
    "stock": 22,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": false,
    "createdAt": "2026-11-10T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Lembut": "/images/cq02_cream_1798643552626.jpg",
      "Biru Langit": "/images/cq02_sky_blue_1798643554450.jpg"
    }
  },
  {
    "id": "cq-03",
    "name": "Ribbon Detail Blouse",
    "category": "Blouse",
    "price": 79000,
    "description": "Blouse sifon lembut dengan aksen pita manis di bagian leher dan kancing mutiara halus. Potongannya ringan, tidak menerawang karena sudah dilengkapi furing tipis, dan membuat tampilan langsung terlihat rapi serta anggun.",
    "imageUrl": "/images/prod_ribbon_blouse_1798538888821.jpg",
    "artworkKey": "ribbon_detail_blouse",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Krem Gading",
        "hex": "#F5EDE1"
      },
      {
        "name": "Baby Pink",
        "hex": "#F4C6D5"
      },
      {
        "name": "Abu Muda",
        "hex": "#CFC9CB"
      }
    ],
    "stock": 19,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-14T09:00:00.000Z",
    "updatedAt": "2026-12-29T12:17:48.357Z",
    "variantImages": {
      "Baby Pink": "/images/ribbon_blouse_pink_1798643297775.jpg",
      "Abu Muda": "/images/ribbon_blouse_grey_1798643298188.jpg"
    }
  },
  {
    "id": "cq-04",
    "name": "Peplum Casual Blouse",
    "category": "Blouse",
    "price": 69000,
    "description": "Blouse peplum dengan jahitan pinggang yang membentuk proporsi tubuh secara natural. Berbahan crepe lembut yang jatuh indah dan mudah dipadukan dengan celana straight ataupun rok midi.",
    "imageUrl": "/images/prod_peplum_blouse_1798539725979.jpg",
    "artworkKey": "peplum_casual_blouse",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Mauve Lembut",
        "hex": "#CFA4B3"
      },
      {
        "name": "Putih Bersih",
        "hex": "#F4F4F2"
      },
      {
        "name": "Moka Muda",
        "hex": "#C7AE9B"
      }
    ],
    "stock": 16,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": true,
    "createdAt": "2026-11-03T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Putih Bersih": "/images/cq04_white_1798643553280.jpg",
      "Moka Muda": "/images/cq04_mocha_1798643554866.jpg"
    }
  },
  {
    "id": "cq-05",
    "name": "Ruffle Sleeve Blouse",
    "category": "Blouse",
    "price": 65000,
    "description": "Atasan blouse feminin dengan detail lengan ruffle bertingkat yang memberi kesan segar saat bergerak. Bahan rayon twill adem sehingga nyaman digunakan di cuaca tropis sepanjang hari.",
    "imageUrl": "/images/prod_ruffle_blouse_1798539726826.jpg",
    "artworkKey": "ruffle_sleeve_blouse",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Blush Pink",
        "hex": "#F3CBD7"
      },
      {
        "name": "Krem Susu",
        "hex": "#F7EFE5"
      },
      {
        "name": "Cokelat Susu",
        "hex": "#C8B19D"
      }
    ],
    "stock": 24,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": false,
    "createdAt": "2026-11-11T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Susu": "/images/cq05_cream_milk_1798643570919.jpg",
      "Cokelat Susu": "/images/cq05_milk_brown_1798643571188.jpg"
    }
  },
  {
    "id": "cq-06",
    "name": "Stripe Oversized Shirt",
    "category": "Kemeja",
    "price": 85000,
    "description": "Kemeja oversized bermotif garis vertikal kontras yang ikonik. Berbahan katun oxford lembut yang breathable, dilengkapi saku dada fungsional dan potongan santai untuk gaya OOTD effortless.",
    "imageUrl": "/images/prod_stripe_shirt_1798538889540.jpg",
    "artworkKey": "stripe_oversized_shirt",
    "sizes": [
      "All Size",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Garis Pink Putih",
        "hex": "#DFB6C3"
      },
      {
        "name": "Garis Biru Putih",
        "hex": "#B9CEDE"
      },
      {
        "name": "Garis Sage Putih",
        "hex": "#C0D0C0"
      }
    ],
    "stock": 25,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-13T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Garis Biru Putih": "/images/cq06_stripe_blue_1798643572992.jpg",
      "Garis Sage Putih": "/images/cq06_stripe_sage_1798643573579.jpg"
    }
  },
  {
    "id": "cq-07",
    "name": "Classic Office Shirt",
    "category": "Kemeja",
    "price": 79000,
    "description": "Kemeja kerja wanita berpotongan klasik dengan kerah tegak rapi dan jahitan presisi. Menggunakan katun stretch anti-kusut yang memberi kebebasan bergerak sekaligus tampilan profesional.",
    "imageUrl": "/images/prod_classic_office_shirt_1798539725929.jpg",
    "artworkKey": "classic_office_shirt",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Putih Klasik",
        "hex": "#F3F2F0"
      },
      {
        "name": "Hitam Elegan",
        "hex": "#3B393A"
      },
      {
        "name": "Rose Taupe",
        "hex": "#BA989E"
      }
    ],
    "stock": 20,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": true,
    "createdAt": "2026-11-01T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Hitam Elegan": "/images/cq07_black_1798643574499.jpg",
      "Rose Taupe": "/images/cq07_rose_taupe_1798643574273.jpg"
    }
  },
  {
    "id": "cq-08",
    "name": "Basic Cotton Shirt",
    "category": "Kemeja",
    "price": 69000,
    "description": "Kemeja katun harian yang wajib dimiliki di lemari pakaian. Tekstur lembut, ringan, dan menyerap keringat dengan baik, mudah dijadikan atasan utama ataupun outer terbuka.",
    "imageUrl": "/images/prod_basic_cotton_shirt_1798539729437.jpg",
    "artworkKey": "basic_cotton_shirt",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Krem Hangat",
        "hex": "#EDE2D3"
      },
      {
        "name": "Merah Muda Muda",
        "hex": "#F1CDD7"
      },
      {
        "name": "Abu Netral",
        "hex": "#CBC8C6"
      }
    ],
    "stock": 30,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": false,
    "createdAt": "2026-10-28T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Merah Muda Muda": "/images/cq08_light_pink_1798643589759.jpg",
      "Abu Netral": "/images/cq08_neutral_grey_1798643590054.jpg"
    }
  },
  {
    "id": "cq-09",
    "name": "Korean Casual Shirt",
    "category": "Kemeja",
    "price": 75000,
    "description": "Kemeja kasual ala Korea dengan bahu jatuh (drop shoulder) dan kancing bernuansa mutiara lembut. Ideal dipadukan bersama kulot atau rok plisket untuk tampilan kuliah yang stylish.",
    "imageUrl": "/images/prod_korean_casual_shirt_1798539727226.jpg",
    "artworkKey": "korean_casual_shirt",
    "sizes": [
      "All Size",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Latte Lembut",
        "hex": "#D8C3AE"
      },
      {
        "name": "Putih Tulang",
        "hex": "#F5EFE7"
      },
      {
        "name": "Pink Pastel",
        "hex": "#F4C9D6"
      }
    ],
    "stock": 17,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-09T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Putih Tulang": "/images/cq09_ivory_1798643590036.jpg",
      "Pink Pastel": "/images/cq09_pastel_pink_1798643589993.jpg"
    }
  },
  {
    "id": "cq-10",
    "name": "Soft Knit Cardigan",
    "category": "Cardigan",
    "price": 109000,
    "description": "Cardigan rajut halus dengan kancing mutiara elegan dan ujung rib rapi. Benang rajut premium terasa lembut di kulit, hangat tanpa membuat gerah di ruangan ber-AC.",
    "imageUrl": "/images/prod_soft_cardigan_1798538890519.jpg",
    "artworkKey": "soft_knit_cardigan",
    "sizes": [
      "All Size",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Baby Pink",
        "hex": "#F4C6D5"
      },
      {
        "name": "Krem Lembut",
        "hex": "#F2E8DC"
      },
      {
        "name": "Cokelat Taupe",
        "hex": "#BAA69A"
      }
    ],
    "stock": 21,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-14T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Lembut": "/images/cq10_cream_1798643591151.jpg",
      "Cokelat Taupe": "/images/cq10_taupe_brown_1798643590314.jpg"
    }
  },
  {
    "id": "cq-11",
    "name": "Cropped Button Cardigan",
    "category": "Cardigan",
    "price": 89000,
    "description": "Cardigan rajut potongan cropped dengan leher V manis dan deretan kancing kontras. Cocok dipadukan bersama celana high waist untuk menampilkan siluet kaki yang lebih jenjang.",
    "imageUrl": "/images/prod_cropped_cardigan_1798539946498.jpg",
    "artworkKey": "cropped_button_cardigan",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Dusty Pink",
        "hex": "#DCA0B3"
      },
      {
        "name": "Ivory",
        "hex": "#F4EEE4"
      },
      {
        "name": "Charcoal Lembut",
        "hex": "#5A5557"
      }
    ],
    "stock": 15,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": false,
    "createdAt": "2026-11-07T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Ivory": "/images/cq11_ivory_1798643749840.jpg",
      "Charcoal Lembut": "/images/cq11_charcoal_1798643748687.jpg"
    }
  },
  {
    "id": "cq-12",
    "name": "Daily Knit Cardigan",
    "category": "Cardigan",
    "price": 99000,
    "description": "Cardigan rajut panjang sedang dengan dua saku tempel praktis di depan. Sangat cocok dipakai sebagai outer harian untuk suasana kampus atau bersantai di kafe favorit.",
    "imageUrl": "/images/prod_daily_cardigan_1798539946732.jpg",
    "artworkKey": "daily_knit_cardigan",
    "sizes": [
      "All Size",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Oatmeal",
        "hex": "#DED2C4"
      },
      {
        "name": "Rose Clay",
        "hex": "#CFA1AB"
      },
      {
        "name": "Sage Abu",
        "hex": "#B7BEB6"
      }
    ],
    "stock": 18,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": true,
    "createdAt": "2026-10-30T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Rose Clay": "/images/cq12_rose_clay_1798643749609.jpg",
      "Sage Abu": "/images/cq12_sage_grey_1798643748665.jpg"
    }
  },
  {
    "id": "cq-13",
    "name": "Minimalist Knit Top",
    "category": "Atasan",
    "price": 55000,
    "description": "Atasan rajut rib halus dengan garis minimalis yang elastis dan nyaman mengikuti bentuk tubuh. Mudah dipakai sendiri maupun sebagai lapisan dalam di bawah blazer atau cardigan.",
    "imageUrl": "/images/prod_minimalist_knit_top_1798539571384.jpg",
    "artworkKey": "minimalist_knit_top",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Krem Vanilla",
        "hex": "#F3E9DC"
      },
      {
        "name": "Soft Pink",
        "hex": "#F2C9D6"
      },
      {
        "name": "Hitam Matte",
        "hex": "#3D3B3C"
      }
    ],
    "stock": 27,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-11T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Soft Pink": "/images/cq13_soft_pink_1798643751410.jpg",
      "Hitam Matte": "/images/cq13_matte_black_1798643750011.jpg"
    }
  },
  {
    "id": "cq-14",
    "name": "Basic Daily Top",
    "category": "Atasan",
    "price": 39000,
    "description": "Atasan katun combed premium dengan potongan leher perahu halus dan jahitan tepi yang rapi. Pilihan andalan untuk gaya harian yang sederhana, bersih, dan selalu rapi.",
    "imageUrl": "/images/prod_basic_daily_top_1798539946313.jpg",
    "artworkKey": "basic_daily_top",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Putih Susu",
        "hex": "#F7F4F0"
      },
      {
        "name": "Blush Lembut",
        "hex": "#F3D0DB"
      },
      {
        "name": "Abu Muda",
        "hex": "#CAC7C8"
      }
    ],
    "stock": 34,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": false,
    "createdAt": "2026-10-24T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Blush Lembut": "/images/cq14_soft_blush_1798643770602.jpg",
      "Abu Muda": "/images/cq14_light_grey_1798643769415.jpg"
    }
  },
  {
    "id": "cq-15",
    "name": "Square Neck Top",
    "category": "Atasan",
    "price": 59000,
    "description": "Atasan dengan kerah kotak (square neck) elegan yang mempertegas tampilan leher secara proporsional. Menggunakan bahan knit katun padat sehingga rapi dan nyaman dipakai sepanjang hari.",
    "imageUrl": "/images/prod_square_neck_top_1798539949408.jpg",
    "artworkKey": "square_neck_top",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Berry Lembut",
        "hex": "#C77A95"
      },
      {
        "name": "Krem Hangat",
        "hex": "#EFE3D5"
      },
      {
        "name": "Hitam Klasik",
        "hex": "#3A3738"
      }
    ],
    "stock": 20,
    "isAvailable": true,
    "featured": true,
    "isNew": false,
    "recommended": true,
    "createdAt": "2026-11-05T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Hangat": "/images/cq15_warm_cream_1798643772242.jpg",
      "Hitam Klasik": "/images/cq15_classic_black_1798643772123.jpg"
    }
  },
  {
    "id": "cq-16",
    "name": "Casual Daily Tunic",
    "category": "Tunik",
    "price": 85000,
    "description": "Tunik santai berbahan katun rayon jatuh dengan belahan samping halus yang memudahkan langkah. Dirancang rapi dan sopan untuk kuliah, kerja santai, ataupun acara keluarga.",
    "imageUrl": "/images/prod_casual_tunic_1798539572073.jpg",
    "artworkKey": "casual_daily_tunic",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Soft Mauve",
        "hex": "#D0AEB8"
      },
      {
        "name": "Krem Pasir",
        "hex": "#E8DCCA"
      },
      {
        "name": "Sage Lembut",
        "hex": "#BAC5B6"
      }
    ],
    "stock": 18,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": true,
    "createdAt": "2026-10-31T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Pasir": "/images/cq16_sand_cream_1798643772275.jpg",
      "Sage Lembut": "/images/cq16_soft_sage_1798643772425.jpg"
    }
  },
  {
    "id": "cq-17",
    "name": "Long Basic Tunic",
    "category": "Tunik",
    "price": 95000,
    "description": "Tunik panjang minimalis dengan kancing tersembunyi (hidden placket) dan lipit belakang elegan. Memberikan siluet jenjang, bersih, dan sangat nyaman dipakai dengan celana kulot.",
    "imageUrl": "/images/prod_long_basic_tunic_1798539949479.jpg",
    "artworkKey": "long_basic_tunic",
    "sizes": [
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Putih Tulang",
        "hex": "#F3ECE2"
      },
      {
        "name": "Cokelat Susu",
        "hex": "#C6AF9B"
      },
      {
        "name": "Dusty Rose",
        "hex": "#D199AA"
      }
    ],
    "stock": 14,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": false,
    "createdAt": "2026-11-08T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Cokelat Susu": "/images/cq17_milk_brown_1798643773244.jpg",
      "Dusty Rose": "/images/cq17_dusty_rose_1798643773370.jpg"
    }
  },
  {
    "id": "cq-18",
    "name": "Korean Style Tunic",
    "category": "Tunik",
    "price": 99000,
    "description": "Tunik bergaya Korea dengan detail tali serut tipis di bagian pinggang serta kerah lebar manis. Kain katun crinkle ringan menghadirkan tekstur alami yang tidak perlu sering disetrika.",
    "imageUrl": "/images/prod_korean_style_tunic_1798539948387.jpg",
    "artworkKey": "korean_style_tunic",
    "sizes": [
      "All Size",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Blush Pink",
        "hex": "#EFC9D5"
      },
      {
        "name": "Krem Gading",
        "hex": "#F3EADF"
      },
      {
        "name": "Biru Abu",
        "hex": "#B4C1CC"
      }
    ],
    "stock": 12,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-09T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Gading": "/images/cq18_ivory_cream_1798643788194.jpg",
      "Biru Abu": "/images/cq18_blue_grey_1798643789400.jpg"
    }
  },
  {
    "id": "cq-19",
    "name": "Minimalist Midi Dress",
    "category": "Dress",
    "price": 115000,
    "description": "Midi dress berpotongan A-line bersih dengan garis jahitan princess yang rapi. Bahan katun linen premium terasa dingin, tidak menerawang, dan pas untuk acara siang maupun makan malam santai.",
    "imageUrl": "/images/prod_minimalist_midi_dress_1798540075622.jpg",
    "artworkKey": "minimalist_midi_dress",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Krem Alabaster",
        "hex": "#F1E8DC"
      },
      {
        "name": "Dusty Mauve",
        "hex": "#C998A8"
      },
      {
        "name": "Hitam Anggun",
        "hex": "#3E3A3C"
      }
    ],
    "stock": 15,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": true,
    "createdAt": "2026-11-04T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Dusty Mauve": "/images/cq19_dusty_mauve_1798643789597.jpg",
      "Hitam Anggun": "/images/cq19_elegant_black_1798643789084.jpg"
    }
  },
  {
    "id": "cq-20",
    "name": "Feminine Casual Dress",
    "category": "Dress",
    "price": 119000,
    "description": "Dress midi beraksen pinggang empire dan lengan pendek mengembang lembut. Menghadirkan kesan manis, ringan, dan segar untuk liburan, arisan, atau hangout bersama sahabat.",
    "imageUrl": "/images/prod_feminine_casual_dress_1798540076758.jpg",
    "artworkKey": "feminine_casual_dress",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Baby Pink",
        "hex": "#F3C7D5"
      },
      {
        "name": "Putih Krem",
        "hex": "#F5EFE6"
      },
      {
        "name": "Lavender Muda",
        "hex": "#CFC5DC"
      }
    ],
    "stock": 11,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": false,
    "createdAt": "2026-11-10T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Putih Krem": "/images/cq20_cream_white_1798643789579.jpg",
      "Lavender Muda": "/images/cq20_lavender_1798643789533.jpg"
    }
  },
  {
    "id": "cq-21",
    "name": "Floral Pattern Dress",
    "category": "Dress",
    "price": 129000,
    "description": "Dress midi romantis bermotif bunga kecil dengan perpaduan warna lembut yang serasi. Dilengkapi lengan ruffle manis dan ikat pinggang kain yang dapat disesuaikan.",
    "imageUrl": "/images/prod_floral_dress_1798538890537.jpg",
    "artworkKey": "floral_pattern_dress",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Floral Krem Rose",
        "hex": "#F2E7DC"
      },
      {
        "name": "Floral Blush",
        "hex": "#F5D6DF"
      }
    ],
    "stock": 16,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-13T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Floral Blush": "/images/cq21_floral_blush_1798643999570.jpg"
    }
  },
  {
    "id": "cq-22",
    "name": "Shirt Dress",
    "category": "Dress",
    "price": 125000,
    "description": "Dress kemeja berkancing penuh dengan ikat pinggang senada yang bisa dilepas. Perpaduan sempurna antara kerapian kemeja klasik dan keanggunan midi dress untuk aktivitas kerja maupun semi-formal.",
    "imageUrl": "/images/prod_shirt_dress_1798540076983.jpg",
    "artworkKey": "shirt_dress",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Sand Taupe",
        "hex": "#D4C2B0"
      },
      {
        "name": "Rose Lembut",
        "hex": "#DDAAB9"
      },
      {
        "name": "Putih Bersih",
        "hex": "#F4F3F0"
      }
    ],
    "stock": 13,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": false,
    "createdAt": "2026-10-27T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Rose Lembut": "/images/cq22_soft_rose_1798643998987.jpg",
      "Putih Bersih": "/images/cq22_pure_white_1798644000428.jpg"
    }
  },
  {
    "id": "cq-23",
    "name": "Elegant Pleated Skirt",
    "category": "Rok",
    "price": 89000,
    "description": "Rok plisket midi high waist dengan lipatan akordeon simetris yang presisi dan jatuh indah saat berjalan. Bahan silky matte crepe terasa lembut serta dilengkapi ban pinggang rapi.",
    "imageUrl": "/images/prod_pleated_skirt_1798538892292.jpg",
    "artworkKey": "elegant_pleated_skirt",
    "sizes": [
      "All Size",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Dusty Mauve",
        "hex": "#C792A4"
      },
      {
        "name": "Krem Lembut",
        "hex": "#EFE4D6"
      },
      {
        "name": "Hitam Klasik",
        "hex": "#3D3A3B"
      }
    ],
    "stock": 23,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-14T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Lembut": "/images/cq23_soft_cream_1798644001590.jpg",
      "Hitam Klasik": "/images/cq23_classic_black_1798643999761.jpg"
    }
  },
  {
    "id": "cq-24",
    "name": "A-Line Casual Skirt",
    "category": "Rok",
    "price": 75000,
    "description": "Rok midi siluet A-line berstruktur halus dengan resleting tersembunyi di bagian samping. Memberi ruang gerak lega dan sangat serasi dipadukan dengan knit top ataupun blouse.",
    "imageUrl": "/images/prod_aline_casual_skirt_1798540076146.jpg",
    "artworkKey": "aline_casual_skirt",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Krem Susu",
        "hex": "#EDE2D3"
      },
      {
        "name": "Merah Muda Pastel",
        "hex": "#EFC9D5"
      },
      {
        "name": "Moka Gelap",
        "hex": "#9D8170"
      }
    ],
    "stock": 19,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": true,
    "createdAt": "2026-11-02T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Merah Muda Pastel": "/images/cq24_pastel_pink_1798644001818.jpg",
      "Moka Gelap": "/images/cq24_dark_mocha_1798644001946.jpg"
    }
  },
  {
    "id": "cq-25",
    "name": "Basic Midi Skirt",
    "category": "Rok",
    "price": 69000,
    "description": "Rok midi lurus polos bergaya minimalis dengan belahan belakang halus agar tetap nyaman melangkah. Terbuat dari bahan semi-wool lembut yang tidak mudah kusut untuk pemakaian kerja.",
    "imageUrl": "/images/prod_basic_midi_skirt_1798540076158.jpg",
    "artworkKey": "basic_midi_skirt",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Abu Warm",
        "hex": "#B9B1AE"
      },
      {
        "name": "Hitam Matte",
        "hex": "#3A3839"
      },
      {
        "name": "Taupe Krem",
        "hex": "#CFC0B2"
      }
    ],
    "stock": 17,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": false,
    "createdAt": "2026-10-25T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Hitam Matte": "/images/cq25_matte_black_1798644016115.jpg",
      "Taupe Krem": "/images/cq25_taupe_cream_1798644016319.jpg"
    }
  },
  {
    "id": "cq-26",
    "name": "High Waist Wide Leg Pants",
    "category": "Celana",
    "price": 95000,
    "description": "Celana panjang wide leg berpinggang tinggi dengan lipit depan (pintuck) rapi yang memberi efek kaki lebih jenjang. Menggunakan bahan semi-wool adem dan lembut untuk gaya kantor maupun kasual.",
    "imageUrl": "/images/prod_wide_leg_pants_1798539571876.jpg",
    "artworkKey": "high_waist_wide_leg_pants",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Krem Ivory",
        "hex": "#EFE6DA"
      },
      {
        "name": "Hitam Elegan",
        "hex": "#3A383A"
      },
      {
        "name": "Rose Brown",
        "hex": "#BA999C"
      }
    ],
    "stock": 26,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-12T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Hitam Elegan": "/images/cq26_elegant_black_1798644018065.jpg",
      "Rose Brown": "/images/cq26_rose_brown_1798644017686.jpg"
    }
  },
  {
    "id": "cq-27",
    "name": "Casual Straight Pants",
    "category": "Celana",
    "price": 85000,
    "description": "Celana lurus sepanjang mata kaki dengan saku miring praktis dan ban pinggang belakang elastis. Nyaman dipakai seharian dari kelas pagi hingga jadwal hangout malam.",
    "imageUrl": "/images/prod_casual_straight_pants_1798540076473.jpg",
    "artworkKey": "casual_straight_pants",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Khaki Muda",
        "hex": "#D4C4AE"
      },
      {
        "name": "Abu Muda",
        "hex": "#C6C3C2"
      },
      {
        "name": "Hitam Klasik",
        "hex": "#3C3A3B"
      }
    ],
    "stock": 22,
    "isAvailable": true,
    "featured": false,
    "isNew": false,
    "recommended": false,
    "createdAt": "2026-10-29T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Abu Muda": "/images/cq27_light_grey_1798644017928.jpg",
      "Hitam Klasik": "/images/cq27_classic_black_1798644018980.jpg"
    }
  },
  {
    "id": "cq-28",
    "name": "Korean Kulot Pants",
    "category": "Celana",
    "price": 79000,
    "description": "Celana kulot lebar ala Korea yang flowy dan ringan mengikuti setiap langkah. Berbahan crepe premium lembut yang jatuh rapi dan tidak menerawang.",
    "imageUrl": "/images/prod_korean_kulot_pants_1798540255301.jpg",
    "artworkKey": "korean_kulot_pants",
    "sizes": [
      "All Size",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Dusty Pink",
        "hex": "#E1B7C4"
      },
      {
        "name": "Krem Hangat",
        "hex": "#ECE1D2"
      },
      {
        "name": "Moka Lembut",
        "hex": "#BFA796"
      }
    ],
    "stock": 29,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-11T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Hangat": "/images/cq28_warm_cream_1798644035434.jpg",
      "Moka Lembut": "/images/cq28_soft_mocha_1798644036153.jpg"
    }
  },
  {
    "id": "cq-29",
    "name": "Minimalist Casual Outer",
    "category": "Outer",
    "price": 119000,
    "description": "Outer panjang terbuka tanpa kancing dengan potongan jatuh modern dan lipatan kerah halus. Sangat praktis untuk melengkapi kombinasi kemeja, kaos basic, maupun dress midi.",
    "imageUrl": "/images/prod_casual_outer_1798539572804.jpg",
    "artworkKey": "minimalist_casual_outer",
    "sizes": [
      "All Size",
      "M",
      "L"
    ],
    "colors": [
      {
        "name": "Oat Krem",
        "hex": "#E8DDD0"
      },
      {
        "name": "Dusty Rose",
        "hex": "#D5A7B5"
      },
      {
        "name": "Abu Warm",
        "hex": "#B8B1AE"
      }
    ],
    "stock": 14,
    "isAvailable": true,
    "featured": false,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-10T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Dusty Rose": "/images/cq29_dusty_rose_1798644037356.jpg",
      "Abu Warm": "/images/cq29_warm_grey_1798644037718.jpg"
    }
  },
  {
    "id": "cq-30",
    "name": "Elegant Women's Blazer",
    "category": "Outer",
    "price": 149000,
    "description": "Blazer wanita berstruktur rapi dengan kerah notched lapel, saku flap klasik, serta kancing double-breasted bernuansa emas lembut. Dilengkapi furing halus agar tetap nyaman dipakai bekerja maupun acara presentasi penting.",
    "imageUrl": "/images/prod_womens_blazer_1798539574582.jpg",
    "artworkKey": "elegant_womens_blazer",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "Blush Taupe",
        "hex": "#D3AEBA"
      },
      {
        "name": "Krem Biscuit",
        "hex": "#DFCEBC"
      },
      {
        "name": "Hitam Klasik",
        "hex": "#3B3839"
      }
    ],
    "stock": 10,
    "isAvailable": true,
    "featured": true,
    "isNew": true,
    "recommended": true,
    "createdAt": "2026-11-13T09:00:00.000Z",
    "updatedAt": "2026-12-29T10:38:57.457Z",
    "variantImages": {
      "Krem Biscuit": "/images/cq30_biscuit_cream_1798644037903.jpg",
      "Hitam Klasik": "/images/cq30_classic_black_1798644035772.jpg"
    }
  }
];

export const STATIC_USERS: UserProfile[] = [
  {
    "id": "usr-admin-1",
    "name": "Admin Cherryque",
    "email": "admin@cherryque.id",
    "phone": "081200001122",
    "address": "Studio Cherryque Outfit, Jl. Riau No. 24, Bandung",
    "role": "admin",
    "createdAt": "2026-10-01T08:00:00.000Z"
  },
  {
    "id": "usr-cust-01",
    "name": "Nadia Putri",
    "email": "nadia.putri@gmail.com",
    "phone": "081284512301",
    "address": "Jl. Dago Asri No. 18, Coblong, Bandung",
    "role": "customer",
    "isSample": false,
    "createdAt": "2026-10-08T09:15:00.000Z"
  },
  {
    "id": "usr-cust-02",
    "name": "Salsa Rahma",
    "email": "salsa.rahma@gmail.com",
    "phone": "081392045612",
    "address": "Jl. Kemang Timur No. 45, Mampang Prapatan, Jakarta Selatan",
    "role": "customer",
    "isSample": false,
    "createdAt": "2026-10-14T14:20:00.000Z"
  },
  {
    "id": "usr-cust-03",
    "name": "Alya Kartika",
    "email": "alya.kartika@gmail.com",
    "phone": "085721334490",
    "address": "Jl. Kaliurang Km 5 No. 12, Sleman, Yogyakarta",
    "role": "customer",
    "isSample": false,
    "createdAt": "2026-10-22T11:05:00.000Z"
  },
  {
    "id": "usr-cust-04",
    "name": "Rina Maharani",
    "email": "rina.maharani@gmail.com",
    "phone": "081299018874",
    "address": "Jl. Dharmawangsa No. 27, Gubeng, Surabaya",
    "role": "customer",
    "isSample": false,
    "createdAt": "2026-11-03T16:40:00.000Z"
  },
  {
    "id": "usr-cust-05",
    "name": "Tiara Amanda",
    "email": "tiara.amanda@gmail.com",
    "phone": "082144556789",
    "address": "Jl. Bintaro Utama Blok E3 No. 9, Tangerang Selatan",
    "role": "customer",
    "isSample": false,
    "createdAt": "2026-11-18T10:30:00.000Z"
  },
  {
    "id": "usr-cust-06",
    "name": "Dinda Larasati",
    "email": "dinda.larasati@gmail.com",
    "phone": "087833219904",
    "address": "Jl. Pandanaran No. 62, Semarang Tengah, Semarang",
    "role": "customer",
    "isSample": false,
    "createdAt": "2026-12-04T13:10:00.000Z"
  }
];

export const STATIC_ORDERS: Omit<Order, 'items'>[] = [
  {
    "id": "ord-real-101",
    "orderNumber": "CQ-20261015-101",
    "userId": "usr-cust-01",
    "customerName": "Nadia Putri",
    "customerEmail": "nadia.putri@gmail.com",
    "customerPhone": "081284512301",
    "shippingAddress": "Jl. Dago Asri No. 18, Coblong, Bandung",
    "paymentMethod": "GoPay",
    "shippingMethod": "SiCepat",
    "shippingCost": 16000,
    "subtotal": 207000,
    "total": 223000,
    "status": "Selesai",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-10-15T10:25:00.000Z",
    "updatedAt": "2026-10-15T10:25:00.000Z"
  },
  {
    "id": "ord-real-102",
    "orderNumber": "CQ-20261022-102",
    "userId": "usr-cust-02",
    "customerName": "Salsa Rahma",
    "customerEmail": "salsa.rahma@gmail.com",
    "customerPhone": "081392045612",
    "shippingAddress": "Jl. Kemang Timur No. 45, Mampang Prapatan, Jakarta Selatan",
    "paymentMethod": "Transfer Bank",
    "shippingMethod": "JNE",
    "shippingCost": 18000,
    "subtotal": 238000,
    "total": 256000,
    "status": "Selesai",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-10-22T15:10:00.000Z",
    "updatedAt": "2026-10-22T15:10:00.000Z"
  },
  {
    "id": "ord-real-103",
    "orderNumber": "CQ-20261029-103",
    "userId": "usr-cust-03",
    "customerName": "Alya Kartika",
    "customerEmail": "alya.kartika@gmail.com",
    "customerPhone": "085721334490",
    "shippingAddress": "Jl. Kaliurang Km 5 No. 12, Sleman, Yogyakarta",
    "paymentMethod": "OVO",
    "shippingMethod": "J&T",
    "shippingCost": 19000,
    "subtotal": 180000,
    "total": 199000,
    "status": "Selesai",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-10-29T19:40:00.000Z",
    "updatedAt": "2026-10-29T19:40:00.000Z"
  },
  {
    "id": "ord-real-104",
    "orderNumber": "CQ-20261106-104",
    "userId": "usr-cust-04",
    "customerName": "Rina Maharani",
    "customerEmail": "rina.maharani@gmail.com",
    "customerPhone": "081299018874",
    "shippingAddress": "Jl. Dharmawangsa No. 27, Gubeng, Surabaya",
    "paymentMethod": "Transfer Bank",
    "shippingMethod": "JNE",
    "shippingCost": 18000,
    "subtotal": 259000,
    "total": 277000,
    "status": "Selesai",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-11-06T09:50:00.000Z",
    "updatedAt": "2026-11-06T09:50:00.000Z"
  },
  {
    "id": "ord-real-105",
    "orderNumber": "CQ-20261114-105",
    "userId": "usr-cust-01",
    "customerName": "Nadia Putri",
    "customerEmail": "nadia.putri@gmail.com",
    "customerPhone": "081284512301",
    "shippingAddress": "Jl. Dago Asri No. 18, Coblong, Bandung",
    "paymentMethod": "DANA",
    "shippingMethod": "SiCepat",
    "shippingCost": 16000,
    "subtotal": 178000,
    "total": 194000,
    "status": "Selesai",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-11-14T13:15:00.000Z",
    "updatedAt": "2026-11-14T13:15:00.000Z"
  },
  {
    "id": "ord-real-106",
    "orderNumber": "CQ-20261121-106",
    "userId": "usr-cust-05",
    "customerName": "Tiara Amanda",
    "customerEmail": "tiara.amanda@gmail.com",
    "customerPhone": "082144556789",
    "shippingAddress": "Jl. Bintaro Utama Blok E3 No. 9, Tangerang Selatan",
    "paymentMethod": "GoPay",
    "shippingMethod": "J&T",
    "shippingCost": 19000,
    "subtotal": 233000,
    "total": 252000,
    "status": "Selesai",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-11-21T17:05:00.000Z",
    "updatedAt": "2026-11-21T17:05:00.000Z"
  },
  {
    "id": "ord-real-107",
    "orderNumber": "CQ-20261126-107",
    "userId": "usr-cust-02",
    "customerName": "Salsa Rahma",
    "customerEmail": "salsa.rahma@gmail.com",
    "customerPhone": "081392045612",
    "shippingAddress": "Jl. Kemang Timur No. 45, Mampang Prapatan, Jakarta Selatan",
    "paymentMethod": "OVO",
    "shippingMethod": "TIKI",
    "shippingCost": 20000,
    "subtotal": 78000,
    "total": 98000,
    "status": "Dibatalkan",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-11-26T20:20:00.000Z",
    "updatedAt": "2026-11-26T20:20:00.000Z"
  },
  {
    "id": "ord-real-108",
    "orderNumber": "CQ-20261205-108",
    "userId": "usr-cust-06",
    "customerName": "Dinda Larasati",
    "customerEmail": "dinda.larasati@gmail.com",
    "customerPhone": "087833219904",
    "shippingAddress": "Jl. Pandanaran No. 62, Semarang Tengah, Semarang",
    "paymentMethod": "GoPay",
    "shippingMethod": "SiCepat",
    "shippingCost": 16000,
    "subtotal": 214000,
    "total": 230000,
    "status": "Selesai",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-12-05T11:30:00.000Z",
    "updatedAt": "2026-12-05T11:30:00.000Z"
  },
  {
    "id": "ord-real-109",
    "orderNumber": "CQ-20261214-109",
    "userId": "usr-cust-03",
    "customerName": "Alya Kartika",
    "customerEmail": "alya.kartika@gmail.com",
    "customerPhone": "085721334490",
    "shippingAddress": "Jl. Kaliurang Km 5 No. 12, Sleman, Yogyakarta",
    "paymentMethod": "DANA",
    "shippingMethod": "JNE",
    "shippingCost": 18000,
    "subtotal": 199000,
    "total": 217000,
    "status": "Dikirim",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-12-14T14:45:00.000Z",
    "updatedAt": "2026-12-14T14:45:00.000Z"
  },
  {
    "id": "ord-real-110",
    "orderNumber": "CQ-20261224-110",
    "userId": "usr-cust-04",
    "customerName": "Rina Maharani",
    "customerEmail": "rina.maharani@gmail.com",
    "customerPhone": "081299018874",
    "shippingAddress": "Jl. Dharmawangsa No. 27, Gubeng, Surabaya",
    "paymentMethod": "Transfer Bank",
    "shippingMethod": "J&T",
    "shippingCost": 19000,
    "subtotal": 198000,
    "total": 217000,
    "status": "Dikemas",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-12-24T10:15:00.000Z",
    "updatedAt": "2026-12-24T10:15:00.000Z"
  },
  {
    "id": "ord-real-111",
    "orderNumber": "CQ-20261227-111",
    "userId": "usr-cust-05",
    "customerName": "Tiara Amanda",
    "customerEmail": "tiara.amanda@gmail.com",
    "customerPhone": "082144556789",
    "shippingAddress": "Jl. Bintaro Utama Blok E3 No. 9, Tangerang Selatan",
    "paymentMethod": "GoPay",
    "shippingMethod": "SiCepat",
    "shippingCost": 16000,
    "subtotal": 194000,
    "total": 210000,
    "status": "Diproses",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-12-27T16:00:00.000Z",
    "updatedAt": "2026-12-27T16:00:00.000Z"
  },
  {
    "id": "ord-real-112",
    "orderNumber": "CQ-20261229-112",
    "userId": "usr-cust-06",
    "customerName": "Dinda Larasati",
    "customerEmail": "dinda.larasati@gmail.com",
    "customerPhone": "087833219904",
    "shippingAddress": "Jl. Pandanaran No. 62, Semarang Tengah, Semarang",
    "paymentMethod": "OVO",
    "shippingMethod": "JNE",
    "shippingCost": 18000,
    "subtotal": 154000,
    "total": 172000,
    "status": "Menunggu Pembayaran",
    "notes": "",
    "isSample": false,
    "stockDeducted": false,
    "createdAt": "2026-12-29T08:40:00.000Z",
    "updatedAt": "2026-12-29T08:40:00.000Z"
  }
];

export const STATIC_ORDER_ITEMS: OrderItem[] = [
  {
    "id": "ord-real-101-item-1",
    "orderId": "ord-real-101",
    "productId": "cq-01",
    "productName": "Basic Korean Blouse",
    "category": "Blouse",
    "productImage": "/images/prod_basic_korean_blouse_1798539725279.jpg",
    "artworkKey": "basic_korean_blouse",
    "size": "M",
    "color": "Putih Tulang",
    "colorHex": "#F6F1E9",
    "price": 59000,
    "quantity": 2,
    "subtotal": 118000
  },
  {
    "id": "ord-real-101-item-2",
    "orderId": "ord-real-101",
    "productId": "cq-23",
    "productName": "Elegant Pleated Skirt",
    "category": "Rok",
    "productImage": "/images/prod_pleated_skirt_1798538892292.jpg",
    "artworkKey": "elegant_pleated_skirt",
    "size": "All Size",
    "color": "Dusty Mauve",
    "colorHex": "#C792A4",
    "price": 89000,
    "quantity": 1,
    "subtotal": 89000
  },
  {
    "id": "ord-real-102-item-1",
    "orderId": "ord-real-102",
    "productId": "cq-21",
    "productName": "Floral Pattern Dress",
    "category": "Dress",
    "productImage": "/images/prod_floral_dress_1798538890537.jpg",
    "artworkKey": "floral_pattern_dress",
    "size": "M",
    "color": "Floral Krem Rose",
    "colorHex": "#F2E7DC",
    "price": 129000,
    "quantity": 1,
    "subtotal": 129000
  },
  {
    "id": "ord-real-102-item-2",
    "orderId": "ord-real-102",
    "productId": "cq-10",
    "productName": "Soft Knit Cardigan",
    "category": "Cardigan",
    "productImage": "/images/prod_soft_cardigan_1798538890519.jpg",
    "artworkKey": "soft_knit_cardigan",
    "size": "L",
    "color": "Baby Pink",
    "colorHex": "#F4C6D5",
    "price": 109000,
    "quantity": 1,
    "subtotal": 109000
  },
  {
    "id": "ord-real-103-item-1",
    "orderId": "ord-real-103",
    "productId": "cq-06",
    "productName": "Stripe Oversized Shirt",
    "category": "Kemeja",
    "productImage": "/images/prod_stripe_shirt_1798538889540.jpg",
    "artworkKey": "stripe_oversized_shirt",
    "size": "L",
    "color": "Garis Pink Putih",
    "colorHex": "#DFB6C3",
    "price": 85000,
    "quantity": 1,
    "subtotal": 85000
  },
  {
    "id": "ord-real-103-item-2",
    "orderId": "ord-real-103",
    "productId": "cq-26",
    "productName": "High Waist Wide Leg Pants",
    "category": "Celana",
    "productImage": "/images/prod_wide_leg_pants_1798539571876.jpg",
    "artworkKey": "high_waist_wide_leg_pants",
    "size": "M",
    "color": "Krem Ivory",
    "colorHex": "#EFE6DA",
    "price": 95000,
    "quantity": 1,
    "subtotal": 95000
  },
  {
    "id": "ord-real-104-item-1",
    "orderId": "ord-real-104",
    "productId": "cq-30",
    "productName": "Elegant Women's Blazer",
    "category": "Outer",
    "productImage": "/images/prod_womens_blazer_1798539574582.jpg",
    "artworkKey": "elegant_womens_blazer",
    "size": "M",
    "color": "Blush Taupe",
    "colorHex": "#D3AEBA",
    "price": 149000,
    "quantity": 1,
    "subtotal": 149000
  },
  {
    "id": "ord-real-104-item-2",
    "orderId": "ord-real-104",
    "productId": "cq-13",
    "productName": "Minimalist Knit Top",
    "category": "Atasan",
    "productImage": "/images/prod_minimalist_knit_top_1798539571384.jpg",
    "artworkKey": "minimalist_knit_top",
    "size": "S",
    "color": "Krem Vanilla",
    "colorHex": "#F3E9DC",
    "price": 55000,
    "quantity": 2,
    "subtotal": 110000
  },
  {
    "id": "ord-real-105-item-1",
    "orderId": "ord-real-105",
    "productId": "cq-18",
    "productName": "Korean Style Tunic",
    "category": "Tunik",
    "productImage": "/images/prod_korean_style_tunic_1798539948387.jpg",
    "artworkKey": "korean_style_tunic",
    "size": "L",
    "color": "Blush Pink",
    "colorHex": "#EFC9D5",
    "price": 99000,
    "quantity": 1,
    "subtotal": 99000
  },
  {
    "id": "ord-real-105-item-2",
    "orderId": "ord-real-105",
    "productId": "cq-28",
    "productName": "Korean Kulot Pants",
    "category": "Celana",
    "productImage": "/images/prod_korean_kulot_pants_1798540255301.jpg",
    "artworkKey": "korean_kulot_pants",
    "size": "M",
    "color": "Dusty Pink",
    "colorHex": "#E1B7C4",
    "price": 79000,
    "quantity": 1,
    "subtotal": 79000
  },
  {
    "id": "ord-real-106-item-1",
    "orderId": "ord-real-106",
    "productId": "cq-03",
    "productName": "Ribbon Detail Blouse",
    "category": "Blouse",
    "productImage": "/images/prod_ribbon_blouse_1798538888821.jpg",
    "artworkKey": "ribbon_detail_blouse",
    "size": "S",
    "color": "Krem Gading",
    "colorHex": "#F5EDE1",
    "price": 79000,
    "quantity": 2,
    "subtotal": 158000
  },
  {
    "id": "ord-real-106-item-2",
    "orderId": "ord-real-106",
    "productId": "cq-24",
    "productName": "A-Line Casual Skirt",
    "category": "Rok",
    "productImage": "/images/prod_aline_casual_skirt_1798540076146.jpg",
    "artworkKey": "aline_casual_skirt",
    "size": "M",
    "color": "Krem Susu",
    "colorHex": "#EDE2D3",
    "price": 75000,
    "quantity": 1,
    "subtotal": 75000
  },
  {
    "id": "ord-real-107-item-1",
    "orderId": "ord-real-107",
    "productId": "cq-14",
    "productName": "Basic Daily Top",
    "category": "Atasan",
    "productImage": "/images/prod_basic_daily_top_1798539946313.jpg",
    "artworkKey": "basic_daily_top",
    "size": "M",
    "color": "Putih Susu",
    "colorHex": "#F7F4F0",
    "price": 39000,
    "quantity": 2,
    "subtotal": 78000
  },
  {
    "id": "ord-real-108-item-1",
    "orderId": "ord-real-108",
    "productId": "cq-22",
    "productName": "Shirt Dress",
    "category": "Dress",
    "productImage": "/images/prod_shirt_dress_1798540076983.jpg",
    "artworkKey": "shirt_dress",
    "size": "M",
    "color": "Sand Taupe",
    "colorHex": "#D4C2B0",
    "price": 125000,
    "quantity": 1,
    "subtotal": 125000
  },
  {
    "id": "ord-real-108-item-2",
    "orderId": "ord-real-108",
    "productId": "cq-11",
    "productName": "Cropped Button Cardigan",
    "category": "Cardigan",
    "productImage": "/images/prod_cropped_cardigan_1798539946498.jpg",
    "artworkKey": "cropped_button_cardigan",
    "size": "S",
    "color": "Dusty Pink",
    "colorHex": "#DCA0B3",
    "price": 89000,
    "quantity": 1,
    "subtotal": 89000
  },
  {
    "id": "ord-real-109-item-1",
    "orderId": "ord-real-109",
    "productId": "cq-02",
    "productName": "Puff Sleeve Blouse",
    "category": "Blouse",
    "productImage": "/images/prod_puff_blouse_1798539570799.jpg",
    "artworkKey": "puff_sleeve_blouse",
    "size": "M",
    "color": "Dusty Rose",
    "colorHex": "#D99BAE",
    "price": 75000,
    "quantity": 1,
    "subtotal": 75000
  },
  {
    "id": "ord-real-109-item-2",
    "orderId": "ord-real-109",
    "productId": "cq-16",
    "productName": "Casual Daily Tunic",
    "category": "Tunik",
    "productImage": "/images/prod_casual_tunic_1798539572073.jpg",
    "artworkKey": "casual_daily_tunic",
    "size": "L",
    "color": "Soft Mauve",
    "colorHex": "#D0AEB8",
    "price": 85000,
    "quantity": 1,
    "subtotal": 85000
  },
  {
    "id": "ord-real-109-item-3",
    "orderId": "ord-real-109",
    "productId": "cq-14",
    "productName": "Basic Daily Top",
    "category": "Atasan",
    "productImage": "/images/prod_basic_daily_top_1798539946313.jpg",
    "artworkKey": "basic_daily_top",
    "size": "S",
    "color": "Putih Susu",
    "colorHex": "#F7F4F0",
    "price": 39000,
    "quantity": 1,
    "subtotal": 39000
  },
  {
    "id": "ord-real-110-item-1",
    "orderId": "ord-real-110",
    "productId": "cq-29",
    "productName": "Minimalist Casual Outer",
    "category": "Outer",
    "productImage": "/images/prod_casual_outer_1798539572804.jpg",
    "artworkKey": "minimalist_casual_outer",
    "size": "All Size",
    "color": "Oat Krem",
    "colorHex": "#E8DDD0",
    "price": 119000,
    "quantity": 1,
    "subtotal": 119000
  },
  {
    "id": "ord-real-110-item-2",
    "orderId": "ord-real-110",
    "productId": "cq-07",
    "productName": "Classic Office Shirt",
    "category": "Kemeja",
    "productImage": "/images/prod_classic_office_shirt_1798539725929.jpg",
    "artworkKey": "classic_office_shirt",
    "size": "M",
    "color": "Putih Klasik",
    "colorHex": "#F3F2F0",
    "price": 79000,
    "quantity": 1,
    "subtotal": 79000
  },
  {
    "id": "ord-real-111-item-1",
    "orderId": "ord-real-111",
    "productId": "cq-03",
    "productName": "Ribbon Detail Blouse",
    "category": "Blouse",
    "productImage": "/images/prod_ribbon_blouse_1798538888821.jpg",
    "artworkKey": "ribbon_detail_blouse",
    "size": "M",
    "color": "Krem Gading",
    "colorHex": "#F5EDE1",
    "price": 79000,
    "quantity": 1,
    "subtotal": 79000
  },
  {
    "id": "ord-real-111-item-2",
    "orderId": "ord-real-111",
    "productId": "cq-19",
    "productName": "Minimalist Midi Dress",
    "category": "Dress",
    "productImage": "/images/prod_minimalist_midi_dress_1798540075622.jpg",
    "artworkKey": "minimalist_midi_dress",
    "size": "S",
    "color": "Krem Alabaster",
    "colorHex": "#F1E8DC",
    "price": 115000,
    "quantity": 1,
    "subtotal": 115000
  },
  {
    "id": "ord-real-112-item-1",
    "orderId": "ord-real-112",
    "productId": "cq-06",
    "productName": "Stripe Oversized Shirt",
    "category": "Kemeja",
    "productImage": "/images/prod_stripe_shirt_1798538889540.jpg",
    "artworkKey": "stripe_oversized_shirt",
    "size": "M",
    "color": "Garis Pink Putih",
    "colorHex": "#DFB6C3",
    "price": 85000,
    "quantity": 1,
    "subtotal": 85000
  },
  {
    "id": "ord-real-112-item-2",
    "orderId": "ord-real-112",
    "productId": "cq-25",
    "productName": "Basic Midi Skirt",
    "category": "Rok",
    "productImage": "/images/prod_basic_midi_skirt_1798540076158.jpg",
    "artworkKey": "basic_midi_skirt",
    "size": "M",
    "color": "Abu Warm",
    "colorHex": "#B9B1AE",
    "price": 69000,
    "quantity": 1,
    "subtotal": 69000
  }
];
