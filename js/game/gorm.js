"use strict";
// Gorm the Mountainbreaker, the Golem: slow, huge, does not dodge. He crushes the barricades; his arms can be destroyed
const GORM = 5; // its place in BOSSES
const GORM_LEDGE = 118; // the height of the feet on the ledge
// Entrance
const HEAP_TIME = 2; // the boulders fall one at a time and pile up
const HEAP_STONES = 7;
const HEAP_EVERY = 0.25;
const RUNES_TIME = 0.9; // the runes light up
const ASSEMBLE_TIME = 0.8; // the boulders join and he stands up
const BELLOW_TIME = 1.4;
const TOWER_TIME = 1;
const TREAD = 30; // one step
const TREAD_TIME = 0.5;
const GORM_REACH = 58; // his axis does not get closer than this to the edges
const SINK_STEP = 14; // below 25%, at every attack
const SINK_FLOOR = 216; // as far as the feet reach: above the barricades
const SINK_SPEED = 30;
const ARM_HITS = 24;
const ARM_REST = 0.8; // for each arm lost, the pauses shrink by this much
const BREAK_TIME = 1.5;
const FIST_W = 34;
const FIST_H = 30;
const LIFT_TIME = 0.7;
const TOSS_TIME = 0.4;
const BOULDER_SPEED = 105;
const BOULDER_SIZE = 26;
const BOULDER_HITS = 3;
const HEAVE_TIME = 0.9; // the raised fist, with its shadow on the ground
const SLAM_TIME = 0.16;
const PLANTED_TIME = 1.2;
const PRY_TIME = 0.3; // lifts it off the ground, up to the height of the rubble
const HAUL_TIME = 0.35;
const FIST_GROUND = 363;
const FIST_STUCK = 306;
const CHEST_LEAN = 18; // how far he moves from the centre toward the barricade
const ROCKFALL_WARN = 1.4;
const ROCKFALL_GAPS = [33.5, 160, 286.5]; // the three gaps between the barricades
const ROCKFALL_GAP_W = 69;
const ROCKFALL_EVERY = 20;
const ROCKFALL_SPEED = 260;
const CORE_OPENS = 0.6; // before the ring sets off
const CORE_TIME = 1.5;
const SHARDS = 13;
const SHARD_ARC = 1.2; // half a fan, in radians
const SHARD_SPEED = 125;
/** Weight of each move by health left: rock boulder, pound stomp, slide rockslide, core core */
const GORM_TABLE = [
    { above: 0.75, rock: 60, pound: 40 },
    { above: 0.5, rock: 40, pound: 30, slide: 30 },
    { above: 0.25, rock: 30, pound: 25, slide: 25, core: 20 },
    { above: -1, rock: 25, pound: 20, slide: 25, core: 30 },
];
const isGorm = () => boss?.tier === GORM;
/** It has stone arms: Gorm, or whoever copies him */
const isStone = () => Boolean(boss && bossCard().stony?.());
const armsLost = () => Object.values(boss.arms).filter((arm) => arm.hp <= 0).length;
const gormPause = () => (desperate() ? 0.6 : secondPhase() ? 0.8 : 1) * ARM_REST ** armsLost();
const gormState = () => ({
    h: 62, // the trunk; the arms have silhouettes of their own
    arms: { rock: { side: -1, hp: ARM_HITS }, pound: { side: 1, hp: ARM_HITS } },
    boulders: [], // { x, y, vx, hp, t }: x and y are the centre
    mark: 0, // where the fist falls
    slide: null, // { gap }: the rockslide about to fall
    treadFrom: 0, // from where to where the current step goes
    to: 0,
    trail: [], // the last two moves
});
function enterGorm() {
    act('heap');
}
function moveGorm(dt, was) {
    quake -= dt;
    if (playPose(GORM_ENTRANCE, dt, was))
        return;
    boss.y = Math.min(boss.base, boss.y + SINK_SPEED * dt);
    moveBoulders(dt);
    fightPose(GORM_ACTS, dt, was);
}
const GORM_ENTRANCE = {
    heap(dt, was) {
        for (let i = 0; i < HEAP_STONES; i++)
            if (passes(was, (i + 1) * HEAP_EVERY))
                rumble(0.1, 0.5 + i * 0.07);
        if (boss.clock < HEAP_TIME)
            return;
        act('kindle');
        playSound(110, RUNES_TIME, 'triangle', 440);
    },
    kindle() {
        if (boss.clock < RUNES_TIME)
            return;
        act('assemble');
        playSound(60, ASSEMBLE_TIME, 'sawtooth', 120);
    },
    assemble() {
        if (boss.clock < ASSEMBLE_TIME)
            return;
        rumble(0.2, 1);
        act('bellow');
        playGolemRoar();
    },
    bellow() {
        if (boss.clock > 0.2 && boss.clock < 1)
            quake = 0.05;
        if (boss.clock < BELLOW_TIME)
            return;
        unveil();
        rumble(0.3, 1);
    },
    reveal() {
        if (boss.clock >= TOWER_TIME)
            startWalk();
    },
};
const GORM_ACTS = {
    /** A heavy step, then he stands still until the attack */
    walk(dt, was) {
        const k = clamp(boss.clock / TREAD_TIME, 0, 1);
        if (was < TREAD_TIME) {
            const x = boss.treadFrom + (boss.to - boss.treadFrom) * k * k;
            boss.walked += Math.abs(x - boss.x);
            boss.x = x;
            if (k === 1 && boss.to !== boss.treadFrom)
                rumble(0.12);
        }
        if (boss.clock < Math.max(TREAD_TIME, gormPause()))
            return;
        if (isGorm() && desperate())
            boss.base = Math.min(SINK_FLOOR - boss.h, boss.base + SINK_STEP);
        startGormMove(chooseMove(pickGormMove));
    },
    lift() {
        if (boss.clock < LIFT_TIME)
            return;
        act('toss');
        tossBoulder();
    },
    toss() {
        if (boss.clock >= TOSS_TIME)
            startWalk();
    },
    heave() {
        if (boss.clock < HEAVE_TIME)
            return;
        act('strike');
        playSound(500, SLAM_TIME, 'sawtooth', 70);
    },
    strike() {
        if (boss.clock < SLAM_TIME)
            return;
        act('planted');
        slam();
    },
    planted() {
        if (boss.clock >= PLANTED_TIME)
            act('haul');
    },
    haul() {
        if (boss.clock >= HAUL_TIME)
            startWalk();
    },
    stomp() {
        if (boss.clock < ROCKFALL_WARN)
            return;
        dropSlide();
        startWalk();
    },
    core(dt, was) {
        if (passes(was, CORE_OPENS))
            ringOfShards();
        if (boss.clock >= CORE_TIME)
            startWalk();
    },
    stunned() {
        if (boss.clock >= BREAK_TIME)
            startWalk();
    },
};
// ----- Movement -----
const wallCenter = (wall) => wall.x + wall.w / 2;
/** The standing barricade nearest to the ranger */
const shelter = () => walls
    .filter((k) => k.hp > 0)
    .sort((a, b) => Math.abs(wallCenter(a) - heroX - 16) - Math.abs(wallCenter(b) - heroX - 16))[0];
/** The chest stays over the middle gap, on the side of the barricade to be crushed: under there he can be hit */
const gormGoal = () => shelter() ? W / 2 + Math.sign(wallCenter(shelter()) - W / 2) * CHEST_LEAN : heroX + 16;
function startWalk() {
    act('walk');
    boss.treadFrom = boss.x;
    const goal = clamp(gormGoal(), GORM_REACH, W - GORM_REACH) - boss.w / 2;
    boss.to = boss.x + clamp(goal - boss.x, -TREAD, TREAD);
}
// ----- Choice of move -----
function pickGormMove() {
    const table = weightsNow(GORM_TABLE);
    for (const name of Object.keys(boss.arms))
        if (boss.arms[name].hp <= 0)
            delete table[name];
    // never with a single move: the next new one comes early
    for (const move of ['slide', 'core'])
        if (Object.keys(table).length < 2)
            table[move] ??= 40;
    const debut = ['core', 'slide'].find((move) => table[move] && !boss.opened[move]);
    if (!debut && boss.trail.length === 2 && boss.trail[0] === boss.trail[1])
        delete table[boss.trail[0]];
    const move = debut || weighted(table);
    if (debut)
        boss.opened[debut] = true;
    boss.trail = [...boss.trail, move].slice(-2);
    return move;
}
function startGormMove(move) {
    boss.move = boss.last = move;
    if (move === 'rock') {
        act('lift');
        playSound(90, LIFT_TIME, 'square', 200);
    }
    else if (move === 'pound') {
        boss.mark = poundMark();
        act('heave');
        playSound(70, HEAVE_TIME, 'sawtooth', 260);
    }
    else if (move === 'slide') {
        boss.slide = { gap: ROCKFALL_GAPS[Math.floor(roll() * ROCKFALL_GAPS.length)] };
        act('stomp');
        rumble(ROCKFALL_WARN, 1);
    }
    else {
        act('core');
        playSound(220, CORE_OPENS, 'triangle', 1100);
    }
}
// ----- Arms: boulders held together by the runes, from shoulder to fist -----
const armShoulder = (arm) => ({ x: bossCenter() + arm.side * 31, y: boss.y + 16 });
/** The centre of the fist */
function fistSpot(arm) {
    const rest = { x: bossCenter() + arm.side * 45, y: boss.y + boss.h - 17 };
    const high = { x: bossCenter() + arm.side * 48, y: boss.y + 10 };
    const between = (a, b, k) => ({
        x: a.x + (b.x - a.x) * k,
        y: a.y + (b.y - a.y) * k,
    });
    const { act: pose, clock } = boss;
    if (arm === boss.arms.rock) {
        if (pose === 'lift')
            return between(rest, high, Math.min(1, clock / 0.35));
        if (pose === 'toss')
            return between(high, rest, clock / TOSS_TIME);
        return rest;
    }
    const ground = { x: boss.mark, y: FIST_GROUND };
    const stuck = { x: boss.mark, y: FIST_STUCK };
    if (pose === 'heave')
        return between(rest, high, Math.min(1, clock / 0.4));
    if (pose === 'strike')
        return between(high, ground, Math.min(1, clock / SLAM_TIME) ** 2);
    if (pose === 'planted')
        return between(ground, stuck, Math.min(1, clock / PRY_TIME));
    if (pose === 'haul')
        return between(stuck, rest, Math.min(1, clock / HAUL_TIME));
    return rest;
}
/** The boulders between shoulder and fist: two, more when the arm stretches down to the ground */
function armLinks(arm) {
    const from = armShoulder(arm);
    const to = fistSpot(arm);
    const spots = Math.hypot(to.x - from.x, to.y - from.y) > 90 ? [0.14, 0.3, 0.46, 0.62, 0.78] : [0.3, 0.62];
    return spots.map((k) => ({
        x: from.x + (to.x - from.x) * k + arm.side * 5 * Math.sin(k * Math.PI),
        y: from.y + (to.y - from.y) * k,
    }));
}
const fistBox = (arm) => ({
    x: fistSpot(arm).x - FIST_W / 2,
    y: fistSpot(arm).y - FIST_H / 2,
    w: FIST_W,
    h: FIST_H,
});
const armBoxes = (arm) => [fistBox(arm), ...armLinks(arm).map((link) => aroundPoint(link, 16))];
/** The still whole arm touched by box, if any */
const armAt = (box) => isStone()
    ? Object.values(boss.arms).find((arm) => arm.hp > 0 && armBoxes(arm).some((part) => hit(box, part)))
    : undefined;
/** Hits to the arm count for his health too */
function hurtArm(arm, damage) {
    if (untouchable())
        return;
    const at = fistSpot(arm);
    arm.hp -= damage;
    damageBoss(damage);
    if (isDying() || arm.hp > 0)
        return;
    arm.hp = 0;
    for (const spot of [at, ...armLinks(arm)]) {
        boom(spot.x, spot.y, '#868c98');
        boom(spot.x, spot.y, '#7fe4ff');
    }
    boss.slide = null;
    act('stunned');
    flash = 0.15;
    rumble(0.4, 1);
    playSound(300, 0.6, 'sawtooth', 40);
}
/** Did the arrow hit a boulder in flight or an arm? */
function hitStone(shot) {
    if (entering())
        return false;
    const boulder = boss.boulders.find((o) => hit(shot, aroundPoint(o, BOULDER_SIZE)));
    if (boulder) {
        shot.dead = true;
        good(shot, 5);
        playSound(500, 0.07, 'square', 150);
        boom(shot.x + 3, shot.y, '#868c98');
        if ((boulder.hp -= shot.pow) <= 0)
            shatter(boulder);
        return true;
    }
    const arm = armAt(shot);
    if (!arm)
        return false;
    shot.dead = true;
    good(shot, 0);
    boom(shot.x + 3, shot.y, '#7fe4ff');
    playSound(160, 0.08);
    hurtArm(arm, shot.pow);
    return true;
}
/** The open chest: hits there count double */
const chestForce = () => (boss.act === 'core' ? 2 : 1);
/** Our explosive: away with the boulders in flight, and four hits to the arm it touched or to the chest */
function blastGorm(box, near) {
    boss.boulders.forEach(shatter);
    const arm = armAt(box) || (!near(boss) && Object.values(boss.arms).find((o) => o.hp > 0 && near(fistBox(o))));
    if (arm)
        hurtArm(arm, BOMB_DMG);
    else
        blastBody(near);
}
// ----- Boulder -----
function tossBoulder({ x, y } = fistSpot(boss.arms.rock)) {
    boss.boulders.push({
        x,
        y: y - 14,
        vx: aimAt(x - 3, y, BOULDER_SPEED) * BOULDER_SPEED,
        hp: BOULDER_HITS,
        t: 0,
    });
    playSound(240, 0.3, 'square', 70);
}
function shatter(boulder) {
    boss.boulders = boss.boulders.filter((o) => o !== boulder);
    for (const dx of [-7, 0, 7])
        boom(boulder.x + dx, boulder.y, '#868c98');
    playThud(0.6);
}
function moveBoulders(dt) {
    for (const boulder of boss.boulders) {
        boulder.t += dt;
        boulder.x += boulder.vx * dt;
        boulder.y += BOULDER_SPEED * dt;
        const box = aroundPoint(boulder, BOULDER_SIZE);
        const wall = standing(box);
        if (wall) {
            damageWall(wall, HEAVY_FORCE, boulder.x);
            shatter(boulder);
        }
        else if ((hurtTimer <= 0 || shield > 0) && hit(box, heroBox())) {
            shatter(boulder);
            if (shield <= 0)
                hurt();
        }
        else if (boulder.y > HERO_Y + 20)
            shatter(boulder);
    }
}
// ----- Stomp -----
/** On the barricade that shelters the ranger: only once, then always where he is */
const poundMark = () => clamp(shelter() && !walls.some((k) => k.crushed) ? wallCenter(shelter()) : heroX + 16, FIST_W / 2, W - FIST_W / 2);
/** Brought down whole by the fist, until the next wave */
function crushWall(wall) {
    damageWall(wall, WALL_HP);
    wall.crushed = true;
}
function slam() {
    const box = {
        x: boss.mark - FIST_W / 2,
        y: WALL_Y - 10,
        w: FIST_W,
        h: FIST_GROUND + FIST_H / 2 - WALL_Y + 10,
    };
    for (const wall of walls)
        if (stoneHit(wall, box))
            crushWall(wall);
    for (const dx of [-14, 0, 14])
        boom(boss.mark + dx, HERO_Y + 24, '#a89a88');
    rumble(0.35, 1);
    if (vulnerable() && hit(box, heroBox()))
        hurt();
}
// ----- Rockslide -----
/** Rocks over the whole field, except in the gap */
function dropSlide() {
    const { gap } = boss.slide; // there is one in that pose
    boss.slide = null;
    for (let x = 2; x < W; x += ROCKFALL_EVERY) {
        if (x + 6 > gap - ROCKFALL_GAP_W / 2 && x < gap + ROCKFALL_GAP_W / 2)
            continue;
        throwFireball(x, -10 - Math.random() * 60, 0, ROCKFALL_SPEED, 'crag');
    }
    playSound(130, 0.8, 'sawtooth', 40);
}
// ----- Core -----
/** A regular fan of shards with two gaps, never at the ends nor close to each other */
function ringOfShards() {
    const first = 1 + Math.floor(roll() * (SHARDS - 5));
    const holes = [first, first + 2 + Math.floor(roll() * (SHARDS - 3 - first))];
    for (let i = 0; i < SHARDS; i++) {
        if (holes.includes(i))
            continue;
        const a = ((i / (SHARDS - 1)) * 2 - 1) * SHARD_ARC;
        throwFireball(bossCenter() - 3, boss.y + 36, Math.sin(a) * SHARD_SPEED, Math.cos(a) * SHARD_SPEED, 'shard');
    }
    playSound(1200, 0.4, 'square', 300);
}
// ----- The finale: seconds from the last hit, then sounds and shakes. The drawing is in render/gorm.js -----
// the runes go out, he collapses piece by piece; the core beats once more and the mountain's gem cracks
const GORM_FINALE = {
    dim: 0.4,
    arms: 0.7,
    dark: 1,
    crumble: 1.3,
    rest: 2.3,
    beat: 2.6,
    crack: 2.8,
    cracked: 3.6,
    out: 4,
    end: 4.6,
};
const SLAB_FALL = 0.35; // Gorm on the slab: how long after the collapse it comes down too
/** How far Gorm's heap has come down, if he was on the floating slab */
const gormDrop = ({ clock, fallFrom }) => fallFrom.y > GORM_LEDGE + 1
    ? Math.min(GROUND - fallFrom.y, (FALL_PULL / 2) * Math.max(0, clock - GORM_FINALE.crumble - SLAB_FALL) ** 2)
    : 0;
/** [second, what happens] */
const GORM_CUES = [
    [GORM_FINALE.dim, () => playSound(440, 0.6, 'triangle', 70)],
    [GORM_FINALE.arms + 0.3, () => rumble(0.2, 0.9)],
    ...[0.2, 0.35, 0.5, 0.65, 0.8].map((late) => [
        GORM_FINALE.crumble + late,
        () => rumble(0.2, 0.5 + late / 2),
    ]),
    [GORM_FINALE.beat, () => playSound(70, 0.35, 'triangle', 45)],
    ...[0, 0.25, 0.5, 0.7].map((late) => [
        GORM_FINALE.crack + late,
        () => playSound(1900 - late * 900, 0.1, 'square', 300),
    ]),
    [GORM_FINALE.cracked, () => playSound(260, 0.6, 'triangle', 40)],
];
// ----- The sheet -----
const gormBoss = {
    w: 52,
    hp: 120,
    y: 56,
    song: 'king',
    state: gormState,
    enter: enterGorm,
    move: moveGorm,
    entrance: ['heap', 'kindle', 'assemble', 'bellow', 'reveal'],
    arrowStops: [hitStone],
    stony: () => true,
    bombStops: [armAt],
    force: chestForce,
    blastHit: (near, box) => blastGorm(box, near),
    finale: {
        times: GORM_FINALE,
        cues: GORM_CUES,
        scatter: () => boss.boulders.map(({ x, y }) => [x, y, '#868c98']),
        clear: () => ({ boulders: [], slide: null }),
    },
};
