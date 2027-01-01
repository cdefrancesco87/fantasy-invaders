"use strict";
// Grizzak, drawn: the shadow, the three fake shadows, the traps
/** Which drawing of Grizzak to show */
function grizzakPose() {
    const hand = boss.move !== 'knife' ? 'B' : boss.hand < 0 ? 'L' : 'R';
    if (boss.act === 'reveal')
        return boss.clock < 0.15 ? 'closed' : boss.clock < 0.3 ? 'opening' : 'open';
    if (boss.act === 'laugh')
        return `laugh${Math.floor(boss.clock / 0.14) % 2}`;
    if (boss.act === 'burst')
        return boss.clock < 0.08 ? 'opening' : 'open';
    if (boss.act === 'windup')
        return `hold${hand}`;
    if (boss.act === 'throw')
        return `throw${hand}`;
    if (boss.act === 'stalk')
        return `slide${direction < 0 ? 'L' : 'R'}${Math.floor(boss.walked / 2.6) % 8}`;
    if (boss.act === 'steal' || boss.act === 'return')
        return `dash${direction < 0 ? 'L' : 'R'}`;
    if (boss.act === 'stunned')
        return 'ready';
    if (boss.act === 'rage')
        return `angry${Math.floor(boss.clock / 0.12) % 2}`;
    if (boss.act === 'dodge')
        return `dash${boss.dodgeDir < 0 ? 'L' : 'R'}`;
    if (boss.act === 'recover')
        return 'ready';
    return 'closed';
}
/** The cracks that open around a trap, from the centre outward */
const CRACKS = [
    '-3 0, -7 -2, -11 0, -16 -2',
    '3 0, 8 2, 12 0, 17 2',
    '-1 1, -5 4, -10 4',
    '1 -1, 5 -4, 10 -4, 13 -6',
].map((line) => line.split(', ').map((dot) => dot.split(' ').map(Number)));
/** The clods they lift: [x, height, colour] */
const CLUMPS = [
    [-13, 3, '#8a7058'],
    [-5, 4, '#6e5a48'],
    [4, 4, '#8a7058'],
    [12, 3, '#6e5a48'],
];
/** The ground splits: k from 0 to 1, how close the blades are */
function drawBrokenGround(x, ground, k, color) {
    for (const [tone, grow] of [
        [INK, 1],
        [color, 0],
    ])
        for (const line of CRACKS) {
            const reach = Math.min(1, k * 5) * (line.length - 1);
            for (let i = 0; i < reach * 8; i++) {
                const [from, to] = [line[i >> 3], line[(i >> 3) + 1]];
                const v = (i % 8) / 8;
                const [dx, dy] = [0, 1].map((n) => Math.round(from[n] + (to[n] - from[n]) * v));
                box(tone, x + dx - grow, ground + dy - grow, 2 + grow * 2, 1 + grow * 2);
            }
        }
}
function drawClumps(x, ground, k) {
    for (const [dx, high, tone] of CLUMPS) {
        const up = Math.round(high * Math.min(1, k * 3));
        box(INK, x + dx - 1, ground + 2 - up, 6, up + 1);
        if (up > 1)
            box(tone, x + dx, ground + 3 - up, 4, up - 1);
    }
}
/** The tip of a blade that has come up by so much */
function drawBladeTip(x, ground, up) {
    g.save();
    g.beginPath();
    g.rect(x - 6, ground - up, 12, up);
    g.clip();
    drawSprite(TRAP_BLADE, x - 4, ground - up);
    g.restore();
}
/** Traps: the ground splits and lifts, three tips come up in jerks, trembling, then the blades shoot out */
function drawTraps() {
    const ground = HERO_Y + 26;
    for (const { x: middle, t } of boss.traps) {
        const x = Math.round(middle);
        const k = Math.min(1, t / TRAP_WARN);
        drawBrokenGround(x, ground, k, alarmColor(t, TRAP_WARN));
        const shake = k > 0.7 ? Math.floor(t * 20) % 2 : 0;
        const up = t < TRAP_WARN ? 4 + Math.floor(k * 4) * 2 + shake : 10 + 20 * Math.min(1, (t - TRAP_WARN) / 0.07);
        for (const dx of [-9, 0, 9])
            drawBladeTip(x + dx, ground + 1, Math.round(dx ? up * 0.74 : up));
        drawClumps(x, ground, k);
        if (t < TRAP_WARN)
            drawAlarm(x, t, TRAP_WARN);
    }
}
/** A patch of shadow with blurred edges, slowly seething */
function drawShade(cx, cy, size) {
    const T = Date.now() / 260;
    for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const x = cx + Math.cos(a + T / 3) * 11 * size + Math.sin(T + i) * 2;
        const y = cy + Math.sin(a + T / 3) * 14 * size + Math.cos(T + i * 2) * 2;
        glow(x, y, 24 * size, 'rgba(3,2,8,.85)');
    }
    glow(cx, cy, 30 * size, 'rgba(3,2,8,.95)');
}
function drawEyes(cx, y) {
    for (const dx of [-4, 4]) {
        glow(cx + dx, y, 6, 'rgba(255,215,40,.7)');
        box('#ffe34a', cx + dx - 1, y - 1, 3, 2);
    }
}
/** A blurred shadow, two eyes; then a step forward, and the figure comes out of the dark */
function drawEmerge() {
    const t = boss.clock;
    const cx = boss.x + boss.w / 2;
    const top = boss.y + boss.h - 53;
    cover(`rgba(3,2,8,${Math.min(0.5, t)})`);
    drawShade(cx, top + 28, Math.min(1, t * 1.4));
    const step = clamp((t - 1.2) / 1, 0, 1);
    if (step > 0) {
        // it grows and comes down a few units: it is getting closer
        const y = top - 6 * (1 - step);
        const pose = step < 1 && Math.floor(step * 4) % 2 ? 'step' : 'closed';
        g.globalAlpha = Math.min(1, step * 2.5);
        drawSprite(GRIZZAK[pose], cx - 28, y);
        g.globalAlpha = 1 - step;
        drawSprite(GRIZZAK.shade, cx - 28, y);
        g.globalAlpha = 1;
    }
    if (t > 0.5 && step < 0.55)
        drawEyes(cx, top + 18 - 6 * (1 - step));
}
/** Vanished: the shadow stays, and when he is about to come back the eyes light up again */
function drawVanished() {
    const cx = boss.x + boss.w / 2;
    const top = boss.y + boss.h - 53;
    if (boss.act === 'vanish') {
        const k = boss.clock / VANISH_TIME;
        drawShade(cx, top + 28, Math.min(1, k * 1.5));
        g.globalAlpha = 1 - k;
        drawSprite(GRIZZAK.closed, cx - 28, top);
        g.globalAlpha = 1;
    }
    else if (boss.act === 'appear') {
        drawShade(cx, top + 28, Math.min(1, boss.clock * 4));
        drawEyes(cx, top + 18);
    }
    else {
        const size = Math.min(1, boss.clock * 3);
        SPOTS.forEach((x, i) => {
            drawShade(x, top + 28, size);
            if (boss.clock < 0.3)
                return;
            if (i === boss.spot)
                drawEyes(x, top + 18);
            else
                drawFakeEyes(x, top + 18, i);
        });
    }
}
/** The fake eyes now and then jump by one pixel, for an instant */
function drawFakeEyes(cx, y, seed) {
    const t = boss.clock + seed * 0.37;
    if (t % 0.9 > 0.07)
        return drawEyes(cx, y);
    drawEyes(cx + 1, y);
    box('rgba(120,230,255,.35)', cx - 6, y - 1, 2, 1);
}
/** Leftover silhouettes of the sidestep */
function drawAfterimages() {
    for (const [back, alpha] of [
        [24, 0.18],
        [12, 0.35],
    ]) {
        g.globalAlpha = alpha;
        drawSprite(GRIZZAK[grizzakPose()], bossCenter() - boss.dodgeDir * back - 28, boss.y + boss.h / 2 - 27);
    }
    g.globalAlpha = 1;
}
/** Closed in the cloak he shakes, harder and harder; also when he roars */
function grizzakShake() {
    const { act: pose, clock, move } = boss;
    if (pose === 'shroud' || (pose === 'windup' && move === 'fan'))
        return Math.sin(clock * 60) * Math.min(1.5, clock * 2);
    return pose === 'rage' ? Math.sin(clock * 45) : 0;
}
// ----- The finale: the loot, the crown, the fall, the cloak -----
/** Where a piece of the loot is, t seconds after it started falling */
function lootSpot({ dx, deep }, { x, y }, t) {
    const k = Math.min(1, t / LOOT_FLIGHT);
    const ledge = { x: x + dx * k, y: y - 24 * (1 - k) - Math.sin(k * Math.PI) * 14 };
    if (!deep || k < 1)
        return ledge;
    const late = t - LOOT_FLIGHT;
    return {
        x: ledge.x + Math.sign(dx) * Math.min(10, late * 18),
        y: Math.min(GROUND, y + (FALL_PULL / 2) * late * late),
    };
}
const drawLoot = (art, x, y) => drawSprite(LOOT_ART[art], x - LOOT_ART[art].width / 2, y - LOOT_ART[art].height + 1);
function grizzakFinale(b, t, at) {
    const cx = clamp(b.fallFrom.x, 40, W - 40);
    const x = b.fallFrom.x + (cx - b.fallFrom.x) * span(t, 0, 0.4);
    // if he was coming down to steal a bonus, first he climbs back onto the walkway
    const feet = b.fallFrom.y + (118 - b.fallFrom.y) * span(t, 0, 0.3);
    const spot = { x, y: feet };
    const fallen = Math.max(0, t - at.fall);
    const bodyY = Math.min(GROUND, feet + (FALL_PULL / 2) * fallen * fallen);
    const bodyX = x + 14 * span(t, at.fall, at.land);
    const thief = () => {
        const shiver = Math.sin(t * 50) * (t < at.stoop ? 1.2 : 0.4);
        const reaching = t > at.stoop && t < at.slip + 0.12;
        const pose = t < 0.25
            ? 'ready'
            : t < at.spill
                ? 'opening'
                : t < at.stoop - 0.15
                    ? 'open'
                    : reaching
                        ? 'stoop'
                        : t < at.stoop
                            ? 'closed'
                            : 'teeter';
        const lean = pose === 'teeter'
            ? Math.round(Math.sin((t - at.slip) * 22) * 3)
            : reaching
                ? Math.round(span(t, at.stoop, at.slip) * 4)
                : 0;
        drawSprite(GRIZZAK[pose], x - 28 + shiver + lean, feet - 50);
        if (t < at.spill)
            drawDaze(x, feet - 54);
    };
    for (const piece of LOOT) {
        if (piece.art === 'crown' && t < at.fall)
            thief(); // the crown, the last one, is in front of him
        const since = t - at.spill - piece.at;
        if (since < 0)
            continue;
        if (piece.art !== 'crown' || t < at.slip) {
            const { x: px, y: py } = lootSpot(piece, spot, since);
            drawLoot(piece.art, px, py);
            continue;
        }
        // the crown slides over the edge as soon as he brushes it
        const late = t - at.slip;
        drawLoot('crown', x + 15 + Math.min(22, late * 32), Math.min(GROUND, feet + (FALL_PULL / 2) * late * late));
    }
    if (t < at.fall)
        return;
    if (t < at.land) {
        // it spins in jerks of a quarter turn
        g.save();
        g.translate(Math.round(bodyX), Math.round(bodyY - 24));
        g.rotate((Math.floor(fallen * 9) % 4) * (Math.PI / 2));
        g.drawImage(GRIZZAK.tumble, -28, -28);
        g.restore();
    }
    else if (t < at.settle)
        drawSprite(GRIZZAK.lying, bodyX - 28, GROUND - 52);
    drawDust(bodyX, GROUND, span(t, at.land, at.land + 0.6), 34);
    // the cloak stays behind and glides, one way and the other, until it settles on him
    if (t >= at.settle)
        return drawSprite(GRIZZAK.cloakDown, bodyX - 28, GROUND - 52);
    const k = span(t, at.fall, at.settle);
    const swing = Math.sin(k * Math.PI * 3);
    drawSprite(GRIZZAK[Math.cos(k * Math.PI * 3) > 0 ? 'cloakR' : 'cloakL'], x + 14 * k - 28 + swing * 20 * (1 - k * 0.6), feet - 46 + (GROUND - 44 - (feet - 46)) * k + Math.abs(swing) * 5);
}
// ----- The sheet -----
const grizzakView = {
    glow: 'rgba(120,230,90,.25)',
    figure: (pose, cx, cy, hurt) => drawSprite(GRIZZAK[pose], cx - 28, cy + 23 - 50 + (hurt ? 2 : 0)),
    sounds: ['laugh'],
    jobs: () => posesOf(GRIZZAK),
    floor: drawTraps,
    fight() {
        const { act: pose } = boss;
        if (pose === 'emerge')
            return drawEmerge();
        if (pose === 'laugh') {
            // the shadow stays until he opens his cloak; name and health come with the announcement, together with the flash
            cover('rgba(3,2,8,.5)');
            drawShade(bossCenter(), boss.y + boss.h - 25, 1);
            return drawBody(grizzakPose());
        }
        // no glow while he is in the shadow: it would give away the real one
        if (hiddenAway())
            drawVanished();
        else {
            drawHalo();
            if (pose === 'dodge')
                drawAfterimages();
            if (boss.rage > 0)
                glow(bossCenter(), boss.y + boss.h / 2, 40, 'rgba(255,50,40,.35)');
            drawBody(grizzakPose(), grizzakShake());
        }
        if (pose === 'stunned')
            drawDaze(bossCenter(), boss.y - 4);
        drawGuards('goblin');
        drawBossBar();
    },
    finale: grizzakFinale,
};
