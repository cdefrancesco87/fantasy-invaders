const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadGame } = require('./harness');

/** The rules plus the backdrops, with a fake canvas that remembers what was drawn on it */
function loadScenes() {
  const game = loadGame();
  const context = () => {
    const calls = [];
    const target = { calls, createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) };
    return new Proxy(target, {
      get: (t, key) =>
        key in t ? t[key] : (...args) => void calls.push([key, ...args.filter((v) => typeof v === 'number')]),
      set: () => true,
    });
  };
  const canvas = () => {
    const ctx = context();
    return { getContext: () => ctx };
  };
  Object.assign(game.ctx, {
    cool() {},
    MAX_WIDTH: 1400,
    g: context(),
    penOf: (sheet) => sheet.getContext('2d'),
    drawSprite() {},
    warm: (jobs) =>
      jobs.forEach((job) => {
        while (job() === false);
      }),
    LANCER_ART: { stand: {} },
    LANCER_W: 56,
    LANCER_FEET: 70,
    doll() {},
    DOLL_POSES: { heap0: {} },
    MIM_AXIS: 48,
    MIM_FEET: 80,
    CRACK: '#2a2036',
  });
  game.ctx.document = { createElement: canvas, getElementById: () => ({ style: {} }) };
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/src="(js\/[^"]+)"/g)].map((m) => m[1]);
  const wanted = scripts.filter((file) =>
    /core\/(pixel-art|sculpt)|art\/(scenes|backgrounds|plate|monsters|knights|ranger|villagers)|game\/render/.test(
      file,
    ),
  );
  for (const file of wanted) game.run(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'));
  return game;
}

test('one scene per wave, three for each of the eight bosses', () => {
  const { run } = loadScenes();
  assert.equal(run('SCENES.length'), 24);
  assert.ok(run('SCENES.length >= BOSSES.length * BOSS_EVERY'));
  for (const wave of [1, 3, 9, 18, 21, 24]) {
    run(`state = 'play'; wave = ${wave}`);
    assert.equal(run('SCENES.indexOf(currentScene())'), wave - 1);
  }
});

test('once the game is won only the feast is drawn: nothing of the crater, the barricades or the dragon', () => {
  const { run } = loadScenes();
  run(`var drawn = []; winScreen = () => drawn.push('feast'); drawBackdrop = () => drawn.push('backdrop');
    drawFinale = () => drawn.push('finale'); drawWalls = () => drawn.push('walls');
    score = best = fade = 0; beaten = false; fallen = { tier: NYXAROTH, last: {} }; state = 'won'; draw()`);
  assert.equal(run('drawn.join()'), 'feast');
});

test('the feast is drawn at every moment of the dance', () => {
  const { run } = loadScenes();
  run('for (let T = 1.7e12; T < 1.7e12 + 3000; T += 70) Feast.draw(286, T); Feast.release()');
});

test('every scene is drawn in full, and the animated parts give no errors', () => {
  const { run } = loadScenes();
  for (let i = 0; i < 24; i++) {
    const drawn = run(`SCENES[${i}].image().getContext('2d').calls.length`);
    assert.ok(drawn > 50, `scene ${i + 1}: ${drawn} marks`);
    run(`SCENES[${i}].live(1234); SCENES[${i}].live(98765)`);
  }
});

test('the animated parts hold up with the real time: Date.now() does not fit in 32 bits', () => {
  const { run } = loadScenes();
  const now = 1798305303877; // 26 December 2026
  for (let i = 0; i < 24; i++) {
    run(`for (let T = ${now}; T < ${now + 8000}; T += 37) SCENES[${i}].live(T)`);
  }
});

test('no animation rhythm is derived with | 0: with the real time it becomes negative', () => {
  const root = path.join(__dirname, '..', 'js');
  const files = fs.readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.js'));
  const found = files.flatMap((f) =>
    fs
      .readFileSync(path.join(root, f), 'utf8')
      .split('\n')
      .flatMap((line, n) => (/\| 0\) %/.test(line) ? [`${f}:${n + 1}`] : [])),
  );
  assert.deepEqual(found, [], 'use Math.floor');
});

test('prepared in steps or all together, the scene is the same', () => {
  const [a, b] = [loadScenes(), loadScenes()];
  a.run('warmScene(SCENES[1])');
  assert.equal(a.run('SCENES[1].step()'), true); // already finished
  const calls = "JSON.stringify(SCENES[1].image().getContext('2d').calls)";
  assert.equal(a.run(calls), b.run(calls));
});

test('a scene is prepared in short steps: nobody draws more than a few strokes', () => {
  const { run } = loadScenes();
  // a clock that moves 1 ms at every reading: the work is measured in strokes, not in this computer's timings
  run('performance = { ms: 0, now() { return this.ms++; } }');
  for (let i = 0; i < 24; i++) {
    const steps = run(`(() => { let n = 1; while (!SCENES[${i}].step()) n++; return n; })()`);
    assert.ok(steps > 40, `scene ${i + 1}: ${steps} steps`);
  }
});

test('only the starting backdrop, the current one and the next stay in memory', () => {
  const { run } = loadScenes();
  const before = run("JSON.stringify(SCENES[2].image().getContext('2d').calls)");
  const paint = (...waves) => waves.forEach((n) => run(`SCENES[${n - 1}].image()`));
  paint(1, 3, 5, 6, 24);
  const kept = () => run('SCENES.map((scene, i) => (scene.held() ? i + 1 : 0)).filter(Boolean).join()');
  run('keepScenes(5)');
  assert.equal(kept(), '1,5,6');
  paint(24);
  run('keepScenes(24)');
  assert.equal(kept(), '1,24');
  run('keepScenes(0)'); // title screen
  assert.equal(kept(), '1');
  // if it is needed again it is redrawn the same
  assert.equal(run("JSON.stringify(SCENES[2].image().getContext('2d').calls)"), before);
});

test('a backdrop thrown away halfway does not keep preparing', () => {
  const { run, ctx } = loadScenes();
  const queue = [];
  Object.assign(ctx, {
    warm: (jobs) => queue.push(...jobs),
    cool: (job) => queue.includes(job) && queue.splice(queue.indexOf(job), 1),
  });
  run('warmScene(SCENES[7]); SCENES[7].step(); keepScenes(1)');
  assert.equal(queue.length, 0);
  assert.equal(run('SCENES[7].held()'), false);
});

test('sculpt in steps gives the same pixels as sculpt, even with mirrored parts', () => {
  const { run } = loadScenes();
  run(`
    var pixels = [];
    document = { createElement: () => ({ getContext: () => ({
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: (image) => pixels.push([...image.data].join()),
    }) }) };
    var figure = (p) => {
      p.ball(20, 14, 9, 7, ['#101010', '#404040', '#808080']);
      p.mirror(20, () => { p.limb(12, 20, 3, 6, 34, 2, ['#201008', '#604020', '#a08050']); p.dot(16, 12, '#ffffff'); });
      p.flipped(20, () => p.line(22, 5, 30, 9, '#ff0000'));
      p.poly('10 30L30 30L24 38', ['#001020', '#204060', '#6080a0']);
      p.map(2, 2, ['a.', '.a'], { a: '#00ff00' });
    };
    sculpt(40, 40, figure);
    var slow = sculptSlowly(40, 40, figure);
    while (!slow.next().done);
  `);
  assert.equal(run('pixels.length'), 2);
  assert.equal(run('pixels[0] === pixels[1]'), true);
});

test('Grizzak, Kaelen, Dravok, Morvane and Gorm do not come down; Vessara comes down', () => {
  const { run, goto } = loadGame();
  const drop = (wave) => {
    goto(wave);
    for (let i = 0; i < 60 * 25; i++) run('lives = 5; hurtTimer = 1; drops = []; moveBoss(1 / 60)');
    return run('boss.base - BOSSES[boss.tier].y');
  };
  assert.equal(drop(3), 0);
  assert.equal(drop(9), 0);
  assert.equal(drop(12), 0);
  goto(15);
  for (let i = 0; i < 60 * 25; i++) run('lives = 5; hurtTimer = 1; drops = []; moveBoss(1 / 60)');
  assert.ok(run('boss.y + boss.h') < 200);
  assert.equal(drop(18), 0);
  assert.ok(drop(6) > 10);
});

test('camp: the flame changes at every frame', () => {
  const { run } = loadScenes();
  assert.ok(
    run(
      'Array.from({ length: 200 }, (_, i) => 1.7e12 + i * Camp.FLAME_MS).every((T) => Camp.flameAt(T) !== Camp.flameAt(T + Camp.FLAME_MS) && Camp.flameAt(T) >= 0)',
    ),
  );
});
