const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

test('new game: wave 1, three lives, horde and barricades', () => {
  const { run } = loadGame();
  run('newGame()');
  assert.equal(run('wave'), 1);
  assert.equal(run('lives'), 3);
  assert.ok(run('foes.length') >= 24);
  assert.ok(run('walls.length') > 0);
  assert.equal(run('boss'), null);
});

test('a boss every three waves, the dragon at the twenty-first', () => {
  const { run, goto } = loadGame();
  [3, 6, 9, 12, 15, 18, 21, 24].forEach((wave, tier) => {
    goto(wave);
    assert.equal(run('boss.tier'), tier);
    assert.equal(run('foes.length'), 0);
  });
  assert.equal(run('BOSSES.length'), 8);
  assert.equal(run('boss.tier'), run('DRAGON'));
});

test('dragon phases by health', () => {
  const { run, goto } = loadGame();
  goto(24);
  const phase = (ratio) => run(`boss.hp = boss.max * ${ratio}; dragonPhase()`);
  assert.equal(phase(1), 1);
  assert.equal(phase(0.6), 2);
  assert.equal(phase(0.2), 3);
});

test('a hit that skips two thresholds leads to the third phase', () => {
  const { run, goto } = loadGame();
  goto(24);
  run('damageBoss(boss.max * 0.8)');
  assert.equal(run('dragonPhase()'), 3);
});

test('the diving dragon comes down and then goes back to its height', () => {
  const { run, goto } = loadGame();
  goto(24);
  run('boss.hp = boss.max / 2; startDive()');
  let lowest = 0;
  for (let i = 0; i < 400; i++) {
    run('moveBoss(0.016)');
    lowest = Math.max(lowest, run('boss.y'));
  }
  assert.ok(lowest > 180, `it comes down only to ${lowest}`);
  assert.equal(run('boss.dive'), null);
  assert.ok(run('boss.y') < 120);
});

test('invulnerable after a hit, shield included', () => {
  const { run } = loadGame();
  run('newGame()');
  const shoot = () =>
    run('fireballs = [{ x: heroX + 14, y: HERO_Y + 8, w: 6, h: 6, vx: 0, vy: 0 }]; hitWithFireballs()');
  run('walls = []');
  shoot();
  shoot();
  assert.equal(run('lives'), 2);
  run('tickTimers(1.9)');
  shoot();
  assert.equal(run('lives'), 2, 'two whole seconds');
  run('tickTimers(0.2)');
  shoot();
  assert.equal(run('lives'), 1);
  run('lives = 2; hurtTimer = 0; shield = 5');
  shoot();
  assert.equal(run('lives'), 2);
});

test('triple arrow: three arrows together', () => {
  const { run } = loadGame();
  run("newGame(); keys.f = 1; collect({ type: 'triple', x: 0, y: 0 }); shoot()");
  assert.equal(run('shots.length'), 3);
});

test('explosive arrow only if charged, and it hits the horde', () => {
  const { run } = loadGame();
  run('newGame(); fireBomb()');
  assert.equal(run('bomb'), null);
  run('charge = BOMB_HITS; fireBomb()');
  const before = run('foes.length');
  run('bomb.y = foes[0].y; bomb.x = foes[0].x; explode()');
  assert.ok(run('foes.length') < before);
  assert.equal(run('charge'), 0);
});

test('while paused nothing moves on', () => {
  const { run } = loadGame();
  run('newGame(); pauseGame()');
  const before = run('JSON.stringify([foes, stepTimer, fireTimer])');
  run('for (let i = 0; i < 100; i++) update(0.033)');
  assert.equal(run('JSON.stringify([foes, stepTimer, fireTimer])'), before);
});

test('beating the dragon wins, and the next game starts clean', () => {
  const { run, goto } = loadGame();
  goto(24);
  run('damageBoss(boss.max); update(0.016)');
  assert.equal(run('state'), 'clear');
  run('confirmNextWave(); for (let i = 0; i < 60; i++) update(0.033)');
  assert.equal(run('state'), 'won');
  run('newGame()');
  assert.equal(
    run('[wave, lives, score, boss, fallen, imps.length, power, shield, charge].join()'),
    '1,3,0,,,0,0,0,0',
  );
});

test('without lives the game ends', () => {
  const { run } = loadGame();
  run('newGame(); lives = 1; hurt()');
  assert.equal(run('state'), 'over');
});

test('the dive hits a ranger standing still, without ending the game', () => {
  for (const x of [0, 144, 288]) {
    const { run, goto } = loadGame();
    goto(24);
    run(`walls = []; heroX = ${x}; boss.hp = boss.max / 2; startDive()`);
    for (let i = 0; i < 130; i++) run('moveBoss(0.016); hurtTimer -= 0.016');
    assert.equal(run('lives'), 2, `ranger in x=${x}`);
    run('boss.dive = 0.9; boss.y = 300; fireballs = []; update(0.016)');
    assert.equal(run('state'), 'play');
  }
});

test('after defeat or victory, Space starts again', () => {
  for (const end of ['over()', 'win()']) {
    const { run } = loadGame();
    run(`newGame(); ${end}; wait = 0; start('f')`);
    assert.equal(run('state'), 'play');
    assert.equal(run('wave'), 1);
  }
});

test('ranger pose: sideways if moving, facing front when still, up if shooting', () => {
  const { run } = loadGame();
  run('newGame(); foes = [{ x: 20, y: 44, w: 22, h: 22, r: 0 }]');
  const step = (keys, times = 1) =>
    run(
      `for (let i = 0; i < ${times}; i++) { Object.assign(keys, { l: 0, r: 0, f: 0 }, ${keys}); update(0.033) }`,
    );
  const view = () => run('heroPose().view');
  assert.equal(view(), 'front');
  step('{ r: 1 }');
  assert.equal(view(), 'side');
  assert.equal(run('heroPose().facing'), 1);
  step('{ l: 1 }');
  assert.equal(run('heroPose().facing'), -1);
  step('{ l: 1, f: 1 }');
  assert.equal(view(), 'aim');
  step('{ l: 1 }', 10); // the bow has stopped vibrating
  step('{}'); // a frame without movement (between two finger events) does not change the pose
  assert.equal(view(), 'side');
  step('{}', 8);
  assert.equal(view(), 'front');
});

test('walking, the ranger takes four steps, then starts again', () => {
  const { run } = loadGame();
  const steps = run(
    'newGame(); [0, 6, 12, 18, 24].map((way) => { walked = way; return heroPose().frame; }).join()',
  );
  assert.equal(steps, '0,1,2,3,0');
});

test('after the shot the bow vibrates, even if the key is already released, then it stops', () => {
  const { run } = loadGame();
  run('newGame(); keys.f = 1; update(0.016); keys.f = 0');
  const seen = new Set();
  for (let i = 0; i < 6; i++) {
    run('update(0.016)');
    assert.equal(run('heroPose().view'), 'aim');
    seen.add(run('heroPose().twang'));
  }
  assert.ok(seen.has(1));
  run('for (let i = 0; i < 20; i++) update(0.016)');
  assert.equal(run('heroPose().twang'), 0);
  assert.equal(run('heroPose().view'), 'front');
});

/** Grizzak at wave 3; until advances to the requested pose. Chance is frozen: no dodges or bonuses */
function grizzak({ intro = false, hp = 1 } = {}) {
  const game = loadGame();
  game.goto(3);
  game.run('walls = []; boss.lootIn = 1e9; roll = () => 0.99');
  const until = (act) => {
    for (let i = 0; i < 600; i++) {
      if (game.run('boss.act') === act) return;
      game.run('moveBoss(0.016)');
    }
    assert.fail(`never in pose ${act}`);
  };
  if (!intro) until('stalk');
  if (hp < 1)
    game.run(
      `boss.hp = boss.max * ${hp}; boss.vanished = true; boss.opened = { cloak: true, traps: true, guards: true }`,
    );
  /** The next move is this one */
  const force = (move) => game.run(`pickMove = () => '${move}'`);
  return { ...game, until, force };
}
const shootAt = (run, x = 'boss.x + 20', y = 'boss.y + 20') =>
  run(`shots = [{ x: ${x}, y: ${y}, w: 6, h: 14, pow: 1 }]; hitWithShots()`);
const threaten = 'shots = [{ x: boss.x + boss.w / 2 - 3, y: boss.y + boss.h + 30, w: 6, h: 14 }]';

test('he enters: shadow, laugh, cloak opened and announcement; meanwhile nobody attacks', () => {
  const { run, until } = grizzak({ intro: true });
  assert.equal(run('boss.act'), 'emerge');
  run('keys.f = 1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(12)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), run('boss.max'));
  until('laugh');
  assert.equal(run('bossSilent()'), true);
  assert.equal(run('bannerTimer <= 0'), true);
  until('reveal');
  assert.ok(run('bannerTimer') > 0);
  assert.equal(run('bossSilent()'), false);
  until('stalk');
});

test('the possible moves grow as he loses health', () => {
  const moves = (hp) => {
    const { run } = grizzak({ hp });
    const found = new Set();
    for (let i = 0; i < 100; i++) found.add(run(`boss.last = ''; roll = () => ${i / 100}; pickMove()`));
    return [...found].sort().join();
  };
  assert.equal(moves(1), 'knife');
  assert.equal(moves(0.7), 'knife');
  assert.equal(moves(0.6), 'cloak,knife');
  assert.equal(moves(0.5), 'cloak,knife,vanish');
  assert.equal(moves(0.25), 'cloak,knife,traps,vanish');
  assert.equal(moves(0.2), 'cloak,guards,knife,traps,vanish');
});

test('he does not do the same special move twice in a row', () => {
  const { run } = grizzak({ hp: 0.5 });
  for (let i = 0; i < 100; i++)
    assert.notEqual(run(`boss.last = 'cloak'; roll = () => ${i / 100}; pickMove()`), 'cloak');
});

test('one knife at a time, alternating hands', () => {
  const { run, until } = grizzak();
  const hands = [];
  for (let i = 0; i < 2; i++) {
    run('fireballs = []');
    until('windup');
    until('throw');
    assert.equal(run('fireballs.length'), 1);
    hands.push(run('boss.hand'));
    until('recover');
    assert.equal(run('fireballs.length'), 2, 'two in a row');
    until('stalk');
  }
  assert.equal(hands[0], -hands[1]);
});

test('he dodges at random, and below half health faster', () => {
  for (const [hp, speed] of [
    [1, 230],
    [0.5, 330],
  ]) {
    const { run } = grizzak({ hp });
    run(`boss.clock = 0; roll = () => 0.99; ${threaten}; moveBoss(0.016)`);
    assert.equal(run('boss.act'), 'stalk', 'this time he does not dodge');
    run(`boss.clock = 0; roll = () => 0.1; ${threaten}; moveBoss(0.016)`);
    assert.equal(run('boss.act'), 'dodge');
    const x = run('boss.x');
    run('moveBoss(0.05)');
    assert.ok(Math.abs(Math.abs(run('boss.x') - x) - speed * 0.05) < 0.5);
  }
});

test('the fan after the dodge comes only from 60% down', () => {
  for (const [hp, fan] of [
    [1, false],
    [0.55, true],
  ]) {
    const { run, until } = grizzak({ hp });
    run(`boss.clock = 0; roll = () => 0.1; ${threaten}; moveBoss(0.016); shots = []`);
    for (let i = 0; i < 30 && run('boss.act') === 'dodge'; i++) run('moveBoss(0.016)');
    assert.equal(run('boss.act') === 'windup', fan);
    if (!fan) continue;
    until('recover');
    assert.equal(run('fireballs.length'), 5);
  }
});

test('fan from the cloak: blades at an irregular rhythm', () => {
  const { run, until, force } = grizzak({ hp: 0.6 });
  force('cloak');
  until('shroud');
  until('burst');
  const out = [];
  for (let i = 0; i < 200 && run('boss.act') === 'burst'; i++) {
    run('moveBoss(0.016)');
    while (out.length < run('fireballs.length')) out.push(i);
  }
  assert.equal(out.length, 17);
  const gaps = out.slice(1).map((at, i) => at - out[i]);
  assert.ok(gaps.includes(0) && gaps.some((gap) => gap > 0 && gap < 8) && gaps.some((gap) => gap > 12));
});

test('from 25% he moves faster', () => {
  const step = (hp) => {
    const { run } = grizzak({ hp });
    run('boss.x = 100; boss.clock = 0; moveBoss(0.1)');
    return Math.abs(run('boss.x') - 100);
  };
  assert.ok(step(0.25) > step(0.5) * 1.4);
});

test('three traps with random timings, each going off two seconds later', () => {
  for (const [dice, expected] of [
    [0.1, [0, 1, 2]],
    [0.9, [0, 1, 1]],
  ]) {
    const { run } = grizzak({ hp: 0.25 });
    run(`roll = () => ${dice}; startTraps(); roll = () => 0.99; boss.clock = -100`);
    const planted = [];
    const fired = [];
    for (let i = 0; i < 320; i++) {
      run('moveTraps(1 / 60)');
      const t = (i + 1) / 60;
      while (planted.length < run('boss.traps.length + boss.spent')) planted.push(Math.round(t));
      while (fired.length < run('boss.traps.filter((k) => k.t >= 2).length + boss.spent'))
        fired.push(Math.round(t));
    }
    assert.deepEqual(planted, expected);
    assert.deepEqual(
      fired,
      expected.map((at) => at + 2),
    );
  }
});

test('the trap wounds only whoever stayed there', () => {
  for (const moved of [false, true]) {
    const { run } = grizzak({ hp: 0.25 });
    run('heroX = 100; plantTrap(heroX + 16)');
    if (moved) run('heroX = 220');
    run('for (let i = 0; i < 110; i++) moveTraps(1 / 60)');
    assert.equal(run('lives'), 3, 'it is still warning');
    run('for (let i = 0; i < 40; i++) moveTraps(1 / 60)');
    assert.equal(run('lives'), moved ? 3 : 2);
  }
});

test('at 20% he immediately calls three minions, who shield him', () => {
  const { run, until } = grizzak();
  run('boss.vanished = true; damageBoss(boss.max * 0.8)');
  assert.equal(run('boss.guards.length'), 0);
  until('throw');
  assert.equal(run('boss.guards.length'), 3);
  until('stalk');
  const hp = run('boss.hp');
  for (let i = 0; i < 3; i++) {
    run('boss.clock = 0; moveBoss(0.016); fireballs = []; drops = []');
    shootAt(run, 'guardBox(boss.guards[0]).x + 8', 'guardBox(boss.guards[0]).y + 8');
  }
  assert.equal(run('boss.guards.length'), 0);
  assert.equal(run('boss.hp'), hp);
});

test('the minions really cover the boss from the arrows in the middle', () => {
  const { run } = grizzak({ hp: 0.2 });
  run('callGuards()');
  const hp = run('boss.hp');
  // an arrow going up: first it meets the shield
  run('shots = [{ x: boss.x + boss.w / 2 - 3, y: boss.y + boss.h + 40, w: 6, h: 14, pow: 1 }]');
  run(
    'for (let i = 0; i < 40; i++) { for (const s of shots) s.y -= 270 / 60; hitWithShots(); shots = shots.filter((s) => !s.dead) }',
  );
  assert.equal(run('boss.hp'), hp);
  assert.equal(run('boss.guards.length'), 2);
});

test('he goes to destroy only some bonuses, and does not use them', () => {
  for (const [dice, goes] of [
    [0.1, true],
    [0.9, false],
  ]) {
    const { run, until } = grizzak();
    run(
      `roll = () => ${dice}; boss.x = 40; drops = [{ type: 'shield', x: 200, x0: 200, t: 0, y: 160, w: 18, h: 20 }]; boss.clock = 0; moveBoss(0.016)`,
    );
    assert.equal(run('boss.act') === 'steal', goes);
    if (!goes) continue;
    until('return');
    assert.equal(run('drops.length'), 0);
    until('stalk');
    assert.equal(run('boss.y'), run('boss.base'));
    assert.equal(run('[boss.guard, boss.triple, boss.loot].join()'), ',,');
  }
});

test('hit while coming down on a bonus, he gives it up', () => {
  const { run, until } = grizzak();
  run(
    "roll = () => 0.1; boss.x = 40; boss.dodgeWait = 99; drops = [{ type: 'shield', x: 200, x0: 200, t: 0, y: 160, w: 18, h: 20 }]; boss.clock = 0; moveBoss(0.016)",
  );
  assert.equal(run('boss.act'), 'steal');
  run('damageBoss(1)');
  until('stalk');
  run('boss.clock = 0; moveBoss(0.016)');
  assert.equal(run('boss.act'), 'stalk');
  assert.equal(run('drops.length'), 1);
});

/** At half health, vanished into the three shadows */
function hiding() {
  const game = grizzak({ hp: 0.5 });
  game.force('vanish');
  game.until('hide');
  game.force('knife');
  game.run('fireballs = []');
  return game;
}
const shootSpot = (run, i) => shootAt(run, `SPOTS[${i}] - 3`);

test('as soon as he drops to half health he vanishes', () => {
  const { run } = grizzak();
  run('damageBoss(boss.max / 2)');
  assert.equal(run('boss.act'), 'vanish');
});

test('the arrows already in flight do not solve the riddle', () => {
  const { run, until, force } = grizzak({ hp: 0.5 });
  force('vanish');
  until('vanish');
  run('shots = [{ x: SPOTS[0] - 3, y: 200, w: 6, h: 14, pow: 1 }]');
  until('hide');
  assert.equal(run('shots.length'), 0);
});

test('right shadow: stunned, three hits at most, then furious', () => {
  const { run, until } = hiding();
  const real = run('boss.spot');
  assert.equal(run('boss.x + boss.w / 2'), run(`SPOTS[${real}]`));
  shootSpot(run, real);
  assert.equal(run('boss.act'), 'stunned');
  const hp = run('boss.hp');
  for (let i = 0; i < 4; i++) shootSpot(run, real);
  assert.equal(run('boss.hp'), hp - 3);
  until('stalk');
  assert.ok(run('boss.rage') > 0);
  run('fireballs = []');
  until('throw');
  assert.equal(run('fireballs.length'), 2);
  until('recover');
  assert.equal(run('fireballs.length'), 3);
});

test('wrong shadow or time up: blades and ambush', () => {
  const wrong = hiding();
  shootSpot(wrong.run, (wrong.run('boss.spot') + 1) % 3);
  assert.equal(wrong.run('boss.act'), 'appear');
  assert.equal(wrong.run('fireballs.length'), 3);
  const late = hiding();
  late.until('appear');
  assert.equal(late.run('fireballs.length'), 6);
});

test('second phase: the blades bounce once off the edge', () => {
  const { run } = grizzak({ hp: 0.5 });
  run('throwKnife(3, 100, -100, 100); moveFireballs(0.1)');
  assert.ok(run('fireballs[0].vx') > 0);
  run('fireballs[0].x = W - 6; moveFireballs(0.1)');
  assert.ok(run('fireballs[0].vx') > 0);
});

test('every novelty shows up as soon as its threshold is passed', () => {
  for (const [hp, move] of [
    [0.6, 'cloak'],
    [0.25, 'traps'],
    [0.2, 'guards'],
  ]) {
    const { run } = grizzak();
    run(`boss.vanished = true; boss.opened = { cloak: ${hp < 0.6}, traps: ${hp < 0.25} }`);
    run(`boss.hp = boss.max * ${hp}; boss.clock = 0; moveBoss(0.016)`);
    assert.equal(run('boss.last'), move);
  }
});

test('two knives in a row: the second aims again, and leads whoever runs away', () => {
  const { run, until } = grizzak();
  run('heroX = 60; heroSpeed = 0');
  until('throw');
  run('heroX = 200');
  until('recover');
  assert.ok(run('fireballs[1].vx - fireballs[0].vx') > 30);
  const still = run('heroSpeed = 0; aimAt(100, 90, KNIFE_SPEED)');
  assert.ok(run('heroSpeed = 140; aimAt(100, 90, KNIFE_SPEED)') > still + 0.2);
  assert.ok(run('KNIFE_SPEED') >= 165);
});

test('last life lost, the arrows in flight no longer score: the saved record is the one shown', () => {
  const { run } = loadGame();
  run("newGame(); state = 'play'; lives = 1; score = 50; hurtTimer = 0; shield = 0; best = 0");
  run('boss = null; wave = 6; boss = makeBoss(); bossCard().enter(); foes = []; act("rest"); boss.y = 60');
  run('imps = [{ x: heroX + 5, y: HERO_Y, w: 22, h: 22, vx: 0, vy: 40, kind: "spider" }]');
  run(
    'imps.push({ x: 15, y: 200, w: 22, h: 22, vx: 0, vy: 0, kind: "spider" }); shots = [{ x: 22, y: 206, w: 6, h: 14 }]',
  );
  run('update(0.016)');
  assert.equal(run('state'), 'over');
  assert.equal(run('score'), run('best'));
});

test('the enemies lead the same way on 30, 60 and 120 Hz screens', () => {
  const speedAfter = (hz) => {
    const { run } = loadGame();
    run("newGame(); state = 'play'; heroX = lastHeroX = 100; heroSpeed = 0; keys.r = 1");
    for (let i = 0; i < hz / 10; i++) run(`moveHero(${1 / hz})`);
    return run('heroSpeed');
  };
  const usual = speedAfter(60);
  assert.ok(usual > 90);
  for (const hz of [30, 120])
    assert.ok(Math.abs(speedAfter(hz) - usual) < 0.5, `${hz} Hz: ${speedAfter(hz)}, a 60: ${usual}`);
});

test('no fairy, and the bonus to fight over drops more rarely', () => {
  const { run } = grizzak();
  assert.equal(run('typeof fairy + typeof moveFairy'), 'undefinedundefined');
  assert.ok(run('LOOT_EVERY') >= 18);
});

test('the explosive arrow takes 4 hits off a boss, minions or not', () => {
  const { run } = grizzak();
  run('bomb = { x: boss.x + 16, y: boss.y + 16, w: 16, h: 16 }; explode()');
  assert.equal(run('boss.hp'), run('boss.max - 4'));
});

test('triple arrow: the combo drops only if all three miss', () => {
  for (const [hits, kept] of [
    [true, true],
    [false, false],
  ]) {
    const { run } = loadGame();
    run(
      'newGame(); minionFire = () => {}; walls = []; combo = 20; power = 5; reloadTimer = 0; keys.f = 1; heroX = 144',
    );
    run(
      `foes = [{ x: ${hits ? 149 : 2}, y: 150, w: 22, h: 22, r: 0 }, { x: 2, y: 60, w: 22, h: 22, r: 0 }]; shoot(); keys.f = 0`,
    );
    assert.equal(run('shots.length'), 3);
    run('moveFoes = () => {}; for (let i = 0; i < 120; i++) update(1 / 60)');
    assert.equal(run('shots.length'), 0);
    assert.equal(run('combo'), kept ? 21 : 0);
  }
});

test('game over, you start again only with the action key', () => {
  for (const end of ['over()', 'win()']) {
    const { run } = loadGame();
    run(`newGame(); score = 70; ${end}; wait = 0`);
    const ended = run('state');
    for (const key of ['l', 'r', 'u', 'b']) run(`start('${key}')`);
    assert.equal(run('state'), ended);
    run("start('f')");
    assert.equal(run('state'), 'play');
  }
});

test("the explosive arrow bursts on Grizzak's minions and sweeps them away", () => {
  const { run } = grizzak();
  run('callGuards(); moveBoss = () => {}; bomb = { x: bossCenter() - 8, y: 200, w: 16, h: 16 }');
  run('for (let i = 0; i < 60 && bomb; i++) { at = bomb.y; moveBomb(1 / 60) }');
  assert.ok(run('at > boss.y + boss.h'));
  assert.equal(run('boss.guards.length'), 0);
  assert.equal(run('boss.hp'), run('boss.max - 4'));
});

test('the explosive arrow is not wasted if Grizzak cannot be hit', () => {
  for (const [pose, charge] of [
    ['vanish', 30],
    ['appear', 30],
    ['rage', 30],
    ['stalk', 0],
  ]) {
    const { run } = grizzak();
    run(
      `act('${pose}'); charge = 0; bomb = { x: bossCenter() - 8, y: boss.y + 10, w: 16, h: 16 }; explode()`,
    );
    assert.equal(run('charge'), charge, pose);
  }
});

test('record: it is new only if it beats the old one, and never in test runs', () => {
  const beaten = (wave, score) => {
    const { run } = loadGame();
    run(`best = 100; firstWave = ${wave}; newGame(); score = ${score}; over()`);
    return run('beaten');
  };
  assert.equal(beaten(1, 150), true);
  assert.equal(beaten(1, 100), false);
  assert.equal(beaten(6, 150), false);
});
