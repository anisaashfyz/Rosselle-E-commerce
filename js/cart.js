/**
 * =========================================================================
 * LOGIKA BERSAMA (INDEX & SHOP)
 *  A. Layer (modal / laci / overlay): buka-tutup, fokus, tombol Escape
 *  B. Notifikasi toast (sukses / peringatan / galat / info + aksi "Urungkan")
 *  C. Keranjang belanja (localStorage 'roselle_cart_data')
 *  D. Modal detail produk
 *  E. Pencarian header
 *  F. Checkout (simulasi) dengan validasi formulir
 *  G. Event delegation & inisialisasi
 *  H. Hamburger drawer menu & logika privasi simulasi
 * =========================================================================
 */
const CART_STORAGE_KEY = 'roselle_cart_data';
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
  'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let cart = [];

/* ==========================================================================
   A. LAYER (MODAL / LACI / OVERLAY)
   ========================================================================== */
const layerStack = [];
const layerReturnFocus = {};
const layerGuards = {};      // layerId -> () => boolean (false = tidak boleh ditutup)
const layerCloseHooks = {};  // layerId -> () => void (dipanggil setelah ditutup)

function getFocusable(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
    .filter(el => el.getClientRects().length > 0);
}

function syncBodyScrollLock() {
  document.body.style.overflow = layerStack.length > 0 ? 'hidden' : '';
}

function isLayerOpen(id) {
  return layerStack.includes(id);
}

function openLayer(id, focusSelector) {
  const layer = document.getElementById(id);
  if (!layer || isLayerOpen(id)) return;

  layerReturnFocus[id] = document.activeElement;
  layer.classList.add('active');
  layer.setAttribute('aria-hidden', 'false');
  layerStack.push(id);
  syncBodyScrollLock();

  setTimeout(() => {
    const target = (focusSelector && layer.querySelector(focusSelector)) || getFocusable(layer)[0];
    if (target) target.focus();
  }, 60);
}

function closeLayer(id) {
  const layer = document.getElementById(id);
  if (!layer || !isLayerOpen(id)) return;

  const guard = layerGuards[id];
  if (guard && !guard()) return;

  layer.classList.remove('active');
  layer.setAttribute('aria-hidden', 'true');
  layerStack.splice(layerStack.indexOf(id), 1);
  syncBodyScrollLock();

  if (layerCloseHooks[id]) layerCloseHooks[id]();

  const previous = layerReturnFocus[id];
  if (previous && document.contains(previous) && typeof previous.focus === 'function') {
    previous.focus();
  }
}

function closeTopLayer() {
  if (layerStack.length === 0) return false;
  closeLayer(layerStack[layerStack.length - 1]);
  return true;
}

/** Menjaga fokus keyboard tetap di dalam layer teratas */
function trapFocus(event) {
  if (event.key !== 'Tab' || layerStack.length === 0) return;
  const layer = document.getElementById(layerStack[layerStack.length - 1]);
  if (!layer) return;
  const focusable = getFocusable(layer);
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  } else if (!layer.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  }
}

/* ==========================================================================
   B. NOTIFIKASI TOAST
   ========================================================================== */
/**
 * showToast(pesan, { type: 'success'|'info'|'warning'|'error',
 *                    duration, actionLabel, onAction })
 */
function showToast(message, options) {
  const opts = options || {};
  const type = opts.type || 'info';
  const duration = opts.duration || (opts.actionLabel ? 6500 : 3800);
  const region = document.getElementById('toastRegion');
  if (!region) return;

  const iconKey = { success: 'check', error: 'error', warning: 'warning', info: 'info' }[type] || 'info';

  const toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

  const icon = document.createElement('span');
  icon.className = 'toast-icon';
  icon.innerHTML = ICONS[iconKey];

  const text = document.createElement('span');
  text.className = 'toast-message';
  text.textContent = message;

  toast.append(icon, text);

  let timer = null;
  const dismiss = () => {
    clearTimeout(timer);
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  };

  if (opts.actionLabel && typeof opts.onAction === 'function') {
    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = 'toast-action';
    actionBtn.textContent = opts.actionLabel;
    actionBtn.addEventListener('click', () => {
      dismiss();
      opts.onAction();
    });
    toast.appendChild(actionBtn);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'Tutup notifikasi');
  closeBtn.innerHTML = '&times;';
  closeBtn.addEventListener('click', dismiss);
  toast.appendChild(closeBtn);

  region.appendChild(toast);
  while (region.children.length > 3) region.firstElementChild.remove();

  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));

  timer = setTimeout(dismiss, duration);
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => { timer = setTimeout(dismiss, 2000); });
}

/* ==========================================================================
   C. KERANJANG BELANJA
   ========================================================================== */
/** Membersihkan data keranjang dari localStorage (SKU tidak dikenal, qty tidak valid, melebihi stok) */
function sanitizeCart(raw) {
  if (!Array.isArray(raw)) return [];
  const merged = new Map();
  raw.forEach(item => {
    const product = item ? getProductBySku(item.sku) : null;
    const qty = Math.floor(Number(item && item.qty));
    if (!product || product.stock <= 0 || !Number.isFinite(qty) || qty < 1) return;
    merged.set(product.sku, Math.min(product.stock, (merged.get(product.sku) || 0) + qty));
  });
  return Array.from(merged, ([sku, qty]) => ({ sku, qty }));
}

function loadCart() {
  try {
    cart = sanitizeCart(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]'));
  } catch (err) {
    console.error('Gagal memuat keranjang dari localStorage:', err);
    cart = [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error('Gagal menyimpan keranjang ke localStorage:', err);
    showToast('Keranjang tidak dapat disimpan di perangkat ini. Item akan hilang saat halaman dimuat ulang.', { type: 'warning', duration: 6000 });
  }
  updateCartUI();
}

function getCartQty(sku) {
  const item = cart.find(entry => entry.sku === sku);
  return item ? item.qty : 0;
}

function getCartTotals() {
  let count = 0;
  let total = 0;
  cart.forEach(item => {
    const product = getProductBySku(item.sku);
    if (product) {
      count += item.qty;
      total += product.price * item.qty;
    }
  });
  return { count, total };
}

function triggerBadgeBump() {
  const badge = document.getElementById('cartBadgeCount');
  if (!badge) return;
  badge.classList.add('bump');
  setTimeout(() => badge.classList.remove('bump'), 250);
}

/** Umpan balik instan pada tombol "+ Keranjang" yang baru ditekan */
function flashAddedState(sku) {
  document.querySelectorAll(`[data-action="add-to-cart"][data-sku="${sku}"]`).forEach(btn => {
    if (btn.dataset.flashing === '1') return;
    btn.dataset.flashing = '1';
    const original = btn.innerHTML;
    btn.classList.add('is-added');
    btn.innerHTML = ICONS.check + ' Ditambahkan';
    setTimeout(() => {
      btn.innerHTML = original;
      btn.classList.remove('is-added');
      delete btn.dataset.flashing;
    }, 1400);
  });
}

/** @returns {boolean} true jika minimal 1 unit berhasil ditambahkan */
function addToCart(sku, quantity) {
  const qtyToAdd = quantity || 1;
  const product = getProductBySku(sku);
  if (!product) return false;

  if (product.stock <= 0) {
    showToast(`Maaf, "${product.name}" sedang habis.`, { type: 'error' });
    return false;
  }

  const currentQty = getCartQty(sku);
  const allowed = product.stock - currentQty;

  if (allowed <= 0) {
    showToast(`Jumlah "${product.name}" di keranjang sudah mencapai stok (${product.stock} unit).`, { type: 'warning' });
    return false;
  }

  const finalQty = Math.min(qtyToAdd, allowed);
  const existing = cart.find(item => item.sku === sku);
  if (existing) {
    existing.qty += finalQty;
  } else {
    cart.push({ sku, qty: finalQty });
  }

  saveCart();
  triggerBadgeBump();
  flashAddedState(sku);

  if (finalQty < qtyToAdd) {
    showToast(`Hanya ${finalQty} unit "${product.name}" yang ditambahkan karena stok terbatas.`, {
      type: 'warning', actionLabel: 'Lihat Keranjang', onAction: openCart
    });
  } else {
    showToast(`"${product.name}" ditambahkan ke keranjang.`, {
      type: 'success', actionLabel: 'Lihat Keranjang', onAction: openCart
    });
  }
  return true;
}

function updateCartItemQty(sku, delta) {
  const item = cart.find(entry => entry.sku === sku);
  const product = getProductBySku(sku);
  if (!item || !product) return;

  const newQty = item.qty + delta;
  if (newQty <= 0) {
    removeCartItem(sku);
    return;
  }
  if (newQty > product.stock) {
    showToast(`Stok "${product.name}" hanya ${product.stock} unit.`, { type: 'warning' });
    return;
  }
  item.qty = newQty;
  saveCart();
}

function removeCartItem(sku) {
  const index = cart.findIndex(item => item.sku === sku);
  if (index === -1) return;

  const removed = cart[index];
  const product = getProductBySku(sku);
  cart.splice(index, 1);
  saveCart();

  showToast(`"${product ? product.name : 'Produk'}" dihapus dari keranjang.`, {
    type: 'info',
    actionLabel: 'Urungkan',
    onAction: () => restoreCartItem(removed, index)
  });
}

function restoreCartItem(removed, index) {
  const product = getProductBySku(removed.sku);
  if (!product) return;

  const existing = cart.find(item => item.sku === removed.sku);
  if (existing) {
    existing.qty = Math.min(product.stock, existing.qty + removed.qty);
  } else {
    cart.splice(Math.min(index, cart.length), 0, { sku: removed.sku, qty: Math.min(product.stock, removed.qty) });
  }
  saveCart();
  showToast(`"${product.name}" dikembalikan ke keranjang.`, { type: 'success' });
}

function openCart() {
  openLayer('cartDrawerBackdrop', '.cart-close-btn');
}

function closeCart() {
  closeLayer('cartDrawerBackdrop');
}

/** Tombol "Mulai Belanja" / "Lanjut Belanja": aman dipanggil dari halaman mana pun */
function startShopping() {
  closeLayer('checkoutModal');
  closeLayer('cartDrawerBackdrop');
  const catalogTarget = document.getElementById('shopPageCatalog');
  if (catalogTarget) {
    catalogTarget.scrollIntoView({ behavior: 'smooth' });
  } else {
    window.location.href = 'shop.html';
  }
}

function updateCartUI() {
  const badge = document.getElementById('cartBadgeCount');
  const headerBadge = document.getElementById('cartHeaderBadge');
  const cartButton = document.getElementById('openCartBtn');
  const container = document.getElementById('cartItemsContainer');
  const footer = document.getElementById('cartFooter');
  const summaryTotalQty = document.getElementById('cartSummaryTotalQty');
  const summaryGrandTotal = document.getElementById('cartSummaryGrandTotal');
  if (!container) return;

  const { count, total } = getCartTotals();

  if (badge) {
    badge.textContent = count;
    badge.hidden = count === 0;
  }
  if (headerBadge) headerBadge.textContent = `${count} item`;
  if (cartButton) {
    cartButton.setAttribute('aria-label', count > 0
      ? `Buka keranjang belanja, ${count} item`
      : 'Buka keranjang belanja');
  }

  if (count === 0) {
    container.innerHTML = `
      <div class="cart-empty-view">
        ${ICONS.bagLarge}
        <h4>Keranjang Anda Kosong</h4>
        <p>Jelajahi koleksi tas eksklusif Rosellé dan temukan gaya favorit Anda sekarang.</p>
        <button type="button" class="btn btn-primary" data-action="start-shopping">Mulai Belanja</button>
      </div>
    `;
    if (footer) footer.style.display = 'none';
  } else {
    if (footer) footer.style.display = 'block';
    if (summaryTotalQty) summaryTotalQty.textContent = `${count} barang`;
    if (summaryGrandTotal) summaryGrandTotal.textContent = formatRupiah(total);

    container.innerHTML = cart.map(item => {
      const product = getProductBySku(item.sku);
      if (!product) return '';
      const name = escapeHTML(product.name);
      const isMax = item.qty >= product.stock;

      return `
        <div class="cart-item">
          <div class="cart-item-image">
            <img src="${product.image}" alt="${name}">
          </div>
          <div class="cart-item-info">
            <h5 class="cart-item-name">${name}</h5>
            <span class="cart-item-color">Warna: ${escapeHTML(product.color)}</span>
            <span class="cart-item-price">${formatRupiah(product.price)} &times; ${item.qty} = <strong>${formatRupiah(product.price * item.qty)}</strong></span>
            ${isMax ? '<span class="cart-item-limit">Batas stok tercapai</span>' : ''}
          </div>
          <div class="cart-item-actions">
            <button type="button" class="cart-remove-btn" data-action="cart-remove" data-sku="${product.sku}" aria-label="Hapus ${name} dari keranjang">
              ${ICONS.trash} Hapus
            </button>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-action="cart-qty" data-sku="${product.sku}" data-delta="-1" aria-label="Kurangi jumlah ${name}">&minus;</button>
              <span class="qty-value">${item.qty}</span>
              <button type="button" class="qty-btn" data-action="cart-qty" data-sku="${product.sku}" data-delta="1" ${isMax ? 'disabled' : ''} aria-label="Tambah jumlah ${name}">&plus;</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  refreshProductModal();
  syncCheckoutWithCart();
}

/* ==========================================================================
   D. MODAL DETAIL PRODUK
   ========================================================================== */
let currentModalSku = null;
let currentModalQty = 1;

function openProductModal(sku) {
  const product = getProductBySku(sku);
  if (!product) return;

  currentModalSku = sku;
  currentModalQty = 1;

  const img = document.getElementById('modalProductImage');
  if (img) {
    delete img.dataset.fallbackApplied;
    img.src = product.image;
    img.alt = product.name;
  }

  const setTxt = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setTxt('modalProductSku', `SKU: ${product.sku}`);
  setTxt('modalProductName', product.name);
  setTxt('modalProductCategory', product.category);
  setTxt('modalProductColor', product.color);
  setTxt('modalProductPrice', formatRupiah(product.price));
  setTxt('modalProductStock', product.stock);

  // Suntikkan / Perbarui Deskripsi & Spesifikasi Produk
  const modalBody = document.querySelector('.modal-body');
  if (modalBody) {
    let extraWrap = document.getElementById('modalProductDetailsWrap');
    if (!extraWrap) {
      extraWrap = document.createElement('div');
      extraWrap.id = 'modalProductDetailsWrap';
      extraWrap.className = 'modal-product-details-wrap';
      // Sisipkan tepat di atas kontrol kuantitas
      const qtyControl = modalBody.querySelector('.modal-qty-control') || modalBody.querySelector('#modalAddToCartBtn');
      if (qtyControl) {
        modalBody.insertBefore(extraWrap, qtyControl);
      } else {
        modalBody.appendChild(extraWrap);
      }
    }

    // Render HTML Deskripsi, Spesifikasi Grid, dan Jaminan Retur
    const specsHTML = Array.isArray(product.specs)
      ? product.specs.map(s => `
          <div class="modal-spec-item">
            <span class="spec-label">${escapeHTML(s.label)}</span>
            <strong class="spec-value">${escapeHTML(s.value)}</strong>
          </div>
        `).join('')
      : '';

    extraWrap.innerHTML = `
      <div class="modal-section-block">
        <h4 class="modal-subheading">Tentang Produk</h4>
        <p class="modal-description-text">${escapeHTML(product.description || 'Koleksi tas istimewa dari Rosellé.')}</p>
      </div>

      ${specsHTML ? `
        <div class="modal-section-block">
          <h4 class="modal-subheading">Spesifikasi Detail</h4>
          <div class="modal-specs-grid">
            ${specsHTML}
          </div>
        </div>
      ` : ''}

      <div class="modal-trust-pill">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        </svg>
        <span>Jaminan 100% Original &bull; Garansi Retur 7 Hari Rosellé</span>
      </div>
    `;
  }

  refreshProductModal();
  openLayer('productModal', '.modal-close');
}

/** Menyinkronkan tampilan modal (jumlah, subtotal, tombol) dengan isi keranjang & stok */
function refreshProductModal() {
  if (!currentModalSku) return;
  const product = getProductBySku(currentModalSku);
  if (!product) return;

  const inCart = getCartQty(product.sku);
  const maxAddable = Math.max(0, product.stock - inCart);
  currentModalQty = Math.min(Math.max(currentModalQty, 1), Math.max(maxAddable, 1));

  const qtyValue = document.getElementById('modalQtyValue');
  const minusBtn = document.getElementById('modalQtyMinus');
  const plusBtn = document.getElementById('modalQtyPlus');
  const addBtn = document.getElementById('modalAddToCartBtn');
  const addLabel = document.getElementById('modalAddLabel');
  const subtotal = document.getElementById('modalSubtotal');
  const note = document.getElementById('modalCartNote');

  qtyValue.textContent = currentModalQty;
  subtotal.textContent = maxAddable > 0 ? `Subtotal: ${formatRupiah(product.price * currentModalQty)}` : '';

  minusBtn.disabled = maxAddable <= 0 || currentModalQty <= 1;
  plusBtn.disabled = maxAddable <= 0 || currentModalQty >= maxAddable;

  if (product.stock <= 0) {
    addBtn.disabled = true;
    addLabel.textContent = 'Stok Habis';
    note.hidden = false;
    note.textContent = 'Produk ini sedang tidak tersedia.';
  } else if (maxAddable <= 0) {
    addBtn.disabled = true;
    addLabel.textContent = 'Stok di Keranjang Sudah Maksimal';
    note.hidden = false;
    note.textContent = `Seluruh stok (${product.stock} unit) sudah ada di keranjang Anda.`;
  } else {
    addBtn.disabled = false;
    addLabel.textContent = 'Tambah ke Keranjang';
    if (inCart > 0) {
      note.hidden = false;
      note.textContent = `Sudah ada ${inCart} unit di keranjang. Anda masih bisa menambah maksimal ${maxAddable} unit.`;
    } else if (isLowStock(product)) {
      note.hidden = false;
      note.textContent = `Stok terbatas: sisa ${product.stock} unit.`;
    } else {
      note.hidden = true;
      note.textContent = '';
    }
  }
}

function changeModalQty(delta) {
  currentModalQty += delta;
  refreshProductModal();
}

layerCloseHooks.productModal = () => { currentModalSku = null; };

/* ==========================================================================
   E. PENCARIAN HEADER
   ========================================================================== */
function buildSearchHintHTML() {
  const chips = ROSELLE_CATEGORIES.map(category =>
    `<a class="chip" href="shop.html?category=${encodeURIComponent(category)}">${escapeHTML(category)}</a>`
  ).join('');
  return `
    <p class="search-hint">Mulai mengetik untuk menemukan tas idaman Anda, atau telusuri kategori:</p>
    <div class="search-chips">${chips}</div>
  `;
}

function openSearch() {
  const list = document.getElementById('searchResultsList');
  if (list && !list.innerHTML.trim()) list.innerHTML = buildSearchHintHTML();
  openLayer('searchOverlay', '#searchInputField');
}

function resetSearch() {
  const input = document.getElementById('searchInputField');
  const clearBtn = document.getElementById('searchClearBtn');
  const list = document.getElementById('searchResultsList');
  const count = document.getElementById('searchCount');
  if (input) input.value = '';
  if (clearBtn) clearBtn.classList.remove('visible');
  if (count) count.textContent = '';
  if (list) list.innerHTML = buildSearchHintHTML();
}

layerCloseHooks.searchOverlay = resetSearch;

function searchProducts(query) {
  const q = query.toLowerCase();
  return ROSELLE_CATALOG.filter(product =>
    product.name.toLowerCase().includes(q) ||
    product.sku.toLowerCase().includes(q) ||
    product.category.toLowerCase().includes(q) ||
    product.color.toLowerCase().includes(q)
  );
}

function handleGlobalSearchInput(query) {
  const list = document.getElementById('searchResultsList');
  const count = document.getElementById('searchCount');
  if (!list) return;

  if (!query) {
    list.innerHTML = buildSearchHintHTML();
    if (count) count.textContent = '';
    return;
  }

  const results = searchProducts(query);

  if (results.length === 0) {
    if (count) count.textContent = 'Tidak ada hasil.';
    list.innerHTML = `
      <div class="empty-state search-empty">
        <h3>Tidak Ada Hasil</h3>
        <p>Tidak ditemukan produk yang cocok dengan "${escapeHTML(query)}". Coba kata kunci lain atau telusuri kategori:</p>
        <div class="search-chips">
          ${ROSELLE_CATEGORIES.map(category =>
            `<a class="chip" href="shop.html?category=${encodeURIComponent(category)}">${escapeHTML(category)}</a>`
          ).join('')}
        </div>
      </div>
    `;
    return;
  }

  if (count) count.textContent = `${results.length} produk ditemukan. Tekan Enter untuk membuka hasil pertama.`;

  list.innerHTML = results.map(product => `
    <button type="button" class="search-result-item" data-action="search-pick" data-sku="${product.sku}">
      <span class="search-result-thumb"><img src="${product.image}" alt=""></span>
      <span class="search-result-info">
        <span class="search-result-name">${escapeHTML(product.name)}</span>
        <span class="search-result-meta">SKU: ${product.sku} &bull; ${escapeHTML(product.category)} &bull; Warna: ${escapeHTML(product.color)}</span>
      </span>
      <span class="search-result-price">${formatRupiah(product.price)}</span>
    </button>
  `).join('');
}

/* ==========================================================================
   F. CHECKOUT (SIMULASI)
   ========================================================================== */
let isProcessingOrder = false;
let checkoutStage = 'form'; // 'form' | 'success'

layerGuards.checkoutModal = () => {
  if (isProcessingOrder) {
    showToast('Pembayaran sedang diproses, mohon tunggu sebentar.', { type: 'info', duration: 2500 });
    return false;
  }
  return true;
};

const CHECKOUT_RULES = {
  fullName: value => value.trim().length >= 3
    ? '' : 'Masukkan nama lengkap minimal 3 karakter.',
  phone: value => /^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(value.replace(/[\s-]/g, ''))
    ? '' : 'Masukkan nomor HP yang valid, contoh: 0812 3456 7890.',
  address: value => value.trim().length >= 10
    ? '' : 'Alamat terlalu singkat. Tulis jalan, nomor, kecamatan, dan kota (minimal 10 karakter).'
};

const CHECKOUT_FIELD_IDS = {
  fullName: 'checkoutFullName',
  phone: 'checkoutPhone',
  address: 'checkoutAddress'
};

function setFieldError(name, message) {
  const input = document.getElementById(CHECKOUT_FIELD_IDS[name]);
  const error = document.getElementById('err-' + name);
  if (!input || !error) return;
  error.textContent = message;
  input.classList.toggle('input-invalid', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validateCheckoutField(name) {
  const input = document.getElementById(CHECKOUT_FIELD_IDS[name]);
  if (!input) return true;
  const message = CHECKOUT_RULES[name](input.value);
  setFieldError(name, message);
  return message === '';
}

function validateCheckoutForm() {
  let firstInvalid = null;
  Object.keys(CHECKOUT_RULES).forEach(name => {
    if (!validateCheckoutField(name) && !firstInvalid) {
      firstInvalid = document.getElementById(CHECKOUT_FIELD_IDS[name]);
    }
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function renderCheckoutSummary() {
  const summary = document.getElementById('checkoutSummary');
  const submitBtn = document.getElementById('checkoutSubmitBtn');
  if (!summary) return;

  const { count, total } = getCartTotals();

  const lines = cart.map(item => {
    const product = getProductBySku(item.sku);
    if (!product) return '';
    return `
      <li class="summary-item">
        <img src="${product.image}" alt="">
        <span class="summary-item-name">${escapeHTML(product.name)}<small>${item.qty} &times; ${formatRupiah(product.price)}</small></span>
        <span class="summary-item-total">${formatRupiah(product.price * item.qty)}</span>
      </li>
    `;
  }).join('');

  summary.innerHTML = `
    <h4>Ringkasan Pesanan</h4>
    <ul class="summary-list">${lines}</ul>
    <div class="summary-line"><span>Jumlah barang</span><span>${count}</span></div>
    <div class="summary-line summary-total"><span>Total</span><strong>${formatRupiah(total)}</strong></div>
  `;

  if (submitBtn && !isProcessingOrder) {
    submitBtn.textContent = `Bayar Sekarang \u2022 ${formatRupiah(total)}`;
  }
}

function resetCheckoutView() {
  const form = document.getElementById('checkoutForm');
  const submitBtn = document.getElementById('checkoutSubmitBtn');
  document.getElementById('checkoutFormView').hidden = false;
  document.getElementById('checkoutSuccessView').hidden = true;
  checkoutStage = 'form';
  isProcessingOrder = false;

  Object.keys(CHECKOUT_FIELD_IDS).forEach(name => setFieldError(name, ''));
  if (form) {
    form.querySelectorAll('input, textarea').forEach(el => { el.disabled = false; });
  }
  if (submitBtn) submitBtn.disabled = false;
}

function openCheckout() {
  if (cart.length === 0) {
    showToast('Keranjang masih kosong. Tambahkan produk terlebih dahulu.', { type: 'warning' });
    return;
  }
  // Tutup laci keranjang terlebih dahulu
  closeLayer('cartDrawerBackdrop');
  // Pindah ke halaman pembayaran
  window.location.href = 'checkout.html';
}

/** Dipanggil setiap isi keranjang berubah (mis. dari tab lain) */
function syncCheckoutWithCart() {
  if (!isLayerOpen('checkoutModal') || checkoutStage !== 'form' || isProcessingOrder) return;
  if (cart.length === 0) {
    closeLayer('checkoutModal');
    showToast('Keranjang kosong, checkout dibatalkan.', { type: 'info' });
    return;
  }
  renderCheckoutSummary();
}

function generateOrderId() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const datePart = `${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RSL-${datePart}-${randomPart}`;
}

function renderOrderSuccess(order) {
  const view = document.getElementById('checkoutSuccessView');
  const items = order.items.map(item => `
    <li><span>${escapeHTML(item.name)} &times; ${item.qty}</span><span>${formatRupiah(item.subtotal)}</span></li>
  `).join('');

  view.innerHTML = `
    <div class="order-success">
      <div class="order-success-icon">${ICONS.checkLarge}</div>
      <h3 class="checkout-title" id="orderSuccessTitle" tabindex="-1">Pesanan Berhasil Dibuat</h3>
      <p>Terima kasih, ${escapeHTML(order.name)}. Nomor pesanan Anda:</p>
      <p class="order-id">${order.id}</p>
      <ul class="order-items">${items}</ul>
      <div class="summary-line summary-total"><span>Total dibayar</span><strong>${formatRupiah(order.total)}</strong></div>
      <p class="order-meta">Metode pembayaran: ${escapeHTML(order.payment)}</p>
      <p class="checkout-note">Ini adalah simulasi. Tidak ada pembayaran atau pengiriman nyata yang dilakukan.</p>
      <div class="order-actions">
        <button type="button" class="btn btn-primary" data-action="start-shopping">Lanjut Belanja</button>
        <button type="button" class="btn btn-outline" data-close="checkoutModal">Tutup</button>
      </div>
    </div>
  `;
  document.getElementById('checkoutFormView').hidden = true;
  view.hidden = false;
  const title = document.getElementById('orderSuccessTitle');
  if (title) title.focus();
}

function processOrder() {
  const form = document.getElementById('checkoutForm');
  const submitBtn = document.getElementById('checkoutSubmitBtn');

  const snapshot = {
    id: generateOrderId(),
    name: document.getElementById('checkoutFullName').value.trim(),
    payment: (form.querySelector('input[name="payment"]:checked') || {}).value || '-',
    total: getCartTotals().total,
    items: cart.map(item => {
      const product = getProductBySku(item.sku);
      return product ? { name: product.name, qty: item.qty, subtotal: product.price * item.qty } : null;
    }).filter(Boolean)
  };

  isProcessingOrder = true;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Memproses pembayaran\u2026';
  form.querySelectorAll('input, textarea').forEach(el => { el.disabled = true; });

  setTimeout(() => {
    cart = [];
    checkoutStage = 'success';
    isProcessingOrder = false;
    saveCart();
    renderOrderSuccess(snapshot);
    showToast(`Pembayaran berhasil! Pesanan ${snapshot.id} sedang diproses.`, { type: 'success', duration: 6500 });
  }, 1500);
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  if (isProcessingOrder) return;

  if (cart.length === 0) {
    showToast('Keranjang masih kosong.', { type: 'warning' });
    return;
  }
  if (!validateCheckoutForm()) {
    showToast('Periksa kembali data pesanan Anda. Ada kolom yang belum benar.', { type: 'error' });
    return;
  }
  processOrder();
}

/* ==========================================================================
   G. EVENT DELEGATION & INISIALISASI
   ========================================================================== */
function setNavOpen(open) {
  const nav = document.getElementById('navMenu');
  const toggle = document.getElementById('mobileToggle');
  if (!nav || !toggle) return;
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  toggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  toggle.innerHTML = open ? ICONS.closeX : ICONS.menu;
}

function handleAction(action, el) {
  switch (action) {
    case 'view-product':   openProductModal(el.dataset.sku); break;
    case 'add-to-cart':    addToCart(el.dataset.sku, 1); break;
    case 'cart-qty':       updateCartItemQty(el.dataset.sku, Number(el.dataset.delta)); break;
    case 'cart-remove':    removeCartItem(el.dataset.sku); break;
    case 'modal-qty':      changeModalQty(Number(el.dataset.delta)); break;
    case 'modal-add':
      if (currentModalSku && addToCart(currentModalSku, currentModalQty)) closeLayer('productModal');
      break;
    case 'open-cart':      openCart(); break;
    case 'open-search':    setNavOpen(false); openSearch(); break;
    case 'open-checkout':  openCheckout(); break;
    case 'search-pick':
      closeLayer('searchOverlay');
      openProductModal(el.dataset.sku);
      break;
    case 'start-shopping': startShopping(); break;
    case 'toggle-nav':
      setNavOpen(!document.getElementById('navMenu').classList.contains('open'));
      break;

    /* Aksi Baru: Drawer Menu Garis 3 & Reset Data Simulasi */
    case 'open-nav-drawer':
      openLayer('navDrawerBackdrop', '.nav-drawer-close');
      break;
    case 'close-nav-drawer':
      closeLayer('navDrawerBackdrop');
      break;
    case 'show-promo-info':
      closeLayer('navDrawerBackdrop');
      showToast('Kupon ROSELLE10 aktif! Dapatkan potongan 10% di halaman Checkout.', { type: 'success' });
      break;
    case 'reset-simulation-data':
      if (confirm('Apakah Anda yakin ingin membersihkan data keranjang belanja dan preferensi simulasi di peramban ini?')) {
        try {
          localStorage.removeItem(CART_STORAGE_KEY);
          cart = [];
          updateCartUI();
          showToast('Data simulasi keranjang belanja berhasil dibersihkan!', { type: 'success' });
        } catch (err) {
          console.error('Gagal membersihkan data simulasi:', err);
        }
      }
      break;

    default: break;
  }
}

function initSharedUI() {
  // Satu pendengar klik untuk semua tombol ber-atribut data-action / data-close
  document.addEventListener('click', (event) => {
    const closer = event.target.closest('[data-close]');
    if (closer) {
      closeLayer(closer.dataset.close);
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (actionEl) {
      handleAction(actionEl.dataset.action, actionEl);
      return;
    }

    // Klik pada area gelap di luar kotak dialog = tutup layer
    const layer = event.target.closest('[data-layer]');
    if (layer && event.target === layer) {
      closeLayer(layer.id);
      return;
    }

    // Klik di luar menu navigasi mobile = tutup menu
    const nav = document.getElementById('navMenu');
    if (nav && nav.classList.contains('open') &&
        !event.target.closest('#navMenu') && !event.target.closest('#mobileToggle')) {
      setNavOpen(false);
    }
    if (event.target.closest('#navMenu a')) setNavOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    trapFocus(event);

    if (event.key === 'Escape') {
      if (closeTopLayer()) return;
      const nav = document.getElementById('navMenu');
      if (nav && nav.classList.contains('open')) {
        setNavOpen(false);
        const toggle = document.getElementById('mobileToggle');
        if (toggle) toggle.focus();
      }
      return;
    }

    // Pintasan: "/" membuka pencarian (efisiensi bagi pengguna mahir)
    if (event.key === '/' && layerStack.length === 0 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const editable = document.activeElement && document.activeElement.isContentEditable;
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) && !editable) {
        event.preventDefault();
        openSearch();
      }
    }
  });

  // Pencarian header
  const searchInput = document.getElementById('searchInputField');
  const searchClear = document.getElementById('searchClearBtn');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      const query = event.target.value.trim();
      if (searchClear) searchClear.classList.toggle('visible', query.length > 0);
      handleGlobalSearchInput(query);
    });
    searchInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      const first = document.querySelector('#searchResultsList .search-result-item');
      if (first) {
        event.preventDefault();
        closeLayer('searchOverlay');
        openProductModal(first.dataset.sku);
      }
    });
  }
  if (searchClear && searchInput) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchClear.classList.remove('visible');
      searchInput.focus();
      handleGlobalSearchInput('');
    });
  }

  // Hubungkan tombol "Lanjut ke Pembayaran" di dalam keranjang
  const cartCheckoutBtn = document.getElementById('cartCheckoutBtn');
  if (cartCheckoutBtn) {
    cartCheckoutBtn.addEventListener('click', openCheckout);
  }

  // Formulir checkout
  const checkoutForm = document.getElementById('checkoutForm');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
    checkoutForm.addEventListener('focusout', (event) => {
      const name = event.target && event.target.name;
      if (CHECKOUT_RULES[name]) validateCheckoutField(name);
    });
    checkoutForm.addEventListener('input', (event) => {
      const name = event.target && event.target.name;
      // Setelah kolom pernah salah, hilangkan pesan error begitu isiannya sudah benar
      if (CHECKOUT_RULES[name] && event.target.classList.contains('input-invalid')) {
        validateCheckoutField(name);
      }
    });
  }

  // Sinkronisasi keranjang antar tab/halaman
  window.addEventListener('storage', (event) => {
    if (event.key === CART_STORAGE_KEY) {
      loadCart();
      updateCartUI();
    }
  });

  // Menu mobile otomatis tertutup saat layar melebar
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) setNavOpen(false);
  });
}

function bootstrapSharedUI() {
  initSharedUI();
  loadCart();
  updateCartUI();
  resetSearch();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapSharedUI);
} else {
  bootstrapSharedUI();
}

/* ==========================================================================
   H. HAMBURGER DRAWER MENU & LOGIKA PRIVASI SIMULASI
   ========================================================================== */

function openNavDrawer() {
  openLayer('navDrawerBackdrop', '.nav-drawer-close');
}

function closeNavDrawer() {
  closeLayer('navDrawerBackdrop');
}

// Hubungkan Listener Drawer & Tombol Reset Privasi
document.addEventListener('DOMContentLoaded', () => {
  // Tombol Buka Hamburger Drawer
  const openDrawerBtn = document.getElementById('openNavDrawerBtn');
  if (openDrawerBtn) {
    openDrawerBtn.addEventListener('click', openNavDrawer);
  }

  // Tombol Tutup Hamburger Drawer
  const closeDrawerBtn = document.getElementById('closeNavDrawerBtn');
  if (closeDrawerBtn) {
    closeDrawerBtn.addEventListener('click', closeNavDrawer);
  }

  // Klik di luar Drawer untuk Menutup
  const drawerBackdrop = document.getElementById('navDrawerBackdrop');
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === drawerBackdrop) closeNavDrawer();
    });
  }

  // Promo Banner Shortcut dalam Drawer
  const promoTrigger = document.getElementById('drawerPromoTrigger');
  if (promoTrigger) {
    promoTrigger.addEventListener('click', () => {
      closeNavDrawer();
      showToast('Kupon ROSELLE10 aktif! Dapatkan diskon 10% di halaman Checkout.', { type: 'success' });
    });
  }

  // Tombol Reset Data Simulasi pada privacy.html
  const btnResetData = document.getElementById('btnResetSimulationData');
  if (btnResetData) {
    btnResetData.addEventListener('click', () => {
      if (confirm('Apakah Anda yakin ingin mengosongkan data keranjang belanja dan riwayat simulasi di peramban ini?')) {
        try {
          localStorage.removeItem('roselle_cart_data');
          cart = [];
          if (typeof updateCartUI === 'function') updateCartUI();
          showToast('Data simulasi keranjang berhasil dibersihkan!', { type: 'success' });
        } catch (err) {
          console.error('Gagal mereset data lokal:', err);
        }
      }
    });
  }

  // Dukungan tombol Escape untuk menutup Drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const drawer = document.getElementById('navDrawerBackdrop');
      if (drawer && drawer.classList.contains('active')) {
        closeNavDrawer();
      }
    }
  });
});
