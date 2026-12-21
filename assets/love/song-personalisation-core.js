/* ============================================================================
 * SongPersonalisationCore · 5-Layer Compositional Personalisation Engine
 * Layers 1-2 (Orthogonal Natal Features + Directional Contrast) &
 * Layers 3-5 Builders for Personality, Career, Wealth, Family & Annual Scrolls.
 *
 * Strictly public-safe (ZERO VIP 384 corpus, ZERO paid unlock text).
 * Identical across Public (bazi-ziwei-master) and Internal VIP editions.
 * 100% deterministic, dual-star order-invariant, ZERO random/hash/name hacks.
 * ============================================================================ */
(function (global) {
  'use strict';

  const VERSION = '2.0.0';
  const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const GAN_WX = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  const WX_NAME = ['木', '火', '土', '金', '水'];

  // P2-03: Canonical human-readable role labels (NEVER output raw code worker/biz/home/undefined!)
  const ROLE_LABELS_ZH = {
    worker: '一般受薪／前線',
    pro: '專業／管理崗位',
    biz: '創業／合夥經營',
    free: '自由職業／接案投資',
    home: '照顧家庭／斜槓過渡',
    start: '求學進修／剛起步'
  };

  function formatRoleLabel(role) {
    const k = String(role == null ? '' : role).trim();
    if (!k) return '';
    return Object.prototype.hasOwnProperty.call(ROLE_LABELS_ZH, k) ? ROLE_LABELS_ZH[k] : '';
  }

  // Canonical order-invariant palace inspector — strictly natal 生年四化 for innate flags!
  function inspectPalace(zw, palName, getEffectiveStarsFn) {
    if (!zw || typeof getEffectiveStarsFn !== 'function') {
      return {
        palName, gz: '', stars: [], rawStars: [], structure: 'empty',
        isBorrowed: false, sha: [], sihua: [], natalSihua: [],
        hasJi: false, hasBirthJi: false, hasBirthLu: false, hasBirthQuan: false, hasBirthKe: false,
        hasAnyLayerJi: false, hasLuQuanKe: false,
        desc: `${palName}目前未有完整星曜資料，改以中性實際情境作分析`
      };
    }
    const res = getEffectiveStarsFn(zw, palName);
    if (!res || !res.p) {
      return {
        palName, gz: '', stars: [], rawStars: [], structure: 'empty',
        isBorrowed: false, sha: [], sihua: [], natalSihua: [],
        hasJi: false, hasBirthJi: false, hasBirthLu: false, hasBirthQuan: false, hasBirthKe: false,
        hasAnyLayerJi: false, hasLuQuanKe: false,
        desc: `${palName}目前未有完整星曜資料，改以中性實際情境作分析`
      };
    }
    const rawStars = Array.isArray(res.stars) ? res.stars.filter(Boolean) : [];
    const stars = [...rawStars].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const isBorrowed = !!res.isBorrowed;
    const structure = stars.length === 0 ? 'empty'
      : isBorrowed ? 'borrowed'
      : stars.length >= 2 ? 'dual' : 'single';
    const sha = Array.isArray(res.p.sha) ? [...res.p.sha].sort((a, b) => a.localeCompare(b, 'zh-Hant')) : [];
    const sihua = Array.isArray(res.p.sihua) ? res.p.sihua : [];
    const natalSihua = sihua.filter(s => !s.layer || s.layer === '生');
    const hasBirthJi = natalSihua.some(s => s.type === '忌');
    const hasBirthLu = natalSihua.some(s => s.type === '祿');
    const hasBirthQuan = natalSihua.some(s => s.type === '權');
    const hasBirthKe = natalSihua.some(s => s.type === '科');
    const hasAnyLayerJi = sihua.some(s => s.type === '忌');
    const hasLuQuanKe = hasBirthLu || hasBirthQuan || hasBirthKe;
    const starLabel = stars.length ? stars.join('・') : '無主星';
    const structLabel = structure === 'borrowed'
      ? `本宮空宮、借對宮主星【${starLabel}】`
      : structure === 'dual'
        ? `本宮雙星【${starLabel}】`
        : structure === 'single'
          ? `本宮單星【${starLabel}】`
          : '本宮及對宮均未見主星資料';
    const shaTxt = sha.length ? `，同宮見${sha.join('・')}` : '，無六煞星';
    const birthSiTxt = natalSihua.length ? `，生年四化見${natalSihua.map(s => s.star + '生' + s.type).sort().join('・')}` : '';
    return {
      palName,
      gz: res.p.gz || '',
      stars,
      rawStars,
      structure,
      isBorrowed,
      sha,
      sihua,
      natalSihua,
      hasJi: hasBirthJi,
      hasBirthJi,
      hasBirthLu,
      hasBirthQuan,
      hasBirthKe,
      hasAnyLayerJi,
      hasLuQuanKe,
      desc: `紫微${palName}${res.p.gz ? '（' + res.p.gz + '）' : ''}：${structLabel}${shaTxt}${birthSiTxt}`
    };
  }

  function hasAnyStar(pal, list) {
    return !!(pal && Array.isArray(pal.stars) && list.some(s => pal.stars.includes(s)));
  }

  function hasAnySha(pal, list) {
    return !!(pal && Array.isArray(pal.sha) && list.some(s => pal.sha.includes(s)));
  }

  function extractMonthStructure(bz, H) {
    const HH = Object.assign({
      CANG_GAN: global.CANG_GAN,
      getShiShen: global.getShiShen,
      getEffectiveStars: global.getEffectiveStars
    }, H || {});
    if (global.SongLoveEngine && typeof global.SongLoveEngine.extractMonthStructure === 'function') {
      return global.SongLoveEngine.extractMonthStructure(HH, bz);
    }
    const mg = Number.isInteger(bz?.mg) ? bz.mg : (bz?.pillars?.[1]?.g ?? 0);
    const mz = Number.isInteger(bz?.mz) ? bz.mz : (bz?.pillars?.[1]?.z ?? 0);
    const dg = Number.isInteger(bz?.dg) ? bz.dg : (bz?.pillars?.[2]?.g ?? 0);
    const monthStem = GAN[mg] || '';
    const monthBranch = ZHI[mz] || '';
    const monthStemSS = (typeof HH.getShiShen === 'function') ? HH.getShiShen(dg, mg) : (bz?.pillars?.[1]?.ss || '');
    const cang = HH.CANG_GAN?.[mz];
    const mainIdx = Array.isArray(cang) && cang.length && Array.isArray(cang[0]) ? cang[0][0] : -1;
    const monthMainHiddenStem = mainIdx >= 0 ? (GAN[mainIdx] || '') : '';
    const monthMainSS = (mainIdx >= 0 && typeof H?.getShiShen === 'function') ? H.getShiShen(dg, mainIdx) : '';
    const pattern = bz?.pattern || '';
    const patternSource = bz?.patternSource || '月令本氣';
    return {
      monthStem, monthStemSS, monthBranch, monthMainHiddenStem, monthMainSS, pattern, patternSource,
      label: `月干十神【${monthStemSS}】・月令${monthBranch}（本氣${monthMainHiddenStem}${monthMainSS}）・格局【${pattern}】`
    };
  }

  // Format concise human-scannable HK date range from YYYY-MM-DD
  function formatCleanDateRange(startYmd, endYmd) {
    const parse = s => {
      const m = String(s || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      return m ? { y: Number(m[1]), mo: Number(m[2]), d: Number(m[3]) } : null;
    };
    const a = parse(startYmd);
    const b = parse(endYmd);
    if (a && b) {
      if (a.y === b.y) return `${a.y}年 ${a.mo}月${a.d}日 – ${b.mo}月${b.d}日`;
      return `${a.y}年${a.mo}月${a.d}日 – ${b.y}年${b.mo}月${b.d}日`;
    }
    if (a) return `${a.y}年 ${a.mo}月${a.d}日起`;
    return String(startYmd || '');
  }

  function formatGeneralMonthWindow(mObj, fy, fyMonths) {
    if (!mObj) return '';
    if (Array.isArray(fyMonths) && fyMonths.length) {
      const match = fyMonths.find(x => x.m === mObj.m);
      if (match) {
        const rangeTxt = (match.startYmd && match.endYmd) ? `（${match.startYmd} 至 ${match.endYmd}）` : '';
        return `${fy}年 ${match.solarTermLabel}${rangeTxt}`;
      }
    }
    return `${fy}年 ${mObj.lbl || ('節氣第' + mObj.m + '月')}（${fy}/${mObj.dt}起）`;
  }

  function buildGeneralTimingCard(fy, top3M, low3M, fyMonths, mode) {
    const items = [];
    const seen = new Set();
    const resolveMatch = mObj => {
      if (!mObj) return null;
      const match = Array.isArray(fyMonths) ? fyMonths.find(x => x.m === mObj.m) : null;
      if (match && match.startYmd && match.endYmd) {
        return {
          sortKey: match.startYmd,
          dateRange: formatCleanDateRange(match.startYmd, match.endYmd),
          solarTerm: match.solarTermLabel || `${mObj.lbl || ''}`
        };
      }
      return {
        sortKey: `${fy}-${String(mObj.m || 1).padStart(2, '0')}-01`,
        dateRange: `${fy}年 ${mObj.dt || ''}起`,
        solarTerm: mObj.lbl || `節氣第${mObj.m}月`
      };
    };
    const pushTips = mode === 'career'
      ? ['整體氣場較順，適合約見傾合作、交成果或談條件', '阻力較低，適合推進重點專案與關鍵對齊']
      : ['整體節奏順暢，適合推動今年首要正事與里程碑', '順勢期，適合安排重要談判或展開新階段'];
    const lowTips = mode === 'career'
      ? ['壓力偏重，宜耐性打底、書面核對分工，忌意氣轉身', '節奏較緊，重要承諾先複核細節再拍板']
      : ['壓力偏重，宜放慢步調、守穩本盤，忌疲倦時落大決定', '變數較多，預先留時間同資源緩衝'];

    (top3M || []).slice(0, 2).forEach((mObj, idx) => {
      if (!mObj || seen.has(`m_${mObj.m}`)) return;
      seen.add(`m_${mObj.m}`);
      const info = resolveMatch(mObj);
      items.push({ sortKey: info.sortKey, tone: 'push', badge: '較順暢', dateRange: info.dateRange, solarTerm: info.solarTerm, tip: pushTips[idx] || pushTips[0] });
    });
    (low3M || []).slice(0, 2).forEach((mObj, idx) => {
      if (!mObj || seen.has(`m_${mObj.m}`)) return;
      seen.add(`m_${mObj.m}`);
      const info = resolveMatch(mObj);
      items.push({ sortKey: info.sortKey, tone: 'caution', badge: '宜放慢', dateRange: info.dateRange, solarTerm: info.solarTerm, tip: lowTips[idx] || lowTips[0] });
    });
    items.sort((a, b) => (a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0));
    if (!items.length) {
      return {
        title: `${fy}年關鍵時段一覽`,
        scopeLabel: '整體節奏參考',
        items: [{ tone: 'steady', badge: '平穩', dateRange: `${fy}年整體平穩`, solarTerm: '', tip: '無單一明顯高低波段，按實際進度穩步推進即可' }],
        footnote: ''
      };
    }
    return {
      title: `${fy}年關鍵時段一覽`,
      scopeLabel: '整體流年節奏（區分感情專項）',
      items,
      footnote: '以上為整體流年節奏參考（非升職、求婚或必成保證）；感情專項請對照姻緣卷。'
    };
  }

  // ============================================================================
  // LAYER 1: ORTHOGONAL FEATURE EXTRACTOR (100% deterministic, order-invariant)
  // ============================================================================
  function pickAxisM(ming) {
    if (ming.structure === 'empty') return 'ming_empty_neutral';
    if (ming.structure === 'borrowed') {
      return hasAnyStar(ming, ['七殺', '破軍', '武曲', '廉貞', '貪狼']) ? 'ming_borrowed_active' : 'ming_borrowed_steady';
    }
    if (hasAnyStar(ming, ['廉貞']) && hasAnyStar(ming, ['貪狼'])) return 'ming_liantan_depth';
    if (hasAnyStar(ming, ['廉貞']) && hasAnyStar(ming, ['天相'])) return 'ming_lianxiang_poise';
    if (hasAnyStar(ming, ['廉貞']) && hasAnyStar(ming, ['七殺', '破軍'])) return 'ming_liansha_edge';
    if (hasAnyStar(ming, ['武曲']) && hasAnyStar(ming, ['貪狼'])) return 'ming_wutan_drive';
    if (hasAnyStar(ming, ['紫微']) && hasAnyStar(ming, ['天府'])) return 'ming_zifu_helm';
    if (hasAnyStar(ming, ['太陽']) && hasAnyStar(ming, ['太陰'])) return 'ming_riyue_swing';
    if (hasAnyStar(ming, ['天機']) && hasAnyStar(ming, ['太陰'])) return 'ming_jiyin_craft';
    if (hasAnyStar(ming, ['廉貞'])) return ming.hasBirthLu ? 'ming_lianzhen_lu' : 'ming_lianzhen_edge';
    if (hasAnyStar(ming, ['貪狼'])) return 'ming_tanlang_curious';
    if (hasAnyStar(ming, ['破軍'])) return 'ming_pojun_reset';
    if (hasAnyStar(ming, ['七殺'])) return 'ming_qisha_direct';
    if (hasAnyStar(ming, ['紫微'])) return 'ming_ziwei_helm';
    if (hasAnyStar(ming, ['武曲'])) return 'ming_wuqu_pragmatic';
    if (hasAnyStar(ming, ['天府'])) return 'ming_tianfu_anchor';
    if (hasAnyStar(ming, ['巨門'])) return 'ming_jumen_verify';
    if (hasAnyStar(ming, ['天機'])) return 'ming_tianji_model';
    if (hasAnyStar(ming, ['太陽'])) return 'ming_taiyang_carry';
    if (hasAnyStar(ming, ['天梁'])) return 'ming_tianliang_guard';
    if (hasAnyStar(ming, ['太陰'])) return 'ming_taiyin_sense';
    return 'ming_tongxiang_peace';
  }

  function pickAxisQian(qian) {
    if (!qian || qian.structure === 'empty') return 'qian_neutral';
    if (hasAnyStar(qian, ['破軍'])) return 'qian_pojun_break';
    if (hasAnyStar(qian, ['貪狼'])) return 'qian_tanlang_charm';
    if (hasAnyStar(qian, ['七殺'])) return 'qian_qisha_sharp';
    if (hasAnyStar(qian, ['紫微', '武曲', '天府'])) return 'qian_ziwufu_composed';
    if (hasAnyStar(qian, ['巨門', '天機'])) return 'qian_jiju_alert';
    if (hasAnyStar(qian, ['太陽', '天梁'])) return 'qian_yangliang_open';
    if (hasAnyStar(qian, ['太陰'])) return 'qian_taiyin_quiet';
    return 'qian_tongxiang_warm';
  }

  function pickAxisF(fu, ming) {
    if (fu.structure === 'empty') return 'fu_empty_neutral';
    if (fu.hasBirthJi) return 'fu_birth_ji_knot';
    if (hasAnySha(fu, ['地空', '地劫'])) return 'fu_kongjie_fu';
    if (hasAnySha(fu, ['陀羅', '鈴星'])) return 'fu_tuoling_rumination';
    if (hasAnySha(fu, ['擎羊', '火星'])) return 'fu_yanghuo_spike';
    if (fu.structure === 'borrowed') {
      return hasAnyStar(fu, ['天機', '巨門', '廉貞', '貪狼', '七殺', '破軍']) ? 'fu_borrowed_think' : 'fu_borrowed_soft';
    }
    if (hasAnySha(ming, ['地空', '地劫'])) return 'fu_kongjie_ming';
    if (hasAnyStar(fu, ['七殺'])) return 'fu_qisha_tension';
    if (hasAnyStar(fu, ['破軍'])) return 'fu_pojun_rebuild';
    if (hasAnyStar(fu, ['貪狼', '廉貞'])) return 'fu_tanlian_intensity';
    if (hasAnyStar(fu, ['紫微', '武曲', '天府'])) return 'fu_ziwufu_standard';
    if (hasAnyStar(fu, ['天機', '巨門'])) return 'fu_jiju_overthink';
    if (hasAnyStar(fu, ['太陽', '天梁'])) return 'fu_yangliang_duty';
    if (hasAnyStar(fu, ['太陰'])) return 'fu_taiyin_absorb';
    return 'fu_tongxiang_mask';
  }

  function pickAxisQ(qi, dzSS, splitDir) {
    if (qi.structure === 'empty') return 'rel_empty_neutral';
    if (qi.structure === 'borrowed') {
      return ['七殺', '傷官', '劫財', '比肩'].includes(dzSS) ? 'rel_borrowed_guard' : 'rel_borrowed_echo';
    }
    if (qi.hasBirthJi) return 'rel_ji_sensitivity';
    if (hasAnySha(qi, ['地空', '地劫'])) return 'rel_kongjie_gap';
    if (splitDir === 'same_palace_mixed') return 'rel_same_palace_mixed';
    if (splitDir === 'dz_dominant_qi_steady') {
      return ['七殺', '傷官'].includes(dzSS) ? 'rel_dz_kill_qi_steady' : 'rel_dz_peer_qi_steady';
    }
    if (splitDir === 'dz_steady_qi_dominant') {
      return hasAnyStar(qi, ['七殺', '破軍', '武曲']) ? 'rel_dz_soft_qi_sharp' : 'rel_dz_soft_qi_spark';
    }
    if (hasAnySha(qi, ['擎羊', '火星'])) return 'rel_qi_yanghuo_spark';
    if (splitDir === 'both_aligned_active') return 'rel_both_active_clash';
    if (hasAnySha(qi, ['陀羅', '鈴星'])) {
      if (['七殺', '傷官', '比肩', '劫財'].includes(dzSS)) return 'rel_tuoling_sharp';
      if (hasAnyStar(qi, ['太陽']) && hasAnyStar(qi, ['巨門'])) return 'rel_tuoling_bright';
      return 'rel_tuoling_guard';
    }
    if (hasAnyStar(qi, ['巨門', '太陽', '天機'])) return 'rel_vocal_verify';
    if (hasAnyStar(qi, ['太陰', '天同', '天梁'])) return 'rel_soft_overgive';
    return 'rel_steady_pragmatic';
  }

  function pickAxisB(bz, monthMeta) {
    const pat = bz.pattern || '';
    const ms = monthMeta.monthMainSS || '';
    const strong = bz.selfPct >= 52;
    const weak = bz.selfPct <= 44;
    if (strong) {
      if (pat.includes('偏印')) return 'bz_strong_pianyin';
      if (pat.includes('印')) return 'bz_strong_zhengyin';
      if (/食|傷/.test(pat)) return 'bz_strong_output';
      if (/官|殺/.test(pat)) return 'bz_strong_officer';
      if (/財/.test(pat)) return 'bz_strong_wealth';
      if (/刃|劫/.test(pat)) return 'bz_strong_ren';
      if (ms === '偏印') return 'bz_strong_pianyin';
      if (ms === '正印') return 'bz_strong_zhengyin';
      if (['食神', '傷官'].includes(ms)) return 'bz_strong_output';
      if (['正官', '七殺'].includes(ms)) return 'bz_strong_officer';
      if (['正財', '偏財'].includes(ms)) return 'bz_strong_wealth';
      if (ms === '劫財') return 'bz_strong_ren';
      return 'bz_strong_lu';
    }
    if (weak) {
      if (pat.includes('七殺')) return 'bz_weak_sha';
      if (pat.includes('正官')) return 'bz_weak_guan';
      if (pat.includes('偏財')) return 'bz_weak_piancai';
      if (pat.includes('正財')) return 'bz_weak_zhengcai';
      if (pat.includes('傷官')) return 'bz_weak_shangguan';
      if (pat.includes('食')) return 'bz_weak_shishen';
      if (pat.includes('印')) return 'bz_weak_seal';
      if (ms === '七殺') return 'bz_weak_sha';
      if (ms === '正官') return 'bz_weak_guan';
      if (ms === '偏財') return 'bz_weak_piancai';
      if (ms === '正財') return 'bz_weak_zhengcai';
      if (ms === '傷官') return 'bz_weak_shangguan';
      if (ms === '食神') return 'bz_weak_shishen';
      if (['正印', '偏印'].includes(ms)) return 'bz_weak_seal';
      return 'bz_weak_peer';
    }
    if (/官|殺/.test(pat)) return 'bz_bal_officer';
    if (/財/.test(pat)) return 'bz_bal_wealth';
    if (/食|傷/.test(pat)) return 'bz_bal_output';
    if (['正官', '七殺'].includes(ms)) return 'bz_bal_officer';
    if (['正財', '偏財'].includes(ms)) return 'bz_bal_wealth';
    if (['食神', '傷官'].includes(ms)) return 'bz_bal_output';
    return 'bz_bal_steady';
  }

  function extractLayer1Features(p, bz, zw, loveModel, H) {
    const getEff = H && typeof H.getEffectiveStars === 'function' ? H.getEffectiveStars : global.getEffectiveStars;
    const ming = inspectPalace(zw, '命宮', getEff);
    const qian = inspectPalace(zw, '遷移', getEff);
    const fu = inspectPalace(zw, '福德', getEff);
    const qi = inspectPalace(zw, '夫妻', getEff);
    const guan = inspectPalace(zw, '官祿', getEff);
    const cai = inspectPalace(zw, '財帛', getEff);
    const tian = inspectPalace(zw, '田宅', getEff);
    const fuMu = inspectPalace(zw, '父母', getEff);
    const jiao = inspectPalace(zw, '交友', getEff);
    const ziNv = inspectPalace(zw, '子女', getEff);

    const monthMeta = extractMonthStructure(bz, H);
    const dzSS = (loveModel && loveModel.natal && loveModel.natal.dzSS)
      || (H?.CANG_GAN?.[bz.dz]?.[0] && typeof H?.getShiShen === 'function' ? H.getShiShen(bz.dg, H.CANG_GAN[bz.dz][0][0]) : '');
    const splitAnalysis = (loveModel && loveModel.natal && loveModel.natal.attractionLongtermAnalysis)
      || (global.SongLoveEngine && typeof global.SongLoveEngine.buildAttractionLongtermAnalysis === 'function'
        ? global.SongLoveEngine.buildAttractionLongtermAnalysis(dzSS, { stars: qi.stars, isBorrowed: qi.isBorrowed })
        : { direction: 'insufficient_data', hasContrast: false, dzSS, qiStars: qi.stars, qiStructure: qi.structure, ruleNote: '' });

    const dWx = GAN_WX[bz.dg];
    const totalPower = (bz.wxScore || []).reduce((a, b) => a + b, 0) || 134;
    const peerPct = Math.round(((bz.wxScore?.[dWx] || 0) / totalPower) * 100);
    const ySS = bz.pillars?.[0]?.ss || '';
    const hSS = bz.pillars?.[3]?.ss || '';
    const role = (p?.intake && p.intake.qRole) || '';

    const axisM = pickAxisM(ming);
    const axisQian = pickAxisQian(qian);
    const axisF = pickAxisF(fu, ming);
    const axisQ = pickAxisQ(qi, dzSS, splitAnalysis.direction);
    const axisB = pickAxisB(bz, monthMeta);

    return {
      version: VERSION,
      ming, qian, fu, qi, guan, cai, tian, fuMu, jiao, ziNv,
      monthMeta,
      dzSS,
      ySS,
      hSS,
      dWx,
      dayStemLabel: `${GAN[bz.dg]}${WX_NAME[dWx]}`,
      primaryWxName: WX_NAME[bz.primaryWx] || '',
      peerPct,
      selfPct: bz.selfPct,
      strength: bz.strength || '',
      specialPatternPending: !!bz.isSpecialPatternPending,
      splitAnalysis,
      role,
      roleLabel: formatRoleLabel(role),
      axisM,
      axisQian,
      axisF,
      axisQ,
      axisB
    };
  }

  // ============================================================================
  // PERSONALITY SCROLL — 5-LAYER COMPOSITIONAL LIBRARIES (M × F × B)
  // Every M (17) -> Opening; Every F (14) -> Scene 1 Core; Every B (17) -> Action & Counter
  // ZERO generic "停 15 分鐘遠離螢幕", ZERO jargon in lead, ALL questionTitle <= 25 chars!
  // ============================================================================
  const PERS_M_OPENING = {
    ming_empty_neutral: {
      tag: '實境觀察',
      q: '面對唔同場合，邊個狀態先最似真實嘅自己？',
      lead: '唔少人會視乎場合調整語氣同節奏，真正決定你攰唔攰嘅，係做決定嗰陣仲記唔記得自己條底線。',
      hl: '先睇清邊類場合令你越傾越有精神，邊類令你只想散場。',
      cue: '睇吓你最易忽略嘅壓力轉折位',
      obs: '今個星期留意邊一場對話令你講完反而輕鬆，邊一場令你即刻想靜一靜。',
      bm: ['山色隨時換淺深，', '心留一尺自清明。']
    },
    ming_borrowed_active: {
      tag: '借境提速',
      q: '遇強則強跟得上，靜落嚟點解反而覺得被扯住行？',
      lead: '你觀察力快、去到節奏快嘅圈子好快就上手，甚至表現仲好過原班人馬；唯獨一唔留神就會接咗別人嘅目標當成自己嘅事。',
      hl: '揀同路人比埋頭硬衝更重要，先分清邊場仗值得你上。',
      cue: '睇吓你受壓嗰刻點樣變換節奏',
      obs: '盤點今個星期忙得最緊嗰兩件事，邊件係你自己真正想做、邊件係順應別人催促。',
      bm: ['借風能渡千重嶺，', '先定行舟莫逐波。']
    },
    ming_borrowed_steady: {
      tag: '遇境調頻',
      q: '同邊個都配合到，靜落嚟點解唔肯定自己想要乜？',
      lead: '你讀空氣快、同唔同性格嘅人都可以傾得埋，好少搞僵氣氛；但到要自己拍板嗰刻，腦入面好易同時響起五六個人嘅意見。',
      hl: '做決定前先靜低寫出自己版本，再決定聽邊位參考。',
      cue: '睇吓太識配合背後嘅真實代價',
      obs: '過去兩星期有冇一件事，你明明心底有偏好，但問多兩個人意見就改咗口。',
      bm: ['清鏡涵空能照遠，', '心懸一尺自不移。']
    },
    ming_liantan_depth: {
      tag: '外熱內嚴',
      q: '人前識得傾偈交際，心底點解對敷衍極度敏感？',
      lead: '你表面好易融入場面、亦鍾意有火花嘅交流，但骨子裡對誠意同原則要求極高——覺得件事值得你會全情投入，一旦覺得被輕視就會即刻收返晒。',
      hl: '將「全有或全無」嘅標準鬆返兩成，留少少觀察期先下定論。',
      cue: '睇吓你最容易暗中扣分嗰一秒',
      obs: '回想最近一次對某人或某件事突然冷落，係對方踩中底線，定未講清你嘅期待。',
      bm: ['外應春風心有度，', '留些餘地看長情。']
    },
    ming_wutan_drive: {
      tag: '實戰提速',
      q: '做嘢又快又講結果，點解最頂唔順拖泥帶水？',
      lead: '你睇重點快、重視實質成果同進展，唔鍾意開完會仲係得個講字；但當身邊人慢半拍或者兜圈，你嘅語氣好容易唔覺意變得又急又硬。',
      hl: '講清想要咩結果同幾時交，唔使連對方點做都一把搶嚟。',
      cue: '睇吓實戰速度點樣暗中推高內壓',
      obs: '今個星期有幾多次因為嫌人慢，索性講句「等我嚟啦」自己啃埋。',
      bm: ['快刃開山憑實績，', '留寬半步眾更隨。']
    },
    ming_lianzhen_edge: {
      tag: '原則緊繃',
      q: '對事好有原則同底線，點解有時連自己都覺得緊？',
      lead: '你唔怕辛苦、亦好肯對自己嘅決定負責，唯獨對「唔公平、講大話、敷衍了事」特別敏感——心裡一旦覺得條線被踩過，就好難笑住當無事。',
      hl: '分清邊條係真底線、邊條只係習慣做法，唔使每件小事都硬扛。',
      cue: '睇吓原則感過緊時會點反彈',
      obs: '過去一星期令你耿耿於懷嗰件小事，三個月後回頭睇仲值唔值得今日咁勞氣。',
      bm: ['立骨如松明曲直，', '鬆弦一寸更生音。']
    },
    ming_lianzhen_lu: {
      tag: '自帶鋒芒',
      q: '既有魅力又有主見，點解關鍵一刻仲係唔肯輕易妥協？',
      lead: '你喺人群裡存在感強、做事講風格又唔怕企出嚟發聲，人緣同機會都唔差；唯獨去到立場與尊嚴位依然寸步不讓，順境好揮灑，遇敷衍就會收得特別快。',
      hl: '留住你嘅氣場同分寸，對小分歧多俾一步轉圜位反而更易帶動大局。',
      cue: '睇吓強主見遇上現實磨擦會點反應',
      obs: '回想最近一次明明可以輕鬆拆掂嘅對話，係咪因為對方語氣失禮而令你即時轉冷。',
      bm: ['霜刃含光氣自華，', '留寬半席眾心傾。']
    },
    ming_lianxiang_poise: {
      tag: '體面重規',
      q: '人前一向得體講分寸，點解一遇失信反而最難放過？',
      lead: '你外在顧大體、識禮數，對合作同相處都講求彼此尊重同有規有矩；表面睇好溫文，骨子裡把尺其實極硬——講過唔算數或者越界試探，你會即刻喺心底降級。',
      hl: '唔好等到踩過界先突然冰封，事前講清規矩先最保得住你嘅體面。',
      cue: '睇吓重體面同硬原則之間點拉扯',
      obs: '留意今個月有冇人覺得你好好商量而試探你底線，令你表面笑住心裡卻已扣晒分。',
      bm: ['玉印明規容止靜，', '先定方圓免暗傷。']
    },
    ming_liansha_edge: {
      tag: '果敢破障',
      q: '做事快狠準唔轉彎，點解有時搞到身邊人跟唔上你？',
      lead: '你抗壓強、敢正面迎戰難題，對拖拉與客套極無耐性；行得快令你關鍵時刻好靠得住，唯獨語氣一急就好似帶住壓迫感，令本來想幫手嘅人唔敢出聲。',
      hl: '講重點之前放緩兩秒語速，你嘅果斷即刻變做最令人信服嘅領導力。',
      cue: '睇吓高強度推進點樣推高內外張力',
      obs: '今個星期同人討論方案時，有冇試過等對方講完三句先提出你嘅拍板意見。',
      bm: ['長鋒破霧開前路，', '緩步回眸共濟舟。']
    },
    ming_zifu_helm: {
      tag: '穩掌大局',
      q: '自己好有章法又穩陣，點解成日覺得放手俾人好唔放心？',
      lead: '你既睇大局又重實質基礎，唔鍾意冒無把握嘅險，亦好自然成為團隊同屋企嘅主心骨；唯獨因為太清楚標準喺邊，交俾別人跟進總會忍唔住暗中睇實。',
      hl: '守好方向同結果就夠，中間點執行放手俾對方先真正慳到你精力。',
      cue: '睇吓高標準主導背後嘅隱性耗神',
      obs: '過去兩星期有邊兩件原本交咗俾人做嘅事，最後仲係由你親自接返嚟執尾。',
      bm: ['雙柱承軒心自定，', '授人舟楫更從容。']
    },
    ming_riyue_swing: {
      tag: '明暗張力',
      q: '一時好想衝出去發光，一時又只想關門靜一陣？',
      lead: '你內心同時住住「想扛起責任照應大家」同「需要細膩獨處消化情緒」兩股節奏——順風嗰陣慷慨大方，一到精力見底就會突然好想全部靜音喘氣。',
      hl: '唔使逼自己日日保持高電量，將外放衝刺同靜處回氣交替排入週曆最順。',
      cue: '睇吓內外兩種節奏點樣影響情緒起伏',
      obs: '紀錄今個星期最想獨處嗰兩晚，之前一日係咪連續幫太多人解圍或應酬。',
      bm: ['晝映青山夜枕泉，', '動靜相生氣自全。']
    },
    ming_jiyin_craft: {
      tag: '細思巧局',
      q: '心思細密點子多，點解越諗得周全反而越難輕鬆？',
      lead: '你觀察力細緻又識得拆解複雜細節，往往未開始做已經睇見三個潛在暗湧；呢份細心幫你避開無數低級錯，但太追求每步穩妥亦令你個腦好少真正關機。',
      hl: '設定一個思考止步時間，試跑第一步收集真實回饋比空想十步輕鬆得多。',
      cue: '睇吓過度細密思考點樣拉長消耗',
      obs: '今個月令你猶豫超過一星期嗰件決定，試問自己「錯咗最壞只係點」。',
      bm: ['靈心細織千重縷，', '落子輕行局自開。']
    },
    ming_tanlang_curious: {
      tag: '多線探索',
      q: '對新事物永遠有興趣，點解成日同時開幾條線？',
      lead: '你腦筋轉得快、識得喺唔同行業同圈子搵靈感，平時好少俾框死；但正因為睇見太多有趣方向，遇上沉悶細節嗰陣特別容易分心轉台。',
      hl: '幫自己鎖死一條今年必須交出成品嘅主線，其餘靈感留做副菜。',
      cue: '睇吓興趣太多會點樣消耗後勁',
      obs: '檢查過去三個月開過頭嘅計劃或學習清單，有邊一樣你真係推到尾收成。',
      bm: ['萬象皆欣能入眼，', '專收一果勝千花。']
    },
    ming_pojun_reset: {
      tag: '破局重開',
      q: '唔滿意現狀就想推倒重來，點分係果斷定太急？',
      lead: '你唔戀棧舊套路，一旦發覺一套方法行唔通就敢第一個拆咗重起；呢股勇氣幫你衝破唔少死局，但喺疲倦受氣嗰晚亦最易一時手快棄走有用資產。',
      hl: '大改方向前先列出「邊兩樣舊底子要留低」，先唔會次次從零開始。',
      cue: '睇吓破局衝勁喺受壓時點爆發',
      obs: '回望過去兩次想大幅轉彎嘅決定，係深思熟慮嘅升級，定當刻忍唔住想逃離悶局。',
      bm: ['敢破陳規開新徑，', '留存舊石築新橋。']
    },
    ming_qisha_direct: {
      tag: '直扛硬仗',
      q: '咩難題都習慣自己頂上，點解反而越扛越孤單？',
      lead: '你魄力夠、唔怕正面迎難而上，危機出現嗰陣大家第一時間望向你；但因為你慣咗單打獨鬥同少講辛苦，身邊人往往以為你根本唔需要支援。',
      hl: '把「一個頂晒」變成「講清邊一環需要人幫手」，實力唔會打折。',
      cue: '睇吓硬扛背後嘅真實情緒消耗',
      obs: '今個星期遇上棘手問題時，有冇試過開口問人意見，定直接自己吞晒。',
      bm: ['獨當一面憑肝膽，', '偶借同舟路更寬。']
    },
    ming_ziwei_helm: {
      tag: '撐場自律',
      q: '人前越顯得從容淡定，心底係咪對自己越嚴格？',
      lead: '你天生有種撐得住大局嘅定力，好重視信用、體面同交付水準；外人只見到你處理得游刃有餘，卻唔知你心底幾怕失準或者落人口實。',
      hl: '喺信任嘅空間容許自己唔使做最有辦法嗰個，膊頭自然鬆好多。',
      cue: '睇吓高自律下最隱蔽嘅疲倦',
      obs: '過去一個月有冇試過因為怕交出唔夠體面，明明好攰都婉拒咗人幫手。',
      bm: ['端坐如山何須繃，', '偶卸重甲見春風。']
    },
    ming_wuqu_pragmatic: {
      tag: '務實講數',
      q: '你習慣睇事實講效率，點解有時被誤會太冷太硬？',
      lead: '你處理問題直接務實，講信用、唔鍾意花巧客套；當別人想講感受、你卻即刻講解決步驟嗰陣，好心幫人拆局反而容易令對方覺得唔被體諒。',
      hl: '講方案之前先接住對方一句感受，你嘅務實即刻變得好可靠。',
      cue: '睇吓高效率思維點樣變成相處壓力',
      obs: '最近一次幫朋友或同事拆解難題，對方聽完係輕鬆咗，定突然安靜落嚟。',
      bm: ['直言重諾原無偽，', '暖語開端意更通。']
    },
    ming_tianfu_anchor: {
      tag: '穩守後手',
      q: '凡事習慣預留三手準備，點解有時依然覺得唔安穩？',
      lead: '你做事有條理、識得管理風險同照顧身邊人，係大家最信得過嘅壓艙石；只係當變數突然超出你嘅預算表，你會比旁人更早陷入緊繃戒備。',
      hl: '守好核心底盤之餘，容許次要細節臨場微調，先唔會操心過頭。',
      cue: '睇吓穩健性格喺變局下嘅壓力點',
      obs: '檢查最近一次推遲某個嘗試，係風險真係太大，定純粹未準備到十全十美。',
      bm: ['善藏餘糧心自定，', '莫為微風鎖遠帆。']
    },
    ming_jumen_verify: {
      tag: '眼尖核實',
      q: '一眼睇穿漏洞想提點，點解對方覺得你語氣太尖？',
      lead: '你觀察極細、邏輯清醒，聽人講兩句就知邊度邏輯唔通；只係你出於好心想幫人避坑，一開口先指出毛病，對方往往未聽到內容先起防備。',
      hl: '開口問清「對方想聽安慰定想聽分析」，好心先唔會變逆耳。',
      cue: '睇吓太清醒背後嘅溝通損耗',
      obs: '過去一星期有冇試過講完一句大實話之後，對方突然收起話題唔再深講。',
      bm: ['明眼何須句句鋒，', '溫辭一轉自成風。']
    },
    ming_tianji_model: {
      tag: '推演過深',
      q: '腦入面推演過十個版本，點解真正落手反而越慢？',
      lead: '你腦筋轉速快、舉一反三能力強，未出手已經諗到三步之後嘅變數；好處係極少犯低級錯誤，代價係成日喺腦內模擬完晒，現實仲未行出第一步。',
      hl: '把大決定切細成一個隨時改得嘅小測試，邊做邊修正最啱你。',
      cue: '睇吓過度推演點樣暗中耗走心力',
      obs: '檢視手頭拖咗超過兩星期未定案嗰件事，最壞結果係咪真係無得補救。',
      bm: ['千籌未若輕舟試，', '動水方知去路清。']
    },
    ming_taiyang_carry: {
      tag: '熱心攬責',
      q: '見人卡關就忍唔住出手，點解最後累到自己無位唞？',
      lead: '你心腸熱、有擔當，見身邊人急住搵辦法就好自然頂上去照應；但因為你慣咗先照亮別人、後照顧自己，往往去到精力見底先發覺行程全部係別人的事。',
      hl: '幫人前望一眼今星期自己嘅餘力，肯講「今次接唔到」一樣有義氣。',
      cue: '睇吓過度照顧點樣累積隱性疲倦',
      obs: '數一數今個星期幫人處理嘅雜事入面，有幾件其實對方自己都處理到。',
      bm: ['曉日照林亦須歇，', '留光三分養自身。']
    },
    ming_tianliang_guard: {
      tag: '把關操心',
      q: '你成日幫人兜底把關，點解有時覺得對方唔領情？',
      lead: '你重道義、有長輩或大家姐般嘅照顧心，見到風險就會提點甚至親手執好；唯獨語氣太似「為你好所以照我講去做」時，身邊人好易覺得被管教。',
      hl: '提點一次講清利弊就放手，留返空間俾對方自己承擔結果。',
      cue: '睇吓操心過度點樣令雙方都攰',
      obs: '最近一次俾建議時，你係講完一次就交返選擇權，定忍唔住追住確認對方有冇跟做。',
      bm: ['高松不必承千雪，', '適時拂枝自長青。']
    },
    ming_taiyin_sense: {
      tag: '外柔內敏',
      q: '人前溫和斯文少動氣，點解應酬完返屋企特別虛耗？',
      lead: '你對場內氣氛同別人語氣微細轉折極度敏銳，人前依然保持得體溫柔；但關埋門之後要花雙倍時間清理吸收返嚟嘅情緒，外人好難睇得出你幾攰。',
      hl: '守住自己嘅獨處充電節奏，唔使為婉拒熱鬧飯局覺得唔好意思。',
      cue: '睇吓敏銳感知點樣引發情緒過載',
      obs: '連續兩日密集對人之後，留意自己係咪明顯唔想覆訊息、對細聲響都煩躁。',
      bm: ['月影涵清莫太勞，', '留窗靜夜養心潮。']
    },
    ming_tongxiang_peace: {
      tag: '和氣藏尺',
      q: '口頭講「我都得呀」嗰陣，心入面係咪其實有答案？',
      lead: '你重視現場舒服氣氛，唔想因為自己提出反對意見而掃大家興，於是習慣講「無所謂」；但忍讓太多次之後，心底會默默記住對方有冇體諒過你。',
      hl: '下次試吓喺大家未定之前，先講出一個你真正鍾意嘅具體選擇。',
      cue: '睇吓成全別人背後嘅沉默累積',
      obs: '今個星期有幾多次明明心底唔想，但怕尷尬而順口應承落嚟。',
      bm: ['莫因和氣藏真意，', '先道心聲亦自如。']
    }
  };

  // Axis F (14 福德 inner stress/coping scenes) — completely distinct daily pressure mechanisms!
  const PERS_F_STRESS = {
    fu_empty_neutral: {
      title: '壓力大嗰陣，身體同耐性通常早過個腦發出訊號。',
      body: '當幾件事同時疊埋一齊，平日好少介意嘅小遲到、臨時改動或嘈雜聲，會突然變得特別刺耳。睇清自己邊一刻開始唔想開口解釋，就係調整節奏嘅起點。',
      punch: '早半步察覺疲倦，唔使等到爆煲先收拾局面。',
      obs: '留意今個星期第一次對細小改動失去耐性嗰刻，當時你其實已經連續忙咗幾耐。',
      landmine: '忽略前期細微疲倦訊號，繼續加滿行程直到突然對所有人失去耐性。'
    },
    fu_birth_ji_knot: {
      title: '越在意嘅事，受壓時越容易收埋喺心入面反覆扣分。',
      body: '你唔係唔識發脾氣，而係遇上失望或誤解時第一反應會轉向內收——表面照樣禮貌應對，心入面已經將件事來回重播幾次、默默拉開心理距離。對方完全唔知你介意，直到你某日徹底冷落先嚇一跳。',
      punch: '心裡有條刺嗰陣早少少講半句，好過暗中扣到零分先離場。',
      obs: '過去一個月有冇一件事你表面話「冇事」，但隔咗三日諗起依然耿耿於懷。',
      landmine: '將不滿全部壓喺心底默默記帳，等到忍唔住嗰日一次過冷酷抽離。'
    },
    fu_kongjie_fu: {
      title: '你唔怕辛苦，最掏空你精力嘅係「做緊無意義嘅重複消耗」。',
      body: '只要一件事同你嘅價值觀或興趣對頻，你可以投入到忘記時間；但一旦長期困喺交差式會議、無聊應酬或毫無成長空間嘅瑣事，你嘅內在電力會斷崖式下跌，突然好想消失一陣。',
      punch: '為自己保留一件真心覺得有意思嘅小主場，日常瑣事先唔會磨乾你。',
      obs: '回想上一次做完反而覺得充滿精神嘅活動係乜，隔咗幾耐冇再安排過。',
      landmine: '一覺得現實沉悶就衝動想全盤推翻現有生活，未鋪好退路先折損根基。'
    },
    fu_tuoling_rumination: {
      title: '出到去撐得越冷靜，夜晚個腦越容易反覆咀嚼細節。',
      body: '受壓嗰陣你嘅自動模式唔係即時爆發，而係越嚟越靜——將未搞掂嘅難題、人哋一句無心嘅話同自己有冇做得唔妥，喺收工後不斷重播。呢種暗中打轉比體力勞動更易令你精疲力竭。',
      punch: '將腦入面轉緊嘅事寫成兩行待辦同一個期限，好過喺腦內無限重播。',
      obs: '檢查最近幾晚臨瞓前個腦轉緊嗰件事，係咪其實聽朝用十分鐘問清就解決到。',
      landmine: '收工後仲喺腦內反覆重演白日嘅摩擦細節，令第二朝未開工已經無電。'
    },
    fu_yanghuo_spike: {
      title: '平時耐性唔差，唯獨喺趕時間同被拖累嗰一刻火氣升得極快。',
      body: '你對低效率、反口或者推卸責任嘅容忍度好低。當工作同生活已經繃得好緊，再遇上有人臨尾改方案或者兜圈推託，嗰下衝動好易令你即場講出收唔返嘅重話，事後自己反而懊惱。',
      punch: '火氣上頭嗰刻先將決定推遲到聽朝，留住氣度亦留住籌碼。',
      obs: '回想最近兩次語氣突然變硬，係咪都撞正你睡眠不足或者趕緊死線嗰日。',
      landmine: '喺最急躁當晚衝動覆長文、講絕說話或即時推翻原本仲有得傾嘅合作。'
    },
    fu_borrowed_ambient: {
      title: '身邊人嘅焦慮同急躁，好易唔覺意傳染晒入你個心。',
      body: '你對環境氣氛好敏感——如果身邊同事成日呻、屋企人成日催或者群組充滿負能量，就算你自己原本好平靜，過兩日都會無端端覺得心煩同唔夠踏實，分唔清係自己焦慮定吸咗人哋嘅情緒。',
      punch: '心煩嗰刻先問自己一句：「呢股焦慮係我嘅事，定剛才聽返嚟嘅？」',
      obs: '留意每次同邊兩個人傾完或者睇完邊類資訊，你個心會無端端緊咗一截。',
      landmine: '長期留喺高焦慮圈子入面被牽動步伐，忘記自己原本行得好地地嘅節奏。'
    },
    fu_borrowed_soft: {
      title: '外間人情期待同身邊氣氛一緊，你個心就好易跟住軟落嚟受牽動。',
      body: '你對環境溫度極敏銳——屋企人一嘆氣、朋友一求助或者圈子氣氛唔對路，就算原本同你無關，你都會自然想幫手調和或者配合，耐咗反而分唔清邊啲係自己真正想做嘅節奏。',
      punch: '先分清邊份期待屬於別人、邊份屬於自己，留住呼吸空間先幫得到人。',
      obs: '留意過去兩星期答應過嘅安排，有邊兩件其實係現場氣氛推住你講「好」。',
      landmine: '長期吸晒身邊人嘅情緒同人情期望，搞到自己失去原本安穩嘅主軸。'
    },
    fu_borrowed_think: {
      title: '外界稍有風吹草動，你個腦就會自動加速推演十個應變方案。',
      body: '你對環境變化極警覺——聽到行家變動、群組雜音或者對方語氣有微妙落差，表面依然保持冷靜，腦入面已經即刻拆解利弊同後路。長遠幫你避險，但資訊過載嗰陣最易精神過勞。',
      punch: '遇到風聲先揀一個可核實事實查清，唔好未確認就開動十條防禦劇本。',
      obs: '回想最近一次令你腦袋停唔落嚟嘅變動消息，最後真係發生嘅有幾多成。',
      landmine: '不停追蹤外界變數同猜測別人動機，令自己長期處於高度戒備狀態。'
    },
    fu_kongjie_ming: {
      title: '心入面同時裝住好大嘅願景同好現實嘅生活帳單，拉扯感特別強。',
      body: '你睇嘢有遠見、唔甘心只係日復日打份工過日子，但現實生活又總有各種瑣碎要交代。壓力一嚟，最易卡喺「理想未落到地、現實又覺得屈就」之間，搞到兩邊都唔踏實。',
      punch: '先用七成力守穩眼前基本盤，留三成時間把一個大念頭做成可見小成品。',
      obs: '檢視過去一個月有冇為自己真正嚮往嘅方向推進過實質一步，而唔只停喺構想。',
      landmine: '因為現實未完美配合理想就提唔起勁處理眼前正事，令選擇權反而越收越窄。'
    },
    fu_shapo_restless: {
      title: '最令你心慌嘅唔係忙，而係忙完一輪睇唔見實質推進。',
      body: '你內心對突破同成果有好強嘅饑渴感。一旦生活或工作進入停滯期、每日重複舊程序又冇新回報，就算唔使加班你都會覺得渾身唔自在，甚至不自覺自己搵高難度麻煩去解悶。',
      punch: '平穩期唔係浪費時間，正好用嚟練一樣能帶你跳去下一階嘅硬功夫。',
      obs: '最近覺得煩躁嗰陣，係真係遇到危機，定只係太耐冇一個看得見進展嘅新目標。',
      landmine: '因為忍受唔到平穩累積期，未收成上一段成果就急住轉場重開戰線。'
    },
    fu_qisha_tension: {
      title: '壓力越重你越習慣自己咬緊牙關硬扛，好難向身邊人示弱求援。',
      body: '一旦覺得局面緊張或責任壓埋嚟，你嘅本能反應係收起情緒、將防線拉滿，覺得「求人不如靠自己快手解決」。外人以為你百毒不侵，其實內裡條弦一直拉得好緊，連休息都覺得唔夠資格。',
      punch: '將一兩件具體事務交俾可信拍檔分擔，唔代表你軟弱，而係留返精力打關鍵仗。',
      obs: '數一下過去一個月最吃力嗰幾日，你有冇向身邊任何一個人講過一句「我今日有啲撐唔住」。',
      landmine: '事事獨力硬頂唔肯借力，等到精力耗盡嗰一刻突然變得冷硬疏離。'
    },
    fu_pojun_rebuild: {
      title: '困喺睇唔見變革嘅重複日常入面，你會特別想成盤推倒重開。',
      body: '你唔怕從頭開荒，最難忍受嘅係明明見到舊模式行唔通、身邊人仲係按慣性拖住唔改。耐咗嗰股煩悶會推住你衝動想一夜換跑道、斷舊局，未留底好資源先拆咗原有地基。',
      punch: '改局之前先列明邊兩項現有籌碼要保留，局部升級往往比全盤重開行得更遠。',
      obs: '回望最近想大幅轉彎嘅念頭，係真係到達瓶頸，定純粹受夠咗重複悶局。',
      landmine: '因為一時厭倦現狀就急手推翻舊積累，結果每次都要重新付出開荒代價。'
    },
    fu_tanlian_intensity: {
      title: '對喜歡嘅事可以燃燒晒自己，一旦熱情退潮又容易一下子覺得空。',
      body: '你內在情感同感官濃度偏高，鍾意生活有質感、有追求、有人欣賞。當努力得到回應時你狀態極佳；但只要連續幾日得唔到正回饋或者覺得被敷衍，情緒起伏會比外人見到嘅大好多。',
      punch: '唔好將全部心情押喺單一對象或單一項目嘅回饋上，留多兩個令你開心嘅支點。',
      obs: '留意今個月情緒大起大落嗰兩次，係咪都因為將太多期待放喺同一個人身上。',
      landmine: '順風時太快燃燒過頭、逆風時又因為落差感而突然全盤收手放棄。'
    },
    fu_ziwufu_standard: {
      title: '別人覺得做到八十分已經好出色，你仲喺度盯住未夠完美嗰二十分。',
      body: '你內心把尺一向設得比外界高一截。好處係你交出嚟嘅嘢好有份量；壞處係就算外人讚你掂，你心底依然覺得「如果早少少執好細節可以更好」，結果幾乎好少真正放鬆享受成果。',
      punch: '分清邊兩成核心位要守滿分，其餘八成做到八十分交貨已經贏晒。',
      obs: '今個星期有邊一件事你花咗雙倍時間執細節，其實外人根本睇唔出分別。',
      landmine: '用審重大決策嘅嚴苛標準去要求日常所有小事，長期令自己繃到無鬆位。'
    },
    fu_jiju_overthink: {
      title: '未發生嘅困難，喺你腦入面往往已經提前預演咗三次。',
      body: '你心思細密、危機意識強，遇上未確定嘅事就會自動將最好同最壞劇本全部排一次。如果資訊未齊又迫住要答，你會因為驚揀錯一步而卡喺原地，越諗越覺得件事好複雜。',
      punch: '面對唔確定嘅事，問清一個最關鍵嘅未知事實，勝過自己空估十個假設。',
      obs: '最近令你猶豫最耐嗰個決定，如果拆成一個細成本試水步驟，其實有幾大風險。',
      landmine: '等到所有變數百分百明朗先肯出手，結果精力全部耗喺反覆權衡。'
    },
    fu_yangliang_duty: {
      title: '最沉重嘅壓力好多時唔係自己嘅事，而係驚令身邊人失望。',
      body: '你心底有份好強嘅責任心同道義感，見屋企人、拍檔或下屬有需要就會自動覺得「我有責任照應」。結果自己明明已經做到好攰，仲會因為擔心幫唔夠而暗暗自責。',
      punch: '照顧好自己精力唔係自私，你企得穩先有餘力撐住重要嘅人。',
      obs: '數一數今個星期令你最緊繃嘅三件事，有幾件其實係幫別人擔憂緊佢哋自己嘅功課。',
      landmine: '長期背住「唔可以令任何人失望」嘅包袱，做到透支都唔敢開口求分擔。'
    },
    fu_taiyin_absorb: {
      title: '你會把別人一聲嘆氣、一個冷淡表情，悄悄歸咎成係咪自己做錯。',
      body: '你內心細膩又重視細節，身邊人心情差或者回覆短咗兩個字，你第一時間就會開始反思「係咪我頭先講錯嘢」。呢種無聲嘅自我檢討好易喺無爭吵之下慢慢抽走你嘅安全感。',
      punch: '別人情緒低落九成係佢當日嘅事，先核實一句而唔好直接對號入座。',
      obs: '過去兩星期有冇試過擔心人哋嬲咗你，問清楚先發現對方純粹係當日好忙。',
      landmine: '將外人一時嘅冷淡或壞心情全部吸上身，越忍越委屈卻唔敢直接問清楚。'
    },
    fu_tongxiang_mask: {
      title: '為咗唔想搞僵場面，你連自己幾時開始唔舒服都最後一個先知。',
      body: '你習慣順住大家節奏、講體面話，外人睇你一直好隨和好相處；正因為你太擅長幫人打圓場同消化小委屈，唔舒服嘅感覺會慢慢堆埋，等到某日突然唔想再見某啲人先發覺忍咗好耐。',
      punch: '細小唔舒服喺當下溫和講一句，反而最保得住長久和氣。',
      obs: '回想今個月有冇邊個人嘅邀約你一睇到訊息就下意識想推，問自己其實介意緊乜。',
      landmine: '次次用「算啦唔緊要」帶過小越界，最後積成無聲疏離。'
    }
  };

  // Axis B (17 BaZi operating styles -> Counter-example + Concrete Action & Spoken Line!)
  const PERS_B_ACTION = {
    bz_strong_pianyin: {
      counter: '相反地，如果你呢段時間本身就需要深耕專業或獨立思考，保持適度距離感其實係保護專注力嘅本能，唔一定係逃避。',
      kicker: '貳　·　下次覺得心裡越收越緊可以咁講',
      title: '用一句簡短交代代替徹底靜音失聯。',
      quote: '「我呢兩日想專心整理清楚手上幾件事，回覆會慢少少，星期四整理好再同你詳細傾。」',
      body: '唔使勉強解釋太多感受，只講清時間表已經足夠保住體面同空間。',
      obs: '今個星期試一次喺需要獨處前先發一句短交代，睇下身邊人其實係咪好配合。'
    },
    bz_strong_zhengyin: {
      counter: '亦要睇清：你對原則同承諾嘅堅持，喺亂局入面正正係別人最信賴你嘅底氣，只需要減少為別人的失誤自責。',
      kicker: '貳　·　下次又想自動接手兜底前咁問',
      title: '先問清責任歸屬，再決定幫到邊一步。',
      quote: '「呢部分我可以幫你睇一次大方向，不過具體執行同跟進要交返俾你負責，好唔好？」',
      body: '幫手同時守住清楚邊界，對方先會認真對待你嘅付出。',
      obs: '留意今個月拒絕或縮小幫手範圍嗰一次，件事最後係咪其實照樣搞得掂。'
    },
    bz_strong_output: {
      counter: '如果你本身做緊創意、表達或破局崗位，份直率同敢講本來就係你嘅賣點；重點只係揀啱對象同場合發揮。',
      kicker: '貳　·　下次忍不住想直接點評前咁開場',
      title: '先對齊目的，再講你真正嘅專業判斷。',
      quote: '「我想講啲比較直接嘅觀察幫件事做得更順——你而家方便聽分析，定想先順住原本方向試一次？」',
      body: '俾對方一個點頭位，你嘅真知灼見即刻由「刺耳」變成「好幫到手」。',
      obs: '試吓喺發表尖銳意見前加呢句開場，比較對方接納程度嘅分別。'
    },
    bz_strong_officer: {
      counter: '高標準與推動力其實係帶大項目嘅必要條件——只要將催促感轉成透明節點，大家反而會覺得跟你做嘢好有方向。',
      kicker: '貳　·　下次想加快進度或交帶任務可以咁講',
      title: '講清驗收結果與時間點，留返做法俾對方。',
      quote: '「呢件事我最睇重星期四前交到核心重點同核對準數字，中間用邊套方法由你話事，有卡位隨時同我講。」',
      body: '守住結果而放開細微控制，你省返心力，拍檔亦更有主動權。',
      obs: '過去一星期交俾別人處理嘅任務，有冇忍住唔中途插手改晒佢嘅寫法。'
    },
    bz_strong_wealth: {
      counter: '睇重實效同資源配置其實令你極少走冤枉路——只需要喺純人情相處入面，容許偶爾有少少唔計效率嘅輕鬆時光。',
      kicker: '貳　·　下次安排合作或行程可以咁對齊',
      title: '將資源與時間成本放上枱面輕鬆講清。',
      quote: '「我想將時間集中喺最核心嗰兩步，不如我哋先定清各自預算同時間上限，再睇邊部分值得加碼？」',
      body: '講清邊界唔會傷感情，反而避免做到中途因為投入唔對等而暗中不滿。',
      obs: '檢視今個星期花咗最多時間但回報最低嗰件事，下週點樣可以砍半處理。'
    },
    bz_strong_lu: {
      counter: '獨立自立、靠自己開路令你遇上逆境完全唔慌——唯獨長跑要走得遠，肯喺關鍵位借力先係更高層次嘅掌控。',
      kicker: '貳　·　下次有人主動提議幫手或合作可以咁接',
      title: '練習放心交出一塊獨立範圍，唔事事搶返嚟做。',
      quote: '「唔該晒你，今次呢個部分正正交由你全權話事，我專心跟進我嗰邊，星期五再一齊對結果。」',
      body: '俾拍檔真正落手承擔一次，你會發現局面照樣穩陣，自己仲鬆咗一半。',
      obs: '今個星期搵一件原本想自己獨力做晒嘅事，刻意交俾可信嘅人分擔一半。'
    },
    bz_strong_ren: {
      counter: '講義氣、肯喺關鍵時刻搶先頂上本來極有魄力——只要記得「出力之前先講清底線同回報」，就唔會越幫越蝕底。',
      kicker: '貳　·　下次又想一時義氣攬晒上身前咁確認',
      title: '出手幫忙前先講實邊界同分工，唔靠事後硬撐。',
      quote: '「呢個忙我好樂意幫，不過我只做到呢兩步同埋呢個時間上限，剩低嗰塊要靠你接力跟實，好唔好？」',
      body: '把豪爽講義氣配合清楚底線，既保住人緣又守住自己精力同荷包。',
      obs: '留意今個月有冇一時衝動應承咗幫手，結果自己做到氣急敗壞先後悔。'
    },
    bz_weak_sha: {
      counter: '換個角度睇，你對風險同壓力源敏銳，令你比人早好多嗅到危機；關鍵係唔好將未發生嘅最壞情況當成已經發生。',
      kicker: '貳　·　下次外面要求突然壓落嚟可以咁擋',
      title: '用「排先後」代替硬食全部壓力。',
      quote: '「收到呢個新要求，不過我手上仲有兩件急事排緊期；如果呢件要即刻做，原本嗰件我可以推遲到下週二嗎？」',
      body: '將壓力轉化做理性排序，你唔再係被動硬食，而係主動管理預期。',
      obs: '今個月遇上臨時加壓時，試一次反問對方優先次序，睇下對方其實肯唔肯讓步。'
    },
    bz_weak_guan: {
      counter: '重規矩、守承諾本來就係極高公信力嘅表現——只要記得「做到滿分」同「令人滿意」之間，其實有好大緩衝空間。',
      kicker: '貳　·　下次怕做得唔夠好而緊張可以咁確認',
      title: '先交一個七十五分初版對齊方向，唔通宵閉門改十稿。',
      quote: '「我先整理咗第一版重點俾你望一望方向啱唔啱，確認大框無問題我再補齊細節，咁會快好多。」',
      body: '提早核對方向既避開白做工夫，亦大幅減低一個人猜測標準嘅心理壓力。',
      obs: '下次交貨前，試吓喺完成七成嗰陣先對一次方向，睇下係咪省返好多返工。'
    },
    bz_weak_piancai: {
      counter: '點子多、社交反應活絡原本係你拓展機會嘅優勢——重點唔係壓抑靈感，而係同一時間只養一條主線。',
      kicker: '貳　·　下次又有新機會或邀約殺到可以咁緩一拍',
      title: '為所有新承諾加上「聽日覆實」嘅冷靜緩衝。',
      quote: '「呢個提議聽落幾有趣，不過我想對一次自己今個月嘅時間同精力上限，聽日下晝再實覆你接唔接到。」',
      body: '唔喺當場順口應承，就即刻少咗八成令自己分身乏術嘅消耗局。',
      obs: '數一數今個月有幾多次係現場不好意思推、過兩日卻後悔應承咗嘅安排。'
    },
    bz_weak_zhengcai: {
      counter: '踏實照應日常細節令身邊人同你相處好安心——只要唔忘記將「自己嘅基本精力」同樣當成頭等要務去預算。',
      kicker: '貳　·　下次瑣事塞滿行程表可以咁重排',
      title: '每日先刪掉一件「唔做都唔會出事」嘅次要雜務。',
      quote: '「今個星期我需要先集中處理最關鍵嗰兩件正事，其餘唔急嘅雜務我會推去下週再清。」',
      body: '學會做減法，你嘅踏實耐力先唔會被零碎消耗切到粉碎。',
      obs: '檢查你今日清單入面邊一項其實可以押後一星期或者簡化處理而無損大局。'
    },
    bz_weak_shishen: {
      counter: '溫和有親和力、識得為人設想，本來就令身邊人同你相處極舒服——只要記得照顧人之後必須留時間幫自己充電。',
      kicker: '貳　·　下次覺得陪太多、聽太多開始抽乾可以咁設限',
      title: '溫和講明自己嘅體力與時間上限，唔使編藉口。',
      quote: '「我好想配合，不過我呢排真係需要留返精力休息回氣，今次我陪唔到咁耐，下次鬆動啲再約。」',
      body: '真誠講出休息需要比勉強笑住撐場更令自己舒服，亦更容易贏得尊重。',
      obs: '今個星期試一次唔搵藉口、直接溫和推掉一場你其實無力出席嘅聚會。'
    },
    bz_weak_shangguan: {
      counter: '感受力尖銳、表達力強令你睇問題比人細緻得多——重點唔係收起見解，而係揀最值得用力嗰一兩件事才開口。',
      kicker: '貳　·　下次覺得唔順眼想即刻反駁或操心前咁緩一拍',
      title: '先保留三成力氣，只對真正重要嘅事講真話。',
      quote: '「呢個細節我睇到有個位可以做得更順，不過我先聽聽你原本嘅打算，唔急住即刻落結論。」',
      body: '將敏銳力留喺關鍵場景先出手，既唔透支精神，講出嚟嘅意見份量反而重一倍。',
      obs: '今個星期刻意放過兩件其實無關痛癢嘅小瑕疵，感受自己個腦係咪輕鬆咗好多。'
    },
    bz_weak_seal: {
      counter: '慢熱、重視信任感其實幫你過濾咗好多浮躁關係——去到真係熟悉可靠嘅團隊同圈子，你嘅後勁會比急衝型強得多。',
      kicker: '貳　·　下次面對陌生壓力場可以咁穩住陣腳',
      title: '預先準備好一句開場同兩個問題，化被動為主動。',
      quote: '「我想先聽清楚大家最關注嗰一兩個核心問題，整理好重點後再俾具體回應大家。」',
      body: '俾自己一個從容吸收嘅空間，你嘅深度思考優勢就會自然展現出嚟。',
      obs: '留意喺邊種熟悉節奏下你表現最穩，主動喺新環境複製返類似嘅準備步驟。'
    },
    bz_weak_peer: {
      counter: '願意同人並肩同行、唔擺架子係好好嘅拍檔特質——只需要確保合作入面雙方嘅責任同功勞一樣清晰。',
      kicker: '貳　·　下次同人夾份做嘢可以咁講清分工',
      title: '先對齊各自負責邊塊，再開始動手。',
      quote: '「我哋不如先寫低邊部分你跟、邊部分我跟，同埋星期三各自對一次進度，咁大家都唔會重覆做或者漏甩。」',
      body: '分清界線之後，你嘅配合度會變成真效率，而唔係單方面幫人執手尾。',
      obs: '檢視近期一次合作，雙方出力係咪大致對等，有冇模糊地帶無人認頭。'
    },
    bz_bal_officer: {
      counter: '你嘅平衡感同分寸令你好容易成為團隊信任嘅橋樑——唯獨唔好因為太顧全各方意見，而磨走咗你自己真正嘅立場。',
      kicker: '貳　·　下次夾喺兩邊意見中間可以咁定調',
      title: '講出你權衡之後嘅明確方案，而唔只做傳話人。',
      quote: '「我聽晒兩邊考量，綜合時間同風險，我建議今次先行方案一，行兩星期睇結果再微調。」',
      body: '清晰拍板一次，反而令各方都鬆一口氣，亦突出你嘅統籌份量。',
      obs: '今個月遇到眾說紛紜時，試一次先講出你綜合後嘅主建議再徵詢意見。'
    },
    bz_bal_wealth: {
      counter: '重視務實平衡令你少走極端——如果覺得近期太過平淡，其實可以主動揀一件低風險新嘗試幫自己注入新鮮感。',
      kicker: '貳　·　下次猶豫值唔值得投入時間可以咁計',
      title: '用「30 日試水上限」決定開始定放低。',
      quote: '「我先用 30 日固定投入細成本測試呢個方向，月底睇真實回饋決定加碼定收手。」',
      body: '設好試水期限之後，你既敢行動又守得住穩陣底線。',
      obs: '揀一件你諗咗好耐但一路未起步嘅小計劃，今個星期定一個細規模試跑日期。'
    },
    bz_bal_output: {
      counter: '靈活識變通又懂表達，令你去到好多場合都吃得開——只需要喺靈感最旺嗰陣守住收尾紀律，成績就會特別亮眼。',
      kicker: '貳　·　下次好有靈感想改做法可以咁對齊',
      title: '先收完手上嗰一件，再啟動下一個新版本。',
      quote: '「我有個新諗法可以令件事更好，不過我先完成眼前呢個版本交貨，下星期再同你試新方向。」',
      body: '每收實一件成品，你嘅靈活創意就多一分市場信用。',
      obs: '檢查手上最接近完成嗰一件事，今個星期優先將佢推過終點線。'
    },
    bz_bal_steady: {
      counter: '內外算係幾協調，未必有劇烈內心戲——好處係耐力平穩，要留意嘅反而係因為太安穩而遲遲唔肯跨出舒適圈。',
      kicker: '貳　·　下次覺得節奏太順反而想升級可以咁試',
      title: '每月主動認領一件稍高過目前舒適區嘅小挑戰。',
      quote: '「呢部分我之前未主導過，但我有信心按步整理好，今次交俾我帶頭試一次？」',
      body: '喺狀態平穩時主動拉高一級，成長最紮實又完全唔使硬撐。',
      obs: '回想過去一季有冇主動為自己揀過一件稍有挑戰性、能帶來新滿足感嘅事。'
    }
  };

  // Axis Qian (遷移宮 outer-presentation layer — genuinely wired into Personality Scroll!)
  const PERS_QIAN_OUTER = {
    qian_pojun_break: {
      outerLead: '喺外人同新圈子眼中，你行動感強、帶住破局開荒嘅鋒芒，好少俾人睇得出你內心其實有好嚴謹嘅標準。',
      outerObs: '留意初認識你嘅人係咪多數覺得你果敢硬淨，好少察覺你都會為細節耗神。'
    },
    qian_tanlang_charm: {
      outerLead: '喺社交同公開場合，你容易俾人覺得活絡有魅力、傾得埋又識帶氣氛，其實私底下你對原則同誠意收得好實。',
      outerObs: '對比一下你喺聚會上嘅爽朗形象，同返到屋企後真正願意交心嘅人數落差有幾大。'
    },
    qian_qisha_sharp: {
      outerLead: '外人第一眼通常覺得你俐落獨立、唔易俾人動搖，呢層氣場保護到你，但有時亦令想靠近嘅人以為你唔需要被照顧。',
      outerObs: '回想近期有冇人同你講過「以為你乜都搞得掂，唔知你其實咁攰」。'
    },
    qian_ziwufu_composed: {
      outerLead: '人前你多數顯得沉穩體面、有章法，唔會輕易喺陌生人面前露怯，壓力多數係關埋門先慢慢自己消化。',
      outerObs: '留意喺需要撐場面嘅場合之後，你需要幾耐獨處先卸得返下嗰層端莊疲倦。'
    },
    qian_jiju_alert: {
      outerLead: '同外間接觸時你反應快、睇細節好準，好易一眼聽出說話背後弦外之音，同時亦因此比一般人更早進入分析防備。',
      outerObs: '留意喺新場合入面，你有冇未熟絡就已經喺腦內幫對方扣咗幾分安全分。'
    },
    qian_yangliang_open: {
      outerLead: '人前你爽朗肯幫手、有擔當，好易成為圈子裡大家遇事第一個搵嘅人，但有時會因為形象太可靠而好難拒絕。',
      outerObs: '今個月外人或朋友搵你幫手時，有冇試過因為顧全熱心形象而勉強頂上。'
    },
    qian_taiyin_quiet: {
      outerLead: '外在形象溫和低調、唔愛搶風頭，好多實質想法同堅持都收喺從容外表之下，熟咗先知道你其實極有主見。',
      outerObs: '留意有冇人誤會你溫和就等於好遷就，結果踩到你真正介意嘅界線。'
    },
    qian_tongxiang_warm: {
      outerLead: '第一印象親切好相處、識得顧全大家感受，令你喺唔同圈子都好易融入，關鍵係留住自己條底線唔俾氣氛帶走。',
      outerObs: '回想最近一次新聚會，你有冇因為想維持輕鬆氣氛而無講出自己真實意見。'
    },
    qian_neutral: {
      outerLead: '',
      outerObs: ''
    }
  };

  function buildPersonalityFromLayers(p, bz, zw, thesis, loveModel, extra, H) {
    const feat = extractLayer1Features(p, bz, zw, loveModel, H);
    const M = PERS_M_OPENING[feat.axisM] || PERS_M_OPENING.ming_empty_neutral;
    const QN = PERS_QIAN_OUTER[feat.axisQian] || PERS_QIAN_OUTER.qian_neutral;
    const F = PERS_F_STRESS[feat.axisF] || PERS_F_STRESS.fu_empty_neutral;
    const B = PERS_B_ACTION[feat.axisB] || PERS_B_ACTION.bz_bal_steady;

    const lead = QN.outerLead ? `${M.lead}${QN.outerLead}` : M.lead;
    const observables = Array.from(new Set([M.obs, QN.outerObs, F.obs, B.obs].filter(Boolean))).slice(0, 3);
    const branchId = `PER_${feat.axisM.toUpperCase()}_${feat.axisQian.toUpperCase()}_${feat.axisF.toUpperCase()}_${feat.axisB.toUpperCase()}`;

    const basis = {
      natal: [
        `八字日主【${feat.dayStemLabel}】・${feat.monthMeta.label}・強弱【${feat.strength}（生扶黨約 ${Number(feat.selfPct || 0).toFixed(1)}%）】`,
        feat.ming.desc,
        feat.qian.desc,
        feat.fu.desc
      ],
      tradition: [
        `傳統紫微以遷移宮看外在呈現、命宮看處事本色、福德宮看壓力與內在消耗；配合八字強弱與格局結構作性格張力對照（非心理或醫療診斷）。`
      ],
      selfReport: ['性格卷嚴格依據本命結構生成，不會隨指定流年或感情現況任意變動。'],
      practical: ['請以自己日常真實體感為準；如長期持續失眠、情緒困擾或身心透支，請向專業人士尋求協助。']
    };

    const plan = {
      version: VERSION,
      scrollKey: 'personality',
      axes: { M: feat.axisM, Qian: feat.axisQian, F: feat.axisF, B: feat.axisB },
      sourceKeys: ['mingPalace', 'qianPalace', 'fuPalace', 'monthStructure', 'baziStrength'],
      evidenceTrace: {
        ming: feat.ming.stars, mingStructure: feat.ming.structure,
        qian: feat.qian.stars, qianStructure: feat.qian.structure,
        fu: feat.fu.stars, fuSha: feat.fu.sha, fuBirthJi: feat.fu.hasBirthJi,
        monthStemSS: feat.monthMeta.monthStemSS, monthMainSS: feat.monthMeta.monthMainSS,
        pattern: feat.monthMeta.pattern, strength: feat.strength
      }
    };

    return {
      key: 'personality',
      id: branchId,
      branchId,
      sourceKeys: plan.sourceKeys,
      kickerTag: `性格 · ${M.tag}`,
      questionTitle: M.q,
      lead,
      leadHighlight: M.hl,
      nextCue: M.cue,
      scene1Title: F.title,
      scene1Body: F.body,
      scene1Counter: B.counter,
      scene1Punch: F.punch,
      observables,
      landmine: F.landmine,
      scene2Kicker: B.kicker,
      scene2Title: B.title,
      scene2Quote: B.quote,
      scene2Body: B.body,
      scene: F.body,
      actionLine: B.quote,
      bookmarkLines: M.bm,
      windowNote: '當覺察上述壓力慣性出現時，先用第二景嗰句具體說法設好界線或對齊節奏，比默默硬撐更有效。',
      timingCard: {
        title: '日常調頻提示',
        scopeLabel: '覺察慣性即用',
        items: [{
          tone: 'steady',
          badge: '先核對',
          dateRange: '壓力慣性浮現嗰一刻',
          solarTerm: '',
          tip: B.title
        }],
        footnote: ''
      },
      basis,
      basisFlat: [...basis.natal, ...basis.tradition],
      plan
    };
  }

  // ============================================================================
  // CAREER SCROLL — 5-LAYER COMPOSITIONAL ENGINE (qRole × Guan × Jiao/Fu × B)
  // Fixed role (including home/start/biz/free/worker/pro/'') still personalises deeply!
  // ============================================================================
  function pickCareerAxisG(guan, ming, monthMeta) {
    if (guan.structure === 'empty') return 'car_empty';
    if (guan.hasBirthJi) return 'car_ji_authority';
    if (guan.structure === 'borrowed') return 'car_borrowed_bridge';
    if (hasAnySha(guan, ['地空', '地劫'])) return 'car_kongjie_ideation';
    if (hasAnySha(guan, ['陀羅', '鈴星'])) return 'car_tuoling_grind';
    if (hasAnySha(guan, ['擎羊', '火星'])) return 'car_yanghuo_push';
    if (hasAnyStar(guan, ['七殺', '破軍'])) return 'car_shapo_break';
    if (hasAnyStar(guan, ['巨門', '廉貞']) || monthMeta.monthMainSS === '傷官') return 'car_voice_sharp';
    if (hasAnyStar(guan, ['紫微', '武曲', '天府'])) return 'car_standard_helm';
    if (hasAnyStar(guan, ['天機', '貪狼'])) return 'car_multi_angle';
    if (hasAnyStar(guan, ['太陽', '天梁'])) return 'car_mentor_carry';
    return 'car_steady_craft';
  }

  const CAREER_G_OPEN = {
    car_empty: {
      tag: '實境定位', q: '點樣搵到最順手又累積到籌碼嘅發力位？',
      lead: '唔同階段適合唔同舞台，與其靠空想猜邊行最好，不如對照過去半年邊件事令你做得順手又有人肯為成果買單。',
      hl: '揀一個 90 日內睇得見實質成果嘅方向先深耕。',
      cue: '睇吓目前最值得放大嘅實戰優勢', bm: ['雲梯初啟莫多猜，', '一案落地路自開。']
    },
    car_ji_authority: {
      tag: '權責清晰', q: '肯孭起成件事，點解最怕有責無權改方向？',
      lead: '你本身唔怕辛苦，最消磨幹勁嘅係人人可以口頭加要求、改方向，到最後要交代結果卻得你一個硬食。',
      hl: '接手前講清「邊個拍板、邊樣順延」，先唔會白捱。',
      cue: '睇吓接手前點樣守住交付界線', bm: ['高處須明誰執舵，', '先定行期再舉步。']
    },
    car_borrowed_bridge: {
      tag: '跨界定位', q: '樣樣上手都快，點解反而覺得未有鮮明招牌？',
      lead: '你跨範疇對接能力強、學嘢又快，好容易被當成萬能補位手；長遠要防變成樣樣識少少，卻冇一樣寫得出名號。',
      hl: '將跨界連結做成主定位，同時鎖定一條拿得出手嘅專長軸。',
      cue: '睇吓通才點樣練出無可替代嘅標籤', bm: ['善渡雙岸方為橋，', '立定中流自生標。']
    },
    car_kongjie_ideation: {
      tag: '創意落地', q: '新念頭成日好有眼光，點解行到一半嫌悶？',
      lead: '你睇趨勢、想新橋比一般人快半拍，最考驗你嘅唔係破題，而係中間重複打磨收尾嗰段長路。',
      hl: '將靈感切細成兩星期一個可交付成品，先真正見價值。',
      cue: '睇吓點樣保住熱情又交到完整功課', bm: ['雲間奇想須落墨，', '一案功成萬象開。']
    },
    car_tuoling_grind: {
      tag: '暗壓拆局', q: '明明默默頂住好多難題，點解越做越覺困身？',
      lead: '你耐力強、唔輕易放棄，但一旦陷入流程拖拉或者長期冇回饋嘅位置，好容易越做越收埋，覺得靠自己熬多陣就會轉好。',
      hl: '為忍耐設一個清晰覆核期，唔好將寶貴幾年耗喺無前景嘅泥潭。',
      cue: '睇吓耐性同盲目硬熬嘅分別', bm: ['久耕須問土肥瘠，', '莫把長才耗舊泥。']
    },
    car_yanghuo_push: {
      tag: '節奏控速', q: '一卡住就想即刻轉身走，點分唔啱定太急？',
      lead: '你行動力快、對拖拉同官僚耐受度極低；一撞正進展受阻或者被無理壓住，好容易喺火氣最旺嗰日想推倒重來。',
      hl: '轉跑道唔怕果斷，最忌未留籌碼同後路就喺受氣當日離場。',
      cue: '睇吓變動前要過邊兩道現實關', bm: ['銳氣宜留破局處，', '先探前路再揚鞭。']
    },
    car_shapo_break: {
      tag: '實戰突破', q: '你啱打硬仗睇結果，點樣唔被困死喺雜務？',
      lead: '俾你有清晰指標同發揮權限你會衝得極快；相反一被鎖喺日日填表開無謂會嘅位置，實力根本無從發揮。',
      hl: '主動認領看得見前後數字對比嘅核心難題，用戰績換空間。',
      cue: '睇吓實戰派點樣撬動更大主導權', bm: ['良駿何堪困淺槽，', '擇高一躍見天寬。']
    },
    car_voice_sharp: {
      tag: '立場與人緣', q: '一眼睇穿問題喺邊，點解講真話反而易得罪人？',
      lead: '你專業眼光利、唔鍾意兜圈敷衍，好快睇穿方案漏洞；唯獨喺大庭廣眾直接拆台，對方收唔到語氣反而針對你。',
      hl: '先肯定對方大方向，再將風險包裝成補底備案，說服力即刻翻倍。',
      cue: '睇吓點樣留住鋒芒又贏得配合', bm: ['良言似玉莫成刃，', '退半步時眾更從。']
    },
    car_standard_helm: {
      tag: '授權升級', q: '總覺得「教人仲慢過自己做」，點樣唔做到爆煲？',
      lead: '你交付標準高、單打獨鬥表現出眾，但去到要協作、帶人或者做大業務規模時，最大樽頸往往係好難真正放手。',
      hl: '講清三個底線標準就交俾對方做，容許八十分先收貨。',
      cue: '睇吓由實幹高手升級掌舵嘅關鍵', bm: ['良將不親執末役，', '明規授印萬軍從。']
    },
    car_multi_angle: {
      tag: '聚焦複利', q: '點子同出路都多，點解反而覺得未夠集中突破？',
      lead: '你反應活絡、見識面闊，同時見到兩三條可行路；但戰線一分散，每一邊都只做到六七成，反而輸俾只專攻一條路嘅人。',
      hl: '揀一條複利最厚嘅主線深耕半年，其餘當輔助工具就好。',
      cue: '睇吓點樣收束戰線放大回報', bm: ['千峰不必一時盡，', '專登主嶺見天闊。']
    },
    car_mentor_carry: {
      tag: '放大能見度', q: '做得又穩又肯幫手，點解機會落喺大聲嗰個度？',
      lead: '你慣咗實幹交貨、唔鍾意邀功吹噓，長期落嚟大家當你可靠係理所當然；去到傾資源同升級嗰刻，上面反而唔知你扛咗幾多。',
      hl: '定期用三行重點交代成果與避過嘅風險，讓實力被看見。',
      cue: '睇吓點樣唔擦鞋自然提升話語權', bm: ['深林莫惜傳清響，', '功成一筆自生光。']
    },
    car_steady_craft: {
      tag: '專業突圍', q: '日常已經駕輕就熟，點樣先突破下一個台階？',
      lead: '基本功你已經企得好穩，但越做越似重複舊經驗；真正拉開身價差距嘅唔係加長工時，而係將手頭功夫整理成別人替代唔到嘅長板。',
      hl: '挑一項最難取代嘅專長打磨成可見案例，自然吸引更高一層舞台。',
      cue: '睇吓穩健型點樣穩步跨階', bm: ['細磨一器終成寶，', '靜水深流自致遠。']
    }
  };

  function buildCareerRoleFraming(role) {
    if (role === 'home') return {
      label: '照顧家庭／斜槓過渡',
      scenePrefix: '目前重心兼顧屋企同個人過渡，時間容易被家事切碎。',
      actionPrefix: '唔需要等「完全得閒」先開始重塑方向：每週鎖定 3–4 小時專屬個人進修或小作品輸出時段，並提前同家人講好分工。',
      quoteSuffix: '先用 4 星期守住呢段個人時段交出一件實質小作品，自信同選擇權即刻返嚟。'
    };
    if (role === 'start') return {
      label: '求學進修／剛起步',
      scenePrefix: '剛起步最易犯嘅錯係未落手試就想一次揀定終身跑道。',
      actionPrefix: '與其只喺網上比較邊行好景，不如揀一個 60 日內做出具體作品或實習經驗嘅小題目落手試，實戰回饋比空想準十倍。',
      quoteSuffix: '約一位入行三至五年嘅前輩請教 20 分鐘，即刻鎖定最核心一項技能練熟。'
    };
    if (role === 'biz') return {
      label: '創業／合夥經營',
      scenePrefix: '自己經營或合夥最容易令你耗神嘅，係權責、帳目同拍板權未白紙黑字講實。',
      actionPrefix: '任何涉及超額開支審批、合夥分工同退出結算嘅規則，趁仲好傾嗰陣用一頁紙寫清；獨資則將重複雜務標準化，專攻最賺錢兩成核心業務。',
      quoteSuffix: '先確保制度清晰同回款穩陣，先再加碼投入時間同本金。'
    };
    if (role === 'free') return {
      label: '自由職業／接案投資',
      scenePrefix: '自由接案最易蝕底嘅係唔好意思喺開工前定死交付範圍同修改上限。',
      actionPrefix: '每張報價清楚列明交付項目、最多兩輪修改及額外改動收費方式，早一日篩走唔講規矩嘅客，反而騰出時間接高質素回頭客。',
      quoteSuffix: '用標準流程保護時薪，自由業先做得長久又從容。'
    };
    if (role === 'pro') return {
      label: '專業／管理崗位',
      scenePrefix: '去到專業或管理位，純靠個人加班硬頂已經到頂，真正分勝負係標準定立、跨組對齊同帶人放手。',
      actionPrefix: '將關鍵交付標準寫清楚，把日常執行交俾團隊承擔，自己留返精力處理高難度決策同向上對齊資源。',
      quoteSuffix: '建立離得開你都照樣達標嘅流程，你嘅管理身價自然再升一階。'
    };
    if (role === 'worker') return {
      label: '一般受薪／前線',
      scenePrefix: '受薪崗位最怕默默接晒臨時雜務，到檢討表現嗰陣卻講唔出自己最核心嘅貢獻。',
      actionPrefix: '將過去半年幫團隊省時間、避風險或救過場嘅事例記成三行具體成果，並喺接新任務前主動同直屬主管對齊優先次序。',
      quoteSuffix: '令關鍵人睇清你嘅價值同交付邊界，無論留低談加薪定轉工都更有底氣。'
    };
    return {
      label: '',
      scenePrefix: '無論你目前係受薪、專業管理、獨立發展定過渡探索，職場真正消耗心力嘅往往係模糊邊界與無效重複。',
      actionPrefix: '將手頭最重要嗰個方向定清目標、交付邊界同覆核時間，集中資源做出看得見前後分別嘅代表成果。',
      quoteSuffix: '有清晰定位同實績留底，先有真正嘅主動選擇權。'
    };
  }

  // ============================================================================
  // CAREER-NATIVE AXIS F (14) & AXIS B (19) — Role-safe (ZERO 上司/老細/出糧/面試/加班/同事)
  // Pure focus on execution rhythm, task boundaries, skill compounding & output quality.
  // ============================================================================
  const CAREER_F_STRESS = {
    fu_empty_neutral: {
      title: '事務一疊埋，專注力同判斷力通常早過體力見底。',
      body: '當幾項任務同臨時要求同時殺到，最易陷入「邊樣急就先做邊樣」嘅被動救火模式，忙足成日卻講唔出核心推進咗啲乜。先睇清自己邊一刻開始失焦，就係重排優先次序嘅起點。',
      punch: '每日先推進最關鍵嗰兩小時核心產出，先唔會俾零碎雜務吞晒成日。',
      obs: '回顧今個星期最忙嗰兩日，有幾成時間真正花喺能累積長遠價值嘅核心事務。',
      landmine: '唔分輕重地不斷接新雜務，做到精疲力竭卻無一項代表成果留底。'
    },
    fu_birth_ji_knot: {
      title: '越想把件事做好，遇上溝通落差就越易收埋唔講、自己硬扛。',
      body: '當協力進度唔如預期或者標準講唔清，你唔會即場發火，反而傾向靜靜收埋不滿、索性自己暗中執手尾。耐咗對方完全唔知卡位喺邊，直到你覺得心灰意冷想抽身先嚇大家一跳。',
      punch: '進度或標準出現落差嗰刻早半步講清，好過一路自己啃到心淡先棄局。',
      obs: '過去一個月有冇一項合作係你覺得唔對路、但懶得解釋而自己硬頂收尾。',
      landmine: '長期默不作聲幫人補位兜底，令自己心力耗盡又冇人睇清真正功勞。'
    },
    fu_kongjie_fu: {
      title: '你唔怕辛苦，最消磨推進力嘅係「重複做睇唔見長進嘅雜務」。',
      body: '只要目標有挑戰性或者符合你嘅專業興趣，你可以全情投入做到極致；但一旦長期困喺機械式重複程序、無效來回修改或毫無累積感嘅鎖碎事，你嘅執行電力會急跌，突然想成盤放低。',
      punch: '為每週保留一塊真正鍛鍊長板嘅主攻任務，日常雜務先唔會磨乾你嘅銳氣。',
      obs: '回想上一次做完反而覺得充滿成就感嘅任務係乜，隔咗幾耐未再主動爭取同類機會。',
      landmine: '因為受唔住眼前沉悶期而衝動放棄原有積累，未鋪好下一塊跳板先折損底盤。'
    },
    fu_tuoling_rumination: {
      title: '臨場睇落撐得極冷靜，收工後個腦反而一路重播未解決嘅難題。',
      body: '面對進度卡關或難纏細節，你嘅反應唔係急躁發脾氣，而係越諗越深——收起手頭功夫之後依然喺腦入面反覆推演方案漏洞同剛才對話。呢種無形內耗比實際動手更易令你失去後勁。',
      punch: '收手前用三分鐘寫低聽日第一步點做同核對位，好過成晚喺腦內空轉。',
      obs: '檢查最近幾晚臨瞓前個腦轉緊嗰個難題，係咪其實聽朝問清一個關鍵事實就拆到。',
      landmine: '長時間陷喺細節打轉同反覆修改，拖慢交付節奏之餘令自己長期無電。'
    },
    fu_yanghuo_spike: {
      title: '平日執行耐性唔錯，唯獨撞正拖延反口嗰一刻最易急火上頭。',
      body: '你最頂唔順低效率、反覆改口或者推卸責任。當節點本身已經趕緊，再遇上配合方臨尾轉方向或拖拉唔覆，嗰股急氣好易令你即場講出過硬嘅話，或者衝動想即時結束合作。',
      punch: '急氣上頭嗰刻先將重要回覆同去留決定押後一晚，留住主動權亦留住口碑。',
      obs: '回想最近兩次對進度語氣變硬，係咪都撞正連續趕工、睡眠唔夠嗰幾日。',
      landmine: '喺最急躁當晚發長文硬碰或者一拍兩散，斷咗原本仲有空間轉圜嘅路。'
    },
    fu_borrowed_ambient: {
      title: '身邊圈子嘅焦慮同跟風節奏，好易無聲無息打亂你原本部署。',
      body: '你對外界風向好敏感——聽見行家轉賽道、身邊人成日講危機或者個個話要追新技能，就算自己原本條路行得幾穩，都會突然覺得心慌，忍唔住亂改計劃去追別人嘅時間表。',
      punch: '覺得心慌想轉向嗰刻先問一句：「呢個目標係我真正想練，定啱啱俾外界焦慮嚇親？」',
      obs: '留意每次睇完邊類資訊或同邊兩位朋友傾完，你會無端端想推翻自己原本計劃。',
      landmine: '成日跟住市場噪音頻密換方向，結果樣樣淺嘗卻無一樣累積出護城河。'
    },
    fu_borrowed_soft: {
      title: '太顧及周邊人情同他人急切要求，容易把原本清晰嘅工作重心切碎。',
      body: '你對合作氣氛敏銳、唔鍾意掃興，一旦身邊有人開口求幫手或者臨時改動安排，你往往先順手迎合，結果真正屬於自己嘅長線進度被一步步擠到最後。',
      punch: '先完成自己每日兩小時核心產出，先再睇有幾多餘裕支援其他人嘅請求。',
      obs: '數一數今個星期幫人救火或配合修改嘅時間，有冇多過推進自己主力目標。',
      landmine: '為免顯得唔夠配合而亂接支線任務，結果最關鍵嘅代表成果一直拖延。'
    },
    fu_borrowed_think: {
      title: '行業風聲一有變化，個腦就會同時拉開幾套備案反而分薄咗眼下執行力。',
      body: '你對趨勢轉折敏感、好快睇見幾個新機會與風險位，未等到現有任務收尾就已經急住研究下一條出路。想法越多元，越要靠收斂主線先唔會樣樣停喺起步階段。',
      punch: '所有新風向先記喺觀察表，完成手頭季度節點再決定抽唔抽時間試水。',
      obs: '回想近兩個月你查資料研究得最耐嘅新方向，有冇拖慢咗眼前核心交付。',
      landmine: '因為不停掃描新風險同新風口，把專注力拆到太散而未能深耕核心專長。'
    },
    fu_kongjie_ming: {
      title: '腦入面裝住好大嘅長遠藍圖，同時要處理眼前瑣碎交付，拉扯特別大。',
      body: '你眼光闊、唔甘心只停喺現有層次，總睇見更長遠嘅可能性；但日常依然要處理各種現實雜務與基本盤。一忙起嚟最易卡喺「理想未落地、眼前又提唔起勁」之間，結果兩頭唔到岸。',
      punch: '用七成時間穩交眼前基本盤，固定留三成時段將一個長遠念頭做成可見小成品。',
      obs: '檢視過去一個月有冇為自己真正嚮往嘅長線方向交出實質一步，而唔只停喺構思。',
      landmine: '因為嫌眼前任務未夠理想而敷衍應付，反而失去升級去更大舞台嘅入場券。'
    },
    fu_shapo_restless: {
      title: '最令你覺得坐立不安嘅唔係難題，而係做完一輪睇唔見明顯突破。',
      body: '你對實質進展同成果回饋好有渴求。當發展進入平穩打底期、連續幾個月重複相似節奏又未見新突破，就算時間唔緊你都會覺得渾身唔對勁，甚至主動搵高難度變動去打破悶局。',
      punch: '平穩累積期正係打磨硬本事嘅黃金空檔，唔好未收成舊果就急住拆台重開。',
      obs: '最近覺得悶想求變嗰陣，係現有跑道真係到頂，定太耐冇為自己定一個清晰新里程碑。',
      landmine: '因為忍唔住平穩累積期，喺快將收成前夕貿然轉場重頭來過。'
    },
    fu_qisha_tension: {
      title: '越遇到棘手硬仗越習慣自己一手頂起，唔輕易放手俾人分擔。',
      body: '面對高難度交付或緊迫節點，你嘅直覺係收緊標準、親身上陣把關，覺得教人或等配合仲慢過自己做。短期確能救急，長遠卻會令你困喺執行層面而騰唔出手升級格局。',
      punch: '把可重複執行嘅七成環節寫成清單交出去，你嘅精力應該留俾最關鍵三成拍板位。',
      obs: '今個星期親手處理嘅事務裡，有邊兩件其實交俾其他人按清單做已經夠用。',
      landmine: '事事獨力硬扛唔肯借力，做到透支之餘反而限制咗整體產出上限。'
    },
    fu_pojun_rebuild: {
      title: '覺得現有流程老化行唔通嗰陣，最易按捺唔住想一次過推翻重起。',
      body: '你對舊套路效率低極敏感，一旦覺得原有做法拖慢進展，就好想由零設計一套全新打法；但大改之前若未先留住原本跑得順嘅核心資產，往往要額外花雙倍時間磨合。',
      punch: '每次改良只先動最卡住嗰一個環節，保留已驗證有效嘅基礎先再擴展。',
      obs: '回想最近想徹底重整嘅計劃，入面其實有邊兩塊現有底子值得保留沿用。',
      landmine: '未做好過渡安排就全盤推倒重來，白白消耗自己原本累積落嘅信用同時間。'
    },
    fu_tanlian_intensity: {
      title: '遇上啱心水嘅項目可以全力衝刺，一旦回饋變慢就容易一下子泄氣。',
      body: '你做起有興趣、有發揮空間嘅事效率驚人，靈感同感染力都極強；但只要連續幾星期見唔到正面回饋，或者進入枯燥嘅收尾核對階段，熱情就會明顯滑坡，開始想開新題目避開舊尾。',
      punch: '將大計劃拆成每兩星期一個可見小成果，用穩定正回饋撐過悶場收尾。',
      obs: '檢查手上最接近完成卻擺咗喺度唔想郁嗰件事，其實只差邊兩步就可以正式收工。',
      landmine: '開頭極有氣勢、尾段因為新鮮感退潮而草草收科，白白浪費前期投入。'
    },
    fu_ziwufu_standard: {
      title: '外人覺得做到八十分已經好企理，你仲盯住未夠完美嗰二十分死執。',
      body: '你對自己交出嚟嘅成果要求高過標準一大截。好處係作品同口碑一向夠硬淨；代價係連次要細節都花雙倍時間反覆打磨，結果交付速度被拖慢，自己亦長期處於繃緊狀態。',
      punch: '鎖定最關鍵嗰兩成核心位守滿分，其餘八成做到八十分準時出手就已經贏晒。',
      obs: '今個星期有邊一項任務你花咗雙倍時間執邊角細節，其實外人根本分唔出分別。',
      landmine: '用審重大里程碑嘅嚴格標準去執日常每一件小事，拖慢節奏兼透支專注力。'
    },
    fu_jiju_overthink: {
      title: '未落手起步，腦入面已經將十種可能出錯嘅情況預演晒一次。',
      body: '你危機意識強、邏輯細密，任何決定都習慣先計清最壞後果。如果資訊未齊或者路向未明，好容易因為驚行錯第一步而一路觀望研究，結果諗得最透徹，落手卻慢過比你準備得少嘅人。',
      punch: '搵一個細成本可逆嘅第一步即刻試水，真實回饋永遠準過喺腦內空想十日。',
      obs: '最近令你猶豫最耐嗰個行動，如果先做一個兩日內完成嘅最小試版，實際風險其實有幾大。',
      landmine: '等到百分百確定無風險先肯郁手，結果最好嘅實戰窗口靜靜流走。'
    },
    fu_yangliang_duty: {
      title: '最容易拖慢你主線進展嘅，往往係你忍唔住幫身邊人接手兜底。',
      body: '你有擔當、見別人卡關就自然想出手補位救場。久而久之，大家都慣咗將棘手雜務推俾你處理；結果你幫大家撐住大局，自己最重要嗰條進階主線卻一推再推。',
      punch: '守住自己主線進度唔係自私，你站穩更高位置先真正幫得到重要嘅人。',
      obs: '數一數今個星期用咗你最多精力嘅三件事，有幾件其實屬於別人原本要負責嘅範圍。',
      landmine: '長期做大家嘅無償救火隊，做到透支卻忘記交出屬於自己嘅代表成果。'
    },
    fu_taiyin_absorb: {
      title: '一句平淡回覆或者少少挑剔，好易令你反覆懷疑自己能力夠唔夠。',
      body: '你對外界評價同細微反應特別敏感——交完功課或提出意見後，對方只要語氣淡少少或者覆得慢少少，你第一時間就會檢討係咪自己做得唔好，結果越做越縮手縮腳，唔敢主動爭取更大發揮空間。',
      punch: '將「對方案嘅修改意見」同「對你個人嘅評價」分開睇，問清具體要求就夠。',
      obs: '過去兩星期有冇因為怕表現未夠完美，主動縮手冇報名或冇爭取一次新機會。',
      landmine: '因為過度在意旁人一時語氣而低估自己實力，白白放過升階舞台。'
    },
    fu_tongxiang_mask: {
      title: '次次順住大家要求講「我配合」，做到後面先發覺完全冇咗自己節奏。',
      body: '你為人好合作、唔鍾意為分工同時間表搞僵氣氛，往往先答應人哋嘅要求再諗自己點擠時間。表面大家覺得你好好相處，實情係你嘅核心時間被切到零碎，最想練嘅真功夫一直推唔郁。',
      punch: '開工前溫和講實自己嘅時間上限同分工範圍，先保得住合作口碑又守到主線。',
      obs: '今個月有幾多次明明時間表已經爆滿，但唔好意思推而順口應承落嚟。',
      landmine: '次次用「冇問題我幫手」包攬零碎要求，最後累死自己又見唔到個人突破。'
    }
  };

  const CAREER_B_ACTION = {
    bz_strong_pianyin: {
      counter: '相反地，深耕專業與獨立思考本來就係你拉開競爭力嘅王牌，只需要定期交出清晰階段進度，大家就會極放心俾你自主發揮。',
      title: '為獨立攻堅任務設一個固定進度對齊點。',
      quote: '「呢個核心部分我先集中兩日整理出完整框架，星期四下晝交初版俾大家核對方向，中間有急事隨時留言。」',
      obs: '今個星期試一次喺埋頭深耕前先講清交付日期，睇下外界催促係咪少咗一半。'
    },
    bz_strong_zhengyin: {
      counter: '重信用、肯守底線係你建立長遠口碑最大嘅本錢——只需要幫手前講實邊界，就唔會幫人背埋原本唔屬於你嘅鍋。',
      title: '出手支援前先講清責任範圍與完成點。',
      quote: '「呢塊大方向我可以幫你把一次關，不過具體落實同後續跟進要交返俾你主力負責，咁分工會清晰好多。」',
      obs: '留意今個月講清界線、冇全盤兜底嗰一次，對方係咪反而更認真處理件事。'
    },
    bz_strong_output: {
      counter: '敢講真話、有獨到見解本來就係破局型人才最值錢嘅賣點——揀對順序表達，你嘅銳利洞察即刻變成人人搶住問嘅智囊意見。',
      title: '先肯定目標，再提出可落地嘅改進方案。',
      quote: '「大方向我好認同，如果我想幫件事再順兩成，呢個環節我有個具體補底建議，方唔方便而家分享？」',
      obs: '下次提出尖銳改進意見前先加呢句鋪墊，觀察對方採納率嘅分別。'
    },
    bz_strong_officer: {
      counter: '高執行標準同推動力正正係帶大項目必備質素——只要將緊迫感變成清晰節點與驗收標準，合作方會越跟越有方向。',
      title: '講清最終交付標準與時間點，留返執行方法俾對方。',
      quote: '「今次最核心係星期四前交齊呢三項重點同核準數據，中間點安排步驟由你話事，遇到卡位即刻出聲。」',
      obs: '過去一星期交俾別人處理嘅任務，有冇忍住唔中途插手改晒人哋嘅步驟。'
    },
    bz_strong_wealth: {
      counter: '講求實效與資源回報令你極少浪費時間做無用功——只需要同時為長線技能投資預留固定份額，後勁會更厚。',
      title: '每項投入開工前先核對時間上限與預期成果。',
      quote: '「我想把精力放喺最見效嗰兩步，不如先定清今次目標成果同各自時間預算，再睇邊部分值得加碼。」',
      obs: '檢視今個星期花咗最多時間但產出最低嗰件事，下週點樣簡化一半流程。'
    },
    bz_strong_lu: {
      counter: '獨立自立、單人都能打通一條路令你遇上變局完全唔慌——去到放大規模嗰一階，懂得借力同交棒先係更高級嘅掌控。',
      title: '揀一塊清楚範圍交俾可靠拍檔全權跟進。',
      quote: '「呢部分你比我熟手，今次全權交俾你主導，我專心推進自己嗰塊，星期五再一齊核對成果。」',
      obs: '今個星期搵一件原本想自己獨力啃晒嘅事務，刻意交出一半俾可信拍檔處理。'
    },
    bz_strong_ren: {
      counter: '肯喺關鍵時刻搶先頂上、魄力十足係你最大嘅領軍氣場——只要出手前先定實權責同回報，就唔會出力最多卻最蝕底。',
      title: '接手硬仗前先講實交付範圍與配合條件。',
      quote: '「呢個難關我肯頂住推進，不過我需要呢兩項配合同清晰時間上限，講實條件我即刻全力落手。」',
      obs: '留意今個月有冇一時義氣攬咗超出負荷嘅事務，結果搞到自己疲於奔命。'
    },
    bz_weak_sha: {
      counter: '對風險源頭敏銳令你比旁人更早察覺危機——關鍵係用排序同界線消化壓力，而唔係照單全收硬食。',
      title: '面對臨時加碼時，先排優先次序再接手。',
      quote: '「呢項新事務我收到，不過手頭兩件核心任務正趕緊期；如果呢件要優先處理，原本嗰件我可以延去下週嗎？」',
      obs: '今個月遇上臨時加壓時，試一次反問優先次序，睇下對方其實有幾多彈性空間。'
    },
    bz_weak_guan: {
      counter: '守規矩、有交代係極高公信力嘅底氣——記得先用七十五分初版核對方向，效率高一倍之餘壓力少一半。',
      title: '完成七成先對一次大方向，避開通宵白做返工。',
      quote: '「我先整理咗第一版大綱同核心重點俾你核對方向，確定無偏差我再補齊細節，咁會準同快好多。」',
      obs: '今個星期試一次喺做到七成時提早核對方向，睇下係咪慳返大量返工時間。'
    },
    bz_weak_piancai: {
      counter: '思維靈活、對市場機會反應快原本係拓路優勢——同一時間只養一條主線，你嘅點子先會真正變成實績。',
      title: '所有新邀約與新方向一律隔一晚覆實。',
      quote: '「呢個方向聽落幾有潛力，不過我想核對一次自己今個月嘅核心時間表，聽日下晝再實覆你點配合。」',
      obs: '數一數今個月有幾多個新點子係未評估時間上限就即場應承，事後令自己分身乏術。'
    },
    bz_weak_zhengcai: {
      counter: '踏實穩重、一步一腳印令你嘅累積極紮實——定期做減法砍走低價值雜務，耐力先唔會被瑣事磨碎。',
      title: '每週先刪走一件「唔做都唔影響大局」嘅低回報雜務。',
      quote: '「今個星期我需要先集中收好最關鍵嗰兩件核心交付，其餘唔急嘅行政瑣事會順延去下週清。」',
      obs: '檢查你今日清單入面邊兩項其實可以簡化或押後一星期而完全無損核心成果。'
    },
    bz_weak_shishen: {
      counter: '親和力好、識得體諒合作者令你極易建立長久信任——只要預留好自己嘅充電與專注空檔，表現會更穩。',
      title: '坦白講清時間與體力上限，留住高質素輸出狀態。',
      quote: '「呢件事我都想幫手做到最好，不過呢幾日安排已經排滿，我星期四有完整時段先接手會做得更細緻。」',
      obs: '今個星期試一次唔勉強擠時間，直接提出一個你自己做得舒服嘅交付日期。'
    },
    bz_weak_shangguan: {
      counter: '觀察細膩、創意表達突出令你一出手就好有辨識度——將精力留喺最核心一兩件作品，威力比處處操心強一倍。',
      title: '留力攻克核心亮點，刻意放過無關痛癢嘅小瑕疵。',
      quote: '「呢處細節我有個更順眼嘅微調想法，不過我先鎖定核心內容過關，有餘裕再一齊美化細節。」',
      obs: '今個星期刻意放過兩件無關大局嘅細微瑕疵，感受推進速度係咪快咗一截。'
    },
    bz_weak_seal: {
      counter: '慢熱但底蘊紮實，幫你避開好多浮躁陷阱——只要事前備好重點清單，進入節奏後你嘅後勁比急衝型強得多。',
      title: '重要溝通前先寫低三個核心問題與目標結果。',
      quote: '「我想先聽清今次最關鍵嗰一兩個衡量標準，整理好方案後再俾一份完整清晰嘅回覆。」',
      obs: '留意喺邊種準備節奏下你發揮最穩，將嗰套準備清單固定成為開工前標準步驟。'
    },
    bz_weak_peer: {
      counter: '肯並肩作戰、唔擺架子令你好易搵到好拍檔——前提係開頭就白紙黑字分清各人負責邊塊，成果先歸得清。',
      title: '合作起步前先寫清各自負責範圍與核對日。',
      quote: '「我哋先寫清邊塊由你推進、邊塊由我收尾，星期三各自對一次進度，咁大家都唔會重覆做或者漏甩。」',
      obs: '檢視最近一次合作，分工同成果歸屬係咪一開始已經講得清清楚楚。'
    },
    bz_bal_officer: {
      counter: '善於權衡各方考量令你天生有統籌大局嘅條件——關鍵係喺眾說紛紜時主動拍出一個清晰方案，而唔只做中間傳話。',
      title: '彙整意見後主動講出你嘅首選方案與理由。',
      quote: '「我整理晒兩邊考量，綜合時間同執行風險，建議先試方案一跑兩星期睇數據再微調。」',
      obs: '今個月遇上意見分歧時，試一次先提出你綜合後嘅主方案再請大家補充。'
    },
    bz_bal_wealth: {
      counter: '務實講步調令你發展極少大起大跌——如果近期覺得進入平原期，設一個低風險 30 日新試點正好幫自己再上一階。',
      title: '用「30 日細規模試水」驗證新方向值唔值得長做。',
      quote: '「我先用 30 日固定投入小規模試做呢個新方向，月底睇真實回饋決定加碼定收手。」',
      obs: '揀一個你諗咗好耐但一路未動手嘅增值方向，今個星期定一個細規模試跑日期。'
    },
    bz_bal_output: {
      counter: '靈活識變通加上表達流暢令你適應力極強——只要守住「做完一件先開下一件」嘅收尾紀律，成績會比以前明顯跳升。',
      title: '先推完手頭最接近完成嗰一件，再啟動新版本。',
      quote: '「我有個新點子可以再升級效果，不過我先完成眼前呢個版本交卷，下星期再啟動改良版。」',
      obs: '盤點手頭最接近收尾嗰項任務，今個星期優先將佢推過終點線留底。'
    },
    bz_bal_steady: {
      counter: '步伐穩健、抗壓均勻令你長跑極有優勢——唯一要提防係太過順手而留喺舒適區太耐，定期主動拉高一級剛剛好。',
      title: '每季主動認領一項稍高於現有熟練度嘅新挑戰。',
      quote: '「呢塊新領域我之前未主導過，但我有信心按步摸清做好，今次由我帶頭試跑一次？」',
      obs: '回想過去一季有冇主動為自己揀過一件稍有挑戰、能幫履歷同實力升階嘅任務。'
    }
  };

  function buildCareerFromLayers(p, bz, zw, thesis, loveModel, extra, H) {
    const feat = extractLayer1Features(p, bz, zw, loveModel, H);
    const carKey = pickCareerAxisG(feat.guan, feat.ming, feat.monthMeta);
    const G = CAREER_G_OPEN[carKey] || CAREER_G_OPEN.car_empty;
    const F = CAREER_F_STRESS[feat.axisF] || CAREER_F_STRESS.fu_empty_neutral;
    const B = CAREER_B_ACTION[feat.axisB] || CAREER_B_ACTION.bz_bal_steady;
    const rf = buildCareerRoleFraming(feat.role);

    const fy = p.flowYear;
    const top3M = extra?.top3M || [];
    const low3M = extra?.low3M || [];
    const fyMonths = loveModel?.timelines?.flowYearMonths || [];

    // Role-safe quote: NEVER mention 上司/老細/出糧/面試 for home or start!
    let scene2Quote = B.quote;
    if (feat.role === 'home') {
      scene2Quote = `「我想每星期留返兩個固定時段專心進修同推進自己嘅小計劃，呢段時間家務交俾你幫手睇住好唔好？」（配合你自己節奏：${B.title}）`;
    } else if (feat.role === 'start') {
      scene2Quote = `「我好欣賞你做緊嘅方向，目前起步緊準備作品集，方唔方便請教你當年最值得先練熟邊樣實戰技能？」（配合做法：${B.title}）`;
    } else if (feat.role === 'biz') {
      scene2Quote = `「為咗日後唔傷和氣，不如用一頁紙寫清超額開支審批、大家負責交付同退出結算方式？」（同時做到：${B.title}）`;
    } else if (feat.role === 'free') {
      scene2Quote = `「今次報價包含兩輪集中修改，中途如要大改方向我會先報清追加時間與費用再動手，好唔好？」（配合紀律：${B.title}）`;
    }

    const scene1Body = `${rf.scenePrefix}${F.body}`;
    const scene2Body = `${rf.actionPrefix}${rf.quoteSuffix}`;
    const observables = [
      feat.role === 'home'
        ? '過去一個月，有冇一段完全唔使分心處理家事、專心累積個人技能嘅固定時間。'
        : feat.role === 'start'
          ? '最近三個月學嘅嘢入面，有冇一樣已經變成可以俾人睇見嘅具體作品。'
          : '過去三個月你處理過最棘手嘅兩件事，有冇整理成睇得出前後對比嘅實質成果。',
      F.obs,
      feat.jiao.sha.length
        ? '協作或對接時特別留神口頭承諾，重要時間點同分工務必發一句簡短文字確認留底。'
        : B.obs
    ];

    const windowNote = top3M.length
      ? `總體流年節奏參考（非事業專項或升職保證）：${fy}年整體狀態較順暢嘅節氣月在 ${formatGeneralMonthWindow(top3M[0], fy, fyMonths)}；壓力偏重、宜耐性打底嘅時段在 ${formatGeneralMonthWindow(low3M[0], fy, fyMonths)}。`
      : '職場調整優先睇真實機會、團隊文化同手頭籌碼，不依賴單一月份決定去留。';

    const branchId = `CAR_${(feat.role || 'GEN').toUpperCase()}_${carKey.toUpperCase()}_${feat.axisF.toUpperCase()}_${feat.axisB.toUpperCase()}`;
    const basis = {
      natal: [
        `八字日主【${feat.dayStemLabel}】・${feat.monthMeta.label}`,
        feat.guan.desc,
        feat.jiao.desc,
        feat.fu.desc
      ],
      tradition: [
        '傳統解讀以官祿宮看工作發揮模式、交友宮看協作摩擦、福德宮看壓力消耗，配合八字格局與強弱作職場策略參考。'
      ],
      selfReport: rf.label
        ? [`你目前填選嘅角色：${rf.label}（只調整現實情境，不改命盤原算）`]
        : ['未指定具體工作角色，保持通用職場與專業發展情境說明（不代為假設受薪或創業）。'],
      practical: ['事業建議聚焦於權責對齊、作品累積與可核實對話，不替代個人對合約與行業行情嘅獨立判斷。']
    };

    return {
      key: 'career',
      id: branchId,
      branchId,
      sourceKeys: ['qRole', 'guanPalace', 'jiaoPalace', 'fuPalace', 'monthStructure'],
      kickerTag: `事業 · ${rf.label ? rf.label.split('／')[0] + '·' : ''}${G.tag}`,
      questionTitle: G.q,
      lead: G.lead,
      leadHighlight: G.hl,
      nextCue: G.cue,
      scene1Title: F.title,
      scene1Body,
      scene1Counter: B.counter,
      scene1Punch: F.punch,
      observables,
      landmine: F.landmine,
      scene2Kicker: '貳　·　下次可以咁對齊或起步',
      scene2Title: B.title,
      scene2Quote,
      scene2Body,
      scene: scene1Body,
      actionLine: scene2Quote,
      windowNote,
      timingCard: buildGeneralTimingCard(fy, top3M, low3M, fyMonths, 'career'),
      bookmarkLines: G.bm,
      basis,
      basisFlat: [...basis.natal, ...basis.tradition, ...basis.selfReport],
      plan: { version: VERSION, scrollKey: 'career', axes: { role: feat.role, G: carKey, F: feat.axisF, B: feat.axisB } }
    };
  }

  // ============================================================================
  // WEALTH SCROLL — 5-LAYER COMPOSITIONAL ENGINE (qRole × 16-bucket W × Fu × B)
  // P1-05: Deterministic natal-evidence dominance scorer across 15+ distinct cash-flow
  // openings (>=12 distinct, topShare <=20% on 360 charts), ZERO role/salary assumptions!
  // ============================================================================
  function pickWealthAxisW(feat) {
    const { cai, fu, tian, jiao, ming, peerPct, monthMeta, selfPct, hSS } = feat;
    if (cai.structure === 'empty') return 'wl_empty';

    const scores = {
      wl_kongjie_flow: 0,
      wl_social_favor: 0,
      wl_anxiety_leak: 0,
      wl_fast_overreach: 0,
      wl_lifestyle_creep: 0,
      wl_fixed_drain: 0,
      wl_over_cautious: 0,
      wl_steady_compound: 0,
      wl_borrowed_mirror: 0,
      wl_convenience_tax: 0,
      wl_detail_delay: 0,
      wl_perfection_cost: 0,
      wl_family_mix: 0,
      wl_novelty_gear: 0,
      wl_underprice_time: 0
    };

    const ms = monthMeta.monthMainSS || '';
    if (hasAnySha(cai, ['地空', '地劫'])) scores.wl_kongjie_flow += 36;
    if (hasAnySha(fu, ['地空', '地劫'])) scores.wl_kongjie_flow += 24;

    if (peerPct >= 34) scores.wl_social_favor += 36;
    else if (peerPct >= 26 && jiao.sha.length > 0) scores.wl_social_favor += 32;
    if (['劫財', '比肩'].includes(ms)) scores.wl_social_favor += 18;

    if (cai.hasBirthJi) scores.wl_anxiety_leak += 38;
    if (hasAnySha(cai, ['陀羅', '鈴星'])) scores.wl_anxiety_leak += 30;
    if (fu.hasBirthJi) scores.wl_anxiety_leak += 18;

    if (hasAnySha(cai, ['擎羊', '火星'])) scores.wl_fast_overreach += 36;
    if (hasAnyStar(cai, ['破軍', '七殺'])) scores.wl_fast_overreach += 28;
    if (cai.hasBirthQuan) scores.wl_fast_overreach += 16;

    if (hasAnyStar(cai, ['太陽', '貪狼'])) scores.wl_lifestyle_creep += 36;
    if (cai.hasBirthLu) scores.wl_lifestyle_creep += 22;
    if (['偏財'].includes(ms)) scores.wl_lifestyle_creep += 16;

    if (hasAnySha(tian, ['擎羊', '火星', '陀羅', '鈴星'])) scores.wl_fixed_drain += 32;
    if (['傷官', '食神'].includes(ms)) scores.wl_fixed_drain += 22;
    if (hasAnyStar(tian, ['天機', '巨門'])) scores.wl_fixed_drain += 16;

    if (hasAnyStar(cai, ['太陰', '天梁'])) scores.wl_over_cautious += 38;
    if (selfPct <= 42 && ['正印', '正官'].includes(ms)) scores.wl_over_cautious += 22;

    if (hasAnyStar(cai, ['天府', '天相'])) scores.wl_steady_compound += 36;
    if (['正財', '正官'].includes(ms)) scores.wl_steady_compound += 20;

    if (cai.structure === 'borrowed') scores.wl_borrowed_mirror += 30;
    if (cai.structure === 'borrowed' && jiao.sha.length >= 1) scores.wl_borrowed_mirror += 16;

    if (hasAnyStar(cai, ['天機']) || hasAnyStar(ming, ['天機', '七殺'])) scores.wl_convenience_tax += 28;
    if (['七殺', '傷官'].includes(hSS)) scores.wl_convenience_tax += 24;
    if (hasAnySha(fu, ['擎羊', '火星'])) scores.wl_convenience_tax += 18;

    if (hasAnyStar(cai, ['巨門', '天同'])) scores.wl_detail_delay += 34;
    if (hasAnySha(fu, ['陀羅', '鈴星'])) scores.wl_detail_delay += 22;
    if (['偏印'].includes(ms)) scores.wl_detail_delay += 18;

    if (hasAnyStar(cai, ['紫微', '武曲'])) scores.wl_perfection_cost += 38;
    if (hasAnyStar(tian, ['紫微', '武曲'])) scores.wl_perfection_cost += 18;

    if (tian.hasBirthJi || hasAnySha(tian, ['地空', '地劫'])) scores.wl_family_mix += 38;
    if (hasAnyStar(tian, ['太陰', '天同', '天梁'])) scores.wl_family_mix += 22;
    if (['正印', '正財'].includes(hSS)) scores.wl_family_mix += 14;

    if (hasAnyStar(cai, ['廉貞']) || hasAnyStar(fu, ['貪狼', '廉貞'])) scores.wl_novelty_gear += 36;
    if (['偏財', '食神'].includes(hSS)) scores.wl_novelty_gear += 22;

    if (hasAnyStar(ming, ['太陽', '天梁', '天相'])) scores.wl_underprice_time += 28;
    if (['正印', '比肩', '食神'].includes(hSS)) scores.wl_underprice_time += 22;
    if (selfPct >= 52 && hasAnyStar(cai, ['太陽', '天同'])) scores.wl_underprice_time += 16;

    const order = [
      'wl_perfection_cost', 'wl_family_mix', 'wl_novelty_gear', 'wl_detail_delay',
      'wl_convenience_tax', 'wl_underprice_time', 'wl_over_cautious', 'wl_steady_compound',
      'wl_lifestyle_creep', 'wl_fixed_drain', 'wl_social_favor', 'wl_borrowed_mirror',
      'wl_fast_overreach', 'wl_anxiety_leak', 'wl_kongjie_flow'
    ];
    let best = 'wl_steady_compound';
    let bestScore = -1;
    for (const k of order) {
      if (scores[k] > bestScore) {
        bestScore = scores[k];
        best = k;
      }
    }
    return best;
  }

  const WEALTH_W_OPEN = {
    wl_empty: {
      tag: '現金流秩序', q: '點樣建立最唔費神、月底又睇清結餘嘅管錢法？',
      lead: '唔少漏財並非嚟自一次大洗，而係日常雜費、訂閱同儲蓄全部混喺同一個戶口，月底睇唔出錢去咗邊。',
      hl: '先將「日常開支」同「緊急儲備」拆成兩個獨立戶口。',
      cue: '睇吓點樣輕鬆堵住無聲漏財', bm: ['細流分渠方成庫，', '心中有數自安瀾。']
    },
    wl_kongjie_flow: {
      tag: '波動守庫', q: '有進帳能力，點解留喺手嘅錢總好似流得特別快？',
      lead: '你唔係無承接現金流嘅能力，反而往往喺手頭鬆動嗰陣放寬咗手腳，跟住一個靈感消費、墊支或者高波動決定就將積蓄吐返出嚟。',
      hl: '每次大筆入帳當日先抽起固定比例鎖入防守戶，先真正留得住。',
      cue: '睇吓現金流起伏期最要守住邊條線', bm: ['順風展帆莫忘纜，', '潮落尚有壓艙金。']
    },
    wl_social_favor: {
      tag: '人情墊支', q: '次次飯聚你先碌卡，月底有幾多筆仲未收返？',
      lead: '你講義氣、唔鍾意同熟人計較，最容易漏走嘅往往唔係自己奢侈，而係幫人墊支、請客、夾份或者唔好意思追數。',
      hl: '大方要有實額上限，飯局即場分清反而最唔傷感情。',
      cue: '睇吓邊幾種人情錢最易變無底洞', bm: ['交情莫向銀錢試，', '明分毫釐友更長。']
    },
    wl_anxiety_leak: {
      tag: '情緒漏財', q: '唔算貪奢華，點解一到最攰最煩就洗得特別快？',
      lead: '你平時其實幾有分寸，最易破功係受壓爆煲當晚嘅補償式消費——買嗰五分鐘好似拎返掌控感，過三日卻幾乎唔用。',
      hl: '設一個無愧疚小額獎賞戶，同時幫大額購物加上 48 小時冷靜期。',
      cue: '睇吓點樣減壓又唔掏空儲蓄', bm: ['莫借千金消一倦，', '靜茶半盞勝繁華。']
    },
    wl_fast_overreach: {
      tag: '進取控注', q: '一睇中機會就想加注，點樣防一次重手打回原形？',
      lead: '你膽色夠、睇準機會出手爽快，唔似一般人得個睇字；最易踩中係順手過兩轉之後不自覺放大注碼，遇一次逆風就蝕返大截。',
      hl: '劃死絕對唔郁嘅生活防守本金，其餘先拎去靈活調配。',
      cue: '睇吓進取型最關鍵嘅止蝕防線', bm: ['進取須留退步地，', '控注方能保長贏。']
    },
    wl_lifestyle_creep: {
      tag: '體面升級', q: '手頭鬆咗少少，點解剩低嘅儲蓄無跟住厚一截？',
      lead: '你識得欣賞好嘢、亦唔鍾意顯得寒酸；只要生活鬆動少少，食住行同禮物檔次就自然同步升級，結果一直處於高入高出狀態。',
      hl: '額外進帳先鎖一半入長線儲備，剩低嗰半先用嚟升級生活質感。',
      cue: '睇吓點樣兼顧生活質感又厚實底盤', bm: ['錦衣不必處處奢，', '厚庫方成真從容。']
    },
    wl_fixed_drain: {
      tag: '固定扣數', q: '明明無買名牌，點解每月乜都未做就去咗大半？',
      lead: '最隱蔽嘅漏財係疊埋一齊嘅月費訂閱、高固定生活成本同慣性小額外賣搭車，單睇幾百蚊唔起眼，一年落嚟就係幾萬差距。',
      hl: '今個週末做一次 20 分鐘月結單大掃除，立即可釋放現金流。',
      cue: '睇吓邊類自動扣數最值得先清', bm: ['細檢涓埃無虛耗，', '靜水常深庫自盈。']
    },
    wl_over_cautious: {
      tag: '過度防守', q: '已經好識慳，點解洗喺自己身上仲係覺得肉赤？',
      lead: '你對現金流極有安全感意識、好少亂洗錢；唯獨有時防禦過頭，連幫自己省時間、養健康或升本事嘅實用投入都猶豫好耐。',
      hl: '守好防守盤之外，每年專款撥出一筆「省力同進修額度」放心用。',
      cue: '睇吓邊種使費越早投入越幫你省力', bm: ['守庫非同閉戶寒，', '善施良器路更寬。']
    },
    wl_steady_compound: {
      tag: '穩健複利', q: '底子本身穩陣，最需要防邊種「睇落好抵」誘惑？',
      lead: '你本身唔係衝動洗錢嘅人，儲蓄底盤紮實；真正要提防係平時好慳，但聽見身邊人講「錯過就冇」就押落自己唔熟嘅事度。',
      hl: '講唔出風險喺邊嘅項目一律唔碰，守住熟悉領域複利最穩陣。',
      cue: '睇吓穩健型點樣防範一次性大踩坑', bm: ['不羨他人潮頭浪，', '細水長存自滿倉。']
    },
    wl_borrowed_mirror: {
      tag: '跟風消費', q: '身邊人買乜都似好抵，點守住自己嘅消費尺？',
      lead: '你對圈子潮流同朋友推薦極敏銳，見到身邊人換裝備、團購或升級生活好易心動跟隊；無獨立預算線嗰陣，好多使費其實係跟住人哋節奏洗出嚟。',
      hl: '落單前先問一句：「無其他人推介，我今個星期仲需唔需要佢？」',
      cue: '睇吓點樣分清真需要同跟風消費', bm: ['莫逐鄰家燈火色，', '自持清尺庫常安。']
    },
    wl_convenience_tax: {
      tag: '忙中買方便', q: '一忙起嚟就狂叫外賣搭車，點樣唔為趕時間買貴單？',
      lead: '你唔係鍾意亂買奢侈品，最大筆無聲開支往往係忙到無暇籌備下嘅「即時方便稅」——臨時改行程、即叫外送同加急消費，累積落嚟驚人。',
      hl: '每週預先定好基本餐飲與交通備案，省返嘅方便費直接轉入儲備戶。',
      cue: '睇吓高節奏日常點樣悄悄抽走結餘', bm: ['急行最易增虛費，', '早置常備省千金。']
    },
    wl_detail_delay: {
      tag: '拖延清帳', q: '幾張卡同電子錢包混埋用，係咪好耐無計過總結餘？',
      lead: '你對繁瑣對帳容易提唔起勁，開支分散喺幾張卡、分期同電子錢包入面，結果唔知自己今個月究竟實洗咗幾多，亦錯過取消沉睡收費嘅時機。',
      hl: '將日常消費收斂到一至兩張主力工具，每星期五花五分鐘望一眼總數。',
      cue: '睇吓點用最簡法一眼睇清真實結餘', bm: ['帳簡方知出入數，', '一周一檢自無憂。']
    },
    wl_perfection_cost: {
      tag: '頂配情結', q: '買乜都想一次過買到最好，點樣唔令基本開支過重？',
      lead: '你重視質感同耐用度，覺得買平嘢好易後悔，於是連日常過渡用品、食宿或工具都習慣直上頂配，無形中令每個月基本生活門檻越抬越高。',
      hl: '只對日日會用嘅兩成核心物品揀高質素，其餘八成揀實用穩陣就夠。',
      cue: '睇吓高審美要求點樣影響現金流鬆位', bm: ['擇良不必件件頂，', '留餘三分氣更舒。']
    },
    wl_family_mix: {
      tag: '家私混帳', q: '屋企雜費同自己儲備混埋一齊，點樣清楚又唔傷感情？',
      lead: '你對頭家同住所上心，採買、維修、代付同自己個人開支好易全部喺同一個戶口出數；表面省事，實際卻令你完全計唔清個人真實儲蓄進度。',
      hl: '設立獨立家用／共用戶口同個人防守戶，公私數目分開反而最輕鬆。',
      cue: '睇吓點樣分清家庭開支同個人儲備', bm: ['家常私庫分明處，', '照應長久兩相安。']
    },
    wl_novelty_gear: {
      tag: '裝備熱度', q: '一時興起報課買齊裝備，過兩個月有幾多樣仲用緊？',
      lead: '你好奇心強、一遇感興趣嘅新領域就想馬上買齊靚工具、課程或體驗去投入，但新鮮感一過就擺埋一邊，變成衣櫃同帳單裡嘅沉默成本。',
      hl: '新興趣一律先用低成本入門試足 30 日，確定堅持到先升級裝備。',
      cue: '睇吓興趣熱情點樣化成有紀律嘅投入', bm: ['初興莫急置全器，', '久試知心再添金。']
    },
    wl_underprice_time: {
      tag: '心力低估', q: '成日免費幫人出力貼時間，有冇計過自己嘅隱形損耗？',
      lead: '你重情義又唔好意思講價或收返成本，經常花大量時間同心力幫熟人兜底、代購或處理雜務，自己既無實質回報仲要額外買嘢補償疲倦。',
      hl: '幫人出力同出錢都要清楚標明界線，尊重自己時間先真正聚到財氣。',
      cue: '睇吓點樣守住時間與金錢嘅雙重邊界', bm: ['惜時猶比惜金重，', '明立邊界福自長。']
    }
  };

  function buildWealthRoleNote(role) {
    if (role === 'home') return {
      tag: '家用分流',
      prefix: '統籌家庭日常開支時，最易將家用必需雜費、代買墊支同自己緊急儲備混喺同一張卡。',
      action: '將「家庭必需日常戶」同「個人獨立儲備戶」徹底分開，每星期望一次結餘就已經夠清。'
    };
    if (role === 'start') return {
      tag: '起步底盤',
      prefix: '剛起步收入仲未算厚，最易因為「儲極有限」而邊搵邊花，或者用免息分期預支未來幾個月。',
      action: '無論數目幾細，每次入帳先自動撥一至兩成入唔綁支付工具嘅戶口儲做安全墊，避開先買後付陷阱。'
    };
    if (role === 'biz') return {
      tag: '公私分帳',
      prefix: '做生意或合夥最忌將公司帳面流水當成個人淨利潤，或者不斷用私人儲蓄幫營運週轉兜底。',
      action: '公司營運戶同私人防守戶徹底隔離，定實收訂金先開工同每月按固定額度出糧俾自己。'
    };
    if (role === 'free') return {
      tag: '淡旺調撥',
      prefix: '自由接案收入有淡旺季，最忌用最旺嗰個月嘅進帳水平拉高平日固定開支。',
      action: '旺月大筆入帳當日即刻抽走三成入淡季備用金，日常固定開支嚴格鎖死喺淡季都應付到嘅水平。'
    };
    if (role === 'pro') return {
      tag: '結構升級',
      prefix: '專業或管理收入相對穩定，最易出現「工時長靠買方便同體面消費補償」而令淨儲蓄率停滯。',
      action: '先將固定儲蓄自動轉走，再喺剩餘額度內精選真正幫你省時間同養健康嘅高質素開支。'
    };
    if (role === 'worker') return {
      tag: '定額鎖庫',
      prefix: '固定月薪最需要防嘅係固定訂閱、人情飯聚同加班後網購悄悄食走每個月結餘。',
      action: '出糧當日先設自動轉帳鎖起固定儲蓄比例，剩餘先擺入日常消費戶口按週控制。'
    };
    return {
      tag: '',
      prefix: '唔論收入來源係固定定浮動，睇清錢真正流向邊三個位置，先係守財第一步。',
      action: '將「日常開支」、「緊急防守備用」同「彈性消費」分成清晰界線，大額承諾前一律隔三日冷靜核對。'
    };
  }

  // ============================================================================
  // WEALTH-NATIVE AXIS F (14) & AXIS B (19) — 100% personal cash-flow & spending
  // psychology. ZERO investment product advice, ZERO workplace/romance leakage!
  // ============================================================================
  const WEALTH_F_STRESS = {
    fu_empty_neutral: {
      title: '忙到唔得閒望帳單嗰陣，細額雜費往往走得最快。',
      body: '當生活同時幾邊忙，好易因為求方便而順手叫外賣、搭的士或者一鍵續訂服務。單睇每一筆都覺得唔算貴，但月底對結餘先發覺儲蓄被一格格細水長流抽走。',
      punch: '每星期固定花五分鐘望一眼主要支出流向，比事後後悔有效十倍。',
      obs: '翻查過去七日支出紀錄，數一數有幾多筆純粹係「當刻太攰買個方便」嘅花費。',
      landmine: '幾個月唔核對帳單同自動扣數，到需要動用現金先發覺結餘薄過預期。'
    },
    fu_birth_ji_knot: {
      title: '錢銀上越怕傷和氣，墊支同心裡筆暗帳就越易越積越多。',
      body: '你唔係唔介意蝕底，而係遇上夾份帳目唔清、幫人墊支或者唔合理分擔時，第一反應往往係「算啦唔好為少少錢搞僵」——表面爽快埋單，心底其實默默記住咗一筆，耐咗反而對段關係同自己個荷包都產生抗拒。',
      punch: '銀碼小嗰陣即場清數，先係對荷包同交情最體面嘅保護。',
      obs: '檢視過去三個月有冇幾筆幫人代付、夾份或墊支，因為唔好意思開口而一路無收返。',
      landmine: '長期唔好意思講清金錢分擔，默默墊支到心裡有刺先一次過覺得蝕底。'
    },
    fu_kongjie_fu: {
      title: '平日唔算亂洗錢，最易破功係覺得生活沉悶嗰一刻嘅「靈感消費」。',
      body: '一旦連續幾星期覺得日子千篇一律，或者做完一輪沉悶雜務想即刻搵返新鮮感，你好容易為咗「令生活有返意思」而即興報讀新課程、買齊裝備或大換風格，熱潮過後卻擺埋一邊積塵。',
      punch: '所有為新鮮感而起心動念嘅非必需大額消費，一律先擺入願望清單等 72 小時。',
      obs: '望一眼屋企近半年買落嘅興趣裝備、課程或擺設，有邊兩件買返嚟其實用唔夠三次。',
      landmine: '喺覺得沉悶缺新鮮感嗰晚即興落單，用大額消費去填補日常無聊。'
    },
    fu_tuoling_rumination: {
      title: '一擔心未來變數，反而容易喺唔夠透明嘅財務決定度反覆猶豫。',
      body: '對金錢安全感重視係好事，但當幾項大開支或長期供款仲未計清總數時，個腦好容易夜晚不斷計完又計，越計越緊張——有時因為想慳少少眼前面價，反而忽略咗長遠維修、時間或續約成本。',
      punch: '將每月固定開支同緊急儲備寫成一頁清晰數表，睇得見數字就唔使靠估驚自己。',
      obs: '核對一下目前所有固定月費同分期供款加埋佔每月現金流幾成，係咪真係計過準數。',
      landmine: '因為唔敢面對成張總帳單而一路拖延整理，越唔睇心裡越無底。'
    },
    fu_yanghuo_spike: {
      title: '平時買嘢算係精明，唯獨趕時間同心煩急躁嗰一刻最易衝動碌卡拍板。',
      body: '一旦碰上限時優惠倒數、心急想即刻解決眼前麻煩，或者當日受氣覺得「唔想再慳住自己」，你好容易喺未格價、未睇清條款細節之下即刻碌卡落單，事後冷靜返先發覺買貴咗或根本唔啱用。',
      punch: '越係標榜「最後兩小時」或者心情最煩躁嗰刻，越要鎖死銀包隔晚先決定。',
      obs: '回想最近兩筆買完有少少後悔嘅消費，係咪都撞正心急、趕時間或者當日心情好差。',
      landmine: '喺受氣、疲倦或被催促下即場簽長約、碌大額卡或承諾大筆墊支。'
    },
    fu_borrowed_ambient: {
      title: '身邊圈子嘅消費級數同炫耀風氣，好易悄悄拉高你嘅日常開支標準。',
      body: '你對環境氛圍好敏感——當身邊人個個升級生活配備、密密去高消費飯局，或者群組不停分享「抵買好物」同限時團購，原本根本無打算買嘅嘢都會突然變得好似必須擁有。',
      punch: '每次心動想跟買前先問一句：「如果無其他人睇見，我仲會唔會用真金白銀買佢？」',
      obs: '翻睇今個月最貴嗰三筆非必需支出，有邊一筆其實係受朋友、群組或社交貼文影響先落單。',
      landmine: '為咗跟住圈子步伐同體面，默默將固定開支推高到令儲蓄無晒鬆位。'
    },
    fu_borrowed_soft: {
      title: '人情場面同熟人推介特別難開口推卻，細筆開支悄悄疊成壓力。',
      body: '你重視和氣同交情，無論係朋友團購、聚餐攤分定順手買份手信，往往怕掃興而先行埋單。單次幾百蚊好似好小事，但月尾加起嚟先發覺食走咗原定儲蓄額。',
      punch: '為每個月嘅社交與人情消費設死專屬上限，用完就大方講明下個月再聚。',
      obs: '數一下上個月因為「唔好意思推」而跟隊買單或夾份嘅總銀碼。',
      landmine: '用現金流去換表面好相處，令個人儲備一直留唔厚。'
    },
    fu_borrowed_think: {
      title: '聽得多身邊人講危機或新機會，最易一時心急亂改原本穩陣嘅儲蓄安排。',
      body: '你對外界財經雜音同朋友動向好警覺——一聽到有人話乜嘢就快漲價、或者某個限時優惠好難得，個腦即刻急住計數，結果為咗「怕執輸」而提早囤貨或匆忙調動備用金。',
      punch: '凡係因為怕錯過而起心動念嘅支出，一律先放 72 小時睇清真係用唔用得著。',
      obs: '檢查近三個月有冇因為「擔心之後貴咗」而提前買落但仲未拆封嘅開支。',
      landmine: '受外界風聲牽動而頻繁改動預算或提早透支未來消費額度。'
    },
    fu_kongjie_ming: {
      title: '腦入面想過高質素理想生活，現實帳單又迫喺眼前，拉扯令預算好易失衡。',
      body: '你對生活品味同長遠格局有追求，唔想一世只係斤斤計較過日子；但當理想生活成本高過眼前現金流，一唔留神就會透支未來額度去提前滿足審美，結果月底反而更加綁手綁腳。',
      punch: '先確保防守儲蓄達標，再用專款「質感生活額度」去享受，品味同安全感先可以並存。',
      obs: '檢查最近有冇因為追求「一步到位嘅理想款」而超支，令後面兩個月現金流變緊。',
      landmine: '用分期付款或動用應急儲備去填補非必需嘅生活升級開支。'
    },
    fu_shapo_restless: {
      title: '儲錢儲得太慢嗰陣最易心急，忍唔住想走捷徑一把拉開差距。',
      body: '你鍾意睇見顯著進展，見到戶口每月慢慢累積總覺得唔夠快；一旦遇上看似高回報、快見效或者大轉變嘅機會，好容易因為耐唔住平穩累積期，就想動用大筆防守本金去博一次。',
      punch: '守住「絕唔郁用嘅生活防守底盤」，係比追逐快錢更值錢嘅真正底氣。',
      obs: '最近有冇因為覺得儲蓄進度太慢，而動過念頭將緊急備用金拎去作高波動安排。',
      landmine: '因為嫌穩健累積太慢，未計清最壞承擔力就一次過押上超出負荷嘅本金。'
    },
    fu_qisha_tension: {
      title: '面對高壓日子會想即刻用錢買返掌控感，事後先發覺本金流得太快。',
      body: '當生活同時幾邊趕急、覺得事事要自己硬撐時，你好容易選擇最直接爽快嘅花費方式去壓低煩躁——無論係大手升級裝備定爽快請客，當刻痛快，月底對結餘先覺得防守線薄咗一截。',
      punch: '壓力最大嗰星期鎖住大額轉帳上限，先確保應急金絲毫無損。',
      obs: '回想最近一次單筆較大支出，當日係咪剛經歷完一場好耗神嘅硬仗。',
      landmine: '喺硬扛疲勞頂點用豪爽消費宣洩壓力，削弱咗真正令你安心嘅現金墊。'
    },
    fu_pojun_rebuild: {
      title: '一想換新氣象或重整生活，最易一次過大筆添置換血令開支預算超支。',
      body: '你行動力強、決定咗要改變生活習慣就想由頭到尾換一套新配置；雖然換完好有儀式感，但同時購入多件大額用品或簽下長約，好易令之後兩三個月現金流突然變緊。',
      punch: '重整生活配備嘅開支分成三個月逐件替換，守住月度預算、確定真係用得慣先買下一件。',
      obs: '盤點過去半年為「重新開始」而買入嘅物品或年卡，仲有幾成保持每週使用。',
      landmine: '因為追求一次過徹底翻新而集中大額簽帳，拉薄流動備用資金。'
    },
    fu_tanlian_intensity: {
      title: '狀態好嗰陣好捨得享受同請客，一旦心情低落又易靠買嘢搵安慰。',
      body: '你重視生活感官享受、質感同人情溫度——開心慶祝會爽快升級消費，心情唔順又容易覺得「辛苦咁耐買件靚嘢氹自己好合理」。雙向開口之下，高收入亦未必留得住厚實儲蓄。',
      punch: '每月預先劃好固定「開心消費額度」，額度內放心享受、超額一律停手。',
      obs: '對照上個月帳單，開心慶祝同受壓補償呢兩類消費加埋佔咗總支出幾多成。',
      landmine: '順風時豪爽升級、逆風時補償式掃貨，令儲蓄戶口長期上落原地踏步。'
    },
    fu_ziwufu_standard: {
      title: '買乜都想揀最耐用、最體面嗰級，唔覺意令每件小事都變成中高價支出。',
      body: '你審美同品質要求一向高，覺得買平嘢易壞唔抵，寧願每次都直上高階版本。喺長用核心物品上係精明，但如果連過渡性用品、日常餐飲同禮節全部套用頂配標準，現金流就會悄悄收緊。',
      punch: '將預算集中喺每日都會用嘅兩成核心物品，其餘八成日常消耗揀夠用穩陣就好。',
      obs: '盤點近三個月買過最高價嘅五樣物品，邊兩樣真係日日用得值回票價、邊幾樣其實買高咗一級。',
      landmine: '把對頂級品質嘅堅持套落所有日常小消費，令每月基本生活成本居高不下。'
    },
    fu_jiju_overthink: {
      title: '未發生嘅開支風險成日喺腦入面轉，反而令你對金錢長期緊繃。',
      body: '你對危機極有警覺，一諗到突發開支、通脹或者未來變數就會不安，連應該花喺健康、工具或省時間嘅合理預算都左計右計；另一方面卻可能因為拖住唔整理舊戶口與保單細節，白白繼續扣多餘手續費。',
      punch: '計實夠撐 6–12 個月基本開支嘅獨立應急金數目，達標之後就容許自己安心生活。',
      obs: '核對一下目前銀行戶口、年費信用卡同自動續期項目，有冇拖咗好耐未取消嘅無謂收費。',
      landmine: '對小額正當生活改善過度緊張，卻忽略定期清理長期暗扣嘅固定開支。'
    },
    fu_yangliang_duty: {
      title: '對自己一向好慳，最大筆無聲流走嘅錢往往都係花喺照顧身邊人身上。',
      body: '你有責任心又重情義，見家人朋友有需要、聚會未有人埋單或者有人開口求助，總係第一個出錢出力頂上。對自己買件衫諗三日，幫身邊人解圍卻好易超出自己原本預算。',
      punch: '幫人同孝敬屋企都要設清晰月度上限，先穩住自己安全墊先照應得長久。',
      obs: '計一計過去三個月幫家人、朋友墊支或額外承擔嘅銀碼，有冇悄悄侵蝕你嘅個人應急金。',
      landmine: '把所有照顧責任自動攬上自己荷包，耗薄個人儲備都唔敢講出預算限制。'
    },
    fu_taiyin_absorb: {
      title: '怕顯得計較寒酸，往往喺人情場面為咗顧全面子而默默超支。',
      body: '你心思細密、好在意別人點睇自己，買禮物、夾份聚餐或者推卻高消費活動嗰陣，最驚講句「唔好意思超出預算」會令氣氛尷尬，結果次次硬住頭皮跟住付，返到屋企望住帳單先暗暗肉赤。',
      punch: '平靜提出更合心意又合理嘅消費選擇，真正識你嘅朋友只會覺得你爽快唔造作。',
      obs: '回想今個月有冇邊一次飯局、送禮或夾份，你其實覺得偏貴但怕掃興而硬食。',
      landmine: '為免顯得小氣而長期為面子買單，令日常儲蓄悄悄流走喺無謂社交。'
    },
    fu_tongxiang_mask: {
      title: '唔想為錢同人拗撬，習慣先順住大家安排埋單，結果帳目越來越糊塗。',
      body: '你重視和氣舒服，不論係屋企雜費、朋友旅行定日常夾份，見到分帳麻煩就順手講句「唔緊要我先俾住先」。一時省卻咗計算嘅尷尬，耐咗卻令自己根本分唔清邊筆係自己支出、邊筆幫人代付。',
      punch: '事前定好簡單分帳規矩或共同預算上限，先最保得住和氣又唔會計到一頭煙。',
      obs: '檢查上個月信用卡或電子錢包紀錄，有冇超過三筆「混埋人哋條數一齊俾」至今未對清。',
      landmine: '怕麻煩唔分帳，令代付、家用同個人消費長期混成一團糊塗帳。'
    }
  };

  const WEALTH_B_ACTION = {
    bz_strong_pianyin: {
      counter: '相反地，唔隨波逐流、少參與無謂應酬本來就幫你省低大量面子消費；只要將呢份冷靜轉成固定自動儲蓄流程，底盤會越砌越厚。',
      title: '設立唔綁消費支付工具嘅獨立儲蓄防守戶',
      obs: '檢查你最大筆儲蓄係咪仲擺喺平時掃碼付款同網購都直接扣得到嘅同一個戶口。'
    },
    bz_strong_zhengyin: {
      counter: '重信用、唔鐘意欠人情令你極少陷入過度透支或高息債務——只需要守住「幫人前先睇自己儲備紅線」，財務安全感就會極穩。',
      title: '幫人墊支或額外承擔前先核對本月預算紅線',
      obs: '今個月遇到需要代付或額外資助時，有冇先望一眼自己嘅獨立應急金結餘。'
    },
    bz_strong_output: {
      counter: '靈感同審美敏銳其實幫你搵到唔少高性價比好物——只需要為大額非必需購物加一道 48 小時冷靜鎖，就唔會為一時興起買單。',
      title: '超過預算上限嘅非必需品一律隔 48 小時先決定',
      obs: '今個星期試一次將想買嘅非必需品先放喺購物車等兩日，睇下過兩日仲有幾多樣真係想買。'
    },
    bz_strong_officer: {
      counter: '重視規矩同條理令你極適合執行自動分帳制度——一旦將儲蓄、日常、彈性三個戶口定死比例，幾乎唔使費神都能穩步增厚結餘。',
      title: '將每月現金流按固定比例自動分流入三個專用戶口',
      obs: '檢視目前儲蓄係「使剩先儲」，定已經改成入帳當日即刻自動撥走固定比例。'
    },
    bz_strong_wealth: {
      counter: '對銀碼與性價比敏感係你天然優勢——唯一要留意係分清「真係用得著嘅實惠」同「因為見平而多買嘅囤貨」，慳錢先慳得精準。',
      title: '消費前先計「使用頻率」而唔只睇折扣幅數',
      obs: '望一望近一個月趁減價買入嘅物品，有邊兩件其實因為見平先買、至今未拆封。'
    },
    bz_strong_lu: {
      counter: '獨立管錢、唔依賴別人兜底係極強嘅財務底氣——記得為自己留足流動備用現金，唔好將全部手頭資金一次鎖死喺難變現嘅地方。',
      title: '守住至少 6 個月純現金流動應急墊',
      obs: '核對一下如果突然需要應急用錢，手頭唔使蝕讓或借貸就能即時動用嘅現金夠撐幾個月。'
    },
    bz_strong_ren: {
      counter: '豪爽大方原本令人緣極好——只要為社交請客與送禮設死月度專屬上限，既維持氣度又絕唔會令荷包暗中失血。',
      title: '為飯聚請客與人情開支設死每月實額上限',
      obs: '計一計上個月聚會請客、送禮同夾份總數，有冇超出你原本心目中嘅合理比例。'
    },
    bz_weak_sha: {
      counter: '危機意識強其實幫你提早避開好多高風險坑位——把焦慮化成「固定備用金＋零透支紀律」，踏實感會比反覆擔憂強得多。',
      title: '先鎖死絕不動用嘅應急備用金，拒絕任何高壓跟風承諾',
      obs: '檢查最近有冇因為擔心「執輸」或受人催促，而考慮作出超出承受力嘅財務承諾。'
    },
    bz_weak_guan: {
      counter: '守本分、講信用令你財務紀錄極乾淨——配合每月一次 15 分鐘帳單巡檢清走沉睡訂閱，現金流即刻鬆一截。',
      title: '每月底做一次 15 分鐘固定月費與自動扣數巡檢',
      obs: '打開手機訂閱清單同信用卡自動扣數，睇下今個月可以即刻取消邊兩項少用服務。'
    },
    bz_weak_piancai: {
      counter: '對新事物好奇其實視野闊——只要唔好同時為太多細額試水項目埋單，將預算集中喺一兩個最值回票價嘅地方就夠。',
      title: '限制每個月「新鮮嘗試預算」只得固定一小筆',
      obs: '數一數上個月因為「貪得意試下先」而花嘅細額帳目，加埋總數係咪比想像中大。'
    },
    bz_weak_zhengcai: {
      counter: '踏實理財、唔貪虛浮回報令你守財底子極穩——每季順手清理一次唔再用嘅雜物與隱形續費，庫存自然越積越厚。',
      title: '先儲後使，日常開支嚴格鎖死喺每週獨立生活預算',
      obs: '試吓連續兩星期只用單一日常小戶口支付飲食雜費，睇下結餘係咪清清楚楚。'
    },
    bz_weak_shishen: {
      counter: '鍾意生活過得舒心有質感其實好健康——將「日常小享受」納入固定預算而非事後透支，開心之餘零愧疚感。',
      title: '獨立撥出固定「無愧疚生活小享受額度」',
      obs: '分清邊啲日常小享受係真正令你回氣、邊啲純粹係無聊滑手機順手落單。'
    },
    bz_weak_shangguan: {
      counter: '觸覺敏銳令你一眼識揀好質感——只要守住「受壓攰爆當晚絕不打開購物頁」嘅鐵律，就已經堵住八成情緒漏財。',
      title: '夜深疲倦或受氣當晚一律停用網購與即時下單',
      obs: '翻查過去一個月夜晚十點後落嘅購物訂單，有幾成其實第二朝已經覺得唔使買。'
    },
    bz_weak_seal: {
      counter: '審慎慢熱幫你過濾掉大部分誇張話術同衝動消費——只需定期整理清楚戶口結構，唔使靠複雜操作已經好穩陣。',
      title: '精簡銀行與支付工具數量，令總結餘一眼睇清',
      obs: '計一計自己而家分散喺幾張卡同幾個電子錢包嘅餘額，有冇多到自己都記唔清總數。'
    },
    bz_weak_peer: {
      counter: '重視公平合作令你唔會刻意佔人便宜——記得「即場清數、唔混帳」先係令彼此長期舒服嘅真正秘訣。',
      title: '凡屬夾份、代買或合用開支一律當日清數分帳',
      obs: '核對今個月同家人或朋友嘅共用消費，有冇未結清嘅代墊帳目可以趁早清返乾淨。'
    },
    bz_bal_officer: {
      counter: '識得平衡收支與生活秩序，令你理財極少走極端——守住透明預算表，就唔會因為一時心軟打亂整體現金流。',
      title: '為所有大額開支訂立「事前預算＋隔日覆核」規則',
      obs: '檢視過去一季最大三筆單次支出，邊一筆係事前有預算、邊一筆係即場超支。'
    },
    bz_bal_wealth: {
      counter: '務實平穩令你守財基礎唔差——只要每月固定撥走長線儲蓄，再為真正幫自己省時間同養健康嘅開支留位，財務節奏會更從容。',
      title: '入帳優先抽起固定比例鎖入防守戶，剩餘先安排彈性花費',
      obs: '對照上個月入帳同實際淨留低嘅儲蓄比例，係咪達到你心目中嘅安心目標。'
    },
    bz_bal_output: {
      counter: '懂得靈活搵方法幫生活降本增效係你好強嘅本事——守住單次大額消費冷靜期，進帳同留存率就會同步拉高。',
      title: '先清走低價值月費與重複開支，再決定新添置項目',
      obs: '執行一次「入一件新嘢先檢視有冇舊開支可停」嘅替換法則，睇下每月省到幾多。'
    },
    bz_bal_steady: {
      counter: '花費一向有節制、唔易大起大落——定期覆盤固定開支結構同防守底盤，時間複利自然企喺你嗰邊。',
      title: '每季覆盤一次淨儲蓄率與緊急儲備覆蓋月數',
      obs: '對照三個月前同今日嘅淨儲蓄總額，睇清楚係穩步上升定俾細碎開支暗中抵銷。'
    }
  };

  function buildWealthFromLayers(p, bz, zw, thesis, loveModel, extra, H) {
    const feat = extractLayer1Features(p, bz, zw, loveModel, H);
    const wKey = pickWealthAxisW(feat);
    const W = WEALTH_W_OPEN[wKey] || WEALTH_W_OPEN.wl_empty;
    const F = WEALTH_F_STRESS[feat.axisF] || WEALTH_F_STRESS.fu_empty_neutral;
    const B = WEALTH_B_ACTION[feat.axisB] || WEALTH_B_ACTION.bz_bal_steady;
    const rn = buildWealthRoleNote(feat.role);

    const scene1Body = `${rn.prefix}${F.body}`;
    const scene2Quote = feat.role === 'home'
      ? `「今個月開始將家用必需開支同個人儲蓄徹底分開兩個戶口，大過預算嘅非必需品隔 48 小時先決定買唔買。」（同步落實：${B.title}）`
      : feat.role === 'biz'
        ? `「公司週轉數同私人防守戶分開管理，新單必收訂金，每個月準時撥固定個人儲備絕唔回流墊支。」（同步落實：${B.title}）`
        : feat.role === 'free'
          ? `「旺季每次大筆入帳當日即刻抽走三成入淡季備用金，日常固定開支嚴格鎖死喺淡季水平。」（同步落實：${B.title}）`
          : feat.role === 'start'
            ? `「起步階段無論每次入帳幾多，先自動撥一成半入唔綁支付工具嘅安全墊，堅決唔用分期預支未來。」（同步落實：${B.title}）`
            : wKey === 'wl_social_favor'
              ? `「我先碌卡儲分，陣間一齊喺枱面按返每人條數轉返俾我啦！」（遇借貸或擔保則講：「我啲錢鎖晒定期同家事預算，真係周轉唔到。」同時守住：${B.title}）`
              : `「凡超過預設上限嘅非必需消費或承諾，我先隔 48–72 小時冷靜核對最壞情況先決定，唔喺當刻拍板。」（同步落實：${B.title}）`;
    const scene2Body = `${rn.action}（本卷僅作個人消費習慣、預算秩序與風險邊界參考，絕不構成任何具體金融產品買賣指令或回報保證。）`;

    const observables = [
      B.obs,
      feat.role === 'home' || feat.role === 'start'
        ? '目前有冇留起一筆只屬於你自己、絕唔因為日常雜費動用嘅獨立應急金。'
        : '緊急生活儲備有冇獨立鎖夠 6–12 個月基本開支，同日常消費戶口物理隔離。',
      F.obs
    ];

    const branchId = `WL_${(feat.role || 'GEN').toUpperCase()}_${wKey.toUpperCase()}_${feat.axisF.toUpperCase()}_${feat.axisB.toUpperCase()}`;
    const basis = {
      natal: [
        feat.cai.desc,
        feat.fu.desc,
        feat.tian.desc,
        `八字日主同五行（含日主自身與比劫）佔原局五行總分約 ${feat.peerPct}%（統一以百分比口徑核對，非純外部比劫精算）；${feat.monthMeta.label}`
      ],
      tradition: [
        '傳統上結合財帛（現金流進路）、田宅（積蓄庫存）與福德（情緒消費開關）觀察消費慣性與風險邊界。'
      ],
      selfReport: feat.roleLabel
        ? [`你目前填選嘅生活角色：${feat.roleLabel}（避免套用唔合身嘅收入或發薪模式）`]
        : ['未填選特定職業角色，不代為假設受薪或創業收入模式，以通用現金流秩序說明。'],
      practical: ['本卷僅作個人消費習慣、預算分工與風險邊界反思參考，絕不構成任何股票、基金、加密貨幣或地產買賣建議。']
    };

    return {
      key: 'wealth',
      id: branchId,
      branchId,
      sourceKeys: ['qRole', 'caiPalace', 'tianPalace', 'fuPalace', 'peerElementPct'],
      kickerTag: `財運 · ${rn.tag ? rn.tag + '·' : ''}${W.tag}`,
      questionTitle: W.q,
      lead: W.lead,
      leadHighlight: W.hl,
      nextCue: W.cue,
      scene1Title: F.title,
      scene1Body,
      scene1Counter: B.counter,
      scene1Punch: F.punch,
      observables,
      landmine: F.landmine,
      scene2Kicker: '貳　·　今個星期可以咁守住現金流',
      scene2Title: `${rn.tag || W.tag}：${B.title}`,
      scene2Quote,
      scene2Body,
      scene: scene1Body,
      actionLine: scene2Quote,
      windowNote: '財運管理重在現金流秩序與安全墊，不依賴猜測單一月份高低點；大額承諾前一律留足冷靜核對期。',
      timingCard: {
        title: '理財節奏提示',
        scopeLabel: '日常秩序優先',
        items: [{
          tone: 'steady',
          badge: '日常節奏',
          dateRange: '不看單月高低，看每週現金流',
          solarTerm: '',
          tip: '大額決定前一律停三日冷靜核對再出手'
        }],
        footnote: ''
      },
      bookmarkLines: W.bm,
      basis,
      basisFlat: [...basis.natal, ...basis.tradition, ...basis.selfReport],
      plan: { version: VERSION, scrollKey: 'wealth', axes: { role: feat.role, W: wKey, F: feat.axisF, B: feat.axisB } }
    };
  }

  // ============================================================================
  // FAMILY SCROLL — 5-LAYER COMPOSITIONAL ENGINE (16-bucket FM × Fu × B)
  // P1-05: >=12 distinct openings (topShare <=20% on 360 charts).
  // NEVER assumes children, sick parents, marriage, or family disharmony!
  // ============================================================================
  function pickFamilyAxisFM(feat) {
    const { fuMu, tian, fu, ming, ySS, hSS, monthMeta } = feat;
    if (fuMu.structure === 'empty' && tian.structure === 'empty') return 'fam_empty';

    const scores = {
      fam_sandwich: 0,
      fam_space: 0,
      fam_distance: 0,
      fam_expectation: 0,
      fam_cleanup: 0,
      fam_sponge: 0,
      fam_care_split: 0,
      fam_steady: 0,
      fam_good_news_only: 0,
      fam_tone_clash: 0,
      fam_gathering_drain: 0,
      fam_money_line: 0,
      fam_advice_gap: 0,
      fam_mediator_role: 0,
      fam_quiet_care: 0
    };

    const ms = monthMeta.monthMainSS || '';
    if (fuMu.hasBirthJi) scores.fam_sandwich += 48;
    if (hasAnySha(fuMu, ['陀羅', '鈴星'])) scores.fam_sandwich += 28;
    if (fuMu.structure === 'borrowed') scores.fam_sandwich += 20;

    if (tian.hasBirthJi) scores.fam_space += 48;
    if (hasAnySha(tian, ['擎羊', '火星'])) scores.fam_space += 34;
    if (hasAnySha(tian, ['陀羅', '鈴星'])) scores.fam_space += 22;

    if (hasAnySha(fuMu, ['地空', '地劫'])) scores.fam_distance += 42;
    if (hasAnySha(tian, ['地空', '地劫'])) scores.fam_distance += 34;

    if (hasAnyStar(fuMu, ['紫微', '武曲'])) scores.fam_expectation += 40;
    if (fuMu.hasBirthQuan) scores.fam_expectation += 22;
    if (['正官'].includes(ySS)) scores.fam_expectation += 16;

    if (['比肩', '劫財'].includes(ySS)) scores.fam_cleanup += 38;
    if (hasAnyStar(tian, ['太陽', '天梁'])) scores.fam_cleanup += 26;
    if (['正印'].includes(ms)) scores.fam_cleanup += 14;

    if (hasAnyStar(tian, ['太陰', '天同'])) scores.fam_sponge += 34;
    if (hasAnyStar(fuMu, ['太陰'])) scores.fam_sponge += 24;
    if (hasAnyStar(fu, ['太陰'])) scores.fam_sponge += 18;

    if (hasAnyStar(tian, ['天府', '天相'])) scores.fam_care_split += 36;
    if (['正財', '食神'].includes(ySS)) scores.fam_care_split += 22;

    if (hasAnyStar(fuMu, ['天同', '天府'])) scores.fam_steady += 36;
    if (fuMu.hasBirthLu || tian.hasBirthLu) scores.fam_steady += 22;

    if (hasAnyStar(ming, ['七殺', '武曲', '天梁']) && ['偏印', '七殺'].includes(ySS)) scores.fam_good_news_only += 42;
    if (hasAnyStar(fuMu, ['七殺'])) scores.fam_good_news_only += 32;
    if (['偏印'].includes(hSS)) scores.fam_good_news_only += 16;

    if (hasAnySha(fuMu, ['擎羊', '火星'])) scores.fam_tone_clash += 44;
    if (hasAnyStar(fuMu, ['巨門', '廉貞'])) scores.fam_tone_clash += 30;
    if (['傷官'].includes(ySS)) scores.fam_tone_clash += 20;

    if (hasAnySha(fu, ['地空', '地劫'])) scores.fam_gathering_drain += 36;
    if (hasAnyStar(fuMu, ['貪狼']) || hasAnyStar(tian, ['貪狼', '廉貞'])) scores.fam_gathering_drain += 30;
    if (['偏印', '傷官'].includes(hSS)) scores.fam_gathering_drain += 16;

    if (['偏財', '正財'].includes(ms) && hasAnyStar(tian, ['武曲', '巨門', '天機'])) scores.fam_money_line += 38;
    if (['偏財', '劫財'].includes(hSS)) scores.fam_money_line += 26;
    if (hasAnyStar(tian, ['武曲', '破軍'])) scores.fam_money_line += 24;

    if (hasAnyStar(fuMu, ['天機', '破軍'])) scores.fam_advice_gap += 40;
    if (hasAnyStar(tian, ['破軍', '七殺'])) scores.fam_advice_gap += 26;
    if (['七殺', '偏財'].includes(ySS)) scores.fam_advice_gap += 18;

    if (hasAnyStar(fuMu, ['天相', '太陽'])) scores.fam_mediator_role += 38;
    if (hasAnyStar(ming, ['天相', '天同'])) scores.fam_mediator_role += 22;
    if (['正官', '正印'].includes(hSS)) scores.fam_mediator_role += 16;

    if (hasAnyStar(fuMu, ['天梁']) || hasAnyStar(tian, ['巨門', '天機'])) scores.fam_quiet_care += 32;
    if (['食神', '正印'].includes(ySS)) scores.fam_quiet_care += 24;
    if (['正財', '食神'].includes(hSS)) scores.fam_quiet_care += 14;

    const order = [
      'fam_good_news_only', 'fam_tone_clash', 'fam_gathering_drain', 'fam_money_line',
      'fam_advice_gap', 'fam_mediator_role', 'fam_quiet_care', 'fam_distance',
      'fam_expectation', 'fam_cleanup', 'fam_care_split', 'fam_sponge',
      'fam_space', 'fam_sandwich', 'fam_steady'
    ];
    let best = 'fam_steady';
    let bestScore = -1;
    for (const k of order) {
      if (scores[k] > bestScore) {
        bestScore = scores[k];
        best = k;
      }
    }
    return best;
  }

  const FAMILY_FM_OPEN = {
    fam_empty: {
      tag: '溫暖界線', q: '點樣同屋企人保持親近，又唔會互相消耗？',
      lead: '家人之間最舒服嘅距離，係有事互相照應、平日各自安好，將模糊期待講成具體小分工。',
      hl: '先由一件最常令人覺得攰嘅日常分工傾清界線。',
      cue: '睇吓點樣輕鬆表達關心又守住心力', bm: ['常報平安無遠近，', '清茶淡飯是家溫。']
    },
    fam_sandwich: {
      tag: '夾在中間', q: '夾喺長輩同自己生活中間，點樣盡孝唔委屈？',
      lead: '你唔係唔錫屋企人，只係長輩嘅擔心有時太貼身——樣樣順晒佢意你好唞唔到氣，一頂返一句個心又會內疚。',
      hl: '小事順口哄佢開心，自己人生大事溫和通知而唔邀請審批。',
      cue: '睇吓兩代溝通點樣少拗對錯', bm: ['語溫留孝心不遠，', '事定明分各自安。']
    },
    fam_space: {
      tag: '同住空間', q: '同屋企人相處，點解成日為生活瑣事擦火氣？',
      lead: '彼此明明重視呢頭家，但作息、整齊標準或用錢習慣唔同，住得貼就好易將小細節放大成情緒引信。',
      hl: '只講清一兩條共用區規矩，房門關埋各自保留自由空間。',
      cue: '睇吓邊幾件瑣事最值得提前對齊', bm: ['寸宇留寬風自靜，', '柴門少怨燈更溫。']
    },
    fam_distance: {
      tag: '相敬如賓', q: '同屋企人好少嘈交，點解有時客氣得隔咗一層？',
      lead: '大家各自獨立、習慣報喜唔報憂；表面安靜無風波，但遇上難處或心事嗰陣反而唔習慣向彼此開口。',
      hl: '唔使夾硬深情談心，由一件輕鬆生活小分享破冰就夠暖。',
      cue: '睇吓點樣自然拉近距離又唔尷尬', bm: ['不須深語表衷腸，', '一點微甜暖歲長。']
    },
    fam_expectation: {
      tag: '高標期待', q: '明明已經做得唔錯，點解喺屋企面前覺得未夠好？',
      lead: '原生環境標準偏高、講話偏直，長輩未必唔欣賞你，只係慣咗用「仲可以點更好」去表達關心。',
      hl: '分清佢哋嘅處世標準同你嘅自我價值，唔使靠屋企批改評分。',
      cue: '睇吓面對高標準家人點樣輕鬆接招', bm: ['自知花開何須評，', '笑接庭訓心自明。']
    },
    fam_cleanup: {
      tag: '默認執手尾', q: '你係咪慣咗做屋企第一個出手收拾局面嗰個？',
      lead: '屋企一有煩事、帳單或雜務，你總忍唔住第一個頂上；耐咗大家習慣咗你兜底，反而得你一個越來越攰。',
      hl: '把一部分責任交返俾其他家人，先係可持續嘅照顧。',
      cue: '睇吓點樣放手而唔覺得自己唔負責', bm: ['一人獨撐終會倦，', '眾手添柴火始長。']
    },
    fam_sponge: {
      tag: '情緒共感', q: '屋企人一煩躁嘆氣，你係咪好易背晒上身？',
      lead: '你對家裡氣氛變化極敏感，邊個語氣唔同你即刻察覺，仲忍唔住想哄返好成頭家，結果自己最先情緒耗乾。',
      hl: '陪佢聽一陣已經好夠，唔使你一個人負責變走晒所有人嘅煩惱。',
      cue: '睇吓有溫度陪伴又唔被情緒拖落水', bm: ['溫言伴雪莫代寒，', '心留清境家自安。']
    },
    fam_care_split: {
      tag: '照顧分工', q: '想照顧好屋企人，點樣分擔先唔會一人透支？',
      lead: '對屋企人上心好難得，但日常支援同事務如果冇輪班、冇講清範圍，好容易將溫柔磨成疲憊。',
      hl: '照顧頭家係長跑，預早講明輪班、時段同支援方式先走得遠。',
      cue: '睇吓點樣令分工變得具體可接力', bm: ['燈下添箸情常暖，', '輪舟共濟歲月安。']
    },
    fam_steady: {
      tag: '溫暖分寸', q: '家宅本身唔多風波，點樣保持親近又有舒服距離？',
      lead: '你同屋企嘅底盤相對平穩，最值得珍惜係既關心近況、又唔過度干預彼此選擇呢份恰到好處嘅分寸。',
      hl: '定期主動報平安食餐家常飯，平常各自安好就係最好後盾。',
      cue: '睇吓用最輕盈方式維繫親情溫度', bm: ['常報平安無遠近，', '清茶淡飯是家溫。']
    },
    fam_good_news_only: {
      tag: '報喜藏憂', q: '遇難處總習慣自己硬啃，點樣唔令屋企人覺得被隔開？',
      lead: '你唔想令屋企人為你操心，所以壓力大、轉折或者唔順心嗰陣一律自己消化完先輕描淡寫交代；雖然出發點體貼，有時卻令至親覺得你永遠唔需要佢哋。',
      hl: '搵一件低壓力生活小事同家人分享近況，既唔引發過度擔心又保留親近感。',
      cue: '睇吓點樣拿捏報平安同分享嘅分寸', bm: ['報安無須瞞百苦，', '輕言日常見真親。']
    },
    fam_tone_clash: {
      tag: '心軟口急', q: '明明最錫屋企人，點解一傾兩句就最易擦火？',
      lead: '同外人你可以客客氣氣留三分餘地，偏偏面對最親嘅家人大家講嘢都無過濾，一句重複提點或者語氣急咗兩度，好快變成大家都無心但各自受傷嘅僵局。',
      hl: '將關心由「教佢點做」換成「問佢想點安排」，火氣即刻減去七成。',
      cue: '睇吓最親之間點樣留返少少客氣分寸', bm: ['至親亦須留溫語，', '緩聲一句勝千言。']
    },
    fam_gathering_drain: {
      tag: '聚會回氣', q: '家庭聚會熱鬧完之後，點解次次返去都要靜成日？',
      lead: '你重視同家人相聚嘅心意，但連續幾個鐘嘅寒暄、追問近況同嘈雜場面好快抽乾你嘅電量；若無預先定好停留時間，返到屋企就會對下一次聚會產生無名壓力。',
      hl: '事前輕鬆講定出席時段，聚會完留返半日安靜回氣，親情先唔會變負擔。',
      cue: '睇吓點樣高質素陪伴又保住自己電量', bm: ['歡聚有時歸有度，', '留閒靜夜養親情。']
    },
    fam_money_line: {
      tag: '人情帳線', q: '屋企開支、代買同資助，點樣講清先唔傷感情？',
      lead: '家人之間最尷尬往往唔係唔肯付出，而係固定家用、臨時墊支同額外支援混成一團，出錢出力嗰個慢慢感到吃力，又唔好意思突然開口收緊。',
      hl: '將固定每月支持額度同臨時額外開支分開講清，透明反而最保和氣。',
      cue: '睇吓家庭金錢界線點樣體面講實', bm: ['情厚亦宜明數目，', '量力而行愛更長。']
    },
    fam_advice_gap: {
      tag: '代際步伐', q: '長輩求穩、你想求變，點樣溝通先唔會各說各話？',
      lead: '兩代成長背景對風險同安穩嘅尺度截然不同——長輩嘅提醒背後多數係擔心你蝕底，而你見到嘅係新時代機會；硬拗邊個眼光準只會越拗越遠。',
      hl: '先展示你嘅風險底盤同後手，長輩見到你計得清往往會放心得多。',
      cue: '睇吓兩代觀念落差點樣和平過渡', bm: ['新舟舊岸各看風，', '示以穩舵自安心。']
    },
    fam_mediator_role: {
      tag: '家中磨心', q: '屋企兩邊意見唔夾，係咪次次都輪到你喺中間打圓場？',
      lead: '你體貼又識睇氣氛，所以屋企一有小誤會就自動做傳話筒同調停人；短期係壓落咗火氣，長期卻令兩邊所有怨氣都由你一個人吸收。',
      hl: '幫手緩和氣氛之餘，把直接溝通交返當事人，唔做永久情緒轉運站。',
      cue: '睇吓點樣退出夾心位置又唔覺冷漠', bm: ['和風暫解庭前結，', '莫把千愁獨自承。']
    },
    fam_quiet_care: {
      tag: '行動代話', q: '關心屋企人多數做實事少講出口，點樣令彼此更有溫度？',
      lead: '你唔習慣把肉麻說話掛喺口邊，表達牽掛嘅方式係默默幫手辦妥實事、記得家人飲食喜好；唯獨家人有時聽唔到一句肯定，會誤以為你只係盡責任。',
      hl: '照常做你最穩陣嘅照顧，順手加多一句輕鬆關心，份溫暖即刻雙倍傳到。',
      cue: '睇吓務實型親情點樣加多一分柔和', bm: ['實事無聲情最厚，', '偶添暖語意更明。']
    }
  };

  // ============================================================================
  // FAMILY-NATIVE AXIS F (14) & AXIS B (19) — Pure home/kin dynamics.
  // ZERO workplace jargon, ZERO assumption of children, sick elders, or conflict!
  // ============================================================================
  const FAMILY_F_STRESS = {
    fu_empty_neutral: {
      title: '屋企氣氛一繃緊，往往唔係大事，而係平日講唔清嘅生活小分工。',
      body: '每個人習慣嘅作息、整潔尺度同溝通語氣都唔同。平時唔累嗰陣樣樣順眼，一撞正大家同時疲倦，一句隨口催促或者一件小家務都會突然變得刺耳。早半步講清彼此底線，最保得住家中清靜。',
      punch: '家事唔需要靠估，將一兩件最常引起磨擦嘅日常小事講明就鬆一半。',
      obs: '回想最近一次同屋企人語氣變緊，導火線係咪其實係一件好細微嘅生活習慣落差。',
      landmine: '明知某個日常分工位成日磨擦，但一路唔傾，等到大家最攰嗰晚先爆發。'
    },
    fu_birth_ji_knot: {
      title: '越重視屋企人，心裡受咗委屈反而越唔想當面講破。',
      body: '同外人可以客氣抽離，唯獨面對至親嗰陣，一句無心嘅碎念或偏心好易留喺你心底好耐。你表面照樣幫手、照樣應酬飯局，心入面其實默默退遠咗半步，直到某日連電話都唔想多講先顯出冷淡。',
      punch: '對屋企人覺得唔舒服嗰陣溫和講半句界線，好過一路收埋變成無聲疏遠。',
      obs: '過去幾個月有冇一句家人無心講過嘅說話，你當刻笑住帶過但至今諗起仍然介懷。',
      landmine: '將屋企嘅小委屈一路吞落肚默默記帳，最後連基本關心都變得有壓力。'
    },
    fu_kongjie_fu: {
      title: '你唔係唔錫屋企，只係需要足夠獨處空間先儲得返情緒電力。',
      body: '一旦連續幾日被密集嘅家庭聚會、連環訊息問候或者長輩瑣碎交代包圍，你嘅內在空間就會好快見底，開始想關埋房門靜一陣；呢份抽離感唔代表你冷漠，只係你需要安靜回氣。',
      punch: '溫和預告自己嘅獨處回氣時段，家人先唔會將你需要休息誤會成發脾氣。',
      obs: '留意每次家庭聚會超過幾多個鐘之後，你會明顯開始少講嘢、只想返自己空間。',
      landmine: '明明已經精力見底仲勉強硬撐全場，結果返到屋企對關心嘅人語氣變急。'
    },
    fu_tuoling_rumination: {
      title: '喺屋企人面前撐得越平靜，關埋門反而越易反覆重播飯枱上嘅說話。',
      body: '面對家人嘅催促、比較或者反覆叮囑，你當場通常唔會硬頂，反而靜靜聽完就算；但返到自己房或者出返門口之後，嗰幾句話會喺腦入面不斷重演，令你覺得自己點做都好似未夠令人安心。',
      punch: '分清長輩出於習慣嘅擔心同你自己嘅生活節奏，聽完唔使句句背返上心。',
      obs: '檢視最近一次同家人傾完後心裡煩咗幾晚嗰件事，對方其實係咪已經忘記咗。',
      landmine: '將家人一句隨口擔心當成長期自我審判，喺心底越轉越攰。'
    },
    fu_yanghuo_spike: {
      title: '對外人耐性好好，偏偏面對至親重複叮囑嗰刻最易語氣變急。',
      body: '正因為大家最親、唔使客氣，當你本身忙緊或者已經講過兩次嘅事，家人仲係反覆追問、催促或者用舊標準指點，嗰股煩躁好易即刻衝上口邊，頂完一句重話自己過半個鐘反而最內疚。',
      punch: '對家人語氣就快變硬嗰一秒先飲啖水講句「我知道你關心我，一陣得閒再細傾」。',
      obs: '回想最近兩次同家人講話太衝，係咪都撞正你自己趕緊事或者好攰嗰陣。',
      landmine: '用最急最直嘅語氣回應關心你嘅家人，事後大家心裡都留低疙瘩。'
    },
    fu_borrowed_ambient: {
      title: '屋企邊個人一嘆氣、一焦慮，你嘅心情就好似開關掣咁跟住收緊。',
      body: '你對家中氣氛極敏銳——只要屋企有人眉頭深鎖、語氣急躁或者為瑣事煩惱，就算件事完全唔關你事，你都會下意識覺得係咪要即刻做啲乜去令大家開心返，結果背埋全家嘅情緒包袱。',
      punch: '陪伴屋企人聽一陣就夠溫暖，唔需要你一個人代大家承擔晒全部煩憂。',
      obs: '留意每次返屋企或者聽完家人電話後心頭變重，嗰股焦慮究竟係你嘅事定佢哋嘅事。',
      landmine: '將家人一時嘅急躁同嘆氣全部吸上身，搞到自己失去原本安穩嘅日常節奏。'
    },
    fu_borrowed_soft: {
      title: '屋企人稍有唔順心，你就好容易放下自己行程去順應哄返大家。',
      body: '你重情兼對家中氣氛特別敏感，見到屋企有人皺眉或要求多一句，往往即刻改動自己安排去配合。短期大家都開心，長遠卻令你自己連喘氣嘅留白時間都所剩無幾。',
      punch: '陪伴同幫手都按自己餘力做，輕鬆出現比勉強撐場更令屋企舒心。',
      obs: '今個月有冇兩次係臨時推掉自己休息安排，去配合屋企非緊急嘅小事。',
      landmine: '習慣性隨傳隨到滿足所有人期待，唯獨忘記保留自己恢復精力嘅時間。'
    },
    fu_borrowed_think: {
      title: '家人講完一句擔心，你個腦就會即時推演晒未來兩年嘅連鎖影響。',
      body: '你心思細密又對家庭變動高度警覺——只要長輩提起某件瑣事或者家人近況有變化，你表面靜靜聽完，心裡已經急住拆解成套應對做法同最壞打算，搞到自己先緊張咗半日。',
      punch: '先確認家人純粹想有人聽佢講兩句，定真係需要你出馬解決問題。',
      obs: '最近一次幫家人操心咗幾日嘅事，對方其實係咪只係想同你呻十分鐘。',
      landmine: '把家人隨口傾訴當成緊急任務背上身，一個人提前消耗晒全副心神。'
    },
    fu_kongjie_ming: {
      title: '想過自己嚮往嘅獨立人生，又唔想令屋企人覺得你行得太遠。',
      body: '你對自己嘅生活方式同將來藍圖好有主見，但傳統家庭期待往往偏向穩陣貼身。一遇到重大選擇或者居住、作息安排，最易卡喺「做自己怕傷家人心、順從家人又覺屈就」嘅拉扯中間。',
      punch: '用穩陣嘅日常報平安換取人生大方向嘅自主空間，兩邊唔需要二選一。',
      obs: '睇清楚目前同家人之間嘅分歧，係日常小事定涉及你自己長遠生活選擇權。',
      landmine: '因為怕屋企人擔心而隱瞞所有近況，或者為咗討好而放棄自己真正想行嘅路。'
    },
    fu_shapo_restless: {
      title: '屋企一陷入原地兜圈嘅舊話題，你最易按捺唔住想一次過拆穿解決。',
      body: '你做嘢講求乾脆有進展，面對屋企一啲重複講咗好多年、大家又唔肯改嘅舊習慣或舊執著，你好容易覺得「不如攤開講白即刻改咗佢」，但家人有時需要嘅係慢少少嘅適應時間。',
      punch: '改變家庭舊習慣每次只揀一件最容易見到好處嘅小事試，慢反而行得通。',
      obs: '最近一次想幫屋企改善某個習慣時，對方係反對件事本身，定未習慣你改得太快。',
      landmine: '急於一時要全家立刻跟上你嘅新做法，反而激起長輩或家人嘅本能防備。'
    },
    fu_qisha_tension: {
      title: '屋企一有棘手事你習慣一聲唔出自己扛晒，唔想令家人見你脆弱。',
      body: '你重承擔又獨立，家中遇上繁瑣手續、支出或突發安排，第一反應係自己頂上處理妥當，覺得唔使煩大家。久而久之大家都當你永遠硬淨，少咗問候你其實撐得辛唔辛苦。',
      punch: '俾家人分擔一兩件力所能及嘅細事，其實係令大家一齊有歸屬感。',
      obs: '回想過去一個月有邊件家庭瑣事，其實開聲問一問就有其他家人願意接手。',
      landmine: '把所有難題收埋自己硬頂，令至親完全唔知你幾時需要被體諒。'
    },
    fu_pojun_rebuild: {
      title: '見屋企仲用緊過時又費神嘅舊習慣，最易忍唔住想成套大翻新。',
      body: '你睇得出邊啲舊流程最浪費時間，見家人一路照舊做就好想一口氣幫大家重整收納、日程或習慣；但太急一次過改太多，反而令重視熟悉感嘅家人一時無所適從。',
      punch: '每次只改一件最幫到家人省力嘅小習慣，見佢哋試過覺得好自然就會支持你。',
      obs: '下次想幫屋企升級安排時，試先保留佢哋最習慣嘅部分、只輕調一個細節。',
      landmine: '出於好心一次過推翻屋企舊習慣，結果好心變成彼此嘅磨擦導火線。'
    },
    fu_tanlian_intensity: {
      title: '對屋企人好嗰陣傾盡心思，一旦覺得對方當理所當然就會好失落。',
      body: '你對家裡有份熱忱，節日安排、買禮物、照顧起居都肯落足心機；唯獨當家人表達方式偏木訥、唔識講多謝，或者仲嫌三嫌四挑細節嗰陣，心底嗰股落差感會比外人見到嘅重得多。',
      punch: '對屋企人付出留三分輕鬆餘地，開心就做、攰就休息，先唔會越付出越委屈。',
      obs: '回想最近一次用心為屋企安排好嘢，你係純粹開心做，定心底好期待對方讚一句。',
      landmine: '一頭熱包辦晒節日同家事，得唔到預期回應就覺得心淡索性乜都唔想理。'
    },
    fu_ziwufu_standard: {
      title: '對自己點照顧屋企把尺設得太高，少少做得唔周到就會暗暗自責。',
      body: '你心裡有一套好高嘅家庭責任標準——飯局要妥當、長輩要舒心、細節唔可以甩漏。外人已經覺得你極孝順有擔當，你仲會嫌自己陪得唔夠多、顧得唔夠細，令親情多咗一層沉重功課感。',
      punch: '屋企最需要嘅係你輕鬆開心地出現，而唔係一個繃緊到滿分嘅完美照顧者。',
      obs: '今個月為屋企人做嘅事入面，有邊一樣其實做到八十分大家已經好開心。',
      landmine: '將照顧親情當成零失誤考核，少少顧唔到就內疚到夜晚瞓唔著。'
    },
    fu_jiju_overthink: {
      title: '未開口同屋企人傾之前，腦入面已經先預演咗幾場唔開心嘅對話。',
      body: '你心思細密、好顧及家人感受，一有需要交代或者想調整相處習慣嘅事，就會提前擔心「講完佢會唔會嬲、會唔會諗多咗」。結果越諗越複雜、一路拖住唔講，令小事喺心裡越滾越大。',
      punch: '同屋企人用最簡單平實嘅兩句話講清安排，實際反應往往比腦內預演輕鬆得多。',
      obs: '最近有一件你想同家人交代或商量嘅事，係咪因為驚對方擔心而拖咗超過兩星期。',
      landmine: '自己估晒家人嘅反應而一路避而不談，到臨急先通知反而令彼此更緊張。'
    },
    fu_yangliang_duty: {
      title: '屋企一有煩事你就自動企出嚟擋，久而久之大家都忘記你都會攰。',
      body: '你天生有照顧大家嘅道義感，家裡大細事務、調停意見或者聯絡安排，你見冇人郁手就會忍唔住頂晒上身。久而久之大家都覺得「交俾你實掂」，唯獨你自己越來越無位唞氣。',
      punch: '將屋企事務分成幾小塊邀請其他成員一齊接力，先係長久安穩嘅頭家。',
      obs: '數一數過去一個月屋企大小事務入面，有幾多件其實交俾其他家人做一樣得。',
      landmine: '默默一個人扛晒所有家庭責任同情緒調停，做到透支都唔敢開口叫人幫手。'
    },
    fu_taiyin_absorb: {
      title: '屋企人一句無心嘆氣或者少少冷淡，你好快就會諗「係咪我做得唔夠好」。',
      body: '你對至親嘅語氣同表情變化極敏感——長輩當日精神差、或者屋企人回覆短咗兩句，你第一時間就會檢討自己係咪陪得唔夠、講錯說話。呢種暗暗自我檢討，會令你每次返屋企都有隱形壓力。',
      punch: '屋企人語氣平淡九成係當日自己攰，輕鬆問一句「今日係咪好忙」就解開心結。',
      obs: '過去一個月有冇試過以為家人嬲咗你，問一句先發覺純粹係對方當日唔夠瞓。',
      landmine: '對家人一時嘅低氣壓對號入座，越想討好反而越覺得相處唔自在。'
    },
    fu_tongxiang_mask: {
      title: '喺屋企慣咗做好人打圓場，連自己幾時頂唔順都唔敢講出口。',
      body: '你最唔想見屋企人面左左，所以邊個要求多啲你都笑住順應，兩邊意見唔啱就由你喺中間做磨心。表面一家和氣，實情係小委屈全部壓晒落你一個人身上，耐咗連返屋企都覺得好似應酬。',
      punch: '唔做全家嘅情緒傳話筒，各自講返各自需要，屋企氣氛反而更輕鬆自然。',
      obs: '回想最近一次家人之間有分歧，係咪又係你夾喺中間幫兩邊講好說話搞到自己最攰。',
      landmine: '長期做家庭磨心順從所有人，唯獨委屈咗自己真正嘅作息同界線。'
    }
  };

  const FAMILY_B_ACTION = {
    bz_strong_pianyin: {
      counter: '重獨立與清靜空間其實令你同家人相處更少無謂摩擦——只需要固定每星期主動發兩句近況問候，家人就會放心尊重你嘅私隱。',
      title: '固定主動向家人報平安，換取更自在嘅個人空間',
      obs: '試吓喺屋企人追問之前主動發張日常小相或問候一句，留意大家語氣係咪鬆咗好多。'
    },
    bz_strong_zhengyin: {
      counter: '守承諾同重家庭觀念令你成為屋企最可靠嘅柱石——只需要記住「表達關心唔等於要包辦晒決定」，大家都會更輕鬆。',
      title: '向屋企人表達關心同時留返各自選擇空間',
      obs: '今個星期同家人傾偈時，試一次只聆聽同陪伴而唔急住代對方出主意。'
    },
    bz_strong_output: {
      counter: '心直口快其實代表你對屋企人完全無城府——講提醒之前先加一句暖場肯定，家人會即刻感受到你嘅好心而唔係挑剔。',
      title: '同家人講真實意見前先肯定對方份心意',
      obs: '下次想糾正家人某個做法前先讚一句對方出發點，睇下對話氣氛嘅明顯轉變。'
    },
    bz_strong_officer: {
      counter: '有條理同講規矩令家務安排極有效率——只需要留返三成彈性空間俾家人按自己步伐做，家中就既有秩序又有溫度。',
      title: '只定核心共識，唔管屋企人做家務嘅每一個細微步驟',
      obs: '過去一星期交俾家人處理嘅小事，有冇忍住唔喺旁邊教佢點樣做先算標準。'
    },
    bz_strong_wealth: {
      counter: '務實照應生活所需令屋企人好有安全感——偶爾將一部分實質付出換成輕鬆陪飲茶傾兩句閒偈，親情溫度會即刻升一截。',
      title: '除咗實質照應，同家人留少少唔講正事嘅輕鬆飲茶時光',
      obs: '今個月同屋企人食飯時，有冇試過完全唔傾帳單、安排或煩事，只輕鬆講日常趣事。'
    },
    bz_strong_lu: {
      counter: '獨立自立令屋企人唔使為你操心——偶爾向家人請教一件小事或者分享少少生活點滴，反而令至親覺得被你需要。',
      title: '偶爾主動向家人分享生活小近況，拉近距離又保住自主',
      obs: '今個星期試一次主動問候或者請教家人一件生活小事，感受對方嘅開心回應。'
    },
    bz_strong_ren: {
      counter: '講義氣、遇事肯第一時間企出嚟保護屋企係極難得嘅擔當——平日語氣放軟兩分，你嘅守護心家人會收得更舒服。',
      title: '保護屋企同時放軟語氣，將急切關心講得更溫和',
      obs: '留意上次因為心急擔心家人而大聲咗少少，其實換做輕鬆講法對方係咪更易接受。'
    },
    bz_weak_sha: {
      counter: '對家庭氣氛變化敏銳令你好識體察別人辛苦——關鍵係唔好將家人嘅催促當成命令，溫和表達自己節奏就已經好足夠。',
      title: '面對家人催促時，平靜講出自己嘅時間安排而唔硬頂',
      obs: '今個月遇到長輩或家人急住問進度時，試一次笑住講清自己步伐再自然轉話題。'
    },
    bz_weak_guan: {
      counter: '懂禮節、有分寸令家人對你極信任——記得偶爾講出自己真實偏好，唔需要次次做最乖最順從嗰個先值得被錫。',
      title: '同家人揀餐廳或安排家庭聚會時主動講出自己偏好',
      obs: '今個星期屋企安排活動時，試一次唔講「隨便」，講出一個你自己真正鍾意嘅選擇。'
    },
    bz_weak_piancai: {
      counter: '帶動輕鬆氣氛係你嘅強項——用幽默同小驚喜化解屋企悶氣，往往比正經坐低講道理有效十倍。',
      title: '帶份小點心返屋企自然破冰，唔硬碰硬講道理',
      obs: '今個星期順路帶一樣家人鍾意嘅小食返去，睇下成屋氣氛係咪即時暖咗一截。'
    },
    bz_weak_zhengcai: {
      counter: '細水長流嘅日常關心令屋企底盤好穩——定好輪流分擔嘅簡單規矩，你嘅溫柔耐力先可以長期保持。',
      title: '將日常固定家務同雜事講清輪換分工',
      obs: '檢視今個星期邊件重複家事其實可以寫清分工，唔使次次由同一個人默默做完。'
    },
    bz_weak_shishen: {
      counter: '溫柔有耐性令屋企人同你一齊好舒服——只要記得陪完屋企之後留返屬於自己嘅靜處時間，就唔會累積隱性疲倦。',
      title: '預告家庭聚會同陪伴時長，雙方都安心又唔使硬撐',
      obs: '下次約屋企人食飯前先輕鬆講清幾點到、幾點走，感受自己係咪自在好多。'
    },
    bz_weak_shangguan: {
      counter: '心思細膩令你最早發現屋企人唔妥——揀最緊要嗰一件關心開口講就好，唔使為每一句口頭禪費神拆解。',
      title: '放過飯枱上無心嘅小口頭禪，只對真正重要嘅事認真傾',
      obs: '今個星期同家人傾偈時，刻意放過兩句習慣性碎念唔反駁，睇下自己心境係咪輕鬆好多。'
    },
    bz_weak_seal: {
      counter: '安靜沉穩令你成為家中嘅定心丸——習慣將重要安排提早半步輕鬆通知家人，既避開突發爭拗又保住私隱。',
      title: '重要安排提早用溫和語氣通知家人，減少彼此焦慮',
      obs: '留意過去幾次提早告知行程同突然臨時通知，家人嘅安心程度有幾大分別。'
    },
    bz_weak_peer: {
      counter: '平等尊重嘅相處態度好適合現代家庭——同平輩或家人分清各自責任範圍，互相照應又唔會一邊倒透支。',
      title: '邀請家人一齊商量分工，而唔係一個人悶頭做晒',
      obs: '下次屋企有事務需要處理時，試一次具體講出「呢塊你跟、嗰塊我跟」。'
    },
    bz_bal_officer: {
      counter: '識得體諒兩代不同背景令你好易成為家庭潤滑劑——記住只幫手緩和語氣，唔使代兩邊背晒情緒責任。',
      title: '溫和翻譯家人善意，但唔做長期受氣嘅家中夾心',
      obs: '遇到家人之間意見唔同嗰陣，有冇留返空間俾當事人自己講清，而唔全部攬上身。'
    },
    bz_bal_wealth: {
      counter: '重實際行動多過空口講感情，令家人好信任你——日常分工與生活開支講得清清楚楚，親情反而更少雜音。',
      title: '將日常家事同共用開支定成簡單透明小規矩',
      obs: '檢視屋企有冇邊一項共用安排因為無講清標準而偶爾有小磨擦，趁氣氛輕鬆傾一次。'
    },
    bz_bal_output: {
      counter: '懂得靈活轉圜令屋企極少真正僵住——保持呢份輕鬆幽默，同時喺自己核心界線上溫和企穩就最啱。',
      title: '先用輕鬆語氣接住家人關心，再溫和企穩自己決定',
      obs: '今個月試一次笑住感謝長輩提點，同時清楚交代自己最終嘅實行安排。'
    },
    bz_bal_steady: {
      counter: '平實溫暖嘅陪伴本身已經係最好嘅家風——保持固定節奏問候同見面，唔使刻意營造轟烈場面都已經好踏實。',
      title: '保持每週固定輕鬆問候或一餐無壓力家常飯',
      obs: '回想上一次同屋企人無負擔地輕鬆食餐飯、傾下近況係幾時，下週順手約一次。'
    }
  };

  function buildFamilyFromLayers(p, bz, zw, thesis, loveModel, extra, H) {
    const feat = extractLayer1Features(p, bz, zw, loveModel, H);
    const fmKey = pickFamilyAxisFM(feat);
    const FM = FAMILY_FM_OPEN[fmKey] || FAMILY_FM_OPEN.fam_empty;
    const F = FAMILY_F_STRESS[feat.axisF] || FAMILY_F_STRESS.fu_empty_neutral;
    const B = FAMILY_B_ACTION[feat.axisB] || FAMILY_B_ACTION.bz_bal_steady;

    const quoteByFm = {
      fam_sandwich: `「我知道你哋都係錫我擔心我，呢件事我已經計清楚同安排好晒，你哋放心交俾我處理，下星期返嚟陪你哋飲茶。」`,
      fam_space: `「我呢排比較需要靜一靜唞氣；共用區我哋維持基本整齊，房入面大家按自己舒服方式就得，好唔好？」`,
      fam_distance: `「今日行過見呢間點心幾好食，週末順路拎盒上嚟一齊輕鬆食個下午茶？」`,
      fam_expectation: `「多謝你提點我呢個風險位，我會留心嘅；今次做到呢步我自己都幾滿意，今晚開開心心食飯先！」`,
      fam_cleanup: `「今個月家庭聚餐訂位同交通我可以跟，不過約實各人時間同買日用品呢部分，可唔可以交俾你負責？」`,
      fam_sponge: `「聽得出你呢排真係好攰，我陪你坐一陣傾吓；不過件事等你靜落嚟先按自己心意決定點處理啦。」`,
      fam_care_split: `「星期二我可以幫手處理日常採買同事務；下一次跟進同預約，可唔可以由你接手？」`,
      fam_steady: `「好耐無輕鬆食飯，今個週末唔使特登煮咁多，我買啲好食嘅上嚟陪你哋傾下偈？」`,
      fam_good_news_only: `「其實我最近忙緊一個新階段，雖然有少少吃力但一切可控；話你哋知一聲唔使擔心，週末返嚟食餐輕鬆飯！」`,
      fam_tone_clash: `「我知大家出發點都係為頭家好，頭先語氣急咗少少唔好意思；我哋先放低十分鐘，陣間輕鬆講下各自最在意邊點？」`,
      fam_gathering_drain: `「星期日我下晝兩點過嚟陪大家飲茶傾計，五點半左右要返去處理自己事同早啲休息，到時見呀！」`,
      fam_money_line: `「每月固定家用同日常開支我會準時安排好，至於額外大筆家庭開支不如我哋提前一齊睇數商量，大家心裡都踏實啲？」`,
      fam_advice_gap: `「多謝你哋提醒我風險，我已經預留好安全墊同後備打算先開始試呢步，放心我會一步步計穩嚟行。」`,
      fam_mediator_role: `「我明兩邊都有各自苦衷，不過件事由你哋直接輕鬆傾返五分鐘最清楚，我幫你哋斟定茶，細節交返你哋自己講啦。」`,
      fam_quiet_care: `「呢樣嘢我已經幫你安排妥當啦；見你呢排都幾辛苦，記得早啲唞，有咩隨時話我知。」`,
      fam_empty: `「今個月我哋傾清邊兩件日常雜務由邊個跟，大家都會輕鬆好多。」`
    };
    const scene2Quote = quoteByFm[fmKey] || quoteByFm.fam_empty;
    const scene2Body = `結合你同屋企嘅相處節奏：${B.title}。講清範圍之後自然轉去輕鬆生活話題，唔好停留喺爭辯誰對誰錯。`;
    const observables = [
      fmKey === 'fam_sandwich' || fmKey === 'fam_expectation'
        ? '同家人起摩擦嗰陣，通常係為生活小習慣，定涉及你個人大事嘅拍板權。'
        : '過去一個月屋企有事務要處理嗰陣，係咪永遠同一兩個人自動頂晒。',
      F.obs,
      B.obs
    ];

    const branchId = `FAM_${fmKey.toUpperCase()}_${feat.axisF.toUpperCase()}_${feat.axisB.toUpperCase()}`;
    const basis = {
      natal: [
        `八字年干十神【${feat.ySS}】・${feat.monthMeta.label}`,
        feat.tian.desc,
        feat.fuMu.desc,
        feat.fu.desc
      ],
      tradition: ['傳統命理以年柱看早年家庭底色、田宅宮看居家空間與凝聚力、父母宮看兩代互動風格、福德宮看內心承受方式。'],
      selfReport: ['本卷按本命結構結合通用家庭相處場景說明，絕不假設你已婚、有子女、長輩患病或家庭不和。'],
      practical: ['對話例子僅為日常溝通示範，請按實際家庭成員與現實情況靈活調整。']
    };

    return {
      key: 'family',
      id: branchId,
      branchId,
      sourceKeys: ['fuMuPalace', 'tianPalace', 'fuPalace', 'yearSS'],
      kickerTag: `家庭 · ${FM.tag}`,
      questionTitle: FM.q,
      lead: FM.lead,
      leadHighlight: FM.hl,
      nextCue: FM.cue,
      scene1Title: F.title,
      scene1Body: F.body,
      scene1Counter: B.counter,
      scene1Punch: F.punch,
      observables,
      landmine: F.landmine,
      scene2Kicker: '貳　·　下次同家人溝通可以咁講',
      scene2Title: `${FM.tag}：${B.title}`,
      scene2Quote,
      scene2Body,
      scene: F.body,
      actionLine: scene2Quote,
      windowNote: '家庭關係重在可持續嘅界線與日常小關心，唔需要等特定月份先開口改善分工。',
      timingCard: {
        title: '相處節奏提示',
        scopeLabel: '日常分工優先',
        items: [{
          tone: 'steady',
          badge: '日常節奏',
          dateRange: '無須等特定月份才溝通',
          solarTerm: '',
          tip: '由本週先傾清一件具體分工與界線開始'
        }],
        footnote: ''
      },
      bookmarkLines: FM.bm,
      basis,
      basisFlat: [...basis.natal, ...basis.tradition],
      plan: { version: VERSION, scrollKey: 'family', axes: { FM: fmKey, F: feat.axisF, B: feat.axisB } }
    };
  }

  // ============================================================================
  // ANNUAL-NATIVE AXIS B (19) — Pure yearly pacing, quarterly review & rhythm.
  // ============================================================================
  const ANNUAL_B_ACTION = {
    bz_strong_pianyin: {
      counter: '逆勢沉澱、唔盲目跟風本來就係你穿越流年起伏最大嘅優勢——全年只要守住一兩個核心節點向外對齊，收成會比想像中厚。',
      title: '每季保留一段安靜深耕期，同時定一個對外檢核日',
      obs: '檢視今年四個季度，有冇為最重要嗰項長線累積鎖定完整唔受干擾嘅深耕時段。'
    },
    bz_strong_zhengyin: {
      counter: '穩重守諾令你喺變動年份依然站得極穩——關鍵係唔好喺流年緊繃時順手接晒外人嘅包袱，先顧好自己年度主線。',
      title: '年中前先清走唔屬於自己年度主線嘅額外承諾',
      obs: '數一數你今年排咗入日程嘅大事，有幾件係為自己、幾件係人情順口接落。'
    },
    bz_strong_output: {
      counter: '創意同行動魄力幫你喺順風月份搶先突圍——唯獨喺流年轉折月份放慢半拍睇清風向，先唔會太快亮出底牌。',
      title: '順風季集中推出代表成果，壓力季改為低調打磨',
      obs: '對照未來十二個月走勢，邊一季最啱將籌備好嘅成果正式推出、邊一季宜收斂打底。'
    },
    bz_strong_officer: {
      counter: '高目標感令你一年內能推動大量實事——記得喺季度交替安排真正嘅減速休整，年度後勁先唔會喺下半年斷崖下跌。',
      title: '每季尾安排一次進度校準與體力充電，唔一路拉爆全年',
      obs: '檢查今年行程係咪只寫滿推進目標，完全未預留休整同覆盤嘅空檔。'
    },
    bz_strong_wealth: {
      counter: '務實分配時間與資源令你流年極少走冤枉路——把主力放喺回報最厚嗰一個範疇，剩餘時間留返俾生活喘息。',
      title: '全年集中七成資源攻一個最值得長遠累積嘅主方向',
      obs: '盤點今年時間同預算分配，係咪真正傾向咗你最看重嗰一個年度目標。'
    },
    bz_strong_lu: {
      counter: '靠自己撐住局面嘅底氣令你流年唔易俾外境牽動——順勢時識得搵可信同行者借力，今年可以跨出比單打獨鬥更大一步。',
      title: '今年刻意喺關鍵一步借力同行，唔再樣樣獨自硬撐',
      obs: '諗一諗今年最想做成嗰件事，邊一環搵對幫手可以幫你省返半年摸索時間。'
    },
    bz_strong_ren: {
      counter: '敢衝敢破令你好易喺流年窗口搶佔先機——只要大決定前設一道 72 小時冷靜覆核，全年就會進得快又守得穩。',
      title: '全年凡屬重大變動一律設 72 小時冷靜核對再拍板',
      obs: '回顧過往一年最慶幸同最可惜嘅決定，分別係冷靜部署定一時衝動做出。'
    },
    bz_weak_sha: {
      counter: '對年度風險位特別警覺其實幫你避過好多暗坑——將焦慮換成「提前預留緩衝與備案」，全年心境會踏實好多。',
      title: '高壓月份前先縮減非核心支線，留足精力與安全緩衝',
      obs: '對照流年壓力較重嗰兩段日子，目前有冇預先留好時間同儲備緩衝。'
    },
    bz_weak_guan: {
      counter: '按部就班守紀律令你流年極少出亂子——記得以「每季完成一個實在小步」代替一次求全，推進反而更快。',
      title: '將年度大目標拆成四季各自可落地嘅七十五分階段里程碑',
      obs: '檢查你今年最看重嘅目標，係咪已經拆到今個月就即刻做得出第一步。'
    },
    bz_weak_piancai: {
      counter: '對新趨勢與機會敏銳係你全年最大嘅活水——只要設好「同時最多行兩條主線」上限，靈感就會轉化成實質收穫。',
      title: '設定年度主線上限，避免順風季一時開太多戰線',
      obs: '列出今年腦入面閃過嘅新計劃，刪到淨返最值得落地嗰一兩件先起動。'
    },
    bz_weak_zhengcai: {
      counter: '踏實累積令你流年底盤越行越穩——每季順手斷捨離一件耗神低回報嘅舊習慣，全年餘裕會多一截。',
      title: '每季做一次減法清理，把耐力留給真正重要嘅年度目標',
      obs: '睇清楚今年邊兩件慣性舊習慣最消耗時間卻零長進，今個月先減半。'
    },
    bz_weak_shishen: {
      counter: '溫和節奏與好人緣令你流年貴人助力唔少——主動幫自己留足睡眠同獨處回氣期，全年狀態自然容光煥發。',
      title: '將休息與充電當成年度頭等日程，先養足氣力再推進',
      obs: '檢視過去一季嘅作息同精力，有冇因為過度配合別人而壓縮咗自己休息時間。'
    },
    bz_weak_shangguan: {
      counter: '感受力與洞察力強令你比人早一步嗅到年度轉折——揀最值回票價嗰一兩個重點投入心力，其餘瑣事適時放過。',
      title: '把全年敏銳力集中喺核心一兩件大事，減少無謂細節內耗',
      obs: '回顧近期令你費神最多嘅三件事，邊件半年後睇仲有意義、邊件其實可以即刻放下。'
    },
    bz_weak_seal: {
      counter: '慢熱後勁強令你特別適合做長線打底——上半年從容準備好功課，去到順風窗口自然一發即中。',
      title: '順風期前預留充足準備時間，唔喺臨時趕工下倉促決定',
      obs: '為今年最重要嗰個節點倒推六星期，而家已經可以預先做好邊兩項準備。'
    },
    bz_weak_peer: {
      counter: '識得同人結伴同行令你今年唔使孤軍作戰——慎選步調一致、講信用嘅同行者，合作順暢度會直接決定全年質感。',
      title: '重要年度事務慎選講信用嘅拍檔，事前講清分工與預期',
      obs: '盤點身邊最值得並肩推進今年計劃嘅兩位同行者，主動約一次深入傾下方向。'
    },
    bz_bal_officer: {
      counter: '識得進退平衡係流年最穩陣嘅底盤——今年唔使急住討好所有人，清晰排好自己嘅輕重先後就已經順理成章。',
      title: '每季開頭寫清「頭號推進、次要維持、暫緩放手」三張清單',
      obs: '寫低今年你決定主動「暫緩唔做」嗰兩件事，騰出空間俾真正重要嘅一步。'
    },
    bz_bal_wealth: {
      counter: '穩健講步調令你今年極少大失預算——用細成本試水驗證新可能，既保住防守盤又唔會白白錯過順風。',
      title: '新嘗試先用一季細成本試跑，見真實回饋先加大投入',
      obs: '今年有冇一個一直想試嘅新方向，可以喺下一季用低風險細規模先試一轉。'
    },
    bz_bal_output: {
      counter: '轉身靈活令你遇上流年小波折都好快搵到替代路——守住收尾紀律，今年交出嘅成品份量會比往年高一截。',
      title: '每完成一個季度目標先完整收尾覆盤，再切換下一課題',
      obs: '檢查今年開始咗嘅事情入面，邊一件最值得喺今個月優先收尾定案。'
    },
    bz_bal_steady: {
      counter: '內外節奏協調令你全年抗壓穩健——趁狀態平順主動揀一件稍高一階嘅年度目標，年底回望會特別有成就感。',
      title: '每季主動加一個跳出舒適區少少嘅實在小挑戰',
      obs: '想像年底回望今年時，最想為自己達成咗邊一件具體改變而感到驕傲。'
    }
  };

  // ============================================================================
  // ANNUAL SCROLL — 5-LAYER COMPOSITIONAL ENGINE (Structured sixDomains × M × B)
  // Strictly respects actual buildAnnualSixDomains d.cls — NEVER invents good+bad!
  // ============================================================================
  function buildAnnualFromLayers(p, bz, zw, thesis, loveModel, extra, H) {
    const feat = extractLayer1Features(p, bz, zw, loveModel, H);
    const M = PERS_M_OPENING[feat.axisM] || PERS_M_OPENING.ming_empty_neutral;
    const B = ANNUAL_B_ACTION[feat.axisB] || ANNUAL_B_ACTION.bz_bal_steady;

    const fy = p.flowYear;
    const baseSolarYear = loveModel?.timelines?.baseSolarYear || fy;
    const yearPhrase = fy === baseSolarYear
      ? `${fy}年餘下時間`
      : (fy === baseSolarYear + 1 ? `明年（${fy}年）` : `${fy}年`);
    const sixDomains = Array.isArray(extra?.sixDomains) ? extra.sixDomains : [];
    const top3M = extra?.top3M || [];
    const low3M = extra?.low3M || [];
    const fyMonths = loveModel?.timelines?.flowYearMonths || [];
    const dyGz = loveModel?.timelines?.flowYearAnnual?.dayunGz || '';
    const dxPal = zw?.curDX?.pal || '';

    const goodDomains = sixDomains.filter(d => d.cls === 'good');
    const dangerDomains = sixDomains.filter(d => d.cls === 'danger');
    const warnDomains = sixDomains.filter(d => d.cls === 'warn');
    const cleanName = d => String(d.name || '').trim();
    const topGood = goodDomains[0] || null;
    const secondGood = goodDomains[1] || null;
    const topDanger = dangerDomains[0] || null;
    const topWatch = topDanger || warnDomains[0] || null;
    const pushWinTxt = top3M.length ? formatGeneralMonthWindow(top3M[0], fy, fyMonths) : '';
    const slowWinTxt = low3M.length ? formatGeneralMonthWindow(low3M[0], fy, fyMonths) : '';

    let annMode = 'ANN_STEADY_PACE';
    let kicker = `${fy}年 · 穩步耕耘`;
    let qTitle = `${yearPhrase}無大起大跌，點樣過出累積感？`;
    let lead = `${fy}年各範疇整體平穩，未見單一強烈衝擊——結果高度由你日常節奏決定。`;
    let hl = '每季鎖定一件紮實小目標，靜靜打穩未來三五年地基。';
    let cue = '睇吓平穩年點樣配合你嘅性格發力';
    let s1Title = '無劇烈波動嘅年份，最考驗係你自己嘅選擇紀律。';
    let s1Body = `既然外在阻滯唔多，今年最值得集中做好一件對長遠最有用嘅事。按你本身「${M.tag}」嘅做事習性：${M.lead}`;
    let s1Punch = '平穩就係最好嘅施工期，靜靜起好自己嘅底盤。';
    let landmine = '覺得今年無乜大事發生就完全鬆懈，年底回望卻原地踏步。';
    let s2Quote = `「${fy}年外在平穩，我先集中打穩一個核心目標並每季覆盤一次；同時記得：${B.title}」`;
    let bm = ['無風正好修長路，', '積日成山自有時。'];

    if (goodDomains.length >= 2 && !dangerDomains.length) {
      const g1 = cleanName(topGood), g2 = cleanName(secondGood);
      annMode = 'ANN_DOUBLE_WIND';
      kicker = `${fy}年 · 順勢聚焦`;
      qTitle = `${yearPhrase}幾個方向偏順，點樣避免貪多分散？`;
      lead = `${fy}年「${g1}」同「${g2}」都見到正面訊號；順風年最可惜係樣樣想抓，反而無一樣做到位。`;
      hl = `先鎖定「${g1}」做今年頭號主戰場，其餘順勢配合。`;
      cue = '睇吓順風年最值得把握邊一步';
      s1Title = `「${g1}」與「${g2}」同步見順，最考驗選擇力而唔係拼命加量。`;
      s1Body = `主動出手嘅回報率高過平時好多，適合揀一件為未來三五年打底嘅里程碑集中推進。配合你本身「${M.tag}」習性，特別要留神：${M.hl}`;
      s1Punch = '借順風做成一件代表作，勝過淺嘗十個新機會。';
      landmine = '見整體氣氛順就同時開四五條戰線，年底樣樣得半桶水。';
      s2Quote = `「${fy}年我集中做好『${g1}』呢個頭號目標，次線配合『${g2}』；推進方式記住：${B.title}」`;
      bm = ['順風正好張主帆，', '一心一意渡春山。'];
    } else if (topGood && (topDanger || warnDomains.length >= 2)) {
      const gName = cleanName(topGood), wName = cleanName(topWatch);
      annMode = 'ANN_MIXED_PRIORITY';
      kicker = `${fy}年 · 一進一守`;
      qTitle = `${yearPhrase}，邊件事先推進、邊件事留餘地？`;
      lead = `${fy}年輕重分明：「${gName}」順風較清晰，適合放主力；「${wName}」變數偏多，要預留緩衝。`;
      hl = `集中七成力推進「${gName}」，對「${wName}」唔急住作不可逆承諾。`;
      cue = '睇吓邊度可以出手、邊度要慢半拍';
      s1Title = `「${gName}」有順風、「${wName}」見變數，兩邊要用唔同節奏。`;
      s1Body = `今年適合將核心精力放喺「${gName}」交出可見進展，同時對「${wName}」加道護欄、忌疲倦或急躁時硬碰。對應你「${M.tag}」嘅本命慣性：${M.hl}`;
      s1Punch = '順風位主動得分、逆風位穩守底線，呢一年就贏咗大半。';
      landmine = `因為「${gName}」行得順就掉以輕心，喺「${wName}」同時冒高風險。`;
      s2Quote = `「${fy}年主力推進『${gName}』，對『${wName}』先設風險底線再落實；日常守住：${B.title}」`;
      bm = ['一程晴雨各有候，', '順處前行逆處停。'];
    } else if (topGood && !topDanger) {
      const gName = cleanName(topGood);
      annMode = 'ANN_SINGLE_PUSH';
      kicker = `${fy}年 · 單點突破`;
      qTitle = `${yearPhrase}最明顯突破口喺邊，點借力帶動全年？`;
      lead = `${fy}年大局平穩，唯獨「${gName}」見到清晰推進空間——集中喺呢一個位踏實出手已經夠拉開距離。`;
      hl = `把「${gName}」排喺今年第一位，其餘維持穩健日常節奏。`;
      cue = '睇吓點樣集中火力撬動呢個順風位';
      s1Title = `一個明確突破口「${gName}」，勝過同時拉扯六個方向。`;
      s1Body = `當「${gName}」阻力低過其餘範疇，主動推進核心計劃回應通常更爽脆。配合你「${M.tag}」嘅處事底色：${M.hl}`;
      s1Punch = '集中力量打穿一個突破點，自然帶旺其他板塊。';
      landmine = `明知「${gName}」係最順突破位，卻因為猶豫或雜務白白放過。`;
      s2Quote = `「${fy}年我唔貪多，先集中喺『${gName}』完成一件具體成果，並做到：${B.title}」`;
      bm = ['晴開一徑宜先往，', '步穩自然見遠山。'];
    } else if (dangerDomains.length >= 2 && !goodDomains.length) {
      const d1 = cleanName(dangerDomains[0]), d2 = cleanName(dangerDomains[1]);
      annMode = 'ANN_DEFEND_PREP';
      kicker = `${fy}年 · 蓄力守成`;
      qTitle = `${yearPhrase}考驗位偏多，點樣守穩之餘打好底？`;
      lead = `${fy}年「${d1}」同「${d2}」壓力訊號較明顯，屬於宜蓄力、忌硬衝嘅整理期——將進攻換成修內功。`;
      hl = '守住本金、健康同核心關係，已經跑贏咗大半人。';
      cue = '睇吓蓄力年最聰明嘅部署節奏';
      s1Title = `「${d1}」同「${d2}」壓力並行，驛亭避雨係為咗雨後有體力趕路。`;
      s1Body = `考驗年最忌急躁豪賭、大借貸或無準備下嘅衝動變動；趁呢段日子補短板、清漏洞最划算。對應你「${M.tag}」慣性：${M.hl}`;
      s1Punch = '逆風年唔犯大錯，就已經係最大嘅前進。';
      landmine = '越覺得唔順越想靠一次高風險豪賭翻身，反而將可控問題放大。';
      s2Quote = `「${fy}年以守穩本盤同打底為主，涉及『${d1}』與『${d2}』嘅大決定先冷靜複核；同時守住：${B.title}」`;
      bm = ['雨來且坐驛亭中，', '養足精神待曉晴。'];
    } else if (topWatch && !topGood) {
      const wName = cleanName(topWatch);
      annMode = 'ANN_SINGLE_WATCH';
      kicker = `${fy}年 · 單點留神`;
      qTitle = `${yearPhrase}大局平穩，唯獨邊一環要早做防備？`;
      lead = `${fy}年大部分範疇平順，唯獨「${wName}」訊號較有波折，提早幫呢一邊加道護欄就已經夠穩。`;
      hl = `其餘範疇照常推進，對「${wName}」多留兩分耐性同核對。`;
      cue = '睇吓點樣幫重點位置做好預防';
      s1Title = `知到「${wName}」容易有小坑，就唔需要草木皆兵。`;
      s1Body = `其餘方向完全可以按原定步伐穩步前進，唯獨涉及「${wName}」嘅大決定比平時多問多核實一步。配合你「${M.tag}」特質：${M.hl}`;
      s1Punch = '補好一個明顯短板，成一年就順理成章。';
      landmine = `明知「${wName}」有明顯磨擦位卻一路唔理，拖到最後手忙腳亂。`;
      s2Quote = `「${fy}年照常推進日常目標，唯獨喺『${wName}』預先設好備案同冷靜期；同時落實：${B.title}」`;
      bm = ['先修小堤防驟雨，', '餘程依舊看春山。'];
    }

    const observables = [
      topGood ? `為「${cleanName(topGood)}」寫低 ${fy} 年 1 個最想落地嘅具體成果，喺上半程啟動。` : `寫低 ${fy} 年最想守穩或打好基礎嘅 1 件核心事。`,
      topWatch ? `凡涉及「${cleanName(topWatch)}」嘅大額或長遠承諾，強制多核對一次再拍板。` : '每季覆盤一次時間分配，確保平穩年唔會流於原地踏步。',
      B.obs
    ];

    const domainLine = sixDomains.length
      ? sixDomains.map(d => `${d.name}：${String(d.tag || '').replace(/^[^\s]+\s*/, '')}`).join('；')
      : `${fy}年流年六大範疇結構`;
    const windowNote = (pushWinTxt || slowWinTxt)
      ? `${fy}年整體節奏參考（區分於感情專項月表）：${pushWinTxt ? '整體較順暢月份在 ' + pushWinTxt : ''}${pushWinTxt && slowWinTxt ? '；' : ''}${slowWinTxt ? '整體壓力較高、宜放慢嘅月份在 ' + slowWinTxt : ''}。（僅作流年節奏參考，非升職、求婚或進財保證）`
      : `${fy}年節氣月走勢以各範疇實際節奏為準，感情專項請對照姻緣卷專項月表。`;

    const branchId = `${annMode}_${feat.axisM.toUpperCase()}_${feat.axisB.toUpperCase()}`;
    const basis = {
      natal: [
        `指定流年：${fy}年（${GAN[zw.fyGan]}${ZHI[zw.fyZhi]}年）｜流年命宮【${zw.palaces[zw.fyZhi]?.gz || ''}】`,
        `該年有效八字大運【${dyGz}】・紫微大限【${dxPal}${zw.curDX ? '（' + zw.curDX.a1 + '-' + zw.curDX.a2 + '歲）' : ''}】`,
        `六大範疇結構化狀態：${domainLine}`
      ],
      tradition: ['流年卷直接讀取六大範疇各自嘅結構化評級（好／並存／留神／平穩），並結合本命行事節奏提供輕重排序。'],
      selfReport: [`報告參考基準日：${loveModel?.asOfYmd || ''}；所選分析流年：${fy}年`],
      practical: ['傳統流年推演作年度優先排序與風險預案參考，唔構成必然結果保證。']
    };

    return {
      key: 'annual',
      id: branchId,
      branchId,
      sourceKeys: ['sixDomains', 'flowYear', 'dayunGz', 'mingPalace', 'baziStrength'],
      kickerTag: kicker,
      questionTitle: qTitle,
      lead,
      leadHighlight: hl,
      nextCue: cue,
      scene1Title: s1Title,
      scene1Body: s1Body,
      scene1Counter: B.counter,
      scene1Punch: s1Punch,
      observables,
      landmine,
      scene2Kicker: '貳　·　今年行軍可以咁定調',
      scene2Title: `${B.title}`,
      scene2Quote: s2Quote,
      scene2Body: slowWinTxt
        ? `特別去到 ${slowWinTxt} 呢段整體壓力偏緊嘅月份，專心打底同覆盤，重要談判留返較順暢時段。`
        : '每季尾覆核一次進展，順就加碼、卡就減速，唔好等年底先檢討。',
      scene: s1Body,
      actionLine: s2Quote,
      windowNote,
      timingCard: buildGeneralTimingCard(fy, top3M, low3M, fyMonths, 'annual'),
      bookmarkLines: bm,
      basis,
      basisFlat: [...basis.natal, ...basis.tradition],
      plan: { version: VERSION, scrollKey: 'annual', axes: { annMode, M: feat.axisM, B: feat.axisB } }
    };
  }

  const api = {
    VERSION,
    ROLE_LABELS_ZH,
    formatRoleLabel,
    inspectPalace,
    hasAnyStar,
    hasAnySha,
    extractMonthStructure,
    formatCleanDateRange,
    formatGeneralMonthWindow,
    buildGeneralTimingCard,
    extractLayer1Features,
    PERS_M_OPENING,
    PERS_QIAN_OUTER,
    PERS_F_STRESS,
    PERS_B_ACTION,
    CAREER_F_STRESS,
    CAREER_B_ACTION,
    WEALTH_W_OPEN,
    WEALTH_F_STRESS,
    WEALTH_B_ACTION,
    FAMILY_FM_OPEN,
    FAMILY_F_STRESS,
    FAMILY_B_ACTION,
    ANNUAL_B_ACTION,
    buildPersonalityFromLayers,
    buildCareerFromLayers,
    buildWealthFromLayers,
    buildFamilyFromLayers,
    buildAnnualFromLayers
  };

  global.SongPersonalisationCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
