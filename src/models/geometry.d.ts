// Points, rectangles and the few shapes everything else is made of. The files in this folder hold only types: they
// disappear when the game is compiled

interface Point {
  x: number;
  y: number;
}

/** What can be touched: every hit test works on these */
interface Box extends Point {
  w: number;
  h: number;
}

/** -1 left, 1 right */
type Side = -1 | 1;

/** Does it touch the blast of the explosive arrow? */
type Near = (box: Box) => boolean;

/** A point as a pair, the way drawings write them */
type Pt = [x: number, y: number];

/** A spider's leg: hip, knee, foot */
type SpiderLeg = readonly [hip: Pt, knee: Pt, foot: Pt];
