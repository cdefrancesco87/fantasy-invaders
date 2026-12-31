// Fantasy Invaders: the saved game. It writes itself at the end of a wave; "Continue" restarts from the next wave
//
// Enemies, bosses and barricades are not there: at every wave they are rebuilt from scratch (nextWave).

const SAVE_KEY = 'fantasySave'; // with the prefix: on GitHub Pages the storage is shared by all the sites of the account
const SAVE_VERSION = 2; // it grows only if the shape of the data changes, or if a saved wave no longer leads to the same place
const GAME_VERSION = '2026-12-26'; // informative only
const SAVE_LIMIT = 4096; // characters accepted by importJson

/** MIGRATIONS[n] brings a save from version n to n + 1 */
/** What is written in the storage */
interface SaveFile {
  schemaVersion: number;
  gameVersion?: string;
  savedAt?: string;
  wave: number;
  player: Omit<Progress, 'wave'>;
}

const MIGRATIONS: Record<number, (raw: SaveFile) => SaveFile> = {
  // The last boss's points were missing: the save's own are kept
  1: ({ player, ...rest }) => ({
    ...rest,
    player: { ...player, bossScore: rest.wave > BOSS_EVERY ? player.score : 0 },
  }),
};

const between = (value: number, min: number, max: number) =>
  Number.isSafeInteger(value) && value >= min && value <= max;

/** The game data with only the known fields, or null if something does not add up */
function progressFrom({ wave, player }: SaveFile): Progress | null {
  const { score, lives, combo, charge, bossScore } = player;
  const valid =
    between(wave, 2, BOSSES.length * BOSS_EVERY) &&
    between(score, 0, Number.MAX_SAFE_INTEGER) &&
    between(lives, 1, MAX_LIVES) &&
    between(combo, 0, Number.MAX_SAFE_INTEGER) &&
    between(charge, 0, BOMB_HITS) &&
    between(bossScore, 0, score);
  return valid ? { wave, score, lives, combo, charge, bossScore } : null;
}

/** status: 'ok', 'empty', 'corrupt' or 'newer' (written by a more recent version of the game); data is there only with 'ok' */
function readSave(text: string | null): { status: SaveStatus; data: Progress | null } {
  if (text === null) return { status: 'empty', data: null };
  try {
    let raw: SaveFile = JSON.parse(text);
    if (raw.schemaVersion > SAVE_VERSION) return { status: 'newer', data: null };
    for (let v = raw.schemaVersion; v !== SAVE_VERSION; v++) raw = MIGRATIONS[v](raw);
    const data = progressFrom(raw);
    if (data) return { status: 'ok', data };
  } catch (e) {} // Broken JSON, missing fields or a version that cannot be migrated
  return { status: 'corrupt', data: null };
}

const saveGame = {
  /** progress: { wave, score, lives, combo, charge, bossScore }. Answers like save in storage.js */
  save({ wave, ...player }: Progress) {
    const data = {
      schemaVersion: SAVE_VERSION,
      gameVersion: GAME_VERSION,
      savedAt: new Date().toISOString(),
      wave,
      player,
    };
    return save(SAVE_KEY, JSON.stringify(data));
  },
  load: () => readSave(loadText(SAVE_KEY)),
  hasSave: () => saveGame.load().status === 'ok',
  clear: () => dropText(SAVE_KEY),
  exportJson: () => (saveGame.hasSave() ? loadText(SAVE_KEY) : null),
  /** If the text is not good the current save stays. Answers with the state of the reading, or of the writing if it fails */
  importJson(text: string): SaveStatus | WriteStatus {
    if (text.length > SAVE_LIMIT) return 'corrupt';
    const { status, data } = readSave(text);
    return data ? saveGame.save(data) : status; // there is data only when the reading is ok
  },
};

// ----- During the game: test runs with ?wave= do not save and do not erase -----

let unsaved = false; // the last save did not succeed
let bossScore = 0; // points right after beating the last boss
let restart: Progress | null = null; // where to restart from after a defeat; null: from scratch

/** Wave over: it will resume from the next one. After the last boss there is nothing left to resume */
function checkpoint() {
  if (firstWave > 1) return;
  if (fallen?.tier === NYXAROTH) return saveGame.clear();
  if (fallen) bossScore = score;
  unsaved =
    saveGame.save({ wave: wave + 1, score, lives, combo, charge: Math.floor(charge), bossScore }) !== 'ok';
}

/** After losing you restart from the wave after the last boss beaten, with the points of then; if there is none, from scratch */
function fallBack() {
  if (firstWave > 1) return;
  const beatenBosses = Math.floor((wave - 1) / BOSS_EVERY);
  if (!beatenBosses) return saveGame.clear();
  restart = {
    wave: beatenBosses * BOSS_EVERY + 1,
    score: bossScore,
    lives: START_LIVES,
    combo: 0,
    charge: 0,
    bossScore,
  };
  saveGame.save(restart);
}
