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
      el('div', {
        className: 'empty-state',
        textContent:
          state.products.length === 0
            ? 'لا توجد منتجات بعد. أضف منتجات من تبويب المخزون أو حمّل البيانات التجريبية.'
            : 'لا توجد منتجات مطابقة لبحثك.',
      })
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
      el('div', {
        className: 'empty-state',
        textContent:
          state.products.length === 0
            ? 'المخزون فارغ حالياً. اضغط "إضافة منتج جديد" للبدء.'
            : 'لا توجد نتائج مطابقة للتصفية الحالية.',
      })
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
populateStaticSelects();
reportDateInput.value = selectedReportDate;
wireEvents();
renderAll();
registerServiceWorker();

if (corrupted) {
  showToast('تعذر قراءة البيانات السابقة، تم بدء دفتر جديد.', 'warn');
}
