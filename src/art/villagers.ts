// The villagers who celebrate the victory, facing us: same height, head and face as the ranger, so they belong to one world.
// The axis is at x = 20, the feet on row 43. Each has two drawings: arms half raised and arms up.

const VILLAGER_CLOTH = {
  blue: ['#1a2440', '#2c4470', '#46699c', '#7396c4'],
  red: ['#3e0f18', '#6e1c28', '#a03038', '#cc5a50'],
  ochre: ['#4a2c10', '#7c4e1a', '#b07a2c', '#d8a84c'],
  violet: ['#24163a', '#44285e', '#6a4088', '#9468b0'],
  moss: ['#1e2a18', '#384a26', '#5a7038', '#869a54'],
  linen: ['#5a4c40', '#8c7c68', '#c0b094', '#e8dcc0'],
};
const HAIR_TONES = {
  brown: ['#40200f', '#6b3520', '#a85a2c'],
  red: ['#5e1a10', '#9c3418', '#d8642c'],
  blond: ['#6e4410', '#b07c24', '#e8bc50'],
  black: ['#1c141e', '#34262f', '#5a4450'],
  grey: ['#5c5a66', '#9290a0', '#cac8d4'],
};
/** The ranger's face, laughing */
const LAUGH = [...FACE.slice(0, 6), 'SssssssssS', '.SsDMMDsS.', '..SsMMsS..'];

interface Villager {
  hair: keyof typeof HAIR_TONES;
  cloth: keyof typeof VILLAGER_CLOTH;
  hat?: 'straw' | 'cook' | 'feather' | 'scarf' | 'crown';
  apron?: string;
  beard?: boolean;
  braids?: boolean;
  dress?: boolean;
  child?: boolean;
  holds?: 'mug' | 'lute';
}

const VILLAGERS: readonly Villager[] = [
  { hair: 'red', cloth: 'linen', apron: TAN[2], beard: true, holds: 'mug' },
  { hair: 'black', cloth: 'blue', dress: true, apron: '#e8dcc0', braids: true },
  { hair: 'brown', cloth: 'violet', hat: 'feather', holds: 'lute' },
  { hair: 'grey', cloth: 'moss', hat: 'straw', beard: true, holds: 'mug' },
  { hair: 'blond', cloth: 'red', dress: true, hat: 'scarf' },
  { hair: 'brown', cloth: 'linen', hat: 'cook', apron: '#e8dcc0' },
  { hair: 'blond', cloth: 'blue', child: true },
  { hair: 'red', cloth: 'moss', child: true, hat: 'crown' },
];

const CHILD_DROP = 8; // how much lower a child's head is

function villagerHat(p: Pen, hat: Villager['hat'], y: (n: number) => number) {
  if (hat === 'straw') {
    p.poly(`14 ${y(16)}L16 ${y(10)}L24 ${y(10)}L26 ${y(16)}`, VILLAGER_CLOTH.ochre, 0, false);
    p.line(15, y(14), 25, y(14), PAL.r);
    p.poly(
      `8 ${y(17)}L13 ${y(15)}L27 ${y(15)}L32 ${y(17)}L28 ${y(18)}L12 ${y(18)}`,
      VILLAGER_CLOTH.ochre,
      0,
      false,
    );
  } else if (hat === 'cook') {
    p.ball(16, y(10), 4, 3.6, VILLAGER_CLOTH.linen, false);
    p.ball(24, y(10), 4, 3.6, VILLAGER_CLOTH.linen, false);
    p.ball(20, y(8), 4.6, 4, VILLAGER_CLOTH.linen, false);
    p.poly(`14 ${y(11)}L26 ${y(11)}L26 ${y(16)}L14 ${y(16)}`, VILLAGER_CLOTH.linen, 0, false);
  } else if (hat === 'feather') {
    p.poly(
      `11 ${y(16)}L15 ${y(10)}L24 ${y(10)}L30 ${y(15)}L27 ${y(17)}L13 ${y(17)}`,
      VILLAGER_CLOTH.violet,
      0,
      false,
    );
    p.line(13, y(15), 28, y(15), PAL.y);
    p.line(13, y(13), 8, y(6), PAL.R, 2);
    p.line(12, y(12), 8, y(7), SCARF_LIGHT);
  } else if (hat === 'scarf') {
    p.poly(`20 ${y(11)}L26 ${y(14)}L27 ${y(18)}L13 ${y(18)}L14 ${y(14)}`, VILLAGER_CLOTH.linen, 0, false);
    for (const [x, at] of [
      [17, 14],
      [22, 13],
      [20, 16],
      [24, 16],
    ])
      p.dot(x, y(at), PAL.R);
  } else if (hat === 'crown') {
    p.poly(
      `13 ${y(16)}L12 ${y(9)}L16 ${y(12)}L20 ${y(8)}L24 ${y(12)}L28 ${y(9)}L27 ${y(16)}`,
      SceneKit.T_GOLD,
      0,
      false,
    );
    p.dot(20, y(14), PAL.R, 2);
  }
}

function villagerLute(p: Pen, y: (n: number) => number, up: boolean) {
  const lift = up ? 1 : 0;
  p.line(24, y(31 - lift), 34, y(24 - lift), PAL.k, 2);
  p.line(33, y(25 - lift), 35, y(22 - lift), PAL.K, 2);
  p.ball(19, y(33 - lift), 6, 4.6, ['#5a3418', '#a0662e', '#d09450'], false);
  p.dot(19, y(33 - lift), PAL.k, 2);
  p.line(16, y(34 - lift), 33, y(24 - lift), PAL.q);
  p.dot(up ? 17 : 20, y(up ? 30 : 34), PAL.s, 2);
  p.dot(29, y(27 - lift), PAL.s, 2);
}

/** up: arms raised */
function drawVillager(
  p: Pen,
  { hair, cloth, hat, apron, beard, braids, dress, child, holds }: Villager,
  up: boolean,
) {
  const tones = VILLAGER_CLOTH[cloth];
  const [dark, mid, light] = HAIR_TONES[hair];
  const y = (n: number) => n + (child ? CHILD_DROP : 0);
  const skin = [PAL.S, PAL.s, PAL.s];
  // legs
  if (!dress) {
    p.poly(`15 ${y(32)}L25 ${y(32)}L25 39L21 39L20 37L19 39L15 39`, BREECHES, 0, false);
  }
  heroBoot(p, 17, 44, -1);
  heroBoot(p, 23, 44, 1);
  // body
  if (dress) p.poly('15 25L25 25L25 32L30 41L10 41L15 32', tones, 0, false);
  else p.poly(`14 ${y(25)}L26 ${y(25)}L26 ${y(35)}L14 ${y(35)}`, tones, 0, false);
  if (apron) p.poly(dress ? '17 31L23 31L25 40L15 40' : '16 28L24 28L25 38L15 38', [apron], 0, false);
  p.line(15, y(32), 25, y(32), TAN_DARK[1]);
  // head
  p.ball(20, y(19), 7, 7, [dark, mid, mid], false);
  const colors = { ...FIGURE, k: dark, h: mid, J: light, M: PAL.r, D: '#5e1a24' };
  p.map(15, y(16), LAUGH, colors);
  if (braids) {
    p.mirror(20, () => {
      p.limb(13, 21, 1.8, 11.5, 28, 1.5, [dark, mid, light], false);
      p.dot(11.5, 30, PAL.R, 2);
    });
  }
  if (beard) {
    p.poly(
      `14 ${y(21)}L16 ${y(23)}L24 ${y(23)}L26 ${y(21)}L25 ${y(27)}L20 ${y(30)}L15 ${y(27)}`,
      [dark, mid, light],
      0,
      false,
    );
    p.line(17, y(23), 22, y(23), '#5e1a24');
    p.line(18, y(24), 21, y(24), PAL.R);
  }
  if (!hat) {
    p.poly(
      `13 ${y(18)}L14 ${y(13)}L20 ${y(11)}L26 ${y(13)}L27 ${y(18)}L24 ${y(16)}L16 ${y(16)}`,
      [dark, mid, light],
      0,
      false,
    );
  }
  villagerHat(p, hat, y);
  if (holds === 'lute') return villagerLute(p, y, up);
  // arms
  const hand = up ? [8, 14] : [6, 20];
  const elbow = up ? [9, 22] : [8, 27];
  p.mirror(20, () => {
    p.limb(14, y(27), 2.4, elbow[0], y(elbow[1]), 2, tones, false);
    p.limb(elbow[0], y(elbow[1]), 1.9, hand[0], y(hand[1] + 2), 1.6, tones, false);
    p.ball(hand[0], y(hand[1]), 1.8, 1.8, skin, false);
  });
  if (holds !== 'mug') return;
  const [mx, my] = [40 - hand[0], y(hand[1])];
  p.poly(
    `${mx - 3} ${my - 6}L${mx + 2} ${my - 6}L${mx + 2} ${my}L${mx - 3} ${my}`,
    ['#5a3418', '#a0662e', '#c88a48'],
    0,
    false,
  );
  p.line(mx + 4, my - 4, mx + 4, my - 2, PAL.K);
  p.line(mx - 3, my - 7, mx + 2, my - 7, '#fff6df', 2);
}

const VILLAGER_TOP = 8; // room above the head for raised arms and hats

/** [who][0 arms half raised, 1 arms up], twice as big as in play, like RANGER_BIG; painted on first use */
const VILLAGER_ART = VILLAGERS.map((look) =>
  [false, true].map((up) =>
    lazy(() => sculpt(80, 92 + VILLAGER_TOP, (p) => drawVillager(p, look, up), { s: 2, oy: VILLAGER_TOP })),
  ),
);
