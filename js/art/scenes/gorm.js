"use strict";
// Toward Gorm's lair: stone quarry, mine, heart of the mountain
const ROAD_TO_GORM = (() => {
    const { PG, RC, arcP, nightSky, moon, cloud, dim, T_BARK, T_IRON, layer, X0, WIDE, int, X1, rep, post, K, patches, trail, rock, crateP, barrelP, skullP, T_BONE, T_GOLD, disc, ledge, caveFloor, ashlar, flame, } = SceneKit;
    /** 16: the mouth of the mine */
    function vMine(p, d, W) {
        const x = d + 262, b = 308;
        PG(p, [
            [x - 24, b],
            [x - 20, b - 48],
            [x + 20, b - 48],
            [x + 24, b],
        ], ['#100d14']);
        PG(p, [
            [x - 13, b],
            [x - 11, b - 32],
            [x + 11, b - 32],
            [x + 13, b],
        ], ['#1e1614']);
        for (const s of [-1, 1])
            PG(p, [
                [x + s * 25 - 4, b],
                [x + s * 21 - 4, b - 48],
                [x + s * 21 + 4, b - 48],
                [x + s * 25 + 4, b],
            ], W);
        RC(p, x - 29, b - 54, 58, 8, W);
        p.line(x, b - 46, x, b - 38, '#545e72');
        RC(p, x - 4, b - 38, 8, 10, ['#7a3c10']);
        RC(p, x - 2, b - 36, 4, 7, ['#ffd070']);
    }
    /** 17: the heart, at the end of the gallery */
    function vHeart(p, d, O) {
        for (const [w, h, c] of [
            [25, 46, '#24161a'],
            [19, 36, '#3a201c'],
            [13, 27, '#5a2e1c'],
        ])
            PG(p, [
                [d + 160 - w, 310],
                [d + 160 - w, 310 - h * 0.7],
                [d + 160 - w * 0.5, 310 - h],
                [d + 160 + w * 0.5, 310 - h],
                [d + 160 + w, 310 - h * 0.7],
                [d + 160 + w, 310],
            ], [c]);
        PG(p, [
            [d + 160, 284],
            [d + 167, 291],
            [d + 166, 301],
            [d + 160, 306],
            [d + 154, 301],
            [d + 153, 291],
        ], O);
    }
    function* quarry() {
        const r = randomFrom(161), amb = '#1c2836';
        nightSky(r, ['#0e1a2a', '#152638', '#20364a', '#30485a', '#506c80', '#93a8bc']);
        moon(['#22384a', '#2c4456', '#527688', '#5e8494']);
        for (const [x, y, s] of [
            [60, 110, 1],
            [290, 90, 1],
            [-150, 120, 1.1],
            [470, 110, 1],
        ])
            cloud('#20364a', x, y, s);
        const L = (k) => dim(['#26262e', '#40424c', '#5e626e', '#868c98'], k, amb), W = dim(T_BARK, 0.2, amb), I = T_IRON;
        const S = [L(0.42)[0], L(0.42)[1], L(0.42)[2], L(0.42)[3]], R = ['#12161e', '#1e2430', '#2b3442', '#465266'], R2 = ['#171c27', '#28303e', '#38414f', '#566274'];
        /* a stepped quarry wall: squared blocks, lit edge, snow of dust */
        const terraces = (p, steps, c) => {
            for (const [a, b, y] of steps) {
                ashlar(p, r, a, b, y, 310, c);
                PG(p, [
                    [a - 2, y],
                    [b + 2, y],
                    [b + 2, y + 5],
                    [a - 2, y + 5],
                ], [c[2]]);
                p.line(a - 1, y + 1, b + 1, y + 1, '#6a788e', 2);
                for (let x = a + 8; x < b - 6; x += int(r, 17, 30))
                    p.line(x, y + 8, x, y + int(r, 16, 34), c[0], 2);
            }
        };
        // the distant walls
        yield* layer((p) => {
            rep((d) => {
                terraces(p, [
                    [d - 30, d + 36, 112],
                    [d + 36, d + 72, 146],
                    [d + 72, d + 116, 184],
                    [d + 116, d + 204, 204],
                    [d + 204, d + 248, 178],
                    [d + 248, d + 290, 138],
                    [d + 290, d + 350, 108],
                ], R);
            });
        }, '#0b0f18');
        yield;
        yield* layer((p) => {
            rep((d) => {
                const x = d + 160;
                terraces(p, [
                    [d - 34, d + 26, 186],
                    [d + 26, d + 62, 232],
                    [d + 258, d + 296, 226],
                    [d + 296, d + 346, 184],
                ], R2);
                // Gorm's colossus coming out of the wall: shoulders, fists, head
                PG(p, [
                    [x - 92, 310],
                    [x - 96, 246],
                    [x - 76, 214],
                    [x - 46, 206],
                    [x - 30, 224],
                    [x + 30, 224],
                    [x + 46, 206],
                    [x + 76, 214],
                    [x + 96, 246],
                    [x + 92, 310],
                ], [S[1]]);
                PG(p, [
                    [x - 92, 310],
                    [x - 96, 246],
                    [x - 76, 214],
                    [x - 46, 206],
                    [x - 52, 224],
                    [x - 76, 232],
                    [x - 78, 310],
                ], [S[2]]);
                PG(p, [
                    [x + 78, 310],
                    [x + 76, 232],
                    [x + 46, 206],
                    [x + 76, 214],
                    [x + 96, 246],
                    [x + 92, 310],
                ], [S[0]]);
                for (const side of [-1, 1]) {
                    // the arm and the fist resting on the ground
                    PG(p, [
                        [x + side * 58, 246],
                        [x + side * 92, 244],
                        [x + side * 100, 282],
                        [x + side * 66, 284],
                    ], [S[side < 0 ? 2 : 1]]);
                    PG(p, [
                        [x + side * 56, 280],
                        [x + side * 102, 278],
                        [x + side * 108, 294],
                        [x + side * 104, 312],
                        [x + side * 54, 312],
                        [x + side * 52, 292],
                    ], [S[side < 0 ? 2 : 1]]);
                    p.line(x + side * 54, 290, x + side * 104, 287, S[3], 3);
                    for (let k = 0; k < 4; k++)
                        p.line(x + side * (62 + k * 11), 292, x + side * (62 + k * 11), 311, R[0], 2);
                    p.line(x + side * 58, 248, x + side * 90, 246, S[3], 3);
                }
                const Y = -44;
                const P = (pts, c) => PG(p, pts.map(([a, b]) => [x + a, b + Y]), [c]);
                P([
                    [-40, 300],
                    [-50, 252],
                    [-40, 204],
                    [-20, 180],
                    [20, 180],
                    [40, 204],
                    [50, 252],
                    [40, 300],
                ], S[1]);
                P([
                    [-40, 300],
                    [-50, 252],
                    [-40, 204],
                    [-20, 180],
                    [-12, 200],
                    [-30, 226],
                    [-32, 300],
                ], S[2]);
                P([
                    [30, 300],
                    [30, 226],
                    [20, 180],
                    [40, 204],
                    [50, 252],
                    [40, 300],
                ], S[0]);
                p.line(x - 19, 180 + Y, x + 19, 180 + Y, S[3], 3);
                P([
                    [-43, 222],
                    [-6, 232],
                    [6, 232],
                    [43, 222],
                    [41, 237],
                    [4, 245],
                    [-4, 245],
                    [-41, 237],
                ], S[3]);
                for (const side of [-1, 1]) {
                    P([
                        [side * 34, 242],
                        [side * 9, 247],
                        [side * 13, 260],
                        [side * 32, 257],
                    ], '#0c0f16');
                    p.line(x + side * 27, 252 + Y, x + side * 17, 253 + Y, '#f08a24', 3);
                    p.dot(x + side * 20, 252 + Y, '#ffd27a', 2);
                }
                P([
                    [-6, 238],
                    [6, 238],
                    [12, 274],
                    [-12, 274],
                ], S[2]);
                P([
                    [2, 238],
                    [6, 238],
                    [12, 274],
                    [3, 274],
                ], S[1]);
                P([
                    [-28, 281],
                    [28, 281],
                    [24, 297],
                    [-24, 297],
                ], '#0c0f16');
                for (let a = -22; a < 22; a += 9)
                    P([
                        [a, 281],
                        [a + 7, 281],
                        [a + 6, 289],
                        [a + 1, 289],
                    ], S[2]);
                P([
                    [-32, 298],
                    [32, 298],
                    [22, 310],
                    [-22, 310],
                ], S[2]);
                for (const [a, b, c, e] of [
                    [-16, 182, -9, 204],
                    [-9, 204, -17, 219],
                    [24, 208, 36, 226],
                    [-42, 262, -30, 276],
                ])
                    p.line(x + a, b + Y, x + c, e + Y, R[0], 2);
                for (const [a, b, c, e] of [
                    [-70, 222, -58, 250],
                    [-58, 250, -68, 270],
                    [66, 226, 80, 240],
                ])
                    p.line(x + a, b, x + c, e, R[0], 2);
                // the stonecutters' scaffolding, in decks
                for (const a of [-58, -46, 46, 58])
                    p.line(x + a, 280, x + a, 140, W[1], 4);
                for (const y of [150, 188, 226, 262])
                    for (const side of [-1, 1]) {
                        p.line(x + side * 66, y, x + side * 32, y, W[3], 4);
                        p.line(x + side * 58, y + 3, x + side * 46, y + 34, W[2], 2);
                        p.line(x + side * 46, y + 3, x + side * 58, y + 34, W[2], 2);
                    }
                for (const a of [42, 48, 54])
                    p.line(x - a - 2, 188, x - a - 2, 260, W[2]);
                for (let y = 192; y < 260; y += 7)
                    p.line(x - 56, y, x - 42, y, W[3]);
                // the crane on the step, with the hanging block
                post(p, d + 12, 84, 186, 7, W);
                p.limb(d + 12, 134, 3, d + 68, 90, 2.4, W);
                p.limb(d + 12, 88, 3, d + 72, 90, 2.2, W);
                p.line(d + 70, 92, d + 70, 132, '#8a7450');
                p.ball(d + 70, 92, 4, 4, I);
                p.line(d + 58, 144, d + 70, 132, '#8a7450');
                p.line(d + 82, 144, d + 70, 132, '#8a7450');
                ashlar(p, r, d + 56, d + 86, 144, 164, [R[0], S[2], S[3]]);
                p.ball(d + 12, 170, 10, 10, W);
                p.ball(d + 12, 170, 3, 3, I);
                // blocks ready on the steps
                for (const [u, v] of [
                    [322, 184],
                    [272, 226],
                    [42, 232],
                ])
                    ashlar(p, r, d + u - 12, d + u + 12, v - 14, v, [R[0], S[2], S[3]]);
                // the mouth of the mine
                vMine(p, d, W);
            });
        }, '#0b0f18');
        yield;
        box('#2c303a', X0, 308, WIDE, 92);
        box(K, X0, 307, WIDE, 2);
        box('#343844', X0, 320, WIDE, 80);
        patches(r, '#40444f', 70, 322, 356, 18, 46);
        patches(r, '#2c303a', 50, 322, 356, 14, 38);
        yield* trail(r, ['#22212a', '#3a383e', '#4a474a', '#605b5a', '#7e7872']);
        yield* layer((p) => {
            rep((d) => {
                // stacked squared blocks
                const C = [mix(S[0], '#000000', 0.2), S[2], S[3]];
                for (const [x, y, w, h] of [
                    [232, 352, 34, 18],
                    [268, 352, 30, 18],
                    [248, 334, 32, 16],
                    [4, 354, 30, 18],
                    [-58, 346, 38, 24],
                ]) {
                    ashlar(p, r, d + x - w / 2, d + x + w / 2, y - h, y, C);
                    p.line(d + x - w / 2, y - h + 1, d + x + w / 2, y - h + 1, S[3], 2);
                }
                // the boulder cart
                PG(p, [
                    [d + 92, 346],
                    [d + 88, 328],
                    [d + 144, 328],
                    [d + 140, 346],
                ], [W[2]]);
                p.line(d + 88, 329, d + 144, 329, W[3], 3);
                for (const [a, b] of [
                    [100, 328],
                    [116, 322],
                    [132, 328],
                ])
                    rock(p, d + a, b + 2, 20, 15, S);
                for (const a of [100, 132]) {
                    p.ball(d + a, 348, 8, 8, W.slice(0, 3));
                    p.ball(d + a, 348, 2.6, 2.6, I);
                }
                // sledgehammer, chisel, pickaxe
                for (const [x, m] of [
                    [176, 1],
                    [54, -1],
                    [306, 1],
                ]) {
                    p.line(d + x, 356, d + x + 13 * m, 326, '#74502e', 3);
                    p.line(d + x + 5 * m, 328, d + x + 24 * m, 336, I[2], 3);
                    p.line(d + x + 5 * m, 328, d + x + m, 335, I[1], 3);
                }
                skullP(p, d + 72, 356, 1, T_BONE);
            });
            for (let i = 0; i < 34; i++)
                rock(p, int(r, X0, X1), int(r, 340, 358), int(r, 8, 16), int(r, 5, 10), S);
        }, '#0b0f18');
        yield;
    }
    const QTORCH = [-380, 0, 380].flatMap((d) => [d + 96, d + 224, d + 30]);
    /** The torches of the work site */
    function quarryLive(T) {
        QTORCH.forEach((x, i) => {
            box('#3a2418', x - 1, 280, 3, 24);
            box('#5c6478', x - 4, 276, 9, 5);
            flame(T, x, 276, 4, 15, i * 1.7);
        });
    }
    const MLAMP = [60, 260, -320, -120, 440, 640, 820, -500];
    const EARTH = ['#171216', '#2a2228', '#41353a', '#655458'], TIMBER = ['#23140d', '#43281a', '#65401f', '#8e6234'], ORE = ['#6a2e0e', '#b85a18', '#ee9a2e', '#ffe08a'], IRONS = ['#232733', '#3c4252', '#5c6478', '#8490a6'];
    /** The gold veins in the rock: [x, y, points of the vein] */
    const VEINS = [
        [
            22,
            70,
            [
                [0, 0],
                [16, 10],
                [14, 26],
                [30, 38],
                [28, 52],
            ],
        ],
        [
            292,
            96,
            [
                [0, 0],
                [-14, 14],
                [-8, 28],
                [-24, 42],
                [-22, 58],
            ],
        ],
        [
            58,
            160,
            [
                [0, 0],
                [10, 12],
                [26, 14],
            ],
        ],
        [
            252,
            58,
            [
                [0, 0],
                [-16, 6],
                [-20, 22],
            ],
        ],
    ];
    /** A beam: lit on top, in shadow below, with the nails */
    function beam(p, x0, y0, x1, y1, w) {
        p.line(x0, y0, x1, y1, TIMBER[1], w);
        p.line(x0 - w * 0.25, y0 - w * 0.25, x1 - w * 0.25, y1 - w * 0.25, TIMBER[2], Math.max(1, w * 0.4));
        for (const [x, y] of [
            [x0, y0],
            [x1, y1],
        ])
            p.dot(x, y, IRONS[3], w > 5 ? 2 : 1);
    }
    /** A loaded mine cart */
    function cart(p, x, y, s, load) {
        for (const [a, h, c] of [
            [-13, 7, 0],
            [0, 11, 1],
            [12, 6, 0],
        ])
            PG(p, [
                [x + (a - 8) * s, y - 22 * s],
                [x + (a - 3) * s, y - (22 + h) * s],
                [x + (a + 4) * s, y - (21 + h) * s],
                [x + (a + 9) * s, y - 22 * s],
            ], load.slice(c, c + 3));
        PG(p, [
            [x - 24 * s, y - 24 * s],
            [x + 24 * s, y - 24 * s],
            [x + 18 * s, y - 4 * s],
            [x - 18 * s, y - 4 * s],
        ], [IRONS[2]]);
        PG(p, [
            [x + 8 * s, y - 24 * s],
            [x + 24 * s, y - 24 * s],
            [x + 18 * s, y - 4 * s],
            [x + 6 * s, y - 4 * s],
        ], [IRONS[1]]);
        p.line(x - 25 * s, y - 23 * s, x + 25 * s, y - 23 * s, IRONS[3], Math.max(1, 3 * s));
        for (const a of [-12, 12]) {
            p.ball(x + a * s, y, 6 * s, 6 * s, [IRONS[0], IRONS[1], IRONS[2]]);
            p.dot(x + a * s, y, IRONS[3], Math.max(1, 2 * s));
        }
    }
    /** A crate of dynamite: planks, iron corners, the red label and the sticks poking out */
    function dynamite(p, x, y, w) {
        const h = w * 0.8;
        for (const a of [-0.24, 0, 0.24]) {
            PG(p, [
                [x + a * w - 2, y - h],
                [x + a * w - 2, y - h - 7],
                [x + a * w + 2, y - h - 7],
                [x + a * w + 2, y - h],
            ], ['#c42838']);
            p.line(x + a * w, y - h - 7, x + a * w + 2, y - h - 11, '#c8b488');
        }
        crateP(p, x - w / 2, y, w, TIMBER);
        PG(p, [
            [x - w * 0.28, y - h * 0.3],
            [x - w * 0.28, y - h * 0.7],
            [x + w * 0.28, y - h * 0.7],
            [x + w * 0.28, y - h * 0.3],
        ], ['#c42838']);
        p.line(x - w * 0.16, y - h * 0.5, x + w * 0.16, y - h * 0.5, '#ffe08a', 2);
    }
    function* mine() {
        const r = randomFrom(171);
        box(EARTH[0], X0, 0, WIDE, 310);
        // banded rock, with the lit edge
        yield* layer((p) => {
            for (let y = -8; y < 304; y += 28)
                for (let x = X0 - int(r, 10, 60); x < X1;) {
                    const w = int(r, 34, 90), top = y + int(r, -6, 6), face = ['#2a2228', '#30262c', '#251e24'][int(r, 0, 2)], edge = [
                        [x, top + 6],
                        [x + w * 0.18, top],
                        [x + w * 0.6, top + int(r, -3, 4)],
                        [x + w, top + 8],
                    ];
                    PG(p, [...edge, [x + w - 4, top + 28], [x + w * 0.5, top + 33], [x + 5, top + 29]], [face]);
                    for (let i = 0; i < 3; i++)
                        p.line(edge[i][0], edge[i][1] + 1, edge[i + 1][0], edge[i + 1][1] + 1, '#4a3c40', 2);
                    x += w + int(r, 1, 4);
                }
            rep((d) => {
                for (const [x, y, pts] of VEINS) {
                    for (let i = 0; i < pts.length - 1; i++) {
                        const [a, b] = pts[i], [c, e] = pts[i + 1];
                        p.line(d + x + a, y + b, d + x + c, y + e, ORE[1], 2);
                        p.line(d + x + a, y + b - 1, d + x + c, y + e - 1, ORE[2]);
                    }
                    for (const [a, b] of pts.filter((_, i) => i % 2 === 0))
                        PG(p, [
                            [d + x + a - 5, y + b + 1],
                            [d + x + a - 1, y + b - 6],
                            [d + x + a + 4, y + b - 2],
                            [d + x + a + 3, y + b + 4],
                        ], ORE.slice(1, 4));
                }
            });
        }, '#0f0b10');
        yield;
        // the main gallery: four frames of beams, smaller and smaller, and the glow of the heart at the end
        yield* layer((p) => {
            rep((d) => {
                const x = d + 160;
                const frames = [
                    [82, 138, 9, '#181216'],
                    [60, 176, 7, '#120d11'],
                    [43, 208, 5, '#0d090d'],
                    [30, 232, 4, '#0a070a'],
                ];
                for (const [q, top, w, dark] of frames) {
                    PG(p, [
                        [x - q, 310],
                        [x - q * 0.84, top],
                        [x + q * 0.84, top],
                        [x + q, 310],
                    ], [dark]);
                    beam(p, x - q, 310, x - q * 0.84, top, w);
                    beam(p, x + q, 310, x + q * 0.84, top, w);
                    beam(p, x - q * 0.96, top, x + q * 0.96, top, w + 2);
                    beam(p, x - q * 0.86, top + q * 0.3, x - q * 0.52, top, w * 0.6);
                    beam(p, x + q * 0.86, top + q * 0.3, x + q * 0.52, top, w * 0.6);
                }
                vHeart(p, d, ORE);
            });
        }, '#0f0b10');
        yield;
        // at the sides: the scaffolding with the ladders and the upper galleries
        yield* layer((p) => {
            rep((d) => {
                for (const side of [-1, 1]) {
                    const x = d + 160 + side * 124;
                    // mouth of an upper gallery, propped up
                    PG(p, [
                        [x - 20, 196],
                        [x - 18, 158],
                        [x, 150],
                        [x + 18, 158],
                        [x + 20, 196],
                    ], ['#0c090d']);
                    beam(p, x - 21, 196, x - 18, 156, 5);
                    beam(p, x + 21, 196, x + 18, 156, 5);
                    beam(p, x - 23, 154, x + 23, 154, 6);
                    // the planking and the posts
                    for (const a of [-30, 30])
                        beam(p, x + a, 312, x + a, 196, 7);
                    beam(p, x - 28, 270, x + 28, 220, 4);
                    beam(p, x + 28, 270, x - 28, 220, 4);
                    beam(p, x - 38, 198, x + 38, 198, 8);
                    beam(p, x - 34, 180, x + 34, 180, 2);
                    for (const a of [-32, -11, 11, 32])
                        beam(p, x + a, 196, x + a, 180, 2);
                    // the ladder
                    const lx = x - side * 16;
                    for (const a of [-7, 7])
                        p.line(lx + a, 312, lx + a, 200, TIMBER[3], 2);
                    for (let y = 304; y > 204; y -= 12)
                        p.line(lx - 7, y, lx + 7, y, TIMBER[2], 2);
                }
                // the winch with the bucket of gold
                p.line(d + 36, 22, d + 36, 108, '#8a7450');
                p.ball(d + 36, 24, 6, 6, [IRONS[1], IRONS[2]]);
                PG(p, [
                    [d + 25, 108],
                    [d + 47, 108],
                    [d + 43, 128],
                    [d + 29, 128],
                ], TIMBER.slice(1, 4));
                p.line(d + 26, 114, d + 46, 114, IRONS[2], 2);
                for (const a of [-5, 3])
                    PG(p, [
                        [d + 36 + a - 5, 108],
                        [d + 36 + a, 100],
                        [d + 36 + a + 6, 108],
                    ], ORE.slice(1, 4));
                cart(p, d + 280, 190, 0.6, ORE);
            });
            // the main beam with the brackets and the rock points
            for (let x = X0; x < X1; x += int(r, 15, 26)) {
                const h = int(r, 12, 30);
                PG(p, [
                    [x - 7, 20],
                    [x + 7, 20],
                    [x + 1, 20 + h],
                ], [EARTH[2]]);
                p.line(x - 5, 22, x, 18 + h, EARTH[3]);
            }
            PG(p, [
                [X0, -2],
                [X1, -2],
                [X1, 22],
                [X0, 22],
            ], [TIMBER[1]]);
            p.line(X0, 14, X1, 14, TIMBER[2], 4);
            for (let x = X0; x < X1; x += 56)
                PG(p, [
                    [x, -2],
                    [x + 7, -2],
                    [x + 7, 24],
                    [x, 24],
                ], [IRONS[1]]);
        }, '#0f0b10');
        yield;
        box('#2a2428', X0, 304, WIDE, 96);
        box(K, X0, 303, WIDE, 2);
        box('#332c30', X0, 318, WIDE, 82);
        patches(r, '#40383a', 70, 322, 356, 18, 46);
        patches(r, '#2a2428', 50, 322, 356, 14, 38);
        yield* trail(r, ['#1e181c', '#363032', '#464040', '#5a524e', '#767066']);
        yield* layer((p) => {
            rep((d) => {
                // the rails entering the gallery, seen from the front
                const x = d + 160;
                for (let y = 306, k = 0; y < 356; y += 4 + k * 1.3, k++) {
                    const half = 13 + (y - 306) * 0.75;
                    PG(p, [
                        [x - half - 7, y + 3 + k * 0.4],
                        [x - half - 7, y],
                        [x + half + 7, y],
                        [x + half + 7, y + 3 + k * 0.4],
                    ], [TIMBER[1]]);
                    p.line(x - half - 6, y, x + half + 6, y, TIMBER[2]);
                }
                for (const side of [-1, 1]) {
                    p.line(x + side * 10, 305, x + side * 48, 356, IRONS[1], 4);
                    p.line(x + side * 10 - 1, 305, x + side * 48 - 2, 356, IRONS[3], 1);
                }
                cart(p, d + 78, 346, 1, ORE);
                // powder kegs, pickaxe, crate
                barrelP(p, d + 236, 350, TIMBER.slice(1, 4));
                barrelP(p, d + 254, 352, TIMBER.slice(1, 4));
                for (const a of [236, 254])
                    PG(p, [
                        [d + a - 4, 342],
                        [d + a, 334],
                        [d + a + 4, 342],
                    ], ['#c42838']);
                p.line(d + 270, 354, d + 290, 322, TIMBER[3], 3);
                p.line(d + 279, 320, d + 300, 330, IRONS[3], 3);
                p.line(d + 279, 320, d + 274, 327, IRONS[2], 3);
                // the dynamite store: stacked crates and kegs, at the foot of the scaffolding
                const barrel = (a, y) => {
                    barrelP(p, d + a, y, TIMBER.slice(1, 4));
                    PG(p, [
                        [d + a - 5, y - 8],
                        [d + a, y - 17],
                        [d + a + 5, y - 8],
                    ], ['#c42838']);
                };
                barrel(10, 330);
                barrel(29, 332);
                for (const [a, y, w] of [
                    [44, 318, 22],
                    [66, 316, 18],
                    [252, 316, 22],
                    [276, 320, 24],
                    [262, 294, 20],
                ])
                    dynamite(p, d + a, y, w);
                barrel(300, 312);
                barrel(226, 318);
                for (const [a, y, w] of [
                    [16, 356, 16],
                    [32, 354, 11],
                    [300, 354, 14],
                    [120, 357, 8],
                ])
                    rock(p, d + a, y, w, w * 0.6, ORE.slice(0, 3));
                skullP(p, d + 221, 357, 1, T_BONE);
                PG(p, [
                    [d + 214, 351],
                    [d + 217, 345],
                    [d + 225, 345],
                    [d + 228, 351],
                ], T_GOLD.slice(0, 3));
            });
            for (const x of MLAMP) {
                p.line(x, 24, x, 62, IRONS[2]);
                PG(p, [
                    [x - 7, 66],
                    [x - 3, 60],
                    [x + 3, 60],
                    [x + 7, 66],
                ], [IRONS[1]]);
                PG(p, [
                    [x - 6, 80],
                    [x - 6, 66],
                    [x + 6, 66],
                    [x + 6, 80],
                ], ['#7a3c10']);
                PG(p, [
                    [x - 7, 83],
                    [x - 7, 80],
                    [x + 7, 80],
                    [x + 7, 83],
                ], [IRONS[1]]);
            }
        }, '#0f0b10');
        yield;
        for (const x of MLAMP)
            for (const [q, a] of [
                [34, 0.06],
                [21, 0.09],
            ]) {
                g.globalAlpha = a;
                disc('#ffb12a', x, 73, q);
                g.globalAlpha = 1;
            }
    }
    /** The lanterns flicker, the gold glitters */
    function mineLive(T) {
        for (const [i, x] of MLAMP.entries()) {
            const k = Math.floor(T / 130 + i * 2) % 3;
            box('#e8702a', x - 4, 68, 8, 11);
            box('#ffb12a', x - 2, 70 - (k % 2), 5, 9);
            box('#fff0a0', x - 1, 73 - k + 1, 2, 4 + k);
        }
        for (const d of [-380, 0, 380])
            VEINS.forEach(([x, y, pts], i) => {
                const k = (T / 800 + i * 0.8) % 3;
                if (k > 0.45)
                    return;
                const [a, b] = pts[Math.floor(T / 2400 + i) % pts.length], n = k < 0.15 || k > 0.3 ? 1 : 3;
                box('#fffbe0', d + x + a - n, y + b - 2, n * 2 + 1, 1);
                box('#fffbe0', d + x + a, y + b - 2 - n, 1, n * 2 + 1);
            });
    }
    const ROCKS = ['#161218', '#2a2229', '#41353c', '#64545c'], CARVED = ['#24222c', '#3a3844', '#565462', '#7c7a88'], EMBER = ['#7a2c10', '#c85a1c', '#f0902e', '#ffd070'];
    /** The runes on the arch: [x, y] */
    const RUNES = [...Array(7)].map((_, i) => {
        const a = Math.PI * (1.09 + i * 0.137);
        return [Math.round(160 + Math.cos(a) * 106), Math.round(230 + Math.sin(a) * 78)];
    });
    /** A stone guardian asleep in its niche */
    function sleeper(p, x) {
        PG(p, [
            [x - 20, 310],
            [x - 24, 240],
            [x - 14, 224],
            [x + 14, 224],
            [x + 24, 240],
            [x + 20, 310],
        ], [CARVED[1]]);
        PG(p, [
            [x - 14, 224],
            [x + 14, 224],
            [x + 8, 262],
            [x - 8, 262],
        ], [CARVED[2]]);
        PG(p, [
            [x - 11, 224],
            [x - 12, 204],
            [x - 7, 196],
            [x + 7, 196],
            [x + 12, 204],
            [x + 11, 224],
        ], [CARVED[2]]);
        p.line(x - 11, 207, x + 11, 207, CARVED[0], 3);
        for (const a of [-6, 3])
            p.line(x + a, 212, x + a + 3, 212, EMBER[1], 2);
        for (const side of [-1, 1]) {
            p.limb(x + side * 24, 236, 8, x + side * 25, 270, 6, CARVED.slice(0, 3));
            p.limb(x + side * 25, 270, 7, x + side * 23, 292, 9, CARVED.slice(1, 4));
        }
        p.line(x - 8, 246, x + 4, 262, CARVED[0], 2);
        p.line(x, 278, x, 308, CARVED[0], 2);
    }
    /** One of the two stone hands holding the heart */
    function hand(p, x, side) {
        const at = (pts) => pts.map(([a, b]) => [x + side * a, b]);
        PG(p, at([
            [52, 310],
            [36, 290],
            [20, 278],
            [8, 280],
            [14, 310],
        ]), [CARVED[1]]);
        PG(p, at([
            [36, 290],
            [20, 278],
            [8, 280],
            [2, 270],
            [18, 264],
            [34, 270],
            [44, 284],
        ]), [CARVED[2]]);
        // the fingers rising like a cup
        for (const [a, b, c, e] of [
            [36, 274, 36, 244],
            [26, 268, 24, 252],
            [14, 268, 8, 262],
        ]) {
            p.limb(x + side * a, b, 5.5, x + side * c, e, 4, CARVED.slice(1, 4));
            p.dot(x + side * ((a + c) / 2), (b + e) / 2, CARVED[0], 2);
        }
    }
    function* heart() {
        const r = randomFrom(181);
        box(ROCKS[0], X0, 0, WIDE, 310);
        yield* layer((p) => {
            for (let y = -8; y < 304; y += 30)
                for (let x = X0 - int(r, 10, 60); x < X1;) {
                    const w = int(r, 38, 96), top = y + int(r, -7, 7), face = ['#261e26', '#2c232b', '#211a22'][int(r, 0, 2)], edge = [
                        [x, top + 6],
                        [x + w * 0.18, top],
                        [x + w * 0.6, top + int(r, -3, 4)],
                        [x + w, top + 9],
                    ];
                    PG(p, [...edge, [x + w - 4, top + 30], [x + w * 0.5, top + 35], [x + 5, top + 31]], [face]);
                    for (let i = 0; i < 3; i++)
                        p.line(edge[i][0], edge[i][1] + 1, edge[i + 1][0], edge[i + 1][1] + 1, '#44363e', 2);
                    x += w + int(r, 1, 4);
                }
        }, '#0e0a10');
        yield;
        // the sanctuary: an arch of carved voussoirs, and the dark inside
        yield* layer((p) => {
            rep((d) => {
                const x = d + 160, at = (a, q) => [
                    x + Math.cos(a) * q,
                    230 + Math.sin(a) * q * 0.74,
                ];
                PG(p, [[x - 96, 310], ...[...Array(13)].map((_, i) => at(Math.PI * (1 + i / 12), 96)), [x + 96, 310]], ['#140e14']);
                for (let i = 0; i < 9; i++) {
                    const a0 = Math.PI * (1 + i / 9), a1 = Math.PI * (1 + (i + 1) / 9);
                    PG(p, [at(a0, 94), at(a0, 119), at((a0 + a1) / 2, 122), at(a1, 119), at(a1, 94)], [CARVED[i % 2 ? 1 : 2]]);
                    p.line(...at(a0, 118), ...at((a0 + a1) / 2, 121), CARVED[3], 2);
                    p.line(...at((a0 + a1) / 2, 121), ...at(a1, 118), CARVED[3], 2);
                }
                for (const side of [-1, 1])
                    for (let y = 230; y < 310; y += 27) {
                        PG(p, [
                            [x + side * 94, y],
                            [x + side * 119, y],
                            [x + side * 119, y + 27],
                            [x + side * 94, y + 27],
                        ], [CARVED[((y - 230) / 27) % 2 ? 2 : 1]]);
                        p.line(x + side * 94, y + 1, x + side * 119, y + 1, CARVED[3]);
                    }
                // the keystone: the giant's face
                PG(p, [
                    [x - 17, 138],
                    [x + 17, 138],
                    [x + 20, 150],
                    [x + 10, 164],
                    [x - 10, 164],
                    [x - 20, 150],
                ], [CARVED[2]]);
                p.line(x - 16, 145, x + 16, 145, CARVED[3], 3);
                for (const a of [-10, 4])
                    p.line(x + a, 150, x + a + 6, 150, EMBER[2], 2);
                p.line(x - 7, 158, x + 7, 158, CARVED[0], 2);
            });
            for (const d of [-380, 0, 380])
                for (const [rx, ry] of RUNES) {
                    p.line(d + rx - 3, ry - 4, d + rx + 2, ry + 4, EMBER[1], 2);
                    p.line(d + rx + 3, ry - 3, d + rx - 2, ry + 1, EMBER[1]);
                }
        }, '#0b080e');
        yield;
        disc('#2c1a1e', 160, 222, 74, 66);
        disc('#44241e', 160, 222, 52, 48);
        // at the sides: the sleeping guardian and the snowy pass beyond the breach
        yield* layer((p) => {
            rep((d) => {
                for (const x of [28, 292]) {
                    PG(p, arcP(d + x, 196, 33, 310), [CARVED[2]]);
                    PG(p, arcP(d + x, 196, 28, 310), ['#110c12']);
                    sleeper(p, d + x);
                }
            });
            // the walkway, with the boulders resting on it
            ledge(p, GORM_LEDGE, CARVED, 34); // Gorm walks on it
            for (let x = X0; x < X1; x += 95)
                PG(p, [
                    [x, 118],
                    [x + 4, 106],
                    [x + 12, 102],
                    [x + 20, 108],
                    [x + 23, 118],
                ], [CARVED[2]]);
            // vault: rock points and hanging crystals
            for (let x = X0; x < X1; x += int(r, 14, 26)) {
                const h = int(r, 14, 44);
                PG(p, [
                    [x - 9, -4],
                    [x + 9, -4],
                    [x + 3, h * 0.5],
                    [x, h],
                    [x - 4, h * 0.5],
                ], [ROCKS[2]]);
                p.line(x - 6, -2, x - 1, h - 6, ROCKS[3], 2);
            }
            rep((d) => {
                for (const [x, y, q] of [
                    [52, 34, 1.3],
                    [268, 40, 1.5],
                    [96, 14, 0.8],
                    [226, 16, 0.9],
                ])
                    for (const [a, h, w] of [
                        [-9, 20, 4],
                        [0, 32, 6],
                        [9, 16, 4],
                    ]) {
                        const Q = dim(EMBER, 0.45, ROCKS[1]);
                        PG(p, [
                            [d + x + (a - w) * q, y],
                            [d + x + (a + w) * q, y],
                            [d + x + a * 1.5 * q + w * 0.6, y + h * q * 0.7],
                            [d + x + a * 1.6 * q, y + h * q],
                            [d + x + a * 1.5 * q - w * 0.6, y + h * q * 0.7],
                        ], [Q[1]]);
                        p.line(d + x + (a - w * 0.4) * q, y + 1, d + x + a * 1.5 * q, y + (h - 6) * q, Q[2]);
                    }
            });
        }, '#0b080e');
        yield;
        caveFloor(r, ['#2a2226', '#342a2e', '#42363a']);
        yield* trail(r, ['#1e181c', '#383032', '#484040', '#5e5450', '#7a7068']);
        // the veins and the heart: same shape, the dark gem uses it too
        yield* layer((p) => {
            rep((d) => {
                for (const [a, b, c, e] of [
                    [-28, 214, -70, 176],
                    [-70, 176, -96, 196],
                    [28, 214, 74, 180],
                    [74, 180, 100, 204],
                    [-24, 244, -64, 274],
                    [-64, 274, -76, 306],
                    [24, 244, 60, 272],
                    [60, 272, 72, 306],
                ])
                    p.limb(d + 160 + a, b, 3, d + 160 + c, e, 2, dim(EMBER, 0.45, ROCKS[1]));
                hand(p, d + 160, -1);
                hand(p, d + 160, 1);
                PG(p, [
                    [d + 160, 176],
                    [d + 186, 200],
                    [d + 190, 232],
                    [d + 174, 260],
                    [d + 146, 260],
                    [d + 130, 232],
                    [d + 134, 200],
                ], CARVED);
                PG(p, [
                    [d + 160, 190],
                    [d + 177, 206],
                    [d + 178, 232],
                    [d + 160, 250],
                    [d + 142, 232],
                    [d + 143, 206],
                ], EMBER);
                PG(p, [
                    [d + 160, 190],
                    [d + 166, 214],
                    [d + 160, 250],
                    [d + 154, 214],
                ], [EMBER[2], EMBER[3]]);
                p.line(d + 143, 206, d + 154, 214, EMBER[3]);
                p.line(d + 177, 206, d + 166, 214, EMBER[1]);
            });
        }, '#0b080e');
        yield;
        // the foreground: sanctuary slabs, lava cracks, the remains of a giant and the crystals
        yield* layer((p) => {
            for (let j = 0, y = 307; y < 357; j++) {
                const h = 9 + j * 3;
                for (let x = X0 - int(r, 0, 30); x < X1;) {
                    const w = 30 + j * 9 + int(r, -5, 8), tone = ['#342a30', '#3a3036', '#2e252b'][int(r, 0, 2)];
                    PG(p, [
                        [x + 3, y + 1],
                        [x + w - 2, y + 1],
                        [x + w, y + h - 2],
                        [x + 1, y + h - 1],
                    ], [tone]);
                    p.line(x + 4, y + 2, x + w - 3, y + 2, '#54464e');
                    if (r() < 0.22)
                        p.line(x + w * 0.4, y + 2, x + w * 0.55, y + h - 3, '#1c161b');
                    x += w + 2;
                }
                y += h + 1;
            }
        }, '#171116');
        yield* layer((p) => {
            rep((d) => {
                // the cracks: wide in the middle, pointed at the ends, with the lava inside
                for (const pts of [
                    [
                        [88, 310],
                        [101, 320],
                        [96, 330],
                        [109, 340],
                        [106, 352],
                    ],
                    [
                        [232, 309],
                        [219, 318],
                        [226, 329],
                        [211, 338],
                        [216, 350],
                    ],
                    [
                        [150, 314],
                        [163, 322],
                        [157, 331],
                        [168, 341],
                    ],
                ]) {
                    const side = (w) => pts.map(([x, y], n) => [d + x + w * Math.sin((n / (pts.length - 1)) * Math.PI), y]);
                    for (const [w, col] of [
                        [6, '#100a0e'],
                        [3.6, EMBER[0]],
                        [2.2, EMBER[1]],
                        [0.9, EMBER[2]],
                    ])
                        PG(p, [...side(-w), ...side(w).reverse()], [col]);
                    const mid = side(0);
                    p.line(...mid[1], ...mid[2], EMBER[3]);
                }
            });
        }, '#0b080e');
        yield;
        /** Prism crystals on a rock base */
        const bed = (p, x, y, q) => {
            for (const [dx, lean, h, w] of [
                [-12, -8, 22, 5],
                [12, 9, 27, 5],
                [-3, -2, 42, 7],
                [6, 4, 30, 5],
                [-18, -9, 11, 4],
            ]) {
                const at = (pts) => pts.map(([a, b]) => [x + (dx + a - (lean * b) / h) * q, y + b * q]);
                PG(p, at([
                    [-w, 0],
                    [-w, -h + w],
                    [0, -h - 3],
                    [w, -h + w],
                    [w, 0],
                ]), [EMBER[1]]);
                PG(p, at([
                    [-w, 0],
                    [-w, -h + w],
                    [0, -h - 3],
                    [-1, -h + w + 1],
                    [-1, 0],
                ]), [EMBER[2]]);
                PG(p, at([
                    [2, -h + w + 1],
                    [w, -h + w],
                    [w, 0],
                    [2, 0],
                ]), [EMBER[0]]);
                PG(p, at([
                    [-w + 1, -h + w],
                    [0, -h - 2],
                    [w - 1, -h + w],
                    [0, -h + w + 2],
                ]), [EMBER[3]]);
            }
            rock(p, x - 13 * q, y + 4, 24 * q, 12 * q, ROCKS);
            rock(p, x + 12 * q, y + 5, 26 * q, 10 * q, ROCKS);
            rock(p, x, y + 7, 18 * q, 8 * q, ROCKS);
        };
        yield* layer((p) => {
            rep((d) => {
                bed(p, d + 30, 342, 1);
                bed(p, d + 296, 338, 0.9);
                // the head of the fallen giant, half buried
                const x = d + 130;
                PG(p, [
                    [x - 25, 354],
                    [x - 27, 335],
                    [x - 19, 322],
                    [x - 4, 317],
                    [x + 15, 320],
                    [x + 24, 331],
                    [x + 23, 354],
                ], [CARVED[2]]);
                PG(p, [
                    [x - 25, 354],
                    [x - 27, 335],
                    [x - 19, 322],
                    [x - 4, 317],
                    [x - 9, 327],
                    [x - 17, 336],
                    [x - 16, 354],
                ], [CARVED[3]]);
                PG(p, [
                    [x + 11, 354],
                    [x + 15, 320],
                    [x + 24, 331],
                    [x + 23, 354],
                ], [CARVED[1]]);
                PG(p, [
                    [x - 21, 332],
                    [x + 19, 330],
                    [x + 19, 336],
                    [x - 21, 338],
                ], [CARVED[3]]);
                for (const a of [-15, 4]) {
                    PG(p, [
                        [x + a, 338],
                        [x + a + 11, 338],
                        [x + a + 9, 343],
                        [x + a + 1, 343],
                    ], ['#120d14']);
                    p.line(x + a + 3, 340, x + a + 6, 340, EMBER[0], 2);
                }
                PG(p, [
                    [x - 3, 336],
                    [x + 2, 336],
                    [x + 4, 347],
                    [x - 5, 347],
                ], [CARVED[1]]);
                p.line(x - 12, 350, x + 11, 350, '#120d14', 2);
                for (const a of [-7, -1, 5])
                    p.line(x + a, 348, x + a, 353, CARVED[1], 2);
                for (const [a, b, c, e] of [
                    [-4, 317, 1, 325],
                    [1, 325, -2, 331],
                    [15, 322, 10, 328],
                ])
                    p.line(x + a, b, x + c, e, CARVED[0]);
                for (const [a, b, w] of [
                    [-27, 355, 14],
                    [22, 355, 16],
                    [33, 356, 9],
                ])
                    rock(p, x + a, b, w, w * 0.65, CARVED);
                // its fist, broken off at the wrist
                const h = d + 202;
                PG(p, [
                    [h - 30, 353],
                    [h - 28, 337],
                    [h - 14, 335],
                    [h - 11, 354],
                ], [CARVED[1]]);
                p.ball(h - 29, 345, 4, 8.5, CARVED.slice(0, 3));
                p.line(h - 30, 342, h - 28, 348, EMBER[1]);
                PG(p, [
                    [h - 15, 355],
                    [h - 17, 334],
                    [h - 4, 328],
                    [h + 11, 331],
                    [h + 15, 355],
                ], [CARVED[2]]);
                for (let k = 0; k < 4; k++) {
                    const a = h - 14 + k * 7.5;
                    PG(p, [
                        [a, 343],
                        [a, 333 - (k % 3 === 0 ? 0 : 2)],
                        [a + 3, 330 - (k % 3 === 0 ? 0 : 2)],
                        [a + 6, 333],
                        [a + 6, 343],
                    ], [CARVED[k % 2 ? 2 : 3]]);
                    p.line(a + 1, 344, a + 5, 344, CARVED[0]);
                }
                p.limb(h + 14, 344, 4.5, h + 3, 351, 3.5, CARVED.slice(1, 4));
                // a drum of a broken column and the pickaxe of whoever got this far
                const c = d + 258;
                PG(p, [
                    [c - 13, 354],
                    [c - 13, 336],
                    [c - 6, 333],
                    [c - 1, 338],
                    [c + 6, 331],
                    [c + 13, 335],
                    [c + 13, 354],
                ], [CARVED[2]]);
                for (const a of [-7, 0, 7])
                    p.line(c + a, 340, c + a, 353, CARVED[1], 2);
                PG(p, [
                    [c - 16, 357],
                    [c - 16, 352],
                    [c + 16, 352],
                    [c + 16, 357],
                ], [CARVED[3]]);
                p.line(d + 66, 355, d + 82, 334, '#74502e', 3);
                p.line(d + 72, 331, d + 91, 340, CARVED[3], 3);
                p.line(d + 72, 331, d + 68, 338, CARVED[2], 3);
            });
            for (let i = 0; i < 22; i++)
                rock(p, int(r, X0, X1), int(r, 350, 358), int(r, 5, 9), int(r, 3, 6), ROCKS);
        }, '#0b080e');
    }
    /** The heart pulses, the runes light up one after another and the sparks rise */
    function heartLive(T) {
        const k = Math.sin(T / 420);
        if (k > 0) {
            g.globalAlpha = 0.16 * k;
            for (const d of [0, -380, 380])
                disc('#ffb12a', 160 + d, 220, 54, 46);
            g.globalAlpha = 1;
        }
        for (const d of [-380, 0, 380]) {
            const [rx, ry] = RUNES[Math.floor(T / 420) % RUNES.length];
            box('#ffd070', d + rx - 1, ry - 2, 3, 5);
            [108, 214, 160].forEach((x, i) => {
                for (let n = 0; n < 3; n++) {
                    const f = (T / 1700 + n / 3 + i * 0.21) % 1;
                    box(f < 0.6 ? '#f0902e' : '#c85a1c', Math.round(d + x + Math.sin(f * 7 + n) * 5), Math.round(330 - f * 56), 1, f < 0.4 ? 2 : 1);
                }
            });
        }
    }
    return [
        { paint: quarry, live: quarryLive, glow: '180,200,230' },
        { paint: mine, live: mineLive, glow: '255,170,60' },
        { paint: heart, live: heartLive, glow: '255,170,60' },
    ];
})();
// ----- The gem at the centre of the heart of the mountain: it cracks and goes dark with Gorm -----
const HEARTSTONE_X = 90; // the top left corner of the drawing, in the backdrop
const HEARTSTONE_Y = 166;
/** The gem and its veins, dark, over the lit ones of the backdrop */
const HEARTSTONE_DEAD = lazy(() => sculpt(140, 144, (p) => {
    const DULL = ['#2a1c1e', '#4a3230', '#6a4a40', '#8a6654'];
    const VEIN = ['#1c1418', '#2e2222', '#3e2e2c', '#4e3a34'];
    for (const [a, b, c, e] of [
        [-28, 214, -70, 176],
        [-70, 176, -96, 196],
        [28, 214, 74, 180],
        [74, 180, 100, 204],
        [-24, 244, -64, 274],
        [-64, 274, -76, 306],
        [24, 244, 60, 272],
        [60, 272, 72, 306],
    ])
        p.limb(160 + a, b, 3, 160 + c, e, 2, VEIN);
    p.poly('160 176L186 200L190 232L174 260L146 260L130 232L134 200', [
        '#22212a',
        '#37363f',
        '#4c4c56',
        '#6a6c78',
    ]);
    p.poly('160 190L177 206L178 232L160 250L142 232L143 206', DULL);
    p.poly('160 190L166 214L160 250L154 214', [DULL[2], DULL[3]]);
}, { ox: -HEARTSTONE_X, oy: -HEARTSTONE_Y }));
/** The cracks, from first to last: they start from the centre and reach the rock that holds it */
const HEARTSTONE_CRACKS = [
    [
        [161, 219],
        [156, 211],
        [162, 204],
        [158, 196],
        [161, 188],
        [157, 180],
    ],
    [
        [161, 219],
        [168, 224],
        [165, 232],
        [172, 237],
        [176, 248],
        [173, 256],
    ],
    [
        [161, 219],
        [152, 223],
        [154, 231],
        [146, 235],
        [140, 246],
    ],
    [
        [168, 224],
        [175, 218],
        [181, 220],
        [187, 212],
    ],
    [
        [156, 211],
        [148, 208],
        [143, 200],
        [137, 203],
    ],
    [
        [154, 231],
        [159, 239],
        [157, 247],
        [161, 256],
    ],
];
/** crack: how far the cracks have grown; dark: how dark it has gone; flare: the last flash. All from 0 to 1 */
function drawHeartstone(crack, dark, flare) {
    // on wide screens the scene repeats at the sides
    for (const d of [0, -380, 380, -760, 760]) {
        if (dark > 0) {
            g.globalAlpha = dark;
            drawSprite(HEARTSTONE_DEAD(), d + HEARTSTONE_X, HEARTSTONE_Y);
            g.globalAlpha = 1;
        }
        if (flare > 0)
            glow(d + 160, 220, 60, `rgba(255,200,90,${0.75 * flare})`);
        HEARTSTONE_CRACKS.forEach((points, i) => {
            const reach = clamp(crack * 1.6 - i * 0.12, 0, 1) * (points.length - 1);
            points.slice(1).forEach(([x, y], n) => {
                const k = clamp(reach - n, 0, 1);
                if (!k)
                    return;
                const [fx, fy] = points[n];
                const steps = Math.ceil(Math.max(Math.abs(x - fx), Math.abs(y - fy)) * k);
                for (let q = 0; q <= steps; q++) {
                    const t = steps ? (q / steps) * k : 0;
                    const [px, py] = [Math.round(d + fx + (x - fx) * t), Math.round(fy + (y - fy) * t)];
                    box('#160a10', px, py, 2, 2);
                    if (dark < 0.5)
                        box('#fff0b8', px + 2, py, 1, 1);
                }
            });
        });
    }
}
