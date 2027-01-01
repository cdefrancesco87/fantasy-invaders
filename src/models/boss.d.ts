// The bosses: one model for all of them, plus what each one keeps for itself while it fights.
//
// Mimeth wears the forms of the other bosses and uses their moves, so the boss on the field is a single type that holds
// everything: Boss = BossBase and all the states. Each boss's state is created whole by the state entry of its sheet

type BossId = 'grizzak' | 'vessara' | 'kaelen' | 'dravok' | 'morvane' | 'gorm' | 'mimeth' | 'nyxaroth';

// ----- Poses: what boss.act may be -----

type GrizzakPose =
  | 'emerge'
  | 'laugh'
  | 'reveal'
  | 'stalk'
  | 'steal'
  | 'return'
  | 'stunned'
  | 'rage'
  | 'dodge'
  | 'shroud'
  | 'burst'
  | 'vanish'
  | 'hide'
  | 'appear'
  | 'windup'
  | 'throw'
  | 'recover';
type VessaraPose =
  | 'lurk'
  | 'eyes'
  | 'reveal'
  | 'rest'
  | 'windup'
  | 'recover'
  | 'jump'
  | 'mark'
  | 'plunge'
  | 'hang'
  | 'stunned'
  | 'wrap'
  | 'cocoon'
  | 'tumble'
  | 'climb';
type KaelenPose =
  | 'shadow'
  | 'turn'
  | 'reveal'
  | 'walk'
  | 'draw'
  | 'loose'
  | 'run'
  | 'tired'
  | 'leave'
  | 'storm'
  | 'back'
  | 'peek';
type DravokPose =
  | 'throne'
  | 'gaze'
  | 'rise'
  | 'laugh'
  | 'leap'
  | 'reveal'
  | 'walk'
  | 'windup'
  | 'strike'
  | 'charge'
  | 'call'
  | 'stunned';
type MorvanePose =
  'grave' | 'bones' | 'kindle' | 'reveal' | 'hover' | 'raise' | 'windup' | 'cast' | 'fade' | 'gone';
type GormPose =
  | 'heap'
  | 'kindle'
  | 'assemble'
  | 'bellow'
  | 'reveal'
  | 'walk'
  | 'lift'
  | 'toss'
  | 'heave'
  | 'strike'
  | 'planted'
  | 'haul'
  | 'stomp'
  | 'core'
  | 'stunned';
type MimethPose =
  | 'strings'
  | 'parade'
  | 'lowered'
  | 'bow'
  | 'reveal'
  | 'swap'
  | 'retire'
  | 'fling'
  | 'stunned'
  | 'exit'
  | 'shade'
  | 'bare';
type NyxarothPose =
  | 'omen'
  | 'land'
  | 'fold'
  | 'howl'
  | 'reveal'
  | 'gloom'
  | 'rage'
  | 'kindle'
  | 'blaze'
  | 'part'
  | 'rest'
  | 'spit'
  | 'inhale'
  | 'sweep'
  | 'erupt'
  | 'hatch'
  | 'gust'
  | 'climb'
  | 'stoop'
  | 'swoop'
  | 'glide';

/** '' before the entrance; 'dying' is everyone's, after the last hit */
type BossPose =
  | ''
  | 'dying'
  | GrizzakPose
  | VessaraPose
  | KaelenPose
  | DravokPose
  | MorvanePose
  | GormPose
  | MimethPose
  | NyxarothPose;

/** One frame in a pose. was: the clock before this frame, for passes(was, at) */
type PoseStep = (dt: number, was: number) => void;

/** What the boss does in each of its poses. Tables are written with satisfies, so they keep their own names */
type PoseTable<Pose extends BossPose = BossPose> = Partial<Record<Pose, PoseStep>>;

// ----- Moves: what boss.move, last and next may be -----

type GrizzakMove = 'knife' | 'cloak' | 'vanish' | 'traps' | 'guards' | 'fan';
type VessaraMove = 'venom' | 'web' | 'eggs' | 'drop';
type KaelenMove = 'aimed' | 'triple' | 'rain' | 'run' | 'bolt';
type DravokMove = 'lance' | 'slash' | 'charge' | 'fan' | 'hurl';
type MorvaneMove = 'flames' | 'souls' | 'vise';
type GormMove = 'rock' | 'pound' | 'slide' | 'core';
type MimethMove = 'boulders';
type NyxarothMove = 'spit' | 'inhale' | 'gust' | 'climb' | 'erupt' | 'hatch';
type BossMove =
  GrizzakMove | VessaraMove | KaelenMove | DravokMove | MorvaneMove | GormMove | MimethMove | NyxarothMove;

/** How likely each move is */
type Weights<Move extends string> = Partial<Record<Move, number>>;

/** The weights by health left: the first row whose threshold is passed applies */
interface MoveRow<Move extends string> {
  readonly above: number;
  readonly weights: Readonly<Weights<Move>>;
}

/** How a boss chooses: the same rule for all, see drawMove in js/game/bosses.js */
interface MoveBook<Move extends BossMove> {
  readonly table: readonly MoveRow<Move>[];
  /** The move that may come out twice in a row; the others never do */
  readonly plain: Move;
  /** Moves that come out by themselves the first time the health falls to that part; the first written takes precedence */
  readonly debuts: readonly (readonly [move: Move, at: number])[];
}

// ----- What every boss has -----

interface BossBase extends Box {
  readonly tier: number;
  /** Its height when it is not jumping or falling */
  base: number;
  hp: number;
  readonly max: number;
  /** The current pose, and the seconds spent in it */
  act: BossPose;
  clock: number;
  move: BossMove | '';
  last: BossMove | '';
  next: BossMove | '';
  /** Moves that have already debuted at their threshold */
  opened: Partial<Record<BossMove, boolean>>;
  /** Seconds left of the jerk after a hit */
  hurt: number;
  /** Distance covered: it marks the steps */
  walked: number;
  /** Who shields it */
  guards: Guard[];
  /** Blades still to be thrown */
  volley: Blade[];
  /** How far it has come down below its height */
  reach: number;
  /** Finale: its axis and the height of its feet at the last hit */
  fallFrom: Point;
}

/** A blade of a volley: when it goes, sideways push, speed; aimed: it takes aim again */
interface Blade {
  readonly at: number;
  readonly off: number;
  readonly speed: number;
  readonly aimed?: boolean;
}

// ----- What each one keeps for itself -----

interface GrizzakState {
  /** Pace */
  v: number;
  /** The hand whose turn it is */
  hand: Side;
  /** He has already vanished at least once */
  vanished: boolean;
  lootIn: number;
  traps: Trap[];
  /** At which second each of the traps still to be placed goes */
  pending: number[];
  trapClock: number;
  /** Traps already gone off */
  spent: number;
  /** Which of the three shadows he is */
  spot: number;
  stunHits: number;
  rage: number;
  dodgeWait: number;
  dodgeDir: Side;
  /** The volley's aim and the point it starts from, taken once */
  aim: number;
  hold: Point;
}

/** In flight until it is stuck, then a patch on the ground */
interface Web extends Point {
  readonly vx: number;
  t: number;
  stuck: boolean;
}

/** An egg, or a knot that holds the cocoon up */
interface Egg extends Point {
  t: number;
  hp: number;
  /** The place of its spider in the shield */
  readonly angle?: number;
  readonly knot?: boolean;
  /** Seconds before the knot spits */
  lit?: number;
}

interface VessaraState {
  area: number;
  /** Where the jump or the shift started from */
  leapFrom: number;
  /** Where she will drop */
  mark: number;
  webs: Web[];
  webQueue: number[];
  webClock: number;
  rainIn: number;
  /** How long she has had the shield */
  shieldClock: number;
  /** The point she walks around */
  home: number;
  dir: Side;
  /** Health thresholds for which she has already jumped */
  leapStep: number;
  eggs: Egg[];
  spitsLeft: number;
  /** Sprays already done during the drop */
  sprays: number;
  threadHits: number;
  /** She has already made the cocoon */
  wrapped: boolean;
  /** How long until the next knot lights up */
  knotIn: number;
  daze: number;
}

/** The explosive arrow; x and y are the centre */
interface DarkBolt extends Point {
  readonly vx: number;
  hp: number;
}

interface KaelenState {
  dir: Side;
  /** The arrow planted in the ground during the entrance */
  planted: Trap | null;
  /** At which second each of the arrows still to be loosed goes */
  quiver: number[];
  /** Shadows on the ground: where an arrow will fall */
  rain: Trap[];
  runFrom: number;
  runTo: number;
  fuse: number;
  bolt: DarkBolt | null;
  stormed: boolean;
  /** How many are left, the one under way included */
  storms: number;
  /** Rows of the storm already loosed */
  rows: number;
  /** Centre of the last gap */
  gap: number;
}

/** A shield thrown: the centre */
interface HurledShield extends Point {
  vx: number;
  vy: number;
  t: number;
}

interface IronShield {
  hp: number;
  /** Its place in the turn, out of how many */
  readonly slot: number;
  readonly of: number;
  t: number;
  /** null: it circles him */
  fly: HurledShield | null;
}

interface Slash extends Point {
  readonly vx: number;
  hp: number;
}

interface DravokState {
  dir: Side;
  shields: IronShield[];
  spin: number;
  /** The last barrier lets nothing through */
  sealed: boolean;
  rebuilt: number;
  slashes: Slash[];
  /** At which second each of the slashes and of the spears still to come goes */
  swings: number[];
  lances: number[];
  /** When the last slash set off */
  struck: number;
  called: boolean;
  lancers: Lancer[];
  lancerIn: number;
  lancerTurn: number;
  /** Crossings still to make in the charge */
  laps: number;
  /** Where the stones fall: one column passes through the ranger */
  column: number;
}

interface Skull extends Point {
  readonly slot: number;
  /** Set by the first arrow that does not take it down: half arrows of the triple shot */
  hp?: number;
  t: number;
}

interface Soul {
  readonly i: number;
  hp: number;
}

interface MorvaneState {
  skulls: Skull[];
  skullIn: number;
  /** The line the skulls are covering */
  guardX: number;
  /** Flames still to be spat; slot null: he throws it himself */
  spits: { readonly at: number; readonly slot: number | null }[];
  spitsEnd: number;
  archers: SkeletonArcher[];
  archerIn: number;
  archerTurn: number;
  /** How long the first fallen skeleton has been on the ground */
  fallenFor: number;
  /** The wall of souls, and the barricades it has already struck */
  row: { y: number; souls: Soul[]; struck: Wall[] } | null;
  vise: { readonly x: number; t: number; next: number } | null;
  /** Vices still to do in this series, the one under way included */
  vises: number;
  series: number;
  /** Where he reappears: axis and height */
  haunt: Haunt;
  /** How many times each skull, soul and skeleton has been taken down */
  felled: Record<string, number>;
}

type Haunt = readonly [x: number, y: number];

interface StoneArm {
  readonly side: Side;
  hp: number;
}

/** x and y are the centre */
interface FlyingBoulder extends Point {
  readonly vx: number;
  hp: number;
  t: number;
}

interface GormState {
  arms: { readonly rock: StoneArm; readonly pound: StoneArm };
  boulders: FlyingBoulder[];
  /** Where the fist falls */
  mark: number;
  slide: { readonly gap: number } | null;
  /** From where to where the current step goes */
  treadFrom: number;
  to: number;
  /** The last two moves */
  trail: GormMove[];
}

type CopiedForm = Exclude<BossId, 'mimeth' | 'nyxaroth'>;
type MixedForm = 'spiderRanger' | 'spiderKnight' | 'lichGolem';
type MimethForm = CopiedForm | MixedForm;
/** The silhouettes it can have: a form, or the puppet hanging or collapsed */
type MimethShape = MimethForm | 'doll' | 'limp';

interface MimethState {
  /** The one it wears; empty: the puppet */
  form: MimethForm | '';
  /** The one the strings are pulling up */
  before: MimethForm | '';
  lastForm: MimethForm | '';
  /** Forms already seen */
  worn: Partial<Record<MimethForm, boolean>>;
  formTime: number;
  formHits: number;
  masqued: boolean;
  /** Where the silhouette under way comes down */
  spot: number;
  /** Which one it is, in the order of the parade */
  shade: number;
}

type ArmourPiece = 'helm' | 'left' | 'right' | 'chest';

interface NyxarothState {
  steel: number;
  /** at: seconds since it broke */
  armour: Record<ArmourPiece, { readonly name: ArmourPiece; at: number | null }>;
  /** The shot, since the scene to skip began */
  released: boolean;
  hatched: number;
  young: Hatchling[];
  flying: boolean;
  /** Seconds since the column began to collapse */
  ruin: number | null;
  /** Where he is along the figure eight, and how wide it is */
  path: number;
  spread: number;
  glideFrom: Point | null;
  gaze: -1 | 0 | 1;
  /** Where the breath has passed: only to look at */
  charred: Trap[];
  /** From which edge the breath or the dive starts */
  side: Side;
  /** How far the flame has gone */
  sweep: number;
  /** The barricade that is stopping the flame, and the one that will pay for it once it has gone past */
  scorched: Wall | null;
  seared: Wall | null;
  burning: Trap[];
  geysers: Trap[];
  wind: Side;
  mark: number;
  /** From 0 to 1 */
  night: number;
  flare: number;
  debuts: NyxarothMove[];
}

type Boss = BossBase &
  GrizzakState &
  VessaraState &
  KaelenState &
  DravokState &
  MorvaneState &
  GormState &
  MimethState &
  NyxarothState;

// ----- The two sheets -----

/** A burst of the last hit */
type Burst = readonly [x: number, y: number, color: string];

/** The moments of a defeat, in seconds from the last hit; end: when the victory comes */
type FinaleTimes = Readonly<Record<string, number>> & { readonly end: number };

interface BossFinale {
  readonly times: FinaleTimes;
  readonly cues: readonly (readonly [at: number, play: () => void])[];
  /** What it breaks by itself, before the field is emptied */
  shatter?(): void;
  scatter?(): Burst[];
  clear(): Partial<Boss>;
  /** Flash and sound of the last hit, for whoever does not have the usual ones */
  blow?(): void;
  /** How dark the field becomes, from 0 to 1 */
  readonly veil?: number;
}

/** The rules of a boss. What the entries do is explained in js/game/roster.js */
interface BossSheet {
  readonly w: number;
  readonly hp: number;
  readonly y: number;
  readonly song: SongKey;
  readonly female?: boolean;
  /** What it adds to what every boss has, at the start of its duel */
  state(): Partial<Boss>;
  enter(): void;
  move(dt: number, was: number): void;
  readonly entrance: readonly BossPose[];
  readonly absent?: readonly BossPose[];
  readonly immune?: readonly BossPose[];
  readonly pardons?: readonly BossPose[];
  /** Its guards go with it in these poses */
  readonly hidden?: readonly BossPose[];
  veiled?(): boolean;
  /** It has stone arms, for now */
  stony?(): boolean;
  readonly arrowStops: readonly ((shot: Shot) => boolean)[];
  readonly bombStops: readonly ((box: Box) => unknown)[];
  force?(shot: Shot): number;
  blast?(near: Near, x: number, y: number): void;
  blastHit?(near: Near, box: Box): void;
  beforeHit?(): void;
  onHit?(hits: number): void;
  /** Its defeat scene */
  readonly finale: BossFinale;
  // Only for the moves Mimeth copies
  choose?(): BossMove;
  dodgeChance?(): number;
  haunts?(): readonly Haunt[];
  unshielded?(): void;
}

/** The drawings of a boss. What the entries do is explained in js/game/render/views.js */
interface BossView {
  readonly glow: string;
  figure?(pose: string, cx: number, cy: number, hurt: boolean): void;
  jobs(): Job[];
  readonly sounds?: readonly ChipSound[];
  sky?(boss: Boss): void;
  floor?(): void;
  fight(): void;
  air?(): void;
  announce?(): void;
  hud?(blink: number): void;
  readonly comboY?: number;
  finale(boss: Boss, t: number, at: FinaleTimes): void;
  still?(boss: Boss): boolean;
  stone?(): Record<string, HTMLCanvasElement>;
}

/** A row of a boss's table as written: above that health, these weights */
type WeightRow<Move extends string> = { readonly above: number } & Weights<Move>;
