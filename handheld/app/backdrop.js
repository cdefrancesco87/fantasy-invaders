// The moving parts of the backdrops (smoke, flames, lava) are up to 17,000 little rectangles at every frame: too many for a
// console. Here backdrop and moving parts go on a picture of their own, renewed 20 times a second, and the rectangles are
// written straight into memory. Loaded after the game's scripts; the drawing is the same, dot for dot

const LIVE_EVERY = 50; // milliseconds

/** A pen that only knows rectangles. If a scene asks for more it fails, and that scene is drawn with the real one */
class RectPen {
  constructor(width, height, left) {
    Object.assign(this, {
      width,
      height,
      left,
      globalAlpha: 1,
      pixels: new Uint32Array(width * height),
      tone: 0,
    });
    this.tones = new Map();
  }

  set fillStyle(color) {
    let tone = this.tones.get(color);
    if (tone === undefined) {
      const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)?.[1];
      if (!hex) throw new TypeError(`not a flat colour: ${color}`);
      const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
      const value = parseInt(full, 16);
      tone = ((255 << 24) | ((value & 255) << 16) | (value & 0xff00) | (value >> 16)) >>> 0;
      this.tones.set(color, tone);
    }
    this.tone = tone;
  }

  fillRect(x, y, w, h) {
    const { width, height, pixels, tone, globalAlpha } = this;
    const from = Math.max(0, Math.round(x) - this.left);
    const to = Math.min(width, Math.round(x + w) - this.left);
    if (from >= to) return;
    const top = Math.max(0, Math.round(y));
    const bottom = Math.min(height, Math.round(y + h));
    for (let row = top; row < bottom; row++) {
      const start = row * width;
      if (globalAlpha >= 1) {
        for (let i = start + from; i < start + to; i++) pixels[i] = tone;
        continue;
      }
      const a = Math.round(globalAlpha * 256);
      const b = 256 - a;
      const rb = (tone & 0xff00ff) * a;
      const green = ((tone >> 8) & 255) * a;
      for (let i = start + from; i < start + to; i++) {
        const p = pixels[i];
        const mixed = ((rb + (p & 0xff00ff) * b) >>> 8) & 0xff00ff;
        pixels[i] = (0xff000000 | mixed | ((green + ((p >> 8) & 255) * b) & 0xff00)) >>> 0;
      }
    }
  }
}

const refused = new WeakSet(); // scenes that need the real pen
let plate = null; // { scene, canvas, ctx, still, image, pen, at }

/** The plate is in the coordinates of the backdrops: this is the first column seen */
const plateLeft = () => view.left - fromMiddle(0);

function newPlate(scene) {
  const left = plateLeft();
  const plateCanvas = document.createElement('canvas');
  plateCanvas.width = view.width;
  plateCanvas.height = SCENE_H;
  const ctx = plateCanvas.getContext('2d');
  ctx.drawImage(scene.image(), SceneKit.X0 - left, 0);
  const image = ctx.getImageData(0, 0, view.width, SCENE_H);
  const pen = new RectPen(view.width, SCENE_H, left);
  return {
    scene,
    canvas: plateCanvas,
    ctx,
    image,
    pen,
    still: new Uint32Array(image.data.buffer).slice(),
    out: new Uint32Array(image.data.buffer),
    at: 0,
  };
}

/** Runs fn with the game's pen replaced */
function withPen(pen, fn) {
  const main = g;
  g = pen;
  try {
    fn();
  } finally {
    g = main;
  }
}

function renewPlate(now) {
  const { scene, ctx, pen, still, image, out } = plate;
  plate.at = now;
  if (!refused.has(scene)) {
    pen.pixels.set(still);
    pen.globalAlpha = 1;
    try {
      withPen(pen, () => scene.live(now));
      out.set(pen.pixels);
      ctx.putImageData(image, 0, 0);
      return;
    } catch (e) {
      if (!(e instanceof TypeError)) throw e;
      refused.add(scene);
    }
  }
  ctx.setTransform(1, 0, 0, 1, -plateLeft(), 0);
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
  ctx.drawImage(scene.image(), SceneKit.X0, 0);
  withPen(ctx, () => scene.live(now));
}

drawBackdrop = (scene, still = false) => {
  if (still) return placeScene(scene.image(), fromMiddle(SceneKit.X0), scene.ledge);
  const now = Date.now();
  const fresh = plate?.scene === scene && plate.canvas.width === view.width && scene.held();
  if (!fresh) plate = newPlate(scene);
  if (!fresh || now - plate.at >= LIVE_EVERY) renewPlate(now);
  placeScene(plate.canvas, view.left, scene.ledge);
};
