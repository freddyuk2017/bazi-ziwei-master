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

  let _activePass = null; // { code, passMeta, sections }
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

  async function callUnlockApi(payload) {
    const base = getApiBase();
    const res = await fetch(`${base}/api/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        ...payload,
        deviceId: getOrCreateDeviceId()
      })
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'BAD_RESPONSE', message: '伺服器回應格式異常' }));
    if (!res.ok || !data.ok) {
      const err = new Error(data.message || data.error || '驗證失敗');
      err.code = data.error || `HTTP_${res.status}`;
      err.status = res.status;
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
    if (chart.loveStatus) {
      if (document.getElementById('inLoveStatus')) setVal('inLoveStatus', chart.loveStatus);
      if (typeof ritualState !== 'undefined' && ritualState) {
        ritualState.loveStatus = chart.loveStatus;
        ritualState.loveSub1 = chart.loveSub1 || '';
        ritualState.loveSub2 = chart.loveSub2 || '';
      }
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
      asOf: chart.asOf || undefined,
      intake: {
        qFocus: focusKey || 'all',
        loveStatus: chart.loveStatus || '',
        loveSub1: chart.loveSub1 || '',
        loveSub2: chart.loveSub2 || '',
        qLove: chart.loveStatus || ''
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

  function applyUnlockedDomNow() {
    renderStatusBar();
    syncLockedTabIcons();
    if (!_activePass || !_activePass.passMeta) return;
    const pm = _activePass.passMeta;
    const sec = _activePass.sections || {};

    if (isUnlockedForCurrentChart('personal') && sec.personal) {
      const pSec = sec.personal;
      const tb = document.getElementById('t-bazi');
      if (tb && pSec.baziHtml) tb.innerHTML = pSec.baziHtml;
      const tz = document.getElementById('t-ziwei');
      if (tz && pSec.ziweiHtml) tz.innerHTML = pSec.ziweiHtml;
      const tf = document.getElementById('t-flow');
      if (tf && pSec.flowHtml) tf.innerHTML = pSec.flowHtml;
      const vb = document.getElementById('songUnlockedBookHost');
      if (vb && pSec.vipFocusBookHtml) {
        vb.innerHTML = pSec.vipFocusBookHtml;
        vb.style.display = '';
      }
      // Update Song-Book A4 cover metadata if present
      const coverMeta = pSec.coverMeta || { title: '個人典藏命書', subtitle: '正統子平八字 × 紫微斗數' };
      const ct = document.querySelector('#t-easy .print-cover-title');
      if (ct) ct.textContent = coverMeta.title;
      const cs = document.querySelector('#t-easy .print-cover-sub');
      if (cs) cs.textContent = coverMeta.subtitle;
      const cv = document.getElementById('pubPrintCoverVer');
      if (cv) cv.textContent = coverMeta.title;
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
          lastCompatReportData = { pA: pm.chartA, pB: pm.chartB, relLabel: rel, flowYear: sec.compat.flowYear || pm.chartA.flowYear };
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
        ? `<button type="button" class="btn btn-gold" style="width:auto;padding:5px 11px;font-size:0.76rem;" onclick="downloadPdfReport('full')">📄 下載完整 A4 PDF</button>`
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
      _activePass = {
        code: data.passMeta.code,
        passMeta: data.passMeta,
        sections: data.sections || {}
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
    populateFormAndRunLockedChart(getActiveChartMeta(), _activePass.passMeta.focusKey);
  }

  async function refreshLoveInteractive(loveStatus, loveSub1, loveSub2, focusKey) {
    if (!isUnlockedForCurrentChart('personal')) return;
    const seq = ++_loveReqSeq;
    const vb = document.getElementById('songUnlockedBookHost');
    if (vb) vb.style.opacity = '0.65';
    try {
      const data = await callUnlockApi({
        code: _activePass.code,
        action: 'love_refresh',
        personSlot: _activePass.passMeta.personSlot || 'A',
        focusKey: focusKey || _activePass.passMeta.focusKey || 'all',
        loveStatus: loveStatus || '',
        loveSub1: loveSub1 || '',
        loveSub2: loveSub2 || ''
      });
      if (seq !== _loveReqSeq) return;
      _activePass.sections.personal = {
        ...(_activePass.sections.personal || {}),
        ...(data.sections.personal || {})
      };
      if (vb && data.sections.personal?.vipFocusBookHtml) {
        vb.innerHTML = data.sections.personal.vipFocusBookHtml;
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

  async function fetchPrintFullHtml(loveStatus, loveSub1, loveSub2, focusKey) {
    if (!isUnlockedForCurrentChart('personal')) return null;
    const data = await callUnlockApi({
      code: _activePass.code,
      action: 'print_full',
      personSlot: _activePass.passMeta.personSlot || 'A',
      focusKey: focusKey || _activePass.passMeta.focusKey || 'all',
      loveStatus: loveStatus || '',
      loveSub1: loveSub1 || '',
      loveSub2: loveSub2 || ''
    });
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
    chartFingerprint,
    bootstrapOnLoad
  };
})(window);
