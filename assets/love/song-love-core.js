/* ============================================================================
 * SongLoveEngine · Unified Public-Safe Love Signal, Timeline & 7-Status Core
 * Shared identically by Public (bazi-ziwei-master) and Internal VIP editions.
 * Contains ZERO paid 384-entry VIP corpus and ZERO unlock backdoors.
 * 100% offline, relative-path, subfolder, HTTP/HTTPS, and file:// compatible.
 * ============================================================================ */
(function (global) {
  'use strict';

  const ENGINE_VERSION = '4.0.0';

  const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const GAN_WX = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  const ZHI_WX = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const WX_NAME = ['木', '火', '土', '金', '水'];
  const ZW_PAL = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母'];
  const SOLAR_MONTH_META = [
    { m: 1, z: 2, jie: '立春', deg: 315, zhiName: '寅月', label: '立春・寅月', short: '寅月(立春起)' },
    { m: 2, z: 3, jie: '驚蟄', deg: 345, zhiName: '卯月', label: '驚蟄・卯月', short: '卯月(驚蟄起)' },
    { m: 3, z: 4, jie: '清明', deg: 15,  zhiName: '辰月', label: '清明・辰月', short: '辰月(清明起)' },
    { m: 4, z: 5, jie: '立夏', deg: 45,  zhiName: '巳月', label: '立夏・巳月', short: '巳月(立夏起)' },
    { m: 5, z: 6, jie: '芒種', deg: 75,  zhiName: '午月', label: '芒種・午月', short: '午月(芒種起)' },
    { m: 6, z: 7, jie: '小暑', deg: 105, zhiName: '未月', label: '小暑・未月', short: '未月(小暑起)' },
    { m: 7, z: 8, jie: '立秋', deg: 135, zhiName: '申月', label: '立秋・申月', short: '申月(立秋起)' },
    { m: 8, z: 9, jie: '白露', deg: 165, zhiName: '酉月', label: '白露・酉月', short: '酉月(白露起)' },
    { m: 9, z: 10, jie: '寒露', deg: 195, zhiName: '戌月', label: '寒露・戌月', short: '戌月(寒露起)' },
    { m: 10, z: 11, jie: '立冬', deg: 225, zhiName: '亥月', label: '立冬・亥月', short: '亥月(立冬起)' },
    { m: 11, z: 0, jie: '大雪', deg: 255, zhiName: '子月', label: '大雪・子月', short: '子月(大雪起)' },
    { m: 12, z: 1, jie: '小寒', deg: 285, zhiName: '丑月', label: '小寒・丑月', short: '丑月(小寒起)' }
  ];

  // Seven modern relationship statuses + backward-compatible mapping for 5 legacy qLove values & empty/skipped
  const LOVE_STATUS_META = {
    single: {
      key: 'single', legacyKey: 'single', label: '單身尋緣',
      short: '單身尋緣',
      desc: '目前單身，想知點認識同辨認合適對象',
      q1: {
        id: 'single_q1', label: '你目前最常遇到邊種情況？',
        opts: [
          { val: 'few_chances', txt: '生活圈固定，識新對象嘅機會偏少' },
          { val: 'no_followup', txt: '有認識到人，但聊幾句或見一次就無下文' },
          { val: 'hot_then_cold', txt: '一開始好熱絡，好快又突然冷淡落嚟' },
          { val: '', txt: '未確定／跳過' }
        ]
      },
      q2: {
        id: 'single_q2', label: '現階段你最想優先處理邊件事？',
        opts: [
          { val: 'expand_circle', txt: '想實際擴大合適生活圈子' },
          { val: 'screen_better', txt: '想學識點樣早啲篩走唔合適對象' },
          { val: '', txt: '未確定／跳過' }
        ]
      }
    },
    ambiguous: {
      key: 'ambiguous', legacyKey: 'dating', label: '曖昧了解中',
      short: '曖昧了解',
      desc: '有心儀對象或正處於未確認關係嘅了解期',
      q1: {
        id: 'ambig_q1', label: '呢段了解期最卡住你嘅係邊一環？',
        opts: [
          { val: 'contact_pace', txt: '聯絡頻率忽近忽遠，估唔透對方心意' },
          { val: 'meetup_gap', txt: '網上傾得幾好，但好難落實出來見面' },
          { val: 'define_rel', txt: '見過唔少次，但對方一直唔提關係定位' },
          { val: '', txt: '未確定／跳過' }
        ]
      },
      q2: {
        id: 'ambig_q2', label: '最近兩次互動入面，對方有冇主動落實下一次見面？',
        opts: [
          { val: 'yes_active', txt: '有，會具體講日子同時間' },
          { val: 'vague_delay', txt: '無，多數講「得閒再約」或等我開口' },
          { val: '', txt: '未確定／跳過' }
        ]
      }
    },
    dating: {
      key: 'dating', legacyKey: 'dating', label: '穩定拍拖／磨合',
      short: '穩定拍拖',
      desc: '已確認伴侶關係，面對日常相處或磨合課題',
      q1: {
        id: 'dating_q1', label: '你哋最常因為邊一類事產生磨擦？',
        opts: [
          { val: 'time_space', txt: '相處時間、陪伴密度或私人空間分配' },
          { val: 'money_habit', txt: '消費習慣、金錢觀或未來規劃節奏' },
          { val: 'family_bound', txt: '屋企人意見、朋友圈或界線分寸' },
          { val: 'trust_comm', txt: '信任感、安全感或講嘢語氣唔夾' },
          { val: '', txt: '未確定／跳過' }
        ]
      },
      q2: {
        id: 'dating_q2', label: '每次拗撬之後，通常有冇人主動修補？',
        opts: [
          { val: 'both_repair', txt: '會，大家冷靜後會輪流傾返點改善' },
          { val: 'one_sided', txt: '多數得我主動低頭，對方較傾向冷處理' },
          { val: 'avoid_topic', txt: '雙方都扮無事發生，但舊問題一直留喺度' },
          { val: '', txt: '未確定／跳過' }
        ]
      }
    },
    considering_marriage: {
      key: 'considering_marriage', legacyKey: 'dating', label: '考慮結婚／長遠承諾',
      short: '考慮結婚',
      desc: '正評估同現任步入婚姻、同居或長遠綁定',
      q1: {
        id: 'marry_q1', label: '以下邊一項現實問題你哋仲未完全傾掂？',
        opts: [
          { val: 'housing', txt: '住屋安排、居住地點或同屋企人住嘅問題' },
          { val: 'finance', txt: '婚後財務分工、儲蓄目標或家用比例' },
          { val: 'family_line', txt: '雙方長輩介入程度與家庭界線' },
          { val: 'life_dir', txt: '事業節奏、移民／生育等人生方向' },
          { val: '', txt: '未確定／跳過' }
        ]
      },
      q2: {
        id: 'marry_q2', label: '你哋近半年有冇一齊執行過一個具體共同安排（如旅行／預算／同居試住）？',
        opts: [
          { val: 'done_smooth', txt: '有，過程中意見不同但最終傾得掂' },
          { val: 'done_friction', txt: '有，但分工同壓力分配令我覺得吃力' },
          { val: 'not_yet', txt: '仲未試過，多數停留在口頭討論' },
          { val: '', txt: '未確定／跳過' }
        ]
      }
    },
    married: {
      key: 'married', legacyKey: 'married', label: '已婚相處與家庭經營',
      short: '已婚經營',
      desc: '已婚狀態，關注伴侶分工、親密感與家庭長期協作',
      q1: {
        id: 'married_q1', label: '目前婚姻生活入面，邊一環最消耗你心力？',
        opts: [
          { val: 'chores_split', txt: '家務、經濟或照顧責任分工唔均' },
          { val: 'intimacy_dry', txt: '生活似室友，缺乏情緒連結同親密感' },
          { val: 'inlaws_kids', txt: '長輩相處界線或育兒管教觀念分歧' },
          { val: 'comm_fatigue', txt: '一講重要決定就各執一詞，懶得再傾' },
          { val: '', txt: '未確定／跳過' }
        ]
      },
      q2: {
        id: 'married_q2', label: '如果可以改善一件事，你最希望對方分擔咩類型？',
        opts: [
          { val: 'share_exec', txt: '主動記低並執行具體家務／日常事務' },
          { val: 'share_emotion', txt: '肯坐低認真聽我感受，唔好只給指令或逃避' },
          { val: 'share_boundary', txt: '喺長輩或外人面前企同一陣線守住界線' },
          { val: '', txt: '未確定／跳過' }
        ]
      }
    },
    reconciling: {
      key: 'reconciling', legacyKey: 'stuck', label: '分手／復合拉扯或關係卡關',
      short: '卡關／分合',
      desc: '關係陷入停滯、冷戰卡關、剛分開或思考應否再試（唔會預設你必然已分手）',
      q1: {
        id: 'recon_q1', label: '而家令你最放唔低嘅原因係邊一個？',
        opts: [
          { val: 'miss_habit', txt: '習慣咗對方存在，好掛住以前相處嘅感覺' },
          { val: 'unwilling', txt: '覺得自己付出太多，未甘心就咁算' },
          { val: 'test_retry', txt: '想知道雙方有冇條件真正解決舊問題再行落去' },
          { val: 'still_stuck', txt: '仲未分開，但卡喺冷淡／重複爭拗嘅僵局' },
          { val: '', txt: '未確定／跳過' }
        ]
      },
      q2: {
        id: 'recon_q2', label: '令你哋卡關或上次分開嘅核心原因，最近有冇實際行為上嘅改變？',
        opts: [
          { val: 'changed_act', txt: '有見到具體行動改變，唔只係口頭承諾' },
          { val: 'words_only', txt: '只係口頭講會改，實際互動模式仲係一樣' },
          { val: 'no_contact', txt: '暫時未有實質互動，無從觀察改變' },
          { val: '', txt: '未確定／跳過' }
        ]
      }
    },
    self_focus: {
      key: 'self_focus', legacyKey: 'career_first', label: '暫時專注自己／事業優先',
      short: '專注自己',
      desc: '目前重心放喺工作、成長或生活節奏，感情採取隨緣或先守界線',
      q1: {
        id: 'solo_q1', label: '你目前對感情嘅真實取態比較接近邊句？',
        opts: [
          { val: 'not_looking', txt: '短期內完全無意拍拖，想專心做好自己嘅事' },
          { val: 'open_slow', txt: '唔會刻意搵，但遇到真係夾嘅人願意慢慢了解' },
          { val: '', txt: '未確定／跳過' }
        ]
      },
      q2: {
        id: 'solo_q2', label: '現階段你最唔想被關係犧牲嘅係咩？',
        opts: [
          { val: 'keep_time', txt: '屬於自己嘅時間同休息節奏' },
          { val: 'keep_space', txt: '獨立生活空間同情緒清靜' },
          { val: 'keep_work', txt: '事業衝刺與個人目標進度' },
          { val: '', txt: '未確定／跳過' }
        ]
      }
    },
    unspecified: {
      key: 'unspecified', legacyKey: '', label: '未指定現況（按本命與流時中性評估）',
      short: '未指定現況',
      desc: '未揀定感情現況，報告不預設你係單身或已婚，只就本命結構與時間訊號客觀說明',
      q1: null,
      q2: null
    }
  };

  const STATUS_ORDER = ['single', 'ambiguous', 'dating', 'considering_marriage', 'married', 'reconciling', 'self_focus'];

  // Map legacy 5 qLove values + new 7 values + empty safely (NEVER treat skipped as single, NEVER assume stuck=broken up)
  function normalizeLoveStatus(intake) {
    const rawDetail = String(intake?.loveStatus || '').trim();
    const rawLegacy = String(intake?.qLove || '').trim();
    const candidate = rawDetail || rawLegacy;
    let key = 'unspecified';
    if (Object.hasOwn(LOVE_STATUS_META, candidate)) {
      key = candidate;
    } else if (candidate === 'stuck') {
      key = 'reconciling';
    } else if (candidate === 'career_first') {
      key = 'self_focus';
    }
    const meta = LOVE_STATUS_META[key] || LOVE_STATUS_META.unspecified;
    const rawSub1 = String(intake?.loveSub1 || '').trim();
    const rawSub2 = String(intake?.loveSub2 || '').trim();
    const validSub1 = meta.q1 && meta.q1.opts.some(o => o.val && o.val === rawSub1) ? rawSub1 : '';
    const validSub2 = meta.q2 && meta.q2.opts.some(o => o.val && o.val === rawSub2) ? rawSub2 : '';
    const sub1Txt = validSub1 ? (meta.q1.opts.find(o => o.val === validSub1)?.txt || '') : '';
    const sub2Txt = validSub2 ? (meta.q2.opts.find(o => o.val === validSub2)?.txt || '') : '';
    return {
      key,
      legacyKey: rawLegacy || meta.legacyKey,
      isUserStated: key !== 'unspecified',
      isLegacyStuck: rawLegacy === 'stuck' && !rawDetail,
      label: (rawLegacy === 'stuck' && !rawDetail) ? '感情卡關／分合思考' : meta.label,
      short: meta.short,
      sub1: validSub1,
      sub2: validSub2,
      sub1Txt,
      sub2Txt
    };
  }

  // Host math bridge (bound explicitly by host page via bindHost so top-level `const` tables work in both browser & Node vm)
  let _host = null;
  function bindHost(helpers) {
    _host = Object.assign(_host || {}, helpers || {});
  }
  function getHostHelpers() {
    const h = _host || {};
    return {
      findSolarTerm: h.findSolarTerm || global.findSolarTerm,
      jdToDate: h.jdToDate || global.jdToDate,
      toJD: h.toJD || global.toJD,
      getShiShen: h.getShiShen || global.getShiShen,
      detectBranchRelations: h.detectBranchRelations || global.detectBranchRelations,
      getActiveDaYun: h.getActiveDaYun || global.getActiveDaYun,
      calcZiWei: h.calcZiWei || global.calcZiWei,
      getEffectiveStars: h.getEffectiveStars || global.getEffectiveStars,
      getZwPalace: h.getZwPalace || global.getZwPalace,
      getStarBrightness: h.getStarBrightness || global.getStarBrightness,
      getSanFangSiZheng: h.getSanFangSiZheng || global.getSanFangSiZheng,
      getUtcOffsetMinForZone: h.getUtcOffsetMinForZone || global.getUtcOffsetMinForZone,
      CANG_GAN: h.CANG_GAN || global.CANG_GAN,
      SIHUA: h.SIHUA || global.SIHUA,
      ZW_STAR_DB: h.ZW_STAR_DB || global.ZW_STAR_DB,
      SPOUSE_SS_DB: h.SPOUSE_SS_DB || global.SPOUSE_SS_DB,
      SHA_TRAIT: h.SHA_TRAIT || global.SHA_TRAIT,
      YEAR_SS_DB: h.YEAR_SS_DB || global.YEAR_SS_DB
    };
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtDateYmd(y, m, d) { return `${y}-${pad2(m)}-${pad2(d)}`; }
  function fmtDateMd(m, d) { return `${m}/${pad2(d)}`; }

  function parseAsOfDate(asOfInput, tz = 'Asia/Hong_Kong') {
    if (typeof asOfInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(asOfInput.trim())) {
      const [y, m, d] = asOfInput.trim().split('-').map(Number);
      return { y, m, d, ymd: fmtDateYmd(y, m, d), tz };
    }
    const now = asOfInput instanceof Date ? asOfInput : new Date();
    try {
      const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' });
      const parts = fmt.formatToParts(now);
      const y = Number(parts.find(x => x.type === 'year')?.value || now.getFullYear());
      const m = Number(parts.find(x => x.type === 'month')?.value || (now.getMonth() + 1));
      const d = Number(parts.find(x => x.type === 'day')?.value || now.getDate());
      return { y, m, d, ymd: fmtDateYmd(y, m, d), tz: tz || 'Asia/Hong_Kong' };
    } catch (_) {
      return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate(), ymd: fmtDateYmd(now.getFullYear(), now.getMonth() + 1, now.getDate()), tz: tz || 'Asia/Hong_Kong' };
    }
  }

  function addCalendarDays(y, m, d, deltaDays) {
    const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), ymd: fmtDateYmd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()) };
  }

  function cmpYmd(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
  }

  function getTzOffsetHours(H, y, m, d, tz, lon) {
    if (typeof H.getUtcOffsetMinForZone === 'function' && tz) {
      const off = H.getUtcOffsetMinForZone(y, m, d, 12, 0, tz);
      if (off !== null && Number.isFinite(off)) return off / 60;
    }
    const safeLon = Number.isFinite(Number(lon)) ? Number(lon) : 114.17;
    return (safeLon >= 100 && safeLon <= 125) ? 8 : Math.round(safeLon / 15);
  }

  // Exact local YYYY-MM-DD of a solar term in user's timezone
  function solarTermLocalDate(H, termYear, deg, tz, lon) {
    const jdUtc = H.findSolarTerm(termYear, deg);
    const approx = H.jdToDate(jdUtc);
    const offH = getTzOffsetHours(H, approx.year, approx.month, approx.day, tz, lon);
    const localDt = H.jdToDate(jdUtc + offH / 24);
    return {
      y: localDt.year,
      m: localDt.month,
      d: localDt.day,
      ymd: fmtDateYmd(localDt.year, localDt.month, localDt.day),
      jdUtc,
      offH
    };
  }

  // Build the 12 exact solar-term months belonging to a BaZi solar year (立春 -> next year 立春前一日)
  const SOLAR_RANGE_CACHE = new Map();
  function getSolarYearMonthRanges(H, solarYear, tz, lon) {
    const cacheId = `${solarYear}|${tz || 'Asia/Hong_Kong'}|${Number.isFinite(Number(lon)) ? Number(lon).toFixed(2) : '114.17'}`;
    if (SOLAR_RANGE_CACHE.has(cacheId)) return SOLAR_RANGE_CACHE.get(cacheId);
    const out = [];
    for (let i = 0; i < 12; i++) {
      const meta = SOLAR_MONTH_META[i];
      const nextMeta = SOLAR_MONTH_META[(i + 1) % 12];
      const startYr = meta.deg === 285 ? solarYear + 1 : solarYear;
      const nextYr = (nextMeta.deg === 285 || i === 11) ? solarYear + 1 : solarYear;
      const startDt = solarTermLocalDate(H, startYr, meta.deg, tz, lon);
      const nextStartDt = solarTermLocalDate(H, nextYr, nextMeta.deg, tz, lon);
      const endDt = addCalendarDays(nextStartDt.y, nextStartDt.m, nextStartDt.d, -1);
      out.push({
        solarYear,
        m: meta.m,
        z: meta.z,
        jie: meta.jie,
        zhiName: meta.zhiName,
        solarTermLabel: meta.label,
        startYmd: startDt.ymd,
        endYmd: endDt.ymd,
        startMd: fmtDateMd(startDt.m, startDt.d),
        endMd: fmtDateMd(endDt.m, endDt.d),
        startDt,
        endDt
      });
    }
    if (SOLAR_RANGE_CACHE.size > 256) SOLAR_RANGE_CACHE.clear();
    SOLAR_RANGE_CACHE.set(cacheId, out);
    return out;
  }

  // Determine which BaZi solar year contains a local YYYY-MM-DD date
  function findSolarYearForDate(H, ymd, tz, lon) {
    const calY = Number(ymd.slice(0, 4));
    const lichunThis = solarTermLocalDate(H, calY, 315, tz, lon);
    return cmpYmd(ymd, lichunThis.ymd) < 0 ? calY - 1 : calY;
  }

  // ============================================================================
  // CANONICAL MONTH STRUCTURE EXTRACTOR (Strictly separates 月干十神 vs 月令本氣十神!)
  // ============================================================================
  function extractMonthStructure(H, bz) {
    const mg = Number.isInteger(bz?.mg) ? bz.mg : (bz?.pillars?.[1]?.g ?? 0);
    const mz = Number.isInteger(bz?.mz) ? bz.mz : (bz?.pillars?.[1]?.z ?? 0);
    const dg = Number.isInteger(bz?.dg) ? bz.dg : (bz?.pillars?.[2]?.g ?? 0);
    const monthStem = GAN[mg] || '';
    const monthBranch = ZHI[mz] || '';
    const monthStemSS = (typeof H?.getShiShen === 'function')
      ? H.getShiShen(dg, mg)
      : (bz?.pillars?.[1]?.ss || '');
    const cang = H?.CANG_GAN?.[mz];
    const mainHiddenIdx = Array.isArray(cang) && cang.length && Array.isArray(cang[0]) ? cang[0][0] : -1;
    const monthMainHiddenStem = mainHiddenIdx >= 0 ? (GAN[mainHiddenIdx] || '') : '';
    const monthMainSS = (mainHiddenIdx >= 0 && typeof H?.getShiShen === 'function')
      ? H.getShiShen(dg, mainHiddenIdx)
      : '';
    const pattern = bz?.pattern || '';
    const patternSource = bz?.patternSource || '月令本氣';
    return {
      monthStem,
      monthStemSS,
      monthBranch,
      monthMainHiddenStem,
      monthMainSS,
      pattern,
      patternSource,
      label: `月干十神【${monthStemSS}】・月令${monthBranch}（本氣${monthMainHiddenStem}${monthMainSS}）・格局【${pattern}】`
    };
  }

  // ============================================================================
  // LAYER 2: DIRECTIONAL ATTRACTION vs LONG-TERM CONTRAST (Order-invariant!)
  // ============================================================================
  function buildAttractionLongtermAnalysis(dzSS, qi) {
    const stars = Array.isArray(qi?.stars)
      ? [...qi.stars].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-Hant'))
      : [];
    const qiStructure = stars.length === 0 ? 'empty'
      : qi?.isBorrowed ? 'borrowed'
      : stars.length >= 2 ? 'dual' : 'single';

    if (!stars.length || !dzSS) {
      return {
        direction: 'insufficient_data',
        hasContrast: false,
        dzSS: dzSS || '',
        qiStars: stars,
        qiStructure,
        ruleNote: '本命夫妻宮主星或日支十神資料不足，改以日常實際互動觀察為主，不強作方向推論。',
        uncertaintyNote: '資料不足時以雙方實際溝通與守信紀錄為最高準則。'
      };
    }

    const strongAssertiveStars = ['七殺', '破軍', '武曲', '廉貞', '紫微', '貪狼'];
    const softSupportStars = ['天同', '太陰', '天相', '天府', '天梁'];
    const isStrongZiWei = stars.some(s => strongAssertiveStars.includes(s));
    const isSoftZiWei = stars.some(s => softSupportStars.includes(s));
    const isStrongBaZi = ['七殺', '傷官', '劫財', '比肩'].includes(dzSS);
    const isSoftBaZi = ['正印', '食神', '正財', '正官'].includes(dzSS);

    let direction = 'both_aligned_neutral';
    let hasContrast = false;
    let ruleNote = '';
    if (isStrongZiWei && isSoftZiWei) {
      direction = 'same_palace_mixed';
      hasContrast = true;
      ruleNote = `紫微夫妻宮同宮見剛柔雙星【${stars.join('・')}】，配合八字日支【${dzSS}】：同一段關係內同時存在「原則效率」與「安穩體貼」兩種要求，未必係兩類唔同對象，而係好容易對同一個人寄望雙重標準。`;
    } else if (isStrongBaZi && isSoftZiWei) {
      direction = 'dz_dominant_qi_steady';
      hasContrast = true;
      ruleNote = `傳統合參規則：八字日支【${dzSS}】帶主導／重界線傾向，而紫微夫妻宮【${stars.join('・')}】${qi?.isBorrowed ? '（空宮借對宮）' : ''}偏向穩重、秩序或照顧。現實上可能表現為：你欣賞穩陣可靠嘅對象，但日常相處一涉及拍板權或節奏快慢就易覺得對方慢半拍；亦可能倒轉係你自己外在偏主動、心底卻渴望有個令你放低戒心嘅安穩靠山。`;
    } else if (isSoftBaZi && isStrongZiWei) {
      direction = 'dz_steady_qi_dominant';
      hasContrast = true;
      ruleNote = `傳統合參規則：八字日支【${dzSS}】偏向重視舒服、和平或實務安定，而紫微夫妻宮【${stars.join('・')}】${qi?.isBorrowed ? '（空宮借對宮）' : ''}偏向鮮明、果斷、有主見。現實上好易出現兩種情況：一係容易俾有氣場、做事爽快嘅對象吸引，但相處耐咗怕對方管得太死或語氣太衝；一係自己平日溫和，但喺親密關係裡其實幾吃對方有擔當。`;
    } else if (isStrongBaZi && isStrongZiWei) {
      direction = 'both_aligned_active';
      hasContrast = false;
      ruleNote = `八字日支【${dzSS}】同紫微夫妻宮【${stars.join('・')}】同樣偏向明快、有主見、重界線：欣賞同長久想要嘅方向幾一致，關鍵唔係揀錯類型，而係兩個強者點樣分配話語權、唔硬碰硬。`;
    } else if (isSoftBaZi && isSoftZiWei) {
      direction = 'both_aligned_steady';
      hasContrast = false;
      ruleNote = `八字日支【${dzSS}】同紫微夫妻宮【${stars.join('・')}】同樣偏向穩重、重視舒適度與長遠承擔：心動與長久條件方向相近，最需要核對嘅反而係「會唔會因為太重和氣而收埋真實不滿」。`;
    } else {
      direction = 'both_aligned_bridge';
      hasContrast = false;
      ruleNote = `八字日支【${dzSS}】配紫微夫妻宮【${stars.join('・')}】偏向交流、靈活與觀察並重：相處重點在於言行一致同溝通能唔能夠對頻，唔存在非黑即白嘅單一公式。`;
    }

    return {
      direction,
      hasContrast,
      dzSS,
      qiStars: stars,
      qiStructure,
      isStrongBaZi,
      isSoftBaZi,
      isStrongZiWei,
      isSoftZiWei,
      ruleNote,
      uncertaintyNote: '不同命理派別對「心動」與「長久」取象各有側重，以上僅作可供日常核對嘅傾向假設，實際以你過往動心對象與相處舒適度為準。'
    };
  }

  // ============================================================================
  // LAYER 1: NATAL LOVE PROFILE (本命傾向 — 恆定不變，絕不因切換狀態或換流年改寫)
  // ============================================================================
  function buildNatalLoveProfile(H, p, bz, zw) {
    const isM = p.gender === 'M';
    const dWx = GAN_WX[bz.dg];
    const spouseWx = isM ? (dWx + 2) % 5 : (dWx + 3) % 5;
    const spouseSSNames = isM ? ['正財', '偏財'] : ['正官', '七殺'];
    const dzMain = H.CANG_GAN[bz.dz][0][0];
    const dzSS = H.getShiShen(bz.dg, dzMain);
    const dzWx = GAN_WX[dzMain];
    const dzIsFav = bz.favWx.includes(dzWx);
    const dzIsAvoid = bz.avoidWx.includes(dzWx);
    const monthMeta = extractMonthStructure(H, bz);

    const visiblePillars = [];
    const pillarNames = ['年干', '月干', '日主', '時干'];
    [0, 1, 3].forEach(idx => {
      if (spouseSSNames.includes(bz.pillars[idx].ss)) visiblePillars.push(`${pillarNames[idx]}${bz.pillars[idx].ss}`);
    });
    const hiddenBranches = [];
    const brNames = ['年支', '月支', '日支', '時支'];
    [bz.yz, bz.mz, bz.dz, bz.hz].forEach((z, idx) => {
      const hit = H.CANG_GAN[z].find(([cg]) => spouseSSNames.includes(H.getShiShen(bz.dg, cg)));
      if (hit) hiddenBranches.push(`${brNames[idx]}藏${H.getShiShen(bz.dg, hit[0])}`);
    });

    const qi = H.getEffectiveStars(zw, '夫妻');
    const fu = H.getEffectiveStars(zw, '福德');
    const ming = H.getEffectiveStars(zw, '命宮');
    const qian = H.getEffectiveStars(zw, '遷移');
    const qiStarsSorted = [...(qi?.stars || [])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const fuStarsSorted = [...(fu?.stars || [])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const mingStarsSorted = [...(ming?.stars || [])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const qianStarsSorted = [...(qian?.stars || [])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const qiBirthJi = (qi?.p?.sihua || []).filter(s => s.layer === '生' && s.type === '忌');
    const qiBirthLu = (qi?.p?.sihua || []).filter(s => s.layer === '生' && s.type === '祿');
    const qiBirthQuan = (qi?.p?.sihua || []).filter(s => s.layer === '生' && s.type === '權');
    const qiBirthKe = (qi?.p?.sihua || []).filter(s => s.layer === '生' && s.type === '科');
    const fuBirthJi = (fu?.p?.sihua || []).filter(s => s.layer === '生' && s.type === '忌');
    const mingBirthJi = (ming?.p?.sihua || []).filter(s => s.layer === '生' && s.type === '忌');
    const qiSha = [...(qi?.p?.sha || [])].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const fuSha = [...(fu?.p?.sha || [])].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const mingSha = [...(ming?.p?.sha || [])].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const qiBright = qiStarsSorted.map(s => `${s}${H.getStarBrightness(s, qi.starZ) || ''}`);

    // Layer 2: Directional split preserving both stars, direction & uncertainty (backward compatible!)
    const attractionLongtermAnalysis = buildAttractionLongtermAnalysis(dzSS, qi);
    const hasAttractionVsLongtermSplit = (
      (attractionLongtermAnalysis.isStrongBaZi && attractionLongtermAnalysis.isSoftZiWei) ||
      (attractionLongtermAnalysis.isSoftBaZi && attractionLongtermAnalysis.isStrongZiWei)
    );

    const riskLevel = (qiBirthJi.length >= 1 || qiSha.length >= 2 || (dzIsAvoid && qiSha.length >= 1))
      ? 'high'
      : (qiSha.length >= 1 || dzIsAvoid || ['傷官', '七殺', '劫財'].includes(dzSS))
        ? 'moderate'
        : 'steady';

    const evidenceBullets = [
      `八字日主【${GAN[bz.dg]}${WX_NAME[dWx]}】・${monthMeta.label}・夫妻宮日支【${ZHI[bz.dz]}】本氣坐【${dzSS}】（${dzIsFav ? '屬喜用五行' : dzIsAvoid ? '屬忌神五行' : '屬平神五行'}）`,
      `配偶星（${spouseSSNames.join('／')}）：${visiblePillars.length ? '天干透出 ' + visiblePillars.join('、') : '天干不透'}${hiddenBranches.length ? '；地支藏見 ' + hiddenBranches.join('、') : '；地支亦偏隱晦'}`,
      `紫微夫妻宮（${qi.p.gz}）：主星【${qiBright.join('・') || '空宮'}】${qi.isBorrowed ? '（本宮空宮借對宮官祿星象，關係感受易受對方條件與事業節奏牽動）' : ''}${qiSha.length ? '，同宮煞曜【' + qiSha.join('・') + '】' : '，同宮無六煞'}${qiBirthJi.length ? '，生年忌【' + qiBirthJi.map(s => s.star + '生忌').join('、') + '】' : ''}`,
      `紫微福德宮（${fu.p.gz}）：【${fuStarsSorted.join('・') || '空宮'}】${fuSha.length ? '＋' + fuSha.join('・') : ''}（反映內在安全感與情緒消耗開關）`
    ];

    return {
      dayStem: GAN[bz.dg],
      dayMasterWx: dWx,
      monthMeta,
      primaryWx: bz.primaryWx,
      primaryWxName: WX_NAME[bz.primaryWx],
      spouseWx,
      spouseWxName: WX_NAME[spouseWx],
      spouseSSNames,
      dzZhi: ZHI[bz.dz],
      dzSS,
      dzIsFav,
      dzIsAvoid,
      hasVisibleSpouse: visiblePillars.length > 0,
      visiblePillars,
      hiddenBranches,
      qiPalaceGz: qi.p.gz,
      qiStars: qiStarsSorted,
      qiBright,
      qiIsBorrowed: qi.isBorrowed,
      qiSha,
      qiBirthJi,
      qiBirthLu,
      qiBirthQuan,
      qiBirthKe,
      fuStars: fuStarsSorted,
      fuSha,
      fuBirthJi,
      mingStars: mingStarsSorted,
      mingIsBorrowed: !!ming?.isBorrowed,
      mingSha,
      mingBirthJi,
      qianStars: qianStarsSorted,
      hasAttractionVsLongtermSplit,
      attractionLongtermAnalysis,
      riskLevel,
      evidenceBullets
    };
  }

  // ============================================================================
  // LAYER 2: UNIFIED LOVE ACTION PLAN & BEHAVIORAL MECHANISM (Single Source of Truth)
  // Computed ONCE inside analyzeLove() BEFORE timelines, monthly/annual/90-day,
  // crossroads, diagnosis, free scroll, and VIP Q1-Q8! Strictly internal & public-safe.
  // ============================================================================
  function derivePrimaryLoveMechanism(natal, bz) {
    const dzSS = natal.dzSS || '';
    const qi = natal.qiStars || [];
    const fu = natal.fuStars || [];
    const ming = natal.mingStars || [];
    const qiSha = natal.qiSha || [];
    const fuSha = natal.fuSha || [];
    const qiLu = (natal.qiBirthLu && natal.qiBirthLu.length > 0) || (natal.qiBirthKe && natal.qiBirthKe.length > 0);
    const qiQuan = natal.qiBirthQuan && natal.qiBirthQuan.length > 0;
    const has = (arr, list) => list.some(x => arr.includes(x));
    const qiBirthJi = natal.qiBirthJi && natal.qiBirthJi.length > 0;
    const fuBirthJi = natal.fuBirthJi && natal.fuBirthJi.length > 0;
    const monthSS = natal.monthMeta?.monthMainSS || '';
    const selfPct = Number(bz?.selfPct ?? 48);

    // Deterministic natal-evidence dominance scoring across 8 orthogonal relationship mechanisms
    // (100% order-invariant ZiWei 夫妻/福德/命宮 + BaZi 日支/月令/身強弱; zero hashing/randomness)
    const scores = {
      rumination_guard: 0,
      rush_takeover: 0,
      ideal_vs_real: 0,
      equal_mental_load: 0,
      high_standard: 0,
      spark_fade_check: 0,
      logic_verify: 0,
      peace_swallow: 0
    };

    // 1. rumination_guard (敏感扣分・受壓暗中退後)
    if (qiBirthJi) scores.rumination_guard += 50;
    if (fuBirthJi) scores.rumination_guard += 44;
    if (has(qiSha, ['陀羅', '鈴星'])) scores.rumination_guard += 34;
    if (has(fuSha, ['陀羅', '鈴星'])) scores.rumination_guard += 28;
    if (['偏印'].includes(dzSS)) scores.rumination_guard += 18;
    if (selfPct <= 42 && has(fu, ['太陰', '巨門'])) scores.rumination_guard += 14;

    // 2. rush_takeover (急住補位・嫌慢搶手)
    if (has(qiSha, ['擎羊', '火星'])) scores.rush_takeover += 38;
    if (has(fuSha, ['擎羊', '火星'])) scores.rush_takeover += 28;
    if (has(qi, ['七殺', '破軍'])) scores.rush_takeover += 36;
    if (has(ming, ['七殺', '破軍'])) scores.rush_takeover += 22;
    if (['七殺', '傷官'].includes(dzSS)) scores.rush_takeover += 30;
    if (qiQuan) scores.rush_takeover += 16;

    // 3. ideal_vs_real (理想預期同日常落差)
    if (has(qiSha, ['地空', '地劫'])) scores.ideal_vs_real += 50;
    if (has(fuSha, ['地空', '地劫'])) scores.ideal_vs_real += 40;
    if (natal.qiIsBorrowed) scores.ideal_vs_real += 44;
    if (natal.mingIsBorrowed) scores.ideal_vs_real += 22;
    if (has(qi, ['天同', '太陰']) && has(fu, ['貪狼', '天機'])) scores.ideal_vs_real += 16;

    // 4. equal_mental_load (在意對等・忌單向記住晒)
    if (['比肩', '劫財'].includes(dzSS)) scores.equal_mental_load += 42;
    if (['比肩', '劫財'].includes(monthSS)) scores.equal_mental_load += 24;
    if (has(ming, ['太陽', '天梁'])) scores.equal_mental_load += 26;
    if (has(qi, ['太陽', '天梁'])) scores.equal_mental_load += 22;
    if (selfPct >= 54) scores.equal_mental_load += 12;

    // 5. high_standard (標準難放手・重細節驗收)
    if (has(qi, ['紫微', '武曲', '天府'])) scores.high_standard += 36;
    if (has(fu, ['紫微', '武曲', '天府'])) scores.high_standard += 24;
    if (has(ming, ['紫微', '武曲', '天府'])) scores.high_standard += 18;
    if (['正官', '正財'].includes(dzSS)) scores.high_standard += 22;
    if (['正官'].includes(monthSS)) scores.high_standard += 12;

    // 6. spark_fade_check (熱度落差・重回應與新鮮感)
    if (has(qi, ['貪狼', '廉貞'])) scores.spark_fade_check += 40;
    if (has(fu, ['貪狼', '廉貞'])) scores.spark_fade_check += 26;
    if (has(ming, ['貪狼', '廉貞'])) scores.spark_fade_check += 22;
    if (['偏財', '傷官'].includes(dzSS)) scores.spark_fade_check += 18;
    if (['偏財', '傷官'].includes(monthSS)) scores.spark_fade_check += 14;

    // 7. logic_verify (講清邏輯・忌含糊推演)
    if (has(qi, ['巨門', '天機'])) scores.logic_verify += 42;
    if (has(fu, ['巨門', '天機'])) scores.logic_verify += 28;
    if (has(ming, ['巨門', '天機'])) scores.logic_verify += 22;
    if (['偏印', '正印'].includes(dzSS)) scores.logic_verify += 20;
    if (['偏印'].includes(monthSS)) scores.logic_verify += 14;

    // 8. peace_swallow (怕傷和氣・小委屈暗吞)
    if (has(qi, ['太陰', '天同', '天相'])) scores.peace_swallow += 36;
    if (has(fu, ['太陰', '天同', '天相'])) scores.peace_swallow += 24;
    if (has(ming, ['太陰', '天同', '天相'])) scores.peace_swallow += 20;
    if (['食神', '正印'].includes(dzSS)) scores.peace_swallow += 20;
    if (['食神', '正財'].includes(monthSS)) scores.peace_swallow += 12;
    if (qiLu) scores.peace_swallow += 8;

    const defs = {
      rumination_guard: {
        key: 'rumination_guard',
        label: '敏感扣分・受壓暗中退後',
        trigger: '覺得對方語氣變淡、改期或少講兩句',
        habit: '表面照樣客氣，心底暗中重播同扣分，未核實就先縮一步',
        counter: '偶爾一次忙碌改期唔等於唔在意，先問清事實好過暗中判死刑'
      },
      rush_takeover: {
        key: 'rush_takeover',
        label: '急住補位・嫌慢搶手',
        trigger: '對方動作慢半拍、答覆唔夠爽快或進度卡住',
        habit: '即場講句「等我嚟」一把接手，或者語氣變硬催對方即時表態',
        counter: '快手解決眼前係省咗十分鐘，但會令對方越嚟越唔使記住承擔'
      },
      ideal_vs_real: {
        key: 'ideal_vs_real',
        label: '理想預期同日常落差',
        trigger: '互動停留喺腦補默契或單向想像，現實分工卻無落地',
        habit: '順風時容易把對方想得太圓滿，遇日常瑣碎落差就突然抽離降溫',
        counter: '把抽象期待落實成一件睇得見嘅具體日常約定，最容易睇真合拍度'
      },
      equal_mental_load: {
        key: 'equal_mental_load',
        label: '在意對等・忌單向記住晒',
        trigger: '覺得成件事由規劃、提醒到收尾永遠得自己一個掛喺心上',
        habit: '前期講義氣扛晒上身，去到發現投入唔對等先覺得委屈又硬拗',
        counter: '事前講清「邊塊連記住都交俾你」，唔使靠事後計分證明公平'
      },
      high_standard: {
        key: 'high_standard',
        label: '標準難放手・重細節驗收',
        trigger: '對方肯郁手但做法、時間觀念或細緻度未合你心水',
        habit: '口講交俾對方，轉頭忍唔住跟手執多次或者用評分語氣修正細節',
        counter: '分清「必須守住嘅核心結果」同「可以按對方方式做嘅步驟」先真係放到手'
      },
      spark_fade_check: {
        key: 'spark_fade_check',
        label: '熱度落差・重回應與新鮮感',
        trigger: '互動轉入平淡例行公事，缺少即時正回饋或新鮮共鳴',
        habit: '有火花嗰陣全情投入，熱度稍降就容易覺得被敷衍或者心思游離',
        counter: '平淡期唔等於無感覺，用固定高質素小體驗同穩定守約去量度更準'
      },
      logic_verify: {
        key: 'logic_verify',
        label: '講清邏輯・忌含糊推演',
        trigger: '對方答非所問、交代唔完整或只講感覺唔講具體安排',
        habit: '腦入面預演十個最壞可能，或者連續追問細節令對方進入防備模式',
        counter: '用一個具體可核對嘅小問題代替十句推演，三日內自然見到答案'
      },
      peace_swallow: {
        key: 'peace_swallow',
        label: '怕傷和氣・小委屈暗吞',
        trigger: '覺得唔舒服但怕講出口會搞僵場面或顯得小氣',
        habit: '當下笑住講「唔使啦／無所謂」，心底其實好希望對方自己察覺你嘅疲倦',
        counter: '早半步溫和講出自己一件真實需要，反而比忍到爆先傷感情更保和氣'
      }
    };

    const order = [
      'high_standard', 'peace_swallow', 'logic_verify', 'spark_fade_check',
      'equal_mental_load', 'ideal_vs_real', 'rush_takeover', 'rumination_guard'
    ];
    let bestKey = 'peace_swallow';
    let bestScore = -1;
    for (const k of order) {
      if (scores[k] > bestScore) {
        bestScore = scores[k];
        bestKey = k;
      }
    }
    return defs[bestKey];
  }

  function buildLoveActionPlan(natal, statusInfo, bz) {
    const st = statusInfo?.key || 'unspecified';
    const sub1 = statusInfo?.sub1 || '';
    const sub2 = statusInfo?.sub2 || '';
    const mech = derivePrimaryLoveMechanism(natal, bz);

    const noContact = st === 'reconciling' && sub2 === 'no_contact';
    const notLooking = st === 'self_focus' && sub1 === 'not_looking';
    const openSlow = st === 'self_focus' && sub1 === 'open_slow';
    const stillStuck = st === 'reconciling' && sub1 === 'still_stuck';
    const changedAct = st === 'reconciling' && sub2 === 'changed_act';
    const wordsOnly = st === 'reconciling' && sub2 === 'words_only';
    const yesActive = st === 'ambiguous' && sub2 === 'yes_active';
    const vagueDelay = st === 'ambiguous' && sub2 === 'vague_delay';
    const doneSmooth = st === 'considering_marriage' && sub2 === 'done_smooth';
    const doneFriction = st === 'considering_marriage' && sub2 === 'done_friction';
    const notYet = st === 'considering_marriage' && sub2 === 'not_yet';

    const policy = {
      noContact,
      notLooking,
      openSlow,
      stillStuck,
      changedAct,
      wordsOnly,
      yesActive,
      vagueDelay,
      doneSmooth,
      doneFriction,
      notYet,
      forbidActiveContact: noContact,
      forbidProbing: noContact || notLooking,
      forbidDatingPush: notLooking || noContact,
      forbidAssumePartner: st === 'single' || st === 'unspecified' || notLooking || (st === 'self_focus' && !sub1),
      forbidAssumeEx: stillStuck || st !== 'reconciling',
      forbidAssumeBreakup: stillStuck || st !== 'reconciling',
      forbidAssumeNoChange: changedAct || noContact || (st === 'reconciling' && !sub2),
      forbidAssumeChanged: wordsOnly || noContact || (st === 'reconciling' && !sub2),
      forbidUrgeFirstInvite: yesActive,
      forbidAssumeMetAlready: yesActive,
      forbidChoresFirst: st === 'married' && sub1 !== 'chores_split',
      forbidAssumeChildren: true
    };

    const knownFacts = [];
    const unknowns = [];
    if (statusInfo?.isUserStated) knownFacts.push(`感情現況：${statusInfo.label}`);
    else unknowns.push('未提供目前感情現況（不可假設單身、拍拖、已婚或分手）');
    if (statusInfo?.sub1Txt) knownFacts.push(`核心處境：${statusInfo.sub1Txt}`);
    else if (statusInfo?.isUserStated) unknowns.push('第一道現況追問已跳過（保持該維度中性）');
    if (statusInfo?.sub2Txt) knownFacts.push(`近期實況／期望：${statusInfo.sub2Txt}`);
    else if (statusInfo?.isUserStated) unknowns.push('第二道現況追問已跳過（不可擅自推斷主動度、修補方式或改變與否）');

    let conversationTarget = 'neutral_other';
    if (noContact) conversationTarget = 'friend_support';
    else if (notLooking) conversationTarget = 'self_only';
    else if (st === 'married' || st === 'dating' || st === 'considering_marriage' || stillStuck) conversationTarget = 'partner';
    else if (st === 'reconciling') conversationTarget = 'other_person';
    else if (st === 'ambiguous') conversationTarget = 'target_person';
    else if (st === 'single' || openSlow) conversationTarget = 'new_acquaintance';

    const contactPolicy = noContact ? 'no_contact_self_only'
      : notLooking ? 'no_dating_focus_self'
      : yesActive ? 'verify_followup_only'
      : changedAct ? 'verify_change_sustained'
      : wordsOnly ? 'require_concrete_action'
      : stillStuck ? 'still_in_relationship'
      : st === 'unspecified' ? 'neutral_unspecified'
      : 'normal_status';

    // Single source of truth for concrete meeting/talk duration & event spec (ZERO 90-min vs half-day drift!)
    let eventSpec = {
      target: conversationTarget === 'partner' ? '伴侶' : conversationTarget === 'friend_support' ? '信得過嘅朋友' : conversationTarget === 'self_only' ? '自己' : '互動對象',
      durationLabel: '90 分鐘',
      durationMinutes: 90,
      occasion: '日間輕鬆交流（約 90 分鐘）',
      premise: '以可核實日常尊重與守約作觀察標準'
    };
    if (noContact) {
      eventSpec = {
        target: '信得過嘅朋友（唔幫手打聽對方）',
        durationLabel: '90 分鐘',
        durationMinutes: 90,
        occasion: '同清醒老友食飯散步（約 90 分鐘，絕唔搵對方試探）',
        premise: '目前暫無實質互動，行動 100% 由自己掌握；將來只喺對方主動、雙方願意且安全下先有條件再評估'
      };
    } else if (notLooking) {
      const sfOcc = sub2 === 'keep_space' ? '每週固定獨處清靜時段（至少 2 小時不覆無謂私訊）'
        : sub2 === 'keep_work' ? '每週 3 段 90 分鐘深度專注工作／目標推進時段'
        : '每週 2 段 2 小時專屬休息運動時段';
      eventSpec = {
        target: '自己／同頻同行朋友',
        durationLabel: sub2 === 'keep_work' ? '90 分鐘' : '2 小時',
        durationMinutes: sub2 === 'keep_work' ? 90 : 120,
        occasion: sfOcc,
        premise: '尊重目前無意拍拖嘅取態，所有時間與精力優先留給自己生活重心'
      };
    } else if (st === 'ambiguous' && yesActive) {
      eventSpec = {
        target: '曖昧對象',
        durationLabel: '90 分鐘',
        durationMinutes: 90,
        occasion: sub1 === 'define_rel'
          ? '趁對方提出具體見面期嘅場合，可建議輕鬆相聚（建議約 90 分鐘）並順勢坦白對齊彼此對關係定位嘅理解'
          : sub1 === 'meetup_gap'
            ? '雖然過往曾經難落實見面，對方近期既肯講出具體日子時間，可建議先試一次輕鬆日間見面（建議約 90 分鐘），重點睇提議能唔能真係兌現'
            : sub1 === 'contact_pace'
              ? '把對方近期肯講具體見面日子同平日聯絡節奏分開觀察（見面建議約 90 分鐘），同時核對履約度與平日交代穩定度'
              : '對方近期肯主動講出具體日子時間，可建議先以一次輕鬆日間見面（建議約 90 分鐘）核對提議能否落實與相處舒適度',
        premise: '對方近兩次肯提出具體日子時間（唔再催促首次試約，亦唔假定對方已承諾固定時長或已見完面；約 90 分鐘只屬可選參考）；重點睇提議能否落實、改期交代與相處舒適度'
      };
    } else if (st === 'ambiguous') {
      eventSpec = {
        target: '曖昧對象',
        durationLabel: '90 分鐘',
        durationMinutes: 90,
        occasion: '一次有明確日子與地點嘅日間輕約（約 90 分鐘）',
        premise: vagueDelay ? '對方近期多模糊拖延，發起一次有清晰時段邀約同時保留自己行程' : '未提供主動度前先以一次低壓具體邀約核實配合度'
      };
    } else if (st === 'married') {
      const mDur = sub1 === 'comm_fatigue' ? '20 分鐘' : (sub1 === 'intimacy_dry' ? '90 分鐘' : '30 分鐘');
      const mMin = sub1 === 'comm_fatigue' ? 20 : (sub1 === 'intimacy_dry' ? 90 : 30);
      eventSpec = {
        target: '伴侶',
        durationLabel: mDur,
        durationMinutes: mMin,
        occasion: sub1 === 'intimacy_dry' ? '撇開家務帳單嘅二人輕鬆散步或茶敘（約 90 分鐘）'
          : sub1 === 'inlaws_kids' ? '關埋門私下對齊家庭界線口徑（約 30 分鐘）'
          : sub1 === 'comm_fatigue' ? '揀單一小議題嘅限時冷靜對談（20 分鐘）'
          : sub1 === 'chores_split' ? '就單一耗力項目作整件事交接協商（約 30 分鐘）'
          : '每週固定一次無雜務輕鬆對齊（約 30 分鐘）',
        premise: '對象為已婚伴侶，絕不套用初識篩選對白，亦不預設有否子女'
      };
    }

    // Unified Timing Purpose (consumed by timingCard, windowNote, monthly, annual, crossroads, VIP Q7/Q8!)
    let timingPurpose = {
      pushBadge: '宜推進',
      pushTip1: '氣氛較順，適合約見或講清一件具體事',
      pushTip2: '互動阻力偏低，適合深化共識與核實日常配合',
      riskBadge: '宜放慢',
      riskTip1: '易有磨擦，忌疲倦時硬拗或作衝動決定',
      riskTip2: '情緒較敏感，重要安排先核實事實再定',
      mixedTip: '互動機會與磨合並存，宜輕鬆觀察、忌急承諾',
      windowPushPhrase: '較適合輕鬆交流或推進具體共識',
      windowRiskPhrase: '互動較易有磨擦，宜放慢步伐、避免喺疲倦時硬碰'
    };
    if (noContact) {
      timingPurpose = {
        pushBadge: '宜穩重心',
        pushTip1: '內心阻力較低，適合安排朋友聚會、運動或整理作息（唔作主動試探聯絡）',
        pushTip2: '狀態較清朗，適合專注自己生活支點，維持零試探自護節奏',
        riskBadge: '宜防衝動',
        riskTip1: '情緒易翻湧，切忌深夜發訊息、翻舊對話或託朋友打聽對方近況',
        riskTip2: '容易觸發孤單懷舊，早睡並約清醒朋友陪行，唔用聯絡對方換安慰',
        mixedTip: '思緒易反覆，守穩個人日程；只在日後對方主動且雙方願意、安全下先有條件再評估',
        windowPushPhrase: '較適合穩住個人生活重心、約可信朋友充電或整理作息（無須主動聯絡試探）',
        windowRiskPhrase: '情緒容易反覆懷舊，切忌深夜衝動傳訊或託人打聽，早睡同守好自護界線'
      };
    } else if (notLooking) {
      const keepPhrase = sub2 === 'keep_space' ? '守護獨處清靜同聯絡界線'
        : sub2 === 'keep_work' ? '專注推進事業同個人核心目標'
        : '安排高質素休息、運動與同頻朋友交流';
      timingPurpose = {
        pushBadge: '宜充實自己',
        pushTip1: `狀態順暢，適合${keepPhrase}，建立滋養自己嘅支持網絡（非拍拖約見）`,
        pushTip2: '精力與人緣節奏偏順，適合深耕興趣或專業同行圈，無須勉強開展感情',
        riskBadge: '宜守界線',
        riskTip1: '人際雜音較多，對催拍拖、無謂應酬或耗電私訊禮貌婉拒',
        riskTip2: '容易被外界節奏打擾，提前鎖死休息與獨處時段，拒絕情緒消耗',
        mixedTip: '社交邀約較多但易分散精力，守住當下生活重心即可，無須轉向拍拖',
        windowPushPhrase: `較適合${keepPhrase}及經營低壓支持網絡（完全尊重無意拍拖取態）`,
        windowRiskPhrase: '人際雜音與耗電邀約偏多，宜禮貌婉拒消耗社交、守穩自己節奏'
      };
    } else if (st === 'self_focus') {
      timingPurpose = {
        pushBadge: '宜守節奏',
        pushTip1: openSlow ? '狀態從容，守住自己重心之餘，如自然遇上尊重你步伐嘅人可輕鬆交流' : '狀態順暢，適合推進個人目標及維繫令你充電嘅高質素朋友圈',
        pushTip2: openSlow ? '精力較佳，保留隨時拒絕耗電邀約嘅權利，按自己步調慢慢睇' : '內外阻力偏低，安心聚焦生活與自我成長，有餘裕先考慮輕社交',
        riskBadge: '宜減消耗',
        riskTip1: '易遇消耗時間嘅模糊互動，提前禮貌減頻守住作息與空間',
        riskTip2: '壓力偏緊，優先留返精力俾休息同核心正事，唔勉強應酬',
        mixedTip: '人緣活躍但易被拉扯時間表，守住每週個人留白，唔急於迎合任何人',
        windowPushPhrase: openSlow ? '較適合喺守住自己生活主軸下輕鬆交流（隨時有權拒絕）' : '較適合聚焦個人目標、休息與滋養型朋友圈',
        windowRiskPhrase: '消耗性邀約與雜音偏多，宜提早守好聯絡與時間界線'
      };
    } else if (st === 'ambiguous' && yesActive) {
      timingPurpose = {
        pushBadge: '宜核實履約',
        pushTip1: sub1 === 'define_rel' ? '氣氛較順，適合喺核實對方守約後，自然問清彼此關係定位' : '氣氛較順，適合觀察對方對已約時間嘅守約度、改期處理與相處舒適度',
        pushTip2: '互動阻力偏低，若連續見面穩定自在，可自然對齊下一步方向',
        riskBadge: '宜留神落差',
        riskTip1: '容易因為語氣或改期小事起猜測，先核對實際行動再下判斷',
        riskTip2: '情緒較易起伏，避免未見到實際表現就過度投入想像',
        mixedTip: '互動熱絡與節奏落差並存，以守約一致性同相處踏實度作準',
        windowPushPhrase: sub1 === 'define_rel' ? '較適合核實約見履約後自然傾清關係定位' : '較適合核實對方守約穩定度與見面舒適度（唔假設已履約）',
        windowRiskPhrase: '較易因改期或語氣誤解起內耗，宜先睇實際交代而唔靠估'
      };
    } else if (st === 'married') {
      const mPush1 = sub1 === 'intimacy_dry'
        ? '氣氛較和順，適合安排撇開家務帳單嘅二人輕鬆相處，重拾情緒連結'
        : sub1 === 'inlaws_kids'
          ? '溝通阻力較低，適合私下對齊家庭界線口徑，再各自溫和對外交代'
          : sub1 === 'comm_fatigue'
            ? '氣氛較平順，適合揀一件細事試用限時無指責對話重建默契'
            : sub1 === 'chores_split'
              ? '氣氛較順，適合平靜交接單一耗力事務並覆盤分工順暢度'
              : '氣氛較順，適合補回二人放鬆交流並溫和微調生活節奏';
      timingPurpose = {
        pushBadge: '宜溫和對齊',
        pushTip1: mPush1,
        pushTip2: '相處阻力偏低，適合鞏固雙方默契與二人喘氣空間',
        riskBadge: '宜降溫避拗',
        riskTip1: '易因疲倦或生活瑣事語氣變硬，重要家事忌夜深疲累時硬碰',
        riskTip2: '壓力偏緊，先約定暫停再重啟時間，忌冷戰或翻舊帳',
        mixedTip: '共同事務增多亦易起小磨擦，先私下對齊優先次序再分頭處理',
        windowPushPhrase: sub1 === 'intimacy_dry' ? '較適合補回無雜務二人時光、重拾傾聽與溫度' : '較適合平靜對齊婚姻日常分工、界線或二人相處節奏',
        windowRiskPhrase: '較易喺疲倦時因生活細節語氣變衝，宜早用暫停協議避免翻舊帳'
      };
    } else if (st === 'reconciling' && changedAct) {
      timingPurpose = {
        pushBadge: '宜核持續度',
        pushTip1: '氣氛較順，適合平實互動並核對對方近期改變喺日常下能否持續',
        pushTip2: '阻力較低，若持續穩定可逐步對齊清晰相處協議，忌一步跳過界線',
        riskBadge: '宜防回彈',
        riskTip1: '壓力上升正係考驗改變真偽嘅時刻，留心對方會否重演舊模式',
        riskTip2: '情緒敏感，忌因一次小反覆即場攤牌，亦忌為一時溫柔放棄底線',
        mixedTip: '回溫與考驗並存，客觀記錄 30–60 日真實行為穩定度作準',
        windowPushPhrase: '較適合平實觀察近期具體改變能否持續落地（唔急住一步綁死）',
        windowRiskPhrase: '壓力較重，正好客觀核對對方改變喺忙亂下會唔會打回原形'
      };
    }

    return {
      version: ENGINE_VERSION,
      status: st,
      sub1,
      sub2,
      isUserStated: !!statusInfo?.isUserStated,
      knownFacts,
      unknowns,
      conversationTarget,
      contactPolicy,
      policy,
      mechanism: mech,
      eventSpec,
      timingPurpose,
      safetyRule: '若涉及威嚇、肢體暴力、財務控制或持續跟蹤監控，自身安全與外部可信支援永遠高於任何觀察期、吉月或關係維繫；切忌單獨見面或對質。'
    };
  }
  // ============================================================================
  // LAYER 2A: ANNUAL LOVE SIGNAL (單一年份：嚴格拆開祿／權／科／忌、紅鸞與配偶星、支持與相反因素)
  // ============================================================================
  function computeAnnualLoveSignal(H, p, bz, year, asOfYmd) {
    const zwY = H.calcZiWei(bz, year);
    const curDY = H.getActiveDaYun(bz, year);
    const fg = zwY.fyGan, fz = zwY.fyZhi;
    const fgSS = H.getShiShen(bz.dg, fg);
    const fzSS = H.getShiShen(bz.dg, H.CANG_GAN[fz][0][0]);
    const isM = p.gender === 'M';
    const spouseSS = isM ? ['正財', '偏財'] : ['正官', '七殺'];
    const isSpouseStem = spouseSS.includes(fgSS);
    const isSpouseBranch = spouseSS.includes(fzSS);

    const flMing = zwY.palaces[fz];
    const flFuQi = zwY.palaces[(fz - 2 + 12) % 12];
    const flFuQiOpp = zwY.palaces[(flFuQi.z + 6) % 12];
    const flFuQiBorrowed = flFuQi.main.length === 0;
    const flFuQiStars = flFuQiBorrowed ? flFuQiOpp.main : flFuQi.main;

    // Separate ONLY active time-layer SiHua ('流' and '限') from natal ('生') to avoid repeating natal trait as a brand-new annual event!
    const activeSihua = flFuQi.sihua.filter(s => s.layer === '流' || s.layer === '限');
    const natalSihuaOnFl = flFuQi.sihua.filter(s => s.layer === '生');

    const luList = activeSihua.filter(s => s.type === '祿');
    const quanList = activeSihua.filter(s => s.type === '權');
    const keList = activeSihua.filter(s => s.type === '科');
    const jiList = activeSihua.filter(s => s.type === '忌');
    const natalJiTriggered = natalSihuaOnFl.filter(s => s.type === '忌');
    const natalLuKeTriggered = natalSihuaOnFl.filter(s => s.type === '祿' || s.type === '科' || s.type === '權');

    const hasHongFuQi = flFuQi.misc.includes('紅鸞') || flFuQi.misc.includes('天喜');
    const hasHongMing = flMing.misc.includes('紅鸞') || flMing.misc.includes('天喜');
    const hasHong = hasHongFuQi || hasHongMing;
    const hongLabel = [flFuQi.misc.includes('紅鸞') || flMing.misc.includes('紅鸞') ? '紅鸞' : '', flFuQi.misc.includes('天喜') || flMing.misc.includes('天喜') ? '天喜' : ''].filter(Boolean).join('／');

    const dRel = H.detectBranchRelations([bz.dz], [fz], bz.favWx, bz.avoidWx);
    const dGood = dRel.filter(r => r.t === 'good');
    const dWarn = dRel.filter(r => r.t === 'warn');
    const dBad = dRel.filter(r => r.t === 'bad');
    const flSha = [...flFuQi.sha];

    // 4 Independent Dimension Scores (0..100 scale, neutral=0)
    let opportunity = 0, warmth = 0, stability = 0, friction = 0;
    const supportFactors = [];
    const opposingFactors = [];
    const unknowns = ['單人命盤未能得知對方個人命盤、意願及現實生活安排'];

    if (isSpouseStem) {
      opportunity += 34; warmth += 18;
      supportFactors.push(`流年天干透【${GAN[fg]}${fgSS}】（實質配偶星引動，較易出現具體對象或關係議題浮面）`);
    }
    if (isSpouseBranch) {
      opportunity += 24; stability += 16;
      supportFactors.push(`流年地支【${ZHI[fz]}】本氣坐【${fzSS}】（配偶星落地，互動較具現實感）`);
    }
    if (hasHong) {
      opportunity += hasHongFuQi ? 26 : 18; warmth += 18;
      supportFactors.push(`流年${hasHongFuQi ? '夫妻宮' : '命宮'}見【${hongLabel}】（主社交曝光、人緣氣氛輕快或喜慶場合增多，不等同必定引動實質配偶星）`);
    }
    if (luList.length) {
      warmth += 28; opportunity += 18;
      supportFactors.push(`流年夫妻宮（${flFuQi.gz}）見【${luList.map(s => s.star + s.label).join('、')}】（化祿主氣氛轉暖、互動意願與順緣資源提升）`);
    }
    if (keList.length) {
      stability += 26; warmth += 14;
      supportFactors.push(`流年夫妻宮見【${keList.map(s => s.star + s.label).join('、')}】（化科主理性溝通、彼此體面理解與修補空間）`);
    }
    if (quanList.length) {
      opportunity += 16; friction += 10;
      supportFactors.push(`流年夫妻宮見【${quanList.map(s => s.star + s.label).join('、')}】（化權主推進節奏加快、重視主導權；用得其所利拍板，太急易生角力）`);
    }
    if (natalLuKeTriggered.length && !activeSihua.length) {
      // Natal SiHua seated in current year's FuQi palace is a moderate resonance, NOT equal to fresh flow-year Lu
      warmth += 16; stability += 12;
      supportFactors.push(`今年流年夫妻宮（${flFuQi.gz}）行至本命【${natalLuKeTriggered.map(s => s.star + s.label).join('、')}】位，原有互動優勢較易被看見`);
    }
    if (dGood.length) {
      const names = dGood.map(r => r.txt.split('（')[0]).join('、');
      warmth += 20; stability += 18; opportunity += 14;
      supportFactors.push(`八字夫妻宮日支（${ZHI[bz.dz]}）逢【${names}】（合動牽引，容易拉近距離或促成互動契機）`);
    }

    // Opposing / Friction factors (explicitly NEVER swallowed by good factors!)
    if (jiList.length) {
      friction += 38;
      opposingFactors.push(`流年夫妻宮見【${jiList.map(s => s.star + s.label).join('、')}】（化忌主溝通誤解、放唔低執念或進度受阻，切忌急躁逼對方表態）`);
    }
    if (natalJiTriggered.length) {
      friction += 26;
      opposingFactors.push(`流年夫妻宮行至本命【${natalJiTriggered.map(s => s.star + s.label).join('、')}】位（原有感情敏感點今年易被日常小事翻起，需要刻意放慢回應）`);
    }
    if (dBad.length) {
      const names = dBad.map(r => r.txt.split('（')[0]).join('、');
      const isChong = dBad.some(r => r.txt.includes('相沖'));
      friction += 34;
      opposingFactors.push(`八字日支（${ZHI[bz.dz]}）逢【${names}】${isChong ? '（相沖主關係節奏變動、舊矛盾浮面或聚少離多，並唔等同必然分手，但好忌意氣攤牌）' : '（壓力與拉扯加重，相處耐性容易被消耗）'}`);
    }
    if (dWarn.length) {
      const names = dWarn.map(r => r.txt.split('（')[0]).join('、');
      const isHeWarn = dWarn.some(r => r.txt.includes('六合'));
      friction += isHeWarn ? 16 : 22;
      if (isHeWarn) opportunity += 10;
      opposingFactors.push(`八字日支逢【${names}】${isHeWarn ? '（合中帶牽制：有互動或人情拉扯，但容易因為遷就而分心耗神）' : '（內在反覆思量或暗藏介意，最忌收埋唔講變成冷距離）'}`);
    }
    if (flSha.length >= 2) {
      friction += 28;
      opposingFactors.push(`流年夫妻宮同見多煞【${flSha.join('・')}】，情緒起落較急或相處節奏難配合`);
    } else if (flSha.length === 1) {
      friction += 14;
      opposingFactors.push(`流年夫妻宮見【${flSha[0]}】，互動細節易觸發急躁、拖延或落差感`);
    }

    const posTotal = opportunity + warmth + stability;
    const negTotal = friction;
    const hasStrongPos = posTotal >= 24 && supportFactors.length > 0;
    const hasStrongNeg = negTotal >= 22 && opposingFactors.length > 0;

    let cls = '', tag = '⚪ 未見明顯轉折', posture = 'neutral', summaryLead = '';
    if (hasStrongPos && hasStrongNeg) {
      cls = 'warn';
      tag = '🟡 機遇與磨合並存';
      posture = 'mixed';
      summaryLead = `${year}年感情同時出現「拉近／互動契機」與「磨合考驗」，適合保持接觸與觀察，但唔適合喺情緒未穩前急住作長遠承諾。`;
    } else if (hasStrongPos && !hasStrongNeg) {
      cls = 'good';
      tag = (opportunity >= 30 || warmth >= 28) ? '🟢 桃花／互動轉順' : '🟢 溝通平穩向好';
      posture = 'favorable';
      summaryLead = `${year}年感情宮位與引動訊號偏向正面，互動阻力較低，適合按部就班認識新圈子、安排高質素相處或推進共識。`;
    } else if (!hasStrongPos && hasStrongNeg) {
      cls = 'danger';
      tag = '🔴 磨合壓力較重';
      posture = 'caution';
      summaryLead = `${year}年感情線考驗與變數大過主動紅利，重點喺減低誤解、守住界線同避免喺疲倦／爭拗當刻作終局決定。`;
    } else {
      cls = '';
      tag = '⚪ 未見明顯轉折';
      posture = 'neutral';
      summaryLead = `${year}年流年夫妻宮（${flFuQi.gz}：${flFuQiStars.join('・') || '空宮'}${flFuQiBorrowed ? '借星' : ''}）及日支均未見單一強吉或強忌引動，屬平穩日常期；這不代表必定無機會或保證無事，實質走勢視乎你的生活圈投入與溝通質素。`;
    }

    const curAsOfYear = Number(String(asOfYmd || '').slice(0, 4)) || year;
    const temporalRelation = year < curAsOfYear ? 'past' : (year === curAsOfYear ? 'current' : 'future');
    const yearPrefix = temporalRelation === 'past' ? `${year}年（歷史回顧）` : `${year}年`;

    const bodyParts = [summaryLead.replace(`${year}年`, yearPrefix)];
    if (supportFactors.length) bodyParts.push(`【機遇／順行依據】${supportFactors.join('；')}。`);
    if (opposingFactors.length) bodyParts.push(`【風險／磨合依據】${opposingFactors.join('；')}。`);

    return {
      id: `love_yr_${year}`,
      year,
      gz: GAN[fg] + ZHI[fz],
      temporalRelation,
      dayunGz: curDY.gz,
      dayunStatus: curDY.statusLabel || '',
      dxPal: zwY.curDX.pal,
      dxGz: zwY.curDX.gz,
      dxRange: `${zwY.curDX.a1}-${zwY.curDX.a2}`,
      vAge: zwY.vAge,
      realAgeApprox: year - bz.solar.y,
      flFuQiGz: flFuQi.gz,
      flFuQiStars,
      flFuQiBorrowed,
      cls,
      tag,
      posture,
      dimensions: {
        opportunity: Math.min(100, opportunity),
        warmth: Math.min(100, warmth),
        stability: Math.min(100, stability),
        friction: Math.min(100, friction)
      },
      supportFactors,
      opposingFactors,
      unknowns,
      summaryLead,
      body: bodyParts.join(' '),
      zwY,
      curDY
    };
  }

  // ============================================================================
  // LAYER 2B: MONTHLY LOVE SIGNAL (單一節氣月：跨十字路口、月表、九十日、命書 100% 同源！)
  // ============================================================================
  function computeMonthlyLoveSignal(H, p, bz, zwY, solarRange, statusInfo, lovePlan) {
    const fg = zwY.fyGan;
    const mStartG = (fg % 5) * 2 + 2; // 五虎遁正月天干
    const m = solarRange.m;
    const mg = (mStartG + m - 1) % 10;
    const mz = solarRange.z; // 寅2..丑1
    const mgSS = H.getShiShen(bz.dg, mg);
    const mzSS = H.getShiShen(bz.dg, H.CANG_GAN[mz][0][0]);
    const isM = p.gender === 'M';
    const spouseSS = isM ? ['正財', '偏財'] : ['正官', '七殺'];

    const zwZ = (zwY.doujun + m - 1) % 12;
    const zwP = zwY.palaces[zwZ]; // 流月命宮
    const flPName = ZW_PAL[(zwY.fyZhi - zwZ + 12) % 12]; // 落於流年何宮
    const mFuQiP = zwY.palaces[(zwZ - 2 + 12) % 12]; // 流月夫妻宮
    // Existing verified school rule (verify_audit_fixes Test #7): 月四化以流月命宮宮干 zwP.gan 起飛
    const mSH = H.SIHUA[GAN[zwP.gan]];
    const mLuStar = mSH[0], mQuanStar = mSH[1], mKeStar = mSH[2], mJiStar = mSH[3];
    const findPalByStar = st => zwY.palaces.find(x => x.main.includes(st) || x.ji.includes(st)) || null;
    const mLuPal = findPalByStar(mLuStar);
    const mQuanPal = findPalByStar(mQuanStar);
    const mKePal = findPalByStar(mKeStar);
    const mJiPal = findPalByStar(mJiStar);

    const dDayRel = H.detectBranchRelations([bz.dz], [mz], bz.favWx, bz.avoidWx);
    const dGood = dDayRel.filter(r => r.t === 'good');
    const dWarn = dDayRel.filter(r => r.t === 'warn');
    const dBad = dDayRel.filter(r => r.t === 'bad');

    let opportunity = 0, warmth = 0, stability = 0, friction = 0;
    const supportFactors = [];
    const opposingFactors = [];

    // 1. BaZi monthly spouse star & spouse palace branch relations
    if (spouseSS.includes(mgSS)) {
      opportunity += 24; warmth += 14;
      supportFactors.push(`月干透【${GAN[mg]}${mgSS}】（配偶星露面）`);
    }
    if (spouseSS.includes(mzSS) && !dBad.length) {
      opportunity += 16; stability += 12;
      supportFactors.push(`月支【${ZHI[mz]}】本氣坐【${mzSS}】`);
    }
    if (dGood.length) {
      const nm = dGood.map(r => r.txt.split('（')[0]).join('、');
      warmth += 22; opportunity += 16; stability += 14;
      supportFactors.push(`日支夫妻宮逢【${nm}】（利拉近互動）`);
    }
    if (dBad.length) {
      const nm = dBad.map(r => r.txt.split('（')[0]).join('、');
      friction += 34;
      opposingFactors.push(`日支夫妻宮逢【${nm}】（情緒起伏或關係節奏受衝擊）`);
    }
    if (dWarn.length) {
      const nm = dWarn.map(r => r.txt.split('（')[0]).join('、');
      const isHe = dWarn.some(r => r.txt.includes('六合'));
      friction += isHe ? 15 : 22;
      if (isHe) opportunity += 10;
      opposingFactors.push(`日支逢【${nm}】（${isHe ? '合中帶牽制耗神' : '易內耗反覆或暗藏介意'}）`);
    }

    // 2. ZiWei Monthly SiHua landing on 本夫妻 or 流月夫妻宮
    const isFuQiTarget = pal => pal && (pal.name === '夫妻' || pal.z === mFuQiP.z);
    if (isFuQiTarget(mLuPal)) {
      warmth += 26; opportunity += 18;
      supportFactors.push(`月祿【${mLuStar}】入${mLuPal.name === '夫妻' ? '本命夫妻宮' : '流月夫妻宮'}（氣氛溫和、易順勢升溫）`);
    }
    if (isFuQiTarget(mKePal)) {
      stability += 24; warmth += 12;
      supportFactors.push(`月科【${mKeStar}】入${mKePal.name === '夫妻' ? '本命夫妻宮' : '流月夫妻宮'}（利冷靜溝通與修復誤會）`);
    }
    if (isFuQiTarget(mQuanPal)) {
      opportunity += 14; friction += 10;
      supportFactors.push(`月權【${mQuanStar}】入${mQuanPal.name === '夫妻' ? '本命夫妻宮' : '流月夫妻宮'}（推進意願強，需防太急主導）`);
    }
    if (isFuQiTarget(mJiPal)) {
      friction += 36;
      opposingFactors.push(`月忌【${mJiStar}】入${mJiPal.name === '夫妻' ? '本命夫妻宮' : '流月夫妻宮'}（易因小事冷戰、猜忌或翻舊帳）`);
    }

    // 3. Monthly Ming palace landing on 本夫妻 / 流夫妻, or Red Luan / Tian Xi
    if (zwP.name === '夫妻' || flPName === '夫妻') {
      const palJi = zwP.sihua.filter(s => s.type === '忌');
      const palLuKe = zwP.sihua.filter(s => s.type === '祿' || s.type === '科');
      if (palJi.length) {
        friction += 30;
        opposingFactors.push(`流月踏入${zwP.name === '夫妻' ? '本命夫妻宮' : '流年夫妻宮'}並遇【${palJi.map(s => s.star + s.label).join('、')}】`);
      }
      if (zwP.sha.length) {
        friction += 16 * Math.min(2, zwP.sha.length);
        opposingFactors.push(`流月夫妻位見煞【${zwP.sha.join('・')}】`);
      }
      if (palLuKe.length && !palJi.length) {
        warmth += 20; opportunity += 14;
        supportFactors.push(`流月踏入夫妻位兼見【${palLuKe.map(s => s.star + s.label).join('、')}】`);
      } else if (!palJi.length && !zwP.sha.length) {
        opportunity += 12; warmth += 10;
        supportFactors.push(`流月宮位走入${zwP.name === '夫妻' ? '本命夫妻宮' : '流年夫妻宮'}（感情焦點升高）`);
      }
    }
    if (zwP.misc.includes('紅鸞') || zwP.misc.includes('天喜') || mFuQiP.misc.includes('紅鸞') || mFuQiP.misc.includes('天喜')) {
      opportunity += 18; warmth += 12;
      supportFactors.push(`流月逢紅鸞／天喜（社交人緣與場合曝光增加）`);
    }
    if (mFuQiP.sha.length >= 2) {
      friction += 18;
      opposingFactors.push(`流月夫妻宮（${mFuQiP.gz}）聚煞【${mFuQiP.sha.join('・')}】`);
    }

    const pos = opportunity + warmth + stability;
    const neg = friction;
    const net = (opportunity * 0.45 + warmth * 0.45 + stability * 0.30) - (friction * 0.95);

    // Direction classification — STRICTLY consistent across Crossroads, FlowTab, 90D, and PDF!
    const stKey = statusInfo ? statusInfo.key : 'unspecified';
    const pol = (lovePlan && lovePlan.policy) || {
      noContact: stKey === 'reconciling' && statusInfo?.sub2 === 'no_contact',
      notLooking: stKey === 'self_focus' && statusInfo?.sub1 === 'not_looking',
      yesActive: stKey === 'ambiguous' && statusInfo?.sub2 === 'yes_active'
    };

    let dir = 'calm';
    let postureLabel = '平穩觀察';
    let applicableScenarios = ['日常節奏觀察'];
    if (neg >= 26 && pos >= 22) {
      dir = 'mixed';
      postureLabel = pol.noContact ? '情緒易反覆・穩守自護' : pol.notLooking ? '外務雜音多・守好界線' : '機遇磨合並存';
      applicableScenarios = pol.noContact
        ? ['守住零試探界線', '專注作息同朋友支持']
        : pol.notLooking
          ? ['婉拒消耗邀約', '鎖實個人主力時段']
          : stKey === 'married'
            ? ['先私下對齊優先次序', '避喺疲倦時硬碰']
            : ['保持輕鬆觀察・放慢承諾', '輕互動、避深談舊帳'];
    } else if (neg >= 24) {
      dir = 'risk';
      postureLabel = pol.noContact ? '易懷舊敏感・嚴防衝動' : pol.notLooking ? '宜婉拒消耗・留白減壓' : '降溫防守';
      applicableScenarios = pol.noContact
        ? ['忌深夜衝動傳訊', '約清醒朋友散心']
        : pol.notLooking
          ? ['禮貌謝絕無謂社交', '優先休息同獨處']
          : ['減低情緒硬碰', '暫緩終局決定'];
    } else if (pos >= 34 && neg <= 14) {
      dir = 'warm';
      if (pol.noContact) {
        postureLabel = '心境回穩・宜自護充電';
        applicableScenarios = ['專注自身生活重心', '約信任朋友聚會（唔代打聽）'];
      } else if (pol.notLooking) {
        postureLabel = '精力順暢・宜推進目標';
        applicableScenarios = ['深耕當下生活／事業目標', '經營低壓支持朋友圈'];
      } else if (stKey === 'married') {
        postureLabel = '氣氛和順・利溫和對齊';
        applicableScenarios = statusInfo?.sub1 === 'intimacy_dry'
          ? ['補回無雜務二人時光', '傾聽彼此近況']
          : ['溫和微調分工或界線', '鞏固二人默契'];
      } else if (stKey === 'ambiguous' && pol.yesActive) {
        postureLabel = '順暢觀察・利核實履約';
        applicableScenarios = ['觀察已約時段守約度', '核對真人相處舒適度'];
      } else if (stKey === 'dating' || stKey === 'considering_marriage') {
        postureLabel = '氣氛轉暖・利深化共識';
        applicableScenarios = ['對齊日常或長遠小共識', '安排高質素二人相處'];
      } else {
        postureLabel = (opportunity >= 24 && warmth < 20) ? '利主動認識' : (stability >= 22 ? '利理性修補' : '升溫推進');
        applicableScenarios = opportunity >= 24 ? ['主動認識新圈子', '輕鬆接觸觀察'] : (stability >= 22 ? ['理性溝通對齊', '商討共同安排'] : ['輕鬆交流升溫', '深化日常了解']);
      }
    } else if (pos >= 14 && neg <= 10) {
      dir = 'mild_warm';
      postureLabel = pol.noContact ? '心境平順・穩守日常' : pol.notLooking ? '節奏輕鬆・專注自己' : '溫和順行';
      applicableScenarios = pol.noContact
        ? ['穩住運動與睡眠節奏', '唔主動試探聯絡']
        : pol.notLooking
          ? ['按步伐推進個人正事', '守住每週休息時間']
          : ['輕鬆互動', '平穩維繫'];
    } else if (neg >= 14 && pos < 14) {
      dir = 'mild_risk';
      postureLabel = pol.noContact ? '思緒略敏・忌翻舊帳' : pol.notLooking ? '雜音稍增・守清靜界線' : '略易敏感';
      applicableScenarios = pol.noContact
        ? ['忌偷睇動態或託人打聽', '早睡減低情緒起伏']
        : pol.notLooking
          ? ['提早篩走耗電應酬', '保持獨處空間']
          : ['留意語氣分寸', '唔好靠估心事'];
    }

    // Status-aware monthly action & avoid guidance (strictly governed by Layer 2 lovePlan!)
    const act = buildStatusAwareMonthlyActions(dir, statusInfo || { key: stKey, sub1: '', sub2: '' }, { opportunity, warmth, stability, friction }, lovePlan);

    // Unified monthly tip string for FlowTab (ONLY emitted when genuinely triggered OR selected as a focus month)
    const triggered = supportFactors.length > 0 || opposingFactors.length > 0;
    const monthlyTipText = buildMonthlyLoveTipHtml(dir, postureLabel, supportFactors, opposingFactors, act);

    return {
      id: `love_m_${solarRange.solarYear}_${pad2(m)}`,
      solarYear: solarRange.solarYear,
      m,
      mg,
      mz,
      gz: GAN[mg] + ZHI[mz],
      jie: solarRange.jie,
      zhiName: solarRange.zhiName,
      solarTermLabel: solarRange.solarTermLabel,
      startYmd: solarRange.startYmd,
      endYmd: solarRange.endYmd,
      startMd: solarRange.startMd,
      endMd: solarRange.endMd,
      dateRangeYmd: `${solarRange.startYmd} 至 ${solarRange.endYmd}`,
      dateRangeMd: `${solarRange.startMd} – ${solarRange.endMd}`,
      zwPalGz: zwP.gz,
      zwPalName: zwP.name,
      flPalName: flPName,
      mFuQiGz: mFuQiP.gz,
      dimensions: {
        opportunity: Math.min(100, opportunity),
        warmth: Math.min(100, warmth),
        stability: Math.min(100, stability),
        friction: Math.min(100, friction)
      },
      net: Number(net.toFixed(2)),
      dir,
      postureLabel,
      triggered,
      applicableScenarios,
      supportFactors,
      opposingFactors,
      unknowns: ['對方當月工作與情緒壓力未納入單人盤'],
      doAction: act.doAction,
      avoidAction: act.avoidAction,
      reviewWhen: act.reviewWhen,
      monthlyTipHtml: monthlyTipText,
      copyIds: [`MT_DIR_${dir.toUpperCase()}`, `ST_${stKey.toUpperCase()}`]
    };
  }

  function buildStatusAwareMonthlyActions(dir, statusInfoOrKey, dims, lovePlan) {
    const stObj = (typeof statusInfoOrKey === 'object' && statusInfoOrKey)
      ? statusInfoOrKey
      : { key: String(statusInfoOrKey || 'unspecified'), sub1: '', sub2: '' };
    const stKey = stObj.key || 'unspecified';
    const s1 = stObj.sub1 || '';
    const s2 = stObj.sub2 || '';
    const pol = (lovePlan && lovePlan.policy) || {
      noContact: stKey === 'reconciling' && s2 === 'no_contact',
      notLooking: stKey === 'self_focus' && s1 === 'not_looking',
      openSlow: stKey === 'self_focus' && s1 === 'open_slow',
      stillStuck: stKey === 'reconciling' && s1 === 'still_stuck',
      changedAct: stKey === 'reconciling' && s2 === 'changed_act',
      wordsOnly: stKey === 'reconciling' && s2 === 'words_only',
      yesActive: stKey === 'ambiguous' && s2 === 'yes_active',
      vagueDelay: stKey === 'ambiguous' && s2 === 'vague_delay'
    };

    // Policy overrides first: noContact & notLooking MUST NEVER receive dating/probing advice in ANY month dir!
    if (pol.noContact) {
      if (dir === 'warm' || dir === 'mild_warm') {
        return {
          doAction: '情緒阻力較低，把精力放返自己作息、運動同可信老友聚會（明確請朋友陪行而唔代你打聽對方）；無須為試探而主動聯絡。',
          avoidAction: '忌趁心情稍鬆就傳試探訊息、製造偶遇或用對方有冇覆機量度進度。',
          reviewWhen: '月底檢視自己睡眠、專注力與生活秩序係咪企得更穩（只在日後對方主動且雙方願意安全下先再評估）。'
        };
      }
      if (dir === 'mixed' || dir === 'risk' || dir === 'mild_risk') {
        return {
          doAction: '情緒容易反覆懷舊，收起手機並約清醒老友食飯散步，寫低觸發點（通常係孤單或疲倦），保持零試探自護節奏。',
          avoidAction: '忌深夜情緒低落時衝動發訊息、翻舊對話、託朋友傳話打聽或急於斷言對方改定無改。',
          reviewWhen: '本月尾核對自己係咪守住零試探界線、內心焦慮有冇降溫。'
        };
      }
      return {
        doAction: '暫無互動期間無資料判斷對方變化，安心專注自己日常作息、運動與朋友支持圈，唔主動試探聯絡。',
        avoidAction: '忌靠偷睇動態或託人打聽填補空白。',
        reviewWhen: '月底按自己嘅平靜度同生活節奏自我檢視即可。'
      };
    }

    if (pol.notLooking) {
      const focusTxt = s2 === 'keep_space'
        ? '守住獨處空間與低干擾聯絡界線，遠離消耗情緒嘅私訊'
        : s2 === 'keep_work'
          ? '把黃金時段鎖定喺事業進修與個人核心里程碑'
          : '每週鎖實休息、運動與滋養型朋友聚會，回復精神底盤';
      if (dir === 'warm' || dir === 'mild_warm') {
        return {
          doAction: `精力與外在節奏偏順，正好用來${focusTxt}，並與同頻朋友或行業同行交流（毋須轉為拍拖約見）。`,
          avoidAction: '忌因為人緣活絡或旁人催促而勉強應承相親、曖昧或打亂作息。',
          reviewWhen: '月底核對自己休息質素、空間清靜度或個人目標進度有冇實質提升。'
        };
      }
      if (dir === 'mixed' || dir === 'risk' || dir === 'mild_risk') {
        return {
          doAction: `外間社交雜音較多，禮貌婉拒消耗精力嘅聚會與無謂曖昧，專心${focusTxt}。`,
          avoidAction: '忌怕尷尬而勉強赴約，或被催拍拖說話動搖原本生活計劃。',
          reviewWhen: '月底檢視自己有冇穩守界線、冇讓外界節奏切碎精力。'
        };
      }
      return {
        doAction: `平穩期最適合按自己步伐${focusTxt}，無須為感情進度額外操心。`,
        avoidAction: '忌受外界時間表催促而強迫自己開始認識對象。',
        reviewWhen: '月底檢視個人生活滿意度即可。'
      };
    }

    if (dir === 'warm' || dir === 'mild_warm') {
      if (stKey === 'married') {
        if (s1 === 'intimacy_dry') {
          return {
            doAction: s2 === 'share_boundary'
              ? '趁氣氛和順私下鎖定今個月兩個純二人週末，各自溫和推掉無謂外務，補回專屬相處空間。'
              : s2 === 'share_exec'
                ? '先將一項固定日常雜務交接清晰，用騰出嚟嘅時間安排一次唔講家事帳單嘅二人輕鬆相處。'
                : '安排一次撇開家務與帳單嘅 90 分鐘二人散步或茶敘，先認真聽彼此近況同真實感受。',
            avoidAction: '忌趁氣氛好又將全場話題轉回瑣事催辦或指責。',
            reviewWhen: '月底檢視雙方有冇重新出現輕鬆傾心事嘅空間，而且有冇主動想延續。'
          };
        }
        if (s1 === 'inlaws_kids') {
          return {
            doAction: '趁氣氛和順關埋門私下對齊家庭界線口徑，約定日後涉及長輩或教養安排各自溫和對自己嗰邊交代。',
            avoidAction: '忌喺長輩聚會現場才臨時互相指責，或單方面代伴侶應承超出負荷嘅安排。',
            reviewWhen: '下一次家庭聚會後覆盤雙方有冇企同一陣線互撐。'
          };
        }
        if (s1 === 'comm_fatigue') {
          return {
            doAction: '趁溝通阻力偏低，只揀一件最細而具體嘅家庭決定，用 20 分鐘輪流講清需要再定試行辦法。',
            avoidAction: '忌趁好氣氛一次過翻晒過去幾個月嘅所有爭執。',
            reviewWhen: '兩週內核對呢次小協議有冇順手落地，雙方係咪少咗懶得再傾嘅感覺。'
          };
        }
        if (s1 === 'chores_split') {
          return {
            doAction: s2 === 'share_emotion'
              ? '先輕鬆講出自己喺日常事務上嘅真實疲倦，待彼此互相理解後再交接一項具體固定責任。'
              : '趁氣氛和順針對一項最耗力日常事務作整件事交接，講清基本結果後放手由伴侶按自己方法處理。',
            avoidAction: '忌交接後忍唔住中途接返手改晒細節，或將順暢期只用來埋頭趕雜務。',
            reviewWhen: '兩週後核對該項分工有冇持續運作、雙方係咪都輕鬆咗。'
          };
        }
        return {
          doAction: '趁氣氛和順補回一次撇開雜務嘅二人輕鬆時光，並輕鬆核對一件雙方都想微調嘅日常小習慣。',
          avoidAction: '忌將順暢期只用來趕日常瑣事，忽略彼此感受交流。',
          reviewWhen: '本月結束前檢視雙方係咪都覺得相處更輕鬆踏實。'
        };
      }
      if (stKey === 'reconciling') {
        if (pol.changedAct) {
          return {
            doAction: '承認對方近期確有實際行為調整，趁氣氛較穩平實互動，重點觀察呢份改變喺忙碌日常下能否持續落地。',
            avoidAction: '忌因一時好感就跳過界線協議一步綁死，亦忌用舊怨否定眼前已見到嘅實際行動。',
            reviewWhen: '連續 3–4 週觀察改變是否持續穩定，而非單靠一次順暢相處定局。'
          };
        }
        if (pol.wordsOnly) {
          return {
            doAction: '氣氛較平靜正好用簡單具體說話核對「舊問題可以點樣喺今個月用實際行為改善」，只看落地行動。',
            avoidAction: '忌被口頭甜言或一時緩和拉回無限寬限期。',
            reviewWhen: '兩至三週後核對有冇出現唔靠你提醒嘅實際改變。'
          };
        }
        return {
          doAction: pol.stillStuck
            ? '趁氣氛緩和約一次無指責冷靜對談，針對反覆僵局揀一件具體新做法共同試行 30 日。'
            : '保持平實有界線嘅互動，只以對方有冇針對上次核心問題交出可核實行動為準。',
          avoidAction: '忌因氣氛一時變暖就假裝舊問題無發生過，直接無條件退讓底線。',
          reviewWhen: '連續兩次互動後核對舊衝突點係咪真有實際改善。'
        };
      }
      if (stKey === 'self_focus') {
        return {
          doAction: pol.openSlow
            ? '守住自己作息與主線節奏之餘，如自然遇見尊重你步伐嘅同頻對象，可輕鬆交流一次（隨時保有拒絕空間）。'
            : '維持自己工作、休息與興趣節奏，可按意願出席低壓高質素交流圈累積支持網絡。',
          avoidAction: '忌為迎合社交氣氛而犧牲休息或勉強答應消耗精力嘅約會。',
          reviewWhen: '月底回看社交後精力係補充咗定被掏空。'
        };
      }
      if (stKey === 'considering_marriage') {
        return {
          doAction: s2 === 'done_smooth'
            ? '延續上次順利協作嘅經驗，趁阻力偏低把未傾掂嘅現實細節（如住屋、財務或長輩界線）寫成書面小共識。'
            : s2 === 'done_friction'
              ? '針對早前試跑暴露出嘅分工吃力位，趁氣氛平和重新劃分責任比例，再做一次縮小版驗證。'
              : '趁溝通阻力較低，安排一項可撤回嘅小型共同現實測試（如試算共同預算或具體分工），唔只停留喺口頭討論。',
          avoidAction: '忌只憑感性憧憬趕進度，跳過最關鍵嘅現實承擔分工。',
          reviewWhen: '完成該次具體共同安排後即時覆盤彼此承擔比例係咪公平。'
        };
      }
      if (stKey === 'ambiguous') {
        if (pol.yesActive) {
          return {
            doAction: s1 === 'define_rel'
              ? '對方既已主動約實時間，趁見面氣氛自在時核實履約表現，並溫和直接對齊彼此對關係方向嘅想法。'
              : '對方既已主動提出實期，今個月唔再催促首次約見，改為專心觀察對方守時度、改期處理與見面時係咪令你安心。',
            avoidAction: '忌將「肯約實日子」等同已經見過或已完全可靠，亦忌因焦慮又反覆催約。',
            reviewWhen: '見面 1–2 次後核對履約一致性與相處舒適度，再決定是否推進定位。'
          };
        }
        return {
          doAction: s1 === 'define_rel'
            ? '提出一次具體 90 分鐘日間見面並自然問清彼此關係方向，拒絕無限期模糊試用。'
            : '發出一次明確日子、時間與地點嘅 90 分鐘輕約邀請，同時照樣保留自己原有週末日程。',
          avoidAction: '忌長期停留喺文字猜心，或對方未落實就提前推掉自己行程。',
          reviewWhen: '發出邀約後 7 日內睇對方係爽快約實、主動補期定含糊拖延。'
        };
      }
      if (stKey === 'dating') {
        return {
          doAction: s2 === 'one_sided'
            ? '趁氣氛較順講清「以後有分歧各自冷靜上限同返枱時間」，停止次次得你單方面低頭補位。'
            : s2 === 'avoid_topic'
              ? '趁週末平靜開一次限時 15 分鐘輕傾，把平時大家扮無事避開嗰一件小事溫和拎出嚟搵折衷。'
              : '趁氣氛轉暖針對一件具體相處摩擦講清「我期望下次點做」，把事後修補升級成事前小默契。',
          avoidAction: '忌趁好氣氛一次過倒晒積壓幾個月嘅舊帳。',
          reviewWhen: '對話後兩週內觀察對方有冇按共識微調行動。'
        };
      }
      if (stKey === 'single') {
        return {
          doAction: s2 === 'screen_better'
            ? '保持輕鬆約見，重點用「守時、改期有冇主動補約、有小分歧時態度」三把尺提早篩走消耗型對象。'
            : (dims.opportunity >= 24 ? '主動出席 1–2 個可重複見返同一班人嘅固定線下活動（興趣班、運動組或熟人小聚），累積自然熟悉感。' : '揀 1 個貼合自己生活節奏嘅線下定點慢慢拓圈，遇合眼緣者安排 90 分鐘輕鬆日間短約。'),
          avoidAction: '忌因開局一時熱絡就急住理想化對方，跳過日常穩定度觀察。',
          reviewWhen: '見面 2–3 次或第 3 週後檢視對方言行與溫度是否一致。'
        };
      }
      return {
        doAction: dims.opportunity >= 24 ? '互動阻力較低，適合喺自然場合輕鬆交流、核實相處默契或對齊一件日常小安排。' : '氣氛溫和順行，適合平靜講清日常小期待或修補細微誤會。',
        avoidAction: '忌因為氣氛順暢而忽略核對實際言行一致性。',
        reviewWhen: '本月結束前檢視互動後心情係更踏實定更疲累。'
      };
    }

    if (dir === 'mixed') {
      if (stKey === 'married') {
        return {
          doAction: s1 === 'intimacy_dry'
            ? '生活事務多同時易感疏離，預先鎖死一晚唔講家事帳單嘅輕鬆對話，減低把雜務情緒帶入親密空間。'
            : '互動變多但意見亦易撞，家事、財務或界線決定改用「先私下列選項、隔日平靜拍板」減磨擦。',
          avoidAction: '忌喺雙方趕時間或疲倦時即場討論長輩、分工或大筆開支。',
          reviewWhen: '本節氣月尾覆核今個月係咪成功減少無謂爭執。'
        };
      }
      if (stKey === 'reconciling') {
        return {
          doAction: pol.changedAct
            ? '回溫同考驗並存，正好觀察對方近期具體改變喺壓力出現時站唔站得住腳。'
            : '容許有界線嘅理性對話核實立場，但把觀察期同最低標準講清，唔急於即時決定復合或切斷。',
          avoidAction: '忌喺情緒起伏最大嗰日用反話試探或迫對方即時表態。',
          reviewWhen: '冷靜觀察 2–3 週，只以具體行為一致性作準。'
        };
      }
      if (stKey === 'ambiguous' && pol.yesActive) {
        return {
          doAction: '對方肯約實見面但互動仍有磨合變數，專注核對守約、改期溝通同見面後嘅真實舒服度。',
          avoidAction: '忌未觀察履約表現就急住認定結果，亦忌忽略小警號。',
          reviewWhen: '月底核對對方「口頭熱情」同「實際守約」有冇落差。'
        };
      }
      return {
        doAction: '互動機會與磨合拉扯並存，適合輕鬆收集真實行為觀察，保持自己原本節奏唔急住定局。',
        avoidAction: '忌未看清對方壓力下反應就倉促投入過多時間、金錢或排他承諾。',
        reviewWhen: '本月尾核對對方「順境時嘅態度」同「有分歧時嘅處理」有冇落差。'
      };
    }

    if (dir === 'risk' || dir === 'mild_risk') {
      if (stKey === 'married') {
        return {
          doAction: s1 === 'intimacy_dry'
            ? '壓力偏重最易變成各自沉默，先約定每晚 10 分鐘放低電話互相聽下對方今日最攰嘅一件事。'
            : s1 === 'inlaws_kids'
              ? '涉及長輩或家庭界線容易擦火，務必先關埋門統一口徑，避免喺聚會現場硬碰。'
              : s1 === 'comm_fatigue'
                ? '一覺語氣升溫即刻啟動 20 分鐘暫停再重啟，每次只處理一件最細問題。'
                : '將耗力事務具體化分工，避免各自喺心裡累積暗帳；遇僵持先約定隔日再傾。',
          avoidAction: '忌翻舊帳或用冷處理懲罰對方；忌喺深夜疲倦時討論敏感家庭議題。',
          reviewWhen: '14 日後檢視衝突強度與耗力感有冇回落。'
        };
      }
      if (stKey === 'reconciling') {
        return {
          doAction: pol.changedAct
            ? '壓力上升正好客觀核對對方近期改變係咪經得起考驗，同時守好自己作息唔過度緊張。'
            : '停止反覆查探或單方面補救，將注意力放回自己生活節奏，清楚列出繼續與否嘅客觀行為底線。',
          avoidAction: '忌夜深情緒低落時傳長文攤牌、情緒勒索或無條件退讓底線。',
          reviewWhen: '本月尾按實際行為事實決定下一步，唔好無限期空等。'
        };
      }
      if (stKey === 'self_focus') {
        return {
          doAction: '守好自己工作同休息界線，對消耗情緒嘅曖昧或社交直接禮貌減少回覆頻率。',
          avoidAction: '忌因為怕尷尬而勉強應酬或承擔唔屬於自己嘅情緒壓力。',
          reviewWhen: '月底檢視自己係咪守得住原定作息同進度。'
        };
      }
      if (stKey === 'ambiguous') {
        return {
          doAction: pol.yesActive
            ? '壓力月特別留神改期或誤會時對方嘅溝通態度，先核實事實而唔靠估心事。'
            : '將觀察重點放喺對方會唔會主動落實見面同交代，減少單方面文字猜心。',
          avoidAction: '忌因為焦慮而連環追問，亦忌對方多次爽約仍幫對方搵藉口。',
          reviewWhen: '如連續兩次被模糊推託或無交代失約，即刻減慢投入重新評估。'
        };
      }
      if (stKey === 'dating' || stKey === 'considering_marriage') {
        return {
          doAction: '遇分歧時先講明「我想先停一停整理思路，聽晚八點再傾」，避免喺火遮眼當下講傷人說話。',
          avoidAction: '忌用冷戰失聯逃避問題，亦忌喺爭拗情緒最高峰時講分手或急推不可逆決定。',
          reviewWhen: '待情緒回落後 48 小時內針對單一具體問題傾出實際做法。'
        };
      }
      if (stKey === 'single') {
        return {
          doAction: '單身以篩選同觀察為主，放慢投入速度，重點睇新對象遇到臨時改期或分歧時嘅風度。',
          avoidAction: '忌因為寂寞或急於脫單而跳入訊號模糊、忽冷忽熱嘅關係。',
          reviewWhen: '過咗今個節氣月後再評估係咪值得進一步投入。'
        };
      }
      return {
        doAction: '放慢互動與決策節奏，無論係認識新朋友定與身邊人相處，都先核實具體事實同界線，唔好喺疲倦時硬拗。',
        avoidAction: '忌喺情緒起伏最高點作終局決定、冷戰失聯或盲目加碼投入。',
        reviewWhen: '過咗今個節氣月後按實際言行表現重新評估。'
      };
    }

    // calm / neutral
    return {
      doAction: stKey === 'married'
        ? (s1 === 'intimacy_dry' ? '平穩期正好固定每週留一段無雜務二人散步或傾計，慢慢養返熟悉溫度。' : '維持平穩日常默契，每週保留一次專心傾計時間並輕調細節已經好有效。')
        : stKey === 'self_focus'
          ? '按自己步伐做好手頭工作與生活安排，唔使為感情進度額外焦慮。'
          : (stKey === 'ambiguous' && pol.yesActive)
            ? '按約定輕鬆見面並觀察履約與相處自在度，無須急於催逼或過度解讀。'
            : '今個月感情線平穩無大波動，照日常節奏相處、整理界線或累積生活圈即可。',
      avoidAction: '忌無事搵事測試對方，或者自己腦補無依據嘅擔憂。',
      reviewWhen: '下一個重點節氣月前檢視一次即可。'
    };
  }

  function buildMonthlyLoveTipHtml(dir, postureLabel, supportFactors, opposingFactors, act) {
    const reasons = [];
    if (supportFactors.length) reasons.push(supportFactors[0].split('（')[0]);
    if (opposingFactors.length) reasons.push(opposingFactors[0].split('（')[0]);
    const basis = reasons.length ? `（${reasons.join('＋')}）` : '';
    if (dir === 'warm' || dir === 'mild_warm') {
      return `<b>❤️ 愛情【${postureLabel}】</b>${basis}：${act.doAction}`;
    }
    if (dir === 'mixed') {
      return `<b>❤️ 愛情【${postureLabel}】</b>${basis}：有互動契機但同時帶磨合拉扯——${act.doAction}${act.avoidAction}`;
    }
    if (dir === 'risk' || dir === 'mild_risk') {
      return `<b>❤️ 愛情【${postureLabel}】</b>${basis}：磨合壓力偏高——${act.doAction}${act.avoidAction}`;
    }
    return `<b>❤️ 愛情【平穩觀察】</b>：本月無強吉強忌引動，${act.doAction}`;
  }

  // Pick up to 3 genuine push months & up to 3 genuine caution months — GUARANTEED ZERO contradiction!
  function pickLoveFocusMonths(loveMonths) {
    // Push candidates: ONLY 'warm' or 'mild_warm' with strictly manageable friction (never 'risk', never high friction)
    const pushPool = loveMonths
      .filter(m => (m.dir === 'warm' || m.dir === 'mild_warm') && m.dimensions.friction <= 14 && (m.dimensions.opportunity + m.dimensions.warmth + m.dimensions.stability) >= 16)
      .sort((a, b) => (b.net - a.net) || ((b.dimensions.opportunity + b.dimensions.warmth) - (a.dimensions.opportunity + a.dimensions.warmth)) || (a.m - b.m));

    // Caution candidates: ONLY 'risk' or 'mixed' with genuine friction >= 22 (never 'warm')
    const cautionPool = loveMonths
      .filter(m => (m.dir === 'risk' || m.dir === 'mixed') && m.dimensions.friction >= 22)
      .sort((a, b) => (b.dimensions.friction - a.dimensions.friction) || (a.net - b.net) || (a.m - b.m));

    // If no pure 'warm' month exists, allow 'mixed' with strong opportunity (>= 26) as a clearly-labeled "contact-only (don't rush)" note, never as pure push!
    const mixedContactPool = loveMonths
      .filter(m => m.dir === 'mixed' && m.dimensions.opportunity >= 24)
      .sort((a, b) => (b.dimensions.opportunity - a.dimensions.opportunity) || (a.dimensions.friction - b.dimensions.friction));

    const pushWindows = pushPool.slice(0, 3);
    const pushIds = new Set(pushWindows.map(x => x.id));
    const cautionWindows = cautionPool.filter(x => !pushIds.has(x.id)).slice(0, 3);

    return {
      pushWindows,
      cautionWindows,
      mixedContactWindows: mixedContactPool.slice(0, 2)
    };
  }

  // ============================================================================
  // STAGE C: UNIFIED 3-SCALE TIMELINES (5-Year / 12-Month Rolling / 90-Day Plan)
  // ============================================================================
  function buildLoveTimelines(H, p, bz, zw, statusInfo, opts = {}) {
    const tz = p.tz || 'Asia/Hong_Kong';
    const lon = Number.isFinite(Number(p.lon)) ? Number(p.lon) : 114.17;
    const asOfObj = parseAsOfDate(opts.asOf || p.asOf, tz);
    const asOfYmd = asOfObj.ymd;
    const baseSolarYear = findSolarYearForDate(H, asOfYmd, tz, lon);
    const lovePlan = opts.lovePlan || null;

    // 1. Specified flowYear full 12 solar-term months (for Tab 3 FlowTab & Crossroads compatibility)
    const fyRanges = getSolarYearMonthRanges(H, p.flowYear, tz, lon);
    const fyZw = (zw && zw.fyZhi === ((p.flowYear - 4) % 12 + 12) % 12) ? zw : H.calcZiWei(bz, p.flowYear);
    const flowYearMonths = fyRanges.map(r => computeMonthlyLoveSignal(H, p, bz, fyZw, r, statusInfo, lovePlan));
    const flowYearFocus = pickLoveFocusMonths(flowYearMonths);
    const flowYearAnnual = computeAnnualLoveSignal(H, p, bz, p.flowYear, asOfYmd);

    // 2. Five-Year Outlook starting from asOf's solar year (remaining part of year 0 + next 4 solar years)
    const fiveYears = [];
    for (let offset = 0; offset < 5; offset++) {
      const yr = baseSolarYear + offset;
      const yrRanges = getSolarYearMonthRanges(H, yr, tz, lon);
      const yrStartYmd = offset === 0 ? asOfYmd : yrRanges[0].startYmd;
      const yrEndYmd = yrRanges[11].endYmd;
      const sig = computeAnnualLoveSignal(H, p, bz, yr, asOfYmd);
      const prevDy = offset > 0 ? fiveYears[offset - 1].dayunGz : null;
      const prevDx = offset > 0 ? fiveYears[offset - 1].dxGz : null;
      const transitionNotes = [];
      if (prevDy && prevDy !== sig.dayunGz) transitionNotes.push(`八字大運交接轉入【${sig.dayunGz}】`);
      if (prevDx && prevDx !== sig.dxGz) transitionNotes.push(`紫微大限交接轉入【${sig.dxPal}（${sig.dxGz}）】`);
      const isPartial = offset === 0 && cmpYmd(yrStartYmd, yrRanges[0].startYmd) > 0;
      const statusAction = buildAnnualStatusAction(sig, statusInfo, isPartial, lovePlan);
      fiveYears.push({
        ...sig,
        offset,
        isPartialCurrentYear: isPartial,
        rangeStartYmd: yrStartYmd,
        rangeEndYmd: yrEndYmd,
        rangeLabel: isPartial ? `${yrStartYmd} 至 ${yrEndYmd}（當年餘段）` : `${yrStartYmd} 至 ${yrEndYmd}`,
        transitionNotes,
        ageNote: `實歲約 ${yr - bz.solar.y} 歲（按年份差計；生日前減一歲）`,
        statusAction
      });
    }

    // 3. Twelve-Month Rolling Solar-Term Timeline from asOf (covering full 12 calendar months with zero gaps/overlaps)
    const candidateRanges = [
      ...getSolarYearMonthRanges(H, baseSolarYear, tz, lon),
      ...getSolarYearMonthRanges(H, baseSolarYear + 1, tz, lon),
      ...getSolarYearMonthRanges(H, baseSolarYear + 2, tz, lon)
    ];
    const targetEndObj = addCalendarDays(asOfObj.y + 1, asOfObj.m, asOfObj.d, -1);
    const targetEndYmd = targetEndObj.ymd;
    const zwCache = new Map();
    const getZwYear = y => {
      if (!zwCache.has(y)) zwCache.set(y, H.calcZiWei(bz, y));
      return zwCache.get(y);
    };

    const twelveMonths = [];
    for (const rng of candidateRanges) {
      if (cmpYmd(rng.endYmd, asOfYmd) < 0) continue;
      if (twelveMonths.length >= 12 && cmpYmd(rng.startYmd, targetEndYmd) > 0) break;
      const clippedStart = cmpYmd(rng.startYmd, asOfYmd) < 0 ? asOfYmd : rng.startYmd;
      const isHeadClip = clippedStart !== rng.startYmd;
      const sig = computeMonthlyLoveSignal(H, p, bz, getZwYear(rng.solarYear), rng, statusInfo, lovePlan);
      const item = {
        ...sig,
        seqIdx: twelveMonths.length + 1,
        effectiveStartYmd: clippedStart,
        effectiveEndYmd: rng.endYmd,
        isPartialSlice: isHeadClip,
        displayRange: `${clippedStart} 至 ${rng.endYmd}${isHeadClip ? '（本月餘段）' : ''}`,
        unambiguousTitle: `${rng.solarYear} ${rng.solarTermLabel}（${sig.gz}月）`
      };
      twelveMonths.push(item);
      if (twelveMonths.length >= 12 && cmpYmd(rng.endYmd, targetEndYmd) >= 0) break;
    }
    const rolling12Focus = pickLoveFocusMonths(twelveMonths);

    // 4. 90-Day Continuous Calendar Plan (Day 1-30, 31-60, 61-90 from asOf; UTC calendar offsets 0-29, 30-59, 60-89)
    const ninetyDays = [
      { stage: 1, dayStart: 1,  dayEnd: 30, startObj: asOfObj, endObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 29) },
      { stage: 2, dayStart: 31, dayEnd: 60, startObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 30), endObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 59) },
      { stage: 3, dayStart: 61, dayEnd: 90, startObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 60), endObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 89) }
    ].map(seg => {
      const sYmd = seg.startObj.ymd, eYmd = seg.endObj.ymd;
      const overlapping = twelveMonths.filter(m => cmpYmd(m.effectiveEndYmd, sYmd) >= 0 && cmpYmd(m.effectiveStartYmd, eYmd) <= 0);
      const leadM = overlapping[0] || twelveMonths[0];
      const hasRisk = overlapping.some(m => m.dir === 'risk' || m.dir === 'mixed' || m.dir === 'mild_risk');
      const hasWarm = overlapping.some(m => m.dir === 'warm' || m.dir === 'mild_warm');
      const signalSummary = overlapping.length > 1
        ? `橫跨 ${overlapping.map(m => `${m.unambiguousTitle}（${m.postureLabel}）`).join(' → ')}`
        : (leadM ? `${leadM.unambiguousTitle}（${leadM.postureLabel}）` : '平穩過渡');
      const stagePlan = build90DayStageCopy(seg.stage, statusInfo, { hasWarm, hasRisk, leadM, overlapping, signalSummary }, lovePlan);
      const pol = lovePlan?.policy || {};
      const stageTone = pol.noContact
        ? (hasRisk ? '零試探自護・防深夜衝動' : '零試探自護・穩住生活重心')
        : pol.notLooking
          ? (hasRisk ? '守住界線・婉拒消耗社交' : '聚焦當下目標・充實自己')
          : (hasRisk && hasWarm ? '機遇與謹慎並行（跨月節奏轉折）' : hasRisk ? '守界降溫為主' : hasWarm ? '順勢主動推進' : '穩步累積觀察');
      return {
        stage: seg.stage,
        label: `第 ${seg.dayStart}–${seg.dayEnd} 日`,
        startYmd: sYmd,
        endYmd: eYmd,
        dateRange: `${sYmd} 至 ${eYmd}`,
        overlappingMonths: overlapping.map(m => ({ id: m.id, title: m.unambiguousTitle, dir: m.dir, postureLabel: m.postureLabel, range: m.displayRange })),
        signalSummary,
        tone: stageTone,
        ...stagePlan
      };
    });

    return {
      engineVersion: ENGINE_VERSION,
      asOfYmd,
      tz,
      baseSolarYear,
      specifiedFlowYear: p.flowYear,
      isSpecifiedYearDifferentFromNow: p.flowYear !== baseSolarYear,
      flowYearAnnual,
      flowYearMonths,
      flowYearFocus,
      fiveYears,
      twelveMonths,
      rolling12Focus,
      ninetyDays
    };
  }

  function buildAnnualStatusAction(sig, statusInfo, isPartial, lovePlan) {
    const st = statusInfo.key;
    const s1 = statusInfo.sub1 || '';
    const s2 = statusInfo.sub2 || '';
    const pol = lovePlan?.policy || {};
    const prefix = isPartial ? '由報告日起至本節氣年尾，' : `${sig.year}年`;
    if (st === 'married') {
      const mTopic = s1 === 'intimacy_dry' ? '補回撇開家務帳單嘅二人情感連結'
        : s1 === 'inlaws_kids' ? '私下對齊長輩與家庭界線口徑'
        : s1 === 'comm_fatigue' ? '縮小重大決定討論範圍並用暫停重啟協議'
        : s1 === 'chores_split' ? '減少日常家務與照顧分工失衡'
        : '穩固日常相處默契與情感交流';
      if (sig.posture === 'caution') return `${prefix}重心放喺${mTopic}，敏感議題提早於平日輕鬆對齊規則，忌用冷處理累積怨氣。`;
      if (sig.posture === 'mixed') return `${prefix}生活事務變多亦易因節奏起磨擦；每季坐低檢視一次「${mTopic}」有冇真正落實。`;
      if (sig.posture === 'favorable') return `${prefix}溝通阻力偏低，適合推進雙方認同嘅生活小計劃並順勢${mTopic}。`;
      return `${prefix}婚姻線平穩，把精力留返做「${mTopic}」與定期情緒交流最見效。`;
    }
    if (st === 'reconciling') {
      if (pol.noContact || s2 === 'no_contact') {
        const relNote = (pol.stillStuck || s1 === 'still_stuck') ? '雖未正式分開但目前缺乏有效互動，' : '目前暫無實質互動，無資料判斷對方變化，';
        if (sig.posture === 'caution') return `${prefix}${relNote}忌深夜衝動聯絡、試探或託朋友打聽；穩守個人生活與可信朋友陪伴，絕唔為驗證而強行接觸。`;
        if (sig.posture === 'favorable') return `${prefix}${relNote}狀態較清朗，正好專注重建自己作息、工作同朋友支持圈；只喺日後對方主動、雙方願意且安全下先有條件再評估。`;
        return `${prefix}${relNote}所有行動以你自己掌控得到嘅生活重心與情緒平靜為主，唔以對方回應衡量進度。`;
      }
      if (pol.changedAct || s2 === 'changed_act') {
        if (sig.posture === 'caution') return `${prefix}壓力增加正好核實對方近期具體改變喺逆境下穩唔穩定，忌一次反覆就急躁攤牌，亦忌無底線退讓。`;
        if (sig.posture === 'favorable') return `${prefix}較利理性對談，趁順勢核對對方改變能否持續落地，確認穩定先逐步建立清晰協議。`;
        return `${prefix}肯定近期已見到嘅實際調整，同時繼續以行為持續度作客觀覆核。`;
      }
      if (sig.posture === 'caution') return `${prefix}唔適宜單靠情緒挽回或無限期等待；先訂下清晰行為觀察底線，無實質改變就準備收斂投入。`;
      if (sig.posture === 'mixed') return `${prefix}容易出現互動回溫但舊問題重現嘅拉扯，只睇「實際行為有冇改」，唔好因一時溫柔覆盤前功盡棄。`;
      if (sig.posture === 'favorable') return `${prefix}較易有理性對談契機；重點掌握喺自己可控制嘅界線與決定，唔押注預言對方必然回頭。`;
      return `${prefix}進度取決於雙方有冇針對核心卡點落實新做法，而非等外在運氣替你決定。`;
    }
    if (st === 'self_focus') {
      const keepGoal = s2 === 'keep_space' ? '獨立生活空間與情緒清靜'
        : s2 === 'keep_work' ? '事業衝刺與核心個人目標'
        : '個人休息作息與穩定支持網絡';
      if (pol.notLooking || s1 === 'not_looking') {
        if (sig.posture === 'favorable' || sig.posture === 'mixed') return `${prefix}精力與外在節奏偏順，正好用來鞏固「${keepGoal}」及建立高質素同行朋友網；尊重你無意拍拖嘅取態，無須轉向約會或確認關係。`;
        return `${prefix}安心將全部重心放喺「${keepGoal}」，對催拍拖或消耗你嘅社交提早禮貌拒絕。`;
      }
      if (sig.posture === 'favorable' || sig.posture === 'mixed') return `${prefix}守住「${keepGoal}」為前提，如自然遇見尊重你步調嘅人可慢慢了解，同時隨時保留拒絕消耗互動嘅權利。`;
      return `${prefix}安心專注「${keepGoal}」，對消耗精力嘅模糊社交提早說清界線。`;
    }
    if (st === 'considering_marriage') {
      if (sig.posture === 'caution') return `${prefix}先處理未傾掂嘅住屋、財務、長輩或人生方向分歧，未有具體協作驗證前唔好為趕進度拍板。`;
      if (sig.posture === 'mixed') return `${prefix}推進契機同現實磨擦會同時浮面，剛好用來檢驗兩個人點一齊解決難題。`;
      if (sig.posture === 'favorable') return `${prefix}${s2 === 'done_smooth' ? '延續過往順利協商基礎，適合把現實細節落成清楚書面共識' : '適合做一項可撤回嘅小型共同現實測試（如預算試算或分工協作），唔憑口頭承諾拍板'}。`;
      return `${prefix}按現實條件穩步推進，以雙方處理日常壓力嘅實際表現為準。`;
    }
    if (st === 'dating') {
      if (sig.posture === 'caution') return `${prefix}重在防微杜漸：把最易引爆爭執嘅日常議題拆細傾，避免喺疲倦或冷戰時作衝動決定。`;
      if (sig.posture === 'mixed') return `${prefix}關係有升溫空間但亦易因期待落差起拉扯，約定好「有不滿 48 小時內平靜講」最穩陣。`;
      if (sig.posture === 'favorable') return `${prefix}適合深化共同體驗與對齊未來一年方向，趁順風期把相處小協議定型。`;
      return `${prefix}維持穩定互動品質，重點留意雙方有冇定期修補日常小磨擦。`;
    }
    if (st === 'ambiguous') {
      if (pol.yesActive || s2 === 'yes_active') {
        if (sig.posture === 'caution') return `${prefix}對方雖肯講實期，仍須特別留神改期、守時同相處落差，唔好未核實履約就過度投入。`;
        if (sig.posture === 'favorable') return `${prefix}較利核實約見履約表現，確認相處踏實後自然對齊關係定位。`;
        return `${prefix}按對方實際守約度、改期處理同相處舒適度作客觀判斷，唔假設已履約亦無須重複催約。`;
      }
      if (sig.posture === 'caution') return `${prefix}最忌長期停留在模糊狀態自我消耗；設下清楚觀察期，睇對方願唔願意具體落實見面與定位。`;
      if (sig.posture === 'mixed') return `${prefix}對方可能時近時遠，用「有冇主動約見同交代」作客觀指標，唔好單靠聊天字句腦補。`;
      if (sig.posture === 'favorable') return `${prefix}適合由線上轉到線下實際相處，順勢核實彼此對關係嘅期待係咪同步。`;
      return `${prefix}保持輕鬆節奏，邊互動邊核對實際投入，避免一廂情願。`;
    }
    // single or unspecified
    if (sig.posture === 'caution') return `${prefix}感情變數與情緒耗損位較重，寧可放慢篩選速度、專心整理自己節奏，切忌為逃避孤單急住確認關係。`;
    if (sig.posture === 'mixed') return `${prefix}容易認識新面孔或出現互動火花，但同時帶有誤判風險；先由輕鬆交流觀察言行一致性，未了解清楚前唔急承諾。`;
    if (sig.posture === 'favorable') return `${prefix}屬相對適合主動擴闊圈子或深化高質素互動嘅年份，把握重點節氣月收集真實觀察。`;
    return `${prefix}流年未見劇烈外力催動，進展高度視乎日常清晰界線與可核實嘅互動表現。`;
  }

  // ============================================================================
  // COMPLETE 90-DAY 3-STAGE PLAN BUILDER (ALL 117 COMBOS × 8 NATAL MECHANISMS!)
  // Strictly separates signalSummary vs action; conditional Stage 2 & 3 phrasing;
  // NEVER puts chores-first on married intimacy_dry; NEVER probes on no_contact;
  // NEVER pushes dating/confirming relationship on self_focus / not_looking!
  // ============================================================================
  const MECH_90D_GUARD = {
    rush_takeover: { check: '留意有冇因為嫌對方慢半拍就即場講「等我嚟」自己接返手', cue: '等對方按自己步伐完成先作檢視' },
    high_standard: { check: '核對你介意嘅係底線結果，定只係做法步驟同你唔一樣', cue: '容許做法有差異、只守核心標準' },
    peace_swallow: { check: '留意有冇又笑住講「唔使啦／無所謂」而吞返真實疲倦', cue: '當下溫和講清一件具體需要' },
    equal_mental_load: { check: '檢查今個月係咪仲係得你一個記住晒所有時間表同細節', cue: '連「記住幾時做」都講清由邊個負責' },
    rumination_guard: { check: '有唔舒服時係咪喺 48 小時內平靜核實，而唔係心底暗扣分', cue: '用一句事實核實代替自己重播十次' },
    ideal_vs_real: { check: '把腦入面嘅理想畫面換成一件睇得見、計得到嘅具體約定', cue: '用真實日常表現校準預期' },
    spark_fade_check: { check: '比較「有好玩節目嗰日」同「普通忙碌平日」嘅尊重與耐性', cue: '用穩定細微兌現代替單看熱度' },
    logic_verify: { check: '一次只問清一個最關鍵事實，避免連環追問令氣氛僵硬', cue: '講清具體期望後留空間睇實際行動' }
  };

  function finalize90Stage(stageObj, signalSummary) {
    const howTo = stageObj.howTo || stageObj.action;
    const nextIfDone = stageObj.nextIfDone || '如果做到而且互動更順，按此節奏延續去下階段。';
    const nextIfNotDone = stageObj.nextIfNotDone || '如果未做到或遇阻力，縮小成一半規模再試一次，睇係時間定意願問題。';
    const nextIfNoData = stageObj.nextIfNoData || '如果暫時未有足夠互動資料，保持中性觀察而唔靠猜測下定論。';
    const stopCondition = stageObj.stopCondition || '如出現威嚇、控制、持續貶低或明確拒絕，即時以自身安全與界線為先，無須等足 90 日。';
    return {
      focus: stageObj.focus,
      action: stageObj.action,
      howTo,
      indicator: stageObj.indicator,
      nextIfDone,
      nextIfNotDone,
      nextIfNoData,
      stopCondition,
      pivot: `${nextIfDone} ${nextIfNotDone} 停止條件：${stopCondition}`,
      signalNote: signalSummary || ''
    };
  }

  function buildMarried90DayPlan(stage, s1, s2, mGuard, signalSummary) {
    // Complete 5 (sub1) × 4 (sub2) = 20 genuinely distinct 3-stage married plans!
    const table = {
      // 1. chores_split (家務／經濟／照顧分工唔均)
      'chores_split|share_exec': [
        {
          focus: '交接一件完整日常責任（連記住與收尾一併交出）',
          action: `揀 1 項最耗力嘅日常事務（如交費、補貨或每週兩晚收廚），同伴侶由規劃、記住到收尾整件事交接；同時${mGuard.cue}。`,
          indicator: `兩週內伴侶有冇唔靠你提醒就自行完成該項事務，而你亦做到「${mGuard.check}」。`,
          nextIfDone: '若首項交接順利，下階段再穩固為固定責任表。',
          nextIfNotDone: '若對方多次忘記或推回俾你，記錄具體情況，下月改以更小且有固定日期嘅項目重新傾。',
          nextIfNoData: '若因出差或突發家事未能試行，下月從頭安排完整兩週再觀察。'
        },
        {
          focus: '觀察有冇真正接手，唔中途接返手執手尾',
          action: `如果上個月有試過完整交接，今 30 日重點係放手唔微管理、只在約定週末核對結果；如果上個月未試成，今個月先由單一每週固定小責任起步並${mGuard.cue}。`,
          indicator: '一個月落嚟，你腦內「要提住人做嘢」嘅記憶負擔有冇實際減輕。',
          nextIfDone: '若對方穩定接手，第 61–90 日順勢修訂長期分工清單。',
          nextIfNotDone: '若仍然變返你兜底，坐低核對係時間撞期、標準唔同定唔願承擔。'
        },
        {
          focus: '修訂固定分工表與長久覆盤機制',
          action: '如果前兩個月試跑見效，用 20 分鐘把固定分工同每季覆核日寫落共同日曆；如果前兩段未有改善，坦白講清長期單向承擔嘅極限，必要時引入外包工具或專業輔導。',
          indicator: '整體家務耗力感有冇比 90 日前實質下降，雙方係咪維持平等商量。'
        }
      ],
      'chores_split|share_emotion': [
        {
          focus: '先被伴侶聽見疲倦感受，唔急住一開波就派任務清單',
          action: `趁晚飯後平靜時講明「今次唔係要你即刻執屋，只係好想你認真聽我講十分鐘最近頂住屋企事務有幾攰」，並${mGuard.cue}。`,
          indicator: `對方有冇放低電話專心回應你嘅辛苦，而非即刻嫌你囉嗦或俾指令；同步留意「${mGuard.check}」。`,
          nextIfDone: '若感受先被接住，下階段喺互相體諒下再共同揀一項分工試跑。',
          nextIfNotDone: '若對方逃避或反指責，記錄對話卡點，下月改用簡短書面表達減少現場硬碰。'
        },
        {
          focus: '由「理解彼此辛苦」過渡到自願分擔一件實事',
          action: '如果上個月對方肯坐低聆聽並體諒你，今 30 日請對方自己揀 1 件佢最願意幫手減輕你負擔嘅日常事試做兩週；如果上個月未傾成，先約定週末 15 分鐘無電話傾聽練習。',
          indicator: '對方嘅幫手係出於體諒你而主動提出，定仍然要你不斷催逼。'
        },
        {
          focus: '同步保養情緒被看見與日常互助',
          action: '如果前兩月情緒體諒同實際分擔都有起色，固定每兩週做一次 10 分鐘「互相多謝＋講一件最攰位」；若依然零傾聽零分擔，正視關係失衡並評估實質支援。',
          indicator: '你對分工嘅委屈感係咪由「無人明白」轉成「有商有量」。'
        }
      ],
      'chores_split|share_boundary': [
        {
          focus: '關埋門定清「小家庭分工標準」，唔由外人或長輩評論插手',
          action: `同伴侶私下對齊屋企日常整潔、照顧與開支標準，約定若長輩或外人對家務分工說三道四，由伴侶各自對自己嗰邊擋返去；同時${mGuard.cue}。`,
          indicator: `下一次親友評論家事時，伴侶有冇主動企你嗰邊維護共同標準；核對「${mGuard.check}」。`
        },
        {
          focus: '實測對外同陣線並收窄屋企額外人情雜務',
          action: '如果上個月已對齊口徑，今 30 日主動減少一項超出小家庭負荷嘅外務代勞，觀察伴侶有冇一齊守住；如果未傾掂口徑，今個月先就一件最常引起外界干涉嘅事寫低雙方底線。',
          indicator: '外來壓力減輕之後，你哋兩個人自己嘅分工摩擦係咪同步下降。'
        },
        {
          focus: '鞏固自主家庭界線與固定分工',
          action: '如果前 60 日內外分工都企得更穩，把共同界線同家事輪值定為常態；如果伴侶持續喺外人面前把家務壓力推返你身上，認真檢討同盟關係。',
          indicator: '家庭日常決定權係咪真正留喺你哋兩個人手上。'
        }
      ],
      'chores_split|': [
        {
          focus: '盤點最耗力事務，先確認你最需要係人手、傾聽定界線',
          action: `列低令你最攰嘅 2 件日常事務，平靜同伴侶傾一次睇卡位係「唔知點分」定「感受無被見到」；同時${mGuard.cue}。`,
          indicator: `今個月內能唔能夠針對其中 1 件事傾出雙方認同嘅第一步微調；留意「${mGuard.check}」。`
        },
        {
          focus: '就選好嘅 1 件小事試行兩週觀察反應',
          action: '如果上個月已傾出第一步做法，今 30 日認真試行兩週並觀察邊處順手、邊處卡住；如果上個月未傾成，縮小成一件 15 分鐘就傾完嘅日常小安排先試。',
          indicator: '試行後雙方口角或暗自積怨有冇實際減少。'
        },
        {
          focus: '按前 60 日真實體驗定下可持續分工',
          action: '如果試行有效，把好做法保留並每季輕檢一次；若連續 60 日毫無配合，清楚交代自己極限並調整生活安排。',
          indicator: '耗力感係咪有實際下降而唔只靠你硬撐。'
        }
      ],

      // 2. intimacy_dry (生活似室友，缺乏情緒連結同親密感) — ZERO chores-first when share_emotion/share_boundary/''!
      'intimacy_dry|share_emotion': [
        {
          focus: '重啟一次唔講家務帳單嘅短對話，先重新被彼此聽見',
          action: `本週約定一次 30 分鐘放低電話嘅散步或茶敘，開場明講「今晚唔處理家務、唔講帳單，淨係想互相聽下大家最近真係開心同真係攰嘅事」；同時${mGuard.cue}。`,
          indicator: `對話過程入面有冇重新出現專心聆聽、眼神交流同非事務性傾訴，而你亦做到「${mGuard.check}」。`,
          nextIfDone: '若呢次短對話氣氛明顯暖咗，第 31–60 日延伸成固定低壓共同體驗。',
          nextIfNotDone: '若對方一開始表現生疏或閃避，唔急住追問責怪，先改成每晚睡前 10 分鐘分享一件今日小事熱身。',
          nextIfNoData: '若因病或行程未能成行，下週優先鎖定一個平日黃昏半小時補返。'
        },
        {
          focus: '重建低壓共同體驗，跳出純粹功能性室友對話',
          action: '如果上個月試過唔講瑣事嘅短對話而且氣氛有回暖，今 30 日安排 2 次低門檻共同新體驗（如新餐廳、行海濱或睇一場戲後傾觀後感）；如果上個月未試成，今個月先落實第一次 30 分鐘無雜務散步。',
          indicator: '相處結束後雙方係覺得親近返少少，定又變返各碌各手機。',
          nextIfDone: '若共同體驗令笑容多返，第 61–90 日觀察雙方會唔會各自輪流主動發起。',
          nextIfNotDone: '若對方持續迴避任何情感交流，直接平靜講出你對室友化生活嘅真實失落。'
        },
        {
          focus: '觀察雙方會否主動延續親密連結',
          action: '如果前 60 日情感溫度有回升，睇對方會唔會唔靠你單方面安排亦主動發起下一次二人時光，並傾清長遠保養節奏；若連續 60 日仍全面拒絕情感交流，認真評估專業伴侶輔導。',
          indicator: '親密連結係咪由你單方面推動，變成雙方都期待同主動延續。'
        }
      ],
      'intimacy_dry|share_exec': [
        {
          focus: '交接一項固定雜務，專門為二人騰出唔再攰爆嘅拍拖空檔',
          action: `同伴侶講明「我好想我哋有精力拍返拖，不如將一項固定日常事務交俾你全權跟進，騰出星期五晚或週末 90 分鐘做純二人時光」；同時${mGuard.cue}。`,
          indicator: `騰出嚟嘅 90 分鐘有冇真正用來放鬆相處而唔係又被瑣事填滿；留意「${mGuard.check}」。`
        },
        {
          focus: '保護已騰出嘅二人時段並檢視精力回升',
          action: '如果上個月成功騰出空檔，今 30 日維持該項分工並把二人時段輪流由雙方發辦；如果上個月仍被家務吞噬，縮細為每兩週一次午間或黃昏 90 分鐘小約會先落地。',
          indicator: '雜務減壓之後，兩個人對彼此嘅耐性同親密意願係咪同步回升。'
        },
        {
          focus: '令「分擔實務＋固定二人約會」雙線常態化',
          action: '如果前 60 日兩邊都見效，把固定分工同每月兩次二人小約會寫入常規日曆；若雜務分開咗但對方依然零親密意願，坦誠核對雙方對感情溫度嘅真實期望。',
          indicator: '日常生活有冇由「剩返運作」轉回「有餘裕談情」。'
        }
      ],
      'intimacy_dry|share_boundary': [
        {
          focus: '私下商議對外保留二人專屬時間，唔讓應酬與外務塞滿週末',
          action: `同伴侶關埋門約定今個月保留至少兩個「唔排長輩聚會、唔接外務應酬」嘅純二人半日，由各自向自己嗰邊溫和交代；同時${mGuard.cue}。`,
          indicator: `約好嘅二人專屬時段有冇成功守住而冇臨時俾外務插隊；留意「${mGuard.check}」。`
        },
        {
          focus: '檢視守住對外界線後，二人空間能唔能夠自然回溫',
          action: '如果上個月成功守住二人留白，今 30 日喺呢段不受打擾嘅時間裡安排輕鬆散步與談心；如果上個月界線被外界打破，雙方平靜覆盤點解當時推唔掉並補強口徑。',
          indicator: '冇咗外界催促同應酬干擾後，兩個人關埋門相處係咪明顯輕鬆好多。'
        },
        {
          focus: '建立長期「家庭留白配額」，保障二人關係優先次序',
          action: '如果前 60 日二人留白有效改善疏離，把每月固定留白配額變成長期家庭規則；若伴侶始終把所有外人與原生家庭排喺二人空間之前，認真講明你嘅底線。',
          indicator: '伴侶有冇用實際行程證明二人關係喺佢心中嘅優先位置。'
        }
      ],
      'intimacy_dry|': [
        {
          focus: '打破室友慣性，安排一次完全唔講瑣事嘅輕鬆相處',
          action: `今個月安排一次 90 分鐘唔講家務、唔講工作帳單嘅散步或晚飯，觀察兩個人重新放鬆傾偈嘅真實狀態；同時${mGuard.cue}。`,
          indicator: `呢次相處入面，你哋仲有冇好奇對方近況同輕鬆笑出聲；留意「${mGuard.check}」。`
        },
        {
          focus: '確認令溫度回升嘅最有效方式（傾談、共同體驗定減壓）',
          action: '如果上個月相處氣氛唔錯，今 30 日試多一次新體驗並順口問伴侶「你最喜歡我哋點樣過二人時間」；如果上個月氣氛仍偏靜，減細門檻改成每晚 10 分鐘無電話互問近況。',
          indicator: '雙方有冇搵到一種兩個人都唔覺得造作嘅親密節奏。'
        },
        {
          focus: '檢視雙方係咪願意持續為親密感留位',
          action: '如果前 60 日有自然回溫，將有效做法定成每兩週一次小習慣；若連續 60 日都難以靠近，坦白討論彼此真正卡住嘅心結或尋求輔導協助。',
          indicator: '雙方有冇主動維持非事務性嘅情感連結。'
        }
      ],

      // 3. inlaws_kids (長輩相處界線或教養／家事觀念分歧 — NEVER assume user has children!)
      'inlaws_kids|share_boundary': [
        {
          focus: '私下確認雙方共識，約定統一對外口徑',
          action: `揀一個唔趕時間嘅晚上關埋門傾清 1 個最常引發兩代或外界干涉嘅議題，夾定統一簡短答法（「呢件事我哋兩個夾好咗」），並${mGuard.cue}。`,
          indicator: `雙方對嗰個核心議題有冇達成清楚一致底線，而你亦做到「${mGuard.check}」。`
        },
        {
          focus: '各自用同一口徑對自己原生家庭溫和溝通',
          action: '如果上個月已夾好口徑，今 30 日喺實際家庭聚會或聯絡時由各自對自己嗰邊出面交代，絕唔推伴侶去頂箭靶；如果未夾掂共識，今個月先收窄只對齊最急嗰 1 條界線。',
          indicator: '面對外界意見嗰一刻，伴侶係真係企你身邊撐場，定轉頭叫你算啦忍下。'
        },
        {
          focus: '檢視有冇互相支持，將有效界線定為常態',
          action: '如果前 60 日彼此有互相撐住、減少夾心壓力，事後多肯定對方並維持呢套做法；若伴侶反覆喺長輩面前倒戈令你孤軍作戰，必須嚴肅傾清小家庭優先原則。',
          indicator: '你喺面對大家庭壓力時係咪真正感到兩個人係同一陣線。'
        }
      ],
      'inlaws_kids|share_emotion': [
        {
          focus: '先聽見彼此夾喺家庭與長輩中間嘅真實壓力',
          action: `唔急住怪對方「淨係幫屋企人」，先各自用十分鐘平靜講出面對家庭觀念分歧時最委屈、最難做嘅地方；同時${mGuard.cue}。`,
          indicator: `對方聽完有冇真正理解你嘅壓力而非敷衍話「老人家係咁」；核對「${mGuard.check}」。`
        },
        {
          focus: '喺互相體諒基礎上，夾好下次聚會嘅減壓默契',
          action: '如果上個月彼此聽清咗對方難處，今 30 日喺下一次家庭聚會前約好一個照顧彼此嘅小動作（如控制停留時間、現場幫手轉話題）；如果未傾通，改以輕鬆散步各講一件最希望對方明白嘅感受。',
          indicator: '聚會前後你哋係互相安慰體諒，定返到屋企先大吵一場。'
        },
        {
          focus: '確認情緒支持與實際界線能同步落實',
          action: '如果前 60 日情緒上明顯更有默契，順勢把已達成嘅保護做法固定落嚟；若對方一直無視你嘅委屈，認真重議家庭參與頻率。',
          indicator: '涉及長輩與家庭觀念後，兩個人之間嘅餘震時間有冇大幅縮短。'
        }
      ],
      'inlaws_kids|share_exec': [
        {
          focus: '釐清與原生家庭相關嘅實際聯絡與事務分工',
          action: `把涉及雙方家庭嘅實務（如節日聯絡、探訪安排、採買或家庭教養／照顧分工）列明由邊個主力對接同執行，避免由你一個全包又捱鬧；同時${mGuard.cue}。`,
          indicator: `各自負責對接自己嗰邊家庭實務後，誤傳說話同過勞感有冇即時減少；留意「${mGuard.check}」。`
        },
        {
          focus: '試行對接分工兩至四週並檢視有冇越界插手',
          action: '如果上個月分好咗家庭事務對接，今 30 日按規則實行並唔代對方善後；如果未分好，今個月先由下一次家庭節日或探訪安排交返對方負責聯絡開始。',
          indicator: '伴侶有冇主動承擔起自己嗰邊家庭嘅聯絡與協調功夫。'
        },
        {
          focus: '覆盤家庭實務承擔比例並守住平衡',
          action: '如果前 60 日對接分工令雙方少咗摩擦，將呢套權責歸屬固定；若所有麻煩事務最後又跌返你一人身上，重新縮減超出負荷嘅家庭承諾。',
          indicator: '涉及大家庭嘅事務係咪做到各負其責而唔單邊透支。'
        }
      ],
      'inlaws_kids|': [
        {
          focus: '收窄單一最易引發磨擦嘅家庭觀念分歧，私下平和對齊',
          action: `抽出近期最常引起緊張嘅 1 件長輩或家庭觀念分歧，先喺兩個人單獨平靜時講清各自底線，絕唔喺聚會現場硬拗；同時${mGuard.cue}。`,
          indicator: `兩個人關埋門能唔能夠先搵到一個各自接受得到嘅折衷底線；留意「${mGuard.check}」。`
        },
        {
          focus: '喺下一次實際家庭互動試行新共識',
          action: '如果上個月已傾好折衷做法，今 30 日喺日常或聚會試用並事後用五分鐘平和覆盤；如果仲未有共識，先約定暫時降低高壓聚會密度留出緩衝。',
          indicator: '雙方面對外界觀念衝突時，有冇比以前冷靜同更有默契。'
        },
        {
          focus: '檢視界線維護與彼此支持度',
          action: '如果前 60 日摩擦明顯降溫，把有效界線變成固定做法；若分歧長期無法協調，考慮借第三方專業中立視角幫手整理。',
          indicator: '家庭觀念差異係咪已經可控，而唔再持續侵蝕伴侶感情。'
        }
      ],

      // 4. comm_fatigue (一講重要決定就各執一詞，懶得再傾)
      'comm_fatigue|share_emotion': [
        {
          focus: '縮小爭議話題，先練「聽完唔反駁」打破各執一詞',
          action: `暫停同時傾幾件大事，只揀 1 個小議題，約定每人輪流講 5 分鐘感受同擔心、另一方只重複重點唔駁嘴；同時${mGuard.cue}。`,
          indicator: `對話過程入面雙方聲量同防備心有冇明顯降落嚟；留意「${mGuard.check}」。`
        },
        {
          focus: '試用「20 分鐘暫停＋約定重啟」防止爭執拖到心死',
          action: '如果上個月試過限時傾聽而且氣氛較穩，今 30 日遇到意見分歧即刻啟用「先停 20 分鐘飲水、明晚八點返嚟再傾」協議；如果上個月仍好易拗爆，改為先用短文字各自寫三點擔心再面對面傾。',
          indicator: '遇上拗撬時能唔能夠成功煞停、並在約定時間平靜返枱。'
        },
        {
          focus: '檢視有冇實際修補，而非繼續各說各話',
          action: '如果前 60 日成功減少硬拗、傾出最少 1 個雙方接受嘅決定，把暫停重啟規則固定落嚟；若對方一直拒絕傾聽亦拒絕講時間重啟，認真評估溝通僵局嘅專業支援。',
          indicator: '你對開口同伴侶商量正事嘅抗拒感有冇實際下降。'
        }
      ],
      'comm_fatigue|share_exec': [
        {
          focus: '把爭論緊嘅大決定拆成兩個低風險小選項，先寫低再揀',
          action: `針對最常僵持嘅 1 個決定，唔靠口頭硬拗輸贏，各自寫低自己方案嘅具體預算、時間同分工步驟，隔晚交換睇完先平靜討論；同時${mGuard.cue}。`,
          indicator: `改用書面列清做法後，爭論焦點係咪由指責語氣轉去實際可行性；核對「${mGuard.check}」。`
        },
        {
          focus: '揀細規模版本試行兩週，用真實結果代替口舌之爭',
          action: '如果上個月雙方寫清咗方案，今 30 日就細範圍試跑折衷方案兩週睇實際效果；如果上個月仍無交集，把議題再斬半只先決定未來一個月嘅暫行安排。',
          indicator: '實試之後兩個人係咪更容易對齊事實而唔再空口拗。'
        },
        {
          focus: '用客觀試跑結果敲定長遠做法',
          action: '如果試跑後雙方滿意，直接定案並沿用呢套「先寫選項、細試再定」溝通法；若對方連試跑同書面溝通都長期推卸，檢視彼此決策權係咪嚴重失衡。',
          indicator: '重大決定係咪終於可以落地收尾而唔係無限期拖延。'
        }
      ],
      'comm_fatigue|share_boundary': [
        {
          focus: '排除外界雜音干擾，只留兩個人關埋門限時商量',
          action: `決定重大事項前約定暫時唔急住引入親友長輩意見添亂，兩個人先限時 25 分鐘講清各自最底線嘅兩件事；同時${mGuard.cue}。`,
          indicator: `抽走外來意見壓力後，兩個人直接傾係咪容易達成共識得多；留意「${mGuard.check}」。`
        },
        {
          focus: '練「暫停鍵＋統一對外」，避免爭論未完就向外吐苦水',
          action: '如果上個月關門商量較順，今 30 日守住「未傾掂先暫停隔日再傾、唔搵外人施壓伴侶」；如果仲係卡住，揀 1 位真正中立可信嘅專業意見做資料參考而唔站隊。',
          indicator: '雙方對彼此嘅防備心同被外人評頭品足嘅壓力有冇下降。'
        },
        {
          focus: '核對自主決策默契有冇真正建立',
          action: '如果前 60 日能獨立冷靜傾掂最少一件要事，鞏固呢份關門共識習慣；若每次分歧依然牽連外人令你孤立無援，必須明確重申界線。',
          indicator: '兩個人關埋門處理分歧嘅安全感有冇實質提升。'
        }
      ],
      'comm_fatigue|': [
        {
          focus: '先縮細議題範圍，練一次 15 分鐘無翻舊帳對談',
          action: `今個月只揀 1 件最唔想再拖嘅小決定，約定喺食飽唞夠嘅週末白晝傾 15 分鐘、絕唔提以前舊帳；同時${mGuard.cue}。`,
          indicator: `呢 15 分鐘係咪能平和完場而無演變成大吵或冷戰；核對「${mGuard.check}」。`
        },
        {
          focus: '加上「暫停與約定重啟時間」防線',
          action: '如果上個月 15 分鐘小對談順暢，今 30 日將同樣方法用喺稍大一點嘅議題並加上「一旦語氣變硬即停 20 分鐘再返嚟」；如果上個月仍起拗撬，改以書面輪流列三點取代即時口頭辯論。',
          indicator: '遇分歧時有冇出現實質修補動作而唔係懶得再傾。'
        },
        {
          focus: '檢視溝通疲勞有冇緩解並決定後續做法',
          action: '如果前 60 日對話質素明顯改善，保持每兩週一次簡短對齊防止積壓；若仍長期陷入沉默或硬碰，認真考慮伴侶溝通輔導。',
          indicator: '雙方對打開正經話題嘅意願有冇回升。'
        }
      ],

      // 5. '' (未選具體困擾 — 保持中性，嚴格跟 sub2 支援方向，絕唔一律當家務!)
      '|share_exec': [
        {
          focus: '由伴侶主動承擔一件具體日常事務開始，減低隱性記憶負荷',
          action: `未指定特定困擾下，針對你最希望伴侶分擔日常執行嘅方向，本週揀 1 件重複日常小事由對方全權接手，同時${mGuard.cue}。`,
          indicator: `兩週內對方有冇主動記得完成而唔使你提醒；留意「${mGuard.check}」。`
        },
        {
          focus: '檢視承擔持續度並微調合作節奏',
          action: '如果上個月交接順手，今 30 日維持該分工並肯定對方付出；如果上個月未有落實，縮小成一件更易記住嘅每週固定小任務再試。',
          indicator: '你對日常事務嘅心神消耗有冇實際減輕。'
        },
        {
          focus: '建立每季 20 分鐘輕鬆生活節奏覆盤',
          action: '如果前 60 日合作更順暢，把有效分工定為常態並保留二人放鬆時間；若始終難以落實，坦誠對齊雙方期望。',
          indicator: '日常協作係咪比 90 日前更有默契。'
        }
      ],
      '|share_emotion': [
        {
          focus: '建立每週一次純粹傾聽時段，先唔急住給解決指令',
          action: `針對你最希望被認真聆聽感受，今個月約定每週留 20 分鐘放低電話輪流分享近況，講明「先聽同理解、唔急住教點做」；同時${mGuard.cue}。`,
          indicator: `分享完之後你係咪感到情緒有被伴侶接住；留意「${mGuard.check}」。`
        },
        {
          focus: '延伸高質素傾聽去日常輕鬆相處',
          action: '如果上個月傾聽練習令距離拉近，今 30 日配合一次無雜務二人散步深化交流；如果對方仍慣性俾指令，溫和重複提醒「我淨係想你先聽我講完」。',
          indicator: '伴侶喺你攰或唔開心嗰陣，有冇多咗先陪伴後建議。'
        },
        {
          focus: '把情緒對齊變成婚姻日常保養習慣',
          action: '如果前 60 日互動更有溫度，固定保持呢個傾訴窗口；若對方長期逃避感受交流，坦白講清情緒連結對你嘅重要性。',
          indicator: '雙方喺平時講真話嘅安全感有冇明顯提升。'
        }
      ],
      '|share_boundary': [
        {
          focus: '就對外人與長輩嘅基本原則私下做一次輕鬆對齊',
          action: `針對你重視伴侶對外企同一陣線，今個月揀 1 件最容易俾外界干涉嘅生活話題，私下夾好雙方統一答法；同時${mGuard.cue}。`,
          indicator: `遇到外人提問或施壓時，伴侶有冇主動幫手維持雙方口徑；留意「${mGuard.check}」。`
        },
        {
          focus: '喺實際社交或家庭場合檢驗同陣線默契',
          action: '如果上個月已對齊口徑，今 30 日喺實際聚會後用五分鐘互相覆盤邊度撐得好好、邊度可以更順；如果仲未傾過，趁輕鬆晚飯先講清彼此最唔想俾外人插手嘅一件事。',
          indicator: '面對外界壓力時，你係咪覺得更有拍檔支撐。'
        },
        {
          focus: '鞏固小家庭自主邊界與相互信任',
          action: '如果前 60 日彼此撐場有效，多給予正面回饋將默契固化；若多次喺關鍵時刻缺乏支持，認真坐低重訂界線協議。',
          indicator: '外間雜音對你哋兩個人嘅影響力有冇明顯減少。'
        }
      ],
      '|': [
        {
          focus: '做一次 20 分鐘中性婚姻體檢，揀出最想微調嘅一件事',
          action: `未指定單一痛點下，趁週末平靜各講「一件最近好感謝對方嘅事」同「一件最想今個月微調嘅小事」；同時${mGuard.cue}。`,
          indicator: `能否喺零指責氣氛下達成一個雙方都輕鬆做到嘅小調整；留意「${mGuard.check}」。`
        },
        {
          focus: '連續試行選定嘅小調整並保留二人放鬆時間',
          action: '如果上個月選定咗微調方向，今 30 日試行並配合一次 90 分鐘輕鬆外出保持新鮮感；如果上個月未傾成，先由每晚 10 分鐘無電話閒聊開始熱身。',
          indicator: '日常相處嘅輕鬆度同體諒感有冇比上月好咗。'
        },
        {
          focus: '季度覆盤，維持細水長流嘅相處節奏',
          action: '總結前 60 日有效嘅相處做法，定下未來一季 1 個雙方期待嘅輕鬆小計劃；若發現隱藏消耗點，提早平靜打開商量。',
          indicator: '整體婚姻滿意度與安心感係咪保持穩定向好。'
        }
      ]
    };

    const key = `${s1}|${s2}`;
    const seq = table[key] || table['|'];
    const picked = seq[stage - 1] || seq[0];
    return finalize90Stage(picked, signalSummary);
  }

  function build90DayStageCopy(stage, statusInfo, ctx, lovePlan) {
    const st = statusInfo.key;
    const s1 = statusInfo.sub1 || '';
    const s2 = statusInfo.sub2 || '';
    const { hasWarm, hasRisk, signalSummary } = ctx;
    const mechKey = lovePlan?.mechanism?.key || 'peace_swallow';
    const mGuard = MECH_90D_GUARD[mechKey] || MECH_90D_GUARD.peace_swallow;
    const pol = lovePlan?.policy || {};

    // 1. MARRIED (20 complete combos × natal mechanism)
    if (st === 'married') {
      return buildMarried90DayPlan(stage, s1, s2, mGuard, signalSummary);
    }

    // 2. RECONCILING (all 20 combos, strict P0-01 no_contact & R1/R2/R3 compliance!)
    if (st === 'reconciling') {
      const isStill = pol.stillStuck || s1 === 'still_stuck';
      const s1Hook = s1 === 'miss_habit' ? '掛念熟悉陪伴感'
        : s1 === 'unwilling' ? '對過往付出未甘心'
        : s1 === 'test_retry' ? '想確認有冇條件解決舊問題'
        : isStill ? '仲未分開但卡喺冷淡／重複爭拗僵局'
        : '分合與去留拉扯';

      if (pol.noContact || s2 === 'no_contact') {
        const ncNote = isStill ? '雖然仲未正式分開，但目前暫缺有效互動、無資料判斷改變' : '目前暫無實質互動，本身就無資料可供判斷對方改定無改';
        if (stage === 1) return finalize90Stage({
          focus: '辨認情緒觸發點，徹底停用主動試探',
          action: `${ncNote}（核心卡在「${s1Hook}」）。今 30 日記錄每日最想聯絡嘅時段（例如星期五晚或深夜），寫低嗰刻想要嘅係「呢個人」定「有人陪嘅熟悉感」，絕唔發試探訊息、唔製造偶遇、唔託朋友打聽；同時${mGuard.cue}。`,
          indicator: `30 日內成功守住零主動試探，並清楚認出自己嘅情緒觸發時段；核對「${mGuard.check}」。`,
          nextIfDone: '若情緒起落開始平復，第 31–60 日轉入鞏固自己嘅生活支持網絡。',
          nextIfNotDone: '若中途忍唔住睇動態或想傳訊，立即搵可信老友傾十分鐘並將對話室靜音。',
          nextIfNoData: '零互動本身就係正常狀態，無須為收集資料而強行聯絡對方。'
        }, signalSummary);
        if (stage === 2) return finalize90Stage({
          focus: '穩定生活支援圈，用自己日程取代被動空等',
          action: '如果上個月成功辨認到觸發點並守住零試探，今 30 日約 1–2 位清醒老友食飯散步（明確講「想有人陪我行吓，唔使幫我打聽佢」），把原本留白嘅週末填回運動或興趣；如果上個月仍常反覆查探，今個月先落實連續 14 日靜音同早睡。',
          indicator: '週末同收工後，你嘅情緒支撐係來自自己與可信朋友，定仲掛住等一個冇出現嘅回應。',
          nextIfDone: '若生活重心明顯企穩，第 61–90 日純粹按自己狀態作清醒檢視。',
          nextIfNotDone: '若孤單感仍強，把高危時段預先排滿實體朋友或運動行程。'
        }, signalSummary);
        return finalize90Stage({
          focus: '按自己嘅平靜度與生活狀態檢視，唔靠對方回應定成敗',
          action: '如果前 60 日作息與心境都明顯回穩，用客觀狀態決定接下來嘅生活方向——唔需要等對方出現先算有結果；如果前兩段仍覺得反覆消耗，可考慮向可信親友或專業輔導傾訴卸壓。將來只有喺對方主動、雙方願意且完全安全嘅前提下，先有條件再重新核實。',
          indicator: '你今日嘅安心感同自尊係咪已經掌握喺自己手上，而唔繫於對方有冇聯絡。',
          nextIfDone: '繼續穩步過好自己嘅新生活章節。',
          nextIfNotDone: '繼續維持零試探自護界線並加強日常支持網。'
        }, signalSummary);
      }

      if (pol.changedAct || s2 === 'changed_act') {
        if (stage === 1) return finalize90Stage({
          focus: '客觀肯定近期具體改變，同時記錄穩定度',
          action: `既然近期確實見到對方有實際行為調整（針對「${s1Hook}」），今 30 日唔否定佢嘅誠意亦唔急住一步綁死，改為平實記錄呢份改變有冇真正對應上次核心卡點；同時${mGuard.cue}。`,
          indicator: `改變係咪連續 3–4 週都穩定存在，特別喺對方忙碌或攰嗰陣；核對「${mGuard.check}」。`,
          nextIfDone: '若改變持續滿一月，下階段檢驗出現小分歧時有冇回彈。',
          nextIfNotDone: '若只維持幾日就重演舊模式，清醒退返清晰距離。'
        }, signalSummary);
        if (stage === 2) return finalize90Stage({
          focus: '壓力與小分歧下核對改變係咪真長久',
          action: '如果上個月對方持續維持新做法，今 30 日透過一次普通日常協商或意見不同，觀察對方會唔會打回原形；如果上個月出現反覆，平靜核實一次係偶發失手定舊態復萌。',
          indicator: '遇到壓力或分歧時，對方係守住新溝通方式定瞬間退返舊模式。'
        }, signalSummary);
        return finalize90Stage({
          focus: '按 60 日連續行為紀錄決定新協議或止蝕',
          action: '如果前 60 日實際行為持續穩定且你相處得更踏實，商討清晰可持續嘅相處新協議；如果改變虎頭蛇尾或舊傷反覆重演，果斷止蝕唔再拖拉。',
          indicator: '你嘅決定係基於過去 60 日真實行為紀錄，而唔係一時感動。'
        }, signalSummary);
      }

      if (pol.wordsOnly || s2 === 'words_only') {
        if (stage === 1) return finalize90Stage({
          focus: '停止為口頭承諾加碼，講清 1 個可核實行為指標',
          action: `目前只有口頭表示未見實際行為改變（核心在「${s1Hook}」）。今 30 日唔再講千字道理，只講明 1 項必須見到實際做法改變嘅核心問題，之後停止追問督促；同時${mGuard.cue}。`,
          indicator: `講明之後 30 日內，對方有冇唔靠你提點就主動交出具體行為改動；核對「${mGuard.check}」。`
        }, signalSummary);
        if (stage === 2) return finalize90Stage({
          focus: '零改變就收回投入，有行動先觀察持續度',
          action: '如果上個月見到對方終於開始落實實際行動，今 30 日繼續平靜觀察穩定度；如果依然停喺講好聽說話無行動，正式減少單方面情緒投入並把週末放返自己生活。',
          indicator: '對方交出嘅係實質行動定繼續只得口頭保證。'
        }, signalSummary);
        return finalize90Stage({
          focus: '按事實定奪去留，唔再無限續期寬限',
          action: '如果前 60 日始終只口頭承諾零行為改變，果斷結束內耗收回心力；若真有持續落地改變且雙方互相尊重，先按清楚協議謹慎評估。',
          indicator: '有冇為自己守住事前訂好嘅客觀止蝕底線。'
        }, signalSummary);
      }

      // reconciling + sub2 === '' (skipped -> strictly neutral on whether changed or broken up!)
      if (stage === 1) return finalize90Stage({
        focus: isStill ? '針對僵局先核實雙方有冇共同調整意願' : '整理核心卡點事實，唔急住靠情緒下定論',
        action: `${isStill ? '仲未分開但長期卡喺僵局，' : `處於「${s1Hook}」而未確認近期改變狀況，`}今 30 日先白紙黑字寫低上次最核心嘅 2 個卡點，再按實際互動（而非猜測）核對有冇實質改善空間；同時${mGuard.cue}。`,
        indicator: `30 日後你係咪清楚寫得出實際行為證據（而非只憑感覺）；核對「${mGuard.check}」。`
      }, signalSummary);
      if (stage === 2) return finalize90Stage({
        focus: '有互動就測實事改善，無互動就穩住自己節奏',
        action: '如果上個月互動中有見到改善苗頭，今 30 日觀察壓力下能否持續；如果未有實質改善或缺乏互動，逐步把精力與週末時間放回自己生活與老友圈。',
        indicator: '過去 30 日自己嘅清醒度同情緒穩定度有冇提升。'
      }, signalSummary);
      return finalize90Stage({
        focus: '按前 60 日客觀事實作清晰決定',
        action: '整理過去 60 日實際發生過嘅互動證據：有持續互相尊重與實際改變先商討新協議；若持續消耗或毫無進展，體面收回心力向前行。',
        indicator: '決定係咪建基於可核實事實，兼令自己長期更平靜。'
      }, signalSummary);
    }

    // 3. SELF_FOCUS (all 12 combos — P0-03: not_looking NEVER turns into dating/confirming relationship in Stage 1, 2, or 3!)
    if (st === 'self_focus') {
      const keepMap = {
        keep_time: { focus1: '鎖死每週休息作息，砍走耗電應酬', item: '每週至少 2 段完全屬於自己休息、運動同唔排應酬嘅整塊時段', metric: '睡眠質素、精力回升與作息穩定度' },
        keep_space: { focus1: '守住獨立生活空間與低干擾聯絡界線', item: '關閉無謂私訊即時提醒、禮貌減頻消耗型閒聊並留足獨處清靜時光', metric: '獨處清靜度與唔再為回覆訊息焦慮' },
        keep_work: { focus1: '聚焦今個季度核心事業／個人里程碑', item: '每週鎖定 3 段無打擾深度專注時段推進頭號個人目標，婉拒分神社交', metric: '核心個人目標嘅實質推進進度' },
        '': { focus1: '先定立最想守住嘅生活重心與界線', item: '每週為自己保留固定充電與推進正事嘅時間表，唔讓外界節奏牽住走', metric: '日常精力平衡感與內心踏實度' }
      };
      const km = keepMap[s2] || keepMap[''];

      if (pol.notLooking || s1 === 'not_looking') {
        if (stage === 1) return finalize90Stage({
          focus: km.focus1,
          action: `完全尊重你短期無意拍拖嘅選擇：今 30 日實行「${km.item}」，面對親友催促或無謂邀約直接禮貌婉拒；同時${mGuard.cue}。`,
          indicator: `完成 30 日後，「${km.metric}」有冇明顯改善；核對「${mGuard.check}」。`,
          nextIfDone: '若重心守得穩、精力回升，第 31–60 日進一步清走剩餘消耗型人情。',
          nextIfNotDone: '若仍常被臨時邀約打亂，先準備好兩句禮貌婉拒短訊放喺備忘錄隨時用。',
          nextIfNoData: '按自己當月體感精力調整留白比例即可，無須理會外界感情時間表。'
        }, signalSummary);
        if (stage === 2) return finalize90Stage({
          focus: '減少無效社交消耗，鞏固滋養自己嘅支持網絡',
          action: `如果上個月成功守住「${km.item}」，今 30 日只保留 2–3 位傾完令你舒服充電嘅同頻老友或行業同行交流；如果上個月仍覺得被瑣事拉扯，今個月先刪掉兩項最耗電嘅無謂應酬。`,
          indicator: '出席完任何聚會後，你係覺得精神更清朗定被掏空。',
          nextIfDone: '若生活秩序同支持網都好穩，第 61–90 日聚焦檢視你定下嘅個人目標收成。',
          nextIfNotDone: '把拒絕消耗社交當成常態練習，守返屬於自己嘅空間。'
        }, signalSummary);
        return finalize90Stage({
          focus: '檢視休息、界線與當下生活目標收成',
          action: `總結前 60 日嘅「${km.metric}」：趁外在節奏平穩，把精力繼續投資喺令你長遠更有底氣嘅健康、儲蓄、興趣或事業主線，繼續按自己舒服步調過好眼前生活。`,
          indicator: '90 日後你對獨處生活與當下個人重心嘅掌控感與滿足度有冇上升。',
          nextIfDone: '繼續按自己時間表展開下一個季度嘅個人計劃。',
          nextIfNotDone: '再收緊耗電人際邊界，把時間優先留返俾自己。'
        }, signalSummary);
      }

      // self_focus + open_slow or skipped (never writes off open_slow, never forces not_looking when skipped!)
      if (stage === 1) return finalize90Stage({
        focus: km.focus1,
        action: `以自己生活為主軸：今 30 日先落實「${km.item}」${s1 === 'open_slow' ? '；同時保持自然開放，若碰巧遇上尊重你步伐嘅人唔使刻意避開，但隨時有權拒絕消耗互動' : '；未定死感情取態前，先令自己生活節奏夠穩夠舒服'}；並${mGuard.cue}。`,
        indicator: `30 日後「${km.metric}」有冇企穩，並核對「${mGuard.check}」。`
      }, signalSummary);
      if (stage === 2) return finalize90Stage({
        focus: s1 === 'open_slow' ? '守住主線同時用低壓標準輕看同頻互動' : '建立唔靠拍拖亦穩陣嘅支持網絡',
        action: `如果上個月生活重心已經企穩，今 30 日維繫 2–3 位高質素同頻朋友${s1 === 'open_slow' ? '，有合眼緣對象可安排一次 60–90 分鐘輕鬆交流（唔啱即禮貌停）' : '，按自己當下心情決定要唔要多認識新圈子'}；如果上個月仲好忙好攰，繼續優先保休息同主線。`,
        indicator: '所有社交往來有冇做到零勉強、唔打亂自己原本作息。'
      }, signalSummary);
      return finalize90Stage({
        focus: '按 60 日真實精力覆盤，由你自己決定下季留幾多空間',
        action: `檢視過去 60 日嘅「${km.metric}」：${s1 === 'open_slow' ? '如果期間自然遇到互相尊重、唔催迫你節奏嘅人，可按自己舒服速度繼續了解；如果暫無合拍者，繼續安心專注自己生活就好，絕唔為急脫單而將就。' : '問清楚自己下個季度想繼續全力專注自己，定留返少少空間俾輕鬆社交，決定權完全喺你自己手。'}`,
        indicator: '無論有冇新互動，你嘅情緒同生活重心依然由自己主導。'
      }, signalSummary);
    }

    // 4. AMBIGUOUS (all 12 combos — strict P1-03 yes_active + A1/A2 compliance!)
    if (st === 'ambiguous') {
      const a1Focus = s1 === 'define_rel' ? '釐清雙方關係定位'
        : s1 === 'contact_pace' ? '核對聯絡頻率同實際行動一致性'
        : s1 === 'meetup_gap' ? '由線上互動落實到現實見面質素'
        : '核實雙方真實投入度';

      if (pol.yesActive || s2 === 'yes_active') {
        const s1YaIntro = s1 === 'meetup_gap'
          ? '雖然過往曾經難落實見面，但對方近兩次既肯講出具體日子時間，今 30 日重點睇呢個提議能唔能真正落地兌現'
          : s1 === 'define_rel'
            ? '對方近兩次肯主動講出具體日子時間，今 30 日先核對提議能否落實，並在輕鬆相處中處理彼此對呢段關係定位嘅真實理解'
            : s1 === 'contact_pace'
              ? '要將「對方近期肯講具體見面日子」同「平日聯絡節奏忽近忽遠」分開睇：今 30 日同時核對見面提議能否兌現，以及見面以外平日交代係咪穩定'
              : '對方近兩次肯主動提出具體日子時間，今 30 日保持中性觀察，重點睇呢個提議能唔能真正落實兌現';
        if (stage === 1) return finalize90Stage({
          focus: s1 === 'define_rel' ? '核實見面提議落實度，並溫和對齊關係定位' : s1 === 'contact_pace' ? '分開核對見面落實度與平日聯絡節奏' : '觀察近期提出嘅見面日子能否真正兌現與相處舒適度',
          action: `${s1YaIntro}（唔再重複催首次試約，亦唔預先當成已見面；見面長度可由你建議約 90 分鐘輕鬆日間時段作參考，但唔假定對方已承諾固定時長）；重點留意守時、改期有冇交代同相處係咪自在；同時${mGuard.cue}。`,
          indicator: `對方提出嘅見面日子有冇順利兌現、相處後你個心係踏實定焦慮${s1 === 'contact_pace' ? '，以及見面前後平日聯絡節奏有冇大起大落' : s1 === 'define_rel' ? '，同提及方向時對方係清晰定閃避' : ''}；留意「${mGuard.check}」。`,
          nextIfDone: '若 1–2 次見面守約又舒服，下階段自然傾清彼此關係期望。',
          nextIfNotDone: '若臨場多次甩底又無補期，立刻按實際行為降溫，唔再用舊好印象幫對方搵藉口。'
        }, signalSummary);
        if (stage === 2) return finalize90Stage({
          focus: s1 === 'define_rel' ? '直球溫和對齊定位，睇雙方係咪朝同一方向' : '由單次見面核對日常穩定度與方向',
          action: `如果上個月見面履約穩定且相處舒服，今 30 日圍繞「${a1Focus}」輕鬆問清對方目前係認真排他了解定仲想保持開放；如果上個月出現多次改期或冷淡落差，放慢投入睇對方有冇主動補救。`,
          indicator: '提到方向同日常安排時，對方態度係坦誠清晰定含糊閃避。'
        }, signalSummary);
        return finalize90Stage({
          focus: '綜合 60 日履約與定位回應作清醒決定',
          action: '如果前 60 日對方言行一致、方向同你同步，可商量推進正式關係；如果見面雖有但始終避談定位或熱度大起大落，按自己時間成本果斷調整投入。',
          indicator: '投入對等度同心理踏實感係咪持續向上。'
        }, signalSummary);
      }

      if (pol.vagueDelay || s2 === 'vague_delay') {
        if (stage === 1) return finalize90Stage({
          focus: '發出一次有界線具體邀約，同時照排自己行程',
          action: `對方近期偏含糊「得閒再約」，今 30 日只發出一次明確日子、時間與地點嘅 90 分鐘日間邀請（針對「${a1Focus}」），同時保留自己原定週末安排，唔再用長篇文字無限陪伴；並${mGuard.cue}。`,
          indicator: `發出邀約後 7–10 日內，對方係爽快應約／主動另提實期，定繼續含糊帶過；核對「${mGuard.check}」。`
        }, signalSummary);
        if (stage === 2) return finalize90Stage({
          focus: '有實約先睇履約，再拖延即收斂投入',
          action: '如果上個月對方爽快落實並守約見面，今 30 日觀察對方有冇主動發起下一次同交代近況；如果連續兩次模糊推託，正式停止主動追約，把時間放返自己生活同其他朋友圈。',
          indicator: '對方喺你退後一步後，有冇實際行動補返主動度。'
        }, signalSummary);
        return finalize90Stage({
          focus: '結束無期限模糊拉扯，清晰定奪',
          action: '如果前 60 日依然停喺文字撩傾唔見面或迴避定位，禮貌歸回普通朋友區止蝕；若對方確已轉為穩定主動並有真實相處，先進一步核對關係方向。',
          indicator: '你係咪徹底跳出無限等候同單向猜心。'
        }, signalSummary);
      }

      // ambiguous + sub2 === '' (skipped -> NEVER assume active or vague_delay!)
      if (stage === 1) return finalize90Stage({
        focus: '未提供主動度前先用一次低壓具體提議核實',
        action: `既然未確認對方約見主動度（聚焦「${a1Focus}」），唔急住斷定佢係慢熱定拖延；今 30 日提出一次清晰輕鬆嘅 90 分鐘日間交流，收集真實回應資料；同時${mGuard.cue}。`,
        indicator: `發出提議後，對方嘅實際配合速度同交代方式點樣；核對「${mGuard.check}」。`
      }, signalSummary);
      if (stage === 2) return finalize90Stage({
        focus: '按首月收集到嘅實際配合度調整步伐',
        action: '如果上個月對方積極配合兼相處自在，今 30 日再安排一至兩次普通日常相處並核對方向；如果上個月對方多次推託無下文，收斂文字陪伴保護自己時間。',
        indicator: '互動係越嚟越明朗踏實，定越嚟越模糊耗神。'
      }, signalSummary);
      return finalize90Stage({
        focus: '60 日實況覆盤，決定推進定體面退後',
        action: '按過去 60 日可核實嘅見面、守信與尊重表現作決定：雙向清晰就自然推進；仍無實質進展就優雅保留普通朋友距離。',
        indicator: '決定係咪有足夠行為事實支持。'
      }, signalSummary);
    }

    // 5. DATING (all 20 combos — 4 sub1 × 3 sub2 + skips × natal mechanism!)
    if (st === 'dating') {
      const topicMap = {
        time_space: '陪伴密度與各自私人空間分配',
        money_habit: '消費習慣、約會分帳與儲蓄節奏',
        family_bound: '屋企人意見、朋友圈分寸與相處界線',
        trust_comm: '信任交代細節與講話語氣分寸',
        '': '最常重複嘅日常相處小磨擦'
      };
      const topic = topicMap[s1] || topicMap[''];
      if (stage === 1) {
        const s2Act = s2 === 'both_repair'
          ? `趁雙方都肯事後修補呢份優勢，喺平靜週末就「${topic}」定出 2 條事前預防小默契，唔使次次拗完先補救`
          : s2 === 'one_sided'
            ? `針對「${topic}」停止再由你單方面低頭破冰，講明「各自冷靜上限 24 小時、到點一齊返枱傾 15 分鐘」`
            : s2 === 'avoid_topic'
              ? `打破雙方平時扮無事避談嘅習慣，約定一個輕鬆下晝只用 10 分鐘和平打開「${topic}」入面最小嗰一步`
              : `揀「${topic}」入面最具體嘅一件小事，趁雙方唔攰時平靜講清「我希望下次可以點做」`;
        return finalize90Stage({
          focus: `針對「${topic}」建立第一步具體做法`,
          action: `${s2Act}；同時${mGuard.cue}。`,
          indicator: `未來兩週再遇「${topic}」相關情況時，雙方反應同以往有冇實質分別；核對「${mGuard.check}」。`
        }, signalSummary);
      }
      if (stage === 2) {
        const s2M2 = s2 === 'both_repair'
          ? `如果上個月定好嘅「${topic}」小默契行得順，今 30 日擴展一次輕壓力共同體驗深化信任；如果中途有甩漏，用十分鐘輕鬆微調條款。`
          : s2 === 'one_sided'
            ? `如果上個月講明冷靜時限後對方肯按時返枱傾「${topic}」，給予正面肯定繼續鞏固；如果對方依然長期冷處理等你低頭，認真核對關係互惠度。`
            : s2 === 'avoid_topic'
              ? `如果上個月成功破冰傾咗「${topic}」，今 30 日設每兩週一次 10 分鐘輕覆盤清走小介意；如果仍然講唔出口，試先寫低兩句簡短重點再交換睇。`
              : `如果上個月針對「${topic}」試過新做法，今 30 日觀察忙碌或意見不同時穩唔穩陣；如果未試成，縮細成一件即時做到嘅小約定先試。`;
        return finalize90Stage({
          focus: `在日常壓力下檢驗「${topic}」改善穩定度`,
          action: s2M2,
          indicator: `遇到小分歧時，雙方係越來越快搵到折衷，定又跌返舊循環。`
        }, signalSummary);
      }
      return finalize90Stage({
        focus: `覆盤 60 日磨合成果，決定下一階段默契`,
        action: `總結過去 60 日喺「${topic}」上嘅實質進展：如果雙方都肯調整並令彼此更安心，可順勢商量下階段共同計劃；若核心消耗點連續兩月零修補意願，清醒重估關係長遠可行性。`,
        indicator: '整體相處嘅安心度與雙向承擔感有冇實質提升。'
      }, signalSummary);
    }

    // 6. CONSIDERING MARRIAGE (all 20 combos — NEVER assume tried/succeeded/failed when sub2 skipped; NEVER assume cohab/property/kids/emigration!)
    if (st === 'considering_marriage') {
      const topicMap = {
        housing: '居住地點與生活空間安排',
        finance: '財務分工、透明帳目與儲蓄比例',
        family_line: '雙方原生家庭與長輩介入界線',
        life_dir: '事業節奏與未來人生大方向',
        '': '長遠共同生活嘅核心現實分工'
      };
      const topic = topicMap[s1] || topicMap[''];
      if (stage === 1) {
        const s2Act = s2 === 'done_smooth'
          ? `總結之前順利完成共同安排嘅有效做法，趁平靜把「${topic}」嘅關鍵共識落成清晰書面清單，並預先檢驗另一個壓力場景`
          : s2 === 'done_friction'
            ? `正視早前共同安排暴露嘅分工吃力位，暫緩不可逆決定，先把「${topic}」同日常責任重新劃分得更公平`
            : s2 === 'not_yet'
              ? `由口頭討論轉入一次可撤回嘅小型實戰試跑（例如就「${topic}」一齊做 30 日模擬預算、實地考察或明確分工小任務）`
              : `先核實你哋過往有冇一齊處理過具體現實安排，再就「${topic}」各自寫低最在意嘅兩條底線交換對齊`;
        return finalize90Stage({
          focus: `就「${topic}」落地核實真實協作`,
          action: `${s2Act}；同時${mGuard.cue}。`,
          indicator: `討論或試行「${topic}」時，對方係透明商量、公平分擔，定避談推卸；留意「${mGuard.check}」。`
        }, signalSummary);
      }
      if (stage === 2) return finalize90Stage({
        focus: `檢視壓力情境下「${topic}」嘅承擔比例`,
        action: s2 === 'done_friction'
          ? `如果上個月重分責任後你明顯覺得輕鬆返，今 30 日再試多一個壓力情境確認穩定度；如果吃力感完全無改，絕唔好抱住「結咗婚就會變」心態倉促拍板。`
          : `如果上個月已就「${topic}」做過書面清單或小型試跑，今 30 日檢驗當預算、時間或雙方意見撞期時點樣折衷；如果上個月未動手，今個月先完成一次可撤回小試跑。`,
        indicator: '出現現實限制或分歧時，係兩個人一齊承擔定得你單邊頂晒。'
      }, signalSummary);
      return finalize90Stage({
        focus: `以 60 日實戰協作決定長遠承諾節奏`,
        action: `對照過去 60 日處理「${topic}」嘅真實表現：分工清晰、尊重彼此底線先穩步推進長遠里程碑；若核心分歧始終無解或壓力嚴重失衡，留足時間再評或暫緩不可逆綁定。`,
        indicator: '你對步入下一階段嘅信心係來自真實合作紀錄，而唔係單憑期待。'
      }, signalSummary);
    }

    // 7. SINGLE (all 12 combos — differentiate few_chances/no_followup/hot_then_cold × expand_circle/screen_better/'')
    if (st === 'single') {
      const s1Act = s1 === 'few_chances'
        ? (s2 === 'screen_better' ? '揀 1 個背景較整齊、可重複見面嘅小規模實體活動（4–6 人），同時訂好三條基本尊重篩選尺' : '揀 1 個每兩週會見返同一班人嘅固定線下興趣／運動／進修圈，連續出席 2–3 次先累積自然熟悉感')
        : s1 === 'no_followup'
          ? (s2 === 'screen_better' ? '頭一週內由純文字轉成 90 分鐘輕鬆日間短約，即刻分辨對方係欠下一步定根本無心投入' : '同聊得來嘅對象喺 5–7 日內自然發出一次低門檻共同話題短約（如展覽或咖啡），減少文字拖淡')
          : s1 === 'hot_then_cold'
            ? (s2 === 'screen_better' ? '刻意放慢前兩週升溫速度，對比對方第 1 週同第 3 週嘅主動跟進與守約度，早啲篩走三分鐘熱度' : '跳出純高刺激短聊，轉入固定週期線下圈子，由細水長流嘅熟悉度認識穩陣對象')
            : (s2 === 'expand_circle' ? '本月出席 2 次貼合自己生活節奏嘅線下小聚或興趣班，自然認識 2–3 位新朋友' : s2 === 'screen_better' ? '寫清你頭三次見面最睇重嘅三項日常尊重行為，唔啱即優雅止蝕' : '按自己舒服步伐出席 1–2 個自然線下場合，兼顧認識新朋友與觀察言行一致');
      if (stage === 1) return finalize90Stage({
        focus: s2 === 'screen_better' ? '用日常行為尺提早篩選，唔為開局熱度急押注' : '啟動可重複見面嘅合適生活圈或具體短約',
        action: `${s1Act}；同時${mGuard.cue}。`,
        indicator: `30 日後你有冇喺無勉強狀態下收集到真實線下互動觀察；核對「${mGuard.check}」。`
      }, signalSummary);
      if (stage === 2) return finalize90Stage({
        focus: '檢驗熱度過後嘅穩定跟進，或換去更合拍圈子',
        action: `如果上個月認識到合眼緣嘅朋友，今 30 日觀察熱度回落後對方仲守唔守時、改期會唔會補約；如果上個月嘅活動圈子令你覺得唔對頻，今個月果斷轉去另一類較貼近自己興趣嘅場合。`,
        indicator: '互動對象喺普通忙碌平日依然保持穩定禮貌與主動度。'
      }, signalSummary);
      return finalize90Stage({
        focus: '覆盤 60 日圈子與互動質素，只留雙向尊重關係',
        action: `整理過去 60 日嘅線下體驗：值得深入了解嘅對象可自然增加日常相處；如果暫未遇到合拍人選，保留令你開心充電嘅新朋友圈並微調篩選策略，絕唔為寂寞將就。`,
        indicator: '你對自己識人與辨人嘅節奏係咪比 90 日前更從容有把握。'
      }, signalSummary);
    }

    // 8. UNSPECIFIED (neutral, zero marital/breakup/partner assumption, modulated by natal mechanism!)
    if (stage === 1) return finalize90Stage({
      focus: '以日常可核實小事觀察相處節奏（保持中性不預設現況）',
      action: `未指定目前感情階段下，今 30 日無論係認識新朋友定與身邊重要對象相處，都先觀察「守時、有交代、尊重界線」三件小事；並特別留意自己嘅本命傾向——${mGuard.cue}。`,
      indicator: `完成 30 日後，檢視「${mGuard.check}」有冇幫你減低無謂內耗。`
    }, signalSummary);
    if (stage === 2) return finalize90Stage({
      focus: '用一次平靜講清需要去核對對方真實回應',
      action: '如果上個月留意到某個令你唔太舒服嘅小模式，今 30 日揀一個平靜時機溫和講清你嘅期望一次；如果上個月互動平順，繼續保持雙向對等與個人生活留白。',
      indicator: '當你清晰表達界線後，身邊人係尊重配合定迴避施壓。'
    }, signalSummary);
    return finalize90Stage({
      focus: '覆盤 60 日真實互動體驗，決定投入深淺',
      action: '對照過去 60 日嘅真實相處感受（而非一時感覺或外間壓力）：保留令你踏實、尊重彼此節奏嘅互動，對反覆消耗或模糊失信果斷放慢步伐。',
      indicator: '整體關係與個人生活嘅安心度係咪更平衡。'
    }, signalSummary);
  }

  // ============================================================================
  // UNIFIED CROSSROADS + DIAGNOSIS + FULL ANALYSIS ENTRYPOINT
  // ============================================================================
  function buildCrossroadsLoveResult(natal, statusInfo, timelines, p, lovePlan) {
    const annual = timelines.flowYearAnnual;
    const focus = timelines.flowYearFocus;
    const fy = p.flowYear;
    const pol = lovePlan?.policy || {};

    // Score derived directly from annual & monthly love dimensions (never overall fortune!)
    let score = 62;
    score += Math.round((annual.dimensions.opportunity * 0.22 + annual.dimensions.warmth * 0.25 + annual.dimensions.stability * 0.20) - (annual.dimensions.friction * 0.42));
    if (focus.pushWindows.length >= 2) score += 6;
    if (focus.cautionWindows.length >= 3) score -= 8;
    if (natal.riskLevel === 'high') score -= 4;
    score = Math.max(28, Math.min(92, Math.round(score)));

    const cls = (annual.posture === 'caution' || score <= 48) ? 'danger'
      : (annual.posture === 'favorable' && score >= 68) ? 'good' : 'warn';
    const light = pol.noContact
      ? (cls === 'danger' ? '🔴 紅燈・情緒波動偏重，嚴守零試探自護界線' : '🟡 黃燈・暫無實質互動，穩守個人生活重心不試探')
      : pol.notLooking
        ? (cls === 'good' ? '🟢 綠燈・精力節奏順暢，專心推進個人目標與休息' : '🟡 黃燈・人際雜音偏多，守好自己空間與休息節奏')
        : (cls === 'good' ? '🟢 綠燈・感情節奏偏順，宜按步推進'
          : cls === 'danger' ? '🔴 紅燈・磨合變數較重，宜先守界線忌急判'
            : '🟡 黃燈・機遇與磨合並存，小步觀察忌 All-in');

    const ev = [];
    ev.push(`【本命感情底盤】日支坐【${natal.dzSS}】× 紫微夫妻宮【${natal.qiBright.join('・') || '空宮'}】${natal.qiIsBorrowed ? '（借對宮）' : ''}${natal.qiSha.length ? '＋' + natal.qiSha.join('・') : ''}；第一藥神【${natal.primaryWxName}】${natal.hasAttractionVsLongtermSplit ? '（留意「最初心動點」與「長久舒服條件」可能不同）' : ''}。`);
    ev.push(`【${fy}流年感情直斷・${annual.tag}】${annual.body}`);

    if (statusInfo.isUserStated) {
      const subParts = [statusInfo.sub1Txt, statusInfo.sub2Txt].filter(Boolean);
      ev.push(`【按你自述現況：${statusInfo.label}】${subParts.length ? '你補充了「' + subParts.join('；') + '」。' : ''}${timelines.fiveYears[0]?.year === fy ? timelines.fiveYears[0].statusAction : buildAnnualStatusAction(annual, statusInfo, false, lovePlan)}`);
    }

    const fmtWin = m => {
      const startDisp = m.startYmd.startsWith(String(fy)) ? m.startMd : `${m.startYmd.slice(0, 4)}/${m.startMd}`;
      return `<span style="white-space:nowrap;">${m.solarTermLabel}（${startDisp}起）</span>`;
    };
    let bestWin = '';
    if (focus.pushWindows.length) {
      bestWin = focus.pushWindows.slice(0, 2).map(fmtWin).join('、') + (pol.noContact ? '（宜整理重心與見可信朋友，非聯絡對方）' : pol.notLooking ? '（宜充電推進個人目標，非拍拖約見）' : '');
    } else if (focus.mixedContactWindows.length) {
      bestWin = `${fmtWin(focus.mixedContactWindows[0])}${pol.noContact ? '（穩守日常、唔作主動試探）' : pol.notLooking ? '（守好個人重心即可）' : '（可輕鬆接觸，未宜急定承諾）'}`;
    } else {
      bestWin = `${fy}年未見單一強勢波動月（按日常穩定節奏過好當下即可）`;
    }

    let avoidWin = '';
    if (focus.cautionWindows.length) {
      avoidWin = focus.cautionWindows.slice(0, 2).map(fmtWin).join('、');
    } else {
      avoidWin = `${fy}年未見明顯高壓衝突月（維持平常分寸即可）`;
    }

    // Add explicit window explanation line (100% synced with FlowTab & lovePlan!)
    if (focus.pushWindows.length || focus.cautionWindows.length) {
      const parts = [];
      if (focus.pushWindows.length) {
        const b = focus.pushWindows[0];
        const pLbl = pol.noContact ? '較利穩守個人生活與朋友陪伴（唔作試探）'
          : pol.notLooking ? '較利推進個人目標與休息充電（非約見拍拖）'
          : '較適合互動／推進';
        parts.push(`${pLbl}：${b.solarTermLabel}（${b.dateRangeYmd}，${b.postureLabel}）`);
      }
      if (focus.cautionWindows.length) {
        const c = focus.cautionWindows[0];
        parts.push(`需留神降溫：${c.solarTermLabel}（${c.dateRangeYmd}，${c.postureLabel}）`);
      }
      ev.push(`【${fy}感情專項月度窗口】${parts.join('；')}。`);
    }

    // Status-specific nextMove governed by lovePlan
    const nextMove = buildCrossroadsStatusNextMove(statusInfo, focus, annual, lovePlan);

    return {
      key: 'love',
      score,
      cls,
      light,
      ev,
      nextMove,
      bestWin,
      avoidWin,
      bestMonths: focus.pushWindows.map(x => x.m),
      avoidMonths: focus.cautionWindows.map(x => x.m),
      sourceTag: 'love_unified_v2'
    };
  }

  function buildCrossroadsStatusNextMove(statusInfo, focus, annual, lovePlan) {
    const b0 = focus.pushWindows[0];
    const c0 = focus.cautionWindows[0];
    const bTxt = b0 ? `${b0.solarTermLabel}（${b0.startMd}起）` : '下一個節奏較順嘅時期';
    const cTxt = c0 ? `${c0.solarTermLabel}（${c0.startMd}起）` : '情緒起伏較大時';
    const st = statusInfo.key;
    const pol = lovePlan?.policy || {};

    if (st === 'single') {
      return b0
        ? `鎖定 ${bTxt} 主動出席 1–2 個貼合生活節奏嘅線下場合，以「守時、尊重、言行一致」篩人；${c0 ? `去到 ${cTxt} 放慢投入速度，避開忽冷忽熱對象。` : '唔急於一次見面就下結論。'}`
        : `今個流年無強烈外在桃花催動，由今個月起先建立 1 個固定興趣／專業圈子，同時避開喺 ${cTxt} 為寂寞將就。`;
    }
    if (st === 'ambiguous') {
      if (pol.yesActive || statusInfo.sub2 === 'yes_active') {
        return `既然對方近期有主動約實時間，唔再催促首次試約，改為觀察見面守約度、改期處理與相處舒適度${statusInfo.sub1 === 'define_rel' ? '，履約穩定後自然問清定位' : ''}${b0 ? `（${bTxt} 較利核實共識）` : ''}；${c0 ? `去到 ${cTxt} 留意語氣分寸，唔好靠估。` : '以實際表現為準。'}`;
      }
      if (!statusInfo.sub2) {
        return `先用一次具體日子與地點嘅 90 分鐘輕鬆短約核實雙方節奏${b0 ? `（${bTxt} 氣氛較順）` : ''}，未有明確事實前唔急住推斷對方心意；${c0 ? `遇 ${cTxt} 先放慢步調。` : '以實際互動一致性為準。'}`;
      }
      return `本週發起一次「有具體日子、時間與地點」嘅 90 分鐘輕鬆邀約，同時照排自己行程${b0 ? `（${bTxt} 較利核實誠意）` : ''}；若對方喺 ${cTxt} 前仍只靠文字拖延唔落實，立即收斂投入。`;
    }
    if (st === 'dating') {
      return b0
        ? `趁 ${bTxt} 氣氛較順，針對一件日常小磨擦用「我希望下次點做」平靜對齊；遇到 ${cTxt} 先約定暫停整理思路再傾，唔好積怨或翻舊帳。`
        : `揀一件最常重複嘅相處磨擦，本週喺平靜時講清具體做法，特別喺 ${cTxt} 避開夜深疲倦爭論。`;
    }
    if (st === 'considering_marriage') {
      if (statusInfo.sub2 === 'done_smooth') {
        return `既然過往共同安排有過順利磨合經驗，趁 ${bTxt} 把未傾掂嘅現實細節（如住屋／財務／長輩界線）寫成書面共識；${c0 ? `${cTxt} 放慢節奏核對，忌急推落實。` : '保持透明步伐最穩陣。'}`;
      }
      return `喺 ${bTxt} 前後一齊執行或覆盤一項可撤回嘅具體現實安排（預算試算或分工小試）核實協作；涉及長輩或財務未傾掂前，唔好喺 ${cTxt} 倉促拍板。`;
    }
    if (st === 'married') {
      const mLine = statusInfo.sub1 === 'intimacy_dry'
        ? `先補回一次撇開家務帳單嘅 90 分鐘二人輕鬆相處與認真傾聽${b0 ? `（${bTxt} 氣氛較和順）` : ''}`
        : statusInfo.sub1 === 'inlaws_kids'
          ? `先關埋門私下對齊家庭與長輩界線口徑${b0 ? `（${bTxt} 阻力較低）` : ''}，再各自溫和對自己嗰邊交代`
          : statusInfo.sub1 === 'comm_fatigue'
            ? `先把爭議收窄為單一小議題並啟用「20 分鐘暫停重啟」協議${b0 ? `（${bTxt} 較易對齊）` : ''}`
            : `先抽出一項最耗力嘅相處或分工環節，本週同伴侶平靜對齊做法${b0 ? `（${bTxt} 較利協商）` : ''}`;
      return `${mLine}；${c0 ? `${cTxt} 務必避免喺疲倦時硬碰。` : '每季輕鬆檢視一次默契最見效。'}`;
    }
    if (st === 'reconciling') {
      if (pol.changedAct || statusInfo.sub2 === 'changed_act') {
        return `既然最近見到具體行為改變，用 30 日平實觀察呢份改變能唔能夠持續回應舊問題${b0 ? `（${bTxt} 較利理性對談）` : ''}；${c0 ? `${cTxt} 忌因為一次反覆就急躁攤牌。` : '確認穩定先逐步建立新協議。'}`;
      }
      if (pol.noContact || statusInfo.sub2 === 'no_contact') {
        return `目前未有實質互動，無從推斷對方有冇改，亦切忌為咗試探而強行主動聯絡或託人打聽；先把注意力放返自己日常節奏與可信朋友陪伴${c0 ? `，尤其 ${cTxt} 忌深夜衝動傳訊。` : '。'}`;
      }
      return `寫低核心卡點，用 30 日只觀察「有冇實際行為改變」而唔只聽承諾；${c0 ? `${cTxt} 切忌深夜情緒攤牌或無限期空等。` : '若連續兩次互動仍重演舊模式，果斷設止蝕界線。'}`;
    }
    if (st === 'self_focus') {
      const keepTxt = statusInfo.sub2 === 'keep_space'
        ? '守住獨立空間與情緒清靜，對消耗你嘅聯絡溫和減頻'
        : statusInfo.sub2 === 'keep_work'
          ? '把時間留俾當下事業同核心目標，唔為無謂社交分神'
          : '每週鎖定專屬休息與個人日程，唔讓臨時聚會打亂作息';
      return (pol.notLooking || statusInfo.sub1 === 'not_looking')
        ? `${keepTxt}；${b0 ? `${bTxt} 精力較順正好用來充電同鞏固支持網絡，` : ''}完全無須為催促而安排約會或拍拖。`
        : `${keepTxt}；${b0 ? `即使 ${bTxt} 人緣較活絡，` : ''}只同尊重你節奏嘅人維持輕鬆往來，隨時有權婉拒消耗互動。`;
    }
    // unspecified
    return b0
      ? `如想主動拓展或深化互動，可留意 ${bTxt} 嘅順行窗口；遇 ${cTxt} 先放慢節奏核實事實，避免喺情緒未穩時作長遠承諾。`
      : `本年感情以穩步觀察為主，將判斷交俾日常可核實嘅言行一致性，並特別留意 ${cTxt} 嘅溝通耐性。`;
  }

  // Build status-differentiated BaZi Diagnosis Love section (governed by lovePlan!)
  function buildDiagnosisLoveSummary(natal, statusInfo, timelines, thesis, lovePlan) {
    const firstMed = (thesis && thesis.firstMed) || natal.primaryWxName;
    const st = statusInfo.key;
    const seg1 = timelines.ninetyDays[0];
    const b0 = timelines.flowYearFocus.pushWindows[0];
    const c0 = timelines.flowYearFocus.cautionWindows[0];
    const pol = lovePlan?.policy || {};

    let stageAction = '';
    if (st === 'single') {
      stageAction = `按你自述【${statusInfo.label}】：先以「有冇守時、肯唔肯具體約下次、有分歧時會唔會黑面」三個日常行為篩人；${b0 ? `${timelines.specifiedFlowYear}年較順互動窗口在 ${b0.solarTermLabel}（${b0.startMd}起），` : ''}揀貼近五行調候【${firstMed}】生活節奏嘅場合最易遇同頻對象。${statusInfo.sub1Txt ? `針對你提到「${statusInfo.sub1Txt}」，首 30 日重點係：${seg1.action}` : ''}`;
    } else if (st === 'ambiguous') {
      stageAction = (pol.yesActive || statusInfo.sub2 === 'yes_active')
        ? `按你自述【${statusInfo.label}】（近期對方有主動約實時間）：唔再催促首次試約亦唔預先當已履約，今個月重點睇守時、改期處理同相處舒適度${statusInfo.sub1 === 'define_rel' ? '，穩定後再溫和問清定位' : ''}；${c0 ? `遇 ${c0.solarTermLabel} 留神語氣分寸。` : '以實際表現為準。'}`
        : (!statusInfo.sub2
          ? `按你自述【${statusInfo.label}】：尚未核實對方約見主動度前唔急住下結論，先用一次「具體日期＋地點」90 分鐘輕鬆短約收集真實回饋；${c0 ? `遇 ${c0.solarTermLabel} 忌靠估心事。` : '以實際配合度為準。'}`
          : `按你自述【${statusInfo.label}】：唔好只靠訊息字句腦補，今個月用一次「具體日期＋地點」90 分鐘邀約核實對方係咪真係願意投入並保留自己行程；${c0 ? `遇 ${c0.solarTermLabel} 特別防過度內耗，` : ''}連續兩次推託即刻減慢付出。`);
    } else if (st === 'dating') {
      stageAction = `按你自述【${statusInfo.label}】：你哋最關鍵係「每次拗完有冇實質修補機制」而唔係從來唔嘈；把最常引爆嘅 1 件小事拆成可執行協議，${c0 ? `喺 ${c0.solarTermLabel} 前先講好降溫暗號` : '避免喺疲倦夜深翻舊帳'}。`;
    } else if (st === 'considering_marriage') {
      stageAction = statusInfo.sub2 === 'done_smooth'
        ? `按你自述【${statusInfo.label}】：既然過往共同安排試過傾得掂，下一步重點係將住屋、財務或長輩界線等具體細節白紙黑字對齊，確保日常壓力下依然行得通。`
        : statusInfo.sub2 === 'done_friction'
          ? `按你自述【${statusInfo.label}】：早前共同安排已暴露分工吃力，絕唔好當「結咗婚就會變好」，先重整責任比例並再試一次先決定節奏。`
          : `按你自述【${statusInfo.label}】：步入長遠承諾前，與其靠口頭估對方會唔會變，不如先用 30–60 日做一次可撤回嘅小型共同現實安排，睇真實承擔比例先決定節奏。`;
    } else if (st === 'married') {
      stageAction = statusInfo.sub1 === 'intimacy_dry'
        ? `按你自述【${statusInfo.label}】（缺乏二人情緒連結）：首 30 日唔先塞家務清單，改為安排一次撇開家務帳單嘅短對話同低壓二人時光，讓彼此重新被聽見。`
        : `按你自述【${statusInfo.label}】：長期婚姻最易消耗喺「默認分工」同「感受未講清」；針對你目前最在意嘅環節同伴侶先對齊一件具體做法，並定期保留二人放鬆空間。`;
    } else if (st === 'reconciling') {
      stageAction = (pol.changedAct || statusInfo.sub2 === 'changed_act')
        ? `按你自述【${statusInfo.label}】（近期已見具體行為改變）：先肯定確實出現咗行動，再給自己 30 日平靜觀察呢份改變能唔能夠持續回應上次核心問題，唔急住一步綁死亦唔一筆抹煞。`
        : ((pol.noContact || statusInfo.sub2 === 'no_contact')
          ? `按你自述【${statusInfo.label}】（暫未有實質互動）：既然無互動就無從判斷對方有冇改變，亦切忌為咗試探而強行聯絡或託人打聽；先將重心放返自己生活節奏與可信朋友陪伴。`
          : `按你自述【${statusInfo.label}】：先區分自己係「習慣陪伴／唔甘心」定「核心問題真係有行為改變」；設定 30 日客觀觀察期，睇實質行動而唔係只聽口頭承諾，無改變就要果斷止蝕。`);
    } else if (st === 'self_focus') {
      const sfDetail = statusInfo.sub2 === 'keep_space'
        ? '守住獨立生活空間與情緒清靜，對消耗你嘅聯絡溫和設界線'
        : (statusInfo.sub2 === 'keep_work' ? '把精力集中喺當下事業與個人目標，禮貌婉拒分神社交' : '守住自己每週休息與作息節奏，唔讓無謂應酬切碎時間');
      stageAction = `按你自述【${statusInfo.label}】：現階段完全唔需要為社交壓力勉強拍拖；${sfDetail}，${(pol.notLooking || statusInfo.sub1 === 'not_looking') ? '安心專注眼前人生與支持網絡即可（無須轉向約會）' : '若自然遇到尊重你節奏嘅人再按自己步伐慢慢了解即可'}。`;
    } else {
      stageAction = `你未指定目前感情階段，報告保持中性：無論目前處於邊種階段，健康相處皆重「言行一致＋情緒穩定」，配合五行調候【${firstMed}】節奏最易減少無謂消耗。`;
    }

    return {
      stageAction,
      annualNote: `${timelines.specifiedFlowYear}年流年感情定調【${timelines.flowYearAnnual.tag}】：${timelines.flowYearAnnual.summaryLead}`
    };
  }

  // Deterministic order-invariant ZiWei chart fingerprint so cache NEVER poisons different/synthetic zw!
  function buildZwFingerprint(zw) {
    if (!zw || !Array.isArray(zw.palaces)) return 'NOZW';
    const pals = zw.palaces.map(pl => {
      const m = [...(pl.main || [])].sort().join(',');
      const sh = [...(pl.sha || [])].sort().join(',');
      const si = (pl.sihua || [])
        .filter(s => !s.layer || s.layer === '生')
        .map(s => `${s.type}:${s.star}`)
        .sort()
        .join(',');
      return `${pl.name || ''}:${m}|${sh}|${si}`;
    }).join(';');
    return `${zw.mingZ ?? ''}_${zw.shenZ ?? ''}_${zw.ju ?? ''}_${zw.fyZhi ?? ''}_${pals}`;
  }

  // Deterministic result cache keyed by full chart (BaZi + ZiWei) + flowYear + asOf + tz/lon + role + status + sub1/sub2 + version
  const ANALYSIS_CACHE = new Map();
  function buildCacheKey(p, bz, zwOrAsOf, maybeAsOf, maybeOpts) {
    let zw = null, asOfYmd = '', opts = {};
    if (typeof zwOrAsOf === 'string') {
      asOfYmd = zwOrAsOf;
      opts = maybeAsOf || {};
    } else {
      zw = zwOrAsOf;
      asOfYmd = maybeAsOf || '';
      opts = maybeOpts || {};
    }
    const st = normalizeLoveStatus(p.intake);
    const solarKey = bz.solar ? `${bz.solar.y}-${bz.solar.m}-${bz.solar.d}` : '';
    const lonKey = Number.isFinite(Number(p.lon)) ? Number(p.lon).toFixed(2) : '114.17';
    return [
      ENGINE_VERSION,
      bz.pillars.map(x => x.gz).join(''),
      solarKey,
      bz.pattern || '',
      bz.primaryWx ?? '',
      bz.strength || '',
      buildZwFingerprint(zw),
      p.gender,
      p.flowYear,
      asOfYmd,
      p.tz || 'Asia/Hong_Kong',
      lonKey,
      p.useTrueSolar === false ? 'L' : 'T',
      (p.intake && p.intake.qRole) || '',
      st.key,
      st.sub1,
      st.sub2,
      (opts && opts.thesis && opts.thesis.firstMed) || ''
    ].join('|');
  }

  function analyzeLove(p, bz, zw, opts = {}) {
    const H = getHostHelpers();
    const asOfObj = parseAsOfDate(opts.asOf || p.asOf, p.tz || 'Asia/Hong_Kong');
    const cacheKey = buildCacheKey(p, bz, zw, asOfObj.ymd, opts);
    if (!opts.noCache && ANALYSIS_CACHE.has(cacheKey)) {
      return ANALYSIS_CACHE.get(cacheKey);
    }
    const statusInfo = normalizeLoveStatus(p.intake);
    const natal = buildNatalLoveProfile(H, p, bz, zw);
    // Layer 2: Unified Action Plan built ONCE before timelines, crossroads, diagnosis, free & VIP!
    const lovePlan = buildLoveActionPlan(natal, statusInfo, bz);
    const timelines = buildLoveTimelines(H, p, bz, zw, statusInfo, { asOf: asOfObj.ymd, lovePlan });
    const crossroads = buildCrossroadsLoveResult(natal, statusInfo, timelines, p, lovePlan);
    const diagnosis = buildDiagnosisLoveSummary(natal, statusInfo, timelines, opts.thesis || null, lovePlan);

    const result = {
      version: ENGINE_VERSION,
      cacheKey,
      asOfYmd: asOfObj.ymd,
      natal,
      status: statusInfo,
      lovePlan,
      timelines,
      flowYearSummary: timelines.flowYearAnnual,
      flowYearMonths: timelines.flowYearMonths,
      flowYearFocus: timelines.flowYearFocus,
      crossroads,
      diagnosis
    };
    if (ANALYSIS_CACHE.size > 512) {
      ANALYSIS_CACHE.delete(ANALYSIS_CACHE.keys().next().value);
    }
    ANALYSIS_CACHE.set(cacheKey, result);
    return result;
  }

  function clearCache() { ANALYSIS_CACHE.clear(); }

  // ============================================================================
  // STAGE D: PUBLIC-SAFE SIX SCROLLS 18-SCENE META & EDITORIAL CONTENT
  // Fixed key binding ONLY — NEVER uses sorted index, Chinese title, or DOM order.
  // ============================================================================
  const SIX_SCROLLS_BASE_META = [
    {
      key: 'love', focusVal: 'love',
      title: '姻緣感情', scrollTitle: '姻緣卷', subtitle: '月橋雙燕', sealChar: '緣',
      poem: '簷前留一傘，窗下待雙杯。',
      accent: '#8c3d35',
      img: 'assets/scrolls/love_hero_800.webp', fallbackLegacy: 'assets/compat/love_harmony.webp', imgPos: '33% 54%',
      defaultQ: '心動嘅人同適合長久嘅人，有咩分別？',
      deepHint: '完整版展開：姻緣八問詳解、近五年感情大勢、十二節氣月策略及九十日具體行動。'
    },
    {
      key: 'career', focusVal: 'career',
      title: '事業前程', scrollTitle: '事業卷', subtitle: '雲梯旭日', sealChar: '志',
      poem: '高處見天闊，落筆定行程。',
      accent: '#2d554d',
      img: 'assets/scrolls/career_hero_800.webp', fallbackLegacy: 'assets/compat/biz_summit.webp', imgPos: '28% 53%',
      defaultQ: '咩工作環境最容易發揮你？',
      deepHint: '完整版展開：職場合作分工、轉職評估、管理定位與職場磨擦對策。'
    },
    {
      key: 'wealth', focusVal: 'wealth',
      title: '財運機遇', scrollTitle: '財運卷', subtitle: '水岸商船', sealChar: '盈',
      poem: '順風宜展帆，潮落且繫舟。',
      accent: '#8e622b',
      img: 'assets/scrolls/wealth_hero_800.webp', fallbackLegacy: 'assets/compat/biz_sail.webp', imgPos: '38% 46%',
      defaultQ: '你最容易喺咩情況留唔住錢？',
      deepHint: '完整版展開：消費漏洞、進財節奏、守財結構與風險界線（非具體買賣指令）。'
    },
    {
      key: 'family', focusVal: 'family',
      title: '家庭親緣', scrollTitle: '家庭卷', subtitle: '庭院燈火', sealChar: '家',
      poem: '柴門燈尚暖，添箸待人歸。',
      accent: '#8e4a31',
      img: 'assets/scrolls/family_hero_800.webp', fallbackLegacy: 'assets/compat/fam_pine.webp', imgPos: '32% 56%',
      defaultQ: '你係咪慣咗做屋企收拾局面嗰個？',
      deepHint: '完整版展開：家庭分工、父母長輩相處、伴侶界線與親子照顧節奏。'
    },
    {
      key: 'personality', focusVal: 'personality',
      title: '天生性格', scrollTitle: '性格卷', subtitle: '孤松湖鏡', sealChar: '心',
      poem: '松影隨波碎，風停見本心。',
      accent: '#33545c',
      img: 'assets/scrolls/personality_hero_800.webp', fallbackLegacy: 'assets/ink/gui_cool_f.webp', imgPos: '28% 52%',
      defaultQ: '人哋眼中嘅你，同受壓時嘅你差幾遠？',
      deepHint: '完整版展開：壓力觸發開關、反覆盲點與可練習嘅日常調整方法。'
    },
    {
      key: 'annual', focusVal: 'annual',
      title: '流年運程', scrollTitle: '流年卷', subtitle: '四季行旅', sealChar: '時',
      poem: '一程風與雨，回首已春山。',
      accent: '#7e4430',
      img: 'assets/scrolls/annual_hero_800.webp', fallbackLegacy: 'assets/seasons/autumn.webp', imgPos: '28% 59%',
      defaultQ: '未來一年，咩值得先做、咩可以等？',
      deepHint: '完整版展開：六大範疇年度走勢、十二節氣月紅綠燈詳表與重點避忌。'
    }
  ];

  function resolveScrollMeta(key) {
    const base = SIX_SCROLLS_BASE_META.find(s => s.key === key);
    if (!base) return null;
    const art = global.SongScrollsArt18 && typeof global.SongScrollsArt18.get === 'function'
      ? global.SongScrollsArt18.get(key)
      : null;
    if (!art) return Object.assign({}, base);
    return Object.assign({}, base, {
      scrollTitle: art.title || base.scrollTitle,
      poem: art.poem || base.poem,
      sealChar: art.sealChar || base.sealChar,
      accent: art.accent || base.accent,
      accentSoft: art.accentSoft || 'rgba(140, 61, 53, 0.10)',
      bookmarkCropX: typeof art.bookmarkCropX === 'number' ? art.bookmarkCropX : 0.26,
      maskFadeStop: typeof art.maskFadeStop === 'number' ? art.maskFadeStop : 78,
      fallbackLegacy: art.fallbackLegacy || base.fallbackLegacy,
      img: (art.hero && (art.hero.src800 || art.hero.src)) || base.img,
      thumb: (art.hero && art.hero.thumb) || base.img,
      hero: art.hero,
      scene1: art.scene1,
      scene2: art.scene2
    });
  }

  const SIX_SCROLLS_META = SIX_SCROLLS_BASE_META.map(s => resolveScrollMeta(s.key));

  // Focus <-> Scroll mapping (preserves old all/career/wealth/love/family/health AND new personality/annual without defaulting to career!)
  function mapFocusToScrollKey(qFocus) {
    const f = String(qFocus || '').trim();
    if (f === 'love') return 'love';
    if (f === 'career') return 'career';
    if (f === 'wealth') return 'wealth';
    if (f === 'family') return 'family';
    if (f === 'personality' || f === 'health') return 'personality';
    if (f === 'annual') return 'annual';
    return ''; // 'all' or skipped -> neutral order!
  }

  function buildFreeLoveAnswer(p, bz, zw, loveModel) {
    const H = getHostHelpers();
    if (global.SongScrollsEditorial && typeof global.SongScrollsEditorial.buildLoveEditorial === 'function') {
      return global.SongScrollsEditorial.buildLoveEditorial(p, bz, zw, loveModel, H);
    }
    return {
      key: 'love',
      branchId: 'LOVE_FALLBACK',
      questionTitle: '心動嘅人同適合長久嘅人，有咩分別？',
      lead: '最初令你心動嘅特質，同日日相處令你安心嘅條件，值得分開核對。',
      leadHighlight: '先觀察日常守信與尊重，再決定投入深淺。',
      nextCue: '睇吓日常相處最值得核對咩',
      scene: '先留心對方約好嘅細小承諾有冇落實，唔急住只憑第一印象定論。',
      scene1Title: '心動同安心值得分開睇。',
      scene1Body: '先留心對方約好嘅細小承諾有冇落實，唔急住只憑第一印象定論。',
      scene1Counter: '偶爾一次忙碌改期未必等於無心，重點係有冇主動交代與補約。',
      scene1Punch: '肯尊重你時間與選擇嘅人，先走得長遠。',
      observables: ['約好嘅時間與小事有冇如實做到', '有分歧時肯唔肯聽你講完'],
      scene2Kicker: '貳　·　下次相處可以咁講',
      scene2Title: '由一件小事練習雙向商量。',
      scene2Quote: '「下次見面不如你揀地方、我揀時間，睇下兩邊都覺得點樣最舒服？」',
      scene2Body: '由日常細微互動觀察彼此節奏。',
      landmine: '單靠一時感覺急住押注，忽略日常行為一致性。',
      actionLine: '「下次見面不如你揀地方、我揀時間，睇下兩邊都覺得點樣最舒服？」',
      windowNote: '以實際互動與溝通表現為主，無須乾等特定月份。',
      bookmarkLines: ['留一盞茶給心上人，', '也留半日給自己。'],
      basis: { natal: [], tradition: [], selfReport: [], practical: ['傳統命理僅作文化反思參考。'] },
      basisFlat: []
    };
  }

  function buildSixScrollsFreeContent(p, bz, zw, thesis, loveModel, extra = {}) {
    const H = getHostHelpers();
    const byKey = (global.SongScrollsEditorial && typeof global.SongScrollsEditorial.buildAllSixScrollAnswers === 'function')
      ? global.SongScrollsEditorial.buildAllSixScrollAnswers(p, bz, zw, thesis, loveModel, extra, H)
      : {
          love: buildFreeLoveAnswer(p, bz, zw, loveModel),
          career: { key: 'career', questionTitle: '咩工作環境最容易發揮你？', lead: '先對齊權責同考核指標，再決定投放幾多心力。', scene: '', observables: [], landmine: '', actionLine: '', windowNote: '', bookmarkLines: ['高處見天闊，', '落筆定行程。'], basis: { natal: [], tradition: [], selfReport: [], practical: [] }, basisFlat: [] },
          wealth: { key: 'wealth', questionTitle: '你最容易喺咩情況留唔住錢？', lead: '將日常開支與緊急儲備分開管理，守住現金流底線。', scene: '', observables: [], landmine: '', actionLine: '', windowNote: '', bookmarkLines: ['順風宜展帆，', '潮落且繫舟。'], basis: { natal: [], tradition: [], selfReport: [], practical: [] }, basisFlat: [] },
          family: { key: 'family', questionTitle: '你係咪慣咗做屋企收拾局面嗰個？', lead: '分清責任邊界，照顧家同時照顧自己精力。', scene: '', observables: [], landmine: '', actionLine: '', windowNote: '', bookmarkLines: ['柴門燈尚暖，', '添箸待人歸。'], basis: { natal: [], tradition: [], selfReport: [], practical: [] }, basisFlat: [] },
          personality: { key: 'personality', questionTitle: '人哋眼中嘅你，同受壓時嘅你差幾遠？', lead: '留意受壓時嘅慣性反應，提早給自己留緩衝空間。', scene: '', observables: [], landmine: '', actionLine: '', windowNote: '', bookmarkLines: ['松影隨波碎，', '風停見本心。'], basis: { natal: [], tradition: [], selfReport: [], practical: [] }, basisFlat: [] },
          annual: { key: 'annual', questionTitle: `${p.flowYear}年，咩值得先做、咩可以等？`, lead: '分清順風範疇與需要留神嘅範疇，集中精力推進核心目標。', scene: '', observables: [], landmine: '', actionLine: '', windowNote: '', bookmarkLines: ['一程風與雨，', '回首已春山。'], basis: { natal: [], tradition: [], selfReport: [], practical: [] }, basisFlat: [] }
        };

    const canonicalKeys = SIX_SCROLLS_BASE_META.map(s => s.key);
    const preferredKey = mapFocusToScrollKey(p.intake?.qFocus);
    const orderedKeys = preferredKey
      ? [preferredKey, ...canonicalKeys.filter(k => k !== preferredKey)]
      : canonicalKeys.slice();

    // Always resolve meta & answer strictly by fixed key (NEVER by array index!)
    const scrolls = orderedKeys.map(k => {
      const meta = resolveScrollMeta(k);
      const answer = byKey[k];
      return { key: k, meta, answer };
    });

    const byKeyMap = {};
    scrolls.forEach(s => { byKeyMap[s.key] = s; });

    return {
      preferredKey,
      orderedKeys,
      canonicalKeys,
      byKey: byKeyMap,
      scrolls
    };
  }

  // ============================================================================
  // STAGE E: PUBLIC-SAFE 1-PAGE FICTIONAL LOVE SAMPLE PREVIEW (零全本外洩)
  // ============================================================================
  function buildFictionalLoveSampleHtml() {
    return `
      <div class="love-sample-sheet" role="region" aria-label="姻緣卷虛構試閱示例">
        <div class="love-sample-badge">📖 姻緣卷 · 虛構試閱（第 1 / 1 頁 · 非系統已生成嘅個人 PDF）</div>
        <div class="love-sample-head">
          <div>
            <div class="love-sample-kicker">玄機合參・宋韻典藏命書｜姻緣卷試閱頁（第 1 / 1 頁）</div>
            <h4 class="love-sample-title">虛構示範個案：林先生（乾造・1993-12-24 14:20 香港）</h4>
            <div class="love-sample-sub">日支七殺 × 紫微夫妻宮天府｜基準日示例：2026-12-19｜現況示例：穩定拍拖／磨合</div>
          </div>
        </div>
        <div class="love-sample-block">
          <div class="love-sample-q">問三｜邊種人適合同我長久相處？（對照「心動點」與「長久條件」）</div>
          <p>你可能特別欣賞一個做事爽快、自己安排到生活嘅人。到真係拍拖，最令你唔舒服嘅，偏偏係對方次次安排好晒，先問你去唔去。你想要嘅主動，其實包括一件小事：<strong>對方做決定之前，會預你有份。</strong></p>
          <p><strong>三個可觀察行為：</strong>① 約會前會先問你狀態與偏好，而非單向通知；② 意見不同時肯聽你講完，唔急住用效率壓低討論；③ 承諾改動嘅小事，下星期真係記得跟進。</p>
          <p><strong>一句可開口嘅說話：</strong>「我都想一齊揀，不如下次你揀地方，我揀時間？」睇吓對方會唔會留個位俾你。一次撞期未必代表乜，反覆講過都冇變，先值得重新傾界線。</p>
        </div>
        <div class="love-sample-block">
          <div class="love-sample-q">問八節錄｜同一個月點分「順行推進」定「降溫防守」？（統一流月口徑真實示範）</div>
          <p><strong>2027 立秋・申月（2027-08-08 至 2027-09-07）｜升溫推進期：</strong>月祿【天梁】入流月夫妻宮，氣氛阻力較低，適合安排二人輕鬆外出並針對 1 件日常小分工傾出共識。</p>
          <p><strong>2027 小暑・未月（2027-07-07 至 2027-08-07）｜降溫防守期：</strong>月忌【文昌】入本命夫妻宮，容易因為語氣直接或翻舊帳冷戰；遇分歧先約定 24 小時內冷靜再傾，忌喺疲倦當刻作終局決定。</p>
        </div>
        <div class="love-sample-foot">
          <span>🔒 以上僅為「姻緣卷 · 虛構試閱」（1 頁樣本，非真實客戶或已生成個人命書）；正式 HK$128 個人全彩 A4 典藏命書 PDF 篇幅按所選重點及內容調整，核實付款後 24 小時內交付（不含真人諮詢）。</span>
        </div>
      </div>
    `;
  }

  const api = {
    ENGINE_VERSION,
    bindHost,
    LOVE_STATUS_META,
    STATUS_ORDER,
    SOLAR_MONTH_META,
    SIX_SCROLLS_META,
    normalizeLoveStatus,
    parseAsOfDate,
    getSolarYearMonthRanges,
    findSolarYearForDate,
    extractMonthStructure,
    buildAttractionLongtermAnalysis,
    buildNatalLoveProfile,
    derivePrimaryLoveMechanism,
    buildLoveActionPlan,
    build90DayStageCopy,
    computeAnnualLoveSignal,
    computeMonthlyLoveSignal,
    pickLoveFocusMonths,
    buildLoveTimelines,
    buildCacheKey,
    analyzeLove,
    clearCache,
    mapFocusToScrollKey,
    buildSixScrollsFreeContent,
    buildFictionalLoveSampleHtml
  };

  global.SongLoveEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
