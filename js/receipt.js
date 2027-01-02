import { CONFIG } from './config.js';
import { formatMoney } from './ui.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatDateTime(iso) {
  try {
    return new Intl.DateTimeFormat('ar', {
      dateStyle: 'short',
      timeStyle: 'short',
      numberingSystem: 'latn',
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export function renderReceiptHTML(sale, settings) {
  const { currency, usdRate, shopName } = settings;
  const money = (amount) => formatMoney(amount, currency, usdRate);
  const invoiceNumber = sale.number ? String(sale.number) : String(sale.id).slice(-4);

  const rows = sale.items
    .map(
      (item) => `<tr>
        <td class="receipt-item-name">${escapeHtml(item.title)}</td>
        <td class="num">${item.qty}</td>
        <td class="num">${money(item.unitPrice)}</td>
        <td class="num">${money(item.unitPrice * item.qty)}</td>
      </tr>`
    )
    .join('');

  const subtotal = sale.total + sale.discount;
  const footer = CONFIG.brand.receiptFooter || 'شكراً لزيارتكم';

  return `
    <div class="receipt-head">
      <h3>${escapeHtml(shopName)}</h3>
      <p class="receipt-meta">${escapeHtml(formatDateTime(sale.createdAt))}</p>
      <p class="receipt-meta">فاتورة رقم ${escapeHtml(invoiceNumber)}</p>
    </div>
    <table class="receipt-table">
      <thead>
        <tr><th>الصنف</th><th class="num">كمية</th><th class="num">سعر</th><th class="num">إجمالي</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="receipt-totals">
      <div><span>المجموع الفرعي</span><strong class="num">${money(subtotal)}</strong></div>
      ${sale.discount > 0 ? `<div><span>الخصم</span><strong class="num">- ${money(sale.discount)}</strong></div>` : ''}
      <div class="receipt-total-row"><span>الإجمالي</span><strong class="num">${money(sale.total)}</strong></div>
    </div>
    <p class="receipt-footer">${escapeHtml(footer)}</p>
  `;
}
