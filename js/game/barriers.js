// Fantasy Invaders: the two barricades. They stay whole while they hold, then collapse and come back after a while

const WALL_HP = 5; // monster shots it withstands
const WALL_BACK = 10; // seconds before a collapsed barricade comes back whole
const WALL_W = 60;
const WALL_H = 8;
const WALL_X = [67, 193]; // three equal gaps: 67, 66, 67
const WALL_Y = 320; // just above the ranger's head

// How much strength a shot removes; where nothing else is written it is 1
const BOSS_FORCE = WALL_HP / 2; // the bosses' normal shots: two and it collapses
const VENOM_FORCE = 1.5; // each splash of Vessara's drop: a single spit is never enough

/** All whole: at every wave, or with their bonus */
function buildWalls() {
  walls = WALL_X.map((x) => ({ x, y: WALL_Y, w: WALL_W, h: WALL_H, hp: WALL_HP, back: 0, crushed: false }));
}

/** The standing barricade touched by box, if any */
const standing = (box) => walls.find((k) => k.hp > 0 && hit(box, k));

/** About to give way: it flashes red */
const failing = (wall) => wall.hp > 0 && wall.hp <= WALL_HP / 2;

const wallsWorn = () => walls.some((k) => k.hp < WALL_HP);

function damageWall(wall, force) {
  if (wall.hp <= 0) return;
  wall.hp = Math.max(0, wall.hp - force);
  if (wall.hp > 0) return playSound(140, 0.06, 'square', 90);
  wall.back = WALL_BACK;
  for (const dx of [6, 22, 38, 54]) boom(wall.x + dx, wall.y + 4, '#8a93aa');
  playSound(120, 0.4, 'sawtooth', 40);
}

/** Hordes and bosses bring them down by touching them; a minion passing through counts as one hit. Collapsed ones return if the spot is free */
function moveWalls(dt) {
  const crushers = boss ? [...foes, boss] : foes;
  for (const wall of walls) {
    const crushed = crushers.some((o) => hit(o, wall));
    if (wall.hp > 0) {
      if (crushed) damageWall(wall, WALL_HP);
      for (const imp of imps) {
        if (imp.gnawed === wall || !hit(imp, wall)) continue;
        imp.gnawed = wall;
        damageWall(wall, 1);
      }
      continue;
    }
    wall.back -= dt;
    if (wall.back > 0 || crushed) continue;
    wall.hp = WALL_HP;
    wall.crushed = false;
    playSound(180, 0.25, 'triangle', 420);
  }
}
