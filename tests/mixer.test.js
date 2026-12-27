// The sound of the console port: the piece of Web Audio computed in handheld/app/mixer.js
const test = require('node:test');
const assert = require('node:assert');
const { Mixer, BLOCK } = require('../handheld/app/mixer.js');

const RATE = 32000;

/** Runs the messages and returns that many seconds of sound */
function play(messages, seconds, mixer = new Mixer(RATE)) {
  for (const message of messages) mixer.apply(message);
  const blocks = Math.ceil((seconds * RATE) / BLOCK);
  const out = new Float32Array(blocks * BLOCK);
  for (let b = 0; b < blocks; b++) {
    const block = mixer.render();
    if (block) out.set(block, b * BLOCK);
  }
  return out;
}

const loudest = (samples, from, to) =>
  samples.slice(from * RATE, to * RATE).reduce((top, v) => Math.max(top, Math.abs(v)), 0);

const note = (id, t, d, volume) => [
  ['new', id, 'Oscillator'],
  ['new', id + 1, 'Gain'],
  ['type', id, 'square'],
  ['curve', id + 1, 'gain', 'set', volume, t],
  ['curve', id + 1, 'gain', 'exponential', 0.001, t + d],
  ['connect', id, id + 1],
  ['connect', id + 1, 0],
  ['start', id, t],
  ['stop', id, t + d],
];

test('a note is silent before, loud at once and fades out', () => {
  const out = play(note(1, 0.1003, 0.5, 0.05), 1);
  assert.strictEqual(loudest(out, 0, 0.1), 0);
  assert.ok(loudest(out, 0.1, 0.12) > 0.04);
  assert.ok(loudest(out, 0.55, 0.6) < 0.003);
  assert.strictEqual(loudest(out, 0.61, 1), 0);
});

test('the attack makes no click: the gain never passes through its value at rest', () => {
  for (const t of [0.1, 0.1001, 0.1007, 0.1013]) {
    assert.ok(loudest(play(note(1, t, 0.3, 0.02), 0.5), 0, 0.5) < 0.025, `at ${t}`);
  }
});

test('the pitch is the right one', () => {
  const out = play(
    [
      ['new', 1, 'Oscillator'],
      ['value', 1, 'frequency', 440],
      ['connect', 1, 0],
      ['start', 1, 0],
    ],
    1,
  );
  let rises = 0;
  for (let i = 1; i < out.length; i++) if (out[i - 1] < 0 && out[i] >= 0) rises++;
  assert.ok(Math.abs(rises - 440) <= 1, `${rises}`);
});

test('finished notes leave nothing behind, filters included', () => {
  const mixer = new Mixer(RATE);
  const messages = [['buffer', 9000, new Float32Array(500).fill(0.5), RATE]];
  for (let i = 0; i < 50; i++) {
    const id = 1 + i * 10;
    messages.push(
      ...note(id, i * 0.01, 0.05, 0.05),
      ['new', id + 2, 'BufferSource'],
      ['new', id + 3, 'Biquad'],
      ['new', id + 4, 'Gain'],
      ['data', id + 2, 9000],
      ['connect', id + 2, id + 3],
      ['connect', id + 3, id + 4],
      ['connect', id + 4, 0],
      ['start', id + 2, i * 0.01],
    );
  }
  play(messages, 1, mixer);
  assert.strictEqual(mixer.destination.inputs.length, 0);
  assert.strictEqual(mixer.ended.length, 100);
});

test('a desk left without notes plays again when a new one arrives', () => {
  const mixer = new Mixer(RATE);
  const desk = [
    ['new', 100, 'Gain'],
    ['connect', 100, 0],
  ];
  const through = (id, t) =>
    note(id, t, 0.1, 0.05).map((m) => (m[1] === id + 1 && m[2] === 0 ? ['connect', id + 1, 100] : m));
  play([...desk, ...through(1, 0)], 0.5, mixer);
  assert.ok(loudest(play(through(3, 0.6), 0.5, mixer), 0, 0.5) > 0.04);
});

test('an echo that feeds itself comes back weaker and weaker', () => {
  const out = play(
    [
      ['new', 1, 'Delay'],
      ['new', 2, 'Gain'],
      ['value', 1, 'delayTime', 0.2],
      ['value', 2, 'gain', 0.5],
      ['connect', 1, 2],
      ['connect', 2, 1],
      ['connect', 2, 0],
      ['buffer', 3, new Float32Array(320).fill(1), RATE],
      ['new', 4, 'BufferSource'],
      ['data', 4, 3],
      ['connect', 4, 1],
      ['start', 4, 0],
    ],
    1,
  );
  assert.strictEqual(loudest(out, 0, 0.19), 0);
  assert.ok(Math.abs(loudest(out, 0.2, 0.22) - 0.5) < 0.01);
  assert.ok(Math.abs(loudest(out, 0.4, 0.42) - 0.25) < 0.01);
});
