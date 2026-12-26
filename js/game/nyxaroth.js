// Nyxaroth, the Wing of Night: the black dragon, the last boss. The only one in armour, which breaks piece by piece.
// First he sits on a column; without armour he takes off, and at the end the crater goes dark

const NYXAROTH = 7; // its place in BOSSES

const PERCH_Y = 52; // height of the drawing's origin when he sits; everything of his is measured from there
const NYX_BODY = 76; // from the origin to the top of the hittable body
const NYX_HALF = 26; // half the width of the body
const NYX_WINGSPAN = 104; // how far from the axis the wings can be hit
const FLIGHT_Y = 62;

// Entrance
const OMEN_TIME = 2.4; // the shadow of the wings crosses the field twice
const LANDING_TIME = 0.8;
const FOLD_TIME = 0.4;
const HOWL_TIME = 1.8;
const PROUD_TIME = 1;

// Armour
const ARMOUR = {
  chest: { hits: 10, dx: 0, dy: 104 },
  left: { hits: 8, dx: -30, dy: 100 },
  right: { hits: 8, dx: 30, dy: 100 },
  helm: { hits: 6, dx: 0, dy: 32 },
};
const PLATE_HALF = 17; // the breastplate's; beyond it the shoulders begin
const SHOULDER_REACH = 46;

// The wrath: he loses the armour and takes off. Nobody can strike
const WRATH_AT = 60; // hits left
const GLOOM_TIME = 0.8; // he looks at his bare chest
const ROAR_TIME = 1.8;
const STOKE_TIME = 0.9; // he draws in his breath
const BLAZE_TIME = 1.1; // the fire fills the screen
const PART_TIME = 0.95; // and opens from the centre

const NIGHT_AT = 30; // hits left when the crater goes dark
const NIGHT_FALL = 1.2;
const FLARE_TIME = 2; // the explosive arrow lights everything up

const SPIT_SHOTS = [0.45, 0.85, 1.25];
const SPIT_TIME = 1.6;
const SPITFIRE_SPEED = 130;
const BURN_TIME = 1.5; // the ground burns where a fireball lands
const BURN_W = 24;

const INHALE_TIME = 1.2;
const SWEEP_REACH = 0.75; // of the field
const SWEEP_SPEED = 100;
const SWEEP_FAST = 120; // in flight
const FLAME_W = 28; // the column of fire on the ground

const CLAW_JETS = [0.3, 0.8, 1.3];
const CLAW_TIME = 1.7;
const GEYSER_WARN = 0.9;
const GEYSER_TIME = 0.5;
const GEYSER_W = 28;

const GUST_WARN = 0.5; // the wings open wide before the wind blows
const GUST_TIME = 2.5;
const GUST_PUSH = 60; // on the ranger
const GUST_BEND = 130; // on his arrows
const GUST_EVERY = 0.28;

const SOAR_TIME = 0.7;
const STOOP_WARN = 1; // his shadow on the ground
const STOOP_LOCK = 0.35; // it follows the ranger only at the start
const SWOOP_TIME = 0.6;
const SWOOP_LOW = 176; // height of the origin at the lowest point
const SWOOP_RUN = 170; // how far to the sides it starts and ends
const SWOOP_REACH = 32;
const GLIDE_TIME = 1.5;

/** Weight of each move by hits left. Phase one has a single row */
const PERCH_TABLE = { spit: 40, inhale: 30, claw: 30 };
const FLIGHT_TABLE = { spit: 30, inhale: 25, gust: 20, climb: 25 };
const NIGHT_TABLE = { spit: 30, inhale: 30, gust: 15, climb: 25 };

const inNight = () => boss.flying && boss.hp <= NIGHT_AT;
const nyxPause = () => (!boss.flying ? 1 : inNight() ? 0.5 : 0.7);

/** The drawing's origin: x is its axis */
const nyxOrigin = () => ({ x: bossCenter(), y: boss.y - NYX_BODY });

/** He leans his head out over his chest: only then the arrows reach it */
const headLow = () => !boss.flying && ['spit', 'inhale', 'sweep'].includes(boss.act);

/** Belly and throat glow: arrows on the bare chest count double */
const throatLit = () => ['inhale', 'sweep'].includes(boss.act);

function nyxMouth() {
  const { x, y } = nyxOrigin();
  return { x: x + (boss.gaze || 0) * 11, y: y + (headLow() ? 100 : 74) };
}

function enterNyxaroth() {
  bannerTimer = 0; // the announcement comes after the roar
  quake = 0;
  const plates = Object.entries(ARMOUR).map(([name, { hits }]) => [
    name,
    { name, hp: hits, max: hits, at: null },
  ]);
  Object.assign(boss, {
    h: 68,
    armour: Object.fromEntries(plates),
    flying: false,
    ruin: null, // seconds since the column began to collapse
    path: 0, // where he is along the figure eight
    spread: 0, // how wide the eight is: it opens after the take-off
    from: null, // where the glide starts from
    gaze: 0, // -1 left, 1 right
    side: 1, // from which edge the breath or the dive starts
    sweep: 0, // how far the flame has gone
    scorched: null, // the barricade that is stopping the flame
    burning: [], // { x, t }
    geysers: [], // { x, t }
    wind: 1,
    mark: 0, // where he swoops
    night: 0, // from 0 to 1
    flare: 0,
    debuts: ['gust', 'climb'],
  });
  act('omen');
}

function moveNyxaroth(dt) {
  const was = boss.clock;
  boss.hurt -= dt;
  boss.clock += dt;
  quake -= dt;
  boss.flare -= dt;
  if (boss.ruin !== null) boss.ruin += dt;
  for (const plate of Object.values(boss.armour)) if (plate.at !== null) plate.at += dt;
  boss.night = clamp(boss.night + (inNight() ? dt : -dt) / NIGHT_FALL, 0, 1);
  if (NYX_SCENES[boss.act]) return NYX_SCENES[boss.act](was, dt);
  moveBurning(dt);
  moveGeysers(dt);
  NYX_ACTS[boss.act](was, dt);
}

// ----- What happens by itself: entrance and wrath -----

const NYX_SCENES = {
  omen(was) {
    for (const at of [0.1, 1.3]) if (passes(was, at)) playSound(90, 0.9, 'sawtooth', 45);
    if (boss.clock >= OMEN_TIME) act('land');
  },
  land() {
    const k = Math.min(1, boss.clock / LANDING_TIME);
    boss.y = boss.base - 260 * (1 - k) ** 2;
    if (k < 1) return;
    act('fold');
    rumble(0.3, 1);
  },
  fold() {
    if (boss.clock < FOLD_TIME) return;
    act('howl');
    playDragonRoar();
  },
  howl() {
    if (boss.clock > 0.15 && boss.clock < HOWL_TIME - 0.2) quake = 0.05;
    if (boss.clock < HOWL_TIME) return;
    act('reveal');
    bannerTimer = 1.8;
    flash = 0.2;
  },
  reveal() {
    if (boss.clock >= PROUD_TIME) act('rest');
  },
  gloom() {
    if (boss.clock < GLOOM_TIME) return;
    act('rage');
    playDragonRoar();
  },
  rage() {
    if (boss.clock > 0.12 && boss.clock < ROAR_TIME - 0.15) quake = 0.05;
    if (boss.clock < ROAR_TIME) return;
    act('kindle');
    playSound(110, STOKE_TIME, 'sawtooth', 520);
  },
  kindle() {
    if (boss.clock < STOKE_TIME) return;
    act('blaze');
    playBlaze();
  },
  blaze(was) {
    quake = 0.05;
    for (let i = 0; i < 6; i++) if (passes(was, i * 0.18)) playThud(0.9 - i * 0.1);
    if (boss.clock < BLAZE_TIME) return;
    boss.flying = true; // behind the fire he has taken off
    boss.ruin = 0;
    act('part');
  },
  part(was, dt) {
    for (const at of [0.2, 0.45, 0.7]) if (passes(was, at)) rumble(0.15, 0.8);
    fly(dt);
    if (boss.clock >= PART_TIME) act('rest');
  },
};

// ----- Moves -----

const NYX_ACTS = {
  rest(was, dt) {
    if (boss.flying) fly(dt);
    boss.gaze = 0;
    if (boss.clock >= nyxPause()) startNyxMove(chooseMove(pickNyxMove));
  },
  /** Three fireballs in a row; the ground burns where they land */
  spit(was, dt) {
    if (boss.flying) fly(dt);
    const lean = heroX + 16 - bossCenter();
    boss.gaze = Math.abs(lean) < 30 ? 0 : Math.sign(lean);
    for (const at of SPIT_SHOTS) if (passes(was, at)) spitFire();
    if (boss.clock >= SPIT_TIME) act('rest');
  },
  inhale(was, dt) {
    if (boss.flying) fly(dt * 0.5);
    if (boss.clock < INHALE_TIME) return;
    act('sweep');
    playBlaze();
  },
  sweep(was, dt) {
    if (boss.flying) fly(dt * 0.5);
    boss.sweep += (boss.flying ? SWEEP_FAST : SWEEP_SPEED) * dt;
    burnWithBreath();
    if (boss.sweep < W * SWEEP_REACH) return;
    leaveScorched();
    act('rest');
  },
  /** He strikes the column: three jets of lava, each where the ranger is */
  claw(was) {
    for (const at of CLAW_JETS) {
      if (!passes(was, at)) continue;
      boss.geysers.push({ x: heroX + 16, t: 0 });
      rumble(0.12, 0.7);
    }
    if (boss.clock >= CLAW_TIME) act('rest');
  },
  gust(was, dt) {
    fly(dt * 0.4);
    const since = boss.clock - GUST_WARN;
    if (since < 0) return;
    blow(dt);
    if (Math.floor(since / GUST_EVERY) !== Math.floor((was - GUST_WARN) / GUST_EVERY)) dropEmber();
    if (passes(was, GUST_WARN) || passes(was, GUST_WARN + 1.2)) playSound(700, 1.2, 'triangle', 180);
    if (since >= GUST_TIME) act('rest');
  },
  /** Off the screen, upward */
  climb(was, dt) {
    boss.y -= (240 + 900 * boss.clock) * dt;
    if (boss.clock < SOAR_TIME) return;
    act('stoop');
    boss.mark = heroX + 16;
    playSound(1200, STOOP_WARN, 'triangle', 300);
  },
  stoop() {
    if (boss.clock < STOOP_LOCK) boss.mark = heroX + 16;
    if (boss.clock < STOOP_WARN) return;
    boss.side = boss.mark < W / 2 ? 1 : -1; // it comes down from the nearer edge
    act('swoop');
    playSound(700, SWOOP_TIME, 'sawtooth', 90);
  },
  swoop(was) {
    const k = Math.min(1, boss.clock / SWOOP_TIME);
    placeNyx(boss.mark + boss.side * SWOOP_RUN * (k * 2 - 1), SWOOP_LOW - 330 * Math.abs(k * 2 - 1) ** 1.6);
    if (passes(was, SWOOP_TIME / 2)) landSwoop();
    if (k < 1) return;
    boss.from = nyxOrigin();
    act('glide');
  },
  /** He climbs back without attacking: the moment to hit him */
  glide(was, dt) {
    fly(dt);
    if (boss.clock < GLIDE_TIME) return;
    boss.from = null;
    act('rest');
  },
};

function placeNyx(x, y) {
  boss.x = x - boss.w / 2;
  boss.y = y + NYX_BODY;
}

/** Along a wide figure eight; after a swoop he joins it again little by little */
function fly(dt) {
  boss.path += dt;
  boss.spread = Math.min(1, boss.spread + dt);
  const home = {
    x: W / 2 + 96 * boss.spread * Math.sin(boss.path * 0.85),
    y: FLIGHT_Y + 8 * boss.spread * Math.sin(boss.path * 1.7),
  };
  if (!boss.from) return placeNyx(home.x, home.y);
  const k = Math.min(1, boss.clock / GLIDE_TIME);
  const ease = k * k * (3 - 2 * k);
  placeNyx(boss.from.x + (home.x - boss.from.x) * ease, boss.from.y + (home.y - boss.from.y) * ease);
}

/** Never the same move twice in a row, except the fireballs; wind and dive debut right after the take-off */
function pickNyxMove() {
  if (boss.flying && boss.debuts.length) return boss.debuts.shift();
  const table = { ...(!boss.flying ? PERCH_TABLE : inNight() ? NIGHT_TABLE : FLIGHT_TABLE) };
  if (boss.last !== 'spit') delete table[boss.last];
  return weighted(table);
}

function startNyxMove(move) {
  boss.move = boss.last = move;
  act(move);
  if (move === 'inhale') {
    boss.side = roll() < 0.5 ? -1 : 1;
    boss.gaze = boss.side;
    boss.sweep = 0;
    boss.scorched = null;
    playSound(90, INHALE_TIME, 'sawtooth', 420);
  } else if (move === 'gust') {
    boss.wind = roll() < 0.5 ? -1 : 1;
  } else if (move === 'climb') {
    playSound(200, SOAR_TIME, 'sawtooth', 700);
  }
}

// ----- Fireballs -----

function spitFire() {
  const { x, y } = nyxMouth();
  throwFireball(
    x - 3,
    y,
    aimAt(x - 3, y, SPITFIRE_SPEED) * SPITFIRE_SPEED,
    SPITFIRE_SPEED,
    'fire',
    BOSS_FORCE,
  );
  fireballs[fireballs.length - 1].burns = true;
  playPuff();
}

/** The fireballs that reach the ground leave it burning */
function moveBurning(dt) {
  for (const ball of fireballs) {
    if (!ball.burns || ball.dead || ball.y < HERO_Y + 20) continue;
    ball.dead = 1;
    boss.burning.push({ x: ball.x + 3, t: 0 });
    playPuff();
  }
  for (const fire of boss.burning) {
    fire.t += dt;
    if (vulnerable() && hit(heroBox(), { x: fire.x - BURN_W / 2, y: HERO_Y, w: BURN_W, h: 30 })) hurt();
  }
  boss.burning = boss.burning.filter((fire) => fire.t < BURN_TIME);
}

// ----- Breath -----

/** Where the flame touches the ground */
const flameGround = () => (boss.side < 0 ? boss.sweep : W - boss.sweep);

/** Its axis at that height: it comes down slanting from the mouth */
function flameAt(y) {
  const mouth = nyxMouth();
  return mouth.x + (flameGround() - mouth.x) * clamp((y - mouth.y) / (HERO_Y + 26 - mouth.y), 0, 1);
}

/** The standing barricade that stops it now, if any */
const flameWall = () => {
  const x = flameAt(WALL_Y);
  return walls.find((wall) => wall.hp > 0 && x > wall.x - 6 && x < wall.x + wall.w + 6);
};

/** It gives way only once the flame has gone past: until then it shelters */
function leaveScorched() {
  if (boss.scorched) damageWall(boss.scorched, BOSS_FORCE);
  boss.scorched = null;
}

function burnWithBreath() {
  const wall = flameWall();
  if (wall !== boss.scorched) leaveScorched();
  if (wall) boss.scorched = wall;
  else if (
    vulnerable() &&
    hit(heroBox(), { x: flameAt(HERO_Y + 12) - FLAME_W / 2, y: HERO_Y, w: FLAME_W, h: 30 })
  )
    hurt();
}

// ----- Geysers -----

function moveGeysers(dt) {
  for (const jet of boss.geysers) {
    const before = jet.t;
    jet.t += dt;
    if (before < GEYSER_WARN && jet.t >= GEYSER_WARN) playSound(90, 0.4, 'sawtooth', 380);
    if (jet.t < GEYSER_WARN || !vulnerable()) continue;
    if (hit(heroBox(), { x: jet.x - GEYSER_W / 2, y: HERO_Y - 40, w: GEYSER_W, h: 70 })) hurt();
  }
  boss.geysers = boss.geysers.filter((jet) => jet.t < GEYSER_WARN + GEYSER_TIME);
}

// ----- Wind -----

/** It pushes the ranger, without counting as his own step, and bends his arrows */
function blow(dt) {
  const to = clamp(heroX + boss.wind * GUST_PUSH * dt, 0, W - 32);
  lastHeroX += to - heroX;
  heroX = to;
  for (const shot of shots) shot.vx = (shot.vx || 0) + boss.wind * GUST_BEND * dt;
}

function dropEmber() {
  const x = Math.random() * (W + 80) - 40 - boss.wind * 70;
  throwFireball(x, -8, boss.wind * 45, 115, 'ember', 0.5);
}

// ----- Dive -----

/** The lowest point: it wounds and brings down what it touches */
function landSwoop() {
  const box = { x: boss.mark - SWOOP_REACH, y: WALL_Y - 10, w: SWOOP_REACH * 2, h: HERO_Y + 30 - WALL_Y };
  for (const wall of walls) if (hit(box, wall)) damageWall(wall, WALL_HP);
  rumble(0.3, 1);
  if (vulnerable() && hit(box, heroBox())) hurt();
}

// ----- Armour -----

const armourLeft = () => Object.values(boss.armour).filter((plate) => plate.hp > 0);

/** Which part of him that box touches: chest, left, right, helm, body or wing */
function nyxPart(box) {
  if (absent()) return null;
  const { x, y } = nyxOrigin();
  const middle = box.x + box.w / 2 - x;
  const inside = (reach, top, bottom) =>
    Math.abs(middle) < reach + box.w / 2 && box.y < y + bottom && box.y + box.h > y + top;
  if (boss.flying) {
    if (inside(NYX_HALF, 40, 190)) return 'body';
    return inside(NYX_WINGSPAN, 30, 112) ? 'wing' : null;
  }
  if (headLow() && inside(15, 60, 150)) return 'helm';
  if (inside(PLATE_HALF, 60, 144)) return 'chest';
  if (inside(SHOULDER_REACH, 74, 148)) return middle < 0 ? 'left' : 'right';
  return null; // the folded wings are behind: the arrows pass
}

/** The arrow ends on a piece of armour, or on what it no longer covers */
function hitNyxaroth(shot) {
  if (entering()) return false;
  const part = nyxPart(shot);
  if (!part) return false;
  const plate = boss.armour[part];
  if (!plate || plate.hp <= 0) {
    hitBoss(shot);
    return true;
  }
  shot.dead = 1;
  good(shot, 0);
  boom(shot.x + 3, shot.y, '#aab5d2');
  playSound(1100, 0.06, 'square', 420);
  hurtPlate(plate, shot.pow);
  return true;
}

/** The armour takes the hit, not him */
function hurtPlate(plate, damage) {
  if (untouchable() || plate.hp <= 0) return;
  boss.hurt = 0.1;
  plate.hp -= damage;
  if (plate.hp > 0) return;
  breakPlate(plate);
  if (!armourLeft().length) startWrath();
}

function breakPlate(plate) {
  const { dx, dy } = ARMOUR[plate.name];
  const { x, y } = nyxOrigin();
  plate.hp = 0;
  plate.at = 0;
  boom(x + dx, y + dy, '#f6d460');
  boom(x + dx, y + dy, '#aab5d2');
  rumble(0.2, 0.9);
  playSound(900, 0.45, 'square', 90);
}

/** What is left of the armour crumbles, and everything on the field stops */
function startWrath() {
  if (boss.flying || entering()) return;
  armourLeft().forEach(breakPlate);
  shots = [];
  fireballs = [];
  bomb = null;
  Object.assign(boss, { burning: [], geysers: [], scorched: null, gaze: 0 });
  act('gloom');
}

/** Half on the wings, double on the chest while he charges the breath */
function nyxForce(shot) {
  if (nyxPart(shot) === 'wing') return 0.5;
  return throatLit() && Math.abs(shot.x + shot.w / 2 - bossCenter()) < PLATE_HALF ? 2 : 1;
}

/** Our explosive: four hits to the piece it touched, or to him where he is bare */
function blastNyxaroth(near, box) {
  const plate = boss.armour[nyxPart(box)];
  if (plate?.hp > 0) hurtPlate(plate, BOMB_DMG);
  else if (nyxPart(box) || near(boss)) damageBoss(BOMB_DMG);
}

// ----- The sheet -----

const nyxarothBoss = {
  w: NYX_HALF * 2,
  hp: 90,
  y: PERCH_Y + NYX_BODY,
  song: 'king',
  enter: enterNyxaroth,
  move: moveNyxaroth,
  entrance: ['omen', 'land', 'fold', 'howl', 'reveal', 'gloom', 'rage', 'kindle', 'blaze', 'part'],
  absent: ['stoop'],
  arrowStops: [hitNyxaroth],
  bombStops: [nyxPart],
  force: nyxForce,
  blast: () => (boss.flare = FLARE_TIME),
  blastHit: blastNyxaroth,
  onHit: () => !boss.flying && boss.hp <= WRATH_AT && startWrath(),
};
