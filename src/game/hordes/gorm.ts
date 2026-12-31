// Fantasy Invaders: the horde of Gorm's zone. Its sheet is at the bottom, explained in js/game/roster.js

// In Gorm's zone one crystal golem at a time throws crystals that split halfway
const SHARD_FIRST = 4;
const SHARD_EVERY = 6;
const SHARD_WARN = 0.6;
const CRYSTAL_SPEED = 95;
const SHARD_SPREAD = 0.34; // radians between one crystal and the next
const SHARD_SPLIT = 230; // the height at which they split
const SHARD_FAN = 0.3;

let shardCaster: FoeMove | null = null;
let shardWait = SHARD_FIRST;

// Once the first three rows are gone, the living boulders break loose one at a time and roll down toward the ranger
const FRONT_KINDS = ['slab', 'brawler', 'crystal'];
const ROLL_ORDER = [0, 2, 7, 1, 3, 6, 4, 5]; // the columns: first, third, last, then second, fourth…
const ROLL_FIRST = 1.5;
const ROLL_EVERY = 2.5;
const ROLL_WARN = 0.6; // it shakes before breaking loose
const ROLL_SPEED = 130;
const ROLL_HP = 3;

let rollNext: FoeMove | null = null; // the one that is shaking
let rollWait = ROLL_FIRST;

function resetGolems() {
  shardCaster = null;
  shardWait = SHARD_FIRST;
  rollNext = null;
  rollWait = ROLL_FIRST;
}

function dropShards() {
  if (!shardCaster) return;
  shardCaster = null;
  shardWait = SHARD_EVERY;
}

const casters = () => foes.filter((f) => f.kind === 'crystal' && f.y < HERO_Y - 140);

/** It is the shards' or the boulders' turn: the horde does not shoot */
const golemTime = () =>
  !!shardCaster ||
  !!rollNext ||
  strays.length > 0 ||
  fireballs.some((b) => b.look === 'gem' || b.look === 'shard');

function moveShards(dt: number) {
  // the crystals in flight split
  for (const b of [...fireballs]) {
    if (b.look !== 'gem' || b.y < SHARD_SPLIT) continue;
    b.dead = true;
    const a = Math.atan2(b.vx, b.vy);
    const speed = Math.hypot(b.vx, b.vy);
    for (const turn of [-SHARD_FAN, 0, SHARD_FAN]) {
      throwFireball(b.x, b.y, Math.sin(a + turn) * speed, Math.cos(a + turn) * speed, 'shard', 0.5);
    }
    playSound(900, 0.06, 'square', 400);
  }
  fireballs = fireballs.filter((b) => !b.dead);
  if (!shardCaster) {
    shardWait -= dt;
    const ready = shardWait <= 0 ? casters() : [];
    if (ready.length) shardCaster = { f: ready[(Math.random() * ready.length) | 0], t: SHARD_WARN };
    return;
  }
  const { f } = shardCaster;
  if (!foes.includes(f)) return dropShards();
  shardCaster.t -= dt;
  if (shardCaster.t > 0) return;
  const [x, y] = [f.x + 8, f.y + 22];
  const aim = Math.atan2(heroX + 13 - x, HERO_Y - y);
  for (const turn of [-SHARD_SPREAD, 0, SHARD_SPREAD]) {
    throwFireball(
      x,
      y,
      Math.sin(aim + turn) * CRYSTAL_SPEED,
      Math.cos(aim + turn) * CRYSTAL_SPEED,
      'gem',
      0.5,
    );
  }
  playSound(600, 0.15, 'sawtooth', 200);
  dropShards();
}

/** The boulder leaves the horde and heads for where the ranger is */
function launchRoller(f: Foe) {
  foes = foes.filter((o) => o !== f);
  const time = Math.max(1, (HERO_Y - f.y) / 90);
  const vx = clamp((heroX + 16 - f.x - 11) / time, -90, 90);
  strays.push({ x: f.x + 1, y: f.y + 1, w: 20, h: 20, vx, vy: 40, hp: ROLL_HP });
  playSound(90, 0.3, 'sawtooth', 50);
}

function moveRollers(dt: number) {
  for (const r of strays) {
    r.vy = Math.min(ROLL_SPEED, (r.vy ?? 0) + 70 * dt);
    r.x += r.vx * dt;
    r.y += (r.vy ?? 0) * dt;
    if (r.x < 0 || r.x > W - r.w) {
      r.x = clamp(r.x, 0, W - r.w);
      r.vx = -r.vx;
    }
    const wall = standing(r);
    if (wall) {
      damageWall(wall, 1, r.x + r.w / 2);
      boom(r.x + 10, r.y + 10, '#8a93aa');
      r.dead = true;
    } else if (hit(r, { x: heroX + 6, y: HERO_Y + 2, w: 20, h: 22 }) && hurtTimer <= 0) {
      r.dead = true;
      if (shield <= 0) hurt();
    }
  }
  strays = strays.filter((r) => !r.dead && r.y < H);
  if (foes.some((f) => FRONT_KINDS.includes(f.kind))) return;
  if (rollNext) {
    if (!foes.includes(rollNext.f)) rollNext = null;
    else if ((rollNext.t -= dt) <= 0) {
      launchRoller(rollNext.f);
      rollNext = null;
    }
    return;
  }
  const column = (c: number) => foes.find((f) => f.kind === 'boulder' && f.c === c);
  if (!foes.some((f) => f.kind === 'boulder')) return;
  rollWait -= dt;
  if (rollWait > 0) return;
  rollWait = ROLL_EVERY;
  // the next one on the list still in its place
  // there is a boulder, and the order covers every column
  rollNext = { f: ROLL_ORDER.map(column).find(Boolean) as Foe, t: ROLL_WARN };
}

/** A rolling boulder takes more arrows */
function hitRoller(shot: Shot, index: number) {
  const left = strays[index].hp ?? 0;
  if (left > shot.pow) {
    strays[index].hp = left - shot.pow;
    shot.dead = true;
    good(shot, 5);
    boom(shot.x + 3, shot.y, '#aea59a');
    return playSound(160, 0.08);
  }
  hitFoe(shot, strays, index);
}

// ----- The sheet -----

const gormHorde: HordeSheet = {
  rows: ['stonegoyle', 'boulder', 'crystal', 'brawler', 'slab'],
  moves: [moveShards],
  moveStrays: moveRollers,
  busy: golemTime,
  reset: resetGolems,
  drop: dropShards,
  warnings: () => [...warning(shardCaster, SHARD_WARN), ...warning(rollNext, ROLL_WARN)],
  shakes: (f) => f === rollNext?.f,
  hitStray: hitRoller,
};
