// The monsters of the hordes: one model for the single monster, one for the horde it belongs to

type FoeKind =
  // Grizzak's zone
  | 'guard'
  | 'cutthroat'
  | 'slinger'
  | 'gargoyle'
  // Vessara's
  | 'armored'
  | 'weaver'
  | 'spitter'
  | 'wrapped'
  | 'cavebat'
  // Kaelen's
  | 'pavise'
  | 'wolf'
  | 'crossbow'
  | 'scarecrow'
  | 'crow'
  // Dravok's
  | 'squire'
  | 'greatsword'
  | 'maceman'
  | 'halberdier'
  | 'banner'
  // Morvane's
  | 'warrior'
  | 'bowman'
  | 'slime'
  | 'spirit'
  | 'nightbat'
  // Gorm's
  | 'slab'
  | 'brawler'
  | 'crystal'
  | 'boulder'
  | 'stonegoyle'
  // Mimeth's
  | 'falsesquire'
  | 'falseguard'
  | 'falsecrossbow'
  | 'falsewarrior'
  | 'falsearmored'
  // Nyxaroth's
  | 'drakeguard'
  | 'cultist'
  | 'dragonegg'
  | 'wyrmling'
  | 'emberarmor';

/** Drawings that are not a monster in a row: the raised shield, the little slime */
type FoePose = FoeKind | 'guardup' | 'blob';

/** The two steps of the march */
type FoeFrames = readonly [Sprite, Sprite];

/** What falls to the arrows; hp: hits left, one if it is not written */
interface Target extends Box {
  hp?: number;
}

/** One monster in the rows */
interface Foe extends Target {
  readonly kind: FoeKind;
  /** Its place: row from the top and column */
  readonly r: number;
  readonly c: number;
  /** How far it has come down from its row on its thread; y includes it */
  drop?: number;
}

/** Whoever has left the rows and comes down on its own */
interface Stray extends Target {
  vx: number;
  vy: number;
  dead?: boolean;
}

/** Whoever is about to attack: who, seconds left, how long its warning lasts */
type FoeWarning = readonly [foe: Foe, left: number, total: number];

/** A move being prepared by one monster */
interface FoeMove {
  f: Foe;
  t: number;
}

/** The horde of one zone. What the entries do is explained in js/game/roster.js */
interface HordeSheet {
  readonly rows: readonly FoeKind[];
  readonly opening?: readonly FoeKind[];
  readonly moves: readonly ((dt: number) => void)[];
  moveStrays?(dt: number): void;
  busy?(): boolean;
  reset(): void;
  /** Never optional: whatever is being prepared stops when the ranger is hit */
  drop(): void;
  warnings?(): FoeWarning[];
  shielded?(foe: Foe): boolean;
  shakes?(foe: Foe): boolean;
  onFall?(fallen: Target & { kind?: string }): void;
  hitStray?(shot: Shot, index: number): void;
}

/** What a horde draws besides its monsters: see js/game/render/hordes.js */
interface HordeView {
  under?(T: number): void;
  among?(T: number): void;
  over?(T: number): void;
}
