# Olena

Две согласованные темы для VS Code — светлая и тёмная — с лиловым подтоном и шестью тихими
акцентами, настроенными под HTML, CSS, Ruby, PHP и Python.

Screenshots: TBD

## Установка

Из `.vsix`:

1. Скачайте или соберите файл `olena-0.1.0.vsix` (`npm run package`).
2. В VS Code: *Extensions → `…` → Install from VSIX…*
3. Выберите тему: *Preferences: Color Theme → Olena Light / Olena Dark*.

Marketplace: TBD (расширение пока не опубликовано).

## Идея темы

- Тема — это **пара**: одни и те же роли цветов и оттенки, отличается только светлота.
  Единственное осознанное исключение по оттенку — `attr` (янтарный в тёмной теме).
- Все нейтральные цвета имеют **фиолетовый подтон** (hue ≈ 305°). «Чужих» серых нет.
- Шесть цветных ролей синтаксиса имеют почти одинаковую светлоту — ни одна не «кричит».
  Частые токены (переменные, пунктуация) — тихие.

| Роль | Что это | Light | Dark |
|---|---|---|---|
| `syn.ink` | переменные, обычный код | `#001224` | `#ece8f3` |
| `syn.punct` | пунктуация, операторы, скобки | `#6a6478` | `#a199b3` |
| `syn.comment` | комментарии (курсив) | `#857e92` | `#7f7793` |
| `syn.keyword` | ключевые слова, storage, at-rules, псевдоклассы | `#7a34bf` | `#dc90fa` |
| `syn.tag` | теги, функции, методы, элементные селекторы | `#2061c2` | `#7fb6fe` |
| `syn.type` | типы, классы, свойства, namespace | `#0a7389` | `#43bcd6` |
| `syn.string` | строки | `#2b7d3b` | `#79be7c` |
| `syn.attr` | атрибуты HTML, классы/id CSS, custom properties, декораторы | `#b4540a` | `#f4a147` |
| `syn.number` | числа, константы, символы Ruby, цвета/единицы CSS, `&nbsp;` | `#c4204a` | `#fe8c9a` |

## Рекомендуемые настройки

Тема **не** управляет шрифтом и не меняет ваши настройки. Чтобы получить задуманный вид,
добавьте в `settings.json`:

```json
{
  "editor.fontFamily": "'JetBrains Mono', monospace",
  "editor.fontWeight": "600",
  "editor.semanticHighlighting.enabled": true,
  "editor.bracketPairColorization.enabled": true,
  "editor.guides.bracketPairs": "active"
}
```

Вес 600 увеличивает визуальный контраст на светлом фоне; тема рассчитана под него, но корректно
работает и с обычным весом. `semanticHighlighting` нужен, чтобы языковые серверы не перекрашивали
тему своими значениями.

## Что зависит от языкового сервера

Палитра рисовалась по идеализированному превью. На практике часть токенов зависит от грамматики и
языкового сервера:

- **Ruby**: TextMate-грамматика окрашивает имена методов только в определениях (`def`) и для известных
  kernel-функций. Окраска вызовов вроде `.blank?` появится **только** при включённых semantic tokens
  (например, `ruby-lsp`). Это не баг темы.
- **PHP**: свойства и методы вызовов окрашиваются по-разному в зависимости от сервера
  (`intelephense` / `phpactor`).
- **Python**: вызовы функций без Pylance берут цвет из `meta.function-call.generic.python`; с Pylance —
  из semantic tokens.

Тема реализует таблицы scope → роль из спецификации и не пытается «лечить» это хаками
(регулярками по идентификаторам и т.п.).

## Разработка

### Структура

```
src/
  palette.js   # ЕДИНСТВЕННОЕ место с hex-значениями
  roles.js     # роли для light/dark + коэффициенты opacity
  color.js     # helpers: alpha, mix, contrast
  ui.js        # роли -> ключи "colors"
  syntax.js    # роли -> tokenColors + semanticTokenColors
  build.js     # сборка -> themes/*.json
scripts/
  validate.js       # формат + запрет сырых hex вне палитры
  check-contrast.js # отчёт по контрасту
  preview.js        # HTML-превью через shiki
themes/            # генерируется, коммитится
samples/           # примеры кода
```

`themes/*.json` генерируются из `src/` и руками не правятся. Чтобы изменить цвет — правьте
`src/palette.js` (значения) или `src/roles.js` (роли, коэффициенты прозрачности), затем:

```
npm install       # один раз: shiki + @vscode/vsce (только для preview/package)
npm run check     # build + validate + contrast
npm run preview   # HTML-превью в preview/
```

### Ручной чек-лист

1. Откройте папку в VS Code, нажмите **F5** (Extension Development Host).
2. Выберите тему: *Preferences: Color Theme → Olena Light / Olena Dark*.
3. Откройте `samples/*` (HTML, CSS, Ruby, PHP, Python) и проверьте цвета.
4. Проверьте: Explorer, Search, Git (изменения, diff), терминал (`ls --color`, `git status`),
   Problems, Quick Open (Ctrl/Cmd+P), подсказки (Ctrl+Space), поиск (Ctrl/Cmd+F), хлебные крошки,
   всплывающие уведомления.
5. Инспектируйте токены: *Developer: Inspect Editor Tokens and Scopes*.

## Лицензия

MIT. См. [LICENSE](./LICENSE).
