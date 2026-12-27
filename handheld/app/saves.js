// localStorage in a file
const fs = require('node:fs');

/** What the file holds. A file that cannot be read is set aside as .bad: the next save must not wipe it */
function load(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    throw new Error('not a list of saves');
  } catch (e) {
    if (e.code === 'ENOENT') return {};
    console.error(`saves not read, kept as ${file}.bad: ${e.message}`);
  }
  try {
    fs.renameSync(file, `${file}.bad`);
  } catch (e) {
    console.error(`saves not set aside: ${e.message}`);
  }
  return {};
}

/** It is written whole and then renamed: switching off halfway cannot spoil it */
function diskStorage(file) {
  const data = load(file);
  const write = () => {
    const draft = fs.openSync(`${file}.new`, 'w');
    fs.writeSync(draft, JSON.stringify(data));
    fs.fsyncSync(draft);
    fs.closeSync(draft);
    fs.renameSync(`${file}.new`, file);
  };
  return {
    getItem: (k) => (Object.hasOwn(data, k) ? data[k] : null),
    setItem(k, v) {
      data[k] = String(v);
      write();
    },
    removeItem(k) {
      if (!Object.hasOwn(data, k)) return;
      delete data[k];
      write();
    },
  };
}

module.exports = { diskStorage };
