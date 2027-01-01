import { CONFIG, BASE_CURRENCY, ALT_CURRENCY, isAlternateCurrency } from './config.js';
import {
  exportBackupJSON,
  exportProductsCSV,
  exportSalesCSV,
  importBackupJSON,
  importProductsFromCSV,
} from './export.js';
import {
  CATEGORIES,
  COLOR_TAGS,
  adjustProductStock,
  deleteProduct,
  filterProducts,
  generateNextSku,
  getLowStockProducts,
  isLowStock,
  upsertProduct,
} from './inventory.js';
import {
  addToCart,
  commitSale,
  computeCartTotals,
  getCartCount,
  removeFromCart,
  setCartItemQty,
  syncCartWithProducts,
  voidSale,
} from './pos.js';
import { getDailySummary } from './reports.js';
import { renderReceiptHTML } from './receipt.js';
import {
  buildDemoState,
  createDefaultState,
  estimateStorageKB,
  isStoreEmpty,
  loadStore,
  saveStore,
} from './storage.js';
import {
  applyBranding,
  askConfirm,
  convertFromIls,
  createActionIcon,
  createCategoryIcon,
  currencySymbol,
  el,
  formatMoney,
  formatTimeArabic,
  getLocalDateKey,
  showToast,
} from './ui.js';

const { state: initialState, corrupted } = loadStore();

let state = initialState;
let activeTab = 'pos';
let cart = [];
let posQuery = '';
let posCategory = 'all';
let invQuery = '';
let invCategory = 'all';
let invLowStockOnly = false;
let editingProductId = null;
let selectedReportDate = getLocalDateKey();

const shopNameDisplay = document.getElementById('shop-name-display');
const loadDemoBtn = document.getElementById('load-demo-btn');
const currencyToggleBtn = document.getElementById('currency-toggle-btn');
const currencyToggleLabel = document.getElementById('currency-toggle-label');
const storageBadge = document.getElementById('storage-badge');
const emptyWelcomeBanner = document.getElementById('empty-welcome-banner');
const welcomeDemoBtn = document.getElementById('welcome-demo-btn');
const welcomeAddBtn = document.getElementById('welcome-add-btn');

const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
const tabPanels = {
  pos: document.getElementById('tab-pos'),
  inventory: document.getElementById('tab-inventory'),
  reports: document.getElementById('tab-reports'),
};
const cartNavBadge = document.getElementById('cart-nav-badge');
const lowStockNavBadge = document.getElementById('low-stock-nav-badge');

const posSearchInput = document.getElementById('pos-search');
const posCategoryChips = document.getElementById('pos-category-chips');
const posProductGrid = document.getElementById('pos-product-grid');
const clearCartBtn = document.getElementById('clear-cart-btn');
const posCartList = document.getElementById('pos-cart-list');
const posSubtotalEl = document.getElementById('pos-subtotal');
const posDiscountLabel = document.getElementById('pos-discount-label');
const posDiscountInput = document.getElementById('pos-discount-input');
const posTotalEl = document.getElementById('pos-total');
const commitSaleBtn = document.getElementById('commit-sale-btn');

const toggleProductFormBtn = document.getElementById('toggle-product-form-btn');
const invSearchInput = document.getElementById('inv-search');
const invCategoryFilter = document.getElementById('inv-category-filter');
const invLowStockCheckbox = document.getElementById('inv-low-stock-only');
const productFormCard = document.getElementById('product-form-card');
const productFormHeading = document.getElementById('product-form-heading');
const productForm = document.getElementById('product-form');
const prodIdInput = document.getElementById('prod-id');
const prodTitleInput = document.getElementById('prod-title');
const prodSkuInput = document.getElementById('prod-sku');
const generateSkuBtn = document.getElementById('generate-sku-btn');
const prodCategorySelect = document.getElementById('prod-category');
const prodColorSelect = document.getElementById('prod-color');
const prodCostLabel = document.getElementById('prod-cost-label');
const prodCostInput = document.getElementById('prod-cost');
const prodPriceLabel = document.getElementById('prod-price-label');
const prodPriceInput = document.getElementById('prod-price');
const prodStockInput = document.getElementById('prod-stock');
const prodMinStockInput = document.getElementById('prod-min-stock');
const prodFormError = document.getElementById('prod-form-error');
const prodCancelBtn = document.getElementById('prod-cancel-btn');
const inventoryList = document.getElementById('inventory-list');

const printShopName = document.getElementById('print-shop-name');
const printDate = document.getElementById('print-date');
const reportDateInput = document.getElementById('report-date');
const printReportBtn = document.getElementById('print-report-btn');
const kpiSalesTotal = document.getElementById('kpi-sales-total');
const kpiProfitTotal = document.getElementById('kpi-profit-total');
const kpiSalesCount = document.getElementById('kpi-sales-count');
const kpiLowStockCount = document.getElementById('kpi-low-stock-count');
const kpiInventoryValue = document.getElementById('kpi-inventory-value');
const reportsSalesList = document.getElementById('reports-sales-list');
const reportsLowStockList = document.getElementById('reports-low-stock-list');

const settingsForm = document.getElementById('settings-form');
const settingShopNameInput = document.getElementById('setting-shop-name');
const settingUsdRateInput = document.getElementById('setting-usd-rate');
const exportProductsCsvBtn = document.getElementById('export-products-csv-btn');
const exportSalesCsvBtn = document.getElementById('export-sales-csv-btn');
const exportJsonBtn = document.getElementById('export-json-btn');
const importCsvInput = document.getElementById('import-csv-input');
const importCsvBtn = document.getElementById('import-csv-btn');
const importErrorsBox = document.getElementById('import-errors-box');
const importJsonInput = document.getElementById('import-json-input');
const importJsonBtn = document.getElementById('import-json-btn');
const clearAllDataBtn = document.getElementById('clear-all-data-btn');
const resetDemoBtn = document.getElementById('reset-demo-btn');
const settingRateField = document.getElementById('setting-rate-field');
const settingRateLabel = document.getElementById('setting-usd-rate-label');
const welcomeBenefits = document.getElementById('welcome-benefits');
const welcomeGuideBtn = document.getElementById('welcome-guide-btn');
const welcomeTagline = document.getElementById('welcome-tagline');
const welcomePositioning = document.getElementById('welcome-positioning');
const welcomeAudience = document.getElementById('welcome-audience');
const guideBtn = document.getElementById('guide-btn');
const guideModal = document.getElementById('guide-modal');
const guideBody = document.getElementById('guide-body');
const guideCloseBtn = document.getElementById('guide-close-btn');
const tourModal = document.getElementById('tour-modal');
const tourTitle = document.getElementById('tour-title');
const tourText = document.getElementById('tour-text');
const tourCounter = document.getElementById('tour-counter');
const tourNextBtn = document.getElementById('tour-next-btn');
const tourSkipBtn = document.getElementById('tour-skip-btn');
const receiveStockBtn = document.getElementById('receive-stock-btn');
const stockCountBtn = document.getElementById('stock-count-btn');
const receivePanel = document.getElementById('receive-panel');
const receiveProductSelect = document.getElementById('receive-product');
const receiveQtyInput = document.getElementById('receive-qty');
const receiveSaveBtn = document.getElementById('receive-save-btn');
const receiveCancelBtn = document.getElementById('receive-cancel-btn');
const countPanel = document.getElementById('count-panel');
const countSearchInput = document.getElementById('count-search');
const countListEl = document.getElementById('count-list');
const countRecordedEl = document.getElementById('count-recorded');
const countValueEl = document.getElementById('count-value');
const countPadEl = document.getElementById('count-pad');
const countSaveBtn = document.getElementById('count-save-btn');
const countCloseBtn = document.getElementById('count-close-btn');
const prodMarginEl = document.getElementById('prod-margin');
const todaySalesEl = document.getElementById('today-sales');
const todayCountEl = document.getElementById('today-count');
const todayProfitEl = document.getElementById('today-profit');
const prodPhotoInput = document.getElementById('prod-photo');
const prodPhotoPreview = document.getElementById('prod-photo-preview');
const prodPhotoRemove = document.getElementById('prod-photo-remove');
const receiptModal = document.getElementById('receipt-modal');
const receiptSheet = document.getElementById('receipt-sheet');
const receiptPrintBtn = document.getElementById('receipt-print-btn');
const receiptCloseBtn = document.getElementById('receipt-close-btn');

function populateStaticSelects() {
  for (const cat of CATEGORIES) {
    prodCategorySelect.appendChild(el('option', { value: cat, textContent: cat }));
    invCategoryFilter.appendChild(el('option', { value: cat, textContent: cat }));
  }

  for (const tag of COLOR_TAGS) {
    prodColorSelect.appendChild(el('option', { value: tag.id, textContent: tag.label }));
  }
}

function setActiveTab(tabName) {
  if (!tabPanels[tabName]) return;
  activeTab = tabName;

  for (const btn of tabButtons) {
    const isMatch = btn.dataset.tab === tabName;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-selected', String(isMatch));
  }

  for (const [key, panel] of Object.entries(tabPanels)) {
    panel.hidden = key !== tabName;
  }
}

function renderTopbarAndBadges() {
  const { shopName, currency } = state.settings;
  shopNameDisplay.textContent = shopName;
  document.title = `${shopName} | ${CONFIG.brand.pageTitleSuffix}`;

  const activeCurrency = isAlternateCurrency(currency) ? ALT_CURRENCY : BASE_CURRENCY;
  currencyToggleLabel.textContent = `العملة: ${activeCurrency.symbol} ${activeCurrency.label}`;
  currencyToggleBtn.hidden = !ALT_CURRENCY.enabled;

  if (settingRateField) settingRateField.hidden = !ALT_CURRENCY.enabled;
  if (settingRateLabel) {
    settingRateLabel.textContent = `سعر صرف ${ALT_CURRENCY.label} (1 ${ALT_CURRENCY.label} = كم ${BASE_CURRENCY.label})`;
  }
  storageBadge.textContent = `${estimateStorageKB()} KB`;

  const empty = isStoreEmpty(state);
  loadDemoBtn.hidden = !empty;
  emptyWelcomeBanner.hidden = !empty;

  const cartQtyCount = getCartCount(cart);
  cartNavBadge.textContent = String(cartQtyCount);
  cartNavBadge.hidden = cartQtyCount === 0;

  const lowCount = getLowStockProducts(state.products).length;
  lowStockNavBadge.textContent = String(lowCount);
  lowStockNavBadge.hidden = lowCount === 0;

  const sym = currencySymbol(currency);
  posDiscountLabel.textContent = `الخصم (${sym})`;
  prodCostLabel.textContent = `سعر التكلفة (${sym}) *`;
  prodPriceLabel.textContent = `سعر البيع (${sym}) *`;
}

function renderPosChips() {
  const chips = ['all', ...CATEGORIES];
  const nodes = chips.map((cat) =>
    el('button', {
      type: 'button',
      className: `chip-btn ${posCategory === cat ? 'is-active' : ''}`,
      textContent: cat === 'all' ? 'الكل' : cat,
      onClick: () => {
        posCategory = cat;
        renderPosChips();
        renderPosGrid();
      },
    })
  );
  posCategoryChips.replaceChildren(...nodes);
}

function renderPosGrid() {
  const filtered = filterProducts(state.products, {
    query: posQuery,
    category: posCategory,
  });

  if (filtered.length === 0) {
    posProductGrid.replaceChildren(
      state.products.length === 0
        ? emptyState('لا منتجات بعد', 'أضف أول منتج من تبويب المخزون، أو حمّل بيانات تجريبية لتجربة البيع.')
        : emptyState('لا نتائج مطابقة', 'جرّب كلمة أخرى أو اختر «الكل» في الفئات.')
    );
    return;
  }

  const { currency, usdRate } = state.settings;
  const cards = filtered.map((product) => {
    const outOfStock = product.stock <= 0;
    const low = !outOfStock && isLowStock(product);
    const pillClass = outOfStock ? 'stock-pill is-out' : low ? 'stock-pill is-low' : 'stock-pill';
    const stockText = outOfStock ? 'نفد' : `متاح: ${product.stock}`;

    return el(
      'button',
      {
        type: 'button',
        className: 'pos-product-card',
        disabled: outOfStock,
        onClick: () => handleAddToCart(product.id),
      },
      el(
        'div',
        { className: 'card-badge-row' },
        el(
          'span',
          { className: `category-badge tag-${product.colorTag || 'slate'}` },
          createCategoryIcon(product.category)
        ),
        el('span', { className: `${pillClass} num`, textContent: stockText })
      ),
      product.photo
        ? el('img', { className: 'pos-card-photo', src: product.photo, alt: '', loading: 'lazy' })
        : null,
      el('div', { className: 'pos-card-title', textContent: product.title }),
      el(
        'div',
        { className: 'pos-card-meta' },
        el('span', { className: 'num', textContent: product.sku }),
        el('strong', {
          className: 'pos-card-price num',
          textContent: formatMoney(product.sellPrice, currency, usdRate),
        })
      )
    );
  });

  posProductGrid.replaceChildren(...cards);
}

function renderCart() {
  const { currency, usdRate } = state.settings;
  const totals = computeCartTotals(cart, state.products, posDiscountInput.value, currency, usdRate);

  if (totals.lines.length === 0) {
    posCartList.replaceChildren(
      el('div', {
        className: 'empty-state',
        textContent: 'السلة فارغة. اضغط على أي منتج لإضافته للفاتورة.',
      })
    );
  } else {
    const items = totals.lines.map(({ product, qty, lineTotalIls }) =>
      el(
        'div',
        { className: 'cart-item' },
        el(
          'div',
          { className: 'cart-item-top' },
          el('span', { className: 'cart-item-title', textContent: product.title }),
          el(
            'button',
            {
              type: 'button',
              className: 'icon-btn icon-btn-danger',
              'aria-label': `إزالة ${product.title} من السلة`,
              onClick: () => {
                cart = removeFromCart(cart, product.id);
                renderTopbarAndBadges();
                renderCart();
              },
            },
            createActionIcon('x', 16)
          )
        ),
        el(
          'div',
          { className: 'cart-item-controls' },
          el(
            'div',
            { className: 'qty-stepper' },
            el(
              'button',
              {
                type: 'button',
                className: 'icon-btn',
                'aria-label': `إنقاص كمية ${product.title}`,
                onClick: () => handleUpdateCartQty(product.id, qty - 1),
              },
              createActionIcon('minus', 16)
            ),
            el('span', { className: 'qty-value num', textContent: String(qty) }),
            el(
              'button',
              {
                type: 'button',
                className: 'icon-btn',
                'aria-label': `زيادة كمية ${product.title}`,
                onClick: () => handleUpdateCartQty(product.id, qty + 1),
              },
              createActionIcon('plus', 16)
            )
          ),
          el('strong', {
            className: 'num',
            textContent: formatMoney(lineTotalIls, currency, usdRate),
          })
        )
      )
    );
    posCartList.replaceChildren(...items);
  }

  posSubtotalEl.textContent = formatMoney(totals.subtotalIls, currency, usdRate);
  posTotalEl.textContent = formatMoney(totals.totalIls, currency, usdRate);

  const hasItems = totals.lines.length > 0;
  clearCartBtn.disabled = !hasItems;
  commitSaleBtn.disabled = !hasItems;
}

function renderInventoryList() {
  const filtered = filterProducts(state.products, {
    query: invQuery,
    category: invCategory,
    lowStockOnly: invLowStockOnly,
  });

  if (filtered.length === 0) {
    inventoryList.replaceChildren(
      state.products.length === 0
        ? emptyState('المخزون فارغ', 'اضغط «إضافة منتج جديد» وأدخل أول صنف: الاسم، الرمز، التكلفة وسعر البيع.')
        : emptyState('لا نتائج مطابقة', 'عدّل البحث أو الفئة، أو أطفئ «مخزون منخفض فقط».')
    );
    return;
  }

  const { currency, usdRate } = state.settings;
  const cards = filtered.map((product) => {
    const out = product.stock <= 0;
    const low = !out && isLowStock(product);
    const pillClass = out ? 'stock-pill is-out' : low ? 'stock-pill is-low' : 'stock-pill';
    const statusLabel = out ? 'نفد المخزون' : low ? `منخفض (${product.stock})` : `متاح (${product.stock})`;

    return el(
      'article',
      { className: 'inv-card' },
      el(
        'div',
        { className: 'inv-card-header' },
        el(
          'div',
          { className: 'inv-card-title-group' },
          el(
            'span',
            { className: `category-badge tag-${product.colorTag || 'slate'}` },
            createCategoryIcon(product.category)
          ),
          product.photo
            ? el('img', { className: 'inv-thumb', src: product.photo, alt: '', loading: 'lazy' })
            : null,
          el(
            'div',
            {},
            el('h3', { className: 'inv-card-title', textContent: product.title }),
            el('span', {
              className: 'inv-card-sku num',
              textContent: `${product.sku} • ${product.category}`,
            })
          )
        ),
        el('span', { className: `${pillClass} num`, textContent: statusLabel })
      ),
      el(
        'div',
        { className: 'inv-metrics' },
        el(
          'div',
          { className: 'inv-metric' },
          el('span', { textContent: 'التكلفة' }),
          el('strong', { className: 'num', textContent: formatMoney(product.costPrice, currency, usdRate) })
        ),
        el(
          'div',
          { className: 'inv-metric' },
          el('span', { textContent: 'البيع' }),
          el('strong', { className: 'num', textContent: formatMoney(product.sellPrice, currency, usdRate) })
        ),
        el(
          'div',
          { className: 'inv-metric' },
          el('span', { textContent: 'حد التنبيه' }),
          el('strong', { className: 'num', textContent: String(product.minStock) })
        )
      ),
      el(
        'div',
        { className: 'inv-card-actions' },
        el(
          'div',
          { className: 'qty-stepper' },
          el(
            'button',
            {
              type: 'button',
              className: 'icon-btn',
              disabled: product.stock <= 0,
              'aria-label': `إنقاص مخزون ${product.title}`,
              onClick: () => handleStockAdjust(product.id, -1),
            },
            createActionIcon('minus', 16)
          ),
          el('span', { className: 'qty-value num', textContent: String(product.stock) }),
          el(
            'button',
            {
              type: 'button',
              className: 'icon-btn',
              'aria-label': `زيادة مخزون ${product.title}`,
              onClick: () => handleStockAdjust(product.id, 1),
            },
            createActionIcon('plus', 16)
          )
        ),
        el(
          'div',
          { className: 'inv-action-btns' },
          el(
            'button',
            {
              type: 'button',
              className: 'icon-btn',
              'aria-label': `تعديل ${product.title}`,
              onClick: () => openProductFormForEdit(product),
            },
            createActionIcon('edit', 16)
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'icon-btn icon-btn-danger',
              'aria-label': `حذف ${product.title}`,
              onClick: () => handleDeleteProduct(product),
            },
            createActionIcon('trash', 16)
          )
        )
      )
    );
  });

  inventoryList.replaceChildren(...cards);
}

function renderReports() {
  const { currency, usdRate, shopName } = state.settings;
  const summary = getDailySummary(state, selectedReportDate);

  printShopName.textContent = `${shopName} — الملخص اليومي`;
  printDate.textContent = `التاريخ: ${selectedReportDate} | العملة المعروضة: ${currency}`;

  kpiSalesTotal.textContent = formatMoney(summary.salesTotalIls, currency, usdRate);
  kpiProfitTotal.textContent = formatMoney(summary.profitTotalIls, currency, usdRate);
  kpiSalesCount.textContent = String(summary.salesCount);
  kpiLowStockCount.textContent = String(summary.lowStockItems.length);
  kpiInventoryValue.textContent = formatMoney(summary.inventoryCostValueIls, currency, usdRate);

  if (summary.daySales.length === 0) {
    reportsSalesList.replaceChildren(
      el('div', { className: 'empty-state', textContent: 'لا توجد فواتير مسجلة لهذا اليوم.' })
    );
  } else {
    const saleNodes = summary.daySales.map((sale) => {
      const isVoided = sale.status === 'voided';
      const itemsText = sale.items.map((item) => `${item.title} (×${item.qty})`).join('، ');

      const actionNode = isVoided
        ? el('span', { className: 'void-badge', textContent: 'ملغاة' })
        : el('button', {
            type: 'button',
            className: 'btn btn-ghost btn-sm no-print',
            textContent: 'إلغاء الفاتورة',
            onClick: () => handleVoidSale(sale),
          });

      return el(
        'article',
        { className: `sale-row ${isVoided ? 'is-voided' : ''}` },
        el(
          'div',
          { className: 'sale-meta' },
          el('strong', {
            className: 'num',
            textContent: `${formatTimeArabic(sale.createdAt)} • ${sale.items.length} أصناف`,
          }),
          el('span', { className: 'sale-items-text', textContent: itemsText })
        ),
        el(
          'div',
          { className: 'sale-numbers' },
          el('strong', {
            className: 'num',
            textContent: formatMoney(sale.total, currency, usdRate),
          }),
          actionNode
        )
      );
    });
    reportsSalesList.replaceChildren(...saleNodes);
  }

  if (summary.lowStockItems.length === 0) {
    reportsLowStockList.replaceChildren(
      el('div', { className: 'empty-state', textContent: 'المخزون ممتاز، لا توجد أصناف منخفضة.' })
    );
  } else {
    const lowNodes = summary.lowStockItems.map((p) =>
      el(
        'div',
        { className: 'low-stock-row' },
        el(
          'div',
          {},
          el('strong', { textContent: p.title }),
          el('div', { className: 'sale-items-text num', textContent: `${p.sku} • الحد الأدنى: ${p.minStock}` })
        ),
        el('span', {
          className: `stock-pill ${p.stock <= 0 ? 'is-out' : 'is-low'} num`,
          textContent: p.stock <= 0 ? 'نفد (0)' : `المتبقي: ${p.stock}`,
        })
      )
    );
    reportsLowStockList.replaceChildren(...lowNodes);
  }

  settingShopNameInput.value = shopName;
  settingUsdRateInput.value = String(usdRate);
}

function renderAll() {
  renderTopbarAndBadges();
  renderTodayStrip();
  renderPosChips();
  renderPosGrid();
  renderCart();
  renderInventoryList();
  renderReports();
}

function clearFormErrors() {
  prodFormError.hidden = true;
  prodFormError.replaceChildren();
}

function showFormErrors(box, errors) {
  const list = el(
    'ul',
    {},
    errors.map((msg) => el('li', { textContent: msg }))
  );
  box.replaceChildren(el('strong', { textContent: 'يرجى تصحيح الملاحظات التالية:' }), list);
  box.hidden = false;
}

function openProductFormForCreate() {
  editingProductId = null;
  pendingPhoto = '';
  renderPhotoPreview();
  productForm.reset();
  prodIdInput.value = '';
  prodMinStockInput.value = String(state.settings.defaultMinStock);
  prodColorSelect.value = 'emerald';
  prodSkuInput.value = generateNextSku(state.products);
  productFormHeading.textContent = 'إضافة منتج جديد';
  clearFormErrors();
  productFormCard.hidden = false;
  prodTitleInput.focus();
}

function openProductFormForEdit(product) {
  editingProductId = product.id;
  pendingPhoto = product.photo || '';
  renderPhotoPreview();
  const { currency, usdRate } = state.settings;
  prodIdInput.value = product.id;
  prodTitleInput.value = product.title;
  prodSkuInput.value = product.sku;
  prodCategorySelect.value = CATEGORIES.includes(product.category) ? product.category : 'أخرى';
  prodColorSelect.value = product.colorTag || 'slate';
  prodCostInput.value = String(convertFromIls(product.costPrice, currency, usdRate));
  prodPriceInput.value = String(convertFromIls(product.sellPrice, currency, usdRate));
  prodStockInput.value = String(product.stock);
  prodMinStockInput.value = String(product.minStock);
  productFormHeading.textContent = `تعديل: ${product.title}`;
  clearFormErrors();
  productFormCard.hidden = false;
  prodTitleInput.focus();
}

function closeProductForm() {
  editingProductId = null;
  productForm.reset();
  clearFormErrors();
  productFormCard.hidden = true;
}

function handleAddToCart(productId) {
  const res = addToCart(cart, state.products, productId, 1);
  if (!res.ok) {
    showToast(res.message, 'warn');
    return;
  }
  cart = res.cart;
  renderTopbarAndBadges();
  renderCart();
}

function handleUpdateCartQty(productId, nextQty) {
  const res = setCartItemQty(cart, state.products, productId, nextQty);
  if (!res.ok) {
    showToast(res.message, 'warn');
    return;
  }
  cart = res.cart;
  renderTopbarAndBadges();
  renderCart();
}

function handleCommitSale() {
  const res = commitSale(state, cart, posDiscountInput.value);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  state = res.state;
  cart = [];
  posDiscountInput.value = '0';
  selectedReportDate = getLocalDateKey();
  reportDateInput.value = selectedReportDate;
  renderAll();
  showToast('تم تسجيل البيع وتحديث المخزون بنجاح.', 'success');
  if (res.sale) showReceipt(res.sale);
}

async function handleVoidSale(sale) {
  const confirmed = await askConfirm({
    title: 'إلغاء الفاتورة',
    message: 'هل تريد إلغاء هذه الفاتورة وإرجاع كمياتها إلى المخزون؟ لا يمكن التراجع عن الإلغاء.',
    confirmText: 'نعم، إلغاء الفاتورة',
    danger: true,
  });
  if (!confirmed) return;

  const res = voidSale(state, sale.id);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  state = res.state;
  cart = syncCartWithProducts(cart, state.products);
  renderAll();
  showToast('تم إلغاء الفاتورة واستعادة الكميات للمخزون.', 'success');
}

function handleStockAdjust(productId, delta) {
  const res = adjustProductStock(state, productId, delta);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  state = res.state;
  cart = syncCartWithProducts(cart, state.products);
  renderAll();
}

async function handleDeleteProduct(product) {
  const confirmed = await askConfirm({
    title: 'حذف المنتج',
    message: `سيتم حذف "${product.title}" نهائياً من قائمة المخزون. هل تريد المتابعة؟`,
    confirmText: 'حذف المنتج',
    danger: true,
  });
  if (!confirmed) return;

  const res = deleteProduct(state, product.id);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  state = res.state;
  cart = syncCartWithProducts(cart, state.products);
  if (editingProductId === product.id) {
    closeProductForm();
  }
  renderAll();
  showToast('تم حذف المنتج.', 'success');
}

function handleLoadDemoData() {
  if (!isStoreEmpty(state)) return;
  const demoState = buildDemoState(state.settings);
  const persist = saveStore(demoState);
  if (!persist.ok) {
    showToast(persist.message, 'error');
    return;
  }
  state = demoState;
  selectedReportDate = getLocalDateKey();
  reportDateInput.value = selectedReportDate;
  renderAll();
  showToast('تم تحميل البيانات التجريبية بنجاح.', 'success');
}

async function handleResetDemoData() {
  const confirmed = await askConfirm({
    title: 'إعادة تعيين بيانات العرض',
    message:
      'سيتم استبدال كل المنتجات والمبيعات الحالية ببيانات العرض التجريبي الموجودة في js/config.js. هل تريد المتابعة؟',
    confirmText: 'إعادة التعيين',
    danger: true,
  });
  if (!confirmed) return;

  const demoState = buildDemoState(state.settings);
  const persist = saveStore(demoState);
  if (!persist.ok) {
    showToast(persist.message, 'error');
    return;
  }
  state = demoState;
  cart = [];
  selectedReportDate = getLocalDateKey();
  reportDateInput.value = selectedReportDate;
  renderAll();
  showToast('تمت إعادة تعيين بيانات العرض.', 'success');
}

function handleCurrencyToggle() {
  const nextCurrency = isAlternateCurrency(state.settings.currency)
    ? BASE_CURRENCY.code
    : ALT_CURRENCY.code;
  const nextState = {
    ...state,
    settings: {
      ...state.settings,
      currency: nextCurrency,
    },
  };
  const persist = saveStore(nextState);
  if (!persist.ok) {
    showToast(persist.message, 'error');
    return;
  }
  state = nextState;
  if (!productFormCard.hidden && editingProductId) {
    const edited = state.products.find((p) => p.id === editingProductId);
    if (edited) openProductFormForEdit(edited);
  }
  renderAll();
}

function wireEvents() {
  for (const btn of tabButtons) {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  }

  loadDemoBtn.addEventListener('click', handleLoadDemoData);
  welcomeDemoBtn.addEventListener('click', handleLoadDemoData);
  welcomeAddBtn.addEventListener('click', () => {
    setActiveTab('inventory');
    openProductFormForCreate();
  });

  currencyToggleBtn.addEventListener('click', handleCurrencyToggle);
  if (resetDemoBtn) resetDemoBtn.addEventListener('click', handleResetDemoData);

  if (guideBtn) guideBtn.addEventListener('click', openGuide);
  if (welcomeGuideBtn) welcomeGuideBtn.addEventListener('click', openGuide);
  if (guideCloseBtn) guideCloseBtn.addEventListener('click', closeGuide);
  if (guideModal) {
    guideModal.addEventListener('click', (event) => {
      if (event.target === guideModal) closeGuide();
    });
  }

  if (tourNextBtn) {
    tourNextBtn.addEventListener('click', () => {
      const steps = (CONFIG.tour && CONFIG.tour.steps) || [];
      if (tourIndex >= steps.length - 1) {
        finishTour();
        return;
      }
      tourIndex += 1;
      renderTourStep();
    });
  }
  if (tourSkipBtn) tourSkipBtn.addEventListener('click', finishTour);

  if (receiveStockBtn) receiveStockBtn.addEventListener('click', openReceivePanel);
  if (receiveCancelBtn) receiveCancelBtn.addEventListener('click', closeReceivePanel);
  if (receiveSaveBtn) receiveSaveBtn.addEventListener('click', handleReceiveSave);

  if (stockCountBtn) stockCountBtn.addEventListener('click', openCountPanel);
  if (countCloseBtn) countCloseBtn.addEventListener('click', closeCountPanel);
  if (countSaveBtn) countSaveBtn.addEventListener('click', handleCountSave);
  if (countSearchInput) countSearchInput.addEventListener('input', renderCountList);

  if (prodPhotoInput) prodPhotoInput.addEventListener('change', handlePhotoChange);
  if (prodPhotoRemove) prodPhotoRemove.addEventListener('click', handlePhotoRemove);
  if (receiptCloseBtn) receiptCloseBtn.addEventListener('click', closeReceipt);
  if (receiptPrintBtn) receiptPrintBtn.addEventListener('click', printReceipt);
  if (receiptModal) {
    receiptModal.addEventListener('click', (event) => {
      if (event.target === receiptModal) closeReceipt();
    });
  }

  if (productForm) {
    productForm.addEventListener('input', (event) => {
      if (event.target === prodCostInput || event.target === prodPriceInput) updateMarginHint();
    });
  }
  if (productFormCard && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(() => {
      if (!productFormCard.hidden) updateMarginHint();
    });
    observer.observe(productFormCard, { attributes: true, attributeFilter: ['hidden'] });
  }

  posSearchInput.addEventListener('input', () => {
    posQuery = posSearchInput.value;
    renderPosGrid();
  });

  posDiscountInput.addEventListener('input', () => {
    renderCart();
  });

  clearCartBtn.addEventListener('click', () => {
    cart = [];
    posDiscountInput.value = '0';
    renderTopbarAndBadges();
    renderCart();
  });

  commitSaleBtn.addEventListener('click', handleCommitSale);

  toggleProductFormBtn.addEventListener('click', () => {
    if (productFormCard.hidden) {
      openProductFormForCreate();
    } else {
      closeProductForm();
    }
  });

  prodCancelBtn.addEventListener('click', closeProductForm);

  generateSkuBtn.addEventListener('click', () => {
    prodSkuInput.value = generateNextSku(state.products);
  });

  productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors();

    const payload = {
      title: prodTitleInput.value,
      sku: prodSkuInput.value,
      category: prodCategorySelect.value,
      colorTag: prodColorSelect.value,
      costPrice: prodCostInput.value.trim() === '' ? NaN : prodCostInput.value,
      sellPrice: prodPriceInput.value.trim() === '' ? NaN : prodPriceInput.value,
      stock: prodStockInput.value.trim() === '' ? NaN : prodStockInput.value,
      minStock: prodMinStockInput.value.trim() === '' ? NaN : prodMinStockInput.value,
      photo: pendingPhoto,
    };

    const res = upsertProduct(state, payload, editingProductId);
    if (!res.ok) {
      showFormErrors(prodFormError, res.errors);
      if (res.code === 'QUOTA_EXCEEDED') {
        showToast(res.errors[0], 'error');
      }
      return;
    }

    state = res.state;
    cart = syncCartWithProducts(cart, state.products);
    const wasEdit = Boolean(editingProductId);
    closeProductForm();
    renderAll();
    showToast(wasEdit ? 'تم تحديث بيانات المنتج.' : 'تمت إضافة المنتج للمخزون.', 'success');
  });

  invSearchInput.addEventListener('input', () => {
    invQuery = invSearchInput.value;
    renderInventoryList();
  });

  invCategoryFilter.addEventListener('change', () => {
    invCategory = invCategoryFilter.value;
    renderInventoryList();
  });

  invLowStockCheckbox.addEventListener('change', () => {
    invLowStockOnly = invLowStockCheckbox.checked;
    renderInventoryList();
  });

  reportDateInput.addEventListener('change', () => {
    selectedReportDate = reportDateInput.value || getLocalDateKey();
    renderReports();
  });

  printReportBtn.addEventListener('click', () => {
    printShopName.textContent = `${state.settings.shopName} — الملخص اليومي`;
    printDate.textContent = `التاريخ: ${selectedReportDate} | العملة: ${state.settings.currency}`;
    window.print();
  });

  settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const shopName = settingShopNameInput.value.trim();
    const rateRaw = settingUsdRateInput.value.trim();
    const usdRate = rateRaw === '' ? NaN : Number(rateRaw);

    if (shopName.length < 2 || shopName.length > 50) {
      showToast('اسم المتجر يجب أن يكون بين حرفين و50 حرفاً.', 'error');
      return;
    }

    if (ALT_CURRENCY.enabled && (!Number.isFinite(usdRate) || usdRate <= 0)) {
      showToast(`سعر صرف ${ALT_CURRENCY.label} يجب أن يكون رقماً موجباً أكبر من صفر.`, 'error');
      return;
    }

    const nextState = {
      ...state,
      settings: {
        ...state.settings,
        shopName,
        usdRate: ALT_CURRENCY.enabled ? Math.round(usdRate * 100) / 100 : state.settings.usdRate,
      },
    };

    const persist = saveStore(nextState);
    if (!persist.ok) {
      showToast(persist.message, 'error');
      return;
    }

    state = nextState;
    renderAll();
    showToast('تم حفظ إعدادات المتجر.', 'success');
  });

  exportProductsCsvBtn.addEventListener('click', () => {
    if (state.products.length === 0) {
      showToast('لا توجد منتجات لتصديرها.', 'warn');
      return;
    }
    exportProductsCSV(state.products);
    showToast('تم تصدير ملف المنتجات (CSV).', 'success');
  });

  exportSalesCsvBtn.addEventListener('click', () => {
    if (state.sales.length === 0) {
      showToast('لا توجد مبيعات لتصديرها.', 'warn');
      return;
    }
    exportSalesCSV(state.sales);
    showToast('تم تصدير ملف المبيعات (CSV).', 'success');
  });

  exportJsonBtn.addEventListener('click', () => {
    exportBackupJSON(state);
    showToast('تم تنزيل النسخة الاحتياطية الكاملة (JSON).', 'success');
  });

  importCsvBtn.addEventListener('click', async () => {
    importErrorsBox.hidden = true;
    importErrorsBox.replaceChildren();
    const file = importCsvInput.files?.[0];
    if (!file) {
      showToast('اختر ملف CSV أولاً.', 'warn');
      return;
    }

    const text = await file.text();
    const res = importProductsFromCSV(text, state);
    if (!res.ok) {
      showFormErrors(importErrorsBox, res.errors);
      showToast('فشل استيراد CSV. لم يتم استيراد أي صف.', 'error');
      return;
    }

    state = res.state;
    importCsvInput.value = '';
    renderAll();
    showToast(`تم استيراد ${res.importedCount} منتج بنجاح.`, 'success');
  });

  importJsonBtn.addEventListener('click', async () => {
    const file = importJsonInput.files?.[0];
    if (!file) {
      showToast('اختر ملف JSON أولاً.', 'warn');
      return;
    }

    const confirmed = await askConfirm({
      title: 'استعادة نسخة احتياطية',
      message: 'استعادة ملف JSON ستستبدل البيانات الحالية بالكامل. هل تريد المتابعة؟',
      confirmText: 'استعادة البيانات',
      danger: true,
    });
    if (!confirmed) return;

    const text = await file.text();
    const res = importBackupJSON(text);
    if (!res.ok) {
      showToast(res.message, 'error');
      return;
    }

    state = res.state;
    cart = [];
    importJsonInput.value = '';
    renderAll();
    showToast('تمت استعادة النسخة الاحتياطية بنجاح.', 'success');
  });

  clearAllDataBtn.addEventListener('click', async () => {
    const confirmed = await askConfirm({
      title: 'مسح جميع البيانات',
      message: 'سيتم حذف جميع المنتجات والفواتير من هذا المتصفح نهائياً. يُنصح بتصدير نسخة JSON أولاً.',
      confirmText: 'مسح الكل',
      danger: true,
    });
    if (!confirmed) return;

    const fresh = createDefaultState();
    const persist = saveStore(fresh);
    if (!persist.ok) {
      showToast(persist.message, 'error');
      return;
    }
    state = fresh;
    cart = [];
    closeProductForm();
    renderAll();
    showToast('تم مسح جميع البيانات المحلية.', 'success');
  });
}


const TOUR_KEY = 'daftari_tour_seen_v1';
let tourIndex = 0;
let countProductId = null;
let countDraft = '';
let pendingPhoto = '';
let lastSale = null;

function hasSeenTour() {
  try {
    return localStorage.getItem(TOUR_KEY) === '1';
  } catch {
    return true;
  }
}

function markTourSeen() {
  try {
    localStorage.setItem(TOUR_KEY, '1');
  } catch {
    // ignore storage failures, the tour simply shows again
  }
}

function renderWelcome() {
  const brand = CONFIG.brand || {};
  if (welcomeTagline && brand.tagline) welcomeTagline.textContent = brand.tagline;
  if (welcomePositioning && brand.positioning) welcomePositioning.textContent = brand.positioning;
  if (welcomeAudience && brand.audience) welcomeAudience.textContent = brand.audience;
  if (!welcomeBenefits) return;
  const benefits = (CONFIG.welcome && CONFIG.welcome.benefits) || [];
  welcomeBenefits.replaceChildren(
    ...benefits.map((benefit) =>
      el(
        'li',
        { className: 'welcome-benefit' },
        el('strong', { textContent: benefit.title }),
        el('span', { textContent: benefit.text })
      )
    )
  );
}

function openGuide() {
  const sections = (CONFIG.guide && CONFIG.guide.sections) || [];
  guideBody.replaceChildren(
    ...sections.map((section) =>
      el(
        'section',
        { className: 'guide-section' },
        el('h3', { textContent: section.title }),
        el(
          'ul',
          { className: 'guide-list' },
          ...(section.items || []).map((item) => el('li', { textContent: item }))
        )
      )
    )
  );
  guideModal.hidden = false;
}

function closeGuide() {
  guideModal.hidden = true;
}

function renderTourStep() {
  const steps = (CONFIG.tour && CONFIG.tour.steps) || [];
  const step = steps[tourIndex];
  if (!step) {
    finishTour();
    return;
  }
  if (step.tab) setActiveTab(step.tab);
  tourTitle.textContent = step.title;
  tourText.textContent = step.text;
  tourCounter.textContent = `${tourIndex + 1} / ${steps.length}`;
  tourNextBtn.textContent = tourIndex === steps.length - 1 ? 'ابدأ' : 'التالي';
}

function openTour() {
  const steps = (CONFIG.tour && CONFIG.tour.steps) || [];
  if (steps.length === 0) return;
  tourIndex = 0;
  tourModal.hidden = false;
  renderTourStep();
}

function finishTour() {
  tourModal.hidden = true;
  markTourSeen();
}

function updateMarginHint() {
  if (!prodMarginEl) return;
  const cost = Number(prodCostInput.value);
  const price = Number(prodPriceInput.value);
  if (!Number.isFinite(cost) || !Number.isFinite(price) || price <= 0 || cost < 0) {
    prodMarginEl.textContent = 'الربح والهامش يظهران هنا بعد إدخال التكلفة والسعر.';
    prodMarginEl.className = 'margin-hint';
    return;
  }
  const profit = price - cost;
  const margin = (profit / price) * 100;
  const sym = currencySymbol(state.settings.currency);
  const profitText = `${profit.toFixed(2)} ${sym}`;
  prodMarginEl.textContent = `الربح ${profitText} — الهامش ${margin.toFixed(0)}%`;
  prodMarginEl.className = margin > 0 ? 'margin-hint is-positive' : 'margin-hint is-negative';
}

function openReceivePanel() {
  if (state.products.length === 0) {
    showToast('أضف منتجاً أولاً.', 'warn');
    return;
  }
  closeProductForm();
  receiveProductSelect.replaceChildren(
    ...state.products.map((product) =>
      el('option', {
        value: product.id,
        textContent: `${product.title} — ${product.sku} (${product.stock})`,
      })
    )
  );
  receiveQtyInput.value = '1';
  receivePanel.hidden = false;
}

function closeReceivePanel() {
  receivePanel.hidden = true;
}

function handleReceiveSave() {
  const qty = Number(receiveQtyInput.value);
  if (!Number.isInteger(qty) || qty <= 0) {
    showToast('أدخل كمية صحيحة أكبر من صفر.', 'error');
    return;
  }
  const res = adjustProductStock(state, receiveProductSelect.value, qty);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  state = res.state;
  const persist = saveStore(state);
  if (!persist.ok) {
    showToast(persist.message, 'error');
    return;
  }
  renderAll();
  closeReceivePanel();
  showToast('تمت إضافة الكمية للمخزون.', 'success');
}

function renderCountList() {
  if (!countListEl) return;
  const query = countSearchInput.value.trim().toLowerCase();
  const items = state.products.filter((product) => {
    if (!query) return true;
    return (
      product.title.toLowerCase().includes(query) || product.sku.toLowerCase().includes(query)
    );
  });

  if (items.length === 0) {
    countListEl.replaceChildren(
      el('div', { className: 'empty-state', textContent: 'لا أصناف مطابقة.' })
    );
    return;
  }

  countListEl.replaceChildren(
    ...items.map((product) =>
      el(
        'button',
        {
          type: 'button',
          className: `count-row ${product.id === countProductId ? 'is-active' : ''}`,
          onClick: () => selectCountProduct(product.id),
        },
        el('span', { className: 'count-row-title', textContent: product.title }),
        el('span', { className: 'count-row-sku num', textContent: product.sku }),
        el('span', { className: 'count-row-stock num', textContent: String(product.stock) })
      )
    )
  );
}

function selectCountProduct(productId) {
  countProductId = productId;
  countDraft = '';
  renderCountList();
  renderCountValue();
}

function renderCountValue() {
  const product = state.products.find((p) => p.id === countProductId);
  if (countRecordedEl) countRecordedEl.textContent = product ? String(product.stock) : '—';
  if (countValueEl) countValueEl.textContent = countDraft === '' ? '0' : countDraft;
  if (countSaveBtn) countSaveBtn.disabled = !product || countDraft === '';
}

function buildCountPad() {
  if (!countPadEl) return;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const nodes = keys.map((digit) =>
    el('button', {
      type: 'button',
      className: 'count-key',
      textContent: digit,
      onClick: () => {
        countDraft = (countDraft + digit).slice(0, 6);
        renderCountValue();
      },
    })
  );
  nodes.push(
    el('button', {
      type: 'button',
      className: 'count-key',
      textContent: '0',
      onClick: () => {
        countDraft = (countDraft + '0').slice(0, 6);
        renderCountValue();
      },
    }),
    el('button', {
      type: 'button',
      className: 'count-key count-key-ghost',
      textContent: '⌫',
      onClick: () => {
        countDraft = countDraft.slice(0, -1);
        renderCountValue();
      },
    })
  );
  countPadEl.replaceChildren(...nodes);
}

function openCountPanel() {
  if (state.products.length === 0) {
    showToast('أضف منتجاً أولاً.', 'warn');
    return;
  }
  closeProductForm();
  countPanel.hidden = false;
  countSearchInput.value = '';
  countProductId = state.products[0].id;
  countDraft = '';
  renderCountList();
  renderCountValue();
}

function closeCountPanel() {
  countPanel.hidden = true;
  countProductId = null;
  countDraft = '';
}

function handleCountSave() {
  const product = state.products.find((p) => p.id === countProductId);
  if (!product || countDraft === '') return;
  const target = Number(countDraft);
  if (!Number.isInteger(target) || target < 0) {
    showToast('أدخل عدداً صحيحاً.', 'error');
    return;
  }
  const delta = target - product.stock;
  if (delta === 0) {
    showToast('العدد مطابق للمسجّل، لا تغيير.', 'warn');
    return;
  }
  const res = adjustProductStock(state, product.id, delta);
  if (!res.ok) {
    showToast(res.message, 'error');
    return;
  }
  state = res.state;
  const persist = saveStore(state);
  if (!persist.ok) {
    showToast(persist.message, 'error');
    return;
  }
  const index = state.products.findIndex((p) => p.id === product.id);
  const next = state.products[index + 1] || state.products[0];
  countProductId = next ? next.id : null;
  countDraft = '';
  renderAll();
  renderCountList();
  renderCountValue();
  showToast(`تم جرد ${product.title}: ${target}.`, 'success');
}


function emptyState(title, text) {
  return el(
    'div',
    { className: 'empty-state' },
    el('strong', { textContent: title }),
    el('span', { textContent: text })
  );
}

function renderTodayStrip() {
  if (!todaySalesEl) return;
  const summary = getDailySummary(state, getLocalDateKey());
  const { currency, usdRate } = state.settings;
  todaySalesEl.textContent = formatMoney(summary.salesTotalIls, currency, usdRate);
  todayCountEl.textContent = String(summary.salesCount);
  todayProfitEl.textContent = formatMoney(summary.profitTotalIls, currency, usdRate);
}

function renderPhotoPreview() {
  if (!prodPhotoPreview || !prodPhotoRemove) return;
  if (pendingPhoto) {
    prodPhotoPreview.src = pendingPhoto;
    prodPhotoPreview.hidden = false;
    prodPhotoRemove.hidden = false;
  } else {
    prodPhotoPreview.removeAttribute('src');
    prodPhotoPreview.hidden = true;
    prodPhotoRemove.hidden = true;
  }
}

function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const max = 480;
        const scale = Math.min(1, max / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          resolve('');
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        } catch {
          resolve('');
        }
      };
      image.onerror = () => resolve('');
      image.src = reader.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

async function handlePhotoChange(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('اختر ملف صورة.', 'error');
    return;
  }
  const dataUrl = await compressImage(file);
  if (!dataUrl) {
    showToast('تعذر قراءة الصورة.', 'error');
    return;
  }
  pendingPhoto = dataUrl;
  renderPhotoPreview();
}

function handlePhotoRemove() {
  pendingPhoto = '';
  if (prodPhotoInput) prodPhotoInput.value = '';
  renderPhotoPreview();
}

function showReceipt(sale) {
  if (!receiptModal || !receiptSheet || !sale) return;
  lastSale = sale;
  receiptSheet.innerHTML = renderReceiptHTML(sale, state.settings);
  receiptModal.hidden = false;
}

function closeReceipt() {
  if (receiptModal) receiptModal.hidden = true;
}

function printReceipt() {
  if (!lastSale) return;
  receiptSheet.innerHTML = renderReceiptHTML(lastSale, state.settings);
  document.body.classList.add('receipt-printing');
  window.print();
  window.setTimeout(() => document.body.classList.remove('receipt-printing'), 600);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const { protocol, hostname } = window.location;
  const isAllowedOrigin =
    protocol === 'https:' || hostname === 'localhost' || hostname === '127.0.0.1';

  if (!isAllowedOrigin) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // App remains fully functional without service worker
    });
  });
}

applyBranding();
renderWelcome();
buildCountPad();
populateStaticSelects();
reportDateInput.value = selectedReportDate;
wireEvents();
renderAll();
registerServiceWorker();

if (corrupted) {
  showToast('تعذر قراءة البيانات السابقة، تم بدء دفتر جديد.', 'warn');
}

if (!hasSeenTour()) {
  openTour();
}
