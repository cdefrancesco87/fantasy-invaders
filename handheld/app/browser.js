// The little of a browser that the game needs: page, canvas, fonts, saves, idle moments. The game's scripts run unchanged
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createCanvas, GlobalFonts, Path2D } = require('@napi-rs/canvas');
const { AudioContext } = require('./audio.js');

const SKIPPED = ['js/ui/refresh.js']; // it looks for new versions on the site

const listeners = new Map();

function listen(type, fn) {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
}

const fire = (type, event = {}) => listeners.get(type)?.forEach((fn) => fn(event));

/** An element of the page: it accepts everything and does nothing */
const element = (extra) =>
  Object.assign(
    {
      style: { setProperty() {} },
      dataset: {},
      classList: { toggle() {} },
      addEventListener() {},
      setAttribute() {},
      blur() {},
    },
    extra,
  );

/** localStorage in a file. It is written whole and then renamed: switching off halfway cannot spoil it */
function diskStorage(file) {
  let data = {};
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') console.error(`saves not read: ${e.message}`);
  }
  const write = () => {
    const draft = fs.openSync(`${file}.new`, 'w');
    fs.writeSync(draft, JSON.stringify(data));
    fs.fsyncSync(draft);
    fs.closeSync(draft);
    fs.renameSync(`${file}.new`, file);
  };
  return {
    getItem: (k) => (Object.hasOwn(data, k) ? data[k] : null),
    setItem(k, v) {
      data[k] = String(v);
      write();
    },
    removeItem(k) {
      if (!Object.hasOwn(data, k)) return;
      delete data[k];
      write();
    },
  };
}

// ----- Drawings prepared in advance: a job when the frame leaves time for it -----

const jobs = [];

function runIdle(free) {
  const now = performance.now();
  const at = jobs.findIndex((job) => free || now >= job.deadline);
  if (at >= 0) jobs.splice(at, 1)[0].fn();
}

let nextFrame = null;

/** size: of the screen; root: the folder of the game; saves: the file; wave: for tests */
function openPage({ width, height, root, saves, wave }) {
  for (const [file, name] of [
    ['jersey-10.woff2', 'Jersey 10'],
    ['jacquard-24.woff2', 'Jacquard 24'],
  ])
    if (!GlobalFonts.registerFromPath(path.join(root, 'fonts', file), name))
      throw new Error(`font not loaded: ${file}`);

  const area = { left: 0, top: 0, width, height };
  const screen = Object.assign(createCanvas(width, height), element({ getBoundingClientRect: () => area }));
  const others = new Map();
  const byId = (id) => {
    if (id === 'screen') return screen;
    if (!others.has(id)) others.set(id, element({ getBoundingClientRect: () => area }));
    return others.get(id);
  };

  const page = {
    window: globalThis,
    SMALL_SCREEN: true, // the shorter field: js/core/field.js
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: 1,
    location: { search: wave ? `?wave=${wave}` : '' },
    navigator: { language: process.env.FI_LANG || 'it' },
    localStorage: diskStorage(saves),
    matchMedia: () => ({ matches: false }),
    addEventListener: listen,
    requestAnimationFrame: (fn) => (nextFrame = fn),
    requestIdleCallback: (fn, { timeout }) => jobs.push({ fn, deadline: performance.now() + timeout }),
    Path2D,
    AudioContext,
    document: {
      hidden: false,
      body: element(),
      documentElement: element(),
      fonts: { load() {}, check: () => true },
      createElement: () => createCanvas(1, 1),
      getElementById: byId,
      querySelectorAll: () => [],
      addEventListener() {},
    },
  };
  for (const [name, value] of Object.entries(page))
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"?]+)/g)].map(([, src]) => src);
  const load = (file) => vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file });
  for (const src of scripts) {
    if (SKIPPED.includes(src)) continue;
    load(path.join(root, src));
    // the texts change before anything uses them
    if (src === 'js/core/i18n.js') load(path.join(__dirname, 'console.js'));
  }
  for (const name of ['backdrop.js', 'pause.js']) load(path.join(__dirname, name));

  return {
    screen,
    fire,
    runIdle,
    frame(now) {
      const fn = nextFrame;
      nextFrame = null;
      fn?.(now);
    },
    /** Reads or changes the game's own variables */
    run: (code) => vm.runInThisContext(code),
  };
}

module.exports = { openPage };
