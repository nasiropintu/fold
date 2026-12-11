# Third-party notices

Fold is built with the direct dependencies below. Versions are the versions currently resolved by the lockfiles; license identifiers are taken from their package metadata. This list covers direct JavaScript dependencies, not every transitive package or native Rust crate. Review the relevant package license before redistribution. A complete generated SBOM and transitive license report remain required before a stable public release.

## Runtime dependencies

| Package | Version | Declared license | Project / attribution |
| --- | ---: | --- | --- |
| `@pdfsmaller/pdf-decrypt` | 1.0.1 | MIT | [PDFSmaller](https://github.com/pdfsmaller) |
| `@pdfsmaller/pdf-encrypt` | 1.2.0 | MIT | [PDFSmaller](https://github.com/pdfsmaller) |
| `docx` | 9.15.2 | MIT | [Dolan Miu](https://github.com/dolanmiu/docx) |
| `jszip` | 3.10.2 | MIT OR GPL-3.0-or-later | [Stuk](https://github.com/Stuk/jszip) |
| `lucide-react` | 0.468.0 | ISC | [Lucide](https://github.com/lucide-icons/lucide) |
| `mammoth` | 1.13.0 | BSD-2-Clause | [Michael Williamson](https://github.com/mwilliamson/mammoth.js) |
| `pdf-lib` | 1.17.1 | MIT | [Hopding](https://github.com/Hopding/pdf-lib) |
| `pdfjs-dist` | 4.10.38 | Apache-2.0 | [Mozilla PDF.js](https://github.com/mozilla/pdf.js) |
| `pixelmatch` | 8.0.0 | ISC | [Volodymyr Agafonkin](https://github.com/mapbox/pixelmatch) |
| `react` | 19.3.1 | MIT | [Meta](https://github.com/facebook/react) |
| `react-dom` | 19.3.1 | MIT | [Meta](https://github.com/facebook/react) |
| `tesseract.js` | 7.0.0 | Apache-2.0 | [Tesseract.js contributors](https://github.com/naptha/tesseract.js) |
| `workbox-window` | 7.4.1 | MIT | [Google Workbox](https://github.com/GoogleChrome/workbox) |
| `xlsx` | 0.18.5 | Apache-2.0 | [SheetJS](https://github.com/SheetJS/sheetjs) |

## Build and native shell dependencies

| Package | Version | Declared license | Project / attribution |
| --- | ---: | --- | --- |
| `@tauri-apps/api` | 2.13.0 | Apache-2.0 OR MIT | [Tauri](https://github.com/tauri-apps/tauri) |
| `@tauri-apps/cli` | 2.13.0 | Apache-2.0 OR MIT | [Tauri](https://github.com/tauri-apps/tauri) |
| `@types/react` | 19.3.0 | MIT | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| `@types/react-dom` | 19.3.0 | MIT | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) |
| `@vitejs/plugin-react` | 4.7.0 | MIT | [Vite](https://github.com/vitejs/vite-plugin-react) |
| `typescript` | 5.9.3 | Apache-2.0 | [Microsoft](https://github.com/microsoft/TypeScript) |
| `vite` | 6.4.5 | MIT | [Evan You & Vite contributors](https://github.com/vitejs/vite) |
| `vite-plugin-pwa` | 2.0.0 | MIT | [Anthony Fu & contributors](https://github.com/vite-pwa/vite-plugin-pwa) |

The native Rust crate versions are pinned in [`src-tauri/Cargo.lock`](./src-tauri/Cargo.lock). Their individual license texts and notices must be included in the full release SBOM/notices before stable distribution.
