"use strict";
// Dravok, the Black Shield: a barrier of shields circles him. Broken entirely, he is stunned; twice he rebuilds it
const DRAVOK_H = 48; // the hittable part; the bottom is the height of the feet
// Entrance: on the backdrop's throne, then a leap onto the gallery
const THRONE_FEET = 282;
const SEATED_TIME = 1.5;
const GAZE_TIME = 1.1; // he looks up: the slit lights up
const RISE_TIME = 0.7;
const KNIGHT_LAUGH_TIME = 1.9;
const LEAP_CROUCH = 0.25;
const LEAP_TIME = 0.75; // run-up included
const LEAP_ARC = 34;
const CROWN_TIME = 1.1; // sword to the sky: flash, announcement, music and shields
// Barrier
const SHIELD_COUNT = 6;
const LAST_SHIELDS = 10; // at 25%: the closed barrier, a shield per arrow, but nothing wounds him until it is all broken
const SHIELD_HITS = 2;
const SHIELD_TURN = 3; // seconds for one turn
const ORBIT_X = 40;
const ORBIT_Y = 34;
const ORBIT_DROP = 5; // the centre of the turn is a little below his: the name is up there
const ORBIT_GROW = 0.4; // how long they take to open out from the centre
const SHIELD_W = 18;
const SHIELD_H = 20;
const DAZE_TIME = 3; // chosen by Claudio
const SEAL_DAZE = 1.5; // after the last barrier: a window, not a gift (Claudio, 2026-12-31)
const REBUILD_AT = [0.55, 0.25];
const BLAST_SHIELDS = 3; // how many our explosive arrow breaks
const MARCH_SPEED = 80;
const BRISK_SPEED = 100; // from 55%
const FURIOUS_SPEED = 120; // from 25%, when the lancers are gone
const AIM_TIME = 0.45; // the warning before every attack
const FOLLOW_TIME = 0.4;
const LANCE_SPEED = 230;
const LANCE_GAP = 0.35; // between one spear and the next
// The fan: five spears together, the middle one aims at the ranger
const FAN_TIME = 0.6; // the warning, with the three spears in the fist
const FAN_SPREAD = 55; // how far they spread: on the ground you can pass between one and the next
// The lancer knights: the two suits of armour of the hall, which take the field only once
const SUIT_SPOTS = [84, 236]; // where they stand in the backdrop (js/art/scenes/knight.js)
const SUIT_FEET = 342;
const LANCER_SPOTS = [38, W - 38];
const LANCER_HITS = 3;
const LANCER_POINTS = 100;
const LANCER_WAKE = 0.8; // the eyes light up
const LANCER_LEAP = 0.6;
const CALL_TIME = LANCER_WAKE + LANCER_LEAP;
const LANCER_EVERY = 1.5; // they throw in turn
const LANCER_MARK = 0.75; // how long the mark on the ground shows before the spear
const LANCER_BOX = { w: 24, h: 46 };
const LANCED_PAUSE = 1.2; // with them on the field Dravok takes it easy
let suitsAwake = false; // the pedestals are empty
const SLASH_W = 70;
const SLASH_DEPTH = 15; // how far the belly sits below his height
const SLASH_SPEED = 180;
const SLASH_HITS = 5;
const SLASH_CUTS = 7; // the part that wounds follows the curve, in segments
const SLASH_COUNT = 2;
const SLASH_GAP = 0.9; // between one slash and the next: the time to step out of the first
const BECKON_TIME = 0.9; // the hooves drawing closer
const CHARGE_SPEED = 230;
const RUBBLE_GAP = 48; // distance between two stones: you fit between one and the next
const RUBBLE_SPEED = 150;
const GALLERY_Y = 122;
const HURL_SPEED = 190;
const HURL_TIME = 2.5;
const HURL_RETURN = 320;
const HURL_ROOF = 135;
/** Weight of each move by health left: lance spear, fan fan, slash slash, charge charge, hurl thrown shield */
const KNIGHT_TABLE = [
    { above: 0.75, lance: 60, slash: 40 },
    { above: 0.55, lance: 45, slash: 25, charge: 30 },
    { above: 0.25, lance: 20, fan: 10, slash: 20, charge: 25, hurl: 25 },
    { above: -1, lance: 20, fan: 10, slash: 20, charge: 30, hurl: 20 },
];
const KNIGHT_DEBUTS = [
    ['fan', 0.55],
    ['hurl', 0.55],
    ['charge', 0.75],
];
const BREATHER = 1.3; // after the slashes the ranger catches his breath
function marchTime() {
    if (boss.last === 'slash')
        return BREATHER;
    if (boss.lancers.length)
        return LANCED_PAUSE;
    return desperate() ? 0.3 : life() <= 0.55 ? 0.5 : 0.7;
}
const dravokState = () => ({
    h: DRAVOK_H,
    y: THRONE_FEET - DRAVOK_H,
    dir: 1,
    shields: [], // { hp, slot, of, t, fly }: slot is the place in the turn, fly when it is thrown
    spin: 0,
    sealed: false, // the last barrier lets nothing through
    rebuilt: 0, // how many times he has already rebuilt the barrier
    slashes: [], // { x, y, hp, vx }
    swings: [], // at which second each of the slashes still to be dealt sets off
    lances: [], // at which second each of those still to be thrown sets off
    called: false, // he has already called the lancers
    lancers: [], // { x, from, hp, t, mark, warn, thrown }: mark is the column marked on the ground
    lancerIn: 0, // how long until the next mark
    lancerTurn: 0,
    laps: 0, // crossings still to make in the charge
    column: 0, // where the stones fall: one column passes through the ranger
});
function enterDravok() {
    suitsAwake = false;
    act('throne');
}
function moveDravok(dt, was) {
    if (playPose(KNIGHT_ENTRANCE, dt, was))
        return;
    boss.spin += (dt * Math.PI * 2) / SHIELD_TURN;
    for (const iron of boss.shields)
        iron.t += dt;
    if (playPose(KNIGHT_REVEAL, dt, was))
        return;
    moveSlashes(dt);
    moveHurled(dt);
    moveLancers(dt);
    fightPose(KNIGHT_ACTS, dt, was);
}
const KNIGHT_ENTRANCE = {
    throne() {
        if (boss.clock < SEATED_TIME)
            return;
        act('gaze');
        playSound(70, 0.9, 'sawtooth', 45);
    },
    gaze() {
        if (boss.clock < GAZE_TIME)
            return;
        act('rise');
        playSound(110, 0.25, 'square', 60);
    },
    rise() {
        if (boss.clock < RISE_TIME)
            return;
        act('laugh');
        playKnightLaugh();
    },
    laugh() {
        if (boss.clock >= KNIGHT_LAUGH_TIME)
            act('leap');
    },
    leap(dt, was) {
        if (passes(was, LEAP_CROUCH))
            playSound(160, 0.4, 'square', 620);
        const k = clamp((boss.clock - LEAP_CROUCH) / (LEAP_TIME - LEAP_CROUCH), 0, 1);
        const from = THRONE_FEET - DRAVOK_H;
        boss.y = from + (boss.base - from) * k - Math.sin(k * Math.PI) * LEAP_ARC;
        if (k < 1)
            return;
        boss.y = boss.base;
        raiseBarrier(SHIELD_COUNT);
        unveil(90, 0.7, 'sawtooth', 380);
    },
};
/** The barrier already turns */
const KNIGHT_REVEAL = {
    reveal() {
        if (boss.clock >= CROWN_TIME)
            act('walk');
    },
};
const KNIGHT_ACTS = {
    /** He goes back and forth on the gallery, across the ranger's line */
    walk(dt) {
        prowl(knightPace() * dt);
        if (desperate() && !boss.called)
            return callLancers();
        if (boss.clock < marchTime())
            return;
        boss.next ||= chooseMove(pickKnightMove);
        // the charge waits for a clear field: together with other shots it would be unfair
        if (boss.next === 'charge' && !fieldClear())
            return;
        boss.move = boss.last = boss.next;
        boss.next = '';
        act('windup');
        if (boss.move === 'charge') {
            boss.dir = bossCenter() < W / 2 ? 1 : -1;
            return playSound(75, BECKON_TIME, 'square', 150);
        }
        if (boss.move === 'fan')
            return playSound(240, FAN_TIME, 'square', 900);
        playSound(boss.move === 'lance' ? 300 : 170, AIM_TIME, 'triangle', 640);
    },
    windup() {
        if (boss.clock < ({ charge: BECKON_TIME, fan: FAN_TIME }[boss.move] || AIM_TIME))
            return;
        if (boss.move === 'charge')
            return startCharge();
        act('strike');
        boss.struck = 0; // when the last slash set off
        if (boss.move === 'lance')
            boss.lances = [0, LANCE_GAP];
        else if (boss.move === 'fan')
            throwFan();
        else if (boss.move === 'slash')
            boss.swings = Array.from({ length: SLASH_COUNT }, (_, i) => i * SLASH_GAP);
        else
            hurlShield();
        throwLances();
        throwSwings();
    },
    strike() {
        throwLances();
        throwSwings();
        if (!boss.lances.length && !boss.swings.length && boss.clock >= boss.struck + FOLLOW_TIME)
            act('walk');
    },
    charge(dt) {
        const was = bossCenter();
        march(boss.dir, CHARGE_SPEED * dt);
        dropRubble(was, bossCenter());
        if (boss.x > 4 && boss.x < W - boss.w - 4)
            return;
        if (--boss.laps <= 0)
            return act('walk');
        boss.dir = -boss.dir;
        boss.column = heroX + 16;
        playSound(75, 0.3, 'square', 150);
    },
    /** The sword to the sky while the suits of armour leap up */
    call() {
        if (boss.clock >= CALL_TIME)
            act('walk');
    },
    stunned() {
        if (boss.clock < (boss.sealed ? SEAL_DAZE : DAZE_TIME))
            return;
        act('walk');
        rebuildBarrier();
    },
};
const knightPace = () => boss.lancers.length
    ? MARCH_SPEED
    : desperate()
        ? FURIOUS_SPEED
        : life() <= 0.55
            ? BRISK_SPEED
            : MARCH_SPEED;
/** He passes the ranger's line and turns back. With the lancers on the field he stays between them */
function prowl(step) {
    const [left, right] = boss.lancers.length
        ? [LANCER_SPOTS[0] + 30, LANCER_SPOTS[1] - 30 - boss.w]
        : [4, W - boss.w - 4];
    if ((bossCenter() - heroX - 16) * boss.dir > OVERSHOOT)
        boss.dir = -boss.dir;
    if (boss.x <= left)
        boss.dir = 1;
    if (boss.x >= right)
        boss.dir = -1;
    march(boss.dir, step);
}
function march(dir, step) {
    boss.walked += step;
    boss.x = clamp(boss.x + dir * step, 4, W - boss.w - 4);
}
const fieldClear = () => !fireballs.length && !boss.slashes.length && !boss.shields.some((iron) => iron.fly);
function pickKnightMove() {
    const armed = boss.shields.some((iron) => !iron.fly);
    const ready = { hurl: armed, charge: !boss.lancers.length };
    const debut = debutNow(KNIGHT_DEBUTS, (move) => ready[move] !== false);
    if (debut)
        return debut;
    const table = weightsNow(KNIGHT_TABLE);
    // with no shields to throw, the spear in their place
    if (table.hurl && !armed) {
        table.lance = (table.lance ?? 0) + table.hurl;
        delete table.hurl;
    }
    // with the lancers no slashes, and no horse: it would run them over
    if (boss.lancers.length) {
        delete table.slash;
        delete table.charge;
    }
    dropLast(table, 'lance');
    return weighted(table);
}
// ----- Barrier -----
function raiseBarrier(count, hp = SHIELD_HITS) {
    boss.shields = Array.from({ length: count }, (_, slot) => ({
        hp,
        slot,
        of: count,
        t: 0,
        fly: null,
    }));
    playSound(500, 0.4, 'square', 1100);
}
/** The centre of a shield, circling him or thrown */
function shieldSpot(iron) {
    if (iron.fly)
        return iron.fly;
    const angle = boss.spin + (iron.slot / iron.of) * Math.PI * 2;
    const out = Math.min(1, iron.t / ORBIT_GROW);
    return {
        x: bossCenter() + Math.cos(angle) * ORBIT_X * out,
        y: boss.y + boss.h / 2 + ORBIT_DROP + Math.sin(angle) * ORBIT_Y * out,
    };
}
function shieldBox(iron) {
    const { x, y } = shieldSpot(iron);
    return { x: x - SHIELD_W / 2, y: y - SHIELD_H / 2, w: SHIELD_W, h: SHIELD_H };
}
/** The shield touched by box, if any */
const shieldAt = (box) => boss.shields.find((iron) => hit(box, shieldBox(iron)));
/** force: how many hits it is worth; when the last one breaks, the sheet says what happens to him */
function crackShield(iron, force = 1) {
    const { x, y } = shieldSpot(iron);
    iron.hp -= force;
    if (iron.hp > 0) {
        boom(x, y, '#8d99bd');
        return playSound(1300, 0.08, 'square', 900);
    }
    boss.shields = boss.shields.filter((o) => o !== iron);
    boom(x, y, '#f0c64a');
    boom(x, y, '#8d99bd');
    playSound(700, 0.25, 'square', 120);
    if (!boss.shields.length)
        bossCard().unshielded(); // who has shields says what follows
}
/** The last shield broken */
function dazeDravok() {
    act('stunned');
    boss.lances = [];
    boss.swings = [];
    boss.next = '';
    flash = 0.15;
    playSound(1200, 0.6, 'square', 90);
}
/** At 55% and at 25% the barrier comes back whole; if he is stunned, only when he recovers */
function rebuildBarrier() {
    if (boss.act === 'stunned')
        return;
    const due = REBUILD_AT.filter((at) => life() <= at).length;
    if (due <= boss.rebuilt)
        return;
    boss.rebuilt = due;
    boss.sealed = due === REBUILD_AT.length;
    if (boss.sealed)
        raiseBarrier(LAST_SHIELDS, 1);
    else
        raiseBarrier(SHIELD_COUNT);
}
/** Behind the last barrier nothing wounds him: every shield has to go (Claudio, 2026-12-31) */
const sealed = () => Boolean(boss.sealed) && boss.shields.length > 0;
/** The arrow that slips between two shields bounces off */
const hitSeal = (shot) => sealed() && hit(shot, boss) && bounceArrow(shot);
/** Our explosive: breaks the few shields closest to the blast, and the slash */
function blastBarrier(x, y) {
    boss.slashes = [];
    const far = (iron) => Math.hypot(shieldSpot(iron).x - x, shieldSpot(iron).y - y);
    const near = boss.shields.filter((iron) => far(iron) < BOMB_RADIUS).sort((a, b) => far(a) - far(b));
    for (const iron of near.slice(0, BLAST_SHIELDS))
        crackShield(iron, SHIELD_HITS);
}
/** Did the arrow hit a shield or the slash? */
function hitIron(shot) {
    const iron = shieldAt(shot);
    const slash = iron ? undefined : boss.slashes.find((o) => slashBoxes(o).some((cut) => hit(shot, cut)));
    if (!iron && !slash)
        return false;
    shot.dead = true;
    good(shot, iron && iron.hp <= shot.pow ? FOE_POINTS : 5);
    if (iron)
        crackShield(iron, shot.pow);
    else {
        boom(shot.x + 3, shot.y, '#ff5a4a');
        playSound(500, 0.07, 'square', 150);
        const cut = slash; // no shield, so it was the slash
        if ((cut.hp -= shot.pow) <= 0)
            boss.slashes = boss.slashes.filter((o) => o !== slash);
    }
    return true;
}
// ----- Attacks -----
function throwLances() {
    while (boss.lances.length && boss.lances[0] <= boss.clock) {
        boss.lances.shift();
        const [x, y] = [bossCenter() - 3, boss.y + boss.h - 8];
        throwFireball(x, y, aimAt(x, y, LANCE_SPEED) * LANCE_SPEED, LANCE_SPEED, 'lance', BOSS_FORCE);
        playSound(420, 0.12, 'sawtooth', 130);
    }
}
/** Five in one go: the middle one aims, the others close the sides */
function throwFan() {
    const [x, y] = [bossCenter() - 3, boss.y + boss.h - 8];
    const aim = aimAt(x, y, LANCE_SPEED) * LANCE_SPEED;
    for (const i of [-2, -1, 0, 1, 2])
        throwFireball(x, y, aim + i * FAN_SPREAD, LANCE_SPEED, 'lance', BOSS_FORCE);
    playSound(520, 0.25, 'sawtooth', 110);
}
function throwSwings() {
    while (boss.swings.length && boss.swings[0] <= boss.clock) {
        boss.struck = boss.swings.shift(); // the loop checks there is one
        swing();
    }
}
/** x is its left edge. It flies to where the ranger is now, without correcting its aim */
function swing() {
    const y = boss.y + boss.h;
    boss.slashes.push({
        x: bossCenter() - SLASH_W / 2,
        y,
        vx: ((heroX + 16 - bossCenter()) * SLASH_SPEED) / (HERO_Y - SLASH_DEPTH - y),
        hp: SLASH_HITS,
    });
    playSound(900, 0.3, 'sawtooth', 160);
}
const CUT_W = SLASH_W / SLASH_CUTS;
/** The segments follow the curve of the crescent */
const slashBoxes = ({ x, y }) => Array.from({ length: SLASH_CUTS }, (_, i) => ({
    x: x + i * CUT_W,
    y: y + 12 * Math.sqrt(1 - ((i - 3) / 3.6) ** 2) - 4,
    w: CUT_W,
    h: 7,
}));
/** It breaks on the first barricade it touches and wears it at the point struck most squarely */
function moveSlashes(dt) {
    for (const slash of boss.slashes) {
        slash.y += SLASH_SPEED * dt;
        slash.x += slash.vx * dt;
        const cuts = slashBoxes(slash);
        const wall = cuts.map(standing).find(Boolean);
        if (wall) {
            const middle = slash.x + SLASH_W / 2;
            damageWall(wall, HEAVY_FORCE, middle);
            boom(middle, slash.y + 8, '#ff5a4a');
            slash.hp = 0;
        }
        else if (vulnerable() && cuts.some((cut) => hit(cut, heroBox())))
            hurt();
    }
    boss.slashes = boss.slashes.filter((slash) => slash.hp > 0 && slash.y < H);
}
function startCharge() {
    boss.laps = life() <= 0.55 ? 2 : 1;
    boss.column = heroX + 16;
    act('charge');
    playSound(120, 0.5, 'sawtooth', 320);
}
/** The hooves knock stones off the gallery, in regular columns */
function dropRubble(from, to) {
    const [left, right] = [Math.min(from, to), Math.max(from, to)];
    const first = Math.floor((left - boss.column) / RUBBLE_GAP) + 1;
    for (let x = boss.column + first * RUBBLE_GAP; x <= right; x += RUBBLE_GAP) {
        throwFireball(x - 3, GALLERY_Y, 0, RUBBLE_SPEED, 'plaster');
        playSound(95, 0.08, 'square', 60);
    }
}
/** He detaches the lowest shield and throws it at the ranger */
function hurlShield() {
    const ready = boss.shields.filter((iron) => !iron.fly);
    if (!ready.length)
        return; // broken during the warning
    const iron = ready.reduce((low, o) => (shieldSpot(o).y > shieldSpot(low).y ? o : low));
    const { x, y } = shieldSpot(iron);
    const vx = clamp(aimAt(x - 3, y, HURL_SPEED), -1.2, 1.2) * HURL_SPEED;
    iron.fly = { x, y, vx, vy: HURL_SPEED, t: 0 };
    playSound(800, 0.3, 'square', 300);
}
/** It bounces off the edges, the ground and the tops of the barricades; then it goes back to its place */
function moveHurled(dt) {
    for (const iron of boss.shields) {
        const { fly } = iron;
        if (!fly)
            continue;
        fly.t += dt;
        if (fly.t >= HURL_TIME) {
            iron.fly = null;
            const home = shieldSpot(iron);
            const away = Math.hypot(home.x - fly.x, home.y - fly.y);
            const step = HURL_RETURN * dt;
            if (away <= step)
                continue;
            fly.x += ((home.x - fly.x) * step) / away;
            fly.y += ((home.y - fly.y) * step) / away;
            iron.fly = fly;
        }
        else {
            fly.x += fly.vx * dt;
            fly.y += fly.vy * dt;
            const wall = fly.vy > 0 && standing(shieldBox(iron));
            if (wall)
                damageWall(wall, 1, fly.x);
            const bounced = wall || (fly.vy > 0 ? fly.y > HERO_Y + 18 : fly.y < HURL_ROOF);
            if (bounced)
                fly.vy = -fly.vy;
            const side = fly.x < SHIELD_W / 2 ? 1 : fly.x > W - SHIELD_W / 2 ? -1 : 0;
            if (side)
                fly.vx = side * Math.abs(fly.vx);
            if (bounced || side)
                playSound(1000, 0.07, 'square', 700);
        }
        if (vulnerable() && hit(shieldBox(iron), heroBox()))
            hurt();
    }
}
// ----- The lancer knights -----
function callLancers() {
    boss.called = suitsAwake = true;
    boss.lancers = LANCER_SPOTS.map((x, i) => ({
        x,
        from: SUIT_SPOTS[i],
        hp: LANCER_HITS,
        t: 0,
        mark: 0,
        warn: 0,
        thrown: 9,
    }));
    boss.lancerIn = CALL_TIME + 0.4;
    boss.next = '';
    act('call');
    playSound(110, CALL_TIME, 'square', 330);
}
/** Where its feet are: on the pedestal, in flight, on the gallery */
function lancerFeet({ x, from, t }) {
    const k = clamp((t - LANCER_WAKE) / LANCER_LEAP, 0, 1);
    return {
        x: from + (x - from) * k,
        y: SUIT_FEET + (LEDGE_FEET - SUIT_FEET) * k - Math.sin(k * Math.PI) * LEAP_ARC,
    };
}
const landed = (lancer) => lancer.t >= CALL_TIME;
const lancerBox = ({ x }) => ({
    x: x - LANCER_BOX.w / 2,
    y: LEDGE_FEET - LANCER_BOX.h,
    ...LANCER_BOX,
});
const lancerAt = (box) => boss.lancers.find((lancer) => landed(lancer) && hit(box, lancerBox(lancer)));
/** In turn: they mark the column where the ranger is, then throw the spear there without correcting the aim */
function moveLancers(dt) {
    boss.lancerIn -= dt;
    for (const lancer of boss.lancers) {
        const was = lancer.t;
        lancer.t += dt;
        lancer.thrown += dt;
        if (was < LANCER_WAKE && lancer.t >= LANCER_WAKE)
            playSound(200, 0.35, 'square', 640);
        if (!lancer.warn)
            continue;
        lancer.warn = Math.max(0, lancer.warn - dt);
        if (!lancer.warn)
            throwAtMark(lancer);
    }
    const ready = boss.lancers.filter(landed);
    if (boss.lancerIn > 0 || !ready.length)
        return;
    boss.lancerIn = LANCER_EVERY;
    Object.assign(ready[boss.lancerTurn++ % ready.length], { mark: heroX + 16, warn: LANCER_MARK });
    playSound(880, 0.12, 'triangle', 1200);
}
function throwAtMark(lancer) {
    const [x, y] = [lancer.x + 4, LEDGE_FEET - 26];
    lancer.thrown = 0;
    throwFireball(x, y, ((lancer.mark - 3 - x) * LANCE_SPEED) / (HERO_Y - y), LANCE_SPEED, 'lance', BOSS_FORCE);
    playSound(460, 0.12, 'sawtooth', 150);
}
function strikeLancer(lancer, force) {
    const { x, y, w, h } = lancerBox(lancer);
    lancer.hp -= force;
    boom(x + w / 2, y + h / 2, '#8792b6');
    if (lancer.hp > 0)
        return playSound(1100, 0.08, 'square', 700);
    boom(x + w / 2, y + 10, '#a32030');
    boom(x + w / 2, y + h - 8, '#f0c64a');
    playSound(600, 0.3, 'square', 90);
    boss.lancers = boss.lancers.filter((o) => o !== lancer);
}
function hitLancer(shot) {
    const lancer = lancerAt(shot);
    if (!lancer)
        return false;
    shot.dead = true;
    good(shot, lancer.hp <= shot.pow ? LANCER_POINTS : 5);
    strikeLancer(lancer, shot.pow);
    return true;
}
// ----- The finale: seconds from the last hit, then sounds and shakes. The drawing is in render/dravok.js -----
// kneeling on the sword; the warhorse reaches him, bows its head and dissolves into embers
const DRAVOK_FINALE = {
    kneel: 0.5,
    dim: 1,
    dark: 1.5,
    steed: 1.6,
    halt: 2.4,
    nod: 2.7,
    ash: 3.2,
    gone: 4.1,
    end: 4.5,
};
/** [second, what happens] */
const DRAVOK_CUES = [
    [DRAVOK_FINALE.kneel, () => playThud(0.9)],
    [DRAVOK_FINALE.dim, () => playSound(320, 0.5, 'triangle', 60)],
    ...[0, 0.18, 0.36, 0.54, 0.72].map((late) => [
        DRAVOK_FINALE.steed + late,
        () => playThud(0.35 + late / 3),
    ]),
    [DRAVOK_FINALE.ash, () => playSound(90, 0.9, 'sawtooth', 400)],
];
// ----- The sheet -----
const dravokBoss = {
    w: 34,
    hp: 60,
    y: 70,
    song: 'throne',
    state: dravokState,
    enter: enterDravok,
    move: moveDravok,
    entrance: ['throne', 'gaze', 'rise', 'laugh', 'leap', 'reveal'],
    veiled: sealed,
    arrowStops: [hitIron, hitLancer, hitSeal],
    bombStops: [shieldAt, lancerAt],
    blast(near, x, y) {
        blastBarrier(x, y);
        for (const lancer of boss.lancers.filter((o) => landed(o) && near(lancerBox(o))))
            strikeLancer(lancer, LANCER_HITS);
    },
    onHit: rebuildBarrier,
    unshielded: dazeDravok,
    finale: {
        times: DRAVOK_FINALE,
        cues: DRAVOK_CUES,
        scatter: () => [
            ...boss.shields.map((iron) => [shieldSpot(iron).x, shieldSpot(iron).y, '#8792b6']),
            ...boss.lancers.map(({ x }) => [x, LEDGE_FEET - 24, '#8792b6']),
        ],
        clear: () => ({ shields: [], slashes: [], lancers: [] }),
    },
};
