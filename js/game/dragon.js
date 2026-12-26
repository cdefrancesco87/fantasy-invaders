// The Black Dragon, a placeholder: it will be Nyxaroth. Fire breath, dives, fury

// Dive toward the ranger
const DIVE_TIME = 1.8; // seconds between going down and coming back
const DIVE_REACH = 14; // how far the lowest point goes past the ranger's head

const DRAGON_SPEED = 42;
const DRAGON_EVERY = 1.5; // seconds between two attacks

function enterDragon() {
  Object.assign(boss, {
    v: DRAGON_SPEED,
    t: 1.8, // seconds to the next attack
    n: 0, // attacks already made
    burst: 0, // shots left in the burst
    bt: 0,
  });
  act('fly');
}

function moveDragon(dt) {
  // When diving it heads for where the ranger was; otherwise it goes from one side to the other
  const speed = boss.dive === null ? boss.v * direction : boss.dive < DIVE_TIME / 2 ? boss.diveSpeed : 0;
  boss.x += speed * dt;
  const edge = boss.x < 4 ? 1 : boss.x > W - boss.w - 4 ? -1 : 0;
  if (edge) {
    boss.x = clamp(boss.x, 4, W - boss.w - 4);
    direction = edge;
  }
  // The cruising height comes down slowly; the dive is a there-and-back above it
  boss.base += BOSS_DESCENT * dt;
  boss.hurt -= dt;
  if (boss.dive !== null) {
    boss.dive += dt;
    if (boss.dive >= DIVE_TIME) boss.dive = null;
  }
  boss.y =
    boss.base +
    (boss.dive === null
      ? 0
      : Math.sin((boss.dive / DIVE_TIME) * Math.PI) * (HERO_Y + DIVE_REACH - boss.h - boss.base));
  if (boss.dive !== null) return hitByDragon();
  boss.t -= dt;
  dragonFire(dt);
}

/** The dive wounds if it runs over the ranger */
function hitByDragon() {
  if (hurtTimer > 0 || shield > 0) return;
  if (hit(boss, { x: heroX + 8, y: HERO_Y + 4, w: 16, h: 20 })) hurt();
}

function startDive() {
  boss.dive = 0;
  // Halfway through the dive, at the lowest point, it is above the ranger
  boss.diveSpeed = (heroX + 16 - boss.x - boss.w / 2) / (DIVE_TIME / 2);
  playSound(700, 0.6, 'sawtooth', 90);
}

/** 1 fire breath, 2 dives, 3 fury */
const dragonPhase = () => (boss.hp > (boss.max * 2) / 3 ? 1 : boss.hp > boss.max / 3 ? 2 : 3);

const dragonMouth = () => [boss.x + boss.w / 2 - 3, boss.y + boss.h - 8];

function dragonFire(dt) {
  const [x, y] = dragonMouth();
  if (boss.burst > 0) {
    boss.bt -= dt;
    if (boss.bt <= 0) {
      boss.bt = 0.14;
      boss.burst--;
      aimed(x, y, 170);
      playSound(300, 0.07, 'sawtooth', 120);
    }
  }
  if (boss.t > 0) return;
  boss.t = DRAGON_EVERY;
  playSound(150, 0.2, 'sawtooth', 70);
  dragonAttack(boss.n++, x, y);
}

/** Fireball toward where the ranger will be; off moves it sideways */
function aimed(x, y, speed, off = 0, look = 'fire') {
  throwFireball(x, y, ((target(y, speed) - x - 3) / Math.max(60, HERO_Y - y)) * speed + off, speed, look);
}

function startBurst(count) {
  boss.burst = count;
  boss.bt = 0;
}

/** The fan: its normal shot */
const fan = (x, y, speed, spread, look) =>
  spread.forEach((vx) => throwFireball(x, y, vx, speed, look, BOSS_FORCE));

// ----- Attacks -----

function dragonAttack(k, x, y) {
  const phase = dragonPhase();
  if (phase === 3) boss.t *= 0.7;
  if (phase > 1 && k % 3 === 2) return startDive();
  if (k % 2) startBurst(phase === 1 ? 4 : 6);
  else fan(x, y, 105, [-90, -60, -30, 0, 30, 60, 90]);
  if (phase === 3) for (const off of [-60, 60]) aimed(x, y, 130, off);
}

// ----- The sheet -----

const dragonBoss = {
  w: 92,
  hp: 90,
  y: 66,
  song: 'king',
  enter: enterDragon,
  move: moveDragon,
  entrance: [],
  arrowStops: [],
  bombStops: [],
  defeat: () => killBoss(),
};
