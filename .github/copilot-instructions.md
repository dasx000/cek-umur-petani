<!-- .github/copilot-instructions.md -->
# Copilot / AI agent instructions — Aplikasi Perhitungan Target Petani Milenial

Purpose
- Short, actionable guidance for code edits, debugging, and feature work in this small client-side app.

Quick start (developer)
- Run: open [index.html](index.html) in a browser (no build system). For a local server, run `python -m http.server 8000` from the project root.
- Main entry: [index.html](index.html) loads `script.js` and required CDNs (`xlsx`, `Chart.js`, `chartjs-plugin-datalabels`, `html2pdf`).

Big-picture architecture
- Single-page client-side app: all logic lives in `script.js`. No backend or bundler.
- Data flow: user uploads an Excel/CSV file → FileReader + `xlsx` parses the first sheet → rows[] is processed (age classification) → UI updated (counter, status card) → chart rendered with Chart.js → optional PDF via html2pdf.

Important files
- [index.html](index.html): includes CDN libraries and DOM IDs used by the script.
- [script.js](script.js): single place for all business logic (parsing, validation, charting, PDF export).
- [style.css](style.css): visual classes referenced by `script.js` (`success`, `warning` on `#targetCard`).

Key, discoverable implementation details (copy-edit safe)
- File parsing:
  - The code reads the first sheet only: `const sheet = workbook.Sheets[workbook.SheetNames[0]]`.
  - It converts to array rows via `XLSX.utils.sheet_to_json(sheet, { header: 1 })`.
  - Processing starts at row index 9 (10th row in Excel): `for (let i = 9; i < rows.length; i++)` — this matches the XLS export format from `simluhtan` that places headers/metadata in the first 9 rows.
  - Column mapping used today: NIK = `rows[i][2]` (Excel column C), TTL = `rows[i][3]` (Excel column D). If you change the source file layout, update these indexes accordingly.

- Age calculation logic (exact):
  - `const today = new Date().getFullYear(); let year2 = today - 2000;`
  - If NIK present and long enough: `let yy = nik.toString().substring(10, 12)` and compute `year = yy > year2 ? 1900 + Number(yy) : 2000 + Number(yy)`.
  - Else fallback: parse last 4 chars of TTL `parseInt(text.slice(-4))`.
  - Age buckets: >=40 counts as "above39", 17–39 as "age17to39". Rows missing both NIK and TTL are skipped.

- Validation & constants
  - Allowed extensions: `['xls','xlsx','csv']` (see `processFile()` in `script.js`).
  - Milenial target is hard-coded: `const targetPercent = 23` (update here to change threshold).

- UI IDs & classes to reference in changes
  - Inputs and buttons: `#fileInput`, `#processBtn`, `#clearBtn`, `#pdfBtn`.
  - Output and cards: `#totalData`, `#targetCard`, `#targetStatus`, `#chart`, `#printArea`.
  - `#targetCard` toggles `success` and `warning` CSS classes to indicate status.

Chart and PDF
- Chart: doughnut with labels `['17 - 39 Tahun','Di atas 39 Tahun']`. Data array is `[age17to39, above39]`. Plugin `chartjs-plugin-datalabels` registered at top of `script.js`.
- PDF: `html2pdf()` options are set in `exportPDF()`; filename `Laporan_Klasifikasi_Umur.pdf` and `html2canvas: { scale: 2, useCORS: true }` are important for image quality and cross-origin images.

Editing and debugging tips (practical prompts and examples)
- If asked to change which Excel row to start reading from, update the loop start `i = 9` in `script.js` and test with a real XLS from `simluhtan`.
- To change the NIK/TGL column mapping, edit `nik = rows[i][2]` and `ttl = rows[i][3]`. Example: if NIK moves to column B, use `rows[i][1]`.
- For debugging parsed rows: add `console.log(rows.slice(8, 14))` after `sheet_to_json(...)` to inspect raw data (use browser DevTools console).
- When modifying the target logic, update `const targetPercent = 23` and ensure the UI text uses `minimalMilenial` calculation (`Math.ceil((targetPercent / 100) * total)`).

Testing & verification
- No automated tests exist. Manual verification flow:
  1. Open [index.html](index.html) in browser.
  2. Upload a sample XLS (downloaded from simluhtan) and click `Proses`.
  3. Verify `Total Anggota Poktan`, `Target Status`, chart segments and PDF export.

Behavioral conventions for AI edits
- Make minimal, local changes in `script.js` unless adding features that require new files.
- Preserve existing UX text (Indonesian) unless asked to internationalize.
- Keep external CDN usage unless a new local dependency is explicitly requested.

If anything above is unclear or you'd like more detail (line references, suggested tests, or sample test XLS), tell me which part to expand.
