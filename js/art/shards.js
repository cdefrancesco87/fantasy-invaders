"use strict";
// Things that go to pieces: a drawing cracks from where it is hit, breaks into shards, and the shards crumble into grains
// (Claudio, 2026-12-26: nothing may fall whole or split in two)
const shatterArt = (() => {
    const pixelsOf = (image) => new Uint32Array(penOf(image).getImageData(0, 0, image.width, image.height).data.buffer);
    const hexOf = (value) => `#${[0, 8, 16].map((shift) => ((value >> shift) & 255).toString(16).padStart(2, '0')).join('')}`;
    /** The filled squares that image has and without does not */
    function cellsBetween(image, without, grain) {
        const full = pixelsOf(image);
        const bare = without ? pixelsOf(without) : null;
        const cells = [];
        for (let y = 0; y < image.height; y += grain)
            for (let x = 0; x < image.width; x += grain) {
                const i = y * image.width + x;
                if (full[i] && full[i] !== bare?.[i])
                    cells.push({ x, y, color: hexOf(full[i]) });
            }
        return cells;
    }
    /** Well-spaced seeds: the shards come out of similar size */
    function scatter(cells, count, random) {
        const seeds = [];
        while (seeds.length < count) {
            let far = cells[0];
            let most = -1;
            for (let i = 0; i < 14; i++) {
                const cell = cells[Math.floor(random() * cells.length)];
                const room = Math.min(1e9, ...seeds.map((seed) => Math.hypot(cell.x - seed.x, cell.y - seed.y)));
                if (room > most)
                    [far, most] = [cell, room];
            }
            seeds.push(far);
        }
        return seeds;
    }
    /**
     * hitX, hitY: where the blow lands, in pixels of the drawing; size: pixels of each shard; grain: side of each square.
     * Returns { cracks, shards, reach }: the cracks with their distance from the blow, and the shards with their squares.
     */
    return ({ image, without = null, hitX, hitY, seed, size = 95, grain = 1, edge = '#1b1a26', }) => {
        const random = randomFrom(seed);
        const cells = cellsBetween(image, without, grain);
        const seeds = scatter(cells, Math.max(3, Math.round((cells.length * grain * grain) / size)), random);
        const owner = new Map();
        const at = (x, y) => owner.get(y * image.width + x);
        for (const { x, y } of cells) {
            let best = 1e9;
            let mine = 0;
            seeds.forEach((s, k) => {
                const far = Math.hypot(x - s.x, (y - s.y) * 1.25) + 0.5 * Math.sin(x * 0.7 + k * 2); // jagged borders
                if (far < best)
                    [best, mine] = [far, k];
            });
            owner.set(y * image.width + x, mine);
        }
        const shards = seeds.map(({ x, y }) => ({
            x,
            y,
            cells: [],
            wait: random() * 0.12 + 0.004 * Math.hypot(x - hitX, y - hitY),
            vx: (x - hitX) * 1.5 + (random() - 0.5) * 50,
            vy: -25 - random() * 55,
            spin: 1 + random() * 2.5,
        }));
        const cracks = [];
        for (const { x, y, color } of cells) {
            const k = at(x, y); // every cell has its shard
            const rim = [at(x + grain, y), at(x, y + grain)].some((other) => other !== undefined && other !== k);
            if (rim)
                cracks.push({ x, y, far: Math.hypot(x - hitX, y - hitY) });
            shards[k].cells.push({
                dx: x - shards[k].x,
                dy: y - shards[k].y,
                color: rim ? edge : color,
                off: 0.4 + random() * 0.7, // when it comes loose from its shard
                drift: (random() - 0.5) * 34,
                luck: random(),
            });
        }
        return { cracks, shards, grain, reach: Math.max(...cracks.map(({ far }) => far)) };
    };
})();
const GRAIN_TIME = 0.45; // how long a loose grain can be seen
/** t: seconds since the blow; spot(shard, v): where a shard is v seconds after it came off; dust: the tones of the loose grains */
function drawShards({ shards, grain }, t, spot, dust) {
    pixelSheet.open();
    for (const shard of shards) {
        const v = t - shard.wait;
        const turn = v < 0 ? 0 : Math.floor(v * shard.spin * 2) % 4;
        const [x, y] = spot(shard, Math.max(0, v));
        for (const { dx, dy, color, off, drift, luck } of shard.cells) {
            // it spins in quarter turns, so the pixels stay crisp
            const [a, b] = turn === 0 ? [dx, dy] : turn === 1 ? [-dy, dx] : turn === 2 ? [-dx, -dy] : [dy, -dx];
            if (v < off) {
                if (y + b < H - 28)
                    pixelSheet.fill(Math.round(x + a), Math.round(y + b), grain, grain, pack(t < 0.06 ? '#eef2ff' : color));
                continue;
            }
            const loose = v - off;
            if (loose > GRAIN_TIME || luck > 0.55)
                continue;
            const [gx, gy] = spot(shard, off);
            const fall = gy + b + 30 * loose + 170 * loose * loose;
            if (fall < H - 28)
                pixelSheet.fill(Math.round(gx + a + drift * loose), Math.round(fall), 1, 1, pack(dust[Math.floor((luck / 0.55) * dust.length)]));
        }
    }
    pixelSheet.show();
}
