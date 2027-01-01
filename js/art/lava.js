"use strict";
// The geyser of lava: it spills over a mound of earth and shoots up to the sky in gobs that chase each other, in a column of
// the same width from the ground up; when the push runs out it gets thinner and thinner until it is gone (Claudio,
// 2026-12-26). Rejected: a pillar with trickles running down, which looked as if it came from above; a stem that frays at
// the top; strands twisted like a rope; glossy lava with bubbles
const drawGeyserArt = (() => {
    const WIDE = 120;
    const MIDDLE = WIDE / 2;
    const ROCK = 15; // height of the mound
    const HALF = 14; // half the width of the column
    const FOOT = 13; // over how much height it widens onto the mound
    const CLIMB = 560; // how fast the gobs rise
    const SIMMER = 70; // and while the lava is only welling up
    const STEP = 9; // between one gob and the next
    const RISE = 0.2; // seconds to reach the sky
    const PULL = 900; // gravity on what is flung out
    const [INK, DARK, BODY, WARM, LIGHT, GLINT] = [
        '#3a0a0e',
        '#9c1f0c',
        '#dc4614',
        '#fb7a1c',
        '#ffb833',
        '#fff3b0',
    ].map(pack);
    const [STONE, STONE_LIGHT, STONE_DARK] = ['#54383c', '#806058', '#2c1a22'].map(pack);
    /** The tones of a drop, from the edge to the core: how wide each one is */
    const LAYERS = [
        [DARK, 1],
        [BODY, 0.84],
        [WARM, 0.62],
        [LIGHT, 0.38],
        [GLINT, 0.15],
    ];
    /** Those of a gob in the column: the dark one sets it apart from the ones behind */
    const GOB = [
        [DARK, 1],
        [WARM, 0.76],
        [LIGHT, 0.45],
        [GLINT, 0.18],
    ];
    // prepare creates them all together, before anything is painted
    let canvas = null;
    let sheet;
    let ink;
    let tall = 0;
    let starts; // the painted stretch of every row: the outline looks only there
    let ends;
    function prepare(floor) {
        if (!canvas) {
            tall = floor + 6;
            canvas = document.createElement('canvas');
            canvas.width = WIDE;
            canvas.height = tall;
            sheet = penOf(canvas).createImageData(WIDE, tall);
            ink = new Uint32Array(sheet.data.buffer);
            starts = new Int16Array(tall);
            ends = new Int16Array(tall);
        }
        ink.fill(0);
        starts.fill(WIDE);
        ends.fill(0);
    }
    function row(y, from, to, tone) {
        if (y < 0 || y >= tall)
            return;
        const [a, b] = [clamp(Math.round(from), 1, WIDE - 1), clamp(Math.round(to), 1, WIDE - 1)];
        if (b <= a)
            return;
        ink.fill(tone, y * WIDE + a, y * WIDE + b);
        if (a < starts[y])
            starts[y] = a;
        if (b > ends[y])
            ends[y] = b;
    }
    function disc(x, y, r, tone, ry = r) {
        for (let at = Math.ceil(y - ry); at <= y + ry; at++) {
            const reach = r * Math.sqrt(Math.max(0, 1 - ((at - y) / ry) ** 2));
            row(at, x - reach, x + reach, tone);
        }
    }
    /** Always the same number for the same gob */
    const chance = (i, salt) => {
        const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
        return v - Math.floor(v);
    };
    // ----- The lava: column and foot are one mass -----
    /** The edge barely ripples. side: -1 left, 1 right */
    const ripple = (u, side) => 0.9 * Math.sin(u * 0.17 + side * 2) + 0.6 * Math.sin(u * 0.071 - side);
    /** How far down the mound the lava reaches, at s from the axis (-1 to 1): a wavy hem */
    const hem = (s, t) => 7 + 3 * Math.sin(s * 5.2 + 0.8) + 1.6 * Math.sin(s * 11 + 2) + Math.sin(t * 8 + s * 3) * 0.5;
    /**
     * top: where it ends; mouth: the rim of the mound; climbed: how far the gobs have come; girth: from 1, the whole width,
     * to 0, gone; spill: from 0 to 1, how much has run over the rim
     */
    function lava({ t, top, mouth, climbed, girth, spill }) {
        const lowest = mouth + 12;
        const cap = Math.min(HALF, mouth - top); // the head of the jet is round
        /** One stretch of a row, in shares of the width, within the edges and above the hem. rim: how much edge to leave */
        function stretch(y, from, to, tone, rim) {
            if (y < Math.max(0, top))
                return;
            const near = clamp((y - mouth + FOOT) / (FOOT + 10), 0, 1); // it opens gently onto the mound
            const wide = HALF * girth * (1 + 0.62 * near ** 2 * (0.4 + 0.6 * spill));
            const dome = y - top < cap ? Math.sqrt(1 - (1 - (y - top) / cap) ** 2) : 1;
            const u = mouth - y - climbed;
            const left = MIDDLE + Math.max(from * wide, (-wide + ripple(u, -1) * girth) * dome + rim);
            const right = MIDDLE + Math.min(to * wide, (wide + ripple(u, 1) * girth) * dome - rim);
            if (y <= mouth)
                return row(y, left, right, tone);
            for (let x = Math.round(left); x < right; x++) {
                const s = (x + 0.5 - MIDDLE) / wide;
                if (y - mouth < hem(s, t) * spill - rim)
                    row(y, x, x + 1, tone);
            }
        }
        for (let y = Math.max(0, Math.ceil(top)); y <= lowest; y++) {
            stretch(y, -1.2, 1.2, DARK, 0);
            stretch(y, -1.2, 1.2, BODY, girth > 0.35 ? 2 : 1);
        }
        const gobs = [];
        for (let i = Math.floor((climbed + 24) / STEP);; i--) {
            const y = lowest + 12 - (climbed + 24 - i * STEP);
            if (y < top - 60)
                break;
            gobs.push({
                x: (chance(i, 2) * 2 - 1) * 0.66,
                y,
                r: 5 + 5 * chance(i, 1),
                long: 26 + 34 * chance(i, 3),
                hot: i % 3 !== 0,
            });
        }
        GOB.forEach(([tone, share], n) => {
            for (const { x, y, r, long, hot } of gobs) {
                if (n > 1 && !hot)
                    continue;
                const [w, tail, head] = [r * share, long * (0.3 + 0.7 * share), y + r * (1 - share)];
                for (let at = Math.ceil(Math.max(head - w, top)); at < Math.min(lowest, head + tail); at++) {
                    const d = at - head;
                    const half = (d < 0 ? Math.sqrt(Math.max(0, w * w - d * d)) : w * (1 - d / tail) ** 0.8) / HALF;
                    stretch(at, x - half, x + half, tone, girth > 0.35 ? 2 : 1);
                }
            }
        });
    }
    // ----- What flies around it -----
    /** A drop, with its tail behind along the way it is going */
    function flung(x, y, vx, vy, r) {
        const speed = Math.hypot(vx, vy) || 1;
        for (const [tone, share] of LAYERS)
            for (let i = 5; i >= 0; i--) {
                const size = r * share * (1 - i * 0.15);
                const back = i * r * 0.55 * (0.4 + 0.6 * share);
                if (size > 0.6)
                    disc(x - (vx / speed) * back, y - (vy / speed) * back, size, tone);
            }
    }
    /**
     * What is flung out goes on in turn: count drops in the air, each for life seconds. start(n) says where the n-th leaves
     * from, how fast and how big it is. until: from then on no more leave
     */
    function fountain(t, count, life, start, until = Infinity) {
        for (let i = 0; i < count; i++) {
            const age = t - (i / count) * life;
            if (age < 0)
                continue;
            const v = age % life;
            if (t - v > until)
                continue;
            const n = i + count * Math.floor(age / life);
            const { x, y, vx, vy, r } = start(n, n % 2 ? 1 : -1);
            flung(MIDDLE + x + vx * v, y + vy * v + (PULL * v * v) / 2, vx, vy + PULL * v, r * (1 - 0.5 * (v / life)));
        }
    }
    /** From the foot, they curve and fall */
    const splashes = (t, mouth, until) => fountain(t, 12, 0.6, (n, side) => ({
        x: side * 12,
        y: mouth,
        vx: side * (25 + 40 * chance(n, 4)),
        vy: -230 - 240 * chance(n, 5),
        r: 1.8 + 2 * chance(n, 6),
    }), until);
    /** They come off the edges and shoot upward */
    function spatter(t, top, mouth, girth) {
        for (let i = 0; i < 14; i++) {
            const age = t * 2.6 - i / 14;
            if (age < 0)
                continue;
            const v = age % 1;
            const n = i + 14 * Math.floor(age);
            const side = chance(n, 1) < 0.5 ? -1 : 1;
            const y = mouth - 20 - (mouth - 40) * chance(n, 2) - 90 * v;
            if (y < top + 10)
                continue;
            const r = (1.6 + 2 * chance(n, 3)) * (1 - 0.5 * v) * girth;
            flung(MIDDLE + side * (HALF * girth + 1 + 13 * v), y, side * 0.35, -1, r);
        }
    }
    // ----- The ground -----
    /** The mound of earth, in a pool of lava. high: how much of it has come out; spill: how much lava has run over it */
    function mound(floor, t, high, spill) {
        const pool = (14 + 15 * spill) * Math.min(1, high / 8);
        for (const [tone, share] of LAYERS.slice(0, 3))
            disc(MIDDLE, floor, pool * share, tone, 4.5 * share);
        for (let y = 0; y <= high; y++) {
            const half = 14 + y * 0.8 + (y % 4 === 1 ? 1 : 0);
            const at = Math.round(floor - high + y);
            row(at, MIDDLE - half, MIDDLE + half, STONE);
            row(at, MIDDLE + half * 0.45, MIDDLE + half, STONE_DARK);
            if (y < 2 || y % 5 === 0)
                row(at, MIDDLE - half + 1, MIDDLE - half * 0.3, STONE_LIGHT);
        }
    }
    /** A crisp dark line all around */
    function outline() {
        const near = (n) => ink[n] && ink[n] !== INK;
        for (let y = 1; y < tall - 1; y++) {
            const from = Math.max(1, Math.min(starts[y - 1], starts[y] - 1, starts[y + 1]));
            const to = Math.min(WIDE - 1, Math.max(ends[y - 1], ends[y] + 1, ends[y + 1]));
            for (let i = y * WIDE + from; i < y * WIDE + to; i++)
                if (!ink[i] && (near(i - 1) || near(i + 1) || near(i - WIDE) || near(i + WIDE)))
                    ink[i] = INK;
        }
    }
    /** The earth swells, the lava wells up, boils and spits higher and higher */
    function wellUp(floor, t, swell) {
        const high = ROCK * Math.min(1, swell * 4);
        const spill = clamp(swell * 1.6 - 0.35, 0, 1);
        mound(floor, t, high, spill);
        if (high < ROCK)
            return;
        const mouth = floor - ROCK;
        const dome = 3 + 9 * swell + Math.sin(t * (14 + 20 * swell)) * 1.5;
        fountain(t, 7, 0.36, (n, side) => ({
            x: side * 6 * chance(n, 11),
            y: mouth - 4,
            vx: side * (12 + 50 * chance(n, 12)),
            vy: -110 - 170 * swell * (0.5 + 0.5 * chance(n, 13)),
            r: 2 + 1.6 * chance(n, 14),
        }));
        lava({ t, top: mouth - dome, mouth, climbed: t * SIMMER, girth: 1, spill });
    }
    /** since: seconds from the burst; sunk: from 0 to 1 while the push runs out */
    function erupt(floor, since, sunk) {
        const girth = 1 - sunk ** 1.2;
        const mouth = floor - ROCK;
        const top = (mouth + 20) * (1 - Math.min(1, since / RISE)) - 20;
        mound(floor, since, ROCK * clamp((1 - sunk) * 3, 0, 1), girth);
        splashes(since, mouth, sunk > 0 ? since - sunk * 0.4 : Infinity);
        spatter(since, top, mouth, girth);
        if (girth > 0.04)
            lava({ t: since, top, mouth, climbed: since * CLIMB, girth, spill: Math.min(1, girth * 1.5) });
    }
    /** swell: from 0 to 1 while it is about to burst; then since and sunk */
    return function (exact, floor, { t, swell = 0, since, sunk = 0 }) {
        prepare(floor);
        if (since === undefined)
            wellUp(floor, t, swell);
        else
            erupt(floor, since, sunk);
        outline();
        const picture = canvas; // prepare has made it
        penOf(picture).putImageData(sheet, 0, 0);
        drawSprite(picture, Math.round(exact) - MIDDLE, 0);
    };
})();
