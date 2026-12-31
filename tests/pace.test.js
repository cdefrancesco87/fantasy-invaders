// The sharpness that comes down by itself on slow devices: js/core/pace.js
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const PACE = fs.readFileSync(path.join(__dirname, '..', 'js/core/pace.js'), 'utf8');

/** cost: milliseconds between two pictures, given the pixels; the screen would want `wanted` of them */
function device(cost, wanted = 3) {
  const ctx = vm.createContext({ maxPixels: 3, pixels: wanted });
  ctx.fit = () => (ctx.pixels = Math.min(ctx.maxPixels, wanted));
  vm.runInContext(PACE, ctx);
  return (seconds, wave = 1) => {
    for (let i = 0; i < seconds * 60; i++) ctx.watchPace(cost(ctx.pixels), wave);
    return ctx.pixels;
  };
}

test('a device that keeps up stays at full sharpness, even with a hiccup now and then', () => {
  let n = 0;
  assert.equal(device(() => (n++ % 10 ? 16.7 : 90))(30), 3);
  assert.equal(device(() => 8.3)(30), 3);
});

test('a slow device comes down one step, and stops as soon as it keeps up', () => {
  assert.equal(device((pixels) => (pixels === 3 ? 33 : 17))(30), 2);
});

test('one pixel only if the game is in slow motion', () => {
  assert.equal(device((pixels) => [0, 17, 30, 60][pixels])(30), 2);
  assert.equal(device((pixels) => [0, 17, 45, 70][pixels])(30), 1);
  assert.equal(device((pixels) => [0, 20, 50][pixels], 2)(30), 1);
});

test('where fewer pixels do not help, as on a phone saving battery, sharpness comes back', () => {
  const play = device(() => 33.3);
  assert.equal(play(30, 1), 3);
  for (let wave = 2; wave < 9; wave++) play(5, wave);
  assert.equal(play(0.5, 9), 3);
});

test('waiting between waves is not counted against the device', () => {
  const play = device(() => 16.7);
  play(0.9, 1);
  assert.equal(play(3, 2), 3);
});
