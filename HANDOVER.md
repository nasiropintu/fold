# Fold project handover

Updated: 2026-12-12

## Current state

- Web/PWA and Tauri Windows desktop shell are in the repository.
- A Windows NSIS installer was built and tested locally at `0.1.0`; the refreshed `0.2.1` icon and About changes need a new installer build/test. Installers are unsigned.
- GitHub Actions deploy the PWA from `main`, build Windows installer artifacts for main updates and pull requests, and publish a GitHub Release when a matching `vX.Y.Z` tag is pushed.
- Current version is `0.2.1`; changelog entry is dated 2026-12-12.
- The app icon source is `public/fold-mark.svg`. Tauri desktop, Windows, Android, and iOS icon variants are generated under `src-tauri/icons/`.
- The `v0.2.0` and `v0.2.1` tags exist locally. They have not been pushed to GitHub from this workspace.
- Android native build is not implemented yet.

## Required release rules

1. **Always update the version and matching Git tag.** Increment SemVer according to the change; keep `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and the `app` package entry in `src-tauri/Cargo.lock` aligned. `src/lib/appInfo.ts` imports the package version for UI display. Add a dated changelog section, run `node scripts/check-release-version.mjs vX.Y.Z`, commit, then create the matching annotated tag on that commit.
2. **Always give Git commands.** In every completion handover, give the exact commands needed for the next Git step. State which commands were already run. Do not say a commit/tag/push exists when it does not.
3. **Always audit About, changelog, and credits.** Check that About matches shipped platforms and privacy behavior; changelog dates and notes match the build; AI, human, and open-source credits have correct names and roles; and license notices cover the declared direct dependencies. Record missing transitive notices or other evidence as remaining work.

These rules are also recorded in `AGENTS.md` so future repository work follows them.

## Version and release workflow

Run these from the repository root when preparing a release:

```powershell
node scripts/check-release-version.mjs v0.2.1
git status
git add <changed-files>
git commit -m "Prepare Fold 0.2.1 release"
git tag -a v0.2.1 -m "Fold 0.2.1"
git push origin main
git push origin v0.2.0 v0.2.1
```

The tag must point to the commit containing the matching versions and dated changelog. Pushing `main` deploys the web/PWA and builds a Windows Actions artifact. Pushing the matching tag publishes the installer in GitHub Releases. The local v0.2.0 tag predates this handover; if it has not been published, pushing both tags will publish both versions.

## Known release gaps

- Windows installers are unsigned and may trigger SmartScreen warnings.
- The direct JavaScript dependency license list is in `THIRD_PARTY_NOTICES.md`; a complete transitive JavaScript and Rust SBOM/license report is still needed before stable distribution.
- Android native integration, minimum-device validation, privacy/security policy publication, and stable-release quality gates remain open in `PROFESSIONAL_DEVELOPMENT_PLAN.md`.
- The in-app credits are selected attributions, not a complete dependency inventory; the About copy now links to direct dependency notices and says so explicitly.
