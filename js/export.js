import { COLOR_TAGS, normalizeSku } from './inventory.js';
import { sanitizeState, saveStore } from './storage.js';
import { getLocalDateKey, round2 } from './ui.js';

const UTF8_BOM = '\uFEFF';
const VALID_COLORS = new Set(COLOR_TAGS.map((c) => c.id));

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function toCSV(headers, rows) {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return `${UTF8_BOM}${lines.join('\r\n')}`;
}

export function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function exportProductsCSV(products) {
  const headers = ['sku', 'title', 'category', 'colorTag', 'costPrice', 'sellPrice', 'stock', 'minStock'];
  const rows = products.map((p) => [
    p.sku,
    p.title,
    p.category,
    p.colorTag || 'slate',
    p.costPrice,
    p.sellPrice,
    p.stock,
    p.minStock,
  ]);
  const csv = toCSV(headers, rows);
  downloadFile(`daftari-products-${getLocalDateKey()}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportSalesCSV(sales) {
  const headers = [
    'saleId',
    'createdAt',
    'status',
    'itemsSummary',
    'discount_ILS',
    'total_ILS',
    'profit_ILS',
    'voidedAt',
  ];
  const rows = sales.map((s) => [
    s.id,
    s.createdAt,
    s.status === 'voided' ? 'voided' : 'completed',
    s.items.map((item) => `${item.title} ×${item.qty}`).join(' | '),
    s.discount,
    s.total,
    s.profit,
    s.voidedAt || '',
  ]);
  const csv = toCSV(headers, rows);
  downloadFile(`daftari-sales-${getLocalDateKey()}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function parseCsvText(rawText) {
  const text = String(rawText || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    return { ok: false, error: 'صيغة CSV غير صالحة: يوجد نص مقتبس غير مغلق.' };
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.trim() !== ''));
  return { ok: true, rows: nonEmptyRows };
}

export function importProductsFromCSV(csvText, state) {
  const parsed = parseCsvText(csvText);
  if (!parsed.ok) {
    return { ok: false, errors: [parsed.error] };
  }

  const rows = parsed.rows;
  if (rows.length < 2) {
    return { ok: false, errors: ['الملف فارغ أو لا يحتوي على صفوف منتجات بعد الترويسة.'] };
  }

  const headerMap = new Map();
  rows[0].forEach((col, index) => {
    headerMap.set(col.trim().toLowerCase(), index);
  });

  const requiredCols = ['sku', 'title', 'category', 'costprice', 'sellprice', 'stock'];
  const missingCols = requiredCols.filter((c) => !headerMap.has(c));
  if (missingCols.length > 0) {
    return {
      ok: false,
      errors: [`أعمدة مطلوبة مفقودة في الترويسة: ${missingCols.join(', ')}`],
    };
  }

  const idxSku = headerMap.get('sku');
  const idxTitle = headerMap.get('title');
  const idxCategory = headerMap.get('category');
  const idxColor = headerMap.get('colortag');
  const idxCost = headerMap.get('costprice');
  const idxSell = headerMap.get('sellprice');
  const idxStock = headerMap.get('stock');
  const idxMinStock = headerMap.get('minstock');

  const existingSkus = new Set(state.products.map((p) => normalizeSku(p.sku)));
  const seenFileSkus = new Set();
  const errors = [];
  const candidateProducts = [];
  const nowIso = new Date().toISOString();

  for (let r = 1; r < rows.length; r += 1) {
    const rowNum = r + 1;
    const cols = rows[r];

    const sku = normalizeSku(cols[idxSku] ?? '');
    const title = String(cols[idxTitle] ?? '').trim();
    const category = String(cols[idxCategory] ?? '').trim();
    const colorRaw = idxColor !== undefined ? String(cols[idxColor] ?? '').trim().toLowerCase() : 'slate';
    const costStr = String(cols[idxCost] ?? '').trim();
    const sellStr = String(cols[idxSell] ?? '').trim();
    const stockStr = String(cols[idxStock] ?? '').trim();
    const minStockStr = idxMinStock !== undefined ? String(cols[idxMinStock] ?? '').trim() : '';

    const costRaw = costStr === '' ? NaN : Number(costStr);
    const sellRaw = sellStr === '' ? NaN : Number(sellStr);
    const stockRaw = stockStr === '' ? NaN : Number(stockStr);
    const minStockVal = minStockStr === '' ? state.settings.defaultMinStock : Number(minStockStr);

    if (!sku || sku.length > 32) {
      errors.push(`صف ${rowNum}: رمز SKU مطلوب وبحد أقصى 32 حرفاً.`);
    } else if (seenFileSkus.has(sku)) {
      errors.push(`صف ${rowNum}: رمز SKU (${sku}) مكرر داخل ملف الاستيراد.`);
    } else if (existingSkus.has(sku)) {
      errors.push(`صف ${rowNum}: رمز SKU (${sku}) موجود مسبقاً في المخزون.`);
    } else {
      seenFileSkus.add(sku);
    }

    if (title.length < 2 || title.length > 80) {
      errors.push(`صف ${rowNum}: اسم المنتج يجب أن يكون بين حرفين و80 حرفاً.`);
    }

    if (!category) {
      errors.push(`صف ${rowNum}: الفئة مطلوبة.`);
    }

    if (!Number.isFinite(costRaw) || costRaw <= 0) {
      errors.push(`صف ${rowNum}: سعر التكلفة يجب أن يكون رقماً أكبر من صفر.`);
    }

    if (!Number.isFinite(sellRaw) || sellRaw <= 0) {
      errors.push(`صف ${rowNum}: سعر البيع يجب أن يكون رقماً أكبر من صفر.`);
    }

    if (!Number.isInteger(stockRaw) || stockRaw < 0) {
      errors.push(`صف ${rowNum}: الكمية يجب أن تكون عدداً صحيحاً موجباً أو صفراً.`);
    }

    if (!Number.isInteger(minStockVal) || minStockVal < 0) {
      errors.push(`صف ${rowNum}: حد التنبيه يجب أن يكون عدداً صحيحاً موجباً أو صفراً.`);
    }

    if (errors.length === 0) {
      candidateProducts.push({
        id: `prd_${Date.now()}_${r}_${Math.random().toString(36).slice(2, 5)}`,
        sku,
        title,
        category,
        colorTag: VALID_COLORS.has(colorRaw) ? colorRaw : 'slate',
        costPrice: round2(costRaw),
        sellPrice: round2(sellRaw),
        stock: stockRaw,
        minStock: minStockVal,
        updatedAt: nowIso,
      });
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const nextState = {
    ...state,
    products: [...candidateProducts, ...state.products],
  };

  const persist = saveStore(nextState);
  if (!persist.ok) {
    return { ok: false, errors: [persist.message], code: persist.code };
  }

  return { ok: true, state: nextState, importedCount: candidateProducts.length };
}

export function exportBackupJSON(state) {
  const payload = JSON.stringify(state, null, 2);
  downloadFile(`daftari-backup-${getLocalDateKey()}.json`, payload, 'application/json;charset=utf-8;');
}

export function importBackupJSON(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, message: 'ملف JSON تالف أو غير صالح.' };
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.products) || !Array.isArray(parsed.sales)) {
    return { ok: false, message: 'هيكل النسخة الاحتياطية غير مطابق لبيانات دفتري.' };
  }

  const sanitized = sanitizeState(parsed);
  const seenSkus = new Set();

  for (let i = 0; i < sanitized.products.length; i += 1) {
    const p = sanitized.products[i];
    const sku = normalizeSku(p.sku);
    const cost = Number(p.costPrice);
    const sell = Number(p.sellPrice);
    const stock = Number(p.stock);
    const minStock = Number(p.minStock);

    if (
      !sku ||
      seenSkus.has(sku) ||
      !Number.isFinite(cost) ||
      cost <= 0 ||
      !Number.isFinite(sell) ||
      sell <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      !Number.isInteger(minStock) ||
      minStock < 0
    ) {
      return {
        ok: false,
        message: `النسخة الاحتياطية تحتوي على بيانات منتج غير صالحة عند العنصر رقم ${i + 1}.`,
      };
    }

    seenSkus.add(sku);
    sanitized.products[i] = {
      ...p,
      sku,
      costPrice: round2(cost),
      sellPrice: round2(sell),
      stock,
      minStock,
      colorTag: VALID_COLORS.has(p.colorTag) ? p.colorTag : 'slate',
      category: String(p.category || 'أخرى').trim() || 'أخرى',
    };
  }

  for (let i = 0; i < sanitized.sales.length; i += 1) {
    const s = sanitized.sales[i];
    const total = Number(s.total);
    const profit = Number(s.profit);
    const discount = Number(s.discount ?? 0);
    if (!Number.isFinite(total) || total < 0 || !Number.isFinite(profit) || !Number.isFinite(discount) || discount < 0) {
      return {
        ok: false,
        message: `النسخة الاحتياطية تحتوي على بيانات فاتورة غير صالحة عند الفاتورة رقم ${i + 1}.`,
      };
    }
    sanitized.sales[i] = {
      ...s,
      discount: round2(discount),
      total: round2(total),
      profit: round2(profit),
      status: s.status === 'voided' ? 'voided' : 'completed',
      voidedAt: s.status === 'voided' ? s.voidedAt || new Date().toISOString() : null,
    };
  }

  const persist = saveStore(sanitized);
  if (!persist.ok) {
    return { ok: false, message: persist.message, code: persist.code };
  }

  return { ok: true, state: sanitized };
}
