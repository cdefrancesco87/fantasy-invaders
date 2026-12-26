const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

const KEY = 'fantasySave';
const FULL = { wave: 14, score: 8250, lives: 2, combo: 12, charge: 18, bossScore: 6000 };

/** Game with a save already written, maybe touched up */
function saved(change = {}) {
  const game = loadGame();
  const { wave, ...player } = FULL;
  const data = {
    schemaVersion: 2,
    gameVersion: 'x',
    savedAt: '2026-12-26T10:15:00.000Z',
    wave,
    player,
    ...change,
  };
  game.disk.data.set(KEY, JSON.stringify(data));
  return game;
}

const status = ({ run }) => run('saveGame.load().status');
const loaded = ({ run }) => JSON.parse(run('JSON.stringify(saveGame.load().data)'));

// ----- The module -----

test('save: what was written is read back', () => {
  const game = loadGame();
  assert.equal(status(game), 'empty');
  assert.equal(game.run('saveGame.hasSave()'), false);
  assert.equal(game.run(`saveGame.save(${JSON.stringify(FULL)})`), 'ok');
  assert.deepEqual(loaded(game), FULL);
  assert.equal(game.run('saveGame.hasSave()'), true);
  const raw = JSON.parse(game.disk.data.get(KEY));
  assert.equal(raw.schemaVersion, 2);
  assert.ok(raw.gameVersion && Date.parse(raw.savedAt));
  game.run('saveGame.clear()');
  assert.equal(status(game), 'empty');
});

test('save: every field has its limits', () => {
  const limits = {
    wave: [2, 24],
    score: [0, Number.MAX_SAFE_INTEGER],
    lives: [1, 5],
    combo: [0, Number.MAX_SAFE_INTEGER],
    charge: [0, 30],
    bossScore: [0, FULL.score],
  };
  for (const [field, [min, max]] of Object.entries(limits)) {
    const check = (value) => {
      const { wave, ...player } = { ...FULL, bossScore: 0, [field]: value };
      return status(saved({ wave, player }));
    };
    for (const good of [min, max]) assert.equal(check(good), 'ok', `${field} ${good}`);
    for (const bad of [min - 1, max + 1, min + 0.5, String(min), null, undefined])
      assert.equal(check(bad), 'corrupt', `${field} ${bad}`);
  }
});

test('save: broken texts and strange versions are discarded without erasing them', () => {
  for (const raw of [
    '',
    '{',
    'null',
    '[]',
    '3',
    '{}',
    '{"schemaVersion":1,"wave":3}',
    '{"schemaVersion":"1"}',
  ]) {
    const game = loadGame();
    game.disk.data.set(KEY, raw);
    assert.equal(status(game), 'corrupt', raw);
    assert.equal(game.disk.data.get(KEY), raw);
  }
  assert.equal(status(saved({ schemaVersion: 3 })), 'newer');
});

test('save: unknown fields do not get through', () => {
  assert.deepEqual(loaded(saved({ firstWave: 9 })), FULL);
});

test('save: old versions are migrated, if it is known how', () => {
  const game = saved({ schemaVersion: 0, wave: undefined, stage: 14 });
  assert.equal(status(game), 'corrupt');
  game.run(
    'MIGRATIONS[0] = ({ stage, ...rest }) => ({ ...rest, wave: stage }); MIGRATIONS[1] = (raw) => raw',
  );
  assert.deepEqual(loaded(game), FULL);
  game.run('MIGRATIONS[0] = () => { throw new Error() }');
  assert.equal(status(game), 'corrupt');
});

test('save: full or forbidden storage does not stop the game', () => {
  const full = saved();
  full.disk.fail = 'QuotaExceededError';
  assert.equal(
    full.run('saveGame.save({ wave: 15, score: 1, lives: 1, combo: 0, charge: 0, bossScore: 0 })'),
    'full',
  );
  assert.deepEqual(loaded(full), FULL);

  const shut = saved();
  shut.disk.blocked = true;
  assert.equal(status(shut), 'empty');
  assert.equal(shut.run(`saveGame.save(${JSON.stringify(FULL)})`), 'blocked');
  shut.run('saveGame.clear()');
  assert.equal(shut.run('saveGame.exportJson()'), null);
});

test('save: export and import', () => {
  const text = saved().run('saveGame.exportJson()');
  const other = loadGame();
  assert.equal(other.run(`saveGame.importJson(${JSON.stringify(text)})`), 'ok');
  assert.deepEqual(loaded(other), FULL);
  for (const [bad, result] of [
    ['{', 'corrupt'],
    [text + ' '.repeat(5000), 'corrupt'],
    [text.replace('"schemaVersion":2', '"schemaVersion":9'), 'newer'],
  ]) {
    assert.equal(other.run(`saveGame.importJson(${JSON.stringify(bad)})`), result);
    assert.deepEqual(loaded(other), FULL);
  }
  other.disk.fail = 'QuotaExceededError';
  assert.equal(other.run(`saveGame.importJson(${JSON.stringify(text)})`), 'full');
});

// ----- Restarting -----

test('you restart from the start of the saved wave', () => {
  const { run } = saved();
  run('newGame(); power = 5; shield = 5; newGame(saveGame.load().data)');
  assert.equal(
    run('[state, wave, score, lives, combo, charge, power, shield].join()'),
    'play,14,8250,2,12,18,0,0',
  );
  assert.equal(run('walls.length === 2 && walls.every((k) => k.hp === WALL_HP)'), true);
  assert.equal(run('foes.length > 0 && !boss'), true);
});

test('a boss wave restarts from its entrance, with full health', () => {
  const { run } = saved({ wave: 15 });
  run('newGame(saveGame.load().data)');
  assert.equal(run('boss.tier === 4 && boss.hp === boss.max && entering()'), true);
});

test('without a checkpoint the game starts as always', () => {
  const { run } = saved();
  assert.equal(run('newGame(); [wave, score, lives, combo, charge].join()'), '1,0,3,0,0');
  assert.equal(run('firstWave = 6; newGame(); wave'), 6);
});

// ----- Automatic saving -----

test('at the end of a wave the next one is saved, points included', () => {
  const game = loadGame();
  game.run('newGame(); score = 300; combo = 7; charge = 9; foes = []; update(0.016)');
  assert.equal(game.run('state'), 'clear');
  assert.deepEqual(loaded(game), { wave: 2, score: 350, lives: 3, combo: 7, charge: 9, bossScore: 0 });
});

test('a boss beaten, the gift heart is already saved', () => {
  const game = loadGame();
  game.goto(3);
  game.run('killBoss(); update(0.016)');
  assert.equal(game.run('state'), 'clear');
  assert.equal(loaded(game).wave, 4);
  assert.equal(loaded(game).lives, 4);
});

test('during the wave nothing is ever written', () => {
  const { run, disk } = loadGame();
  run('newGame(); hurtTimer = 99; for (let i = 0; i < 600; i++) { hurtTimer = 99; update(1 / 60); }');
  assert.equal(run('state'), 'play');
  assert.equal(disk.writes, 0);
});

test('the saves of the first version can still be read', () => {
  const { wave, bossScore, ...player } = FULL;
  assert.deepEqual(loaded(saved({ schemaVersion: 1, player })), { ...FULL, bossScore: FULL.score });
  assert.equal(loaded(saved({ schemaVersion: 1, wave: 3, player })).bossScore, 0);
});

test('whoever loses restarts after the last boss defeated, with 3 hearts and the points of then', () => {
  for (const [lost, back] of [
    [4, 4],
    [5, 4],
    [6, 4],
    [7, 7],
    [14, 13],
    [24, 22],
  ]) {
    const game = saved({ wave: lost });
    game.run('newGame(saveGame.load().data); score += 900; lives = 1; hurt()');
    assert.equal(game.run('state'), 'over');
    const again = { wave: back, score: 6000, lives: 3, combo: 0, charge: 0, bossScore: 6000 };
    assert.deepEqual(loaded(game), again, `wave ${lost}`);
    game.run("wait = 0; start('f')");
    assert.equal(game.run('[state, wave, score, lives].join()'), `play,${back},6000,3`);
  }
});

test('the points to restart with are those taken with the boss just beaten', () => {
  const game = loadGame();
  game.goto(3);
  game.run(
    'killBoss(); update(0.016); after = score; confirmNextWave(); for (let i = 0; i < 60; i++) update(1 / 60)',
  );
  assert.equal(game.run('wave'), 4);
  game.run('score += 700; over()');
  assert.equal(loaded(game).score, game.run('after'));
});

test('you restart after the boss even if the browser does not allow saving', () => {
  const { run, goto, disk } = loadGame();
  disk.blocked = true;
  goto(6);
  run("bossScore = 2000; over(); wait = 0; start('f')");
  assert.equal(run('[state, wave, score].join()'), 'play,4,2000');
});

test('with no bosses defeated whoever loses starts over from scratch', () => {
  for (const wave of [2, 3]) {
    const game = saved({ wave });
    game.run("newGame(saveGame.load().data); over(); wait = 0; start('f')");
    assert.equal(game.run('[wave, score, lives].join()'), '1,0,3');
    assert.equal(status(game), 'empty');
  }
});

test('the victory erases the save', () => {
  const won = saved({ wave: 24 });
  won.run('newGame(saveGame.load().data); killBoss(); update(0.016)');
  assert.equal(won.run('state'), 'clear');
  assert.equal(status(won), 'empty');
});

test('test runs from an advanced wave do not touch the save', () => {
  const game = saved();
  const before = game.disk.data.get(KEY);
  game.run('firstWave = 6; newGame(); killBoss(); update(0.016)');
  assert.equal(game.disk.data.get(KEY), before);
  game.run("newGame(); over(); wait = 0; start('f')");
  assert.equal(game.disk.data.get(KEY), before);
  assert.equal(game.run('wave'), 6);
});

test('if saving fails it says so, and the game goes on', () => {
  const { run, disk } = loadGame();
  disk.fail = 'QuotaExceededError';
  run('newGame(); foes = []; update(0.016)');
  assert.equal(run('unsaved'), true);
  run('confirmNextWave(); for (let i = 0; i < 60; i++) update(1 / 60)');
  assert.equal(run('state + wave'), 'play2');
  disk.fail = null;
  run('foes = []; update(0.016)');
  assert.equal(run('unsaved'), false);
});
