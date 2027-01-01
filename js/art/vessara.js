"use strict";
// Vessara, the Weaver Mother: an arachne. Pale woman's torso with eight green eyes, spider body and legs.
// The axis is at x = 48; above it there is room for the raised legs
const VES_W = 96;
const VES_TOP = 7;
const VES_H = 86 + VES_TOP;
const VES_FLOOR = 38; // from the centre of the hittable silhouette to the bottom of the drawing
const SHELL = ['#120d20', '#2a2044', '#463568', '#6c5698'];
const SHELL_FAR = ['#0d0918', '#1d1632', '#33274e', '#46386a'];
const PALE = ['#5b5a78', '#8f8fae', '#c3c4d8', '#eceef8'];
const TRESS = ['#2c0716', '#5a0f28', '#8c1f3c', '#bf3d56'];
const SILK = ['#14101c', '#28202e', '#3e3344', '#5a4a5e'];
const THORN = ['#6e4a0c', '#a87616', '#e0b030', '#ffe27a'];
const VENOM = ['#1d5a12', '#3fa01c', '#7be030', '#d8ff8a'];
/** The eight eyes, from the centre of the face: distance, height, width. Also used to light them in the dark */
const VES_EYES = [
    [5, 30, 3],
    [9, 26, 2],
    [3, 25, 2],
    [6, 22, 1],
];
const LEGS = {
    stand: [
        [
            [9, 62],
            [24, 47],
            [27, 83],
        ],
        [
            [11, 58],
            [32, 34],
            [39, 78],
        ],
        [
            [11, 55],
            [35, 22],
            [45, 64],
        ],
        [
            [9, 52],
            [28, 10],
            [42, 40],
        ],
    ],
    // the two front ones raised, ready to strike
    rear: [
        [
            [9, 62],
            [25, 49],
            [27, 83],
        ],
        [
            [11, 58],
            [34, 38],
            [40, 79],
        ],
        [
            [11, 55],
            [32, 17],
            [45, 6],
        ],
        [
            [9, 52],
            [23, 8],
            [33, -4],
        ],
    ],
    // gathered under her
    leap: [
        [
            [9, 62],
            [20, 70],
            [12, 83],
        ],
        [
            [11, 58],
            [29, 62],
            [21, 80],
        ],
        [
            [11, 55],
            [34, 48],
            [32, 73],
        ],
        [
            [9, 52],
            [32, 32],
            [40, 60],
        ],
    ],
    // spread out like spokes
    spread: [
        [
            [9, 62],
            [22, 76],
            [31, 84],
        ],
        [
            [11, 58],
            [31, 62],
            [45, 74],
        ],
        [
            [11, 55],
            [32, 42],
            [46, 46],
        ],
        [
            [9, 52],
            [27, 24],
            [44, 16],
        ],
    ],
    // curled up, like a spider belly up
    curl: [
        [
            [9, 62],
            [19, 74],
            [7, 80],
        ],
        [
            [11, 58],
            [26, 68],
            [14, 78],
        ],
        [
            [11, 55],
            [30, 56],
            [21, 73],
        ],
        [
            [9, 52],
            [29, 42],
            [27, 62],
        ],
    ],
    half: [], // worked out below
};
function spiderLeg(p, [[hx, hy], [kx, ky], [fx, fy]], ramp, sway) {
    p.limb(48 - hx, hy, 2.6, 48 - kx, ky + sway, 2.4, ramp);
    p.limb(48 - kx, ky + sway, 2.2, 48 - fx, fy, 0.7, ramp);
    p.line(48 - kx - 1, ky + sway - 1, 48 - kx + 1, ky + sway - 1, ramp === SHELL ? VENOM[1] : SHELL[2]);
}
function weaver(p, { legs, arms = 'down', mouth = false, sway = 0, shut = false, spent = 0 }) {
    const set = LEGS[legs];
    p.mirror(48, () => {
        spiderLeg(p, set[3], SHELL_FAR, sway);
        spiderLeg(p, set[1], SHELL_FAR, sway);
    });
    // abdomen: behind the torso, with the hourglass pattern
    p.ball(48, 25, 21, 21, SHELL);
    p.mirror(48, () => {
        p.poly('34 12L39 8L37 22L32 28', VENOM.slice(0, 3), 0, false);
        p.poly('31 32L35 30L37 40L33 38', VENOM.slice(0, 3), 0, false);
    });
    p.mirror(48, () => {
        spiderLeg(p, set[2], SHELL, -sway);
        spiderLeg(p, set[0], SHELL, -sway);
    });
    // spider body the torso comes out of
    p.ball(48, 61, 15, 9, SHELL);
    p.poly('41 64L55 64L52 71L48 74L44 71', SHELL_FAR, 0);
    p.mirror(48, () => p.limb(45, 69, 1.8, 43, 75, 0.6, PALE));
    const y = sway;
    // long hair behind the shoulders
    p.poly(`35 ${22 + y}L61 ${22 + y}L64 ${46 + y}L59 ${43 + y}L57 ${52 + y}L39 ${52 + y}L37 ${43 + y}L32 ${46 + y}`, TRESS, 0);
    // torso with a silk bodice
    p.poly(`40 ${40 + y}L56 ${40 + y}L54 ${49 + y}L57 58L39 58L42 ${49 + y}`, SILK, 0);
    p.poly(`43 ${37 + y}L53 ${37 + y}L55 ${42 + y}L48 ${45 + y}L41 ${42 + y}`, PALE, 0);
    p.line(48, 47 + y, 48, 57, SILK[0]);
    for (const dy of [49, 53])
        p.mirror(48, () => p.line(45, dy + y, 47, dy + 1 + y, THORN[2]));
    // thin arms with claws
    const [elbow, hand] = {
        down: [
            [17, 48],
            [15, 57],
        ],
        up: [
            [18, 44],
            [23, 32],
        ],
        cast: [
            [14, 50],
            [8, 60],
        ],
    }[arms];
    p.mirror(48, () => {
        p.limb(40, 41 + y, 2.2, 48 - elbow[0], elbow[1] + y, 1.8, PALE);
        p.limb(48 - elbow[0], elbow[1] + y, 2, 48 - hand[0], hand[1] + y, 1.7, PALE);
        // long fingers, with black nails
        const tip = arms === 'up' ? -1 : 1;
        for (const dx of [-2, 0, 2]) {
            const [x, top] = [48 - hand[0] + dx, hand[1] + y + tip * 2];
            p.line(x, top, x + dx / 2, top + tip * 2, PALE[2]);
            p.dot(x + dx / 2, top + tip * 3, '#12071c');
        }
    });
    // big head
    p.ball(48, 27 + y, 13, 12, PALE);
    p.poly(`38 ${32 + y}L58 ${32 + y}L53 ${40 + y}L48 ${43 + y}L43 ${40 + y}`, PALE, 0, false);
    p.poly(`34 ${28 + y}L34 ${19 + y}L40 ${13 + y}L48 ${11 + y}L56 ${13 + y}L62 ${19 + y}L62 ${28 + y}L58 ${20 + y}L52 ${17 + y}L48 ${20 + y}L44 ${17 + y}L38 ${20 + y}`, TRESS, 0);
    p.mirror(48, () => {
        p.poly(`34 ${20 + y}L38 ${20 + y}L36 ${33 + y}L39 ${45 + y}L31 ${43 + y}`, TRESS, 0);
        // crown of thorns
        p.limb(43, 14 + y, 1.6, 40, 6 + y, 0.4, THORN);
    });
    p.limb(48, 13 + y, 1.8, 48, 3 + y, 0.4, THORN);
    p.mirror(48, (side) => {
        for (const [i, [dx, ey, size]] of VES_EYES.entries()) {
            const x = 48 - dx;
            // from the smallest to the biggest, one side and then the other
            if (shut || (3 - i) * 2 + (side < 0 ? 1 : 0) < spent) {
                p.line(x - 1, ey + y, x + 1, ey + y, TRESS[0]);
                continue;
            }
            if (size === 3)
                p.map(x - 3, ey - 2 + y, ['kk....', 'kekk..', 'kegGkk', '.kgGgk', '..kkk.'], {
                    k: '#12071c',
                    e: '#2fb814',
                    g: '#7bff3a',
                    G: '#f2ffd0',
                });
            else
                p.map(x - 1, ey - 1 + y, size === 2 ? ['kkkk', 'kgGk', 'kggk', '.kk.'] : ['kk', 'kg'], {
                    k: '#12071c',
                    g: '#7be030',
                    G: '#d8ff8a',
                });
        }
    });
    if (mouth) {
        p.poly(`44 ${36 + y}L52 ${36 + y}L51 ${42 + y}L45 ${42 + y}`, ['#1a0414', '#3c0a24', '#5c1030'], 0, false);
        p.mirror(48, () => p.line(45, 36 + y, 45, 39 + y, '#ffffff'));
        p.line(48, 40 + y, 48, 43 + y, VENOM[2], 2);
    }
    else {
        p.line(45, 37 + y, 50, 37 + y, TRESS[1]);
        p.mirror(48, () => p.dot(45, 38 + y, '#ffffff'));
    }
}
// halfway between spread and curled up
LEGS.half = LEGS.spread.map((leg, i) => {
    const between = (j) => [
        (leg[j][0] + LEGS.curl[i][j][0]) / 2,
        (leg[j][1] + LEGS.curl[i][j][1]) / 2,
    ];
    return [between(0), between(1), between(2)];
});
const VES_POSES = {
    rest0: { legs: 'stand' },
    rest1: { legs: 'stand', sway: 1 },
    windup: { legs: 'rear', arms: 'up' },
    cast: { legs: 'stand', arms: 'cast', mouth: true },
    jump: { legs: 'leap', arms: 'up' },
    hang: { legs: 'spread', arms: 'cast' },
    spray: { legs: 'spread', arms: 'up', mouth: true },
    fallen: { legs: 'curl', arms: 'up', shut: true, mouth: true },
    show: { legs: 'rear', arms: 'up', mouth: true },
};
/** Upside down, hanging from the thread */
const VES_FLIPPED = ['hang', 'spray', 'fallen', 'half'];
VES_POSES.half = { legs: 'half', arms: 'up', mouth: true };
for (let i = 0; i <= 8; i++) {
    VES_POSES[`spent${i}`] = { legs: 'curl', arms: i < 8 ? 'up' : 'down', mouth: i < 8, spent: i };
    VES_FLIPPED.push(`spent${i}`);
}
const VESSARA_ART = {};
const vessaraLazy = (name, make) => lazyEntry(VESSARA_ART, name, make);
for (const [name, look] of Object.entries(VES_POSES)) {
    vessaraLazy(name, () => {
        const sprite = sculpt(VES_W, VES_H, (p) => weaver(p, look), { oy: VES_TOP });
        if (!VES_FLIPPED.includes(name))
            return sprite;
        return offscreen(VES_W, VES_H, () => at(0, VES_H, 1, -1, () => g.drawImage(sprite, 0, 0)));
    });
}
/** The black hanging silhouette, to lower her out of the dark */
vessaraLazy('shade', () => offscreen(VES_W, VES_H, () => {
    g.drawImage(VESSARA_ART.hang, 0, 0);
    g.globalCompositeOperation = 'source-in';
    box('#05030a', 0, 0, VES_W, VES_H);
}));
/** Wrapped in silk: a cocoon from which the legs barely stick out */
vessaraLazy('cocoon', () => sculpt(VES_W, VES_H, (p) => {
    const SPUN = ['#4f4a6c', '#77719a', '#a19cc0', '#c6c2de'];
    p.mirror(48, () => {
        p.limb(28, 34, 2.6, 14, 20, 2.2, SHELL);
        p.limb(14, 20, 2.2, 18, 8, 0.7, SHELL);
        p.limb(38, 28, 2.6, 30, 12, 2.2, SHELL);
        p.limb(30, 12, 2.2, 37, 2, 0.7, SHELL);
        // the knees swell the silk
        p.ball(31, 34, 9, 9, SPUN);
    });
    p.ball(48, 54, 33, 31, SPUN);
    p.ball(48, 30, 21, 13, SPUN, false);
    for (const [y, w] of [
        [28, 21],
        [36, 27],
        [44, 31],
        [52, 32],
        [60, 32],
        [68, 29],
        [76, 23],
    ]) {
        p.line(48 - w, y + 4, 48, y - 3, SPUN[1]);
        p.line(48, y - 3, 48 + w, y + 5, SPUN[1]);
        p.line(48 - w + 3, y - 1, 48 + w - 4, y + 2, SPUN[3]);
    }
}));
/** Her little ones, two steps each */
const SPIDERLINGS = [0, 1].map((step) => sculpt(15, 11, (p) => {
    p.mirror(7.5, () => {
        p.line(6, 5, 2, 2 + step, SHELL[3]);
        p.line(2, 2 + step, 1, 7, SHELL[3]);
        p.line(6, 6, 3, 5, SHELL[2]);
        p.line(3, 5, 3 - step, 9, SHELL[2]);
    });
    p.ball(7.5, 4.5, 3, 3, SHELL, false);
    p.ball(7.5, 7.5, 2, 1.8, SHELL_FAR, false);
    p.dot(6, 8, VENOM[3]);
    p.dot(9, 8, VENOM[3]);
    p.dot(7.5, 4, VENOM[2], 2);
}));
// ----- Eggs and web -----
const EGG_W = 28;
const EGG_H = 34;
/** Hanging silk sac: in the living part the curled-up spider shows. ripe: cracked, about to open */
function drawEggSac(p, ripe) {
    p.poly('14 1L17 6L11 6', ['#c9c6dc'], 0, false);
    p.ball(14, 19, 11.5, 13.5, ['#77718f', '#a9a4c2', '#d9d6ea', '#f6f4ff']);
    // the lit membrane
    p.ball(14, 21, 7.5, 9, ripe ? ['#5fc424', '#a8f04a', '#e8ff9a'] : ['#1d5a12', '#3fa01c', '#6cc42a'], false);
    // the spider inside
    p.ball(14, 23, 3, 3.6, ['#140c1c'], false);
    p.ball(14, 18.5, 2, 2, ['#140c1c'], false);
    p.mirror(14, () => {
        p.line(12, 20, 9, 17, '#140c1c');
        p.line(9, 17, 10, 14, '#140c1c');
        p.line(12, 23, 8, 23, '#140c1c');
        p.line(8, 23, 9, 27, '#140c1c');
        p.dot(13, 18, '#ff3b3b');
    });
    // silk threads wrapping it
    p.line(3, 15, 9, 9, '#ffffff');
    p.line(18, 8, 24, 15, '#a9a4c2');
    p.line(4, 25, 11, 31, '#a9a4c2');
    if (!ripe)
        return;
    p.map(4, 9, ['....k....', '...kk....', '..k.kk...', '.....kk..', '....k..k.'], { k: '#1d5a12' });
    p.line(20, 13, 22, 19, '#1d5a12');
    p.line(22, 19, 20, 24, '#1d5a12');
}
const [EGG, EGG_CRACKED] = [false, true].map((ripe) => sculpt(EGG_W, EGG_H, (p) => drawEggSac(p, ripe)));
/** The cocoon she closes herself in: bands of silk, and the green eyes glowing through */
const COCOON_W = 60;
const COCOON_H = 78;
const COCOON = lazy(() => sculpt(COCOON_W, COCOON_H, (p) => {
    p.poly('30 1L36 14L24 14', ['#c9c6dc'], 0, false);
    p.ball(30, 42, 26, 33, ['#77718f', '#a9a4c2', '#d9d6ea', '#f6f4ff']);
    for (const [x1, y1, x2, y2, tone] of [
        [10, 26, 40, 13, '#ffffff'],
        [6, 38, 52, 24, '#8b85a6'],
        [5, 50, 55, 35, '#ffffff'],
        [8, 60, 54, 48, '#8b85a6'],
        [15, 69, 49, 60, '#ffffff'],
        [14, 18, 53, 34, '#a9a4c2'],
        [6, 32, 53, 56, '#a9a4c2'],
        [8, 53, 41, 72, '#a9a4c2'],
    ]) {
        p.line(x1, y1, x2, y2, tone);
        p.line(x1, y1 + 1, x2, y2 + 1, tone);
    }
    p.ball(30, 43, 13, 7, ['#2a2338', '#3b3150'], false);
    p.mirror(30, () => {
        p.ball(25, 43, 2.6, 2.2, ['#3fa01c', '#b8ff6a'], false);
        p.dot(20, 41, '#7bff3a');
        p.dot(21, 46, '#7bff3a');
    });
}));
/** In flight: a ball of web unfolding */
const WEB_BALL = sculpt(20, 20, (p) => {
    p.ball(10, 10, 6.5, 6.5, ['#8f96b8', '#c9d2f0', '#ffffff'], false);
    p.line(5, 8, 13, 5, '#8f96b8');
    p.line(5, 12, 15, 9, '#8f96b8');
    p.line(8, 15, 15, 13, '#8f96b8');
    for (const [x, y] of [
        [2, 3],
        [17, 3],
        [2, 16],
        [17, 16],
    ])
        p.line(10, 10, x, y, '#e8f0ff');
});
/** On the ground: a stretched web, low and as wide as the area it slows */
const WEB_PATCH_W = 76;
const WEB_PATCH = sculpt(WEB_PATCH_W, 18, (p) => {
    const [cx, cy] = [WEB_PATCH_W / 2, 9];
    const spokes = [
        [-36, 0],
        [-25, -6],
        [0, -7],
        [25, -6],
        [36, 0],
        [25, 6],
        [0, 7],
        [-25, 6],
    ];
    const ring = (k, color) => spokes.forEach(([x, y], i) => {
        const [nx, ny] = spokes[(i + 1) % spokes.length];
        p.line(cx + x * k, cy + y * k, cx + nx * k, cy + ny * k, color);
    });
    for (const [x, y] of spokes)
        p.line(cx, cy, cx + x, cy + y, '#ffffff');
    ring(0.94, '#ffffff');
    ring(0.55, '#c9d2f0');
}, { ink: '#3a3658' });
// ----- Her shadow, before she drops -----
const SHADE_STEPS = 8; // sizes of her shadow, each painted on first use
const SHADE_W = 72;
const SHADE_H = 26;
/** Half of her legs, in the shadow: knee and tip */
const SHADE_LEGS = [
    [14, -7, 24, -3],
    [19, -4, 32, 0],
    [19, 2, 31, 5],
    [13, 5, 22, 8],
];
/** Her shadow on the ground, seen from below: the legs spread as she gets nearer, and the eyes light up */
const spiderShade = Array.from({ length: SHADE_STEPS }, (_, step) => lazy(() => sculpt(SHADE_W, SHADE_H, (p) => {
    const k = step / (SHADE_STEPS - 1);
    const s = 0.35 + 0.65 * k;
    const [cx, cy, dark] = [SHADE_W / 2, SHADE_H / 2, ['#0a0512']];
    p.mirror(cx, () => {
        for (const [kx, ky, x, y] of SHADE_LEGS) {
            p.limb(cx, cy, 1.6, cx - kx * s, cy + ky * s, 1.4, dark, false);
            p.limb(cx - kx * s, cy + ky * s, 1.3, cx - x * s, cy + y * s, 0.6, dark, false);
        }
    });
    p.ball(cx, cy, 12 * s, 4.4 * s, dark, false);
    p.ball(cx, cy - 1, 7 * s, 4 * s, dark, false);
    const eyes = k > 0.35 ? '#a8ff4a' : '#4a8a20';
    for (const dx of [-5, -2, 2, 5])
        p.dot(cx + dx, cy - (Math.abs(dx) > 3 ? 1 : 0), eyes, 2);
}, { ink: '#0a0512' })));
