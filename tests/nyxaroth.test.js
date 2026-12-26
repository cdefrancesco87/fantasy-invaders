const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Nyxaroth at wave 24, already on the column unless intro; flying: past the wrath, without armour */
function nyxaroth({ intro = false, flying = false, hp } = {}) {
  const game = loadGame();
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
    run('boss.hp = 60; startWrath()');
    until('rest');
    run('boss.debuts = []');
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
  const armour = (name) => run(`boss.armour.${name}.hp`);
  return { ...game, until, force, wait, shoot, armour };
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

test('the armour takes the hits in his place; where it has fallen the damage is full', () => {
  const { run, shoot, armour } = nyxaroth();
  for (let i = 0; i < 10; i++) assert.equal(shoot(0, 100), true);
  assert.equal(armour('chest'), 0);
  assert.equal(run('boss.hp'), 90);
  assert.equal(run('combo'), 10, 'the combo grows on the armour too');
  shoot(0, 100);
  assert.equal(run('boss.hp'), 89);
  shoot(-32, 100);
  shoot(32, 100);
  shoot(32, 100);
  assert.equal([armour('left'), armour('right')].join(), '7,6');
  assert.equal(run('boss.hp'), 89);
});

test('the folded wings let the arrows pass', () => {
  const { run, shoot } = nyxaroth();
  assert.equal(shoot(-62, 100), false);
  assert.equal(shoot(62, 100), false);
  assert.equal(run('boss.hp'), 90);
});

test('the helm is in reach only while he lowers his head', () => {
  const { shoot, armour, run } = nyxaroth();
  shoot(0, 130);
  assert.equal([armour('helm'), armour('chest')].join(), '6,9');
  run("act('spit')");
  shoot(0, 130);
  assert.equal([armour('helm'), armour('chest')].join(), '5,9');
});

test('the explosive arrow takes 4 hits off the piece it touches, or off him where he is bare', () => {
  const { run, armour } = nyxaroth();
  const bomb = () => run('bomb = { x: 152, y: 170, w: 16, h: 16 }; stopsBomb(bomb) && explode()');
  bomb();
  bomb();
  assert.equal(armour('chest'), 2);
  assert.equal(run('boss.hp'), 90);
  bomb();
  assert.equal(armour('chest'), 0);
  bomb();
  assert.equal(run('boss.hp'), 86);
});

test('without armour the wrath starts: nobody strikes, then he is in flight', () => {
  const { run, wait, until } = nyxaroth();
  run('for (const name of ["chest", "left", "right"]) breakPlate(boss.armour[name])');
  run(
    'boss.burning = [{ x: 160, t: 0 }]; boss.geysers = [{ x: 160, t: 0 }]; spitFire(); boss.armour.helm.hp = 1',
  );
  run('shots = [{ x: 9, y: 200, w: 6, h: 14 }]; hurtPlate(boss.armour.helm, 1)');
  assert.equal(run('boss.act'), 'gloom');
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

test('at 60 hits left the wrath starts anyway, and what is left of the armour crumbles', () => {
  const { run, shoot, armour } = nyxaroth({ hp: 61 });
  run('boss.armour.chest.hp = 0; boss.armour.chest.at = 0');
  shoot(0, 100);
  assert.equal(run('boss.act'), 'gloom');
  assert.equal(['left', 'right', 'helm'].map(armour).join(), '0,0,0');
});

test('in flight: full damage to the body, half to the wings', () => {
  const { run, shoot } = nyxaroth({ flying: true });
  assert.equal(run('boss.hp'), 60);
  shoot(0, 120);
  assert.equal(run('boss.hp'), 59);
  shoot(-70, 90);
  shoot(70, 90);
  assert.equal(run('boss.hp'), 58);
  assert.equal(shoot(130, 90), false);
});

test('while he charges the breath the bare chest counts double, the armoured one does not', () => {
  const { run, shoot } = nyxaroth({ flying: true });
  run("act('inhale')");
  shoot(0, 120);
  assert.equal(run('boss.hp'), 58);
  shoot(-70, 90);
  assert.equal(run('boss.hp'), 57.5, 'the wings always half');
  const armoured = nyxaroth();
  armoured.run("act('inhale'); boss.armour.helm.hp = 0; boss.armour.helm.at = 0");
  armoured.shoot(0, 130);
  assert.equal(armoured.run('boss.hp'), 88, 'the bare throat');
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
      ['spit', 'inhale', 'claw'].includes(
        perched.run(`boss.last = ''; roll = () => ${i / 50}; pickNyxMove()`),
      ),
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

test('the breath sweeps three quarters of the field: it wounds in the open, a barricade shelters and gives way afterwards', () => {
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
  behind.run('heroX = 74; walls[0].hp = 2.5');
  behind.force('inhale');
  behind.wait(4);
  assert.equal(behind.run('lives'), 3, 'sheltered');
  assert.equal(behind.run('walls[0].hp'), 0, 'then it falls');
});

test('the geysers burst where the ranger was, after the warning', () => {
  const { run, force, wait } = nyxaroth();
  run('heroX = 144');
  force('claw');
  wait(0.4);
  assert.equal(run('boss.geysers.length'), 1);
  assert.equal(run('boss.geysers[0].x'), 160);
  wait(0.7);
  assert.equal(run('lives'), 3);
  wait(0.3);
  assert.equal(run('lives'), 2);
  const moved = nyxaroth();
  moved.run('heroX = 0');
  moved.force('claw');
  moved.wait(3, 'heroX = Math.min(288, heroX + 140 / 60)');
  assert.equal(moved.run('lives'), 3, 'whoever moves is safe');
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
  assert.ok(run('fireballs.length') > 0, 'embers fall');
  assert.equal(run('fireballs[0].force'), 0.5);
});

test('the dive: off the screen, the shadow, then it wounds whoever stands still and brings down the barricades', () => {
  const { run, force, until, wait } = nyxaroth({ flying: true });
  run('heroX = 60');
  force('climb');
  until('stoop');
  assert.equal(run('untouchable()'), true);
  assert.equal(run('nyxPart({ x: 0, y: 0, w: 320, h: 400 })'), null);
  run('hurtTimer = 0');
  wait(1.8);
  assert.equal(run('lives'), 2);
  assert.equal(run('walls.map((k) => k.hp).join()'), '0,5');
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
