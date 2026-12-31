const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { loadGame } = require('./harness');

/** The game plus the pieces and the drawing sheets; inside the sheets the drawings are touched only when needed */
function loadCards() {
  const game = loadGame();
  const root = path.join(__dirname, '..');
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = [...page.matchAll(/src="(js\/[^"]+)"/g)].map((m) => m[1]);
  for (const file of files.filter((name) => /music\/songs|game\/render\//.test(name)))
    game.run(fs.readFileSync(path.join(root, file), 'utf8'));
  return game;
}

test('every boss has its complete sheet', () => {
  const { run } = loadCards();
  for (let tier = 0; tier < run('BOSSES.length'); tier++) {
    const missing = run(`(({ w, hp, y, song, enter, move, entrance, arrowStops, bombStops }) =>
      Object.entries({ w: w > 0, hp: hp > 0, y: y > 0, song: song in SONGS, enter, move, entrance, arrowStops, bombStops }).filter(([, ok]) => !ok).map(([name]) => name).join())(BOSSES[${tier}])`);
    assert.equal(missing, '', `boss ${tier + 1}`);
    assert.equal(
      run(`BOSSES[${tier}].defeat || BOSSES[${tier}].finale ? 1 : 0`),
      1,
      `boss ${tier + 1}: the ending is missing`,
    );
  }
});

test('every boss has its drawing sheet, in the same order', () => {
  const { run } = loadCards();
  assert.equal(run('BOSS_VIEWS.length'), run('BOSSES.length'));
  assert.equal(run('BOSS_VIEWS.every(({ glow, jobs, fight }) => glow && jobs && fight)'), true);
  for (const name of ['grizzak', 'vessara', 'kaelen', 'dravok', 'morvane', 'gorm', 'mimeth', 'nyxaroth']) {
    assert.equal(run(`BOSSES.indexOf(${name}Boss)`), run(`BOSS_VIEWS.indexOf(${name}View)`), name);
  }
});

test('the places used by name match the line', () => {
  const { run } = loadCards();
  for (const [place, card] of Object.entries({
    MORVANE: 'morvane',
    GORM: 'gorm',
    MIMETH: 'mimeth',
    NYXAROTH: 'nyxaroth',
  })) {
    assert.equal(run(`BOSSES[${place}] === ${card}Boss`), true, place);
  }
});

test('every finale has its times, its sounds and its drawing', () => {
  const { run } = loadCards();
  for (let tier = 0; tier < run('BOSSES.length'); tier++) {
    if (!run(`Boolean(BOSSES[${tier}].finale)`)) continue;
    assert.equal(
      run(`(({ times, cues, clear }) => times.end > 0 && clear() !== clear() &&
        cues.every(([at, play]) => at < times.end && typeof play === 'function') &&
        typeof BOSS_VIEWS[${tier}].finale === 'function')(BOSSES[${tier}].finale)`),
      true,
      `boss ${tier + 1}`,
    );
  }
});

test('every zone has its horde and its drawings, in the order of the bosses', () => {
  const { run } = loadCards();
  assert.equal(run('HORDES.length'), run('BOSSES.length'));
  assert.equal(run('HORDE_VIEWS.length'), run('HORDES.length'));
  const known =
    'rows opening moves moveStrays busy reset drop warnings shielded shakes onFall hitStray'.split(' ');
  for (const [i, name] of 'grizzak vessara kaelen dravok morvane gorm mimeth nyxaroth'.split(' ').entries()) {
    assert.equal(run(`HORDES[${i}] === ${name}Horde`), true, name);
    assert.equal(
      run(`(({ rows, moves, moveStrays, reset }) => rows.length >= 4 && typeof reset === 'function' &&
        (moves.length > 0 || Boolean(moveStrays)) && moves.every((move) => typeof move === 'function'))(${name}Horde)`),
      true,
      `${name}: something is missing`,
    );
    const odd = run(`Object.keys(${name}Horde).join(' ')`)
      .split(' ')
      .filter((key) => !known.includes(key));
    assert.deepEqual(odd, [], `${name}: entries nobody reads`);
  }
});
