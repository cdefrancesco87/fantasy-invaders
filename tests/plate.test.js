// The moving backdrop written straight into memory: js/art/plate.js
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const PLATE = fs.readFileSync(path.join(__dirname, '..', 'js/art/plate.js'), 'utf8');

/** A field 6 wide whose first column is x = 2 */
function rectPen() {
  const ctx = vm.createContext({ performance, SMALL: false });
  vm.runInContext(PLATE, ctx);
  return vm.runInContext('new RectPen(6, 4, 2)', ctx);
}

/** A drawing given as rows of 0 (empty) and 1 (full, white) */
const drawing = (...rows) => ({
  width: rows[0].length,
  height: rows.length,
  getContext: () => ({
    getImageData: () => ({
      data: new Uint32Array([...rows.join('')].map((dot) => (dot === '1' ? 0xffffffff : 0))),
    }),
  }),
});

const seen = (pen) =>
  Array.from({ length: 4 }, (_, y) =>
    [...pen.pixels.slice(y * 6, y * 6 + 6)].map((v) => (v ? 'x' : '.')).join(''),
  );

test('the pen places whole drawings, cut at the edges and with their holes', () => {
  const pen = rectPen();
  pen.drawImage(drawing('111', '101'), 1, 0);
  pen.drawImage(drawing('11', '11'), 7, 3);
  assert.deepEqual(seen(pen), ['xx....', '.x....', '......', '.....x']);
  assert.throws(() => pen.drawImage(drawing('1'), 0, 0, 5, 5), { name: 'TypeError' });
});

test('through a mask only what falls inside it is painted', () => {
  const pen = rectPen();
  pen.through(drawing('0110', '0100'), 3, 1, () => {
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, 20, 20);
  });
  assert.deepEqual(seen(pen), ['......', '..xx..', '..x...', '......']);
});

/** The game around the backdrop; cost: milliseconds taken by what moves; marks: its rectangles. Returns how many times it moved in a second at 60 pictures */
function renewals(cost, marks = 1000, small = false) {
  let [now, moved] = [0, 0];
  const pen = {
    drawImage() {},
    putImageData() {},
    getImageData: (x, y, w, h) => ({ data: { buffer: new ArrayBuffer(w * h * 4) } }),
  };
  const ctx = vm.createContext({
    performance: { now: () => now },
    document: { createElement: () => ({ getContext: () => pen }) },
    view: { left: 0, right: 8, width: 8 },
    SMALL: small,
    SCENE_H: 4,
    fromMiddle: (x) => x,
    clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
    placeScene() {},
    inScene: (draw) => draw(),
    SceneKit: { X0: 0 },
    g: { fillRect() {} },
  });
  vm.runInContext(PLATE, ctx);
  const live = () => {
    moved++;
    now += cost;
    ctx.g.fillStyle = '#fff';
    for (let i = 0; i < marks; i++) ctx.g.fillRect(0, 0, 1, 1);
  };
  const scene = { image: () => ({}), held: () => true, live };
  for (let i = 0; i < 60; i++) {
    now = Math.max(now, (i * 1000) / 60);
    ctx.drawBackdrop(scene);
  }
  return moved;
}

test('a fast device moves the backdrop at every picture, a slow one less often', () => {
  assert.equal(renewals(1), 60);
  const slow = renewals(20);
  assert.ok(slow >= 5 && slow <= 11, `${slow} times`);
});

test('a scene where little moves is drawn straight onto the canvas, at every picture', () => {
  assert.ok(renewals(20, 10) >= 50);
});

test('on the handheld console it moves 20 times a second at most, even where little moves', () => {
  assert.ok(renewals(1, 10, true) <= 20);
  assert.ok(renewals(20, 10, true) >= 5);
});
