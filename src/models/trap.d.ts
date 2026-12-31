// Everything that marks a spot on the ground and then strikes there: Grizzak's blades, Kaelen's rain, the lava jets,
// the wyrmling's breath

interface Trap {
  /** The middle of the spot */
  readonly x: number;
  /** Seconds since the warning began */
  t: number;
}

/** The timing and the reach of a kind of trap: the warning is always drawn with drawAlarm */
interface TrapSheet {
  readonly warn: number;
  /** How long it wounds */
  readonly live: number;
  /** How long it stays to be seen afterwards */
  readonly after?: number;
  readonly width: number;
}
