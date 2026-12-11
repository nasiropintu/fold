# Repository working rules

- For every user-visible release change, update the semantic version everywhere: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and the Fold package entry in `src-tauri/Cargo.lock`. The UI reads its version from `package.json` through `src/lib/appInfo.ts`.
- Add a dated `CHANGELOG.md` entry for the version. Run `node scripts/check-release-version.mjs vX.Y.Z`, commit the release state, then create the matching annotated `vX.Y.Z` Git tag. Never tag uncommitted files or a commit with a different version.
- Always include the exact relevant Git commands in the user-facing handover/final response. State clearly whether changes are committed, tagged, or pushed; never imply a push happened if it did not.
- For every release or product-surface change, audit the About section, changelog, and creator/AI/open-source credits. Check version/platform claims, privacy wording, dates, links, attribution names, direct and transitive dependency coverage, and license claims. Fix inaccurate claims and document remaining gaps.
- Keep About's privacy and platform language consistent with actual shipped builds. Do not describe a feature, privacy guarantee, endorsement, or verification as confirmed unless the implementation supports that claim.
- The Windows workflow builds an unsigned NSIS installer. Stable public distribution still requires code signing and a complete transitive third-party license/SBOM review.
