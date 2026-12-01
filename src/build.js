'use strict';

// Сборка: roles -> ui/syntax -> themes/*.json. Идемпотентно, детерминированно.
// JSON с отступом 2 пробела, перевод строки в конце файла.

const fs = require('fs');
const path = require('path');

const roles = require('./roles');
const buildColors = require('./ui');
const buildSyntax = require('./syntax');

const THEMES = [
  { key: 'light', name: 'Olena Light', type: 'light', file: 'olena-light-color-theme.json' },
  { key: 'dark', name: 'Olena Dark', type: 'dark', file: 'olena-dark-color-theme.json' },
];

const OUT_DIR = path.join(__dirname, '..', 'themes');

function buildTheme(meta) {
  const r = roles[meta.key];
  const { tokenColors, semanticTokenColors } = buildSyntax(r);
  return {
    $schema: 'vscode://schemas/color-theme',
    name: meta.name,
    type: meta.type,
    semanticHighlighting: true,
    semanticTokenColors,
    colors: buildColors(r),
    tokenColors,
  };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const meta of THEMES) {
    const theme = buildTheme(meta);
    const json = JSON.stringify(theme, null, 2) + '\n';
    fs.writeFileSync(path.join(OUT_DIR, meta.file), json, 'utf8');
    console.log(`built themes/${meta.file}`);
  }
}

if (require.main === module) main();

module.exports = { THEMES, OUT_DIR, buildTheme };
