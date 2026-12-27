// Loads the rules in an isolated context: canvas, audio and texts are fake
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// The rules are all the scripts of js/game except the drawings, in the order of the page
const PAGE = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const FILES = [...PAGE.matchAll(/src="js\/([^"]+)\.js"/g)]
  .map((m) => m[1])
  .filter(
    (file) =>
      ['core/field', 'core/storage', 'core/chip', 'core/beast'].includes(file) ||
      /^game\/(?!render)/.test(file),
  );

/** A fake localStorage: fail is the name of the error to throw on writing; blocked makes it inaccessible, as with the site's data forbidden */
function fakeDisk() {
  const data = new Map();
  const disk = { data, writes: 0, fail: null, blocked: false };
  const refuse = (name) => {
    throw Object.assign(new Error(name), { name });
  };
  const check = () => disk.blocked && refuse('SecurityError');
  disk.storage = {
    getItem: (k) => (check(), data.has(k) ? data.get(k) : null),
    setItem(k, v) {
      check();
      disk.writes++;
      if (disk.fail) refuse(disk.fail);
      data.set(k, String(v));
    },
    removeItem: (k) => (check(), data.delete(k)),
  };
  return disk;
}

/** disk: that of another game, to test a page reload; small: on the console's short field */
function loadGame(disk = fakeDisk(), { small = false } = {}) {
  const ctx = vm.createContext({
    SMALL_SCREEN: small,
    Math,
    view: small
      ? { left: 0, right: 360, width: 360, height: 270 }
      : { left: 0, right: 320, width: 320, height: 400 },
    keys: {},
    songKey: '',
    hit: (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y,
    clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
    localStorage: disk.storage,
    playSound() {},
    playLaugh() {},
    playRoar() {},
    playKnightLaugh() {},
    playToll() {},
    playGolemRoar() {},
    playDragonRoar() {},
    playBlaze() {},
    playPuff() {},
    playThud() {},
    sagMusic() {},
    fanfare() {},
    stopFanfare() {},
    moveFlakes() {},
    tr: (key) => key,
    FADE: 0.5,
    pick: (list) => list[0],
    summaryRows: () => 0,
    summaryReady: () => true,
    performance,
    document: { getElementById: () => ({ style: {} }) },
  });
  for (const name of FILES) {
    const file = path.join(__dirname, '..', 'js', `${name}.js`);
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  }
  /** 'let' variables are not properties of the context: they are read by evaluating them */
  const run = (code) => vm.runInContext(code, ctx);
  /** Jumps straight to the requested wave */
  const goto = (n) => run(`newGame(); wave = ${n - 1}; nextWave()`);
  return { run, goto, ctx, disk };
}

module.exports = { loadGame };
