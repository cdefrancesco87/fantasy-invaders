// Title screen: with a saved game you choose between resuming it and starting a new one

const ROW_WIDTH = 500; // from this width the title fits on a single line

/** Where everything goes: floor is the camp's ground; between the title and the ranger, items the panels of the two entries and panel the instructions one */
function titleLayout() {
  const end = view.height;
  const big = SMALL ? 1.35 : 1; // the texts, on the console's little screen
  const row = view.width >= ROW_WIDTH;
  const roomy = end >= 600;
  const logo = row ? { y: 8, size: 72 } : roomy ? { y: 34, size: 72 } : { y: 4, size: 48 };
  const floor = row ? 308 : end - (roomy ? 140 : 124);
  const middle = Math.round((logo.y + logo.size * (row ? 1.35 : 2.1) + floor - 56) / 2);
  const [w, h] = SMALL ? [380, 56] : [288, 46];
  const items = [-4 - h, 4].map((dy) => ({ x: W / 2 - w / 2, y: middle + dy, w, h }));
  return { big, row, floor, logo, items, panel: { x: W / 2 - w / 2, y: middle - 39 * big, w, h: 78 * big } };
}

let titleSave = { status: 'empty', data: null }; // read only once at every return here
let erasing = false; // asking for confirmation before erasing the save
let chosen = 0; // lit panel

function refreshTitle() {
  titleSave = firstWave > 1 ? { status: 'empty', data: null } : saveGame.load();
  erasing = false;
  chosen = 0;
}

const saveUnreadable = () => ['corrupt', 'newer'].includes(titleSave.status);

/** The entries [name, explanation] to show in the panels, or null if there is nothing to resume */
function titleMenu() {
  if (!titleSave.data) return null;
  const { wave, score, lives } = titleSave.data;
  return erasing
    ? [
        [tr('keep'), tr('keepNote', wave)],
        [tr('erase'), tr('eraseNote')],
      ]
    : [
        [tr('resume', wave), tr('resumeNote', score, lives)],
        [tr('fresh'), ''],
      ];
}

function titleKey(key) {
  if (!titleSave.data) return newGame();
  if (key === 'u') chosen = 0;
  else if (key === 'b')
    chosen = 1; // arrow down
  else if (key === 'f') pickTitle(chosen);
}

/** The point touched, in game units: outside the panels nothing happens */
function titleTap(x, y) {
  const at = titleLayout().items.findIndex((o) => hit({ x, y, w: 0, h: 0 }, o));
  if (at >= 0) pickTitle(at);
}

function pickTitle(index) {
  if (!erasing && index === 0) return newGame(titleSave.data);
  if (erasing && index === 1) {
    saveGame.clear();
    return newGame();
  }
  erasing = !erasing;
  chosen = 0;
}
