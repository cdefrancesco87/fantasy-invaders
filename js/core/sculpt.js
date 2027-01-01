"use strict";
// A pixel-by-pixel painter, in the style of 16-bit Japanese role-playing games: flat tones (base, shadow at the bottom
// right, light at the top left), dark lines between the parts and a crisp outline. No gradients.
/** '#rrggbb' as a canvas pixel, a single number; no colour is 0, transparent */
const packed = new Map();
function pack(hex) {
    if (!hex)
        return 0;
    let value = packed.get(hex);
    if (value === undefined) {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
        value = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
        packed.set(hex, value);
    }
    return value;
}
/** The easel: p, the pen you draw with, and the steps to turn it into a canvas */
function easel(w, h, { s = 1, ox = 0, oy = 0, ink = '#1c0f18' } = {}) {
    const width = Math.round(w);
    const height = Math.round(h);
    const cells = new Uint32Array(width * height);
    // marks[i] === mark: pixel i belongs to the part being painted
    const marks = new Uint32Array(width * height);
    let mark = 0;
    let flip = null; // mirror axis, in design coordinates
    const X = (x) => ox + (flip === null ? x : 2 * flip - x) * s;
    const Y = (y) => oy + y * s;
    const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
    /** test(px, py) says whether the pixel is inside the part */
    function paint(bounds, ramp, test, seam) {
        const hits = [];
        mark++;
        const [x0, y0, x1, y1] = bounds;
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(height - 1, Math.ceil(y1)); y++) {
            for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(width - 1, Math.ceil(x1)); x++) {
                if (!test(x + 0.5, y + 0.5))
                    continue;
                marks[y * width + x] = mark;
                hits.push(y * width + x);
            }
        }
        const base = Math.floor(ramp.length / 2);
        const step = Math.max(1, Math.round(Math.min(x1 - x0, y1 - y0) * 0.16));
        const has = (x, y) => x >= 0 && x < width && marks[y * width + x] === mark;
        const other = (i) => cells[i] && marks[i] !== mark;
        const tones = ramp.map(pack);
        for (const i of hits) {
            const x = i % width;
            const y = (i / width) | 0;
            let tone = base;
            if (!has(x + step, y + step))
                tone = base - 1;
            else if (step > 1 && !has(x - step, y - step))
                tone = base + 1;
            // The edge that rests on another part becomes a separation line
            const edge = seam && (other(i - 1) || other(i + 1) || other(i - width) || other(i + width));
            cells[i] = tones[clamp(edge ? 0 : tone, 0, ramp.length - 1)];
        }
    }
    const p = {
        /** Ellipse */
        ball(x, y, rx, ry, ramp, seam = true) {
            const [cx, cy, a, b] = [X(x), Y(y), Math.max(0.6, rx * s), Math.max(0.6, ry * s)];
            paint([cx - a, cy - b, cx + a, cy + b], ramp, (px, py) => ((px - cx) / a) ** 2 + ((py - cy) / b) ** 2 <= 1, seam);
        },
        /** Limb that tapers from r1 to r2 */
        limb(x1, y1, r1, x2, y2, r2, ramp, seam = true) {
            const [ax, ay, bx, by] = [X(x1), Y(y1), X(x2), Y(y2)];
            const [ra, rb] = [Math.max(0.55, r1 * s), Math.max(0.55, r2 * s)];
            const r = Math.max(ra, rb);
            const len = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
            paint([Math.min(ax, bx) - r, Math.min(ay, by) - r, Math.max(ax, bx) + r, Math.max(ay, by) + r], ramp, (px, py) => {
                const t = clamp(((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / len, 0, 1);
                return Math.hypot(px - ax - (bx - ax) * t, py - ay - (by - ay) * t) <= ra + (rb - ra) * t;
            }, seam);
        },
        /** Polygon */
        poly(points, ramp, _tone = 0, seam = true) {
            const v = points
                .split('L')
                .map((q) => q.trim().split(/\s+/).map(Number))
                .map(([x, y]) => [X(x), Y(y)]);
            const xs = v.map((q) => q[0]);
            const ys = v.map((q) => q[1]);
            let row = null;
            let cuts = []; // where the sides cut the row
            paint([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], ramp, (px, py) => {
                if (py !== row) {
                    row = py;
                    cuts = [];
                    for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
                        const [xi, yi] = v[i];
                        const [xj, yj] = v[j];
                        if (yi > py !== yj > py)
                            cuts.push(((xj - xi) * (py - yi)) / (yj - yi) + xi);
                    }
                }
                let within = false;
                for (const cut of cuts)
                    if (px < cut)
                        within = !within;
                return within;
            }, seam);
        },
        /** Hand drawing: one line of text per row of pixels, one letter per colour, '.' transparent */
        map(x, y, rows, colors) {
            rows.forEach((row, j) => [...row].forEach((c, i) => c !== '.' && p.dot(x + i, y + j, colors[c])));
        },
        /** Crisp stroke of a single colour */
        line(x1, y1, x2, y2, color, thick = 1) {
            const [ax, ay, bx, by] = [X(x1), Y(y1), X(x2), Y(y2)];
            const steps = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) * 2 + 1;
            const size = Math.max(1, Math.round(thick * s));
            const tone = pack(color);
            for (let i = 0; i <= steps; i++) {
                const x = Math.floor(ax + ((bx - ax) * i) / steps - (size - 1) / 2);
                const y = Math.floor(ay + ((by - ay) * i) / steps - (size - 1) / 2);
                for (let dy = 0; dy < size; dy++)
                    for (let dx = 0; dx < size; dx++)
                        if (inside(x + dx, y + dy))
                            cells[(y + dy) * width + x + dx] = tone;
            }
        },
        /** Dot: eyes, studs, sparks */
        dot(x, y, color, size = 1) {
            const n = Math.max(1, Math.round(size * s));
            // mirrored, a column of pixels falls to the left of its reflection, not to the right
            const left = Math.floor(X(x) - (n - 1) / 2) - (flip === null ? 0 : n);
            const top = Math.floor(Y(y) - (n - 1) / 2);
            const tone = pack(color);
            for (let dy = 0; dy < n; dy++)
                for (let dx = 0; dx < n; dx++)
                    if (inside(left + dx, top + dy))
                        cells[(top + dy) * width + left + dx] = tone;
        },
        /** Draws fn and its reflection across the vertical x = axis */
        mirror(axis, fn) {
            fn(1);
            flip = axis;
            fn(-1);
            flip = null;
        },
        /** Draws fn reflected across x = axis */
        flipped(axis, fn) {
            flip = axis;
            fn();
            flip = null;
        },
    };
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = penOf(canvas);
    const image = ctx.createImageData(width, height);
    const pixels = new Uint32Array(image.data.buffer);
    const edge = pack(ink);
    const solid = (x, y) => inside(x, y) && cells[y * width + x];
    /** A row of pixels, with the outline around what is painted */
    function outline(y) {
        for (let x = 0; x < width; x++) {
            const color = cells[y * width + x];
            pixels[y * width + x] =
                !color && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) ? edge : color;
        }
    }
    function finish() {
        ctx.putImageData(image, 0, 0);
        return canvas;
    }
    return { p, height, outline, finish };
}
/**
 * draw(p) uses design coordinates, brought to pixels with scale s and origin (ox, oy).
 * ink: outline colour.
 */
function sculpt(w, h, draw, options) {
    const { p, height, outline, finish } = easel(w, h, options);
    draw(p);
    for (let y = 0; y < height; y++)
        outline(y);
    return finish();
}
const STEP_MS = 5; // how long a step may last: less than a frame, even at 120 Hz
/** Like sculpt, but it stops (yield) every few milliseconds: for big drawings, to be done while the game goes on */
function* sculptSlowly(w, h, draw, options) {
    const { p, height, outline, finish } = easel(w, h, options);
    // First the strokes are noted down, which is cheap; then they are painted at leisure
    const strokes = [];
    let axis = null;
    const reflect = (at, fn) => {
        axis = at;
        fn();
        axis = null;
    };
    const note = (stroke) => (...args) => {
        const at = axis;
        strokes.push(at === null ? () => stroke(...args) : () => p.flipped(at, () => stroke(...args)));
    };
    const notes = {
        ball: note(p.ball),
        limb: note(p.limb),
        poly: note(p.poly),
        map: note(p.map),
        line: note(p.line),
        dot: note(p.dot),
        mirror(at, fn) {
            fn(1);
            reflect(at, () => fn(-1));
        },
        flipped: reflect,
    };
    draw(notes);
    for (let y = 0; y < height; y++)
        strokes.push(() => outline(y));
    yield;
    let start = performance.now();
    for (const stroke of strokes) {
        stroke();
        if (performance.now() - start < STEP_MS)
            continue;
        yield;
        start = performance.now();
    }
    return finish();
}
