"use strict";
// Vessara's zone: armoured spider, widow, venom spitter, wrapped one and cave bat, pixel art on 30x28
// (approved by Claudio on 2026-12-26)
(() => {
    const INK = '#1c0f18', TOOTH = '#fff6df';
    const SHELL = ['#1d100d', '#3a2014', '#5e361c', '#86542a', '#bc8440'];
    const BLACK = ['#120c1a', '#261c36', '#3e3056', '#5c4a7c', '#8a74ac'];
    const VENOM = ['#102012', '#22421c', '#38682a', '#56943a', '#9ad850'];
    const SILK = ['#4a4658', '#7a7690', '#aaa6bc', '#d4d2e0', '#f6f6ff'];
    const BAT = ['#141018', '#2a2230', '#42343e', '#5e4a52', '#866a6c'];
    const BONEZ = ['#3c3328', '#6e6250', '#a09276', '#cdc0a0', '#f0e6cc'];
    /** Four legs per side, high-kneed: f alternates the pairs */
    function legs(p, f, ramp, thick = 1.3, top = 13) {
        p.mirror(15, (side) => {
            for (let i = 0; i < 4; i++) {
                const lift = (i + (f ^ Number(side > 0))) % 2 ? 1.5 : 0;
                const kx = 2.5 + i * 0.8, ky = 5 + i * 4.5 - lift;
                p.limb(12, top + i * 1.5, thick, kx + 1.5, ky, thick * 0.8, ramp);
                p.limb(kx + 1.5, ky, thick * 0.8, 1.5 + i * 1.4, ky + 8 - lift, 0.5, ramp);
                p.dot(kx + 1.5, ky, ramp[4]);
            }
        });
    }
    const eyes = (p, y, col) => p.mirror(15, () => {
        p.dot(13, y, col, 2);
        p.dot(12.5, y - 0.5, TOOTH);
        p.dot(10.5, y - 1, col);
        p.dot(14.5, y - 2.5, col);
    });
    const fangs = (p, y, tip = TOOTH) => p.mirror(15, () => {
        p.limb(13, y, 1.4, 11.5, y + 3, 1, BLACK);
        p.line(11.5, y + 3, 12.5, y + 5, tip);
    });
    // front row: armoured spider, plated carapace and horn
    const armored = twoFrames((p, f) => {
        legs(p, f, SHELL, 1.8, 14);
        p.ball(15, 11, 9, 8.5, SHELL);
        p.line(15, 3, 15, 15, SHELL[0]);
        p.line(8, 8, 22, 8, SHELL[0]);
        p.line(7, 13, 23, 13, SHELL[0]);
        p.mirror(15, () => {
            p.dot(10, 5.5, SHELL[4], 2);
            p.dot(8.5, 10.5, SHELL[4]);
            p.poly('9 4L6 0L11 3', BONEZ, 0);
        });
        p.poly('13 4L15 0L17 4', BONEZ, 0);
        p.ball(15, 19, 6.5, 5, SHELL);
        p.line(9, 16, 21, 16, SHELL[3]);
        eyes(p, 19, '#ffb12a');
        fangs(p, 22);
    });
    // today's widow, refined: glossy abdomen with the hourglass
    const widow = twoFrames((p, f) => {
        legs(p, f, BLACK);
        p.ball(15, 9, 7.5, 8, BLACK);
        p.dot(11, 5, BLACK[4], 2);
        p.dot(10.5, 8, BLACK[4]);
        p.poly('12 5L18 5L15 9L18 13L12 13L15 9', ['#4e0b10', '#b0242a', '#ff5a52'], 0);
        p.ball(15, 19, 5.5, 4.8, BLACK);
        eyes(p, 19, '#ff3b3b');
        fangs(p, 22);
    });
    // venom spitter: green, pointed abdomen swollen with bubbles, dripping fangs
    const spitter = twoFrames((p, f) => {
        legs(p, f, VENOM, 1.1, 14);
        p.poly('15 0L20 5L22 11L18 15L12 15L8 11L10 5', VENOM, 0);
        for (const [x, y, r] of [
            [12, 7, 2],
            [18, 9, 2.4],
            [15, 4, 1.4],
        ]) {
            p.ball(x, y, r, r, ['#5a8a10', '#9ad828', '#e8ff80']);
        }
        p.ball(15, 18, 6, 5, VENOM);
        eyes(p, 17, '#e8ff40');
        fangs(p, 21, '#b8ff3a');
        p.dot(12.5, 27, '#b8ff3a');
        p.dot(17.5, f ? 27 : 26, '#b8ff3a');
    });
    // the wrapped one: a victim in the silk that still walks, a little spider on its shoulder
    const wrapped = twoFrames((p, f) => {
        const s = f ? 1 : -1;
        p.limb(12, 20, 2.2, 11 + s, 26, 1.6, SILK);
        p.limb(18, 20, 2.2, 19 - s, 26, 1.6, SILK);
        p.poly('9 12L21 12L20 22L10 22', SILK, 0);
        p.ball(15, 8, 5.6, 6, SILK);
        p.ball(13, 7.5, 2, 1.8, ['#05020a'], false);
        p.dot(12.5, 7.5, '#ff3b3b');
        p.ball(18, 8, 1.6, 2, BONEZ);
        p.dot(18, 8, '#05020a', 2);
        for (const [a, b, c, d] of [
            [10, 4, 20, 7],
            [9, 10, 21, 12],
            [10, 14, 20, 17],
            [20, 14, 10, 19],
            [11, 2, 18, 3],
        ])
            p.line(a, b, c, d, SILK[1]);
        p.limb(10, 14, 1.8, 5, 17 + s, 1.4, SILK);
        p.limb(20, 14, 1.8, 25, 15 - s, 1.4, SILK);
        p.line(5, 17 + s, 4, 27, SILK[3]);
        p.line(25, 15 - s, 27, 24, SILK[3]);
        p.ball(21, 10, 2.2, 2, BLACK);
        for (const x of [18, 24])
            p.line(21, 10, x, 8 + s, BLACK[1]);
        p.dot(20.5, 10, '#ff3b3b');
    });
    // cave bat: big ears, brown-grey wings
    const cavebat = twoFrames((p, f) => {
        const t = f ? -7 : 4;
        p.mirror(15, () => {
            p.poly(`12 13L7 ${7 + t / 2}L0 ${9 + t}L2 ${17 + t * 0.5}L5 ${15 + t * 0.4}L7 ${19 + t * 0.3}L10 ${17}L12 19`, BAT, -0.1);
            p.line(12, 13, 7, 7 + t / 2, BAT[4]);
            p.line(7, 7 + t / 2, 0, 9 + t, BAT[4]);
            p.line(7, 7 + t / 2, 5, 15 + t * 0.4, BAT[3]);
            p.poly('10 10L8 1L14 7', BAT, 0.1);
            p.line(10, 8, 9, 4, '#a85a62');
            p.line(13, 22, 12, 25, BONEZ[2]);
        });
        p.ball(15, 17, 4.4, 5.5, BAT);
        p.ball(15, 11, 5.6, 5, BAT);
        p.mirror(15, () => {
            p.dot(12.5, 10, '#ff5a3a', 2);
            p.dot(12, 9.5, TOOTH);
        });
        p.ball(15, 12.5, 1.4, 1, ['#a85a62'], false);
        p.line(13, 14.5, 17, 14.5, INK);
        p.dot(13, 15.5, TOOTH);
        p.dot(17, 15.5, TOOTH);
    });
    Object.assign(FOE_ART, { armored, weaver: widow, spitter, wrapped, cavebat });
})();
