const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGame } = require('./harness');

/** A horde standing still and not shooting, with the wanted hearts and die roll */
function wave({ lives = 3, luck = 1, gold = 'Infinity' } = {}) {
  const game = loadGame();
  game.goto(4);
  game.run(
    `state = 'play'; moveFoes = () => {}; moveDangle = () => {}; moveAim = () => {}; moveMaces = () => {}; moveBarrage = () => {}; moveShards = () => {}; moveRollers = () => {}; moveMimics = () => {}; moveCourt = () => {}; lives = ${lives}; heartLuck = ${luck}; goldWait = ${gold}`,
  );
  game.pass = (seconds) => game.run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) update(1 / 60)`);
  return game;
}

test('after a boss you get back to at least 3 hearts, then one more, and at 5 points', () => {
  for (const [before, after, extra] of [
    [1, 3, 0],
    [2, 3, 0],
    [3, 4, 0],
    [4, 5, 0],
    [5, 5, 500],
  ]) {
    const { run, goto } = loadGame();
    goto(3);
    run(`score = 0; combo = 0; lives = ${before}; killBoss()`);
    assert.equal(run('lives'), after);
    assert.equal(run('score'), 500 + before * 100 + extra);
  }
});

test('the heart fairy shows up depending on the hearts left', () => {
  for (const [lives, chance] of [
    [1, 0.7],
    [2, 0.3],
    [3, 0.25],
    [4, 0],
    [5, 0],
  ]) {
    for (const luck of [chance - 0.01, chance]) {
      const { run, pass } = wave({ lives, luck: Math.max(0, luck) });
      pass(4.5);
      assert.equal(run('passers.length'), luck < chance && luck >= 0 ? 1 : 0, `${lives} hearts, die ${luck}`);
    }
  }
});

test('losing a heart halfway through a wave can bring the fairy', () => {
  const { run, pass } = wave({ lives: 2, luck: 0.5 });
  pass(6);
  assert.equal(run('passers.length'), 0);
  run('lives = 1');
  pass(0.1);
  assert.equal(run('passers.length'), 1);
});

test('missed it passes again, hit it gives a heart back and does not return for that wave', () => {
  const { run, pass } = wave({ lives: 1, luck: 0 });
  pass(4.5);
  pass(7);
  assert.equal(run('passers.length'), 0, 'it has left');
  pass(8.5);
  assert.equal(run('passers.length'), 1, 'it has come back');
  run(
    'foes = foes.slice(-1); passers[0].x = 150; shots = [{ x: 158, y: passers[0].y + 8, w: 6, h: 14 }]; hitWithShots()',
  );
  assert.equal(run('lives'), 2);
  pass(30);
  assert.equal(run('passers.length'), 0);
  assert.equal(run('lives'), 2);
});

test('the horde shelters the heart fairy', () => {
  const { run } = wave({ lives: 1 });
  run(`passers = [{ kind: 'heart', x: foes[0].x, y: foes[0].y, w: 22, h: 22, dir: 1, t: 0, hurt: 0 }];
    shots = [{ x: foes[0].x + 8, y: foes[0].y + 6, w: 6, h: 14 }]; hitWithShots()`);
  assert.equal(run('lives'), 1);
  assert.equal(run('foes.length'), 31); // one of the 32 of wave 4
});

test('the beetle goes from right to left below the horde and gives 100 points per arrow times the combo', () => {
  const { run, pass } = wave({ gold: 0 });
  pass(0.1);
  assert.equal(run('passers[0].kind'), 'gold');
  assert.ok(run('passers[0].x') > 300);
  run('score = 0; combo = 9');
  for (let i = 0; i < 2; i++)
    run('shots = [{ x: passers[0].x + 8, y: passers[0].y + 4, w: 6, h: 14 }]; hitWithShots()');
  assert.equal(run('score'), 600, 'two hits at ×3');
  let before = 400;
  for (let i = 0; i < 70; i++) {
    pass(0.1);
    const [x, y, top] = run('[passers[0].x, passers[0].y, goldTop()]');
    assert.ok(x < before && y >= top && y <= 268, `${x}, ${y}`);
    before = x;
  }
  pass(1);
  assert.equal(run('passers.length'), 0);
  pass(20);
  assert.equal(run('passers.length'), 0, 'one per wave');
});

test('the beetle does not come if the horde is too low', () => {
  const { run, pass } = wave({ gold: 0 });
  run('for (const f of foes) f.y += 60');
  pass(1);
  assert.equal(run('passers.length'), 0);
});

test('the wave does not end while someone is passing by, then it does', () => {
  const { run, pass } = wave({ gold: 0 });
  pass(0.1);
  run('foes = []');
  pass(1);
  assert.equal(run('state'), 'play');
  pass(7);
  assert.equal(run('state'), 'clear');
});

test('with the bosses only the fairy passes, once the duel has begun, and the finale sends it away', () => {
  for (let n = 3; n <= 24; n += 3) {
    const { run, goto } = loadGame();
    goto(n);
    const enters = run('entering()'); // the placeholder dragon is on the field at once
    run(
      "state = 'play'; lives = 1; heartLuck = 0; goldWait = 0; for (let i = 0; i < 300; i++) movePassers(1 / 60)",
    );
    if (enters) assert.equal(run('passers.length'), 0, `wave ${n}: entrance`);
    run(
      'while (entering()) { hurtTimer = 9; update(1 / 60); } for (let i = 0; i < 300; i++) movePassers(1 / 60)',
    );
    assert.equal(run('passers.map((o) => o.kind).join()'), 'heart', `wave ${n}`);
    run('hasFinale() ? startFinale() : killBoss()');
    assert.equal(run('passers.length'), 0, `wave ${n}: finale`);
  }
});

test("the fairy's corridor is free: neither monsters nor bosses sit inside it", () => {
  const { run } = wave();
  assert.ok(run('foes.every((f) => f.y - 3 >= HEART_Y + 1.5 + 22)'));
  assert.ok(run('BOSSES.every((b) => b.y >= HEART_Y + 22)'));
});

test('the explosive frees the heart', () => {
  const { run } = wave({ lives: 2 });
  run(
    "passers = [{ kind: 'heart', x: 150, y: 48, w: 22, h: 22, dir: 1, t: 0, hurt: 0 }]; bomb = { x: 150, y: 60, w: 16, h: 16 }; explode()",
  );
  assert.equal(run('lives'), 3);
});
