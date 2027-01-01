"use strict";
// Morvane, drawn: the gravestone, the skulls, the skeletons, the fire and the vortices of souls
/** Which drawing of Morvane to show */
function morvanePose() {
    const { act: pose, clock, move } = boss;
    if (pose === 'reveal')
        return clock < 0.1 ? 'rest0' : 'show';
    if (pose === 'raise')
        return 'raise';
    if (pose === 'windup')
        return move === 'flames' ? 'aim' : 'raise';
    if (pose === 'cast')
        return move === 'flames' ? 'cast' : 'raise';
    return `rest${Math.floor(clock / 0.3) % 2}`;
}
/** size: how tall it is, from 0 to 1; the base stays still. late shifts the nearby flames out of phase */
function drawBlaze(x, foot, size, late = 0) {
    const art = BLAZES[(Math.floor(Date.now() / 85) + late) % BLAZE_FRAMES]();
    const [w, h] = [Math.round(BLAZE_W * (0.5 + size / 2)), Math.round(BLAZE_H * size)];
    if (h > 2)
        g.drawImage(art, Math.round(x - w / 2), Math.round(foot - h), w, h);
}
/** A vortex of souls coming out of the ground: x is the axis on the ground, side which way it leans, shown how far it has risen, from 0 to 1 */
function drawVortex(x, side, shown, late = 0) {
    const ground = HERO_Y + 26;
    const art = VORTEX[(Math.floor(Date.now() / 60) + late) % VORTEX_FRAMES]();
    const rise = Math.round(VORTEX_H * shown);
    if (rise < 2)
        return;
    glow(x, ground - 16, 50, 'rgba(110,240,150,.35)');
    g.save();
    g.translate(Math.round(x), ground - rise);
    g.scale(side, 1);
    g.drawImage(art, 0, 0, VORTEX_W, rise, -VORTEX_FOOT, 0, VORTEX_W, rise);
    g.restore();
    // the whirl of fire at the base
    for (const [dx, size] of [
        [-9, 0.26],
        [9, 0.3],
        [0, 0.22],
    ])
        drawBlaze(x + dx, ground + 2, size, late + dx + 12);
}
/** Outside the corridor: two rows of flames and a haze of souls */
function drawFireField(from, to) {
    const T = Date.now() / 110;
    const ground = HERO_Y + 26;
    if (to <= from)
        return;
    g.save();
    g.beginPath();
    g.rect(from, 0, to - from, H);
    g.clip();
    g.fillStyle = 'rgba(12,60,50,.42)';
    g.fillRect(from, 50, to - from, ground - 50);
    const first = Math.floor(from / 24);
    for (const [lift, shift, size] of [
        [7, 12, 0.5],
        [0, 0, 0.4],
    ]) {
        for (let n = first - 1; n * 24 < to + 24; n++)
            drawBlaze(n * 24 + shift, ground - lift, size + 0.09 * Math.sin(n * 2.4 + T * 0.6), (((n * 5 + shift) % BLAZE_FRAMES) + BLAZE_FRAMES) % BLAZE_FRAMES);
    }
    g.restore();
}
const VORTEX_EDGE = 9;
/** The cracks of the Vice, on the left; on the right they are the same drawing mirrored. end: where the fire will stop */
function drawRifts(end, step) {
    const top = HERO_Y + 26 - RIFT_FLOOR;
    const body = Math.round(end) - RIFT_TIP;
    g.save();
    g.beginPath();
    g.rect(view.left, top, Math.max(0, body - view.left), RIFT_H);
    g.clip();
    for (let x = body - RIFT_W; x > view.left - RIFT_W; x -= RIFT_W)
        g.drawImage(RIFTS[step](), x, top);
    g.restore();
    g.drawImage(RIFT_ENDS[step](), body, top);
}
/** Both sides, each with its sign: the cracks open on the spot, all together; only the corridor under him stays whole */
function drawViseMark(cx, t, total) {
    const step = t < total ? Math.floor((t / total) * 4) : 3 + (Math.floor(t * 9) % 2);
    for (const side of [-1, 1]) {
        const end = side < 0 ? cx - VISE_HALF : W - cx - VISE_HALF;
        // under a gap at the edge of the field there is nothing to mark on that side
        if (end <= 0)
            continue;
        g.save();
        if (side > 0) {
            g.translate(W, 0);
            g.scale(-1, 1);
        }
        drawRifts(end, step);
        if (t < total)
            drawAlarm(end / 2, t, total);
        g.restore();
    }
}
/** The Vice: first the ground is marked as far as the fire will reach (Claudio, 2026-12-26), then the fire closes in */
function drawVise() {
    const again = boss.act === 'gone' && boss.vises > 0; // he is about to do it again elsewhere
    if (again)
        return drawViseMark(boss.haunt[0], boss.clock, FLAME_TIME);
    if (boss.act === 'windup' && boss.move === 'vise')
        return drawViseMark(bossCenter(), boss.clock, VISE_WARN);
    if (!boss.vise)
        return;
    if (boss.vise.t < VISE_CLOSE)
        drawViseMark(boss.vise.x, VISE_WARN + boss.vise.t, VISE_WARN);
    const [left, right] = viseEdges();
    drawFireField(view.left, left);
    drawFireField(right, view.right);
    // the inner edge of the vortex sits on the line of the corridor
    drawVortex(left - VORTEX_EDGE, -1, 1);
    drawVortex(right + VORTEX_EDGE, 1, 1, 6);
}
function drawSouls() {
    const { y, souls } = boss.row; // called only while there is one
    const step = Math.floor(Date.now() / 130);
    for (const { i } of souls)
        glow(Math.round((i + 0.5) * SOUL_W), y + 8, 30, 'rgba(90,220,170,.28)');
    for (const { i, hp } of souls) {
        const x = Math.round((i + 0.5) * SOUL_W);
        const bob = Math.round(Math.sin(step / 2 + i * 1.9) * 2);
        drawSprite(SOUL_ART[(i * 2) % 3][hp < SOUL_HITS ? 1 : 0][(step + i) % SOUL_ART_FRAMES](), x - SOUL_ART_W / 2, Math.round(y) + 7 - SOUL_ART_MID + bob);
    }
}
function drawSkulls() {
    const spitting = boss.act === 'cast' && boss.move !== 'souls';
    for (const skull of boss.skulls) {
        const { x, y, t, slot } = skull;
        const size = Math.min(1, t / 0.3);
        const art = FLAME_SKULLS[spitting ? 1 : 0][Math.floor(Date.now() / 90 + slot) % 4];
        const [w, h] = [Math.round(FLAME_SKULL_W * size), Math.round(FLAME_SKULL_H * size)];
        glow(x, y, 18, 'rgba(120,255,60,.35)');
        g.drawImage(art, Math.round(x - w / 2), Math.round(y + Math.sin(Date.now() / 200 + slot) * 1.5 - h * 0.55), w, h);
        drawStuck(skull, skullBox(skull));
    }
}
/** On the ledge; when they get up they pop out of the heap of bones */
function drawArchers() {
    const top = LEDGE_FEET - 41;
    for (const archer of boss.archers) {
        const x = Math.round(archer.x + ARCHER_W / 2 - ARCHER_ART_W / 2);
        const soon = boss.act === 'raise' ? Math.round(Math.sin(boss.clock * 50)) : 0;
        if (archer.down) {
            if (soon)
                glow(x + 18, LEDGE_FEET - 6, 20, 'rgba(120,255,60,.6)');
            drawSprite(ARCHER_ART.pile, x + soon, top);
            continue;
        }
        const out = Math.min(1, archer.t / 0.4);
        if (out === 1) {
            drawSprite(archer.aim > 0 ? ARCHER_ART.aim : ARCHER_ART.walk[Math.floor(archer.walked / 6) % 2], x, top);
            drawStuck(archer, archerBox(archer));
            continue;
        }
        g.save();
        g.beginPath();
        g.rect(x, top, ARCHER_ART_W, 42);
        g.clip();
        drawSprite(ARCHER_ART.walk[0], x, top + Math.round((1 - out) * 36));
        g.restore();
    }
}
/** The gravestone on the ledge; at the tolls it shakes, then the bones rise and reassemble */
function drawGraveScene() {
    const { act: pose, clock } = boss;
    const cx = bossCenter();
    cover(`rgba(3,2,8,${pose === 'grave' ? Math.min(0.5, clock) : 0.5})`);
    const since = pose === 'grave' ? Math.min(...TOLL_AT.map((at) => (clock >= at ? clock - at : 9))) : 9;
    const ring = Math.max(0, 1 - since / 0.7);
    glow(cx, LEDGE_FEET - 22, 56, `rgba(120,255,80,${pose === 'grave' ? 0.12 + ring * 0.4 : 0.4})`);
    const sink = pose === 'grave' ? 0 : pose === 'bones' ? Math.min(1, clock / 0.7) : 1;
    if (sink < 1) {
        g.save();
        g.beginPath();
        g.rect(cx - 30, 0, 60, LEDGE_FEET);
        g.clip();
        drawSprite(TOMBSTONE(), cx - TOMBSTONE_W / 2 + (ring > 0.3 || sink ? Math.sin(clock * 70) : 0), LEDGE_FEET - TOMBSTONE_H + sink * TOMBSTONE_H);
        g.restore();
    }
    const feet = boss.y + boss.h;
    if (pose === 'bones') {
        drawMorvane(`bones${Math.min(3, Math.floor((clock / BONES_TIME) * 4.6))}`, cx, feet);
    }
    if (pose !== 'kindle')
        return;
    const lit = clock > 0.4;
    g.globalAlpha = Math.min(1, clock / 0.25);
    drawMorvane(lit ? 'rest0' : 'dark', cx, feet);
    g.globalAlpha = 1;
    if (!lit)
        return;
    const flare = 1 - Math.min(1, (clock - 0.4) / 0.5);
    for (const dx of [-4, 4])
        glow(cx + dx, feet - MOR_EYES, 5 + flare * 9, `rgba(140,255,60,${0.2 + flare * 0.5})`);
}
/** The skull remains: it lights up again, calls the vortices, then everything goes out and it falls */
function drawLastBreath(b, clock, { gather, flare, fizzle, fall, end }) {
    const glide = Math.min(1, clock / gather);
    const ease = glide * glide * (3 - 2 * glide);
    const { x: fx } = b.fallFrom;
    const fy = b.fallFrom.y - b.h - 8;
    const x = fx + (W / 2 - fx) * ease;
    const drop = Math.min(1, Math.max(0, clock - fall) / 0.35);
    const y = fy + (DEATH_FLOAT - fy) * ease + (LEDGE_FEET - 12 - DEATH_FLOAT) * drop * drop;
    // the empty robe collapses
    if (clock < 0.6) {
        g.globalAlpha = 1 - clock / 0.6;
        drawMorvane('dark', fx, fy + MOR_EYES + clock * 30);
        g.globalAlpha = 1;
    }
    let power = clamp((clock - gather) / (flare - gather), 0, 1);
    if (clock > flare) {
        const left = clamp((fizzle - clock) / (fizzle - flare), 0, 1);
        power = left * (Math.floor(clock * 14) % 2 ? 1 : 0.45); // it flickers
    }
    if (power > 0) {
        [24, W - 24].forEach((x, i) => drawVortex(x, i ? -1 : 1, power, i * 6));
        glow(x, y, 30 + 50 * power, `rgba(120,255,60,${0.55 * power})`);
        drawBlaze(x, y + 18, power * 1.25);
    }
    if (drop === 1) {
        // a little heap of bones that fades
        g.globalAlpha = clamp((end - clock) / 0.4, 0, 1);
        for (const [dx, w, h] of [
            [-9, 5, 2],
            [-4, 4, 4],
            [1, 6, 3],
            [7, 4, 2],
        ])
            box('#a8987c', x + dx, LEDGE_FEET - h, w, h);
        g.globalAlpha = 1;
        return;
    }
    const shake = Math.sin(clock * 55) * (power > 0 ? 0.5 + power * 1.5 : 0);
    drawSprite(LONE_SKULL[power > 0.4 ? 'lit' : power > 0 ? 'wide' : 'dead'], x - LONE_W / 2 + shake, y - LONE_MID);
}
// ----- The sheet -----
/** The flame that grows where he is about to come back */
const drawReturnFlame = () => drawBlaze(boss.haunt[0], boss.haunt[1] + boss.h, 0.35 + 0.65 * Math.min(1, boss.clock / FLAME_TIME));
const morvaneView = {
    glow: 'rgba(110,240,50,.3)',
    figure: (pose, cx, cy, hurt) => drawMorvane(pose, cx, cy + MORVANE_H / 2 + (hurt ? 2 : 0)),
    sounds: ['toll'],
    jobs: () => [...posesOf(MORVANE_ART), ...BLAZES, ...SOUL_ART.flat(2), ...VORTEX],
    floor: drawVise,
    fight() {
        if (NECRO_ENTRANCE[boss.act])
            return drawGraveScene();
        drawArchers();
        if (absent())
            drawReturnFlame();
        else {
            if (boss.act === 'fade')
                g.globalAlpha = Math.max(0, 1 - boss.clock / FADE_OUT);
            drawHalo();
            drawBody(morvanePose());
            drawSkulls();
            g.globalAlpha = 1;
        }
        drawBossBar();
    },
    air() {
        if (boss.row)
            drawSouls();
    },
    finale: drawLastBreath,
};
