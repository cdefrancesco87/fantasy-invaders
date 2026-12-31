// The game around the fight

type GameState = 'title' | 'play' | 'pause' | 'clear' | 'over' | 'won';

interface Wall extends Box {
  readonly stones: number[];
  /** By Gorm's fist */
  crushed: boolean;
  /** Strength of all the stones together */
  readonly hp: number;
}

interface Particle extends Point {
  vx: number;
  vy: number;
  t: number;
  readonly col: string;
}

/** A row of the summary: name and points */
type BonusRow = [name: string, points: string];

/** The boss just defeated; last: him at the end of his finale, to draw what is left */
interface Fallen {
  readonly tier: number;
  readonly last: Boss | null;
}

/** What a saved game holds */
interface Progress {
  wave: number;
  score: number;
  lives: number;
  combo: number;
  charge: number;
  bossScore: number;
}

type SaveStatus = 'ok' | 'empty' | 'corrupt' | 'newer';
type WriteStatus = 'ok' | 'full' | 'blocked';

/** A piece of js/music/songs.js */
type SongKey =
  | 'dies'
  | 'greensleeves'
  | 'king'
  | 'march'
  | 'ruins'
  | 'fallen'
  | 'throne'
  | 'clown'
  | 'fanWave'
  | 'fanBoss';

/** A voice of js/core/audio.js */
type ChipSound = 'roar' | 'laugh' | 'knightLaugh' | 'toll' | 'dragonRoar' | 'blaze' | 'puff' | 'golemRoar';

/** The commands of keyboard, buttons and fingers: l r u directions, f action, b explosive arrow */
type Command = 'l' | 'r' | 'u' | 'f' | 'b';

/** An entry of the menu of the title screen */
type MenuEntry = [name: string, note: string];

interface HomeScreen {
  title: readonly string[];
  hints: readonly string[];
  record: number;
  menu: readonly MenuEntry[] | null;
  notice: string | false;
}

/** The break between two waves, as drawSummary shows it */
interface SummaryScreen {
  time: number;
  y?: number;
  title: string;
  subtitle: string;
  rows: readonly BonusRow[];
  leaving: number;
  special?: boolean;
}
