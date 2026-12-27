// Fantasy Invaders: speed, aim and volleys of the enemies

// Who stands in each row, from the top (the drawings are in FOE_ART, js/art/monsters.js and goblins.js).
// Grizzak's zone has its own: the guards with the shield in the front row. The other zones, for now, the usual monsters.
const GRIZZAK_ROWS = ['gargoyle', 'slinger', 'cutthroat', 'guard'];
const VESSARA_ROWS = ['cavebat', 'wrapped', 'spitter', 'weaver', 'armored'];
const KAELEN_ROWS = ['crow', 'scarecrow', 'crossbow', 'wolf', 'pavise'];
const DRAVOK_ROWS = ['banner', 'halberdier', 'maceman', 'greatsword', 'squire'];
// In Morvane's zone the slimes arrive only in the second wave
const MORVANE_ROWS = ['nightbat', 'spirit', 'slime', 'bowman', 'warrior'];
const GORM_ROWS = ['stonegoyle', 'boulder', 'crystal', 'brawler', 'slab'];
const MIMETH_ROWS = ['falsearmored', 'falsewarrior', 'falsecrossbow', 'falseguard', 'falsesquire'];
const DRAGON_ROWS = ['emberarmor', 'wyrmling', 'dragonegg', 'cultist', 'drakeguard'];
const ROWS = ['bat', 'skeleton', 'ghoul', 'widow', 'butcher'];

/** 3 and 4 rows in the first two waves, then 4 right after a boss and 5 in the other; from 19 always 5 */
function waveRows(n) {
  if (n <= 2) return GRIZZAK_ROWS.slice(2 - n);
  if (n <= 5) return VESSARA_ROWS.slice(5 - n);
  if (n <= 8) return KAELEN_ROWS.slice(8 - n);
  if (n <= 11) return DRAVOK_ROWS.slice(11 - n);
  if (n <= 14) return MORVANE_ROWS.filter((kind) => n === 14 || kind !== 'slime');
  if (n <= 17) return GORM_ROWS.slice(17 - n);
  if (n <= 20) return MIMETH_ROWS.slice(20 - n);
  if (n <= 23) return DRAGON_ROWS.slice(23 - n);
  return ROWS.slice(0, n < 19 && n % 3 === 1 ? 4 : 5);
}

const FOE_GAP = SMALL ? 34 : 32; // between one column and the next

/** The horde row by row, each with who stands in its columns. On the short field at most 3 rows of 9: two kinds share a row */
function formation(n) {
  const kinds = waveRows(n);
  if (!SMALL) return kinds.map((kind) => Array(8).fill(kind));
  const rows = [[], [], []];
  // the odd ones out go in the middle first, then at the bottom
  const shared = { 3: [1, 1, 1], 4: [1, 2, 1], 5: [1, 2, 2] }[kinds.length];
  let next = 0;
  shared.forEach((count, r) => {
    const pair = kinds.slice(next, (next += count));
    rows[r] = Array.from({ length: 9 }, (_, c) => pair[c % count]);
  });
  return rows;
}

// Seconds between one step and the next: it starts from the wave and speeds up only every 3 descents
let descents = 0;

const STEP_BASE = 0.46;
const ROWS_PER_SPEEDUP = 3;
const SPEEDUP = 0.84;

const foeStep = () =>
  Math.max(
    0.1,
    Math.max(0.22, STEP_BASE - (wave - 1) * 0.025) * SPEEDUP ** Math.floor(descents / ROWS_PER_SPEEDUP),
  );

// For each wave: seconds between one shot and the next of the monsters
const FIRE_EVERY = [1.7, 1.5, 1.35, 1.22, 1.1, 1.02, 0.95, 0.89, 0.84, 0.8, 0.76, 0.73, 0.7, 0.68];

let fireTimer = 0;
let heroSpeed = 0;
let lastHeroX = 0;

// Where the ranger will be: from wave 5 the enemies lead his movement
function target(y, vy) {
  const lead = wave >= 5 ? Math.min(0.7, (wave - 4) * 0.12) : 0;
  return Math.max(16, Math.min(W - 16, heroX + 16 + (heroSpeed * lead * (HERO_Y - y)) / (vy * PACE)));
}

// In Grizzak's zone one slinger at a time lobs a stone in an arc, which clears the barricades. At wave 2 it
// takes turns with the guards, who raise their shields and stop the arrows
const GOBLIN_FIRST = 5;
const GOBLIN_EVERY = 7;
const SLING_WARN = 0.6; // the slinger lights up
const LOB_TIME = 2.4; // seconds of flight of the stone
const LOB_UP = 90; // upward push at launch
const GUARD_UP_TIME = 1.5;

let goblinTurn = 'sling';
let goblinWait = GOBLIN_FIRST;
let sling = null; // { f, t }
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

const goblinsOf = (kind) =>
  wave <= 2 ? foes.filter((f) => f.kind === kind && f.y < HERO_Y - near(140)) : [];

/** Which move can start: the one whose turn it is, or the other if someone is missing for that one */
function nextGoblin() {
  const can = { sling: goblinsOf('slinger').length > 0, shield: wave === 2 && goblinsOf('guard').length > 0 };
  const other = goblinTurn === 'sling' ? 'shield' : 'sling';
  return can[goblinTurn] ? goblinTurn : can[other] ? other : null;
}

/** It is the stone's turn (now, in flight or coming): the horde does not shoot. The shield is a defence: meanwhile they shoot */
const slingTime = () =>
  !!sling || fireballs.some((b) => b.lob) || (goblinWait <= 0 && nextGoblin() === 'sling');

const shielded = (f) => shieldsUp > 0 && f.kind === 'guard';

/** The stone goes up and gravity brings it back, after LOB_TIME, to where the ranger was at the throw */
function throwStone(f) {
  const x = f.x + 8;
  const y = f.y;
  const gravity = (2 * (HERO_Y + 10 - y + LOB_UP * LOB_TIME)) / LOB_TIME ** 2;
  throwFireball(x, y, (heroX + 13 - x) / LOB_TIME, -LOB_UP, 'rock', 0);
  fireballs[fireballs.length - 1].lob = gravity;
  playSound(260, 0.18, 'triangle', 700);
}

function moveGoblins(dt) {
  shieldsUp = Math.max(0, shieldsUp - dt);
  if (wave > 2) return;
  if (sling) {
    if (!foes.includes(sling.f)) return (sling = null); // shot down while whirling the sling
    if ((sling.t -= dt) > 0) return;
    throwStone(sling.f);
    sling = null;
    return;
  }
  if (shieldsUp > 0 || fireballs.some((b) => b.lob)) return;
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

// In Vessara's zone one widow at a time leaves the horde: she drops on her thread, spits and climbs back
const DANGLE_FIRST = 5; // seconds from the start of the wave
const DANGLE_EVERY = 7;
const DANGLE_Y = SMALL ? 150 : 230; // well above the barricades
const DANGLE_SPEED = 90;
const DANGLE_AIM = 0.6; // she stops before spitting: time to hit her or move away
const DANGLE_STAY = 1.2;
const DANGLE_SPIT = 130;

let dangle = null; // { f, t, spat, up }
let dangleWait = DANGLE_FIRST;

function resetDangle() {
  dangle = null;
  dangleWait = DANGLE_FIRST;
}

/** f.drop is how far she has come down below her place; f.y includes it, so arrows hit her where she is */
function moveDangle(dt) {
  if (!dangle) {
    dangleWait -= dt;
    if (dangleWait > 0) return;
    const ready = foes.filter((f) => f.kind === 'weaver' && f.y < DANGLE_Y - 40);
    if (ready.length) dangle = { f: ready[(Math.random() * ready.length) | 0], t: 0, spat: false, up: false };
    return;
  }
  const { f } = dangle;
  if (!foes.includes(f)) return endDangle();
  const drop = f.drop || 0;
  if (dangle.up) {
    const step = Math.min(drop, DANGLE_SPEED * dt);
    f.drop = drop - step;
    f.y -= step;
    if (f.drop <= 0) endDangle();
    return;
  }
  const step = Math.max(0, Math.min(DANGLE_Y - f.y, DANGLE_SPEED * dt));
  if (step > 0) {
    f.drop = drop + step;
    f.y += step;
    return;
  }
  dangle.t += dt;
  if (!dangle.spat && dangle.t >= DANGLE_AIM) {
    dangle.spat = true;
    const x = f.x + 8;
    const y = f.y + 22;
    const vx = ((target(y, DANGLE_SPIT) - x - 3) / Math.max(60, HERO_Y - y)) * DANGLE_SPIT;
    throwFireball(x, y, Math.max(-90, Math.min(90, vx)), DANGLE_SPIT, 'venom');
    playSound(300, 0.12, 'sawtooth', 90);
  }
  if (dangle.t >= DANGLE_STAY) dangle.up = true;
}

function endDangle() {
  dangle = null;
  dangleWait = DANGLE_EVERY;
}

// In Kaelen's zone one crossbowman at a time takes aim (the line shows) and fires a fast bolt
const AIM_FIRST = 4;
const AIM_EVERY = 5;
const BOLT_AIM = 0.7;
const FOE_BOLT_SPEED = 240;

let aimer = null; // { f, x, t }: x is the point aimed at, fixed when it starts
let aimWait = AIM_FIRST;

function resetAim() {
  aimer = null;
  aimWait = AIM_FIRST;
}

function moveAim(dt) {
  if (!aimer) {
    aimWait -= dt;
    if (aimWait > 0) return;
    const ready = foes.filter((f) => f.kind === 'crossbow' && f.y < HERO_Y - near(120));
    if (ready.length) aimer = { f: ready[(Math.random() * ready.length) | 0], x: heroX + 16, t: 0 };
    return;
  }
  const { f, x } = aimer;
  aimer.t += dt;
  if (foes.includes(f) && aimer.t < BOLT_AIM) return;
  if (foes.includes(f)) {
    const from = f.x + 11;
    const y = f.y + 22;
    throwFireball(from - 3, y, ((x - from) / (HERO_Y - y)) * FOE_BOLT_SPEED, FOE_BOLT_SPEED, 'bone');
    playSound(700, 0.08, 'square', 200);
  }
  aimer = null;
  aimWait = AIM_EVERY;
}

// In Dravok's zone each maceman throws a spiked ball, straight down, one after the other like a wave.
// While there are balls coming nobody does anything else
const MACE_FIRST = 6;
const MACE_EVERY = 9;
const MACE_WARN = 0.6; // the maces flash
const MACE_STEP = 0.1; // between one throw and the next
const MACE_SPEED = 100;

let maceWall = null; // { t, list: [{ f, at }] }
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
  foes.filter((f) => f.kind === 'maceman' && f.y < HERO_Y - near(120)).sort((a, b) => a.x - b.x);

/** The wall is the macemen's turn (now, in flight or coming): the others keep quiet */
const wallTime = () =>
  !!maceWall || fireballs.some((b) => b.look === 'spike') || (maceWait <= 0 && macemen().length > 0);

function startMaceWall() {
  const ready = macemen();
  if (!ready.length || fireballs.length) return; // first the shots already in flight end
  if (Math.random() < 0.5) ready.reverse(); // the wave starts from the left or from the right
  maceWall = { t: 0, list: ready.map((f, i) => ({ f, at: MACE_WARN + i * MACE_STEP })) };
}

function moveMaces(dt) {
  if (!maceWall) {
    maceWait -= dt;
    if (maceWait <= 0) startMaceWall();
    return;
  }
  maceWall.t += dt;
  while (maceWall.list.length && maceWall.t >= maceWall.list[0].at) {
    const { f } = maceWall.list.shift();
    if (!foes.includes(f)) continue; // shot down before its turn
    throwFireball(f.x + 8, f.y + 22, 0, MACE_SPEED, 'spike', 0.5);
    playSound(140, 0.07, 'square', 60);
  }
  if (maceWall.list.length) return;
  maceWall = null;
  maceWait = MACE_EVERY;
}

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

let barrage = null; // { f, t, left }
let barrageWait = BARRAGE_FIRST;

// The slime that is hit splits into two little slimes that come down slowly
const BLOB_FALL = 30;
const BLOB_DRIFT = 22;
let blobs = [];

function resetCrypt() {
  barrage = null;
  barrageWait = BARRAGE_FIRST;
  blobs = [];
}

function dropBarrage() {
  if (!barrage) return;
  barrage = null;
  barrageWait = BARRAGE_EVERY;
}

const bowmen = () => foes.filter((f) => f.kind === 'bowman' && f.y < HERO_Y - near(120));

/** The fan wants cover: at least one barricade standing */
const barrageReady = () => barrageWait <= 0 && walls.some((k) => k.hp > 0) && bowmen().length > 0;

/** It is the fan's turn (now, in flight or coming): the others keep quiet */
const barrageTime = () => !!barrage || fireballs.some((b) => b.look === 'flamelet') || barrageReady();

function moveBarrage(dt) {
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

function splitSlime(f) {
  for (const side of [-1, 1])
    blobs.push({ x: f.x + 5 + side * 8, y: f.y + 8, w: 12, h: 10, vx: side * BLOB_DRIFT });
}

function moveBlobs(dt) {
  for (const b of blobs) {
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
  blobs = blobs.filter((b) => !b.dead && b.y < H);
}

// In Gorm's zone one crystal golem at a time throws crystals that split halfway
const SHARD_FIRST = 4;
const SHARD_EVERY = 6;
const SHARD_WARN = 0.6;
const CRYSTAL_SPEED = 95;
const SHARD_SPREAD = 0.34; // radians between one crystal and the next
const SHARD_SPLIT = SMALL ? 160 : 230; // the height at which they split
const SHARD_FAN = 0.3;

let shardCaster = null; // { f, t }
let shardWait = SHARD_FIRST;

// Once the first three rows are gone, the living boulders break loose one at a time and roll down toward the ranger
const FRONT_KINDS = ['slab', 'brawler', 'crystal'];
const ROLL_ORDER = [0, 2, 7, 1, 3, 6, 4, 5, 8]; // the columns: first, third, last, then second, fourth…
const ROLL_FIRST = 1.5;
const ROLL_EVERY = 2.5;
const ROLL_WARN = 0.6; // it shakes before breaking loose
const ROLL_SPEED = 130 * PACE;
const ROLL_HP = 3;

let rollers = [];
let rollNext = null; // { f, t }: the one that is shaking
let rollWait = ROLL_FIRST;

function resetGolems() {
  shardCaster = null;
  shardWait = SHARD_FIRST;
  rollers = [];
  rollNext = null;
  rollWait = ROLL_FIRST;
}

function dropShards() {
  if (!shardCaster) return;
  shardCaster = null;
  shardWait = SHARD_EVERY;
}

const casters = () => foes.filter((f) => f.kind === 'crystal' && f.y < HERO_Y - near(140));

/** It is the shards' or the boulders' turn: the horde does not shoot */
const golemTime = () =>
  !!shardCaster ||
  !!rollNext ||
  rollers.length > 0 ||
  fireballs.some((b) => b.look === 'gem' || b.look === 'shard');

function moveShards(dt) {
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
function launchRoller(f) {
  foes = foes.filter((o) => o !== f);
  const time = Math.max(1, (HERO_Y - f.y) / (90 * PACE));
  const vx = clamp((heroX + 16 - f.x - 11) / time, -90, 90);
  rollers.push({ x: f.x + 1, y: f.y + 1, w: 20, h: 20, vx, vy: 40 * PACE, hp: ROLL_HP });
  playSound(90, 0.3, 'sawtooth', 50);
}

function moveRollers(dt) {
  for (const r of rollers) {
    r.vy = Math.min(ROLL_SPEED, r.vy + 70 * dt);
    r.x += r.vx * dt;
    r.y += r.vy * dt;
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
  rollers = rollers.filter((r) => !r.dead && r.y < H);
  if (foes.some((f) => FRONT_KINDS.includes(f.kind))) return;
  if (rollNext) {
    if (!foes.includes(rollNext.f)) rollNext = null;
    else if ((rollNext.t -= dt) <= 0) {
      launchRoller(rollNext.f);
      rollNext = null;
    }
    return;
  }
  const column = (c) => foes.find((f) => f.kind === 'boulder' && f.c === c);
  if (!foes.some((f) => f.kind === 'boulder')) return;
  rollWait -= dt;
  if (rollWait > 0) return;
  rollWait = ROLL_EVERY;
  // the next one on the list still in its place
  rollNext = { f: ROLL_ORDER.map(column).find(Boolean), t: ROLL_WARN };
}

/** A rolling boulder takes more arrows */
function hitRoller(shot, index) {
  if (rollers[index].hp > shot.pow) {
    rollers[index].hp -= shot.pow;
    shot.dead = 1;
    good(shot, 5);
    boom(shot.x + 3, shot.y, '#aea59a');
    return playSound(160, 0.08);
  }
  hitFoe(shot, rollers, index);
}

// In Mimeth's zone the copies have two moves, in turn. The echo: they send the ranger's shots back down the columns
// they came from. The mask change: a copy uses its zone's attack, with its warning
const MIMIC_FIRST = 5;
const MIMIC_EVERY = 7;
const ECHO_WARN = 0.6; // the copy lights up
const ECHO_STEP = 0.2;
const ECHO_SPEED = 150;
const ECHO_MEMORY = 2.5; // how long it remembers a shot
const ECHO_MOST = 5;

let mimicTurn = 'echo';
let mimicWait = MIMIC_FIRST;
let heard = []; // { x, age }
let echo = null; // { f, t, list: the columns }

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

const fakes = (kind) =>
  foes.filter((f) => (kind ? f.kind === kind : f.kind?.startsWith('false')) && f.y < HERO_Y - near(140));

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

function moveMimics(dt) {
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
    throwFireball(echo.list.shift() - 3, echo.f.y + 22, 0, ECHO_SPEED, 'echo', 0.5);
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

// In Nyxaroth's zone the court has two moves, in turn. The hatching: an egg cracks and a wyrmling comes out in a
// dive. The breath: a wyrmling marks a strip on the ground and drops a column of flames on it
const DRAKE_FIRST = 5;
const DRAKE_EVERY = 6;
const HATCH_WARN = 1.2; // the egg shakes: there is time to break it
const DIVE_SPEED = 120 * PACE;
const BREATH_WARN = 1;
const BREATH_TIME = 0.6;
const BREATH_W = 40;

let drakeTurn = 'hatch';
let drakeWait = DRAKE_FIRST;
let hatch = null; // { f, t }
let breath = null; // { f, x, t }: x is the left edge of the strip, fixed when it starts
let divers = [];

function resetCourt() {
  drakeTurn = 'hatch';
  drakeWait = DRAKE_FIRST;
  hatch = null;
  breath = null;
  divers = [];
}

/** The ranger has been hit: the move being prepared stops */
function dropCourt() {
  const pending = hatch || (breath && !breath.lit);
  if (!pending) return; // the column already lit finishes burning
  hatch = null;
  breath = null;
  drakeWait = DRAKE_EVERY;
}

const brood = (kind) => foes.filter((f) => f.kind === kind && f.y < HERO_Y - near(140));

function nextDrake() {
  const can = { hatch: brood('dragonegg').length > 0, breath: brood('wyrmling').length > 0 };
  const other = drakeTurn === 'hatch' ? 'breath' : 'hatch';
  return can[drakeTurn] ? drakeTurn : can[other] ? other : null;
}

/** It is the court's turn (now, in flight or coming): the horde does not shoot */
const drakeTime = () => !!hatch || !!breath || divers.length > 0 || (drakeWait <= 0 && !!nextDrake());

/** How far the column reaches: a standing barricade stops it */
const breathFloor = () => (coverAt(heroX + 16) ? WALL_Y : H);

function moveCourt(dt) {
  for (const d of divers) {
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    const wall = standing(d);
    if (wall) {
      damageWall(wall, 1, d.x + d.w / 2);
      boom(d.x + 10, d.y + 9, '#ffb12a');
      d.dead = true;
    } else if (hit(d, { x: heroX + 6, y: HERO_Y + 2, w: 20, h: 22 }) && hurtTimer <= 0) {
      d.dead = true;
      if (shield <= 0) hurt();
    }
  }
  divers = divers.filter((d) => !d.dead && d.y < H);
  if (hatch) {
    if (!foes.includes(hatch.f)) return (hatch = null);
    if ((hatch.t -= dt) > 0) return;
    const { f } = hatch;
    hatch = null;
    foes = foes.filter((o) => o !== f);
    const [dx, dy] = [heroX + 6 - f.x, HERO_Y - f.y];
    const far = Math.hypot(dx, dy) || 1;
    divers.push({
      x: f.x + 1,
      y: f.y + 2,
      w: 20,
      h: 18,
      vx: (dx / far) * DIVE_SPEED,
      vy: (dy / far) * DIVE_SPEED,
    });
    return playSound(500, 0.25, 'sawtooth', 150);
  }
  if (breath) {
    if (!breath.lit && !foes.includes(breath.f)) return (breath = null); // shot down while marking the strip
    breath.t += dt;
    if (breath.t < BREATH_WARN) return;
    if (!breath.lit) {
      breath.lit = true;
      playSound(110, 0.4, 'sawtooth', 60);
    }
    const inside = heroX + 26 > breath.x && heroX + 6 < breath.x + BREATH_W;
    if (inside && breathFloor() > HERO_Y && hurtTimer <= 0 && shield <= 0) return hurt();
    if (breath.t >= BREATH_WARN + BREATH_TIME) breath = null;
    return;
  }
  if (divers.length) return;
  drakeWait -= dt;
  if (drakeWait > 0 || fireballs.length) return; // first the shots already in flight end
  const move = nextDrake();
  if (!move) return;
  drakeWait = DRAKE_EVERY;
  drakeTurn = move === 'hatch' ? 'breath' : 'hatch';
  const ready = brood(move === 'hatch' ? 'dragonegg' : 'wyrmling');
  const f = ready[(Math.random() * ready.length) | 0];
  if (move === 'hatch') hatch = { f, t: HATCH_WARN };
  else breath = { f, x: clamp(heroX + 16 - BREATH_W / 2, 0, W - BREATH_W), t: 0 };
}

/** look: look of the enemy shot: 'fire', 'venom', 'blob' (venom that splits), 'rock' (sling stone), 'crag', 'plaster', 'soul' or 'bone'; force: how much it damages a barricade */
function throwFireball(x, y, vx = 0, vy = Math.min(190, 95 + wave * 8), look = 'fire', force = 1) {
  fireballs.push({ x, y, w: 6, h: 6, vx, vy, look, force });
}

function minionFire(dt) {
  fireTimer -= dt;
  if (foes.every((f) => f.drop)) return; // only the widow on her thread is left: she spits on her own
  if (
    slingTime() ||
    wallTime() ||
    barrageTime() ||
    golemTime() ||
    mimicTime() ||
    drakeTime() ||
    fireTimer > 0 ||
    fireballs.length >= Math.min(7, 2 + (wave >> 1))
  )
    return;
  fireTimer = FIRE_EVERY[Math.min(wave, FIRE_EVERY.length) - 1] * (0.75 + Math.random() * 0.5);
  // the lowest monster of each column; usually one of those closest to the ranger shoots
  const low = Object.values(
    foes.reduce((m, f) => {
      if (f.drop) return m; // whoever hangs from the thread spits on its own
      const c = Math.round(f.x);
      if (!m[c] || f.y > m[c].y) m[c] = f;
      return m;
    }, {}),
  );
  if (!low.length) return; // the only one left hangs from the thread
  low.sort((a, b) => Math.abs(a.x - heroX - 5) - Math.abs(b.x - heroX - 5));
  const f = low[(Math.random() * (Math.random() < 0.7 ? Math.min(3, low.length) : low.length)) | 0];
  const x = f.x + 8;
  const y = f.y + 22;
  const vy = Math.min(190, 95 + wave * 8);
  const aim = Math.random() < Math.min(0.75, (wave - 1) * 0.12);
  throwFireball(
    x,
    y,
    aim ? Math.max(-0.55, Math.min(0.55, (target(y, vy) - x - 3) / Math.max(60, HERO_Y - y))) * vy : 0,
    vy,
  );
  playSound(220, 0.06, 'sawtooth', 110);
}
