'use strict';

// Валидатор: формат темы, запрет сырых hex вне палитры, целостность маппинга.
// Падает с ненулевым кодом при любом нарушении (раздел 10.2).

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const errors = [];
const fail = (msg) => errors.push(msg);

const HEX_RE = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;
const COLOR_VALUE_RE = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;

// Ключи, которые обязаны быть непрозрачными (раздел 5): фоны всплывающих элементов.
const OPAQUE_KEYS = [
  'editorWidget.background',
  'editorHoverWidget.background',
  'editorSuggestWidget.background',
  'menu.background',
  'quickInput.background',
  'dropdown.background',
  'dropdown.listBackground',
  'notifications.background',
  'peekViewEditor.background',
  'peekViewResult.background',
  'peekViewTitle.background',
  'debugToolBar.background',
  'input.background',
];

// Разрешённые «сырые» hex в маппингах — читаются из DECISIONS.md (маркер `allow-hex:`).
function readAllowList() {
  const doc = fs.readFileSync(path.join(ROOT, 'DECISIONS.md'), 'utf8');
  const allowed = new Set();
  for (const line of doc.split('\n')) {
    const m = line.match(/^\s*allow-hex:\s*(#[0-9a-fA-F]{3,8})\s*$/);
    if (m) allowed.add(m[1].toLowerCase());
  }
  return allowed;
}

// Все значения-цвета из ролей темы (для проверки foreground в tokenColors).
function collectRoleColors(value, out) {
  if (typeof value === 'string') {
    if (value.startsWith('#')) out.add(value.toLowerCase());
  } else if (Array.isArray(value)) {
    value.forEach((v) => collectRoleColors(v, out));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((v) => collectRoleColors(v, out));
  }
  return out;
}

function checkNoRawHex(file) {
  const allowed = readAllowList();
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const re = /#[0-9a-fA-F]{3,8}\b/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (!HEX_RE.test(m[0].toLowerCase()) || !allowed.has(m[0].toLowerCase())) {
      fail(`${file}: найден hex-литерал ${m[0]} (разрешено править только src/palette.js)`);
    }
  }
}

function checkColorsDuplicates(text, file) {
  const start = text.indexOf('"colors": {');
  const end = text.indexOf('"tokenColors": [');
  if (start === -1 || end === -1) return;
  const seen = new Set();
  for (const line of text.slice(start, end).split('\n')) {
    const m = line.match(/^ {4}"([^"]+)":/);
    if (!m) continue;
    if (seen.has(m[1])) fail(`${file}: дублирующийся ключ colors "${m[1]}"`);
    seen.add(m[1]);
  }
}

function checkTheme(meta, roles) {
  const file = `themes/${meta.file}`;
  const abs = path.join(ROOT, file);
  if (!fs.existsSync(abs)) {
    fail(`${file}: файл не найден`);
    return;
  }
  const text = fs.readFileSync(abs, 'utf8');

  let theme;
  try {
    theme = JSON.parse(text);
  } catch (e) {
    fail(`${file}: невалидный JSON (${e.message})`);
    return;
  }

  // Структура (7.1)
  if (typeof theme.name !== 'string' || theme.name.length === 0) fail(`${file}: нет поля name`);
  if (theme.type !== 'light' && theme.type !== 'dark') fail(`${file}: type должен быть light/dark`);
  if (!theme.colors || typeof theme.colors !== 'object') fail(`${file}: нет объекта colors`);
  if (!Array.isArray(theme.tokenColors)) fail(`${file}: нет массива tokenColors`);
  if (theme.semanticHighlighting !== true) fail(`${file}: semanticHighlighting должен быть true`);
  if (!theme.semanticTokenColors || typeof theme.semanticTokenColors !== 'object') {
    fail(`${file}: нет объекта semanticTokenColors`);
  }

  // Формат значений цветов
  for (const [key, value] of Object.entries(theme.colors || {})) {
    if (typeof value !== 'string' || !COLOR_VALUE_RE.test(value)) {
      fail(`${file}: colors["${key}"] = ${JSON.stringify(value)} не #rrggbb/#rrggbbaa`);
    }
  }

  // Непрозрачность всплывающих фонов
  for (const key of OPAQUE_KEYS) {
    const v = (theme.colors || {})[key];
    if (v === undefined) continue;
    if (v.length !== 7) fail(`${file}: "${key}" должен быть непрозрачным, а не ${v}`);
  }

  // Дубли ключей в colors
  checkColorsDuplicates(text, file);

  // tokenColors: только foreground/fontStyle, foreground — из ролей темы
  const roleColors = collectRoleColors(roles[meta.key], new Set());
  const ALLOWED_FG = new Set([...roleColors].map((c) => c.toLowerCase()));
  for (const entry of theme.tokenColors || []) {
    const settings = entry.settings || {};
    for (const k of Object.keys(settings)) {
      if (k !== 'foreground' && k !== 'fontStyle') {
        fail(`${file}: tokenColors["${entry.scope}"] использует "${k}" (только foreground/fontStyle)`);
      }
    }
    if (settings.foreground) {
      if (!COLOR_VALUE_RE.test(settings.foreground)) {
        fail(`${file}: tokenColors["${entry.scope}"].foreground = ${settings.foreground} не hex`);
      } else if (!ALLOWED_FG.has(settings.foreground.toLowerCase())) {
        fail(
          `${file}: токен "${entry.scope}" имеет цвет ${settings.foreground}, которого нет среди ролей темы`
        );
      }
    }
  }
}

function checkPackage() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const themes = (pkg.contributes && pkg.contributes.themes) || [];
  if (themes.length === 0) fail('package.json: нет contributes.themes');
  for (const t of themes) {
    const rel = t.path.replace(/^\.\//, '');
    if (!fs.existsSync(path.join(ROOT, rel))) {
      fail(`package.json: путь темы "${t.path}" не существует`);
    }
  }
}

function main() {
  const roles = require(path.join(ROOT, 'src/roles.js'));
  const { THEMES } = require(path.join(ROOT, 'src/build.js'));

  checkNoRawHex('src/ui.js');
  checkNoRawHex('src/syntax.js');
  for (const meta of THEMES) checkTheme(meta, roles);
  checkPackage();

  if (errors.length) {
    console.error('VALIDATE: FAILED');
    errors.forEach((e) => console.error('  - ' + e));
    process.exit(1);
  }
  console.log('VALIDATE: OK — формат, отсутствие сырых hex, целостность ролей проверены');
}

main();
