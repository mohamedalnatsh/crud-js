[العربية](./README.ar.md)

# دفتري (Daftari) — Offline Inventory & POS (`crud-js`)

![Vanilla JS](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=000)
![Zero Dependencies](https://img.shields.io/badge/Build-Zero%20Dependencies-10B981)
![Offline PWA](https://img.shields.io/badge/PWA-Offline--First-38BDF8)
![RTL Arabic](https://img.shields.io/badge/UI-Arabic%20RTL-0F172A)

**Live Demo:** [https://mohamedalnatsh.github.io/crud-js/](https://mohamedalnatsh.github.io/crud-js/)

**Daftari** is an offline-first Arabic (RTL) inventory and point-of-sale web app built for small shops and low-RAM phones. It started life as a basic ~150-line vanilla JS CRUD practice exercise and has since been rebuilt into a practical, dependency-free browser tool that persists data locally and keeps working without an internet connection.

---

## Customisation and handover

Everything a buyer customises lives in one file: `js/config.js` — shop name, colours, currency and exchange rate, categories, and the demo catalogue. The full handover steps (icons, `manifest.webmanifest`, clearing demo data, deployment, checklist) are in [docs/HANDOVER.md](./docs/HANDOVER.md), and the licence in [LICENSE.md](./LICENSE.md).

---

## What It Does

- **Point of Sale (`نقطة البيع`):** Search by product name or SKU, filter by category, tap cards to add items to the active receipt, apply a discount, and complete a sale with **atomic stock deduction** (quantities exceeding available stock are refused).
- **Inventory Management (`المخزون`):** Create, edit, search, and filter products, adjust stock with `-1` / `+1` controls, enforce unique SKUs across create/edit, and validate positive prices and non-negative integer counts.
- **Daily Reports & Print Summary (`التقارير`):** View revenue, estimated gross profit, invoice count, inventory cost value, and low-stock alerts for any selected date, plus a single-page `@media print` daily summary layout.
- **Voiding Invoices (`إلغاء الفاتورة`):** Void a completed sale from the daily log to restore its stock quantities back into inventory exactly once (voided invoices cannot be voided twice).
- **CSV & JSON Backup (`التصدير والنسخ الاحتياطي`):** Export products and sales as **UTF-8 BOM** CSV files (so Arabic text opens cleanly in Microsoft Excel), import products from CSV with full row-level validation (rejecting the whole import if any row fails), and export/restore full JSON snapshots.
- **Offline-First & Quota Guard:** Stores state in `localStorage` (`daftari_pos_v1`), caches the app shell via a versioned Service Worker (`sw.js`), works even when the Service Worker is disabled, and catches `QuotaExceededError` cleanly.
- **Currency Switcher:** Primary **ILS (`₪`)** with a **USD (`$`)** display/input toggle and an editable exchange rate.
- **One-Click Demo Data:** Shows a **Load Demo Data** button only when local storage is empty so visitors can test the full workflow immediately.

---

## Interface & Branding

- **Mobile-First Arabic RTL Layout:** Designed around `>= 44px` touch targets, system fonts (no external font CDNs), and inline SVG category badges instead of stored product images.
- **Inventory Card Status Pills:** Each product card displays a centered Arabic status pill showing its current stock state and count—**Available (`متاح (N)`)**, **Low Stock (`منخفض (N)`)**, or **Out of Stock (`نفد المخزون`)**—making stock scanning fast on small screens.
- **App Icon Set & Installability:** The repository ships a complete icon set at the root (`favicon.svg`, `apple-touch-icon.png`, `icon-32.png`, `icon-64.png`, `icon-128.png`, and `icon-512.png`). `index.html` links the favicon and Apple touch icon, and `manifest.webmanifest` points to the PNG/SVG marks so installing Daftari on a phone or desktop displays the Daftari mark rather than a blank placeholder glyph.

---

## Running It Locally

Because the app uses native ES Modules (`<script type="module">`), opening `index.html` directly via `file://` will be blocked by browser CORS rules. Serve the directory over HTTP instead:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000/](http://localhost:8000/) in your browser.

---

## Stack & Architecture

| Layer | Choice | Notes |
| :--- | :--- | :--- |
| Markup & Styling | HTML5 + CSS3 | Arabic RTL (`dir="rtl"`), system font stack, print stylesheet |
| Logic | Vanilla ES Modules | Zero npm packages, zero build step, relative `./` paths |
| DOM Safety | `createElement` / `textContent` | User-supplied strings never pass through `innerHTML` |
| Persistence | `localStorage` (`daftari_pos_v1`) | Client-side only; includes `QuotaExceededError` handling |
| Offline & Install | `sw.js` + `manifest.webmanifest` | Versioned app-shell cache; registers on HTTPS / `localhost` |

---

## File Map

```text
.
├── index.html               # 3-tab app shell (POS, Inventory, Reports)
├── style.css                # Dark high-contrast RTL styles + print rules
├── manifest.webmanifest     # PWA metadata pointing to the Daftari icon set
├── sw.js                    # Versioned app-shell Service Worker
├── favicon.svg              # Vector favicon
├── apple-touch-icon.png     # iOS / iPadOS home-screen icon
├── icon-32.png              # 32x32 app icon
├── icon-64.png              # 64x64 app icon
├── icon-128.png             # 128x128 app icon
├── icon-512.png             # 512x512 installable PWA icon
└── js/
    ├── app.js               # State wiring, event handlers, Service Worker registration
    ├── storage.js           # localStorage load/save, quota guard, demo data builder
    ├── ui.js                # Safe DOM helpers, inline SVG icons, currency & date formatters
    ├── inventory.js         # Product CRUD, SKU uniqueness check, stock adjustments & filters
    ├── pos.js               # Cart logic, atomic sale commit, single-use void & stock restore
    ├── reports.js           # Daily revenue, estimated profit, and low-stock aggregation
    └── export.js            # UTF-8 BOM CSV export/import (row-level validation) & JSON backup
```

---

## Stored Data Notes

- Everything is stored locally on the visitor's device under the `localStorage` key `daftari_pos_v1`; there is no backend, cloud sync, or external tracking.
- Internal prices and totals are stored in **ILS** (`₪`) so historical sales do not drift if the USD exchange rate is updated later.
- Clearing browser site data deletes local inventory and sales records unless exported beforehand via **JSON Backup** or **CSV**.
