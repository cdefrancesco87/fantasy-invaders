// Fantasy Invaders: the horde of Mimeth's zone. Its sheet is at the bottom, explained in js/game/roster.js

// In Mimeth's zone the copies have two moves, in turn. The echo: they send the ranger's shots back down the columns
// they came from. The mask change: a copy uses its zone's attack, with its warning
const MIMIC_FIRST = 5;
const MIMIC_EVERY = 7;
const ECHO_WARN = 0.6; // the copy lights up
const ECHO_STEP = 0.2;
const ECHO_SPEED = 150;
const ECHO_MEMORY = 2.5; // how long it remembers a shot
const ECHO_MOST = 5;

let mimicTurn: 'echo' | 'mask' = 'echo';
let mimicWait = MIMIC_FIRST;
let heard: { x: number; age: number }[] = [];
let echo: (FoeMove & { list: number[] }) | null = null; // list: the columns

function resetMimics() {
  mimicTurn = 'echo';
  mimicWait = MIMIC_FIRST;
  heard = [];
  echo = null;
}

function dropEcho() {
  heard = [];
  echo = null;
  mimicWait = Math.max(mimicWait, MIMIC_EVERY);
}

const fakes = (kind?: string) =>
  foes.filter((f) => (kind ? f.kind === kind : f.kind?.startsWith('false')) && f.y < HERO_Y - 140);

/** The masks that can be worn now: the fan wants standing cover */
const masks = () =>
  ['falsesquire', 'falsecrossbow', 'falsewarrior'].filter(
    (kind) => fakes(kind).length && (kind !== 'falsewarrior' || walls.some((k) => k.hp > 0)),
  );

/** Which move can start: the one whose turn it is, or the other if something is missing for that one */
function nextMimic() {
  if (!fakes().length) return null;
  const can = { echo: heard.length > 0, mask: masks().length > 0 };
  const other = mimicTurn === 'echo' ? 'mask' : 'echo';
  return can[mimicTurn] ? mimicTurn : can[other] ? other : null;
}

const mimicBusy = () => !!echo || !!maceWall || !!barrage || !!aimer;

/** It is the copies' turn (now, in flight or coming): the horde does not shoot */
const mimicTime = () =>
  fakes().length > 0 &&
  (mimicBusy() || fireballs.some((b) => b.look === 'echo') || (mimicWait <= 0 && !!nextMimic()));

function wearMask() {
  const all = masks();
  const kind = all[(Math.random() * all.length) | 0];
  const ready = fakes(kind);
  const f = ready[(Math.random() * ready.length) | 0];
  if (kind === 'falsesquire') {
    ready.sort((a, b) => a.x - b.x);
    if (Math.random() < 0.5) ready.reverse();
    maceWall = { t: 0, list: ready.map((o, i) => ({ f: o, at: MACE_WARN + i * MACE_STEP })) };
  } else if (kind === 'falsecrossbow') aimer = { f, x: heroX + 16, t: 0 };
  else barrage = { f, t: BARRAGE_WARN, left: BARRAGE_VOLLEYS };
}

function moveMimics(dt: number) {
  if (!fakes().length) return dropEcho();
  for (const s of shots) {
    if (s.heard) continue;
    s.heard = true;
    const x = s.x + s.w / 2;
    // a single column for nearby shots
    heard = [...heard.filter((h) => Math.abs(h.x - x) > 16), { x, age: 0 }].slice(-ECHO_MOST);
  }
  for (const h of heard) h.age += dt;
  heard = heard.filter((h) => h.age < ECHO_MEMORY);
  if (echo) {
    if (!foes.includes(echo.f)) echo.f = fakes()[0];
    echo.t -= dt;
    if (echo.t > 0) return;
    throwFireball((echo.list.shift() as number) - 3, echo.f.y + 22, 0, ECHO_SPEED, 'echo', 0.5);
    playSound(820, 0.08, 'triangle', 420);
    echo.t = ECHO_STEP;
    if (!echo.list.length) echo = null;
    return;
  }
  if (mimicBusy()) return;
  mimicWait -= dt;
  if (mimicWait > 0 || fireballs.length) return; // first the shots already in flight end
  const move = nextMimic();
  if (!move) return;
  mimicWait = MIMIC_EVERY;
  mimicTurn = move === 'echo' ? 'mask' : 'echo';
  if (move === 'mask') return wearMask();
  const ready = fakes();
  echo = { f: ready[(Math.random() * ready.length) | 0], t: ECHO_WARN, list: heard.map((h) => h.x) };
  heard = [];
}

// ----- The sheet -----

const mimethHorde: HordeSheet = {
  rows: ['falsearmored', 'falsewarrior', 'falsecrossbow', 'falseguard', 'falsesquire'],
  moves: [moveAim, moveMaces, moveBarrage, moveMimics], // the masks use the moves of the zones they come from
  busy: () => wallTime() || barrageTime() || mimicTime(),
  reset: resetMimics,
  drop() {
    dropMaceWall();
    dropBarrage();
    dropEcho();
  },
  warnings: () => [...warning(barrage, BARRAGE_WARN), ...warning(echo, ECHO_WARN), ...maceWarnings()],
};
