const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { loadGame } = require('./harness');

/** The music player with a fake clock: notes collects [piece, note, start] */
function player(disk) {
  const game = loadGame(disk);
  const node = () => ({
    gain: {},
    connect: (next) => next,
    disconnect() {
      this.cut = true;
    },
  });
  Object.assign(game.ctx, {
    setInterval() {},
    audioCtx: { currentTime: 10, destination: {}, createGain: node },
    notes: [],
  });
  for (const file of ['songs', 'circus', 'player'])
    game.run(fs.readFileSync(path.join(__dirname, '..', 'js', 'music', `${file}.js`), 'utf8'));
  game.run(
    'newGame(); playNote = (song, i, at, beat) => notes.push([song, i, at, at + song.notes[i].len * beat])',
  );
  /** Time passes without the game being able to answer, then it resumes */
  const after = (seconds) => game.run(`audioCtx.currentTime += ${seconds}; scheduleMusic()`);
  return { ...game, after };
}

test('a half-second freeze leaves no holes in the music', () => {
  const { run, after } = player();
  run('scheduleMusic()');
  for (const pause of [0.05, 0.5, 0.05, 0.6, 0.4]) after(pause);
  const notes = run('notes.map((n) => [n[2], n[3]])');
  for (let i = 1; i < notes.length; i++)
    assert.ok(Math.abs(notes[i][0] - notes[i - 1][1]) < 1e-9, `hole before note ${i}`);
});

test('while paused the music goes silent at once and then resumes from the interrupted note', () => {
  const { run, after } = player();
  run('scheduleMusic()');
  after(0.3);
  const next = run('notes.find((n) => n[2] >= audioCtx.currentTime)[1]');
  run('out = musicOut; pauseGame(); scheduleMusic()');
  assert.equal(run('out.cut'), true);
  run('notes = []; pauseGame()');
  after(5);
  assert.equal(run('notes[0][1]'), next);
});

test("changing piece, the old one's already prepared notes are not heard", () => {
  const { run } = player();
  run('scheduleMusic(); out = musicOut; notes = []; wave = 2; scheduleMusic()');
  assert.equal(run('out.cut'), true);
  assert.equal(run('notes[0][1]'), 0);
  assert.equal(run('notes[0][0] === SONGS[playlist[0]]'), true);
});

test('every note of every piece has its chord', () => {
  const { run } = player();
  assert.equal(
    run(
      'Object.values(SONGS).every((s) => s.len <= s.ch.length * s.bar && s.ch.flat().every((c) => Number.isFinite(c.r)))',
    ),
    true,
  );
});

test("Mimeth's band has a piece of its own: full bars and one chord per bar", () => {
  const { run } = player();
  assert.equal(run('BOSSES[6].song'), 'clown');
  assert.equal(run('SONGS.clown.circus'), true);
  assert.equal(run('SONGS.clown.len'), run('SONGS.clown.ch.length * SONGS.clown.bar'));
  assert.equal(run('SONGS.clown.notes.every((n) => Number.isInteger(n.len))'), true);
});

test('music turned off stays off when the game is reopened', () => {
  const { run, disk } = player();
  assert.equal(run('muted'), false);
  run('toggleMusic()');
  const again = player(disk);
  assert.equal(again.run('muted'), true);
  again.run('toggleMusic()');
  assert.equal(player(disk).run('muted'), false);
});
