/**
 * KARE v3.0 — Pocket Optical Instrument Controller
 * Bottom-Up Thumb Gravity · Zero Top Chrome · 60fps Canvas Camera · Offline Vault
 */
(function () {
  'use strict';

  const QREngine = window.QREngine;
  const QRScanner = window.QRScanner;
  if (!QREngine) {
    console.error('QREngine yüklenemedi.');
    return;
  }

  /* ========================================================================
     CONSTANTS & I18N
     ======================================================================== */

  const STORAGE_HISTORY = 'kare:history:v1';
  const STORAGE_STYLE = 'kare:prefs:v1';
  const STORAGE_SETTINGS = 'kare:settings:v2';
  const STORAGE_LANG = 'kare:lang';
  const STORAGE_THEME = 'kare:color-scheme';
  const MAX_HISTORY = 120;
  const WIFI_SECS = ['WPA', 'WEP', 'nopass'];

  const PRESETS = {
    classic: { fg: '#171614', bg: '#FFFFFF', tr: 'Klasik', en: 'Classic' },
    paper: { fg: '#171614', bg: '#F4F1EA', tr: 'Krem', en: 'Cream' },
    vermilion: { fg: '#D93811', bg: '#FFFFFF', tr: 'Vermilion', en: 'Vermilion' },
    cobalt: { fg: '#1D4ED8', bg: '#FFFFFF', tr: 'Kobalt', en: 'Cobalt' },
    forest: { fg: '#14532D', bg: '#FFFFFF', tr: 'Orman', en: 'Forest' },
    night: { fg: '#F3F0E9', bg: '#171614', tr: 'Gece', en: 'Night' },
  };

  const I18N = {
    tr: {
      pageTitle: 'KARE — QR Tara & Oluştur',
      navCreate: 'Oluştur',
      navScan: 'Tara',
      vault: 'Geçmiş',
      backHome: 'Ana',
      editBack: 'Düzenle',
      close: 'Kapat',
      clear: 'Temizle',
      cancel: 'Vazgeç',
      copy: 'Kopyala',
      download: 'İndir',
      share: 'Paylaş',
      style: 'Stil',
      styleUpper: 'STİL',
      save: 'Kaydet',
      saved: 'Kaydedildi',
      savedCheck: 'Geçmişe eklendi',
      fullscreen: 'Tam Ekran',
      pin: 'Sabitle',
      pinned: 'Sabitli',
      delete: 'Sil',
      fix: 'Düzelt',
      undo: 'Geri Al',
      paste: 'Yapıştır',
      doneCheck: 'Tamam ✓',
      retry: 'Tekrar Dene',

      // Stage Telemetry
      statusReady: 'HAZIR',
      statusLive: 'CANLI',
      standbyCaption: '%100 Çevrimdışı · Veriler cihazında kalır',
      blueprintHint: 'Kod burada canlı oluşur',
      desktopSmartHint: '⌘V: Metin→QR veya Görsel→Çöz · Sürükle-bırak destekli',
      dropToDecode: 'QR görselini çözmek için bırakın',

      // Home Deck
      recentTitle: 'GEÇMİŞ',
      searchHistoryBar: 'Geçmişte ara & yönet',
      labelUpper: 'ETİKET',
      labelPh: 'Etiket ekle (örn. Ev Wi-Fi)…',
      editLabelAria: 'Etiket düzenle',
      toastLabelSaved: 'Etiket kaydedildi',
      padScanTitle: 'QR Tara',
      padScanSub: 'Kamera · Fotoğraf',
      padCreateTitle: 'QR Oluştur',
      padCreateSub: 'Link · Wi-Fi · Kişi',
      keyPhoto: 'Fotoğraf',
      keyContact: 'Kişi',

      // Create Deck
      createHeading: 'QR OLUŞTUR',
      modeQuick: 'Hızlı',
      quickPlaceholder: 'Link, metin, telefon veya e-posta…',
      wifiSsid: 'Ağ Adı (SSID)',
      wifiPass: 'Şifre',
      wifiOpenShort: 'AÇIK',
      phoneNumber: 'Telefon Numarası',
      waMessagePh: 'Hazır mesaj (isteğe bağlı)',
      vcNamePh: 'Ad Soyad',
      vcPhonePh: 'Telefon',
      vcEmailPh: 'E-posta',
      vcOrgPh: 'Şirket / Not',

      // Types
      typeUrl: 'Bağlantı',
      typeText: 'Metin',
      typeWifi: 'Wi-Fi',
      typeWhatsapp: 'WhatsApp',
      typeVcard: 'Kişi',
      typeEmail: 'E-posta',
      typePhone: 'Telefon',
      typeSms: 'SMS',
      typeGeo: 'Konum',
      typeEvent: 'Etkinlik',
      typeIban: 'IBAN',
      forceTextHint: 'Düz metin',

      // Style Tray
      paletteUpper: 'RENK PALETİ',
      customPalette: 'Özel',
      ink: 'Mürekkep',
      paper: 'Zemin',
      moduleUpper: 'MODÜL ŞEKLİ',
      styleSquare: '■ Kare',
      styleRounded: '● Yuvarlak',
      styleDots: '∶ Nokta',
      frameUpper: 'ÇERÇEVE',
      framePure: 'Saf QR',
      frameCard: 'Kart',
      ecUpper: 'HATA KORUMA',
      showTypeLabel: 'Tip bilgisini göster',
      captionPh: 'Kart etiketi (örn. Ev Wi-Fi)',
      lowContrastWarn: 'Düşük kontrast ({ratio}:1)',

      // Scan Deck & Result
      startingCamera: 'Kamera açılıyor…',
      alignQr: 'QR kodu hizalayın',
      scanningPhoto: 'Fotoğraf taranıyor…',
      detected: 'Algılandı!',
      flash: 'Flaş',
      flip: 'Çevir',
      pickPhoto: 'Fotoğraf Seç',
      cameraDeniedTitle: 'Kameraya erişilemedi',
      cameraDeniedDesc: 'Fotoğraf seçerek veya ekran görüntüsü yapıştırarak anında QR tarayabilirsin.',
      cameraPermissionDesc: 'Adres çubuğunun solundaki kilit/ayar simgesinden qr.girisim.dev için Kamera iznini açıp sayfayı yenile; istersen fotoğraf seçerek hemen tarayabilirsin.',
      cameraSystemDeniedDesc: 'Site izni açık ama Android sistem kamerayı engelliyor. Telefon Ayarları → Uygulamalar → Chrome → İzinler → Kamera ayarını ve üst menüdeki "Kamera erişimi" anahtarını kontrol et.',
      cameraWebviewDeniedDesc: 'Uygulama içi tarayıcı (WhatsApp/Instagram vb.) veya ekran katmanı kamerayı engelliyor olabilir. Sağ üst menüden "Chrome\'da aç" ile dene veya fotoğraf seç.',
      cameraBusyTitle: 'Kamera şu an meşgul',
      cameraBusyDesc: 'Kamera başka bir uygulama tarafından kullanılıyor veya henüz hazırlanıyor. Diğer uygulamayı kapatıp Tekrar Dene\'ye dokun.',
      cameraNotFoundTitle: 'Kamera bulunamadı',
      cameraNotFoundDesc: 'Bu cihazda kullanılabilir kamera bulunamadı. Fotoğraf seçerek QR kod tarayabilirsin.',
      cameraInsecureTitle: 'Kamera için HTTPS gerekli',
      cameraInsecureDesc: 'Canlı kamera yalnızca HTTPS veya localhost üzerinde çalışır. Fotoğraf tarama her yerde çalışır.',
      scanAgain: '↻ Tekrar',
      scanNotFound: 'Görselde okunabilir QR kod bulunamadı',
      openLink: 'Bağlantıyı Aç',
      openWhatsapp: "WhatsApp'ta Aç",
      copyWifiPass: 'Şifreyi Kopyala',
      copyWifiSsid: 'Ağ Adını Kopyala',
      callNumber: 'Numarayı Ara',
      sendEmail: 'E-posta Gönder',
      sendSms: 'SMS Gönder',
      openMap: 'Haritada Aç',
      addCalendar: 'Takvime Ekle (.ics)',
      copyIban: "IBAN'ı Kopyala",
      searchWeb: "Web'de Ara",
      downloadVcard: 'Kişiyi Kaydet (.vcf)',
      copyText: 'Metni Kopyala',
      kvSsid: 'Ağ Adı',
      kvPass: 'Şifre',
      kvSec: 'Güvenlik',
      kvPhone: 'Telefon',
      kvEmail: 'E-posta',
      kvOrg: 'Şirket',
      kvMessage: 'Mesaj',
      kvSubject: 'Konu',
      kvCoords: 'Koordinat',
      kvLocation: 'Konum',
      kvEvent: 'Etkinlik',
      kvIban: 'IBAN',
      wifiOpen: 'Şifresiz',

      // History & Settings
      pinnedUpper: 'SABİTLENENLER',
      historyUpper: 'SON KAYITLAR',
      filterAll: 'Tümü',
      filterPinned: 'Sabitli',
      filterScanned: 'Taranan',
      searchPh: 'Geçmişte ara…',
      vaultEmptyTitle: 'Henüz kayıt yok',
      vaultEmptySub: 'Taradığın ve ürettiğin QR kodlar bu cihazda yerel saklanır.',
      vaultNoMatchTitle: 'Eşleşen kayıt yok',
      vaultNoMatchSub: 'Arama ifadesini veya filtreyi değiştir.',
      sourceCreated: 'Üretildi',
      sourceScanned: 'Tarandı',

      settingsTitle: 'Ayarlar',
      appearanceUpper: 'GÖRÜNÜM',
      themeSystem: 'Sistem',
      themeLight: 'Açık',
      themeDark: 'Koyu',
      langUpper: 'DİL',
      cfgSound: 'Ses ve Titreşim',
      cfgAutosave: 'Taramaları Geçmişe Kaydet',
      installTitle: 'Cihaza Kur',
      installSub: 'Ana ekrandan tek dokunuşla aç',
      installCta: 'Yükle',
      clearVaultBtn: 'Geçmişi Temizle (Sabitliler Korunur)',
      versionStamp: 'KARE · %100 ÇEVRİMDIŞI',
      tapToClose: 'Kapatmak için dokunun',
      clearDialogTitle: 'Geçmiş temizlensin mi?',
      clearDialogDesc: 'Sabitlenmemiş tüm kayıtlar kaldırılacak.',
      clearDialogDescAll: 'Tüm QR kayıtları kaldırılacak.',
      includePinned: 'Sabitlenenleri de sil',

      // Toasts
      toastCopiedPng: 'QR görseli kopyalandı',
      toastCopiedText: 'Kopyalandı',
      toastWifiPassCopied: 'Wi-Fi şifresi kopyalandı',
      toastDownloadedPng: 'PNG (1024px) indirildi',
      toastDownloadedSvg: 'SVG vektör indirildi',
      toastVcardDownloaded: 'Kişi kartı (.vcf) indirildi',
      toastEventDownloaded: 'Etkinlik (.ics) indirildi',
      toastIbanCopied: 'IBAN kopyalandı',
      toastSaved: 'Geçmişe kaydedildi',
      toastPinned: 'Sabitlendi',
      toastUnpinned: 'Sabitleme kaldırıldı',
      toastDeleted: 'Kayıt silindi',
      toastCleared: 'Geçmiş temizlendi',
      toastContrastFixed: 'Kontrast düzeltildi',
      toastPasteDenied: 'Pano izni alınamadı',
      toastOverflow: 'İçerik QR kapasitesini aşıyor',
      toastInstalled: 'KARE cihaza kuruldu!',
      toastForcedText: 'Düz metin modu açık',
      toastAutoDetect: 'Otomatik algılama açık',
      justNow: 'az önce',
    },
    en: {
      pageTitle: 'KARE — Scan & Create QR',
      navCreate: 'Create',
      navScan: 'Scan',
      vault: 'History',
      backHome: 'Home',
      editBack: 'Edit',
      close: 'Close',
      clear: 'Clear',
      cancel: 'Cancel',
      copy: 'Copy',
      download: 'Save',
      share: 'Share',
      style: 'Style',
      styleUpper: 'STYLE',
      save: 'Save',
      saved: 'Saved',
      savedCheck: 'Saved to History',
      fullscreen: 'Fullscreen',
      pin: 'Pin',
      pinned: 'Pinned',
      delete: 'Delete',
      fix: 'Fix',
      undo: 'Undo',
      paste: 'Paste',
      doneCheck: 'Done ✓',
      retry: 'Retry',

      statusReady: 'READY',
      statusLive: 'LIVE',
      standbyCaption: '100% Offline · Stays on your device',
      blueprintHint: 'QR renders live here',
      desktopSmartHint: '⌘V: Text→QR or Image→Decode · Drag & drop supported',
      dropToDecode: 'Drop QR image to decode',

      recentTitle: 'HISTORY',
      searchHistoryBar: 'Search & manage history',
      labelUpper: 'LABEL',
      labelPh: 'Add a label (e.g. Home Wi-Fi)…',
      editLabelAria: 'Edit label',
      toastLabelSaved: 'Label saved',
      padScanTitle: 'Scan QR',
      padScanSub: 'Camera · Photo',
      padCreateTitle: 'Create QR',
      padCreateSub: 'Link · Wi-Fi · Contact',
      keyPhoto: 'Photo',
      keyContact: 'Contact',

      createHeading: 'CREATE QR',
      modeQuick: 'Quick',
      quickPlaceholder: 'Link, text, phone, or email…',
      wifiSsid: 'Network Name (SSID)',
      wifiPass: 'Password',
      wifiOpenShort: 'OPEN',
      phoneNumber: 'Phone Number',
      waMessagePh: 'Pre-filled message (optional)',
      vcNamePh: 'Full Name',
      vcPhonePh: 'Phone',
      vcEmailPh: 'Email',
      vcOrgPh: 'Company / Note',

      typeUrl: 'Link',
      typeText: 'Text',
      typeWifi: 'Wi-Fi',
      typeWhatsapp: 'WhatsApp',
      typeVcard: 'Contact',
      typeEmail: 'Email',
      typePhone: 'Phone',
      typeSms: 'SMS',
      typeGeo: 'Location',
      typeEvent: 'Event',
      typeIban: 'IBAN',
      forceTextHint: 'Plain text',

      paletteUpper: 'COLOR PALETTE',
      customPalette: 'Custom',
      ink: 'Ink',
      paper: 'Background',
      moduleUpper: 'MODULE SHAPE',
      styleSquare: '■ Square',
      styleRounded: '● Rounded',
      styleDots: '∶ Dots',
      frameUpper: 'FRAME',
      framePure: 'Pure QR',
      frameCard: 'Card',
      ecUpper: 'ERROR LEVEL',
      showTypeLabel: 'Show type badge',
      captionPh: 'Card label (e.g. Home Wi-Fi)',
      lowContrastWarn: 'Low contrast ({ratio}:1)',

      startingCamera: 'Starting camera…',
      alignQr: 'Align QR code',
      scanningPhoto: 'Scanning photo…',
      detected: 'Detected!',
      flash: 'Flash',
      flip: 'Flip',
      pickPhoto: 'Pick Photo',
      cameraDeniedTitle: 'Camera unavailable',
      cameraDeniedDesc: 'Pick a photo or paste a screenshot to decode any QR code instantly.',
      cameraPermissionDesc: 'Tap the tune/lock icon next to the address bar, set Camera to Allow for qr.girisim.dev, and reload—or pick a photo to scan now.',
      cameraSystemDeniedDesc: 'Site permission is allowed, but Android OS is blocking camera access. Check Phone Settings → Apps → Chrome → Permissions → Camera and the Quick Settings "Camera access" privacy toggle.',
      cameraWebviewDeniedDesc: 'An in-app browser (WhatsApp/Instagram) or screen overlay may be blocking the camera prompt. Choose "Open in Chrome" or pick a photo instead.',
      cameraBusyTitle: 'Camera is busy',
      cameraBusyDesc: 'Another app may be using the camera or it is still initializing. Close other camera apps and tap Retry.',
      cameraNotFoundTitle: 'No camera found',
      cameraNotFoundDesc: 'No usable camera was detected on this device. You can still scan any QR code from a photo.',
      cameraInsecureTitle: 'HTTPS required for camera',
      cameraInsecureDesc: 'Live camera requires HTTPS or localhost. Photo decoding works anywhere.',
      scanAgain: '↻ Again',
      scanNotFound: 'No readable QR code found in this image',
      openLink: 'Open Link',
      openWhatsapp: 'Open in WhatsApp',
      copyWifiPass: 'Copy Password',
      copyWifiSsid: 'Copy Network Name',
      callNumber: 'Call Number',
      sendEmail: 'Send Email',
      sendSms: 'Send SMS',
      openMap: 'Open in Maps',
      addCalendar: 'Add to Calendar (.ics)',
      copyIban: 'Copy IBAN',
      searchWeb: 'Search Web',
      downloadVcard: 'Save Contact (.vcf)',
      copyText: 'Copy Text',
      kvSsid: 'Network',
      kvPass: 'Password',
      kvSec: 'Security',
      kvPhone: 'Phone',
      kvEmail: 'Email',
      kvOrg: 'Organization',
      kvMessage: 'Message',
      kvSubject: 'Subject',
      kvCoords: 'Coordinates',
      kvLocation: 'Location',
      kvEvent: 'Event',
      kvIban: 'IBAN',
      wifiOpen: 'Open',

      pinnedUpper: 'PINNED',
      historyUpper: 'RECENT',
      filterAll: 'All',
      filterPinned: 'Pinned',
      filterScanned: 'Scanned',
      searchPh: 'Search history…',
      vaultEmptyTitle: 'No history yet',
      vaultEmptySub: 'Scanned and created QR codes stay stored locally on this device.',
      vaultNoMatchTitle: 'No matching items',
      vaultNoMatchSub: 'Try another search query or filter.',
      sourceCreated: 'Created',
      sourceScanned: 'Scanned',

      settingsTitle: 'Settings',
      appearanceUpper: 'APPEARANCE',
      themeSystem: 'System',
      themeLight: 'Light',
      themeDark: 'Dark',
      langUpper: 'LANGUAGE',
      cfgSound: 'Sound & Haptics',
      cfgAutosave: 'Auto-Save Scans',
      installTitle: 'Install App',
      installSub: 'Launch with one tap from home screen',
      installCta: 'Install',
      clearVaultBtn: 'Clear History (Keeps Pinned)',
      versionStamp: 'KARE · 100% OFFLINE',
      tapToClose: 'Tap anywhere to close',
      clearDialogTitle: 'Clear history?',
      clearDialogDesc: 'All unpinned records will be removed.',
      clearDialogDescAll: 'All QR records will be removed.',
      includePinned: 'Also delete pinned items',

      toastCopiedPng: 'QR PNG copied',
      toastCopiedText: 'Copied',
      toastWifiPassCopied: 'Wi-Fi password copied',
      toastDownloadedPng: 'PNG (1024px) downloaded',
      toastDownloadedSvg: 'SVG vector downloaded',
      toastVcardDownloaded: 'Contact (.vcf) downloaded',
      toastEventDownloaded: 'Event (.ics) downloaded',
      toastIbanCopied: 'IBAN copied',
      toastSaved: 'Saved to History',
      toastPinned: 'Pinned',
      toastUnpinned: 'Unpinned',
      toastDeleted: 'Deleted',
      toastCleared: 'History cleared',
      toastContrastFixed: 'Contrast fixed',
      toastPasteDenied: 'Clipboard permission denied',
      toastOverflow: 'Content exceeds QR max capacity',
      toastInstalled: 'KARE installed!',
      toastForcedText: 'Plain text override active',
      toastAutoDetect: 'Smart auto-detect active',
      justNow: 'just now',
    },
  };

  /* ========================================================================
     STATE
     ======================================================================== */

  const state = {
    mode: 'home',          // 'home' | 'create' | 'scan'
    sub: 'none',           // 'none' | 'style' | 'result'
    prevMode: 'home',
    createMode: 'quick',   // 'quick' | 'wifi' | 'whatsapp' | 'vcard'
    quickForceText: false,
    quickDetected: 'text', // 'url' | 'phone' | 'email' | 'text'
    wifiSec: 'WPA',

    lang: 'tr',
    themeChoice: 'system', // 'system' | 'light' | 'dark'
    settings: {
      sound: true,
      autosave: true,
    },
    style: {
      preset: 'classic',
      fg: '#171614',
      bg: '#FFFFFF',
      modules: 'rounded',
      frame: 'pure',
      caption: '',
      ec: 'M',
      showType: true,
    },

    currentPayload: '',
    currentType: 'text',
    currentQR: null,
    currentSavedId: null,

    history: [],
    vaultFilter: 'all',    // 'all' | 'pinned' | 'scanned'
    vaultSearch: '',
    activeCartridge: null, // 'vault' | 'settings' | null
    detailEntryId: null,
    lastScannedEntryId: null,
    lastDeleted: null,
    deferredInstallPrompt: null,
  };

  const scanner = {
    stream: null,
    track: null,
    facing: 'environment',
    torchOn: false,
    rafId: null,
    lastDecodeAt: 0,
    decoding: false,
    active: false,
    starting: false,
    lastStoppedAt: 0,
    focusTimer: null,
    reqId: 0,
    busyPhoto: false,
    pickingPhoto: false,
    workCanvas: document.createElement('canvas'),
    lastParsed: null,
  };

  const thumbCache = new Map();

  /* ========================================================================
     DOM REFERENCES
     ======================================================================== */

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const dom = {
    opticalStage: $('#optical-stage'),
    stageStatus: $('#stage-status'),
    stageStatusLed: $('#stage-status-led'),
    stageStatusLabel: $('#stage-status-label'),
    stageDropOverlay: $('#stage-drop-overlay'),

    // Stage layers
    stages: {
      home: $('#stage-home'),
      create: $('#stage-create'),
      scan: $('#stage-scan'),
    },

    // Home stage & readable history list
    homeHistoryWrap: $('#home-history-wrap'),
    homeHistoryCount: $('#home-history-count'),
    homeHistoryList: $('#home-history-list'),
    homeStandbyEmblem: $('#home-standby-emblem'),

    // Create stage
    createBlueprint: $('#create-blueprint'),
    createLiveWrap: $('#create-live-wrap'),
    createSpecimenBtn: $('#create-specimen-btn'),
    createSpecimenQr: $('#create-specimen-qr'),
    createSpecimenFoot: $('#create-specimen-foot'),
    createSpecimenCaption: $('#create-specimen-caption'),
    createSpecimenMeta: $('#create-specimen-meta'),
    createContrastBar: $('#create-contrast-bar'),
    createContrastMsg: $('#create-contrast-msg'),
    btnFixContrast: $('#btn-fix-contrast'),
    btnDeskFullscreen: $('#btn-desk-fullscreen'),
    btnDeskPin: $('#btn-desk-pin'),
    deskPinLabel: $('#desk-pin-label'),

    // Scan stage
    scanVideo: $('#scan-video'),
    scanCanvas: $('#scan-canvas'),
    scanStatusPill: $('#scan-status-pill'),
    scanStatusText: $('#scan-status-text'),
    scanReticle: $('#scan-reticle'),
    scanFallback: $('#scan-fallback'),
    scanFallbackTitle: $('#scan-fallback-title'),
    scanFallbackDesc: $('#scan-fallback-desc'),
    scanFallbackCode: $('#scan-fallback-code'),
    btnFallbackPhoto: $('#btn-fallback-photo'),
    btnFallbackRetry: $('#btn-fallback-retry'),

    // Control deck & Desktop header
    controlDeck: $('#control-deck'),
    deckGrip: $('#deck-grip'),
    deskBtnCreate: $('#desk-btn-create'),
    deskBtnScan: $('#desk-btn-scan'),
    deskBtnVault: $('#desk-btn-vault'),
    deskVaultCount: $('#desk-vault-count'),
    deskBtnSettings: $('#desk-btn-settings'),

    // Deck modules
    decks: {
      home: $('#deck-home'),
      create: $('#deck-create'),
      style: $('#deck-style'),
      scan: $('#deck-scan'),
      result: $('#deck-result'),
    },

    // Home deck
    btnOpenVault: $('#btn-open-vault'),
    lipVaultCount: $('#lip-vault-count'),
    btnOpenSettings: $('#btn-open-settings'),
    padGoScan: $('#pad-go-scan'),
    padGoCreate: $('#pad-go-create'),

    // Create deck
    btnCreateBack: $('#btn-create-back'),
    createLipTelemetry: $('#create-lip-telemetry'),
    btnCreatePivotScan: $('#btn-create-pivot-scan'),
    kbAccessory: $('#kb-accessory'),
    kbTypeBadge: $('#kb-type-badge'),
    kbTypeLabel: $('#kb-type-label'),
    kbTypeAct: $('#kb-type-act'),
    kbBtnClear: $('#kb-btn-clear'),
    kbBtnDone: $('#kb-btn-done'),
    modeKeys: $$('.mode-key'),

    wells: {
      quick: $('#well-quick'),
      wifi: $('#well-wifi'),
      whatsapp: $('#well-whatsapp'),
      vcard: $('#well-vcard'),
    },
    quickDetectBtn: $('#quick-detect-btn'),
    quickDetectDot: $('#quick-detect-dot'),
    quickDetectLabel: $('#quick-detect-label'),
    quickDetectAct: $('#quick-detect-act'),
    btnQuickPaste: $('#btn-quick-paste'),
    btnQuickClear: $('#btn-quick-clear'),
    inQuick: $('#in-quick'),
    inWifiSsid: $('#in-wifi-ssid'),
    inWifiPass: $('#in-wifi-pass'),
    btnWifiSec: $('#btn-wifi-sec'),
    inWaPhone: $('#in-wa-phone'),
    inWaMsg: $('#in-wa-msg'),
    inVcName: $('#in-vc-name'),
    inVcPhone: $('#in-vc-phone'),
    inVcEmail: $('#in-vc-email'),
    inVcOrg: $('#in-vc-org'),

    deskInlineStyle: $('#desk-inline-style'),
    styleControlsBody: $('#style-controls-body'),
    downloadPopRack: $('#download-pop-rack'),
    btnDlPng: $('#btn-dl-png'),
    btnDlSvg: $('#btn-dl-svg'),
    btnOpenStyleTray: $('#btn-open-style-tray'),
    actStyleSwatch: $('#act-style-swatch'),
    btnCreateCopy: $('#btn-create-copy'),
    btnCreateDl: $('#btn-create-dl'),
    btnCreateShare: $('#btn-create-share'),

    // Style deck
    btnStyleBack: $('#btn-style-back'),
    btnStyleDone: $('#btn-style-done'),
    stylePresetLabel: $('#style-preset-label'),
    swatchKeys: $$('.swatch-key[data-preset]'),
    btnCustomSwatch: $('#btn-custom-swatch'),
    customColorBar: $('#custom-color-bar'),
    cFg: $('#c-fg'),
    cBg: $('#c-bg'),
    btnSwapColors: $('#btn-swap-colors'),
    modKeys: $$('[data-mod]'),
    frameKeys: $$('[data-frame]'),
    ecKeys: $$('[data-ec]'),
    styleCaptionRow: $('#style-caption-row'),
    inCaption: $('#in-caption'),
    cfgShowType: $('#cfg-show-type'),

    // Scan deck
    btnScanBack: $('#btn-scan-back'),
    btnScanPhoto: $('#btn-scan-photo'),
    btnScanTorch: $('#btn-scan-torch'),
    btnScanFlip: $('#btn-scan-flip'),
    btnScanPivotCreate: $('#btn-scan-pivot-create'),

    // Polaroid Result deck
    resTypeBadge: $('#res-type-badge'),
    resSavedTag: $('#res-saved-tag'),
    btnResClose: $('#btn-res-close'),
    resBodyWell: $('#res-body-well'),
    resLabelRow: $('#res-label-row'),
    inResLabel: $('#in-res-label'),
    btnResPrimary: $('#btn-res-primary'),
    btnResCopy: $('#btn-res-copy'),
    btnResEdit: $('#btn-res-edit'),
    btnResAgain: $('#btn-res-again'),

    // File input
    scanFileInput: $('#scan-file-input'),

    // Cartridges
    cartridgeBackdrop: $('#cartridge-backdrop'),
    cartridges: {
      vault: $('#cartridge-vault'),
      settings: $('#cartridge-settings'),
    },

    // Vault cartridge
    vaultTotalCount: $('#vault-total-count'),
    btnVaultClear: $('#btn-vault-clear'),
    vaultListView: $('#vault-list-view'),
    vaultPinnedSec: $('#vault-pinned-sec'),
    vaultPinnedList: $('#vault-pinned-list'),
    vaultRecentSec: $('#vault-recent-sec'),
    vaultRecentList: $('#vault-recent-list'),
    vaultEmpty: $('#vault-empty'),
    vaultEmptyTitle: $('#vault-empty-title'),
    vaultEmptySub: $('#vault-empty-sub'),
    vaultBottomDock: $('#vault-bottom-dock'),
    vFilterKeys: $$('[data-vfilter]'),
    vaultSearch: $('#vault-search'),
    btnVaultSearchClear: $('#btn-vault-search-clear'),

    // Vault Detail
    vaultDetailView: $('#vault-detail-view'),
    btnDetailBack: $('#btn-detail-back'),
    detailMetaLabel: $('#detail-meta-label'),
    btnDetailFullscreen: $('#btn-detail-fullscreen'),
    detailQrHost: $('#detail-qr-host'),
    detailTitleLabel: $('#detail-title-label'),
    inDetailLabel: $('#in-detail-label'),
    btnDetailLabelSave: $('#btn-detail-label-save'),
    detailRawCode: $('#detail-raw-code'),
    btnDetailCopy: $('#btn-detail-copy'),
    btnDetailAction: $('#btn-detail-action'),
    btnDetailFsBtn: $('#btn-detail-fs-btn'),
    btnDetailShare: $('#btn-detail-share'),
    btnDetailPng: $('#btn-detail-png'),
    btnDetailEdit: $('#btn-detail-edit'),
    btnDetailPin: $('#btn-detail-pin'),
    btnDetailDel: $('#btn-detail-del'),

    // Settings cartridge
    themePickKeys: $$('[data-theme-pick]'),
    langPickKeys: $$('[data-lang-pick]'),
    cfgSound: $('#cfg-sound'),
    cfgAutosave: $('#cfg-autosave'),
    settingsInstallBanner: $('#settings-install-banner'),
    btnPwaInstall: $('#btn-pwa-install'),
    btnSettingsClear: $('#btn-settings-clear'),

    // Fullscreen & Dialog & Toast
    fullscreenOverlay: $('#fullscreen-overlay'),
    btnFsClose: $('#btn-fs-close'),
    fsQrHost: $('#fs-qr-host'),
    fsTitle: $('#fs-title'),
    fsSub: $('#fs-sub'),
    dialogClear: $('#dialog-clear'),
    clearDesc: $('#clear-desc'),
    wrapIncPinned: $('#wrap-inc-pinned'),
    checkIncPinned: $('#check-inc-pinned'),
    toastStack: $('#toast-stack'),
    srAnnouncer: $('#sr-announcer'),
  };

  const isDesktop = () => window.innerWidth >= 1024;

  /* ========================================================================
     I18N & THEME ENGINE
     ======================================================================== */

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.tr;
    let out = dict[key] || I18N.tr[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
    }
    return out;
  }

  function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'tr';
    document.documentElement.lang = state.lang;
    document.title = t('pageTitle');
    try { localStorage.setItem(STORAGE_LANG, state.lang); } catch (e) {}

    dom.langPickKeys.forEach((b) => {
      const on = b.dataset.langPick === state.lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });

    $$('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $$('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    syncStyleUI();
    syncWifiSecButton();
    updateCreateQR();
    renderHomeWallet();
    renderVault();
    syncStageTelemetry();
  }

  const darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyThemeChoice(choice, persist = true) {
    state.themeChoice = (choice === 'light' || choice === 'dark') ? choice : 'system';
    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.content = state.themeChoice === 'system' ? 'light dark' : state.themeChoice;

    if (persist) {
      try {
        if (state.themeChoice === 'system') localStorage.removeItem(STORAGE_THEME);
        else localStorage.setItem(STORAGE_THEME, state.themeChoice);
      } catch (e) {}
    }

    const isDark = state.themeChoice === 'dark' || (state.themeChoice === 'system' && darkMQ && darkMQ.matches);
    document.documentElement.dataset.resolvedTheme = isDark ? 'dark' : 'light';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.content = state.mode === 'scan' && !isDesktop()
        ? '#0A0A09'
        : (isDark ? '#111110' : '#F4F1EA');
    }

    dom.themePickKeys.forEach((b) => {
      const on = b.dataset.themePick === state.themeChoice;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  if (darkMQ) {
    darkMQ.addEventListener('change', () => applyThemeChoice(state.themeChoice, false));
  }

  /* ========================================================================
     HAPTICS & AUDIO CHIME
     ======================================================================== */

  function playScanFeedback() {
    if (!state.settings.sound) return;
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {}
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.085);
      setTimeout(() => ctx.close().catch(() => {}), 180);
    } catch (e) {}
  }

  function subtleTick() {
    if (!state.settings.sound) return;
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
  }

  /* ========================================================================
     MODE ROUTER & DESKTOP INLINE STYLE REPARENTING
     ======================================================================== */

  function syncDesktopStylePlacement() {
    const desk = isDesktop();
    if (desk) {
      if (dom.styleControlsBody.parentElement !== dom.deskInlineStyle) {
        dom.deskInlineStyle.appendChild(dom.styleControlsBody);
      }
      if (state.mode === 'home') {
        setMode('create', { pushHash: false });
      } else if (state.mode === 'create' && state.sub === 'style') {
        setSub('none');
      }
    } else {
      if (dom.styleControlsBody.parentElement !== dom.decks.style) {
        dom.decks.style.appendChild(dom.styleControlsBody);
      }
    }
  }

  function syncStageTelemetry() {
    const led = dom.stageStatusLed;
    const lbl = dom.stageStatusLabel;
    led.classList.remove('is-live', 'is-accent');

    if (state.mode === 'create') {
      dom.stageStatus.hidden = false;
      dom.btnOpenSettings.hidden = true;
      if (state.currentQR) {
        led.classList.add('is-live');
        lbl.textContent = t('statusLive');
      } else {
        lbl.textContent = t('statusReady');
      }
    } else if (state.mode === 'home') {
      dom.stageStatus.hidden = true;
      dom.btnOpenSettings.hidden = false;
    } else {
      dom.stageStatus.hidden = true;
      dom.btnOpenSettings.hidden = true;
    }
  }

  function syncVisibleModules() {
    document.body.dataset.mode = state.mode;
    document.body.dataset.sub = state.sub;

    dom.stages.home.hidden = state.mode !== 'home';
    dom.stages.create.hidden = state.mode !== 'create';
    dom.stages.scan.hidden = state.mode !== 'scan';

    dom.decks.home.hidden = !(state.mode === 'home');
    dom.decks.create.hidden = !(state.mode === 'create' && state.sub !== 'style');
    dom.decks.style.hidden = !(state.mode === 'create' && state.sub === 'style');
    dom.decks.scan.hidden = !(state.mode === 'scan' && state.sub !== 'result');
    dom.decks.result.hidden = !(state.mode === 'scan' && state.sub === 'result');

    dom.deskBtnCreate.classList.toggle('is-active', state.mode === 'create');
    dom.deskBtnScan.classList.toggle('is-active', state.mode === 'scan');

    applyThemeChoice(state.themeChoice, false);
    syncStageTelemetry();
  }

  function setSub(nextSub) {
    state.sub = nextSub;
    closeDownloadPop();
    if (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      document.activeElement.blur();
    }
    document.body.classList.remove('kb-open');
    syncVisibleModules();
  }

  function setMode(nextMode, opts = {}) {
    if (!dom.stages[nextMode]) return;
    if (isDesktop() && nextMode === 'home') nextMode = 'create';

    const { pushHash = true, keepPhoto = false } = opts;

    if (state.activeCartridge) closeCartridge({ immediate: true });
    if (!dom.fullscreenOverlay.hidden) closeFullscreen();
    closeDownloadPop();

    if (state.mode === 'scan' && nextMode !== 'scan') {
      stopScannerCamera();
    }
    if (nextMode === 'scan' && state.mode !== 'scan') {
      state.prevMode = state.mode;
    }

    state.mode = nextMode;
    state.sub = 'none';
    document.body.classList.remove('kb-open');
    syncVisibleModules();

    if (pushHash && location.hash !== `#${nextMode}`) {
      try { history.pushState({ mode: nextMode }, '', `#${nextMode}`); } catch (e) {}
    }

    if (nextMode === 'scan' && !keepPhoto) {
      startScannerCamera();
    } else if (nextMode === 'home') {
      renderHomeWallet();
    } else if (nextMode === 'create') {
      updateCreateQR();
    }
  }

  /* ========================================================================
     MOBILE KEYBOARD ERGONOMICS (Exact visualViewport lock for iOS & Android)
     ======================================================================== */

  const vv = window.visualViewport;
  let lastViewportW = window.innerWidth;
  let baseViewportH = vv ? Math.round(vv.height) : window.innerHeight;
  let focusOutTimer = null;

  function isTextControl(el) {
    return Boolean(
      el &&
      /^(INPUT|TEXTAREA)$/.test(el.tagName) &&
      !['checkbox', 'radio', 'color', 'file', 'submit', 'button'].includes(el.type)
    );
  }

  function syncViewportAndKeyboard() {
    const curW = window.innerWidth;
    const layoutH = window.innerHeight;
    const vvh = vv ? Math.round(vv.height) : layoutH;
    const vvt = vv ? Math.max(0, Math.round(vv.offsetTop)) : 0;
    const vvb = vv ? Math.max(0, Math.round(layoutH - vvh - vvt)) : 0;

    // Only treat as real device orientation change when WIDTH jumps (never innerWidth > innerHeight,
    // because a mobile soft keyboard frequently shrinks height below portrait width!).
    if (Math.abs(curW - lastViewportW) > 80) {
      lastViewportW = curW;
      baseViewportH = Math.max(vvh, layoutH);
    }

    const active = document.activeElement;
    const focused = isTextControl(active);

    if (!focused) {
      baseViewportH = Math.max(baseViewportH, vvh, layoutH);
    }

    const rootStyle = document.documentElement.style;
    if (isDesktop()) {
      rootStyle.removeProperty('--vvh');
      rootStyle.removeProperty('--pwa-h');
      rootStyle.setProperty('--vvt', '0px');
      rootStyle.setProperty('--vvb', '0px');
      document.body.classList.remove('kb-viewport', 'kb-open', 'kb-ultra-tight');
      return;
    }

    // Keep iOS Home Screen PWA pinned to true full physical screen height (no chin/address-bar gap)
    if (window.navigator && window.navigator.standalone === true && window.screen) {
      if (Math.abs(curW - window.screen.width) <= 2 && window.screen.height > window.screen.width) {
        rootStyle.setProperty('--pwa-h', `${window.screen.height}px`);
      } else {
        rootStyle.removeProperty('--pwa-h');
      }
    }

    const shrunkBy = Math.max(baseViewportH - vvh, layoutH - vvh);
    const kbVisible = shrunkBy > 100 || vvh < 520;
    const kbViewportActive = Boolean(focused && kbVisible);

    if (kbViewportActive) {
      rootStyle.setProperty('--vvh', `${vvh}px`);
      rootStyle.setProperty('--vvt', `${vvt}px`);
      rootStyle.setProperty('--vvb', `${vvb}px`);
    } else {
      rootStyle.removeProperty('--vvh');
      rootStyle.setProperty('--vvt', '0px');
      rootStyle.setProperty('--vvb', '0px');
    }

    const inCreateInput = Boolean(
      focused &&
      state.mode === 'create' &&
      state.sub === 'none' &&
      !state.activeCartridge &&
      dom.decks.create.contains(active)
    );

    const open = Boolean(inCreateInput && kbVisible);
    const wasOpen = document.body.classList.contains('kb-open');
    document.body.classList.toggle('kb-viewport', kbViewportActive);
    document.body.classList.toggle('kb-open', open);
    document.body.classList.toggle('kb-ultra-tight', open && vvh < 270);

    if (open) {
      closeDownloadPop();
    } else if (wasOpen && !focused && window.scrollY > 0) {
      window.scrollTo(0, 0);
    }
  }

  if (vv) {
    vv.addEventListener('resize', syncViewportAndKeyboard);
    vv.addEventListener('scroll', syncViewportAndKeyboard);
  }
  document.addEventListener('focusin', () => {
    clearTimeout(focusOutTimer);
    syncViewportAndKeyboard();
  });
  document.addEventListener('focusout', () => {
    clearTimeout(focusOutTimer);
    focusOutTimer = setTimeout(() => {
      syncViewportAndKeyboard();
      if (!isTextControl(document.activeElement) && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }
    }, 120);
  });
  window.addEventListener('resize', () => {
    syncDesktopStylePlacement();
    syncViewportAndKeyboard();
  });

  /* ========================================================================
     TOAST NOTIFICATIONS (Modern Web Guidance: popover="manual" + ariaNotify)
     ======================================================================== */

  let activeToast = null;

  function announceSR(msg) {
    if (typeof document.ariaNotify === 'function') {
      try { document.ariaNotify(msg); return; } catch (e) {}
    }
    dom.srAnnouncer.textContent = '';
    requestAnimationFrame(() => { dom.srAnnouncer.textContent = msg; });
  }

  function dismissToast(el) {
    if (!el) return;
    clearTimeout(el._timer);
    if (typeof el.hidePopover === 'function') {
      try { el.hidePopover(); } catch (e) {}
    }
    el.remove();
    if (activeToast === el) activeToast = null;
  }

  function showToast(message, opts = {}) {
    if (dom.dialogClear.open) return;
    const { undoAction = null, duration = 2400 } = opts;
    if (activeToast) dismissToast(activeToast);

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.setAttribute('popover', 'manual');

    const span = document.createElement('span');
    span.className = 'toast-text';
    span.textContent = message;
    toast.appendChild(span);

    if (undoAction) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = t('undo');
      btn.addEventListener('click', () => {
        undoAction();
        dismissToast(toast);
      });
      toast.appendChild(btn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.setAttribute('aria-label', t('close'));
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => dismissToast(toast));
    toast.appendChild(closeBtn);

    dom.toastStack.appendChild(toast);
    activeToast = toast;

    if (typeof toast.showPopover === 'function') {
      try { toast.showPopover(); } catch (e) { toast.classList.add(':popover-open'); }
    } else {
      toast.classList.add(':popover-open');
    }

    announceSR(undoAction ? `${message}.` : message);

    const schedule = () => {
      clearTimeout(toast._timer);
      toast._timer = setTimeout(() => {
        if (!toast.contains(document.activeElement)) dismissToast(toast);
      }, duration);
    };
    toast.addEventListener('focusin', () => clearTimeout(toast._timer));
    toast.addEventListener('focusout', schedule);
    schedule();
  }

  /* ========================================================================
     STORAGE & BACKWARD-COMPATIBLE HISTORY VAULT
     ======================================================================== */

  function normalizeEntry(raw) {
    if (!raw || !raw.payload) return null;
    let type = raw.type || raw.typeTag || 'text';
    if (type === 'wa') type = 'whatsapp';
    if (!['url', 'text', 'wifi', 'whatsapp', 'vcard', 'email', 'phone', 'sms', 'geo', 'event', 'iban'].includes(type)) {
      type = 'text';
    }
    const source = raw.source === 'scan' || raw.source === 'scanned' ? 'scanned' : 'created';
    return {
      id: raw.id || `qr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      source,
      label: typeof raw.label === 'string' ? raw.label.trim() : '',
      payload: String(raw.payload),
      fields: raw.fields || {},
      style: {
        preset: (raw.style && raw.style.preset) || 'classic',
        fg: (raw.style && raw.style.fg) || '#171614',
        bg: (raw.style && raw.style.bg) || '#FFFFFF',
        modules: (raw.style && raw.style.modules) || 'rounded',
        frame: (raw.style && raw.style.frame) || 'pure',
        caption: (raw.style && raw.style.caption) || '',
        ec: (raw.style && raw.style.ec) || 'M',
        showType: raw.style && raw.style.showType === false ? false : true,
      },
      pinned: Boolean(raw.pinned),
      createdAt: raw.createdAt || Date.now(),
      updatedAt: raw.updatedAt || raw.createdAt || Date.now(),
    };
  }

  function loadStorage() {
    try {
      const h = JSON.parse(localStorage.getItem(STORAGE_HISTORY) || '[]');
      state.history = Array.isArray(h) ? h.map(normalizeEntry).filter(Boolean) : [];
    } catch (e) {
      state.history = [];
    }

    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_STYLE) || 'null');
      if (s) state.style = { ...state.style, ...s, showType: s.showType !== false, caption: '' };
    } catch (e) {}

    try {
      const cfg = JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || 'null');
      if (cfg) {
        state.settings.sound = cfg.sound !== false;
        state.settings.autosave = cfg.autosave !== false;
      }
    } catch (e) {}

    dom.cfgSound.checked = state.settings.sound;
    dom.cfgAutosave.checked = state.settings.autosave;
  }

  function persistHistory() {
    try {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(state.history.slice(0, MAX_HISTORY)));
    } catch (e) {}
  }

  function persistStyle() {
    try {
      localStorage.setItem(STORAGE_STYLE, JSON.stringify({
        preset: state.style.preset,
        fg: state.style.fg,
        bg: state.style.bg,
        modules: state.style.modules,
        frame: state.style.frame,
        ec: state.style.ec,
        showType: state.style.showType !== false,
      }));
    } catch (e) {}
  }

  function persistSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.settings));
    } catch (e) {}
  }

  function upsertHistory({ type, source, payload, fields, style }) {
    if (!payload) return null;
    const now = Date.now();
    const dupIdx = state.history.findIndex((item) => item.payload === payload);
    if (dupIdx !== -1) {
      const existing = state.history[dupIdx];
      existing.type = type || existing.type;
      existing.fields = fields || existing.fields;
      if (style) existing.style = { ...style };
      existing.updatedAt = now;
      state.history.splice(dupIdx, 1);
      state.history.unshift(existing);
      thumbCache.delete(existing.id);
      persistHistory();
      syncCountsAndViews();
      return existing;
    }

    const entry = normalizeEntry({
      id: `qr_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      source,
      payload,
      fields,
      style: style ? { ...style } : { ...state.style, caption: '' },
      pinned: false,
      createdAt: now,
      updatedAt: now,
    });

    state.history.unshift(entry);
    if (state.history.length > MAX_HISTORY) {
      const idxRev = [...state.history].reverse().findIndex((x) => !x.pinned);
      if (idxRev !== -1) state.history.splice(state.history.length - 1 - idxRev, 1);
      else state.history.pop();
    }
    persistHistory();
    syncCountsAndViews();
    return entry;
  }

  function typeLabel(type) {
    const map = {
      url: 'typeUrl',
      text: 'typeText',
      wifi: 'typeWifi',
      whatsapp: 'typeWhatsapp',
      vcard: 'typeVcard',
      email: 'typeEmail',
      phone: 'typePhone',
      sms: 'typeSms',
      geo: 'typeGeo',
      event: 'typeEvent',
      iban: 'typeIban',
    };
    return t(map[type] || 'typeText');
  }

  function deriveAutoTitle(entry) {
    if (entry.style && entry.style.caption && entry.style.caption.trim()) {
      return entry.style.caption.trim();
    }
    const f = entry.fields || {};
    if (entry.type === 'wifi') {
      if (f.ssid) return f.ssid;
      if (QRScanner) {
        const p = QRScanner.parseScannedPayload(entry.payload);
        if (p.meta && p.meta.ssid) return p.meta.ssid;
      }
    }
    if (entry.type === 'vcard') {
      const name = f.name || [f.first, f.last].filter(Boolean).join(' ');
      if (name) return name;
      if (QRScanner) {
        const p = QRScanner.parseScannedPayload(entry.payload);
        if (p.meta && p.meta.name) return p.meta.name;
      }
    }
    if (entry.type === 'email' && f.to) return f.to;
    if ((entry.type === 'whatsapp' || entry.type === 'phone' || entry.type === 'sms') && f.phone) return f.phone;
    if (QRScanner && (entry.type === 'event' || entry.type === 'geo' || entry.type === 'iban')) {
      const p = QRScanner.parseScannedPayload(entry.payload);
      if (entry.type === 'event' && p.meta && p.meta.summary) return p.meta.summary;
      if (entry.type === 'geo' && p.meta) return p.meta.query || `${p.meta.lat}, ${p.meta.lng}`;
      if (entry.type === 'iban' && p.meta && p.meta.formatted) return p.meta.formatted;
    }

    const raw = entry.payload || '';
    if (/^https?:\/\//i.test(raw)) {
      return raw.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    }
    return raw.replace(/\s+/g, ' ').trim();
  }

  function deriveSmartTitle(entry) {
    if (entry.label && entry.label.trim()) {
      return entry.label.trim();
    }
    return deriveAutoTitle(entry);
  }

  function updateEntryLabel(id, nextLabel, announce = false) {
    const entry = state.history.find((x) => x.id === id);
    if (!entry) return;
    const clean = String(nextLabel || '').trim().slice(0, 40);
    if (entry.label === clean && !announce) return;
    entry.label = clean;
    persistHistory();
    if (state.detailEntryId === id) {
      dom.detailTitleLabel.textContent = deriveSmartTitle(entry);
    }
    syncCountsAndViews();
    if (announce) showToast(t('toastLabelSaved'));
  }

  function formatTimeShort(ts) {
    const d = new Date(ts);
    const now = new Date();
    const diffSec = Math.max(0, Math.floor((now - d) / 1000));
    if (diffSec < 60) return t('justNow');
    const sameDay = d.toDateString() === now.toDateString();
    try {
      if (sameDay) {
        return new Intl.DateTimeFormat(state.lang === 'en' ? 'en-US' : 'tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(d);
      }
      return new Intl.DateTimeFormat(state.lang === 'en' ? 'en-US' : 'tr-TR', {
        day: 'numeric',
        month: 'short',
      }).format(d);
    } catch (e) {
      return '';
    }
  }

  function getMiniThumbSVG(entry) {
    const key = `${entry.id}:${entry.updatedAt}`;
    if (thumbCache.has(key)) return thumbCache.get(key);
    try {
      const qr = QREngine.generateQR(entry.payload, entry.style.ec || 'M');
      const svg = QREngine.renderQRToSVG(qr, {
        fg: entry.style.fg || '#171614',
        bg: entry.style.bg || '#FFFFFF',
        style: 'square',
        quietZone: 1,
        frame: false,
      });
      thumbCache.set(key, svg);
      return svg;
    } catch (e) {
      return '';
    }
  }

  function isDarkHex(hex) {
    if (!hex || hex[0] !== '#' || hex.length < 7) return false;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 0.299 + g * 0.587 + b * 0.114) < 120;
  }

  function syncCountsAndViews() {
    const count = String(state.history.length);
    dom.lipVaultCount.textContent = count;
    dom.deskVaultCount.textContent = count;
    dom.vaultTotalCount.textContent = count;
    dom.homeHistoryCount.textContent = count;
    dom.btnOpenVault.hidden = state.history.length === 0;
    dom.btnVaultClear.hidden = state.history.length === 0;
    renderHomeWallet();
    renderVault();
    syncStageTelemetry();
  }

  /* ========================================================================
     STAGE A: HOME READABLE HISTORY LIST (Pinned + Recent with Labels)
     ======================================================================== */

  function getHomeHistoryItems() {
    return [
      ...state.history.filter((x) => x.pinned),
      ...state.history.filter((x) => !x.pinned),
    ].slice(0, 15);
  }

  function renderHomeWallet() {
    const items = getHomeHistoryItems();
    if (items.length === 0) {
      dom.homeHistoryWrap.hidden = true;
      dom.homeStandbyEmblem.hidden = false;
      return;
    }

    dom.homeHistoryWrap.hidden = false;
    dom.homeStandbyEmblem.hidden = true;
    dom.homeHistoryList.innerHTML = '';
    items.forEach((entry) => {
      dom.homeHistoryList.appendChild(createVaultRow(entry, { fromHome: true }));
    });
  }

  /* ========================================================================
     SMART "HIZLI" AUTO-DETECT + CREATE ENGINE (4 Fixed Modes)
     ======================================================================== */

  function detectQuickPayload(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      return { valid: false, detected: 'text', payload: '', fields: { text: '' } };
    }

    if (state.quickForceText) {
      return { valid: true, detected: 'text', payload: trimmed, fields: { text: rawText } };
    }

    // Full URL
    if (/^https?:\/\/\S+$/i.test(trimmed)) {
      return { valid: true, detected: 'url', payload: trimmed, fields: { url: trimmed, text: rawText } };
    }

    // Email
    if (/^mailto:/i.test(trimmed)) {
      return { valid: true, detected: 'email', payload: trimmed, fields: { to: trimmed.replace(/^mailto:/i, ''), text: rawText } };
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(trimmed)) {
      return { valid: true, detected: 'email', payload: `mailto:${trimmed}`, fields: { to: trimmed, text: rawText } };
    }

    // Phone number (7-18 digits, optional +, spaces, dashes, parens)
    if (/^tel:/i.test(trimmed)) {
      return { valid: true, detected: 'phone', payload: trimmed, fields: { phone: trimmed.replace(/^tel:/i, ''), text: rawText } };
    }
    if (/^\+?[0-9][0-9\s\-().]{6,18}$/.test(trimmed)) {
      const digits = trimmed.replace(/[^0-9]/g, '');
      if (digits.length >= 7 && digits.length <= 15) {
        const plus = trimmed.startsWith('+') ? '+' : '';
        return { valid: true, detected: 'phone', payload: `tel:${plus}${digits}`, fields: { phone: trimmed, text: rawText } };
      }
    }

    // Bare domain (e.g. girisim.dev, google.com/test, www.example.org)
    if (!/\s/.test(trimmed) && /^(?:www\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z]{2,})+(?:\/[^\s]*)?$/i.test(trimmed)) {
      return { valid: true, detected: 'url', payload: `https://${trimmed}`, fields: { url: trimmed, text: rawText } };
    }

    return { valid: true, detected: 'text', payload: trimmed, fields: { text: rawText } };
  }

  function escapeWifi(val) {
    return String(val || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function buildCreatePayload() {
    const m = state.createMode;

    if (m === 'quick') {
      const res = detectQuickPayload(dom.inQuick.value);
      state.quickDetected = res.detected;
      return { valid: res.valid, type: res.detected, payload: res.payload, fields: res.fields };
    }

    if (m === 'wifi') {
      const ssid = dom.inWifiSsid.value.trim();
      const pass = dom.inWifiPass.value;
      const sec = state.wifiSec;
      if (!ssid) return { valid: false, type: 'wifi', payload: '', fields: {} };
      const pPart = sec === 'nopass' ? '' : `P:${escapeWifi(pass)};`;
      return {
        valid: true,
        type: 'wifi',
        payload: `WIFI:T:${sec};S:${escapeWifi(ssid)};${pPart};`,
        fields: { ssid, pass, sec, hidden: false },
      };
    }

    if (m === 'whatsapp') {
      const rawPhone = dom.inWaPhone.value.trim();
      const digits = rawPhone.replace(/[^0-9]/g, '');
      const msg = dom.inWaMsg.value.trim();
      if (digits.length < 5) return { valid: false, type: 'whatsapp', payload: '', fields: {} };
      const q = msg ? `?text=${encodeURIComponent(msg)}` : '';
      return {
        valid: true,
        type: 'whatsapp',
        payload: `https://wa.me/${digits}${q}`,
        fields: { phone: rawPhone, msg },
      };
    }

    if (m === 'vcard') {
      const name = dom.inVcName.value.trim();
      const phone = dom.inVcPhone.value.trim();
      const email = dom.inVcEmail.value.trim();
      const org = dom.inVcOrg.value.trim();
      if (!name && !phone && !email) return { valid: false, type: 'vcard', payload: '', fields: {} };
      const parts = name.split(/\s+/);
      const first = parts[0] || '';
      const last = parts.slice(1).join(' ');
      const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
      if (name) {
        lines.push(`FN:${name}`);
        lines.push(`N:${last};${first};;;`);
      }
      if (org) lines.push(`ORG:${org}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      lines.push('END:VCARD');
      return {
        valid: true,
        type: 'vcard',
        payload: lines.join('\n'),
        fields: { name, first, last, phone, email, org },
      };
    }

    return { valid: false, type: 'text', payload: '', fields: {} };
  }

  function setCreateMode(modeKey, focusInput = false) {
    if (!dom.wells[modeKey]) return;
    state.createMode = modeKey;
    closeDownloadPop();

    dom.modeKeys.forEach((b) => {
      const on = b.dataset.modeKey === modeKey;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });

    Object.entries(dom.wells).forEach(([k, el]) => {
      el.hidden = k !== modeKey;
    });

    updateCreateQR();

    if (focusInput) {
      const inp = dom.wells[modeKey].querySelector('input, textarea');
      if (inp) setTimeout(() => inp.focus(), 40);
    }
  }

  function syncWifiSecButton() {
    dom.btnWifiSec.textContent = state.wifiSec === 'nopass' ? t('wifiOpenShort') : state.wifiSec;
    dom.inWifiPass.disabled = state.wifiSec === 'nopass';
    if (state.wifiSec === 'nopass') dom.inWifiPass.value = '';
  }

  function updateContrastBar() {
    const ratio = QREngine.getContrastRatio(state.style.fg, state.style.bg);
    if (ratio < 3.0) {
      dom.createContrastBar.hidden = false;
      dom.createContrastMsg.textContent = t('lowContrastWarn', { ratio: ratio.toFixed(1) });
    } else {
      dom.createContrastBar.hidden = true;
    }
  }

  function syncStyleUI() {
    const pObj = PRESETS[state.style.preset];
    dom.stylePresetLabel.textContent = pObj ? (pObj[state.lang] || pObj.tr) : t('customPalette');
    dom.actStyleSwatch.style.setProperty('--sw-fg', state.style.fg);
    dom.actStyleSwatch.style.setProperty('--sw-bg', state.style.bg);

    dom.swatchKeys.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === state.style.preset));
    dom.cFg.value = state.style.fg;
    dom.cBg.value = state.style.bg;

    dom.modKeys.forEach((b) => b.classList.toggle('is-active', b.dataset.mod === state.style.modules));
    dom.frameKeys.forEach((b) => b.classList.toggle('is-active', b.dataset.frame === state.style.frame));
    dom.ecKeys.forEach((b) => b.classList.toggle('is-active', b.dataset.ec === state.style.ec));

    dom.styleCaptionRow.hidden = state.style.frame !== 'card';
    if (dom.inCaption.value !== (state.style.caption || '')) {
      dom.inCaption.value = state.style.caption || '';
    }
    dom.cfgShowType.checked = state.style.showType !== false;
    updateContrastBar();
  }

  function closeDownloadPop() {
    dom.downloadPopRack.hidden = true;
    dom.btnCreateDl.setAttribute('aria-expanded', 'false');
  }

  function updateCreateQR() {
    const built = buildCreatePayload();
    state.currentPayload = built.payload;
    state.currentType = built.type;

    // Update Smart Quick LED & Keyboard Accessory badges
    const qDot = dom.quickDetectDot;
    const kbDot = dom.kbTypeBadge.querySelector('.led-dot');
    qDot.className = 'led-dot';
    if (kbDot) kbDot.className = 'led-dot';
    if (state.createMode === 'quick') {
      const rawTrim = dom.inQuick.value.trim();
      const detLabel = state.quickForceText ? t('forceTextHint') : typeLabel(state.quickDetected);
      const isSmartTyped = Boolean(rawTrim && !state.quickForceText && state.quickDetected !== 'text');
      const actGlyph = isSmartTyped ? '×' : (state.quickForceText && rawTrim ? '↺' : '');
      if (rawTrim) {
        qDot.classList.add(`is-${state.quickDetected}`);
        if (kbDot) kbDot.classList.add(`is-${state.quickDetected}`);
      }
      dom.quickDetectLabel.textContent = detLabel;
      dom.kbTypeLabel.textContent = detLabel;
      dom.quickDetectAct.textContent = actGlyph;
      dom.kbTypeAct.textContent = actGlyph;
      const hasQuick = dom.inQuick.value.length > 0;
      dom.btnQuickClear.hidden = !hasQuick;
      dom.kbBtnClear.hidden = !hasQuick;
    } else {
      if (kbDot && built.valid) kbDot.classList.add('is-text');
      dom.kbTypeLabel.textContent = typeLabel(built.type);
      dom.quickDetectAct.textContent = '';
      dom.kbTypeAct.textContent = '';
      dom.kbBtnClear.hidden = !built.valid;
    }

    const showType = state.style.showType !== false;
    dom.createLipTelemetry.textContent = (built.valid && showType) ? typeLabel(built.type).toUpperCase() : t('createHeading');

    // Enable/disable bottom actions
    dom.btnCreateCopy.disabled = !built.valid;
    dom.btnCreateDl.disabled = !built.valid;
    dom.btnCreateShare.disabled = !built.valid;
    if (!built.valid) closeDownloadPop();

    const existing = built.valid ? state.history.find((x) => x.payload === built.payload) : null;
    state.currentSavedId = existing ? existing.id : null;
    dom.deskPinLabel.textContent = existing ? t('saved') : t('save');

    if (!built.valid) {
      state.currentQR = null;
      dom.createBlueprint.hidden = false;
      dom.createLiveWrap.hidden = true;
      syncStageTelemetry();
      return;
    }

    try {
      const qr = QREngine.generateQR(built.payload, state.style.ec);
      state.currentQR = qr;

      const svg = QREngine.renderQRToSVG(qr, {
        fg: state.style.fg,
        bg: state.style.bg,
        style: state.style.modules,
        quietZone: 3,
        frame: state.style.frame === 'card',
        caption: state.style.frame === 'card' ? state.style.caption : '',
      });

      dom.createSpecimenQr.innerHTML = svg;
      dom.createSpecimenBtn.style.background = state.style.bg;
      dom.createSpecimenBtn.classList.toggle('is-dark-plate', isDarkHex(state.style.bg));

      const previewEntry = { type: built.type, payload: built.payload, fields: built.fields, style: state.style };
      dom.createSpecimenCaption.textContent = deriveSmartTitle(previewEntry);
      dom.createSpecimenMeta.textContent = typeLabel(built.type).toUpperCase();
      dom.createSpecimenMeta.hidden = !showType;

      dom.createBlueprint.hidden = true;
      dom.createLiveWrap.hidden = false;
      updateContrastBar();
      syncStageTelemetry();
    } catch (err) {
      state.currentQR = null;
      showToast(t('toastOverflow'));
    }
  }

  function saveCurrentCreateToVault(silent = true) {
    const built = buildCreatePayload();
    if (!built.valid) return null;
    const entry = upsertHistory({
      type: built.type,
      source: 'created',
      payload: built.payload,
      fields: built.fields,
      style: state.style,
    });
    state.currentSavedId = entry ? entry.id : null;
    dom.deskPinLabel.textContent = t('saved');
    if (!silent) showToast(t('toastSaved'));
    return entry;
  }

  function loadEntryIntoCreate(entry) {
    const tp = entry.type || 'text';
    const f = entry.fields || {};

    if (tp === 'wifi') {
      setCreateMode('wifi');
      const parsed = QRScanner ? QRScanner.parseScannedPayload(entry.payload) : { meta: {} };
      dom.inWifiSsid.value = f.ssid || parsed.meta.ssid || '';
      dom.inWifiPass.value = f.pass !== undefined ? f.pass : (parsed.meta.pass || '');
      state.wifiSec = f.sec || parsed.meta.sec || 'WPA';
      syncWifiSecButton();
    } else if (tp === 'whatsapp') {
      setCreateMode('whatsapp');
      const parsed = QRScanner ? QRScanner.parseScannedPayload(entry.payload) : { meta: {} };
      dom.inWaPhone.value = f.phone || parsed.meta.phone || '';
      dom.inWaMsg.value = f.msg !== undefined ? f.msg : (parsed.meta.msg || '');
    } else if (tp === 'vcard') {
      setCreateMode('vcard');
      const parsed = QRScanner ? QRScanner.parseScannedPayload(entry.payload) : { meta: {} };
      dom.inVcName.value = f.name || [f.first, f.last].filter(Boolean).join(' ') || parsed.meta.name || '';
      dom.inVcPhone.value = f.phone || parsed.meta.phone || '';
      dom.inVcEmail.value = f.email || parsed.meta.email || '';
      dom.inVcOrg.value = f.org || parsed.meta.org || '';
    } else {
      setCreateMode('quick');
      state.quickForceText = false;
      dom.inQuick.value = f.url || f.text || f.to || f.phone || entry.payload;
    }

    if (entry.style) {
      state.style = { ...state.style, ...entry.style };
      syncStyleUI();
    }

    setMode('create');
    updateCreateQR();
  }

  /* ========================================================================
     EXPORT & SHARE UTILITIES
     ======================================================================== */

  function renderQRBlob(qr, styleObj, pixelSize = 1024) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      QREngine.renderQRToCanvas(canvas, qr, {
        fg: styleObj.fg,
        bg: styleObj.bg,
        style: styleObj.modules,
        quietZone: 4,
        pixelSize,
        frame: styleObj.frame === 'card',
        caption: styleObj.frame === 'card' ? styleObj.caption : '',
      });
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG error'))), 'image/png');
    });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function slugFilename(title, ext) {
    const slug = String(title || 'qr')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'qr';
    return `kare-${slug}.${ext}`;
  }

  async function shareQR(qr, styleObj, payload, title) {
    const blob = await renderQRBlob(qr, styleObj, 1024);
    const fname = slugFilename(title, 'png');
    if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
      try {
        const file = new File([blob], fname, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: title || 'KARE QR', text: payload, files: [file] });
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    downloadBlob(blob, fname);
    showToast(t('toastDownloadedPng'));
  }

  async function copyQRImage(qr, styleObj, title) {
    try {
      const blob = await renderQRBlob(qr, styleObj, 1024);
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast(t('toastCopiedPng'));
        return;
      }
      throw new Error('ClipboardItem unsupported');
    } catch (e) {
      const blob = await renderQRBlob(qr, styleObj, 1024);
      downloadBlob(blob, slugFilename(title, 'png'));
      showToast(t('toastDownloadedPng'));
    }
  }

  /* ========================================================================
     FULLSCREEN MAX-BRIGHTNESS SPECIMEN OVERLAY
     ======================================================================== */

  function openFullscreen(payload, styleObj, title, subtitle) {
    try {
      const qr = QREngine.generateQR(payload, (styleObj && styleObj.ec) || 'M');
      const fgDark = styleObj && QREngine.getContrastRatio(styleObj.fg, '#FFFFFF') >= 4.5
        ? styleObj.fg
        : '#171614';

      dom.fsQrHost.innerHTML = QREngine.renderQRToSVG(qr, {
        fg: fgDark,
        bg: '#FFFFFF',
        style: (styleObj && styleObj.modules) || 'rounded',
        quietZone: 4,
        frame: false,
      });
      dom.fsTitle.textContent = title || '';
      dom.fsSub.textContent = subtitle || '';
      dom.fullscreenOverlay.hidden = false;
    } catch (e) {}
  }

  function closeFullscreen() {
    dom.fullscreenOverlay.hidden = true;
  }

  /* ========================================================================
     FULL-BLEED 60FPS CANVAS OPTICAL SCANNER (Zero White-Screen / Zero Jump)
     ======================================================================== */

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function stopScannerCamera() {
    scanner.reqId++;
    if (scanner.focusTimer) {
      clearTimeout(scanner.focusTimer);
      scanner.focusTimer = null;
    }
    if (scanner.rafId) {
      cancelAnimationFrame(scanner.rafId);
      scanner.rafId = null;
    }
    scanner.decoding = false;
    scanner.active = false;
    scanner.starting = false;
    scanner.torchOn = false;
    dom.btnScanTorch.hidden = true;
    dom.btnScanTorch.setAttribute('aria-pressed', 'false');

    if (scanner.stream) {
      scanner.stream.getTracks().forEach((tr) => {
        try { tr.stop(); } catch (e) {}
      });
      scanner.stream = null;
      scanner.lastStoppedAt = Date.now();
    }
    scanner.track = null;
    dom.scanVideo.srcObject = null;
  }

  function syncScanCanvasSize() {
    const rect = dom.stages.scan.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const cw = Math.max(1, Math.round(rect.width * dpr));
    const ch = Math.max(1, Math.round(rect.height * dpr));
    if (dom.scanCanvas.width !== cw || dom.scanCanvas.height !== ch) {
      dom.scanCanvas.width = cw;
      dom.scanCanvas.height = ch;
    }
    return { cw, ch };
  }

  function clearScanCanvas() {
    dom.scanCanvas.classList.remove('is-ready');
    const ctx = dom.scanCanvas.getContext('2d');
    if (ctx && dom.scanCanvas.width && dom.scanCanvas.height) {
      ctx.fillStyle = '#0A0A09';
      ctx.fillRect(0, 0, dom.scanCanvas.width, dom.scanCanvas.height);
    }
  }

  function drawCoverFrame(source, mirrored) {
    const sw = source.videoWidth || source.naturalWidth || source.width || 0;
    const sh = source.videoHeight || source.naturalHeight || source.height || 0;
    if (!sw || !sh) return false;
    const dims = syncScanCanvasSize();
    if (!dims) return false;
    const { cw, ch } = dims;

    const vAspect = sw / sh;
    const cAspect = cw / ch;
    let sx = 0, sy = 0, cropW = sw, cropH = sh;
    if (vAspect > cAspect) {
      cropW = sh * cAspect;
      sx = (sw - cropW) / 2;
    } else {
      cropH = sw / cAspect;
      sy = (sh - cropH) / 2;
    }

    const ctx = dom.scanCanvas.getContext('2d');
    ctx.save();
    if (mirrored) {
      ctx.translate(cw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, cw, ch);
    ctx.restore();
    return true;
  }

  function drawContainPhoto(image) {
    const sw = image.naturalWidth || image.width || 0;
    const sh = image.naturalHeight || image.height || 0;
    if (!sw || !sh) return;
    const dims = syncScanCanvasSize();
    if (!dims) return;
    const { cw, ch } = dims;
    const ctx = dom.scanCanvas.getContext('2d');
    ctx.fillStyle = '#0A0A09';
    ctx.fillRect(0, 0, cw, ch);

    const scale = Math.min(cw / sw, ch / sh);
    const dw = Math.round(sw * scale);
    const dh = Math.round(sh * scale);
    const dx = Math.round((cw - dw) / 2);
    const dy = Math.round((ch - dh) / 2);
    ctx.drawImage(image, dx, dy, dw, dh);
    dom.scanCanvas.classList.add('is-ready');
  }

  function showScanFallback(title, desc, showRetry = true, errCode = '') {
    dom.scanFallbackTitle.textContent = title;
    dom.scanFallbackDesc.textContent = desc;
    if (dom.scanFallbackCode) {
      dom.scanFallbackCode.textContent = errCode || '';
      dom.scanFallbackCode.hidden = !errCode;
    }
    dom.btnFallbackRetry.hidden = !showRetry;
    dom.scanFallback.hidden = false;
    dom.scanReticle.classList.add('is-hidden');
    dom.stages.scan.classList.add('has-fallback');
  }

  function hideScanFallback() {
    dom.scanFallback.hidden = true;
    if (dom.scanFallbackCode) {
      dom.scanFallbackCode.textContent = '';
      dom.scanFallbackCode.hidden = true;
    }
    dom.scanReticle.classList.remove('is-hidden');
    dom.stages.scan.classList.remove('has-fallback');
  }

  function getSmartAction(parsed) {
    if (!parsed) return { label: t('copyText'), hasAction: false, kind: 'text' };
    if (parsed.kind === 'url' && parsed.safeHref) return { label: t('openLink'), hasAction: true, kind: 'url' };
    if (parsed.kind === 'wa' && parsed.safeHref) return { label: t('openWhatsapp'), hasAction: true, kind: 'wa' };
    if (parsed.kind === 'phone' && parsed.safeHref) return { label: t('callNumber'), hasAction: true, kind: 'phone' };
    if (parsed.kind === 'email' && parsed.safeHref) return { label: t('sendEmail'), hasAction: true, kind: 'email' };
    if (parsed.kind === 'sms' && parsed.safeHref) return { label: t('sendSms'), hasAction: true, kind: 'sms' };
    if (parsed.kind === 'geo' && parsed.safeHref) return { label: t('openMap'), hasAction: true, kind: 'geo' };
    if (parsed.kind === 'event' && (parsed.icsText || parsed.raw)) return { label: t('addCalendar'), hasAction: true, kind: 'event' };
    if (parsed.kind === 'vcard') return { label: t('downloadVcard'), hasAction: true, kind: 'vcard' };
    if (parsed.kind === 'wifi') {
      return {
        label: parsed.meta && parsed.meta.pass ? t('copyWifiPass') : t('copyWifiSsid'),
        hasAction: true,
        kind: 'wifi',
      };
    }
    if (parsed.kind === 'iban') return { label: t('copyIban'), hasAction: true, kind: 'iban' };
    return { label: t('copyText'), hasAction: false, kind: 'text' };
  }

  function executeSmartAction(parsed) {
    if (!parsed) return;
    if ((parsed.kind === 'url' || parsed.kind === 'wa' || parsed.kind === 'geo') && parsed.safeHref) {
      const opened = window.open(parsed.safeHref, '_blank', 'noopener,noreferrer');
      if (!opened) window.location.href = parsed.safeHref;
    } else if ((parsed.kind === 'phone' || parsed.kind === 'email' || parsed.kind === 'sms') && parsed.safeHref) {
      window.location.href = parsed.safeHref;
    } else if (parsed.kind === 'wifi') {
      const val = (parsed.meta && (parsed.meta.pass || parsed.meta.ssid)) || parsed.raw;
      navigator.clipboard?.writeText(val).then(() => {
        showToast(parsed.meta && parsed.meta.pass ? t('toastWifiPassCopied') : t('toastCopiedText'));
      }).catch(() => {});
    } else if (parsed.kind === 'iban') {
      const val = (parsed.meta && parsed.meta.iban) || parsed.raw;
      navigator.clipboard?.writeText(val).then(() => showToast(t('toastIbanCopied'))).catch(() => {});
    } else if (parsed.kind === 'vcard') {
      const blob = new Blob([parsed.vcfText || parsed.raw], { type: 'text/vcard;charset=utf-8' });
      downloadBlob(blob, slugFilename((parsed.meta && parsed.meta.name) || 'contact', 'vcf'));
      showToast(t('toastVcardDownloaded'));
    } else if (parsed.kind === 'event') {
      const blob = new Blob([parsed.icsText || parsed.raw], { type: 'text/calendar;charset=utf-8' });
      downloadBlob(blob, slugFilename((parsed.meta && parsed.meta.summary) || 'event', 'ics'));
      showToast(t('toastEventDownloaded'));
    } else {
      navigator.clipboard?.writeText(parsed.raw).then(() => showToast(t('toastCopiedText'))).catch(() => {});
    }
  }

  function appendResKvGrid(pairs) {
    const valid = pairs.filter((pair) => pair && pair[1]);
    if (!valid.length) return;
    const grid = document.createElement('div');
    grid.className = 'res-kv-grid';
    valid.forEach(([k, v]) => {
      const box = document.createElement('div');
      box.className = 'res-kv-box';
      const kl = document.createElement('span'); kl.className = 'res-kv-label'; kl.textContent = k;
      const vl = document.createElement('span'); vl.className = 'res-kv-value'; vl.textContent = v;
      box.append(kl, vl);
      grid.appendChild(box);
    });
    dom.resBodyWell.appendChild(grid);
  }

  function handleScanSuccess(rawText, sourceEl) {
    if (!QRScanner) return;
    const parsed = QRScanner.parseScannedPayload(rawText);
    scanner.lastParsed = parsed;

    const isPhoto = sourceEl && !(typeof HTMLVideoElement !== 'undefined' && sourceEl instanceof HTMLVideoElement);
    if (isPhoto) {
      drawContainPhoto(sourceEl);
    } else if (sourceEl) {
      drawCoverFrame(sourceEl, scanner.facing === 'user');
      dom.scanCanvas.classList.add('is-ready');
    }

    stopScannerCamera();
    hideScanFallback();

    dom.scanReticle.classList.add('is-locked');
    dom.scanStatusPill.classList.add('is-locked');
    dom.scanStatusText.textContent = t('detected');

    playScanFeedback();

    let savedScan = null;
    if (state.settings.autosave) {
      const mappedType = parsed.kind === 'wa' ? 'whatsapp' : (parsed.typeTag === 'wa' ? 'whatsapp' : parsed.typeTag);
      savedScan = upsertHistory({
        type: mappedType,
        source: 'scanned',
        payload: parsed.raw,
        fields: parsed.fields,
      });
    }
    state.lastScannedEntryId = savedScan ? savedScan.id : null;
    dom.resSavedTag.hidden = !state.settings.autosave;
    dom.resLabelRow.hidden = !savedScan;
    dom.inResLabel.value = savedScan ? (savedScan.label || '') : '';

    // Populate Polaroid Eject Result Deck
    const typeKey = parsed.kind === 'wa' ? 'whatsapp' : parsed.typeTag;
    dom.resTypeBadge.textContent = typeLabel(typeKey).toUpperCase();
    dom.resBodyWell.innerHTML = '';

    if (parsed.kind === 'url' && parsed.safeHref) {
      const u = new URL(parsed.safeHref);
      const isHttps = u.protocol === 'https:';
      const row = document.createElement('div');
      row.className = 'res-domain-row';
      const domainEl = document.createElement('span');
      domainEl.className = 'res-primary-title';
      domainEl.textContent = u.host;
      const proto = document.createElement('span');
      proto.className = `proto-pill ${isHttps ? 'proto-pill--https' : 'proto-pill--http'}`;
      proto.textContent = isHttps ? 'HTTPS' : 'HTTP';
      row.append(domainEl, proto);

      const rawEl = document.createElement('div');
      rawEl.className = 'res-raw-block';
      rawEl.textContent = parsed.raw;
      dom.resBodyWell.append(row, rawEl);
    } else if (parsed.kind === 'wifi') {
      appendResKvGrid([
        [t('kvSsid'), parsed.meta.ssid || '—'],
        [t('kvPass'), parsed.meta.pass || t('wifiOpen')],
        [t('kvSec'), parsed.meta.sec || 'WPA'],
      ]);
    } else if (parsed.kind === 'vcard') {
      if (parsed.meta.name) {
        const nm = document.createElement('div');
        nm.className = 'res-primary-title';
        nm.textContent = parsed.meta.name;
        dom.resBodyWell.appendChild(nm);
      }
      appendResKvGrid([
        [t('kvOrg'), parsed.meta.org],
        [t('kvPhone'), parsed.meta.phone],
        [t('kvEmail'), parsed.meta.email],
      ]);
    } else if (parsed.kind === 'email') {
      appendResKvGrid([
        [t('kvEmail'), parsed.meta.to],
        [t('kvSubject'), parsed.meta.subject],
        [t('kvMessage'), parsed.meta.body],
      ]);
    } else if (parsed.kind === 'sms') {
      appendResKvGrid([
        [t('kvPhone'), parsed.meta.phone],
        [t('kvMessage'), parsed.meta.body],
      ]);
    } else if (parsed.kind === 'geo') {
      appendResKvGrid([
        [t('kvLocation'), parsed.meta.query],
        [t('kvCoords'), `${parsed.meta.lat}, ${parsed.meta.lng}`],
      ]);
    } else if (parsed.kind === 'event') {
      if (parsed.meta.summary) {
        const nm = document.createElement('div');
        nm.className = 'res-primary-title';
        nm.textContent = parsed.meta.summary;
        dom.resBodyWell.appendChild(nm);
      }
      appendResKvGrid([
        [t('kvLocation'), parsed.meta.location],
      ]);
      if (!parsed.meta.summary && !parsed.meta.location) {
        const rawEl = document.createElement('div');
        rawEl.className = 'res-raw-block';
        rawEl.textContent = parsed.raw;
        dom.resBodyWell.appendChild(rawEl);
      }
    } else if (parsed.kind === 'iban') {
      appendResKvGrid([[t('kvIban'), parsed.meta.formatted]]);
    } else {
      const rawEl = document.createElement('div');
      rawEl.className = 'res-raw-block';
      rawEl.textContent = parsed.raw;
      dom.resBodyWell.appendChild(rawEl);
    }

    const action = getSmartAction(parsed);
    dom.btnResPrimary.textContent = action.label;
    dom.btnResCopy.textContent = action.hasAction ? t('copy') : t('searchWeb');

    setSub('result');
  }

  async function scanVideoLoop(ts) {
    if (!scanner.active || state.mode !== 'scan') return;

    if (dom.scanVideo.readyState >= 2 && dom.scanVideo.videoWidth > 0) {
      const drawn = drawCoverFrame(dom.scanVideo, scanner.facing === 'user');
      if (drawn && !dom.scanCanvas.classList.contains('is-ready')) {
        dom.scanCanvas.classList.add('is-ready');
        dom.scanStatusText.textContent = t('alignQr');
      }
    }

    if (!scanner.decoding && ts - scanner.lastDecodeAt >= 115 && dom.scanVideo.readyState >= 2) {
      scanner.decoding = true;
      scanner.lastDecodeAt = ts;
      try {
        const hit = await QRScanner.decodeFromSource(dom.scanVideo, scanner.workCanvas);
        if (hit && hit.text && scanner.active) {
          handleScanSuccess(hit.text, dom.scanVideo);
          return;
        }
      } catch (e) {
      } finally {
        scanner.decoding = false;
      }
    }

    if (scanner.active) scanner.rafId = requestAnimationFrame(scanVideoLoop);
  }

  function isPermissionCameraError(err) {
    const name = err && err.name ? String(err.name) : '';
    return name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError';
  }

  function isTransientHardwareError(err) {
    const name = err && err.name ? String(err.name) : '';
    return name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError';
  }

  async function acquireCameraStream(facing, reqId) {
    const stillValid = () => reqId === scanner.reqId && state.mode === 'scan' && !scanner.lastParsed;

    // On Android Camera2 HAL, stopping an existing track releases the sensor asynchronously.
    // Give the hardware a short breather before immediately re-opening (e.g. flip or retry).
    const sinceStop = Date.now() - scanner.lastStoppedAt;
    if (scanner.lastStoppedAt && sinceStop < 240) {
      await sleep(240 - sinceStop);
      if (!stillValid()) return null;
    }

    const attempts = [
      {
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      },
      {
        video: { facingMode: { ideal: facing } },
        audio: false,
      },
      {
        video: true,
        audio: false,
      },
    ];

    let lastErr = null;
    for (let i = 0; i < attempts.length; i++) {
      if (!stillValid()) return null;
      try {
        return await navigator.mediaDevices.getUserMedia(attempts[i]);
      } catch (err) {
        lastErr = err;
        if (isPermissionCameraError(err)) throw err;
        if (isTransientHardwareError(err)) {
          await sleep(300);
        }
      }
    }

    // Final Android multi-lens fallback: enumerate real videoinput devices and try explicit deviceId
    // (recovers Samsung/Xiaomi/Redmi/Oppo devices where default facingMode binds to an auxiliary lens).
    if (stillValid() && typeof navigator.mediaDevices.enumerateDevices === 'function') {
      try {
        const devs = await navigator.mediaDevices.enumerateDevices();
        const cams = devs.filter((d) => d.kind === 'videoinput' && d.deviceId);
        if (cams.length) {
          const wantRear = facing === 'environment';
          const scoreCam = (cam) => {
            const lbl = (cam.label || '').toLowerCase();
            let s = 0;
            if (wantRear) {
              if (/back|rear|environment|arka/.test(lbl)) s += 10;
              if (/front|user|selfie|ön/.test(lbl)) s -= 10;
              // Prefer main rear lens (camera 0) over wide/macro/depth/tele auxiliary lenses
              if (/camera2\s*0|facing back/.test(lbl)) s += 4;
              if (/wide|ultra|macro|depth|tele|bokeh|virtual/.test(lbl)) s -= 5;
            } else {
              if (/front|user|selfie|ön/.test(lbl)) s += 10;
              if (/back|rear|environment|arka/.test(lbl)) s -= 10;
            }
            return s;
          };
          cams.sort((a, b) => scoreCam(b) - scoreCam(a));

          for (const cam of cams) {
            if (!stillValid()) return null;
            if (isTransientHardwareError(lastErr)) await sleep(280);
            try {
              return await navigator.mediaDevices.getUserMedia({
                video: { deviceId: { exact: cam.deviceId } },
                audio: false,
              });
            } catch (err) {
              lastErr = err;
              if (isPermissionCameraError(err)) throw err;
            }
          }
        }
      } catch (enumErr) {
        if (isPermissionCameraError(enumErr)) throw enumErr;
      }
    }

    throw lastErr || new Error('Camera unavailable');
  }

  async function waitBrieflyIfHidden(maxMs = 450) {
    if (!document.hidden) return true;
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        document.removeEventListener('visibilitychange', onVis);
        clearTimeout(timer);
        resolve(!document.hidden);
      };
      const onVis = () => {
        if (!document.hidden) finish();
      };
      const timer = setTimeout(finish, maxMs);
      document.addEventListener('visibilitychange', onVis);
    });
  }

  async function startScannerCamera() {
    stopScannerCamera();
    const reqId = ++scanner.reqId;
    scanner.starting = true;
    scanner.lastParsed = null;

    clearScanCanvas();
    dom.scanReticle.classList.remove('is-locked', 'is-paused');
    dom.scanStatusPill.classList.remove('is-locked');
    dom.scanStatusText.textContent = t('startingCamera');
    hideScanFallback();

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      scanner.starting = false;
      const insecure = location.protocol === 'file:' || (location.protocol === 'http:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1');
      showScanFallback(
        insecure ? t('cameraInsecureTitle') : t('cameraDeniedTitle'),
        insecure ? t('cameraInsecureDesc') : t('cameraDeniedDesc'),
        false,
        insecure ? 'InsecureContext' : 'MediaDevicesUnsupported'
      );
      dom.btnScanFlip.hidden = true;
      return;
    }

    let openedStream = null;
    try {
      openedStream = await acquireCameraStream(scanner.facing, reqId);
      if (!openedStream) return;

      // On Android, dismissing the OS permission dialog can resolve getUserMedia a beat before
      // document.hidden switches back to false; wait briefly before deciding the app is backgrounded.
      const visible = await waitBrieflyIfHidden(450);
      if (!visible || reqId !== scanner.reqId || state.mode !== 'scan' || scanner.lastParsed) {
        openedStream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
        scanner.lastStoppedAt = Date.now();
        return;
      }

      scanner.stream = openedStream;
      scanner.track = openedStream.getVideoTracks()[0] || null;
      openedStream = null;

      if (scanner.track) {
        scanner.track.addEventListener('ended', () => {
          if (reqId === scanner.reqId && scanner.active && state.mode === 'scan' && !document.hidden) {
            scanner.active = false;
          }
        }, { once: true });
      }

      dom.scanVideo.muted = true;
      dom.scanVideo.setAttribute('muted', '');
      dom.scanVideo.playsInline = true;
      dom.scanVideo.setAttribute('playsinline', '');
      dom.scanVideo.setAttribute('webkit-playsinline', '');
      dom.scanVideo.srcObject = scanner.stream;

      try {
        await dom.scanVideo.play();
      } catch (playErr) {
        await new Promise((resolve) => {
          const tryResume = () => {
            dom.scanVideo.play().catch(() => {}).finally(resolve);
          };
          dom.scanVideo.addEventListener('loadedmetadata', tryResume, { once: true });
          dom.scanVideo.addEventListener('canplay', tryResume, { once: true });
          setTimeout(resolve, 700);
        });
      }

      if (reqId !== scanner.reqId || state.mode !== 'scan' || scanner.lastParsed) {
        stopScannerCamera();
        return;
      }

      // Isolate optional camera capability queries so OEM Android quirks can never fail a live stream
      try {
        if (scanner.track && typeof scanner.track.getCapabilities === 'function') {
          const caps = scanner.track.getCapabilities();
          dom.btnScanTorch.hidden = !caps || !caps.torch;
          if (caps && Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
            scanner.track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
          }
        } else {
          dom.btnScanTorch.hidden = true;
        }
      } catch (capErr) {
        dom.btnScanTorch.hidden = true;
      }

      scanner.active = true;
      scanner.starting = false;
      hideScanFallback();

      try {
        const devs = await navigator.mediaDevices.enumerateDevices();
        const cams = devs.filter((d) => d.kind === 'videoinput');
        dom.btnScanFlip.hidden = cams.length < 2;
      } catch (e) {
        dom.btnScanFlip.hidden = true;
      }

      scanner.rafId = requestAnimationFrame(scanVideoLoop);
    } catch (err) {
      if (openedStream) {
        openedStream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
        scanner.lastStoppedAt = Date.now();
      }
      if (scanner.stream && reqId === scanner.reqId) {
        scanner.stream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
        scanner.stream = null;
        scanner.track = null;
        dom.scanVideo.srcObject = null;
        scanner.lastStoppedAt = Date.now();
      }
      if (reqId !== scanner.reqId || state.mode !== 'scan' || scanner.lastParsed) return;

      const errName = (err && err.name) ? String(err.name) : 'CameraError';
      const errMsg = (err && err.message) ? String(err.message).trim() : '';
      let permState = '';
      if (navigator.permissions && typeof navigator.permissions.query === 'function') {
        try {
          const perm = await navigator.permissions.query({ name: 'camera' });
          if (perm && perm.state) permState = perm.state;
        } catch (pe) {}
      }
      if (reqId !== scanner.reqId || state.mode !== 'scan' || scanner.lastParsed) return;

      let title = t('cameraDeniedTitle');
      let desc = t('cameraDeniedDesc');
      let showRetry = true;

      if (isPermissionCameraError(err)) {
        title = t('cameraDeniedTitle');
        if (permState === 'granted' || /system/i.test(errMsg)) {
          desc = t('cameraSystemDeniedDesc');
        } else if (permState === 'prompt' && !/dismiss/i.test(errMsg)) {
          desc = t('cameraWebviewDeniedDesc');
        } else {
          desc = t('cameraPermissionDesc');
        }
      } else if (isTransientHardwareError(err)) {
        title = t('cameraBusyTitle');
        desc = t('cameraBusyDesc');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        title = t('cameraNotFoundTitle');
        desc = t('cameraNotFoundDesc');
        showRetry = false;
      }

      const diagParts = [errName];
      if (errMsg && errMsg.toLowerCase() !== errName.toLowerCase()) diagParts.push(errMsg);
      if (permState) diagParts.push(`perm:${permState}`);
      showScanFallback(title, desc, showRetry, diagParts.join(' · '));
      dom.btnScanFlip.hidden = true;
    } finally {
      if (reqId === scanner.reqId) {
        scanner.starting = false;
      }
    }
  }

  async function scanPhotoFile(file) {
    if (!file || !QRScanner) return;
    scanner.pickingPhoto = false;
    scanner.busyPhoto = true;

    if (state.mode !== 'scan') {
      setMode('scan', { keepPhoto: true });
    }
    stopScannerCamera();
    hideScanFallback();
    dom.scanStatusPill.classList.remove('is-locked');
    dom.scanStatusText.textContent = t('scanningPhoto');

    try {
      const { result, image, cleanup } = await QRScanner.decodeImageFile(file);
      if (result && result.text) {
        handleScanSuccess(result.text, image);
      } else {
        drawContainPhoto(image);
        dom.scanStatusText.textContent = t('alignQr');
        showToast(t('scanNotFound'));
      }
      cleanup();
    } catch (e) {
      dom.scanStatusText.textContent = t('alignQr');
      showToast(t('scanNotFound'));
    } finally {
      scanner.busyPhoto = false;
    }
  }

  function openPhotoPicker() {
    scanner.pickingPhoto = true;
    dom.scanFileInput.value = '';
    dom.scanFileInput.click();
  }

  /* ========================================================================
     CARTRIDGE DRAWERS (KASA VAULT & AYARLAR)
     ======================================================================== */

  function openCartridge(name) {
    const el = dom.cartridges[name];
    if (!el) return;

    clearTimeout(el._closeTimer);
    if (state.activeCartridge && state.activeCartridge !== name) {
      closeCartridge({ immediate: true });
    }
    closeDownloadPop();
    if (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      document.activeElement.blur();
    }
    document.body.classList.remove('kb-open');

    if (name === 'vault') {
      closeVaultDetail();
      renderVault();
    }

    state.activeCartridge = name;
    dom.cartridgeBackdrop.hidden = false;
    el.hidden = false;

    requestAnimationFrame(() => {
      dom.cartridgeBackdrop.classList.add('is-open');
      el.classList.add('is-open');
    });
  }

  function closeCartridge(opts = {}) {
    const { immediate = false } = opts;
    const name = state.activeCartridge;
    if (!name) return;
    const el = dom.cartridges[name];
    state.activeCartridge = null;

    dom.cartridgeBackdrop.classList.remove('is-open');
    if (el) {
      clearTimeout(el._closeTimer);
      el.classList.remove('is-open');
      el.style.transform = '';
    }

    const finish = () => {
      if (!state.activeCartridge) dom.cartridgeBackdrop.hidden = true;
      if (el && state.activeCartridge !== name) el.hidden = true;
    };

    if (immediate) finish();
    else if (el) el._closeTimer = setTimeout(finish, 250);
  }

  // Swipe-down to dismiss cartridges on mobile
  Object.values(dom.cartridges).forEach((sheet) => {
    const zones = [sheet.querySelector('.cartridge-grip'), sheet.querySelector('.cartridge-head')].filter(Boolean);
    zones.forEach((zone) => {
      let startY = 0;
      let dy = 0;
      let dragging = false;

      zone.addEventListener('touchstart', (e) => {
        if (isDesktop() || e.touches.length !== 1) return;
        startY = e.touches[0].clientY;
        dy = 0;
        dragging = true;
        sheet.style.transition = 'none';
      }, { passive: true });

      zone.addEventListener('touchmove', (e) => {
        if (!dragging) return;
        dy = Math.max(0, e.touches[0].clientY - startY);
        sheet.style.transform = `translateY(${dy}px)`;
      }, { passive: true });

      zone.addEventListener('touchend', () => {
        if (!dragging) return;
        dragging = false;
        sheet.style.transition = '';
        if (dy > 76) closeCartridge();
        else sheet.style.transform = '';
      });
    });
  });

  /* ========================================================================
     VAULT (KASA) LIST + IN-VAULT SPECIMEN DETAIL
     ======================================================================== */

  function openVaultDetail(entry) {
    if (state.activeCartridge !== 'vault') {
      openCartridge('vault');
    }
    if (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      document.activeElement.blur();
    }
    state.detailEntryId = entry.id;
    dom.vaultListView.hidden = true;
    dom.vaultBottomDock.hidden = true;
    dom.vaultDetailView.hidden = false;

    const parsed = QRScanner ? QRScanner.parseScannedPayload(entry.payload) : null;
    const action = getSmartAction(parsed);

    const srcLabel = entry.source === 'scanned' ? t('sourceScanned') : t('sourceCreated');
    dom.detailMetaLabel.textContent = `${typeLabel(entry.type).toUpperCase()} · ${srcLabel} · ${formatTimeShort(entry.updatedAt)}`;
    dom.detailTitleLabel.textContent = deriveSmartTitle(entry);
    dom.inDetailLabel.value = entry.label || '';
    dom.detailRawCode.textContent = entry.payload;

    if (dom.btnDetailAction) {
      dom.btnDetailAction.hidden = !action.hasAction;
      if (action.hasAction) dom.btnDetailAction.textContent = action.label;
      dom.btnDetailShare.classList.toggle('hw-key--vermilion', !action.hasAction);
    }

    try {
      const qr = QREngine.generateQR(entry.payload, entry.style.ec || 'M');
      const bg = entry.style.bg || '#FFFFFF';
      dom.detailQrHost.innerHTML = QREngine.renderQRToSVG(qr, {
        fg: entry.style.fg || '#171614',
        bg,
        style: entry.style.modules || 'rounded',
        quietZone: 3,
        frame: false,
      });
      dom.btnDetailFullscreen.style.background = bg;
      dom.btnDetailFullscreen.classList.toggle('is-dark-plate', isDarkHex(bg));
    } catch (e) {}

    dom.btnDetailPin.textContent = entry.pinned ? t('pinned') : t('pin');
  }

  function closeVaultDetail() {
    state.detailEntryId = null;
    dom.vaultDetailView.hidden = true;
    dom.vaultListView.hidden = false;
    dom.vaultBottomDock.hidden = false;
  }

  function togglePin(id) {
    const entry = state.history.find((x) => x.id === id);
    if (!entry) return;
    entry.pinned = !entry.pinned;
    persistHistory();
    syncCountsAndViews();
    if (state.detailEntryId === id) {
      dom.btnDetailPin.textContent = entry.pinned ? t('pinned') : t('pin');
    }
    showToast(entry.pinned ? t('toastPinned') : t('toastUnpinned'));
  }

  function deleteHistoryItem(id) {
    const idx = state.history.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const [removed] = state.history.splice(idx, 1);
    state.lastDeleted = { entry: removed, index: idx };
    persistHistory();
    if (state.detailEntryId === id) closeVaultDetail();
    syncCountsAndViews();

    showToast(t('toastDeleted'), {
      duration: 4500,
      undoAction: () => {
        if (!state.lastDeleted) return;
        const { entry, index } = state.lastDeleted;
        state.history.splice(Math.min(index, state.history.length), 0, entry);
        state.lastDeleted = null;
        persistHistory();
        syncCountsAndViews();
      },
    });
  }

  function createVaultRow(entry) {
    const row = document.createElement('div');
    row.className = 'vault-row';

    const main = document.createElement('button');
    main.type = 'button';
    main.className = 'vault-row-main';
    main.addEventListener('click', () => openVaultDetail(entry));

    const thumb = document.createElement('span');
    thumb.className = 'mini-qr-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    thumb.style.background = entry.style.bg || '#FFFFFF';
    thumb.innerHTML = getMiniThumbSVG(entry);

    const copy = document.createElement('span');
    copy.className = 'vault-row-copy';

    const hasCustomLabel = Boolean(entry.label && entry.label.trim());
    const autoTitle = deriveAutoTitle(entry);

    const title = document.createElement('span');
    title.className = 'vault-row-title';
    if (entry.pinned) {
      const star = document.createElement('span');
      star.className = 'vault-row-pin-star';
      star.setAttribute('aria-hidden', 'true');
      star.textContent = '★';
      title.appendChild(star);
    }
    const titleTxt = document.createElement('span');
    titleTxt.className = 'vault-row-title-txt';
    titleTxt.textContent = hasCustomLabel ? entry.label.trim() : autoTitle;
    title.appendChild(titleTxt);

    copy.appendChild(title);

    // When a custom label is set, also show the underlying content clearly on line 2!
    if (hasCustomLabel && autoTitle && autoTitle !== entry.label.trim()) {
      const sub = document.createElement('span');
      sub.className = 'vault-row-sub';
      sub.textContent = autoTitle;
      copy.appendChild(sub);
    }

    const meta = document.createElement('span');
    meta.className = 'vault-row-meta';

    const src = document.createElement('span');
    src.className = 'vault-badge' + (entry.source === 'scanned' ? ' vault-badge--scan' : '');
    src.textContent = entry.source === 'scanned' ? t('sourceScanned') : t('sourceCreated');

    const tp = document.createElement('span');
    tp.className = 'vault-badge';
    tp.textContent = typeLabel(entry.type);

    const time = document.createElement('span');
    time.textContent = formatTimeShort(entry.updatedAt);

    meta.append(src, tp, time);
    copy.appendChild(meta);
    main.append(thumb, copy);

    const actions = document.createElement('div');
    actions.className = 'vault-row-actions';

    const labelBtn = document.createElement('button');
    labelBtn.type = 'button';
    labelBtn.className = 'vault-icon-btn' + (hasCustomLabel ? ' has-label' : '');
    labelBtn.setAttribute('aria-label', t('editLabelAria'));
    labelBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    labelBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openVaultDetail(entry);
    });

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'vault-pin-btn' + (entry.pinned ? ' is-pinned' : '');
    pinBtn.setAttribute('aria-pressed', String(entry.pinned));
    pinBtn.setAttribute('aria-label', entry.pinned ? t('pinned') : t('pin'));
    pinBtn.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="${entry.pinned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    pinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePin(entry.id);
    });

    actions.append(labelBtn, pinBtn);
    row.append(main, actions);
    return row;
  }

  function renderVault() {
    const q = state.vaultSearch.trim().toLowerCase();
    const filtered = state.history.filter((item) => {
      if (state.vaultFilter === 'pinned' && !item.pinned) return false;
      if (state.vaultFilter === 'scanned' && item.source !== 'scanned') return false;
      if (q) {
        const hay = `${item.label || ''} ${deriveAutoTitle(item)} ${item.payload} ${typeLabel(item.type)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pinned = filtered.filter((x) => x.pinned);
    const recent = filtered.filter((x) => !x.pinned);

    dom.vaultPinnedList.innerHTML = '';
    dom.vaultRecentList.innerHTML = '';
    pinned.forEach((e) => dom.vaultPinnedList.appendChild(createVaultRow(e)));
    recent.forEach((e) => dom.vaultRecentList.appendChild(createVaultRow(e)));

    dom.vaultPinnedSec.hidden = pinned.length === 0;
    dom.vaultRecentSec.hidden = recent.length === 0;

    if (filtered.length === 0) {
      dom.vaultEmpty.hidden = false;
      const noneAtAll = state.history.length === 0;
      dom.vaultEmptyTitle.textContent = noneAtAll ? t('vaultEmptyTitle') : t('vaultNoMatchTitle');
      dom.vaultEmptySub.textContent = noneAtAll ? t('vaultEmptySub') : t('vaultNoMatchSub');
    } else {
      dom.vaultEmpty.hidden = true;
    }
  }

  /* ========================================================================
     CLEAR CONFIRMATION NATIVE DIALOG (Modern Web Guidance)
     ======================================================================== */

  function openClearDialog() {
    if (state.history.length === 0) return;
    if (state.activeCartridge) closeCartridge({ immediate: true });
    const pinnedCount = state.history.filter((x) => x.pinned).length;
    const unpinnedCount = state.history.length - pinnedCount;
    dom.checkIncPinned.checked = unpinnedCount === 0;
    dom.wrapIncPinned.hidden = pinnedCount === 0;
    dom.clearDesc.textContent = pinnedCount > 0 && unpinnedCount > 0
      ? t('clearDialogDesc')
      : t('clearDialogDescAll');
    dom.dialogClear.showModal();
  }

  function installClosedByFallback() {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const d = dom.dialogClear;
    const out = (e) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOut = false;
    d.addEventListener('pointerdown', (e) => { downOut = out(e); });
    d.addEventListener('pointerup', (e) => { if (downOut && out(e)) d.close(); });
  }

  /* ========================================================================
     EVENT WIRING
     ======================================================================== */

  function bindEvents() {
    // Home Deck Controls
    dom.padGoScan.addEventListener('click', () => setMode('scan'));
    dom.padGoCreate.addEventListener('click', () => setMode('create'));
    dom.btnOpenVault.addEventListener('click', () => openCartridge('vault'));
    dom.btnOpenSettings.addEventListener('click', () => openCartridge('settings'));

    // Desktop Console Header
    dom.deskBtnCreate.addEventListener('click', () => setMode('create'));
    dom.deskBtnScan.addEventListener('click', () => setMode('scan'));
    dom.deskBtnVault.addEventListener('click', () => openCartridge('vault'));
    dom.deskBtnSettings.addEventListener('click', () => openCartridge('settings'));

    // Create Deck Navigation
    dom.btnCreateBack.addEventListener('click', () => setMode('home'));
    dom.btnCreatePivotScan.addEventListener('click', () => setMode('scan'));

    // Keyboard Accessory Bar
    dom.kbBtnDone.addEventListener('click', () => {
      if (document.activeElement) document.activeElement.blur();
      document.body.classList.remove('kb-open');
    });
    dom.kbBtnClear.addEventListener('click', () => {
      if (state.createMode === 'quick') dom.inQuick.value = '';
      else if (state.createMode === 'wifi') { dom.inWifiSsid.value = ''; dom.inWifiPass.value = ''; }
      else if (state.createMode === 'whatsapp') { dom.inWaPhone.value = ''; dom.inWaMsg.value = ''; }
      else if (state.createMode === 'vcard') {
        dom.inVcName.value = ''; dom.inVcPhone.value = ''; dom.inVcEmail.value = ''; dom.inVcOrg.value = '';
      }
      updateCreateQR();
    });

    // 4 Mode Keys
    dom.modeKeys.forEach((b) => {
      b.addEventListener('click', () => {
        subtleTick();
        setCreateMode(b.dataset.modeKey);
      });
    });

    // Quick Mode Smart LED toggle + Paste + Clear
    const toggleForceText = () => {
      if (state.createMode !== 'quick') return;
      state.quickForceText = !state.quickForceText;
      updateCreateQR();
      showToast(state.quickForceText ? t('toastForcedText') : t('toastAutoDetect'), { duration: 1800 });
    };
    dom.quickDetectBtn.addEventListener('click', toggleForceText);
    dom.kbTypeBadge.addEventListener('click', toggleForceText);

    dom.btnQuickPaste.addEventListener('click', async () => {
      try {
        const txt = (await navigator.clipboard.readText()).trim();
        if (!txt) return;
        dom.inQuick.value = txt;
        updateCreateQR();
      } catch (e) {
        showToast(t('toastPasteDenied'));
      }
    });

    dom.btnQuickClear.addEventListener('click', () => {
      dom.inQuick.value = '';
      state.quickForceText = false;
      updateCreateQR();
      dom.inQuick.focus();
    });

    // Wi-Fi Security cycle button (WPA -> WEP -> OPEN)
    dom.btnWifiSec.addEventListener('click', () => {
      const idx = (WIFI_SECS.indexOf(state.wifiSec) + 1) % WIFI_SECS.length;
      state.wifiSec = WIFI_SECS[idx];
      syncWifiSecButton();
      updateCreateQR();
    });

    // Live Create Inputs
    [
      dom.inQuick, dom.inWifiSsid, dom.inWifiPass,
      dom.inWaPhone, dom.inWaMsg,
      dom.inVcName, dom.inVcPhone, dom.inVcEmail, dom.inVcOrg,
    ].forEach((el) => el.addEventListener('input', updateCreateQR));

    // Create Specimen & Desktop Stage Actions
    const openCreateFs = () => {
      if (!state.currentQR) return;
      const entry = saveCurrentCreateToVault(true);
      openFullscreen(
        state.currentPayload,
        state.style,
        entry ? deriveSmartTitle(entry) : state.currentPayload,
        state.style.showType === false ? '' : typeLabel(state.currentType)
      );
    };
    dom.createSpecimenBtn.addEventListener('click', openCreateFs);
    dom.btnDeskFullscreen.addEventListener('click', openCreateFs);
    dom.btnDeskPin.addEventListener('click', () => {
      if (!state.currentQR) return;
      saveCurrentCreateToVault(false);
    });

    // Create Bottom Action Bar
    dom.btnOpenStyleTray.addEventListener('click', () => setSub('style'));
    dom.btnStyleBack.addEventListener('click', () => setSub('none'));
    dom.btnStyleDone.addEventListener('click', () => setSub('none'));

    dom.btnCreateCopy.addEventListener('click', () => {
      if (!state.currentQR) return;
      closeDownloadPop();
      const entry = saveCurrentCreateToVault(true);
      copyQRImage(state.currentQR, state.style, entry ? deriveSmartTitle(entry) : 'qr');
    });

    dom.btnCreateDl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!state.currentQR) return;
      const willOpen = dom.downloadPopRack.hidden;
      dom.downloadPopRack.hidden = !willOpen;
      dom.btnCreateDl.setAttribute('aria-expanded', String(willOpen));
    });

    dom.btnDlPng.addEventListener('click', async () => {
      if (!state.currentQR) return;
      closeDownloadPop();
      const entry = saveCurrentCreateToVault(true);
      const blob = await renderQRBlob(state.currentQR, state.style, 1024);
      downloadBlob(blob, slugFilename(entry ? deriveSmartTitle(entry) : 'qr', 'png'));
      showToast(t('toastDownloadedPng'));
    });

    dom.btnDlSvg.addEventListener('click', () => {
      if (!state.currentQR) return;
      closeDownloadPop();
      const entry = saveCurrentCreateToVault(true);
      const svg = QREngine.renderQRToSVG(state.currentQR, {
        fg: state.style.fg,
        bg: state.style.bg,
        style: state.style.modules,
        quietZone: 4,
        frame: state.style.frame === 'card',
        caption: state.style.frame === 'card' ? state.style.caption : '',
      });
      downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), slugFilename(entry ? deriveSmartTitle(entry) : 'qr', 'svg'));
      showToast(t('toastDownloadedSvg'));
    });

    dom.btnCreateShare.addEventListener('click', () => {
      if (!state.currentQR) return;
      closeDownloadPop();
      const entry = saveCurrentCreateToVault(true);
      shareQR(state.currentQR, state.style, state.currentPayload, entry ? deriveSmartTitle(entry) : 'qr');
    });

    // Close popped Download mini-rack on outside click
    document.addEventListener('click', (e) => {
      if (!dom.downloadPopRack.hidden && !dom.downloadPopRack.contains(e.target) && e.target !== dom.btnCreateDl) {
        closeDownloadPop();
      }
    });

    dom.btnFixContrast.addEventListener('click', () => {
      const darkOnBg = QREngine.getContrastRatio('#171614', state.style.bg);
      const lightOnBg = QREngine.getContrastRatio('#FFFFFF', state.style.bg);
      state.style.fg = darkOnBg >= lightOnBg ? '#171614' : '#F3F0E9';
      state.style.preset = 'custom';
      persistStyle();
      syncStyleUI();
      updateCreateQR();
      showToast(t('toastContrastFixed'));
    });

    // Style Tray Controls
    dom.swatchKeys.forEach((b) => {
      b.addEventListener('click', () => {
        state.style.preset = b.dataset.preset;
        state.style.fg = b.dataset.fg;
        state.style.bg = b.dataset.bg;
        persistStyle();
        syncStyleUI();
        updateCreateQR();
      });
    });

    dom.btnCustomSwatch.addEventListener('click', () => {
      const open = dom.customColorBar.hidden;
      dom.customColorBar.hidden = !open;
      dom.btnCustomSwatch.setAttribute('aria-expanded', String(open));
    });

    dom.cFg.addEventListener('input', () => {
      state.style.fg = dom.cFg.value;
      state.style.preset = 'custom';
      persistStyle();
      syncStyleUI();
      updateCreateQR();
    });

    dom.cBg.addEventListener('input', () => {
      state.style.bg = dom.cBg.value;
      state.style.preset = 'custom';
      persistStyle();
      syncStyleUI();
      updateCreateQR();
    });

    dom.btnSwapColors.addEventListener('click', () => {
      const tmp = state.style.fg;
      state.style.fg = state.style.bg;
      state.style.bg = tmp;
      state.style.preset = 'custom';
      persistStyle();
      syncStyleUI();
      updateCreateQR();
    });

    dom.modKeys.forEach((b) => {
      b.addEventListener('click', () => {
        state.style.modules = b.dataset.mod;
        persistStyle();
        syncStyleUI();
        updateCreateQR();
      });
    });

    dom.frameKeys.forEach((b) => {
      b.addEventListener('click', () => {
        state.style.frame = b.dataset.frame;
        persistStyle();
        syncStyleUI();
        updateCreateQR();
      });
    });

    dom.ecKeys.forEach((b) => {
      b.addEventListener('click', () => {
        state.style.ec = b.dataset.ec;
        persistStyle();
        syncStyleUI();
        updateCreateQR();
      });
    });

    dom.inCaption.addEventListener('input', () => {
      state.style.caption = dom.inCaption.value;
      updateCreateQR();
    });

    dom.cfgShowType.addEventListener('change', () => {
      state.style.showType = dom.cfgShowType.checked;
      persistStyle();
      updateCreateQR();
    });

    // Scan Deck Controls
    dom.btnScanBack.addEventListener('click', () => setMode('home'));
    dom.btnScanPivotCreate.addEventListener('click', () => setMode('create'));
    dom.btnScanPhoto.addEventListener('click', openPhotoPicker);
    dom.btnFallbackPhoto.addEventListener('click', openPhotoPicker);
    dom.btnFallbackRetry.addEventListener('click', startScannerCamera);

    dom.scanFileInput.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) scanPhotoFile(f);
    });

    dom.btnScanTorch.addEventListener('click', async () => {
      if (!scanner.track || typeof scanner.track.applyConstraints !== 'function') return;
      try {
        scanner.torchOn = !scanner.torchOn;
        await scanner.track.applyConstraints({ advanced: [{ torch: scanner.torchOn }] });
        dom.btnScanTorch.setAttribute('aria-pressed', String(scanner.torchOn));
      } catch (e) {
        scanner.torchOn = false;
        dom.btnScanTorch.setAttribute('aria-pressed', 'false');
      }
    });

    dom.btnScanFlip.addEventListener('click', () => {
      scanner.facing = scanner.facing === 'environment' ? 'user' : 'environment';
      startScannerCamera();
    });

    // Polaroid Result Deck Controls
    const resumeScan = () => {
      setSub('none');
      startScannerCamera();
    };
    dom.btnResClose.addEventListener('click', resumeScan);
    dom.btnResAgain.addEventListener('click', resumeScan);

    dom.btnResPrimary.addEventListener('click', () => {
      executeSmartAction(scanner.lastParsed);
    });

    // Polaroid Result inline label auto-save
    dom.inResLabel.addEventListener('input', () => {
      if (state.lastScannedEntryId) {
        updateEntryLabel(state.lastScannedEntryId, dom.inResLabel.value, false);
      }
    });
    dom.inResLabel.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && state.lastScannedEntryId) {
        e.preventDefault();
        updateEntryLabel(state.lastScannedEntryId, dom.inResLabel.value, true);
        dom.inResLabel.blur();
      }
    });

    dom.btnResCopy.addEventListener('click', () => {
      const p = scanner.lastParsed;
      if (!p) return;
      const action = getSmartAction(p);
      if (!action.hasAction) {
        const url = `https://www.google.com/search?q=${encodeURIComponent(p.raw)}`;
        const opened = window.open(url, '_blank', 'noopener,noreferrer');
        if (!opened) window.location.href = url;
        return;
      }
      navigator.clipboard?.writeText(p.raw).then(() => showToast(t('toastCopiedText'))).catch(() => {});
    });

    dom.btnResEdit.addEventListener('click', () => {
      const p = scanner.lastParsed;
      if (!p) return;
      const mappedType = p.kind === 'wa' ? 'whatsapp' : p.typeTag;
      loadEntryIntoCreate({
        type: mappedType,
        payload: p.raw,
        fields: p.fields,
        style: state.style,
      });
    });

    // Global Smart Paste (Image -> Decode anywhere; Text -> Create QR on Desktop/Home)
    document.addEventListener('paste', (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) {
            e.preventDefault();
            scanPhotoFile(f);
            return;
          }
        }
      }
      const active = document.activeElement;
      const typing = active && /^(INPUT|TEXTAREA)$/.test(active.tagName);
      if (!typing && !state.activeCartridge && state.mode !== 'scan') {
        const text = e.clipboardData.getData('text/plain');
        if (text && text.trim()) {
          e.preventDefault();
          setCreateMode('quick');
          dom.inQuick.value = text.trim();
          setMode('create');
          updateCreateQR();
        }
      }
    });

    // Global Drag & Drop Image -> Instant QR Decode
    let dragCounter = 0;
    window.addEventListener('dragenter', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        dragCounter++;
        dom.stageDropOverlay.hidden = false;
      }
    });
    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        e.preventDefault();
      }
    });
    window.addEventListener('dragleave', () => {
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) dom.stageDropOverlay.hidden = true;
    });
    window.addEventListener('drop', (e) => {
      dragCounter = 0;
      dom.stageDropOverlay.hidden = true;
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && f.type.startsWith('image/')) {
        e.preventDefault();
        scanPhotoFile(f);
      }
    });

    // Vault (Kasa) Cartridge Controls
    dom.btnVaultClear.addEventListener('click', openClearDialog);
    dom.vFilterKeys.forEach((b) => {
      b.addEventListener('click', () => {
        state.vaultFilter = b.dataset.vfilter;
        dom.vFilterKeys.forEach((x) => x.classList.toggle('is-active', x === b));
        renderVault();
      });
    });

    dom.vaultSearch.addEventListener('input', () => {
      state.vaultSearch = dom.vaultSearch.value;
      dom.btnVaultSearchClear.hidden = state.vaultSearch.length === 0;
      renderVault();
    });
    dom.btnVaultSearchClear.addEventListener('click', () => {
      dom.vaultSearch.value = '';
      state.vaultSearch = '';
      dom.btnVaultSearchClear.hidden = true;
      renderVault();
      dom.vaultSearch.focus();
    });

    // Vault Detail Actions + First-Class Label Editor
    const getDetail = () => state.history.find((x) => x.id === state.detailEntryId);
    dom.btnDetailBack.addEventListener('click', closeVaultDetail);
    dom.inDetailLabel.addEventListener('input', () => {
      if (state.detailEntryId) updateEntryLabel(state.detailEntryId, dom.inDetailLabel.value, false);
    });
    const commitDetailLabel = () => {
      if (!state.detailEntryId) return;
      updateEntryLabel(state.detailEntryId, dom.inDetailLabel.value, true);
      dom.inDetailLabel.blur();
    };
    dom.btnDetailLabelSave.addEventListener('click', commitDetailLabel);
    dom.inDetailLabel.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitDetailLabel();
      }
    });
    const openDetailFs = () => {
      const e = getDetail();
      if (!e) return;
      openFullscreen(
        e.payload,
        e.style,
        deriveSmartTitle(e),
        e.style && e.style.showType === false ? '' : typeLabel(e.type)
      );
    };
    dom.btnDetailFullscreen.addEventListener('click', openDetailFs);
    dom.btnDetailFsBtn.addEventListener('click', openDetailFs);
    dom.btnDetailCopy.addEventListener('click', () => {
      const e = getDetail();
      if (!e) return;
      navigator.clipboard?.writeText(e.payload).then(() => showToast(t('toastCopiedText'))).catch(() => {});
    });
    if (dom.btnDetailAction) {
      dom.btnDetailAction.addEventListener('click', () => {
        const e = getDetail();
        if (!e || !QRScanner) return;
        executeSmartAction(QRScanner.parseScannedPayload(e.payload));
      });
    }
    dom.btnDetailShare.addEventListener('click', () => {
      const e = getDetail();
      if (!e) return;
      const qr = QREngine.generateQR(e.payload, e.style.ec || 'M');
      shareQR(qr, e.style, e.payload, deriveSmartTitle(e));
    });
    dom.btnDetailPng.addEventListener('click', async () => {
      const e = getDetail();
      if (!e) return;
      const qr = QREngine.generateQR(e.payload, e.style.ec || 'M');
      const blob = await renderQRBlob(qr, e.style, 1024);
      downloadBlob(blob, slugFilename(deriveSmartTitle(e), 'png'));
      showToast(t('toastDownloadedPng'));
    });
    dom.btnDetailEdit.addEventListener('click', () => {
      const e = getDetail();
      if (!e) return;
      closeCartridge({ immediate: true });
      loadEntryIntoCreate(e);
    });
    dom.btnDetailPin.addEventListener('click', () => {
      if (state.detailEntryId) togglePin(state.detailEntryId);
    });
    dom.btnDetailDel.addEventListener('click', () => {
      if (state.detailEntryId) deleteHistoryItem(state.detailEntryId);
    });

    // Settings Cartridge Controls
    dom.themePickKeys.forEach((b) => {
      b.addEventListener('click', () => applyThemeChoice(b.dataset.themePick, true));
    });
    dom.langPickKeys.forEach((b) => {
      b.addEventListener('click', () => applyLanguage(b.dataset.langPick));
    });
    dom.cfgSound.addEventListener('change', () => {
      state.settings.sound = dom.cfgSound.checked;
      persistSettings();
    });
    dom.cfgAutosave.addEventListener('change', () => {
      state.settings.autosave = dom.cfgAutosave.checked;
      persistSettings();
    });
    dom.btnSettingsClear.addEventListener('click', openClearDialog);

    // Clear Confirmation Dialog
    dom.dialogClear.addEventListener('close', () => {
      const rv = dom.dialogClear.returnValue;
      dom.dialogClear.returnValue = '';
      if (rv !== 'confirm') return;
      const incPinned = dom.checkIncPinned.checked;
      state.history = incPinned ? [] : state.history.filter((x) => x.pinned);
      thumbCache.clear();
      persistHistory();
      syncCountsAndViews();
      showToast(t('toastCleared'));
    });

    // Cartridge & Overlay Dismiss
    dom.cartridgeBackdrop.addEventListener('click', () => closeCartridge());
    $$('[data-close-cartridge]').forEach((b) => b.addEventListener('click', () => closeCartridge()));
    dom.btnFsClose.addEventListener('click', closeFullscreen);
    dom.fullscreenOverlay.addEventListener('click', (e) => {
      if (e.target === dom.fullscreenOverlay || e.target.closest('.fs-hint')) closeFullscreen();
    });

    // Swipe-down on mobile Control Deck grip to step back smoothly
    let deckY = 0;
    dom.deckGrip.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) deckY = e.touches[0].clientY;
    }, { passive: true });
    dom.deckGrip.addEventListener('touchend', (e) => {
      if (!deckY || !e.changedTouches.length) return;
      const dy = e.changedTouches[0].clientY - deckY;
      deckY = 0;
      if (dy > 44) {
        if (state.sub === 'style') setSub('none');
        else if (state.sub === 'result') resumeScan();
        else if (state.mode !== 'home') setMode('home');
      } else if (dy < -44 && state.mode === 'home') {
        openCartridge('vault');
      }
    }, { passive: true });

    // Escape key & History back button
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!dom.fullscreenOverlay.hidden) { closeFullscreen(); return; }
      if (state.activeCartridge) { closeCartridge(); return; }
      if (!dom.downloadPopRack.hidden) { closeDownloadPop(); return; }
      if (state.sub === 'style') { setSub('none'); return; }
      if (state.sub === 'result') { resumeScan(); return; }
      if (state.mode !== 'home' && !isDesktop()) { setMode('home'); }
    });

    window.addEventListener('popstate', () => {
      if (!dom.fullscreenOverlay.hidden) { closeFullscreen(); return; }
      if (state.activeCartridge) { closeCartridge(); return; }
      if (state.sub === 'style') { setSub('none'); return; }
      if (state.sub === 'result') { resumeScan(); return; }
      const hv = (location.hash || '#home').replace('#', '');
      if (dom.stages[hv] && hv !== state.mode) {
        setMode(hv, { pushHash: false });
      }
    });

    // Zero camera leaks & Android permission-dialog / gallery-picker focus-race protection
    const resumeAfterFocus = () => {
      if (state.mode !== 'scan' || document.hidden) return;
      // Never collide with an already in-flight getUserMedia() / permission prompt!
      if (scanner.starting || scanner.active) return;

      if (scanner.pickingPhoto) {
        clearTimeout(scanner.focusTimer);
        scanner.focusTimer = setTimeout(() => {
          scanner.focusTimer = null;
          scanner.pickingPhoto = false;
          if (state.mode === 'scan' && state.sub === 'none' && !document.hidden && !scanner.busyPhoto && !scanner.lastParsed && !scanner.active && !scanner.starting) {
            startScannerCamera();
          }
        }, 650);
        return;
      }

      // Coalesce back-to-back visibilitychange + focus events on Android
      clearTimeout(scanner.focusTimer);
      scanner.focusTimer = setTimeout(() => {
        scanner.focusTimer = null;
        if (state.mode === 'scan' && state.sub === 'none' && !document.hidden && !scanner.busyPhoto && !scanner.lastParsed && !scanner.active && !scanner.starting) {
          startScannerCamera();
        }
      }, 140);
    };
    document.addEventListener('visibilitychange', () => {
      if (state.mode !== 'scan') return;
      if (document.hidden) {
        // Only stop an already-open stream; do NOT abort an in-flight Android OS permission dialog
        if (scanner.stream || scanner.active) {
          stopScannerCamera();
        }
      } else {
        resumeAfterFocus();
      }
    });
    window.addEventListener('focus', resumeAfterFocus);

    // Cross-tab storage sync
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_HISTORY) {
        loadStorage();
        syncCountsAndViews();
      } else if (e.key === STORAGE_THEME) {
        const saved = localStorage.getItem(STORAGE_THEME);
        applyThemeChoice(saved || 'system', false);
      }
    });
  }

  /* ========================================================================
     PWA: SERVICE WORKER (?v=30) & INSTALL PROMPT
     ======================================================================== */

  function initPWA() {
    const isSecure =
      location.protocol === 'https:' ||
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1';

    if ('serviceWorker' in navigator && isSecure) {
      let hadController = Boolean(navigator.serviceWorker.controller);
      let reloadedForSW = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !reloadedForSW) {
          reloadedForSW = true;
          window.location.reload();
        }
      });
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js?v=43', { updateViaCache: 'none' })
          .then((reg) => { reg.update().catch(() => {}); })
          .catch(() => {});
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      dom.settingsInstallBanner.hidden = false;
    });

    dom.btnPwaInstall.addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      const res = await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      if (res && res.outcome === 'accepted') dom.settingsInstallBanner.hidden = true;
    });

    window.addEventListener('appinstalled', () => {
      dom.settingsInstallBanner.hidden = true;
      showToast(t('toastInstalled'));
    });
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */

  function init() {
    installClosedByFallback();
    loadStorage();

    let savedLang = 'tr';
    try {
      const l = localStorage.getItem(STORAGE_LANG);
      if (l === 'en' || l === 'tr') savedLang = l;
    } catch (e) {}

    let savedTheme = 'system';
    try {
      const th = localStorage.getItem(STORAGE_THEME);
      if (th === 'light' || th === 'dark') savedTheme = th;
    } catch (e) {}

    bindEvents();
    syncDesktopStylePlacement();
    applyThemeChoice(savedTheme, false);
    applyLanguage(savedLang);
    syncWifiSecButton();
    syncStyleUI();
    syncCountsAndViews();

    // Handle deep links / PWA OS shortcuts (?view=scan | ?view=create&type=wifi)
    let initialMode = isDesktop() ? 'create' : 'home';
    try {
      const params = new URLSearchParams(location.search);
      const qView = params.get('view') || (params.get('action') === 'scan' ? 'scan' : null);
      const qType = params.get('type') || params.get('mode');
      if (qType) {
        if (dom.wells[qType]) setCreateMode(qType);
        else setCreateMode('quick');
        if (!qView) initialMode = 'create';
      }
      if (qView && dom.stages[qView]) initialMode = qView;
      else if (location.hash) {
        const hv = location.hash.replace('#', '');
        if (dom.stages[hv]) initialMode = hv;
      }
    } catch (e) {}

    setMode(initialMode, { pushHash: false });
    syncViewportAndKeyboard();
    initPWA();
  }

  init();
})();
