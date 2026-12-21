/**
 * =========================================================================
 * DATA & UTILITAS PRODUK (dipakai bersama oleh semua halaman)
 * Urutan pemanggilan script: products.js -> components.js -> cart.js -> (home.js | shop.js)
 * =========================================================================
 */

/**
 * KONFIGURASI SITUS
 * Ubah nilai di sini; footer akan menyesuaikan otomatis di semua halaman.
 */
const SITE_CONFIG = {
  // Isi dengan format internasional tanpa "+" atau spasi, contoh: "6281234567890".
  // Selama null, nomor ditampilkan sebagai teks biasa (bukan link) agar tidak ada tombol yang salah arah.
  whatsappNumber: null,
  whatsappDisplay: "+62 812-XXXX-XXXX",
  email: "support@roselle.id",
  instagramUrl: "https://instagram.com",
  instagramLabel: "@roselle.id",
  tiktokUrl: "https://tiktok.com",
  tiktokLabel: "@roselleofficial",
  lowStockThreshold: 10, // stok <= angka ini ditandai "Sisa N"
  homePreviewCount: 4    // jumlah produk "Koleksi Lainnya" di beranda
};

/**
 * SINGLE SOURCE OF TRUTH: KATALOG RESMI ROSELLÉ
 */
const ROSELLE_CATALOG = [
  {
    id: 1,
    sku: "BAG-SHO-BLU-001",
    name: "Note Small Shoulder Bag",
    category: "Shoulder Bag",
    color: "Blue",
    price: 225000,
    stock: 20,
    isFeatured: true,
    image: "images/note-small-shoulderbag.jpg",
    description: "Tas selempang wanita dengan aksen motif tuts piano hitam-putih yang artistik, penutup gelombang, dan sentuhan treble clef emas mewah. Dilengkapi handle atas kokoh dan tali bahu panjang yang fleksibel untuk dijinjing maupun diselempang.",
    specs: [
      { label: "Dimensi", value: "20 x 15 x 8 cm" },
      { label: "Berat", value: "0.5 kg" },
      { label: "Material", value: "Premium Synthetic PU" },
      { label: "Tali & Handle", value: "Top Handle + Tali Bahu Panjang" }
    ]
  },
  {
    id: 2,
    sku: "BAG-CRO-GRN-002",
    name: "Wedding Party Crossbody Bag",
    category: "Crossbody Bag",
    color: "Green",
    price: 340000,
    stock: 18,
    isFeatured: false,
    image: "images/wedding-bag.jpg",
    description: "Tas selempang pesta berukuran mini dengan tekstur lembut dan gaya fold-over yang menawan. Dirancang elegan untuk melengkapi gaun pesta pernikahan, acara makan malam formal, maupun resepsi istimewa.",
    specs: [
      { label: "Tipe / Ukuran", value: "Crossbody Mini (< 20 cm)" },
      { label: "Material Luar", value: "Soft PU Leather" },
      { label: "Pelapis Dalam", value: "Katun Lembut" },
      { label: "Gaya Penutup", value: "Fold Over & Resleting Halus" },
      { label: "Jumlah Tali", value: "3 Pilihan Tali Penyesuaian" },
      { label: "Kompartemen", value: "Slit Pocket Eksterior + Interlayer" }
    ]
  },
  {
    id: 3,
    sku: "BAG-HAN-PUR-003",
    name: "Purple Moon Handbag",
    category: "Handbag",
    color: "Purple",
    price: 599000,
    stock: 7,
    isFeatured: true,
    image: "images/purple-moon-bag.webp",
    description: "Handbag eksklusif beraksen ungu mistis dengan material kulit asli pilihan. Menawarkan siluet kokoh bergaya butik Inggris dengan kompartemen luas untuk menampung seluruh esensial kerja maupun akhir pekan Anda.",
    specs: [
      { label: "Material Utama", value: "100% Kulit Asli (Genuine Leather)" },
      { label: "Asal Produk", value: "Made in England" },
      { label: "Dimensi", value: "T 38 x L 35 x D 20 cm" },
      { label: "Fitur Kantong", value: "1 Saku Depan Magnetik + 2 Saku Samping" },
      { label: "Sistem Tali", value: "2 Tali Bahu Adjustable Nyaman" }
    ]
  },
  {
    id: 4,
    sku: "BAG-SHO-WHT-004",
    name: "Office Shoulder Bag",
    category: "Shoulder Bag",
    color: "White",
    price: 200000,
    stock: 25,
    isFeatured: false,
    image: "images/office-bag.webp",
    description: "Tas bahu kantor wanita berdesain bersih, terstruktur, dan profesional. Dirancang dengan proporsi medium yang lega dan kompartemen sekat teratur agar dokumen kerja, tablet, hingga peralatan kosmetik tetap tertata rapi.",
    specs: [
      { label: "Material", value: "PU Leather Premium Anti-Gores" },
      { label: "Dimensi", value: "33 x 25 x 11 cm" },
      { label: "Kapasitas", value: "Muat Tablet, Buku Agenda, & Dompet Panjang" },
      { label: "Penutup", value: "Resleting Logam Gold-Tone" },
      { label: "Gaya", value: "Formal, Office, & Business Casual" }
    ]
  },
  {
    id: 5,
    sku: "BAG-BAC-BRN-005",
    name: "Yoome Bee Series Backpack",
    category: "Backpack",
    color: "Brown",
    price: 400000,
    stock: 30,
    isFeatured: true,
    image: "images/yomee-bee-bag.webp",
    description: "Ransel wanita bergaya Korea kontemporer dengan aksen lebah logam bernuansa hangat. Berbahan kulit sintetis lembut yang ringan dibawa bepergian, menjadikannya pilihan favorit untuk kuliah maupun jalan santai.",
    specs: [
      { label: "Material", value: "Soft PU Leather Tahan Percikan Air" },
      { label: "Dimensi", value: "29 x 24 x 10 cm" },
      { label: "Tali Ransel", value: "Tali Ganda Adjustable & Empuk" },
      { label: "Penutup", value: "Resleting Ganda Akses Cepat" },
      { label: "Gaya", value: "Korean Casual & Everyday Backpack" }
    ]
  },
  {
    id: 6,
    sku: "BAG-SHO-PUR-006",
    name: "Purple Floral Shoulder Bag",
    category: "Shoulder Bag",
    color: "Purple",
    price: 110000,
    stock: 16,
    isFeatured: false,
    image: "images/purple-floral-bag.jpg",
    description: "Tas bahu feminin berhiaskan aksen floral manis dengan nuansa ungu pastel. Ringkas dan manis dipadukan bersama busana kasual santai hingga gaun pesta akhir pekan.",
    specs: [
      { label: "Material", value: "PU Leather Halus" },
      { label: "Dimensi", value: "26 x 15 cm" },
      { label: "Gaya Pakai", value: "Shoulder Bag / Handbag / Tote Ringkas" },
      { label: "Penggunaan", value: "Party, Formal Gathering, & Casual Hangout" }
    ]
  },
  {
    id: 7,
    sku: "BAG-HAN-BLU-007",
    name: "Chinese-style embroidered Handbag",
    category: "Handbag",
    color: "Blue",
    price: 376000,
    stock: 22,
    isFeatured: false,
    image: "images/chinese-style-bag.webp",
    description: "Kombinasi artistik antara bordir sutra bergaya oriental tradisional dengan siluet handbag urban modern. Menampilkan aksen kuncian klasik yang mewah untuk menghadiri pesta keluarga maupun resepsi formal.",
    specs: [
      { label: "Gaya", value: "Minimalis Urban Oriental Embroidery" },
      { label: "Material", value: "PU Berkualitas + Pelapis Katun" },
      { label: "Bentuk", value: "Persegi Horizontal (Struktur Kokoh)" },
      { label: "Sistem Kunci", value: "Resleting Presisi & Kait Logam Vintage" },
      { label: "Interior", value: "Kantong Ritsleting Antar-Lapisan" }
    ]
  },
  {
    id: 8,
    sku: "BAG-SHO-BGD-008",
    name: "Micro Blue Gold Shoulder Bag",
    category: "Shoulder Bag",
    color: "Blue Gold",
    price: 119550,
    stock: 9,
    isFeatured: false,
    image: "images/micro-blue-bag.webp",
    description: "Tas selempang mikro klasik buatan Inggris dengan perpaduan warna biru tua dan hardware gold yang kontras. Desain praktis untuk membawa ponsel, kartu, dan lipstik tanpa membebani pundak.",
    specs: [
      { label: "Material", value: "100% Kulit Asli (Leather)" },
      { label: "Asal Produk", value: "Made in the UK" },
      { label: "Dimensi", value: "T 17 x L 22 x D 7 cm" },
      { label: "Kompartemen", value: "1 Kompartemen Utama + 2 Kantong Depan" },
      { label: "Fitur Tali", value: "Tali Panjang Adjustable & Dapat Dilepas" }
    ]
  },
  {
    id: 9,
    sku: "BAG-SCH-BRN-009",
    name: "Korean Style Cat Paw School Bag",
    category: "School Bag",
    color: "Brown",
    price: 268000,
    stock: 14,
    isFeatured: false,
    image: "images/korean-catpaw-bag.webp",
    description: "Tas sekolah dan hangout dengan motif cakar kucing menggemaskan bernuansa cokelat hangat. Memiliki struktur ergonomis dan tali serbaguna yang bisa difungsikan sebagai ransel maupun tas selempang santai.",
    specs: [
      { label: "Tipe Tas", value: "Backpack & Shoulder Bag 2-in-1" },
      { label: "Material", value: "Polyurethane (PU) Tebal & Awet" },
      { label: "Dimensi", value: "28 x 26 x 7 cm" },
      { label: "Karakter Desain", value: "Playful Korean Fashion & Daily Wearable" }
    ]
  },
  {
    id: 10,
    sku: "BAG-BAC-WBR-010",
    name: "Hari II Blossom Backpack",
    category: "Backpack",
    color: "White Brown",
    price: 573000,
    stock: 5,
    isFeatured: true,
    image: "images/hari-blossom-bag.webp",
    description: "Ransel kulit mewah edisi Blossom dengan kombinasi palet putih bersih, cokelat hangat, serta sentuhan gesper emas elegan. Menghadirkan kenyamanan maksimal di bahu dengan kapasitas lapang untuk perjalanan seharian.",
    specs: [
      { label: "Material Utama", value: "100% Kulit Asli (Genuine Leather)" },
      { label: "Asal Produk", value: "Made in England" },
      { label: "Dimensi", value: "T 38 x L 35 x D 20 cm" },
      { label: "Fitur Kantong", value: "1 Kantong Depan Magnetik + 2 Kantong Samping" },
      { label: "Warna & Aksen", value: "White, Brown & Polished Gold Hardware" }
    ]
  }
];

const ROSELLE_CATEGORIES = [
  "Shoulder Bag",
  "Handbag",
  "Crossbody Bag",
  "Backpack",
  "School Bag"
];

/** Gambar sampul tiap kategori (kartu "Shop by Category" di beranda) */
const CATEGORY_IMAGES = {
  "Shoulder Bag": "images/purple-floral-bag.jpg",
  "Handbag": "images/purple-moon-bag.webp",
  "Crossbody Bag": "images/wedding-bag.jpg",
  "Backpack": "images/yomee-bee-bag.webp",
  "School Bag": "images/korean-catpaw-bag.webp"
};

/**
 * Format Rupiah (Indonesia)
 */
function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount).replace(/\s+/g, '');
}

/**
 * Sanitasi teks agar aman dirender ke HTML (dipakai di SEMUA template)
 */
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function getProductBySku(sku) {
  return ROSELLE_CATALOG.find(product => product.sku === sku) || null;
}

function getProductsByCategory(category) {
  return ROSELLE_CATALOG.filter(product => product.category === category);
}

function isLowStock(product) {
  return product.stock > 0 && product.stock <= SITE_CONFIG.lowStockThreshold;
}

/**
 * Penanda stok pada kartu produk (visibilitas status sistem)
 */
function getStockNoteHTML(product) {
  if (product.stock <= 0) {
    return '<p class="stock-note out">Stok habis</p>';
  }
  if (isLowStock(product)) {
    return `<p class="stock-note low">Stok terbatas: sisa ${product.stock}</p>`;
  }
  return '';
}
