const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Nyxaroth at wave 24, already on the column unless intro; flying: past the wrath, without armour */
function nyxaroth({ intro = false, flying = false, hp, disk } = {}) {
  const game = loadGame(disk);
  game.goto(24);
  const { run } = game;
  const until = (act) => {
    for (let i = 0; i < 1800; i++) {
      if (run('boss.act') === act) return;
      run('hurtTimer = 1; moveBoss(1 / 60)');
    }
    assert.fail(`never in pose ${act}`);
  };
  if (!intro) until('rest');
  if (flying) {
    run('startWrath()');
    until('rest');
    run('boss.debuts = []; boss.opened = { hatch: true, erupt: true }');
  }
  if (hp) run(`boss.hp = ${hp}`);
  run('hurtTimer = 0; lives = 3; fireballs = []; boss.clock = 0; roll = () => 0; passers = []');
  const force = (move) => run(`pickNyxMove = () => '${move}'; startNyxMove('${move}')`);
  const wait = (seconds, each = '') =>
    run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) { ${each}; moveBoss(1 / 60) }`);
  /** An arrow at that point relative to the drawing's origin */
  const shoot = (dx, dy, pow = 1) =>
    run(
      `shots = [{ x: nyxOrigin().x + ${dx} - 3, y: nyxOrigin().y + ${dy} - 7, w: 6, h: 14, pow: ${pow} }]; hitWithShots(); Boolean(shots[0]?.dead)`,
    );
  const worn = () => run('piecesLeft().join()');
  return { ...game, until, force, wait, shoot, worn };
}

test('the shadow of the wings, the landing, the roar: meanwhile nobody attacks', () => {
  const { run, until } = nyxaroth({ intro: true });
  let roars = 0;
  run('globalThis').playDragonRoar = () => roars++;
  run('keys.f = 1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(12)');
  assert.equal(run('[shots.length, bomb, boss.hp].join()'), '0,,90');
  for (const act of ['omen', 'land', 'fold', 'howl']) {
    until(act);
    assert.equal(run('bossSilent()'), true, act);
  }
  until('reveal');
  assert.equal(roars, 1);
  assert.equal(run('bossSilent()'), false);
  assert.ok(run('bannerTimer') > 0);
  until('rest');
  assert.equal(run('bossCenter()'), 160, 'at the centre, on the column');
  assert.equal(run('nyxOrigin().y'), 52);
});

test('the roar fades out with its pose, and the voices are sound', () => {
  const { run } = loadGame();
  assert.ok(run('DRAGON_ROAR_TIME <= ROAR_TIME + 0.2 && DRAGON_ROAR_TIME <= HOWL_TIME + 0.2'));
  run('voices = [lastStep(dragonRoarSteps()), lastStep(dragonFireSteps(DRAGON_PUFF_TIME))]');
  assert.ok(run('voices.every((voice) => voice.every((x) => Number.isFinite(x) && Math.abs(x) <= 1))'));
  assert.ok(run('voices.every((voice) => voice.some((x) => Math.abs(x) > 0.5))'));
});

test('every arrow lowers the armour, wherever it lands, and never his health', () => {
  const { run, shoot } = nyxaroth();
  run("act('spit')");
  for (const [dx, dy] of [
    [0, 100],
    [-32, 100],
    [32, 100],
    [0, 130],
    [-62, 100],
    [62, 100],
  ])
    assert.equal(shoot(dx, dy), true);
  assert.equal(run('[boss.steel, boss.hp].join()'), '42,90');
  assert.equal(run('combo'), 6, 'the combo grows on the armour too');
  assert.equal(shoot(120, 100), false);
});

test('every quarter of the armour a piece falls: helm, one arm, the other, breastplate', () => {
  const { shoot, worn, run } = nyxaroth();
  const twelve = () => {
    for (let i = 0; i < 12; i++) shoot(0, 100);
  };
  assert.equal(run("crackedBy('helm')"), 0);
  for (let i = 0; i < 6; i++) shoot(32, 100);
  assert.equal(
    run("[crackedBy('helm'), crackedBy('chest')].join()"),
    '0.5,0.125',
    'they crack little by little',
  );
  for (let i = 0; i < 6; i++) shoot(32, 100);
  assert.equal(worn(), 'left,right,chest');
  twelve();
  assert.equal(worn(), 'right,chest');
  twelve();
  assert.equal(worn(), 'chest');
  twelve();
  assert.equal(run('boss.act'), 'gloom');
});

test('the explosive arrow takes 4 hits off the armour', () => {
  const { run, worn } = nyxaroth();
  const bomb = () => run('bomb = { x: 152, y: 170, w: 16, h: 16 }; stopsBomb(bomb) && explode()');
  bomb();
  assert.equal(run('[boss.steel, boss.hp].join()'), '44,90');
  bomb();
  bomb();
  assert.equal(worn(), 'left,right,chest');
});

test('without armour the wrath starts: nobody strikes, then he is in flight with all his health', () => {
  const { run, wait, until, shoot, worn } = nyxaroth();
  run('boss.burning = [{ x: 160, t: 0 }]; boss.geysers = [{ x: 160, t: 0 }]; spitFire(); boss.steel = 1');
  shoot(0, 100);
  assert.equal(run('boss.act'), 'gloom');
  assert.equal(worn(), '');
  assert.equal(run('[shots, fireballs, boss.burning, boss.geysers].map((l) => l.length).join()'), '0,0,0,0');
  run('keys.f = 1; reloadTimer = 0; charge = BOMB_HITS; heroX = 144');
  for (const act of ['rage', 'kindle', 'blaze', 'part']) {
    until(act);
    run('hurtTimer = 0; shoot(); fireBomb(); damageBoss(5)');
    assert.equal(run('[shots.length, bomb, boss.hp, lives].join()'), '0,,90,3', act);
  }
  assert.equal(run('boss.flying'), true);
  assert.equal(run('boss.ruin') >= 0, true, 'the column collapses');
  until('rest');
  wait(0.1);
  assert.equal(run('entering()'), false);
});

test('the armour gives a heart back when it is gone, but only to whoever has lost some', () => {
  for (const [before, after] of [
    [1, 2],
    [2, 3],
    [3, 3],
    [5, 5],
  ]) {
    const { run } = nyxaroth();
    run(`lives = ${before}; notes = []; startWrath()`);
    assert.equal(run('lives'), after);
    assert.equal(run('notes.length'), after - before, 'and a heart is seen');
  }
});

test('entrance and wrath can be skipped with the shot, from the second time on', () => {
  const press = 'keys.f = 0; moveBoss(1 / 60); keys.f = 1; moveBoss(1 / 60); keys.f = 0';
  const first = nyxaroth({ intro: true });
  first.run(press);
  assert.equal(
    first.run('[boss.act, skippable()].join()'),
    'omen,false',
    'the first time it is watched whole',
  );
  first.until('rest');
  first.run(`startWrath(); ${press}`);
  assert.equal(first.run('boss.act'), 'gloom');
  first.until('rest');

  const again = nyxaroth({ intro: true, disk: first.disk }); // the page has been reloaded
  assert.equal(again.run('skippable()'), true);
  again.run('keys.f = 1; for (let i = 0; i < 30; i++) moveBoss(1 / 60)');
  assert.equal(again.run('boss.act'), 'omen', 'a shot already held down does not count');
  again.run(press);
  assert.equal(again.run('boss.act'), 'reveal');
  assert.equal(again.run('boss.y'), again.run('boss.base'));
  assert.ok(again.run('bannerTimer') > 0);
  assert.equal(again.run('skippable()'), false);
  again.until('rest');
  again.run('keys.f = 1; startWrath(); for (let i = 0; i < 30; i++) moveBoss(1 / 60)');
  assert.equal(again.run('boss.act'), 'gloom');
  again.run(press);
  assert.equal(again.run('[boss.act, boss.flying, boss.ruin >= 0].join()'), 'part,true,true');
  again.until('rest');
});

test('in flight: full damage to the body, half to the wings', () => {
  const { run, shoot } = nyxaroth({ flying: true });
  assert.equal(run('boss.hp'), 90);
  shoot(0, 120);
  assert.equal(run('boss.hp'), 89);
  shoot(-70, 90);
  shoot(70, 90);
  assert.equal(run('boss.hp'), 88);
  assert.equal(shoot(130, 90), false);
});

test('while he charges the breath the chest counts double', () => {
  const { run, shoot } = nyxaroth({ flying: true });
  run("act('inhale')");
  shoot(0, 120);
  assert.equal(run('boss.hp'), 88);
  shoot(-70, 90);
  assert.equal(run('boss.hp'), 87.5, 'the wings always half');
  const armoured = nyxaroth();
  armoured.run("act('inhale')");
  armoured.shoot(0, 130);
  assert.equal(armoured.run('boss.steel'), 46, 'on the armour too');
});

test('wind and dive debut right after the take-off, and only the fireballs repeat', () => {
  const { run } = nyxaroth({ flying: true });
  run("boss.debuts = ['gust', 'climb']");
  assert.equal(run('[pickNyxMove(), pickNyxMove()].join()'), 'gust,climb');
  for (const move of ['inhale', 'gust', 'climb'])
    for (let i = 0; i < 50; i++)
      assert.notEqual(run(`boss.last = '${move}'; roll = () => ${i / 50}; pickNyxMove()`), move);
  const perched = nyxaroth();
  for (let i = 0; i < 50; i++)
    assert.ok(
      ['spit', 'inhale'].includes(perched.run(`boss.last = ''; roll = () => ${i / 50}; pickNyxMove()`)),
    );
});

test('three fireballs; the ground burns where they land, for a second and a half', () => {
  const { run, force, wait } = nyxaroth();
  run('heroX = 0');
  force('spit');
  wait(1.4);
  assert.equal(run('fireballs.length'), 3);
  run('fireballs.length = 1; Object.assign(fireballs[0], { x: 100, y: 375 })');
  wait(0.05);
  assert.equal(run('boss.burning.length'), 1);
  assert.equal(run('lives'), 3);
  run('heroX = 90');
  wait(0.05);
  assert.equal(run('lives'), 2);
  run('boss.clock = -99');
  wait(1.5);
  assert.equal(run('boss.burning.length'), 0);
});

test('the breath sweeps three quarters of the field: it wounds in the open, a barricade shelters and wears afterwards', () => {
  const open = nyxaroth();
  open.run('walls = []; heroX = 30');
  open.force('inhale'); // from the left edge
  open.wait(1.1);
  assert.equal(open.run('lives'), 3, 'first the warning');
  open.wait(1.5);
  assert.equal(open.run('lives'), 2);
  const far = nyxaroth();
  far.run('walls = []; heroX = 288');
  far.force('inhale');
  far.wait(4);
  assert.equal(far.run('lives'), 3, 'the last quarter is safe');
  const behind = nyxaroth();
  behind.run('heroX = 74');
  behind.force('inhale');
  behind.wait(4);
  assert.equal(behind.run('lives'), 3, 'sheltered');
  assert.equal(behind.run('walls[0].hp'), 6, 'then two stones fall');
  const holed = nyxaroth();
  holed.run('heroX = 81; walls[0].stones = [2, 0, 0, 0, 2]');
  holed.force('inhale');
  holed.wait(4);
  assert.equal(holed.run('lives'), 2, 'through the hole it wounds');
  assert.equal(holed.run('walls[0].hp'), 0, 'one sweep, one blow');
});

test('from half health the lava bursts where the ranger was, after a long warning', () => {
  const { run, force, wait } = nyxaroth({ flying: true, hp: 46 });
  run('boss.opened = { hatch: true }; roll = () => 0.99');
  assert.notEqual(run('pickNyxMove()'), 'erupt');
  run('boss.hp = 45; boss.last = ""');
  assert.equal(run('pickNyxMove()'), 'erupt', 'it debuts at once');
  run('heroX = 144');
  force('erupt');
  wait(0.6);
  assert.equal(run('boss.geysers.map((jet) => jet.x).join()'), '160');
  wait(1);
  assert.equal(run('lives'), 3);
  wait(0.3);
  assert.equal(run('lives'), 2);
  const sinking = nyxaroth({ flying: true, hp: 45 });
  sinking.run(
    'boss.geysers = [{ x: 160, t: GEYSER_WARN + GEYSER_TIME + 0.01 }]; heroX = 144; moveGeysers(1 / 60)',
  );
  assert.equal(
    sinking.run('[boss.geysers.length, lives].join()'),
    '1,3',
    'the lava that thins out does not wound',
  );
  const moved = nyxaroth({ flying: true, hp: 45 });
  moved.run('heroX = 0');
  moved.force('erupt');
  moved.wait(3.5, 'boss.act === "rest" && (boss.clock = 0); heroX = Math.min(288, heroX + 100 / 60)');
  assert.equal(moved.run('lives'), 3, 'whoever moves is safe');
});

test('before the night three eggs open, once; the young stop the arrows, spit and die after two hits', () => {
  const { run, wait } = nyxaroth({ flying: true, hp: 70 });
  run("boss.opened = {}; boss.debuts = ['gust']; heroX = 0");
  assert.equal(run('pickNyxMove()'), 'hatch');
  assert.notEqual(run('pickNyxMove()'), 'hatch');
  run("pickNyxMove = () => 'spit'; startNyxMove('hatch')");
  wait(1.9);
  assert.equal(run('[boss.hatched, boss.young.length].join()'), '3,3');
  wait(1.8, 'boss.act === "rest" && (boss.clock = 0)');
  assert.ok(run("fireballs.some((ball) => ball.look === 'spark')"), 'they spit');
  const shoot = () =>
    run(
      'fireballs = []; shots = [{ x: boss.young[0].x - 3, y: boss.young[0].y, w: 6, h: 14, pow: 1 }]; hitWithShots(); boss.young.length',
    );
  assert.equal(shoot(), 3);
  assert.equal(shoot(), 2);
  assert.equal(run('boss.hp'), 70, 'they shield him');
  run('damageBoss(70)');
  assert.equal(run('boss.young.length'), 0, 'they vanish with him');
});

test('the wind pushes the ranger and bends his arrows, without making him walk', () => {
  const { run, force, wait } = nyxaroth({ flying: true });
  run('heroX = 144; lastHeroX = 144; walkTimer = 0');
  force('gust'); // to the left
  wait(0.4);
  assert.equal(run('heroX'), 144, 'first he opens the wings');
  run('shots = [{ x: 200, y: 300, w: 6, h: 14, vx: 0 }]');
  wait(1);
  assert.ok(run('heroX') < 100);
  assert.ok(run('shots[0].vx') < -80);
  run('moveHero(1 / 60)');
  assert.ok(run('walkTimer') <= 0);
  assert.ok(run('fireballs.length') >= 7, 'embers fall thick');
  assert.equal(run('fireballs[0].force'), 0.5);
});

test('the breath leaves from the jaws, which follow it, and blackens the ground only where no barricade stops it', () => {
  const { run, force, until, wait } = nyxaroth({ flying: true });
  force('inhale');
  run('boss.side = boss.gaze = -1');
  until('sweep');
  const gazes = new Set();
  for (let i = 0; i < 400 && run('boss.act') === 'sweep'; i++) {
    wait(1 / 60);
    gazes.add(run('boss.gaze'));
    if (run('boss.act') === 'sweep')
      assert.equal(run('boss.gaze'), run('Math.sign(Math.trunc((flameGround() - bossCenter()) / 45))'));
  }
  assert.ok(gazes.has(-1) && gazes.has(0));
  assert.ok(run('boss.charred.length') > 3);
  wait(1.5);
  assert.equal(run('boss.charred.length'), 0, 'the ground cools');
});

test('the dive: off the screen, the shadow, then it wounds whoever stands still and brings down the stones it touches', () => {
  const { run, force, until, wait } = nyxaroth({ flying: true });
  run('heroX = 60');
  force('climb');
  until('stoop');
  assert.equal(run('untouchable()'), true);
  assert.equal(run('nyxPart({ x: 0, y: 0, w: 320, h: 400 })'), null);
  run('hurtTimer = 0');
  wait(1.8);
  assert.equal(run('lives'), 2);
  assert.equal(run('walls[0].stones.join()'), '0,0,0,0,2');
  assert.equal(run('walls[1].hp'), 10);
  assert.equal(run('state'), 'play');
  until('glide');
  until('rest');
  assert.ok(run('nyxOrigin().y') < 72, 'back at his height');
  const quick = nyxaroth({ flying: true });
  quick.run('heroX = 60');
  quick.force('climb');
  quick.until('stoop');
  quick.run('hurtTimer = 0');
  quick.wait(2, 'heroX = Math.min(288, heroX + (boss.clock > 0.35 || boss.act !== "stoop" ? 140 / 60 : 0))');
  assert.equal(quick.run('lives'), 3);
});

test('from 30 hits the night falls; the explosive arrow lights it up for a while', () => {
  const { run, wait } = nyxaroth({ flying: true, hp: 31 });
  wait(1.5);
  assert.equal(run('boss.night'), 0);
  run('damageBoss(1)');
  wait(1.5);
  assert.equal(run('boss.night'), 1);
  run('bomb = { x: 152, y: 170, w: 16, h: 16 }; explode()');
  assert.ok(run('boss.flare') > 1.9);
  wait(2.1);
  assert.ok(run('boss.flare') <= 0);
});

test('he never enters the fairy corridor in flight, nor leaves the field', () => {
  const { run } = nyxaroth({ flying: true });
  run('low = 99; left = 999; right = 0');
  run(
    'for (let i = 0; i < 1500; i++) { fly(1 / 60); low = Math.min(low, nyxOrigin().y); left = Math.min(left, boss.x); right = Math.max(right, boss.x + boss.w); }',
  );
  assert.ok(run('low + 3 >= 54'), 'the horns stay below it');
  assert.ok(run('left > 30 && right < 290'));
});

test('the finale: nobody wounds, then the last victory', () => {
  const { run } = nyxaroth({ flying: true, hp: 1 });
  run('lives = 2; throwFireball(heroX + 13, 300, 0, 170); damageBoss(1)');
  assert.equal(run('boss.act'), 'dying');
  assert.equal(run('fireballs.length'), 0);
  assert.equal(run('bossSilent()'), true);
  const end = run('FINALES[NYXAROTH].end');
  run(`for (let i = 0; i < ${Math.round((end - 0.1) * 60)}; i++) update(1 / 60)`);
  assert.equal(run('[boss?.act, lives].join()'), 'dying,2');
  run('for (let i = 0; i < 12; i++) update(1 / 60)');
  assert.equal(run('[state, fallen.tier, fallen.last.act].join()'), 'clear,7,dying');
});
