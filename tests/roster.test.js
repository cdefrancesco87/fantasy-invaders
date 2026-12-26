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
      run(`BOSSES[${tier}].defeat || FINALES[${tier}] ? 1 : 0`),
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
    VESSARA: 'vessara',
    KAELEN: 'kaelen',
    DRAVOK: 'dravok',
    MORVANE: 'morvane',
    GORM: 'gorm',
    MIMETH: 'mimeth',
    NYXAROTH: 'nyxaroth',
  })) {
    assert.equal(run(`BOSSES[${place}] === ${card}Boss`), true, place);
  }
});
