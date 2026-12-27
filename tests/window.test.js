// The window around the playfield on wide screens: js/core/screen.js decides when there is room for it
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const SCREEN = ['field', 'screen']
  .map((name) => fs.readFileSync(path.join(__dirname, '..', `js/core/${name}.js`), 'utf8'))
  .join('\n');

/** view and canvas on a screen that size; title: on the title screen */
function fitted(width, height, title = false) {
  const canvas = { style: {}, getContext: () => ({}) };
  const ctx = vm.createContext({
    Math,
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: 1,
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
    document: {
      getElementById: (id) =>
        id === 'screen' ? canvas : { getBoundingClientRect: () => ({ width, height }) },
      body: { classList: { toggle() {} } },
      documentElement: { style: { setProperty() {} } },
      fonts: { load() {} },
    },
  });
  vm.runInContext(SCREEN, ctx);
  vm.runInContext(`tall = ${title}; fit();`, ctx);
  return { canvas, ...vm.runInContext('({ view, pixels, SILL, POST })', ctx) };
}

test('on a computer screen the field has the window, and frame and field fill the height', () => {
  for (const [w, h] of [
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
  ]) {
    const { view, canvas, pixels, SILL, POST } = fitted(w, h);
    assert.strictEqual(view.sill, SILL);
    assert.ok(-view.left >= POST, 'room for the posts');
    assert.strictEqual(canvas.height, (400 + SILL * 2) * pixels);
    assert.strictEqual(Math.round(parseFloat(canvas.style.height)), h);
    assert.ok(parseFloat(canvas.style.width) >= w, 'no empty bands at the sides');
  }
});

test('on a phone, and where the posts do not fit, the field keeps the whole screen', () => {
  for (const [w, h] of [
    [390, 780],
    [820, 1100],
    [830, 1000],
  ]) {
    const { view, canvas, pixels } = fitted(w, h);
    assert.strictEqual(view.sill, 0);
    assert.strictEqual(canvas.height, 400 * pixels);
  }
});

test('the title screen has no window', () => {
  assert.strictEqual(fitted(1920, 1080, true).view.sill, 0);
});
