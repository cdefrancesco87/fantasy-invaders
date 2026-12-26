// The two languages: same texts in both, and the page's buttons are read aloud in the chosen one
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

/** The elements of the page that carry a spoken label: { id, label (data-label), aria } */
const labelled = [...page.matchAll(/<(?:button|nav)\b[^>]*>/g)].map(([tag]) => ({
  id: tag.match(/id="([^"]+)"/)?.[1],
  label: tag.match(/data-label="([^"]+)"/)?.[1],
  aria: tag.match(/aria-label="([^"]+)"/)?.[1],
}));

/** i18n.js with a fake page made of those elements; lang: the language saved earlier */
function loadTexts(lang) {
  const elements = labelled.map((o) => ({ ...o, attributes: {}, dataset: { label: o.label } }));
  for (const el of elements) el.setAttribute = (name, value) => (el.attributes[name] = value);
  const ctx = vm.createContext({
    navigator: { language: 'it-IT' },
    loadText: () => lang,
    save() {},
    document: {
      documentElement: {},
      querySelectorAll: (selector) => (selector === '[data-label]' ? elements.filter((el) => el.label) : []),
    },
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/core/i18n.js'), 'utf8'), ctx);
  const run = (code) => vm.runInContext(code, ctx);
  return { run, elements };
}

test('Italian and English have the same texts', () => {
  const { run } = loadTexts('it');
  const keys = (lang) => JSON.parse(run(`JSON.stringify(Object.keys(TEXTS.${lang}).sort())`));
  assert.deepStrictEqual(keys('it'), keys('en'));
  assert.deepStrictEqual(
    JSON.parse(run('JSON.stringify(Object.keys(TEXTS.it.labels).sort())')),
    JSON.parse(run('JSON.stringify(Object.keys(TEXTS.en.labels).sort())')),
  );
});

test('every button with a spoken label takes it from the texts', () => {
  const { run } = loadTexts('it');
  for (const { id, label, aria } of labelled.filter((o) => o.aria || o.label)) {
    assert.ok(label, `${id} has no data-label`);
    assert.strictEqual(run(`typeof TEXTS.it.labels[${JSON.stringify(label)}]`), 'string', `${id}: ${label}`);
    assert.strictEqual(
      aria,
      run(`TEXTS.en.labels[${JSON.stringify(label)}]`),
      `${id}: the page starts in English`,
    );
  }
});

test('the labels follow the chosen language, also when it is switched', () => {
  const { run, elements } = loadTexts('it');
  run('applyLanguage()');
  const pause = elements.find((el) => el.id === 'btn-pause');
  assert.strictEqual(pause.attributes['aria-label'], 'Pausa');
  assert.strictEqual(elements.find((el) => el.id === 'pad-action').attributes['aria-label'], 'Scocca');
  run('switchLanguage()');
  assert.strictEqual(pause.attributes['aria-label'], 'Pause');
  assert.strictEqual(elements.find((el) => el.id === 'pad').attributes['aria-label'], 'Game controls');
  assert.strictEqual(run('document.documentElement.lang'), 'en');
});
