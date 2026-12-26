// Stamps index.html with the published version: node tools/stamp.js <version>
// Without a version it removes the stamp: the page goes back to how it is on main
// The open page compares it with the one on the site (js/ui/refresh.js); ?v= keeps the browser from using old cached files
const fs = require('node:fs');
const path = require('node:path');

const stamp = (html, version) =>
  html
    .replace(/(<meta name="version" content=")[^"]*"/, `$1${version}"`)
    .replace(/((?:src|href)="(?:js|css)\/[^"?]+)(\?v=[^"]*)?"/g, `$1?v=${version}"`);

const unstamp = (html) =>
  html
    .replace(/(<meta name="version" content=")[^"]*"/, '$1"')
    .replace(/((?:src|href)="(?:js|css)\/[^"?]+)\?v=[^"]*"/g, '$1"');

module.exports = { stamp, unstamp };

if (require.main === module) {
  const file = path.join(__dirname, '..', 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const version = process.argv[2];
  fs.writeFileSync(file, version ? stamp(html, version) : unstamp(html));
}
