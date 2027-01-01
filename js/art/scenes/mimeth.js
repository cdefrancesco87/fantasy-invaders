"use strict";
// Toward Mimeth's lair: snowy pass, frozen lake, cave of mirrors
const ROAD_TO_MIMETH = (() => {
    const { X0, WIDE, layer, dim, T_BARK, PG, T_BONE, patches, nightSky, moon, cloud, X1, int, trail, T_STONE, T_LEAF, RC, rep, T_RED, T_GOLD, crateP, skullP, rock, line, K, ledge, crystal, teeth, ashlar, } = SceneKit;
    /** 19: the frozen lake */
    function* vLake(amb) {
        box('#5a80a4', X0, 284, WIDE, 28);
        box('#a8c4d8', X0, 284, WIDE, 1);
        for (const [x, y, w] of [
            [40, 290, 46],
            [120, 296, 60],
            [60, 301, 34],
            [170, 289, 30],
        ])
            box('#8ab0cc', x, y, w, 1);
        yield* layer((p) => {
            const W = dim(T_BARK, 0.52, amb), I = dim(T_ICE, 0.3, amb);
            PG(p, [
                [88, 296],
                [82, 280],
                [92, 283],
                [136, 282],
                [148, 274],
                [142, 296],
            ], W);
            p.limb(114, 283, 2, 119, 234, 1.4, W);
            p.limb(100, 248, 1, 134, 252, 1, W);
            PG(p, [
                [102, 250],
                [131, 254],
                [128, 268],
                [118, 264],
                [106, 270],
            ], dim(T_BONE, 0.45, amb));
            for (const [x, h] of [
                [70, 26],
                [58, 14],
                [156, 34],
                [168, 18],
            ])
                PG(p, [
                    [x - 6, 298],
                    [x - 4, 298 - h * 0.6],
                    [x, 298 - h],
                    [x + 3, 298 - h * 0.7],
                    [x + 7, 298],
                ], I);
        }, '#162a4a');
    }
    /** 20: the cave of mirrors, in the mountain */
    function* vMirrors(amb) {
        const r = randomFrom(207);
        yield* layer((p) => {
            const V = dim(['#1e3c68', '#2c5684', '#3e70a0', '#6a9cc4'], 0.22, amb), I = dim(T_ICE, 0.3, amb);
            PG(p, [
                [16, 264],
                [32, 222],
                [48, 212],
                [62, 170],
                [82, 162],
                [100, 128],
                [114, 158],
                [132, 164],
                [150, 208],
                [166, 218],
                [188, 264],
            ], [V[1]]);
            PG(p, [
                [100, 128],
                [114, 158],
                [132, 164],
                [150, 208],
                [166, 218],
                [188, 264],
                [146, 264],
                [138, 210],
                [112, 180],
            ], [V[0]]);
            for (const [a, b, c, e] of [
                [62, 170, 82, 162],
                [82, 162, 100, 128],
                [32, 222, 48, 212],
                [48, 212, 62, 170],
            ])
                p.line(a, b, c, e, V[3], 3);
            for (const [a, b, c, e] of [
                [62, 176, 50, 222],
                [100, 134, 84, 186],
                [136, 172, 146, 226],
                [56, 224, 42, 262],
                [160, 224, 172, 262],
            ])
                p.line(a, b, c, e, V[2], 3);
            // the portal carved in the ice
            PG(p, [
                [70, 264],
                [70, 216],
                [82, 198],
                [100, 188],
                [118, 198],
                [130, 216],
                [130, 264],
            ], [V[3]]);
            PG(p, [
                [78, 264],
                [78, 220],
                [88, 206],
                [100, 199],
                [112, 206],
                [122, 220],
                [122, 264],
            ], ['#0c1c38']);
            for (const [a, b] of [
                [70, 240],
                [72, 216],
                [85, 196],
                [115, 196],
                [128, 216],
                [130, 240],
            ])
                p.line(a, b, a + (100 - a) * 0.28, b + (232 - b) * 0.2, V[1]);
            for (const [x, h] of [
                [90, 30],
                [100, 44],
                [110, 30],
            ])
                PG(p, [
                    [x - 4, 262],
                    [x - 3, 262 - h],
                    [x, 256 - h],
                    [x + 3, 262 - h],
                    [x + 4, 262],
                ], ['#6ec8e0', '#a8e8f4']);
            for (let x = 84; x < 118; x += 7)
                PG(p, [
                    [x, 204],
                    [x + 4, 204],
                    [x + 2, 214 + (x % 5)],
                ], I);
            for (const x of [62, 138])
                PG(p, [
                    [x - 7, 264],
                    [x - 5, 220],
                    [x, 204],
                    [x + 5, 220],
                    [x + 7, 264],
                ], I);
            for (let i = 0; i < 9; i++) {
                const x = 24 + i * 19 + int(r, -4, 4);
                if (x > 58 && x < 142)
                    continue;
                PG(p, [
                    [x - 8, 264],
                    [x - 3, 250 - (i % 3) * 5],
                    [x + 4, 254],
                    [x + 9, 264],
                ], I);
            }
        }, '#10203c');
    }
    const T_ICE = ['#1c3c5a', '#2f6488', '#5c9cb8', '#a8d8e0'], T_SNOW = ['#5a7090', '#8aa4c0', '#b8cce0', '#e4f0f8'];
    function snowFlakes(T, col, n, v) {
        for (let i = 0; i < n; i++) {
            const x = X0 + ((i * 137.5 + Math.sin(T / 900 + i) * 8) % WIDE), y = (i * 71 + T * v * (1 + (i % 3) * 0.4)) % 400;
            box(col, x | 0, y | 0, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
        }
    }
    const SN = ['#0e1a34', '#14264a', '#1e3860', '#2e5078', '#6a8cb0', '#b0c8e0'];
    /** Mountain range: side in shadow, gullies and snow trickling from the peaks. list: [x, half base, height] */
    function* range(r, list, base, c, sn) {
        yield* layer((p) => {
            for (const d of [0, -420, 420, -840])
                for (const [x0, w, h] of list) {
                    const x = d + x0;
                    if (x + w < X0 || x - w > X1)
                        continue;
                    const L = [
                        [x - w, base],
                        [x - w * 0.72, base - h * 0.34],
                        [x - w * 0.54, base - h * 0.4],
                        [x - w * 0.28, base - h * 0.76],
                        [x - w * 0.12, base - h * 0.74],
                        [x, base - h],
                    ], R = [
                        [x + w * 0.2, base - h * 0.72],
                        [x + w * 0.34, base - h * 0.76],
                        [x + w * 0.6, base - h * 0.38],
                        [x + w * 0.74, base - h * 0.42],
                        [x + w, base],
                    ];
                    PG(p, [...L, ...R], [c[1]]);
                    PG(p, [
                        [x, base - h],
                        ...R,
                        [x + w * 0.22, base],
                        [x + w * 0.3, base - h * 0.3],
                        [x + w * 0.08, base - h * 0.55],
                    ], [c[0]]);
                    for (const [a, b, e, f] of [
                        [-0.28, 0.76, -0.46, 0.3],
                        [-0.04, 0.6, -0.16, 0.2],
                        [-0.54, 0.4, -0.66, 0.08],
                    ])
                        p.line(x + w * a, base - h * b, x + w * e, base - h * f, c[2], 2);
                    PG(p, [
                        [x, base - h],
                        [x - w * 0.12, base - h * 0.74],
                        [x - w * 0.28, base - h * 0.76],
                        [x - w * 0.42, base - h * 0.56],
                        [x - w * 0.3, base - h * 0.6],
                        [x - w * 0.24, base - h * 0.44],
                        [x - w * 0.14, base - h * 0.62],
                        [x - w * 0.02, base - h * 0.52],
                        [x + w * 0.04, base - h * 0.68],
                    ], [sn[1]]);
                    PG(p, [
                        [x, base - h],
                        [x + w * 0.2, base - h * 0.72],
                        [x + w * 0.34, base - h * 0.76],
                        [x + w * 0.46, base - h * 0.57],
                        [x + w * 0.3, base - h * 0.62],
                        [x + w * 0.22, base - h * 0.5],
                        [x + w * 0.12, base - h * 0.68],
                        [x + w * 0.04, base - h * 0.68],
                    ], [sn[0]]);
                }
        }, '#10203c');
    }
    function snowField(r) {
        box('#4a6284', X0, 306, WIDE, 94);
        box('#7f9cba', X0, 306, WIDE, 2);
        box('#57708f', X0, 318, WIDE, 82);
        patches(r, '#66819f', 70, 322, 356, 20, 50);
        patches(r, '#4a6284', 50, 322, 356, 14, 40);
    }
    const TS = ['#2c3448', '#4a5670', '#5f6d88', '#7486a0', '#8a9cb4'];
    function* pass() {
        const r = randomFrom(191), amb = '#22345a';
        nightSky(r, SN);
        moon(['#20406a', '#2a4c78', '#6a90b0', '#7a9ebc']);
        for (const [x, y, s] of [
            [60, 110, 1.2],
            [280, 90, 1.1],
            [-150, 130, 1.2],
            [470, 110, 1.2],
            [700, 130, 1.1],
        ])
            cloud('#284468', x, y, s);
        yield* range(r, [
            [70, 80, 92],
            [300, 90, 110],
            [-70, 84, 100],
        ], 300, ['#1a3054', '#203a62', '#2a4872'], ['#4a6890', '#5a7aa2']);
        yield;
        yield* range(r, [
            [10, 96, 126],
            [250, 110, 158],
            [-120, 100, 146],
        ], 306, ['#203860', '#2a4874', '#3a5a88'], ['#6e8cb2', '#98b4d0']);
        yield;
        yield* vLake(amb);
        yield;
        // the walls of the pass, in snowy ledges
        yield* layer((p) => {
            const C = ['#122240', '#1c3054', '#26406a', '#3c5c8a'], N = ['#6c8cb0', '#96b4d0', '#c4daea'];
            // rock ledges one above the other: [top, right end of the left wall, start of the right one]
            const ledges = [
                [86, -2, 326],
                [126, 18, 308],
                [168, 34, 288],
                [212, 46, 270],
                [256, 66, 250],
            ];
            rep((d) => {
                ledges.forEach(([y, xr, xl], k) => {
                    const a = d + xl - 380, b = d + xr, top = [[a, y + 8]];
                    for (let x = a + 16; x < b - 14; x += int(r, 16, 28))
                        top.push([x, y + int(r, -7, 5)]);
                    top.push([b - 8, y], [b, y + 10]);
                    PG(p, [...top, [b - 3, y + 30], [b + 6, 312], [a - 6, 312], [a + 3, y + 30]], [C[1]]);
                    // ridges and fissures
                    for (let x = a + 8; x < b - 16; x += int(r, 18, 30)) {
                        const h = int(r, 26, 40);
                        PG(p, [
                            [x, y + 14],
                            [x + 9, y + 10],
                            [x + 13, y + h],
                            [x + 7, y + h + 6],
                            [x + 3, y + h - 4],
                        ], [C[2]]);
                        p.line(x, y + 14, x + 3, y + h - 4, C[3], 2);
                        p.line(x + 15, y + 14, x + 17, y + h + 4, C[0], 2);
                    }
                    p.line(b - 1, y + 11, b - 4, y + 30, C[3], 3);
                    p.line(a + 1, y + 10, a + 4, y + 30, C[3], 3);
                    // the snow on the edge, with the icicles
                    PG(p, [
                        ...top.map(([x, v]) => [x, v - 3]),
                        ...top
                            .slice()
                            .reverse()
                            .map(([x, v], i) => [x, v + 5 + (i % 2) * 6]),
                    ], [N[1]]);
                    for (let i = 0; i < top.length - 1; i++)
                        p.line(top[i][0], top[i][1] - 2, top[i + 1][0], top[i + 1][1] - 2, N[2], 2);
                    for (let x = a + 9; x < b - 6; x += int(r, 11, 22))
                        PG(p, [
                            [x, y + 7],
                            [x + 4, y + 7],
                            [x + 2, y + 13 + int(r, 0, 9)],
                        ], ['#6ea8cc']);
                    // clinging firs
                    if (k < 4)
                        for (const u of [b - 14, a + 14]) {
                            const h = 22 + ((k * 7) % 11);
                            for (let t = 0; t < 3; t++) {
                                const v = y - 1 - t * h * 0.24, w = h * (0.3 - t * 0.07);
                                PG(p, [
                                    [u - w, v],
                                    [u, v - h * 0.45],
                                    [u + w, v],
                                ], ['#16343e']);
                                p.line(u - w * 0.8, v - 1, u, v - h * 0.42, N[0], 2);
                            }
                        }
                });
            });
        }, '#0a1630');
        yield;
        snowField(r);
        yield* trail(r, TS);
        const W = dim(T_BARK, 0.25, amb), S = dim(T_SNOW, 0.3, amb), ST = dim(T_STONE, 0.25, amb), PN = dim(T_LEAF, 0.5, amb), B = dim(T_BONE, 0.15, amb);
        const fir = (p, x, b, h) => {
            RC(p, x - 4, b - 16, 8, 18, W);
            for (let i = 0; i < 4; i++) {
                const y = b - 10 - i * h * 0.21, w = h * (0.36 - i * 0.07);
                PG(p, [
                    [x - w, y],
                    [x - w * 0.3, y - h * 0.3],
                    [x + w * 0.3, y - h * 0.3],
                    [x + w, y],
                    [x + w * 0.4, y + 4],
                    [x - w * 0.4, y + 4],
                ], PN);
                PG(p, [
                    [x - w * 0.8, y - 4],
                    [x - w * 0.3, y - h * 0.3],
                    [x + w * 0.2, y - h * 0.3],
                    [x + w * 0.05, y - h * 0.12],
                    [x - w * 0.3, y - 3],
                ], S);
            }
            PG(p, [
                [x - 5, b - h * 0.93],
                [x, b - h * 1.08],
                [x + 5, b - h * 0.93],
            ], S);
        };
        yield* layer((p) => {
            rep((d) => {
                // the log hut, with the woodshed and the lantern
                RC(p, d + 214, 278, 72, 40, W);
                for (let y = 281; y < 316; y += 8) {
                    p.limb(d + 214, y + 1, 3.6, d + 286, y + 1, 3.6, W);
                    for (const a of [212, 288]) {
                        p.ball(d + a, y + 1, 3.8, 3.8, W);
                        p.ball(d + a, y + 1, 1.6, 1.6, [W[3]], false);
                    }
                }
                RC(p, d + 258, 236, 13, 30, ST);
                for (let y = 241; y < 264; y += 7)
                    p.line(d + 258, y, d + 270, y, ST[0]);
                RC(p, d + 255, 232, 19, 6, ST);
                RC(p, d + 255, 230, 19, 4, S);
                PG(p, [
                    [d + 200, 282],
                    [d + 226, 246],
                    [d + 274, 246],
                    [d + 300, 282],
                ], [W[1]]);
                PG(p, [
                    [d + 200, 278],
                    [d + 226, 244],
                    [d + 274, 244],
                    [d + 300, 278],
                    [d + 290, 276],
                    [d + 282, 282],
                    [d + 270, 275],
                    [d + 254, 280],
                    [d + 240, 274],
                    [d + 226, 281],
                    [d + 214, 276],
                ], S);
                p.line(d + 227, 245, d + 273, 245, S[3], 3);
                for (const [a, y, l] of [
                    [214, 266, 22],
                    [240, 258, 30],
                    [262, 270, 20],
                ])
                    p.line(d + a, y, d + a + l, y, S[1], 2);
                for (const a of [206, 222, 238, 250, 278, 292])
                    PG(p, [
                        [d + a, 280],
                        [d + a + 5, 280],
                        [d + a + 2.5, 288 + (a % 7)],
                    ], T_ICE);
                RC(p, d + 220, 288, 20, 19, [W[1]]);
                RC(p, d + 223, 291, 14, 13, ['#e8a03e']);
                RC(p, d + 223, 291, 14, 4, ['#ffd27a']);
                p.line(d + 230, 291, d + 230, 304, W[1], 2);
                p.line(d + 223, 298, d + 237, 298, W[1]);
                RC(p, d + 218, 307, 24, 4, S);
                PG(p, [
                    [d + 253, 318],
                    [d + 253, 292],
                    [d + 262, 285],
                    [d + 271, 292],
                    [d + 271, 318],
                ], [W[1]]);
                for (const a of [258, 264])
                    p.line(d + a, 290, d + a, 317, W[0]);
                p.dot(d + 267, 303, '#a8701c', 2);
                RC(p, d + 246, 291, 5, 7, ['#ffb648']);
                RC(p, d + 245, 289, 7, 2, ST);
                for (let j = 0; j < 3; j++)
                    for (let i = 0; i < 4 - j; i++) {
                        p.ball(d + 294 + i * 8 + j * 4, 313 - j * 7, 4, 4, W);
                        p.ball(d + 294 + i * 8 + j * 4, 313 - j * 7, 2, 2, [W[3]], false);
                    }
                RC(p, d + 292, 291, 30, 3, S);
                for (const x of [84, 176]) {
                    ashlar(p, r, d + x - 7, d + x + 7, 262, 346, [ST[0], ST[1], ST[2]]);
                    PG(p, [
                        [d + x - 10, 264],
                        [d + x - 7, 254],
                        [d + x, 248],
                        [d + x + 7, 254],
                        [d + x + 10, 264],
                    ], S);
                    p.ball(d + x, 276, 3, 3, ['#6ec8e0'], false);
                    PG(p, [
                        [d + x - 10, 348],
                        [d + x - 8, 340],
                        [d + x + 8, 340],
                        [d + x + 10, 348],
                    ], ST);
                }
                for (let i = 1; i < 9; i++) {
                    const k = i / 9, x = d + 84 + 92 * k, y = 268 + 44 * k * (1 - k);
                    PG(p, [
                        [x - 4, y],
                        [x + 4, y],
                        [x, y + 9],
                    ], dim([T_RED, HIDE, T_GOLD][i % 3].slice(1, 4), 0.3, amb));
                }
                for (let i = 0; i < 12; i++) {
                    const k = i / 12, q = (i + 1) / 12;
                    p.line(d + 84 + 92 * k, 266 + 44 * k * (1 - k), d + 84 + 92 * q, 266 + 44 * q * (1 - q), '#8a7450');
                }
                p.limb(d + 106, 354, 1.6, d + 150, 354, 1.6, W);
                p.limb(d + 150, 354, 1.6, d + 158, 344, 1.4, W);
                RC(p, d + 110, 342, 38, 5, W);
                crateP(p, d + 114, 342, 15, W);
                p.ball(d + 138, 336, 8, 7, dim(LEATHER, 0.1, amb));
                for (const x of [52, 196])
                    for (const [y, w] of [
                        [352, 16],
                        [346, 13],
                        [341, 10],
                        [336, 7],
                    ])
                        p.ball(d + x, y, w * 0.6, 3.4, ST);
                PG(p, [
                    [d + 26, 356],
                    [d + 28, 350],
                    [d + 40, 346],
                    [d + 48, 352],
                    [d + 48, 356],
                ], S);
                p.line(d + 36, 350, d + 42, 326, '#8490a6', 2);
                p.line(d + 37, 333, d + 44, 335, '#a8701c', 2);
                skullP(p, d + 294, 356, 1.1, B);
            });
            for (const x of [-36, 356, -416, 736]) {
                fir(p, x, 344, 190);
            }
            for (const x of [4, 318, -90, 420, -300])
                fir(p, x, 330, 80);
            for (let i = 0; i < 20; i++) {
                const x = int(r, X0, X1), y = int(r, 336, 357), w = int(r, 10, 20);
                rock(p, x, y, w, w * 0.55, ST);
                PG(p, [
                    [x - w * 0.4, y - w * 0.3],
                    [x - w * 0.18, y - w * 0.6],
                    [x + w * 0.25, y - w * 0.54],
                    [x + w * 0.35, y - w * 0.35],
                ], S);
            }
        });
    }
    function* lake() {
        const r = randomFrom(201), amb = '#1c3860';
        nightSky(r, SN);
        moon(['#20406a', '#2a4c78', '#6a90b0', '#7a9ebc']);
        for (const [y, c] of [
            [70, '#1c4a62'],
            [88, '#205868'],
            [106, '#1c4a62'],
        ])
            for (let x = X0; x < X1; x += 4) {
                const h = 18 + Math.round(Math.sin(x / 21 + y) * 8 + Math.sin(x / 57) * 8);
                box(c, x, y + Math.round(Math.sin(x / 64) * 16) - h, 4, h);
            }
        yield* range(r, [
            [30, 90, 96],
            [230, 124, 132],
            [-110, 94, 112],
        ], 264, ['#1e345c', '#284672', '#385886'], ['#6a88ae', '#96b2ce']);
        yield;
        yield* vMirrors(amb);
        yield;
        // ice: mirror reflections
        box('#2a4c76', X0, 262, WIDE, 138);
        box('#7a98bc', X0, 262, WIDE, 2);
        for (let y = 0; y < 34; y++)
            for (const d of [0, -420, 420, -840])
                for (const [x, w] of [
                    [30, 90],
                    [230, 120],
                    [-110, 90],
                ]) {
                    const q = w * (1 - y / 38);
                    if (y % 3 < 2)
                        box('#224068', d + x - q, 265 + y, q * 2, 1);
                }
        for (let y = 0; y < 26; y++)
            if (y % 4 < 3)
                box('#5a80a4', 222 - (26 - y) * 0.9, 266 + y, (26 - y) * 1.8, 1);
        box('#325884', X0, 308, WIDE, 92);
        patches(r, '#3e6894', 60, 276, 356, 24, 70);
        patches(r, '#284872', 40, 276, 356, 16, 50);
        for (let i = 0; i < 34; i++) {
            let x = int(r, X0, X1), y = int(r, 272, 352);
            for (let k = 0; k < 4; k++) {
                const a = x + int(r, 8, 22), b = y + int(r, -6, 6);
                line('#8ab0cc', x, y, a, b);
                if (k === 1)
                    line('#8ab0cc', a, b, a + int(r, -6, 8), b + 8);
                x = a;
                y = b;
            }
        }
        yield* trail(r, ['#24385a', '#4a6284', '#5d7898', '#7c98b4', '#93acc4']);
        const S = dim(T_SNOW, 0.3, amb), W = dim(T_BARK, 0.3, amb), IC = dim(T_ICE, 0.25, amb), B = dim(T_BONE, 0.15, amb), ST = dim(T_STONE, 0.3, amb);
        yield* layer((p) => {
            rep((d) => {
                // trapped ship: planking, sterncastle, two masts and tattered sails
                const hull = [
                    [d + 188, 316],
                    [d + 176, 280],
                    [d + 204, 282],
                    [d + 206, 290],
                    [d + 276, 290],
                    [d + 280, 268],
                    [d + 312, 264],
                    [d + 298, 316],
                ];
                PG(p, hull, [W[2]]);
                for (const y of [296, 303, 310]) {
                    p.line(d + 182, y, d + 302, y, W[1]);
                    for (let x = 190 + (y % 3) * 9; x < 298; x += 24)
                        p.line(d + x, y - 6, d + x, y - 1, W[1]);
                }
                p.line(d + 177, 281, d + 204, 283, W[3], 3);
                p.line(d + 204, 290, d + 276, 290, W[3], 3);
                p.line(d + 280, 269, d + 312, 265, W[3], 3);
                for (const a of [286, 298])
                    RC(p, d + a, 275, 6, 8, ['#0c1426']);
                for (const a of [214, 232, 250])
                    p.ball(d + a, 300, 3, 3, ['#0c1426'], false);
                p.line(d + 176, 280, d + 156, 262, W[2], 3);
                p.limb(d + 244, 290, 3.4, d + 252, 182, 2, W);
                p.limb(d + 290, 266, 2.4, d + 294, 214, 1.6, W);
                const sail = dim(T_BONE, 0.36, amb);
                for (const [pts, yard] of [
                    [
                        [
                            [d + 222, 202],
                            [d + 276, 208],
                            [d + 274, 228],
                            [d + 266, 222],
                            [d + 258, 234],
                            [d + 250, 224],
                            [d + 240, 232],
                            [d + 232, 222],
                            [d + 224, 228],
                        ],
                        [218, 201, 280, 209],
                    ],
                    [
                        [
                            [d + 218, 240],
                            [d + 280, 245],
                            [d + 276, 272],
                            [d + 268, 262],
                            [d + 260, 278],
                            [d + 252, 266],
                            [d + 240, 274],
                            [d + 230, 260],
                            [d + 220, 270],
                        ],
                        [212, 238, 286, 246],
                    ],
                ]) {
                    PG(p, pts, [sail[1]]);
                    for (const a of [236, 254])
                        p.line(d + a, yard[1] + 4, d + a - 2, yard[1] + 22, sail[0], 2);
                    p.line(d + yard[0], yard[1], d + yard[2], yard[3], W[2], 4);
                    for (let a = yard[0] + 6; a < yard[2] - 4; a += 11)
                        PG(p, [
                            [d + a, yard[1] + 3],
                            [d + a + 4, yard[1] + 3],
                            [d + a + 2, yard[1] + 8 + (a % 5)],
                        ], T_ICE);
                }
                for (const [a, b] of [
                    [157, 263],
                    [200, 282],
                    [284, 268],
                ])
                    p.line(d + 251, 186, d + a, b, '#8a7450');
                PG(p, [
                    [d + 252, 182],
                    [d + 274, 186],
                    [d + 266, 190],
                    [d + 272, 196],
                    [d + 252, 193],
                ], dim(T_RED, 0.3, amb));
                p.line(d + 180, 283, d + 300, 268, S[2]);
                for (const [a, b] of [
                    [180, 18],
                    [206, 12],
                    [272, 14],
                    [306, 20],
                ])
                    PG(p, [
                        [d + a - 10, 318],
                        [d + a - 4, 318 - b],
                        [d + a + 3, 318 - b * 1.2],
                        [d + a + 11, 318],
                    ], IC);
                // the fisherman's hole
                p.ball(d + 66, 344, 17, 6, IC);
                p.ball(d + 66, 344, 12, 4, ['#12243e'], false);
                RC(p, d + 34, 334, 18, 12, W);
                p.limb(d + 48, 332, 1, d + 68, 316, 0.8, W);
                p.line(d + 68, 316, d + 68, 342, '#a8a2c0');
                p.ball(d + 90, 348, 6, 2.6, ST);
                p.dot(d + 93, 347, K);
                PG(p, [
                    [d + 84, 348],
                    [d + 79, 345],
                    [d + 79, 351],
                ], ST);
                // someone under the ice
                p.ball(d + 146, 340, 22, 8, IC);
                p.ball(d + 146, 340, 18, 6, ['#1c3658'], false);
                skullP(p, d + 140, 344, 1, dim(B, 0.3, '#1c3658'));
                p.limb(d + 150, 341, 1.4, d + 160, 337, 1, dim(B, 0.3, '#1c3658'));
                for (const [x, h] of [
                    [8, 50],
                    [112, 26],
                    [314, 44],
                    [180, 16],
                ])
                    PG(p, [
                        [d + x - h * 0.3, 354],
                        [d + x - h * 0.2, 354 - h * 0.6],
                        [d + x, 354 - h],
                        [d + x + h * 0.16, 354 - h * 0.7],
                        [d + x + h * 0.34, 354],
                    ], IC);
            });
            for (const x of [-38, 358, -418, 738]) {
                for (const [a, h, w] of [
                    [-14, 170, 18],
                    [14, 130, 16],
                    [0, 230, 20],
                ]) {
                    PG(p, [
                        [x + a - w, 346],
                        [x + a - w * 0.8, 346 - h * 0.8],
                        [x + a - 2, 346 - h],
                        [x + a + w * 0.7, 346 - h * 0.76],
                        [x + a + w, 346],
                    ], IC);
                    p.line(x + a - w * 0.3, 346 - h * 0.8, x + a - w * 0.1, 330, IC[3]);
                }
            }
            for (let i = 0; i < 16; i++) {
                const x = int(r, X0, X1), y = int(r, 336, 357);
                PG(p, [
                    [x - 12, y],
                    [x - 6, y - 5],
                    [x + 6, y - 6],
                    [x + 13, y],
                ], S);
            }
        });
    }
    // Two small cracks: at the foot of the fourth mirror and at the top left of the second.
    // Each branch is a polyline, with points relative to the point of impact
    const CRACKS = [
        {
            at: [228, 289],
            branches: [
                [
                    [0, 0],
                    [-3, -7],
                    [-1, -14],
                    [-6, -22],
                    [-5, -29],
                ],
                [
                    [0, 0],
                    [-7, -3],
                    [-12, -10],
                    [-19, -12],
                ],
                [
                    [0, 0],
                    [5, -6],
                    [6, -13],
                    [11, -19],
                ],
                [
                    [0, 0],
                    [8, -1],
                    [13, -5],
                ],
                [
                    [-1, -14],
                    [5, -19],
                ],
                [
                    [-12, -10],
                    [-13, -17],
                ],
                [
                    [-3, -7],
                    [5, -6],
                ],
                [
                    [-7, -3],
                    [-3, -7],
                ],
            ],
        },
        {
            at: [78, 197],
            branches: [
                [
                    [0, 0],
                    [7, 3],
                    [12, 10],
                    [20, 12],
                    [25, 18],
                ],
                [
                    [0, 0],
                    [3, 8],
                    [2, 15],
                    [7, 23],
                ],
                [
                    [0, 0],
                    [8, -4],
                    [11, -11],
                ],
                [
                    [12, 10],
                    [11, 17],
                ],
                [
                    [7, 3],
                    [13, 1],
                ],
                [
                    [7, 3],
                    [3, 8],
                ],
            ],
        },
    ];
    function cracks() {
        // they repeat with the scene
        for (const d of [0, -380, 380, -760, 760])
            for (const { at: [ox, oy], branches, } of CRACKS) {
                branches.forEach((points) => points.slice(1).forEach(([x, y], n) => {
                    const [a, b] = points[n], thick = 1;
                    line('#16305a', d + ox + a + 1, oy + b + 1, d + ox + x + 1, oy + y + 1, thick);
                    line(n < 1 ? '#7cc0d8' : '#4e86ac', d + ox + a, oy + b, d + ox + x, oy + y, thick);
                }));
                box('#a8d8e0', d + ox, oy, 1, 1);
            }
    }
    /** The puppets on the ground are the boss's (js/art/mimeth.js), sculpted small and a little in shadow */
    const PUPPET_POSES = {
        sit: { ...DOLL_POSES.heap0, cut: false, broken: false },
        bow: DOLL_POSES.bow,
        show: DOLL_POSES.show,
        dance: {
            hands: [
                [-26, 16],
                [30, 36],
            ],
            knees: [
                [-9, 66],
                [19, 60],
            ],
            feet: [
                [-12, 76],
                [24, 66],
            ],
            head: [3, 0],
            droop: -2,
        },
        fling: DOLL_POSES.fling,
        rest: DOLL_POSES.rest1,
    };
    function puppet(p, x, base, s, pose, amb, shade = 0.16) {
        const X = (a) => x + (a - MIM_AXIS) * s, Y = (b) => base + (b - MIM_FEET + 2) * s, C = (c) => (Array.isArray(c) ? dim(c, shade, amb) : c);
        doll({
            ball: (a, b, rx, ry, c, ...more) => p.ball(X(a), Y(b), rx * s, ry * s, C(c), ...more),
            limb: (a, b, r, c, d, q, ramp) => p.limb(X(a), Y(b), r * s, X(c), Y(d), q * s, C(ramp)),
            poly: (path, c, ...more) => {
                let n = 0;
                p.poly(path.replace(/-?\d*\.?\d+/g, (v) => (n++ % 2 ? Y(+v) : X(+v)).toFixed(1)), C(c), ...more);
            },
            // small, the cracks of the face would only be noise
            line: (a, b, c, d, col, w) => col !== CRACK && p.line(X(a), Y(b), X(c), Y(d), col, w),
        }, // the doll draws only with these four
        PUPPET_POSES[pose]);
    }
    function* mirrors() {
        const r = randomFrom(211), amb = '#16284a', IC = dim(T_ICE, 0.34, amb), V = dim(['#16305a', '#234878', '#346494', '#5488b4'], 0.3, amb);
        yield* layer((p) => {
            RC(p, X0, 0, WIDE, 310, [V[1]]);
            // ice wall: faceted columns, with the edge in light
            for (let x = X0; x < X1;) {
                const w = int(r, 16, 34), y = int(r, 6, 70), m = x + int(r, 5, w - 5);
                PG(p, [
                    [x, 310],
                    [x, y + 16],
                    [m, y],
                    [x + w, y + 22],
                    [x + w, 310],
                ], [mix(V[0], V[1], r())]);
                PG(p, [
                    [x, 310],
                    [x, y + 16],
                    [m, y],
                    [m - 3, y + 30],
                    [x + 4, y + 40],
                    [x + 4, 310],
                ], [V[1]]);
                p.line(m, y, m - 3, y + 30, mix(V[1], V[2], 0.8), 2);
                p.line(x + 1, y + 18, x + 1, 310, mix(V[1], V[2], 0.5));
                for (let i = 0; i < 2; i++) {
                    const a = x + int(r, 4, w - 8), b = int(r, y + 40, 270);
                    p.line(a, b, a + 6, b - 12, mix(V[1], V[2], 0.6));
                }
                x += w;
            }
            const fig = (x, b, s, C) => {
                PG(p, [
                    [x - 11 * s, b],
                    [x - 9 * s, b - 24 * s],
                    [x + 9 * s, b - 24 * s],
                    [x + 11 * s, b],
                ], C);
                p.ball(x, b - 31 * s, 10 * s, 10 * s, C);
                p.ball(x, b - 29 * s, 6 * s, 6 * s, ['#0c1426'], false);
            };
            rep((d) => {
                // mirrors on a base, with an ice frame and a spire: the ranger in each, but not all of them are him
                for (const [x, q, y, t] of [
                    [36, 24, 176, 0],
                    [98, 22, 192, 1],
                    [222, 22, 192, 2],
                    [284, 24, 176, 3],
                    [160, 34, 186, 4],
                ]) {
                    const m = d + x;
                    PG(p, [
                        [m - q - 8, 296],
                        [m - q - 8, y + 2],
                        [m - q * 0.55, y - 32],
                        [m, y - 46],
                        [m + q * 0.55, y - 32],
                        [m + q + 8, y + 2],
                        [m + q + 8, 296],
                    ], [IC[1]]);
                    PG(p, [
                        [m - q - 8, 296],
                        [m - q - 8, y + 2],
                        [m - q * 0.55, y - 32],
                        [m, y - 46],
                        [m, y - 39],
                        [m - q * 0.5, y - 27],
                        [m - q - 2, y + 4],
                        [m - q - 2, 296],
                    ], [IC[3]]);
                    PG(p, [
                        [m - q, 292],
                        [m - q, y + 4],
                        [m - q * 0.45, y - 24],
                        [m, y - 34],
                        [m + q * 0.45, y - 24],
                        [m + q, y + 4],
                        [m + q, 292],
                    ], ['#1a3a64']);
                    PG(p, [
                        [m - q, 292],
                        [m - q, y + 40],
                        [m + q, y + 10],
                        [m + q, y + 34],
                        [m - q, y + 66],
                    ], ['#20456e']);
                    for (const side of [-1, 1]) {
                        PG(p, [
                            [m + side * (q + 8), y + 14],
                            [m + side * (q + 14), y - 12],
                            [m + side * (q + 3), y - 4],
                        ], IC);
                        for (let v = y + 26; v < 290; v += 30)
                            PG(p, [
                                [m + side * (q + 2), v],
                                [m + side * (q + 5), v - 6],
                                [m + side * (q + 8), v],
                                [m + side * (q + 5), v + 6],
                            ], [IC[2]]);
                    }
                    PG(p, [
                        [m - 6, y - 40],
                        [m - 3, y - 58],
                        [m, y - 64],
                        [m + 3, y - 58],
                        [m + 6, y - 40],
                    ], IC);
                    p.ball(m, y - 40, 4, 4, ['#6ec8e0', '#d8f6ff'], false);
                    ashlar(p, r, m - q - 11, m + q + 11, 294, 310, [V[0], V[2], V[3]]);
                    PG(p, [
                        [m - q - 13, 297],
                        [m - q - 13, 292],
                        [m + q + 13, 292],
                        [m + q + 13, 297],
                    ], [IC[2]]);
                    const C = dim(['#1f4a38', '#35754c', '#5fa563'], 0.52, '#1a3a64');
                    // in the middle mirror there is not the ranger but the faceless jester
                    if (t === 4)
                        puppet(p, m, 290, 0.85, 'rest', '#1a3a64', 0.42);
                    else {
                        fig(d + x, 290, 1.1, C);
                        const b = 290 - 31 * 1.1, eyes = t === 1 ? '#ff3b3b' : '#a8d8e0';
                        p.dot(d + x - 3, b + 2, eyes, 2);
                        p.dot(d + x + 3, b + 2, eyes, 2);
                    }
                    for (const a of [0, 6])
                        p.line(d + x - q * 0.7 + a, y + 28, d + x - q * 0.2 + a, y - 4, '#7cc0d8');
                }
            });
            ledge(p, 118, IC, 34);
            for (let x = X0 + 4; x < X1; x += 17)
                PG(p, [
                    [x, 131],
                    [x + 7, 131],
                    [x + 3.5, 140 + (x % 5) * 3],
                ], IC);
        });
        cracks();
        yield;
        box('#1e3a62', X0, 306, WIDE, 94);
        box(K, X0, 305, WIDE, 2);
        box('#264872', X0, 318, WIDE, 82);
        patches(r, '#325a86', 70, 322, 356, 20, 56);
        patches(r, '#1e3a62', 50, 322, 356, 14, 38);
        for (let j = 0, y = 307; y < 398; j++) {
            const h = 7 + j * 3;
            box('#152c50', X0, y, WIDE, 1);
            for (let x = X0 - (j % 2) * (12 + j * 4); x < X1; x += 30 + j * 9) {
                box('#152c50', x, y, 1, h);
                box('#3a6490', x + 2, y + 1, 10 + j * 3, 1);
            }
            y += h;
        }
        // the reflection of the mirrors on the ice
        for (const d of [-380, 0, 380])
            for (const [x, q] of [
                [36, 24],
                [98, 22],
                [160, 34],
                [222, 22],
                [284, 24],
            ])
                for (let y = 0; y < 34; y += 3)
                    box('#5a90b8', d + x - q + y / 3, 312 + y, (q - y / 3) * 2 * (y % 2 ? 0.7 : 0.4), 1);
        yield* trail(r, ['#1e3152', '#3c5476', '#4e688a', '#6a86a4', '#8098b4']);
        yield* layer((p) => {
            rep((d) => {
                PG(p, [
                    [d - 66, 328],
                    [d - 56, 200],
                    [d - 62, 60],
                    [d - 70, -2],
                    [d + 10, -2],
                    [d + 2, 70],
                    [d - 6, 190],
                    [d + 6, 328],
                ], V);
                for (const [a, y] of [
                    [-50, 30],
                    [-30, 90],
                    [-44, 150],
                    [-24, 210],
                    [-46, 260],
                ])
                    PG(p, [
                        [d + a - 8, y + 30],
                        [d + a - 4, y - 14],
                        [d + a + 4, y - 26],
                        [d + a + 10, y + 8],
                        [d + a + 6, y + 34],
                    ], IC);
                // crystals in groups, big and small, and the jester puppets left here and there
                const ice = dim(T_ICE, 0.12, amb);
                for (const [x, y, q] of [
                    [4, 352, 1.5],
                    [44, 357, 0.7],
                    [114, 350, 1.3],
                    [128, 356, 0.8],
                    [176, 355, 1],
                    [228, 352, 0.7],
                    [306, 350, 1.6],
                    [326, 357, 0.8],
                ])
                    crystal(p, d + x, y, q, ice);
                for (const [x, y, q, pose] of [
                    [24, 355, 0.56, 'sit'],
                    [96, 356, 0.46, 'bow'],
                    [151, 356, 0.64, 'dance'],
                    [204, 356, 0.4, 'rest'],
                    [288, 356, 0.58, 'fling'],
                    [352, 356, 0.48, 'show'],
                ])
                    puppet(p, d + x, y, q, pose, amb);
            });
            teeth(p, r, IC, 10, 24, 40);
            // braziers of cold fire
            for (const x of BRAZIERS) {
                for (const side of [-1, 1])
                    p.line(x, 334, x + side * 8, 350, T_STONE[1], 3);
                PG(p, [
                    [x - 10, 326],
                    [x + 10, 326],
                    [x + 6, 336],
                    [x - 6, 336],
                ], dim(T_STONE, 0.2, amb));
            }
        });
    }
    const BRAZIERS = [-380, 0, 380].flatMap((d) => [d + 66, d + 254]);
    /** Blue flames in the braziers, and a glow sliding over the mirrors */
    function mirrorsLive(T) {
        BRAZIERS.forEach((x, i) => {
            for (const [w, h, c] of [
                [7, 18, '#3a86b8'],
                [4.5, 12, '#7cd4ec'],
                [2, 6, '#e4fbff'],
            ])
                for (let y = 0; y < h; y++) {
                    const k = y / h, q = Math.max(1, Math.round(w * (1 - k)));
                    box(c, Math.round(x + Math.sin(T / 130 + y / 3 + i) * 2 * k - q), 325 - y, q * 2, 1);
                }
        });
        const f = (T / 2600) % 3;
        if (f < 1)
            for (const d of [-380, 0, 380])
                for (const [x, q, y] of [
                    [36, 24, 176],
                    [98, 22, 192],
                    [160, 34, 186],
                    [222, 22, 192],
                    [284, 24, 176],
                ]) {
                    g.globalAlpha = 0.35;
                    for (let a = 0; a < q * 2; a += 2) {
                        const v = y + 4 + f * 100 - a;
                        if (v > y && v < 286)
                            box('#d8f6ff', d + x - q + a, Math.round(v), 2, 4);
                    }
                    g.globalAlpha = 1;
                }
    }
    return [
        { paint: pass, live: (T) => snowFlakes(T, '#c8dcec', 90, 0.03), glow: '140,210,255' },
        { paint: lake, live: (T) => snowFlakes(T, '#c8dcec', 34, 0.016), glow: '140,210,255' },
        { paint: mirrors, live: mirrorsLive, glow: '140,210,255' },
    ];
})();
