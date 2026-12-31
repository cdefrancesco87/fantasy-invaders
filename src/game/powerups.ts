// Fantasy Invaders: bonuses, bomb and damage to the bosses

// Quiver: for a few seconds every shot is three arrows in a fan
const POWER_TIME = 10;
const TRIPLE_SPREAD = 55;
const TRIPLE_POW = 0.5; // each of the three arrows wounds half as much (Claudio, 2026-12-31)
const TRIPLE_CHANCE = 0.012;

// Rune: magic shield
const SHIELD_TIME = 8;
const SHIELD_CHANCE = 0.012;

// Stone: rebuilds all the barricades at once
const WALLS_CHANCE = 0.012;

// Bonus drops, with a minimum pause between two of the same kind
const DROP_SPEED = 35;
const DROP_SWAY = 18;
const DROP_SLIDE = 160; // how fast it goes from the monster to its gap
const DROP_MARGIN = 4; // room between a bonus and the barricade
const DROP_PAUSE = 25;

// Bomb: it charges with the hits on target
const BOMB_HITS = 30;
const BOMB_RADIUS = 70;
const BOMB_DMG = 4; // to the bosses: little, so it does not skip their phases

// End-of-wave points
const HEART_POINTS = 100;
const FULL_POINTS = 500; // to whoever beats a boss with all hearts, instead of the heart

let power = 0;
let shield = 0;
let drops: PowerUp[] = [];
let dropWait: Record<PowerUpKind, number> = { triple: 0, shield: 0, walls: 0 };
let charge = 0;
let bomb: Bomb | null = null;
let flash = 0;
let bonus: BonusRow[] = []; // rows [name, points] shown at the end of the wave

/** The sheet of every kind of bonus. A fallen monster draws for them in this order */
const POWER_UPS: Readonly<Record<PowerUpKind, PowerUpSheet>> = {
  triple: {
    chance: TRIPLE_CHANCE,
    useful: () => power <= 0,
    collect: () => {
      power = POWER_TIME;
    },
  },
  shield: {
    chance: SHIELD_CHANCE,
    useful: () => shield <= 0,
    collect: () => {
      shield = SHIELD_TIME;
    },
  },
  walls: {
    chance: WALLS_CHANCE,
    useful: () => wallsWorn(),
    offered: () => wallsWorn(), // a boss does not even draw it with the barricades whole
    collect: () => buildWalls(),
  },
};
const POWER_KINDS = Object.keys(POWER_UPS) as PowerUpKind[]; // the keys of the table above

function drop(x: number, y: number, type: PowerUpKind = 'triple') {
  if (!POWER_UPS[type].useful() || dropWait[type] > 0 || drops.some((d) => d.type === type)) return;
  dropWait[type] = DROP_PAUSE;
  drops.push({ type, x: x - 9, t: 0, y, w: 18, h: 20 });
}

/** The gap between the barricades nearest to the bonus: it comes down in there, always in reach. middle: around where it sways */
function dropLane({ x, w }: Box) {
  const from = [2, ...WALL_X.map((left) => left + WALL_W + DROP_MARGIN)];
  const to = [...WALL_X.map((left) => left - DROP_MARGIN - w), W - 2 - w];
  const away = (i: number) => Math.abs(clamp(x, from[i], to[i]) - x);
  const i = from.map((_, k) => k).sort((a, b) => away(a) - away(b))[0];
  const sway = Math.min(DROP_SWAY, (to[i] - from[i]) / 2);
  return { middle: clamp(x, from[i] + sway, to[i] - sway), sway };
}

/** The bonuses a boss may leave */
const usefulDrops = () => POWER_KINDS.filter((kind) => POWER_UPS[kind].offered?.() ?? true);

/** A fallen monster may leave a bonus */
function lootFrom(x: number, y: number) {
  const kind = POWER_KINDS.find((k) => Math.random() < POWER_UPS[k].chance);
  if (kind) drop(x, y, kind);
}

function collect(d: PowerUp) {
  d.dead = true;
  POWER_UPS[d.type].collect();
  boom(d.x + 9, d.y + 10, '#ffd23f');
  playSound(500, 0.45, 'square', 1500);
}

// The bonuses slide into the nearest gap and come down slowly, swaying
function moveDrops(dt: number) {
  for (const d of drops) {
    d.t += dt;
    d.y += DROP_SPEED * dt;
    d.lane ??= dropLane(d);
    const goal = d.lane.middle + Math.sin(d.t * 2.5) * d.lane.sway;
    d.x += clamp(goal - d.x, -DROP_SLIDE * dt, DROP_SLIDE * dt);
    if (hit(d, { x: heroX, y: HERO_Y, w: 32, h: 28 })) collect(d);
  }
  drops = drops.filter((d) => !d.dead && d.y < H);
}

function fireBomb() {
  if (state !== 'play' || charge < BOMB_HITS || bomb || entering()) return;
  charge = 0;
  bomb = { x: heroX + 8, y: HERO_Y - 18, w: 16, h: 16 };
  playSound(200, 0.4, 'sawtooth', 700);
}

function explode() {
  const blast = bomb;
  if (!blast) return;
  const cx = blast.x + 8;
  const cy = blast.y + 8;
  const near: Near = (o) =>
    Math.hypot(Math.max(o.x - cx, 0, cx - o.x - o.w), Math.max(o.y - cy, 0, cy - o.y - o.h)) < BOMB_RADIUS;
  bomb = null;
  for (const f of [...foes, ...strays, ...imps].filter(near)) {
    score += FOE_POINTS * mult();
    boom(f.x + 11, f.y + 11, '#ffd23f');
  }
  foes = foes.filter((f) => !near(f));
  imps = imps.filter((imp) => !near(imp));
  strays = strays.filter((o) => !near(o));
  if (boss && !hiddenAway()) boss.guards = boss.guards.filter((guard) => !near(guardBox(guard)));
  blastPassers(near);
  if (boss) bossCard().blast?.(near, cx, cy);
  for (const b of fireballs) boom(b.x, b.y, '#ff8a1e');
  fireballs = [];
  for (let i = 0; i < 8; i++) {
    boom(cx + Math.cos(i * 0.8) * 40, cy + Math.sin(i * 0.8) * 40, i % 2 ? '#fff' : '#ff8a1e');
  }
  boom(cx, cy, '#ffd23f');
  flash = 0.3;
  playSound(90, 0.8, 'sawtooth', 30);
  if (boss) (bossCard().blastHit || blastBody)(near, blast);
}

/** At half health the boss drops a bonus. */
function damageBoss(damage: number) {
  if (untouchable()) return;
  const { beforeHit, onHit, defeat } = bossCard();
  beforeHit?.();
  const wasStrong = boss.hp > boss.max / 2;
  boss.hp -= damage;
  boss.hurt = 0.14;
  if (boss.hp <= 0) return (defeat || startFinale)();
  onHit?.(damage);
  if (wasStrong && boss.hp <= boss.max / 2) {
    drop(boss.x + boss.w / 2, boss.y + boss.h, pick(usefulDrops()));
  }
}

/** You get back at least to the starting hearts; whoever already has them gains one, and whoever is at the maximum gets points */
function healAfterBoss() {
  if (lives >= MAX_LIVES) {
    score += FULL_POINTS;
    bonus.push([tr('fullHearts'), `+${FULL_POINTS}`]);
    return;
  }
  const healed = Math.max(START_LIVES, lives + 1);
  bonus.push([tr('heartsBack'), `+${healed - lives} ♥`]);
  lives = healed;
}

/** quiet: the finale has already played, so no blast */
function killBoss(quiet = false) {
  score += 500 * mult();
  const h = lives * HEART_POINTS;
  score += h;
  bonus.push([tr('hearts', lives), `+${h}`]);
  healAfterBoss();
  if (!quiet) {
    boom(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ffd23f');
    boom(boss.x + boss.w / 2, boss.y + boss.h / 2, '#fff');
  }
  fireballs = [];
  for (const imp of imps) boom(imp.x + 11, imp.y + 11, '#ffd23f');
  imps = [];
  fallen = { tier: boss.tier, last: quiet ? boss : null };
  boss = NO_BOSS;
  passers = [];
  flash = quiet ? 0 : 0.35;
  playSound(400, 0.7, 'sawtooth', 1600);
}
