// Morvane's zone: skeleton warrior and archer, slime, spirit skull and black bat, pixel art on 30x28
// (chosen by Claudio on 2026-12-26). Archer and skull are the duel's ones, redrawn small.

(() => {
  const two = (look: (p: Pen, f: number) => void, options?: { s: number; ox: number; oy: number }) =>
    [0, 1].map((f) => sculpt(30, 28, (p) => look(p, f), options));
  const S = 0.63;
  const small = { s: S, ox: 15 - 18 * S, oy: 0.5 };

  // 1: skeleton warrior: same breed as the archers, rusty iron helmet, round shield and sword
  const RUST = ['#241610', '#44281a', '#6e4428', '#a06a3a'];
  const IRON = ['#1c2024', '#343c44', '#58646c', '#8c9aa0', '#d0dce0'];
  const warrior = two(
    (p: Pen, f) => {
      for (const side of [-1, 1]) {
        const foot = 18 + side * (4 + (f ? side * 2 : 0));
        p.limb(18 + side * 3, 29, 2.2, foot, 35, 1.9, OLD_BONE);
        p.limb(foot, 35, 1.9, foot, 40, 1.8, OLD_BONE);
        p.poly(
          `${foot - 3} 39L${foot + 3} 39L${foot + 3 + side * 2} 43L${foot - 3 + side * 2} 43`,
          IRON,
          -0.1,
        );
      }
      p.poly('11 18L25 18L27 32L22 29L19 34L15 29L9 32', RAG);
      p.poly('12 18L24 18L22 27L14 27', IRON, 0);
      p.line(18, 19, 18, 26, IRON[0], 2);
      for (const x of [11, 25]) p.ball(x, 19, 4, 3.4, RUST);
      p.ball(18, 11, 7, 6.5, OLD_BONE);
      p.line(15, 17, 21, 17, OLD_BONE[1], 2);
      for (const x of [15, 21]) {
        p.ball(x, 11.5, 2.2, 2.2, [HOLLOW], false);
        p.dot(x, 11.5, GHOST_FIRE[2], 2);
      }
      p.dot(18, 15, HOLLOW);
      p.poly('9 9L11 3L16 0L20 0L25 3L27 9L22 7L14 7', IRON, 0.1);
      p.line(9, 9, 27, 9, RUST[2], 2);
      p.line(18, 0, 18, 8, IRON[3], 2);
      // sword
      p.limb(25, 20, 1.6, 30, 27, 1.4, OLD_BONE);
      p.line(30, 25, 33, 6, IRON[3], 3);
      p.line(30, 24, 33, 7, IRON[4]);
      p.line(27, 25, 34, 27, RUST[3], 2);
      // shield
      const y = f ? 27 : 29;
      p.ball(7, y, 8.5, 9, RUST);
      p.ball(7, y, 6, 6.5, ['#1c1410', '#3a2a20', '#5a4030', '#80603e']);
      p.ball(7, y, 2.6, 2.6, IRON);
      for (const [x, dy] of [
        [7, -7],
        [7, 7],
        [1, 0],
        [13, 0],
      ])
        p.dot(x, y + dy, IRON[4]);
    },
    { s: S, ox: 15 - 19 * S, oy: 0.5 },
  );

  // 2: skeleton archer, the duel's one
  const archer = two((p: Pen, f) => boneArcher(p, { step: f }), small);

  // 4: graveyard slime: it has swallowed a skull, big eyes
  const GOO = ['#10301c', '#1e5630', '#2f8444', '#52b85a', '#b8f8a0'];
  const gooLook = (p: Pen, f: number) => {
    const w = f ? 1.5 : 0;
    const top = f ? 9 : 6;
    p.poly(
      `15 ${top}L${20 + w} ${top + 2}L${24 + w} ${top + 7}L${27 + w} 22L${28 + w} 25L${24 + w} 27L${6 - w} 27L${2 - w} 25L${3 - w} 22L${6 - w} ${top + 7}L${10 - w} ${top + 2}`,
      GOO,
      0,
    );
    p.ball(20, 22, 3, 2.8, OLD_BONE);
    p.dot(19, 22, HOLLOW);
    p.dot(21.5, 22, HOLLOW);
    p.line(6, 23, 11, 21, OLD_BONE[1], 2);
    p.mirror(15, () => {
      p.ball(11.5, top + 8, 2.6, 3, [HOLLOW], false);
      p.dot(11.5, top + 7.5, '#eaffd8', 2);
    });
    p.line(12, top + 13, 18, top + 13, GOO[0], 2);
    p.ball(9 - w, top + 4, 2, 1.4, [GOO[4]], false);
    p.dot(24 + w, f ? 12 : 9, GOO[3], 2);
  };
  const slime = two(gooLook);
  // the little slime: the same drawing, at half size
  const blob = two(gooLook, { s: 0.55, ox: 0, oy: 0 });

  // 5: black bat, red eyes
  const BLACK = ['#08070c', '#15131e', '#242133', '#3a3652', '#5c5880'];
  const bat = two((p: Pen, f) => {
    const t = f ? -7 : 4;
    p.mirror(15, () => {
      p.poly(
        `12 13L7 ${6 + t / 2}L0 ${8 + t}L1 ${17 + t * 0.6}L4 ${14 + t * 0.4}L6 ${19 + t * 0.3}L9 ${16}L12 20`,
        BLACK,
        0,
      );
      p.line(12, 13, 7, 6 + t / 2, BLACK[4]);
      p.line(7, 6 + t / 2, 0, 8 + t, BLACK[4]);
      p.line(7, 6 + t / 2, 4, 14 + t * 0.4, BLACK[3]);
      p.poly('10 9L8 0L14 6', BLACK, 0.1);
      p.line(10, 7, 9, 3, '#8a2a3a');
    });
    p.ball(15, 17, 4.6, 5.6, BLACK);
    p.ball(15, 11, 6, 5.4, BLACK);
    p.mirror(15, () => {
      p.line(10, 8, 14, 10, '#000000');
      p.dot(12.5, 10.5, '#ff3326', 2);
      p.dot(12, 10, '#ffd0c0');
    });
    p.line(12, 14, 18, 14, '#4c0f18', 2);
    for (const x of [12.5, 17.5]) p.line(x, 14, x, 16, '#fff6df');
    for (const x of [13, 17]) p.line(x, 22, x, 24, BLACK[4]);
  });
  // spirit skull: the one that shields Morvane, in its flame
  const skull = [0, 1].map((f) =>
    sculpt(
      30,
      28,
      (p) => {
        ghostFlame(p, 12, 23, 9, 21, 0, f * Math.PI);
        const drop = f ? 3 : 0;
        p.poly(
          `8 20L16 20L15 ${24 + drop}L13 ${26 + drop}L11 ${26 + drop}L9 ${24 + drop}`,
          OLD_BONE,
          0,
          false,
        );
        p.ball(12, 15, 7, 6, OLD_BONE, false);
        p.poly('5 16L19 16L16 22L8 22', OLD_BONE, 0, false);
        for (const side of [-1, 1]) {
          p.poly(
            `${12 + side * 1.4} 17L${12 + side * 6} 14L${12 + side * 6} 18L${12 + side * 3} 19.5`,
            [HOLLOW],
            0,
            false,
          );
          p.dot(12 + side * 3.5, 17, GHOST_FIRE[2], 2);
        }
        p.line(12, 19, 12, 20, HOLLOW);
        p.line(9, 22.5, 15, 22.5, HOLLOW, f ? 3 : 1);
        for (const x of [9.5, 11.5, 13.5]) p.dot(x, 22, OLD_BONE[3]);
      },
      { s: 0.92, ox: 4, oy: 0, ink: '#08210f' },
    ),
  );
  Object.assign(FOE_ART, { warrior, bowman: archer, slime, blob, spirit: skull, nightbat: bat });
})();
