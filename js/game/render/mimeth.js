"use strict";
// Mimeth, drawn: the puppet, the strings and the copied forms
const UNKNOWN = '???'; // until it is beaten, its name is unknown
const HOIST_RISE = 180; // from how high the figures come down
/** The pose of each form while it comes down or goes up */
const FORM_REST = {
    grizzak: 'ready',
    vessara: 'rest0',
    kaelen: 'front',
    dravok: 'stand',
    spiderRanger: 'front',
    spiderKnight: 'stand',
    morvane: 'rest0',
    gorm: 'whole',
    lichGolem: 'whole',
};
const tinted = {};
/** The full silhouette of a drawing, in a single colour */
function silhouette(key, canvas, color) {
    return (tinted[key + color] ??= offscreen(canvas.width, canvas.height, () => {
        g.drawImage(canvas, 0, 0);
        g.globalCompositeOperation = 'source-in';
        box(color, 0, 0, canvas.width, canvas.height);
    }));
}
const formShade = (form, pose = FORM_REST[form]) => silhouette(form + pose, FORM_ART[form][pose], '#05030a');
/** A form with its feet on the ledge, or hanging lower; lift: how far it is moved vertically */
const showForm = (form, pose, cx, lift = 0, art) => drawForm(form, pose, cx, LEDGE_FEET + (FORM_SHAPES[form].hang || 0) + lift, art);
/** The pose of each form: the copied ones use the real boss's poses */
const FORM_POSES = {
    grizzak: grizzakPose,
    vessara: vessaraPose,
    kaelen: kaelenPose,
    dravok: dravokPose,
    morvane: morvanePose,
    gorm: () => gormPose(false) ?? '',
    lichGolem: () => ['lift', 'toss'].includes(boss.act) ? 'raise' : `rest${Math.floor(boss.clock / 0.3) % 2}`,
    spiderRanger: () => ({ draw: 'draw', loose: 'loose', jump: 'jump' })[boss.act] || 'front', // by the move under way
    spiderKnight: () => boss.act === 'windup'
        ? 'heave'
        : boss.act === 'strike'
            ? 'stand'
            : `walk${Math.floor(boss.walked / 9) % 2}`,
};
// it is asked only while a form is worn
const formPose = () => FORM_POSES[boss.form]();
const easeOut = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
const dollRest = () => `rest${Math.floor(boss.clock / 0.4) % 2}`;
function drawMimethFight() {
    const form = boss.form; // it wears one in every pose drawn here
    const { act: pose, clock } = boss;
    const cx = bossCenter();
    const jolt = boss.hurt > 0 ? 2 : 0;
    const feet = LEDGE_FEET + jolt;
    const lowered = (from, time) => -HOIST_RISE * (1 - easeOut((clock - from) / time));
    const raised = () => -HOIST_RISE * Math.min(1, clock / HOIST_TIME) ** 2;
    if (pose === 'strings') {
        for (const dx of [-27, -12, 12, 27])
            drawString(cx + dx, 78 * (clock / STRINGS_TIME), cx);
        return;
    }
    if (pose === 'parade') {
        const form = PARADE[Math.min(PARADE.length - 1, Math.floor(clock / PARADE_STEP))];
        const t = clock % PARADE_STEP;
        const up = Math.max(0, (t - PARADE_STEP) / 0.12 + 1) ** 2;
        return showForm(form, FORM_REST[form], cx, -HOIST_RISE * (1 - easeOut(t / 0.2) + up), formShade(form));
    }
    if (pose === 'lowered')
        return drawMimeth('hoist', cx, feet + lowered(0, 0.4), silhouette('hoist', MIMETH_ART.hoist, '#05030a'));
    if (pose === 'bow')
        return drawMimeth('bow', cx, feet);
    if (pose === 'reveal')
        return drawMimeth(clock < 0.8 ? 'show' : dollRest(), cx, feet);
    if (pose === 'exit')
        return boss.before
            ? showForm(boss.before, FORM_REST[boss.before], cx, raised())
            : drawMimeth('hoist', cx, feet + raised());
    if (pose === 'shade' || pose === 'bare')
        return drawMasque(jolt);
    if (pose === 'gone')
        return drawReturnFlame();
    if (!absent())
        drawHalo();
    if (pose === 'swap' || pose === 'retire') {
        // first the previous one goes up, then the next one comes down, still in shadow
        if (clock < HOIST_TIME)
            return boss.before
                ? showForm(boss.before, FORM_REST[boss.before], cx, raised())
                : drawMimeth('hoist', cx, feet + raised());
        if (pose === 'retire')
            return drawMimeth('hoist', cx, feet + lowered(HOIST_TIME, RETIRE_TIME - HOIST_TIME));
        return showForm(form, FORM_REST[form], cx, lowered(HOIST_TIME, SWAP_TIME - HOIST_TIME), formShade(form));
    }
    if (pose === 'fling')
        return drawMimeth(clock < FLING_AT ? 'show' : 'fling', cx, feet);
    if (pose === 'stunned') {
        drawCutStrings(cx, clock);
        drawMimeth(`heap${Math.floor(clock / 0.25) % 2}`, cx, feet);
        if (clock < 0.8)
            drawFlyingShards(cx, 55, clock, 10);
        return drawDaze(cx, LEDGE_FEET - 62);
    }
    drawShields(false);
    if (pose === 'dodge') {
        for (const [back, alpha] of [
            [24, 0.18],
            [12, 0.35],
        ]) {
            g.globalAlpha = alpha;
            showForm(form, formPose(), cx - boss.dodgeDir * back);
        }
        g.globalAlpha = 1;
    }
    const lift = boss.act === 'jump' ? boss.y - boss.base : 0;
    const shake = pose === 'shroud' ? Math.sin(clock * 60) * Math.min(1.5, clock * 2) : 0;
    if (pose === 'fade')
        g.globalAlpha = Math.max(0, 1 - clock / FADE_OUT);
    showForm(form, formPose(), cx + shake, jolt + lift);
    // just lowered it flashes white: for now the hits bounce off
    if (veiled() && Math.floor(boss.formTime / 0.1) % 2 === 0) {
        const art = silhouette(form + formPose(), FORM_ART[form][formPose()], '#f4efff');
        g.globalAlpha *= 0.7;
        showForm(form, formPose(), cx + shake, jolt + lift, art);
        g.globalAlpha = pose === 'fade' ? Math.max(0, 1 - clock / FADE_OUT) : 1;
    }
    if (boss.form === 'gorm')
        Object.values(boss.arms).forEach(drawGormArm);
    if (boss.form === 'lichGolem')
        [-1, 1].forEach(drawStoneHand);
    if (boss.form === 'morvane')
        drawSkulls();
    g.globalAlpha = 1;
    drawShields(true);
}
/** The silhouette under way comes down in the dark, lights up when it strikes and goes back up */
function drawMasque(jolt) {
    const form = PARADE[boss.shade];
    const dark = boss.act === 'shade';
    const up = dark ? 0 : Math.max(0, (boss.clock - BARE_TIME) / 0.2 + 1) ** 2;
    const lift = -HOIST_RISE * (dark ? 1 - easeOut(Math.min(1, boss.clock / 0.3)) : up);
    glow(boss.spot, LEDGE_FEET - 24 + lift, 46, 'rgba(230,220,255,.45)');
    for (const dx of [-12, 12])
        drawString(boss.spot + dx, LEDGE_FEET - 50 + lift, boss.spot);
    showForm(form, FORM_REST[form], boss.spot, lift + jolt, dark ? formShade(form) : undefined);
}
/** Gorm's fist beside Morvane; when it is raised and has not thrown yet, it holds the boulder */
function drawStoneHand(side) {
    const { x, y } = stoneHand(side);
    const loaded = boss.act === 'lift' || (boss.act === 'toss' && side > 0 && boss.clock < SECOND_BOULDER);
    if (loaded)
        drawSprite(FADED_STONE.boulder, x - 17, y - 40);
    drawSprite(FADED_STONE.fist, x - 21, y - 17);
}
/** The cut strings withdraw upward */
function drawCutStrings(cx, t) {
    const left = 58 - t * 200;
    if (left > 0)
        for (const dx of [-27, -12, 12, 27])
            drawString(cx + dx, left, cx);
}
/** Shards of the mask flying off: scenery only, they do not wound */
function drawFlyingShards(cx, cy, t, count) {
    const frames = SHOT_LOOKS.mask.frames; // the mask spins
    for (let i = 0; i < count; i++) {
        const a = i * 2.4;
        const v = (55 + ((i * 37) % 60)) * t;
        drawSprite(frames[(i + Math.floor(t * 12)) % 8], cx + Math.cos(a) * v - 9, cy + Math.sin(a) * v + 110 * t * t - 9);
    }
}
/** It goes mad from one form to another, the strings snap, it falls to pieces; only now can its name be read */
function drawUnravel(b, clock, { frenzy, snap, heap, end }) {
    const cx = b.x + b.w / 2;
    if (clock < frenzy) {
        const form = PARADE[Math.floor(clock / FRENZY_STEP) % PARADE.length];
        return showForm(form, FORM_REST[form], cx + Math.sin(clock * 50) * 2);
    }
    if (clock < snap)
        return drawMimeth('show', cx + Math.sin(clock * 60), LEDGE_FEET);
    if (clock < heap) {
        drawCutStrings(cx, clock - snap);
        drawMimeth(`heap${Math.floor(clock / 0.25) % 2}`, cx, LEDGE_FEET);
        if (clock - snap < 0.8)
            drawFlyingShards(cx, 60, clock - snap, 6);
        return;
    }
    drawMimeth('dead', cx, LEDGE_FEET);
    if (clock - heap < 0.9)
        drawFlyingShards(cx, 95, clock - heap, 14);
    if (clock - heap > 0.6 && clock < end) {
        const name = tr('bosses')[MIMETH];
        text(name, 190, fitSize(name, 22, W - 30), '#ffd23f');
    }
}
// ----- The sheet -----
const mimethView = {
    glow: 'rgba(230,220,255,.28)',
    jobs: () => [MIMETH_ART, ...Object.values(FORM_ART)].flatMap(posesOf),
    stone: () => FADED_STONE,
    announce: () => gothic(UNKNOWN, 256, 40),
    floor() {
        drawWebPatches();
        if (isStone())
            drawGormGround();
    },
    fight() {
        drawMimethFight();
        // the forms come right under the bar: the "???" sits to the side
        if (!entering() || boss.act === 'reveal')
            drawBossBar({ name: UNKNOWN });
    },
    air() {
        drawFlyingWebs();
        drawSlashes();
        if (boss.row)
            drawSouls();
        drawBoulders();
    },
    finale: drawUnravel,
};
