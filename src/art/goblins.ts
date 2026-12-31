// Grizzak's zone: lair guard, cutthroat, slinger and the purple gargoyle, pixel art on 30x28
// (chosen by Claudio on 2026-12-26). The cutthroat is also Grizzak's minion.

(() => {
  const SKIN = ['#182610', '#30501f', '#4f7c2e', '#72aa40', '#a8da60'];
  const HIDE_B = ['#1d100d', '#38201a', '#59341f', '#7e4e2b', '#a9743c'];
  const RED = ['#2a060d', '#4c0b16', '#7c1f2b', '#a82c34', '#d8504a'];
  const TIN = ['#20232e', '#3b4152', '#5d667c', '#8b95ab', '#cfd8e8'];
  const OAK = ['#241208', '#44240f', '#6e3d19', '#965a27', '#c0813c'];
  const MOSS = ['#141a10', '#28341c', '#3f5028', '#596c36', '#7c9048'];
  const INK = '#1c0f18',
    GOLD = '#f0c040',
    STEEL_L = '#eef4ff',
    TOOTH = '#fff6df';

  /** Big head, long ears, marked yellow eyes. cy: centre of the face */
  function head(p: Pen, cy: number, { mouth = 'grin' } = {}) {
    p.mirror(15, () => {
      p.poly(`10 ${cy - 2}L4 ${cy - 4}L1 ${cy - 6}L2 ${cy - 2}L5 ${cy + 1}L9 ${cy + 3}`, SKIN, 0);
      p.line(3, cy - 4, 8, cy, '#8a3a34');
    });
    p.poly(
      `9 ${cy - 4}L21 ${cy - 4}L22 ${cy + 1}L19 ${cy + 5}L15 ${cy + 7}L11 ${cy + 5}L8 ${cy + 1}`,
      SKIN,
      0,
    );
    // eyes: yellow-white, pupil, brow lowered toward the nose
    p.mirror(15, () => {
      p.map(10, cy - 2, ['yyy.', 'ywoy', '.yy.'], { y: '#ffd834', w: TOOTH, o: INK });
      p.line(9, cy - 4, 13, cy - 2, SKIN[0]);
    });
    p.poly(`14 ${cy}L16 ${cy}L17 ${cy + 3}L15 ${cy + 4}L13 ${cy + 3}`, SKIN, 0.2);
    if (mouth === 'grin') {
      p.line(11, cy + 4, 19, cy + 4, '#4c0f18', 2);
      for (const x of [11.5, 18.5]) p.line(x, cy + 3, x, cy + 4, TOOTH);
      p.dot(14, cy + 5, TOOTH);
      p.dot(16, cy + 5, TOOTH);
    } else {
      p.ball(15, cy + 4.8, 2.6, 1.6, ['#4c0f18'], false);
      p.dot(13, cy + 4, TOOTH);
      p.dot(17, cy + 4, TOOTH);
    }
  }

  /** Short legs and big feet: f alternates the raised foot */
  function legs(p: Pen, f: number, ramp = HIDE_B) {
    for (const side of [-1, 1]) {
      const up = side < 0 === !f ? 1 : 0;
      p.limb(15 + side * 2.5, 21, 2, 15 + side * 4, 24 - up, 1.6, ramp);
      p.poly(
        `${15 + side * 2} ${24 - up}L${15 + side * 6} ${24 - up}L${15 + side * 7} ${27 - up}L${15 + side * 2} ${27 - up}`,
        OAK,
        -0.2,
      );
    }
  }

  const two = (look: (p: Pen, f: number) => void) => [0, 1].map((f) => sculpt(30, 28, (p) => look(p, f)));

  // up: the shield raised in front of the snout, only the helmet and the eyes show
  const guardLook = (up: boolean) =>
    two((p: Pen, f) => {
      // tin helmet, big shield in front, spiked club
      const b = f ? 1 : 0;
      legs(p, f);
      p.poly('9 17L21 17L22 23L8 23', RED, -0.1);
      head(p, 11 + b);
      // bowl helmet, with brim, nasal and studs
      p.poly(`9 ${7 + b}L10 ${3 + b}L13 ${1 + b}L17 ${1 + b}L20 ${3 + b}L21 ${7 + b}`, TIN, 0);
      p.line(7, 7 + b, 23, 7 + b, TIN[3], 2);
      p.line(8, 8 + b, 22, 8 + b, TIN[1]);
      p.line(15, 1 + b, 15, 6 + b, TIN[4]);
      p.dot(11, 5 + b, TIN[4]);
      p.dot(19, 5 + b, TIN[4]);
      // club
      p.limb(21, 18, 1.6, 25, 18 - b, 1.4, SKIN);
      p.line(25, 20 - b, 26, 10 - b, OAK[3], 2);
      p.ball(26.5, 9 - b, 2.6, 3.4, OAK);
      for (const [x, y] of [
        [23, 7],
        [29, 8],
        [27, 5],
        [24, 11],
      ])
        p.dot(x, y - b, TIN[4]);
      // shield: iron rim, planks, boss; raised it moves to the centre, with two hands below
      const [cx, cy] = up ? [15, 18 + b] : [8, 21 - b];
      const grow = up ? 1.3 : 1;
      p.ball(cx, cy, 7 * grow, 6.8 * grow, TIN);
      p.ball(cx, cy, 5.6 * grow, 5.4 * grow, OAK);
      for (const dx of [-2, 2]) p.line(cx + dx * grow, cy - 5 * grow, cx + dx * grow, cy + 5 * grow, OAK[1]);
      p.ball(cx, cy, 2 * grow, 2 * grow, TIN);
      p.dot(cx - 1, cy - 1, TIN[4]);
      if (up) for (const dx of [-9, 9]) p.ball(cx + dx, cy + 1, 1.8, 1.8, SKIN);
      else p.limb(13, 19, 1.4, 13, 21 - b, 1.3, SKIN);
    });

  const guard = guardLook(false);
  const guardup = guardLook(true);

  const cutthroat = two((p: Pen, f) => {
    // knotted bandana, vest, two daggers at the ready
    const b = f ? 1 : 0;
    legs(p, f);
    p.poly('10 16L20 16L21 23L9 23', HIDE_B, 0);
    p.poly('13 16L17 16L15 21', SKIN, 0);
    p.line(9, 21, 21, 21, GOLD);
    p.dot(15, 21, STEEL_L, 2);
    p.mirror(15, (side) => {
      const h = 18 - (side > 0 ? b : 1 - b);
      p.limb(10, 17, 1.8, 6, h, 1.4, SKIN);
      p.poly(
        `7 ${h - 1}L7 ${h - 8}L5 ${h - 12}L1 ${h - 14}L2 ${h - 9}L3 ${h - 1}`,
        ['#5d667c', '#93a3bd', '#cfd8e8'],
        0,
      );
      p.line(3, h - 11, 5, h - 3, STEEL_L);
      p.line(2, h - 1, 9, h - 1, GOLD, 2);
      p.ball(5.5, h, 1.8, 1.8, SKIN);
    });
    head(p, 11 + b);
    p.poly(`8 ${7 + b}L9 ${4 + b}L12 ${2 + b}L18 ${2 + b}L21 ${4 + b}L22 ${7 + b}`, RED, 0.1);
    p.line(8, 7 + b, 22, 7 + b, RED[1]);
    p.poly(`21 ${5 + b}L27 ${5 + 2 * b}L29 ${9 + b}L25 ${8 + b}L22 ${8 + b}`, RED, 0);
    p.dot(12, 4 + b, RED[4]);
    p.dot(17, 3.5 + b, RED[4]);
  });

  const slinger = two((p: Pen, f) => {
    // leather cap, moss cape, whirling sling
    const b = f ? 1 : 0;
    legs(p, f);
    p.poly('10 16L20 16L21 23L9 23', OAK, -0.15);
    p.line(10, 17, 20, 23, HIDE_B[0], 2);
    p.ball(21, 21, 3.4, 3.2, HIDE_B);
    p.dot(20, 19, '#aea59a', 2);
    p.dot(23, 20, '#837c78', 2);
    p.poly('8 16L22 16L23 20L19 19L17 21L13 19L11 21L7 20', MOSS, 0.1);
    // right arm on the hip
    p.limb(20, 18, 1.7, 24, 18 + b, 1.4, SKIN);
    head(p, 12 + b, { mouth: 'open' });
    p.poly(`9 ${9 + b}L10 ${5 + b}L14 ${3 + b}L19 ${4 + b}L23 ${2 + b}L21 ${9 + b}`, MOSS, 0.1);
    p.line(9, 8 + b, 21, 8 + b, HIDE_B[3]);
    p.dot(15, 8 + b, GOLD, 2);
    // raised arm and sling: trail and stone spin above the head
    p.limb(9, 17, 1.8, 4, 12, 1.4, SKIN);
    const [sx, sy] = f ? [2, 3] : [11, 1.5];
    p.line(4, 11, sx, sy, '#d8c8a0');
    if (f) {
      p.line(5, 1, 9, 0, '#8a86a0');
      p.line(10, 0, 12, 1, '#8a86a0');
    } else {
      p.line(2, 4, 4, 2, '#8a86a0');
      p.line(5, 1, 7, 0, '#8a86a0');
    }
    p.ball(sx, sy, 2.2, 2, ['#3a373c', '#837c78', '#c4bcae']);
    p.ball(4, 12, 1.8, 1.8, SKIN);
  });
  const HORN = ['#3c3328', '#6e6250', '#a09276', '#cdc0a0', '#f0e6cc'];
  const PURP = ['#150c22', '#2a1a40', '#45306a', '#624894', '#9a74cc'];
  const DUSK = ['#1a0a10', '#3a1420', '#62222c', '#8e363a', '#bc5a50'];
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
  const eyes = (p: Pen, y: number, col: string) =>
    p.mirror(15, () => {
      p.map(11, y, ['cc.', '.cw'], { c: col, w: TOOTH });
      p.line(10, y - 2, 14, y, INK);
    });
  const fangs = (p: Pen, y: number) => {
    p.line(12, y, 18, y, '#4c0f18', 2);
    for (const x of [12.5, 17.5]) p.line(x, y, x, y + 1, TOOTH);
  };

  /** Purple gargoyle: big head, pointed ears, fingered wings, tail */
  const gargoyle = two((p: Pen, f) => {
    const b = f ? 1 : 0;
    p.mirror(15, () => {
      wing(p, f, PURP, HORN);
      p.limb(13, 20 + b, 1.6, 12, 25 + b, 0.9, PURP);
      p.line(11, 26 + b, 13, 26 + b, HORN[3]);
    });
    p.limb(17, 21 + b, 1.3, 22, 24, 0.9, PURP);
    p.poly(`21 23L26 ${22 + b * 2}L23 26`, DUSK, 0.2);
    p.ball(15, 18 + b, 4.4, 5, PURP);
    p.ball(15, 19 + b, 2.4, 3, ['#8a6a5a', '#b8927a', '#dcb89a'], false);
    p.mirror(15, () => {
      p.poly(`11 ${8 + b}L7 ${1 + b}L13 ${6 + b}`, PURP, 0.15);
      p.limb(12, 7 + b, 1.3, 13, 2 + b, 0.5, HORN);
    });
    p.ball(15, 11 + b, 6, 5.2, PURP);
    eyes(p, 10 + b, '#ffb12a');
    p.dot(14.5, 12 + b, PURP[0]);
    p.dot(16, 12 + b, PURP[0]);
    fangs(p, 14 + b);
  });
  Object.assign(FOE_ART, { guard, guardup, cutthroat, slinger, gargoyle });
})();
