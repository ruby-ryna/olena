'use strict';

// Роли одной темы -> tokenColors (таблица 7.3) и semanticTokenColors (7.4).
// Порядок правил: общие сверху, частные снизу (при равной специфичности побеждает нижнее).
// Только foreground и fontStyle. Значения foreground — исключительно роли syn.* (или
// error/fg/fgMuted/accent, где это указано в 7.3).

module.exports = function buildSyntax(r) {
  const s = r.syn;
  const tokenColors = [];
  const push = (scope, foreground, fontStyle) => {
    const settings = {};
    if (foreground) settings.foreground = foreground;
    if (fontStyle) settings.fontStyle = fontStyle;
    tokenColors.push({ scope, settings });
  };

  // ── syn.punct: общее правило (ставится раньше частных) ────────────────────
  push(
    [
      'punctuation',
      'meta.brace',
      'meta.delimiter',
      'keyword.operator', // =, &&, ->, =>, ::, |
      'punctuation.separator',
      'punctuation.terminator',
      'punctuation.accessor',
      'punctuation.definition.tag',
      'punctuation.section.embedded', // #{ } в Ruby, { } в f-строках
    ],
    s.punct
  );

  // ── syn.comment (курсив) ─────────────────────────────────────────────────
  push(
    ['comment', 'comment.block.documentation', 'punctuation.definition.comment'],
    s.comment,
    'italic'
  );

  // ── syn.keyword ──────────────────────────────────────────────────────────
  push(
    [
      'keyword',
      'keyword.control',
      'keyword.other',
      'storage',
      'storage.type', // const/let/function; примитивы перебивает правило type ниже
      'storage.modifier',
      'keyword.control.import',
      'keyword.control.at-rule',
      'keyword.control.untitled',
      'entity.other.attribute-name.pseudo-class',
      'entity.other.attribute-name.pseudo-element',
      'meta.at-rule',
      'meta.preprocessor',
      'punctuation.definition.keyword',
      'variable.language', // self/this перебивает правило ink ниже
      'meta.tag.metadata.doctype entity.name.tag',
      'meta.tag.sgml.doctype',
      'keyword.other.doctype',
      'entity.name.tag.doctype',
      // словесные операторы — исключение из punct
      'keyword.operator.logical.python',
      'keyword.operator.new',
      'keyword.operator.expression',
      'keyword.operator.wordlike',
      'keyword.operator.word',
    ],
    s.keyword
  );

  // ── syn.tag (теги и функции) ─────────────────────────────────────────────
  push(
    [
      'entity.name.tag', // HTML-теги, элементные селекторы CSS
      'entity.name.function',
      'support.function',
      'meta.function-call entity.name.function',
      'meta.function-call.generic',
      'support.function.builtin',
      'support.function.kernel',
      'support.function.magic',
      'support.function.misc.css', // var(), rgb()
      'keyword.other.special-method', // Ruby: puts, require, attr_accessor
    ],
    s.tag
  );

  // ── syn.type (типы, классы, свойства) ────────────────────────────────────
  push(
    [
      'entity.name.type',
      'entity.name.class',
      'entity.name.namespace',
      'entity.name.type.namespace',
      'entity.name.type.module',
      'entity.other.inherited-class',
      'support.class',
      'support.type',
      'support.type.property-name', // CSS/JSON свойства
      'meta.property-name',
      'variable.other.property',
      'variable.other.object.property',
      'meta.object-literal.key',
      'support.variable.property',
      'support.other.namespace',
      'storage.type.primitive', // int, string в PHP/TS
      'keyword.type',
      'constant.character.escape',
      'entity.name.tag.yaml', // исключение из tag: ключи YAML = как ключи JSON
    ],
    s.type
  );

  // ── syn.string ───────────────────────────────────────────────────────────
  push(
    [
      'string',
      'string.quoted',
      'string.template',
      'string.regexp',
      'string.quoted.docstring',
      'punctuation.definition.string',
      'markup.inserted',
    ],
    s.string
  );

  // ── syn.attr ─────────────────────────────────────────────────────────────
  push(
    [
      'entity.other.attribute-name', // атрибуты HTML
      'entity.other.attribute-name.class.css',
      'entity.other.attribute-name.id.css',
      'support.type.custom-property.name',
      'variable.css',
      'variable.argument.css',
      'entity.name.function.decorator',
      'meta.function.decorator',
      'punctuation.definition.decorator',
      'meta.decorator',
      'storage.type.annotation',
    ],
    s.attr
  );

  // ── syn.number ───────────────────────────────────────────────────────────
  push(
    [
      'constant.numeric',
      'constant.language', // true/false/null/None/nil
      'constant.other.symbol', // символы Ruby
      'constant.other.color',
      'constant.other.color.rgb-value',
      'keyword.other.unit', // px, em, %
      'support.constant',
      'support.constant.color',
      'constant.character.entity', // &nbsp;
      'constant.other',
      'variable.other.constant',
      'punctuation.definition.constant', // : перед символом Ruby
    ],
    s.number
  );

  // ── syn.ink: возврат «тихого» цвета ──────────────────────────────────────
  push(
    [
      'variable',
      'variable.other.readwrite',
      'variable.parameter',
      'meta.embedded',
      'source.ruby.embedded',
      'meta.template.expression',
      'support.constant.property-value', // CSS-слова flex/none/center
      'variable.language.self',
      'variable.language.this',
    ],
    s.ink
  );

  // ── Markdown / разметка ──────────────────────────────────────────────────
  push(['markup.heading', 'entity.name.section'], s.tag, 'bold');
  push(['markup.bold'], r.fg, 'bold');
  push(['markup.italic'], r.fg, 'italic');
  push(['markup.strikethrough'], r.fgMuted, 'strikethrough');
  push(['markup.inline.raw', 'markup.fenced_code.block'], s.type);
  push(['fenced_code.block.language', 'markup.raw.block'], s.attr);
  push(['markup.underline.link', 'string.other.link'], r.accent, 'underline');
  push(['markup.quote'], s.comment, 'italic');
  push(
    ['punctuation.definition.list.begin.markdown', 'beginning.punctuation.definition.list'],
    s.attr
  );
  push(['markup.deleted'], r.error);
  push(['markup.changed'], r.warning);
  push(['meta.separator'], r.fgMuted);

  // ── Ошибки ───────────────────────────────────────────────────────────────
  push(['invalid', 'invalid.illegal'], r.error);
  push(['invalid.deprecated'], r.warning);

  // ── Semantic tokens (7.4): те же роли, чтобы LSP не перекрашивал тему ────
  const semanticTokenColors = {
    class: s.type,
    interface: s.type,
    enum: s.type,
    struct: s.type,
    typeParameter: s.type,
    type: s.type,
    namespace: s.type,
    property: s.type,
    function: s.tag,
    method: s.tag,
    variable: s.ink,
    parameter: s.ink,
    selfParameter: s.ink,
    enumMember: s.number,
    keyword: s.keyword,
    modifier: s.keyword,
    string: s.string,
    number: s.number,
    comment: { foreground: s.comment, fontStyle: 'italic' },
    regexp: s.string,
    operator: s.punct,
    decorator: s.attr,
    macro: s.attr,
    '*.deprecated': { fontStyle: 'strikethrough' },
  };

  return { tokenColors, semanticTokenColors };
};
