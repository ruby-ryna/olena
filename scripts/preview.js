'use strict';

// Превью через shiki: рендер samples/* обеими темами в preview/index.html
// + отчёт preview/scopes-report.md о токенах, оставшихся цветом ink.
// Если shiki недоступен (нет сети/пакета) — честно сообщаем и выходим с кодом 0 (10.4).

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'preview');

const SAMPLES = [
  { file: 'sample.html', lang: 'html' },
  { file: 'sample.css', lang: 'css' },
  { file: 'sample.rb', lang: 'ruby' },
  { file: 'sample.php', lang: 'php' },
  { file: 'sample.py', lang: 'python' },
  { file: 'sample.js', lang: 'javascript' },
  { file: 'sample.ts', lang: 'typescript' },
  { file: 'sample.json', lang: 'json' },
  { file: 'sample.yml', lang: 'yaml' },
  { file: 'sample.md', lang: 'markdown' },
  { file: 'sample.sh', lang: 'shellscript' },
];

const THEMES = [
  { key: 'light', label: 'Olena Light', file: 'olena-light-color-theme.json' },
  { key: 'dark', label: 'Olena Dark', file: 'olena-dark-color-theme.json' },
];

// Скоупы, которые по таблице 7.3 обязаны быть окрашены кем-то, кроме ink.
const MUST_BE_COLORED = [
  'keyword',
  'storage',
  'comment',
  'string',
  'constant.numeric',
  'constant.language',
  'constant.other.symbol',
  'keyword.other.unit',
  'entity.name.function',
  'entity.name.tag',
  'entity.name.type',
  'entity.name.class',
  'entity.name.namespace',
  'entity.other.attribute-name',
  'entity.other.inherited-class',
  'support.function',
  'support.class',
  'support.type',
  'support.type.property-name',
  'variable.other.property',
  'meta.object-literal.key',
  'markup.heading',
];

const matches = (scope, prefix) => scope === prefix || scope.startsWith(prefix + '.');

function readSample(file) {
  return fs.readFileSync(path.join(ROOT, 'samples', file), 'utf8');
}

function loadThemes() {
  return THEMES.map((meta) => {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'themes', meta.file), 'utf8'));
    // shiki ждёт bg/fg на верхнем уровне — берём их из colors темы.
    const theme = {
      ...raw,
      bg: raw.colors['editor.background'],
      fg: raw.colors['editor.foreground'],
    };
    return { meta, raw, theme };
  });
}

function lastScope(token) {
  const ex = token.explanation;
  if (!ex || ex.length === 0) return null;
  const last = ex[ex.length - 1];
  const scopes = last && last.scopes ? last.scopes : [];
  if (scopes.length === 0) return null;
  const s = scopes[scopes.length - 1];
  return typeof s === 'string' ? s : s.scopeName;
}

function buildHtml(blocks) {
  const css = `
    body { margin: 0; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    h1 { font-size: 18px; }
    h2 { font-size: 14px; margin: 28px 0 8px; }
    .theme { border-radius: 10px; overflow: hidden; margin-bottom: 14px; border: 1px solid #8883; }
    .theme__label { font-size: 12px; padding: 6px 12px; opacity: 0.75; }
    pre.shiki { margin: 0; padding: 16px; overflow: auto; font-family: 'JetBrains Mono', monospace; font-weight: 600; font-size: 13px; line-height: 1.55; }
  `;
  const sections = blocks
    .map((b) => {
      const themes = b.byTheme
        .map(
          (t) =>
            `<section class="theme">` +
            `<div class="theme__label" style="background:${t.bg}">${t.label}</div>` +
            `${t.html}</section>`
        )
        .join('\n');
      return `<h2>${b.file} (${b.lang})</h2>\n${themes}`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<title>Olena — preview</title>
<style>${css}</style>
</head>
<body>
<h1>Olena — статическое превью (shiki)</h1>
${sections}
</body>
</html>
`;
}

async function main() {
  let shiki;
  try {
    shiki = await import('shiki');
  } catch (err) {
    console.log('PREVIEW: shiki недоступен, превью пропущено.');
    console.log('         Установите зависимости: npm install (devDependency "shiki").');
    return;
  }

  const { createHighlighter } = shiki;
  const loaded = loadThemes();
  const langs = [...new Set(SAMPLES.map((s) => s.lang))];
  const highlighter = await createHighlighter({
    themes: loaded.map((l) => l.theme),
    langs,
  });

  fs.mkdirSync(OUT_DIR, { recursive: true });

  // index.html
  const blocks = [];
  for (const { file, lang } of SAMPLES) {
    const code = readSample(file);
    const byTheme = loaded.map((l) => ({
      label: l.meta.label,
      bg: l.raw.colors['editor.background'],
      html: highlighter.codeToHtml(code, { lang, theme: l.meta.label }),
    }));
    blocks.push({ file, lang, byTheme });
  }
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), buildHtml(blocks), 'utf8');

  // scopes-report.md (10.4)
  const report = [];
  for (const l of loaded) {
    const ink = l.raw.colors['editor.foreground'].toLowerCase();
    const misses = new Set();
    for (const { file, lang } of SAMPLES) {
      const code = readSample(file);
      const { tokens } = highlighter.codeToTokens(code, {
        lang,
        theme: l.meta.label,
        includeExplanation: true,
      });
      tokens.forEach((line, i) => {
        for (const t of line) {
          if (!t.content.trim()) continue;
          if ((t.color || '').toLowerCase() !== ink) continue;
          const deep = lastScope(t);
          if (!deep) continue;
          if (MUST_BE_COLORED.some((p) => matches(deep, p))) {
            misses.add(`- \`${file}\` L${i + 1}: \`${t.content.trim()}\` — scope \`${deep}\``);
          }
        }
      });
    }
    report.push(
      `## ${l.meta.label}\n\n` +
        (misses.size
          ? [...misses].join('\n')
          : '_Нет: все токены, которые по таблице 7.3 должны быть окрашены, получили роль._')
    );
  }
  const md =
    `# scopes-report\n\n` +
    `Токены, оставшиеся цветом \`ink\` (по умолчанию), хотя по смыслу таблицы 7.3 должны быть окрашены.\n` +
    `Это подсказка для поиска недостающих scope; исправлять — только по правилам роли. Речь о токенах,\n` +
    `чей самый глубокий scope совпал с ожидаемым, но цвет остался ink.\n\n` +
    report.join('\n\n') +
    `\n`;
  fs.writeFileSync(path.join(OUT_DIR, 'scopes-report.md'), md, 'utf8');

  console.log('PREVIEW: OK — preview/index.html, preview/scopes-report.md');
}

main().catch((err) => {
  console.error('PREVIEW: ошибка —', err && err.message ? err.message : err);
  process.exit(1);
});
