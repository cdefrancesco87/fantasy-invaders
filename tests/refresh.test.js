const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { stamp, unstamp } = require('../tools/stamp');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

/** refresh.js with a fake page: published is the version on the site */
function open({
  version = 'aaa',
  published = 'bbb',
  search = '',
  state = 'title',
  leaving = 0,
  unsaved = false,
  firstWave = 1,
} = {}) {
  const gone = [];
  const asked = [];
  const ctx = vm.createContext({
    state,
    leaving,
    unsaved,
    firstWave,
    URLSearchParams,
    location: { pathname: '/fantasy-invaders/', search, replace: (url) => gone.push(url) },
    document: { querySelector: () => ({ content: version }), addEventListener() {}, hidden: false },
    setInterval() {},
    fetch: async (url) => (asked.push(url), { ok: true, text: async () => stamp(page, published) }),
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/refresh.js'), 'utf8'), ctx);
  return {
    ctx,
    gone,
    asked,
    check: () => vm.runInContext('checkVersion()', ctx),
    apply: () => vm.runInContext('applyUpdate()', ctx),
  };
}

test('the stamp puts the version in the page and in the file addresses, even if redone', () => {
  const html = stamp(stamp(page, 'aaa'), 'bbb');
  assert.match(html, /<meta name="version" content="bbb" \/>/);
  assert.match(html, /src="js\/main\.js\?v=bbb"/);
  assert.match(html, /href="css\/style\.css\?v=bbb"/);
  assert.ok(!html.includes('aaa'));
});

test('removing the stamp brings the page back to how it is on main', () => {
  assert.strictEqual(unstamp(stamp(page, 'aaa')), page);
  assert.strictEqual(unstamp(page), page);
});

test('on the title screen the new version loads at once', async () => {
  const p = open({ search: '?wave=6' });
  await p.check();
  assert.deepStrictEqual(p.gone, ['/fantasy-invaders/?wave=6&v=bbb']);
});

test('during a game it waits for the end of the wave, confirmed and saved', async () => {
  for (const busy of [
    { state: 'play' },
    { state: 'pause' },
    { state: 'over' },
    { state: 'clear' },
    { state: 'clear', leaving: 0.5, unsaved: true },
    { state: 'clear', leaving: 0.5, firstWave: 4 },
  ]) {
    const p = open(busy);
    await p.check();
    p.apply();
    assert.deepStrictEqual(p.gone, [], JSON.stringify(busy));
  }
  const p = open({ state: 'clear', leaving: 0.5 });
  await p.check();
  assert.strictEqual(p.gone.length, 1);
});

test('same version, or reload already tried: it does not reload', async () => {
  for (const same of [{ published: 'aaa' }, { search: '?v=bbb' }]) {
    const p = open(same);
    await p.check();
    assert.deepStrictEqual(p.gone, []);
  }
});

test('locally, without a stamp, it checks nothing', async () => {
  assert.match(page, /<meta name="version" content="" \/>/);
  const p = open({ version: '' });
  await p.check();
  assert.deepStrictEqual(p.asked, []);
});
