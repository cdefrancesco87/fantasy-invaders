// Dravok, the Black Shield: burnished armour, closed horned helm with the red slit, crimson cloak, greatsword.
// The axis is at x = 42, the feet rest on row 76

const DRA_W = 84;
const DRA_H = 88;
const DRA_FEET = 76;

const STEEL = ['#151622', '#2a2d42', '#464d6b', '#8792b6'];
const PLATE = ['#0f101a', '#1f2233', '#353a55', '#626c90'];
const CRIMSON = ['#3d0a16', '#6f1322', '#a32030'];
const TRIM = ['#6b3f12', '#b87c22', '#f0c64a'];
const HORN = ['#5b5148', '#a3957f', '#e4d9bd'];
const EDGE = ['#5d6884', '#a3b0cc', '#eef4ff'];
const SLIT = '#ff3326';

/** A blade from (x, y) toward (dx, dy), with a golden guard and pommel */
function greatsword(p: Pen, x: number, y: number, dx: number, dy: number, length = 38) {
  const to = (along: number, side = 0): [number, number] => [
    x + dx * along - dy * side,
    y + dy * along + dx * side,
  ];
  p.line(...to(-6), ...to(4), '#4a2030', 2);
  p.ball(...to(-7), 2.4, 2.4, TRIM, false);
  p.poly(
    [to(5, -2.6), to(length - 6, -2.6), to(length, 0), to(length - 6, 2.6), to(5, 2.6)]
      .map((q) => q.join(' '))
      .join('L'),
    [EDGE[1]],
    0,
    false,
  );
  p.line(...to(6, -1.2), ...to(length - 6, -1.2), EDGE[2]);
  p.line(...to(6, 1.6), ...to(length - 7, 1.6), EDGE[0]);
  p.line(...to(4, -6), ...to(4, 6), TRIM[1], 2);
}

function spear(p: Pen, x: number, y: number, dx: number, dy: number, back = 14, front = 22) {
  const to = (along: number, side = 0): [number, number] => [
    x + dx * along - dy * side,
    y + dy * along + dx * side,
  ];
  p.line(...to(-back), ...to(front), '#a5794e', 2);
  p.line(...to(front - 5), ...to(front - 3), CRIMSON[2], 3);
  p.poly(
    [to(front - 1, -3.4), to(front + 9, 0), to(front - 1, 3.4)].map((q) => q.join(' ')).join('L'),
    [EDGE[1], EDGE[2]],
    0,
    false,
  );
}

/** Helm: x, y are the centre; look: 0 bowed, 1 straight, 2 thrown back; eyes: the slit is lit */
function helm(p: Pen, x: number, y: number, look = 1, eyes = true) {
  const face = y + [4, 1, -2][look];
  for (const side of [-1, 1]) {
    const at = (dx: number) => x + side * dx;
    p.limb(at(8), y - 4, 3.2, at(15), y - 7, 2.4, HORN);
    p.limb(at(15), y - 7, 2.4, at(17), y - 17, 0.8, HORN);
  }
  p.ball(x, y, 10.5, 11, STEEL);
  p.poly(
    `${x - 9} ${face - 1}L${x + 9} ${face - 1}L${x + 8} ${face + 7}L${x} ${face + 12}L${x - 8} ${face + 7}`,
    PLATE,
  );
  // the golden crest comes down to the slit
  p.line(x, y - 10, x, face - 3, TRIM[1], 2);
  p.dot(x, y - 10, TRIM[2], 2);
  p.line(x - 7, face, x + 7, face, '#07060c', 4);
  if (eyes) {
    for (const side of [-1, 1]) {
      p.line(x + side * 2, face + 0.5, x + side * 6, face - 0.5, SLIT, 2);
      p.dot(x + side * 4, face, '#ffd0a0');
    }
  }
  if (look) for (const dy of [5, 8]) for (const dx of [-3, 0, 3]) p.dot(x + dx, face + dy, '#07060c');
}

function cape(p: Pen, { top = 42, hem = 74, sway = 0, wide = 21 } = {}) {
  const x = (n: number) => 42 + n + sway;
  p.poly(
    `32 ${top}L52 ${top}L${x(wide - 4)} ${hem - 14}L${x(wide)} ${hem}L${x(wide - 6)} ${hem - 4}L${x(wide - 10)} ${hem + 1}L${x(4)} ${hem - 3}L${x(-3)} ${hem + 1}L${x(-10)} ${hem - 3}L${x(-15)} ${hem + 1}L${x(-wide)} ${hem - 2}L${x(4 - wide)} ${hem - 14}`,
    CRIMSON,
    0,
    false,
  );
}

function leg(p: Pen, side: number, hip: number, foot: number, lift = 0) {
  const x = 42 + side * 6;
  const end = 42 + side * foot;
  p.limb(x, hip, 4.6, end, 66 - lift, 4, PLATE);
  p.limb(end, 65 - lift, 4, end, 72 - lift, 3.6, STEEL);
  p.ball(end, 64 - lift, 3.6, 3, TRIM);
  p.poly(
    `${end - 5} ${76 - lift}L${end - 4} ${71 - lift}L${end + 4} ${71 - lift}L${end + 5} ${76 - lift}`,
    STEEL,
  );
}

function trunk(p: Pen, y: number) {
  p.poly(`31 ${y}L53 ${y}L50 ${y + 15}L34 ${y + 15}`, STEEL);
  p.poly(`36 ${y + 2}L48 ${y + 2}L42 ${y + 11}`, PLATE);
  p.poly(`42 ${y + 2}L45 ${y + 5}L42 ${y + 9}L39 ${y + 5}`, ['#a32030', '#ff5a4a'], 0, false);
  p.poly(`33 ${y + 15}L51 ${y + 15}L54 ${y + 23}L46 ${y + 21}L42 ${y + 26}L38 ${y + 21}L30 ${y + 23}`, PLATE);
  p.line(33, y + 15, 51, y + 15, TRIM[1], 2);
  p.dot(42, y + 15, TRIM[2], 3);
}

/** The arm from shoulder to hand, then the pointed pauldron */
function arm(p: Pen, side: number, y: number, hand: Pt) {
  const x = 42 + side * 13;
  const elbow: Pt = [(x + hand[0]) / 2 + side * 3, (y + 3 + hand[1]) / 2 + 1];
  p.limb(x, y + 3, 3.8, ...elbow, 3.4, PLATE);
  p.limb(...elbow, 3.4, ...hand, 3, STEEL);
  p.ball(...hand, 3.8, 3.6, PLATE);
}

function pauldron(p: Pen, side: number, y: number) {
  const x = 42 + side * 14;
  p.poly(`${x} ${y - 5}L${x + side * 9} ${y - 9}L${x + side * 7} ${y + 1}`, STEEL);
  p.ball(x, y + 1, 7, 6, STEEL);
  p.line(x - 5, y + 5, x + 5, y + 5, TRIM[1], 2);
}

interface KnightPose {
  drop?: number;
  look?: number;
  eyes?: boolean;
  left?: Pt;
  right?: Pt;
  feet?: [left: number, right: number];
  lift?: [left: number, right: number];
  sway?: number;
  back?: () => void;
  front?: () => void;
  hem?: number;
}

/**
 * The figure facing front. drop: how far the torso sinks; left and right: the hands;
 * back and front draw the weapons behind or in front of the body.
 */
function knight(
  p: Pen,
  {
    drop = 0,
    look = 1,
    eyes = true,
    left = [25, 57],
    right = [60, 57],
    feet = [8, 8],
    lift = [0, 0],
    sway = 0,
    back,
    front,
    hem = 74,
  }: KnightPose = {},
) {
  const y = 38 + drop;
  cape(p, { top: y + 3, sway, hem });
  back?.();
  leg(p, -1, 56 + drop, feet[0], lift[0]);
  leg(p, 1, 56 + drop, feet[1], lift[1]);
  trunk(p, y);
  arm(p, -1, y, left);
  arm(p, 1, y, right);
  pauldron(p, -1, y);
  pauldron(p, 1, y);
  helm(p, 42, y - 9, look, eyes);
  front?.();
}

/** Seated: knees forward, the greatsword planted between the feet */
function seated(p: Pen, look: number, eyes: boolean) {
  const y = 42;
  cape(p, { top: y + 2, hem: 66, wide: 17 });
  trunk(p, y);
  for (const side of [-1, 1]) {
    const x = 42 + side * 10;
    p.limb(42 + side * 6, 59, 4.6, x, 62, 4.8, PLATE);
    p.limb(x, 63, 4.4, x, 72, 3.8, STEEL);
    p.ball(x, 62, 4.4, 3.6, TRIM);
    p.poly(`${x - 5} 76L${x - 4} 71L${x + 4} 71L${x + 5} 76`, STEEL);
  }
  greatsword(p, 42, 47, 0, 1, 29);
  arm(p, -1, y, [40, 49]);
  arm(p, 1, y, [44, 51]);
  pauldron(p, -1, y);
  pauldron(p, 1, y);
  helm(p, 42, y - 9 + (look ? 0 : 3), look, eyes);
}

const resting = (p: Pen) => () => greatsword(p, 63, 52, 0.12, 1, 24);

const kneelingKnight = (p: Pen, look: number) =>
  knight(p, {
    drop: 11,
    look,
    left: [45, 52],
    right: [50, 52],
    feet: [13, 11],
    hem: 77,
    front: () => greatsword(p, 48, 50, 0, 1, 27),
  });

const DRAVOK_POSES = {
  asleep: (p: Pen) => seated(p, 0, false),
  gaze: (p: Pen) => seated(p, 1, true),
  rise: (p: Pen) => knight(p, { drop: 5, left: [27, 60], right: [60, 56], front: resting(p) }),
  stand: (p: Pen) => knight(p, { right: [62, 53], front: resting(p) }),
  // laugh: head thrown back, shoulders jerking
  laugh0: (p: Pen) => knight(p, { look: 2, left: [28, 56], right: [62, 53], front: resting(p) }),
  laugh1: (p: Pen) => knight(p, { drop: 2, look: 2, left: [28, 58], right: [62, 53], front: resting(p) }),
  crouch: (p: Pen) =>
    knight(p, {
      drop: 8,
      left: [24, 62],
      right: [61, 60],
      feet: [11, 11],
      hem: 76,
      front: () => greatsword(p, 62, 58, 0.9, 0.44, 24),
    }),
  leap: (p: Pen) =>
    knight(p, {
      left: [22, 46],
      right: [62, 44],
      feet: [11, 7],
      lift: [5, 9],
      hem: 62,
      front: () => greatsword(p, 63, 43, 0.62, -0.78, 32),
    }),
  raise: (p: Pen) =>
    knight(p, { left: [22, 52], right: [61, 30], front: () => greatsword(p, 62, 28, 0.1, -1, 27) }),
  walk0: (p: Pen) =>
    knight(p, {
      left: [25, 58],
      right: [62, 55],
      lift: [0, 3],
      sway: 1,
      front: () => greatsword(p, 62, 54, 0.45, 0.89, 24),
    }),
  walk1: (p: Pen) =>
    knight(p, {
      drop: 1,
      left: [25, 56],
      right: [62, 57],
      lift: [3, 0],
      sway: -1,
      front: () => greatsword(p, 62, 56, 0.45, 0.89, 24),
    }),
  aim: (p: Pen) =>
    knight(p, {
      left: [27, 58],
      right: [63, 33],
      feet: [10, 8],
      front: () => spear(p, 63, 32, -0.3, 0.95, 24, 18),
    }),
  thrown: (p: Pen) => knight(p, { drop: 2, left: [23, 50], right: [57, 64], feet: [8, 11] }),
  heave: (p: Pen) =>
    knight(p, {
      drop: 1,
      left: [50, 25],
      right: [57, 24],
      feet: [10, 10],
      back: () => greatsword(p, 56, 22, 0.72, -0.69, 34),
    }),
  slash: (p: Pen) =>
    knight(p, {
      drop: 4,
      left: [30, 65],
      right: [25, 66],
      feet: [11, 11],
      sway: 3,
      front: () => greatsword(p, 24, 66, -0.8, 0.5, 26),
    }),
  // the fan: three spears gripped in the raised fist
  fan: (p: Pen) =>
    knight(p, {
      left: [27, 58],
      right: [63, 33],
      feet: [11, 9],
      front: () => [-0.75, 0.15, -0.3].forEach((dx) => spear(p, 63, 32, dx, Math.sqrt(1 - dx * dx), 22, 17)),
    }),
  beckon: (p: Pen) => knight(p, { left: [19, 30], right: [62, 55], front: resting(p) }),
  hurled: (p: Pen) => knight(p, { drop: 2, left: [26, 65], right: [62, 53], front: resting(p) }),
  // kneeling, hanging on the greatsword; the other two only in the finale: the slit still lit
  kneel: (p: Pen) => kneelingKnight(p, 1),
  kneelLow: (p: Pen) => kneelingKnight(p, 0),
  dazed: (p: Pen) =>
    knight(p, {
      drop: 11,
      look: 0,
      eyes: false,
      left: [45, 52],
      right: [50, 52],
      feet: [13, 11],
      hem: 77,
      front: () => greatsword(p, 48, 50, 0, 1, 27),
    }),
};

// ----- The warhorse, in profile facing right: black, barded, mane, tail and fetlocks of embers -----
// Arched neck, broad chest, small bent head: a war horse. The hooves rest on row 90

const RIDE_W = 124;
const RIDE_H = 100;
const RIDE_FEET = 90;
const COAT = ['#12101c', '#232035', '#3a3553', '#5d5680'];
const FAR_COAT = ['#0c0a14', '#181525', '#232035'];
const EMBERS = ['#a32030', '#ff5a26', '#ffc04a'];

/** The four phases of the gallop, then standing. For each leg: knee and hoof; the first two are the hind legs */
/** A step of the gallop, or standing still */
type Gait = 0 | 1 | 2 | 3 | 'still';

const GAITS: Record<Gait, { up: number; tail?: number; legs: number[][] }> = {
  0: {
    up: -3,
    tail: 0,
    legs: [
      [44, 72, 53, 79],
      [52, 73, 62, 80],
      [87, 73, 77, 79],
      [95, 70, 86, 78],
    ],
  }, // gathered
  1: {
    up: -1,
    tail: -3,
    legs: [
      [39, 75, 47, 88],
      [47, 75, 56, 88],
      [94, 69, 102, 77],
      [100, 64, 110, 69],
    ],
  }, // pushing
  2: {
    up: 0,
    tail: -5,
    legs: [
      [27, 74, 16, 84],
      [33, 76, 24, 88],
      [93, 73, 101, 86],
      [101, 67, 112, 76],
    ],
  }, // stretched
  3: {
    up: 1,
    tail: -2,
    legs: [
      [24, 70, 11, 73],
      [29, 73, 17, 80],
      [83, 77, 80, 89],
      [91, 77, 94, 89],
    ],
  }, // landing
  still: {
    up: 0,
    legs: [
      [30, 76, 34, 89],
      [37, 77, 41, 89],
      [83, 77, 82, 89],
      [90, 77, 90, 89],
    ],
  },
};
const HIPS = [
  [34, 60],
  [40, 62],
  [82, 62],
  [88, 60],
];

function horseLeg(p: Pen, i: number, [kx, ky, fx, fy]: readonly number[], up: number) {
  const [x, y] = HIPS[i];
  const coat = i % 2 ? COAT : FAR_COAT;
  const hind = i < 2;
  p.limb(x, y + up, hind ? 8 : 6.5, kx, ky + up / 2, 3.6, coat);
  p.limb(kx, ky + up / 2, 3.4, fx, fy - 4, 2.3, coat);
  // the tuft of embers above the hoof, which trails behind
  p.poly(
    `${fx - 3} ${fy - 7}L${fx + 3} ${fy - 7}L${fx + 4} ${fy - 2}L${fx - 8} ${fy - 1}L${fx - 5} ${fy - 4}`,
    EMBERS.slice(0, 2),
    0,
    false,
  );
  p.poly(
    `${fx - 2} ${fy - 4}L${fx + 3} ${fy - 4}L${fx + 5} ${fy + 1}L${fx - 3} ${fy + 1}`,
    [STEEL[1], STEEL[2]],
    0,
    false,
  );
}

function horseTail(p: Pen, up: number, lift?: number) {
  if (lift === undefined)
    return p.poly('27 48L18 50L13 60L12 72L16 84L20 76L22 80L26 66L29 58', EMBERS, 0, false);
  const y = up + lift;
  p.poly(
    `28 ${46 + up}L18 ${44 + y}L8 ${46 + y}L1 ${52 + y}L9 ${52 + y}L2 ${60 + y}L12 ${57 + y}L8 ${65 + y}L20 ${58 + y}L29 ${55 + up}`,
    EMBERS,
    0,
    false,
  );
}

/** The caparison: one cloth on the croup and one on the chest, edged with gold */
function caparison(p: Pen, up: number) {
  const at = (points: number[][]) => points.map(([x, y]) => `${x} ${y + up}`).join('L');
  p.poly(
    at([
      [24, 49],
      [30, 43],
      [52, 45],
      [54, 66],
      [49, 71],
      [44, 66],
      [38, 73],
      [33, 67],
      [27, 72],
      [23, 60],
    ]),
    CRIMSON,
  );
  p.poly(
    at([
      [70, 45],
      [80, 42],
      [91, 47],
      [96, 55],
      [94, 66],
      [89, 71],
      [85, 66],
      [79, 72],
      [74, 66],
      [70, 68],
    ]),
    CRIMSON,
  );
  for (const [x1, y1, x2, y2] of [
    [25, 64, 33, 64],
    [33, 64, 53, 62],
    [71, 63, 84, 63],
    [84, 63, 95, 62],
  ])
    p.line(x1, y1 + up, x2, y2 + up, TRIM[1]);
  for (const [x, y] of [
    [38, 54],
    [82, 54],
  ])
    p.poly(
      at([
        [x, y - 5],
        [x + 4, y],
        [x, y + 5],
        [x - 4, y],
      ]),
      TRIM,
      0,
      false,
    );
}

/** Arched neck and head bent onto the chest; the chanfron has a spike on the forehead */
function horseHead(p: Pen, up: number) {
  const at = (points: number[][]) => points.map(([x, y]) => `${x} ${y + up}`).join('L');
  p.poly(
    at([
      [85, 16],
      [84, 6],
      [90, 13],
    ]),
    FAR_COAT,
  );
  p.poly(
    at([
      [64, 47],
      [69, 36],
      [76, 25],
      [84, 17],
      [92, 16],
      [97, 24],
      [94, 33],
      [94, 42],
      [97, 52],
      [88, 60],
      [72, 58],
    ]),
    COAT,
  );
  p.poly(
    at([
      [87, 15],
      [95, 15],
      [101, 21],
      [107, 32],
      [110, 39],
      [108, 44],
      [102, 44],
      [98, 37],
      [92, 33],
      [88, 25],
    ]),
    COAT,
  );
  p.poly(
    at([
      [89, 16],
      [89, 5],
      [95, 14],
    ]),
    COAT,
  );
  // mane in the wind, along the crest of the neck
  p.poly(
    at([
      [90, 11],
      [82, 10],
      [72, 13],
      [76, 17],
      [64, 20],
      [69, 24],
      [56, 29],
      [63, 32],
      [53, 39],
      [66, 41],
      [72, 34],
      [79, 25],
      [88, 17],
    ]),
    EMBERS,
    0,
    false,
  );
  // plates on the neck, chanfron, eye and nostril
  for (const [x1, y1, x2, y2] of [
    [75, 33, 90, 41],
    [80, 27, 92, 34],
  ])
    p.line(x1, y1 + up, x2, y2 + up, STEEL[3], 2);
  p.poly(
    at([
      [94, 15],
      [101, 20],
      [109, 34],
      [105, 36],
      [98, 27],
      [93, 21],
    ]),
    STEEL,
  );
  p.poly(
    at([
      [100, 19],
      [106, 18],
      [104, 25],
    ]),
    EDGE.slice(0, 2),
    0,
    false,
  );
  p.dot(97, 26 + up, SLIT, 2);
  p.dot(98, 25 + up, '#ffd0a0');
  p.dot(107, 40 + up, '#ff5a26');
  p.line(103, 42 + up, 95, 35 + up, TRIM[1]);
}

/** The neck comes down, the muzzle toward the ground */
function bowedHead(p: Pen) {
  p.poly('66 46L76 43L88 45L99 52L106 60L102 68L94 64L88 62L76 62', COAT);
  p.poly('97 52L105 54L109 62L109 74L107 81L101 81L99 73L96 63', COAT);
  p.poly('98 54L104 45L106 55', COAT);
  p.poly('103 53L96 43L90 45L84 38L80 43L72 38L72 45L64 45L76 50L90 51', EMBERS, 0, false);
  p.poly('104 54L110 62L110 76L106 77L104 64', STEEL);
  p.poly('109 63L114 64L110 68', EDGE.slice(0, 2), 0, false);
  p.dot(103, 64, SLIT, 2);
  p.dot(103, 78, '#ff5a26');
}

/** step: 0 to 3 at the gallop, 'still' standing, 'bow' standing with the head bowed */
function steed(p: Pen, step: Gait | 'bow') {
  const { up, tail, legs } = GAITS[step === 'bow' ? 'still' : step];
  horseLeg(p, 0, legs[0], up);
  horseLeg(p, 2, legs[2], up);
  horseTail(p, up, tail);
  const body = [
    [23, 56],
    [25, 47],
    [32, 42],
    [42, 42],
    [54, 46],
    [66, 43],
    [78, 42],
    [92, 47],
    [97, 56],
    [91, 66],
    [78, 70],
    [62, 68],
    [48, 65],
    [36, 69],
    [26, 65],
  ];
  p.poly(body.map(([x, y]) => `${x} ${y + up}`).join('L'), COAT);
  horseLeg(p, 1, legs[1], up);
  horseLeg(p, 3, legs[3], up);
  if (step !== 'bow') horseHead(p, up);
  caparison(p, up);
  if (step === 'bow') bowedHead(p);
}

/** In the saddle, lance couched */
function rider(p: Pen, step: 0 | 1 | 2 | 3) {
  const y = GAITS[step].up;
  const flap = step % 2 ? 0 : 5;
  p.poly(
    `52 ${23 + y}L40 ${29 + y}L20 ${30 + flap + y}L27 ${36 + flap + y}L17 ${42 + flap + y}L40 ${47 + y}L58 ${44 + y}`,
    CRIMSON,
    0,
    false,
  );
  p.poly(`48 ${40 + y}L52 ${46 + y}L70 ${46 + y}L73 ${39 + y}L70 ${49 + y}L50 ${49 + y}`, TRIM, 0, false); // the saddle
  p.limb(59, 45 + y, 5, 67, 54 + y, 4, PLATE);
  p.limb(67, 54 + y, 3.8, 63, 65 + y, 3.4, STEEL);
  p.poly(`60 ${70 + y}L61 ${65 + y}L67 ${66 + y}L70 ${70 + y}`, STEEL);
  p.poly(`49 ${25 + y}L66 ${25 + y}L64 ${45 + y}L51 ${45 + y}`, STEEL);
  p.line(51, 44 + y, 64, 44 + y, TRIM[1], 2);
  spear(p, 68, 37 + y, 1, -0.05, 26, 42);
  p.limb(58, 30 + y, 4, 60, 39 + y, 3.4, PLATE);
  p.limb(60, 39 + y, 3.4, 68, 37 + y, 3, STEEL);
  p.ball(68, 37 + y, 3.6, 3.4, PLATE);
  p.ball(57, 27 + y, 7, 6, STEEL);
  p.line(52, 31 + y, 62, 31 + y, TRIM[1], 2);
  // helm in profile
  const h = 18 + y;
  p.ball(60, h, 9.5, 10, STEEL);
  p.poly(`61 ${h - 1}L71 ${h - 1}L70 ${h + 6}L64 ${h + 10}L60 ${h + 7}`, PLATE);
  p.line(63, h, 70, h, '#07060c', 4);
  p.line(66, h, 70, h, SLIT, 2);
  p.limb(56, h - 5, 3, 50, h - 9, 2.2, HORN);
  p.limb(50, h - 9, 2.2, 51, h - 15, 0.8, HORN);
}

// ----- The lancer knights: the suits of armour of the throne room, brought to life -----

const LANCER_W = 56;
const LANCER_H = 78;
const LANCER_FEET = 70;
const GUARD_STEEL = ['#2c3040', '#4c5266', '#7c8498', '#b4bccc'];

interface LancerPose {
  drop?: number;
  hand?: Pt;
  lift?: number;
  armed?: () => void;
}

/** hand: the right hand; armed(p) draws the spear in front */
function lancer(p: Pen, { drop = 0, hand = [41, 46], lift = 0, armed }: LancerPose) {
  const y = 32 + drop;
  for (const side of [-1, 1]) {
    const x = 28 + side * 5;
    const foot = LANCER_FEET - (side > 0 ? lift : lift / 2);
    p.limb(x, y + 18, 3.6, x + side, foot - 4, 3, GUARD_STEEL);
    p.poly(
      `${x - 4 + side} ${foot}L${x - 3 + side} ${foot - 4}L${x + 3 + side} ${foot - 4}L${x + 5 + side} ${foot}`,
      STEEL,
    );
  }
  p.poly(`20 ${y}L36 ${y}L34 ${y + 15}L22 ${y + 15}`, GUARD_STEEL);
  p.poly(`24 ${y + 2}L32 ${y + 2}L32 ${y + 24}L28 ${y + 27}L24 ${y + 24}`, CRIMSON, 0, false); // the surcoat
  p.line(22, y + 15, 34, y + 15, TRIM[1], 2);
  p.limb(18, y + 3, 3, 15, y + 15, 2.6, GUARD_STEEL);
  p.limb(38, y + 3, 3, ...hand, 2.6, GUARD_STEEL);
  for (const x of [17, 39]) p.ball(x, y + 1, 5, 4.4, GUARD_STEEL);
  // closed helm, plume and lit slit
  p.poly(`27 ${y - 16}L30 ${y - 25}L20 ${y - 24}L13 ${y - 17}L22 ${y - 19}`, CRIMSON, 0, false);
  p.ball(28, y - 9, 6.8, 8, GUARD_STEEL);
  p.line(23, y - 9, 33, y - 9, '#07060c', 3);
  for (const x of [25, 31]) p.dot(x, y - 9, SLIT, 2);
  armed?.();
  p.ball(...hand, 2.8, 2.8, STEEL);
}

const LANCER_POSES = {
  stand: (p: Pen) => lancer(p, { armed: () => spear(p, 43, 44, 0, -1, 25, 28) }),
  leap: (p: Pen) => lancer(p, { lift: 7, hand: [43, 32], armed: () => spear(p, 43, 32, 0.4, -0.92, 24, 18) }),
  aim: (p: Pen) => lancer(p, { drop: 1, hand: [43, 24], armed: () => spear(p, 43, 24, -0.25, 0.97, 20, 18) }),
  thrown: (p: Pen) => lancer(p, { drop: 3, hand: [42, 54] }),
};
const LANCER_ART: Record<string, Sprite> = {};
for (const [name, pose] of Object.entries(LANCER_POSES)) {
  Object.defineProperty(LANCER_ART, name, {
    get: lazy(() => sculpt(LANCER_W, LANCER_H, pose)),
    enumerable: true,
  });
}

const DRAVOK_ART: Record<string, Sprite> = {};
const dravokLazy = (name: string, make: () => Sprite) =>
  Object.defineProperty(DRAVOK_ART, name, { get: lazy(make), enumerable: true });

for (const [name, pose] of Object.entries(DRAVOK_POSES)) dravokLazy(name, () => sculpt(DRA_W, DRA_H, pose));
for (const step of [0, 1, 2, 3] as const) {
  for (const [name, mounted] of [
    ['ride', true],
    ['steed', false],
  ] as const) {
    const paint = (p: Pen) => {
      steed(p, step);
      if (mounted) rider(p, step);
    };
    dravokLazy(`${name}R${step}`, () => sculpt(RIDE_W, RIDE_H, paint));
    dravokLazy(`${name}L${step}`, () => sculpt(RIDE_W, RIDE_H, (p) => p.flipped(RIDE_W / 2, () => paint(p))));
  }
}

for (const step of ['still', 'bow'] as const) {
  dravokLazy(`steedR${step}`, () => sculpt(RIDE_W, RIDE_H, (p) => steed(p, step)));
  dravokLazy(`steedL${step}`, () =>
    sculpt(RIDE_W, RIDE_H, (p) => p.flipped(RIDE_W / 2, () => steed(p, step))),
  );
}

/** cx: its axis; feet: the height it stands on */
function drawDravok(pose: string, cx: number, feet: number) {
  const onHorse = pose.startsWith('ride') || pose.startsWith('steed');
  drawSprite(DRAVOK_ART[pose], cx - (onHorse ? RIDE_W : DRA_W) / 2, feet - (onHorse ? RIDE_FEET : DRA_FEET));
}

// ----- Shields and shots -----

const KITE_W = 22;
const KITE_H = 26;
/** Whole and cracked */
const KITES = [false, true].map((cracked) =>
  sculpt(KITE_W, KITE_H, (p) => {
    p.poly('3 3L11 1L19 3L19 13L16 19L11 24L6 19L3 13', TRIM);
    p.poly('5 5L11 3L17 5L17 13L14 18L11 21L8 18L5 13', PLATE);
    p.poly('11 6L15 11L11 17L7 11', CRIMSON.slice(1), 0, false);
    p.dot(10, 9, '#ff7a6a', 2);
    if (!cracked) return;
    p.line(16, 4, 11, 10, '#ffe9c0');
    p.line(11, 10, 14, 13, '#ffe9c0');
    p.line(14, 13, 8, 19, '#ffe9c0');
    p.line(11, 10, 6, 11, '#ffe9c0');
  }),
);

/** Spear in flight, at nine angles like Kaelen's arrows */
SHOT_LOOKS.lance = {
  tilts: Array.from({ length: 9 }, (_, i) =>
    sculpt(37, 37, (p) => {
      const a = (i - 4) * DARK_ARROW_TILT;
      spear(p, 18, 18, Math.sin(a), Math.cos(a), 16, 8);
    }),
  ),
  glow: 'rgba(255,70,60,.4)',
};

/** The slash: a crescent SLASH_W wide, belly down */
const SLASH_H = 20;
const SLASH_ART = lazy(() =>
  sculpt(
    SLASH_W,
    SLASH_H,
    (p) => {
      const arc = (depth: number, rise: number, y0: number) =>
        Array.from({ length: 15 }, (_, i) => {
          const k = i / 7 - 1;
          return [35 + k * 34, y0 + depth * Math.sqrt(1 - k * k) - rise * Math.abs(k)];
        });
      const moon = (outer: number[][], inner: number[][], ramp: Ramp) =>
        p.poly([...outer, ...inner.reverse()].map((q) => q.join(' ')).join('L'), ramp, 0, false);
      moon(arc(16, 0, 2), arc(3, 0, 1), ['#a32030']);
      moon(arc(14, 0, 2), arc(6, 0, 1), ['#ff5a4a']);
      moon(arc(12.5, 0, 2), arc(9, 0, 1), ['#fff0d8']);
    },
    { ink: '#3d0a16' },
  ),
);
