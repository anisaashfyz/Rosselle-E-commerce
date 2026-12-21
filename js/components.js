/**
 * =========================================================================
 * KOMPONEN BERSAMA: header, footer, modal produk, keranjang, checkout,
 * pencarian, drawer menu garis 3, dan wadah notifikasi.
 * Ditulis SATU KALI di sini, lalu dipasang ke placeholder di setiap halaman:
 *   <div id="siteHeader">, <div id="siteFooter">, <div id="siteOverlays">
 * Halaman aktif ditentukan oleh <body data-page="home|shop|checkout|privacy">.
 * =========================================================================
 */

const ICONS = {
  search: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
  bag: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
  bagSmall: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
  bagLarge: '<svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
  menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>',
  closeX: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
  checkLarge: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
  error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
  warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
  info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>'
};

const NAV_ITEMS = [
  { key: 'home', label: 'Home', href: 'index.html' },
  { key: 'shop', label: 'Shop', href: 'shop.html' },
  { key: 'about', label: 'Tentang Kami', href: 'index.html#about' },
  { key: 'contact', label: 'Kontak', href: '#contact' }
];

function getCurrentPage() {
  return document.body.dataset.page || '';
}

/* ---------------------------------------------------------------- HEADER */
function buildHeaderHTML(page) {
  const navLinks = NAV_ITEMS.map(item => {
    const isActive = item.key === page;
    return `<li><a href="${item.href}" class="nav-link${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>${item.label}</a></li>`;
  }).join('');

  return `
    <a class="skip-link" href="#mainContent">Lewati ke konten utama</a>
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="site-logo" aria-label="Rosellé, kembali ke beranda">Rosellé<span>.</span></a>

        <nav aria-label="Navigasi utama">
          <ul class="nav-menu" id="navMenu">${navLinks}</ul>
        </nav>

        <div class="header-actions">
          <button type="button" class="icon-btn" id="openSearchBtn" data-action="open-search"
                  aria-label="Cari produk" title="Cari produk (tekan /)">
            ${ICONS.search}
          </button>
          <button type="button" class="icon-btn" id="openCartBtn" data-action="open-cart"
                  aria-label="Buka keranjang belanja" title="Keranjang belanja">
            ${ICONS.bag}
            <span class="badge" id="cartBadgeCount" hidden>0</span>
          </button>

          <!-- Tombol Menu Garis 3 (Hamburger Drawer) di Pojok Kanan Atas -->
          <button type="button" class="icon-btn hamburger-btn" id="openNavDrawerBtn" data-action="open-nav-drawer"
                  aria-label="Buka menu navigasi lengkap" title="Menu Lengkap">
            ${ICONS.menu}
          </button>
        </div>
      </div>
    </header>
  `;
}

/* ---------------------------------------------------------------- FOOTER */
function buildWhatsAppHTML() {
  const cfg = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {};
  const display = escapeHTML(cfg.whatsappDisplay || '+62 812-XXXX-XXXX (CS Rosellé)');
  const number = String(cfg.whatsappNumber || '').replace(/\D/g, '');
  if (!number) return `<span>${display}</span>`;
  return `<a href="https://wa.me/${number}" target="_blank" rel="noopener noreferrer">${display}</a>`;
}

function buildFooterHTML() {
  const cfg = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {};
  const email = escapeHTML(cfg.email || 'support@roselle.id');
  const igUrl = escapeHTML(cfg.instagramUrl || 'https://instagram.com');
  const igLabel = escapeHTML(cfg.instagramLabel || '@roselle.id');
  const ttUrl = escapeHTML(cfg.tiktokUrl || 'https://tiktok.com');
  const ttLabel = escapeHTML(cfg.tiktokLabel || '@roselleofficial');

  return `
    <footer class="site-footer" id="contact">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="footer-logo">Rosellé<span>.</span></a>
            <p class="footer-tagline">"Bags for Every Style."</p>
            <p>Toko tas wanita online dengan sentuhan estetika feminin, modern, dan minimalis untuk pasar Indonesia.</p>
          </div>

          <div class="footer-col">
            <h4>Navigasi</h4>
            <ul class="footer-links">
              <li><a href="index.html">Home</a></li>
              <li><a href="shop.html">Shop / Katalog</a></li>
              <li><a href="checkout.html">Checkout</a></li>
              <li><a href="privacy.html">Kebijakan Privasi</a></li>
              <li><a href="index.html#about">Tentang Kami</a></li>
              <li><a href="index.html#categories">Kategori</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Layanan Pelanggan</h4>
            <div class="footer-contact-item">
              <strong>Customer Care WhatsApp:</strong>
              ${buildWhatsAppHTML()}
            </div>
            <div class="footer-contact-item">
              <strong>Email Resmi:</strong>
              <a href="mailto:${email}">${email}</a>
            </div>
            <div class="footer-contact-item">
              <strong>Jam Operasional:</strong>
              <span>Senin - Sabtu: 09.00 - 18.00 WIB</span>
            </div>
          </div>

          <div class="footer-col">
            <h4>Temukan Kami</h4>
            <ul class="footer-links">
              <li><a href="${igUrl}" target="_blank" rel="noopener noreferrer">Instagram: ${igLabel}</a></li>
              <li><a href="${ttUrl}" target="_blank" rel="noopener noreferrer">TikTok: ${ttLabel}</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} Rosellé. All Rights Reserved. &bull; <a href="privacy.html" class="footer-legal-link">Kebijakan Privasi</a></p>
          <p>Bags for Every Style &bull; Dibuat dengan bangga untuk wanita Indonesia.</p>
        </div>
      </div>
    </footer>
  `;
}

/* -------------------------------------------------------------- OVERLAYS */
function buildOverlaysHTML() {
  return `
    <!-- DRAWER NAVIGASI LENGKAP (MENU GARIS 3) -->
    <div class="nav-drawer-backdrop" id="navDrawerBackdrop" data-layer role="dialog" aria-modal="true"
         aria-hidden="true" aria-labelledby="drawerBrandLogo">
      <div class="nav-drawer" id="navDrawer">
        <div class="nav-drawer-header">
          <div class="drawer-brand">
            <span class="drawer-logo" id="drawerBrandLogo">Rosellé<span>.</span></span>
            <small class="drawer-tagline">Bags for Every Style.</small>
          </div>
          <button type="button" class="nav-drawer-close" data-close="navDrawerBackdrop" aria-label="Tutup menu">&times;</button>
        </div>

        <nav class="nav-drawer-body" aria-label="Navigasi Menu Lengkap">
          <ul class="nav-drawer-links">
            <li>
              <a href="index.html" class="drawer-link">
                <span class="drawer-link-text">Home</span>
                <span class="drawer-link-arrow" aria-hidden="true">&rarr;</span>
              </a>
            </li>
            <li>
              <a href="shop.html" class="drawer-link">
                <span class="drawer-link-text">Shop (Katalog Koleksi)</span>
                <span class="drawer-link-arrow" aria-hidden="true">&rarr;</span>
              </a>
            </li>
            <li>
              <a href="checkout.html" class="drawer-link">
                <span class="drawer-link-text">Checkout (Pembayaran)</span>
                <span class="drawer-link-arrow" aria-hidden="true">&rarr;</span>
              </a>
            </li>
            <li>
              <a href="privacy.html" class="drawer-link">
                <span class="drawer-link-text">Kebijakan Privasi</span>
                <span class="drawer-link-arrow" aria-hidden="true">&rarr;</span>
              </a>
            </li>
            <li>
              <button type="button" class="drawer-link drawer-promo-btn" data-action="show-promo-info">
                <span class="drawer-link-text">Promo & Kupon Eksklusif</span>
                <span class="promo-badge-pill">Diskon 10%</span>
              </button>
            </li>
          </ul>

          <div class="drawer-promo-card">
            <span class="promo-mini-tag">Kupon Spesial</span>
            <h4>Gunakan Kode: <strong>ROSELLE10</strong></h4>
            <p>Dapatkan potongan harga langsung 10% saat transaksi pembayaran di halaman Checkout.</p>
            <a href="shop.html" class="btn btn-primary" style="padding: 0.5rem 1.2rem; font-size: 0.82rem;">Lihat Katalog</a>
          </div>
        </nav>

        <div class="nav-drawer-footer">
          <p>&copy; ${new Date().getFullYear()} Rosellé &bull; <a href="privacy.html" class="footer-legal-link">Kebijakan Privasi</a></p>
        </div>
      </div>
    </div>

    <!-- MODAL DETAIL PRODUK -->
    <div class="modal-backdrop" id="productModal" data-layer role="dialog" aria-modal="true"
         aria-hidden="true" aria-labelledby="modalProductName">
      <div class="modal-content">
        <button type="button" class="modal-close" data-close="productModal" aria-label="Tutup detail produk">&times;</button>
        <div class="modal-image">
          <img id="modalProductImage" src="" alt="">
        </div>
        <div class="modal-body">
          <span class="modal-sku" id="modalProductSku">SKU: -</span>
          <h3 class="modal-title" id="modalProductName">Nama Produk</h3>
          <div class="modal-meta-row">
            <span><strong>Kategori:</strong> <span id="modalProductCategory">-</span></span>
            <span><strong>Warna:</strong> <span id="modalProductColor">-</span></span>
          </div>
          <p class="modal-price" id="modalProductPrice">Rp0</p>
          <div class="modal-stock-badge">
            <strong>Ketersediaan stok:</strong> <span id="modalProductStock">0</span> unit
          </div>
          <p class="modal-note" id="modalCartNote" hidden></p>

          <div class="modal-qty-control" role="group" aria-labelledby="modalQtyLabel">
            <span class="modal-qty-label" id="modalQtyLabel">Jumlah:</span>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" id="modalQtyMinus" data-action="modal-qty" data-delta="-1" aria-label="Kurangi jumlah">&minus;</button>
              <span class="qty-value" id="modalQtyValue" aria-live="polite">1</span>
              <button type="button" class="qty-btn" id="modalQtyPlus" data-action="modal-qty" data-delta="1" aria-label="Tambah jumlah">&plus;</button>
            </div>
            <span class="modal-subtotal" id="modalSubtotal"></span>
          </div>

          <button type="button" class="btn btn-primary" id="modalAddToCartBtn" data-action="modal-add">
            ${ICONS.bagSmall}
            <span id="modalAddLabel">Tambah ke Keranjang</span>
          </button>
        </div>
      </div>
    </div>

    <!-- LACI KERANJANG -->
    <div class="cart-drawer-backdrop" id="cartDrawerBackdrop" data-layer role="dialog" aria-modal="true"
         aria-hidden="true" aria-labelledby="cartTitle">
      <div class="cart-drawer" id="cartDrawer">
        <div class="cart-header">
          <div class="cart-title">
            <span id="cartTitle">Keranjang Belanja</span>
            <span class="cart-item-count-badge" id="cartHeaderBadge">0 item</span>
          </div>
          <button type="button" class="cart-close-btn" data-close="cartDrawerBackdrop" aria-label="Tutup keranjang">&times;</button>
        </div>

        <div class="cart-items-container" id="cartItemsContainer"></div>

        <div class="cart-footer" id="cartFooter">
          <div class="cart-summary-row">
            <span>Total kuantitas:</span>
            <strong id="cartSummaryTotalQty">0 barang</strong>
          </div>
          <div class="cart-summary-row total-row">
            <span>Total pembayaran:</span>
            <span class="cart-grand-total" id="cartSummaryGrandTotal">Rp0</span>
          </div>
          <button type="button" class="btn btn-primary btn-checkout" id="cartCheckoutBtn" data-action="open-checkout">
            Lanjut ke Pembayaran
          </button>
          <button type="button" class="btn-link cart-continue" data-close="cartDrawerBackdrop">Lanjut belanja</button>
        </div>
      </div>
    </div>

    <!-- OVERLAY PENCARIAN -->
    <div class="search-overlay" id="searchOverlay" data-layer role="dialog" aria-modal="true"
         aria-hidden="true" aria-labelledby="searchTitle">
      <div class="search-header">
        <h3 class="search-title" id="searchTitle">Cari Koleksi Rosellé</h3>
        <button type="button" class="cart-close-btn" data-close="searchOverlay" aria-label="Tutup pencarian">&times;</button>
      </div>

      <div class="search-input-box">
        <label class="sr-only" for="searchInputField">Cari produk</label>
        <input type="text" id="searchInputField" class="search-input" autocomplete="off"
               placeholder="Cari nama tas, kategori, warna, atau kode SKU"
               aria-controls="searchResultsList">
        <button type="button" class="search-clear-btn" id="searchClearBtn" aria-label="Bersihkan pencarian">&times;</button>
      </div>

      <div class="search-results-wrapper">
        <p class="search-count" id="searchCount" aria-live="polite"></p>
        <div class="search-results-list" id="searchResultsList"></div>
      </div>
    </div>

    <!-- WADAH NOTIFIKASI -->
    <div class="toast-region" id="toastRegion" aria-live="polite" aria-atomic="false"></div>
  `;
}

/* ----------------------------------------------------------------- MOUNT */
function mountSharedLayout() {
  const header = document.getElementById('siteHeader');
  const footer = document.getElementById('siteFooter');
  const overlays = document.getElementById('siteOverlays');

  if (header) header.innerHTML = buildHeaderHTML(getCurrentPage());
  if (footer) footer.innerHTML = buildFooterHTML();
  if (overlays) overlays.innerHTML = buildOverlaysHTML();
}

const IMAGE_PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460">' +
  '<rect width="400" height="460" fill="#ECE0D1"/>' +
  '<text x="50%" y="48%" text-anchor="middle" font-family="Georgia,serif" font-size="44" fill="#A77C60">Rosellé</text>' +
  '<text x="50%" y="58%" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#B98287">Gambar belum tersedia</text>' +
  '</svg>'
);

document.addEventListener('error', (event) => {
  const el = event.target;
  if (el && el.tagName === 'IMG' && el.dataset.fallbackApplied !== '1') {
    el.dataset.fallbackApplied = '1';
    el.src = IMAGE_PLACEHOLDER;
  }
}, true);

mountSharedLayout();
