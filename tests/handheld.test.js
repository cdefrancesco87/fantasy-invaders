// The console port outside the game: saves and buttons
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { diskStorage } = require('../handheld/app/saves.js');

const folder = (t) => {
  const made = fs.mkdtempSync(path.join(os.tmpdir(), 'fi-'));
  t.after(() => fs.rmSync(made, { recursive: true }));
  return path.join(made, 'saves.json');
};

test('the saves come back at the next start', (t) => {
  const file = folder(t);
  diskStorage(file).setItem('fantasyBest', 99);
  assert.equal(diskStorage(file).getItem('fantasyBest'), '99');
  assert.equal(fs.existsSync(`${file}.bad`), false);
});

test('damaged saves are set aside, not overwritten, and saving works again', (t) => {
  t.mock.method(console, 'error', () => {});
  for (const broken of ['{"fantasyBest":"99"', 'null', '[1]', '7']) {
    const file = folder(t);
    fs.writeFileSync(file, broken);
    const disk = diskStorage(file);
    disk.setItem('lang', 'en');
    assert.equal(fs.readFileSync(`${file}.bad`, 'utf8'), broken);
    assert.equal(diskStorage(file).getItem('lang'), 'en');
  }
});

/** A pad on a fake SDL: events are [type, where, value] */
function pad({ controller, opens }) {
  const queue = [];
  const sdl = {
    isController: () => controller,
    openController: () => (opens ? {} : null),
    openJoystick: () => ({}),
    pollEvent(event) {
      if (!queue.length) return 0;
      event.fill(0);
      const [type, fill] = queue.shift();
      event.writeUInt32LE(type, 0);
      fill?.(event);
      return 1;
    },
  };
  const at = require.resolve('../handheld/app/sdl.js');
  const buttons = require.resolve('../handheld/app/buttons.js');
  delete require.cache[buttons];
  require.cache[at] = { id: at, filename: at, loaded: true, exports: sdl };
  const heard = [];
  const read = require(buttons).readButtons({ down: (name) => heard.push(name), up() {} });
  delete require.cache[at];
  queue.push([0x605]); // the pad is plugged in
  return { queue, read, heard };
}

const button = (n) => (event) => (event[12] = n);

test('a pad that SDL knows is read once, one that it cannot open is read raw', () => {
  for (const [opens, expected] of [
    [true, ['start']],
    [false, ['shoot']],
  ]) {
    const { queue, read, heard } = pad({ controller: true, opens });
    queue.push([0x603, button(0)]);
    if (opens) queue.push([0x651, button(6)]);
    read();
    assert.deepEqual(heard, expected);
  }
});

/** The pen of the backdrops, on a field 6 wide whose first column is x = 2 */
function rectPen() {
  const ctx = vm.createContext({ drawBackdrop() {}, performance });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../handheld/app/backdrop.js'), 'utf8'), ctx);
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

test('the pen of the backdrops places whole drawings, cut at the edges and with their holes', () => {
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
