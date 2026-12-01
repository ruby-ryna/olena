# DECISIONS

Журнал решений, принятых в неоднозначных местах ТЗ. Одна-две строки на пункт.
Формат приоритетов при конфликте: **раздел 4 (значения) > разделы 6–7 (маппинг) > общие практики**.

## Разрешённые «сырые» hex в маппингах

Список читает `scripts/validate.js`. Строка формата `allow-hex: #rrggbb[aa]`.
Намеренно пуст: все hex (включая `#00000000`, `#00000066`, `#ffffff`) вынесены в `src/palette.js`,
поэтому в `src/ui.js` и `src/syntax.js` нет ни одного hex-литерала.

<!-- allow-hex: -->

## Палитра и производные цвета

- `#00000000` (прозрачный) — вынесен в палитру как `transparent`; используется для `editor.lineHighlightBorder`,
  `editorOverviewRuler.border`, `scrollbar.shadow`.
- `#00000066` (`widget.shadow` в тёмной теме) — вынесен в палитру как `shadowDark`, чтобы не держать литерал в `ui.js`.
- `#ffffff` (для `mix(accent, #ffffff, 0.88)` в тёмной кнопке) — вынесен в палитру как `white`.
- `accentSoft` (dark): в таблице 4.3 задан как `mix(accent, bg, 0.22)`, её результат там же указан как `#364062`;
  в палитру записан именно `#364062` — палитра остаётся единственным местом с hex, `roles.js` не считает mix.
- `opacity.wordHighlight` / `opacity.selectionHighlight`: строка «подсветка слова / выделения того же слова» (0.14 / 0.16 и 0.20 / 0.22)
  прочитана слева направо: первое — `wordHighlight`, второе — `selectionHighlight`. `wordHighlightStrong = wordHighlight + 0.08` (6.2).

## Различия light/dark, вынесенные в роли (чтобы `ui.js` был один на обе темы)

- `widget.shadow`: light = `alpha(fg, 0.12)`, dark = `#00000066` → роль `shadow` (в light вычисляется, в dark — из палитры).
- `button.hoverBackground`: light = `mix(accent, fg, 0.85)`, dark = `mix(accent, white, 0.88)` → роль `buttonHover`.
- ANSI: по правилу 6.9 «dim»-вариант в light равен роли как есть, в dark — `mix(роль, bg, 0.88)`;
  реализовано через `opacity.ansiDim` (light `1.0`, dark `0.88`) и `mix(role, bg, ansiDim)` — `ui.js` одинаков для обеих тем.
- ANSI `black`: light = `fg`, dark = `borderStrong` → роль `ansiBlack`.

## Scope-маппинг (раздел 7.3) — уточнения

- `punctuation.definition.tag` оставлен в `syn.punct`, как написано в 7.3 (хотя в HTML это `<>`/`</`;
  исключение сделано только для базовых строк / комментариев / констант).
- `punctuation.definition.keyword` → `syn.keyword` живёт в правиле keyword, которое стоит ниже общего `punctuation`;
  специфичность + порядок дают верный результат.
- Порядок правил: общие `syn.punct` → исключения (comment/string/number/keyword-операторы) → comment → keyword → tag → type →
  string → attr → number → ink → markup → errors. Внутри «возврата смысла» (ink/type) правила стоят ниже «общих», как требует 7.2.
- `meta.embedded` в правиле `syn.ink` присутствует, но он специфичнее только для самого встраиваемого блока;
  более глубокие scope (например, `entity.name.tag.css`) выигрывают за счёт большей специфичности.

## Прочее

- Жёсткие пороги контраста из 10.5 выполняются без изменения палитры; предупреждения (warning на surfaceDeep,
  syn на selected в light, fgMuted/fgDisabled) печатаются в отчёте и не роняют проверку — как разрешено в 10.5.
- Скрипт `preview.js` зависит от `shiki`; при отсутствии пакета печатает честное сообщение и завершается с кодом 0
  (превью — вспомогательный артефакт, см. 10.4 и 13).
