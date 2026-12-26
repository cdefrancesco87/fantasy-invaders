const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

/** The queue of drawings to prepare, with a hand-driven clock: tick() lets an idle moment pass */
function loadWarm() {
  const pending = [];
  const ctx = vm.createContext({ window: {}, setTimeout: (fn) => pending.push(fn) });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/core/warm.js'), 'utf8'), ctx);
  const tick = () => pending.shift()?.();
  return { ctx, tick, pending, run: (code) => vm.runInContext(code, ctx) };
}

test('a job that returns false is called again until it has finished, then the next one goes', () => {
  const { run, tick, pending } = loadWarm();
  run("var log = []; var left = 3; warm([() => (log.push('a'), --left === 0), () => log.push('b')])");
  while (pending.length) tick();
  assert.equal(run('log.join("")'), 'aaab');
  run("warm([() => log.push('c')])"); // the queue starts again
  tick();
  assert.equal(run('log.join("")'), 'aaabc');
});

test('a job removed from the queue does not start, and the empty queue does not jam', () => {
  const { run, tick } = loadWarm();
  run("var log = []; var job = () => log.push('a'); warm([job]); cool(job)");
  tick();
  assert.equal(run('log.join("")'), '');
  run("warm([() => log.push('b')])");
  tick();
  assert.equal(run('log.join("")'), 'b');
});
