'use strict';

// Отчёт по контрасту (WCAG 2.x). Жёсткие пороги из 10.5 роняют проверку,
// допускаемые предупреждения печатаются и не роняют (см. 10.5 и DECISIONS.md).

const roles = require('../src/roles');
const { contrast } = require('../src/color');

const results = [];
let hardFailures = 0;

// mode: 'hard' — падение при value < threshold; 'warn' — предупреждение; 'info' — без порога.
function add(theme, check, fg, bg, threshold, mode, expected) {
  const value = contrast(fg, bg);
  const ok = mode === 'info' ? true : value >= threshold;
  if (mode === 'hard' && !ok) hardFailures += 1;
  results.push({ theme, check, value, threshold, mode, ok, expected });
}

// Ожидаемые значения из таблицы 4.2 — только для справки (допуск ±0.05).
const EXPECTED_BG = {
  ink: [17.7, 12.1],
  punct: [5.3, 5.4],
  comment: [3.7, 3.5],
  keyword: [6.4, 6.6],
  tag: [5.6, 7.0],
  type: [5.2, 6.6],
  string: [4.8, 6.6],
  attr: [4.7, 7.0],
  number: [5.4, 6.6],
};
const SYN = ['ink', 'punct', 'comment', 'keyword', 'tag', 'type', 'string', 'attr', 'number'];

function run(theme, r) {
  const t = theme === 'light' ? 0 : 1;

  // Синтаксис на bg — жёстко ≥ 4.5, кроме comment (≥ 3.4)
  for (const name of SYN) {
    const threshold = name === 'comment' ? 3.4 : 4.5;
    add(theme, `syn.${name} on bg`, r.syn[name], r.bg, threshold, 'hard', EXPECTED_BG[name][t]);
  }
  // Синтаксис на selected — предупреждение, если ниже 3.8
  for (const name of SYN) {
    add(theme, `syn.${name} on selected`, r.syn[name], r.selected, 3.8, 'warn');
  }

  // fg на фонах — жёстко ≥ 7
  for (const bgName of ['bg', 'surfaceDeep', 'surfaceRaised', 'selected']) {
    add(theme, `fg on ${bgName}`, r.fg, r[bgName], 7, 'hard');
  }
  // fgSecondary — жёстко ≥ 4.5
  for (const bgName of ['bg', 'surfaceDeep']) {
    add(theme, `fgSecondary on ${bgName}`, r.fgSecondary, r[bgName], 4.5, 'hard');
  }

  // Текст на акцентах — жёстко ≥ 4.5
  add(theme, 'accentFg on accent', r.accentFg, r.accent, 4.5, 'hard');
  add(theme, 'warningFg on warning', r.warningFg, r.warning, 4.5, 'hard');

  // error — жёстко ≥ 4.5
  add(theme, 'error on bg', r.error, r.bg, 4.5, 'hard');
  add(theme, 'error on surfaceRaised', r.error, r.surfaceRaised, 4.5, 'hard');

  // brand (декор) — жёстко ≥ 3.0
  add(theme, 'brand on bg', r.brand, r.bg, 3, 'hard');
  add(theme, 'brand on surfaceDeep', r.brand, r.surfaceDeep, 3, 'hard');

  // Допускаемые предупреждения без порога (10.5)
  add(theme, 'warning on surfaceDeep (info)', r.warning, r.surfaceDeep, 0, 'info');
  add(theme, 'fgMuted on bg (info, не нормируется)', r.fgMuted, r.bg, 0, 'info');
  add(theme, 'fgDisabled on bg (info, не нормируется)', r.fgDisabled, r.bg, 0, 'info');
}

run('light', roles.light);
run('dark', roles.dark);

// ── Печать ────────────────────────────────────────────────────────────────
const W = 42;
console.log('CONTRAST REPORT (WCAG 2.x)');
console.log(
  'theme   ' + 'check'.padEnd(W) + 'value'.padStart(7) + 'thr'.padStart(7) + '  status'
);
console.log('-'.repeat(72));
for (const row of results) {
  let status = 'ok';
  if (row.mode === 'hard') status = row.ok ? 'ok' : 'FAIL';
  else if (row.mode === 'warn') status = row.ok ? 'ok' : 'warn';
  else status = 'info';
  let extra = '';
  if (row.expected !== undefined) {
    const diff = Math.abs(row.value - row.expected);
    extra = `  (spec ${row.expected.toFixed(1)}, diff ${diff.toFixed(2)})`;
    if (diff > 0.05) status = status === 'FAIL' ? 'FAIL' : 'warn';
  }
  console.log(
    row.theme.padEnd(8) +
      row.check.padEnd(W) +
      row.value.toFixed(2).padStart(7) +
      (row.mode === 'hard' ? row.threshold.toFixed(1) : '—').padStart(7) +
      '  ' +
      status +
      extra
  );
}
console.log('-'.repeat(72));

const warns = results.filter((r) => r.mode === 'warn' && !r.ok);
if (warns.length) {
  console.log(`Предупреждения (не роняют проверку): ${warns.length}`);
  for (const w of warns) console.log(`  - ${w.theme}: ${w.check} = ${w.value.toFixed(2)}`);
}

if (hardFailures > 0) {
  console.error(`\nCONTRAST: FAILED — нарушено жёстких порогов: ${hardFailures}`);
  process.exit(1);
}
console.log('\nCONTRAST: OK — все жёсткие пороги соблюдены');
