'use strict';

// Цветовые helpers. Единственное место, где допустимы hex-литералы внутри helper-ов —
// см. DECISIONS.md. В маппингах (ui.js/syntax.js) сырых hex быть не должно.

const HEX2 = (n) => n.toString(16).padStart(2, '0');

/** Разобрать `#rrggbb` или `#rrggbbaa` в { r, g, b, a }; a — доля 0..1. */
function parse(hex) {
  const h = String(hex).replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
    a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
  };
}

/** `alpha(hex, a)` → `#rrggbbaa`. Существующая альфа у hex отбрасывается. */
function alpha(hex, a) {
  const { r, g, b } = parse(hex);
  const A = Math.round(Math.max(0, Math.min(1, a)) * 255);
  return '#' + HEX2(r) + HEX2(g) + HEX2(b) + HEX2(A);
}

/** `mix(a, b, t)` → `#rrggbb`, линейно в sRGB, `t` — доля `a` (0 → b, 1 → a). */
function mix(a, b, t) {
  const A = parse(a);
  const B = parse(b);
  const r = Math.round(A.r * t + B.r * (1 - t));
  const g = Math.round(A.g * t + B.g * (1 - t));
  const bl = Math.round(A.b * t + B.b * (1 - t));
  return '#' + HEX2(r) + HEX2(g) + HEX2(bl);
}

/** Относительная яркость WCAG 2.x для непрозрачного цвета. */
function luminance({ r, g, b }) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Показать `a` поверх фона `b` (учёт альфы `a`). */
function compositeOver(a, b) {
  if (a.a >= 1) return a;
  const B = parse(b);
  return {
    r: Math.round(a.r * a.a + B.r * (1 - a.a)),
    g: Math.round(a.g * a.a + B.g * (1 - a.a)),
    b: Math.round(a.b * a.a + B.b * (1 - a.a)),
    a: 1,
  };
}

/** `contrast(a, b)` — коэффициент контраста WCAG 2.x (полупрозрачный `a` накладывается на `b`). */
function contrast(a, b) {
  const A = compositeOver(parse(a), b);
  const B = parse(b);
  const la = luminance(A);
  const lb = luminance(B);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

module.exports = { alpha, mix, contrast, parse };
