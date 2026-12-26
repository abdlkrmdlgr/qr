<div align="center">
  <a href="https://qr.girisim.dev">
    <img src="./icons/icon.svg" alt="KARE App Icon" width="88" height="88" />
  </a>

  <h1>KARE</h1>

  <p>
    <strong>Offline-first, zero-dependency QR code scanner &amp; generator PWA.</strong><br />
    Thumb-first mobile optical instrument. Split desktop studio. 100% client-side — your data never leaves your device.
  </p>

  <p>
    <a href="https://qr.girisim.dev"><strong>Try Live App → qr.girisim.dev</strong></a>
  </p>

  <p>
    <a href="https://qr.girisim.dev"><img src="https://img.shields.io/badge/Live_Demo-qr.girisim.dev-D93811?style=flat-square" alt="Live Demo" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-171614?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Build_Step-None-14532D?style=flat-square" alt="Zero Build Step" />
    <img src="https://img.shields.io/badge/PWA-Offline_Ready-1D4ED8?style=flat-square" alt="Offline Ready PWA" />
    <img src="https://img.shields.io/badge/i18n-EN_%7C_TR-57534E?style=flat-square" alt="English and Turkish" />
  </p>
</div>

---

## Preview

### Desktop Studio (Light & Dark)

<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/desktop-light.png" alt="KARE Desktop Light Mode — Live URL QR Studio" />
    </td>
    <td width="50%">
      <img src="./docs/screenshots/desktop-dark.png" alt="KARE Desktop Dark Mode — Styled Wi-Fi QR Studio" />
    </td>
  </tr>
</table>

### Mobile Pocket Instrument

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="./docs/screenshots/mobile-home.png" alt="KARE Mobile Home — Labeled History & Thumb Console" width="280" />
        <br /><sub><strong>Home &amp; Labeled History</strong> (Light)</sub>
      </td>
      <td align="center" width="50%">
        <img src="./docs/screenshots/mobile-create.png" alt="KARE Mobile Create — Live Specimen & Bottom Controls" width="280" />
        <br /><sub><strong>Instant Create</strong> (Dark)</sub>
      </td>
    </tr>
  </table>
</div>

---

## Why KARE?

Most web QR tools are bloated with ads, trackers, sign-up gates, or server-side redirectors that break links later. **KARE** is built like a dedicated pocket hardware instrument:

- **Zero backend, zero tracking:** Generation, camera scanning, image decoding, and history storage run 100% inside your browser.
- **Zero build step:** Pure HTML5, CSS3, and modular vanilla JavaScript. Clone and serve immediately—no `node_modules`, no bundler.
- **Thumb-first mobile ergonomics:** Primary controls sit naturally in the lower thumb zone while the QR specimen, history list, and camera lens occupy the eye-level upper stage.
- **Installable offline PWA:** Add to your iOS, Android, or desktop home screen and use it anywhere—even in airplane mode.

---

## Features

### QR Code Generator (`qr-engine.js`)
- **Custom ISO/IEC 18004 encoder** supporting Versions 1–40, full UTF-8 byte mode (including Turkish, emoji, and Unicode), and Error Correction levels **`L` / `M` / `Q` / `H`**.
- **Smart structured modes:**
  - **Quick:** Auto-detects URLs, emails, phone numbers, and plain text (with 1-tap `×` to force raw plain text).
  - **Wi-Fi:** SSID, password, and security mode (`WPA` / `WEP` / `Open`).
  - **WhatsApp:** Phone number + optional pre-filled message.
  - **Contact (vCard):** Name, phone, email, and organization/note.
- **Tactile styling:** 6 curated palettes (*Classic, Cream, Vermilion, Cobalt, Forest, Night*) + custom foreground/background colors with live **WCAG contrast ratio warnings** and 1-click fix.
- **Module shapes & frames:** `Square`, `Rounded`, or `Dots` modules; `Pure QR` or `Card` frame with custom caption; optional **Show type badge** toggle.
- **Instant export:** 1-click **Copy PNG** to clipboard, **Download PNG (1024px)**, **Download crisp Vector SVG**, **Web Share API**, and **Fullscreen scannable mode**.

### QR Code Scanner (`qr-scanner.js`)
- **60fps `<canvas>` live camera viewfinder** with torch/flash toggle, front/rear camera switch, and iOS Safari resize/white-flash safeguards.
- **Dual-engine decoding:** Uses hardware-accelerated `BarcodeDetector` where supported, with a local bundled `jsQR` fallback.
- **Resilient photo & screenshot decoding:** Multi-stage pipeline handling transparent PNGs, tightly cropped screenshots, tiny SVGs, high-MP phone photos, and dim/glare-heavy lighting via luminance histogram contrast stretching.
- **Smart result actions:** Direct link opening (safe URL scheme validated), 1-tap Wi-Fi password/SSID copy, WhatsApp launch, call/email shortcuts, and `.vcf` contact card download.

### Local History & Ergonomics
- **Readable home-screen history:** Stored privately in `localStorage` (up to 120 entries) with live QR thumbnails, custom **Labels**, pinning, search, filters (`All`, `Pinned`, `Scanned`), and undoable deletion.
- **Adaptive layouts:** Locked `100dvh` mobile layout with `visualViewport` virtual-keyboard support and iOS standalone PWA full-height framing; automatic 2-column **Desktop Split Studio** at `>= 1024px`.
- **Themes & languages:** **System / Light / Dark** appearance and instant **English (`en`) / Turkish (`tr`)** switching.

---

## Keyboard Shortcuts & Smart Desktop Gestures

| Shortcut / Action | Behavior |
| ----------------- | -------- |
| `⌘V` / `Ctrl+V` (text) | Instantly generates a live QR code from clipboard text |
| `⌘V` / `Ctrl+V` (image) | Instantly decodes a QR image or screenshot from clipboard |
| **Drag & Drop image** | Drops any PNG/JPG/WebP/SVG onto the stage to decode |
| `Esc` | Closes active modal, drawer, or fullscreen QR view |

---

## Quick Start (Local Development)

No installation or build pipeline is needed—just serve the repository with any static HTTP server:

```bash
git clone https://github.com/abdlkrmdlgr/qr.git
cd qr

# Python 3
python3 -m http.server 4173 --bind 127.0.0.1

# Or Node.js
npx serve -l 4173 .
```

Open **http://127.0.0.1:4173/** in your browser.

> **Tip:** Modern browsers treat `localhost` / `127.0.0.1` as a secure context, so both live camera scanning and PWA Service Worker caching work out of the box locally.

---

## Self-Hosting & Deployment

Upload the core web assets to any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages, Nginx, Apache, or LiteSpeed):

- **Required production files:** `index.html`, `styles.css`, `app.js`, `qr-engine.js`, `qr-scanner.js`, `jsqr.js`, `sw.js`, `manifest.json`, and `icons/` (plus `.htaccess` on Apache/LiteSpeed).
- **HTTPS required:** Live camera scanning (`getUserMedia`) and PWA installation require HTTPS in production.
- **Cache headers:** Bundled [`.htaccess`](./.htaccess) disables aggressive caching on `index.html` and `sw.js` so PWA updates roll out immediately without stale shells.

---

## Project Structure

```text
qr/
├── index.html          # App shell, semantic dialogs, optical stage & thumb deck
├── styles.css          # Design tokens (Light/Dark), mobile 100dvh & desktop studio CSS
├── app.js              # UI state controller, i18n (TR/EN), history vault, PWA update lifecycle
├── qr-engine.js        # Zero-dependency ISO/IEC 18004 QR encoder + Canvas/SVG renderer
├── qr-scanner.js       # Camera viewfinder, BarcodeDetector + multi-stage image decode pipeline
├── jsqr.js             # Local offline QR decoder fallback (cozmo/jsQR, Apache-2.0)
├── sw.js               # Offline Service Worker app-shell cache & update controller
├── manifest.json       # Web App Manifest (standalone display, maskable icons, shortcuts)
├── .htaccess           # Apache/LiteSpeed no-cache directives for index.html & sw.js
└── icons/              # SVG, PNG (192/512), maskable, and Apple Touch icons
```

---

## Contributing

Contributions, bug reports, and UX refinements are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a Pull Request, and review our [Code of Conduct](./CODE_OF_CONDUCT.md) and [Security Policy](./SECURITY.md).

---

## Acknowledgments

- **[jsQR](https://github.com/cozmo/jsQR)** (Apache License 2.0) — bundled locally as `jsqr.js` for reliable offline QR decoding across browsers without native `BarcodeDetector`.
- **[Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk)** & **[IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono)** — display and technical typography (with local offline font fallbacks).

---

## License

Released under the [MIT License](./LICENSE) © 2026 Abdülkerim DÜLGER.
