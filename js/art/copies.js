"use strict";
// Mimeth's zone: its copies of the monsters of earlier zones, faded, with a blank face and hanging from a thread
// (approved by Claudio on 2026-12-26). If a monster's drawing changes, check that the blank face still lands on its face.
(() => {
    /** (x, y): the centre of the face; crack: the crack, in the colour of that zone's boss */
    const copy = (kind, x, y, rx, ry, crack) => [0, 1].map((f) => {
        const source = FOE_ART[kind][f];
        const string = sculpt(30, 28, (p) => p.line(x, 0, x, y, '#8d86a8'), { ink: '#2a2036' });
        const face = sculpt(30, 28, (p) => {
            p.ball(x, y, rx, ry, PORCELAIN);
            for (const s of [-1, 1])
                p.ball(x + s * rx * 0.45, y, 1.2, 1.6, ['#2a2036'], false);
            p.line(x + 1, y - ry + 1, x, y - ry + 3, crack);
            p.line(x, y - ry + 3, x + 2, y - ry + 4, crack);
        });
        return offscreen(30, 28, () => {
            g.drawImage(string, 0, 0);
            g.drawImage(faded(source, 0.5), 0, 0);
            g.drawImage(face, 0, 0);
        });
    });
    Object.assign(FOE_ART, {
        falsesquire: copy('squire', 16, 9, 5.5, 5.5, '#d02020'),
        falseguard: copy('guard', 15, 11, 6, 5, '#d8a800'),
        falsecrossbow: copy('crossbow', 15, 10, 5, 5.5, '#d02020'),
        falsewarrior: copy('warrior', 15, 8, 4.5, 4.5, '#3fd06a'),
        falsearmored: copy('armored', 15, 18, 5, 5.5, '#3fa01c'),
    });
})();
