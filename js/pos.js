import { saveStore } from './storage.js';
import { convertToIls, round2 } from './ui.js';

export function getCartCount(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

export function addToCart(cart, products, productId, delta = 1) {
  if (!Number.isInteger(delta) || delta <= 0) {
    return { ok: false, message: 'الكمية المضافة يجب أن تكون عدداً صحيحاً موجباً.' };
  }

  const product = products.find((p) => p.id === productId);
  if (!product) {
    return { ok: false, message: 'المنتج غير موجود في المخزون.' };
  }

  if (product.stock <= 0) {
    return { ok: false, message: `المنتج "${product.title}" نفد من المخزون.` };
  }

  const existing = cart.find((item) => item.productId === productId);
  const nextQty = (existing ? existing.qty : 0) + delta;

  if (nextQty > product.stock) {
    return {
      ok: false,
      message: `الكمية المطلوبة من "${product.title}" تتجاوز المخزون المتاح (${product.stock}).`,
    };
  }

  const nextCart = existing
    ? cart.map((item) => (item.productId === productId ? { ...item, qty: nextQty } : item))
    : [...cart, { productId, qty: nextQty }];

  return { ok: true, cart: nextCart };
}

export function setCartItemQty(cart, products, productId, nextQty) {
  if (!Number.isInteger(nextQty) || nextQty < 0) {
    return { ok: false, message: 'الكمية يجب أن تكون عدداً صحيحاً موجباً.' };
  }

  if (nextQty === 0) {
    return { ok: true, cart: cart.filter((item) => item.productId !== productId) };
  }

  const product = products.find((p) => p.id === productId);
  if (!product) {
    return { ok: false, message: 'المنتج غير موجود في المخزون.' };
  }

  if (nextQty > product.stock) {
    return {
      ok: false,
      message: `الكمية المطلوبة من "${product.title}" تتجاوز المخزون المتاح (${product.stock}).`,
    };
  }

  return {
    ok: true,
    cart: cart.map((item) => (item.productId === productId ? { ...item, qty: nextQty } : item)),
  };
}

export function removeFromCart(cart, productId) {
  return cart.filter((item) => item.productId !== productId);
}

export function syncCartWithProducts(cart, products) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const synced = [];
  for (const item of cart) {
    const prod = byId.get(item.productId);
    if (!prod || prod.stock <= 0) continue;
    const clampedQty = Math.min(item.qty, prod.stock);
    if (clampedQty > 0) {
      synced.push({ productId: item.productId, qty: clampedQty });
    }
  }
  return synced;
}

export function computeCartTotals(cart, products, discountDisplay, currency, usdRate) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = [];
  let subtotalIls = 0;
  let costTotalIls = 0;

  for (const item of cart) {
    const product = byId.get(item.productId);
    if (!product) continue;
    const lineTotalIls = round2(product.sellPrice * item.qty);
    const lineCostIls = round2(product.costPrice * item.qty);
    subtotalIls = round2(subtotalIls + lineTotalIls);
    costTotalIls = round2(costTotalIls + lineCostIls);
    lines.push({ product, qty: item.qty, lineTotalIls });
  }

  const parsedDiscount = Number(discountDisplay);
  const validDiscount = Number.isFinite(parsedDiscount) && parsedDiscount >= 0 ? parsedDiscount : 0;
  const discountIls = convertToIls(validDiscount, currency, usdRate);
  const totalIls = round2(Math.max(0, subtotalIls - discountIls));

  return {
    lines,
    subtotalIls,
    costTotalIls,
    discountIls,
    totalIls,
    discountExceedsSubtotal: discountIls > subtotalIls,
  };
}

export function commitSale(state, cart, discountDisplay = 0) {
  if (!Array.isArray(cart) || cart.length === 0) {
    return { ok: false, message: 'السلة فارغة. أضف منتجاً واحداً على الأقل.' };
  }

  const discountStr = String(discountDisplay ?? '').trim();
  const parsedDiscount = discountStr === '' ? 0 : Number(discountStr);
  if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
    return { ok: false, message: 'قيمة الخصم يجب أن تكون صفراً أو رقماً موجباً.' };
  }

  const productById = new Map(state.products.map((p) => [p.id, p]));
  const deductionsById = new Map();
  const saleItems = [];
  let subtotalIls = 0;
  let costTotalIls = 0;

  for (const cartItem of cart) {
    const product = productById.get(cartItem.productId);
    if (!product) {
      return { ok: false, message: 'أحد المنتجات في السلة لم يعد موجوداً في المخزون.' };
    }

    if (!Number.isInteger(cartItem.qty) || cartItem.qty <= 0) {
      return { ok: false, message: `كمية غير صالحة للمنتج "${product.title}".` };
    }

    const totalRequested = (deductionsById.get(product.id) || 0) + cartItem.qty;
    if (totalRequested > product.stock) {
      return {
        ok: false,
        message: `لا يمكن إتمام البيع: المطلوب من "${product.title}" (${totalRequested}) يتجاوز المخزون المتاح (${product.stock}).`,
      };
    }

    deductionsById.set(product.id, totalRequested);
    subtotalIls = round2(subtotalIls + product.sellPrice * cartItem.qty);
    costTotalIls = round2(costTotalIls + product.costPrice * cartItem.qty);

    saleItems.push({
      productId: product.id,
      sku: product.sku,
      title: product.title,
      qty: cartItem.qty,
      unitCost: product.costPrice,
      unitPrice: product.sellPrice,
    });
  }

  const { currency, usdRate } = state.settings;
  const discountIls = convertToIls(parsedDiscount, currency, usdRate);

  if (discountIls > subtotalIls) {
    return { ok: false, message: 'قيمة الخصم لا يمكن أن تتجاوز المجموع الفرعي للفاتورة.' };
  }

  const totalIls = round2(subtotalIls - discountIls);
  const profitIls = round2(totalIls - costTotalIls);
  const nowIso = new Date().toISOString();

  const nextProducts = state.products.map((product) => {
    const deduct = deductionsById.get(product.id);
    if (!deduct) return product;
    return {
      ...product,
      stock: product.stock - deduct,
      updatedAt: nowIso,
    };
  });

  const newSale = {
    id: `sal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    number: state.sales.length + 1,
    createdAt: nowIso,
    items: saleItems,
    discount: discountIls,
    total: totalIls,
    profit: profitIls,
    status: 'completed',
    voidedAt: null,
  };

  const nextState = {
    ...state,
    products: nextProducts,
    sales: [newSale, ...state.sales],
  };

  const persist = saveStore(nextState);
  if (!persist.ok) {
    return { ok: false, message: persist.message, code: persist.code };
  }

  return { ok: true, state: nextState, sale: newSale };
}

export function voidSale(state, saleId) {
  const targetSale = state.sales.find((s) => s.id === saleId);
  if (!targetSale) {
    return { ok: false, message: 'الفاتورة المطلوبة غير موجودة.' };
  }

  if (targetSale.status === 'voided' || targetSale.voidedAt) {
    return { ok: false, message: 'هذه الفاتورة ملغاة مسبقاً ولا يمكن إلغاؤها مرتين.' };
  }

  const restoreById = new Map();
  for (const item of targetSale.items) {
    const qty = Number(item.qty);
    if (Number.isInteger(qty) && qty > 0) {
      restoreById.set(item.productId, (restoreById.get(item.productId) || 0) + qty);
    }
  }

  const nowIso = new Date().toISOString();
  let restoredProductsCount = 0;

  const nextProducts = state.products.map((product) => {
    const qtyToRestore = restoreById.get(product.id);
    if (!qtyToRestore) return product;
    restoredProductsCount += 1;
    return {
      ...product,
      stock: product.stock + qtyToRestore,
      updatedAt: nowIso,
    };
  });

  const nextSales = state.sales.map((sale) =>
    sale.id === saleId
      ? {
          ...sale,
          status: 'voided',
          voidedAt: nowIso,
        }
      : sale
  );

  const nextState = {
    ...state,
    products: nextProducts,
    sales: nextSales,
  };

  const persist = saveStore(nextState);
  if (!persist.ok) {
    return { ok: false, message: persist.message, code: persist.code };
  }

  return { ok: true, state: nextState, restoredProductsCount };
}
