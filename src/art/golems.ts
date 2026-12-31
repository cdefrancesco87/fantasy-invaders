// Gorm's zone: guardian, brawler, crystal golem, living boulder and stone gargoyle, pixel art on 30x28
// (approved by Claudio on 2026-12-26). Stone, lichens and runes are the boss's.

(() => {
  const two = (look: (p: Pen, f: number) => void) => [0, 1].map((f) => sculpt(30, 28, (p) => look(p, f)));
  const HOLE = '#0a0b12';
  const AMBER = ['#6a2a08', '#c05a10', '#ffa02a', '#ffe6a0'];
  const CRYS = ['#2a1250', '#4a2490', '#7a48d0', '#b090ff', '#f0e4ff'];
  const eyes = (p: Pen, y: number, c: Ramp = RUNE_GLOW, dx = 3) => {
    for (const side of [-1, 1]) {
      p.poly(
        `${15 + side * dx - 2} ${y - 1}L${15 + side * dx + 2} ${y - 1}L${15 + side * dx + 2} ${y + 2}L${15 + side * dx - 2} ${y + 2}`,
        [HOLE],
        0,
        false,
      );
      p.dot(15 + side * dx, y + 0.5, c[1], 2);
      p.dot(15 + side * dx - 0.5, y, c[2]);
    }
  };
  const feet = (p: Pen, f: number) => {
    for (const side of [-1, 1]) {
      const up = side < 0 === !f ? 1 : 0;
      golemRock(p, 15 + side * 5, 24.5 - up, 8, 5.5, BASALT);
    }
  };
  const head = (p: Pen, y: number, c?: Ramp) => {
    golemRock(p, 15, y, 13, 10);
    p.poly(`9 ${y - 2}L14 ${y}L16 ${y}L21 ${y - 2}L21 ${y}L16 ${y + 1.5}L14 ${y + 1.5}L9 ${y}`, SLATE);
    eyes(p, y + 1, c);
  };

  // 1: the guardian: a slab of stone with the rune as a shield
  const guard = two((p: Pen, f) => {
    feet(p, f);
    golemRock(p, 15, 17, 17, 11);
    head(p, 8 + f);
    p.poly(`10 ${2 + f}L15 ${1 + f}L20 ${3 + f}L17 ${4 + f}L13 ${3 + f}`, LICHEN, 0);
    golemRock(p, 26, 18 - f, 7, 8);
    const y = 12 - f;
    p.poly(
      `2 ${y + 2}L5 ${y}L13 ${y}L15 ${y + 3}L14 ${y + 14}L9 ${y + 16}L2 ${y + 14}`,
      ['#22262f', '#40475a', '#666f88', '#929bb2', '#c4ccdc'],
      0,
    );
    p.line(8, y + 3, 8, y + 12, RUNE_GLOW[1], 2);
    p.line(8, y + 3, 11, y + 6, RUNE_GLOW[1]);
    p.line(8, y + 9, 5, y + 6, RUNE_GLOW[1]);
    p.dot(8, y + 7, RUNE_GLOW[2], 2);
  });
  // 2: the brawler: two huge fists, like Gorm
  const brawler = two((p: Pen, f) => {
    const b = f ? 1.5 : 0;
    feet(p, f);
    golemRock(p, 15, 16, 14, 12);
    head(p, 8 + f);
    p.line(15, 14, 15, 20, RUNE_GLOW[1], 2);
    p.dot(15, 16, RUNE_GLOW[2], 2);
    for (const side of [-1, 1]) {
      const k = side > 0 ? b : 1.5 - b;
      golemRock(p, 15 + side * 9, 12 - k, 9, 8);
      p.poly(
        `${15 + side * 7} ${7 - k}L${15 + side * 9} ${6 - k}L${15 + side * 12} ${8 - k}L${15 + side * 9} ${9 - k}`,
        LICHEN,
        0,
      );
      golemRock(p, 15 + side * 11, 21 - k * 1.5, 8.5, 9);
      for (const d of [-2, 0, 2])
        p.line(15 + side * 11 + d, 23 - k * 1.5, 15 + side * 11 + d, 25 - k * 1.5, SLATE[0]);
    }
  });
  // 3: crystal golem: amethysts on its back
  const crystal = two((p: Pen, f) => {
    const b = f ? 1 : 0;
    for (const [x, y, w, h] of [
      [6, 12, 4, 11],
      [24, 12, 4, 11],
      [10, 8, 4, 9],
      [20, 8, 4, 9],
      [15, 6, 5, 11],
    ]) {
      p.poly(
        `${x} ${y - h / 2 - b}L${x + w / 2} ${y - h / 4}L${x + w / 2} ${y + h / 2}L${x - w / 2} ${y + h / 2}L${x - w / 2} ${y - h / 4}`,
        CRYS,
        0.1,
      );
      p.line(x, y - h / 2 + 1 - b, x, y + 1, CRYS[4]);
    }
    feet(p, f);
    golemRock(p, 15, 18, 16, 10, BASALT);
    head(p, 13 + b, ['', '#d890ff', '#ffffff']);
    golemRock(p, 5, 20 - b, 6, 7, BASALT);
    golemRock(p, 25, 20 - (1 - b), 6, 7, BASALT);
  });
  // 4: the living boulder: round, cracks of embers, it rolls
  const boulder = two((p: Pen, f) => {
    const b = f ? 1 : 0;
    p.ball(15, 15 + b, 12, 11.5, SLATE);
    p.poly(`6 ${8 + b}L11 ${4 + b}L18 ${3 + b}L23 ${7 + b}L18 ${7 + b}L15 ${9 + b}L11 ${7 + b}`, LICHEN, 0);
    const crack = f ? AMBER[2] : AMBER[1];
    for (const [a, c, d, e] of [
      [4, 17, 8, 20],
      [8, 20, 7, 24],
      [26, 13, 22, 17],
      [22, 17, 24, 22],
      [15, 22, 15, 26],
    ])
      p.line(a, c + b, d, e + b, crack);
    eyes(p, 13 + b, AMBER, 4);
    p.poly(`9 ${19 + b}L21 ${19 + b}L19 ${23 + b}L11 ${23 + b}`, [HOLE], 0, false);
    for (const x of [11, 14, 17])
      p.poly(`${x} ${19 + b}L${x + 2} ${19 + b}L${x + 1} ${21 + b}`, SLATE.slice(2), 0, false);
    p.line(12, 22 + b, 18, 22 + b, AMBER[2]);
    golemRock(p, 4, 26, 4, 3, BASALT);
    golemRock(p, 26, 26 - b, 3, 3, BASALT);
  });
  // the stone gargoyle, on Gorm's cornices
  const STONE = ['#1c1d26', '#373a48', '#585d6e', '#7f8598', '#b0b6c6'];
  const HORN = ['#3c3328', '#6e6250', '#a09276', '#cdc0a0', '#f0e6cc'];
  const INK = '#1c0f18',
    TOOTH = '#fff6df';
  /** Membrane wing: arm, three fingers and scalloped edge */
  function wing(p: Pen, up: number, skin: Ramp, bone: Ramp) {
    const t = up ? -7 : 5;
    p.poly(
      `12 12L7 ${6 + t / 2}L1 ${7 + t}L1 ${15 + t * 0.6}L4 ${14 + t * 0.5}L5 ${19 + t * 0.4}L8 ${17 + t * 0.2}L10 21L13 18`,
      skin,
      -0.2,
    );
    p.line(12, 12, 7, 6 + t / 2, bone[3], 2);
    p.line(7, 6 + t / 2, 1, 7 + t, bone[3]);
    p.line(7, 6 + t / 2, 4, 14 + t * 0.5, bone[2]);
    p.line(7, 6 + t / 2, 8, 17 + t * 0.2, bone[2]);
    p.dot(7, 5 + t / 2, HORN[4]);
  }
  const stoneEyes = (p: Pen, y: number, col: string) =>
    p.mirror(15, () => {
      p.map(11, y, ['cc.', '.cw'], { c: col, w: TOOTH });
      p.line(10, y - 2, 14, y, INK);
    });
  const fangs = (p: Pen, y: number) => {
    p.line(12, y, 18, y, '#4c0f18', 2);
    for (const x of [12.5, 17.5]) p.line(x, y, x, y + 1, TOOTH);
  };

  // A: made of stone, as on the cornices: ram horns, claws, mossy cracks
  const stone = two((p: Pen, f) => {
    const b = f ? 1 : 0;
    p.mirror(15, () => {
      wing(p, f, STONE, STONE);
      p.limb(12, 19 + b, 2.6, 9, 23 + b, 1.8, STONE);
      for (const x of [7, 9, 11]) p.line(x, 24 + b, x, 26 + b, HORN[3]);
      p.limb(11, 16 + b, 1.8, 9, 20 + b, 1.4, STONE);
    });
    p.ball(15, 17 + b, 5, 5.5, STONE);
    p.line(13, 15 + b, 15, 18 + b, STONE[0]);
    p.line(15, 18 + b, 14, 21 + b, STONE[0]);
    p.dot(18, 20 + b, '#6f9440', 2);
    p.mirror(15, () => {
      p.limb(11, 6 + b, 2, 7, 4 + b, 1.6, HORN);
      p.limb(7, 4 + b, 1.6, 7, 8 + b, 0.7, HORN);
      p.poly(`10 ${9 + b}L6 ${11 + b}L10 ${13 + b}`, STONE, 0);
    });
    p.ball(15, 10 + b, 5.6, 5, STONE);
    stoneEyes(p, 9 + b, '#ffb12a');
    fangs(p, 13 + b);
    p.dot(20, 7 + b, '#6f9440');
  });
  Object.assign(FOE_ART, { slab: guard, brawler, crystal, boulder, stonegoyle: stone });
})();
