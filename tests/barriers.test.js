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
  /** Time passes only for the barricades */
  const wait = (seconds) => run(`for (let i = 0; i < ${Math.round(seconds * 50)}; i++) moveWalls(0.02)`);
  return { ...game, struck, hp, wait };
}
const MONSTER = 'throwFireball(0, 0)';

test("two barricades, whole until the monsters' fifth hit", () => {
  const { run, struck, hp } = field();
  assert.equal(run('walls.length'), 2);
  for (let i = 0; i < 4; i++) {
    struck(MONSTER);
    assert.equal(run('fireballs[0].dead'), 1);
    assert.ok(run('standing({ x: 70, y: 325, w: 6, h: 6 })'), `after ${i + 1} hits`);
  }
  struck(MONSTER);
  assert.equal(hp(), 0);
  assert.equal(run('Boolean(standing({ x: 70, y: 325, w: 6, h: 6 }))'), false);
  struck(MONSTER);
  assert.ok(!run('fireballs[0].dead'), 'you can pass through the broken one');
  assert.ok(run('walls.slice(1).every((k) => k.hp === WALL_HP)'), 'the others stay whole');
});

test("the ranger's arrows stop on the barricade without damaging it", () => {
  const { run, hp } = field();
  run('shots = [{ x: 70, y: 324, w: 6, h: 14, pow: 1 }]; hitWithShots()');
  assert.equal(run('shots[0].dead'), 1);
  assert.equal(hp(), 5);
});

test('the explosive arrow bursts under the barricade without damaging it or going through it', () => {
  const { run, hp } = field();
  run('charge = BOMB_HITS; heroX = 64; fireBomb()');
  let top = 400;
  for (let i = 0; i < 60 && run('bomb'); i++) {
    top = Math.min(top, run('bomb.y'));
    run('moveBomb(0.016)');
  }
  assert.equal(run('bomb'), null);
  assert.ok(top > 320, `reaches ${top}`);
  assert.equal(hp(), 5);
});

test('two normal hits from a boss break it; those of the special moves count as one', () => {
  for (const [wave, normal, special] of [
    [3, 'startVolley([{ at: 0, off: 0, speed: 170, aimed: true }])', 'startVolley(CLOAK_VOLLEY)'],
    [9, 'boss.clock = 0; boss.quiver = [0]; looseQuiver()', 'shootFan()'],
    [12, 'boss.clock = 0; boss.lances = [0]; throwLances()', 'dropRubble(boss.column - 1, boss.column + 1)'],
    [15, 'boss.skulls = [{ slot: 0, x: 100, y: 100, t: 1 }]; spit(0)', 'looseBone({ x: 100 })'],
    [24, 'dragonAttack(0, 100, 100)', 'startBurst(1); dragonFire(0)'],
  ]) {
    const { run, struck, hp } = field({ wave });
    run('boss.act = "test"');
    struck(normal);
    assert.equal(hp(), 2.5, `wave ${wave}`);
    struck(normal);
    assert.equal(hp(), 0, `wave ${wave}`);
    run('buildWalls()');
    struck(special);
    assert.equal(hp(), 4, `special move, wave ${wave}`);
  }
});

test("two of Vessara's spits: the split drop breaks the barricade with two splashes at a time, never with a single spit", () => {
  const { run, struck, hp } = field({ wave: 6 });
  const drop = 'boss.act = "test"; spitVenom(); fireballs[0].y = 250; splitVenom()';
  for (let i = 0; i < 3; i++) struck(drop);
  assert.ok(hp() > 0);
  struck(drop);
  assert.equal(hp(), 0);
  run('buildWalls()');
  struck('throwFireball(0, 0, 0, 90, "acid")');
  assert.equal(hp(), 4);
});

test("Kaelen's explosive brings down the whole barricade", () => {
  const { run } = field({ wave: 9 });
  run(
    'heroX = 280; throwBolt(); Object.assign(boss.bolt, { x: 80, y: 310, vx: 0 }); for (let i = 0; i < 60 && boss.bolt; i++) moveBolt(1 / 60)',
  );
  assert.equal(run('walls.map((k) => k.hp).join()'), '0,5');
  assert.equal(run('lives'), 3);
});

test('the broken one comes back whole after 10 seconds; the merely damaged one does not', () => {
  const { run, struck, hp, wait } = field();
  run('walls[1].hp = 1');
  for (let i = 0; i < 5; i++) struck(MONSTER);
  wait(9.9);
  assert.equal(hp(), 0);
  wait(0.2);
  assert.equal(hp(), 5);
  assert.equal(run('walls[1].hp'), 1);
});

test('the 10 seconds run during the game', () => {
  const { run, hp } = field();
  run('damageWall(walls[0], 5); foes[0].y = -1000; for (let i = 0; i < 340; i++) update(0.03)');
  assert.equal(hp(), 5);
});

test('at every wave they are all whole again, bosses included', () => {
  const { run } = field();
  for (const wave of [2, 3, 4]) {
    run('walls.forEach((k) => damageWall(k, 5)); nextWave()');
    assert.equal(run('wave'), wave);
    assert.ok(run('walls.length === 2 && walls.every((k) => k.hp === 5)'));
  }
});

test('it flashes red from half strength down', () => {
  const { run } = field();
  const failing = (hp) => run(`walls[0].hp = ${hp}; failing(walls[0])`);
  assert.deepEqual([5, 4, 3, 2.5, 2, 1, 0].map(failing), [false, false, false, true, true, true, false]);
});

test('a horde coming down on it brings it down, and while it is there it does not come back', () => {
  const { run, hp, wait } = field();
  run('foes = [{ x: 60, y: 310, w: 22, h: 22, r: 0 }]; moveWalls(0.02)');
  assert.equal(hp(), 0);
  wait(11);
  assert.equal(hp(), 0);
  run('foes = []; moveWalls(0.02)');
  assert.equal(hp(), 5);
});

test('a minion going through it counts as a single hit', () => {
  const { run, hp, wait } = field({ wave: 18 });
  run('imps = [{ x: 60, y: 310, w: 22, h: 22, kind: "spider", vx: 0, vy: 0 }]');
  wait(1);
  assert.equal(hp(), 4);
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
  run("damageWall(walls[0], 5); damageWall(walls[1], 1); drop(100, 100, 'walls')");
  assert.equal(run('drops.map((d) => d.type).join()'), 'walls');
  run('collect(drops[0])');
  assert.ok(run('walls.every((k) => k.hp === 5)'));
  assert.equal(run('power'), 0);
});

test("the boss at half health and Grizzak's thefts offer the barricades only if they are needed", () => {
  const { run } = field({ wave: 3 });
  assert.equal(run('usefulDrops().join()'), 'triple,shield');
  run('damageWall(walls[0], 1)');
  assert.equal(run('usefulDrops().join()'), 'triple,shield,walls');
});

test("no egg of Vessara's is born where a barricade covers it completely", () => {
  const { run } = field({ wave: 6 });
  for (let i = 0; i < 200; i++) run('boss.eggs.length > 100 || layEggs()');
  // there is always a free firing point from which a straight arrow hits it
  const reachable = run(`boss.eggs.every((egg) => {
    for (let x = 0; x <= W - 32; x++) {
      const arrow = { x: x + 13, w: 6, y: 0, h: 400 };
      if (hit(arrow, aroundPoint(egg, EGG_SIZE)) && !walls.some((k) => hit(arrow, k))) return true;
    }
    return false;
  })`);
  assert.ok(reachable);
});

test('they are thin, but not even the fastest shot skips them at 30 frames per second', () => {
  const { run, hp } = field({ wave: 9 });
  assert.ok(run('walls.every((k) => k.h === 8)'));
  for (let start = 0; start < 16; start++) {
    run(
      `buildWalls(); fireballs = []; throwFireball(70, ${290 + start}, 0, RAIN_FALL, 'arrow'); for (let i = 0; i < 6; i++) { moveFireballs(0.033); hitWithFireballs(); }`,
    );
    assert.equal(hp(), 4, `started from ${290 + start}`);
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

test("Gorm's chest stays in reach even while he goes to crush a barricade", () => {
  const { run } = field({ wave: 18 });
  for (const x of [0, 288]) {
    run(`heroX = ${x}`);
    const goal = run('gormGoal()');
    assert.ok(
      run('!walls.some((k) => hit({ x: gormGoal() - 3, y: 0, w: 6, h: 400 }, k))'),
      `axis at ${goal}`,
    );
  }
});

test("from the gaps you can hit Grizzak's shadows, Vessara in all three areas, Dravok's lancers and Morvane wherever he reappears", () => {
  const { run } = field();
  /** How many ranger positions give a straight, free shot at a target width wide */
  const free = (center, width) =>
    run(`Array.from({ length: W - 31 }, (_, x) => ({ x: x + 13, y: 0, w: 6, h: 400 }))
      .filter((arrow) => hit(arrow, { x: ${center} - ${width} / 2, y: 0, w: ${width}, h: 400 }) && !walls.some((k) => hit(arrow, k))).length`);
  for (const i of [0, 1, 2]) {
    assert.ok(free(run(`SPOTS[${i}]`), run('BOSSES[0].w')) >= 18, `shadow ${i}`);
    assert.ok(free(run(`AREAS[${i}]`), run('BOSSES[VESSARA].w')) >= 18, `area ${i}`);
  }
  for (const i of [0, 1])
    assert.ok(free(run(`LANCER_SPOTS[${i}]`), run('LANCER_BOX.w')) >= 18, `lancer ${i}`);
  for (const x of JSON.parse(run('JSON.stringify([...HAUNTS.map(([x]) => x), ...VISE_SPOTS])')))
    assert.ok(free(x, run('BOSSES[MORVANE].w')) >= 18, `Morvane at ${x}`);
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
