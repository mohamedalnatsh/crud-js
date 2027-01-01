import { CONFIG, BASE_CURRENCY, ALT_CURRENCY, isAlternateCurrency } from './config.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const CATEGORY_ICON_PATHS = {
  بقالة: ['M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z', 'M3 6h18', 'M16 10a4 4 0 0 1-8 0'],
  مشروبات: ['M17 8h1a4 4 0 1 1 0 8h-1', 'M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z', 'M6 2v3', 'M10 2v3', 'M14 2v3'],
  إلكترونيات: ['M13 2L3 14h9l-1 8 10-12h-9l1-8z'],
  قرطاسية: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'],
  منظفات: ['M7 11h10l1 10H6L7 11Z', 'M9 7V4h6v3', 'M9 11V9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2'],
  أخرى: ['M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z'],
};

const ACTION_ICON_PATHS = {
  edit: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'],
  trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  x: ['M18 6 6 18', 'M6 6l12 12'],
};

export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  if (options && typeof options === 'object') {
    for (const [key, value] of Object.entries(options)) {
      if (value === undefined || value === null) continue;
      if (key === 'className') {
        node.className = value;
      } else if (key === 'textContent') {
        node.textContent = String(value);
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dk, dv] of Object.entries(value)) {
          node.dataset[dk] = String(dv);
        }
      } else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === 'disabled' || key === 'hidden' || key === 'checked' || key === 'selected') {
        node[key] = Boolean(value);
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }

  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }
  return node;
}

export function createSvgPaths(paths, size = 18) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

export function createCategoryIcon(category) {
  const paths = CATEGORY_ICON_PATHS[category] || CATEGORY_ICON_PATHS['أخرى'];
  return createSvgPaths(paths, 18);
}

export function createActionIcon(name, size = 18) {
  const paths = ACTION_ICON_PATHS[name] || [];
  return createSvgPaths(paths, size);
}

export function round2(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

function altRate(usdRate) {
  const rate = Number(usdRate) > 0 ? Number(usdRate) : ALT_CURRENCY.rate;
  return rate > 0 ? rate : 1;
}

export function convertFromIls(amountBase, currency, usdRate) {
  const safeAmount = Number(amountBase) || 0;
  if (isAlternateCurrency(currency)) {
    return round2(safeAmount / altRate(usdRate));
  }
  return round2(safeAmount);
}

export function convertToIls(amountDisplay, currency, usdRate) {
  const safeAmount = Number(amountDisplay) || 0;
  if (isAlternateCurrency(currency)) {
    return round2(safeAmount * altRate(usdRate));
  }
  return round2(safeAmount);
}

export function currencySymbol(currency = BASE_CURRENCY.code) {
  return isAlternateCurrency(currency) ? ALT_CURRENCY.symbol : BASE_CURRENCY.symbol;
}

export function formatMoney(amountBase, currency = BASE_CURRENCY.code, usdRate = ALT_CURRENCY.rate) {
  const fixed = convertFromIls(amountBase, currency, usdRate).toFixed(2);
  const c = isAlternateCurrency(currency) ? ALT_CURRENCY : BASE_CURRENCY;
  return c.symbolBefore ? `${c.symbol}${fixed}` : `${fixed} ${c.symbol}`;
}

export function applyBranding() {
  const { brand, theme } = CONFIG;
  const root = document.documentElement;
  if (theme && theme.primary) root.style.setProperty('--primary', theme.primary);
  if (theme && theme.primaryHover) root.style.setProperty('--primary-hover', theme.primaryHover);
  if (theme && theme.accent) root.style.setProperty('--accent', theme.accent);
  if (theme && theme.accentHover) root.style.setProperty('--accent-hover', theme.accentHover);

  const desc = document.querySelector('meta[name="description"]');
  if (desc && brand.description) desc.setAttribute('content', brand.description);

  const subtitle = document.getElementById('brand-subtitle');
  if (subtitle && brand.subtitle) subtitle.textContent = brand.subtitle;

  const welcomeTitle = document.getElementById('welcome-title');
  if (welcomeTitle && brand.welcomeTitle) welcomeTitle.textContent = brand.welcomeTitle;
}

export function getLocalDateKey(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTimeArabic(isoStr) {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('ar-PS', { hour: '2-digit', minute: '2-digit' });
}

export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = el('div', { className: `toast toast-${type}`, role: 'status' });
  const text = el('span', { textContent: message });
  const closeBtn = el(
    'button',
    {
      type: 'button',
      className: 'icon-btn',
      'aria-label': 'إغلاق التنبيه',
      onClick: () => toast.remove(),
    },
    createActionIcon('x', 16)
  );

  toast.append(text, closeBtn);
  container.appendChild(toast);

  window.setTimeout(() => {
    if (toast.isConnected) {
      toast.remove();
    }
  }, 4500);
}

export function askConfirm({ title, message, confirmText = 'تأكيد', danger = false }) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-modal');
    const titleEl = document.getElementById('confirm-title');
    const msgEl = document.getElementById('confirm-message');
    const acceptBtn = document.getElementById('confirm-accept-btn');
    const cancelBtn = document.getElementById('confirm-cancel-btn');

    const prevFocus = document.activeElement;
    titleEl.textContent = title;
    msgEl.textContent = message;
    acceptBtn.textContent = confirmText;
    acceptBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
    modal.hidden = false;
    acceptBtn.focus();

    function cleanup(result) {
      modal.hidden = true;
      acceptBtn.removeEventListener('click', onAccept);
      cancelBtn.removeEventListener('click', onCancel);
      modal.removeEventListener('click', onBackdrop);
      document.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
      resolve(result);
    }

    function onAccept() {
      cleanup(true);
    }

    function onCancel() {
      cleanup(false);
    }

    function onBackdrop(e) {
      if (e.target === modal) cleanup(false);
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') cleanup(false);
    }

    acceptBtn.addEventListener('click', onAccept);
    cancelBtn.addEventListener('click', onCancel);
    modal.addEventListener('click', onBackdrop);
    document.addEventListener('keydown', onKeyDown);
  });
}
