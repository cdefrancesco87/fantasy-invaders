// Gorm the Mountainbreaker, the Golem: squared boulders held together by blue runes, moss on the shoulders, a core in the chest.
// The trunk has its axis at x = 40 and the feet on row 78; arms and fists are separate pieces, because they come off

const GOR_W = 80;
const GOR_H = 84;
const GOR_FEET = 78;

const SLATE = ['#1b1e2a', '#363b4d', '#565d73', '#7d869e', '#a9b2c6'];
const BASALT = ['#12141d', '#262a38', '#3d4356', '#5a6279'];
const LICHEN = ['#1e3422', '#3d6236', '#6e9452'];
const RUNE_GLOW = ['#1a6f94', '#4fd0f5', '#dcfaff'];

/** A rune: lit strokes, dark when it is only stone */
function runeMark(p: Pen, x: number, y: number, lit = true, size = 1) {
  const color = lit ? RUNE_GLOW[1] : SLATE[0];
  p.line(x, y - 4 * size, x, y + 4 * size, color);
  p.line(x, y - 4 * size, x + 3 * size, y - 1 * size, color);
  p.line(x, y + 1 * size, x - 3 * size, y - 2 * size, color);
  if (lit) p.dot(x, y, RUNE_GLOW[2]);
}

function golemLeg(p: Pen, side: number, lift = 0) {
  const x = 40 + side * 13;
  const y = -lift;
  p.poly(`${x - 8} ${54 + y}L${x + 8} ${54 + y}L${x + 9} ${67 + y}L${x - 9} ${67 + y}`, BASALT);
  p.poly(
    `${x - 11} ${78 + y}L${x - 10} ${68 + y}L${x - 6} ${65 + y}L${x + 7} ${65 + y}L${x + 11} ${69 + y}L${x + 12} ${78 + y}`,
    SLATE,
  );
  for (const dx of [-4, 3]) p.line(x + dx, 74 + y, x + dx, 77 + y, SLATE[0]);
}

/** Low, broad head sunk between the shoulders: rock brow, big lit eyes, square jaw */
function golemHead(p: Pen, y: number, { eyes = 1, jaw = 0 } = {}) {
  p.poly(
    `28 ${y + 14}L52 ${y + 14}L50 ${y + 23 + jaw}L46 ${y + 26 + jaw}L34 ${y + 26 + jaw}L30 ${y + 23 + jaw}`,
    BASALT,
  );
  if (jaw) p.poly(`32 ${y + 17}L48 ${y + 17}L46 ${y + 20 + jaw}L34 ${y + 20 + jaw}`, ['#0a0b12'], 0, false);
  p.poly(`27 ${y + 6}L31 ${y}L49 ${y - 1}L53 ${y + 6}L53 ${y + 17}L27 ${y + 17}`, SLATE);
  p.poly(`29 ${y + 1}L36 ${y - 4}L46 ${y - 3}L51 ${y + 2}L44 ${y + 3}L38 ${y + 2}`, LICHEN);
  // black sockets and eyes
  for (const side of [-1, 1]) {
    const x = 40 + side * 6;
    p.poly(
      `${x - 5} ${y + 7}L${x + 5} ${y + 7}L${x + 4} ${y + 14}L${x - 4} ${y + 14}`,
      ['#0a0b12'],
      0,
      false,
    );
    if (eyes === 1) {
      p.poly(
        `${x - 3} ${y + 9}L${x + 4} ${y + 9}L${x + 3} ${y + 13}L${x - 3} ${y + 13}`,
        [RUNE_GLOW[1]],
        0,
        false,
      );
      p.dot(x, y + 10, RUNE_GLOW[2], 2);
    } else if (eyes === 0.5) p.line(x - 2, y + 12, x + 2, y + 12, RUNE_GLOW[0]);
  }
  p.poly(
    `25 ${y + 5}L39 ${y + 8}L41 ${y + 8}L55 ${y + 5}L54 ${y + 9}L41 ${y + 12}L39 ${y + 12}L26 ${y + 9}`,
    SLATE,
  );
  p.poly(`38 ${y + 11}L42 ${y + 11}L43 ${y + 17}L37 ${y + 17}`, SLATE, 0);
  if (!jaw) for (const x of [35, 39, 43]) p.line(x, y + 19, x, y + 22, SLATE[0]);
}

/** The core: open, the chest slabs move apart and the crystal shows */
function golemChest(p: Pen, y: number, open: boolean, lit: boolean) {
  p.poly(
    `17 ${y + 4}L25 ${y - 2}L55 ${y - 2}L63 ${y + 4}L60 ${y + 24}L51 ${y + 33}L29 ${y + 33}L20 ${y + 24}`,
    SLATE,
  );
  if (open) {
    p.poly(`29 ${y + 8}L51 ${y + 8}L54 ${y + 19}L40 ${y + 33}L26 ${y + 19}`, ['#0a0b12'], 0, false);
    p.poly(
      `40 ${y + 11}L49 ${y + 17}L47 ${y + 24}L40 ${y + 32}L33 ${y + 24}L31 ${y + 17}`,
      RUNE_GLOW,
      0,
      false,
    );
    p.poly(`40 ${y + 12}L44 ${y + 18}L40 ${y + 28}L36 ${y + 18}`, [RUNE_GLOW[2]], 0, false);
    for (const side of [-1, 1])
      p.poly(
        `${40 + side * 12} ${y + 3}L${40 + side * 23} ${y + 5}L${40 + side * 21} ${y + 23}L${40 + side * 15} ${y + 27}L${40 + side * 15} ${y + 14}`,
        SLATE,
      );
    return;
  }
  p.poly(`26 ${y + 5}L39 ${y + 5}L39 ${y + 28}L31 ${y + 26}L25 ${y + 17}`, SLATE);
  p.poly(`41 ${y + 5}L54 ${y + 5}L55 ${y + 17}L49 ${y + 26}L41 ${y + 28}`, SLATE);
  if (lit) {
    p.line(40, y + 5, 40, y + 28, RUNE_GLOW[1], 2);
    p.dot(40, y + 14, RUNE_GLOW[2], 3);
  }
  runeMark(p, 32, y + 14, lit);
  runeMark(p, 48, y + 14, lit);
}

const CRACK_LIT = RUNE_GLOW;
const CRACK_DEAD = [SLATE[0], SLATE[0], SLATE[0]];

function golem(
  p: Pen,
  { drop = 0, eyes = 1, jaw = 0, open = false, lit = true, lift = [0, 0], cracked = false } = {},
) {
  const y = 29 + drop;
  golemLeg(p, -1, lift[0]);
  golemLeg(p, 1, lift[1]);
  p.poly(`26 ${y + 28}L54 ${y + 28}L51 ${y + 37}L29 ${y + 37}`, BASALT);
  golemChest(p, y, open, lit);
  // shoulders: two boulders with moss
  for (const side of [-1, 1]) {
    const x = 40 + side * 24;
    p.poly(
      `${x - 11} ${y + 3}L${x - 7} ${y - 6}L${x + 5} ${y - 7}L${x + 11} ${y}L${x + 10} ${y + 9}L${x + 1} ${y + 13}L${x - 9} ${y + 10}`,
      SLATE,
    );
    p.poly(
      `${x - 8} ${y - 4}L${x - 4} ${y - 8}L${x + 5} ${y - 9}L${x + 9} ${y - 3}L${x + 3} ${y - 2}L${x} ${y + 1}L${x - 3} ${y - 2}`,
      LICHEN,
    );
  }
  golemHead(p, y - 15 + (eyes === 0.5 ? 4 : 0), { eyes, jaw });
  if (cracked) {
    const RUNE_GLOW = lit ? CRACK_LIT : CRACK_DEAD;
    p.line(22, y + 20, 28, y + 26, RUNE_GLOW[1]);
    p.line(28, y + 26, 26, y + 31, RUNE_GLOW[1]);
    p.line(57, y + 12, 53, y + 19, RUNE_GLOW[1]);
    p.line(53, y + 19, 56, y + 24, RUNE_GLOW[1]);
    p.line(46, y - 12, 43, y - 7, RUNE_GLOW[1]);
  }
}

const GORM_POSES = {
  stand: {},
  breath: { drop: 1 },
  stepL: { drop: -1, lift: [5, 0] },
  stepR: { drop: -1, lift: [0, 5] },
  strain: { drop: 2, jaw: 3 },
  roar: { drop: -1, jaw: 6 },
  core: { open: true, drop: 1 },
  dazed: { drop: 5, eyes: 0.5 },
  asleep: { drop: 9, eyes: 0, lit: false },
  waking: { drop: 9 },
  // in the finale: the runes dark, the eyes almost
  fading: { drop: 4, eyes: 0.5, lit: false, jaw: 2 },
};

/** An irregular boulder, centred on (x, y) */
function golemRock(p: Pen, x: number, y: number, w: number, h: number, ramp = SLATE) {
  const [a, b] = [w / 2, h / 2];
  p.poly(
    `${x - a} ${y - b * 0.3}L${x - a * 0.5} ${y - b}L${x + a * 0.6} ${y - b * 0.9}L${x + a} ${y - b * 0.1}L${x + a * 0.7} ${y + b * 0.8}L${x - a * 0.2} ${y + b}L${x - a * 0.9} ${y + b * 0.6}`,
    ramp,
  );
}

/** The fist: a block with four knuckles and the rune on the back. worn: cracked */
function golemFist(p: Pen, worn: boolean, lit = true) {
  p.poly('5 9L10 3L31 3L36 9L36 23L31 28L9 28L5 23', SLATE);
  p.poly('8 5L16 1L28 1L33 5L24 8L14 7', LICHEN);
  for (const x of [5, 13, 21, 29])
    p.poly(`${x} 21L${x + 7} 21L${x + 7} 29L${x + 5} 32L${x + 1} 32L${x} 29`, SLATE);
  runeMark(p, 20, 14, lit, 1);
  if (!worn) return;
  p.line(9, 8, 14, 15, RUNE_GLOW[1]);
  p.line(14, 15, 11, 21, RUNE_GLOW[1]);
  p.line(32, 7, 27, 13, RUNE_GLOW[1]);
  p.line(27, 13, 30, 20, RUNE_GLOW[1]);
}

const GORM_ART: Record<string, Sprite> = {};
const gormLazy = (name: string, make: () => Sprite) =>
  Object.defineProperty(GORM_ART, name, { get: lazy(make), enumerable: true });
for (const [name, pose] of Object.entries(GORM_POSES)) {
  gormLazy(name, () => sculpt(GOR_W, GOR_H, (p) => golem(p, pose)));
  gormLazy(`${name}Worn`, () => sculpt(GOR_W, GOR_H, (p) => golem(p, { ...pose, cracked: true })));
}
gormLazy('fist', () => sculpt(42, 35, (p) => golemFist(p, false)));
gormLazy('fistWorn', () => sculpt(42, 35, (p) => golemFist(p, true)));
gormLazy('fistDead', () => sculpt(42, 35, (p) => golemFist(p, false, false)));
/** What is left of him on top of the heap: the head, dark */
gormLazy('head', () => sculpt(36, 38, (p) => golemHead(p, 7, { eyes: 0 }), { ox: -22 }));
gormLazy('crystal', () =>
  sculpt(20, 26, (p) => {
    p.poly('10 1L18 8L17 16L10 25L3 16L2 8', RUNE_GLOW, 0, false);
    p.poly('10 3L13 9L10 20L7 9', [RUNE_GLOW[2]], 0, false);
  }),
);
gormLazy('crystalDead', () =>
  sculpt(20, 26, (p) => {
    p.poly('10 1L18 8L17 16L10 25L3 16L2 8', ['#16303f', '#24485a', '#386478'], 0, false);
    p.line(5, 5, 11, 12, '#0b1a24');
    p.line(11, 12, 8, 20, '#0b1a24');
    p.line(11, 12, 16, 10, '#0b1a24');
  }),
);
gormLazy('link', () => sculpt(22, 20, (p) => golemRock(p, 11, 10, 18, 16, BASALT)));
gormLazy('boulder', () =>
  sculpt(34, 34, (p) => {
    golemRock(p, 17, 17, 29, 28);
    p.poly('8 9L15 4L24 5L20 9L13 11', LICHEN);
    p.line(20, 15, 25, 21, SLATE[0]);
    p.line(12, 20, 17, 25, SLATE[0]);
  }),
);
gormLazy('boulderWorn', () =>
  sculpt(34, 34, (p) => {
    golemRock(p, 17, 17, 29, 28);
    p.line(9, 9, 17, 17, SLATE[0], 2);
    p.line(17, 17, 14, 29, SLATE[0], 2);
    p.line(17, 17, 28, 14, SLATE[0], 2);
  }),
);
// the cornice slab that holds him up when he comes down
gormLazy('slab', () =>
  sculpt(74, 20, (p) => {
    p.poly('3 3L71 3L66 10L52 13L44 18L30 14L14 13L7 9', SLATE);
    for (const x of [16, 37, 58]) p.line(x - 4, 7, x + 4, 7, RUNE_GLOW[1]);
  }),
);

SHOT_LOOKS.shard = {
  tilts: Array.from({ length: 9 }, (_, i) =>
    sculpt(
      21,
      21,
      (p) => {
        const a = (i - 4) * DARK_ARROW_TILT;
        const at = (along: number, side: number) =>
          `${10 + Math.sin(a) * along + Math.cos(a) * side} ${10 + Math.cos(a) * along - Math.sin(a) * side}`;
        p.poly(`${at(9, 0)}L${at(0, 3.6)}L${at(-7, 0)}L${at(0, -3.6)}`, RUNE_GLOW, 0, false);
        p.dot(10, 10, RUNE_GLOW[2], 2);
      },
      { ink: '#0b3a52' },
    ),
  ),
  glow: 'rgba(90,215,255,.5)',
};

/** cx: its axis; feet: the height it stands on */
const drawGorm = (pose: string, cx: number, feet: number) =>
  drawSprite(GORM_ART[pose], cx - GOR_W / 2, feet - GOR_FEET);

// ----- The shadow of the fist -----

const FIST_SHADE_DARK = '#0a070d';
const FIST_SHADE_SIZES = [0.45, 0.6, 0.75, 0.9, 1];

/** The fist seen from above: squared back and four knuckles. edge: how far the rim sticks out */
function fistShade(p: Pen, edge: number, ink: string) {
  p.poly(
    `${7 - edge} ${9 - edge}L${12 - edge} ${3 - edge}L${42 + edge} ${3 - edge}L${47 + edge} ${9 - edge}L${47 + edge} 17L${7 - edge} 17`,
    [ink],
    0,
    false,
  );
  for (let i = 0; i < 4; i++) {
    const [left, right] = [6.5 + i * 10.4 - edge, 15.9 + i * 10.4 + edge];
    const low = 22.5 + edge;
    p.poly(
      `${left} 14L${right} 14L${right} ${low - 2.5}L${right - 2.4} ${low}L${left + 2.4} ${low}L${left} ${low - 2.5}`,
      [ink],
      0,
      false,
    );
  }
}

// It grows as the fist rises; the rim takes the colour of the alarm: [size][red]
const FIST_SHADES = FIST_SHADE_SIZES.map((s) =>
  [0, 1].map((red) =>
    lazy(() =>
      sculpt(
        54 * s,
        26 * s,
        (p) => {
          fistShade(p, 1.6 / s, red ? ALARM_RED : ALARM_YELLOW);
          fistShade(p, 0, FIST_SHADE_DARK);
          for (let i = 1; i < 4; i++) p.line(6 + i * 10.4, 15, 6 + i * 10.4, 22, '#3a3040', 1);
          p.line(12, 11, 42, 11, '#241c2a', 1);
        },
        { s, ink: null },
      ),
    ),
  ),
);
