/**
 * =========================================================================
 * KHUSUS HALAMAN KATALOG (shop.html)
 * Filter kategori + pencarian + pengurutan, disinkronkan ke URL:
 *   shop.html?category=Backpack&q=purple&sort=price-asc
 * Bergantung pada: products.js, components.js, cart.js
 * =========================================================================
 */
const SORT_OPTIONS = ['default', 'price-asc', 'price-desc', 'name-asc', 'name-desc'];
const DEFAULT_PAGE_TITLE = document.title;

const shopState = {
  category: 'ALL',
  searchQuery: '',
  sortBy: 'default'
};

/* ----------------------------------------------------------------- URL */
function readStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  const rawCategory = (params.get('category') || '').trim().toLowerCase();
  const matched = ROSELLE_CATEGORIES.find(category => category.toLowerCase() === rawCategory);

  shopState.category = matched || 'ALL';
  shopState.searchQuery = params.get('q') || '';
  shopState.sortBy = SORT_OPTIONS.includes(params.get('sort')) ? params.get('sort') : 'default';
}

function writeStateToURL() {
  try {
    const url = new URL(window.location.href);
    const setOrDelete = (key, value, emptyValue) => {
      if (value === emptyValue) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    };
    setOrDelete('category', shopState.category, 'ALL');
    setOrDelete('q', shopState.searchQuery.trim(), '');
    setOrDelete('sort', shopState.sortBy, 'default');
    window.history.replaceState({}, '', url);
  } catch (err) {
    // Diabaikan: beberapa lingkungan file:// tidak mengizinkan perubahan URL
  }
}

/* ---------------------------------------------------------------- DATA */
function getFilteredAndSortedProducts() {
  let result = [...ROSELLE_CATALOG];

  if (shopState.category !== 'ALL') {
    result = result.filter(product => product.category === shopState.category);
  }

  const q = shopState.searchQuery.trim().toLowerCase();
  if (q) {
    result = result.filter(product =>
      product.name.toLowerCase().includes(q) ||
      product.sku.toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q) ||
      product.color.toLowerCase().includes(q)
    );
  }

  switch (shopState.sortBy) {
    case 'price-asc':  result.sort((a, b) => a.price - b.price); break;
    case 'price-desc': result.sort((a, b) => b.price - a.price); break;
    case 'name-asc':   result.sort((a, b) => a.name.localeCompare(b.name, 'id')); break;
    case 'name-desc':  result.sort((a, b) => b.name.localeCompare(a.name, 'id')); break;
    default:           result.sort((a, b) => a.id - b.id); break;
  }
  return result;
}

/* ------------------------------------------------------------ RENDERING */
function createBoutiqueCardHTML(product) {
  const name = escapeHTML(product.name);
  const outOfStock = product.stock <= 0;

  return `
    <article class="boutique-card" data-sku="${product.sku}">
      <div class="boutique-card-media">
        <button type="button" class="image-trigger" data-action="view-product" data-sku="${product.sku}" aria-label="Lihat detail ${name}">
          <img src="${product.image}" alt="${name}" loading="lazy">
        </button>
        <button type="button" class="boutique-quickview-pill" data-action="view-product" data-sku="${product.sku}" tabindex="-1" aria-hidden="true">
          Quick View
        </button>
      </div>

      <div class="boutique-card-info">
        <span class="boutique-card-category">${escapeHTML(product.category)}</span>
        <h3 class="boutique-card-title">${name}</h3>
        <p class="boutique-card-color">Warna: <span>${escapeHTML(product.color)}</span></p>
        ${getStockNoteHTML(product)}
        <p class="boutique-card-price">${formatRupiah(product.price)}</p>

        <div class="boutique-card-actions">
          <button type="button" class="btn-boutique-detail" data-action="view-product" data-sku="${product.sku}">
            Lihat Detail
          </button>
          <button type="button" class="btn-boutique-cart" data-action="add-to-cart" data-sku="${product.sku}" ${outOfStock ? 'disabled' : ''}>
            ${outOfStock ? 'Stok Habis' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  `;
}

/** Tab kategori dibuat otomatis dari ROSELLE_CATEGORIES (lengkap dengan jumlah produk) */
function renderCategoryTabs() {
  const container = document.getElementById('shopCategoryTabs');
  if (!container) return;

  const tabs = [{ value: 'ALL', label: 'All Bags', count: ROSELLE_CATALOG.length }]
    .concat(ROSELLE_CATEGORIES.map(category => ({
      value: category,
      label: category,
      count: getProductsByCategory(category).length
    })));

  container.innerHTML = tabs.map(tab => `
    <button type="button" class="catalog-tab-btn" data-category="${escapeHTML(tab.value)}" aria-pressed="false">
      ${escapeHTML(tab.label)} <span class="tab-count">${tab.count}</span>
    </button>
  `).join('');
}

function syncControlsFromState() {
  const searchInput = document.getElementById('catalogSearchInput');
  const searchClear = document.getElementById('catalogSearchClear');
  const sortSelect = document.getElementById('catalogSortSelect');
  const breadcrumb = document.getElementById('breadcrumbCurrent');

  if (searchInput && searchInput.value !== shopState.searchQuery) searchInput.value = shopState.searchQuery;
  if (searchClear) searchClear.classList.toggle('visible', shopState.searchQuery.trim().length > 0);
  if (sortSelect) sortSelect.value = shopState.sortBy;

  document.querySelectorAll('#shopCategoryTabs .catalog-tab-btn').forEach(btn => {
    const isActive = btn.dataset.category === shopState.category;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  const categoryLabel = shopState.category === 'ALL' ? 'Our Collection' : shopState.category;
  if (breadcrumb) breadcrumb.textContent = categoryLabel;
  document.title = shopState.category === 'ALL'
    ? DEFAULT_PAGE_TITLE
    : `${shopState.category} | Rosellé`;
}

function renderCatalogPage() {
  const grid = document.getElementById('catalogProductsGrid');
  const resultCount = document.getElementById('catalogResultCount');
  const resetBtn = document.getElementById('catalogResetBtn');
  if (!grid) return;

  const products = getFilteredAndSortedProducts();
  const categoryLabel = shopState.category === 'ALL' ? 'All Bags' : shopState.category;

  if (resultCount) {
    resultCount.innerHTML =
      `Menampilkan <strong>${products.length}</strong> dari ${ROSELLE_CATALOG.length} koleksi &bull; <span>${escapeHTML(categoryLabel)}</span>`;
  }

  const isFiltered = shopState.category !== 'ALL' ||
    shopState.searchQuery.trim() !== '' ||
    shopState.sortBy !== 'default';
  if (resetBtn) resetBtn.hidden = !isFiltered;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty-state">
        <h3>Koleksi Tidak Ditemukan</h3>
        <p>
          Maaf, tidak ada tas yang cocok dengan kategori
          <strong>"${escapeHTML(categoryLabel)}"</strong>${shopState.searchQuery.trim()
            ? ` dan pencarian <strong>"${escapeHTML(shopState.searchQuery.trim())}"</strong>` : ''}.
        </p>
        <button type="button" class="btn btn-outline" data-shop-action="reset">Tampilkan Semua Koleksi</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(createBoutiqueCardHTML).join('');
}

function refreshShop() {
  syncControlsFromState();
  writeStateToURL();
  renderCatalogPage();
}

function resetCatalogFilters() {
  shopState.category = 'ALL';
  shopState.searchQuery = '';
  shopState.sortBy = 'default';
  refreshShop();
  showToast('Filter direset. Menampilkan seluruh koleksi.', { type: 'info', duration: 2500 });
}

/* ----------------------------------------------------------------- INIT */
function initShopPage() {
  renderCategoryTabs();
  readStateFromURL();
  syncControlsFromState();
  renderCatalogPage();

  const tabs = document.getElementById('shopCategoryTabs');
  const searchInput = document.getElementById('catalogSearchInput');
  const searchClear = document.getElementById('catalogSearchClear');
  const sortSelect = document.getElementById('catalogSortSelect');
  const resetBtn = document.getElementById('catalogResetBtn');
  const grid = document.getElementById('catalogProductsGrid');

  if (tabs) {
    tabs.addEventListener('click', (event) => {
      const btn = event.target.closest('.catalog-tab-btn');
      if (!btn) return;
      shopState.category = btn.dataset.category;
      refreshShop();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      shopState.searchQuery = event.target.value;
      refreshShop();
    });
    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && searchInput.value) {
        event.stopPropagation();
        shopState.searchQuery = '';
        refreshShop();
      }
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener('click', () => {
      shopState.searchQuery = '';
      refreshShop();
      searchInput.focus();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (event) => {
      shopState.sortBy = event.target.value;
      refreshShop();
    });
  }

  if (resetBtn) resetBtn.addEventListener('click', resetCatalogFilters);

  if (grid) {
    grid.addEventListener('click', (event) => {
      if (event.target.closest('[data-shop-action="reset"]')) resetCatalogFilters();
    });
  }

  // Tombol Back/Forward browser
  window.addEventListener('popstate', () => {
    readStateFromURL();
    syncControlsFromState();
    renderCatalogPage();
  });
}

document.addEventListener('DOMContentLoaded', initShopPage);
