/* ============================================================================
 * SongLoveEngine · Unified Public-Safe Love Signal, Timeline & 7-Status Core
 * Shared identically by Public (bazi-ziwei-master) and Internal VIP editions.
 * Contains ZERO paid 384-entry VIP corpus and ZERO unlock backdoors.
 * 100% offline, relative-path, subfolder, HTTP/HTTPS, and file:// compatible.
 * ============================================================================ */
(function (global) {
  'use strict';

  const ENGINE_VERSION = '2.0.0';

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
  function getSolarYearMonthRanges(H, solarYear, tz, lon) {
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
    return out;
  }

  // Determine which BaZi solar year contains a local YYYY-MM-DD date
  function findSolarYearForDate(H, ymd, tz, lon) {
    const calY = Number(ymd.slice(0, 4));
    const lichunThis = solarTermLocalDate(H, calY, 315, tz, lon);
    return cmpYmd(ymd, lichunThis.ymd) < 0 ? calY - 1 : calY;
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
    const qiBirthJi = qi.p.sihua.filter(s => s.layer === '生' && s.type === '忌');
    const qiBirthLu = qi.p.sihua.filter(s => s.layer === '生' && s.type === '祿');
    const qiBirthQuan = qi.p.sihua.filter(s => s.layer === '生' && s.type === '權');
    const qiBirthKe = qi.p.sihua.filter(s => s.layer === '生' && s.type === '科');
    const qiSha = [...qi.p.sha];
    const fuSha = [...fu.p.sha];
    const qiBright = qi.stars.map(s => `${s}${H.getStarBrightness(s, qi.starZ) || ''}`);

    // Identify whether BaZi spouse-palace energy & ZiWei FuQi main star pull in contrasting directions
    const strongAssertiveStars = ['七殺', '破軍', '武曲', '廉貞', '紫微', '貪狼'];
    const softSupportStars = ['天同', '太陰', '天相', '天府', '天梁'];
    const isStrongZiWei = qi.stars.some(s => strongAssertiveStars.includes(s));
    const isSoftZiWei = qi.stars.some(s => softSupportStars.includes(s));
    const isStrongBaZi = ['七殺', '傷官', '劫財', '比肩'].includes(dzSS);
    const isSoftBaZi = ['正印', '食神', '正財', '正官'].includes(dzSS);
    const hasAttractionVsLongtermSplit = (isStrongBaZi && isSoftZiWei) || (isSoftBaZi && isStrongZiWei);

    const riskLevel = (qiBirthJi.length >= 1 || qiSha.length >= 2 || (dzIsAvoid && qiSha.length >= 1))
      ? 'high'
      : (qiSha.length >= 1 || dzIsAvoid || ['傷官', '七殺', '劫財'].includes(dzSS))
        ? 'moderate'
        : 'steady';

    const evidenceBullets = [
      `八字日主【${GAN[bz.dg]}${WX_NAME[dWx]}】・夫妻宮日支【${ZHI[bz.dz]}】本氣坐【${dzSS}】（${dzIsFav ? '屬喜用五行' : dzIsAvoid ? '屬忌神五行' : '屬平神五行'}）`,
      `配偶星（${spouseSSNames.join('／')}）：${visiblePillars.length ? '天干透出 ' + visiblePillars.join('、') : '天干不透'}${hiddenBranches.length ? '；地支藏見 ' + hiddenBranches.join('、') : '；地支亦偏隱晦'}`,
      `紫微夫妻宮（${qi.p.gz}）：主星【${qiBright.join('・') || '空宮'}】${qi.isBorrowed ? '（本宮空宮借對宮官祿星象，關係感受易受對方條件與事業節奏牽動）' : ''}${qiSha.length ? '，同宮煞曜【' + qiSha.join('・') + '】' : '，同宮無六煞'}${qiBirthJi.length ? '，生年忌【' + qiBirthJi.map(s => s.star + '生忌').join('、') + '】' : ''}`,
      `紫微福德宮（${fu.p.gz}）：【${fu.stars.join('・') || '空宮'}】${fuSha.length ? '＋' + fuSha.join('・') : ''}（反映內在安全感與情緒消耗開關）`
    ];

    return {
      dayStem: GAN[bz.dg],
      dayMasterWx: dWx,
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
      qiStars: qi.stars,
      qiBright,
      qiIsBorrowed: qi.isBorrowed,
      qiSha,
      qiBirthJi,
      qiBirthLu,
      qiBirthQuan,
      qiBirthKe,
      fuStars: fu.stars,
      fuSha,
      mingStars: ming.stars,
      hasAttractionVsLongtermSplit,
      riskLevel,
      evidenceBullets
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
  function computeMonthlyLoveSignal(H, p, bz, zwY, solarRange, statusInfo) {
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
    let dir = 'calm';
    let postureLabel = '平穩觀察';
    let applicableScenarios = ['日常節奏觀察'];
    if (neg >= 26 && pos >= 22) {
      dir = 'mixed';
      postureLabel = '機遇磨合並存';
      applicableScenarios = ['保持接觸但放慢承諾', '輕互動、避深談舊帳'];
    } else if (neg >= 24) {
      dir = 'risk';
      postureLabel = '降溫防守';
      applicableScenarios = ['減低情緒硬碰', '暫緩終局決定'];
    } else if (pos >= 34 && neg <= 14) {
      dir = 'warm';
      postureLabel = (opportunity >= 24 && warmth < 20) ? '利主動認識' : (stability >= 22 ? '利理性修補' : '升溫推進');
      applicableScenarios = opportunity >= 24 ? ['主動認識新圈子', '約見觀察'] : (stability >= 22 ? ['修補誤會', '商討共同安排'] : ['約會升溫', '深化互動']);
    } else if (pos >= 14 && neg <= 10) {
      dir = 'mild_warm';
      postureLabel = '溫和順行';
      applicableScenarios = ['輕鬆互動', '維持聯繫'];
    } else if (neg >= 14 && pos < 14) {
      dir = 'mild_risk';
      postureLabel = '略易敏感';
      applicableScenarios = ['留意語氣分寸', '唔好靠估心事'];
    }

    // Status-aware monthly action & avoid guidance (same direction, tailored to relationship status!)
    const stKey = statusInfo ? statusInfo.key : 'unspecified';
    const act = buildStatusAwareMonthlyActions(dir, stKey, { opportunity, warmth, stability, friction });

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

  function buildStatusAwareMonthlyActions(dir, stKey, dims) {
    if (dir === 'warm' || dir === 'mild_warm') {
      if (stKey === 'married') {
        return {
          doAction: '安排一次撇開家務與長輩話題嘅二人約會，趁氣氛和順檢視下季分工。',
          avoidAction: '忌將順暢期只用來趕日常雜務，忽略情緒交流。',
          reviewWhen: '本月結束前檢視雙方係咪都覺得相處更輕鬆。'
        };
      }
      if (stKey === 'reconciling') {
        return {
          doAction: '保持平實低壓互動，觀察對方就舊問題有冇交出具體行為改變（而非只聽承諾）。',
          avoidAction: '忌因氣氛一時變好就跳過舊問題直接重新綁定。',
          reviewWhen: '連續兩次互動後核對舊衝突點有冇真正改善。'
        };
      }
      if (stKey === 'self_focus') {
        return {
          doAction: '維持自己工作與生活節奏，可自然出席一兩次興趣或專業聚會累積高質素人脈。',
          avoidAction: '忌為咗迎合社交氣氛而勉強答應消耗自己時間嘅約會。',
          reviewWhen: '月底回看社交後精力係補充咗定被掏空。'
        };
      }
      if (stKey === 'considering_marriage') {
        return {
          doAction: '趁溝通阻力較低，落實一項具體共同安排（如預算試算、住屋清單或短途同行）測試合拍度。',
          avoidAction: '忌只停留在感性憧憬，迴避最關鍵嘅現實分工。',
          reviewWhen: '完成該次共同安排後即時覆盤彼此承擔比例。'
        };
      }
      if (stKey === 'ambiguous') {
        return {
          doAction: '主動提出一個具體日子與地點嘅輕鬆見面邀約，睇對方會唔會實質配合。',
          avoidAction: '忌只靠文字長期試探，或者對方未落實就過度投入想像。',
          reviewWhen: '發起具體邀約後 7 日內睇對方有冇實質回應或補約。'
        };
      }
      if (stKey === 'dating') {
        return {
          doAction: '趁氣氛轉暖傾一件平時易避開嘅小議題，用「我想要乜」代替翻舊帳。',
          avoidAction: '忌趁好氣氛時一次過倒晒積壓幾個月嘅不滿。',
          reviewWhen: '對話後兩週內觀察對方有冇按共識微調行動。'
        };
      }
      if (stKey === 'single') {
        return {
          doAction: dims.opportunity >= 24 ? '主動參加 1–2 次興趣／專業線下場合認識新圈子，順便觀察對方守時與尊重態度。' : '保持輕鬆開放互動，遇到合眼緣對象可提出具體短約（例如飲咖啡或展覽）。',
          avoidAction: '忌因一時聊得投契就急住理想化對方或跳過日常觀察。',
          reviewWhen: '見面 2–3 次後檢視對方言行是否一致。'
        };
      }
      return {
        doAction: dims.opportunity >= 24 ? '互動阻力較低，適合安排高質素見面、認識新圈子或與伴侶對齊近期安排。' : '氣氛溫和順行，適合輕鬆互動、說清日常小期待或修補細微誤會。',
        avoidAction: '忌因為氣氛順暢而忽略核對實際言行一致性。',
        reviewWhen: '本月結束前檢視互動後心情係更踏實定更疲累。'
      };
    }

    if (dir === 'mixed') {
      if (stKey === 'married') {
        return {
          doAction: '互動變多但意見亦易撞，家事與財務決定改用「先列選項、隔日拍板」減磨擦。',
          avoidAction: '忌喺雙方趕時間或疲倦時即場討論長輩、育兒或大筆開支。',
          reviewWhen: '本節氣月尾覆核今個月係咪成功減少無謂爭執。'
        };
      }
      if (stKey === 'reconciling') {
        return {
          doAction: '容許理性對話確認彼此立場，但把界線同觀察期講清楚，唔急於即時決定復合或切斷。',
          avoidAction: '忌喺情緒起伏最大嗰日用試探或反話迫對方表態。',
          reviewWhen: '冷靜觀察 2–3 週，睇具體行為而唔係一時情緒。'
        };
      }
      return {
        doAction: '容易認識人或互動頻密，適合輕鬆接觸收集真實觀察，但保持步伐唔好急住定局。',
        avoidAction: '忌未看清對方壓力下反應就倉促投入過多時間、金錢或排他承諾。',
        reviewWhen: '本月尾核對對方「順境時嘅態度」同「有分歧時嘅處理」有冇落差。'
      };
    }

    if (dir === 'risk' || dir === 'mild_risk') {
      if (stKey === 'married') {
        return {
          doAction: '將耗力家務與分工具體化講清楚（例如指定一項交俾對方全權處理），減少各自心裡累積怨氣。',
          avoidAction: '忌翻舊帳或用冷處理懲罰對方；遇意見僵持先約定當晚或翌日再傾。',
          reviewWhen: '14 日後檢視該項分工有冇落地，無改善再認真協商。'
        };
      }
      if (stKey === 'reconciling') {
        return {
          doAction: '停止反覆查探或單方面補救，將注意力放回自己生活節奏，清楚列出「繼續嘅最低條件」。',
          avoidAction: '忌夜深情緒低落時傳長文攤牌、情緒勒索或無條件退讓底線。',
          reviewWhen: '本月尾按「舊問題有冇實質改變」做決定，唔好無限期空等。'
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
          doAction: '將觀察重點放喺對方「會唔會主動落實見面同交代」，減少單方面猜心事。',
          avoidAction: '忌因為焦慮而連環追問，亦忌對方多次爽約仍幫對方搵藉口。',
          reviewWhen: '如連續兩次被模糊推託，即刻減慢投入並重新評估。'
        };
      }
      if (stKey === 'dating' || stKey === 'considering_marriage') {
        return {
          doAction: '遇分歧時先講明「我想先停一停整理思路，今晚 8 點再傾」，避免喺火遮眼當下講傷人說話。',
          avoidAction: '忌用冷戰失聯逃避問題，亦忌喺爭拗情緒最高峰時講分手或急推婚事。',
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
        doAction: '放慢互動與決策節奏，無論係認識新對象定同伴侶相處，都先核實具體事實同界線，唔好喺疲倦時硬拗。',
        avoidAction: '忌喺情緒起伏最高點作終局決定、冷戰失聯或盲目加碼投入。',
        reviewWhen: '過咗今個節氣月後按實際言行表現重新評估。'
      };
    }

    // calm / neutral
    return {
      doAction: stKey === 'married'
        ? '維持平穩日常默契，每週保留一次專心傾計時間就已經係最好保養。'
        : stKey === 'self_focus'
          ? '按自己步伐做好手頭工作與生活安排，唔使為感情進度額外焦慮。'
          : '今個月感情線平穩無大波動，照日常節奏相處或累積生活圈即可。',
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

    // 1. Specified flowYear full 12 solar-term months (for Tab 3 FlowTab & Crossroads compatibility)
    const fyRanges = getSolarYearMonthRanges(H, p.flowYear, tz, lon);
    const fyZw = (zw && zw.fyZhi === ((p.flowYear - 4) % 12 + 12) % 12) ? zw : H.calcZiWei(bz, p.flowYear);
    const flowYearMonths = fyRanges.map(r => computeMonthlyLoveSignal(H, p, bz, fyZw, r, statusInfo));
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
      const statusAction = buildAnnualStatusAction(sig, statusInfo, isPartial);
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
      const sig = computeMonthlyLoveSignal(H, p, bz, getZwYear(rng.solarYear), rng, statusInfo);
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

    // 4. 90-Day Continuous Calendar Plan (Day 1-30, 31-60, 61-90 from asOf, cross-referenced with rolling 12M)
    const ninetyDays = [
      { stage: 1, dayStart: 1,  dayEnd: 30, startObj: asOfObj, endObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 29) },
      { stage: 2, dayStart: 31, dayEnd: 60, startObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 30), endObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 59) },
      { stage: 3, dayStart: 61, dayEnd: 90, startObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 60), endObj: addCalendarDays(asOfObj.y, asOfObj.m, asOfObj.d, 89) }
    ].map(seg => {
      const sYmd = seg.startObj.ymd, eYmd = seg.endObj.ymd;
      const overlapping = twelveMonths.filter(m => cmpYmd(m.effectiveEndYmd, sYmd) >= 0 && cmpYmd(m.effectiveStartYmd, eYmd) <= 0);
      const leadM = overlapping[0] || twelveMonths[0];
      const hasRisk = overlapping.some(m => m.dir === 'risk' || m.dir === 'mixed');
      const hasWarm = overlapping.some(m => m.dir === 'warm' || m.dir === 'mild_warm');
      const stagePlan = build90DayStageCopy(seg.stage, statusInfo, { hasWarm, hasRisk, leadM, overlapping });
      return {
        stage: seg.stage,
        label: `第 ${seg.dayStart}–${seg.dayEnd} 日`,
        startYmd: sYmd,
        endYmd: eYmd,
        dateRange: `${sYmd} 至 ${eYmd}`,
        overlappingMonths: overlapping.map(m => ({ id: m.id, title: m.unambiguousTitle, dir: m.dir, postureLabel: m.postureLabel, range: m.displayRange })),
        tone: hasRisk && hasWarm ? '機遇與謹慎並行' : hasRisk ? '守界降溫為主' : hasWarm ? '順勢主動推進' : '穩步累積觀察',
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

  function buildAnnualStatusAction(sig, statusInfo, isPartial) {
    const st = statusInfo.key;
    const prefix = isPartial ? '由報告日起至本節氣年尾，' : `${sig.year}年`;
    if (st === 'married') {
      if (sig.posture === 'caution') return `${prefix}重心放喺減少家務／財務隱性摩擦，重要開支與長輩界線提早傾好規則，忌用冷處理累積怨氣。`;
      if (sig.posture === 'mixed') return `${prefix}共同生活計劃會變多，同時易因分工節奏起磨擦；每季坐低檢視一次分工與二人獨處時間。`;
      if (sig.posture === 'favorable') return `${prefix}適合推進家庭共同計劃（例如搬屋、儲蓄目標或短途旅行），順勢修補日常親密感。`;
      return `${prefix}婚姻線平穩，把精力留返做穩固生活節奏同定期情緒交流最見效。`;
    }
    if (st === 'reconciling') {
      if (sig.posture === 'caution') return `${prefix}唔適宜單靠情緒挽回或無限期等待；先為自己訂下清晰行為觀察底線，無實質改變就準備放手。`;
      if (sig.posture === 'mixed') return `${prefix}容易出現聯絡回溫但舊問題重現嘅拉扯，只睇「實際行為有冇改」，唔好因一時溫柔就覆盤前功盡棄。`;
      if (sig.posture === 'favorable') return `${prefix}較易有理性對話或結識新圈子契機；重點掌握喺自己可控制嘅決定，唔好押注預言對方必然回頭。`;
      return `${prefix}進度取決於雙方有冇針對上次核心問題落實新做法，而非等外在運氣替你決定。`;
    }
    if (st === 'self_focus') {
      if (sig.posture === 'favorable' || sig.posture === 'mixed') return `${prefix}即使你專注自己，社交曝光仍可能帶嚟互動機會；守住時間與空間底線，只同尊重你節奏嘅人保持輕鬆聯絡。`;
      return `${prefix}安心將主要精力放喺事業與個人成長，對消耗你嘅模糊社交提早說清界線。`;
    }
    if (st === 'considering_marriage') {
      if (sig.posture === 'caution') return `${prefix}先處理未傾掂嘅住屋、財務或長輩界線，未通過具體共同安排測試前唔好為趕進度拍板。`;
      if (sig.posture === 'mixed') return `${prefix}推進婚事嘅契機同現實磨擦會同時浮面，剛好用來檢驗兩個人點一齊解決難題。`;
      if (sig.posture === 'favorable') return `${prefix}適合將口頭共識轉成具體里程碑（見家長、預算分工或同居試住）。`;
      return `${prefix}按現實條件穩步推進，以雙方處理日常壓力嘅實際表現為準。`;
    }
    if (st === 'dating') {
      if (sig.posture === 'caution') return `${prefix}重在防微杜漸：把最易引爆爭執嘅日常議題拆細傾，避免喺疲倦或冷戰時作衝動決定。`;
      if (sig.posture === 'mixed') return `${prefix}關係有升溫空間但亦易因期待落差起拉扯，約定好「有不滿 48 小時內平靜講」最穩陣。`;
      if (sig.posture === 'favorable') return `${prefix}適合深化共同體驗與對齊未來一年方向，趁順風期把相處習慣定型。`;
      return `${prefix}維持穩定互動品質，重點留意雙方有冇定期修補日常小磨擦。`;
    }
    if (st === 'ambiguous') {
      if (sig.posture === 'caution') return `${prefix}最忌長期停留在模糊狀態自我消耗；設下清楚觀察期，睇對方願唔願意具體落實見面與定位。`;
      if (sig.posture === 'mixed') return `${prefix}對方可能時近時遠，用「有冇主動約見同交代」作唯一客觀指標，唔好單靠聊天字句腦補。`;
      if (sig.posture === 'favorable') return `${prefix}適合由線上轉到線下實際相處，順勢確認彼此對關係嘅期待係咪同步。`;
      return `${prefix}保持輕鬆節奏，邊互動邊核對實際投入，避免一廂情願。`;
    }
    // single or unspecified
    if (sig.posture === 'caution') return `${prefix}感情變數與情緒耗損位較重，寧可放慢篩選速度、專心整理自己節奏，切忌為逃避孤單急住確認關係。`;
    if (sig.posture === 'mixed') return `${prefix}容易認識新面孔或出現互動火花，但同時帶有誤判風險；先由輕鬆約見觀察言行一致性，未了解清楚前唔急承諾。`;
    if (sig.posture === 'favorable') return `${prefix}屬相對適合主動擴闊圈子同認真約見嘅年份，把握重點節氣月走出去，唔好只停留在被動等待。`;
    return `${prefix}流年未見劇烈外力催動，緣分進展高度視乎你有冇主動建立穩定社交與清楚篩選標準。`;
  }

  function build90DayStageCopy(stage, statusInfo, ctx) {
    const st = statusInfo.key;
    const { hasWarm, hasRisk, leadM } = ctx;
    const mName = leadM ? leadM.unambiguousTitle : '當前節氣月';

    if (stage === 1) {
      if (st === 'married') return {
        focus: '盤點耗力點與建立無指責對話',
        action: `對應${mName}：列出今個月最耗力嘅 1 件具體家事或分工，用「我需要你幫手負責 X」提出一次具體協商，唔好一次過翻晒所有舊帳。`,
        indicator: '對方有冇具體接手至少 1 項分工，並維持超過兩週。',
        pivot: '若對方逃避或推託，記錄具體事例，留待第 31–60 日改以書面輪值清單再傾；若出現情緒威嚇或控制，即時以自身安全與可信支援為先。'
      };
      if (st === 'reconciling') return {
        focus: '止血降溫與核實行為事實',
        action: `對應${mName}：停止每日反覆揣測或單方面討好，寫低上次卡關／分開嘅 2 個核心原因，只觀察對方呢 30 日有冇對應行為改變。`,
        indicator: '對方係主動提出具體改法並執行，定只係口頭安撫或失聯。',
        pivot: '如對方明確拒絕聯絡或出現強迫監控，立即尊重界線或尋求支援，無須等足 90 日。'
      };
      if (st === 'self_focus') return {
        focus: '定立時間界線與低耗社交',
        action: `對應${mName}：為自己工作、休息同興趣劃定每週固定時段，對唔合拍嘅應酬提前禮貌推辭。`,
        indicator: '完成 30 日後，自己嘅睡眠、工作進度同情緒穩定度有冇回升。',
        pivot: '若期間遇到真正尊重你節奏嘅人，可於第 31–60 日安排一次 1 小時輕交流測試。'
      };
      if (st === 'ambiguous') return {
        focus: '由文字試探轉為具體見面測試',
        action: `對應${mName}：提出一個有明確日子、時間同地點嘅輕鬆見面（如 1–2 小時咖啡或晚餐），唔再用開放式「得閒約」。`,
        indicator: '對方有冇爽快答應，或者改期時有冇主動俾出另一個具體日期。',
        pivot: '若連續兩次被模糊敷衍，即刻減低每日回覆投入，唔再單方面推關係。'
      };
      if (st === 'dating' || st === 'considering_marriage') return {
        focus: '檢視一個最常重複嘅小磨擦',
        action: `對應${mName}：${hasRisk ? '今段磨合訊號偏高，' : ''}揀一件最常令你唔舒服嘅具體習慣（如臨時改期、財政溝通或分工），喺平靜時講清楚你希望下次點處理。`,
        indicator: '之後遇到同類情況時，對方有冇記得並嘗試調整做法。',
        pivot: '若提出後對方反過來嘲諷或完全冷處理，於第 31–60 日正式評估關係互惠程度。'
      };
      return {
        focus: hasWarm ? '啟動合適圈子與輕量約見' : '整理篩選標準與建立穩定社交點',
        action: `對應${mName}：揀 1 個貼合你生活節奏嘅線下活動（進修班、運動組或朋友小聚）連續出席 2 次，目標係自然傾到 2 位新朋友而唔係一次定終身。`,
        indicator: '過程中你係覺得輕鬆自在，定要勉強扮另一種性格先融入到。',
        pivot: '若該場合令你明顯疲倦或人脈完全唔同頻，第 31–60 日果斷轉去另一類圈子。'
      };
    }

    if (stage === 2) {
      if (st === 'married') return {
        focus: '檢驗協作落實與補回二人空間',
        action: `承接首 30 日協商（${mName}）：保留 1 次唔講家務、唔講工作嘅 2 小時二人外出，同時微調上月試跑分工入面唔順手嘅細節。`,
        indicator: '雙方喺非事務性對話入面能唔能夠放鬆講真話。',
        pivot: '若首月分工完全落空，改以更小、可追蹤嘅單週分工重新測試，必要時考慮尋求專業伴侶輔導。'
      };
      if (st === 'reconciling') return {
        focus: '檢驗穩定度，唔被一時溫柔誤導',
        action: `承接首 30 日觀察（${mName}）：如果雙方仍有接觸，測試一次「意見唔同」時點溝通；如果已無互動，開始把原本留俾對方嘅週末時段填回自己生活圈。`,
        indicator: '舊問題再次出現時，對方反應係比以前成熟，定瞬間打回原形。',
        pivot: '一旦確認行為零改變或自己持續焦慮失眠，直接進入止蝕整理，唔再拖拉。'
      };
      if (st === 'self_focus') return {
        focus: '鞏固個人節奏與篩選支持網絡',
        action: `承接首 30 日界線（${mName}）：保留 2–3 位相處舒服嘅同頻朋友或行業同路人定期交流，建立唔靠拍拖亦穩陣嘅情感支持網。`,
        indicator: '面對工作壓力時，你是否唔再因為孤單而衝動揀唔合適嘅人。',
        pivot: '若有意慢慢認識對象，可於第 61–90 日重開一次低壓社交。'
      };
      return {
        focus: hasRisk ? '壓力測試與界線確認' : '深化相處與核對價值觀',
        action: `承接首 30 日行動（${mName}）：${hasRisk ? '今段易見小分歧，正好用嚟' : '趁互動延續，安排一次半日相處或共同小任務，'}觀察對方喺遲到、改計劃或意見不同時點回應你。`,
        indicator: '對方有冇尊重你嘅選擇、言出必行、唔用冷暴力或貶低方式壓你。',
        pivot: '如果出現反覆失信、隱瞞或令你長期自我懷疑，立即放慢投入並重新設界線。'
      };
    }

    // Stage 3: Day 61-90
    if (st === 'married') return {
      focus: '季度覆盤與下階段共同目標',
      action: `總結前 60 日實踐（${mName}）：用 30 分鐘對照前兩個月嘅改善幅度，定下未來半年 1 個雙方都認同嘅家庭重點（儲蓄、育兒分工或居家調整）。`,
      indicator: '整體耗力感有冇比 90 日前下降，雙方係咪仲願意共同解決問題。',
      pivot: '若核心消耗點連續 90 日毫無鬆動，須正視結構性分歧並評估實質支援方案。'
    };
    if (st === 'reconciling') return {
      focus: '清晰定奪，結束無限期內耗',
      action: `按前 60 日客觀記錄（${mName}）作決定：行為有持續改變先談具體新相處協議；若只剩單方面等待，正式停損收回心力。`,
      indicator: '你嘅決定係基於過去 60 日實際發生過嘅事，而唔係對對方潛力嘅幻想。',
      pivot: '任何時候只要對方明確拒絕或讓你感到不安全，立即停止挽回。'
    };
    return {
      focus: '覆盤 60 日觀察並決定下一步節奏',
      action: `對照前 60 日嘅真實互動（${mName}）：${hasWarm ? '合拍對象可商討推進下一個里程碑（確認關係／見朋友／共同計劃）；' : '整理這兩個月認識或相處嘅真實感受，'}只保留雙向尊重同令你安心嘅關係。`,
      indicator: '同對方相處後，你係更踏實定更焦慮；對方嘅投入係咪與你對等。',
      pivot: '若連續 60 日都停在忽冷忽熱或單向付出，果斷調整方向，唔好再為沉沒成本加碼。'
    };
  }

  // ============================================================================
  // UNIFIED CROSSROADS + DIAGNOSIS + FULL ANALYSIS ENTRYPOINT
  // ============================================================================
  function buildCrossroadsLoveResult(natal, statusInfo, timelines, p) {
    const annual = timelines.flowYearAnnual;
    const focus = timelines.flowYearFocus;
    const fy = p.flowYear;

    // Score derived directly from annual & monthly love dimensions (never overall fortune!)
    let score = 62;
    score += Math.round((annual.dimensions.opportunity * 0.22 + annual.dimensions.warmth * 0.25 + annual.dimensions.stability * 0.20) - (annual.dimensions.friction * 0.42));
    if (focus.pushWindows.length >= 2) score += 6;
    if (focus.cautionWindows.length >= 3) score -= 8;
    if (natal.riskLevel === 'high') score -= 4;
    score = Math.max(28, Math.min(92, Math.round(score)));

    const cls = (annual.posture === 'caution' || score <= 48) ? 'danger'
      : (annual.posture === 'favorable' && score >= 68) ? 'good' : 'warn';
    const light = cls === 'good' ? '🟢 綠燈・感情節奏偏順，宜按步推進'
      : cls === 'danger' ? '🔴 紅燈・磨合變數較重，宜先守界線忌急判'
        : '🟡 黃燈・機遇與磨合並存，小步觀察忌 All-in';

    const ev = [];
    ev.push(`【本命感情底盤】日支坐【${natal.dzSS}】× 紫微夫妻宮【${natal.qiBright.join('・') || '空宮'}】${natal.qiIsBorrowed ? '（借對宮）' : ''}${natal.qiSha.length ? '＋' + natal.qiSha.join('・') : ''}；第一藥神【${natal.primaryWxName}】${natal.hasAttractionVsLongtermSplit ? '（留意「最初心動點」與「長久舒服條件」可能不同）' : ''}。`);
    ev.push(`【${fy}流年感情直斷・${annual.tag}】${annual.body}`);

    if (statusInfo.isUserStated) {
      const subParts = [statusInfo.sub1Txt, statusInfo.sub2Txt].filter(Boolean);
      ev.push(`【按你自述現況：${statusInfo.label}】${subParts.length ? '你補充了「' + subParts.join('；') + '」。' : ''}${timelines.fiveYears[0]?.year === fy ? timelines.fiveYears[0].statusAction : buildAnnualStatusAction(annual, statusInfo, false)}`);
    }

    const fmtWin = m => {
      const startDisp = m.startYmd.startsWith(String(fy)) ? m.startMd : `${m.startYmd.slice(0, 4)}/${m.startMd}`;
      return `<span style="white-space:nowrap;">${m.solarTermLabel}（${startDisp}起）</span>`;
    };
    let bestWin = '';
    if (focus.pushWindows.length) {
      bestWin = focus.pushWindows.slice(0, 2).map(fmtWin).join('、');
    } else if (focus.mixedContactWindows.length) {
      bestWin = `${fmtWin(focus.mixedContactWindows[0])}（可輕鬆接觸，未宜急定承諾）`;
    } else {
      bestWin = `${fy}年未見單一強勢感情推進月（按日常節奏相處即可）`;
    }

    let avoidWin = '';
    if (focus.cautionWindows.length) {
      avoidWin = focus.cautionWindows.slice(0, 2).map(fmtWin).join('、');
    } else {
      avoidWin = `${fy}年未見明顯高壓衝突月（維持平常溝通分寸即可）`;
    }

    // Add explicit window explanation line (100% synced with FlowTab!)
    if (focus.pushWindows.length || focus.cautionWindows.length) {
      const parts = [];
      if (focus.pushWindows.length) {
        const b = focus.pushWindows[0];
        parts.push(`較適合互動／推進：${b.solarTermLabel}（${b.dateRangeYmd}，${b.postureLabel}）`);
      }
      if (focus.cautionWindows.length) {
        const c = focus.cautionWindows[0];
        parts.push(`需留神降溫：${c.solarTermLabel}（${c.dateRangeYmd}，${c.postureLabel}）`);
      }
      ev.push(`【${fy}感情專項月度窗口】${parts.join('；')}。`);
    }

    // Status-specific nextMove (NEVER identical across 5 statuses!)
    const nextMove = buildCrossroadsStatusNextMove(statusInfo, focus, annual);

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

  function buildCrossroadsStatusNextMove(statusInfo, focus, annual) {
    const b0 = focus.pushWindows[0];
    const c0 = focus.cautionWindows[0];
    const bTxt = b0 ? `${b0.solarTermLabel}（${b0.startMd}起）` : '下一個互動較順嘅時期';
    const cTxt = c0 ? `${c0.solarTermLabel}（${c0.startMd}起）` : '情緒起伏較大時';
    const st = statusInfo.key;

    if (st === 'single') {
      return b0
        ? `鎖定 ${bTxt} 主動出席 1–2 個貼合生活節奏嘅線下場合，以「守時、尊重、言行一致」篩人；${c0 ? `去到 ${cTxt} 放慢投入速度，避開忽冷忽熱對象。` : '唔急於一次見面就下結論。'}`
        : `今個流年無強烈外在桃花催動，由今個月起先建立 1 個固定興趣／專業圈子，同時避開喺 ${cTxt} 為寂寞將就。`;
    }
    if (st === 'ambiguous') {
      return `本週先發起一次「有具體日子與時間」嘅輕鬆見面邀約測試對方誠意${b0 ? `（${bTxt} 較利升溫確認）` : ''}；若對方喺 ${cTxt} 前仍只靠文字拖延唔落實見面，立即收斂投入重新評估。`;
    }
    if (st === 'dating') {
      return b0
        ? `趁 ${bTxt} 氣氛較順，針對一件日常小磨擦用「我希望下次點做」平靜對齊；遇到 ${cTxt} 先約定暫停整理思路再傾，唔好積怨或翻舊帳。`
        : `揀一件最常重複嘅相處磨擦，本週喺平靜時講清具體做法，特別喺 ${cTxt} 避開夜深疲倦爭論。`;
    }
    if (st === 'considering_marriage') {
      return `喺 ${bTxt} 前後一齊執行一項具體現實安排（預算試算、住屋清單或短途同行）測試協作能力；涉及長輩或財務未傾掂前，唔好喺 ${cTxt} 倉促拍板。`;
    }
    if (st === 'married') {
      return `先抽出一項最耗力嘅家務／照顧分工，本週同伴侶商討具體交接安排${b0 ? `，並趁 ${bTxt} 補回一次撇開雜務嘅二人時間` : ''}；${c0 ? `${cTxt} 務必避免就長輩或開支硬碰。` : '每季檢視一次分工最見效。'}`;
    }
    if (st === 'reconciling') {
      return `寫低上次卡關／分開嘅核心原因，用 30 日只觀察「對方有冇實際行為改變」而唔聽空口承諾；${c0 ? `${cTxt} 切忌深夜情緒攤牌或無限期空等。` : '若連續兩次互動仍重演舊模式，果斷設止蝕界線。'}`;
    }
    if (st === 'self_focus') {
      return `安心將重心留俾工作與生活節奏，每週鎖定專屬休息時間；${b0 ? `即使 ${bTxt} 人緣較活絡，` : ''}只同尊重你時間空間嘅人維持輕鬆往來，唔好為人情勉強拍拖。`;
    }
    // unspecified
    return b0
      ? `如想主動拓展或深化關係，可留意 ${bTxt} 嘅順行窗口；遇 ${cTxt} 先放慢節奏核實事實，避免喺情緒未穩時作長遠承諾。`
      : `本年感情以穩步觀察為主，將判斷交俾日常可核實嘅言行一致性，並特別留意 ${cTxt} 嘅溝通耐性。`;
  }

  // Build status-differentiated BaZi Diagnosis Love section (keeps natal identical, transforms status action!)
  function buildDiagnosisLoveSummary(natal, statusInfo, timelines, thesis) {
    const firstMed = (thesis && thesis.firstMed) || natal.primaryWxName;
    const st = statusInfo.key;
    const seg1 = timelines.ninetyDays[0];
    const b0 = timelines.flowYearFocus.pushWindows[0];
    const c0 = timelines.flowYearFocus.cautionWindows[0];

    let stageAction = '';
    if (st === 'single') {
      stageAction = `按你自述【${statusInfo.label}】：先以「有冇守時、肯唔肯具體約下次、有分歧時會唔會黑面」三個日常行為篩人；${b0 ? `${timelines.specifiedFlowYear}年較順互動窗口在 ${b0.solarTermLabel}（${b0.startMd}起），` : ''}揀貼近第一藥神【${firstMed}】生活節奏嘅場合最易遇同頻對象。${statusInfo.sub1Txt ? `針對你提到「${statusInfo.sub1Txt}」，首 30 日重點係：${seg1.action}` : ''}`;
    } else if (st === 'ambiguous') {
      stageAction = `按你自述【${statusInfo.label}】：唔好只靠訊息字句腦補，今個月用一次「具體日期＋地點」邀約核實對方係咪真係願意投入；${c0 ? `遇 ${c0.solarTermLabel} 特別防過度內耗，` : ''}連續兩次推託即刻減慢付出。`;
    } else if (st === 'dating') {
      stageAction = `按你自述【${statusInfo.label}】：你哋最關鍵係「每次拗完有冇實質修補機制」而唔係從來唔嘈；把最常引爆嘅 1 件小事拆成可執行協議，${c0 ? `喺 ${c0.solarTermLabel} 前先講好降溫暗號` : '避免喺疲倦夜深翻舊帳'}。`;
    } else if (st === 'considering_marriage') {
      stageAction = `按你自述【${statusInfo.label}】：步入婚姻前，與其估對方婚後會唔會變，不如喺未來 30–60 日一齊執行一件具體現實安排（財務預算、住屋或長輩界線），睇真實承擔比例先決定節奏。`;
    } else if (st === 'married') {
      stageAction = `按你自述【${statusInfo.label}】：長期婚姻最易消耗喺「默認分工」同「只傾家務唔傾感受」；先指定一項日常責任同伴侶傾清交接，並保留每月固定二人放鬆時間，唔好將伴侶變成純粹工作拍檔。`;
    } else if (st === 'reconciling') {
      stageAction = `按你自述【${statusInfo.label}】：先區分自己係「習慣陪伴／唔甘心」定「舊問題真係有行為改變」；設定 30 日客觀觀察期，睇實質行動而唔係口頭承諾，無改變就要果斷止蝕。`;
    } else if (st === 'self_focus') {
      stageAction = `按你自述【${statusInfo.label}】：現階段完全唔需要為社交壓力勉強拍拖；守住自己工作同休息界線，只保留相處舒服、唔消耗你精力嘅支持圈子，有合適對象亦慢慢觀察即可。`;
    } else {
      stageAction = `你未指定目前感情階段，報告保持中性：無論單身或有伴侶，長久關係皆重「言行一致＋情緒穩定」，配合第一藥神【${firstMed}】節奏最易減少無謂消耗。`;
    }

    return {
      stageAction,
      annualNote: `${timelines.specifiedFlowYear}年流年感情定調【${timelines.flowYearAnnual.tag}】：${timelines.flowYearAnnual.summaryLead}`
    };
  }

  // Deterministic result cache keyed by chart + flowYear + asOf + status + sub1/sub2 + engineVersion
  const ANALYSIS_CACHE = new Map();
  function buildCacheKey(p, bz, asOfYmd) {
    const st = normalizeLoveStatus(p.intake);
    return [
      ENGINE_VERSION,
      bz.pillars.map(x => x.gz).join(''),
      p.gender,
      p.flowYear,
      asOfYmd,
      p.tz || 'Asia/Hong_Kong',
      st.key,
      st.sub1,
      st.sub2
    ].join('|');
  }

  function analyzeLove(p, bz, zw, opts = {}) {
    const H = getHostHelpers();
    const asOfObj = parseAsOfDate(opts.asOf || p.asOf, p.tz || 'Asia/Hong_Kong');
    const cacheKey = buildCacheKey(p, bz, asOfObj.ymd);
    if (!opts.noCache && ANALYSIS_CACHE.has(cacheKey)) {
      return ANALYSIS_CACHE.get(cacheKey);
    }
    const statusInfo = normalizeLoveStatus(p.intake);
    const natal = buildNatalLoveProfile(H, p, bz, zw);
    const timelines = buildLoveTimelines(H, p, bz, zw, statusInfo, { asOf: asOfObj.ymd });
    const crossroads = buildCrossroadsLoveResult(natal, statusInfo, timelines, p);
    const diagnosis = buildDiagnosisLoveSummary(natal, statusInfo, timelines, opts.thesis || null);

    const result = {
      version: ENGINE_VERSION,
      cacheKey,
      asOfYmd: asOfObj.ymd,
      natal,
      status: statusInfo,
      timelines,
      flowYearSummary: timelines.flowYearAnnual,
      flowYearMonths: timelines.flowYearMonths,
      flowYearFocus: timelines.flowYearFocus,
      crossroads,
      diagnosis
    };
    if (ANALYSIS_CACHE.size > 64) {
      ANALYSIS_CACHE.delete(ANALYSIS_CACHE.keys().next().value);
    }
    ANALYSIS_CACHE.set(cacheKey, result);
    return result;
  }

  function clearCache() { ANALYSIS_CACHE.clear(); }

  // ============================================================================
  // STAGE D: PUBLIC-SAFE SIX SCROLLS FREE PREVIEW GENERATOR (真實命盤數據驅動，零空殼)
  // ============================================================================
  const SIX_SCROLLS_META = [
    {
      key: 'love', focusVal: 'love', crossKey: 'love',
      title: '姻緣感情', subtitle: '月橋雙燕',
      img: 'assets/compat/love_harmony.webp', imgPos: '50% 42%',
      defaultQ: '心動嘅人同適合長久嘅人，有咩分別？',
      deepHint: '完整版展開：姻緣八問詳解、近五年感情大勢、十二節氣月策略及九十日具體行動。'
    },
    {
      key: 'career', focusVal: 'career', crossKey: 'career',
      title: '事業前程', subtitle: '雲梯旭日',
      img: 'assets/compat/biz_summit.webp', imgPos: '50% 38%',
      defaultQ: '咩工作環境最容易發揮你？',
      deepHint: '完整版展開：職場合作分工、轉職評估、管理定位與職場磨擦對策。'
    },
    {
      key: 'wealth', focusVal: 'wealth', crossKey: 'invest',
      title: '財運機遇', subtitle: '水岸商船',
      img: 'assets/compat/biz_sail.webp', imgPos: '50% 45%',
      defaultQ: '你最容易喺咩情況留唔住錢？',
      deepHint: '完整版展開：消費漏洞、進財節奏、守財結構與風險界線（非具體買賣指令）。'
    },
    {
      key: 'family', focusVal: 'family', crossKey: 'reset',
      title: '家庭親緣', subtitle: '庭院燈火',
      img: 'assets/compat/fam_pine.webp', imgPos: '50% 42%',
      defaultQ: '你係咪慣咗做屋企收拾局面嗰個？',
      deepHint: '完整版展開：家庭分工、父母長輩相處、伴侶界線與親子照顧節奏。'
    },
    {
      key: 'personality', focusVal: 'personality', crossKey: 'reset',
      title: '天生性格', subtitle: '孤松湖鏡',
      img: 'assets/ink/gui_cool_f.webp', imgPos: '50% 35%',
      defaultQ: '人哋眼中嘅你，同受壓時嘅你差幾遠？',
      deepHint: '完整版展開：壓力觸發開關、反覆盲點與可練習嘅日常調整方法。'
    },
    {
      key: 'annual', focusVal: 'annual', crossKey: 'career',
      title: '流年運程', subtitle: '四季行旅',
      img: 'assets/seasons/autumn.webp', imgPos: '50% 45%',
      defaultQ: '未來一年，咩值得先做、咩可以等？',
      deepHint: '完整版展開：六大範疇年度走勢、十二節氣月紅綠燈詳表與重點避忌。'
    }
  ];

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
    const n = loveModel.natal;
    const st = loveModel.status;
    const focus12 = loveModel.timelines.rolling12Focus;
    const nearPush = focus12.pushWindows[0];
    const nearRisk = focus12.cautionWindows[0];

    // Status-adapted free title (Section D: 已婚、分合、專注自己改為合用題目)
    let questionTitle = '心動嘅人同適合長久嘅人，有咩分別？';
    if (st.key === 'married') questionTitle = '婚姻行落去，點樣減少無形消耗、留住親密感？';
    else if (st.key === 'reconciling') questionTitle = '呢段拉扯係值得再試，定係已經一直消耗自己？';
    else if (st.key === 'self_focus') questionTitle = '專注自己嘅階段，點樣守住界線又唔錯失好緣分？';
    else if (st.key === 'considering_marriage') questionTitle = '決定長遠承諾前，最要核實邊三個相處細節？';

    const attrByStar = {
      '紫微': '氣場穩重、有主見同帶領感',
      '天機': '反應快、傾計有火花同思維跳躍',
      '太陽': '陽光爽朗、主動照顧氣氛',
      '武曲': '做事俐落、講原則有承擔',
      '天同': '溫和舒服、肯陪你放鬆享樂',
      '廉貞': '有個性魅力、自尊強同唔甘平庸',
      '天府': '成熟大方、生活打理得井井有條',
      '太陰': '細膩體貼、識得察覺你細微情緒',
      '貪狼': '社交好玩、有新鮮感同生活情趣',
      '巨門': '講嘢直白有觀點、敢傾深層話題',
      '天相': '儀表體面、待人有分寸肯幫手',
      '天梁': '可靠有長輩般照顧感、處事沉穩',
      '七殺': '果斷霸氣、唔拖泥帶水',
      '破軍': '敢衝敢變、帶你跳出悶局'
    };
    const star0 = n.qiStars[0] || '天府';
    const attrTxt = attrByStar[star0] || '有鮮明個性同主見';

    const longTermByWx = [
      ['講得出做得到、願意一齊進步', '肯聽你講完整件事而唔急住打斷', '有自己長遠規劃而唔係得過且過'],
      ['情緒明朗唔玩冷暴力', '有分歧時肯主動破冰講清楚', '對你嘅努力俾到正面回應'],
      ['守時守信用、金錢分工透明', '遇到壓力唔會突然失聯或推卸', '願意一齊打理瑣碎日常而唔只講浪漫'],
      ['界線清晰、講規矩亦尊重你選擇', '做決定前會先問你意見', '承諾過嘅小事會主動跟進落實'],
      ['遇事冷靜唔亂發脾氣', '俾到你獨處空間而唔會過度猜疑', '肯傾聽你內心擔憂、講嘢留餘地']
    ][n.primaryWx];

    const landmine = n.qiSha.length
      ? `夫妻宮見【${n.qiSha.join('・')}】，最易踩嘅地雷係「太快因一時情緒起伏或對方語氣直接就收埋心事／硬碰硬」`
      : n.qiBirthJi.length
        ? `夫妻宮見生年忌，最易踩嘅地雷係「越緊張對方越想確認安全感，反而變成重複試探同內耗」`
        : ['傷官', '七殺', '劫財'].includes(n.dzSS)
          ? `日支坐【${n.dzSS}】，最易踩嘅地雷係「起初被對方果斷／鮮明氣場吸引，相處耐咗先發現大家互唔肯退一步」`
          : `日支坐【${n.dzSS}】，最易踩嘅地雷係「為咗維持表面和氣而唔講真實需求，積到忍唔住先一次過爆」`;

    const convoLine = st.key === 'married'
      ? '「呢排我對［具體家務／安排］覺得幾吃力，你可唔可以由下星期開始負責呢部分，等我哋週末多啲時間輕鬆傾下計？」'
      : st.key === 'reconciling'
        ? '「我唔想再重複上次嘅僵局。如果我哋仲想行落去，我想知就［舊問題］，你實際上會點做唔同嘅調整？」'
        : st.key === 'self_focus'
          ? '「我呢排想將主要時間留返俾工作同休息，平時未必覆得好快，但如果大家節奏夾，偶爾輕鬆食飯傾計我係歡迎嘅。」'
          : st.key === 'single'
            ? '頭兩次約會主動試探尊重度：「我都幾重視兩個人一齊商量，下次不如你揀邊度食飯、我揀時間？」睇對方會唔會自然尊重你選擇。'
            : st.key === 'ambiguous'
              ? '自然打破只靠文字試探：「見你呢排都忙，下星期邊晚你比較空閒可以約出嚟輕鬆食個飯？」用對方會唔會落實日子核實誠意。'
              : st.key === 'dating'
                ? '「我好重視我哋一齊嘅時間，不過遇到［時間分配／分工］我想同你平心靜氣傾個兩邊都舒服嘅節奏。」'
                : st.key === 'considering_marriage'
                  ? '「為咗我哋長遠行得更穩，不如趁週末寫低大家對住屋、家用同分工最在意嘅三件事，睇下點樣磨合最舒服？」'
                  : '「我幾鍾意同你相處，不過遇到［安排時間／分工］我會想兩個人一齊傾，下次不如你揀地點、我揀時間？」';

    const windowNote = nearPush
      ? `由報告日起未來十二個月，最近一個相對適合輕鬆推進／主動互動嘅時段係【${nearPush.unambiguousTitle}】（${nearPush.displayRange}）${nearRisk ? `；反而去到【${nearRisk.unambiguousTitle}】（${nearRisk.displayRange}）要放慢步伐避開情緒硬碰` : ''}。`
      : nearRisk
        ? `由報告日起未來十二個月未見單一強勢桃花推進月，屬日常觀察累積期；其中【${nearRisk.unambiguousTitle}】（${nearRisk.displayRange}）磨合壓力偏高，記得放慢溝通唔急定論。`
        : `由報告日起未來十二個月感情訊號整體平穩，未見單一強吉或強忌月，無須等特定月份先開始正常互動，以實際相處表現為準。`;

    const subHint = st.isUserStated && (st.sub1Txt || st.sub2Txt)
      ? `（已按你自述焦點「${[st.sub1Txt, st.sub2Txt].filter(Boolean).join('／')}」調整觀察重心）`
      : '';

    const lead = st.key === 'married'
      ? `【已婚經營】你嘅感情底盤最怕「默認付出同唔講出口嘅委屈」。真正撐得起長久婚姻嘅，唔係從來唔嘈，而係講清分工之後雙方肯一齊落實。${subHint}`
      : st.key === 'reconciling'
        ? `【卡關／分合】拉扯入面最難分清嘅，係「仲愛對方」定「唔甘心自己付出」。與其靠感覺估，不如只睇舊問題有冇出現連續行為改變。${subHint}`
        : st.key === 'self_focus'
          ? `【專注自己】專注自己完全無錯；你最需要守住嘅唔係「永遠唔拍拖」，而係唔好俾消耗你節奏同空間嘅關係拉走注意力。${subHint}`
          : st.key === 'single'
            ? `【單身尋緣】你最初容易被「${attrTxt}」嘅人吸引，但頭三次見面要刻意留神對方有冇配合你第一藥神【${n.primaryWxName}】節奏嘅日常穩定度，免得再重複「開局心動、後期心累」。${subHint}`
            : st.key === 'ambiguous'
              ? `【曖昧了解】呢個階段最怕被「${attrTxt}」嘅濾鏡帶走而自己幫對方搵藉口。與其每日估對方點諗，不如觀察佢有冇主動落實見面同配合你第一藥神【${n.primaryWxName}】嘅安心節奏。${subHint}`
              : st.key === 'dating'
                ? `【穩定拍拖】熱戀過後，最初吸引你嘅「${attrTxt}」好容易變成日常磨擦位；真正令段關係行得更穩，係兩個人能唔能夠建立配合你第一藥神【${n.primaryWxName}】節奏嘅溝通與空間協議。${subHint}`
                : st.key === 'considering_marriage'
                  ? `【考慮結婚】決定長遠承諾前，唔好只憑最初「${attrTxt}」嘅心動感拍板，而要喺現實分工、壓力反應同界線尊重上核實對方能唔能夠撐住你第一藥神【${n.primaryWxName}】嘅長期安心感。${subHint}`
                  : `你最初好容易被「${attrTxt}」嘅人吸引，但真正令你行得長遠、愈相處愈安心嘅，反而係能配合你第一藥神【${n.primaryWxName}】節奏嘅伴侶。`;

    return {
      key: 'love',
      questionTitle,
      lead,
      scene: `${n.hasAttractionVsLongtermSplit ? '你盤內八字日支與紫微夫妻星象帶有輕微反差，代表「頭幾次見面令你心跳嘅特質」同「每日相處令你舒服嘅條件」未必係同一類人。' : '你盤內對感情嘅要求其實好清晰，起初往往靠氣場同第一印象判斷，真正分勝負嘅係日常細節。'}${landmine}。`,
      observables: longTermByWx,
      landmine,
      actionLine: convoLine,
      windowNote,
      basis: [
        ...n.evidenceBullets,
        st.isUserStated ? `【用戶自述現況】${st.label}${st.sub1Txt ? '（' + st.sub1Txt + '）' : ''}` : '【現況標記】未指定感情現況（按中性結構解讀）',
        `【近期流時依據】${loveModel.timelines.fiveYears[0]?.year}年定調：${loveModel.timelines.fiveYears[0]?.tag}`
      ]
    };
  }

  function buildSixScrollsFreeContent(p, bz, zw, thesis, loveModel, extra = {}) {
    const H = getHostHelpers();
    const ming = H.getEffectiveStars(zw, '命宮');
    const guan = H.getEffectiveStars(zw, '官祿');
    const cai = H.getEffectiveStars(zw, '財帛');
    const fu = H.getEffectiveStars(zw, '福德');
    const tian = H.getEffectiveStars(zw, '田宅');
    const med = WX_NAME[bz.primaryWx];
    const hasKJ = cai.p.sha.includes('地空') || cai.p.sha.includes('地劫') || fu.p.sha.includes('地空') || fu.p.sha.includes('地劫');
    const guanStar0 = guan.stars[0] || '天機';
    const caiStar0 = cai.stars[0] || '天府';
    const mingStar0 = ming.stars[0] || '天機';
    const tianStar0 = tian.stars[0] || '天府';
    const ySS = bz.pillars[0].ss;
    const fy = p.flowYear;
    const top3M = extra.top3M || [];
    const low3M = extra.low3M || [];
    const sixDomains = extra.sixDomains || [];

    const loveAns = buildFreeLoveAnswer(p, bz, zw, loveModel);

    const careerAns = {
      key: 'career',
      questionTitle: '咩工作環境最容易發揮你？',
      lead: `以你【${bz.pattern}】配紫微官祿【${guan.stars.join('・') || '空宮'}】，你最啱「權責清晰、睇實質成果、並且帶有【${med}】特質」嘅團隊，最怕程序混亂又冇回饋嘅環境。`,
      scene: `${(H.ZW_STAR_DB && H.ZW_STAR_DB[guanStar0]?.career) || ''} ${guan.p.sha.length ? `官祿見【${guan.p.sha.join('・')}】，工作節奏易急或有突發改動，好忌喺壓力最高嗰日意氣辭職。` : '官祿無重煞，只要揀對平台深耕專業口碑，長線回報最穩。'}`,
      observables: [
        `團隊或行業是否容許你發揮【${bz.pattern}】長處，而唔係純粹重複打雜`,
        `上司交代目標是否清晰、肯按實際交貨表現俾資源`,
        `日常工作節奏是否貼合你第一藥神【${med}】嘅充電方式`
      ],
      landmine: guan.p.sha.length ? `職場遇到臨時改方向時容易硬碰或急轉行` : `留喺太安逸但無成長空間嘅位置太耐，慢慢磨走銳氣`,
      actionLine: '面試或跟上司傾下季目標時直接問：「未來半年呢個崗位最核心嘅 2 個成功指標係乜？邊部分我可以有自主決定權？」',
      windowNote: top3M.length ? `總體節奏參考：${fy}年整體較順暢月份為 ${top3M[0].lbl}（${top3M[0].dt}起），較需留神耐性為 ${low3M[0]?.lbl || '逆風月'}。` : '職場轉折宜先準備好備選方案再推進。',
      basis: [
        `八字格局【${bz.pattern}】・第一藥神【${med}】`,
        `紫微官祿宮（${guan.p.gz}）：主星【${guan.stars.join('・') || '空宮'}】${guan.isBorrowed ? '（借對宮）' : ''}${guan.p.sha.length ? '＋' + guan.p.sha.join('・') : ''}`
      ]
    };

    const wealthAns = {
      key: 'wealth',
      questionTitle: '你最容易喺咩情況留唔住錢？',
      lead: hasKJ
        ? `你財福線見【地空／地劫】，唔係搵唔到錢，而係「活錢擺喺手越耐越易因為靈感消費、人情或高波動項目流走」，必須靠制度鎖死儲蓄。`
        : `你財帛宮坐【${cai.stars.join('・') || '空宮'}】，理財關鍵在於「先劃分日常開支與長期儲蓄」，避開情緒壓力下嘅補償消費或盲目跟風。`,
      scene: `${(H.ZW_STAR_DB && H.ZW_STAR_DB[caiStar0]?.wealth) || ''} ${bz.wxScore[GAN_WX[bz.dg]] >= 35 ? '加上八字比劫偏重，最容易漏財嘅係「朋友開口借錢、人情做擔保、或者無白紙黑字嘅合夥」。' : '財富累積偏向靠專業實力與穩定紀律複利，唔啱高槓桿短炒。'}`,
      observables: [
        '檢視過去 3 個月最大 3 筆非必要開支，係出於壓力補償、面子定臨時衝動',
        '出糧後係咪先自動轉走固定儲蓄比例，再花剩下嘅錢',
        '任何超過你承受範圍嘅合夥或借貸，有冇延遲 72 小時冷靜期'
      ],
      landmine: hasKJ ? '將全部流動資金留喺單一高波動戶口，賺完又一次回吐' : '幫人出頭墊支或因為唔好意思拒絕而承擔額外開支',
      actionLine: '今個月出糧日即刻開一條自動轉帳，先將固定比例撥入獨立儲蓄戶口（傳統理財紀律建議，非投資買賣指令）。',
      windowNote: '財富管理不依賴猜測市場高低點，先守住現金流與緊急儲備，任何大額承諾前給自己至少 3 日冷靜期。',
      basis: [
        `紫微財帛宮（${cai.p.gz}）：【${cai.stars.join('・') || '空宮'}】${cai.p.sha.length ? '＋' + cai.p.sha.join('・') : ''}`,
        `紫微福德宮（${fu.p.gz}）：${fu.p.sha.length ? '見' + fu.p.sha.join('・') : '無空劫煞曜'}；八字比劫佔比 ${Math.round((bz.wxScore[GAN_WX[bz.dg]] / (bz.wxScore.reduce((a, b) => a + b, 0) || 1)) * 100)}%`
      ]
    };

    const familyAns = {
      key: 'family',
      questionTitle: '你係咪慣咗做屋企收拾局面嗰個？',
      lead: `年柱【${ySS}】配田宅宮【${tian.stars.join('・') || '空宮'}】，令你對屋企有種「唔想大家煩、不如自己頂埋」嘅責任習慣，但長期單邊扛壓力反而令你暗中疏離。`,
      scene: `${(H.YEAR_SS_DB && H.YEAR_SS_DB[ySS]) || ''} ${tian.p.sha.length ? `田宅宮見【${tian.p.sha.join('・')}】，同家人住得太貼或事務分工不清時，容易為日常瑣事擦出火氣。` : '田宅底盤相對安穩，只要保持適度個人空間與清晰分工，家宅係你重要後盾。'}`,
      observables: [
        '家中有突發煩事時，係咪永遠由你第一個接手而其他人自動退後',
        '你幫屋企處理完問題之後，心裡面係覺得滿足定越幫越攰',
        '長輩提出意見時，你有冇空間溫和講出自己嘅做法'
      ],
      landmine: '一邊默默扛晒全部家務／金錢／情緒，一邊又期望屋企人自動睇得出你辛苦',
      actionLine: '下次屋企有事需要幫手時試講：「呢部分我可以跟進，但［另一部分］我呢排真係唔得閒，需要你／邊個一齊分擔。」',
      windowNote: '家庭關係改善在於可持續嘅分工界線，先照顧好自己精力，先有餘力長期陪伴長輩與伴侶。',
      basis: [
        `八字年柱十神【${ySS}】（原生家庭互動底色）`,
        `紫微田宅宮（${tian.p.gz}）：【${tian.stars.join('・') || '空宮'}】${tian.p.sha.length ? '＋' + tian.p.sha.join('・') : '（清靜無煞）'}`
      ]
    };

    const personalityAns = {
      key: 'personality',
      questionTitle: '人哋眼中嘅你，同受壓時嘅你差幾遠？',
      lead: thesis ? `你平時給人「${thesis.styleTitle}（${thesis.styleTone}）」嘅感覺；真正壓力上嚟時，內在反差會瞬間放大，最需要用【${med}】節奏幫自己降壓。` : `命宮【${ming.stars.join('・')}】，外在克制而內在標準極高。`,
      scene: `${(H.ZW_STAR_DB && H.ZW_STAR_DB[mingStar0]?.ming) || ''} ${ming.p.sha.length || fu.p.sha.length ? `加上命福線見【${[...ming.p.sha, ...fu.p.sha].join('・')}】，一遇長時間無進展或被人誤會，很容易突然想推翻現狀或者獨自鑽牛角尖。` : '只要保留固定獨處整理時間，你嘅判斷力其實相當穩健。'}`,
      observables: [
        '留意自己壓力升溫時嘅頭三個身體訊號（例如語速變快、瞓得淺、唔想覆人）',
        '判斷自己係因為「件事真係唔得」定「太攰太急」先想即刻改變決定',
        '每週有冇至少一次完全唔對著螢幕、專心做幫自己充電嘅事'
      ],
      landmine: '喺精神最透支或剛受委屈當晚，即刻做推翻工作或關係嘅重大決定',
      actionLine: '為自己定一個 24 小時緩衝規則：「今日情緒好脹時只寫低想法，聽日瞓醒後仲覺得啱先發出／拍板。」',
      windowNote: `你嘅日常充電開關對應五行【${med}】，當覺得思緒亂時優先返去補【${med}】作息，比硬逼自己撐落去有效得多。`,
      basis: [
        `八字日主【${GAN[bz.dg]}】・格局【${bz.pattern}】・第一藥神【${med}】`,
        `紫微命宮【${ming.stars.join('・') || '空宮'}】${ming.p.sha.length ? '＋' + ming.p.sha.join('・') : ''}・福德宮【${fu.stars.join('・') || '空宮'}】${fu.p.sha.length ? '＋' + fu.p.sha.join('・') : ''}`
      ]
    };

    const annualDomainSummary = sixDomains.length
      ? sixDomains.map(d => `${d.name}（${d.tag.replace(/^[^\s]+\s/, '')}）`).join('、')
      : `${fy}年六大範疇走勢`;
    const annualAns = {
      key: 'annual',
      questionTitle: `未來一年（${fy}），咩值得先做、咩可以等？`,
      lead: `${fy}年（${GAN[zw.fyGan]}${ZHI[zw.fyZhi]}年）行【${loveModel.timelines.flowYearAnnual.dayunGz}】大運×【${zw.curDX.pal}】大限；感情線定調【${loveModel.flowYearSummary.tag}】，整體重點係先將心力放喺順風範疇，避開高壓月硬衝。`,
      scene: `${fy}年六大範疇概覽：${annualDomainSummary}。當中感情線已獨立按專項訊號計算，與整體總運分開核對，避免「總運旺但感情位有磨合」造成誤判。`,
      observables: [
        `順風先做：優先處理 ${fy} 年評級偏順嘅 1–2 個重點領域，唔好同時開五條戰線`,
        `可以等：遇到帶煞忌或刑沖嘅範疇，以守底線、留紀錄、延後大承諾為上`,
        `每季對照一次節氣月表，喺狀態好嘅月份完成最重要嘅對話與安排`
      ],
      landmine: '只睇單一「吉／凶」總分而無分開事業、財務同感情各自嘅專項訊號',
      actionLine: `先寫低 ${fy} 年你最想完成嘅 1 件事，將啟動或重要對談排喺較順嘅節氣月，逆風月專心打底與覆盤。`,
      windowNote: top3M.length
        ? `整體總運較順月份：${top3M.slice(0, 2).map(x => `${x.lbl}（${x.dt}起）`).join('、')}；需多留神：${low3M.slice(0, 2).map(x => `${x.lbl}（${x.dt}起）`).join('、')}。（感情專項請以姻緣卷專項月表為準）`
        : '請按節氣月表分階段安排全年重點。',
      basis: [
        `流年 ${fy}（${GAN[zw.fyGan]}${ZHI[zw.fyZhi]}年）流年命宮落【${zw.palaces[zw.fyZhi].gz}】`,
        `大運【${loveModel.timelines.flowYearAnnual.dayunGz}】・紫微大限【${zw.curDX.pal}（${zw.curDX.a1}-${zw.curDX.a2}歲）】`
      ]
    };

    const byKey = { love: loveAns, career: careerAns, wealth: wealthAns, family: familyAns, personality: personalityAns, annual: annualAns };
    const preferredKey = mapFocusToScrollKey(p.intake?.qFocus);
    const orderedKeys = preferredKey
      ? [preferredKey, ...SIX_SCROLLS_META.map(s => s.key).filter(k => k !== preferredKey)]
      : SIX_SCROLLS_META.map(s => s.key);

    return {
      preferredKey,
      orderedKeys,
      scrolls: orderedKeys.map(k => ({
        meta: SIX_SCROLLS_META.find(s => s.key === k),
        answer: byKey[k]
      }))
    };
  }

  // ============================================================================
  // STAGE E: PUBLIC-SAFE 1-PAGE FICTIONAL LOVE SAMPLE PREVIEW (零全本外洩)
  // ============================================================================
  function buildFictionalLoveSampleHtml() {
    return `
      <div class="love-sample-sheet" role="region" aria-label="個人典藏命書單頁試閱示例">
        <div class="love-sample-badge">📖 單頁真實版面試閱 · 虛構示範個案（非真實客戶資料）</div>
        <div class="love-sample-head">
          <div>
            <div class="love-sample-kicker">玄機合參・宋韻典藏命書｜姻緣卷試閱頁（第 1 / 1 頁）</div>
            <h4 class="love-sample-title">示範個案：林先生（乾造・虛構生辰 1993-12-24 14:20 香港）</h4>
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
          <span>🔒 以上僅為 1 頁虛構試閱示例（非真實客戶資料）；正式 HK$128 個人全彩 A4 典藏命書 PDF，篇幅按所選重點及內容調整，包含完整姻緣八問、近五年大勢、十二節氣月、九十日計劃、其餘五卷與八字紫微專業全盤（核實付款後 24 小時內交付，不含真人諮詢）。</span>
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
    buildNatalLoveProfile,
    computeAnnualLoveSignal,
    computeMonthlyLoveSignal,
    pickLoveFocusMonths,
    buildLoveTimelines,
    analyzeLove,
    clearCache,
    mapFocusToScrollKey,
    buildSixScrollsFreeContent,
    buildFictionalLoveSampleHtml
  };

  global.SongLoveEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
