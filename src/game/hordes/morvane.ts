// Fantasy Invaders: the horde of Morvane's zone. Its sheet is at the bottom, explained in js/game/roster.js

// In Morvane's zone one archer at a time fires dense fans of green flames: you pass through the gaps,
// as long as there are archers
const BARRAGE_FIRST = 4;
const BARRAGE_EVERY = 7;
const BARRAGE_WARN = 0.6; // the archer lights up
const BARRAGE_VOLLEYS = 3;
const BARRAGE_PAUSE = 0.45;
const BARRAGE_FLAMES = 11;
const BARRAGE_STEP = 0.14; // radians between one flame and the next
const BARRAGE_SPEED = 85;

let barrage: (FoeMove & { left: number }) | null = null;
let barrageWait = BARRAGE_FIRST;

// The slime that is hit splits into two little slimes that come down slowly
const BLOB_FALL = 30;
const BLOB_DRIFT = 22;

function resetCrypt() {
  barrage = null;
  barrageWait = BARRAGE_FIRST;
}

function dropBarrage() {
  if (!barrage) return;
  barrage = null;
  barrageWait = BARRAGE_EVERY;
}

const bowmen = () => foes.filter((f) => f.kind === 'bowman' && f.y < HERO_Y - 120);

/** The fan wants cover: at least one barricade standing */
const barrageReady = () => barrageWait <= 0 && walls.some((k) => k.hp > 0) && bowmen().length > 0;

/** It is the fan's turn (now, in flight or coming): the others keep quiet */
const barrageTime = () => !!barrage || fireballs.some((b) => b.look === 'flamelet') || barrageReady();

function moveBarrage(dt: number) {
  if (!barrage) {
    barrageWait -= dt;
    if (!barrageReady() || fireballs.length) return; // first the shots already in flight end
    const ready = bowmen();
    barrage = { f: ready[(Math.random() * ready.length) | 0], t: BARRAGE_WARN, left: BARRAGE_VOLLEYS };
    return;
  }
  // if he is shot down, another one carries on; with no archers it stops
  if (!foes.includes(barrage.f)) barrage.f = bowmen()[0];
  if (!barrage.f) return dropBarrage();
  barrage.t -= dt;
  if (barrage.t > 0) return;
  const { f } = barrage;
  const [x, y] = [f.x + 8, f.y + 22];
  const aim = Math.atan2(heroX + 13 - x, HERO_Y - y);
  // every other volley is staggered by half a step
  const shift = barrage.left % 2 ? 0 : BARRAGE_STEP / 2;
  for (let i = 0; i < BARRAGE_FLAMES; i++) {
    const a = aim + shift + (i - (BARRAGE_FLAMES - 1) / 2) * BARRAGE_STEP;
    throwFireball(x, y, Math.sin(a) * BARRAGE_SPEED, Math.cos(a) * BARRAGE_SPEED, 'flamelet', 0); // they do not damage the barricades
  }
  playSound(420, 0.12, 'sawtooth', 140);
  barrage.t = BARRAGE_PAUSE;
  if (--barrage.left === 0) dropBarrage();
}

function splitSlime(f: Target) {
  for (const side of [-1, 1])
    strays.push({ x: f.x + 5 + side * 8, y: f.y + 8, w: 12, h: 10, vx: side * BLOB_DRIFT });
}

function moveBlobs(dt: number) {
  for (const b of strays) {
    b.x += b.vx * dt;
    b.y += BLOB_FALL * dt;
    if (b.x < 0 || b.x > W - b.w) {
      b.x = clamp(b.x, 0, W - b.w);
      b.vx = -b.vx;
    }
    const wall = standing(b);
    if (wall) {
      damageWall(wall, 1, b.x + b.w / 2);
      b.dead = true;
    } else if (hit(b, { x: heroX + 6, y: HERO_Y + 2, w: 20, h: 22 }) && hurtTimer <= 0) {
      b.dead = true;
      if (shield <= 0) hurt();
    }
  }
  strays = strays.filter((b) => !b.dead && b.y < H);
}

// ----- The sheet -----

const morvaneHorde: HordeSheet = {
  rows: ['nightbat', 'spirit', 'slime', 'bowman', 'warrior'],
  opening: ['nightbat', 'spirit', 'bowman', 'warrior'], // the slimes arrive only in the second wave
  moves: [moveBarrage],
  moveStrays: moveBlobs,
  busy: barrageTime,
  reset: resetCrypt,
  drop: dropBarrage,
  warnings: () => warning(barrage, BARRAGE_WARN),
  onFall(f) {
    if (f.kind === 'slime') splitSlime(f);
  },
};
