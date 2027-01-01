// The ranger's arrows

/** The arrows let go together: they count as one shot for the combo */
interface Flight {
  left: number;
  hit: boolean;
}

interface Shot extends Box {
  vx: number;
  /** How many hits it is worth: 1, or half for the arrows of the triple */
  pow: number;
  flight: Flight;
  dead?: boolean;
  /** It ended on something: it is not a missed shot */
  hit?: boolean;
  /** Grizzak has already decided whether to dodge it */
  seen?: boolean;
  /** The echo of Mimeth's zone has already noted it down */
  heard?: boolean;
}

/** The explosive arrow in flight */
type Bomb = Box;
