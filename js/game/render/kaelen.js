"use strict";
// Kaelen, drawn: the ranger's shadow, the rain of arrows, the explosive
/** Which drawing of Kaelen to show */
function kaelenPose() {
    const { act: pose, move } = boss;
    const side = `${boss.dir < 0 ? 'L' : 'R'}${Math.floor(boss.walked / (pose === 'run' ? 14 : 8)) % 2}`;
    if (pose === 'walk' || pose === 'run')
        return pose + side;
    if (pose === 'draw')
        return move === 'rain' ? 'sky' : move === 'bolt' ? 'fire' : 'draw';
    if (pose === 'loose')
        return move === 'rain' ? 'skyLoose' : boss.quiver.length ? 'draw' : 'loose';
    if (pose === 'turn')
        return boss.clock < 0.2
            ? 'back'
            : boss.clock > PLANT_AT
                ? 'loose'
                : boss.clock > PLANT_AT - 0.35
                    ? 'draw'
                    : 'front';
    if (pose === 'peek')
        return boss.clock < PEEK_SHOT ? 'draw' : 'loose';
    return pose === 'tired' ? 'tired' : 'front';
}
/** The ranger's silhouette, from behind in the dark; then he turns and the eyes light up */
function drawShadowRanger() {
    const cx = bossCenter();
    const top = boss.y + boss.h / 2 + 18 - KAE_FEET;
    const pose = boss.act === 'shadow' ? 'back' : kaelenPose();
    cover(`rgba(3,2,8,${boss.act === 'shadow' ? Math.min(0.55, boss.clock) : 0.55})`);
    glow(cx, top + 30, 50, 'rgba(190,70,80,.45)'); // a glow behind, so the silhouette can be read
    g.globalAlpha = Math.min(1, boss.clock / 0.6 + (boss.act === 'turn' ? 1 : 0));
    drawSprite(KAELEN_ART[pose], cx - KAE_W / 2, top);
    g.globalAlpha = 1;
    if (boss.act === 'shadow' || boss.clock < EYES_AT)
        return;
    for (const dx of [-5, 4]) {
        glow(cx + dx, top + 27, 5, 'rgba(255,40,30,.6)');
        box('#ff5a3a', cx + dx - 1, top + 26, 3, 2);
    }
}
/** The arrow planted during the entrance and the targets of the rain (Claudio, 2026-12-26) */
function drawKaelenGround() {
    const ground = HERO_Y + 26;
    if (boss.planted) {
        const { x, t } = boss.planted;
        const k = Math.min(1, t / PLANT_FLIGHT);
        const from = boss.y + boss.h;
        if (t < PLANTED_FOR - 0.6 || Math.floor(t * 12) % 2)
            drawSprite(DARK_ARROWS[4], x - 10, from + (ground - 16 - from) * k);
    }
    for (const { x, t } of boss.rain) {
        const k = t / RAIN_WARN;
        const step = Math.min(TARGET_STEPS - 1, Math.floor(k * TARGET_STEPS));
        const target = RAIN_TARGETS[step][alarmRed(t, RAIN_WARN) ? 1 : 0]();
        drawSprite(target, Math.round(x) - TARGET_W / 2, ground - (TARGET_H >> 1));
        // two dashes close in from the sides
        const far = 17 - step + Math.round(6 * (1 - k));
        for (const side of [-1, 1])
            box(alarmColor(t, RAIN_WARN), Math.round(x) + side * far - 1, ground - 1, 3, 2);
        drawAlarm(x, t, RAIN_WARN);
    }
}
/** He drops behind the walkway of the wall, and climbs back from there */
function drawBehindWall() {
    if (boss.act === 'storm')
        return;
    const k = Math.min(1, boss.clock / LEAVE_TIME);
    const sunk = (boss.act === 'leave' ? k * k : (1 - k) ** 2) * 60;
    g.save();
    g.beginPath();
    g.rect(0, 0, W, boss.y + boss.h);
    g.clip();
    kaelenView.figure('front', bossCenter(), boss.y + boss.h / 2 + sunk, false);
    g.restore();
}
function drawDarkBolt() {
    const { x, y, hp } = boss.bolt; // called only while there is one
    const shake = hp < BOLT_HITS ? Math.sin(Date.now() / 25) : 0;
    glow(x, y, 26, hp === 1 ? 'rgba(255,240,160,.8)' : 'rgba(255,120,30,.7)');
    drawSprite(DARK_BOLT, x - 10 + shake, y - 21);
}
/** Above his head: how long until the explosive arrow */
function drawFuse() {
    const k = Math.min(1, boss.fuse / FUSE_TIME);
    const ready = k === 1 && Math.floor(Date.now() / 100) % 2;
    const [x, y] = [Math.round(bossCenter()) - 15, Math.round(boss.y) - 20];
    box(INK, x - 1, y - 1, 32, 5);
    box('#4a2410', x, y, 30, 3);
    box(ready ? '#fff' : k > 0.75 ? '#ff4b3a' : '#ff8a1e', x, y, 30 * k, 3);
}
// ----- The finale: the broken bow, the eyes, the bow of the head -----
function kaelenFinale(b, t, at) {
    const { x, y: feet } = b.fallFrom;
    const top = feet - KAE_FEET;
    const left = x - KAE_W / 2;
    // the two halves of the bow fly off and stay there as long as he does
    if (t >= at.snap && t < at.gone) {
        const k = span(t, at.snap, at.snap + 0.45);
        g.globalAlpha = 1 - span(t, at.fade + 0.3, at.gone);
        for (const side of [-1, 1]) {
            const px = x + side * (8 + 22 * k);
            const py = feet - 9 - 14 * (1 - k) - Math.sin(k * Math.PI) * 16;
            g.save();
            g.translate(Math.round(px), Math.round(py));
            g.scale(side, 1);
            g.rotate((k < 1 ? Math.floor(k * 5) : 1) * (Math.PI / 2));
            g.drawImage(HALF_BOW, -8, -9);
            g.restore();
        }
        g.globalAlpha = 1;
    }
    // the arrow, planted in front of him as he kneels
    if (t >= at.kneel)
        drawSprite(DARK_ARROWS[4], x + 17 - 10, feet - 17 - Math.round(10 * (1 - span(t, at.kneel, at.kneel + 0.12))));
    if (t >= at.gone) {
        glow(x + 17, feet - 8, 20, 'rgba(190,225,255,.3)');
        return;
    }
    // the red light gives way to a pale one
    const freed = span(t, at.calm, at.human + 0.3);
    if (freed < 1)
        glow(x, top + 28, 34, `rgba(255,60,50,${0.35 * (1 - freed)})`);
    if (freed > 0)
        glow(x, top + 28, 46, `rgba(190,225,255,${0.4 * freed * (1 - span(t, at.fade, at.gone))})`);
    if (t < at.kneel)
        return drawSprite(KAELEN_ART[t < at.snap ? 'draw' : 'reel'], left + Math.sin(t * 55) * 1.2, top);
    const flicker = Math.floor(t * 16) % 2;
    const pose = t < at.calm
        ? 'kneel'
        : t < at.human
            ? flicker
                ? 'kneel'
                : 'kneelHollow'
            : t < at.bow
                ? 'kneelHuman'
                : 'kneelBow';
    if (t < at.fade)
        return drawSprite(KAELEN_ART[pose], left, top);
    drawDissolve(KAELEN_ART.kneelBow, left, top, span(t, at.fade, at.gone), [
        '#ffffff',
        '#dff0ff',
        '#a9c8e8',
        '#6f8fb8',
    ]);
}
// ----- The sheet -----
const kaelenView = {
    glow: 'rgba(255,70,60,.42)',
    figure: (pose, cx, cy, hurt) => drawSprite(KAELEN_ART[pose], cx - KAE_W / 2, cy + 18 - KAE_FEET + (hurt ? 2 : 0)),
    jobs: () => posesOf(KAELEN_ART),
    floor: drawKaelenGround,
    fight() {
        if (boss.act === 'shadow' || boss.act === 'turn')
            return drawShadowRanger();
        if (absent()) {
            drawBehindWall();
            return drawBossBar();
        }
        drawHalo();
        drawBody(kaelenPose());
        if (boss.act !== 'reveal')
            drawFuse();
        if (boss.act === 'tired')
            drawDaze(bossCenter(), boss.y - 8);
        drawBossBar();
    },
    air() {
        if (boss.bolt)
            drawDarkBolt();
    },
    finale: kaelenFinale,
};
