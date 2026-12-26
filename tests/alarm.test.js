const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

test('the alarm starts yellow, changes faster and faster and strikes on red', () => {
  const { run } = loadGame();
  for (const total of [0.7, 1, 2]) {
    assert.equal(run(`alarmRed(0, ${total})`), false);
    assert.equal(run(`alarmRed(${total}, ${total})`), true);
    const changes = [];
    let last = false;
    for (let t = 0; t < total; t += 0.001) {
      const red = run(`alarmRed(${t}, ${total})`);
      if (red !== last) changes.push(t);
      last = red;
    }
    assert.ok(changes.length >= 4, `${changes.length} changes in ${total} s`);
    const gaps = changes.slice(1).map((t, i) => t - changes[i]);
    for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] <= gaps[i - 1] + 0.002, 'never slower');
  }
});
