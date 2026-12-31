// The backdrop as it is seen: the painted scene with what moves in it (smoke, flames, lava), up to 17,000 little rectangles.
// Asked of the canvas one by one they choke phones and consoles, so they are written straight into memory, on a picture of
// their own as wide as the view. The drawing is the same, dot for dot.

const LIVE_SHARE = 4; // renewing the picture never takes more than one part in five of the time: a slow device renews it less often
const LIVE_LONGEST = 200; // milliseconds: however slow the device, what moves keeps moving
const FEW_MARKS = 500; // a scene with fewer rectangles than this costs less drawn straight onto the canvas
const SPARE = 4; // units more at each side, for when the scene shakes

/** A pen that only knows rectangles and whole drawings, neither turned nor resized. If a scene asks for more it fails, and that scene is drawn with the real one */
class RectPen {
  globalAlpha = 1;
  pixels: Uint32Array;
  tone = 0;
  marks = 0; // how many rectangles so far
  tones = new Map<string, number>();

  constructor(
    readonly width: number,
    readonly height: number,
    readonly left: number,
  ) {
    this.pixels = new Uint32Array(width * height);
  }

  set fillStyle(color: string) {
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

  fillRect(x: number, y: number, w: number, h: number) {
    const { width, height, pixels, tone, globalAlpha } = this;
    this.marks++;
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

  /** Whether the drawing covers a pixel or leaves it alone: there are no halves in the drawings of the backdrops */
  drawImage(image: Sprite, x: number, y: number, ...resized: number[]) {
    if (resized.length || this.globalAlpha < 1) throw new TypeError('only whole drawings');
    const ink = inkOf(image);
    this.each(image, x, y, (at: number, i: number) => {
      if (ink[i] >>> 24 > 127) this.pixels[at] = ink[i];
    });
  }

  /** What draw paints is seen only where the mask is full */
  through(mask: Sprite, x: number, y: number, draw: () => void) {
    const { pixels } = this;
    const ink = inkOf(mask);
    this.pixels = pixels.slice();
    draw();
    const painted = this.pixels;
    this.pixels = pixels;
    this.each(mask, x, y, (at: number, i: number) => {
      if (ink[i] >>> 24 > 127) pixels[at] = painted[at];
    });
  }

  /** Every pixel in view of a drawing placed there: where it falls, and which one it is */
  each({ width, height }: Sprite, x: number, y: number, act: (at: number, i: number) => void) {
    const [left, top] = [Math.round(x) - this.left, Math.round(y)];
    const [from, to] = [Math.max(0, -left), Math.min(width, this.width - left)];
    for (let row = Math.max(0, -top); row < Math.min(height, this.height - top); row++)
      for (let i = from; i < to; i++) act((row + top) * this.width + left + i, row * width + i);
  }
}

const inks = new WeakMap<Sprite, Uint32Array>();

/** The pixels of a drawing that never changes */
function inkOf(image: Sprite) {
  let ink = inks.get(image);
  if (!ink) {
    const { width, height } = image;
    ink = new Uint32Array(penOf(image).getImageData(0, 0, width, height).data.buffer);
    inks.set(image, ink);
  }
  return ink;
}

/** A painted backdrop (js/art/scenes/) */
interface PlateScene {
  image(): Sprite;
  live(T: number): void;
  /** Whether what it has drawn once is still in memory */
  held(): boolean;
}

interface Plate {
  scene: PlateScene;
  canvas: Sprite;
  ctx: CanvasRenderingContext2D;
  image: ImageData;
  pen: RectPen;
  left: number;
  still: Uint32Array;
  due: number;
}

const direct = new WeakSet<PlateScene>(); // scenes drawn straight onto the canvas: few marks, or a pen that can do more is needed
let plate: Plate | null = null; // the picture in use

function newPlate(scene: PlateScene): Plate {
  const left = view.left - SPARE;
  const width = view.width + SPARE * 2;
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width, height: H });
  const ctx = penOf(canvas);
  ctx.drawImage(scene.image(), SceneKit.X0 - left, 0);
  const image = ctx.getImageData(0, 0, width, H);
  const pen = new RectPen(width, H, left);
  pen.pixels = new Uint32Array(image.data.buffer);
  return { scene, canvas, ctx, image, pen, left, still: pen.pixels.slice(), due: 0 };
}

/** Runs fn with the game's pen replaced */
function withPen(pen: RectPen, fn: () => void) {
  const main = g;
  g = pen as unknown as CanvasRenderingContext2D; // a scene that asks for more than RectPen has fails on purpose
  try {
    fn();
  } finally {
    g = main;
  }
}

function renewPlate(T: number) {
  const { scene, ctx, pen, still, image } = plate as Plate; // drawBackdrop has just made it
  pen.pixels.set(still);
  pen.globalAlpha = 1;
  pen.marks = 0;
  try {
    withPen(pen, () => scene.live(T));
    if (pen.marks < FEW_MARKS) direct.add(scene);
    ctx.putImageData(image, 0, 0);
  } catch (e) {
    if (!(e instanceof TypeError)) throw e;
    direct.add(scene);
  }
}

/** The scene is already as wide as the widest screen. still: no animated parts */
function drawBackdrop(scene: PlateScene, still = false) {
  if (still || direct.has(scene)) {
    drawSprite(scene.image(), SceneKit.X0, 0);
    if (!still) scene.live(Date.now());
    return;
  }
  const fresh = plate?.scene === scene && plate.pen.width === view.width + SPARE * 2 && scene.held();
  if (!fresh) plate = newPlate(scene);
  const start = performance.now();
  if (!plate) return; // there is one by now
  if (start >= plate.due) {
    renewPlate(Date.now());
    const end = performance.now();
    (plate as Plate).due = end + Math.min(LIVE_LONGEST, (end - start) * LIVE_SHARE);
  }
  if (direct.has(scene)) {
    plate = null;
    return drawBackdrop(scene);
  }
  drawSprite(plate.canvas, plate.left, 0);
}
