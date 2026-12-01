'use strict';

// ЕДИНСТВЕННОЕ место в проекте с hex-значениями.
// Ни ui.js, ни syntax.js, ни roles.js не содержат hex-литералов — только ссылки сюда.
//
// Меняете цвет здесь → меняется вся тема согласованно.
// Значения зафиксированы спецификацией (раздел 4); «улучшать» их нельзя.

module.exports = {
  // ── Нейтрали (лиловый подтон, hue ≈ 305°) ────────────────────────────────
  lightNeutralBg: '#f9f7fa',
  lightNeutralSurfaceDeep: '#f1edf4',
  lightNeutralSurfaceRaised: '#fdfcfe',
  lightNeutralHover: '#ece6f1',
  lightNeutralSelected: '#e7dcf2',
  lightNeutralLineHighlight: '#f5f2f7',
  lightNeutralBorder: '#e1dce6',
  lightNeutralBorderStrong: '#d0c9d8',
  lightNeutralFg: '#001224',
  lightNeutralFgSecondary: '#5e5a6b',
  lightNeutralFgMuted: '#857e92',
  lightNeutralFgDisabled: '#9a93a6',

  darkNeutralBg: '#2b2636',
  darkNeutralSurfaceDeep: '#231f2d',
  darkNeutralSurfaceRaised: '#342e41',
  darkNeutralHover: '#3a3348',
  darkNeutralSelected: '#463c5c',
  darkNeutralLineHighlight: '#322c3f',
  darkNeutralBorder: '#3d3650',
  darkNeutralBorderStrong: '#4d4562',
  darkNeutralFg: '#ece8f3',
  darkNeutralFgSecondary: '#a199b3',
  darkNeutralFgMuted: '#7f7793',
  darkNeutralFgDisabled: '#5f576f',

  // ── Синтаксис: шесть оттенков + нейтральные ──────────────────────────────
  lightSynInk: '#001224',
  lightSynPunct: '#6a6478',
  lightSynComment: '#857e92',
  lightSynKeyword: '#7a34bf',
  lightSynTag: '#2061c2',
  lightSynType: '#0a7389',
  lightSynString: '#2b7d3b',
  lightSynAttr: '#b4540a',
  lightSynNumber: '#c4204a',

  darkSynInk: '#ece8f3',
  darkSynPunct: '#a199b3',
  darkSynComment: '#7f7793',
  darkSynKeyword: '#dc90fa',
  darkSynTag: '#7fb6fe',
  darkSynType: '#43bcd6',
  darkSynString: '#79be7c',
  darkSynAttr: '#f4a147',
  darkSynNumber: '#fe8c9a',

  // ── UI-акценты и статусы ─────────────────────────────────────────────────
  lightAccent: '#2061c2',
  lightAccentFg: '#ffffff',
  lightAccentSoft: '#dfeafb',
  lightBrand: '#e03337',
  lightError: '#c61022',
  lightWarning: '#a75d00',
  lightWarningFg: '#ffffff',

  darkAccent: '#5b9dff',
  darkAccentFg: '#001224',
  darkAccentSoft: '#364062', // = mix(accent, bg, 0.22), значение из таблицы 4.3
  darkBrand: '#e4827a',
  darkError: '#ff7a85',
  darkWarning: '#f7a33b',
  darkWarningFg: '#231f2d',

  // ── Служебные (прозрачность / белый / тень) ──────────────────────────────
  transparent: '#00000000',
  shadowDark: '#00000066',
  white: '#ffffff',
};
