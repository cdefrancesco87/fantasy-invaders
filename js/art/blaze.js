"use strict";
// The fire that fills the screen, breathed at us by Nyxaroth: wreaths of tongues born in his throat, each one growing over
// the last until it is upon us, then they part from the centre (Claudio, 2026-12-26: preferred to a blaze that only climbs)
const drawInferno = (() => {
    const TONES = ['#4a0c12', '#8e1c14', '#d0421a', '#f47c20', '#ffb12a', '#ffe278'].map(pack);
    const CORE = pack('#fff6ce');
    const INSIDE = 1; // placeholder: here the fire painted before shows through
    const TURN = Math.PI * 2;
    const GAP = 0.5; // between one wreath and the next
    const NARROW = [1, 0.88, 0.7, 0.51, 0.33, 0.16]; // every tone narrower and shorter than the one before
    const SHORT = [1, 0.95, 0.86, 0.73, 0.57, 0.38];
    /** A tongue: pointed root, belly, long tapering tip. [position along, half width] */
    const TONGUE = [-0.6, -0.55, -0.45, -0.3, -0.15, 0, 0.1, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.9, 1].map((v) => [v, 3.3 * ((v + 0.6) / 1.6) ** 0.6 * ((1 - v) / 1.6) ** 1.3]);
    const SPARK = [
        [-1, 0],
        [-0.4, 0.8],
        [0.5, 0.6],
        [2.6, 0.2],
        [0.9, -0.4],
        [-0.3, -0.8],
    ];
    let canvas = null;
    let sheet;
    let ink;
    let wide = 0;
    let mx = 0; // the mouth, in canvas pixels
    let my = 0;
    function prepare() {
        if (canvas && wide === view.width)
            return;
        canvas ??= document.createElement('canvas');
        wide = canvas.width = view.width;
        canvas.height = H;
        sheet = penOf(canvas).createImageData(wide, H);
        ink = new Uint32Array(sheet.data.buffer);
    }
    // Where the sides of the polygon being filled cross each row, from left to right
    const CROSSINGS = 64;
    const cuts = new Float64Array(H * CROSSINGS);
    const crossed = new Uint8Array(H); // how many, row by row
    function cross(y, x) {
        const row = y * CROSSINGS;
        let i = crossed[y];
        if (i === CROSSINGS)
            return;
        for (; i > 0 && cuts[row + i - 1] > x; i--)
            cuts[row + i] = cuts[row + i - 1];
        cuts[row + i] = x;
        crossed[y]++;
    }
    /** Fills a polygon with one tone, row by row */
    function fill(pts, tone) {
        let [first, last] = [H, -1];
        pts.forEach((from, i) => {
            const next = pts[(i + 1) % pts.length];
            const [a, b] = from[1] < next[1] ? [from, next] : [next, from];
            const slope = (b[0] - a[0]) / (b[1] - a[1]);
            for (let y = Math.max(0, Math.ceil(a[1] - 0.5)); y < H && y + 0.5 < b[1]; y++)
                cross(y, a[0] + (y + 0.5 - a[1]) * slope);
            first = Math.min(first, Math.max(0, Math.ceil(a[1] - 0.5)));
            last = Math.max(last, Math.min(H - 1, Math.ceil(b[1])));
        });
        for (let y = first; y <= last; y++) {
            const row = y * CROSSINGS;
            for (let i = 0; i + 1 < crossed[y]; i += 2) {
                const left = clamp(Math.round(cuts[row + i]), 0, wide);
                const right = clamp(Math.round(cuts[row + i + 1]), 0, wide);
                if (right > left)
                    ink.fill(tone, y * wide + left, y * wide + right);
            }
            crossed[y] = 0;
        }
    }
    const wreaths = {};
    /** The tongues of a wreath, each with its own width, length and hook. Kept by number: the same from frame to frame */
    function wreath(k) {
        if (wreaths[k])
            return wreaths[k];
        const random = randomFrom(900 + k * 13);
        const count = 13 + Math.floor(random() * 4);
        let angle = random() * TURN;
        const widths = Array.from({ length: count }, () => 0.65 + random() * 0.8);
        const all = widths.reduce((sum, w) => sum + w, 0);
        wreaths[k] = widths.map((share) => {
            const w = (share / all) * TURN;
            const mid = angle + w / 2;
            angle += w;
            const len = random() < 0.4 ? 0.95 + random() * 0.55 : 0.35 + random() * 0.4;
            const hook = (random() < 0.5 ? -1 : 1) * (0.2 + random() * 0.35);
            return { mid, w, len, hook, beat: random() * TURN };
        });
        return wreaths[k];
    }
    /** A wreath, tongue by tongue, the long ones behind. way -1: they point inward, and the outside is full */
    function tongues(k, r, t, tones, way = 1) {
        const ring = Array.from({ length: 48 }, (_, i) => {
            const a = (i / 48) * TURN;
            return [mx + Math.cos(a) * r, my + Math.sin(a) * r * 1.04];
        });
        if (way > 0)
            fill(ring, tones[Math.min(2, tones.length - 1)]);
        else {
            const far = wide + H;
            const frame = [
                [-far, -far],
                [2 * far, -far],
                [2 * far, 2 * far],
                [-far, 2 * far],
                [-far, -far],
            ];
            fill([...frame, ...ring, ring[0]], INSIDE);
        }
        for (const { mid, w, len, hook, beat } of [...wreath(k)].sort((a, b) => b.len - a.len)) {
            const tall = len * (1 + 0.14 * Math.sin(t * 13 + beat));
            const reach = way > 0 ? tall : -Math.min(0.6, tall * 0.5);
            const spot = (i, v, half, side) => {
                // the S of a flame, running toward the tip; and fire always climbs
                const q = v * SHORT[i];
                const bend = hook * w * Math.abs(q) * Math.sin(q * 4.5 - t * 11 + beat) - Math.cos(mid) * 0.24 * q * q * way;
                const a = mid + bend + side * half * w * 0.6 * NARROW[i];
                const far = r * (1 + reach * q);
                return [mx + Math.cos(a) * far, my + Math.sin(a) * far * 1.04];
            };
            tones.forEach((tone, i) => {
                const there = TONGUE.map(([v, half]) => spot(i, v, half, -1));
                const back = TONGUE.map(([v, half]) => spot(i, v, half, 1)).reverse();
                fill([...there, ...back], tone);
            });
        }
    }
    /** Flames that come loose from the longest tips */
    function sparks(k, r, t) {
        for (const { mid, len, hook, beat } of wreath(k)) {
            if (len <= 1.1)
                continue;
            const v = (t * 1.7 + beat) % 1;
            const a = mid - Math.cos(mid) * 0.3;
            const far = r * (1 + len * 1.05 + v * 0.4);
            const size = r * 0.07 * (1 - v);
            const [x, y] = [mx + Math.cos(a) * far, my + Math.sin(a) * far];
            const [p, q] = [Math.cos(a + hook), Math.sin(a + hook)];
            for (const [part, tone] of [
                [1.5, 1],
                [1, 3],
                [0.5, 5],
            ]) {
                const z = size * part;
                if (z > 0.7)
                    fill(SPARK.map(([d, e]) => [x + (p * d - q * e) * z, y + (q * d + p * e) * z]), TONES[tone]);
            }
        }
    }
    /** x, y: the mouth; t: seconds since it was breathed; parting: since it began to open, 0 before */
    return (x, y, t, parting = 0) => {
        prepare();
        [mx, my] = [x - view.left, y];
        const flow = t < 0.6 ? 7.2 * t : 4.32 + (t - 0.6) * 2.7;
        const full = wide / 2 + 300; // from here on a wreath only covers the screen
        const gap = parting > 0 ? 24 + (440 + wide) * Math.min(1, parting / 0.9) ** 1.8 : 0;
        ink.fill(0);
        for (let k = -1; k * GAP < flow; k++) {
            const r = 7 * Math.exp(flow - k * GAP);
            if (r * 3 < gap)
                break; // by now it is all inside the gap
            if (r > full)
                ink.fill(TONES[3]);
            else {
                tongues(k, r, t, r < 14 ? [TONES[1], TONES[3], TONES[5]] : TONES);
                if (r > 24)
                    sparks(k, r, t);
            }
        }
        if (parting > 0) {
            // tongues licking inward round the gap, drawn apart and used as a stencil
            const behind = ink.slice();
            ink.fill(0);
            tongues(77, gap, t, TONES, -1);
            for (let i = 0; i < ink.length; i++)
                if (ink[i] === INSIDE)
                    ink[i] = behind[i] || TONES[2];
        }
        else if (t > 0.05)
            tongues(55, 5 + 2 * Math.sin(t * 30), t, [CORE]);
        const image = canvas; // prepare has made it
        penOf(image).putImageData(sheet, 0, 0);
        drawSprite(image, view.left, 0);
    };
})();
