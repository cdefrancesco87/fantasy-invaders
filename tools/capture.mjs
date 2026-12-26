// Runs the real game in headless Chrome on a fake clock and saves canvases as PNG. Needs Google Chrome.
//   node tools/capture.mjs wave <wave> <seconds> <fps> <folder>   the boss's entrance and first moves
//   node tools/capture.mjs nyxaroth <seconds> <fps> <folder>     Nyxaroth flying over the crater (its moves do not exist yet)
//   node tools/capture.mjs parts <folder>                        frame, corners and gothic names for the README
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [mode, ...args] = process.argv.slice(2);
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'capture-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The clock moves only with __step: every frame lasts exactly as long as wanted
const shim = `<script>(() => {
  let t = performance.now(), d = Date.now(), cb = null;
  performance.now = () => t; Date.now = () => d + t;
  window.requestAnimationFrame = (f) => { cb = f; return 1; };
  window.__step = (ms) => { t += ms; const f = cb; cb = null; if (f) f(t); };
})();</script>`;
// js/art/nyxaroth.js is not in the game yet, and its between clashes with the one in savegame.js: a copy is loaded
fs.writeFileSync(
  path.join(work, 'nyxaroth.js'),
  fs.readFileSync(path.join(ROOT, 'js/art/nyxaroth.js'), 'utf8').replace(/\bbetween\b/g, 'nyxBetween'),
);
const page = fs
  .readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .replace('<head>', `<head><base href="file://${ROOT}/" />${shim}`)
  .replace(
    '<script src="js/main.js"',
    `<script src="file://${work}/nyxaroth.js"></script><script src="js/main.js"`,
  );
fs.writeFileSync(path.join(work, 'page.html'), page);

const wave = mode === 'wave' ? Number(args[0]) : 24;
const port = 9200 + Math.floor(Math.random() * 700);
const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${work}/profile`,
    '--lang=en-US',
    '--accept-lang=en-US',
    '--window-size=640,900',
    '--allow-file-access-from-files',
    `file://${work}/page.html?wave=${wave}`,
  ],
  { stdio: 'ignore' },
);
const closed = new Promise((r) => chrome.on('exit', r));
async function finish(code) {
  chrome.kill();
  await closed; // Chrome writes in the profile until it has closed, and its helpers a little longer
  try {
    fs.rmSync(work, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 });
  } catch (e) {
    console.error(`could not remove ${work}: ${e.code}`);
  }
  process.exit(code);
}
process.on('uncaughtException', (e) => {
  console.error(e);
  finish(1);
});

let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  waiting.get(msg.id)?.(msg);
  waiting.delete(msg.id);
};
async function js(expression) {
  const n = ++id;
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true } }));
  const msg = await new Promise((r) => waiting.set(n, r));
  if (msg.result?.exceptionDetails) throw new Error(msg.result.exceptionDetails.exception?.description);
  return msg.result?.result?.value;
}
const save = (dir, name, url) =>
  fs.writeFileSync(path.join(dir, name), Buffer.from(url.split(',')[1], 'base64'));
const frameName = (f) => `f${String(f).padStart(4, '0')}.png`;

await sleep(1500);
for (let i = 0; i < 20 && (await js('state')) !== 'play'; i++) {
  await js("press('f'); __step(16)");
  await sleep(100);
}
await sleep(2500); // the boss's drawings are prepared in idle moments

if (mode === 'wave') {
  const [, seconds, fps, dir] = args;
  fs.mkdirSync(dir, { recursive: true });
  const step = 1000 / Number(fps);
  const sub = Math.ceil(step / 16);
  for (let f = 0; f < Number(seconds) * Number(fps); f++) {
    save(
      dir,
      frameName(f),
      await js(`for (let i = 0; i < ${sub}; i++) __step(${step / sub}); canvas.toDataURL()`),
    );
  }
} else if (mode === 'nyxaroth') {
  const [seconds, fps, dir] = args;
  fs.mkdirSync(dir, { recursive: true });
  // five seconds of figure-eight flight, then it inhales, breathes and roars, and goes back to where it started
  await js(`window.__nyx = (ms) => {
    const s = ms / 1000;
    startFrame(); drawBackdrop(SCENES[23]);
    let pose, x = 160, y = 44;
    if (s < 5) { x = 160 + 74 * Math.sin((2 * Math.PI * s) / 5); y = 44 + 9 * Math.sin((4 * Math.PI * s) / 5); pose = 'fly' + (Math.floor(s * 7) % 4); }
    else if (s < 6.2) pose = 'inhaleL' + Math.min(2, Math.floor((s - 5) / 0.4));
    else if (s < 7.6) pose = 'breathL';
    else pose = 'roar';
    const [px, py] = [Math.round(x - NYX_AXIS), Math.round(y)];
    drawSprite(NYX_ART[pose], px, py);
    if (pose === 'breathL') drawSprite(NYX_JET[Math.floor(s * 12) % 3](), px + NYX_MOUTH.L[0] - NYX_JET_W / 2, py + NYX_MOUTH.L[1]);
  }`);
  for (let f = 0; f < Number(seconds) * Number(fps); f++)
    save(dir, frameName(f), await js(`__nyx(${(f * 1000) / Number(fps)}); canvas.toDataURL()`));
} else if (mode === 'parts') {
  const [dir] = args;
  fs.mkdirSync(dir, { recursive: true });
  const parts = await js(`(() => {
    const out = {};
    // the title-screen plank, as big as the capture plus a margin of 6; the corners apart, to go on top
    const [w, h] = [332, 272];
    out.panel = pixel(w + 8, h + 14, () => at(4, 8, 1, 1, () => drawWoodPanel(w, h, false)), 4).toDataURL();
    out.corners = pixel(w + 8, h + 14, () => at(4, 8, 1, 1, () => both(() => {
      facet('0 -1L17 -1L11 6L7 6L7 12L-1 18', '#77809e', 1.6);
      facet(\`-1 \${h - 18}L7 \${h - 12}L7 \${h - 6}L11 \${h - 6}L17 \${h + 1}L0 \${h + 1}\`, '#77809e', 1.6);
    }, w)), 4).toDataURL();
    // the game's paintLogo, with the canvas as wide as the word needs
    function wideLogo(word, size) {
      const w = Math.ceil(size * 0.8 * word.length + 16), h = Math.ceil(size * 1.35);
      const flat = (color) => offscreen(w, h, () => {
        g.font = size + 'px ' + TITLE_FONT; g.textAlign = 'center'; g.fillStyle = color; g.fillText(word, w / 2, size);
      }, () => {
        const image = g.getImageData(0, 0, w, h);
        for (let i = 3; i < image.data.length; i += 4) image.data[i] = image.data[i] > 127 ? 255 : 0;
        g.putImageData(image, 0, 0);
      });
      const [light, dark, side, ink] = ['light', 'dark', 'side', 'ink'].map((tone) => flat(LOGO_TONES[tone]));
      return offscreen(w, h + LOGO_DEPTH * 2, () => {
        for (let y = -2; y <= LOGO_DEPTH + 2; y++) for (let x = -3; x <= 3; x++) if (Math.abs(x) + Math.max(0, -y) < 5) g.drawImage(ink, x, y);
        for (let y = LOGO_DEPTH; y > 0; y--) g.drawImage(side, 0, y);
        const half = Math.round(size * 0.78);
        g.drawImage(light, 0, 0, w, half, 0, 0, w, half);
        g.drawImage(dark, 0, half, w, h - half, 0, half, w, h - half);
      });
    }
    for (const name of ['Grizzak', 'Vessara', 'Kaelen', 'Dravok', 'Morvane', 'Gorm', 'Mimeth', 'Nyxaroth']) out['name-' + name.toLowerCase()] = wideLogo(name, 30).toDataURL();
    out['the-eight-masters'] = wideLogo('The Eight Masters', 34).toDataURL();
    return out;
  })()`);
  for (const [name, url] of Object.entries(parts)) save(dir, `${name}.png`, url);
}
ws.close();
await finish(0);
