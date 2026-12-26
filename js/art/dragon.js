// The placeholder Black Dragon, on a 100x100 grid brought to real size. open: attack under way; arm: breathing

const SCALE = ['#06050a', '#100d18', '#1e1a2c', '#322c46', '#4e4668'];
const WING = ['#14040a', '#2c0812', '#4a0e1c', '#6e1828', '#98283a'];
const EMBER = ['#8f1d00', '#d84a08', '#ff8a1e', '#ffc23a', '#fff0a0'];

/** A row of fangs between two points */
function fangs(p, x1, y1, x2, y2, n, len) {
  for (let i = 0; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n;
    const y = y1 + ((y2 - y1) * i) / n;
    p.limb(x, y, 1.3, x, y + len * (i % 2 ? 0.6 : 1), 0.2, BONE, false);
  }
}

function glowEye(p, x, y, color, r = 2.6) {
  p.ball(x, y, r + 1.4, r + 0.6, ['#04020a'], false);
  p.ball(x, y, r, r * 0.6, [color], false);
  p.dot(x, y, '#ffffff', 1.4);
}

/** Black Dragon: torn wings, rack of horns, armoured neck, ember jaws */
function drawBlackDragon(p, { arm, open }) {
  p.mirror(50, () => {
    const y = -arm * 1.4;
    p.poly(
      `42 44L24 ${10 + y}L-8 ${4 + y}L0 ${26 + y}L-9 ${50 + y}L2 ${50 + y}L-2 ${74 + y}L12 ${64 + y}L14 ${82 + y}L26 66L34 76L44 62`,
      WING,
      -0.04,
    );
    for (const [x, ey] of [
      [-9, 50],
      [-2, 74],
      [14, 82],
    ])
      p.limb(20, 14 + y, 2, x, ey + y, 0.5, SCALE);
    p.limb(42, 44, 5, 22, 12 + y, 3.6, SCALE);
    p.limb(22, 12 + y, 3.6, -8, 4 + y, 1.4, SCALE);
    p.limb(22, 10 + y, 2.4, 18, -6 + y, 0.3, BONE);
    // tears in the membrane
    p.ball(10, 36 + y, 2.6, 4, ['#05030a'], false);
    p.ball(24, 52 + y, 2, 3, ['#05030a'], false);
    // legs
    p.limb(34, 66, 9, 24, 82, 6, SCALE);
    p.limb(24, 82, 6, 28, 95, 4.4, SCALE);
    for (const x of [21, 27, 33]) p.limb(x, 96, 2, x - 1, 105, 0.3, BONE);
  });
  // hooked tail
  p.limb(60, 80, 8, 80, 96, 5, SCALE);
  p.limb(80, 96, 5, 94, 86, 2.6, SCALE);
  p.poly('92 88L102 78L100 92', BONE, 0);
  // plated chest
  p.ball(50, 66, 20, 24, SCALE);
  for (let i = 0; i < 6; i++)
    p.ball(
      50,
      56 + i * 6,
      10 - i * 0.8,
      3.4,
      open && i < 3 ? EMBER : ['#2a140c', '#48240f', '#6e3a14', '#94561e'],
    );
  p.mirror(50, () => {
    for (const [y, len] of [
      [50, 12],
      [60, 10],
      [70, 8],
    ])
      p.limb(34, y, 3, 34 - len, y - 5, 0.3, BONE);
    // horns and crests
    p.limb(40, 20, 4.4, 24, 6, 3, BONE);
    p.limb(24, 6, 3, 20, -10, 0.4, BONE);
    p.limb(36, 30, 3, 18, 26, 0.4, BONE);
    p.limb(36, 38, 2.4, 24, 42, 0.3, BONE);
  });
  // wedge-shaped head, jutting brows and ember eyes
  p.ball(50, 28, 18, 17, SCALE);
  p.poly('40 34L60 34L57 56L43 56', SCALE, 0.05);
  p.poly('46 6L54 6L52 22L48 22', SCALE, 0.25);
  p.limb(50, 8, 2.6, 50, -5, 0.3, BONE);
  p.mirror(50, () => {
    p.limb(32, 21, 4, 48, 30, 2.4, SCALE);
    glowEye(p, 41, 30, '#ffb000', 3.4);
    p.line(41, 28, 41, 32, '#3a0800', 1);
    p.ball(46, 50, 2.2, 1.8, EMBER, false);
  });
  const jaw = open ? 76 : 61;
  p.poly(`40 54L60 54L57 ${jaw}L50 ${jaw + 5}L43 ${jaw}`, open ? WING : SCALE, -0.1);
  if (open) {
    p.ball(50, 66, 8, 9, EMBER, false);
    p.ball(50, 68, 4, 5, EMBER.slice(3), false);
    fangs(p, 43, jaw - 1, 57, jaw - 1, 4, -5);
  }
  fangs(p, 41, 55, 59, 55, 6, open ? 9 : 6);
}

const dragonCache = new Map();

const BREATH = [0, 1, 0, -1];

/** One frame of the dragon at width n, drawn only once */
function dragonSprite(n, frame, open) {
  const top = Math.round(n * 0.14) + 4;
  const side = Math.round(n * 0.12) + 2;
  const key = [n, frame, open].join();
  if (!dragonCache.has(key)) {
    const look = (p) => drawBlackDragon(p, { arm: BREATH[frame] * 3 + (open ? 7 : 0), open });
    dragonCache.set(
      key,
      sculpt(n + side * 2, top + Math.round(n * 1.08) + 4, look, { s: n / 100, ox: side, oy: top }),
    );
  }
  return { sprite: dragonCache.get(key), top, side };
}

/** cx, cy: centre of the dragon; w: width of the drawing */
function drawDragon(cx, cy, w, open = false, hurt = false) {
  const n = Math.round(w);
  const frame = Math.floor(Date.now() / 475) % 4;
  const { sprite, top, side } = dragonSprite(n, frame, open);
  drawSprite(sprite, cx - n / 2 - side, cy - n / 2 - top + BREATH[frame] + (hurt ? 2 : 0));
}

const dragonJobs = (n) =>
  [false, true].flatMap((open) => [0, 1, 2, 3].map((frame) => () => dragonSprite(n, frame, open)));
