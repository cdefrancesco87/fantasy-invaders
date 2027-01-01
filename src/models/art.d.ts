// What the drawings are made of

type Sprite = HTMLCanvasElement;

/** Tones of one material, from the darkest to the lightest */
type Ramp = readonly string[];

/** One small drawing to prepare in advance */
type Job = () => unknown;

/** The pen of sculpt (js/core/sculpt.js): design coordinates, flat tones. seam: a dark line where it rests on another part */
interface Pen {
  ball(x: number, y: number, rx: number, ry: number, ramp: Ramp, seam?: boolean): void;
  limb(
    x1: number,
    y1: number,
    r1: number,
    x2: number,
    y2: number,
    r2: number,
    ramp: Ramp,
    seam?: boolean,
  ): void;
  /** points: '10 20L30 40L...' */
  poly(points: string, ramp: Ramp, tone?: number, seam?: boolean): void;
  map(x: number, y: number, rows: readonly string[], colors: Readonly<Record<string, string>>): void;
  line(x1: number, y1: number, x2: number, y2: number, color: string, thick?: number): void;
  /** color null: rubs out */
  dot(x: number, y: number, color: string | null, size?: number): void;
  mirror(axis: number, draw: (side: Side) => void): void;
  flipped(axis: number, draw: () => void): void;
}

type Draw = (p: Pen) => void;

/** s: scale; ox, oy: origin; ink: outline colour */
interface SculptOptions {
  s?: number;
  ox?: number;
  oy?: number;
  ink?: string | null;
}

/** What the chip plays in one sixtieth of a second */
interface ChipFrame {
  squares?: readonly (readonly [frequency: number, volume: number, width: number])[];
  triangle?: number;
  noise?: readonly [period: number, volume: number];
}

type ChipScore = (frame: number) => ChipFrame;

/** How the dragon's throat sounds at one instant */
interface Throat {
  hz: number;
  mouth: readonly [number, number, number];
  rasp?: number;
  growl: number;
  depth: number;
  air: number;
  bend?: number;
}

/** How a shot is drawn in flight: one of sprite, frames, comets, tilts or tumble */
interface ShotLook {
  readonly glow: string;
  readonly sprite?: Sprite;
  /** Where the sprite's corner is, left and above the shot */
  readonly inset?: readonly [number, number];
  readonly frames?: readonly Sprite[];
  readonly comets?: readonly (readonly (() => Sprite)[])[];
  readonly tilts?: readonly Sprite[];
  readonly tumble?: readonly (readonly Sprite[])[];
  readonly crumbs?: readonly string[];
}

/** One drawing of a boss painted on its own, with its corner relative to the axis */
interface Piece {
  readonly image: Sprite;
  readonly x: number;
  readonly y: number;
}

/** A square of a broken drawing: where it is in its shard, when it comes loose and how it drifts */
interface ShardCell {
  dx: number;
  dy: number;
  color: string;
  off: number;
  drift: number;
  luck: number;
}

interface Shard {
  x: number;
  y: number;
  cells: ShardCell[];
  wait: number;
  vx: number;
  vy: number;
  spin: number;
}

/** A drawing gone to pieces: see js/art/shards.js */
interface Shatter {
  readonly cracks: readonly { x: number; y: number; far: number }[];
  readonly shards: Shard[];
  readonly grain: number;
  readonly reach: number;
}

interface ShatterOptions {
  image: Sprite;
  /** What stays when this breaks off */
  without?: Sprite | null;
  hitX: number;
  hitY: number;
  seed: number;
  size?: number;
  grain?: number;
  edge?: string;
}

/** The game's pen: while a plate is being painted (js/art/plate.js) it also knows how to draw through a mask */
interface CanvasRenderingContext2D {
  through?(mask: Sprite, x: number, y: number, draw: () => void): void;
}

/**
 * A backdrop as written: paint draws the scene in steps, live adds what moves (T: milliseconds), front draws again
 * what stands before the boss, glow is the colour of fireflies and embers, as 'r,g,b'
 */
interface SceneSpec {
  readonly paint: () => Generator<unknown, unknown>;
  readonly live?: (T: number) => void;
  readonly front?: () => void;
  readonly glow: string;
}
