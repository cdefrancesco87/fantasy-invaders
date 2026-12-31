// The horde monsters, one per row, pixel art on 30x28: gargoyle, undead, ghoul, widow, butcher

const CLOTH = ['#151318', '#26232c', '#3a3541', '#524b58', '#6d6572'];
const LEATHER = ['#1d100d', '#38201a', '#553024', '#754532', '#9a6244'];
const WOOD = ['#241208', '#44240f', '#6a3b18', '#8f5524', '#b57536'];
const GORE = ['#2a0508', '#4e0b10', '#7c141a', '#b0242a', '#e0484a'];
const HIDE = ['#150c22', '#2a1a40', '#45306a', '#624894', '#8a6cc0'];
const BONE = ['#3c3328', '#6e6250', '#a09276', '#cdc0a0', '#f0e6cc'];
const ROT = ['#111d10', '#22361a', '#3a5428', '#587838', '#7fa04c'];
const CHITIN = ['#140c1c', '#2a1e3a', '#46345c', '#66507e', '#8c74a4'];
const FLESH = ['#241416', '#45262a', '#6a3c40', '#905658', '#b87a74'];
const IRON = ['#181a22', '#323846', '#545e72', '#8490a6', '#c0cade'];

/** Winged gargoyle: torn wings, horns, fangs */
function drawBat(p: Pen, f: number) {
  const up = f ? 8 : -4;
  p.mirror(15, () => {
    p.poly(
      `13 11L2 ${5 + up}L0 ${17 + up * 0.5}L4 ${15 + up * 0.5}L5 ${21 + up * 0.3}L8 17L10 22L13 18`,
      HIDE,
      -0.12,
    );
    p.line(13, 11, 2, 5 + up, HIDE[4]);
    p.line(2, 5 + up, 5, 20 + up * 0.3, HIDE[0]);
    p.limb(12, 8, 1.6, 8, 2, 0.4, BONE);
    p.limb(13, 20, 1.2, 12, 26, 0.5, HIDE);
  });
  p.ball(15, 16, 5, 7, HIDE);
  p.ball(15, 10, 5, 4.6, HIDE);
  p.mirror(15, () => {
    p.line(11, 7, 14, 9, CHITIN[0]);
    p.dot(12.5, 9.5, '#ffb12a', 2);
    p.dot(13.5, 14, BONE[4]);
  });
  p.poly('11 12L19 12L17 17L13 17', GORE, -0.4);
  for (const x of [12, 14, 16, 18]) p.dot(x, 12.5, BONE[4]);
  for (const x of [13, 17]) p.dot(x, 15.5, BONE[3]);
}

/** Undead: split skull, lit sockets, rusty sword */
function drawSkeleton(p: Pen, f: number) {
  const sway = f ? 1.5 : -1.5;
  p.poly(
    '8 11L22 11L24 24L20 20L18 25L15 19L11 24L9 20L6 23',
    ['#170c14', '#2c1622', '#442232', '#5e3040'],
    0,
  );
  p.limb(13, 19, 1.2, 11 - sway, 26, 1, BONE);
  p.limb(17, 19, 1.2, 19 + sway, 26, 1, BONE);
  p.line(15, 11, 15, 20, BONE[2]);
  for (const y of [12, 14, 16]) p.mirror(15, () => p.line(15, y, 11, y + 1, BONE[3]));
  p.ball(15, 19, 3.4, 1.8, BONE);
  p.ball(15, 6, 5.4, 5, BONE);
  p.poly('12 9L18 9L17 13L13 13', BONE, -0.1);
  p.mirror(15, () => p.ball(12.8, 6.4, 1.8, 1.8, ['#05020a'], false));
  p.dot(12.5, 6.5, '#ff3b3b');
  p.dot(17.5, 6.5, '#ff3b3b');
  p.line(16, 1, 14, 4, BONE[0]);
  for (const x of [13.5, 15.5, 17]) p.dot(x, 11, '#05020a');
  p.limb(11, 11, 1.2, 6, 17 - sway, 1, BONE);
  p.limb(19, 11, 1.2, 24, 15 + sway, 1, BONE);
  p.limb(24, 16 + sway, 1, 27, 3 + sway, 0.9, IRON);
  p.line(22, 15 + sway, 27, 17 + sway, WOOD[2], 2);
  p.dot(26, 7 + sway, GORE[3]);
}

/** Hunched ghoul: long claws, drooling jaws, ribs showing */
function drawGhoul(p: Pen, f: number) {
  const step = f ? 2 : -2;
  p.limb(12, 19, 2.2, 9 + step, 26, 1.3, ROT);
  p.limb(18, 19, 2.2, 21 - step, 26, 1.3, ROT);
  p.ball(15, 13, 7, 6.5, ROT);
  p.mirror(15, () => {
    p.line(10, 15, 13, 16, ROT[0]);
    p.line(10, 17, 13, 18, ROT[0]);
    p.poly('11 6L2 2L7 9L11 10', ROT, 0.02);
    p.limb(9, 11, 2.2, 4, 18, 1.4, ROT);
    p.limb(4, 18, 1.4, 4 + step * 0.5, 22, 1.2, ROT);
    for (const x of [2, 4, 6]) p.line(x + step * 0.5, 22, x - 1 + step * 0.5, 26, BONE[3]);
  });
  p.ball(15, 9, 5.5, 5, ROT);
  p.mirror(15, () => {
    p.line(10, 6, 14, 8, ROT[0], 2);
    p.dot(12.5, 8.5, '#f6ff5a', 2);
  });
  p.poly('10 11L20 11L17 17L13 17', GORE, -0.5);
  for (const x of [11, 13, 16, 18]) p.line(x, 11.5, x + 0.5, 13, BONE[4]);
  p.line(13, 16, 17, 16, BONE[2]);
  p.line(16, 17, 16, 20, GORE[3]);
}

/** Black widow: hairy pointed legs, red hourglass, cluster of eyes */
function drawWidow(p: Pen, f: number) {
  p.mirror(15, (side) => {
    for (let i = 0; i < 4; i++) {
      const lift = (i + (f ^ Number(side > 0))) % 2 ? 2 : -1;
      const knee = [3 + i, 4 + i * 5 - lift];
      p.limb(12, 12 + i, 1.3, knee[0], knee[1], 1, CHITIN);
      p.limb(knee[0], knee[1], 1, 1 + i * 0.6, knee[1] + 8, 0.5, CHITIN);
      p.dot(knee[0], knee[1], CHITIN[4]);
    }
  });
  p.ball(15, 10, 7, 8, CHITIN);
  p.poly('12 6L18 6L15 10L18 14L12 14L15 10', GORE, 0.15);
  p.ball(15, 19, 5, 4.5, CHITIN);
  p.mirror(15, () => {
    p.dot(13, 18, '#ff3b3b', 2);
    p.dot(10.5, 17, '#ff3b3b');
    p.dot(14, 16, '#ff8a6a');
    p.limb(13, 22, 1.3, 12, 26, 0.4, BONE);
  });
  p.dot(12, 27, '#9aff3a');
}

/** Butcher: a hulk of stitched flesh, iron helmet and cleaver */
function drawButcher(p: Pen, f: number) {
  const step = f ? 1.5 : -1.5;
  p.limb(11, 20, 3, 10 + step, 26, 2.2, CLOTH);
  p.limb(19, 20, 3, 20 - step, 26, 2.2, CLOTH);
  p.ball(15, 15, 9, 8, FLESH);
  p.poly('11 14L19 14L21 23L9 23', LEATHER, -0.05);
  p.ball(13, 19, 1.6, 2, GORE, false);
  p.line(17, 9, 21, 17, FLESH[0]);
  for (const y of [11, 13, 15]) p.line(17 + (y - 11) / 2 - 1, y + 1, 17 + (y - 11) / 2 + 2, y, FLESH[4]);
  p.ball(15, 7, 5, 5, IRON);
  p.mirror(15, () => p.limb(11, 5, 1.6, 6, 1, 0.3, BONE));
  p.line(11, 7, 19, 7, '#05020a', 2);
  p.dot(12.5, 7.5, '#ff7a1e');
  p.dot(17.5, 7.5, '#ff7a1e');
  p.line(15, 8, 15, 11, IRON[0]);
  p.limb(7, 12, 3, 4, 20 + step, 2, FLESH);
  p.ball(4, 21 + step, 2.2, 2.2, FLESH);
  p.limb(23, 12, 3, 26, 17 - step, 2, FLESH);
  p.line(26, 17 - step, 27, 8 - step, WOOD[2], 2);
  p.poly(`23 ${1 - step + 1}L29 ${1 - step + 1}L29 ${11 - step}L23 ${9 - step}`, IRON, 0.1);
  p.line(23, 10 - step, 29, 12 - step, GORE[3]);
}

const MONSTERS = [drawBat, drawSkeleton, drawGhoul, drawWidow, drawButcher];
const monsterSprites = MONSTERS.map((look) => [0, 1].map((frame) => sculpt(30, 28, (p) => look(p, frame))));
/** The horde monsters' drawings by name (see waveRows); goblins.js adds its own */
const FOE_ART = Object.fromEntries(
  ['bat', 'skeleton', 'ghoul', 'widow', 'butcher'].map((name, i) => [name, monsterSprites[i]]),
);
/** Which drawing to use for the minions summoned by bosses */
const IMP_LOOKS: Record<'spider' | 'goblin', number> = { spider: 3, goblin: 5 };
