// The short field of the handheld console: js/core/field.js
const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness.js');

const small = () => loadGame(undefined, { small: true });
const HORDES = Array.from({ length: 24 }, (_, i) => i + 1).filter((n) => n % 3);

test('on the console the field is 4:3, on the web it stays 320x400', () => {
  assert.equal(small().run('[W, H].join()'), '360,270');
  assert.equal(loadGame().run('[W, H, HERO_Y, WALL_Y, PACE].join()'), '320,400,352,320,1');
});

test('on the console the hordes have 3 rows of 9, with every kind of the web wave', () => {
  const { run, goto } = small();
  for (const n of HORDES) {
    goto(n);
    assert.equal(run('foes.length'), 27, `wave ${n}`);
    assert.equal(run('new Set(foes.map((f) => f.r)).size'), 3);
    assert.equal(run(`waveRows(${n}).every((kind) => foes.some((f) => f.kind === kind))`), true);
    assert.equal(
      run('foes.every((f) => f.kind && f.x > 4 && f.x + f.w < W - 4 && f.y + f.h < WALL_Y - 50)'),
      true,
    );
  }
});

test('on the console barricades and ranger are in the field, with three equal gaps', () => {
  const { run } = small();
  assert.equal(
    run('WALL_X[0] === 80 && WALL_X[1] - WALL_X[0] - WALL_W === 80 && W - WALL_X[1] - WALL_W === 80'),
    true,
  );
  assert.equal(run('HERO_Y + 28 < H && WALL_Y < HERO_Y'), true);
});

test('on the console no boss reaches the ranger by itself, not even the dragon in his dive', () => {
  for (let n = 3; n <= 24; n += 3) {
    const { run, goto } = small();
    goto(n);
    run("state = 'play'; for (let i = 0; i < 1500 && entering(); i++) { lives = 3; update(1 / 60) }");
    if (n === 24) run('boss.steel = 0; takeOff(); boss.act = "glide"');
    run('for (let i = 0; i < 3600; i++) { lives = 3; hurtTimer = 1; update(1 / 60) }');
    assert.equal(run('state'), 'play', `wave ${n}`);
  }
});

test("on the console Morvane's skulls spit from above the barricades, wherever he is", () => {
  const { run, goto } = small();
  goto(15);
  run("state = 'play'; for (let i = 0; i < 1500 && entering(); i++) { lives = 3; update(1 / 60) }");
  const lowest = run(
    'Math.max(...HAUNTS.map(([, y]) => y + boss.h)) + Math.max(...SKULL_SPREAD.map(([, dy]) => dy)) + SKULL_SIZE / 2',
  );
  assert.ok(lowest <= run('WALL_Y - 20'), `${lowest}`);
});

test('aimed shots lead the ranger by their real speed, slower on the console', () => {
  for (const game of [small(), loadGame()]) {
    const { run, goto } = game;
    goto(1);
    // aimAt gives sideways units per unit of height: at the ranger's height it must be where he will be
    const error = run(`heroX = 100; heroSpeed = 100;
      const seconds = 100 / (150 * PACE);
      const x = 116;
      Math.abs(aimAt(x - 3, HERO_Y - 100, 150) * 100 - 100 * KNIFE_LEAD * seconds)`);
    assert.ok(error < 0.01, `${error}`);
    assert.equal(run('aimAt(50, 60, 150 * PACE, 1) === aimAt(50, 60, 150)'), true); // speeds that are already slowed
    run('wave = 20');
    assert.ok(run('Math.abs(target(HERO_Y - 60, 200) - 116 - (100 * 0.7 * 60) / (200 * PACE))') < 0.01);
  }
});

test("on the console every egg of Vessara's cocoon is above the barricades and can be hit from a gap", () => {
  const { run } = small();
  assert.equal(run('KNOTS.every(([x, y]) => x > 20 && x < W - 20 && y + EGG_SIZE / 2 < WALL_Y - 30)'), true);
  // an arrow is 6 wide: at least 8 units of the egg stick out of the barricade
  const clear = '([x]) => WALL_X.every((l) => x - EGG_SIZE / 2 < l - 8 || x + EGG_SIZE / 2 > l + WALL_W + 8)';
  assert.equal(run(`KNOTS.every(${clear})`), true);
});

test("on the console Mimeth's silhouettes come down over the gaps between the barricades", () => {
  const { run } = small();
  assert.equal(run('MASQUE_SPOTS.every((x) => WALL_X.every((l) => x < l || x > l + WALL_W))'), true);
});

test("on the console the way through Kaelen's storm can always be reached, and he comes back over it", () => {
  const { run, goto } = small();
  goto(9);
  run("state = 'play'; for (let i = 0; i < 1500 && entering(); i++) { lives = 3; update(1 / 60) }");
  run('boss.hp = Math.ceil(boss.max * 0.5); walls = []; act("walk"); boss.bolt = null; startStorm()');
  // whoever heads for the gap of the lowest row still to pass is never hit
  const hits = run(`let wounds = 0; let storms = 0; let rows = [];
    hurt = () => wounds++;
    for (let i = 0; i < 1800 && boss.storms; i++) {
      const was = boss.rows;
      update(1 / 60);
      if (boss.rows > was) rows.push({ gap: boss.gap, y: -10, v: STORM_SPEED * stormPace() * PACE });
      for (const r of rows) r.y += r.v / 60;
      rows = rows.filter((r) => r.y < HERO_Y + 24);
      const to = rows.length ? rows[0].gap - 16 : heroX;
      keys.l = heroX - to > 3 ? 1 : 0;
      keys.r = to - heroX > 3 ? 1 : 0;
      if (boss.act === 'peek') { storms++; fireballs = []; rows = []; }
    }
    [wounds, storms > 0, boss.storms].join()`);
  assert.equal(hits, '0,true,0');
});
