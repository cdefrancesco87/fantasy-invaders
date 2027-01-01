"use strict";
// The window around the playfield on wide screens: a slender carved frame, the same in every scene.
// The field is seen through it, the scene at its sides stays in the shade. When it is there: fit, in js/core/screen.js
const SIDE_SHADE = 'rgba(6,5,14,.62)';
// Ebony between two threads of gold, a golden knot at each corner (Claudio, 2026-12-27)
// The moulding, from the field outwards
const WINDOW_RINGS = ['#120a10', '#ffb84a', '#120a10', '#2b1d2c', '#3f2b3e', '#120a10', '#d8932e', '#120a10'];
// ink, gold from dark to light, ebony
const WINDOW_TONES = {
    k: '#120a10',
    d: '#8a4a1c',
    g: '#d8932e',
    h: '#ffd98a',
    e: '#3f2b3e',
};
const WINDOW_CORNER = [
    '.....kk.....',
    '....khgk....',
    '...khggdk...',
    '..khgkkgdk..',
    '.khgkeekgdk.',
    'khgkehgekgdk',
    'kggkegdekgdk',
    '.kggkeekgdk.',
    '..kggkkgdk..',
    '...kggddk...',
    '....kgdk....',
    '.....kk.....',
];
const WINDOW_STUD = [
    '...kk...',
    '..khdk..',
    '.khggdk.',
    'khggggdk',
    'kgggdddk',
    '.kggddk.',
    '..kgdk..',
    '...kk...',
];
/** A drawing in letters: one tone per letter */
function drawLetters(rows, x, y) {
    rows.forEach((row, dy) => [...row].forEach((c, dx) => WINDOW_TONES[c] && box(WINDOW_TONES[c], x + dx, y + dy, 1, 1)));
}
/** A quarter of the window, top left; side: units outside the field */
function drawQuarter(side) {
    WINDOW_RINGS.forEach((color, i) => {
        const [x, y] = [side - 1 - i, SILL - 1 - i];
        box(color, x, y, W / 2 + i + 1, 1);
        box(color, x, y, 1, H / 2 + i + 1);
    });
    drawLetters(WINDOW_CORNER, side - 10, 0);
}
let windowArt = null;
let edges = null; // first and last row of the field
function paintWindow() {
    const [w, h, side] = [view.width, H + SILL * 2, -view.left];
    return offscreen(w, h, () => {
        for (const [sx, sy] of [
            [1, 1],
            [-1, 1],
            [1, -1],
            [-1, -1],
        ])
            at(sx < 0 ? w : 0, sy < 0 ? h : 0, sx, sy, () => drawQuarter(side));
        for (const x of [side - POST, side + W])
            drawLetters(WINDOW_STUD, x, h / 2 - 4);
    });
}
/** Drawn over everything, and still: when the scene shakes, the window does not */
function drawWindow() {
    if (!view.sill)
        return;
    startFrame();
    // the scene ends where the field does: its edges carry on up to those of the screen. They go through a canvas of their
    // own, two rows tall: drawn straight onto itself, the big one would be copied whole, twice at every frame
    const [wide, strip] = [canvas.width, SILL * pixels];
    edges ??= document.createElement('canvas');
    if (edges.width !== wide)
        Object.assign(edges, { width: wide, height: 2 });
    const pen = edges.getContext('2d');
    pen.drawImage(canvas, 0, strip, wide, 1, 0, 0, wide, 1);
    pen.drawImage(canvas, 0, canvas.height - strip - 1, wide, 1, 0, 1, wide, 1);
    g.drawImage(edges, 0, 0, wide, 1, view.left, -SILL, view.width, SILL);
    g.drawImage(edges, 0, 1, wide, 1, view.left, H, view.width, SILL);
    const side = -view.left - POST;
    for (const x of [view.left, W + POST])
        box(SIDE_SHADE, x, -SILL, side, H + SILL * 2);
    if (windowArt?.width !== view.width)
        windowArt = paintWindow();
    g.drawImage(windowArt, view.left, -SILL);
}
