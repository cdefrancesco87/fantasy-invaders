"use strict";
// Kaelen's zone: squire, ashen wolf, crossbowman, burnt scarecrow and crow, pixel art on 30x28
// (approved by Claudio on 2026-12-26)
(() => {
    const INK = '#1c0f18', TOOTH = '#fff6df';
    const CAPE = ['#0c120c', '#182418', '#263626', '#3a5038', '#5a7452'];
    const LEATHER = ['#1d100d', '#38201a', '#59341f', '#7e4e2b', '#a9743c'];
    const IRON = ['#181a22', '#323846', '#545e72', '#8490a6', '#c0cade'];
    const ASH = ['#15121a', '#2c2832', '#46404c', '#66606c', '#948c96'];
    const OAK = ['#241208', '#44240f', '#6e3d19', '#965a27', '#c0813c'];
    const SKIN = ['#3a2420', '#6a4438', '#96685a', '#bc9080', '#dcb8a4'];
    const STRAW = ['#4a3808', '#7a5c14', '#aa8422', '#d4ac3c', '#f4d870'];
    const legs = (p, f, ramp = LEATHER) => {
        const s = f ? 1.5 : -1.5;
        p.limb(12, 20, 2.2, 11 + s, 26, 1.6, ramp);
        p.limb(18, 20, 2.2, 19 - s, 26, 1.6, ramp);
    };
    const hood = (p, y, ramp = CAPE) => {
        p.poly(`15 ${y - 8}L22 ${y - 2}L22 ${y + 5}L8 ${y + 5}L8 ${y - 2}`, ramp, 0.1);
        p.ball(15, y + 1, 4.2, 4.2, ['#030206'], false);
        p.mirror(15, () => p.dot(13, y, '#ff3b3b', 2));
    };
    // front row: deserter squire with his pavise
    const pavise = twoFrames((p, f) => {
        const b = f ? 1 : 0;
        legs(p, f);
        p.poly('8 12L22 12L23 22L7 22', LEATHER, 0);
        p.ball(15, 7 + b, 5.6, 5.4, IRON);
        p.line(8, 7 + b, 22, 7 + b, IRON[3], 2);
        p.line(11, 9 + b, 19, 9 + b, INK, 2);
        p.mirror(15, () => p.dot(13, 9 + b, '#ff3b3b'));
        p.line(25, 3, 25, 24, OAK[3], 2);
        p.poly('23 4L25 0L27 4', IRON, 0.2);
        p.ball(24.5, 15, 1.8, 1.8, SKIN);
        p.poly(`5 ${13 - b}L18 ${13 - b}L18 ${24 - b}L11.5 ${27 - b}L5 ${24 - b}`, OAK, 0);
        p.line(5, 13 - b, 18, 13 - b, IRON[3]);
        p.line(11.5, 14 - b, 11.5, 25 - b, IRON[2], 2);
        p.poly(`11.5 ${16 - b}L15 ${20 - b}L11.5 ${23 - b}L8 ${20 - b}`, CAPE, 0.2);
    });
    // deserter crossbowman
    const crossbow = twoFrames((p, f) => {
        const b = f ? 1 : 0;
        legs(p, f);
        p.poly('9 11L21 11L25 24L21 22L19 24L11 24L9 22L5 24', CAPE, 0);
        hood(p, 8 + b);
        p.line(6, 17 + b, 24, 17 + b, OAK[3], 2);
        p.line(6, 17 + b, 10, 14 + b, IRON[3]);
        p.line(24, 17 + b, 20, 14 + b, IRON[3]);
        p.line(10, 14 + b, 15, 19 + b, TOOTH);
        p.line(20, 14 + b, 15, 19 + b, TOOTH);
        p.line(15, 15 + b, 15, 23 + b, OAK[2], 3);
        p.dot(15, 24 + b, IRON[4], 2);
        p.ball(11, 17 + b, 1.8, 1.8, SKIN);
        p.ball(17, 20 + b, 1.8, 1.8, SKIN);
    });
    // wolf of the burnt fields, facing front, with embers on its back
    const wolf = twoFrames((p, f) => {
        const s = f ? 1.5 : -1.5;
        p.limb(8, 17, 2.4, 6 + s, 26, 1.6, ASH);
        p.limb(22, 17, 2.4, 24 - s, 26, 1.6, ASH);
        p.poly('5 12L9 6L12 9L15 5L18 9L21 6L25 12L23 20L7 20', ASH, -0.15);
        for (const [x, y] of [
            [9, 7],
            [15, 6],
            [21, 7],
        ]) {
            p.dot(x, y, '#ff7a1e', 2);
            p.dot(x, y - 1, '#ffd23f');
        }
        p.mirror(15, () => {
            p.poly('10 11L8 3L14 9', ASH, 0.15);
            p.line(10, 8, 9, 5, '#8a3a34');
        });
        p.ball(15, 15, 6.5, 6, ASH);
        p.mirror(15, () => {
            p.line(10, 11, 14, 14, INK);
            p.dot(12.5, 13.5, '#ffb12a', 2);
        });
        p.ball(15, 19, 3.6, 3.4, ASH);
        p.ball(15, 17.5, 1.8, 1.2, ['#08060a'], false);
        p.line(13, 21, 17, 21, '#4c0f18', 2);
        p.dot(12.5, 22, TOOTH);
        p.dot(17.5, 22, TOOTH);
        for (const x of [6 + s, 24 - s])
            p.line(x - 2, 26, x + 2, 26, ASH[4]);
    });
    // burnt scarecrow
    const scarecrow = twoFrames((p, f) => {
        const s = f ? 1 : -1;
        p.line(15, 18, 15, 27, OAK[2], 2);
        p.line(3, 13 + s, 27, 13 - s, OAK[3], 2);
        p.mirror(15, (side) => {
            const y = 13 + side * s;
            p.limb(12, 13, 2.4, 6, y, 1.6, ASH);
            for (const d of [-2, 0, 2])
                p.line(5, y, 2, y + d, STRAW[3]);
        });
        p.poly('10 11L20 11L22 22L19 19L17 23L14 19L11 23L8 21', ASH, 0);
        p.line(12, 17, 18, 17, STRAW[2]);
        p.dot(17, 20, '#ff7a1e', 2);
        p.ball(15, 8, 5, 4.8, ['#4a3420', '#6e5030', '#967448', '#bc9a66']);
        p.mirror(15, () => p.dot(13, 8, '#ff7a1e', 2));
        p.line(12, 11, 18, 11, INK);
        for (const x of [13, 15, 17])
            p.line(x, 10, x, 12, INK);
        p.poly('7 4L23 4L23 5L7 5', ASH, 0);
        p.poly('10 4L14 0L20 4', ASH, 0.1);
        for (const x of [8, 22])
            p.line(x, 5, x, 8, STRAW[3]);
    });
    // crow
    const crow = twoFrames((p, f) => {
        const t = f ? -7 : 5;
        const INKY = ['#0a0a12', '#181a28', '#282c42', '#3e4462', '#606a90'];
        p.mirror(15, () => {
            p.poly(`12 12L6 ${9 + t / 2}L0 ${11 + t}L3 ${13 + t * 0.8}L1 ${16 + t * 0.6}L6 ${16 + t * 0.4}L5 ${19 + t * 0.3}L12 19`, INKY, 0);
            p.line(12, 12, 6, 9 + t / 2, INKY[4]);
            p.line(13, 22, 12, 25, '#d89a1e');
        });
        p.poly('12 20L18 20L20 27L15 24L10 27', INKY, 0);
        p.ball(15, 17, 4.6, 5.4, INKY);
        p.ball(15, 10, 5, 4.6, INKY);
        p.mirror(15, () => {
            p.dot(12.5, 9, '#ff3b3b', 2);
            p.dot(12, 8.5, TOOTH);
        });
        p.poly('13 11L17 11L15 17', ['#7a5c14', '#d89a1e', '#ffd75a'], 0);
        p.line(15, 4, 17, 2, INKY[3]);
    });
    Object.assign(FOE_ART, { pavise, wolf, crossbow, scarecrow, crow });
})();
