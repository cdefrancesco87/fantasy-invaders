const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

test("Vessara's roar: a second and a half, always the same, fading out", () => {
  const { run } = loadGame();
  run(
    'a = lastStep(chipSteps(8000, ROAR_FRAMES, roarScore())); b = lastStep(chipSteps(8000, ROAR_FRAMES, roarScore()))',
  );
  assert.equal(run('a.length'), Math.floor((8000 * 88) / 60));
  assert.equal(run('a.every((v, i) => v === b[i])'), true);
  const power = (from, to) =>
    run(`a.slice(${from}, ${to}).reduce((s, v) => s + v * v, 0) / (${to} - ${from})`);
  assert.ok(power(2000, 4000) > 0.05);
  assert.ok(power(11000, 11700) < power(2000, 4000) / 2);
});

test('the roar ends before Vessara shows herself', () => {
  const { run } = loadGame();
  assert.ok(run('ROAR_AT + ROAR_FRAMES / CHIP_FPS <= EYES_TIME'));
});

test("Grizzak's laugh: six separate beats, from clean to raspy, over before the cloak opens", () => {
  const { run } = loadGame();
  assert.ok(run('LAUGH_FRAMES / CHIP_FPS < LAUGH_TIME'), 'it lasts longer than the pose');
  const frames = run('Array.from({ length: LAUGH_FRAMES }, (_, i) => laughScore(i))');
  // each beat starts with a puff of noise, then the voice comes in
  const hits = frames.flatMap(({ squares }, i) => (squares && !frames[i - 1].squares ? [i] : []));
  assert.equal(hits.length, 6);
  for (const i of hits) assert.ok(frames[i - 1].noise[1] > 0);
  const dirt = hits.map((i) => frames[i].noise[1]);
  assert.equal(dirt[0], 0);
  dirt.slice(1).forEach((d, i) => assert.ok(d >= dirt[i], 'it gets dirtier at every beat'));
  assert.ok(dirt[5] > 8);
});

test("the bosses' voices are prepared in short steps, and are identical to those computed on the spot", () => {
  const game = loadGame();
  const { run } = game;
  const played = [];
  const node = () => ({ gain: {}, connect: (next) => next, start() {} });
  const context = {
    sampleRate: 8000,
    createBuffer: () => ({
      copyToChannel(samples) {
        this.samples = [...samples].join();
      },
    }),
    createBufferSource: () => ({
      ...node(),
      start() {
        played.push(this.buffer.samples);
      },
    }),
    createGain: node,
  };
  const file = require('node:path').join(__dirname, '..', 'js/core/audio.js');
  // playSound and the test's fake voices give way to the real ones
  game.ctx.speaker = context;
  run(`{${require('node:fs').readFileSync(file, 'utf8')}
    audioCtx = speaker;
    globalThis.sounds = { chipJob, playChip, chipSounds, CHIP_SOUNDS };
  }`);
  for (const name of run('Object.keys(sounds.CHIP_SOUNDS)')) {
    run(
      `sounds.playChip('${name}'); delete sounds.chipSounds.${name}; job = sounds.chipJob('${name}'); steps = 1; while (job() === false) steps++`,
    );
    assert.ok(run('steps') > 20, `${name}: ${run('steps')} steps`);
    assert.ok(run(`Boolean(sounds.chipSounds.${name})`));
    run(`sounds.playChip('${name}')`);
    const [direct, prepared] = played.splice(0);
    assert.ok(direct.length > 1000);
    assert.equal(prepared === direct, true, name);
  }
});
