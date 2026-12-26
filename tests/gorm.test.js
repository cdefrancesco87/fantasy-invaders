const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Gorm at wave 18, already standing unless intro; until advances to the requested pose */
function gorm({ intro = false, hp = 120, broken = [] } = {}) {
  const game = loadGame();
  game.goto(18);
  const until = (act) => {
    for (let i = 0; i < 1800; i++) {
      if (game.run('boss.act') === act) return;
      game.run('hurtTimer = 1; moveBoss(1 / 60)');
    }
    assert.fail(`never in pose ${act}`);
  };
  if (!intro) until('walk');
  game.run(`boss.hp = ${hp}; boss.opened = { slide: true, core: true }`);
  for (const name of broken) game.run(`boss.arms.${name}.hp = 0`);
  const force = (move) => game.run(`pickGormMove = () => '${move}'`);
  const wait = (seconds) =>
    game.run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) moveBoss(1 / 60)`);
  const shoot = (x, y) =>
    game.run(`shots = [{ x: ${x} - 3, y: ${y} - 7, w: 6, h: 14, pow: 1 }]; hitWithShots()`);
  /** An arrow on the fist of that arm */
  const punch = (name) => {
    const { x, y } = game.run(`fistSpot(boss.arms.${name})`);
    shoot(x, y);
  };
  game.run('hurtTimer = 0; fireballs = []; boss.clock = 0');
  return { ...game, until, force, wait, shoot, punch };
}

test('he enters as a heap of boulders that lights up, rises and roars; meanwhile nobody attacks', () => {
  const { run, until } = gorm({ intro: true });
  let roars = 0;
  run('globalThis').playGolemRoar = () => roars++;
  assert.equal(run('boss.act'), 'heap');
  run('keys.f = 1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(12)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), 120);
  for (const act of ['kindle', 'assemble', 'bellow']) {
    until(act);
    assert.equal(run('bossSilent()'), true, act);
  }
  until('reveal');
  assert.equal(roars, 1);
  assert.equal(run('bossSilent()'), false);
  assert.ok(run('bannerTimer') > 0);
  until('walk');
  assert.equal(run('boss.y + boss.h'), 118, 'standing on the ledge');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 119);
});

test('the roar ends within its pose', () => {
  const { run } = loadGame();
  assert.ok(run('GOLEM_ROAR_FRAMES / CHIP_FPS <= BELLOW_TIME'));
  run('a = lastStep(chipSteps(8000, GOLEM_ROAR_FRAMES, golemRoarScore()))');
  assert.ok(run('a.every(Number.isFinite)'));
});

test('the arrows on the arm count for the health too; at the twenty-fourth hit it falls and he stays stunned', () => {
  const { run, punch, wait } = gorm();
  run('boss.clock = -99');
  for (let i = 0; i < 23; i++) punch('pound');
  assert.equal(run('boss.arms.pound.hp'), 1);
  assert.equal(run('boss.act'), 'walk');
  punch('pound');
  assert.equal(run('boss.arms.pound.hp'), 0);
  assert.equal(run('boss.hp'), 96);
  assert.equal(run('boss.act'), 'stunned');
  wait(1.4);
  assert.equal(run('boss.act'), 'stunned');
  wait(0.2);
  assert.equal(run('boss.act'), 'walk');
  run('boss.clock = -99');
  punch('pound');
  assert.equal(run('boss.hp'), 96, 'there is nothing left to hit there');
});

test('without an arm he loses its attack, and rests less', () => {
  const { run } = gorm({ hp: 45 });
  const rest = run('gormPause()');
  run('boss.arms.rock.hp = 0');
  assert.ok(run('gormPause()') < rest);
  for (let i = 0; i < 100; i++)
    assert.notEqual(run(`boss.last = ''; roll = () => ${i / 100}; pickGormMove()`), 'rock');
});

test('rockslide and core debut at their threshold, earlier if he has a single move left', () => {
  const { run } = gorm();
  run('boss.opened = {}');
  for (let i = 0; i < 50; i++)
    assert.ok(['rock', 'pound'].includes(run(`boss.last = ''; roll = () => ${i / 50}; pickGormMove()`)));
  run('boss.hp = 90');
  assert.equal(run('pickGormMove()'), 'slide');
  run('boss.hp = 60');
  assert.equal(run('pickGormMove()'), 'core');
  run('boss.hp = 96; boss.opened = {}; boss.arms.pound.hp = 0');
  assert.equal(run('pickGormMove()'), 'slide');
  run('boss.hp = 72; boss.arms.rock.hp = 0');
  assert.equal(run('pickGormMove()'), 'core');
});

test('never the same move three times in a row', () => {
  const { run } = gorm({ hp: 45, broken: ['rock', 'pound'] });
  const seen = run('Array.from({ length: 200 }, () => pickGormMove()).join()').split(',');
  seen.slice(2).forEach((move, i) => assert.ok(!(move === seen[i] && move === seen[i + 1])));
});

test('he walks with heavy steps toward the standing barricade nearest to the ranger', () => {
  const { run, wait } = gorm();
  run('heroX = 239; pickGormMove = () => "slide"');
  assert.equal(run('gormGoal()'), 178, 'on his side, but over the centre gap');
  run('walls[1].hp = 0');
  assert.equal(run('gormGoal()'), 142);
  run('walls.forEach((k) => (k.hp = 0))');
  assert.equal(run('gormGoal()'), 255, 'none standing: toward the ranger');
  run('startWalk(); hurtTimer = 1');
  const x = run('boss.x');
  wait(0.6);
  assert.ok(run('boss.x') > x + 20);
});

test('the boulder crumbles with three arrows, stops on the barricade and takes two and a half hits off it', () => {
  const { run, until, force, wait, shoot } = gorm();
  force('rock');
  until('toss');
  assert.equal(run('boss.boulders.length'), 1);
  run('Object.assign(boss.boulders[0], { x: 100, y: 200, vx: 0 }); boss.clock = -99');
  for (let i = 0; i < 3; i++) {
    assert.equal(run('boss.boulders.length'), 1);
    shoot(100, 200);
  }
  assert.equal(run('boss.boulders.length'), 0);

  run(
    'heroX = 224; act("walk"); boss.clock = -99; hurtTimer = 0; buildWalls(); boss.boulders = [{ x: 240, y: 270, vx: 0, hp: 3, t: 0 }]',
  );
  wait(1.5);
  assert.equal(run('walls[1].hp'), 2.5);
  assert.equal(run('lives'), 3);
  assert.equal(run('boss.boulders.length'), 0);

  run('heroX = 144; walls = []; boss.clock = -99; boss.boulders = [{ x: 160, y: 300, vx: 0, hp: 3, t: 0 }]');
  wait(1);
  assert.equal(run('lives'), 2);
});

test('the stomp warns, brings down the barricade for twenty seconds, wounds whoever is below and the fist stays planted', () => {
  const { run, until, force, wait } = gorm();
  force('pound');
  run('heroX = 224; walls[0].hp = 2');
  until('heave');
  assert.equal(run('boss.mark'), 223, 'the one that shelters the ranger');
  run('hurtTimer = 0');
  wait(0.8);
  assert.equal(run('walls[1].hp'), 5);
  assert.equal(run('lives'), 3);
  until('planted');
  assert.equal(run('walls[1].hp'), 0);
  assert.equal(run('walls[1].back'), 20);
  run('hurtTimer = 0; act("strike")');
  wait(0.3);
  assert.equal(run('lives'), 2);
  wait(0.6);
  const { x, y } = run('fistSpot(boss.arms.pound)');
  assert.equal(x, 223);
  assert.ok(y > 290 && y < 320, 'within reach of the arrows');
  wait(1);
  assert.notEqual(run('boss.act'), 'planted');
});

test('only one barricade crushed at a time: then he stomps where the ranger is and the other comes back in ten seconds', () => {
  const { run } = gorm();
  run('crushWall(walls[0]); heroX = 100');
  assert.equal(run('poundMark()'), 116);
  run('crushWall(walls[1])');
  assert.equal(run('walls.map((k) => k.back).join()'), '20,10');
  run('for (let i = 0; i < 60 * 10.1; i++) moveWalls(1 / 60)');
  assert.equal(run('walls.map((k) => k.hp).join()'), '0,5');
  run('for (let i = 0; i < 60 * 10; i++) moveWalls(1 / 60)');
  assert.equal(run('walls.map((k) => k.hp).join()'), '5,5');
  assert.equal(run('walls.some((k) => k.crushed)'), false);
});

test('if it was already down, the stomp restarts the twenty seconds', () => {
  const { run } = gorm();
  run('damageWall(walls[0], WALL_HP); walls[0].back = 3; crushWall(walls[0])');
  assert.equal(run('walls[0].back'), 20);
});

test('the rockslide leaves one of the three gaps, reachable from any point', () => {
  for (const [dice, start] of [
    [0, 288],
    [0.5, 0],
    [0.5, 288],
    [0.9, 0],
  ]) {
    const { run, until, force } = gorm({ hp: 75 });
    force('slide');
    run(`roll = () => ${dice}; heroX = ${start}`);
    until('stomp');
    run(
      'hurtTimer = 0; walls = []; boss.boulders = []; pickGormMove = () => "none"; GORM_ACTS.none = () => {}',
    );
    const gap = run('boss.slide.gap');
    assert.ok([33.5, 160, 286.5].includes(gap));
    run(`for (let i = 0; i < 240; i++) {
      const off = ${gap} - heroX - 16;
      keys.r = off > 2 ? 1 : 0; keys.l = off < -2 ? 1 : 0;
      moveHero(1 / 60); if (boss.act === 'stomp') moveBoss(1 / 60); moveFireballs(1 / 60); hitWithFireballs();
    }`);
    assert.equal(run('lives'), 3);
  }
});

test('outside the gap the rockslide wounds, but under a whole barricade you are safe', () => {
  for (const [walls, lives] of [
    ['buildWalls()', 3],
    ['walls = []', 2],
  ]) {
    const { run, until, force, wait } = gorm({ hp: 75 });
    force('slide');
    run('heroX = 64; roll = () => 0.9');
    until('stomp');
    run(`${walls}; hurtTimer = 0`);
    wait(1.4);
    run('for (let i = 0; i < 180; i++) { moveFireballs(1 / 60); hitWithFireballs(); }');
    assert.equal(run('lives'), lives);
  }
});

test('with the core open the hits to the chest count double, those to the arms do not', () => {
  const { run, until, force, wait, shoot, punch } = gorm({ hp: 60 });
  force('core');
  until('core');
  wait(0.4);
  shoot(run('bossCenter()'), run('boss.y + 40'));
  assert.equal(run('boss.hp'), 58);
  punch('rock');
  assert.equal(run('boss.hp'), 57);
  assert.equal(run('fireballs.length'), 0);
  wait(0.3);
  assert.equal(run('fireballs.length'), run('SHARDS - 2'));
  assert.ok(run('fireballs.every((b) => b.vy > 0 && b.look === "shard" && b.force === 1)'));
  run('act("walk"); fireballs = []');
  shoot(run('bossCenter()'), run('boss.y + 40'));
  assert.equal(run('boss.hp'), 56);
});

test('below 25% he comes down at every attack, but stops above the barricades', () => {
  const { run, wait } = gorm({ hp: 30 });
  run('pickGormMove = () => "rock"; keys = {}; heroX = 0');
  wait(4);
  assert.ok(run('boss.y + boss.h') > 118);
  run('for (let i = 0; i < 60 * 60; i++) { hurtTimer = 1; moveBoss(1 / 60); }');
  assert.equal(run('boss.y + boss.h'), 216);
  assert.equal(run('Boolean(reachedGround())'), false);

  const calm = gorm({ hp: 90 });
  calm.run('for (let i = 0; i < 60 * 20; i++) { hurtTimer = 1; moveBoss(1 / 60); }');
  assert.equal(calm.run('boss.y + boss.h'), 118);
});

test('our explosive bursts on an arm too, takes four hits off him and crumbles the boulders', () => {
  const { run } = gorm();
  run('boss.clock = -99; boss.boulders = [{ x: 100, y: 200, vx: 0, hp: 3, t: 0 }]');
  run(
    '(() => { const { x, y } = fistSpot(boss.arms.rock); bomb = { x: x - 8, y, w: 16, h: 16 }; })(); moveBomb(0.001)',
  );
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), 116);
  assert.equal(run('boss.arms.rock.hp'), 20);
  assert.equal(run('boss.boulders.length'), 0);
});

test('bringing him down with a hit to the arm ends the duel without errors', () => {
  const { run, punch } = gorm({ hp: 1 });
  run('boss.arms.rock.hp = 1');
  punch('rock');
  assert.equal(run('boss.act'), 'dying');
});
