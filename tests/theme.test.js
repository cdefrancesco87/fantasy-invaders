const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { loadGame } = require('./harness');

/** The title screen with a fake clock: played collects [bar, start] */
function title(audioState = 'running') {
  const game = loadGame();
  const gain = () => ({ gain: { setTargetAtTime() {} }, connect: (next) => next, disconnect() {} });
  Object.assign(game.ctx, {
    setInterval() {},
    setTimeout() {},
    muted: false,
    audioCtx: { state: audioState, currentTime: 10, destination: {}, createGain: gain },
    played: [],
  });
  game.run(fs.readFileSync(path.join(__dirname, '..', 'js', 'music', 'theme.js'), 'utf8'));
  game.run('themeDesk = () => ({}); playThemeBar = (desk, theme, index, t) => played.push([index, t])');
  return game;
}

test('every bar of the theme is full and has its drums', () => {
  const { run } = title();
  assert.equal(
    run(
      'TITLE_THEME.bars.every((b) => b.len === TITLE_THEME.bar && (!b.drums || b.drums.length === TITLE_THEME.bar * 2))',
    ),
    true,
  );
});

test('the theme plays on the title screen, without holes, and at the end it starts again after the introduction', () => {
  const { run } = title();
  run('for (let i = 0; i < 400; i++) { scheduleTitle(); audioCtx.currentTime += 0.5; }');
  const played = run('played.map((p) => [...p])');
  const seconds = run('TITLE_THEME.bar * TITLE_THEME.e');
  for (let i = 1; i < played.length; i++)
    assert.ok(Math.abs(played[i][1] - played[i - 1][1] - seconds) < 1e-6, `hole at bar ${i}`);
  const total = run('TITLE_THEME.bars.length');
  assert.equal(played[total - 1][0], total - 1);
  assert.equal(played[total][0], run('TITLE_THEME.loopBar'));
});

test('once the game has started the theme goes silent, and going back to the menu it starts from scratch', () => {
  const { run } = title();
  run('scheduleTitle(); audioCtx.currentTime += 9; scheduleTitle(); newGame(); played = []; scheduleTitle()');
  assert.equal(run('played.length'), 0);
  assert.equal(run('titleOut'), null);
  run("state = 'title'; scheduleTitle()");
  assert.equal(run('played[0][0]'), 0);
});

test('with the music off or the audio blocked nothing is prepared', () => {
  const off = title();
  off.run('muted = true; scheduleTitle()');
  assert.equal(off.run('played.length'), 0);
  const blocked = title('suspended');
  blocked.run('scheduleTitle()');
  assert.equal(blocked.run('played.length'), 0);
});

test('if the browser blocks the audio the first touch turns the theme on, the second starts the game', () => {
  const { run } = title('suspended');
  assert.equal(run('titleAsleep()'), true);
  assert.equal(run('wakeTitle()'), true);
  assert.equal(run('wakeTitle()'), false); // even if the audio never starts
  assert.equal(run('titleAsleep()'), false);
});

test('if the audio is already active or the music is off a single touch is enough', () => {
  assert.equal(title().run('wakeTitle()'), false);
  assert.equal(title('suspended').run('muted = true; wakeTitle()'), false);
});
