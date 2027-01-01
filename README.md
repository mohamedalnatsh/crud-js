# دفتري (Daftari) | Offline shop inventory & POS

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![No build step](https://img.shields.io/badge/build-none-2F855A?style=flat-square)

🌐 [العربية](README.ar.md)

A tiny inventory and point-of-sale app for small shops, built to keep working when the internet does not. Everything lives in the browser: no server, no account, no build step.

> This repository started as a CRUD exercise. It is now دفتري (Daftari), a real tool.

## What it does

- **نقطة البيع (POS)** — search by name or SKU, tap a product to add it to the receipt, set a discount, and complete the sale. Stock is deducted as part of the sale, and a sale that needs more stock than exists is refused instead of going negative.
- **المخزون (Inventory)** — add and edit products (title, SKU, category, cost price, sell price, stock, minimum stock), filter by search, category or low stock, and adjust quantities inline. SKUs are generated automatically and must stay unique.
- **التقارير (Reports)** — today's sales and profit, low-stock warnings, the recent receipts list, and the export/import panel.
- **Void a sale** — cancels a receipt and puts the stock back, exactly once.
- **Backup** — CSV export for products and sales (UTF-8 with BOM, so Arabic opens correctly in Excel), CSV product import with row-by-row validation, and a full JSON backup/restore.
- **Installable and offline** — a web app manifest and a service worker that caches the app shell, so it opens from the home screen with no connection.
- **Currency** — Israeli shekel (₪) as the primary currency with an optional USD ($) view.
- **Demo data** — one button loads a small sample shop so the app can be tried in seconds.

## Running it

ES modules do not load over `file://`, so serve the folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

No dependencies, no `npm install`, no bundler.

## How it is built

| Area | Approach |
| :--- | :--- |
| Structure | One HTML shell, three views, ES modules under `js/` |
| Storage | `localStorage` under the key `daftari_pos_v1`, versioned and sanitised on load |
| Rendering | DOM built with `createElement` and `textContent` only — no `innerHTML` with user data |
| Styling | One stylesheet, dark high-contrast palette, touch targets of at least 44px, print styles for the daily summary |
| Offline | `manifest.webmanifest` plus a service worker with a versioned cache, registered only on https or localhost |

### Files

```
index.html              app shell and the three views
style.css               all styling
manifest.webmanifest    installable app metadata
sw.js                   app-shell cache
js/storage.js           load, save, sanitise, demo data
js/ui.js                DOM helpers, money and date formatting, toasts, confirm dialog
js/inventory.js         product CRUD, SKU rules, stock adjustments, filters, validation
js/pos.js               cart, totals, stock-checked sale commit, void
js/reports.js           daily summary and low-stock list
js/export.js            CSV export/import, JSON backup/restore
js/app.js               tab routing and wiring
```

### Stored data

```js
{
  version: 1,
  settings: { shopName, currency, usdRate, defaultMinStock },
  products: [{ id, sku, title, category, colorTag, costPrice, sellPrice, stock, minStock, updatedAt }],
  sales:    [{ id, createdAt, items: [{ productId, title, qty, unitCost, unitPrice }], discount, total, profit, status }]
}
```

## Known limits

- Data lives in one browser on one device. The JSON backup is the way to move it.
- No multi-user access and no cloud sync: that is deliberate, so it keeps working offline and needs no backend.
- The demo WhatsApp/print outputs are local only.

## License

Personal project, shared for learning. Ask before reusing the name or branding.
