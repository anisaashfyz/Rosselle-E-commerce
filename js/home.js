/**
 * =========================================================================
 * KHUSUS BERANDA (index.html)
 * Bergantung pada: products.js, components.js, cart.js
 * =========================================================================
 */

function createProductCardHTML(product) {
  const name = escapeHTML(product.name);
  const outOfStock = product.stock <= 0;

  return `
    <article class="product-card" data-sku="${product.sku}">
      <div class="product-image-wrap">
        <span class="product-color-badge">${escapeHTML(product.color)}</span>
        <span class="product-category-tag">${escapeHTML(product.category)}</span>
        <button type="button" class="image-trigger" data-action="view-product" data-sku="${product.sku}" aria-label="Lihat detail ${name}">
          <img src="${product.image}" alt="${name}" loading="lazy">
        </button>
      </div>
      <div class="product-body">
        <h3 class="product-name">${name}</h3>
        <p class="product-meta">SKU: ${product.sku}</p>
        ${getStockNoteHTML(product)}
        <p class="product-price">${formatRupiah(product.price)}</p>
        <div class="product-card-actions">
          <button type="button" class="btn-card-action btn-card-view" data-action="view-product" data-sku="${product.sku}">
            Lihat Produk
          </button>
          <button type="button" class="btn-card-action btn-card-cart" data-action="add-to-cart" data-sku="${product.sku}" ${outOfStock ? 'disabled' : ''}>
            ${outOfStock ? 'Stok Habis' : ICONS.bagSmall + ' + Keranjang'}
          </button>
        </div>
      </div>
    </article>
  `;
}

/** Kartu kategori dibuat otomatis dari ROSELLE_CATEGORIES (+ jumlah produk) */
function renderCategoryCards() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;

  grid.innerHTML = ROSELLE_CATEGORIES.map(category => {
    const count = getProductsByCategory(category).length;
    const label = escapeHTML(category);
    return `
      <a href="shop.html?category=${encodeURIComponent(category)}" class="category-card">
        <div class="category-image-wrap">
          <img src="${CATEGORY_IMAGES[category] || ''}" alt="" loading="lazy">
        </div>
        <div class="category-info">
          <h3 class="category-title">${label}</h3>
          <span class="category-count">${count} produk</span>
        </div>
      </a>
    `;
  }).join('');
}

function renderFeaturedProducts() {
  const container = document.getElementById('featuredProductsContainer');
  if (!container) return;
  container.innerHTML = ROSELLE_CATALOG
    .filter(product => product.isFeatured)
    .map(createProductCardHTML)
    .join('');
}

/** Cuplikan produk lain (bukan unggulan) + tombol menuju katalog lengkap */
function renderPreviewProducts() {
  const container = document.getElementById('previewProductsContainer');
  if (!container) return;

  const preview = ROSELLE_CATALOG
    .filter(product => !product.isFeatured)
    .slice(0, SITE_CONFIG.homePreviewCount);

  container.innerHTML = preview.map(createProductCardHTML).join('');

  const viewAll = document.getElementById('viewAllCatalogLabel');
  if (viewAll) viewAll.textContent = `Lihat Semua Koleksi (${ROSELLE_CATALOG.length})`;
}

document.addEventListener('DOMContentLoaded', () => {
  renderCategoryCards();
  renderFeaturedProducts();
  renderPreviewProducts();
});

/**
 * =========================================================================
 * INTERAKSI LENCANA PROMO DISKON 10% (HERO BADGE)
 * =========================================================================
 */
function initHeroPromoBadge() {
  const promoBadge = document.getElementById('heroPromoBadge');
  if (!promoBadge) return;

  promoBadge.addEventListener('click', () => {
    const voucherCode = 'ROSELLE10';

    // 1. Salin kode ke Clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(voucherCode).catch(() => {});
    }

    // 2. Tampilkan Feedback Notifikasi Toast
    if (typeof showToast === 'function') {
      showToast(`Kupon ${voucherCode} berhasil disalin! Dapatkan diskon 10% di halaman Checkout.`, {
        type: 'success',
        duration: 5500,
        actionLabel: 'Belanja Sekarang',
        onAction: () => {
          window.location.href = 'shop.html';
        }
      });
    }

    // 3. Animasi ketukan umpan balik visual
    const hint = promoBadge.querySelector('.badge-tap-hint');
    if (hint) {
      const origText = hint.textContent;
      hint.textContent = 'Tersalin! ✓';
      hint.style.backgroundColor = '#2E7D32';
      setTimeout(() => {
        hint.textContent = origText;
        hint.style.backgroundColor = '';
      }, 2200);
    }
  });
}

// Jalankan saat DOM siap
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroPromoBadge);
} else {
  initHeroPromoBadge();
}
