// Mimeth, the Faceless: a porcelain puppet in a jester's costume, hanging from strings that rise into the dark.
// Its forms are the other bosses' drawings, faded and with a blank face: if theirs change, these change too.
// The axis is at x = MIM_AXIS, the feet rest on row 80

const MIM_W = 96;
const MIM_H = 90;
const MIM_AXIS = 48;
const MIM_FEET = 80;

const PORCELAIN = ['#7d7690', '#b9b2c6', '#e9e4ee', '#ffffff'];
const SLIPPER = ['#08070e', '#15131f', '#262335', '#3f3a55'];
const BELL = ['#6b3f12', '#b87c22', '#f0c64a'];
const TEAL = ['#0f3d44', '#1d6a70', '#35989a', '#7fd0c8'];
const ROSE = ['#5a1030', '#a02050', '#d84a78', '#ff9ab4'];
const CRACK = '#2a2036';

/** The blank face: a porcelain oval with a crack. crack: colour of what glows inside it */
function blankFace(p: Pen, x: number, y: number, rx = 10, ry = 12, crack = CRACK, broken = false) {
  p.ball(x, y, rx, ry, PORCELAIN);
  // just the print of eyes and nose: hollows, not eyes
  for (const s of [-1, 1]) p.ball(x + s * rx * 0.45, y - 0.5, rx * 0.24, ry * 0.13, ['#8c829f'], false);
  const k = rx / 10;
  const at = (pts: number[][]) =>
    pts
      .slice(1)
      .forEach(([a, b], i) => p.line(x + pts[i][0] * k, y + pts[i][1] * k, x + a * k, y + b * k, crack));
  at([
    [5, -11],
    [4, -7],
    [8, -4],
    [7, 1],
    [9, 4],
  ]);
  if (broken) {
    at([
      [4, -7],
      [-2, -5],
      [-1, 0],
      [-3, 4],
      [-5, 9],
    ]);
    at([
      [-2, -5],
      [-8, -3],
    ]);
    at([
      [7, 1],
      [3, 4],
      [4, 10],
    ]);
    at([
      [3, 4],
      [-3, 4],
    ]);
  }
}

/** Porcelain hand, the fingers spread toward (dx, dy) */
function dollHand(p: Pen, x: number, y: number, dx: number, dy: number) {
  p.ball(x, y, 2.6, 2.6, PORCELAIN);
  for (const f of [-3, -1, 1, 3]) p.line(x, y, x + dx * 6 - dy * f, y + dy * 6 + dx * f, PORCELAIN[2]);
}

/** Head with the two-pointed cap; droop: how far the bells hang */
function jesterHead(p: Pen, x: number, y: number, { broken = false, droop = 0 } = {}) {
  for (const [s, ramp] of [
    [-1, ROSE],
    [1, TEAL],
  ] as const) {
    p.poly(
      `${x} ${y - 18}L${x + s * 11} ${y - 15}L${x + s * 22} ${y - 4 + droop}L${x + s * 23} ${y + 3 + droop}L${x + s * 12} ${y - 3 + droop / 2}L${x} ${y - 8}`,
      ramp,
    );
    p.ball(x + s * 23, y + 5 + droop, 2.8, 2.8, BELL);
  }
  blankFace(p, x, y, 10.5, 11.5, CRACK, broken);
  p.poly(
    `${x - 11} ${y - 6}L${x - 6} ${y - 12}L${x + 6} ${y - 12}L${x + 11} ${y - 6}L${x + 6} ${y - 8}L${x} ${y - 5}L${x - 6} ${y - 8}`,
    SLIPPER,
    0,
    false,
  );
}

/** Jointed legs, torso and arms. Sizes are distances from the axis; drop lowers torso and head */
interface DollPose {
  drop?: number;
  lean?: number;
  head?: Pt;
  hands?: Pt[];
  feet?: Pt[];
  broken?: boolean;
  droop?: number;
  knees?: Pt[];
  toes?: number;
  /** Strings cut */
  cut?: boolean;
}

function doll(
  p: Pen,
  {
    drop = 0,
    lean = 0,
    head = [0, 0],
    hands = [
      [-27, 50],
      [27, 44],
    ],
    knees = [
      [-9, 66],
      [9, 66],
    ],
    feet = [
      [-13, 76],
      [11, 76],
    ],
    toes = 0,
    broken = false,
    droop = 0,
  }: DollPose = {},
) {
  const at = (n: number) => MIM_AXIS + n;
  const y = (n: number) => n + drop;
  for (const [i, s, top, low] of [
    [0, -1, TEAL, ROSE],
    [1, 1, ROSE, TEAL],
  ] as const) {
    const [kx, ky] = knees[i];
    const [fx, fy] = feet[i];
    p.limb(at(s * 5), y(57), 4.6, at(kx), ky - 1, 3.6, top);
    p.limb(at(kx), ky + 2, 3.2, at(fx), fy, 2.4, low);
    p.ball(at(kx), ky + 1, 2.8, 2.8, PORCELAIN);
    // toes: the tips hang down when it is lifted
    const tip = [at(fx + s * (toes ? 4 : 9)), fy + (toes ? 8 : 1)];
    p.limb(at(fx), fy + 1.5, 3, tip[0], tip[1] + 1, 2, SLIPPER);
    p.ball(tip[0] + s, tip[1] - 1, 1.8, 1.8, BELL);
  }
  const l = (n: number) => at(n + lean);
  p.poly(
    `${l(-12)} ${y(38)}L${l(12)} ${y(38)}L${l(7)} ${y(53)}L${at(12)} ${y(62)}L${at(-12)} ${y(62)}L${l(-7)} ${y(53)}`,
    TEAL,
  );
  p.poly(`${l(0)} ${y(38)}L${l(12)} ${y(38)}L${l(7)} ${y(53)}L${at(12)} ${y(62)}L${at(0)} ${y(62)}`, ROSE);
  const lozenge = (x: number, cy: number, ramp: Ramp) =>
    p.poly(
      `${x} ${y(cy - 4)}L${x + 3} ${y(cy)}L${x} ${y(cy + 4)}L${x - 3} ${y(cy)}`,
      ramp.slice(1),
      0,
      false,
    );
  for (const [x, cy] of [
    [-6, 45],
    [0, 53],
    [-5, 59],
  ])
    lozenge(l(x), cy, ROSE);
  for (const [x, cy] of [
    [6, 45],
    [5, 59],
  ])
    lozenge(l(x), cy, TEAL);
  for (const [i, s, top, low] of [
    [0, -1, ROSE, TEAL],
    [1, 1, TEAL, ROSE],
  ] as const) {
    const [hx, hy] = hands[i];
    const up = hy < y(40);
    const elbow = [(s * 13 + lean + hx) / 2 + s * 3, (y(40) + hy) / 2 + (up ? 4 : 7)];
    p.limb(l(s * 13), y(41), 4, at(elbow[0]), elbow[1], 3.2, top);
    p.limb(at(elbow[0]), elbow[1], 3, at(hx), hy, 2.6, low);
    p.ball(at(elbow[0]), elbow[1], 3, 3, PORCELAIN);
    dollHand(p, at(hx), hy, s * 0.5, hy < y(48) ? -0.8 : 0.8);
  }
  // ruff
  for (const dx of [-13, -8, -3, 3, 8, 13])
    p.poly(
      `${l(dx * 0.4)} ${y(34)}L${l(dx - 4)} ${y(40)}L${l(dx)} ${y(44)}L${l(dx + 4)} ${y(40)}`,
      PORCELAIN,
    );
  jesterHead(p, l(head[0]), y(24 + head[1]), { broken, droop });
}

/** Destroyed: the pieces scattered on the cornice, the cracked head to one side */
function scattered(p: Pen) {
  p.limb(14, 78, 3, 25, 75, 2.6, ROSE);
  p.ball(12, 78, 2.6, 2.6, PORCELAIN);
  p.poly('28 80L29 69L47 66L52 73L50 80', TEAL);
  p.poly('40 80L41 67L47 66L52 73L50 80', ROSE);
  p.poly('36 70L39 74L36 78L33 74', ROSE.slice(1), 0, false);
  for (const y of [68, 72, 76]) p.poly(`50 ${y - 2}L57 ${y - 3}L55 ${y + 3}`, PORCELAIN);
  p.limb(30, 65, 2.8, 40, 61, 2.4, TEAL);
  p.ball(28, 66, 2.6, 2.6, PORCELAIN);
  p.limb(80, 78, 2.4, 88, 78, 2.6, SLIPPER);
  p.ball(90, 76, 1.8, 1.8, BELL);
  jesterHead(p, 68, 68, { broken: true, droop: 5 });
  p.poly('64 57L69 56L67 63', [CRACK], 0, false);
  for (const [x, y] of [
    [57, 79],
    [82, 73],
    [76, 80],
  ])
    p.poly(`${x - 2} ${y}L${x} ${y - 4}L${x + 3} ${y}`, PORCELAIN, 0, false);
}

/** Where the strings attach: distance from the axis and row */
const hung = (hands: Pt[], drop = 0, lean = 0) => [
  hands[0],
  hands[1],
  [-12 + lean, 38 + drop],
  [12 + lean, 38 + drop],
];
const DOLL_POSES: Record<string, DollPose> = {
  rest0: {},
  rest1: {
    hands: [
      [-27, 47],
      [27, 47],
    ],
    feet: [
      [-12, 76],
      [12, 76],
    ],
    head: [1, 0],
  },
  // theatrical bow
  bow: {
    drop: 6,
    lean: -3,
    head: [-3, 5],
    hands: [
      [-14, 58],
      [30, 46],
    ],
    knees: [
      [-10, 69],
      [9, 67],
    ],
    feet: [
      [-10, 76],
      [16, 76],
    ],
    droop: 4,
  },
  show: {
    hands: [
      [-30, 28],
      [30, 28],
    ],
    feet: [
      [-14, 76],
      [14, 76],
    ],
    droop: -3,
  },
  // pulled up by the hands, legs dangling
  hoist: {
    drop: -4,
    hands: [
      [-19, 14],
      [19, 14],
    ],
    knees: [
      [-6, 63],
      [6, 63],
    ],
    feet: [
      [-6, 70],
      [7, 71],
    ],
    toes: 1,
    head: [0, 3],
    droop: 4,
  },
  // throws the shards of the broken mask
  fling: {
    drop: 2,
    hands: [
      [-31, 58],
      [31, 58],
    ],
    feet: [
      [-15, 76],
      [15, 76],
    ],
    head: [0, 2],
  },
  // strings cut: sitting on the ground, the head lolling
  heap0: {
    cut: true,
    drop: 14,
    hands: [
      [-25, 76],
      [25, 76],
    ],
    knees: [
      [-15, 71],
      [15, 71],
    ],
    feet: [
      [-23, 76],
      [23, 76],
    ],
    head: [-2, 5],
    broken: true,
    droop: 5,
  },
  heap1: {
    cut: true,
    drop: 14,
    hands: [
      [-25, 76],
      [25, 76],
    ],
    knees: [
      [-15, 71],
      [15, 71],
    ],
    feet: [
      [-23, 76],
      [23, 76],
    ],
    head: [2, 6],
    broken: true,
    droop: 6,
  },
};
const DOLL_HANDS: Pt[] = [
  [-27, 50],
  [27, 44],
];

const MIMETH_ART: Record<string, Sprite> = {};
const mimethLazy = (name: string, make: () => Sprite) =>
  Object.defineProperty(MIMETH_ART, name, { get: lazy(make), enumerable: true });
for (const [name, pose] of Object.entries(DOLL_POSES))
  mimethLazy(name, () => sculpt(MIM_W, MIM_H, (p) => doll(p, pose)));
mimethLazy('dead', () => sculpt(MIM_W, MIM_H, scattered));

// ----- The forms: the boss's drawing, faded, with the blank face in place of its own -----

/** Brings each colour toward a lilac grey scale, keeping a shade of the original hue */
function faded(canvas: Sprite, keep = 0.34) {
  return offscreen(
    canvas.width,
    canvas.height,
    () => g.drawImage(canvas, 0, 0),
    (c) => {
      const image = g.getImageData(0, 0, c.width, c.height);
      const d = image.data;
      const ramp = [
        [30, 24, 44],
        [92, 84, 116],
        [150, 142, 174],
        [204, 198, 220],
        [250, 248, 255],
      ];
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const lum = Math.pow((d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, 0.62) * 4;
        const n = Math.min(3, lum | 0);
        const k = lum - n;
        const line = d[i] + d[i + 1] + d[i + 2] < 75; // the outline stays dark
        for (let j = 0; j < 3; j++)
          d[i + j] = line
            ? ramp[0][j]
            : Math.round(d[i + j] * keep + (ramp[n][j] * (1 - k) + ramp[n + 1][j] * k) * (1 - keep));
      }
      g.putImageData(image, 0, 0);
    },
  );
}

/** Spider legs behind a figure; legs as in LEGS, axis the axis */
function spiderLegs(p: Pen, legs: readonly SpiderLeg[], axis: number) {
  p.mirror(axis, () =>
    legs.forEach((leg, i) =>
      spiderLeg(
        p,
        leg.map(([x, y]): Pt => [x + 48 - axis, y]) as unknown as SpiderLeg, // the same three points, moved
        i ? SHELL : SHELL_FAR,
        0,
      ),
    ),
  );
}

/** Mixed form: Vessara's legs and body, Kaelen's torso */
const spiderRanger = (pose: string, legs: keyof typeof LEGS = 'stand') => {
  const body = sculpt(
    VES_W,
    VES_H,
    (p) => {
      spiderLegs(
        p,
        [3, 1, 2, 0].map((i) => LEGS[legs][i]),
        48,
      );
      p.ball(48, 61, 17, 11, SHELL);
      p.poly('41 66L55 66L52 73L48 76L44 73', SHELL_FAR, 0);
    },
    { oy: VES_TOP },
  );
  const top = KAELEN_ART[pose];
  return offscreen(VES_W, VES_H, () => {
    g.drawImage(body, 0, 0);
    g.drawImage(top, 0, 0, KAE_W, 48, (VES_W - KAE_W) / 2, 20, KAE_W, 48);
  });
};

/** Mixed form: Dravok with Vessara's legs */
const KNIGHT_LEGS: SpiderLeg[] = [
  [
    [9, 46],
    [30, 8],
    [46, 24],
  ],
  [
    [9, 50],
    [34, 22],
    [48, 52],
  ],
  [
    [9, 54],
    [36, 40],
    [44, 74],
  ],
];
const SPIDER_KNIGHT_W = DRA_W + 20;
const spiderKnight = (pose: string) => {
  const legs = sculpt(SPIDER_KNIGHT_W, DRA_H, (p) => spiderLegs(p, KNIGHT_LEGS, SPIDER_KNIGHT_W / 2));
  return offscreen(SPIDER_KNIGHT_W, DRA_H, () => {
    g.drawImage(legs, 0, 0);
    g.drawImage(DRAVOK_ART[pose], 10, 0);
  });
};

/** Mixed form: Morvane with Gorm's shoulders; the stone hands float beside him and are drawn apart */
const lichGolem = (pose: LichPose) =>
  lazy(() =>
    sculpt(
      MOR_W,
      MOR_H,
      (p) => {
        lich(p, { staff: null, left: [34, 66], right: [62, 66], ...pose });
        for (const side of [-1, 1]) {
          golemRock(p, 48 + side * 18, 52, 19, 16);
          p.line(48 + side * 18, 48, 48 + side * 18, 56, RUNE_GLOW[1]);
        }
      },
      { oy: MOR_ABOVE },
    ),
  );
const LICH_GOLEM: Record<string, () => Sprite> = {
  rest0: lichGolem({}),
  rest1: lichGolem({ sway: 1 }),
  raise: lichGolem({ wide: 0.15, sway: -1 }),
};
// While the strings lower it, fists and body are a single drawing: that way the black silhouette is whole
LICH_GOLEM.whole = lazy(() =>
  offscreen(MOR_W, MOR_H, () => {
    g.drawImage(LICH_GOLEM.rest0(), 0, 0);
    for (const side of [-1, 1]) g.drawImage(GORM_ART.fist, MOR_W / 2 + side * 27 - 21, MOR_FEET - 31);
  }),
);
const WHOLE_GOLEM_W = 136;
const wholeGolem = lazy(() =>
  offscreen(WHOLE_GOLEM_W, GOR_H, () => {
    g.drawImage(GORM_ART.stand, (WHOLE_GOLEM_W - GOR_W) / 2, 0);
    for (const side of [-1, 1]) {
      const x = (n: number) => WHOLE_GOLEM_W / 2 + side * n;
      for (const [dx, y] of [
        [39, 41],
        [44, 50],
      ])
        g.drawImage(GORM_ART.link, x(dx) - 11, y - 10);
      g.drawImage(GORM_ART.fist, x(45) - 21, GOR_FEET - 34);
    }
  }),
);

/** Grizzak's sidestep raises and lowers the head by one pixel (glider) */
const sidleBob = (step: number) => (Math.sin((step / 8) * Math.PI * 2 - 0.8) > 0.4 ? 1 : 0);
const across = (names: Ramp, face: number[]) => Object.fromEntries(names.map((name) => [name, face]));

/**
 * art: where the drawing comes from; feet: the row it stands on; crack: the light in the crack, in the boss's colour;
 * strings: where the strings attach (jump: during the jump); poses: for each pose, the blank face [x, y, radius x, radius y].
 */
interface FormLook {
  art: (pose: string) => Sprite;
  feet: number;
  crack: string;
  strings: number[][];
  jump?: number[][];
  poses: Record<string, number[]>;
}

const FORMS: Record<MimethForm, FormLook> = {
  grizzak: {
    art: (pose: string) => GRIZZAK[pose],
    feet: 54,
    crack: '#d8a800',
    strings: [
      [-14, 36],
      [14, 36],
      [-6, 24],
      [6, 24],
    ],
    poses: {
      ...across(['ready', 'holdL', 'holdR', 'holdB', 'throwL', 'throwR', 'throwB'], [28, 17, 6.5, 7.5]),
      ...across(['opening', 'open'], [28, 16, 6.5, 7.5]),
      ...across(['closed', 'step'], [28, 18, 6.5, 7]),
      dashR: [36, 18, 4.5, 6],
      dashL: [20, 18, 4.5, 6],
      ...Object.fromEntries(
        [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [
          [`slideR${i}`, [36, 18 + sidleBob(i), 4.5, 6]],
          [`slideL${i}`, [20, 18 + sidleBob(i), 4.5, 6]],
        ]),
      ),
    },
  },
  vessara: {
    art: (pose: string) => VESSARA_ART[pose],
    feet: 91,
    crack: '#3fa01c',
    strings: [
      [-28, 17],
      [28, 17],
      [-35, 29],
      [35, 29],
    ],
    jump: [
      [-32, 39],
      [32, 39],
      [-34, 55],
      [34, 55],
    ],
    poses: across(['rest0', 'rest1', 'windup', 'cast', 'jump'], [48, 36, 10.5, 11.5]),
  },
  kaelen: {
    art: (pose: string) => KAELEN_ART[pose],
    feet: 46,
    crack: '#d02020',
    strings: [
      [-10, 33],
      [10, 33],
      [-5, 18],
      [5, 18],
    ],
    poses: {
      ...across(['front', 'draw', 'loose'], [24, 26.5, 5.5, 5]),
      ...across(['walkR0', 'walkR1'], [29, 26, 4, 5]),
      ...across(['walkL0', 'walkL1'], [19, 26, 4, 5]),
    },
  },
  dravok: {
    art: (pose: string) => DRAVOK_ART[pose],
    feet: DRA_FEET,
    crack: '#d02020',
    strings: [
      [-16, 38],
      [16, 38],
      [-17, 12],
      [17, 12],
    ],
    poses: Object.fromEntries(
      Object.entries({ stand: 0, walk0: 0, walk1: 1, aim: 0, thrown: 2, heave: 1, slash: 4 }).map(
        ([pose, drop]) => [pose, [42, 31 + drop, 8.5, 9.5]],
      ),
    ),
  },
  morvane: {
    art: (pose: string) => MORVANE_ART[pose],
    feet: MOR_FEET,
    crack: '#66d03c',
    strings: [
      [-13, 60],
      [13, 60],
      [-6, 44],
      [6, 44],
    ],
    poses: across(['rest0', 'rest1', 'aim', 'cast', 'raise'], [48, 36 + MOR_ABOVE, 9, 10.5]),
  },
  gorm: {
    art: (pose: string) => (pose === 'whole' ? wholeGolem() : GORM_ART[pose]),
    feet: GOR_FEET,
    crack: '#4fd0f5',
    strings: [
      [-24, 24],
      [24, 24],
      [-9, 13],
      [9, 13],
    ],
    poses: {
      ...Object.fromEntries(
        Object.entries({ stand: 0, breath: 1, stepL: -1, stepR: -1, strain: 2 }).map(([pose, drop]) => [
          pose,
          [40, 25 + drop, 11, 12],
        ]),
      ),
      whole: [WHOLE_GOLEM_W / 2, 25, 11, 12],
    },
  },
  // vanishes like Morvane, throws Gorm's boulders
  lichGolem: {
    art: (pose: string) => LICH_GOLEM[pose](),
    feet: MOR_FEET,
    crack: '#4fd0f5',
    strings: [
      [-19, 60],
      [19, 60],
      [-6, 44],
      [6, 44],
    ],
    poses: across(['rest0', 'rest1', 'raise', 'whole'], [48, 36 + MOR_ABOVE, 9, 10.5]),
  },
  // jumps like Vessara, shoots like Kaelen
  spiderRanger: {
    art: (pose: string) => (pose === 'jump' ? spiderRanger('front', 'leap') : spiderRanger(pose)),
    feet: 91,
    crack: '#d02020',
    strings: [
      [-28, 17],
      [28, 17],
      [-35, 29],
      [35, 29],
    ],
    jump: [
      [-32, 39],
      [32, 39],
      [-34, 55],
      [34, 55],
    ],
    poses: across(['front', 'draw', 'loose', 'jump'], [48, 46.5, 5.5, 5]),
  },
  // marches like Dravok, spits like Vessara
  spiderKnight: {
    art: spiderKnight,
    feet: DRA_FEET,
    crack: '#3fa01c',
    strings: [
      [-30, 8],
      [30, 8],
      [-17, 12],
      [17, 12],
    ],
    poses: Object.fromEntries(
      Object.entries({ stand: 0, walk0: 0, walk1: 1, heave: 1 }).map(([pose, drop]) => [
        pose,
        [SPIDER_KNIGHT_W / 2, 31 + drop, 8.5, 9.5],
      ]),
    ),
  },
};

const FORM_ART = {} as Record<MimethForm, Record<string, Sprite>>; // filled just below
for (const [name, { art, crack, poses }] of Object.entries(FORMS)) {
  const form = name as MimethForm; // FORMS has one entry for each
  FORM_ART[form] = {};
  for (const [pose, [x, y, rx, ry]] of Object.entries(poses)) {
    const make = lazy(() => {
      const source = art(pose);
      const face = sculpt(source.width, source.height, (p) => blankFace(p, x, y, rx, ry, crack));
      return offscreen(source.width, source.height, () => {
        g.drawImage(faded(source), 0, 0);
        g.drawImage(face, 0, 0);
      });
    });
    Object.defineProperty(FORM_ART[form], pose, { get: make, enumerable: true });
  }
}

/** Gorm's stones, faded like the rest of the form */
const FADED_STONE: Record<string, Sprite> = {};
for (const name of ['fist', 'link', 'boulder', 'boulderWorn']) {
  Object.defineProperty(FADED_STONE, name, { get: lazy(() => faded(GORM_ART[name])), enumerable: true });
}

/** A string stretched from the point (x, y) to the dark above the screen; from: where it starts, if it is cut */
function drawString(x: number, y: number, axis: number, from = 0) {
  const top = axis + (x - axis) * 0.75;
  for (let row = Math.round(from); row < y; row++) {
    const at = Math.round(top + ((x - top) * row) / Math.max(1, y));
    box('#150f24', at - 1, row, 3, 1);
  }
  for (let row = Math.round(from); row < y; row++)
    box('#d8d2e6', Math.round(top + ((x - top) * row) / Math.max(1, y)), row, 1, 1);
}

/** The puppet. cx: its axis; feet: the height of the feet; art: as in drawForm */
function drawMimeth(pose: string, cx: number, feet: number, art = MIMETH_ART[pose]) {
  const look = DOLL_POSES[pose];
  const top = feet - MIM_FEET;
  if (look && !look.cut)
    for (const [dx, y] of hung(look.hands ?? DOLL_HANDS, look.drop, look.lean))
      drawString(cx + dx, top + y, cx);
  drawSprite(art, cx - MIM_AXIS, top);
}

/** A copied form, hanging from the strings. art: another drawing instead of the normal one, for silhouette and flash */
function drawForm(form: MimethForm, pose: string, cx: number, feet: number, art = FORM_ART[form][pose]) {
  const { feet: row, strings, jump } = FORMS[form];
  for (const [dx, y] of (pose === 'jump' && jump) || strings) drawString(cx + dx, feet - row + y, cx);
  drawSprite(art, cx - art.width / 2, feet - row);
}

/** A shard of the mask, in eight positions as it spins */
SHOT_LOOKS.mask = {
  frames: Array.from({ length: 8 }, (_, i) =>
    sculpt(19, 19, (p) => {
      const a = (i * Math.PI) / 4;
      const to = (x: number, y: number) =>
        `${9.5 + Math.cos(a) * x - Math.sin(a) * y} ${9.5 + Math.sin(a) * x + Math.cos(a) * y}`;
      p.poly([to(0, -6.5), to(4, 2), to(0, 6), to(-3.5, 1)].join('L'), PORCELAIN);
    }),
  ),
  glow: 'rgba(235,225,255,.4)',
};
