// The geyser of lava: from a mound of earth, thick lava shoots up to the sky in winding strands, wide and spilling over at
// the foot, thinner and thinner above, until it breaks into drops (Claudio's references, 2026-12-26; a pillar with trickles
// running down was rejected: it looked as if it came from above)

const drawGeyserArt = (() => {
  const WIDE = 200;
  const MIDDLE = WIDE / 2;
  const ROCK = 15; // height of the mound
  const CLIMB = 560; // how fast the gobs of the stem rise
  const RISE = 0.2; // seconds to reach the sky
  const PULL = 900; // gravity on what is flung out
  const [INK, DARK, BODY, WARM, LIGHT, GLINT] = [
    '#3a0a0e',
    '#9c1f0c',
    '#dc4614',
    '#fb7a1c',
    '#ffb833',
    '#fff3b0',
  ].map(pack);
  const [STONE, STONE_LIGHT, STONE_DARK] = ['#54383c', '#806058', '#2c1a22'].map(pack);
  /** The tones of a gob, from the edge to the core: how wide each one is */
  const LAYERS = [
    [DARK, 1],
    [BODY, 0.84],
    [WARM, 0.62],
    [LIGHT, 0.38],
    [GLINT, 0.15],
  ];

  let canvas;
  let sheet;
  let ink;
  let tall;
  let starts; // the painted stretch of every row: the outline looks only there
  let ends;
  let base; // no drawing below the mouth, while the lava is painted

  function prepare(floor) {
    if (canvas) return;
    tall = floor + 6;
    canvas = document.createElement('canvas');
    canvas.width = WIDE;
    canvas.height = tall;
    sheet = canvas.getContext('2d').createImageData(WIDE, tall);
    ink = new Uint32Array(sheet.data.buffer);
    starts = new Int16Array(tall);
    ends = new Int16Array(tall);
  }

  function row(y, from, to, tone) {
    if (y < 0 || y > base) return;
    const [a, b] = [clamp(Math.round(from), 1, WIDE - 1), clamp(Math.round(to), 1, WIDE - 1)];
    if (b <= a) return;
    ink.fill(tone, y * WIDE + a, y * WIDE + b);
    if (a < starts[y]) starts[y] = a;
    if (b > ends[y]) ends[y] = b;
  }

  function disc(x, y, r, tone, ry = r) {
    for (let at = Math.ceil(y - ry); at <= y + ry; at++) {
      const reach = r * Math.sqrt(Math.max(0, 1 - ((at - y) / ry) ** 2));
      row(at, x - reach, x + reach, tone);
    }
  }

  /** Always the same number for the same gob */
  const chance = (i, salt) => {
    const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };

  /** A gob flung out, with its tail behind along the way it is going */
  function flung(x, y, vx, vy, r) {
    const speed = Math.hypot(vx, vy) || 1;
    for (const [tone, share] of LAYERS)
      for (let i = 5; i >= 0; i--) {
        const size = r * share * (1 - i * 0.15);
        const back = i * r * 0.55 * (0.4 + 0.6 * share);
        if (size > 0.6) disc(x - (vx / speed) * back, y - (vy / speed) * back, size, tone);
      }
  }

  /** How far the stem has moved sideways at that height, and how wide it is. u: height along the lava, that climbs with it */
  const axisAt = (u, k) => (2 + 7 * k) * Math.sin(u * 0.026) + 2 * k * Math.sin(u * 0.061 + 1);

  function widthAt(high, u, fromTop) {
    const foot = 7 * Math.exp(-high / 13); // it spreads over the mound
    const waist = 11.5 + 2.6 * Math.sin(u * 0.043) + 1.4 * Math.sin(u * 0.097 + 2);
    return foot + waist * Math.min(1, fromTop / 130) ** 0.55;
  }

  /** The stem, row by row: strands that wind around each other and climb. Near the top it frays, full of holes */
  function stem(t, top, mouth, force) {
    for (let y = Math.max(0, Math.ceil(top)); y <= mouth; y++) {
      const high = mouth - y;
      const u = high - t * CLIMB;
      const k = high / mouth;
      const half = widthAt(high, u, y - top) * force;
      const axis = MIDDLE + axisAt(u, k);
      const wind = 1.7 * Math.sin(u * 0.041) + 0.9 * Math.sin(u * 0.087 + 2) + u * 0.012;
      const frayed = clamp(1 - (y - top) / 150, 0, 1);
      const lace = u * 0.19;
      for (let x = Math.ceil(axis - half); x <= axis + half; x++) {
        const s = (x - axis) / half;
        const strand = Math.sin(s * 4.4 + wind);
        if (frayed > 0.1 && Math.sin(s * 5 + lace) * Math.sin(lace * 0.53 - s * 3) > 1.25 - frayed * 1.1)
          continue;
        const heat = 0.5 * strand + 0.62 * (1 - s * s) + 0.22 * k;
        const tone =
          heat > 0.98 ? GLINT : heat > 0.66 ? LIGHT : heat > 0.24 ? WARM : heat > -0.12 ? BODY : DARK;
        row(y, x, x + 1, tone);
      }
    }
  }

  /** Licks that come off the edges and curl outward and up */
  function licks(t, top, mouth, force) {
    const every = 21;
    for (let i = Math.floor((t * CLIMB) / every); ; i--) {
      const high = t * CLIMB - i * every;
      const y = mouth - high;
      if (y < top + 16) break;
      if (high < 30 || chance(i, 5) < 0.25) continue; // never evenly spaced, or they look like thorns
      const u = -i * every;
      const side = chance(i, 6) < 0.5 ? 1 : -1;
      const x = MIDDLE + axisAt(u, high / mouth) + side * (widthAt(high, u, y - top) - 2) * force;
      const size = 0.35 + 0.95 * chance(i, 3) ** 1.5;
      for (const [tone, share] of LAYERS.slice(0, 3))
        for (let n = 0; n <= 9; n++) {
          const v = n / 9;
          const out = 11 * Math.sin(v * 2.1) * size;
          disc(x + side * out, y - 17 * v ** 1.5 * size, (3.4 * (1 - v) + 0.7) * share * size, tone);
        }
    }
  }

  /** The drops the top breaks into: they go on climbing, smaller and smaller */
  function drops(t, top) {
    for (let i = 0; i < 16; i++) {
      const age = t * 3.2 - i / 16;
      if (age < 0) continue;
      const v = age % 1;
      const n = i + 16 * Math.floor(age);
      const x = (chance(n, 1) * 2 - 1) * (5 + 13 * v);
      flung(MIDDLE + x, top + 95 - 150 * v, x * 0.05, -1, (2 + 3.2 * chance(n, 2)) * (1 - 0.45 * v));
    }
  }

  /**
   * What is flung out goes on in turn: count gobs in the air, each for life seconds. start(n) says where the n-th leaves
   * from, how fast and how big it is
   */
  function fountain(t, count, life, start) {
    for (let i = 0; i < count; i++) {
      const age = t - (i / count) * life;
      if (age < 0) continue;
      const v = age % life;
      const n = i + count * Math.floor(age / life);
      const { x, y, vx, vy, r } = start(n, n % 2 ? 1 : -1);
      flung(
        MIDDLE + x + vx * v,
        y + vy * v + (PULL * v * v) / 2,
        vx,
        vy + PULL * v,
        r * (1 - 0.5 * (v / life)),
      );
    }
  }

  /** Splashes from the foot, that curve and fall */
  const splashes = (t, mouth) =>
    fountain(t, 12, 0.6, (n, side) => ({
      x: side * 9,
      y: mouth - 4,
      vx: side * (30 + 50 * chance(n, 4)),
      vy: -250 - 260 * chance(n, 5),
      r: 1.8 + 2 * chance(n, 6),
    }));

  /** A mound of earth in a pool of lava. swell: from 0 to 1 while it is about to burst */
  function mound(floor, t, swell) {
    base = tall - 1;
    const rim = floor - ROCK;
    const pool = 18 + 12 * Math.min(1, swell * 1.3);
    for (const [tone, share] of LAYERS.slice(0, 3)) disc(MIDDLE, floor, pool * share, tone, 4.5 * share);
    for (let i = 0; i < 5; i++) {
      const v = (t * 1.8 + i * 0.23) % 1;
      disc(MIDDLE + (i - 2) * pool * 0.42, floor + 1, 3 * v, v > 0.75 ? BODY : LIGHT, 1.6 * v);
    }
    for (let y = 0; y <= ROCK; y++) {
      const half = 15 + y * 0.72 + (y % 4 === 1 ? 1 : 0);
      row(rim + y, MIDDLE - half, MIDDLE + half, STONE);
      row(rim + y, MIDDLE + half * 0.45, MIDDLE + half, STONE_DARK);
      if (y < 2 || y % 5 === 0) row(rim + y, MIDDLE - half + 1, MIDDLE - half * 0.3, STONE_LIGHT);
    }
  }

  /** The lava that runs over the rim: a thick skirt with a wavy hem, that leaves the foot of the mound bare */
  function overflow(floor, t, swell) {
    const rim = floor - ROCK;
    const full = Math.min(1, swell * 1.3);
    for (const [tone, share] of LAYERS.slice(0, 4)) {
      for (const [dx, wide, long] of [
        [-15, 5, 8],
        [-8, 5.5, 3],
        [-1, 5, 6],
        [6, 5.5, 2],
        [14, 6, 10],
      ]) {
        const down = long * full + Math.sin(t * 9 + dx) * 0.7;
        const x = MIDDLE + dx * (0.7 + 0.3 * full);
        for (let k = 0; k <= 1; k += 0.25)
          disc(x + dx * 0.2 * k, rim + down * k - 1, wide * share * (1 - 0.15 * k), tone, 3.6 * share);
      }
      const dome = swell < 1 ? 3 + 8 * swell + Math.sin(t * (14 + 20 * swell)) * 1.5 : 4;
      disc(MIDDLE, rim - 1, (swell < 1 ? 13 : 17) * share, tone, dome * share);
    }
    // before it bursts it spits, higher and higher
    if (swell < 1)
      fountain(t, 7, 0.36, (n, side) => ({
        x: side * 4 * chance(n, 11),
        y: rim - 4,
        vx: side * (12 + 50 * chance(n, 12)),
        vy: -110 - 170 * swell * (0.5 + 0.5 * chance(n, 13)),
        r: 2 + 1.6 * chance(n, 14),
      }));
  }

  /** A crisp dark line all around */
  function outline() {
    const near = (n) => ink[n] && ink[n] !== INK;
    for (let y = 1; y < tall - 1; y++) {
      const from = Math.max(1, Math.min(starts[y - 1], starts[y] - 1, starts[y + 1]));
      const to = Math.min(WIDE - 1, Math.max(ends[y - 1], ends[y] + 1, ends[y + 1]));
      for (let i = y * WIDE + from; i < y * WIDE + to; i++)
        if (!ink[i] && (near(i - 1) || near(i + 1) || near(i - WIDE) || near(i + WIDE))) ink[i] = INK;
    }
  }

  /**
   * swell: from 0 to 1 while it is about to burst, then 1. since: seconds from the burst; sunk: from 0 to 1 when the push
   * runs out and what is in the air falls back
   */
  return function (exact, floor, { t, swell, since, sunk }) {
    prepare(floor);
    ink.fill(0);
    starts.fill(WIDE);
    ends.fill(0);
    mound(floor, t, swell);
    overflow(floor, t, swell);
    if (swell >= 1) {
      const mouth = floor - ROCK;
      base = mouth + 2;
      const top = Math.max(mouth * (1 - since / RISE), (mouth - 10) * sunk ** 1.5);
      const force = 1 - 0.55 * sunk;
      if (sunk < 0.6) splashes(since, mouth);
      licks(since, top, mouth, force);
      stem(since, top - 10, mouth, force);
      drops(since, top);
      if (sunk > 0)
        for (let i = 0; i < 14; i++) {
          const y = 40 + chance(i, 15) * 180 + 240 * sunk ** 1.6;
          flung(MIDDLE + (chance(i, 16) - 0.5) * 90, y, 0, 1, (2 + 3 * chance(i, 17)) * (1 - 0.6 * sunk));
        }
    }
    outline();
    canvas.getContext('2d').putImageData(sheet, 0, 0);
    drawSprite(canvas, Math.round(exact) - MIDDLE, 0);
  };
})();
