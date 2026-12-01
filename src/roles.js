'use strict';

// Роли = смысл (`bg`, `fg`, `accent`, `syn.keyword`). Значения = ссылки на палитру
// либо производные от ролей (alpha/mix) — но никогда сырые hex.
//
// Обе темы описываются одним набором ролей; ui.js/syntax.js читают эти поля
// одинаково и не знают, светлая тема перед ними или тёмная.

const p = require('./palette');
const { alpha, mix } = require('./color');

const light = {
  // Нейтрали
  bg: p.lightNeutralBg,
  surfaceDeep: p.lightNeutralSurfaceDeep,
  surfaceRaised: p.lightNeutralSurfaceRaised,
  hover: p.lightNeutralHover,
  selected: p.lightNeutralSelected,
  lineHighlight: p.lightNeutralLineHighlight,
  border: p.lightNeutralBorder,
  borderStrong: p.lightNeutralBorderStrong,
  fg: p.lightNeutralFg,
  fgSecondary: p.lightNeutralFgSecondary,
  fgMuted: p.lightNeutralFgMuted,
  fgDisabled: p.lightNeutralFgDisabled,

  // Синтаксис
  syn: {
    ink: p.lightSynInk,
    punct: p.lightSynPunct,
    comment: p.lightSynComment,
    keyword: p.lightSynKeyword,
    tag: p.lightSynTag,
    type: p.lightSynType,
    string: p.lightSynString,
    attr: p.lightSynAttr,
    number: p.lightSynNumber,
  },

  // UI-акценты и статусы (4.3)
  accent: p.lightAccent,
  accentFg: p.lightAccentFg,
  accentSoft: p.lightAccentSoft,
  brand: p.lightBrand, // только декор: курсор, индикаторы вкладок/иконок
  error: p.lightError,
  warning: p.lightWarning,
  warningFg: p.lightWarningFg,
  success: p.lightSynString, // success = syn.string
  info: p.lightAccent, // info = accent

  // Производные значения, отличающиеся между темами (см. DECISIONS.md)
  shadow: alpha(p.lightNeutralFg, 0.12), // widget.shadow
  buttonHover: mix(p.lightAccent, p.lightNeutralFg, 0.85), // button.hoverBackground
  ansiBlack: p.lightNeutralFg, // 6.9: light ansiBlack = fg

  // Коэффициенты прозрачности (раздел 5) — правьте здесь
  opacity: {
    hover: 0.08,
    wordHighlight: 0.14,
    selectionHighlight: 0.16,
    find: 0.2,
    findActive: 0.35,
    diffText: 0.18,
    diffLine: 0.1,
    scroll: [0.12, 0.2, 0.28],
    ansiDim: 1.0, // light: ansiX = роль как есть (яркие не осветляем)
  },

  // Служебное значение (не роль цвета)
  transparent: p.transparent,
};

const dark = {
  // Нейтрали
  bg: p.darkNeutralBg,
  surfaceDeep: p.darkNeutralSurfaceDeep,
  surfaceRaised: p.darkNeutralSurfaceRaised,
  hover: p.darkNeutralHover,
  selected: p.darkNeutralSelected,
  lineHighlight: p.darkNeutralLineHighlight,
  border: p.darkNeutralBorder,
  borderStrong: p.darkNeutralBorderStrong,
  fg: p.darkNeutralFg,
  fgSecondary: p.darkNeutralFgSecondary,
  fgMuted: p.darkNeutralFgMuted,
  fgDisabled: p.darkNeutralFgDisabled,

  // Синтаксис
  syn: {
    ink: p.darkSynInk,
    punct: p.darkSynPunct,
    comment: p.darkSynComment,
    keyword: p.darkSynKeyword,
    tag: p.darkSynTag,
    type: p.darkSynType,
    string: p.darkSynString,
    attr: p.darkSynAttr,
    number: p.darkSynNumber,
  },

  // UI-акценты и статусы (4.3)
  accent: p.darkAccent,
  accentFg: p.darkAccentFg,
  accentSoft: p.darkAccentSoft,
  brand: p.darkBrand, // только декор
  error: p.darkError,
  warning: p.darkWarning,
  warningFg: p.darkWarningFg,
  success: p.darkSynString,
  info: p.darkAccent,

  // Производные значения, отличающиеся между темами (см. DECISIONS.md)
  shadow: p.shadowDark, // widget.shadow в тёмной теме
  buttonHover: mix(p.darkAccent, p.white, 0.88), // button.hoverBackground
  ansiBlack: p.darkNeutralBorderStrong, // 6.9: dark ansiBlack = borderStrong

  // Коэффициенты прозрачности (раздел 5) — правьте здесь
  opacity: {
    hover: 0.1,
    wordHighlight: 0.2,
    selectionHighlight: 0.22,
    find: 0.22,
    findActive: 0.38,
    diffText: 0.22,
    diffLine: 0.12,
    scroll: [0.14, 0.22, 0.3],
    ansiDim: 0.88, // dark: ansiX = mix(роль, bg, 0.88)
  },

  // Служебное значение (не роль цвета)
  transparent: p.transparent,
};

module.exports = { light, dark };
