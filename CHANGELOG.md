# Changelog

All notable changes to **KARE** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [4.0.0] - 2026-12-26

### Added
- **Thumb-First Mobile Architecture ("Pocket Optical Instrument"):** Bottom-anchored primary console (`Scan QR` & `Create QR`) with eye-level optical display stage on mobile and split studio workbench (`>= 1024px`) on desktop.
- **Custom ISO/IEC 18004 QR Encoder (`qr-engine.js`):** Zero-dependency Versions 1–40 encoder with full UTF-8 support, Error Correction (`L/M/Q/H`), 3 module shapes (`Square`, `Rounded`, `Dots`), 6 curated ink palettes + custom hex colors, pure/framed card styles with custom captions, WCAG contrast checker, and 1-click PNG (1024px) & crisp Vector SVG export.
- **Resilient Dual-Engine QR Scanner (`qr-scanner.js` + `jsqr.js`):** 60fps `<canvas>` live camera viewfinder (flash/torch + camera flip) using hardware `BarcodeDetector` with local `jsQR` fallback, plus a multi-stage static photo/screenshot decoder with luminance histogram contrast stretching, transparent PNG compositing, and global `⌘V` / drag-and-drop support.
- **Structured Payload Modes:** Auto-detecting **Quick** mode (URL, Phone, Email, Plain Text with 1-tap `×` raw text override), **Wi-Fi**, **WhatsApp**, and **Contact (vCard / `.vcf`)**.
- **Readable Labeled Local History:** Persistent `localStorage` vault (up to 120 items) directly readable on the home screen with custom **Labels**, pinning, search, filters (`All`, `Pinned`, `Scanned`), and undoable deletion.
- **Customization & Polish:** `Show type badge` toggle, **System / Light / Dark** appearance, **Turkish (`tr`) & English (`en`)** bilingual UI, and fullscreen high-contrast scannable view.
- **Offline-First PWA:** Installable Web App Manifest (`manifest.json`), Service Worker (`sw.js`) app-shell caching with automatic reload on update, iOS standalone viewport height handling, virtual-keyboard viewport locking, and `.htaccess` no-cache headers for `index.html` and `sw.js`.
