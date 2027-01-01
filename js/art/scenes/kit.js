"use strict";
// Pieces shared by the scenes: colours, ground, sky, trees, rocks, buildings
//
// The scenes use the same brush as the characters (sculpt). x goes from X0 to X1: the maximum width of the screen.
const SceneKit = (() => {
    const WIDE = MAX_WIDTH;
    const X0 = (W - WIDE) / 2;
    const X1 = X0 + WIDE;
    const OFF = -X0;
    function poly(col, pts) {
        // fill with crisp pixels
        g.fillStyle = col;
        let a = 1e9, b = -1e9;
        for (const p of pts) {
            a = Math.min(a, p[1]);
            b = Math.max(b, p[1]);
        }
        for (let y = Math.floor(a); y <= b; y++) {
            const c = y + 0.5, xs = [];
            for (let i = 0; i < pts.length; i++) {
                const [p, q] = [pts[i], pts[(i + 1) % pts.length]];
                if (p[1] <= c !== q[1] <= c)
                    xs.push(p[0] + ((c - p[1]) * (q[0] - p[0])) / (q[1] - p[1]));
            }
            xs.sort((m, n) => m - n);
            for (let i = 0; i + 1 < xs.length; i += 2) {
                const l = Math.round(xs[i]), r = Math.round(xs[i + 1]);
                if (r > l)
                    g.fillRect(l, y, r - l, 1);
            }
        }
    }
    function disc(col, x, y, rx, ry = rx) {
        g.fillStyle = col;
        for (let j = -ry; j <= ry; j++) {
            const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2)));
            if (w > 0)
                g.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1);
        }
    }
    function line(col, x0, y0, x1, y1, t = 1) {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
        g.fillStyle = col;
        for (let i = 0; i <= n; i++)
            g.fillRect(Math.round(x0 + ((x1 - x0) * i) / (n || 1)), Math.round(y0 + ((y1 - y0) * i) / (n || 1)), t, t);
    }
    const int = (r, a, b) => Math.floor(a + r() * (b - a + 1));
    /** The same moon, always there */
    function moon(c) {
        disc(c[0], 222, 176, 50);
        disc(c[1], 222, 176, 41);
        disc(c[2], 222, 176, 32);
        disc(c[3], 218, 172, 26);
        for (const [a, b, q] of [
            [212, 164, 6],
            [230, 182, 8],
            [216, 190, 4],
            [236, 162, 3],
        ])
            disc(c[2], a, b, q, (q * 0.8) | 0);
    }
    const K = '#1c0f18';
    const dim = (ramp, k, amb) => ramp.map((c) => mix(c, amb, k));
    const T_LEAF = ['#142a20', '#1f4a38', '#2c5f45', '#417a55'];
    const T_BARK = ['#241511', '#3c2018', '#5a3418', '#7a4e2c'];
    const T_STONE = ['#232733', '#3c4252', '#5c6478', '#8490a6'];
    const T_CLAY = ['#33262a', '#4c3a3c', '#66504c', '#836a5e'];
    const T_ROOF = ['#241a2c', '#3a2b42', '#523e58', '#6d5672'];
    const T_ROCK = ['#191626', '#2a263c', '#3d3854', '#565070'];
    const T_GOLD = ['#5a3410', '#a8701c', '#e0b030', '#ffe27a'];
    /** Puts a finished sheet back onto the scene and frees its memory at once: every backdrop uses quite a few */
    function stamp(sheet) {
        g.drawImage(sheet, X0, 0);
        sheet.width = 0;
    }
    /** Called with yield*, because it draws in steps. A layer as wide as the scene, in game coordinates; the outline runs around everything it holds */
    function* layer(fn, ink = K, h = 400, seen = null) {
        const sheet = yield* sculptSlowly(WIDE, h, fn, { ox: OFF, ink });
        yield;
        seen?.(sheet); // whoever needs the shape of the layer: stamp empties the sheet
        stamp(sheet);
        yield;
    }
    const PG = (p, pts, ramp) => p.poly(pts.map((q) => q.join(' ')).join('L'), ramp);
    /** Rectangle; a single colour is painted in bands, so a whole wall does not block a frame */
    function RC(p, x, y, w, h, ramp) {
        const tall = ramp.length === 1 ? 32 : h;
        for (let top = 0; top < h; top += tall) {
            const end = Math.min(h, top + tall);
            PG(p, [
                [x, y + top],
                [x + w, y + top],
                [x + w, y + end],
                [x, y + end],
            ], ramp);
        }
    }
    const mid3 = (r) => [r[1], r[2], r[3]];
    /** Foliage: overlapping balls of leaves, with small commas of light */
    function crown(p, r, cx, cy, rx, ry, n, ramp) {
        const L = [];
        for (let i = 0; i < n; i++) {
            const a = i * 2.4, d = Math.sqrt((i + 0.5) / n);
            L.push([cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry, int(r, 9, 14)]);
        }
        L.sort((a, b) => b[1] - a[1]);
        p.ball(cx, cy, rx * 0.95, ry * 0.95, [ramp[0]]);
        for (const [x, y, q] of L) {
            p.ball(x, y, q * 1.2, q * 0.9, ramp);
            for (let i = 0; i < 3; i++) {
                const a = x + int(r, (-q * 0.7) | 0, (q * 0.4) | 0), b = y + int(r, (-q * 0.4) | 0, (q * 0.3) | 0);
                p.line(a, b, a + 2, b, ramp[3]);
                p.dot(a + 3, b + 1, ramp[3]);
                p.line(a + 3, b + 4, a + 5, b + 4, ramp[1]);
            }
        }
    }
    function shroomP(p, x, y, s = 1, c = ['#4e0b10', '#8e2430', '#cc3c3c', '#e8705a']) {
        p.limb(x, y - 5 * s, 1.4 * s, x, y, 1.7 * s, ['#6e6250', '#a09276', '#cdc0a0']);
        PG(p, [
            [x - 6 * s, y - 5 * s],
            [x - 4 * s, y - 9 * s],
            [x, y - 11 * s],
            [x + 4 * s, y - 9 * s],
            [x + 6 * s, y - 5 * s],
        ], c);
        p.dot(x - 2 * s, y - 8 * s, '#f0e6cc', s > 1 ? 2 : 1);
        p.dot(x + 2 * s, y - 7 * s, '#f0e6cc');
    }
    function blades(p, x, y, h, ramp) {
        for (const [d, k, t] of [
            [-5, 0.6, 1],
            [4, 0.7, 1],
            [-2, 1, 2],
            [2, 0.85, 2],
        ])
            PG(p, [
                [x + d * 0.4 - 1, y],
                [x + d * 1.3, y - h * k],
                [x + d * 0.4 + 2, y],
            ], [ramp[t - 1], ramp[t], ramp[t + 1]]);
    }
    function rock(p, x, y, w, h, ramp) {
        PG(p, [
            [x - w / 2, y],
            [x - w / 2 + 1, y - h * 0.55],
            [x - w * 0.18, y - h],
            [x + w * 0.25, y - h * 0.9],
            [x + w / 2, y - h * 0.4],
            [x + w / 2, y],
        ], ramp);
        if (w > 12)
            p.line(x + w * 0.05, y - h * 0.8, x + w * 0.12, y - h * 0.35, ramp[0]);
    }
    function crateP(p, x, y, s, W) {
        RC(p, x, y - s, s, s, [W[2]]);
        for (let i = 5; i < s; i += 5)
            p.line(x + 2, y - s + i, x + s - 2, y - s + i, W[1]);
        for (let i = 0; i < s - 5; i++)
            p.line(x + 2 + i, y - 3 - i, x + 4 + i, y - 3 - i, W[3]);
        RC(p, x, y - s, s, 3, [W[3]]);
        RC(p, x, y - 3, s, 3, [W[1]]);
        RC(p, x, y - s, 3, s, [W[3]]);
        RC(p, x + s - 3, y - s, 3, s, [W[1]]);
        for (const [a, b] of [
            [1, 1],
            [s - 2, 1],
            [1, s - 2],
            [s - 2, s - 2],
        ])
            p.dot(x + a, y - s + b, '#8490a6');
    }
    function barrelP(p, x, y, W) {
        PG(p, [
            [x - 8, y],
            [x - 11, y - 12],
            [x - 8, y - 24],
            [x + 8, y - 24],
            [x + 11, y - 12],
            [x + 8, y],
        ], W);
        for (const a of [-4, 2])
            p.line(x + a, y - 22, x + a, y - 1, W[1]);
        for (const b of [-20, -6])
            RC(p, x - 10, y + b, 20, 3, ['#323846', '#545e72', '#8490a6']);
    }
    function goldP(p, r, x, y, w) {
        PG(p, [
            [x - w, y],
            [x - w * 0.5, y - w * 0.3],
            [x, y - w * 0.5],
            [x + w * 0.5, y - w * 0.28],
            [x + w, y],
        ], T_GOLD.slice(0, 3));
        for (let i = 0; i < w * 0.9; i++) {
            const a = r() * 2 - 1, h = w * 0.45 * (1 - Math.abs(a)) * r();
            p.line(x + a * w * 0.85, y - 1 - h, x + a * w * 0.85 + 1, y - 1 - h, T_GOLD[2 + Number(i % 4 === 0)]);
        }
        p.ball(x + w * 0.3, y - w * 0.4, 2, 2.4, ['#a8701c', '#ffe27a']);
    }
    function skullP(p, x, y, s, B) {
        p.ball(x, y - 5 * s, 5 * s, 4.4 * s, B);
        PG(p, [
            [x - 3 * s, y - 3 * s],
            [x + 3 * s, y - 3 * s],
            [x + 2 * s, y],
            [x - 2 * s, y],
        ], B);
        p.dot(x - 2 * s, y - 4.5 * s, '#0a060c', 2 * s);
        p.dot(x + 2 * s, y - 4.5 * s, '#0a060c', 2 * s);
        p.dot(x, y - 2 * s, '#0a060c');
    }
    function ribs(p, x, y, s, B) {
        p.limb(x - 22 * s, y - 4 * s, 1.6 * s, x + 20 * s, y - 13 * s, 1.3 * s, B);
        for (let i = 0; i < 6; i++) {
            const a = x - 16 * s + i * 6.4 * s, h = (16 - Math.abs(i - 2.4) * 2) * s;
            p.limb(a, y - 6 * s - i * 1.5 * s, 1.2 * s, a + 5 * s, y - h - i * s, 1.1 * s, B);
            p.limb(a + 5 * s, y - h - i * s, 1.1 * s, a + 8 * s, y, 0.8 * s, B);
        }
        skullP(p, x - 28 * s, y, s * 1.3, B);
    }
    function post(p, x, y0, y1, w, W) {
        RC(p, x - w / 2, y0, w, y1 - y0, W);
        for (let y = y0 + 6; y < y1 - 6; y += 11)
            p.line(x - w * 0.1, y, x - w * 0.1, y + 5, W[1]);
    }
    function webP(p, cx, cy, R, n, c, c2, a0 = 0, a1 = 6.283) {
        const at2 = (a, d) => [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
        for (let i = 0; i <= n; i++) {
            const a = a0 + ((a1 - a0) * i) / n;
            p.line(cx, cy, ...at2(a, R), c);
        }
        for (let k = 1; k <= 4; k++)
            for (let i = 0; i < n; i++) {
                const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, d = (R * k) / 4.4, m = at2((a + b) / 2, d * 0.84);
                p.line(...at2(a, d), ...m, c2);
                p.line(...m, ...at2(b, d), c2);
            }
    }
    /** Ground: flat tones in patches, no noise */
    function patches(r, col, n, y0, y1, w0, w1) {
        for (let i = 0; i < n; i++) {
            const x = int(r, X0, X1), y = int(r, y0, y1), w = int(r, w0, w1);
            box(col, x, y, w, 2);
            box(col, x + 3, y - 1, w - 7, 1);
            box(col, x + 4, y + 2, w - 10, 1);
        }
    }
    function tick(r, col, n, y0, y1) {
        for (let i = 0; i < n; i++) {
            const x = int(r, X0, X1), y = int(r, y0, y1);
            box(col, x, y, 1, 2);
            box(col, x + 2, y - 1, 1, 3);
            box(col, x + 4, y, 1, 2);
        }
    }
    /** The path of the whole journey; this one with yield* too */
    function* trail(r, c, ink = K) {
        for (let x = X0; x < X1; x++) {
            const y = Math.round(Math.sin(x / 23) * 2 + Math.sin(x / 7.3)); // the edge wobbles
            box(ink, x, y + 359, 1, 30);
            box(c[1], x, y + 360, 1, 28);
            box(c[2], x, y + 363, 1, 20);
        }
        patches(r, c[1], 46, 366, 380, 10, 26);
        patches(r, c[3], 26, 365, 380, 6, 16);
        yield* layer((p) => {
            for (let i = 0; i < 40; i++) {
                const x = int(r, X0, X1), y = int(r, 366, 384);
                p.ball(x, y, int(r, 2, 4), int(r, 2, 2.4), mid3(c.slice(1)));
            }
        }, ink);
    }
    function cloud(c, x, y, s) {
        for (const [a, b, q] of [
            [-20, 2, 8],
            [-9, -3, 11],
            [5, -5, 13],
            [18, 1, 9],
        ])
            disc(c, x + a * s, y + b * s, (q * s * 1.3) | 0, (q * s * 0.55) | 0);
        box(c, (x - 32 * s) | 0, (y + 3 * s) | 0, (62 * s) | 0, 3);
    }
    function pine(col, lit, x, base, h) {
        for (let y = 0; y < h; y++) {
            const s = h > 50 ? 11 : 8, w = Math.round(1 + y * 0.26 * (0.5 + 0.5 * ((y % s) / s)));
            box(col, x - w, base - h + y, w * 2, 1);
            if (lit && y % s > s - 4)
                box(lit, x - w, base - h + y, Math.max(1, (w * 0.6) | 0), 1);
        }
    }
    function nightSky(r, c) {
        box(c[0], X0, 0, WIDE, 400);
        box(c[1], X0, 84, WIDE, 316);
        box(c[2], X0, 160, WIDE, 240);
        box(c[3], X0, 226, WIDE, 174);
        for (let i = 0; i < 110; i++) {
            const x = int(r, X0, X1), y = int(r, 6, 170);
            box(c[5], x, y, 1, 1);
            if (i % 9 === 0) {
                box(c[4], x - 1, y, 3, 1);
                box(c[4], x, y - 1, 1, 3);
            }
        }
    }
    /** Wall of faceted boulders */
    function boulders(p, r, ramp, y0, y1, s, skip) {
        for (let y = y0, j = 0; y < y1; y += s * 0.62, j++)
            for (let x = X0 - s + (j % 2) * s * 0.6; x < X1 + s; x += s * 1.15) {
                const a = x + int(r, -5, 5), b = y + int(r, -4, 4), w = s * (0.62 + r() * 0.22), h = s * (0.4 + r() * 0.16);
                if (skip && skip(a, b))
                    continue;
                PG(p, [
                    [a - w, b],
                    [a - w * 0.6, b - h * 0.9],
                    [a + w * 0.2, b - h * 1.1],
                    [a + w * 0.85, b - h * 0.4],
                    [a + w, b + h * 0.4],
                    [a + w * 0.4, b + h],
                    [a - w * 0.5, b + h * 0.9],
                ], ramp);
                p.line(a - w * 0.2, b - h * 0.3, a + w * 0.1, b + h * 0.2, ramp[0]);
            }
    }
    function teeth(p, r, ramp, lo, hi, extra) {
        for (let x = X0; x < X1; x += int(r, 13, 22)) {
            const sd = Math.min(1, Math.abs(x - 160) / 170), w = int(r, 6, 10), h = int(r, lo, hi) + sd * int(r, 8, extra);
            PG(p, [
                [x - w, -2],
                [x + w, -2],
                [x + w * 0.5, h * 0.45],
                [x + 1, h],
                [x - 1, h],
                [x - w * 0.6, h * 0.4],
            ], ramp);
            p.line(x - w * 0.5, h * 0.25, x + w * 0.4, h * 0.28, ramp[0]);
            p.line(x - w * 0.3, h * 0.5, x + w * 0.3, h * 0.53, ramp[0]);
        }
    }
    function pillar(p, r, x, w, ramp) {
        PG(p, [
            [x - w * 1.3, -2],
            [x + w * 1.3, -2],
            [x + w * 0.8, 60],
            [x + w * 0.56, 150],
            [x + w * 0.7, 240],
            [x + w * 1.25, 322],
            [x - w * 1.25, 322],
            [x - w * 0.7, 240],
            [x - w * 0.56, 150],
            [x - w * 0.8, 60],
        ], [ramp[1], ramp[2], ramp[2]]);
        for (let y = 6; y < 312; y += int(r, 16, 26)) {
            const k = 0.55 + 0.55 * (Math.abs(y - 155) / 155) ** 2;
            PG(p, [
                [x - w * k, y],
                [x - w * k * 0.2, y - 5],
                [x + w * k * 0.5, y - 1],
                [x + w * k * 0.2, y + 9],
                [x - w * k * 0.6, y + 11],
            ], ramp);
            p.line(x + w * k * 0.2, y + 10, x + w * k * 0.8, y + 7, ramp[0]);
        }
    }
    function stalag(p, x, y, w, h, ramp) {
        PG(p, [
            [x - w, y],
            [x - w * 0.5, y - h * 0.45],
            [x - 1, y - h],
            [x + 1, y - h],
            [x + w * 0.6, y - h * 0.4],
            [x + w, y],
        ], ramp);
        p.line(x - w * 0.4, y - h * 0.3, x + w * 0.5, y - h * 0.26, ramp[0]);
    }
    function crystal(p, x, y, s, C) {
        for (const [a, h, w] of [
            [-7, 0.6, 3],
            [7, 0.7, 3],
            [0, 1.1, 4],
        ])
            PG(p, [
                [x + a * s * 0.5 - w * s * 0.5, y],
                [x + a * s - w * s * 0.6, y - 14 * h * s],
                [x + a * s * 1.2, y - 20 * h * s],
                [x + a * s + w * s * 0.7, y - 14 * h * s],
                [x + a * s * 0.5 + w * s * 0.6, y],
            ], C);
    }
    function caveFloor(r, c) {
        box(c[0], X0, 304, WIDE, 96);
        box(K, X0, 303, WIDE, 2);
        box(c[1], X0, 318, WIDE, 82);
        patches(r, c[2], 70, 322, 356, 18, 46);
        patches(r, c[0], 60, 320, 356, 14, 40);
    }
    /** An ashlar wall: staggered courses, with the line of light over the blocks. c: [shadow, base, light] */
    function ashlar(p, r, x0, x1, y0, y1, c) {
        PG(p, [
            [x0, y1],
            [x0, y0],
            [x1, y0],
            [x1, y1],
        ], [c[1]]);
        for (let y = y0, j = 0; y < y1; y += 12, j++) {
            p.line(x0, y, x1, y, c[0]);
            for (let x = x0 - (j % 2) * 13; x < x1; x += 26) {
                if (x > x0)
                    p.line(x, y, x, Math.min(y1, y + 11), c[0]);
                if (x > x0 && x + 8 < x1 && r() < 0.6)
                    p.line(x + 2, y + 1, x + Math.min(x1 - x, int(r, 8, 20)), y + 1, c[2]);
            }
        }
    }
    /** Banded rock in overlapping layers, with the lit edge */
    function strata(p, r, faces, lit, y0 = -8, y1 = 304, step = 30) {
        for (let y = y0; y < y1; y += step)
            for (let x = X0 - int(r, 10, 60); x < X1;) {
                const w = int(r, 38, 96), top = y + int(r, -7, 7), edge = [
                    [x, top + 6],
                    [x + w * 0.18, top],
                    [x + w * 0.6, top + int(r, -3, 4)],
                    [x + w, top + 9],
                ];
                PG(p, [...edge, [x + w - 4, top + step], [x + w * 0.5, top + step + 5], [x + 5, top + step + 1]], [faces[int(r, 0, faces.length - 1)]]);
                for (let i = 0; i < 3; i++)
                    p.line(edge[i][0], edge[i][1] + 1, edge[i + 1][0], edge[i + 1][1] + 1, lit, 2);
                x += w + int(r, 1, 4);
            }
    }
    /** A farmhouse on fire: stone walls, the gable half collapsed, the roof beams bare */
    function ruin(p, x, base, s) {
        const wall = ['#17121c', '#2a2230', '#3d3240', '#5a4650'], beam = ['#0e0a10', '#1c141a', '#2e2026'], P = (pts, col = wall) => PG(p, pts.map(([a, b]) => [x + a * s, base + b * s]), col), L = (a, b, c, d, col, t = 1) => p.line(x + a * s, base + b * s, x + c * s, base + d * s, col, t);
        // the chimney, still standing
        P([
            [13, -20],
            [13, -46],
            [15, -46],
            [15, -49],
            [20, -49],
            [20, -46],
            [22, -46],
            [22, -20],
        ]);
        // left wall with the broken gable, and long wall
        P([
            [-26, 0],
            [-26, -24],
            [-20, -32],
            [-16, -28],
            [-13, -37],
            [-9, -31],
            [-8, -22],
            [-8, 0],
        ]);
        P([
            [-8, 0],
            [-8, -20],
            [-2, -18],
            [3, -23],
            [9, -17],
            [14, -22],
            [26, -23],
            [26, 0],
        ]);
        for (let y = -5; y > -20; y -= 5) {
            L(-25, y, 25, y, wall[1]);
            for (let a = -22 + ((y / 5) % 2) * 4; a < 24; a += 9)
                L(a, y, a, y + 4, wall[1]);
        }
        // roof beams, blackened, with the embers
        for (const [a, b, c, d] of [
            [-24, -27, -1, -46],
            [-1, -46, 25, -24],
            [-13, -36, 11, -35],
            [-1, -46, -2, -20],
            [8, -39, 9, -21],
            [-28, -23, -20, -30],
        ]) {
            L(a, b, c, d, beam[0], 3);
            L(a, b - 1, c, d - 1, beam[2]);
        }
        for (const [a, b] of [
            [-8, -40],
            [6, -42],
            [2, -35],
            [18, -30],
        ])
            p.dot(x + a * s, base + b * s, '#ff8a2a', 2);
        // windows and door open on the blaze
        for (const [a, w, h, y] of [
            [-21, 8, 11, -20],
            [4, 8, 10, -16],
            [16, 6, 8, -15],
        ]) {
            P([
                [a - 1, y + h + 1],
                [a - 1, y + 2],
                [a + w / 2, y - 2],
                [a + w + 1, y + 2],
                [a + w + 1, y + h + 1],
            ], beam);
            P([
                [a, y + h],
                [a, y + 3],
                [a + w / 2, y],
                [a + w, y + 3],
                [a + w, y + h],
            ], ['#a8301a']);
            P([
                [a + 1, y + h],
                [a + w * 0.3, y + 4],
                [a + w * 0.5, y + h - 4],
                [a + w * 0.72, y + 3],
                [a + w - 1, y + h],
            ], ['#ff8a1e']);
            P([
                [a + 2, y + h],
                [a + w * 0.45, y + h - 5],
                [a + w - 2, y + h],
            ], ['#ffd84a']);
            L(a + w / 2, y + 1, a + w / 2, y + h, beam[0]);
        }
        P([
            [-3, 0],
            [-3, -11],
            [0, -14],
            [3, -11],
            [3, 0],
        ], ['#ff7a1a']);
        P([
            [-1, 0],
            [0, -8],
            [2, 0],
        ], ['#ffd84a']);
        for (const [a, w] of [
            [-28, 9],
            [-10, 6],
            [15, 12],
        ])
            P([
                [a, 1],
                [a + 2, -3],
                [a + w * 0.6, -5],
                [a + w, 1],
            ]);
    }
    /** Whoever moves at x, reaching that far to each side, is not on this screen: nothing to draw */
    const outOfView = (x, reach) => x + reach < view.left - 30 || x - reach > view.right + 30;
    /** A tongue of fire: drop-shaped, with the whipping tip, in three tones and the dark edge */
    function flame(T, x, base, w, h, seed) {
        if (outOfView(x, w * 3 + 4))
            return;
        const tall = Math.round(h * (0.82 + 0.18 * Math.sin(T / 130 + seed * 3)));
        for (const [col, kw, kh, grow] of [
            ['#5a1410', 1, 1, 1],
            ['#d8381a', 1, 1, 0],
            ['#ff8a1e', 0.66, 0.74, 0],
            ['#ffd84a', 0.34, 0.46, 0],
        ]) {
            const top = Math.round(tall * kh);
            for (let i = -grow; i < top + grow; i++) {
                const k = Math.max(0, i) / top, half = Math.max(0, w * kw * (1 - k) ** 0.8 * (0.75 + 0.5 * Math.sin(Math.min(1, k * 2.4) * 1.6))) + grow, cx = x + Math.sin(k * 4.2 - T / 150 + seed) * k * w * 0.8;
                box(col, Math.round(cx - half), base - i, Math.max(1, Math.round(half * 2)), 1);
            }
        }
    }
    /** Repeats the central scene across the whole width: step 380, so the frames at -30 and 350 line up */
    const rep = (fn) => [0, -380, 380, -760, 760].forEach(fn);
    const T_ASH = ['#181216', '#2c2228', '#44343a', '#5e4a50'];
    const T_BONE = ['#3c3328', '#6e6250', '#a09276', '#cdc0a0'];
    const T_IRON = ['#181a22', '#323846', '#545e72', '#8490a6'];
    const T_RED = ['#360a14', '#5e1622', '#8e2430', '#b03a40'];
    function blocks(p, r, c, y0, y1, bw = 30, bh = 14) {
        RC(p, X0, y0, WIDE, y1 - y0, [c[1]]);
        const lo = mix(c[1], c[0], 0.45), hi = mix(c[1], c[2], 0.35);
        for (let y = y0, j = 0; y < y1; y += bh, j++)
            for (let x = X0 - ((j % 2) * bw) / 2; x < X1; x += bw) {
                const q = int(r, 0, 9), h = Math.min(bh - 1, y1 - y);
                if (q < 2)
                    RC(p, x, y, bw - 1, h, [hi]);
                else if (q < 4)
                    RC(p, x, y, bw - 1, h, [lo]);
                if (q % 3 !== 1) {
                    p.line(x, y + h, x + bw - 2, y + h, c[0]);
                    p.line(x + bw - 1, y, x + bw - 1, y + h, c[0]);
                }
            }
    }
    /** Walkway at the height of the boss's feet */
    function ledge(p, y, c, step = 28) {
        RC(p, X0, y, WIDE, 6, c);
        RC(p, X0, y + 6, WIDE, 7, c);
        for (let x = X0; x < X1; x += 24) {
            p.line(x, y + 1, x, y + 5, c[0]);
            p.line(x + 11, y + 7, x + 11, y + 12, c[0]);
        }
        for (let x = X0 + 6; x < X1; x += step)
            PG(p, [
                [x, y + 13],
                [x + 11, y + 13],
                [x + 8, y + 24],
                [x + 3, y + 24],
            ], c);
    }
    function slab(r, c) {
        box(c[1], X0, 308, WIDE, 92);
        let y = 310, h = 8;
        while (y < 400) {
            for (let x = X0 - int(r, 0, 20); x < X1;) {
                const w = h * 3 + int(r, -2, 4), q = int(r, 0, 5);
                box(q === 0 ? mix(c[1], c[2], 0.5) : q === 1 ? mix(c[1], c[0], 0.5) : c[1], x, y, w - 1, h - 1);
                box(mix(c[1], c[2], 0.6), x + 1, y, w - 4, 1);
                box(c[0], x + w - 1, y, 1, h);
                x += w;
            }
            box(c[0], X0, y + h - 1, WIDE, 1);
            y += h;
            h += 2;
        }
        box(K, X0, 307, WIDE, 2);
    }
    /** Open-air ground */
    function field(r, c, tk) {
        box(c[0], X0, 306, WIDE, 94);
        box(c[2], X0, 306, WIDE, 2);
        box(c[1], X0, 318, WIDE, 82);
        patches(r, c[2], 60, 322, 356, 18, 46);
        patches(r, c[0], 46, 322, 356, 14, 38);
        if (tk)
            tick(r, tk, 100, 324, 357);
    }
    function column(p, x, y0, y1, w, c) {
        RC(p, x - w / 2, y0, w, y1 - y0, c);
        for (const a of [-0.22, 0.05])
            p.line(x + w * a, y0 + 12, x + w * a, y1 - 12, c[1]);
        for (const [y, h, e] of [
            [y0, 8, 5],
            [y0 + 8, 4, 2],
            [y1 - 10, 10, 6],
            [y1 - 14, 4, 3],
        ])
            RC(p, x - w / 2 - e, y, w + e * 2, h, c);
    }
    function arcP(x, y, q, b, n = 10) {
        return [
            [x - q, b],
            [x - q, y],
        ].concat([...Array(n - 1)].map((_, i) => {
            const a = Math.PI * (1 + (i + 1) / n);
            return [x + Math.cos(a) * q, y + Math.sin(a) * q * 1.25];
        }), [
            [x + q, y],
            [x + q, b],
        ]);
    }
    function bareP(p, r, x, b, w, h, c) {
        PG(p, [
            [x - w * 0.35, b - h],
            [x + w * 0.35, b - h],
            [x + w * 0.5, b - 18],
            [x + w, b + 2],
            [x - w, b + 2],
            [x - w * 0.5, b - 18],
        ], c);
        for (let i = 0; i < 6; i++) {
            const s = i % 2 ? 1 : -1, y = b - h + 4 + i * h * 0.11, l = w * (1.3 + (i % 3) * 0.5), ex = x + s * l, ey = y - 14 - i * 3;
            p.limb(x, y + 8, w * 0.2, ex, ey, 1.4, c);
            p.limb(ex, ey, 1.3, ex + s * 8, ey - 14, 0.6, c);
            p.limb((x + ex) / 2, (y + 8 + ey) / 2, 1.2, (x + ex) / 2 + s * 4, ey - 10, 0.6, c);
        }
        for (let y = b - h + 12; y < b - 20; y += 16)
            p.line(x - w * 0.1, y, x - w * 0.1, y + 8, c[1]);
    }
    function tomb(p, x, y, s, c, k) {
        if (k % 3 === 0) {
            PG(p, [
                [x - 7 * s, y],
                [x - 7 * s, y - 14 * s],
                [x - 4 * s, y - 19 * s],
                [x + 4 * s, y - 19 * s],
                [x + 7 * s, y - 14 * s],
                [x + 7 * s, y],
            ], c);
            p.line(x - 3 * s, y - 12 * s, x + 3 * s, y - 12 * s, c[0]);
            p.line(x - 3 * s, y - 8 * s, x + 2 * s, y - 8 * s, c[0]);
        }
        else if (k % 3 === 1) {
            RC(p, x - 2 * s, y - 24 * s, 4 * s, 24 * s, c);
            RC(p, x - 8 * s, y - 18 * s, 16 * s, 4 * s, c);
        }
        else {
            PG(p, [
                [x - 8 * s, y],
                [x - 6 * s, y - 17 * s],
                [x + 1 * s, y - 20 * s],
                [x + 9 * s, y - 15 * s],
                [x + 7 * s, y],
            ], c);
            p.line(x - 1 * s, y - 18 * s, x + 2 * s, y - 9 * s, c[0]);
            skullP(p, x, y - 5 * s, 0.7 * s, [c[1], c[2], c[3]]);
        }
    }
    return {
        outOfView,
        WIDE,
        X0,
        X1,
        OFF,
        poly,
        disc,
        line,
        int,
        moon,
        K,
        dim,
        T_LEAF,
        T_BARK,
        T_STONE,
        T_CLAY,
        T_ROOF,
        T_ROCK,
        T_GOLD,
        layer,
        stamp,
        PG,
        RC,
        mid3,
        crown,
        shroomP,
        blades,
        rock,
        crateP,
        barrelP,
        goldP,
        skullP,
        ribs,
        post,
        webP,
        patches,
        tick,
        trail,
        cloud,
        pine,
        nightSky,
        boulders,
        teeth,
        pillar,
        stalag,
        crystal,
        caveFloor,
        ruin,
        flame,
        ashlar,
        strata,
        rep,
        T_ASH,
        T_BONE,
        T_IRON,
        T_RED,
        blocks,
        ledge,
        slab,
        field,
        column,
        arcP,
        bareP,
        tomb,
    };
})();
