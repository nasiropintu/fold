# Phase 4 — PDF-to-image output quality

## Objective

Measure the real in-browser PDF-to-image export at representative screen, standard, and print resolutions using a repeatable text-and-vector fixture. Confirm the output image dimensions match the selected resolution and inspect whether fine details remain visible.

## Implementation

- Added a 220 DPI standard option alongside 150 DPI screen and 300 DPI print in the PDF-to-images tool.
- Added `qa/fixtures/pdf-image-quality.pdf`, generated with small text, 0.25–2 pt horizontal and vertical rules, and a filled vector shape.
- Updated `scripts/create-fixtures.mjs` so the fixture can be regenerated.
- Added a regression case verifying the resolution estimator retains 150, 220, and 300 DPI on Letter-sized pages.

## Measurement method

Loaded the synthetic fixture into the local app in Chrome, selected the only page, exported PNG at each setting, and inspected the actual generated ZIP blob from the app. Read the PNG width and height from the exported file bytes. Inspected all three images visually.

Environment: Windows version `10.0.26300.0`; Google Chrome `159.0.8154.58`; page size `612 × 792 pt` (US Letter). No personal document was used.

## Results

| Requested DPI | Expected scale | Exported dimensions | PNG bytes | Result |
| ---: | ---: | ---: | ---: | --- |
| 150 | 2.0833 px/pt | 1,275 × 1,651 | 98,320 | Pass; selected effective DPI retained |
| 220 | 3.0556 px/pt | 1,870 × 2,420 | 184,317 | Pass; selected effective DPI retained |
| 300 | 4.1667 px/pt | 2,550 × 3,301 | 295,018 | Pass; selected effective DPI retained |

Canvas dimensions use ceiling rounding, so the output is occasionally one pixel taller than the nominal point-to-pixel arithmetic. The app's estimate and the exported PNG dimensions matched at each setting. Visual inspection showed text, line weights, vertical rules, and the filled shape rendered without an unexpected low-resolution fallback; 300 DPI retained the most fine detail, as expected. PNG was used because it preserves crisp document edges without JPEG artifacts.

## Acceptance and limits

- All three exports completed and produced valid single-page PNG entries inside ZIP blobs.
- Measured dimensions matched the app's displayed estimate at all three settings.
- The 220 DPI control is present in the UI and covered by the DPI estimator regression test.
- This establishes output sizing and a visual check on one synthetic Letter page. It does not establish quality for scanned photos, unusual page sizes, every browser, nor device memory limits. Check representative real-world documents in a second browser and independent image viewer before release sign-off.

## Verification

- `pnpm test`: 7 tests passed, 0 failed.
- `pnpm build`: passed (TypeScript, Vite, and PWA output).
- `git diff --check`: passed.
