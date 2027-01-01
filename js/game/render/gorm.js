"use strict";
// Gorm, drawn: the heap of boulders, the arms, the rockslide
/** Which drawing of Gorm to show; cracks: from half health down he cracks */
function gormPose(cracks = true) {
    const { act: pose, clock } = boss;
    const worn = cracks && life() <= 0.5 ? 'Worn' : '';
    if (pose === 'bellow')
        return clock > 0.1 && clock < 1.2 ? 'roar' : 'stand';
    if (pose === 'reveal')
        return 'roar';
    if (pose === 'stunned')
        return `dazed${worn}`;
    if (pose === 'core')
        return `${clock > 0.25 ? 'core' : 'strain'}${worn}`;
    if (pose === 'stomp')
        return `${clock < 0.25 ? 'stepL' : 'strain'}${worn}`;
    if (['lift', 'heave', 'planted'].includes(pose))
        return `strain${worn}`;
    if (pose === 'walk' && clock < TREAD_TIME && boss.to !== boss.treadFrom)
        return `${boss.to < boss.treadFrom ? 'stepL' : 'stepR'}${worn}`;
    return `${Math.floor(Date.now() / 600) % 2 ? 'breath' : 'stand'}${worn}`;
}
/** His stones, or the faded ones of whoever copies him */
// only the golem, and whoever copies him, draws with stone
const stoneArt = () => bossView().stone();
/** An arm: the trail of the runes, the two boulders and the fist; lost, only a spark on the shoulder remains */
function drawGormArm(arm) {
    const stone = stoneArt();
    const from = armShoulder(arm);
    if (arm.hp <= 0) {
        if (Math.floor(Date.now() / 90) % 5 === 0)
            box('#4fd0f5', from.x + Math.random() * 6 - 3, from.y + Math.random() * 6, 2, 2);
        return;
    }
    const fist = fistSpot(arm);
    const shaking = (boss.act === 'heave' && arm === boss.arms.pound) || (boss.act === 'planted' && boss.clock < PRY_TIME);
    const jolt = shaking ? Math.sin(boss.clock * 70) : 0;
    g.strokeStyle = 'rgba(79,208,245,.75)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(from.x, from.y);
    for (const link of armLinks(arm))
        g.lineTo(link.x, link.y);
    g.lineTo(fist.x + jolt, fist.y);
    g.stroke();
    for (const link of armLinks(arm))
        drawSprite(stone.link, link.x - 11, link.y - 10);
    if (boss.act === 'lift' && arm === boss.arms.rock)
        drawSprite(stone.boulder, fist.x - 17, fist.y - 40);
    drawSprite(arm.hp <= ARM_HITS / 2 ? stone.fistWorn : stone.fist, fist.x - 21 + jolt, fist.y - 17);
}
function drawGormFigure() {
    const cx = bossCenter();
    const feet = boss.y + boss.h;
    // below the ledge a slab torn from the rock holds him up
    if (feet > GORM_LEDGE + 1) {
        glow(cx, feet + 8, 46, 'rgba(79,208,245,.3)');
        drawSprite(GORM_ART.slab, cx - 37, feet - 3);
    }
    drawBody(gormPose());
    if (boss.act === 'core' && boss.clock > 0.25)
        glow(cx, boss.y + 24, 34 + Math.sin(boss.clock * 20) * 4, 'rgba(110,225,255,.55)');
    Object.values(boss.arms).forEach(drawGormArm);
}
// Where the entrance boulders stop relative to his axis, from bottom to top: [dx, height above the feet]
const HEAP_SPOTS = [
    [-24, 10],
    [22, 11],
    [-2, 12],
    [-13, 28],
    [14, 29],
    [0, 43],
    [34, 9],
];
/** The boulders fall and pile up; the runes light up; the heap shakes and becomes him */
function drawGormEntrance() {
    const { act: pose, clock } = boss;
    const cx = bossCenter();
    const feet = boss.y + boss.h;
    cover(`rgba(3,2,8,${pose === 'heap' ? Math.min(0.45, clock) : 0.45})`);
    if (pose === 'bellow') {
        glow(cx, boss.y + 20, 70, 'rgba(110,220,255,.3)');
        return drawGormFigure();
    }
    if (pose === 'assemble' && clock > 0.35) {
        // he straightens up: from the heap to the standing figure
        const k = Math.min(1, (clock - 0.35) / 0.4);
        glow(cx, boss.y + 24, 40 + 30 * k, `rgba(140,235,255,${0.8 - 0.5 * k})`);
        if (k < 0.5)
            return drawGorm('waking', cx, feet);
        return drawGormFigure();
    }
    const pull = pose === 'assemble' ? clock / 0.35 : 0;
    HEAP_SPOTS.forEach(([dx, up], i) => {
        const landed = pose === 'heap' ? clamp((clock - i * HEAP_EVERY) / HEAP_EVERY, 0, 1) : 1;
        if (!landed)
            return;
        const x = cx + dx * (1 - pull * 0.4) + (pull ? Math.sin(clock * 60 + i) : 0);
        const y = -20 + (feet - up + 20) * landed ** 2;
        drawSprite(GORM_ART[i % 2 ? 'boulderWorn' : 'boulder'], x - 17, y - 17);
        if (pose === 'heap' || clock * 7 < i)
            return;
        glow(x, y, 16, 'rgba(79,208,245,.6)');
        box('#4fd0f5', x - 1, y - 5, 2, 10);
        box('#dcfaff', x + 1, y - 3, 3, 2);
        box('#4fd0f5', x - 4, y, 3, 2);
    });
}
const GRAVEL_TONES = ['#6d625c', '#a3968b'];
const GRAVEL_TOP = 118; // it comes loose from the height of the ledge
const GRAVEL_FALL = 0.7; // share of each pebble's turn spent falling, then it bounces
const GRAVEL_PILE = 64;
const GRAVEL_RAIN = 44;
function drawPebble(x, y, size) {
    box('#0a070d', x - 1, y - size - 1, size + 2, size + 2);
    box(GRAVEL_TONES[0], x, y - size, size, size);
    box(GRAVEL_TONES[1], x, y - size, size - 1, 1);
}
const scatter = (i) => ((i * 7919) % 97) / 97;
/** The gravel on the ground: how many pebbles, and where they may lie */
function drawPile(count, here) {
    for (let i = 0; i < count; i++) {
        const x = Math.round((i * 5.03 + scatter(i) * 4) % W);
        if (here(x))
            drawPebble(x, HERO_Y + 32 - (i % 3) * 5, 2 + (i % 4));
    }
}
/** Before the rockslide: gravel falls, bounces and piles up wherever rocks will come; the gap stays clean */
function drawGravel(left, right, t) {
    const ground = HERO_Y + 26;
    const clean = (x) => x > left - 5 && x < right + 1;
    drawPile(GRAVEL_PILE * Math.min(1, (t / ROCKFALL_WARN) * 1.2), (x) => !clean(x));
    for (let i = 0; i < GRAVEL_RAIN; i++) {
        const x = (i * 47 + 9) % W;
        // nothing hangs in mid-air at the start: each pebble comes in on its own first turn
        const turns = t * 1.25 - scatter(i) * 0.6;
        if (clean(x) || turns < 0)
            continue;
        const turn = turns % 1;
        const bounce = (turn - GRAVEL_FALL) / (1 - GRAVEL_FALL);
        const y = bounce < 0
            ? GRAVEL_TOP + (turn / GRAVEL_FALL) ** 2 * (ground - GRAVEL_TOP)
            : ground - Math.sin(bounce * Math.PI) * 16;
        const roll = bounce < 0 ? 0 : Math.round(bounce * (i % 2 ? 6 : -6));
        if (!clean(x + roll))
            drawPebble(x + roll, Math.round(y), 3 + (i % 3));
    }
}
/** The fist's shadow, and the gravel that announces the rockslide */
function drawGormGround() {
    const ground = HERO_Y + 26;
    if (boss.act === 'heave' || boss.act === 'strike') {
        const t = boss.clock + (boss.act === 'strike' ? HEAVE_TIME : 0);
        const total = HEAVE_TIME + SLAM_TIME;
        const size = Math.min(FIST_SHADES.length - 1, Math.floor((t / total) * (FIST_SHADES.length + 0.5)));
        const shade = FIST_SHADES[size][alarmRed(t, total) ? 1 : 0]();
        g.drawImage(shade, Math.round(boss.mark - shade.width / 2), Math.round(ground + 1 - shade.height / 2));
        drawAlarm(boss.mark, t, total);
    }
    if (!boss.slide) {
        // once the rocks are on their way, the gravel under each stays until it lands
        const rocks = fireballs.filter((b) => b.look === 'crag');
        if (rocks.length)
            drawPile(GRAVEL_PILE, (x) => rocks.some((b) => Math.abs(b.x + 3 - x) <= ROCKFALL_EVERY / 2));
        return;
    }
    const { gap } = boss.slide;
    const left = gap - ROCKFALL_GAP_W / 2;
    const right = gap + ROCKFALL_GAP_W / 2;
    drawGravel(left, right, boss.clock);
    // a sign over each side; under a gap at the edge of the field there is nothing to mark there
    for (const [from, to] of [
        [0, left],
        [right, W],
    ])
        if (to - from > 40)
            drawAlarm((from + to) / 2, boss.clock, ROCKFALL_WARN);
}
function drawBoulders() {
    const stone = stoneArt();
    for (const { x, y, t, hp } of boss.boulders) {
        glow(x, y, 24, 'rgba(110,210,255,.35)');
        // it rolls in jerks of a quarter turn
        g.save();
        g.translate(Math.round(x), Math.round(y));
        g.rotate((Math.floor(t * 6) % 4) * (Math.PI / 2));
        g.drawImage(hp < BOULDER_HITS ? stone.boulderWorn : stone.boulder, -17, -17);
        g.restore();
    }
}
// ----- The finale: the runes, the collapse, the mountain's gem -----
// Each boulder, from where it is in the slumped figure to where it stops, relative to the axis and the feet: [dx, height]
const RUBBLE = [
    [
        [-13, 10],
        [-20, 10],
    ],
    [
        [13, 10],
        [18, 10],
    ],
    [
        [-12, 27],
        [-13, 25],
    ],
    [
        [12, 27],
        [9, 26],
    ],
    [
        [0, 18],
        [-1, 11],
    ],
    [
        [-23, 39],
        [-37, 9],
    ],
    [
        [23, 39],
        [36, 9],
    ],
];
function gormFinale(b, t, at) {
    const { x } = b.fallFrom;
    const sunk = gormDrop(b);
    const feet = b.fallFrom.y + sunk;
    drawHeartstone(span(t, at.crack, at.cracked), span(t, at.cracked, at.out), t < at.cracked ? Math.sin(span(t, at.beat, at.beat + 0.5) * Math.PI) : 0);
    if (b.fallFrom.y > GORM_LEDGE + 1 && feet < GROUND)
        drawSprite(GORM_ART.slab, x - 37, feet - 3);
    // the arms he had left fall first
    for (const arm of Object.values(b.arms)) {
        if (arm.hp <= 0)
            continue;
        const k = span(t, at.arms, at.arms + 0.3) ** 2;
        const shoulder = b.fallFrom.y - b.h + 16;
        const loose = t >= at.arms;
        const fist = { x: x + arm.side * 47, y: feet - 17 + (loose ? 4 * k : 0) };
        for (const share of [0.3, 0.62]) {
            const hung = shoulder + (feet - 17 - shoulder) * share;
            drawSprite(GORM_ART.link, x + arm.side * (31 + 14 * share + 20 * k * (1 - share)) - 11, hung + (feet - 9 - hung) * k - 10);
        }
        drawSprite(t < at.dim ? GORM_ART.fist : GORM_ART.fistDead, fist.x - 21, fist.y - 17);
    }
    if (t < at.crumble) {
        const flicker = t > at.dim && t < at.dark && Math.floor(t * 18) % 2;
        const pose = t < at.dim || flicker ? 'strainWorn' : t < at.dark ? 'fadingWorn' : 'asleepWorn';
        drawGorm(pose, x + Math.sin(t * 60) * (t > at.dark ? 1.6 : 0.8), feet);
        return;
    }
    drawRubble(x, feet, t, at);
    drawDust(x, feet, span(t, at.crumble + 0.1, at.crumble + 0.8), 48, '#868c98');
    if (sunk)
        drawDust(x, GROUND, span(t, at.rest - 0.1, at.rest + 0.6), 60, '#a89a88');
}
/** The boulders slide down one after another; the core stays in the middle */
function drawRubble(x, feet, t, at) {
    const fall = (i) => span(t, at.crumble + i * 0.09, at.crumble + i * 0.09 + 0.28) ** 2;
    RUBBLE.forEach(([[fx, fup], [dx, up]], i) => {
        const k = fall(i);
        drawSprite(GORM_ART[i % 2 ? 'boulderWorn' : 'boulder'], x + fx + (dx - fx) * k - 17, feet - fup - (up - fup) * k - 17);
    });
    // the last beat, then it is a stone like the others
    const beat = Math.sin(span(t, at.beat, at.beat + 0.5) * Math.PI);
    if (beat > 0)
        glow(x, feet - 24, 26 + 34 * beat, `rgba(110,225,255,${0.8 * beat})`);
    drawSprite(t < at.beat + 0.5 ? GORM_ART.crystal : GORM_ART.crystalDead, x - 12, feet - 34);
    // the head rolls down from the heap and stops in front
    const roll = span(t, at.crumble + 0.25, at.crumble + 0.85);
    drawSprite(GORM_ART.head, x - 18 + 41 * roll, feet - 62 + 27 * roll ** 2 - Math.sin(roll * Math.PI) * 5);
}
// ----- The sheet -----
const gormView = {
    glow: 'rgba(110,220,255,.28)',
    figure: (pose, cx, cy, hurt) => drawGorm(pose, cx, cy + 31 + (hurt ? 1 : 0)),
    sounds: ['golemRoar'],
    jobs: () => posesOf(GORM_ART).concat(HEARTSTONE_DEAD),
    stone: () => GORM_ART,
    floor: drawGormGround,
    fight() {
        if (GORM_ENTRANCE[boss.act] && boss.act !== 'reveal')
            return drawGormEntrance();
        drawHalo();
        drawGormFigure();
        if (boss.act === 'stunned')
            drawDaze(bossCenter(), boss.y + 2);
        drawBossBar();
    },
    air: drawBoulders,
    finale: gormFinale,
    /** Once the mountain's gem is out, the backdrop is still */
    still: (b) => b.act === 'dying' && b.clock > GORM_FINALE.cracked,
};
