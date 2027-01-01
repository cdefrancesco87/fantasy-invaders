"use strict";
// Nyxaroth, the Wing of Night: slender black dragon, short horns, armour in pieces (look approved by Claudio on 2026-12-26).
//
// He is drawn in layers (wings, tail, body, head), each painted on first use: wings and head move on their own.
// Coordinates are those of a single drawing with the axis at x = 130 and the horns at y = 3, sitting or flying.
// Every piece is { image, x, y }: where to draw it relative to the axis and to the height of the drawing.
const SWING = 36; // steps of the swing of his tail
const COLUMN_W = 140;
const COLUMN_H = 110;
const NYX_ART = (() => {
    const HUE = {
        hide: ['#0c0a13', '#1e1b2b', '#353146', '#5a5472'],
        dark: ['#0a0810', '#15121f', '#252133', '#3c3750'],
        snout: ['#0f0d18', '#2a2637', '#454058', '#6e6886'],
        wing: ['#120f1f', '#221d38', '#342d54', '#4a4272'],
        belly: ['#2a1f26', '#5c4650', '#8b7068', '#b79c84'],
        horn: ['#3a3026', '#75664f', '#b0a07e', '#e2d6b4'],
        steel: ['#191c29', '#414862', '#6c7696', '#aab5d2'],
        gold: ['#7d4e16', '#cc942a', '#f6d460'],
        fire: ['#a02c08', '#e8641a', '#ffb12a', '#fff0a0'],
    };
    const CX = 130;
    /** Points written as '14 82, 25 77!': the mark makes one a corner in smooth outlines */
    const dots = (list) => list.split(', ').map((dot) => {
        const [x, y] = dot.replace('!', '').split(' ').map(Number);
        return dot.endsWith('!') ? [x, y, 1] : [x, y];
    });
    const path = (l) => l.map((q) => q.join(' ')).join('L');
    const between = (a, b, k) => [
        a[0] + (b[0] - a[0]) * k,
        a[1] + (b[1] - a[1]) * k,
    ];
    const quad = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => between(between(a, c, i / n), between(c, b, i / n), i / n));
    /** Closed smooth outline; a point written with a third value stays a corner */
    function smooth(pts, n = 5) {
        const out = [], L = pts.length;
        pts.forEach((b, i) => {
            const c = pts[(i + 1) % L], a = b[2] ? b : pts[(i + L - 1) % L], d = c[2] ? c : pts[(i + 2) % L];
            for (let k = 0; k < n; k++) {
                const t = k / n;
                out.push([0, 1].map((m) => 0.5 *
                    (2 * b[m] +
                        (c[m] - a[m]) * t +
                        (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t +
                        (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)));
            }
        });
        return path(out);
    }
    const twin = (half) => [
        ...half,
        ...half
            .filter((q) => q[0] > 0.01)
            .reverse()
            .map(([x, y, c]) => [-x, y, c]),
    ];
    /** The claws of the dive, for each toe: where it is on the paw and how long the claw is */
    const CLAWS = [
        [-7, 0, 11],
        [7, 0, 11],
        [0, 4, 12],
    ];
    /** Half a wing for each pose: elbow, wrist, the tips of the fingers and where the membrane ends on the flank */
    const WINGS = {
        folded: {
            elbow: [38, 78],
            wrist: [47, 34],
            tips: dots('68 92, 64 116, 55 131, 42 138'),
            end: [24, 128],
        },
        up: {
            elbow: [35, 50],
            wrist: [47, 2],
            tips: dots('98 -14, 117 22, 104 64, 68 96'),
            end: [24, 116],
        },
        high: {
            elbow: [38, 56],
            wrist: [54, 10],
            tips: dots('114 8, 124 48, 106 86, 70 108'),
            end: [25, 120],
        },
        level: {
            elbow: [42, 66],
            wrist: [63, 32],
            tips: dots('125 52, 123 90, 101 117, 68 126'),
            end: [25, 124],
        },
        down: {
            elbow: [42, 78],
            wrist: [66, 62],
            tips: dots('115 100, 104 130, 84 143, 56 140'),
            end: [22, 126],
        },
        lift: {
            elbow: [37, 68],
            wrist: [51, 36],
            tips: dots('92 62, 94 92, 80 114, 56 124'),
            end: [24, 122],
        },
        // the dive: arms drawn back over his shoulders, membrane gathered behind them
        stoop: {
            elbow: [37, 60],
            wrist: [45, 16],
            tips: dots('78 -23, 87 10, 80 46, 60 78'),
            end: [24, 108],
        },
    };
    function wing(p, w) {
        const at = ([d, y]) => [CX - d, y];
        const root = [17, 84], { elbow, wrist, tips, end } = w;
        const bend = tips.map((t, i) => {
            const m = between(wrist, t, 0.5);
            return [m[0] + [3, 7, 7, 4][i], m[1] - [9, 5, 1, -2][i]];
        });
        const finger = tips.map((t, i) => quad(wrist, bend[i], t));
        finger.push([elbow, between(elbow, root, 0.6), root, end]);
        const ends = [...tips, end];
        tips.forEach((tip, i) => {
            const next = ends[i + 1], m = between(tip, next, 0.5), hub = i === 3 ? elbow : wrist;
            const edge = quad(tip, between(m, hub, 0.42), next, 10);
            const lower = finger[i + 1];
            p.poly(path([...finger[i], ...edge, ...[...lower].reverse()].map(at)), [HUE.wing[2]]);
            // the fold: shadow under the next finger, light along this one
            const vein = quad(wrist, between(bend[i], i === 3 ? elbow : bend[i + 1], 0.55), edge[6]);
            p.poly(path([...vein, ...edge.slice(6), ...[...lower].reverse()].map(at)), [HUE.wing[1]], 0, false);
            p.poly(path([
                ...finger[i],
                edge[1],
                edge[2],
                ...quad(wrist, between(bend[i], i === 3 ? elbow : bend[i + 1], 0.2), edge[2]).reverse(),
            ].map(at)), [HUE.wing[3]], 0, false);
            for (let k = 3; k < 8; k++)
                if (i < 3)
                    p.line(...at(vein[k]), ...at(vein[k + 1]), HUE.wing[0]);
        });
        for (let i = 3; i >= 0; i--) {
            const f = finger[i];
            for (let k = 0; k < f.length - 1; k++) {
                p.line(...at(f[k]), ...at(f[k + 1]), HUE.dark[0], k < 5 ? 3 : 2);
                if (k < 6)
                    p.line(at(f[k])[0], at(f[k])[1] - 1, at(f[k + 1])[0], at(f[k + 1])[1] - 1, HUE.hide[3]);
            }
        }
        const arm = (a, b, w1, w2, bulge) => {
            const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy), n = [-dy / l, dx / l];
            const off = (k, w) => {
                const m = between(a, b, k);
                return [m[0] + n[0] * w, m[1] + n[1] * w];
            };
            p.poly(smooth([off(0, -w1), off(0.35, -w1 - bulge), off(1, -w2), off(1, w2), off(0.5, w2 + 0.6), off(0, w1)].map(at)), HUE.hide);
        };
        arm(root, elbow, 5.5, 3.6, 1.4);
        arm(elbow, wrist, 4, 2.6, 1);
        p.poly(path([
            [elbow[0] - 2, elbow[1] + 3],
            [elbow[0] + 4, elbow[1] + 1],
            [elbow[0] + 2, elbow[1] + 13],
        ].map(at)), HUE.horn);
        p.poly(path([
            [wrist[0] - 3, wrist[1] + 1],
            [wrist[0] + 3, wrist[1] + 1],
            [wrist[0] + 1, wrist[1] - 6],
            [wrist[0] - 5, wrist[1] - 14],
        ].map(at)), HUE.horn);
        p.ball(...at(wrist), 3.6, 3.6, HUE.hide);
    }
    function foot(p, d, y, s = 1) {
        for (const [dx, dy] of dots('6 4, -6 4, 0 6')) {
            const x = CX - d - dx * s;
            p.poly(path([
                [x - 2 * s, y + dy + 1],
                [x + 2 * s, y + dy + 1],
                [x - dx * 0.12, y + dy + 8 * s],
            ]), HUE.horn);
            p.poly(smooth([
                [CX - d - dx * 0.35 - 3 * s, y - 3],
                [CX - d - dx * 0.35 + 3 * s, y - 3],
                [x + 3.4 * s, y + dy],
                [x, y + dy + 3],
                [x - 3.4 * s, y + dy],
            ]), HUE.hide);
        }
    }
    const side = (p, pts, ramp, seam = true) => p.poly(smooth(pts.map(([d, y, c]) => [CX - d, y, c])), ramp, 0, seam);
    const edgeLine = (p, pts, color = HUE.gold[1], t = 1) => pts.slice(1).forEach((b, i) => p.line(CX - pts[i][0], pts[i][1], CX - b[0], b[1], color, t));
    /** Plate: gold rim, steel inside */
    function plate(p, pts, inner) {
        side(p, pts, HUE.gold);
        side(p, inner, HUE.steel, false);
    }
    /** The glow climbs in one go from the belly to the throat: rows light up between from and to */
    function scutes(p, rows, lit, from, to) {
        rows.forEach(([x, y, w, h], i) => {
            const ramp = lit > from + ((to - from) * i) / rows.length ? HUE.fire : HUE.belly;
            p.poly(path([
                [x - w, y],
                [x + w, y],
                [x + w - 1, y + h],
                [x, y + h + 3],
                [x - w + 1, y + h],
            ]), ramp);
        });
    }
    function legs(p) {
        p.mirror(CX, () => {
            side(p, dots('14 115, 26 109, 34 115, 37 126, 33 138, 24 141, 16 130'), HUE.dark);
            foot(p, 29, 143, 0.7);
        });
    }
    function arms(p, o) {
        p.mirror(CX, (which) => {
            // the paw on the right is more bent: elbow out, foot lifted
            const bent = which < 0;
            const T = (list) => list.map(([d, y, c]) => bent ? [d + 2 + 3 * Math.max(0, 1 - (y - 106) / 38), 106 + (y - 106) * 0.8, c] : [d, y, c]);
            const e = bent ? 4 : 0;
            p.poly(path([
                [CX - 34 - e, 107],
                [CX - 31 - e, 113],
                [CX - 45 - e, bent ? 105 : 103],
            ]), HUE.horn);
            foot(p, bent ? 12 : 10, bent ? 139 : 147, 0.8);
            side(p, T(dots('23 106, 34 102, 35 112, 25 127, 15 146, 7 146, 13 130')), HUE.hide);
            side(p, [
                [14, 82],
                [25, 77],
                [36, 85],
                [39 + e / 2, 98],
                [35 + e, 111],
                [26 + e / 2, 111],
                [19, 99],
            ], HUE.hide);
            // scales on the bare shoulder
            for (const [d, y] of dots('31 88, 27 93, 34 95, 30 101')) {
                p.line(CX - d - 2, y, CX - d, y + 2, HUE.hide[0]);
                p.line(CX - d, y + 2, CX - d + 2, y, HUE.hide[0]);
            }
            if (o.arms && !(o.lost || []).includes(which)) {
                // greave with a pointed knee
                plate(p, T(dots('18 115!, 29 108!, 37 113!, 28 127, 17 143!, 11 146!, 6 142!, 12 128')), T(dots('20 117!, 29 111!, 35 114!, 26 126, 15 141!, 11 143!, 8 140!, 14 128')));
                const [top, end] = T([
                    [28, 113],
                    [12, 141],
                ]);
                p.line(CX - top[0], top[1], CX - end[0], end[1], HUE.steel[1]);
            }
            if (o.shoulders && !(o.lost || []).includes(which)) {
                // three overlapping plates, the top one drawn out to a point
                plate(p, dots('17 101!, 39 98!, 42 106!, 30 113, 20 110!'), dots('19 101!, 38 98!, 40 105!, 30 110, 21 107!'));
                plate(p, dots('15 92!, 41 89!, 45 98!, 30 105, 18 101!'), dots('17 91!, 40 89!, 43 97!, 30 102, 19 98!'));
                plate(p, dots('12 80!, 22 73, 36 75, 50 66!, 46 82, 44 90!, 30 96, 16 92!'), dots('14 81!, 23 75, 36 77, 47 70!, 44 81, 42 88!, 30 93, 18 89!'));
                p.line(CX - 26, 77, CX - 30, 91, HUE.steel[1]);
                for (const [d, y] of [
                    [21, 85],
                    [37, 84],
                ])
                    p.dot(CX - d, y, HUE.gold[2], 2);
                if (o.cracked)
                    for (const l of [
                        dots('24 74, 27 81, 22 85, 26 93'),
                        [
                            [27, 81],
                            [33, 83],
                        ],
                        dots('36 90, 32 95, 35 102'),
                    ])
                        edgeLine(p, l, '#0b0a12');
            }
        });
    }
    function torso(p) {
        const pts = twin(dots('0 76, 18 76, 27 88, 25 106, 16 124, 14 138, 0 144')).map(([x, y]) => [CX + x, y]);
        p.poly(smooth(pts), HUE.hide);
        p.mirror(CX, () => {
            for (const y of [104, 111, 118])
                p.line(CX - 23 + (y - 104) * 0.5, y, CX - 13, y + 4, HUE.hide[1]);
        });
    }
    function chest(p, o) {
        const rows = [];
        for (let i = 7; i >= 0; i--)
            rows.push([CX, 84 + i * 7, 11.5 - Math.abs(i - 1.5) * 0.9, 6]);
        scutes(p, rows, o.lit || 0, 0, 0.66);
        if (!o.chest)
            return;
        // skirt of three lames, then the keeled breastplate
        for (const [y, w] of dots('122 11, 115 14, 108 17')) {
            p.poly(path([
                [CX - w, y - 3],
                [CX + w, y - 3],
                [CX + w - 1, y + 5],
                [CX, y + 13],
                [CX - w + 1, y + 5],
            ]), HUE.gold);
            p.poly(path([
                [CX - w + 1, y - 3],
                [CX + w - 1, y - 3],
                [CX + w - 2, y + 3.5],
                [CX, y + 11],
                [CX - w + 2, y + 3.5],
            ]), HUE.steel, 0, false);
            p.line(CX, y, CX, y + 9, HUE.steel[1]);
        }
        const P = (h) => smooth(twin(h).map(([x, y, c]) => [CX + x, y, c]));
        p.poly(P(dots('0 80!, 13 76!, 24 82!, 26 94, 20 107, 0 118!')), HUE.gold);
        p.poly(P(dots('0 82!, 13 78!, 22 83!, 24 94, 18 105, 0 115!')), HUE.steel, 0, false);
        p.poly(path([
            [CX, 88],
            [CX + 22, 88],
            [CX + 18, 104],
            [CX, 114],
        ]), [HUE.steel[1]], 0, false);
        p.line(CX, 84, CX, 113, HUE.steel[3]);
        p.mirror(CX, () => {
            p.line(CX - 20, 92, CX - 5, 101, HUE.steel[0]);
            p.line(CX - 18, 90, CX - 5, 98, HUE.steel[3]);
            p.dot(CX - 19, 86, HUE.gold[2], 2);
        });
        p.poly(path([
            [CX, 86],
            [CX + 6, 93],
            [CX, 102],
            [CX - 6, 93],
        ]), HUE.gold);
        p.poly(path([
            [CX, 89],
            [CX + 4, 93],
            [CX, 99],
            [CX - 4, 93],
        ]), ['#6f1322', '#a32030', '#ff5a4a'], 0, false);
        if (o.cracked)
            for (const l of [
                dots('-21 88, -14 91, -16 97, -9 102, -11 108'),
                [
                    [-14, 91],
                    [-8, 88],
                ],
                dots('15 104, 9 100, 11 94'),
            ])
                edgeLine(p, l, '#0b0a12');
    }
    function neck(p, o, hx, hy) {
        const c = [
            [CX, 90, 15],
            [CX + (hx - CX) * 0.2, 76, 12],
            [CX + (hx - CX) * 0.6, 62, 9.6],
            [hx, hy + 8, 9],
        ];
        p.mirror(CX, () => {
            for (const [k, len] of dots('1 9, 1.5 8, 2 7')) {
                const i = Math.floor(k), a = c[i], b = c[Math.min(3, i + 1)], t = k - i, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
                p.poly(path([
                    [x - r + 2, y + 4],
                    [x - r + 2, y - 3],
                    [x - r - len, y - 6],
                ]), HUE.horn);
            }
        });
        const outline = (g, end) => smooth([
            ...c.map(([x, y, r], i) => [x - r - g, i ? y : end]),
            ...[...c].reverse().map(([x, y, r], i) => [x + r + g, i < 3 ? y : end]),
        ]);
        p.poly(outline(1, 80), [HUE.hide[0]], 0, false);
        p.poly(outline(0, 92), HUE.hide, 0, false);
        const rows = [];
        for (let i = 5; i >= 0; i--) {
            const t = i / 5;
            rows.push([hx + (CX - hx) * t, hy + 24 + (84 - hy - 26) * t, 6 + t * 2.5, 5.5]);
        }
        scutes(p, rows, o.lit || 0, 0.6, 1); // the first is behind the chest
    }
    function gorget(p, o, hx, hy) {
        if (!o.chest)
            return;
        for (const [y, w] of dots('58 11, 66 13, 74 15.5')) {
            const x = hx + ((CX - hx) * (y - hy - 8)) / (82 - hy);
            p.poly(path([
                [x - w - 1, y - 4],
                [x + w + 1, y - 4],
                [x + w + 3, y + 3],
                [x, y + 11],
                [x - w - 3, y + 3],
            ]), HUE.gold);
            p.poly(path([
                [x - w, y - 4],
                [x + w, y - 4],
                [x + w + 1, y + 2],
                [x, y + 9],
                [x - w - 1, y + 2],
            ]), HUE.steel, 0, false);
        }
    }
    const EYE = [
        'kkk.......',
        'kgkkkk....',
        'kegGpgkk..',
        'kegGGpgekk',
        '.keggGpgek',
        '..kkegggek',
        '....kkkkkk',
    ];
    function head(p, x, y, o) {
        const { open = 0, look = 0, lit = 0 } = o, n = x + look * 5, f = x + look * 2;
        const P = (h, ox = x) => smooth(h.map(([a, b, c]) => [ox + a, y + b, c]));
        const M = (h, ox = x) => P(twin(h), ox);
        p.mirror(x, () => {
            // horns: swept back, ringed
            const c = [
                [7, -10, 4.4],
                [12, -16, 4],
                [18, -20, 3.4],
                [23, -25, 2.6],
                [25, -32, 1.6],
                [23, -39, 0.3],
            ];
            const l = [], r = [];
            c.forEach(([a, b, w], i) => {
                const u = c[Math.max(0, i - 1)], v = c[Math.min(5, i + 1)], s = Math.hypot(v[0] - u[0], v[1] - u[1]), q = [-(v[1] - u[1]) / s, (v[0] - u[0]) / s];
                l.push([x - a - q[0] * w, y + b + q[1] * w]);
                r.push([x - a + q[0] * w, y + b - q[1] * w]);
            });
            p.poly(smooth([...l, ...r.reverse()]), HUE.horn);
            const rr = [...r].reverse();
            for (const i of [1, 2, 3, 4])
                for (const t of [0, 0.5]) {
                    if (i === 4 && t)
                        continue;
                    p.line(...between(l[i], l[i + 1], t), ...between(between(rr[i], rr[i + 1], t), between(l[i], l[i + 1], t), 0.35), HUE.horn[1]);
                }
            p.poly(P(dots('-12 -6!, -20 -9, -27 -17!, -22 -3, -14 1!')), HUE.horn);
            // frill: three spines with membrane
            p.poly(P(dots('-12 0!, -26 -1!, -20 5, -25 10!, -18 13, -20 20!, -10 16!')), HUE.wing.slice(0, 4));
            p.line(x - 13, y + 4, x - 24, y + 0, HUE.hide[0]);
            p.line(x - 13, y + 8, x - 23, y + 10, HUE.hide[0]);
            p.line(x - 12, y + 12, x - 19, y + 18, HUE.hide[0]);
        });
        // jaw
        p.poly(M([
            [0, 14],
            [9, 14, 1],
            [9, 24 + open],
            [4, 33 + open],
            [0, 34 + open],
        ], n), HUE.hide);
        if (open) {
            p.poly(M([
                [0, 17],
                [7.5, 18, 1],
                [7, 25 + open],
                [0, 29 + open],
            ], n), lit > 0.9 ? HUE.fire : ['#2a0508', '#5e1018', '#8a1a22'], 0, false);
            p.mirror(n, () => {
                for (const [d, k] of [
                    [6, 5],
                    [2.5, 4],
                ])
                    p.poly(path([
                        [n - d - 1.5, y + 28 + open - d * 0.3],
                        [n - d + 1.5, y + 28 + open - d * 0.3],
                        [n - d, y + 28 + open - d * 0.3 - k],
                    ]), ['#f0e6cc'], 0, false);
            });
        }
        // skull and cheeks
        p.poly(M(dots('0 -16, 8 -15, 15 -8, 17 0, 14 9, 9 17, 0 18')), HUE.hide);
        // muzzle: narrow bridge, broad nose
        p.poly(M(dots('0 -6, 5 -5, 7 5, 10 14, 10 22, 5 27, 0 27'), n), HUE.snout);
        p.poly(path([
            [f - 2, y - 5],
            [f + 2, y - 5],
            [n + 3, y + 12],
            [n, y + 17],
            [n - 3, y + 12],
        ]), [HUE.snout[3]], 0, false);
        for (const yy of [2, 6, 10])
            p.line(n - 2, y + yy, n + 2, y + yy, HUE.snout[2]);
        p.mirror(n, () => {
            p.map(n - 8, y + 16, ['.kk.', 'krkk', '.kk.'], { k: HUE.hide[0], r: '#e8641a' });
            p.line(n - 10, y + 22, n - 5, y + 25, HUE.hide[0]);
            for (const [d, t, k] of [
                [8, 23, 8],
                [3.5, 26, 4],
            ])
                p.poly(path([
                    [n - d - 1.7, y + t],
                    [n - d + 1.7, y + t],
                    [n - d, y + t + k],
                ]), ['#f0e6cc'], 0, false);
        });
        p.mirror(f, () => {
            if (o.shut)
                p.line(f - 16, y - 1, f - 8, y + 2, '#07060c', 2);
            else
                p.map(f - 17, y - 5, EYE, { k: '#07060c', e: '#e8641a', g: '#ffb12a', G: '#fff0a0', p: '#3a0d05' });
            p.poly(P(dots('-4 1!, -6 -6, -13 -11, -23 -13!, -17 -7, -10 -3'), f), HUE.hide);
        });
        if (!o.helm)
            return;
        p.poly(M(dots('0 -26!, 5 -16, 13 -14!, 14 -9!, 6 -4, 4 4, 0 14!'), f), HUE.gold);
        p.poly(M(dots('0 -21!, 4 -14, 11 -12!, 11 -10!, 4.5 -5, 2.4 4, 0 10!'), f), HUE.steel, 0, false);
        p.line(f, y - 18, f, y + 8, HUE.steel[3]);
        p.poly(path([
            [f, y - 15],
            [f + 3, y - 11],
            [f, y - 6],
            [f - 3, y - 11],
        ]), ['#6f1322', '#a32030', '#ff5a4a']);
        p.mirror(x, () => {
            p.poly(P(dots('-19 2!, -13 5, -9 14!, -10 22!, -17 16, -20 9')), HUE.gold);
            p.poly(P(dots('-18 4!, -14 6, -10.5 14!, -11 19!, -16 15, -18 9')), HUE.steel, 0, false);
        });
    }
    function stretchedLegs(p, k = 0) {
        p.mirror(CX, (which) => {
            const toes = (d, y, drop) => {
                for (const [dx, h] of dots('-3.6 0, 0 3, 3.6 -1'))
                    p.poly(path([
                        [CX - d + dx * 0.8 - 1.8, y + h - 4],
                        [CX - d + dx * 0.8 + 1.8, y + h - 4],
                        [CX - d + dx, y + h + drop],
                    ]), HUE.horn);
            };
            if (which > 0) {
                // straight: thigh, shin and long foot in one line, toes down
                toes(7, 190 + k, 5);
                side(p, [
                    [5, 167],
                    [10, 167],
                    [13, 179 + k],
                    [11, 187 + k],
                    [7, 190 + k],
                    [3, 187 + k],
                    [2, 179 + k],
                ], HUE.hide);
                for (const d of [5, 9])
                    p.line(CX - d, 180 + k, CX - d, 187 + k, HUE.hide[0]);
                side(p, [
                    [8, 142],
                    [18, 145],
                    [15, 157],
                    [10, 172 + k],
                    [5, 172 + k],
                    [6, 157],
                ], HUE.dark);
                p.poly(path([
                    [CX - 16, 151],
                    [CX - 17, 144],
                    [CX - 25, 155],
                ]), HUE.horn);
                side(p, dots('1 128, 13 122, 21 129, 21 142, 15 153, 8 149, 2 139'), HUE.hide);
            }
            else {
                // bent forward: only the thigh is behind, the rest is drawn in front of the body by forwardLeg
                side(p, dots('1 128, 13 121, 22 127, 23 139, 18 147, 9 148, 3 140'), HUE.dark);
                return;
            }
            for (const [d, y] of dots('14 129, 18 136, 13 141')) {
                p.line(CX - d - 2, y, CX - d, y + 2, HUE.hide[0]);
                p.line(CX - d, y + 2, CX - d + 2, y, HUE.hide[0]);
            }
        });
    }
    /** The knee comes toward us: short thigh, round knee up high, shin hanging from it, open foot */
    function forwardLeg(p, k = 0) {
        p.flipped(CX, () => {
            foot(p, 14, 170 + k, 0.95);
            side(p, [
                [8, 145],
                [21, 145],
                [20, 156],
                [18, 171 + k],
                [10, 171 + k],
                [8, 157],
            ], HUE.hide);
            p.line(CX - 12, 154, CX - 13, 168 + k, HUE.hide[1], 2);
            side(p, dots('4 131, 13 126, 23 130, 26 140, 22 150, 14 153, 6 149, 3 140'), HUE.hide);
            // knee: two scales one over the other, facing us, and a short spike
            p.poly(smooth([
                [CX - 14, 140],
                [CX - 20, 141],
                [CX - 19, 148],
                [CX - 14, 152],
                [CX - 9, 148],
                [CX - 8, 141],
            ]), HUE.hide);
            p.poly(smooth([
                [CX - 14, 133],
                [CX - 20, 135],
                [CX - 20, 141],
                [CX - 14, 146],
                [CX - 8, 141],
                [CX - 8, 135],
            ]), HUE.snout);
        });
    }
    /** The dive: both legs thrown at us, short shins and open claws, one a little ahead of the other */
    function strikingLegs(p) {
        p.mirror(CX, (which) => {
            const low = which > 0 ? 7 : 0, d = 19, y = 160 + low;
            side(p, dots('2 126, 13 120, 23 124, 27 133, 21 143, 9 146, 3 139'), HUE.dark);
            side(p, [
                [10, 134],
                [27, 134],
                [26, 146],
                [24, y],
                [14, y],
                [12, 146],
            ], HUE.hide);
            // toes spread wide, each with its long hooked claw
            for (const [dx, dy, reach] of CLAWS) {
                const x = CX - d - dx, top = y + 4 + dy, hook = -dx * 0.35;
                p.poly(smooth([
                    [x - 2.6, top, 1],
                    [x + 2.6, top, 1],
                    [x + 2.2 + hook * 0.2, top + reach * 0.5],
                    [x + hook, top + reach, 1],
                    [x - 2.2 + hook * 0.2, top + reach * 0.5],
                ]), HUE.horn);
                p.limb(CX - d - dx * 0.3, y - 1, 4, x, top, 3.2, HUE.hide);
                p.line(x - 1, top - 2, x + 1, top - 2, HUE.hide[1]);
            }
            p.ball(CX - d, y - 2, 6.5, 5, HUE.hide);
            p.line(CX - d - 3, y + 1, CX - d + 3, y + 1, HUE.hide[1]);
            side(p, dots('9 127, 18 122, 26 127, 27 135, 19 141, 11 136'), HUE.snout);
        });
    }
    function tuckedArms(p, k = 0) {
        p.mirror(CX, () => {
            p.poly(path([
                [CX - 36, 100],
                [CX - 37, 108],
                [CX - 48, 110],
            ]), HUE.horn);
            // forearm folded against the chest, hand hanging open
            side(p, [
                [37, 98],
                [40, 106],
                [33, 113],
                [20, 111 + k],
                [15, 106 + k],
                [18, 101 + k],
                [28, 102],
            ], HUE.hide);
            for (const [d, y] of dots('21 117, 16 119, 11 116')) {
                p.poly(path([
                    [CX - d - 1.8, y - 1 + k],
                    [CX - d + 1.8, y - 1 + k],
                    [CX - d + 1, y + 7 + k],
                ]), HUE.horn);
                p.limb(CX - 16, 107 + k, 3, CX - d, y - 1 + k, 2, HUE.hide);
            }
            side(p, dots('14 82, 25 77, 36 84, 41 95, 39 105, 31 106, 20 97'), HUE.hide);
            for (const [d, y] of dots('31 87, 27 92, 34 94, 31 99')) {
                p.line(CX - d - 2, y, CX - d, y + 2, HUE.hide[0]);
                p.line(CX - d, y + 2, CX - d + 2, y, HUE.hide[0]);
            }
        });
    }
    /** The tail hangs straight down behind him and swings like a pendulum, the tip late on the root. f: one of SWING steps of the swing.
     *  seated: wide swing, it shows on either side of the column; in flight: narrow, below the paws */
    function tail(p, f, seated) {
        const wide = seated ? 50 : 17, end = seated ? 206 : 192, swing = (v) => Math.tanh(2 * Math.sin((f / SWING) * Math.PI * 2 - v * 1.1)), at = (v) => [
            wide * v ** (seated ? 0.85 : 1.25) * swing(v),
            132 + (end - 132) * v - (seated ? 5 : 2) * v * swing(v) ** 2,
        ];
        const c = [0, 0.17, 0.34, 0.5, 0.66, 0.82, 1].map((v) => [...at(v), 8 - 4.8 * v]), L = [], Q = [];
        c.forEach(([x, y, r], i) => {
            const a = c[Math.max(0, i - 1)], b = c[Math.min(6, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
            L.push([CX + x + n[0] * r, y + n[1] * r]);
            Q.push([CX + x - n[0] * r, y - n[1] * r]);
        });
        p.poly(smooth([...L, ...Q.reverse()]), HUE.hide);
        // scutes down the middle, bone point along the last stretch
        for (const v of [0.4, 0.52, 0.64, 0.76, 0.87]) {
            const [x, y] = at(v), r = 3.4 - 1.6 * v;
            p.poly(path([
                [CX + x - r, y - 2],
                [CX + x + r, y - 2],
                [CX + x, y + 5 - v],
            ]), HUE.horn);
        }
        const [x, y] = at(1), [x0, y0] = at(0.84), l = Math.hypot(x - x0, y - y0), u = [(x - x0) / l, (y - y0) / l], q = (d, e) => [CX + x + u[0] * d - u[1] * e, y + u[1] * d + u[0] * e];
        p.poly(path([q(-2, -2.5), q(-2, 2.5), q(4, 7), q(9, 3.5), q(20, 0), q(9, -3.5), q(4, -7)]), HUE.horn);
        p.line(...q(1, 0), ...q(14, 0), HUE.horn[0]);
    }
    /** Ruined basalt column */
    function column(p) {
        const S = ['#120c14', '#2a2029', '#43353f', '#62505a'], D = ['#0f0a11', '#211820', '#352932', '#4d3e48'], x = 70;
        p.poly(path([
            [x - 25, 28],
            [x + 25, 28],
            [x + 22, 60],
            [x + 24, 109],
            [x - 24, 109],
            [x - 22, 60],
        ]), S);
        for (const d of [-14, -5, 5, 14]) {
            p.line(x + d, 30, x + d * 0.94, 108, S[1], 2);
            p.line(x + d + 2, 30, x + d * 0.94 + 2, 108, S[3]);
        }
        p.poly(path([
            [x - 27, 58],
            [x + 27, 58],
            [x + 26, 66],
            [x - 26, 66],
        ]), D);
        p.poly(path([
            [x - 32, 19],
            [x + 32, 19],
            [x + 27, 31],
            [x - 27, 31],
        ]), D);
        p.poly(path([
            [x - 48, 7],
            [x - 42, 4],
            [x + 44, 4],
            [x + 49, 8],
            [x + 46, 15],
            [x + 38, 21],
            [x - 37, 21],
            [x - 46, 16],
        ]), S);
        p.line(x - 43, 13, x + 43, 13, S[1]);
        for (const l of [
            dots('-30 5, -26 11, -31 15, -28 20'),
            dots('33 5, 30 12, 35 18'),
            dots('-8 32, -3 42, -9 50, -6 58'),
            dots('10 67, 15 78, 9 88, 13 100'),
            dots('-16 76, -12 84, -17 94'),
        ])
            l.slice(1).forEach((b, i) => {
                p.line(x + l[i][0], l[i][1], x + b[0], b[1], S[0]);
            });
    }
    const kept = new Map();
    /** A piece painted once: w, h its size, (x, y) its corner relative to the axis; s shrinks it, for when he is far away */
    function piece(key, [x, y, w, h], draw, s = 1) {
        const name = `${key}/${s}`;
        if (!kept.has(name)) {
            const [left, top] = [Math.floor(x * s), Math.floor(y * s)];
            const image = sculpt(Math.ceil(w * s), Math.ceil(h * s), draw, { s, ox: -left - CX * s, oy: -top });
            kept.set(name, { image, x: left, y: top });
        }
        return kept.get(name); // just painted
    }
    const wings = (pose, s = 1) => piece(`wings ${pose}`, [-132, -24, 264, 172], (p) => p.mirror(CX, () => wing(p, WINGS[pose])), s);
    /** f: one of SWING steps of its swing */
    const hangingTail = (f, seated, s = 1) => piece(`tail ${f} ${seated}`, [-78, 118, 156, 114], (p) => tail(p, f, seated), s);
    /** Sitting. lost: the sides without armour (1 left, -1 right); chest: with the breastplate; lit: how far up the glow has climbed */
    const perched = ({ look = 0, dip = 0, lit = 0, chest: plated = false, lost = [1, -1] }) => piece(`perched ${[look, dip, lit, plated, lost]}`, [-58, 40, 116, 126], (p) => {
        const o = { look, dip, lit, chest: plated, arms: true, shoulders: true, lost };
        const [hx, hy] = [CX + look * 6, 42 + dip];
        legs(p);
        torso(p);
        neck(p, o, hx, hy);
        chest(p, o);
        arms(p, o);
        gorget(p, o, hx, hy);
    });
    /** In flight, without armour. k: how far the legs hang, from 0 to 2 */
    const flying = ({ look = 0, dip = 0, lit = 0, k = 0 }, s = 1) => piece(`flying ${[look, dip, lit, k]}`, [-58, 40, 116, 168], (p) => {
        const o = { look, dip, lit };
        const [hx, hy] = [CX + look * 6, 42 + dip];
        stretchedLegs(p, k);
        torso(p);
        neck(p, o, hx, hy);
        chest(p, o);
        forwardLeg(p, k);
        tuckedArms(p, k);
    }, s);
    /** Diving, claws first */
    const diving = ({ look = 0, dip = 0, lit = 0 }) => piece(`diving ${[look, dip, lit]}`, [-58, 40, 116, 162], (p) => {
        const o = { look, dip, lit };
        torso(p);
        neck(p, o, CX + look * 6, 42 + dip);
        chest(p, o);
        tuckedArms(p);
        strikingLegs(p);
    });
    /** The head by itself: it is moved by look and dip when it is drawn */
    const face = ({ look = 0, open = 0, lit = 0, helm = false, shut = false }, s = 1) => {
        const o = { look, open, lit, helm, shut };
        return piece(`head ${Object.values(o)}`, [-40, 0, 80, 94], (p) => head(p, CX, 42, o), s);
    };
    const pillar = lazy(() => sculpt(COLUMN_W, COLUMN_H, column));
    return { wings, tail: hangingTail, perched, flying, diving, face, column: pillar };
})();
/** The shells of the three eggs that open, over those of the backdrop: the back wall stays up. x, y: where they are drawn */
const NYX_SHELLS = (() => {
    // [x, y of the base, size, tilt, rim], as in the backdrop's clutch
    const EGGS = [
        [161, 303, 21, 0.03, '#d08070'],
        [178, 299, 15, 0.26, '#b488a8'],
        [140, 309, 12.5, -0.34, '#d08070'],
    ];
    const HOLLOW = [
        [-0.12, -1.86],
        [0.14, -1.6],
        [0.36, -1.7],
        [0.4, -1.3],
        [0.6, -1.16],
        [0.42, -0.86],
        [0.5, -0.62],
        [0.18, -0.7],
        [-0.02, -0.44],
        [-0.2, -0.7],
        [-0.5, -0.6],
        [-0.42, -0.94],
        [-0.6, -1.14],
        [-0.36, -1.36],
        [-0.4, -1.66],
    ];
    const [X, Y] = [110, 246];
    const shells = EGGS.map(([x, y, s, tilt, rim]) => lazy(() => sculpt(110, 72, (p) => {
        const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
        const spot = ([a, b], k = 1) => {
            const c = (b + 1.15) * k - 1.15;
            return [x + (a * k * cos - c * sin) * s, y + (a * k * sin + c * cos) * s];
        };
        const outline = (k) => HOLLOW.map((q) => spot(q, k).join(' ')).join('L');
        p.poly(outline(1.14), [rim], 0);
        p.poly(outline(1), ['#14060c'], 0);
        p.poly(outline(0.62), ['#3a0e10'], 0);
        p.ball(...spot([0, -0.82]), s * 0.2, s * 0.12, ['#a02c08'], false);
        p.dot(...spot([0, -0.8]), '#ffb12a', 2);
        // bits of shell on the gold
        for (const [a, b] of [
            [-0.7, 0.12],
            [0.5, 0.2],
        ]) {
            const [u, v] = spot([a, b]);
            p.poly(`${u - 3} ${v}L${u} ${v - 3}L${u + 3} ${v}L${u} ${v + 2}`, [rim], 0);
        }
    }, { ox: -X, oy: -Y })));
    return Object.assign(shells, { x: X, y: Y });
})();
// ----- The shadow of the dive -----
const DIVE_SHADE_DARK = '#0a070d';
const DIVE_SHADE_W = 72; // the half it covers is the half that wounds, plus the wing tips
const DIVE_SHADE_H = 42;
const DIVE_SHADE_SIZES = [0.45, 0.6, 0.75, 0.9, 1];
/** The dragon seen from below: neck, horns, wings and a tail that curls. One for each size, from far to near */
const DIVE_SHADES = DIVE_SHADE_SIZES.map((s) => lazy(() => sculpt(DIVE_SHADE_W * s, DIVE_SHADE_H * s, (p) => {
    const part = (d) => p.poly(d, [DIVE_SHADE_DARK], 0, false);
    const mirrored = (d) => d
        .split('L')
        .map((corner) => corner.split(' ').map(Number))
        .map(([x, y]) => `${DIVE_SHADE_W - x} ${y}`)
        .join('L');
    part('36 14L40 17L40 24L37 30L35 30L32 24L32 17'); // body
    part('34.5 16L34.5 8L37.5 8L37.5 16'); // neck
    part('36 2L39 6L38 10L36 11.5L34 10L33 6'); // head
    for (const d of [
        '34 9L30 5L28.5 1L32 4L35 6.5', // horn
        '33 16L24 8L15 6L4 17L10 16.5L12 23L18 18.5L21 26L26 20L30 25L33 23', // wing
    ]) {
        part(d);
        part(mirrored(d));
    }
    part('34.5 28L37.5 28L38 33L42 36L48 35L52 31L51 37L46 40L39 39L35 35'); // tail
    part('50 33L55 27L54 34'); // its tip
}, { s, ink: null })));
