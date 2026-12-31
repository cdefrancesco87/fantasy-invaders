const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** The monsters of each row of a wave, from the top */
const rows = (run) =>
  JSON.parse(run('JSON.stringify(foes.filter((f, i) => i % 8 === 0).map((f) => f.kind))'));

test('rows per wave: 3 and 4 at the start, then 4 after the boss and 5', () => {
  const { run, goto } = loadGame();
  for (const [wave, count] of [
    [1, 3],
    [2, 4],
    [4, 4],
    [5, 5],
    [7, 4],
    [8, 5],
    [10, 4],
    [11, 5],
    [13, 4],
    [14, 5],
    [16, 4],
    [17, 5],
    [19, 4],
    [20, 5],
    [22, 4],
    [23, 5],
  ]) {
    goto(wave);
    assert.equal(run('foes.length'), count * 8, `wave ${wave}`);
  }
});

test("Grizzak's zone: guards in the front line, then cutthroats, slingers and, from the 2nd, the gargoyles", () => {
  const { run, goto } = loadGame();
  goto(1);
  assert.deepEqual(rows(run), ['slinger', 'cutthroat', 'guard']);
  goto(2);
  assert.deepEqual(rows(run), ['gargoyle', 'slinger', 'cutthroat', 'guard']);
});

test("Vessara's zone: armoured spiders in front, then widows, venom spitters, the wrapped and, at the 5th, the bats", () => {
  const { run, goto } = loadGame();
  goto(4);
  assert.deepEqual(rows(run), ['wrapped', 'spitter', 'weaver', 'armored']);
  goto(5);
  assert.deepEqual(rows(run), ['cavebat', 'wrapped', 'spitter', 'weaver', 'armored']);
});

test("Kaelen's zone: squires in front, then wolves, crossbowmen, scarecrows and, at the 8th, the crows", () => {
  const { run, goto } = loadGame();
  goto(7);
  assert.deepEqual(rows(run), ['scarecrow', 'crossbow', 'wolf', 'pavise']);
  goto(8);
  assert.deepEqual(rows(run), ['crow', 'scarecrow', 'crossbow', 'wolf', 'pavise']);
});

test("Dravok's zone: squires in front, then greatswords, macemen, halberdiers and, at the 11th, the standard-bearers", () => {
  const { run, goto } = loadGame();
  goto(10);
  assert.deepEqual(rows(run), ['halberdier', 'maceman', 'greatsword', 'squire']);
  goto(11);
  assert.deepEqual(rows(run), ['banner', 'halberdier', 'maceman', 'greatsword', 'squire']);
});

test("Morvane's zone: skeleton warriors and archers, skulls and bats; the slimes only at the 14th", () => {
  const { run, goto } = loadGame();
  goto(13);
  assert.deepEqual(rows(run), ['nightbat', 'spirit', 'bowman', 'warrior']);
  goto(14);
  assert.deepEqual(rows(run), ['nightbat', 'spirit', 'slime', 'bowman', 'warrior']);
});

test("Gorm's zone: guardians in front, then bruisers, crystal golems, living boulders and, at the 17th, the stone gargoyles", () => {
  const { run, goto } = loadGame();
  goto(16);
  assert.deepEqual(rows(run), ['boulder', 'crystal', 'brawler', 'slab']);
  goto(17);
  assert.deepEqual(rows(run), ['stonegoyle', 'boulder', 'crystal', 'brawler', 'slab']);
});

test("Mimeth's zone: faded copies of the monsters of the other zones, with the false spider only at the 20th", () => {
  const { run, goto } = loadGame();
  goto(19);
  assert.deepEqual(rows(run), ['falsewarrior', 'falsecrossbow', 'falseguard', 'falsesquire']);
  goto(20);
  assert.deepEqual(rows(run), ['falsearmored', 'falsewarrior', 'falsecrossbow', 'falseguard', 'falsesquire']);
});

test("Nyxaroth's zone: the dragon's court, with the ember armours only at the 23rd", () => {
  const { run, goto } = loadGame();
  goto(22);
  assert.deepEqual(rows(run), ['wyrmling', 'dragonegg', 'cultist', 'drakeguard']);
  goto(23);
  assert.deepEqual(rows(run), ['emberarmor', 'wyrmling', 'dragonegg', 'cultist', 'drakeguard']);
});

/** Wave 4 standing still and not shooting: only the thread is left */
function hanging() {
  const game = loadGame();
  game.goto(4);
  game.run(
    "state = 'play'; moveFoes = () => {}; heartLuck = 1; goldWait = Infinity; dangleWait = 0; hurtTimer = 999; walls = []",
  );
  game.pass = (s) => game.run(`for (let i = 0; i < ${Math.round(s * 60)}; i++) update(1 / 60)`);
  return game;
}

test('a widow drops on her thread, spits once and goes back to her place', () => {
  const { run, pass } = hanging();
  pass(0.1);
  assert.equal(run('dangle.f.kind'), 'weaver');
  const home = run('dangle.f.y - dangle.f.drop');
  pass(2);
  assert.equal(run('dangle.f.y'), 230);
  pass(0.5);
  assert.equal(run("fireballs.filter((b) => b.look === 'venom').length"), 1);
  run('globalThis.f = dangle.f');
  pass(3);
  assert.equal(run('dangle'), null);
  assert.equal(run('f.y'), home);
  assert.equal(run('f.drop'), 0);
});

test('the last monster alive hanging from the thread does not stop the game: she spits and climbs back', () => {
  const { run, goto } = loadGame();
  goto(4);
  run(
    "foes = foes.filter((f) => f.kind === 'weaver').slice(0, 1); dangleWait = 0; heartLuck = 1; goldWait = Infinity",
  );
  run('hurtTimer = 999; for (let i = 0; i < 60 * 4; i++) update(1 / 60)');
  assert.equal(run('foes.length'), 1);
  assert.equal(run('foes[0].drop'), 0);
});

test('the widow on the thread can be brought down; the next one drops after a pause', () => {
  const { run, pass } = hanging();
  pass(2);
  run('hitFoe({}, foes, foes.indexOf(dangle.f))');
  pass(0.1);
  assert.equal(run('dangle'), null);
  assert.ok(run('dangleWait > 5'));
});

test("only the widows of Vessara's zone drop", () => {
  const { run, goto } = loadGame();
  goto(20);
  run("state = 'play'; dangleWait = 0; for (let i = 0; i < 60; i++) update(1 / 60)");
  assert.equal(run('dangle'), null);
});

test('a crossbowman takes aim and shoots a bolt where the ranger was', () => {
  const { run, goto } = loadGame();
  goto(7);
  run(
    "state = 'play'; moveFoes = () => {}; heartLuck = 1; goldWait = Infinity; aimWait = 0; heroX = 40; hurtTimer = 999",
  );
  const pass = (t) => run(`for (let i = 0; i < ${Math.round(t * 60)}; i++) update(1 / 60)`);
  pass(0.1);
  assert.equal(run('aimer.f.kind'), 'crossbow');
  assert.equal(run('aimer.x'), 56);
  run('heroX = 200'); // moving is worth it: the aim is not corrected
  pass(0.8);
  assert.equal(run('aimer'), null);
  assert.equal(run('fireballs.length'), 1);
  const at = run('(([b]) => b.x + 3 + (b.vx * (HERO_Y - b.y)) / b.vy)(fireballs)');
  assert.ok(Math.abs(at - 56) < 1, `reaches ${at}`);
});

test('the aiming crossbowman brought down, the bolt does not set off', () => {
  const { run, goto } = loadGame();
  goto(7);
  run("state = 'play'; moveFoes = () => {}; heartLuck = 1; goldWait = Infinity; aimWait = 0");
  run(
    'for (let i = 0; i < 6; i++) update(1 / 60); hitFoe({}, foes, foes.indexOf(aimer.f)); for (let i = 0; i < 60; i++) update(1 / 60)',
  );
  assert.equal(run('aimer'), null);
  assert.equal(run('fireballs.length'), 0);
});

/** Wave 10 standing still, with the wall ready to set off */
function maces() {
  const { run, goto } = loadGame();
  goto(10);
  run(
    "state = 'play'; moveFoes = () => {}; heartLuck = 1; goldWait = Infinity; maceWait = 0; hurtTimer = 999; walls = []",
  );
  const pass = (t) => run(`for (let i = 0; i < ${Math.round(t * 60)}; i++) update(1 / 60)`);
  return { run, pass };
}

const balls = (run) => JSON.parse(run("JSON.stringify(fireballs.filter((b) => b.look === 'spike'))"));

test('each maceman throws a single spiked ball, straight down his column, one after the other', () => {
  const { run, pass } = maces();
  const columns = JSON.parse(
    run("JSON.stringify(foes.filter((f) => f.kind === 'maceman').map((f) => f.x + 8))"),
  );
  pass(0.3);
  assert.equal(balls(run).length, 0, 'first you see the warning');
  pass(0.6);
  const early = balls(run).length;
  assert.ok(early > 0 && early < columns.length, `they set off in a wave: ${early}`);
  pass(1.1);
  const wall = balls(run);
  assert.equal(wall.length, columns.length);
  assert.ok(wall.every((b) => b.vx === 0));
  assert.deepEqual(
    wall.map((b) => b.x).sort((a, b) => a - b),
    columns,
  );
});

test('with a single maceman a single ball sets off', () => {
  const { run, pass } = maces();
  run("let kept = 0; foes = foes.filter((f) => f.kind !== 'maceman' || !kept++)");
  pass(2.5);
  assert.equal(balls(run).length, 1);
});

test('during the wall no other attack', () => {
  const { run, pass } = maces();
  run('maceWait = 0; fireTimer = 0; moveFoes = (dt) => minionFire(dt)');
  run("fireballs = [{ x: 0, y: 100, w: 6, h: 6, vx: 0, vy: 50, look: 'fire' }]");
  pass(0.6);
  assert.equal(run('maceWall'), null, 'it waits for the shots in flight to finish');
  assert.equal(run('fireballs.length'), 1, 'and meanwhile nobody shoots');
  run('fireballs = []');
  for (let i = 0; i < 30; i++) {
    pass(0.1);
    assert.equal(run("fireballs.filter((b) => b.look !== 'spike').length"), 0);
  }
});

test('if the ranger is hit the rest of the wall does not set off', () => {
  const { run, pass } = maces();
  pass(1);
  run('lives = 3; hurt()');
  pass(1);
  assert.equal(balls(run).length, 0);
});

test('the maceman brought down before his turn does not throw', () => {
  const { run, pass } = maces();
  pass(0.1);
  run("foes = foes.filter((f) => f.kind !== 'maceman')");
  pass(2);
  assert.equal(balls(run).length, 0);
});

/** A wave standing still, without barricades or shots at the ranger */
function crypt(wave, set = '') {
  const { run, goto } = loadGame();
  goto(wave);
  run(`state = 'play'; moveFoes = () => {}; heartLuck = 1; goldWait = Infinity; hurtTimer = 999; ${set}`);
  const pass = (t) => run(`for (let i = 0; i < ${Math.round(t * 60)}; i++) update(1 / 60)`);
  return { run, pass };
}

const flames = (run) => run("fireballs.filter((b) => b.look === 'flamelet').length");

test('an archer warns and then shoots three dense sweeps of little flames', () => {
  const { run, pass } = crypt(13, 'barrageWait = 0');
  pass(0.3);
  assert.equal(flames(run), 0, 'first the warning');
  pass(0.5);
  assert.equal(flames(run), 11);
  pass(1);
  assert.equal(flames(run), 33);
  // each volley leaves room for the ranger's body (20 wide, shot 6 wide)
  const xs = JSON.parse(
    run(
      'JSON.stringify(fireballs.slice(0, 11).map((b) => b.x + (b.vx * (HERO_Y - b.y)) / b.vy).sort((a, b) => a - b))',
    ),
  );
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] > 26, `${xs}`);
});

test('without archers the fan does not set off, and the one started stops', () => {
  const { run, pass } = crypt(13, 'barrageWait = 0');
  pass(0.8);
  run("foes = foes.filter((f) => f.kind !== 'bowman'); fireballs = []");
  pass(10);
  assert.equal(flames(run), 0);
});

test('the slime hit splits in two, and the wave ends only when they disappear', () => {
  const { run, pass } = crypt(14, 'walls = []');
  run("foes = foes.filter((f) => f.kind === 'slime').slice(0, 1); hitFoe({}, foes, 0)");
  assert.equal(run('strays.length'), 2);
  const y = run('strays[0].y');
  pass(0.5);
  assert.ok(run('strays[0].y') > y && run('strays[0].x < strays[1].x'));
  assert.equal(run('state'), 'play');
  run('shots = [{ x: strays[0].x + 2, y: strays[0].y, w: 6, h: 14 }]; hitWithShots()');
  assert.equal(run('strays.length'), 1);
  run('strays = []');
  pass(0.1);
  assert.equal(run('state'), 'clear');
});

test('the little slime touching the ranger wounds him', () => {
  const { run, pass } = crypt(14, 'walls = []');
  run('hurtTimer = 0; lives = 3; strays = [{ x: heroX + 10, y: HERO_Y - 6, w: 12, h: 10, vx: 0 }]');
  pass(0.2);
  assert.equal(run('lives'), 2);
  assert.equal(run('strays.length'), 0);
});

test('the fan sets off only with a barricade standing', () => {
  const { run, pass } = crypt(13, 'barrageWait = 0; walls.forEach((k) => damageWall(k, WALL_HP))');
  pass(2);
  assert.equal(flames(run), 0);
  run('buildWalls()');
  pass(2);
  assert.ok(flames(run) > 0);
});

test('the little flames stop on the barricades without damaging them', () => {
  const { run, pass } = crypt(13, 'barrageWait = 0');
  pass(6);
  assert.equal(run('walls.map((k) => k.hp).join()'), '10,10');
});

test('while the fan is on nobody does anything else', () => {
  const { run, pass } = crypt(13, 'barrageWait = 0; fireTimer = 0; moveFoes = (dt) => minionFire(dt)');
  run("fireballs = [{ x: 0, y: 100, w: 6, h: 6, vx: 0, vy: 50, look: 'fire' }]");
  pass(0.5);
  assert.equal(flames(run), 0, 'it waits for the shots in flight to finish');
  assert.equal(run('fireballs.length'), 1, 'and meanwhile nobody shoots');
  run('fireballs = []');
  for (let i = 0; i < 30; i++) {
    pass(0.1);
    assert.equal(run("fireballs.filter((b) => b.look !== 'flamelet').length"), 0);
  }
});

const count = (run, look) => run(`fireballs.filter((b) => b.look === '${look}').length`);

test('a crystal golem warns, throws three crystals and halfway they break into shards', () => {
  const { run, pass } = crypt(
    16,
    "shardWait = 0; walls = []; fireTimer = 0; foes = foes.filter((f) => f.kind === 'crystal' && f.c === 4)",
  );
  pass(0.3);
  assert.equal(count(run, 'gem'), 0, 'first the warning');
  pass(0.5);
  assert.equal(count(run, 'gem'), 3);
  pass(1.6);
  assert.equal(count(run, 'gem'), 0);
  assert.equal(count(run, 'shard'), 9);
});

/** Wave 16 with the first three rows already down */
function bouldersLeft() {
  const game = crypt(16, "walls = []; foes = foes.filter((f) => f.kind === 'boulder')");
  return game;
}

test('once the first three rows are over the boulders roll one at a time: first, third, last, second…', () => {
  const { run, pass } = bouldersLeft();
  const gone = [];
  let left = [0, 1, 2, 3, 4, 5, 6, 7];
  for (let i = 0; i < 260 && gone.length < 8; i++) {
    pass(0.1);
    const now = JSON.parse(run('JSON.stringify(foes.map((f) => f.c))'));
    gone.push(...left.filter((c) => !now.includes(c)));
    left = now;
  }
  assert.deepEqual(gone, [0, 2, 7, 1, 3, 6, 4, 5]);
});

test('with the first rows standing no boulder breaks loose', () => {
  const { run, pass } = crypt(16);
  pass(8);
  assert.equal(run("foes.filter((f) => f.kind === 'boulder').length"), 8);
});

test('the rolling boulder takes three arrows, wounds the ranger and the wave does not end while it is there', () => {
  const { run, pass } = bouldersLeft();
  run('foes = foes.slice(0, 1)');
  pass(2.5);
  assert.equal(run('foes.length + 10 * strays.length'), 10);
  assert.equal(run('state'), 'play');
  const arrow = 'shots = [{ x: strays[0].x + 8, y: strays[0].y + 4, w: 6, h: 14, pow: 1 }]; hitWithShots()';
  run(arrow);
  run(arrow);
  assert.equal(run('strays.length'), 1);
  run(arrow);
  assert.equal(run('strays.length'), 0);
  run(
    'strays = [{ x: heroX + 8, y: HERO_Y - 14, w: 20, h: 20, vx: 0, vy: 90, hp: 3 }]; hurtTimer = 0; lives = 3',
  );
  pass(0.2);
  assert.equal(run('lives'), 2);
});

test('the boulder shatters on the barricade and takes a hit off it', () => {
  const { run, pass } = crypt(
    16,
    'foes = []; strays = [{ x: 70, y: 290, w: 20, h: 20, vx: 0, vy: 90, hp: 3 }]',
  );
  pass(0.3);
  assert.equal(run('strays.length'), 0);
  assert.equal(run('walls[0].hp'), 9);
});

/** Wave 19 standing still, with the copies' move ready */
const copies = (set = '') => crypt(19, `mimicWait = 0; ${set}`);

test('the echo: a copy warns, then sends arrows back down the columns the ranger shot from', () => {
  const { run, pass } = copies("mimicTurn = 'echo'");
  run(
    'mimicWait = 1; shots = [{ x: 40, y: 300, w: 6, h: 14, vy: 0 }, { x: 200, y: 300, w: 6, h: 14, vy: 0 }]',
  );
  pass(0.2);
  run('shots = []');
  pass(1.2);
  assert.equal(count(run, 'echo'), 0, 'first the warning');
  pass(0.9);
  const xs = JSON.parse(
    run("JSON.stringify(fireballs.filter((b) => b.look === 'echo').map((b) => [b.x + 3, b.vx]))"),
  );
  assert.deepEqual(
    xs.sort((a, b) => a[0] - b[0]),
    [
      [43, 0],
      [203, 0],
    ],
  );
});

test('the mask change: the false squires throw one ball each', () => {
  const { run, pass } = copies("mimicTurn = 'mask'; foes = foes.filter((f) => f.kind === 'falsesquire')");
  pass(2);
  assert.equal(count(run, 'spike'), 8);
});

test('the mask change: the false crossbowman aims and shoots a bolt', () => {
  const { run, pass } = copies("mimicTurn = 'mask'; foes = foes.filter((f) => f.kind === 'falsecrossbow')");
  pass(0.3);
  assert.notEqual(run('aimer'), null);
  pass(0.6);
  assert.equal(count(run, 'bone'), 1);
});

test('the mask change: the false skeleton does the fan, only with a barricade standing', () => {
  const a = copies("mimicTurn = 'mask'; foes = foes.filter((f) => f.kind === 'falsewarrior')");
  a.pass(1);
  assert.ok(count(a.run, 'flamelet') >= 11);
  const b = copies("mimicTurn = 'mask'; foes = foes.filter((f) => f.kind === 'falsewarrior'); walls = []");
  b.pass(2);
  assert.equal(count(b.run, 'flamelet'), 0);
});

test('the two moves alternate and during a move the horde does not shoot', () => {
  const { run, pass } = copies("mimicTurn = 'mask'; foes = foes.filter((f) => f.kind === 'falsesquire')");
  run('fireTimer = 0; moveFoes = (dt) => minionFire(dt)');
  pass(0.5);
  assert.equal(run('mimicTurn'), 'echo');
  assert.equal(run("fireballs.filter((b) => b.look !== 'spike').length"), 0);
});

/** Wave 22 standing still, with the court's move ready */
const court = (turn, set = '') => crypt(22, `drakeWait = 0; drakeTurn = '${turn}'; walls = []; ${set}`);

test('the hatching: an egg cracks, then a diving wyrmling comes out', () => {
  const { run, pass } = court('hatch');
  pass(0.5);
  assert.notEqual(run('hatch'), null);
  assert.equal(run('strays.length'), 0, 'first the warning');
  pass(0.9);
  assert.equal(run('strays.length'), 1);
  assert.equal(run("foes.filter((f) => f.kind === 'dragonegg').length"), 7);
});

test('breaking the egg while it cracks nothing is born', () => {
  const { run, pass } = court('hatch');
  pass(0.3);
  run('foes = foes.filter((f) => f !== hatch.f)');
  pass(1.5);
  assert.equal(run('strays.length'), 0);
});

test('the diving wyrmling wounds, is brought down with one arrow and keeps the wave open', () => {
  const { run, pass } = court('hatch', 'foes = []; drakeWait = 99');
  run('strays = [{ x: 100, y: 100, w: 20, h: 18, vx: 0, vy: 1 }]');
  pass(0.1);
  assert.equal(run('state'), 'play');
  run('shots = [{ x: 108, y: 104, w: 6, h: 14 }]; hitWithShots()');
  assert.equal(run('strays.length'), 0);
  run('strays = [{ x: heroX + 8, y: HERO_Y - 10, w: 20, h: 18, vx: 0, vy: 90 }]; hurtTimer = 0; lives = 3');
  pass(0.2);
  assert.equal(run('lives'), 2);
});

test('the breath: the strip is seen for a second, then it burns whoever stands on it', () => {
  const { run, pass } = court('breath');
  run('hurtTimer = 0; lives = 3');
  pass(0.8);
  assert.notEqual(run('breath'), null);
  assert.equal(run('lives'), 3, 'first the warning');
  pass(0.3);
  assert.equal(run('lives'), 2);
  assert.notEqual(run('breath'), null, 'the column stays in sight even after hitting');
});

test('the breath is dodged by moving, and a barricade stops it without being damaged', () => {
  const a = court('breath');
  a.run('hurtTimer = 0; lives = 3; heroX = 40');
  a.pass(0.3);
  a.run('heroX = 250');
  a.pass(1.5);
  assert.equal(a.run('lives'), 3);
  const b = crypt(22, "drakeWait = 0; drakeTurn = 'breath'; hurtTimer = 0; heroX = 64");
  b.run('lives = 3');
  b.pass(1.6);
  assert.equal(b.run('lives'), 3);
  assert.equal(b.run('walls[0].hp'), 10);
});

test('hatching and breath alternate, and meanwhile the horde does not shoot', () => {
  const { run, pass } = court('hatch', 'fireTimer = 0; moveFoes = (dt) => minionFire(dt)');
  pass(1);
  assert.equal(run('drakeTurn'), 'breath');
  assert.equal(run('fireballs.length'), 0);
});

/** Wave 1 or 2 standing still and not shooting: only the goblins' moves are left */
function goblins(n) {
  const game = loadGame();
  game.goto(n);
  game.run(
    "state = 'play'; moveFoes = () => {}; heartLuck = 1; goldWait = Infinity; goblinWait = 0; hurtTimer = 0",
  );
  const tick = (s) => game.run(`for (let t = 0; t < ${s} - 1e-9; t += 1 / 60) update(1 / 60)`);
  return { ...game, tick };
}

test("the slinger's stone sets off after the warning, rises, clears the barricades and falls where the ranger was", () => {
  const { run, tick } = goblins(1);
  run('heroX = 34'); // under the left barricade
  tick(0.5);
  assert.equal(run('fireballs.length'), 0);
  tick(0.15);
  assert.equal(run('fireballs.length'), 1);
  assert.ok(run('fireballs[0].vy') < 0, 'parte verso l’alto');
  tick(3);
  assert.equal(run('lives'), 2);
  assert.equal(run('walls[0].hp'), 10);
});

test('whoever moves avoids the stone, and an arrow breaks it', () => {
  const moved = goblins(1);
  moved.run('heroX = 34');
  moved.tick(0.7);
  moved.run('heroX = 250');
  moved.tick(3);
  assert.equal(moved.run('lives'), 3);

  const shot = goblins(1);
  shot.tick(1);
  shot.run('const b = fireballs[0]; shots.push({ x: b.x, y: b.y, w: 6, h: 14, pow: 1 }); hitWithShots()');
  assert.equal(shot.run('fireballs[0].dead'), 1);
});

test('the slinger brought down during the warning, the stone does not set off', () => {
  const { run, tick } = goblins(1);
  tick(0.2);
  run('foes = foes.filter((f) => f !== sling.f)');
  tick(0.6);
  assert.equal(run('fireballs.length'), 0);
});

test('at the 1st the guards never raise the shield; at the 2nd it alternates with the stone', () => {
  const one = goblins(1);
  one.run('hurtTimer = 999');
  for (let i = 0; i < 4; i++) {
    one.run('goblinWait = 0; fireballs = []');
    one.tick(1);
    assert.equal(one.run('shieldsUp > 0'), false);
  }
  const two = goblins(2);
  two.tick(0.7);
  assert.equal(two.run('fireballs.length'), 1);
  two.run('goblinWait = 0; fireballs = []');
  two.tick(0.1);
  assert.equal(two.run('shieldsUp > 0'), true);
  two.tick(1.5);
  assert.equal(two.run('shieldsUp > 0'), false);
});

test('the raised shield stops the arrow without resetting the combo', () => {
  const { run } = goblins(2);
  run(
    "shieldsUp = 1; combo = 4; const f = foes.find((o) => o.kind === 'guard'); shots = [{ x: f.x + 8, y: f.y + 8, w: 6, h: 14, pow: 1 }]; hitWithShots(); countMisses()",
  );
  assert.equal(run('foes.length'), 32);
  assert.equal(run('shots[0].dead'), 1);
  assert.equal(run('combo'), 4);
});

test('the ranger hit, the crossbowman gives up his aim and the widow climbs back without spitting', () => {
  const prepare = (wave, wait) => {
    const { run, goto } = loadGame();
    goto(wave);
    run(
      `state = 'play'; moveFoes = () => {}; heartLuck = 1; goldWait = Infinity; ${wait} = 0; hurtTimer = 0`,
    );
    run('for (let i = 0; i < 12; i++) update(1 / 60); fireballs = []; fireTimer = 99');
    return run;
  };
  const aim = prepare(7, 'aimWait');
  assert.notEqual(aim('aimer'), null);
  aim('hurt()');
  assert.equal(aim('aimer'), null);
  assert.equal(aim('aimWait === AIM_EVERY'), true);

  const thread = prepare(4, 'dangleWait');
  assert.ok(thread('dangle.f.drop > 0'));
  thread('hurt(); for (let i = 0; i < 180; i++) { fireTimer = 99; update(1 / 60); }');
  assert.equal(thread('dangle'), null);
  assert.equal(thread('fireballs.length'), 0);
});
