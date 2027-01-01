"use strict";
// The pieces of the hoard, one by one: they lie in the dragon's crater and, once the game is won, beside the camp fire.
//
// p is the pen of sculpt, G the ramp of gold; (x, y) is the middle of the base.
const Hoard = (() => {
    const { PG, RC, K, dim, T_IRON } = SceneKit;
    const RUBY = ['#5e1022', '#c02c40', '#ff8a8a'];
    const SAPPHIRE = ['#1c3a7a', '#3a70d0', '#a8d0ff'];
    const EMERALD = ['#0e4a30', '#2a9a5a', '#a0f0b0'];
    const AMETHYST = ['#3a1c60', '#7a44b8', '#d0a8f8'];
    /** Cut stone: lit facet, dark facet, outline */
    function gem(p, x, y, s, ramp) {
        PG(p, [
            [x - s, y - s * 0.3],
            [x - s * 0.5, y - s],
            [x + s * 0.5, y - s],
            [x + s, y - s * 0.3],
            [x, y + s],
        ], [ramp[1]]);
        PG(p, [
            [x - s * 0.5, y - s],
            [x + s * 0.5, y - s],
            [x + s * 0.2, y - s * 0.2],
            [x - s * 0.4, y - s * 0.2],
        ], [ramp[2]]);
        PG(p, [
            [x + s * 0.3, y - s * 0.2],
            [x + s, y - s * 0.3],
            [x, y + s],
        ], [ramp[0]]);
    }
    /** A coin lying down, with its rim and a lit edge */
    function coin(p, x, y, G, lit) {
        p.ball(x, y + 0.6, 3.4, 1.9, [G[0]]);
        p.ball(x, y, 3.2, 1.6, [lit ? G[3] : G[2]], false);
        p.line(x - 1, y, x + 1, y, G[1]);
    }
    function pile(p, x, y, n, G) {
        for (let i = 0; i < n; i++) {
            RC(p, x - 4, y - i * 3 - 3, 9, 3, [G[1], G[2], G[3]]);
            p.line(x - 3, y - i * 3 - 1, x + 3, y - i * 3 - 1, G[0]);
        }
        p.ball(x + 0.5, y - n * 3, 4.4, 1.5, [G[3]]);
    }
    function goblet(p, x, y, G, stone) {
        PG(p, [
            [x - 7, y - 17],
            [x + 7, y - 17],
            [x + 5, y - 9],
            [x + 2, y - 6],
            [x - 2, y - 6],
            [x - 5, y - 9],
        ], G);
        p.ball(x, y - 17, 7, 2, [G[0]]);
        p.line(x - 6, y - 16, x + 6, y - 16, G[3]);
        RC(p, x - 1, y - 6, 3, 4, G);
        p.ball(x, y - 4, 2.4, 1.4, G);
        p.ball(x, y - 1, 6, 1.8, G);
        gem(p, x, y - 12, 2.6, stone);
    }
    function crown(p, x, y, G, red, stones) {
        p.ball(x, y - 9, 10, 6, red);
        PG(p, [
            [x - 12, y],
            [x - 14, y - 14],
            [x - 8, y - 8],
            [x - 5, y - 17],
            [x, y - 9],
            [x + 5, y - 17],
            [x + 8, y - 8],
            [x + 14, y - 14],
            [x + 12, y],
        ], G);
        RC(p, x - 12, y - 4, 24, 5, G);
        for (const [a, b] of [
            [-14, -15],
            [-5, -18],
            [5, -18],
            [14, -15],
        ])
            p.ball(x + a, y + b, 1.7, 1.7, ['#e8e0d0']);
        [-8, 0, 8].forEach((a, i) => gem(p, x + a, y - 1.6, 2.2, stones[i % stones.length]));
    }
    /** Sword planted in the gold, leaning by lean */
    function sword(p, x, y, lean, G, stone) {
        const at = (up, side = 0) => [x + (lean * up) / 40 + side, y - up];
        // point down: the hilt is what sticks out
        PG(p, [at(0, -3), at(26, -3), at(26, 3), at(0, 3)], [T_IRON[3]]);
        PG(p, [at(0, 0), at(26, 0), at(26, 3), at(0, 3)], [T_IRON[2]]);
        p.line(...at(3, -1), ...at(25, -1), '#c8d0e0');
        PG(p, [at(25, -10), at(28, -11), at(29, 11), at(26, 10)], G);
        p.line(...at(30), ...at(38), '#4a2030', 3);
        for (const up of [31, 34, 37])
            p.line(...at(up, -1), ...at(up + 1, 1), G[1]);
        p.ball(...at(41), 3, 3, G);
        p.dot(...at(41), stone[2], 2);
    }
    function roundShield(p, x, y, G, red) {
        p.ball(x, y, 13, 14, T_IRON);
        p.ball(x, y, 10.5, 11.5, red);
        PG(p, [
            [x - 2, y - 11],
            [x + 2, y - 11],
            [x + 2, y + 11],
            [x - 2, y + 11],
        ], G);
        PG(p, [
            [x - 10, y - 2],
            [x + 10, y - 2],
            [x + 10, y + 2],
            [x - 10, y + 2],
        ], G);
        p.ball(x, y, 4, 4.4, T_IRON);
        p.dot(x - 1, y - 1, '#c8d0e0', 2);
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4 + 0.4;
            p.dot(x + Math.cos(a) * 11.8, y + Math.sin(a) * 12.8, G[3]);
        }
    }
    /** Open chest, bound in iron, brimming with coins */
    function chest(p, r, x, y, G, amb) {
        const wood = dim(['#2a150c', '#56301a', '#7e4a26', '#a86c3a'], 0.08, amb);
        PG(p, [
            [x - 17, y - 15],
            [x - 14, y - 29],
            [x - 6, y - 34],
            [x + 8, y - 34],
            [x + 16, y - 29],
            [x + 18, y - 15],
        ], wood);
        PG(p, [
            [x - 13, y - 15],
            [x - 11, y - 26],
            [x + 12, y - 26],
            [x + 14, y - 15],
        ], [wood[0]]);
        for (const a of [-11, 11])
            p.line(x + a, y - 31, x + a * 1.2, y - 16, G[1], 2);
        for (let i = 0; i < 30; i++) {
            const a = r() * 2 - 1;
            coin(p, x + a * 13, y - 14 - (1 - a * a) * r() * 9, G, i % 3 === 0);
        }
        gem(p, x - 5, y - 20, 3, ['#1c4a7a', '#3a8ad0', '#a8e0ff']);
        gem(p, x + 6, y - 18, 3, ['#5e1022', '#c02c40', '#ff8a8a']);
        RC(p, x - 18, y - 13, 37, 14, wood);
        for (const b of [-9, -4])
            p.line(x - 17, y + b, x + 17, y + b, wood[0]);
        for (const a of [-16, -2, 13])
            RC(p, x + a, y - 14, 5, 15, [G[0], G[1], G[2]]);
        RC(p, x - 18, y - 14, 37, 3, G);
        RC(p, x - 3, y - 10, 7, 7, G);
        p.line(x, y - 8, x, y - 6, K);
    }
    /** Tall two-handled vase with a painted band */
    function vase(p, x, y, G, stone) {
        for (const e of [-1, 1]) {
            p.line(x + e * 4, y - 27, x + e * 10, y - 24, G[1], 2);
            p.line(x + e * 10, y - 24, x + e * 9, y - 16, G[1], 2);
        }
        p.ball(x, y - 12, 10, 11, G);
        PG(p, [
            [x - 4, y - 21],
            [x + 4, y - 21],
            [x + 3, y - 29],
            [x - 3, y - 29],
        ], G);
        p.ball(x, y - 30, 5.5, 1.8, G);
        p.line(x - 4, y - 30, x + 4, y - 30, G[0]);
        PG(p, [
            [x - 10, y - 15],
            [x + 10, y - 15],
            [x + 10, y - 9],
            [x - 10, y - 9],
        ], [stone[0]]);
        for (const a of [-7, -2, 3])
            PG(p, [
                [x + a, y - 10],
                [x + a + 2.5, y - 14],
                [x + a + 5, y - 10],
            ], [G[3]]);
    }
    /** Golden dragon on a pedestal, with ruby eyes; s: size */
    function goldDragon(p, x, y, G, stone, s = 1) {
        const at = (list, e = 1) => PG(p, list.map(([a, b]) => [x + a * e * s, y - b * s]), G);
        for (const e of [-1, 1]) {
            at([
                [4, 20],
                [8, 33],
                [17, 30],
                [15, 25],
                [16, 19],
                [12, 19],
                [11, 13],
                [5, 11],
            ], e);
            for (const [a, b] of [
                [15, 25],
                [12, 19],
            ])
                p.line(x + 8 * e * s, y - 31 * s, x + a * e * s, y - b * s, G[1]);
        }
        p.ball(x, y - 12 * s, 6.5 * s, 8 * s, G);
        for (const k of [0, 3, 6])
            p.line(x - 3 * s, y - (15 - k) * s, x + 3 * s, y - (15 - k) * s, G[0]);
        p.limb(x, y - 18 * s, 3.6 * s, x, y - 25 * s, 3.2 * s, G);
        for (const e of [-1, 1])
            p.limb(x + e * 3 * s, y - 30 * s, 1.6 * s, x + e * 6 * s, y - 38 * s, 0.6, G);
        at([
            [-5, 32],
            [5, 32],
            [3, 23],
            [-3, 23],
        ]);
        p.dot(x - 2 * s, y - 29 * s, stone[1], 2);
        p.dot(x + 3 * s, y - 29 * s, stone[1], 2);
        RC(p, x - 10 * s, y - 5 * s, 20 * s, 5 * s, G);
        RC(p, x - 12 * s, y - 1, 24 * s, 4, G);
    }
    /** Bars of gold, stacked */
    function ingots(p, x, y, G) {
        for (const [a, b] of [
            [-15, 0],
            [0, 0],
            [15, 0],
            [-7.5, -7],
            [7.5, -7],
            [0, -14],
        ]) {
            PG(p, [
                [x + a - 7, y + b],
                [x + a - 5, y + b - 6],
                [x + a + 5, y + b - 6],
                [x + a + 7, y + b],
            ], [G[1], G[2], G[3]]);
            p.line(x + a - 4, y + b - 5, x + a + 4, y + b - 5, G[3]);
            p.line(x + a - 2, y + b - 2, x + a + 2, y + b - 2, G[0]);
        }
    }
    /** n loose coins heaped over a width of 2w, up to h high */
    function coins(p, r, x, y, w, h, G, n) {
        for (let i = 0; i < n; i++) {
            const a = r() * 2 - 1, k = r() * (1 - a * a);
            p.ball(x + a * w, y - k * h, 2.2, 1.3, [G[1], G[2], G[3]]);
        }
    }
    return {
        RUBY,
        SAPPHIRE,
        EMERALD,
        AMETHYST,
        gem,
        coin,
        pile,
        goblet,
        crown,
        sword,
        roundShield,
        chest,
        vase,
        goldDragon,
        ingots,
        coins,
    };
})();
