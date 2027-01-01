// Who fights beside a boss

/** Who stands in front of the boss and takes the arrows; dx, dy: from its middle */
interface Guard {
  dx: number;
  dy?: number;
  /** Vessara's spiders climb up from here */
  from?: Point;
  t?: number;
  hp?: number;
}

/** A spider sent against the ranger */
interface Imp extends Target {
  readonly kind: 'spider';
  vx: number;
  vy: number;
  speed: number;
  dead?: boolean;
  /** The barricade it has already gnawed */
  gnawed?: Wall;
}

/** Whoever the boss calls and that acts by itself: what archers, lancers and young have in common */
interface Minion {
  x: number;
  /** Hits left; one if it is not written */
  hp?: number;
  /** Seconds since it arrived, or since it fell */
  t: number;
}

/** Morvane's skeleton archer */
interface SkeletonArcher extends Minion {
  dir: Side;
  down: boolean;
  /** Seconds left before it shoots; 0: it walks */
  aim: number;
  walked: number;
}

/** Dravok's suit of armour come to life */
interface Lancer extends Minion {
  hp: number;
  readonly from: number;
  /** The column marked on the ground, and how long until the throw */
  mark: number;
  warn: number;
  /** Seconds since the last throw */
  thrown: number;
}

/** One of Nyxaroth's young */
interface Hatchling extends Minion {
  hp: number;
  y: number;
  readonly from: Point;
  readonly home: number;
  hurt: number;
  wait: number;
}
