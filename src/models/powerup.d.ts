// The bonuses that fall from the monsters. Each kind has a sheet in POWER_UPS (js/game/powerups.js)

type PowerUpKind = 'triple' | 'shield' | 'walls';

interface PowerUpSheet {
  /** Chance that a fallen monster leaves it */
  readonly chance: number;
  /** Is it any use right now? The others do not fall */
  useful(): boolean;
  /** May a boss leave it now? Where nothing is written, always */
  offered?(): boolean;
  collect(): void;
}

/** One bonus coming down */
interface PowerUp extends Box {
  readonly type: PowerUpKind;
  t: number;
  /** The gap between the barricades it comes down in, and how far it sways */
  lane?: { middle: number; sway: number };
  dead?: boolean;
  /** Has Grizzak decided to destroy it? */
  wanted?: boolean;
}
