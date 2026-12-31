// Fantasy Invaders: speed, aim and volleys of the enemies

// The monsters and the moves of each zone are in js/game/hordes/, one file per boss: here is what they all share.

/** The sheet of the zone wave n belongs to, boss wave included */
const hordeOf = (n: number): HordeSheet => HORDES[Math.floor((n - 1) / BOSS_EVERY)];
const horde = () => hordeOf(wave);

/** From the top. The first wave of a zone lacks the farthest row */
function waveRows(n: number) {
  const { rows, opening = rows.slice(1) } = hordeOf(n);
  return n % BOSS_EVERY === 1 ? opening : rows;
}

/** Whoever has left the rows and comes down on its own: little slimes, boulders, wyrmlings. The wave does not end before they do */
let strays: Stray[] = [];

/** Back from the edge of the field, the other way */
function bounceStray(o: Stray) {
  if (o.x >= 0 && o.x <= W - o.w) return;
  o.x = clamp(o.x, 0, W - o.w);
  o.vx = -o.vx;
}

/** A stray ends against a barricade, which loses a stone, or on the ranger; burst: what else is seen on the barricade */
function crashStray(o: Stray, burst?: () => void) {
  const wall = standing(o);
  if (wall) {
    damageWall(wall, 1, o.x + o.w / 2);
    burst?.();
    o.dead = true;
  } else if (hit(o, heroBox()) && hurtTimer <= 0) {
    o.dead = true;
    if (shield <= 0) hurt();
  }
}

const keepStrays = () => {
  strays = strays.filter((o) => !o.dead && o.y < H);
};

/** The monsters of a kind that can still attack: at least room above the ranger */
const foesOf = (kind: FoeKind, room: number) => foes.filter((f) => f.kind === kind && f.y < HERO_Y - room);

/** Two moves that take turns: the one whose turn it is, or the other if someone is missing for that one */
const nextTurn = <Move extends string>(turn: Move, other: Move, can: Record<Move, boolean>): Move | null =>
  can[turn] ? turn : can[other] ? other : null;

function moveHorde(dt: number) {
  for (const move of horde().moves) if (foes.length) move(dt);
  horde().moveStrays?.(dt);
}

/** Are the guards keeping their shields up? */
const shielded = (f: Foe) => Boolean(horde().shielded?.(f));

/** Whoever is about to attack, as [who, seconds left, how long its warning lasts]; move: { f, t }, or null */
const warning = (move: FoeMove | null, total: number): FoeWarning[] =>
  move ? [[move.f, move.t, total]] : [];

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
function target(y: number, vy: number) {
  const lead = wave >= 5 ? Math.min(0.7, (wave - 4) * 0.12) : 0;
  return Math.max(16, Math.min(W - 16, heroX + 16 + (heroSpeed * lead * (HERO_Y - y)) / vy));
}

/**
 * The sheet of every kind of enemy shot (its drawing is in SHOT_LOOKS). Without a force it wears a barricade by 1,
 * unless whoever throws it says otherwise.
 */
const PROJECTILES: Readonly<Record<ProjectileKind, ProjectileSheet>> = {
  fire: {},
  knife: {},
  venom: {},
  blob: {}, // venom that splits in three
  acid: {},
  arrow: {},
  lance: {},
  plaster: {},
  soul: {},
  bone: {},
  crag: {},
  mask: {},
  dragonfire: { burns: true },
  cinder: { force: 0.5 },
  rock: { force: 0 }, // the sling stone
  shard: {},
  spike: { force: 0.5 },
  flamelet: { force: 0 },
  echo: { force: 0.5 },
  gem: { force: 0.5 }, // the crystal that breaks into shards
};

/** An enemy shot sets off from x, y */
function throwFireball(
  x: number,
  y: number,
  vx = 0,
  vy = Math.min(190, 95 + wave * 8),
  look: ProjectileKind = 'fire',
  force = PROJECTILES[look].force ?? 1,
) {
  const { burns } = PROJECTILES[look];
  fireballs.push({ x, y, w: 6, h: 6, vx, vy, look, force, ...(burns && { burns }) });
}

function minionFire(dt: number) {
  fireTimer -= dt;
  if (foes.every((f) => f.drop)) return; // only the widow on her thread is left: she spits on her own
  if (horde().busy?.() || fireTimer > 0 || fireballs.length >= Math.min(7, 2 + (wave >> 1))) return;
  fireTimer = FIRE_EVERY[Math.min(wave, FIRE_EVERY.length) - 1] * (0.75 + Math.random() * 0.5);
  // the lowest monster of each column; usually one of those closest to the ranger shoots
  const low = Object.values(
    foes.reduce<Record<number, Foe>>((m, f) => {
      if (f.drop) return m; // whoever hangs from the thread spits on its own
      const c = Math.round(f.x);
      if (!m[c] || f.y > m[c].y) m[c] = f;
      return m;
    }, {}),
  );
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
