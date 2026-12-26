// The geyser of lava: from a mouth of rock the lava shoots up to the sky, thick as slime, in gobs with their head upward;
// some is flung out to the sides and curves down (Claudio, 2026-12-26: a pillar with trickles running down looked as if
// it came from above)

const drawGeyserArt = (() => {
  const WIDE = 200;
  const MIDDLE = WIDE / 2;
  const ROCK = 12; // height of the mouth
  const CLIMB = 560; // how fast the gobs of the stem rise
  const STEP = 8; // between one gob and the next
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
  const chance = (i, salt) => ((((i * 7919 + salt * 104729) % 1009) + 1009) % 1009) / 1009;

  /**
   * Gobs that climb: round head on top, long tail below, leaning toward the axis. They are painted one tone at a time, so
   * they melt into one stream, with the heads standing out along its edges. gobs: { x, y, r, long, hot }
   */
  function climb(gobs) {
    LAYERS.forEach(([tone, share], i) => {
      for (const { x, y, r, long, hot } of gobs) {
        if (i > 2 && !hot) continue;
        const [w, tail, head] = [r * share, long * (0.3 + 0.7 * share), y + r * (1 - share) * 0.8];
        for (let at = Math.ceil(head - w); at < head + tail; at++) {
          const d = at - head;
          const half = d < 0 ? Math.sqrt(Math.max(0, w * w - d * d)) : w * (1 - d / tail) ** 0.8;
          const axis = MIDDLE + x * (1 - Math.max(0, d) / (long * 2.2));
          row(at, axis - half, axis + half, tone);
        }
      }
    });
  }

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

  /** The stem: slender at the mouth, it opens as it climbs */
  function stem(t, top, mouth, force) {
    // the head of the jet, while it rises
    const gobs = t < RISE ? [{ x: 0, y: top + 24, r: 14, long: 80, hot: true }] : [];
    for (let i = Math.floor((t * CLIMB) / STEP); ; i--) {
      const risen = t * CLIMB - i * STEP;
      const y = mouth - risen;
      if (y < top + (t < RISE ? 20 : -20)) break;
      const k = risen / mouth;
      const x = (chance(i, 2) * 2 - 1) * (4 + 15 * k ** 1.4) * force;
      const r = (5 + 7 * chance(i, 1)) * (0.85 + 0.6 * k) * force;
      gobs.push({ x, y, r, long: 26 + 44 * chance(i, 3), hot: Math.abs(x) < 4 + 7 * k && i % 3 !== 0 });
    }
    climb(gobs);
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

  /** From the mouth, fanning out: they climb to half the field and curve */
  const fan = (t, mouth) =>
    fountain(t, 16, 0.72, (n, side) => ({
      x: side * 6,
      y: mouth,
      vx: side * (35 + 65 * chance(n, 4)),
      vy: -420 - 230 * chance(n, 5),
      r: 3.5 + 2.5 * chance(n, 6),
    }));

  /** High up, where the push is spent: bigger ones, that roll outward */
  const crown = (t) =>
    fountain(t, 16, 0.5, (n, side) => ({
      x: side * 8,
      y: 74 + 30 * chance(n, 7),
      vx: side * (60 + 85 * chance(n, 8)),
      vy: -220 - 90 * chance(n, 9),
      r: 6 + 6 * chance(n, 10),
    }));

  /** The mouth of rock, with the lava that wells up in it and runs over the rim. swell: from 0 to 1 */
  function mouthOfRock(floor, t, swell) {
    const rim = floor - ROCK;
    base = tall - 1;
    disc(MIDDLE, rim, 13, STONE_DARK, 3);
    if (swell < 1) {
      // before it bursts: the lava swells and boils, and spits higher and higher
      const beat = Math.sin(t * (14 + 20 * swell));
      for (const [tone, share] of LAYERS)
        disc(MIDDLE - (1 - share) * 2, rim, 11.5 * share, tone, (3 + 9 * swell + beat * 1.5) * share);
      fountain(t, 7, 0.36, (n, side) => ({
        x: side * 4 * chance(n, 11),
        y: rim - 4,
        vx: side * (12 + 50 * chance(n, 12)),
        vy: -110 - 170 * swell * (0.5 + 0.5 * chance(n, 13)),
        r: 2 + 1.6 * chance(n, 14),
      }));
    }
    for (let y = 0; y <= ROCK; y++) {
      const half = 13 + y * 0.8 + (y % 4 === 1 ? 1 : 0);
      row(rim + y, MIDDLE - half, MIDDLE + half, STONE);
      row(rim + y, MIDDLE + half * 0.45, MIDDLE + half, STONE_DARK);
      if (y < 2 || y % 5 === 0) row(rim + y, MIDDLE - half + 1, MIDDLE - half * 0.3, STONE_LIGHT);
    }
    for (const [dx, long] of [
      [-8, 8],
      [5, 5],
    ]) {
      const run = 1 + long * Math.min(1, swell * 1.4);
      for (let y = -1; y < run; y++) row(rim + y, MIDDLE + dx - 1, MIDDLE + dx + 1, WARM);
      disc(MIDDLE + dx, rim + run, 2, WARM);
      disc(MIDDLE + dx - 0.5, rim + run - 0.5, 1, LIGHT);
    }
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
    base = floor - ROCK + 1;
    if (swell >= 1) {
      const mouth = floor - ROCK;
      const top = Math.max(mouth * (1 - since / RISE), (mouth - 10) * sunk ** 1.5) - 20;
      if (since > 0.05 && sunk < 0.6) fan(since - 0.05, mouth);
      if (since > RISE && sunk < 0.5) crown(since - RISE);
      stem(since, top, mouth, 1 - 0.6 * sunk);
      if (sunk > 0)
        for (let i = 0; i < 14; i++) {
          const y = 40 + chance(i, 15) * 180 + 240 * sunk ** 1.6;
          flung(MIDDLE + (chance(i, 16) - 0.5) * 130, y, 0, 1, (3 + 4 * chance(i, 17)) * (1 - 0.6 * sunk));
        }
    }
    mouthOfRock(floor, t, swell);
    outline();
    canvas.getContext('2d').putImageData(sheet, 0, 0);
    drawSprite(canvas, Math.round(exact) - MIDDLE, 0);
  };
})();
