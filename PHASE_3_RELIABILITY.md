# Phase 3 — PDF quality regression checks

## Objective

Keep page selection and PDF-to-image output sizing predictable as the PDF engine changes. Protect the recent image-quality safeguards with repeatable checks that run locally and before GitHub Pages deployment.

## Scope

- Exercise page-range parsing, including invalid and duplicate ranges.
- Measure estimated image dimensions and effective DPI against the 6,000-pixel edge and 12-megapixel per-page ceilings.
- Reject invalid or non-finite page dimensions and DPI rather than generating unsafe canvas sizes.
- Run the checks before the production build in GitHub Actions.

## Acceptance criteria and result

| Measure | Pass condition | Result |
| --- | --- | --- |
| Regression suite | `pnpm test` passes every case | Pass — 6 tests, 0 failures |
| Resolution ceiling | Every tested estimate stays at or below 6,000 px per edge and 12 MP per page | Asserted in tests |
| Requested quality | A standard Letter page at 300 DPI estimates to 2,550 × 3,301 px (canvas dimensions round up) and retains 300 DPI | Asserted in tests |
| Invalid inputs | Zero, negative, NaN, and infinite values fail with a clear error | Asserted in tests |
| Release gate | GitHub Pages build job runs checks before `pnpm build` | Added to workflow |
| Production build | `pnpm build` succeeds | Pass — TypeScript, Vite, and PWA output generated |

## Limits and follow-up

These checks validate sizing math and behavior, not actual rendered sharpness or memory use in a user's browser. Visual comparison at 100% zoom, output inspection in independent PDF/image viewers, and memory testing on representative Windows hardware remain release QA work. They must be recorded with source dimensions, chosen DPI, output dimensions, browser, OS, and viewer before making a visual-quality claim.
