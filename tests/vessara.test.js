const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Vessara at wave 6, already on the field unless intro; wrapped: the cocoon at half health is already over; until advances to the requested pose */
function vessara({ intro = false, hp = 1, wrapped = true } = {}) {
  const game = loadGame();
  game.goto(6);
  game.run('walls = []');
  const until = (act) => {
    for (let i = 0; i < 900; i++) {
      if (game.run('boss.act') === act) return;
      game.run('moveBoss(1 / 60)');
    }
    assert.fail(`never in pose ${act}`);
  };
  if (!intro) until('rest');
  game.run(`boss.wrapped = ${wrapped}`);
  if (hp < 1) game.run(`boss.hp = Math.floor(boss.max * ${hp}); boss.opened = { eggs: true, drop: true }`);
  /** The next move is this one */
  const force = (move) => game.run(`pickWeaverMove = () => '${move}'`);
  const wait = (seconds) =>
    game.run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) moveBoss(1 / 60)`);
  return { ...game, until, force, wait };
}
const shootAt = (run, x, y) =>
  run(`shots = [{ x: ${x} - 3, y: ${y} - 7, w: 6, h: 14, pow: 1 }]; hitWithShots()`);

test('Vessara enters: shadow, eight eyes, then she shows herself with announcement and music; meanwhile nobody attacks', () => {
  const { run, until } = vessara({ intro: true });
  assert.equal(run('boss.act'), 'lurk');
  assert.equal(run('boss.hp'), 45);
  run('keys.f = 1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(12)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), 45);
  until('eyes');
  assert.equal(run('bossSilent()'), true);
  assert.ok(run('bannerTimer') <= 0);
  until('reveal');
  assert.equal(run('bossSilent()'), false);
  assert.ok(run('bannerTimer') > 0);
  until('rest');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 44);
});

test("Vessara walks right and left, at half the ranger's pace, without jumping", () => {
  const { run, force } = vessara();
  force('venom');
  const xs = [];
  for (let i = 0; i < 600; i++) {
    run('moveBoss(1 / 60); fireballs = []');
    assert.notEqual(run('boss.act'), 'jump');
    xs.push(run('boss.x + boss.w / 2'));
  }
  const steps = xs.slice(1).map((x, i) => x - xs[i]);
  assert.ok(Math.abs(Math.max(...steps.map(Math.abs)) - 70 / 60) < 1e-6);
  assert.ok(steps.some((d) => d > 0) && steps.some((d) => d < 0));
  assert.ok(Math.min(...xs) >= 160 - 41 && Math.max(...xs) <= 160 + 41, 'she stays around her area');
});

test('she jumps at every 20% of health lost, into another area', () => {
  const { run, until, force, wait } = vessara();
  force('venom');
  for (let step = 1; step <= 4; step++) {
    run(`boss.hp = boss.max * ${1 - 0.2 * step} - 0.01`);
    until('jump');
    // where she took off from: going back to the centre she may jump sideways again
    const here = run(
      '[0, 1, 2].sort((a, b) => Math.abs(AREAS[a] - boss.leapFrom - boss.w / 2) - Math.abs(AREAS[b] - boss.leapFrom - boss.w / 2))[0]',
    );
    until('rest');
    const area = run('boss.area');
    assert.notEqual(area, here);
    assert.equal(run('boss.x + boss.w / 2'), run(`AREAS[${area}]`));
    for (let i = 0; i < 180; i++) {
      wait(1 / 60);
      assert.notEqual(run('boss.act'), 'jump', 'a single jump per threshold');
    }
    run('fireballs = []');
  }
});

test('after a jump she slowly goes back to the centre, always walking', () => {
  const { run, until, force, wait } = vessara({ hp: 0.79 });
  force('venom');
  until('jump');
  until('rest');
  const landed = run('boss.x + boss.w / 2');
  assert.notEqual(landed, 160);
  run('fireballs = []');
  wait(1);
  assert.ok(Math.abs(run('boss.home') - 160) > 80, 'after a second she is still to the side');
  wait(7);
  assert.equal(run('boss.home'), 160);
  assert.ok(Math.abs(run('boss.x + boss.w / 2') - 160) <= 41);
});

test('after the drop she climbs back up and resumes walking, without jumping', () => {
  const { run, until, force } = vessara({ hp: 0.5 });
  run('boss.leapStep = leapStep()');
  force('drop');
  until('climb');
  force('venom');
  until('rest');
  assert.ok(
    Math.abs(run('boss.home') - run('boss.x + boss.w / 2')) <= 1,
    'she restarts from where she climbed back up',
  );
});

test("Vessara's moves grow as she loses health", () => {
  const moves = (hp) => {
    const { run } = vessara({ hp });
    const found = new Set();
    for (let i = 0; i < 100; i++) found.add(run(`boss.last = ''; roll = () => ${i / 100}; pickWeaverMove()`));
    return [...found].sort().join();
  };
  assert.equal(moves(1), 'venom,web');
  assert.equal(moves(0.75), 'eggs,venom,web');
  assert.equal(moves(0.5), 'drop,eggs,venom,web');
  assert.equal(moves(0.2), 'drop,eggs,venom,web');
});

test("every novelty of Vessara's debuts at its threshold", () => {
  for (const [hp, move] of [
    [33, 'eggs'],
    [22, 'drop'],
  ]) {
    const { run } = vessara();
    run(`boss.hp = ${hp}; boss.opened = { eggs: ${hp < 30} }`);
    assert.equal(run('pickWeaverMove()'), move);
  }
});

test('the big drop splits in three, but hit earlier it disappears completely', () => {
  const { run, until, force } = vessara();
  force('venom');
  until('recover');
  assert.equal(run('fireballs.length'), 1);
  run('fireballs[0].y = SPLIT_Y + 1; moveBoss(1 / 60)');
  assert.equal(run('fireballs.length'), 3);
  run('moveBoss(1 / 60)');
  assert.equal(run('fireballs.length'), 3, 'it splits only once');
  run('fireballs = []; spitVenom()');
  shootAt(run, 'fireballs[0].x + 3', 'fireballs[0].y + 3');
  assert.equal(run('fireballs.filter((b) => !b.dead).length'), 0);
});

test('below 25% she spits twice in a row', () => {
  const { run, until, force } = vessara({ hp: 0.25 });
  force('venom');
  run('boss.leapStep = leapStep()');
  until('recover');
  until('rest');
  assert.equal(run('fireballs.length'), 2);
});

test('the web is destroyed in flight and does no damage', () => {
  const { run } = vessara();
  run('throwWeb()');
  shootAt(run, 'boss.webs[0].x', 'boss.webs[0].y');
  assert.equal(run('boss.webs.length'), 0);
  run('throwWeb(); for (let i = 0; i < 240; i++) moveWebs(1 / 60)');
  assert.equal(run('lives'), 3);
});

test('four eggs, five below 25%; each holds two arrows', () => {
  for (const [hp, count] of [
    [0.7, 4],
    [0.25, 5],
  ]) {
    const { run } = vessara({ hp });
    run('layEggs()');
    assert.equal(run('boss.eggs.length'), count);
    const life = run('boss.hp');
    shootAt(run, 'boss.eggs[0].x', 'boss.eggs[0].y');
    assert.equal(run('boss.eggs.length'), count);
    shootAt(run, 'boss.eggs[0].x', 'boss.eggs[0].y');
    assert.equal(run('boss.eggs.length'), count - 1);
    assert.equal(run('boss.hp'), life);
  }
});

test('the explosive arrow breaks the nearby eggs', () => {
  const { run } = vessara({ hp: 0.7 });
  run(
    'layEggs(); boss.eggs = boss.eggs.slice(0, 1); bomb = { x: boss.eggs[0].x - 8, y: boss.eggs[0].y, w: 16, h: 16 }; explode()',
  );
  assert.equal(run('boss.eggs.length'), 0);
});

test('drop: she stops above the barricades, sprays at the sides and then in the middle, and climbs back up', () => {
  const { run, until, force } = vessara({ hp: 0.5 });
  run('buildWalls()');
  force('drop');
  until('mark');
  until('hang');
  assert.ok(run('boss.y + boss.h') < 300);
  assert.equal(run('fireballs.length'), 0);
  const out = [];
  while (run('boss.act') === 'hang') {
    run('moveBoss(1 / 60)');
    if (run('fireballs.length') !== out.at(-1)) out.push(run('fireballs.length'));
  }
  assert.deepEqual(out, [0, 4, 7]);
  assert.ok(
    run('Math.min(...fireballs.slice(0, 4).map((b) => Math.abs(b.vx)))') >= 40,
    'under her the first spray does not reach',
  );
  until('rest');
  assert.equal(run('boss.y'), run('boss.base'));
  run('update(1 / 60)');
  assert.equal(run('state'), 'play');
  assert.ok(run('walls.every((k) => k.hp === WALL_HP)'));
});

test('three hits during the drop snap the thread: stunned, then she climbs back up', () => {
  const { run, until, force } = vessara({ hp: 0.5 });
  force('drop');
  until('hang');
  for (let i = 0; i < 3; i++) shootAt(run, 'boss.x + 31', 'boss.y + 30');
  assert.equal(run('boss.act'), 'stunned');
  run('fireballs = []');
  until('climb');
  assert.equal(run('fireballs.length'), 0);
  until('rest');
});

test('Vessara defeated, eggs and webs disappear', () => {
  const { run } = vessara({ hp: 0.5 });
  run('layEggs(); throwWeb(); damageBoss(99); for (let i = 0; i < 360; i++) update(1 / 60)');
  assert.equal(run('state'), 'clear');
  assert.equal(run('snared()'), false);
});

test('to try a boss you can start from its wave, with whole barricades and without touching the record', () => {
  const { run } = loadGame();
  run('firstWave = 6; newGame()');
  assert.equal(run('wave'), 6);
  assert.equal(run('boss.tier'), run('BOSSES.indexOf(vessaraBoss)'));
  assert.ok(run('walls.length === 2 && walls.every((k) => k.hp === WALL_HP)'));
  run('score = 999; saveBest()');
  assert.equal(run('best'), 0);
});

test('after the stun she climbs back faster than after a drop gone empty', () => {
  const climb = (hits) => {
    const { run, until, force } = vessara({ hp: 0.5 });
    force('drop');
    until('hang');
    for (let i = 0; i < hits; i++) shootAt(run, 'boss.x + 31', 'boss.y + 30');
    until('climb');
    let steps = 0;
    for (; run('boss.act') === 'climb'; steps++) run('moveBoss(1 / 60)');
    return steps / 60;
  };
  assert.ok(Math.abs(climb(0) - 1) < 0.05);
  assert.ok(Math.abs(climb(3) - 0.4) < 0.05);
});

test('in the web you walk and shoot at half rhythm; the shield cancels it; then it fades', () => {
  const { run } = vessara();
  const walk = () => run('heroX = 100; lastHeroX = 100; keys.r = 1; moveHero(0.1); keys.r = 0; heroX - 100');
  const reload = () => run('reloadTimer = 1; tickTimers(0.1); 1 - reloadTimer');
  const [step, load] = [walk(), reload()];
  run('heroX = 100; throwWeb(); for (let i = 0; i < 150; i++) moveWebs(1 / 60)');
  assert.equal(run('boss.webs[0].stuck'), true);
  run('boss.webs[0].x = 118');
  assert.ok(Math.abs(walk() - step / 2) < 1e-6);
  assert.ok(Math.abs(reload() - load / 2) < 1e-6);
  run('shield = 5');
  assert.ok(Math.abs(walk() - step) < 1e-6);
  run('shield = 0; heroX = 250');
  assert.equal(run('snared()'), false);
  run('boss.webs[0].t = WEB_TIME; moveWebs(1 / 60)');
  assert.equal(run('boss.webs.length'), 0);
});

test('three webs with the rhythm of the traps, each toward where the ranger is at that moment', () => {
  for (const [dice, expected] of [
    [0.1, [0, 1, 2]],
    [0.9, [0, 1, 1]],
  ]) {
    const { run } = vessara();
    run(`roll = () => ${dice}; startWebs()`);
    const thrown = [];
    for (let i = 0; i < 150; i++) {
      run(`heroX = ${i < 30 ? 20 : 260}; moveWebs(1 / 60)`);
      while (thrown.length < run('boss.webs.length')) thrown.push(Math.round((i + 1) / 60));
    }
    assert.deepEqual(thrown, expected);
    assert.ok(run('boss.webs[1].vx > boss.webs[0].vx'));
    for (let i = 0; i < 100; i++)
      assert.notEqual(run(`boss.last = ''; roll = () => ${i / 100}; pickWeaverMove()`), 'web');
  }
});

/** Eggs open and spiders already arrived in front of her */
function guarded(hp = 0.7) {
  const game = vessara({ hp });
  game.run('layEggs(); for (let i = 0; i < 260; i++) moveEggs(1 / 60); fireballs = []');
  return game;
}

test('an egg that opens shoots venom and the spider climbs up to shield her, it does not come down', () => {
  const { run } = vessara({ hp: 0.7 });
  run('layEggs(); boss.eggs = boss.eggs.slice(0, 1); for (let i = 0; i < 181; i++) moveEggs(1 / 60)');
  assert.equal(run('boss.eggs.length'), 0);
  assert.equal(run('fireballs.length'), 1);
  assert.equal(run('imps.length'), 0);
  assert.equal(run('boss.guards.length'), 1);
  const start = run('guardBox(boss.guards[0]).y');
  run('for (let i = 0; i < 60; i++) moveEggs(1 / 60)');
  assert.ok(run('guardBox(boss.guards[0]).y') < start);
});

test('each spider of the shield stops an arrow and dies', () => {
  const { run } = guarded();
  assert.equal(run('boss.guards.length'), 4);
  assert.equal(run('new Set(boss.guards.map((g) => g.dx)).size'), 4);
  const hp = run('boss.hp');
  for (let i = 4; i > 0; i--) {
    shootAt(run, 'guardBox(boss.guards[0]).x + 11', 'guardBox(boss.guards[0]).y + 15');
    assert.equal(run('boss.guards.length'), i - 1);
  }
  assert.equal(run('boss.hp'), hp);
  shootAt(run, 'boss.x + 31', 'boss.y + 40');
  assert.equal(run('boss.hp'), hp - 1);
});

test('while she has the shield acid rains, and she makes no other eggs nor drops', () => {
  const { run } = guarded(0.4);
  run('boss.opened = { eggs: true }');
  for (let i = 0; i < 100; i++) {
    const move = run(`boss.last = ''; roll = () => ${i / 100}; pickWeaverMove()`);
    assert.ok(!['eggs', 'drop'].includes(move), move);
  }
  run('for (let i = 0; i < 120; i++) moveShield(1 / 60)');
  assert.ok(run('fireballs.length') >= 3);
  assert.ok(run('fireballs.every((b) => b.vx === 0 && b.y < 300)'));
  run('fireballs = []; boss.guards = []; for (let i = 0; i < 120; i++) moveShield(1 / 60)');
  assert.equal(run('fireballs.length'), 0);
  assert.equal(run("boss.last = ''; pickWeaverMove()"), 'drop', 'the postponed debut comes later');
});

test('the explosive arrow sweeps the shield away too', () => {
  const { run } = guarded();
  run('bomb = { x: boss.x + 23, y: boss.y + boss.h, w: 16, h: 16 }; explode()');
  assert.equal(run('boss.guards.length'), 0);
  assert.equal(run('boss.max - boss.hp'), run('boss.max - Math.floor(boss.max * 0.7) + 4'));
});

test('the spiders arrange themselves in a half circle around her, symmetric, the central ones lower', () => {
  for (const hp of [0.7, 0.25]) {
    const { run } = guarded(hp);
    const spots = JSON.parse(
      run(
        'JSON.stringify(boss.guards.map(guardBox).map((b) => [b.x + 11 - bossCenter(), b.y + 11 - boss.y - boss.h / 2]))',
      ),
    );
    spots.sort((a, b) => a[0] - b[0]);
    for (const [x, y] of spots) {
      assert.ok(Math.abs((x / SHIELD_X(run)) ** 2 + (y / SHIELD_Y(run)) ** 2 - 1) < 0.01);
      assert.ok(y > 0, "on the ranger's side");
    }
    spots.forEach(([x], i) => assert.ok(Math.abs(x + spots.at(-1 - i)[0]) < 0.01));
    assert.ok(spots[1][1] > spots[0][1] + 15);
  }
});
const SHIELD_X = (run) => run('SHIELD_WIDTH');
const SHIELD_Y = (run) => run('SHIELD_DEPTH');

test('after a few seconds the rain stops and the spiders set off toward the ranger, one at a time', () => {
  const { run } = guarded();
  run('boss.shieldClock = 0; for (let i = 0; i < COVER_TIME * 60 - 30; i++) moveShield(1 / 60)');
  assert.equal(run('boss.guards.length'), 4);
  assert.equal(run('imps.length'), 0);
  run('for (let i = 0; i < 40; i++) moveShield(1 / 60); fireballs = []');
  assert.equal(run('boss.guards.length'), 3);
  assert.equal(run('imps.length'), 1);
  assert.equal(run('imps[0].kind'), 'spider');
  for (const sent of [2, 3, 4]) {
    run('for (let i = 0; i < SEND_EVERY * 60; i++) moveShield(1 / 60)');
    assert.equal(run('imps.length'), sent);
  }
  assert.equal(run('boss.guards.length'), 0);
  assert.equal(run('fireballs.length'), 0, 'it no longer rains');
  run(
    'heroX = 150; walls = []; imps = imps.slice(0, 1); y = imps[0].y; for (let i = 0; i < 60; i++) moveImps(1 / 60)',
  );
  assert.ok(run('imps[0].y') > run('y') + 60, 'it comes down toward the ranger');
});

test('no new eggs while the earlier spiders are still around', () => {
  const { run } = vessara({ hp: 0.7 });
  run("imps = [{ x: 100, y: 200, w: 22, h: 22, kind: 'spider', vx: 0, vy: 0 }]");
  for (let i = 0; i < 100; i++)
    assert.notEqual(run(`boss.last = ''; roll = () => ${i / 100}; pickWeaverMove()`), 'eggs');
});

test('the explosive arrow bursts on the eggs', () => {
  const { run, goto } = loadGame();
  goto(6);
  run(
    "act('rest'); boss.eggs = [{ x: 160, y: 200, t: 0, hp: 2, angle: 1 }]; bomb = { x: 152, y: 260, w: 16, h: 16 }",
  );
  run('for (let i = 0; i < 60 && bomb; i++) { at = bomb.y; moveBomb(1 / 60) }');
  assert.ok(run('at > 200'));
  assert.equal(run('boss.eggs.length'), 0);
});

test('at half health, once, she closes herself in a cocoon: nothing wounds her until its four eggs are broken', () => {
  const { run, until, wait } = vessara({ hp: 0.5, wrapped: false });
  until('cocoon');
  assert.equal(run('boss.eggs.length'), 4);
  run('combo = 7; heroX = 144');
  shootAt(run, run('bossCenter()'), run('boss.y + 30'));
  run('countMisses()');
  assert.equal(run('shots[0].dead'), 1);
  assert.equal(run('combo'), 7, 'the arrow bounces, the combo stays');
  assert.equal(run('boss.hp'), 22);
  run('fireballs = []');
  wait(4);
  assert.equal(run('boss.eggs.length'), 4, 'they do not open by themselves');
  const spat = run('fireballs.length');
  assert.ok(spat >= 3 && spat <= 5, `one at a time: ${spat}`);
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 3; k++) {
      assert.equal(run('boss.act'), 'cocoon');
      run('fireballs = []');
      shootAt(run, run('boss.eggs[0].x'), run('boss.eggs[0].y'));
    }
  until('stunned');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 21);
  wait(1.1);
  assert.equal(run('boss.act'), 'stunned');
  wait(0.2);
  assert.equal(run('boss.act'), 'climb', 'a short window');
  until('rest');
  wait(0.1);
  assert.notEqual(run('boss.act'), 'wrap', 'only once');
});
