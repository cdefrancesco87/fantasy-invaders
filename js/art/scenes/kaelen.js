"use strict";
// Toward Kaelen's lair: cave exit, burnt fields, castle walls
const ROAD_TO_KAELEN = (() => {
    const { outOfView, disc, layer, PG, dim, T_STONE, T_BARK, T_LEAF, nightSky, cloud, RC, X0, X1, WIDE, int, skullP, K, patches, tick, trail, rock, blades, moon, field, T_ROCK, T_BONE, post, T_ASH, rep, ruin, flame, } = SceneKit;
    /** The three nearby fires: [x, foot of the house, size, thickness of the smoke]. One every 380 of repetition, so they cover the wide sides too */
    const FIRES = [-380, 0, 380].flatMap((d) => [
        [d + 72, 302, 1.15, 1.6],
        [d + 166, 290, 0.85, 0.5],
        [d + 236, 298, 1, 1],
    ]);
    function* vBurnt() {
        // the sky reddened at the horizon
        for (const [col, y] of [
            ['#1f3d47', 214],
            ['#33383f', 236],
            ['#4a3238', 254],
            ['#6a342e', 266],
        ])
            box(col, X0, y, WIDE, 320 - y);
        const swell = (col, lit, b, a, k, ph) => {
            for (let x = X0; x < X1; x++) {
                const y = Math.round(b - a * (0.5 + 0.5 * Math.sin(x / k + ph)));
                box(col, x, y, 1, 322 - y);
                box(lit, x, y, 1, 2);
            }
        };
        const r = randomFrom(72);
        swell('#2c2230', '#b04e2c', 274, 14, 47, 0.6);
        yield* layer((p) => {
            const C = ['#171420', '#231c2a', '#342530'];
            for (const d of [-570, 0, 420]) {
                // the village on the ridge: pointed roofs and the broken bell tower
                for (const [x, w, h] of [
                    [104, 13, 8],
                    [119, 11, 11],
                    [198, 15, 9],
                    [215, 11, 7],
                    [272, 14, 10],
                ]) {
                    PG(p, [
                        [d + x, 276],
                        [d + x, 270 - h],
                        [d + x + w / 2, 263 - h],
                        [d + x + w, 270 - h],
                        [d + x + w, 276],
                    ], C);
                    p.dot(d + x + w / 2, 272 - h * 0.6, '#ff8a2a', 2);
                }
                PG(p, [
                    [d + 132, 276],
                    [d + 132, 242],
                    [d + 135, 247],
                    [d + 138, 236],
                    [d + 141, 245],
                    [d + 144, 241],
                    [d + 144, 276],
                ], C);
                p.dot(d + 138, 254, '#ffb12a', 3);
            }
        }, '#141019');
        yield;
        swell('#201c27', '#6e382e', 294, 14, 63, 2.9);
        // ploughed fields: furrows running toward the back, with the embers
        for (let x = X0 - 40; x < X1 + 40; x += 21)
            for (let y = 292; y < 312; y++)
                box(y % 7 === 3 ? '#8a3a22' : '#141119', Math.round(x + (y - 292) * ((x % 380) - 160) * 0.004), y, 2, 1);
        for (let i = 0; i < 160; i++)
            box(i % 4 ? '#c8501e' : '#ffa02a', int(r, X0, X1), int(r, 292, 311), int(r, 1, 3), 1);
        yield* layer((p) => {
            const C = ['#100d16', '#1c1822', '#2c2430'];
            for (const [x, base, sc] of FIRES)
                ruin(p, x, base, sc);
            for (const d of [-380, 0, 380])
                for (const [x, h] of [
                    [36, 36],
                    [116, 26],
                    [200, 34],
                    [268, 22],
                    [330, 40],
                ]) {
                    p.limb(d + x, 312, 2.8, d + x + 1, 312 - h, 1, C);
                    p.limb(d + x, 312 - h * 0.55, 1.5, d + x + 11, 312 - h * 0.85, 0.6, C);
                    p.limb(d + x, 312 - h * 0.4, 1.4, d + x - 10, 312 - h * 0.7, 0.6, C);
                    p.limb(d + x + 6, 312 - h * 0.71, 0.8, d + x + 7, 312 - h, 0.5, C);
                }
        }, '#0b0910');
    }
    // from the foot, lit by the fire, upward
    const SMOKE = [
        ['#5e2620', '#8a3a22', '#c05a22'],
        ['#43262a', '#5c3230', '#7c4636'],
        ['#2f2833', '#443b47', '#5e525c'],
    ];
    /** The cartoon smoke column: wide, smooth, with soft curves, from the pyre up to the top of the sky */
    function column(T, x, y0, sc, seed) {
        if (outOfView(x, 40 + 24 * sc))
            return;
        const rows = [];
        for (let y = y0; y >= -3; y--) {
            const h = (y0 - y) / (y0 + 3), cx = x + 16 * h ** 1.4 + Math.sin(h * 8 - T / 650 + seed) * 13 * Math.min(1, h * 2.2), w = (6 + 15 * h ** 0.65) * sc * Math.sqrt(1 - Math.max(0, (y - y0 + 7) / 8) ** 2);
            rows.push({ y, h, a: Math.round(cx - w), b: Math.round(cx + w) });
        }
        const tones = (h) => SMOKE[h < 0.05 ? 0 : h < 0.11 ? 1 : 2];
        // smoke at 50% transparency, which gets thinner still higher up
        const fade = (h) => 0.5 * (h < 0.6 ? 1 : 1 - (h - 0.6));
        // one row at a time and without overlapping, so the transparency stays clean
        rows.forEach(({ y, h, a, b }, i) => {
            const near = [rows[i - 1] ?? rows[i], rows[i], rows[i + 1] ?? rows[i]], left = Math.min(...near.map((n) => n.a)) - 1, right = Math.max(...near.map((n) => n.b)) + 1, w = b - a, t = tones(h);
            g.globalAlpha = fade(h);
            box('#110c14', left, y, a - left, 1);
            box('#110c14', b, y, right - b, 1);
            box(t[1], a, y, w, 1);
            box(t[2], a + 1, y, Math.round(w * 0.2), 1);
            box(t[0], b - Math.round(w * 0.28), y, Math.round(w * 0.28), 1);
        });
        // the curls rising
        const done = new Set();
        for (let j = 0; j < 6; j++) {
            const rise = (j / 6 + T / 8200 + seed * 0.13) % 1, q = rows[Math.round(rise * (rows.length - 1))], side = j % 2 ? 1 : -1, w = q.b - q.a;
            if (w < 14)
                continue;
            for (let i = 0; i <= 40; i++) {
                const k = i / 40, angle = Math.PI * (0.15 + 1.75 * k), d = w * 0.23 * (1 - 0.62 * k), cx = Math.round((q.a + q.b) / 2 + side * w * 0.17 - side * Math.cos(angle) * d), cy = Math.round(q.y - Math.sin(angle) * d);
                g.globalAlpha = fade(q.h);
                if (cy >= y0 - 8)
                    continue;
                for (let n = 0; n < (k < 0.6 ? 4 : 1); n++) {
                    const px = cx + (n % 2), py = cy + (n >> 1), key = px * 1024 + py;
                    if (!done.has(key))
                        box(tones(q.h)[2], px, py, 1, 1);
                    done.add(key);
                }
            }
        }
        g.globalAlpha = 1;
    }
    function outLive(T) {
        for (const [i, [x, base, s, k]] of FIRES.entries()) {
            column(T, x, Math.round(base - 34 * s), k, i * 1.9);
            // the flames come out of the caved-in roof and lick the base of the smoke
            for (const [dx, dy, w, h, n] of [
                [-13, -30, 5, 20, 1],
                [9, -28, 4, 17, 2],
                [-1, -34, 7, 30, 3],
                [-20, -24, 3, 11, 4],
                [19, -23, 3, 12, 5],
            ])
                flame(T, x + dx * s, Math.round(base + dy * s), w * s, h * s, i * 7 + n);
        }
    }
    const STONE = ['#151b2a', '#232c40', '#323e56', '#4b5a76'], WOOD = ['#1f130f', '#3a2418', '#553620', '#74502e'];
    /** A stretch of ashlar wall: staggered courses, now and then a lighter or darker block */
    function ashlar(p, r, x0, x1, y0, y1, base, lit, dark) {
        PG(p, [
            [x0, y1],
            [x0, y0],
            [x1, y0],
            [x1, y1],
        ], [base]);
        for (let y = y0, j = 0; y < y1; y += 13, j++) {
            p.line(x0, y, x1, y, dark);
            for (let x = x0 - (j % 2) * 14; x < x1; x += 28) {
                if (x > x0)
                    p.line(x, y, x, Math.min(y1, y + 12), dark);
                const q = r();
                if (q < 0.22 && x > x0 && x + 27 < x1 && y + 12 < y1) {
                    PG(p, [
                        [x + 2, y + 2],
                        [x + 26, y + 2],
                        [x + 26, y + 11],
                        [x + 2, y + 11],
                    ], [q < 0.12 ? lit : dark]);
                    p.line(x + 2, y + 2, x + 25, y + 2, lit);
                }
                else if (x > x0 && x + 6 < x1)
                    p.line(x + 2, y + 1, x + Math.min(12, x1 - x), y + 1, lit);
            }
        }
    }
    /** The merlon with the corbel below */
    function crenels(p, x0, x1, y, step = 24) {
        for (let x = x0; x < x1 - 8; x += step) {
            PG(p, [
                [x, y],
                [x, y - 17],
                [x + 15, y - 17],
                [x + 15, y],
            ], [STONE[2]]);
            p.line(x, y - 17, x + 14, y - 17, STONE[3], 2);
            p.line(x + 13, y - 14, x + 13, y - 1, STONE[1], 3);
        }
        PG(p, [
            [x0, y],
            [x1, y],
            [x1, y + 9],
            [x0, y + 9],
        ], [STONE[2]]);
        p.line(x0, y + 1, x1, y + 1, STONE[3], 2);
        for (let x = x0 + 3; x < x1 - 8; x += 14)
            PG(p, [
                [x, y + 9],
                [x + 8, y + 9],
                [x + 6, y + 17],
                [x + 2, y + 17],
            ], [STONE[1]]);
    }
    /** A round tower of the gate: lit in the centre, shaded at the sides, with Kaelen's banner */
    function bastion(p, r, x) {
        ashlar(p, r, x - 30, x + 30, 112, 296, STONE[2], STONE[3], STONE[1]);
        PG(p, [
            [x + 14, 112],
            [x + 30, 112],
            [x + 30, 296],
            [x + 14, 296],
        ], [STONE[1]]);
        PG(p, [
            [x - 30, 112],
            [x - 24, 112],
            [x - 24, 296],
            [x - 30, 296],
        ], [STONE[1]]);
        for (let y = 125; y < 296; y += 13)
            p.line(x + 14, y, x + 30, y, STONE[0]);
        PG(p, [
            [x - 30, 292],
            [x + 30, 292],
            [x + 38, 316],
            [x - 38, 316],
        ], [STONE[1]]);
        p.line(x - 31, 293, x + 30, 293, STONE[3], 2);
        crenels(p, x - 37, x + 40, 104, 20);
        // lit arrow slit
        PG(p, [
            [x - 5, 154],
            [x - 5, 134],
            [x, 128],
            [x + 5, 134],
            [x + 5, 154],
        ], [STONE[0]]);
        p.line(x, 134, x, 152, '#e8a040', 3);
        p.line(x - 3, 141, x + 3, 141, '#e8a040', 2);
        // the banner, torn at the bottom
        p.line(x - 17, 166, x + 17, 166, WOOD[3], 3);
        PG(p, [
            [x - 13, 168],
            [x + 13, 168],
            [x + 13, 232],
            [x + 7, 224],
            [x + 3, 236],
            [x - 3, 222],
            [x - 8, 230],
            [x - 13, 220],
        ], ['#4a1220']);
        PG(p, [
            [x - 13, 168],
            [x - 7, 168],
            [x - 7, 224],
            [x - 13, 220],
        ], ['#6e1c2c']);
        PG(p, [
            [x - 6, 188],
            [x + 1, 177],
            [x + 8, 188],
            [x + 3, 187],
            [x + 3, 212],
            [x - 1, 212],
            [x - 1, 187],
        ], ['#d0b060']);
        p.line(x - 5, 208, x + 7, 202, '#d0b060', 2);
    }
    const TORCH = [-380, 0, 380].flatMap((d) => [d + 118, d + 202, d + 28, d + 292]);
    /** The fires behind the walls: [x, thickness] */
    const WALL_FIRES = [
        [-340, 0.7],
        [-120, 1.1],
        [36, 1.15],
        [290, 0.6],
        [440, 1],
        [690, 0.7],
    ];
    function* castle() {
        const r = randomFrom(52), amb = '#1a2436', B = dim(T_BONE, 0.2, amb), I = ['#232733', '#3c4252', '#5c6478', '#8490a6'];
        nightSky(r, ['#0b1628', '#112036', '#1c2a44', '#2c2c46', '#46607c', '#8f9fc0']);
        for (const [x, y, s] of [
            [60, 56, 1.1],
            [262, 34, 1],
            [-140, 50, 1.2],
            [440, 60, 1.1],
            [640, 40, 1],
            [-380, 60, 1],
        ])
            cloud('#172a42', x, y, s);
        // the keep, behind the walls
        yield* layer((p) => {
            for (const d of [-380, 0, 380]) {
                keep(p, d + 122, 62, 11, 130, 24);
                keep(p, d + 198, 56, 11, 130, 26);
                keep(p, d + 160, 46, 22, 130, 34);
            }
        }, '#0b1020');
        yield;
        // the curtain wall, with the wall walk
        yield* layer((p) => {
            ashlar(p, r, X0, X1, 134, 310, STONE[1], STONE[2], STONE[0]);
            crenels(p, X0, X1, 126);
            for (const d of [-380, 0, 380]) {
                // arrow slits
                for (const x of [20, 300])
                    for (const y of [160, 220]) {
                        PG(p, [
                            [x - 7, y + 26],
                            [x - 7, y + 2],
                            [x, y - 5],
                            [x + 7, y + 2],
                            [x + 7, y + 26],
                        ], [STONE[2]]);
                        p.line(d * 0 + x, y + 3, x, y + 22, STONE[0], 3);
                    }
                // siege ladders leaning
                for (const [x, m] of [
                    [4, -1],
                    [316, 1],
                ]) {
                    for (const a of [0, 13])
                        p.limb(d + x + a, 316, 1.8, d + x + a - 16 * m, 122, 1.6, WOOD.slice(1, 4));
                    for (let y = 304; y > 126; y -= 14) {
                        const k = ((316 - y) / 194) * 16 * m;
                        p.line(d + x - k, y, d + x + 13 - k, y, WOOD[2], 2);
                    }
                }
            }
        }, '#0b1020');
        yield;
        // the gate: the arch, and behind it the courtyard with the torchlight
        yield* layer((p) => {
            const arch = (q, top) => [
                [160 - q, 312],
                [160 - q, top + q],
                ...[...Array(11)].map((_, i) => [
                    160 + Math.cos(Math.PI * (1 + i / 10)) * q,
                    top + q + Math.sin(Math.PI * (1 + i / 10)) * q,
                ]),
                [160 + q, 312],
            ];
            PG(p, arch(48, 168), [STONE[2]]);
            for (let i = 1; i < 10; i++) {
                const a = Math.PI * (1 + i / 10);
                p.line(160 + Math.cos(a) * 36, 216 + Math.sin(a) * 36, 160 + Math.cos(a) * 48, 216 + Math.sin(a) * 48, STONE[0]);
            }
            PG(p, arch(36, 180), ['#161222']);
            // the courtyard
            PG(p, [
                [126, 312],
                [126, 262],
                [194, 262],
                [194, 312],
            ], ['#2c2230']);
            PG(p, [
                [134, 264],
                [134, 230],
                [140, 230],
                [140, 224],
                [148, 224],
                [148, 234],
                [172, 234],
                [172, 220],
                [186, 220],
                [186, 264],
            ], ['#1f1a2c']);
            for (const [x, y] of [
                [141, 240],
                [178, 230],
                [178, 248],
            ])
                p.line(x, y, x, y + 5, '#e8a040', 3);
            PG(p, [
                [126, 312],
                [138, 264],
                [182, 264],
                [194, 312],
            ], ['#4a3230']);
            PG(p, [
                [144, 312],
                [153, 264],
                [167, 264],
                [176, 312],
            ], ['#6e4a36']);
            // the portcullis half raised
            for (let x = 130; x <= 192; x += 10) {
                const t = 216 - Math.sqrt(Math.max(0, 36 * 36 - (x - 160) ** 2)) + 2;
                p.line(x, t, x, 236, I[2], 3);
                PG(p, [
                    [x - 3, 235],
                    [x + 4, 235],
                    [x + 0.5, 245],
                ], [I[2]]);
            }
            for (const y of [196, 212, 228]) {
                const q = y < 216 ? Math.sqrt(36 * 36 - (216 - y) ** 2) : 36;
                p.line(160 - q + 1, y, 160 + q - 1, y, I[1], 3);
            }
            skullP(p, 160, 176, 1.3, B);
            // the drawbridge chains
            for (const s of [-1, 1])
                for (let k = 0; k < 1; k += 0.07)
                    p.ball(160 + s * (44 + k * 2), 196 + k * 110, 1.6, 2.6, [I[1], I[2]]);
            for (const d of [-380, 0, 380]) {
                bastion(p, r, d + 80);
                bastion(p, r, d + 240);
            }
        }, '#0b1020');
        yield;
        // ground beaten by the siege and wooden bridge
        box('#1c2630', X0, 308, WIDE, 92);
        box(K, X0, 307, WIDE, 2);
        box('#232e36', X0, 318, WIDE, 82);
        patches(r, '#2c3940', 60, 322, 356, 18, 46);
        patches(r, '#1c2630', 50, 320, 356, 14, 40);
        tick(r, '#3a4c4a', 70, 322, 357);
        for (let j = 0, y = 312; y < 358; j++) {
            const h = 5 + j, half = 36 + (y - 310) * 0.5;
            box(WOOD[0], Math.round(160 - half) - 2, y, Math.round(half * 2) + 4, h);
            box(WOOD[2], Math.round(160 - half), y, Math.round(half * 2), h - 2);
            box(WOOD[3], Math.round(160 - half), y, Math.round(half * 2), 1);
            y += h;
        }
        yield* trail(r, ['#221f26', '#36323a', '#454046', '#5b545a', '#787076']);
        yield* layer((p) => {
            // the torch brackets
            for (const x of TORCH) {
                PG(p, [
                    [x - 3, 262],
                    [x + 3, 262],
                    [x + 2, 278],
                    [x - 2, 278],
                ], WOOD.slice(1, 4));
                PG(p, [
                    [x - 5, 256],
                    [x + 5, 256],
                    [x + 4, 263],
                    [x - 4, 263],
                ], [I[2]]);
            }
            for (const d of [-760, -380, 0, 380, 760]) {
                // the abandoned battering ram
                const x = d + 58;
                for (const a of [-20, 20]) {
                    p.ball(x + a, 347, 9, 9, WOOD.slice(0, 3));
                    p.ball(x + a, 347, 3, 3, [I[1], I[2]]);
                }
                p.limb(x - 30, 336, 6, x + 26, 336, 6, WOOD.slice(1, 4));
                PG(p, [
                    [x + 26, 328],
                    [x + 38, 332],
                    [x + 40, 337],
                    [x + 36, 343],
                    [x + 26, 344],
                ], [I[1]]);
                p.line(x + 27, 329, x + 37, 333, I[3], 2);
                for (const a of [-16, 10])
                    p.line(x + a, 328, x + a, 345, I[1], 3);
                for (const [a, y, c] of [
                    [248, 350, ['#4e0b10', '#7c141a', '#a03038']],
                    [306, 353, ['#241a40', '#382a60', '#544388']],
                ]) {
                    p.ball(d + a, y - 8, 9, 10, c);
                    p.ball(d + a, y - 8, 2.6, 2.8, [I[1], I[3]]);
                }
                p.line(d + 262, 354, d + 270, 326, I[3], 2);
                p.line(d + 262, 334, d + 273, 337, '#a8701c', 3);
                skullP(p, d + 222, 355, 1.1, B);
                for (const [a, y] of [
                    [10, 346],
                    [104, 356],
                    [216, 340],
                    [280, 346],
                    [292, 336],
                ]) {
                    p.line(d + a, y, d + a + 3, y - 10, WOOD[3]);
                    p.line(d + a + 3, y - 11, d + a + 4, y - 9, I[3], 2);
                }
            }
        }, '#0b1020');
        yield;
        for (const x of TORCH)
            for (const [q, c] of [
                [26, 0.07],
                [16, 0.1],
            ]) {
                g.globalAlpha = c;
                disc('#ff8a2a', x, 250, q);
                g.globalAlpha = 1;
            }
    }
    /** The smoke of the fires behind the walls and the torches */
    function castleLive(T) {
        for (const [i, [x, k]] of WALL_FIRES.entries()) {
            column(T, x, 104, k, i * 2.3);
            flame(T, x - 4, 112, 6 * k + 2, 18 * k + 6, i);
            flame(T, x + 6, 112, 4 * k + 2, 11 * k + 4, i + 4);
        }
        TORCH.forEach((x, i) => flame(T, x, 257, 4, 15, i * 1.7));
    }
    const NIGHT = ['#0b1b2b', '#0f2737', '#143542', '#1b4650', '#46707c', '#7f9fb0'];
    const MOON = ['#163845', '#1b4450', '#41747a', '#4d8385'];
    const TR = ['#241f22', '#3a3230', '#4c4238', '#655845', '#857558'];
    /** The beheaded stone king, on his pedestal */
    function fallenKing(p, x, base, c, moss) {
        const P = (pts, col = c) => PG(p, pts.map(([a, b]) => [x + a, base + b]), col);
        P([
            [-23, 0],
            [23, 0],
            [20, -7],
            [-20, -7],
        ]);
        P([
            [-17, -7],
            [17, -7],
            [17, -30],
            [-17, -30],
        ]);
        P([
            [-21, -30],
            [21, -30],
            [19, -36],
            [-19, -36],
        ]);
        P([
            [-10, -12],
            [10, -12],
            [10, -26],
            [-10, -26],
        ], [c[1], c[1], c[2]]);
        P([
            [-5, -15],
            [-6, -22],
            [-2, -19],
            [0, -23],
            [2, -19],
            [6, -22],
            [5, -15],
        ], [c[1], c[2], c[3]]);
        // cloak, torso, arms on the sword
        P([
            [-17, -36],
            [-13, -62],
            [-16, -76],
            [-8, -80],
            [8, -80],
            [16, -76],
            [13, -62],
            [17, -36],
        ]);
        for (const [a0, a1] of [
            [-10, -13],
            [-6, -7],
            [7, 8],
            [11, 14],
        ])
            p.line(x + a0, base - 60, x + a1, base - 38, c[0]);
        for (const e of [-1, 1]) {
            p.ball(x + e * 13, base - 73, 6, 5.4, c);
            p.limb(x + e * 13, base - 70, 3.6, x + e * 2, base - 58, 2.6, c);
        }
        P([
            [-5, -80],
            [-3, -84],
            [1, -82],
            [4, -85],
            [5, -80],
        ]);
        P([
            [-2, -58],
            [2, -58],
            [2, -36],
            [-2, -36],
        ], [c[2], c[3], c[3]]);
        P([
            [-9, -61],
            [9, -61],
            [9, -58],
            [-9, -58],
        ]);
        p.ball(x, base - 64, 2.6, 2.6, c);
        for (const [a, b, w] of [
            [-18, -35, 9],
            [8, -7, 12],
            [-22, -2, 8],
            [10, -77, 6],
        ])
            p.ball(x + a, base + b, w / 2, 2, moss, false);
    }
    function* outRoad() {
        const r = randomFrom(71), amb = '#122a38';
        nightSky(r, NIGHT);
        moon(MOON);
        for (const [x, y, s] of [
            [60, 120, 1],
            [292, 112, 1],
            [-120, 170, 1.1],
            [480, 160, 1],
            [700, 190, 1.1],
            [-380, 150, 1],
        ])
            cloud('#1b4650', x, y, s);
        yield* vBurnt();
        yield;
        field(r, ['#1a3830', '#22463a', '#2c5846'], '#3f7050');
        yield* trail(r, TR);
        const W = dim(T_BARK, 0.28, amb), LF = dim(T_LEAF, 0.3, amb), ST = dim(T_STONE, 0.22, amb), V = dim(T_ROCK, 0.1, amb), V2 = dim(T_ROCK, 0.34, amb), B = dim(T_BONE, 0.2, amb), moss = dim(['#24401c', '#3f6a28', '#5c8c34'], 0.28, amb);
        yield* layer((p) => {
            [0, 380, -380].forEach((d) => {
                // collapsed arch: fluted columns with capital and drums on the ground
                for (const [x, h] of [
                    [174, 46],
                    [206, 24],
                ]) {
                    RC(p, d + x - 3, 345, 19, 6, ST);
                    RC(p, d + x, 345 - h, 13, h, ST);
                    for (const a of [3, 6, 9])
                        p.line(d + x + a, 348 - h, d + x + a, 343, ST[1]);
                    PG(p, [
                        [d + x, 345 - h],
                        [d + x + 2, 340 - h],
                        [d + x + 6, 344 - h],
                        [d + x + 10, 338 - h],
                        [d + x + 13, 345 - h],
                    ], ST);
                }
                RC(p, d + 168, 297, 25, 6, ST);
                PG(p, [
                    [d + 190, 351],
                    [d + 192, 340],
                    [d + 206, 338],
                    [d + 210, 349],
                ], ST);
                p.ball(d + 230, 350, 7, 6, ST);
                p.ball(d + 230, 350, 3.4, 3, [ST[1]], false);
                // signpost with the crown
                post(p, d + 112, 314, 352, 5, W);
                PG(p, [
                    [d + 94, 314],
                    [d + 126, 312],
                    [d + 137, 319],
                    [d + 126, 326],
                    [d + 94, 327],
                ], W);
                PG(p, [
                    [d + 102, 323],
                    [d + 104, 315],
                    [d + 108, 320],
                    [d + 111, 314],
                    [d + 115, 320],
                    [d + 119, 315],
                    [d + 120, 323],
                ], ['#a8701c', '#e0b030', '#ffe27a']);
                fallenKing(p, d + 274, 353, ST, moss);
                // the rolled-away head, with the crown
                p.ball(d + 140, 348, 9, 9.4, ST);
                PG(p, [
                    [d + 131, 342],
                    [d + 129, 332],
                    [d + 135, 337],
                    [d + 140, 330],
                    [d + 145, 337],
                    [d + 151, 332],
                    [d + 149, 342],
                ], ST);
                for (const a of [-4, 3])
                    p.dot(d + 140 + a, 347, ST[0], 3);
                p.line(d + 137, 353, d + 143, 353, ST[0]);
                p.line(d + 144, 340, d + 147, 350, ST[0]);
                skullP(p, d + 66, 354, 1, B);
                p.line(d + 74, 354, d + 92, 344, '#8490a6', 2);
                p.line(d + 86, 343, d + 90, 350, '#a8701c', 2);
            });
            for (let i = 0; i < 40; i++)
                blades(p, int(r, X0, X1), int(r, 344, 359), int(r, 7, 13), LF);
            for (let i = 0; i < 18; i++)
                rock(p, int(r, X0, X1), int(r, 340, 357), int(r, 9, 18), int(r, 6, 11), ST);
        });
        yield;
        // the mouth of the cave you come out of: two walls closing at the top in the corners, with the open sky in the middle
        yield* layer((p) => {
            for (const d of [-760, -380, 0, 380, 760])
                for (const side of [1, -1]) {
                    if ((d < -100 && side === -1) || (d > 100 && side === 1))
                        continue;
                    const at = (pts) => pts.map(([a, b]) => [d + (side === 1 ? a : 320 - a), b]);
                    PG(p, at([
                        [-60, -4],
                        [62, -4],
                        [56, 14],
                        [40, 22],
                        [36, 40],
                        [22, 50],
                        [24, 78],
                        [12, 96],
                        [18, 132],
                        [8, 160],
                        [16, 196],
                        [10, 232],
                        [22, 262],
                        [16, 292],
                        [30, 318],
                        [28, 342],
                        [42, 358],
                        [-60, 358],
                    ]), V);
                    // slabs lit on the edge and shaded behind
                    for (const pts of [
                        [
                            [30, -4],
                            [60, -4],
                            [52, 12],
                            [38, 18],
                        ],
                        [
                            [14, 24],
                            [36, 38],
                            [20, 48],
                            [6, 42],
                        ],
                        [
                            [6, 62],
                            [22, 76],
                            [10, 94],
                            [-4, 84],
                        ],
                        [
                            [0, 112],
                            [16, 132],
                            [6, 156],
                            [-8, 140],
                        ],
                        [
                            [2, 176],
                            [14, 196],
                            [6, 226],
                            [-10, 204],
                        ],
                        [
                            [4, 240],
                            [20, 262],
                            [12, 288],
                            [-6, 268],
                        ],
                        [
                            [10, 298],
                            [28, 318],
                            [24, 340],
                            [2, 324],
                        ],
                    ])
                        PG(p, at(pts), V2);
                    for (const [a, b, c, e] of [
                        [18, 52, 8, 72],
                        [12, 100, 4, 110],
                        [10, 164, -6, 170],
                        [12, 234, -2, 238],
                        [22, 292, 6, 296],
                        [34, 344, 16, 350],
                    ])
                        p.line(...at([[a, b]])[0], ...at([[c, e]])[0], V[0], 2);
                    for (const [a, b, w, len] of [
                        [52, 14, 5, 22],
                        [42, 20, 4, 13],
                        [30, 44, 4, 17],
                        [60, 0, 3, 12],
                    ])
                        PG(p, at([
                            [a - w, b - 2],
                            [a + w, b - 2],
                            [a + 1, b + len * 0.6],
                            [a, b + len],
                            [a - w * 0.5, b + len * 0.5],
                        ]), V);
                    for (const [a, b] of [
                        [24, 318],
                        [8, 232],
                        [16, 96],
                    ])
                        PG(p, at([
                            [a - 9, b],
                            [a - 3, b - 3],
                            [a + 5, b - 1],
                            [a + 9, b + 3],
                            [a + 2, b + 2],
                            [a, b + 7],
                            [a - 3, b + 2],
                        ]), moss);
                    for (const [a, b, l] of [
                        [34, 24, 40],
                        [20, 52, 24],
                    ])
                        for (let i = 0; i < l; i++)
                            p.dot(d + (side === 1 ? a : 320 - a) + Math.sin(i / 9 + a) * 3, b + i, W[1]);
                }
        }, '#0b0a14');
        yield;
        yield* layer((p) => {
            for (let x = X0; x < X1; x += int(r, 16, 30))
                blades(p, x, 403, int(r, 9, 16), dim(T_LEAF, 0.6, '#081820'));
        });
    }
    /** A tower of the distant castle: shaft lit on the left, merlons, pointed roof and flag */
    function keep(p, x, top, w, base, roof) {
        const S = ['#1c1a28', '#2e2c40', '#45425a', '#635e78'];
        PG(p, [
            [x - w, base],
            [x - w, top],
            [x + w, top],
            [x + w, base],
        ], [S[2]]);
        PG(p, [
            [x + w * 0.25, base],
            [x + w * 0.25, top],
            [x + w, top],
            [x + w, base],
        ], [S[1]]);
        p.line(x - w + 1, top + 2, x - w + 1, base - 2, S[3]);
        PG(p, [
            [x - w - 2, top + 3],
            [x - w - 2, top - 4],
            [x + w + 2, top - 4],
            [x + w + 2, top + 3],
        ], [S[2]]);
        for (let a = -w - 2; a < w; a += 5)
            PG(p, [
                [x + a, top - 4],
                [x + a, top - 8],
                [x + a + 3, top - 8],
                [x + a + 3, top - 4],
            ], [S[2]]);
        if (roof) {
            PG(p, [
                [x - w, top - 7],
                [x, top - 7 - roof],
                [x + w, top - 7],
            ], ['#3a2030']);
            PG(p, [
                [x - w, top - 7],
                [x, top - 7 - roof],
                [x - w * 0.2, top - 7],
            ], ['#5a2c3a']);
            p.line(x, top - 7 - roof, x, top - 16 - roof, S[3]);
            PG(p, [
                [x + 1, top - 16 - roof],
                [x + 11, top - 13 - roof],
                [x + 1, top - 10 - roof],
            ], ['#a03038']);
        }
        for (let y = top + 8; y < base - 12; y += 16)
            p.line(x - w * 0.3, y, x - w * 0.3, y + 4, '#e8a040', 2);
    }
    /** The wooden siege tower, on wheels, with the walkway on top */
    function siege(p, x) {
        const W = ['#1f130f', '#382218', '#503220', '#6e482c'];
        PG(p, [
            [x - 24, 342],
            [x - 16, 232],
            [x + 16, 232],
            [x + 24, 342],
        ], [W[1]]);
        PG(p, [
            [x - 24, 342],
            [x - 16, 232],
            [x - 6, 232],
            [x - 10, 342],
        ], [W[2]]);
        for (const y of [258, 286, 314]) {
            const half = 16 + ((y - 232) * 8) / 110;
            p.line(x - half, y, x + half, y, W[3], 3);
            p.line(x - half + 2, y + 2, x + half - 2, y + 26, W[0], 2);
            p.line(x + half - 2, y + 2, x - half + 2, y + 26, W[0], 2);
        }
        for (const y of [244, 270])
            PG(p, [
                [x - 4, y + 8],
                [x - 4, y],
                [x + 4, y],
                [x + 4, y + 8],
            ], [W[0]]);
        PG(p, [
            [x - 20, 232],
            [x - 20, 222],
            [x + 20, 222],
            [x + 20, 232],
        ], [W[2]]);
        for (let a = -20; a < 18; a += 9)
            PG(p, [
                [x + a, 222],
                [x + a, 214],
                [x + a + 5, 214],
                [x + a + 5, 222],
            ], [W[2]]);
        p.line(x + 8, 214, x + 8, 196, W[3], 2);
        PG(p, [
            [x + 9, 196],
            [x + 24, 201],
            [x + 9, 207],
        ], ['#a03038']);
        for (const a of [-17, 17]) {
            p.ball(x + a, 345, 10, 10, [W[0], W[1], W[2]]);
            p.ball(x + a, 345, 3, 3, ['#323846', '#545e72']);
        }
    }
    /** A tent of the camp: two flaps, the dark opening, the guy lines */
    function tent(p, x, w, h, c) {
        PG(p, [
            [x - w, 344],
            [x - 2, 344 - h],
            [x + 2, 344 - h],
            [x + w, 344],
        ], [c[1]]);
        PG(p, [
            [x - w, 344],
            [x - 2, 344 - h],
            [x, 344 - h],
            [x - w * 0.35, 344],
        ], [c[2]]);
        PG(p, [
            [x + w * 0.55, 344],
            [x + 1, 344 - h],
            [x + 2, 344 - h],
            [x + w, 344],
        ], [c[0]]);
        PG(p, [
            [x - w * 0.28, 344],
            [x, 344 - h * 0.66],
            [x + w * 0.28, 344],
        ], ['#120a10']);
        PG(p, [
            [x - w * 0.28, 344],
            [x, 344 - h * 0.66],
            [x - w * 0.1, 344],
        ], [c[2]]);
        p.line(x, 344 - h, x, 344 - h - 12, '#8a7450', 2);
        PG(p, [
            [x + 1, 344 - h - 12],
            [x + 13, 344 - h - 9],
            [x + 1, 344 - h - 5],
        ], ['#a03038']);
        for (const a of [-1, 1])
            p.line(x + a * w * 0.85, 336, x + a * (w + 9), 350, '#8a7450');
    }
    /** The points where the smoke rises: burning watchtowers, [x, y, thickness] */
    const SIEGE_FIRES = [
        [-320, 270, 1],
        [-150, 268, 0.6],
        [90, 262, 0.55],
        [276, 256, 1.3],
        [520, 270, 0.8],
        [700, 264, 0.5],
    ];
    const CAMPFIRES = [-380, 0, 380].flatMap((d) => [d + 92, d + 318]);
    function* burnt() {
        const r = randomFrom(81), amb = '#241e2a';
        nightSky(r, ['#14182a', '#1e2034', '#2c2a3c', '#4a3440', '#6a3a38', '#8a88a0']);
        moon(['#2a2c40', '#34364a', '#8494a2', '#a4b4bc']);
        for (const [x, y, s] of [
            [60, 90, 1.2],
            [270, 130, 1],
            [-140, 110, 1.2],
            [460, 100, 1.2],
            [660, 140, 1.1],
            [-400, 130, 1.2],
        ])
            cloud('#352e3e', x, y, s);
        // the distant hills
        const swell = (col, lit, base, a, k, ph) => {
            for (let x = X0; x < X1; x++) {
                const y = Math.round(base - a * (0.5 + 0.5 * Math.sin(x / k + ph)) - 4 * Math.sin(x / 13 + ph));
                box(col, x, y, 1, 312 - y);
                box(lit, x, y, 1, 2);
            }
        };
        swell('#2a2234', '#6a3e42', 262, 30, 52, 1.4);
        // the crag with Kaelen's castle
        yield* layer((p) => {
            PG(p, [
                [96, 306],
                [118, 262],
                [132, 252],
                [138, 228],
                [160, 222],
                [250, 220],
                [270, 232],
                [278, 254],
                [296, 266],
                [318, 306],
            ], ['#2c2638']);
            PG(p, [
                [96, 306],
                [118, 262],
                [132, 252],
                [138, 228],
                [160, 222],
                [156, 250],
                [142, 270],
                [136, 306],
            ], ['#40384c']);
            PG(p, [
                [250, 220],
                [270, 232],
                [278, 254],
                [296, 266],
                [318, 306],
                [262, 306],
                [256, 262],
            ], ['#1f1a2a']);
            for (const [a, b, c, e] of [
                [150, 232, 144, 262],
                [186, 234, 192, 268],
                [228, 230, 220, 258],
                [262, 244, 270, 286],
                [120, 274, 126, 298],
            ])
                p.line(a, b, c, e, '#1a1624', 2);
            // the road climbing in zigzags
            for (const [a, b, c, e] of [
                [206, 306, 236, 288],
                [236, 288, 178, 268],
                [178, 268, 222, 248],
                [222, 248, 206, 226],
            ])
                p.line(a, b, c, e, '#7a5c50', 3);
            keep(p, 148, 190, 9, 228, 22);
            keep(p, 250, 184, 10, 226, 24);
            keep(p, 176, 168, 11, 224, 30);
            keep(p, 222, 154, 10, 222, 34);
            keep(p, 200, 138, 13, 224, 40);
            // the walls with the gate
            PG(p, [
                [146, 228],
                [146, 204],
                [252, 202],
                [252, 226],
            ], ['#3a374e']);
            p.line(146, 205, 252, 203, '#635e78', 2);
            for (let x = 146; x < 250; x += 8)
                PG(p, [
                    [x, 204],
                    [x, 199],
                    [x + 4, 199],
                    [x + 4, 204],
                ], ['#45425a']);
            PG(p, [
                [198, 226],
                [198, 214],
                [202, 210],
                [208, 210],
                [212, 214],
                [212, 226],
            ], ['#100c16']);
            p.line(200, 216, 210, 216, '#e8a040');
            // a breach in the walls
            PG(p, [
                [232, 203],
                [238, 214],
                [242, 208],
                [246, 218],
                [250, 202],
            ], ['#100c16']);
            p.dot(240, 208, '#ff8a1e', 3);
        }, '#0e0b16');
        yield;
        swell('#201a28', '#4a2c34', 292, 16, 41, 4);
        // the caved-in watchtowers burning
        yield* layer((p) => {
            for (const [x, y, k] of SIEGE_FIRES) {
                const w = 8 + 5 * k;
                PG(p, [
                    [x - w, 300],
                    [x - w * 0.8, y + 2],
                    [x - w * 0.8, y - 7],
                    [x - w * 0.3, y],
                    [x + w * 0.2, y - 4],
                    [x + w * 0.5, y + 3],
                    [x + w, y - 2],
                    [x + w, 300],
                ], ['#2e2a3e']);
                p.line(x - w * 0.6, y + 6, x - w * 0.6, 294, '#45425a', 2);
                for (let h = y + 10; h < 296; h += 8)
                    p.line(x - w * 0.6, h, x + w * 0.8, h, '#1c1a28');
                p.dot(x, y + 14, '#ff8a2a', 3);
            }
        }, '#0e0b16');
        yield;
        // fields ploughed by the battle
        field(r, ['#241c22', '#2e242a', '#3a2e32'], '#4a3c3c');
        for (let x = X0 - 40; x < X1 + 40; x += 23)
            for (let y = 308; y < 356; y += 2)
                box('#1c151b', Math.round(x + (y - 308) * ((((x % 380) + 380) % 380) - 160) * 0.006), y, 3, 1);
        yield* trail(r, ['#1c1418', '#302628', '#40342f', '#54463c', '#6c5c4e']);
        const W = dim(T_ASH, 0.1, amb), WD = ['#24150f', '#40281a', '#5c3c24'], B = dim(T_BONE, 0.2, amb);
        yield* layer((p) => {
            rep((d) => {
                for (const [x, h] of [
                    [-18, 52],
                    [112, 30],
                    [292, 42],
                    [344, 58],
                ]) {
                    p.limb(d + x, 310, 2.8, d + x + 1, 310 - h, 1, W);
                    p.limb(d + x, 310 - h * 0.55, 1.5, d + x + 11, 310 - h * 0.85, 0.6, W);
                    p.limb(d + x, 310 - h * 0.4, 1.4, d + x - 10, 310 - h * 0.7, 0.6, W);
                }
                siege(p, d + 42);
                tent(p, d + 130, 27, 46, ['#4a1a22', '#6e2630', '#8e3a40']);
                tent(p, d + 282, 24, 40, ['#2a2832', '#423e4e', '#5c5668']);
                // the loaded catapult
                const x = d + 206;
                for (const a of [-20, 20]) {
                    p.ball(x + a, 346, 10, 10, WD);
                    p.ball(x + a, 346, 3, 3, ['#323846', '#545e72']);
                }
                p.limb(x - 30, 336, 4, x + 30, 336, 4, WD);
                p.limb(x - 14, 334, 3, x - 2, 300, 2.6, WD);
                p.limb(x + 10, 334, 3, x - 2, 300, 2.6, WD);
                p.limb(x + 22, 332, 2.6, x - 30, 288, 2.2, WD);
                p.ball(x - 32, 286, 8, 6, WD);
                rock(p, x - 32, 284, 12, 9, ['#2c3040', '#4a5064', '#6c7488']);
                // spears, skulls and shields stuck in the ground
                for (const [a, h] of [
                    [78, 40],
                    [164, 34],
                    [252, 44],
                ]) {
                    p.line(d + a, 354, d + a, 354 - h, '#7a4e2c', 2);
                    PG(p, [
                        [d + a - 3, 354 - h],
                        [d + a, 344 - h],
                        [d + a + 3, 354 - h],
                    ], ['#8490a6']);
                }
                skullP(p, d + 78, 320, 1.1, B);
                p.ball(d + 164, 345, 8, 10, ['#4e0b10', '#7c141a', '#a03038']);
                p.ball(d + 164, 345, 2, 2.4, ['#545e72', '#8490a6']);
                for (const a of [92, 318]) {
                    for (const k of [-9, 0, 9])
                        p.limb(d + a + k, 354, 1.8, d + a - k * 0.6, 345, 1.4, WD);
                    for (const k of [-10, -4, 4, 10])
                        p.ball(d + a + k, 355, 3, 2, ['#2c3040', '#4a5064']);
                }
            });
        }, '#0d0a12');
    }
    /** The smoke from the breaches, thin and thick, and the camp fires */
    function burntLive(T) {
        for (const [i, [x, y, k]] of SIEGE_FIRES.entries()) {
            column(T, x, y - 6, k, i * 1.7);
            flame(T, x, y, 6 * k + 2, 16 * k + 6, i);
            flame(T, x + 8, y + 2, 4, 11, i + 3);
        }
        CAMPFIRES.forEach((x, i) => {
            flame(T, x, 350, 5, 18, i * 2);
            flame(T, x - 5, 352, 3, 10, i * 2 + 1);
        });
    }
    return [
        { paint: outRoad, live: outLive, glow: '255,140,60' },
        { paint: burnt, live: burntLive, glow: '255,110,40' },
        { paint: castle, live: castleLive, glow: '255,70,60' },
    ];
})();
