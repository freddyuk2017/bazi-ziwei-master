/* ============================================================================
 * SongScrollsEditorial · Unified Adapter to 5-Layer Compositional Personalisation
 * Engine (SongPersonalisationCore + SongPersonalisationLove).
 *
 * Strictly public-safe (ZERO VIP 384 corpus, ZERO paid unlock text).
 * Identical across Public (bazi-ziwei-master) and Internal VIP editions.
 *
 * Preserves full public API:
 *   inspectPalace, extractMonthStructure,
 *   buildLoveEditorial, buildCareerEditorial, buildWealthEditorial,
 *   buildFamilyEditorial, buildPersonalityEditorial, buildAnnualEditorial,
 *   buildAllSixScrollAnswers
 * ============================================================================ */
(function (global) {
  'use strict';

  function getCore() {
    if (global.SongPersonalisationCore) return global.SongPersonalisationCore;
    if (typeof require === 'function') {
      try { return require('./song-personalisation-core.js'); } catch (_) {}
    }
    throw new Error('SongPersonalisationCore is not loaded before song-scrolls-editorial.js');
  }

  function getLove() {
    if (global.SongPersonalisationLove) return global.SongPersonalisationLove;
    if (typeof require === 'function') {
      try { return require('./song-personalisation-love.js'); } catch (_) {}
    }
    throw new Error('SongPersonalisationLove is not loaded before song-scrolls-editorial.js');
  }

  function inspectPalace(zw, palName, getEffectiveStarsFn) {
    return getCore().inspectPalace(zw, palName, getEffectiveStarsFn);
  }

  function extractMonthStructure(bz, H) {
    return getCore().extractMonthStructure(bz, H);
  }

  function buildLoveEditorial(p, bz, zw, loveModel, H) {
    return getLove().buildLoveFromLayers(p, bz, zw, loveModel, H);
  }

  function buildCareerEditorial(p, bz, zw, thesis, loveModel, extra, H) {
    return getCore().buildCareerFromLayers(p, bz, zw, thesis, loveModel, extra || {}, H);
  }

  function buildWealthEditorial(p, bz, zw, thesis, loveModel, extra, H) {
    return getCore().buildWealthFromLayers(p, bz, zw, thesis, loveModel, extra || {}, H);
  }

  function buildFamilyEditorial(p, bz, zw, thesis, loveModel, extra, H) {
    return getCore().buildFamilyFromLayers(p, bz, zw, thesis, loveModel, extra || {}, H);
  }

  function buildPersonalityEditorial(p, bz, zw, thesis, loveModel, extra, H) {
    return getCore().buildPersonalityFromLayers(p, bz, zw, thesis, loveModel, extra || {}, H);
  }

  function buildAnnualEditorial(p, bz, zw, thesis, loveModel, extra, H) {
    return getCore().buildAnnualFromLayers(p, bz, zw, thesis, loveModel, extra || {}, H);
  }

  function buildAllSixScrollAnswers(p, bz, zw, thesis, loveModel, extra, H) {
    return {
      love: buildLoveEditorial(p, bz, zw, loveModel, H),
      career: buildCareerEditorial(p, bz, zw, thesis, loveModel, extra || {}, H),
      wealth: buildWealthEditorial(p, bz, zw, thesis, loveModel, extra || {}, H),
      family: buildFamilyEditorial(p, bz, zw, thesis, loveModel, extra || {}, H),
      personality: buildPersonalityEditorial(p, bz, zw, thesis, loveModel, extra || {}, H),
      annual: buildAnnualEditorial(p, bz, zw, thesis, loveModel, extra || {}, H)
    };
  }

  const api = {
    VERSION: '19.0.0',
    inspectPalace,
    extractMonthStructure,
    buildLoveEditorial,
    buildCareerEditorial,
    buildWealthEditorial,
    buildFamilyEditorial,
    buildPersonalityEditorial,
    buildAnnualEditorial,
    buildAllSixScrollAnswers
  };

  global.SongScrollsEditorial = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
