# Security Policy

## Security & Privacy Model

**KARE** is a 100% client-side Progressive Web App:

- **No backend servers or data collection:** QR contents, camera frames, selected images, and saved history never leave the user's browser (`localStorage`).
- **Safe payload handling:** Scanned QR strings are treated as untrusted input—rendered with safe DOM APIs (avoiding raw HTML injection) and restricted to explicit safe URL schemes before opening links.
- **HTTPS-enforced camera & PWA APIs:** Live camera access (`getUserMedia`) and Service Workers only activate in secure contexts (`HTTPS` or `localhost`).

## Supported Versions

Only the latest commit on `master` (deployed at [qr.girisim.dev](https://qr.girisim.dev)) receives security fixes.

## Reporting a Vulnerability

If you discover a security issue (such as an XSS vector via crafted QR payloads, unsafe URL scheme execution, or Service Worker caching issue):

1. **Do not** open a public issue with exploit details.
2. Report it privately using GitHub's **Security Advisories** tab (`Security → Advisories → Report a vulnerability`) in this repository.
3. Include a minimal proof-of-concept QR payload or reproduction steps, affected browser/OS, and potential impact.

We will acknowledge reports promptly and coordinate a fix before public disclosure.
