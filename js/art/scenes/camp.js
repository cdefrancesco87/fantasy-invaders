"use strict";
// The camp of the title screen: the ranger beside the fire, in the woods at night. The game ends here too (feast.js).
//
// Heights start from the ground line (floor), because on phones the screen is taller. Everything that moves
// depends only on the time T, in milliseconds.
const Camp = (() => {
    const { WIDE, X0, X1, OFF, K, disc, poly, int, blades, T_BARK, T_STONE } = SceneKit;
    const MID = W / 2;
    const ABOVE = 640; // how much forest there is above the ground
    const BELOW = 200;
    const FIRE_X = MID + 34;
    const FIRE_Y = 34;
    /** Repeatable number between 0 and 1 from two integers */
    function chance(a, b) {
        const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
        return v - Math.floor(v);
    }
    // ----- Trees -----
    const CLEARING = 46; // half the clearing
    const SPACING = 56;
    const SIDE = Math.ceil((WIDE / 2 - CLEARING) / SPACING);
    /** The nearby trunks, mirrored but not identical: the k-th on the right (side 1) or on the left (-1) */
    const trunkX = (side, k) => MID + side * (CLEARING + k * SPACING + (k ? Math.round(chance(k, side) * 10 - 5) : 0));
    function trunk(color, r, x, w) {
        poly(color, [
            [x - w * 0.5, -ABOVE],
            [x + w * 0.5, -ABOVE],
            [x + w * 0.6, -30],
            [x + w * 1.2, 16],
            [x - w * 1.2, 16],
            [x - w * 0.6, -30],
        ]);
        for (let i = 0; i < 6; i++) {
            const y = -int(r, 110, ABOVE - 60);
            const side = i % 2 ? 1 : -1;
            poly(color, [
                [x, y + 6],
                [x + side * int(r, 18, 34), y - int(r, 14, 26)],
                [x, y - 1],
            ]);
        }
    }
    function paintWoods() {
        const r = randomFrom(41);
        for (let x = X0; x < X1; x += int(r, 26, 44))
            if (Math.abs(x - MID) > 34)
                trunk('#0e1724', r, x, int(r, 6, 12));
        for (const side of [-1, 1])
            for (let k = 0; k < SIDE; k++)
                trunk('#0a111c', r, trunkX(side, k), int(r, 12, 19));
    }
    // ----- Meadow, log, stones -----
    const GROUND = [
        [X0 - 60, 4],
        [MID - 160, -3],
        [MID + 160, -2],
        [X1 + 60, 5],
        [X1 + 60, BELOW + 60],
        [X0 - 60, BELOW + 60],
    ];
    function meadow(p) {
        const r = randomFrom(43);
        for (let x = X0; x < X1; x += int(r, 8, 22)) {
            const near = Math.abs(x - MID) < 130;
            blades(p, x, int(r, 4, 78), int(r, 6, 12), near ? ['#1c2a20', '#2c5f45', '#417a55', '#5fa563'] : ['#0a1210', '#142a20', '#1c3a2c', '#22463a']);
        }
        p.limb(MID - 74, 26, 7, MID - 22, 30, 7, T_BARK);
        p.ball(MID - 21, 30, 4, 6.4, ['#5a3418', '#a2683c', '#c88a54']);
        for (let i = 0; i < 9; i++) {
            const a = (i / 9) * Math.PI * 2;
            p.ball(FIRE_X + Math.cos(a) * 21, FIRE_Y + Math.sin(a) * 6 + 2, 5, 3.6, T_STONE);
        }
        p.limb(FIRE_X - 14, FIRE_Y + 1, 3, FIRE_X + 12, FIRE_Y - 6, 2.6, T_BARK);
        p.limb(FIRE_X + 14, FIRE_Y + 1, 3, FIRE_X - 12, FIRE_Y - 6, 2.6, T_BARK);
    }
    let woods = null;
    let grass = null;
    function prepare() {
        woods ??= offscreen(WIDE, ABOVE + 20, () => {
            g.translate(OFF, ABOVE);
            paintWoods();
        });
        grass ??= sculpt(WIDE, 100, meadow, { ox: OFF, oy: 10, ink: '#0a0710' });
    }
    /** Frees the canvases when the game starts */
    function release() {
        for (const sheet of [woods, grass])
            if (sheet)
                sheet.width = 0;
        woods = grass = null;
    }
    // ----- Fire -----
    const FLAMES = 8;
    const FLAME_MS = 85;
    const FLAME_W = 44;
    const FLAME_H = 62;
    const flames = Array.from({ length: FLAMES }, (_, f) => lazy(() => sculpt(FLAME_W, FLAME_H, (p) => {
        const jump = (i, by) => (chance(f + 1, i) - 0.5) * by;
        // base, left tongue, dip, middle tongue, dip, right tongue
        const edge = [
            [-13, 0],
            [-16 + jump(1, 3), -12],
            [-10 + jump(2, 6), -24 + jump(3, 12)],
            [-7, -14 + jump(4, 4)],
            [jump(5, 9) - 1, -44 + jump(6, 18)],
            [5, -22 + jump(7, 5)],
            [10 + jump(8, 5), -31 + jump(9, 14)],
            [15 + jump(10, 3), -11],
            [12, 0],
        ];
        for (const [size, color] of [
            [1, '#c8401a'],
            [0.76, '#f0802a'],
            [0.52, '#ffc23a'],
            [0.28, '#fff0a0'],
        ]) {
            p.poly(edge.map(([x, y]) => `${FLAME_W / 2 + x * size} ${FLAME_H - 2 + y * size}`).join('L'), [color], 0, false);
        }
    }, { ink: '#5e1610' })));
    /** The frames do not play in order, so the flame does not look like a repeating loop */
    function flameAt(T) {
        const n = Math.floor(T / FLAME_MS);
        return (n * 5 + (n >> 2)) % FLAMES;
    }
    /** The glow rises and falls by a few pixels with the flame */
    const flicker = (T) => Math.round(chance(Math.floor(T / 170), 5) * 5);
    function drawSparks(floor, T) {
        // sparks rising
        for (let i = 0; i < 22; i++) {
            const life = 1500 + chance(i, 1) * 1900;
            const clock = T + chance(i, 2) * life;
            const turn = Math.floor(clock / life);
            const t = clock / life - turn;
            const drift = (chance(i, turn) - 0.5) * 90 * t + Math.sin(t * 9 + i) * 4;
            const size = i % 4 ? 1 : 2;
            box(t > 0.7 ? '#a83a1a' : i % 3 ? '#f0802a' : '#ffd834', Math.round(FIRE_X + drift), Math.round(floor + FIRE_Y - 26 - t * 150), size, size);
        }
        // the crackle: every so often a log pops and sprays embers that fall back
        const beat = 1100;
        const pop = Math.floor(T / beat);
        const t = (T % beat) / 620;
        if (t >= 1 || chance(pop, 9) < 0.35)
            return;
        for (let i = 0; i < 9; i++) {
            const reach = (chance(pop, i) - 0.5) * 74;
            const rise = 22 + chance(pop, i + 20) * 34;
            box(i % 2 ? '#ffd834' : '#fff0a0', Math.round(FIRE_X + reach * t), Math.round(floor + FIRE_Y - 12 - rise * 4 * t * (1 - t) - 6 * (1 - t)), t < 0.6 ? 2 : 1, t < 0.6 ? 2 : 1);
        }
    }
    /** The whole camp, with the ground at height floor; behind draws what stands between the meadow and the fire */
    function draw(floor, T, behind) {
        prepare();
        box('#070a14', view.left, 0, view.width, view.height);
        const f = flicker(T);
        disc('#0b1220', MID, floor - 60, 250, 230);
        disc('#121b2a', MID, floor - 40, 190 + f, 170 + f);
        disc('#1c1e2b', MID, floor - 20, 134 + f, 118 + f);
        disc('#33262b', MID, floor - 10, 92 + f, 82 + f);
        // prepare has painted both sheets
        g.drawImage(woods, X0, floor - ABOVE);
        poly(K, GROUND.map(([x, y]) => [x, y + floor - 1]));
        poly('#0e1716', GROUND.map(([x, y]) => [x, y + floor]));
        for (const [size, color] of [
            [1, '#1c2a20'],
            [0.72, '#33382a'],
            [0.46, '#5a4a30'],
        ]) {
            disc(color, MID, floor + 30, Math.round(150 * size) + f, Math.round(28 * size) + 4);
        }
        g.drawImage(grass, X0, floor - 10);
        behind?.();
        drawSprite(flames[flameAt(T)](), FIRE_X - FLAME_W / 2, floor + FIRE_Y - FLAME_H + 2);
        drawSprite(RANGER_BIG, MID - 84, floor - 56);
        drawSparks(floor, T);
    }
    return { draw, prepare, release, flameAt, FLAMES, FLAME_MS };
})();
