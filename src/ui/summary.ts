// Summary between one wave, or stage, and the next: the rows appear one at a time, then you confirm

// Times in seconds from the start of the break
const FIRST_ROW = 0.3;
const ROW_DELAY = 0.5; // between one row and the next
const CONFIRM_DELAY = 0.3; // after the last row, before accepting the confirmation
const FADE = 0.5; // fade toward the game

const summaryRows = (time: number, count: number) =>
  clamp(Math.floor((time - FIRST_ROW) / ROW_DELAY), 0, count);
const summaryReady = (time: number, count: number) => time > FIRST_ROW + count * ROW_DELAY + CONFIRM_DELAY;

/** rows: pairs [name, value]; leaving: the confirmation has already arrived; special lights up the golden panel */
function drawSummary({ time, y = 130, title, subtitle, rows, leaving, special = false }: SummaryScreen) {
  if (time < 0.25) return;
  drawPanel(28, y - 34, 264, 146, special);
  text(title, y - 6, fitSize(title, special ? 20 : 19, 240), '#ffd23f');
  text(subtitle, y + 13, 14, '#fff');
  rows.slice(0, summaryRows(time, rows.length)).forEach(([name, value], i: number) => {
    text(name, y + 37 + i * 18, 13, '#dbe4ff', 52, 'left');
    text(value, y + 37 + i * 18, 13, '#3fe08a', 268, 'right');
  });
  if (!summaryReady(time, rows.length) || leaving) return;
  text(trInput('proceed'), y + 101, 14, Math.floor(time * 2) % 2 ? '#fff' : '#9fb4ff');
}
