export const STORAGE_KEY = 'daftari_pos_v1';

export function createDefaultState() {
  return {
    version: 1,
    settings: {
      shopName: 'دفتري',
      currency: 'ILS',
      usdRate: 3.7,
      defaultMinStock: 5,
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

  const currency = rawSettings.currency === 'USD' ? 'USD' : 'ILS';
  const usdRateNum = Number(rawSettings.usdRate);
  const usdRate = Number.isFinite(usdRateNum) && usdRateNum > 0 ? Math.round(usdRateNum * 100) / 100 : 3.7;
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
  const now = new Date();
  const isoNow = now.toISOString();

  const products = [
    {
      id: 'prd_demo_1',
      sku: 'EL-101',
      title: 'شاحن سريع Type-C 20W',
      category: 'إلكترونيات',
      colorTag: 'blue',
      costPrice: 18,
      sellPrice: 30,
      stock: 14,
      minStock: 4,
      updatedAt: isoNow,
    },
    {
      id: 'prd_demo_2',
      sku: 'EL-102',
      title: 'كابل شحن مضفر 1.5م',
      category: 'إلكترونيات',
      colorTag: 'blue',
      costPrice: 7,
      sellPrice: 15,
      stock: 3,
      minStock: 5,
      updatedAt: isoNow,
    },
    {
      id: 'prd_demo_3',
      sku: 'DR-201',
      title: 'قهوة عربية سريعة التحضير',
      category: 'مشروبات',
      colorTag: 'amber',
      costPrice: 11,
      sellPrice: 18,
      stock: 22,
      minStock: 6,
      updatedAt: isoNow,
    },
    {
      id: 'prd_demo_4',
      sku: 'GR-301',
      title: 'زيت زيتون بكر 1 لتر',
      category: 'بقالة',
      colorTag: 'emerald',
      costPrice: 38,
      sellPrice: 50,
      stock: 8,
      minStock: 3,
      updatedAt: isoNow,
    },
    {
      id: 'prd_demo_5',
      sku: 'ST-401',
      title: 'دفتر سلك جامعي 200 ورقة',
      category: 'قرطاسية',
      colorTag: 'violet',
      costPrice: 6,
      sellPrice: 12,
      stock: 4,
      minStock: 5,
      updatedAt: isoNow,
    },
    {
      id: 'prd_demo_6',
      sku: 'CL-501',
      title: 'سائل جلي مركز 750 مل',
      category: 'منظفات',
      colorTag: 'rose',
      costPrice: 8,
      sellPrice: 14,
      stock: 16,
      minStock: 4,
      updatedAt: isoNow,
    },
  ];

  const sales = [
    {
      id: 'sal_demo_1',
      createdAt: isoNow,
      items: [
        {
          productId: 'prd_demo_1',
          sku: 'EL-101',
          title: 'شاحن سريع Type-C 20W',
          qty: 1,
          unitCost: 18,
          unitPrice: 30,
        },
        {
          productId: 'prd_demo_3',
          sku: 'DR-201',
          title: 'قهوة عربية سريعة التحضير',
          qty: 2,
          unitCost: 11,
          unitPrice: 18,
        },
      ],
      discount: 2,
      total: 64,
      profit: 24,
      status: 'completed',
      voidedAt: null,
    },
  ];

  return {
    version: 1,
    settings: {
      shopName: existingSettings?.shopName || 'دفتري',
      currency: existingSettings?.currency === 'USD' ? 'USD' : 'ILS',
      usdRate: existingSettings?.usdRate > 0 ? existingSettings.usdRate : 3.7,
      defaultMinStock: 5,
    },
    products,
    sales,
  };
}
