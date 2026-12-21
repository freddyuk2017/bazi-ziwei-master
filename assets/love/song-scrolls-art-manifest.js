/* SongScrollsArtManifest · 18 Approved Song Watercolor Artworks (Relative Offline-Safe Paths) */
(function (global) {
  'use strict';
  const SCROLLS_ART_KEYS = Object.freeze(['love', 'career', 'wealth', 'family', 'personality', 'annual']);
  const SCROLLS_ART_18 = Object.freeze({
  "love": {
    "key": "love",
    "title": "姻緣卷",
    "shortTitle": "姻緣",
    "fullTitle": "姻緣感情",
    "poem": "簷前留一傘，窗下待雙杯。",
    "sealChar": "緣",
    "accent": "#8c3d35",
    "accentSoft": "rgba(140, 61, 53, 0.10)",
    "bookmarkCropX": 0.26,
    "maskFadeStop": 77,
    "fallbackLegacy": "assets/compat/love_harmony.webp",
    "hero": {
      "title": "月橋雙燕",
      "src": "assets/scrolls/love_hero.webp",
      "src800": "assets/scrolls/love_hero_800.webp",
      "src480": "assets/scrolls/love_hero_480.webp",
      "width": 1536,
      "height": 1024,
      "alt": "月下雙燕掠過石橋，橋上一把傘微微偏向身旁人。",
      "titleSide": "right",
      "focusPercent": [
        33,
        54
      ],
      "thumb": "assets/scrolls/love_hero_240.webp"
    },
    "scene1": {
      "title": "簷下聽雨",
      "src": "assets/scrolls/love_scene1.webp",
      "src800": "assets/scrolls/love_scene1_800.webp",
      "src480": "assets/scrolls/love_scene1_480.webp",
      "width": 1942,
      "height": 809,
      "alt": "簷下收起油紙傘，雨點落在濕石階上。",
      "titleSide": "left",
      "focusPercent": [
        80,
        56
      ]
    },
    "scene2": {
      "title": "留一盞茶",
      "src": "assets/scrolls/love_scene2.webp",
      "src800": "assets/scrolls/love_scene2_800.webp",
      "src480": "assets/scrolls/love_scene2_480.webp",
      "width": 1942,
      "height": 809,
      "alt": "窗前一雙茶盞，朝光映出裊裊茶煙。",
      "titleSide": "right",
      "focusPercent": [
        32,
        68
      ]
    }
  },
  "career": {
    "key": "career",
    "title": "事業卷",
    "shortTitle": "事業",
    "fullTitle": "事業前程",
    "poem": "高處見天闊，落筆定行程。",
    "sealChar": "志",
    "accent": "#2d554d",
    "accentSoft": "rgba(45, 85, 77, 0.10)",
    "bookmarkCropX": 0.24,
    "maskFadeStop": 78,
    "fallbackLegacy": "assets/compat/biz_summit.webp",
    "hero": {
      "title": "雲梯旭日",
      "src": "assets/scrolls/career_hero.webp",
      "src800": "assets/scrolls/career_hero_800.webp",
      "src480": "assets/scrolls/career_hero_480.webp",
      "width": 1536,
      "height": 1024,
      "alt": "手持書卷的行者立在松下，朝光照亮通往山亭的長階。",
      "titleSide": "right",
      "focusPercent": [
        28,
        53
      ],
      "thumb": "assets/scrolls/career_hero_240.webp"
    },
    "scene1": {
      "title": "岔路石階",
      "src": "assets/scrolls/career_scene1.webp",
      "src800": "assets/scrolls/career_scene1_800.webp",
      "src480": "assets/scrolls/career_scene1_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "石階在老松下分成兩路，明暗各有去處。",
      "titleSide": "left",
      "focusPercent": [
        70,
        55
      ]
    },
    "scene2": {
      "title": "案上展圖",
      "src": "assets/scrolls/career_scene2.webp",
      "src800": "assets/scrolls/career_scene2_800.webp",
      "src480": "assets/scrolls/career_scene2_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "晨光落在書案上，展開的山川圖旁擱着一支筆。",
      "titleSide": "right",
      "focusPercent": [
        30,
        65
      ]
    }
  },
  "wealth": {
    "key": "wealth",
    "title": "財運卷",
    "shortTitle": "財運",
    "fullTitle": "財運機遇",
    "poem": "順風宜展帆，潮落且繫舟。",
    "sealChar": "盈",
    "accent": "#8e622b",
    "accentSoft": "rgba(142, 98, 43, 0.10)",
    "bookmarkCropX": 0.3,
    "maskFadeStop": 78,
    "fallbackLegacy": "assets/compat/biz_sail.webp",
    "hero": {
      "title": "水岸商船",
      "src": "assets/scrolls/wealth_hero.webp",
      "src800": "assets/scrolls/wealth_hero_800.webp",
      "src480": "assets/scrolls/wealth_hero_480.webp",
      "width": 1536,
      "height": 1024,
      "alt": "水岸商埠人來人往，金色帆影沿碧水駛向遠方。",
      "titleSide": "right",
      "focusPercent": [
        38,
        46
      ],
      "thumb": "assets/scrolls/wealth_hero_240.webp"
    },
    "scene1": {
      "title": "滿帆入港",
      "src": "assets/scrolls/wealth_scene1.webp",
      "src800": "assets/scrolls/wealth_scene1_800.webp",
      "src480": "assets/scrolls/wealth_scene1_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "赭紅船帆迎風，船頭劈開白浪，海鷗飛過。",
      "titleSide": "left",
      "focusPercent": [
        72,
        52
      ]
    },
    "scene2": {
      "title": "繫舟候潮",
      "src": "assets/scrolls/wealth_scene2.webp",
      "src800": "assets/scrolls/wealth_scene2_800.webp",
      "src480": "assets/scrolls/wealth_scene2_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "潮水退去，纜繩繫在木樁上，舟旁浮動着粼粼波光。",
      "titleSide": "right",
      "focusPercent": [
        29,
        63
      ]
    }
  },
  "family": {
    "key": "family",
    "title": "家庭卷",
    "shortTitle": "家庭",
    "fullTitle": "家庭親緣",
    "poem": "柴門燈尚暖，添箸待人歸。",
    "sealChar": "家",
    "accent": "#8e4a31",
    "accentSoft": "rgba(142, 74, 49, 0.10)",
    "bookmarkCropX": 0.25,
    "maskFadeStop": 79,
    "fallbackLegacy": "assets/compat/fam_pine.webp",
    "hero": {
      "title": "庭院燈火",
      "src": "assets/scrolls/family_hero.webp",
      "src800": "assets/scrolls/family_hero_800.webp",
      "src480": "assets/scrolls/family_hero_480.webp",
      "width": 1536,
      "height": 1024,
      "alt": "雪夜歸人踏過庭院，門前有提燈的長輩和一隻貓。",
      "titleSide": "right",
      "focusPercent": [
        32,
        56
      ],
      "thumb": "assets/scrolls/family_hero_240.webp"
    },
    "scene1": {
      "title": "門前舊履",
      "src": "assets/scrolls/family_scene1.webp",
      "src800": "assets/scrolls/family_scene1_800.webp",
      "src480": "assets/scrolls/family_scene1_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "門邊一雙補過的布鞋，鞋尖還帶着雪。",
      "titleSide": "left",
      "focusPercent": [
        79,
        67
      ]
    },
    "scene2": {
      "title": "燈下添筷",
      "src": "assets/scrolls/family_scene2.webp",
      "src800": "assets/scrolls/family_scene2_800.webp",
      "src480": "assets/scrolls/family_scene2_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "燈下熱湯冒着煙，桌上添好一副碗筷。",
      "titleSide": "right",
      "focusPercent": [
        31,
        63
      ]
    }
  },
  "personality": {
    "key": "personality",
    "title": "性格卷",
    "shortTitle": "性格",
    "fullTitle": "天生性格",
    "poem": "松影隨波碎，風停見本心。",
    "sealChar": "心",
    "accent": "#33545c",
    "accentSoft": "rgba(51, 84, 92, 0.10)",
    "bookmarkCropX": 0.22,
    "maskFadeStop": 88,
    "fallbackLegacy": "assets/ink/gui_cool_f.webp",
    "hero": {
      "title": "孤松湖鏡",
      "src": "assets/scrolls/personality_hero.webp",
      "src800": "assets/scrolls/personality_hero_800.webp",
      "src480": "assets/scrolls/personality_hero_480.webp",
      "width": 1536,
      "height": 1024,
      "alt": "白衣人靜坐松下，湖中映着松影、身影與明月。",
      "titleSide": "right",
      "focusPercent": [
        28,
        52
      ],
      "thumb": "assets/scrolls/personality_hero_240.webp"
    },
    "scene1": {
      "title": "松影入潭",
      "src": "assets/scrolls/personality_scene1.webp",
      "src800": "assets/scrolls/personality_scene1_800.webp",
      "src480": "assets/scrolls/personality_scene1_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "松針上的水珠落下，紅葉旁漾開一圈圈波紋。",
      "titleSide": "left",
      "focusPercent": [
        67,
        58
      ]
    },
    "scene2": {
      "title": "風過水清",
      "src": "assets/scrolls/personality_scene2.webp",
      "src800": "assets/scrolls/personality_scene2_800.webp",
      "src480": "assets/scrolls/personality_scene2_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "白鷺在清淺湖水中停步，倒影重現。",
      "titleSide": "right",
      "focusPercent": [
        29,
        51
      ]
    }
  },
  "annual": {
    "key": "annual",
    "title": "流年卷",
    "shortTitle": "流年",
    "fullTitle": "流年運程",
    "poem": "一程風與雨，回首已春山。",
    "sealChar": "時",
    "accent": "#7e4430",
    "accentSoft": "rgba(126, 68, 48, 0.10)",
    "bookmarkCropX": 0.24,
    "maskFadeStop": 79,
    "fallbackLegacy": "assets/seasons/autumn.webp",
    "hero": {
      "title": "四季行旅",
      "src": "assets/scrolls/annual_hero.webp",
      "src800": "assets/scrolls/annual_hero_800.webp",
      "src480": "assets/scrolls/annual_hero_480.webp",
      "width": 1536,
      "height": 1024,
      "alt": "旅人牽馬走過紅楓，山路穿越青谷、花樹，向遠處雪峰延伸。",
      "titleSide": "right",
      "focusPercent": [
        28,
        59
      ],
      "thumb": "assets/scrolls/annual_hero_240.webp"
    },
    "scene1": {
      "title": "驛亭候雨",
      "src": "assets/scrolls/annual_scene1.webp",
      "src800": "assets/scrolls/annual_scene1_800.webp",
      "src480": "assets/scrolls/annual_scene1_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "旅人摘下斗笠，在山亭聽雨，紅葉落在水窪。",
      "titleSide": "left",
      "focusPercent": [
        81,
        56
      ]
    },
    "scene2": {
      "title": "霽後啟程",
      "src": "assets/scrolls/annual_scene2.webp",
      "src800": "assets/scrolls/annual_scene2_800.webp",
      "src480": "assets/scrolls/annual_scene2_480.webp",
      "width": 1944,
      "height": 809,
      "alt": "雨後天晴，旅人騎着栗色馬走上泛光的山路。",
      "titleSide": "right",
      "focusPercent": [
        31,
        54
      ]
    }
  }
});
  global.SongScrollsArt18 = Object.freeze({
    KEYS: SCROLLS_ART_KEYS,
    MAP: SCROLLS_ART_18,
    get(key) {
      return SCROLLS_ART_KEYS.includes(key) ? SCROLLS_ART_18[key] : null;
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
