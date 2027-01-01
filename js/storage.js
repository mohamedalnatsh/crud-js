import { CONFIG, BASE_CURRENCY, ALT_CURRENCY, currencyCodes, defaultCurrencyCode } from './config.js';

export const STORAGE_KEY = CONFIG.storage.key;
const ALLOWED_CURRENCIES = new Set(currencyCodes());

export function createDefaultState() {
  return {
    version: 1,
    settings: {
      shopName: CONFIG.brand.shopName,
      currency: defaultCurrencyCode(),
      usdRate: ALT_CURRENCY.rate,
      defaultMinStock: CONFIG.inventory.defaultMinStock,
    },
    products: [],
    sales: [],
  };
}

export function isStoreEmpty(state) {
  return state.products.length === 0 && state.sales.length === 0;
}

export function sanitizeState(raw) {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const rawSettings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const shopName =
    typeof rawSettings.shopName === 'string' && rawSettings.shopName.trim()
      ? rawSettings.shopName.trim().slice(0, 50)
      : fallback.settings.shopName;

  const currency = ALLOWED_CURRENCIES.has(rawSettings.currency)
    ? rawSettings.currency
    : fallback.settings.currency;
  const usdRateNum = Number(rawSettings.usdRate);
  const usdRate =
    Number.isFinite(usdRateNum) && usdRateNum > 0
      ? Math.round(usdRateNum * 100) / 100
      : fallback.settings.usdRate;
  const minStockNum = Number(rawSettings.defaultMinStock);
  const defaultMinStock =
    Number.isInteger(minStockNum) && minStockNum >= 0 ? minStockNum : fallback.settings.defaultMinStock;

  const products = Array.isArray(raw.products)
    ? raw.products.filter((p) => p && typeof p.id === 'string' && typeof p.title === 'string')
    : [];

  const sales = Array.isArray(raw.sales)
    ? raw.sales.filter((s) => s && typeof s.id === 'string' && Array.isArray(s.items))
    : [];

  return {
    version: 1,
    settings: {
      shopName,
      currency,
      usdRate,
      defaultMinStock,
    },
    products,
    sales,
  };
}

export function loadStore() {
  try {
    const rawText = localStorage.getItem(STORAGE_KEY);
    if (!rawText) {
      return { state: createDefaultState(), corrupted: false };
    }
    const parsed = JSON.parse(rawText);
    return { state: sanitizeState(parsed), corrupted: false };
  } catch {
    return { state: createDefaultState(), corrupted: true };
  }
}

export function isQuotaExceededError(err) {
  if (!err || typeof err !== 'object') return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

export function saveStore(state) {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true, bytes: serialized.length };
  } catch (err) {
    if (isQuotaExceededError(err)) {
      return {
        ok: false,
        code: 'QUOTA_EXCEEDED',
        message: 'مساحة التخزين المحلية ممتلئة. صدّر نسخة احتياطية واحذف فواتير قديمة.',
      };
    }
    return {
      ok: false,
      code: 'STORAGE_ERROR',
      message: 'تعذر حفظ البيانات في المتصفح.',
    };
  }
}

export function estimateStorageKB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const bytes = new Blob([raw]).size;
    return (bytes / 1024).toFixed(1);
  } catch {
    return '0.0';
  }
}

export function buildDemoState(existingSettings) {
  const isoNow = new Date().toISOString();
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const defaults = createDefaultState();

  const products = clone(CONFIG.demo.products).map((p) => ({
    minStock: defaults.settings.defaultMinStock,
    ...p,
    updatedAt: isoNow,
  }));

  const sales = clone(CONFIG.demo.sales).map((sale) => ({
    createdAt: isoNow,
    voidedAt: null,
    ...sale,
  }));

  return {
    version: 1,
    settings: {
      shopName: existingSettings?.shopName || defaults.settings.shopName,
      currency: ALLOWED_CURRENCIES.has(existingSettings?.currency)
        ? existingSettings.currency
        : defaults.settings.currency,
      usdRate: existingSettings?.usdRate > 0 ? existingSettings.usdRate : defaults.settings.usdRate,
      defaultMinStock: defaults.settings.defaultMinStock,
    },
    products,
    sales,
  };
}
