const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Kaelen at wave 9, already on the field unless intro; stormed: the storm at half health is already over; until advances to the requested pose */
function kaelen({ intro = false, hp = 1, stormed = true } = {}) {
  const game = loadGame();
  game.goto(9);
  game.run('walls = []');
  const until = (act) => {
    for (let i = 0; i < 1200; i++) {
      if (game.run('boss.act') === act) return;
      game.run('moveBoss(1 / 60)');
    }
    assert.fail(`never in pose ${act}`);
  };
  if (!intro) until('walk');
  game.run(`boss.stormed = ${stormed}`);
  if (hp < 1) game.run(`boss.hp = Math.floor(boss.max * ${hp}); boss.opened = { rain: true, run: true }`);
  /** The next move is this one, and the explosive arrow does not get in the way */
  const force = (move) => game.run(`pickArcherMove = () => '${move}'; boss.fuse = -999`);
  const wait = (seconds) =>
    game.run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) moveBoss(1 / 60)`);
  return { ...game, until, force, wait };
}
const shootAt = (run, x, y) =>
  run(`shots = [{ x: ${x} - 3, y: ${y} - 7, w: 6, h: 14, pow: 1 }]; hitWithShots()`);

test('Kaelen enters from behind, turns, plants an arrow and then announces himself; meanwhile nobody attacks', () => {
  const { run, until } = kaelen({ intro: true });
  assert.equal(run('boss.act'), 'shadow');
  assert.equal(run('boss.hp'), 45);
  run('keys.f = 1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(12)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), 45);
  until('turn');
  assert.equal(run('bossSilent()'), true);
  assert.equal(run('boss.planted'), null);
  until('reveal');
  assert.ok(run('boss.planted.x'));
  assert.equal(run('lives'), 3, 'the planted arrow does not wound');
  assert.equal(run('bossSilent()'), false);
  assert.ok(run('bannerTimer') > 0);
  until('walk');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 44);
});

test("he walks at 120 looking for the ranger's line, without leaving the field and without dodging", () => {
  const { run, force } = kaelen();
  force('aimed');
  for (const spot of [0, 288]) {
    run(`heroX = ${spot}`);
    let near = false;
    for (let i = 0; i < 400; i++) {
      const before = run('boss.x');
      run('shots = [{ x: boss.x + 10, y: boss.y + boss.h + 20, w: 6, h: 14 }]; moveBoss(1 / 60)');
      const step = Math.abs(run('boss.x') - before);
      assert.ok(step <= 2.001, `passo ${step}`);
      assert.ok(run('boss.x') >= 4 && run('boss.x + boss.w') <= 316);
      if (Math.abs(run('bossCenter() - heroX - 16')) < 24) near = true;
    }
    assert.ok(near);
  }
});

test('he stops to draw his bow for half a second before shooting', () => {
  const { run, until, force, wait } = kaelen();
  force('aimed');
  until('draw');
  const x = run('boss.x');
  wait(0.45);
  assert.equal(run('boss.x'), x);
  assert.equal(run('fireballs.length'), 0);
  wait(0.1);
  assert.equal(run('fireballs.length'), 1);
  assert.equal(run('fireballs[0].vy'), run('ARROW_SPEED'));
});

test('from 50% the aimed arrow is double', () => {
  for (const [hp, count] of [
    [0.7, 1],
    [0.5, 2],
  ]) {
    const { run, until, force } = kaelen({ hp });
    force('aimed');
    until('loose');
    until('walk');
    assert.equal(run('fireballs.length'), count);
  }
});

test('the triple opens three arrows in a fan', () => {
  const { run, until, force } = kaelen();
  force('triple');
  until('loose');
  run('moveBoss(1 / 60)');
  assert.equal(run('new Set(fireballs.map((b) => b.vx)).size'), 3);
});

test('the moves grow with the thresholds and every novelty debuts at its own', () => {
  const moves = (hp) => {
    const { run } = kaelen({ hp });
    const found = new Set();
    for (let i = 0; i < 100; i++) found.add(run(`boss.last = ''; roll = () => ${i / 100}; pickArcherMove()`));
    return [...found].sort().join();
  };
  assert.equal(moves(1), 'aimed,triple');
  assert.equal(moves(0.75), 'aimed,rain,triple');
  assert.equal(moves(0.5), 'aimed,rain,run,triple');
  assert.equal(moves(0.2), 'aimed,rain,run,triple');
  for (const [hp, move] of [
    [33, 'rain'],
    [22, 'run'],
  ]) {
    const { run } = kaelen();
    run(`boss.hp = ${hp}; boss.opened = { rain: ${hp < 30} }`);
    assert.equal(run('pickArcherMove()'), move);
  }
});

test('never the same special move twice in a row', () => {
  const { run } = kaelen({ hp: 0.4 });
  for (const move of ['triple', 'rain', 'run']) {
    for (let i = 0; i < 100; i++)
      assert.notEqual(run(`boss.last = '${move}'; roll = () => ${i / 100}; pickArcherMove()`), move);
  }
});

test('the rain warns for a second at five points, one where the ranger is; the barricades shelter', () => {
  const { run } = kaelen();
  run('heroX = 100; startRain()');
  assert.equal(run('boss.rain.length'), 5);
  assert.ok(run('boss.rain.some((r) => r.x === 116)'));
  run('for (let i = 0; i < 58; i++) moveRain(1 / 60)');
  assert.equal(run('fireballs.length'), 0);
  run('for (let i = 0; i < 4; i++) moveRain(1 / 60)');
  assert.equal(run('fireballs.length'), 5);
  assert.ok(run('fireballs.every((b) => b.vx === 0)'));
  run(
    'buildWalls(); heroX = 64; fireballs = [{ x: 77, y: -10, w: 6, h: 6, vx: 0, vy: RAIN_FALL, look: "arrow" }]',
  );
  run('for (let i = 0; i < 60; i++) { moveFireballs(1 / 30); hitWithFireballs(); }');
  assert.equal(run('lives'), 3);
  run(
    'walls = []; heroX = 100; startRain(); for (let i = 0; i < 120; i++) { moveRain(1 / 60); moveFireballs(1 / 60); hitWithFireballs(); }',
  );
  assert.equal(run('lives'), 2, 'whoever stands still gets hit');
});

test('the run crosses the field with five arrows, then he is out of breath and still', () => {
  const { run, until, force, wait } = kaelen({ hp: 0.5 });
  force('run');
  run('heroX = 0; boss.x = 30');
  until('run');
  until('tired');
  assert.equal(run('fireballs.length'), 5);
  assert.ok(run('boss.x') > 200);
  const x = run('boss.x');
  wait(1.1);
  assert.equal(run('boss.act'), 'tired');
  assert.equal(run('boss.x'), x);
  wait(0.2);
  assert.equal(run('boss.act'), 'walk');
});

test('the explosive arrow charges in 12 seconds, at any health', () => {
  for (const hp of [1, 0.25]) {
    const { run } = kaelen({ hp });
    run('boss.fuse = 0');
    let t = 0;
    for (; !run('boss.bolt') && t < 20; t += 1 / 60)
      run('moveBoss(1 / 60); fireballs = []; boss.rain = []; hurtTimer = 9');
    assert.ok(t > 12 && t < 15.5, `${hp}: ${t}`);
    assert.ok(run('boss.fuse') < 0.1);
  }
});

test('three arrows make it burst in flight; near him it takes 4 hits off him, far away none', () => {
  for (const [down, lost] of [
    [30, 4],
    [170, 0],
  ]) {
    const { run } = kaelen();
    run(`throwBolt(); boss.bolt.y = boss.y + boss.h + ${down}`);
    for (let i = 0; i < 3; i++) {
      assert.ok(run('boss.bolt'));
      shootAt(run, 'boss.bolt.x', 'boss.bolt.y');
    }
    assert.equal(run('boss.bolt'), null);
    assert.equal(run('boss.max - boss.hp'), lost);
    assert.equal(run('lives'), 3);
  }
});

test('his explosive on the ranger wounds, with the shield it does not', () => {
  const { run } = kaelen();
  for (const [shield, lives] of [
    [5, 3],
    [0, 2],
  ]) {
    run(
      `walls = []; heroX = 100; shield = ${shield}; hurtTimer = 0; throwBolt(); Object.assign(boss.bolt, { x: 116, y: 330, vx: 0 })`,
    );
    run('for (let i = 0; i < 60; i++) moveBolt(1 / 60)');
    assert.equal(run('lives'), lives);
  }
});

test('our explosive cancels his', () => {
  const { run } = kaelen();
  run('throwBolt(); bomb = { x: 10, y: 250, w: 16, h: 16 }; explode()');
  assert.equal(run('boss.bolt'), null);
});

test('Kaelen defeated, the wave ends even with arrows in the air', () => {
  const { run } = kaelen({ hp: 0.5 });
  run('startRain(); throwBolt(); damageBoss(99); for (let i = 0; i < 360; i++) update(1 / 60)');
  assert.equal(run('state'), 'clear');
});

test('at half health, once, two rows of arrows come down three times; after each he shows himself above the last gap', () => {
  const { run, until, wait } = kaelen({ hp: 0.5, stormed: false });
  run('var gaps = []');
  run(`const loose = looseRow; looseRow = () => { fireballs = []; loose(); gaps.push(boss.gap); globalThis.rowsOk = (globalThis.rowsOk ?? true) &&
    fireballs.every((b, i, all) => Math.abs(b.x + 3 - boss.gap) >= 38 && (!i || b.x - all[i - 1].x === 16 || (all[i - 1].x < boss.gap && b.x > boss.gap))); }`);
  until('leave');
  const fuse = run('boss.fuse');
  for (let i = 1; i <= 3; i++) {
    until('storm');
    run('damageBoss(5); moveBoss(1 / 60)');
    assert.ok(Math.abs(run('fireballs[0].vy') - 170 * (1 + 0.15 * (i - 1))) < 1e-6, 'faster and faster');
    until('peek');
    assert.equal(run('gaps.length'), 2 * i);
    assert.ok(
      Math.abs(run('bossCenter()') - run('boss.gap')) < 20,
      'whoever went through the gap is under him',
    );
    assert.equal(run('boss.hp'), 23 - i, 'behind the wall nothing touches him');
    run('damageBoss(1); fireballs = []');
    wait(1);
    assert.equal(run('fireballs.length'), 3, 'he shoots the triple');
  }
  assert.equal(run('rowsOk'), true);
  assert.equal(run('boss.fuse'), fuse, 'his explosive does not charge meanwhile');
  const gaps = JSON.parse(run('JSON.stringify(gaps)'));
  gaps.slice(1).forEach((gap, i) => {
    assert.ok(gap >= 38 && gap <= 282);
    assert.ok(Math.abs(gap - gaps[i]) <= 70, 'it can be reached before the next row');
  });
  wait(0.5);
  assert.equal(run('boss.act'), 'walk', 'no stun');
  wait(1);
  assert.notEqual(run('boss.act'), 'leave', 'only once');
});

test('during the storm the ranger shoots: he can break the arrows, and a missed shot does not cost the combo', () => {
  const { run, until } = kaelen({ hp: 0.5, stormed: false });
  until('storm');
  run('moveBoss(1 / 60); keys.f = 1; reloadTimer = -1; combo = 12; shoot()');
  assert.equal(run('shots.length'), 1);
  run('shots[0].y = -20; countMisses()');
  assert.equal(run('combo'), 12);
  run('shots = [{ x: fireballs[0].x, y: fireballs[0].y, w: 6, h: 14, pow: 1 }]; hitWithShots()');
  assert.equal(run('fireballs[0].dead'), 1);
  until('peek');
  run('shots = [{ x: 0, y: -20, w: 6, h: 14 }]; countMisses()');
  assert.equal(run('combo'), 0, 'with him in sight it does');
});
