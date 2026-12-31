// Fantasy Invaders: the horde of Dravok's zone. Its sheet is at the bottom, explained in js/game/roster.js

// In Dravok's zone each maceman throws a spiked ball, straight down, one after the other like a wave.
// While there are balls coming nobody does anything else
const MACE_FIRST = 6;
const MACE_EVERY = 9;
const MACE_WARN = 0.6; // the maces flash
const MACE_STEP = 0.1; // between one throw and the next
const MACE_SPEED = 100;

let maceWall: { t: number; list: { f: Foe; at: number }[] } | null = null;
let maceWait = MACE_FIRST;

function resetMaces() {
  maceWall = null;
  maceWait = MACE_FIRST;
}

/** The ranger has been hit: what is left of the wall does not set off */
function dropMaceWall() {
  if (!maceWall) return;
  maceWall = null;
  maceWait = MACE_EVERY;
}

const macemen = () =>
  foes.filter((f) => f.kind === 'maceman' && f.y < HERO_Y - 120).sort((a, b) => a.x - b.x);

/** The wall is the macemen's turn (now, in flight or coming): the others keep quiet */
const wallTime = () =>
  !!maceWall || fireballs.some((b) => b.look === 'spike') || (maceWait <= 0 && macemen().length > 0);

function startMaceWall() {
  const ready = macemen();
  if (!ready.length || fireballs.length) return; // first the shots already in flight end
  if (Math.random() < 0.5) ready.reverse(); // the wave starts from the left or from the right
  maceWall = { t: 0, list: ready.map((f, i) => ({ f, at: MACE_WARN + i * MACE_STEP })) };
}

function moveMaces(dt: number) {
  if (!maceWall) {
    maceWait -= dt;
    if (maceWait <= 0) startMaceWall();
    return;
  }
  maceWall.t += dt;
  while (maceWall.list.length && maceWall.t >= maceWall.list[0].at) {
    // the loop checks there is one
    const { f } = maceWall.list.shift() as (typeof maceWall.list)[number];
    if (!foes.includes(f)) continue; // shot down before its turn
    throwFireball(f.x + 8, f.y + 22, 0, MACE_SPEED, 'spike', 0.5);
    playSound(140, 0.07, 'square', 60);
  }
  if (maceWall.list.length) return;
  maceWall = null;
  maceWait = MACE_EVERY;
}

/** Each maceman lights up before his own throw */
const maceWarnings = () =>
  maceWall ? maceWall.list.map(({ f, at }): FoeWarning => [f, at - (maceWall?.t ?? 0), MACE_WARN]) : [];

// ----- The sheet -----

const dravokHorde: HordeSheet = {
  rows: ['banner', 'halberdier', 'maceman', 'greatsword', 'squire'],
  moves: [moveMaces],
  busy: wallTime,
  reset: resetMaces,
  drop: dropMaceWall,
  warnings: maceWarnings,
};
