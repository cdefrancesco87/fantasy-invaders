// Morvane, the Graveless: a buried, wasted king. Crooked crown, white hair, ribs with soul fire, staff.
// The axis is at x = 48; row 92 (plus MOR_ABOVE) is the bottom of the hittable silhouette, the rags hang lower

const MOR_W = 96;
const MOR_ABOVE = 18; // extra room for the flame of the raised staff
const MOR_H = 104 + MOR_ABOVE;
const MOR_FEET = 92 + MOR_ABOVE;
const MOR_EYES = 56; // how far they sit above the bottom of the silhouette

const SHROUD = ['#0a181c', '#123036', '#1e4a50', '#327074'];
const SHROUD_LINING = ['#12090e', '#240f18', '#3a1824'];
const OLD_BONE = ['#4e4238', '#a3937a', '#e0d4b4', '#fffbea'];
const GRAVE_GOLD = ['#5c3c12', '#b07a20', '#f0c64a'];
const DEAD_HAIR = ['#5e6a70', '#a8b6b8', '#e4eeea'];
const STAFF_WOOD = ['#2a1a18', '#4c3228', '#7a5640'];
const GHOST_FIRE = ['#0f3a1c', '#23802e', '#66d03c', '#dcffa0'];
const HOLLOW = '#0b0a12';

/** A tongue of fire: wide at the bottom, it snakes upward and ends in a point. turn scrolls the wave upward */
function fireTongue(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  lean: number,
  turn: number,
  color: string,
) {
  const [left, right]: [string[], string[]] = [[], []];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const mid = x + lean * t * t + Math.sin(t * 5 - turn) * w * 0.55 * t;
    const half = w * (1 - t) ** 0.75 * (0.62 + 0.62 * Math.sin(t * 2.6 + 0.1));
    left.push(`${mid - half} ${y - h * t}`);
    right.unshift(`${mid + half} ${y - h * t}`);
  }
  p.poly([...left, ...right].join('L'), [color], 0, false);
}

/** Spectral flame: thin tongues of different heights, lighter inside, and loose sparks. Base at (x, y), h high */
function ghostFlame(p: Pen, x: number, y: number, w: number, h: number, lean = 0, turn = lean) {
  const tongues = [
    [-0.72, 0.26, 0.5, 2],
    [0.7, 0.28, 0.6, 4],
    [-0.34, 0.36, 0.76, 1],
    [0.36, 0.34, 0.68, 5],
    [0, 0.5, 1, 0],
  ];
  [1, 0.68, 0.36].forEach((k, layer) => {
    for (const [dx, wide, tall, shift] of tongues) {
      if (layer === 2 && tall < 0.65) continue;
      const beat = 1 + 0.12 * Math.sin(turn + shift * 2);
      fireTongue(
        p,
        x + dx * w,
        y,
        w * wide * k,
        h * tall * k * beat,
        lean * tall,
        turn + shift,
        GHOST_FIRE[layer + 1],
      );
    }
  });
  if (h < 30) return;
  for (const [dx, at] of [
    [-0.6, 0.1],
    [0.65, 0.45],
    [0.2, 0.8],
  ]) {
    const rise = (at + turn / (Math.PI * 2)) % 1;
    p.dot(
      x + dx * w + Math.sin(rise * 6) * 2,
      y - h * (0.55 + rise * 0.42),
      GHOST_FIRE[rise > 0.6 ? 1 : 2],
      rise > 0.6 ? 1 : 2,
    );
  }
}

/** Morvane's skull: crooked crown, hollow cheekbones, long thin hair. open: the mouth; eyes: lit */
function lichSkull(p: Pen, x: number, y: number, { eyes = true, open = false, sway = 0 } = {}) {
  for (const side of [-1, 1]) {
    p.poly(
      `${x + side * 5} ${y - 8}L${x + side * 10} ${y - 5}L${x + side * 12 + sway} ${y + 8}L${x + side * 10 + sway * 2} ${y + 24}L${x + side * 8 + sway} ${y + 14}L${x + side * 6} ${y + 17}L${x + side * 6} ${y + 2}`,
      DEAD_HAIR,
    );
  }
  const jaw = open ? 3 : 0;
  p.poly(
    `${x - 5} ${y + 5}L${x + 5} ${y + 5}L${x + 3.5} ${y + 12 + jaw}L${x + 1.5} ${y + 14 + jaw}L${x - 1.5} ${y + 14 + jaw}L${x - 3.5} ${y + 12 + jaw}`,
    OLD_BONE,
  );
  p.ball(x, y - 1, 9, 8.5, OLD_BONE);
  p.poly(`${x - 8} ${y + 2}L${x + 8} ${y + 2}L${x + 5} ${y + 8}L${x - 5} ${y + 8}`, OLD_BONE, 0, false);
  for (const side of [-1, 1]) {
    const at = (n: number) => x + side * n;
    p.poly(
      `${at(1.6)} ${y}L${at(7)} ${y - 2}L${at(7)} ${y + 2.5}L${at(4)} ${y + 4.5}L${at(1.6)} ${y + 2.5}`,
      [HOLLOW],
      0,
      false,
    );
    p.line(at(7), y + 5, at(5), y + 8, OLD_BONE[0]); // the hollow cheek
    if (!eyes) continue;
    p.ball(at(4.2), y + 1, 1.6, 1.3, [GHOST_FIRE[2]], false);
    p.dot(at(4.2), y + 0.6, '#f8ffe0');
  }
  p.poly(`${x} ${y + 3}L${x + 1.6} ${y + 6}L${x - 1.6} ${y + 6}`, [HOLLOW], 0, false);
  p.line(x - 3, y + 9, x + 3, y + 9, HOLLOW, 1 + jaw);
  for (const dx of [-3, -1, 1, 3]) p.dot(x + dx, y + 8, OLD_BONE[3]);
  p.poly(
    `${x - 9} ${y - 5}L${x - 11} ${y - 14}L${x - 6} ${y - 10}L${x - 4} ${y - 18}L${x} ${y - 11}L${x + 4} ${y - 20}L${x + 6} ${y - 12}L${x + 11} ${y - 16}L${x + 9} ${y - 6}`,
    GRAVE_GOLD,
  );
  p.line(x - 8, y - 6, x + 8, y - 7, GRAVE_GOLD[0]);
  p.dot(x, y - 9, GHOST_FIRE[2], 2);
}

/** Bone forearm coming out of a narrow ragged sleeve; (dx, dy) is where the fingers point, without gripping */
function boneArm(p: Pen, side: number, hand: Pt, dir: number[] | null) {
  const x = 48 + side * 10;
  const elbow: Pt = [(x + hand[0]) / 2 + side * 3, (55 + hand[1]) / 2 + 2];
  p.limb(...elbow, 1.5, ...hand, 1.4, OLD_BONE);
  p.limb(x, 54, 3.4, ...elbow, 3, SHROUD);
  // the flap hanging from the elbow
  p.poly(
    `${elbow[0] - 3} ${elbow[1] - 1}L${elbow[0] + 3} ${elbow[1] - 1}L${elbow[0] + side * 3} ${elbow[1] + 11}L${elbow[0] + side} ${elbow[1] + 7}L${elbow[0] - side * 2} ${elbow[1] + 9}`,
    SHROUD,
  );
  p.ball(...hand, 2.2, 2.2, OLD_BONE);
  if (!dir) {
    for (const dy of [-1.5, 0.5, 2.5])
      p.line(hand[0] - 2, hand[1] - 1 + dy, hand[0] + 2, hand[1] - 1 + dy, OLD_BONE[2]);
    return;
  }
  const n = Math.hypot(...dir);
  for (const turn of [-0.6, -0.2, 0.2, 0.6]) {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const [ux, uy] = [(dir[0] * c - dir[1] * s) / n, (dir[0] * s + dir[1] * c) / n];
    p.limb(
      hand[0] + ux * 2,
      hand[1] + uy * 2,
      0.9,
      hand[0] + ux * 8,
      hand[1] + uy * 8,
      0.55,
      OLD_BONE,
      false,
    );
  }
}

// short: the flame does not go past the crown, or up high it would end under the boss's name
function deathStaff(p: Pen, x: number, top: number, bottom: number, flare: number) {
  p.line(x, top + 8, x + 1, bottom, STAFF_WOOD[1], 3);
  p.line(x - 1, top + 8, x, bottom, STAFF_WOOD[2]);
  ghostFlame(p, x, top + 3, 5 + flare / 2, 11 + flare / 2, flare);
  for (const side of [-1, 1]) p.limb(x + side * 2, top + 10, 1.5, x + side * 6, top + 2, 0.6, OLD_BONE);
  p.ball(x, top + 6, 4, 4, OLD_BONE);
  for (const side of [-1, 1]) p.dot(x + side * 2, top + 6, HOLLOW, 2);
  p.line(x - 1, top + 9, x + 1, top + 9, HOLLOW);
}

/** Narrow ribs, the soul fire inside, the spine going down into the empty robe */
function ribcage(p: Pen) {
  p.poly('41 53L55 53L53 70L48 74L43 70', [HOLLOW], 0, false);
  p.ball(48, 62, 3.8, 6, [GHOST_FIRE[1]], false);
  p.ball(48, 63, 2.4, 4, [GHOST_FIRE[2]], false);
  p.ball(48, 64, 1.2, 2, [GHOST_FIRE[3]], false);
  for (let i = 0; i < 4; i++)
    for (const side of [-1, 1])
      p.limb(48, 55 + i * 4, 0.9, 48 + side * (7 - i), 56.5 + i * 4, 0.8, OLD_BONE, false);
  p.line(48, 52, 48, 72, OLD_BONE[1], 2);
  for (let i = 0; i < 3; i++) p.ball(48, 75 + i * 4, 1.9 - i * 0.3, 1.5, OLD_BONE);
}

interface LichPose {
  sway?: number;
  wide?: number;
  open?: boolean;
  eyes?: boolean;
  left?: Pt;
  point?: Pt;
  right?: Pt;
  staff?: [top: number, bottom: number] | null;
  flare?: number;
  head?: number;
}

function lich(
  p: Pen,
  {
    sway = 0,
    wide = 0,
    open = false,
    eyes = true,
    left = [27, 72],
    point = [-0.4, 1],
    right = [70, 62],
    staff = [31, 88],
    flare = 0,
    head = 0,
  }: LichPose = {},
) {
  const s = (n: number) => n + sway;
  const w = (n: number) => n * (1 + wide);
  // narrow cloak, which opens only at the bottom and ends in rags
  p.poly(
    `40 50L56 50L${48 + w(10)} 66L${s(48 + w(13))} 80L${s(48 + w(18))} 93L${s(48 + w(11))} 88L${s(48 + w(9))} 98L${s(48 + w(4))} 89L${s(48)} 101L${s(48 - w(4))} 90L${s(48 - w(8))} 99L${s(48 - w(10))} 88L${s(48 - w(17))} 95L${s(48 - w(13))} 79L${48 - w(10)} 66`,
    SHROUD,
  );
  p.poly(`43 56L53 56L${s(54)} 78L${s(52)} 90L${s(48)} 82L${s(44)} 91L${s(42)} 77`, SHROUD_LINING, 0, false);
  p.line(40, 62, s(37), 86, SHROUD[3]);
  p.line(57, 62, s(60), 85, SHROUD[0]);
  ribcage(p);
  if (staff) deathStaff(p, right[0], ...staff, flare);
  boneArm(p, 1, right, staff ? null : [0.4, 1]);
  boneArm(p, -1, left, point);
  // high pointed collar, closed by a small skull
  for (const side of [-1, 1]) {
    const x = (n: number) => 48 + side * n;
    p.poly(
      `${x(2)} 55L${x(7)} 48L${x(15)} 40L${x(14)} 49L${x(17)} 54L${x(12)} 56L${x(9)} 60L${x(6)} 56`,
      SHROUD,
    );
    p.line(x(4), 54, x(13), 43, GRAVE_GOLD[1]);
  }
  p.ball(48, 48 + head / 2, 2, 5, OLD_BONE);
  lichSkull(p, 48, 36 + head, { open, eyes, sway });
  p.ball(48, 54.5, 2.6, 2.4, OLD_BONE);
  p.dot(47, 54, HOLLOW);
  p.dot(49, 54, HOLLOW);
}

/** Scattered bones converging on the figure: k from 0 (on the ground) to 1 */
function gatheringBones(p: Pen, k: number) {
  const at = ([x0, y0]: readonly [number, number], [x1, y1]: readonly [number, number]): Pt => [
    x0 + (x1 - x0) * k,
    y0 + (y1 - y0) * k,
  ];
  for (const [from, to, a] of [
    [[20, 90], [34, 62], 0],
    [[31, 92], [41, 74], 2],
    [[62, 92], [55, 74], 1],
    [[75, 90], [62, 62], 3],
    [[41, 93], [45, 80], 1],
    [[54, 93], [50, 86], 0],
  ] as const) {
    const [x, y] = at(from, to);
    const turn = a + k * 4;
    p.limb(
      x - Math.cos(turn) * 5,
      y - Math.sin(turn) * 5 * k,
      1.3,
      x + Math.cos(turn) * 5,
      y + Math.sin(turn) * 5 * k,
      1.3,
      OLD_BONE,
    );
  }
  for (const y of [0, 1, 2, 3])
    p.line(...at([40, 92], [42 + y, 56 + y * 4]), ...at([56, 92], [54 - y, 56 + y * 4]), OLD_BONE[2]);
  lichSkull(p, 48, 80 - 44 * k, { eyes: false });
}

const MORVANE_POSES = {
  bones0: (p: Pen) => gatheringBones(p, 0.05),
  bones1: (p: Pen) => gatheringBones(p, 0.35),
  bones2: (p: Pen) => gatheringBones(p, 0.7),
  bones3: (p: Pen) => gatheringBones(p, 1),
  dark: (p: Pen) => lich(p, { eyes: false }),
  rest0: (p: Pen) => lich(p),
  rest1: (p: Pen) => lich(p, { sway: 1, left: [27, 71], right: [70, 61], staff: [30, 87], flare: 1 }),
  show: (p: Pen) =>
    lich(p, {
      open: true,
      wide: 0.2,
      left: [23, 40],
      point: [-0.3, -1],
      right: [73, 46],
      staff: [28, 85],
      flare: 3,
    }),
  // points the hand: the skulls set off
  aim: (p: Pen) =>
    lich(p, { left: [31, 74], point: [0.2, 1], right: [71, 58], staff: [30, 87], flare: 2, sway: -1 }),
  cast: (p: Pen) =>
    lich(p, {
      open: true,
      left: [36, 78],
      point: [0.35, 1],
      right: [72, 55],
      staff: [29, 86],
      flare: 3,
      sway: -2,
    }),
  // the staff to the sky: raises the dead, calls the wall or the Vice
  raise: (p: Pen) =>
    lich(p, {
      open: true,
      wide: 0.15,
      left: [25, 34],
      point: [-0.2, -1],
      right: [71, 43],
      staff: [27, 84],
      flare: 4,
      sway: 1,
    }),
};

const MORVANE_ART: Record<string, Sprite> = {};
for (const [name, pose] of Object.entries(MORVANE_POSES)) {
  lazyEntry(MORVANE_ART, name, () => sculpt(MOR_W, MOR_H, pose, { oy: MOR_ABOVE }));
}

/** cx: its axis; feet: the bottom of the silhouette */
const drawMorvane = (pose: string, cx: number, feet: number) =>
  drawSprite(MORVANE_ART[pose], cx - MOR_W / 2, feet - MOR_FEET);

// ----- His skull alone, for the finale -----

const LONE_W = 40;
const LONE_H = 50;
const LONE_MID = 24; // the row of the eyes
const LONE_SKULL: Record<string, Sprite> = {};
for (const [name, look] of Object.entries({ lit: { open: true }, wide: {}, dead: { eyes: false } })) {
  Object.defineProperty(LONE_SKULL, name, {
    get: lazy(() => sculpt(LONE_W, LONE_H, (p) => lichSkull(p, 20, LONE_MID, look))),
  });
}

const BLAZE_W = 60;
const BLAZE_H = 80;
const BLAZE_FRAMES = 6;
/** The blaze: shows where he reappears, burns at the sides of the Vice and in the finale wraps the skull */
const BLAZES = Array.from({ length: BLAZE_FRAMES }, (_, i) =>
  lazy(() =>
    sculpt(
      BLAZE_W,
      BLAZE_H,
      (p) => {
        const turn = (i / BLAZE_FRAMES) * Math.PI * 2;
        ghostFlame(p, 30, 79, 23, 68, Math.sin(turn) * 3, turn);
      },
      { ink: '#08210f' },
    ),
  ),
);

const TOMBSTONE_W = 40;
const TOMBSTONE_H = 46;
const TOMBSTONE = lazy(() =>
  sculpt(TOMBSTONE_W, TOMBSTONE_H, (p) => {
    const rock = ['#262c3a', '#444c60', '#6a7488', '#949eb0'];
    p.poly('8 42L8 14L12 6L20 3L28 6L32 14L32 42', rock);
    p.poly('4 45L4 39L36 39L36 45', rock);
    p.line(20, 10, 20, 26, rock[0], 3);
    p.line(14, 15, 26, 15, rock[0], 3);
    p.line(12, 31, 28, 31, rock[0]);
    p.line(14, 34, 26, 34, rock[0]);
    p.line(30, 20, 26, 26, rock[0]);
    p.line(26, 26, 29, 32, rock[0]);
    p.ball(9, 40, 4, 2, ['#325030', '#4c7040', '#6e9452'], false);
    p.ball(28, 41, 5, 2, ['#325030', '#4c7040', '#6e9452'], false);
  }),
);

// ----- Skulls, skeletons, souls -----

/** The face of a small skull in its flame: slanted sockets, hollow cheekbones; eye paints what is in a socket */
function flameSkull(p: Pen, open: boolean, eye: (side: number) => void) {
  const drop = open ? 3 : 0;
  p.poly(`8 20L16 20L15 ${24 + drop}L13 ${26 + drop}L11 ${26 + drop}L9 ${24 + drop}`, OLD_BONE, 0, false);
  p.ball(12, 15, 7, 6, OLD_BONE, false);
  p.poly('5 16L19 16L16 22L8 22', OLD_BONE, 0, false);
  for (const side of [-1, 1]) {
    p.poly(
      `${12 + side * 1.4} 17L${12 + side * 6} 14L${12 + side * 6} 18L${12 + side * 3} 19.5`,
      [HOLLOW],
      0,
      false,
    );
    eye(side);
  }
  p.line(12, 19, 12, 20, HOLLOW);
  p.line(9, 22.5, 15, 22.5, HOLLOW, open ? 3 : 1);
  for (const x of [9.5, 11.5, 13.5]) p.dot(x, 22, OLD_BONE[3]);
}

const FLAME_SKULL_W = 24;
const FLAME_SKULL_H = 30;
/** Small skulls in a green flame; [four flickers], mouth closed and open */
const FLAME_SKULLS = [false, true].map((open) =>
  [0, 1, 2, 3].map((i) =>
    sculpt(
      FLAME_SKULL_W,
      FLAME_SKULL_H,
      (p) => {
        ghostFlame(p, 12, 23, 9, 21, 0, (i / 4) * Math.PI * 2);
        flameSkull(p, open, (side) => {
          p.dot(12 + side * 3.6, 17, GHOST_FIRE[3]);
          p.dot(12 + side * 5.5, 21, OLD_BONE[0]);
        });
      },
      { ink: '#08210f' },
    ),
  ),
);

const ARCHER_ART_W = 36;
const ARCHER_ART_H = 44;
const RAG = ['#3a1420', '#641f30', '#8e3040'];

/** Skeleton archer: ragged hood, green eyes, bone bow. The feet on row 41 */
function boneArcher(p: Pen, { step = 0, aim = false } = {}) {
  for (const side of [-1, 1]) {
    const foot = 18 + side * (4 + (step ? side * 2 : 0));
    p.limb(18 + side * 3, 29, 1.6, foot, 35, 1.4, OLD_BONE);
    p.limb(foot, 35, 1.4, foot, 40, 1.4, OLD_BONE);
    p.line(foot - 1, 41, foot + 2 * side, 41, OLD_BONE[2], 2);
  }
  p.poly('12 17L24 17L26 31L22 28L19 33L15 28L11 32', RAG);
  p.line(18, 19, 18, 27, OLD_BONE[1]);
  for (const y of [20, 23, 26]) p.line(15, y, 21, y, OLD_BONE[2]);
  // bow pointed down or at the side
  if (aim) {
    p.limb(12, 19, 1.5, 11, 28, 1.3, OLD_BONE);
    p.limb(24, 19, 1.5, 20, 24, 1.3, OLD_BONE);
    p.limb(4, 26, 1, 12, 31, 1.6, OLD_BONE);
    p.limb(12, 31, 1.6, 21, 27, 1, OLD_BONE);
    p.line(4, 26, 13, 21, '#d8ff8a');
    p.line(13, 21, 21, 27, '#d8ff8a');
    p.line(13, 21, 12, 36, OLD_BONE[3]);
    p.dot(12, 37, GHOST_FIRE[2], 3);
  } else {
    p.limb(12, 19, 1.5, 8, 26, 1.3, OLD_BONE);
    p.limb(24, 19, 1.5, 28, 26, 1.3, OLD_BONE);
    p.limb(5, 15, 1, 8, 26, 1.5, OLD_BONE);
    p.limb(8, 26, 1.5, 5, 36, 1, OLD_BONE);
    p.line(5, 15, 5, 36, '#d8ff8a');
  }
  p.poly('18 1L26 5L28 13L25 18L11 18L8 13L10 5', RAG);
  p.ball(18, 11, 6.5, 6, OLD_BONE);
  p.line(15, 17, 21, 17, OLD_BONE[1], 2);
  for (const x of [15, 21]) {
    p.ball(x, 11, 2, 2, [HOLLOW], false);
    p.dot(x, 11, GHOST_FIRE[2]);
  }
  p.dot(18, 14, HOLLOW);
}

const ARCHER_ART = {
  walk: [0, 1].map((step) => sculpt(ARCHER_ART_W, ARCHER_ART_H, (p) => boneArcher(p, { step }))),
  aim: sculpt(ARCHER_ART_W, ARCHER_ART_H, (p) => boneArcher(p, { aim: true })),
  /** The heap of bones on the cornice */
  pile: sculpt(ARCHER_ART_W, ARCHER_ART_H, (p) => {
    p.poly('6 42L10 36L20 34L28 38L31 42', RAG);
    p.limb(5, 41, 1.4, 15, 38, 1.3, OLD_BONE);
    p.limb(21, 40, 1.4, 31, 41, 1.3, OLD_BONE);
    p.limb(24, 37, 1.2, 30, 34, 1, OLD_BONE);
    p.ball(17, 36, 6, 5.4, OLD_BONE);
    for (const x of [14, 19]) p.ball(x, 37, 1.8, 1.8, [HOLLOW], false);
  }),
};

// ----- The souls: the wall and the vortices -----

const PHANTOM = ['#0f3a34', '#2c7a62', '#7cc8a0', '#dcf8dc'];
const VOID = '#06181a';

const SOUL_ART_W = 48;
const SOUL_ART_H = 60;
const SOUL_ART_MID = 36; // the row of the eyes
const SOUL_ART_FRAMES = 4;

/** A dead man's face: high forehead, hollow sockets, sunken cheeks, gaping jaw */
function deadFace(p: Pen, x: number, y: number, howl: number) {
  p.poly(
    `${x - 5} ${y + 3}L${x + 5} ${y + 3}L${x + 4} ${y + 11 + howl}L${x + 1.5} ${y + 14 + howl}L${x - 1.5} ${y + 14 + howl}L${x - 4} ${y + 11 + howl}`,
    PHANTOM.slice(1),
    0,
    false,
  );
  p.ball(x, y - 1.5, 6.6, 7, PHANTOM.slice(1), false);
  p.poly(`${x - 6.4} ${y}L${x + 6.4} ${y}L${x + 4.4} ${y + 6}L${x - 4.4} ${y + 6}`, [PHANTOM[2]], 0, false);
  for (const side of [-1, 1]) {
    const at = (n: number) => x + side * n;
    p.poly(
      `${at(0.9)} ${y + 1}L${at(5.6)} ${y - 2.4}L${at(5.4)} ${y + 2}L${at(3.4)} ${y + 4}L${at(1.2)} ${y + 3}`,
      [VOID],
      0,
      false,
    );
    p.line(at(5), y + 5, at(3.8), y + 9, PHANTOM[1]);
    p.line(at(1), y - 1, at(5), y - 4, PHANTOM[1]); // knitted brows
  }
  p.line(x, y + 4, x, y + 5, PHANTOM[1]);
  p.poly(
    `${x - 2.6} ${y + 7}L${x + 2.6} ${y + 7}L${x + 2} ${y + 11 + howl}L${x} ${y + 12.4 + howl}L${x - 2} ${y + 11 + howl}`,
    [VOID],
    0,
    false,
  );
}

/** Skeletal hand: long fingers curved downward */
function deadHand(p: Pen, x: number, y: number, side: number, curl: number) {
  p.ball(x, y, 1.9, 1.7, PHANTOM.slice(1), false);
  for (const [dx, len] of [
    [-2.2, 5],
    [-0.4, 7],
    [1.4, 6.5],
    [3, 4],
  ]) {
    p.line(x + side * dx * 0.6, y, x + side * dx, y + len * 0.55, PHANTOM[3]);
    p.line(x + side * dx, y + len * 0.55, x + side * (dx - curl), y + len, PHANTOM[2]);
  }
}

/** The three damned of the wall, repeating: hooded, long-haired, soldier with a broken helmet */
const DAMNED = [
  (p: Pen, x: number, y: number) => {
    p.poly(
      `${x} ${y - 16}L${x + 8} ${y - 9}L${x + 10} ${y + 3}L${x + 7} ${y + 14}L${x + 5} ${y + 2}L${x + 3} ${y - 6}L${x - 3} ${y - 6}L${x - 5} ${y + 2}L${x - 7} ${y + 14}L${x - 10} ${y + 3}L${x - 8} ${y - 9}`,
      PHANTOM.slice(0, 3),
      0,
      false,
    );
    p.line(x - 5, y - 7, x - 7, y + 3, PHANTOM[0]);
    p.line(x + 5, y - 7, x + 7, y + 3, PHANTOM[0]);
  },
  (p: Pen, x: number, y: number, wave: number) => {
    for (const side of [-1, 1])
      for (const [dx, len] of [
        [5, 13],
        [7, 17],
        [9, 9],
      ]) {
        p.limb(x + side * 3, y - 7, 1.8, x + side * dx, y + 2, 1.5, PHANTOM.slice(0, 3), false);
        p.limb(
          x + side * dx,
          y + 2,
          1.5,
          x + side * (dx + 1) + wave,
          y + len,
          0.6,
          PHANTOM.slice(0, 3),
          false,
        );
      }
    p.poly(
      `${x - 7} ${y - 3}L${x - 5} ${y - 8}L${x} ${y - 10}L${x + 5} ${y - 8}L${x + 7} ${y - 3}L${x + 2} ${y - 7}L${x} ${y - 5}L${x - 2} ${y - 7}`,
      [PHANTOM[1]],
      0,
      false,
    );
  },
  (p: Pen, x: number, y: number) => {
    p.poly(
      `${x - 8} ${y - 1}L${x - 7} ${y - 8}L${x - 2} ${y - 11}L${x + 1} ${y - 8}L${x + 3} ${y - 11}L${x + 7} ${y - 7}L${x + 8} ${y - 1}`,
      PHANTOM.slice(0, 3),
      0,
      false,
    );
    p.line(x - 8, y - 2, x + 8, y - 2, PHANTOM[0]);
    p.line(x, y - 7, x, y + 4, PHANTOM[1], 2);
    p.line(x - 7, y - 1, x - 7, y + 7, PHANTOM[1], 2);
  },
];

/** A soul of the wall. [who][whole, wounded][flicker] */
const SOUL_ART = DAMNED.map((garb, who) =>
  [false, true].map((worn) =>
    Array.from({ length: SOUL_ART_FRAMES }, (_, i) =>
      lazy(() =>
        sculpt(
          SOUL_ART_W,
          SOUL_ART_H,
          (p) => {
            const turn = (i / SOUL_ART_FRAMES) * Math.PI * 2;
            const wave = Math.sin(turn) * 1.5;
            const [x, y] = [24, SOUL_ART_MID];
            // the tattered shroud trailing behind, upward
            for (const [dx, wide, tall, shift] of [
              [-9, 3.2, 26, 1],
              [9, 3.2, 23, 3],
              [-4, 4.5, 33, 0],
              [5, 4.5, 30, 4.5],
            ]) {
              fireTongue(p, x + dx, y + 6, wide, tall, dx * 0.3, turn + shift, PHANTOM[dx % 2 ? 0 : 1]);
            }
            // shoulders and arms stretched down
            p.poly(
              `${x - 6} ${y + 6}L${x + 6} ${y + 6}L${x + 14} ${y + 10}L${x + 9} ${y + 15}L${x + 3} ${y + 19}L${x - 4} ${y + 18}L${x - 10} ${y + 15}L${x - 14} ${y + 10}`,
              PHANTOM.slice(0, 2),
              0,
              false,
            );
            for (const side of [-1, 1]) {
              const lift = Math.sin(turn + side + who) * 1.5;
              p.limb(x + side * 11, y + 9, 2.4, x + side * 17, y + 7 + lift, 1.4, PHANTOM.slice(0, 3), false);
              p.limb(
                x + side * 17,
                y + 7 + lift,
                1.4,
                x + side * 18,
                y + 13 + lift,
                1.1,
                PHANTOM.slice(1),
                false,
              );
              deadHand(p, x + side * 18, y + 14 + lift, side, 1.5);
            }
            garb(p, x, y, wave);
            deadFace(p, x, y, i % 2);
            if (who === 2) p.line(x, y - 7, x, y + 3, PHANTOM[1], 2);
            if (!worn) return;
            // wounded: gashes running through it
            for (const [ax, ay, bx, by] of [
              [13, 24, 21, 33],
              [35, 27, 27, 42],
              [12, 44, 19, 48],
              [30, 12, 24, 22],
              [20, 41, 26, 52],
            ])
              p.line(ax, ay, bx, by, '', 2);
          },
          { ink: '#041416' },
        ),
      ),
    ),
  ),
);

const VORTEX_W = 92;
const VORTEX_H = 344;
const VORTEX_FOOT = 24; // the axis on the ground; as the vortex rises it widens and leans all to the right
const VORTEX_FRAMES = 12;
const VORTEX_STEP = 60; // height of one coil: after all the frames the drawing has risen by that much and starts over

/** Half width of the vortex y rows from the top: a narrow funnel at the ground, wide at the top */
const vortexHalf = (y: number) => 7 + 21 * Math.max(0, 1 - y / VORTEX_H) ** 1.25;
const vortexMid = (y: number, turn: number) =>
  VORTEX_FOOT + (vortexHalf(y) - 7) * 1.15 + Math.sin(y / 38 + turn) * 2.5;

/** A soul dragged by the vortex: a is the angle around the axis, the tail follows it along the coil */
function sweptSoul(p: Pen, y: number, a: number, turn: number) {
  const near = Math.sin(a) > 0;
  const spot = (back: number): Pt => {
    const h = y + back * 10;
    return [vortexMid(h, turn) + Math.cos(a - back) * (vortexHalf(h) + 1), h + Math.sin(a - back) * 5];
  };
  const [x, h] = spot(0);
  const size = (near ? 0.72 : 0.6) + 0.34 * (1 - y / VORTEX_H);
  const tail = (grow: number, color: string) => {
    for (let i = 9; i > 0; i--)
      p.limb(
        ...spot(i * 0.2),
        (5 - i * 0.5) * size + grow,
        ...spot((i - 1) * 0.2),
        (5.5 - i * 0.5) * size + grow,
        [color],
        false,
      );
    p.ball(x, h - 1, 6 * size + grow, 6.4 * size + grow, [color], false);
    p.ball(x, h + 5, 3.8 * size + grow, 5 * size + grow, [color], false);
  };
  tail(1, VOID);
  tail(0, PHANTOM[near ? 2 : 1]);
  if (!near) return;
  p.ball(x - size, h - 2.5 * size, 4 * size, 3.4 * size, [PHANTOM[3]], false);
  // the face turns toward where it runs
  const look = -Math.sin(a) * 1.5;
  for (const side of [-1, 1])
    p.poly(
      `${x + look + side * 0.6} ${h}L${x + look + side * 4.2 * size} ${h - 2.6 * size}L${x + look + side * 4 * size} ${h + 1.6 * size}L${x + look + side * 1.6 * size} ${h + 2.2 * size}`,
      [VOID],
      0,
      false,
    );
  p.ball(x + look, h + 5.6 * size, 1.7 * size, 3 * size, [VOID], false);
}

/** Whirlwind made of souls: they rise spiralling in five rows, front and back, inside a swirl of trails */
const VORTEX = Array.from({ length: VORTEX_FRAMES }, (_, i) =>
  lazy(() =>
    sculpt(
      VORTEX_W,
      VORTEX_H,
      (p) => {
        const f = i / VORTEX_FRAMES;
        const turn = f * Math.PI * 2;
        const souls = [];
        for (let k = -1; k < VORTEX_H / VORTEX_STEP + 1; k++)
          for (let row = 0; row < 5; row++) {
            souls.push([VORTEX_H - (k + f + row / 5) * VORTEX_STEP, (k + f) * 4.6 + row * 2.5]);
          }
        const shown = souls
          .filter(([y]) => y > 14 && y < VORTEX_H - 4)
          .sort((a, b) => Math.sin(a[1]) - Math.sin(b[1]));
        for (const [y, a] of shown) if (Math.sin(a) <= 0) sweptSoul(p, y, a, turn);
        for (let y = 4; y < VORTEX_H; y++) {
          const mid = vortexMid(y, turn);
          const lap = y / VORTEX_STEP + f;
          for (let x = Math.floor(mid - 32); x < mid + 32; x++) {
            // the edge frays as the coils pass
            const half =
              vortexHalf(y) -
              2 +
              1.8 * Math.sin(lap * Math.PI * 6 + (x > mid ? 2 : 0)) +
              Math.sin(lap * Math.PI * 14);
            const u = (x - mid) / half;
            if (Math.abs(u) > 1) continue;
            const around = Math.asin(u) / Math.PI;
            // the open top: shreds breaking away
            if (y < 8 + 12 * (1 - u * u) + 6 * Math.sin(x * 0.9 + turn)) continue;
            // broken trails: each is born and dies at a different point of the turn
            const at = lap * 6 - around * 2.2;
            const line = ((Math.floor(at) % 6) + 6) % 6;
            const across = at - Math.floor(at);
            const swell = Math.cos(around * Math.PI * 1.3 + [0.9, -1, 0.2, 1.4, -0.4, -1.5][line]);
            const tone =
              across > 0.5 * swell
                ? across > 0.8
                  ? VOID
                  : PHANTOM[0]
                : across < 0.16 * swell && line % 3 === 0
                  ? GHOST_FIRE[2]
                  : line % 2
                    ? PHANTOM[1]
                    : GHOST_FIRE[1];
            p.dot(x + 0.5, y + 0.5, tone);
          }
        }
        for (const [y, a] of shown) if (Math.sin(a) > 0) sweptSoul(p, y, a, turn);
      },
      { ink: '#041416' },
    ),
  ),
);

SHOT_LOOKS.soul = {
  // a soul on fire falling, face down
  sprite: sculpt(
    16,
    24,
    (p) => {
      ghostFlame(p, 8, 18, 5.5, 17, 1);
      p.ball(8, 17, 5, 5.4, GHOST_FIRE.slice(1), false);
      p.ball(8, 17, 3.6, 4.2, [GHOST_FIRE[3]], false);
      for (const x of [6, 9.4]) p.dot(x, 16, VOID, 2);
      p.dot(7.7, 20, VOID, 2);
    },
    { ink: '#08210f' },
  ),
  inset: [5, 13],
  glow: 'rgba(130,255,60,.55)',
};
SHOT_LOOKS.bone = {
  tilts: Array.from({ length: 9 }, (_, i) =>
    sculpt(21, 21, (p) => {
      const a = (i - 4) * DARK_ARROW_TILT;
      const to = (along: number, side = 0): [number, number] => [
        10 + Math.sin(a) * along + Math.cos(a) * side,
        10 + Math.cos(a) * along - Math.sin(a) * side,
      ];
      p.line(...to(-7), ...to(5), OLD_BONE[3], 2);
      for (const side of [-2, 2]) p.line(...to(-7), ...to(-9, side), OLD_BONE[2], 2);
      for (const side of [-2, 2]) p.line(...to(4, side), ...to(8), GHOST_FIRE[2]);
      p.line(...to(4), ...to(8), GHOST_FIRE[3]);
    }),
  ),
  glow: 'rgba(130,255,60,.4)',
};

// ----- The mark of the Vice -----

// The ground splits open over ghost fire: it covers exactly the stretch where the flames will arrive
const RIFT_W = 80; // the drawing repeats every so many pixels
const RIFT_H = 30;
const RIFT_TIP = 40; // the last crack: its point is where the fire stops
const RIFT_FLOOR = 18; // where the cracks run, inside the drawing
const RIFT_GAPES = [0, 1.4, 2.4, 3.4, 3.4]; // half width of the cracks, drawing after drawing; the last two alternate
const RIFT_PIT = '#070a08';
const RIFT_LIP = '#868d8c';

/** A crack along points [x, y, how much of the opening it takes]: the far wall in the dark, the fire at the bottom */
function rift(p: Pen, points: number[][], gape: number, hot: boolean) {
  const hole = (width: number, drop: number) => {
    const up = points.map(([x, y, k]) => [x, y + drop * k - k * width]);
    const down = points.map(([x, y, k]) => [x, y + k * width * 0.75]).reverse();
    return [...up, ...down].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  };
  const trace = (rise: number, ink: string, width: number) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [[x1, y1, k1], [x2, y2, k2]] = [points[i], points[i + 1]];
      p.line(x1, y1 + rise * k1, x2, y2 + rise * k2, ink, width);
    }
  };
  if (gape) trace(gape * 0.75 + 1, RIFT_LIP, 1); // the near edge catches the light
  trace(0, RIFT_PIT, 2);
  if (!gape) return;
  p.poly(hole(gape, 0), [RIFT_PIT], 0, false);
  // the fire never breaks off: one line from the edge of the screen to the point
  trace(gape * 0.35, GHOST_FIRE[gape > 2 ? 2 : 1], gape > 2 ? 2 : 1);
  if (hot) trace(gape * 0.35, GHOST_FIRE[3], 1);
}

const riftArt = (w: number, cracks: number[][][]) =>
  RIFT_GAPES.map((gape, step) =>
    lazy(() =>
      sculpt(
        w,
        RIFT_H,
        (p) => {
          for (const crack of cracks) rift(p, crack, gape, step === 4);
        },
        { ink: null },
      ),
    ),
  );

const RIFTS = riftArt(RIFT_W, [
  [
    [12, 17, 0.6],
    [16, 12, 0.3],
    [13, 9, 0],
  ],
  [
    [29, 19, 0.6],
    [34, 24, 0.3],
    [33, 27, 0],
  ],
  [
    [62, 17, 0.6],
    [68, 12, 0.3],
    [74, 10, 0],
  ],
  [
    [-2, 18, 0.8],
    [6, 20, 0.8],
    [13, 17, 1],
    [21, 20, 0.9],
    [29, 19, 1],
    [38, 17, 0.8],
    [46, 20, 0.9],
    [54, 19, 1],
    [62, 17, 0.9],
    [70, 20, 1],
    [78, 18, 0.8],
    [82, 18, 0.8],
  ],
]);

const RIFT_ENDS = riftArt(RIFT_TIP, [
  [
    [12, 17, 0.6],
    [17, 12, 0.3],
    [15, 9, 0],
  ],
  [
    [22, 19, 0.6],
    [27, 24, 0.3],
    [31, 26, 0],
  ],
  [
    [-2, 18, 0.8],
    [7, 20, 0.9],
    [14, 17, 1],
    [23, 20, 0.8],
    [31, 17, 0.5],
    [39, 18, 0],
  ],
]);
