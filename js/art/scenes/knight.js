"use strict";
// Toward the Black Knight's lair: courtyard, hall of armour, throne room
const ROAD_TO_KNIGHT = (() => {
    const { layer, stamp, dim, T_STONE, RC, PG, arcP, tomb, K, X0, WIDE, X1, poly, nightSky, moon, cloud, T_BARK, T_BONE, T_LEAF, blocks, rep, T_RED, T_IRON, slab, trail, skullP, int, blades, OFF, column, ledge, T_GOLD, flame, disc, ashlar, barrelP, } = SceneKit;
    /** 11: the tower of the throne room, beyond the windows */
    function* vThrone(amb) {
        yield* layer((p) => {
            const S = dim(T_STONE, 0.62, amb);
            for (const d of [0, -380, 380, -760, 760]) {
                const x = d + 93;
                RC(p, x - 40, 196, 80, 120, S);
                for (let a = -40; a < 40; a += 13)
                    RC(p, x + a, 188, 8, 10, S);
                PG(p, arcP(x, 226, 17, 272), S);
                PG(p, arcP(x, 226, 13, 268), ['#8a2430']);
                RC(p, x - 4, 214, 8, 54, ['#d8923c']);
                for (const s of [-1, 1])
                    RC(p, x + s * 9 - 2, 222, 4, 46, ['#5a4a8a']);
                p.line(x - 13, 240, x + 13, 240, S[0]);
                p.line(x - 13, 254, x + 13, 254, S[0]);
            }
        }, '#0e1522');
    }
    /** 12: the graveyard, beyond the arcades */
    function vGraves(p, x) {
        const M = ['#1f3038', '#2c424a'];
        PG(p, arcP(x, 196, 27, 310), ['#1c2a3c']);
        RC(p, x - 27, 232, 55, 78, ['#263a46']);
        p.ball(x + (x % 2 ? 0 : 9), 204, 8, 8, ['#587e84'], false);
        RC(p, x - 27, 284, 55, 26, ['#1e302e']);
        p.limb(x - 14, 288, 2.4, x - 12, 232, 1.4, ['#101a22']);
        p.limb(x - 12, 250, 1.3, x - 2, 234, 0.7, ['#101a22']);
        p.limb(x - 13, 244, 1.2, x - 22, 230, 0.7, ['#101a22']);
        for (let a = -25; a < 27; a += 6)
            p.line(x + a, 286, x + a, 270, '#101a22');
        p.line(x - 26, 274, x + 26, 274, '#101a22');
        tomb(p, x - 2, 298, 1, M, 1);
        tomb(p, x + 15, 302, 1, M, 0);
        tomb(p, x - 18, 304, 0.9, M, 0);
    }
    function carpet(c, g2) {
        box(K, X0, 359, WIDE, 1);
        box(c[1], X0, 360, WIDE, 28);
        box(c[2], X0, 363, WIDE, 22);
        box(K, X0, 388, WIDE, 1);
        for (let x = X0; x < X1; x += 16) {
            box(g2, x + 6, 361, 4, 1);
            box(g2, x + 6, 386, 4, 1);
            poly(c[1], [
                [x + 8, 370],
                [x + 12, 374],
                [x + 8, 378],
                [x + 4, 374],
            ]);
        }
    }
    const YTOR = [-380, 0, 380].flatMap((d) => [d + 108, d + 212]);
    const FORGE = [-380, 0, 380].map((d) => d + 58);
    /** 10: the training yard, under the black keep */
    function* yard() {
        const r = randomFrom(101), amb = '#1c2436', B = dim(T_BONE, 0.2, amb), I = ['#232733', '#3c4252', '#5c6478', '#8490a6'], O = ['#2a1a14', '#4a2e1e', '#74502e', '#a07848'], FAR = ['#141c2e', '#1c263c', '#27344e', '#3a4a68'], MID = ['#1d2436', '#2a3348', '#39455e', '#54627e'], RF = ['#201628', '#32223a', '#46304e', '#60446a'], RED = ['#4a1018', '#7a1c2a', '#a82c38'];
        nightSky(r, ['#0b1628', '#112036', '#172a42', '#1e3450', '#46607c', '#8f9fc0']);
        moon(['#1a3048', '#223a52', '#8aa4b4', '#aac0cc']);
        for (const [x, y, s] of [
            [30, 60, 1.1],
            [286, 130, 1],
            [-150, 90, 1.1],
            [470, 70, 1.1],
            [690, 100, 1],
        ])
            cloud('#172a42', x, y, s);
        const merlons = (p, a, b, y, c) => {
            for (let x = a; x + 7 <= b; x += 13) {
                PG(p, [
                    [x, y],
                    [x, y - 10],
                    [x + 8, y - 10],
                    [x + 8, y],
                ], [c[1]]);
                p.line(x, y - 9, x + 7, y - 9, c[3], 2);
            }
            PG(p, [
                [a - 3, y],
                [b + 3, y],
                [b + 3, y + 6],
                [a - 3, y + 6],
            ], [c[2]]);
            for (let x = a; x < b - 4; x += 11)
                PG(p, [
                    [x, y + 6],
                    [x + 6, y + 6],
                    [x + 4, y + 11],
                    [x + 2, y + 11],
                ], [c[0]]);
        };
        const roof = (p, x, y, w, h) => {
            PG(p, [
                [x - w, y],
                [x - w * 0.55, y - h * 0.34],
                [x, y - h],
                [x + w * 0.55, y - h * 0.34],
                [x + w, y],
            ], [RF[2]]);
            PG(p, [
                [x, y - h],
                [x + w * 0.55, y - h * 0.34],
                [x + w, y],
                [x, y],
            ], [RF[1]]);
            for (let v = y - 6; v > y - h + 12; v -= 9) {
                const q = w * (1 - (y - v) / h) * 0.9;
                p.line(x - q, v, x + q, v, RF[0]);
            }
            p.line(x, y - h, x, y - h - 16, I[3], 2);
            PG(p, [
                [x + 1, y - h - 16],
                [x + 15, y - h - 12],
                [x + 8, y - h - 10],
                [x + 14, y - h - 6],
                [x + 1, y - h - 7],
            ], [RED[1]]);
        };
        const castleWindow = (p, x, y, w, h) => {
            PG(p, [
                [x - w - 2, y + h + 2],
                [x - w - 2, y],
                [x, y - w - 4],
                [x + w + 2, y],
                [x + w + 2, y + h + 2],
            ], [MID[3]]);
            PG(p, [
                [x - w, y + h],
                [x - w, y],
                [x, y - w - 1],
                [x + w, y],
                [x + w, y + h],
            ], ['#e8a03e']);
            p.line(x, y - w, x, y + h, MID[0]);
            p.line(x - w, y + h / 2, x + w, y + h / 2, MID[0]);
        };
        // the keep, far away, and the towers rising
        yield* layer((p) => {
            rep((d) => {
                const x = d + 160;
                for (const [a, w, y, h] of [
                    [-92, 17, 170, 62],
                    [92, 17, 170, 62],
                    [-44, 13, 138, 48],
                    [44, 13, 138, 48],
                ]) {
                    ashlar(p, r, x + a - w, x + a + w, y, 300, FAR);
                    merlons(p, x + a - w, x + a + w, y, FAR);
                    roof(p, x + a, y - 8, w + 5, h);
                    castleWindow(p, x + a, y + 26, 3, 10);
                }
                ashlar(p, r, x - 32, x + 32, 112, 220, FAR);
                merlons(p, x - 32, x + 32, 112, FAR);
                roof(p, x, 100, 30, 66);
                for (const a of [-16, 16])
                    castleWindow(p, x + a, 134, 4, 13);
            });
        }, '#0b1020');
        yield;
        // the outer wall with the great portal
        yield* layer((p) => {
            ashlar(p, r, X0, X1, 196, 308, MID);
            merlons(p, X0, X1, 196, MID);
            rep((d) => {
                const x = d + 160;
                // the two round towers of the portal
                for (const side of [-1, 1]) {
                    const t = x + side * 58;
                    ashlar(p, r, t - 22, t + 22, 160, 308, [MID[1], MID[2], MID[3]]);
                    PG(p, [
                        [t + 8, 160],
                        [t + 22, 160],
                        [t + 22, 308],
                        [t + 8, 308],
                    ], [MID[1]]);
                    p.line(t - 21, 162, t - 21, 306, MID[3], 2);
                    merlons(p, t - 25, t + 25, 158, MID);
                    castleWindow(p, t, 182, 4, 12);
                    // the banner with the black shield
                    p.line(t - 14, 206, t + 14, 206, O[3], 3);
                    PG(p, [
                        [t - 12, 207],
                        [t + 12, 207],
                        [t + 12, 262],
                        [t, 252],
                        [t - 12, 262],
                    ], [RED[1]]);
                    PG(p, [
                        [t - 12, 207],
                        [t - 7, 207],
                        [t - 7, 256],
                        [t - 12, 262],
                    ], [RED[2]]);
                    PG(p, [
                        [t - 7, 218],
                        [t + 7, 218],
                        [t + 7, 230],
                        [t, 241],
                        [t - 7, 230],
                    ], ['#12101a']);
                    PG(p, [
                        [t, 222],
                        [t + 3, 228],
                        [t, 234],
                        [t - 3, 228],
                    ], ['#c42838']);
                    PG(p, [
                        [t - 27, 296],
                        [t + 27, 296],
                        [t + 30, 310],
                        [t - 30, 310],
                    ], [MID[2]]);
                }
                // the block above the portal, with the coat of arms
                ashlar(p, r, x - 36, x + 36, 178, 232, [MID[1], MID[2], MID[3]]);
                merlons(p, x - 36, x + 36, 178, MID);
                PG(p, [
                    [x - 15, 190],
                    [x + 15, 190],
                    [x + 15, 210],
                    [x, 228],
                    [x - 15, 210],
                ], [I[2]]);
                PG(p, [
                    [x - 11, 194],
                    [x + 11, 194],
                    [x + 11, 209],
                    [x, 222],
                    [x - 11, 209],
                ], ['#12101a']);
                PG(p, [
                    [x, 198],
                    [x + 5, 207],
                    [x, 216],
                    [x - 5, 207],
                ], ['#c42838']);
                // the ashlar arch, the portcullis raised, the lit hall
                const arch = (q, top, mid, col) => PG(p, [
                    [x - q, 308],
                    [x - q, mid],
                    [x - q * 0.72, mid - (mid - top) * 0.66],
                    [x, top],
                    [x + q * 0.72, mid - (mid - top) * 0.66],
                    [x + q, mid],
                    [x + q, 308],
                ], [col]);
                arch(37, 226, 264, MID[3]);
                for (const [a, b, c, e] of [
                    [-37, 288, -30, 288],
                    [-37, 268, -30, 268],
                    [-31, 246, -25, 251],
                    [-17, 235, -14, 242],
                    [0, 226, 0, 235],
                    [17, 235, 14, 242],
                    [31, 246, 25, 251],
                    [30, 268, 37, 268],
                    [30, 288, 37, 288],
                ])
                    p.line(x + a, b, x + c, e, MID[0]);
                arch(30, 235, 266, '#1a1018');
                arch(19, 254, 276, '#3a1e22');
                arch(10, 266, 284, '#7a3a1e');
                arch(5, 274, 290, '#d8862a');
                PG(p, [
                    [x - 26, 308],
                    [x - 6, 290],
                    [x + 6, 290],
                    [x + 26, 308],
                ], [RED[1]]);
                for (let a = -24; a <= 24; a += 8) {
                    p.line(x + a, 236 + Math.abs(a) * 0.35, x + a, 260, I[2], 2);
                    PG(p, [
                        [x + a - 2, 260],
                        [x + a + 2, 260],
                        [x + a, 265],
                    ], [I[3]]);
                }
                p.line(x - 28, 251, x + 28, 251, I[1], 2);
            });
        }, '#0b1020');
        yield;
        // the lean-tos at the sides: armoury and forge
        yield* layer((p) => {
            rep((d) => {
                for (const [a, b] of [
                    [4, 80],
                    [240, 316],
                ]) {
                    const x0 = d + a, x1 = d + b;
                    PG(p, [
                        [x0 + 2, 262],
                        [x1 - 2, 262],
                        [x1 - 2, 312],
                        [x0 + 2, 312],
                    ], ['#141420']);
                    PG(p, [
                        [x0 - 8, 266],
                        [x0 + 6, 240],
                        [x1 - 6, 240],
                        [x1 + 8, 266],
                    ], [RF[1]]);
                    for (let v = 247; v < 264; v += 7)
                        p.line(x0 + 2 - (v - 240) * 0.4, v, x1 - 2 + (v - 240) * 0.4, v, RF[0]);
                    for (let u = x0 + 8; u < x1 - 4; u += 11)
                        p.line(u, 242, u - 2, 264, RF[2]);
                    p.line(x0 + 6, 241, x1 - 6, 241, RF[3], 3);
                    p.line(x0 - 8, 266, x1 + 8, 266, O[1], 4);
                    for (const u of [x0 + 2, x1 - 2]) {
                        p.line(u, 266, u, 314, O[2], 5);
                        p.line(u, 280, u + (u < x0 + 9 ? 12 : -12), 267, O[2], 3);
                    }
                }
                // the armoury: spears, swords and shields
                for (let k = 0; k < 5; k++) {
                    const u = d + 250 + k * 9;
                    p.line(u, 310, u, 272 + (k % 2) * 4, O[3], 2);
                    PG(p, [
                        [u - 3, 273 + (k % 2) * 4],
                        [u, 266 + (k % 2) * 4],
                        [u + 3, 273 + (k % 2) * 4],
                    ], [I[3]]);
                }
                p.line(d + 244, 296, d + 294, 296, O[2], 3);
                for (const [u, c] of [
                    [301, RED[1]],
                    [268, '#12101a'],
                ]) {
                    PG(p, [
                        [d + u - 8, 290],
                        [d + u + 8, 290],
                        [d + u + 8, 300],
                        [d + u, 310],
                        [d + u - 8, 300],
                    ], [I[2]]);
                    PG(p, [
                        [d + u - 5, 293],
                        [d + u + 5, 293],
                        [d + u + 5, 300],
                        [d + u, 306],
                        [d + u - 5, 300],
                    ], [c]);
                }
                // the forge: hood, furnace, anvil
                PG(p, [
                    [d + 40, 268],
                    [d + 76, 268],
                    [d + 70, 286],
                    [d + 46, 286],
                ], [I[1]]);
                ashlar(p, r, d + 42, d + 74, 286, 312, [MID[1], MID[2], MID[3]]);
                PG(p, arcP(d + 58, 300, 10, 310), ['#3a140c']);
                PG(p, [
                    [d + 12, 312],
                    [d + 16, 304],
                    [d + 13, 298],
                    [d + 10, 298],
                    [d + 4, 294],
                    [d + 30, 294],
                    [d + 28, 300],
                    [d + 22, 302],
                    [d + 26, 312],
                ], [I[2]]);
                p.line(d + 12, 295, d + 29, 295, I[3], 2);
                p.line(d + 24, 290, d + 34, 280, O[3], 2);
                p.line(d + 31, 277, d + 37, 283, I[3], 4);
            });
        }, '#0b1020');
        yield;
        // the cobbles in perspective
        box('#2a2f40', X0, 308, WIDE, 92);
        box('#10121c', X0, 308, WIDE, 2);
        for (let j = 0, y = 311; y < 398; j++) {
            const h = 6 + j * 2;
            for (let x = X0 - (j % 2) * 9; x < X1;) {
                const w = int(r, 11 + j * 2, 20 + j * 3);
                box(['#343a4e', '#3a4056', '#2f3548'][int(r, 0, 2)], x + 1, y + 1, w - 2, h - 2);
                box('#4a536c', x + 2, y + 1, w - 4, 1);
                x += w;
            }
            y += h;
        }
        yield* trail(r, ['#221f26', '#36323a', '#454046', '#5b545a', '#787076']);
        yield* layer((p) => {
            for (const x of YTOR) {
                PG(p, [
                    [x - 3, 272],
                    [x + 3, 272],
                    [x + 2, 288],
                    [x - 2, 288],
                ], O.slice(1, 4));
                PG(p, [
                    [x - 5, 266],
                    [x + 5, 266],
                    [x + 4, 273],
                    [x - 4, 273],
                ], [I[2]]);
            }
            rep((d) => {
                barrelP(p, d + 14, 350, O.slice(1, 4));
                barrelP(p, d + 30, 355, O.slice(1, 4));
                // the arrow cart
                PG(p, [
                    [d + 236, 346],
                    [d + 232, 330],
                    [d + 284, 330],
                    [d + 280, 346],
                ], [O[2]]);
                p.line(d + 232, 331, d + 284, 331, O[3], 3);
                for (let k = 0; k < 7; k++) {
                    const u = d + 238 + k * 7;
                    p.line(u, 329, u + (k - 3) * 2, 312, O[3]);
                    PG(p, [
                        [u + (k - 3) * 2 - 3, 316],
                        [u + (k - 3) * 2, 309],
                        [u + (k - 3) * 2 + 3, 316],
                    ], ['#c8b488']);
                }
                for (const u of [242, 274]) {
                    p.ball(d + u, 348, 8, 8, O.slice(0, 3));
                    p.ball(d + u, 348, 2.4, 2.4, [I[3]], false);
                }
                // bucket, sacks, tufts
                for (const [u, v] of [
                    [96, 353],
                    [106, 356],
                ])
                    p.ball(d + u, v - 6, 7, 8, ['#4a3a28', '#6a543a', '#8a7450']);
                skullP(p, d + 196, 356, 1, B);
                for (const [u, v] of [
                    [70, 355],
                    [178, 357],
                    [308, 356],
                ])
                    blades(p, d + u, v, 8, dim(T_LEAF, 0.4, amb));
            });
        }, '#0b1020');
        yield;
        for (const [list, y, c] of [
            [YTOR, 262, '#ff8a2a'],
            [FORGE, 302, '#ff6a1a'],
        ])
            for (const x of list)
                for (const [q, a] of [
                    [24, 0.07],
                    [14, 0.11],
                ]) {
                    g.globalAlpha = a;
                    disc(c, x, y, q);
                    g.globalAlpha = 1;
                }
    }
    function yardLive(T) {
        YTOR.forEach((x, i) => flame(T, x, 267, 4, 15, i * 1.7));
        FORGE.forEach((x, i) => {
            flame(T, x, 309, 6, 17, i * 2.3);
            for (let k = 0; k < 5; k++) {
                const f = (T / 900 + k / 5 + i * 0.3) % 1;
                box('#ffb648', Math.round(x + Math.sin(f * 7 + k) * 7), Math.round(292 - f * 30), 1, 1);
            }
        });
    }
    const torches = (L) => (T) => {
        for (const [i, x] of L.entries()) {
            const k = Math.floor(T / 110 + i * 2) % 3;
            box('#b0241a', x - 4, 256 - (k % 2), 8, 8 + (k % 2));
            box('#e8702a', x - 3, 253 - k, 6, 10 + k);
            box('#ffd834', x - 1, 257 - k, 3, 6 + k);
        }
    };
    const HTOR = [56, 264, -324, -116, 436, 644, 824, -496];
    function* hall() {
        const r = randomFrom(111), amb = '#1e1a2c', S1 = dim(T_STONE, 0.56, amb), S2 = dim(['#2a2632', '#443e4e', '#625a6c', '#8a8094'], 0.26, amb), W = dim(T_BARK, 0.2, amb), I = dim(T_IRON, 0.16, amb);
        nightSky(r, ['#0b1628', '#112036', '#172a42', '#1e3450', '#46607c', '#8f9fc0']);
        moon(['#1a3048', '#223a52', '#486a80', '#54788c']);
        yield* vThrone('#17263a');
        yield;
        {
            const m = yield* sculptSlowly(WIDE, 310, (p) => {
                blocks(p, r, S1, 0, 310);
                RC(p, X0, 286, WIDE, 24, [W[1], W[2]]);
                for (let x = X0; x < X1; x += 26)
                    RC(p, x, 290, 20, 16, [W[1]]);
                rep((d) => {
                    for (const x of [92, 228])
                        PG(p, arcP(d + x, 136, 31, 284), S2);
                });
            }, { ox: OFF });
            const c = penOf(m);
            c.globalCompositeOperation = 'destination-out';
            for (const d of [0, -380, 380, -760, 760])
                for (const x of [92, 228])
                    for (let y = 100; y < 278; y++) {
                        const w = y < 136 ? 24 * Math.sqrt(1 - ((136 - y) / 36) ** 2) : 24;
                        if (w > 0)
                            for (const [a, b] of [
                                [-w, -1],
                                [2, w],
                            ])
                                if (y % 34 > 2)
                                    c.fillRect(Math.round(d + x + a) + OFF, y, Math.round(b - a), 1);
                    }
            stamp(m);
        }
        yield;
        slab(r, dim(['#241e2c', '#38303f', '#4e4456', '#6a5e70'], 0.3, amb));
        for (const d of [0, -380, 380, -760, 760])
            for (const x of [92, 228]) {
                g.globalAlpha = 0.16;
                poly('#6a9ab8', [
                    [d + x - 24, 310],
                    [d + x + 24, 310],
                    [d + x + 4, 358],
                    [d + x - 50, 358],
                ]);
                g.globalAlpha = 1;
            }
        carpet(dim(T_RED, 0.36, amb), '#8a6428');
        yield* layer((p) => {
            for (let x = X0; x < X1; x += 54) {
                PG(p, [
                    [x, -2],
                    [x + 14, -2],
                    [x + 14, 14],
                    [x, 14],
                ], W);
            }
            RC(p, X0, 12, WIDE, 8, W);
            rep((d) => {
                column(p, d + 160, 20, 322, 24, S2);
                column(p, d - 30, 20, 326, 34, S2);
                for (const x of [22, 298]) {
                    PG(p, [
                        [d + x - 14, 56],
                        [d + x + 14, 56],
                        [d + x + 14, 134],
                        [d + x, 124],
                        [d + x - 14, 134],
                    ], ['#120d18', '#221b2c', '#342a42']);
                    PG(p, [
                        [d + x - 7, 92],
                        [d + x, 76],
                        [d + x + 8, 92],
                        [d + x, 108],
                    ], T_RED);
                    p.line(d + x, 72, d + x, 114, '#a8701c');
                    RC(p, d + x - 17, 52, 34, 4, W);
                }
                // the pedestals of the suits of armour
                for (const x of [22, 126, 194, 298])
                    PG(p, [
                        [d + x - 18, 340],
                        [d + x - 18, 332],
                        [d + x + 18, 332],
                        [d + x + 18, 340],
                    ], T_STONE);
                // one is empty: the helmet is on the floor
                p.ball(d + 92, 352, 6, 5, I);
                RC(p, d + 88, 351, 8, 2, [K]);
                p.line(d + 104, 356, d + 124, 352, '#8490a6', 2);
                // chandelier
                for (const x of [92, 228]) {
                    p.line(d + x, 18, d + x, 46, '#545e72');
                    RC(p, d + x - 20, 46, 40, 4, T_IRON);
                    for (const a of [-18, -7, 5, 16]) {
                        RC(p, d + x + a, 38, 3, 8, ['#a09276', '#cdc0a0']);
                        p.dot(d + x + a + 1, 35, '#ffd834', 2);
                    }
                }
            });
            for (const x of HTOR) {
                PG(p, [
                    [x - 3, 270],
                    [x + 3, 270],
                    [x + 2, 286],
                    [x - 2, 286],
                ], W);
                RC(p, x - 5, 264, 10, 6, T_IRON);
            }
        });
        // the suits of armour in the hall are those of the knights fought here, at double size
        g.imageSmoothingEnabled = false;
        rep((d) => {
            ['halberdier', 'squire', 'greatsword', 'maceman'].forEach((kind, k) => {
                g.drawImage(FOE_ART[kind][0], d + [22, 126, 194, 298][k] - 30, 278, 60, 56);
            });
        });
    }
    const KTOR = [40, 280, -340, -100, 420, 660, 800, -480];
    function* throne() {
        const r = randomFrom(121), amb = '#1c1626', S1 = dim(T_STONE, 0.6, amb), S2 = dim(['#2a2632', '#443e4e', '#625a6c', '#8a8094'], 0.28, amb), W = dim(T_BARK, 0.2, amb), R3b = dim(T_RED, 0.26, amb), B = dim(T_BONE, 0.2, amb);
        yield* layer((p) => {
            blocks(p, r, S1, 0, 310);
            rep((d) => {
                // dragon stained glass
                PG(p, arcP(d + 160, 56, 46, 112), S2);
                PG(p, arcP(d + 160, 56, 40, 112), ['#1e2c48']);
                for (const [a, c] of [
                    [-28, '#3c2a5e'],
                    [-14, '#5e1622'],
                    [0, '#8a5a1c'],
                    [14, '#5e1622'],
                    [28, '#3c2a5e'],
                ])
                    RC(p, d + 160 + a - 6, 30 + Math.abs(a) * 0.7, 12, 82 - Math.abs(a) * 0.7, [c]);
                for (const a of [-21, -7, 7, 21])
                    p.line(d + 160 + a, 14, d + 160 + a, 112, S2[0]);
                for (const y of [50, 80])
                    p.line(d + 122, y, d + 198, y, S2[0]);
                PG(p, [
                    [d + 160, 34],
                    [d + 170, 50],
                    [d + 184, 44],
                    [d + 174, 66],
                    [d + 164, 64],
                    [d + 160, 92],
                    [d + 156, 64],
                    [d + 146, 66],
                    [d + 136, 44],
                    [d + 150, 50],
                ], ['#120d18']);
                for (const x of [60, 260]) {
                    PG(p, arcP(d + x, 52, 19, 112), S2);
                    PG(p, arcP(d + x, 52, 14, 112), ['#22365a']);
                    p.line(d + x, 36, d + x, 112, S2[0]);
                    p.line(d + x - 13, 74, d + x + 13, 74, S2[0]);
                }
                // under the gallery: dark arcades
                for (const x of [60, 260]) {
                    PG(p, arcP(d + x, 196, 34, 310), S2);
                    vGraves(p, d + x);
                }
                // drapes and the grand staircase with the throne
                PG(p, [
                    [d + 116, 142],
                    [d + 204, 142],
                    [d + 212, 310],
                    [d + 108, 310],
                ], R3b);
                for (const a of [-34, -20, 20, 34])
                    p.line(d + 160 + a * 0.9, 146, d + 160 + a * 1.1, 306, R3b[1], 2);
                RC(p, d + 112, 140, 96, 5, ['#5a3410', '#a8701c']);
                for (let i = 0; i < 5; i++)
                    RC(p, d + 122 - i * 7, 280 + i * 6, 76 + i * 14, 7, S2);
                PG(p, [
                    [d + 136, 280],
                    [d + 134, 214],
                    [d + 128, 196],
                    [d + 140, 204],
                    [d + 146, 180],
                    [d + 154, 198],
                    [d + 160, 168],
                    [d + 166, 198],
                    [d + 174, 180],
                    [d + 180, 204],
                    [d + 192, 196],
                    [d + 186, 214],
                    [d + 184, 280],
                ], T_IRON);
                RC(p, d + 144, 214, 32, 38, R3b);
                RC(p, d + 138, 252, 44, 9, T_IRON);
                RC(p, d + 142, 261, 36, 19, [T_IRON[1]]);
                for (const s of [-1, 1]) {
                    RC(p, d + 160 + s * 24 - 5, 240, 10, 5, T_IRON);
                    RC(p, d + 160 + s * 24 - 3, 245, 6, 34, T_IRON);
                }
                skullP(p, d + 160, 208, 1.2, B);
            });
            ledge(p, 118, S2);
            // balustrade behind the boss
            for (let x = X0; x < X1; x += 15)
                RC(p, x, 101, 4, 17, S2);
            RC(p, X0, 97, WIDE, 5, S2);
        });
        yield;
        slab(r, dim(['#241e2c', '#38303f', '#4e4456', '#6a5e70'], 0.3, amb));
        carpet(dim(T_RED, 0.36, amb), '#8a6428');
        yield* layer((p) => {
            rep((d) => {
                column(p, d - 30, -2, 328, 36, S2);
                for (const x of [110, 210]) {
                    column(p, d + x, 142, 316, 16, S2);
                }
                for (const x of [8, 312]) {
                    PG(p, [
                        [d + x - 13, 146],
                        [d + x + 13, 146],
                        [d + x + 13, 222],
                        [d + x, 212],
                        [d + x - 13, 222],
                    ], ['#120d18', '#221b2c', '#342a42']);
                    PG(p, [
                        [d + x - 7, 182],
                        [d + x, 166],
                        [d + x + 8, 182],
                        [d + x, 198],
                    ], T_RED);
                }
                PG(p, [
                    [d + 30, 354],
                    [d + 32, 342],
                    [d + 56, 338],
                    [d + 64, 352],
                ], W);
                p.limb(d + 36, 340, 2, d + 28, 324, 1.6, W);
                p.ball(d + 140, 354, 5, 2.4, T_GOLD);
                p.ball(d + 178, 355, 6, 3, T_GOLD);
                p.line(d + 262, 356, d + 286, 350, '#8490a6', 2);
                p.ball(d + 296, 346, 8, 9, dim(HIDE, 0.3, amb));
                p.ball(d + 296, 346, 2.4, 2.6, T_IRON);
                skullP(p, d + 16, 356, 1.1, B);
            });
            for (const x of KTOR) {
                PG(p, [
                    [x - 3, 270],
                    [x + 3, 270],
                    [x + 2, 286],
                    [x - 2, 286],
                ], W);
                RC(p, x - 5, 264, 10, 6, T_IRON);
            }
        });
    }
    // The two suits of armour beside the throne are not part of the backdrop: Dravok calls them to fight and the pedestal stays
    const plinth = lazy(() => sculpt(40, 76, (p) => PG(p, [
        [4, 72],
        [4, 66],
        [28, 66],
        [28, 72],
    ], T_STONE)));
    const throneFire = torches(KTOR);
    function throneLive(T) {
        throneFire(T);
        for (const d of [-760, -380, 0, 380, 760]) {
            for (const x of [84, 236]) {
                drawSprite(plinth(), d + x - 16, 276);
                // the same lancers that come onto the field, with their feet on the pedestal
                if (d || !suitsAwake)
                    drawSprite(LANCER_ART.stand, d + x - LANCER_W / 2, 342 - LANCER_FEET);
            }
        }
    }
    return [
        { paint: yard, live: yardLive, glow: '255,190,90' },
        { paint: hall, live: torches(HTOR), glow: '255,190,90' },
        { paint: throne, live: throneLive, glow: '255,190,90' },
    ];
})();
