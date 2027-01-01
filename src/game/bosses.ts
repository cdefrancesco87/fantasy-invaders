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

let imps: Imp[] = [];

const isBossWave = () => wave % BOSS_EVERY === 0;

/** Normal waves already passed: decides backdrop and music */
const plainWaves = () => wave - 1 - Math.floor(wave / BOSS_EVERY);

/** What every boss needs; the state of its sheet adds the rest */
function makeBoss(): Boss {
  const tier = wave / BOSS_EVERY - 1;
  const { w, y, hp } = BOSSES[tier];
  // the rest is added by the state of its sheet (enterBoss): until then this is only what every boss has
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
  } as Partial<Boss> as Boss;
}

/** The sheet of the boss on the field */
const bossCard = () => BOSSES[boss.tier];

/** After it there is nothing left to play */
const isLastBoss = (lord: Boss | null) => lord?.tier === BOSSES.length - 1;

/** It arrives on the field; the announcement and its music come later, when it shows itself (unveil) */
function enterBoss() {
  boss = makeBoss();
  Object.assign(boss, bossCard().state());
  bannerTimer = 0;
  quake = 0;
  bossCard().enter();
}

function moveBoss(dt: number) {
  if (isDying()) return moveFinale(dt);
  const was = boss.clock;
  boss.hurt -= dt;
  boss.clock += dt;
  bossCard().move(dt, was);
}

/** One frame of the pose under way; false if it is not in the table */
function playPose(table: PoseTable, dt: number, was: number) {
  const step = table[boss.act];
  if (!step) return false;
  step(dt, was);
  return true;
}

/** The same for the poses of the fight, where there must be one: without, the boss would stand still for ever */
function fightPose(table: PoseTable, dt: number, was: number) {
  if (!playPose(table, dt, was)) throw new Error(`${boss.act}: a pose without its step`);
}

/** End of the entrance: announcement, flash and, if there is one, its sound */
function unveil(...sound: [] | [from: number, seconds: number, wave: OscillatorType, to: number]) {
  act('reveal');
  bannerTimer = 1.8;
  flash = 0.2;
  if (sound.length) playSound(...sound);
}

function act(next: BossPose) {
  boss.act = next;
  boss.clock = 0;
  if (!VOLLEY_POSES.includes(next)) boss.volley = []; // interrupted: the remaining blades do not come out
  if (!REACH_POSES.includes(next)) boss.reach = 0;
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
const stopsArrow = (shot: Shot) =>
  Boolean(boss) && (hitGuard(shot) || bossCard().arrowStops.some((stop) => stop(shot)));

/** Did our explosive touch it or something of its own? */
const stopsBomb = (box: Box) =>
  Boolean(boss) &&
  ((!absent() && hit(box, boss)) || Boolean(guardAt(box)) || bossCard().bombStops.some((at) => at(box)));

/** The blast, if close enough, takes the usual hits off the boss */
function blastBody(near: Near) {
  if (near(boss)) damageBoss(BOMB_DMG);
}

// ----- Dodging: the boss strikes from where no arrow reaches it, then shows itself for a moment (Claudio, 2026-12-31) -----

const DODGE_NOTE = 1.6; // how long "Dodge!" stays on the screen
let dodgeNote = 0;

/** With nothing to aim at, an arrow that goes off the screen does not cost the combo */
const pardoned = () => Boolean(boss) && Boolean(bossCard().pardons?.includes(boss.act));

/** The arrow bounces off what protects the boss: it does not wound, but the combo is not lost */
function bounceArrow(shot: Shot) {
  shot.dead = shot.hit = true;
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
function weighted<Move extends string>(table: Weights<Move>): Move {
  // the entries of Weights<Move> are moves and their weight
  const moves = (Object.entries(table) as [Move, number][]).filter(([, weight]) => weight);
  let left = roll() * moves.reduce((sum, [, weight]) => sum + weight, 0);
  return (moves.find(([, weight]) => (left -= weight) < 0) || moves[0])[0];
}

/** The weights that apply to the health left: a copy, to be changed freely */
function weightsNow<Move extends string>(rows: readonly WeightRow<Move>[]) {
  const { above, ...weights } = rows.find((row) => life() > row.above) as WeightRow<Move>; // the last row is above nothing
  return weights as unknown as Weights<Move>; // without above, only moves are left
}

/** Never the same move twice in a row, except the usual one */
function dropLast<Move extends string>(weights: Weights<Move>, usual?: string) {
  if (boss.last !== usual) delete weights[boss.last as Move]; // a move of another table is simply not there
}

type Debuts<Move extends BossMove> = readonly (readonly [move: Move, at: number])[];

/** The new move whose health threshold has just been passed, if it can start now: each debuts once, the lowest first */
function debutNow<Move extends BossMove>(debuts: Debuts<Move>, ready: (move: Move) => boolean = () => true) {
  const debut = debuts.find(([move, at]) => !boss.opened[move] && life() <= at && ready(move));
  if (!debut) return null;
  boss.opened[debut[0]] = true;
  return debut[0];
}

/** The boss picks the move with its own rules; own: those of the boss the pose comes from, if the sheet has none of its own */
// a sheet with its own choice copies the boss the rules come from, so it answers with one of those moves
const chooseMove = <Move extends BossMove>(own: () => Move) => (bossCard().choose || own)() as Move;

// ----- Position and aim -----

const bossCenter = () => boss.x + boss.w / 2;
const aroundPoint = ({ x, y }: Point, size: number): Box => ({
  x: x - size / 2,
  y: y - size / 2,
  w: size,
  h: size,
});

const heroBox = (): Box => ({ x: heroX + 6, y: HERO_Y + 2, w: 20, h: 22 });
const vulnerable = () => hurtTimer <= 0 && shield <= 0;

/** Moves sideways, bouncing off the edges */
function slide(step: number) {
  boss.x += step;
  const edge = boss.x < 4 ? 1 : boss.x > W - boss.w - 4 ? -1 : 0;
  if (!edge) return;
  boss.x = clamp(boss.x, 4, W - boss.w - 4);
  direction = edge;
}

const KNIFE_LEAD = 0.7; // how much it leads the ranger's movement

/** Where to shoot to hit the ranger: where he is going counts, not only where he is */
function aimAt(x: number, y: number, speed: number) {
  const height = Math.max(60, HERO_Y - y);
  const ahead = heroSpeed * KNIFE_LEAD * (height / speed);
  return (clamp(heroX + 16 + ahead, 16, W - 16) - x - 3) / height;
}

let quake = 0; // seconds of shaking still to be seen

function rumble(seconds: number, force = 0.8) {
  quake = Math.max(quake, seconds);
  playThud(force);
}

/** True only in the frame in which the pose passes that moment */
const passes = (was: number, at: number) => was < at && boss.clock >= at;

// ----- Traps: a warning on the ground, then they strike -----

/** One frame of all of them; strike: the moment they go off, wounds: is the ranger inside? Gives back those still there */
function runTraps<T extends Trap>(
  traps: T[],
  { warn, live, after = 0 }: TrapSheet,
  dt: number,
  strike: (trap: T) => void,
  wounds: (trap: T) => boolean = () => false,
) {
  for (const trap of traps) {
    const was = trap.t;
    trap.t += dt;
    if (trap.t < warn) continue;
    if (was < warn) strike(trap);
    if (trap.t <= warn + live && vulnerable() && wounds(trap)) hurt();
  }
  return traps.filter((trap) => trap.t < warn + live + after);
}

// ----- Who shields it: Grizzak's minions, Vessara's spiders -----

const SHIELD_CLIMB = 0.8; // from where a guard comes to its place

/** When it vanishes, the shield goes with it */
const hiddenAway = () => Boolean(bossCard().hidden?.includes(boss.act));

/** Vessara's spiders come from a point (from); the minions are already in place */
function guardBox({ dx, dy, from, t = 0 }: Guard): Box {
  const x = clamp(boss.x + boss.w / 2 + dx - 11, 0, W - 22);
  const y = dy === undefined ? boss.y + boss.h - 4 : boss.y + boss.h / 2 + dy - 11;
  const k = from ? Math.min(1, t / SHIELD_CLIMB) : 1;
  if (!from || k >= 1) return { x, y, w: 22, h: 22 };
  return { x: from.x + (x - from.x) * k, y: from.y + (y - from.y) * k, w: 22, h: 22 };
}

/** The minion or shield spider touched by box, if any */
const guardAt = (box: Box) =>
  boss && !hiddenAway() ? boss.guards.find((guard) => hit(box, guardBox(guard))) : undefined;

/** Does the arrow end on a minion? He dies and the boss is safe */
function hitGuard(shot: Shot) {
  const guard = guardAt(shot);
  if (!guard) return false;
  if (holdsOut(guard, shot)) return true;
  const at = guardBox(guard);
  boss.guards = boss.guards.filter((o) => o !== guard);
  shot.dead = true;
  good(shot, FOE_POINTS);
  boom(at.x + 11, at.y + 11, '#ffd23f');
  playSound(220, 0.12, 'square', 60);
  return true;
}

// ----- Bosses' minions: Vessara's spiders -----

function moveImps(dt: number) {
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
    if (!hit(imp, heroBox())) continue;
    imp.dead = true;
    boom(imp.x + 11, imp.y + 11, '#8fe3ff');
    if (shield <= 0) hurt();
  }
  imps = imps.filter((imp) => !imp.dead && imp.y < H);
}
