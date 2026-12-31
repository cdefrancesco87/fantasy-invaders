const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Dravok at wave 12, already at the top unless intro; until advances to the requested pose */
function dravok({ intro = false, hp = 60, bare = false, lancers = false } = {}) {
  const game = loadGame();
  game.goto(12);
  game.run('walls = []');
  const until = (act) => {
    for (let i = 0; i < 1800; i++) {
      if (game.run('boss.act') === act) return;
      game.run(
        'hurtTimer = 1; moveBoss(1 / 60); moveFireballs(1 / 60); fireballs = fireballs.filter((b) => b.y < H)',
      );
    }
    assert.fail(`never in pose ${act}`);
  };
  if (!intro) until('walk');
  game.run(
    `boss.hp = ${hp}; boss.rebuilt = REBUILD_AT.filter((at) => life() <= at).length; boss.opened = { charge: true, hurl: true, fan: true }; boss.called = ${!lancers}`,
  );
  if (bare) game.run('boss.shields = []');
  const force = (move) => game.run(`pickKnightMove = () => '${move}'; boss.next = ''`);
  const wait = (seconds) =>
    game.run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) moveBoss(1 / 60)`);
  game.run('hurtTimer = 0; fireballs = []');
  return { ...game, until, force, wait };
}
/** An arrow right on shield i */
const strike = (run, i = 0) =>
  run(
    `(() => { const { x, y } = shieldSpot(boss.shields[${i}]); shots = [{ x: x - 3, y: y - 7, w: 6, h: 14, pow: 1 }]; hitWithShots(); })()`,
  );

test('he enters from the throne: looks up, rises, laughs, leaps to the top and then announces himself; meanwhile nobody attacks', () => {
  const { run, until } = dravok({ intro: true });
  let laughs = 0;
  Object.assign(run('globalThis'), { playKnightLaugh: () => laughs++ });
  assert.equal(run('boss.act'), 'throne');
  assert.equal(run('boss.hp'), 60);
  assert.equal(run('boss.y + boss.h'), 282);
  run('keys.f = 1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(12)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), 60);
  for (const act of ['gaze', 'rise', 'laugh', 'leap']) {
    until(act);
    assert.equal(run('bossSilent()'), true, act);
    assert.equal(run('boss.shields.length'), 0);
  }
  assert.equal(laughs, 1);
  until('reveal');
  assert.equal(run('boss.y + boss.h'), 118, 'standing on the gallery');
  assert.equal(run('bossSilent()'), false);
  assert.ok(run('bannerTimer') > 0);
  assert.equal(run('boss.shields.length'), 6);
  until('walk');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 59);
});

test('the laugh ends before the leap', () => {
  const { run } = loadGame();
  assert.ok(run('KNIGHT_LAUGH_FRAMES / CHIP_FPS <= KNIGHT_LAUGH_TIME'));
  run('a = lastStep(chipSteps(8000, KNIGHT_LAUGH_FRAMES, knightLaughScore))');
  assert.ok(run('a.every(Number.isFinite)'));
});

test('the shields go round in three seconds and hold two arrows', () => {
  const { run, wait } = dravok();
  run('boss.next = ""; boss.clock = -99; heroX = bossCenter() - 16');
  const spot = () =>
    run(
      '(() => { const { x, y } = shieldSpot(boss.shields[0]); return { x: x - bossCenter(), y: y - boss.y }; })()',
    );
  const start = spot();
  wait(1.5);
  assert.ok(Math.abs(spot().x + start.x) < 0.5, 'half a turn: on the opposite side');
  wait(1.5);
  assert.ok(Math.abs(spot().x - start.x) < 0.5);
  strike(run);
  assert.equal(run('boss.shields.length'), 6);
  assert.equal(run('boss.shields[0].hp'), 1);
  strike(run);
  assert.equal(run('boss.shields.length'), 5);
  assert.equal(run('boss.hp'), 60, 'the shield protects him');
});

test('an arrow passing between two shields wounds him', () => {
  const { run } = dravok();
  run('boss.spin = 0'); // with six shields, at the bottom centre there is a gap
  run('shots = [{ x: bossCenter() - 3, y: boss.y + boss.h - 5, w: 6, h: 14, pow: 1 }]; hitWithShots()');
  assert.equal(run('boss.hp'), 59);
  assert.equal(run('boss.shields.every((o) => o.hp === 2)'), true);
});

test('all shields broken he stays stunned three seconds, still and without attacking; then he resumes without shields', () => {
  const { run, wait } = dravok();
  for (let i = 0; i < 12; i++) strike(run);
  assert.equal(run('boss.act'), 'stunned');
  const x = run('boss.x');
  wait(2.9);
  assert.equal(run('boss.act'), 'stunned');
  assert.equal(run('boss.x'), x);
  assert.equal(run('fireballs.length'), 0);
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 59);
  wait(0.2);
  assert.equal(run('boss.act'), 'walk');
  assert.equal(run('boss.shields.length'), 0);
});

test('he rebuilds the barrier once at 55% and once at 25%; if stunned, only when he recovers', () => {
  const { run, wait } = dravok({ hp: 34, bare: true });
  run('act("stunned"); damageBoss(1)');
  assert.equal(run('boss.hp'), 33);
  wait(2.9);
  assert.equal(run('boss.act'), 'stunned', 'the threshold does not take the stun away');
  assert.equal(run('boss.shields.length'), 0);
  wait(0.2);
  assert.equal(run('boss.act'), 'walk');
  assert.equal(run('boss.shields.length'), 6);
  run('boss.shields = []; damageBoss(1)');
  assert.equal(run('boss.shields.length'), 0, 'only once');
  run('boss.hp = 16; damageBoss(1)');
  assert.equal(run('boss.shields.length'), 10);
  run('boss.shields = []; damageBoss(1)');
  assert.equal(run('boss.shields.length'), 0);
});

test('the explosive arrow breaks at most three shields', () => {
  const { run } = dravok();
  run('bomb = { x: bossCenter() - 8, y: boss.y + boss.h, w: 16, h: 16 }; explode()');
  assert.equal(run('boss.shields.length'), 3);
});

test('the explosive arrow bursts against a shield', () => {
  const { run } = dravok();
  run('boss.spin = Math.PI / 6; charge = 0; bomb = { x: bossCenter() - 8, y: 250, w: 16, h: 16 }');
  for (let i = 0; i < 60 && run('bomb'); i++) run('moveBomb(1 / 60)');
  assert.equal(run('bomb'), null);
  assert.ok(run('boss.shields.length') < 6);
});

test("he goes back and forth across the ranger's line, faster and faster, without leaving the gallery", () => {
  for (const [hp, pace] of [
    [60, 80],
    [33, 100],
    [15, 120],
  ]) {
    const { run } = dravok({ hp });
    run('boss.called = true; heroX = 288; boss.x = 60; boss.dir = 1; boss.clock = -99');
    run('for (let i = 0; i < 30; i++) moveBoss(1 / 60)');
    assert.ok(Math.abs(run('boss.x') - 60 - pace / 2) < 0.5, `${hp} health`);
    run('heroX = 144; crossed = 0; side = 0');
    run(
      'for (let i = 0; i < 600; i++) { hurtTimer = 1; moveBoss(1 / 60); const now = Math.sign(bossCenter() - 160); if (now && now !== side) { crossed++; side = now; } }',
    );
    assert.ok(run('crossed') >= 6, `he passes ${run('crossed')} times above the ranger`);
    assert.equal(run('boss.y + boss.h'), 118);
  }
});

test('he moves even while he lets the ranger breathe after the slashes', () => {
  const { run, wait } = dravok();
  run('boss.last = "slash"; boss.razed = true; act("walk"); heroX = 250; boss.x = 60; boss.dir = 1');
  wait(1);
  assert.equal(run('boss.act'), 'walk');
  assert.ok(run('boss.x') > 130);
});

test('the fan: longer warning, five spears, the middle one aims at the ranger and between them you are safe', () => {
  const { run, until, force, wait } = dravok({ hp: 33 });
  force('fan');
  until('windup');
  run('heroX = 144; heroSpeed = 0');
  wait(0.5);
  assert.equal(run('fireballs.length'), 0);
  run('while (boss.act === "windup") moveBoss(1 / 60)');
  assert.equal(run('fireballs.length'), 5);
  const land = run('fireballs.map((b) => b.x + 3 + (b.vx * (HERO_Y - b.y)) / b.vy).join()')
    .split(',')
    .map(Number);
  assert.ok(Math.abs(land[2] - 160) < 1, `in the middle ${land[2]}`);
  for (const [spot, hearts] of [
    [land[2], 2],
    [(land[2] + land[3]) / 2, 3],
  ]) {
    run(`heroX = ${spot - 16}; hurtTimer = 0; lives = 3; saved = fireballs.map((b) => ({ ...b }))`);
    run('for (let i = 0; i < 90; i++) { moveFireballs(1 / 60); hitWithFireballs(); } fireballs = saved');
    assert.equal(run('lives'), hearts);
  }
});

test('at 25% he calls two lancers, only once; meanwhile no slashes and no horse', () => {
  const { run, until, wait } = dravok({ hp: 16, lancers: true });
  run('boss.clock = -99');
  wait(0.1);
  assert.equal(run('boss.lancers.length'), 0);
  run('boss.hp = 15');
  wait(0.1);
  assert.equal(run('boss.act'), 'call');
  assert.equal(run('boss.lancers.length'), 2);
  assert.equal(run('suitsAwake'), true);
  assert.equal(
    run('lancerAt({ x: 0, y: 0, w: W, h: H })'),
    undefined,
    'until they have landed they cannot be touched',
  );
  wait(1.5);
  assert.equal(run('boss.act'), 'walk');
  for (let i = 0; i < 100; i++)
    assert.ok(
      ['lance', 'fan', 'hurl'].includes(
        run(`roll = () => ${i / 100}; boss.last = 'lance'; pickKnightMove()`),
      ),
    );
  run('roll = Math.random; boss.lancers = []; boss.clock = 0');
  until('windup');
  run('boss.lances = []; act("walk"); boss.clock = -99');
  wait(1);
  assert.equal(run('boss.act'), 'walk');
  assert.equal(run('boss.lancers.length'), 0, 'they do not come back');
});

test('stunned, he calls the lancers only when he recovers', () => {
  const { run, wait } = dravok({ hp: 16, bare: true, lancers: true });
  run('act("stunned"); damageBoss(1)');
  wait(2.9);
  assert.equal(run('boss.lancers.length'), 0);
  wait(0.3);
  assert.equal(run('boss.lancers.length'), 2);
});

test('the lancers throw in turn, one every second and a half, where they marked the ground', () => {
  const { run, wait } = dravok({ hp: 15, lancers: true });
  wait(1.45);
  run(
    'KNIGHT_ACTS.walk = () => {}; boss.lancerIn = 0; heroX = 100; lancerThrows = []; throwFireball = ((old) => (...a) => { lancerThrows.push(a); old(...a); })(throwFireball)',
  );
  wait(0.1);
  assert.equal(run('boss.lancers.filter((o) => o.warn).length'), 1);
  const mark = run('boss.lancers.find((o) => o.warn).mark');
  assert.equal(mark, 116);
  run('heroX = 250');
  wait(0.8);
  assert.equal(run('lancerThrows.length'), 1);
  assert.ok(
    Math.abs(run('(([x, y, vx, vy]) => x + 3 + (vx * (HERO_Y - y)) / vy)(lancerThrows[0])') - 116) < 1,
    'the aim is not corrected',
  );
  wait(1.5);
  assert.equal(run('lancerThrows.length'), 2);
  assert.notEqual(run('lancerThrows[0][0]'), run('lancerThrows[1][0]'), 'it is the other one');
});

test('a lancer falls with three arrows and gives points; Dravok stays between them', () => {
  const { run, wait } = dravok({ hp: 15, bare: true, lancers: true });
  wait(1.45);
  run('boss.shields = []; heroX = 0; boss.clock = -99');
  wait(6);
  assert.ok(run('boss.x > boss.lancers[0].x + 20'));
  const shoot = () =>
    run('fireballs = []; shots = [{ x: boss.lancers[0].x - 3, y: 90, w: 6, h: 14, pow: 1 }]; hitWithShots()');
  run('score = 0; combo = 0');
  shoot();
  shoot();
  assert.equal(run('boss.lancers.length'), 2);
  const before = run('score');
  shoot();
  assert.equal(run('boss.lancers.length'), 1);
  assert.ok(run('score') - before >= 100);
  assert.equal(run('boss.hp'), 15);
});

test('the spear has a warning; they are two in a row', () => {
  for (const [hp, count] of [
    [45, 2],
    [15, 2],
  ]) {
    const { run, until, force, wait } = dravok({ hp });
    force('lance');
    until('windup');
    wait(0.4);
    assert.equal(run('fireballs.length'), 0);
    wait(0.85);
    assert.equal(run('fireballs.length'), count);
    assert.equal(run('fireballs[0].look'), 'lance');
    assert.equal(run('fireballs[0].vy'), run('LANCE_SPEED'));
  }
});

test('the slash breaks with five arrows and wounds the ranger', () => {
  const { run, until, force, wait } = dravok();
  force('slash');
  until('strike');
  assert.equal(run('boss.slashes.length'), 1);
  run('boss.slashes[0].y = 200');
  for (let i = 0; i < 5; i++) {
    assert.equal(run('boss.slashes.length'), 1);
    run(
      '(() => { const [, , , cut] = slashBoxes(boss.slashes[0]); shots = [{ x: cut.x + 2, y: cut.y, w: 6, h: 14, pow: 1 }]; hitWithShots(); })()',
    );
  }
  assert.equal(run('boss.slashes.length'), 0);
  run(
    'boss.clock = -99; hurtTimer = 0; heroX = 100; swing(); boss.slashes[0].x = 100; boss.slashes[0].y = 330',
  );
  wait(0.3);
  assert.equal(run('lives'), 2);
});

test('on the barricade the slash stops whole and breaks two stones where it lands', () => {
  for (const [x, hp] of [
    [45, '6,10'],
    [100, '6,10'],
    [180, '10,6'],
  ]) {
    const { run, wait } = dravok();
    run(
      `boss.clock = -99; buildWalls(); swing(); Object.assign(boss.slashes[0], { x: ${x}, y: 280, vx: 0 }); heroX = 280`,
    );
    wait(0.4);
    assert.equal(run('boss.slashes.length'), 0, `from ${x}`);
    assert.equal(run('walls.map((k) => k.hp).join()'), hp);
    assert.equal(run('lives'), 3);
  }
});

test('two slashes, 0.9 s apart, each toward where the ranger is; then a pause to breathe', () => {
  for (const setup of ['walls = []', 'buildWalls()']) {
    const { run, until, force, wait } = dravok({ hp: 33 });
    run(setup);
    force('slash');
    until('windup');
    run('boss.x = 143; heroX = 60');
    until('strike');
    const lands = () =>
      run(
        '(() => { const o = boss.slashes.at(-1); return o.x + SLASH_W / 2 + (o.vx * (HERO_Y - SLASH_DEPTH - o.y)) / SLASH_SPEED; })()',
      );
    assert.ok(Math.abs(lands() - 76) < 1);
    run('heroX = 240; hurtTimer = 99');
    wait(0.8);
    assert.equal(run('boss.swings.length'), 1, 'the time to step out');
    wait(0.15);
    assert.equal(run('boss.swings.length'), 0);
    assert.ok(Math.abs(lands() - 256) < 1);
    until('walk');
    force('lance');
    wait(1.2);
    assert.equal(run('boss.act'), 'walk');
    wait(0.2);
    assert.equal(run('boss.act'), 'windup');
  }
});

test('whoever keeps moving dodges both slashes, whoever stands still in the open is hit', () => {
  for (const [dodge, lives] of [
    [true, 3],
    [false, 2],
  ]) {
    const { run, until, force, wait } = dravok();
    force('slash');
    until('strike');
    run('hurtTimer = 0; heroX = 144; pickKnightMove = () => "lance"');
    for (let i = 0; i < 60 * 2.2; i++) {
      if (dodge) run('heroX = Math.min(288, heroX + 70 / 60)');
      run('hurtTimer -= 1 / 60; lives = Math.max(2, lives)');
      wait(1 / 60);
    }
    assert.equal(run('lives'), lives);
  }
});

test('the charge crosses the field; where the ranger is a stone falls, and between one stone and the next you are safe', () => {
  const { run, until, force } = dravok({ hp: 45 });
  run('heroX = 100; boss.x = 40');
  force('charge');
  until('charge');
  assert.equal(run('boss.dir'), 1);
  until('walk');
  const columns = run('fireballs.map((b) => b.x + 3).join()').split(',').map(Number);
  assert.ok(columns.length >= 4);
  assert.ok(columns.some((x) => (x - run('boss.column')) % 48 === 0));
  columns.slice(1).forEach((x, i) => assert.equal(Math.round(x - columns[i]), 48));
  // halfway between two columns no stone touches the ranger
  run(`heroX = ${columns[1] + 24 - 16}; hurtTimer = 0; lives = 3`);
  run('for (let i = 0; i < 180; i++) { moveFireballs(1 / 60); hitWithFireballs(); }');
  assert.equal(run('lives'), 3);
});

test('from 55% the charge goes there and back', () => {
  for (const [hp, laps] of [
    [45, 1],
    [33, 2],
  ]) {
    const { run, until, force } = dravok({ hp });
    force('charge');
    until('charge');
    const seen = new Set();
    while (run('boss.act') === 'charge') {
      seen.add(run('boss.dir'));
      run('hurtTimer = 1; moveBoss(1 / 60)');
    }
    assert.equal(seen.size, laps);
  }
});

test('the charge waits until there are no other shots in flight', () => {
  const { run, force, wait } = dravok({ hp: 45 });
  force('charge');
  run('throwFireball(10, 0, 0, 0)');
  wait(3);
  assert.equal(run('boss.act'), 'walk');
  run('fireballs = []');
  wait(0.1);
  assert.equal(run('boss.act'), 'windup');
});

test('the thrown shield bounces, wounds and goes back to its place; broken in flight it is lost', () => {
  const { run, until, force, wait } = dravok({ hp: 30 });
  force('hurl');
  run('heroX = 280');
  until('strike');
  assert.equal(run('boss.shields.filter((o) => o.fly).length'), 1);
  assert.equal(run('boss.shields.length'), 6);
  run('pickKnightMove = () => "lance"; boss.lances = []; hurtTimer = 99');
  let floor = 0;
  for (let i = 0; i < 60 * 4 && run('boss.shields.some((o) => o.fly)'); i++) {
    floor = Math.max(floor, run('boss.shields.find((o) => o.fly).fly.y'));
    run('moveBoss(1 / 60)');
  }
  assert.ok(floor > 340 && floor < 390, `reaches ${floor}`);
  assert.equal(run('boss.shields.some((o) => o.fly)'), false, 'it is back');
  assert.equal(run('boss.shields.length'), 6);

  run(
    'hurtTimer = 0; lives = 3; hurlShield(); Object.assign(boss.shields.find((o) => o.fly).fly, { x: heroX + 16, y: 350 })',
  );
  wait(0.05);
  assert.equal(run('lives'), 2);
  const i = run('boss.shields.findIndex((o) => o.fly)');
  strike(run, i);
  strike(run, i);
  assert.equal(run('boss.shields.length'), 5);
});

test('without shields he does not throw any: the spear instead', () => {
  const { run } = dravok({ hp: 30, bare: true });
  for (let i = 0; i < 100; i++)
    assert.notEqual(run(`boss.last = 'lance'; roll = () => ${i / 100}; pickKnightMove()`), 'hurl');
});

test('charge and thrown shield debut at their threshold; no special move twice in a row', () => {
  const { run } = dravok();
  run('boss.opened = {}; boss.last = "lance"');
  for (let i = 0; i < 50; i++)
    assert.ok(['lance', 'slash'].includes(run(`roll = () => ${i / 50}; pickKnightMove()`)));
  run('boss.hp = 45');
  assert.equal(run('pickKnightMove()'), 'charge');
  run('boss.hp = 33');
  assert.equal(run('pickKnightMove()'), 'fan');
  assert.equal(run('pickKnightMove()'), 'hurl');
  for (const last of ['fan', 'slash', 'charge', 'hurl']) {
    for (let i = 0; i < 50; i++)
      assert.notEqual(run(`boss.last = '${last}'; roll = () => ${i / 50}; pickKnightMove()`), last);
  }
});

test('behind the last barrier nothing wounds him: every shield, one arrow each, has to go', () => {
  const { run } = dravok({ hp: 16, bare: true });
  run('boss.rebuilt = 1; damageBoss(1); boss.shields.forEach((iron) => (iron.t = 1))');
  assert.equal(run('boss.hp'), 15);
  assert.ok(run('boss.shields.every((iron) => iron.hp === 1)'));
  run('combo = 9; boss.shields.length = 1; damageBoss(4)');
  assert.equal(run('boss.hp'), 15);
  run('boss.shields[0].slot = 0; boss.spin = 0'); // off to the side: the way to him is open
  run(
    'shots = [{ x: bossCenter() - 3, y: boss.y + 20, w: 6, h: 14, pow: 1 }]; hitWithShots(); countMisses()',
  );
  assert.equal(run('shots[0].dead'), 1);
  assert.equal(run('boss.hp'), 15);
  assert.equal(run('combo'), 9);
  run('crackShield(boss.shields[0])');
  assert.equal(run('boss.act'), 'stunned');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 14);
  run('moveBoss(1.6)');
  assert.equal(run('boss.act'), 'walk', 'a window half as long as the others');
});
