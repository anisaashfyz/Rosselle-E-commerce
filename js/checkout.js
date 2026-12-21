/**
 * =========================================================================
 * LOGIKA PEMBAYARAN & CHECKOUT (checkout.html)
 * Menggunakan data produk dari js/products.js dan keranjang dari js/cart.js
 * =========================================================================
 */

// Konstanta Biaya Transparan Rosellé
const PACKAGING_FEE = 10000;      // Kemasan Eksklusif Box + Dustbag
const PROTECTION_FEE = 5000;     // Asuransi / Proteksi Ekstra
const PPN_RATE = 0.11;           // Pajak PPN Indonesia 11%

// State Checkout
const checkoutState = {
  address: {
    name: 'Citra Kirana',
    phone: '081234567890',
    region: 'Jabodetabek',
    shippingCost: 15000,
    postal: '12190',
    fullAddress: 'Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12190',
    notes: 'Titipkan di pos satpam jika tidak ada orang.'
  },
  isProtectionActive: true,
  courierType: 'regular',        // regular | express
  paymentMethod: 'qris',         // qris | va | ewallet | cod
  voucher: null                  // { code, discountAmount, type }
};

// Database Voucher Diskon Simulasi
const AVAILABLE_VOUCHERS = {
  'ROSELLE10': { type: 'percent', value: 10, label: 'Diskon 10%' },
  'CANTIK20':  { type: 'nominal', value: 20000, label: 'Potongan Rp20.000' },
  'FREESHIP':  { type: 'freeship', value: 15000, label: 'Gratis Ongkir Rp15.000' }
};

/**
 * Inisialisasi Halaman Checkout
 */
document.addEventListener('DOMContentLoaded', () => {
  // Pastikan keranjang telah termuat dari cart.js
  if (typeof initCart === 'function') {
    initCart();
  }

  // Periksa ketersediaan keranjang
  if (!cart || cart.length === 0) {
    document.getElementById('checkoutEmptyCart').style.display = 'block';
    document.getElementById('checkoutGrid').style.display = 'none';
    return;
  }

  // Render Tampilan Awal
  renderCheckoutItems();
  initAddressHandlers();
  initCourierAndProtection();
  initPaymentMethods();
  initVoucherHandlers();
  initAccordion();
  calculateAndRenderTotals();
});

/**
 * =========================================================================
 * A. RENDER ITEM KERANJANG PADA CHECKOUT
 * =========================================================================
 */
function renderCheckoutItems() {
  const container = document.getElementById('checkoutItemsList');
  if (!container) return;

  container.innerHTML = cart.map(item => {
    const product = getProductBySku(item.sku);
    if (!product) return '';
    const itemSubtotal = product.price * item.qty;

    return `
      <div class="checkout-product-row">
        <div class="checkout-product-thumb">
          <img src="${product.image}" alt="${escapeHTML(product.name)}">
          <span class="thumb-qty">${item.qty}</span>
        </div>
        <div class="checkout-product-meta">
          <h4>${escapeHTML(product.name)}</h4>
          <span class="meta-color">Warna: ${escapeHTML(product.color)}</span>
          <span class="meta-price">${formatRupiah(product.price)} &times; ${item.qty}</span>
        </div>
        <div class="checkout-product-subtotal">
          <strong>${formatRupiah(itemSubtotal)}</strong>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * =========================================================================
 * B. MANAJEMEN ALAMAT PENGIRIMAN
 * =========================================================================
 */
function initAddressHandlers() {
  const btnToggle = document.getElementById('btnToggleAddressForm');
  const btnCancel = document.getElementById('btnCancelAddress');
  const addressForm = document.getElementById('addressForm');
  const addressDisplay = document.getElementById('addressActiveDisplay');
  const selectRegion = document.getElementById('selectCityRegion');

  // Isi form dengan data aktif saat ini
  function populateForm() {
    document.getElementById('inputName').value = checkoutState.address.name;
    document.getElementById('inputPhone').value = checkoutState.address.phone;
    document.getElementById('inputPostal').value = checkoutState.address.postal;
    document.getElementById('inputAddress').value = checkoutState.address.fullAddress;
    document.getElementById('inputNotes').value = checkoutState.address.notes;
    selectRegion.value = checkoutState.address.region;
  }

  btnToggle.addEventListener('click', () => {
    const isHidden = addressForm.style.display === 'none';
    if (isHidden) {
      populateForm();
      addressForm.style.display = 'block';
      addressDisplay.style.opacity = '0.5';
      btnToggle.textContent = 'Tutup Form';
    } else {
      addressForm.style.display = 'none';
      addressDisplay.style.opacity = '1';
      btnToggle.textContent = 'Ubah Alamat';
    }
  });

  btnCancel.addEventListener('click', () => {
    addressForm.style.display = 'none';
    addressDisplay.style.opacity = '1';
    btnToggle.textContent = 'Ubah Alamat';
  });

  addressForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const selectedOption = selectRegion.options[selectRegion.selectedIndex];
    const newOngkir = parseInt(selectedOption.getAttribute('data-ongkir'), 10) || 15000;

    checkoutState.address = {
      name: document.getElementById('inputName').value.trim(),
      phone: document.getElementById('inputPhone').value.trim(),
      region: selectRegion.value,
      shippingCost: newOngkir,
      postal: document.getElementById('inputPostal').value.trim(),
      fullAddress: document.getElementById('inputAddress').value.trim(),
      notes: document.getElementById('inputNotes').value.trim()
    };

    // Update Tampilan Ringkasan Alamat
    document.getElementById('displayRecipientName').textContent = checkoutState.address.name;
    document.getElementById('displayRecipientPhone').textContent = checkoutState.address.phone;
    document.getElementById('displayFullAddress').textContent = `${checkoutState.address.fullAddress}, ${checkoutState.address.region} ${checkoutState.address.postal}`;
    document.getElementById('displayDeliveryNotes').innerHTML = checkoutState.address.notes 
      ? `<em>Catatan: ${escapeHTML(checkoutState.address.notes)}</em>` 
      : '';
    document.getElementById('displaySelectedRegion').textContent = checkoutState.address.region;

    // Tutup Form
    addressForm.style.display = 'none';
    addressDisplay.style.opacity = '1';
    btnToggle.textContent = 'Ubah Alamat';

    showToast('Alamat pengiriman berhasil diperbarui!');
    calculateAndRenderTotals();
  });
}

/**
 * =========================================================================
 * C. EKSPEDISI & PROTEKSI BARANG
 * =========================================================================
 */
function initCourierAndProtection() {
  // Kurir
  const courierRadios = document.querySelectorAll('input[name="courierService"]');
  courierRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      checkoutState.courierType = e.target.value;
      document.querySelectorAll('.courier-card').forEach(c => c.classList.remove('active'));
      e.target.closest('.courier-card').classList.add('active');
      calculateAndRenderTotals();
    });
  });

  // Proteksi Barang
  const protectionCheckbox = document.getElementById('itemProtectionCheckbox');
  const rowProtectionCost = document.getElementById('rowProtectionCost');
  
  protectionCheckbox.addEventListener('change', (e) => {
    checkoutState.isProtectionActive = e.target.checked;
    rowProtectionCost.style.display = e.target.checked ? 'flex' : 'none';
    calculateAndRenderTotals();
  });
}

/**
 * =========================================================================
 * D. METODE PEMBAYARAN & TAMPILAN INSTRUKSI
 * =========================================================================
 */
function initPaymentMethods() {
  const methodOptions = document.querySelectorAll('.payment-option');
  methodOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      methodOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      const radio = opt.querySelector('input[type="radio"]');
      radio.checked = true;
      checkoutState.paymentMethod = opt.getAttribute('data-method');
      renderPaymentDetails();
    });
  });

  renderPaymentDetails();
}

function renderPaymentDetails() {
  const container = document.getElementById('paymentMethodDetails');
  if (!container) return;

  switch (checkoutState.paymentMethod) {
    case 'qris':
      container.innerHTML = `
        <div class="payment-instruction-box">
          <div class="qris-mock-frame">
            <svg class="qr-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
              <line x1="7" y1="7" x2="7.01" y2="7"></line>
              <line x1="17" y1="7" x2="17.01" y2="7"></line>
              <line x1="7" y1="17" x2="7.01" y2="17"></line>
              <line x1="17" y1="17" x2="17.01" y2="17"></line>
            </svg>
            <span class="qris-mock-text">NMID: ID102026ROSELLE01</span>
          </div>
          <div class="instruction-text">
            <strong>Instruksi Bayar QRIS:</strong>
            <p>1. Buka aplikasi m-Banking atau e-Wallet kesayangan Anda.</p>
            <p>2. Pindai kode QR yang muncul setelah menekan tombol "Bayar Sekarang".</p>
            <p>3. Verifikasi nominal dan selesaikan pembayaran instan tanpa biaya admin.</p>
          </div>
        </div>
      `;
      break;
    case 'va':
      container.innerHTML = `
        <div class="payment-instruction-box">
          <div class="va-select-bank">
            <label for="selectVaBank"><strong>Pilih Bank Penerbit VA:</strong></label>
            <select id="selectVaBank" class="catalog-sort-select" style="width: 100%; margin-top: 0.35rem;">
              <option value="BCA">BCA Virtual Account (80777 + No HP)</option>
              <option value="Mandiri">Mandiri VA (89201 + No HP)</option>
              <option value="BRI">BRI BRIVA (12891 + No HP)</option>
              <option value="BNI">BNI Virtual Account (98812 + No HP)</option>
            </select>
          </div>
          <p class="instruction-text" style="margin-top: 0.75rem;">
            Nomor Virtual Account unik akan terbit otomatis dan transaksi Anda akan terverifikasi dalam &lt; 1 menit.
          </p>
        </div>
      `;
      break;
    case 'ewallet':
      container.innerHTML = `
        <div class="payment-instruction-box">
          <strong>Pilihan Dompet Digital Terintegrasi:</strong>
          <p style="margin-top: 0.25rem;">Tersedia redirect otomatis ke aplikasi GoPay, OVO, atau ShopeePay pada ponsel Anda.</p>
        </div>
      `;
      break;
    case 'cod':
      container.innerHTML = `
        <div class="payment-instruction-box cod-box">
          <strong>Ketentuan Cash On Delivery (COD):</strong>
          <p>Harap siapkan uang pas saat kurir mengantarkan tas Rosellé ke alamat Anda. Pastikan penerima berada di tempat.</p>
        </div>
      `;
      break;
  }
}

/**
 * =========================================================================
 * E. SISTEM VOUCHER & DISKON
 * =========================================================================
 */
function initVoucherHandlers() {
  const btnApply = document.getElementById('btnApplyVoucher');
  const inputCode = document.getElementById('inputVoucherCode');

  btnApply.addEventListener('click', () => {
    const code = inputCode.value.trim().toUpperCase();
    applyVoucher(code);
  });

  inputCode.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyVoucher(inputCode.value.trim().toUpperCase());
    }
  });
}

function applyPresetVoucher(code) {
  const input = document.getElementById('inputVoucherCode');
  if (input) input.value = code;
  applyVoucher(code);
}

function applyVoucher(code) {
  const feedback = document.getElementById('voucherFeedback');

  if (!code) {
    feedback.innerHTML = '<span class="feedback-error">Silakan masukkan kode voucher terlebih dahulu.</span>';
    return;
  }

  const voucherData = AVAILABLE_VOUCHERS[code];

  if (!voucherData) {
    checkoutState.voucher = null;
    feedback.innerHTML = `<span class="feedback-error">Kode voucher "${escapeHTML(code)}" tidak valid atau telah kedaluwarsa.</span>`;
    calculateAndRenderTotals();
    return;
  }

  checkoutState.voucher = {
    code: code,
    ...voucherData
  };

  feedback.innerHTML = `
    <span class="feedback-success">
      ✓ Voucher <strong>${code}</strong> (${voucherData.label}) berhasil digunakan!
      <button type="button" class="btn-cancel-voucher" onclick="cancelVoucher()">Batalkan</button>
    </span>
  `;

  showToast(`Voucher ${code} berhasil diterapkan!`);
  calculateAndRenderTotals();
}

function cancelVoucher() {
  checkoutState.voucher = null;
  const input = document.getElementById('inputVoucherCode');
  const feedback = document.getElementById('voucherFeedback');
  if (input) input.value = '';
  if (feedback) feedback.innerHTML = '<span class="feedback-info">Voucher dibatalkan.</span>';
  calculateAndRenderTotals();
}

/**
 * =========================================================================
 * F. KALKULASI BIAYA TRANSPARAN (SUBTOTAL, PACKAGING, ONGKIR, PPN, DLL)
 * =========================================================================
 */
function calculateAndRenderTotals() {
  let subtotal = 0;
  let totalQty = 0;

  cart.forEach(item => {
    const product = getProductBySku(item.sku);
    if (product) {
      subtotal += product.price * item.qty;
      totalQty += item.qty;
    }
  });

  // Biaya Kurir (Reguler vs Express)
  let shippingCost = checkoutState.address.shippingCost;
  if (checkoutState.courierType === 'express') {
    shippingCost += 15000;
  }

  // Biaya Proteksi
  const protectionCost = checkoutState.isProtectionActive ? PROTECTION_FEE : 0;

  // Hitung Diskon Voucher
  let discountAmount = 0;
  if (checkoutState.voucher) {
    if (checkoutState.voucher.type === 'percent') {
      discountAmount = Math.round(subtotal * (checkoutState.voucher.value / 100));
    } else if (checkoutState.voucher.type === 'nominal') {
      discountAmount = checkoutState.voucher.value;
    } else if (checkoutState.voucher.type === 'freeship') {
      discountAmount = Math.min(shippingCost, checkoutState.voucher.value);
    }
  }

  // Pastikan diskon tidak melebihi subtotal
  if (discountAmount > subtotal) discountAmount = subtotal;

  // Nilai kena pajak (Subtotal produk dikurangi potongan voucher + biaya kemasan)
  const taxableBase = Math.max(0, subtotal - discountAmount) + PACKAGING_FEE;
  const taxAmount = Math.round(taxableBase * PPN_RATE);

  // Grand Total Akhir
  const grandTotal = Math.max(0, taxableBase + shippingCost + protectionCost + taxAmount);

  // Render ke DOM
  document.getElementById('totalItemsQtyCount').textContent = totalQty;
  document.getElementById('costSubtotal').textContent = formatRupiah(subtotal);
  document.getElementById('costPackaging').textContent = formatRupiah(PACKAGING_FEE);
  document.getElementById('costShipping').textContent = formatRupiah(shippingCost);
  document.getElementById('costProtection').textContent = formatRupiah(protectionCost);
  document.getElementById('costTax').textContent = formatRupiah(taxAmount);
  document.getElementById('costGrandTotal').textContent = formatRupiah(grandTotal);
  document.getElementById('payButtonAmount').textContent = formatRupiah(grandTotal);

  // Baris Diskon Voucher
  const rowDiscount = document.getElementById('rowVoucherDiscount');
  const discountLabel = document.getElementById('appliedVoucherLabel');
  const discountVal = document.getElementById('costVoucherDiscount');

  if (checkoutState.voucher && discountAmount > 0) {
    rowDiscount.style.display = 'flex';
    discountLabel.textContent = checkoutState.voucher.code;
    discountVal.textContent = `-${formatRupiah(discountAmount)}`;
  } else {
    rowDiscount.style.display = 'none';
  }
}

/**
 * =========================================================================
 * G. SIMULASI STATUS PESANAN & NOTIFIKASI
 * =========================================================================
 */
const btnProcessPayment = document.getElementById('btnProcessPayment');
const orderStatusModal = document.getElementById('orderStatusModal');
const stageProcessing = document.getElementById('stageProcessing');
const stagePending = document.getElementById('stagePending');
const stageSuccess = document.getElementById('stageSuccess');
const stageFailed = document.getElementById('stageFailed');

if (btnProcessPayment) {
  btnProcessPayment.addEventListener('click', () => {
    startPaymentSimulation();
  });
}

function startPaymentSimulation() {
  orderStatusModal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Tampilkan State 1: Sedang Memproses
  showStage(stageProcessing);

  setTimeout(() => {
    if (checkoutState.paymentMethod === 'cod') {
      // COD langsung berhasil tanpa tahap pending QRIS/VA
      triggerOrderSuccess();
    } else {
      // Tampilkan State 2: Menunggu Pembayaran QRIS / VA
      setupPendingPaymentView();
      showStage(stagePending);
    }
  }, 1200);
}

function showStage(activeStageEl) {
  [stageProcessing, stagePending, stageSuccess, stageFailed].forEach(stage => {
    stage.style.display = 'none';
  });
  activeStageEl.style.display = 'block';
}

function setupPendingPaymentView() {
  const box = document.getElementById('pendingPaymentBox');
  const pendingTitle = document.getElementById('pendingTitle');

  if (checkoutState.paymentMethod === 'qris') {
    pendingTitle.textContent = 'Pindai QRIS untuk Menyelesaikan Pembayaran';
    box.innerHTML = `
      <div class="modal-qr-frame">
        <svg width="150" height="150" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="2" y="2" width="8" height="8"></rect>
          <rect x="14" y="2" width="8" height="8"></rect>
          <rect x="14" y="14" width="8" height="8"></rect>
          <rect x="2" y="14" width="8" height="8"></rect>
          <rect x="5" y="5" width="2" height="2" fill="currentColor"></rect>
          <rect x="17" y="5" width="2" height="2" fill="currentColor"></rect>
          <rect x="5" y="17" width="2" height="2" fill="currentColor"></rect>
          <line x1="11" y1="5" x2="11" y2="19"></line>
          <line x1="17" y1="14" x2="17" y2="19"></line>
        </svg>
        <span class="qr-timer-text">Batas Waktu Bayar Simulasi: <strong>14:59</strong></span>
      </div>
    `;
  } else {
    pendingTitle.textContent = 'Transfer ke Nomor Virtual Account';
    const randomVA = '80777' + Math.floor(10000000 + Math.random() * 90000000);
    box.innerHTML = `
      <div class="va-display-box">
        <span>Nomor Virtual Account:</span>
        <strong class="va-number-highlight">${randomVA}</strong>
        <small>Total yang harus dibayar tepat hingga 3 digit terakhir.</small>
      </div>
    `;
  }
}

// Simulasi Klik Bayar Berhasil
document.getElementById('btnSimulateSuccess')?.addEventListener('click', () => {
  showStage(stageProcessing);
  setTimeout(triggerOrderSuccess, 800);
});

// Simulasi Klik Gagal
document.getElementById('btnSimulateFail')?.addEventListener('click', () => {
  showStage(stageProcessing);
  setTimeout(() => {
    showStage(stageFailed);
    document.getElementById('failedReasonText').textContent = 
      'Simulasi transaksi gagal atau koneksi bank terputus. Silakan ulangi proses pembayaran.';
  }, 700);
});

// Coba Bayar Lagi
document.getElementById('btnRetryPayment')?.addEventListener('click', () => {
  startPaymentSimulation();
});

function triggerOrderSuccess() {
  const orderId = 'RSL-' + Date.now().toString().slice(-6);
  document.getElementById('successOrderId').textContent = orderId;

  // Ringkasan Pesanan
  const summaryBox = document.getElementById('successOrderDetails');
  summaryBox.innerHTML = `
    <div class="success-recap-row">
      <span>Penerima:</span>
      <strong>${escapeHTML(checkoutState.address.name)} (${escapeHTML(checkoutState.address.phone)})</strong>
    </div>
    <div class="success-recap-row">
      <span>Alamat Tujuan:</span>
      <span>${escapeHTML(checkoutState.address.fullAddress)}</span>
    </div>
    <div class="success-recap-row">
      <span>Metode Pembayaran:</span>
      <strong style="text-transform: uppercase;">${escapeHTML(checkoutState.paymentMethod)}</strong>
    </div>
  `;

  // Update Stepper
  document.getElementById('stepIndicator1').classList.remove('active');
  document.getElementById('stepIndicator2').classList.remove('active');
  document.getElementById('stepIndicator3').classList.add('active');
  document.getElementById('stepLine1').classList.add('completed');
  document.getElementById('stepLine2').classList.add('completed');

  showStage(stageSuccess);

  // KOSONGKAN KERANJANG BELANJA SETELAH PEMBAYARAN SUKSES
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
    cart = [];
    if (typeof updateCartUI === 'function') updateCartUI();
  } catch (err) {
    console.error('Gagal mengosongkan keranjang:', err);
  }
}

function closeStatusModal() {
  orderStatusModal.classList.remove('active');
  document.body.style.overflow = '';
}

/**
 * =========================================================================
 * H. ACCORDION S&K & AFTER SALES
 * =========================================================================
 */
function initAccordion() {
  const toggleSK = document.getElementById('btnToggleSK');
  const skBody = document.getElementById('skBody');
  const toggleAS = document.getElementById('btnToggleAfterSales');
  const asBody = document.getElementById('afterSalesBody');

  if (toggleSK && skBody) {
    toggleSK.addEventListener('click', () => {
      const isClosed = skBody.style.display === 'none';
      skBody.style.display = isClosed ? 'block' : 'none';
      toggleSK.querySelector('.accordion-arrow').textContent = isClosed ? '↑' : '↓';
    });
  }

  if (toggleAS && asBody) {
    toggleAS.addEventListener('click', () => {
      const isClosed = asBody.style.display === 'none';
      asBody.style.display = isClosed ? 'block' : 'none';
      toggleAS.querySelector('.accordion-arrow').textContent = isClosed ? '↑' : '↓';
    });
  }
}