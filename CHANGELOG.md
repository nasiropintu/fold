# Changelog

All notable user-facing changes to Fold are recorded here.

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [0.2.1] - 2026-12-12

### Changed
- Replaced scaffold desktop and platform icons with the Fold brand mark.
- Corrected About copy to reflect the available Windows preview and unreleased Android app.
- Clarified creator-led AI assistance and corrected selected open-source attributions.

### Added
- Third-party notices for direct JavaScript dependencies and their declared licenses.
- Project handover and persistent release/content review rules.

### Known limitations
- Windows installer is unsigned; Android native build and full transitive SBOM are still pending.

## [0.2.0] - 2026-12-12

### Added
- Initial browser/PWA PDF toolkit with document organization, conversion, OCR, and privacy-focused local processing.
- Tauri-based Windows desktop shell and tested unsigned NSIS installer.
- GitHub Actions workflow to build Windows installer artifacts on updates and publish tagged releases.
- Version checks that keep the web app, Tauri shell, Cargo package, changelog, and release tags aligned.
- Professional Android product roadmap and native feasibility gates.
- In-app About information and release notes entry point.
- Shared app version display sourced from `package.json`.

### Known limitations
- Android native build is not available yet.
- Windows installer is unsigned and may show a SmartScreen warning.
- Tool coverage and reliability vary; security-sensitive operations require further independent validation before production claims.
- PDF compression rasterizes pages and is lossy.
