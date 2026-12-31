// Fantasy Invaders: the horde of Grizzak's zone. Its sheet is at the bottom, explained in js/game/roster.js

// In Grizzak's zone one slinger at a time lobs a stone in an arc, which clears the barricades. At wave 2 it
// takes turns with the guards, who raise their shields and stop the arrows
const GOBLIN_FIRST = 5;
const GOBLIN_EVERY = 7;
const SLING_WARN = 0.6; // the slinger lights up
const LOB_TIME = 2.4; // seconds of flight of the stone
const LOB_UP = 90; // upward push at launch
const GUARD_UP_TIME = 1.5;

let goblinTurn: 'sling' | 'shield' = 'sling';
let goblinWait = GOBLIN_FIRST;
let sling: FoeMove | null = null;
let shieldsUp = 0; // seconds for which the guards keep the shield raised

function resetGoblins() {
  goblinTurn = 'sling';
  goblinWait = GOBLIN_FIRST;
  sling = null;
  shieldsUp = 0;
}

/** The ranger has been hit: the throw being prepared stops */
function dropSling() {
  if (!sling) return;
  sling = null;
  goblinWait = GOBLIN_EVERY;
}

const goblinsOf = (kind: string) =>
  wave <= 2 ? foes.filter((f) => f.kind === kind && f.y < HERO_Y - 140) : [];

/** Which move can start: the one whose turn it is, or the other if someone is missing for that one */
function nextGoblin() {
  const can = { sling: goblinsOf('slinger').length > 0, shield: wave === 2 && goblinsOf('guard').length > 0 };
  const other = goblinTurn === 'sling' ? 'shield' : 'sling';
  return can[goblinTurn] ? goblinTurn : can[other] ? other : null;
}

/** It is the stone's turn (now, in flight or coming): the horde does not shoot. The shield is a defence: meanwhile they shoot */
const slingTime = () =>
  !!sling || fireballs.some((b) => b.gravity) || (goblinWait <= 0 && nextGoblin() === 'sling');

/** The stone goes up and gravity brings it back, after LOB_TIME, to where the ranger was at the throw */
function throwStone(f: Foe) {
  const x = f.x + 8;
  const y = f.y;
  const gravity = (2 * (HERO_Y + 10 - y + LOB_UP * LOB_TIME)) / LOB_TIME ** 2;
  throwFireball(x, y, (heroX + 13 - x) / LOB_TIME, -LOB_UP, 'rock', 0);
  fireballs[fireballs.length - 1].gravity = gravity;
  playSound(260, 0.18, 'triangle', 700);
}

function moveGoblins(dt: number) {
  shieldsUp = Math.max(0, shieldsUp - dt);
  if (wave > 2) return;
  if (sling) {
    if (!foes.includes(sling.f)) return (sling = null); // shot down while whirling the sling
    if ((sling.t -= dt) > 0) return;
    throwStone(sling.f);
    sling = null;
    return;
  }
  if (shieldsUp > 0 || fireballs.some((b) => b.gravity)) return;
  goblinWait -= dt;
  if (goblinWait > 0) return;
  const move = nextGoblin();
  if (!move || (move === 'sling' && fireballs.length)) return; // first the shots already in flight end
  goblinWait = GOBLIN_EVERY;
  goblinTurn = move === 'sling' ? 'shield' : 'sling';
  if (move === 'shield') {
    shieldsUp = GUARD_UP_TIME;
    return playSound(330, 0.12, 'square', 220);
  }
  const ready = goblinsOf('slinger');
  sling = { f: ready[(Math.random() * ready.length) | 0], t: SLING_WARN };
}

// ----- The sheet -----

const grizzakHorde: HordeSheet = {
  rows: ['gargoyle', 'slinger', 'cutthroat', 'guard'],
  moves: [moveGoblins],
  busy: slingTime,
  reset: resetGoblins,
  drop: dropSling,
  warnings: () => warning(sling, SLING_WARN),
  shielded: (f) => shieldsUp > 0 && f.kind === 'guard',
};
