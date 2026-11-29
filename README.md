# Farm Profit Hub — Team 9 Project Website

Master's Research Project 02 · Saint Louis University · Fall 2026 · Dr. Tatiana Cardona
Verdant Edge Consulting (Team 9): Sirivennela Bontha, Madhu Sri Nagabhyru (PM), Raviteja Mallela, Nandini Sridhar Bodigum

Case: Vertical Farming — "Where Did the Profit Go?"

## What is in this folder
| Path | What it is |
|---|---|
| `index.html` | The project website (all sections: summary, problem, research, data, dashboard, data flow, solution, architecture, KPIs, roadmap/charter/RACI, app, Data 1 vs Data 2, ethics, lessons, appendix) |
| `css/style.css` | Styles (light orange and light blue theme) |
| `js/main.js` | Navigation, accordions, GSAP + ScrollTrigger animations |
| `js/charts.js` | Dashboard charts (Chart.js), comparison cards, data-flow and architecture diagrams |
| `js/content.js` | Variables table and RACI matrix data |
| `assets/data/` | Dataset 1 and Dataset 2 records, monthly KPIs, research sources (as JS files) |
| `assets/vendor/` | GSAP 3.12.5, ScrollTrigger, ScrollToPlugin, Chart.js 4.4.1, Lucide icons (local copies, no CDN needed) |
| `assets/img/` | Photos, app screenshots, ERD and enterprise architecture diagrams |
| `app/` | The Farm Profit Hub app prototype (includes the Before vs After dashboard in `app/comparison/`) |
| `downloads/` | Dataset 1 and 2 (CSV), KPI workbook (Excel), case study report (Word) |

## Publish on GitHub Pages
1. Create a new public repository on GitHub (for example `farm-profit-hub-site`).
2. Unzip this folder and upload **everything inside it** (not the zip itself): `index.html`, `README.md`, `.nojekyll`, and the `css`, `js`, `assets`, `app` and `downloads` folders. In GitHub: **Add file → Upload files**, drag the files and folders in, then **Commit changes**.
3. Go to **Settings → Pages**, set **Source: Deploy from a branch**, **Branch: main / (root)**, and click **Save**.
4. After 1–2 minutes the site is live at `https://<your-username>.github.io/<repository-name>/`.

The app opens at `.../app/` and the comparison dashboard at `.../app/comparison/`, so one link covers the whole project.

## Notes
- All numbers are calculated from the datasets in `assets/data/` with the same KPI formulas as the Excel workbook.
- "After" values come from the Dataset 2 simulation (waste −14.8%, labor hours −10%), not from real operations.
- Fonts: system font on Apple devices, Inter (Google Fonts) elsewhere.
