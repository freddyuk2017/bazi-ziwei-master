/* SongArtworkResolver · Shared centralized resolver, LRU loader & museum framing engine for Song-Ink-80.
   Used by both SongTarot3D (WebGL / CSS3D) and 1080x1920 PNG card renderer across VIP and Public editions.
   Zero external dependencies, 100% offline/relative-path/subfolder/file:// compatible. */
(function (global) {
  'use strict';

  const ARTWORK_VERSION = 'evo-v2';
  const FALLBACK_VERSION = 'evo';
  const STEM_KEYS = Object.freeze(['jia', 'yi', 'bing', 'ding', 'wu', 'ji', 'geng', 'xin', 'ren', 'gui']);
  const GENDER_KEYS = Object.freeze(['m', 'f']);
  const REALM_KEYS = Object.freeze(['R', 'SR', 'SSR', 'SP']);
  const REALM_NAMES = Object.freeze(['凡塵初悟', '定心立界', '化煞為權', '圓融宗師']);
  const GUARDIAN_BEASTS = Object.freeze({
    jia: '玉麒麟', yi: '白鹿', bing: '朱雀', ding: '九尾狐', wu: '金獅',
    ji: '青牛', geng: '白虎', xin: '丹頂鶴', ren: '玄鯨', gui: '青龍'
  });

  // Auto-detect assets/3d/ directory relative to this script (works for root, subfolder, HTTP, HTTPS, and file://)
  const SCRIPT_DIR = (() => {
    try {
      if (typeof document !== 'undefined') {
        if (document.currentScript && document.currentScript.src) {
          return new URL('./', document.currentScript.src).href;
        }
        return new URL('assets/3d/', document.baseURI).href;
      }
    } catch (_) {}
    return 'assets/3d/';
  })();

  // Calibrated per-artwork framing metadata for all 80 Song-Ink-80 vertical paintings (~941x1672..981x1602).
  // fitMode:
  //   'contain-feather' -> preserves 100% of full vertical story (top Phoenix/Dragon/Moon & grounded feet/steps)
  //                        with seamless watercolor edge extension in narrow side margins.
  //   'balanced'        -> gentle 1.05-1.06x zoom highlighting central character while retaining sky & ground.
  const ART_FRAMING_80 = Object.freeze({
    // 01 甲木 · 玉麒麟
    jia_m_lv1: { fitMode: 'balanced',        focalX: 0.50, focalY: 0.56, zoom: 1.05 },
    jia_m_lv2: { fitMode: 'balanced',        focalX: 0.48, focalY: 0.54, zoom: 1.05 },
    jia_m_lv3: { fitMode: 'balanced',        focalX: 0.52, focalY: 0.54, zoom: 1.05 },
    jia_m_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    jia_f_lv1: { fitMode: 'balanced',        focalX: 0.48, focalY: 0.56, zoom: 1.05 },
    jia_f_lv2: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    jia_f_lv3: { fitMode: 'balanced',        focalX: 0.52, focalY: 0.52, zoom: 1.05 },
    jia_f_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    // 02 乙木 · 白鹿
    yi_m_lv1:  { fitMode: 'balanced',        focalX: 0.50, focalY: 0.52, zoom: 1.05 },
    yi_m_lv2:  { fitMode: 'balanced',        focalX: 0.48, focalY: 0.54, zoom: 1.05 },
    yi_m_lv3:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    yi_m_lv4:  { fitMode: 'contain-feather', focalX: 0.52, focalY: 0.50, zoom: 1.03 },
    yi_f_lv1:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    yi_f_lv2:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    yi_f_lv3:  { fitMode: 'balanced',        focalX: 0.48, focalY: 0.52, zoom: 1.05 },
    yi_f_lv4:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    // 03 丙火 · 朱雀
    bing_m_lv1:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    bing_m_lv2:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.52, zoom: 1.05 },
    bing_m_lv3:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.52, zoom: 1.05 },
    bing_m_lv4:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    bing_f_lv1:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.52, zoom: 1.05 },
    bing_f_lv2:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    bing_f_lv3:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    bing_f_lv4:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    // 04 丁火 · 九尾狐
    ding_m_lv1:{ fitMode: 'balanced',        focalX: 0.48, focalY: 0.56, zoom: 1.05 },
    ding_m_lv2:{ fitMode: 'contain-feather', focalX: 0.48, focalY: 0.52, zoom: 1.03 },
    ding_m_lv3:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    ding_m_lv4:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    ding_f_lv1:{ fitMode: 'balanced',        focalX: 0.48, focalY: 0.54, zoom: 1.05 },
    ding_f_lv2:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    ding_f_lv3:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    ding_f_lv4:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    // 05 戊土 · 金獅
    wu_m_lv1:  { fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    wu_m_lv2:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    wu_m_lv3:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    wu_m_lv4:  { fitMode: 'contain-feather', focalX: 0.52, focalY: 0.52, zoom: 1.03 },
    wu_f_lv1:  { fitMode: 'balanced',        focalX: 0.48, focalY: 0.56, zoom: 1.05 },
    wu_f_lv2:  { fitMode: 'balanced',        focalX: 0.50, focalY: 0.52, zoom: 1.05 },
    wu_f_lv3:  { fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    wu_f_lv4:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    // 06 己土 · 青牛
    ji_m_lv1:  { fitMode: 'balanced',        focalX: 0.48, focalY: 0.52, zoom: 1.05 },
    ji_m_lv2:  { fitMode: 'balanced',        focalX: 0.48, focalY: 0.54, zoom: 1.05 },
    ji_m_lv3:  { fitMode: 'balanced',        focalX: 0.50, focalY: 0.52, zoom: 1.05 },
    ji_m_lv4:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    ji_f_lv1:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    ji_f_lv2:  { fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    ji_f_lv3:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    ji_f_lv4:  { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    // 07 庚金 · 白虎
    geng_m_lv1:{ fitMode: 'contain-feather', focalX: 0.52, focalY: 0.54, zoom: 1.03 },
    geng_m_lv2:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    geng_m_lv3:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.50, zoom: 1.05 },
    geng_m_lv4:{ fitMode: 'contain-feather', focalX: 0.52, focalY: 0.52, zoom: 1.03 },
    geng_f_lv1:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    geng_f_lv2:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    geng_f_lv3:{ fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    geng_f_lv4:{ fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    // 08 辛金 · 丹頂鶴
    xin_m_lv1: { fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    xin_m_lv2: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    xin_m_lv3: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    xin_m_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    xin_f_lv1: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    xin_f_lv2: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    xin_f_lv3: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    xin_f_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    // 09 壬水 · 玄鯨
    ren_m_lv1: { fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    ren_m_lv2: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    ren_m_lv3: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    ren_m_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    ren_f_lv1: { fitMode: 'balanced',        focalX: 0.50, focalY: 0.54, zoom: 1.05 },
    ren_f_lv2: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    ren_f_lv3: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    ren_f_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    // 10 癸水 · 青龍
    gui_m_lv1: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    gui_m_lv2: { fitMode: 'balanced',        focalX: 0.48, focalY: 0.54, zoom: 1.05 },
    gui_m_lv3: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    gui_m_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    gui_f_lv1: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.54, zoom: 1.03 },
    gui_f_lv2: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 },
    gui_f_lv3: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.50, zoom: 1.03 },
    gui_f_lv4: { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 }
  });

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function resolveSongArtwork({ stemKey, genderKey, realmIdx, baseDir } = {}) {
    if (typeof stemKey !== 'string' || !STEM_KEYS.includes(stemKey)) {
      throw new Error('SongArtworkResolver: Invalid stemKey: ' + String(stemKey));
    }
    if (typeof genderKey !== 'string' || !GENDER_KEYS.includes(genderKey)) {
      throw new Error('SongArtworkResolver: Invalid genderKey: ' + String(genderKey));
    }
    if (!Number.isInteger(realmIdx) || realmIdx < 0 || realmIdx > 3) {
      throw new Error('SongArtworkResolver: Invalid realmIdx: ' + String(realmIdx));
    }
    const level = realmIdx + 1;
    const id = `${stemKey}_${genderKey}_lv${level}`;
    const filename = `${id}.webp`;
    const rootHref = baseDir || SCRIPT_DIR;
    const joinUrl = (sub) => {
      try { return new URL(`${sub}/${filename}`, rootHref).href; }
      catch (_) { return `${rootHref.replace(/\/?$/, '/')}${sub}/${filename}`; }
    };
    return {
      version: ARTWORK_VERSION,
      fallbackVersion: FALLBACK_VERSION,
      id,
      stemKey,
      genderKey,
      realmIdx,
      level,
      rarity: REALM_KEYS[realmIdx],
      realmName: REALM_NAMES[realmIdx],
      guardianBeast: GUARDIAN_BEASTS[stemKey],
      filename,
      primaryUrl: joinUrl(ARTWORK_VERSION),
      fallbackUrl: joinUrl(FALLBACK_VERSION),
      framing: ART_FRAMING_80[id] || { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 }
    };
  }

  function getFraming(artId) {
    return ART_FRAMING_80[artId] || { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 };
  }

  // LRU image cache (max 16 entries) + concurrent in-flight Promise deduplication + eviction on failure
  const MAX_CACHE = 16;
  const imgCache = new Map();

  function touchLru(key, val) {
    if (imgCache.has(key)) imgCache.delete(key);
    imgCache.set(key, val);
    while (imgCache.size > MAX_CACHE) {
      imgCache.delete(imgCache.keys().next().value);
    }
  }

  function loadImageUrl(url, { crossOrigin = false } = {}) {
    if (!url || typeof url !== 'string') return Promise.reject(new Error('Invalid artwork URL'));
    const cacheKey = (crossOrigin ? 'cors:' : 'std:') + url;
    if (imgCache.has(cacheKey)) {
      const existing = imgCache.get(cacheKey);
      touchLru(cacheKey, existing);
      return existing;
    }
    const promise = new Promise((resolve, reject) => {
      const im = new Image();
      if (crossOrigin && !/^file:/i.test(url)) im.crossOrigin = 'anonymous';
      let settled = false;
      const fail = (err) => {
        if (settled) return;
        settled = true;
        imgCache.delete(cacheKey);
        reject(err instanceof Error ? err : new Error('Artwork load failed: ' + url));
      };
      const done = () => {
        if (settled) return;
        if (!im.naturalWidth || !im.naturalHeight) { fail(new Error('Empty decoded image: ' + url)); return; }
        settled = true;
        resolve(im);
      };
      im.onload = () => {
        if (typeof im.decode === 'function') im.decode().then(done, done);
        else done();
      };
      im.onerror = () => fail(new Error('HTTP/File error loading: ' + url));
      im.src = url;
    });
    touchLru(cacheKey, promise);
    return promise;
  }

  // 4-tier strict fallback chain (NEVER substitutes another person's stem, gender, or realm!)
  // 1) evo-v2 exact stem+gender+realm
  // 2) evo (v1) exact same stem+gender+realm
  // 3) optional same-chart neutral ink background (marked isExactArtwork: false so download can guard!)
  // 4) null (caller renders clean neutral silk error state without crashing)
  async function loadSongArtwork({ stemKey, genderKey, realmIdx, neutralFallbackUrl = '', crossOrigin = false, baseDir } = {}) {
    const meta = resolveSongArtwork({ stemKey, genderKey, realmIdx, baseDir });
    try {
      const img = await loadImageUrl(meta.primaryUrl, { crossOrigin });
      return { img, meta, sourceTier: 'evo-v2', url: meta.primaryUrl, isExactArtwork: true };
    } catch (_) {}
    try {
      const img = await loadImageUrl(meta.fallbackUrl, { crossOrigin });
      return { img, meta, sourceTier: 'evo-v1', url: meta.fallbackUrl, isExactArtwork: true };
    } catch (_) {}
    if (neutralFallbackUrl) {
      try {
        const img = await loadImageUrl(neutralFallbackUrl, { crossOrigin });
        return { img, meta, sourceTier: 'neutral-fallback', url: neutralFallbackUrl, isExactArtwork: false };
      } catch (_) {}
    }
    return { img: null, meta, sourceTier: 'missing', url: '', isExactArtwork: false };
  }

  // Idle preloader for adjacent realms (never fires on initial page boot; only called after current card renders)
  function preloadAdjacentRealms({ stemKey, genderKey, realmIdx, baseDir } = {}) {
    if (!STEM_KEYS.includes(stemKey) || !GENDER_KEYS.includes(genderKey)) return;
    const targets = [realmIdx - 1, realmIdx + 1].filter(r => r >= 0 && r <= 3);
    const run = () => {
      targets.forEach(r => {
        try {
          const m = resolveSongArtwork({ stemKey, genderKey, realmIdx: r, baseDir });
          loadImageUrl(m.primaryUrl).catch(() => {});
        } catch (_) {}
      });
    };
    if (typeof global.requestIdleCallback === 'function') global.requestIdleCallback(run, { timeout: 2200 });
    else setTimeout(run, 650);
  }

  // Museum-grade shared canvas drawer for BOTH 3D picturePlane and 1080x1920 PNG export!
  // Preserves native aspect ratio (zero stretching), protects full vertical subject & grounded feet,
  // and blends narrow side bands seamlessly via painterly watercolor edge reflection (zero black bars).
  function drawArtworkInBox(ctx, img, box, framing, opts = {}) {
    const { x = 0, y = 0, w, h } = box;
    const aw = img?.naturalWidth || img?.width || 0;
    const ah = img?.naturalHeight || img?.height || 0;
    if (!aw || !ah) return false;

    const f = framing || { fitMode: 'contain-feather', focalX: 0.50, focalY: 0.52, zoom: 1.03 };
    const focalX = clamp(Number.isFinite(f.focalX) ? f.focalX : 0.50, 0, 1);
    const focalY = clamp(Number.isFinite(f.focalY) ? f.focalY : 0.52, 0, 1);
    const zoom = clamp(Number.isFinite(f.zoom) ? f.zoom : 1.03, 1.0, 1.35);
    const paperColor = opts.paperColor || '#ebe2cc';
    const isWideLegacy = aw > ah * 1.25;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = paperColor;
    ctx.fillRect(x, y, w, h);

    // Handle legacy wide 16:9 neutral fallback paintings cleanly if evo-v2 & evo-v1 both missing
    if (isWideLegacy) {
      const cropW = aw * 0.64;
      const sc = Math.max(w / cropW, h / ah);
      const dw = aw * sc, dh = ah * sc;
      const dx = x - Math.max(0, (cropW * sc - w) * 0.36);
      const dy = y + (h - dh) * 0.42;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      return true;
    }

    const boxAspect = w / h;
    const imgAspect = aw / ah;

    // Cover mode (only when explicitly requested or when image is already as wide as the box)
    if (f.fitMode === 'cover' || imgAspect >= boxAspect * 0.97) {
      const sc = Math.max(w / aw, h / ah) * zoom;
      const dw = aw * sc, dh = ah * sc;
      const dx = x + (w - dw) * focalX;
      const dy = y + (h - dh) * focalY;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      return true;
    }

    // Portrait artwork inside slightly wider arch window:
    // Keep full vertical height (zoom=1.03 for 'contain-feather', 1.05 for 'balanced') so top sky
    // Phoenix/Dragon/Moon AND grounded feet/steps are 100% preserved with zero stretching!
    const sc = (h / ah) * zoom;
    const dw = aw * sc;
    const dh = ah * sc;
    const dx = x + (w - dw) * focalX;
    const dy = y + (h - dh) * focalY;

    // Step 1: Soft Xuan-paper watercolor wash extension in narrow left/right margins (zero mirrored pillars, zero black bars)
    const leftGap = Math.max(0, dx - x);
    const rightGap = Math.max(0, (x + w) - (dx + dw));
    if (leftGap > 0.5 || rightGap > 0.5) {
      const edgePx = Math.max(6, Math.round(aw * 0.012));
      const overlap = 14;
      ctx.save();
      try { ctx.filter = 'blur(10px)'; } catch (_) {}
      if (leftGap > 0.5) {
        const extW = leftGap + overlap + 14;
        ctx.drawImage(img, 0, 0, edgePx, ah, x - 14, dy, extW, dh);
      }
      if (rightGap > 0.5) {
        const extW = rightGap + overlap + 14;
        ctx.drawImage(img, aw - edgePx, 0, edgePx, ah, dx + dw - overlap, dy, extW, dh);
      }
      ctx.restore();

      // Gentle paper-tone dissolve over the extended edge only (keeps focus purely on the untouched artwork)
      if (leftGap > 0.5) {
        const lg = ctx.createLinearGradient(x, 0, dx + 8, 0);
        lg.addColorStop(0, paperColor + '52');
        lg.addColorStop(1, paperColor + '00');
        ctx.fillStyle = lg;
        ctx.fillRect(x, y, leftGap + 10, h);
      }
      if (rightGap > 0.5) {
        const rg = ctx.createLinearGradient(x + w, 0, dx + dw - 8, 0);
        rg.addColorStop(0, paperColor + '52');
        rg.addColorStop(1, paperColor + '00');
        ctx.fillStyle = rg;
        ctx.fillRect(dx + dw - 10, y, rightGap + 12, h);
      }
    }

    // Step 2: Draw the 100% sharp, untouched, unstretched master artwork
    ctx.drawImage(img, dx, dy, dw, dh);

    // Step 3: Micro-feather (12px) ONLY along the vertical seam where artwork meets watercolor extension
    if (leftGap > 0.5) {
      const seamL = ctx.createLinearGradient(dx - 8, 0, dx + 10, 0);
      seamL.addColorStop(0, 'rgba(240,232,212,0)');
      seamL.addColorStop(0.45, 'rgba(240,232,212,0.14)');
      seamL.addColorStop(1, 'rgba(240,232,212,0)');
      ctx.fillStyle = seamL;
      ctx.fillRect(dx - 8, y, 18, h);
    }
    if (rightGap > 0.5) {
      const seamR = ctx.createLinearGradient(dx + dw - 10, 0, dx + dw + 8, 0);
      seamR.addColorStop(0, 'rgba(240,232,212,0)');
      seamR.addColorStop(0.55, 'rgba(240,232,212,0.14)');
      seamR.addColorStop(1, 'rgba(240,232,212,0)');
      ctx.fillStyle = seamR;
      ctx.fillRect(dx + dw - 10, y, 18, h);
    }

    ctx.restore();
    return true;
  }

  function clearCache() { imgCache.clear(); }

  const api = {
    ARTWORK_VERSION,
    FALLBACK_VERSION,
    STEM_KEYS,
    GENDER_KEYS,
    REALM_KEYS,
    REALM_NAMES,
    GUARDIAN_BEASTS,
    ART_FRAMING_80,
    SCRIPT_DIR,
    resolveSongArtwork,
    getFraming,
    loadImageUrl,
    loadSongArtwork,
    preloadAdjacentRealms,
    drawArtworkInBox,
    clearCache,
    getCacheSize: () => imgCache.size
  };

  global.SongArtworkResolver = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
