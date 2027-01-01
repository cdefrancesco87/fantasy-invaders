"use strict";
// The barricade: a slab of dry-stone wall covered in moss. Hits land on the part WALL_W wide and
// WALL_H high that starts at (WALL_ART_X, WALL_ART_Y); the moss on top and the tufts below only stick out.
const WALL_ART_W = 64;
const WALL_ART_H = 18;
const WALL_ART_X = 2;
const WALL_ART_Y = 4;
/** stone: from darkest to lightest; moss: shadow, base, light */
const WALL_LOOK = {
    stone: ['#474c62', '#626984', '#848da6', '#a4adc4', '#c8d0e0'],
    moss: ['#3f6b45', '#5f9c55', '#8fca72'],
};
/** The stones: [x, y, width, height, how light]. Wide slabs on top, smaller stones set back below */
const WALL_STONES = [
    [4, 9, 8, 5, 1],
    [12, 9, 11, 5, 2],
    [23, 9, 7, 5, 1],
    [30, 9, 12, 5, 1],
    [42, 9, 8, 5, 2],
    [50, 9, 10, 5, 1],
    [2, 4, 13, 5, 2],
    [15, 4, 9, 5, 1],
    [24, 4, 15, 5, 2],
    [39, 4, 8, 5, 1],
    [47, 4, 15, 5, 2],
];
const MOSS_LEFT = [
    '....GG...........',
    '..GGHHGG..GG.....',
    '.GHHGGHHGGHHGG.G.',
    'GGGGgGGGGgGGgGGGG',
    '.gG..gG.gg.g..gg.',
    '..g...g.....g....',
];
const MOSS_RIGHT = [
    '......GGG....',
    '.GG.GGHHHGG..',
    'GHHGHHGGGHHGG',
    'GgGGGgGGgGGgG',
    '.g.gG..g.gG..',
    '....g.....g..',
];
const MOSS_TUFT = ['.GHG.', 'GHGGG', '.g.g.'];
function drawBarrier(p, { stone, moss }) {
    const [ink, shade, , light, shine] = stone;
    for (const [x, y, w, h, tone] of WALL_STONES) {
        const [right, bottom] = [x + w - 1, y + h - 1];
        p.poly(`${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}`, [stone[tone]], 0, false);
        // light at the top left, shadow at the bottom right, dark joint on the right and below
        p.line(x, y, right - 1, y, tone > 1 ? shine : light);
        p.line(x, y + 1, x, bottom - 1, light);
        p.line(x + 1, bottom - 1, right - 1, bottom - 1, tone > 1 ? stone[1] : shade);
        p.line(right, y, right, bottom, ink);
        p.line(x, bottom, right, bottom, ink);
    }
    // cracks and chips
    p.map(29, 5, ['.#...', '..#..', '.##..'], { '#': ink });
    p.map(54, 5, ['...#', '..#.', '..#.'], { '#': ink });
    p.map(16, 11, ['#..', '.##'], { '#': ink });
    for (const [x, y] of [
        [35, 6],
        [10, 7],
        [45, 11],
        [33, 11],
    ])
        p.dot(x, y, shade);
    const green = { g: moss[0], G: moss[1], H: moss[2] };
    p.map(2, 1, MOSS_LEFT, green);
    p.map(46, 1, MOSS_RIGHT, green);
    p.map(32, 2, MOSS_TUFT, green);
    // grass at the foot
    p.map(5, 12, ['..G..', 'G.G.G', 'gGgGg'], green);
    p.map(52, 12, ['.G...', '.GG.G', 'gGgGg'], green);
}
const CHIPS = [8, 8, 10, 9, 11, 10, 9, 10, 11, 9, 8, 7]; // a cracked stone, column by column: the first row left
const RAGGED = [0, 1, 1, -1, 0, 2, 1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 0, 0]; // the edge of a hole, row by row
/** Rubs out what has worn away: the stones gone and the top of the cracked ones. sculpt then outlines the broken edges */
function wearDown(p, stones) {
    const width = WALL_W / stones.length;
    for (let y = 0; y < WALL_ART_H; y++) {
        for (let x = 0; x < WALL_ART_W; x++) {
            const at = clamp(x - WALL_ART_X + RAGGED[y], 0, WALL_W - 1);
            const left = stones[Math.floor(at / width)];
            if (left === 0 || (left === 1 && y < CHIPS[Math.floor(at % width)]))
                p.dot(x, y, null);
        }
    }
}
const wornWalls = new Map();
/** stones: the strength left in each, from left to right. Each state is painted only once */
function barrierArt(stones) {
    const worn = stones.map(Math.ceil);
    const key = worn.join('');
    if (!wornWalls.has(key))
        wornWalls.set(key, sculpt(WALL_ART_W, WALL_ART_H, (p) => {
            drawBarrier(p, WALL_LOOK);
            wearDown(p, worn);
        }));
    return wornWalls.get(key);
}
