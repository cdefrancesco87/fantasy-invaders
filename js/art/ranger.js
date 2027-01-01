"use strict";
// The ranger, the Veteran chosen by Claudio: pointed hood, long worn cloak, red scarf, crossbow.
// Facing front when still, in profile when walking, from behind when shooting. The axis is at x = 20, the feet on row 43.
const PAL = {
    g: '#1f4a38', // green in shadow
    G: '#35754c', // green
    H: '#5fa563', // green in light
    h: '#6b3520', // hair
    J: '#a85a2c',
    s: '#f4c79c', // skin
    S: '#cf8d66',
    e: '#2a1830', // eyes
    w: '#ffffff',
    r: '#8e2430', // scarf
    R: '#cc3c3c',
    d: '#3c2018', // leather
    l: '#6e4128',
    L: '#a2683c',
    y: '#ecc24a', // gold
    c: '#34304a', // breeches
    C: '#534e72',
    n: '#59657f', // steel
    t: '#93a3bd',
    T: '#e2ecfa',
    k: '#5a3418', // wood
    K: '#a0662e',
    q: '#e8e0c8', // string
};
const CLOAK = ['#12302a', '#1f4a38', '#35754c', '#5fa563'];
const TAN = ['#2a1512', '#4c2a1c', '#7a492b', '#a8703f']; // light leather: jerkin and boots
const TAN_DARK = ['#1f1014', '#3c2018', '#5a3322'];
const BREECHES = ['#1c1a2c', '#34304a', '#4a4666', '#625e84'];
const LIMBS = ['#59657f', '#93a3bd', '#e2ecfa']; // the steel bow
const SCARF_LIGHT = '#ee6a55';
const FIGURE = { ...PAL, k: '#40200f', b: CLOAK[0], B: CLOAK[1], D: '#a86a50', U: SCARF_LIGHT };
const FACE = [
    'kJJhhhhJJk',
    'hJhsshJhhk',
    'hsssssshsk',
    'skksssskkS',
    'swessssweS',
    'seessssees',
    'SssssssssS',
    '.SssDDssS.',
];
const PROFILE = [
    '.BbbbbB..',
    'BkhhhJJh.',
    'bhJhssJh.',
    'bhssskks.',
    'bhssswes.',
    'bSssseess',
    'bSsssssS.',
    '.bSssDs..',
    '..bSSs...',
];
const SIDE_QUIVER = [
    '.R.R..',
    'RrRrR.',
    '.rRrR.',
    '.lLlLl',
    '..lLLl',
    '..yyyy',
    '...lLLl',
    '...dlLl',
    '....ddd',
];
function heroBoot(p, x, y, dir = 0) {
    p.poly(`${x - 2} ${y - 5}L${x + 2} ${y - 5}L${x + 2} ${y}L${x - 2} ${y}`, TAN, 0, false);
    p.line(x - 2, y - 5, x + 1, y - 5, TAN[3]);
    p.line(x - 2 - (dir < 0 ? 1 : 0), y - 1, x + 1 + (dir > 0 ? 1 : 0), y - 1, TAN_DARK[1]);
}
/** Loaded crossbow: (x, y) the end of the stock, (dx, dy) where it points */
function heroCrossbow(p, x, y, dx, dy, len) {
    const span = 6;
    const to = (along, side = 0) => [
        x + dx * along - dy * side,
        y + dy * along + dx * side,
    ];
    p.line(...to(0), ...to(len), PAL.k, 3);
    p.line(...to(0), ...to(len), PAL.K);
    p.line(...to(len - 7), ...to(len + 1), PAL.q);
    for (const s of [-1, 1]) {
        p.line(...to(len - 3.5, s * span), ...to(len - 7), PAL.q);
        p.line(...to(len), ...to(len - 1, s * span * 0.6), LIMBS[1], 2);
        p.line(...to(len - 1, s * span * 0.6), ...to(len - 3, s * span), LIMBS[1], 2);
        p.line(...to(len), ...to(len - 0.5, s * span * 0.6), LIMBS[2]);
    }
    p.dot(...to(len + 1), LIMBS[2], 2);
}
function drawRangerFront(p) {
    p.map(8, 18, ['.R.R.', 'RrRrR', '.rRrR', '.lLlL', '..lLl'], FIGURE);
    // cloak
    p.poly('14 25L26 25L30 33L31 41L28 39L26 42L17 40L14 42L12 39L9 41L10 33', CLOAK, 0, false);
    p.line(12, 30, 11, 38, CLOAK[3]);
    // legs
    p.poly('15 33L25 33L25 39L21 39L20 36L19 39L15 39', BREECHES, 0, false);
    p.line(20, 35, 20, 42, TAN_DARK[0]);
    heroBoot(p, 17, 44, -1);
    heroBoot(p, 23, 44, 1);
    // jerkin, bandolier, belt
    p.poly('14 25L26 25L25 34L26 37L14 37L15 34', TAN, 0, false);
    p.line(20, 34, 20, 36, TAN[0]);
    p.line(15, 27, 24, 33, TAN_DARK[1], 2);
    p.dot(18, 29, PAL.y);
    p.line(14, 34, 25, 34, TAN_DARK[1]);
    p.dot(19, 34, PAL.y);
    p.dot(20, 34, '#fff0a0');
    // arms
    p.limb(13.5, 27, 2.4, 11.5, 32, 2, CLOAK, false);
    p.limb(26.5, 27, 2.4, 28, 32, 2, CLOAK, false);
    // hood, then the face in its shadow
    p.poly('19 9L25 12L28 17L28 22L26 26L14 26L12 22L12 17L15 12', CLOAK, 0, false);
    p.poly('20 10L25 13L27 17L26.5 22L24 25L15 25L14.5 17L17 12.5', [CLOAK[2]], 0, false);
    p.poly('25 13L28 17L28 22L26 26L24 26L26 21L26 17', [CLOAK[1]], 0, false);
    p.poly('20 13.5L24.5 16L26 20L25 25L15 25L14 20L15.5 16', [CLOAK[0]], 0, false);
    p.map(15, 16, FACE, FIGURE);
    p.map(14, 24, ['.rRRRRRRRRr.', 'rRUURRRRRRrr', '.rrRRRRRrrr.'], FIGURE);
    p.line(20, 10, 20, 12, CLOAK[1]);
    p.map(14, 14, ['..bBBBBBBb..', '.bBkhhhhkBb.'], FIGURE);
    // crossbow upright at the side, the other hand free
    heroCrossbow(p, 32, 40, 0, -1, 17);
    p.map(29, 32, ['lLLl', 'ssS.', 'sSS.'], FIGURE);
    p.map(10, 32, ['lLl', 'ssS', '.sS'], FIGURE);
}
/** The four steps: where the feet rest [x, y], how far the body rises, how far the cloak goes back */
const STRIDE = [
    { near: [25, 44], far: [14, 43], rise: 0, sway: 0 },
    { near: [21, 44], far: [18, 42], rise: 1, sway: 1 },
    { near: [15, 43], far: [25, 44], rise: 0, sway: 2 },
    { near: [18, 42], far: [21, 44], rise: 1, sway: 1 },
];
function heroLeg(p, [foot, y], cloth, hide) {
    const knee = (19.5 + foot) / 2 + 1;
    p.limb(19.5, 34, 2.6, knee, 37, 2.2, cloth, false);
    p.limb(knee, 37.5, 2, foot, y - 2, 1.8, hide, false);
    p.poly(`${foot - 2} ${y - 3}L${foot + 2} ${y - 3}L${foot + 4} ${y - 1}L${foot + 4} ${y}L${foot - 2} ${y}`, hide, 0, false);
    p.line(foot - 2, y - 1, foot + 3, y - 1, TAN_DARK[0]);
}
/** Facing right */
function drawRangerSide(p, step) {
    const { near, far, rise, sway } = STRIDE[step];
    const y = (n) => n - rise;
    heroLeg(p, far, [BREECHES[0], BREECHES[0], BREECHES[1]], TAN_DARK);
    // cloak
    p.poly(`15 ${y(25)}L21 ${y(25)}L20 ${y(36)}L16 ${y(40)}L${12 - sway} ${y(38)}L${10 - sway} ${y(40)}L${6 - sway} ${y(37)}L11 ${y(31)}`, CLOAK, 0, false);
    heroLeg(p, near, BREECHES, TAN);
    // jerkin and belt
    p.poly(`16 ${y(25)}L24 ${y(25)}L24 ${y(33)}L25 ${y(36)}L15 ${y(36)}L16 ${y(32)}`, TAN, 0, false);
    p.line(16, y(34), 24, y(34), TAN_DARK[1]);
    p.dot(23, y(34), PAL.y);
    p.map(9, y(21), SIDE_QUIVER, FIGURE);
    // hood
    p.poly(`17 ${y(10)}L23 ${y(11)}L27 ${y(15)}L27 ${y(18)}L24 ${y(26)}L14 ${y(26)}L11 ${y(21)}L12 ${y(17)}L9 ${y(14)}L13 ${y(12)}`, CLOAK, 0, false);
    p.poly(`16 ${y(12)}L25 ${y(13)}L26 ${y(17)}L23 ${y(25)}L15 ${y(25)}L13 ${y(20)}L13 ${y(16)}`, [CLOAK[2]], 0, false);
    p.poly(`11 ${y(20)}L14 ${y(21)}L18 ${y(26)}L14 ${y(26)}`, [CLOAK[1]], 0, false);
    p.map(18, y(15), PROFILE, FIGURE);
    p.map(16, y(24), ['rRRRRRR.', 'rRRURRRr', '.rrrRRr.'], FIGURE);
    // crossbow levelled
    heroCrossbow(p, 19, y(31), 1, 0, 15);
    p.limb(18, y(28), 2.2, 20, y(32), 1.8, CLOAK, false);
    p.map(20, y(32), ['LLl', 'ssS'], FIGURE);
    p.map(26, y(32), ['ssS', 'sSS'], FIGURE);
}
/** twang: right after the shot the bolt is gone and the bow snaps forward */
function drawRangerAim(p, twang = 0) {
    if (!twang)
        p.map(18, 5, ['.TT.', 'TTTt', '.Kk.', '.Kk.', '.Kk.', '.Kk.'], PAL);
    const tip = 19 - twang * 2;
    p.mirror(20, () => {
        p.line(20, 14, 11, 15, LIMBS[0], 3);
        p.line(20, 14, 11, 14, LIMBS[1]);
        p.line(11, 15, 4, tip, LIMBS[0], 2);
        p.line(11, 14, 4, tip - 1, LIMBS[2]);
        p.line(4, tip + 1, 16, twang ? 18 : 22, PAL.q);
    });
    heroBoot(p, 17, 44);
    heroBoot(p, 23, 44);
    // elbows raised at the sides
    p.mirror(20, () => {
        p.limb(14, 27, 2.6, 9, 25, 2.1, CLOAK, false);
        p.limb(9, 25, 1.9, 12, 20, 1.6, TAN, false);
    });
    // cloak with its folds
    p.poly('14 24L26 24L29 31L31 41L28 39L26 42L17 40L14 42L12 39L9 41L11 31', CLOAK, 0, false);
    p.line(16, 30, 14, 38, CLOAK[1]);
    p.line(21, 31, 21, 39, CLOAK[1]);
    p.line(26, 30, 27, 38, CLOAK[0]);
    p.line(12, 30, 11, 37, CLOAK[3]);
    // hood
    p.poly('19 10L25 12L28 17L27 23L23 27L17 27L13 23L12 17L15 12', CLOAK, 0, false);
    p.poly('20 12L24 14L26 18L25 23L22 26L17 26L15 22L15 17L17 13', [CLOAK[2]], 0, false);
    p.poly('24 13L28 17L27 23L23 27L20 27L24 23L25.5 18', [CLOAK[1]], 0, false);
    p.line(20, 13, 20, 21, CLOAK[1]);
    p.line(15, 26, 24, 26, PAL.r);
    p.poly('17 25L23 25L21 30L20 31', CLOAK);
    // quiver
    p.poly('14 30L19 28L24 39L20 41', TAN, 0);
    p.line(16, 33, 20, 31, PAL.y);
    for (const [x, y] of [
        [14, 29],
        [16, 28],
        [18, 27],
    ]) {
        p.line(x, y, x - 1, y - 3, PAL.R);
        p.dot(x - 1, y - 4, SCARF_LIGHT);
    }
}
const hero = (draw, s = 1) => sculpt(40 * s, 46 * s, draw, { s });
const RANGER = hero(drawRangerFront);
/** [right, left][step] */
const RANGER_SIDE = [false, true].map((left) => STRIDE.map((_, step) => hero((p) => (left ? p.flipped(20, () => drawRangerSide(p, step)) : drawRangerSide(p, step)))));
/** [still, just fired] */
const RANGER_AIM = [0, 1].map((twang) => hero((p) => drawRangerAim(p, twang)));
const RANGER_BIG = hero(drawRangerFront, 2);
