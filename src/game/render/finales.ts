// What the drawings of the bosses' finales share. Each one is in its boss's file, in the finale entry of the sheet;
// b is the boss, or what is left of it during the summary

/** How much has passed between from and to, from 0 to 1 */
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from), 0, 1);

/** after: seconds of summary already passed; the darkness thins out */
function drawFinale(b: Boss, after = 0) {
  // without a finale of its own there are no moments to read
  const { times = {} as FinaleTimes } = BOSSES[b.tier].finale ?? {};
  const { dawn = 1e9, day = 1e9 } = times; // it lifts with the dawn, if there is one
  const veil =
    Math.min(0.38, b.clock) * (1 - span(after, 0, 0.5)) * (dawn > b.clock ? 1 : 1 - span(b.clock, dawn, day));
  if (veil > 0) cover(`rgba(3,2,8,${veil})`);
  BOSS_VIEWS[b.tier].finale?.(b, b.clock, times);
}

/** Puffs of dust spreading on the ground; k from 0 to 1 */
function drawDust(x: number, y: number, k: number, wide = 26, color = '#a89a88') {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const far = ((i * 7) % 16) / 16;
    const size = Math.round((2 + ((i * 11) % 4)) * (1 - k)) + 1;
    box(
      color,
      Math.round(x + side * (4 + far * wide) * (0.4 + k)),
      Math.round(y - size - (0.35 + k) * ((i * 5) % 11)),
      size,
      size,
    );
  }
}

const dissolveCells = new WeakMap<Sprite, { x: number; y: number; when: number }[]>();
const CELL = 3;

/** The filled squares of a drawing, each with the moment it breaks off: the bottom ones first */
function cellsOf(sprite: Sprite) {
  const made = dissolveCells.get(sprite);
  if (made) return made;
  const { width, height } = sprite;
  const { data } = penOf(sprite).getImageData(0, 0, width, height);
  const random = randomFrom(77);
  const cells = [];
  for (let y = 0; y < height; y += CELL) {
    for (let x = 0; x < width; x += CELL) {
      const when = random() * 0.45 + (1 - y / height) * 0.35;
      const middle = (Math.min(height - 1, y + 1) * width + Math.min(width - 1, x + 1)) * 4 + 3;
      if (data[middle] || data[(y * width + x) * 4 + 3]) cells.push({ x, y, when });
    }
  }
  dissolveCells.set(sprite, cells);
  return cells;
}

/** The drawing flakes away from the bottom into rising sparks; colors: from the brightest to the dullest */
function drawDissolve(sprite: Sprite, left: number, top: number, k: number, colors: Ramp) {
  const [ox, oy] = [Math.round(left), Math.round(top)];
  for (const { x, y, when } of cellsOf(sprite)) {
    const gone = k - when;
    if (gone < 0) g.drawImage(sprite, x, y, CELL, CELL, ox + x, oy + y, CELL, CELL);
    else if (gone < 0.2)
      box(
        colors[Math.min(colors.length - 1, Math.floor((gone / 0.2) * colors.length))],
        ox + x + Math.round(Math.sin(y + gone * 30) * 2),
        oy + y - Math.round(gone * 130),
        2,
        2,
      );
  }
}
