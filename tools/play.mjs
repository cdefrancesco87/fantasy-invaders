// Plays the whole game in a real browser, drawings included: every wave, duel, finale and screen. Needs Google Chrome
// (or CHROME=<path>). The tests in tests/ only run the rules: an error in a drawing is seen here.
//   npm run play            all the waves
//   npm run play -- 4 5     only those
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
const ALL = Array.from({ length: 24 }, (_, i) => i + 1);
const asked = process.argv.slice(2).map(Number);
if (asked.some((n) => !ALL.includes(n))) throw new Error(`waves go from 1 to ${ALL.length}`);
const WAVES = asked.length ? asked : ALL;
const LANES = Math.min(4, os.availableParallelism()); // pages playing at the same time

const player = fs.readFileSync(path.join(ROOT, 'tools', 'play-page.js'), 'utf8');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'play-'));
const html = fs
  .readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .replace('<head>', `<head><base href="file://${ROOT}/" />`);

function playLane(lane) {
  const waves = WAVES.filter((n) => n % LANES === lane);
  const page = path.join(work, `${lane}.html`);
  fs.writeFileSync(
    page,
    html.replace('</body>', () => `<script>window.WAVES = [${waves}];${player}</script></body>`),
  );
  const args = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--allow-file-access-from-files',
    `--user-data-dir=${work}/profile-${lane}`,
    '--window-size=900,700',
    '--dump-dom',
    `file://${page}`,
  ];
  return new Promise((resolve) => {
    execFile(
      process.env.CHROME || 'google-chrome',
      args,
      { maxBuffer: 1e8, timeout: 300000 },
      (error, dom) => {
        const report = dom?.match(/<pre id="report">(.*?)<\/pre>/s)?.[1];
        resolve(report ? JSON.parse(report) : [`waves ${waves}: no report from the page. ${error || ''}`]);
      },
    );
  });
}

const problems = (await Promise.all(Array.from({ length: LANES }, (_, lane) => playLane(lane)))).flat();
fs.rmSync(work, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 });
for (const problem of new Set(problems)) console.error(problem);
console.log(
  problems.length
    ? `${problems.length} problems`
    : `play: ${asked.length ? `waves ${WAVES.join(', ')}` : `all ${ALL.length} waves`}, no errors`,
);
process.exitCode = problems.length ? 1 : 0;
