// Arrows, bonuses, enemy shots and hearts

const ARROW = pixel(
  8,
  16,
  () => {
    box('#8a5a2e', 3, 4, 2, 9);
    facet('4 0L7.5 6L0.5 6', '#e8f0ff', 0.8);
    facet('1 11L4 9L7 11L7 16L4 13L1 16', '#e0465a', 0.6);
  },
  2,
);

const BOMB = pixel(
  20,
  28,
  () => {
    bar('M10 8L10 24', 2.4, '#8a5a2e');
    facet('10 0L18 11L13 15L7 15L2 11', '#ff8a1e', 1.6);
    facet('10 4L14 11L10 14L6 11', '#ffd23f', 0);
    facet('3 20L10 16L17 20L17 27L10 23L3 27', '#c2222f', 1);
  },
  2,
);

/** Quiver: the triple arrow */
const QUIVER = pixel(
  18,
  20,
  () => {
    facet('4 8L14 8L13 19L5 19', '#8a5a2e', 1.4);
    box('#ffd23f', 4, 11, 10, 2);
    for (const x of [5, 9, 13])
      facet(`${x} 0L${x + 2.5} 5L${x + 1} 5L${x + 1} 9L${x - 1} 9L${x - 1} 5L${x - 2.5} 5`, '#e8f0ff', 0.8);
  },
  2,
);

/** Shield rune */
const RUNE = pixel(
  18,
  20,
  () => {
    facet('9 1L17 5L15 14L9 19L3 14L1 5', '#2f7fd0', 1.6);
    facet('9 1L17 5L15 14L9 19', '#215a9a', 0);
    shape('M9 5L9 15M9 5L13 8L9 10M9 10L5 13', null, 1.8, '#d8f4ff');
  },
  2,
);

/** Stone: rebuilds the barricades */
const STONES = pixel(
  18,
  20,
  () => {
    facet('3 5L15 5L17 8L17 18L1 18L1 8', '#8a93aa', 1.6);
    box('#7fb86a', 3, 5, 12, 2);
    box('#565c74', 2, 12, 14, 1);
    for (const [x, y] of [
      [9, 7],
      [5, 13],
      [12, 13],
    ])
      box('#565c74', x, y, 1, 5);
  },
  2,
);

const HEART = pixel(
  12,
  11,
  () => {
    facet('6 10L1 5L1 2L3 1L6 3L9 1L11 2L11 5', '#e8323f', 1.2);
    box('#ffb0b6', 3, 3, 2, 2);
  },
  1,
);

function drawHearts(count: number, right = W - 5, y = 4) {
  for (let i = 0; i < count; i++) drawSprite(HEART, right - 12 - i * 14, y);
}

/** Only the blade, point up: the one that pokes out of the ground */
const TRAP_BLADE = sculpt(9, 31, (p) => {
  p.map(
    1,
    1,
    ['...T...', '...T...', '..TTt..', '..TTt..', ...Array(8).fill('.TTTtt.'), ...Array(17).fill('.TTwtn.')],
    { T: '#f0f6ff', t: '#9fb0cc', w: '#ffffff', n: '#6a7894' },
  );
});

/** Look and glow of each enemy shot */
// Things that fall and turn over: each shape is a list of corners [x, y] around its centre
const TUMBLE_TURNS = 8;
const TUMBLE_SIZE = 23; // side of the drawing, with room for the corners as it turns

/** Every shape in every turn: [shape][turn]. The light always comes from the top left; scars: scratches [x1, y1, x2, y2] */
/** One shape of a stone or a skull: its outline, its scratches, its second face */
interface Stone {
  corners: number[][];
  scars: number[][];
  side?: number[][];
}

const spinning = (
  shapes: Stone[],
  { tones, scar, ink, face }: { tones: Ramp; scar: string; ink: string; face?: Ramp },
) =>
  shapes.map(({ corners, scars, side = [] }) =>
    Array.from({ length: TUMBLE_TURNS }, (_, i) =>
      sculpt(
        TUMBLE_SIZE,
        TUMBLE_SIZE,
        (p) => {
          const a = (i / TUMBLE_TURNS) * Math.PI * 2;
          const c = TUMBLE_SIZE / 2;
          const at = (x: number, y: number): [number, number] => [
            c + Math.cos(a) * x - Math.sin(a) * y,
            c + Math.sin(a) * x + Math.cos(a) * y,
          ];
          const path = (points: number[][]) =>
            points
              .map(([x, y]) =>
                at(x, y)
                  .map((v) => v.toFixed(1))
                  .join(' '),
              )
              .join('L');
          p.poly(path(corners), tones, 0, false);
          if (side.length) p.poly(path(side), face as Ramp, 0, false); // who has a side has its tones
          for (const [x1, y1, x2, y2] of scars) p.line(...at(x1, y1), ...at(x2, y2), scar);
        },
        { ink },
      ),
    ),
  );

// The rocks of Gorm's vault: big, squared, split by a crack
const CRAGS = spinning(
  [
    {
      corners: [
        [-8, -2],
        [-4, -7],
        [3, -7],
        [8, -3],
        [7, 4],
        [2, 8],
        [-5, 6],
      ],
      scars: [
        [-3, -5, 0, 0],
        [0, 0, -2, 5],
        [0, 0, 5, 1],
      ],
    },
    {
      corners: [
        [-7, -5],
        [1, -8],
        [7, -5],
        [8, 2],
        [4, 7],
        [-4, 7],
        [-8, 2],
      ],
      scars: [
        [4, -5, 1, -1],
        [1, -1, 3, 4],
        [1, -1, -5, 1],
      ],
    },
    {
      corners: [
        [-6, -6],
        [5, -7],
        [8, 0],
        [5, 6],
        [-2, 8],
        [-8, 3],
      ],
      scars: [
        [-5, -1, 0, -2],
        [0, -2, 4, -5],
        [0, -2, 1, 5],
      ],
    },
  ],
  { tones: ['#2b2527', '#443b3a', '#6d625c', '#93867b', '#b9aca0'], scar: '#2b2527', ink: '#0f0b10' },
);

// Flakes of wall, plaster on one side and brick on the other: Dravok's gallery coming apart
const PLASTER = spinning(
  [
    {
      corners: [
        [-9, -1],
        [-5, -6],
        [5, -5],
        [9, 1],
        [4, 6],
        [-6, 5],
      ],
      side: [
        [-9, -1],
        [-6, 5],
        [4, 6],
        [5, 2],
        [-4, 1],
      ],
      scars: [[0, -4, 2, 0]],
    },
    {
      corners: [
        [-6, -4],
        [1, -6],
        [7, -2],
        [5, 3],
        [-1, 6],
        [-7, 2],
      ],
      side: [
        [7, -2],
        [5, 3],
        [-1, 6],
        [0, 2],
        [4, -1],
      ],
      scars: [[-4, -3, -1, 0]],
    },
    {
      corners: [
        [-7, 3],
        [-5, -4],
        [0, -3],
        [3, -6],
        [7, 2],
        [0, 5],
      ],
      side: [
        [-7, 3],
        [0, 5],
        [7, 2],
        [3, 1],
        [-3, 1],
      ],
      scars: [[3, -4, 1, 0]],
    },
  ],
  {
    tones: ['#77707c', '#a09a9e', '#c6beb4', '#e4dccc'],
    face: ['#4a2c28', '#7e4c3a', '#a56a4c'],
    scar: '#77707c',
    ink: '#1a1020',
  },
);

// The goblins' sling stones
const PEBBLES = spinning(
  [
    {
      corners: [
        [-4, -1],
        [-1, -4],
        [3, -3],
        [5, 1],
        [1, 4],
        [-3, 3],
      ],
      scars: [[-1, -2, 1, 1]],
    },
  ],
  { tones: ['#3a3f52', '#6a7088', '#9aa2b6', '#c8cedb'], scar: '#3a3f52', ink: '#141420' },
);

const VENOM_TILT = 0.2; // between one slant and the next, as for every slanted shot (DARK_ARROW_TILT)

const SHOT_LOOKS: Record<string, ShotLook> = {
  knife: {
    // a real knife, drawn in eight positions as it spins
    frames: Array.from({ length: 8 }, (_, i) =>
      sculpt(19, 19, (p) => {
        const a = (i * Math.PI) / 4;
        const [dx, dy] = [Math.sin(a), Math.cos(a)];
        const at = (along: number, side = 0): [number, number] => [
          9 + dx * along - dy * side,
          9 + dy * along + dx * side,
        ];
        p.line(...at(-7), ...at(-3), '#8a5a2e', 2);
        p.dot(...at(-7.5), '#e0a82a', 2);
        p.line(...at(-2, -3), ...at(-2, 3), '#e0a82a', 2);
        p.line(...at(-1), ...at(8), '#f0f6ff', 2);
        p.line(...at(-1, 1), ...at(5, 1), '#8f9fc0');
      }),
    ),
    glow: 'rgba(200,225,255,.35)',
  },
  // the maceman's spiked ball, in eight positions as it rolls
  spike: {
    frames: Array.from({ length: 8 }, (_, i) =>
      sculpt(19, 19, (p) => {
        for (let k = 0; k < 6; k++) {
          const a = (k / 6 + i / 48) * Math.PI * 2;
          const [dx, dy] = [Math.sin(a), Math.cos(a)];
          p.line(9 + dx * 3, 9 + dy * 3, 9 + dx * 7, 9 + dy * 7, '#c0cade');
        }
        p.ball(9, 9, 4.6, 4.6, ['#181a22', '#323846', '#545e72', '#8490a6', '#c0cade']);
      }),
    ),
    glow: 'rgba(200,215,255,.45)',
  },
  // the green flames of Morvane's archers
  flamelet: {
    sprite: sculpt(8, 11, (p) => {
      p.poly('4 0L6 4L7 7L5 10L3 10L1 7L2 4', ['#1f5a18', '#3fa82c', '#8dff5a'], 0);
      p.dot(4, 7, '#e8ffc8', 2);
    }),
    inset: [1, 3],
    glow: 'rgba(120,255,80,.4)',
  },
  // the echo of Mimeth's copies: a porcelain arrow, point down
  echo: {
    sprite: sculpt(9, 16, (p) => {
      p.line(4, 2, 4, 10, '#ffffff');
      p.poly('0 1L4 4L8 1L8 5L4 8L0 5', ['#a02050', '#d84a78', '#ff9ab4'], 0.1);
      p.poly('1 9L7 9L4 15', ['#d84a78', '#ff9ab4', '#ffffff'], 0.1);
    }),
    inset: [1, 2],
    glow: 'rgba(255,140,180,.75)',
  },
  // the crystals of Gorm's golems and their shards
  gem: {
    sprite: sculpt(11, 15, (p) => {
      p.poly('5 0L10 5L8 12L5 14L2 12L0 5', ['#2a1250', '#4a2490', '#7a48d0', '#b090ff', '#f0e4ff'], 0.1);
      p.line(5, 2, 5, 11, '#f0e4ff');
    }),
    inset: [2, 4],
    glow: 'rgba(190,130,255,.5)',
  },
  shard: {
    sprite: sculpt(7, 10, (p) => {
      p.poly('3 0L6 4L3 9L0 4', ['#4a2490', '#7a48d0', '#b090ff'], 0.1);
      p.line(3, 2, 3, 6, '#f0e4ff');
    }),
    inset: [0, 2],
    glow: 'rgba(190,130,255,.4)',
  },
  // a spit of venom: a fat drop with its tail behind and a droplet that comes off
  venom: {
    tilts: Array.from({ length: 9 }, (_, i) =>
      sculpt(
        21,
        21,
        (p) => {
          const a = (i - 4) * VENOM_TILT;
          const at = (along: number, side = 0): [number, number] => [
            10 + Math.sin(a) * along + Math.cos(a) * side,
            10 + Math.cos(a) * along - Math.sin(a) * side,
          ];
          const tail = [at(-6), at(2, 3.4), at(2, -3.4)].map((point) => point.join(' ')).join('L');
          p.poly(tail, ['#4f9a1c'], 0, false);
          p.ball(...at(3), 3.8, 3.8, ['#2c7a14', '#6cc420', '#b4f04a'], false);
          p.dot(...at(2, -1), '#f2ffd0', 2);
          p.dot(...at(-9, 1), '#6cc420', 2);
        },
        { ink: '#12300c' },
      ),
    ),
    glow: 'rgba(150,255,60,.5)',
  },
  // acid rain: a long thin drop
  acid: {
    sprite: sculpt(8, 16, (p) => {
      p.line(3, 1, 3, 8, '#7be030');
      p.ball(3.5, 10.5, 2.4, 3, ['#3fa01c', '#7be030', '#d8ff8a'], false);
    }),
    inset: [1, 8],
    glow: 'rgba(150,255,60,.4)',
  },
  // Vessara's big drop, which splits in mid-air
  blob: {
    sprite: sculpt(16, 18, (p) => {
      p.ball(8, 11, 5.5, 5.5, ['#2c7a14', '#5fc424', '#a8f04a'], false);
      p.poly('8 1L11 8L5 8', ['#5fc424'], 0, false);
      p.dot(6, 9, '#f2ffd0', 2);
    }),
    inset: [5, 5],
    glow: 'rgba(150,255,60,.6)',
  },
  rock: { tumble: PEBBLES, glow: 'rgba(200,210,240,.3)' },
  crag: { tumble: CRAGS, glow: 'rgba(200,180,160,.25)' },
  plaster: { tumble: PLASTER, crumbs: ['#c6beb4', '#7e4c3a', '#a09a9e'], glow: 'rgba(235,225,240,.3)' },
};
