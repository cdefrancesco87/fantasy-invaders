// The jet of lava that bursts out of the ground up to the sky: thick as slime, it boils, and trickles run down its sides
// like wax down a candle (Claudio, 2026-12-26)

const drawLava = (() => {
  const WIDE = 72;
  const MIDDLE = WIDE / 2;
  const [INK, DARK, BODY, WARM, LIGHT, GLINT] = [
    '#3a0a0e',
    '#9c1f0c',
    '#dc4a14',
    '#f57a1e',
    '#ffb12a',
    '#fff0a0',
  ].map(pack);

  let canvas;
  let sheet;
  let ink;
  let tall;

  function prepare(floor) {
    if (canvas) return;
    tall = floor + 6;
    canvas = document.createElement('canvas');
    canvas.width = WIDE;
    canvas.height = tall;
    sheet = canvas.getContext('2d').createImageData(WIDE, tall);
    ink = new Uint32Array(sheet.data.buffer);
  }

  function row(y, from, to, tone) {
    if (y < 0 || y >= tall) return;
    const [a, b] = [clamp(Math.round(from), 1, WIDE - 1), clamp(Math.round(to), 1, WIDE - 1)];
    if (b > a) ink.fill(tone, y * WIDE + a, y * WIDE + b);
  }

  function disc(x, y, rx, ry, tone) {
    for (let dy = -Math.ceil(ry); dy <= ry; dy++) {
      const reach = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2));
      row(Math.round(y + dy), x - reach, x + reach, tone);
    }
  }

  /** How far the edge is from the axis: slow swellings that climb. side: -1 left, 1 right */
  const edge = (y, t, half, side) =>
    half * (0.86 + 0.13 * Math.sin(y * 0.055 + t * 8 + side) + 0.08 * Math.sin(y * 0.13 + t * 11 - side * 2));

  /** A bubble that swells as it climbs, then opens */
  function bubble(i, t, top, floor, half) {
    const v = (t * (0.7 + (i % 3) * 0.2) + i * 0.381) % 1;
    const y = floor - 8 - ((i * 67) % 340) - v * 46;
    if (y < top + 8) return;
    const x = MIDDLE + Math.sin(i * 2.4) * half * 0.5;
    const r = 1.5 + (2 + (i % 3)) * v;
    disc(x, y, r + 1, r + 1, DARK);
    disc(x, y, r, r, v > 0.86 ? BODY : LIGHT);
    if (v < 0.86) disc(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, GLINT);
  }

  /** A trickle of wax: a thread that runs down the edge and swells into a drop */
  function trickle(i, t, top, floor, half) {
    const side = i % 2 ? 1 : -1;
    const from = ((i * 83) % 400) - 40;
    const v = (t * 0.9 + i * 0.29) % 1;
    const start = Math.max(from, top + 6);
    const end = Math.min(floor - 3, from + 24 + (50 + (i % 4) * 16) * v);
    if (end < start + 4) return;
    const x = MIDDLE + side * (half + 2 + (i % 3));
    for (let y = Math.round(start); y < end; y++) {
      const near = MIDDLE + side * half * 0.6; // attached to the body at the top, it comes away lower down
      const join = Math.max(0, 1 - (y - start) / 12);
      row(
        y,
        Math.min(x - 2, x + (near - x) * join),
        Math.max(x + 2, x + (near - x) * join),
        side < 0 ? WARM : BODY,
      );
    }
    disc(x, end, 3.4, 5, side < 0 ? WARM : BODY);
    disc(x - 1, end - 0.5, 1.2, 2, LIGHT);
  }

  /** A crisp dark line all around */
  function outline() {
    for (let i = WIDE; i < ink.length - WIDE; i++) {
      if (ink[i]) continue;
      const touches = [i - 1, i + 1, i - WIDE, i + WIDE].some((n) => ink[n] && ink[n] !== INK);
      if (touches) ink[i] = INK;
    }
  }

  /** From the ground up to top; half: half its width; t: seconds, for the boiling */
  return function (exact, floor, top, half, t) {
    prepare(floor);
    ink.fill(0);
    const high = floor - top;
    if (high > 60) for (let i = 0; i < 12; i++) trickle(i, t, top, floor, half);
    const round = Math.min(half, high);
    for (let y = Math.max(0, Math.round(top)); y < floor; y++) {
      const dome = Math.sqrt(1 - Math.max(0, 1 - (y - top) / round) ** 2);
      const flare = 1 + 0.7 * Math.max(0, 1 - (floor - y) / 16) ** 2; // it spreads at the foot
      const left = MIDDLE - edge(y, t, half, -1) * dome * flare;
      const right = MIDDLE + edge(y, t, half, 1) * dome * flare;
      const w = right - left;
      row(y, left, right, BODY);
      row(y, right - w * 0.2, right, DARK);
      row(y, left, left + w * 0.52, WARM);
      const vein = Math.sin(y * 0.04 + t * 7);
      row(y, left + w * (0.14 + 0.04 * vein), left + w * (0.34 + 0.07 * vein), LIGHT);
      if (Math.sin(y * 0.09 + t * 9) > 0.55) row(y, left + w * 0.19, left + w * 0.19 + 2, GLINT);
    }
    if (high > 60) for (let i = 0; i < 14; i++) bubble(i, t, top, floor, half);
    // the pool it comes from, with its own bubbles
    disc(MIDDLE, floor, half * 1.7, 4, WARM);
    disc(MIDDLE - 2, floor - 1, half * 1.2, 1.6, LIGHT);
    for (let i = 0; i < 4; i++) {
      const v = (t * 2.2 + i * 0.27) % 1;
      disc(MIDDLE + (i - 1.5) * half * 0.85, floor - 2 - v * 2, 1 + 3 * v, 1 + 3 * v, v > 0.8 ? DARK : WARM);
    }
    outline();
    const pen = canvas.getContext('2d');
    pen.putImageData(sheet, 0, 0);
    drawSprite(canvas, Math.round(exact) - MIDDLE, 0);
  };
})();
