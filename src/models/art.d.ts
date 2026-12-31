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
  dot(x: number, y: number, color: string, size?: number): void;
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
