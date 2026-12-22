/* ============================================================================
 * SongScrollsUI · 18-Scene Museum-Grade Song Reading Experience &
 * 1080x1920 Collectible Watercolor Bookmark Engine.
 *
 * Strictly public-safe; identical across Public (bazi-ziwei-master) & VIP.
 * Zero VIP 384 corpus, zero unlock backdoors, zero PII in bookmarks/storage.
 * ============================================================================ */
(function (global) {
  'use strict';

  const ORDER_FOCUS_LABELS = {
    all: '全方位均衡分析（六卷均衡）',
    love: '姻緣感情（重點深化）',
    career: '事業前程（重點深化）',
    wealth: '財運機遇（重點深化）',
    family: '家庭親緣（重點深化）',
    personality: '天生性格（重點深化）',
    annual: '流年運程（重點深化）',
    health: '健康作息與重整人生節奏'
  };

  const ORDER_FOCUS_SHORT = {
    all: '六卷均衡',
    love: '姻緣感情',
    career: '事業前程',
    wealth: '財運機遇',
    family: '家庭親緣',
    personality: '天生性格',
    annual: '流年運程',
    health: '健康作息'
  };

  const LOCKED_TOC_BY_SCROLL = {
    love: [
      '問一｜點解我成日遇到相似嘅感情問題？（含具體生活情境與微調動作）',
      '問二｜邊種人最容易令我心動？（含易忽略點與相反合理解釋）',
      '問三｜邊種人適合同我長久相處？（含對照清單與核實說話）',
      '問四｜我喺愛情入面最容易睇漏咩？（內在拉扯、觸發點與替代做法）',
      '問五｜點分值得繼續，定係一直消耗自己？（忽冷忽熱、冷處理、控制、第三者疑慮、安全紅線）',
      '問六｜具體認識場合與低門檻行動（已婚／專注自己／分合對應專屬場景）',
      '問七｜未來五年感情大勢（逐年大運大限重算、支持與相反訊號）',
      '問八｜未來十二節氣月詳表（準確 YYYY-MM-DD）× 報告日起九十日三段行動計劃'
    ],
    career: [
      '最能放大實力嘅工作環境、權責結構與賽道定位',
      '職場合作、合夥拆帳與跨部門防坑規則',
      '轉職、升遷或創業三道決策門檻與現金流底線',
      '向上管理與團隊帶人磨擦對策 × 九十日職場落地節奏'
    ],
    wealth: [
      '進財節奏定位（穩定複利 vs 週期項目）與放大路徑',
      '三個最易留唔住錢嘅真實消費與人情漏洞',
      '三帳戶自動守財結構與借貸／擔保風險紅線',
      '九十日財務現金流整理計劃（非具體金融產品買賣指令）'
    ],
    family: [
      '家庭責任承擔模式與避免單向透支嘅分工方法',
      '父母與長輩相處：保留孝心同時守住決策界線',
      '原生家庭與伴侶／小家庭之間嘅溝通防火牆',
      '親子／照顧節奏與九十日居家減壓行動'
    ],
    personality: [
      '外人眼中嘅你（遷移宮）vs 受壓底層自我（命宮 × 福德宮）',
      '壓力臨界點嘅三個身體與情緒觸發開關',
      '反覆自我內耗思維盲點與「反脆弱」練習做法',
      '結合五行作息嘅九十日個人能量調頻表'
    ],
    annual: [
      '指定流年六大範疇紅綠燈排序（先做什麼、暫緩什麼）',
      '全年十二節氣月逐月宜忌詳表（與感情專項同源無矛盾）',
      '大運×大限×流年交界提醒與九十日落地部署'
    ]
  };

  const BOOKMARK_STORAGE_KEY = 'songyun_scroll_bookmarks_v1';
  const BOOKMARK_STORAGE_MAX = 24;

  // Strictly isolated UI state:
  // 1) initialFocusSnapshot: snapshot taken ONLY at runAnalysis start
  // 2) confirmedOrderFocus: ONLY changes on initForAnalysis or explicit Order Modal change
  // 3) activeScrollKey: currently open scroll when reading ('' = neutral switcher)
  // 4) activeCrossroadsKey lives separately in host page (NEVER touched by selectScroll!)
  const uiState = {
    readingMode: 'life',
    initialFocusSnapshot: 'all',
    confirmedOrderFocus: 'all',
    activeScrollKey: '',
    switcherOpen: false,
    loveDrawerOpen: false,
    includeLoveInOrderDm: false,
    currentProfile: null,
    lastBundleByKey: {},
    renderSeq: 0,
    shouldAnimateUnfurl: true
  };

  // Bookmark transient state (invalidated cleanly on person/scroll/status/year change!)
  const bmState = {
    reqId: 0,
    open: false,
    currentRecord: null,
    blob: null,
    objectUrl: '',
    triggerEl: null,
    prevScrollY: 0,
    memoryFallback: [],
    storageWarning: ''
  };

  let _globalListenersBound = false;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getOrderFocusLabel(key) {
    return ORDER_FOCUS_LABELS[key] || ORDER_FOCUS_LABELS.all;
  }

  function getOrderFocusShort(key) {
    return ORDER_FOCUS_SHORT[key] || ORDER_FOCUS_SHORT.all;
  }

  function getAsOfYmd(p) {
    const inp = typeof document !== 'undefined' ? document.getElementById('inAsOf') : null;
    const raw = (inp && inp.value && /^\d{4}-\d{2}-\d{2}$/.test(inp.value.trim()))
      ? inp.value.trim()
      : (p && p.asOf && /^\d{4}-\d{2}-\d{2}$/.test(String(p.asOf).trim()) ? String(p.asOf).trim() : '');
    if (global.SongLoveEngine && typeof global.SongLoveEngine.parseAsOfDate === 'function') {
      return global.SongLoveEngine.parseAsOfDate(raw || undefined, (p && p.tz) || 'Asia/Hong_Kong').ymd;
    }
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function resolveActiveProfile() {
    return (global.currentResult && global.currentResult.p)
      || (global.lastEasyReportData && global.lastEasyReportData.p)
      || uiState.currentProfile
      || null;
  }

  function invalidateBookmarkPreview() {
    bmState.reqId++;
    if (bmState.objectUrl) {
      try { URL.revokeObjectURL(bmState.objectUrl); } catch (_) {}
      bmState.objectUrl = '';
    }
    bmState.blob = null;
    bmState.currentRecord = null;
    if (bmState.open) closeBookmarkModal({ restoreFocus: false });
  }

  function initForAnalysis(p) {
    invalidateBookmarkPreview();
    uiState.currentProfile = p || null;
    const rawFocus = (p && p.intake && p.intake.qFocus) ? String(p.intake.qFocus).trim() : 'all';
    const validFocus = ORDER_FOCUS_LABELS[rawFocus] ? rawFocus : 'all';
    uiState.initialFocusSnapshot = validFocus;
    uiState.confirmedOrderFocus = validFocus;
    const mappedScroll = global.SongLoveEngine ? global.SongLoveEngine.mapFocusToScrollKey(validFocus) : '';
    // Directly open user's chosen scroll; if skipped/'all'/unknown, stay neutral with 6-scroll visual index!
    uiState.activeScrollKey = mappedScroll || '';
    uiState.switcherOpen = !uiState.activeScrollKey;
    uiState.loveDrawerOpen = false;
    uiState.shouldAnimateUnfurl = true;
    // Strict privacy opt-in: NEVER default-check or carry over consent across analyses!
    uiState.includeLoveInOrderDm = false;
  }

  function getReadingMode() { return uiState.readingMode; }
  function getInitialFocusSnapshot() { return uiState.initialFocusSnapshot; }
  function getConfirmedOrderFocus() { return uiState.confirmedOrderFocus; }
  function getActiveScrollKey() { return uiState.activeScrollKey; }

  // ONLY called from explicit Order Modal confirmation (NEVER from browsing scrolls!)
  function setConfirmedOrderFocus(focusKey, opts) {
    const clean = ORDER_FOCUS_LABELS[focusKey] ? focusKey : 'all';
    uiState.confirmedOrderFocus = clean;
    const sel = document.getElementById('qFocus');
    if (sel && sel.options && Array.from(sel.options).some(o => o.value === clean)) sel.value = clean;
    const activeP = resolveActiveProfile();
    if (activeP) {
      activeP.intake = activeP.intake || {};
      activeP.intake.qFocus = clean;
    }
    syncOrderFocusBadges();
    if (opts && opts.refreshVipBook && typeof global.refreshVipDynamicBookDom === 'function') {
      global.refreshVipDynamicBookDom();
    }
    return clean;
  }

  function syncOrderFocusBadges() {
    const shortLbl = getOrderFocusShort(uiState.confirmedOrderFocus);
    document.querySelectorAll('.sr18-order-focus-val').forEach(el => {
      el.textContent = shortLbl;
    });
  }

  function findVisibleScrollRoot(triggerEl) {
    if (triggerEl && typeof triggerEl.closest === 'function') {
      const owned = triggerEl.closest('.sr18-wrap');
      if (owned && owned.offsetParent !== null) return owned;
    }
    const all = Array.from(document.querySelectorAll('.sr18-wrap'));
    const visible = all.find(el => el.offsetParent !== null && !el.closest('.is-mode-hidden'));
    return visible || all[0] || null;
  }

  function setReadingMode(mode, source) {
    const next = mode === 'pro' ? 'pro' : 'life';
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    uiState.readingMode = next;
    document.querySelectorAll('[data-reading-mode-btn]').forEach(btn => {
      const m = btn.getAttribute('data-reading-mode-btn');
      btn.classList.toggle('active', m === next);
      btn.setAttribute('aria-pressed', m === next ? 'true' : 'false');
    });
    document.querySelectorAll('[data-reading-pane="life"]').forEach(el => {
      el.classList.toggle('is-mode-hidden', next !== 'life');
    });
    document.querySelectorAll('[data-reading-pane="pro"]').forEach(el => {
      el.classList.toggle('is-mode-hidden', next !== 'pro');
    });
    if (typeof window !== 'undefined' && source !== 'init') {
      requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - scrollY) > 120) {
          window.scrollTo({ top: scrollY, behavior: 'auto' });
        }
      });
    }
  }

  function toggleScrollSwitcher(forceOpen, triggerEl) {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !uiState.switcherOpen;
    uiState.switcherOpen = next;
    document.querySelectorAll('.sr18-switcher').forEach(el => {
      el.classList.toggle('is-collapsed', !next);
    });
    document.querySelectorAll('[data-sr18-switch-btn="1"]').forEach(btn => {
      btn.setAttribute('aria-expanded', next ? 'true' : 'false');
    });
    if (next) {
      const vis = findVisibleScrollRoot(triggerEl);
      const firstItem = vis?.querySelector('.sr18-sw-item.active, .sr18-sw-item');
      if (firstItem && typeof firstItem.focus === 'function') firstItem.focus({ preventScroll: true });
    }
  }

  function toggleLoveStatusDrawer(forceOpen, triggerEl) {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !uiState.loveDrawerOpen;
    uiState.loveDrawerOpen = next;
    document.querySelectorAll('.sr18-love-drawer').forEach(el => {
      el.classList.toggle('is-collapsed', !next);
    });
    document.querySelectorAll('[data-love-drawer-toggle="1"]').forEach(btn => {
      btn.setAttribute('aria-expanded', next ? 'true' : 'false');
      const label = btn.getAttribute('data-base-label') || '按現況微調';
      btn.textContent = next ? '收起現況 ▴' : `${label} ▾`;
    });
  }

  // Browsing another scroll ONLY changes activeScrollKey — NEVER alters confirmedOrderFocus or activeCrossroadsKey!
  function selectScroll(scrollKey, triggerEl) {
    invalidateBookmarkPreview();
    const clean = ['love', 'career', 'wealth', 'family', 'personality', 'annual'].includes(scrollKey) ? scrollKey : '';
    const changed = uiState.activeScrollKey !== clean;
    uiState.activeScrollKey = clean;
    uiState.switcherOpen = !clean;
    if (changed) {
      uiState.loveDrawerOpen = false;
      uiState.shouldAnimateUnfurl = true;
    }
    uiState.renderSeq++;
    if (typeof global.refreshSixScrollsHostsOnly === 'function') {
      global.refreshSixScrollsHostsOnly();
    }
    const vis = findVisibleScrollRoot(triggerEl);
    if (vis && clean && typeof vis.scrollIntoView === 'function') {
      const rect = vis.getBoundingClientRect();
      if (rect.top < -24 || rect.top > window.innerHeight * 0.45) {
        vis.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  // Smooth jump from Opening "下一步 ↓" to Scene 1 inside the VISIBLE scroll container only!
  function scrollToSceneOne(triggerEl) {
    const vis = findVisibleScrollRoot(triggerEl);
    const target = vis?.querySelector('.sr18-article.is-scene1');
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleBasisToggle(detailsEl) {
    if (!detailsEl) return;
    const isOpen = !!detailsEl.open;
    const sum = detailsEl.querySelector('summary');
    const stSpan = detailsEl.querySelector('.sr18-basis-state');
    if (sum) sum.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (stSpan) stSpan.textContent = isOpen ? '收起 ▴' : '展開 ▾';
  }

  // Inline 7-Status & 2-Follow-up Handlers (NEVER alter birth chart, quiz score, 3D mounts, or confirmedOrderFocus!)
  function updateInlineLoveIntake(nextStatus, nextSub1, nextSub2, triggerEl) {
    const p = resolveActiveProfile();
    if (!p) return;
    invalidateBookmarkPreview();
    p.intake = p.intake || {};
    const prevStatus = p.intake.loveStatus || '';
    const isStatusChanged = nextStatus !== undefined && nextStatus !== prevStatus;
    if (nextStatus !== undefined) {
      p.intake.loveStatus = nextStatus;
      const meta = global.SongLoveEngine?.LOVE_STATUS_META?.[nextStatus];
      p.intake.qLove = meta ? meta.legacyKey : '';
      if (isStatusChanged) {
        p.intake.loveSub1 = '';
        p.intake.loveSub2 = '';
      }
    }
    if (nextSub1 !== undefined) p.intake.loveSub1 = nextSub1;
    if (nextSub2 !== undefined) p.intake.loveSub2 = nextSub2;

    const norm = global.SongLoveEngine.normalizeLoveStatus(p.intake);
    p.intake.loveStatus = norm.key === 'unspecified' ? '' : norm.key;
    p.intake.loveSub1 = norm.sub1;
    p.intake.loveSub2 = norm.sub2;
    p.intake.qLove = norm.legacyKey;
    // Privacy rule: whenever love status/follow-up changes, require fresh explicit opt-in (NEVER auto-check!)
    uiState.includeLoveInOrderDm = false;
    // Keep drawer open while user is actively choosing status/follow-up, without animation replay!
    uiState.loveDrawerOpen = true;
    uiState.shouldAnimateUnfurl = false;

    if (global.lastEasyReportData && global.lastEasyReportData.p && global.lastEasyReportData.p !== p) {
      global.lastEasyReportData.p.intake = Object.assign({}, global.lastEasyReportData.p.intake || {}, {
        loveStatus: p.intake.loveStatus,
        loveSub1: p.intake.loveSub1,
        loveSub2: p.intake.loveSub2,
        qLove: p.intake.qLove
      });
    }

    const qLoveEl = document.getElementById('qLove');
    if (qLoveEl) qLoveEl.value = norm.legacyKey || '';
    const inLoveStatus = document.getElementById('inLoveStatus');
    if (inLoveStatus) inLoveStatus.value = p.intake.loveStatus || '';
    if (global.ritualState) global.ritualState.qLove = norm.legacyKey || '';

    const anchorY = typeof window !== 'undefined' ? window.scrollY : 0;
    if (typeof global.refreshLoveDependentViewsOnly === 'function') {
      global.refreshLoveDependentViewsOnly();
    }
    // Stay calmly near the love answer instead of jumping away
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - anchorY) > 160) {
          window.scrollTo({ top: anchorY, behavior: 'auto' });
        }
      });
    }
  }

  // Safe image onerror fallback (fires at most ONCE per img, zero infinite loop!)
  function handleImgError(imgEl, fallbackSrc) {
    if (!imgEl || imgEl.dataset.sr18ErrHandled === '1') {
      if (imgEl) imgEl.style.display = 'none';
      return;
    }
    imgEl.dataset.sr18ErrHandled = '1';
    imgEl.removeAttribute('srcset');
    if (fallbackSrc && imgEl.getAttribute('src') !== fallbackSrc) {
      imgEl.src = fallbackSrc;
    } else {
      imgEl.style.display = 'none';
    }
  }

  function buildInlineLoveStatusBarHtml(loveModel) {
    const SLE = global.SongLoveEngine;
    if (!SLE) return '';
    const st = loveModel.status;
    const activeMeta = SLE.LOVE_STATUS_META[st.key];

    const pills = SLE.STATUS_ORDER.map(k => {
      const m = SLE.LOVE_STATUS_META[k];
      const on = st.key === k;
      return `<button type="button" class="ss-st-pill${on ? ' active' : ''}" data-love-st="${k}" onclick="SongScrollsUI.updateInlineLoveIntake('${k}', undefined, undefined, this)">${esc(m.short)}</button>`;
    }).join('');

    let followHtml = '';
    if (activeMeta && activeMeta.q1 && st.isUserStated) {
      const q1Btns = activeMeta.q1.opts.map(o => {
        const active = (st.sub1 === o.val) || (!st.sub1 && !o.val);
        return `<button type="button" class="ss-sub-pill${active ? ' active' : ''}" data-love-sub1="${esc(o.val)}" onclick="SongScrollsUI.updateInlineLoveIntake(undefined, '${esc(o.val)}', undefined, this)">${esc(o.txt)}</button>`;
      }).join('');
      const q2Btns = activeMeta.q2 ? activeMeta.q2.opts.map(o => {
        const active = (st.sub2 === o.val) || (!st.sub2 && !o.val);
        return `<button type="button" class="ss-sub-pill${active ? ' active' : ''}" data-love-sub2="${esc(o.val)}" onclick="SongScrollsUI.updateInlineLoveIntake(undefined, undefined, '${esc(o.val)}', this)">${esc(o.txt)}</button>`;
      }).join('') : '';

      followHtml = `
        <div class="ss-follow-box" data-love-followup="1">
          <div class="ss-follow-row">
            <div class="ss-follow-q">追問 ①（可選）：${esc(activeMeta.q1.label)}</div>
            <div class="ss-sub-pills">${q1Btns}</div>
          </div>
          ${activeMeta.q2 ? `<div class="ss-follow-row">
            <div class="ss-follow-q">追問 ②（可選）：${esc(activeMeta.q2.label)}</div>
            <div class="ss-sub-pills">${q2Btns}</div>
          </div>` : ''}
        </div>
      `;
    }

    return `
      <div class="sr18-love-drawer no-print${uiState.loveDrawerOpen ? '' : ' is-collapsed'}" data-love-status-drawer="1">
        <div class="sr18-ld-head">
          <div>
            <div class="sr18-ld-title">按你目前感情現況微調情境（可跳過・不影響命盤及修行牌）</div>
            <div class="sr18-ld-sub">${st.isUserStated ? `目前已選：<b>${esc(st.label)}</b>` : '未指定現況：保持中性解讀，不預設單身或已婚。'}</div>
          </div>
          ${st.isUserStated ? `<button type="button" class="sr18-ld-clear" data-love-clear="1" onclick="SongScrollsUI.updateInlineLoveIntake('', undefined, undefined, this)">清除重設</button>` : ''}
        </div>
        <div class="sr18-st-pills">
          ${pills}
          <button type="button" class="ss-st-pill is-skip${!st.isUserStated ? ' active' : ''}" data-love-st="skip" onclick="SongScrollsUI.updateInlineLoveIntake('', undefined, undefined, this)">未確定／跳過</button>
        </div>
        ${followHtml}
      </div>
    `;
  }

  function buildResponsiveImgAttrs(artObj, fallbackSrc, isHero) {
    if (!artObj) return `src="${esc(fallbackSrc || '')}" loading="${isHero ? 'eager' : 'lazy'}" decoding="async"`;
    const src480 = artObj.src480 || artObj.src;
    const src800 = artObj.src800 || artObj.src;
    const srcFull = artObj.src;
    const w = artObj.width || (isHero ? 1536 : 1944);
    const h = artObj.height || (isHero ? 1024 : 809);
    const sizes = isHero
      ? '(max-width: 900px) 100vw, 58vw'
      : '(max-width: 900px) 100vw, 50vw';
    const safeFb = String(fallbackSrc || '').replace(/'/g, '');
    return `src="${esc(src800)}" srcset="${esc(src480)} 480w, ${esc(src800)} 800w, ${esc(srcFull)} ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(artObj.alt || artObj.title || '')}" loading="${isHero ? 'eager' : 'lazy'}" decoding="async" onerror="SongScrollsUI.handleImgError(this, '${esc(safeFb)}')"`;
  }

  function buildStructuredBasisHtml(basis) {
    if (!basis) return '';
    if (Array.isArray(basis)) {
      return `<ul>${basis.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
    }
    const parts = [
      { lbl: '盤面資料', items: basis.natal },
      { lbl: '傳統解讀', items: basis.tradition },
      { lbl: '你的自述與基準', items: basis.selfReport },
      { lbl: '實際建議與界線', items: basis.practical }
    ].filter(s => Array.isArray(s.items) && s.items.length);

    return `<div class="sr18-basis-grid">${parts.map(sec => `
      <div class="sr18-basis-sec">
        <div class="sr18-basis-sec-lbl">${esc(sec.lbl)}</div>
        <ul>${sec.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
      </div>
    `).join('')}</div>`;
  }

  function buildTimingCardHtml(a) {
    const tc = a && a.timingCard;
    if (tc && Array.isArray(tc.items) && tc.items.length) {
      const rows = tc.items.map(it => {
        const tone = ['push', 'caution', 'mixed', 'steady'].includes(it.tone) ? it.tone : 'steady';
        return `<div class="sr18-t-row is-${tone}">
          <span class="sr18-t-badge">${esc(it.badge || '提示')}</span>
          <div class="sr18-t-main">
            <div class="sr18-t-when">
              <strong class="sr18-t-date">${esc(it.dateRange || '')}</strong>
              ${it.solarTerm ? `<span class="sr18-t-term">${esc(it.solarTerm)}</span>` : ''}
            </div>
            ${it.tip ? `<div class="sr18-t-tip">${esc(it.tip)}</div>` : ''}
          </div>
        </div>`;
      }).join('');
      return `<section class="sr18-timing" data-timing-card="1" aria-label="${esc(tc.title || '關鍵時段一覽')}">
        <div class="sr18-timing-head">
          <span class="sr18-timing-title">${esc(tc.title || '關鍵時段一覽')}</span>
          ${tc.scopeLabel ? `<span class="sr18-timing-scope">${esc(tc.scopeLabel)}</span>` : ''}
        </div>
        <div class="sr18-timing-list">${rows}</div>
        ${tc.footnote ? `<div class="sr18-timing-foot">${esc(tc.footnote)}</div>` : ''}
      </section>`;
    }
    if (!a || !a.windowNote) return '';
    return `<div class="sr18-timing"><strong>時間與節奏提示：</strong>${esc(a.windowNote)}</div>`;
  }

  function buildActiveScrollDetailHtml(scrollObj, ctx) {
    const { p, bz, zw, thesis, loveModel, isPublic } = ctx;
    const m = scrollObj.meta;
    const a = scrollObj.answer;
    const isLove = m.key === 'love';
    const hasVipEngine = !isPublic && global.SongLoveVipEngine && typeof global.SongLoveVipEngine.assembleLoveEightQuestions === 'function';
    const heroArt = m.hero || null;
    const s1Art = m.scene1 || null;
    const s2Art = m.scene2 || null;
    const s1CapSide = (s1Art && s1Art.titleSide === 'right') ? 'is-right' : 'is-left';
    const s2CapSide = (s2Art && s2Art.titleSide === 'left') ? 'is-left' : 'is-right';
    const unfurlCls = uiState.shouldAnimateUnfurl ? ' is-unfurl' : '';
    const shortScrollName = (m.scrollTitle || m.shortTitle || m.title.slice(0, 2)).replace(/卷$/, '');
    const cleanTag = String(a.kickerTag || m.subtitle || '').replace(new RegExp('^' + shortScrollName + '\\s*[·・]\\s*'), '');
    const kickerText = `${shortScrollName}第一問 · ${cleanTag}`;
    const loveToggleLabel = loveModel?.status?.isUserStated ? '改現況' : '按現況微調';
    const orderFocusShort = getOrderFocusShort(uiState.confirmedOrderFocus);

    let html = `<div class="sr18-main${unfurlCls}" data-scroll-detail-anchor="1" data-active-scroll="${esc(m.key)}" data-branch-id="${esc(a.branchId || a.id || '')}">`;

    // 1. Opening Spread (Hero Painting + First Answer on Same Paper)
    html += `<div class="sr18-opening">
      <figure class="sr18-hero">
        <img class="sr18-hero-img" data-scroll-art-role="hero" data-scroll-art-key="${esc(m.key)}" ${buildResponsiveImgAttrs(heroArt, m.fallbackLegacy, true)}>
        <figcaption class="sr18-hero-title">
          <h1>${esc(m.scrollTitle || (m.shortTitle + '卷'))}</h1>
          <small class="sr18-hero-sub">${esc(m.subtitle)}<span class="sr18-seal">${esc(m.sealChar || '宋')}</span></small>
        </figcaption>
      </figure>
      <section class="sr18-intro">
        <div class="sr18-kicker-row">
          <div class="sr18-kicker">${esc(kickerText)}</div>
          ${isLove ? `<button type="button" class="sr18-status-trigger no-print" data-love-drawer-toggle="1" data-base-label="${esc(loveToggleLabel)}" aria-expanded="${uiState.loveDrawerOpen ? 'true' : 'false'}" onclick="SongScrollsUI.toggleLoveStatusDrawer(undefined, this)">${uiState.loveDrawerOpen ? '收起現況 ▴' : `${esc(loveToggleLabel)} ▾`}</button>` : ''}
        </div>
        ${isLove ? buildInlineLoveStatusBarHtml(loveModel) : ''}
        <h2 class="sr18-q-h2 ss-detail-q">${esc(a.questionTitle)}</h2>
        <div class="ss-lead-box">
          <p class="sr18-p">${esc(a.lead)}</p>
          ${a.leadHighlight ? `<p class="sr18-p"><strong class="sr18-hl">${esc(a.leadHighlight)}</strong></p>` : ''}
        </div>
        <button type="button" class="sr18-next no-print" data-sr18-next="1" onclick="SongScrollsUI.scrollToSceneOne(this)">
          <span>${esc(a.nextCue || '往下睇清細節同做法')}</span>
          <b aria-hidden="true">↓</b>
        </button>
      </section>
    </div>`;

    // 2. Centered Scroll Verse
    html += `<div class="sr18-verse">${esc(m.poem || '')}</div>`;

    // 3. Scene 1 (壹 · 睇清一件事)
    html += `<article class="sr18-article is-scene1" data-sr18-scene="1">
      <figure class="sr18-scene-fig">
        <img class="sr18-scene-img" data-scroll-art-role="scene1" data-scroll-art-key="${esc(m.key)}" ${buildResponsiveImgAttrs(s1Art, m.fallbackLegacy, false)}>
        <figcaption class="sr18-scene-cap ${s1CapSide}">${esc(s1Art ? s1Art.title : '')}</figcaption>
      </figure>
      <section class="sr18-copy">
        <div class="sr18-kicker">壹　·　睇清一件事</div>
        <h3>${esc(a.scene1Title || '睇清呢個反覆出現嘅細節。')}</h3>
        <p class="sr18-p">${esc(a.scene1Body || a.scene || '')}</p>
        ${a.scene1Counter ? `<p class="sr18-counter">${esc(a.scene1Counter)}</p>` : ''}
        ${a.scene1Punch ? `<p class="sr18-punch"><strong class="sr18-hl">${esc(a.scene1Punch)}</strong></p>` : ''}
        ${((Array.isArray(a.observables) && a.observables.length) || a.landmine) ? `<details class="sr18-more-details" data-more-details="1"${(typeof window !== 'undefined' && window.innerWidth > 0 && window.innerWidth <= 560) ? '' : ' open'}>
          <summary><span>再睇生活細節（觀察核對點與避雷位）</span><span class="sr18-md-arrow" aria-hidden="true">▾</span></summary>
          ${Array.isArray(a.observables) && a.observables.length ? `<ul class="sr18-obs-list">${a.observables.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
          ${a.landmine ? `<div class="sr18-landmine"><strong>最易踩中嘅位：</strong>${esc(a.landmine)}</div>` : ''}
        </details>` : ''}
      </section>
    </article>`;

    // 4. Scene 2 (貳 · 下次可以咁講 / 做)
    html += `<article class="sr18-article is-scene2" data-sr18-scene="2">
      <figure class="sr18-scene-fig">
        <img class="sr18-scene-img" data-scroll-art-role="scene2" data-scroll-art-key="${esc(m.key)}" ${buildResponsiveImgAttrs(s2Art, m.fallbackLegacy, false)}>
        <figcaption class="sr18-scene-cap ${s2CapSide}">${esc(s2Art ? s2Art.title : '')}</figcaption>
      </figure>
      <section class="sr18-copy">
        <div class="sr18-kicker">${esc(a.scene2Kicker || '貳　·　下次可以咁講')}</div>
        <h3>${esc(a.scene2Title || '由一句具體做法開始試。')}</h3>
        ${a.scene2Quote ? `<blockquote class="sr18-quote">${esc(a.scene2Quote)}</blockquote>` : ''}
        ${a.scene2Body ? `<p class="sr18-p">${esc(a.scene2Body)}</p>` : ''}
      </section>
    </article>`;

    // 5. Timing, Expandable 「點解咁睇」, Collectible Bookmark CTA & Order / VIP Block
    html += `<div class="sr18-end">
      ${buildTimingCardHtml(a)}
      <details class="sr18-basis" data-basis-drawer="${esc(m.key)}" ontoggle="SongScrollsUI.handleBasisToggle(this)">
        <summary aria-expanded="false">
          <span>點解咁睇（盤面資料・傳統解讀・實際建議）</span>
          <span class="sr18-basis-state">展開 ▾</span>
        </summary>
        ${buildStructuredBasisHtml(a.basis)}
      </details>

      <div class="sr18-cta-zone no-print">
        <button type="button" class="sr18-bm-cta" data-open-bookmark="${esc(m.key)}" onclick="SongScrollsUI.openBookmarkModal('${esc(m.key)}', this)">
          收藏《${esc(m.subtitle)}》書籤
        </button>
      </div>`;

    if (hasVipEngine) {
      if (isLove) {
        const love8 = global.SongLoveVipEngine.assembleLoveEightQuestions(loveModel, p, bz, zw);
        html += global.SongLoveVipEngine.renderLoveEightQuestionsHtml(love8, { printExpanded: false });
      } else if (typeof global.SongLoveVipEngine.buildDynamicFocusBookHtml === 'function') {
        const book = global.SongLoveVipEngine.buildDynamicFocusBookHtml(m.key, p, bz, zw, thesis, loveModel, {
          getEffectiveStars: global.getEffectiveStars,
          buildAnnualSixDomains: global.buildAnnualSixDomains
        });
        const tmp = document.createElement('div');
        tmp.innerHTML = book.html;
        const deepNode = tmp.querySelector(`[data-focus-deep="${m.key}"]`);
        if (deepNode) html += deepNode.outerHTML;
      }
    } else if (ctx && ctx.isPersonalUnlocked) {
      html += `
        <div class="sr18-unlocked-strip no-print" data-unlocked-scroll-strip="1" style="margin-top:14px;padding:12px 14px;background:linear-gradient(135deg,#fcf7ea,#f4ead1);border:1px solid #c9a864;border-radius:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div style="font-size:0.86rem;color:#2c2214;line-height:1.55;">
            <b>🔓 已啟封專屬個人完整互動命書</b>（深化重點：${esc(orderFocusShort)}）· 下方已直接展開你所購完整深度專卷，隨時可互動切換現況或匯出全彩 A4 典藏 PDF。
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-sub" style="padding:7px 12px;font-size:0.82rem;" onclick="document.getElementById('songUnlockedBookHost')?.scrollIntoView({behavior:'smooth',block:'start'})">📖 直達完整專卷 ↓</button>
            <button type="button" class="btn btn-gold" data-unlocked-full-pdf-btn="1" style="width:auto;padding:7px 14px;font-size:0.82rem;" onclick="if(typeof downloadPdfReport==='function') downloadPdfReport('full')">📄 下載完整 A4 PDF</button>
          </div>
        </div>
      `;
    } else {
      const toc = LOCKED_TOC_BY_SCROLL[m.key] || [];
      html += `
        <div class="sr18-order-strip no-print" data-order-focus-summary="1">
          <div>命書重點　<strong class="sr18-order-focus-val">${esc(orderFocusShort)}</strong>
            <button type="button" class="sr18-order-focus-btn" data-order-focus-change-inline="1" onclick="if(typeof openOrderModalFocusPicker==='function'){openOrderModalFocusPicker('personal');}else if(typeof openOrderModal==='function'){openOrderModal('personal');}">更改</button>
          </div>
          <span style="font-size:12.5px;color:#7b6647;">全彩 A4 動態篇幅・核款後 24 小時內交付</span>
        </div>
        <div class="sr18-toc-box no-print" data-locked-toc="${esc(m.key)}">
          <div class="sr18-toc-head">
            <strong>🔒 完整典藏命書 PDF（HK$128）此卷收錄目錄</strong>
            <span>全書六卷均收錄・按你指定重點加深篇幅</span>
          </div>
          <ul class="sr18-toc-list">${toc.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
          <div class="sr18-toc-actions">
            ${isLove ? `<button type="button" class="btn btn-sub ss-sample-btn" data-open-sample="1" onclick="SongScrollsUI.openSampleBookPreviewModal()">📄 姻緣卷 · 虛構試閱（1 頁）</button>` : ''}
            <button type="button" class="btn btn-gold ss-order-btn" onclick="openOrderModal('personal')">📩 預約個人完整命書（HK$128）</button>
          </div>
        </div>
      `;
    }

    html += `</div></div>`;
    return html;
  }

  function buildModeSwitchBarHtml() {
    const mode = uiState.readingMode;
    return `
      <div class="reading-mode-bar no-print" role="region" aria-label="閱讀模式切換" data-reading-mode-bar="1">
        <div class="rmb-seg" role="group" aria-label="切換人生解讀與專業命盤">
          <button type="button" class="rmb-btn${mode === 'life' ? ' active' : ''}" data-reading-mode-btn="life" aria-pressed="${mode === 'life' ? 'true' : 'false'}" onclick="SongScrollsUI.setReadingMode('life')">卷軸・人生解讀</button>
          <button type="button" class="rmb-btn${mode === 'pro' ? ' active' : ''}" data-reading-mode-btn="pro" aria-pressed="${mode === 'pro' ? 'true' : 'false'}" onclick="SongScrollsUI.setReadingMode('pro')">詳盤・專業命盤</button>
        </div>
        <span class="rmb-hint">${mode === 'life' ? '六卷宋畫白話解讀，每卷皆可展開命理依據' : '八字四柱、紫微十二宮、圖表與完整流年詳盤'}</span>
      </div>
    `;
  }

  function buildSixScrollsSectionHtml(ctx) {
    const SLE = global.SongLoveEngine;
    if (!SLE || !ctx || !ctx.p || !ctx.bz || !ctx.zw) return '';
    ensureGlobalListeners();
    const bundle = SLE.buildSixScrollsFreeContent(ctx.p, ctx.bz, ctx.zw, ctx.thesis, ctx.loveModel, {
      top3M: ctx.top3M,
      low3M: ctx.low3M,
      sixDomains: ctx.sixDomains
    });
    uiState.lastBundleByKey = bundle.byKey || {};

    const activeObj = uiState.activeScrollKey ? (bundle.byKey[uiState.activeScrollKey] || null) : null;
    const savedBookmarks = loadSavedBookmarks();
    const bmCount = savedBookmarks.length;

    // Switcher always uses fixed key order (with preferred first), lightweight 240px thumbnails only!
    const switcherCardsHtml = bundle.scrolls.map(s => {
      const m = s.meta;
      const isSelected = uiState.activeScrollKey === m.key;
      const thumbSrc = (m.hero && m.hero.thumb) || m.img;
      return `
        <button type="button" class="sr18-sw-item six-scroll-card${isSelected ? ' active' : ''}" data-scroll-card="${esc(m.key)}" aria-expanded="${isSelected ? 'true' : 'false'}" onclick="SongScrollsUI.selectScroll('${esc(m.key)}', this)">
          <div class="sr18-sw-thumb">
            <img src="${esc(thumbSrc)}" width="240" height="160" alt="${esc(m.scrollTitle)}・${esc(m.subtitle)}" loading="lazy" decoding="async" onerror="SongScrollsUI.handleImgError(this, '${esc(m.fallbackLegacy || '')}')">
            ${isSelected ? '<span class="sr18-sw-badge">閱讀中</span>' : ''}
          </div>
          <div class="sr18-sw-meta">
            <div class="sr18-sw-name"><span>${esc(m.scrollTitle)}</span><span class="sr18-sw-scene">${esc(m.subtitle)}</span></div>
            <div class="sr18-sw-q">${esc(s.answer.questionTitle)}</div>
          </div>
        </button>
      `;
    }).join('');

    const styleVars = activeObj
      ? `--sr-accent:${activeObj.meta.accent || '#8c3d35'};--sr-accent-soft:${activeObj.meta.accentSoft || 'rgba(140,61,53,0.1)'};--sr-fade:${activeObj.meta.maskFadeStop || 77}%;`
      : '';

    const bmTargetKey = activeObj ? activeObj.meta.key : '';
    const isSwitcherOpen = !activeObj || uiState.switcherOpen;

    const quickTabsHtml = bundle.scrolls.map(s => {
      const m = s.meta;
      const isSelected = uiState.activeScrollKey === m.key;
      return `<button type="button" class="sr18-quick-tab${isSelected ? ' active' : ''}" data-quick-scroll="${esc(m.key)}" aria-pressed="${isSelected ? 'true' : 'false'}" onclick="SongScrollsUI.selectScroll('${esc(m.key)}', this)">${esc(m.scrollTitle)}</button>`;
    }).join('');

    return `
      <section class="sr18-wrap six-scrolls-wrap no-print" data-six-scrolls="1" data-reading-pane="life" aria-label="宋韻六卷人生解讀" style="${styleVars}">
        <div class="sr18-topbar">
          <button type="button" class="sr18-tool-btn" data-sr18-switch-btn="1" aria-expanded="${isSwitcherOpen ? 'true' : 'false'}" onclick="SongScrollsUI.toggleScrollSwitcher(undefined, this)">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h9"/></svg>
            <span>換一卷</span>
            ${activeObj ? `<span class="sr18-tool-cur">· ${esc(activeObj.meta.scrollTitle)}</span>` : '<span class="sr18-tool-cur">· 揀選一卷</span>'}
            <span class="sr18-tool-chev" aria-hidden="true">▾</span>
          </button>
          <button type="button" class="sr18-tool-btn" data-sr18-bm-top="1" onclick="SongScrollsUI.openBookmarkModal('${esc(bmTargetKey)}', this)">
            <svg viewBox="0 0 20 24" aria-hidden="true"><path d="M4 2h12v19l-6-5-6 5z"/></svg>
            <span>卷中書籤</span>
            ${bmCount > 0 ? `<span class="sr18-bm-count" data-bm-count-badge="1">${bmCount}</span>` : ''}
          </button>
        </div>

        <nav class="sr18-quick-tabs no-print" aria-label="六卷快速切換">
          ${quickTabsHtml}
        </nav>

        <div class="sr18-switcher${isSwitcherOpen ? '' : ' is-collapsed'}" data-sr18-switcher="1" role="region" aria-label="宋韻六卷畫目">
          <div class="sr18-sw-head">
            <div>
              <div class="sr18-sw-title">${activeObj ? '切換閱讀卷' : '宋韻六卷 · 揀一卷展開'}</div>
              <div class="sr18-sw-sub">六卷十八景，每卷免費完整解讀一題</div>
            </div>
            ${activeObj ? `<button type="button" class="sr18-sw-close" onclick="SongScrollsUI.toggleScrollSwitcher(false, this)">收起 ✕</button>` : ''}
          </div>
          <div class="sr18-sw-grid">
            ${switcherCardsHtml}
          </div>
        </div>

        ${activeObj ? buildActiveScrollDetailHtml(activeObj, ctx) : ''}
      </section>
    `;
  }

  // ============================================================================
  // 1080x1920 COLLECTIBLE SONG WATERCOLOR BOOKMARK ENGINE (Matches Bookmark.png)
  // Zero PII, Zero DOB, Zero Status, Zero Paid Content, Independent Versioned Storage
  // ============================================================================
  function loadSavedBookmarks() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(BOOKMARK_STORAGE_KEY);
      if (!raw) return bmState.memoryFallback.slice();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.items)) return [];
      return parsed.items;
    } catch (_) {
      return bmState.memoryFallback.slice();
    }
  }

  function saveBookmarksList(items) {
    const clean = items.slice(0, BOOKMARK_STORAGE_MAX);
    bmState.memoryFallback = clean.slice();
    try {
      if (global.localStorage) {
        global.localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify({ v: 1, items: clean }));
        bmState.storageWarning = '';
      }
    } catch (_) {
      bmState.storageWarning = '瀏覽器暫未開放本機儲存，本次書籤已留喺目前頁面，你仍可直接儲存圖片或複製短句。';
    }
    syncBookmarkCountBadges(clean.length);
  }

  function syncBookmarkCountBadges(count) {
    document.querySelectorAll('[data-bm-count-badge="1"]').forEach(el => {
      el.textContent = String(count);
    });
  }

  function hashPublicQuote(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(36);
  }

  function sameBookmarkContent(a, b) {
    if (!a || !b) return false;
    if (a.id === b.id) return true;
    return a.key === b.key && (a.lines || []).join('|') === (b.lines || []).join('|');
  }

  function makeBookmarkRecord(scrollKey) {
    const validKey = ['love', 'career', 'wealth', 'family', 'personality', 'annual'].includes(scrollKey) ? scrollKey : '';
    const sObj = validKey ? uiState.lastBundleByKey[validKey] : null;
    if (!sObj || !sObj.meta || !sObj.answer) return null;
    const m = sObj.meta;
    const a = sObj.answer;
    const lines = Array.isArray(a.bookmarkLines) && a.bookmarkLines.length >= 2
      ? [String(a.bookmarkLines[0]), String(a.bookmarkLines[1])]
      : [String(m.poem || '清風入卷見本心，'), '且留半盞待春山。'];
    const branchId = a.branchId || a.id || `${m.key}_default`;
    const quoteSig = hashPublicQuote(`${m.key}::${lines.join('|')}`);
    return {
      id: `${m.key}::q_${quoteSig}`,
      key: m.key,
      scrollTitle: m.scrollTitle || `${m.shortTitle}卷`,
      subtitle: m.subtitle,
      sealChar: m.sealChar || '宋',
      heroSrc: (m.hero && m.hero.src) || m.img,
      fallbackSrc: m.fallbackLegacy || '',
      cropX: typeof m.bookmarkCropX === 'number' ? m.bookmarkCropX : 0.26,
      lines,
      branchId,
      savedAt: new Date().toISOString().slice(0, 10)
    };
  }

  function loadImageForCanvas(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(() => resolve(img)).catch(() => resolve(img));
        } else {
          resolve(img);
        }
      };
      img.onerror = () => reject(new Error('Image load failed: ' + src));
      img.src = src;
    });
  }

  async function renderBookmarkCanvas1080x1920(rec) {
    const W = 1080, H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');

    // Wait briefly for web fonts if available (never hang offline!)
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]);
      }
    } catch (_) {}

    // 1. Warm Song xuan-paper background gradient (matches Bookmark.html)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#eacfa9');
    bg.addColorStop(0.60, '#fff1da');
    bg.addColorStop(1, '#f6e3c7');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Top hero painting (~61% height = 1170px), subject-preserving crop + smooth fade to paper
    let img = null;
    try {
      img = await loadImageForCanvas(rec.heroSrc);
    } catch (_) {
      if (rec.fallbackSrc) {
        try { img = await loadImageForCanvas(rec.fallbackSrc); } catch (_) { img = null; }
      }
    }

    const artH = 1170;
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const scale = Math.max(W / iw, artH / ih);
      const sw = W / scale;
      const sh = artH / scale;
      const maxSx = Math.max(0, iw - sw);
      const sx = Math.max(0, Math.min(maxSx, maxSx * rec.cropX));
      const sy = Math.max(0, (ih - sh) * 0.48);

      // Draw hero to temp canvas so vertical alpha fade blends cleanly into paper gradient
      const artCanvas = document.createElement('canvas');
      artCanvas.width = W;
      artCanvas.height = artH;
      const actx = artCanvas.getContext('2d');
      actx.drawImage(img, sx, sy, sw, sh, 0, 0, W, artH);
      actx.globalCompositeOperation = 'destination-in';
      const mask = actx.createLinearGradient(0, 0, 0, artH);
      mask.addColorStop(0, 'rgba(0,0,0,1)');
      mask.addColorStop(0.72, 'rgba(0,0,0,1)');
      mask.addColorStop(1, 'rgba(0,0,0,0)');
      actx.fillStyle = mask;
      actx.fillRect(0, 0, W, artH);
      ctx.drawImage(artCanvas, 0, 0);
    }

    // 3. Crisp inner gold border (33px inset = exact 3x of Bookmark.html 11px)
    ctx.strokeStyle = 'rgba(172, 120, 63, 0.54)';
    ctx.lineWidth = 3;
    ctx.strokeRect(33, 33, W - 66, H - 66);

    // 4. Tilted single-character cinnabar seal (matches Bookmark.png!)
    const sealY = 1272;
    const sealSize = 74;
    ctx.save();
    ctx.translate(W / 2, sealY);
    ctx.rotate(-4 * Math.PI / 180);
    ctx.fillStyle = '#9b3823';
    ctx.fillRect(-sealSize / 2, -sealSize / 2, sealSize, sealSize);
    ctx.strokeStyle = '#fff0c6';
    ctx.lineWidth = 3;
    ctx.strokeRect(-sealSize / 2 + 5, -sealSize / 2 + 5, sealSize - 10, sealSize - 10);
    ctx.fillStyle = '#fff7df';
    ctx.font = '600 44px "DFKai-SB", "BiauKai", "Kaiti TC", "STKaiti", "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rec.sealChar || '宋', 0, 3);
    ctx.restore();

    // 5. Scroll & Scene Subtitle (tracked clay cinnabar)
    const subText = `${rec.scrollTitle} · ${rec.subtitle}`;
    ctx.fillStyle = '#893b27';
    ctx.font = '650 38px "Noto Serif HK", "Noto Serif TC", "Songti TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, subText, W / 2, 1384, 10);

    // 6. Personalized 2-Line Calligraphic Quote (auto-fits longer lines cleanly!)
    const line1 = String(rec.lines[0] || '').trim();
    const line2 = String(rec.lines[1] || '').trim();
    const maxChars = Math.max(line1.length, line2.length);
    const quoteFontPx = maxChars > 13 ? 58 : maxChars > 11 ? 66 : 74;
    ctx.fillStyle = '#193638';
    ctx.font = `500 ${quoteFontPx}px "DFKai-SB", "BiauKai", "Kaiti TC", "STKaiti", "Noto Serif TC", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, line1, W / 2, 1510, 4);
    drawTrackedText(ctx, line2, W / 2, 1624, 4);

    // 7. Bottom Hairline Divider & Footer Brand
    ctx.strokeStyle = 'rgba(172, 120, 63, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 1742);
    ctx.lineTo(W - 220, 1742);
    ctx.stroke();

    ctx.fillStyle = '#775531';
    ctx.font = '400 32px Georgia, "Noto Serif TC", serif';
    drawTrackedText(ctx, '宋韻命格館  ·  songyundestiny.com', W / 2, 1806, 4);

    // Export Blob
    const blob = await new Promise((resolve, reject) => {
      try {
        canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob returned null'))), 'image/png');
      } catch (err) {
        reject(err);
      }
    });
    return { canvas, blob };
  }

  function drawTrackedText(ctx, text, cx, cy, trackingPx) {
    const chars = Array.from(String(text || ''));
    if (!chars.length) return;
    const widths = chars.map(ch => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + trackingPx * Math.max(0, chars.length - 1);
    let x = cx - total / 2;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], x + widths[i] / 2, cy);
      x += widths[i] + trackingPx;
    }
  }

  function ensureBookmarkDialogDom() {
    let root = document.getElementById('songBookmarkBackdrop');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'songBookmarkBackdrop';
    root.className = 'sr18-bm-backdrop no-print';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '宋韻水墨書籤預覽與收藏');
    root.addEventListener('click', ev => {
      if (ev.target === root) closeBookmarkModal();
    });
    root.innerHTML = `
      <div class="sr18-bm-dialog">
        <div class="sr18-bm-top">
          <div class="sr18-bm-top-title" id="songBmDialogTitle">卷中書籤</div>
          <button type="button" class="sr18-bm-close" data-bm-close="1" onclick="SongScrollsUI.closeBookmarkModal()" aria-label="關閉書籤預覽">收起 ✕</button>
        </div>
        <div class="sr18-bm-stage" id="songBmStage"></div>
        <div class="sr18-bm-status" id="songBmStatus" role="status" aria-live="polite"></div>
        <div class="sr18-bm-actions">
          <button type="button" class="sr18-bm-btn is-primary" id="songBmDownloadBtn" data-bm-download="1" onclick="SongScrollsUI.downloadCurrentBookmark()">⬇️ 儲存書籤 PNG</button>
          <button type="button" class="sr18-bm-btn" id="songBmShareBtn" data-bm-share="1" onclick="SongScrollsUI.shareCurrentBookmark()">📤 分享書籤</button>
          <button type="button" class="sr18-bm-btn" id="songBmCollectBtn" data-bm-collect="1" onclick="SongScrollsUI.toggleCollectCurrentBookmark()">⭐ 收藏書籤</button>
          <button type="button" class="sr18-bm-btn" id="songBmCopyBtn" data-bm-copy="1" onclick="SongScrollsUI.copyCurrentBookmarkQuote()">📋 複製短句</button>
        </div>
        <div class="sr18-bm-shelf" id="songBmShelfHost"></div>
      </div>
    `;
    document.body.appendChild(root);
    return root;
  }

  function renderBookmarkShelfHtml() {
    const items = loadSavedBookmarks();
    const host = document.getElementById('songBmShelfHost');
    if (!host) return;
    if (!items.length) {
      host.innerHTML = `<div class="sr18-bm-shelf-head">書籤匣（暫未收藏・不含任何個人資料或生辰）</div>`;
      return;
    }
    host.innerHTML = `
      <div class="sr18-bm-shelf-head">已收藏書籤（${items.length} 張・本機輕量紀錄，不含個人私隱）</div>
      <div class="sr18-bm-shelf-list">
        ${items.map(it => `
          <div class="sr18-bm-shelf-item" data-saved-bm-id="${esc(it.id)}">
            <div>
              <strong>${esc(it.scrollTitle)} · ${esc(it.subtitle)}</strong>
              <div style="color:#5c4e3b;margin-top:2px;">${esc((it.lines || []).join(''))}</div>
            </div>
            <button type="button" class="sr18-bm-shelf-rm" onclick="SongScrollsUI.removeSavedBookmark('${esc(it.id)}')">移除</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function syncCollectButtonState() {
    const btn = document.getElementById('songBmCollectBtn');
    const rec = bmState.currentRecord;
    if (!btn || !rec) return;
    const saved = loadSavedBookmarks().some(x => sameBookmarkContent(x, rec));
    btn.classList.toggle('is-saved', saved);
    btn.textContent = saved ? '✓ 已收藏（點擊取消）' : '⭐ 收藏書籤';
  }

  function setBookmarkActionsVisible(visible) {
    const row = document.querySelector('#songBookmarkBackdrop .sr18-bm-actions');
    if (row) row.style.display = visible ? '' : 'none';
  }

  async function openBookmarkModal(scrollKey, triggerEl) {
    ensureGlobalListeners();
    const explicitKey = ['love', 'career', 'wealth', 'family', 'personality', 'annual'].includes(scrollKey) ? scrollKey : '';
    const key = explicitKey || (['love', 'career', 'wealth', 'family', 'personality', 'annual'].includes(uiState.activeScrollKey) ? uiState.activeScrollKey : '');
    const rec = key ? makeBookmarkRecord(key) : null;

    const reqId = ++bmState.reqId;
    if (bmState.objectUrl) {
      try { URL.revokeObjectURL(bmState.objectUrl); } catch (_) {}
      bmState.objectUrl = '';
    }
    bmState.blob = null;
    bmState.currentRecord = rec;
    bmState.triggerEl = triggerEl || document.activeElement;
    bmState.prevScrollY = window.scrollY;
    bmState.open = true;

    const root = ensureBookmarkDialogDom();
    const titleEl = document.getElementById('songBmDialogTitle');
    const stageEl = document.getElementById('songBmStage');
    const statusEl = document.getElementById('songBmStatus');

    // Empty/neutral scroll state: open Bookmark Shelf + Scroll Picker (NEVER silently default to love!)
    if (!rec) {
      root.setAttribute('data-bm-mode', 'shelf');
      setBookmarkActionsVisible(false);
      if (titleEl) titleEl.textContent = '卷中書籤匣 · 揀一卷裱製';
      const availKeys = ['love', 'career', 'wealth', 'family', 'personality', 'annual'].filter(k => uiState.lastBundleByKey[k]);
      const pickerHtml = availKeys.length
        ? `<div class="sr18-bm-picker" data-bm-picker="1">
            <div style="font-size:13.5px;color:#5a4932;margin-bottom:10px;">目前尚未展開指定閱讀卷，請先揀一卷裱製 1080×1920 專屬宋韻書籤：</div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
              ${availKeys.map(k => {
                const sm = uiState.lastBundleByKey[k].meta;
                return `<button type="button" class="sr18-bm-btn" data-bm-pick-scroll="${esc(k)}" onclick="SongScrollsUI.openBookmarkModal('${esc(k)}', this)">${esc(sm.scrollTitle)} · ${esc(sm.subtitle)}</button>`;
              }).join('')}
            </div>
          </div>`
        : `<div style="padding:24px 12px;font-size:13.5px;color:#6b5b44;">請先完成排盤並揀選一卷，即可裱製專屬宋韻水墨書籤。</div>`;
      if (stageEl) stageEl.innerHTML = pickerHtml;
      if (statusEl) statusEl.textContent = '書籤只載短句、宋畫與印章，不含姓名、生辰或個人現況。';
      renderBookmarkShelfHtml();
      root.classList.add('open');
      document.body.style.overflow = 'hidden';
      const closeBtn = root.querySelector('[data-bm-close="1"]');
      if (closeBtn) closeBtn.focus();
      return;
    }

    root.setAttribute('data-bm-mode', 'preview');
    setBookmarkActionsVisible(true);
    if (titleEl) titleEl.textContent = `${rec.scrollTitle} · 《${rec.subtitle}》書籤`;
    if (stageEl) stageEl.innerHTML = `<div style="padding:40px 16px;font-size:14px;color:#6f5534;">正在裱製 1080×1920 宋韻書籤……</div>`;
    if (statusEl) statusEl.textContent = '無姓名、無生辰、無私隱字樣，可安心收藏或分享。';

    syncCollectButtonState();
    renderBookmarkShelfHtml();
    root.classList.add('open');
    document.body.style.overflow = 'hidden';
    const closeBtn = root.querySelector('[data-bm-close="1"]');
    if (closeBtn) closeBtn.focus();

    try {
      const { blob } = await renderBookmarkCanvas1080x1920(rec);
      if (reqId !== bmState.reqId || !bmState.open) return; // Guard stale render!
      if (bmState.objectUrl) {
        try { URL.revokeObjectURL(bmState.objectUrl); } catch (_) {}
      }
      bmState.blob = blob;
      bmState.objectUrl = URL.createObjectURL(blob);
      if (stageEl) {
        stageEl.innerHTML = `<img id="songBookmarkImg" class="sr18-bm-img" src="${bmState.objectUrl}" alt="${esc(rec.scrollTitle)}・${esc(rec.subtitle)}書籤（長按亦可儲存）">`;
      }
      if (statusEl) statusEl.textContent = '已就緒（1080×1920 PNG）· 手機可直接按儲存或長按圖片存相簿。';
    } catch (_) {
      if (reqId !== bmState.reqId || !bmState.open) return;
      bmState.blob = null;
      if (stageEl) {
        stageEl.innerHTML = `
          <div class="sr18-bm-fallback" data-bm-fallback="1">
            <span class="sr18-seal">${esc(rec.sealChar)}</span>
            <div style="font-size:13px;color:#893b27;letter-spacing:0.22em;">${esc(rec.scrollTitle)} · ${esc(rec.subtitle)}</div>
            <div style="font-size:21px;line-height:1.65;color:#193638;">${esc(rec.lines[0])}<br>${esc(rec.lines[1])}</div>
            <div style="font-size:11px;color:#775531;border-top:1px solid rgba(172,120,63,0.35);padding-top:10px;">宋韻命格館 · songyundestiny.com</div>
          </div>
        `;
      }
      if (statusEl) statusEl.textContent = '目前環境未能匯出圖檔（例如離線跨域限制），你仍可截圖或複製書籤短句。';
    }
  }

  function closeBookmarkModal(opts = {}) {
    const root = document.getElementById('songBookmarkBackdrop');
    if (root) root.classList.remove('open');
    bmState.open = false;
    document.body.style.overflow = '';
    if (opts.restoreFocus !== false && bmState.triggerEl && typeof bmState.triggerEl.focus === 'function') {
      try { bmState.triggerEl.focus({ preventScroll: true }); } catch (_) {}
    }
  }

  function downloadCurrentBookmark() {
    const rec = bmState.currentRecord;
    const statusEl = document.getElementById('songBmStatus');
    if (!rec || !bmState.blob || !bmState.objectUrl) {
      if (statusEl) statusEl.textContent = '目前未能直接下載 PNG，建議按「複製短句」或截圖留存。';
      return false;
    }
    try {
      const a = document.createElement('a');
      a.href = bmState.objectUrl;
      a.download = `宋韻-${rec.subtitle}-書籤.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (statusEl) statusEl.textContent = `✅ 已開始儲存《${rec.subtitle}》書籤（1080×1920 PNG）！`;
      return true;
    } catch (_) {
      if (statusEl) statusEl.textContent = '請長按上方書籤圖片儲存至相簿，或按「複製短句」。';
      return false;
    }
  }

  async function shareCurrentBookmark() {
    const rec = bmState.currentRecord;
    const statusEl = document.getElementById('songBmStatus');
    if (!rec) return;
    if (bmState.blob && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
      try {
        const file = new File([bmState.blob], `songyun-${rec.key}-bookmark.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${rec.scrollTitle} · ${rec.subtitle}`,
            text: `${rec.lines.join('')}\n— 宋韻命格館 songyundestiny.com`
          });
          if (statusEl) statusEl.textContent = '✅ 已開啟系統分享。';
          return;
        }
      } catch (err) {
        // User cancelling share sheet MUST NEVER throw or display scary error!
        if (err && (err.name === 'AbortError' || /cancel|abort/i.test(String(err.message || '')))) {
          if (statusEl) statusEl.textContent = '已取消分享，隨時可改按儲存 PNG。';
          return;
        }
      }
    }
    // Clean fallback to PNG download or long-press guidance
    downloadCurrentBookmark();
  }

  function toggleCollectCurrentBookmark() {
    const rec = bmState.currentRecord;
    const statusEl = document.getElementById('songBmStatus');
    if (!rec) return;
    const items = loadSavedBookmarks();
    const existsIdx = items.findIndex(x => sameBookmarkContent(x, rec));
    if (existsIdx >= 0) {
      items.splice(existsIdx, 1);
      saveBookmarksList(items);
      if (statusEl) statusEl.textContent = '已從書籤匣移除此張書籤。';
    } else {
      const compact = {
        id: rec.id,
        key: rec.key,
        scrollTitle: rec.scrollTitle,
        subtitle: rec.subtitle,
        sealChar: rec.sealChar,
        lines: rec.lines.slice(0, 2),
        savedAt: rec.savedAt
      };
      items.unshift(compact);
      saveBookmarksList(items);
      if (statusEl) statusEl.textContent = bmState.storageWarning || `✅ 已收藏《${rec.subtitle}》至本機書籤匣（共 ${items.length} 張）。`;
    }
    syncCollectButtonState();
    renderBookmarkShelfHtml();
  }

  function removeSavedBookmark(id) {
    const items = loadSavedBookmarks().filter(x => x.id !== id);
    saveBookmarksList(items);
    syncCollectButtonState();
    renderBookmarkShelfHtml();
  }

  async function copyCurrentBookmarkQuote() {
    const rec = bmState.currentRecord;
    const statusEl = document.getElementById('songBmStatus');
    if (!rec) return;
    const txt = `${rec.lines.join('\n')}\n—— ${rec.scrollTitle} · ${rec.subtitle}｜宋韻命格館 songyundestiny.com`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(txt);
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (statusEl) statusEl.textContent = '✅ 已複製書籤短句！';
    } catch (_) {
      if (statusEl) statusEl.textContent = `短句：${rec.lines.join('')}`;
    }
  }

  // Genuine 1-Page Fictional Sample Preview Modal (Public-safe, zero full-book leakage)
  function ensureSampleModalDom() {
    let root = document.getElementById('loveSampleModalRoot');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'loveSampleModalRoot';
    root.className = 'order-modal-backdrop no-print';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '姻緣卷單頁虛構試閱');
    root.addEventListener('click', ev => { if (ev.target === root) closeSampleBookPreviewModal(); });
    root.innerHTML = `
      <div class="order-modal-card love-sample-modal-card">
        <div class="love-sample-modal-top">
          <span>📜 姻緣卷 · 虛構試閱（1 頁）</span>
          <button type="button" class="sr18-bm-close" data-close-sample="1" onclick="SongScrollsUI.closeSampleBookPreviewModal()" aria-label="關閉試閱">✕ 關閉</button>
        </div>
        <div id="loveSampleModalBody"></div>
        <div class="love-sample-modal-cta">
          <button type="button" class="btn btn-gold" onclick="SongScrollsUI.closeSampleBookPreviewModal(); if(typeof openOrderModal==='function') openOrderModal('personal');">📩 預約個人完整命書 HK$128</button>
          <button type="button" class="btn btn-sub" onclick="SongScrollsUI.closeSampleBookPreviewModal()">返回繼續免費閱讀</button>
        </div>
      </div>
    `;
    document.body.appendChild(root);
    return root;
  }

  function openSampleBookPreviewModal() {
    ensureGlobalListeners();
    const root = ensureSampleModalDom();
    const body = document.getElementById('loveSampleModalBody');
    if (body && global.SongLoveEngine) {
      body.innerHTML = global.SongLoveEngine.buildFictionalLoveSampleHtml();
    }
    root.classList.add('open');
  }

  function closeSampleBookPreviewModal() {
    document.getElementById('loveSampleModalRoot')?.classList.remove('open');
  }

  // Single global keyboard Esc listener (NEVER duplicated across 20+ scroll switches!)
  function ensureGlobalListeners() {
    if (_globalListenersBound || typeof document === 'undefined') return;
    _globalListenersBound = true;
    document.addEventListener('keydown', ev => {
      if (ev.key !== 'Escape') return;
      if (bmState.open) {
        closeBookmarkModal();
        return;
      }
      const sampleRoot = document.getElementById('loveSampleModalRoot');
      if (sampleRoot && sampleRoot.classList.contains('open')) {
        closeSampleBookPreviewModal();
        return;
      }
      if (uiState.switcherOpen && uiState.activeScrollKey) {
        toggleScrollSwitcher(false);
      }
    });
  }

  // Safe plain-text DM summary parser for VIP Owner Handoff (ZERO HTML/script execution!)
  function parseOrderSummaryText(rawText) {
    const txt = String(rawText || '').slice(0, 4000);
    const out = {};
    const mName = txt.match(/稱呼[：:]\s*([^\n（(]{1,40})/);
    if (mName) out.name = mName[1].trim();
    if (/（女）|\(女\)|性別[：:]\s*女/.test(txt)) out.gender = 'F';
    else if (/（男）|\(男\)|性別[：:]\s*男/.test(txt)) out.gender = 'M';
    const mDob = txt.match(/(?:陽曆生日|出生日期|生日)[：:]\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?/);
    if (mDob) {
      out.y = Number(mDob[1]); out.m = Number(mDob[2]); out.d = Number(mDob[3]);
      if (mDob[4] != null) out.time = `${String(Number(mDob[4])).padStart(2, '0')}:${String(Number(mDob[5] || 0)).padStart(2, '0')}`;
    }
    const mFy = txt.match(/(?:想睇流年|指定流年)[：:]\s*(\d{4})/);
    if (mFy) out.flowYear = Number(mFy[1]);
    const mAsOf = txt.match(/(?:報告參考日|報告基準日|基準日|asOf)[：:]\s*(\d{4}-\d{2}-\d{2})/);
    if (mAsOf) out.asOf = mAsOf[1];
    const mFocus = txt.match(/(?:我想重點睇|重點深化卷|最想了解方向)[：:]\s*([^\n]+)/);
    if (mFocus) {
      const fStr = mFocus[1];
      if (/姻緣|感情/.test(fStr)) out.qFocus = 'love';
      else if (/事業/.test(fStr)) out.qFocus = 'career';
      else if (/財運|財富/.test(fStr)) out.qFocus = 'wealth';
      else if (/家庭|親緣/.test(fStr)) out.qFocus = 'family';
      else if (/性格/.test(fStr)) out.qFocus = 'personality';
      else if (/流年/.test(fStr)) out.qFocus = 'annual';
      else if (/健康/.test(fStr)) out.qFocus = 'health';
      else if (/均衡|全方位/.test(fStr)) out.qFocus = 'all';
    }
    const mLove = txt.match(/感情現況[：:]\s*([^\n]+)/);
    if (mLove) {
      const lStr = mLove[1];
      if (/單身/.test(lStr)) out.loveStatus = 'single';
      else if (/曖昧/.test(lStr)) out.loveStatus = 'ambiguous';
      else if (/考慮結婚|長遠承諾/.test(lStr)) out.loveStatus = 'considering_marriage';
      else if (/已婚/.test(lStr)) out.loveStatus = 'married';
      else if (/拍拖|磨合/.test(lStr)) out.loveStatus = 'dating';
      else if (/分合|復合|卡關/.test(lStr)) out.loveStatus = 'reconciling';
      else if (/專注自己|事業優先/.test(lStr)) out.loveStatus = 'self_focus';
    }
    return out;
  }

  global.SongScrollsUI = {
    ORDER_FOCUS_LABELS,
    ORDER_FOCUS_SHORT,
    uiState,
    bmState,
    getOrderFocusLabel,
    getOrderFocusShort,
    getAsOfYmd,
    initForAnalysis,
    getReadingMode,
    setReadingMode,
    getInitialFocusSnapshot,
    getConfirmedOrderFocus,
    setConfirmedOrderFocus,
    syncOrderFocusBadges,
    getActiveScrollKey,
    toggleScrollSwitcher,
    toggleLoveStatusDrawer,
    selectScroll,
    scrollToSceneOne,
    handleBasisToggle,
    handleImgError,
    updateInlineLoveIntake,
    buildModeSwitchBarHtml,
    buildSixScrollsSectionHtml,
    openBookmarkModal,
    closeBookmarkModal,
    invalidateBookmarkPreview,
    renderBookmarkCanvas1080x1920,
    makeBookmarkRecord,
    downloadCurrentBookmark,
    shareCurrentBookmark,
    toggleCollectCurrentBookmark,
    removeSavedBookmark,
    copyCurrentBookmarkQuote,
    loadSavedBookmarks,
    openSampleBookPreviewModal,
    closeSampleBookPreviewModal,
    parseOrderSummaryText
  };
})(typeof window !== 'undefined' ? window : globalThis);
