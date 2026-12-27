// The bosses' finales: after the last hit the scene goes on by itself, then the victory comes. Morvane's is in morvane.js
//
// Here the timings (in seconds from the last hit) and the sounds; the drawings are in render/finales.js.

const GROUND = fromGround(350); // where whoever falls stops: between the barricades and the ranger

const FINALES = {
  // his loot falls from his cloak, he bends to pick up the crown and falls
  0: { spill: 0.5, stoop: 1.7, slip: 2.3, fall: 2.6, land: 3.2, settle: 4.3, end: 4.8 },
  // the thread snaps, she turns over, the legs close, the eyes go out, the little spiders wrap her
  [VESSARA]: { fray: 0.5, snap: 1, land: 1.5, curl: 1.75, eyes: 2.1, wrap: 2.7, wrapped: 4.1, end: 4.6 },
  // the bow breaks, the eyes turn human, he bows his head and fades
  [KAELEN]: { snap: 0.4, kneel: 0.75, calm: 1.4, human: 1.9, bow: 2.7, fade: 3.1, gone: 4, end: 4.5 },
  // kneeling on the sword; the warhorse reaches him, bows its head and dissolves into embers
  [DRAVOK]: { kneel: 0.5, dim: 1, dark: 1.5, steed: 1.6, halt: 2.4, nod: 2.7, ash: 3.2, gone: 4.1, end: 4.5 },
  // the runes go out, he collapses piece by piece; the core beats once more and the mountain's gem cracks
  [GORM]: {
    dim: 0.4,
    arms: 0.7,
    dark: 1,
    crumble: 1.3,
    rest: 2.3,
    beat: 2.6,
    crack: 2.8,
    cracked: 3.6,
    out: 4,
    end: 4.6,
  },
  // he backs away, tries to light his fire and cannot, roars in pain, slumps and falls into the lava; then dawn breaks
  [NYXAROTH]: {
    away: 1.5,
    sputter: 3.3,
    pain: 3.8,
    slump: 5.1,
    fall: 6.1,
    splash: 6.85,
    dawn: 7.6,
    day: 9.2,
    end: 9.8,
  },
};

/** Grizzak's loot: how far it falls sideways, when, and whether it ends up off the walkway */
const LOOT = [
  { art: 'coin', dx: -20, at: 0 },
  { art: 'quiver', dx: -34, at: 0.08 },
  { art: 'gem', dx: 24, at: 0.16, deep: true },
  { art: 'coin', dx: -12, at: 0.24, deep: true },
  { art: 'goblet', dx: 34, at: 0.32 },
  { art: 'rune', dx: -46, at: 0.4, deep: true },
  { art: 'coin', dx: 44, at: 0.46, deep: true },
  { art: 'gem', dx: -27, at: 0.54 },
  { art: 'crown', dx: 15, at: 0.62 },
];
const LOOT_FLIGHT = 0.45;

const SLAB_FALL = 0.35; // Gorm on the slab: how long after the collapse it comes down too
const FALL_PULL = 1300;

/** How far Gorm's heap has come down, if he was on the floating slab */
const gormDrop = ({ clock, from }) =>
  from.y > GORM_LEDGE + 1
    ? Math.min(GROUND - from.y, (FALL_PULL / 2) * Math.max(0, clock - FINALES[GORM].crumble - SLAB_FALL) ** 2)
    : 0;

/** [second, what happens]: the sounds and the shakes of each finale */
const FINALE_CUES = {
  0: [
    ...LOOT.map(({ at }, i) => [
      FINALES[0].spill + at + LOOT_FLIGHT,
      () => playSound(1300 + (i % 3) * 350, 0.14, 'triangle', 2100),
    ]),
    [FINALES[0].slip, () => playSound(500, 0.25, 'square', 1500)],
    [FINALES[0].fall, () => playSound(1500, 0.6, 'square', 180)],
    [FINALES[0].land, () => playThud(1)],
  ],
  [VESSARA]: [
    [FINALES[VESSARA].fray, () => playSound(900, 0.12, 'square', 1500)],
    [FINALES[VESSARA].snap, () => playSound(1800, 0.45, 'square', 120)],
    [FINALES[VESSARA].land, () => playThud(1)],
    ...Array.from({ length: 8 }, (_, i) => [
      FINALES[VESSARA].eyes + i * 0.07,
      () => playSound(900 - i * 90, 0.06, 'triangle'),
    ]),
    ...Array.from({ length: 7 }, (_, i) => [
      FINALES[VESSARA].wrap + i * 0.2,
      () => playSound(1500 + (i % 2) * 300, 0.09, 'triangle', 2400),
    ]),
  ],
  [KAELEN]: [
    [FINALES[KAELEN].snap, () => playSound(1100, 0.12, 'square', 160)],
    [FINALES[KAELEN].kneel, () => playThud(0.5)],
    [FINALES[KAELEN].human, () => playSound(440, 0.5, 'triangle', 660)],
    [FINALES[KAELEN].fade, () => playSound(660, 0.9, 'triangle', 1320)],
  ],
  [DRAVOK]: [
    [FINALES[DRAVOK].kneel, () => playThud(0.9)],
    [FINALES[DRAVOK].dim, () => playSound(320, 0.5, 'triangle', 60)],
    ...[0, 0.18, 0.36, 0.54, 0.72].map((late) => [
      FINALES[DRAVOK].steed + late,
      () => playThud(0.35 + late / 3),
    ]),
    [FINALES[DRAVOK].ash, () => playSound(90, 0.9, 'sawtooth', 400)],
  ],
  [GORM]: [
    [FINALES[GORM].dim, () => playSound(440, 0.6, 'triangle', 70)],
    [FINALES[GORM].arms + 0.3, () => rumble(0.2, 0.9)],
    ...[0.2, 0.35, 0.5, 0.65, 0.8].map((late) => [
      FINALES[GORM].crumble + late,
      () => rumble(0.2, 0.5 + late / 2),
    ]),
    [FINALES[GORM].beat, () => playSound(70, 0.35, 'triangle', 45)],
    ...[0, 0.25, 0.5, 0.7].map((late) => [
      FINALES[GORM].crack + late,
      () => playSound(1900 - late * 900, 0.1, 'square', 300),
    ]),
    [FINALES[GORM].cracked, () => playSound(260, 0.6, 'triangle', 40)],
  ],
  [NYXAROTH]: [
    [FINALES[NYXAROTH].away, () => playSound(90, 1.7, 'sawtooth', 380)],
    ...[0, 0.16, 0.32].map((late) => [
      FINALES[NYXAROTH].sputter + late,
      () => playSound(300 - late * 400, 0.12, 'square', 60),
    ]),
    [
      FINALES[NYXAROTH].pain,
      () => {
        playDragonRoar();
        quake = 1.1;
      },
    ],
    [FINALES[NYXAROTH].fall, () => playSound(500, 0.75, 'sawtooth', 50)],
    [FINALES[NYXAROTH].splash, () => rumble(0.5, 1)],
    [FINALES[NYXAROTH].splash + 0.1, () => playSound(140, 1.1, 'sawtooth', 35)],
    [FINALES[NYXAROTH].dawn, () => playSound(330, 1.4, 'triangle', 660)],
  ],
};

const hasFinale = () => Boolean(FINALES[boss.tier]);

/** Everything stops: what it had on the field disappears, and nobody can wound anybody any more */
function startFinale() {
  for (const guard of boss.guards) boom(guardBox(guard).x + 11, guardBox(guard).y + 11, '#ffd23f');
  for (const egg of boss.eggs || []) boom(egg.x, egg.y, '#7be030');
  for (const iron of boss.shields || []) boom(shieldSpot(iron).x, shieldSpot(iron).y, '#8792b6');
  for (const lancer of boss.lancers || []) boom(lancer.x, LEDGE_FEET - 24, '#8792b6');
  for (const boulder of boss.boulders || []) boom(boulder.x, boulder.y, '#868c98');
  for (const one of boss.young || []) boom(one.x, one.y, '#ffd23f');
  for (const imp of imps) boom(imp.x + 11, imp.y + 11, '#ffd23f');
  passers = [];
  Object.assign(boss, {
    hp: 0,
    guards: [],
    traps: [],
    pending: [],
    eggs: [],
    webs: [],
    rain: [],
    bolt: null,
    planted: null,
    shields: [],
    slashes: [],
    lancers: [],
    boulders: [],
    slide: null,
    burning: [],
    geysers: [],
    young: [],
    from: { x: bossCenter(), y: boss.y + boss.h }, // its axis and the height of the feet
  });
  act('dying');
  imps = [];
  fireballs = [];
  shots = [];
  bomb = null;
  drops = [];
  flash = 0.2;
  playSound(400, 0.6, 'sawtooth', 40);
}

function moveFinale(dt) {
  const was = boss.clock;
  boss.clock += dt;
  quake -= dt;
  for (const [at, play] of FINALE_CUES[boss.tier]) if (passes(was, at)) play();
  if (boss.clock >= FINALES[boss.tier].end) killBoss(true);
}
