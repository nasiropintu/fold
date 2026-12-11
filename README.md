# Fold — Free PDF Toolkit

> **Crafted with ❤️ by NasirPintu**  
> *100% Free · Private by Design · Zero Server Uploads*

Fold is a private, browser-based PDF utility suite where all processing runs directly on your device. The app does not upload selected documents to any server or cloud API.

---

## Creator & Vision

**NasirPintu** (Mohammad Nasiruddin Pintu)  
*Creator, Product Architect & Open-Source Builder*

* **Mission:** Build free, privacy-focused tools that let people process supported documents on their own devices.
* **GitHub:** [@nasiropintu](https://github.com/nasiropintu)
* **X (Twitter):** [@nasiropintu](https://x.com/nasiropintu)
* **Instagram:** [@the_np2](https://www.instagram.com/the_np2/)
* **Facebook:** [mohammadnasiruddin.pintu](https://www.facebook.com/mohammadnasiruddin.pintu/)

---

## AI Development Assistance

Fold is creator-led by **NasirPintu**. AI tools have assisted with planning, analysis, and code generation at different stages. The providers listed here do not maintain or endorse Fold:

* **Gemini** *(Google)*
* **Manus**
* **ChatGPT** *(OpenAI)*
* **DeepSeek**
* **Claude** *(Anthropic)*
* **Vibe** *(Mistral)*

---

## Open-Source Community Credits

Selected direct dependency credits:
* **[PDF.js](https://mozilla.github.io/pdf.js/)** *(Mozilla)* — In-browser PDF reading, rendering, and rasterization.
* **[pdf-lib](https://pdf-lib.js.org/)** *(Hopding)* — Client-side PDF page assembly, splitting, rotation, and mutation.
* **[Tesseract.js](https://github.com/naptha/tesseract.js)** *(Tesseract.js contributors)* — Client-side WebAssembly optical character recognition (OCR).
* **[Pixelmatch](https://github.com/mapbox/pixelmatch)** *(Volodymyr Agafonkin)* — Pixel-level image comparison.
* **[@pdfsmaller/pdf-encrypt & decrypt](https://github.com/pdfsmaller)** *(PDFSmaller.com)* — Client-side PDF password encryption and decryption helpers.
* **[SheetJS (xlsx)](https://sheetjs.com/)** *(SheetJS Community)* — In-browser spreadsheet parsing and Excel workbook creation.
* **[docx](https://docx.js.org/)** *(Dolan Miu & Community)* — In-browser Microsoft Word (.docx) document generation.
* **[mammoth.js](https://github.com/mwilliamson/mammoth.js)** *(Michael Williamson)* — Client-side Word (.docx) document parsing.
* **[React and React DOM](https://react.dev/)** *(Meta)* — User interface and rendering.
* **[Vite](https://vitejs.dev/)** *(Yuxi Evan You & Vite Team)* — Modern frontend build tooling.
* **[JSZip](https://stuk.github.io/jszip/)** *(Stuk)* — In-memory ZIP archive generation for file exports.
* **[Lucide Icons](https://lucide.dev/)** *(Lucide Community)* — Crisp open-source interface iconography.
* **[Tauri](https://tauri.app/)** *(Tauri Project)* — Native Windows application shell.

This is not a complete list of direct and transitive dependencies. See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for direct JavaScript dependency license identifiers; the full transitive SBOM is still pending.

---

## Modules

- `src/features/`: separate task screens for merging, splitting/extracting, organizing, image-to-PDF, compression and page-image export.
- `src/components/`: shared file intake, feedback and page-preview UI.
- `src/lib/pdf.ts`: PDF.js reading/rendering and pdf-lib document operations.
- `src-tauri/`: Tauri Windows shell, installer configuration, and platform icon set.
- `src/App.tsx` and `src/styles.css`: navigation shell and visual system.

## Free toolchain

React, Vite, TypeScript, PDF.js, pdf-lib, JSZip and Lucide React are open-source dependencies installed through pnpm. There are no paid APIs, accounts, database, server-side PDF uploads or OCR service.

## Browser limits and compression behavior

For predictable browser memory use, this MVP limits each input PDF to 100 MB and 200 pages; merged output is capped at 200 pages. Image-to-PDF accepts up to 50 images, 30 MB per image, 40 megapixels per image and 150 MB combined. PDF compression currently rebuilds every page as a JPEG image at a selected 150, 220, or 300 DPI setting. This is a lossy fallback: text is no longer searchable or selectable, and interactive content is not preserved. Fold downloads the result only when it is smaller than the original. A content-preserving PDF optimizer is not yet available. Password-protected PDFs and invalid files produce visible errors. OCR and conversion to Word/Excel/PowerPoint are outside this release.

Compression and page-image export can be cancelled during rendering. Compression estimates total rendered pixels before processing and caps output at 100 MB. Page-image export is limited to 30 pages, 30 million rendered pixels, and 100 MB ZIP output; pages are added to the ZIP as blobs to avoid base64 copies. See `qa/README.md` for local QA fixtures and the manual cross-viewer checklist.

## Development

Use `pnpm install`, `pnpm dev`, and `pnpm build`.

The current release notes are in [`CHANGELOG.md`](./CHANGELOG.md). The Windows Tauri installer is built and tested locally; GitHub Actions builds it on updates and publishes it to GitHub Releases for matching version tags. The web/PWA deploys to GitHub Pages from `main`. See [`HANDOVER.md`](./HANDOVER.md) for the current release state, [`RELEASING.md`](./RELEASING.md) for version and tag steps, [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for direct dependency licenses, and [`PROFESSIONAL_DEVELOPMENT_PLAN.md`](./PROFESSIONAL_DEVELOPMENT_PLAN.md) for Android work and remaining release gates. The current Windows installer is unsigned.

---

## License

This project is licensed under the [MIT License](./LICENSE).
