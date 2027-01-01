# CRUDS | Product Management

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Live Demo](https://img.shields.io/badge/Live%20Demo-2F855A?style=flat-square&logo=githubpages&logoColor=white)

🌐 [العربية](README.ar.md)

A small vanilla-JavaScript product manager: add products, edit them in place, delete them and search by title or category, with everything saved in the browser.

**[Open the live demo](https://mohamedalnatsh.github.io/crud-js/)**

---

## Overview

The classic CRUD exercise taken to a usable little tool. The form takes a title, category, price, taxes, ads, discount and count, and calculates the total as you type. Rows render into a table where each one can be edited or deleted, and the whole list is stored in `localStorage` so a refresh does not lose it.

## Features

- **Create, read, update, delete**, one table, one form, no page reloads.
- **Automatic total**, `calcTotal()` computes `(price + taxes + ads) − discount` on every keystroke.
- **Quantity on create**, a count field adds several copies of the same product in one go.
- **Search**, filter the table by title or by category with a dedicated button for each.
- **Local persistence**, the product list is saved in the browser's Local Storage.
- **Dark interface**, a compact dark theme built for fast data entry.

## Tech Stack

| Area | Stack |
| :--- | :--- |
| Markup | HTML5 |
| Styling | CSS3 |
| Logic | Vanilla JavaScript (`crud.js`) |
| Storage | Web Storage API (`localStorage`) |
| Hosting | GitHub Pages |

## Getting Started

No build step and no dependencies. Clone the repository:

```bash
git clone https://github.com/mohamedalnatsh/crud-js.git
cd crud-js
```

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Usage

1. **Create**, fill in the inputs (title, category, price, taxes, ads, discount, count). The total updates automatically; press **Create**.
2. **Search**, type in the search box and choose **Search By Title** or **Search By Category**.
3. **Update**, press **Update** on a row, change the values, then confirm.
4. **Delete**, press **Delete** on a row to remove it for good.

## Project Structure

```text
crud-js/
├── index.html      # form, search controls, results table
├── style.css       # dark theme
└── crud.js         # CRUD logic, total calculation, search, local storage
```

## Author

**Mohamed Abdalnabi (AL-Natsha)**, front-end and software developer.

- GitHub: [@mohamedalnatsh](https://github.com/mohamedalnatsh)
- Portfolio: [mohamedalnatsh.github.io/portfolio](https://mohamedalnatsh.github.io/portfolio/)
- Email: [mohamed.alnatsh@gmail.com](mailto:mohamed.alnatsh@gmail.com)

## License

No license file is included in this repository. Ask the author before reusing the code.
