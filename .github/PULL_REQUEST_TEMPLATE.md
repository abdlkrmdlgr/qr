## Summary

<!-- Briefly describe what this PR changes and why. -->

## Related Issue

<!-- Closes #<issue-number> (if applicable) -->

## Type of Change

- [ ] Bug fix (non-breaking change fixing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] UI / UX improvement
- [ ] Performance or offline / PWA improvement
- [ ] Documentation / repository maintenance

## Screenshots / Screen Recording

<!-- Required for UI or layout changes. Include Mobile (390x844) and/or Desktop views in Light & Dark modes when relevant. -->

| Before | After |
| ------ | ----- |
|        |       |

## Verification Checklist

- [ ] JavaScript syntax checked (`node --check app.js qr-engine.js qr-scanner.js sw.js`)
- [ ] Tested on **Desktop** (`>= 1024px`) and **Mobile** (`390x844`, including virtual keyboard & safe areas if UI changed)
- [ ] Tested in both **Light** and **Dark** themes
- [ ] Tested in both **TR** and **EN** languages (if copy/i18n strings changed)
- [ ] Preserves **zero build step** and **100% client-side offline** behavior (no telemetry or external runtime API calls)
- [ ] If core assets changed (`index.html`, `styles.css`, `app.js`, `qr-engine.js`, `qr-scanner.js`, `manifest.json`), bumped `CACHE_NAME` in `sw.js` and synchronized `?v=` asset query strings
- [ ] Zero browser console errors
