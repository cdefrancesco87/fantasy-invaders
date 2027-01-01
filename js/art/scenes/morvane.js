"use strict";
// Toward Morvane's lair: graveyard, ruined chapel, crypt
const ROAD_TO_MORVANE = (() => {
    const { layer, stamp, dim, T_STONE, PG, RC, T_IRON, nightSky, moon, cloud, X0, X1, int, pine, field, trail, T_BARK, T_BONE, T_LEAF, WIDE, rep, skullP, column, bareP, blades, blocks, OFF, slab, T_RED, T_GOLD, rock, ledge, T_CLAY, ribs, ashlar, disc, } = SceneKit;
    const GLASS = [
        ['#2c1c3c', '#442a58', '#5e3c74'],
        ['#132c44', '#1c4460', '#2a607c'],
        ['#3c1a20', '#5a2630', '#763844'],
        ['#3c3014', '#5a481c', '#766030'],
    ];
    const GN = ['#0c1424', '#121c30', '#1c2a3c', '#2a3c48', '#4c6470', '#8a9cb0'];
    /** A point of the pointed arch: s is the side, r the radius, a the angle from the springing */
    const onArch = (x, y, q, s, r, a) => [
        x + s * (q * 0.5 - r * Math.cos(a)),
        y - r * Math.sin(a),
    ];
    /** Voussoirs laid in an arch: the archivolt of doors and windows, pointed, t wide */
    function voussoirs(p, x, y, q, t, c, n = 7) {
        const r0 = q * 1.5, r1 = r0 + t;
        for (const s of [1, -1]) {
            const at = (r, i) => onArch(x, y, q, s, r, (i / n) * Math.acos((q * 0.5) / r));
            for (let i = 0; i < n; i++) {
                PG(p, [at(r0, i), at(r1, i), at(r1, i + 1), at(r0, i + 1)], c);
                p.line(...at(r0, i), ...at(r1, i), c[0]);
            }
        }
    }
    /** The opening of a pointed arch, from the springing y down to b */
    function ogive(x, y, q, b, n = 8) {
        const r = q * 1.5, top = Math.acos(1 / 3);
        const side = (s) => [...Array(n + 1)].map((_, i) => onArch(x, y, q, s, r, (i / n) * top));
        return [[x - q, b], ...side(1), ...side(-1).reverse(), [x + q, b]];
    }
    /** Carved gravestone: five styles */
    function stele(p, x, y, s, c, kind) {
        const P = (pts, col = c) => PG(p, pts.map(([a, b]) => [x + a * s, y + b * s]), col);
        const L = (a, b, d, e, col = c[0]) => p.line(x + a * s, y + b * s, x + d * s, y + e * s, col);
        if (kind === 0) {
            // Celtic cross
            P([
                [-3, 0],
                [-2, -30],
                [2, -30],
                [3, 0],
            ]);
            p.ball(x, y - 23 * s, 7.5 * s, 7.5 * s, c);
            for (const [a, b] of [
                [-3, -26],
                [3, -26],
                [-3, -20],
                [3, -20],
            ])
                p.ball(x + a * s, y + b * s, 1.7 * s, 1.7 * s, [c[0]], false);
            P([
                [-10, -25],
                [10, -25],
                [10, -21],
                [-10, -21],
            ]);
            P([
                [-2.5, -33],
                [2.5, -33],
                [2.5, -14],
                [-2.5, -14],
            ]);
            P([
                [-7, 0],
                [-5, -5],
                [5, -5],
                [7, 0],
            ]);
        }
        else if (kind === 1) {
            // round-headed headstone, with frame and inscription
            P([
                [-9, 0],
                [-9, -17],
                [-7, -22],
                [-3, -25],
                [3, -25],
                [7, -22],
                [9, -17],
                [9, 0],
            ]);
            P([
                [-6, -3],
                [-6, -17],
                [-3, -21],
                [3, -21],
                [6, -17],
                [6, -3],
            ], [c[1], c[1], c[2]]);
            L(0, -19, 0, -13);
            L(-2, -17, 2, -17);
            for (const b of [-10, -7])
                L(-4, b, 4, b);
            L(5, -24, 2, -18);
        }
        else if (kind === 2) {
            // obelisk
            P([
                [-7, 0],
                [-7, -5],
                [7, -5],
                [7, 0],
            ]);
            P([
                [-4, -5],
                [-2.5, -30],
                [0, -35],
                [2.5, -30],
                [4, -5],
            ]);
            p.ball(x, y - 23 * s, 1.6 * s, 2 * s, [c[0]], false);
            for (const b of [-17, -13, -9])
                L(-2, b, 2, b);
        }
        else if (kind === 3) {
            // crooked and broken
            P([
                [-10, 0],
                [-6, -19],
                [-1, -16],
                [2, -22],
                [8, -18],
                [8, 0],
            ]);
            L(-2, -15, 1, -7);
            L(1, -7, -1, -2);
            for (const b of [-11, -8])
                L(-5 + b / 8, b, -2, b);
        }
        else {
            // with the carved skull
            P([
                [-8, 0],
                [-8, -18],
                [-11, -20],
                [-5, -22],
                [0, -28],
                [5, -22],
                [11, -20],
                [8, -18],
                [8, 0],
            ]);
            skullP(p, x, y - 12 * s, 0.75 * s, [c[1], c[2], c[3]]);
            L(-5, -8, 5, -2, c[3]);
            L(5, -8, -5, -2, c[3]);
        }
    }
    function candle(p, x, y, h) {
        RC(p, x - 2, y - h, 4, h, ['#8a7c64', '#cdc0a0']);
        p.line(x + 1, y - h + 1, x + 1, y - h + 4, '#cdc0a0');
        p.dot(x - 1, y - h - 3, '#7be030', 3);
        p.dot(x, y - h - 5, '#d8ff8a', 2);
    }
    /** Iron lantern with the warm flame */
    function lantern(p, x, y) {
        PG(p, [
            [x - 6, y - 12],
            [x, y - 17],
            [x + 6, y - 12],
        ], T_IRON);
        RC(p, x - 4, y - 12, 8, 10, ['#7a3c10', '#c87820', '#ffd070']);
        p.line(x, y - 12, x, y - 3, T_IRON[1]);
        RC(p, x - 5, y - 3, 10, 3, T_IRON);
    }
    function ivy(p, r, x, y, h, c) {
        for (let i = 0; i < h; i += 5) {
            const a = x + Math.sin(i / 8 + x) * 4;
            p.line(a, y - i, x + Math.sin((i + 5) / 8 + x) * 4, y - i - 5, c[0]);
            for (const e of [-1, 1])
                if (r() < 0.8) {
                    const lx = a + e * int(r, 2, 6), ly = y - i + int(r, -2, 2);
                    PG(p, [
                        [lx - 3, ly],
                        [lx, ly - 3],
                        [lx + 3, ly],
                        [lx, ly + 3],
                    ], c);
                }
        }
    }
    /** 13: the ruined chapel on the hill */
    function* vChapel(amb) {
        for (let x = -4; x < 208; x++) {
            const y = Math.round(306 - 30 * Math.max(0, Math.sin(((x + 4) / 212) * Math.PI)) ** 0.7);
            box('#1b2c36', x, y, 1, 330 - y);
            box('#35505a', x, y, 1, 1);
        }
        yield* layer((p) => {
            const S = dim(T_STONE, 0.42, amb), D = dim(T_STONE, 0.62, amb), R = dim(['#1c1a2a', '#2e2a40', '#443c58', '#5c5272'], 0.4, amb), G = ['#2f6a34', '#4a9a40', '#8ad860'], hole = ['#0b121e'];
            // nave with the caved-in roof
            RC(p, 56, 224, 86, 62, S);
            PG(p, [
                [52, 226],
                [78, 190],
                [96, 196],
                [92, 208],
                [102, 204],
                [100, 226],
            ], R);
            for (const [a, b] of [
                [104, 196],
                [116, 202],
                [128, 210],
            ]) {
                p.line(a, 226, a + 4, b, D[1], 2);
                p.line(a + 4, b, a + 12, 226, D[1]);
            }
            for (let y = 196; y < 224; y += 6)
                p.line(56 + (224 - y) * 0.1, y, 56 + (y - 190) * 0.9, y, R[0]);
            // buttresses
            for (const x of [52, 76, 118, 142]) {
                PG(p, [
                    [x - 4, 286],
                    [x - 4, 240],
                    [x, 232],
                    [x + 4, 240],
                    [x + 4, 286],
                ], S);
                p.line(x - 3, 256, x + 3, 256, S[0]);
            }
            // pointed windows, lit green
            for (const x of [64, 88, 108, 130]) {
                PG(p, ogive(x, 252, 6, 270), hole);
                PG(p, ogive(x, 253, 3.5, 268), G);
                voussoirs(p, x, 252, 6, 2.5, S, 4);
                p.line(x, 244, x, 268, hole[0]);
            }
            // rose window
            p.ball(98, 232, 9, 9, S);
            p.ball(98, 232, 6.5, 6.5, G, false);
            for (let i = 0; i < 4; i++) {
                const a = (i * Math.PI) / 4;
                p.line(98 - Math.cos(a) * 6, 232 - Math.sin(a) * 6, 98 + Math.cos(a) * 6, 232 + Math.sin(a) * 6, hole[0]);
            }
            // bell tower
            RC(p, 142, 178, 26, 108, S);
            PG(p, [
                [139, 180],
                [144, 158],
                [150, 168],
                [156, 146],
                [160, 166],
                [166, 160],
                [171, 180],
            ], R);
            for (const y of [180, 214, 250])
                RC(p, 140, y, 30, 4, S);
            PG(p, ogive(155, 198, 6, 213), hole);
            p.ball(155, 205, 3.5, 4, dim(T_GOLD, 0.4, amb));
            voussoirs(p, 155, 198, 6, 2.5, S, 4);
            PG(p, ogive(155, 234, 3.5, 246), G);
            p.line(156, 146, 156, 134, D[2], 2);
            p.line(151, 139, 161, 139, D[2], 2);
            // portal
            PG(p, ogive(98, 264, 9, 286), ['#1a3a22']);
            voussoirs(p, 98, 264, 9, 3, S, 5);
            for (let y = 230; y < 284; y += 9)
                for (let x = 60 + ((y / 9) % 2) * 6; x < 138; x += 14)
                    if (Math.abs(x - 98) > 14)
                        p.line(x, y, x + 6, y, S[1]);
        }, '#0e1826');
    }
    /** 14: the trapdoor open onto the crypt */
    function vCrypt(p, d, S) {
        const W = ['#1c100c', '#3a2418', '#54361f', '#6e4a2a'];
        // the lid, flipped back
        PG(p, [
            [d + 132, 320],
            [d + 139, 301],
            [d + 181, 301],
            [d + 188, 320],
        ], W);
        for (const a of [149, 160, 171])
            p.line(d + a, 303, d + a, 319, W[0]);
        for (const b of [305, 315])
            p.line(d + 138, b, d + 182, b, T_IRON[2], 2);
        p.ball(d + 160, 310, 4, 4, T_IRON);
        p.ball(d + 160, 310, 2, 2, [W[1]], false);
        // stone frame and stairs
        PG(p, [
            [d + 122, 351],
            [d + 132, 319],
            [d + 188, 319],
            [d + 198, 351],
        ], S);
        PG(p, [
            [d + 130, 347],
            [d + 137, 323],
            [d + 183, 323],
            [d + 190, 347],
        ], ['#08120c']);
        for (const [y, a, c] of [
            [343, 27, '#3c4a44'],
            [337, 22, '#32443a'],
            [332, 17, '#2c4c34'],
            [328, 13, '#397038'],
        ]) {
            RC(p, d + 160 - a, y, a * 2, 3, [c]);
            p.line(d + 160 - a, y, d + 160 + a - 1, y, mix(c, '#b8ff90', 0.25));
        }
        RC(p, d + 152, 323, 16, 4, ['#5ab044']);
        RC(p, d + 156, 323, 8, 2, ['#c8ff8a']);
        for (const x of [126, 194])
            candle(p, d + x, 351, 9);
    }
    /** 15: the quarry, beyond the open gate */
    function vQuarry(p, x) {
        PG(p, ogive(x, 226, 32, 310), ['#1a2c48']);
        PG(p, ogive(x, 246, 32, 310), ['#243c58']);
        for (const [a, b] of [
            [-12, 208],
            [8, 196],
            [18, 220],
            [-22, 232],
            [2, 214],
        ])
            p.dot(x + a, b, '#a8c8e0');
        p.ball(x + 12, 214, 8, 8, ['#5e8494', '#7a9eb0', '#9abcc8'], false);
        const G = ['#2c3844', '#46566a', '#60748a'];
        // stepped quarry wall, crane and squared blocks
        PG(p, [
            [x - 32, 268],
            [x - 22, 252],
            [x - 8, 252],
            [x - 8, 240],
            [x + 8, 240],
            [x + 8, 258],
            [x + 22, 258],
            [x + 22, 246],
            [x + 32, 246],
            [x + 32, 310],
            [x - 32, 310],
        ], ['#263442', '#34465a', '#405468']);
        for (const b of [264, 278])
            p.line(x - 30, b, x + 30, b, '#1c2836');
        p.line(x + 4, 292, x + 4, 222, '#4a3018', 3);
        p.line(x + 4, 224, x + 25, 214, '#4a3018', 3);
        p.line(x + 4, 246, x + 16, 219, '#4a3018', 2);
        p.line(x + 24, 215, x + 24, 244, '#8a7c64');
        RC(p, x + 18, 244, 12, 9, G);
        for (const [a, b, w, h] of [
            [-4, 296, 17, 14],
            [13, 298, 19, 12],
            [5, 284, 16, 12],
        ]) {
            RC(p, x + a, b, w, h, G);
            p.line(x + a + 2, b + 2, x + a + w - 3, b + 2, G[2]);
        }
        // the wood and iron door leaf, ajar
        const W = ['#141008', '#2c2416', '#3e3420', '#54482c'];
        PG(p, [
            [x - 32, 310],
            [x - 32, 228],
            [x - 28, 208],
            [x - 18, 194],
            [x - 8, 188],
            [x - 9, 306],
        ], W);
        for (const a of [-24, -16])
            p.line(x + a, 204, x + a, 308, W[0]);
        for (const b of [222, 262, 292]) {
            RC(p, x - 32, b, 23, 5, T_IRON);
            for (let a = -29; a < -10; a += 6)
                p.dot(x + a, b + 2, T_IRON[3], 2);
        }
        p.ball(x - 14, 248, 3.5, 3.5, T_IRON);
    }
    function* graves() {
        const r = randomFrom(131), amb = '#16232c';
        nightSky(r, GN);
        moon(['#1c3040', '#263c4a', '#4c7078', '#6a929a']);
        for (const [x, y, s] of [
            [70, 130, 1.1],
            [270, 214, 1],
            [-130, 170, 1.1],
            [450, 150, 1.1],
            [680, 190, 1],
        ])
            cloud('#24384a', x, y, s);
        for (const d of [0, -430, 430, -860]) {
            for (let x = -215; x < 215; x += 1) {
                const y = Math.round(268 + 14 * Math.sin(x / 61) + 6 * Math.sin(x / 17));
                box('#1a2a38', d + 160 + x, y, 1, 330 - y);
            }
            for (const [x, y] of [
                [196, 268],
                [214, 262],
                [250, 258],
                [-6, 272],
                [-30, 276],
                [300, 274],
            ]) {
                box('#121e2a', d + x, y - 9, 2, 10);
                box('#121e2a', d + x - 3, y - 6, 8, 2);
            }
        }
        for (let x = X0; x < X1; x += int(r, 10, 16)) {
            const h = int(r, 30, 56);
            if (x < -6 || x > 214)
                pine('#16262f', '#22363e', x, 310, h);
        }
        yield* vChapel('#1c2a3c');
        yield;
        field(r, ['#1a2a28', '#22362f', '#2e4a3e'], '#43685a');
        yield* trail(r, ['#1e1c20', '#322e30', '#423c3a', '#565048', '#706858']);
        const ST = dim(T_STONE, 0.14, amb), FAR = dim(T_STONE, 0.4, amb), W = dim(T_BARK, 0.3, amb), B = dim(T_BONE, 0.14, amb), I = dim(T_IRON, 0.12, amb), LF = dim(T_LEAF, 0.2, amb), E = dim(T_CLAY, 0.3, amb);
        // the stone boundary wall, the railing on top and the great entrance arch
        yield* layer((p) => {
            const WALL = [mix(FAR[0], '#0c1420', 0.3), FAR[1], FAR[2]];
            for (let x = X0; x < X1; x += 9) {
                const h = 22 + (((x + 540) / 9) % 2) * 5;
                p.line(x, 298, x, 298 - h, I[2], 2);
                PG(p, [
                    [x - 2, 298 - h],
                    [x + 1, 291 - h],
                    [x + 4, 298 - h],
                ], I);
            }
            RC(p, X0, 282, WIDE, 3, [I[1]]);
            ashlar(p, r, X0, X1, 296, 330, WALL);
            PG(p, [
                [X0, 292],
                [X1, 292],
                [X1, 298],
                [X0, 298],
            ], [FAR[2]]);
            rep((d) => {
                for (const x of [12, 196, 316]) {
                    ashlar(p, r, d + x - 9, d + x + 9, 262, 330, [ST[0], ST[1], ST[2]]);
                    PG(p, [
                        [d + x - 13, 262],
                        [d + x - 13, 255],
                        [d + x + 13, 255],
                        [d + x + 13, 262],
                    ], [ST[2]]);
                    skullP(p, d + x, 254, 1, B);
                }
                const x = d + 154;
                for (const side of [-1, 1]) {
                    ashlar(p, r, x + side * 34 - 9, x + side * 34 + 9, 236, 330, [ST[0], ST[1], ST[2]]);
                    PG(p, [
                        [x + side * 34 - 13, 236],
                        [x + side * 34, 220],
                        [x + side * 34 + 13, 236],
                    ], [ST[2]]);
                    p.line(x + side * 34, 221, x + side * 34, 210, ST[3], 3);
                    p.line(x + side * 34 - 4, 214, x + side * 34 + 4, 214, ST[3], 2);
                    // the gate leaves ajar
                    for (let k = 0; k < 4; k++) {
                        const gx = x + side * (25 - k * 4);
                        p.line(gx, 330, gx, 262 - k * 5, I[2], 2);
                        PG(p, [
                            [gx - 3, 262 - k * 5],
                            [gx, 254 - k * 5],
                            [gx + 3, 262 - k * 5],
                        ], I);
                    }
                    for (const y of [272, 316])
                        p.line(x + side * 25, y, x + side * 13, y - 6, I[1], 3);
                    lantern(p, x + side * 34, 268);
                }
                // the wrought-iron arch with the skull
                for (const [q, h] of [
                    [34, 26],
                    [28, 18],
                ])
                    for (let i = 0; i < 16; i++) {
                        const at = (k) => [
                            x + Math.cos(Math.PI * (1 + k / 16)) * q,
                            238 + Math.sin(Math.PI * (1 + k / 16)) * h,
                        ];
                        p.line(...at(i), ...at(i + 1), I[2], 2);
                    }
                for (const a of [-20, -10, 10, 20])
                    p.line(x + a, 238 - 18 * Math.sqrt(1 - (a / 30) ** 2), x + a, 238 - 26 * Math.sqrt(1 - (a / 36) ** 2), I[2]);
                skullP(p, x, 218, 1.5, B);
                for (const [a, y, k] of [
                    [54, 328, 1],
                    [76, 325, 3],
                    [108, 328, 2],
                    [346, 328, 2],
                ])
                    stele(p, d + a, y, 0.75, FAR, k);
            });
        });
        yield;
        // the paved lane coming in from the gate
        for (let j = 0, y = 326; y < 358; j++) {
            const h = 4 + j, half = 14 + (y - 326) * 1.1;
            for (const d of [-430, 0, 430])
                for (let x = 154 - half; x < 154 + half - 4;) {
                    const w = Math.min(154 + half - x, int(r, 10, 18) + j);
                    box('#3c4648', Math.round(d + x), y, Math.round(w) - 2, h - 1);
                    box('#56646a', Math.round(d + x), y, Math.round(w) - 2, 1);
                    x += w;
                }
            y += h;
        }
        yield* layer((p) => {
            rep((d) => {
                // the mausoleum
                const m = d + 254;
                for (const [a, y] of [
                    [50, 338],
                    [45, 332],
                ])
                    RC(p, m - a, y, a * 2, 7, ST);
                RC(p, m - 40, 256, 80, 76, ST);
                for (let y = 266; y < 332; y += 11)
                    for (let x = m - 40 + ((y / 11) % 2) * 8; x < m + 36; x += 17)
                        p.line(x, y, x, y + 10, ST[1]);
                for (let y = 276; y < 332; y += 11)
                    p.line(m - 40, y, m + 39, y, ST[1]);
                RC(p, m - 46, 248, 92, 10, ST);
                for (let a = -42; a < 42; a += 9)
                    RC(p, m + a, 258, 4, 4, ST);
                PG(p, [
                    [m - 46, 248],
                    [m, 220],
                    [m + 46, 248],
                ], ST);
                PG(p, [
                    [m - 32, 244],
                    [m, 226],
                    [m + 32, 244],
                ], [ST[1], ST[1], ST[2]]);
                skullP(p, m, 242, 1.2, B);
                for (const s of [-1, 1]) {
                    p.line(m + s * 7, 238, m + s * 20, 240, B[1], 2);
                    p.line(m + s * 7, 241, m + s * 16, 243, B[0]);
                }
                RC(p, m - 2, 208, 5, 14, ST);
                RC(p, m - 7, 211, 15, 4, ST);
                for (const s of [-1, 1])
                    column(p, m + s * 30, 262, 332, 10, ST);
                PG(p, ogive(m, 288, 17, 332), ['#08100c']);
                PG(p, ogive(m + 4, 294, 9, 332), ['#163420']);
                PG(p, ogive(m + 6, 302, 4, 332), ['#2f6a34']);
                voussoirs(p, m, 288, 17, 5, ST, 6);
                PG(p, [
                    [m - 17, 332],
                    [m - 17, 286],
                    [m - 6, 274],
                    [m - 6, 328],
                ], I);
                for (const b of [294, 314])
                    p.line(m - 17, b, m - 6, b - 3, I[3], 2);
                p.ball(m - 9, 306, 2, 2, T_GOLD);
                ivy(p, r, m - 42, 330, 70, LF);
                ivy(p, r, m + 40, 330, 40, LF);
                lantern(p, m - 22, 290);
                lantern(p, m + 22, 290);
                // the weeping angel
                const a = d + 66;
                RC(p, a - 18, 344, 36, 8, ST);
                RC(p, a - 14, 322, 28, 22, ST);
                RC(p, a - 17, 318, 34, 6, ST);
                p.line(a - 8, 331, a + 8, 331, ST[0]);
                p.line(a - 6, 336, a + 6, 336, ST[0]);
                for (const s of [-1, 1]) {
                    PG(p, [
                        [a + s * 4, 284],
                        [a + s * 14, 264],
                        [a + s * 23, 260],
                        [a + s * 27, 272],
                        [a + s * 24, 296],
                        [a + s * 18, 312],
                        [a + s * 8, 300],
                    ], ST);
                    for (const [x0, y0, x1, y1] of [
                        [22, 270, 9, 286],
                        [25, 280, 10, 293],
                        [23, 291, 11, 298],
                        [19, 303, 10, 300],
                    ])
                        p.line(a + s * x0, y0, a + s * x1, y1, ST[0]);
                    p.line(a + s * 14, 265, a + s * 6, 283, ST[3]);
                }
                PG(p, [
                    [a - 11, 318],
                    [a - 7, 296],
                    [a - 6, 283],
                    [a + 6, 283],
                    [a + 7, 296],
                    [a + 11, 318],
                ], ST);
                for (const [x0, x1] of [
                    [-3, -6],
                    [1, 2],
                    [4, 7],
                ])
                    p.line(a + x0, 298, a + x1, 317, ST[1]);
                p.ball(a + 1, 276, 6, 6.4, ST);
                PG(p, [
                    [a - 6, 276],
                    [a - 5, 269],
                    [a + 2, 267],
                    [a + 8, 272],
                    [a + 6, 278],
                    [a, 273],
                ], [ST[1], ST[1], ST[2]]);
                p.limb(a - 6, 288, 2.4, a, 294, 1.6, ST);
                p.limb(a + 6, 288, 2.4, a, 294, 1.6, ST);
                RC(p, a - 1, 294, 3, 22, [ST[3]]);
                RC(p, a - 4, 297, 9, 2, [ST[3]]);
                // graves in front, of different styles
                [
                    [18, 348, 1.15, 0],
                    [112, 340, 1, 1],
                    [137, 352, 1.2, 4],
                    [202, 346, 1, 3],
                    [186, 357, 0.85, 1],
                    [312, 352, 1.1, 0],
                    [-52, 350, 1.2, 2],
                    [36, 357, 0.8, 3],
                    [-6, 338, 0.9, 4],
                    [346, 346, 1, 2],
                ].forEach(([x, y, s, k]) => stele(p, d + x, y, s, ST, k));
                // open grave, turned earth, shovel and a hand coming out
                PG(p, [
                    [d + 140, 359],
                    [d + 148, 350],
                    [d + 180, 350],
                    [d + 186, 359],
                ], ['#08060e']);
                for (const [x, y, w, h] of [
                    [188, 357, 12, 6],
                    [197, 355, 10, 7],
                    [193, 351, 7, 5],
                ])
                    p.ball(d + x, y, w, h, E);
                p.line(d + 196, 351, d + 208, 322, T_BARK[3], 3);
                p.line(d + 204, 320, d + 213, 323, T_BARK[3], 2);
                PG(p, [
                    [d + 192, 360],
                    [d + 191, 348],
                    [d + 200, 349],
                    [d + 199, 358],
                ], T_IRON);
                p.limb(d + 160, 354, 2, d + 158, 343, 1.4, B);
                for (const [x, y] of [
                    [-4, -5],
                    [-1, -7],
                    [2, -7],
                    [5, -4],
                ])
                    p.line(d + 158, 343, d + 158 + x, 343 + y, B[3]);
                for (const [x, y] of [
                    [92, 356],
                    [100, 353],
                    [228, 356],
                    [284, 350],
                ])
                    candle(p, d + x, y, 6 + (x % 4));
                for (const [x, y] of [
                    [46, 358],
                    [292, 357],
                ])
                    skullP(p, d + x, y, 1, B);
            });
            // bare trees, with their roots
            for (const x of [-34, 352, -414, 732]) {
                bareP(p, r, x, 346, 30, 280, W);
                for (const s of [-1, 1])
                    p.limb(x + s * 8, 340, 6, x + s * 30, 350, 1, W);
                p.ball(x + 3, 290, 3, 5, ['#0a0608'], false);
            }
            for (let i = 0; i < 46; i++)
                blades(p, int(r, X0, X1), int(r, 342, 359), int(r, 6, 11), LF);
        });
    }
    function mist(col, y0) {
        return (T) => {
            g.globalAlpha = 0.16;
            for (let i = 0; i < 9; i++) {
                const x = X0 + ((i * 190 + T * 0.008 * (1 + (i % 2))) % (WIDE + 200)) - 100;
                box(col, x | 0, y0 + ((i * 7) % 30), 120, 4);
                box(col, (x | 0) + 16, y0 - 3 + ((i * 7) % 30), 80, 3);
            }
            g.globalAlpha = 1;
        };
    }
    const graveMist = mist('#8aa0a8', 312);
    /** The fog, and the green souls rising from the graves */
    function gravesLive(T) {
        graveMist(T);
        for (const d of [-430, 0, 430])
            [
                [18, 328],
                [112, 318],
                [202, 322],
                [312, 326],
                [140, 350],
            ].forEach(([x, y], i) => {
                const f = (T / 3600 + i * 0.21) % 1, cx = Math.round(d + x + Math.sin(f * 9 + i) * 6), cy = Math.round(y - f * 120);
                g.globalAlpha = 0.75 * (1 - f);
                disc('#6fe0a0', cx, cy, 3, 3);
                box('#d8ffe8', cx - 1, cy - 1, 2, 2);
                for (let t = 1; t < 7; t++)
                    box('#6fe0a0', Math.round(cx - Math.sin((f - t * 0.012) * 9 + i) * 0 + Math.sin(t + f * 20) * 1.5), cy + 2 + t * 2, t < 4 ? 2 : 1, 2);
                g.globalAlpha = 1;
            });
    }
    /** Stone saint in his niche */
    function saint(p, x, y, c, head) {
        PG(p, ogive(x, y - 34, 12, y + 2), ['#0c1018']);
        voussoirs(p, x, y - 34, 12, 4, c, 5);
        PG(p, [
            [x - 8, y],
            [x - 5, y - 26],
            [x + 5, y - 26],
            [x + 8, y],
        ], c);
        for (const a of [-3, 2])
            p.line(x + a, y - 18, x + a * 1.6, y - 1, c[1]);
        if (head) {
            p.ball(x, y - 31, 4.5, 5, c);
            p.ball(x, y - 29, 2.6, 3, [c[1]], false);
        }
        else
            p.line(x - 4, y - 27, x + 3, y - 25, c[0], 2);
        p.limb(x - 5, y - 22, 2, x, y - 16, 1.4, c);
        p.limb(x + 5, y - 22, 2, x, y - 16, 1.4, c);
        RC(p, x - 14, y, 28, 6, c);
        PG(p, [
            [x - 9, y + 6],
            [x + 9, y + 6],
            [x + 3, y + 14],
            [x - 3, y + 14],
        ], c);
    }
    function* chapel() {
        const r = randomFrom(141), amb = '#1a2030';
        nightSky(r, GN);
        moon(['#1c3040', '#263c4a', '#4c7078', '#6a929a']);
        const S1 = dim(T_STONE, 0.44, amb), S2 = dim(T_STONE, 0.22, amb), S3 = dim(T_STONE, 0.1, amb), W = dim(T_BARK, 0.18, amb), B = dim(T_BONE, 0.16, amb), LF = dim(T_LEAF, 0.22, amb);
        // the three windows at the back: centre, half width, springing, sill
        const WIN = [
            [58, 22, 178, 262],
            [160, 38, 146, 262],
            [262, 22, 178, 262],
        ];
        {
            const m = yield* sculptSlowly(WIDE, 310, (p) => {
                blocks(p, r, S1, 40, 310, 26, 13);
                rep((d) => {
                    for (const [x, q, y, b] of WIN) {
                        voussoirs(p, d + x, y, q + 2, 9, S2, 8);
                        for (let j = y; j < b; j += 14)
                            for (const s of [-1, 1])
                                RC(p, d + x + s * (q + 6) - 5, j, 10, 13, S2);
                        RC(p, d + x - q - 14, b, q * 2 + 28, 7, S3);
                    }
                    RC(p, d - 40, 270, 390, 6, S2);
                });
            }, { ox: OFF });
            const c = penOf(m);
            c.globalCompositeOperation = 'destination-out';
            // the top of the wall, collapsed in steps of ashlar
            for (let x = 0; x < WIDE;) {
                const q = (((x - OFF) % 380) + 380) % 380, w = int(r, 9, 17), h = 66 + Math.abs(q - 160) * 0.22 + Math.sin((q / 380) * 6.283 * 3 + 1) * 22 + int(r, 0, 2) * 13;
                c.fillRect(x, 0, w, Math.round(h / 13) * 13);
                x += w;
            }
            // the openings
            for (const d of [0, -380, 380, -760, 760])
                for (const [x, q, y, b] of WIN) {
                    const pts = ogive(d + x, y, q, b);
                    c.beginPath();
                    pts.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](Math.round(px) + OFF, Math.round(py)));
                    c.fill();
                }
            stamp(m);
        }
        yield;
        // tracery, broken stained glass and vaults
        yield* layer((p) => {
            rep((d) => {
                for (const [x, q, y, b] of WIN) {
                    const big = q > 30, top = y - q * 1.1;
                    for (const a of big ? [-13, 13] : [0]) {
                        RC(p, d + x + a - 2, y - (big ? 6 : 12), 4, b - y + (big ? 6 : 12), S2);
                    }
                    for (const s of big ? [-25.5, 0, 25.5] : [-11, 11])
                        voussoirs(p, d + x + s, y - (big ? 4 : 8), big ? 12 : 10, 3, S2, 4);
                    if (big) {
                        p.ball(d + x, y - 26, 14, 14, S2);
                        p.ball(d + x, y - 26, 10, 10, ['#101a2c'], false);
                        for (let i = 0; i < 6; i++) {
                            const a = (i * Math.PI) / 3;
                            p.ball(d + x + Math.cos(a) * 6, y - 26 + Math.sin(a) * 6, 3, 3, GLASS[i % 4]);
                            p.line(d + x, y - 26, d + x + Math.cos(a + 0.52) * 11, y - 26 + Math.sin(a + 0.52) * 11, S2[2]);
                        }
                    }
                    for (let j = y + 14; j < b - 4; j += 22)
                        p.line(d + x - q, j, d + x + q, j, S2[1], 2);
                    // shards of glass left in the leading
                    for (let i = 0; i < (big ? 26 : 10); i++) {
                        const gx = d + x + int(r, -q + 3, q - 9), gy = y - 6 + int(r, 0, 5) * 22 * (i % 2 ? 1 : 0.9);
                        if (gy < b - 14 && gy > top)
                            PG(p, [
                                [gx, gy],
                                [gx + int(r, 4, 8), gy],
                                [gx + int(r, 0, 4), gy + int(r, 6, 14)],
                            ], GLASS[i % 4]);
                    }
                }
                // corbels and stumps of the vaults
                for (const x of [-30, 108, 212]) {
                    for (const s of [-1, 1]) {
                        if (x === 212 && s === -1)
                            continue;
                        let px = d + x, py = 168;
                        for (let i = 1; i <= (x === 108 && s === 1 ? 4 : 6); i++) {
                            const a = i / 7, nx = d + x + s * 62 * a ** 1.6, ny = 168 - 100 * Math.sin((a * Math.PI) / 2);
                            p.limb(px, py, 4.4, nx, ny, 4, S2);
                            p.line(nx - 3, ny + 2, nx + 3, ny - 2, S2[0]);
                            px = nx;
                            py = ny;
                        }
                    }
                    column(p, d + x, 168, 330, 20, S2);
                    for (const a of [-5, 5])
                        p.line(d + x + a, 180, d + x + a, 316, S2[3]);
                }
                saint(p, d + 108, 236, S3, true);
                saint(p, d + 212, 236, S3, false);
                ivy(p, r, d - 30, 320, 130, LF);
                ivy(p, r, d + 30, 268, 76, LF);
                ivy(p, r, d + 196, 190, 46, LF);
                ivy(p, r, d + 290, 268, 100, LF);
            });
        });
        yield;
        slab(r, dim(T_STONE, 0.56, amb));
        yield* trail(r, ['#1e1c22', '#34303a', '#443e46', '#585058', '#706870']);
        yield* layer((p) => {
            rep((d) => {
                // the altar on the steps
                for (const [a, y] of [
                    [64, 310],
                    [56, 303],
                ])
                    RC(p, d + 160 - a, y, a * 2, 8, S3);
                RC(p, d + 126, 278, 68, 26, S3);
                for (const x of [134, 160, 186])
                    PG(p, ogive(d + x, 290, 7, 302), [S3[1]]);
                RC(p, d + 121, 273, 78, 6, S3);
                const red = dim(T_RED, 0.1, amb);
                PG(p, [
                    [d + 144, 272],
                    [d + 176, 272],
                    [d + 176, 294],
                    [d + 168, 289],
                    [d + 160, 296],
                    [d + 152, 289],
                    [d + 144, 294],
                ], red);
                p.line(d + 147, 285, d + 173, 285, T_GOLD[2]);
                // broken cross, open book, candelabra
                RC(p, d + 157, 234, 7, 40, S3);
                PG(p, [
                    [d + 146, 245],
                    [d + 157, 244],
                    [d + 157, 251],
                    [d + 148, 252],
                ], S3);
                PG(p, [
                    [d + 164, 244],
                    [d + 175, 247],
                    [d + 173, 253],
                    [d + 164, 251],
                ], S3);
                PG(p, [
                    [d + 138, 273],
                    [d + 140, 266],
                    [d + 150, 268],
                    [d + 152, 273],
                ], B);
                for (const x of [130, 190]) {
                    p.line(d + x, 273, d + x, 252, T_GOLD[1], 2);
                    p.line(d + x - 7, 258, d + x + 7, 258, T_GOLD[1], 2);
                    for (const a of [-7, 0, 7])
                        candle(p, d + x + a, a ? 258 : 252, 6);
                }
                skullP(p, d + 180, 273, 0.9, B);
                vCrypt(p, d, S3);
                // pews, one overturned
                for (const [x, y] of [
                    [70, 336],
                    [262, 338],
                ]) {
                    RC(p, d + x - 30, y - 16, 60, 6, W);
                    RC(p, d + x - 30, y - 6, 60, 3, W);
                    RC(p, d + x - 30, y, 60, 6, W);
                    for (const a of [-30, -2, 26]) {
                        RC(p, d + x + a, y - 20, 5, 38, W);
                        p.ball(d + x + a + 2, y - 21, 3.5, 3.5, W);
                    }
                }
                PG(p, [
                    [d + 8, 356],
                    [d + 4, 348],
                    [d + 48, 330],
                    [d + 52, 338],
                ], W);
                p.line(d + 14, 350, d + 44, 337, W[1]);
                // the fallen bell
                const G = dim(T_GOLD, 0.24, amb);
                PG(p, [
                    [d + 96, 354],
                    [d + 101, 346],
                    [d + 104, 334],
                    [d + 111, 328],
                    [d + 121, 328],
                    [d + 128, 334],
                    [d + 131, 346],
                    [d + 136, 354],
                ], G);
                RC(p, d + 93, 353, 46, 4, G);
                for (const b of [337, 349])
                    p.line(d + 103, b, d + 129, b, G[0]);
                p.ball(d + 116, 325, 4, 4, G);
                p.ball(d + 116, 325, 1.6, 1.6, ['#0d0a14'], false);
                p.line(d + 120, 338, d + 114, 352, G[0]);
                // fallen capital and rubble
                PG(p, [
                    [d + 206, 358],
                    [d + 204, 344],
                    [d + 214, 340],
                    [d + 216, 348],
                    [d + 232, 344],
                    [d + 236, 356],
                ], S3);
                for (const [x, y, w] of [
                    [44, 357, 18],
                    [222, 358, 14],
                    [300, 354, 22],
                    [314, 358, 12],
                    [-8, 352, 18],
                    [8, 359, 14],
                    [150, 358, 10],
                ])
                    rock(p, d + x, y, w, w * 0.6, S2);
                for (const [x, y] of [
                    [86, 356],
                    [246, 356],
                    [254, 352],
                ])
                    candle(p, d + x, y, 7);
            });
            for (const x of [58, 280, -322, 438])
                skullP(p, x, 357, 1.1, B);
        });
    }
    const BRAZIERS = [52, 268];
    /** The stone king guarding the door: crowned, with the sword pointed at the ground */
    function king(p, x, y, c) {
        PG(p, [
            [x - 15, y],
            [x - 11, y - 38],
            [x - 13, y - 46],
            [x + 13, y - 46],
            [x + 11, y - 38],
            [x + 15, y],
        ], c);
        for (const a of [-8, -4, 5, 9])
            p.line(x + a, y - 24, x + a * 1.25, y - 1, c[1]);
        for (const s of [-1, 1])
            p.ball(x + s * 12, y - 43, 6, 5, c);
        p.ball(x, y - 54, 7, 8, c);
        p.dot(x - 3, y - 55, c[0], 2);
        p.dot(x + 3, y - 55, c[0], 2);
        PG(p, [
            [x - 6, y - 51],
            [x + 6, y - 51],
            [x + 2, y - 40],
            [x, y - 36],
            [x - 2, y - 40],
        ], [c[1], c[2], c[3]]);
        PG(p, [
            [x - 8, y - 59],
            [x - 9, y - 70],
            [x - 4, y - 64],
            [x, y - 72],
            [x + 4, y - 64],
            [x + 9, y - 70],
            [x + 8, y - 59],
        ], c);
        for (const s of [-1, 1])
            p.limb(x + s * 12, y - 40, 3.4, x + s * 2, y - 28, 2.6, c);
        RC(p, x - 2, y - 30, 4, 30, [c[3]]);
        RC(p, x - 8, y - 31, 16, 3, [c[2]]);
        p.ball(x, y - 34, 2.6, 2.6, c);
        RC(p, x - 18, y, 36, 7, c);
    }
    function* crypt() {
        const r = randomFrom(151), amb = '#141c22', T = ['#1a2228', '#2a363c', '#3e4e52', '#5c6e70'], S1 = dim(T, 0.34, amb), S2 = dim(['#1e282e', '#34444a', '#4e6264', '#728886'], 0.16, amb), B = dim(T_BONE, 0.14, amb);
        yield* layer((p) => {
            blocks(p, r, S1, 0, 310, 30, 14);
            rep((d) => {
                // the seal of the buried king
                const m = d + 160;
                PG(p, ogive(m, 70, 44, 118), ['#0b1216']);
                voussoirs(p, m, 70, 44, 9, S2, 9);
                p.ball(m, 78, 29, 29, S2);
                p.ball(m, 78, 23, 23, ['#0e2018'], false);
                for (let i = 0; i < 12; i++) {
                    const a = (i * Math.PI) / 6;
                    p.dot(m + Math.cos(a) * 26, 78 + Math.sin(a) * 26, '#4a8a40', 2);
                }
                for (const s of [-1, 1]) {
                    p.limb(m - s * 34, 108, 2, m + s * 30, 56, 1.6, B);
                    p.ball(m + s * 31, 55, 3.4, 3.4, B);
                }
                skullP(p, m, 98, 3.4, dim(T_BONE, 0.3, amb));
                PG(p, [
                    [m - 17, 64],
                    [m - 20, 46],
                    [m - 9, 56],
                    [m, 40],
                    [m + 9, 56],
                    [m + 20, 46],
                    [m + 17, 64],
                ], dim(T_GOLD, 0.3, amb));
                for (const a of [-20, 0, 20])
                    p.dot(m + a, a ? 46 : 40, '#8ad860', 3);
                // side niches, where the nobles rest
                for (const x of [50, 270]) {
                    PG(p, ogive(d + x, 66, 18, 112), ['#0b1012']);
                    voussoirs(p, d + x, 66, 18, 5, S2, 6);
                    p.ball(d + x, 96, 9, 12, dim(T_CLAY, 0.2, amb));
                    RC(p, d + x - 5, 80, 10, 6, dim(T_CLAY, 0.2, amb));
                    p.line(d + x - 9, 94, d + x + 8, 94, T_GOLD[1]);
                    skullP(p, d + x - 12, 112, 1, B);
                    skullP(p, d + x + 12, 112, 1, B);
                }
                // three-tier burial niches: skulls, bones, urns
                for (const x of [20, 58, 262, 300])
                    for (const y of [160, 202, 244]) {
                        PG(p, ogive(d + x, y + 12, 15, y + 33), S2);
                        PG(p, ogive(d + x, y + 14, 11, y + 29), ['#080c0e']);
                        RC(p, d + x - 17, y + 30, 34, 5, S2);
                        const k = (x * 7 + y) % 4;
                        if (k === 0)
                            for (const a of [-5, 5])
                                skullP(p, d + x + a, y + 29, 1.05, B);
                        else if (k === 1) {
                            for (const b of [27, 23]) {
                                p.limb(d + x - 9, y + b, 1.3, d + x + 9, y + b - 2, 1.3, B);
                                p.ball(d + x - 9, y + b, 2, 2, B);
                            }
                            skullP(p, d + x, y + 22, 0.9, B);
                        }
                        else if (k === 2) {
                            p.ball(d + x, y + 21, 6, 8, dim(T_CLAY, 0.16, amb));
                            RC(p, d + x - 4, y + 10, 8, 4, dim(T_CLAY, 0.16, amb));
                            p.line(d + x - 5, y + 20, d + x + 5, y + 20, T_GOLD[1]);
                        }
                        else {
                            skullP(p, d + x - 3, y + 29, 1.2, B);
                            candle(p, d + x + 7, y + 30, 5);
                        }
                        p.line(d + x + 9, y + 3, d + x + 14, y + 12, '#4e6264');
                    }
                // the great door and the two kings
                PG(p, ogive(d + 160, 226, 38, 312), ['#0b1012']);
                vQuarry(p, d + 160);
                voussoirs(p, d + 160, 226, 34, 11, S2, 9);
                for (let y = 228; y < 308; y += 16)
                    for (const s of [-1, 1])
                        RC(p, d + 160 + s * 39 - 6, y, 12, 15, S2);
                skullP(p, d + 160, 186, 1.6, B);
                for (const x of [97, 223]) {
                    PG(p, ogive(d + x, 200, 23, 300), ['#0e161a']);
                    voussoirs(p, d + x, 200, 23, 6, S2, 7);
                    king(p, d + x, 292, S2);
                }
                // chains
                for (const x of [132, 188])
                    for (let i = 0; i < 7; i++)
                        p.ball(d + x, 140 + i * 6, 1.8, 3.2, T_IRON);
            });
            ledge(p, 118, S2);
            for (let x = X0 + 10; x < X1; x += 34)
                skullP(p, x, 134, 0.9, B);
        });
        yield;
        slab(r, dim(T, 0.16, amb));
        yield* trail(r, ['#16181c', '#2a2e32', '#383c3e', '#4c5050', '#666a66']);
        yield* layer((p) => {
            rep((d) => {
                column(p, d - 30, -2, 328, 34, S2);
                for (const a of [-7, 7])
                    p.line(d - 30 + a, 20, d - 30 + a, 300, S2[0]);
                for (const y of [150, 210, 270]) {
                    RC(p, d - 49, y, 38, 8, S2);
                    skullP(p, d - 30, y + 14, 1.3, B);
                }
                // sarcophagi: one with the king lying on it, one uncovered
                for (const [x, o] of [
                    [66, 0],
                    [254, 1],
                ]) {
                    const c = d + x;
                    RC(p, c - 42, 352, 84, 7, S2);
                    RC(p, c - 38, 328, 76, 24, S2);
                    for (const a of [-25, 0, 25]) {
                        PG(p, ogive(c + a, 340, 9, 349), [S2[1]]);
                        skullP(p, c + a, 347, 0.65, B);
                    }
                    if (o) {
                        RC(p, c - 34, 324, 68, 5, ['#080c0e']);
                        PG(p, [
                            [c - 44, 328],
                            [c - 36, 318],
                            [c + 6, 306],
                            [c + 12, 315],
                        ], S2);
                        p.line(c - 32, 320, c + 2, 311, S2[0]);
                        skullP(p, c + 22, 328, 1.3, B);
                        p.limb(c + 30, 326, 1.8, c + 40, 312, 1.3, B);
                        for (const [a, b] of [
                            [-3, -5],
                            [0, -7],
                            [3, -5],
                        ])
                            p.line(c + 40, 312, c + 40 + a, 312 + b, B[3]);
                    }
                    else {
                        RC(p, c - 42, 322, 84, 7, S2);
                        p.ball(c - 28, 316, 6.5, 6, S2);
                        PG(p, [
                            [c - 33, 311],
                            [c - 31, 305],
                            [c - 27, 309],
                            [c - 24, 305],
                            [c - 22, 311],
                        ], dim(T_GOLD, 0.34, amb));
                        PG(p, [
                            [c - 22, 322],
                            [c - 20, 313],
                            [c + 2, 311],
                            [c + 30, 317],
                            [c + 36, 312],
                            [c + 38, 322],
                        ], S2);
                        p.line(c - 14, 314, c + 22, 318, S2[3], 2);
                        p.line(c - 8, 310, c - 8, 320, S2[0]);
                    }
                }
                for (const [x, h] of [
                    [115, 12],
                    [122, 8],
                    [129, 14],
                    [193, 10],
                    [200, 15],
                    [206, 9],
                    [14, 10],
                    [304, 12],
                ])
                    candle(p, d + x, 357, h);
                for (const [x, y] of [
                    [150, 357],
                    [161, 358],
                    [172, 357],
                    [156, 350],
                    [167, 350],
                    [161, 343],
                ])
                    skullP(p, d + x, y, 1.1, B);
                ribs(p, d + 340, 357, 0.6, B);
                for (const x of BRAZIERS)
                    lantern(p, d + x, 148);
            });
        });
        yield;
        yield* layer((p) => {
            for (const x of [-20, 340, -400, 660]) {
                for (let y = 0; y < 66; y += 6)
                    p.ball(x, y, 2, 3, T_IRON);
                PG(p, [
                    [x - 13, 66],
                    [x + 13, 66],
                    [x + 8, 78],
                    [x - 8, 78],
                ], T_IRON);
                RC(p, x - 15, 64, 30, 4, T_IRON);
            }
        });
    }
    function cryptLive(T) {
        for (const [i, x] of [-20, 340, -400, 660].entries()) {
            const k = Math.floor(T / 120 + i) % 3;
            box('#1d5a12', x - 9, 56 - k, 18, 8 + k);
            box('#3fa01c', x - 6, 51 - k, 12, 13 + k);
            box('#7be030', x - 3, 54 - k, 7, 10 + k);
            box('#d8ff8a', x - 1, 58 - k, 3, 6 + k);
        }
    }
    return [
        { paint: graves, live: gravesLive, glow: '80,255,160' },
        { paint: chapel, live: mist('#8aa0a8', 322), glow: '80,255,160' },
        { paint: crypt, live: cryptLive, glow: '80,255,160' },
    ];
})();
