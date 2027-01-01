/** Oak plank with iron corners; active lights it up in red and gold. */
function drawWoodPanel(w: number, h: number, active: boolean) {
  const [wood, seam] = active ? ['#5e2230', '#7c3444'] : ['#2c2a26', '#46423a'];
  const metal = active ? '#f2b620' : '#77809e';
  facet(`3 0L${w - 3} 0L${w} 6L${w} ${h - 6}L${w - 4} ${h}L4 ${h}L0 ${h - 6}L0 6`, wood);
  for (let y = 22; y < h - 8; y += 21) shape(`M2 ${y}L${w - 2} ${y}`, null, 1, seam);
  both(() => {
    facet('0 -1L17 -1L11 6L7 6L7 12L-1 18', metal, 1.6);
    facet(`-1 ${h - 18}L7 ${h - 12}L7 ${h - 6}L11 ${h - 6}L17 ${h + 1}L0 ${h + 1}`, metal, 1.6);
  }, w);
}

const panels = new Map<string, Sprite>();

function drawPanel(x: number, y: number, w: number, h: number, active = false) {
  const key = [w, h, active].join();
  let panel = panels.get(key);
  if (!panel) {
    panel = pixel(w + 8, h + 14, () => at(4, 8, 1, 1, () => drawWoodPanel(w, h, active)), 4);
    panels.set(key, panel);
  }
  drawSprite(panel, x - 4, y - 8);
}

// Gold lit by the embers: light, base, depth, outline
const LOGO_TONES = { light: '#ffb84a', dark: '#e0602a', side: '#6a1a1c', ink: '#0a0710' };
const LOGO_DEPTH = 4;
const logos = new Map<string, Sprite>();

/** A word of the title in crisp pixels: two bands of colour, depth and outline */
function paintLogo(word: string, size: number) {
  const w = Math.ceil(size * 4.6);
  const h = Math.ceil(size * 1.35);
  const flat = (color: string) =>
    offscreen(
      w,
      h,
      () => {
        g.font = `${size}px ${TITLE_FONT}`;
        g.textAlign = 'center';
        g.fillStyle = color;
        g.fillText(word, w / 2, size);
      },
      () => {
        const image = g.getImageData(0, 0, w, h);
        for (let i = 3; i < image.data.length; i += 4) image.data[i] = image.data[i] > 127 ? 255 : 0;
        g.putImageData(image, 0, 0);
      },
    );
  const [light, dark, side, ink] = (['light', 'dark', 'side', 'ink'] as const).map((tone) =>
    flat(LOGO_TONES[tone]),
  );
  return offscreen(w, h + LOGO_DEPTH * 2, () => {
    for (let y = -2; y <= LOGO_DEPTH + 2; y++) {
      for (let x = -3; x <= 3; x++) if (Math.abs(x) + Math.max(0, -y) < 5) g.drawImage(ink, x, y);
    }
    for (let y = LOGO_DEPTH; y > 0; y--) g.drawImage(side, 0, y);
    const half = Math.round(size * 0.78);
    g.drawImage(light, 0, 0, w, half, 0, 0, w, half);
    g.drawImage(dark, 0, half, w, h - half, 0, half, w, h - half);
  });
}

function drawLogo(words: readonly string[], { y, size }: { y: number; size: number }, row = false) {
  if (!document.fonts.check(`${size}px ${TITLE_FONT}`)) return; // the font is still arriving
  words.forEach((word, i) => {
    const key = `${word}${size}`;
    let logo = logos.get(key);
    if (!logo) logos.set(key, (logo = paintLogo(word, size)));
    const x = W / 2 + (row ? (i ? 118 : -118) : 0);
    drawSprite(logo, x - logo.width / 2, y + (row ? 0 : Math.round(i * size * 0.86)));
  });
}

/** Title screen: the title over the camp and, in the middle, the instructions panel.
 * menu, if there is a game to resume, takes its place: two entries [name, explanation]; the instructions go to the bottom. */
function home({ title, hints, record, menu, notice }: HomeScreen) {
  const { row, floor, logo, items, panel } = titleLayout();
  const end = view.height;
  Camp.draw(floor, Date.now());
  drawLogo(title, logo, row);
  const asleep = titleAsleep();
  if (menu) {
    drawTitleMenu(menu, items);
    text(trInput(asleep ? 'wake' : 'choose'), row ? 370 : end - 64, 13, '#fff');
    if (row) text(hints.join(', '), 389, 11, '#cdd9ff');
    else hints.forEach((hint, i: number) => text(hint, end - 48 + i * 14, 11, '#cdd9ff'));
  } else {
    drawPanel(panel.x, panel.y, panel.w, panel.h);
    hints.forEach((hint, i: number) => text(hint, panel.y + 24 + i * 19, 12, '#dbe4ff'));
    const blink = Math.floor(Date.now() / 500) % 2;
    text(trInput(asleep ? 'wake' : 'start'), row ? 378 : end - 46, 17, blink ? '#fff' : '#ffd23f');
  }
  if (row) text(tr('record', record), 26, 13, '#ffd23f', view.left + 14, 'left');
  else text(tr('record', record), end - 5, 11, '#ffd23f');
  if (notice) text(notice, row ? 396 : end - 24, 11, '#ff6a72');
}

function drawTitleMenu(menu: readonly MenuEntry[], items: { x: number; y: number; w: number; h: number }[]) {
  menu.forEach(([name, note], i: number) => {
    const { x, y, w, h } = items[i];
    const active = i === chosen;
    drawPanel(x, y, w, h, active);
    text(name, y + (note ? 21 : 29), 17, active ? '#ffd23f' : '#fff');
    if (note) text(note, y + 37, 12, '#dbe4ff');
  });
}

/** The defeat. beaten: the record has just been beaten; from: where to restart from, if not from scratch */
function endScreen(title: string, points: number, record: number, beaten: boolean, from: Progress | null) {
  cover('rgba(5,7,20,.72)');
  drawPanel(28, 122, 264, 158);
  text(title, 156, 20, '#ff6a72');
  text(tr('points', points), 192, 20, '#fff');
  text(beaten ? tr('newRecord') : tr('record', record), 217, 14, '#ffd23f');
  const again = from ? trInput('retryFrom', from.wave) : trInput('retry');
  text(again, from ? 240 : 246, fitSize(again, 14, 244), '#fff');
  if (from) text(tr('resumeNote', from.score, from.lives), 254, 11, '#ffd23f');
  text(trInput('toMenu'), from ? 270 : 266, 11, '#cdd9ff');
}

const FEAST_FLOOR = 286;

/** The victory: the feast at the camp, with title and score in the night above */
function winScreen(points: number, record: number, beaten: boolean) {
  Feast.draw(FEAST_FLOOR, Date.now());
  drawLogo([tr('won')], { y: 12, size: 50 });
  text(points.toLocaleString(language), 100, 24, '#fff');
  text(beaten ? tr('newRecord') : tr('record', record.toLocaleString(language)), 119, 14, '#ffd23f');
  text(trInput('replay'), 377, 14, Math.floor(Date.now() / 500) % 2 ? '#fff' : '#ffd23f');
  text(trInput('toMenu'), 393, 11, '#cdd9ff');
}

function drawPause() {
  cover('rgba(5,7,20,.55)');
  text(tr('pause'), 205, 30, '#fff');
}
