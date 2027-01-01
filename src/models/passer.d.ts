// Who crosses the field without fighting. Each kind has a sheet in PASSERS (js/game/passers.js)

type PasserKind = 'heart' | 'gold';

interface PasserSheet {
  /** Points for every arrow on target */
  readonly points: number;
  /** One frame of flight */
  move(passer: Passer, dt: number): void;
  /** What the ranger gets when he hits it */
  reward(passer: Passer): void;
}

interface Passer extends Box {
  readonly kind: PasserKind;
  /** The beetle flies right to left */
  dir: Side;
  t: number;
  /** Seconds left of the jerk after a hit */
  hurt: number;
  dead?: boolean;
}

/** What rises from the point hit; without text it is a heart */
interface Note extends Point {
  t: number;
  text?: string;
}
