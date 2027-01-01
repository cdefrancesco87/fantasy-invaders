"use strict";
// Toward Grizzak's lair: path, woods, village of thieves and assassins
const ROAD_TO_GRIZZAK = (() => {
    const { int, pine, layer, dim, T_ROCK, PG, arcP, post, T_BARK, T_RED, T_BONE, RC, skullP, nightSky, moon, cloud, X0, X1, T_CLAY, T_ROOF, WIDE, patches, tick, trail, T_LEAF, T_STONE, crateP, barrelP, K, blades, rock, shroomP, goldP, disc, } = SceneKit;
    /** 3: the mouth of the cave */
    function* vCave(r, amb) {
        yield* layer((p) => {
            const V = dim(T_ROCK, 0.6, amb);
            PG(p, [
                [-6, 300],
                [14, 262],
                [24, 226],
                [46, 204],
                [62, 178],
                [88, 170],
                [108, 186],
                [126, 200],
                [142, 238],
                [166, 262],
                [184, 300],
            ], V);
            for (const [x, y] of [
                [34, 236],
                [52, 212],
                [84, 184],
                [122, 222],
                [136, 250],
                [112, 200],
            ])
                PG(p, [
                    [x - 9, y],
                    [x - 4, y - 6],
                    [x + 6, y - 5],
                    [x + 10, y + 2],
                    [x + 2, y + 6],
                ], V);
            PG(p, arcP(80, 222, 17, 254), ['#0d0a14']);
            for (let i = 0; i <= 8; i++) {
                const a = Math.PI * (1 + i / 8);
                p.ball(80 + Math.cos(a) * 19, 222 + Math.sin(a) * 23, 4.5, 4, V);
            }
            for (const x of [70, 78, 88])
                PG(p, [
                    [x - 2, 206],
                    [x + 3, 206],
                    [x, 216],
                ], V);
        }, '#141a26');
    }
    const A_NIGHT = '#10283a';
    const A_VILL = '#1c2734';
    function bole(p, r, x, top, base, w, ramp) {
        PG(p, [
            [x - w / 2, top],
            [x + w / 2, top],
            [x + w * 0.46, base - 22],
            [x + w * 0.62, base - 9],
            [x + w * 1.15, base + 2],
            [x + w * 0.45, base],
            [x + w * 0.2, base + 4],
            [x - w * 0.15, base],
            [x - w * 0.6, base + 3],
            [x - w * 1.05, base],
            [x - w * 0.62, base - 10],
            [x - w * 0.46, base - 24],
        ], ramp);
        for (let y = top + 8; y < base - 16; y += int(r, 13, 22)) {
            const a = x + int(r, (-w * 0.3) | 0, (w * 0.2) | 0), l = int(r, 7, 13);
            p.line(a, y, a, y + l, ramp[1]);
            p.line(a + 1, y + l, a + 2, y + l + 3, ramp[1]);
            if (r() < 0.5)
                p.line(a - 1, y + 2, a - 1, y + l - 3, ramp[3]);
        }
        if (w > 20) {
            const y = top + (base - top) * 0.55;
            p.ball(x + w * 0.05, y, w * 0.17, w * 0.24, [ramp[0]]);
            p.ball(x + w * 0.05 + 1, y + 1, w * 0.1, w * 0.16, ['#0d0a14'], false);
        }
    }
    function fern(p, x, y, h, ramp) {
        for (const s of [-1, 1])
            for (const [a, k] of [
                [0.35, 1],
                [1, 0.8],
            ]) {
                const ex = x + s * h * a, ey = y - h * k * 0.8;
                p.limb(x, y, 1.2, ex, ey, 0.6, ramp);
                for (let i = 1; i < 5; i++) {
                    const q = i / 5;
                    p.line(x + (ex - x) * q, y + (ey - y) * q, x + (ex - x) * q + s * 3, y + (ey - y) * q + 3, ramp[i % 2 ? 2 : 3]);
                }
            }
    }
    function lampP(p, x, y) {
        post(p, x, y - 44, y, 4, T_BARK);
        PG(p, [
            [x - 7, y - 58],
            [x, y - 64],
            [x + 7, y - 58],
        ], ['#323846', '#545e72', '#8490a6']);
        RC(p, x - 5, y - 58, 10, 13, ['#7a3c10']);
        RC(p, x - 6, y - 46, 12, 3, ['#323846', '#545e72']);
        RC(p, x - 3, y - 56, 6, 10, ['#e8902e']);
        RC(p, x - 1, y - 54, 3, 6, ['#ffe27a']);
    }
    function banner(p, x, y, s = 1) {
        RC(p, x - 12 * s, y, 24 * s, 3, T_BARK);
        PG(p, [
            [x - 10 * s, y + 3],
            [x + 10 * s, y + 3],
            [x + 10 * s, y + 36 * s],
            [x + 5 * s, y + 31 * s],
            [x, y + 39 * s],
            [x - 5 * s, y + 31 * s],
            [x - 10 * s, y + 36 * s],
        ], ['#360a14', '#5e1622', '#7e2230']);
        skullP(p, x, y + 22 * s, 0.9 * s, ['#6e6250', '#a09276', '#cdc0a0']);
    }
    /** A tiered fir: drooping tips, left side in light */
    function fir(p, x, base, h, ramp) {
        RC(p, x - 2, base - h * 0.16, 4, h * 0.16 + 1, [ramp[0]]);
        const tiers = 5;
        for (let i = 0; i < tiers; i++) {
            const y = base - h * 0.08 - (i * h * 0.72) / tiers, w = h * 0.27 * (1 - (i / tiers) * 0.68), top = y - h * 0.32;
            PG(p, [
                [x - w, y + 2],
                [x - w * 0.55, y - 2],
                [x - w * 0.62, y - 3],
                [x, top],
                [x + w * 0.62, y - 3],
                [x + w * 0.55, y - 2],
                [x + w, y + 2],
                [x + w * 0.4, y - 1],
                [x, y + 3],
                [x - w * 0.4, y - 1],
            ], ramp.slice(1));
            PG(p, [
                [x - w * 0.75, y - 1],
                [x, top + 2],
                [x - w * 0.12, y - h * 0.1],
            ], [ramp[2], ramp[3], ramp[3]]);
        }
    }
    /** The goal that comes next: the thick woods, with the dark gap the path goes into */
    function* deepWood(r) {
        const air = '#1b4650', tones = (k) => dim(['#06141a', '#0c232b', '#14343c', '#22505a'], k, air);
        for (const [k, base, top, step] of [
            [0.5, 296, 74, 12],
            [0.26, 304, 62, 14],
            [0.02, 314, 46, 17],
        ]) {
            yield* layer((p) => {
                for (const d of [-570, 0, 470]) {
                    for (let x = 4; x < 186; x += step + int(r, -3, 3)) {
                        const m = Math.max(0, 1 - Math.abs(x - 84) / 100), gap = k < 0.1 && x > 66 && x < 104;
                        if (!gap)
                            fir(p, d + x, base + int(r, -2, 2), top * (0.45 + 0.6 * m) + int(r, -6, 6), tones(k));
                    }
                }
                if (k > 0.1)
                    return;
                for (const d of [-570, 0, 470]) {
                    // between two wings of trunks the gap gets lost in the dark
                    PG(p, [
                        [d + 68, 314],
                        [d + 72, 292],
                        [d + 78, 280],
                        [d + 84, 268],
                        [d + 90, 282],
                        [d + 98, 292],
                        [d + 102, 314],
                    ], ['#07151c']);
                    for (const [x, w, top] of [
                        [75, 3, 288],
                        [92, 4, 284],
                        [83, 2, 296],
                    ])
                        RC(p, d + x, top, w, 314 - top, ['#11262e']);
                    for (const [x, h] of [
                        [66, 40],
                        [104, 44],
                    ])
                        fir(p, d + x, 314, h, tones(0));
                }
            }, '#0a2028');
            yield;
        }
    }
    /** The stone mill, with lattice sails */
    function mill(p, x, base, c) {
        const { wall, roof, wood, lit } = c;
        PG(p, [
            [x - 13, base],
            [x - 9, base - 40],
            [x + 9, base - 40],
            [x + 13, base],
        ], wall);
        for (let y = base - 34; y < base; y += 8) {
            p.line(x - 11, y, x + 11, y, wall[0]);
            for (let a = -8 + ((y / 8) % 2) * 4; a < 9; a += 8)
                p.line(x + a, y, x + a, y + 6, wall[0]);
        }
        PG(p, [
            [x - 13, base - 39],
            [x - 8, base - 49],
            [x, base - 56],
            [x + 8, base - 49],
            [x + 13, base - 39],
        ], roof);
        RC(p, x - 3, base - 25, 6, 7, [lit]);
        p.line(x, base - 25, x, base - 19, wall[0]);
        PG(p, [
            [x - 4, base],
            [x - 4, base - 8],
            [x, base - 11],
            [x + 4, base - 8],
            [x + 4, base],
        ], wood);
        const hy = base - 43;
        for (const [dx, dy] of [
            [0.78, -0.62],
            [0.62, 0.78],
            [-0.78, 0.62],
            [-0.62, -0.78],
        ]) {
            const at = (l, w) => [x + dx * l - dy * w, hy + dy * l + dx * w];
            PG(p, [at(7, 1), at(30, 1), at(30, 9), at(9, 8)], wood);
            for (let l = 11; l < 30; l += 5)
                p.line(...at(l, 1), ...at(l, 8), wood[0]);
            p.line(...at(8, 4.5), ...at(30, 5), wood[0]);
            p.line(...at(0, 0), ...at(32, 0), wood[3], 2);
        }
        p.ball(x, hy, 3, 3, wood);
    }
    /** The crown of an oak at the edges: tufts of leaves, from the highest to the lowest */
    function oakCrown(p, r, x, y, side, ramp) {
        for (const [a, b, w, h] of [
            [-8, -50, 26, 15],
            [20, -42, 24, 14],
            [-24, -26, 28, 17],
            [8, -24, 30, 18],
            [36, -14, 18, 12],
            [-12, -2, 28, 16],
            [20, 6, 24, 14],
            [-28, 18, 22, 13],
            [4, 22, 18, 11],
        ])
            tuft(p, r, x + side * a, y + b, w, h, ramp);
    }
    function* road() {
        const r = randomFrom(12);
        nightSky(r, ['#0b1b2b', '#0f2737', '#143542', '#1b4650', '#46707c', '#7f9fb0']);
        moon(['#163845', '#1b4450', '#41747a', '#4d8385']);
        for (const [x, y, s] of [
            [40, 150, 1.1],
            [270, 214, 1],
            [150, 228, 0.8],
            [-120, 170, 1.2],
            [-300, 210, 1],
            [-460, 150, 1],
            [450, 160, 1.1],
            [600, 206, 1],
            [780, 170, 1.2],
        ])
            cloud('#1b4650', x, y, s);
        const ridge = (x, base, amp, k, ph) => Math.round(base - amp * (0.5 + 0.5 * Math.sin(x / k + ph) + 0.25 * Math.sin(x / (k * 0.37) + ph)));
        const hill = (col, lit, base, amp, k, ph) => {
            for (let x = X0; x < X1; x++) {
                const y = ridge(x, base, amp, k, ph);
                box(col, x, y, 1, 320 - y);
                box(lit, x, y, 1, 2);
            }
        };
        // distant mountains and two farmed hills
        hill('#19434c', '#1f4f58', 268, 30, 57, 4.1);
        hill('#1d4d54', '#2c6664', 290, 26, 88, 1.2);
        for (let x = X0; x < X1; x += 1) {
            const y = ridge(x, 290, 26, 88, 1.2);
            // furrows of the fields and hedges along the slope
            for (const d of [8, 16, 25])
                if (((x + d * 3) / 46) % 2 < 1)
                    box('#22585c', x, y + d, 1, 1);
            if ((x + 540) % 64 < 2)
                box('#14383f', x, y + 2, 2, 28);
        }
        const air = '#1a4650', c = {
            wall: dim(T_STONE, 0.56, air),
            roof: dim(T_ROOF, 0.5, air),
            wood: dim(T_BARK, 0.46, air),
            lit: '#e8a03e',
        };
        yield* layer((p) => {
            for (const d of [-570, 0, 480]) {
                mill(p, d + 218, 286, c);
                hut(p, d + 270, 288, 26, 15, 15, { ...c, wall: dim(T_CLAY, 0.55, air), side: -1 });
                hut(p, d + 292, 290, 16, 11, 10, { ...c, wall: dim(T_CLAY, 0.55, air), lit: '#d07c2c', side: 1 });
                for (const [x, y] of [
                    [196, 290],
                    [246, 290],
                    [306, 292],
                ])
                    tuft(p, r, d + x, y - 6, 9, 7, dim(SHRUB, 0.55, air));
            }
        }, '#12323c');
        yield;
        hill('#174249', '#22575a', 306, 16, 61, 3.4);
        yield* deepWood(randomFrom(5));
        // meadow
        box('#16382f', X0, 308, WIDE, 92);
        box('#2b5e4a', X0, 308, WIDE, 2);
        box('#1d4638', X0, 320, WIDE, 80);
        patches(r, '#235244', 60, 322, 356, 18, 46);
        patches(r, '#16382f', 40, 322, 356, 12, 34);
        tick(r, '#35704f', 120, 324, 357);
        // the fork that leads into the woods
        for (const d of [-570, 0, 470])
            for (let y = 309; y < 362; y++) {
                const k = (y - 309) / 53, x = Math.round(d + 85 + Math.sin(k * 3.6) * 13 + k * 12), w = Math.round(2 + k * k * 12);
                box('#2c2a28', x - w - 1, y, w * 2 + 2, 1);
                box('#3f3830', x - w, y, w * 2, 1);
                if (y % 5 === 0)
                    box('#554a3c', x - (w >> 1), y, w, 1);
            }
        yield* trail(r, ['#241f22', '#3a3230', '#4c4238', '#655845', '#857558']);
        const W = dim(T_BARK, 0.2, A_NIGHT), ST = dim(T_STONE, 0.3, A_NIGHT), B = dim(T_BONE, 0.3, A_NIGHT), moss = dim(['#24401c', '#3f6a28', '#5c8c34', '#88b44c'], 0.3, A_NIGHT), HAY = dim(['#5a3410', '#8a6428', '#b08a3c', '#cfae5c'], 0.3, A_NIGHT);
        yield* layer((p) => {
            // bushes along the meadow
            for (const d of [-760, -380, 0, 380, 760])
                for (const [x, w] of [
                    [36, 11],
                    [150, 9],
                    [196, 15],
                    [222, 10],
                ])
                    bush(p, r, d + x, 322, w, dim(SHRUB, 0.34, A_NIGHT));
            // fence of crooked posts, with the line of the rails
            for (let x = X0 + 4, i = 0; x < X1; x += 24, i++) {
                // the gap the woodland lane goes through
                if (i % 9 === 6 || (x > 70 && x < 112))
                    continue;
                const t = i % 3;
                if (i % 9 !== 5) {
                    for (const [y, k] of [
                        [319, t],
                        [328, -t],
                    ]) {
                        PG(p, [
                            [x + 1, y + k],
                            [x + 25, y - 1],
                            [x + 25, y + 3],
                            [x + 1, y + 4 + k],
                        ], W);
                        p.line(x + 6, y + 2, x + 15, y + 1, W[1]);
                    }
                }
                else
                    PG(p, [
                        [x + 2, 320],
                        [x + 18, 335],
                        [x + 15, 338],
                        [x, 324],
                    ], W);
                PG(p, [
                    [x - 3, 340],
                    [x - 3, 314 + t],
                    [x, 310 + t],
                    [x + 3, 314 + t],
                    [x + 3, 340],
                ], W);
                p.line(x - 1, 318 + t, x - 1, 336, W[3]);
                p.dot(x + 1, 321, W[0], 2);
            }
            // crows
            for (const [x, m] of [
                [124, 1],
                [-152, -1],
                [504, 1],
            ]) {
                const y = 310;
                PG(p, [
                    [x - 9 * m, y + 3],
                    [x - 4 * m, y - 3],
                    [x + 2 * m, y - 4],
                    [x + 3 * m, y + 1],
                    [x - 1 * m, y + 3],
                ], ['#14101c', '#262234', '#3a3550']);
                p.ball(x + 3 * m, y - 4, 3, 3, ['#14101c', '#262234', '#3a3550']);
                PG(p, [
                    [x + 5 * m, y - 5],
                    [x + 10 * m, y - 3],
                    [x + 5 * m, y - 2],
                ], ['#a8701c']);
                p.dot(x + 4 * m, y - 5, '#ff3b3b');
                p.line(x - 1, y + 3, x - 1, y + 5, '#a8701c');
            }
            // broken cart with the goods
            for (const x of [262, -226, 634]) {
                crateP(p, x - 22, 322, 17, W);
                barrelP(p, x + 8, 319, W);
                p.ball(x + 24, 318, 6, 7, HAY);
                p.line(x + 21, 312, x + 27, 312, HAY[0], 2);
                PG(p, [
                    [x - 32, 320],
                    [x + 28, 315],
                    [x + 30, 334],
                    [x - 30, 339],
                ], [W[1], W[2], W[3]]);
                for (const k of [0, 1, 2])
                    p.line(x - 30, 325 + k * 5, x + 29, 320 + k * 5, W[1]);
                for (const a of [-27, -2, 24])
                    p.line(x + a, 320, x + a + 1, 336, '#545e72', 2);
                PG(p, [
                    [x + 28, 321],
                    [x + 52, 340],
                    [x + 50, 343],
                    [x + 27, 326],
                ], W);
                p.ball(x - 13, 343, 13, 13, W);
                p.ball(x - 13, 343, 9, 9, ['#14201f'], false);
                for (let i = 0; i < 4; i++) {
                    const a = (i * Math.PI) / 4;
                    p.line(x - 13 - Math.cos(a) * 9, 343 - Math.sin(a) * 9, x - 13 + Math.cos(a) * 9, 343 + Math.sin(a) * 9, W[3], 2);
                }
                p.ball(x - 13, 343, 3, 3, ST);
                p.ball(x + 24, 354, 12, 4.4, W);
                p.ball(x + 24, 353.6, 8, 2.2, ['#1d4638'], false);
            }
            // signpost, scarecrow
            for (const x of [34, -410, 470]) {
                post(p, x, 310, 352, 5, W);
                PG(p, [
                    [x - 16, 314],
                    [x + 15, 312],
                    [x + 23, 318],
                    [x + 15, 324],
                    [x - 16, 325],
                ], W);
                p.line(x - 10, 319, x + 9, 318, W[0], 2);
                PG(p, [
                    [x + 13, 328],
                    [x - 13, 329],
                    [x - 20, 334],
                    [x - 13, 340],
                    [x + 13, 339],
                ], W);
                p.line(x - 10, 334, x + 8, 334, W[0], 2);
            }
            for (const x of [-96, 560, -500]) {
                post(p, x, 302, 348, 3, W);
                RC(p, x - 18, 312, 36, 3, W);
                PG(p, [
                    [x - 13, 310],
                    [x + 13, 310],
                    [x + 10, 332],
                    [x + 4, 328],
                    [x, 335],
                    [x - 5, 328],
                    [x - 10, 333],
                ], dim(['#2c1622', '#442232', '#5e3040'], 0.2, A_NIGHT));
                p.ball(x, 302, 6, 6, B);
                p.dot(x - 2, 301, K, 2);
                p.dot(x + 3, 301, K, 2);
                PG(p, [
                    [x - 10, 298],
                    [x - 4, 297],
                    [x - 1, 288],
                    [x + 5, 297],
                    [x + 10, 298],
                ], dim(T_ROOF, 0.2, A_NIGHT));
            }
            // sheaves and pumpkins
            for (const x of [-54, 372, 760, -360]) {
                p.ball(x, 342, 17, 14, HAY);
                RC(p, x - 17, 346, 34, 8, HAY.slice(0, 3));
                for (const a of [-9, -2, 6, 11])
                    p.line(x + a, 334, x + a + 2, 350, HAY[0]);
            }
            const P = dim(['#5a2a10', '#9a4a1c', '#c8702c', '#e09a4c'], 0.2, A_NIGHT);
            for (const [x, y, k] of [
                [116, 354, 1],
                [131, 357, 0.8],
                [-180, 353, 1],
                [-20, 356, 0.9],
                [410, 354, 1],
                [680, 354, 1],
            ]) {
                for (const a of [-4, 4])
                    p.ball(x + a * k, y - 5 * k, 4.4 * k, 5.4 * k, P);
                p.ball(x, y - 5 * k, 3.6 * k, 5.8 * k, P);
                p.line(x, y - 11 * k, x + 2, y - 14 * k, '#4a8a50', 2);
                leaf(p, x + 1, y - 11 * k, -0.2, 7 * k, dim(SHRUB, 0.1, A_NIGHT).slice(1));
            }
            // ferns, grass, mossy stones
            for (const d of [-760, -380, 0, 380, 760]) {
                for (const [x, h] of [
                    [12, 19],
                    [306, 21],
                ])
                    fernClump(p, r, d + x, 353, h, dim(SHRUB, 0.12, A_NIGHT));
                for (const [x, y, w, h] of [
                    [66, 355, 18, 11],
                    [196, 357, 14, 9],
                ]) {
                    rock(p, d + x, y, w, h, ST);
                    PG(p, [
                        [d + x - w * 0.42, y - h * 0.55],
                        [d + x - w * 0.18, y - h - 1],
                        [d + x + w * 0.25, y - h * 0.9 - 1],
                        [d + x + w * 0.36, y - h * 0.5],
                        [d + x + w * 0.1, y - h * 0.66],
                        [d + x - w * 0.14, y - h * 0.45],
                    ], moss);
                }
                for (const [x, y, h] of [
                    [28, 357, 12],
                    [86, 358, 9],
                    [164, 357, 12],
                    [214, 356, 9],
                    [290, 358, 11],
                    [356, 356, 10],
                ])
                    grass(p, r, d + x, y, h, dim(BLADE, 0.2, A_NIGHT));
                // little flowers in bunches
                for (const [x, y] of [
                    [52, 350],
                    [57, 353],
                    [61, 348],
                    [172, 350],
                    [178, 346],
                    [183, 351],
                ]) {
                    p.line(d + x, y, d + x, y + 5, '#2c6244');
                    for (const [a, b] of [
                        [-1, 0],
                        [1, 0],
                        [0, -1],
                        [0, 1],
                    ])
                        p.dot(d + x + a, y + b, x < 100 ? '#9a8ac0' : '#c0b890');
                    p.dot(d + x, y, '#e0b848');
                }
                for (const [x, y, k] of [
                    [146, 356, 0.7],
                    [153, 358, 0.5],
                ])
                    shroomP(p, d + x, y, k, ['#3a2410', '#6a4420', '#946830', '#b89058']);
            }
        });
        yield;
        // the oaks at the edges, framing the start
        yield* layer((p) => {
            for (const [x, w, side] of [
                [-4, 24, 1],
                [326, 22, -1],
                [-290, 22, 1],
                [-490, 26, 1],
                [600, 24, -1],
                [800, 24, -1],
            ]) {
                bole(p, r, x, 120, 344, w, W);
                p.limb(x, 196, 7, x + side * 38, 146, 3, W);
                p.limb(x + side * 20, 172, 3, x + side * 46, 168, 1.2, W);
                oakCrown(p, r, x, 128, side, dim(SHRUB, 0.2, '#081820'));
            }
        });
        yield;
        yield* layer((p) => {
            for (let x = X0; x < X1; x += int(r, 16, 30))
                blades(p, x, 403, int(r, 9, 16), dim(T_LEAF, 0.6, '#081820'));
        });
    }
    /** A pointed leaf: attached at (x, y), l long, turned toward the angle a */
    function leaf(p, x, y, a, l, ramp) {
        const [c, s] = [Math.cos(a), Math.sin(a)], at = (u, v) => [x + c * u - s * v, y + s * u + c * v], w = l * 0.34;
        PG(p, [at(0, 0), at(l * 0.3, -w), at(l * 0.65, -w * 0.75), at(l, 0), at(l * 0.65, w * 0.75), at(l * 0.3, w)], ramp);
        p.line(...at(l * 0.12, 0), ...at(l * 0.68, 0), ramp[0]);
    }
    /** A tuft: leaves in a crown around the centre, the lower ones in front and drooping */
    function tuft(p, r, x, y, rx, ry, ramp) {
        p.ball(x, y - ry * 0.25, rx * 0.8, ry * 0.75, [ramp[0]], false);
        const leaves = [];
        for (let i = 0; i < 18; i++) {
            const a = i * 2.4, d = Math.sqrt((i + 0.5) / 18);
            leaves.push([x + Math.cos(a) * d * rx * 0.85, y + Math.sin(a) * d * ry * 0.75]);
        }
        leaves.sort((m, n) => m[1] - n[1]);
        for (const [a, b] of leaves)
            leaf(p, a, b, Math.PI / 2 - ((a - x) / rx) * 1.15 + (r() - 0.5) * 0.7, int(r, 8, 12), b > y + ry * 0.2 ? ramp.slice(1) : ramp.slice(0, 3));
    }
    /** The canopy of the woods: three layers of tufts, from the farthest and darkest, with hanging branches and fronds */
    function* canopy(r) {
        const night = '#0a1a24';
        // lower at the sides, high in the middle to leave the field clear
        const low = (x) => Math.abs(((((x - 160 + 190) % 380) + 380) % 380) - 190) / 190;
        for (const [k, base, drop, step, sprigs] of [
            [0.66, 17, 40, 21, 0],
            [0.52, 7, 34, 24, 9],
            [0.36, -5, 30, 29, 7],
        ]) {
            const G = dim(['#102219', '#1f4a38', '#2f6648', '#4a8a5c'], k, night), W = dim(T_BARK, k, night);
            yield* layer((p) => {
                // branches coming in from the big trunks
                if (k < 0.4)
                    for (const x of [-28, 346, -266, -508, 600, 828]) {
                        const s = x < 160 || x === 600 ? 1 : -1;
                        p.limb(x, 30, 7, x + s * 48, 24, 4, W);
                        p.limb(x + s * 48, 24, 4, x + s * 92, 8, 1.6, W);
                        p.limb(x + s * 30, 27, 3, x + s * 58, 52, 1, W);
                    }
                for (let x = X0 - 10; x < X1 + 14; x += step + int(r, -5, 5)) {
                    const y = base + low(x) ** 2 * drop + int(r, -6, 6);
                    if (y > 26)
                        tuft(p, r, x + int(r, -6, 6), y - 24, 20, 15, G);
                    tuft(p, r, x, y, int(r, 17, 23), int(r, 11, 14), G);
                }
                // hanging fronds
                for (let i = 0; i < sprigs; i++) {
                    const x0 = X0 + ((i + r() * 0.7) * WIDE) / sprigs, y0 = base + low(x0) ** 2 * drop, len = int(r, 16, 34) + low(x0) * 18;
                    let px = x0, py = y0;
                    for (let j = 4; j <= len; j += 4) {
                        const nx = x0 + Math.sin(j / 13 + i) * 4, ny = y0 + j;
                        p.line(px, py, nx, ny, W[1]);
                        leaf(p, nx, ny, Math.PI / 2 + (j % 8 ? 0.95 : -0.95), 8 - (j / len) * 3, G.slice(1));
                        px = nx;
                        py = ny;
                    }
                    leaf(p, px, py, Math.PI / 2, 8, G.slice(1));
                }
            }, '#07141a');
            yield;
        }
    }
    /** A house of the lair: timbered walls, shingled plank roof, chimney and lit windows */
    function hut(p, x, base, w, h, tall, c) {
        const { wall, roof, wood, lit, side } = c, top = base - h, peak = top - tall, e = x + side * w * 0.12;
        if (side > 0)
            RC(p, x + w * 0.2, peak + 1, 5, tall, wall);
        else
            RC(p, x - w * 0.2 - 5, peak + 1, 5, tall, wall);
        RC(p, x - w / 2, top, w, h, wall);
        for (const a of [-w / 2 + 1, w / 2 - 2])
            p.line(x + a, top, x + a, base, wood[0], 2);
        p.line(x - w / 2, top + h * 0.55, x + w / 2, top + h * 0.55, wood[0]);
        PG(p, [
            [x - w / 2 - 5, top + 2],
            [e - w * 0.14, peak],
            [e + w * 0.14, peak],
            [x + w / 2 + 5, top + 2],
        ], roof);
        for (let y = peak + 4, j = 0; y < top; y += 4, j++) {
            const k = (y - peak) / (tall + 2), half = w * 0.14 + (w * 0.36 + 5) * k;
            p.line(x - half + 2, y, x + half - 2, y, roof[0]);
            for (let a = -half + 4 + (j % 2) * 3; a < half - 3; a += 7)
                p.line(x + a, y - 3, x + a, y, roof[0]);
        }
        p.line(e - w * 0.14, peak, e + w * 0.14, peak, roof[2], 2);
        // door and windows
        PG(p, [
            [x - 3, base],
            [x - 3, base - 8],
            [x, base - 11],
            [x + 3, base - 8],
            [x + 3, base],
        ], wood);
        for (const a of w > 22 ? [-w * 0.3, w * 0.3] : [side * w * 0.28]) {
            RC(p, x + a - 3, top + 3, 6, 6, [wood[0]]);
            RC(p, x + a - 2, top + 4, 4, 4, [lit]);
            p.line(x + a, top + 4, x + a, top + 7, wood[0]);
        }
    }
    function* farVillage() {
        const air = '#143a42', far = dim(T_STONE, 0.72, air), c = (roof, k) => ({
            wall: dim(T_CLAY, k, air),
            roof: dim(roof, k, air),
            wood: dim(T_BARK, k, air),
        }), back = c(T_ROOF, 0.74), front = c(T_ROOF, 0.56), straw = c(['#3c3012', '#6a5520', '#94782c', '#b89c48'], 0.6), W = dim(T_BARK, 0.52, air);
        yield* layer((p) => {
            for (const d of [-570, 0, 390]) {
                [
                    [60, 16, 14],
                    [96, 18, 17],
                    [212, 20, 16],
                    [262, 17, 15],
                ].forEach(([x, w, h], i) => hut(p, d + x, 296 - (i % 2) * 3, w, h, w * 0.7, { ...back, lit: '#b87830', side: i % 2 ? 1 : -1 }));
            }
        }, '#0f2c34');
        yield;
        yield* layer((p) => {
            for (const d of [-570, 0, 390]) {
                hut(p, d + 58, 307, 24, 17, 17, { ...front, lit: '#e8a03e', side: 1 });
                hut(p, d + 94, 309, 20, 14, 14, { ...straw, lit: '#d07c2c', side: -1 });
                hut(p, d + 132, 306, 30, 23, 22, { ...front, lit: '#ffc258', side: -1 });
                hut(p, d + 232, 308, 26, 18, 17, { ...straw, lit: '#e8a03e', side: 1 });
                hut(p, d + 274, 306, 22, 20, 18, { ...front, lit: '#d07c2c', side: -1 });
                // the watchtower
                for (const a of [-9, 9])
                    p.limb(d + 182 + a * 1.3, 310, 1.8, d + 182 + a * 0.8, 252, 1.4, W);
                for (const y of [268, 290]) {
                    p.line(d + 172, y, d + 192, y + 18, W[1], 2);
                    p.line(d + 192, y, d + 172, y + 18, W[1], 2);
                }
                RC(p, d + 168, 252, 28, 4, W);
                for (let a = 169; a < 196; a += 5)
                    RC(p, d + a, 244, 2, 8, W);
                RC(p, d + 168, 242, 28, 3, W);
                for (const a of [171, 191])
                    RC(p, d + a, 228, 2, 16, W);
                PG(p, [
                    [d + 163, 230],
                    [d + 182, 214],
                    [d + 201, 230],
                ], front.roof);
                p.line(d + 182, 214, d + 182, 204, W[1]);
                PG(p, [
                    [d + 183, 204],
                    [d + 196, 207],
                    [d + 183, 211],
                ], dim(T_RED, 0.45, air));
                RC(p, d + 179, 235, 6, 7, ['#c87820']);
                // the palisade with the gate, the torches and the skull
                for (let x = 34; x < 310; x += 7) {
                    if (x > 146 && x < 170)
                        continue;
                    const t = 299 + ((x * 7) % 5);
                    PG(p, [
                        [d + x, 312],
                        [d + x, t],
                        [d + x + 3, t - 5],
                        [d + x + 6, t],
                        [d + x + 6, 312],
                    ], W);
                }
                RC(p, d + 34, 305, 112, 2, [W[0]]);
                RC(p, d + 170, 305, 140, 2, [W[0]]);
                for (const x of [145, 171]) {
                    RC(p, d + x - 3, 284, 6, 28, W);
                    RC(p, d + x - 2, 278, 4, 6, ['#c8601c']);
                    p.ball(d + x, 275, 2.4, 3.6, ['#ffb12a'], false);
                }
                RC(p, d + 141, 286, 34, 4, W);
                skullP(p, d + 158, 286, 0.8, dim(T_BONE, 0.4, air));
                PG(p, [
                    [d + 149, 312],
                    [d + 149, 294],
                    [d + 167, 294],
                    [d + 167, 312],
                ], ['#08161c']);
                rock(p, d + 40, 312, 18, 9, far);
                rock(p, d + 300, 312, 22, 11, far);
            }
        }, '#0b232b');
    }
    /** A fern frond: curved rib and leaflets on both sides */
    function frond(p, x, y, dx, h, ramp) {
        let px = x, py = y;
        for (let i = 1; i <= 5; i++) {
            const k = i / 5, nx = x + dx * k, ny = y - h * Math.sin(k * 2.1), a = Math.atan2(ny - py, nx - px), l = Math.max(4, h * 0.5 * (1 - k * 0.6));
            for (const s of [-1, 1])
                leaf(p, nx, ny, a + s * 1.05, l, ramp);
            p.line(px, py, nx, ny, ramp[3]);
            px = nx;
            py = ny;
        }
    }
    function fernClump(p, r, x, y, h, ramp) {
        for (const [dx, k] of [
            [-1.1, 0.7],
            [1.1, 0.65],
            [-0.45, 1],
            [0.5, 0.95],
        ])
            frond(p, x + dx * 3, y, dx * h + int(r, -2, 2), h * k, ramp);
    }
    function bush(p, r, x, y, w, ramp) {
        tuft(p, r, x - w * 0.55, y - 5, w * 0.6, 8, ramp);
        tuft(p, r, x + w * 0.55, y - 4, w * 0.6, 7, ramp);
        tuft(p, r, x, y - 10, w * 0.75, 11, ramp);
    }
    function grass(p, r, x, y, h, ramp) {
        for (let i = -3; i <= 3; i++) {
            const t = h - Math.abs(i) * 2 + int(r, -2, 2);
            PG(p, [
                [x + i * 2 - 1.5, y],
                [x + i * 3.4, y - t],
                [x + i * 2 + 1.5, y],
            ], i % 2 ? ramp.slice(1) : ramp.slice(0, 3));
        }
    }
    const SHRUB = ['#102219', '#1f4a38', '#2f6648', '#4a8a5c'], BLADE = ['#183020', '#2c6244', '#468c58', '#74bc70'];
    /** The low bushes at the back of the meadow, behind everything: they break the line of the horizon */
    function hedge(p, r) {
        const back = dim(SHRUB, 0.4, A_NIGHT);
        for (const d of [-760, -380, 0, 380, 760])
            for (const [x, w] of [
                [12, 20],
                [44, 11],
                [132, 14],
                [164, 10],
                [262, 12],
                [310, 22],
                [356, 13],
            ])
                bush(p, r, d + x, 323, w, back);
    }
    /** The undergrowth just above the path: ferns, tall grass, mossy stones and mushrooms, without covering signpost, fire and log */
    function undergrowth(p, r) {
        const mid = dim(SHRUB, 0.12, A_NIGHT), front = dim(BLADE, 0.2, A_NIGHT), stone = dim(T_STONE, 0.35, A_NIGHT), moss = dim(['#24401c', '#3f6a28', '#5c8c34', '#88b44c'], 0.3, A_NIGHT);
        for (const d of [-760, -380, 0, 380, 760]) {
            for (const [x, h] of [
                [16, 24],
                [262, 17],
                [312, 25],
            ])
                fernClump(p, r, d + x, 350, h, mid);
            for (const [x, y, w, h] of [
                [68, 353, 18, 11],
                [170, 351, 14, 9],
                [280, 356, 16, 10],
            ]) {
                rock(p, d + x, y, w, h, stone);
                PG(p, [
                    [d + x - w * 0.42, y - h * 0.55],
                    [d + x - w * 0.18, y - h - 1],
                    [d + x + w * 0.25, y - h * 0.9 - 1],
                    [d + x + w * 0.36, y - h * 0.5],
                    [d + x + w * 0.1, y - h * 0.66],
                    [d + x - w * 0.14, y - h * 0.45],
                ], moss);
            }
            for (const [x, y, h] of [
                [34, 357, 13],
                [80, 357, 10],
                [118, 358, 9],
                [184, 357, 11],
                [248, 358, 12],
                [334, 356, 11],
                [160, 357, 7],
            ])
                grass(p, r, d + x, y, h, front);
            // small brown mushrooms
            for (const [x, y, k] of [
                [108, 353, 0.7],
                [115, 355, 0.5],
                [296, 355, 0.6],
            ])
                shroomP(p, d + x, y, k, ['#3a2410', '#6a4420', '#946830', '#b89058']);
        }
    }
    function* forest() {
        const r = randomFrom(77);
        nightSky(r, ['#0b1b2b', '#0f2737', '#143542', '#1b4650', '#46707c', '#7f9fb0']);
        moon(['#163845', '#1b4450', '#41747a', '#4d8385']);
        for (const [x, y, s] of [
            [60, 164, 1],
            [280, 206, 0.9],
            [-110, 170, 1],
            [430, 170, 1],
            [620, 200, 1],
            [-330, 190, 1],
        ])
            cloud('#1b4650', x, y, s);
        for (let x = X0 - 6; x < X1 + 10; x += int(r, 9, 15))
            pine('#1d4d54', null, x, 304, int(r, 46, 92));
        // the thieves' lair in the distance. The old random draws stay, so the rest of the scene does not move
        yield* farVillage();
        yield;
        for (let x = X0 - 6; x < X1 + 10; x += int(r, 18, 30))
            if (x < 32 || x > 306)
                pine('#143a42', '#1b4a50', x, 310, int(r, 40, 84));
        // trunks at middle distance
        const MB = dim(T_BARK, 0.66, '#123440');
        yield* layer((p) => {
            for (const x of [-92, -205, -330, -450, -520, 66, 266, 404, 520, 650, 752, 840]) {
                // the whole trunk has its own draw; the other one, wasted, leaves the rest of the scene where it was
                bole({ ball() { }, line() { }, poly() { } }, r, x, 40, 314, 11, MB);
                bole(p, randomFrom(2000 + x), x, -4, 314, 11, MB);
                p.limb(x, 120, 2.6, x + (x % 2 ? -1 : 1) * 24, 92, 1.4, MB);
            }
        }, '#0c222c');
        yield;
        box('#16382f', X0, 306, WIDE, 94);
        box('#235244', X0, 306, WIDE, 2);
        box('#1d4638', X0, 319, WIDE, 81);
        patches(r, '#235244', 60, 322, 356, 18, 46);
        patches(r, '#16382f', 50, 320, 356, 14, 40);
        tick(r, '#35704f', 110, 322, 357);
        yield* trail(r, ['#241f22', '#3a3230', '#4c4238', '#655845', '#857558']);
        const W = dim(T_BARK, 0.3, A_NIGHT), LF = dim(T_LEAF, 0.42, A_NIGHT), ST = dim(T_STONE, 0.35, A_NIGHT), B = dim(['#3c3328', '#6e6250', '#a09276', '#cdc0a0'], 0.28, A_NIGHT);
        yield* layer((p) => {
            hedge(p, randomFrom(774));
            // signpost with the skull
            for (const x of [92, -420, 540]) {
                post(p, x, 314, 352, 4, W);
                PG(p, [
                    [x - 20, 318],
                    [x + 16, 317],
                    [x + 25, 324],
                    [x + 16, 331],
                    [x - 20, 332],
                ], W);
                skullP(p, x - 6, 329, 0.9, B);
                p.line(x + 4, 324, x + 14, 324, '#8e2430', 2);
            }
            // fallen log with mushrooms
            for (const x of [214, -196, 664]) {
                PG(p, [
                    [x - 34, 350],
                    [x - 34, 336],
                    [x + 34, 332],
                    [x + 36, 348],
                ], W);
                p.ball(x - 34, 343, 5, 7.4, [W[1], W[3]]);
                p.ball(x - 34, 343, 2.4, 4, [W[1]]);
                for (const a of [-18, 2, 20])
                    p.line(x + a, 339, x + a + 9, 338, W[1]);
                PG(p, [
                    [x - 10, 335],
                    [x + 16, 333],
                    [x + 12, 338],
                    [x + 4, 336],
                    [x - 2, 340],
                ], LF);
                shroomP(p, x + 24, 334, 0.9);
                shroomP(p, x + 15, 335, 0.7);
                p.limb(x + 8, 334, 2, x + 16, 322, 1.2, W);
            }
            // abandoned camp
            for (const x of [142, -88, 446]) {
                for (const a of [-12, -6, 0, 6, 12])
                    rock(p, x + a, 354 + (Math.abs(a) < 8 ? 2 : 0), 7, 5, ST);
                p.limb(x - 8, 350, 1.6, x + 7, 343, 1.3, W);
                p.limb(x + 8, 350, 1.6, x - 6, 342, 1.3, W);
                p.dot(x, 349, '#e8602a', 2);
                p.dot(x + 3, 350, '#ffb12a');
            }
            for (const [x, y, s] of [
                [40, 346, 1.3],
                [52, 350, 1],
                [290, 354, 1.2],
                [-46, 352, 1.4],
                [-250, 352, 1.2],
                [-376, 350, 1.3],
                [384, 352, 1.3],
                [590, 354, 1.1],
                [740, 350, 1.4],
            ])
                shroomP(p, x, y, s);
            // the ferns, grass tufts and stones of before: drawn and wasted, so the rest does not move
            // only these are called on it
            const idle = { ball() { }, line() { }, limb() { }, poly() { }, dot() { } };
            for (const x of [20, 302, -68, -160, -310, -470, 380, 480, 610, 710, 790])
                fern(idle, x, int(r, 348, 356), int(r, 14, 20), LF);
            for (let i = 0; i < 24; i++)
                blades(idle, int(r, X0, X1), int(r, 346, 359), int(r, 7, 12), LF);
            for (let i = 0; i < 16; i++)
                rock(idle, int(r, X0, X1), int(r, 330, 357), int(r, 9, 18), int(r, 6, 11), ST);
            undergrowth(p, randomFrom(773));
            // big trunks
            for (const [x, w] of [
                [-28, 34],
                [346, 36],
                [-146, 28],
                [-266, 38],
                [-392, 30],
                [-508, 38],
                [474, 28],
                [600, 40],
                [714, 30],
                [828, 36],
            ]) {
                bole(p, r, x, 0, 342, w, W);
                for (const [a, b] of [
                    [0, 210],
                    [4, 217],
                ]) {
                    p.ball(x - w * 0.42 + a, b, 6, 2.4, dim(['#5a3418', '#a2683c', '#d0a070'], 0.35, A_NIGHT));
                }
                const s = x < 160 ? 1 : -1;
                p.limb(x, 96, 6, x + s * 46, 66, 3, W);
            }
        });
        yield;
        yield* canopy(randomFrom(771));
        yield* layer((p) => {
            // owls on the branches
            for (const x of [4, 314, -104, 566]) {
                const y = 70;
                p.ball(x, y - 9, 6, 8, dim(['#3c2018', '#6b4a34', '#93704c', '#b8946a'], 0.25, A_NIGHT));
                p.ball(x - 2.5, y - 13, 2.2, 2.2, ['#ffd834'], false);
                p.ball(x + 2.5, y - 13, 2.2, 2.2, ['#ffd834'], false);
                p.dot(x - 2.5, y - 13, K);
                p.dot(x + 2.5, y - 13, K);
                PG(p, [
                    [x - 6, y - 15],
                    [x - 5, y - 20],
                    [x - 2, y - 16],
                ], ['#3a3030']);
                PG(p, [
                    [x + 6, y - 15],
                    [x + 5, y - 20],
                    [x + 2, y - 16],
                ], ['#3a3030']);
                p.dot(x, y - 10, '#e8902e');
            }
        });
        yield;
        yield* layer((p) => {
            for (let x = X0; x < X1; x += int(r, 16, 30))
                blades(p, x, 403, int(r, 9, 16), dim(T_LEAF, 0.6, '#081820'));
        });
    }
    function forestLive(T) {
        [
            [8, 309],
            [306, 308],
            [-90, 276],
            [410, 270],
            [-300, 274],
            [640, 278],
        ].forEach(([x, y], i) => {
            if ((T / 1000 + i * 1.1) % 4 < 3.7) {
                box(K, x - 1, y - 1, 9, 4);
                box('#ffd834', x, y, 2, 2);
                box('#ffd834', x + 5, y, 2, 2);
            }
        });
    }
    const VL = [30, 96, 224, 290, -118, -316, -474, 462, 646, 806];
    function houseP(p, r, x, w, h, o) {
        const b = 313, t = b - h, C = o.c, Q = o.q, W = o.w, R = o.roof;
        RC(p, x - w / 2, t, w, h, [C[2]]);
        RC(p, x + w * 0.2, t, w * 0.3, h, [C[1]]);
        RC(p, x - w / 2, b - 10, w, 10, o.st);
        for (let a = x - w / 2 + 6; a < x + w / 2; a += 11)
            p.line(a, b - 9, a, b - 1, o.st[0]);
        for (let i = 0; i < (w * h) / 500; i++) {
            const a = int(r, x - w / 2 + 8, x + w / 2 - 14), c = int(r, t + 8, b - 18);
            p.line(a, c, a + 5, c, C[1]);
            p.line(a + 5, c, a + 6, c + 3, C[1]);
        }
        // beams
        const V = (a) => RC(p, a, t, 4, h - 8, W), m = (t + h * 0.45) | 0;
        V(x - w / 2);
        V(x + w / 2 - 4);
        RC(p, x - w / 2, m, w, 4, W);
        if (w > 60) {
            PG(p, [
                [x - w / 2 + 4, b - 12],
                [x - w / 2 + 8, b - 12],
                [x - w / 2 + 26, m + 4],
                [x - w / 2 + 21, m + 4],
            ], W);
            PG(p, [
                [x + w / 2 - 4, b - 12],
                [x + w / 2 - 8, b - 12],
                [x + w / 2 - 26, m + 4],
                [x + w / 2 - 21, m + 4],
            ], W);
        }
        // shingled roof
        const L = x - w / 2 - 9, E = x + w / 2 + 9, top = t - R, k = o.k || 0;
        PG(p, [
            [L, t + 5],
            [x - 7 + k, top],
            [x + 7 + k, top],
            [E, t + 5],
        ], [Q[2]]);
        for (let y = top + 3, j = 0; y < t + 4; y += 6, j++) {
            const f = (y - top) / (t + 5 - top), l = x - 7 + k + (L - x + 7 - k) * f, e = x + 7 + k + (E - x - 7 - k) * f;
            p.line(l + 2, y, e - 2, y, Q[1]);
            for (let a = l + 3 + (j % 2) * 4; a < e - 3; a += 8)
                p.line(a, y, a, y + 5, Q[1]);
            if (j % 2)
                for (let a = l + 5; a < l + (e - l) * 0.4; a += 16)
                    p.line(a, y + 2, a + 4, y + 2, Q[3]);
        }
        for (let i = 0; i < 2; i++) {
            const f = 0.35 + i * 0.3, y = top + (t - top) * f, a = x + (i ? -1 : 1) * w * 0.12;
            PG(p, [
                [a - 5, y],
                [a + 5, y - 1],
                [a + 6, y + 6],
                [a - 4, y + 7],
            ], [Q[1]]);
        }
        RC(p, L, t + 4, E - L, 3, W);
        p.line(x - 7 + k, top, L, t + 4, Q[3]);
        RC(p, x - 9 + k, top - 2, 18, 4, Q);
        if (o.ch) {
            const a = x + w * 0.24, c = t - R * 0.78;
            RC(p, a - 6, c, 12, R * 0.5, o.st);
            for (let y = c + 5; y < c + R * 0.45; y += 5)
                p.line(a - 5, y, a + 5, y, o.st[0]);
            RC(p, a - 7, c - 3, 14, 4, o.st);
        }
        for (const [a, y, s] of o.win || []) {
            const q = x + a, z = Math.round(s * 1.2);
            RC(p, q - s / 2 - 3, y - 3, s + 6, z + 6, W);
            RC(p, q - s / 2, y, s, z, ['#c8741f']);
            RC(p, q - s / 2, y, s * 0.55, z * 0.55, ['#f0b44a']);
            RC(p, q - 1, y, 2, z, [W[1]]);
            RC(p, q - s / 2, y + z / 2 - 1, s, 2, [W[1]]);
            RC(p, q - s / 2 - 5, y + z + 3, s + 10, 3, W);
            if (a % 2 === 0)
                for (const m of [-1, 1])
                    RC(p, q + m * (s / 2 + 5.5) - 2.5, y - 2, 5, z + 4, [W[1], W[2]]);
        }
        if (o.door != null) {
            const q = x + o.door;
            RC(p, q - 11, b - 34, 22, 34, o.st);
            RC(p, q - 8, b - 31, 16, 31, [W[1]]);
            for (const a of [-7, -2, 3])
                RC(p, q + a, b - 31, 4, 31, [W[2]]);
            for (const c of [-26, -9])
                RC(p, q - 8, b + c, 16, 3, ['#323846', '#545e72']);
            p.dot(q + 5, b - 16, '#ffe27a', 2);
        }
    }
    function* village() {
        const r = randomFrom(44);
        nightSky(r, ['#10202e', '#1a2a38', '#263440', '#363a42', '#46606c', '#7f9fb0']);
        moon(['#22333f', '#2a3e49', '#4c6f74', '#58797b']);
        for (const [x, y, s] of [
            [50, 120, 1],
            [280, 150, 0.9],
            [-140, 120, 1.1],
            [-380, 130, 1],
            [460, 126, 1],
            [690, 140, 1.1],
        ])
            cloud('#263440', x, y, s);
        yield* vCave(r, '#1e2a38');
        yield;
        for (let x = X0 - 6; x < X1 + 8; x += int(r, 9, 16))
            pine('#1a3038', '#233c43', x, 302, int(r, 50, 88));
        const W = dim(T_BARK, 0.2, A_VILL), C1 = dim(T_CLAY, 0.24, A_VILL), C2 = dim(['#2c2c36', '#444450', '#5c5c68', '#7c7c86'], 0.24, A_VILL), Q1 = dim(T_ROOF, 0.26, A_VILL), Q2 = dim(['#2a1418', '#44222a', '#5e3138', '#7c4a4c'], 0.3, A_VILL), ST = dim(T_STONE, 0.36, A_VILL), B = dim(['#3c3328', '#6e6250', '#a09276', '#cdc0a0'], 0.2, A_VILL);
        const WF = dim(T_BARK, 0.45, A_VILL);
        yield* layer((p) => {
            for (let x = X0, i = 0; x < X1; x += 9, i++) {
                const t = 252 + [0, 3, -2, 4, 1][i % 5];
                PG(p, [
                    [x, 308],
                    [x, t + 5],
                    [x + 4, t],
                    [x + 8, t + 5],
                    [x + 8, 308],
                ], WF);
                if (i % 4 === 1)
                    p.line(x + 4, t + 14, x + 4, t + 26, WF[1]);
            }
            for (const y of [266, 290])
                RC(p, X0, y, WIDE, 3, WF);
            // watchtower
            for (const x of [118, -360, 560]) {
                for (const a of [-13, 10])
                    post(p, x + a, 206, 306, 4, WF);
                for (const y of [224, 250]) {
                    p.line(x - 11, y, x + 11, y + 22, WF[2], 2);
                    p.line(x + 11, y, x - 11, y + 22, WF[1], 2);
                }
                RC(p, x - 18, 202, 36, 5, WF);
                RC(p, x - 17, 192, 34, 4, WF);
                for (const a of [-16, -6, 4, 13])
                    RC(p, x + a, 192, 3, 11, WF);
                PG(p, [
                    [x - 20, 182],
                    [x - 3, 168],
                    [x + 3, 168],
                    [x + 20, 182],
                ], dim(T_ROOF, 0.42, A_VILL));
                for (const a of [-15, 13])
                    RC(p, x + a, 182, 3, 11, WF);
                RC(p, x - 3, 184, 6, 7, ['#d8862c']);
            }
            houseP(p, r, 184, 52, 46, {
                c: dim(C1, 0.25, A_VILL),
                q: dim(Q2, 0.25, A_VILL),
                w: WF,
                st: dim(ST, 0.2, A_VILL),
                roof: 34,
                win: [
                    [9, 281, 8],
                    [-11, 281, 8],
                ],
            });
        }, '#160f1a');
        yield;
        // cobblestones
        box('#24242c', X0, 310, WIDE, 90);
        for (let y = 312, q = 0; y < 400; y += 8, q++)
            for (let x = X0 - (q % 2) * 9; x < X1; x += 18) {
                const c = int(r, 0, 5);
                box(c === 0 ? '#474854' : c === 1 ? '#31323c' : '#3a3b46', x, y, 16, 6);
                box('#4a4b57', x + 1, y, 12, 1);
                box('#2c2c36', x + 2, y + 5, 14, 1);
            }
        box(K, X0, 309, WIDE, 2);
        yield* trail(r, ['#241f22', '#3a3230', '#4a4038', '#625545', '#80705a']);
        yield* layer((p) => {
            const o = (c, q, e) => ({
                c,
                q,
                w: W,
                st: ST,
                ...e,
            });
            houseP(p, r, -28, 90, 118, o(C2, Q1, {
                roof: 66,
                ch: 1,
                k: 6,
                win: [
                    [-14, 214, 13],
                    [20, 214, 13],
                    [24, 272, 12],
                ],
                door: -10,
            }));
            houseP(p, r, 350, 90, 112, o(C1, Q2, {
                roof: 64,
                ch: 1,
                k: -6,
                win: [
                    [-20, 220, 13],
                    [14, 220, 13],
                    [-24, 274, 12],
                ],
                door: 10,
            }));
            houseP(p, r, -136, 74, 84, o(C1, Q2, {
                roof: 50,
                win: [
                    [-14, 244, 11],
                    [16, 244, 11],
                    [-16, 280, 10],
                ],
                door: 14,
            }));
            houseP(p, r, -226, 84, 128, o(C2, Q1, {
                roof: 60,
                ch: 1,
                k: -6,
                win: [
                    [-18, 204, 13],
                    [18, 204, 13],
                    [22, 264, 12],
                ],
                door: -14,
            }));
            houseP(p, r, -402, 86, 100, o(C1, Q1, {
                roof: 60,
                k: 5,
                win: [
                    [-18, 230, 12],
                    [18, 230, 12],
                ],
                door: 0,
            }));
            houseP(p, r, -508, 76, 130, o(C2, Q2, {
                roof: 54,
                ch: 1,
                win: [
                    [0, 202, 13],
                    [-18, 262, 12],
                ],
                door: 14,
            }));
            houseP(p, r, 462, 74, 90, o(C2, Q1, {
                roof: 52,
                win: [
                    [-14, 240, 11],
                    [16, 240, 11],
                ],
                door: -12,
            }));
            houseP(p, r, 650, 86, 126, o(C1, Q2, {
                roof: 60,
                ch: 1,
                win: [
                    [-18, 206, 12],
                    [18, 206, 12],
                    [-22, 264, 12],
                ],
                door: 14,
            }));
            houseP(p, r, 752, 84, 102, o(C2, Q1, {
                roof: 60,
                win: [
                    [-18, 228, 12],
                    [18, 228, 12],
                ],
                door: 0,
            }));
            houseP(p, r, 842, 74, 126, o(C1, Q2, { roof: 54, win: [[0, 206, 13]], door: -12 }));
            // the thieves' walkway: Grizzak walks on it (feet at height 118)
            const PW = dim(T_BARK, 0.08, A_VILL);
            for (const x of [-92, 14, 306, 412, -300, 620]) {
                post(p, x - 5, 122, 312, 5, PW);
                post(p, x + 6, 122, 312, 4, W);
                for (let y = 132; y < 300; y += 44) {
                    p.line(x - 4, y, x + 6, y + 34, W[1], 2);
                    p.line(x + 6, y, x - 4, y + 34, W[2], 2);
                }
            }
            for (const [x, s] of [
                [14, 1],
                [306, -1],
                [-92, -1],
                [412, 1],
            ])
                p.limb(x + 4 * s, 150, 2.4, x + 44 * s, 125, 2, PW);
            for (let x = X0; x < X1; x += 38) {
                RC(p, x, 100, 3, 20, W);
                p.line(x + 2, 103, x + 20, 107, '#8a7450');
                p.line(x + 20, 107, x + 38, 103, '#8a7450');
            }
            RC(p, X0, 122, WIDE, 3, [W[1]]);
            for (let x = X0, i = 0; x < X1; x += 12, i++) {
                RC(p, x, 118 + (i % 5 === 3 ? 1 : 0), 11, 4, PW);
                if (i % 3 === 0)
                    p.dot(x + 2, 119, '#8490a6');
            }
            for (const x of [60, 126, 196, 262, -40, 360]) {
                p.line(x, 125, x, 133, '#8a7450');
                if (x % 4 !== 0)
                    continue;
                RC(p, x - 3, 133, 7, 8, ['#c8741f']);
                RC(p, x - 1, 135, 3, 4, ['#ffe27a']);
                RC(p, x - 4, 132, 9, 2, IRON.slice(1, 3));
            }
            // cats on the roofs
            for (const [x, y, m] of [
                [-26, 125, 1],
                [652, 126, -1],
                [-404, 150, 1],
            ]) {
                p.ball(x, y - 4, 5, 4, ['#14101c', '#262234', '#3a3550']);
                p.ball(x + 5 * m, y - 9, 3.2, 3, ['#14101c', '#262234', '#3a3550']);
                p.dot(x + 3 * m, y - 13, '#262234', 2);
                p.dot(x + 7 * m, y - 13, '#262234', 2);
                p.dot(x + 4 * m, y - 9, '#d8ff8a');
                p.dot(x + 6.5 * m, y - 9, '#d8ff8a');
                p.limb(x - 5 * m, y - 3, 1, x - 10 * m, y - 10, 0.8, ['#262234']);
            }
            // signs with the dagger
            for (const [x, y, m] of [
                [18, 238, 1],
                [304, 238, -1],
                [-92, 246, 1],
                [418, 242, -1],
                [-178, 240, 1],
                [700, 240, 1],
            ]) {
                RC(p, m > 0 ? x : x - 24, y - 6, 24, 3, W);
                const a = m > 0 ? x + 3 : x - 22;
                RC(p, a, y, 20, 18, W);
                p.line(a + 4, y + 14, a + 14, y + 4, '#5c6478', 2);
                p.line(a + 5, y + 9, a + 9, y + 13, '#7a5a24', 2);
            }
            // well
            for (const x of [160, -316, 556]) {
                for (const a of [-15, 13])
                    post(p, x + a, 306, 336, 3, W);
                PG(p, [
                    [x - 22, 308],
                    [x - 4, 294],
                    [x + 6, 294],
                    [x + 23, 308],
                ], Q1);
                p.line(x - 18, 303, x + 18, 303, Q1[1]);
                p.line(x, 308, x, 326, '#a09276');
                RC(p, x - 3, 322, 7, 7, W);
                PG(p, [
                    [x - 20, 334],
                    [x + 20, 334],
                    [x + 18, 354],
                    [x - 18, 354],
                ], ST);
                RC(p, x - 21, 331, 42, 5, ST);
                p.line(x - 18, 341, x + 18, 341, ST[0]);
                p.line(x - 18, 347, x + 18, 347, ST[0]);
                for (const [a, y] of [
                    [-9, 336],
                    [4, 336],
                    [-2, 342],
                    [11, 342],
                    [-10, 348],
                    [5, 348],
                ])
                    p.line(x + a, y, x + a, y + 5, ST[0]);
            }
            // cage with the skeleton
            for (const x of [70, -64, 416]) {
                post(p, x - 14, 262, 344, 5, W);
                RC(p, x - 16, 262, 32, 4, W);
                PG(p, [
                    [x - 12, 276],
                    [x - 8, 276],
                    [x + 3, 266],
                    [x - 1, 266],
                ], W);
                p.line(x + 8, 266, x + 8, 276, '#8490a6');
                PG(p, [
                    [x - 2, 281],
                    [x + 8, 275],
                    [x + 18, 281],
                ], ['#323846', '#545e72']);
                RC(p, x - 1, 281, 18, 28, ['#171420']);
                skullP(p, x + 8, 293, 0.9, B);
                p.line(x + 8, 294, x + 8, 304, B[2]);
                for (const y of [296, 299, 302])
                    p.line(x + 5, y, x + 11, y, B[1]);
                for (const a of [0, 5, 11, 16])
                    p.line(x + a, 281, x + a, 308, '#545e72');
                RC(p, x - 2, 308, 20, 3, ['#323846', '#545e72']);
            }
            // the fence's stall
            for (const x of [252, -190, 520]) {
                for (const a of [-22, 20])
                    post(p, x + a, 300, 346, 3, W);
                RC(p, x - 26, 330, 52, 6, W);
                RC(p, x - 23, 336, 46, 12, [W[1]]);
                for (let a = 0; a < 6; a++)
                    PG(p, [
                        [x - 27 + a * 9, 304],
                        [x - 24 + a * 8, 294],
                        [x - 16 + a * 8, 294],
                        [x - 18 + a * 9, 304],
                        [x - 18 + a * 9, 308],
                        [x - 22.5 + a * 9, 311],
                        [x - 27 + a * 9, 308],
                    ], a % 2 ? dim(['#6e6250', '#a09276'], 0.3, A_VILL) : dim(['#4e0b10', '#7c141a'], 0.2, A_VILL));
                goldP(p, r, x - 12, 330, 9);
                p.line(x + 2, 329, x + 12, 319, '#c0cade', 2);
                p.line(x + 2, 323, x + 7, 328, '#e0b030', 2);
                p.ball(x + 19, 326, 4, 4, dim(GORE, 0.2, A_VILL));
            }
            for (const x of VL)
                lampP(p, x, 340);
            for (const [x, m] of [
                [0, 1],
                [322, -1],
                [-262, 1],
                [-440, 1],
                [596, 1],
                [790, 1],
            ]) {
                crateP(p, x - 12, 344, 22, W);
                crateP(p, x - 8, 322, 15, W);
                barrelP(p, x + 22 * m + (m < 0 ? -2 : 0), 346, W);
                goldP(p, r, x + 8, 354, 15);
            }
            banner(p, 48, 206, 0.9);
            banner(p, 272, 206, 0.9);
            banner(p, -86, 214, 0.9);
            banner(p, 402, 214, 0.9);
            for (const [x, y] of [
                [-66, 226],
                [362, 250],
                [-132, 290],
                [640, 284],
            ]) {
                RC(p, x - 5, y, 10, 13, ['#6e6250', '#a09276']);
                p.dot(x, y + 4, K, 3);
                p.line(x - 3, y + 9, x + 2, y + 9, '#7c141a');
            }
        });
        yield;
        for (const x of VL)
            for (const [q, a] of [
                [30, 0.07],
                [19, 0.1],
            ]) {
                g.globalAlpha = a;
                disc('#ffb12a', x, 289, q);
                g.globalAlpha = 1;
            }
    }
    function villageLive(T) {
        for (const [i, x] of VL.entries()) {
            const k = Math.floor(T / 130 + i * 2) % 3;
            box('#7a3c10', x - 3, 284, 6, 10);
            box('#e8902e', x - 3, 285 + (k % 2), 6, 9 - (k % 2));
            box('#ffe27a', x - 1, 287 + k, 3, 7 - k);
        }
        for (const [x, y] of [
            [-6, 140],
            [372, 146],
            [-206, 122],
            [-490, 124],
            [671, 124],
        ])
            for (let i = 0; i < 4; i++) {
                const k = (T / 2600 + i / 4 + (x + 600) * 0.01) % 1;
                disc(k < 0.5 ? '#3a434d' : '#303b46', x + Math.round(Math.sin(k * 5 + x) * 5 + k * 12), y - Math.round(k * 54), (3 + k * 5) | 0, (2 + k * 4) | 0);
            }
    }
    return [
        { paint: road, glow: '120,255,160' },
        { paint: forest, live: forestLive, glow: '120,255,160' },
        { paint: village, live: villageLive, glow: '255,190,60' },
    ];
})();
