"use strict";
// Kaelen, the Fallen Ranger: an even duel. He walks like the ranger, stops to draw his bow and never dodges
const SHADOW_TIME = 1.7; // from behind, in the dark
const TURN_TIME = 1.7; // he turns, the eyes light up, he plants an arrow in the ground
const EYES_AT = 0.35;
const PLANT_AT = 0.95;
const PLANT_FLIGHT = 0.35;
const DUEL_TIME = 1; // flash, announcement and music
const PLANTED_FOR = 4; // then the arrow in the ground fades
const KAELEN_PACE = 120; // the ranger does 140
const OVERSHOOT = 30; // how far he goes past the ranger's line before turning back
const IN_LINE = 24; // from here inward he is in line, and shoots
const PATIENCE = 0.8; // if he cannot get in line, he shoots anyway
const DRAW_TIME = 0.5;
const LOOSE_TIME = 0.3;
const ARROW_SPEED = 270; // like the ranger's arrows
const SECOND_ARROW = 0.25;
const TRIPLE_SPEED = 220;
const TRIPLE_FAN = [-55, 0, 55];
const RAIN_COUNT = 5;
const RAIN_WARN = 1;
const RAIN_FALL = 460;
const RUN_SPEED = 260;
const RUN_ARROWS = 5;
const RUN_LEAD = 0.5; // when running he half aims: the arrows stay scattered
const TIRED_TIME = 1.2;
// The storm, once at half health, three times over: he drops behind the wall, two rows of arrows come down, each with
// a gap elsewhere, then he climbs up above the last gap to shoot. Only then can he be hit
const LEAVE_TIME = 0.4; // to drop, and to climb back
const STORMS = 3;
const STORM_HASTE = 0.15; // each one is this much faster than the first
const STORM_ROWS = 2;
const STORM_EVERY = 0.9; // between one row and the next
const STORM_SPEED = 170;
const STORM_STEP = 16; // between one arrow and the next: the ranger does not fit
const STORM_GAP = 76; // the way through
const STORM_SHIFT = [40, 70]; // how far the gap moves from one row to the next
const STORM_FALL = 1.7; // the last row is about to reach the ground
const PEEK_TIME = 1.4; // above the wall, exposed
const PEEK_SHOT = 0.8; // when his arrow sets off
// Explosive arrow: it charges with time and sets off as soon as the current move ends
const FUSE_TIME = 12;
const BOLT_SPEED = 110;
const BOLT_HITS = 3; // arrows that make it burst in flight
const BOLT_SIZE = 16;
const BOLT_BLAST = 34; // how far it wounds the ranger
const BOLT_BACKFIRE = 70; // burst in flight: how close to him it wounds him
/** Weight of each move by health left: aimed aimed, triple triple, rain rain, run run */
const ARCHER_TABLE = [
    { above: 0.75, aimed: 65, triple: 35 },
    { above: 0.5, aimed: 45, triple: 25, rain: 30 },
    { above: 0.25, aimed: 35, triple: 20, rain: 25, run: 20 },
    { above: -1, aimed: 25, triple: 20, rain: 25, run: 30 },
];
const ARCHER_DEBUTS = [
    ['run', 0.5],
    ['rain', 0.75],
];
const paceTime = () => (desperate() ? 0.3 : secondPhase() ? 0.45 : 0.6);
const kaelenState = () => ({
    h: 36, // standing: taller than wide
    dir: 1,
    planted: null, // the arrow planted in the ground during the entrance
    quiver: [], // at which second each of the arrows still to be loosed sets off
    rain: [], // shadows on the ground: where an arrow will fall
    runFrom: 0,
    runTo: 0,
    fuse: 0,
    bolt: null, // the explosive arrow in flight
    stormed: false,
    storms: 0, // how many are left, the one under way included
    rows: 0, // rows of the storm already loosed
    gap: 0, // centre of the last gap
});
function enterKaelen() {
    act('shadow');
    playSound(55, SHADOW_TIME, 'triangle', 82);
}
const ARCHER_ENTRANCE = {
    shadow() {
        if (boss.clock >= SHADOW_TIME)
            act('turn');
    },
    turn(dt, was) {
        if (passes(was, EYES_AT))
            playSound(110, 0.8, 'sawtooth', 55);
        if (passes(was, PLANT_AT)) {
            boss.planted = { x: clamp(heroX + 16, 20, W - 20), t: 0 };
            playSound(900, 0.12, 'square', 260);
        }
        if (boss.clock >= TURN_TIME)
            unveil(140, 0.7, 'sawtooth', 560);
    },
    reveal() {
        if (boss.clock >= DUEL_TIME)
            act('walk');
    },
};
function moveKaelen(dt, was) {
    if (boss.planted)
        boss.planted.t += dt;
    if (playPose(ARCHER_ENTRANCE, dt, was))
        return;
    if (!boss.storms)
        boss.fuse += dt;
    if (boss.planted && (boss.planted.t ?? 0) > PLANTED_FOR)
        boss.planted = null;
    moveRain(dt);
    moveBolt(dt);
    if (boss?.act === 'walk' && stormDue())
        startStorm();
    if (boss)
        fightPose(ARCHER_ACTS, dt, was); // his own arrow may have brought him down
}
const ARCHER_ACTS = {
    /** He goes back and forth across the ranger's line */
    walk(dt) {
        const off = bossCenter() - heroX - 16;
        if (off * boss.dir > OVERSHOOT)
            boss.dir = -boss.dir;
        stride(KAELEN_PACE * dt);
        if (boss.fuse >= FUSE_TIME)
            return bend('bolt');
        if (boss.clock < paceTime())
            return;
        if (Math.abs(bossCenter() - heroX - 16) > IN_LINE && boss.clock < paceTime() + PATIENCE)
            return;
        boss.last = chooseMove(pickArcherMove);
        bend(boss.last);
    },
    draw() {
        if (boss.clock < DRAW_TIME)
            return;
        if (boss.move === 'run')
            return startRun();
        act('loose');
        if (boss.move === 'aimed')
            boss.quiver = secondPhase() ? [0, SECOND_ARROW] : [0];
        else if (boss.move === 'triple')
            shootFan();
        else if (boss.move === 'rain')
            startRain();
        else
            throwBolt();
        looseQuiver();
    },
    loose() {
        looseQuiver();
        if (!boss.quiver.length && boss.clock >= LOOSE_TIME)
            act('walk');
    },
    /** From one side to the other: the arrows set off at equal distances */
    run(dt) {
        const length = Math.abs(boss.runTo - boss.runFrom);
        const before = Math.abs(boss.x - boss.runFrom);
        stride(RUN_SPEED * dt);
        const after = Math.min(length, Math.abs(boss.x - boss.runFrom));
        for (let i = 0; i < RUN_ARROWS; i++) {
            const at = (length * (i + 0.5)) / RUN_ARROWS;
            if (before < at && after >= at)
                shootArrow(ARROW_SPEED, 0, RUN_LEAD);
        }
        if (Math.abs(boss.x - boss.runTo) < 1)
            act('tired');
    },
    tired() {
        if (boss.clock >= TIRED_TIME)
            act('walk');
    },
    /** He drops behind the wall */
    leave() {
        if (boss.clock < LEAVE_TIME)
            return;
        boss.rows = 0;
        act('storm');
    },
    storm() {
        const clock = boss.clock * stormPace();
        if (boss.rows < STORM_ROWS && clock >= boss.rows * STORM_EVERY)
            looseRow();
        if (clock < (STORM_ROWS - 1) * STORM_EVERY + STORM_FALL)
            return;
        boss.x = clamp(boss.gap - boss.w / 2, 4, W - boss.w - 4); // whoever went through the gap is under him
        act('back');
    },
    back() {
        if (boss.clock < LEAVE_TIME)
            return;
        act('peek');
        playSound(300, PEEK_SHOT, 'triangle', 620);
    },
    peek(dt, was) {
        if (passes(was, PEEK_SHOT))
            shootFan();
        if (boss.clock < PEEK_TIME)
            return;
        if (--boss.storms)
            return duck();
        act('walk');
    },
};
/** He advances toward dir; at the edges he turns */
function stride(step) {
    boss.walked += step;
    boss.x += step * boss.dir;
    const [left, right] = [4, W - boss.w - 4];
    if (boss.x > left && boss.x < right)
        return;
    boss.x = clamp(boss.x, left, right);
    boss.dir = boss.x === left ? 1 : -1;
}
/** He stops and draws the bow: that is the warning of every move */
function bend(move) {
    boss.move = move;
    act('draw');
    playSound(move === 'bolt' ? 160 : 300, DRAW_TIME, 'triangle', move === 'bolt' ? 900 : 620);
}
function pickArcherMove() {
    const debut = debutNow(ARCHER_DEBUTS, (move) => move !== 'rain' || !boss.rain.length);
    if (debut)
        return debut;
    const table = weightsNow(ARCHER_TABLE);
    dropLast(table, 'aimed');
    if (boss.rain.length)
        delete table.rain;
    return weighted(table);
}
// ----- Arrows -----
const bowTip = () => [bossCenter() - 3, boss.y + boss.h - 4];
/** follow: how much it follows the aim, from 0 (straight) to 1 */
function shootArrow(speed, off = 0, follow = 1, force = 1) {
    const [x, y] = bowTip();
    throwFireball(x, y, aimAt(x, y, speed) * speed * follow + off, speed, 'arrow', force);
    playSound(700, 0.08, 'square', 240);
}
function looseQuiver() {
    while (boss.quiver.length && boss.quiver[0] <= boss.clock) {
        boss.quiver.shift();
        shootArrow(ARROW_SPEED, 0, 1, BOSS_FORCE);
    }
}
const shootFan = () => TRIPLE_FAN.forEach((off) => shootArrow(TRIPLE_SPEED, off));
function startRun() {
    boss.dir = bossCenter() < W / 2 ? 1 : -1;
    boss.runFrom = boss.x;
    boss.runTo = boss.dir > 0 ? W - boss.w - 4 : 4;
    act('run');
    playSound(260, 0.35, 'square', 780);
}
// ----- The storm -----
const stormDue = () => !boss.stormed && secondPhase();
const stormPace = () => 1 + (STORMS - boss.storms) * STORM_HASTE;
function startStorm() {
    boss.stormed = true;
    boss.rain = [];
    if (boss.bolt)
        burstBolt();
    boss.storms = STORMS;
    boss.gap = heroX + 16;
    dodgeNote = DODGE_NOTE;
    duck();
}
function duck() {
    act('leave');
    playSound(500, LEAVE_TIME, 'square', 120);
}
/** A row as wide as the field; the first gap is near the ranger, then it moves by a stretch he can cover */
function looseRow() {
    const half = STORM_GAP / 2;
    const [near, far] = STORM_SHIFT;
    const shift = near + Math.random() * (far - near);
    const fits = [-1, 1].filter((side) => Math.abs(boss.gap + side * shift - W / 2) <= W / 2 - half);
    boss.gap = clamp(boss.gap + fits[(Math.random() * fits.length) | 0] * shift, half, W - half);
    for (let x = STORM_STEP / 2; x < W; x += STORM_STEP)
        if (Math.abs(x - boss.gap) >= half)
            throwFireball(x - 3, -10, 0, STORM_SPEED * stormPace(), 'arrow');
    boss.rows++;
    playSound(1300, 0.3, 'triangle', 300);
}
// ----- Rain: a shadow on the ground per arrow; one is always where the ranger is -----
function startRain() {
    const slot = W / RAIN_COUNT;
    const spot = heroX + 16;
    for (let i = 0; i < RAIN_COUNT; i++) {
        const own = Math.floor(spot / slot) === i;
        boss.rain.push({ x: own ? spot : (i + 0.2 + Math.random() * 0.6) * slot, t: 0 });
    }
    playSound(400, 0.4, 'square', 1500);
}
function moveRain(dt) {
    const waiting = runTraps(boss.rain, { warn: RAIN_WARN, live: 0 }, dt, ({ x }) => throwFireball(x - 3, -10, 0, RAIN_FALL, 'arrow'));
    if (waiting.length < boss.rain.length)
        playSound(1300, 0.35, 'triangle', 300);
    boss.rain = waiting;
}
// ----- Explosive arrow: slow, it brings down the barricade it hits; three arrows make it burst in flight -----
/** x and y are the centre */
function throwBolt() {
    const [x, y] = bowTip();
    boss.fuse = 0;
    boss.bolt = { x: x + 3, y: y + 6, vx: aimAt(x, y, BOLT_SPEED) * BOLT_SPEED, hp: BOLT_HITS };
    playSound(200, 0.4, 'sawtooth', 700);
}
function moveBolt(dt) {
    const { bolt } = boss;
    if (!bolt)
        return;
    bolt.x = clamp(bolt.x + bolt.vx * dt, 8, W - 8);
    bolt.y += BOLT_SPEED * dt;
    const box = aroundPoint(bolt, BOLT_SIZE);
    const wall = standing(box);
    const landed = bolt.y >= HERO_Y + 20 || wall || hit(box, heroBox());
    if (!landed)
        return;
    burstBolt();
    if (wall)
        damageWall(wall, WALL_HP);
    const gap = Math.hypot(Math.max(0, Math.abs(heroX + 16 - bolt.x) - 10), Math.max(0, Math.abs(HERO_Y + 13 - bolt.y) - 11));
    if (gap < BOLT_BLAST && hurtTimer <= 0 && shield <= 0)
        hurt();
}
function burstBolt() {
    const { x, y } = boss.bolt; // there is one in flight
    boss.bolt = null;
    for (let i = 0; i < 6; i++)
        boom(x + Math.cos(i) * 18, y + Math.sin(i) * 18, i % 2 ? '#ffd23f' : '#ff4b3a');
    playSound(90, 0.6, 'sawtooth', 30);
}
/** Did our arrow hit his explosive? */
function hitBolt(shot) {
    if (!boss.bolt || !hit(shot, aroundPoint(boss.bolt, BOLT_SIZE)))
        return false;
    const { bolt } = boss;
    shot.dead = true;
    good(shot, 5);
    playSound(500, 0.07, 'square', 150);
    if ((bolt.hp -= shot.pow) > 0) {
        boom(bolt.x, bolt.y, '#ff8a1e');
        return true;
    }
    burstBolt();
    const dx = Math.max(boss.x - bolt.x, 0, bolt.x - boss.x - boss.w);
    const dy = Math.max(boss.y - bolt.y, 0, bolt.y - boss.y - boss.h);
    if (Math.hypot(dx, dy) < BOLT_BACKFIRE)
        damageBoss(BOMB_DMG);
    return true;
}
// ----- The finale: seconds from the last hit, then sounds and shakes. The drawing is in render/kaelen.js -----
// the bow breaks, the eyes turn human, he bows his head and fades
const KAELEN_FINALE = {
    snap: 0.4,
    kneel: 0.75,
    calm: 1.4,
    human: 1.9,
    bow: 2.7,
    fade: 3.1,
    gone: 4,
    end: 4.5,
};
/** [second, what happens] */
const KAELEN_CUES = [
    [KAELEN_FINALE.snap, () => playSound(1100, 0.12, 'square', 160)],
    [KAELEN_FINALE.kneel, () => playThud(0.5)],
    [KAELEN_FINALE.human, () => playSound(440, 0.5, 'triangle', 660)],
    [KAELEN_FINALE.fade, () => playSound(660, 0.9, 'triangle', 1320)],
];
// ----- The sheet -----
const kaelenBoss = {
    w: 30,
    hp: 45,
    y: 82,
    song: 'fallen',
    state: kaelenState,
    enter: enterKaelen,
    move: moveKaelen,
    entrance: ['shadow', 'turn', 'reveal'],
    absent: ['leave', 'storm', 'back'],
    pardons: ['leave', 'storm', 'back'],
    arrowStops: [hitBolt],
    bombStops: [],
    blast() {
        if (boss.bolt)
            burstBolt();
    },
    finale: {
        times: KAELEN_FINALE,
        cues: KAELEN_CUES,
        clear: () => ({ rain: [], bolt: null, planted: null }),
    },
};
