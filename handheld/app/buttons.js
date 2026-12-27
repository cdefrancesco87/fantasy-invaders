// The console's buttons, turned into the keys of the game's keyboard
const sdl = require('./sdl.js');

const EVENT = {
  quit: 0x100,
  window: 0x200,
  keyDown: 0x300,
  keyUp: 0x301,
  joyAxis: 0x600,
  joyHat: 0x602,
  joyDown: 0x603,
  joyUp: 0x604,
  joyAdded: 0x605,
  padAxis: 0x650,
  padDown: 0x651,
  padUp: 0x652,
};
const FOCUS_LOST = 13;

// A and B do the same, and so do X and Y: which one is where changes from console to console
const PAD = {
  0: 'shoot',
  1: 'shoot',
  2: 'bomb',
  3: 'bomb',
  4: 'select',
  6: 'start',
  9: 'bomb',
  10: 'bomb',
  11: 'up',
  12: 'down',
  13: 'left',
  14: 'right',
};
// Keyboard, to try it on a computer: SDL scancodes
const KEYBOARD = {
  44: 'shoot',
  40: 'shoot',
  5: 'bomb',
  19: 'start',
  41: 'select',
  82: 'up',
  81: 'down',
  80: 'left',
  79: 'right',
};
const STICK = 12000; // how far the stick has to go, out of 32767

/** down(name), up(name): the buttons; interrupt(): the game is no longer in front; quit() */
function readButtons({ down, up, interrupt, quit }) {
  const event = Buffer.alloc(64);
  const held = new Map(); // name -> which buttons keep it pressed
  const known = new Set(); // devices with a mapping: their raw events are ignored

  function set(name, from, pressed) {
    if (!name) return;
    if (!held.has(name)) held.set(name, new Set());
    const by = held.get(name);
    const before = by.size;
    if (pressed) by.add(from);
    else by.delete(from);
    if (!before && by.size) down(name);
    else if (before && !by.size) up(name);
  }

  function stick(axis, value, from) {
    if (axis !== 0 && axis !== 1) return;
    const [less, more] = axis ? ['up', 'down'] : ['left', 'right'];
    set(less, from, value < -STICK);
    set(more, from, value > STICK);
  }

  function open(index) {
    if (sdl.isController(index)) known.add(sdl.openController(index) && index);
    else sdl.openJoystick(index);
  }

  const handlers = {
    [EVENT.quit]: quit,
    [EVENT.window]: () => event[12] === FOCUS_LOST && interrupt(),
    [EVENT.keyDown]: () => event[13] || set(KEYBOARD[event.readInt32LE(16)], 'key', true),
    [EVENT.keyUp]: () => set(KEYBOARD[event.readInt32LE(16)], 'key', false),
    [EVENT.joyAdded]: () => open(event.readInt32LE(8)),
    [EVENT.padDown]: () => set(PAD[event[12]], `pad${event[12]}`, true),
    [EVENT.padUp]: () => set(PAD[event[12]], `pad${event[12]}`, false),
    [EVENT.padAxis]: () => stick(event[12], event.readInt16LE(16), 'stick'),
    // a pad nobody has described: at least the cross, the stick and the first buttons
    [EVENT.joyHat]: () => {
      if (known.size) return;
      const value = event[13];
      ['up', 'right', 'down', 'left'].forEach((name, i) => set(name, 'hat', Boolean(value & (1 << i))));
    },
    [EVENT.joyAxis]: () => known.size || stick(event[12], event.readInt16LE(16), 'raw'),
    [EVENT.joyDown]: () => known.size || set(PAD[event[12]], `raw${event[12]}`, true),
    [EVENT.joyUp]: () => known.size || set(PAD[event[12]], `raw${event[12]}`, false),
  };

  return () => {
    while (sdl.pollEvent(event)) handlers[event.readUInt32LE(0)]?.();
  };
}

module.exports = { readButtons };
