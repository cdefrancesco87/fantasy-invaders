// Runs the web game on a handheld console, without a browser: the game draws on its canvas, SDL shows it.
//   FI_ROOT  folder with index.html, js and fonts     FI_SAVES  file of the saves
//   FI_SCALE canvas pixels per unit, 1 or 2 (if missing it depends on how fast the console is)
//   For tests: FI_WAVE wave to start from, FI_FRAMES quits after so many frames, FI_KEYS '10 shoot, 40 left 90' (frame, button,
//   frame of release), FI_SHOTS 'folder 30' (saves a picture every 30 frames), FI_STATS prints the speed
const fs = require('node:fs');
const path = require('node:path');
const sdl = require('./sdl.js');
const { openPage } = require('./browser.js');
const { readButtons } = require('./buttons.js');

const { env } = process;
const root = env.FI_ROOT || path.join(__dirname, '..', '..');
const saves = env.FI_SAVES || path.join(root, 'saves.json');

function must(result) {
  if (!result) throw new Error(`SDL: ${sdl.error()}`);
  return result;
}

sdl.hint('SDL_JOYSTICK_ALLOW_BACKGROUND_EVENTS', '1');
if (sdl.init(sdl.VIDEO)) throw new Error(`no video: ${sdl.error()}`);
if (sdl.init(sdl.PADS)) console.error(`no pads: ${sdl.error()}`);
if (sdl.init(sdl.AUDIO)) console.error(`no sound: ${sdl.error()}`);
const window = must(sdl.createWindow('Fantasy Invaders', 0, 0, 640, 480, env.FI_WINDOW ? 4 : sdl.FULLSCREEN));
const renderer = must(sdl.createRenderer(window, -1, sdl.VSYNC) || sdl.createRenderer(window, -1, 0));
sdl.hideCursor(0);

const [w, h] = [[0], [0]];
sdl.outputSize(renderer, w, h);
const [width, height] = [w[0] || 640, h[0] || 480];
const page = openPage({ width, height, root, saves, wave: env.FI_WAVE });
const { screen, run, fire } = page;
console.log(`screen ${width}x${height}`);

// ----- Picture -----

/** Units become an odd number of real pixels (1.8 on 640x480): first they are doubled crisply, then brought to size softly */
const CRISP = 2;
let texture = null;
let doubled = null;
let size = '';
let place = null; // where on the screen; null: all of it

/** The picture keeps its shape: on a squarer screen there are black bands above and below */
function placeOf(shape) {
  const [w, h] = [Math.min(width, height * shape), Math.min(height, width / shape)].map(Math.round);
  if (width - w < 4 && height - h < 4) return null;
  return { x: (width - w) >> 1, y: (height - h) >> 1, w, h };
}

function prepareTextures() {
  const now = `${screen.width}x${screen.height}`;
  if (now === size) return;
  size = now;
  place = placeOf(screen.width / screen.height);
  if (texture) sdl.destroyTexture(texture);
  if (doubled) sdl.destroyTexture(doubled);
  doubled = null;
  const small = screen.height < height * 1.5;
  sdl.hint('SDL_RENDER_SCALE_QUALITY', small ? '0' : '1');
  texture = must(sdl.createTexture(renderer, sdl.RGBA, sdl.STREAMING, screen.width, screen.height));
  if (!small) return;
  sdl.hint('SDL_RENDER_SCALE_QUALITY', '1');
  doubled = sdl.createTexture(renderer, sdl.RGBA, sdl.TARGET, screen.width * CRISP, screen.height * CRISP);
}

function show() {
  prepareTextures();
  sdl.updateTexture(texture, null, screen.data(), screen.width * 4);
  if (doubled) {
    sdl.setTarget(renderer, doubled);
    sdl.copy(renderer, texture, null, null);
    sdl.setTarget(renderer, null);
  }
  sdl.clear(renderer);
  sdl.copy(renderer, doubled || texture, null, place);
}

// ----- Detail: as much as the console can draw in time -----

const FRAME = 1000 / 60;
const TRIAL = 90; // frames of the title screen that decide
let scale = Number(env.FI_SCALE) || 1;
let trial = [];
let slow = 0;

// The game chooses its pixels by itself (title screen, victory): the console's choice comes right after, before anything is drawn
run(`{
  const choose = fit;
  fit = () => {
    choose();
    pixels = globalThis.CONSOLE_SCALE;
    canvas.width = view.width * pixels;
    canvas.height = (view.height + view.sill * 2) * pixels;
  };
}`);

function setScale(next) {
  scale = next;
  globalThis.CONSOLE_SCALE = next;
  run('fit()');
}

/** It starts from 1 and goes to 2 only if there is plenty of time to spare; if in play it is too slow it goes back for good */
function watchSpeed(spent) {
  if (env.FI_SCALE) return;
  if (trial) {
    if (trial.push(spent) < TRIAL) return;
    const usual = trial.sort((a, b) => a - b)[Math.floor(TRIAL * 0.75)];
    trial = null;
    if (usual < FRAME * 0.2) setScale(2);
    console.log(`one picture in ${usual.toFixed(1)} ms: ${scale} pixels per unit`);
  } else if (scale === 2 && run('state') === 'play') {
    slow = Math.max(0, slow + (spent > FRAME * 0.8 ? 1 : -1));
    if (slow > 30) setScale(1);
  }
}

// ----- Times, for log.txt: which moments are slow on the real console -----

const CALM_WORK = 30; // milliseconds for the drawings in advance, at every frame of a summary or of an entrance
let kept = { wave: 0, moments: new Map() };

function writeTimes() {
  const all = [...kept.moments].map(([name, { sum, count, worst }]) => ({
    name,
    usual: sum / count,
    count,
    worst,
  }));
  if (!all.length) return;
  const slowest = all
    .sort((a, b) => b.usual - a.usual)
    .slice(0, 6)
    .map(({ name, usual, worst }) => `${name} ${usual.toFixed(0)} (worst ${worst.toFixed(0)})`);
  const pictures = all.reduce((sum, { count }) => sum + count, 0);
  const usual = all.reduce((sum, one) => sum + one.usual * one.count, 0) / pictures;
  console.log(`wave ${kept.wave}: ${usual.toFixed(0)} ms a picture; slowest: ${slowest.join(', ')}`);
}

/** One line at the end of every wave */
function keepTimes(spent) {
  const [state, wave, moment] = run("[state, wave, boss ? boss.act : 'horde']");
  if (state !== 'play') return;
  if (wave !== kept.wave) {
    writeTimes();
    kept = { wave, moments: new Map() };
  }
  if (!kept.moments.has(moment)) kept.moments.set(moment, { sum: 0, count: 0, worst: 0 });
  const times = kept.moments.get(moment);
  times.sum += spent;
  times.count++;
  times.worst = Math.max(times.worst, spent);
}

// ----- Buttons -----

const CODES = {
  shoot: 'Space',
  bomb: 'KeyB',
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
};
const pressed = new Set();
let open = true;

const key = (type, code) =>
  fire(type, { code, repeat: false, ctrlKey: false, metaKey: false, altKey: false, preventDefault() {} });

const buttons = readButtons({
  down: buttonDown,
  up: buttonUp,
  interrupt: () => fire('blur'),
  quit: () => (open = false),
});

function buttonDown(name) {
  pressed.add(name);
  const state = run('state');
  if (pressed.has('start') && pressed.has('select')) open = false;
  else if (name === 'start')
    key('keydown', state === 'title' || state === 'over' || state === 'won' ? 'Space' : 'KeyP');
  else if (name === 'select') {
    if (state === 'title') key('keydown', 'KeyL');
    else if (state !== 'play') key('keydown', 'Escape'); // never by mistake in the middle of a wave
  } else if (name === 'bomb' && state === 'pause') key('keydown', 'KeyM');
  else if (name === 'bomb' && state === 'title')
    return; // there it would move the choice
  else if ((name === 'up' || name === 'down') && state !== 'title')
    return; // up shoots and down is the explosive
  else key('keydown', CODES[name]);
}

function buttonUp(name) {
  pressed.delete(name);
  if (CODES[name]) key('keyup', CODES[name]);
  if (name === 'start') key('keyup', 'Space');
}

// ----- Tests without hands -----

const script = (env.FI_KEYS || '')
  .split(',')
  .filter(Boolean)
  .flatMap((line) => {
    const [from, name, to] = line.trim().split(' ');
    return [
      { at: Number(from), name, act: buttonDown },
      { at: Number(to || Number(from) + 5), name, act: buttonUp },
    ];
  });
const [shotsTo, shotsEvery] = (env.FI_SHOTS || '').split(' ');
const times = [];

function rehearse(frame, spent) {
  for (const { at, name, act } of script) if (at === frame) act(name);
  if (shotsTo && frame % shotsEvery === 0)
    fs.writeFileSync(
      path.join(shotsTo, `f${String(frame).padStart(5, '0')}.png`),
      screen.toBuffer('image/png'),
    );
  if (frame === Number(env.FI_FRAMES)) open = false;
  if (!env.FI_STATS) return;
  times.push(spent);
  if (times.length < 120) return;
  times.sort((a, b) => a - b);
  console.log(`${run('state')}: ${times[60].toFixed(1)} ms, worst ${times[119].toFixed(1)}`);
  times.length = 0;
}

// ----- The loop -----

function finish() {
  writeTimes();
  run('saveBest()');
  sdl.quit();
  process.exit(0);
}
process.on('SIGTERM', () => (open = false));
process.on('SIGINT', () => (open = false));

setScale(scale);
let frame = 0;
let next = performance.now();

function loop() {
  const start = performance.now();
  buttons();
  page.frame(env.FI_FRAMES ? frame * FRAME : start);
  show();
  const drawn = performance.now() - start; // SDL's wait for the screen is not in it
  sdl.present(renderer);
  watchSpeed(drawn);
  // with nothing to dodge, most of the time goes to preparing the drawings of what comes next
  const calm = run("state !== 'play' || Boolean(boss && entering())");
  page.runIdle(calm || drawn < FRAME * 0.6, calm ? CALM_WORK : 0);
  keepTimes(drawn);
  const spent = performance.now() - start;
  rehearse(frame++, drawn);
  if (!open) return finish();
  // where the screen does not set the pace, it is set here
  next = Math.max(next + FRAME, start);
  const wait = next - performance.now();
  if (spent < FRAME * 0.5 && wait > 1) setTimeout(loop, wait);
  else setImmediate(loop);
}

loop();
