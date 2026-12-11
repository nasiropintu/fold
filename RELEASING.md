# Fold releases

## Automated builds

- Every push to `main` runs the Pages workflow, checks version consistency, builds the web/PWA, and deploys it to GitHub Pages.
- Every push to `main`, pull request, and `v*` tag builds a Windows x64 NSIS installer. The workflow keeps a downloadable build artifact for 30 days.
- Pushing a matching `vX.Y.Z` tag also publishes a GitHub Release with the installer attached. Pull requests do not publish releases.

## Preparing a versioned release

1. Choose the next SemVer version. Use patch for compatible fixes, minor for compatible features, and major for breaking changes.
2. Set the same version in `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml`.
3. Add the release date and user-visible changes under that version in `CHANGELOG.md`.
4. Run `pnpm version:check` and review the web and Windows build workflows.
5. Commit and push the version update to `main`; confirm the Pages deployment and Windows installer workflow succeed.
6. Create and push the matching tag, currently `v0.2.0`. The tag must match all three app versions and the changelog must have a `YYYY-MM-DD` release date.
7. Confirm the GitHub Release contains the generated `*-setup.exe` installer.

The About page reads its displayed version from `package.json`. The release check prevents the package, Tauri, Cargo, tag, and changelog versions from silently drifting apart.

## Signing and distribution

The current NSIS artifact is unsigned and is intended for testing and direct user installation. Public distribution should add an organization-owned Windows code-signing certificate and protected GitHub Actions secrets before publishing stable builds.
