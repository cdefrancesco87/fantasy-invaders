// Fantasy Invaders: the horde of Nyxaroth's zone. Its sheet is at the bottom, explained in js/game/roster.js

// In Nyxaroth's zone the court has two moves, in turn. The hatching: an egg cracks and a wyrmling comes out in a
// dive. The breath: a wyrmling marks a strip on the ground and drops a column of flames on it
const DRAKE_FIRST = 5;
const DRAKE_EVERY = 6;
const HATCH_WARN = 1.2; // the egg shakes: there is time to break it
const DIVE_SPEED = 120;
const BREATH_WARN = 1;
const BREATH_TIME = 0.6;
const BREATH_W = 40;

let drakeTurn: 'hatch' | 'breath' = 'hatch';
let drakeWait = DRAKE_FIRST;
let hatch: FoeMove | null = null;
let breath: (FoeMove & { x: number; lit?: boolean }) | null = null; // x is the left edge of the strip, fixed when it starts

function resetCourt() {
  drakeTurn = 'hatch';
  drakeWait = DRAKE_FIRST;
  hatch = null;
  breath = null;
}

/** The ranger has been hit: the move being prepared stops */
function dropCourt() {
  const pending = hatch || (breath && !breath.lit);
  if (!pending) return; // the column already lit finishes burning
  hatch = null;
  breath = null;
  drakeWait = DRAKE_EVERY;
}

const brood = (kind: string) => foes.filter((f) => f.kind === kind && f.y < HERO_Y - 140);

function nextDrake() {
  const can = { hatch: brood('dragonegg').length > 0, breath: brood('wyrmling').length > 0 };
  const other = drakeTurn === 'hatch' ? 'breath' : 'hatch';
  return can[drakeTurn] ? drakeTurn : can[other] ? other : null;
}

/** It is the court's turn (now, in flight or coming): the horde does not shoot */
const drakeTime = () => !!hatch || !!breath || strays.length > 0 || (drakeWait <= 0 && !!nextDrake());

/** How far the column reaches: a standing barricade stops it */
const breathFloor = () => (coverAt(heroX + 16) ? WALL_Y : H);

function moveCourt(dt: number) {
  for (const d of strays) {
    d.x += d.vx * dt;
    d.y += (d.vy ?? 0) * dt;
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
  strays = strays.filter((d) => !d.dead && d.y < H);
  if (hatch) {
    if (!foes.includes(hatch.f)) return (hatch = null);
    if ((hatch.t -= dt) > 0) return;
    const { f } = hatch;
    hatch = null;
    foes = foes.filter((o) => o !== f);
    const [dx, dy] = [heroX + 6 - f.x, HERO_Y - f.y];
    const far = Math.hypot(dx, dy) || 1;
    strays.push({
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
  if (strays.length) return;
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

// ----- The sheet -----

const nyxarothHorde: HordeSheet = {
  rows: ['emberarmor', 'wyrmling', 'dragonegg', 'cultist', 'drakeguard'],
  moves: [],
  moveStrays: moveCourt, // the breath already lit goes on even when the rows are gone
  busy: drakeTime,
  reset: resetCourt,
  drop: dropCourt,
  warnings: () => warning(hatch, HATCH_WARN),
  shakes: (f) => f === hatch?.f,
};
