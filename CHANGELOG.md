# Changelog

All notable user-facing changes to Fold are recorded here.

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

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
