const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { loadGame } = require('./harness');

/** Keyboard and touch with a fake page; fire and touch send the events */
function controls() {
  const game = loadGame();
  const target = () => {
    const heard = {};
    return {
      heard,
      style: {},
      addEventListener: (type, fn) => (heard[type] ??= []).push(fn),
      setPointerCapture() {},
    };
  };
  const [page, stage] = [target(), target()];
  Object.assign(game.ctx, {
    addEventListener: page.addEventListener,
    document: {
      addEventListener() {},
      querySelectorAll: () => [],
      getElementById: (id) => (id === 'stage' ? stage : target()),
    },
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 400 }) },
    byId: (id) => game.ctx.document.getElementById(id),
    wakeTitle: () => false,
    audio() {},
    toggleMusic: () => game.run('switched++'),
  });
  game.run('switched = 0; muted = false');
  const root = path.join(__dirname, '..', 'js');
  // press lives in main.js, which also starts the game loop: only that function is taken from it
  game.run(fs.readFileSync(path.join(root, 'main.js'), 'utf8').match(/^function press[\s\S]*?^}/m)[0]);
  for (const file of ['title.js', 'input.js']) game.run(fs.readFileSync(path.join(root, 'ui', file), 'utf8'));
  const send = (from, type, event) => from.heard[type].forEach((fn) => fn({ preventDefault() {}, ...event }));
  return {
    ...game,
    fire: (type, event) => send(page, type, event),
    touch: (type, x, y = 0) => send(stage, type, { pointerId: 1, clientX: x, clientY: y }),
  };
}

test('holding P or M down counts as a single press', () => {
  const { run, fire } = controls();
  run('newGame()');
  for (const code of ['KeyP', 'KeyM']) {
    fire('keydown', { code, repeat: false });
    for (let i = 0; i < 3; i++) fire('keydown', { code, repeat: true });
  }
  assert.equal(run('state'), 'pause');
  assert.equal(run('switched'), 1);
});

test('the touch that unpauses moves the ranger at once', () => {
  const { run, touch, fire } = controls();
  run('newGame(); pauseGame(); from = heroX');
  touch('pointerdown', 100);
  assert.equal(run('state'), 'play');
  touch('pointermove', 120);
  assert.ok(run('heroX > from'));
  assert.equal(run('keys.f'), 1);
  fire('pointerup', { pointerId: 1 });
  assert.equal(run('keys.f'), 0);
});

test('the browser shortcuts (Ctrl, Cmd, Alt) are not game commands', () => {
  const { run, fire } = controls();
  run('newGame(); charge = BOMB_HITS');
  let blocked = 0;
  for (const held of ['ctrlKey', 'metaKey', 'altKey']) {
    for (const code of ['KeyA', 'KeyS', 'KeyP', 'ArrowLeft'])
      fire('keydown', { code, repeat: false, [held]: true, preventDefault: () => blocked++ });
  }
  assert.equal(run('Boolean(keys.l) || Boolean(bomb)'), false); // on Mac the release with Cmd does not arrive: the ranger would keep running
  assert.equal(run('state'), 'play');
  assert.equal(blocked, 0);
});

// ----- Title screen -----

const SAVED = '{ wave: 14, score: 8250, lives: 2, combo: 12, charge: 18, bossScore: 6000 }';

/** Title screen with a save; tap presses a key and releases it */
function title(before = '') {
  const game = controls();
  game.run(`saveGame.save(${SAVED}); ${before}; refreshTitle()`);
  const tap = (...codes) =>
    codes.forEach((code) => (game.fire('keydown', { code }), game.fire('keyup', { code })));
  return { ...game, tap };
}

test('without a save any key starts from the first wave', () => {
  for (const code of ['Space', 'ArrowLeft', 'ArrowDown']) {
    const { run, fire } = controls();
    run('refreshTitle()');
    assert.equal(run('titleMenu()'), null);
    fire('keydown', { code });
    assert.equal(run('state + wave'), 'play1');
  }
});

test('with a save Space resumes the game', () => {
  const { run, tap } = title();
  tap('ArrowLeft', 'ArrowRight');
  assert.equal(run('state'), 'title');
  tap('ArrowDown', 'ArrowUp', 'Space');
  assert.equal(run('[state, wave, score, lives].join()'), 'play,14,8250,2');
});

test('the new game asks for confirmation before erasing', () => {
  const { run, tap } = title();
  tap('ArrowDown', 'Space');
  assert.equal(run('state'), 'title');
  tap('Space'); // cancel
  assert.equal(run('saveGame.hasSave()'), true);
  assert.equal(run('state'), 'title');
  tap('ArrowDown', 'Space', 'ArrowDown', 'Space');
  assert.equal(run('state + wave'), 'play1');
  assert.equal(run('saveGame.hasSave()'), false);
});

test('with the finger you pick the panel touched, and outside nothing happens', () => {
  const { run, touch } = title();
  for (const [x, y] of [
    [160, 60],
    [160, 163],
    [5, 130],
    [160, 300],
  ])
    touch('pointerdown', x, y);
  assert.equal(run('state'), 'title');
  touch('pointerdown', 160, 185);
  assert.equal(run('state + erasing'), 'titletrue');
  touch('pointerdown', 160, 130);
  assert.equal(run('erasing'), false);
  touch('pointerdown', 160, 130);
  assert.equal(run('state + wave'), 'play14');
});

test('the touch that turns the audio on picks nothing', () => {
  const { run, touch, tap } = title(
    'asleep = true; wakeTitle = () => { const was = asleep; asleep = false; return was; }',
  );
  touch('pointerdown', 160, 130);
  assert.equal(run('state'), 'title');
  run('asleep = true');
  tap('Space');
  assert.equal(run('state'), 'title');
  touch('pointerdown', 160, 130);
  assert.equal(run('state + wave'), 'play14');
});

test('in test runs the save is not offered', () => {
  const { run, tap } = title('firstWave = 6');
  assert.equal(run('titleMenu()'), null);
  tap('Space');
  assert.equal(run('wave'), 6);
  assert.equal(run('saveGame.hasSave()'), true);
});

test('an unreadable save is reported, and you play anyway', () => {
  const { run, disk, fire } = controls();
  disk.data.set('fantasySave', '{');
  run('refreshTitle()');
  assert.equal(run('titleMenu() === null && saveUnreadable()'), true);
  fire('keydown', { code: 'Space' });
  assert.equal(run('state + wave'), 'play1');
});

test('on a phone the title screen is taller: the panels sit between title and ranger and the touch lands on the right one', () => {
  const { run, touch } = title(
    'view.height = 660; canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 320, height: 660 })',
  );
  const { floor, logo, items } = JSON.parse(run('JSON.stringify(titleLayout())'));
  assert.ok(items[0].y > logo.y + logo.size * 1.9 && items[1].y + items[1].h < floor - 56);
  touch('pointerdown', 160, 600);
  assert.equal(run('state'), 'title');
  touch('pointerdown', 160, items[0].y + 20);
  assert.equal(run('state + wave'), 'play14');
});
