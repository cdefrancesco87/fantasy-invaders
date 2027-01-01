"use strict";
// Toward Vessara's lair: cavern, tunnel, grotto
const ROAD_TO_VESSARA = (() => {
    const { poly, line, layer, dim, PG, webP, RC, X0, X1, int, WIDE, caveFloor, trail, ribs, rock, skullP, disc, ruin, flame, } = SceneKit;
    function sag(col, x0, y0, x1, y1, d, t = 1) {
        let px = x0, py = y0;
        for (let i = 1; i <= 14; i++) {
            const k = i / 14, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + d * 4 * k * (1 - k);
            line(col, px, py, x, y, t);
            px = x;
            py = y;
        }
    }
    const A_CAVE = '#1d1c30';
    const A_SILK = '#1c1430';
    /** A web drawn without outline, straight onto the scene */
    function web(cx, cy, R, n, c, c2, a0 = 0, a1 = 6.283) {
        const q = { line: (a, b, d, e, col) => line(col, a, b, d, e) };
        webP(q, cx, cy, R, n, c, c2, a0, a1);
    }
    const CR = ['#173a56', '#25668a', '#48a6bc', '#b4ecec'];
    /** The mouth of the grotto: a profile of broken rock, narrower and lower the further in */
    function gape(k) {
        return [
            [62, 310],
            [70, 272],
            [60, 248],
            [76, 222],
            [74, 196],
            [96, 180],
            [106, 154],
            [128, 150],
            [142, 128],
            [166, 136],
            [184, 122],
            [206, 144],
            [226, 148],
            [230, 176],
            [252, 190],
            [246, 222],
            [262, 244],
            [252, 276],
            [260, 310],
        ].map(([x, y]) => [160 + (x - 160) * k, 310 - (310 - y) * k ** 0.85]);
    }
    /** A cluster of crystals: slanted prisms, with the face in light and the pale tip */
    function cluster(p, x, y, s) {
        for (const [dx, lean, h, w] of [
            [-13, -9, 24, 5],
            [13, 10, 28, 5],
            [-5, -3, 46, 7],
            [7, 3, 34, 6],
            [-1, 1, 18, 5],
        ]) {
            const at = (pts) => pts.map(([a, b]) => [x + (dx + a + (lean * -b) / h) * s, y + b * s]);
            PG(p, at([
                [-w, 0],
                [-w, -h + w],
                [0, -h - 3],
                [w, -h + w],
                [w, 0],
            ]), [CR[1]]);
            PG(p, at([
                [-w, 0],
                [-w, -h + w],
                [0, -h - 3],
                [-1, -h + w + 1],
                [-1, 0],
            ]), [CR[2]]);
            PG(p, at([
                [2, -h + w + 1],
                [w, -h + w],
                [w, 0],
                [2, 0],
            ]), [CR[0]]);
            PG(p, at([
                [-w + 1, -h + w],
                [0, -h - 2],
                [w - 1, -h + w],
                [0, -h + w + 2],
            ]), [CR[3]]);
        }
    }
    function* cave() {
        const r = randomFrom(63);
        // the wall: overlapping banks of rock, with the lit edge, long and irregular
        box('#171428', X0, 0, WIDE, 310);
        yield* layer((p) => {
            for (let y = -8, j = 0; y < 304; y += 30, j++)
                for (let x = X0 - int(r, 10, 60); x < X1;) {
                    const w = int(r, 38, 96), h = int(r, 24, 34), top = y + int(r, -7, 7), face = ['#221e3a', '#262141', '#1f1c35'][int(r, 0, 2)], edge = [
                        [x, top + 6],
                        [x + w * 0.14, top],
                        [x + w * 0.52, top + int(r, -3, 4)],
                        [x + w * 0.86, top + 1],
                        [x + w, top + 8],
                    ];
                    PG(p, [...edge, [x + w - 3, top + h], [x + w * 0.6, top + h + 5], [x + 5, top + h + 1]], [face]);
                    for (let i = 0; i < edge.length - 1; i++)
                        p.line(edge[i][0], edge[i][1] + 1, edge[i + 1][0], edge[i + 1][1] + 1, '#39335c', 2);
                    if (r() < 0.55) {
                        const c = x + w * (0.25 + r() * 0.5);
                        p.line(c, top + 5, c + int(r, -6, 6), top + h * 0.6, '#141122');
                        p.line(c + 1, top + 5, c + 1, top + 10, '#39335c');
                    }
                    x += w + int(r, 1, 4);
                }
        }, '#100d1e');
        yield;
        // inside the mouth: three wings of rock toward the dark, and the green of the lair at the end
        yield* layer((p) => {
            const rings = [
                ['#1d1736', '#3c3464'],
                ['#161129', '#2c2650'],
                ['#0f0b1e', '#1f1a3c'],
            ];
            [1.06, 0.8, 0.57].forEach((k, i) => {
                const pts = gape(k);
                PG(p, pts, [rings[i][0]]);
                for (let e = 0; e < pts.length - 1; e++)
                    p.line(...pts[e], ...pts[e + 1], rings[i][1], 3 - i);
                // the rock points hanging from the vault
                for (const e of [5, 8, 11, 14]) {
                    const [x, y] = pts[e];
                    PG(p, [
                        [x - 6 * k, y],
                        [x + 6 * k, y - 1],
                        [x + 1, y + 22 * k],
                    ], [rings[i][0]]);
                    p.line(x - 5 * k, y + 1, x, y + 19 * k, rings[i][1]);
                }
            });
            PG(p, gape(0.36), ['#0b0916']);
        }, '#0a0713');
        for (const [k, col] of [
            [0.27, '#13202a'],
            [0.2, '#1a3234'],
            [0.13, '#27503f'],
            [0.07, '#46764c'],
        ])
            poly(col, gape(k));
        // web threads stretched across the throat: the lair is near
        for (const [x0, y0, x1, y1, d] of [
            [112, 178, 196, 168, 14],
            [96, 214, 158, 190, 10],
            [168, 184, 230, 232, 12],
            [122, 222, 200, 226, 9],
        ])
            sag('#4a4270', x0, y0, x1, y1, d);
        for (const [x0, y0, x1, y1] of [
            [134, 184, 130, 208],
            [178, 180, 180, 214],
            [208, 208, 204, 236],
        ])
            line('#3a345a', x0, y0, x1, y1);
        yield;
        caveFloor(r, ['#201e33', '#28253f', '#332f4e']);
        // the natural paving leading inside
        for (let j = 0, y = 308; y < 356; j++) {
            const h = 6 + j * 2, half = 54 + (y - 306) * 0.9;
            for (let x = 160 - half; x < 160 + half - 6;) {
                const w = Math.min(160 + half - x, int(r, 18, 30) + j * 3);
                box('#3a3558', Math.round(x), y, Math.round(w) - 2, h - 2);
                box('#4a446c', Math.round(x) + 1, y, Math.round(w) - 4, 1);
                x += w;
            }
            y += h;
        }
        yield* trail(r, ['#241f28', '#37323c', '#443e46', '#59525a', '#766e74']);
        const R = ['#1a1730', '#2b2748', '#423c68', '#625a90'], B = dim(['#3c3328', '#6e6250', '#a09276', '#cdc0a0'], 0.2, A_CAVE), SH = ['#14485a', '#2a8a8c', '#5cc8b4', '#c8fae0'], STEM = dim(['#5a5468', '#8a849a', '#c0bcc8'], 0.15, A_CAVE);
        // the rock lit by the crystals
        for (const d of [-760, -380, 0, 380, 760]) {
            for (const [x, q] of [
                [30, 46],
                [292, 38],
            ]) {
                for (let y = -q; y < 4; y++) {
                    const w = Math.round(q * Math.sqrt(1 - (y / q) ** 2));
                    box('rgba(72,166,188,0.10)', d + x - w, 304 + y, w * 2, 1);
                    box('rgba(72,166,188,0.10)', d + x - w * 0.6, 304 + y * 0.6, w * 1.2, 1);
                }
            }
        }
        // frame of the mouth, columns, vault
        yield* layer((p) => {
            const e = gape(1.06);
            for (let i = 0; i < e.length - 1; i++) {
                const [x0, y0] = e[i], [x1, y1] = e[i + 1], out = (x, y, k) => [
                    x + (x - 160) * k * 0.01,
                    y - (310 - y) * k * 0.008,
                ], k = int(r, 12, 20);
                PG(p, [[x0, y0], [x1, y1], out(x1, y1, k), out((x0 + x1) / 2, (y0 + y1) / 2, k + 6), out(x0, y0, k - 2)], [R[1]]);
                p.line(...out(x0, y0, k - 2), ...out((x0 + x1) / 2, (y0 + y1) / 2, k + 6), R[3], 2);
                p.line(...out((x0 + x1) / 2, (y0 + y1) / 2, k + 6), ...out(x1, y1, k), R[2], 2);
                p.line(x0, y0, ...out(x0, y0, k - 4), R[0]);
            }
            for (const d of [-760, -380, 0, 380, 760]) {
                // the columns: stalactite and stalagmite that have met
                for (const x of [-30, 350]) {
                    if ((d < 0 && x > 0) || (d > 0 && x < 0))
                        continue;
                    const cx = d + x + (x < 0 ? 36 : -36) * (Math.abs(d) < 1 ? 1 : 0);
                    PG(p, [
                        [cx - 30, -4],
                        [cx + 30, -4],
                        [cx + 16, 34],
                        [cx + 9, 90],
                        [cx + 7, 150],
                        [cx + 12, 214],
                        [cx + 20, 262],
                        [cx + 34, 318],
                        [cx - 34, 318],
                        [cx - 20, 262],
                        [cx - 11, 214],
                        [cx - 8, 150],
                        [cx - 10, 90],
                        [cx - 17, 34],
                    ], [R[1]]);
                    PG(p, [
                        [cx - 24, -4],
                        [cx - 8, -4],
                        [cx - 6, 60],
                        [cx - 3, 150],
                        [cx - 8, 230],
                        [cx - 22, 312],
                        [cx - 30, 316],
                        [cx - 18, 262],
                        [cx - 10, 212],
                        [cx - 7, 150],
                        [cx - 10, 90],
                        [cx - 16, 34],
                    ], [R[2]]);
                    PG(p, [
                        [cx + 10, -4],
                        [cx + 28, -4],
                        [cx + 16, 34],
                        [cx + 9, 90],
                        [cx + 7, 150],
                        [cx + 12, 214],
                        [cx + 20, 262],
                        [cx + 32, 314],
                        [cx + 14, 300],
                        [cx + 4, 214],
                        [cx + 1, 150],
                        [cx + 3, 80],
                    ], [R[0]]);
                    for (const [y, w] of [
                        [34, 17],
                        [92, 10],
                        [178, 10],
                        [262, 20],
                    ]) {
                        p.line(cx - w, y, cx - w * 0.2, y + 5, R[3], 2);
                        p.line(cx - w * 0.2, y + 5, cx + w, y - 1, R[0], 2);
                    }
                }
                // the vault: stalactites in groups, of different sizes
                for (const [x, w, h] of [
                    [34, 9, 58],
                    [48, 6, 34],
                    [66, 11, 82],
                    [84, 5, 26],
                    [104, 8, 46],
                    [132, 5, 24],
                    [150, 10, 62],
                    [164, 6, 36],
                    [196, 5, 22],
                    [222, 8, 50],
                    [244, 12, 88],
                    [262, 7, 40],
                    [284, 9, 64],
                    [300, 5, 30],
                ]) {
                    PG(p, [
                        [d + x - w - 3, -4],
                        [d + x + w + 3, -4],
                        [d + x + w * 0.45, h * 0.4],
                        [d + x + 1, h],
                        [d + x - w * 0.55, h * 0.45],
                    ], [R[1]]);
                    PG(p, [
                        [d + x - w - 1, -4],
                        [d + x - w * 0.2, -4],
                        [d + x, h * 0.8],
                        [d + x - w * 0.5, h * 0.44],
                    ], [R[2]]);
                    p.line(d + x + w * 0.2, 2, d + x + 1, h - 4, R[0]);
                }
            }
        }, '#0b0814');
        yield;
        // the webs in the corners of the mouth
        for (const d of [-380, 0, 380]) {
            web(d + 76, 190, 34, 7, '#5a5478', '#484266', -0.3, 1.9);
            web(d + 246, 184, 30, 7, '#5a5478', '#484266', 1.3, 3.5);
        }
        // crystals, glowing mushrooms and the remains of those who came in before
        yield* layer((p) => {
            for (const d of [-760, -380, 0, 380, 760]) {
                for (const [x, y, w, h] of [
                    [14, 318, 40, 18],
                    [306, 318, 36, 16],
                    [68, 312, 24, 10],
                    [258, 311, 22, 12],
                ])
                    rock(p, d + x, y, w, h, R);
                cluster(p, d + 32, 316, 1);
                cluster(p, d + 292, 314, 0.82);
                for (const [x, y, q] of [
                    [72, 338, 1.5],
                    [86, 346, 0.9],
                    [60, 348, 0.8],
                    [262, 342, 1.2],
                    [276, 350, 0.75],
                ]) {
                    PG(p, [
                        [d + x - 3 * q, y],
                        [d + x - 2 * q, y - 9 * q],
                        [d + x + 2 * q, y - 9 * q],
                        [d + x + 3 * q, y],
                    ], STEM);
                    PG(p, [
                        [d + x - 10 * q, y - 8 * q],
                        [d + x - 7 * q, y - 14 * q],
                        [d + x, y - 17 * q],
                        [d + x + 7 * q, y - 14 * q],
                        [d + x + 10 * q, y - 8 * q],
                    ], SH.slice(0, 3));
                    p.line(d + x - 8 * q, y - 8 * q, d + x + 8 * q, y - 8 * q, SH[0]);
                    p.dot(d + x - 4 * q, y - 13 * q, SH[3], 2);
                    p.dot(d + x + 3 * q, y - 12 * q, SH[3]);
                }
                ribs(p, d + 122, 354, 0.75, B);
                // the fallen lantern, still lit, and the planted sword
                RC(p, d + 208, 341, 10, 11, ['#5a2c10']);
                RC(p, d + 210, 343, 6, 8, ['#c8741f']);
                RC(p, d + 212, 345, 3, 4, ['#ffe27a']);
                RC(p, d + 207, 338, 12, 3, IRON.slice(1, 4));
                RC(p, d + 207, 352, 12, 2, IRON.slice(1, 3));
                p.line(d + 230, 353, d + 238, 326, '#8490a6', 3);
                p.line(d + 231, 351, d + 238, 328, '#c4ccd8', 1);
                p.line(d + 232, 330, d + 244, 334, '#a8701c', 3);
                p.line(d + 238, 326, d + 241, 318, '#5a3418', 3);
            }
        }, '#0e0818');
    }
    /** Glints on the crystals, and every now and then two eyes opening at the back of the throat */
    function caveLive(T) {
        for (const d of [-380, 0, 380]) {
            [
                [26, 272],
                [40, 296],
                [20, 300],
                [289, 280],
                [301, 298],
            ].forEach(([x, y], i) => {
                const k = (T / 700 + i * 0.73 + d) % 3;
                if (k > 0.45)
                    return;
                const n = k < 0.15 || k > 0.3 ? 1 : 3;
                box('#e8ffff', d + x - n, y, n * 2 + 1, 1);
                box('#e8ffff', d + x, y - n, 1, n * 2 + 1);
            });
        }
        if ((T / 1000) % 7 > 4.6)
            for (const x of [152, 164])
                box('#9ad06a', x, 262, 3, 2);
    }
    const SILK = ['#2a2342', '#453b66', '#6f6494', '#aaa2c4'];
    /** A silk sheet: a band stretched between two points, sagging in the middle, with the threads in light */
    function drape(p, x0, y0, x1, y1, d, w) {
        const at = (k, o) => [
            x0 + (x1 - x0) * k,
            y0 + (y1 - y0) * k + d * 4 * k * (1 - k) + o,
        ], ks = [...Array(13)].map((_, i) => i / 12), wide = (k) => w * (0.25 + Math.sin(Math.PI * k));
        PG(p, [
            ...ks.map((k) => at(k, 0)),
            ...[...ks].reverse().map((k) => at(k, wide(k) + (Math.round(k * 12) % 2) * 4)),
        ], [SILK[1]]);
        for (let i = 0; i < 12; i++) {
            p.line(...at(ks[i], 1), ...at(ks[i + 1], 1), SILK[3]);
            p.line(...at(ks[i], wide(ks[i]) * 0.55), ...at(ks[i + 1], wide(ks[i + 1]) * 0.55), SILK[0]);
        }
        for (const k of [0.25, 0.5, 0.72]) {
            const [x, y] = at(k, wide(k));
            p.line(x, y, x + 1, y + 10 + 14 * Math.sin(k * 9) ** 2, SILK[2]);
        }
    }
    /** A thread hanging between two points, on the sheet */
    function thread(p, col, x0, y0, x1, y1, d, t = 1) {
        const at = (k) => [
            x0 + (x1 - x0) * k,
            y0 + (y1 - y0) * k + d * 4 * k * (1 - k),
        ];
        for (let i = 0; i < 12; i++)
            p.line(...at(i / 12), ...at((i + 1) / 12), col, t);
    }
    /** A big cocoon: hanging from a thread, wrapped in silk, with what is left poking out */
    function wrapped(p, x, y, s, boot) {
        p.line(x, -4, x, y - s, SILK[2], 2);
        for (const a of [-0.7, 0.7])
            p.line(x + a * s * 1.6, y - s * 2.1, x, y - s * 0.7, SILK[2]);
        PG(p, [
            [x - s * 0.25, y - s],
            [x + s * 0.3, y - s],
            [x + s * 0.66, y - s * 0.35],
            [x + s * 0.54, y + s * 0.45],
            [x + s * 0.2, y + s],
            [x - s * 0.24, y + s],
            [x - s * 0.6, y + s * 0.3],
            [x - s * 0.62, y - s * 0.4],
        ], [SILK[2]]);
        PG(p, [
            [x - s * 0.25, y - s],
            [x, y - s],
            [x - s * 0.3, y - s * 0.2],
            [x - s * 0.2, y + s],
            [x - s * 0.6, y + s * 0.3],
            [x - s * 0.62, y - s * 0.4],
        ], [SILK[3]]);
        for (const k of [-0.55, -0.15, 0.25, 0.62]) {
            p.line(x - s * 0.58, y + k * s, x + s * 0.55, y + (k + 0.28) * s, SILK[1], 2);
            p.line(x - s * 0.5, y + (k + 0.1) * s, x + s * 0.4, y + (k - 0.08) * s, SILK[0]);
        }
        if (boot)
            PG(p, [
                [x - 2, y + s - 2],
                [x + 4, y + s - 2],
                [x + 4, y + s + 8],
                [x + 10, y + s + 10],
                [x + 10, y + s + 13],
                [x - 2, y + s + 13],
            ], ['#4a2a1c']);
    }
    /** A cluster of eggs: each with its green glimmer */
    function eggs(p, x, y, q) {
        for (const [a, b, s] of [
            [-14, 0, 7],
            [13, 0, 8],
            [0, -1, 11],
            [-7, 3, 7],
            [8, 4, 6],
            [22, 4, 4],
            [-22, 4, 4],
        ]) {
            const cx = x + a * q, cy = y + b * q - s * q;
            p.ball(cx, cy, s * q * 0.8, s * q, ['#24483a', '#3f7a52', '#79b866'], false);
            p.ball(cx + 1, cy + 1, s * q * 0.34, s * q * 0.46, ['#1c3830', '#2c5c40'], false);
            p.dot(cx - s * q * 0.35, cy - s * q * 0.5, '#e4ffc0', 2);
        }
        for (const a of [-26, 26])
            p.line(x + a * q, y + 3, x, y - 14 * q, SILK[2]);
    }
    function* tunnel() {
        const r = randomFrom(88);
        box('#181230', X0, 0, WIDE, 310);
        // the wall: the same layers as the cavern, darker and purple
        yield* layer((p) => {
            for (let y = -8; y < 304; y += 34)
                for (let x = X0 - int(r, 10, 60); x < X1;) {
                    const w = int(r, 40, 100), top = y + int(r, -8, 8), face = ['#241a3e', '#291e46', '#201737'][int(r, 0, 2)], edge = [
                        [x, top + 7],
                        [x + w * 0.2, top],
                        [x + w * 0.55, top + int(r, -3, 4)],
                        [x + w, top + 9],
                    ];
                    PG(p, [...edge, [x + w - 4, top + 33], [x + w * 0.5, top + 39], [x + 5, top + 34]], [face]);
                    for (let i = 0; i < 3; i++)
                        p.line(edge[i][0], edge[i][1] + 1, edge[i + 1][0], edge[i + 1][1] + 1, '#3c2e60', 2);
                    x += w + int(r, 1, 4);
                }
        }, '#100b20');
        yield;
        // the gallery: wings of rock turning toward the lair, each with its silk
        yield* layer((p) => {
            const rings = [
                [1.34, 0, '#2b2150', '#54427e'],
                [1.08, 6, '#1f183c', '#40336a'],
                [0.83, 14, '#171230', '#302754'],
                [0.6, 22, '#100d24', '#221c40'],
            ];
            for (const [k, dx, face, lit] of rings) {
                const pts = gape(k).map(([x, y]) => [x + dx, y]);
                PG(p, pts, [face]);
                for (let e = 0; e < pts.length - 1; e++)
                    p.line(...pts[e], ...pts[e + 1], lit, k > 1 ? 4 : 2);
                // silk festoons from one side of the wing to the other
                for (const [i, j, d] of [
                    [3, 8, 12],
                    [10, 15, 10],
                ]) {
                    const [x0, y0] = pts[i], [x1, y1] = pts[j];
                    thread(p, SILK[k > 1 ? 2 : 1], x0, y0, x1, y1, d * k, k > 1 ? 2 : 1);
                    thread(p, SILK[1], x0, y0 + 10 * k, x1, y1 + 12 * k, (d + 8) * k);
                }
            }
            PG(p, gape(0.4).map(([x, y]) => [x + 28, y]), ['#0b0a1a']);
        }, '#0a0716');
        for (const [k, col] of [
            [0.32, '#142628'],
            [0.24, '#1d3c34'],
            [0.16, '#2f5e40'],
            [0.09, '#569050'],
        ])
            poly(col, gape(k).map(([x, y]) => [x + 30, y]));
        // at the end, against the light, the great web of the lair
        webP({ line: (x0, y0, x1, y1, c) => line(c, x0, y0, x1, y1) }, 190, 282, 30, 10, '#0f201c', '#173028');
        yield;
        caveFloor(r, ['#231b3a', '#2d2448', '#392f58']);
        yield* trail(r, ['#241a30', '#362c44', '#43384f', '#584c64', '#746880']);
        const R = ['#1a1432', '#2d2350', '#463874', '#685898'], B = dim(['#3c3328', '#6e6250', '#a09276', '#cdc0a0'], 0.2, A_SILK);
        // the green of the eggs on the rock
        for (const d of [-760, -380, 0, 380, 760])
            for (const [x, q] of [
                [40, 44],
                [284, 38],
            ])
                for (let y = -q; y < 8; y++) {
                    const w = Math.round(q * Math.sqrt(1 - (y / q) ** 2));
                    box('rgba(121,184,102,0.09)', d + x - w, 318 + y, w * 2, 1);
                    box('rgba(121,184,102,0.09)', d + x - w * 0.6, 318 + y * 0.6, w * 1.2, 1);
                }
        yield* layer((p) => {
            for (const d of [-760, -380, 0, 380, 760]) {
                // sparse stalactites and silk sheets stretched under the vault
                for (const [x, w, h] of [
                    [8, 11, 66],
                    [26, 6, 34],
                    [78, 7, 30],
                    [118, 5, 20],
                    [204, 6, 26],
                    [262, 8, 40],
                    [318, 12, 72],
                    [356, 6, 30],
                ]) {
                    PG(p, [
                        [d + x - w - 3, -4],
                        [d + x + w + 3, -4],
                        [d + x + w * 0.45, h * 0.4],
                        [d + x + 1, h],
                        [d + x - w * 0.55, h * 0.45],
                    ], [R[1]]);
                    PG(p, [
                        [d + x - w - 1, -4],
                        [d + x - w * 0.2, -4],
                        [d + x, h * 0.8],
                        [d + x - w * 0.5, h * 0.44],
                    ], [R[2]]);
                }
                drape(p, d - 30, 56, d + 150, 4, 44, 15);
                drape(p, d + 150, 2, d + 350, 70, 36, 13);
                drape(p, d - 12, 130, d + 96, 16, 22, 8);
                drape(p, d + 236, 14, d + 352, 150, 20, 9);
            }
        }, '#0e0920');
        yield;
        for (const d of [-380, 0, 380]) {
            web(d + 4, 222, 52, 9, SILK[2], SILK[1], -1.2, 1.2);
            web(d + 318, 232, 46, 9, SILK[2], SILK[1], 2, 4.4);
        }
        yield* layer((p) => {
            for (const d of [-760, -380, 0, 380, 760]) {
                wrapped(p, d + 46, 150, 27, true);
                wrapped(p, d + 82, 94, 14);
                wrapped(p, d + 282, 126, 23);
                wrapped(p, d + 246, 72, 11);
                for (const [x, y, w, h] of [
                    [12, 320, 46, 20],
                    [310, 320, 42, 18],
                    [96, 312, 20, 9],
                    [232, 311, 24, 10],
                ])
                    rock(p, d + x, y, w, h, R);
                eggs(p, d + 40, 332, 1.15);
                eggs(p, d + 284, 326, 0.9);
                // the failed knight: helmet, breastplate, shield and sword, already half wrapped
                const x = d + 232;
                PG(p, [
                    [x - 12, 354],
                    [x - 10, 334],
                    [x - 2, 328],
                    [x + 8, 331],
                    [x + 12, 354],
                ], dim(IRON, 0.2, A_SILK));
                skullP(p, x - 1, 328, 1.1, B);
                PG(p, [
                    [x - 8, 322],
                    [x - 6, 315],
                    [x + 4, 314],
                    [x + 7, 322],
                ], dim(IRON, 0.1, A_SILK));
                p.ball(x + 20, 343, 8, 10, ['#4e0b10', '#7c141a', '#a03038']);
                p.ball(x + 20, 343, 2, 2.4, dim(IRON, 0.1, A_SILK));
                p.line(x - 22, 355, x - 10, 322, '#8490a6', 2);
                p.line(x - 19, 332, x - 10, 335, '#a8701c', 2);
                for (const [a, b, c, e] of [
                    [-24, 356, 2, 336],
                    [-18, 340, 16, 356],
                    [-6, 356, 26, 340],
                ])
                    p.line(d + 232 + a, b, d + 232 + c, e, SILK[3]);
                ribs(p, d + 108, 354, 0.75, B);
                skullP(p, d + 172, 355, 0.9, B);
            }
        }, '#0e0920');
    }
    /** The eggs throb, and at the end of the gallery, her eyes */
    function tunnelLive(T) {
        for (const d of [-380, 0, 380]) {
            [
                [24, 306],
                [40, 302],
                [55, 305],
                [273, 303],
                [284, 303],
                [296, 306],
            ].forEach(([x, y], i) => {
                if ((T / 600 + i * 0.55) % 3 < 0.5)
                    box('#e4ffc0', d + x - 1, y, 3, 3);
            });
        }
        if ((T / 1000) % 6 > 3.8)
            for (const [x, y, q] of [
                [182, 278, 3],
                [195, 278, 3],
                [177, 273, 2],
                [201, 273, 2],
            ])
                box('#d8ff8a', x, y, q, q);
    }
    /** The exit at the back of the lair, from which the burning land can already be seen */
    const EXIT = gape(0.56);
    function inside(x, y) {
        let c = false;
        for (let i = 0, j = EXIT.length - 1; i < EXIT.length; j = i++) {
            const [a, b] = EXIT[i], [d, e] = EXIT[j];
            if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a)
                c = !c;
        }
        return c;
    }
    /** The great web: each spoke ends on something solid (vault, columns, floor), with its knot of silk */
    function greatWeb(p, d) {
        const cx = d + 160, cy = 100, ends = [
            [-26, 26],
            [-24, 150],
            [-22, 262],
            [18, 316],
            [101, 314],
            [219, 314],
            [302, 316],
            [342, 262],
            [344, 150],
            [346, 26],
            [246, 0],
            [160, 0],
            [74, 0],
        ], at = (i, k) => {
            const [x, y] = ends[i % ends.length];
            return [cx + (d + x - cx) * k, cy + (y - cy) * k];
        };
        ends.forEach((_, i) => {
            const [x, y] = at(i, 1);
            p.line(cx, cy, x, y, SILK[1], 2);
            PG(p, [
                [x - 6, y + 2],
                [x - 2, y - 2],
                [x + 2, y - 3],
                [x + 6, y + 2],
                [x + 1, y + 3],
            ], [SILK[2]]);
        });
        for (let j = 1; j <= 5; j++) {
            const k = 0.08 + j * 0.12;
            for (let i = 0; i < ends.length; i++) {
                const [x0, y0] = at(i, k), [x1, y1] = at(i + 1, k), mx = (x0 + x1) / 2 + (cx - (x0 + x1) / 2) * 0.14, my = (y0 + y1) / 2 + (cy - (y0 + y1) / 2) * 0.14, col = SILK[j % 2 ? 1 : 2];
                p.line(x0, y0, mx, my, col);
                p.line(mx, my, x1, y1, col);
            }
        }
    }
    /** A stone spider on guard, on its base, facing whoever arrives */
    function idol(p, x) {
        const S = ['#1b1532', '#2f2754', '#493d78', '#6c5ea0'];
        PG(p, [
            [x - 26, 318],
            [x - 22, 300],
            [x - 16, 297],
            [x + 16, 297],
            [x + 22, 300],
            [x + 26, 318],
        ], [S[1]]);
        p.line(x - 21, 301, x + 21, 301, S[3], 2);
        for (const side of [-1, 1])
            for (const [kx, ky, fx, fy] of [
                [24, 232, 36, 270],
                [32, 250, 44, 290],
                [30, 272, 38, 312],
                [18, 284, 22, 314],
            ]) {
                p.line(x + side * 9, 276, x + side * kx, ky, S[1], 5);
                p.line(x + side * kx, ky, x + side * fx, fy, S[1], 3);
                p.line(x + side * 9, 275, x + side * kx, ky - 1, S[3]);
            }
        PG(p, [
            [x - 16, 262],
            [x - 12, 246],
            [x, 240],
            [x + 12, 246],
            [x + 16, 262],
            [x + 10, 274],
            [x - 10, 274],
        ], [S[2]]);
        PG(p, [
            [x - 6, 250],
            [x, 246],
            [x + 6, 250],
            [x, 262],
        ], [S[0]]);
        PG(p, [
            [x - 13, 272],
            [x - 8, 266],
            [x + 8, 266],
            [x + 13, 272],
            [x + 9, 288],
            [x - 9, 288],
        ], [S[1]]);
        p.line(x - 8, 267, x + 8, 267, S[3]);
        for (const [a, b, q] of [
            [-6, 272, 3],
            [4, 272, 3],
            [-9, 278, 2],
            [8, 278, 2],
        ])
            p.dot(x + a, b, '#a8e850', q);
        for (const side of [-1, 1])
            PG(p, [
                [x + side * 7, 286],
                [x + side * 2, 287],
                [x + side * 3, 298],
            ], ['#cdc0a0']);
    }
    function* lair() {
        const r = randomFrom(21), R = ['#1a1432', '#2d2350', '#463874', '#685898'], B = dim(['#3c3328', '#6e6250', '#a09276', '#cdc0a0'], 0.2, A_SILK);
        box('#161029', X0, 0, WIDE, 310);
        yield* layer((p) => {
            for (let y = -8; y < 304; y += 34)
                for (let x = X0 - int(r, 10, 60); x < X1;) {
                    const w = int(r, 40, 100), top = y + int(r, -8, 8), face = ['#1f1736', '#231a3d', '#1c1531'][int(r, 0, 2)], edge = [
                        [x, top + 7],
                        [x + w * 0.2, top],
                        [x + w * 0.55, top + int(r, -3, 4)],
                        [x + w, top + 9],
                    ];
                    PG(p, [...edge, [x + w - 4, top + 33], [x + w * 0.5, top + 39], [x + 5, top + 34]], [face]);
                    for (let i = 0; i < 3; i++)
                        p.line(edge[i][0], edge[i][1] + 1, edge[i + 1][0], edge[i + 1][1] + 1, '#322652', 2);
                    x += w + int(r, 1, 4);
                }
        }, '#0e0a1c');
        yield;
        // outside: the night sky and the red horizon of the burning village
        for (const d of [0]) {
            for (const [col, y] of [
                ['#0c1a2a', 190],
                ['#102536', 224],
                ['#1f3d47', 244],
                ['#4a3238', 258],
                ['#6a342e', 270],
                ['#2c2230', 284],
                ['#201c27', 298],
            ])
                for (let row = y; row < 310; row++)
                    for (let x = 100; x < 222; x++)
                        if (inside(x + 0.5 - d, row + 0.5))
                            box(col, x + d, row, 1, 1);
            disc('#4d8385', 186, 226, 9);
            disc('#6aa0a0', 184, 224, 6);
            for (const [x, y] of [
                [136, 222],
                [150, 210],
                [170, 236],
                [126, 238],
            ])
                box('#7f9fb0', x, y, 1, 1);
            // the village on the ridge: pointed roofs and the broken bell tower
            for (const [x, w, h] of [
                [108, 12, 7],
                [121, 9, 10],
                [152, 11, 8],
                [164, 9, 6],
                [194, 13, 9],
                [208, 10, 6],
            ]) {
                poly('#221a28', [
                    [x, 276],
                    [x, 272 - h],
                    [x + w / 2, 266 - h],
                    [x + w, 272 - h],
                    [x + w, 276],
                ]);
                box('#ff8a2a', x + w / 2 - 1, 273 - h, 2, 2);
            }
            poly('#221a28', [
                [176, 276],
                [176, 250],
                [178, 254],
                [181, 245],
                [183, 252],
                [186, 249],
                [186, 276],
            ]);
            box('#ffb12a', 180, 258, 2, 3);
            // the fields: dark furrows and embers
            box('#201c27', 100, 275, 122, 31);
            box('#6e382e', 100, 275, 122, 2);
            for (let x = 108; x < 220; x += 11)
                line('#141119', x, 278, 160 + (x - 160) * 1.35, 306);
            for (const [x, y] of [
                [118, 290],
                [131, 301],
                [152, 283],
                [163, 298],
                [171, 288],
                [200, 300],
                [207, 284],
                [145, 303],
            ])
                box('#c8501e', x, y, 2, 1);
        }
        yield* layer((p) => {
            ruin(p, 137, 296, 0.62);
            ruin(p, 188, 287, 0.5);
        }, '#0b0910');
        yield;
        // the rock frame of the exit
        yield* layer((p) => {
            for (let i = 0; i < EXIT.length - 1; i++) {
                const [x0, y0] = EXIT[i], [x1, y1] = EXIT[i + 1], out = (x, y, k) => [
                    x + (x - 160) * k * 0.018,
                    y - (310 - y) * k * 0.012,
                ], k = int(r, 8, 13);
                PG(p, [[x0, y0], [x1, y1], out(x1, y1, k), out((x0 + x1) / 2, (y0 + y1) / 2, k + 4), out(x0, y0, k - 2)], [R[1]]);
                p.line(...out(x0, y0, k - 2), ...out((x0 + x1) / 2, (y0 + y1) / 2, k + 4), R[3], 2);
                p.line(...out((x0 + x1) / 2, (y0 + y1) / 2, k + 4), ...out(x1, y1, k), R[2], 2);
            }
        }, '#0b0816');
        yield;
        yield* layer((p) => {
            for (const d of [-760, -380, 0, 380, 760]) {
                for (const [x, w, h] of [
                    [6, 11, 70],
                    [28, 6, 36],
                    [74, 7, 28],
                    [116, 5, 18],
                    [208, 6, 24],
                    [256, 8, 38],
                    [314, 12, 76],
                    [350, 6, 32],
                ]) {
                    PG(p, [
                        [d + x - w - 3, -4],
                        [d + x + w + 3, -4],
                        [d + x + w * 0.45, h * 0.4],
                        [d + x + 1, h],
                        [d + x - w * 0.55, h * 0.45],
                    ], [R[1]]);
                    PG(p, [
                        [d + x - w - 1, -4],
                        [d + x - w * 0.2, -4],
                        [d + x, h * 0.8],
                        [d + x - w * 0.5, h * 0.44],
                    ], [R[2]]);
                }
                drape(p, d - 36, 40, d + 130, -6, 30, 12);
                drape(p, d + 192, -6, d + 356, 46, 30, 12);
            }
        }, '#0e0920');
        yield;
        caveFloor(r, ['#221a39', '#2b2247', '#362c56']);
        // the silk spread on the ground, radiating from the exit
        for (const x of [8, 62, 118, 160, 204, 262, 316])
            line('#4b416e', 160 + (x - 160) * 0.3, 308, x + (x - 160) * 0.5, 356);
        for (const y of [320, 338])
            for (let x = 30; x < 290; x += 26)
                sag('#453b66', x, y, x + 26, y, -3);
        yield* trail(r, ['#241a30', '#362c44', '#43384f', '#584c64', '#746880']);
        yield* layer((p) => {
            // the columns between one web and the next
            for (const x of [-790, -410, -30, 350, 730]) {
                PG(p, [
                    [x - 24, -4],
                    [x + 24, -4],
                    [x + 11, 60],
                    [x + 8, 180],
                    [x + 14, 270],
                    [x + 28, 318],
                    [x - 28, 318],
                    [x - 14, 270],
                    [x - 8, 180],
                    [x - 11, 60],
                ], [R[1]]);
                p.line(x - 9, 40, x - 6, 240, R[2], 4);
                p.line(x + 8, 60, x + 8, 250, R[0], 3);
            }
            for (const d of [-760, -380, 0, 380, 760])
                greatWeb(p, d);
        }, '#0e0920');
        yield;
        yield* layer((p) => {
            for (const d of [-760, -380, 0, 380, 760]) {
                wrapped(p, d + 26, 148, 25);
                wrapped(p, d + 60, 90, 13);
                wrapped(p, d + 296, 134, 24, true);
                wrapped(p, d + 262, 80, 12);
                idol(p, d + 56);
                idol(p, d + 264);
                for (const [x, y, w, h] of [
                    [6, 322, 40, 24],
                    [314, 322, 40, 24],
                    [104, 312, 22, 10],
                    [218, 312, 22, 10],
                ])
                    rock(p, d + x, y, w, h, R);
                // what is left of the others: bones, skulls, crowns and empty shells
                ribs(p, d + 118, 354, 0.85, B);
                for (const [x, y] of [
                    [214, 354],
                    [226, 356],
                    [220, 346],
                    [12, 354],
                ])
                    skullP(p, d + x, y, 1, B);
                for (const [x, y] of [
                    [196, 354],
                    [86, 356],
                ]) {
                    PG(p, [
                        [d + x - 7, y],
                        [d + x - 8, y - 9],
                        [d + x - 4, y - 5],
                        [d + x, y - 11],
                        [d + x + 4, y - 5],
                        [d + x + 8, y - 9],
                        [d + x + 7, y],
                    ], ['#a8701c']);
                    p.line(d + x - 6, y - 2, d + x + 6, y - 2, '#ffe27a');
                }
                for (const [x, y, q] of [
                    [30, 346, 10],
                    [46, 354, 7],
                    [292, 348, 10],
                    [276, 355, 7],
                ]) {
                    PG(p, [
                        [d + x - q, y - q * 0.9],
                        [d + x - q * 0.4, y - q * 0.7],
                        [d + x, y - q * 1.1],
                        [d + x + q * 0.4, y - q * 0.6],
                        [d + x + q, y - q],
                        [d + x + q * 0.9, y - q * 0.3],
                        [d + x + q * 0.4, y],
                        [d + x - q * 0.4, y],
                        [d + x - q * 0.9, y - q * 0.3],
                    ], [SILK[2]]);
                    PG(p, [
                        [d + x - q * 0.7, y - q * 0.75],
                        [d + x, y - q * 0.85],
                        [d + x + q * 0.7, y - q * 0.7],
                        [d + x, y - q * 0.45],
                    ], [SILK[0]]);
                    p.line(d + x - q * 0.7, y - q * 0.3, d + x - q * 0.2, y - 2, SILK[3]);
                }
            }
        }, '#0e0920');
    }
    /** Outside the smoke rises to the top of the sky; the eyes of the stone spiders light up */
    function lairLive(T) {
        for (const [x0, k, seed] of [
            [137, 1.3, 0],
            [188, 0.9, 2.4],
        ])
            for (let y = 268; y > 190; y--) {
                const h = (268 - y) / 78, cx = x0 + 6 * h + Math.sin(h * 7 - T / 650 + seed) * 5 * h, w = (1.5 + 5 * h ** 0.7) * k;
                g.globalAlpha = 0.5;
                for (let x = Math.round(cx - w); x < cx + w; x++)
                    if (inside(x + 0.5, y + 0.5))
                        box(x > cx + w * 0.4 ? '#4a3c48' : x < cx - w * 0.5 ? '#94808a' : '#6c5a68', x, y, 1, 1);
                g.globalAlpha = 1;
            }
        for (const [x, base, s, seed] of [
            [137, 296, 0.62, 0],
            [188, 287, 0.5, 4],
        ])
            for (const [dx, dy, w, h, n] of [
                [-13, -30, 5, 20, 1],
                [9, -28, 4, 17, 2],
                [-1, -34, 7, 30, 3],
            ])
                flame(T, x + dx * s, Math.round(base + dy * s), w * s, h * s, seed + n);
        if ((T / 1000) % 5 > 3.6)
            for (const d of [-380, 0, 380])
                for (const x of [56, 264])
                    for (const [a, b, q] of [
                        [-6, 272, 3],
                        [4, 272, 3],
                        [-9, 278, 2],
                        [8, 278, 2],
                    ])
                        box('#eaffb0', d + x + a, b, q, q);
    }
    return [
        { paint: cave, live: caveLive, glow: '150,130,255' },
        { paint: tunnel, live: tunnelLive, glow: '190,90,255' },
        { paint: lair, live: lairLive, glow: '190,90,255' },
    ];
})();
