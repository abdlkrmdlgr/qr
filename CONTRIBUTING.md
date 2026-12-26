# Contributing to KARE

Thank you for your interest in contributing to **KARE**! Whether you are fixing a mobile Safari quirk, improving QR decoding resilience, adding a localization, or refining micro-interactions, contributions are welcome.

## Core Design & Engineering Principles

Before opening a Pull Request, please keep KARE's founding constraints in mind:

1. **Zero Build Step, Zero Frameworks:** Plain HTML5, CSS3, and modular ES6+ JavaScript. Anyone should be able to clone the repository and run it immediately with any static HTTP server.
2. **100% Offline & Privacy-First:** Never introduce analytics, tracking pixels, telemetry, or server-side API dependencies. Every generated or scanned payload must remain exclusively on the user's device (`localStorage`).
3. **Thumb-First Mobile Ergonomics:** Primary controls belong in the lower thumb zone on mobile, while the QR specimen / history / camera viewfinder occupies the upper eye-level optical stage. Avoid horizontal scroll bars and top-heavy mobile toolbars.
4. **High Craft & Accessibility:** Maintain WCAG AA contrast across **Light** and **Dark** themes, use semantic native HTML controls (`<dialog>`, `<button>`, proper `aria-label`s), and support both **Turkish (`tr`)** and **English (`en`)**.

## Local Development

No `npm install` or bundler is required. Serve the repository root with any static server:

```bash
# Python 3
python3 -m http.server 4173 --bind 127.0.0.1

# or Node.js
npx serve -l 4173 .
```

Then open `http://127.0.0.1:4173/`.

> **Note:** `localhost` / `127.0.0.1` is treated as a secure context by modern browsers, so both **Service Worker** registration and **live camera scanning** (`getUserMedia`) work locally.

## PWA Cache Versioning Rule

Because KARE caches its app shell in `sw.js` for offline startup, **any PR modifying `index.html`, `styles.css`, `app.js`, `qr-engine.js`, `qr-scanner.js`, or `manifest.json` should bump the cache version consistently** across:

1. `CACHE_NAME` and `?v=<N>` entries in [`sw.js`](./sw.js)
2. `?v=<N>` query strings in [`index.html`](./index.html)
3. `sw.js?v=<N>` registration URL in [`app.js`](./app.js)

This ensures installed PWA clients automatically fetch the new release and reload cleanly without stale assets.

## Verification Checklist Before Submitting a PR

1. Run syntax checks on all JavaScript files:
   ```bash
   node --check app.js qr-engine.js qr-scanner.js sw.js
   ```
2. Verify **Desktop** (`>= 1024px`) and **Mobile** (`390x844`) viewports in both **Light** and **Dark** themes.
3. Verify **Create**, **Style**, **Scan (Camera & Photo)**, and **History (Label, Pin, Search, Delete/Undo)** flows with **0 console errors**.
4. For UI changes, attach before/after screenshots to your Pull Request.

## Pull Request Workflow

1. Fork the repository and create a descriptive feature branch (`git checkout -b fix/ios-keyboard-offset`).
2. Keep commits focused and clear.
3. Open a Pull Request using the repository template and fill in all applicable sections.
