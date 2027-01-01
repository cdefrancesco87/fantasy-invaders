"use strict";
// Grizzak, the Thief King: hooded, black cloak, yellow eyes, a knife in each hand. At the bottom, the minions
const GOB = {
    G: '#6fa83c', // skin
    g: '#3f6b2a',
    H: '#a5d55c',
    r: '#7c1f2b', // bandana and scarf
    R: '#c03a3a',
    o: '#24101a', // lines
    e: '#ffd834', // eyes
    w: '#fff6df',
    m: '#5c1420', // mouth
    b: '#6e4128', // leather
    L: '#a2683c',
    d: '#3c2018',
    c: '#2c2740', // patched cloak
    C: '#48406a',
    y: '#d89a1e', // gold
    Y: '#ffe27a',
    t: '#93a3bd', // blades
    T: '#e8f0ff',
};
const NIGHT = ['#07050c', '#110d1a', '#1d1729', '#322947'];
const LINING = ['#2a060d', '#4c0b16', '#741422', '#9c2230'];
const LEATHERS = ['#140d10', '#271a1c', '#3c2a28', '#574038'];
const SKINS = ['#1c2a12', '#355224', '#527a30', '#78a544'];
/** Hooded head: the face is in shadow, half covered by a cloth; only the eyes show */
function hood(p, y, covered = false) {
    // goblin ears poking through the hood
    if (!covered)
        p.mirror(28, () => {
            p.poly(`21 ${y + 10}L12 ${y + 5}L16 ${y + 11}L21 ${y + 15}`, SKINS, 0);
            p.dot(15, y + 9, GOB.y, 2);
        });
    p.poly(`28 ${y}L36 ${y + 4}L39 ${y + 12}L37 ${y + 20}L19 ${y + 20}L17 ${y + 12}L20 ${y + 4}`, NIGHT, 0.1);
    p.ball(28, y + 12, 7, 7.5, ['#030206', '#06040a', '#08060e'], false);
    if (!covered)
        p.poly(`21 ${y + 14}L35 ${y + 14}L32 ${y + 20}L24 ${y + 20}`, LINING, 0);
    // almond eyes, slanted
    p.mirror(28, () => {
        p.map(22, y + 9, ['ee..', '.eee', '..e.'], { e: GOB.e });
        p.dot(24, y + 10, GOB.w);
    });
}
/** Knife in hand, the blade turned by the angle (0 = down) */
function knife(p, x, y, angle, long = 13) {
    const [dx, dy] = [Math.sin(angle), Math.cos(angle)];
    p.line(x, y, x - dx * 4, y - dy * 4, '#8a5a2e', 2);
    p.line(x + dx * 2 - dy * 3, y + dy * 2 + dx * 3, x + dx * 2 + dy * 3, y + dy * 2 - dx * 3, GOB.y, 2);
    p.line(x + dx * 3, y + dy * 3, x + dx * long, y + dy * long, GOB.T, 2);
    p.line(x + dx * 3 + dy, y + dy * 3 - dx, x + dx * (long - 3) + dy, y + dy * (long - 3) - dx, GOB.t);
}
/** Arm from shoulder to elbow to hand; side -1 left, 1 right, sizes from the centre */
function sleeve(p, side, [ex, ey], [hx, hy]) {
    const x = (dx) => 28 + side * dx;
    p.limb(x(6), 25, 2.8, x(ex), ey, 2.4, NIGHT);
    p.limb(x(ex), ey, 2.4, x(hx), hy, 1.9, LEATHERS);
    p.ball(x(hx), hy, 2.3, 2.3, SKINS);
}
/** A thief's thin body: jerkin, straps with spare blades, red sash, bent legs */
function body(p) {
    p.mirror(28, () => {
        p.limb(25.5, 37, 2.8, 23.5, 43, 2.2, NIGHT);
        p.limb(23.5, 43, 2.2, 25, 50, 1.8, LEATHERS);
        p.poly('23 49L27 49L27 53L20 53', LEATHERS, 0.1);
    });
    p.poly('21 21L35 21L33 34L31 38L25 38L23 34', LEATHERS, 0.05);
    p.line(22, 23, 33, 34, NIGHT[0], 2);
    for (const [x, y] of [
        [25, 25],
        [28, 28],
        [31, 31],
    ])
        p.line(x + 1, y - 2, x - 1, y + 1, GOB.t);
    p.poly('22 34L34 34L34 37L22 37', LINING, 0.2);
    p.poly('31 37L34 37L36 45L32 43', LINING, 0);
    p.dot(28, 35.5, GOB.y, 2);
}
/** The closed cloak, with only the eyes peeping out; step: one foot forward */
function closedCloak(p, step) {
    if (step)
        p.poly('29 50L38 50L39 55L28 55', LEATHERS, 0.1);
    p.poly('28 14L37 20L40 34L45 52L40 50L36 54L31 50L28 54L24 50L19 54L16 50L11 52L16 34L19 20', NIGHT, 0.05);
    p.line(28, 24, step ? 31 : 27, 50, NIGHT[0]);
    p.line(22, 28, 18, 48, NIGHT[3]);
    p.line(34, 28, 37, 46, NIGHT[0]);
    hood(p, 6, true);
}
/** In profile facing right: standing sideways, he steps with one foot and drags the other behind. step 0-7 */
function glider(p, step, dash = false) {
    const phase = (step / 8) * Math.PI * 2;
    const wave = (shift) => Math.sin(phase - shift);
    // the front foot lifts slightly as it advances; the back one never leaves the ground
    const lift = Math.max(0, Math.cos(phase)) * 2;
    const near = [
        [31 + wave(0) * 2, 44 - lift / 2],
        [32 + wave(0) * 4, 51 - lift],
    ];
    const far = [
        [27 + wave(1.9) * 1.2, 44],
        [25.5 + wave(1.9) * 3, 51],
    ];
    const bob = wave(0.8) > 0.4 ? 1 : 0;
    const tail = dash ? 4 : 13 + wave(2.6) * 2.5;
    p.poly(`29 ${22 + bob}L22 ${27 + bob}L${tail} ${44}L${tail + 5} 43L${tail + 3} 51L22 46L27 48L31 34`, NIGHT, -0.05);
    for (const [[knee, foot], tone] of [
        [far, NIGHT],
        [near, LEATHERS],
    ]) {
        p.limb(28, 37 + bob, 2.8, knee[0], knee[1], 2.1, NIGHT);
        p.limb(knee[0], knee[1], 2.1, foot[0], foot[1], 1.7, tone);
        p.line(foot[0] - 1, foot[1] + 1, foot[0] + 3, foot[1] + 1, LEATHERS[2], 2);
    }
    // dust under the dragged foot
    if (Math.cos(phase - 1.9) > 0.3) {
        for (const [dx, y] of [
            [4, 52],
            [7, 50 - (step % 2)],
            [10, 52],
        ])
            p.dot(far[1][0] - dx, y, '#8a7f74', 2);
    }
    p.limb(28, 37 + bob, 3.6, 30, 25 + bob, 4.4, LEATHERS);
    p.line(26, 35 + bob, 32, 35 + bob, LINING[2], 2);
    // back arm along the side: reverse grip, the blade follows the cloak
    p.limb(28, 27 + bob, 2.4, 24, 32 + bob, 2, NIGHT);
    p.limb(24, 32 + bob, 2, 23, 37 + bob, 1.7, LEATHERS);
    knife(p, 23, 38 + bob, -0.55, 10);
    // head in profile: hood pointed backward, one eye, ear
    p.poly(`35 ${9 + bob}L40 ${16 + bob}L38 ${24 + bob}L27 ${26 + bob}L23 ${19 + bob}L17 ${16 + bob}L26 ${10 + bob}`, NIGHT, 0.1);
    p.ball(35, 18 + bob, 4, 5, ['#030206', '#06040a', '#08060e'], false);
    p.poly(`32 ${20 + bob}L40 ${20 + bob}L37 ${25 + bob}L31 ${24 + bob}`, LINING, 0);
    p.map(34, 16 + bob, ['ee..', '.eee'], { e: GOB.e });
    p.poly(`28 ${18 + bob}L16 ${11 + bob}L25 ${21 + bob}`, SKINS, 0);
    p.dot(20, 14 + bob, GOB.y, 2);
    // front arm drawn in: the hand in front of the chest, the blade down along the forearm
    p.limb(31, 28 + bob, 2.4, 33, 35 + bob, 2, NIGHT);
    p.limb(33, 35 + bob, 2, 39, 31 + bob, 1.7, LEATHERS);
    knife(p, 39.5, 31 + bob, -0.3, 11);
    p.ball(39, 31 + bob, 2.3, 2.3, SKINS);
}
/** Furious: red eyes, grin, clenched fists and the swollen vein above the hood */
function furious(p, beat) {
    p.mirror(28, () => p.poly(`23 20L${12 - beat * 3} ${24 - beat * 2}L${9 - beat * 2} 48L18 43L21 51L25 44`, NIGHT, -0.05));
    body(p);
    for (const side of [-1, 1]) {
        sleeve(p, side, [15, 27 + beat], [18, 18 + beat * 3]);
        knife(p, 28 + side * 18, 18 + beat * 3, side * 2.4);
    }
    hood(p, 4 + beat);
    p.mirror(28, () => p.map(22, 13 + beat, ['ee..', '.eee', '..e.'], { e: '#ff3a2a' }));
    p.map(23, 18 + beat, ['wwwwwwwwww', 'w.ww..ww.w'], { w: '#f4ead0' });
    p.map(41, 2 + beat, ['.r...r.', 'rr...rr', '..r.r..', '.......', '..r.r..', 'rr...rr', '.r...r.'], {
        r: '#ff3a2a',
    });
}
/** poses: closed, step, laugh0-1, angry0-1, opening, open, ready, slide[LR]0-7, dash[LR], hold[LRB], throw[LRB] */
function drawGrizzakSprite(p, pose) {
    if (pose === 'closed' || pose === 'step')
        return closedCloak(p, pose === 'step');
    if (pose.startsWith('laugh')) {
        // the shoulders jerk and the grin appears in the dark of the hood
        const up = Number(pose[5]);
        closedCloak(p, false);
        hood(p, 6 - up, true);
        p.map(23, 22 - up, ['w........w', 'wwwwwwwwww', '.w.ww.ww..'], { w: '#f4ead0' });
        return;
    }
    if (pose.startsWith('angry'))
        return furious(p, Number(pose[5]));
    if (pose.startsWith('slide') || pose.startsWith('dash')) {
        const left = pose.includes('L');
        const draw = () => glider(p, pose.startsWith('slide') ? Number(pose[6]) : 1, pose.startsWith('dash'));
        return left ? p.flipped(28, draw) : draw();
    }
    if (pose === 'opening' || pose === 'open') {
        // the cloak thrown open shows the red lining
        const w = pose === 'open' ? 27 : 17;
        p.mirror(28, () => {
            p.poly(`24 20L${28 - w} 10L${30 - w} 30L${28 - w} 52L${34 - w} 47L${36 - w / 2} 53L24 44`, NIGHT, 0);
            p.poly(`24 22L${31 - w} 15L${33 - w} 32L${32 - w} 46L${36 - w / 2} 45L24 40`, LINING, 0.05);
            p.line(24, 23, 33 - w, 30, LINING[0]);
        });
        body(p);
        const reach = pose === 'open' ? 1 : 0.65;
        for (const side of [-1, 1]) {
            sleeve(p, side, [15 * reach, 21], [24 * reach, 14]);
            knife(p, 28 + side * 24 * reach, 14, Math.PI);
        }
        hood(p, 3);
        return;
    }
    // facing front: the cloak falls behind
    p.mirror(28, () => p.poly('23 20L16 30L13 50L19 46L21 52L25 44', NIGHT, -0.05));
    body(p);
    const holding = pose.startsWith('hold');
    const throwing = pose.startsWith('throw');
    const hand = holding ? pose[4] : throwing ? pose[5] : '';
    const active = (side) => hand === 'B' || hand === (side < 0 ? 'L' : 'R');
    for (const side of [-1, 1]) {
        if (active(side) && holding) {
            // the knife raised, ready
            sleeve(p, side, [14, 29], [18, 25]);
            knife(p, 28 + side * 18, 25, Math.PI);
        }
        else if (active(side) && throwing)
            sleeve(p, side, [13, 33], [17, 44]);
        else {
            sleeve(p, side, [11, 31], [14, 37]);
            knife(p, 28 + side * 14, 37, 0);
        }
    }
    hood(p, 4);
}
const GRIZZAK_POSES = ['closed', 'step', 'laugh0', 'laugh1', 'angry0', 'angry1', 'opening', 'open', 'ready'];
for (const side of 'LR')
    GRIZZAK_POSES.push(`dash${side}`, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `slide${side}${i}`));
for (const hand of 'LRB')
    GRIZZAK_POSES.push(`hold${hand}`, `throw${hand}`);
/** Each pose is drawn the first time it is needed (or earlier, with warm) */
const GRIZZAK = {};
const grizzakLazy = (name, make) => lazyEntry(GRIZZAK, name, make);
for (const pose of GRIZZAK_POSES)
    grizzakLazy(pose, () => sculpt(56, 56, (p) => drawGrizzakSprite(p, pose)));
/** The black silhouette of the closed figure, to bring it out of the dark */
grizzakLazy('shade', () => offscreen(56, 56, () => {
    g.drawImage(GRIZZAK.closed, 0, 0);
    g.globalCompositeOperation = 'source-in';
    box('#05030a', 0, 0, 56, 56);
}));
// ----- His finale: without the cloak he bends, loses his balance and falls -----
/** reach: 0 teetering with arms in the air, 1 bent down with one hand stretched out */
function bending(p, reach) {
    p.mirror(28, () => p.poly('23 26L15 34L12 50L19 47L22 52L26 45', NIGHT, -0.05));
    p.mirror(28, () => {
        p.limb(25, 41, 2.9, 19, 44, 2.4, NIGHT);
        p.limb(19, 44, 2.4, 22, 50, 1.9, LEATHERS);
        p.poly('19 49L24 49L24 53L17 53', LEATHERS, 0.1);
    });
    p.poly('21 28L35 28L34 41L22 41', LEATHERS, 0.05);
    p.line(22, 30, 33, 40, NIGHT[0], 2);
    // side, elbow, hand
    const arms = reach
        ? [
            [-1, [17, 36], [12, 42]],
            [1, [14, 42], [15, 52]],
        ]
        : [
            [-1, [15, 24], [23, 15]],
            [1, [15, 26], [24, 20]],
        ];
    for (const [side, [ex, ey], [hx, hy]] of arms) {
        p.limb(28 + side * 6, 31, 2.8, 28 + side * ex, ey, 2.4, NIGHT);
        p.limb(28 + side * ex, ey, 2.4, 28 + side * hx, hy, 1.9, LEATHERS);
        p.ball(28 + side * hx, hy, 2.6, 2.6, SKINS);
    }
    hood(p, reach ? 19 : 11);
}
/** Falling, seen from the front: arms and legs spread */
function tumbling(p) {
    p.mirror(28, () => {
        p.limb(25, 36, 2.9, 17, 42, 2.4, NIGHT);
        p.limb(17, 42, 2.4, 13, 49, 1.9, LEATHERS);
        p.ball(12, 50, 3, 2.2, LEATHERS);
        p.limb(22, 26, 2.8, 13, 22, 2.4, NIGHT);
        p.limb(13, 22, 2.4, 7, 14, 1.9, LEATHERS);
        p.ball(7, 13, 2.6, 2.6, SKINS);
    });
    p.poly('21 22L35 22L33 37L23 37', LEATHERS, 0.05);
    p.poly('22 34L34 34L34 37L22 37', LINING, 0.2);
    hood(p, 5);
    p.map(25, 21, ['oooooo', 'owwwwo', '.oooo.'], { o: '#1a0510', w: '#5c1420' });
}
/** On the ground, on one side: the hood on the left, the boots on the right */
function fallenThief(p) {
    p.limb(24, 46, 4.6, 36, 47, 3.6, LEATHERS);
    p.limb(36, 47, 2.8, 44, 43, 2.3, NIGHT);
    p.limb(44, 43, 2.3, 49, 49, 1.9, LEATHERS);
    p.limb(36, 49, 2.6, 45, 50, 2, LEATHERS);
    p.line(30, 43, 32, 50, LINING[2], 3);
    p.poly('5 44L13 37L22 39L25 46L22 51L9 51', NIGHT, 0.1);
    p.poly('12 40L8 33L16 38', SKINS, 0);
    p.limb(22, 48, 2.2, 15, 51, 1.8, SKINS);
}
/** The empty cloak, puffed with air; tilt bends it to one side */
function emptyCloak(p, tilt) {
    p.poly(`28 12L38 ${15 + tilt}L52 ${28 + tilt * 2}L50 ${38 + tilt}L41 33L35 ${40 + tilt}L28 35L21 ${40 - tilt}L15 33L6 ${38 - tilt}L4 ${28 - tilt * 2}L18 ${15 - tilt}`, NIGHT, 0.05);
    p.poly(`28 24L42 ${29 + tilt}L35 ${37 + tilt}L28 33L21 ${37 - tilt}L14 ${29 - tilt}`, LINING, 0);
    p.poly('28 8L34 12L33 20L23 20L22 12', NIGHT, 0.1);
    p.poly('28 12L31 15L30 19L26 19L25 15', ['#030206'], 0, false);
}
/** Laid over him: the figure can be made out, a dagger sticks out */
function restingCloak(p) {
    p.poly('1 52L6 44L12 36L22 37L30 41L40 40L48 43L55 52L46 51L38 53L28 51L18 53L10 51', NIGHT, 0.05);
    p.line(14, 40, 11, 50, NIGHT[0]);
    p.line(28, 43, 26, 50, NIGHT[0]);
    p.line(41, 43, 43, 50, NIGHT[3]);
    p.poly('46 47L55 52L46 51L40 52', LINING, 0);
    p.poly('12 38L8 32L16 37', SKINS, 0);
}
for (const [name, draw] of Object.entries({
    teeter: (p) => bending(p, 0),
    stoop: (p) => bending(p, 1),
    tumble: tumbling,
    lying: fallenThief,
    cloakL: (p) => emptyCloak(p, -3),
    cloakR: (p) => emptyCloak(p, 3),
    cloakDown: restingCloak,
}))
    grizzakLazy(name, () => sculpt(56, 56, draw));
const HOARD = ['#6e4a0c', '#b87c1a', '#e8b030', '#ffe27a'];
/** The loot; each piece rests on the bottom of its drawing */
const LOOT_ART = {
    coin: sculpt(8, 8, (p) => {
        p.ball(4, 4, 2.6, 2.6, HOARD, false);
        p.dot(3, 3, '#fff6df');
    }),
    gem: sculpt(11, 10, (p) => {
        p.poly('3 1L8 1L10 4L5.5 9L1 4', ['#5e0c18', '#c2222f', '#ff6a72'], 0, false);
        p.line(4, 2, 6, 2, '#ffd0d4');
    }),
    goblet: sculpt(12, 15, (p) => {
        p.poly('2 1L10 1L9 6L7 8L5 8L3 6', HOARD);
        p.line(6, 8, 6, 12, HOARD[1], 2);
        p.line(3, 13, 8, 13, HOARD[2], 2);
        p.dot(5, 3, '#c2222f', 2);
    }),
    crown: sculpt(19, 14, (p) => {
        p.poly('1 3L5 7L9.5 1L14 7L18 3L16 12L3 12', HOARD);
        p.line(3, 11, 16, 11, HOARD[1], 2);
        for (const [x, c] of [
            [5, '#c2222f'],
            [9, '#2f7fd0'],
            [13, '#c2222f'],
        ])
            p.dot(x, 9, c, 2);
    }),
    quiver: QUIVER,
    rune: RUNE,
};
