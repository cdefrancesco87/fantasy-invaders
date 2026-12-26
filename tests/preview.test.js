// The preview that appears when the site's link is pasted (WhatsApp, Telegram, social networks)
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const SITE = 'https://cdefrancesco87.github.io/fantasy-invaders/';
const meta = (attr, name) => page.match(new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`))?.[1];

/** Width and height of a PNG, from its header */
function pngSize(file) {
  const bytes = fs.readFileSync(file);
  assert.strictEqual(bytes.toString('ascii', 1, 4), 'PNG', file);
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

test('the page has title, description and image for the link preview', () => {
  assert.strictEqual(meta('property', 'og:url'), SITE);
  assert.ok(meta('property', 'og:title'));
  assert.ok(meta('property', 'og:description'));
  assert.ok(meta('property', 'og:image:alt'));
  assert.strictEqual(meta('name', 'twitter:card'), 'summary_large_image');
  assert.match(page, new RegExp(`<link rel="canonical" href="${SITE}" />`));
});

test('the preview image exists and is 1200×630, as declared', () => {
  const image = meta('property', 'og:image');
  assert.ok(image?.startsWith(SITE), 'absolute address, on the site');
  const [w, h] = pngSize(path.join(root, image.slice(SITE.length)));
  assert.deepStrictEqual([w, h], [1200, 630]);
  assert.strictEqual(meta('property', 'og:image:width'), String(w));
  assert.strictEqual(meta('property', 'og:image:height'), String(h));
});

test('the README images exist and have an alternative text', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(readme, /!\[[^\]]+\]\(images\/title-screen\.png\)/);
  const pictures = [...readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)|<img src="([^"]+)"/g)].map(
    (m) => m[1] || m[2],
  );
  for (const file of pictures) assert.ok(fs.existsSync(path.join(root, file)), file);
  for (const tag of readme.match(/<img [^>]*>/g) ?? []) assert.match(tag, /alt="[^"]+"/, tag);
  for (const boss of ['grizzak', 'vessara', 'kaelen', 'dravok', 'morvane', 'gorm', 'mimeth', 'nyxaroth']) {
    assert.ok(pictures.includes(`images/bosses/${boss}.gif`), boss);
  }
});
