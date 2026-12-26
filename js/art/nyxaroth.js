// Nyxaroth, the Wing of Night: a black dragon in armour. Facing front like the other bosses: big head, slender neck and torso,
// ram horns ringed with gold. The body's axis is at x = NYX_AXIS; look turns the head to one side.

const NYX_W = 184;
const NYX_H = 168;
const NYX_ABOVE = 26; // room above the design coordinates, for the raised wings
const NYX_AXIS = 92;
const WYRM = ['#0b0912', '#191724', '#2b2839', '#474459'];
const WYRM_SNOUT = ['#0f0d18', '#221f2f', '#373448', '#55526a'];
const WYRM_WING = ['#12101f', '#231f3d', '#37325c', '#524c80'];
const WYRM_BELLY = ['#1f1a22', '#4a3d42', '#75625c', '#a08a78'];
const WYRM_HORN = ['#3c3328', '#6e6250', '#a09276', '#cdc0a0'];
const WYRM_STEEL = ['#14121c', '#33313f', '#55536a', '#83819c'];
const WYRM_GOLD = ['#6e4a0c', '#a87616', '#e0b030', '#ffe27a'];
const WYRM_FIRE = ['#a02c08', '#e8641a', '#ffb12a', '#fff0a0'];
const WYRM_RUBY = ['#5e0c18', '#a81c2c', '#ff4b55'];
const WYRM_FANG = ['#f0e6cc'];

/** Wings: elbow, wrist and four fingers, as distance from the axis and height */
const NYX_WINGS = {
  high: {
    elbow: [28, 50],
    wrist: [38, 12],
    tips: [
      [74, 4],
      [84, 34],
      [74, 64],
      [46, 86],
    ],
  },
  mid: {
    elbow: [30, 56],
    wrist: [44, 26],
    tips: [
      [78, 34],
      [82, 66],
      [66, 92],
      [40, 102],
    ],
  },
  low: {
    elbow: [32, 62],
    wrist: [52, 46],
    tips: [
      [82, 72],
      [76, 98],
      [56, 110],
      [36, 110],
    ],
  },
  // spread forward: gust
  gust: {
    elbow: [32, 52],
    wrist: [56, 34],
    tips: [
      [86, 14],
      [89, 48],
      [82, 82],
      [50, 104],
    ],
  },
  // swept back: dive
  swept: {
    elbow: [26, 44],
    wrist: [40, 20],
    tips: [
      [52, -6],
      [66, 6],
      [66, 30],
      [44, 60],
    ],
  },
};

const nyxPoints = (list) => list.map((q) => q.join(' ')).join('L');
const between = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function nyxWing(p, { elbow, wrist, tips }) {
  const at = ([d, y]) => [NYX_AXIS - d, y];
  const shoulder = [11, 76];
  const ends = [...tips, [10, 108]];
  // four membranes with a notched edge, in alternating tones
  tips.forEach((tip, i) => {
    const next = ends[i + 1];
    const hub = i === 3 ? elbow : wrist;
    const cloth = [wrist, tip, between(between(tip, next, 0.5), hub, 0.22), next];
    if (i === 3) cloth.push(shoulder, elbow);
    p.poly(nyxPoints(cloth.map(at)), [WYRM_WING[i % 2 ? 1 : 2]]);
    if (i % 2) return;
    p.poly(
      nyxPoints([wrist, between(wrist, tip, 0.8), between(wrist, between(tip, next, 0.3), 0.72)].map(at)),
      [WYRM_WING[3]],
      0,
      false,
    );
  });
  for (const tip of tips) p.line(...at(wrist), ...at(tip), WYRM[0], 2);
  p.limb(...at(shoulder), 4.5, ...at(elbow), 3.6, WYRM);
  p.limb(...at(elbow), 3.6, ...at(wrist), 2.8, WYRM);
  // claw and golden bracer on the wrist
  const [x, y] = at(wrist);
  p.limb(x, y, 2.2, x + 2, y - 9, 0.4, WYRM_HORN);
  p.ball(x, y + 1, 3.4, 2.6, WYRM_GOLD);
}

/** Ram horn, all of a piece, with grooves and three golden rings */
function ramHorn(p, x, y) {
  const curl = [
    [13, 28, 6.5],
    [21, 21, 6.8],
    [31, 20, 6.6],
    [40, 26, 6.2],
    [44, 36, 5.6],
    [42, 47, 4.8],
    [35, 54, 3.6],
    [28, 53, 1],
  ].map(([d, h, r]) => [x - d, y + h, r]);
  const run = (grow, ramp) =>
    curl.slice(1).forEach(([bx, by, br], i) => {
      const [ax, ay, ar] = curl[i];
      p.limb(ax, ay, ar + grow, bx, by, br + grow, ramp, false);
    });
  run(1, ['#1c0f18']);
  run(0, WYRM_HORN);
  for (const [a, b, c, d] of [
    [29, 14, 28, 26],
    [39, 19, 33, 28],
    [49, 32, 38, 34],
    [44, 53, 38, 45],
  ])
    p.line(x - a, y + b, x - c, y + d, WYRM_HORN[1]);
  for (const [a, b, c, d] of [
    [21, 14, 22, 27],
    [46, 25, 36, 31],
    [48, 44, 37, 40],
  ]) {
    p.line(x - a, y + b, x - c, y + d, WYRM_GOLD[0], 4);
    p.line(x - a, y + b, x - c, y + d, WYRM_GOLD[2], 2);
  }
}

const NYX_EYE = [
  'kkk.........',
  'kekkkk......',
  'keggGkkk....',
  'keggGGkgkk..',
  '.kegggkggekk',
  '..kkeeekgeek',
  '....kkkkkkk.',
];

/** x, y: where the head is; look: -1 left, 1 right; open: how far the jaw drops */
function nyxHead(p, x, y, { look = 0, open = 0, lit = 0, shut = false }) {
  const nose = x + look * 5; // the snout juts out: turning the head moves it further
  p.mirror(x, () => {
    // spikes of the crown and the cheek
    for (const [x1, y1, x2, y2, r] of [
      [14, 32, 30, 4, 4.8],
      [6, 26, 14, -4, 4.6],
      [18, 50, 34, 64, 4],
    ]) {
      p.limb(x - x1, y1 + y, r, x - x2, y2 + y, 0.5, WYRM);
      p.limb(x - x1 * 0.4 - x2 * 0.6, y1 * 0.4 + y2 * 0.6 + y, r * 0.52, x - x2, y2 + y, 0.5, WYRM_HORN);
    }
  });
  // jaw and mouth
  p.poly(
    nyxPoints(
      [
        [-15, 58],
        [15, 58],
        [13, 70 + open],
        [7, 75 + open],
        [-7, 75 + open],
        [-13, 70 + open],
      ].map(([a, b]) => [nose + a, b + y]),
    ),
    WYRM,
  );
  if (open) {
    p.poly(
      nyxPoints(
        [
          [-12, 60],
          [12, 60],
          [9, 70 + open],
          [-9, 70 + open],
        ].map(([a, b]) => [nose + a, b + y]),
      ),
      lit >= 1 ? WYRM_FIRE : ['#2a0508', '#4e0b10', '#7c141a'],
      0,
      false,
    );
    p.mirror(nose, () => {
      for (const d of [8, 3])
        p.poly(
          nyxPoints([
            [nose - d - 2, 71 + open + y],
            [nose - d + 2, 71 + open + y],
            [nose - d, 66 + open + y],
          ]),
          WYRM_FANG,
          0,
          false,
        );
    });
  }
  // skull and cheeks
  p.ball(x, 41 + y, 25, 18, WYRM);
  p.mirror(x, () =>
    p.poly(
      nyxPoints(
        [
          [-22, 44],
          [-12, 48],
          [-13, 60],
          [-20, 56],
          [-26, 50],
        ].map(([a, b]) => [x + a, b + y]),
      ),
      WYRM,
    ),
  );
  // snout
  p.poly(
    nyxPoints(
      [
        [-9, 41],
        [9, 41],
        [15, 56],
        [14, 64],
        [8, 67],
        [-8, 67],
        [-14, 64],
        [-15, 56],
      ].map(([a, b]) => [nose + a, b + y]),
    ),
    WYRM_SNOUT,
  );
  p.mirror(nose, () => {
    p.dot(nose - 7, 57 + y, WYRM[0], 3);
    p.dot(nose - 7, 57 + y, WYRM_FIRE[1]);
    for (const [d, len] of [
      [11, 10],
      [6, 5],
      [2, 4],
    ])
      p.poly(
        nyxPoints([
          [nose - d - 2, 65 + y],
          [nose - d + 2, 65 + y],
          [nose - d, 65 + len + y],
        ]),
        WYRM_FANG,
        0,
        false,
      );
  });
  const face = x + look * 2;
  p.mirror(face, () => {
    if (shut) p.line(face - 21, 40 + y, face - 12, 44 + y, WYRM[0], 2);
    else p.map(face - 23, 37 + y, NYX_EYE, { k: '#07060c', e: '#e8641a', g: '#ffb12a', G: '#fff0a0' });
    p.poly(
      nyxPoints(
        [
          [-25, 37],
          [-21, 30],
          [-8, 37],
          [-7, 45],
          [-14, 41],
        ].map(([a, b]) => [face + a, b + y]),
      ),
      WYRM,
    );
  });
  // steel chanfron edged with gold, coming down over the snout, with a ruby
  p.poly(
    nyxPoints(
      [
        [-15, 30],
        [-8, 24],
        [0, 14],
        [8, 24],
        [15, 30],
        [7, 35],
        [3, 48],
        [0, 52],
        [-3, 48],
        [-7, 35],
      ].map(([a, b]) => [face + a + (b > 40 ? look * 2 : 0), b + y]),
    ),
    WYRM_GOLD,
  );
  p.poly(
    nyxPoints(
      [
        [-10, 30],
        [-5, 26],
        [0, 19],
        [5, 26],
        [10, 30],
        [4, 33],
        [1, 45],
        [-1, 45],
        [-4, 33],
      ].map(([a, b]) => [face + a, b + y]),
    ),
    WYRM_STEEL,
    0,
    false,
  );
  p.ball(face, 30 + y, 3.6, 4.4, WYRM_RUBY);
  p.dot(face - 1, 28 + y, '#ffd0d0');
  p.mirror(x, () => ramHorn(p, x, y));
}

function nyxTail(p, swing) {
  const path = [
    [6, 116, 6],
    [20, 128, 5.4],
    [36, 131, 4.6],
    [48, 124, 3.6],
    [52, 113, 2.8],
  ];
  path
    .slice(1)
    .forEach(([d, y, r], i) =>
      p.limb(
        NYX_AXIS + path[i][0],
        path[i][1] + (i ? swing : 0),
        path[i][2],
        NYX_AXIS + d,
        y + swing,
        r,
        WYRM,
      ),
    );
  // golden ring and steel blade at the tip
  const [x, y] = [NYX_AXIS + 52, 112 + swing];
  p.poly(
    nyxPoints([
      [x - 6, y],
      [x, y - 17],
      [x + 8, y - 1],
      [x + 1, y + 4],
    ]),
    WYRM_STEEL,
  );
  p.ball(x, y + 3, 4.4, 2.6, WYRM_GOLD);
}

/** Chest, legs and armour. lit: glowing belly, from 0 to 1; claws: legs stretched forward */
function nyxBody(p, { lit = 0, claws = false }) {
  const x = NYX_AXIS;
  p.mirror(x, () => {
    const drop = claws ? 4 : 0;
    p.ball(x - 12, 115, 7.5, 9.5, WYRM);
    p.limb(x - 15, 119, 5, x - 17, 130 + drop, 3.6, WYRM);
    p.ball(x - 18, 133 + drop, 7, claws ? 5 : 3.6, WYRM);
    for (const d of [-5, -1, 3])
      p.limb(x - 18 + d, 134 + drop, 1.6, x - 19 + d, 137.5 + drop * 1.6, 0.6, WYRM_HORN);
    // greave: it follows the leg
    p.limb(x - 15.5, 119, 5.2, x - 17, 128 + drop, 4.2, WYRM_STEEL);
    p.line(x - 20, 116, x - 11, 116, WYRM_GOLD[2]);
    p.line(x - 21, 130 + drop, x - 13, 130 + drop, WYRM_GOLD[2]);
  });
  p.ball(x, 107, 13, 15, WYRM);
  // breastplate fitted to the chest, with a golden edge
  p.ball(x, 90, 17, 17, WYRM_GOLD);
  p.ball(x, 88.5, 17, 16.5, WYRM_STEEL, false);
  // belly plates: they light up from the bottom toward the throat
  const burning = (k) => (lit >= k ? WYRM_FIRE : WYRM_BELLY);
  [
    [117, 6],
    [111, 7.5],
    [105, 8.5],
    [99, 9],
    [93, 9.5],
  ].forEach(([y, r], i) => p.ball(x, y, r, 4.4, burning((i + 1) / 5)));
  p.mirror(x, () => {
    // arms with bracers
    p.limb(x - 18, 82, 4.6, x - 24, 95, 3.6, WYRM);
    p.limb(x - 24, 95, 3.6, x - 17, 104, 3, WYRM);
    for (const d of [-3, 0, 3]) p.limb(x - 16 + d * 0.6, 104, 1.5, x - 14 + d, 109, 0.4, WYRM_HORN);
    p.limb(x - 21, 89, 4.2, x - 23.5, 94, 3.9, WYRM_STEEL);
    p.line(x - 27, 96, x - 20, 97, WYRM_GOLD[2]);
    // pauldron: two round plates, one over the other
    p.ball(x - 18.5, 85, 5.6, 5, WYRM_STEEL);
    p.line(x - 23, 88, x - 15, 89, WYRM_GOLD[2]);
    p.ball(x - 17, 79, 6.6, 5.6, WYRM_STEEL);
    p.line(x - 22, 82, x - 13, 83, WYRM_GOLD[2]);
    p.dot(x - 17, 78, WYRM_RUBY[2], 2);
  });
  // thin collar with the big ruby
  p.ball(x, 76, 11.5, 3.4, WYRM_GOLD);
  p.poly(
    nyxPoints([
      [x - 6, 77],
      [x + 6, 77],
      [x, 90],
    ]),
    WYRM_GOLD,
  );
  p.ball(x, 82, 3.4, 4, WYRM_RUBY);
  p.dot(x - 1, 80, '#ffd0d0');
}

/** The neck, from the gorget to the nape, with the throat plates */
function nyxNeck(p, headX, headY, lit) {
  p.limb(NYX_AXIS, 80, 11, headX, headY + 54, 9.5, WYRM);
  for (const k of [0.1, 0.4, 0.7])
    p.ball(
      NYX_AXIS + (headX - NYX_AXIS) * k,
      78 + (headY + 56 - 78) * k,
      6.5,
      3.6,
      lit >= 0.75 ? WYRM_FIRE : WYRM_BELLY,
    );
}

const NYX_LIFT = 15; // how far the neck lifts the head

/** wings: pose of the wings; dip: how far the head drops; swing: tail */
function nyxaroth(p, { wings = 'mid', dip = 0, swing = 0, ...rest }) {
  p.mirror(NYX_AXIS, () => nyxWing(p, NYX_WINGS[wings]));
  nyxTail(p, swing);
  const [x, y] = [NYX_AXIS + (rest.look || 0) * 7, dip - NYX_LIFT];
  nyxNeck(p, x, y, rest.lit || 0);
  nyxBody(p, rest);
  nyxHead(p, x, y, rest);
}

const NYX_POSES = {
  // wingbeat: up, halfway, down, halfway
  fly0: { wings: 'high', dip: 1, swing: 1 },
  fly1: { wings: 'mid' },
  fly2: { wings: 'low', dip: -1, swing: -1 },
  fly3: { wings: 'mid' },
  // the gust: wings forward and back
  gust0: { wings: 'gust', open: 4 },
  gust1: { wings: 'low', open: 4, dip: 1 },
  spit: { wings: 'mid', open: 8, lit: 1, dip: 2 },
  dive: { wings: 'swept', open: 9, dip: 5, claws: true, swing: -3 },
  roar: { wings: 'gust', open: 12, dip: -2 },
  dazed: { wings: 'low', open: 5, dip: 5, shut: true },
};
// it inhales turning toward the side the breath will start from, then breathes. L: toward the left, R: toward the right
for (const [side, look] of [
  ['L', -1],
  ['R', 1],
]) {
  for (const [i, lit] of [0.25, 0.5, 0.75].entries())
    NYX_POSES[`inhale${side}${i}`] = { wings: 'high', look, lit, dip: -1 - i };
  NYX_POSES[`breath${side}`] = { wings: 'mid', look, lit: 1, open: 11, dip: 3 };
}

const NYX_ART = {};
for (const [name, look] of Object.entries(NYX_POSES)) {
  Object.defineProperty(NYX_ART, name, {
    get: lazy(() => sculpt(NYX_W, NYX_H, (p) => nyxaroth(p, look), { oy: NYX_ABOVE })),
    enumerable: true,
  });
}

const NYX_BURNING = new Set(['#ffb12a', '#fff0a0', '#e8641a'].map(pack));

/** In the dark: only eyes and fire remain */
const NYX_DARK = {};
for (const name of Object.keys(NYX_POSES)) {
  Object.defineProperty(NYX_DARK, name, {
    get: lazy(() =>
      offscreen(NYX_W, NYX_H, () => {
        g.drawImage(NYX_ART[name], 0, 0);
        const image = g.getImageData(0, 0, NYX_W, NYX_H);
        const cells = new Uint32Array(image.data.buffer);
        for (let i = 0; i < cells.length; i++) if (!NYX_BURNING.has(cells[i])) cells[i] = 0;
        g.putImageData(image, 0, 0);
      }),
    ),
    enumerable: true,
  });
}

// ----- The breath: a column of fire from the mouth to the ground, three flickers; it is drawn in front of him -----

const NYX_JET_W = 96;
const NYX_JET_H = 250;
/** The mouth in the breathL and breathR poses */
const NYX_MOUTH = { L: [80, 85], R: [104, 85] };

const NYX_JET = [0, 1, 2].map((frame) =>
  lazy(() =>
    sculpt(
      NYX_JET_W,
      NYX_JET_H,
      (p) => {
        const tongue = (top, wide, ramp, seed) => {
          const sides = [-1, 1].map((side) => {
            const edge = [];
            for (let y = 0; y <= NYX_JET_H - 6; y += 14) {
              const flick =
                Math.sin(y * 0.09 - frame * 2.1 + seed + side) * (2 + y * 0.016) +
                ((y / 14 + frame) & 1 ? 2.5 : 0);
              edge.push([
                NYX_JET_W / 2 + side * (top + (wide - top) * Math.sqrt(y / NYX_JET_H) + flick),
                y + 2,
              ]);
            }
            return edge;
          });
          p.poly(nyxPoints([...sides[0], ...sides[1].reverse()]), [ramp], 0, false);
        };
        tongue(6, 38, '#d84a08', 0);
        tongue(4, 28, '#ff8a1e', 1);
        tongue(2, 18, '#ffc23a', 2);
        tongue(1, 8, '#fff0a0', 3);
        // the blaze that opens when it touches the ground
        const [cx, floor] = [NYX_JET_W / 2, NYX_JET_H - 8];
        for (const [reach, high, color] of [
          [46, 9, '#d84a08'],
          [37, 7, '#ff8a1e'],
          [25, 5, '#ffc23a'],
          [12, 3, '#fff0a0'],
        ]) {
          p.ball(cx, floor, reach, Math.min(high, 6), [color], false);
          for (const side of [-1, 1])
            p.limb(
              cx + side * reach * 0.8,
              floor,
              3,
              cx + side * reach * 0.95,
              floor - high - ((frame + (side > 0 ? 1 : 0)) % 3) * 3,
              0.6,
              [color],
              false,
            );
        }
      },
      { ink: '#5e1010' },
    ),
  ),
);
