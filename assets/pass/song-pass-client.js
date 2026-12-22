(function (global) {
  'use strict';

  const PASS_STORAGE_KEY = 'songyun_pass_v1';
  const DEVICE_STORAGE_KEY = 'songyun_dev_v1';
  const CODE_RE = /^SY-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;

  const PKG_LABELS = {
    personal: '個人典藏互動命書',
    compat: '雙人全方位合盤典藏版',
    family: '情侶／家庭尊尚三合一套裝',
    zeday: '正統通勝擇日／起名精批'
  };

  const LOVE_LEGACY_KEY = {
    single: 'single',
    ambiguous: 'dating',
    dating: 'dating',
    considering_marriage: 'dating',
    married: 'married',
    reconciling: 'stuck',
    self_focus: 'career_first'
  };

  const AUTH_HARD_ERRORS = new Set([
    'PASS_REVOKED',
    'PASS_NOT_FOUND',
    'DEVICE_LIMIT_REACHED',
    'PACKAGE_NOT_AUTHORIZED',
    'INVALID_CODE_FORMAT'
  ]);

  let _activePass = null; // { code, passMeta, sections, liveLoveState }
  let _inMemoryDeviceId = '';
  let _busy = false;
  let _loveReqSeq = 0;

  function getApiBase() {
    try {
      if (typeof window !== 'undefined' && window.location) {
        const host = window.location.hostname || '';
        if (host.endsWith('github.io')) return 'https://songyundestiny.com';
      }
    } catch (_) {}
    return '';
  }

  function getOrCreateDeviceId() {
    if (_inMemoryDeviceId) return _inMemoryDeviceId;
    try {
      const existing = localStorage.getItem(DEVICE_STORAGE_KEY);
      if (existing && /^[a-zA-Z0-9_-]{12,64}$/.test(existing)) {
        _inMemoryDeviceId = existing;
        return existing;
      }
    } catch (_) {}
    let rnd = '';
    try {
      const arr = new Uint8Array(12);
      (global.crypto || window.crypto).getRandomValues(arr);
      rnd = Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
    } catch (_) {
      rnd = (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 24);
    }
    const id = 'dev_' + rnd;
    _inMemoryDeviceId = id;
    try { localStorage.setItem(DEVICE_STORAGE_KEY, id); } catch (_) {}
    return id;
  }

  function normalizeCode(raw) {
    return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  function chartFingerprint(c) {
    if (!c) return '';
    return [
      c.gender === 'F' ? 'F' : 'M',
      Number(c.y), Number(c.m), Number(c.d), Number(c.hr), Number(c.mn || 0),
      c.useTrueSolar !== false ? '1' : '0',
      Number.isFinite(Number(c.lon)) ? Number(c.lon).toFixed(2) : '114.17',
      String(c.tz || 'Asia/Hong_Kong')
    ].join('|');
  }

  function getActiveChartMeta() {
    if (!_activePass || !_activePass.passMeta) return null;
    const pm = _activePass.passMeta;
    return pm.personSlot === 'B' && pm.chartB ? pm.chartB : pm.chartA;
  }

  function getActiveChartFingerprint() {
    if (!_activePass || !_activePass.passMeta) return '';
    const pm = _activePass.passMeta;
    return pm.personSlot === 'B' && pm.chartBFingerprint ? pm.chartBFingerprint : pm.chartAFingerprint;
  }

  function hasCapability(cap) {
    return !!(_activePass && _activePass.passMeta && _activePass.passMeta.capabilities && _activePass.passMeta.capabilities[cap]);
  }

  function isViewingLockedChart(p) {
    if (!_activePass || !_activePass.passMeta) return false;
    const targetP = p || (typeof currentResult !== 'undefined' && currentResult ? currentResult.p : null);
    if (!targetP) return false;
    return chartFingerprint(targetP) === getActiveChartFingerprint();
  }

  function isUnlockedForCurrentChart(cap, p) {
    return hasCapability(cap) && isViewingLockedChart(p);
  }

  function getActivePass() {
    return _activePass;
  }

  function getUnlockedSection(key) {
    return _activePass && _activePass.sections ? _activePass.sections[key] : null;
  }

  async function callUnlockApi(payload, opts = {}) {
    const base = getApiBase();
    const timeoutMs = Number(opts.timeoutMs || (typeof window !== 'undefined' && window.__SONG_UNLOCK_TIMEOUT_MS) || 18000);
    const hasAbort = typeof AbortController !== 'undefined';
    const ctrl = hasAbort ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;

    let res;
    try {
      res = await fetch(`${base}/api/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({
          ...payload,
          deviceId: getOrCreateDeviceId()
        })
      });
    } catch (netErr) {
      const err = new Error(netErr && netErr.name === 'AbortError' ? '請求逾時' : '網絡連線中斷');
      err.code = netErr && netErr.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR';
      err.transient = true;
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }

    const data = await res.json().catch(() => ({ ok: false, error: 'BAD_RESPONSE', message: '伺服器回應格式異常' }));
    if (!res.ok || !data.ok) {
      const code = data.error || `HTTP_${res.status}`;
      const err = new Error(data.message || code || '驗證失敗');
      err.code = code;
      err.status = res.status;
      err.transient = !AUTH_HARD_ERRORS.has(code) && (res.status >= 500 || res.status === 0 || code === 'BAD_RESPONSE');
      throw err;
    }
    return data;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function populateFormAndRunLockedChart(chart, focusKey) {
    if (!chart) return;
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
    setVal('inName', chart.name || '命主');
    setVal('inGender', chart.gender === 'F' ? 'F' : 'M');
    setVal('inCalType', 'solar');
    if (typeof toggleCalType === 'function') toggleCalType();
    setVal('inYear', chart.y);
    setVal('inMonth', chart.m);
    setVal('inDay', chart.d);
    if (document.getElementById('inTimeMode')) {
      setVal('inTimeMode', 'exact');
      if (typeof toggleTimeMode === 'function') toggleTimeMode();
    }
    setVal('inTime', `${String(chart.hr).padStart(2, '0')}:${String(chart.mn || 0).padStart(2, '0')}`);
    setVal('inLon', Number.isFinite(Number(chart.lon)) ? chart.lon : 114.17);
    if (document.getElementById('inTz')) setVal('inTz', chart.tz || 'Asia/Hong_Kong');
    const tst = document.getElementById('inTrueSolar');
    if (tst) tst.checked = chart.useTrueSolar !== false;
    setVal('inFlowYear', chart.flowYear || 2027);
    if (focusKey && document.getElementById('qFocus')) setVal('qFocus', focusKey);

    const ls = chart.loveStatus || '';
    const s1 = ls ? (chart.loveSub1 || '') : '';
    const s2 = ls ? (chart.loveSub2 || '') : '';
    const qLove = LOVE_LEGACY_KEY[ls] || '';
    if (document.getElementById('inLoveStatus')) setVal('inLoveStatus', ls);
    if (document.getElementById('qLove')) setVal('qLove', qLove);
    if (typeof ritualState !== 'undefined' && ritualState) {
      ritualState.loveStatus = ls;
      ritualState.loveSub1 = s1;
      ritualState.loveSub2 = s2;
      ritualState.qLove = qLove;
    }
    if (typeof syncProToRitualForm === 'function') syncProToRitualForm();

    const pPayload = {
      name: chart.name || '命主',
      gender: chart.gender === 'F' ? 'F' : 'M',
      y: Number(chart.y),
      m: Number(chart.m),
      d: Number(chart.d),
      hr: Number(chart.hr),
      mn: Number(chart.mn || 0),
      lon: Number.isFinite(Number(chart.lon)) ? Number(chart.lon) : 114.17,
      tz: chart.tz || 'Asia/Hong_Kong',
      useTrueSolar: chart.useTrueSolar !== false,
      flowYear: Number(chart.flowYear) || 2027,
      asOf: (typeof chart.asOf === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(chart.asOf)) ? chart.asOf : undefined,
      intake: {
        qFocus: focusKey || 'all',
        loveStatus: ls,
        loveSub1: s1,
        loveSub2: s2,
        qLove
      }
    };

    if (typeof runAnalysis === 'function') {
      runAnalysis(pPayload);
    }
    if (typeof enterProMode === 'function') {
      const targetTab = (!hasCapability('personal') && hasCapability('compat'))
        ? 't-compat'
        : (!hasCapability('personal') && hasCapability('zeday'))
          ? 't-zeday'
          : 't-easy';
      enterProMode(targetTab, false);
    }
    applyUnlockedDomNow();
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setTimeout(() => {
        const tabsEl = document.querySelector('.tabs');
        if (tabsEl && typeof tabsEl.scrollIntoView === 'function') {
          tabsEl.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
      }, 120);
    }
  }

  function syncLockedTabIcons() {
    const personalUnlocked = isUnlockedForCurrentChart('personal');
    const zedayUnlocked = isUnlockedForCurrentChart('zeday');
    const compatUnlocked = hasCapability('compat');
    const anyDetailUnlocked = personalUnlocked || zedayUnlocked;

    const compatTab = document.querySelector('.tabs .tab[data-tab="t-compat"]');
    if (compatTab) compatTab.textContent = compatUnlocked ? '💞 雙人合盤 🔓' : '💞 雙人合盤 🔒';

    const detailTab = document.querySelector('.tabs .tab[data-tab="t-bazi"]');
    if (detailTab) detailTab.textContent = anyDetailUnlocked ? '📜 完整詳批 🔓' : '📜 完整詳批 🔒';

    const subMap = {
      't-bazi':  personalUnlocked ? '📜 八字 🔓' : '📜 八字 🔒',
      't-ziwei': personalUnlocked ? '🌟 紫微斗數 🔓' : '🌟 紫微斗數 🔒',
      't-flow':  personalUnlocked ? '📅 流年流月 🔓' : '📅 流年流月 🔒',
      't-zeday': zedayUnlocked ? '🗓️ 擇日・太歲・改名 🔓' : '🗓️ 擇日・太歲・改名 🔒'
    };
    Object.entries(subMap).forEach(([k, txt]) => {
      const btn = document.querySelector(`#lockedSubBar .locked-subpill[data-subtab="${k}"]`);
      if (btn) btn.textContent = txt;
    });
  }

  function syncAction90UnlockedCheckmarks(containerEl) {
    if (!containerEl || typeof loadAction90State !== 'function') return;
    const st = loadAction90State();
    let done = 0;
    const cards = containerEl.querySelectorAll('.a90-card');
    cards.forEach(card => {
      const btn = card.querySelector('.a90-check-btn');
      if (!btn) return;
      const m = (btn.getAttribute('onclick') || '').match(/toggleAction90Check\('([^']+)'\)/);
      const cid = m ? m[1] : '';
      const checked = !!(cid && st[cid]);
      card.classList.toggle('checked', checked);
      btn.textContent = checked ? '✅ 已完成本月打卡（再撳可取消）' : '⬜ 標記本月破局行動已打卡';
      if (checked) done++;
    });
    const pill = containerEl.querySelector('.a90-section > div:first-child .pill');
    if (pill && cards.length === 3) {
      pill.textContent = `進度：已完成 ${done} / 3 個月`;
      pill.classList.toggle('p-gg', done === 3);
      pill.classList.toggle('p-y', done !== 3);
    }
  }

  function applyUnlockedDomNow() {
    renderStatusBar();
    syncLockedTabIcons();

    const vb = document.getElementById('songUnlockedBookHost');
    const vbBanner = document.getElementById('songUnlockedBookBanner');
    const personalUnlocked = isUnlockedForCurrentChart('personal');

    if (!personalUnlocked) {
      if (vb) { vb.innerHTML = ''; vb.style.display = 'none'; }
      if (vbBanner) { vbBanner.innerHTML = ''; vbBanner.style.display = 'none'; }
    }

    if (!_activePass || !_activePass.passMeta) return;
    const pm = _activePass.passMeta;
    const sec = _activePass.sections || {};

    if (personalUnlocked && sec.personal) {
      const pSec = sec.personal;
      const tb = document.getElementById('t-bazi');
      if (tb && pSec.baziHtml) tb.innerHTML = pSec.baziHtml;
      const tz = document.getElementById('t-ziwei');
      if (tz && pSec.ziweiHtml) tz.innerHTML = pSec.ziweiHtml;
      const tf = document.getElementById('t-flow');
      if (tf && pSec.flowHtml) tf.innerHTML = pSec.flowHtml;

      // P1-03: Inject server-rendered full 3-stage 90-day cards into both easy & ritual hosts
      if (pSec.action90Html) {
        ['easyAction90Host', 'ritualAction90Host'].forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.innerHTML = pSec.action90Html;
            syncAction90UnlockedCheckmarks(el);
          }
        });
      }

      // P1-01: Keep unlocked focus book directly visible in BOTH life and pro reading modes!
      const coverMeta = pSec.coverMeta || { title: '個人典藏命書', subtitle: '正統子平八字 × 紫微斗數' };
      if (vb && pSec.vipFocusBookHtml) {
        vb.classList.remove('is-mode-hidden');
        vb.innerHTML = pSec.vipFocusBookHtml;
        vb.style.display = 'block';
      }
      if (vbBanner) {
        vbBanner.style.display = 'block';
        vbBanner.innerHTML = `
          <div style="margin:14px 0 10px;padding:12px 15px;background:linear-gradient(135deg,#fcf7ea,#f3e7cb);border:1.5px solid #c9a864;border-radius:11px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div style="font-size:0.86rem;color:#2c2214;line-height:1.55;">
              <div style="font-weight:800;color:#1e3f3b;font-size:0.95rem;">🔓 已啟封專屬完整互動命書 · ${escapeHtml(coverMeta.title)}</div>
              <div style="font-size:0.8rem;color:#5d4f39;">已直接展開你所購完整深度專卷（毋須切換模式）；亦可隨時點擊頂部頁籤檢視八字大運、紫微十二宮及十二流月。</div>
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="btn btn-gold" data-unlocked-full-pdf-btn="1" style="width:auto;padding:7px 14px;font-size:0.82rem;" onclick="downloadPdfReport('full')">📄 下載完整 A4 典藏命書 PDF</button>
              <button type="button" class="btn btn-sub" style="padding:6px 11px;font-size:0.8rem;" onclick="enterProMode('t-bazi', false)">📜 八字・紫微・流月詳盤</button>
            </div>
          </div>`;
      }

      // Update Song-Book A4 cover metadata
      const ct = document.querySelector('#t-easy .print-cover-title');
      if (ct) ct.textContent = coverMeta.title;
      const cs = document.querySelector('#t-easy .print-cover-sub');
      if (cs) cs.textContent = coverMeta.subtitle;
      const cv = document.getElementById('pubPrintCoverVer');
      if (cv) cv.textContent = coverMeta.title;
      const cAsOf = document.getElementById('pubPrintCoverAsOf');
      if (cAsOf && pSec.asOfYmd) cAsOf.textContent = pSec.asOfYmd;
    }

    if (hasCapability('compat') && sec.compat && pm.chartA && pm.chartB) {
      const co = document.getElementById('compatOut');
      if (co && sec.compat.compatHtml) {
        const rel = sec.compat.relType || pm.compatRelType || 'love';
        const switcher = `
          <div class="alert-card good no-print" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div><b>🔓 已啟封雙人合盤典藏報告：</b>${escapeHtml(pm.chartA.name)} × ${escapeHtml(pm.chartB.name)}（${sec.compat.flowYear || pm.chartA.flowYear} 年）</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <select id="unlockedCompatRelSel" onchange="SongPassClient.switchCompatRelType(this.value)" style="padding:5px 9px;border-radius:7px;border:1px solid #cbb07a;background:#fffdf7;font-size:0.82rem;">
                <option value="love" ${rel==='love'?'selected':''}>❤️ 曖昧／拍拖評估</option>
                <option value="married" ${rel==='married'?'selected':''}>💍 已婚／長期伴侶保養說明書</option>
                <option value="biz" ${rel==='biz'?'selected':''}>🤝 商業合夥／工作拍檔</option>
                <option value="family" ${rel==='family'?'selected':''}>🏠 父母子女／家人</option>
                <option value="friend" ${rel==='friend'?'selected':''}>☕ 密友／一般人際</option>
              </select>
              <button type="button" class="btn btn-gold" style="width:auto;padding:6px 12px;font-size:0.8rem;" onclick="downloadPdfReport('compat')">📄 匯出雙人合盤 PDF</button>
            </div>
          </div>`;
        co.innerHTML = switcher + sec.compat.compatHtml;
        if (typeof lastCompatReportData !== 'undefined') {
          lastCompatReportData = { pA: pm.chartA, pB: pm.chartB, relType: rel, relLabel: rel, flowYear: sec.compat.flowYear || pm.chartA.flowYear };
        }
      }
    }

    if (isUnlockedForCurrentChart('zeday') && sec.zeday) {
      const host = document.getElementById('t-zeday');
      if (host && sec.zeday.zedayShellHtml) {
        host.innerHTML = sec.zeday.zedayShellHtml;
        const sc = document.getElementById('zeScanOut');
        if (sc && sec.zeday.zeScanHtml) sc.innerHTML = sec.zeday.zeScanHtml;
        const ng = document.getElementById('nmGuideDynamicHost');
        if (ng && sec.zeday.namingHtml) ng.innerHTML = sec.zeday.namingHtml;
        const ph = document.getElementById('nmParentsHarmonyOut');
        if (ph && sec.zeday.parentsHarmonyHtml) ph.innerHTML = sec.zeday.parentsHarmonyHtml;
      }
    }
  }

  function renderStatusBar() {
    let bar = document.getElementById('songPassStatusBar');
    if (!_activePass || !_activePass.passMeta) {
      if (bar) bar.style.display = 'none';
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'songPassStatusBar';
      bar.className = 'no-print';
      const anchor = document.querySelector('header') || document.body.firstChild;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      else document.body.prepend(bar);
    }

    const pm = _activePass.passMeta;
    const pkgName = PKG_LABELS[pm.pkg] || pm.pkg;
    const curChart = getActiveChartMeta();
    const onLocked = isViewingLockedChart();

    if (onLocked || (!hasCapability('personal') && (hasCapability('compat') || hasCapability('zeday')))) {
      const familyToggle = (pm.capabilities.familyB && pm.chartB) ? `
        <span style="display:inline-flex;gap:4px;align-items:center;">
          <button type="button" class="btn ${pm.personSlot!=='B'?'btn-gold':'btn-sub'}" style="width:auto;padding:4px 10px;font-size:0.76rem;" onclick="SongPassClient.switchFamilyPerson('A')">甲方：${escapeHtml(pm.chartA.name)}</button>
          <button type="button" class="btn ${pm.personSlot==='B'?'btn-gold':'btn-sub'}" style="width:auto;padding:4px 10px;font-size:0.76rem;" onclick="SongPassClient.switchFamilyPerson('B')">乙方：${escapeHtml(pm.chartB.name)}</button>
        </span>` : '';
      const quickPdf = hasCapability('personal')
        ? `<button type="button" class="btn btn-gold" data-unlocked-full-pdf-btn="1" style="width:auto;padding:5px 11px;font-size:0.76rem;" onclick="downloadPdfReport('full')">📄 下載完整 A4 PDF</button>`
        : (hasCapability('compat')
          ? `<button type="button" class="btn btn-gold" style="width:auto;padding:5px 11px;font-size:0.76rem;" onclick="enterProMode('t-compat', false)">💞 查看已啟封合盤</button>`
          : `<button type="button" class="btn btn-gold" style="width:auto;padding:5px 11px;font-size:0.76rem;" onclick="enterProMode('t-zeday', false)">🗓️ 查看已啟封擇日／起名</button>`);

      bar.style.display = 'block';
      bar.innerHTML = `
        <div style="max-width:1280px;margin:8px auto 0;padding:9px 14px;background:linear-gradient(135deg,#fcf7ea,#f4ead1);border:1.5px solid #c9a864;border-radius:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:0.82rem;color:#2c2214;">
          <div>
            <b>🏛️ 已啟封專屬互動命書</b> · <span>${escapeHtml(curChart ? curChart.name : pm.chartA.name)}</span> ·
            <span style="color:#7b5816;font-weight:700;">${escapeHtml(pkgName)}</span> ·
            <span style="color:#6b6252;font-size:0.76rem;">代碼 ${escapeHtml(pm.code)}（裝置 ${pm.devicesUsed}/${pm.maxDevices}）</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            ${familyToggle}
            ${quickPdf}
            <button type="button" class="btn btn-sub" style="padding:5px 10px;font-size:0.76rem;" onclick="SongPassClient.openPassModal()">🔑 通行碼</button>
          </div>
        </div>`;
    } else {
      bar.style.display = 'block';
      bar.innerHTML = `
        <div style="max-width:1280px;margin:8px auto 0;padding:9px 14px;background:#fff8e8;border:1.5px solid #d59b3a;border-radius:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:0.82rem;color:#5a3b08;">
          <div>⚠️ <b>目前正瀏覽其他生辰（免費體驗模式）</b>：你的通行碼（${escapeHtml(pm.code)}）專屬鎖定【${escapeHtml(curChart ? curChart.name : pm.chartA.name)}】，隨時可一鍵切回！</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="btn btn-gold" style="width:auto;padding:5px 12px;font-size:0.78rem;" onclick="SongPassClient.returnToLockedChart()">↩️ 切回已啟封專屬命盤</button>
            <button type="button" class="btn btn-sub" style="padding:5px 10px;font-size:0.76rem;" onclick="SongPassClient.openPassModal()">管理</button>
          </div>
        </div>`;
    }
  }

  async function unlockWithCode(rawCode, opts = {}) {
    const code = normalizeCode(rawCode);
    if (!CODE_RE.test(code)) {
      throw new Error('通行碼格式應為 SY-XXXX-XXXX，請檢查有否漏字或空格。');
    }
    if (_busy) return null;
    _busy = true;
    try {
      const data = await callUnlockApi({
        code,
        action: 'init',
        personSlot: opts.personSlot || 'A',
        focusKey: opts.focusKey || undefined
      });
      const activeChart = (data.passMeta.personSlot === 'B' && data.passMeta.chartB) ? data.passMeta.chartB : data.passMeta.chartA;
      _activePass = {
        code: data.passMeta.code,
        passMeta: data.passMeta,
        sections: data.sections || {},
        liveLoveState: {
          loveUpdated: false,
          loveStatus: (activeChart && activeChart.loveStatus) || '',
          loveSub1: (activeChart && activeChart.loveSub1) || '',
          loveSub2: (activeChart && activeChart.loveSub2) || ''
        }
      };
      try {
        localStorage.setItem(PASS_STORAGE_KEY, JSON.stringify({ code: data.passMeta.code }));
      } catch (_) {}
      const targetChart = getActiveChartMeta();
      populateFormAndRunLockedChart(targetChart, data.passMeta.focusKey);
      return data;
    } finally {
      _busy = false;
    }
  }

  async function switchFamilyPerson(slot) {
    if (!_activePass || !hasCapability('familyB')) return;
    await unlockWithCode(_activePass.code, { personSlot: slot === 'B' ? 'B' : 'A' });
  }

  function returnToLockedChart() {
    if (!_activePass) return;
    const chart = getActiveChartMeta();
    const live = _activePass.liveLoveState;
    const effectiveChart = (live && live.loveUpdated)
      ? { ...chart, loveStatus: live.loveStatus, loveSub1: live.loveSub1, loveSub2: live.loveSub2 }
      : chart;
    populateFormAndRunLockedChart(effectiveChart, _activePass.passMeta.focusKey);
  }

  async function refreshLoveInteractive(loveStatus, loveSub1, loveSub2, focusKey) {
    if (!isUnlockedForCurrentChart('personal')) return;
    const seq = ++_loveReqSeq;
    const nextLs = loveStatus || '';
    const nextS1 = nextLs ? (loveSub1 || '') : '';
    const nextS2 = nextLs ? (loveSub2 || '') : '';
    _activePass.liveLoveState = {
      loveUpdated: true,
      loveStatus: nextLs,
      loveSub1: nextS1,
      loveSub2: nextS2
    };
    const vb = document.getElementById('songUnlockedBookHost');
    if (vb) vb.style.opacity = '0.65';
    try {
      const data = await callUnlockApi({
        code: _activePass.code,
        action: 'love_refresh',
        personSlot: _activePass.passMeta.personSlot || 'A',
        focusKey: focusKey || _activePass.passMeta.focusKey || 'all',
        loveUpdated: true,
        loveStatus: nextLs,
        loveSub1: nextS1,
        loveSub2: nextS2
      });
      if (seq !== _loveReqSeq) return;
      _activePass.sections.personal = {
        ...(_activePass.sections.personal || {}),
        ...(data.sections.personal || {})
      };
      if (vb && data.sections.personal?.vipFocusBookHtml) {
        vb.innerHTML = data.sections.personal.vipFocusBookHtml;
      }
      if (data.sections.personal?.action90Html) {
        ['easyAction90Host', 'ritualAction90Host'].forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.innerHTML = data.sections.personal.action90Html;
            syncAction90UnlockedCheckmarks(el);
          }
        });
      }
      const tb = document.getElementById('t-bazi');
      if (tb && data.sections.personal?.baziHtml) tb.innerHTML = data.sections.personal.baziHtml;
      const tf = document.getElementById('t-flow');
      if (tf && data.sections.personal?.flowHtml) tf.innerHTML = data.sections.personal.flowHtml;
    } catch (e) {
      console.warn('SongPassClient love_refresh failed:', e.message);
    } finally {
      if (vb) vb.style.opacity = '1';
    }
  }

  // P0-03: Strict structural completeness validator for full paid A4 print payload
  function validatePrintFullPayload(pf, expected = {}) {
    if (!pf || typeof pf !== 'object') {
      return { ok: false, reason: 'EMPTY_PAYLOAD' };
    }
    if (expected.personFp && pf.chartFingerprint && pf.chartFingerprint !== expected.personFp) {
      return { ok: false, reason: 'CHART_MISMATCH' };
    }
    const rawFocus = String(expected.focusKey || pf.focusKey || 'all').trim();
    const mappedFocus = rawFocus === 'health' ? 'personality' : (['love', 'career', 'wealth', 'family', 'personality', 'annual', 'all'].includes(rawFocus) ? rawFocus : 'all');

    const parseDom = (html) => {
      if (typeof html !== 'string' || html.trim().length < 200) return null;
      const d = document.createElement('div');
      d.innerHTML = html;
      return d;
    };

    const hasForbiddenLock = (html) => {
      if (!html) return true;
      return html.includes('lock-gate-card') || html.includes('24 小時內交付') || html.includes('openOrderModal');
    };

    // 1. Dynamic Focus Book & Expanded Love 8Q + Basis check
    const bookDom = parseDom(pf.vipFocusBookHtml);
    if (!bookDom || hasForbiddenLock(pf.vipFocusBookHtml)) {
      return { ok: false, reason: 'BOOK_MISSING_OR_LOCKED' };
    }
    if (!bookDom.querySelector('[data-dynamic-book="1"]') || !bookDom.querySelector('.vip-book-banner')) {
      return { ok: false, reason: 'BOOK_WRAPPER_MISSING' };
    }
    const loveWrap = bookDom.querySelector('[data-vip-love8="1"]');
    if (!loveWrap) {
      return { ok: false, reason: 'LOVE8_MISSING' };
    }
    const qCards = Array.from(loveWrap.querySelectorAll('section.vip-l8-card[data-l8-q]'));
    const qNums = new Set(qCards.map(el => el.getAttribute('data-l8-q')));
    for (let q = 1; q <= 8; q++) {
      if (!qNums.has(String(q))) return { ok: false, reason: `LOVE_Q${q}_MISSING` };
    }
    const printBasisCount = loveWrap.querySelectorAll('.vip-l8-basis.is-print-basis .vip-l8-basis-box').length;
    if (printBasisCount < 8) {
      return { ok: false, reason: `LOVE_BASIS_INCOMPLETE_${printBasisCount}` };
    }
    if (loveWrap.querySelectorAll('details.vip-l8-body-details').length > 0) {
      return { ok: false, reason: 'LOVE_NOT_PRINT_EXPANDED' };
    }
    if (loveWrap.querySelectorAll('.vip-l8-year-card').length < 5) {
      return { ok: false, reason: 'LOVE_5YR_INCOMPLETE' };
    }
    if (loveWrap.querySelectorAll('.vip-l8-mcards .vip-l8-mcard').length < 12) {
      return { ok: false, reason: 'LOVE_12M_INCOMPLETE' };
    }
    if (loveWrap.querySelectorAll('.vip-l8-90d-card').length < 3) {
      return { ok: false, reason: 'LOVE_90D_INCOMPLETE' };
    }
    if (!bookDom.querySelector('.vip-other-scrolls-sec')) {
      return { ok: false, reason: 'OTHER_SCROLLS_MISSING' };
    }
    if (mappedFocus !== 'love' && mappedFocus !== 'all') {
      const deepSec = bookDom.querySelector(`[data-focus-deep="${mappedFocus}"]`);
      if (!deepSec || deepSec.querySelectorAll('.vip-fd-card').length < 1) {
        return { ok: false, reason: `FOCUS_DEEP_${mappedFocus}_MISSING` };
      }
    }

    // 2. General 90-Day Action Cards (3 real unlocked stages, zero paid lock)
    const a90Dom = parseDom(pf.action90Html);
    if (!a90Dom || hasForbiddenLock(pf.action90Html) || pf.action90Html.includes('🔒')) {
      return { ok: false, reason: 'ACTION90_MISSING_OR_LOCKED' };
    }
    if (a90Dom.querySelectorAll('.a90-card').length !== 3) {
      return { ok: false, reason: 'ACTION90_STAGE_COUNT_INVALID' };
    }

    // 3. BaZi + DaYun chapter
    const baziDom = parseDom(pf.baziHtml);
    if (!baziDom || hasForbiddenLock(pf.baziHtml) || !baziDom.querySelector('.pillars-grid') || !baziDom.querySelector('.dayun-section')) {
      return { ok: false, reason: 'BAZI_CHAPTER_INCOMPLETE' };
    }

    // 4. ZiWei 12 Palaces chapter
    const ziweiDom = parseDom(pf.ziweiHtml);
    if (!ziweiDom || hasForbiddenLock(pf.ziweiHtml) || !ziweiDom.querySelector('.zw-grid')) {
      return { ok: false, reason: 'ZIWEI_CHAPTER_INCOMPLETE' };
    }

    // 5. Annual Flow + 12 Solar Months print cards
    const flowDom = parseDom(pf.flowHtml);
    if (!flowDom || hasForbiddenLock(pf.flowHtml) || flowDom.querySelectorAll('.flow-months-print-cards .flow-mcard').length !== 12) {
      return { ok: false, reason: 'FLOW_12M_INCOMPLETE' };
    }

    return { ok: true, reason: 'READY' };
  }

  async function fetchPrintFullHtml(loveStatus, loveSub1, loveSub2, focusKey) {
    if (!isUnlockedForCurrentChart('personal')) {
      const err = new Error('此命盤尚未解鎖個人完整典藏命書。');
      err.code = 'NOT_UNLOCKED';
      err.transient = false;
      throw err;
    }
    const live = _activePass.liveLoveState || { loveUpdated: false };
    const reqPayload = {
      code: _activePass.code,
      action: 'print_full',
      personSlot: _activePass.passMeta.personSlot || 'A',
      focusKey: focusKey || _activePass.passMeta.focusKey || 'all'
    };
    if (live.loveUpdated) {
      reqPayload.loveUpdated = true;
      reqPayload.loveStatus = live.loveStatus || '';
      reqPayload.loveSub1 = live.loveSub1 || '';
      reqPayload.loveSub2 = live.loveSub2 || '';
    }
    const data = await callUnlockApi(reqPayload);
    return data.sections?.personal || null;
  }

  async function switchCompatRelType(relType) {
    if (!_activePass || !hasCapability('compat')) return;
    const co = document.getElementById('compatOut');
    if (co) co.style.opacity = '0.65';
    try {
      const data = await callUnlockApi({
        code: _activePass.code,
        action: 'compat',
        relType
      });
      _activePass.sections.compat = data.sections.compat;
      applyUnlockedDomNow();
    } catch (e) {
      alert('⚠️ 切換合盤場景失敗：' + e.message);
    } finally {
      if (co) co.style.opacity = '1';
    }
  }

  async function refreshZeDayScan() {
    if (!isUnlockedForCurrentChart('zeday')) return;
    const out = document.getElementById('zeScanOut');
    if (out) out.style.opacity = '0.6';
    try {
      const data = await callUnlockApi({
        code: _activePass.code,
        action: 'zeday_scan',
        personSlot: _activePass.passMeta.personSlot || 'A',
        eventKey: document.getElementById('zeEventSel')?.value || 'huanshen',
        startDate: document.getElementById('zeStartDate')?.value || '',
        spanDays: Number(document.getElementById('zeSpanDays')?.value || 60),
        compZhi: Number(document.getElementById('zeCompZhi')?.value ?? -1)
      });
      if (_activePass.sections.zeday) _activePass.sections.zeday.zeScanHtml = data.sections.zeday.zeScanHtml;
      if (out && data.sections.zeday?.zeScanHtml) out.innerHTML = data.sections.zeday.zeScanHtml;
    } catch (e) {
      if (out) out.innerHTML = `<div class="alert-card warn">⚠️ 掃描擇日失敗：${escapeHtml(e.message)}</div>`;
    } finally {
      if (out) out.style.opacity = '1';
    }
  }

  async function refreshNamingGuide() {
    if (!isUnlockedForCurrentChart('zeday')) return;
    const host = document.getElementById('nmGuideDynamicHost');
    if (host) host.style.opacity = '0.6';
    try {
      const mode = typeof activeNamingTargetMode !== 'undefined' ? activeNamingTargetMode : 'adult';
      const data = await callUnlockApi({
        code: _activePass.code,
        action: 'naming_refresh',
        personSlot: _activePass.passMeta.personSlot || 'A',
        namingMode: mode,
        babyStatus: document.getElementById('nmBabyStatus')?.value || 'born',
        dueYear: Number(document.getElementById('nmDueYear')?.value || 2027),
        dueMonth: Number(document.getElementById('nmDueMonth')?.value || 1),
        dadSel: document.getElementById('nmDadSel')?.value || '',
        momSel: document.getElementById('nmMomSel')?.value || ''
      });
      if (host && data.sections.zeday?.namingHtml) host.innerHTML = data.sections.zeday.namingHtml;
      const ph = document.getElementById('nmParentsHarmonyOut');
      if (ph && data.sections.zeday?.parentsHarmonyHtml !== undefined) ph.innerHTML = data.sections.zeday.parentsHarmonyHtml;
    } catch (e) {
      if (host) host.innerHTML = `<div class="alert-card warn">⚠️ 載入起名指南失敗：${escapeHtml(e.message)}</div>`;
    } finally {
      if (host) host.style.opacity = '1';
    }
  }

  function logoutPass() {
    _activePass = null;
    try { localStorage.removeItem(PASS_STORAGE_KEY); } catch (_) {}
    renderStatusBar();
    syncLockedTabIcons();
    closePassModal();
    if (typeof currentResult !== 'undefined' && currentResult && currentResult.p && typeof runAnalysis === 'function') {
      runAnalysis(currentResult.p);
    }
  }

  function ensurePassModalRoot() {
    let root = document.getElementById('songPassModalRoot');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'songPassModalRoot';
    root.className = 'order-modal-backdrop no-print';
    root.onclick = (e) => { if (e.target === root) closePassModal(); };
    root.innerHTML = `
      <div class="order-modal-card" style="max-width:460px;">
        <button type="button" class="order-modal-close" onclick="SongPassClient.closePassModal()" aria-label="關閉">✕</button>
        <div id="songPassModalBody"></div>
      </div>`;
    document.body.appendChild(root);
    return root;
  }

  function openPassModal(prefillCode = '') {
    const root = ensurePassModalRoot();
    const body = document.getElementById('songPassModalBody');
    const pm = _activePass ? _activePass.passMeta : null;
    const isGhPages = typeof window !== 'undefined' && (window.location.hostname || '').endsWith('github.io');
    body.innerHTML = `
      <div style="font-size:0.76rem;font-weight:700;color:#9a6e14;letter-spacing:1px;">🏛️ 玄機合參・宋韻命格館</div>
      <h3 style="margin:4px 0 8px;font-family:'Noto Serif TC','Songti TC',serif;font-size:1.18rem;color:#221b11;">🔑 啟封專屬互動命書通行碼</h3>
      ${pm ? `
        <div class="alert-card good" style="margin-bottom:10px;font-size:0.84rem;">
          <b>✅ 目前已啟封：</b>${escapeHtml(pm.chartA.name)}（${escapeHtml(PKG_LABELS[pm.pkg] || pm.pkg)}）<br>
          代碼：<code>${escapeHtml(pm.code)}</code> ｜ 已用裝置：${pm.devicesUsed}/${pm.maxDevices}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <button type="button" class="btn btn-gold" style="width:auto;padding:8px 14px;font-size:0.84rem;" onclick="SongPassClient.returnToLockedChart(); SongPassClient.closePassModal();">↩️ 返回已啟封命盤</button>
          <button type="button" class="btn btn-sub" style="padding:8px 14px;font-size:0.84rem;" onclick="SongPassClient.logoutPass()">🚪 登出此裝置通行碼</button>
        </div>
      ` : ''}
      ${isGhPages ? `
        <div class="alert-card warn" style="margin-bottom:10px;font-size:0.82rem;">
          你目前位於靜態備份頁，啟封通行碼請前往正式主站 <b>songyundestiny.com</b>。
        </div>
      ` : ''}
      <div class="field" style="margin-bottom:10px;">
        <label>輸入你的專屬通行碼（格式：SY-XXXX-XXXX）</label>
        <input id="songPassCodeInput" type="text" placeholder="例如：SY-8F4K-92MX" value="${escapeHtml(prefillCode || (pm ? pm.code : ''))}" style="text-transform:uppercase;letter-spacing:1.5px;font-weight:700;font-size:1rem;">
      </div>
      <div id="songPassErrorMsg" style="min-height:20px;font-size:0.82rem;color:#b42318;font-weight:700;margin-bottom:8px;"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button type="button" id="songPassSubmitBtn" class="btn btn-gold" style="width:auto;padding:9px 18px;font-size:0.88rem;" onclick="SongPassClient.submitModalPass()">🔓 立即啟封互動命書</button>
        <button type="button" class="btn btn-sub" style="padding:9px 14px;font-size:0.82rem;" onclick="SongPassClient.closePassModal(); if(typeof openOrderModal==='function') openOrderModal('personal');">未有通行碼？查看預約方案</button>
      </div>
      <div class="small-note" style="margin-top:10px;">
        🔒 一碼專屬鎖定單一生辰命盤，永久有效（最多支援 3 部個人裝置）；所有付費詳批於加密伺服器即時生成，保障你的個人私隱。
      </div>`;
    root.classList.add('open');
    setTimeout(() => { const inp = document.getElementById('songPassCodeInput'); if (inp) inp.focus(); }, 60);
  }

  function closePassModal() {
    const root = document.getElementById('songPassModalRoot');
    if (root) root.classList.remove('open');
  }

  async function submitModalPass() {
    const inp = document.getElementById('songPassCodeInput');
    const errEl = document.getElementById('songPassErrorMsg');
    const btn = document.getElementById('songPassSubmitBtn');
    const code = normalizeCode(inp ? inp.value : '');
    if (errEl) errEl.textContent = '';

    if (typeof window !== 'undefined' && (window.location.hostname || '').endsWith('github.io')) {
      window.location.href = `https://songyundestiny.com/?pass=${encodeURIComponent(code)}`;
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = '⏳ 正在驗證並啟封…'; }
    try {
      await unlockWithCode(code);
      closePassModal();
    } catch (e) {
      if (errEl) errEl.textContent = '⚠️ ' + (e.message || '啟封失敗，請核對通行碼');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '🔓 立即啟封互動命書'; }
    }
  }

  async function bootstrapOnLoad() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const urlPass = normalizeCode(params.get('pass') || '');
      if (urlPass) {
        if ((window.location.hostname || '').endsWith('github.io')) {
          window.location.href = `https://songyundestiny.com/?pass=${encodeURIComponent(urlPass)}`;
          return;
        }
        try {
          await unlockWithCode(urlPass);
          // Clean ?pass= from address bar visually after binding (keeps history tidy)
          try {
            const u = new URL(window.location.href);
            u.searchParams.delete('pass');
            window.history.replaceState({}, '', u.toString());
          } catch (_) {}
        } catch (e) {
          openPassModal(urlPass);
          const errEl = document.getElementById('songPassErrorMsg');
          if (errEl) errEl.textContent = '⚠️ ' + (e.message || '通行碼啟封失敗');
        }
        return;
      }

      // Restore previously unlocked pass silently on same device
      let savedCode = '';
      try {
        const saved = JSON.parse(localStorage.getItem(PASS_STORAGE_KEY) || 'null');
        savedCode = normalizeCode(saved && saved.code);
      } catch (_) {}
      if (savedCode && CODE_RE.test(savedCode) && !(window.location.hostname || '').endsWith('github.io')) {
        try {
          await unlockWithCode(savedCode);
        } catch (_) {
          // Silent fallback to free mode if code was revoked or offline
        }
      }
    } catch (_) {}
  }

  global.SongPassClient = {
    unlockWithCode,
    switchFamilyPerson,
    returnToLockedChart,
    refreshLoveInteractive,
    fetchPrintFullHtml,
    validatePrintFullPayload,
    syncAction90UnlockedCheckmarks,
    switchCompatRelType,
    refreshZeDayScan,
    refreshNamingGuide,
    logoutPass,
    openPassModal,
    closePassModal,
    submitModalPass,
    applyUnlockedDomNow,
    renderStatusBar,
    getActivePass,
    getUnlockedSection,
    hasCapability,
    isViewingLockedChart,
    isUnlockedForCurrentChart,
    getActiveChartFingerprint,
    chartFingerprint,
    bootstrapOnLoad
  };
})(window);
