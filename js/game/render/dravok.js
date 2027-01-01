"use strict";
// Dravok, drawn: the throne, the circling shields, the slash, the warhorse
/** Which drawing of Dravok to show */
function dravokPose() {
    const { act: pose, clock, move } = boss;
    if (pose === 'throne')
        return 'asleep';
    if (pose === 'gaze')
        return clock < 0.3 ? 'asleep' : 'gaze';
    if (pose === 'rise')
        return clock < 0.3 ? 'rise' : 'stand';
    if (pose === 'laugh')
        return `laugh${Math.floor(clock / 0.12) % 2}`;
    if (pose === 'leap')
        return clock < LEAP_CROUCH ? 'crouch' : 'leap';
    if (pose === 'reveal')
        return clock < 0.12 ? 'crouch' : 'raise';
    if (pose === 'call')
        return 'raise';
    if (pose === 'stunned')
        return 'dazed';
    if (pose === 'charge')
        return `ride${boss.dir < 0 ? 'L' : 'R'}${Math.floor(boss.walked / 20) % 4}`;
    if (pose === 'windup')
        return { lance: 'aim', fan: 'fan', slash: 'heave', charge: 'beckon', hurl: 'raise' }[move];
    if (pose === 'strike')
        return {
            lance: boss.lances.length ? 'aim' : 'thrown',
            fan: 'thrown',
            slash: boss.swings.length && boss.clock > boss.struck + 0.25 ? 'heave' : 'slash',
            hurl: 'hurled',
        }[move];
    return `walk${Math.floor(boss.walked / 9) % 2}`;
}
/** Seated on the throne in the half-light; he looks up, rises, laughs and leaps onto the gallery */
function drawThroneScene() {
    const { act: pose, clock } = boss;
    const dark = pose === 'throne'
        ? Math.min(0.5, clock)
        : pose === 'leap'
            ? 0.5 * (1 - Math.min(1, clock / LEAP_TIME))
            : 0.5;
    cover(`rgba(3,2,8,${dark})`);
    const cx = bossCenter();
    if (pose !== 'leap')
        glow(cx, boss.y + 14, 60, 'rgba(255,90,60,.28)'); // a glow, so the figure can be read
    const shake = pose === 'laugh' ? Math.sin(clock * 50) * 0.8 : 0;
    drawDravok(dravokPose(), cx + shake, boss.y + boss.h);
    if (pose !== 'gaze' || clock < 0.3)
        return;
    // the slit lights up all at once, then calms down
    const flare = 1 - Math.min(1, (clock - 0.3) / 0.6);
    for (const dx of [-4, 4])
        glow(cx + dx, boss.y + 8, 5 + flare * 7, `rgba(255,50,30,${0.15 + flare * 0.4})`);
}
/** Ordered by depth: half the turn passes behind him, half in front. In flight always in front */
function drawShields(front) {
    for (const iron of boss.shields) {
        const { x, y } = shieldSpot(iron);
        if ((iron.fly || y >= boss.y + boss.h / 2) !== front)
            continue;
        if (iron.fly)
            glow(x, y, 20, 'rgba(255,80,50,.6)');
        // thrown, it spins: it narrows and widens
        const turn = iron.fly ? Math.abs(Math.cos(iron.fly.t * 16)) * 0.75 + 0.25 : 1;
        const w = Math.round(KITE_W * turn);
        g.drawImage(KITES[iron.hp < SHIELD_HITS ? 1 : 0], Math.round(x - w / 2), Math.round(y - KITE_H / 2), w, KITE_H);
    }
}
/** The last barrier is closed: a red ring ties the shields, as long as one is standing */
function drawSeal(front) {
    if (!sealed())
        return;
    const [cx, cy] = [bossCenter(), boss.y + boss.h / 2 + ORBIT_DROP];
    for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        if (Math.sin(a) >= 0 !== front)
            continue;
        const lit = (i + Math.floor(boss.spin * 8)) % 6 < 3;
        box(lit ? '#ff9a6a' : '#c8202c', cx + Math.cos(a) * ORBIT_X - 1, cy + Math.sin(a) * ORBIT_Y - 1, 3, 2);
    }
}
function drawSlashes() {
    for (const slash of boss.slashes) {
        glow(slash.x + SLASH_W / 2, slash.y + 8, 40, 'rgba(255,60,40,.35)');
        g.globalAlpha = 0.35 + (0.65 * slash.hp) / SLASH_HITS; // the more damaged, the more it fades
        g.drawImage(SLASH_ART(), Math.round(slash.x), Math.round(slash.y) - 2);
        g.globalAlpha = 1;
    }
}
/** The warhorse arrives at a gallop from the edge behind him */
function drawSteed() {
    const k = Math.min(1, boss.clock / BECKON_TIME);
    const from = boss.dir > 0 ? view.left - RIDE_W / 2 : view.right + RIDE_W / 2;
    const x = from + (bossCenter() - from) * k;
    drawDravok(`steed${boss.dir < 0 ? 'L' : 'R'}${Math.floor(boss.clock / 0.09) % 4}`, x, boss.y + boss.h);
}
/** They wake up on the pedestal, leap onto the gallery and throw in turn */
function drawLancers() {
    for (const lancer of boss.lancers) {
        const { x, y } = lancerFeet(lancer);
        const { t, warn, thrown } = lancer;
        const pose = t < LANCER_WAKE
            ? 'stand'
            : !landed(lancer)
                ? 'leap'
                : warn
                    ? 'aim'
                    : thrown < 0.35
                        ? 'thrown'
                        : 'stand';
        drawSprite(LANCER_ART[pose], x - LANCER_W / 2, y - LANCER_FEET);
        const flare = t < CALL_TIME ? Math.sin((t / CALL_TIME) * Math.PI) : warn ? 0.6 : 0;
        if (flare)
            glow(x, y - 47, 9 + flare * 12, `rgba(255,50,30,${flare * 0.7})`);
    }
}
/** Where a lancer's spear is about to fall: the line of aim starts from the spear, so you can see who throws (Claudio, 2026-12-26) */
function drawMarks() {
    const ground = HERO_Y + 26;
    for (const lancer of boss.lancers) {
        if (!lancer.warn)
            continue;
        const t = LANCER_MARK - lancer.warn;
        drawAimLine(lancer.x + 7, LEDGE_FEET - 26, lancer.mark, ground, t, LANCER_MARK);
        drawAlarm(lancer.mark, t, LANCER_MARK);
    }
}
// ----- The finale: kneeling, the warhorse -----
function dravokFinale(b, t, at) {
    const { y: feet } = b.fallFrom;
    const x = clamp(b.fallFrom.x, 40, W - 40);
    const jolt = t < at.kneel ? Math.sin(t * 50) * 1.5 : 0;
    // the red light of the slit flickers and dies
    const lit = t < at.dim ? 1 : t < at.dark ? (Math.floor(t * 18) % 3 ? 0.5 : 0) : 0;
    if (lit)
        glow(x, feet - 38, 44, `rgba(255,60,40,${0.3 * lit})`);
    const dir = x > W / 2 ? 1 : -1; // it arrives from the side with more room
    const stand = x - dir * 74;
    if (t >= at.steed && t < at.gone) {
        const come = span(t, at.steed, at.halt);
        const from = dir > 0 ? view.left - RIDE_W / 2 : view.right + RIDE_W / 2;
        const px = from + (stand - from) * (1 - (1 - come) ** 2);
        const gait = come < 0.92 ? Math.floor((t - at.steed) / 0.09) % 4 : t < at.nod ? 'still' : 'bow';
        const pose = `steed${dir > 0 ? 'R' : 'L'}${gait}`;
        if (t < at.ash)
            drawDravok(pose, px, feet);
        else {
            const k = span(t, at.ash, at.gone);
            glow(px, feet - 24, 50, `rgba(255,110,40,${0.45 * Math.sin(k * Math.PI)})`);
            drawDissolve(DRAVOK_ART[pose], px - RIDE_W / 2, feet - RIDE_FEET, k, [
                '#fff0a0',
                '#ffc04a',
                '#ff5a26',
                '#a32030',
            ]);
        }
    }
    const pose = t < 0.25 ? 'thrown' : t < at.kneel ? 'rise' : t < at.dim ? 'kneel' : lit ? 'kneelLow' : 'dazed';
    drawDravok(pose, x + jolt, feet);
    drawDust(x, feet, span(t, at.kneel, at.kneel + 0.45), 26, '#8d8798');
}
// ----- The sheet -----
const dravokView = {
    glow: 'rgba(255,60,40,.3)',
    figure: (pose, cx, cy, hurt) => drawDravok(pose, cx, cy + DRAVOK_H / 2 + (hurt ? 2 : 0)),
    sounds: ['knightLaugh'],
    jobs: () => [...posesOf(DRAVOK_ART), ...posesOf(LANCER_ART)],
    floor: drawMarks,
    fight() {
        if (KNIGHT_ENTRANCE[boss.act])
            return drawThroneScene();
        drawLancers();
        drawSeal(false);
        drawShields(false);
        if (boss.act === 'windup' && boss.move === 'charge')
            drawSteed();
        drawHalo();
        drawBody(dravokPose());
        drawSeal(true);
        drawShields(true);
        if (boss.act === 'stunned')
            drawDaze(bossCenter(), boss.y - 4);
        const bar = { marks: REBUILD_AT.map((at) => 59 + 200 * at) }; // where he rebuilds the barrier
        if (boss.act === 'charge')
            bar.name = ''; // on horseback he is tall: the name would end up on his face
        drawBossBar(bar);
    },
    air: drawSlashes,
    finale: dravokFinale,
};
