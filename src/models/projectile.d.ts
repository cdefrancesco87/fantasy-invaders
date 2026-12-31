// The enemies' shots. Each kind has a sheet in PROJECTILES (js/game/projectiles.js): a new shot is a new sheet,
// not a new check in the shared files

type ProjectileKind =
  | 'fire'
  | 'knife'
  | 'venom'
  | 'blob'
  | 'acid'
  | 'arrow'
  | 'lance'
  | 'plaster'
  | 'soul'
  | 'bone'
  | 'shard'
  | 'gem'
  | 'crag'
  | 'mask'
  | 'dragonfire'
  | 'cinder'
  | 'rock'
  | 'spike'
  | 'flamelet'
  | 'echo';

/** What is the same for every shot of a kind */
interface ProjectileSheet {
  /** How much it wears a barricade: 1 where nothing is written, 0 nothing */
  readonly force?: number;
  /** It flies over the barricades, in an arc */
  readonly lobbed?: boolean;
  /** It leaves the ground burning where it lands */
  readonly burns?: boolean;
}

/** One shot in flight */
interface Projectile extends Box {
  readonly look: ProjectileKind;
  vx: number;
  vy: number;
  force: number;
  /** Downward pull, for the lobbed ones */
  gravity?: number;
  /** How many times it still bounces off the edges */
  bounces?: number;
  /** How far it came down in the last frame */
  fell?: number;
  dead?: boolean;
  /** It sets fire where it lands */
  burns?: boolean;
}

/** What a single throw may change: the rest comes from the sheet */
type ProjectileExtras = Partial<Pick<Projectile, 'force' | 'gravity' | 'bounces'>>;
