# PDF workflow QA

Run `node scripts/create-fixtures.mjs` to regenerate the local fixtures under `qa/fixtures/`. The scanned-page fixtures use a fixed synthetic 2,550 × 3,300 raster source so output-resolution and memory behavior can be compared without using customer documents. The 201-page file exercises the documented page-count boundary.

## Current baseline

- `pnpm build` passes with TypeScript and Vite (Vite 6.4.5 resolved from the declared `^6.0.5` range).
- `pnpm test` runs the dependency-free Node test suite for page-range parsing, export-resolution estimates and their size limits, invalid estimate inputs, and byte formatting. GitHub Pages runs these checks before building or deploying.
- The production build still warns that `src/lib/pdf.ts` produces a roughly 909 kB minified chunk; the PDF.js worker is roughly 1.38 MB before transfer compression.
- Fixture generation completed and each generated PDF begins with a `%PDF-` signature. The malformed fixture is intentionally invalid after its header.
- `pdf-image-quality.pdf` was exported through the app at 150, 220, and 300 DPI in local Chrome. All emitted PNG dimensions matched the estimates; see [`PHASE_4_IMAGE_EXPORT.md`](../PHASE_4_IMAGE_EXPORT.md).
- Phase 5 exported both `pdf-image-quality.pdf` and `scanned-page.pdf` in Chrome 159 and Edge 158 at all three DPI settings. Dimensions and PNG bytes matched between browsers; five-page image-heavy selection limits were also exercised in Chrome. See [`PHASE_5_CROSS_BROWSER_QA.md`](../PHASE_5_CROSS_BROWSER_QA.md).
- Cross-viewer output checks, device memory checks, and the encrypted fixture remain pending; this is not a full release sign-off.

| Fixture | What to check |
|---|---|
| `basic-3-pages.pdf` | Merge, extract, reorder, export images, and preview |
| `pdf-image-quality.pdf` | Export at 150, 220, and 300 DPI; compare small text, 0.25–2 pt lines, and solid shapes |
| `scanned-page.pdf` | Export a synthetic raster scan at 150, 220, and 300 DPI in Chrome and Edge |
| `scanned-document.png` | Fixed 2,550 × 3,300 px synthetic scan source embedded in scan fixtures |
| `rotated-page.pdf` | Preview orientation, rotate controls, and saved page orientation |
| `image-heavy-5-pages.pdf` | Image-heavy rendering, compression, ZIP sizing, page selection limits, and memory cleanup |
| `form-fields.pdf` | Whether operations preserve or discard interactive form fields; document expected behavior |
| `over-page-limit-201-pages.pdf` | Clear rejection at the 200-page limit |
| `malformed.pdf` | Clear rejection of a damaged PDF |

## Manual output checks

For valid fixtures, run each applicable tool and open the output in two independent viewers (for example, a browser PDF viewer and a desktop reader). Check page count, page order, rotation, visible content, and form-field behavior. Record browser/OS/viewer versions and any differences before release. Chrome and Edge matched for the phase 5 PNG dimensions and bytes, but a second rendering engine and independent end-user image viewer remain pending.

An encrypted fixture is not generated because `pdf-lib` does not create password-protected PDFs. Add one from a trusted local PDF tool when available; use a disposable document with no personal data. Verify a clear password-protected-file error until password entry is implemented.

Large-file and memory behavior still needs device-specific runs. Do not treat the small image-heavy fixture as evidence for near-device-limit performance.

Automated checks verify resolution math and safe canvas bounds; phases 4 and 5 exercised actual in-browser rendering and ZIP generation. See the cross-browser dimensions, byte counts, and environment in [`PHASE_5_CROSS_BROWSER_QA.md`](../PHASE_5_CROSS_BROWSER_QA.md). Repeat with representative user-approved documents, a second rendering engine, and an independent image viewer before release sign-off.
