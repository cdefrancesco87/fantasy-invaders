const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** A distant horde, and a way to hit the first barricade (x 67-127, y 320-328) */
function field({ wave = 1 } = {}) {
  const game = loadGame();
  game.goto(wave);
  const { run } = game;
  if (wave % 3) run('foes = [{ x: 280, y: 44, w: 22, h: 22, r: 0 }]; fireTimer = 1e9');
  /** An enemy shot fired by shot, already on the barricade */
  const struck = (shot) =>
    run(
      `fireballs = []; ${shot}; Object.assign(fireballs[0], { x: 70, y: 325 }); fireballs.length = 1; hitWithFireballs()`,
    );
  const hp = () => run('walls[0].hp');
  const stones = () => run('walls[0].stones.join()');
  return { ...game, struck, hp, stones };
}
const MONSTER = 'throwFireball(0, 0)';

test('two barricades of five stones: the first shot cracks a stone, the second breaks it and opens a hole', () => {
  const { run, struck, stones } = field();
  assert.equal(run('walls.length'), 2);
  struck(MONSTER);
  assert.equal(run('fireballs[0].dead'), 1);
  assert.equal(stones(), '1,2,2,2,2');
  struck(MONSTER);
  assert.equal(stones(), '0,2,2,2,2');
  struck(MONSTER);
  assert.ok(!run('fireballs[0].dead'), 'through the hole it passes');
  assert.ok(run('Boolean(standing({ x: 100, y: 325, w: 6, h: 6 }))'), 'the rest still shelters');
  assert.equal(run('walls[1].hp'), run('WALL_HP'), 'the other stays whole');
});

test("the ranger's arrows wear the barricade too: two open a hole, and from there they pass", () => {
  const { run, stones } = field();
  const fire = (pow = 1) => {
    run(`shots = [{ x: 70, y: 340, w: 6, h: 14, vx: 0, pow: ${pow} }]; combo = 7`);
    run(
      'for (let i = 0; i < 40; i++) { shots.forEach((s) => (s.y -= 4)); hitWithShots(); countMisses(); shots = shots.filter((s) => !s.dead); }',
    );
  };
  run('foes = [{ x: 62, y: 280, w: 22, h: 22, r: 0 }, foes[0]]');
  fire();
  assert.equal(stones(), '1,2,2,2,2');
  assert.equal(run('combo'), 7, 'it is not a missed shot');
  fire(0.5);
  assert.equal(stones(), '0.5,2,2,2,2', 'those of the triple count half');
  fire();
  assert.equal(stones(), '0,1.5,2,2,2', 'what is left over falls on the next one');
  assert.equal(run('foes.length'), 2);
  fire();
  assert.equal(run('foes.length'), 1);
});

test('the explosive arrow opens its own way through the barricade', () => {
  const { run, stones } = field();
  run('charge = BOMB_HITS; heroX = 64; fireBomb(); for (let i = 0; i < 30; i++) moveBomb(1 / 60)');
  assert.ok(run('bomb && bomb.y < 300'));
  assert.equal(stones(), '0,0,2,2,2');
});

test('each arrow of the triple wounds half as much; a monster of the hordes still falls to one', () => {
  const first = field().run;
  first('power = 5; keys.f = 1; reloadTimer = -1; shoot()');
  assert.equal(first('shots.map((s) => s.pow).join()'), '0.5,0.5,0.5');
  const { run } = field({ wave: 9 });
  run(
    "boss.act = 'walk'; const hp0 = boss.hp; shots = [{ w: 6, h: 14, pow: 0.5, x: bossCenter(), y: boss.y + 5 }]; hitWithShots()",
  );
  assert.equal(run('hp0 - boss.hp'), 0.5);
  run(
    'foes = [{ x: 62, y: 200, w: 22, h: 22, r: 0 }]; shots = [{ x: 70, y: 205, w: 6, h: 14, pow: 0.5 }]; hitWithShots()',
  );
  assert.equal(run('foes.length'), 0);
});

test("a boss's normal shot breaks a whole stone; those of the special moves count as one", () => {
  for (const [wave, normal, special] of [
    [3, 'startVolley([{ at: 0, off: 0, speed: 170, aimed: true }])', 'startVolley(CLOAK_VOLLEY)'],
    [9, 'boss.clock = 0; boss.quiver = [0]; looseQuiver()', 'shootFan()'],
    [12, 'boss.clock = 0; boss.lances = [0]; throwLances()', 'dropRubble(boss.column - 1, boss.column + 1)'],
    [15, 'boss.skulls = [{ slot: 0, x: 100, y: 100, t: 1 }]; spit(0)', 'looseBone({ x: 100 })'],
    [24, 'spitFire()', null],
  ]) {
    const { run, struck, hp } = field({ wave });
    run('boss.act = "test"');
    struck(normal);
    assert.equal(hp(), 8, `wave ${wave}`);
    if (!special) continue;
    run('buildWalls()');
    struck(special);
    assert.equal(hp(), 9, `special move, wave ${wave}`);
  }
});

test("Vessara's drop: each of its three splashes takes a whole stone", () => {
  const { struck, hp } = field({ wave: 6 });
  struck('boss.act = "test"; spitVenom(); fireballs[0].y = 250; splitVenom()');
  assert.equal(hp(), 8);
});

test("Kaelen's explosive brings down the whole barricade", () => {
  const { run } = field({ wave: 9 });
  run(
    'heroX = 280; throwBolt(); Object.assign(boss.bolt, { x: 80, y: 310, vx: 0 }); for (let i = 0; i < 60 && boss.bolt; i++) moveBolt(1 / 60)',
  );
  assert.equal(run('walls.map((k) => k.hp).join()'), '0,10');
  assert.equal(run('lives'), 3);
});

test('what is broken does not come back during the wave', () => {
  const { run, hp } = field();
  run('damageWall(walls[0], WALL_HP); foes[0].y = -1000; for (let i = 0; i < 1000; i++) update(0.03)');
  assert.equal(run('wave'), 1);
  assert.equal(hp(), 0);
});

test('at every wave they are all whole again, bosses included', () => {
  const { run } = field();
  for (const wave of [2, 3, 4]) {
    run('walls.forEach((k) => damageWall(k, WALL_HP)); nextWave()');
    assert.equal(run('wave'), wave);
    assert.ok(run('walls.length === 2 && walls.every((k) => k.hp === WALL_HP)'));
  }
});

test('what one stone cannot take falls on the nearest one still up', () => {
  const { run, stones } = field();
  run('damageWall(walls[0], 3, 97)');
  assert.equal(stones(), '2,1,0,2,2');
  run('damageWall(walls[0], 2, 97)');
  assert.equal(stones(), '2,0,0,1,2');
});

test('a horde coming down brings down only the stones it touches', () => {
  const { run, stones } = field();
  run('foes = [{ x: 60, y: 310, w: 22, h: 22, r: 0 }]; moveWalls()');
  assert.equal(stones(), '0,0,2,2,2');
});

test('a minion going through it counts as a single hit', () => {
  const { run, hp } = field({ wave: 18 });
  run('imps = [{ x: 60, y: 310, w: 22, h: 22, kind: "spider", vx: 0, vy: 0 }]');
  run('for (let i = 0; i < 50; i++) moveWalls()');
  assert.equal(hp(), 9);
});

test('the barricades give no points at the end of the wave', () => {
  const { run } = field();
  run('score = 0; waveClear()');
  assert.equal(run('score'), 50);
  assert.equal(run('bonus.length'), 1);
});

test('the barricade bonus rebuilds them all, and it drops only if one is damaged', () => {
  const { run } = field();
  run("drop(100, 100, 'walls')");
  assert.equal(run('drops.length'), 0);
  run("damageWall(walls[0], WALL_HP); damageWall(walls[1], 1); drop(100, 100, 'walls')");
  assert.equal(run('drops.map((d) => d.type).join()'), 'walls');
  run('collect(drops[0])');
  assert.ok(run('walls.every((k) => k.hp === WALL_HP)'));
  assert.equal(run('power'), 0);
});

test("the boss at half health and Grizzak's thefts offer the barricades only if they are needed", () => {
  const { run } = field({ wave: 3 });
  assert.equal(run('usefulDrops().join()'), 'triple,shield');
  run('damageWall(walls[0], 1)');
  assert.equal(run('usefulDrops().join()'), 'triple,shield,walls');
});

test('they are thin, but not even the fastest shot skips them at 30 frames per second', () => {
  const { run, hp } = field({ wave: 9 });
  assert.ok(run('walls.every((k) => k.h === 8)'));
  for (let start = 0; start < 16; start++) {
    run(
      `buildWalls(); fireballs = []; throwFireball(70, ${290 + start}, 0, RAIN_FALL, 'arrow'); for (let i = 0; i < 6; i++) { moveFireballs(0.033); hitWithFireballs(); }`,
    );
    assert.equal(hp(), 9, `started from ${290 + start}`);
  }
});

test("they sit just above the ranger's head and leave three equal gaps, twice his width", () => {
  const { run } = field();
  const head = run('HERO_Y') - 17; // the tip of the hood
  assert.ok(run('WALL_Y + WALL_H') <= head && run('WALL_Y + WALL_H') > head - 12);
  const [a, b] = JSON.parse(run('JSON.stringify(WALL_X)'));
  const w = run('WALL_W');
  assert.equal(a, 320 - b - w, 'symmetric');
  assert.ok(Math.abs(a - (b - a - w)) <= 1, 'in the middle as at the sides');
  assert.ok(a >= 64);
});

test('the bonuses come down only in the gaps: never above a barricade, and an arrow from below catches them', () => {
  for (let x = 0; x <= 320; x += 5) {
    const { run, goto } = loadGame();
    goto(4);
    run(`drops = []; dropWait.triple = 0; heroX = -500; drop(${x}, 100)`);
    for (let i = 0; i < 60 * 7; i++) {
      run('moveDrops(1 / 60)');
      const d = run('drops[0]');
      if (!d) break;
      if (i < 20) continue; // the time to slide into the gap
      assert.ok(
        run('walls.every((k) => drops[0].x + 18 <= k.x || drops[0].x >= k.x + k.w)'),
        `from ${x}: it is at ${d.x}`,
      );
      assert.ok(d.x + 18 > 13 && d.x < 307, `from ${x}: out of reach at ${d.x}`);
    }
  }
});
