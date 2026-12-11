# Fold — Professional Product Development Plan

**Status:** Active product roadmap · Windows desktop shell built and tested; Android work remains  
**Purpose:** Move Fold from a browser MVP to a maintained, privacy-first product for Android and Windows, while keeping the existing web app working.  
**Current delivery:** The repository has a Tauri Windows desktop shell and a locally built, tested unsigned NSIS installer. GitHub Actions now build the Windows installer on updates and deploy the web/PWA from `main`; matching version tags publish installer releases. Android shell, native Android file/camera integrations, Windows code signing, and public release validation remain outstanding.

## 1. Executive recommendation

Keep the existing React/TypeScript application as Fold's shared interface and PDF-processing layer. Run it as the existing web/PWA product and add a **Tauri 2 native shell** for the first desktop and Android releases. Tauri supports a web frontend with native Rust, Kotlin, and other platform code across desktop and mobile. This is a promising single-shell fit, but the project must pass a short Android/Windows file-workflow proof before committing to it. [Tauri overview](https://v2.tauri.app/start/)

Do not rewrite PDF processing in Rust or duplicate every feature in Kotlin as the first step. First make platform-dependent file, camera, sharing, and update behavior explicit behind small interfaces. Keep PDF processing on-device in the shared TypeScript core until measurements show a specific operation needs a native implementation.

Ship a **curated, tested native tool set** first. Keep the web edition available while native compatibility and reliability are established. Do not call a tool production-ready because its button exists: every launch feature needs an acceptance test and documented limitations.

## 2. Current-state audit

### What already exists

- React 19, TypeScript, Vite, PDF.js, pdf-lib, and a GitHub Pages PWA build.
- Twenty-four listed PDF tools, including PDF-to-images, raster compression, camera scanning, OCR, redaction, password protection, office conversion, repair, and AI summarization.
- Browser-only file selection and export, Web Workers in some operations, cancellation/progress UI in selected tools, 100 MB and 200-page input limits, and image-export pixel limits.
- An interactive About modal and creator/credits content already exist in [AboutModal.tsx](./src/components/AboutModal.tsx). The plan is to **upgrade this modal**, not create a second About section.
- A production build and a seven-case Node regression suite run in the Pages workflow.
- Phases 4 and 5 measured synthetic PDF-to-image output in Chrome and Edge.

### Gaps that matter before a native release

- There is no Android project, Android package, native permission model, Windows code signature, or app-update process. The Windows shell and unsigned NSIS installer exist; CI and tagged release automation are being added.
- The app's file and camera interactions call browser APIs directly. Android document-provider URIs, app lifecycle, camera access, and save/share flows need native adapters.
- `src/lib/pdf.ts` is about 800 lines and mixes file validation, document operations, rendering, limits, and download behavior. That makes platform and memory changes harder to isolate.
- Automated coverage is mostly sizing logic. There are no broad feature integration tests, native UI tests, upgrade/uninstall tests, or a release platform matrix.
- The About modal now shows the package version, changelog link, platform availability, and selected credits. A full privacy policy, dynamic per-version “What's New” experience, and complete transitive attribution/licensing report are still outstanding.
- `qa/README.md` still identifies independent-viewer, non-Chromium, real-document, encrypted-fixture, and device-memory checks as pending.
- The 24-tool breadth is not matched by equal evidence. Security-sensitive and reconstruction claims need higher proof standards than simple page conversion.

## 3. Product decisions and working assumptions

Use these as planning defaults; confirm them before the native beta:

1. **Initial platforms:** Windows x64 desktop and Android phones/tablets. “PC” means Windows for the first installer because the project has repeatedly requested a Windows installer. macOS, Linux, and Windows ARM64 stay later targets until demanded.
2. **Privacy promise:** Selected documents are processed on-device. No account, upload, telemetry, or advertising is required. If any future support diagnostics are added, they are explicitly opt-in and exclude document content, names, paths, and extracted text.
3. **Native runtime:** Time-box a Tauri 2 proof of concept. If it fails Android document import/export, Windows packaging, or representative PDF performance, compare a split Capacitor-on-Android/Tauri-on-desktop design before expanding the native codebase.
4. **Processing ownership:** Keep one shared TypeScript PDF core initially. Native code owns operating-system integration and only takes over a measured bottleneck or capability that the WebView cannot safely provide.
5. **Distribution:** Produce signed Windows installer artifacts and a signed Android APK/AAB. Store publishing, paid signing services, update hosting, and account fees require an explicit cost/distribution decision before release.

Tauri's Android file picker returns Android `content://` URIs, and Android's Storage Access Framework is the intended user-mediated route for opening and creating shared documents. Do not request broad storage access when the user-picked document URI is enough. [Tauri dialog plugin](https://v2.tauri.app/plugin/dialog/), [Android Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files)

## 4. Target architecture

```text
Fold web/PWA ───────────────────────┐
                                    ├── Shared React UI and PDF domain core
Fold Tauri Windows shell ───────────┤
                                    └── Platform adapter contract
Fold Tauri Android shell ─────────────── dialogs, scoped file access, camera, share,
                                         lifecycle, updates, app-private temporary files
```

### Shared application

- Keep the web PWA deployable without Tauri installed.
- Refactor the PDF library incrementally into cohesive modules: validation/limits, document operations, render/export, compression, and output naming/download.
- Move browser-specific behavior behind typed interfaces such as `DocumentPicker`, `DocumentSaver`, `CameraCapture`, `ShareSheet`, `TemporaryStorage`, `AppInfo`, and `UpdateService`.
- Provide web implementations using browser APIs and Tauri implementations using native dialogs/plugins. Feature screens depend on these interfaces rather than checking `isAndroid` or `window.__TAURI__` throughout the UI.
- Give every operation a common contract for input validation, cancellation, progress, error codes, output metadata, and cleanup.
- Do not retain originals after an operation unless a user explicitly chooses to save them. Keep transient data in memory or app-private temporary storage and clean it on success, cancel, expiry, and startup recovery.

### Native boundaries and security

- Use Tauri capability files with the smallest permissions required for each platform and screen. Keep file access scoped to app data or a file the user selected; never grant unrestricted filesystem access to the web UI. [Tauri capabilities](https://v2.tauri.app/security/capabilities/), [Tauri filesystem scopes](https://v2.tauri.app/plugin/file-system/)
- On Android, import via the system document picker and retain URI permission only for the operation/session that needs it. Save with the system create-document flow; use Android's native share sheet for deliberate sharing.
- Put Android camera capture behind a native plugin only if browser camera behavior fails the device matrix. Ask for camera permission at the moment of use and explain why.
- Keep native commands narrow, typed, and testable. Never expose a generic `readAnyPath`, arbitrary shell execution, or unrestricted file write command to the frontend.
- Keep update/signing keys out of the repository. Verify release signatures and document recovery/rotation procedures before enabling automatic updates.

Tauri uses explicit per-window capabilities and filesystem scopes; its documentation warns that broad permissions weaken the boundary. This should be treated as an architectural requirement, not a finishing detail. [Tauri capability security](https://v2.tauri.app/security/capabilities/)

## 5. Feature scope for the first native release

### Native 1.0 candidate

Start with the tools most likely to work reliably on both phone and desktop:

- Merge, split/extract, reorder, rotate, crop.
- Images to PDF and PDF to images (PNG/JPG, explicit DPI and pixel limits).
- Compression with a clear “rasterized and lossy” explanation and before/after size comparison.
- Page numbers and text watermark.
- Local scan-to-PDF with a deliberate Android camera flow.

The release gate is evidence, not this list: each feature stays in Native 1.0 only after tests pass on minimum supported devices and it has accessible progress, cancellation, failure, and save behavior.

### Hold for a later native release or label as advanced/beta

- OCR, AI summarization, office conversion, workflow automation, and document comparison: higher download/memory/performance cost or a more complex interaction model. Keep these on the web edition until the native memory and UX budget is measured.
- Forms, signing, password protection/unlock, redaction, and repair: these can affect document integrity or security expectations. Review claims, permissions, and outputs independently before presenting them as finished security features. Describe the current visual signature accurately as a visible signature mark unless cryptographic signing is implemented.
- Use feature flags or a clearly labelled Advanced/Preview area. Do not delete web tools simply to make the native home screen look smaller; measure user need and support burden first.

### Quality bar for sensitive claims

- Redaction: verify that covered text and image content cannot be recovered from the saved file or copied from text layers; document rasterization and quality tradeoffs.
- Protection: verify encryption algorithms, password handling, permissions, and compatibility in independent PDF readers. Do not offer obsolete algorithms as equivalent to modern protection.
- Repair: preserve a source copy, report what was reconstructed, and reject outputs that fail independent parsing/render checks.
- Compression: make the lossy raster workflow unmistakable; never silently replace the source or imply a smaller file is a better file.

## 6. About, changelog, settings, and support

### About & Credits

Extend the current modal into a proper About/Help area with:

- Product name, semantic version, release channel, platform, and build number from one build-time source of truth.
- Mission, creator profile and verified links, required attribution, and accurate open-source/AI collaboration credits.
- Plain-language privacy statement: where processing happens, when files are written to temporary storage, and how to clear it.
- Links to the changelog, privacy policy, license/third-party notices, help/known limitations, and a security contact.
- Verify every claim against the built binaries and dependency list; remove “verified” badges or fixed claims that Fold cannot substantiate.

### Changelog and “What’s new”

- Add a root `CHANGELOG.md` following Keep a Changelog with SemVer release headings and Added/Changed/Fixed/Security sections.
- Require a changelog entry for user-visible changes in pull requests or commits.
- Show a compact “What’s new” panel once per installed version after an update, with a direct link to the full changelog and a dismiss/skip option.
- Store only the last-seen app version locally. Do not add analytics to measure opens or dismissals.
- Generate release notes from the tagged changelog; installer and Android version numbers must match the About page.

### Settings and help

- Add only settings with clear user value: theme, language-ready strings, default image format/DPI, temporary-file cleanup, and update channel where applicable.
- Add a visible privacy/help page, supported file/size/page limits, known lossy behavior, and troubleshooting steps.
- Add an in-app “Report a problem” path that asks before sharing any diagnostic data. Default report contains app version/platform and user-written message only; never attach a PDF automatically.

## 7. Staged implementation plan and exit gates

| Stage | Work | Exit gate |
|---|---|---|
| **0 — Product contract** | Confirm Windows-only vs later desktop targets, Android minimum OS/device class, distribution channels, app identity, language, cost constraints, privacy promise, and Native 1.0 tools. Record ADRs. | One signed-off support matrix, feature list, threat/privacy statement, and release-channel decision. |
| **1 — Engineering foundation** | Add architecture map, contribution/release rules, SemVer source of truth, changelog policy, license inventory, automated dependency/security checks, and broader unit/component/E2E test structure. Split the PDF library incrementally without changing behavior. | CI runs typecheck, test, web build, license/security report; current PWA remains deployable; major PDF operations have regression fixtures and tests. |
| **2 — Native feasibility spike** | Add a small Tauri 2 branch/spike. On Windows and one minimum-spec Android device, open a PDF through the OS picker, inspect/render a page, export to a user-selected destination, cancel safely, restart offline, and build an unsigned development installer/APK. Measure startup, memory, and native artifact size. | No architecture lock until all spike tests pass. Compare with Capacitor Android plus Tauri desktop if SAF/content-URI, WebView, or memory integration is unreliable. |
| **3 — Platform adapter and security layer** | Implement typed open/save/temp/share/app-info interfaces. Add least-privilege Tauri capabilities, Android SAF flows, Windows open/save dialogs, file cleanup/recovery, and native error translation. Add camera plugin only after native/browser-camera decision. | Import/export works for spaces, Unicode, duplicate names, large files, cancellation, and unavailable storage without leaking files or data. Permission audit approves every capability. |
| **4 — Windows desktop beta** | Add desktop layout/shortcuts, drag/drop, system dialogs, offline behavior, crash-safe cleanup, branded app identity, NSIS per-user installer, optional MSI only if users need enterprise deployment, signed update artifacts, and uninstall/upgrade flows. | Clean install, upgrade, rollback/reinstall, launch offline, open/save, uninstall, and signature checks pass on clean Windows VMs. Installer size/startup budgets agreed at baseline. |
| **5 — Android beta** | Add touch-first navigation, Android back behavior, SAF import/export, share sheet, rotation/resume/interruption handling, camera capture, app-private temporary storage, and adaptive memory limits. Produce signed internal APK/AAB builds. | Physical-device matrix covers the minimum supported Android version, low-memory device, common vendor WebViews, portrait/landscape, file providers, large documents, camera denial, rotation, and app background/resume. No lost/corrupted source or output. |
| **6 — Product-quality pass** | Upgrade About/Help; add changelog and version-aware What’s New; accessibility audit; localization readiness; settings and clear data controls; tool tiers; tutorials and known limits. Remove or downgrade claims/features that fail security/content validation. | Keyboard/screen-reader and Android accessibility checks pass; all user claims match tested behavior; Native 1.0 feature list is frozen. |
| **7 — Release hardening** | Run unit, integration, E2E, visual-output, security, dependency/license, offline, memory, and installer-upgrade suites. Add Windows x64 and Android release CI. Prepare privacy/security policy, support path, release notes, signing custody, rollback, and recovery runbook. | Zero open critical/high release defects; signed artifacts install/update; test results and supported-platform matrix published; rollback rehearsed; release owner signs the checklist. |
| **8 — Stable launch and maintenance** | Publish Windows installer and Android release according to the selected channels; keep web/PWA online; monitor only opt-in, privacy-safe support signals; maintain a monthly dependency review and per-release regression suite. | A versioned, signed, reproducible release with matching changelog/About version, tested rollback/update, and support contact. |

### Required per-release quality gates

- **Correctness:** Page count/order/rotation, page box, text/image visibility, forms, metadata, and file-open compatibility validated in at least two independent PDF viewers for relevant operations.
- **Image quality:** Actual output dimensions equal the estimate; PNG stays lossless, JPG is labelled lossy; no DPI downgrade without a blocking explanation.
- **Reliability:** Test fixture set includes text/vector, scan, image-heavy, rotated, forms, encrypted, malformed, and near-limit PDFs. Run cancellation, app interruption, and repeated operations.
- **Memory:** Measure peak process and WebView/worker memory on minimum supported Windows and Android devices. Set measured budgets and adaptive limits; do not infer peak memory from JavaScript heap alone.
- **Privacy:** Verify no PDF bytes, extracted text, file names, paths, or thumbnails leave the device during ordinary operation. Document native temp-file behavior and test cleanup.
- **Accessibility:** WCAG 2.2 AA target for web/desktop; Android TalkBack, focus order, touch target, text scaling, contrast, and system back navigation checks.
- **Compatibility:** Keep the existing web/PWA build green and test each supported OS/runtime explicitly; Chrome/Edge parity alone is not a different rendering-engine test.
- **Supply chain:** Lock dependencies, automate advisories, review licenses, generate a third-party notice/SBOM, and pin/review GitHub Actions. Store signing material only in protected release secrets/offline custody.

## 8. Release and repository standards

- Release tracks: `web`, `desktop`, `android`; each has a SemVer version and a shared feature-support matrix.
- Windows: CI currently produces an unsigned x64 NSIS `.exe`; add code signing before stable public distribution. Produce MSI only if a real managed-deployment need is confirmed. Tauri supports MSI and NSIS installer builds on Windows. [Tauri Windows installer](https://v2.tauri.app/distribute/windows-installer/)
- Android: internal signed APKs for device testing; publish an AAB only after a distribution/store decision and signing setup. [Tauri Android/Google Play](https://v2.tauri.app/distribute/google-play/)
- Updates: use signed desktop updater bundles only after key custody, rollback, staged rollout, and user-facing release notes are ready. Android updates use the chosen distribution channel; do not build an unofficial background installer.
- Documentation to maintain: `README.md` (product/install), `HANDOVER.md` (current state/standing rules), `AGENTS.md` (repository rules), `ARCHITECTURE.md` (boundaries/ADRs), `CONTRIBUTING.md` (branch/test/changelog rules), `CHANGELOG.md`, `PRIVACY.md`, `SECURITY.md`, and `THIRD_PARTY_NOTICES.md`.
- Protect `main`: required CI checks, reviewed changes, no release directly from an unvalidated working tree, and a tested way to roll back a bad release.

## 9. Explicitly out of scope for the first release

- Cloud accounts, cloud document storage, online OCR, server-side PDF processing, advertising, or default telemetry.
- Rewriting the entire PDF engine in Rust before profiling demonstrates a need.
- Shipping all 24 tools on a phone before mobile fit and quality are proven.
- Claims of cryptographic digital signatures, legally binding e-signatures, guaranteed redaction, or perfect repair without independent verification.
- macOS/Linux/Windows ARM64 support until the first Windows/Android release is stable and demand justifies the test matrix.

## 10. Immediate next actions

1. Push the workflow and versioning changes to `main`; confirm the Pages deploy and Windows installer artifact both complete successfully.
2. Push the matching `v0.2.1` tag to create the GitHub Release with its installer asset; the release date and notes are recorded in `CHANGELOG.md`.
3. Begin Android Tauri setup and repeat the user-picked PDF open, render, cancel, and save proof on a physical device.
4. Add Windows code signing and validate clean install, upgrade, rollback, offline launch, and uninstall before calling the Windows distribution a stable release.

## References

- [Tauri: desktop and mobile application framework](https://v2.tauri.app/start/)
- [Tauri CLI: Android development and build commands](https://v2.tauri.app/reference/cli/)
- [Tauri dialog plugin: Android content URIs](https://v2.tauri.app/plugin/dialog/)
- [Tauri capabilities and least-privilege permissions](https://v2.tauri.app/security/capabilities/)
- [Tauri filesystem plugin and scopes](https://v2.tauri.app/plugin/file-system/)
- [Android Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files)
- [Tauri Windows installers](https://v2.tauri.app/distribute/windows-installer/)
- [Tauri Android distribution](https://v2.tauri.app/distribute/google-play/)
- [Tauri signed updater](https://v2.tauri.app/plugin/updater/)
