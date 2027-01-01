"use strict";
// Kaelen, the Fallen Ranger: the figure of a ranger with a black hood, silver hair, red eyes,
// tattered cloak and a longbow instead of the crossbow. The axis is at x = 24
const KAE_W = 48;
const KAE_H = 56;
const KAE_FEET = 46; // row the feet rest on
const DUSK = {
    ...PAL,
    g: '#15111f', // hood in shadow
    G: '#2b2540',
    H: '#4d4470',
    h: '#6f7590', // hair
    J: '#c3c9dc',
    s: '#c9bfcf', // skin
    S: '#8d7f9c',
    e: '#ff2a2a', // eyes
    w: '#ffb08a',
    r: '#5a0f1c', // scarf
    R: '#a81e2c',
    d: '#17121c', // leather
    l: '#352a38',
    L: '#574557',
    y: '#b8c2d8', // silver buckle
    c: '#1a1828', // breeches
    C: '#302d46',
    n: '#3a4056', // burnished steel
    t: '#646d88',
    T: '#a4aec6',
};
// The figure, 20 columns: facing front, in profile facing right (legs apart, for the step), from behind
const FRONT = [
    '.......GGGGGG.......',
    '.....GGHHHGGGGG.....',
    '....GHHHGGGGGGGg....',
    '...GHHGGGGGGGGGGg...',
    '...GHGGGGGGGGGGGg...',
    '..GHGGGggggggGGGGg..',
    '..GGGghJJhhhhhgGGg..',
    '..GGghJJhhhJJhhgGg..',
    '..GGghJhsshJhhhgGg..',
    '..GGghssssssshhgGg..',
    '..GGgswesssswesgGg..',
    '..gGgseessssseegGg..',
    '..gGgSsssssssSSggg..',
    '...ggrSssSSssSrgg...',
    '....rRRRRRRRRRRr....',
    '...nTtrRRRRRrrtTn...',
    '..nTTtlrRRrLLltttn..',
    '..GnnlLLlrlLLllnng..',
    '..GGsldLLLLLldlsgg..',
    '..GGSddlLLLLlddSgg..',
    '..Gg.ddddyyddddd.g..',
    '..Gg.llllllllll..g..',
    '..g..CCCcccCCCc..g..',
    '.....CCc....CCc.....',
    '.....CCc....CCc.....',
    '.....LLl....LLl.....',
    '.....lLl....lLl.....',
    '.....lLd....lLd.....',
    '....LLLd....LLLd....',
    '....dddd....dddd....',
];
const SIDE = [
    '.......GGGGG........',
    '.....GGHHHGGGG......',
    '....GHHHGGGGGGG.....',
    '...GHHGGGGGGGGGG....',
    '..GHHGGGGGGGGGGGG...',
    '..GHGGGGGgggggGGG...',
    '.GGGGGGGghJJJhhhG...',
    '.gGGGGGghJJJhhhh....',
    '.gGGGGGghhshhJh.....',
    '..gGGGGghssssshh....',
    '..gGGGGghssswes.....',
    '...gGGGghSsseess....',
    '...gGGGggSssssS.....',
    '....ggggrrSSSS......',
    '.....rrRRRRRRr......',
    '....gGrnTTtrrr......',
    '...gGGnTTTtlll......',
    '...gGGgnttnLLl......',
    '..gGGGgdlLLLLl......',
    '..gGGggddlLLll......',
    '.gGGgg.ddddyyd......',
    '.gGg...lllllll......',
];
const STAND = [
    '.......cCCCC........',
    '.......cCccCC.......',
    '......cCc..cCC......',
    '......lLl...lLL.....',
    '.....lLd.....lLL....',
    '.....lLd.....lLd....',
    '....lLLd.....lLLL...',
    '....dddd.....dddd...',
];
const PASS = [
    '........cCCC........',
    '........cCCC........',
    '........cCCC........',
    '........lLLL........',
    '........lLLd........',
    '.........lLd........',
    '.........lLLL.......',
    '.........dddd.......',
];
const BACK = [
    '.......GGGGGG.......',
    '.....GGHHHGGGGG.....',
    '....GHHHGGGGGGGg....',
    '...GHHGGGGGGGGGGg...',
    '...GHGGGGGgGGGGGg...',
    '..GHGGGGGGgGGGGGGg..',
    '..GHGGGGGGgGGGGGGg..',
    '..GGGGGGGGgGGGGGGg..',
    '..GGGGGGGGgGGGGGgg..',
    '..gGGGGGGGgGGGGGgg..',
    '..gGGGGGGGgGGGGggg..',
    '..ggGGGGGGGGGGgggg..',
    '...ggGGGGGGGGgggg...',
    '....gggGGGGggggg....',
    '.....rrggggggrr.....',
    '...nTtGGGGGGGGtnn...',
    '..nTTtGHGGGGGGgnnn..',
    '..nnnGHHGGGGGGggnn..',
    '...GGGHGGGGGGGgggg..',
    '...GGHGGGgGGGGgggg..',
    '...GGHGGGgGGGgGggg..',
    '..GGHGGGGgGGGgGGgg..',
    '..GGHGGggGGGggGGggg.',
    '..GGgGGggGGGggGgggg.',
    '.GGGgGgggGgggGGg.gg.',
    '.GG.gg.LLl.gg.LLl...',
    '.g.....lLl....lLl...',
    '.......lLd....lLd...',
    '......LLLd....LLLd..',
    '......dddd....dddd..',
];
const RAGS = ['#0d0a15', '#1c172a', '#2b2540'];
const YEW = { dark: '#3c1a1c', mid: '#7a3230', light: '#b85a44', string: '#e8e0c8' };
/** Eyes closed from fatigue */
const WEARY = FRONT.map((row, y) => y === 10 ? '..GGgsssssssssgGg..' : y === 11 ? '..gGgSeessssSeegGg..' : row);
/** The cloak behind the figure, with the torn hem; sway: how far the hem swings sideways */
function rags(p, sway = 0) {
    const x = (n) => n + sway;
    p.poly(`16 27L32 27L36 36L${x(38)} 47L${x(34)} 43L${x(32)} 49L${x(28)} 44L${x(24)} 48L${x(20)} 44L${x(16)} 49L${x(14)} 43L${x(10)} 47L12 36`, RAGS, 0, false);
}
/** Longbow held across, the belly toward up (-1 above, 1 below); pull: how taut the string is */
function longbow(p, y, up, pull) {
    p.mirror(24, () => {
        const bend = pull ? 9 : 6;
        p.line(24, y, 14, y - up * 1, YEW.dark, 3);
        p.line(14, y - up * 1, 5, y - up * bend, YEW.dark, 2);
        p.line(24, y, 14, y - up * 1, YEW.mid, 2);
        p.line(14, y - up * 1, 5, y - up * bend, YEW.mid);
        p.dot(5, y - up * (bend + 1), YEW.light, 2);
        p.line(5, y - up * bend, 24, y - up * (bend + pull), YEW.string);
    });
    p.line(22, y, 26, y, YEW.light, 2);
}
/** The nocked arrow; fire: the explosive one */
function nocked(p, from, to, fire) {
    const way = Math.sign(to - from);
    p.line(24, from, 24, to, '#8a5a2e', 2);
    p.dot(23, from, '#a81e2c', 2);
    p.dot(25, from, '#a81e2c', 2);
    const head = fire ? ['#ffd23f', '#ff8a1e'] : ['#e8f0ff', '#93a3bd'];
    p.poly(`20 ${to - way * 2}L28 ${to - way * 2}L24 ${to + way * 4}`, [head[1], head[0]], 0, false);
    if (fire)
        p.ball(24, to - way * 2, 3.5, 3.5, ['#d84a08', '#ff8a1e', '#ffe27a'], false);
}
const kaelenFront = (p, rows = FRONT, dip = 0) => {
    p.map(14, 16 + dip, rows.slice(0, 22), DUSK);
    p.map(14, 38, rows.slice(22), DUSK);
};
const KAELEN_POSES = {
    back(p) {
        rags(p);
        p.map(14, 16, BACK, DUSK);
        // the bow slung across the back
        p.line(12, 24, 17, 28, YEW.mid, 2);
        p.line(17, 28, 32, 41, YEW.dark, 2);
        p.line(32, 41, 35, 46, YEW.mid, 2);
        p.line(12, 24, 35, 46, YEW.string);
    },
    front(p) {
        rags(p);
        kaelenFront(p);
        // the bow standing next to him
        p.line(36, 16, 40, 24, YEW.mid, 2);
        p.line(40, 24, 40, 38, YEW.dark, 2);
        p.line(40, 38, 36, 46, YEW.mid, 2);
        p.line(36, 16, 36, 46, YEW.string);
        p.map(39, 31, ['ss', 'sS'], DUSK);
    },
    draw(p, fire) {
        rags(p);
        kaelenFront(p);
        longbow(p, 44, 1, 6);
        nocked(p, 30, 47, fire);
        p.map(23, 28, ['ss', 'SS'], DUSK);
        p.map(23, 42, ['ss', 'sS'], DUSK);
    },
    fire(p) {
        KAELEN_POSES.draw(p, true);
    },
    loose(p) {
        rags(p);
        kaelenFront(p);
        longbow(p, 44, 1, 0);
        p.map(23, 42, ['ss', 'sS'], DUSK);
        p.map(31, 28, ['ss', 'SS'], DUSK);
    },
    sky(p) {
        rags(p);
        kaelenFront(p);
        longbow(p, 12, -1, 5);
        nocked(p, 26, 8, false);
        p.map(23, 13, ['ss', 'sS'], DUSK);
    },
    skyLoose(p) {
        rags(p);
        kaelenFront(p);
        longbow(p, 12, -1, 0);
        p.map(23, 13, ['ss', 'sS'], DUSK);
    },
    tired(p) {
        rags(p);
        kaelenFront(p, WEARY, 3);
        // he leans on the bow
        p.line(37, 20, 40, 27, YEW.mid, 2);
        p.line(40, 27, 40, 40, YEW.dark, 2);
        p.line(40, 40, 37, 47, YEW.mid, 2);
        p.line(37, 20, 37, 47, YEW.string);
        p.map(36, 32, ['ssss', '.sSs'], DUSK);
    },
};
/** The eyes, red before, turn back into the ranger's; and the skin gets its colour back */
const REDEEMED = { ...DUSK, s: '#e4c0a4', S: '#b08070', e: PAL.e, w: PAL.w };
const DIMMED = { ...DUSK, e: '#3a2030', w: '#4a2c3c' };
/** Kneeling, the cloak gathered around; bow: how low the head bends */
function kneeling(p, colors, bow = 0) {
    p.poly('16 37L32 37L35 42L37 48L33 46L29 48L24 46L19 48L15 46L11 48L13 42', RAGS, 0, false);
    p.map(14, 42, ['..g..CCCcccCCCc..g..', '...CCCCcc..CCCCcc...', '...CCCCCc..CCCCCc...', '...LLCCcc..LLCCcc...'], DUSK);
    p.map(14, 36, FRONT.slice(14, 20), DUSK);
    // the hands lying limp on the knees
    p.map(17, 41, ['ss', 'sS'], colors);
    p.map(29, 41, ['ss', 'sS'], colors);
    p.map(14, 22 + bow, (bow ? WEARY : FRONT).slice(0, 14), colors);
}
Object.assign(KAELEN_POSES, {
    kneel: (p) => kneeling(p, DUSK),
    kneelHollow: (p) => kneeling(p, DIMMED),
    kneelHuman: (p) => kneeling(p, REDEEMED),
    kneelBow: (p) => kneeling(p, REDEEMED, 4),
    // without the bow, staggering
    reel: (p) => {
        rags(p, 1);
        kaelenFront(p, WEARY, 2);
    },
});
/** Half a broken bow, with the string hanging */
const HALF_BOW = sculpt(16, 18, (p) => {
    p.line(3, 2, 8, 8, YEW.mid, 2);
    p.line(8, 8, 9, 14, YEW.dark, 2);
    p.dot(10, 15, YEW.light, 2);
    p.line(3, 2, 5, 12, YEW.string);
});
/** In profile facing right, bow in hand in front of him; fast: running, bent forward with the cloak in the wind */
function kaelenSide(p, step, fast) {
    const lean = fast ? 2 : 0;
    const tail = fast ? 2 : 9;
    p.poly(`20 28L15 28L${tail} ${fast ? 33 : 45}L${tail + 4} ${fast ? 36 : 43}L${tail + 1} ${fast ? 41 : 49}L${tail + 7} ${fast ? 40 : 44}L${tail + 9} ${fast ? 45 : 49}L21 40`, RAGS, 0, false);
    p.map(15, 38, step ? PASS : STAND, DUSK);
    p.map(15 + lean, 16, SIDE, DUSK);
    p.map(22 + lean, 32, ['LLl', 'lLl.', '.lLL', '..dLL'], DUSK);
    const x = 35 + lean;
    p.line(x - 3, 21, x + 1, 28, YEW.mid, 2);
    p.line(x + 1, 28, x + 1, 42, YEW.dark, 2);
    p.line(x + 1, 42, x - 3, 49, YEW.mid, 2);
    p.line(x - 3, 21, x - 3, 49, YEW.string);
    p.line(26 + lean, 35, x, 35, DUSK.l, 2);
    p.map(x, 34, ['ss', 'sS'], DUSK);
}
const KAELEN_ART = {};
const kaelenLazy = (name, make) => lazyEntry(KAELEN_ART, name, make);
for (const [name, pose] of Object.entries(KAELEN_POSES))
    kaelenLazy(name, () => sculpt(KAE_W, KAE_H, (p) => pose(p)));
for (const [name, fast] of [
    ['walk', false],
    ['run', true],
]) {
    for (const step of [0, 1]) {
        kaelenLazy(`${name}R${step}`, () => sculpt(KAE_W, KAE_H, (p) => kaelenSide(p, step, fast)));
        kaelenLazy(`${name}L${step}`, () => sculpt(KAE_W, KAE_H, (p) => p.flipped(KAE_W / 2, () => kaelenSide(p, step, fast))));
    }
}
/** Black arrow in flight, at nine angles from fully left to fully right */
const DARK_ARROW_TILT = 0.2; // radians between one and the next
const DARK_ARROWS = Array.from({ length: 9 }, (_, i) => sculpt(21, 21, (p) => {
    const a = (i - 4) * DARK_ARROW_TILT;
    const to = (along, side = 0) => [
        10 + Math.sin(a) * along + Math.cos(a) * side,
        10 + Math.cos(a) * along - Math.sin(a) * side,
    ];
    p.line(...to(-7), ...to(5), '#a5794e');
    for (const side of [-2, 2])
        p.line(...to(-6), ...to(-9, side), '#e0364a');
    p.line(...to(-4), ...to(-7, 2), '#e0364a');
    p.line(...to(-4), ...to(-7, -2), '#e0364a');
    for (const side of [-2, 2])
        p.line(...to(4, side), ...to(8), '#dfe6f5');
    p.line(...to(4), ...to(8), '#ffffff');
}));
SHOT_LOOKS.arrow = {
    tilts: DARK_ARROWS,
    glow: 'rgba(255,70,60,.35)',
};
/** The explosive one: point down, the keg lit */
const DARK_BOLT = sculpt(20, 34, (p) => {
    p.line(9.5, 1, 9.5, 22, '#8a5a2e', 2);
    for (const side of [-1, 1])
        for (const y of [1, 4])
            p.line(10, y + 4, 10 + side * 4, y, '#e0364a', 2);
    p.ball(10, 21, 6, 6, ['#8f1d00', '#d84a08', '#ff8a1e', '#ffd23f'], false);
    p.poly('6 26L14 26L10 33', ['#93a3bd', '#e8f0ff'], 0, false);
    p.dot(8, 18, '#fff0a0', 2);
});
// ----- The rain: an archery target painted on the ground -----
const TARGET_STEPS = 4; // it tightens on the centre as the arrow gets nearer
const TARGET_W = 34;
const TARGET_H = 13;
/** By step, and by colour of the alarm: yellow, red */
const RAIN_TARGETS = Array.from({ length: TARGET_STEPS }, (_, step) => [0, 1].map((red) => lazy(() => sculpt(TARGET_W, TARGET_H, (p) => {
    const [cx, cy] = [TARGET_W / 2, TARGET_H / 2];
    const r = 14.5 - step;
    p.ball(cx, cy, r, 4.6, ['#e8dcc0'], false);
    p.ball(cx, cy, r - 3, 3.5, ['#c22a2a'], false);
    p.ball(cx, cy, r - 6.5, 2.4, ['#e8dcc0'], false);
    p.ball(cx, cy, 2.6, 1.3, [red ? ALARM_RED : ALARM_YELLOW], false);
}, { ink: '#0c0812' }))));
