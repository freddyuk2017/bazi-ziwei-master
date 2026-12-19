/* ============================================================================
 * SongScrollsUI · Shared Public-Safe Six Scrolls Life Reading, Reading Mode Switch,
 * Inline 7-Status Selector, Focus Isolation & 1-Page Sample Preview Modal.
 * Identical across Public & VIP editions; contains ZERO VIP 384 corpus.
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
      '結合第一藥神五行嘅九十日個人能量調頻表'
    ],
    annual: [
      '指定流年六大範疇紅綠燈排序（先做什麼、暫緩什麼）',
      '全年十二節氣月逐月宜忌詳表（與感情專項同源無矛盾）',
      '大運×大限×流年交界提醒與九十日落地部署'
    ]
  };

  // Strictly isolated UI state:
  // 1) readingMode: 'life' (default Six Scrolls) | 'pro' (traditional BaZi/ZiWei charts)
  // 2) confirmedOrderFocus: ONLY changes on initial focus selection or explicit [更改] in Order Modal
  // 3) activeScrollKey: currently expanded scroll when browsing; NEVER mutates confirmedOrderFocus!
  const uiState = {
    readingMode: 'life',
    confirmedOrderFocus: 'all',
    activeScrollKey: '',
    includeLoveInOrderDm: true,
    inlineLoveOpen: false,
    currentProfile: null
  };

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

  function initForAnalysis(p) {
    uiState.currentProfile = p || null;
    const f = (p && p.intake && p.intake.qFocus) ? String(p.intake.qFocus).trim() : 'all';
    uiState.confirmedOrderFocus = ORDER_FOCUS_LABELS[f] ? f : 'all';
    const mappedScroll = global.SongLoveEngine ? global.SongLoveEngine.mapFocusToScrollKey(uiState.confirmedOrderFocus) : '';
    // If user explicitly picked a focus, open that scroll first; if skipped ('all'), stay neutral!
    uiState.activeScrollKey = mappedScroll || '';
    const stInfo = global.SongLoveEngine ? global.SongLoveEngine.normalizeLoveStatus(p?.intake) : { isUserStated: false };
    uiState.includeLoveInOrderDm = !!stInfo.isUserStated;
  }

  function resolveActiveProfile() {
    return (global.currentResult && global.currentResult.p)
      || (global.lastEasyReportData && global.lastEasyReportData.p)
      || uiState.currentProfile
      || null;
  }

  function getReadingMode() { return uiState.readingMode; }
  function getConfirmedOrderFocus() { return uiState.confirmedOrderFocus; }
  function getActiveScrollKey() { return uiState.activeScrollKey; }

  function setConfirmedOrderFocus(focusKey, opts) {
    const clean = ORDER_FOCUS_LABELS[focusKey] ? focusKey : 'all';
    uiState.confirmedOrderFocus = clean;
    const sel = document.getElementById('qFocus');
    if (sel && Array.from(sel.options).some(o => o.value === clean)) sel.value = clean;
    const activeP = resolveActiveProfile();
    if (activeP) {
      activeP.intake = activeP.intake || {};
      activeP.intake.qFocus = clean;
    }
    if (opts && opts.refreshVipBook && typeof global.refreshVipDynamicBookDom === 'function') {
      global.refreshVipDynamicBookDom();
    }
    return clean;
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
    // Keep scroll position stable without remounting 3D tarot card or recalculating chart!
    if (typeof window !== 'undefined' && source !== 'init') {
      requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - scrollY) > 120) {
          window.scrollTo({ top: scrollY, behavior: 'auto' });
        }
      });
    }
  }

  // Browsing another scroll ONLY changes activeScrollKey — NEVER alters confirmedOrderFocus!
  function selectScroll(scrollKey) {
    uiState.activeScrollKey = scrollKey || '';
    if (typeof global.refreshSixScrollsHostsOnly === 'function') {
      global.refreshSixScrollsHostsOnly();
    }
    const target = document.querySelector('[data-scroll-detail-anchor="1"]:not(.is-mode-hidden)');
    if (target && typeof target.scrollIntoView === 'function') {
      const rect = target.getBoundingClientRect();
      if (rect.top < 0 || rect.top > window.innerHeight * 0.72) {
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  // Inline 7-Status & 2-Follow-up Handlers (NEVER alter birth chart, quiz score, or 3D card!)
  function updateInlineLoveIntake(nextStatus, nextSub1, nextSub2) {
    const p = resolveActiveProfile();
    if (!p) return;
    p.intake = p.intake || {};
    const prevStatus = p.intake.loveStatus || '';
    const isStatusChanged = nextStatus !== undefined && nextStatus !== prevStatus;
    if (nextStatus !== undefined) {
      p.intake.loveStatus = nextStatus;
      const meta = global.SongLoveEngine?.LOVE_STATUS_META?.[nextStatus];
      p.intake.qLove = meta ? meta.legacyKey : '';
      if (isStatusChanged) {
        // Strictly clear incompatible follow-ups on status change!
        p.intake.loveSub1 = '';
        p.intake.loveSub2 = '';
      }
    }
    if (nextSub1 !== undefined) p.intake.loveSub1 = nextSub1;
    if (nextSub2 !== undefined) p.intake.loveSub2 = nextSub2;

    // Normalize to guarantee zero stale follow-up leakage
    const norm = global.SongLoveEngine.normalizeLoveStatus(p.intake);
    p.intake.loveStatus = norm.key === 'unspecified' ? '' : norm.key;
    p.intake.loveSub1 = norm.sub1;
    p.intake.loveSub2 = norm.sub2;
    p.intake.qLove = norm.legacyKey;
    uiState.includeLoveInOrderDm = !!norm.isUserStated;

    // Keep lastEasyReportData.p synced if distinct object
    if (global.lastEasyReportData && global.lastEasyReportData.p && global.lastEasyReportData.p !== p) {
      global.lastEasyReportData.p.intake = Object.assign({}, global.lastEasyReportData.p.intake || {}, {
        loveStatus: p.intake.loveStatus,
        loveSub1: p.intake.loveSub1,
        loveSub2: p.intake.loveSub2,
        qLove: p.intake.qLove
      });
    }

    // Sync sidebar form fields silently without rerunning full BaZi/ZiWei or resetting tarot quiz!
    const qLoveEl = document.getElementById('qLove');
    if (qLoveEl) qLoveEl.value = norm.legacyKey || '';
    const inLoveStatus = document.getElementById('inLoveStatus');
    if (inLoveStatus) inLoveStatus.value = p.intake.loveStatus || '';
    if (global.ritualState) global.ritualState.qLove = norm.legacyKey || '';

    // Refresh ONLY Love-dependent UI panels (Six Scrolls, Crossroads, 90D, VIP Book, Flow/BaZi Love) without touching 3D mounts or quiz!
    if (typeof global.refreshLoveDependentViewsOnly === 'function') {
      global.refreshLoveDependentViewsOnly();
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
      return `<button type="button" class="ss-st-pill${on ? ' active' : ''}" data-love-st="${k}" onclick="SongScrollsUI.updateInlineLoveIntake('${k}')">${esc(m.short)}</button>`;
    }).join('');

    let followHtml = '';
    if (activeMeta && activeMeta.q1 && st.isUserStated) {
      const q1Btns = activeMeta.q1.opts.map(o => {
        const active = (st.sub1 === o.val) || (!st.sub1 && !o.val);
        return `<button type="button" class="ss-sub-pill${active ? ' active' : ''}" data-love-sub1="${esc(o.val)}" onclick="SongScrollsUI.updateInlineLoveIntake(undefined, '${esc(o.val)}', undefined)">${esc(o.txt)}</button>`;
      }).join('');
      const q2Btns = activeMeta.q2 ? activeMeta.q2.opts.map(o => {
        const active = (st.sub2 === o.val) || (!st.sub2 && !o.val);
        return `<button type="button" class="ss-sub-pill${active ? ' active' : ''}" data-love-sub2="${esc(o.val)}" onclick="SongScrollsUI.updateInlineLoveIntake(undefined, undefined, '${esc(o.val)}')">${esc(o.txt)}</button>`;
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
      <div class="ss-status-drawer no-print" data-love-status-drawer="1">
        <div class="ss-st-head">
          <div>
            <strong>按你目前感情現況調整情境（可跳過・不影響命盤及修行牌分數）</strong>
            <div class="ss-st-sub">${st.isUserStated ? `目前已選：<b>${esc(st.label)}</b>（自述現況只調整觀察重點與做法，本命盤依據不變）` : '未指定現況：報告不會預設你係單身或已婚，只按本命結構中性說明。'}</div>
          </div>
          ${st.isUserStated ? `<button type="button" class="ss-clear-btn" data-love-clear="1" onclick="SongScrollsUI.updateInlineLoveIntake('')">清除重設</button>` : ''}
        </div>
        <div class="ss-st-pills">
          ${pills}
          <button type="button" class="ss-st-pill is-skip${!st.isUserStated ? ' active' : ''}" data-love-st="skip" onclick="SongScrollsUI.updateInlineLoveIntake('')">未確定／跳過</button>
        </div>
        ${followHtml}
      </div>
    `;
  }

  function buildActiveScrollDetailHtml(scrollObj, ctx) {
    const { p, bz, zw, thesis, loveModel, isPublic } = ctx;
    const m = scrollObj.meta;
    const a = scrollObj.answer;
    const isLove = m.key === 'love';
    const hasVipEngine = !isPublic && global.SongLoveVipEngine && typeof global.SongLoveVipEngine.assembleLoveEightQuestions === 'function';

    let html = `<div class="ss-detail-card" data-scroll-detail-anchor="1" data-active-scroll="${esc(m.key)}">
      <div class="ss-detail-head">
        <div>
          <div class="ss-detail-kicker">${esc(m.title)}卷 · ${esc(m.subtitle)}${uiState.confirmedOrderFocus === m.focusVal ? ' · <span class="ss-focus-chip">已設為命書深化重點</span>' : ''}</div>
          <h3 class="ss-detail-q">${esc(a.questionTitle)}</h3>
        </div>
        <button type="button" class="ss-close-scroll no-print" onclick="SongScrollsUI.selectScroll('')">收合此卷 ▴</button>
      </div>`;

    if (isLove) {
      html += buildInlineLoveStatusBarHtml(loveModel);
    }

    // Lead 1–2 sentences visible immediately!
    html += `<div class="ss-lead-box">${esc(a.lead)}</div>`;

    // Expandable full free answer (open by default for smooth reading; still toggleable!)
    html += `<details class="ss-free-details" open>
      <summary class="ss-free-sum">展開生活場景、可觀察行為、避雷提醒與對話做法</summary>
      <div class="ss-free-body">
        <p class="ss-scene-p">${esc(a.scene)}</p>
        <div class="ss-obs-block">
          <div class="ss-mini-lbl">可觀察行為與核對點</div>
          <ul>${(a.observables || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
        <div class="ss-duo-grid">
          <div class="ss-mini-card is-warn">
            <div class="ss-mini-lbl">最易踩中嘅地雷</div>
            <div>${esc(a.landmine)}</div>
          </div>
          <div class="ss-mini-card is-act">
            <div class="ss-mini-lbl">一句可開口嘅說話／具體做法</div>
            <div>${esc(a.actionLine)}</div>
          </div>
        </div>
        <div class="ss-win-note"><b>時間與節奏提示：</b>${esc(a.windowNote)}</div>
        <details class="ss-basis-details" data-basis-drawer="${esc(m.key)}">
          <summary>查看命理依據（對應真實盤面資料・區分傳統詮釋與自述）</summary>
          <ul class="ss-basis-list">${(a.basis || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>
          <div class="ss-basis-disc">說明：以上盤面依據取自你本次排盤之真實四柱、節氣與紫微宮位；行動與對話示例屬實用溝通練習，傳統命理推演僅作文化與自我反思參考。</div>
        </details>
      </div>
    </details>`;

    // VIP EDITION: render full Love 8-Questions OR deepened Non-Love chapter directly!
    if (hasVipEngine) {
      if (isLove) {
        const love8 = global.SongLoveVipEngine.assembleLoveEightQuestions(loveModel, p, bz, zw);
        html += global.SongLoveVipEngine.renderLoveEightQuestionsHtml(love8, { printExpanded: false });
      } else if (typeof global.SongLoveVipEngine.buildDynamicFocusBookHtml === 'function') {
        const book = global.SongLoveVipEngine.buildDynamicFocusBookHtml(m.key, p, bz, zw, thesis, loveModel, {
          getEffectiveStars: global.getEffectiveStars,
          buildAnnualSixDomains: global.buildAnnualSixDomains
        });
        // Extract just the deepened non-love section cleanly by building via focus key
        const tmp = document.createElement('div');
        tmp.innerHTML = book.html;
        const deepNode = tmp.querySelector(`[data-focus-deep="${m.key}"]`);
        if (deepNode) html += deepNode.outerHTML;
      }
    } else {
      // PUBLIC EDITION: Authentic locked TOC + 1-page fictional sample preview (for Love) + HK$128 order CTA
      const toc = LOCKED_TOC_BY_SCROLL[m.key] || [];
      html += `<div class="ss-locked-toc no-print" data-locked-toc="${esc(m.key)}">
        <div class="ss-toc-head">
          <strong>🔒 完整典藏命書 PDF（HK$128）此卷收錄目錄</strong>
          <span>全彩 A4 動態篇幅・核實付款後 24 小時內交付</span>
        </div>
        <ul class="ss-toc-list">${toc.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
        <div class="ss-toc-actions">
          ${isLove ? `<button type="button" class="btn btn-sub ss-sample-btn" data-open-sample="1" onclick="SongScrollsUI.openSampleBookPreviewModal()">📄 免費試閱一頁（虛構示範）</button>` : ''}
          <button type="button" class="btn btn-gold ss-order-btn" onclick="openOrderModal('personal')">📩 預約個人完整命書（HK$128）</button>
        </div>
      </div>`;
    }

    html += `</div>`;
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
        <span class="rmb-hint">${mode === 'life' ? '先睇白話六卷人生解答，隨時一鍵展開命理依據' : '顯示八字四柱、紫微十二宮、圖表與完整流年詳盤'}</span>
      </div>
    `;
  }

  function buildSixScrollsSectionHtml(ctx) {
    const SLE = global.SongLoveEngine;
    if (!SLE || !ctx || !ctx.p || !ctx.bz || !ctx.zw) return '';
    const bundle = SLE.buildSixScrollsFreeContent(ctx.p, ctx.bz, ctx.zw, ctx.thesis, ctx.loveModel, {
      top3M: ctx.top3M,
      low3M: ctx.low3M,
      sixDomains: ctx.sixDomains
    });
    const activeObj = uiState.activeScrollKey
      ? bundle.scrolls.find(s => s.meta.key === uiState.activeScrollKey)
      : null;

    const cardsHtml = bundle.scrolls.map(s => {
      const m = s.meta;
      const isSelected = uiState.activeScrollKey === m.key;
      const isPreferred = bundle.preferredKey && bundle.preferredKey === m.key;
      return `
        <button type="button" class="six-scroll-card${isSelected ? ' active' : ''}${isPreferred ? ' is-preferred' : ''}" data-scroll-card="${esc(m.key)}" aria-expanded="${isSelected ? 'true' : 'false'}" onclick="SongScrollsUI.selectScroll('${esc(m.key)}')">
          <div class="ssc-art">
            <img src="${esc(m.img)}" alt="${esc(m.title)}・${esc(m.subtitle)}" style="object-position:${esc(m.imgPos || '50% 42%')}" loading="lazy" decoding="async" onerror="this.style.display='none'">
            <div class="ssc-veil"></div>
            <span class="ssc-sub">${esc(m.subtitle)}</span>
            ${isPreferred ? '<span class="ssc-pref-tag">所選重點</span>' : ''}
          </div>
          <div class="ssc-body">
            <div class="ssc-title">${esc(m.title)}</div>
            <div class="ssc-q">${esc(s.answer.questionTitle)}</div>
            <div class="ssc-cta">${isSelected ? '展開閱讀中 ▾' : '免費睇第一問 →'}</div>
          </div>
        </button>
      `;
    }).join('');

    return `
      <section class="six-scrolls-wrap no-print" data-six-scrolls="1" data-reading-pane="life" aria-label="六卷人生解讀">
        <div class="six-scrolls-head">
          <div>
            <div class="six-scrolls-kicker">宋韻六卷・人生解惑</div>
            <h3>揀一卷先讀，每卷皆有一個免費完整白話解答</h3>
            <p class="six-scrolls-note">自由切換六卷只改變目前閱讀內容，不會暗中改動你的預約重點；每題均可展開核對真實命理依據。</p>
          </div>
        </div>
        <div class="six-scrolls-grid">
          ${cardsHtml}
        </div>
        ${activeObj ? buildActiveScrollDetailHtml(activeObj, ctx) : `<div class="ss-neutral-prompt">👆 點選上方任何一卷（例如「姻緣感情」或「事業前程」），即時展開免費完整解答與命理依據。</div>`}
      </section>
    `;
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
    root.setAttribute('aria-label', '個人典藏命書單頁試閱');
    root.addEventListener('click', ev => { if (ev.target === root) closeSampleBookPreviewModal(); });
    root.innerHTML = `
      <div class="order-modal-card love-sample-modal-card">
        <div class="love-sample-modal-top">
          <span>📜 單頁真實版面試閱（虛構個案）</span>
          <button type="button" class="ss-close-scroll" data-close-sample="1" onclick="SongScrollsUI.closeSampleBookPreviewModal()" aria-label="關閉試閱">✕ 關閉</button>
        </div>
        <div id="loveSampleModalBody"></div>
        <div class="love-sample-modal-cta">
          <button type="button" class="btn btn-gold" onclick="SongScrollsUI.closeSampleBookPreviewModal(); if(typeof openOrderModal==='function') openOrderModal('personal');">📩 預約個人完整命書 HK$128</button>
          <button type="button" class="btn btn-sub" onclick="SongScrollsUI.closeSampleBookPreviewModal()">返回繼續免費閱讀</button>
        </div>
      </div>
    `;
    document.body.appendChild(root);
    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && root.classList.contains('open')) closeSampleBookPreviewModal();
    });
    return root;
  }

  function openSampleBookPreviewModal() {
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
    uiState,
    getOrderFocusLabel,
    getAsOfYmd,
    initForAnalysis,
    getReadingMode,
    setReadingMode,
    getConfirmedOrderFocus,
    setConfirmedOrderFocus,
    getActiveScrollKey,
    selectScroll,
    updateInlineLoveIntake,
    buildModeSwitchBarHtml,
    buildSixScrollsSectionHtml,
    openSampleBookPreviewModal,
    closeSampleBookPreviewModal,
    parseOrderSummaryText
  };
})(typeof window !== 'undefined' ? window : globalThis);
