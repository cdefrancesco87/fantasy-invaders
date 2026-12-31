// The fire of the whole game, in one style (Claudio, 2026-12-26): the balls of the hordes, those Nyxaroth spits, the embers
// of his wind, the ground left burning, the breath of the dragons, great and small
// (Claudio, 2026-12-26: the plain round ball and the three little flames did not suit him)

const FIRE_TONES = ['#9c1f0c', '#e4551a', '#ffa928', '#fff0a0'];
const FIRE_INK = '#3a0a0e';
const FLAME_BEATS = 4; // drawings of each flame
const FLAME_TILT = Math.PI / 12; // between one slant and the next
const FLAME_TILTS = 4; // on each side

const flat = (points: number[][]) => points.map(([x, y]) => `${x} ${y}`).join('L');

/** A ball with three tongues streaming behind. head: radius; tail: how long; it falls slanting by angle */
function comet(head: number, tail: number, beat: number, angle: number) {
  const [dx, dy] = [Math.sin(angle), Math.cos(angle)];
  const middle = tail + 3;
  const at = ([side, back]: number[]): [number, number] => [
    middle + dy * side - dx * back,
    middle - dx * side - dy * back,
  ];
  const sway = (k: number) => Math.sin(((beat + k) / FLAME_BEATS) * Math.PI * 2);
  return sculpt(
    middle * 2,
    middle * 2,
    (p) => {
      FIRE_TONES.forEach((tone, i) => {
        const r = head * [1, 0.8, 0.58, 0.3][i];
        const long = tail * [1, 0.76, 0.5, 0.2][i];
        const face = Array.from({ length: 9 }, (_, n) => {
          const a = (n / 8 - 0.5) * Math.PI;
          return [r * Math.sin(a), -r * Math.cos(a)];
        });
        const tongues = [
          [r * 1.02, r * 0.5],
          [r * 0.95 + sway(1), long * (0.62 + 0.1 * sway(0))],
          [r * 0.42, long * 0.36],
          [sway(2) * head * 0.35, long * (0.92 + 0.08 * sway(1))],
          [-r * 0.45, long * 0.32],
          [-r * 0.9 + sway(3), long * (0.52 + 0.12 * sway(2))],
          [-r * 1.02, r * 0.4],
        ];
        p.poly(flat([...face, ...tongues].map(at)), [tone], 0, false);
      });
      // a lick that has come off
      const [x, y] = at([sway(0) * head * 0.6, tail * (0.86 + 0.12 * sway(3))]);
      p.dot(x, y, FIRE_TONES[2], head > 4 ? 2 : 1);
    },
    { ink: FIRE_INK },
  );
}

/** Every slant and every beat of a comet, painted on first use */
const comets = (head: number, tail: number) =>
  Array.from({ length: FLAME_TILTS * 2 + 1 }, (_, i) =>
    Array.from({ length: FLAME_BEATS }, (__, beat) =>
      lazy(() => comet(head, tail, beat, (i - FLAME_TILTS) * FLAME_TILT)),
    ),
  );

Object.assign(SHOT_LOOKS, {
  fire: { comets: comets(4.5, 13), glow: 'rgba(255,120,30,.5)' }, // hordes and wyrmlings
  dragonfire: { comets: comets(6.5, 24), glow: 'rgba(255,110,30,.5)' },
  cinder: { comets: comets(3, 13), glow: 'rgba(255,120,30,.4)' },
});

/** The drawing of a comet in flight, by where it is going and by the time */
function cometOf(look: ShotLook, { vx, vy }: { vx: number; vy: number }) {
  const slant = clamp(Math.round(Math.atan2(vx, vy) / FLAME_TILT), -FLAME_TILTS, FLAME_TILTS);
  // only looks with comets come here
  return (look.comets as NonNullable<ShotLook['comets']>)[slant + FLAME_TILTS][
    Math.floor(Date.now() / 70) % FLAME_BEATS
  ]();
}

// ----- The burning ground -----

const PYRE_W = 40;
const PYRE_H = 34;
/** The tongues, from the ones behind to the ones in front: [x, half width, height, which way the tip hooks] */
const PYRE = [
  [-3, 6, 27, 1],
  [6, 5.5, 22, -1],
  [-10, 4.5, 15, 1],
  [11, 4, 13, -1],
  [1, 5.5, 15, 1],
];

/** size: 1 in full blaze, less while it catches and dies out */
function pyre(size: number, beat: number) {
  const floor = PYRE_H - 5;
  return sculpt(
    PYRE_W,
    PYRE_H,
    (p) => {
      // the melted ground: a charred rim, and lava inside
      p.ball(20, floor, 17, 4, ['#1e0a10', '#3a1418', '#5a2420'], false);
      p.ball(20, floor, 13.5, 2.6, ['#9c1f0c', '#e4551a', '#ffa928'], false);
      PYRE.forEach(([dx, half, high, hook], k) => {
        const wave = Math.sin(((beat + k * 1.7) / FLAME_BEATS) * Math.PI * 2);
        const tall = high * size * (0.9 + 0.14 * wave);
        const x = 20 + dx;
        FIRE_TONES.slice(0, 3 + Number(k === 0 || k === 4)).forEach((tone, i) => {
          const w = half * [1, 0.74, 0.48, 0.24][i];
          const h = tall * [1, 0.78, 0.54, 0.3][i];
          const lean = hook * (2.2 + wave) * (h / 20);
          p.poly(
            flat([
              [x - w * 0.7, floor + 1],
              [x - w, floor - h * 0.25],
              [x - w * 0.55 - lean * 0.6, floor - h * 0.58],
              [x + lean * 1.5, floor - h],
              [x + w * 0.5 - lean * 0.2, floor - h * 0.6],
              [x + w, floor - h * 0.28],
              [x + w * 0.7, floor + 1],
            ]),
            [tone],
            0,
            false,
          );
        });
      });
    },
    { ink: FIRE_INK },
  );
}

const PYRE_SIZES = [0.35, 0.7, 1];
const PYRES = PYRE_SIZES.map((size) =>
  Array.from({ length: FLAME_BEATS }, (_, beat) => lazy(() => pyre(size, beat))),
);

/** t: seconds since it caught; left: seconds before it dies out */
function drawPyre(x: number, floor: number, t: number, left: number) {
  const size = Math.min(2, Math.floor(t / 0.07), Math.floor(left / 0.14));
  const beat = Math.floor(Date.now() / 90 + x) % FLAME_BEATS;
  drawSprite(PYRES[Math.max(0, size)][beat](), Math.round(x) - PYRE_W / 2, floor - PYRE_H + 5);
  // where the ball burst, drops of fire fly off
  if (t < 0.3)
    for (const [dx, high] of [
      [-22, 12],
      [-13, 22],
      [12, 24],
      [21, 14],
    ]) {
      const k = t / 0.3;
      box(FIRE_TONES[2], Math.round(x + dx * k), Math.round(floor - 6 - high * 4 * k * (1 - k)), 3, 3);
    }
  // sparks that rise
  for (let i = 0; i < 4; i++) {
    const v = (t * 1.3 + i * 0.29) % 1;
    if (left > 0.3)
      box(
        FIRE_TONES[i % 2 ? 2 : 1],
        Math.round(x - 9 + i * 6 + Math.sin(v * 7 + i) * 2),
        Math.round(floor - 14 - v * 26),
        v > 0.6 ? 1 : 2,
        v > 0.6 ? 1 : 2,
      );
  }
}

// ----- The breath -----

const BREATH = [
  // half width near the ground, how far the licks stick out, their length and speed
  { tone: FIRE_INK, half: 14, lick: 11, grown: 1 },
  { tone: FIRE_TONES[0], half: 14, lick: 11, grown: 0 },
  { tone: FIRE_TONES[1], half: 11, lick: 9, grown: 0 },
  { tone: FIRE_TONES[2], half: 7, lick: 7, grown: 0 },
  { tone: FIRE_TONES[3], half: 2.5, lick: 4.5, grown: 0 },
];
const LICK = 46; // from one lick to the next, on the same side

/** How far a lick sticks out, v from 0 (its thin tail, toward the mouth) to 1 (its round head, toward the ground) */
const lickAt = (v: number) => (v < 0.8 ? (v / 0.8) ** 1.7 : Math.sqrt(Math.max(0, (1 - v) / 0.2)));

/**
 * The breath of a dragon: it leaves the jaws narrow and opens on the way down, with tongues of flame that run along the edges.
 * axis(y): where its middle is at that height; grow: 1 once it has reached the floor; girth: less than 1 while it dies out
 */
function drawBreathArt({
  top,
  floor,
  grow = 1,
  girth = 1,
  axis,
}: {
  top: number;
  floor: number;
  grow?: number;
  girth?: number;
  axis: (y: number) => number;
}) {
  const from = Math.round(top);
  const end = from + (floor - from) * Math.min(1, grow);
  const t = Date.now() / 1000;
  const lick = (y: number, shift: number) => lickAt((((y / LICK - t * 6 + shift) % 1) + 1) % 1);
  pixelSheet.open();
  for (const { tone, half, lick: out, grown } of BREATH) {
    const ink = pack(tone);
    for (let y = from; y < end + grown; y++) {
      const k = clamp((y - from) / (HERO_Y + 28 - from), 0, 1);
      const open = (0.24 + 0.76 * k ** 0.7) * girth;
      const x = axis(y) + Math.sin(y * 0.05 - t * 16) * 2.5 * k;
      const left = Math.round((half + out * lick(y, 0)) * open + grown);
      const right = Math.round((half + out * lick(y, 0.55)) * open + grown);
      pixelSheet.fill(Math.round(x) - left, y, left + right, 1, ink);
    }
  }
  pixelSheet.show();
  // flakes of fire torn from the edges
  for (let i = 0; i < 9; i++) {
    const v = (t * 1.9 + i * 0.37) % 1;
    const y = from + (end - from) * (0.15 + 0.8 * v);
    const x = axis(y) + (i % 2 ? 1 : -1) * (9 + 17 * v + (i % 3) * 3);
    const size = 1 + (i % 3);
    box(FIRE_TONES[1 + (i % 2)], Math.round(x), Math.round(y), size, size);
  }
  if (grow >= 1) drawSplash(Math.round(axis(floor)), floor, t, girth < 1 ? 1 : 0);
}

/** It breaks on what it hits and spreads to both sides. low: smaller flames, while it dies out */
function drawSplash(x: number, floor: number, t: number, low: number) {
  const beat = Math.floor(t * 14);
  for (const [dx, size] of [
    [-14, 1],
    [14, 1],
    [-4, 2],
    [5, 2],
  ]) {
    const image = PYRES[size - low][(beat + Math.abs(dx)) % FLAME_BEATS]();
    drawSprite(image, x + dx - PYRE_W / 2, floor - PYRE_H + 6);
  }
  for (let i = 0; i < 6; i++) {
    const v = (t * 3.1 + i * 0.21) % 1;
    const far = (i % 2 ? 1 : -1) * (14 + 26 * v);
    box(FIRE_TONES[2], Math.round(x + far), Math.round(floor - 5 - (30 + i * 5) * v * (1 - v) * 2), 2, 2);
  }
}

// ----- Painted in advance -----

// The ground that heats up where a breath is about to come: from dark to white-hot
const SCORCH_W = 44;
const SCORCH_H = 17;
const SCORCHES = [
  { earth: ['#241416', '#3a1a18', '#5a231a'], crack: '#7a2214' },
  { earth: ['#3a1414', '#7a2214', '#a8321a'], crack: '#e4551a' },
  { earth: ['#5a1a10', '#c23a14', '#ee6a1e'], crack: '#ffa928', wide: 2 },
  { earth: ['#8a2410', '#f0701c', '#ffb43a'], crack: '#fff0a0', wide: 2 },
].map(({ earth, crack, wide = 1 }) =>
  lazy(() =>
    sculpt(
      SCORCH_W,
      SCORCH_H,
      (p) => {
        p.poly('1 8L5 4L12 5L17 2L25 4L31 2L37 5L43 8L40 12L33 13L28 15L20 13L13 15L6 12', earth, 0, false);
        const cracks = [
          [3, 8, 10, 9, 16, 6, 22, 9, 29, 7, 35, 9, 41, 8],
          [16, 6, 18, 3],
          [22, 9, 20, 12],
          [29, 7, 31, 4],
          [35, 9, 33, 12],
          [10, 9, 11, 13],
        ];
        for (const line of cracks)
          for (let i = 0; i + 3 < line.length; i += 2)
            p.line(line[i], line[i + 1], line[i + 2], line[i + 3], crack, wide);
      },
      { ink: '#1a0a0c' },
    ),
  ),
);

/** middle: centre of the strip; k: from 0 to 1, how close the breath is */
function drawScorch(middle: number, floor: number, t: number, k: number) {
  drawSprite(SCORCHES[Math.min(3, Math.floor(k * 4))](), Math.round(middle) - SCORCH_W / 2, floor - 7);
  // sparks that come off, more and more
  for (let i = 0; i < 6 * k; i++) {
    const rise = (t * 1.6 + i * 0.37) % 1;
    box(
      FIRE_TONES[rise > 0.5 ? 1 : 2],
      Math.round(middle - 16 + ((i * 13) % 34)),
      Math.round(floor - 2 - rise * 18),
      2,
      2,
    );
  }
}

const flameJobs = () => [
  ...Object.values(SHOT_LOOKS).flatMap((look) => look.comets?.flat() || []),
  ...PYRES.flat(),
  ...SCORCHES,
];
