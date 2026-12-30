/**
 * KARE QR Scanner Engine & Structured Payload Parser.
 * - Live video: BarcodeDetector (hardware) + fast center-ROI/full-frame local jsQR.
 * - Static images (Gallery / Paste / Drop): Multi-stage resilient pipeline handling
 *   transparent PNGs, tightly cropped screenshots, tiny SVGs, 12–48MP phone photos,
 *   off-center QRs in tall screenshots, monitor moiré, and low-contrast / warm-light photos.
 */
(function (root) {
  'use strict';

  function decodeJsQRText(res) {
    if (!res) return '';
    if (res.binaryData && res.binaryData.length) {
      try {
        const utf8 = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(res.binaryData));
        if (utf8) return utf8;
      } catch (e) {}
    }
    return res.data || '';
  }

  let nativeDetectorPromise = null;

  function getNativeDetector() {
    if (nativeDetectorPromise) return nativeDetectorPromise;
    nativeDetectorPromise = (async () => {
      if (typeof window === 'undefined' || !('BarcodeDetector' in window)) return null;
      try {
        if (typeof window.BarcodeDetector.getSupportedFormats === 'function') {
          const formats = await window.BarcodeDetector.getSupportedFormats();
          if (!formats.includes('qr_code')) return null;
        }
        return new window.BarcodeDetector({ formats: ['qr_code'] });
      } catch (e) {
        return null;
      }
    })();
    return nativeDetectorPromise;
  }

  /**
   * Stretches luminance histogram [p2..p98] -> [0..255] in-place on an RGBA ImageData buffer.
   * Recovers washed-out, dim, glare-heavy, warm-cafe, or colored QR photos that fail normal thresholding.
   */
  function stretchContrastRGBA(data) {
    const out = new Uint8ClampedArray(data.length);
    const hist = new Uint32Array(256);
    const totalPixels = data.length >>> 2;

    for (let i = 0; i < data.length; i += 4) {
      // Weighted perceptual luminance; alpha-blended over white if any transparency remains
      const a = data[i + 3];
      let lum;
      if (a < 255) {
        const alpha = a / 255;
        const r = data[i] * alpha + 255 * (1 - alpha);
        const g = data[i + 1] * alpha + 255 * (1 - alpha);
        const b = data[i + 2] * alpha + 255 * (1 - alpha);
        lum = (r * 77 + g * 150 + b * 29) >>> 8;
      } else {
        lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >>> 8;
      }
      hist[lum]++;
    }

    const lowCut = Math.floor(totalPixels * 0.02);
    const highCut = Math.floor(totalPixels * 0.98);
    let acc = 0;
    let lo = 0;
    let hi = 255;
    for (let v = 0; v < 256; v++) {
      acc += hist[v];
      if (acc >= lowCut) { lo = v; break; }
    }
    acc = 0;
    for (let v = 0; v < 256; v++) {
      acc += hist[v];
      if (acc >= highCut) { hi = v; break; }
    }

    const span = Math.max(12, hi - lo);
    const scale = 255 / span;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      let lum;
      if (a < 255) {
        const alpha = a / 255;
        const r = data[i] * alpha + 255 * (1 - alpha);
        const g = data[i + 1] * alpha + 255 * (1 - alpha);
        const b = data[i + 2] * alpha + 255 * (1 - alpha);
        lum = (r * 77 + g * 150 + b * 29) >>> 8;
      } else {
        lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >>> 8;
      }
      let v = Math.round((lum - lo) * scale);
      if (v < 0) v = 0;
      else if (v > 255) v = 255;
      // Mild S-curve push toward black/white to crisp fuzzy camera edges
      v = v < 128 ? Math.round((v * v) / 128) : 255 - Math.round(((255 - v) * (255 - v)) / 128);
      out[i] = v;
      out[i + 1] = v;
      out[i + 2] = v;
      out[i + 3] = 255;
    }
    return out;
  }

  /**
   * Draws a crop region (sx, sy, sw, sh) from source onto canvas with white fill + quiet-zone padding,
   * then attempts native BarcodeDetector and jsQR (optionally with contrast stretch).
   */
  async function tryDecodeRegion(source, sx, sy, sw, sh, targetMaxDim, opts = {}) {
    const {
      canvas,
      detector,
      pad = 28,
      contrastPass = false,
      upscaleSmall = false,
    } = opts;

    const longest = Math.max(sw, sh);
    if (longest < 16) return null;

    let scale = Math.min(1, targetMaxDim / longest);
    if (upscaleSmall && longest < 420) {
      scale = Math.min(8, 720 / longest);
    }

    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    const cw = dw + pad * 2;
    const ch = dh + pad * 2;

    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Solid white background + quiet-zone margin (fixes transparent PNGs & zero-margin crops!)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = !(upscaleSmall && longest < 120);
    ctx.drawImage(source, sx, sy, sw, sh, pad, pad, dw, dh);

    // 1. Hardware BarcodeDetector on the clean padded canvas
    if (detector) {
      try {
        const hits = await detector.detect(canvas);
        if (hits && hits.length > 0 && hits[0].rawValue) {
          return { text: hits[0].rawValue, engine: 'native' };
        }
      } catch (e) {}
    }

    // 2. Local jsQR (handles both normal & dark/inverted QRs)
    if (typeof root.jsQR === 'function') {
      const imgData = ctx.getImageData(0, 0, cw, ch);
      const hit = root.jsQR(imgData.data, cw, ch, { inversionAttempts: 'attemptBoth' });
      if (hit) {
        const text = decodeJsQRText(hit);
        if (text) return { text, engine: 'jsqr' };
      }

      // 3. Contrast-stretched pass for low-contrast / glare / colored / warm-light photos
      if (contrastPass) {
        const boosted = stretchContrastRGBA(imgData.data);
        const hit2 = root.jsQR(boosted, cw, ch, { inversionAttempts: 'attemptBoth' });
        if (hit2) {
          const text = decodeJsQRText(hit2);
          if (text) return { text, engine: 'jsqr-boost' };
        }
        // Also try BarcodeDetector on contrast-boosted canvas if available
        if (detector) {
          try {
            ctx.putImageData(new ImageData(boosted, cw, ch), 0, 0);
            const hits2 = await detector.detect(canvas);
            if (hits2 && hits2.length > 0 && hits2[0].rawValue) {
              return { text: hits2[0].rawValue, engine: 'native-boost' };
            }
          } catch (e) {}
        }
      }
    }

    return null;
  }

  let videoFrameTick = 0;

  /**
   * Decodes a QR code from live HTMLVideoElement OR static HTMLImageElement / ImageBitmap / Canvas.
   */
  async function decodeFromSource(source, workCanvas) {
    const sw = source.videoWidth || source.naturalWidth || source.width || 0;
    const sh = source.videoHeight || source.naturalHeight || source.height || 0;
    if (!sw || !sh) return null;

    const isVideo = typeof HTMLVideoElement !== 'undefined' && source instanceof HTMLVideoElement;
    const detector = await getNativeDetector();
    const canvas = workCanvas || document.createElement('canvas');

    /* ----- FAST LIVE VIDEO PIPELINE ----- */
    if (isVideo) {
      if (detector) {
        try {
          const hits = await detector.detect(source);
          if (hits && hits.length > 0 && hits[0].rawValue) {
            return { text: hits[0].rawValue, engine: 'native' };
          }
        } catch (e) {}
      }

      if (typeof root.jsQR !== 'function') return null;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      videoFrameTick = (videoFrameTick + 1) % 3;
      if (videoFrameTick !== 0) {
        const side = Math.min(sw, sh);
        const roiSize = Math.round(side * 0.78);
        const sx = Math.round((sw - roiSize) / 2);
        const sy = Math.round((sh - roiSize) / 2);
        const target = Math.min(480, roiSize);
        if (canvas.width !== target || canvas.height !== target) {
          canvas.width = target;
          canvas.height = target;
        }
        ctx.drawImage(source, sx, sy, roiSize, roiSize, 0, 0, target, target);
        const roiData = ctx.getImageData(0, 0, target, target);
        const hit = root.jsQR(roiData.data, target, target, { inversionAttempts: 'dontInvert' });
        if (hit) {
          const text = decodeJsQRText(hit);
          if (text) return { text, engine: 'jsqr' };
        }
        return null;
      }

      const ratio = Math.min(1, 640 / Math.max(sw, sh));
      const dw = Math.max(1, Math.round(sw * ratio));
      const dh = Math.max(1, Math.round(sh * ratio));
      if (canvas.width !== dw || canvas.height !== dh) {
        canvas.width = dw;
        canvas.height = dh;
      }
      ctx.drawImage(source, 0, 0, dw, dh);
      const imgData = ctx.getImageData(0, 0, dw, dh);
      const res = root.jsQR(imgData.data, dw, dh, { inversionAttempts: 'attemptBoth' });
      if (res) {
        const text = decodeJsQRText(res);
        if (text) return { text, engine: 'jsqr' };
      }
      return null;
    }

    /* ----- RESILIENT MULTI-PASS STATIC IMAGE PIPELINE ----- */
    // Pass 0: Raw native BarcodeDetector (fast path on Chrome/Android)
    if (detector) {
      try {
        const hits = await detector.detect(source);
        if (hits && hits.length > 0 && hits[0].rawValue) {
          return { text: hits[0].rawValue, engine: 'native' };
        }
      } catch (e) {}
    }

    const baseOpts = { canvas, detector, pad: 32 };

    // Pass 1: White-backed padded full image @ high-res (1600px) — upscales tiny SVGs/thumbnails too!
    let hit = await tryDecodeRegion(source, 0, 0, sw, sh, 1600, {
      ...baseOpts,
      upscaleSmall: true,
      contrastPass: false,
    });
    if (hit) return hit;

    // Pass 2: Medium scale (960px) WITH contrast boost (sweet spot for noisy/glare/warm phone photos)
    hit = await tryDecodeRegion(source, 0, 0, sw, sh, 960, {
      ...baseOpts,
      contrastPass: true,
    });
    if (hit) return hit;

    // Pass 3: Compact scale (520px) WITH contrast boost (smooths out monitor moiré & halftone print dots)
    if (Math.max(sw, sh) > 560) {
      hit = await tryDecodeRegion(source, 0, 0, sw, sh, 520, {
        ...baseOpts,
        pad: 24,
        contrastPass: true,
      });
      if (hit) return hit;
    }

    // Pass 4: Smart center crops (recovers QRs surrounded by dense text, menus, keyboards, or app UI)
    const centerCrops = [0.68, 0.46];
    for (const frac of centerCrops) {
      const cw = Math.round(sw * frac);
      const ch = Math.round(sh * frac);
      const cx = Math.round((sw - cw) / 2);
      const cy = Math.round((sh - ch) / 2);
      hit = await tryDecodeRegion(source, cx, cy, cw, ch, 900, {
        ...baseOpts,
        contrastPass: true,
      });
      if (hit) return hit;
    }

    // Pass 5: Tall phone screenshot slices (top / middle / bottom) OR overlapping 2x2 quadrants
    const regions = [];
    if (sh > sw * 1.45) {
      // Portrait phone screenshot (e.g. 1170x2532)
      const sliceH = Math.round(sh * 0.52);
      regions.push([0, 0, sw, sliceH]);
      regions.push([0, Math.round((sh - sliceH) / 2), sw, sliceH]);
      regions.push([0, sh - sliceH, sw, sliceH]);
    } else {
      // Standard photo: 4 overlapping 60% quadrants
      const qw = Math.round(sw * 0.6);
      const qh = Math.round(sh * 0.6);
      regions.push([0, 0, qw, qh]);
      regions.push([sw - qw, 0, qw, qh]);
      regions.push([0, sh - qh, qw, qh]);
      regions.push([sw - qw, sh - qh, qw, qh]);
    }

    for (const [rx, ry, rw, rh] of regions) {
      hit = await tryDecodeRegion(source, rx, ry, rw, rh, 840, {
        ...baseOpts,
        pad: 24,
        contrastPass: true,
      });
      if (hit) return hit;
    }

    // Pass 6: Full native resolution (up to 2400px) for ultra-dense small QRs in 12MP–48MP photos
    if (Math.max(sw, sh) > 1650) {
      hit = await tryDecodeRegion(source, 0, 0, sw, sh, 2400, {
        ...baseOpts,
        contrastPass: false,
      });
      if (hit) return hit;
    }

    return null;
  }

  /**
   * Decodes a QR code from a File / Blob image.
   * Uses createImageBitmap when supported (proper EXIF orientation on iOS/Android camera photos)
   * with clean fallback to HTMLImageElement for SVGs and older browsers.
   */
  async function decodeImageFile(file) {
    // Try createImageBitmap first for raster photos (EXIF-aware, fast on iOS/Android!)
    const isSvg = file.type === 'image/svg+xml' || /\.svg$/i.test(file.name || '');
    if (!isSvg && typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(file);
        const result = await decodeFromSource(bitmap);
        return {
          result,
          image: bitmap,
          cleanup: () => {
            try { bitmap.close(); } catch (e) {}
          },
        };
      } catch (e) {
        // Fall through to HTMLImageElement
      }
    }

    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        try {
          const result = await decodeFromSource(img);
          resolve({ result, image: img, cleanup: () => URL.revokeObjectURL(url) });
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Image load failed'));
      };
      img.src = url;
    });
  }

  /* ========================================================================
     STRUCTURED PAYLOAD PARSER (Wi-Fi, WhatsApp, URL, Email, Tel, vCard, Text)
     ======================================================================== */

  function unescapeWifi(str) {
    return String(str || '').replace(/\\([\\;,:"])/g, '$1');
  }

  function parseWifiPayload(raw) {
    const body = raw.slice(5);
    const tokens = [];
    let cur = '';
    let esc = false;
    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      if (esc) {
        cur += '\\' + ch;
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === ';') {
        tokens.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur) tokens.push(cur);

    const out = { sec: 'WPA', ssid: '', pass: '', hidden: false };
    for (const tok of tokens) {
      const idx = tok.indexOf(':');
      if (idx === -1) continue;
      const k = tok.slice(0, idx).toUpperCase();
      const v = unescapeWifi(tok.slice(idx + 1));
      if (k === 'T') out.sec = v === 'WEP' ? 'WEP' : (v === 'nopass' || v === '' ? 'nopass' : 'WPA');
      else if (k === 'S') out.ssid = v;
      else if (k === 'P') out.pass = v;
      else if (k === 'H') out.hidden = v.toLowerCase() === 'true';
    }
    return out;
  }

  function parseVCardPayload(raw) {
    const out = { name: '', phone: '', email: '', org: '' };
    const lines = raw.replace(/\r\n/g, '\n').split('\n');
    for (const line of lines) {
      const colon = line.indexOf(':');
      if (colon === -1) continue;
      const key = line.slice(0, colon).toUpperCase();
      const val = line.slice(colon + 1).trim();
      if (key === 'FN' || key.startsWith('FN;')) out.name = val;
      else if ((key === 'N' || key.startsWith('N;')) && !out.name) {
        out.name = val.split(';').filter(Boolean).reverse().join(' ');
      } else if (key === 'TEL' || key.startsWith('TEL;')) {
        if (!out.phone) out.phone = val;
      } else if (key === 'EMAIL' || key.startsWith('EMAIL;')) {
        if (!out.email) out.email = val;
      } else if (key === 'ORG' || key.startsWith('ORG;')) {
        out.org = val.replace(/;/g, ' · ');
      }
    }
    return out;
  }

  function parseMeCardPayload(raw) {
    const body = raw.slice(7);
    const out = { name: '', phone: '', email: '', org: '' };
    const tokens = [];
    let cur = '';
    let esc = false;
    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      if (esc) {
        cur += ch;
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === ';') {
        tokens.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur) tokens.push(cur);

    for (const tok of tokens) {
      const idx = tok.indexOf(':');
      if (idx === -1) continue;
      const k = tok.slice(0, idx).toUpperCase();
      const v = tok.slice(idx + 1).trim();
      if (!v) continue;
      if (k === 'N') {
        out.name = v.split(',').map((s) => s.trim()).filter(Boolean).reverse().join(' ');
      } else if (k === 'TEL' && !out.phone) {
        out.phone = v;
      } else if (k === 'EMAIL' && !out.email) {
        out.email = v;
      } else if ((k === 'ORG' || k === 'NOTE') && !out.org) {
        out.org = v;
      }
    }

    const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
    if (out.name) lines.push(`FN:${out.name}`, `N:${out.name};;;;`);
    if (out.org) lines.push(`ORG:${out.org}`);
    if (out.phone) lines.push(`TEL;TYPE=CELL:${out.phone}`);
    if (out.email) lines.push(`EMAIL:${out.email}`);
    lines.push('END:VCARD');
    return { ...out, vcfText: lines.join('\r\n') };
  }

  function parseMatMsgPayload(raw) {
    const body = raw.slice(7);
    const out = { to: '', subject: '', body: '' };
    const tokens = [];
    let cur = '';
    let esc = false;
    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      if (esc) {
        cur += ch;
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === ';') {
        tokens.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur) tokens.push(cur);
    for (const tok of tokens) {
      const idx = tok.indexOf(':');
      if (idx === -1) continue;
      const k = tok.slice(0, idx).toUpperCase();
      const v = tok.slice(idx + 1).trim();
      if (k === 'TO') out.to = v;
      else if (k === 'SUB') out.subject = v;
      else if (k === 'BODY') out.body = v;
    }
    return out;
  }

  function parseEventPayload(raw) {
    const out = { summary: '', location: '', dtstart: '', dtend: '' };
    const lines = raw.replace(/\r\n/g, '\n').split('\n');
    for (const line of lines) {
      const colon = line.indexOf(':');
      if (colon === -1) continue;
      const key = line.slice(0, colon).toUpperCase();
      const val = line.slice(colon + 1).trim();
      if (key === 'SUMMARY' || key.startsWith('SUMMARY;')) out.summary = val;
      else if (key === 'LOCATION' || key.startsWith('LOCATION;')) out.location = val;
      else if (key === 'DTSTART' || key.startsWith('DTSTART;')) out.dtstart = val;
      else if (key === 'DTEND' || key.startsWith('DTEND;')) out.dtend = val;
    }
    const normalized = raw.replace(/\r?\n/g, '\r\n');
    const icsText = /^BEGIN:VCALENDAR/i.test(raw)
      ? normalized
      : `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KARE//QR//EN\r\n${normalized}\r\nEND:VCALENDAR`;
    return { ...out, icsText };
  }

  function buildMailtoHref(to, subject, body) {
    const params = [];
    if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
    if (body) params.push(`body=${encodeURIComponent(body)}`);
    return `mailto:${to}${params.length ? '?' + params.join('&') : ''}`;
  }

  function buildSmsHref(phone, body) {
    const dial = String(phone || '').replace(/[^0-9+]/g, '');
    if (!dial) return null;
    if (!body) return `sms:${dial}`;
    const isApple = typeof navigator !== 'undefined' && /iPad|iPhone|iPod|Macintosh/i.test(navigator.userAgent || '');
    return `sms:${dial}${isApple ? '&' : '?'}body=${encodeURIComponent(body)}`;
  }

  function buildMapsHref(lat, lng, query) {
    const coords = `${lat},${lng}`;
    const isApple = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/i.test(navigator.userAgent || '');
    if (isApple) {
      const q = query ? `&q=${encodeURIComponent(query)}` : `&q=${encodeURIComponent(coords)}`;
      return `https://maps.apple.com/?ll=${encodeURIComponent(coords)}${q}`;
    }
    const target = query ? `${coords} (${query})` : coords;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(target)}`;
  }

  const NON_URL_FILE_EXT = /\.(?:png|jpe?g|gif|webp|svg|bmp|ico|pdf|docx?|xlsx?|pptx?|txt|csv|zip|rar|7z|tar|gz|mp3|wav|mp4|mov|mkv|avi|apk|ipa|exe|dmg|vcf|ics|json|xml|ya?ml|css|js|ts|html?)$/i;

  function parseScannedPayload(rawText) {
    const raw = String(rawText || '').trim();

    if (/^WIFI:/i.test(raw)) {
      const wifi = parseWifiPayload(raw);
      return {
        kind: 'wifi',
        mode: 'wifi',
        typeTag: 'wifi',
        raw,
        fields: { ssid: wifi.ssid, pass: wifi.pass, sec: wifi.sec, hidden: wifi.hidden },
        meta: wifi,
      };
    }

    if (/^BEGIN:VCARD/i.test(raw)) {
      const vc = parseVCardPayload(raw);
      return {
        kind: 'vcard',
        mode: 'contact',
        typeTag: 'vcard',
        raw,
        vcfText: raw,
        fields: { sub: 'vcard', name: vc.name, phone: vc.phone, email: vc.email, org: vc.org },
        meta: vc,
      };
    }

    if (/^MECARD:/i.test(raw)) {
      const mc = parseMeCardPayload(raw);
      return {
        kind: 'vcard',
        mode: 'contact',
        typeTag: 'vcard',
        raw,
        vcfText: mc.vcfText,
        fields: { sub: 'vcard', name: mc.name, phone: mc.phone, email: mc.email, org: mc.org },
        meta: { name: mc.name, phone: mc.phone, email: mc.email, org: mc.org },
      };
    }

    if (/^BEGIN:(?:VEVENT|VCALENDAR)/i.test(raw)) {
      const ev = parseEventPayload(raw);
      return {
        kind: 'event',
        mode: 'text',
        typeTag: 'event',
        raw,
        icsText: ev.icsText,
        fields: { text: raw },
        meta: { summary: ev.summary, location: ev.location, dtstart: ev.dtstart, dtend: ev.dtend },
      };
    }

    const geoMatch = raw.match(/^geo:\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:[,;][^?]*)?(?:\?(.+))?$/i);
    if (geoMatch) {
      const lat = geoMatch[1];
      const lng = geoMatch[2];
      let query = '';
      if (geoMatch[3]) {
        try {
          query = new URLSearchParams(geoMatch[3]).get('q') || '';
        } catch (e) {}
      }
      return {
        kind: 'geo',
        mode: 'text',
        typeTag: 'geo',
        raw,
        safeHref: buildMapsHref(lat, lng, query),
        fields: { text: raw },
        meta: { lat, lng, query },
      };
    }

    if (/^smsto:/i.test(raw)) {
      const rest = raw.slice(6);
      const colonIdx = rest.indexOf(':');
      const phone = (colonIdx === -1 ? rest : rest.slice(0, colonIdx)).trim();
      const body = colonIdx === -1 ? '' : rest.slice(colonIdx + 1).trim();
      const safeHref = buildSmsHref(phone, body);
      if (safeHref) {
        return {
          kind: 'sms',
          mode: 'text',
          typeTag: 'sms',
          raw,
          safeHref,
          fields: { text: raw, phone, body },
          meta: { phone, body },
        };
      }
    }

    if (/^sms:/i.test(raw)) {
      const rest = raw.slice(4);
      const sepIdx = rest.search(/[?&]/);
      const phone = (sepIdx === -1 ? rest : rest.slice(0, sepIdx)).trim();
      let body = '';
      if (sepIdx !== -1) {
        try {
          body = new URLSearchParams(rest.slice(sepIdx + 1)).get('body') || '';
        } catch (e) {}
      }
      const safeHref = buildSmsHref(phone, body);
      if (safeHref) {
        return {
          kind: 'sms',
          mode: 'text',
          typeTag: 'sms',
          raw,
          safeHref,
          fields: { text: raw, phone, body },
          meta: { phone, body },
        };
      }
    }

    const waMatch = raw.match(/^(?:https?:\/\/(?:wa\.me|api\.whatsapp\.com\/send)\/?|whatsapp:\/\/send\/?)(?:\?phone=)?(\d+)/i);
    if (waMatch) {
      let msg = '';
      try {
        const u = new URL(raw.replace(/^whatsapp:\/\//i, 'https://'));
        msg = u.searchParams.get('text') || '';
      } catch (e) {}
      const cleanHref = `https://wa.me/${waMatch[1]}${msg ? '?text=' + encodeURIComponent(msg) : ''}`;
      return {
        kind: 'wa',
        mode: 'whatsapp',
        typeTag: 'wa',
        raw,
        safeHref: /^https?:\/\//i.test(raw) ? raw : cleanHref,
        fields: { sub: 'wa', phone: '+' + waMatch[1], msg },
        meta: { phone: '+' + waMatch[1], msg },
      };
    }

    if (/^MATMSG:/i.test(raw)) {
      const mm = parseMatMsgPayload(raw);
      if (mm.to) {
        return {
          kind: 'email',
          mode: 'contact',
          typeTag: 'email',
          raw,
          safeHref: buildMailtoHref(mm.to, mm.subject, mm.body),
          fields: { sub: 'email', to: mm.to, subject: mm.subject, body: mm.body },
          meta: mm,
        };
      }
    }

    if (/^https?:\/\//i.test(raw)) {
      let safeHref = null;
      try {
        const parsed = new URL(raw);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          safeHref = parsed.href;
        }
      } catch (e) {}
      if (safeHref) {
        return {
          kind: 'url',
          mode: 'text',
          typeTag: 'url',
          raw,
          safeHref,
          fields: { text: raw },
          meta: { host: new URL(safeHref).host },
        };
      }
    }

    if (/^www\.[a-z0-9-]+\.[a-z]{2,}/i.test(raw) && !/\s/.test(raw)) {
      let safeHref = null;
      try {
        const parsed = new URL('https://' + raw);
        if (parsed.protocol === 'https:') safeHref = parsed.href;
      } catch (e) {}
      if (safeHref) {
        return {
          kind: 'url',
          mode: 'text',
          typeTag: 'url',
          raw,
          safeHref,
          fields: { text: raw },
          meta: { host: new URL(safeHref).host },
        };
      }
    }

    if (/^mailto:/i.test(raw) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw)) {
      let to = raw.replace(/^mailto:/i, '');
      let subject = '';
      let body = '';
      const qIdx = to.indexOf('?');
      if (qIdx !== -1) {
        const params = new URLSearchParams(to.slice(qIdx + 1));
        subject = params.get('subject') || '';
        body = params.get('body') || '';
        to = to.slice(0, qIdx);
      }
      return {
        kind: 'email',
        mode: 'contact',
        typeTag: 'email',
        raw,
        safeHref: buildMailtoHref(to, subject, body),
        fields: { sub: 'email', to, subject, body },
        meta: { to, subject, body },
      };
    }

    // Bare domain URL (e.g. qr.girisim.dev, girisim.dev/menu, instagram.com/user)
    if (
      !/\s/.test(raw) &&
      !/^[a-z][a-z0-9+.-]*:/i.test(raw) &&
      /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(raw) &&
      !( !raw.includes('/') && NON_URL_FILE_EXT.test(raw) )
    ) {
      let safeHref = null;
      try {
        const parsed = new URL('https://' + raw);
        if (parsed.protocol === 'https:') safeHref = parsed.href;
      } catch (e) {}
      if (safeHref) {
        return {
          kind: 'url',
          mode: 'text',
          typeTag: 'url',
          raw,
          safeHref,
          fields: { text: raw },
          meta: { host: new URL(safeHref).host },
        };
      }
    }

    // Turkish IBAN (TR + 24 digits, with or without spaces)
    const compactIban = raw.replace(/[\s-]+/g, '').toUpperCase();
    if (/^TR\d{24}$/.test(compactIban)) {
      const formatted = compactIban.replace(/(.{4})/g, '$1 ').trim();
      return {
        kind: 'iban',
        mode: 'text',
        typeTag: 'iban',
        raw,
        fields: { text: raw },
        meta: { iban: compactIban, formatted },
      };
    }

    if (/^tel:/i.test(raw) || /^\+?[0-9][0-9\s\-()]{6,18}$/.test(raw)) {
      const cleaned = raw.replace(/^tel:/i, '').trim();
      const dial = cleaned.replace(/[^0-9+]/g, '');
      const digitCount = dial.replace(/\D/g, '').length;
      if (digitCount >= 7 && digitCount <= 15) {
        return {
          kind: 'phone',
          mode: 'whatsapp',
          typeTag: 'phone',
          raw,
          safeHref: `tel:${dial}`,
          fields: { sub: 'tel', phone: cleaned, msg: '' },
          meta: { phone: cleaned },
        };
      }
    }

    return {
      kind: 'text',
      mode: 'text',
      typeTag: 'text',
      raw,
      fields: { text: raw },
      meta: {},
    };
  }

  const api = {
    getNativeDetector,
    decodeFromSource,
    decodeImageFile,
    parseScannedPayload,
    stretchContrastRGBA,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.QRScanner = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
