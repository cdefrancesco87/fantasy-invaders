// Fantasy Invaders: what all the bosses have in common
//
// Each boss has its own file, which ends with its sheet (grizzakBoss, vessaraBoss...). roster.js lines them up;
// here and in the rest of the game the sheet is always asked, never "is it boss so-and-so?".

const BOSS_EVERY = 3; // two waves, then a boss

// Units per second: a third of the monsters' average descent at the start of the game (about 2.1). Only Vessara comes down.
// The others stand on the walkway, the walls, the gallery or the ledge of their backdrop
const BOSS_DESCENT = 0.7;

// Bosses' minions
const IMP_SPEED = 46;

let imps = [];

const isBossWave = () => wave % BOSS_EVERY === 0;

/** Normal waves already passed: decides backdrop and music */
const plainWaves = () => wave - 1 - Math.floor(wave / BOSS_EVERY);

/** What every boss needs; its enter adds the rest */
function makeBoss() {
  const tier = wave / BOSS_EVERY - 1;
  const { w, y, hp } = BOSSES[tier];
  return {
    tier,
    x: (W - w) / 2,
    y,
    base: y,
    w,
    h: w - 2,
    hp,
    max: hp,
    act: '', // the current pose
    clock: 0, // seconds in the current pose
    move: '', // the move under way
    last: '', // the last move
    opened: {}, // moves that have already debuted at their threshold
    walked: 0,
    volley: [], // blades still to be thrown
    reach: 0, // how far it has come down below its height
    guards: [], // who shields it
  };
}

/** The sheet of the boss on the field */
const bossCard = () => BOSSES[boss.tier];

function moveBoss(dt) {
  if (isDying() && hasFinale()) return moveFinale(dt);
  bossCard().move(dt);
}

function act(next) {
  boss.act = next;
  boss.clock = 0;
  if (next !== 'throw' && next !== 'burst') boss.volley = []; // interrupted: the remaining blades do not come out
  if (next !== 'steal' && next !== 'return') boss.reach = 0;
}

// ----- When it can be hit -----

/** After the last hit the scene goes on by itself: nobody can wound anybody */
const isDying = () => boss?.act === 'dying';

/** It is entering the scene, or fading out: the ranger cannot attack */
const entering = () => Boolean(boss) && (isDying() || bossCard().entrance.includes(boss.act));

/** The boss's music waits for it to show itself */
const bossSilent = () => entering() && boss.act !== 'reveal';

/** It is not on the field: vanished, or above the screen */
const absent = () => Boolean(bossCard().absent?.includes(boss.act));

/** It cannot be hit while it enters the scene, is absent, or is in a pose that protects it */
const untouchable = () =>
  entering() || absent() || Boolean(bossCard().immune?.includes(boss.act)) || Boolean(bossCard().veiled?.());

/** Does the arrow stop on something of its own before reaching it? */
const stopsArrow = (shot) =>
  Boolean(boss) && (hitGuard(shot) || bossCard().arrowStops.some((stop) => stop(shot)));

/** Did our explosive touch it or something of its own? */
const stopsBomb = (box) =>
  Boolean(boss) &&
  ((!absent() && hit(box, boss)) || Boolean(guardAt(box)) || bossCard().bombStops.some((at) => at(box)));

/** The blast, if close enough, takes the usual hits off the boss */
function blastBody(near) {
  if (near(boss)) damageBoss(BOMB_DMG);
}

// ----- Only dodging: for a few seconds there is nothing to hit (Claudio, 2026-12-31) -----

const DODGE_NOTE = 1.6; // how long "Dodge!" stays on the screen
let dodgeNote = 0;

/** The ranger lowers the crossbow: he can only dodge */
const disarmed = () => Boolean(boss) && Boolean(bossCard().disarms?.includes(boss.act));

/** The arrows in flight vanish without costing the combo; an explosive just fired comes back */
function startDodging() {
  shots = [];
  if (bomb) charge = BOMB_HITS;
  bomb = null;
  dodgeNote = DODGE_NOTE;
}

/** The arrow bounces off what protects the boss: it does not wound, but the combo is not lost */
function bounceArrow(shot) {
  shot.dead = shot.hit = 1;
  boom(shot.x + 3, shot.y, '#e9e4ee');
  playSound(1500, 0.07, 'triangle', 2200);
  return true;
}

// ----- Health and choice of moves -----

/** The chance behind its choices: tests freeze it */
// eslint-disable-next-line prefer-const -- the tests replace it
let roll = () => Math.random();

const life = () => boss.hp / boss.max;

/** From half health down: bouncing blades, shorter pauses, quicker dodges */
const secondPhase = () => life() <= 0.5;
const desperate = () => life() <= 0.25;

/** Draws a move according to the weights of the table */
function weighted(table) {
  const moves = Object.entries(table).filter(([, weight]) => weight);
  let left = roll() * moves.reduce((sum, [, weight]) => sum + weight, 0);
  return (moves.find(([, weight]) => (left -= weight) < 0) || moves[0])[0];
}

/** The boss picks the move with its own rules; own: those of the boss the pose comes from, if the sheet has none of its own */
const chooseMove = (own) => (bossCard().choose || own)();

// ----- Position and aim -----

const bossCenter = () => boss.x + boss.w / 2;
const aroundPoint = ({ x, y }, size) => ({ x: x - size / 2, y: y - size / 2, w: size, h: size });

const heroBox = () => ({ x: heroX + 6, y: HERO_Y + 2, w: 20, h: 22 });
const vulnerable = () => hurtTimer <= 0 && shield <= 0;

/** Moves sideways, bouncing off the edges */
function slide(step) {
  boss.x += step;
  const edge = boss.x < 4 ? 1 : boss.x > W - boss.w - 4 ? -1 : 0;
  if (!edge) return;
  boss.x = clamp(boss.x, 4, W - boss.w - 4);
  direction = edge;
}

const KNIFE_LEAD = 0.7; // how much it leads the ranger's movement

/** Where to shoot to hit the ranger: where he is going counts, not only where he is */
function aimAt(x, y, speed) {
  const height = Math.max(60, HERO_Y - y);
  const ahead = heroSpeed * KNIFE_LEAD * (height / speed);
  return (clamp(heroX + 16 + ahead, 16, W - 16) - x - 3) / height;
}

let quake = 0; // seconds of shaking still to be seen

function rumble(seconds, force = 0.8) {
  quake = Math.max(quake, seconds);
  playThud(force);
}

/** True only in the frame in which the pose passes that moment */
const passes = (was, at) => was < at && boss.clock >= at;

// ----- Who shields it: Grizzak's minions, Vessara's spiders -----

/** When it vanishes, the shield goes with it */
const hiddenAway = () => ['vanish', 'hide', 'appear'].includes(boss.act);

/** Vessara's spiders come from a point (from); the minions are already in place */
function guardBox({ dx, dy, from, t }) {
  const x = clamp(boss.x + boss.w / 2 + dx - 11, 0, W - 22);
  const y = dy === undefined ? boss.y + boss.h - 4 : boss.y + boss.h / 2 + dy - 11;
  const k = from ? Math.min(1, t / SHIELD_CLIMB) : 1;
  return { x: k < 1 ? from.x + (x - from.x) * k : x, y: k < 1 ? from.y + (y - from.y) * k : y, w: 22, h: 22 };
}

/** The minion or shield spider touched by box, if any */
const guardAt = (box) =>
  boss && !hiddenAway() ? boss.guards.find((guard) => hit(box, guardBox(guard))) : undefined;

/** Does the arrow end on a minion? He dies and the boss is safe */
function hitGuard(shot) {
  const guard = guardAt(shot);
  if (!guard) return false;
  const at = guardBox(guard);
  boss.guards = boss.guards.filter((o) => o !== guard);
  shot.dead = 1;
  good(shot, FOE_POINTS);
  boom(at.x + 11, at.y + 11, '#ffd23f');
  playSound(220, 0.12, 'square', 60);
  return true;
}

// ----- Bosses' minions: Vessara's spiders -----

function moveImps(dt) {
  for (const imp of imps) {
    const { speed = IMP_SPEED } = imp;
    const drift = speed * 0.74; // how far it moves sideways to follow the ranger
    imp.vy = Math.min(speed, imp.vy + 160 * dt);
    if (imp.vy >= speed) {
      imp.vx += (clamp((heroX + 5 - imp.x) * 0.8, -drift, drift) - imp.vx) * Math.min(1, dt * 2);
    }
    imp.x = clamp(imp.x + imp.vx * dt, 2, W - imp.w - 2);
    imp.y += imp.vy * dt;
    if (hurtTimer > 0 && shield <= 0) continue;
    if (!hit(imp, { x: heroX + 6, y: HERO_Y + 2, w: 20, h: 22 })) continue;
    imp.dead = true;
    boom(imp.x + 11, imp.y + 11, '#8fe3ff');
    if (shield <= 0) hurt();
  }
  imps = imps.filter((imp) => !imp.dead && imp.y < H);
}
