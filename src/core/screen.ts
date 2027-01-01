// Game canvas and basic drawing
//
// The playfield is always 320x400 units, in the middle. On wide screens the canvas shows more scene at the sides:
// view says which x are visible, from view.left (negative) to view.right. Only the title screen, on phones, is also
// taller than 400: it reaches view.height. During the game, where there is room at the sides, the field is seen through
// a window (js/art/window.js): its beams take view.sill units above and below the field.

/** An element of the page that is always there */
const byId = (id: string) => document.getElementById(id) as HTMLElement;

/** The 2D pen of a canvas: every browser that runs the game has it */
const penOf = (c: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings) =>
  c.getContext('2d', options) as CanvasRenderingContext2D;

const canvas = byId('screen') as HTMLCanvasElement;
const W = 320;
const H = 400;
const TOUCH = matchMedia('(pointer:coarse)').matches;

const screenPen = penOf(canvas);
let g = screenPen; // whoever paints on another canvas changes it for a moment

const keys: Partial<Record<Command, 0 | 1 | boolean>> = {};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const SILL = 8; // height of the window's beams
const POST = 8; // width of its posts

const view = { left: 0, right: W, width: W, height: H, sill: 0 };
let tall = false; // the screen being shown can fill the screen in height too
const MAX_HEIGHT = 800;
let pixels = 3; // canvas pixels per game unit: as many as the screen needs, 2 or 3
let maxPixels = 3; // lowered by js/core/pace.js where the device cannot keep up
const MAX_WIDTH = 1400;
const BUTTONS_WIDTH = 200; // margin, in screen pixels, needed to put the buttons at the sides

function fit() {
  const margin = (innerWidth - (innerHeight * W) / H) / 2;
  document.body.classList.toggle('wide', margin >= BUTTONS_WIDTH);

  const area = byId('stage').getBoundingClientRect();
  if (!area.width || !area.height) return;
  const sideFor = (height: number) =>
    Math.ceil((Math.min(MAX_WIDTH, (area.width / area.height) * height) - W) / 2);
  view.sill = !tall && sideFor(H) >= POST ? SILL : 0;
  const shown = H + view.sill * 2; // height that must fit: field and beams
  const side = sideFor(shown);
  view.left = -Math.max(0, side);
  view.right = W - view.left;
  view.width = view.right - view.left;
  const scale = side > 0 ? area.height / shown : Math.min(area.width / W, area.height / H);
  view.height = tall ? clamp(Math.floor(area.height / scale), H, MAX_HEIGHT) : H;
  pixels = Math.min(maxPixels, clamp(Math.ceil(scale * devicePixelRatio), 2, 3));
  const height = view.height + view.sill * 2;
  if (canvas.width !== view.width * pixels || canvas.height !== height * pixels) {
    canvas.width = view.width * pixels;
    canvas.height = height * pixels;
  }
  canvas.style.width = `${view.width * scale}px`;
  canvas.style.height = `${height * scale}px`;
  // The CSS uses this size to line the signature up with the canvas
  document.documentElement.style.setProperty('--unit', `${scale}px`);
}

addEventListener('resize', fit);
fit();

function startFrame() {
  g = screenPen; // an error halfway through a drawing may have left it elsewhere
  g.setTransform(pixels, 0, 0, pixels, -view.left * pixels, view.sill * pixels);
  g.imageSmoothingEnabled = false;
}

const hit = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const drawSprite = (c: Sprite, x: number, y: number) => g.drawImage(c, Math.round(x), Math.round(y));

function cover(color: string) {
  g.fillStyle = color;
  g.fillRect(view.left, 0, view.width, H);
}

function glow(x: number, y: number, r: number, col: string) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, col);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

// ----- Texts -----

const TEXT_FONT = '"Jersey 10", monospace';
const TITLE_FONT = '"Jacquard 24", serif';

for (const font of [TEXT_FONT, TITLE_FONT]) document.fonts.load(`20px ${font}`);

function text(t: string, y: number, size: number, col: string, x = W / 2, align: CanvasTextAlign = 'center') {
  g.font = `${size * 1.35}px ${TEXT_FONT}`;
  g.textAlign = align;
  g.lineJoin = 'round';
  g.lineWidth = Math.min(3, size / 6 + 0.5);
  g.strokeStyle = '#150818';
  g.strokeText(t, x, y);
  g.fillStyle = col;
  g.fillText(t, x, y);
}

/** The biggest size, up to size, at which the text fits the given width */
function fitSize(t: string, size: number, width: number) {
  g.font = `${size * 1.35}px ${TEXT_FONT}`;
  return Math.min(size, (size * width) / g.measureText(t).width);
}

/** Golden gothic title with red shadow */
function gothic(t: string, y: number, size: number) {
  g.font = `${size}px ${TITLE_FONT}`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = size / 6;
  g.strokeStyle = '#150818';
  g.strokeText(t, W / 2, y + 2);
  g.fillStyle = '#a51c2a';
  g.fillText(t, W / 2, y + 2);
  g.fillStyle = '#ffd23f';
  g.fillText(t, W / 2, y);
}

// ----- Fireflies and embers in the air -----

// x goes from 0 to 1 across the visible width; on wide screens more of them are drawn
const FLAKES_PER_FIELD = 28;
const flakes = Array.from({ length: Math.ceil((FLAKES_PER_FIELD * MAX_WIDTH) / W) }, () => ({
  x: Math.random(),
  y: Math.random() * H,
  v: 6 + Math.random() * 22,
  s: Math.random() < 0.2 ? 2 : 1,
}));

function moveFlakes(dt: number) {
  for (const f of flakes) {
    f.y -= f.v * 0.5 * dt;
    f.x += (Math.sin(f.y / 30) * 0.2) / view.width;
    if (f.y < 0) {
      f.y = H;
      f.x = Math.random();
    }
  }
}

function drawFlakes(color = '190,255,150') {
  const count = Math.round((FLAKES_PER_FIELD * view.width) / W);
  // A single colour and the transparency apart: no text to build for every firefly at every frame
  g.fillStyle = `rgb(${color})`;
  for (let i = 0; i < count; i++) {
    const f = flakes[i];
    g.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(f.y / 9));
    g.fillRect(Math.round(view.left + f.x * view.width), Math.round(f.y), f.s, f.s);
  }
  g.globalAlpha = 1;
}

const pick = <T>(list: readonly T[]): T => list[(Math.random() * list.length) | 0];
