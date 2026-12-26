const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

// The scripts share the same namespace: a duplicate blocks the whole file, and only in the browser
test('no global name is declared in two scripts', () => {
  const root = path.join(__dirname, '..');
  const seen = new Map();
  for (const [, file] of fs
    .readFileSync(path.join(root, 'index.html'), 'utf8')
    .matchAll(/<script src="(js\/[^"]+)"/g)) {
    for (const [, name] of fs
      .readFileSync(path.join(root, file), 'utf8')
      .matchAll(/^(?:const|let|function) (\w+)/gm)) {
      assert.ok(!seen.has(name), `${name}: ${seen.get(name)} and ${file}`);
      seen.set(name, file);
    }
  }
  assert.ok(seen.size > 100);
});
