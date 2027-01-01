// Tools to draw pixel-art sprites from code
//
// Each figure is made of flat-coloured polygons on a grid (usually 100x100), then pixel() brings it
// down to game resolution with crisp edges. Common rules: dark outline, three tones, shadow on the right.

const INK = '#2a1020';

/** SVG path with optional fill and outline */
function shape(d: string, fill: string | null, width = 2.4, stroke = INK) {
  const p = new Path2D(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (width) {
    g.lineWidth = width;
    g.strokeStyle = stroke;
    g.stroke(p);
  }
}

/** Filled polygon with outline: '10 20L30 40L...' */
function facet(points: string, fill: string, width = 1.8) {
  shape(`M${points}Z`, fill, width);
}

function box(color: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

/** Line with a dark edge, for posts and runners */
function bar(d: string, width: number, color: string) {
  shape(d, null, width + 3);
  shape(d, null, width, color);
}

/** Draws fn moved and scaled */
function at(x: number, y: number, sx: number, sy: number, fn: () => void) {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  fn();
  g.restore();
}

/** Draws fn and its mirrored copy across a given width */
function both(fn: (side: Side) => void, width = 100) {
  fn(1);
  at(width, 0, -1, 1, () => fn(-1));
}

/** Mixes two '#rrggbb' colours: k = 0 gives a, k = 1 gives b */
function mix(a: string, b: string, k: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(channel(a, i) * (1 - k) + channel(b, i) * k))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Repeatable random generator: the same seed always gives the same drawing */
function randomFrom(seed: number) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/** Computes the value only on first use */
function lazy<T>(make: () => T): () => T {
  let value: T | undefined;
  return () => (value ??= make());
}

/** A drawing of a table, painted the first time somebody asks for it */
const lazyEntry = (table: object, name: string, make: () => unknown) =>
  Object.defineProperty(table, name, { get: lazy(make), enumerable: true });

/** Draws fn on a separate canvas, one unit per pixel; finish receives the canvas at the end */
function offscreen(w: number, h: number, draw: () => void, finish?: (c: Sprite) => void): Sprite {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const main = g;
  g = penOf(c, { willReadFrequently: Boolean(finish) });
  g.lineJoin = 'round';
  g.lineCap = 'round';
  draw();
  finish?.(c);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g = main;
  return c;
}

/**
 * Draws at low resolution and turns it into pixel art: crisp edges and only the drawing's flat colours.
 * minCount: how many times a colour must appear to be kept.
 */
function pixel(w: number, h: number, draw: () => void, minCount = Math.max(3, (w * h) / 900)) {
  return offscreen(w, h, draw, (c) => {
    const image = g.getImageData(0, 0, c.width, c.height);
    snapColors(image.data, minCount);
    g.putImageData(image, 0, 0);
  });
}

function snapColors(p: Uint8ClampedArray, minCount: number) {
  const count = new Map<number, number>();
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] !== 255) continue;
    const k = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2];
    count.set(k, (count.get(k) || 0) + 1);
  }
  const palette = [...count]
    .filter(([, n]) => n >= minCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 64)
    .map(([k]) => [k >> 16, (k >> 8) & 255, k & 255]);
  if (!palette.length) return;

  const nearest = new Map<number, number[]>();
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 120) {
      p[i + 3] = 0;
      continue;
    }
    p[i + 3] = 255;
    const k = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2];
    let color = nearest.get(k);
    if (!color) {
      color = palette[0];
      let best = Infinity;
      for (const q of palette) {
        const d = (q[0] - p[i]) ** 2 + (q[1] - p[i + 1]) ** 2 + (q[2] - p[i + 2]) ** 2;
        if (d < best) {
          best = d;
          color = q;
        }
      }
      nearest.set(k, color);
    }
    [p[i], p[i + 1], p[i + 2]] = color;
  }
}
