"use strict";
// The end of the game: back at the camp of the title screen, with the dragon's hoard and the whole village celebrating.
// Chosen by Claudio on 2026-12-27. Heights start from the ground line (floor), as in camp.js.
const Feast = (() => {
    const { WIDE, X0, X1, OFF, PG, int, T_GOLD, T_RED } = SceneKit;
    const { RUBY, SAPPHIRE, EMERALD, AMETHYST } = Hoard;
    const G = T_GOLD;
    const AMB = '#241018';
    const CROWD = [
        [-150, 4, 3, 0.3],
        [-104, 6, 4, 0.8],
        [-62, 2, 0, 0.1],
        [-22, 6, 5, 0.6],
        [184, -12, 5, 0.75],
        [66, 2, 0, 0.5],
        [152, 0, 1, 0],
        [214, 0, 4, 0.2],
        [246, 0, 2, 0.45],
        [280, 0, 3, 0.9],
        [312, 2, 1, 0.3],
        [352, 6, 0, 0.7],
        [392, 2, 4, 0],
        [434, 6, 5, 0.5],
        [478, 4, 3, 0.2],
    ];
    const BARD = CROWD.find(([, , who]) => who === 2); // the lute player is among them
    const CHILDREN = [
        [252, 50, 6, 0.15],
        [303, -34, 7, 0.6], // on top of the gold
    ];
    const BEAT = 560; // milliseconds: arms up, arms down
    const HOP = 5;
    function dance([x, feet, who, late], floor, T) {
        const k = (T / BEAT + late * 2) % 2;
        const up = k < 1;
        const hop = up ? Math.round(HOP * Math.sin(k * Math.PI)) : 0;
        drawSprite(VILLAGER_ART[who][up ? 1 : 0](), x - 40, floor + feet - 88 - VILLAGER_TOP - hop);
    }
    // ----- The gold -----
    /** A heap covered in coins: half as wide as half, high at the middle */
    function mound(p, r, x, foot, half, high) {
        const top = (a) => foot - high * Math.cos(((a / half) * Math.PI) / 2) ** 1.3 + 1.5 * Math.sin(a / 5 + x);
        const under = (a) => foot + 5 * Math.sqrt(1 - (a / half) ** 2); // the foot is round, like the meadow
        const outline = [];
        for (let a = -half; a <= half; a += half / 12)
            outline.push([x + a, Math.min(foot, top(a))]);
        for (let a = half; a >= -half; a -= half / 12)
            outline.push([x + a, under(a)]);
        PG(p, outline, [G[1]]);
        for (let y = foot - high; y < foot + 4; y += 3)
            for (let a = -half; a < half; a += 6) {
                const at = a + int(r, 0, 4);
                if (Math.abs(at) < half && y > top(at) + 1 && y < under(at))
                    Hoard.coin(p, x + at, y + int(r, -1, 1), G, r() < 0.3);
            }
    }
    const jewels = (p, list) => {
        for (const [x, y, size, ramp] of list)
            Hoard.gem(p, x, y, size, ramp);
    };
    /** The great heaps behind the fire, up to the edges of the widest screen */
    function backHeaps(p) {
        const r = randomFrom(61);
        for (let k = 1; X0 < 30 - k * 130; k++) {
            mound(p, r, 30 - k * 130, 34, 76, 34 + (k % 2) * 14);
            mound(p, r, 292 + k * 130, 34, 76, 34 + (k % 2) * 14);
        }
        Hoard.sword(p, -8, 6, -9, G, RUBY);
        Hoard.goldDragon(p, 22, -14, G, RUBY, 1.2);
        Hoard.vase(p, 64, 14, G, SAPPHIRE);
        mound(p, r, 18, 36, 78, 54);
        Hoard.sword(p, 270, 2, -8, G, EMERALD);
        Hoard.vase(p, 334, -4, G, AMETHYST);
        mound(p, r, 304, 36, 76, 72);
        Hoard.chest(p, r, 20, 14, G, AMB);
        Hoard.crown(p, 54, 28, G, T_RED, [RUBY, SAPPHIRE, EMERALD]);
        Hoard.roundShield(p, 268, 24, G, T_RED);
        Hoard.chest(p, r, 306, 22, G, AMB);
        Hoard.goblet(p, 282, 2, G, SAPPHIRE);
        jewels(p, [
            [-4, 20, 3.4, SAPPHIRE],
            [40, 4, 3, EMERALD],
            [36, 26, 3.4, AMETHYST],
            [74, 30, 3, RUBY],
            [286, 30, 3.2, EMERALD],
            [300, -16, 3.2, SAPPHIRE],
            [250, 32, 3, AMETHYST],
        ]);
    }
    /** The gold spilling toward us, low in the middle to leave the ranger and the fire in sight */
    function frontHeaps(p) {
        const r = randomFrom(67);
        for (let x = X0; x < X1; x += 90)
            if (x < -60 || x > 380)
                mound(p, r, x, 74, 58, 22);
        Hoard.goblet(p, 12, 56, G, AMETHYST);
        mound(p, r, 24, 76, 74, 28);
        mound(p, r, 306, 76, 70, 26);
        mound(p, r, 112, 77, 48, 13);
        mound(p, r, 208, 77, 58, 14);
        Hoard.ingots(p, 40, 68, G);
        Hoard.pile(p, 74, 73, 5, G);
        Hoard.pile(p, 84, 75, 3, G);
        Hoard.crown(p, 160, 76, G, T_RED, [EMERALD, RUBY, SAPPHIRE]);
        Hoard.pile(p, 236, 74, 4, G);
        Hoard.goblet(p, 282, 72, G, RUBY);
        Hoard.pile(p, 304, 68, 6, G);
        Hoard.pile(p, 315, 72, 3, G);
        jewels(p, [
            [8, 70, 3.4, RUBY],
            [98, 74, 3, SAPPHIRE],
            [124, 73, 3.4, EMERALD],
            [196, 74, 3.2, AMETHYST],
            [216, 72, 3, RUBY],
            [264, 72, 3.4, SAPPHIRE],
        ]);
    }
    // ----- The garland: pennants between the trees -----
    const PENNANTS = ['#cc3c3c', '#e0b030', '#46699c', '#5fa563'];
    const SPAN = 128;
    const SAG = 20;
    function garland(p) {
        let n = 0;
        for (let from = 160 - SPAN * 6; from < X1; from += SPAN) {
            let last = null;
            for (let i = 0; i <= 8; i++) {
                const k = i / 8;
                const [x, y] = [from + k * SPAN, 8 + SAG * 4 * k * (1 - k)];
                if (last)
                    p.line(...last, x, y, '#6e5a4a');
                if (last) {
                    const cx = (last[0] + x) / 2;
                    const cy = (last[1] + y) / 2;
                    p.poly(`${cx - 5} ${cy}L${cx + 5} ${cy}L${cx} ${cy + 11}`, [PENNANTS[n++ % PENNANTS.length]], 0, false);
                }
                last = [x, y];
            }
        }
    }
    // ----- The whole -----
    const ABOVE = 80; // room above the ground line in the sheets of gold
    const sheet = (height, draw, oy) => () => sculpt(WIDE, height, draw, { ox: OFF, oy, ink: '#0a0710' });
    const PAINTERS = {
        back: sheet(130, backHeaps, ABOVE),
        front: sheet(60, frontHeaps, -20),
        flags: sheet(50, garland, 0),
    };
    const sheets = {};
    const get = (name) => (sheets[name] ??= PAINTERS[name]());
    /** Everything that takes time to paint, in pieces, for warm */
    const jobs = () => [
        () => void Camp.prepare(),
        ...Object.keys(PAINTERS).map((name) => () => void get(name)),
        ...VILLAGER_ART.flat().map((art) => () => void art()),
    ];
    function release() {
        for (const name of Object.keys(sheets)) {
            sheets[name].width = 0;
            delete sheets[name];
        }
    }
    const GLINTS = [
        [18, -30],
        [300, 8],
        [60, 56],
        [282, -20],
        [20, 6],
        [230, 64],
        [306, 56],
        [130, 68],
    ];
    function drawGlints(floor, T) {
        const n = Math.floor(T / 300);
        const reach = (T % 300) / 300 < 0.5 ? 2 : 1;
        for (const shift of [0, 3]) {
            const [x, y] = GLINTS[(n * 3 + shift) % GLINTS.length];
            box('#fff6cc', x - reach, floor + y, reach * 2 + 1, 1);
            box('#fff6cc', x, floor + y - reach, 1, reach * 2 + 1);
        }
    }
    /** The bard's notes rise and sway */
    function drawTune(floor, T) {
        for (let i = 0; i < 3; i++) {
            const k = (T / 2400 + i / 3) % 1;
            const x = Math.round(BARD[0] + 16 + 7 * Math.sin(k * 9 + i * 2));
            const y = Math.round(floor - 66 - k * 44);
            const color = PENNANTS[i];
            box('#0a0710', x - 1, y - 8, 8, 11);
            box(color, x, y, 3, 2);
            box(color, x + 2, y - 7, 1, 8);
            box(color, x + 3, y - 7, 3, 2);
        }
    }
    function draw(floor, T) {
        Camp.draw(floor, T, () => {
            drawSprite(get('flags'), X0, floor - 146);
            for (const one of CROWD)
                dance(one, floor, T);
            drawTune(floor, T);
            dance(CHILDREN[1], floor, T);
            drawSprite(get('back'), X0, floor - ABOVE);
        });
        dance(CHILDREN[0], floor, T);
        drawSprite(get('front'), X0, floor + 16);
        drawGlints(floor, T);
    }
    return { draw, jobs, release };
})();
