const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Morvane at wave 15, already on the field unless intro; until advances to the requested pose */
function morvane({ intro = false, hp = 75, next = 'flames' } = {}) {
  const game = loadGame();
  game.goto(15);
  game.run('walls = []; roll = () => 0');
  const step = 'moveBoss(1 / 60); moveFireballs(1 / 60); fireballs = fireballs.filter((b) => b.y < H)';
  const until = (act) => {
    for (let i = 0; i < 1800; i++) {
      if (game.run('boss.act') === act) return;
      game.run(`hurtTimer = 1; ${step}`);
    }
    assert.fail(`never in pose ${act}`);
  };
  const wait = (seconds) => game.run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) { ${step}; }`);
  const force = (move) => game.run(`pickNecroMove = () => '${move}'; boss.next = '${move}'`);
  if (!intro) {
    until('hover');
    game.run(`boss.hp = ${hp}; boss.opened = { souls: true, vise: true }`);
    force(next);
  }
  game.run('hurtTimer = 0; fireballs = []');
  return { ...game, until, wait, force };
}
/** An arrow right there */
const arrow = (run, x, y) =>
  run(`shots = [{ x: ${x} - 3, y: ${y} - 7, w: 6, h: 14, pow: 1 }]; hitWithShots()`);
const list = (run, code) => JSON.parse(run(`JSON.stringify(${code})`));

test('he enters from the gravestone: three tolls, the bones, the eyes and then the announcement; meanwhile nobody attacks', () => {
  const { run, until } = morvane({ intro: true });
  let tolls = 0;
  Object.assign(run('globalThis'), { playToll: () => tolls++ });
  assert.equal(run('boss.act'), 'grave');
  assert.equal(run('boss.hp'), 75);
  run('keys.f = 1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(12)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), 75);
  for (const act of ['bones', 'kindle']) {
    until(act);
    assert.equal(run('bossSilent()'), true, act);
  }
  assert.equal(tolls, 3);
  until('reveal');
  assert.equal(run('bossSilent()'), false);
  assert.ok(run('bannerTimer') > 0);
  assert.equal(run('boss.skulls.length'), 4);
  until('hover');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 74);
});

test('after every attack he vanishes and reappears elsewhere, where the flame burned; meanwhile he cannot be hit', () => {
  const { run, until, wait } = morvane();
  const before = list(run, 'boss.haunt');
  until('gone');
  const flame = list(run, 'boss.haunt');
  assert.notDeepEqual(flame, before);
  arrow(run, run('bossCenter()'), run('boss.y + 20'));
  run('damageBoss(4)');
  assert.equal(run('boss.hp'), 75);
  wait(0.6);
  assert.equal(run('boss.act'), 'gone');
  wait(0.2);
  assert.equal(run('boss.act'), 'hover');
  assert.deepEqual([run('bossCenter()'), run('boss.y')], flame);
});

test('the skulls get on the line of fire, slowly, and each one stops an arrow', () => {
  const { run, wait } = morvane();
  run('heroX = 288; boss.clock = -99');
  const from = run('boss.guardX');
  wait(0.25);
  assert.ok(Math.abs(run('boss.guardX') - from - 10) < 0.5, '40 per second');
  wait(1);
  const x = run('boss.skulls[1].x');
  arrow(run, x, run('boss.skulls[1].y'));
  assert.equal(run('boss.skulls.length'), 3);
  assert.equal(run('boss.hp'), 75);
  run('boss.skulls = []');
  arrow(run, run('bossCenter()'), run('boss.y + 40'));
  assert.equal(run('boss.hp'), 74);
});

test('every ten seconds he summons only the missing skulls', () => {
  const { run, wait } = morvane();
  run('boss.clock = -99; boss.skullIn = 10; boss.skulls = boss.skulls.slice(0, 1)');
  wait(9.9);
  assert.equal(run('boss.skulls.length'), 1);
  wait(0.2);
  assert.equal(run('boss.skulls.map((o) => o.slot).join()'), '0,1,2,3');
});

test('he attacks with the skulls he has: the more there are, the more flames; while attacking he stays exposed', () => {
  for (const [hp, skulls, flames, speed] of [
    [75, 4, 4, 150],
    [75, 2, 2, 150],
    [75, 0, 1, 110],
    [18, 3, 6, 150],
  ]) {
    const { run, until } = morvane({ hp });
    run(`boss.skullIn = 99; boss.skulls = boss.skulls.slice(0, ${skulls})`);
    until('cast');
    run(
      'boss.archerIn = 99; fired = []; throwFireball = (x, y, vx, vy, look, force) => fired.push({ vy, look, force })',
    );
    let open = false;
    while (run('boss.act') === 'cast') {
      run('moveBoss(1 / 60)');
      open ||= !run('boss.skulls.some((o) => hit(skullBox(o), { x: boss.x, y: boss.y, w: boss.w, h: 400 }))');
    }
    assert.equal(run('fired.length'), flames, `${skulls} skulls`);
    assert.equal(run('fired[0].vy'), speed);
    assert.equal(run('fired[0].force'), 2);
    assert.ok(open);
  }
});

test('a skull broken before its turn does not spit', () => {
  const { run, until } = morvane();
  until('cast');
  run('boss.skulls = boss.skulls.slice(0, 1); fired = 0; throwFireball = () => fired++');
  until('fade');
  assert.equal(run('fired'), 1);
});

test('the skeletons arrive at 50%, three from 25%, and stay on the ledge', () => {
  const { run, wait } = morvane({ hp: 38 });
  run('boss.clock = -99');
  wait(0.1);
  assert.equal(run('boss.archers.length'), 0);
  run('boss.hp = 37');
  wait(0.1);
  assert.equal(run('boss.archers.length'), 2);
  run('boss.hp = 18');
  wait(0.1);
  assert.equal(run('boss.archers.length'), 3);
  const from = list(run, 'boss.archers.map((o) => o.x)');
  wait(2);
  assert.notDeepEqual(list(run, 'boss.archers.map((o) => o.x)'), from);
  wait(10);
  for (const x of list(run, 'boss.archers.map((o) => o.x)')) assert.ok(x >= 0 && x <= 300);
  assert.equal(run('archerBox(boss.archers[0]).y + ARCHER_H'), 118);
});

test('the skeletons shoot an arrow every two seconds, in turn', () => {
  const { run, wait } = morvane({ hp: 37 });
  run('boss.clock = -99; fired = []; throwFireball = (x, y, vx, vy, look, force) => fired.push([x, look])');
  wait(9.9);
  assert.equal(run('fired.length'), 4);
  assert.ok(run('fired.every(([, look]) => look === "bone")'));
  assert.ok(run('Math.abs(fired[0][0] - fired[1][0]) > 60'));
});

test('a skeleton hit stays as bones until Morvane raises them all; meanwhile he does not attack', () => {
  const { run, wait, until } = morvane({ hp: 37 });
  run('boss.clock = -99');
  wait(1);
  const at = list(run, 'archerBox(boss.archers[0])');
  arrow(run, at.x + 10, at.y + 16);
  assert.equal(run('boss.archers[0].down'), true);
  arrow(run, at.x + 10, at.y + 16);
  assert.equal(run('shots.filter((s) => s.dead).length'), 0, 'the bones do not stop the arrows');
  wait(4.8);
  assert.equal(run('boss.act'), 'hover');
  wait(0.3);
  assert.equal(run('boss.act'), 'raise');
  assert.equal(run('boss.archers[0].down'), true);
  until('hover');
  assert.equal(run('boss.archers.some((o) => o.down)'), false);
});

test('the wall opens with two arrows on the same soul, and you can pass through the gap', () => {
  const { run, until, wait } = morvane({ hp: 50, next: 'souls' });
  until('cast');
  assert.equal(run('boss.row.souls.length'), 9);
  run('boss.skulls = []'); // if he reappeared right in front they would stop the arrows
  run('boss.clock = -99; heroX = 4 * SOUL_W + SOUL_W / 2 - 16');
  for (const left of [9, 8]) {
    const at = list(run, 'soulBox(boss.row.souls[4])');
    arrow(run, at.x + 10, at.y + 10);
    assert.equal(run('boss.row.souls.length'), left);
  }
  run('fireballs = []; throwFireball = () => {}');
  wait(5);
  assert.equal(run('boss.row'), null);
  assert.equal(run('lives'), 3);
});

test('while the wall is up he does not attack', () => {
  const { run, until } = morvane({ hp: 50, next: 'souls' });
  until('cast');
  until('hover');
  until('windup');
  assert.ok(run('boss.row === null || boss.row.y >= 300'));
});

test('the whole wall wounds; a barricade shelters and loses a hit', () => {
  const open = morvane({ hp: 50, next: 'souls' });
  open.until('cast');
  open.run('hurtTimer = 0; boss.clock = -99; heroX = 100');
  open.wait(4);
  assert.equal(open.run('lives'), 2);
  const safe = morvane({ hp: 50, next: 'souls' });
  safe.run('buildWalls()');
  safe.until('cast');
  safe.run('hurtTimer = 0; boss.clock = -99; heroX = 64');
  safe.wait(4.5);
  assert.equal(safe.run('lives'), 3);
  assert.equal(safe.run('walls.map((k) => k.hp).join()'), '9,9');
});

test('the Vice leaves the gap under him safe, wounds outside and does not touch the barricades', () => {
  for (const [inside, lives] of [
    [true, 3],
    [false, 2],
  ]) {
    const { run, until, wait, force } = morvane({ hp: 30, next: 'vise' });
    run('buildWalls()');
    force('vise');
    run('boss.act = "hover"; leaveFor()');
    until('cast');
    assert.ok([34, 160, 286].includes(run('bossCenter()')));
    assert.ok(run('boss.archers.length > 0 && boss.archers.every((o) => o.down)'));
    run(
      `fired = 0; throwFireball = () => fired++; fireballs = []; hurtTimer = 0; heroX = ${inside ? 'bossCenter() - 16' : 'bossCenter() < 160 ? 280 : 8'}`,
    );
    wait(3);
    assert.equal(run('lives'), lives);
    assert.ok(run('fired') > 0);
    assert.ok(
      run('!boss.skulls.some((o) => hit(skullBox(o), { x: boss.x, y: boss.y, w: boss.w, h: 400 }))'),
      'he is in reach',
    );
    until('fade');
    assert.equal(run('boss.vise'), null);
    assert.ok(run('boss.archers.every((o) => !o.down)'));
    assert.equal(run('walls.map((k) => k.hp).join()'), '10,10');
  }
});

test('the first time a single Vice, the second two in a row at different spots a second apart, then from one to three', () => {
  const { run, until, force } = morvane({ hp: 30, next: 'vise' });
  run('buildWalls()');
  /** A whole series: the centres, how long they stay closed and the pauses between one and the next */
  const series = () => {
    force('vise');
    run('boss.act = "hover"; fireballs = []; leaveFor()');
    until('cast');
    const seen = [];
    let was = '';
    for (let i = 0; i < 3000; i++) {
      const act = run('boss.act');
      if (act === 'cast' && was !== 'cast') seen.push({ x: run('bossCenter()'), held: 0, rest: 0 });
      if (run('boss.vise && boss.vise.t >= VISE_CLOSE')) seen.at(-1).held += 1 / 60;
      if (run('boss.vises > 0 && !boss.vise')) seen.at(-1).rest += 1 / 60;
      if (act === 'gone')
        assert.ok(run('boss.archers.every((o) => o.down)'), 'the skeletons wait for the end of the series');
      if (act === 'fade' && !run('boss.vises')) break;
      was = act;
      run(
        'hurtTimer = 1; moveBoss(1 / 60); moveFireballs(1 / 60); fireballs = fireballs.filter((b) => b.y < H)',
      );
    }
    assert.ok(run('boss.archers.every((o) => !o.down)'));
    return seen;
  };
  const first = series();
  assert.equal(first.length, 1);
  assert.ok(Math.abs(first[0].held - 1.5) < 0.05, `closed for ${first[0].held}`);
  const second = series();
  assert.equal(second.length, 2);
  assert.notEqual(second[0].x, second[1].x);
  assert.ok(second[0].rest > 0.9 && second[0].rest <= 1.05, `pause of ${second[0].rest}`);
  for (const [dice, count] of [
    [0, 1],
    [0.5, 2],
    [0.99, 3],
  ]) {
    run(`roll = () => ${dice}`);
    const later = series();
    assert.equal(later.length, count);
    later.slice(1).forEach(({ x }, i) => assert.notEqual(x, later[i].x));
  }
});

test('from the farthest edge there is time to get into the corridor', () => {
  const { run, until, force } = morvane({ hp: 30, next: 'vise' });
  force('vise');
  run('boss.act = "hover"; leaveFor()');
  until('cast');
  run('fireballs = []; throwFireball = () => {}; hurtTimer = 0; heroX = bossCenter() < 160 ? 288 : 0');
  run(
    'for (let i = 0; i < 200; i++) { const d = bossCenter() - 16 - heroX; heroX += Math.sign(d) * Math.min(Math.abs(d), 140 / 60); moveBoss(1 / 60); }',
  );
  assert.equal(run('lives'), 3);
});

test('from one corridor to the other you arrive in time, even starting a moment late', () => {
  for (const [from, to] of [
    [34, 286],
    [286, 34],
    [160, 34],
  ]) {
    const { run } = morvane({ hp: 30, next: 'vise' });
    run(
      `act('gone'); boss.vises = 1; boss.next = boss.move = 'vise'; boss.haunt = [${to}, VISE_Y]; fireballs = []; throwFireball = () => {}; hurtTimer = 0; heroX = clamp(${from} - 16, 0, 288)`,
    );
    run(
      `for (let i = 0; i < 240; i++) { const d = ${to} - 16 - heroX; if (i > 21) heroX = clamp(heroX + Math.sign(d) * Math.min(Math.abs(d), 140 / 60), 0, 288); moveBoss(1 / 60); if (boss.act === 'fade') break; }`,
    );
    assert.equal(run('lives'), 3, `from ${from} to ${to}`);
  }
});

test('wall and Vice debut at their threshold; no special twice in a row, never together', () => {
  const { run, goto } = loadGame();
  goto(15);
  const picks = () =>
    new Set(Array.from({ length: 50 }, (_, i) => run(`roll = () => ${i / 50}; pickNecroMove()`)));
  assert.deepEqual([...picks()], ['flames']);
  run('boss.hp = 56');
  assert.equal(run('pickNecroMove()'), 'souls');
  run('boss.hp = 37');
  run('boss.row = { y: 0, souls: [] }');
  assert.deepEqual([...picks()], ['flames'], 'the wall ends first');
  run('boss.row = null');
  assert.equal(run('pickNecroMove()'), 'vise');
  for (const last of ['souls', 'vise']) {
    run(`boss.last = '${last}'`);
    assert.ok(!picks().has(last));
  }
});

test('the explosive arrow sweeps away the skulls and skeletons nearby, and bursts against a skull', () => {
  const { run, wait } = morvane({ hp: 37 });
  run('boss.clock = -99');
  wait(1);
  run('bomb = { x: bossCenter() - 8, y: 260, w: 16, h: 16 }');
  for (let i = 0; i < 90 && run('bomb'); i++) run('moveBomb(1 / 60)');
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.skulls.length'), 0);
  assert.equal(run('boss.hp'), 33);
});

test('finale: everything freezes, nobody can wound, and only at the end does the victory come', () => {
  const { run, wait } = morvane({ hp: 37 });
  run('boss.clock = -99; heroX = 0');
  wait(1);
  run('callRow(); throwFireball(100, 100); boss.hp = 1; score = 0; damageBoss(1)');
  assert.equal(run('boss.act'), 'dying');
  assert.equal(run('[fireballs.length, shots.length, boss.skulls.length, boss.row].join()'), '0,0,0,');
  assert.ok(run('boss.archers.every((o) => o.down)'));
  assert.equal(run('bossSilent()'), true, 'the music is silent');
  run('keys.f = 1; reloadTimer = 0; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(1)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  run('keys.f = 0; for (let i = 0; i < 300; i++) update(1 / 60)');
  assert.equal(run('boss?.act'), 'dying');
  assert.equal(run('lives'), 3);
  assert.equal(run('state'), 'play');
  run('for (let i = 0; i < 60; i++) update(1 / 60)');
  assert.equal(run('boss'), null);
  assert.equal(run('fallen.tier'), 4);
  assert.equal(run('state'), 'clear');
  assert.equal(run('lives'), 4);
});

test('the toll is a valid sound', () => {
  const { run } = loadGame();
  assert.ok(run('lastStep(chipSteps(8000, TOLL_FRAMES, tollScore)).every(Number.isFinite)'));
});

test('whatever Morvane puts back on the field gives 25% less each time, down to zero', () => {
  const { run } = morvane({ hp: 30 });
  const gain = (code) => {
    run('combo = 0; score = 0; shots = [{}]');
    run(code);
    return run('score');
  };
  const skull =
    'boss.skulls = []; callSkulls(); (() => { const k = boss.skulls[0]; hitBones({ x: k.x - 3, y: k.y - 7, w: 6, h: 14 }); })()';
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6].map(() => gain(skull)),
    [30, 23, 15, 8, 0, 0],
  );
  assert.equal(run('charge') > 0, true, 'it charges the explosive arrow anyway');
  const archer = 'boss.skulls = []; moveArchers(0.01); raiseArchers(); hitBones(archerBox(boss.archers[0]))';
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(() => gain(archer)),
    [30, 23, 15, 8, 0],
  );
  const soul = 'boss.skulls = []; callRow(); boss.row.souls[4].hp = 1; hitBones(soulBox(boss.row.souls[4]))';
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(() => gain(soul)),
    [30, 23, 15, 8, 0],
  );
});
