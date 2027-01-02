import { CONFIG } from './config.js';
import { saveStore } from './storage.js';
import { convertToIls, round2 } from './ui.js';

export const CATEGORIES = CONFIG.categories;
export const COLOR_TAGS = CONFIG.colorTags;

const VALID_COLOR_IDS = new Set(COLOR_TAGS.map((c) => c.id));

export function normalizeSku(sku) {
  return String(sku || '').trim().toUpperCase();
}

export function generateNextSku(products) {
  const existing = new Set(products.map((p) => normalizeSku(p.sku)));
  let num = products.length + 101;
  while (existing.has(`DF-${num}`)) {
    num += 1;
  }
  return `DF-${num}`;
}

export function isLowStock(product) {
  return Number(product.stock) <= Number(product.minStock);
}

export function getLowStockProducts(products) {
  return products
    .filter(isLowStock)
    .slice()
    .sort((a, b) => a.stock - b.stock);
}

export function filterProducts(products, { query = '', category = 'all', lowStockOnly = false } = {}) {
  const q = String(query).trim().toLowerCase();
  return products.filter((p) => {
    if (category && category !== 'all' && p.category !== category) {
      return false;
    }
    if (lowStockOnly && !isLowStock(p)) {
      return false;
    }
    if (q) {
      const inTitle = p.title.toLowerCase().includes(q);
      const inSku = p.sku.toLowerCase().includes(q);
      const inCat = p.category.toLowerCase().includes(q);
      if (!inTitle && !inSku && !inCat) return false;
    }
    return true;
  });
}

export function validateProductInput(raw, existingProducts, editingId = null) {
  const errors = [];

  const title = String(raw.title || '').trim();
  if (title.length < 2 || title.length > 80) {
    errors.push('اسم المنتج يجب أن يكون بين حرفين و80 حرفاً.');
  }

  const sku = String(raw.sku || '').trim();
  const normalizedSku = normalizeSku(sku);
  if (!normalizedSku || normalizedSku.length > 32) {
    errors.push('رمز المنتج (SKU) مطلوب وبحد أقصى 32 حرفاً.');
  } else {
    const duplicate = existingProducts.find(
      (p) => normalizeSku(p.sku) === normalizedSku && p.id !== editingId
    );
    if (duplicate) {
      errors.push(`رمز المنتج (${sku}) مستخدم بالفعل للمنتج "${duplicate.title}".`);
    }
  }

  const category = String(raw.category || '').trim();
  if (!category) {
    errors.push('يرجى اختيار فئة المنتج.');
  }

  const colorTag = VALID_COLOR_IDS.has(raw.colorTag) ? raw.colorTag : 'slate';

  const costRaw = Number(raw.costPrice);
  if (!Number.isFinite(costRaw) || costRaw <= 0) {
    errors.push('سعر التكلفة يجب أن يكون رقماً موجباً أكبر من صفر.');
  }

  const sellRaw = Number(raw.sellPrice);
  if (!Number.isFinite(sellRaw) || sellRaw <= 0) {
    errors.push('سعر البيع يجب أن يكون رقماً موجباً أكبر من صفر.');
  }

  const stockRaw = Number(raw.stock);
  if (!Number.isInteger(stockRaw) || stockRaw < 0) {
    errors.push('كمية المخزون يجب أن تكون عدداً صحيحاً موجباً أو صفراً.');
  }

  const minStockRaw = Number(raw.minStock);
  if (!Number.isInteger(minStockRaw) || minStockRaw < 0) {
    errors.push('حد تنبيه النقص يجب أن يكون عدداً صحيحاً موجباً أو صفراً.');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      title,
      sku: normalizedSku,
      category,
      colorTag,
      costPrice: round2(costRaw),
      sellPrice: round2(sellRaw),
      stock: stockRaw,
      minStock: minStockRaw,
    },
  };
}

export function upsertProduct(state, rawInput, editingId = null) {
  const validation = validateProductInput(rawInput, state.products, editingId);
  if (!validation.ok) {
    return { ok: false, errors: validation.errors };
  }

  const { currency, usdRate } = state.settings;
  const costIls = convertToIls(validation.data.costPrice, currency, usdRate);
  const sellIls = convertToIls(validation.data.sellPrice, currency, usdRate);

  if (costIls <= 0 || sellIls <= 0) {
    return { ok: false, errors: ['الأسعار يجب أن تكون أكبر من صفر بعد التحويل.'] };
  }

  const nowIso = new Date().toISOString();
  let nextProducts;
  let savedProduct;

  if (editingId) {
    const idx = state.products.findIndex((p) => p.id === editingId);
    if (idx === -1) {
      return { ok: false, errors: ['المنتج المطلوب تعديله غير موجود.'] };
    }
    savedProduct = {
      ...state.products[idx],
      ...validation.data,
      costPrice: costIls,
      sellPrice: sellIls,
      updatedAt: nowIso,
    };
    nextProducts = state.products.map((p, i) => (i === idx ? savedProduct : p));
  } else {
    savedProduct = {
      id: `prd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...validation.data,
      costPrice: costIls,
      sellPrice: sellIls,
      updatedAt: nowIso,
    };
    nextProducts = [savedProduct, ...state.products];
  }

  if (typeof rawInput.photo === 'string') {
    savedProduct = { ...savedProduct, photo: rawInput.photo.slice(0, 400000) };
    nextProducts = nextProducts.map((product) => (product.id === savedProduct.id ? savedProduct : product));
  }

  const nextState = { ...state, products: nextProducts };
  const persist = saveStore(nextState);
  if (!persist.ok) {
    return { ok: false, errors: [persist.message], code: persist.code };
  }

  return { ok: true, state: nextState, product: savedProduct };
}

export function adjustProductStock(state, productId, delta) {
  const idx = state.products.findIndex((p) => p.id === productId);
  if (idx === -1) {
    return { ok: false, message: 'المنتج غير موجود.' };
  }

  const target = state.products[idx];
  const nextStock = target.stock + delta;
  if (!Number.isInteger(nextStock) || nextStock < 0) {
    return { ok: false, message: 'لا يمكن أن تقل كمية المخزون عن صفر.' };
  }

  const updated = {
    ...target,
    stock: nextStock,
    updatedAt: new Date().toISOString(),
  };

  const nextState = {
    ...state,
    products: state.products.map((p, i) => (i === idx ? updated : p)),
  };

  const persist = saveStore(nextState);
  if (!persist.ok) {
    return { ok: false, message: persist.message, code: persist.code };
  }

  return { ok: true, state: nextState, product: updated };
}

export function deleteProduct(state, productId) {
  const exists = state.products.some((p) => p.id === productId);
  if (!exists) {
    return { ok: false, message: 'المنتج غير موجود.' };
  }

  const nextState = {
    ...state,
    products: state.products.filter((p) => p.id !== productId),
  };

  const persist = saveStore(nextState);
  if (!persist.ok) {
    return { ok: false, message: persist.message, code: persist.code };
  }

  return { ok: true, state: nextState };
}
